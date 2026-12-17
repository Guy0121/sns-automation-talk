# vox-mere: full-length chamber-folk score + paper foley SFX (style C 紙のジオラマ; voices/technique from promos/lab-paper/sound.py).
# F major, 120 BPM, odd 16ths swung +25 ms (film/world.js W.sw uses the same rule). Picture and sound share the cue times that the
# film emits (build/music.json: main.js defaults + any cue a scene emits itself).
#
# Music cues
#   intro    0       L1 whisper: felt EP Fmaj7 | Dm9 + the music-box motif, no drums
#   groove   ~L2     pizzicato bass, felt-EP off-beat comp, swung shaker, felt kick; woodblock + claps from L3; motif + glock from L4
#   lift     ~L5     Bbmaj7 | C/Bb | Am7 | Dm7: bowed strings, glockenspiel 16th arpeggios, fuller kick (gentle lift)
#   stop     before 「ところが」: dead stop (a short slide down), silence until 'break'
#   break    L6: wilting, detuned music box over Gm7 | Bbm6, slow tick-tock, pizz drone (music break)
#   riser    L7: Dm7 | Bbmaj7 | C7sus4, climbing pizz 8ths, bowed crescendo + reversed felt swell into the answer
#   answer   the warm Fmaj9 (felt piano + bowed strings + glock ladder)
#   outro    L8: light groove + the intro motif; the last bar is a C7sus4 pickup that falls into frame 0 (loop)
#   L1..L8   line starts (density inside the groove follows them)   hit {note}: felt accent   letter {i}: felt ladder note
#
# SFX recipes (S.sfx name -> SFX below; t = the impact frame, pre-roll handled here):
#   fold pon rustle page_flip card_flip tap whirr zip tiny_bell unwind blink click stand bead flick            (lab-paper + new)
#   step heart_pop chalk sparkle thump swish slide_whistle yawn crumple roll tick zipper wilt flutter curtain stamp balloon
import json
import math
from functools import lru_cache
from pathlib import Path

import numpy as np
from audio import *

BEAT = 0.5
BAR = 2.0
S16 = BEAT / 4
SW = 0.025
HERE = Path(__file__).resolve().parent


def cue(m, name, default):
    return next((c["t"] for c in m["cues"] if c["name"] == name), default)


def swing(t):
    k = round(t / S16)
    return t + SW if abs(t - k * S16) < 1e-6 and k % 2 == 1 else t


# ------------------------------------------------------------------ voices (felt piano, pizzicato, woodblock, bowed: lab-paper)
def felt(f, dur=1.8, vel=1.0, bright=2300):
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
    return lpf(x + thump * 0.3, bright) * vel * 0.32


@lru_cache(maxsize=None)
def _pizz(f, dur):
    x = ks_pluck(f, dur, 1.0, damp=0.993)
    t = np.arange(len(x)) / SR
    x = lpf(x, 2800) + bpf(x, 160, 1600) * 0.5
    return x * np.exp(-t / 0.28)


def pizz(f, dur=0.5, vel=1.0):
    return _pizz(round(f, 3), round(dur, 3)) * vel * 0.5


@lru_cache(maxsize=None)
def _wb(f):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.022) + 0.45 * np.sin(2 * np.pi * f * 2.71 * t) * np.exp(-t / 0.009)
    x += bpf(noise(n), f * .8, f * 3) * np.exp(-t / 0.003) * 0.5
    return x * 0.4


def woodblock(f=1250, vel=1.0):
    return _wb(round(f, 1)) * vel


def felt_kick(vel=1.0):
    return lpf(kick(vel, tone=56), 2600) * 0.9


def bowed(freqs, dur, vel=1.0, cutoff=1300, attack=0.25, release=0.25):
    n = int(dur * SR)
    t = np.arange(n) / SR
    L, R = np.zeros(n), np.zeros(n)
    for i, f in enumerate(freqs):
        for d, p in ((-0.08, -0.6), (0.0, 0.0), (0.09, 0.6)):
            ff = f * 2 ** (d / 12) * (1 + 0.0035 * np.sin(2 * np.pi * 5.2 * t + i + d * 10))
            v = osc_saw(ff, n, phase=(i * 0.37 + d + 1) % 1)
            L += v * math.cos((p + 1) * math.pi / 4)
            R += v * math.sin((p + 1) * math.pi / 4)
    e = np.minimum(1, t / max(attack, 1e-3)) * np.clip((dur - t) / release, 0, 1)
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


def sum_notes(notes, voice, dur, vel):
    n = int((dur + max(o for _, o in notes) + 0.05) * SR)
    out = np.zeros(n)
    for nm, o in notes:
        x = voice(hz(nm), dur, vel)
        i = int(o * SR)
        out[i:i + len(x)] += x[: n - i]
    return out


def mbox(f, dur=1.2, vel=1.0, detune=0.0):
    """Music box; detune (cents) makes it sag and wobble (the wilting break)."""
    x = musicbox(f * 2 ** (detune / 1200), dur, vel)
    if detune:
        t = np.arange(len(x)) / SR
        x = x * (1 - 0.3 * (0.5 + 0.5 * np.sin(2 * np.pi * 5 * t)))
    return x


