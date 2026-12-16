# lab-iso: bright future-bass / synth-pop, G major, 120 BPM, 3 bars (6.0 s). Contract: promos/studio/lab.py.
# Bar 1 (0-2)     Cmaj9 -> D6/9: soft pumping supersaw pad, 16th pluck arp, light four-on-floor, claps on 2 & 4, shaker.
#                 The crowd waves are ascending bubble pops (SFX), tuned to the key so they sit in the music.
# Bar 2 (2-3.44)  Bm7 -> Em9: 8th supersaw stabs pumping, 16th hats, snare roll 16ths -> 32nds, riser; at 3.4375 tape-stop + filter down.
# Freeze         near silence (air + one glassy note), reverse Gmaj9 swell into 4.25.
# Bar 3 (4.25-)  DROP Gmaj9: kick + clap + sub, chord chop on every rising letter block (x x x . x x x . x x x .), sidechain pump,
#                then D9sus4 "question" chord with a reverse cymbal into the hard cut at 6.0.
import numpy as np
from scipy import signal
from audio import *

BEAT = 0.5
R = np.random.default_rng(4242)


# ------------------------------------------------------------ instruments
def supersaw(freqs, dur, cutoff=3000, vel=1.0, spread=0.85, att=0.01, rel=0.08):
    n = int(dur * SR)
    L, Rr = np.zeros(n), np.zeros(n)
    det = (-26, -15, -6, 0, 7, 16, 25)
    for f in freqs:
        for k, c in enumerate(det):
            v = osc_saw(f * 2 ** (c / 1200), n, phase=R.random())
            p = (k / (len(det) - 1) - 0.5) * 2 * spread
            L += v * np.cos((p + 1) * np.pi / 4)
            Rr += v * np.sin((p + 1) * np.pi / 4)
    e = adsr(n, att, 0.15, 0.85, rel, max(0.0, dur - rel))
    x = np.stack([lpf(L, cutoff, 2), lpf(Rr, cutoff, 2)], 1) * e[:, None]
    return x / (len(freqs) * len(det)) * vel * 2.2


def chop(freqs, vel=1.0, cutoff=3800, dur=0.13, dec=0.075):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = supersaw(freqs, dur, cutoff, vel, att=0.002, rel=0.03)
    e = np.exp(-t / dec)
    return x * e[:, None]


def pump(n, triggers, depth=0.65, rel=0.16):
    """Sidechain gain curve: dips at each trigger time, recovers with `rel`."""
    t = np.arange(n) / SR
    g = np.ones(n)
    for tk in triggers:
        i = int(tk * SR)
        if i >= n:
            continue
        u = t[i:] - tk
        dip = depth * np.where(u < 0.006, u / 0.006, np.exp(-(u - 0.006) / rel))
        g[i:] = np.minimum(g[i:], 1 - dip)
    return g


def pluck2(f, vel=1.0, bright=2600):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    x = osc_saw(f, n) * 0.5 + osc_saw(f * 1.006, n, 0.3) * 0.5
    x = lpf(x, bright, 2) * np.exp(-t / 0.07)
    x += 0.4 * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.12)
    return x * vel * 0.4


def kick2(vel=1.0):
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    f = 50 + 120 * np.exp(-t / 0.03) + 25 * np.exp(-t / 0.1)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.24)
    click = hpf(noise(n), 3000) * np.exp(-t / 0.003) * 0.3
    return sat((body + click) * vel, 1.6)


def sub2(f, dur, vel=1.0):
    n = int(dur * SR)
    x = osc_sine(f, n) + 0.32 * osc_sine(2 * f, n) + 0.1 * osc_sine(3 * f, n)
    return sat(x * adsr(n, 0.006, 0.08, 0.85, 0.05, dur - 0.05) * vel, 1.5) * 0.55


