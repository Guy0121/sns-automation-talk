#!/usr/bin/env python3
"""本編（30〜40 秒）を作る道具。1 本＝works/<slug>/（PLAN.md・work.py 台本と出来事・film.js 絵・score.py 曲と効果音）
  work.py req <request_id> <slug> ...   声の依頼（GitHub Actions）→ voice/req-….json に置いて push。声は voice/<request_id>/<slug>.flac に届く
  work.py prep <slug>                   声を語りごとに切り、拍に合わせて並べる → build/w-<slug>/{spec.json,voice.wav}。読み間違いもここで調べる
  work.py est  <slug>                   声が届く前の仮の時刻で spec.json を作る
  work.py sheet <slug> 0,1.5,…          静止画を並べて目で見る → build/w-<slug>/contact.png
  work.py hold <slug>   work.py queue <slug> <日付>   完成品の保管／公開の列へ
  work.py mux <slug>                    音だけ作り直したとき、書き出し済みの絵に差し替える
  work.py mix <slug>   work.py render <slug>   work.py qa <slug>   work.py all <slug>
絵（film.js）と音（score.py）は、どちらも spec.json の時刻（S.t.<行>、S.ev.<出来事>、S.kw('b','九割')）だけで動く。秒を直に書かない"""
import importlib.util, json, math, os, re, subprocess, sys
from pathlib import Path
H = Path(__file__).resolve().parent; sys.path[:0] = [str(H), str(H / "audio"), str(H / "voice"), str(H / "narr")]; B = H / "build"
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")


def load(p): s = importlib.util.spec_from_file_location(re.sub(r"\W", "_", str(p)), p); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
def work(slug): w = load(H / "works" / slug / "work.py"); from narr.cast import CAST; w.C = dict(CAST[w.FILM][w.VAR], **getattr(w, "CONF", {})); return w


def req(rid, slugs):
    import takes; out = []
    for s in slugs:
        w = work(s); n = sum(len(re.sub(r"[、。？！…・ ]", "", l[1])) for l in w.LINES)
        out.append(dict(id=s, voice=w.C["voice"], style=f"{w.C['style']}; {takes.PACE(7)}", est=math.ceil(n / 5.2 + .4 * len(w.LINES)), lines=[dict(text=getattr(w, "SAY", {}).get(l[0], l[1]), style=l[2]) for l in w.LINES]))
    print(json.dumps(dict(mode="speak", request_id=rid, format="flac", clips=out), ensure_ascii=False, indent=0))


