"""P02-A 報道番組の切れ味の音（本編用）。乾いたクール・ジャズ：ウッドベース、ブラシ、エレピ、ビブラフォンの「タ・タ・ターン」、遠いクラビネット。
d = Desk(m)；d.play(場面の番号, [和音…], thin=, clav=, ride=, motif=)；d.climb(出来事の時刻…)；d.hit(時刻, 和音)；d.gap(始, 終)；d.done()"""
import importlib.util
from pathlib import Path
from engine import *
_s = importlib.util.spec_from_file_location("p02score", Path(__file__).resolve().parent.parent / "scores" / "P02-queue.py"); P = importlib.util.module_from_spec(_s); _s.loader.exec_module(P)
cells, near, swing, gate, gate_d, pick, soft, fo, close, last_hit = (getattr(P, k) for k in "cells near swing gate gate_d pick soft fo close last_hit".split())
C = {"Dm": (38, [60, 64, 65, 69]), "G": (43, [59, 64, 65, 69]), "Gm": (31, [58, 62, 65, 69]), "C": (36, [58, 62, 64, 69]), "F": (41, [57, 60, 64, 67]), "Bb": (34, [57, 60, 62, 65]), "A": (33, [55, 58, 61, 65]), "E": (40, [56, 58, 62, 65])}
TA = {"Dm": ("A4", "C5", "E5"), "G": ("A4", "B4", "F5"), "Gm": ("A4", "Bb4", "D5"), "C": ("G4", "Bb4", "E5"), "F": ("A4", "C5", "G5"), "Bb": ("A4", "C5", "F5"), "E": ("G#4", "Bb4", "D5"), "A": ("G4", "Bb4", "C#5")}


