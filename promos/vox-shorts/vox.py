#!/usr/bin/env python3
"""Vox-style shorts: timing, original score, sound design, mix and encode (no paid calls, no third-party audio).

  python3 vox.py timing <project>   narration/narration.wav -> film/timing.json (DP on character counts, lead trimmed)
  python3 vox.py audio  <project>   build/grid.json + build/events.json -> build/music.wav, build/sfx.wav, build/vo.wav, build/mix.wav
  python3 vox.py encode <project>   build/frames + build/mix.wav -> out/<project>.mp4

Score: an original, synthesized documentary cue in D minor (FM electric piano, warm pad, sub bass, soft ticks and a
low pulse). The film gives one tempo per scene so every scene is a whole number of bars: chords change on the cut,
pulses sit on the grid, intensity follows the scene index (intro, build, peak, resolve). Sound design: paper slides,
photo drops, sticky-note slaps, marker and pen strokes, pins, ticks, soft whooshes and one low hook boom, all
synthesized here and placed by the film's own event list (same snapped times as the visuals). Mix: narration first
(HPF, gentle compression, presence), music ducked ~10 dB under speech, SFX ~3 dB, shared reverb, -14 LUFS, TP -1.5 dB.
"""
import json
import math
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter, sosfilt

ROOT = Path(__file__).resolve().parents[1]
SR = 48000
LEAD, TAIL = 0.45, 2.4
RATE, GAP_MIN, GAP_MAX, LEAD_TIGHT = 1.07, 0.40, 0.60, 0.35   # narration tempo (see timing())
rng = np.random.default_rng(7)


# ---------------------------------------------------------------- timing
def load_mono(path):
    sr, x = wavfile.read(path)
    x = x.astype(np.float64)
    if x.ndim > 1:
        x = x.mean(axis=1)
    return sr, x / (np.abs(x).max() or 1.0)


def style_of(P):
    """promos/<slug>/style.json (optional): {"style": "beat", "rate": 1.15, "gap": [0.12, 0.28]} -> faster, tighter narration."""
    f = P / "style.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}


