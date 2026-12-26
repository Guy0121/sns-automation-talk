"""R04-A 素朴な落書きの音（本編用）。へたうまのクラリネット、チューバ、ウクレレ風ギター、木の一打。笑いは「止める」で作る。b = Band(m)；b.march(拍, 拍, 旋律の番号)；b.plod(…)；b.dun(時刻)；b.done()"""
import importlib.util
from pathlib import Path
from engine import *
_s = importlib.util.spec_from_file_location("r04score", Path(__file__).resolve().parent.parent / "scores" / "R04-queue.py"); Q = importlib.util.module_from_spec(_s); _s.loader.exec_module(Q)
bars, lay, hit, wob, foot = (getattr(Q, k) for k in "bars lay hit wob foot".split())
F_, Bb, C7, Dm, Gm, Fm = ["A4", "C5", "F5", "A5"], ["Bb4", "D5", "F5", "A5"], ["Bb4", "C5", "E5", "G5"], ["A4", "D5", "F5", "A5"], ["Bb4", "D5", "G5", "Bb5"], ["Ab4", "C5", "F5", "Ab5"]
PR = [F_, C7, C7, F_]; BL = ["F2/1 C2/1 C2/1 G2/1", "C2/1 G2/1 F2/1 C2/1"]; BR = [Dm, Gm, C7, F_]; BB = ["D2/1 A1/1 G2/1 D2/1", "C2/1 G2/1 F2/1 C2/1"]
TH = [["C5!/.5 D5/.25 C5/.25 A4/.5 F5/.5 E5!/.75 F5~/.25 D5/.5 C5/.5", "Bb4/.5 C5/.25 D5/.25 E5!/.5 G5/.5 F5!/1 C5/.5 -/.5"], ["-/.5 C5/.5 D5~/.25 C5/.25 A4/.5 G4!/.75 A4~/.25 Bb4/.5 G4/.5", "E4/.75 G4~/.25 Bb4/.5 G4/.5 A4/1 G4/.5 E4/.5"], ["A4!/.5 F4/.5 D4/.5 F4/.5 Bb4!/.75 A4~/.25 G4/.5 D4/.5", "E4/.5 G4/.5 C5!/.5 Bb4/.5 A4!/1 F4/.5 -/.5"]]


