"""R10-B 極限まで削いだモーションの音（本編用）。ハープ、チェレスタ、薄い弦、空気の持続音と、濃い鉛筆の「スーッ」。q = Quiet(m)；q.chord／q.harp／q.cel／q.swell／q.pencil／q.done()"""
import importlib.util
from pathlib import Path
from engine import *
_s = importlib.util.spec_from_file_location("r10score", Path(__file__).resolve().parent.parent / "scores" / "R10-queue.py"); P = importlib.util.module_from_spec(_s); _s.loader.exec_module(P)
stroke, move, airpad, bell, hush, close_pad = (getattr(P, k) for k in "stroke move airpad bell hush close_pad".split())


class Quiet:
    def __init__(s, m):
        s.m = m; s.H, s.C, s.S, s.P, s.X = [], [], [], [], []; B = m.bus
        B("pencil", "sfx", level=-26.5, fx=[pb.HighpassFilter(400)], send={"room": -16, "hall": -22}, duck=-1.5); B("harp", "music", level=-20.5, fx=[pb.HighpassFilter(80), pb.PeakFilter(300, -3, .8), pb.LowpassFilter(9000)], send={"hall": -6, "church": -14}, pan=-.12, duck=-4.5)
        B("cel", "music", level=-27.5, fx=[pb.LowpassFilter(8000)], send={"church": -4}, pan=.2, duck=-3.5); B("str", "music", level=-26, fx=[pb.HighpassFilter(170), pb.PeakFilter(400, -3, .7), pb.LowpassFilter(5200)], send={"church": -6}, duck=-5, width=1.3); B("pad", "music", level=-28, fx=[pb.HighpassFilter(80), pb.PeakFilter(350, -3, .8)], send={"church": -8}, duck=-4, width=1.3)
    def pencil(s, a, z, gain=0, p0=-.5, p1=.5, seed=1, turn=0, peak=.42): s.m.put("pencil", move(stroke(z - a, seed, peak=peak, lo=1200, hi=7000), p0, p1, turn), a, gain, hit="pencil")
    def chord(s, a, z, low, up=(), str_=()): s.P.append((a, z, list(low), 0)); s.S += [(a + .02, p, z - a, 42) for p in str_]
    def harp(s, t, notes, step, vel=58, z=99): s.H += [(t + j * step, p, 3, vel - 2 * j + (j == len(notes) - 1) * 6) for j, p in enumerate(notes) if t + j * step < z - .12]
    def cel(s, t, p, v=54, d=2.4): s.C.append((t, p, d, v))
    def dot(s, t, p, g=-14, pan=0, d=1.3): s.m.put("cel", bell(p, d, .6), t, g, pan, hit="bell")
    def swell(s, pts): s.X = pts
    def done(s, stops=()):
        m = s.m; airpad(m, "pad", s.P, 700); m.play("harp", PRG["harp"], s.H, human=.012); m.play("cel", PRG["celesta"], s.C or [(0, "E5", .1, 1)], human=0); T = np.arange(0, m.D, .06); x, y = zip(*s.X); m.play("str", PRG["slowstr"], s.S, cc=[(t, 11, int(v)) for t, v in zip(T, np.interp(T, x, y))], human=.03)
        for t, w in stops: hush(m, ["harp", "str", "pad"], t, w)
        close_pad(m, ["pad", "str"]); m.master = dict(voice_space=("room", -20), target=-16, clear=14)