def timing(proj):
    P = ROOT / proj
    sty = style_of(P)
    RATE_ = sty.get("rate", RATE)
    GMIN, GMAX = sty.get("gap", [GAP_MIN, GAP_MAX])
    req = json.loads((P / "narration-request.json").read_text(encoding="utf-8"))
    texts = [ln["text"] for ln in req["lines"]]
    n = len(texts)
    chars = np.array([len(re.sub(r"[、。？！\s]", "", t)) for t in texts], float)
    sr, x = load_mono(P / "narration" / "narration.wav")
    hop = int(sr * 0.01)
    env = np.sqrt(np.convolve(x ** 2, np.ones(hop) / hop, mode="valid")[::hop])
    voiced = env > 0.02
    idx = np.flatnonzero(voiced)
    first, last = int(idx[0]), int(idx[-1])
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
        raise SystemExit(f"only {G} pauses for {n} lines")
    starts, ends = [first] + [g[1] for g in gaps], [g[0] for g in gaps] + [last]
    rate = ((last - first) / 100 - (n - 1) * 1.0) / chars.sum()
    memo = {}

    def solve(line, s):
        if (line, s) in memo:
            return memo[(line, s)]
        if line == n - 1:
            res = (math.log(((ends[G] - starts[s]) / 100) / (chars[line] * rate)) ** 2, [])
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
    # Tempo: the narration is already paid for and is never regenerated for length. Tighten it locally instead:
    # every line is cut out of the original, time-stretched with ffmpeg atempo (pitch kept) and re-placed with
    # shorter pauses. Rate 1.07 and pauses of 0.40-0.60 s were chosen to stay natural for a calm documentary voice.
    seg_pad_a, seg_pad_b = 0.05, 0.09
    sr0, raw = wavfile.read(P / "narration" / "narration.wav")
    assert sr0 == SR, sr0
    raw = raw.astype(np.float64) / 32768
    raw = raw.mean(axis=1) if raw.ndim > 1 else raw
    tmp = P / "build" / "tight"
    tmp.mkdir(parents=True, exist_ok=True)
    vo = np.zeros(int((len(raw) / SR) * SR))
    lines, pos, cursor = [], LEAD_TIGHT, 0
    for k, (s0, e0) in enumerate(zip(S, E)):
        a_i = max(int(s0 * 0.01 * SR) - int(seg_pad_a * SR), 0)
        b_i = min(int(e0 * 0.01 * SR) + int(seg_pad_b * SR), len(raw))
        if k + 1 < len(S):
            b_i = min(b_i, int((S[k + 1] * 0.01 - 0.05) * SR))
        seg = raw[a_i:b_i].copy()
        ramp = int(0.006 * SR)
        seg[:ramp] *= np.linspace(0, 1, ramp)
        seg[-ramp:] *= np.linspace(1, 0, ramp)
        src, dst = tmp / f"s{k}.wav", tmp / f"t{k}.wav"
        wavfile.write(src, SR, (np.clip(seg, -1, 1) * 32767).astype(np.int16))
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-af", f"atempo={RATE_}", "-ar", str(SR), str(dst)], check=True)
        _, st = wavfile.read(dst)
        st = st.astype(np.float64) / 32768
        lead = seg_pad_a / RATE_                     # stretched lead-in before the first voiced sample
        start = pos - lead
        i0 = int(round(start * SR))
        need = i0 + len(st) + SR
        if need > len(vo):
            vo = np.concatenate([vo, np.zeros(need - len(vo))])
        vo[i0:i0 + len(st)] += st
        dur = (e0 - s0) * 0.01 / RATE_
        lines.append([round(pos, 3), round(pos + dur, 3)])
        orig_gap = ((S[k + 1] - E[k]) * 0.01) if k + 1 < len(S) else 0
        pos = pos + dur + min(max(orig_gap * 0.5, GMIN), GMAX)
    D = round(lines[-1][1] + TAIL, 3)
    vo = vo[:int(D * SR) + SR]
    (P / "build").mkdir(exist_ok=True)
    wavfile.write(P / "build" / "vo_tight.wav", SR, (np.clip(vo, -1, 1) * 32767).astype(np.int16))
    cps = [round(c / (e - s), 2) for c, (s, e) in zip(chars, lines)]
    out = {"lines": lines, "D": D, "audio_offset": 0, "tight": {"rate": RATE_, "gap_min": GMIN, "gap_max": GMAX, "file": "build/vo_tight.wav"},
           "chars_per_second": cps, "method": "dp-char-count+tighten", "source": "narration/narration.wav"}
    (P / "film").mkdir(exist_ok=True)
    (P / "film" / "timing.json").write_text(json.dumps(out, indent=2) + "\n", encoding="utf-8")
    for t, (s, e), c in zip(texts, lines, cps):
        print(f"{s:6.2f}-{e:6.2f} {c:4.1f} c/s  {t}")
    print("D", D, "gaps", [round(lines[i + 1][0] - lines[i][1], 2) for i in range(len(lines) - 1)])
    if max(cps) / min(cps) > (2.4 if sty else 2.0):
        raise SystemExit("speaking rate spread > 2x: boundaries doubtful, check by ear")


# ---------------------------------------------------------------- synthesis helpers
def env_ad(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


def onepole_lp(x, fc):
    a = math.exp(-2 * math.pi * fc / SR)
    return lfilter([1 - a], [1, -a], x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype="high", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype="low", fs=SR, output="sos"), x)


def noise(n):
    return rng.standard_normal(n)


