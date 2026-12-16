# lab-paper: chamber-folk score (pizzicato, felt piano, music box, woodblock, glockenspiel) + paper foley SFX.
# 120 BPM, 3 bars over 6.0 s. Bar 1 swung 16ths (cosy), bar 2 straight 16ths (overload) that cut dead at 「それ、」,
# a reversed swell into the warm Fmaj9 at 「あなたの」, one felt-piano note per pop-up letter, an unresolved C9sus4 + music-box
# question on the tease. Picture and sound share the cue times the film emits (build/music.json).
import math
from functools import lru_cache

import numpy as np
from audio import *

BEAT = 0.5
S16 = BEAT / 4
SW = 0.025      # swing of odd 16ths (same rule as film/main.js)
PHRASES = [(0.35, 1.84), (2.07, 2.74), (3.45, 3.67), (4.25, 5.072)]


def cue(m, name, default):
    return next((c["t"] for c in m["cues"] if c["name"] == name), default)


def swing(t):
    k = round(t / S16)
    return t + SW if abs(t - k * S16) < 1e-6 and k % 2 == 1 else t


# ------------------------------------------------------------------ voices
def felt(f, dur=1.8, vel=1.0, bright=2300):
    """Felt (muted) piano: slightly inharmonic partials, soft hammer, low-passed."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for k in range(1, 11):
        fk = f * k * math.sqrt(1 + 0.00035 * k * k)
        if fk > 9000:
            break
        x += (1.0 / k ** 1.7) * np.sin(2 * np.pi * fk * t + 0.7 * k) * np.exp(-t / (1.9 / k ** 0.75))
    x *= np.minimum(1, t / 0.004)
    thump = lpf(noise(n), 380) * np.exp(-t / 0.014)
    y = lpf(x + thump * 0.3, bright)
    return y * vel * 0.32


@lru_cache(maxsize=None)
def _pizz(f, dur):
    x = ks_pluck(f, dur, 1.0, damp=0.993)
    t = np.arange(len(x)) / SR
    x = lpf(x, 2800) + bpf(x, 160, 1600) * 0.5
    return x * np.exp(-t / 0.28)


def pizz(f, dur=0.5, vel=1.0):
    return _pizz(round(f, 3), dur) * vel * 0.5


def woodblock(f=1250, vel=1.0):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.022) + 0.45 * np.sin(2 * np.pi * f * 2.71 * t) * np.exp(-t / 0.009)
    x += bpf(noise(n), f * .8, f * 3) * np.exp(-t / 0.003) * 0.5
    return x * vel * 0.4


def felt_kick(vel=1.0):
    return lpf(kick(vel, tone=56), 2600) * 0.9


def bowed(freqs, dur, vel=1.0, cutoff=1300, attack=0.25):
    n = int(dur * SR)
    t = np.arange(n) / SR
    L, R = np.zeros(n), np.zeros(n)
    for i, f in enumerate(freqs):
        for d, p in ((-0.08, -0.6), (0.0, 0.0), (0.09, 0.6)):
            ff = f * 2 ** (d / 12) * (1 + 0.0035 * np.sin(2 * np.pi * 5.2 * t + i + d * 10))
            v = osc_saw(ff, n, phase=(i * 0.37 + d + 1) % 1)
            L += v * math.cos((p + 1) * math.pi / 4)
            R += v * math.sin((p + 1) * math.pi / 4)
    e = np.minimum(1, t / attack) * np.clip((dur - t) / 0.25, 0, 1)
    st = np.stack([lpf(L, cutoff), lpf(R, cutoff)], 1) * e[:, None]
    return st / (len(freqs) * 3) * vel


def chord(names, dur, vel, voice=felt, spread=0.012, **kw):
    n = int((dur + spread * len(names) + 0.1) * SR)
    out = np.zeros(n)
    for i, nm in enumerate(names):
        x = voice(hz(nm), dur, vel * (1 - 0.06 * i), **kw)
        i0 = int(i * spread * SR)
        out[i0:i0 + len(x)] += x[: n - i0]
    return out


# ------------------------------------------------------------------ music
def music(m, events):
    D = m["D"]
    N = int(D * SR)
    PAD = N + SR * 3
    over, erab, sore = cue(m, "over", 2.0), cue(m, "erab", 2.375), cue(m, "sore", 3.4375)
    lift, ana, tease, curl = cue(m, "lift", 3.9375), cue(m, "ana", 4.25), cue(m, "tease", 5.125), cue(m, "curl", 5.4375)
    letters = sorted(c["t"] for c in m["cues"] if c["name"] == "letter")
    B = {k: np.zeros((PAD, 2)) for k in ("keys", "str", "perc", "kick", "fx", "box")}
    P = lambda bus, x, t, pan=0.0, g=1.0: put(B[bus], x if x.ndim == 2 else pan2(x, pan), t, g)

    # ---- bar 1 (0 .. over): cosy swung folk. Fmaj7 | Dm9
    P("box", sum_notes([("F5", 0), ("G5", .03), ("A5", .06), ("C6", .09), ("D6", .12), ("F6", .15)], glock, 0.8, 0.2), 0.0, 0.1)
    P("keys", chord(["F3", "A3", "C4", "E4"], 1.6, 0.36), 0.0, -0.1)
    P("keys", chord(["D3", "F3", "A3", "C4", "E4"], 1.6, 0.45), 1.0, 0.1)
    bar1 = {0: [("F2", .95)], 2: [("C4", .42)], 4: [("A3", .5), ("C4", .45), ("E4", .4)], 6: [("A3", .4)], 7: [("C4", .32)],
            8: [("D2", .9)], 10: [("F3", .42)], 12: [("F3", .5), ("A3", .45), ("C4", .4)], 14: [("A3", .4)], 15: [("C4", .36)]}
    for s, notes in bar1.items():
        t = swing(s * S16)
        for k, (nm, v) in enumerate(notes):
            P("str", pizz(hz(nm), 0.6 if nm[-1] == "2" else 0.4, v), t + k * 0.006, 0.25 * (-1) ** s)
        if s in (4, 12):
            P("perc", woodblock(1250, 0.55), t, 0.3)
    for t, v in ((0.0, .5), (1.0, .6), (1.75, .42)):
        P("kick", felt_kick(v), t)
    for s in range(8, 16):
        P("perc", shaker(0.25 + 0.04 * (s - 8)), swing(s * S16), -0.35)

    # ---- bar 2 (over .. sore): straight 16ths, climbing, cut dead at the stop
    prog = [(over, ["Bb2", "D3", "F3", "A3"]), (over + .5, ["G2", "D3", "F3", "Bb3"]), (over + 1.0, ["C3", "F3", "G3", "Bb3"]), (over + 1.25, ["C3", "E3", "G3", "Bb3"])]
    for t, ns in prog:
        P("keys", chord(ns[1:] + [ns[1][:-1] + str(int(ns[1][-1]) + 1)], 1.0, 0.5), t, 0.05)
    nst = int(round((sore - over) / S16))
    for s in range(nst):
        t = over + s * S16
        ns = [n for tt, n in prog if tt <= t + 1e-6][-1]
        tones = [hz(n) for n in ns[1:]] + [hz(ns[1]) * 2]
        lift8 = 1 + (s >= 8)          # up an octave for the second half
        f = tones[s % 4] * lift8
        P("str", pizz(f, 0.3, 0.42 + 0.02 * s), t, 0.3 if s % 2 else -0.3)
        if s % 2 == 0:
            P("str", pizz(hz(ns[0]), 0.4, 0.8), t, 0.0)
        P("perc", shaker(0.42 + 0.02 * s), t + 0.004, -0.35)
    # 32nd pizz run into the stop
    run = ["C4", "E4", "G4", "Bb4", "C5", "E5"]
    t = sore - 0.0625 * 3
    for k in range(3):
        P("str", pizz(hz(run[k + 3]), 0.25, 0.6), t + k * 0.0625, 0.2)
    for t, v in ((over, .85), (over + .375, .5), (over + .5, .75), (over + .875, .5), (over + 1.0, .8), (over + 1.25, .6), (over + 1.375, .55)):
        if t < sore - 1e-3:
            P("kick", felt_kick(v), t)
    for t, v in ((over + .5, .6), (over + 1.25, .5), (over + 1.375, .6)):
        P("perc", clap(v), t, 0.08)
    for k in range(int((sore - (over + 1.0)) / S16 + 0.5)):
        P("perc", woodblock(1100 * 2 ** (k / 12), 0.35 + 0.08 * k), over + 1.0 + k * S16, -0.2 if k % 2 else 0.2)
    P("box", sum_notes([("F6", 0), ("A6", .04), ("C7", .08)], glock, 0.6, 0.25), erab, 0.2)
    rl = sore - (over + .75)
    rs = bowed([hz("C4"), hz("G4"), hz("Bb4")], rl + .05, 0.7, cutoff=2400, attack=rl * .9)
    rs *= (1 - 0.6 * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * np.arange(len(rs)) / SR)))[:, None]
    P("fx", rs, over + .75)
    P("fx", riser(rl, 0.35), over + .75)

    # ---- the stop: hard mute (applied after the reverbs, below)
    # ---- reversed swell into the comfort chord
    sw_len = ana - (lift - 0.04)
    rev = chord(["F3", "C4", "E4", "A4"], 1.0, 0.8)[: int(sw_len * SR)][::-1]
    rev *= np.linspace(0, 1, len(rev)) ** 2
    P("keys", rev, ana - sw_len, 0.0, 0.9)
    bw = bowed([hz("F3"), hz("A3"), hz("C4"), hz("E4")], sw_len + 0.02, 0.9, cutoff=1600, attack=sw_len)
    P("fx", bw, ana - sw_len)

    # ---- comfort: Fmaj9, one felt note per pop-up letter, swung pizz
    P("keys", chord(["F2", "C3", "E3", "G3", "A3"], 2.0, 0.75, spread=0.016), ana, 0.0)
    P("str", bowed([hz("F3"), hz("A3"), hz("C4"), hz("E4"), hz("G4")], tease - ana + 0.15, 0.55, cutoff=1500, attack=0.12), ana)
    P("str", pizz(hz("F2"), 0.8, 0.9), ana)
    lad = ["F4", "G4", "A4", "C5", "D5", "E5", "F5", "G5", "A5", "C6", "F6"]
    for i, t in enumerate(letters):
        nm = lad[min(i, len(lad) - 1)]
        P("keys", felt(hz(nm), 1.4, 0.36 + 0.03 * i, bright=3000), t, 0.25 * math.sin(i * 1.3))
        if i == len(letters) - 1:
            P("box", glock(hz("F6"), 1.2, 0.6), t, 0.15)
            P("box", glock(hz("C6"), 1.2, 0.4), t + 0.01, -0.15)
    comfy = [(4.5, "C3", .55), (4.75, "A2", .5), (5.0, "C3", .6)]
    for t, nm, v in comfy:
        P("str", pizz(hz(nm), 0.5, v), swing(t), 0.2)
    for s in range(int((tease - 4.5) / S16)):
        P("perc", shaker(0.22 + 0.02 * s), swing(4.5 + s * S16), -0.35)
    P("kick", felt_kick(0.45), 5.0)

    # ---- tease: C9sus4, music-box question, pulse continues into the next page
    P("keys", chord(["C3", "Bb3", "D4", "F4", "G4"], 1.2, 0.55, spread=0.014), tease, 0.0)
    P("str", bowed([hz("C3"), hz("G3"), hz("Bb3"), hz("D4")], D - tease + 0.3, 0.5, cutoff=1400, attack=0.15), tease)
    for t, nm, v in ((tease, "A5", .55), (swing(tease + .125), "C6", .55), (tease + .25, "D6", .62)):
        P("box", musicbox(hz(nm), 1.3, v), t, 0.2)
    for t, nm, v in ((5.5, "C3", .7), (5.75, "C3", .5), (swing(5.875), "G2", .45)):
        P("str", pizz(hz(nm), 0.45, v), t, 0.0)
    P("perc", woodblock(1500, 0.35), curl, 0.3)
    P("box", sum_notes([("D6", 0), ("F6", .05), ("G6", .1), ("C7", .15)], glock, 0.8, 0.2), curl + .06, 0.3)

    # ---- mix
    keys = reverb(hpf(B["keys"], 90), "hall", 0.26)
    strb = reverb(hpf(B["str"], 70), "hall", 0.2)
    perc = reverb(hpf(B["perc"], 200), "room", 0.18)
    box = reverb(hpf(B["box"], 400), "hall", 0.32)
    fx = reverb(B["fx"], "hall", 0.3)
    kck = hpf(B["kick"], 45)
    kck = kck + bpf(kck, 1500, 5000) * 1.5
    mix = keys * 0.95 + strb * 1.15 + perc * 0.8 + box * 0.75 + fx * 0.55 + kck * 0.5
    lo = lpf(mix, 120)
    mix = mix - lo * 0.45
    # whisper space: dip 1.2-5 kHz under each narrated phrase
    env = np.zeros(PAD)
    for a, b in PHRASES:
        env[int((a - .05) * SR):int((b + .1) * SR)] = 1
    k = int(0.06 * SR)
    env = np.convolve(env, np.ones(k) / k, mode="same")[:, None]
    mix = mix - bpf(mix, 1200, 5000) * 0.45 * env
    mix = comp(mix, -16, 2.2, 0.008, 0.12)
    # hard stop at それ (silence until the reversed swell starts), 6 ms edges
    g = np.ones(PAD)
    a, b = int(sore * SR), int((ana - sw_len) * SR)
    g[a:b] = 0
    e = int(0.006 * SR)
    g[a - e:a] = np.linspace(1, 0, e)
    mix = mix * g[:, None]
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    return mix[:N]


def sum_notes(notes, voice, dur, vel):
    n = int((dur + max(o for _, o in notes) + 0.05) * SR)
    out = np.zeros(n)
    for nm, o in notes:
        x = voice(hz(nm), dur, vel)
        i = int(o * SR)
        out[i:i + len(x)] += x[: n - i]
    return out


# ------------------------------------------------------------------ paper foley
def _rng(ev, salt=0):
    return np.random.default_rng(int(abs(ev.get("t", 0)) * 1000) * 7 + salt + int(10 * (ev.get("pitch", 0) or 0)))


def _grains(n, times, rr, lo=1800, hi=9000, amp=(0.3, 1.0)):
    x = np.zeros(n)
    for t0 in times:
        i = int(t0 * SR)
        m = int(rr.uniform(0.0006, 0.0022) * SR)
        if i + m >= n:
            continue
        x[i:i + m] += bpf(rr.standard_normal(m + 96), lo, hi)[48:48 + m] * rr.uniform(*amp)
    return x


def sfx_fold(ev):
    """Pop-up fold snap: crinkle, sharp crease, small body."""
    rr = _rng(ev, 1)
    p = ev.get("pitch", 0) or 0
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    pre = 0.035
    x = _grains(n, rr.uniform(0, pre, 10), rr)
    i0 = int(pre * SR)
    m = n - i0
    tt = t[:m]
    x[i0:] += hpf(rr.standard_normal(m), 1400) * np.exp(-tt / 0.0045) * 1.5
    x[i0:] += np.sin(2 * np.pi * 165 * 2 ** (p / 12) * tt) * np.exp(-tt / 0.03) * 0.6
    x[i0:] += lpf(rr.standard_normal(m), 900) * np.exp(-tt / 0.012) * 0.5
    return x, pre


def sfx_pon(ev):
    """Pop-up 'pon': tuned cork-like pop + paper flap + air puff."""
    f0 = hz(ev.get("note") or "C5")
    rr = _rng(ev, 2)
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.9 * np.exp(-t / 0.012))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.085) * np.minimum(1, t / 0.0015)
    tone += 0.25 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR) * np.exp(-t / 0.035)
    flap = bpf(rr.standard_normal(n), 800, 3600) * np.exp(-t / 0.016) * 0.45
    puff = lpf(rr.standard_normal(n), 260) * np.exp(-t / 0.03) * 0.8
    return np.tanh((tone + flap + puff) * 1.3), 0.0


def sfx_rustle(ev):
    dur = max(0.15, ev.get("dur") or 0.4)
    rr = _rng(ev, 3)
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    rise = bool(ev.get("rise"))
    times, tt = [], 0.0
    while tt < dur:
        dens = (120 + 420 * (tt / dur)) if rise else 300 * math.sin(math.pi * tt / dur) + 40
        tt += rr.exponential(1 / dens)
        times.append(tt)
    x = _grains(n, times, rr, 1500, 8500, (0.15, 0.9))
    x += bpf(rr.standard_normal(n), 2500, 7000) * 0.06
    env = np.sin(np.pi * np.clip(u, 0, 1)) ** 0.6 if not rise else np.clip(u * 1.4, 0, 1) ** 1.2 * np.clip((1 - u) / 0.15, 0, 1)
    return x * env, 0.0


def sfx_page_flip(ev):
    """A page turning: rising swoosh with flutter, ending in a soft slap at ev.t."""
    dur = ev.get("dur") or 0.32
    rr = _rng(ev, 4)
    n = int((dur + 0.3) * SR)
    t = np.arange(n) / SR
    u = np.clip(t / dur, 0, 1)
    pink = signal.lfilter([0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.5221894], rr.standard_normal(n))
    y = np.zeros(n)
    for i in range(0, n, 256):
        fc = 450 + 2600 * u[i] ** 1.5
        y[i:i + 256] = bpf(pink[i:i + 256 + 64], fc * 0.6, fc * 1.7)[: len(y[i:i + 256])]
    rate = 32 - 20 * u
    fl = 1 - 0.55 * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(rate) / SR))
    sw = y * fl * u ** 1.6 * 4 * np.where(t < dur, 1, np.exp(-(t - dur) / 0.03))
    i0 = int(dur * SR)
    m = n - i0
    tt = t[:m]
    slap = lpf(rr.standard_normal(m), 1100) * np.exp(-tt / 0.022) * 0.9 + hpf(rr.standard_normal(m), 2500) * np.exp(-tt / 0.004) * 0.6
    slap += np.sin(2 * np.pi * 105 * tt) * np.exp(-tt / 0.05) * 0.6
    sw[i0:] += slap
    return sw, dur


def sfx_tap(ev):
    """A fingertip stopping a paper card: soft, dry, close."""
    rr = _rng(ev, 5)
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 205 * t) * np.exp(-t / 0.035) * 0.9 + lpf(rr.standard_normal(n), 1600) * np.exp(-t / 0.012) * 0.8
    x += hpf(rr.standard_normal(n), 3000) * np.exp(-t / 0.0025) * 0.35
    x += _grains(n, [0.012, 0.02, 0.031], rr, 2000, 7000, (0.1, 0.25))
    return x, 0.0


def sfx_whirr(ev):
    """The spinning paper mobile: cards slicing air, flutter rate rising, ends dead on the stop."""
    dur = max(0.3, ev.get("dur") or 1.0)
    rr = _rng(ev, 6)
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    pink = signal.lfilter([0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.5221894], rr.standard_normal(n))
    y = np.zeros(n)
    for i in range(0, n, 512):
        fc = 650 + 1500 * u[i] ** 1.4
        y[i:i + 512] = bpf(pink[i:i + 512 + 64], fc * 0.55, fc * 1.8)[: len(y[i:i + 512])]
    rate = 5 + 30 * u ** 1.7
    am = 0.3 + 0.7 * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(rate) / SR)) ** 3
    lev = (0.2 + 0.8 * u ** 1.6) * np.minimum(1, t / 0.25)
    e = int(0.005 * SR)
    lev[-e:] *= np.linspace(1, 0, e)
    x = y * am * lev * 3
    return np.stack([x, np.roll(x, 180)], 1), 0.0


def sfx_zip(ev):
    """Head spinning on its split pin: accelerating ratchet + a small rising whistle."""
    dur = ev.get("dur") or 0.34
    rr = _rng(ev, 7)
    n = int((dur + 0.1) * SR)
    t = np.arange(n) / SR
    times, tt = [], 0.0
    while tt < dur:
        tt += 1 / (18 + 60 * (tt / dur))
        times.append(tt)
    x = _grains(n, times, rr, 2200, 6000, (0.5, 1.0))
    x += tone_sweep(380, 1150, n / SR) * np.sin(np.pi * np.clip(t / dur, 0, 1)) * 0.18
    return x, 0.0


def sfx_tiny_bell(ev):
    f = hz(ev.get("note") or "C7")
    dur = ev.get("dur") or 0.9
    return partials(f, [1, 2.76, 5.4, 8.93], [1, .4, .18, .08], [dur * .55, .3, .12, .06], dur, 1.0), 0.0


def sfx_unwind(ev):
    dur = ev.get("dur") or 0.2
    rr = _rng(ev, 8)
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    nz = rr.standard_normal(n + 64)
    for i in range(0, n, 256):
        fc = 4800 * (1 - 0.7 * t[i] / dur)
        y[i:i + 256] = bpf(nz[i:i + 256 + 64], fc * 0.7, fc * 1.3)[: len(y[i:i + 256])]
    return y * np.abs(np.sin(2 * np.pi * 26 * t)) * np.sin(np.pi * t / dur) * 1.2, 0.0


def sfx_blink(ev):
    rr = _rng(ev, 9)
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    return bpf(rr.standard_normal(n), 2500, 6000) * np.exp(-t / 0.003) + np.sin(2 * np.pi * 1600 * t) * np.exp(-t / 0.008) * 0.3, 0.0


def sfx_click(ev):
    rr = _rng(ev, 10)
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for o, g in ((0, 1), (0.018, 0.7)):
        i = int(o * SR)
        tt = t[: n - i]
        x[i:] += (hpf(rr.standard_normal(n - i), 2000) * np.exp(-tt / 0.002) + 0.5 * np.sin(2 * np.pi * 1300 * tt) * np.exp(-tt / 0.01)) * g
    return x, 0.0


def sfx_stand(ev):
    """A pop-up letter standing up: quick flap, then a soft card 'tock' at ev.t."""
    rr = _rng(ev, 11)
    p = ev.get("pitch", 0) or 0
    pre = 0.07
    n = int((pre + 0.18) * SR)
    t = np.arange(n) / SR
    u = np.clip(t / pre, 0, 1)
    nz = rr.standard_normal(n + 64)
    y = np.zeros(n)
    for i in range(0, n, 128):
        fc = 1400 + 3000 * u[i]
        y[i:i + 128] = bpf(nz[i:i + 128 + 64], fc * 0.6, fc * 1.5)[: len(y[i:i + 128])]
    x = y * u ** 2 * np.where(t < pre, 1, 0) * 0.7
    i0 = int(pre * SR)
    tt = t[: n - i0]
    x[i0:] += lpf(rr.standard_normal(n - i0), 2200) * np.exp(-tt / 0.008) * 0.7 + np.sin(2 * np.pi * 300 * 2 ** (p / 30) * tt) * np.exp(-tt / 0.028) * 0.55
    return x, pre


def sfx_bead(ev):
    p = ev.get("pitch", 0) or 0
    x = woodblock(820 * 2 ** (p / 12), 1.0)
    s = ks_pluck(196 * 2 ** (p / 12), 0.35, 0.35, 0.99)
    out = np.zeros(max(len(x), len(s)))
    out[: len(x)] += x
    out[: len(s)] += s
    return out, 0.0


def sfx_flick(ev):
    rr = _rng(ev, 12)
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    x = _grains(n, [0.0, 0.016], rr, 3000, 10000, (0.7, 1.0)) + bpf(rr.standard_normal(n), 1500, 6000) * np.exp(-t / 0.02) * 0.25
    return x, 0.0


SFX = {"fold": sfx_fold, "pon": sfx_pon, "rustle": sfx_rustle, "page_flip": sfx_page_flip, "tap": sfx_tap, "whirr": sfx_whirr, "zip": sfx_zip,
       "tiny_bell": sfx_tiny_bell, "unwind": sfx_unwind, "blink": sfx_blink, "click": sfx_click, "stand": sfx_stand, "bead": sfx_bead, "flick": sfx_flick}
GAIN = {"fold": .3, "pon": .62, "rustle": .7, "page_flip": .55, "tap": .6, "whirr": .55, "zip": .5, "tiny_bell": .25, "unwind": .4, "blink": .28,
        "click": .3, "stand": .75, "bead": .55, "flick": .3}
MIX = {"music": .42, "sfx": .62, "duck_db": -7}
