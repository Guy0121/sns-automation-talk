"""拍手はなぜうつる（R10-B）：静かなハープと一本の鉛筆 → 六つの組へ散る六音 → ひとりの拍手は高い一音 → うつるほど鈴が増え、弦がふくらむ（曲線と同じ形）→ 席の円はひと筆 → つられて鈴が減り、息だけになる → 六本の長さは六つの音の長さ → 輪へ戻り、うつる波でハープが開く → ひとり止まると、全部が止まって一音"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from r10b import *


def main(m):
    q = Quiet(m); ev, evs, B = m.ev, m.evs, m.beat; c = [0] + list(m.spec["cuts"]) + [m.D]; one, (c0, c1), nr, (f0, f1), ps, la = ev("first"), ev("curve"), ev("near"), ev("stopcurve"), ev("pass_"), ev("last"); bars = evs("bar")
    q.chord(0, c[1], ("E3", "B3"), str_=("G4", "B4")); q.harp(.02, ["E3", "B3", "G4", "D5", "F#5"], B * .5); q.harp(2 * B, ["C3", "G3", "E4", "B4", "D5"], B * .38, 54, c[1])
    q.chord(c[1], c[2], ("A2", "E3"), str_=("E4", "C5")); q.harp(c[1], ["A2", "E3", "C4", "G4", "B4", "E5"], B / 4); [q.dot(c[1] + .35 + i * B / 4, p, -15, -.6 + .24 * i) for i, p in enumerate(("E5", "G5", "B5", "D6", "B5", "G5"))]
    q.chord(c[2], c[3], ("E3", "B3")); q.harp(c[2], ["E3", "B3"], B * .5, 46); q.cel(one, "B5", 66, 3); q.dot(one, "E5", -6, -.2, 3)
    # うつる：四人に一人の割で鈴。和音は打つ人の数につれて明るく開く
    mid = (c0 + c1) / 2; q.chord(c[3], mid - .3, ("C3", "G3"), str_=("E4", "G4")); q.chord(mid - .3, nr, ("D3", "A3"), str_=("F#4", "A4", "D5")); q.chord(nr, c[4], ("G2", "D3"), str_=("G4", "B4", "D5"))
    sc = [("C5", "E5", "G5", "B5", "D6"), ("D5", "F#5", "A5", "D6", "E6"), ("D5", "G5", "B5", "D6", "F#6")]; at = lambda t: 0 if t < mid - .3 else 1 if t < nr else 2
    for i, t in enumerate(evs("follow")):
        if i % 4 == 0 or i < 4: q.dot(t, sc[at(t)][(i // 4 * 2) % 5], -16 + 4 * i / 106, float(np.sin(i * 2.3)) * .75, 1.1)
    q.harp(c[3], ["C3", "G3", "E4", "B4"], B * .5, 50); q.harp(mid - .3, ["D3", "A3", "F#4", "A4", "D5"], B / 4, 56); q.harp(nr, ["G2", "D3", "B3", "G4", "B4", "D5", "F#5", "B5"], B / 6, 60)
    # つられてやめる：鈴が下りながら減る
    q.chord(c[4], c[5], ("C3", "G3"), str_=("E4", "B4")); q.harp(c[4], ["C3", "G3", "E4", "B4"], B / 4, 50); dn = ("D6", "B5", "G5", "E5", "D5", "B4")
    for i, t in enumerate(evs("stop")):
        if i % 6 == 0: q.dot(t, dn[min(5, i // 18)], -13 - 6 * i / 106, -.7 + 1.4 * (i % 5) / 4, 1.0)
    # 六本の長さ：同じ始まり方で、伸びる長さだけが違う
    q.chord(c[5], c[6], ("A2", "E3"), str_=("C5", "E4")); q.harp(c[5], ["A2", "E3"], B / 4, 50)
    for i, ((a, z), p) in enumerate(zip(bars, ("E5", "D5", "B4", "A4", "G4", "E4"))): q.H.append((a, p, z - a + .4, 60)); q.dot(z, p, -13, .5 - .1 * i, .9)
    q.chord(c[6], ps, ("F#3", "A3"), str_=("E4", "A4")); q.harp(c[6], ["F#3", "A3", "E4", "A4"], B * .5, 52); q.chord(ps, c[7], ("G2", "D3"), str_=("B4", "D5", "G4")); q.harp(ps, ["G2", "D3", "B3", "G4", "A4", "D5", "F#5", "B5"], B / 8, 64); q.cel(ps, "D6", 56, 2.6)
    q.chord(c[7], la - .05, ("C3", "G3"), str_=("E4", "B4")); q.harp(c[7], ["C3", "G3", "E4", "B4"], B / 4, 52); q.chord(la + .02, m.D - .4, ("E3", "B3", "F#4"), str_=("E4", "B4")); q.cel(la, "E6", 64, 3.2); q.cel(la + .02, "B5", 46, 3); q.dot(la, "E5", -4, 0, 3.4)
    e = m.D - 1.5 * B; e > la + B and q.harp(e, ["E3", "B3", "G4"], B / 4, 44)
    q.swell([(0, 46), (1.5 * B, 80), (c[1], 60), (c[2], 34), (c[3], 34), (mid, 78), (c1, 104), (c[4], 96), (f0, 80), (f1, 24), (c[5], 40), ((c[5] + c[6]) / 2, 76), (c[6], 56), (ps - .2, 60), (ps + B, 104), (c[7], 70), (la - .2, 48), (la + 2 * B, 84), (m.D - .2, 26)])
    # 鉛筆：長さの線、六つに散る、曲線の立ち上がり、席の円、落ちる曲線、六本、最後の戻り
    q.pencil(.12, c[1] - .45, -1, -.6, .6, 1, peak=.45); q.pencil(c0 + .1, c1 - .1, -3, -.5, .1, 3, peak=.62); q.pencil(nr, nr + .85, 0, 0, 0, 4, turn=1, peak=.5); q.pencil(f0, f1 + .1, -1, .1, .6, 5, peak=.4); [q.pencil(a, max(a + .45, z), -2 - (i % 2) * 2, -.5, -.5 + (z - a) * .6, 6 + i, peak=.4) for i, (a, z) in enumerate(bars) if i in (0, 2, 4)]
    q.done(stops=[(one, .35), (la, .3)])
