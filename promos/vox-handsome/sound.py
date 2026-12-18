# vox-handsome — sound for style E. The whole score and the SFX library live in promos/studio/engine/e/score.py; this file only sets the PLAN
# and adds one film-only SFX. Contract with promos/studio/audio.py: music(m, events) -> (N, 2) 48 kHz, SFX, GAIN, MIX.
# Cues come from the film (main.js: L1..L8 + FILM.music in film/config.js; scenes: S.cue). Reference: engine/e/API.md §Sound.
#
# Arc (bright = vox-loss, G major future-bass; a playful "the surprising truth" topic):
#   L1 intro (whisper: pad + music box)  ->  L2 groove (the photo experiment)  ->  L3 groove2 (+16th hats: the icons stack up)
#   ->  L4 build (filter opens + snare roll: the halo / gold pour)  ->  L5 full (salary towers, +5%)
#   ->  L6 stop on ところが + break (half-time, filtered) from もっと (the −9% loss)  ->  riser (last 1.6 s of L6)
#   ->  L7 stop (つまり, in silence) -> THE big drop on 答え (Gmaj9, the first tonic)  ->  L8 outro (loops into the intro)
#   tail_swell: 2.4 s of music follow the last word (D 45.81 s, last word ends 43.41 s), so the tail is lifted (API.md §Sound).
import importlib.util
from pathlib import Path

import numpy as np

_spec = importlib.util.spec_from_file_location("e_score", Path(__file__).resolve().parents[1] / "studio" / "engine" / "e" / "score.py")
E = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(E)

PLAN = {
    "preset": "bright",      # G major, playful, build at L4, full at L5 (the preset's own line map)
    "transpose": 0,
    "answer_line": 7,        # the drop on 答え (line 7) is THE big drop
    "tail_swell": True,      # > 1.5 s of music after the last word
}


def music(m, events):
    return E.score(m, events, PLAN)


SFX = dict(E.SFX)            # 56 recipes (E.SFX_DOC) + the 39 built into audio.py (E.BUILTIN_SFX)
GAIN = dict(E.GAIN)
MIX = dict(E.MIX)            # {"music": .55, "sfx": .58, "duck_db": -10}


# ---- film-only: 'halo' — a soft angelic "aah" chord (G major, G4 B4 D5 G5) swelling in and fading, for the halo of L4 (and L7).
# Additive voices: harmonics weighted by "a" vowel formants (~800 / 1200 / 2600 Hz), 5 Hz vibrato, spread in stereo. ~1.6 s.
def sfx_halo(ev):
    sr = E.SR
    dur = float(ev.get("dur") or 1.6)
    n = int(dur * sr)
    t = np.arange(n) / sr
    out = np.zeros((n, 2))
    env = np.minimum(1.0, t / 0.16) * np.exp(-np.maximum(0.0, t - 0.3) / 0.55) * np.minimum(1.0, (dur - t) / 0.08)
    for k, note in enumerate(["G4", "B4", "D5", "G5"]):
        f0 = E.hz(note)
        vib = 1 + 0.005 * np.sin(2 * np.pi * 5.1 * t + 1.3 * k) * np.minimum(1.0, t / 0.4)
        ph = 2 * np.pi * np.cumsum(f0 * vib) / sr
        sig = np.zeros(n)
        for h in range(1, 16):
            fh = f0 * h
            if fh > 7000:
                break
            wgt = np.exp(-((fh - 800) / 240) ** 2) + 0.6 * np.exp(-((fh - 1200) / 280) ** 2) + 0.22 * np.exp(-((fh - 2600) / 380) ** 2) + 0.12 / h
            sig += wgt * np.sin(h * ph + 0.7 * h * k)
        pan = (k - 1.5) * 0.3
        out[:, 0] += sig * (1 - pan)
        out[:, 1] += sig * (1 + pan)
    out *= env[:, None]
    air = E.hpf(E.noise(n), 5000) * np.minimum(1.0, t / 0.1) * np.exp(-t / 0.35) * 0.08
    out[:, 0] += air
    out[:, 1] += air
    out /= np.max(np.abs(out)) + 1e-9
    return out * 0.8


SFX["halo"] = sfx_halo
GAIN["halo"] = 0.3