# ------------------------------------------------------------------ harmony
CH = {   # bass, voicing (felt EP / felt piano)
    "Fmaj7": ("F2", ["F3", "A3", "C4", "E4"]), "Fmaj9": ("F2", ["F3", "A3", "C4", "E4", "G4"]), "Dm9": ("D2", ["F3", "A3", "C4", "E4"]),
    "Am7": ("A2", ["G3", "A3", "C4", "E4"]), "Bbmaj7": ("Bb2", ["F3", "A3", "Bb3", "D4"]), "C7sus4": ("C3", ["F3", "G3", "Bb3", "C4"]),
    "C7": ("C3", ["E3", "G3", "Bb3", "C4"]), "C/Bb": ("Bb2", ["E3", "G3", "C4", "E4"]), "Dm7": ("D2", ["F3", "A3", "C4", "D4"]),
    "Gm7": ("G2", ["F3", "Bb3", "D4", "F4"]), "Bbm6": ("Bb2", ["Db4", "F3", "G3", "Bb3"]),
}
SCALE = {  # chord tones for arpeggios / counter lines (an octave above the voicing)
    k: [n[:-1] + str(int(n[-1]) + 1) for n in v[1]] for k, v in CH.items()
}


def up(nm, k=1):
    return nm[:-1] + str(int(nm[-1]) + k)


# intro / outro music-box motif: (beat, note) over 2 bars Fmaj7 | Dm9
MOTIF = [(0, "A5"), (0.75, "C6"), (1.5, "F6"), (2, "E6"), (2.5, "C6"), (3.25, "A5"),
         (4, "F5"), (4.75, "A5"), (5.5, "E6"), (6, "D6"), (6.5, "C6"), (7.25, "A5"), (7.5, "G5")]


