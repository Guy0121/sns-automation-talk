"""An understated original jazz cue underneath the paper newsroom."""
from pathlib import Path
import sys

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from p02a import Desk, close
from engine import SR


def main(m):
    desk = Desk(m)
    chords = (("F", "C"), ("Gm", "Dm"), ("Bb", "F"), ("C", "Gm"),
              ("Dm", "F"), ("Bb", "Gm"), ("F", "Dm"))
    for i, section in enumerate(chords):
        desk.play(i, section, thin=True, clav=i in (1, 4), motif=(), tail=False)
        start = m.b(desk.K[i])
        for j, note in enumerate(("C5", "A4", "F5", "G5" if i < 6 else "F5")):
            t = start + (.59 + j * .78) * m.beat
            if t < m.b(desk.K[i + 1]) - .17:
                desk.vb.append((t, note, .23, 58 - j * 3))
    hit = m.ev("quiet")
    desk.gap(hit - .32 * m.beat, hit)
    desk.gap(m.ev("siren") - .13, m.ev("siren") + .18)
    desk.gap(m.ev("news") - .06, m.ev("news") + .09)
    desk.hit(hit, "F", 64, .34, "F5")
    desk.climb([m.ev("dial") + .09 * i for i in range(3)], 65, 47, "pz", .24)
    desk.end()
    desk.done()
    for key, sample, gain, pan, rate in (
        ("alarm", "r02_wood5", -8, -.12, 1.05),
        ("hat", "p01_page3", -13, .13, .92),
        ("dial", "p01_click3", -14, -.09, 1.0),
        ("answer", "p01_letter1", -14, .14, 1.1),
        ("split", "p01_click3", -15, .08, .84),
        ("third", "p01_page3", -14, -.12, 1.16),
        ("quiet", "r02_wood5", -14, .06, .80),
        ("end", "p01_deskthud", -13, .04, 1.27),
    ):
        desk.wood(m.ev(key), gain, pan, rate, sample)
    # The little buzzer is distinct from the paper sounds and stays below the voice.
    time = np.arange(round(.13 * SR)) / SR
    envelope = np.exp(-5 * time) * np.sin(np.pi * np.minimum(1, time / .13)) ** 2
    buzzer = .028 * envelope * np.sin(2 * np.pi * (730 * time + 1000 * time ** 2))
    m.bus("buzzer", "sfx", duck=-2)
    m.put("buzzer", buzzer, m.ev("siren"), pan=-.12, hit="office buzzer")

    # The paper click belongs to the cut and finishes before “速報です”.
    m.foley("body", "p01_page3", m.ev("news"), gain=-14, pan=.06,
            dur=.046, fade=(.005, .012))
    close(m)
    for name, bus in m.B.items():
        if bus["group"] == "music":
            bus["gain"] -= 8 if name in ("ep", "vibes", "pizz") else 10
    m.master["clear"] = 17
