#!/usr/bin/env python3
"""Studio format: synthesized music + sound effects + voice mix, and the final encode.

usage: python3 promos/studio/audio.py mix <slug>      build/events.json + build/music.json (+ narration) -> build/mix.wav
       python3 promos/studio/audio.py encode <slug>   build/frames (FPS from frames.json) + build/mix.wav -> out/<slug>.mp4
       python3 promos/studio/audio.py demo <slug>     write build/music_only.wav and build/sfx_only.wav for inspection

Everything is synthesized here (numpy/scipy, 48 kHz stereo). No samples.
Music: a beat-grid groove whose density follows the film's cues (build/music.json: bpm, cues[{name,t,...}]).
  cue names: 'intro' (pad + heartbeat), 'build' (adds hats/pluck), 'groove' (full drums + bass), 'lift' (riser into next),
             'stop' (tape-stop to silence), 'drop' (impact + full), 'break' (filtered, half-time), 'answer' (biggest), 'outro' (thins
             out, ends on the bar that loops back to the start). Optional data: {level: 0..4, cutoff: Hz}.
SFX: every event {type, t, gain, pan, pitch, dur} from the film is rendered with the recipe of the same name (SFX below).
Voice: promos/vox-shorts/vox.py vo_chain (tight narration + whisper hook); music is ducked under it.
"""
import json, math, subprocess, sys
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "vox-shorts"))
SR = 48000
RNG = np.random.default_rng(20261216)


# ------------------------------------------------------------------ helpers
def secs(n):
    return np.arange(int(n * SR)) / SR


def noise(n):
    return RNG.standard_normal(int(n))


def bpf(x, lo, hi, order=2):
    lo, hi = max(lo, 20), min(hi, SR / 2 - 100)
    if hi <= lo:
        return x * 0
    return signal.sosfilt(signal.butter(order, [lo, hi], "bandpass", fs=SR, output="sos"), x)


def lpf(x, f, order=2):
    return signal.sosfilt(signal.butter(order, min(f, SR / 2 - 100), "lowpass", fs=SR, output="sos"), x)


def hpf(x, f, order=2):
    return signal.sosfilt(signal.butter(order, max(f, 20), "highpass", fs=SR, output="sos"), x)


def env_exp(n, attack, decay):
    t = np.arange(int(n)) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-np.maximum(t - attack, 0) / max(decay, 1e-4))


def adsr(n, a, d, s, r, hold):
    t = np.arange(int(n)) / SR
    e = np.where(t < a, t / max(a, 1e-4), np.where(t < a + d, 1 - (1 - s) * (t - a) / max(d, 1e-4), s))
    rel = t > hold
    e = np.where(rel, e * np.exp(-(t - hold) / max(r, 1e-4)), e)
    return e


def osc_saw(f, n, phase=0.0):
    f = np.broadcast_to(np.asarray(f, float), (int(n),))
    ph = (np.cumsum(f) / SR + phase) % 1.0
    # polyBLEP-lite: smooth the discontinuity a little by oversampled lowpass later
    return 2 * ph - 1


def osc_sine(f, n, phase=0.0):
    f = np.broadcast_to(np.asarray(f, float), (int(n),))
    return np.sin(2 * np.pi * (np.cumsum(f) / SR + phase))


def osc_tri(f, n):
    s = osc_saw(f, n)
    return 2 * np.abs(s) - 1


def mixlen(*xs):
    n = max(len(x) for x in xs)
    out = np.zeros((n,) + xs[0].shape[1:])
    for x in xs:
        out[:len(x)] += x
    return out


def pan2(x, p):
    p = float(np.clip(p, -1, 1))
    l, r = math.cos((p + 1) * math.pi / 4), math.sin((p + 1) * math.pi / 4)
    return np.stack([x * l, x * r], 1)


def put(bus, sig, t, gain=1.0):
    i = int(round(t * SR))
    if i >= len(bus) or i + len(sig) <= 0:
        return
    if i < 0:
        sig, i = sig[-i:], 0
    m = min(len(sig), len(bus) - i)
    bus[i:i + m] += sig[:m] * gain


def ir(decay=1.6, pre=0.012, bright=5500, width=1.0):
    n = int((decay * 1.3 + pre) * SR)
    t = np.arange(n) / SR
    e = np.exp(-t / (decay / 6.9))
    out = []
    for ch in range(2):
        x = noise(n) * e
        x = lpf(x, bright * (0.9 + 0.2 * ch))
        x[: int(pre * SR)] = 0
        out.append(x)
    L, R = out
    M, S = (L + R) / 2, (L - R) / 2 * width
    h = np.stack([M + S, M - S], 1)
    return h / np.sqrt((h ** 2).sum() / 2)


IR_ROOM, IR_HALL = None, None


def reverb(x, kind="hall", mix=0.25):
    global IR_ROOM, IR_HALL
    if IR_HALL is None:
        IR_HALL, IR_ROOM = ir(2.4, 0.02, 6000), ir(0.7, 0.006, 8000)
    h = IR_HALL if kind == "hall" else IR_ROOM
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    wet = np.stack([signal.fftconvolve(x[:, c], h[:, c])[: len(x)] for c in range(2)], 1)
    return x * (1 - mix) + wet * mix


def delay(x, t, fb=0.35, mix=0.3, pingpong=True):
    d = int(t * SR)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    y = x.copy()
    tap = x.copy()
    for k in range(1, 6):
        tap = np.roll(tap, d, axis=0) * fb
        tap[:d] = 0
        if pingpong:
            tap = tap[:, ::-1]
        y += tap * mix / fb if k == 1 else tap * mix / fb
    return y


def sat(x, drive=1.5):
    return np.tanh(x * drive) / np.tanh(drive)


def comp(x, thr_db=-18, ratio=3.0, att=0.005, rel=0.12, makeup_db=0):
    mono = np.abs(x).max(axis=1) if x.ndim > 1 else np.abs(x)
    a, r = math.exp(-1 / (att * SR)), math.exp(-1 / (rel * SR))
    env = np.empty_like(mono)
    acc = 0.0
    step = 32
    for i in range(0, len(mono), step):
        blk = mono[i:i + step].max()
        acc = a * acc + (1 - a) * blk if blk > acc else r * acc + (1 - r) * blk
        env[i:i + step] = acc
    db = 20 * np.log10(np.maximum(env, 1e-6))
    over = np.maximum(db - thr_db, 0)
    g = 10 ** ((-over * (1 - 1 / ratio) + makeup_db) / 20)
    return x * (g[:, None] if x.ndim > 1 else g)


