"""P01-A 人間研究ラジオの音（本編用）。オーナーが好きな昭和の小唄の節・編成・AM の質感を、長い尺で使えるようにした部品。
b = Radio(m)；b.bar(場面, 拍, 小節, …) で小節を足し、b.done() で全部の楽器を鳴らす。節は TH（主題 10 拍）、TB（中間部 12 拍、明るい長調寄り）、HALF（半終止）"""
import importlib.util
from pathlib import Path
from engine import *
_s = importlib.util.spec_from_file_location("p01score", Path(__file__).resolve().parent.parent / "scores" / "P01-queue.py"); P = importlib.util.module_from_spec(_s); _s.loader.exec_module(P)
Sec, line, cells, arch, swell, strike, top, even, now, drum, AM, TYPE, KNOB, LOAF, noise, secs, hole = (getattr(P, k) for k in "Sec line cells arch swell strike top even now drum AM TYPE KNOB LOAF noise secs hole".split())
H = {"Am": ("A1", "E2", ["A3", "C4", "E4", "F#4"]), "Dm": ("D2", "A1", ["A3", "D4", "F4", "B4"]), "E7": ("E2", "B1", ["G#3", "D4", "E4", "B4"]), "F": ("F2", "C2", ["A3", "C4", "E4", "F4"]), "Am2": ("A1", "C2", ["A3", "E4", "G4", "C5"]), "C": ("C2", "G2", ["G3", "C4", "E4", "A4"]), "G7": ("G2", "D2", ["B3", "D4", "F4", "A4"])}
TH = [("Am", "A4 . C5 A4"), ("Dm", ">E5 - D5 C5"), ("E7", "B4 . C5 D5"), ("Am2", "~E5 - - ."), ("F", "A4 . C5 >E5")]; HALF = ("E7", ">D5 - B4 G#4")
TB = [("F", "C5 . A4 C5"), ("G7", "~B4 - D5 F5"), ("C", ">E5 - C5 G4"), ("Am2", "A4 . C5 E5"), ("Dm", ">F5 - E5 D5"), ("E7", "C5 B4 G#4 .")]