class Desk:
    def __init__(s, m):
        s.m = m; s.K = [0] + [near(m, t) for t in m.spec["cuts"]] + [near(m, m.D)]; s.R = np.random.default_rng(3); s.W = []; s.CH = []; s.hits = []
        s.bs, s.ep, s.cl, s.vb, s.br, s.kk, s.rd = ([] for _ in range(7)); s.xb, s.xe, s.xv, s.xk, s.xd, s.pz = ([] for _ in range(6)); s.sw = lambda p: m.b(swing(p, .57, .25))
    def play(s, i, har, thin=False, clav=False, ride=False, motif=(0,), k0=None, k1=None, tail=True):
        """場面 i を和音の並びで埋める。motif＝三つの音を鳴らす小節の番号（場面の頭から 4 拍ずつ数える）。tail＝次の場面へ半音で下りる"""
        m, b, sw, R = s.m, s.m.b, s.sw, s.R; a, z = s.K[i] if k0 is None else k0, s.K[i + 1] if k1 is None else k1; cs = cells(a, z); nxt = s.K[i + 1] == z and i + 2 < len(s.K) and tail
        for j, (k, n) in enumerate(cs):
            h = har[pick(j, len(cs), len(har))] if len(har) > 1 else har[0]; root, up = C[h]; s.CH.append((b(k), up)); last = k + n == z and nxt; g = lambda q: sw(k + q); lo = root + 12 * (root < 33)
            s.bs += [(g(q), lo + d, l * m.beat, v) for q, d, l, v in ([(0, 0, 1.2, 104), (1.5, 12, .2, 62), (1.75, 10, .22, 70), (2.5, 7, .75, 92), (3.5, 5 if j % 2 else 3, .4, 74)] if not thin else [(0, 0, 1.9, 92), (2, 7, .9, 78), (3, 3, .8, 70)]) if q < n - (.55 if last else 0)]
            if last and n > 1: s.bs += [(g(n - .5), lo + 2, .24 * m.beat, 78), (g(n - .25), lo + 1, .22 * m.beat, 84)]
            s.ep += [(g(q) + .009 * e + R.uniform(0, .004), u, min(l, n - q) * m.beat, v - 4 * e) for q, l, v in (((0, 1.4, 74), (2.75, .5, 58)) if not thin else ((0, 3.6, 66),)) if q < n for e, u in enumerate(up)]
            if clav and not last: s.cl += [(g(q) + .003 * e, u, .07, v) for q, v in ((.75, 60), (3.25, 70)) if q < n - .5 for e, u in enumerate(up[1:3])]
            if j in motif: s.vb += [(g(q), midi(p), min(d, n - q) * m.beat, v) for q, p, d, v in zip((.5, 1, 1.5), TA[h], (.42, .42, 2.2), (72, 80, 94)) if q < n - .1]
            for q in range(n):
                s.br += [(g(q), KIT["snare"], 84 if not thin else 52)] if q == 2 else [(g(q), KIT["brush"], int(R.integers(24, 34)))] if q else []
                if not thin: s.br += [(g(q + .75), KIT["brush"], int(R.integers(18, 28)))]
                s.rd += [(g(q), KIT["ride"], [44, 32, 40, 34][q % 4])] + ([(g(q + .75), KIT["ride"], 24)] if q % 2 else []) if ride else [(g(q), KIT["pedal"], 46)] if q % 2 else []
            s.kk += [(g(q), KIT["kick"], v) for q, v in (((0, 88), (1.75, 58), (2.75, 66)) if not thin else ((0, 74),)) if q < n]
            if last and n > 1: s.br += [(g(n - .5), KIT["snare"], 54), (g(n - .25), KIT["ltom"], 66)]
    def up(s, t): return [u for q, u in sorted(s.CH) if q <= t + .03][-1]
    def gap(s, a, z): s.W.append((a, z))
    def climb(s, T, p0, vel=54, bus="pz", d=.22): getattr(s, bus).extend((t, p, d, vel + min(24, 2 * i)) for i, (t, p) in enumerate(zip(T, P.climb(s.CH, T, p0))))
    def hit(s, t, h="Dm", v=104, d=.6, top=None):
        """決めの一打：低音、エレピの和音、キック"""
        root, up = C[h]; lo = root + 12 * (root < 33); s.CH.append((t, up)); s.CH.sort(); s.xb.append((t, lo, d, v)); s.xe += [(t + .008 * j, u, d, v - 24 - 4 * j) for j, u in enumerate([lo + 12] + up)]; s.xk.append((t, KIT["kick"], v)); s.xd.append((t, KIT["snare"], 78)); top and s.xv.append((t, midi(top), max(d, .5), 84)); s.hits.append(t)
    def end(s):
        m = s.m; t = last_hit(m, m.b(s.K[-1] - 1.5) if m.b(s.K[-1] - 1.5) > max(p["t1"] for p in m.spec["phrases"]) + .04 else m.b(s.K[-1] - 1)); s.fin = t; s.xb.append((t, 38, 1.2, 100)); s.xe += [(t + .02 * j, u, 1.4, 78 - 4 * j) for j, u in enumerate((50, 57, 60, 64, 65))]; s.xv.append((t, 69, 1.4, 84)); s.xk.append((t, KIT["kick"], 80)); s.xd.append((t, KIT["brush"], 46)); s.gap(t - .02, m.D + 1); return t
    def done(s):
        m = s.m; cut = lambda x: gate(x, s.W); cd = lambda x: gate_d(x, s.W); B = m.bus
        B("bass", "music", level=-19, fx=[pb.HighpassFilter(38), pb.PeakFilter(240, -2, .9), pb.PeakFilter(900, 3, .9), pb.LowpassFilter(4200), pb.Compressor(-22, 2.6, 12, 140)], send={"room": -17}, duck=-2.5); m.play("bass", PRG["upright"], cut(s.bs) + s.xb, human=.007)
        B("ep", "music", level=-22, fx=[pb.HighpassFilter(150), pb.PeakFilter(420, -3, .9), pb.HighShelfFilter(3000, 2), pb.LowpassFilter(7000), pb.Chorus(.7, .12, 8, 0, .25)], send={"room": -10, "plate": -14}, pan=-.28, duck=-6); m.play("ep", PRG["rhodes"], cut(s.ep) + s.xe, human=.008)
        B("vibes", "music", level=-20.5, fx=[pb.HighpassFilter(200), pb.HighShelfFilter(2500, 2), pb.LowpassFilter(9000)], send={"studio": -9, "plate": -10.5}, pan=.22, duck=-5); m.play("vibes", PRG["vibes"], cut(s.vb) + s.xv, human=.009)
        B("clav", "music", level=-32, fx=[pb.HighpassFilter(260), pb.LowpassFilter(3200)], send={"room": -8}, pan=.5, duck=-6); m.play("clav", PRG["clav"], cut(s.cl) or [(0, 60, .05, 1)], human=.006)
        B("pizz", "music", level=-24.5, fx=[pb.HighpassFilter(170), pb.HighShelfFilter(2600, 4), pb.LowpassFilter(8000)], send={"room": -10, "plate": -14}, pan=-.1, duck=-5); m.play("pizz", PRG["pizz"], s.pz or [(0, 60, .05, 1)], human=.004)
        B("kick", "music", level=-26, fx=[pb.HighpassFilter(42), pb.LowpassFilter(2600)], send={"room": -16}, duck=-1.5); m.kit("kick", cd(s.kk) + s.xk, 32, human=.005)
        B("brush", "music", level=-26.5, fx=["lowcut", pb.LowpassFilter(8500)], send={"room": -10}, pan=.08, duck=-3); m.kit("brush", cd(s.br) + s.xd, 40, human=.008)
        B("ride", "music", level=-32, fx=["lowcut300", pb.LowpassFilter(9000)], send={"room": -12}, pan=.3, duck=-3); m.kit("ride", cd(s.rd), 32, human=.007)
        # 効果音の置き場：body 木と体、page 紙がひと息でめくれる、dish 金物
        B("body", "sfx", gain=-9, fx=[pb.HighpassFilter(60), pb.LowpassFilter(3500)], send={"room": -11}, duck=-2); B("page", "sfx", gain=-16, fx=[pb.LowpassFilter(5000)], send={"room": -9}, duck=-2.5); B("dish", "sfx", gain=-12, fx=[pb.HighpassFilter(200), pb.LowpassFilter(3200)], send={"studio": -8}, duck=-2.5); m.master = dict(voice_space=("studio", -23), target=-14.5, clear=13)
    # 効果音
    def page(s, a, z, p=0, seed=1): soft(s.m, "page", "p01_page2", a, z, 0, p, 4200, seed=seed)
    def thud(s, t, g=0, p=0, rate=1.0): fo(s.m, "body", "p02_thump", t, g, p, rate, cut=(.145, .5), at_peak=True)
    def boom(s, t, g=3): fo(s.m, "body", "bassdrum", t, g, 0, 1.0, cut=(0, .8), at_peak=True)
    def wood(s, t, g=-6, p=0, rate=.8, name="r02_wood5"): fo(s.m, "body", name, t, g, p, rate, at_peak=True)