def music(m, events):
    D = m["D"]
    N = int(D * SR)
    PAD = N + SR * 4
    lines = m["lines"]
    Lt = [a for a, _ in lines] + [D]
    g0 = cue(m, "groove", 4.0)
    lift = cue(m, "lift", 17.5)
    stop = cue(m, "stop", 23.25)
    brk = max(cue(m, "break", 24.0), stop + 0.1)
    ris = max(cue(m, "riser", 27.5), brk + 0.5)
    ans = max(cue(m, "answer", 30.25), ris + 0.5)
    out = max(cue(m, "outro", 31.5), ans + 0.5)
    hits = [c for c in m["cues"] if c["name"] == "hit"]
    letters = sorted(c["t"] for c in m["cues"] if c["name"] == "letter")
    B = {k: np.zeros((PAD, 2)) for k in ("keys", "str", "perc", "kick", "fx", "box", "bow")}
    P = lambda bus, x, t, pan=0.0, g=1.0: put(B[bus], x if x.ndim == 2 else pan2(x, pan), t, g)
    line_at = lambda t: max([i for i, a in enumerate(Lt[:-1]) if a <= t + 1e-6] or [0])   # 0-based line index

    # ---------------------------------------------------------------- intro (0 .. g0): whisper. felt EP + music box, no drums
    P("box", sum_notes([("F5", 0), ("A5", .04), ("C6", .08), ("F6", .12)], glock, 0.9, 0.16), 0.0, 0.15)
    for k, (c, t) in enumerate((("Fmaj7", 0.0), ("Dm9", 2.0))):
        if t >= g0 - 0.05:
            break
        P("keys", chord(CH[c][1], min(2.1, g0 - t + 0.3), 0.32, voice=lambda f, d, v: ep(f, d, v, 0.25), spread=0.02), t, 0.1 * (-1) ** k)
        P("str", pizz(hz(CH[c][0]), 0.9, 0.55), t, 0.0)
    for b, nm in MOTIF:
        t = swing(b * BEAT)
        if t < g0 - 0.1:
            P("box", mbox(hz(nm), 1.3, 0.5), t, 0.25 * math.sin(b))
    P("bow", bowed([hz("F3"), hz("C4"), hz("A4")], g0 + 0.2, 0.28, cutoff=900, attack=1.2, release=0.4), 0.0)

    # ---------------------------------------------------------------- groove (g0 .. lift) and outro (out .. D)
    def groove(a, b, prog, light=False):
        bar = 0
        t0 = a
        while t0 < b - 1e-6:
            c = prog[bar % len(prog)]
            half = None
            if isinstance(c, tuple):
                c, half = c
            li = line_at(t0)
            lvl = 1 if light else (1 if li <= 1 else 2 if li == 2 else 3)
            bass, voi = CH[c]
            # felt EP: chord on 1, stabs on the swung off-beats
            P("keys", chord(voi, 1.0, 0.26, voice=ep, spread=0.01), t0, 0.08)
            for off in (1.5, 3.5) if lvl < 3 else (0.75, 1.5, 2.75, 3.5):
                tt = swing(t0 + off * BEAT)
                if tt < b - 0.05:
                    P("keys", chord(voi[1:], 0.25, 0.16, voice=ep, spread=0.004), tt, -0.15)
            # pizz bass: root, fifth, octave, approach
            fifth = {"F2": "C3", "D2": "A2", "A2": "E3", "Bb2": "F3", "C3": "G3", "G2": "D3"}.get(bass, bass)
            pat = [(0, bass, .9), (1.5, fifth, .55), (2, up(bass), .65), (3, bass, .7), (3.75, fifth, .5)]
            for off, nm, v in pat:
                tt = swing(t0 + off * BEAT)
                if half and off >= 2:
                    nm = CH[half][0] if nm == bass else nm
                if tt < b - 0.03:
                    P("str", pizz(hz(nm), 0.5, v * (0.85 if light else 1)), tt, 0.0)
            if half:
                P("keys", chord(CH[half][1], 0.8, 0.22, voice=ep, spread=0.01), t0 + 1.0, 0.1)
            # drums
            for off, v in ((0, .55), (2.5, .4)) + (((3.75, .3),) if lvl >= 3 else ()):
                tt = swing(t0 + off * BEAT)
                if tt < b - 0.03:
                    P("kick", felt_kick(v * (0.8 if light else 1)), tt)
            for s in range(16):
                tt = swing(t0 + s * S16)
                if tt < b - 0.02:
                    P("perc", shaker((0.2 if s % 2 else 0.3) * (0.8 if light else 1)), tt, -0.35)
            if lvl >= 2:
                for off in (1, 3):
                    P("perc", clap(0.42), t0 + off * BEAT, 0.12)
                for off in (0.75, 2.25, 3.25):
                    tt = swing(t0 + off * BEAT)
                    if tt < b - 0.02:
                        P("perc", woodblock(1250 if off != 2.25 else 980, 0.4), tt, 0.3)
            if lvl >= 3 and bar % 2 == 1:
                tones = SCALE[c]
                for k in range(4):
                    P("box", glock(hz(up(tones[k % len(tones)])), 0.6, 0.22 + 0.03 * k), swing(t0 + 3 * BEAT + k * S16), 0.3)
            bar += 1
            t0 += BAR

    groove(g0, min(lift, stop), ["Fmaj7", "Am7", "Bbmaj7", ("C7sus4", "C7")])
    # music-box motif comes back in L4 (call), and a pizz counter-line in L3
    l4 = Lt[3] if len(Lt) > 4 else 13.1
    mb0 = math.ceil((l4 - g0) / BAR) * BAR + g0
    for b, nm in MOTIF:
        t = swing(mb0 + b * BEAT)
        if t < min(lift, stop) - 0.1:
            P("box", mbox(hz(nm), 1.1, 0.42), t, 0.3 * math.sin(b))

    # ---------------------------------------------------------------- lift (lift .. stop): gentle lift
    prog = ["Bbmaj7", "C/Bb", "Am7", "Dm7"]
    t0, bar = lift, 0
    while t0 < stop - 1e-6:
        c = prog[bar % 4]
        bass, voi = CH[c]
        dur = min(BAR, stop - t0)
        P("keys", chord(voi, dur + 0.3, 0.34, spread=0.016), t0, 0.0)
        P("bow", bowed([hz(n) for n in voi], dur + 0.1, 0.45 + 0.1 * bar, cutoff=1500 + 400 * bar, attack=0.3), t0)
        tones = SCALE[c]
        for s in range(16):
            tt = swing(t0 + s * S16)
            if tt >= stop - 0.02:
                break
            P("box", glock(hz(tones[s % 4] if s % 8 < 4 else up(tones[(s + 2) % 4], 0)), 0.5, 0.2 + 0.012 * s), tt, 0.3 if s % 2 else -0.3)
            P("perc", shaker(0.26 if s % 2 else 0.36), tt, -0.35)
        for off, nm, v in ((0, bass, .95), (1.5, bass, .5), (2, up(bass), .7), (3, bass, .7), (3.5, up(bass), .5)):
            tt = swing(t0 + off * BEAT)
            if tt < stop - 0.03:
                P("str", pizz(hz(nm), 0.5, v), tt, 0.0)
        for off, v in ((0, .7), (1.5, .4), (2, .6), (2.75, .4)):
            if t0 + off * BEAT < stop - 0.03:
                P("kick", felt_kick(v), swing(t0 + off * BEAT))
        for off in (1, 3):
            if t0 + off * BEAT < stop - 0.03:
                P("perc", clap(0.5), t0 + off * BEAT, 0.12)
        t0 += BAR
        bar += 1
    # a riser into the stop
    rl = min(1.5, stop - lift)
    P("fx", riser(rl, 0.25), stop - rl)
    # stop: a short slide down (tape stop feel) right at the cut
    sl = 0.22
    n = int(sl * SR)
    tt = np.arange(n) / SR
    slide = np.sin(2 * np.pi * np.cumsum(hz("F5") * (1 - 0.6 * tt / sl)) / SR) * np.exp(-tt / 0.12) * 0.25
    P("box", slide, stop, 0.0)

    # ---------------------------------------------------------------- break (brk .. ris): wilting
    for k, (c, t) in enumerate((("Gm7", brk), ("Bbm6", brk + BAR))):
        if t >= ris - 0.1:
            break
        d = min(BAR + 0.2, ris - t + 0.3)
        P("bow", bowed([hz(n) for n in CH[c][1][:3]], d, 0.35, cutoff=800, attack=0.6, release=0.5), t)
        P("str", pizz(hz(CH[c][0]), 1.2, 0.7), t, 0.0)
        P("str", pizz(hz(CH[c][0]), 1.2, 0.45), t + 1.0, 0.0)
    wilt = [(0, "D6"), (1, "Bb5"), (2, "A5"), (3, "G5"), (4.5, "F5"), (5, "Db6"), (6, "Bb5"), (7, "G5")]
    for b, nm in wilt:
        t = brk + b * BEAT
        if t < ris - 0.2:
            P("box", mbox(hz(nm), 1.4, 0.42, detune=-25 - 6 * b), t, 0.3 * math.sin(b * 1.7))
    k = 0
    t = brk
    while t < ris - 0.1:
        P("perc", woodblock(900 if k % 2 else 1150, 0.22), t, 0.25 if k % 2 else -0.25)
        t += BEAT * 2
        k += 1

    # ---------------------------------------------------------------- riser (ris .. ans): warm build
    seq = [("Dm7", ris), ("Bbmaj7", ris + BAR), ("C7sus4", ris + 1.5 * BAR)]
    for i, (c, t) in enumerate(seq):
        if t >= ans - 0.05:
            break
        nt = seq[i + 1][1] if i + 1 < len(seq) else ans
        d = min(nt, ans) - t
        P("keys", chord(CH[c][1], d + 0.2, 0.3, spread=0.014), t, 0.0)
        P("bow", bowed([hz(n) for n in CH[c][1]], d + 0.05, 0.4 + 0.15 * i, cutoff=1200 + 500 * i, attack=0.25), t)
    s, t = 0, ris
    climb = ["D3", "F3", "A3", "C4", "D4", "F4", "A4", "C5", "D5", "F5", "G5", "A5", "C6"]
    while t < ans - 0.05:
        P("str", pizz(hz(climb[min(s, len(climb) - 1)]), 0.4, 0.45 + 0.03 * s), t, 0.25 * (-1) ** s)
        if s % 2 == 0:
            P("perc", shaker(0.2 + 0.02 * s), t, -0.3)
        t += BEAT / 2
        s += 1
    sw_len = min(1.2, ans - ris)
    rev = chord(CH["Fmaj9"][1], 1.2, 0.8)[: int(sw_len * SR)][::-1]
    rev *= np.linspace(0, 1, len(rev)) ** 2
    P("keys", rev, ans - sw_len, 0.0, 0.9)

    # ---------------------------------------------------------------- answer: the warm chord
    P("keys", chord(CH["Fmaj9"][1] + ["A4"], 2.6, 0.8, spread=0.018), ans, 0.0)
    P("keys", felt(hz("F2"), 2.4, 0.8), ans, 0.0)
    P("bow", bowed([hz(n) for n in ["F3", "C4", "E4", "G4", "A4"]], out - ans + 0.6, 0.75, cutoff=1700, attack=0.08, release=0.5), ans)
    P("str", pizz(hz("F2"), 0.9, 0.95), ans)
    P("kick", felt_kick(0.75), ans)
    lad = ["F5", "A5", "C6", "E6", "G6", "A6"]
    for i, nm in enumerate(lad):
        P("box", glock(hz(nm), 1.0, 0.35 + 0.04 * i), ans + 0.06 + i * S16, 0.2 * math.sin(i))

    # ---------------------------------------------------------------- outro (out .. D): light groove + intro motif, loop pickup
    last = math.floor((D - out) / BAR) * BAR + out          # start of the bar that contains D
    if D - last < 0.75:
        last -= BAR
    prog_o = ["Fmaj7", "Am7", "Bbmaj7", "Dm7"]
    groove(out, last, prog_o, light=True)
    mo = out + BAR
    for b, nm in MOTIF:
        t = swing(mo + b * BEAT)
        if t < last - 0.1:
            P("box", mbox(hz(nm), 1.2, 0.45), t, 0.25 * math.sin(b))
    # pickup bar: C7sus4, pizz pulse + a music-box run that lands on frame 0's A5
    P("keys", chord(CH["C7sus4"][1], D - last + 0.4, 0.3, voice=ep, spread=0.02), last, 0.0)
    P("bow", bowed([hz(n) for n in ["C4", "F4", "Bb4"]], D - last + 0.3, 0.35, cutoff=1000, attack=0.4), last)
    t, k = last, 0
    while t < D - 0.05:
        P("str", pizz(hz("C3" if k % 2 == 0 else "G2"), 0.4, 0.55), t, 0.0)
        P("perc", shaker(0.22), swing(t + S16), -0.3)
        t += BEAT
        k += 1
    run = ["C6", "D6", "E6", "F6", "G6"]
    n_run = min(len(run), int((D - last) / S16) - 1)
    for i in range(n_run):
        tt = D - (n_run - i) * S16
        if tt > last:
            P("box", mbox(hz(run[len(run) - n_run + i]), 0.6, 0.32 + 0.03 * i), tt, 0.2)

    # ---------------------------------------------------------------- hits / letters
    for h in hits:
        P("keys", felt(hz(h.get("note") or "C5"), 1.4, 0.45, bright=3000), h["t"], 0.1)
    lad = ["F4", "G4", "A4", "C5", "D5", "E5", "F5", "G5", "A5", "C6", "F6"]
    for i, t in enumerate(letters):
        P("keys", felt(hz(lad[min(i, len(lad) - 1)]), 1.2, 0.34 + 0.02 * i, bright=3000), t, 0.25 * math.sin(i * 1.3))

    # ---------------------------------------------------------------- mix
    keys = reverb(hpf(B["keys"], 90), "hall", 0.26)
    strb = reverb(hpf(B["str"], 60), "hall", 0.18)
    perc = reverb(hpf(B["perc"], 200), "room", 0.18)
    box = reverb(hpf(B["box"], 400), "hall", 0.34)
    bow = reverb(hpf(B["bow"], 80), "hall", 0.3)
    fx = reverb(B["fx"], "hall", 0.3)
    kck = hpf(B["kick"], 45)
    kck = kck + bpf(kck, 1500, 5000) * 1.5
    mix = keys * 0.95 + strb * 1.15 + perc * 0.75 + box * 0.8 + bow * 0.6 + fx * 0.5 + kck * 0.5
    lo = lpf(mix, 120)
    mix = mix - lo * 0.4
    # whisper space: dip 1.2-5 kHz under each narrated phrase
    try:
        ph = json.loads((HERE / "film" / "phrases.json").read_text())
        phrases = [(p["t0"], p["t1"]) for ln in ph["lines"] for p in ln["phrases"]]
    except Exception:
        phrases = lines
    env = np.zeros(PAD)
    for a, b in phrases:
        env[int(max(0, a - .05) * SR):int((b + .1) * SR)] = 1
    k = int(0.06 * SR)
    env = np.convolve(env, np.ones(k) / k, mode="same")[:, None]
    mix = mix - bpf(mix, 1200, 5000) * 0.4 * env
    mix = comp(mix, -16, 2.2, 0.008, 0.12)
    # dead stop: silence from the stop (+ the slide) until the break, 6 ms edges
    g = np.ones(PAD)
    a, b = int((stop + 0.2) * SR), int(brk * SR)
    if b > a:
        e = int(0.006 * SR)
        g[int(stop * SR):a] = np.linspace(1, 0.35, a - int(stop * SR))
        g[a:b] = 0
        g[a - e:a] = np.minimum(g[a - e:a], np.linspace(0.35, 0, e))
        g[b:b + e] = np.linspace(0, 1, e)
    mix = mix * g[:, None]
    # the music sits ~20 dB under the voice, so two places need a lift to be heard as music at all (12/17 review of the first full render):
    #   the L6 break (wilting music box over a sparse bed) +4.5 dB, and the tail after the last word, when the voice has left and the
    #   outro groove + the pickup that lands on frame 0 should come forward (swell +6 dB over 0.5 s; more would make the tail the loudest peak and push the rest of the score down).
    lv = np.ones(PAD)
    if brk < ris:
        lv[int(brk * SR):int(ris * SR)] = 10 ** (4.5 / 20)
    v_end = lines[-1][1]
    ta = int((v_end + 0.05) * SR)
    tb = int((v_end + 0.6) * SR)
    lv[ta:tb] = np.linspace(1.0, 10 ** (6.0 / 20), tb - ta)
    lv[tb:] = 10 ** (6.0 / 20)
    k = int(0.15 * SR)
    lv = np.convolve(lv, np.ones(k) / k, mode="same")
    lv[N - k:] = lv[N - k - 1]                      # the smoothing must not pull the tail down at the loop end
    mix = mix * lv[:, None]
    # loop seam: 4 ms fade at both ends so frame 0 follows the last frame without a click
    f = int(0.004 * SR)
    mix[:f] *= np.linspace(0, 1, f)[:, None]
    mix[N - f:N] *= np.linspace(1, 0, f)[:, None]
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    return mix[:N]


