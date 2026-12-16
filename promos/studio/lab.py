#!/usr/bin/env python3
"""Pattern lab (owner 2026-12-16: 「一旦5秒の動画何パターンか作ってみて、で比較しようかな」).

Short clips (6.0 s = 3 bars at 120 BPM) that all use the SAME narration (vox-jam line 1, the whisper hook, already paid for)
so that only the direction differs: visuals, motion, type, components, music, SFX, and how the hook is told.

  python3 promos/studio/lab.py hook                      shared voice + phrases -> promos/studio/lab/hook-jam/ (from vox-jam)
  python3 promos/studio/lab.py new <slug>                scaffold promos/<slug>/ (film/index.html, film/main.js, film/phrases.json, sound.py)
  python3 promos/studio/lab.py sheet <slug> t1,t2,..     stills -> promos/<slug>/build/sheet + build/contact.png
  python3 promos/studio/lab.py render <slug>             60 fps frames -> sound.py music + SFX + voice -> out/<slug>.mp4 -> qa
  python3 promos/studio/lab.py remix <slug>             audio only (after a sound.py or voice change): mix -> encode -> qa
  python3 promos/studio/lab.py qa <slug>                 1080x1920, 60 fps, -15..-13 LUFS, peak <= -1 dBFS, 5.5..6.5 s
  python3 promos/studio/lab.py reel <out.mp4> <slug>:<label> ...   the clips back to back with a label card (for comparing)

A pattern's sound.py defines
  music(m, events) -> np.ndarray (N, 2) at 48 kHz       m = build/music.json {bpm, cues, D, lines, automation}
  SFX = {name: fn(ev) -> (signal, preroll_s)}           optional: new effect recipes (the 39 in audio.py stay available)
  GAIN = {name: gain}                                   optional: per-effect gains
  MIX = {"music": .4, "sfx": .6, "duck_db": -8}         optional
Everything in promos/studio/audio.py is importable (from audio import *): kick, snare, clap, hat, shaker, sub_bass, pluck,
ks_pluck, marimba, bells, glock, musicbox, ep, pad, rim, riser, impact, sfx_whoosh, tone_sweep, reverb, delay, comp, sat, put, pan2, hz, ...
No paid generation here. Each pattern renders on its own port, so several can be built at once.
"""
import importlib.util, json, re, subprocess, sys, zlib
from pathlib import Path

HERE = Path(__file__).resolve().parent
PROMOS = HERE.parent
sys.path.insert(0, str(HERE))
HOOK = HERE / "lab" / "hook-jam"
CLIP_D = 6.0


def run(cmd, capture=False, env=None):
    print("$", " ".join(str(c) for c in cmd), flush=True)
    import os
    e = dict(os.environ, **(env or {}))
    r = subprocess.run([str(c) for c in cmd], capture_output=capture, text=True, env=e)
    if r.returncode:
        if capture:
            print(r.stdout[-3000:], r.stderr[-3000:])
        raise SystemExit(f"failed: {cmd[0]} ({r.returncode})")
    return (r.stdout + r.stderr) if capture else ""


def port(slug):
    return str(8800 + zlib.crc32(slug.encode()) % 150)


