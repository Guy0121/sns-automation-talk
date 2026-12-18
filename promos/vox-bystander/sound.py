# vox-bystander — sound for style E. The whole score and the SFX library live in promos/studio/engine/e/score.py; this file only sets the PLAN
# (and may add film-only SFX). Contract with promos/studio/audio.py: music(m, events) -> (N, 2) 48 kHz, SFX, GAIN, MIX.
# Cues come from the film (main.js: L1..L8 + FILM.music in film/config.js; scenes: S.cue). Reference: engine/e/API.md §Sound.
import importlib.util
from pathlib import Path

_spec = importlib.util.spec_from_file_location("e_score", Path(__file__).resolve().parents[1] / "studio" / "engine" / "e" / "score.py")
E = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(E)

PLAN = {
    "preset": "tension",      # "bright" (vox-loss: G major, playful, build at L4, full at L5) | "tension" (vox-obey: E minor, uneasy, ticking clock)
    "transpose": 2,          # semitones, -5..+4 (whole score; SFX keep their pitch)
    "answer_line": 7,        # a drop at/after this line's start - 0.6 s is THE big drop
    # "tail_swell": True,    # lift the music after the last word (needed when > 1.5 s of music follows it; "tension" has it on)
}


def music(m, events):
    return E.score(m, events, PLAN)


SFX = dict(E.SFX)            # 56 recipes (E.SFX_DOC) + the 39 built into audio.py (E.BUILTIN_SFX)
GAIN = dict(E.GAIN)
MIX = dict(E.MIX)            # {"music": .55, "sfx": .58, "duck_db": -10}
