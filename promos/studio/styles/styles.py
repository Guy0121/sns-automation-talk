#!/usr/bin/env python3
"""映像スタイル基盤の入口（2026-12-24〜）。投稿・予約・有料の生成には一切触れない。

  python3 promos/studio/styles/styles.py list                    16 スタイルと、作ってある film
  python3 promos/studio/styles/styles.py new <STYLE_ID> <topic>  ひな形 → films/<STYLE_ID>-<topic>.js（topic は英小文字）
  python3 promos/studio/styles/styles.py sheet <film> 0,1.5,…    静止画の一覧 → build/<film>/contact.png
  python3 promos/studio/styles/styles.py render <film> [...]     60 fps の全コマ → 音の合成 → out/<film>.mp4 → qa
  python3 promos/studio/styles/styles.py remix <film> [...]      音だけ作り直す
  python3 promos/studio/styles/styles.py preview [<film> ...]    見本（6 コマの一覧 jpg と 540p の小さな mp4）→ previews/
  python3 promos/studio/styles/styles.py reel                    out/ の 16 本に番号の札を付けて 1 本に → out/reel.mp4（100 MB 未満）
  python3 promos/studio/styles/styles.py qa [<film> ...]         尺・解像度・音量・文字のはみ出しと重なり・動きの停滞
"""
import json, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT, BUILD = HERE / "out", HERE / "build"
SAFE = (60, 110, 1000, 1660)          # 文字の置ける範囲（左・上・右・下）。右と下は YouTube の UI を避ける


def run(*c, cap=False):
    r = subprocess.run([str(x) for x in c], capture_output=cap, text=True, cwd=HERE)
    if r.returncode:
        raise SystemExit(f"failed: {c[:4]}\n{(r.stdout or '')[-1500:]}{(r.stderr or '')[-1500:]}")
    return (r.stdout or "") + (r.stderr or "")


def films():
    return sorted(p.stem for p in (HERE / "films").glob("*.js"))


def sheet(film, ts, cols="6"):
    print(run("node", "render.cjs", film, "sheet", ts, cap=True).strip())
    run(sys.executable, HERE.parent / "contact.py", BUILD / film / "sheet", BUILD / film / "contact.png", cols, cap=True)


def audio(film):
    sys.path.insert(0, str(HERE))
    import sound
    wav = BUILD / film / "raw.wav"
    sound.make(film, wav)
    I = sound.LUFS.get(film[:3], -15)
    m = run("ffmpeg", "-hide_banner", "-i", wav, "-af", f"loudnorm=I={I}:TP=-2.5:LRA=11:print_format=json", "-f", "null", "-", cap=True)
    j = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
    g = I - float(j["input_i"])
    run("ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-af", f"volume={g:.2f}dB,lowpass=f=15500,alimiter=limit=0.62:attack=2:release=60:level=false", "-ar", "48000", BUILD / film / "mix.wav")


def encode(film):
    OUT.mkdir(exist_ok=True)
    v = BUILD / film / "video.mp4"
    fr = BUILD / film / "frames"
    if fr.exists():
        run("ffmpeg", "-loglevel", "error", "-y", "-framerate", "60", "-i", fr / "f%05d.jpg", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "20M", "-bufsize", "20M", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
            "-vf", "scale=out_color_matrix=bt709:in_range=pc:out_range=tv", v)
    run("ffmpeg", "-loglevel", "error", "-y", "-i", v, "-i", BUILD / film / "mix.wav", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT / f"{film}.mp4")


