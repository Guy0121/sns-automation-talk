# vox-sunk — sound for style E. The whole score and the SFX library live in promos/studio/engine/e/score.py; this file only sets the PLAN
# (and may add film-only SFX). Contract with promos/studio/audio.py: music(m, events) -> (N, 2) 48 kHz, SFX, GAIN, MIX.
# Cues come from the film (main.js: L1..L8 + FILM.music in film/config.js; scenes: S.cue). Reference: engine/e/API.md §Sound.
import importlib.util
from pathlib import Path
import numpy as np

_spec = importlib.util.spec_from_file_location("e_score", Path(__file__).resolve().parents[1] / "studio" / "engine" / "e" / "score.py")
E = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(E)

PLAN = {
    "preset": "bright",      # funny buffet: bright G major. The twist (line 5) is a cold half-time shower via the 'stop' + 'break' cues (config.js)
    "transpose": 0,          # semitones, -5..+4 (whole score; SFX keep their pitch)
    "answer_line": 7,        # a drop at/after this line's start - 0.6 s is THE big drop
    # the twist is line 5 (the preset's default maps L5 to "full"): stop at the line start, break under 時間や手間, riser out of line 6
    "line_sections": [["L2", "groove"], ["L3", "groove2"], ["L4", "build"]],
    "tail_swell": True,      # D - last word = 2.4 s of music after the voice: lift it, then loop into the whisper intro
}


# 語りに被って声より大きかった効果音（check.py の指摘、2026-12-25）を、その区間だけ下げる：(始, 終, 倍率)
VOICE_CLEAR = [(.40, .78, .16), (3.1, 3.32, .22), (4.82, 5.12, .14), (17.28, 17.57, .22), (23.0, 23.27, .08), (26.5, 26.77, .25), (27.0, 27.27, .4), (27.65, 28.75, .10), (29.0, 29.55, .5), (29.55, 29.88, .2)]


def clear_voice(events):
    for e in events:
        for a, b, g in VOICE_CLEAR:
            if a <= e["t"] <= b and not e.get("_c"): e["gain"] = e.get("gain", 1) * g; e["_c"] = 1


def music(m, events):
    clear_voice(events)
    return E.score(m, events, PLAN)


SFX = dict(E.SFX)            # 56 recipes (E.SFX_DOC) + the 39 built into audio.py (E.BUILTIN_SFX)
GAIN = dict(E.GAIN)
MIX = dict(E.MIX)            # {"music": .55, "sfx": .58, "duck_db": -10}
MIX.update({"music": .55, "sfx": .85})   # sfx lifted: the bus is normalised to its own peak, see GAIN below

# film-only SFX: a function ev -> mono or stereo numpy array at 48 kHz (or (array, preroll_s)); give it a GAIN. Helpers from audio.py:
# from audio import *   (noise, lpf, hpf, bpf, partials, bells, glock, osc_saw, pan2, put, SR, hz ...)
# def sfx_my_boop(ev):
#     import numpy as np
#     n = int(0.2 * E.SR); t = np.arange(n) / E.SR
#     return np.sin(2 * np.pi * E.hz("E6") * t) * np.exp(-t / 0.05) * 0.6
# SFX["my_boop"] = sfx_my_boop; GAIN["my_boop"] = 0.3


# ---- film-only SFX (vox-sunk) -------------------------------------------------------------------------------------------
import numpy as np
from audio import noise, lpf, hpf, bpf, partials, pan2, SR, hz


def sfx_plate_clink(ev):
    """ceramic plates touching: 3 quick pings (stack wobbles). ev: pitch (semitones), dur 0.5."""
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    k = 2 ** (float(ev.get("pitch") or 0) / 12)
    x = np.zeros(n)
    for j, (dt, f, v) in enumerate(((0.0, 2350, 1.0), (0.085, 2960, 0.8), (0.17, 2600, 0.6))):
        i = int(dt * SR)
        m = n - i
        tt = t[:m]
        x[i:] += (np.sin(2 * np.pi * f * k * tt) * 0.6 + np.sin(2 * np.pi * f * k * 2.32 * tt) * 0.22) * np.exp(-tt / 0.05) * v
        x[i:] += hpf(noise(m), 4000) * np.exp(-tt / 0.004) * 0.25 * v
    return x * 0.8


def sfx_cold_drizzle(ev):
    """the twist's small cold shower: soft hiss + sparse drops + a short chilly downward 'brr'. ev: dur (1.6)."""
    dur = float(ev.get("dur") or 1.6)
    n = int(dur * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(77)
    hiss = bpf(noise(n), 3500, 9500) * 0.06 * np.minimum(t / 0.15, 1) * np.exp(-np.maximum(t - dur * 0.6, 0) / (dur * 0.25))
    x = hiss.copy()
    for tt in np.sort(rng.uniform(0.05, dur * 0.9, int(dur * 14))):
        i = int(tt * SR)
        m = min(int(0.09 * SR), n - i)
        if m <= 0:
            continue
        f = rng.uniform(1700, 3300)
        x[i:i + m] += np.sin(2 * np.pi * f * t[:m]) * np.exp(-t[:m] / 0.012) * rng.uniform(0.05, 0.16)
    glide = np.sin(2 * np.pi * np.cumsum(np.linspace(420, 190, n)) / SR) * np.exp(-t / 0.35) * 0.22 * (1 + 0.4 * np.sin(2 * np.pi * 7 * t))
    return lpf(x + glide, 9000)


def sfx_gulp(ev):
    """a stuffed 'gulp': a falling blip + throat click."""
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(260 * np.exp(-t / 0.08) + 90) / SR
    return np.sin(ph) * np.exp(-t / 0.09) * 0.7 + lpf(noise(n), 700) * np.exp(-t / 0.01) * 0.5


for _n, _f, _g in (("plate_clink", sfx_plate_clink, 0.3), ("cold_drizzle", sfx_cold_drizzle, 0.45), ("gulp", sfx_gulp, 0.35)):
    SFX[_n] = _f
    GAIN[_n] = _g


GAIN["freeze_hit"] = 0.30     # the stop hit at ところが/つまり answer set the SFX bus peak; lighter = every other SFX gets louder after normalisation
GAIN["whoosh"] = 0.22         # camera whips at every line start sat up to 17 dB over the voice once the bus was lifted
