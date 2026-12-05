#!/usr/bin/env python3
"""vox-sky finishing steps (no paid calls).

  python3 finish.py timing   narration/narration.wav -> film/timing.json (measured line starts/ends, lead silence trimmed)
  python3 finish.py mix      narration + calm BGM (scripts/generate_calm_bgm.py, gain 0.30, ducked) -> build/mix.wav, -14 LUFS, TP -1.5
  python3 finish.py encode   build/frames/*.jpg + build/mix.wav -> out/vox-sky.mp4 (1080x1920, 30 fps, H.264 + AAC)
Line boundaries are the 8 longest pauses of the measured audio (the narration is one call with one item per line),
checked against the request's line count; nothing is invented.
"""
import json
import math
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SR = 48000
LEAD = 0.45      # seconds of silence kept before the first word
TAIL = 1.8       # seconds after the last word


def load_mono(path):
    sr, x = wavfile.read(path)
    x = x.astype(np.float64)
    if x.ndim > 1:
        x = x.mean(axis=1)
    peak = np.abs(x).max() or 1.0
    return sr, x / peak


def timing():
    """Line boundaries: among all pauses >= 150 ms, choose n-1 so each line's length best matches its character count
    (dynamic programming on log duration error, small bonus for longer pauses). Sentence-final pauses inside a line can be
    as long as line gaps, so 'take the longest pauses' mis-assigns lines; checked again by the c/s spread printed below."""
    req = json.loads((HERE / "narration-request.json").read_text(encoding="utf-8"))
    texts = [ln["text"] for ln in req["lines"]]
    n = len(texts)
    chars = np.array([len(re.sub(r"[、。？！\s]", "", t)) for t in texts], float)
    sr, x = load_mono(HERE / "narration" / "narration.wav")
    hop = int(sr * 0.01)
    env = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x) - hop, hop)])
    voiced = env > 0.02
    idx = np.flatnonzero(voiced)
    first, last = idx[0], idx[-1]
    gaps, i = [], first
    while i < last:
        if not voiced[i]:
            j = i
            while j < last and not voiced[j]:
                j += 1
            if j - i >= 15:
                gaps.append((i, j))
            i = j
        else:
            i += 1
    G = len(gaps)
    if G < n - 1:
        raise SystemExit(f"only {G} pauses for {n} lines; check the audio by ear")
    starts = [first] + [g[1] for g in gaps]
    ends = [g[0] for g in gaps] + [last]
    rate = ((last - first) / 100 - (n - 1) * 1.0) / chars.sum()  # speech rate, assuming ~1 s between lines
    memo = {}

    def solve(line, s):
        if (line, s) in memo:
            return memo[(line, s)]
        if line == n - 1:
            d = (ends[G] - starts[s]) / 100
            res = (math.log(d / (chars[line] * rate)) ** 2, [])
        else:
            res = (float("inf"), None)
            for e in range(s, G - (n - 2 - line)):
                d = (ends[e] - starts[s]) / 100
                cost = math.log(d / (chars[line] * rate)) ** 2 - 0.15 * (gaps[e][1] - gaps[e][0]) / 100
                sub = solve(line + 1, e + 1)
                if sub[1] is not None and cost + sub[0] < res[0]:
                    res = (cost + sub[0], [e] + sub[1])
        memo[(line, s)] = res
        return res

    _, chosen = solve(0, 0)
    S = [first] + [gaps[e][1] for e in chosen]
    E = [gaps[e][0] for e in chosen] + [last]
    offset = first * 0.01 - LEAD
    lines = [[round(s * 0.01 - offset, 3), round(e * 0.01 - offset, 3)] for s, e in zip(S, E)]
    cps = [round(c / ((e - s) / 100), 2) for c, s, e in zip(chars, S, E)]
    out = {"lines": lines, "D": round(lines[-1][1] + TAIL, 3), "audio_offset": round(offset, 3), "chars_per_second": cps,
           "method": "dp-char-count", "source": "narration/narration.wav"}
    (HERE / "film" / "timing.json").write_text(json.dumps(out, indent=2) + "\n", encoding="utf-8")
    for t, (s, e), c in zip(texts, lines, cps):
        print(f"{s:6.2f}-{e:6.2f} {c:4.1f} c/s  {t}")
    if max(cps) / min(cps) > 2.0:
        raise SystemExit("speaking rate spread > 2x: boundaries are doubtful, check by ear")


