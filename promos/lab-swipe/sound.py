# lab-swipe: lo-fi trap / future-bass hybrid at 120 BPM (half-time feel), D minor. Contract: promos/studio/lab.py.
# Bar 1 (0-2 s)  lo-fi: Dm9 electric piano (tape wow), soft 808 + short sub, half-time clap, hats 8ths -> 16ths, vinyl crackle;
#                every swipe plays a pluck (D minor pentatonic) so the swipes ARE the melody.
# Bar 2 (2-3.44) future-bass overload: Bbmaj9 -> Gm9 -> A7sus4 supersaw stabs pumping on 8ths, triplet hat rolls, snare roll, riser.
# 3.4375 freeze: 1/64 stutter + tape stop -> silence (vinyl only), reverse swell into 4.25.
# Bar 3 payoff: Fmaj9 bloom + soft clap; Bbmaj9 on 5.0; A7sus4 "question" at the tease, 808 slide up, reverse swell to 6.0.
import numpy as np
from scipy import signal
from audio import *

BEAT = 0.5


# ------------------------------------------------------------ instruments
def ep_lofi(f, dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    wow = 1 + 0.0028 * np.sin(2 * np.pi * 0.85 * t) + 0.0011 * np.sin(2 * np.pi * 5.3 * t)
    ph = 2 * np.pi * np.cumsum(f * wow) / SR
    idx = 1.25 * np.exp(-t / 0.22) + 0.22
    x = np.sin(ph + idx * np.sin(ph)) * np.exp(-t / 1.9)
    x += 0.10 * np.sin(2 * ph) * np.exp(-t / 0.5)
    x += 0.04 * np.sin(13.8 * ph) * np.exp(-t / 0.02)
    x *= np.minimum(1, t / 0.004) * np.clip((dur - t) / 0.09, 0, 1)
    return x * vel * 0.3


def chord(bus, notes, t, dur, vel=1.0, spread=0.007, cutoff=2400, width=0.6, rev=False):
    for i, nn in enumerate(notes):
        x = lpf(ep_lofi(hz(nn), dur, vel), cutoff)
        if rev:
            x = x[::-1]
        put(bus, pan2(x, (i / max(1, len(notes) - 1) - .5) * width), t + (0 if rev else i * spread))


def k808(vel=1.0, f=52.0, dur=0.42):
    n = int(dur * SR)
    t = np.arange(n) / SR
    fr = f * (1 + 2.4 * np.exp(-t / 0.016))
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.2)
    x = sat(x * 1.3, 1.8) + hpf(noise(n), 3000) * np.exp(-t / 0.003) * 0.18
    return lpf(x, 1400) * vel


def sub(f, dur, vel=1.0, glide_to=None, glide_at=0.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    fr = np.full(n, f)
    if glide_to:
        g = np.clip((t - glide_at) / max(1e-3, dur - glide_at), 0, 1) ** 1.6
        fr = f * (glide_to / f) ** g
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR)
    x = sat(x * 1.4, 1.6) * adsr(n, 0.006, 0.1, 0.8, 0.05, dur - 0.05)
    return lpf(x, 600) * vel * 0.55


def pluck_lofi(f, vel=1.0):
    n = int(0.7 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.2) + 0.22 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.05) + 0.1 * np.sin(6 * np.pi * f * t) * np.exp(-t / 0.025)
    x += bpf(noise(n), f * 2, f * 4) * np.exp(-t / 0.004) * 0.25
    x *= np.minimum(1, t / 0.0015)
    return lpf(x, 2300) * vel * 0.6


def lpf_tv(x, fc):
    """time-varying 2-pole lowpass (block-wise with carried state)."""
    y = np.zeros_like(x)
    blk = 256
    zi = None
    for i in range(0, len(x), blk):
        sos = signal.butter(2, float(np.clip(fc[min(i, len(fc) - 1)], 60, SR / 2 - 500)), "lowpass", fs=SR, output="sos")
        if zi is None:
            zi = np.zeros((sos.shape[0], 2))
        y[i:i + blk], zi = signal.sosfilt(sos, x[i:i + blk], zi=zi)
    return y


