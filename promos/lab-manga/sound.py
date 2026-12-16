# lab-manga: anime-opening synth rock (E minor, 120 BPM, 3 bars) + manga SFX recipes. Contract: promos/studio/lab.py
import json
from pathlib import Path

import numpy as np
from scipy import signal
from audio import *

R = np.random.default_rng(4242)
PH = json.loads((Path(__file__).resolve().parent / "film" / "phrases.json").read_text())
PHRASES = [(p["t0"], p["t1"]) for ln in PH["lines"] for p in ln["phrases"]]


# ------------------------------------------------------------------ stereo helpers
def sos_f(x, kind, f, order=2):
    sos = signal.butter(order, f, kind, fs=SR, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def st(x, p=0.0):
    return x if x.ndim == 2 else pan2(x, p)


def tvlp(x, cut):
    """time-varying 2-pole lowpass (cut: array of Hz per sample), mono."""
    y = np.zeros_like(x)
    zi = None
    for i in range(0, len(x), 256):
        sos = signal.butter(2, float(np.clip(cut[i], 60, SR / 2 - 500)), "lowpass", fs=SR, output="sos")
        if zi is None:
            zi = np.zeros((sos.shape[0], 2))
        y[i:i + 256], zi = signal.sosfilt(sos, x[i:i + 256], zi=zi)
    return y


def limit(x, thr, rel=0.05):
    """peak limiter: centred max window (acts as look-ahead), held for `rel`, smoothed 4 ms."""
    from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
    e = maximum_filter1d(np.abs(x).max(axis=1), size=int(0.004 * SR))
    g = np.minimum(1, thr / np.maximum(e, 1e-9))
    g = uniform_filter1d(minimum_filter1d(g, size=int(rel * SR)), size=int(0.004 * SR))
    return x * g[:, None]


def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


# ------------------------------------------------------------------ instruments
def guitar(root, dur, mute=False, vel=1.0, bend=None, seed=0):
    """distorted saw power chord (root, fifth, octave); bend(t) -> ratio array for dive bombs."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    rg = np.random.default_rng(seed)
    ratio = bend(t) if bend is not None else 1.0
    x = np.zeros(n)
    for f in (root, root * 1.4983, root * 2):
        for d in (-9, 0, 8):
            x += osc_saw(f * 2 ** (d / 1200) * ratio, n, phase=rg.random())
    x = hpf(x, 90)
    x = np.tanh(x * (2.2 if mute else 3.2))
    x = lpf(x, 900 if mute else 3400, 2)
    x = x + 0.5 * bpf(x, 1600, 2600)          # cab-ish presence bump
    e = env(n, 0.002, 0.07) if mute else adsr(n, 0.003, 0.25, 0.7, 0.04, dur - 0.04)
    return x * e * vel * 0.32


def gtr_pair(bus, root, t, dur, mute=False, vel=1.0, bend=None):
    L = guitar(root, dur, mute, vel, bend, seed=int(t * 1000) + 1)
    Rr = guitar(root * 1.0012, dur, mute, vel, bend, seed=int(t * 1000) + 7)
    put(bus, pan2(L, -0.65), t)
    put(bus, pan2(Rr, 0.65), t + 0.007)


def bass(f, dur, vel=1.0, bend=None):
    n = int(dur * SR)
    t = np.arange(n) / SR
    ratio = bend(t) if bend is not None else 1.0
    x = 0.45 * osc_sine(f * ratio, n) + 0.75 * lpf(osc_saw(f * ratio, n), 1100)
    x = np.tanh(x * 1.6)
    return x * adsr(n, 0.004, 0.06, 0.85, 0.03, dur - 0.03) * vel * 0.55


def orch_hit(freqs, dur=0.75, vel=1.0, bright=7000):
    n = int(dur * SR)
    t = np.arange(n) / SR
    brass = sum(osc_saw(f * 2 ** (d / 1200), n, phase=R.random()) for f in freqs for d in (-11, 0, 10))
    brass = tvlp(brass, 1100 + bright * np.exp(-t / 0.09)) * (1 - np.exp(-t / 0.004)) * np.exp(-t / 0.26)
    strings = sum(osc_saw(f * 2 * 2 ** (d / 1200), n, phase=R.random()) for f in freqs[-3:] for d in (-14, -5, 6, 15))
    strings = lpf(strings, 5200) * (1 - np.exp(-t / 0.006)) * np.exp(-t / 0.38) * 0.45
    f0 = min(freqs) / 2
    timp = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.35 * np.exp(-t / 0.02))) / SR) * np.exp(-t / 0.3) * 1.6
    burst = bpf(noise(n), 300, 5000) * np.exp(-t / 0.025) * 0.9
    x = sat((brass / len(freqs) * 0.9 + strings / len(freqs) + timp * 0.6 + burst) * vel, 1.4)
    return reverb(np.stack([x, np.roll(x, 90)], 1), "hall", 0.22) * 0.7


def taiko(vel=1.0, f=64, dec=0.5):
    n = int(1.1 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.7 * np.exp(-t / 0.022))) / SR) * np.exp(-t / dec)
    skin = bpf(noise(n), 90, 1100) * np.exp(-t / 0.06) * 0.55
    slap = hpf(noise(n), 1800) * np.exp(-t / 0.006) * 0.35
    x = sat((body * 1.2 + skin + slap) * vel, 1.7)
    return reverb(np.stack([x, x], 1), "room", 0.3)


def crash(dur=2.2, vel=1.0, rev=False):
    n = int(dur * SR)
    t = np.arange(n) / SR
    ch = []
    for c in range(2):
        nz = hpf(noise(n), 3800, 2)
        metal = sum(np.sin(2 * np.pi * f * (1 + 0.002 * c) * t + R.random() * 6) for f in (3170, 4310, 5190, 5870, 6720, 7950, 9230)) / 7
        metal *= 1 + 0.8 * lpf(noise(n), 400)
        e = (1 - np.exp(-t / 0.002)) * (0.55 * np.exp(-t / 0.12) + 0.45 * np.exp(-t / 0.9))
        ch.append((nz * 0.75 + metal * 0.35) * e)
    x = np.stack(ch, 1) * vel * 0.5
    if rev:
        x = x[::-1] * np.linspace(0, 1, n)[:, None] ** 1.5
    return x


def lead(f, dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = osc_saw(f, n) * 0.6 + osc_saw(f * 1.005, n) * 0.4 + 0.3 * np.sign(osc_sine(f / 2, n))
    x = lpf(np.tanh(x * 1.5), 3800)
    return x * adsr(n, 0.004, 0.08, 0.7, 0.03, dur - 0.03) * vel * 0.32


def chord(*notes):
    return [hz(n) for n in notes]


CH = {
    "Em": chord("E3", "B3", "E4", "G4", "B4", "E5"),
    "C": chord("C3", "G3", "C4", "E4", "G4", "C5"),
    "Chi": chord("E4", "G4", "C5", "E5", "G5"),
    "A": chord("A3", "E4", "A4", "C#5", "E5"),
    "B": chord("B3", "F#4", "B4", "D#5"),
    "Cst": chord("C4", "G4", "C5", "E5"),
    "C#st": chord("C#4", "G#4", "C#5", "F5"),
    "Dst": chord("D4", "A4", "D5", "F#5"),
    "Bx": chord("B2", "F3", "B3", "C4", "F4"),
    "Cbig": chord("C3", "G3", "C4", "E4", "G4", "D5", "E5"),
    "D": chord("D3", "A3", "D4", "F#4", "A4", "D5"),
    "B7": chord("B2", "F#3", "A3", "D#4", "F#4", "A4", "B4"),
}


# ------------------------------------------------------------------ music
def music(m, events):
    D, bpm = m["D"], m["bpm"]
    N = int(D * SR)
    B = 60 / bpm
    cue = {}
    for c in m["cues"]:
        cue.setdefault(c["name"], []).append(c)
    hits = {round(c["t"], 4): c for c in cue.get("hit", [])}
    T_stop = cue["stop"][0]["t"]
    T_brk = cue["break"][0]["t"]
    T_col = cue["collapse"][0]["t"]
    T_tsu = cue["tsuzuku"][0]["t"]
    stabs = [c["t"] for c in cue.get("stab", [])]
    A = np.zeros((N + 3 * SR, 2))     # before the stop (hard-gated)
    Bb = np.zeros((N + 3 * SR, 2))    # after the stop

    # ---- drums (bar 1-2)
    kicksA = [0, 0.75, 1.0, 1.375, 1.75, 2.0, 2.25, 2.5, 2.625, 2.75, 2.875, T_col]
    for t in kicksA:
        put(A, pan2(kick(1.0 if t in (0, 1.375, T_col) else 0.85, 50), 0), t)
    for t in (0.5, 1.5, 2.375):
        put(A, reverb(pan2(snare(0.95) + clap(0.5)[:len(snare(0.95))], 0), "room", 0.3), t, 0.9)
    for k, t in enumerate(np.arange(1.75, 2.0, B / 4)):       # fill into P3
        put(A, pan2(snare(0.5 + 0.15 * k), -0.1 + 0.07 * k), t)
    for k, t in enumerate(np.arange(2.5, T_col, B / 8)):      # snare roll crescendo (32nds)
        put(A, pan2(snare(0.25 + 0.6 * k / 16), 0.1), t)
    for k, t in enumerate(np.arange(0, 2.5, B / 4)):
        acc = 1.0 if k % 2 == 0 else 0.55
        put(A, pan2(hat(0.55 * acc), 0.35), t)
    for t in (0, 1.375, T_col):
        put(A, crash(2.4, 1.0 if t != 1.375 else 0.8), t)
    put(A, crash(1.2, 0.5), 2.0)
    for t in (0, T_col):
        put(A, taiko(1.0, 62), t)
    put(A, taiko(0.8, 70), T_col + B / 8)
    # riser into the collapse
    rz = riser(1.0, 0.8)
    put(A, rz, T_col - 1.0)

    # ---- guitars + bass (bar 1-2)
    E2, C3, A2, B2 = hz("E2"), hz("C3"), hz("A2"), hz("B2")
    gtr_pair(A, E2, 0, 0.5, vel=1.0)
    for t in np.arange(0.5, 1.0, B / 4):
        gtr_pair(A, E2, t, 0.12, mute=True, vel=0.9 if (t * 4) % 1 < 0.01 else 0.7)
    gtr_pair(A, C3, 1.0, 0.25)
    for t in np.arange(1.25, 1.375, B / 4):
        gtr_pair(A, C3, t, 0.12, mute=True)
    gtr_pair(A, C3, 1.375, 0.375)
    for t in np.arange(1.75, 2.0, B / 4):
        gtr_pair(A, A2, t, 0.12, mute=True, vel=0.8)
    gtr_pair(A, A2, 2.0, 0.25)
    for t in np.arange(2.25, 2.5, B / 4):
        gtr_pair(A, A2, t, 0.12, mute=True)
    for k, t in enumerate(stabs + [2.875]):
        gtr_pair(A, [B2, C3, hz("C#3"), hz("D3")][k], t, 0.11, vel=0.95)
    dive = lambda tt: 2 ** (-24 * np.clip(tt / 0.45, 0, 1) ** 1.6 / 12)
    gtr_pair(A, B2, T_col, T_stop - T_col + 0.05, vel=1.0, bend=dive)
    for t0, t1, f in ((0, 1.0, E2), (1.0, 1.75, C3 / 2), (1.75, 2.5, A2 / 2)):
        for t in np.arange(t0, t1, B / 2):
            put(A, pan2(bass(f, B / 2 * 0.9, 0.9), 0), t)
    for k, t in enumerate(stabs + [2.875]):
        put(A, pan2(bass([B2, C3, hz("C#3"), hz("D3")][k] / 2, 0.11), 0), t)
    put(A, pan2(bass(B2 / 2, T_stop - T_col + 0.05, 1.0, bend=dive), 0), T_col)

    # ---- orchestra hits on the panel slams
    for t, c in hits.items():
        put(A, orch_hit(CH[c["chord"]], 0.8, 1.0 if c.get("big") else 0.75), t)
    for k, t in enumerate(stabs):
        put(A, orch_hit(CH[["B", "Cst", "C#st"][k]], 0.3, 0.6 + 0.12 * k), t)
    put(A, orch_hit(CH["Dst"], 0.3, 0.8), 2.875)
    put(A, orch_hit(CH["Bx"], 0.9, 1.1, 5000), T_col)
    for t in cue.get("stamp", []):
        put(A, taiko(0.55, 90, 0.2), t["t"])

    # hard stop (picture cuts to the empty panel)
    g = np.ones(len(A))
    i0 = int(T_stop * SR)
    g[i0:] = 0
    g[i0 - int(0.006 * SR):i0] = np.linspace(1, 0, int(0.006 * SR))
    A *= g[:, None]

    # ---- after the stop: reverse cymbal into the break, chorus, つづく stinger
    rc = crash(T_brk - 3.82, 0.9, rev=True)
    put(Bb, rc, 3.82)
    put(Bb, orch_hit(CH["Cbig"], 0.9, 1.2, 8000), T_brk)
    put(Bb, taiko(1.2, 58, 0.6), T_brk)
    put(Bb, pan2(kick(1.1, 48), 0), T_brk)
    put(Bb, crash(2.0, 1.1), T_brk)
    C3s, D3 = hz("C3"), hz("D3")
    gtr_pair(Bb, C3s, T_brk, 0.5, vel=1.05)
    for t in np.arange(T_brk + 0.5, 4.75, B / 4):
        gtr_pair(Bb, C3s, t, 0.12, mute=True)
    gtr_pair(Bb, D3, 4.75, 0.25, vel=1.0)
    for t in np.arange(5.0, T_tsu, B / 4):
        gtr_pair(Bb, D3 if t < 5.25 else hz("E3"), t, 0.12, mute=True, vel=0.85)
    put(Bb, orch_hit(CH["D"], 0.5, 0.7), 4.75)
    for t0, t1, f in ((T_brk, 4.75, C3s / 2), (4.75, 5.25, D3 / 2), (5.25, T_tsu, hz("E3") / 2)):
        for t in np.arange(t0, t1 - 1e-6, B / 2):
            put(Bb, pan2(bass(f, B / 2 * 0.9, 0.95), 0), t)
    for t in (4.75, 5.0):
        put(Bb, pan2(kick(0.9, 50), 0), t)
    put(Bb, reverb(pan2(snare(1.0) + clap(0.6)[:len(snare(1.0))], 0), "room", 0.3), 4.5)
    for k, t in enumerate(np.arange(T_brk + B / 4, 5.0, B / 4)):
        put(Bb, pan2(hat(0.5, open_=(k % 2 == 1)), 0.35), t)
    for k, t in enumerate(np.arange(5.0, T_tsu, B / 4)):      # tom/taiko fill
        put(Bb, taiko(0.6 + 0.1 * k, 110 - 12 * k, 0.25), t)
        put(Bb, pan2(snare(0.4 + 0.12 * k), 0.2 - 0.1 * k), t + B / 8)
    # lead pickup once the voice is done
    for k, (nn, t) in enumerate(zip(("F#4", "A4", "B4", "D5", "E5", "F#5"), np.arange(5.125, T_tsu - 1e-6, B / 8))):
        put(Bb, pan2(lead(hz(nn), B / 8 * 0.95, 0.75 + 0.05 * k), 0.15), t)
    # the cliffhanger: unresolved B7, ringing to the end
    put(Bb, orch_hit(CH["B7"], 0.9, 1.1, 8000), T_tsu)
    put(Bb, taiko(1.0, 60, 0.6), T_tsu)
    put(Bb, pan2(kick(1.0, 48), 0), T_tsu)
    put(Bb, crash(1.6, 1.0), T_tsu)
    gtr_pair(Bb, B2, T_tsu, D - T_tsu + 0.1, vel=1.0)
    put(Bb, pan2(bass(B2 / 2, D - T_tsu, 1.0), 0), T_tsu)

    out = (A + Bb)[:N]
    out = sos_f(out, "highpass", 58)
    out = out - 0.45 * sos_f(out, "lowpass", 115)          # phone speakers: keep the sub in check
    # leave room for the whisper: carve 0.9-5 kHz while a phrase is spoken
    gv = np.ones(N)
    for a, b in PHRASES:
        gv[max(0, int((a - 0.04) * SR)):min(N, int((b + 0.06) * SR))] = 10 ** (-7 / 20)
    k = int(0.03 * SR)
    gv = np.convolve(gv, np.ones(k) / k, mode="same")
    mid = sos_f(out, "bandpass", [900, 5000])
    out = out - mid * (1 - gv)[:, None]
    out = out / (np.abs(out).max() or 1)
    out = comp(out, -20, 4, 0.002, 0.1, 0)
    out = out / (np.abs(out).max() or 1)
    out = limit(out, 0.3, 0.05)
    out[-int(0.04 * SR):] *= np.linspace(1, 0, int(0.04 * SR))[:, None]
    out[:int(0.03 * SR)] *= (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, int(0.03 * SR))))[:, None]   # AAC overshoots on a full-scale onset at sample 0
    return out


# ------------------------------------------------------------------ SFX recipes
def _t(n):
    return np.arange(int(n)) / SR


def panel_slam(ev):
    p = ev.get("pitch", 0) or 0
    big = ev.get("variant") == "big"
    pre = 0.0 if ev.get("open") else 0.14
    w = sfx_whoosh(pre + 0.02, p + 5)
    n = int((pre + 0.8) * SR)
    x = np.zeros(n)
    if not ev.get("open"):
        x[:len(w)] += w * 0.7
    t = _t(n - int(pre * SR))
    f = 110 * 2 ** (p / 12) * (1 + 1.3 * np.exp(-t / 0.01))
    hit = bpf(noise(len(t)), 300 * 2 ** (p / 12), 3800) * np.exp(-t / 0.028) * 1.1
    hit += hpf(noise(len(t)), 2600) * np.exp(-t / 0.004) * 0.7
    hit += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.08) * 1.0
    if big:
        hit += np.sin(2 * np.pi * np.cumsum(62 * (1 + 0.8 * np.exp(-t / 0.03))) / SR) * np.exp(-t / 0.3) * 0.8
    x[int(pre * SR):] += hit
    if ev.get("open"):                       # the clip's first sample: soft 12 ms onset
        x[:int(0.03 * SR)] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, int(0.03 * SR)))
    return hpf(sat(x, 1.4), 55), pre


def gaan(ev):
    n = int(0.8 * SR)
    t = _t(n)
    fall = 2 ** (-1.5 / 12 * np.clip(t / 0.5, 0, 1))
    x = sum(osc_saw(hz(nn) * fall * 2 ** (d / 1200), n) for nn in ("B2", "F3", "A#3", "E4") for d in (-9, 9))
    x = lpf(x, 1600) * (1 - np.exp(-t / 0.008)) * np.exp(-t / 0.32) * (1 - 0.25 * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t)))
    cl = sum(partials(hz(nn), [1, 2, 3.01], [1, .5, .3], [.6, .3, .15], 0.8) for nn in ("A1", "A#1", "B1", "F2"))
    return sat(x * 0.35 + cl[:n] * 0.6, 1.5)


def pop_cascade(ev):
    notes = ["E6", "F#6", "G#6", "B6", "C#7", "E7", "B5", "G#6"]
    rg = np.random.default_rng(11)
    n = int(0.6 * SR)
    out = np.zeros((n, 2))
    for i in range(18):
        s = sfx_tuned_pop(notes[rg.integers(len(notes))], 0) * (1 - i / 26)
        put(out, pan2(s, (-1) ** i * (0.2 + 0.5 * rg.random())), i * 0.019)
    return out


def zura(ev):
    n = int(0.7 * SR)
    out = np.zeros((n, 2))
    tt, k = 0.0, 0
    rg = np.random.default_rng(5)
    while tt < 0.45:
        m = int(0.05 * SR)
        f = 2600 + 2600 * rg.random()
        tk = partials(f, [1, 2.76, 5.4], [1, .5, .25], [.03, .015, .008], 0.05) + hpf(noise(m), 4000) * np.exp(-_t(m) / 0.002) * 0.4
        put(out, pan2(tk * (1 - tt / 0.6), -0.8 + 1.6 * tt / 0.45), tt)
        tt += 1 / (70 - 110 * tt)
        k += 1
    w = sfx_whoosh(0.35, 6)
    put(out, pan2(w * 0.6, 0.3), 0)
    return out


def slide_whistle(ev):
    n = int(0.6 * SR)
    t = _t(n)
    f = 950 + 260 * t / 0.6 + 330 * np.sin(2 * np.pi * 4.2 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.18 * np.sin(2 * ph)
    breath = bpf(noise(n), 1200, 4000) * 0.08
    e = np.minimum(1, t / 0.03) * np.minimum(1, (0.6 - t) / 0.08)
    return (x + breath) * e * 0.6


def stamp(ev):
    hi = ev.get("variant") == "hi"
    n = int(0.5 * SR)
    t = _t(n)
    f0 = 110 if hi else 82
    x = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 1.1 * np.exp(-t / 0.012))) / SR) * np.exp(-t / 0.11)
    x += bpf(noise(n), 450, 1600 if not hi else 2600) * np.exp(-t / 0.03) * 0.9
    x += hpf(noise(n), 3000) * np.exp(-t / 0.003) * 0.5
    return hpf(sat(x, 1.5), 55)


def page_rip(ev):
    n = int(0.40 * SR)
    t = _t(n)
    rg = np.random.default_rng(3)
    imp = (rg.random(n) < 900 / SR).astype(float) * rg.random(n)
    crackle = signal.lfilter([1], [1, -0.9], imp)
    tear = bpf(noise(n), 1200, 6500) * (0.4 + crackle * 2.5)
    e = np.minimum(1, t / 0.02) * np.exp(-t / 0.16)
    x = tear * e
    x += np.sin(2 * np.pi * np.cumsum(62 * (1 + 0.6 * np.exp(-t / 0.04))) / SR) * np.exp(-t / 0.2) * 0.8
    x += bpf(noise(n), 150, 900) * np.exp(-t / 0.08) * 0.8
    x *= np.minimum(1, (0.40 - t) / 0.08)
    return hpf(sat(x, 1.5), 55)


def debris(ev):
    n = int(0.38 * SR)
    out = np.zeros((n, 2))
    rg = np.random.default_rng(8)
    for i in range(26):
        tt = rg.random() ** 1.6 * 0.3
        m = int(0.03 * SR)
        f = 1800 + 4500 * rg.random()
        tk = bpf(noise(m), f * 0.7, f * 1.3) * np.exp(-_t(m) / 0.004) * (1 - tt / 0.6)
        put(out, pan2(tk, rg.random() * 2 - 1), tt)
    for tt in (0.06, 0.15, 0.24):
        put(out, pan2(sfx_thud(-6) * 0.4, 0), tt)
    return out


def pen_tap(ev):
    p = ev.get("pitch", 0) or 0
    n = int(0.06 * SR)
    t = _t(n)
    return bpf(noise(n), 2000, 4500) * np.exp(-t / 0.003) * 0.6 + np.sin(2 * np.pi * 1300 * 2 ** (p * 2 / 12) * t) * np.exp(-t / 0.012) * 0.5


def creak(ev):
    n = int(0.32 * SR)
    t = _t(n)
    rate = 32 + 40 * t / 0.32
    ph = np.cumsum(rate) / SR
    pulses = (np.diff(np.floor(ph), prepend=0) > 0).astype(float)
    x = bpf(signal.lfilter([1], [1, -0.6], pulses), 650, 1100, 2) * 8
    x += bpf(noise(n), 500, 1400) * 0.05
    e = np.minimum(1, t / 0.04) * np.minimum(1, (0.32 - t) / 0.06)
    return x * e


def frame_break(ev):
    pre = 0.22
    n = int((pre + 1.4) * SR)
    x = np.zeros(n)
    w = sfx_whoosh(0.24, 2, reverse=False)
    x[:len(w)] += w * 0.8
    t = _t(n - int(pre * SR))
    rg = np.random.default_rng(21)
    hit = np.zeros(len(t))
    for o in (0, 0.012, 0.03, 0.055):
        i = int(o * SR)
        m = int(0.02 * SR)
        hit[i:i + m] += hpf(noise(m), 2200) * np.exp(-_t(m) / 0.003) * (1.2 - o * 6)
    for k in range(14):                     # splinters
        i = int((0.02 + rg.random() * 0.25) * SR)
        m = int(0.03 * SR)
        f = 1500 + rg.random() * 4000
        hit[i:i + m] += bpf(noise(m), f * 0.8, f * 1.2) * np.exp(-_t(m) / 0.005) * 0.5
    hit += bpf(noise(len(t)), 180, 1300) * np.exp(-t / 0.07) * 1.0
    hit += np.sin(2 * np.pi * np.cumsum(64 * (1 + 0.9 * np.exp(-t / 0.03))) / SR) * np.exp(-t / 0.35) * 1.0
    x[int(pre * SR):] += hit
    return hpf(sat(x, 1.6), 55), pre


def page_flip(ev):
    n = int(0.42 * SR)
    t = _t(n)
    x = sfx_whoosh(0.3, 3)
    x = np.concatenate([x, np.zeros(n - len(x))]) * 0.6
    for o, g in ((0.0, 0.6), (0.07, 0.8), (0.14, 1.0), (0.26, 1.2)):
        i = int(o * SR)
        m = int(0.08 * SR)
        x[i:i + m] += bpf(noise(m), 700, 4200) * np.exp(-_t(m) / 0.022) * g
    x[int(0.26 * SR):] += np.sin(2 * np.pi * 120 * t[:n - int(0.26 * SR)]) * np.exp(-t[:n - int(0.26 * SR)] / 0.04) * 0.4
    return x


def glint(ev):
    n = int(0.9 * SR)
    t = _t(n)
    ch = tone_sweep(2400, 5200, 0.09)
    ch = np.concatenate([ch * np.sin(np.pi * np.arange(len(ch)) / len(ch)), np.zeros(n - len(ch))]) * 0.4
    b = bells(hz("E7"), 0.9, 0.6)[:n] + np.concatenate([np.zeros(int(0.05 * SR)), bells(hz("B7"), 0.85, 0.5)])[:n]
    return np.stack([ch + b, ch * 0.7 + np.roll(b, 300)], 1)


SFX = {"panel_slam": panel_slam, "gaan": gaan, "pop_cascade": pop_cascade, "zura": zura, "slide_whistle": slide_whistle, "stamp": stamp,
       "page_rip": page_rip, "debris": debris, "pen_tap": pen_tap, "creak": creak, "frame_break": frame_break, "page_flip": page_flip, "glint": glint}
GAIN = {"panel_slam": .55, "gaan": .7, "pop_cascade": .45, "zura": .5, "slide_whistle": .4, "stamp": .7, "page_rip": .8, "debris": .45,
        "pen_tap": .2, "creak": .5, "frame_break": .8, "page_flip": 1.0, "glint": .5, "crack": .6, "tick": .25, "tuned_pop": .3, "swish": .35,
        "card_flip_tick": .3}
MIX = {"music": .5, "sfx": .5, "duck_db": -6}
