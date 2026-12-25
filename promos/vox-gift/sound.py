# vox-gift — sound for style E. Score = the shared "bright" preset (engine/e/score.py) + a film-only winter layer: sleigh bells on the beat and a few
# glockenspiel notes (original figure in the score's own G major harmony; no existing Christmas song is quoted).
# Contract with promos/studio/audio.py: music(m, events) -> (N, 2) 48 kHz, SFX, GAIN, MIX. Cues come from the film (config.js FILM.music + scenes).
import importlib.util
import json
from pathlib import Path

import numpy as np

_spec = importlib.util.spec_from_file_location("e_score", Path(__file__).resolve().parents[1] / "studio" / "engine" / "e" / "score.py")
E = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(E)

from audio import noise, lpf, hpf, bpf, partials, glock, marimba, pan2, put, impact, reverb, SR, hz  # noqa: E402

PLAN = {
    "preset": "bright",
    "transpose": 0,
    "answer_line": 7,        # THE big drop: 高いほど喜ばれるとは限らない (cue in config.js)
    # intro L1 (whisper) -> groove L2 -> build L3 (up the heart stairs) -> stop/break L4 (the staircase falls flat) -> warm L5 -> groove2 L6 -> L7 drop
    "line_sections": [["L2", "groove"], ["L3", "build"], ["L6", "groove2"]],
    "tail_swell": True,
}

# SFX that sat on the voice in check.py: (from s, to s, factor). Story seconds of THIS narration; re-measure when the narration changes.
VOICE_CLEAR = [(29.45, 29.80, .5)]


def clear_voice(events):
    for e in events:
        for a, b, g in VOICE_CLEAR:
            if a <= e["t"] <= b and not e.get("_c"):
                e["gain"] = e.get("gain", 1) * g
                e["_c"] = 1


def _bells(vel=1.0, dec=0.075, seed=0):
    """one shake of sleigh bells: a handful of tiny inharmonic jingles + air."""
    n = int(0.34 * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(100 + seed)
    x = np.zeros(n)
    for f in (4180, 4730, 5390, 6120, 6890, 7710, 8630):
        d = int(rng.uniform(0, 0.014) * SR)
        x[d:] += np.sin(2 * np.pi * f * rng.uniform(0.992, 1.008) * t[:n - d] + rng.uniform(0, 6)) * np.exp(-t[:n - d] / (dec * rng.uniform(0.6, 1.3))) * rng.uniform(0.5, 1)
    x = x / 4 + hpf(noise(n), 7000) * np.exp(-t / 0.03) * 0.12
    return x * vel


def music(m, events):
    clear_voice(events)
    base = np.asarray(E.score(m, events, PLAN), dtype=float)
    N, D, beat = len(base), m["D"], 60 / m["bpm"]
    lay = np.zeros((N + SR * 2, 2))
    L = m["lines"]
    cues = sorted(((c["t"], c["name"]) for c in m["cues"]))
    lv = {"L1": .55, "L2": .75, "L3": .8, "L4": 0, "L5": .6, "L6": .7, "L7": 0, "L8": .55, "stop": 0, "break": 0, "resume": .6, "drop": 1.0, "outro": .55}
    k = 0
    while k * beat / 2 < D:
        t = k * beat / 2
        cur = .55
        for ct, cn in cues:
            if ct <= t + .01 and cn in lv:
                cur = lv[cn]
        if cur:
            v = (1.0, .32, .62, .4)[k % 4] * cur
            put(lay, pan2(_bells(v, seed=k % 7), .22 if k % 2 else -.12), t, .11)
        k += 1
    # glockenspiel answers in the gaps between lines (2-3 notes, chord tones of G major)
    figs = (("B5", "D6", "G6"), ("D6", "E6", "B5"), ("G5", "B5", "D6"), ("E6", "D6"), ("A5", "D6", "F#6"), ("B5", "G6"), ("D6", "G6", "B6"))
    for i in range(len(L)):
        if i in (2, 5):          # before the twist and before the answer: leave the riser / silence alone
            continue
        t0 = round((L[i][1] - .12) / (beat / 4)) * (beat / 4)
        for j, nn in enumerate(figs[i % len(figs)]):
            put(lay, pan2(glock(hz(nn), 1.0, .5), -.25 + .25 * j), t0 + j * beat / 4, .16)
    pk = np.abs(base).max() or 1
    return base + reverb(lay, "room", .25)[:N] * pk


SFX = dict(E.SFX)
GAIN = dict(E.GAIN)
MIX = dict(E.MIX)
MIX.update({"music": .55, "sfx": .72})


# ---- film-only SFX ------------------------------------------------------------------------------------------------------
def sfx_sleigh(ev):              # a little run of sleigh bells over dur
    dur = float(ev.get("dur") or 0.8)
    x = np.zeros(int((dur + .5) * SR))
    k = 0
    while k * .125 < dur:
        put(x, _bells((1, .45, .7, .45)[k % 4] * (1 - .6 * k * .125 / dur), seed=k), k * .125)
        k += 1
    return x


def sfx_gold_ting(ev):           # a rich golden ting (big gift)
    n = int(.9 * SR)
    t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / d) * a for f, d, a in ((1568, .35, .5), (2349, .28, .4), (3136, .2, .3), (4699, .12, .18))) * .7


