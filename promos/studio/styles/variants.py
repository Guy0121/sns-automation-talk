#!/usr/bin/env python3
"""型 × 3 パターン（声・演技・曲・効果音）の組み立て。
  variants.py prep  <film> [A B C]     声（voice/takes/<film>-A.flac）があれば切り分けて合わせ、無ければ見積もりの長さで仮の時刻 → build/<film>-A/spec.json
  variants.py mix   <film> [A B C]     audio/scores/<film>.py の A(m)・B(m)・C(m) を鳴らして仕上げ → build/<film>-A/mix.wav と検査の数字
  variants.py base  <film|all>          絵の原板を先に描く（声を待たずにできる。これがあると video は並べ替えだけで済む）
  variants.py video <film> [A B C]     映像を spec の時刻で書き出し、mix.wav を付ける → out/<film>-A.mp4
  variants.py reel                     out/ にある全パターンに「型の番号・パターン・声の名前」の札を付けて 1 本に → out/reel3.mp4（100 MB 未満）と章の一覧 out/reel3.txt
  variants.py ev    <film> A           出来事と語りの一覧（作曲用）"""
import importlib.util, json, shutil, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE / "audio"), str(HERE), str(HERE / "narr")]
from films import FILMS
from cast import CAST
import timing


def spec(film, v): return json.loads((HERE / "build" / f"{film}-{v}" / "spec.json").read_text())


def prep(film, v):
    c = CAST[film][v]; p = HERE / "voice" / "takes" / f"{film}-{v}.flac"
    if p.exists():
        import conform; s = conform.conform(film, v, p, c); s["provisional"] = False
    else:
        d = [max(.55, len([k for k in l[1] if k not in "、。？…！ "]) / c["rate"] + .1 + .12 * l[1].count("、")) for l in FILMS[film]["lines"]]; s = timing.build(film, d, c["bpm"], gap=c.get("gap", .12), base=c.get("base", 1.0), tail=c.get("tail", .5)); s.update(provisional=True, var=v)
    b = HERE / "build" / f"{film}-{v}"; b.mkdir(parents=True, exist_ok=True); (b / "spec.json").write_text(json.dumps(s, ensure_ascii=False))
    print(film, v, c["label"], f"{s['D']:.2f}s bpm {s['bpm']}", "仮の時刻" if s["provisional"] else "声あり", "伸び", s["stretch"], [(q["id"], q["t0"], q["t1"]) for q in s["phrases"]]); return s


def score(film):
    p = HERE / "audio" / "scores" / f"{film}.py"; m = importlib.util.spec_from_file_location("score_" + film.replace("-", "_"), p); q = importlib.util.module_from_spec(m); m.loader.exec_module(q); return q


def mix(film, v, stems=False):
    import engine as e, ears
    s = spec(film, v); b = HERE / "build" / f"{film}-{v}"; m = e.Mix(s); getattr(score(film), v)(m); bed = __import__("os").environ.get("BED"); vo = sf.read(b / "voice.wav")[0] if not s["provisional"] and not bed else None; o = getattr(m, "master", {})
    ghost = vo is None and __import__("os").environ.get("GHOST")
    if ghost:                                              # 声が無い間の試し：公開済みの別の語りを同じ時刻に置き、声との釣り合いだけを見る（mix.wav は書かない）
        g, sr = sf.read(HERE.parents[1] / "vox-sunk" / "narration" / "narration.wav"); vo = np.zeros(m.L); q = 5.3
        for p in s["phrases"]: n = int((p["t1"] - p["t0"]) * sr); i = int(p["t0"] * sr); vo[i:i + n] = g[int(q * sr):int(q * sr) + n]; q += 3.1
    x, st = m.render(vo, voice_fx=CAST[film][v]["fx"], **o); 
    if bed: sf.write(b / "bed.wav", x, 48000, subtype="PCM_16"); print(film, v, "bed"); return        # BED=1：声なしの曲と効果音だけ（聞き比べ用）。mix.wav は触らない
    ghost or sf.write(b / "mix.wav", x, 48000, subtype="PCM_24"); r = e.report(m, x, st); r["ears"] = None if ghost else ears.score((x, 48000)); r["var"] = f"{film}-{v}" + ("(ghost)" if ghost else "")
    if stems or __import__("os").environ.get("STEMS"):
        for k, y in st.items(): sf.write(b / f"stem_{k}.wav", y[: m.N], 48000)
    r["stems_LUFS"] = {k: round(e.lufs(y[: m.N]), 1) for k, y in st.items() if np.abs(y).max() > 1e-5}
    ghost or (b / "report.json").write_text(json.dumps(r, ensure_ascii=False)); print(json.dumps(r, ensure_ascii=False)); return r


