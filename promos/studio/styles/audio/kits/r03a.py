"""R03-A 詩の朗読の音（本編用）。ピアノの歌、薄い弦の合奏、チェロ、空気の持続音、柔らかい鈴。p = Poem(m)；p.warm(場面, …)／p.cold(…)／p.chord／p.sing；p.done()。拍で書く（b0＝場面の頭の拍）"""
import importlib.util
from pathlib import Path
from engine import *
_s = importlib.util.spec_from_file_location("r03score", Path(__file__).resolve().parent.parent / "scores" / "R03-queue.py"); Q = importlib.util.module_from_spec(_s); _s.loader.exec_module(Q)
secs, fit, notes, close, breath, tone, thump, airpad, bell, step, breeze, cascade, mark, VIOLA, CELLI = (getattr(Q, k) for k in "secs fit notes close breath tone thump airpad bell step breeze cascade mark VIOLA CELLI".split())
# 和音：低音、弦の三声、ピアノの分散
H = {"D": ("D2", ["A3", "E4", "F#4"], ["D3", "A3", "F#4", "E4"]), "Bm": ("B1", ["A3", "D4", "F#4"], ["B2", "F#3", "D4", "F#4"]), "G": ("G1", ["B3", "D4", "F#4"], ["G2", "D3", "B3", "A3"]), "A": ("A1", ["A3", "C#4", "E4"], ["A2", "E3", "B3", "C#4"]), "Bb": ("Bb1", ["G4", "D5", "A5"], ["Bb2", "F3", "D4", "A4"]), "Gm": ("G1", ["Bb3", "D4", "A4"], ["G2", "D3", "Bb3", "A3"]), "Em": ("E2", ["G3", "D4", "F#4"], ["E3", "B3", "G3", "F#4"]), "F#m": ("F#1", ["A3", "C#4", "E4"], ["F#2", "C#3", "A3", "E4"])}


class Poem:
    def __init__(s, m):
        s.m = m; s.P, s.G, s.L, s.Y, s.T, s.air, s.sw = [], [], [], [], [], [], []; B = m.bus
        B("piano", "music", level=-21, fx=[pb.LowShelfFilter(220, 1.5), pb.HighShelfFilter(6000, -1.5), pb.Compressor(-24, 2, 12, 200)], send={"hall": -9, "studio": -15}, width=.85, duck=-3); B("strings", "music", level=-32, fx=[pb.HighpassFilter(180), pb.PeakFilter(380, -3.5, .8), pb.LowpassFilter(5000), pb.PeakFilter(2600, -2, .8), pb.HighShelfFilter(7000, -2)], send={"hall": -8}, duck=-3, width=1.15)
        B("pad", "music", level=-29, fx=[pb.HighpassFilter(120), pb.PeakFilter(350, -3, .8)], send={"church": -8}, duck=-3, width=1.3); B("low", "music", level=-28, fx=[pb.LowpassFilter(1400)], send={"hall": -15}, duck=-1.5)
        B("step", "sfx", level=-24.5, fx=[pb.LowpassFilter(5000)], send={"hall": -5, "church": -12}, duck=-1); B("cue", "sfx", level=-29, fx=[pb.HighpassFilter(35), pb.LowpassFilter(1200)], send={"hall": -9}, duck=-1); B("air", "amb", level=-36, fx=[pb.LowpassFilter(1100)], send={"church": -7}, duck=-3)
    def chord(s, b, d, name, v=44, arp=True, strings=True, low=62, sv=58, half=.5):
        """b 拍から d 拍：低音、弦、ピアノの分散（half 拍ごと）"""
        lo, up, ar = H[name]; low and s.L.append((b, lo, d, low)); strings and s.G.extend((b, u, d, sv + 3 * j) for j, u in enumerate(up))
        if arp: s.P += [(b + half * j, u, min(1.8, d - half * j + .1), v - 2 * j + (4 if j == 0 else 0)) for j, u in enumerate(ar) if half * j < d]
    def run(s, b, n, prog, every=2, **k):
        i = 0
        while i * every < n: s.chord(b + i * every, min(every, n - i * every), prog[i % len(prog)], **k); i += 1
    def sing(s, b, n, ph, L, dv=0): s.P += [(q, p, d, v + dv) for q, p, d, v in fit(ph, n, L, b)]
    def cello(s, b, ps, v=68): 
        for p, d in ps: s.Y.append((b, p, d, v)); b += d
    def trem(s, b, d, ps=("A4", "E5"), g=-20): s.T.append((b, d, ps, g))
    def pad(s, a, z, ps, g=0): s.air.append((a, z, list(ps), g))
    def swell(s, *pts): s.sw = list(pts)
    def heart(s, t, g=0, f=(66, 36.7)): s.m.put("cue", thump(f[0], f[1], 1.2, 1.1), t, g, hit="low")
    def ring(s, t, p, g=-4, q=0.0, low=False, d=2.2): step(s.m, "step", t, p, g, q, low, d)
    def done(s, hush=()):
        m, S = s.m, s.m.b; end = m.D; m.play("piano", PRG["grand"], notes(m, s.P), cc=[(max(0, m.b(b) + .05), 64, v) for k in range(0, int(m.D / m.beat) + 1) for b, v in ((k - .06, 0), (k, 96))], human=.012)
        g = notes(m, s.G, 1.02); T = np.arange(0, m.D, .05); x, y = zip(*s.sw); m.play("strings", PRG["slowstr"], gain=-9, notes=g, cc=[(t, 11, int(v)) for t, v in zip(T, np.interp(T, x, y))], human=.02)
        env = lambda t: (np.interp(t, x, y) - 90) * .12
        for i, (t, p, d, v) in enumerate(g): tone(m, "strings", VIOLA, p, t, d, -5 + (v - 60) * .15 + env(t + d / 2), (-.6, -.2, .25, .6)[i % 4], a=.38, r=.6, off=.1 + .11 * (i % 5))
        for b, d, ps, gn in s.T:
            for p in ps: tone(m, "strings", {"vln_trem_A4": (69, -16), "vln_trem_E5": (76, -8)}, p, S(b), d * m.beat, gn, .35 if midi(p) > 72 else -.3, a=.5, r=.8)
        for i, (t, p, d, v) in enumerate(notes(m, s.Y, 1.03)): tone(m, "strings", CELLI, p, t, d, -7 + (v - 66) * .15, .3, a=.2, r=.45, off=.25 + .07 * (i % 3), lp=5000)
        m.play("low", PRG["contrabass"], notes(m, s.L, 1.0), human=.015); [tone(m, "low", CELLI, midi(p) + 12, t, d, -7, .1, a=.12, r=.3) for t, p, d, v in notes(m, s.L)]
        airpad(m, "pad", s.air, 900); [breath(m, ["piano", "strings", "low", "pad"], t, w) for t, w in hush]; close(m, ["piano", "strings", "low", "pad"], 1.7); m.master = dict(voice_space=("studio", -19), target=-15.5)