def supersaw(notes, dur, fc, pump=None, vel=1.0):
    n = int(dur * SR)
    L, R = np.zeros(n), np.zeros(n)
    for f in (hz(nn) for nn in notes):
        for k, c in enumerate((-19, -11, -5, 0, 6, 12, 20)):
            v = osc_saw(f * 2 ** (c / 1200), n, phase=(k * 0.137) % 1)
            p = (k - 3) / 3.2
            L += v * np.cos((p + 1) * np.pi / 4)
            R += v * np.sin((p + 1) * np.pi / 4)
    fit = lambda a: np.resize(np.asarray(a, float), n) if np.ndim(a) else np.full(n, float(a))
    fc = fit(fc)
    L, R = lpf_tv(L, fc), lpf_tv(R, fc)
    e = adsr(n, 0.004, 0.2, 0.85, 0.04, dur - 0.04)
    if pump is not None:
        e = e * fit(pump)
    st = np.stack([L * e, R * e], 1) / (len(notes) * 7) * vel * 1.4
    return st


def crackle(n, seed=7):
    r = np.random.default_rng(seed)
    x = np.zeros(n)
    k = r.poisson(26 * n / SR)
    pos = r.integers(0, n, k)
    x[pos] = (r.random(k) ** 3) * np.sign(r.standard_normal(k))
    x = bpf(x, 2500, 9000) * 1.1
    hiss = lpf(hpf(r.standard_normal(n), 3000), 9000) * 0.006
    rumble = lpf(r.standard_normal(n), 120) * 0.01
    return x + hiss + rumble