def place(bus, sig, t, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= len(bus) or i + len(sig) <= 0:
        return
    s = sig if i >= 0 else sig[-i:]
    i = max(i, 0)
    m = min(len(s), len(bus) - i)
    th = (pan + 1) * math.pi / 4
    bus[i:i + m, 0] += s[:m] * gain * math.cos(th)
    bus[i:i + m, 1] += s[:m] * gain * math.sin(th)


def reverb(st, mix=0.25, decay=1.8):
    """Small Schroeder plate: 4 parallel combs + 2 allpasses per channel, decorrelated delays."""
    out = np.zeros_like(st)
    for ch, spread in ((0, 0), (1, 23)):
        x = st[:, ch]
        y = np.zeros_like(x)
        for dms in (29.7, 37.1, 41.1, 43.7):
            d = int(SR * dms / 1000) + spread
            g = 10 ** (-3 * d / SR / decay)
            b = np.zeros(d + 1); b[0] = 1
            a = np.zeros(d + 1); a[0] = 1; a[d] = -g
            y += lfilter(b, a, x)
        for dms, g in ((5.0, .7), (1.7, .7)):
            d = int(SR * dms / 1000) + spread // 4
            b = np.zeros(d + 1); b[0] = -g; b[d] = 1
            a = np.zeros(d + 1); a[0] = 1; a[d] = -g
            y = lfilter(b, a, y)
        out[:, ch] = lp(y, 6500) * 0.25
    return st * (1 - mix) + out * mix


# ---------------------------------------------------------------- instruments
def ep_note(f, dur, vel=1.0):
    """FM electric piano: 1:1 carrier/modulator with a decaying index, plus a soft tine partial."""
    n = int((dur + 1.6) * SR)
    t = np.arange(n) / SR
    idx = 1.8 * np.exp(-t / 0.35) + 0.25
    mod = np.sin(2 * np.pi * f * t) * idx
    car = np.sin(2 * np.pi * f * t + mod)
    tine = np.sin(2 * np.pi * f * 7.0 * t) * np.exp(-t / 0.06) * 0.08
    amp = np.minimum(1, t / 0.004) * np.exp(-t / 1.4)
    rel = np.clip(1 - (t - dur) / 0.5, 0, 1)
    return (car + tine) * amp * rel * vel


def pad_chord(freqs, dur):
    n = int((dur + 1.2) * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.12):
            ph = 2 * np.pi * f * (1 + det / 100) * t + rng.uniform(0, 6.28)
            y += sum(np.sin(k * ph) / k for k in range(1, 6))
    y = onepole_lp(y, 1400)
    att = np.minimum(1, t / 0.9)
    rel = np.clip(1 - (t - dur) / 1.2, 0, 1)
    return y * att * rel / (len(freqs) * 4)


def sub_note(f, dur):
    n = int((dur + 0.3) * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(4 * np.pi * f * t)
    return y * np.minimum(1, t / 0.03) * np.clip(1 - (t - dur) / 0.3, 0, 1)


def tick(vel=1.0):
    n = int(0.05 * SR)
    return hp(noise(n), 6500, 4) * env_ad(n, 0.0005, 0.012) * vel


def pulse_kick(vel=1.0):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = 48 + 60 * np.exp(-t / 0.04)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16) * vel


NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def hz(name):
    m = re.match(r"([A-G])(b|#)?(\d)", name)
    k = NOTE[m[1]] + {"b": -1, "#": 1, None: 0}[m[2]] + 12 * (int(m[3]) + 1)
    return 440 * 2 ** ((k - 69) / 12)


# D minor documentary loop, one chord per bar: Dm9, Bbmaj7, Fmaj7, C(add9)
CHORDS = [("D2", ["F3", "A3", "C4", "E4"]), ("Bb1", ["D3", "F3", "A3", "C4"]),
          ("F2", ["E3", "A3", "C4", "G4"]), ("C2", ["E3", "G3", "D4", "G4"])]


def score(grid, D):
    N = int(D * SR) + SR
    ep, pad, bass, perc = (np.zeros((N, 2)) for _ in range(4))
    nsc = len(grid)
    bar_i = 0
    for si, sc in enumerate(grid):
        beat = sc["beat"]
        level = 0 if si == 0 else (1 if si < nsc * 0.45 else (2 if si < nsc - 1 else 3))  # intro, build, peak, resolve
        beats = int(round(sc.get("beats", sc["bars"] * 4)))
        pos = 0
        while pos < beats:
            slot = min(4, beats - pos)                 # a bar, or a closing half bar
            t0 = sc["t0"] + pos * beat
            pos += slot
            root, tones = CHORDS[bar_i % 4]
            bar_i += 1
            freqs = [hz(x) for x in tones]
            place(pad, pad_chord(freqs, slot * beat), t0, 0.55 if level < 3 else 0.45)
            for k, f in enumerate(freqs):
                place(ep, ep_note(f, beat * min(2, slot), 0.55), t0 + k * 0.012, 0.22, pan=-0.3 + 0.2 * k)
            if level >= 1:
                for k, (bt, f) in enumerate([(1.5, freqs[2]), (3.0, freqs[3]), (3.5, freqs[1])]):
                    if bt < slot:
                        place(ep, ep_note(f * 2, beat, 0.4), t0 + bt * beat, 0.16, pan=0.35 - 0.3 * k)
            if 1 <= level < 3:
                place(bass, sub_note(hz(root), slot * beat - 0.05), t0, 0.5)
                for e8 in range(slot * 2):
                    vel = (0.9 if e8 % 2 == 0 else 0.45) * (1.0 if level == 2 else 0.6)
                    place(perc, tick(vel), t0 + e8 * beat / 2 + (0.012 if e8 % 2 else 0), 0.10, pan=0.25)
            if level == 2:
                for bt in (0, 2):
                    if bt < slot:
                        place(perc, pulse_kick(0.9), t0 + bt * beat, 0.35)
    # last chord: resolve on Dm(add9) and let it ring past the end
    last = grid[-1]
    tl = last["t0"] + 0.02
    for k, f in enumerate([hz("D3"), hz("A3"), hz("E4"), hz("F4")]):
        place(ep, ep_note(f, 3.0, 0.5), tl + k * 0.02, 0.18)
    mix = reverb(ep, 0.32, 2.2) + reverb(pad, 0.4, 2.6) + bass + reverb(perc, 0.15, 1.2)
    fade = np.ones(N)
    fe = int((D - 1.2) * SR)
    fade[fe:] = np.clip(1 - np.arange(N - fe) / (1.2 * SR), 0, 1)
    fade[:int(0.25 * SR)] = np.linspace(0, 1, int(0.25 * SR))
    return (mix * fade[:, None])[:int(D * SR)]


# ---------------------------------------------------------------- beat style (hip-hop / boom bap)
def kick808(vel=1.0):
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    f = 46 + 110 * np.exp(-t / 0.025)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22)
    click = hp(noise(n), 2500) * env_ad(n, 0.0003, 0.004) * 0.5
    return np.tanh((body + click) * 1.6) * vel