def qa(film):
    f = OUT / f"{film}.mp4"
    pr = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", f, cap=True))
    v = next(s for s in pr["streams"] if s["codec_type"] == "video")
    ebu = run("ffmpeg", "-hide_banner", "-nostats", "-i", f, "-af", "ebur128=peak=true", "-vf", "scale=270:480,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-", "-f", "null", "-", cap=True)
    I, TP = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", ebu)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", ebu)[-1])
    d = [float(x) for x in re.findall(r"YAVG=([\d.]+)", ebu)]
    still = best = 0
    for x in d:
        still = still + 1 if x < .02 else 0
        best = max(best, still)
    run("node", "render.cjs", film, "texts", cap=True)
    bad, run_, prev = [], {}, {}
    for s in json.loads((BUILD / film / "texts.json").read_text()):
        now = {x["s"]: x["box"] for x in s["texts"]}
        T = [x for x in s["texts"] if x["k"] and x["s"] in prev and max(abs(p - q) for p, q in zip(prev[x["s"]], x["box"])) <= 8]   # 通過中の文字は数えない
        prev = now
        for i, a in enumerate(T):
            x0, y0, x1, y1 = a["box"]
            if x1 <= 0 or y1 <= 0 or x0 >= 1080 or y0 >= 1920:          # 画面の外で待っている文字は見えないので数えない
                continue
            if x0 < SAFE[0] or y0 < SAFE[1] or x1 > SAFE[2] or y1 > SAFE[3]:
                run_.setdefault(("範囲外", a["s"]), []).append((s["t"], a["box"]))
            if a["px"] < 28:
                run_.setdefault(("小さい", a["s"]), []).append((s["t"], a["px"]))
            for b in T[i + 1:]:
                u = b["box"]
                w, h = min(x1, u[2]) - max(x0, u[0]), min(y1, u[3]) - max(y0, u[1])
                if w > 8 and h > 8 and w * h > .06 * min((x1 - x0) * (y1 - y0), (u[2] - u[0]) * (u[3] - u[1])):
                    run_.setdefault(("重なり", a["s"] + "／" + b["s"]), []).append((s["t"], w * h))
    for k, L in run_.items():
        if len(L) >= 3:                                # 0.3 秒以上つづくものだけ（登場の弾みは数えない）
            bad.append(f"{k[0]}「{k[1]}」{L[0][0]}〜{L[-1][0]}s {L[0][1]}")
    r = {"film": film, "size": [v["width"], v["height"]], "fps": v["r_frame_rate"], "sec": round(float(pr["format"]["duration"]), 2), "LUFS": I, "peak": TP, "longest_still_s": round(best / 60, 2), "mb": round(int(pr["format"]["size"]) / 1e6, 1), "text": bad}
    r["pass"] = r["size"] == [1080, 1920] and r["fps"] == "60/1" and abs(r["sec"] - json.loads((BUILD / film / "meta.json").read_text())["D"]) < .1 and TP <= -1 and best / 60 < 1.0 and not bad
    (BUILD / film / "qa.json").write_text(json.dumps(r, ensure_ascii=False, indent=1))
    print(json.dumps(r, ensure_ascii=False), flush=True)
    return r["pass"]


TEMPLATE = """/* {sid} {name} × {topic}（8 秒）　場面と、動きで何が分かるかをここに書く
   S1 0.0–2.0  結論か意外な事実を 0 コマ目から
   S2 2.0–4.0  仕組みの前半（同じ物を動かして見せる）
   S3 4.0–6.0  仕組みの核心
   S4 6.0–8.0  例外かオチ。できれば最初のコマへ戻る */
(function () {{
  const {{ W, H, E, seg, clamp, mix, at, fade, text }} = C, PAL = {pal};
  // 登録簿の決まり：{learn}／カメラ：{cam}／字幕：{sub}／禁止：{forbid}
  STY.film({{ id: '{fid}', style: '{sid}', topic: '{topic}', D: 8,
    setup() {{ /* 時刻で変わらない素材（紙・切り抜き・背景）はここで一度だけ C.mk() で描く */ }},
    draw(g, t) {{
      g.fillStyle = {bg}; g.fillRect(0, 0, W, H);
      const k = seg(t, 0, .5, E.back);
      text(g, 'ここに見出し', 90, 260, {{ f: {font}, w: {weight}, size: 100, fill: {ink}, k: 'head' }});
      FIG.pic(g, 500, 1200, 400 * k, {ink});
    }} }});
}})();
"""


def new(sid, topic):
    S = json.loads(run("node", "-e", "console.log(JSON.stringify(require('./registry.js')))", cap=True))
    if sid not in S or not re.fullmatch(r"[a-z0-9]+", topic):
        raise SystemExit(f"STYLE_ID は {' '.join(S)}、topic は英小文字と数字")
    f = HERE / "films" / f"{sid}-{topic}.js"
    if f.exists():
        raise SystemExit(f"既にあります: {f}")
    s = S[sid]
    p = list(s["palette"].values())
    dark = lambda c: sum(int(c[i:i + 2], 16) * w for i, w in ((1, .3), (3, .59), (5, .11))) < 128
    ink = next((c for c in p[1:] if dark(c) != dark(p[0])), "#202020")
    w, fam = s["fonts"][0].split(" ", 1)
    f.write_text(TEMPLATE.format(sid=sid, name=s["name"], topic=topic, fid=f.stem, pal=json.dumps(s["palette"]), learn=s["learn"], cam=s["camera"], sub=s["subtitle"], forbid="・".join(s["forbid"]), bg=repr(p[0]), ink=repr(ink), font="'" + fam + "'", weight=w))
    print("作成:", f, "\n次：sound.py に音の関数を足して SCORE に登録し、sheet → render")


