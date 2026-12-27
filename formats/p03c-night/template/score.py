"""P03-C ★ひな形：低い歩み → 数えるほど指はじきが上がる → 異変で伴奏が引き、聞き取りは秒針だけ → 消える人数を指はじきで下る → 刻みが詰まって 0 で止まる → 答えの低いピアノ → 巻き戻して一音"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from p03c import *


def main(m):
    n = Night(m); n.hits = []; s = secs(m); ev, evs = m.ev, m.evs; up = lambda q, t: min(q.n, max(0, int(np.ceil((t - q.a) / q.u - .06)))); even2 = lambda k: max(2, k // 2 * 2)      # Sec: s[i].a 頭, .z 終わり, .n 拍数, s[i](拍)＝秒
    n.play(s[0], .35, 0); n.ct += [(t, n.tone(t, 5 - i), .3, 72 - 4 * i) for i, t in enumerate(evs("half"))]; n.play(s[1], .6, 1, busy=True); n.ct += [(t, n.tone(t, i % 7), .3, 62 + 2 * (i % 7)) for i, t in enumerate(evs("tick"))]
    rm, an = ev("room"), ev("answer"); n.play(s[2], .5, 2, z=even2(up(s[2], rm)), piano=False); n.cd.append((rm, "Am")); n.pn += [(rm + .1, "E4", 2.2, 54), (rm + 1.2, "C5", 2.0, 48)]; n.low(an, .8, 80, "B")
    ct = evs("count"); n.play(s[3], .5, 0, z=even2(up(s[3], ct[0]))); n.ct += [(t, p, .16, 74 - i) for i, (t, p) in enumerate(zip(ct, (79, 76, 74, 71, 69, 67, 64, 62, 59, 57, 55, 52, 50, 47, 45)))]; n.low(ct[-1] + .1, 1.4, 84, "Em")
    f0, f1 = evs("full")[0]; kg = even2(up(s[4], f0)); n.play(s[4], .4, 2, z=kg, piano=False); b, i = s[4](min(kg, s[4].n)), 0
    while b < f1 - .04: x = clip((b - f0) / max(.1, f1 - f0)); h = 1 if x < .3 else .5 if x < .68 else .25; n.bs.append((b, "E2", s[4].u * h * .7, 74 + 22 * x)); n.pz.append((b, ["B3", "C4", "D#4", "E4"][min(3, int(x * 4))], .2, 58 + 26 * x)); b += s[4].u * h      # 残りが減るほど刻みが詰まる
    n.low(f1, 1.0, 88, "Em"); vd = ev("verdict"); n.cd.append((s[5].a, "Am")); n.pn += [(s[5].a + .05, "A4", 1.2, 58)]; n.low(vd, 2.2, 90, "Em"); n.play(s[5], .3, 1, a=min(s[5].n, up(s[5], vd) + 1), piano=False); r0, r1 = evs("rewind")[0]; e = max(0, s[6].n - 2); n.play(s[6], .5, 0, a=min(up(s[6], r1), e), z=e); n.end(s[6]); n.pn.append((ev("reveal"), "B5", 1.0, 60)); n.done()
    hole(m, n.band, vd - .35 * m.beat, vd, -18, .03); n.mute(rm + .02, s[2].z, -14, keep=("piano", "pad"))      # 見せ場の直前と聞き取りは音を引く
    # 実音：異変の人の重い足、扉、秒針、写真機
    a, z = evs("cross")[0]; g0, g1 = evs("ghost")[0]; foot = lambda t, g, p: strike(m, "feet", "p03_boom1", t, g, p, 1.25, cut=(0, .5), fade=(.003, .25)); [foot(i * m.beat, 0, 0) for i in range(1, int(s[0].z / m.beat))]; [foot(t, -2, .8 - .2 * i) for i, t in enumerate(np.arange(a + .2, min(z, rm) - .1, m.beat))]; [foot(t, -9, .8 - .1 * i) for i, t in enumerate(np.arange(vd + m.beat, g1, m.beat))]
    strike(m, "door", "p03_door", rm, 0, -.25, .85, cut=(0, .9), fade=(.002, .5)); [strike(m, "clock", ["r02_tick", "r02_tock"][k % 2], rm + .35 + k * m.beat, 0, 0, .78) for k in range(max(0, int((s[2].z - rm - .4) / m.beat)))]; strike(m, "cam", "r09_shut2", s[3].a + .02, -1, -.2, .95); strike(m, "cam", "r09_shut4", ev("reveal"), 0, .2, .95)


def clip(x): return min(1, max(0, x))
