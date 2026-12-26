"""見えないゴリラ（P03-C）：低い歩みとゴリラの足音 → パスは指はじきで数え上がる → 胸を叩く低い打音、ほかは止む → 取り調べは秒針だけ → 肺の画像 → 20 人が落ちる指はじき → 注意が減るほど刻みが詰まり、0 で止まる → 答えの低いピアノ、隅を歩く足音（ごく小さく）→ 巻き戻して一音"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from p03c import *


def main(m):
    n = Night(m); n.hits = []; S = secs(m); s1, s2, s3, s4, s5, s6, s7 = S; ev, evs = m.ev, m.evs; at = lambda s, t: max(0, int((t - s.a) / s.u + .06)); up = lambda s, t: min(s.n, int(np.ceil((t - s.a) / s.u - .06)))
    n.play(s1, .35, 0); half = evs("half"); n.ct += [(t, n.tone(t, 5 - i), .3, 72 - 4 * i) for i, t in enumerate(half)]
    n.play(s2, .6, 1, busy=True); thr = evs("throw"); n.ct += [(t, n.tone(t, i % 7), .3, 62 + 2 * (i % 7)) for i, t in enumerate(thr) if t < s2.z]
    en, th, lv, rm, ans = evs("enter")[0], evs("thump"), evs("leave")[0], ev("room"), ev("answer"); k = max(2, at(s3, th[0]) // 2 * 2); n.play(s3, .5, 2, z=k, piano=False); n.low(th[0], 1.2, 84, "Em"); kr = up(s3, ans); n.bs += [(t, "E1", .5, 78) for t in th[1:]]; n.cd.append((rm, "Am")); n.pn += [(rm + .1, "E4", 2.2, 54), (rm + 1.2, "C5", 2.0, 48)]; n.low(ans, .8, 80, "B")
    n.play(s4, .5, 0, piano=True, i0=0, z=up(s4, evs("count")[0]) // 2 * 2); ins = ev("insert"); n.pn += [(ins, "D#5", 1.2, 58), (ins + .012, "E5", 1.2, 46)]; ct = evs("count"); run = [76, 74, 71, 69, 67, 64, 62, 59, 57, 55]; n.ct += [(t, run[i // 2] + (3 if i % 2 else 0), .16, 74 - i) for i, t in enumerate(ct)]; c0 = max(ct[-1] + .1, s4(up(s4, ct[-1]))); c0 < s4.z - .3 and n.low(c0, 1.6, 84, "Em")
    ga, gb = evs("gaze"); f0, f1 = evs("full")[0]; kg = max(2, at(s5, f0) // 2 * 2); n.play(s5, .4, 2, z=kg, piano=False); q = np.linspace(ga, gb, 8); n.ct += [(t, n.tone(t, i), .4, 58 + 3 * i) for i, t in enumerate(q)]
    b, i, h = s5(kg), 0, 1.0                              # 注意が減るほど、刻みが 4 分→8 分→16 分
    while b < f1 - .04: x = (b - s5(kg)) / max(.1, f1 - s5(kg)); h = 1 if x < .3 else .5 if x < .68 else .25; n.bs.append((b, "E2", s5.u * h * .7, 74 + 22 * x)); n.pz.append((b, ["B3", "C4", "D#4", "E4"][min(3, int(x * 4))], .2, 58 + 26 * x)); b += s5.u * h
    n.cd.append((s5(kg), "Em")); n.low(f1, 1.0, 88, "Em")
    vd = ev("verdict"); n.cd.append((s6.a, "Am")); n.pn += [(s6.a + .05, "A4", 1.2, 58)]; n.low(vd, 2.2, 90, "Em"); n.play(s6, .3, 1, a=min(s6.n, up(s6, vd) + 1), piano=False)
    r0, r1 = evs("rewind")[0]; rv = ev("reveal"); kr = up(s7, r1); n.play(s7, .5, 0, a=min(kr, s7.n - 2), z=max(min(kr, s7.n - 2), s7.n - 2)); n.end(s7); n.pn.append((rv, "B5", 1.0, 60)); n.done()
    hole(m, n.band, th[0] - .3 * m.beat, th[0], -16, .03); hole(m, n.band, vd - .35 * m.beat, vd, -18, .03); n.mute(th[0] + .05, rm, -22, keep=("bass",)); n.mute(rm + .02, s3.z, -14, keep=("piano", "pad"))
    x = np.zeros((int((r1 - r0) * SR), 2)); y = sampled(PRG["grand"], [(0, p, 1.6, 84) for p in ("E3", "B3", "F#4")]); y = y[: len(x)][::-1]; x[-len(y):] = y; m.bus("rev", "music", level=-25, fx=[pb.HighpassFilter(120), pb.LowpassFilter(5000)], send={"hall": -8}, duck=-4); m.put("rev", x * np.linspace(0, 1, len(x))[:, None] ** 1.5, r0, hit="reverse piano")
    # 実音：ゴリラの重い足（低く丸い）、ボールの受け、写真機、扉、秒針
    foot = lambda t, g, pan: (strike(m, "feet", "p03_boom1", t, g, pan, 1.25, cut=(0, .5), fade=(.003, .25)), strike(m, "feet", HEEL[int(t * 7) % len(HEEL)], t, g - 9, pan, .62))
    for i in range(1, int(s1.z / m.beat)): foot(i * m.beat, 0, -.5 + .9 * i * m.beat / s1.z)
    for i, t in enumerate(np.arange(en[0] + .2, th[0] - .2, m.beat)): foot(t, -2, .8 - .2 * i)
    for t in np.arange(lv[0] + .2, lv[1] - .1, m.beat): foot(t, -4, -.4)
    g0, g1 = evs("ghost")[0]
    for i, t in enumerate(np.arange(vd + m.beat, g1, m.beat)): foot(t, -9, .8 - .1 * i)
    m.bus("chest", "sfx", level=-24, fx=[pb.HighpassFilter(45), pb.LowpassFilter(900)], send={"room": -9}, duck=-1); [m.play("chest", PRG["taiko"], [(t, "C3" if i % 2 else "A2", .4, 88 - 2 * i)], human=.0) for i, t in enumerate(th)]; m.hits += [(round(t, 3), "chest") for t in th]
    m.bus("ball", "sfx", level=-31, fx=[pb.HighpassFilter(90), pb.LowpassFilter(1500)], send={"room": -9}, duck=-2); [strike(m, "ball", "p01_deskthud", t, -(i % 3), .4 - .4 * (i % 3), 1.25 + .05 * (i % 2)) for i, t in enumerate(thr)]
    strike(m, "cam", "r09_shut4", ins, -6, 0, .95); strike(m, "cam", "r09_shut2", s4.a + .02, -1, -.2, .95); strike(m, "door", "p03_door", rm, 0, -.25, .85, cut=(0, .9), fade=(.002, .5))
    [strike(m, "clock", ["r02_tick", "r02_tock"][b % 2], rm + .35 + b * m.beat, 0, 0, [.8, .74][b % 2]) for b in range(int((s3.z - rm - .4) / m.beat))]
    strike(m, "cam", "r09_shut4", rv, 0, .2, .95)
