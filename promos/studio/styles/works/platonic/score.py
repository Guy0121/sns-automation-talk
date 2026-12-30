"""プラトニック（R03-A）：静かなピアノ → 札に線が引かれる瞬間に鈴 → はしごが現れる和音 → 一段上るたびに鈴が一段高く、和音が明るく → いちばん上で長調に開く → 振り返ると遠い鼓動 → 答えで広がる → 最後は開いた九度"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from r03a import *


def main(m):
    p = Poem(m); ev, evs, B, D = m.ev, m.evs, m.beat, m.D; (b1, n1), (b2, n2), (b3, n3), (b4, n4), (b5, n5), (b6, n6), (b7, n7), (b8, n8) = secs(m); c = [0] + list(m.spec["cuts"]) + [D]; k = lambda t: int(round(t / B))
    up = evs("up")
    # 1 体の恋から
    p.run(b1, n1, ["Bm", "G"], v=40, sv=52); p.sing(b1, n1, [(0, "F#5", 1, 62), (1, "E5", .5, 52), (1.5, "D5", .5, 50), (2, "C#5", 1.5, 56)], 4); x = ev("cross"); p.ring(x, "A5", -5, 0, True, 2.5); p.heart(x, -6); p.pad(0, c[1] - .2, ("B2", "F#3", "D4"))
    # 2 はしごが現れる
    p.run(b2, n2, ["G", "A"], v=42, sv=54); [p.ring(t, n, -12 + i, (-.3, .3)[i % 2], True) for i, (t, n) in enumerate(zip(evs("rails"), ("D4", "E4", "F#4", "A4", "B4", "D5")))]; p.pad(c[1], c[2] - .2, ("G3", "D4", "B3"))
    # 3〜5 上る：一段ごとに鈴が高くなる
    p.run(b3, n3, ["D", "G"], v=44, sv=54); p.run(b4, n4, ["Em", "A"], v=46, sv=56)
    ko = max(b5 + 1, min(b5 + n5 - 2, k(up[5]))); p.run(b5, ko - b5, ["G", "A"], v=46, sv=60); r = b5 + n5 - ko; p.L += [(ko, "D2", r, 66)]; p.G += [(ko, q, r, 64) for q in ("A3", "E4", "F#4", "A4")]; p.P += [(ko + j * .02, q, r, 56) for j, q in enumerate(("D2", "A2", "F#3", "A3", "D4"))] + [(ko, "F#5", r * .6, 72)]
    for i, (t, n) in enumerate(zip(up, ("D5", "E5", "F#5", "A5", "B5", "D6"))): p.ring(t, n, -5 + i * .6, (-.35, .35)[i % 2], True, 2.2)
    p.heart(up[0], -4); p.pad(c[2], c[3] - .1, ("D3", "A3", "F#4")); p.pad(c[3], c[4] - .1, ("E3", "B3", "G4")); p.pad(c[4], up[5], ("G3", "D4", "B3")); p.pad(up[5], c[5] - .1, ("D3", "A3", "F#4"), -2)
    # 6 振り返る：遠くの鼓動
    s = ev("small"); p.run(b6, n6, ["F#m", "Bm"], v=40, sv=52); p.heart(s - B, -10); p.heart(s, -13, (74, 41)); p.ring(s, "F#4", -12, -.5, False, 2.5); p.pad(c[5], c[6] - .1, ("F#3", "C#4", "A4"))
    # 7 答え：広がる
    st, go = ev("stop"), ev("go"); ka = max(b7 + 1, min(b7 + n7 - 2, k(go))); p.run(b7, ka - b7, ["G", "A"], v=44, sv=58); r = b7 + n7 - ka; p.L += [(ka, "D2", r, 66)]; p.G += [(ka, q, r, 62) for q in ("A3", "E4", "F#4", "A4")]; p.P += [(ka + j * .02, q, r, 54) for j, q in enumerate(("D2", "A2", "F#3", "A3", "D4"))]
    p.ring(st, "D5", -10, 0, False, 1.5); p.ring(go, "D6", -3, .3, True, 3); p.pad(c[6], go, ("G3", "D4", "B3")); p.pad(go, c[7] - .1, ("D3", "A3", "F#4"), 1)
    # 8 何段目：開いたままの九度
    a = ev("ask"); p.run(b8, n8, ["D", "G"], v=42, sv=56, half=.25); p.ring(a, "E6", -8, .4, True, 3); p.ring(a + .12, "A5", -11, -.4, True, 3); p.heart(a, -12); p.sing(b8, n8, [(0, "F#5", 1, 58), (1, "E5", 2, 54)], 3); p.cello(b8, [("A3", n8 * .5), ("F#3", n8 * .5)]); p.pad(c[7], D - .3, ("D3", "A3", "E4"))
    p.swell((0, 72), (c[1], 80), (c[2], 74), (c[3], 80), (c[4], 80), (up[5], 92), (c[5], 74), (c[6], 82), (go, 108), (c[7], 90), (D - .5, 82), (D - .05, 30)); p.done()
    m.master["clear"] = 15.0      # 語りの間は声を曲より 15 dB 上に
    e = m.spec["phrases"][4]      # 5 行目は和音が明るくなる所で声が埋もれやすいので、その間だけ下げる
    for b in ("piano", "strings", "low", "pad", "step"): m.B[b]["ride"] = sorted(list(m.B[b].get("ride") or []) + [(e["t0"] - .25, 0), (e["t0"], -5), (e["t1"], -5), (e["t1"] + .3, 0)])
