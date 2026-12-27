"""B専（P01-A）：局を探す音 → 小唄の速報 → 通報は掛け合いで判子 → 調査は指はじきで一票ずつ → 割れる所は低く不安げに → アルバムは明るい中間部、知らない人で一段下がる → 答えで一打 → 札が並んで判定 → 小唄に戻って締める"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from p01a import *


def main(m):
    r = Radio(m); s = secs(m); s1, s2, s3, s4, s5, s6, s7, s8 = s; ev, evs = m.ev, m.evs; lock, passes = ev("lock"), evs("dial_pass"); r.hiss(lock, passes)
    r.fill(s1, [TH[4], TH[0], TH[1]], vel=-6)
    r.fill(s2, [("Dm", "D5' . A4' ."), ("E7", "B4' . G#4' .")], half=None, band="light", vel=-6)
    r.fill(s3, [("Am2", "E5 . C5 ."), ("F", "A4 . C5 ."), ("Dm", "F5 . D5 .")], band="light", vel=-5)
    r.fill(s4, [("Am2", "E4 - - -"), ("Dm", "F4 - - D4"), ("E7", "G#4 - B4 -")], band="dark", vel=-8)
    r.fill(s5, TB, band="light", vel=-8)
    r.fill(s6, [("F", "A4 . C5 >E5"), ("E7", "B4 . E5 .")], band="light", vel=-4)
    r.fill(s7, [("Dm", "A4' . D5' ."), ("E7", "B4' . E5' .")], half=None, band="light", vel=-7)
    r.fill(s8, TH, z=max(2, s8.n - 2), vel=-2); r.end(s8)
    # 出来事に音程を合わせる：星が点くたびに鉄琴が上がる、選ぶたびに指はじき、答えと判定は一打
    up = ("E5", "A5", "C6", "E6")
    r.vib += [(t, up[i], .5, 58 + 4 * i) for i, t in enumerate(evs("stars"))]
    r.pz += [(t, p, .2, 62 + 3 * i) for i, (t, p) in enumerate(zip(evs("pickA"), ("A4", "C5", "E5", "A5")))]
    r.pz += [(t, p, .2, 56 + 3 * i) for i, (t, p) in enumerate(zip(evs("pickB"), ("F4", "A4", "C5", "F5")))]
    r.pz += [(t, p, .2, 52 + 2 * i) for i, (t, p) in enumerate(zip(evs("split"), ("E4", "F4", "G#4", "A4", "B4", "C5", "D5")))]
    r.vib += [(t, up[i], .6, 54 + 4 * i) for i, t in enumerate(evs("up"))]
    fl = ev("flat"); r.walk.append((fl, "A1", .7, 80)); r.vib += [(fl + .02, "C5", .9, 40), (fl + .02, "G#4", .9, 38)]
    r.hit(ev("half"), "F", 72, .5); r.hit(ev("answer"), "F", 84, .7); r.hit(ev("verdict"), "Am2", 86, .7)
    r.mar += [(t, p, .25, 68) for t, p in zip(evs("frames"), ("A4", "C5", "E5", "A5"))]
    r.vib += [(t, p, .6, 52 + 4 * i) for i, (t, p) in enumerate(zip(evs("again"), up))]
    r.done(near=[(0, -12), (passes[0], -9), (passes[-1], -7), (lock - .1, -5), (lock + .12, -1)]); m.master["clear"] = 14.0      # 語りの間は声を曲より 14 dB 上に（聞き取り検査の指摘）
    [hole(m, r.band, ev(k) - .3 * m.beat, ev(k), -14, .03) for k in ("half", "answer", "verdict")]
    # 手の音：つまみ、判、紙、足音、札。星が点く瞬間は木の打音で目立たせる
    [strike(m, "desk", "p01_woodhit", t, -9, -.2 + .12 * i, 1.25 + .09 * i) for k in ("stars", "up", "again") for i, t in enumerate(evs(k))]; [strike(m, "desk", "p01_click4", t, -6, 0, .9) for t in evs("frames")]
    [strike(m, "desk", KNOB[i % 4], p, -11, -.2 + .2 * i, .7 + .05 * i) for i, p in enumerate(passes)]; strike(m, "desk", "p01_click4", lock, -4, 0, .6)
    r.seal(ev("bsen"), 2, -.2); r.seal(ev("half"), -3); r.seal(ev("answer"), 0); r.seal(ev("verdict"), 2); r.seal(fl, -6, .2)
    [r.page(a + (z - a) * .55) for a, z in evs("page") + evs("curl")]
    [m.foley("feet", LOAF[(i * 3) % 8], z - .06, -4 + even(LOAF[(i * 3) % 8], LOAF), -.3 + .15 * i, .9) for i, (a, z) in enumerate(evs("walk")) if i % 2 == 0]
    [strike(m, "desk", "p01_woodhit", t, -10, -.5 + .25 * i, .85 + .05 * i) for i, t in enumerate(evs("tags"))]
