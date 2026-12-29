"""P01-A ★ひな形：局を探す音 → 小唄が全員で → 矛盾は間のある掛け合い → 理由は鉄琴と低音だけ → 逆の証拠は明るい中間部 → 答えの前で音を抜いて一打 → 小唄に戻って締める"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from p01a import *


def main(m):
    r = Radio(m); s = secs(m); ev, evs = m.ev, m.evs; lock, passes = ev("lock"), evs("dial_pass"); r.hiss(lock, passes)
    r.fill(s[0], [TH[4], TH[0], TH[1]], vel=-6); r.fill(s[1], TH); r.fill(s[2], [("Dm", "D5' . A4' ."), ("E7", "B4' . G#4' .")], band="stop", vel=-4)
    r.fill(s[3], [("Am2", "E4 - - -"), ("Dm", "F4 - - D4"), ("E7", "G#4 - B4 -")], band="dark", vel=-8); r.fill(s[4], TB, vel=-2); r.fill(s[5], [("F", "A4 . C5 >E5"), ("E7", "B4 . E5 .")], band="light", vel=-4)
    r.fill(s[6], TH, z=max(2, s[6].n - 2), vel=-2); r.end(s[6])
    # 出来事に音程のある音を合わせる（人が現れる＝鉄琴が上がる、答え＝全員で一打）
    r.vib += [(t, p, .6, 48 + 2 * i) for i, (t, p) in enumerate(zip(evs("others"), ("E5", "F#5", "G#5", "A5", "B5", "C6", "D6", "E6")))]; r.hit(ev("answer"), "F", 82, .7); r.mar += [(t, p, .25, 70) for t, p in zip(evs("lift"), ("A4", "C5", "F5", "A5"))]
    r.done(near=[(0, -9), (passes[0], -7), (passes[-1], -4), (lock - .1, -3), (lock + .12, 0)])
    [hole(m, r.band, ev(k) - .3 * m.beat, ev(k), -14, .03) for k in ("short", "answer")]                          # 見せ場の直前だけ音を抜く
    # 手の音：判、紙、足音、つまみ
    [strike(m, "desk", KNOB[i % 4], p, -11, -.2 + .2 * i, .7 + .05 * i) for i, p in enumerate(passes)]; strike(m, "desk", "p01_click4", lock, -4, 0, .6)
    [r.seal(ev(k), g) for k, g in (("big", 1), ("short", 0), ("low", -2), ("answer", 3))]; [r.page(a + (z - a) * .55) for a, z in evs("page") + evs("curl")]
    [m.foley("feet", LOAF[(i * 3) % 8], z - .06, -3 + even(LOAF[(i * 3) % 8], LOAF), -.3 + .05 * i, .9) for i, (a, z) in enumerate(evs("walk")) if i % 3 == 0]; [strike(m, "desk", "p01_woodhit", t, -8, -.3 + .2 * i, .8 + .05 * i) for i, t in enumerate(evs("lift"))]