def music(m, events):
    D, bpm = m["D"], m["bpm"]
    N = int(D * SR)
    cues = m["cues"]
    cue = lambda name, d: next((c["t"] for c in cues if c["name"] == name), d)
    TX, TF, TP, TT = cue("drop", 2.0), cue("freeze", 3.4375), cue("payoff", 4.25), cue("tease", 5.125)
    Lb = N + 2 * SR
    drums, bass, keys, lead, fx = (np.zeros((Lb, 2)) for _ in range(5))

    DM9 = ['D3', 'F3', 'A3', 'C4', 'E4']
    BB9 = ['Bb2', 'D3', 'F3', 'A3', 'C4']
    GM9 = ['G2', 'Bb2', 'D3', 'F3', 'A3']
    A7S = ['A2', 'D3', 'E3', 'G3']
    FM9 = ['F2', 'C3', 'E3', 'G3', 'A3']
    BBM = ['Bb2', 'F3', 'A3', 'C4', 'D4']

    # ---------------- bar 1: lo-fi hook
    chord(keys, DM9, 0.0, 1.0, .8, cutoff=2300)
    chord(keys, DM9, 1.0, 1.0, 0.75, cutoff=2000)
    for t, v in ((0.0, .8), (0.75, .7), (1.5, .85), (1.75, .5)):
        put(drums, pan2(k808(v), 0), t)
    for t, d in ((0.0, .38), (0.75, .2), (1.5, .3)):
        put(bass, pan2(sub(hz('D2'), d, .65), 0), t)
    put(drums, pan2(lpf(clap(.8), 7000), 0), 1.0)
    for k in range(4):                                   # 8ths, then 16ths through 多すぎて
        t = k * BEAT / 2
        if t < 0.5:
            put(drums, pan2(hat(.35), .25), t)
    t = 0.5
    while t < TX - 1e-6:
        st = BEAT / 2 if t < 1.375 - 1e-6 else BEAT / 4
        acc = 1.0 if abs((t / BEAT) - round(t / BEAT)) < 1e-6 else .65
        put(drums, pan2(hat(.55 * acc), .25), t)
        t += st
    put(drums, pan2(hat(.45, open_=True), .3), 1.875)
    for c in (c for c in cues if c["name"] == "pluck"):
        f = hz(c["note"])
        x = pluck_lofi(f, 1.0 if c["t"] < TX else 1.2)
        put(lead, pan2(x, c.get("pan", 0)), c["t"])

    # ---------------- bar 2: future-bass overload
    n2 = int((TF - TX + .3) * SR)
    tt = np.arange(n2) / SR + TX
    pump = 1 - 0.72 * np.exp(-((tt - TX) % (BEAT / 2)) / 0.055)
    fc = np.where(tt < 2.74, 1500, 1500 + (6800 - 1500) * np.clip((tt - 2.74) / (TF - 2.74), 0, 1) ** 1.4)
    i3, i325 = int((3.0 - TX) * SR), int((3.25 - TX) * SR)
    put(keys, supersaw(BB9 + ['D4'], 3.0 - TX, fc[:i3], pump[:i3], 1.6), TX)
    put(keys, supersaw(GM9 + ['D4'], .25, fc[i3:i325], pump[i3:i325], 1.6), 3.0)
    put(keys, supersaw(A7S + ['C#4', 'E4'], TF - 3.25 + .2, fc[i325:], pump[i325:], 1.7), 3.25)
    for t, v in ((TX, 1.15), (2.75, .8), (3.25, .85), (3.375, .7)):
        put(drums, pan2(k808(v), 0), t)
    for t, f, d in ((TX, 'Bb1', .62), (2.75, 'Bb1', .2), (3.0, 'G1', .24), (3.25, 'A1', .3)):
        put(bass, pan2(sub(hz(f), d, 1.0), 0), t)
    put(drums, pan2(clap(1.0), 0), 3.0)
    crash = hpf(noise(int(1.0 * SR)), 5000) * np.exp(-np.arange(int(1.0 * SR)) / SR / 0.35) * 0.25
    put(fx, np.stack([crash, np.roll(crash, 300)], 1), TX)
    t, k = TX, 0
    while t < TF - 1e-6:                                  # 16ths -> 16th triplets -> 32nd triplets -> 64ths
        st = BEAT / 4 if t < 2.5 - 1e-6 else BEAT / 6 if t < 3.0 - 1e-6 else BEAT / 12 if t < 3.25 - 1e-6 else BEAT / 16
        u = (t - TX) / (TF - TX)
        h = hpf(hat(.45 + .4 * u), 6500 + 3500 * u)
        put(drums, pan2(h, .35 * np.sin(k * 1.7)), t)
        t += st
        k += 1
    t = 3.25
    while t < TF - 1e-6:                                  # snare roll crescendo
        put(drums, pan2(snare(.25 + .5 * (t - 3.25) / (TF - 3.25)), 0), t)
        t += BEAT / 8
    put(fx, riser(TF - 2.75, .7), 2.75)

    # ---------------- freeze: stutter + tape stop -> silence
    pre = drums + bass + keys * .8 + lead + fx * .7
    out = np.zeros((Lb, 2))
    iF = int(TF * SR)
    out[:iF] = pre[:iF]
    sl = int(BEAT / 16 * SR)
    piece = pre[iF - sl:iF]
    for k in range(4):
        put(out, piece * (0.9 ** k), TF + k * sl / SR)
    t0 = TF + 4 * sl / SR
    Ts = 0.3
    ns = int(Ts * SR)
    tau = np.arange(ns) / SR
    pos = (tau - tau ** 2 / (2 * Ts)) * SR + iF
    for ch in range(2):
        out[int(t0 * SR):int(t0 * SR) + ns, ch] += np.interp(pos, np.arange(Lb), pre[:, ch]) * (1 - tau / Ts) ** .6
    i_end = int(t0 * SR) + ns
    out[i_end:] = 0

    # ---------------- payoff + tease
    pay = np.zeros((Lb, 2))
    chord(pay, FM9, TP - .5, .5, .5, cutoff=1800, rev=True)        # inhale into the bloom
    chord(pay, FM9, TP, .78, 1.0, cutoff=2200, spread=.012)
    put(pay, pad([hz(x) for x in FM9], .9, cutoff=1500, vel=.55), TP)
    put(pay, pan2(sub(hz('F1'), .55, .8), 0), TP)
    put(pay, pan2(k808(.75), 0), TP)
    put(pay, reverb(pan2(clap(.55), 0), "room", .35), TP)
    for t in (4.5, 4.75):
        put(pay, pan2(hat(.3), .25), t)
    put(pay, pan2(k808(.4), 0), 4.75)
    chord(pay, BBM, 5.0, .26, .8, cutoff=2400)
    put(pay, pan2(clap(.8), 0), 5.0)
    put(pay, pan2(k808(.8), 0), 5.0)
    put(pay, pan2(sub(hz('Bb1'), .24, .8), 0), 5.0)
    chord(pay, A7S + ['C4'], 5.25, .62, .9, cutoff=2800)
    put(pay, pan2(sub(hz('A1'), .62, .9, glide_to=hz('D2'), glide_at=.25), 0), 5.25)
    for t, v in ((5.25, .9), (5.625, .6)):
        put(pay, pan2(k808(v), 0), t)
    t, k = 5.25, 0
    while t < 5.875 - 1e-6:
        st = BEAT / 4 if t < 5.75 - 1e-6 else BEAT / 12
        put(pay, pan2(hat(.4 if k % 2 == 0 else .28), .3 * np.sin(k)), t)
        t += st
        k += 1
    iC = int(5.875 * SR)
    fade = int(0.012 * SR)
    pay[iC:iC + fade] *= np.linspace(1, 0, fade)[:, None]
    pay[iC + fade:] = 0
    # reverse swell to 6.0 (A7sus4 + air), peaks on the last frame
    rs = np.zeros((int(.8 * SR), 2))
    chord(rs, A7S + ['C4'], 0, .8, .9, cutoff=3000)
    air = hpf(noise(len(rs)), 4000) * np.exp(-np.arange(len(rs)) / SR / .25) * .35
    rs += np.stack([air, np.roll(air, 200)], 1)
    rs = reverb(rs, "hall", .3)[:len(rs)][::-1]
    put(pay, rs, D - .8)
    out += pay

    # vinyl crackle everywhere (quieter in the freeze hole)
    cr = crackle(Lb)
    g = np.ones(Lb)
    g[int(TF * SR):int(TP * SR)] = 0.8
    out += np.stack([cr * g, np.roll(cr, 37) * g], 1) * 0.06
    out = hpf(out, 32)
    out = comp(out, -16, 2.2, 0.006, 0.12)
    out = np.tanh(out * 1.05) / np.tanh(1.05)
    return out[:N]


