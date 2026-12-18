# kit-regress-e — vox-obey's score through the shared E engine (promos/studio/engine/e/score.py): PLAN {"preset": "tension"} reproduces
# promos/vox-obey/sound.py sample-exactly (checked 2026-12-18). Contract with promos/studio/audio.py: music(m, events) -> (N, 2) 48 kHz, SFX, GAIN, MIX.
# Cues come from the film (main.js: L1..L8 + FILM.music in film/config.js; scenes: S.cue). Reference: engine/e/API.md §Sound.
import importlib.util
from pathlib import Path

_spec = importlib.util.spec_from_file_location("e_score", Path(__file__).resolve().parents[1] / "studio" / "engine" / "e" / "score.py")
E = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(E)

PLAN = {
    "preset": "tension",     # vox-obey = "tension"; "bright" (vox-loss: G major, playful, build at L4, full at L5) | "tension" (vox-obey: E minor, uneasy, ticking clock)
    "transpose": 0,          # semitones, -5..+4 (whole score; SFX keep their pitch)
    "answer_line": 7,        # a drop at/after this line's start - 0.6 s is THE big drop
    # "tail_swell": True,    # lift the music after the last word (needed when > 1.5 s of music follows it; "tension" has it on)
}


def music(m, events):
    return E.score(m, events, PLAN)


SFX = dict(E.SFX)            # 56 recipes (E.SFX_DOC) + the 39 built into audio.py (E.BUILTIN_SFX)
GAIN = dict(E.GAIN)
MIX = dict(E.MIX)            # {"music": .55, "sfx": .58, "duck_db": -10}

# film-only SFX: a function ev -> mono or stereo numpy array at 48 kHz (or (array, preroll_s)); give it a GAIN. Helpers from audio.py:
# from audio import *   (noise, lpf, hpf, bpf, partials, bells, glock, osc_saw, pan2, put, SR, hz ...)
# def sfx_my_boop(ev):
#     import numpy as np
#     n = int(0.2 * E.SR); t = np.arange(n) / E.SR
#     return np.sin(2 * np.pi * E.hz("E6") * t) * np.exp(-t / 0.05) * 0.6
# SFX["my_boop"] = sfx_my_boop; GAIN["my_boop"] = 0.3