# ------------------------------------------------------------------ paper foley
PINK_B = [0.049922035, -0.095993537, 0.050612699, -0.004408786]
PINK_A = [1, -2.494956002, 2.017265875, -0.5221894]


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


def _sweep_noise(nz, fc_of_u, lo_k=0.6, hi_k=1.6, blk=256):
    n = len(nz) - 64
    y = np.zeros(n)
    for i in range(0, n, blk):
        fc = max(80.0, min(18000.0, fc_of_u(i / max(1, n))))
        y[i:i + blk] = bpf(nz[i:i + blk + 64], fc * lo_k, min(fc * hi_k, 20000))[: len(y[i:i + blk])]
    return y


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
    pink = signal.lfilter(PINK_B, PINK_A, rr.standard_normal(n + 64))
    y = _sweep_noise(pink, lambda v: 450 + 2600 * min(1, v * (dur + 0.3) / dur) ** 1.5, 0.6, 1.7)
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


def sfx_card_flip(ev):
    """A paper card flipping over: short flap swish, then a crisp snap at ev.t."""
    rr = _rng(ev, 13)
    pre = 0.07
    n = int((pre + 0.16) * SR)
    t = np.arange(n) / SR
    nz = rr.standard_normal(n + 64)
    y = _sweep_noise(nz, lambda v: 1200 + 3800 * v, 0.6, 1.5, 128)
    fl = 0.5 + 0.5 * np.sin(2 * np.pi * 38 * t)
    x = y * fl * np.clip(t / pre, 0, 1) ** 2 * np.where(t < pre, 1, 0) * 0.8
    i0 = int(pre * SR)
    tt = t[: n - i0]
    x[i0:] += hpf(rr.standard_normal(n - i0), 1800) * np.exp(-tt / 0.004) * 1.2 + np.sin(2 * np.pi * 240 * tt) * np.exp(-tt / 0.025) * 0.5
    return x, pre


