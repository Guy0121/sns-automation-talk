"""P02-A ★ひな形：頭の三つの音で問い → 札が返る一打、4 人目の着地 → 軽い歩み → 積み上がる指はじき → 読む速さで上る → 薄い伴奏に札がたまる → 答えの前で音を抜いて大きな一打 → 終わりの和音"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from p02a import *


def main(m):
    d = Desk(m); ev, evs, B = m.ev, m.evs, m.beat
    def punch(k, h, v, top=None, lead=.5): t = ev(k); d.gap(t - lead * B, t); d.hit(t, h, v, .6, top); return t      # 直前に半拍抜いて、当てる
    d.play(0, ["Dm", "G"], motif=(0,)); f = punch("flip", "G", 98, "B4", .3); mo = punch("more", "Dm", 106, "D5", .4); d.climb(evs("sold")[1:], 69, 60, "xv", .3)
    d.play(1, ["Gm", "C", "F"], clav=True, ride=True, motif=(0, 1)); s = punch("stick", "A", 104, "C#5")
    d.play(2, ["Bb", "E", "A"], clav=True, ride=True, motif=(1,)); d.climb(evs("stack"), 60, 58); d.pz += [(t, p, .3, 62) for t, p in zip(evs("stack3"), (65, 62, 58))]
    d.play(3, ["Dm", "Bb"], thin=True, motif=(0,)); r0, r1 = evs("read")[0]; d.climb([r0 + (r1 - r0) * i / 5 for i in range(5)], 62, 60, "xv", .3)
    d.play(4, ["Dm", "G", "Bb", "A"], thin=True, motif=(0,)); d.climb(evs("learn"), 62, 58, "xv", .4)
    d.play(5, ["Gm", "A"], thin=True, motif=(0,)); a = punch("answer", "Dm", 114, "D5", .75); d.play(6, ["G", "A"], motif=(0,), clav=True); h = punch("hide", "Bb", 106, "D5"); d.end(); d.done()
    # 実音：札・着地・貼り付け・紙めくり
    d.wood(f, -4, .2, .72); d.thud(mo, 3, .4, .95); d.boom(mo, 0); [d.thud(t, -9, -.4 + .2 * i, 1.3) for i, t in enumerate(evs("sold")[1:])]; d.thud(s, 3, .2, .9); d.boom(s, 1); [d.thud(t, -8 - i % 3, 0, 1.25 + .04 * i) for i, t in enumerate(evs("stack") + evs("stack3"))]
    d.wood(ev("first"), -7, .3, .8); [d.wood(t, -9, .3 - .08 * i, .8 + .03 * i, "r02_block3") for i, t in enumerate(evs("learn"))]; d.boom(a, 5); d.thud(a, 4, 0, .8); d.wood(h, -3, .2, .72); [d.page(p, q, .2 if i % 2 else -.2, i + 1) for i, (p, q) in enumerate(evs("turn"))]; close(m)
