"""意地（R04-C）：とことこ歩くカリンバ → 「断った」で木の一打、止まる → 紙芝居の拍子木 → 小判が一枚ずつ落ちる音階 → 断れば 0 枚で低い音だけ → 八枚は駆け上がり、二枚はぽつぽつ → 五人の「いらん」は木の一打五つ → てんびん：軽い二音、重い低音 → 四枚さし出す四つの音 → 縁台で節が戻り、おじぎで「ちん」"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from r04c import *


def main(m):
    n = Tale(m); ev, evs, B, b = m.ev, m.evs, m.beat, m.b; s0, s1, s2, s3, s4, s5, s6, N = bars(m); up = lambda t: int(np.ceil(t / B - .06)); fl = lambda t: int(t / B + .06)
    p, sh = ev("push"), ev("show"); n.groove(s0, max(1, fl(p)), 0); n.kon(p, 2); n.low(p, "D2", .5, 104); n.line([p + B * .5, p + B], ("A4", "D4"), 62); hit(m, "ki", "r04_clave", sh - B * .02, -3); hit(m, "ki", "r04_clave", sh + B / 2, -5); n.groove(up(sh) + 1, s1, 1, -8)
    c = evs("coin"); n.line(c, ["D4", "F4", "G4", "A4", "C5", "D5", "F5", "G5", "A5", "D6"], 62); n.coins(c, -7); n.low(b(s1), "D2", 1.5, 88); k = up(c[-1] + .05); cu = up(ev("cut")); n.groove(k, cu, None, -8); n.kon(ev("cut"), -4, 1.1); c1, c2 = evs("choose"); n.sneak(cu, fl(c1)); n.chord(c1, ("G4", "D5"), 1, 70); n.chord(c2, ("F4", "B4"), 1, 70); n.low(c1, "G2", .6, 78); n.low(c2, "Db2", .6, 78)
    z = ev("zero"); zd = m.spec["phrases"][3]["t0"]; n.sneak(up(c2) + 1, fl(z), 66); n.kon(z, 1, .7); n.low(z, "D1", 1.2, 104); n.ka += [(z + B * (.5 + .25 * i), q, .3, 60 - 5 * i) for i, q in enumerate(("F4", "E4", "Eb4", "D4"))]
    e8, e2 = evs("split8"), evs("split2"); n.line(e8, ["D4", "F4", "G4", "A4", "C5", "D5", "F5", "A5"], 68, .3); n.coins(e8[::2], -7); n.line(e2, ("D4", "A3"), 60); n.coins(e2, -4, .8); n.low(b(s2), "G2", .8, 84); n.sneak(up(e2[-1]) + 1, s3, 70)
    no = evs("no"); [n.kon(t, -1 - .5 * i, .8 + .06 * i) for i, t in enumerate(no)]; n.low(no[0], "D2", .5, 100); h, em = ev("half"), ev("empty"); n.chord(h, ("D4", "A4", "C5", "F5"), 1.5, 76); n.low(h, "Bb1", .9, 96); n.groove(up(h) + 1, fl(em), None, -8, "Bb"); n.low(em, "A1", 1.0, 92); n.ka += [(em + B * i / 2, q, .5, 64 - 4 * i) for i, q in enumerate(("C5", "A4", "G4", "E4"))]
    l, hv, sp = ev("loss"), ev("heavy"), ev("stamp"); n.line([l, l + B / 4], ("D5", "F5"), 62); n.coins([l, l + B / 4], -5); n.sneak(up(l) + 1, fl(hv) , 64); hit(m, "ki", "r04_stomp1", hv, 4, rate=.75); n.low(hv, "D1", 1.4, 118); n.low(hv, "D2", 1.0, 100); n.chord(sp, ("D4", "A4", "D5", "F5", "A5"), 2, 78); n.low(sp, "Bb1", 1.0, 96); n.groove(up(sp) + 1, s5, 1, -8, "G")
    sw, g = ev("sweat"), evs("give"); n.groove(s5, fl(sw), None, -8, "G"); n.ka += [(sw + B * i / 3, q, .25, 62) for i, q in enumerate(("A5", "Ab5", "G5"))]; n.groove(up(sw) + 1, fl(g[0]), 3, -8, "G"); n.line(g, ("D5", "F5", "A5", "D6"), 74); n.coins(g, -4); n.chord(g[-1] + B / 2, ("D4", "A4", "C5"), 1, 66); n.low(g[-1] + B / 2, "D2", .8, 90)
    f, bw = ev("fewer"), ev("bow"); n.groove(s6, fl(f), 2, -4); n.chord(f, ("F4", "A4", "D5"), 1.2, 74); n.low(f, "G2", .8, 90); n.groove(up(f) + 1, max(up(f) + 1, fl(bw)), 1, -8); n.chord(bw, ("D4", "A4", "C5", "F5"), 2.4, 68); n.low(bw, "D2", 1.6, 88); n.chin(bw, 1); n.kon(bw + B * .75, -5, 1.05) if bw + B * .75 < m.D - .2 else None
    n.done()
