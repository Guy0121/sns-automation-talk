"""R04-C 昔話のおばあさんの音（本編用）。カリンバ、ナイロン弦、ウッドベース、木の音だけの、とぼけた語りの拍。t = Tale(m)；t.groove(拍, 拍, 節の番号)；t.sneak(…)；t.kon(時刻)；t.done()"""
import importlib.util
from pathlib import Path
from engine import *
_s = importlib.util.spec_from_file_location("r04score", Path(__file__).resolve().parent.parent / "scores" / "R04-queue.py"); Q = importlib.util.module_from_spec(_s); _s.loader.exec_module(Q)
bars, lay, hit, hum = (getattr(Q, k) for k in "bars lay hit hum".split())
SW = .1; BL = {"D": ["D2!/.75 A2~/.25 D3/.5 C3/.5", "G2!/.75 D3~/.25 C3/.5 A2/.5"], "G": ["G2!/.75 D3~/.25 F3/.5 D3/.5", "A2!/.75 E3~/.25 G3/.5 E3/.5"], "Bb": ["Bb1!/.75 F2~/.25 A2/.5 F2/.5", "C2!/.75 G2~/.25 C3/.5 A2/.5"]}
CH = {"D": (("F3", "C4", "E4"), ("F3", "B3", "D4")), "G": (("F3", "B3", "D4"), ("G3", "C4", "E4")), "Bb": (("F3", "A3", "D4"), ("E3", "Bb3", "D4"))}
TU = [["D5!/.5 F5/.5 G5/.5 A5/.5", "G5!/.75 F5~/.25 D5/.5 C5/.5"], ["D5/1 C5~/.5 A4/.5", "G4/.75 A4~/.25 C5/1"], ["A5!/.75 G5~/.25 F5/.5 D5/.5", "C5/.5 D5/.5 F5/1"], ["F5/.5 -/.5 D5/.5 -/.5", "C5/.5 A4/.5 C5/1"]]


class Tale:
    def __init__(s, m):
        s.m, s.B = m, m.beat; s.ka, s.ny, s.bs, s.wd = [], [], [], []; B = m.bus
        B("bass", "music", level=-20.5, fx=[pb.HighpassFilter(42), pb.PeakFilter(260, -2, 1), pb.LowpassFilter(3200), pb.Compressor(-20, 2.2, 14, 120)], send={"room": -17}, duck=-2.5); B("kal", "music", level=-20.5, fx=[pb.HighpassFilter(190), pb.HighShelfFilter(5000, -3)], send={"studio": -11, "hall": -18}, pan=-.12, width=1.15, duck=-6); B("nyl", "music", level=-25, fx=[pb.HighpassFilter(140), pb.LowpassFilter(5000)], send={"studio": -11}, pan=.3, duck=-6)
        B("wd", "music", level=-29, fx=[pb.HighpassFilter(180), pb.LowpassFilter(4200)], send={"room": -9}, pan=.18, duck=-3); B("ki", "sfx", level=-30.5, fx=[pb.HighpassFilter(140), pb.LowpassFilter(4500)], send={"room": -11, "studio": -16}, duck=-1); B("bell", "sfx", level=-32, fx=[pb.LowpassFilter(3500)], send={"hall": -9}, duck=-3); B("coin", "sfx", level=-41, fx=[pb.HighpassFilter(300), pb.LowpassFilter(4200)], send={"room": -11}, duck=-2)
    def groove(s, a, z, tune=0, v=0, key="D", leg=1.5):
        if z <= a: return
        b = s.m.b; s.bs += lay(s.m, a, z, BL[key], 84 + v, .72, swing=SW); q = range(a, z); s.ny += [(b(k + .5 + SW) + .012 * j, u, s.B * .22, 58 + v - 3 * j) for k in q for j, u in enumerate(CH[key][(k - a) // 2 % 2])]; s.wd += [(b(k), 60, .1, 62 + v) for k in q if (k - a) % 2] + [(b(k + .5 + SW), 67, .1, 38 + v) for k in q if (k - a) % 2]
        if tune is not None: s.ka += lay(s.m, a, z, TU[tune], 80 + v, leg, swing=SW)
    def sneak(s, a, z, v=72): z > a and s.bs.extend(lay(s.m, a, z, ["D2/.5 F2/.5 G2/.5 Ab2/.5", "A2/.5 C3/.5 D3/.5 E3/.5"], v, .5))
    def kon(s, t, g=0, r=.88): hit(s.m, "ki", "r04_wood5", t, g, rate=r)
    def low(s, t, p="D2", d=.8, v=92): s.bs.append((t, p, s.B * d, v))
    def chord(s, t, ps, d=1.5, v=66, gap=.04): s.ka += [(t + gap * j, u, s.B * d, v - 4 * j) for j, u in enumerate(ps)]
    def line(s, T, ps, v=70, d=.5): s.ka += [(t, ps[i % len(ps)], d, v + min(14, 2 * i)) for i, t in enumerate(T)]; s.m.hits.extend((round(t, 3), "kalimba") for t in T)
    def coins(s, T, g=-4, r=.9, step=.02): [s.m.foley("coin", "coin", t, g - (i % 2) * 2, -.3 + .06 * i, r + step * i) or s.m.hits.append((round(t, 3), "coin")) for i, t in enumerate(T)]
    def chin(s, t, g=0): hit(s.m, "bell", "bowl_bell", t, g, rate=1.334, cut=(0, 2.4), fade=(.003, 1.8))
    def done(s):
        m, B = s.m, s.B; ka = hum(s.ka, 3, .004, .010, 6, B); m.play("kal", PRG["kalimba"], ka, human=.002); m.play("kal", PRG["marimba"], [(t, midi(p) if isinstance(p, str) else p, d, v - 8) for t, p, d, v in ka], gain=-5, human=.003); m.play("nyl", PRG["nylon"], hum(s.ny, 7, .006, .010, 6, B), human=.003); m.play("bass", PRG["upright"], hum(s.bs, 11, .004, .008, 5, B), human=.002)
        m.play("wd", PRG["marimba"], hum(s.wd, 5, .003, .008, 6, B), human=.002, gain=-3); m.play("wd", PRG["woodblock"], hum([(t, p - 4, d, v - 10) for t, p, d, v in s.wd], 5, .003, .008, 6, B), human=.002, gain=-6); [m.ride(k, [(0, 0), (m.D - .5, 0), (m.D, -16)]) for k in ("kal", "bass", "nyl")]; m.master = dict(target=-15, voice_space=("studio", -20), clear=13)