def hz(note):
    names = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
    n = names[note[0]]
    rest = note[1:]
    if rest.startswith("#"):
        n, rest = n + 1, rest[1:]
    elif rest.startswith("b"):
        n, rest = n - 1, rest[1:]
    return 440.0 * 2 ** ((n + 12 * (int(rest) + 1) - 69) / 12)


# ------------------------------------------------------------------ instruments
def kick(vel=1.0, tone=52):
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    f = tone + 115 * np.exp(-t / 0.028) + 30 * np.exp(-t / 0.12)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.32)
    click = hpf(noise(n), 2500) * np.exp(-t / 0.004) * 0.35
    return sat((body + click) * vel, 1.8)


def snare(vel=1.0):
    n = int(0.4 * SR)
    t = np.arange(n) / SR
    tone = (np.sin(2 * np.pi * 185 * t) + 0.5 * np.sin(2 * np.pi * 330 * t)) * np.exp(-t / 0.05)
    nz = bpf(noise(n), 1500, 9000) * np.exp(-t / 0.14)
    return (0.55 * tone + nz) * vel * 0.8


def clap(vel=1.0):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    base = bpf(noise(n), 900, 7000)
    e = np.zeros(n)
    for k, off in enumerate((0, 0.009, 0.018, 0.027)):
        e += np.where(t >= off, np.exp(-(t - off) / (0.007 if k < 3 else 0.16)), 0)
    return base * e * vel * 0.7


def hat(vel=1.0, open_=False):
    n = int((0.35 if open_ else 0.07) * SR)
    t = np.arange(n) / SR
    x = hpf(noise(n), 7000, 4) * np.exp(-t / (0.11 if open_ else 0.018))
    return x * vel * 0.45


def shaker(vel=1.0):
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    return bpf(noise(n), 5000, 14000) * np.sin(np.pi * np.clip(t / 0.09, 0, 1)) ** 2 * vel * 0.3


def sub_bass(f, dur, vel=1.0):
    n = int(dur * SR)
    e = adsr(n, 0.008, 0.08, 0.85, 0.06, dur - 0.06)
    x = osc_sine(f, n) + 0.25 * osc_sine(2 * f, n) + 0.12 * lpf(osc_saw(f, n), 600)
    return sat(x * e * vel, 1.4) * 0.7


def pluck(f, dur=0.35, vel=1.0, bright=4200):
    n = int(max(dur, 0.25) * SR)
    t = np.arange(n) / SR
    x = osc_saw(f, n) * 0.6 + osc_saw(f * 1.004, n) * 0.4
    cutoff = 400 + bright * np.exp(-t / 0.09)
    y = np.zeros(n)
    # time-varying lowpass by blocks
    blk = 256
    zi = None
    for i in range(0, n, blk):
        sos = signal.butter(2, min(cutoff[i], SR / 2 - 200), "lowpass", fs=SR, output="sos")
        if zi is None:
            zi = signal.sosfilt_zi(sos) * 0
        y[i:i + blk], zi = signal.sosfilt(sos, x[i:i + blk], zi=zi)
    return y * np.exp(-t / 0.22) * vel * 0.5


def bell(f, dur=1.2, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    mod = np.sin(2 * np.pi * f * 3.5 * t) * 2.2 * np.exp(-t / 0.3)
    x = np.sin(2 * np.pi * f * t + mod) * np.exp(-t / 0.55)
    return x * vel * 0.35


def pad(freqs, dur, cutoff=1800, vel=1.0):
    n = int(dur * SR)
    L, R = np.zeros(n), np.zeros(n)
    for f in freqs:
        for k, det in enumerate((-0.12, -0.05, 0.0, 0.06, 0.13)):
            ff = f * 2 ** (det / 12)
            v = osc_saw(ff, n, phase=RNG.random())
            p = (k - 2) / 2.5
            L += v * math.cos((p + 1) * math.pi / 4)
            R += v * math.sin((p + 1) * math.pi / 4)
    e = adsr(n, 0.35, 0.4, 0.8, 0.5, dur - 0.4)
    st = np.stack([lpf(L, cutoff, 2), lpf(R, cutoff, 2)], 1) * e[:, None]
    return st / (len(freqs) * 5) * vel * 1.6


# ------------------------------------------------------------------ extra voices (SPEC §10.4)
def ks_pluck(f, dur=0.45, vel=1.0, damp=0.995):
    """Karplus-Strong pizz / snap pluck."""
    n = int(dur * SR)
    N = max(2, int(SR / f))
    buf = lpf(noise(N), 3000)
    out = np.zeros(n)
    y = np.concatenate([buf, np.zeros(n)])
    for i in range(N, n + N):
        y[i] = damp * 0.5 * (y[i - N] + y[i - N - 1])
    out = y[N:N + n]
    out *= np.minimum(1, np.arange(n) / (0.002 * SR))
    return out / (np.abs(out).max() or 1) * vel * 0.6


def marimba(f, dur=0.9, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.45) + 0.35 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t / 0.09) + 0.12 * np.sin(2 * np.pi * 9.54 * f * t) * np.exp(-t / 0.03)
    x[: int(0.002 * SR)] += bpf(noise(int(0.002 * SR)), f * 1.5, f * 2.5) * 0.3
    return x * vel * 0.5


def partials(f, ratios, amps, decays, dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) for r, a, d in zip(ratios, amps, decays))
    x *= np.minimum(1, t / 0.002)
    return x * vel * 0.45


def bells(f, dur=1.4, vel=1.0):
    return partials(f, [1, 2, 3.01, 4.2], [1, .45, .25, .12], [1.2, .7, .4, .25], dur, vel)


def glock(f, dur=1.0, vel=1.0):
    return partials(f, [1, 2.76, 5.40, 8.93], [1, .4, .2, .08], [.9, .35, .15, .06], dur, vel)


def musicbox(f, dur=1.2, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t + 2.2 * np.exp(-t / 0.15) * np.sin(2 * np.pi * 3.5 * f * t)) * np.exp(-t / 1.0)
    return hpf(x, 400) * vel * 0.4


def ep(f, dur=1.2, vel=1.0, trem=0.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    idx = 1.0 * np.exp(-t / 0.4) + 0.2
    x = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t)) * np.exp(-t / 1.6)
    x += 0.06 * np.sin(2 * np.pi * 14 * f * t) * np.exp(-t / 0.04)
    if trem:
        x *= 1 - trem * (0.5 + 0.5 * np.sin(2 * np.pi * 4.5 * t))
    return x * vel * 0.35