# ------------------------------------------------------------ SFX recipes (new names used by the film)
def _flick(ev):
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    x = hpf(noise(n), 2500) * np.exp(-t / 0.01) * 0.7 + bpf(noise(n), 500, 1600) * np.exp(-t / 0.025) * 0.6
    x += 0.35 * np.sin(2 * np.pi * 1700 * t) * np.exp(-t / 0.005)
    return x, 0.0


def _zoom_drop(ev):
    pre = 0.14
    n = int(1.3 * SR)
    t = np.arange(n) / SR
    f = 34 + 95 * np.exp(-t / 0.07)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.55)
    air = sfx_whoosh(0.7, -5)
    air = np.concatenate([air, np.zeros(n - len(air))])
    burst = lpf(noise(n), 2600) * np.exp(-t / 0.04) * 0.55
    x = sat(boom * 0.9 + burst, 1.6) + air * 0.55
    pn = int(pre * SR)
    p = hpf(noise(pn), 3000) * np.linspace(0, 1, pn) ** 3 * 0.5
    return np.concatenate([p, x]), pre


def _riffle(ev):
    dur = ev.get("dur") or 0.5
    n = int(dur * SR)
    out = np.zeros((n + SR // 10, 2))
    r = np.random.default_rng(11)
    tt = 0.0
    while tt < dur:
        m = int(0.012 * SR)
        tk = np.arange(m) / SR
        c = bpf(noise(m), 1800, 7500) * np.exp(-tk / 0.0028) * (1 - tt / dur) ** 1.4
        put(out, pan2(c, r.uniform(-.8, .8)), tt)
        tt += 0.009 + 0.032 * (tt / dur) ** 1.2
    return out, 0.0


def _notif(ev):
    f = hz(ev.get("note", "D6"))
    n = int(0.4 * SR)
    t = np.arange(n) / SR
    a = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.09)
    t2 = np.clip(t - 0.05, 0, None)
    b = np.sin(2 * np.pi * f * 1.5 * t2) * np.exp(-t2 / 0.12) * (t >= 0.05)
    x = (a + 0.65 * b) * np.minimum(1, t / 0.002) + 0.18 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.015)
    return x * 0.6, 0.0