def preview(film):
    d = HERE / "previews"
    d.mkdir(exist_ok=True)
    v = OUT / f"{film}.mp4"
    run("ffmpeg", "-loglevel", "error", "-y", "-i", v, "-vf", "scale=540:960,fps=30", "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-maxrate", "1800k", "-bufsize", "3600k", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", d / f"{film}.mp4")
    run("ffmpeg", "-loglevel", "error", "-y", "-ss", "0.7", "-i", v, "-vf", "fps=1/1.3,scale=270:480,tile=6x1", "-frames:v", "1", "-q:v", "4", d / f"{film}.jpg")
    run("ffmpeg", "-loglevel", "error", "-y", "-ss", "1.2", "-i", v, "-frames:v", "1", "-vf", "scale=360:640", "-q:v", "5", d / f"{film}-poster.jpg")


ORDER = ["P01", "P02", "P03", "P04", "R10", "R01", "R02", "R03", "R04", "R05", "R06", "R07", "R08", "R09", "A05", "A15"]   # 先に見てほしい順
LABEL_FONT = "/usr/share/fonts/truetype/fonts-japanese-gothic.ttf"


def reel():
    from PIL import Image, ImageDraw, ImageFont
    S = json.loads(run("node", "-e", "console.log(JSON.stringify(require('./registry.js')))", cap=True))
    names = {f.split("-")[0]: f for f in films()}
    d = BUILD / "reel"
    d.mkdir(parents=True, exist_ok=True)
    font = ImageFont.truetype(LABEL_FONT, 40)
    args, fc = [], []
    for n, sid in enumerate(ORDER):
        v = OUT / f"{names[sid]}.mp4"
        if not v.exists():
            raise SystemExit(f"先に render してください: {names[sid]}")
        im = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0))
        g = ImageDraw.Draw(im)
        s = f"{n + 1:>2}/16  {sid}  {S[sid]['name']}"
        g.rounded_rectangle((28, 24, 28 + g.textlength(s, font=font) + 44, 92), 14, fill=(0, 0, 0, 215), outline=(255, 255, 255, 190), width=2)
        g.text((50, 58), s, font=font, fill=(255, 255, 255, 255), anchor="lm")
        im.save(d / f"{sid}.png")
        args += ["-i", v, "-i", d / f"{sid}.png"]
        fc.append(f"[{2 * n}:v][{2 * n + 1}:v]overlay=0:0,setsar=1[v{n}];[{2 * n}:a]aresample=48000,apad,atrim=0:8[a{n}]")
    fc.append("".join(f"[v{n}][a{n}]" for n in range(len(ORDER))) + f"concat=n={len(ORDER)}:v=1:a=1[v][a]")
    run("ffmpeg", "-loglevel", "error", "-y", *args, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]", "-r", "60",
        "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-maxrate", "5M", "-bufsize", "10M", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", OUT / "reel.mp4")
    print(OUT / "reel.mp4", round((OUT / "reel.mp4").stat().st_size / 1e6, 1), "MB")


def main():
    cmd, a = (sys.argv[1:2] or ["list"])[0], sys.argv[2:]
    if cmd == "list":
        run("node", "-e", "const S=require('./registry.js');for(const k in S)console.log(k.padEnd(4),S[k].name||'')")
        print("films:", " ".join(films()))
    elif cmd == "sheet":
        sheet(*a)
    elif cmd == "reel":
        reel()
    elif cmd == "new":
        new(*a)
    elif cmd == "preview":
        for f in a or films():
            preview(f)
    elif cmd in ("render", "remix", "qa"):
        ok = True
        for f in a or films():
            if cmd == "render":
                print(run("node", "render.cjs", f, "frames", "4", cap=True).strip(), flush=True)
            if cmd != "qa":
                audio(f); encode(f)
                fr = BUILD / f / "frames"
                if fr.exists():
                    import shutil; shutil.rmtree(fr)
            ok &= qa(f)
        sys.exit(0 if ok else 1)
    else:
        raise SystemExit(__doc__)


if __name__ == "__main__":
    main()
