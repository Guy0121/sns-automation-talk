"""冷笑（P01-A）：局を探す音 → 小唄の速報、笑うたびに鉄琴が下がり硬貨がこぼれる → 通報は掛け合いで硬貨が点く → 採点は持ち上げて、答案で一段落とす → 追跡は年ごとに積み上がる → はては間のある掛け合い → 理由は低く → ただしは静かに → 答えで一打 → 小唄に戻って締める"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from p01a import *


def main(m):
    r = Radio(m); s = secs(m); s1, s2, s3, s4, s5, s6, s7, s8, s9 = s; ev, evs = m.ev, m.evs
    p = evs("puffs"); lk = p[0] - .05; r.hiss(lk, [lk * f for f in (.2, .45, .7)])
    r.fill(s1, [TH[0], TH[1], TH[2]], vel=-7)
    r.fill(s2, [("Dm", "D5' . A4' ."), ("E7", "B4' . G#4' .")], half=None, band="light", vel=-7)
    r.fill(s3, [("F", "A4 . C5 ."), ("Dm", "F5 . D5 ."), ("E7", "B4 . G#4 .")], band="light", vel=-6)
    r.fill(s4, TB, band="light", vel=-8)
    r.fill(s5, [("Dm", "A4' . D5' ."), ("E7", "B4' . E5' .")], half=None, band="stop", vel=-6)
    r.fill(s6, [("Am2", "E4 - - -"), ("Dm", "F4 - - D4"), ("E7", "G#4 - B4 -")], band="dark", vel=-8)
    r.fill(s7, [("F", "C5 - - -"), ("E7", "B4 - - -")], half=None, band="dark", vel=-8)
    r.fill(s8, [("F", "A4 . C5 >E5"), ("E7", "B4 . E5 .")], band="light", vel=-4)
    r.fill(s9, TH, z=max(2, s9.n - 2), vel=-2); r.end(s9)
    # 出来事に音程を合わせる：笑うたびに指はじきが下がる、硬貨は鉄琴、丸は上がり、答えは一打
    r.pz += [(t, q, .25, (46, 66, 64, 62)[i]) for i, (t, q) in enumerate(zip(p, ("E5", "C5", "A4", "E4")))]      # 1 回目は出だしの語と重なるので弱く
    r.pz += [(t, q, .2, 54 + 3 * i) for i, (t, q) in enumerate(zip(evs("coins"), ("A4", "C5", "E5", "A5", "C6")))]
    r.mar += [(t, q, .25, 66) for t, q in zip(evs("judges"), ("A4", "C5", "E5"))]
    r.pz += [(t, q, .18, 54) for t, q in zip(evs("marks"), ("E4", "D4", "E4", "C4", "D4", "B3"))]
    r.vib += [(t, q, .6, 52 + 4 * i) for i, (t, q) in enumerate(zip(evs("years"), ("A4", "C5", "E5", "A5")))]
    r.mar += [(t, q, .25, 62) for t, q in zip(evs("wall"), ("A3", "C4", "E4"))]
    bo = ev("bounce"); r.walk.append((bo, "A1", .5, 86)); r.vib += [(ev("quest") + .01, "G#5", .8, 46), (ev("quest") + .12, "B5", .8, 40)]
    r.pz += [(ev("come"), "C5", .2, 58), (ev("turn"), "G#4", .3, 56)]
    r.vib += [(ev("shrink"), "C5", .8, 44), (ev("shrink") + .14, "G4", .8, 40)]
    pa = ev("pair"); r.mar += [(pa, "C5", .25, 66), (pa + .1, "E5", .3, 68)]
    r.vib += [(ev("partner"), "E5", .9, 50), (ev("partner") + .08, "A5", .9, 46)]
    r.hit(ev("low"), "Am2", 74, .5); r.hit(ev("answer"), "F", 84, .7)
    r.done(near=[(0, -14), (.45, -10), (.9, -1)]); m.master["clear"] = 16.0      # 語りの間は声を曲より 15 dB 上に（聞き取り検査でよく「曲が重なる」と言われる）
    [hole(m, r.band, ev(k) - .3 * m.beat, ev(k), -14, .03) for k in ("low", "answer")]; hole(m, r.band, ev("hate") - .08, ev("hate") + .4, -9, .05)      # 「はて」が曲に埋もれた指摘
    # 手の音：判、紙、足音、札。笑いと硬貨は木の打音で目立たせる
    [strike(m, "desk", "p01_woodhit", t, -18 if i == 0 else -10, .15, 1.3 - .12 * i) for i, t in enumerate(p)]
    [strike(m, "desk", "p01_click4", t, -8, -.2 + .1 * i, 1.0 + .06 * i) for i, t in enumerate(evs("coins"))]
    [strike(m, "desk", "p01_woodhit", t, -10, -.3 + .3 * i, .9 + .08 * i) for i, t in enumerate(evs("judges"))]
    [strike(m, "desk", "p01_click4", t, -7, -.1 + .1 * i, .85 + .05 * i) for i, t in enumerate(evs("years"))]
    [strike(m, "desk", "p01_woodhit", t, -8, .1 * i, .7 + .05 * i) for i, t in enumerate(evs("wall"))]
    r.seal(ev("low"), -1); r.seal(ev("flat"), -5, .2); r.seal(bo, -2, .1); r.seal(ev("busy"), -4); r.seal(ev("shrink"), -6); r.seal(ev("answer"), 1); r.seal(ev("partner"), -6, -.1)
    [r.page(a + (z - a) * .55, -6 if abs(a + (z - a) * .55 - ev("hate")) < .5 else 0) for a, z in evs("page") + evs("curl")]
    [m.foley("feet", LOAF[(i * 3) % 8], z - .06, -4 + even(LOAF[(i * 3) % 8], LOAF), -.3 + .15 * i, .9) for i, (a, z) in enumerate(evs("walk")) if i % 2 == 0]
    r.page(ev("sheets") - .08, -1); pf = ev("puff"); strike(m, "desk", "p01_woodhit", pf, -8, -.15, 1.3); strike(m, "desk", "p01_woodhit", ev("quest"), -7, .1, .75)
    [strike(m, "desk", "p01_deskthud", t, -11, -.4 + .2 * i, 1.2 - .05 * i) for i, t in enumerate(evs("hands"))]; strike(m, "desk", "p01_click4", ev("motto"), -8, -.2, .75); strike(m, "desk", "p01_click4", ev("lost"), -9, -.2, 1.1)