def snare(vel=1.0):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05) * 0.6
    nz = bp(noise(n), 1200, 7500) * np.exp(-t / 0.11)
    clap = sum(hp(noise(n), 900) * env_ad(n, 0.0004, 0.012) * (np.arange(n) >= int(k * 0.011 * SR)) for k in range(3)) * 0.35
    return (tone + nz + clap) * vel


def hat(vel=1.0, open_=False):
    n = int((0.18 if open_ else 0.05) * SR)
    return hp(noise(n), 7200, 4) * env_ad(n, 0.0004, 0.06 if open_ else 0.013) * vel


def bass808(f, dur):
    n = int((dur + 0.08) * SR)
    t = np.arange(n) / SR
    ff = f * (1 + 0.6 * np.exp(-t / 0.03))
    y = np.sin(2 * np.pi * np.cumsum(ff) / SR)
    return np.tanh(y * 1.8) * np.minimum(1, t / 0.004) * np.clip(1 - (t - dur) / 0.08, 0, 1) * np.exp(-t / max(dur, .3) * .6)


BEAT_CHORDS = [("D2", ["F3", "A3", "D4"]), ("Bb1", ["F3", "Bb3", "D4"]), ("G1", ["G3", "Bb3", "D4"]), ("A1", ["E3", "A3", "C#4"])]