def video(film, v, workers="4"):
    b = HERE / "build" / f"{film}-{v}"; import os
    (HERE / "out").mkdir(exist_ok=True); o = HERE / "build" / film / "base"
    if (o / "ok").exists():                                # 原板（base）があれば、時刻の表どおりにコマを並べるだけ（1 本 20 秒ほど）
        S = spec(film, v); W = S["warp"]; F = b / "frames"; shutil.rmtree(F, ignore_errors=True); F.mkdir(); last = len(list(o.glob("f*.jpg"))) - 1
        for i in range(round(S["D"] * 60)): os.symlink(o / f"f{min(last, max(0, round(W[min(i, len(W) - 1)][1] * 120))):05d}.jpg", F / f"f{i:05d}.jpg")
    else: subprocess.run(["node", "render.cjs", film, "frames", workers], cwd=HERE, check=True, env=dict(os.environ, VAR=v))
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", "60", "-i", str(b / "frames" / "f%05d.jpg"), "-i", str(b / "mix.wav"), "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "18M", "-bufsize", "18M", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-vf", "scale=out_color_matrix=bt709:in_range=pc:out_range=tv", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", str(HERE / "out" / f"{film}-{v}.mp4")], check=True)
    shutil.rmtree(b / "frames")


def base(film, workers="4"):
    """film の時間を 120 コマ/秒で 1 回だけ描いておく。A/B/C は絵が同じで時刻の進み方だけ違うので、使い回せる。films/ を直したら消して作り直す"""
    import os
    b = HERE / "build" / film
    if (b / "base" / "ok").exists(): return
    subprocess.run(["node", "render.cjs", film, "frames", workers], cwd=HERE, check=True, env=dict(os.environ, FPS="120")); shutil.rmtree(b / "base", ignore_errors=True); (b / "frames").rename(b / "base"); (b / "base" / "ok").write_text("")


def reel(limit_mb=95):
    from PIL import Image, ImageDraw, ImageFont
    from page import ORDER, REG
    d = HERE / "build" / "reel3"; shutil.rmtree(d, ignore_errors=True); d.mkdir(parents=True); F = [(f, v) for f in ORDER for v in "ABC" if (HERE / "out" / f"{f}-{v}.mp4").exists()]
    dur = [float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(HERE / "out" / f"{f}-{v}.mp4")], capture_output=True, text=True, check=True).stdout) for f, v in F]; rate = min(4000, int(limit_mb * 8000 / sum(dur)) - 170); t, idx = 0, []
    big, small = (ImageFont.truetype("/usr/share/fonts/truetype/fonts-japanese-gothic.ttf", z) for z in (34, 24))
    for n, ((f, v), q) in enumerate(zip(F, dur)):
        k = f.split("-")[0]; im = Image.new("RGBA", (720, 1280), (0, 0, 0, 0)); g = ImageDraw.Draw(im); a, b = f"{k}-{v}", f"{REG[k]['name']}／{CAST[f][v]['label']}"; w = max(g.textlength(a, font=big), g.textlength(b, font=small)) + 32
        g.rounded_rectangle((14, 12, 14 + w, 92), 10, fill=(0, 0, 0, 215), outline=(255, 255, 255, 190), width=2); g.text((30, 36), a, font=big, fill="white", anchor="lm"); g.text((30, 71), b, font=small, fill="white", anchor="lm"); im.save(d / "l.png")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(HERE / "out" / f"{f}-{v}.mp4"), "-i", str(d / "l.png"), "-filter_complex", "[0:v]scale=720:1280:flags=lanczos[x];[x][1:v]overlay=0:0,setsar=1[v]", "-map", "[v]", "-map", "0:a", "-r", "60", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", f"{rate}k", "-bufsize", f"{rate * 2}k", "-pix_fmt", "yuv420p", "-c:a", "aac", "-ar", "48000", "-b:a", "160k", str(d / f"{n:02d}.mp4")], check=True)
        idx.append(f"{int(t) // 60}:{int(t) % 60:02d} {a} {b}"); t += q
    (d / "list.txt").write_text("".join(f"file '{n:02d}.mp4'\n" for n in range(len(F)))); o = HERE / "out" / "reel3.mp4"; subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(d / "list.txt"), "-c", "copy", "-movflags", "+faststart", str(o)], check=True)
    o.with_suffix(".txt").write_text("\n".join(idx) + "\n"); print(o, len(F), "本", round(t, 1), "秒", round(o.stat().st_size / 1e6, 1), "MB")


if __name__ == "__main__":
    if sys.argv[1] == "reel": reel(); sys.exit()
    if sys.argv[1] == "base": [base(f) for f in ([sys.argv[2]] if sys.argv[2] != "all" else FILMS)]; sys.exit()
    c, film, vs = sys.argv[1], sys.argv[2], sys.argv[3:] or list("ABC")
    for f in ([film] if film != "all" else list(FILMS)):
        for v in vs:
            if c == "ev":
                s = spec(f, v); print("D", s["D"], "beat", round(60 / s["bpm"], 4), "cuts", s["cuts"]); [print(" ", q["id"], q["t0"], q["t1"], q["text"]) for q in s["phrases"]]; [print(" ", k, x) for k, x in s["ev"].items()]
            else: {"prep": prep, "mix": mix, "video": video}[c](f, v)
