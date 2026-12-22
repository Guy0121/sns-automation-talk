# vox-pay-per-view — sound for style E. The whole score and the SFX library live in promos/studio/engine/e/score.py; this file only sets the PLAN
# (and may add film-only SFX). Contract with promos/studio/audio.py: music(m, events) -> (N, 2) 48 kHz, SFX, GAIN, MIX.
# Cues come from the film (main.js: L1..L8 + FILM.music in film/config.js; scenes: S.cue). Reference: engine/e/API.md §Sound.
import importlib.util
from pathlib import Path

_spec = importlib.util.spec_from_file_location("e_score", Path(__file__).resolve().parents[1] / "studio" / "engine" / "e" / "score.py")
E = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(E)

PLAN = {
    "preset": "bright",      # "bright" (vox-loss: G major, playful, build at L4, full at L5) | "tension" (vox-obey: E minor, uneasy, ticking clock)
    "transpose": 2,          # semitones, -5..+4 (whole score; SFX keep their pitch)
    "answer_line": 7,        # a drop at/after this line's start - 0.6 s is THE big drop
    # "tail_swell": True,    # lift the music after the last word (needed when > 1.5 s of music follows it; "tension" has it on)
}


def music(m, events):
    return E.score(m, events, PLAN)


SFX = dict(E.SFX)            # 56 recipes (E.SFX_DOC) + the 39 built into audio.py (E.BUILTIN_SFX)
GAIN = dict(E.GAIN)
MIX = dict(E.MIX)            # {"music": .55, "sfx": .58, "duck_db": -10}

# Soft double chime for the photo shop's cash register.
import numpy as np


def register(ev):
    t = np.arange(int(.43 * E.SR)) / E.SR
    semitones = ev.get("pitch", 0)
    def note(offset, frequency, volume):
        u = np.maximum(t - offset, 0)
        freq = frequency * 2 ** (semitones / 12)
        return volume * np.minimum(u * 900, 1) * np.exp(-u / .095) * (
            np.sin(2 * np.pi * freq * u) + .19 * np.sin(2 * np.pi * freq * 2.01 * u)
        )
    return note(0, 1047, .52) + note(.085, 1568, .4)


SFX["photo_register"] = register
GAIN["photo_register"] = .26
MIX.update(music=.46, sfx=.42)
