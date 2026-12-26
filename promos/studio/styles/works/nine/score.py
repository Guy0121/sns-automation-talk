"""値上げしたら売れた（P02-A）：頭の三つの音で問い → 値札が返る一打、4 人目が着地 → カタログは軽い歩み、貼り替えで止まる → 売れた数は指はじきで積み上がり、44 ドルでは下がる、9 で決め → 左から読むと一段ずつ上る → 1 セントは一音だけ、20 枚で駆け上がる → 9 の札がたまる → 初めての品で全員 → 答えは一度止めて大きな 9 が落ちる → 値札が返って終わる"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from p02a import *


def main(m):
    d = Desk(m); ev, evs, B = m.ev, m.evs, m.beat; K = d.K; T = [0] + list(m.spec["cuts"])
    d.play(0, ["Dm", "G"], motif=(0,)); f, mo = ev("flip"), ev("more"); d.gap(f - .30 * B, f); d.hit(f, "G", 98, .5, "B4"); d.gap(mo - .4 * B, mo); d.hit(mo, "Dm", 106, .5, "D5"); d.climb(evs("sold")[1:], 69, 60, "xv", .3)
    d.play(1, ["Gm", "C", "F"], clav=True, ride=True, motif=(0, 1)); s = ev("stick"); d.gap(s - .5 * B, s); d.hit(s, "A", 104, .6, "C#5")
    d.play(2, ["Bb", "E", "A"], clav=True, ride=True, motif=(1,)); st = evs("stack"); d.climb(st, 60, 58); s4 = evs("stack4"); n = ev("nine"); d.pz += [(t, p, .3, 62) for t, p in zip(s4, (65, 62, 58))]; d.gap(n - .5 * B, n); d.hit(n, "Dm", 110, .9, "A5")
    r0, r1 = evs("read")[0]; te, c1, cn = ev("three"), ev("cent"), evs("coin"); kr, kc, kn = near(m, r0), near(m, c1), near(m, cn[0]); d.play(3, ["Dm", "Bb"], thin=True, motif=(0,), k1=max(K[3] + 2, near(m, te)), tail=False); d.climb([r0 + (r1 - r0) * i / 5 for i in range(5)], 62, 60, "xv", .3); d.xe += [(ev("left") + .008 * j, u, .5, 66) for j, u in enumerate((62, 65, 69))]
    d.play(3, ["Gm", "C"], ride=True, motif=(), k0=max(K[3] + 2, near(m, te)), k1=max(kc, near(m, te) + 2), tail=False); d.xv += [(te, midi("D5"), .5, 78), (ev("two"), midi("C5"), .7, 84)]; d.gap(c1 - .3 * B, cn[0] - .02); d.xv.append((c1, midi("A5"), 1.6, 84)); d.xb.append((c1, 45, .4, 70))      # 1 セント：一音だけ残して待つ
    d.play(3, ["E", "A"], ride=True, clav=True, motif=(), k0=kn); d.climb(cn, 56, 52); d.hit(cn[-1] + B / 8, "A", 100, .6)
    mk, mn, fr = ev("mark"), ev("mean"), ev("fresh"); kf = near(m, fr); d.play(4, ["Dm", "G", "Bb", "A"], thin=True, motif=(0,), k1=kf, tail=False); d.hit(mn, "Dm", 96, .5, "F5"); d.climb(evs("learn"), 62, 58, "xv", .4)
    d.play(4, ["Bb", "C", "A"], k0=kf, clav=True, ride=True, motif=(0,)); d.hit(fr, "Bb", 104, .5); u = ev("up"); d.climb([u - B / 2, u - B / 4, u], 65, 74, "xv", .5)
    c, a = ev("cover"), ev("answer"); d.play(5, ["Gm", "A"], thin=True, motif=(0,)); d.gap(c - .75 * B, c); d.hit(c, "Dm", 114, .9, "D5"); d.xv += [(a, midi("A5"), .9, 86), (a - B / 4, midi("F5"), .24, 74)]
    y = ev("yen"); d.play(6, ["G", "A"], motif=(0,), clav=True); d.gap(y - .5 * B, y); d.hit(y, "Bb", 106, .6, "D5"); d.end(); d.done()
    # 効果音：値札と着地、判のような貼り付け、服が積まれる布の一打、硬貨、大きな 9、紙
    d.wood(f, -4, .2, .72); d.thud(mo, 3, .4, .95); d.boom(mo, 0); [d.thud(t, -9, -.4 + .2 * i, 1.3) for i, t in enumerate(evs("sold")[1:])]
    d.thud(s, 3, .2, .9); d.boom(s, 1); [d.thud(t, -8 - (i % 3), (-.5, 0)[i > 2], 1.25 + .04 * i) for i, t in enumerate(st)]; [d.thud(t, -8, .5, 1.2) for t in s4]; d.boom(n, 3); d.wood(n, -5, 0, .6)
    d.wood(te, -8, -.3, .9); d.wood(ev("two"), -7, .3, .8); coin = lambda t, g, p, r: fo(m, "dish", "coin", t, g, p, r, at_peak=True); coin(c1, 2, -.1, 1.0); [coin(t, -7 - (i % 2) * 2, -.6 + 1.2 * (i % 10) / 9, 1.0 + .012 * i) for i, t in enumerate(cn) if i % 2 == 0]
    [d.wood(t, -9, .3 - .08 * i, .8 + .03 * i, "r02_block3") for i, t in enumerate(evs("learn"))]; d.thud(fr, 0, 0, 1.0); d.wood(u, -4, .3, .7); d.boom(c, 5); d.thud(c, 4, 0, .8); d.wood(y, -3, .2, .72)
    for i, (p, q) in enumerate(evs("tear") + evs("turn")): d.page(p, q, .2 if i % 2 else -.2, i + 1)
    close(m)
