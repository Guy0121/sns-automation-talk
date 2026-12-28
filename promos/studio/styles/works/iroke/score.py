"""色気（R03-A）：ひとりのピアノ → 半分ずつ近づくたびに鈴が一段高く → 重なると低音が半音沈み、音が消えていく → 実験は紙の上の軽い分散 → 惹かれる瞬間に鈴 → 考えるたびに小さな鈴が重なる → 答えで長調に開く → 足あとは鼓動、最後の一歩は開いたまま"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from r03a import *


def main(m):
    p = Poem(m); ev, evs, B, D = m.ev, m.evs, m.beat, m.D; (b1, n1), (b2, n2), (b3, n3), (b4, n4), (b5, n5), (b6, n6), (b7, n7), (b8, n8) = secs(m); c = [0] + list(m.spec["cuts"]) + [D]; k = lambda t: int(round(t / B))
    # 1 静かな本音
    p.run(b1, n1, ["Bm", "G"], v=42, sv=52); p.sing(b1, n1, [(0, "F#5", 1, 64), (1, "E5", .5, 54), (1.5, "D5", .5, 52), (2, "C#5", 1.5, 58)], 4); l = ev("light"); p.ring(l, "F#5", -4, 0, True, 2.5); p.heart(l, -6); p.pad(0, c[1] - .2, ("B2", "F#3", "D4"))
    # 2 半分ずつ近づく：鈴が一段ずつ上がる
    p.run(b2, n2, ["G", "A"], v=44, sv=56); up = ("A4", "D5", "F#5", "A5", "B5"); [p.ring(t, up[i % 5], -10 + i, (-.3, .3)[i % 2], True) for i, t in enumerate(evs("half"))]; p.trem(b2, n2, ("A4", "D5"), -28); p.pad(c[1], c[2] - .2, ("G3", "D4", "B3"))
    # 3 重なると消える
    o = ev("out"); ko = max(b3 + 1, min(b3 + n3 - 2, k(o))); p.run(b3, ko - b3, ["D", "A"], v=44, sv=56); p.L.append((ko, "Bb1", b4 - ko, 56)); p.P += [(ko, "Bb2", 2, 40), (ko + .03, "F3", 2, 34)]; p.ring(o, "D5", -8, 0, False, 2.5); p.heart(o, -3); p.pad(c[2], o, ("D3", "A3", "F#4")); p.pad(o - .2, c[3], ("Bb2", "F3", "D4"), -2)
    # 4 実験
    p.run(b4, n4, ["D", "G"], v=42, sv=50, half=.5); [p.ring(t, ("D5", "F#5")[i % 2], -6, (-.5, .5)[i % 2]) for i, t in enumerate(evs("cards"))]; p.pad(c[3], c[4] - .1, ("D3", "A3", "E4"))
    # 5 惹かれる
    u = ev("turn"); p.run(b5, n5, ["Em", "A"], v=44, sv=56); p.sing(b5, n5, [(0, "B4", 1, 54), (1, "C#5", .5, 56), (1.5, "E5", 1.5, 66)], 3); p.ring(u, "A5", -3, .5, True, 2); p.heart(u, -4, (74, 41)); p.pad(c[4], c[5] - .1, ("E3", "B3", "F#4"))
    # 6 何度も考える：小さな鈴が積み重なる
    th = evs("think"); p.run(b6, n6, ["F#m", "Bm"], v=40, sv=52); [p.ring(t, ("F#5", "A5", "C#6", "E6")[i % 4], -11, (-.6, -.2, .2, .6)[i % 4], True) for i, t in enumerate(th)]; p.pad(c[5], c[6] - .1, ("F#3", "C#4", "A4"))
    # 7 答え：長調に開く
    an, ar = ev("answer"), ev("arrive"); ka = max(b7 + 1, min(b7 + n7 - 2, k(an))); p.run(b7, ka - b7, ["G", "A"], v=46, sv=58); r = b7 + n7 - ka; p.L += [(ka, "D2", r, 66)]; p.G += [(ka, q, r, 64) for q in ("A3", "E4", "F#4", "A4")]; p.P += [(ka + j * .02, q, r, 56) for j, q in enumerate(("D2", "A2", "F#3", "A3", "D4"))] + [(ka, "F#5", r * .6, 72)]; p.ring(ar, "D6", -3, .3, True, 3); p.pad(c[6], ar, ("G3", "D4", "B3")); p.pad(ar, c[7] - .1, ("D3", "A3", "F#4"), 1)
    # 8 最後の一歩：鼓動と、開いたままの九度
    st = evs("step"); p.run(b8, n8, ["D", "G"], v=42, sv=56, half=.25); [p.heart(t, -15 + i) for i, t in enumerate(st)]; la = ev("last"); p.ring(la, "E6", -8, .4, True, 3); p.ring(la + .1, "A5", -11, -.4, True, 3); p.sing(b8, n8, [(0, "F#5", 1, 60), (1, "E5", 2, 56)], 3); p.cello(b8, [("A3", n8 * .5), ("F#3", n8 * .5)]); p.pad(c[7], D - .3, ("D3", "A3", "E4"))
    # 実音：衣擦れと、雪を踏むような足音。出来事の瞬間に合わせる
    m.bus("fx", "sfx", level=-27, fx=[pb.HighpassFilter(90), pb.LowpassFilter(4200)], send={"hall": -12}, duck=-3)
    def fx(name, t, g=0, pan=0, rate=1.0): m.foley("fx", name, t, g, pan, rate, at_peak=True); m.hits.append((round(t, 3), name))
    fx("r03_cloth1", o - .8, 2); fx("r03_cloth3", o, -4); [fx("r03_cloth4", t, -6, (-.4, .4)[i % 2]) for i, t in enumerate(evs("cards"))]; fx("r03_snow1", u + .1, 0, .3); fx("r03_cloth2", an, -5); [fx("r03_snow%d" % (1 + i % 6), t, -4 + i * .6, -.4 + .16 * i) for i, t in enumerate(st)]
    p.swell((0, 74), (c[1], 82), (c[2], 96), (o, 80), (c[3], 58), (c[4], 66), (u, 86), (c[5], 74), (c[6], 80), (ar, 112), (c[7], 92), (D - .5, 84), (D - .05, 30)); breeze(m, "air", o - B, c[3]); p.done(hush=[(c[2], -2.5)])
    m.master["clear"] = 14.0      # 語りの間は声を曲より 14 dB 上に
