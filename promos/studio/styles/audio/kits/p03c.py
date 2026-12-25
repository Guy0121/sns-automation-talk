"""P03-C 深夜の事件報道の音（本編用）。低い歩み、裏で応えるピチカート、エレピ、乾いたピアノの動機、ブラシ。b = Night(m)；b.play(場面, 強さ, 動機の番号, …)；b.done()"""
import importlib.util
from pathlib import Path
from engine import *
_s = importlib.util.spec_from_file_location("p03score", Path(__file__).resolve().parent.parent / "scores" / "P03-queue.py"); P = importlib.util.module_from_spec(_s); _s.loader.exec_module(P)
line, strike, top, even, now, drum, hole = (getattr(P, k) for k in "line strike top even now drum hole".split())
HEEL = P.HEEL
class Sec:
    def __init__(s, a, z, beat): s.a, s.z, s.n = a, z, max(1, int(round((z - a) / beat))); s.u = (z - a) / s.n
    def __call__(s, b): return s.a + b * s.u
def secs(m): e = [0.0] + list(m.spec["cuts"]) + [m.D]; return [Sec(a, z, m.beat) for a, z in zip(e, e[1:])]
H = {"Em": ("E2", ["E3", "B3", "G3", "F#4"]), "C": ("C2", ["E3", "B3", "G3", "C4"]), "Am": ("A1", ["E3", "C4", "A3", "B3"]), "B": ("B1", ["D#3", "B3", "F#3", "A3"]), "G": ("G1", ["D3", "B3", "G3", "A3"]), "F#": ("F#1", ["E3", "C4", "F#3", "A3"])}
PART = [[("Em", "B4 - - C5"), ("C", "B4 - G4 -"), ("Am", "C5 - E5 -"), ("B", "D#5 - F#5 -")], [("Em", "G5 - - F#5"), ("C", "E5 - B4 -"), ("B", "C5 - A4 -"), ("Em", "G4 - B4 -")], [("Am", "C5 - - B4"), ("G", "D5 - B4 -"), ("F#", "A4 - C5 -"), ("B", "B4 - D#5 -")]]