def beat_score(grid, D):
    """Boom-bap on ONE global grid from t = 0 (same grid desk.js snaps cuts, punches and lands to):
    kick on eighths 0 and 3 of every bar, snare on 2 and 6, straight hats, 808 on the root, a minor-key stab per bar,
    a sixteenth snare roll on the beat before every cut, drums out for the last second."""
    N = int(D * SR) + SR
    drums, bass, keys = (np.zeros((N, 2)) for _ in range(3))
    bpm = grid[0].get("bpm") or 92
    B = 60.0 / bpm
    cuts = [sc["t0"] for sc in grid[1:]]
    fill_beats = {int(round(c / B)) - 1 for c in cuts}          # the beat that leads into each cut
    nbeats = int(D / B) + 1
    for g in range(0, nbeats, 4):                               # bars
        root, tones = BEAT_CHORDS[(g // 4) % 4]
        t0 = g * B
        if t0 > D - 1.0:
            break
        for e in range(8):                                     # eighths of this bar
            te = t0 + e * B / 2
            if te > D - 1.0:
                break
            gb = g + e // 2
            if gb in fill_beats:
                if e % 2 == 0:
                    for k in range(4):                         # sixteenth snare roll into the cut
                        place(drums, snare(0.35 + 0.15 * k), te + k * B / 4, 0.55, pan=-0.1 + 0.07 * k)
                continue
            if e in (0, 3):
                place(drums, kick808(0.95 if e == 0 else 0.75), te, 0.75)
            if e in (2, 6):
                place(drums, snare(0.9), te, 0.62, pan=0.05)
            place(drums, hat(0.75 if e % 2 == 0 else 0.45, open_=(e == 7)), te, 0.22, pan=0.3)
        place(bass, bass808(hz(root), B * 1.4), t0, 0.55)
        place(bass, bass808(hz(root), B * 0.6), t0 + 1.5 * B, 0.35)
        for k, x in enumerate(tones):
            place(keys, ep_note(hz(x) * 2, B * 0.45, 0.6), t0, 0.11, pan=-0.25 + 0.25 * k)
            place(keys, ep_note(hz(x) * 2, B * 0.3, 0.45), t0 + 2.5 * B, 0.07, pan=0.25 - 0.25 * k)
    for c in cuts:                                             # a crash-ish kick exactly on every cut
        place(drums, kick808(1.0), c, 0.6)
    mix = drums + bass + reverb(keys, 0.3, 1.6)
    fade = np.ones(N)
    fe = int((D - 1.0) * SR)
    fade[fe:] = np.clip(1 - np.arange(N - fe) / (1.0 * SR), 0, 1)
    return (np.tanh(mix * 0.9) * fade[:, None])[:int(D * SR)]


# ---------------------------------------------------------------- sound design
def sfx_sig(kind, dur):
    if kind == "slide":                       # paper sliding across paper
        n = int(0.42 * SR)
        x = bp(noise(n), 900, 6000) * env_ad(n, 0.12, 0.16)
        return x * (1 + 0.25 * np.sin(2 * np.pi * 23 * np.arange(n) / SR)) * 0.5
    if kind == "drop":                        # photo landing: soft slap + low body
        n = int(0.3 * SR)
        t = np.arange(n) / SR
        slap = hp(noise(n), 1800) * env_ad(n, 0.0008, 0.018)
        body = np.sin(2 * np.pi * np.cumsum(70 + 50 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.09)
        return slap * 0.6 + body * 0.7
    if kind == "slap":                        # sticky note
        n = int(0.2 * SR)
        return hp(noise(n), 1200) * env_ad(n, 0.0005, 0.025) * 0.9
    if kind in ("marker", "pen"):             # felt marker / pen stroke with texture
        d = max(dur, 0.25)
        n = int(d * SR)
        t = np.arange(n) / SR
        lo, hi, am = (2500, 7500, 17) if kind == "marker" else (1800, 5200, 9)
        x = bp(noise(n), lo, hi) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * am * t)))
        e = np.minimum(1, t / 0.03) * np.clip((d - t) / 0.06, 0, 1)
        return x * e * 0.32
    if kind == "stamp":
        n = int(0.4 * SR)
        t = np.arange(n) / SR
        return (hp(noise(n), 900) * env_ad(n, 0.0005, 0.02) * 0.6 +
                np.sin(2 * np.pi * np.cumsum(60 + 70 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.12))
    if kind == "pin":
        n = int(0.25 * SR)
        t = np.arange(n) / SR
        return hp(noise(n), 3000) * env_ad(n, 0.0003, 0.006) * 0.8 + np.sin(2 * np.pi * 1760 * t) * np.exp(-t / 0.05) * 0.25
    if kind == "tick":
        n = int(0.06 * SR)
        t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 2600 * t) + 0.4 * np.sin(2 * np.pi * 5200 * t)) * np.exp(-t / 0.012) * 0.5
    if kind == "whoosh":                      # air past the camera, swept band
        n = int(0.55 * SR)
        t = np.arange(n) / SR
        x = noise(n)
        y = np.zeros(n)
        blk = 256
        for i in range(0, n, blk):
            fc = 400 + 3800 * math.sin(math.pi * min(1, i / n)) ** 2
            seg = x[i:i + blk]
            y[i:i + blk] = onepole_lp(seg, fc)
        e = np.sin(np.pi * np.clip(t / (n / SR), 0, 1)) ** 2
        return hp(y, 250) * e * 0.9
    if kind == "boom":                        # restrained low impact for the hook
        n = int(2.2 * SR)
        t = np.arange(n) / SR
        f = 40 + 45 * np.exp(-t / 0.08)
        body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.7)
        air = lp(noise(n), 900) * env_ad(n, 0.002, 0.3) * 0.25
        return body + air
    if kind == "swell":
        d = max(dur, 1.0)
        n = int(d * SR)
        t = np.arange(n) / SR
        x = bp(noise(n), 300, 5000) * (t / d) ** 2
        return x * np.clip((d - t) / 0.05, 0, 1) * 0.6
    if kind == "hit":                         # punchy impact under a slammed word
        n = int(0.5 * SR)
        t = np.arange(n) / SR
        body = np.sin(2 * np.pi * np.cumsum(55 + 140 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.16)
        crack = hp(noise(n), 1500) * env_ad(n, 0.0003, 0.03) * 0.7
        return np.tanh((body + crack) * 1.5)
    if kind == "scratch":                     # vinyl scratch: band-passed noise with a fast back-and-forth pitch sweep
        n = int(0.42 * SR)
        t = np.arange(n) / SR
        x = noise(n)
        y = np.zeros(n)
        blk = 128
        for i in range(0, n, blk):
            fc = 700 + 2600 * abs(math.sin(2 * math.pi * 3.5 * i / SR))
            y[i:i + blk] = onepole_lp(x[i:i + blk], fc)
        return hp(y, 400) * (np.abs(np.sin(2 * np.pi * 7 * t)) ** .5) * env_ad(n, 0.01, 0.12) * 1.4
    if kind == "pop":                         # bubbly blip
        n = int(0.09 * SR)
        t = np.arange(n) / SR
        return np.sin(2 * np.pi * np.cumsum(700 + 1400 * t / 0.09) / SR) * np.exp(-t / 0.03)
    if kind == "swish":                       # fast air swish for whips and flying paper
        n = int(0.24 * SR)
        t = np.arange(n) / SR
        y = bp(noise(n), 1500, 9000) * np.sin(np.pi * t / (n / SR)) ** 2
        return y * 1.1
    if kind == "thud":                        # short low landing
        n = int(0.16 * SR)
        t = np.arange(n) / SR
        return np.sin(2 * np.pi * np.cumsum(60 + 90 * np.exp(-t / 0.015)) / SR) * np.exp(-t / 0.05) + hp(noise(n), 2000) * env_ad(n, 0.0004, 0.01) * 0.4
    raise ValueError(kind)


GAIN = {"slide": 0.22, "drop": 0.12, "slap": 0.12, "marker": 0.16, "pen": 0.14, "stamp": 0.14, "pin": 0.12,
        "tick": 0.07, "whoosh": 0.09, "boom": 0.32, "swell": 0.08,
        "hit": 0.30, "scratch": 0.16, "pop": 0.10, "swish": 0.13, "thud": 0.16}


def sound(events, D):
    bus = np.zeros((int(D * SR) + SR, 2))
    for e in events:
        sig = sfx_sig(e["type"], e.get("dur", 0))
        place(bus, sig, e["t"], GAIN[e["type"]] * e.get("gain", 1), e.get("pan", 0))
    return reverb(bus, 0.18, 1.1)[:int(D * SR)]


# ---------------------------------------------------------------- narration and mix
def compress(x, thr_db=-22, ratio=2.5, att=0.008, rel=0.12):
    a, r = math.exp(-1 / (att * SR)), math.exp(-1 / (rel * SR))
    lvl = lfilter([1 - r], [1, -r], x ** 2)  # mean-square detector (release-weighted)
    lvl = np.maximum(lvl, lfilter([1 - a], [1, -a], x ** 2))
    db = 10 * np.log10(lvl + 1e-12)
    over = np.maximum(0, db - thr_db)
    return x * 10 ** (-(over * (1 - 1 / ratio)) / 20)


HOOK_WHISPER_STYLE = ("耳元でささやく。秘密を打ち明けるように、低く小さな声で、息まじりに。"
                      "ゆっくりすぎず、言葉ははっきり聞き取れるように。")
WHISPER_FX = "highshelf=f=6000:g=5,acompressor=threshold=-28dB:ratio=4:makeup=4,aecho=0.6:0.3:12:0.2"


def hook_whisper(v, line, below_db=2.5):
    """Owner 2026-12-14 「今後は冒頭囁きで行こう」: line 1 is read as a whisper (lines[0].style in the narration request).
    Here: close-mic treatment (FX4) on that line only, then level it to `below_db` under the rest of the voice."""
    import tempfile
    a, b = max(0, int((line[0] - 0.05) * SR)), min(len(v), int((line[1] + 0.12) * SR))
    seg = v[a:b].copy()
    if len(seg) < SR // 4:
        return v
    with tempfile.TemporaryDirectory() as td:
        src, dst = Path(td) / "a.wav", Path(td) / "b.wav"
        wavfile.write(src, SR, (np.clip(seg, -1, 1) * 32767).astype(np.int16))
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), "-af", f"{WHISPER_FX},atrim=0:{len(seg) / SR:.6f}",
                        "-ac", "1", "-ar", str(SR), str(dst)], check=True)
        _, w = wavfile.read(dst)
    w = w.astype(np.float64) / 32768
    w = np.concatenate([w, np.zeros(max(0, len(seg) - len(w)))])[:len(seg)]
    rest = np.concatenate([v[:a], v[b:]])
    rms = lambda x: math.sqrt(float(np.mean(x[np.abs(x) > 0.01] ** 2))) if np.any(np.abs(x) > 0.01) else 0.0
    rw, rr = rms(w), rms(rest)
    if rw > 0 and rr > 0:
        w *= rr / rw * 10 ** (-below_db / 20)
    f = int(0.02 * SR)
    ramp = np.linspace(0, 1, f)
    w[:f] = w[:f] * ramp + seg[:f] * (1 - ramp)
    w[-f:] = w[-f:] * ramp[::-1] + seg[-f:] * (1 - ramp[::-1])
    out = v.copy()
    out[a:b] = np.clip(w, -1, 1)
    return out


