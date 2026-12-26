"""A05-A 近所のお姉さんの音（本編用）。ナイロン弦のギターが歌い、ウクレレ、ウッドベース、ブラシ、柔らかいマリンバ。u = Porch(m)；u.play(拍, 拍, [和音…], 節の番号)；u.climb(出来事…)；u.hit(…)；u.done()"""
import importlib.util
from pathlib import Path
from engine import *
_s = importlib.util.spec_from_file_location("a05score", Path(__file__).resolve().parent.parent / "scores" / "A05-queue.py"); Q = importlib.util.module_from_spec(_s); _s.loader.exec_module(Q)
cells, near, swing, gate, gate_d, tone, sing, fo, last_hit, close, strum = (getattr(Q, k) for k in "cells near swing gate gate_d tone sing fo last_hit close strum".split())
U = {"C": (36, [60, 64, 67, 71]), "Am": (33, [60, 64, 67, 69]), "F": (41, [60, 65, 67, 69]), "G": (43, [59, 62, 65, 69]), "Dm": (38, [60, 62, 65, 69]), "Em": (40, [59, 62, 64, 67]), "Fm": (41, [56, 60, 62, 65]), "E7": (40, [56, 59, 62, 64])}
# 和音ごとの節（4 拍）。0 いつもの歌、1 静かな受け、2 上がっていく歌
M = {"C": [[(0, "E5", 1), (1, "G5", .5), (1.5, "A5", 1), (2.5, "G5", .5), (3, "E5", .9)], [(.5, "G4", .5), (1, "C5", .5), (1.5, "D5", .5), (2, "E5", 1.5)], [(0, "C5", .5), (.5, "E5", .5), (1, "G5", 1), (2, "C6", 1.5)]], "Am": [[(0, "C5", 1), (1, "E5", .5), (1.5, "D5", 1.4), (3, "C5", .9)], [(1, "E5", .5), (1.5, "C5", .5), (2, "A4", 1.6)], [(0, "A4", .5), (.5, "C5", .5), (1, "E5", 1), (2, "A5", 1.5)]],
     "F": [[(0, "A4", 1), (1, "C5", .5), (1.5, "F5", 1.4), (3, "E5", .9)], [(.5, "A4", .5), (1, "C5", .5), (1.5, "F5", 2)], [(0, "F4", .5), (.5, "A4", .5), (1, "C5", 1), (2, "F5", 1.5)]], "G": [[(0, "D5", .5), (.5, "B4", .5), (1, "G4", .9), (2, "B4", .5), (2.5, "D5", 1.4)], [(1, "D5", .5), (1.5, "B4", .5), (2, "G4", 1.6)], [(0, "G4", .5), (.5, "B4", .5), (1, "D5", 1), (2, "G5", 1.5)]],
     "Dm": [[(0, "F5", 1), (1, "E5", .5), (1.5, "D5", 1.4), (3, "A4", .9)], [(.5, "D5", .5), (1, "F5", .5), (1.5, "E5", 2)], [(0, "D5", .5), (.5, "F5", .5), (1, "A5", 1), (2, "G5", 1.5)]], "Em": [[(0, "G5", 1), (1, "E5", .5), (1.5, "D5", 1.4), (3, "B4", .9)], [(1, "G4", .5), (1.5, "B4", .5), (2, "E5", 1.6)], [(0, "E5", .5), (.5, "G5", .5), (1, "B5", 1), (2, "G5", 1.5)]], "Fm": [[(0, "Ab4", 1), (1, "C5", 2.5)]] * 3, "E7": [[(0, "G#4", 1), (1, "B4", .5), (1.5, "D5", 2)]] * 3}