def mix():
    tim = json.loads((HERE / "film" / "timing.json").read_text(encoding="utf-8"))
    D, off = tim["D"], tim["audio_offset"]
    N = int(round(D * SR))
    build = HERE / "build"
    build.mkdir(exist_ok=True)
    subprocess.run([sys.executable, str(ROOT / "scripts" / "generate_calm_bgm.py"), "--output-dir", str(build), "--duration", str(D + 1)], check=True)
    bgm_path = next(p for p in build.glob("*.wav") if "bgm" in p.name.lower() or "music" in p.name.lower())
    sr, vo = wavfile.read(HERE / "narration" / "narration.wav")
    assert sr == SR, sr
    vo = vo.astype(np.float64) / 32768
    if vo.ndim > 1:
        vo = vo.mean(axis=1)
    s0 = int(round(off * SR))
    vo = vo[s0:] if s0 >= 0 else np.concatenate([np.zeros(-s0), vo])
    vo = np.concatenate([vo, np.zeros(max(0, N - len(vo)))])[:N]
    sr2, bg = wavfile.read(bgm_path)
    assert sr2 == SR, sr2
    bg = bg.astype(np.float64) / (32768 if bg.dtype == np.int16 else 1)
    bg = bg if bg.ndim > 1 else np.stack([bg, bg], 1)
    bg = np.concatenate([bg, np.zeros((max(0, N - len(bg)), 2))])[:N]
    # side-chain ducking: narration envelope (attack 60 ms, release 420 ms) pulls the bed down 9 dB
    a, r = np.exp(-1 / (0.06 * SR)), np.exp(-1 / (0.42 * SR))
    lvl = np.abs(vo)
    env = np.empty(N)
    e = 0.0
    for i in range(N):
        v = lvl[i]
        e = a * e + (1 - a) * v if v > e else r * e + (1 - r) * v
        env[i] = e
    duck = 1 - (1 - 10 ** (-9 / 20)) * np.clip(env / 0.05, 0, 1)
    fade = np.clip(np.minimum(np.arange(N) / (1.5 * SR), (N - np.arange(N)) / (1.5 * SR)), 0, 1)
    music = bg * (0.30 * duck * fade)[:, None]
    out = np.stack([vo, vo], 1) + music
    wavfile.write(build / "premix.wav", SR, (np.clip(out, -1, 1) * 32767).astype(np.int16))
    meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(build / "premix.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                          capture_output=True, text=True).stderr
    j = json.loads(meas[meas.rindex("{"):meas.rindex("}") + 1])
    af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
          f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(build / "premix.wav"), "-af", af, "-ar", str(SR), str(build / "mix.wav")], check=True)
    print("mix ok", bgm_path.name, "measured", j["input_i"], "LUFS ->", j["output_i"])


def encode():
    info = json.loads((HERE / "build" / "frames.json").read_text())
    out = HERE / "out"
    out.mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-framerate", "30", "-i", str(HERE / "build" / "frames" / "f%05d.jpg"),
                    "-i", str(HERE / "build" / "mix.wav"), "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-maxrate", "10M", "-bufsize", "20M", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-frames:v", str(info["N"]), "-shortest", "-movflags", "+faststart",
                    str(out / "vox-sky.mp4")], check=True)
    print("encoded", out / "vox-sky.mp4")


if __name__ == "__main__":
    {"timing": timing, "mix": mix, "encode": encode}[sys.argv[1]]()
