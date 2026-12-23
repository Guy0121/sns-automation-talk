"""法廷の時計と木づち。音源はすべてプログラムで合成。"""
import importlib.util
from pathlib import Path
import numpy as np

spec = importlib.util.spec_from_file_location("e_score", Path(__file__).resolve().parents[1] / "studio" / "engine" / "e" / "score.py")
E = importlib.util.module_from_spec(spec)
spec.loader.exec_module(E)

PLAN = {"preset": "tension", "transpose": -2, "answer_line": 7, "tail_swell": True}


def music(m, events):
    return E.score(m, events, PLAN)


def gavel(ev):
    # A short hardwood tap, with the body of the bench ringing beneath.
    t = np.arange(16800) / 48000
    rng = np.random.default_rng(71)
    x = rng.normal(0, .23, len(t)) * np.exp(-t * 265)
    for hz, amp, decay in [(154, .32, 32), (483, .34, 55), (909, .25, 46), (1946, .19, 62)]:
        x += amp * np.sin(2*np.pi*hz*t) * np.exp(-t * decay)
    x[3400:] += .23*x[:-3400]
    return x.astype(np.float32)


SFX = dict(E.SFX, gavel=gavel)
GAIN = dict(E.GAIN, gavel=.46)
MIX = dict(E.MIX, music=.43, sfx=.43, duck_db=-12)
