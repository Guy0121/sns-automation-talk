"""切符を机に置く小さな音と、紙の動きに合わせたクール・ジャズ。"""

from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from p02a import Desk, close


def main(mix):
    desk = Desk(mix)
    sections = (
        ("Dm", "Bb"), ("F", "C", "Dm"), ("Gm", "A"),
        ("Dm", "Bb", "F"), ("Gm", "Dm"), ("Bb", "A"),
        ("Dm", "Gm"), ("F", "Dm"),
    )
    for index, chords in enumerate(sections):
        desk.play(index, chords, thin=index in (2, 4, 5, 6), clav=index in (1, 7),
                  motif=(0,) if index in (0, 1, 4, 7) else ())
    reveal = mix.ev("reveal")
    desk.gap(reveal - mix.beat * .6, reveal)
    desk.hit(reveal, "Dm", 86, .48, "F5")
    desk.climb([mix.ev("grow") + i * mix.beat / 6 for i in range(3)], 62, 50, "xv", .26)
    desk.climb([mix.ev("loss") + i * mix.beat / 5 for i in range(4)], 57, 60, "pz", .30)
    desk.end()
    desk.done()

    for event, sample, gain, pan, rate in (
        ("missing", "p01_carriage", -10, .05, .81),
        ("grow", "p01_letter1", -8, -.14, .91),
        ("stall", "p01_loafer2", -11, -.11, .9),
        ("loss", "r02_wood5", -10, .18, .73),
        ("distress", "p01_chalktap3", -13, -.14, 1.03),
        ("reveal", "r02_wood5", -10, .05, 1.16),
        ("search", "p01_click3", -11, .17, .95),
        ("ticket", "p01_page3", -6, -.09, .91),
    ):
        desk.wood(mix.ev(event), gain, pan, rate, sample)
    for number, cut in enumerate(mix.spec["cuts"]):
        desk.page(cut - .17, cut + .05, .10 if number % 2 else -.10, number + 3)
    close(mix)
