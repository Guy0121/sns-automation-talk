"""R10 ミニマル。オーナー指定（2026-12-24）：効果音は鉛筆で書くような「スーッ」。点が動くたびに、本物の鉛筆の線を一本引く。
A 静かな低い声＝フェルトピアノとチェロ、柔らかい鉛筆　B 近い息＝ハープとチェレスタ、濃い鉛筆と紙　C 乾いた知性＝マリンバの反復、硬い鉛筆を音符のように"""
from engine import *
LONG, MID, SHORT = [f"pencil_long{i}" for i in (1, 2, 4, 3)], [f"pencil_mid{i}" for i in (1, 2, 3, 4, 5)], [f"pencil_short{i}" for i in (3, 5, 4, 6)]


def pencils(m, tone, gain=0, dense=1.0, rate=1.0):
    """映像の動きに一本ずつ線を当てる。tone は鉛筆の硬さ（EQ）"""
    m.bus("pencil", "sfx", gain, tone, level=-23, send={"room": -13, "plate": -24}, duck=-1.5)
    a, z = m.ev("first_dot"); m.foley("pencil", "pencil_long1", a - .02, 0, -.25, rate, dur=(z - a) * .92, fade=(.05, .35))          # 最初の一点：長い「スーーッ」
    f = m.evs("follow_dot"); fz = m.ev("follow")[1]
    for i, t in enumerate(f):                              # ならう点：重なり合う線。左右に散らし、だんだん増える
        if i % round(1 / dense) == 0: m.foley("pencil", (MID + LONG)[(i * 4) % 9], t, -7 + i * .35, np.sin(i * 2.4) * .75, rate * (1 + .05 * ((i * 7) % 3 - 1)), dur=.62 + .22 * ((i * 5) % 4), fade=(.03, .22))
    a, z = m.ev("circle_line"); L = z - a                  # ひと筆の円：音が左右をぐるりと回る
    x = load_foley("pencil_long2"); x = pb.time_stretch(x.T.astype(np.float32), SR, stretch_factor=len(x) / SR / (L + .25), high_quality=True).T.astype(float); t = np.arange(len(x)) / len(x); p = np.sin(t * 2 * np.pi - .6) * .85; x = x * np.stack([np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)], 1) * 1.4 * np.minimum(1, np.minimum(t / .06, (1 - t) / .18))[:, None]; m.put("pencil", x, a, 1, hit="circle")
    a, z = m.ev("line_draw"); m.foley("pencil", "pencil_long4", a, 2.5, 0, rate * .94, dur=z - a + .08, fade=(.02, .06)); m.foley("pencil", "pencil_mid4", m.ev("split")[0], -9, -.5, rate, dur=.9); m.foley("pencil", "pencil_mid5", m.ev("split")[0] + .05, -9, .5, rate, dur=.9)
    for i, t in enumerate(m.evs("cross_dot")): m.foley("pencil", SHORT[i % 4], t, -5 + i * .25, -.5 + i * .1, rate * (1 + i * .012), dur=.42, fade=(.015, .14))
    t = m.ev("stop_dot"); m.foley("pencil", "pencil_short6", t, 1, -.35, rate * 1.1, cut=(0, .16), fade=(.002, .08)); m.foley("pencil", "knock", t, -17, -.35, 2.1)
    a, z = m.ev("home")
    for i in range(5): m.foley("pencil", LONG[i % 4], a + i * .09, -8, np.sin(i * 1.9) * .8, rate * (1 + .04 * i), dur=(z - a) * .8, fade=(.08, .4))


def felt(m, bus, notes, gain=0, seed=1):                  # 弱音ペダルのピアノ：柔らかい打鍵＋木と布の音
    m.play(bus, PRG["grand"], notes, gain=gain, cc=[(0, 64, 100)], human=.012, seed=seed)
    r = np.random.default_rng(5)
    for t, *_ in notes[::1]: n = int(.05 * SR); m.put(bus, r.standard_normal(n) * np.exp(-np.arange(n) / SR / .011) * .006, t)


def A(m):
    b = m.b; pencils(m, [pb.HighShelfFilter(6500, -3), pb.LowShelfFilter(300, 2), pb.HighpassFilter(160)], 0)
    m.bus("piano", "music", level=-19, fx= [pb.LowpassFilter(4500), pb.LowShelfFilter(240, 1.5), pb.Compressor(-24, 2, 10, 200)], send={"hall": -9, "room": -14}, width=.8, duck=-5); m.bus("cello", "music", level=-24, fx= [pb.LowpassFilter(4200)], send={"hall": -7}, pan=.18, duck=-5)
    H = [("D2", ["A3", "E4", "F#4"]), ("B1", ["A3", "D4", "F#4"]), ("G1", ["B3", "D4", "A4"]), ("A1", ["B3", "E4", "A4"])]; N = []
    for k in range(int(m.D / (m.beat * 3)) + 1):
        lo, up = H[k % 4]; t = b(k * 3)
        if t > m.D - .8: break
        N += [(t, lo, m.beat * 2.8, 46), (t + .02, midi(lo) + 12, m.beat * 2.6, 34)] + [(t + m.beat * (.5 + .5 * j), u, m.beat * 2, 40 + 4 * j) for j, u in enumerate(up)]
    s = m.ev("stop_dot"); N = [n for n in N if not (s - .1 < n[0] < s + m.beat)] + [(s, "F#5", 2.5, 58), (s + .015, "A4", 2.5, 44), (s + m.beat * 1.5, "E5", 2, 40)]                         # 一点だけ止まる：高い音をひとつ
    N += [(m.ev("first_dot")[0], "A5", 2.2, 50)]; felt(m, "piano", N)
    m.play("cello", PRG["cello"], [(b(3), "B2", m.beat * 3, 52), (b(6), "G2", m.beat * 3, 58), (b(9), "A2", max(.6, m.D - b(9) - .2), 50), (b(6) + m.beat * 1.5, "D3", m.beat * 1.5, 46)], cc=[(0, 11, 70), (b(4.5), 11, 105), (b(6), 11, 80), (b(8), 11, 110), (m.D - .8, 11, 40)], human=.02)
    m.master = dict(voice_space=("studio", -21), target=-16)


