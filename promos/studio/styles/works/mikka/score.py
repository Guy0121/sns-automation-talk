"""三日坊主（A05-A）：三つの印に三つの音、歌いかけて → ますが増えるほど上がり、66 日で和音 → 絵が一つ描けるたびマリンバ → 18 日は軽く、254 日は長い坂 → 曲線と一緒に歌が上がる → 三日目は一度止まって低い音 → 印三つ、さぼりで一拍抜けて、何事もなく続く → 朝ごはんから歌が戻って、最後の印で終わる"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from a05a import *


def main(m):
    u = Porch(m); ev, evs, B, b = m.ev, m.evs, m.beat, m.b; K = u.K; up = lambda t: int(np.ceil(t / B - .06)); fl = lambda t: int(t / B + .06)
    a, z = evs("grid")[0]; at = ev("atari"); u.play(0, K[1], ["C", "F", "G"], 1); u.climb(evs("day3"), 72, 66); [u.tap(t, -3, -.3 + .2 * i, .9 + .05 * i) for i, t in enumerate(evs("day3"))]; u.hit(at, "C"); u.climb([a + (z - a) * i / 14 for i in range(14)], 60, 50, .25); u.gap(z - B * .4, z); u.hit(z, "C", 1.6, 88); u.bell(z, "C5", "G5", "C6", v=72)
    ic = evs("icon"); u.play(K[1], K[2], ["Am", "F", "C", "G"], 0); [u.bell(e, p, v=62) for (s, e), p in zip(ic, ("E5", "G5", "C6"))]; d18 = ev("d18"); d0, d1 = evs("d254")[0]; u.bell(d18, "G5", "C6", v=70); u.climb([d0 + (d1 - d0) * i / 9 for i in range(9)], 55, 52, .3); u.gap(d1 - B * .35, d1); u.hit(d1, "F", 1.2, 86); u.tap(d1, 0, .3, .7)
    c0, c1 = evs("curve")[0]; h, an = ev("here"), ev("ans"); u.play(K[2], up(c0), ["Dm"], None); u.play(up(c0), max(up(c0) + 1, fl(h)), ["F", "G", "C"], 2); u.climb([c0 + (c1 - c0) * (1 - (1 - i / 11) ** .55) for i in range(11)], 60, 52, .35); u.gap(h - B * .3, h + B * .9); u.xk.append(("b", (h, 33, B * 1.2, 92))); u.bell(h, "A4", "E4", v=70); u.tap(h, 0, -.3, .7); u.play(max(up(c0) + 1, fl(h)), K[3], ["Am", "F", "G"], 1); u.hit(an, "F", 1.0, 78)
    r = evs("row"); ms, ok, ag = ev("miss"), ev("ok"), ev("again"); u.play(K[3], K[4], ["C", "Am", "F", "G"], 0); u.climb(r, 67, 66); [u.tap(t, -4, -.4 + .1 * i, 1) for i, t in enumerate(r)]; u.gap(ms - .02, ms + B * .95); u.bell(ms, "Eb4", v=64, d=.3); u.tap(ms, 0, 0, .62); u.hit(ok, "F", 1.0, 80); u.climb([ag] + evs("rest")[:2], 67, 68); [u.tap(t, -4, .1 * i, 1.05) for i, t in enumerate([ag] + evs("rest")[:2])]
    t0, t1 = evs("toast")[0]; l0, l1 = evs("link")[0]; q, e = ev("cue"), ev("last"); u.play(K[4], K[5], ["C", "F", "G", "C"], 0); u.bell(t1, "E5", "G5", v=62); u.climb([l0 + (min(l0 + .5, l1) - l0) * i / 3 for i in range(4)], 64, 56, .3); u.hit(q, "G", 1.0, 82); u.end(); u.bell(e, "C6", "E6", v=68); u.tap(e, 0, .2, .95); u.done(); close(m)
