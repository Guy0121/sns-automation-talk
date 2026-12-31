"""自虐風自慢（P01-A）：局を探す音 → 小唄の速報、好意が落ちるたびに指はじきが下がる → 手口は掛け合いで優勝杯の一打 → 両取りは二つの鈴 → 実験は明るい中間部、結果で一打 → 比較は静かに → はては間 → 答えで一打 → 対策は明るく → 小唄に戻って締める"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from p01a import *


def main(m):
    r = Radio(m); s = secs(m); s1, s2, s3, s4, s5, s6, s7, s8, s9 = s; ev, evs = m.ev, m.evs
    r.hiss(.05, [.02, .03, .04])
    r.fill(s1, [TH[0], TH[1], TH[2]], vel=-7)
    r.fill(s2, [("Dm", "D5' . A4' ."), ("E7", "B4' . G#4' .")], half=None, band="light", vel=-7)
    r.fill(s3, [("F", "A4 . C5 ."), ("Dm", "F5 . D5 ."), ("E7", "B4 . G#4 .")], band="light", vel=-7)
    r.fill(s4, TB, band="light", vel=-8)
    r.fill(s5, [("Am2", "E4 - - -"), ("Dm", "F4 - - D4"), ("E7", "G#4 - B4 -")], band="dark", vel=-8)
    r.fill(s6, [("Dm", "A4' . D5' ."), ("E7", "B4' . E5' .")], half=None, band="stop", vel=-7)
    r.fill(s7, [("Am2", "E5 . C5 ."), ("E7", "B4 . G#4 .")], half=None, band="light", vel=-6)
    r.fill(s8, [("F", "A4 . C5 >E5"), ("C", "G4 . C5 ."), ("E7", "B4 . E5 .")], band="light", vel=-5)
    r.fill(s9, TH, z=max(2, s9.n - 2), vel=-2); r.end(s9)
    # 出来事に音程を合わせる
    r.pz += [(t, q, .25, 62) for t, q in zip(evs("falls"), ("C5", "A4", "E4"))]
    r.vib += [(ev("prize"), "E6", .9, 52), (ev("want1"), "C5", .6, 52), (ev("want2"), "E5", .6, 52), (ev("why") + .02, "G#5", .8, 44), (ev("better"), "E5", .7, 52), (ev("better") + .1, "A5", .7, 48), (ev("heard"), "C6", .9, 46)]
    r.mar += [(ev("like"), "E4", .3, 62), (ev("able"), "D4", .3, 62), (ev("plain"), "C5", .25, 60), (ev("straight"), "A4", .25, 64), (ev("straight") + .12, "E5", .3, 66)]
    r.pz += [(ev("say"), "D5", .2, 56), (ev("shy"), "B4", .2, 54), (ev("lens"), "A4", .3, 54), (ev("iya"), "E5", .2, 56)]
    r.hit(ev("both"), "F", 72, .5); r.hit(ev("bad"), "Am2", 72, .5); r.hit(ev("seen"), "F", 82, .7)
    r.done(near=[(0, -13), (.45, -9), (.9, -1)]); m.master["clear"] = 16.0      # 語りの間は声を曲より 16 dB 上に
    [hole(m, r.band, ev(k) - .3 * m.beat, ev(k), -14, .03) for k in ("both", "bad", "seen")]
    # 手の音は少なく：判と紙と、要の数か所だけ
    r.seal(ev("hide"), -7, .1); r.seal(ev("prize"), -5, -.1); r.seal(ev("bad"), -6); r.seal(ev("seen"), -2)
    [r.page(a + (z - a) * .55, -2) for a, z in evs("page") + evs("curl")]
    strike(m, "desk", "p01_click4", ev("lens"), -10, .1, .8); strike(m, "desk", "p01_woodhit", ev("why"), -10, .1, .75)
    for b in ("desk", "paper"): m.ride(b, [(0, -3), (m.D, -3)])