def sfx_tap(ev):
    rr = _rng(ev, 5)
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 205 * t) * np.exp(-t / 0.035) * 0.9 + lpf(rr.standard_normal(n), 1600) * np.exp(-t / 0.012) * 0.8
    x += hpf(rr.standard_normal(n), 3000) * np.exp(-t / 0.0025) * 0.35
    x += _grains(n, [0.012, 0.02, 0.031], rr, 2000, 7000, (0.1, 0.25))
    return x, 0.0


def sfx_whirr(ev):
    dur = max(0.3, ev.get("dur") or 1.0)
    rr = _rng(ev, 6)
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    pink = signal.lfilter(PINK_B, PINK_A, rr.standard_normal(n + 64))
    y = _sweep_noise(pink, lambda v: 650 + 1500 * v ** 1.4, 0.55, 1.8, 512)
    rate = 5 + 30 * np.sin(np.pi * u) ** 1.2
    am = 0.3 + 0.7 * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(rate) / SR)) ** 3
    lev = np.sin(np.pi * u) ** 0.8
    x = y * am * lev * 3
    return np.stack([x, np.roll(x, 180)], 1), 0.0


def sfx_zip(ev):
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
    y = _sweep_noise(rr.standard_normal(n + 64), lambda v: 4800 * (1 - 0.7 * v), 0.7, 1.3)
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
    rr = _rng(ev, 11)
    p = ev.get("pitch", 0) or 0
    pre = 0.07
    n = int((pre + 0.18) * SR)
    t = np.arange(n) / SR
    u = np.clip(t / pre, 0, 1)
    y = _sweep_noise(rr.standard_normal(n + 64), lambda v: 1400 + 3000 * min(1, v * (pre + 0.18) / pre), 0.6, 1.5, 128)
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
    return _grains(n, [0.0, 0.016], rr, 3000, 10000, (0.7, 1.0)) + bpf(rr.standard_normal(n), 1500, 6000) * np.exp(-t / 0.02) * 0.25, 0.0


