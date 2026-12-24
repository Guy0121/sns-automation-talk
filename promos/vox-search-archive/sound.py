"""Clip editing and asset binding for this film's Sound underscore and foley."""
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy.io import wavfile


AUDIO = Path(__file__).with_name("audio")
SAMPLE_RATE = 48000


@lru_cache(maxsize=None)
def read_clip(name):
    sample_rate, data = wavfile.read(AUDIO / f"{name}.wav")
    if sample_rate != SAMPLE_RATE or data.dtype != np.int16:
        raise ValueError(f"Expected a 48 kHz, PCM16 clip for {name}")
    return data.astype(np.float32) / 32768


def music(timeline, events):
    """Trim the score and edit its level around the joke and answer."""
    count = round(timeline["D"] * SAMPLE_RATE)
    source = read_clip("underscore")
    out = np.zeros((count, 2), np.float32)
    used = min(count, len(source))
    out[:used] = source[:used]
    t = np.arange(count) / SAMPLE_RATE
    start = timeline["lines"][4][0]
    answer = timeline["lines"][6][0]
    shape = np.interp(t, [0, .2, start-.12, start+.08, start+.55,
                         start+1.1, answer-.55, answer-.18, answer+.24],
                         [.07, .53, .72, .12, .12, .66, .78, .10, 1])
    out *= shape[:, None]
    # The generated take ends in silence. Bring in a short piece of its
    # opening before the final cut so the next play starts in the same space.
    bridge_start = max(0, count - round(.91 * SAMPLE_RATE))
    bridge_frames = count - bridge_start
    opening = round(.68 * SAMPLE_RATE)
    weight = np.clip(np.arange(bridge_frames) / (.26 * SAMPLE_RATE), 0, 1)
    bridge = source[opening:opening + bridge_frames]
    out[bridge_start:] = (out[bridge_start:] * (1 - weight[:, None])
                         + .59 * bridge * weight[:, None])
    return out


def play(name):
    return lambda event: read_clip(name)


SFX = {name: play(name) for name in ("key", "paper", "swipe", "stamp", "bin", "latch")}
GAIN = {"key": .25, "paper": .24, "swipe": .31, "stamp": .52, "bin": .37, "latch": .29}
MIX = {"music": .34, "sfx": .36, "duck_db": -12}
