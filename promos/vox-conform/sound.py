# vox-conform — sound for style E. The whole score and the SFX library live in promos/studio/engine/e/score.py; this file only sets the PLAN
# and adds three film-only SFX. Contract with promos/studio/audio.py: music(m, events) -> (N, 2) 48 kHz, SFX, GAIN, MIX.
# Cues come from the film (main.js: L1..L8 + FILM.music in film/config.js; scenes: S.cue). Reference: engine/e/API.md §Sound.
#
# Score: preset "tension" (vox-obey: E minor Em9 Cmaj7 Am9 B7sus with a ticking-clock rim) — the topic is peer pressure, uneasy until
# the answer. Sections: intro (L1 whisper) -> groove (L2) -> groove2 (L3) -> build (L4, FILM.music) -> stop on ところが (L5) -> warm
# groove on 正しい答え (the ally) -> break on 仲間外れ (L6, the fear) -> riser -> stop (つまり答えは) -> THE big drop on ひとり (Gmaj9, the
# first tonic of the film) -> outro (L8) that loops into the intro.
#
# Film-only SFX (S.sfx(name, t, params)):
#   nod      soft wooden "tok" with a low pitch dip — pegs nodding in unison on the beat (pitch: semitones)
#   deflate  rubbery squeak sliding down + air hiss (0.5 s) — the 「？」 over the hero shrinks away
#   thunk    an arrow (or a pointing hand) lands on a bar: short whoosh-in + wooden thunk (pitch: semitones)
import importlib.util
from pathlib import Path

import numpy as np

_spec = importlib.util.spec_from_file_location("e_score", Path(__file__).resolve().parents[1] / "studio" / "engine" / "e" / "score.py")
E = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(E)

PLAN = {
    "preset": "tension",     # E minor, ticking clock, G major answer
    "transpose": 0,
    "answer_line": 7,        # the drop on ひとり (line 7) is THE big drop
}


def music(m, events):
    return E.score(m, events, PLAN)


SFX = dict(E.SFX)            # 56 recipes (E.SFX_DOC) + the 39 built into audio.py (E.BUILTIN_SFX)
GAIN = dict(E.GAIN)
MIX = dict(E.MIX)            # {"music": .55, "sfx": .58, "duck_db": -10}

SR = E.SR


def sfx_nod(ev):
    p = ev.get("pitch", 0)
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    knock = E.bpf(E.noise(n), 700, 2600) * np.exp(-t / 0.006)
    f = 420 * 2 ** (p / 12) * (1 - 0.18 * (1 - np.exp(-t / 0.03)))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.002) * np.exp(-t / 0.045)
    return (knock * 0.55 + body * 0.75) * 0.9


def sfx_deflate(ev):
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    u = t / t[-1]
    f = 1250 * 2 ** (-2.2 * u ** 1.3) * (1 + 0.06 * np.sin(2 * np.pi * 23 * t))
    squeak = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    env = np.minimum(1, t / 0.015) * (1 - u) ** 1.4
    air = E.bpf(E.noise(n), 1500, 6000) * env * 0.35
    return (squeak * env * 0.55 + air) * 0.8


def sfx_thunk(ev):
    p = ev.get("pitch", 0)
    pre = 0.08
    n = int((pre + 0.25) * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    k0 = int(pre * SR)
    rush = E.bpf(E.noise(k0), 1200, 5000) * np.linspace(0, 1, k0) ** 2 * 0.35
    x[:k0] += rush
    tt = t[k0:] - pre
    f = 220 * 2 ** (p / 12) * (1 + 0.8 * np.exp(-tt / 0.012))
    x[k0:] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.06) * 0.8 + E.bpf(E.noise(n - k0), 400, 1600) * np.exp(-tt / 0.01) * 0.6
    return x * 0.85, pre


SFX["nod"] = sfx_nod
GAIN["nod"] = 0.30
SFX["deflate"] = sfx_deflate
GAIN["deflate"] = 0.30
SFX["thunk"] = sfx_thunk
GAIN["thunk"] = 0.36