def rim(vel=1.0):
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    return (bpf(noise(n), 1800, 3200) * np.exp(-t / 0.012) + 0.5 * np.sin(2 * np.pi * 820 * t) * np.exp(-t / 0.015)) * vel * 0.6


def clock_tick(tock=False, vel=1.0):
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    return (bpf(noise(n), 2900, 3500) * np.exp(-t / 0.004) + 0.5 * np.sin(2 * np.pi * (2600 if tock else 1900) * t) * np.exp(-t / 0.01)) * vel * 0.5


def chord_notes(name):
    C = {
        "Dm(add9)": ["D3", "F3", "A3", "E4"], "Dm9": ["D3", "F3", "A3", "C4", "E4"], "Bbmaj7": ["Bb2", "D3", "F3", "A3"], "Gm9": ["G2", "Bb2", "D3", "F3", "A3"],
        "A7sus4": ["A2", "D3", "E3", "G3"], "A7": ["A2", "C#3", "E3", "G3"], "Ebmaj7#11": ["Eb2", "Bb2", "D3", "G3", "A3"], "Bbadd9": ["Bb2", "D3", "F3", "C4"],
        "C6": ["C3", "E3", "G3", "A3"], "Dm7": ["D3", "F3", "A3", "C4"], "C7sus4": ["C3", "F3", "G3", "Bb3"], "C7": ["C3", "E3", "G3", "Bb3"],
        "Fmaj9": ["F2", "C3", "E3", "G3", "A3"], "C/E": ["E2", "C3", "E3", "G3"], "F": ["F2", "C3", "F3", "A3"], "Gm7": ["G2", "Bb2", "D3", "F3"],
        "Bb": ["Bb2", "D3", "F3", "Bb3"], "Dm": ["D3", "F3", "A3"],
    }
    return C.get(name, C["Dm9"])


SECTIONS = {   # chords one per bar, level, drum pattern, pad cutoff
    "S1": dict(chords=["Dm(add9)"], level=0, cut=900),
    "S2": dict(chords=["Dm9", "Bbmaj7", "Gm9", "A7"], level=2, cut=2400),
    "S3": dict(chords=["Dm9", "Bbmaj7", "Gm9", "A7"], level=3, cut=3000),
    "S4": dict(chords=["Bbmaj7", "Gm9", "A7sus4", "A7"], level=2, cut=2200, half=True),
    "S5": dict(chords=["Ebmaj7#11"], level=0, cut=900),
    "S5b": dict(chords=["Gm9"], level=0, cut=1400),
    "S6": dict(chords=["Bbadd9", "C6", "Dm7", "C7"], level=2, cut=1200, half=True, sweep=(700, 5000)),
    "S7a": dict(chords=["C7"], level=0, cut=500),
    "S7b": dict(chords=["Fmaj9", "C/E", "Dm9", "Bbmaj7"], level=4, cut=6500),
    "S8": dict(chords=["F", "C/E", "Bbmaj7", "Gm7"], level=3, cut=4200),
    "tail": dict(chords=["A7sus4", "A7"], level=0, cut=2500),
}


