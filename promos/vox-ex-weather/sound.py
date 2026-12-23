# vox-ex-weather — sound for style E. The whole score and the SFX library live in promos/studio/engine/e/score.py; this file only sets the PLAN
# (and may add film-only SFX). Contract with promos/studio/audio.py: music(m, events) -> (N, 2) 48 kHz, SFX, GAIN, MIX.
# Cues come from the film (main.js: L1..L8 + FILM.music in film/config.js; scenes: S.cue). Reference: engine/e/API.md §Sound.
import importlib.util
from pathlib import Path

_spec = importlib.util.spec_from_file_location("e_score", Path(__file__).resolve().parents[1] / "studio" / "engine" / "e" / "score.py")
E = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(E)

PLAN = {
    "preset": "bright",      # "bright" (vox-loss: G major, playful, build at L4, full at L5) | "tension" (vox-obey: E minor, uneasy, ticking clock)
    "transpose": -1,          # semitones, -5..+4 (whole score; SFX keep their pitch)
    "answer_line": 7,        # a drop at/after this line's start - 0.6 s is THE big drop
    # "tail_swell": True,    # lift the music after the last word (needed when > 1.5 s of music follows it; "tension" has it on)
}


def music(m, events):
    return E.score(m, events, PLAN)


SFX = dict(E.SFX)            # 56 recipes (E.SFX_DOC) + the 39 built into audio.py (E.BUILTIN_SFX)
GAIN = dict(E.GAIN)
MIX = dict(E.MIX)            # {"music": .55, "sfx": .58, "duck_db": -10}

import numpy as np


def drip(ev):
    t = np.arange(9600) / 48000
    f = 580 * 2**(ev.get('pitch', 0)/12)
    return (.6*np.sin(2*np.pi*f*(t + 3*t*t)) * (1-np.exp(-t*690)) * np.exp(-t*38)).astype(np.float32)


def news(ev):
    t = np.arange(25920) / 48000
    out = np.zeros_like(t)
    for i, hz in enumerate((784, 988, 1175)):
        x = np.maximum(0, t-.125*i)
        out += .35*np.sin(2*np.pi*hz*x)*np.exp(-x*13)
    return out.astype(np.float32)


SFX.update(drip=drip, news=news)
GAIN.update(drip=.19, news=.39)
MIX.update(music=.45, sfx=.46, duck_db=-11)