def sfx_step(ev):
    """Paper footstep: soft felt thump + a tiny crinkle."""
    rr = _rng(ev, 14)
    p = ev.get("pitch", 0) or 0
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    x = lpf(rr.standard_normal(n), 700 * 2 ** (p / 12)) * np.exp(-t / 0.018) * 1.2 + np.sin(2 * np.pi * 130 * 2 ** (p / 12) * t) * np.exp(-t / 0.03) * 0.5
    x += _grains(n, [0.004, 0.011, 0.02], rr, 2500, 8000, (0.1, 0.3))
    return x, 0.0


def sfx_heart_pop(ev):
    """A heart filling: soft cork pop + a rising two-note chime (pitch in semitones)."""
    p = ev.get("pitch", 0) or 0
    rr = _rng(ev, 15)
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    f = 520 * 2 ** (p / 12) * (1 + 0.7 * np.exp(-t / 0.01))
    pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.06) * np.minimum(1, t / 0.001) * 0.7 + lpf(rr.standard_normal(n), 300) * np.exp(-t / 0.02) * 0.5
    ch = np.zeros(n)
    for o, nm in ((0.03, "A5"), (0.09, "E6")):
        g = glock(hz(nm) * 2 ** (p / 12), 0.8, 0.8)
        i = int(o * SR)
        ch[i:i + len(g)] += g[: n - i]
    return pop + ch * 0.9, 0.0


def sfx_chalk(ev):
    """Chalk stroke on a board: gritty band-passed scrape with a little squeak."""
    dur = max(0.05, ev.get("dur") or 0.09)
    p = ev.get("pitch", 0) or 0
    rr = _rng(ev, 16)
    n = int((dur + 0.03) * SR)
    t = np.arange(n) / SR
    u = np.clip(t / dur, 0, 1)
    grit = bpf(rr.standard_normal(n), 1800 * 2 ** (p / 24), 6500) * (0.4 + 0.6 * (rr.random(n) < 0.35))
    x = grit * np.sin(np.pi * u) ** 0.5 * np.where(t < dur, 1, np.exp(-(t - dur) / 0.005))
    x += np.sin(2 * np.pi * (2600 + 400 * p / 4) * t) * 0.06 * np.sin(np.pi * u)
    x += _grains(n, rr.uniform(0, dur, 12), rr, 3000, 9000, (0.2, 0.6))
    return x, 0.0