def music(cues, bpm, D, lines, events=None):
    N = int(D * SR)
    beat = 60 / bpm
    bar = beat * 4
    PAD = N + SR * 4
    bus = {k: np.zeros((PAD, 2)) for k in ("kick", "drums", "bass", "pad", "keys", "fx")}
    cs = sorted(cues, key=lambda c: c["t"])
    names = [c["name"] for c in cs]
    starts = {c["name"]: c["t"] for c in cs if c["name"] in SECTIONS}
    # fill in missing section starts from the line times
    for k, nm in enumerate(["S1", "S2", "S3", "S4", "S5", "S6", "S7a", "S8"]):
        if nm not in starts:
            starts[nm] = 0.0 if nm == "S1" else lines[min(k, len(lines) - 1)][0]
    if "S7b" not in starts:
        starts["S7b"] = lines[6][0] + 0.45 * (lines[6][1] - lines[6][0])
    zero = next((c["t"] for c in cs if c["name"] == "drop_small"), None)
    if zero is not None:
        starts["S5b"] = zero
    if "tail" not in starts:
        starts["tail"] = lines[-1][1] + 0.05
    seq = sorted(starts.items(), key=lambda kv: kv[1])

    def section_at(t):
        cur = "S1"
        for nm, st in seq:
            if st <= t + 1e-6:
                cur = nm
        return cur

    mutes = []        # [t0, t1] where music is silent (stops, tape-stops, freeze holds)
    for c in cs:
        if c["name"] == "stop":
            mutes.append((c["t"], c["t"] + beat * c.get("beats", 1)))
        if c["name"] == "tape_stop":
            mutes.append((c["t"], c["t"] + 0.2 + beat))
        if c["name"] == "freeze":
            nxt = min([x["t"] for x in cs if x["t"] > c["t"] + 0.01 and x["name"] in ("S2", "reverse_swell")] or [c["t"] + 2])
            mutes.append((c["t"], nxt - 0.3))
    pre_drop = (starts["S7a"], starts["S7b"])

    def muted(t):
        return any(a <= t < b for a, b in mutes)

    kick_times = []
    # --- per 16th step on the global grid
    nsteps = int(D / (beat / 4)) + 1
    rr = np.random.default_rng(31)
    for st in range(nsteps):
        t = st * beat / 4
        s16 = st % 16
        sec = section_at(t)
        cfg = SECTIONS[sec]
        lv = cfg["level"]
        sec_t0 = starts[sec]
        bar_i = int((t - sec_t0 + 1e-6) // bar) if t >= sec_t0 else 0
        chord = chord_notes(cfg["chords"][bar_i % len(cfg["chords"])])
        root = hz(chord[0])
        hum = (rr.random() - 0.5) * 0.012
        if muted(t):
            continue
        # clock (S1, S5): tick/tock on 8ths (S1) or quarters (S5)
        if sec in ("S1",) and s16 % 2 == 0:
            put(bus["drums"], pan2(clock_tick(s16 % 4 == 2, 0.55), 0.3 if s16 % 4 else -0.3), t)
        if sec in ("S5", "S5b") and s16 % 4 == 0:
            put(bus["drums"], pan2(clock_tick(s16 % 8 == 4, 0.5), 0.3 if s16 % 8 else -0.3), t)
        # drums
        half = cfg.get("half")
        if lv >= 2 and sec not in ("S7a",):
            pat = {2: (0, 10) if half else (0, 6, 10), 3: (0, 6, 10), 4: (0, 4, 8, 12)}[min(lv, 4)]
            if s16 in pat:
                put(bus["kick"], pan2(kick(1.0 if s16 == 0 else 0.8), 0), t)
                kick_times.append(t)
            if half and s16 == 8:
                put(bus["drums"], pan2(mixlen(clap(0.8), snare(0.3)), 0.05), t)
            elif not half and s16 in (4, 12):
                put(bus["drums"], pan2(mixlen(clap(0.75), rim(0.4)) if lv >= 4 else rim(0.8), 0.05), t)
            hv = [.9, .35, .6, .35][s16 % 4] * (0.55 if lv < 3 else 0.7)
            if lv >= 4 and s16 % 4 == 2:
                put(bus["drums"], pan2(hat(0.6, open_=True), 0.2), t + hum)
            else:
                put(bus["drums"], pan2(hat(hv), 0.15 if s16 % 2 else -0.15), t + hum)
            if lv >= 3 and s16 % 2 == 1:
                put(bus["drums"], pan2(shaker(0.45), -0.35), t + hum + 0.012)
        # S8: soft four-on-the-floor once the needle locked (after its first 2 beats)
        if sec == "S8" and t >= starts["S8"] + 2 * beat and s16 % 4 == 0 and not kick_times[-1:] == [t]:
            put(bus["kick"], pan2(kick(0.7), 0), t)
            kick_times.append(t)
        # bass (sub) on the kick pattern from level 2
        if lv >= 2 and sec != "S7a" and s16 % (4 if lv < 4 else 2) == 0:
            put(bus["bass"], pan2(sub_bass(root, beat / (1 if lv < 4 else 2) * 0.9, 0.8), 0), t)
        # pizz ostinato (S2-S3, S6) on 8ths: R R b3 R 5 R b7 R
        if sec in ("S2", "S3", "S6") and s16 % 2 == 0:
            iv = [0, 0, 3, 0, 7, 0, 10, 0][(s16 // 2) % 8]
            put(bus["keys"], pan2(ks_pluck(root * 2 * 2 ** (iv / 12), 0.35, 0.5), 0.2 if s16 % 4 else -0.2), t + hum)
        # marimba ostinato in S1 from the 'ostinato' cue
        if sec == "S1" and "ostinato" in names and t >= next(c["t"] for c in cs if c["name"] == "ostinato"):
            seqn = ["D4", "A4", "F4", "C5", "E5", "C5", "A4", "F4"]
            put(bus["keys"], pan2(marimba(hz(seqn[s16 % 8]), 0.5, 0.45), -0.2 if s16 % 2 else 0.2), t + hum)
        # FM EP offbeats in S4 and S8
        if sec in ("S4", "S8") and s16 % 4 == 2:
            for nt in chord[1:4]:
                put(bus["keys"], pan2(ep(hz(nt) * 2, 0.8, 0.35, trem=0.15 if sec == "S8" else 0), -0.15), t)
        # arp in S3 and S7b on 16ths
        if sec in ("S3", "S7b"):
            tones = [hz(n) * 2 for n in chord[1:]]
            put(bus["keys"], pan2(pluck(tones[s16 % len(tones)], 0.3, 0.35 if sec == "S3" else 0.45, bright=3500), 0.3 if s16 % 2 else -0.3), t + hum)
    # --- pads: one chord per bar per section
    for nm, st in seq:
        cfg = SECTIONS[nm]
        en = min([s for _, s in seq if s > st + 1e-6] or [D + 1.5])
        t = st
        k = 0
        while t < en - 0.05:
            d = min(bar, en - t) + 0.5
            cut = cfg["cut"]
            if cfg.get("sweep"):
                u = (t - st) / max(0.1, en - st)
                cut = cfg["sweep"][0] * (cfg["sweep"][1] / cfg["sweep"][0]) ** u
            notes = [hz(n) for n in chord_notes(cfg["chords"][k % len(cfg["chords"])])]
            vel = 0.55 if cfg["level"] == 0 else 0.7
            if nm == "S7b":
                notes = notes + [n * 2 for n in notes[1:3]]
            put(bus["pad"], pad(notes, d, cutoff=cut, vel=vel), t)
            t += bar
            k += 1
    # drone under S1 / S5 / S7a
    for nm, f in (("S1", hz("D1")), ("S5", hz("Eb1")), ("S7a", hz("C1"))):
        st = starts[nm]
        en = min([s for _, s in seq if s > st + 1e-6] or [D])
        n = int((en - st + 0.3) * SR)
        tt = np.arange(n) / SR
        dr = sat(np.sin(2 * np.pi * f * tt) + 0.6 * np.sin(4 * np.pi * f * tt), 1.2) * 0.22
        dr *= np.minimum(1, (len(tt) - np.arange(n)) / (0.3 * SR))
        if nm != "S1":
            dr *= np.minimum(1, np.arange(n) / (0.05 * SR))
        put(bus["pad"], pan2(dr, 0), st)
    # leitmotifs
    qm = next((c["t"] for c in cs if c["name"] == "question_motif"), None)
    def motif(t0, notes, voice, gain=0.6, step=beat / 4):
        for k, nt in enumerate(notes):
            put(bus["fx"], pan2(voice(hz(nt), 1.6 if k == len(notes) - 1 else 0.8, gain), 0.15 * (-1) ** k), t0 + k * step)
    if qm is not None:
        motif(qm, ["D5", "F5", "A5", "E6"], musicbox)
    if zero is not None:
        motif(zero + 2 * beat, ["D5", "F5", "A5", "E6"], musicbox, 0.45)
    motif(starts["S7b"] + 0.02, ["C5", "F5", "A5", "C6"], bells, 0.7)
    motif(starts["tail"] + 0.3, ["D5", "F5", "A5", "E6"], musicbox, 0.45)
    # event cues: risers, reverse swells, impacts at drops
    for c in cs:
        if c["name"] == "riser":
            L = c.get("len", 2 * beat)
            put(bus["fx"], riser(L, 0.7), c["t"] - L)
        if c["name"] == "reverse_swell":
            L = min(c.get("len", beat) * 1.0 + 0.6, 1.6)
            notes = [hz(n) for n in chord_notes(c.get("chord", "Dm(add9)"))]
            sw = reverb(pad(notes, L, cutoff=3000, vel=0.8), "hall", 0.6)[: int(L * SR)][::-1]
            sw *= np.linspace(0, 1, len(sw))[:, None] ** 2
            put(bus["fx"], sw * 0.8, c["t"] - L)
        if c["name"] in ("drop",):
            put(bus["drums"], pan2(hpf(noise(int(1.4 * SR)), 5000) * np.exp(-np.arange(int(1.4 * SR)) / SR / 0.5) * 0.35, 0), c["t"])
    # --- sidechain from kicks
    sc = np.ones(PAD)
    for kt in kick_times:
        i = int(kt * SR)
        n = int(0.3 * SR)
        g = 1 - 0.45 * np.exp(-np.arange(n) / SR / 0.12)
        sc[i:i + n] = np.minimum(sc[i:i + n], g[: len(sc[i:i + n])])
    scs = sc[:, None]
    pad_b = reverb(hpf(bus["pad"], 80) * scs, "hall", 0.35)
    keys_b = reverb(delay(hpf(bus["keys"], 120) * scs, beat * 0.75, 0.3, 0.2), "hall", 0.22)
    bass_b = lpf(bus["bass"], 180) * scs
    drums_b = reverb(hpf(bus["drums"], 120), "room", 0.12)
    fx_b = reverb(bus["fx"], "hall", 0.3)
    kick_b = hpf(bus["kick"], 45)
    kick_b = kick_b + bpf(kick_b, 1500, 5000) * 2.0                          # beater click so the kick reads on phone speakers
    bass_b = bass_b + hpf(sat(bass_b * 3, 2.5), 300) * 0.25                   # harmonics: the bass line survives without a sub woofer
    mixm = kick_b * 0.38 + drums_b * 0.85 + bass_b * 0.36 + pad_b * 0.95 + keys_b * 1.05 + fx_b * 0.8
    lo = lpf(mixm, 110)
    mixm = mixm - lo * 0.45                                                   # low shelf about -5 dB under 110 Hz
    # granular freeze at 'freeze': loop 120 ms before it for the hold, low-passed, fading
    for c in cs:
        if c["name"] == "freeze":
            tf = c["t"]
            a, b = int((tf - 0.17) * SR), int((tf - 0.05) * SR)
            grain = mixm[a:b].copy()
            w = np.hanning(len(grain))[:, None]
            hold = int(1.8 * SR)
            out = np.zeros((hold + len(grain), 2))
            step = len(grain) // 2
            for i in range(0, hold, step):
                out[i:i + len(grain)] += grain * w
            out = lpf(out, 1500)[:hold] * np.linspace(0.5, 0, hold)[:, None]
            put(mixm, out, tf)
        if c["name"] == "tape_stop":
            ts = c["t"] - 0.25
            a = int(ts * SR)
            n = int(0.45 * SR)
            r = (1 - np.arange(n) / n) ** 1.6
            pos = np.cumsum(r)
            seg = mixm[a:a + n + 10].copy()
            for ch in range(2):
                mixm[a:a + n, ch] = np.interp(pos, np.arange(len(seg)), seg[:, ch]) * np.linspace(1, 0.2, n)
            mixm[a + n:a + n + int(0.2 * SR)] *= 0
            put(mixm, pan2(sfx_thud(-8), 0) * 0.5, ts + 0.45)
    mixm = comp(mixm, -16, 2.0, 0.01, 0.12)
    mixm = np.tanh(mixm * 1.1) / np.tanh(1.1)
    # loop: wrap the spill past D onto the start
    spill = mixm[N:N + int(1.5 * SR)]
    out = mixm[:N].copy()
    out[: len(spill)] += spill * 0.8
    return out


# ------------------------------------------------------------------ sfx (SPEC §11)
def impact(vel=1.0, variant=""):
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(38 + 72 * np.exp(-t / 0.06)) / SR) * np.exp(-t / 0.9)
    burst = lpf(noise(n), 1500) * np.exp(-t / 0.05) * 0.6
    crack = hpf(noise(n), 1800) * np.exp(-t / 0.025) * 0.4
    x = sat(boom * 1.1 + burst + crack, 2.0)
    if variant == "stamp":
        x += bpf(noise(n), 350, 1400) * np.exp(-t / 0.07) * 0.6
    if variant == "answer":
        for f in (hz("F3"), hz("C4"), hz("A4"), hz("E5")):
            x += ep(f, 1.6, 0.9)[:n] * 0.6
        x += np.concatenate([clap(1.0), np.zeros(n - len(clap(1.0)))])
    pre = hpf(noise(int(0.5 * SR)), 4000) * np.exp(-np.arange(int(0.5 * SR)) / SR / 0.4)
    pre = pre[::-1] * 0.25
    full = np.concatenate([pre, x])
    return full, 0.5          # signal, pre-roll seconds (the hit is at +0.5 s)


def riser(dur=2.0, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    nz = noise(n)
    y = np.zeros(n)
    blk = 512
    for i in range(0, n, blk):
        fc = 400 + 6600 * u[i] ** 2
        y[i:i + blk] = bpf(nz[i:i + blk + 64], fc * 0.6, fc * 1.6)[:len(y[i:i + blk])]
    tone = sum(osc_saw(110 * 2 ** (u + d / 1200), n) for d in (-12, -5, 0, 5, 12)) * 0.05
    x = (y + lpf(tone, 3000)) * u ** 2
    return np.stack([x, np.roll(x, 240)], 1) * vel * 0.6


def tone_sweep(f0, f1, dur, vib=0, vibhz=7):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** (t / dur) + vib * np.sin(2 * np.pi * vibhz * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def sfx_whoosh(dur=0.45, pitch=0.0, reverse=False, sub=False):
    dur = max(0.15, dur or 0.45)
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = (t / dur) ** 0.8
    pink = signal.lfilter([0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.5221894], noise(n))
    y = np.zeros(n)
    blk = 256
    for i in range(0, n, blk):
        fc = 350 * (10 ** (u[i] if not reverse else 1 - u[i])) * 2 ** (pitch / 12)
        y[i:i + blk] = bpf(pink[i:i + blk + 64], fc * 0.6, fc * 1.6)[: len(y[i:i + blk])]
    x = y * np.sin(np.pi * u) ** 1.5 * 3
    if sub:
        x += tone_sweep(70, 40, dur) * np.sin(np.pi * t / dur) * 0.3
    return x


def sfx_tuned_pop(note="A5", pitch=0.0):
    f0 = hz(note) * 2 ** (pitch / 12)
    n = int(0.14 * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.6 * np.exp(-t / 0.008))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 - np.exp(-t / 0.002)) * np.exp(-t / 0.06)
    x += hpf(noise(n), 4000) * np.exp(-t / 0.0008) * 0.2
    return np.tanh(x * 1.2)


def sfx_lock_click(variant=""):
    n = int(0.12 * SR)
    out = np.zeros(n)
    for k, off in enumerate((0, 0.014)):
        i = int(off * SR)
        m = int(0.03 * SR)
        tt = np.arange(m) / SR
        f = 900 * (1.3 if (variant == "unlock" and k == 1) else 1)
        c = hpf(noise(m), 2000) * np.exp(-tt / 0.003) + 0.5 * np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.01)
        out[i:i + m] += c * (1.4 if k else 1)
    if variant == "heavy":
        tt = np.arange(n) / SR
        out += np.sin(2 * np.pi * 70 * tt) * np.exp(-tt / 0.08) * 0.8
    return out


def sfx_heartbeat():
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for off, g in ((0, 1), (0.17, 0.63)):
        tt = t - off
        m = tt >= 0
        out[m] += g * (np.sin(2 * np.pi * 55 * tt[m]) + 0.5 * np.sin(2 * np.pi * 30 * tt[m])) * (1 - np.exp(-tt[m] / 0.005)) * np.exp(-tt[m] / 0.12)
    return lpf(out, 200) * 1.4


def sfx_noise_tone(f, ndur, nband, decay=0.01):
    n = int(ndur * SR)
    t = np.arange(n) / SR
    return bpf(noise(n), *nband) * np.exp(-t / decay) * 0.6 + 0.4 * np.sin(2 * np.pi * f * t) * np.exp(-t / decay)


def sfx_shimmer(chord="Dm9", dur=1.0):
    notes = [hz(n) * 4 for n in chord_notes(chord)][:6]
    n = int(dur * SR)
    t = np.arange(n) / SR
    L, R = np.zeros(n), np.zeros(n)
    for k, f in enumerate(notes):
        v = np.sin(2 * np.pi * f * t + k) * (1 - 0.4 * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t + k)))
        (L if k % 2 else R)[:] += v
        (R if k % 2 else L)[:] += v * 0.3
    e = np.minimum(1, t / 0.2) * np.exp(-np.maximum(t - 0.2, 0) / 0.5)
    return np.stack([L * e, R * e], 1) / len(notes) * 0.8