class Night:
    def __init__(s, m): s.m = m; s.pn, s.bs, s.pz, s.ep, s.dr, s.cd, s.ct = ([] for _ in range(7))
    def ch(s, t): return H[now(s.cd, t)]
    def play(s, sec, x=.4, part=0, a=0, z=None, piano=True, busy=False, i0=0):
        """2 拍で 1 歩。x 0〜1 強さ、busy で刻みを足す"""
        P_ = PART[part]; z = sec.n if z is None else z
        for b in range(a, z, 2):
            ch, mel = P_[((b - a) // 2 + i0) % len(P_)]; lo, up = H[ch]; d = min(2, z - b); t = sec(b); u = sec.u; s.cd.append((t, ch)); v = 14 * x; s.bs.append((t, lo, u * 1.5, 82 + v)); s.ep += [(t + .006 * k, p, d * u * .96, 50 + v - 3 * k) for k, p in enumerate(up[:3])]; s.dr.append((t, "kick", 46 + v))
            if d > 1: s.bs.append((sec(b + 1.5), midi(lo) + 7, u * .45, 58 + v)); s.pz += [(sec(b + 1) + .004 * k, midi(p) + 12, .3, 54 + v - 3 * k) for k, p in enumerate(sorted(up[:3], key=midi))]; s.dr.append((sec(b + 1), "brush", 40 + v))
            if busy: s.pz += [(sec(b + q), midi(up[[0, 2, 1][k]]) + 12, .25, 44 + v) for k, q in enumerate((.5, 1.5, 1.75)) if q < d]; s.dr += [(sec(b + q), "ride", 24) for q in (0, .5, 1, 1.5) if q < d]
            if piano: s.pn += line(" ".join(mel.split()[: d * 2]), t, u, vel=70 + v, legato=1.0)
    def low(s, t, d=1.4, vel=82, name=None): r = midi(H[name][0] if name else s.ch(t)[0]); r = r - 12 if r > 33 else r; s.hits.append((t, r, d, vel)); s.hits.append((t, r + 12, d, vel - 6)); s.hits.append((t, r + 19, d, vel - 14)); name and s.cd.append((t, name))
    hits = None
    def tone(s, t, k): return sorted(midi(x) for x in s.ch(t)[1][:3])[k % 3] + 12 * (k // 3)
    def end(s, sec): f, e = sec(sec.n - 2), sec(sec.n - 1); u = sec.u; s.cd.append((f, "Em")); s.pn += [(f, "G4", u, 72), (e, "E4", 1.2, 74)]; s.bs += [(f, "B1", u * .9, 76), (e, "E1", 1.0, 90), (e, "E2", 1.0, 72)]; s.ep += [(f, p, u * .95, 48) for p in ("D#3", "A3", "F#4")] + [(e + .012 * k, p, 1.2, 60 - 3 * k) for k, p in enumerate(("E3", "B3", "G4", "D5"))]
    def done(s):
        m, B = s.m, s.m.bus; s.cd.sort()
        B("piano", "music", level=-20, fx=[pb.HighpassFilter(80), pb.PeakFilter(400, -2, .9), pb.HighShelfFilter(2200, 7), pb.LowpassFilter(12000)], send={"hall": -10, "plate": -14}, pan=.1, duck=-6); m.play("piano", PRG["grand"], [(t, midi(p) - 12, d, v + 4) for t, p, d, v in s.pn] + [(t, p, d, v - 16) for t, p, d, v in s.pn], human=.010)
        B("ep", "music", level=-24.5, fx=[pb.HighpassFilter(140), pb.PeakFilter(900, -2, .8), pb.LowpassFilter(6000), pb.Chorus(.5, .12, 9, 0, .25)], send={"plate": -11}, pan=-.22, width=1.2, duck=-6); m.play("ep", PRG["rhodes"], s.ep, human=.010); B("bass", "music", level=-22.5, fx=[pb.HighpassFilter(38), pb.LowpassFilter(3200), pb.Compressor(-20, 2.5, 14, 140)], send={"room": -14}, duck=-3); m.play("bass", PRG["upright"], s.bs, human=.008)
        B("pizz", "music", level=-22.5, fx=[pb.HighpassFilter(170), pb.HighShelfFilter(2600, 6)], send={"room": -10, "hall": -13}, pan=.26, duck=-6); m.play("pizz", PRG["pizz"], s.pz, human=.010); B("drums", "music", level=-25.5, fx=[pb.HighpassFilter(60), pb.LowpassFilter(11000)], send={"room": -8}, duck=-3); m.kit("drums", drum(s.dr), kit=40, human=.006)
        B("pad", "music", level=-28, fx=[pb.HighpassFilter(180), pb.LowpassFilter(3200)], send={"hall": -7}, width=1.4, duck=-6); m.play("pad", PRG["slowstr"], [(t, p, max(.2, (s.cd[k + 1][0] if k + 1 < len(s.cd) else m.D - .5) - t), 54) for k, (t, c) in enumerate(s.cd) for p in H[c][1][:3]], human=.02)
        B("hit", "music", level=-24.5, fx=[pb.HighpassFilter(34), pb.LowpassFilter(3500)], send={"hall": -10}, duck=-1); m.play("hit", PRG["grand"], s.hits or [(0, "E1", .1, 1)], human=.004); B("count", "music", level=-24, fx=[pb.HighpassFilter(180), pb.LowpassFilter(6500)], send={"room": -10, "hall": -12}, duck=-6); m.play("count", PRG["pizz"], s.ct or [(0, "E3", .1, 1)], human=.004)
        B("cam", "sfx", level=-29.5, fx=[pb.HighpassFilter(110), pb.LowShelfFilter(260, 4), pb.LowpassFilter(3200), pb.LowpassFilter(4500)], send={"room": -11}, duck=-2); B("feet", "sfx", level=-30, fx=[pb.HighpassFilter(60), pb.LowpassFilter(1800)], send={"alley": -11}, duck=-2); B("door", "sfx", level=-27, fx=[pb.HighpassFilter(45), pb.LowpassFilter(1800)], send={"hall": -9}, duck=-2); B("clock", "sfx", level=-36, fx=[pb.HighpassFilter(400), pb.LowpassFilter(3800)], send={"room": -9}, pan=-.35, duck=-3)
        s.band = [k for k in ("piano", "ep", "bass", "pizz", "drums", "pad", "count") if k in m.B]; m.master = dict(voice_space=("booth", -20), target=-14.5)
    def mute(s, a, z, depth=-30, keep=()): 
        for k in s.band:
            if k not in keep: s.m.B[k]["ride"] = sorted((s.m.B[k]["ride"] or [(0, 0)]) + [(a - .02, 0), (a + .12, depth), (z - .03, depth), (z - .005, 0)])