def sfx_sparkle(ev):
    """Glockenspiel twinkle up + airy shimmer."""
    rr = _rng(ev, 17)
    notes = ["F6", "A6", "C7", "E7", "F7"]
    n = int(1.3 * SR)
    x = np.zeros(n)
    for i, nm in enumerate(notes):
        g = glock(hz(nm), 0.9, 0.7 - 0.08 * i)
        o = int(i * 0.045 * SR)
        x[o:o + len(g)] += g[: n - o]
    t = np.arange(n) / SR
    x += hpf(rr.standard_normal(n), 7000) * np.exp(-t / 0.25) * 0.05
    return x, 0.0


def sfx_thump(ev):
    """A paper flat landing on the stage floor: soft low body + slap."""
    rr = _rng(ev, 18)
    n = int(0.4 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 72 * t) * np.exp(-t / 0.09) * 0.9 + lpf(rr.standard_normal(n), 500) * np.exp(-t / 0.03) * 0.8
    x += hpf(rr.standard_normal(n), 2200) * np.exp(-t / 0.006) * 0.35
    return x, 0.0


def sfx_swish(ev):
    """Paper air for camera moves / things sliding past."""
    dur = max(0.12, ev.get("dur") or 0.35)
    p = ev.get("pitch", 0) or 0
    rr = _rng(ev, 19)
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    pink = signal.lfilter(PINK_B, PINK_A, rr.standard_normal(n + 64))
    y = _sweep_noise(pink, lambda v: 500 * 2 ** (p / 12) * 6 ** math.sin(math.pi * v), 0.6, 1.7)
    return y * np.sin(np.pi * u) ** 1.4 * 3 + _grains(n, rr.uniform(0, dur, 14), rr, 2500, 8000, (0.05, 0.2)), 0.0


def _whistle(f0, f1, dur, vib=6.0, shape=None):
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    k = shape(u) if shape else u
    f = f0 * (f1 / f0) ** k * (1 + 0.012 * np.sin(2 * np.pi * vib * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.15 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    breath = bpf(noise(n), 1500, 5000) * 0.05
    env = np.minimum(1, t / 0.02) * np.clip((dur - t) / 0.05, 0, 1)
    return (x * 0.5 + breath) * env


def sfx_slide_whistle(ev):
    dur = ev.get("dur") or 0.45
    upw = (ev.get("dir") or "up") == "up"
    return (_whistle(500, 1500, dur) if upw else _whistle(1400, 420, dur)), 0.0


def sfx_yawn(ev):
    """Yawn-ish slide whistle: a small rise, then a long wobbly fall."""
    dur = ev.get("dur") or 0.8
    a = _whistle(700, 950, dur * 0.25, 5)
    b = _whistle(950, 330, dur * 0.75, 4.5, lambda u: u ** 0.8)
    return np.concatenate([a, b]) * 0.9, 0.0


def sfx_crumple(ev):
    dur = max(0.15, ev.get("dur") or 0.4)
    rr = _rng(ev, 20)
    n = int(dur * SR)
    t = np.arange(n) / SR
    times = np.sort(rr.uniform(0, dur, int(260 * dur)))
    x = _grains(n, times, rr, 900, 7000, (0.2, 1.0)) * 1.2
    x += lpf(rr.standard_normal(n), 600) * 0.15 * np.sin(np.pi * t / dur)
    return x * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.4, 0.0


def sfx_roll(ev):
    """A ball rolling down a paper slide: low rumble at the spin rate + paper ticks."""
    dur = max(0.2, ev.get("dur") or 0.8)
    rr = _rng(ev, 21)
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    rate = 9 + 14 * u
    am = 0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(rate) / SR)
    x = lpf(rr.standard_normal(n), 260) * am * 1.4 + bpf(rr.standard_normal(n), 900, 2400) * 0.12 * am
    x += _grains(n, np.cumsum(1 / (rate[::480] + 1e-3))[: int(dur * 30)] % dur, rr, 2000, 6000, (0.05, 0.2))
    return x * np.minimum(1, t / 0.05) * np.clip((dur - t) / 0.08, 0, 1), 0.0


def sfx_tick(ev):
    p = ev.get("pitch", 0) or 0
    return woodblock(1500 * 2 ** (p / 12), 0.7) + np.pad(clock_tick(p % 2 == 1, 0.6), (0, int(0.09 * SR))), 0.0


def sfx_zipper(ev):
    dur = max(0.12, ev.get("dur") or 0.3)
    rr = _rng(ev, 22)
    n = int((dur + 0.05) * SR)
    t = np.arange(n) / SR
    times, tt = [], 0.0
    while tt < dur:
        tt += 1 / (70 + 140 * (tt / dur))
        times.append(tt)
    x = _grains(n, times, rr, 2800, 9000, (0.6, 1.0)) * 1.3
    x += tone_sweep(900, 2200, n / SR) * np.sin(np.pi * np.clip(t / dur, 0, 1)) * 0.06
    return x, 0.0


def sfx_wilt(ev):
    """A heart wilting: a sagging, slightly wobbly falling tone with a paper creak."""
    dur = ev.get("dur") or 0.7
    rr = _rng(ev, 23)
    w = _whistle(660, 260, dur, 3.5, lambda u: u ** 1.6) * 0.7
    n = len(w)
    t = np.arange(n) / SR
    creak = bpf(rr.standard_normal(n), 300, 1200) * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * t)) * np.exp(-t / 0.25) * 0.25
    return w + creak, 0.0


