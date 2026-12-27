"""P01-A の小編成と、給与明細の診察室の効果音。"""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from p01a import Radio, hole, secs, strike


OPENING = [("Am", "C5 . E5 D5"), ("Dm", "A4 D5 C5 ."), ("E7", "B4 - G#4 B4")]
EVIDENCE = [("F", "C5 . A4 ."), ("Dm", "A4 F5 E5 ."), ("Am2", "E5 . G5 A5")]
DIAGNOSIS = [("F", "A4 . C5 F5"), ("G7", "D5 - B4 ."), ("C", "E5 . G5 C5")]


def main(mix):
    radio = Radio(mix)
    sections = secs(mix)
    for index, section in enumerate(sections):
        theme = OPENING if index < 2 else EVIDENCE if index < 6 else DIAGNOSIS
        band = "dark" if index in (4, 5) else "light" if index in (0, 2, 3) else "full"
        end = max(0, section.n - 2) if index == len(sections) - 1 else section.n
        radio.fill(section, theme, a=0, z=end, i0=index % 3, band=band, tune="vibes" if index in (2, 3) else "clar", vel=-6)
    radio.end(sections[-1])

    collapse = mix.ev("deflate")
    for i, note in enumerate(("E5", "C5", "A4", "F4", "D4")):
        radio.mar.append((collapse + .06 * i, note, .16, 72 - i * 4))
    radio.hit(mix.ev("ruler"), "F", 74, .65)
    radio.done()

    cues = (
        ("deflate", "p01_cloth", -4, -.22, .81),
        ("unchanged", "p01_chalktap1", -3, .12, .92),
        ("notice", "p01_click3", -4, .21, .93),
        ("draw", "p01_deskthud", -6, -.12, .85),
        ("drop", "p01_woodhit", -2, -.2, .63),
        ("flat", "p01_click1", -7, .25, .78),
        ("ruler", "p01_woodhit", -4, .10, 1.14),
        ("bandage", "p01_page3", -1, .10, .88),
    )
    for event, sound, gain, pan, rate in cues:
        strike(mix, "desk", sound, mix.ev(event), gain, pan, rate)
    for index, section in enumerate(sections[1:]):
        radio.page(section.a + .05, -7 - index % 3)
    for event, reduction in (("drop", -15), ("flat", -12), ("ruler", -17)):
        time = mix.ev(event)
        hole(mix, radio.band, time - .17, time, reduction, .025)