def sfx_heart_fill(side="L"):
    if side == "droop":
        return tone_sweep(300, 190, 0.6) * np.sin(np.pi * np.arange(int(0.6 * SR)) / (0.6 * SR)) * 0.5
    dur = 0.6 if side == "L" else 0.8
    x = tone_sweep(300, 520 if side == "L" else 700, dur, vib=12) * np.sin(np.pi * np.arange(int(dur * SR)) / (dur * SR)) * 0.4
    end = mixlen(*(bells(hz(n), 0.9, 0.5) for n in (("E5", "F5") if side == "L" else ("F5", "A5"))))
    return mixlen(x, np.concatenate([np.zeros(int(dur * 0.8 * SR)), end]))


def sfx_thud(pitch=0.0):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = 90 * 2 ** (pitch / 12) * (1 + 0.8 * np.exp(-t / 0.02))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.09) + lpf(noise(n), 900) * np.exp(-t / 0.015) * 0.4) * 0.9


def sfx_swell(dur=1.0):
    n = int(max(0.2, dur) * SR)
    t = np.arange(n) / SR
    x = pad([hz(n_) for n_ in chord_notes("Dm9")], n / SR, cutoff=2500, vel=0.8)
    e = (t / (n / SR)) ** 2
    return x[:n] * e[:, None]