def B(m):
    b = m.b; pencils(m, [pb.HighShelfFilter(4200, -5), pb.LowShelfFilter(420, 5), pb.HighpassFilter(110)], 0.5, rate=.86)
    m.bus("paper", "sfx", level=-27, fx= ["lowcut"], send={"room": -12}); m.foley("paper", "crumple2", .02, -6, .4, .8); a, z = m.ev("home"); m.foley("paper", "blow", max(0, a - .1), -4, 0, 1.15, cut=(2.6, 3.4))          # 紙に触れる、最後に粉を吹く
    m.bus("gtr", "music", level=-18.5, fx= [pb.LowpassFilter(9000)], send={"hall": -8, "room": -12}, pan=-.12, duck=-5); m.bus("str", "music", level=-23, fx= [pb.LowpassFilter(5000)], send={"hall": -5}, duck=-6)
    R = [["E2", "B2", "G3", "D4", "F#4"], ["C3", "G3", "B3", "E4", "D4"], ["A2", "E3", "G3", "C4", "B4"], ["B2", "F#3", "A3", "E4", "D#4"]]; N = []
    for k in range(int(m.D / (m.beat * 3)) + 1):
        for j, u in enumerate(R[k % 4]):
            t = b(k * 3) + j * m.beat * .5
            if t < m.D - .6: N.append((t + j * .004, u, m.beat * 3, 62 - 4 * j))
    m.play("gtr", PRG["harp"], N, human=.014); s = m.ev("stop_dot"); m.play("gtr", PRG["celesta"], [(m.ev("first_dot")[0], "B4", 2, 60), (s, "E5", 3, 74), (s + .02, "B4", 3, 58)], gain=1)
    m.play("str", PRG["slowstr"], [(b(k * 3), u, m.beat * 3.1, 46) for k in range(4) for u in (("E3", "B3"), ("E3", "G3"), ("E3", "C4"), ("F#3", "B3"))[k] if b(k * 3) < m.D - 1], human=.03)
    m.master = dict(voice_space=("room", -20), target=-16)


def C(m):
    b = m.b; pencils(m, [pb.HighShelfFilter(5200, 2.5), pb.LowShelfFilter(500, -4), pb.HighpassFilter(300)], -1, rate=1.14); m.bus("tick", "sfx", level=-33, fx= ["lowcut300"], send={"room": -10}, duck=-3)
    m.bus("mar", "music", level=-19, fx= [pb.HighpassFilter(90), pb.PeakFilter(900, -2, 1)], send={"studio": -9, "hall": -17}, pan=-.3, duck=-6); m.bus("vib", "music", level=-24, fx= [], send={"hall": -9}, pan=.32, duck=-6); m.bus("bass", "music", level=-25, fx= [pb.LowpassFilter(1400)], send={"room": -16}, duck=-3)
    P = ["E4", "B4", "D5", "A4", "E5", "B4", "F#5", "D5"]; Q = ["B3", "E4", "A4", "E4", "D4", "B4"]; nb = m.D / m.beat; f0 = m.ev("follow")[0]; s = m.ev("stop_dot"); N = []; V = []
    for i in range(int(nb * 4)):                          # 16 分の反復。点が増えると音も増え、一点が止まると音も止まる
        t = b(i / 4)
        if s - .02 < t < s + m.beat * 1.5 or t > m.D - .35: continue
        on = i % 4 == 0 if t < f0 else i % 2 == 0 if t < f0 + m.beat * 2 else True
        if on: N.append((t, P[i % 8], .2, 58 + (12 if i % 8 == 0 else 6 if i % 4 == 0 else 0)))
        if t > m.ev("circle_line")[0] and i % 3 == 0: V.append((t, Q[(i // 3) % 6], .6, 52))
    m.play("mar", PRG["marimba"], N, human=.004); m.play("vib", PRG["vibes"], V + [(s, "B5", 2.5, 74), (s, "E5", 2.5, 60)], human=.004)
    m.play("bass", PRG["upright"], [(b(k), ["E2", "E2", "C2", "D2"][int(k // 4) % 4], m.beat * 1.6, 70) for k in np.arange(4, nb - 1, 2) if not s - .1 < b(k) < s + m.beat])
    for i in range(int(nb * 2)):
        t = b(i / 2 + .5)
        if t < m.D - .3 and not s - .02 < t < s + m.beat * 1.5: m.foley("tick", SHORT[i % 4], t, -6, (-1) ** i * .4, 1.6, cut=(.05, .13), fade=(.002, .04))
    m.master = dict(voice_space=("booth", -20), target=-15.5)
