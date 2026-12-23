# vox-split-bill — sound for style E. The whole score and the SFX library live in promos/studio/engine/e/score.py; this file only sets the PLAN
# (and may add film-only SFX). Contract with promos/studio/audio.py: music(m, events) -> (N, 2) 48 kHz, SFX, GAIN, MIX.
# Cues come from the film (main.js: L1..L8 + FILM.music in film/config.js; scenes: S.cue). Reference: engine/e/API.md §Sound.
import importlib.util
from pathlib import Path

_spec = importlib.util.spec_from_file_location("e_score", Path(__file__).resolve().parents[1] / "studio" / "engine" / "e" / "score.py")
E = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(E)

PLAN = {
    "preset": "bright",      # G major future-bass (playful): intro L1 -> groove L2 -> groove2 L3 -> build L4; the twist is L5 (config.js: stop + break), drop on L7
    "transpose": 0,          # semitones, -5..+4 (whole score; SFX keep their pitch)
    "answer_line": 7,        # a drop at/after this line's start - 0.6 s is THE big drop (L7: 得は自分 at 30.67 s)
    "tail_swell": True,      # 2.4 s of music follows the last word (40.02 -> 42.42): lift it, then it loops into the whisper intro
}


def music(m, events):
    return E.score(m, events, PLAN)


SFX = dict(E.SFX)            # 56 recipes (E.SFX_DOC) + the 39 built into audio.py (E.BUILTIN_SFX)
GAIN = dict(E.GAIN)
MIX = dict(E.MIX)            # {"music": .55, "sfx": .58, "duck_db": -10}

# ---- film-only SFX (a bill-splitting restaurant: plates, a receipt printer). Helpers come from audio.py (noise, bpf, hpf, lpf, partials, put, SR, hz ...)
import numpy as np


def sfx_plate_clink(ev):
    """a ceramic plate set on a stack: tiny clunk + a bright 'ting' (note: any note name; walk it per plate)"""
    f = E.hz(ev.get("note") or "E6")
    n = int(0.45 * E.SR)
    t = np.arange(n) / E.SR
    clunk = E.bpf(E.noise(n), 900, 3800) * np.exp(-t / 0.006) * 0.7 + np.sin(2 * np.pi * 330 * t) * np.exp(-t / 0.02) * 0.35
    ting = (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.05)) * np.exp(-t / 0.11) * 0.38
    return clunk + ting


def sfx_receipt_print(ev):
    """a till printer chattering while the paper comes out (dur seconds, rising a little), ends with a tear 'zip'"""
    dur = max(0.4, ev.get("dur", 0) or 1.0)
    n = int((dur + 0.15) * E.SR)
    x = np.zeros(n)
    N = int(dur * 34)
    for i in range(N):
        u = i / max(1, N - 1)
        m = int(0.016 * E.SR)
        e = np.exp(-np.arange(m) / E.SR / 0.0035)
        f = 2300 + 1400 * u
        tt = np.arange(m) / E.SR
        E.put(x, (E.bpf(E.noise(m), 1500, 6500) * 0.5 + np.sin(2 * np.pi * f * tt) * 0.28) * e * (0.55 + 0.45 * ((i * 5) % 3) / 2), dur * (u ** 0.9))
    t = np.arange(n) / E.SR
    zip_ = E.bpf(E.noise(n), 2500, 9000) * np.exp(-((t - dur) / 0.05) ** 2) * 0.6
    return x * 0.8 + zip_


SFX["plate_clink"] = sfx_plate_clink
GAIN["plate_clink"] = 0.26
SFX["receipt_print"] = sfx_receipt_print
GAIN["receipt_print"] = 0.3
