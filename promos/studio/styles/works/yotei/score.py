"""予定の遅れ（R04-A）：いばった鼻歌の行進。旗が逃げるところで半音の忍び足 → 聞き取りは木の拍だけ → 34 日で「ぽん」→ 嵐は大げさな低音、でも 49 日は同じ「ぽん」→ 歩いて、56 日で全部止まる（虫の声）→ 頭の中は能天気な行進 → 「前も遅れた」は判子三つ、「今回は別」で行進が平気で戻る → 他人の話は木とチューバ → 写す判子 → 大掃除は一番いばった行進、箱が一つ落ちて終わる"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from r04a import *


def main(m):
    n = Band(m); ev, evs, B, b = m.ev, m.evs, m.beat, m.b; s0, s1, s2, s3, s4, s5, s6, s7, s8, N = bars(m); up = lambda t: int(np.ceil(t / B - .06)); c = [0] + list(m.spec["cuts"])
    r = ev("run"); kr = up(r); n.march(s0, kr, 0, 88); n.tip(kr, s1); [n.step(r + i * B / 4, i, -4) for i in range(int((c[1] - .2 - r) / (B / 4)))]; n.pluck(ev("pop"), "C5", "F5", v=60)
    n.knock(c[1], -3, .9); a = ev("ask"); ka = up(a); n.tip(s1 + 1, ka); n.cl += [(a + B * q, u, B * d, v) for q, u, d, v in ((0, "A4", .3, 74), (.35, "A4", .3, 70), (.7, "C5", .3, 78), (1.05, "E5", .75, 88))]; n.march(ka + 2, s2, 1, 78, tune=False, shake=False)
    b3, st, b4 = ev("b34"), evs("storm"), ev("b49"); n.march(s2, up(b3), 0, 80, tune=False); n.dun(b3, "F1", F_, "F5"); n.knock(b3, -8, 1.1)
    for i, t in enumerate(st): n.tb.append((t, ("D1", "Db1", "C1")[i], B * .9, 108)); n.uk += [(t + j * .012, u, B * .7, 82 - 4 * j) for j, u in enumerate((Fm, ["Ab4", "B4", "D5", "F5"], C7)[i])]; hit(m, "wood", ("r04_stomp1", "r04_stomp3", "r04_wood6")[i], t, (2, 0, -3)[i], rate=(.8, .9, .8)[i])
    n.dun(b4, "F1", F_, "F5"); n.knock(b4, -8, 1.1)
    h = ev("stop"); [n.step(t, i, 0) for i, t in enumerate(evs("walk"))]; n.tb += [(t, ("F2", "C2")[i % 2], B * .22, 78) for i, t in enumerate(evs("walk"))]; n.knock(h, 3, .74); n.tb.append((h, "F1", B * .35, 104)); p0, p1 = ev("pause"); n.cricket(p0 + .15, 1); n.cricket((p0 + p1) / 2 + .2, -2, -.5)          # 56 日：音が全部やむ
    d = ev("dream"); n.pluck(c[4], "C5", v=60); n.march(up(d), s5, 0, 86); sl = ev("slide"); m.hits.append((sl[0], "march")); n.pluck(ev("bump"), "F5", "A5", v=64)
    for i, t in enumerate(evs("past")): n.knock(t, -1 - i, .95 - .08 * i); n.tb.append((t, ("F2", "E2", "Eb2")[i], B * .3, 88))
    be = ev("betsu"); n.wah(evs("past")[-1] + B * .5, ("D4", "Db4"), .5) if be - evs("past")[-1] > B * 1.6 else None; n.dun(be, "F1", F_, "A5", 100); n.march(up(be) + 1, s6 - 1, 0, 84); n.pluck(b(s6 - 1), "C5", "F5", v=66)
    n.knock(c[6], -5, 1.0); po, kn = ev("point"), ev("known"); n.tip(s6, max(s6, up(po))); n.pluck(po, "E5", "C5", v=70); n.march(up(po) + 1, up(kn), 1, 74, tune=False, shake=False); n.dun(kn, "C2", C7, "E5", 86); n.march(up(kn) + 1, s7, 1, 74)
    w0, w1 = ev("write"); sp = ev("stamp"); n.march(s7, up(sp), 1, 72, tune=False, shake=False); [n.pluck(w0 + (w1 - w0) * i / 4, q, v=62) for i, q in enumerate(("F4", "A4", "C5", "E5"))]; n.knock(sp, 3, .78); n.dun(sp, "F1", F_, "F5", 90)
    y, f = ev("one"), ev("fall"); n.march(s8, up(y), 0, 88, tune=False); n.dun(y, "F1", F_, "A5", 104); kf = up(f); n.march(up(y) + 1, kf, 0, 92); t = f + .32; n.knock(t, 3, .7); hit(m, "wood", "r04_stomp3", t, 0, rate=.8); q = t + B * .75
    if q < m.D - .5: n.tb.append((q, "F1", B * .5, 96)); n.cl.append((q, "F4", B * .25, 82)); m.hits.append((q, "tuba"))
    n.done()