def prep(slug):
    import numpy as np, soundfile as sf, pedalboard as pb, ears, takes, difflib
    from scipy import signal
    from faster_whisper import WhisperModel
    from cuts import gaps
    from conform import squeeze, SR
    w = work(slug); C = w.C; p = max(H.glob(f"voice/*/{slug}.flac"), key=lambda q: q.stat().st_mtime); x, sr = sf.read(p, always_2d=True); x = signal.resample_poly(x.mean(1), SR, sr); y = ears.wav(p, 16000); m = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4)
    W = [k for s in m.transcribe(y, language="ja", word_timestamps=True, beam_size=5)[0] for k in s.words]; got, tm = "", []
    for k in W: q = takes.kana(k.word); got += q; tm += [k.start + (k.end - k.start) * (i + .5) / max(1, len(q)) for i in range(len(q))]
    L = [takes.kana(l[1]) for l in w.LINES]; want = "".join(L); sm = difflib.SequenceMatcher(None, want, got, autojunk=False); M = {a + i: tm[b + i] for a, b, n in sm.get_matching_blocks() for i in range(n)}; print("台本との一致", round(sm.ratio(), 3)); print("聞え", "".join(k.word for k in W))
    G, z0, z1 = gaps(y); pos, cut, last = 0, [], 0
    for l in L[:-1]:
        pos += len(l); a = max((M[q], q) for q in M if q < pos); b = min((M[q], q) for q in M if q >= pos); e = a[0] + (b[0] - a[0]) * (pos - .5 - a[1]) / max(1, b[1] - a[1]); g = min((g for g in G if g[0] >= last), key=lambda g: max(0, a[0] - .12 - g[1], g[0] - b[0] - .12) * 6 + abs((g[0] + g[1]) / 2 - e) * .5 - min(g[1] - g[0], .8)); cut.append(g); last = g[1]
    E = [z0] + [c[1] for c in cut]; F = [c[0] for c in cut] + [z1]; n = sum(len(re.sub(r"[、。？！…・ ]", "", l[1])) for l in w.LINES)
    seg = [squeeze(x[int(max(0, a - .03) * SR):int((b + .09) * SR)], C.get("maxpause", .24)) for a, b in zip(E, F)]; dur = sum(map(len, seg)) / SR; tempo = min(1.28, max(1, dur / (n / C.get("pace", 7.2)))); parts = []
    for q in seg:
        if tempo > 1.01: q = pb.time_stretch(q.astype(np.float32)[None], SR, stretch_factor=tempo, high_quality=True)[0].astype(float)
        q = q.copy(); q[:240] *= np.linspace(0, 1, 240); q[-960:] *= np.linspace(1, 0, 960); parts.append(q)
    r = np.array([np.sqrt((q ** 2).mean()) for q in parts]); parts = [q * k for q, k in zip(parts, (np.median(r) / r) ** .6)]
    beat = 60 / C["bpm"]; t, P, cuts = .08, [], []
    for i, (l, q) in enumerate(zip(w.LINES, parts)):       # 場面の変わり目は拍の頭。語りはその少しあと
        if i:
            t += getattr(w, "PAUSE", {}).get(l[0], 0)      # 答えを見せる間（work.py の PAUSE = {行: 秒}。その行の前に足す）
            if l[3]: c = math.ceil((t + C.get("breath", .16)) / beat - 1e-6) * beat; cuts.append(round(c, 4)); t = c + .1
            else: t += C.get("gap", .2)
        P.append(dict(id=l[0], text=l[1], t0=round(t, 3), t1=round(t + len(q) / SR, 3))); t += len(q) / SR
    D = math.ceil((t + C.get("tail", .9)) / beat) * beat; v = np.zeros(int(D * SR) + SR)
    for q, k in zip(parts, P): i = int(k["t0"] * SR); v[i:i + len(q)] += q
    # 語ごとの時刻：整えた後の声をもう一度聞いて、かなの一字ずつに割り当てる
    vv = signal.resample_poly(v, 1, 3).astype(np.float32)
    for k in P:
        a = max(0, k["t0"] - .15); W = [z for s in m.transcribe(vv[int(a * 16000):int((k["t1"] + .15) * 16000)], language="ja", word_timestamps=True, beam_size=5)[0] for z in s.words]; g, tt = "", []
        for z in W: q = takes.kana(z.word); g += q; tt += [a + z.start + (z.end - z.start) * (i + .3) / max(1, len(q)) for i in range(len(q))]
        ks = takes.kana(k["text"]); pts = sorted([(0, k["t0"]), (len(ks), k["t1"])] + [(u + i, tt[b + i]) for u, b, n in difflib.SequenceMatcher(None, ks, g, autojunk=False).get_matching_blocks() for i in range(n) if u + i > 0]); xs, ys = zip(*pts); ys = np.maximum.accumulate(np.clip(ys, k["t0"], k["t1"])); ch = []; pos = 0
        for i in range(len(k["text"])): ch.append(round(float(np.interp(len(takes.kana(k["text"][:i])), xs, ys)), 3))
        k["ch"] = ch
    S = dict(film="w-" + slug, title=w.TITLE, bpm=C["bpm"], beat0=0, D=round(D, 4), cuts=cuts, phrases=P, ev={}, tempo=round(tempo, 3), provisional=False); d = B / ("w-" + slug); d.mkdir(parents=True, exist_ok=True); sf.write(d / "voice.wav", v, SR, subtype="FLOAT"); (d / "spec0.json").write_text(json.dumps(S, ensure_ascii=False)); events(slug)
    print("D", round(D, 2), "tempo", round(tempo, 2), "cuts", cuts); [print(k["id"], k["t0"], k["t1"], k["text"]) for k in P]