def render_sfx(ev):
    k, p, d = ev["type"], ev.get("pitch", 0) or 0, ev.get("dur", 0) or 0
    note = ev.get("note") or "A5"
    v = ev.get("variant", "")
    pre = 0.0
    if k == "tuned_pop":
        x = sfx_tuned_pop(note, p)
    elif k == "glass_plink":
        f = hz(note) * (0.7 if v == "heavy" else 1)
        x = partials(f, [1, 2.32, 4.25, 6.63], [1, .5, .25, .12], [.5, .25, .12, .06], 0.7)
        if v == "heavy":
            tt = np.arange(len(x)) / SR
            x = x + np.sin(2 * np.pi * 120 * tt) * np.exp(-tt / 0.04) * 0.3
    elif k in ("whoosh", "swish"):
        x = sfx_whoosh(d or (0.25 if k == "swish" else 0.45), p, bool(ev.get("reverse")), bool(ev.get("sub")))
    elif k == "swirl_bed":
        dur = max(0.3, d or 1.0)
        n = int(dur * SR)
        t = np.arange(n) / SR
        pink = signal.lfilter([0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.5221894], noise(n))
        fc = 500 + (700 if ev.get("rise") else 300) * (t / dur)
        x = bpf(pink, 300, 1400) * (1 - 0.3 * (0.5 + 0.5 * np.sin(2 * np.pi * 12 * t))) * np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / 0.05) * 1.5
    elif k == "tick":
        x = clock_tick(p % 2 == 1, 0.9)
        if ev.get("reverse"):
            x = x[::-1]
    elif k == "card_flip_tick":
        x = sfx_noise_tone(1600 * 2 ** (p / 12), 0.03, (3000, 9000), 0.004)
    elif k == "lock_click":
        x = sfx_lock_click(v)
    elif k == "impact_boom":
        x, pre = impact(1.0, v)
        x = x * (1.4 if v == "answer" else 0.7 if v == "zero" else 1.0)
    elif k == "impact_small":
        n = int(0.5 * SR)
        t = np.arange(n) / SR
        x = hpf(noise(n), 1800) * np.exp(-t / 0.025) * 0.5 + bpf(noise(n), 350, 1400) * np.exp(-t / 0.07) * 0.7
    elif k == "glass_ding":
        x = partials(hz(note), [1, 2.76, 5.40, 8.93], [1, .5, .25, .12], [1.6, .9, .5, .3], 1.8)
    elif k == "marimba_hit":
        x = marimba(hz(note))
    elif k == "glock_gliss":
        sc = [0, 2, 3, 5, 7, 9, 10, 12, 14, 15]
        r = hz(ev.get("root", "D5"))
        x = mixlen(*(np.concatenate([np.zeros(int(i * 0.012 * SR)), glock(r * 2 ** (s / 12), 0.8, 0.5)]) for i, s in enumerate(sc)))
    elif k == "heartbeat":
        x = sfx_heartbeat()
    elif k == "room_tone":
        n = int(max(0.3, d or 1) * SR)
        x = lpf(noise(n), 3000) * 0.012
    elif k == "freeze_shutter":
        n = int(0.06 * SR)
        x = sfx_noise_tone(2400, 0.06, (2000, 8000), 0.012)
    elif k == "crack":
        x = mixlen(*(np.concatenate([np.zeros(int(o * SR)), hpf(noise(int(0.003 * SR)), 3000)]) for o in (0, 0.03, 0.07)), sfx_noise_tone(1200, 0.06, (1000, 1500), 0.02))
    elif k == "shatter":
        pent = ["D6", "F6", "G6", "A6", "C7", "D7"]
        x = mixlen(*(np.concatenate([np.zeros(int(i * 0.028 * SR)), partials(hz(pent[i % 6]), [1, 2.32, 4.25], [1, .5, .25], [.3, .15, .08], 0.5)]) for i in range(9)),
                   hpf(noise(int(0.3 * SR)), 2000) * np.linspace(1, 0, int(0.3 * SR)) * 0.4)
    elif k == "coin_spin":
        n = int(0.5 * SR)
        x = np.zeros(n)
        tt = 0.0
        while tt < 0.5:
            i = int(tt * SR)
            m = int(0.002 * SR)
            x[i:i + m] += bpf(noise(m), 3000, 5000)
            tt += 1 / (30 - 24 * tt / 0.5)
    elif k == "step":
        n = int(0.06 * SR)
        t = np.arange(n) / SR
        x = lpf(noise(n), 700) * np.exp(-t / 0.02) * 0.6 + np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.04) * 0.6
    elif k == "ping_stop":
        n = int(0.25 * SR)
        t = np.arange(n) / SR
        f = hz(note)
        x = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / 0.008) * np.exp(-t / 0.15)
    elif k == "zip_line":
        n = int(0.03 * SR)
        f = 2 ** ((ev.get("n", 0)) / 12)
        x = bpf(hpf(noise(n), 3000), 2000 * f, 6000 * f) * np.linspace(1, 0.2, n)
    elif k == "rubber_twang":
        n = int(0.4 * SR)
        t = np.arange(n) / SR
        f = np.interp(t, [0, 0.15, 0.4], [300, 700, 250]) + 40 * np.sin(2 * np.pi * 7 * t)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.4) * 0.6
    elif k == "ratchet":
        n = int(0.012 * SR)
        x = bpf(noise(n), 2800, 3600) * np.exp(-np.arange(n) / SR / 0.002)
    elif k == "needle_lock":
        n = int(0.3 * SR)
        t = np.arange(n) / SR
        x = hpf(noise(n), 3000) * np.exp(-t / 0.001) + sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / dd) for f, a, dd in ((1200, .6, .08), (2950, .4, .04), (5100, .25, .02))) + np.sin(2 * np.pi * 120 * t) * np.exp(-t / 0.06) * 0.8
    elif k == "axis_zing":
        n = int(0.75 * SR)
        t = np.arange(n) / SR
        g = tone_sweep(200, 1600, 0.35)
        x = np.concatenate([lpf(g, 4000), np.zeros(n - len(g))]) * 0.4
        x += (np.sin(2 * np.pi * 1600 * 2 ** (7 / 1200) * t) + np.sin(2 * np.pi * 1600 * 2 ** (-7 / 1200) * t)) * (t > 0.35) * np.exp(-np.maximum(t - 0.35, 0) / 0.4) * 0.2
    elif k == "flip_tag":
        x = mixlen(*(np.concatenate([np.zeros(int(i * 0.06 * SR)), sfx_noise_tone(1400, 0.03, (2000, 7000), 0.006) * (1.5 if i == 2 else 1)]) for i in range(3)))
    elif k == "snap_pluck":
        x = ks_pluck(hz(note), 0.3, 0.9, 0.996)
    elif k == "plinko_ping":
        n = int(0.25 * SR)
        t = np.arange(n) / SR
        x = np.sin(2 * np.pi * hz(note) * t) * np.exp(-t / 0.09) * 0.7
    elif k == "reticle":
        n = int(max(0.2, d or 0.6) * SR)
        t = np.arange(n) / SR
        x = np.sin(2 * np.pi * 600 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 18 * t)) * 0.25
    elif k == "reticle_miss":
        x = tone_sweep(500, 380, 0.06) * 0.5
    elif k == "dial_bells":
        x = bells(hz(note), 0.9, 0.6)
    elif k == "heart_fill":
        x = sfx_heart_fill(ev.get("side", "L"))
    elif k == "question_ping":
        x = mixlen(musicbox(hz("D5"), 0.8, 0.8), np.concatenate([np.zeros(int(0.125 * SR)), musicbox(hz("E6"), 1.0, 0.8)]))
    elif k == "confetti_pop":
        x = mixlen(*(np.concatenate([np.zeros(int(i * 0.013 * SR)), hpf(noise(int(0.001 * SR)), 5000)]) for i in range(6)), sfx_tuned_pop("E6") * 0.5)
    elif k == "shimmer":
        x = sfx_shimmer(ev.get("chord", "Dm9"))
    elif k == "scribble":
        n = int(max(0.1, d or 0.25) * SR)
        t = np.arange(n) / SR
        x = bpf(noise(n), 2400, 3600) * np.abs(np.sin(2 * np.pi * 28 * t)) * 0.8
    elif k == "thud":
        x = sfx_thud(p)
    elif k == "swell":
        x = sfx_swell(d or 1.0)
    else:
        print("WARNING unknown sfx", k, "-> tuned_pop")
        x = sfx_tuned_pop(note) * 0.5
    fade = int(0.003 * SR)
    if x.ndim == 1 and len(x) > 2 * fade:
        x[:fade] *= np.linspace(0, 1, fade)
        x[-fade:] *= np.linspace(1, 0, fade)
    return x, pre