def vo_chain(P, D):
    tim = json.loads((P / "film" / "timing.json").read_text(encoding="utf-8"))
    sr, v = wavfile.read(P / (tim["tight"]["file"] if tim.get("tight") else "narration/narration.wav"))
    assert sr == SR, sr
    v = v.astype(np.float64) / 32768
    v = v.mean(axis=1) if v.ndim > 1 else v
    s0 = int(round(tim["audio_offset"] * SR))
    v = v[s0:] if s0 >= 0 else np.concatenate([np.zeros(-s0), v])
    N = int(D * SR)
    v = np.concatenate([v, np.zeros(max(0, N - len(v)))])[:N]
    if style_of(P).get("hook_whisper") and tim.get("lines"):
        v = hook_whisper(v, tim["lines"][0])
    v = hp(v, 75)
    v = v + 0.25 * bp(v, 2500, 6000)     # gentle presence lift
    v = compress(v)
    return v / (np.abs(v).max() or 1) * 0.7


def duck_env(v, depth_db, att=0.06, rel=0.45):
    a, r = math.exp(-1 / (att * SR)), math.exp(-1 / (rel * SR))
    x = np.abs(v)
    e = np.empty_like(x)
    acc = 0.0
    for i in range(0, len(x), 64):
        blk = x[i:i + 64].max()
        acc = a * acc + (1 - a) * blk if blk > acc else r * acc + (1 - r) * blk
        e[i:i + 64] = acc
    return 1 - (1 - 10 ** (depth_db / 20)) * np.clip(e / 0.08, 0, 1)


