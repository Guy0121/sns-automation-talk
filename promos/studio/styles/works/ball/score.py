"""無視の痛み（R03-A）：低い弦と、ひとりのピアノ（闇）→ 三人で回る場面だけ長調、球が届くたびに鈴 → 来なくなると鈴は右へ遠のき、低音が半音沈む → 三つが薄れるたび、音が一つずつ消える → 機械でも同じ、低い一打 → 胸の警報は鼓動と鈴、和音が一段ずつ上がる → 長調に解けて、球を渡すところで歌が戻り、九度で終わる"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "audio" / "kits"))
from r03a import *


def main(m):
    p = Poem(m); ev, evs, B, D = m.ev, m.evs, m.beat, m.D; S = secs(m); (b1, n1), (b2, n2), (b3, n3), (b4, n4), (b5, n5), (b6, n6), (b7, n7) = S; c = [0] + list(m.spec["cuts"]) + [D]; k = lambda t: int(round(t / B))
    # 1 闇：最初の一音から。機械の球は規則正しい低い鈴
    p.run(b1, n1, ["Bm", "G"], v=42, sv=54); p.sing(b1, n1, [(0, "F#5", 1, 66), (1, "E5", .5, 56), (1.5, "D5", .5, 54), (2, "C#5", 1, 58), (3, "B4", 1, 52)], 4); [p.ring(t, ("B4", "F#4")[i % 2], -9, .25 + .35 * (i % 2)) for i, t in enumerate(evs("toss"))]; p.pad(0, c[1] - .2, ("B2", "F#3", "D4"))
    # 2 三人で：長調の歌
    p.run(b2, n2, ["D", "Bm", "G", "A"], v=46, sv=60); p.sing(b2, n2, [(.5, "A4", .5, 54), (1, "D5", 1.5, 66), (2.5, "E5", .5, 58), (3, "F#5", 1.5, 72)], 5); [p.ring(t, ("D5", "F#5", "A5")[(i + 0) % 3], -4, (.1, .5, -.5)[i % 3], True) for i, t in enumerate(evs("ring"))]; p.pad(c[1], c[2] - .2, ("D3", "A3", "E4"))
    # 3 来なくなる：最初だけ届き、あとは遠のく。歌は途中で切れる
    co = evs("cold")[0][0]; kc = max(b3 + 1, min(b3 + n3 - 2, k(co))); p.run(b3, kc - b3, ["G", "A"], v=44, sv=56); p.P += [(b3 + .5, "B4", .5, 56), (b3 + 1, "D5", .8, 60)]; p.ring(ev("last_in"), "A5", -3, -.5, True); [p.ring(t, ("E5", "D5")[i % 2], -6 - 1.5 * i, .35 + .3 * (i % 2)) for i, t in enumerate(evs("skip"))]
    p.L.append((kc, "Bb1", b4 - kc, 58)); p.P += [(kc, "Bb2", 2, 44), (kc + .03, "F3", 2, 38), (kc + 1.5, "D6", 1, 42)]; p.trem(kc, b4 - kc, ("A4", "D5")); p.pad(c[2], co, ("G3", "D4")); p.pad(co - .2, c[3], ("Bb2", "F3", "D4", "A4"), -1); p.heart(co, -5)
    # 4 三つが薄れる：一つごとに音が下り、伴奏が減る
    f = evs("fade3"); p.L.append((b4, "G1", n4, 52)); p.G += [(b4, u, n4, 48) for u in ("Bb3", "D4")]
    for i, (t, q) in enumerate(zip(f, (("A5", "D5", "Bb4"), ("G5", "D5"), ("F5",)))): p.P += [(t / B + .02 * j, u, 1.6, 58 - 7 * i - 5 * j) for j, u in enumerate(q)]; cascade(m, "step", t + .2, t + 1.1, [("A5", "F5", "D5", "Bb4"), ("G5", "D5", "Bb4"), ("F5", "D5")][i], 40 - 6 * i, 24)
    p.pad(c[3], c[4] - .1, ("G2", "D3", "Bb3"), -1)
    # 5 機械でも、嫌いな人でも：ひとりのピアノ。「同じ」「痛い」に低い一打
    sm, hu, th = ev("same"), ev("hurt"), ev("thorn"); kt = max(b5 + 2, k(th)); p.chord(b5, kt - b5, "Em", v=42, sv=50); p.sing(b5, kt - b5, [(.5, "G5", 1, 54), (1.5, "F#5", .5, 48), (2, "E5", 1.2, 52), (3.25, "D5", .75, 46)], 4); p.chord(kt, b6 - kt, "F#m", v=46, sv=54); p.trem(kt, b6 - kt, ("A4", "E5"), -21); p.sing(kt, b6 - kt, [(.25, "A5", .75, 58), (1, "G#5", .5, 50), (1.5, "F#5", 1.2, 54)], 3)
    p.heart(sm, -2); p.heart(hu, 0, (74, 41)); p.pad(c[4], th, ("E3", "B3", "F#4")); p.pad(th, c[5] - .1, ("F#3", "C#4", "A4"))
    # 6 警報：一拍ごとの鈴と鼓動。和音は上がり、「弱いからでは、ない」で長調へ
    bl = evs("bell"); w0 = m.spec["phrases"][7]["t0"]; kw = max(b6 + 2, min(b7 - 1, k(w0))); p.run(b6, kw - b6, ["G", "A", "Bm"], v=44, sv=58); [(p.ring(t, "B5" if i % 2 == 0 else "A5", -5, .1), p.heart(t, -7 + min(3, i))) for i, t in enumerate(bl)]; al = ev("alarm"); p.P += [(al / B, "F#5", 1.5, 74), (al / B + .02, "B4", 1.5, 58)]; p.cello(b6, [("B3", 1), ("A3", 1), ("C#4", 1), ("E4", max(1, kw - b6 - 3))])
    p.run(kw, b7 - kw, ["D", "G"], v=46, sv=62); p.sing(kw, b7 - kw, [(0, "F#5", 1, 66), (1, "E5", .5, 58), (1.5, "D5", 1, 60)], 3); p.pad(c[5], w0, ("G3", "D4", "B3")); p.pad(w0, c[6] - .1, ("D3", "A3", "F#4"))
    # 7 隣へ：上がっていき、届いた瞬間に開く
    a, z = evs("give")[0]; ar = ev("arrive"); ka = max(b7 + 1, min(b7 + n7 - 2, k(ar))); p.run(b7, ka - b7, ["G", "A"], every=max(1, (ka - b7) / 2), v=48, sv=62, half=.25); p.sing(b7, ka - b7, [(0, "B4", .5, 60), (.5, "D5", .5, 62), (1, "E5", 1, 66)], 2); p.ring(z, "D6", -2, .5, True, 3); r = b7 + n7 - ka
    p.L += [(ka, "D2", r, 70), (ka, "D1", r, 52)]; p.G += [(ka, u, r, 66) for u in ("A3", "E4", "F#4", "A4")]; p.P += [(ka + j * .02, u, r, 58) for j, u in enumerate(("D2", "A2", "F#3", "A3", "D4"))] + [(ka, "F#5", r * .5, 74), (ka + r * .45, "E5", r * .55, 58)]; p.pad(c[6], ar, ("G3", "D4", "B3")); p.pad(ar, D - .3, ("D3", "A3", "E4"), 1); p.cello(ka, [("A3", r * .5), ("F#3", r * .5)])
    p.swell((0, 78), (c[1], 84), (c[1] + 2 * B, 104), (c[2], 88), (co, 70), (c[3], 60), (f[2], 50), (c[4], 48), (hu, 82), (c[5], 64), (al, 100), (w0, 84), (c[6], 90), (ar, 118), (D - .5, 82), (D - .05, 30)); breeze(m, "air", co - B, c[5])
    p.done(hush=[(c[3], -2.5), (c[5], -2.5)])