class Radio:
    def __init__(s, m): s.m = m; s.lead, s.vib, s.banjo, s.gtr, s.vln, s.walk, s.tuba, s.dr, s.acc, s.cd, s.mar, s.pz = ([] for _ in range(12))
    def ch(s, t): return H[now(s.cd, t)]
    def bar(s, sec, b, c, vel=0, tune="clar", band="full"):
        """2 拍の小節。tune: clar 主旋律 / vibes 鉄琴で静かに / None。band: full 全員 / light 低音とギターだけ / stop 頭だけ打つ（間を作る） / dark 低音の長い音と鉄琴"""
        ch, mel = c; lo, fi, up = H[ch]; t = sec(b); u = sec.u; s.cd.append((t, ch)); q = lambda k: sec(b + k)
        if band == "dark": s.walk += [(t, lo, u * 1.8, 82 + vel)]; s.vib += [(t + j * .02, midi(p) + 12, u * 2, 40 + vel - 3 * j) for j, p in enumerate(up[:3])]; s.dr += [(q(1), "brush", 34)]
        elif band == "stop": s.walk += [(t, lo, u * .4, 92 + vel)]; s.gtr += [(t + j * .008, p, u * .3, 66 + vel - 3 * j) for j, p in enumerate(up)]; s.tuba += [(t, lo, u * .35, 84 + vel)]; s.dr += [(t, "kick", 54), (q(1.5), "hat", 30)]
        else:
            s.walk += [(t, lo, u * .85, 88 + vel), (q(1), fi, u * .8, 80 + vel), (q(1.6), None, u * .3, 60 + vel)]
            for k in (0, 1): s.gtr += [(q(k) + j * .008, p, u * (.62 if k == 0 else .42), 60 + vel - 3 * j + 12 * k) for j, p in enumerate(up)]
            s.dr += [(t, "kick", 60), (q(.5), "brush", 62 + vel), (q(1), "kick", 44), (q(1.5), "brush", 72 + vel), (t, "hat", 40), (q(.6), "hat", 24), (q(1), "hat", 46), (q(1.6), "hat", 32)]
            if band == "full":
                s.tuba += [(t, lo, u * .55, 92 + vel), (q(1), fi, u * .5, 80 + vel)]; s.acc += [(t, p, u * 1.9, 54) for p in up[:3]]; s.dr += [(q(1.29), "snare2", 28), (q(.8), "snare2", 24)]
                for k, j in ((.6, 1), (1.1, 3), (1.6, 2)): s.banjo.append((q(k), up[j], u * .5, 62 + vel + 6 * (k > 1)))
        if tune and mel:
            N = line(mel, t, u, vel=80 + vel, swing=.1)
            if tune == "clar": s.lead += N; s.vln += [(a, midi(p) + (12 if midi(p) < 76 else 0), d, 58 + (v - 80) * .6) for a, p, d, v in line(mel.replace("~", ""), t, u, swing=.1, legato=1.04)] if band == "full" else []; s.vib += [(a + .012, midi(p), d, 48) for a, p, d, v in N if d > u * .8]
            else: s.vib += [(a, midi(p), d * 1.6, v - 14) for a, p, d, v in N]
    def fill(s, sec, theme, half=HALF, a=0, z=None, i0=0, **k):
        """sec の a 拍目から z 拍目まで、theme を順に置いて half で受ける。奇数の余り 1 拍は低音だけの受け渡し"""
        z = sec.n if z is None else z; n = max(0, z - a); r = n % 2; k0 = n // 2
        if r: s.walk.append((sec(a), "E2", sec.u * .8, 78)); s.gtr += [(sec(a + .5) + j * .008, p, sec.u * .4, 58 - 3 * j) for j, p in enumerate(H["E7"][2])]; s.cd.append((sec(a), "E7"))
        for i in range(k0): s.bar(sec, a + r + 2 * i, half if i == k0 - 1 and half else theme[(i0 + i) % len(theme)], **k)
    def hit(s, t, name=None, vel=74, len=.5): h = H[name] if name else s.ch(t); s.gtr += [(t + j * .010, p, len, vel - 3 * j) for j, p in enumerate(h[2])]; s.walk.append((t, h[0], len, vel + 14)); s.dr += [(t, "kick", 58), (t, "brush", 66)]; name and s.cd.append((t, name))
    def end(s, sec):                                      # 最後の 2 拍：主和音で軽く締める
        f = sec.n - 2; t = sec(f); u = sec.u; s.lead += [(t, "A4", u * .5, 88), (sec(f + .5), "E5", u * .4, 78), (sec(f + 1), "A5", u * .5, 94)]; s.walk += [(t, "A1", u * .5, 90), (sec(f + .5), "E2", u * .4, 78), (sec(f + 1), "A1", u * .9, 102)]; s.tuba += [(t, "A1", u * .5, 90), (sec(f + 1), "A1", u * .6, 100)]
        s.gtr += [(sec(f + q) + j * .008, p, u * .4, v - 3 * j) for q, v in ((0, 66), (1, 80)) for j, p in enumerate(H["Am"][2])]; s.dr += [(t, "kick", 58), (sec(f + .5), "brush", 66), (sec(f + 1), "kick", 64), (sec(f + 1), "brush", 70)]; s.vib += [(sec(f + 1) + .01 * j, p, 1.2, 56) for j, p in enumerate(("C5", "E5"))]; s.cd.append((t, "Am"))
    def hiss(s, lock, passes):                            # 局を探す AM の「サー」がすぐ引いて、奥から曲が近づく
        m = s.m; d = lock + .3; q = np.arange(int(d * SR)) / SR; z = np.interp(q, [0, .06, passes[1], passes[-1], lock, d], [.0, 1, .55, .28, .08, 0]); x = np.stack([noise(d, 220, 1500, 3), noise(d, 220, 1500, 4)], 1)[: len(z)]
        m.bus("ether", "sfx", level=-35, fx=[pb.LowpassFilter(2200), pb.LowpassFilter(2600)], send={"room": -14}, duck=-4); m.put("ether", x * .1 * z[:, None], 0, hit="hiss")
    def done(s, near=None):
        m = s.m; s.walk.sort(key=lambda n: n[0])
        for i, (t, p, d, v) in enumerate(s.walk):
            if p is None: q = midi(s.walk[i + 1][1]) if i + 1 < len(s.walk) and s.walk[i + 1][1] is not None else 33; s.walk[i] = (t, q + (1 if i and s.walk[i - 1][1] is not None and midi(s.walk[i - 1][1]) >= q else -1), d, v)
        s.lead.sort(); B = m.bus
        B("lead", "music", level=-18.5, fx=AM, send={"room": -11, "plate": -17}, pan=-.06, duck=-6); B("vib", "music", level=-26.5, fx=AM, send={"room": -10, "plate": -15}, pan=.3, duck=-5); B("banjo", "music", level=-29, fx=AM, send={"room": -12}, pan=-.32, duck=-6); B("gtr", "music", level=-25, fx=AM, send={"room": -11}, pan=.22, duck=-6); B("vln", "music", level=-25, fx=AM, send={"room": -8, "plate": -14}, pan=.16, duck=-6)
        B("bass", "music", level=-22, fx=[pb.HighpassFilter(62), pb.LowpassFilter(3400), pb.PeakFilter(900, 3, .8), pb.Distortion(3), pb.Compressor(-20, 3, 12, 120)], send={"room": -14}, duck=-3); B("tuba", "music", level=-31, fx=[pb.HighpassFilter(55), pb.LowpassFilter(2600), pb.Distortion(4), pb.Compressor(-20, 3, 12, 120)], send={"room": -15}, pan=.05, duck=-3); B("acc", "music", level=-31, fx=AM, send={"room": -10}, pan=.2, width=.8); B("drums", "music", level=-25, fx=[pb.HighpassFilter(70), pb.LowpassFilter(7000), pb.Distortion(3)], send={"room": -10}, pan=.12, duck=-4)
        m.play("lead", PRG["clarinet"], arch(s.lead, 6), cc=swell(s.lead) + [(0, 1, 18)], human=.012); m.play("vib", PRG["vibes"], s.vib, human=.012); m.play("banjo", PRG["banjo"], [(t, p, d, v - 6 + 5 * np.sin(i * 2.3)) for i, (t, p, d, v) in enumerate(s.banjo)], human=.011) if s.banjo else 0; m.play("gtr", PRG["jazzgtr"], s.gtr, human=.010); m.play("vln", PRG["strings"], s.vln, cc=swell(s.vln, 74, 116), human=.012); m.play("tuba", PRG["tuba"], s.tuba, human=.007); m.play("bass", PRG["upright"], s.walk, human=.010); m.play("acc", PRG["accordion"], s.acc) if s.acc else 0; m.kit("drums", drum(s.dr), kit=40)
        if s.mar: B("mar", "music", level=-24.5, fx=AM, send={"room": -10}, pan=-.2, duck=-5); m.play("mar", PRG["marimba"], s.mar, human=.010)
        if s.pz: B("pz", "music", level=-24, fx=AM, send={"room": -10}, pan=.1, duck=-4); m.play("pz", PRG["pizz"], s.pz, human=.009)
        s.band = [k for k in ("gtr", "vln", "bass", "lead", "vib", "banjo", "tuba", "acc", "drums", "mar", "pz") if k in m.B]
        for k in s.band if near else []: m.ride(k, near)
        # 手の音：低く丸く、数を絞る
        B("desk", "sfx", level=-31, fx=[pb.HighpassFilter(80), pb.LowpassFilter(2600), pb.LowpassFilter(3600)], send={"room": -9}, duck=-2); B("type", "sfx", level=-34, fx=[pb.HighpassFilter(110), pb.LowpassFilter(2600)], send={"room": -9}); B("feet", "sfx", level=-36, fx=[pb.LowpassFilter(2200)], send={"room": -7}); B("paper", "sfx", level=-35, fx=["lowcut", pb.LowpassFilter(3000)], send={"room": -10})
        B("groove", "amb", level=-45, fx=[pb.HighpassFilter(350), pb.LowpassFilter(5000)]); [m.foley("groove", "p01_crackle", i * 4.9, 0, 0, fade=(.15, .15)) for i in range(int(m.D / 4.9) + 1)]; m.master = dict(voice_space=("room", -19), target=-14.5)
    def seal(s, t, gain=0, pan=-.2): strike(s.m, "desk", "p01_deskthud", t, gain, pan, .86); strike(s.m, "desk", "p01_woodhit", t, gain - 9, pan, .8)
    def page(s, t, gain=0): strike(s.m, "paper", "r06_page1", t, gain, .1, .75)