def est(slug):
    """声が届く前の仮の時刻（1 秒 7 字、読点 0.13 秒）。絵と音を先に作るため。声が届いたら prep で置き換わる"""
    w = work(slug); C = w.C; beat = 60 / C["bpm"]; t, P, cuts = .08, [], []
    for i, l in enumerate(w.LINES):
        if i:
            t += getattr(w, "PAUSE", {}).get(l[0], 0)      # 答えを見せる間（work.py の PAUSE = {行: 秒}。その行の前に足す）
            if l[3]: c = math.ceil((t + C.get("breath", .16)) / beat - 1e-6) * beat; cuts.append(round(c, 4)); t = c + .1
            else: t += C.get("gap", .2)
        ch, u = [], t
        for k in l[1]: ch.append(round(u, 3)); u += .13 if k in "、" else .3 if k in "。？" else 1 / 7 * (1.7 if "\u4e00" <= k <= "\u9fff" else .78)
        u -= .3; P.append(dict(id=l[0], text=l[1], t0=round(t, 3), t1=round(u, 3), ch=ch)); t = u
    D = math.ceil((t + C.get("tail", .9)) / beat) * beat; d = B / ("w-" + slug); d.mkdir(parents=True, exist_ok=True); (d / "spec0.json").write_text(json.dumps(dict(film="w-" + slug, title=w.TITLE, bpm=C["bpm"], beat0=0, D=round(D, 4), cuts=cuts, phrases=P, ev={}, provisional=True), ensure_ascii=False)); events(slug); print("仮 D", round(D, 2), "cuts", cuts); [print(k["id"], k["t0"], k["t1"], k["text"]) for k in P]


class T:
    """work.py の events(T) に渡す時刻の道具。T.a / T.a1 行の始まり・終わり、T.kw('b','九割')、T.cut(1) 場面の頭（0 始まり）、T.q(t) 半拍に寄せる、T.beat"""
    def __init__(s, S): s.S = S; s.D = S["D"]; s.beat = 60 / S["bpm"]; s.cuts = [0] + S["cuts"]; s.L = {p["id"]: p for p in S["phrases"]}; [setattr(s, k, p["t0"]) or setattr(s, k + "1", p["t1"]) for k, p in s.L.items()]
    def kw(s, k, w, n=0): t = s.L[k]["text"]; i = t.index(w) if n == 0 else [m.start() for m in re.finditer(re.escape(w), t)][n]; return s.L[k]["ch"][i]
    def end(s, k, w): t = s.L[k]["text"]; i = t.index(w) + len(w); c = s.L[k]["ch"]; return c[i] if i < len(c) else s.L[k]["t1"]
    def cut(s, i): return s.cuts[i]
    def q(s, t, div=2): h = s.beat / div; return round(round(t / h) * h, 4)


def events(slug):
    d = B / ("w-" + slug); S = json.loads((d / "spec0.json").read_text()); w = work(slug); S["ev"] = {k: (v if isinstance(v, list) else [v]) for k, v in (w.events(T(S)) if hasattr(w, "events") else {}).items()}; S = json.loads(json.dumps(S)); (d / "spec.json").write_text(json.dumps(S, ensure_ascii=False)); return S


def node(slug, *a, **env): subprocess.run(["node", "render.cjs", "w-" + slug, *a], cwd=H, check=True, env=dict(os.environ, **env))