def hook():
    import numpy as np
    from scipy.io import wavfile
    sys.path.insert(0, str(PROMOS / "vox-shorts"))
    import vox
    P = PROMOS / "vox-jam"
    ph = json.loads((P / "film" / "phrases.json").read_text())
    assert not ph.get("provisional"), "vox-jam timing must be real (make.py timing vox-jam)"
    v = vox.vo_chain(P, ph["D"])[: int(CLIP_D * 48000)]
    a, b = int((ph["lines"][0]["t1"] + 0.05) * 48000), int((ph["lines"][0]["t1"] + 0.17) * 48000)   # line 2 starts at 5.35 s: keep line 1 only
    v[a:b] *= np.linspace(1, 0, b - a)
    v[b:] = 0
    HOOK.mkdir(parents=True, exist_ok=True)
    wavfile.write(HOOK / "vo.wav", 48000, (np.clip(v, -1, 1) * 32767).astype(np.int16))
    out = {"provisional": False, "D": CLIP_D, "source": "promos/vox-jam (line 1, whisper hook)", "lines": [ph["lines"][0]]}
    (HOOK / "phrases.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    print("hook ready:", HOOK, "line:", out["lines"][0]["text"], [(p["t0"], p["t1"], p["text"]) for p in out["lines"][0]["phrases"]])


INDEX = """<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<link rel="stylesheet" href="../../studio/fonts/fonts.css">
<style>html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#111}#root{position:absolute;inset:0;overflow:hidden}</style>
</head><body><div id="root"></div>
<script src="../../studio/vendor/gsap/gsap.min.js"></script>
<script src="../../studio/vendor/gsap/CustomEase.min.js"></script>
<script src="../../studio/vendor/gsap/CustomBounce.min.js"></script>
<script src="../../studio/vendor/gsap/CustomWiggle.min.js"></script>
<script src="../../studio/vendor/gsap/DrawSVGPlugin.min.js"></script>
<script src="../../studio/vendor/gsap/MorphSVGPlugin.min.js"></script>
<script src="../../studio/vendor/gsap/MotionPathPlugin.min.js"></script>
<script src="../../studio/vendor/gsap/SplitText.min.js"></script>
<script src="../../studio/engine/studio.js"></script>
<script src="main.js"></script>
</body></html>
"""

MAIN = """// __SLUG__: one lab pattern (6.0 s). Narration: vox-jam line 1 (see film/phrases.json for phrase times).
STUDIO.define({
  phrases: 'phrases.json', bpm: 120,
  fonts: ['900 80px "Noto Sans JP"'],
  build(S) {
    const root = document.getElementById('root');
    const el = document.createElement('div');
    el.textContent = S.L[0].text;
    el.style.cssText = 'position:absolute;left:80px;right:80px;top:900px;color:#fff;font:900 60px "Noto Sans JP"';
    root.appendChild(el);
    S.tl.from(el, { opacity: 0, y: 40, duration: .4 }, S.q(S.kw(0, 'アプリ')));
    S.sfx('whoosh', S.q(S.kw(0, 'アプリ')) - .1, { dur: .3 });
    S.cue('start', 0);
  },
});
"""

SOUND = """# __SLUG__: music + extra SFX for this pattern (see promos/studio/lab.py for the contract).
import numpy as np
from audio import *


def music(m, events):
    D, bpm = m["D"], m["bpm"]
    N = int(D * SR)
    beat = 60 / bpm
    out = np.zeros((N + SR * 2, 2))
    for k in range(int(D / beat)):
        put(out, pan2(kick(0.8), 0), k * beat)
    return out[:N]


SFX = {}
GAIN = {}
MIX = {"music": .4, "sfx": .6, "duck_db": -8}
"""


def new(slug):
    P = PROMOS / slug
    (P / "film").mkdir(parents=True, exist_ok=True)
    for path, txt in ((P / "film" / "index.html", INDEX), (P / "film" / "main.js", MAIN), (P / "sound.py", SOUND), (P / ".gitignore", "build/\nout/\n")):
        if not path.exists():
            path.write_text(txt.replace("__SLUG__", slug))
    (P / "film" / "phrases.json").write_text((HOOK / "phrases.json").read_text())
    print("scaffolded", P)


def sheet(slug, times):
    out = run(["node", HERE / "render.cjs", slug, "sheet", times], capture=True, env={"PORT": port(slug)})
    print(out.strip()[-800:])
    run([sys.executable, HERE / "contact.py", PROMOS / slug / "build" / "sheet", PROMOS / slug / "build" / "contact.png", "5"])
    if "failed" in out or re.search(r"errors \[(?!\])", out):
        raise SystemExit("page errors (see above)")


def load_sound(slug):
    spec = importlib.util.spec_from_file_location(f"sound_{slug.replace('-', '_')}", PROMOS / slug / "sound.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def mix(slug):
    import numpy as np
    from scipy.io import wavfile
    import audio as A
    P = PROMOS / slug
    B = P / "build"
    m = json.loads((B / "music.json").read_text())
    events = json.loads((B / "events.json").read_text())
    snd = load_sound(slug)
    D = m["D"]
    N = int(D * A.SR)
    mus = np.asarray(snd.music(m, events), dtype=float)
    mus = np.concatenate([mus, np.zeros((max(0, N - len(mus)), 2))])[:N]
    extra = getattr(snd, "SFX", {})
    orig = A.render_sfx
    A.render_sfx = lambda ev: (lambda r: r if isinstance(r, tuple) else (r, 0.0))(extra[ev["type"]](ev)) if ev["type"] in extra else orig(ev)
    A.GAIN.update(getattr(snd, "GAIN", {}))
    sfx = A.sfx_bus(events, D) if events else np.zeros((N, 2))
    A.render_sfx = orig
    sr, v = wavfile.read(HOOK / "vo.wav")
    v = v.astype(float) / 32768
    v = np.concatenate([v, np.zeros(max(0, N - len(v)))])[:N]
    mx = dict({"music": .4, "sfx": .6, "duck_db": -8}, **getattr(snd, "MIX", {}))
    md = A.duck(v, m["lines"], N, mx["duck_db"], False)[:, None]
    sd = A.duck(v, m["lines"], N, -2.5, False)[:, None]
    mus = mus / (np.abs(mus).max() or 1) * 0.8
    sfx = sfx / (np.abs(sfx).max() or 1) * 0.75
    premix = np.stack([v, v], 1) + mus * mx["music"] * md + sfx * mx["sfx"] * sd
    if True:
        A.wr(B / "music_only.wav", mus * 0.8)
        A.wr(B / "sfx_only.wav", sfx)
    A.wr(B / "premix.wav", premix / max(1.0, np.abs(premix).max() / 0.98))
    j = A.loudnorm(B / "premix.wav", B / "mix.wav")
    print("mix ok", slug, "events", len(events), "LUFS in", j["input_i"], "out", j["output_i"], "TP", j["output_tp"])
    return A


def render(slug):
    out = run(["node", HERE / "render.cjs", slug, "frames", "2"], capture=True, env={"PORT": port(slug)})
    print(out.strip()[-800:])
    if "failed" in out or ("errors [" in out and "errors []" not in out):
        raise SystemExit("page errors during render (see above)")
    A = mix(slug)
    A.encode(slug)
    qa(slug)


def remix(slug):
    A = mix(slug)
    A.encode(slug)
    qa(slug)


def qa(slug):
    P = PROMOS / slug
    mp4 = P / "out" / f"{slug}.mp4"
    probe = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", mp4], capture=True))
    v = next(s for s in probe["streams"] if s["codec_type"] == "video")
    lo = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(mp4), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", lo)[-1])
    pk = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", lo)[-1])
    res = {"file": str(mp4.relative_to(PROMOS.parent)), "width": v["width"], "height": v["height"], "fps": v["r_frame_rate"],
           "duration": float(probe["format"]["duration"]), "loudness_lufs": I, "true_peak_dbfs": pk, "size_mb": round(int(probe["format"]["size"]) / 1e6, 1)}
    res["pass"] = res["width"] == 1080 and res["height"] == 1920 and res["fps"] == "60/1" and -15 <= I <= -13 and pk <= -1.0 and 5.5 <= res["duration"] <= 6.5
    (P / "build" / "qa.json").write_text(json.dumps(res, indent=2) + "\n")
    print(json.dumps(res, ensure_ascii=False))
    if not res["pass"]:
        raise SystemExit("QA failed")


def reel(out, items):
    """Clips back to back; a 0.9 s card with the label before each (same audio loudness, 1080x1920 60 fps)."""
    tmp = Path(out).with_suffix("")
    tmp.mkdir(parents=True, exist_ok=True)
    parts = []
    font = next((f for f in [Path("/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc")] if f.exists()), None)   # web fonts are woff2 subsets; ffmpeg needs one whole file
    for k, it in enumerate(items):
        slug, label = it.split(":", 1)
        src = PROMOS / slug / "out" / f"{slug}.mp4" if (PROMOS / slug / "out" / f"{slug}.mp4").exists() else Path(slug)
        card = tmp / f"card{k}.mp4"
        txt = label.replace(":", "\\:").replace("'", "")
        ff = f":fontfile={font}" if font else ""
        run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=0x101010:s=1080x1920:r=60:d=0.9", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
             "-t", "0.9", "-vf", f"drawtext=text='{txt}':fontsize=110:fontcolor=white:x=(w-tw)/2:y=(h-th)/2{ff}",
             "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-ar", "48000", "-b:a", "192k", str(card)])
        clip = tmp / f"clip{k}.mp4"
        run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vf", "fps=60,scale=1080:1920", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p",
             "-c:a", "aac", "-ar", "48000", "-ac", "2", "-b:a", "192k", str(clip)])
        parts += [card, clip]
    lst = tmp / "list.txt"
    lst.write_text("".join(f"file '{Path(p).resolve()}'\n" for p in parts))   # concat resolves relative paths against the list file
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", "-movflags", "+faststart", str(out)])
    print("reel", out)


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "hook":
        hook()
    elif cmd == "sheet":
        sheet(sys.argv[2], sys.argv[3])
    elif cmd == "reel":
        reel(sys.argv[2], sys.argv[3:])
    else:
        {"new": new, "render": render, "qa": qa, "mix": mix, "remix": remix}[cmd](sys.argv[2])