class Band:
    def __init__(s, m):
        s.m = m; s.B = m.beat; s.cl, s.uk, s.tb, s.pc, s.dt = [], [], [], [], []; B = m.bus
        B("cl", "music", level=-21, fx=[pb.HighpassFilter(160), pb.PeakFilter(1500, -1, .8), pb.HighShelfFilter(5000, -3)], send={"room": -9, "studio": -18}, pan=-.12, duck=-7); B("uke", "music", level=-21, fx=[pb.HighpassFilter(210), pb.PeakFilter(700, 2, .8)], send={"room": -10}, pan=.32, duck=-5); B("tuba", "music", level=-19, fx=[pb.LowpassFilter(3800)], send={"room": -12}, pan=.05, duck=-3); B("perc", "music", level=-29, fx=[pb.HighpassFilter(200)], send={"room": -10}, pan=-.3, duck=-3); B("dot", "music", level=-25, fx=[pb.HighpassFilter(150)], send={"room": -9}, pan=.2, duck=-4)
        B("wood", "sfx", level=-25, fx=[pb.LowShelfFilter(260, 3), pb.LowpassFilter(6000)], send={"room": -9, "studio": -20}, duck=-2); B("foot", "sfx", level=-29, fx=[pb.HighpassFilter(80), pb.LowpassFilter(3800)], send={"room": -10}, duck=-3); B("bug", "sfx", level=-33, fx=[pb.LowpassFilter(6000)], send={"room": -9})
    def strum(s, a, z, prog, vel=74): s.uk += [(s.m.b(q + o) + j * .011 * (1 if o == .5 else -1) + (.033 if o != .5 else 0), u, s.B * .3, vel - 5 * j - (14 if o == .75 else 0)) for q in np.arange(a, z) for o in (.5, .75) if o == .5 or int(q - a) % 2 for j, u in enumerate(prog[int(q - a) // 2 % len(prog)])]
    def march(s, a, z, th=0, vel=86, minor=False, tune=True, shake=True):
        """a〜z 拍を行進で埋める。th＝旋律 0 いばる／1 力が抜けた／2 短調"""
        if z <= a: return
        tune and s.cl.extend(lay(s.m, a, z, TH[2 if minor else th], vel, .84)); s.strum(a, z, BR if minor else PR, vel - 14); s.tb += lay(s.m, a, z, BB if minor else BL, vel, .5)
        s.pc += [(s.m.b(k + o), KIT["shaker"], w) for k in range(a, z) for o, w in ((0, 50), (.25, 26), (.5, 62), (.75, 30))] * shake + [(s.m.b(k + .5), KIT["stick"], 60) for k in range(a, z)]
    def tip(s, a, z, down=True): s.tb += lay(s.m, a, z, ["F2/.5 -/.5 E2/.5 -/.5 Eb2/.5 -/.5 D2/.5 -/.5", "Db2/.5 -/.5 C2/.5 -/.5 B1/.5 -/.5 C2/.5 -/.5"], 82, .55); s.pc += [(s.m.b(k + .5), KIT["lblock"] if k % 2 else KIT["hblock"], 64) for k in range(a, z)]     # 忍び足：半音で下がる
    def knock(s, t, g=0, r=.82): hit(s.m, "wood", "r04_wood5", t, g, rate=r); hit(s.m, "wood", "knock", t, g - 5, rate=r * .95, pan=.1)
    def pluck(s, t, *ps, v=72, d=.16, gap=.07): s.dt += [(t + i * gap, p, d + .14 * (i == len(ps) - 1), v + 4 * i) for i, p in enumerate(ps)]; s.m.hits.append((t, "pluck"))
    def dun(s, t, low="F1", ch=F_, top=None, v=96): s.tb.append((t, low, s.B * .9, v + 4)); s.uk += [(t + j * .018, u, s.B * 1.4, v - 12 - 4 * j) for j, u in enumerate(ch)]; top and s.cl.append((t, top, s.B * .7, v - 4)); s.m.hits.append((t, "tuba"))
    def wah(s, t, ps=("E4", "Eb4", "D4", "Db4"), step=.5): s.cl += [(t + i * s.B * step, p, s.B * (step * .92 if i < len(ps) - 1 else 1.3), 82 - 3 * i) for i, p in enumerate(ps)]; s.tb += [(t + i * s.B * step, midi(p) - 24, s.B * step * .8, 80) for i, p in enumerate(ps)]        # しょんぼり下がる
    def cricket(s, t, g=0, p=.6): s.m.foley("bug", "r04_cricket", t, g, p, .9, fade=(.03, .15))
    def step(s, t, i, g=0): foot(s.m, "foot", t, i, g, pan=.3 - .1 * (i % 5), rate=[1, .93, 1.05, .9, 1.02][i % 5])
    def done(s, target=-14.5):
        m = s.m; m.play("cl", PRG["clarinet"], s.cl, human=.02, seed=5); m.B["cl"]["x"] = wob(m.B["cl"]["x"], 16); m.play("cl", PRG["marimba"], [(t + .01, midi(p), d, v - 6) for t, p, d, v in s.cl], human=.012); m.play("dot", PRG["marimba"], s.dt or [(0, "C4", .05, 1)], human=.006); m.play("dot", PRG["nylon"], s.dt or [(0, "C4", .05, 1)], human=.006, gain=-3, seed=4)
        m.play("uke", PRG["nylon"], s.uk, human=.012); m.play("uke", PRG["banjo"], s.uk, gain=-18, human=.012); m.play("tuba", PRG["tuba"], s.tb, human=.012); m.play("tuba", PRG["upright"], s.tb, gain=-4, human=.012); m.play("tuba", PRG["bassoon"], [(t, midi(p) + 12, d, v) for t, p, d, v in s.tb], gain=-8, human=.012); m.kit("perc", s.pc, kit=0); m.master = dict(target=target, voice_space=("booth", -20))