def sfx_lid_pop(ev):             # cork-like pop + paper rustle
    p = 2 ** (float(ev.get("pitch") or 0) / 12)
    n = int(.25 * SR)
    t = np.arange(n) / SR
    pop = np.sin(2 * np.pi * np.cumsum((380 + 700 * np.exp(-t / .012)) * p) / SR) * np.exp(-t / .035)
    return pop * .8 + bpf(noise(n), 2500, 7000) * np.exp(-t / .05) * .2


def sfx_soap_pop(ev):            # a soap bubble bursts: tiny snap, wet blip, falling sparkle
    n = int(.6 * SR)
    t = np.arange(n) / SR
    x = hpf(noise(n), 3000) * np.exp(-t / .006) * .7 + np.sin(2 * np.pi * np.cumsum(500 + 1500 * np.exp(-t / .02)) / SR) * np.exp(-t / .04) * .7
    for j, nn in enumerate(("D7", "B6", "G6", "E6")):
        put(x, partials(hz(nn), (1, 2.7), (.5, .15), (.09, .05), .3, .35), .05 + .055 * j)
    return x[:n]


def sfx_mallet(ev):              # one soft marimba + glock note
    f = hz(ev.get("note") or "G5")
    a, b = marimba(f / 2, .6, .8), glock(f, .6, .25)
    x = np.zeros(max(len(a), len(b)))
    x[:len(a)] += a
    x[:len(b)] += b
    return x


def sfx_fanfare(ev):             # champion on the heart stairs: toy ta-da (G - B - D stacked on plucky saws)
    x = np.zeros(int(1.0 * SR))
    for dt, notes, d in ((0, ("G4", "B4", "D5"), .10), (.14, ("G4", "D5", "G5", "B5"), .34)):
        for nn in notes:
            n = int((d + .25) * SR)
            t = np.arange(n) / SR
            f = hz(nn)
            v = lpf(2 * ((f * t) % 1) - 1, 2600) * np.minimum(1, t / .008) * np.exp(-np.maximum(t - d, 0) / .07)
            put(x, v * .22, dt)
    return x


def sfx_record_stop(ev):         # the music is yanked off: a falling tape slide
    n = int(.42 * SR)
    t = np.arange(n) / SR
    f = 520 * np.exp(-t / .13) + 45
    return lpf(np.sin(2 * np.pi * np.cumsum(f) / SR) * .6 + bpf(noise(n), 700, 2600) * .25, 3500) * np.minimum(1, t / .005) * (1 - t / t[-1])


def sfx_clunk_flat(ev):          # the staircase falls flat: five blocks land as one, wood + low body
    n = int(.8 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(62 + 130 * np.exp(-t / .025)) / SR) * np.exp(-t / .16)
    for j, f in enumerate((310, 365, 280, 410, 335)):
        i = int(j * .009 * SR)
        x[i:] += np.sin(2 * np.pi * f * t[:n - i]) * np.exp(-t[:n - i] / .045) * .3
    return (x + bpf(noise(n), 500, 3200) * np.exp(-t / .02) * .5) * .8


def sfx_ding(ev):                # a small flat 'ding': level!
    return partials(hz("D6"), (1, 2.76, 5.4), (.6, .2, .08), (.3, .15, .06), .8, .8)


for _n, _f, _g in (("sleigh", sfx_sleigh, .16), ("gold_ting", sfx_gold_ting, .2), ("lid_pop", sfx_lid_pop, .26), ("soap_pop", sfx_soap_pop, .34), ("mallet", sfx_mallet, .3),
                   ("fanfare", sfx_fanfare, .34), ("record_stop", sfx_record_stop, .4), ("clunk_flat", sfx_clunk_flat, .5), ("ding", sfx_ding, .24)):
    SFX[_n] = _f
    GAIN[_n] = _g
GAIN["freeze_hit"] = .30         # lighter stop hit: the bus is normalised to its own peak
GAIN["whoosh"] = .22             # camera whips at every line start stay under the voice