def sheet(slug, ts):
    events(slug); node(slug, "sheet", ts); d = B / ("w-" + slug); F = sorted((d / "sheet").glob("*.png"), key=lambda p: float(re.findall(r"[\d.]+", p.stem)[-1].strip("."))); from PIL import Image, ImageDraw
    n = min(6, len(F)); r = math.ceil(len(F) / n); im = Image.new("RGB", (n * 330, r * 587), "white")
    for i, p in enumerate(F): im.paste(Image.open(p).convert("RGB").resize((324, 576)), (i % n * 330, i // n * 587)); ImageDraw.Draw(im).text((i % n * 330 + 8, i // n * 587 + 6), p.stem, fill="red")
    im.save(d / "contact.png"); print(d / "contact.png", len(F))


def tails(v, S, SR=48000):
    """語りの終わりの息の音を消す：各行の最後の声（その行の最大から 24 dB 以内）のあと 0.1 秒は残し、0.08 秒で閉じる（2026-12-26 の聞き取り検査「五十六日の直後の息」）"""
    import numpy as np; v = v.copy(); h = int(.01 * SR)
    for k, p in enumerate(S["phrases"]):
        a = int(p["t0"] * SR); z = int(min(p["t1"] + .15, S["phrases"][k + 1]["t0"] - .02 if k + 1 < len(S["phrases"]) else 1e9) * SR); x = v[a:z]; n = len(x) // h; r = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12); e = a + (int(np.where(r > r.max() * 10 ** (-24 / 20))[0][-1]) + 1) * h + int(.1 * SR); f = int(.08 * SR)
        if e + f < z: v[e:e + f] *= np.linspace(1, 0, f); v[e + f:z] = 0
    return v


def quiet(v, SR=48000, th=-27, least=.14, cut=-12):
    """言葉の合間の息の音を小さくする：th dB より小さい所が least 秒以上続く間だけ cut dB 下げる（work.py に GATE = True と書いた作品だけ）"""
    import numpy as np; h = int(.02 * SR); n = len(v) // h; r = 20 * np.log10(np.sqrt((v[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-9); g = np.ones(len(v)); k = 10 ** (cut / 20); f = int(.03 * SR); i = 0
    while i < n:
        if r[i] < th:
            j = i
            while j < n and r[j] < th: j += 1
            if (j - i) * .02 >= least: a, z = i * h, j * h; g[a:z] = k; g[a:a + f] = np.linspace(1, k, f); g[z - f:z] = np.linspace(k, 1, f)
            i = j
        else: i += 1
    return v * g


def mix(slug):
    # clear：語りの間、声が曲と効果音より何 dB 上にいるか。本編は 12（2026-12-26 の聞き取り検査「曲が大きめで語りに重なる」。それまで 9）
    import engine as e, soundfile as sf
    S = events(slug); d = B / ("w-" + slug); m = e.Mix(S); load(H / "works" / slug / "score.py").main(m); v = None if S["provisional"] else sf.read(d / "voice.wav")[0]; v = quiet(v) if v is not None and getattr(work(slug), "GATE", False) else v; x, st = m.render(None if v is None else tails(v, S), voice_fx=work(slug).C["fx"], **{"clear": 12.0, **getattr(m, "master", {})}); sf.write(d / "mix.wav", x, 48000, subtype="PCM_24"); r = e.report(m, x, st); r["stems"] = {k: round(e.lufs(y[: m.N]), 1) for k, y in st.items() if abs(y).max() > 1e-5}; (d / "report.json").write_text(json.dumps(r, ensure_ascii=False)); print(json.dumps(r, ensure_ascii=False)[:1500])


def render(slug):
    import shutil; events(slug); d = B / ("w-" + slug); node(slug, "frames", "4"); (H / "out").mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", "60", "-i", str(d / "frames" / "f%05d.jpg"), "-i", str(d / "mix.wav"), "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-maxrate", "18M", "-bufsize", "18M", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-vf", "scale=out_color_matrix=bt709:in_range=pc:out_range=tv", "-af", "alimiter=limit=0.8:attack=1:release=60:level=false", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", str(H / "out" / f"w-{slug}.mp4")], check=True); shutil.rmtree(d / "frames"); print(H / "out" / f"w-{slug}.mp4")


def mux(slug):
    """音だけ作り直したとき：書き出し済みの絵はそのまま、音を差し替える"""
    o = H / "out" / f"w-{slug}.mp4"; n = o.with_suffix(".new.mp4"); subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(o), "-i", str(B / ("w-" + slug) / "mix.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "alimiter=limit=0.8:attack=1:release=60:level=false", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", str(n)], check=True); n.replace(o); print(o)


def hold(slug):
    """完成品を公開の列の外に保管する（列に入れると 12:00・17:00 の自動処理が公開してしまう）→ works/<slug>/final/{video.mp4,meta.json}。meta.json は先に置いておく"""
    import shutil; o = H / "out" / f"w-{slug}.mp4"; d = H / "works" / slug / "final"; d.mkdir(exist_ok=True); assert (d / "meta.json").exists(), "final/meta.json が無い"
    if o.stat().st_size > 45e6: subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(o), "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-maxrate", "11M", "-bufsize", "16M", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-c:a", "copy", "-movflags", "+faststart", str(d / "video.mp4")], check=True)
    else: shutil.copyfile(o, d / "video.mp4")
    print(d)


def queue(slug, date):
    """公開する日に、保管した完成品を公開の列へ移す：work.py queue nine 2026-12-27 → push → saru-youtube-publish を dispatch"""
    q = H.parents[2] / "queue" / f"{date}-{slug}"; assert not q.exists(), q; (H / "works" / slug / "final").rename(q); print(q)


def preview(slug):
    """声なしの確かめ用（30 コマ/秒、540p）→ out/w-<slug>-preview.mp4"""
    import shutil; events(slug); d = B / ("w-" + slug); node(slug, "frames", "4", FPS="30"); (H / "out").mkdir(exist_ok=True); o = H / "out" / f"w-{slug}-preview.mp4"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", "30", "-i", str(d / "frames" / "f%05d.jpg"), "-i", str(d / "mix.wav"), "-c:v", "libx264", "-crf", "24", "-pix_fmt", "yuv420p", "-vf", "scale=540:960:flags=lanczos", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", str(o)], check=True); shutil.rmtree(d / "frames"); print(o)


