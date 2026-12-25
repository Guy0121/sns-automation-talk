#!/usr/bin/env python3
"""型 × 3 パターン（声・演技・曲・効果音）の組み立て。
  variants.py prep  <film> [A B C]     声（voice/takes/<film>-A.flac）があれば切り分けて合わせ、無ければ見積もりの長さで仮の時刻 → build/<film>-A/spec.json
  variants.py mix   <film> [A B C]     audio/scores/<film>.py の A(m)・B(m)・C(m) を鳴らして仕上げ → build/<film>-A/mix.wav と検査の数字
  variants.py video <film> [A B C]     映像を spec の時刻で書き出し、mix.wav を付ける → out/<film>-A.mp4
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
    s = spec(film, v); b = HERE / "build" / f"{film}-{v}"; m = e.Mix(s); getattr(score(film), v)(m); vo = sf.read(b / "voice.wav")[0] if not s["provisional"] else None; o = getattr(m, "master", {})
    ghost = vo is None and __import__("os").environ.get("GHOST")
    if ghost:                                              # 声が無い間の試し：公開済みの別の語りを同じ時刻に置き、声との釣り合いだけを見る（mix.wav は書かない）
        g, sr = sf.read(HERE.parents[1] / "vox-sunk" / "narration" / "narration.wav"); vo = np.zeros(m.L); q = 5.3
        for p in s["phrases"]: n = int((p["t1"] - p["t0"]) * sr); i = int(p["t0"] * sr); vo[i:i + n] = g[int(q * sr):int(q * sr) + n]; q += 3.1
    x, st = m.render(vo, voice_fx=CAST[film][v]["fx"], **o); ghost or sf.write(b / "mix.wav", x, 48000, subtype="PCM_24"); r = e.report(m, x, st); r["ears"] = None if ghost else ears.score((x, 48000)); r["var"] = f"{film}-{v}" + ("(ghost)" if ghost else "")
    if stems or __import__("os").environ.get("STEMS"):
        for k, y in st.items(): sf.write(b / f"stem_{k}.wav", y[: m.N], 48000)
    r["stems_LUFS"] = {k: round(e.lufs(y[: m.N]), 1) for k, y in st.items() if np.abs(y).max() > 1e-5}
    ghost or (b / "report.json").write_text(json.dumps(r, ensure_ascii=False)); print(json.dumps(r, ensure_ascii=False)); return r


def video(film, v, workers="4"):
    b = HERE / "build" / f"{film}-{v}"; import os
    subprocess.run(["node", "render.cjs", film, "frames", workers], cwd=HERE, check=True, env=dict(os.environ, VAR=v)); (HERE / "out").mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", "60", "-i", str(b / "frames" / "f%05d.jpg"), "-i", str(b / "mix.wav"), "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "18M", "-bufsize", "18M", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-vf", "scale=out_color_matrix=bt709:in_range=pc:out_range=tv", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", str(HERE / "out" / f"{film}-{v}.mp4")], check=True)
    shutil.rmtree(b / "frames")


if __name__ == "__main__":
    c, film, vs = sys.argv[1], sys.argv[2], sys.argv[3:] or list("ABC")
    for f in ([film] if film != "all" else list(FILMS)):
        for v in vs:
            if c == "ev":
                s = spec(f, v); print("D", s["D"], "beat", round(60 / s["bpm"], 4), "cuts", s["cuts"]); [print(" ", q["id"], q["t0"], q["t1"], q["text"]) for q in s["phrases"]]; [print(" ", k, x) for k, x in s["ev"].items()]
            else: {"prep": prep, "mix": mix, "video": video}[c](f, v)