class Porch:
    def __init__(s, m): s.m = m; s.K = [0] + [near(m, t) for t in m.spec["cuts"]] + [near(m, m.D)]; s.uk, s.bs, s.gt, s.mb, s.br, s.xk, s.CH, s.W = ([] for _ in range(8)); s.R = np.random.default_rng(5); s.sw = lambda p: m.b(swing(p, .57)); m.bus("desk", "sfx", gain=-7, fx=[pb.HighpassFilter(90), pb.LowpassFilter(2800)], send={"room": -9, "studio": -16}, duck=-2)
    def play(s, a, z, har, tune=0, brush=True, v=0):
        m = s.m
        for i, (k, n) in enumerate(cells(a, z)):
            h = har[i % len(har)]; root, up = U[h]; s.CH.append((m.b(k), up)); g = lambda q: s.sw(k + q)
            for q, l, w in ((0, .9, 66), (1, .35, 58), (1.5, .8, 50), (2.5, .4, 52), (3, .8, 62)):
                if q < n: s.uk += strum(g(q), up if q != 1.5 else up[::-1][:3], min(l, n - q) * m.beat, w + v)
            s.bs += [(g(q), root + d, l * m.beat, w + v) for q, d, l, w in ((0, 0, 1.3, 88), (1.5, 0, .4, 60), (2, 7 if root < 40 else -5, 1.2, 78), (3.5, 0, .4, 58)) if q < n]
            if tune is not None: s.gt += sing([(g(q), midi(p), min(d, n - q) * m.beat * .98, 84 + v) for q, p, d in M[h][tune] if q < n - .1])
            if brush: s.br += [(g(q), KIT["brush"], int(w + s.R.integers(-4, 5))) for q, w in ((0, 30), (1, 52), (2, 28), (2.5, 22), (3, 54), (3.5, 24)) if q < n]
    def gap(s, a, z): s.W.append((a, z))
    def climb(s, T, p0, v=60, d=.4): s.CH.sort(); s.mb += [(t, p, d, v + min(18, 2 * i)) for i, (t, p) in enumerate(zip(T, Q.climb(s.CH, T, p0)))]; s.m.hits += [(round(t, 3), "marimba") for t in T]
    def bell(s, t, *ps, v=66, gap=.07, d=.7): s.mb += [(t + gap * j, midi(p), d, v - 3 * j) for j, p in enumerate(ps)]; s.m.hits.append((round(t, 3), "marimba"))
    def hit(s, t, h="C", d=1.4, v=80): root, up = U[h]; s.CH.append((t, up)); s.xk += [("u", q) for q in strum(t, up, d, v, .016)] + [("b", (t, root, d * .8, v + 12))]; s.m.hits.append((round(t, 3), "guitar"))
    def end(s): t = last_hit(s.m, s.m.b(s.K[-1] - 1)); s.gap(t - .02, s.m.D + 1); s.xk += [("u", q) for q in strum(t, [60, 64, 67, 71, 74], s.m.D - t, 72, .022)] + [("b", (t, 36, s.m.D - t, 88)), ("g", (t, 76, s.m.D - t, 74))]; return t
    def done(s):
        m = s.m; W = s.W; X = lambda k: [q for j, q in s.xk if j == k]; B = m.bus
        B("gtr", "music", level=-21, fx=[pb.HighpassFilter(120), pb.PeakFilter(260, -2, 1), pb.LowpassFilter(7500)], send={"room": -9, "hall": -15}, pan=.1, duck=-6); m.play("gtr", PRG["nylon"], gate(s.gt, W) + X("g"), human=.01); B("uke", "music", level=-24, fx=[pb.HighpassFilter(180), pb.LowpassFilter(5500)], send={"room": -9, "hall": -17}, pan=-.34, duck=-6); m.play("uke", 24, gate(s.uk, W) + X("u"), bank=8, human=.008)
        B("mar", "music", level=-24, fx=[pb.HighpassFilter(160), pb.LowpassFilter(4200)], send={"room": -9, "hall": -13}, pan=.36, duck=-4); m.play("mar", PRG["marimba"], s.mb or [(0, 60, .05, 1)], human=.006); B("bass", "music", level=-22, fx=[pb.HighpassFilter(38), pb.PeakFilter(800, 2, 1), pb.LowpassFilter(3000), pb.Compressor(-22, 2.2, 12, 140)], send={"room": -16}, duck=-2.5); m.play("bass", PRG["upright"], gate(s.bs, W) + X("b"), human=.008)
        B("brush", "music", level=-32, fx=["lowcut300", pb.LowpassFilter(7000)], send={"room": -9}, pan=-.08, duck=-3); m.kit("brush", gate_d(s.br, W), 40, human=.008); m.master = dict(voice_space=("room", -22), target=-14.5, clear=13.5)
    def tap(s, t, g=0, p=0, r=.85, name="r02_block2"): fo(s.m, "desk", name, t, g, p, r, at_peak=True)