def qa(slug):
    f = H / "out" / f"w-{slug}.mp4"; j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(f)], capture_output=True, text=True, check=True).stdout); v = j["streams"][0]; e = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(f), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; I, P = float(re.findall(r"I:\s+(-?[\d.]+)", e)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+)", e)[-1]); sec = float(j["format"]["duration"])
    node(slug, "texts"); X = json.loads((B / f"w-{slug}" / "texts.json").read_text()); bad = {}
    for q in X:
        for t in q["texts"]:
            if t.get("k") in ("head", "sub", "src", "num", "lab", "label", "say") and t.get("a", 1) > .5 and (t["box"][0] < 40 or t["box"][2] > 1040 or t["box"][1] < 90 or t["box"][3] > 1690): bad.setdefault(t["s"], []).append(q["t"])
    bad = {k: v for k, v in bad.items() if len(v) >= 4}; r = dict(size=[v["width"], v["height"]], fps=v["r_frame_rate"], sec=round(sec, 2), lufs=I, tp=P, bytes=int(j["format"]["size"]), out_of_frame=bad); r["pass"] = r["size"] == [1080, 1920] and r["fps"] == "60/1" and 28 <= sec <= 41 and -16.5 <= I <= -13 and P <= -.8 and not bad; print(json.dumps(r, ensure_ascii=False)); return r["pass"]


if __name__ == "__main__":
    c, a = sys.argv[1], sys.argv[2:]
    if c == "req": req(a[0], a[1:])
    elif c == "all": prep(a[0]); mix(a[0]); render(a[0]); qa(a[0])
    else: {"prep": prep, "est": est, "sheet": sheet, "mix": mix, "render": render, "mux": mux, "hold": hold, "queue": queue, "preview": preview, "qa": qa, "events": events}[c](*a)