def sfx_flutter(ev):
    """Papers flying away: many flaps, panning, thinning out."""
    dur = max(0.3, ev.get("dur") or 1.0)
    rr = _rng(ev, 24)
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    L, R = np.zeros(n), np.zeros(n)
    for k in range(6):
        rate = rr.uniform(14, 28)
        fc = rr.uniform(1500, 4000)
        y = bpf(rr.standard_normal(n), fc * 0.6, fc * 1.5) * (0.5 + 0.5 * np.sin(2 * np.pi * rate * t + k)) ** 3
        e = np.exp(-((u - rr.uniform(0.05, 0.6)) / 0.35) ** 2)
        pn = rr.uniform(-0.9, 0.9)
        L += y * e * math.cos((pn + 1) * math.pi / 4)
        R += y * e * math.sin((pn + 1) * math.pi / 4)
    return np.stack([L, R], 1) * 1.6, 0.0


def sfx_curtain(ev):
    """Heavy stage curtain swish."""
    dur = max(0.3, ev.get("dur") or 0.8)
    rr = _rng(ev, 25)
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    pink = signal.lfilter(PINK_B, PINK_A, rr.standard_normal(n + 64))
    y = _sweep_noise(pink, lambda v: 260 + 900 * math.sin(math.pi * v), 0.5, 2.2, 512)
    x = y * np.sin(np.pi * u) ** 0.9 * 4 + lpf(rr.standard_normal(n), 120) * 0.4 * np.sin(np.pi * u)
    return np.stack([x, np.roll(x, 300)], 1), 0.0


def sfx_stamp(ev):
    rr = _rng(ev, 26)
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 110 * t) * np.exp(-t / 0.05) + lpf(rr.standard_normal(n), 800) * np.exp(-t / 0.015) * 0.9
    x += hpf(rr.standard_normal(n), 3000) * np.exp(-t / 0.003) * 0.6
    return x, 0.0


def sfx_balloon(ev):
    """Rubbery squeak + soft bloop (heart balloons)."""
    p = ev.get("pitch", 0) or 0
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = 420 * 2 ** (p / 12) * (1 + 0.6 * t / 0.35) * (1 + 0.04 * np.sin(2 * np.pi * 28 * t))
    sq = np.sin(2 * np.pi * np.cumsum(f) / SR + 1.5 * np.sin(2 * np.pi * np.cumsum(f * 2) / SR)) * np.exp(-t / 0.12) * 0.5
    bl = np.sin(2 * np.pi * np.cumsum(260 * 2 ** (p / 12) * (1 + 0.8 * np.exp(-t / 0.03))) / SR) * np.exp(-t / 0.07) * 0.6
    return sq + bl, 0.0


SFX = {"fold": sfx_fold, "pon": sfx_pon, "rustle": sfx_rustle, "page_flip": sfx_page_flip, "card_flip": sfx_card_flip, "tap": sfx_tap,
       "whirr": sfx_whirr, "zip": sfx_zip, "tiny_bell": sfx_tiny_bell, "unwind": sfx_unwind, "blink": sfx_blink, "click": sfx_click,
       "stand": sfx_stand, "bead": sfx_bead, "flick": sfx_flick, "step": sfx_step, "heart_pop": sfx_heart_pop, "chalk": sfx_chalk,
       "sparkle": sfx_sparkle, "thump": sfx_thump, "swish": sfx_swish, "slide_whistle": sfx_slide_whistle, "yawn": sfx_yawn,
       "crumple": sfx_crumple, "roll": sfx_roll, "tick": sfx_tick, "zipper": sfx_zipper, "wilt": sfx_wilt, "flutter": sfx_flutter,
       "curtain": sfx_curtain, "stamp": sfx_stamp, "balloon": sfx_balloon}
GAIN = {"fold": .3, "pon": .6, "rustle": .65, "page_flip": .55, "card_flip": .45, "tap": .6, "whirr": .5, "zip": .5, "tiny_bell": .25,
        "unwind": .4, "blink": .28, "click": .3, "stand": .72, "bead": .55, "flick": .3, "step": .35, "heart_pop": .42, "chalk": .4,
        "sparkle": .3, "thump": .55, "swish": .4, "slide_whistle": .3, "yawn": .32, "crumple": .5, "roll": .55, "tick": .35,
        "zipper": .4, "wilt": .32, "flutter": .45, "curtain": .5, "stamp": .5, "balloon": .35}
MIX = {"music": .42, "sfx": .6, "duck_db": -7}
