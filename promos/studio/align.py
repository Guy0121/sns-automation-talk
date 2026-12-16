#!/usr/bin/env python3
"""Studio format: phrase-level timing for kinetic captions.

usage: python3 promos/studio/align.py <slug>            real narration: film/timing.json (vox.py timing) + build/vo_tight.wav
       python3 promos/studio/align.py <slug> --provisional   no narration yet: estimate everything from character counts

Writes promos/<slug>/film/phrases.json:
  {"provisional": bool, "D": seconds, "lines": [{"t0","t1","text","phrases":[{"t0","t1","text"}]}]}
Each line is split into phrases at 、。？！; with real audio, phrase boundaries snap to the pauses inside the line
(energy below a floor for >= 70 ms); otherwise they are placed by character share.
"""
import json, re, sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parents[1]
PUNCT = "、。？！"


def phrases_of(text):
    out, cur = [], ""
    for ch in text:
        cur += ch
        if ch in PUNCT:
            out.append(cur)
            cur = ""
    if cur:
        out.append(cur)
    return out


def weight(p):
    return max(1, len(re.sub(f"[{PUNCT}\\s]", "", p)))


def pauses(x, sr, t0, t1, floor):
    hop = int(sr * 0.01)
    a, b = int(t0 * sr), int(t1 * sr)
    seg = x[a:b]
    if len(seg) < hop * 4:
        return []
    env = np.sqrt(np.convolve(seg ** 2, np.ones(hop) / hop, mode="valid")[::hop])
    quiet = env < floor
    res, i = [], 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]:
                j += 1
            if j - i >= 7 and i > 10 and j < len(quiet) - 10:
                res.append((t0 + i * 0.01, t0 + j * 0.01))
            i = j
        else:
            i += 1
    return res


def place(line_t0, line_t1, parts, gaps):
    w = np.array([weight(p) for p in parts], float)
    cum = np.cumsum(w)[:-1] / w.sum()
    bounds = []
    for c in cum:
        guess = line_t0 + c * (line_t1 - line_t0)
        best = min(gaps, key=lambda g: abs((g[0] + g[1]) / 2 - guess)) if gaps else None
        if best and abs((best[0] + best[1]) / 2 - guess) < 0.45 and best not in [b[2] for b in bounds]:
            bounds.append((best[0], best[1], best))
        else:
            bounds.append((guess, guess, None))
    ph, cur = [], line_t0
    for k, p in enumerate(parts):
        end = bounds[k][0] if k < len(bounds) else line_t1
        ph.append({"t0": round(cur, 3), "t1": round(max(end, cur + 0.2), 3), "text": p})
        cur = bounds[k][1] if k < len(bounds) else line_t1
    return ph


def main():
    slug = sys.argv[1]
    prov = "--provisional" in sys.argv
    P = ROOT / slug
    req = json.loads((P / "narration-request.json").read_text(encoding="utf-8"))
    texts = [ln["text"] for ln in req["lines"]]
    lines = []
    if prov:
        t, cps = 0.35, 7.1
        for k, tx in enumerate(texts):
            n = weight(tx) + 1.2 * sum(tx.count(c) for c in "、") + 2.0 * sum(tx.count(c) for c in "。？！")
            d = n / (cps * (0.9 if k == 0 else 1.0))
            lines.append({"t0": round(t, 3), "t1": round(t + d, 3), "text": tx, "phrases": place(t, t + d, phrases_of(tx), [])})
            t += d + 0.25
        D = round(t - 0.25 + 2.4, 3)
    else:
        tim = json.loads((P / "film" / "timing.json").read_text(encoding="utf-8"))
        sr, x = wavfile.read(P / tim["tight"]["file"])
        x = x.astype(np.float64) / 32768
        x = x.mean(axis=1) if x.ndim > 1 else x
        floor = 0.06 * np.percentile(np.abs(x[np.abs(x) > 0.01]), 95)
        for (t0, t1), tx in zip(tim["lines"], texts):
            gaps = pauses(x, sr, t0, t1, floor)
            lines.append({"t0": t0, "t1": t1, "text": tx, "phrases": place(t0, t1, phrases_of(tx), gaps), "pauses": [[round(a, 3), round(b, 3)] for a, b in gaps]})
        D = tim["D"]
    out = {"provisional": prov, "D": D, "lines": lines}
    (P / "film").mkdir(exist_ok=True)
    (P / "film" / "phrases.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for ln in lines:
        print(f"{ln['t0']:6.2f}-{ln['t1']:6.2f}", " | ".join(f"{p['t0']:.2f} {p['text']}" for p in ln["phrases"]))
    print("D", D, "provisional" if prov else "")


if __name__ == "__main__":
    main()
