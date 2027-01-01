"""嫉妬（R03-A）：低い鼓動と短調のピアノ → 二つに分かれる所で鈴が二つ → 本当の人影はチェロ → 信頼で長調の鈴 → 何もない部屋は音を減らして低音 → 怪物が大きくなる所で震える弦 → 手を開くと解ける鈴 → 灯りを自分に向けて長調に開く"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from r03a import *


def main(m):
    p = Poem(m); ev, evs, B, D = m.ev, m.evs, m.beat, m.D; (b1, n1), (b2, n2), (b3, n3), (b4, n4), (b5, n5), (b6, n6), (b7, n7), (b8, n8) = secs(m); c = [0] + list(m.spec["cuts"]) + [D]; k = lambda t: int(round(t / B))
    p.run(b1, n1, ["Bm", "Em"], v=40, sv=52); p.sing(b1, n1, [(0, "F#5", 1, 60), (1, "E5", .5, 52), (1.5, "D5", .5, 50), (2, "C#5", 1.5, 56)], 4); w = ev("wolf"); p.heart(w, -6); p.ring(w, "C#5", -8, 0, False, 2.2); p.pad(0, c[1] - .2, ("B2", "F#3", "D4"))
    p.run(b2, n2, ["G", "A"], v=42, sv=54); s = ev("split"); p.ring(s, "D5", -7, -.5, True); p.ring(s + .22, "F#5", -8, .5, True); p.pad(c[1], c[2] - .2, ("G3", "D4", "B3"))
    p.run(b3, n3, ["Em", "F#m"], v=42, sv=54); p.cello(b3, [("B3", n3 * .5), ("A3", n3 * .5)]); p.heart(ev("real"), -9); p.pad(c[2], c[3] - .1, ("E3", "B3", "G4"))
    p.run(b4, n4, ["D", "G"], v=44, sv=58); tr = ev("trust"); p.ring(tr, "F#5", -10, -.3, True, 2.5); p.ring(tr + .3, "A5", -11, .3, True, 2.5); p.pad(c[3], c[4] - .1, ("D3", "A3", "F#4"), -1)
    d = ev("doubt"); p.run(b5, n5, ["Bm", "F#m"], v=36, sv=48); p.heart(ev("empty"), -10); p.trem(b5, n5, ("A4", "D5"), -30); p.ring(d, "F4", -10, .4, False, 2.5); p.pad(c[4], c[5] - .1, ("B2", "F3", "D4"), -2)
    lo, le = ev("low"), ev("left"); p.run(b6, n6, ["Bm", "Em"], v=38, sv=50); p.heart(lo, -7); p.heart(le, -5); p.ring(lo, "D4", -11, -.4, False, 2); p.ring(le, "C#4", -10, .4, False, 2); p.pad(c[5], c[6] - .1, ("B2", "F#3", "D4"))
    o = ev("opened"); ko = max(b7 + 1, min(b7 + n7 - 2, k(o))); p.run(b7, ko - b7, ["G", "A"], v=42, sv=54); r = b7 + n7 - ko; p.L += [(ko, "D2", r, 62)]; p.G += [(ko, q, r, 60) for q in ("A3", "E4", "F#4", "A4")]; p.P += [(ko + j * .02, q, r, 50) for j, q in enumerate(("D2", "A2", "F#3", "A3", "D4"))]; p.ring(o, "A5", -4, 0, True, 2.8); p.pad(c[6], o, ("G3", "D4", "B3")); p.pad(o, c[7] - .1, ("D3", "A3", "F#4"), -1)
    tu = ev("turn"); p.run(b8, n8, ["D", "G"], v=44, sv=58, half=.25); p.ring(tu, "D6", -6, .2, True, 3); p.ring(tu + .18, "A5", -9, -.3, True, 3); p.heart(tu, -10); p.sing(b8, n8, [(0, "F#5", 1, 58), (1, "E5", 2, 54)], 3); p.cello(b8, [("A3", n8 * .5), ("F#3", n8 * .5)]); p.pad(c[7], D - .3, ("D3", "A3", "E4"))
    p.swell((0, 74), (c[1], 80), (c[2], 76), (tr, 88), (c[4], 66), (d, 84), (c[5], 74), (le, 84), (c[6], 74), (o, 92), (tu, 92), (D - .5, 80), (D - .05, 30)); p.done(); m.master["clear"] = 15.0      # 語りの間は声を曲より 15 dB 上に
    # 「効果音がほとんど聞こえない」の指摘：出来事の鈴を上げ、声が埋もれやすい行の曲は下げる
    m.B["step"]["ride"] = sorted(list(m.B["step"].get("ride") or []) + [(0, 1.5), (D, 1.5)])
    for i in (0, 3, 6, 7):
        e = m.spec["phrases"][i]
        for b in ("piano", "strings", "low", "pad"): m.B[b]["ride"] = sorted(list(m.B[b].get("ride") or []) + [(e["t0"] - .25, 0), (e["t0"], -4), (e["t1"], -4), (e["t1"] + .3, 0)])
