"""平均より上（P01-A）：小唄 → 調査の場面は全員 → 勘定は間のある掛け合い → 闇は鉄琴と低音だけ → 灯りで全員が戻る → 芸当は中間部とマリンバ → 答えで一度止まり、珠で上る → 小唄に戻って締める"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from p01a import *


def main(m):
    r = Radio(m); S = secs(m); s1, s2, s3, s4, s5, s6, s7 = S; ev, evs = m.ev, m.evs; lock, passes = ev("lock"), evs("dial_pass"); r.hiss(lock, passes)
    r.fill(s1, [TH[4], TH[0], TH[1]], vel=-6)
    r.fill(s2, TH, band="full")
    # 勘定：針が上るあいだは指はじきで一段ずつ、振り切れて止まり、判子
    nm = ev("needle_max"); seal = ev("seal"); a = 0
    n3 = max(2, int((nm - s3.a) / s3.u + .06)); r.fill(s3, [("Dm", "D5' . A4' ."), ("E7", "B4' . G#4' .")], half=None, z=n3 // 2 * 2, band="stop", vel=-4)
    up = ["E4", "G#4", "B4", "D5", "E5", "G#5"]; st = (nm - (nm - 1.5 * s3.u)) / 6; r.pz += [(nm - 1.5 * s3.u + i * st, p, .2, 60 + 6 * i) for i, p in enumerate(up)]; r.hit(nm, "E7", 82, .3); r.cd.append((seal, "Am2")); r.walk.append((seal, "A1", .9, 92)); r.vib += [(seal + .02 + j * .02, p, 1.2, 50) for j, p in enumerate(("C5", "G5"))]
    # 闇：低音と鉄琴、旋律は低い息の長い音。「だから自分は上」で三つ上がる。灯りで全員が戻る
    L = evs("lights"); all_ = L[0]; k = max(2, int((all_ - s4.a) / s4.u + .06) // 2 * 2); DK = [("Am2", "E4 - - -"), ("Dm", "F4 - - D4"), ("E7", "G#4 - B4 -"), ("Am2", "C5 - A4 -")]
    for i in range(k // 2): r.bar(s4, 2 * i, DK[i % 4], vel=-8, band="dark" if i < k // 2 - 2 else "light")
    po = evs("podium")[0][0]; r.vib += [(po + j * s4.u / 6, p, .6, 58 + 6 * j) for j, p in enumerate(("A4", "C5", "E5"))]
    chord = ["A4", "C5", "E5", "A5", "C6", "E6"]; r.vib += [(t, chord[i], .9, 60 + 3 * i) for i, t in enumerate(L)]; r.fill(s4, [TH[1], TH[0], TH[4]], a=k, band="full")
    # 芸当：中間部。球の数だけマリンバ、落ちたら下へ
    ball, drop = evs("ball"), evs("drop"); fall = evs("slide")[0]; kf = max(2, int((fall[0] - s5.a) / s5.u + .06) // 2 * 2); r.fill(s5, TB, half=None, z=kf, band="full", vel=-2)
    hi = ["C6", "A5", "F5", "A5"]; r.mar += [(t, sorted((midi(x) + 12 for x in r.ch(t)[2]))[i % 4], .25, 66 + 4 * (i % 2)) for i, t in enumerate(ball)]
    dn = ["E5", "D5", "C5", "B4", "A4", "G#4", "F4", "E4", "D4", "C4"]; w = fall[1] - fall[0]; r.lead += [(fall[0] + w * i / len(dn), p, w / len(dn) * 1.05, 84 - 2 * i) for i, p in enumerate(dn)]; r.cd.append((fall[0], "E7")); r.walk += [(fall[0], "E2", .5, 84)]; low = ev("low"); r.cd.append((low, "Am")); r.walk.append((low, "A1", .8, 96)); r.tuba.append((low, "A1", .7, 100)); r.gtr += [(low + j * .01, p, .6, 62 - 3 * j) for j, p in enumerate(H["Am"][2])]
    kl = int(np.ceil((low - s5.a) / s5.u + .9)); r.fill(s5, [TH[4]], a=min(kl, s5.n), band="light", vel=-4)
    # 答え：そろばん。一度止めて、珠で上る
    bead, ans = evs("bead"), ev("answer"); ka = max(2, int((ans - s6.a) / s6.u + .06) // 2 * 2); r.fill(s6, [("Dm", "A4' . D5' ."), ("E7", "B4' . E5' .")], half=None, z=ka, band="stop", vel=-6); r.hit(ans, "F", 80, .7); r.lead += line("A4 C5 >E5 -", ans, s6.u, vel=84, swing=.1); kb = int(np.ceil((bead[0] - s6.a) / s6.u)); sc = ["E5", "F#5", "G#5", "A5", "B5", "C6", "D6", "E6"]; r.vib += [(t, sc[i], .5, 46 + 2 * i) for i, t in enumerate(bead)]; r.cd.append((bead[0], "E7")); r.walk.append((bead[0], "E2", .8, 90))
    r.fill(s6, [("E7", ""), ("E7", "")], a=min(s6.n, int(np.ceil((bead[-1] - s6.a) / s6.u))), band="light", vel=0)
    t = s6(s6.n - 1); r.walk += [(t, "E2", .5, 84)]; r.gtr += [(t + j * .025, p, .9, 64 - 3 * j) for j, p in enumerate(H["E7"][2])]      # 最後の一拍：ギターがそっと次へ渡す（無音の穴を作らない）
    # 全景：小唄に戻って締める
    z = max(2, s7.n - 2); r.fill(s7, TH, z=z, band="full", vel=-2); r.end(s7)
    r.done(near=[(0, -9), (passes[0], -7), (passes[-1], -4), (lock - .1, -3), (lock + .12, 0)])
    hole(m, [k for k in r.band if k != "pz"], nm - .22 * s3.u, nm, -14, .02); hole(m, r.band, ans - .4 * s6.u, ans, -16, .03)
    for i, p in enumerate(passes): strike(m, "desk", KNOB[i % 4], p, -11, -.2 + .2 * i, .7 + .05 * i)
    strike(m, "desk", "p01_click4", lock, -4, 0, .6); strike(m, "desk", "p01_woodhit", lock, -8, 0, .9)
    for a, z in evs("page") + evs("curl"): r.page(a + (z - a) * .55)
    for i, (a, z) in enumerate(evs("walk")): i % 3 == 0 and m.foley("feet", LOAF[(i * 3) % 8], z - .06, -3 + even(LOAF[(i * 3) % 8], LOAF), -.3 + .05 * i, .86 + .02 * (i % 3))
    r.seal(ev("big"), 1); r.seal(seal, 3, .2)
    for i, t in enumerate([ev("spot")] + L): strike(m, "desk", KNOB[i % 4], t, -5 - (i > 0) * 3, (i % 3 - 1) * .4, .55 + .03 * i)
    for i, t in enumerate(drop): strike(m, "desk", "p01_woodhit", t + .42, -7 - i, -.5 + .2 * i, .62 + .05 * i)
    for i, t in enumerate(bead): strike(m, "desk", "p01_woodhit", t, -10 + i * .3, -.5 + .14 * i, 1.0 + .03 * (i % 3))
    r.seal(ev("low"), -2, -.3); strike(m, "desk", "p01_click4", evs("pull")[0][0] + .1, -6, 0, .6)