def tapestop(x, dur=0.24):
    """Slow a stereo buffer to a halt over `dur` (read speed 1 -> 0) with a closing lowpass."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    sp = (1 - t / dur) ** 1.6
    pos = np.cumsum(sp)
    pos = np.clip(pos, 0, len(x) - 2)
    i0 = pos.astype(int)
    fr = pos - i0
    y = x[i0] * (1 - fr)[:, None] + x[i0 + 1] * fr[:, None]
    out = np.zeros_like(y)
    blk = 256
    for k in range(0, n, blk):
        fc = 200 + 6000 * (1 - k / n) ** 2
        sos = signal.butter(2, fc, "lowpass", fs=SR, output="sos")
        out[k:k + blk] = signal.sosfilt(sos, y[k:k + blk], axis=0)
    return out * np.linspace(1, 0.6, n)[:, None]


def rev_cymbal(dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = hpf(noise(n), 4500, 2) * np.exp(-t / (dur * 0.45))
    x += bpf(noise(n), 2500, 9000) * np.exp(-t / (dur * 0.25)) * 0.4
    x = x[::-1]
    return np.stack([x, np.roll(x, 90)], 1) * vel * 0.5


N_ = lambda names: [hz(n) for n in names]
CH = {
    "Cmaj9": N_(["C3", "G3", "B3", "D4", "E4"]),
    "D69": N_(["D3", "A3", "B3", "E4", "F#4"]),
    "Bm7": N_(["B2", "F#3", "A3", "D4", "F#4"]),
    "Em9": N_(["E3", "B3", "D4", "F#4", "G4"]),
    "Gmaj9": N_(["G3", "B3", "D4", "F#4", "A4"]),
    "Gmaj9hi": N_(["B3", "D4", "F#4", "A4", "D5"]),
    "Cmaj7hi": N_(["E4", "G4", "B4", "C5"]),
    "D6hi": N_(["F#4", "A4", "B4", "D5"]),
    "D9sus": N_(["D3", "G3", "C4", "E4", "A4"]),
}


def music(m, events):
    D = m["D"]
    N = int(D * SR)
    out = np.zeros((N + 2 * SR, 2))
    cues = m["cues"]
    FRZ = next(c["t"] for c in cues if c["name"] == "freeze")
    DROP = next(c["t"] for c in cues if c["name"] == "drop")
    TEASE = next(c["t"] for c in cues if c["name"] == "tease")
    blocks = [c for c in cues if c["name"] == "block"]

    # ======================= PRE-FREEZE BUS (bars 1-2), tape-stopped at FRZ
    pre = np.zeros((N + 2 * SR, 2))
    # pad bar 1, stabs bar 2 (pumped)
    pad1 = np.zeros_like(pre)
    put(pad1, supersaw(CH["Cmaj9"], 1.02, 1500, 1.1, att=0.08), 0.0)
    put(pad1, supersaw(CH["D69"], 1.02, 1700, 1.2, att=0.03), 1.0)
    for k in range(8):   # bar 2: 8th stabs, opening filter
        t0 = 2.0 + k * BEAT / 2
        if t0 >= FRZ:
            break
        name = "Bm7" if t0 < 3.0 else "Em9"
        put(pad1, chop(CH[name], 1.5 + 0.08 * k, 1800 + 300 * k, 0.25, 0.12), t0)
    put(pad1, supersaw(CH["Bm7"], 1.0, 1400, 0.7, att=0.05), 2.0)     # sustained bed under the stabs
    put(pad1, supersaw(CH["Em9"], FRZ - 3.0 + 0.1, 2400, 0.8, att=0.03), 3.0)
    kicks1 = [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.25]
    pad1[: len(pad1)] *= pump(len(pad1), kicks1 + [k + 0.25 for k in (0.0, 0.5, 1.0, 1.5)], 0.55, 0.14)[:, None]
    pre += pad1
    # pluck arp 16ths (soft, under the whisper)
    arp = {"Cmaj9": ["G4", "B4", "D5", "E5", "D5", "B4", "G4", "B4"], "D69": ["A4", "B4", "E5", "F#5", "E5", "B4", "A4", "D5"],
           "Bm7": ["F#4", "A4", "D5", "F#5", "D5", "A4", "B4", "D5"], "Em9": ["G4", "B4", "D5", "F#5", "G5", "F#5", "D5", "B4"]}
    for k in range(int(FRZ / (BEAT / 4))):
        t0 = k * BEAT / 4
        name = "Cmaj9" if t0 < 1 else "D69" if t0 < 2 else "Bm7" if t0 < 3 else "Em9"
        note = arp[name][k % 8]
        v = 0.8 + 0.2 * (k % 4 == 0) + 0.3 * min(1, max(0, (t0 - 2.0) / 1.4))
        put(pre, pan2(pluck2(hz(note), v, 2200 + 1200 * min(1, t0 / 3)), 0.35 * np.sin(k * 0.9)), t0)
    # drums
    for t0 in kicks1:
        put(pre, pan2(kick2(0.5 if t0 < 2 else 0.62), 0), t0)
    for t0 in (0.5, 1.5, 2.5):
        put(pre, pan2(clap(0.85), 0.05), t0)
    for k in range(int(2.0 / (BEAT / 2))):          # bar 1 offbeat hats + shaker 16ths
        put(pre, pan2(hat(0.5 if k % 2 else 0.22), 0.2), k * BEAT / 2 + (BEAT / 4 if False else 0))
    for k in range(int(2.0 / (BEAT / 4))):
        put(pre, pan2(shaker(0.5 + 0.3 * (k % 2)), -0.25), k * BEAT / 4)
    for k in range(int((FRZ - 2.0) / (BEAT / 4))):   # bar 2 16th hats
        put(pre, pan2(hat(0.35 + 0.25 * (k % 2), open_=(k % 4 == 2)), 0.25), 2.0 + k * BEAT / 4)
    # snare roll: 16ths from 2.75, 32nds from 3.0, rising
    rolls = [2.75 + k * BEAT / 4 for k in range(2)] + [3.0 + k * BEAT / 8 for k in range(7)]
    for i, t0 in enumerate(rolls):
        put(pre, pan2(snare(0.5 + 0.09 * i), 0), t0)
    # sub bass
    for f, a, b in ((hz("C2"), 0.0, 1.0), (hz("D2"), 1.0, 2.0), (hz("B1"), 2.0, 3.0), (hz("E2"), 3.0, FRZ + 0.2)):
        for k in range(int((b - a) / (BEAT / 2)) + 1):
            t0 = a + k * BEAT / 2
            if t0 >= b - 1e-6:
                break
            put(pre, pan2(sub2(f, BEAT / 2 * 0.9, 0.45 if k % 2 == 0 else 0.32), 0), t0)
    # riser into the stop
    rz = riser(FRZ - 2.0, 0.95)
    put(pre, rz, 2.0)
    i0 = int(FRZ * SR)
    out[:i0] += pre[:i0]
    out[i0:i0 + int(0.24 * SR)] += tapestop(pre[i0:i0 + int(0.6 * SR)], 0.24)

    # ======================= FREEZE: air + glassy note + reverse swell into the drop
    fz = int(FRZ * SR)
    nA = int((DROP - FRZ) * SR)
    t = np.arange(nA) / SR
    air = lpf(noise(nA), 2500) * 0.012 * np.minimum(1, t / 0.2)
    out[fz:fz + nA] += np.stack([air, np.roll(air, 300)], 1)
    glass = partials(hz("F#6"), [1, 2.0, 3.01], [1, .3, .12], [1.4, .6, .3], 1.0, 0.25) + partials(hz("B5"), [1, 2.0], [1, .2], [1.6, .5], 1.0, 0.18)
    put(out, pan2(glass, 0.2), FRZ + 0.32)
    sw_d = 0.6
    swell = supersaw(CH["Gmaj9"], sw_d, 2600, 0.9)[::-1] * (np.linspace(0, 1, int(sw_d * SR)) ** 2.2)[:, None]
    put(out, swell, DROP - sw_d)
    put(out, rev_cymbal(0.55, 0.8), DROP - 0.55)

    # ======================= DROP (bar 3)
    drop = np.zeros_like(out)
    end_drop = TEASE
    put(drop, supersaw(CH["Gmaj9"], end_drop - DROP + 0.05, 5200, 1.9), DROP)
    put(drop, supersaw(CH["D9sus"], D - TEASE + 0.3, 4200, 1.7, att=0.02), TEASE)
    # chops on the rising blocks (ascending inversions)
    chops = [CH["Gmaj9"], CH["Gmaj9hi"], CH["Gmaj9hi"], CH["Gmaj9hi"], CH["Cmaj7hi"], CH["Cmaj7hi"], CH["D6hi"], CH["D6hi"], CH["D6hi"], CH["D6hi"]]
    for i, c in enumerate(blocks):
        if i >= len(chops):
            break
        f = [x * (2 if i in (3, 9) else 1) for x in chops[i]]
        put(drop, chop(f, 1.7, 5200), c["t"])
    kicks3 = [DROP, 4.75, 5.0, 5.5]
    drop *= pump(len(drop), kicks3 + [4.5, 5.25, 5.75], 0.6, 0.13)[:, None]
    out += drop
    for t0 in kicks3:
        put(out, pan2(kick2(0.75), 0), t0)
    put(out, pan2(clap(1.0), 0), DROP)
    put(out, pan2(clap(1.1), 0), 5.0)
    put(out, pan2(clap(0.9), 0), 5.5)
    for k in range(int((D - DROP) / (BEAT / 4))):
        t0 = DROP + k * BEAT / 4
        put(out, pan2(hat(0.3 + 0.25 * (k % 2)), 0.25 if k % 2 else -0.2), t0 + (0.012 if k % 2 else 0))
    put(out, pan2(sub2(hz("G1"), TEASE - DROP, 0.55), 0), DROP)
    put(out, pan2(sub2(hz("D2"), D - TEASE, 0.5), 0), TEASE)
    # glock sparkle line over the drop + the question at the end
    for t0, nn in ((DROP, "D6"), (4.5, "B5"), (4.75, "F#6"), (5.0, "A6")):
        put(out, pan2(glock(hz(nn), 0.8, 0.7), 0.3), t0)
    put(out, rev_cymbal(D - 5.25, 1.0), 5.25)
    put(out, riser(D - 5.3, 0.35), 5.3)
    out = np.stack([hpf(out[:, c], 35) for c in range(2)], 1)
    lows = np.stack([lpf(out[:, c], 100) for c in range(2)], 1)
    out = out - 0.5 * lows                    # phone speakers: keep the sub controlled (about -6 dB below 100 Hz)
    out = comp(out, -14, 2.5, 0.004, 0.12, 2)
    return out[:N]


# ------------------------------------------------------------ SFX recipes
def sfx_bub(ev):
    f = hz(ev.get("note") or "G5")
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    fr = f * (0.72 + 0.28 * (1 - np.exp(-t / 0.01)))
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.minimum(1, t / 0.0015) * np.exp(-t / 0.055)
    x += 0.25 * np.sin(2 * np.pi * np.cumsum(fr * 2) / SR) * np.exp(-t / 0.025)
    x += hpf(noise(n), 3000) * np.exp(-t / 0.0012) * 0.25
    return np.tanh(x * 1.3) * 0.9


def sfx_app_ping(ev):
    a = partials(hz("E6"), [1, 2.0, 3.0], [1, .35, .12], [0.5, .25, .1], 0.8, 0.7)
    b = partials(hz("B6"), [1, 2.0], [1, .25], [0.45, .2], 0.8, 0.6)
    x = mixlen(a, np.concatenate([np.zeros(int(0.06 * SR)), b]))
    st = delay(x, 0.125, 0.3, 0.25)
    return st


def sfx_spin_up(ev):
    n = int(0.3 * SR)
    x = np.zeros(n)
    tt, k = 0.0, 0
    while tt < 0.26:
        i = int(tt * SR)
        m = int(0.006 * SR)
        x[i:i + m] += bpf(noise(m), 2500 + 120 * k, 4500 + 150 * k) * np.exp(-np.arange(m) / SR / 0.0015)
        tt += 0.045 * (0.86 ** k)
        k += 1
    x += sfx_whoosh(0.3, 6) * 0.25
    return x


def sfx_sel(ev):
    p = ev.get("pitch", 0)
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    knock = bpf(noise(n), 1800, 4200) * np.exp(-t / 0.004)
    f = 1050 * 2 ** (p / 12)
    blip = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.03) * 0.7 + np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.012) * 0.2
    return (knock * 0.8 + blip) * 0.9


def sfx_freeze_hit(ev):
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for off, g in ((0, 1.0), (0.045, 0.7)):     # shutter
        i = int(off * SR)
        m = int(0.02 * SR)
        x[i:i + m] += hpf(noise(m), 2500) * np.exp(-np.arange(m) / SR / 0.003) * g
    ting = partials(hz("E6"), [1, 2.0, 2.76, 5.4], [1, .4, .3, .1], [1.2, .5, .3, .1], 1.6, 0.9)
    x += ting * 0.8
    f = 95 * np.exp(-t / 0.25) + 32
    x += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.35) * 0.9
    x += lpf(noise(n), 900) * np.exp(-t / 0.05) * 0.5
    return sat(x, 1.2)


def sfx_af_lock(ev):
    n = int(0.2 * SR)
    x = np.zeros(n)
    for off in (0.0, 0.075):
        i = int(off * SR)
        m = int(0.045 * SR)
        tt = np.arange(m) / SR
        x[i:i + m] += np.sin(2 * np.pi * 2350 * tt) * np.minimum(1, tt / 0.003) * np.minimum(1, (0.045 - tt) / 0.006) * 0.5
    return x


def sfx_glance(ev):
    p = ev.get("pitch", 0)
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    f = 700 * 2 ** (p / 12) * (1 + 0.5 * (1 - np.exp(-t / 0.015)))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.004) * np.exp(-t / 0.03) * 0.6


def sfx_bloom(ev):
    n = int(1.5 * SR)
    t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * np.cumsum(60 + 70 * np.exp(-t / 0.04)) / SR) * np.exp(-t / 0.25)
    notes = [hz(x) for x in ("D6", "G6", "B6", "F#7")]
    L, Rr = np.zeros(n), np.zeros(n)
    for k, f in enumerate(notes):
        v = np.sin(2 * np.pi * f * t + k) * np.exp(-t / 0.7) * np.minimum(1, t / 0.01)
        (L if k % 2 else Rr)[:] += v
        (Rr if k % 2 else L)[:] += v * 0.4
    air = hpf(noise(n), 6000) * np.exp(-t / 0.3) * 0.25
    st = np.stack([L, Rr], 1) / len(notes) * 0.5 + np.stack([thump, thump], 1) * 0.8 + np.stack([air, np.roll(air, 200)], 1)
    return st


def sfx_block(ev):
    p = ev.get("pitch", 0)
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    knock = bpf(noise(n), 500, 1800) * np.exp(-t / 0.012)
    f = (150 + 6 * p) * (1 + 0.6 * np.exp(-t / 0.015))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.07)
    click = hpf(noise(n), 4000) * np.exp(-t / 0.0015) * 0.4
    return (knock * 0.7 + body * 0.8 + click) * 0.9


def sfx_trapdoor(ev):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for off, g in ((0.0, 0.6), (0.17, 1.0)):
        i = int(off * SR)
        m = n - i
        tt = np.arange(m) / SR
        x[i:] += (bpf(noise(m), 400, 2200) * np.exp(-tt / 0.018) + np.sin(2 * np.pi * 180 * tt) * np.exp(-tt / 0.05) * 0.6) * g
    cre = lpf(osc_saw(np.interp(t, [0, 0.17], [260, 420]), n), 1800) * np.where(t < 0.17, np.sin(np.pi * t / 0.17), 0) * 0.15
    return x + cre


def sfx_boing(ev):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    f = 180 + 320 * (1 - np.exp(-t / 0.05)) + 60 * np.sin(2 * np.pi * 11 * t) * np.exp(-t / 0.2)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.2) * np.minimum(1, t / 0.004)
    x += 0.3 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR) * np.exp(-t / 0.1)
    return x * 0.8


SFX = {"bub": sfx_bub, "app_ping": sfx_app_ping, "spin_up": sfx_spin_up, "sel": sfx_sel, "freeze_hit": sfx_freeze_hit, "af_lock": sfx_af_lock,
       "glance": sfx_glance, "bloom": sfx_bloom, "block": sfx_block, "trapdoor": sfx_trapdoor, "boing": sfx_boing}
GAIN = {"bub": .24, "app_ping": .24, "spin_up": .30, "sel": .32, "freeze_hit": .62, "af_lock": .16, "glance": .14, "bloom": .32, "block": .27,
        "trapdoor": .40, "boing": .38, "whoosh": .30, "glock_gliss": .22, "question_ping": .30}
MIX = {"music": .6, "sfx": .55, "duck_db": -10}