def audio(proj):
    P = ROOT / proj
    B = P / "build"
    grid = json.loads((B / "grid.json").read_text())
    events = json.loads((B / "events.json").read_text())
    D = json.loads((P / "film" / "timing.json").read_text())["D"]
    N = int(D * SR)
    beat = bool(grid) and grid[0].get("style") == "beat"
    music = (beat_score if beat else score)(grid, D)[:N]
    sfx = sound(events, D)[:N]
    vo = vo_chain(P, D)
    m_duck = duck_env(vo, -7 if beat else -10)[:, None]
    s_duck = duck_env(vo, -2 if beat else -3)[:, None]
    mix = np.stack([vo, vo], 1) + music * (0.40 if beat else 0.34) * m_duck + sfx * s_duck
    for name, x in (("music", music), ("sfx", sfx), ("vo", np.stack([vo, vo], 1)), ("premix", mix)):
        wavfile.write(B / f"{name}.wav", SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(B / "premix.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                          capture_output=True, text=True).stderr
    j = json.loads(meas[meas.rindex("{"):meas.rindex("}") + 1])
    af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
          f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(B / "premix.wav"), "-af", af, "-ar", str(SR), str(B / "mix.wav")], check=True)
    print("audio ok", proj, "events", len(events), "scenes", len(grid), "premix", j["input_i"], "LUFS ->", j["output_i"], "TP", j["output_tp"])


def encode(proj):
    P = ROOT / proj
    info = json.loads((P / "build" / "frames.json").read_text())
    (P / "out").mkdir(exist_ok=True)
    out = P / "out" / f"{proj}.mp4"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-framerate", "30", "-i", str(P / "build" / "frames" / "f%05d.jpg"),
                    "-i", str(P / "build" / "mix.wav"), "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-maxrate", "10M", "-bufsize", "20M",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-frames:v", str(info["N"]), "-shortest",
                    "-movflags", "+faststart", str(out)], check=True)
    print("encoded", out)


if __name__ == "__main__":
    {"timing": timing, "audio": audio, "encode": encode}[sys.argv[1]](sys.argv[2])