GAIN = {"tuned_pop": .30, "glass_plink": .30, "whoosh": .32, "swish": .28, "swirl_bed": .20, "tick": .20, "card_flip_tick": .25, "lock_click": .32,
        "impact_boom": .60, "impact_small": .40, "glass_ding": .28, "marimba_hit": .35, "glock_gliss": .25, "heartbeat": .45, "room_tone": 1.0,
        "freeze_shutter": .45, "crack": .45, "shatter": .40, "coin_spin": .30, "step": .16, "ping_stop": .22, "zip_line": .22, "rubber_twang": .25,
        "ratchet": .10, "needle_lock": .70, "axis_zing": .35, "flip_tag": .30, "snap_pluck": .32, "plinko_ping": .20, "reticle": .15, "reticle_miss": .25,
        "dial_bells": .22, "heart_fill": .30, "question_ping": .26, "confetti_pop": .22, "shimmer": .35, "scribble": .25, "thud": .40, "swell": .30}


def sfx_bus(events, D):
    N = int(D * SR)
    bus = np.zeros((N + SR * 3, 2))
    cache = {}
    for ev in events:
        key = json.dumps({k: v for k, v in ev.items() if k not in ("t", "gain", "pan")}, sort_keys=True)
        if key not in cache:
            cache[key] = render_sfx(ev)
        x, pre = cache[key]
        sig = x if x.ndim == 2 else pan2(x, ev.get("pan", 0))
        put(bus, sig, ev["t"] - pre, GAIN.get(ev["type"], .25) * ev.get("gain", 1))
    bus = hpf(bus, 40)
    lo = lpf(bus, 120)
    bus = bus - lo * 0.4
    bus = comp(bus, -24, 3.0, 0.002, 0.15, 6)                                 # small ticks and pops stay audible next to the impacts
    return reverb(bus, "room", 0.18)[:N]


