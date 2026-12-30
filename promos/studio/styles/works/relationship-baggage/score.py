"""An original cool-jazz cue and the thumps of a moving box."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from p02a import Desk, close


def main(m):
    desk = Desk(m)
    sections = [
        ("Gm", "C"), ("Bb", "F", "Gm"), ("Dm", "Gm"), ("C", "F", "Dm"),
        ("Bb", "Gm", "A"), ("Gm", "C"), ("Bb", "Dm"),
    ]
    for i, chords in enumerate(sections):
        desk.play(i, chords, thin=i in (2, 3, 5), clav=i in (1, 6), motif=(), ride=i in (1, 4))
        start = m.b(desk.K[i])
        pitches = ("D5", "G4", "A4", "C5")
        for j, pitch in enumerate(pitches):
            offset = (.42, .84, 1.58, 2.78)[j] * m.beat
            if start + offset < m.b(desk.K[i + 1]) - .10:
                desk.vb.append((start + offset, pitch, .25, 66 - j * 3))
    reverse = m.ev("reverse")
    desk.gap(reverse - .33 * m.beat, reverse)
    desk.hit(reverse, "Gm", 70, .4, "D5")
    desk.climb([m.ev("survey") + .10 * i for i in range(4)], 60, 50, "pz", .22)
    desk.end()
    desk.done()
    for tag, sample, gain, pan, rate in (
        ("land", "p01_deskthud", -9, .05, 1.0),
        ("label", "p01_page3", -13, -.17, 1.05),
        ("survey", "p01_click3", -15, .12, .86),
        ("high", "r02_wood5", -14, -.13, .95),
        ("low", "r02_wood5", -14, .18, 1.17),
        ("reverse", "p01_page3", -14, .02, 1.03),
        ("clue", "p01_letter1", -15, -.15, 1.12),
        ("stamp", "p01_deskthud", -13, .08, 1.20),
    ):
        desk.wood(m.ev(tag), gain, pan, rate, sample)
    for i, t in enumerate(m.spec["cuts"]):
        desk.page(t - .15, t + .03, -.12 if i % 2 else .12, i + 9)
    close(m)

    # Keep the report's last syllables clear when the sections change.
    lines = m.spec["phrases"]
    changes = [(0, 0)]
    for i, phrase in enumerate(lines):
        tail = phrase["t1"]
        after = min(m.D, tail + .25)
        if i + 1 < len(lines):
            after = min(after, lines[i + 1]["t0"] - .04)
        changes.extend(((max(0, tail - .81), 0), (max(0, tail - .62), 1),
                        (tail + .055, 1), (after, 0)))
    for bus, depth in (("brush", -24), ("kick", -20), ("ride", -18), ("bass", -10),
                       ("ep", -8), ("vibes", -10), ("clav", -13), ("page", -7), ("body", -6)):
        m.ride(bus, [(t, depth * weight) for t, weight in changes])

    # Leave space on each cut for the next line's first words.
    starts = [(0, 0)]
    for section in m.spec["cuts"]:
        starts.extend(((section - .23, 0), (section - .10, 1),
                       (section + .61, 1), (section + .83, 0)))
    for bus, depth in (("brush", -20), ("kick", -19), ("ride", -15), ("bass", -13),
                       ("ep", -6), ("page", -15)):
        old = tuple(m.B[bus]["ride"])
        points = sorted({t for t, _ in old} | {t for t, _ in starts})
        def gain(t, curve):
            left = curve[0]
            for right in curve[1:]:
                if t <= right[0]:
                    fraction = (t - left[0]) / (right[0] - left[0])
                    return left[1] + fraction * (right[1] - left[1])
                left = right
            return left[1]
        m.ride(bus, [(t, gain(t, old) + depth * gain(t, starts)) for t in points])
    m.B["page"]["gain"] -= 8

    # Keep the box and stamps audible with a quieter jazz bed under the report.
    for bus in m.B.values():
        if bus["group"] == "music":
            bus["gain"] -= 8
    m.master["clear"] = 17