def _tap(ev):
    n = int(0.14 * SR)
    t = np.arange(n) / SR
    f = 560 * 2 ** ((ev.get("pitch", 0) or 0) / 24) * (1 + 0.5 * np.exp(-t / 0.006))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.035) + hpf(noise(n), 3000) * np.exp(-t / 0.002) * 0.35
    return x * 0.8, 0.0


def _glitch(ev):
    d = ev.get("dur") or 0.06
    n = int(d * SR)
    t = np.arange(n) / SR
    sq = np.sign(np.sin(2 * np.pi * (240 + 1100 * (t / d)) * t)) * 0.4
    nz = np.repeat(noise(n // 24 + 1), 24)[:n]
    x = (sq + nz * 0.6) * np.where((t * 70) % 1 < .6, 1, .15)
    x = bpf(x, 300, 6500) * np.clip((d - t) / 0.004, 0, 1)
    return x * 0.8, 0.0


def _freeze_hit(ev):
    n = int(0.7 * SR)
    t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * np.cumsum(58 + 80 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.18)
    crunch = np.zeros(n)
    for k in range(6):
        o, m = int(k * 0.026 * SR), int(0.016 * SR)
        crunch[o:o + m] += np.repeat(noise(m // 18 + 1), 18)[:m] * np.exp(-np.arange(m) / SR / 0.01) * (0.82 ** k)
    crunch = bpf(crunch, 400, 7500)
    ping = sfx_noise_tone(2400, 0.07, (2000, 8000), 0.014)
    ping = np.concatenate([ping, np.zeros(n - len(ping))])
    return sat(thump * 0.95 + crunch * 0.6, 1.3) + ping * 0.35, 0.0


def _bloom(ev):
    pre = 0.25
    pn = int(pre * SR)
    tp = np.arange(pn) / SR
    sw = bpf(noise(pn), 700, 4500) * (tp / pre) ** 2.2 * 0.35
    n = int(1.1 * SR)
    t = np.arange(n) / SR
    pop = np.sin(2 * np.pi * np.cumsum(hz('F4') * (1 + 0.5 * np.exp(-t / 0.012))) / SR) * np.exp(-t / 0.09) * 0.5
    body = sum(a * np.sin(2 * np.pi * hz(nn) * t) for nn, a in (('F3', .4), ('C4', .3), ('A4', .22))) * np.exp(-t / 0.55) * np.minimum(1, t / 0.01) * 0.5
    return np.concatenate([sw, pop + body]), pre


def _chime(ev):
    a = glock(hz('A5'), 1.2, 0.8)
    b = glock(hz('D6'), 1.4, 0.95)
    return mixlen(a, np.concatenate([np.zeros(int(0.09 * SR)), b])) * 0.9, 0.0


def _blip(ev):
    f = hz(ev.get("note", "D6"))
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * (1 + 0.12 * np.exp(-t / 0.01)) * t) * np.exp(-t / 0.035) * np.minimum(1, t / 0.002)
    return x * 0.5, 0.0


SFX = {"flick": _flick, "zoom_drop": _zoom_drop, "riffle": _riffle, "notif": _notif, "tap": _tap, "glitch": _glitch,
       "freeze_hit": _freeze_hit, "bloom": _bloom, "chime": _chime, "blip": _blip}
GAIN = {"flick": .2, "zoom_drop": .8, "riffle": .3, "notif": .3, "tap": .34, "glitch": .3, "freeze_hit": .75, "bloom": .5,
        "chime": .42, "blip": .22, "swish": .17, "ratchet": .07, "tuned_pop": .25, "heartbeat": .5, "shimmer": .3}
MIX = {"music": .42, "sfx": .55, "duck_db": -9}