# ------------------------------------------------------------------ voice + mix
def voice(P, D, lines, provisional):
    N = int(D * SR)
    if provisional:
        return np.zeros(N), np.zeros(N)
    import vox
    v = vox.vo_chain(P, D)[:N]
    return v, v


def duck(v_env_src, lines, N, depth_db, provisional):
    if provisional:                      # no narration yet: duck where the voice will be, so the preview mixes like the final
        e = np.zeros(N)
        for a, b in lines:
            e[int(a * SR):int(b * SR)] = 1
        k = int(0.08 * SR)
        e = np.convolve(e, np.ones(k) / k, mode="same")
    else:
        x = np.abs(v_env_src)
        a, r = math.exp(-1 / (0.05 * SR)), math.exp(-1 / (0.4 * SR))
        e = np.empty_like(x)
        acc = 0.0
        for i in range(0, len(x), 64):
            blk = x[i:i + 64].max()
            acc = a * acc + (1 - a) * blk if blk > acc else r * acc + (1 - r) * blk
            e[i:i + 64] = acc
        e = np.clip(e / 0.08, 0, 1)
    return 1 - (1 - 10 ** (depth_db / 20)) * e


def loudnorm(src, dst):
    meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(src), "-af", "loudnorm=I=-14:TP=-3:LRA=11:print_format=json", "-f", "null", "-"],
                          capture_output=True, text=True).stderr
    j = json.loads(meas[meas.rindex("{"):meas.rindex("}") + 1])
    af = (f"loudnorm=I=-14:TP=-3:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
          f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,alimiter=limit=0.66:attack=1:release=60:level=false")
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-af", af, "-ar", str(SR), str(dst)], check=True)
    return j


def wr(path, x):
    wavfile.write(path, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))


def mix(slug, demo=False):
    P = ROOT / slug
    B = P / "build"
    m = json.loads((B / "music.json").read_text())
    events = json.loads((B / "events.json").read_text())
    ph = json.loads((P / "film" / "phrases.json").read_text())
    D, prov = m["D"], bool(ph.get("provisional"))
    N = int(D * SR)
    snd = None
    if (P / "sound.py").exists():          # per-film score (C/D/E patterns, 2026-12-17): music(m, events), optional SFX / GAIN / MIX (same contract as lab.py)
        import importlib.util
        spec = importlib.util.spec_from_file_location("sound_" + slug.replace("-", "_"), P / "sound.py")
        snd = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(snd)
        mus = np.asarray(snd.music(m, events), dtype=float)
        mus = np.concatenate([mus, np.zeros((max(0, N - len(mus)), 2))])[:N]
        global render_sfx
        base, extra = render_sfx, getattr(snd, "SFX", {})
        render_sfx = lambda ev: (lambda r: r if isinstance(r, tuple) else (r, 0.0))(extra[ev["type"]](ev)) if ev["type"] in extra else base(ev)
        GAIN.update(getattr(snd, "GAIN", {}))
        sfx = sfx_bus(events, D)
        render_sfx = base
    else:
        mus = music(m["cues"], m["bpm"], D, m["lines"], events)
        sfx = sfx_bus(events, D)
    mx = dict({"music": .34, "sfx": .55, "duck_db": -9}, **(getattr(snd, "MIX", {}) if snd else {}))
    v, vsrc = voice(P, D, m["lines"], prov)
    md = duck(vsrc, m["lines"], N, mx["duck_db"], prov)[:, None]
    w0, w1 = m["lines"][0]
    wh = np.ones(N); wh[int(max(0, w0 - .1) * SR):int((w1 + .2) * SR)] = 10 ** (-6 / 20)
    md = md * np.convolve(wh, np.ones(int(.05 * SR)) / int(.05 * SR), mode="same")[:, None]   # under the whisper the music drops another 6 dB
    sd = duck(vsrc, m["lines"], N, -2.5, prov)[:, None]
    mus = mus / (np.abs(mus).max() or 1) * 0.8
    sfx = sfx / (np.abs(sfx).max() or 1) * 0.75
    premix = np.stack([v, v], 1) + mus * mx["music"] * md + sfx * mx["sfx"] * sd
    if demo:
        wr(B / "music_only.wav", mus * 0.8)
        wr(B / "sfx_only.wav", sfx)
    wr(B / "premix.wav", premix / max(1.0, np.abs(premix).max() / 0.98))
    j = loudnorm(B / "premix.wav", B / "mix.wav")
    print("mix ok", slug, "events", len(events), "cues", len(m["cues"]), "provisional" if prov else "", "LUFS in", j["input_i"], "out", j["output_i"], "TP", j["output_tp"])


def encode(slug):
    P = ROOT / slug
    info = json.loads((P / "build" / "frames.json").read_text())
    (P / "out").mkdir(exist_ok=True)
    out = P / "out" / f"{slug}.mp4"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-framerate", str(info["fps"]), "-i", str(P / "build" / "frames" / "f%05d.jpg"),
                    "-i", str(P / "build" / "mix.wav"), "-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-crf", "18", "-maxrate", "20M", "-bufsize", "40M",
                    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-frames:v", str(info["N"]), "-shortest",
                    "-movflags", "+faststart", str(out)], check=True)
    print("encoded", out)


if __name__ == "__main__":
    cmd, slug = sys.argv[1], sys.argv[2]
    {"mix": lambda: mix(slug), "demo": lambda: mix(slug, demo=True), "encode": lambda: encode(slug)}[cmd]()
