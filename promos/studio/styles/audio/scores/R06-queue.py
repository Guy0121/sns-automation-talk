"""R06 成長する一枚の思考地図。描いた絵は消えず、矢印をたどって進み、引くと輪になっている：列がある → 人が見る → また並ぶ → 列が列を育てる。
曲も同じ作り：場面ごとに楽器が一つずつ増え、最後は同じ音型が輪のように回る（左右を回る分散和音）。
A 語りかける先生＝スチールギターの指弾き、ウッドベース、ブラシ。本物の鉛筆とサインペン、紙をずらす音
B 図書館の静けさ＝フェルトピアノとビブラフォン。黒板のチョーク、遠い柱時計（拍を刻む）、頁
C わくわく探検隊＝ピチカート、木管、ホルン、ティンパニ。地図を広げ、羽根ペンで書き、土の道を歩き、旗がなびく
時刻は全部 spec から取る。場面の始まりはカメラが動き出す瞬間（拍の裏に来たら、和音がそこで食って入る）。"""
from engine import *


def P(s):                                                  # "C5/1 E5+G5/.5 -/.5 A4~/1 B4!/1" → (長さ, [(拍, [音], 長さ, 強弱)])
    o, t = [], 0.0
    for w in s.split():
        n, d = w.split("/"); d = float(d); v = 16 if "!" in n else -16 if "~" in n else 0; n = n.strip("!~")
        if n != "-": o.append((t, n.split("+"), d, v))
        t += d
    return t, o


def lay(m, a, z, phrases, vel=78, leg=.9, tr=0, swing=0, end=None, step=None):
    """拍 a から z まで phrases を順に繰り返す。end はちょうど z で終わる締めの句。step(k)＝k 回目の移調"""
    out, t, k = [], a, 0; cut = z - (P(end)[0] if end and P(end)[0] <= z - a else 0)
    while t < cut - 1e-6:
        L, N = P(phrases[k % len(phrases)])
        for q, ns, d, v in N:
            if t + q < cut - 1e-6: out.append((t + q, ns, min(d, cut - t - q), v, step(k) if step else 0))
        t += L; k += 1
    if cut < z: out += [(cut + q, ns, d, v, step(k) if step else 0) for q, ns, d, v in P(end)[1]]
    sw = lambda x: x + (swing if abs(x % 1 - .5) < .02 else swing * .5 if min(abs(x % 1 - .25), abs(x % 1 - .75)) < .02 else 0)
    return [(m.b(sw(t)), midi(n) + tr + s, d * m.beat * leg, vel + v + (4 if t % 1 < .01 else 0)) for t, ns, d, v, s in out for n in ns]


def hit(m, bus, name, t, gain=0, cut=None, rate=1.0, **k):   # 音の立ち上がり（山の半分に届く所）を t に合わせる。山の頂に合わせるより耳に正確
    x = np.abs(load_foley(name)).max(1); x = x[int(cut[0] * SR):int(cut[1] * SR)] if cut else x; e = np.maximum.accumulate(x); on = int(np.argmax(e > e[-1] * .5)) / SR / rate
    m.foley(bus, name, t - on, gain, cut=cut, rate=rate, **k); m.hits.append((round(t, 3), name))


def scenes(m):                                             # カメラの動き出しを半拍単位に → [(始, 終)]
    c = [round(q[0] / m.beat * 2) / 2 for q in m.evs("camera")]; N = int(round(m.D / m.beat)); e = [0] + c + [N]; return list(zip(e, e[1:])), N


def walk(m, a, z, prog, end=None):
    """場面を 2 拍ずつの和音で埋める → [(拍, 長さ, 和音, 旋律の句)]。始まりが拍の裏なら、最初の和音を半拍だけ先に鳴らす。1 拍以下の余りは前の和音に足す"""
    o = []; s = math.ceil(a - 1e-6); t = s; k = 0
    if s > a: o.append((a, s - a, prog[0][0], None))
    z2 = z - (1 if end else 0)
    while t < z2 - 1e-6:
        L = min(2, z2 - t)
        if L < 1 and o: q = o.pop(); o.append((q[0], q[1] + L, q[2], q[3]))
        else: o.append((t, L, prog[k % len(prog)][0], prog[k % len(prog)][1]))
        t += L; k += 1
    if end: o.append((z2, 1, end[0], end[1]))
    return o


def tune(m, W, vel=80, leg=.92, swing=0): return [n for t, L, c, ph in W if ph for n in lay(m, t, t + min(L, 2), [ph], vel, leg, swing=swing)]


def ribbon(name, L, rate=1.0, hump=0.0):
    """録音を「長さ L の一続きの線」にする：頭の無音と途中の間を取り、足りなければ伸ばし、弱い所を持ち上げる。hump>0 は真ん中がふくらむ（カメラの動き）"""
    from scipy.ndimage import uniform_filter1d as U, maximum_filter1d as X
    x = load_foley(name); e = np.sqrt(U((x ** 2).mean(1), int(.012 * SR)) + 1e-14); ref = np.percentile(e, 90); on = max(0, int(np.argmax(e > ref * .35)) - int(.004 * SR)); x, e = x[on:], e[on:]
    k = X(e > ref * .09, int(.05 * SR)); g = U(k.astype(float), int(.006 * SR)); x = (x * g[:, None])[k]                                       # 途中の無音を詰める
    if rate != 1: x = signal.resample(x, max(8, int(len(x) / rate)))
    n = int(L * SR)
    if len(x) < n: x = pb.time_stretch(x.T.astype(np.float32), SR, stretch_factor=len(x) / n, high_quality=True).T.astype(float)
    x = x[:n]; n = len(x); E = np.sqrt(U((x ** 2).mean(1), int(.07 * SR)) + 1e-14); r = np.percentile(E, 80); x = x * np.clip((r / E) ** .6, .6, 3)[:, None]
    f = int(min(.07, L * .25) * SR); w = np.ones(n); w[:int(.004 * SR)] = np.linspace(0, 1, int(.004 * SR)); w[-f:] = np.linspace(1, 0, f)
    if hump: w = w * (1 - hump + hump * np.sin(np.pi * np.linspace(.06, 1, n)))
    x = x * w[:, None]; return x * db(-26 - 20 * math.log10(x.std() + 1e-6))                                                            # どの線も同じ大きさに揃える


def strokes(m, bus, KIND, gain=0, rate=1.0, grow=.25):
    """ペン先が動いている間だけ、その動きと同じ長さの線の音。KIND(i) → (音の名前の列, dB)。曲が厚くなる後半は少しずつ上げる"""
    seen = {}
    for i, (a, z) in enumerate(m.evs("pen")):
        names, g = KIND(i); j = seen.get(names, 0); seen[names] = j + 1; n = names[j % len(names)]
        m.put(bus, ribbon(n, max(.12, z - a + .03), rate * (1 + .035 * ((i * 5) % 3 - 1))), a, gain + g + i * grow, -.28 + .56 * ((i * 3) % 5) / 4, hit=n)


def slide(m, bus, name, a, z, gain=0, p=(0, 0), rate=1.0):   # カメラが動いている間だけ、紙が擦れる。左右も一緒に動く
    x = ribbon(name, max(.2, z - a), rate, .75); k = np.linspace(p[0], p[1], len(x)); k = (np.clip(k, -1, 1) + 1) * np.pi / 4; m.put(bus, x * np.stack([np.cos(k), np.sin(k)], 1) * 1.4142, a, gain, hit=name)


WHAT = "WPPPAWCPAWPSAWWU"                                   # 線の種類：W 字 P 人 A 矢印 C 目の曲線 S 短い＋ U 下線


def orbit(m, bus, prog, notes, vel=62, div=4, gain=0):      # 輪の上を回る点：分散和音が左右をぐるりと回る
    a, z = m.ev("loop_dots"); i0 = math.ceil(a / m.beat * div); T = m.D - m.beat * 1.3; k = 0
    for i in range(i0, 10 ** 4):
        t = m.b(i / div)
        if t > T: break
        c = next((q[2] for q in reversed(prog) if q[0] <= i / div + 1e-6), prog[0][2]); u = notes[c][[0, 2, 1, 3, 2, 4, 3, 1][k % 8] % len(notes[c])]; w = k / div * 2 * np.pi / 2; x = sampled(bus[1], [(0, u, min(m.beat * .8, m.D - m.beat - t - .01), vel + 10 * (k % div == 0) + min(16, k))], tail=1.2, human=0); m.put(bus[0], x * (.8 + .2 * math.cos(w)), t, gain, pan=.8 * math.sin(w)); k += 1
    m.hits.append((a, "orbit")) if abs(m.b(i0 / div) - a) < .07 else hit(m, *bus[2], a)


# ---------------------------------------------------------------- A スチールギターの指弾き
def A(m):
    b, B = m.b, m.beat; S, N = scenes(m); sw = .03
    m.bus("gtr", "music", level=-19, fx=[pb.HighpassFilter(80), pb.PeakFilter(260, -2, 1), pb.HighShelfFilter(6000, 2), pb.Compressor(-22, 2, 12, 150)], send={"room": -11, "plate": -18}, pan=-.22, width=1.2, duck=-8); m.bus("mel", "music", level=-19, fx=[pb.HighpassFilter(180), pb.HighShelfFilter(5500, 1.5)], send={"room": -11, "plate": -13}, pan=.2, duck=-8)
    m.bus("bass", "music", level=-22, fx=[pb.LowpassFilter(3200), pb.Compressor(-20, 2.5, 12, 120)], send={"room": -16}, duck=-3); m.bus("brush", "music", level=-24.5, fx=[pb.HighpassFilter(60)], send={"room": -10, "studio": -18}, duck=-4); m.bus("kal", "music", level=-26, fx=[pb.HighpassFilter(250)], send={"plate": -9}, duck=-6)
    m.bus("pen", "sfx", level=-26.3, fx=[pb.HighpassFilter(170), pb.HighShelfFilter(6000, -4)], send={"room": -14}); m.bus("desk", "sfx", level=-27, fx=[pb.HighpassFilter(90)], send={"room": -11})
    G = {"G": ("G2", "D3", ["G3", "B3", "D4", "G4"]), "Em": ("E2", "B2", ["G3", "B3", "D4", "G4"]), "C": ("C3", "G2", ["G3", "D4", "E4", "G4"]), "D": ("D3", "A2", ["A3", "D4", "E4", "A4"]), "G/B": ("B2", "D3", ["G3", "B3", "D4", "G4"]), "Am": ("A2", "E3", ["G3", "C4", "E4", "G4"]), "D/F#": ("F#2", "D3", ["A3", "D4", "F#4", "A4"]), "D7": ("D3", "A2", ["A3", "C4", "F#4", "A4"])}
    P1 = [("G", "D5/.5 B4/.25 D5/.25 G5!/.75 F#5~/.25"), ("Em", "E5/.5 D5/.25 B4/.25 D5!/1"), ("C", "E5/.5 D5/.25 C5/.25 E5!/.75 G5~/.25"), ("D", "F#5/.5 E5/.25 D5/.25 A4/1")]
    P2 = [("C", "E5!/.5 G5/.5 F#5/.25 E5/.25 D5/.5"), ("G/B", "D5!/.75 B4/.25 G4/.5 B4/.5"), ("Am", "C5/.5 E5/.25 D5/.25 C5!/.5 A4/.5"), ("D", "A4/.5 D5/.25 E5/.25 F#5!/1")]
    P3 = [("Em", "G5!/.5 F#5/.25 E5/.25 B4/.5 E5/.5"), ("C", "G5!/.75 E5/.25 D5/.5 E5/.5"), ("G/B", "D5/.5 G5/.25 A5/.25 B5!/1"), ("D", "A5/.5 F#5/.25 E5/.25 D5!/1")]
    P4 = [("G", "B5!/1 A5/.25 G5/.25 D5/.5"), ("D/F#", "A5!/.75 F#5/.25 D5/.5 F#5/.5"), ("Em", "G5!/.5 B5/.25 A5/.25 G5/.5 E5/.5"), ("C", "E5/.5 G5/.25 A5/.25 G5!/1")]
    W = [walk(m, a, z, p, e) for (a, z), p, e in zip(S, (P1, P2, P3, P4), (None, None, None, None))]; a4, z4 = S[3]; W[3] = walk(m, a4, N - 1, P4, ("D7", "A5!/.25 F#5/.25 E5/.25 D5/.25")); ALL = [q for w in W for q in w]
    gt, bs, br = [], [], []
    for k, (t, L, c, ph) in enumerate(ALL):                 # 親指が低音を交互に、指が上で転がる（場面が進むと音が増える）
        r, f5, up = G[c]; lv = next(i for i, (a, z) in enumerate(S) if t < z)
        for o, ns, v in ((0, [r, up[3]], 88), (.5, [up[1]], 60), (.75, [up[2]], 66), (1, [f5], 76), (1.25, [up[3]], 64), (1.5, [up[0]], 58), (1.75, [up[2]], 68)):
            if o < L - .01 and (lv > 0 or o not in (.75,)): gt += [(b(t + o + (sw if o * 2 % 1 else 0)) + j * .008, u, min(B * (1.6 if o in (0, 1) else .9), b(t + L) - b(t + o) + .03), v + 3 * lv - 4 * j) for j, u in enumerate(ns)]
        if lv > 0: bs += [(b(t), midi(r) if midi(r) < 48 else midi(r) - 12, B * min(L, .9), 92)] + ([(b(t + 1), midi(f5) - (12 if midi(f5) > 45 else 0), B * .7, 78)] if L > 1 else []) + ([(b(t + 1.5), midi(ALL[k + 1][2] and G[ALL[k + 1][2]][0]) - 1 - (12 if midi(G[ALL[k + 1][2]][0]) > 47 else 0), B * .4, 62)] if L > 1.5 and lv > 1 and k + 1 < len(ALL) else [])
    for i in range(int(S[0][0] * 4), (N - 1) * 4):          # ブラシ：掃く音と、2・4 拍のたたき。場面 1 は足踏みだけ
        q = i / 4; lv = next(j for j, (a, z) in enumerate(S) if q < z); t = b(q + (sw if i % 2 else 0))
        if lv == 0: i % 4 == 2 and br.append((t, KIT["pedal"], 60)); continue
        br.append((t, KIT["hat"] if lv > 1 else KIT["pedal"], [52, 26, 44, 32][i % 4])) if lv > 1 or i % 2 == 0 else None
        if i % 8 == 4: br.append((t, KIT["snare"], 76 + 5 * lv))
        elif i % 8 in (3, 7) and lv > 1: br.append((t, KIT["brush"], 40))
        if i % 8 in ((0,) if lv < 2 else (0, 5)): br.append((t, KIT["kick"], 74 + 4 * lv - 14 * (i % 8 == 5)))
    for a, z in S[1:]: br += [(b(a), KIT["ride"], 54)] + [(b(a - .75 + .25 * i), KIT["snare"], 44 + 12 * i) for i in range(3)]
    me = [n for w, v in zip(W, (74, 80, 84, 92)) for n in tune(m, w, v, swing=sw)]; T = b(N - 1)
    # 仕上げ：ゆっくり掻き下ろす和音と、机に鉛筆を置く音
    gt += [(T + j * .028, u, B * 2, 92 - 3 * j) for j, u in enumerate(("G2", "D3", "G3", "B3", "E4", "A4"))]; bs += [(T, "G1", B * .9, 96)]; me += [(T + .17, midi("D5"), B, 84), (T + .2, midi("G5"), B, 78)]; br += [(T, KIT["ride"], 50), (T, KIT["kick"], 70)]; hit(m, "desk", "knock", T + B * .55, -4, rate=1.7, pan=.35)
    m.play("gtr", PRG["steel"], gt, human=.011); m.play("mel", PRG["steel"], [(t, p, d, v + 4) for t, p, d, v in me], human=.008, seed=3); m.play("mel", PRG["nylon"], [(t, p - 12, d, v - 16) for t, p, d, v in me if t >= b(S[2][0])], human=.01, seed=4, gain=-3); m.play("mel", PRG["glock"], [(t, p, d, v - 22) for t, p, d, v in me if t >= b(S[3][0]) - .05], gain=-12, human=.005)
    m.play("bass", PRG["upright"], bs, human=.006); m.kit("brush", br, kit=40, human=.004); orbit(m, ("kal", PRG["kalimba"], ("desk", "p04_bub4")), W[3], {c: [midi(u) + 12 for u in v[2]] + [midi(v[2][0]) + 24] for c, v in G.items()}, 58)
    K = {"W": (("pencil_long1", "pencil_long2", "pencil_long4", "pencil_long1"), 0), "P": (("pencil_mid1", "pencil_mid2", "pencil_mid5", "pencil_short5"), 0), "A": (("r06_arrow1", "r06_arrow2", "r06_arrow3"), 2), "C": (("r06_spiral",), 1), "S": (("pencil_short5",), 1), "U": (("r06_arrow1",), 3)}; strokes(m, "pen", lambda i: K[WHAT[i % 16]])
    for i, t in enumerate(m.evs("number")): hit(m, "desk", ["cork", "p04_bub3"][i % 2], t, -4, rate=.9 + .1 * i, pan=-.2)
    for i, (a, z) in enumerate(m.evs("camera")): slide(m, "desk", ["a05_flip3", "a05_flip2", "r06_page1"][i % 3], a, z, [2, 2, 3][i % 3], [(.5, -.5), (-.5, .4), (.5, -.3)][i % 3], [.9, .95, .85][i % 3])
    for k in ("gtr", "mel", "bass", "kal"): m.ride(k, [(0, 0), (T + B * .4, 0), (m.D, -22)])
    m.master = dict(target=-14, voice_space=("room", -20))


# ---------------------------------------------------------------- B フェルトピアノとビブラフォン
def B(m):
    b, B = m.b, m.beat; S, N = scenes(m)
    m.bus("pno", "music", level=-19, fx=[pb.LowpassFilter(7000), pb.LowShelfFilter(230, 1.5), pb.PeakFilter(420, -4, .9), pb.HighShelfFilter(1800, 3), pb.Compressor(-24, 2, 12, 200)], send={"room": -13, "hall": -12}, width=.85, duck=-5); m.bus("felt", "sfx", level=-40, fx=[pb.LowpassFilter(1800)], duck=-6)
    m.bus("vib", "music", level=-21.5, fx=[pb.HighpassFilter(160), pb.PeakFilter(500, -3, .8), pb.HighShelfFilter(2500, 4)], send={"hall": -11, "plate": -14}, pan=.28, duck=-6); m.bus("bass", "music", level=-24, fx=[pb.LowpassFilter(1500)], send={"room": -14}, pan=-.05, duck=-3); m.bus("cel", "music", level=-28, fx=[pb.LowpassFilter(7000)], send={"hall": -7}, duck=-6); m.bus("str", "music", level=-28, fx=[pb.LowpassFilter(3800), pb.HighpassFilter(160)], send={"hall": -6}, width=1.3, duck=-7)
    m.bus("chalk", "sfx", level=-26, fx=[pb.HighpassFilter(190), pb.HighShelfFilter(5500, 1)], send={"studio": -12, "hall": -22}, pan=-.1); m.bus("clock", "sfx", level=-34, fx=[pb.HighpassFilter(250), pb.LowpassFilter(4200)], send={"hall": -5}, pan=.62, duck=-4); m.bus("page", "sfx", level=-28, fx=[pb.HighpassFilter(150)], send={"studio": -11})
    G = {"F": ("F2", ["A3", "C4", "E4", "G4"]), "Em": ("E2", ["G3", "B3", "D4", "F#4"]), "Dm": ("D2", ["F3", "A3", "C4", "E4"]), "G": ("G2", ["F3", "A3", "B3", "E4"]), "C": ("C2", ["E3", "G3", "B3", "D4"]), "A": ("A2", ["G3", "Bb3", "C#4", "E4"]), "Bb": ("Bb2", ["D4", "F4", "A4", "C5"]), "Gs": ("G2", ["F3", "A3", "C4", "D4"])}
    P1 = [("F", "C5/.5 E5/.5 G5!/1"), ("Em", "-/.5 F#5/.5 D5/1"), ("Dm", "C5/.5 E5/.5 A5!/1")]; P2 = [("Dm", "A4/.5 C5/.5 E5!/.75 F5~/.25"), ("G", "E5/.5 D5/.5 B4!/1"), ("Bb", "D5/.5 F5/.5 A5!/1")]; P3 = [("C", "D5!/.75 E5~/.25 B4/1"), ("A", "C#5/.5 E5/.5 G5/.5 Bb5!/.5"), ("Bb", "A5!/.75 F5~/.25 D5/1")]
    P4 = [("Dm", "A5!/1 G5/.5 F5/.5"), ("G", "E5!/.75 F5~/.25 A5/1"), ("Em", "G5!/1 D5/.5 B4/.5"), ("A", "E5/.5 G5/.5 C#6!/1"), ("F", "C6!/1 A5/.5 G5/.5"), ("Bb", "F5/.5 A5/.5 D6!/1")]; a4 = S[3][0]; e = N - 2
    W = [walk(m, a, z, p) for (a, z), p in zip(S[:3], (P1, P2, P3))] + [walk(m, a4, e, P4, ("Gs", "D5/.5 E5/.5"))]; ALL = [q for w in W for q in w]; pn, vb, bs, st = [], [], [], []
    for t, L, c, ph in ALL:                                 # 左手はゆっくり転がす。右手は旋律の下を支える
        r, up = G[c]; lv = next(i for i, (a, z) in enumerate(S) if t < z); pn += [(b(t), r, B * L * .98, 60), (b(t) + .015, midi(r) + (7 if c == "A" else 12), B * L * .9, 46)] + [(b(t + .5 + .5 * j), u, B * max(.5, L - .5 - .5 * j) * .95, 44 + 4 * j + 2 * lv) for j, u in enumerate(up[:3]) if .5 + .5 * j < L - .01] + [(b(t + .5) + .01, up[3], B * max(.4, L - .6), 42)]
        if lv >= 1: bs += [(b(t), midi(r) if midi(r) > 39 else midi(r), B * min(L, 1.4), 74)] + ([(b(t + 1.5), midi(r) + 7, B * .4, 54)] if L > 1.5 else [])
        if lv >= 1: st += [(b(t), midi(u), B * L * 1.02, 50 + 4 * lv) for u in up[:3]]
    for i, w in enumerate(W):                               # 旋律：一はピアノ、二はビブラフォンが答え、三から重なる
        n = tune(m, w, 72 + 4 * i, 1.05); pn += [(t, p, d, v - (0 if i % 2 == 0 else 14)) for t, p, d, v in n] if i != 1 else []; vb += [(t + .012, p, d, v + 6) for t, p, d, v in n] if i else [(t, p, d, v - 8) for t, p, d, v in n[-1:]]
        if i == 3: ch_ = lambda t: next((q[2] for q in reversed(w) if b(q[0]) <= t + .03), w[0][2]); vb += [(t, max(q for u in G[ch_(t)][1] for q in (midi(u), midi(u) + 12, midi(u) + 24) if q <= p - 3), d, v - 14) for t, p, d, v in n if d > B * .8]   # 旋律の下で、その和音の音だけでハモる
    T = b(e); C_ = b(N - 1); pn += [(T + j * .045, u, B * 1.9, 66 - 2 * j) for j, u in enumerate(("C2", "C3", "G3", "B3", "D4", "E4"))]; vb += [(T + .3, "G5", B * 1.6, 70), (C_, "D6", B, 60)]; bs += [(T, "C2", B * 1.6, 72)]
    m.play("pno", PRG["grand"], pn, cc=[q for t, L, c, ph in ALL for q in ((b(t) + .03, 64, 100), (b(t + L) - .03, 64, 0))] + [(T + .02, 64, 110)], human=.012); m.play("vib", PRG["vibes"], vb, human=.01); m.play("bass", PRG["upright"], bs, human=.01); m.play("str", PRG["slowstr"], st, human=.03)
    r = np.random.default_rng(5); [m.put("felt", r.standard_normal(int(.05 * SR)) * np.exp(-np.arange(int(.05 * SR)) / SR / .011) * .02 * v / 60, t) for t, p, d, v in pn[::2]]
    # 柱時計が拍を刻む（遠く）。黒板の線、頁をめくって次の場面へ
    for k in range(N): m.foley("clock", ["r06_tick", "r06_tock"][k % 2], max(0, b(k) - .013), -2 if k % 2 else 0, 0, [.92, .86, .94, .88][k % 4], cut=(0, .35))
    K = {"W": (("r06_chalk4", "r06_chalk6", "r06_chalk5", "r06_chalk7"), 0), "P": (("r06_chalk2", "r06_chalk7", "r06_chalk6", "r06_chalk8"), -2), "A": (("r06_chalk5", "r06_chalk4"), 1), "C": (("r06_chalk5",), 1), "S": (("r06_chalk8",), -1), "U": (("r06_chalk4",), 2)}; strokes(m, "chalk", lambda i: K[WHAT[i % 16]])
    for i, (a, z) in enumerate(m.evs("pen")): i in (0, 4, 5, 9, 13, 15) and hit(m, "chalk", ["r06_chalktap1", "r06_chalktap2"][i % 2], a, -4 - i % 3, rate=1 + .05 * (i % 3), pan=-.2)
    for i, t in enumerate(m.evs("number")): hit(m, "chalk", ["r06_chalktap2", "r06_chalktap1"][i % 2], t, 1, rate=.8, pan=.15); m.play("cel", PRG["celesta"], [(t, ["G5", "E5"][i % 2], .8, 70), (t + .01, ["C6", "A5"][i % 2], .8, 60)])
    for i, (a, z) in enumerate(m.evs("camera")): slide(m, "page", ["a05_flip4", "a05_flip3", "a05_flip1"][i % 3], a, z, [2, 1, 1][i % 3], [(.5, -.4), (-.4, .4), (.4, -.4)][i % 3], [.92, .85, .8][i % 3])
    orbit(m, ("cel", PRG["celesta"], ("chalk", "r06_chalktap1")), W[3] + [(e, 2, "C", None)], {c: [midi(u) + 24 if midi(u) < 60 else midi(u) + 12 for u in v[1]] for c, v in G.items()}, 50, div=3)
    m.ride("pno", [(0, 0), (C_, 0), (m.D, -16)]); m.ride("vib", [(0, 0), (C_ + B * .4, 0), (m.D, -14)])
    m.master = dict(target=-15.5, voice_space=("studio", -21))


# ---------------------------------------------------------------- C 探検隊の小オーケストラ
def C(m):
    b, B = m.b, m.beat; S, N = scenes(m)
    m.bus("pizz", "music", level=-20.5, fx=[pb.HighpassFilter(80), pb.HighShelfFilter(4000, 3)], send={"hall": -13, "studio": -13}, pan=-.15, width=1.2, duck=-5); m.bus("ww", "music", level=-18, fx=[pb.HighpassFilter(200), pb.HighShelfFilter(5000, 2)], send={"hall": -10}, pan=.15, duck=-9); m.bus("str", "music", level=-22.5, fx=[pb.HighpassFilter(150), pb.HighShelfFilter(5000, 1)], send={"hall": -13}, width=1.3, duck=-10); m.bus("horn", "music", level=-24, fx=[pb.HighpassFilter(100)], send={"hall": -7}, pan=-.35, duck=-6)
    m.bus("low", "music", level=-18.5, fx=[pb.HighpassFilter(38), pb.LowpassFilter(3000)], send={"hall": -15}, duck=-3); m.bus("perc", "music", level=-23, fx=[pb.HighpassFilter(38)], send={"hall": -11}, duck=-3); m.bus("harp", "music", level=-24, fx=[pb.HighpassFilter(140)], send={"hall": -8}, duck=-6)
    m.bus("map", "sfx", level=-30, fx=[pb.HighpassFilter(130)], send={"room": -13, "hall": -22}); m.bus("quill", "sfx", level=-29, fx=[pb.HighpassFilter(260), pb.HighShelfFilter(5000, 1.5)], send={"room": -13}); m.bus("foot", "sfx", level=-31, fx=[pb.HighpassFilter(90)], send={"room": -14, "alley": -20})
    G = {"D": ("D2", "A2", ["D4", "F#4", "A4", "D5"]), "C": ("C2", "G2", ["C4", "E4", "G4", "C5"]), "G": ("G2", "D2", ["B3", "D4", "G4", "B4"]), "A": ("A2", "E2", ["C#4", "E4", "A4", "C#5"]), "Bm": ("B2", "F#2", ["B3", "D4", "F#4", "B4"]), "Bb": ("Bb2", "F2", ["Bb3", "D4", "F4", "Bb4"]), "Em": ("E2", "B2", ["B3", "E4", "G4", "B4"])}
    P1 = [("D", "A4/.5 D5/.25 E5/.25 F#5!/.75 E5~/.25"), ("C", "E5/.5 G5/.25 F#5/.25 E5!/.5 C5/.5"), ("G", "D5/.5 G5/.25 A5/.25 B5!/.75 A5~/.25"), ("A", "A5/.5 G5/.25 F#5/.25 E5!/1")]
    P2 = [("G", "B4/.5 D5/.25 G5/.25 B5!/.75 A5~/.25"), ("A", "A5!/.5 G5/.25 F#5/.25 E5/.5 C#5/.5"), ("Bm", "D5/.5 F#5/.25 B5/.25 A5!/.5 F#5/.5"), ("Em", "G5!/.5 F#5/.25 E5/.25 B4/1")]
    P3 = [("Bb", "Bb5!/.75 A5~/.25 F5/.5 D5/.5"), ("C", "G5/.5 C6!/.5 B5/.25 G5/.25 E5/.5"), ("Bm", "D5/.25 E5/.25 F#5/.5 B5!/.5 A5/.5"), ("A", "E5/.25 F#5/.25 G5/.25 A5/.25 C#6!/1")]
    P4 = [("D", "A5!/1 F#5/.25 G5/.25 A5/.5"), ("C", "G5!/.75 E5/.25 C5/.5 E5/.5"), ("G", "B5!/.75 A5/.25 G5/.5 B5/.5"), ("Bb", "D6!/.75 C6/.25 Bb5/.5 F5/.5")]
    W = [walk(m, a, z, p) for (a, z), p in zip(S[:3], (P1, P2, P3))] + [walk(m, S[3][0], N - 1, P4, ("A", "E5!/.25 F#5/.25 G5/.25 A5/.25"))]; ALL = [q for w in W for q in w]; pz, lo, st, hn, pc, tp, hp = [], [], [], [], [], [], []
    for t, L, c, ph in ALL:
        r, f5, up = G[c]; lv = next(i for i, (a, z) in enumerate(S) if t < z); n = int(round(L * 4))
        for i in range(n):                                  # ピチカートの忍び足 → 16 分の駆け足（進むほど細かく）
            if i % 2 == 0 or lv >= 2: u = up[[0, 2, 1, 2, 3, 2, 1, 2][i % 8]]; pz.append((b(t + i / 4), u, B * .2, [84, 48, 66, 52][i % 4] + 3 * lv))
        lo += [(b(t), r, B * .55, 96)] + ([(b(t + 1), f5, B * .5, 82)] if L > 1 else []) + ([(b(t + 1.5), r, B * .3, 66)] if L > 1.5 and lv else [])
        if lv >= 1: st += [(b(t + o), midi(u) + 12, B * d, v + 4 * lv) for o, d, v in ((0, .3, 76), (.75, .2, 60), (1.5, .3, 68)) if o < L - .01 for u in up[:3]]
        if lv >= 2: hn += [(b(t), up[1], B * L * .95, 82), (b(t), midi(up[0]) - 0, B * L * .95, 78)]
        if lv == 3: hp += [(b(t) + j * .03, midi(u) + o, B, 72) for j, (u, o) in enumerate([(q, 0) for q in up] + [(q, 12) for q in up])]
        lv and tp.append((b(t), 38 + (midi(r) - 38) % 12, B * .9, 84 + 6 * lv)); lv >= 2 and L > 1.5 and tp.extend([(b(t + 1.5), 38 + (midi(f5) - 38) % 12, B * .3, 72), (b(t + 1.75), 38 + (midi(f5) - 38) % 12, B * .3, 78)])
    for i in range((N - 1) * 4):                            # 小太鼓の行進。場面 1 は木魚のような足取り
        q = i / 4; lv = next(j for j, (a, z) in enumerate(S) if q < z); t = b(q)
        if lv == 0: i % 4 == 2 and pc.append((t, KIT["hblock"], 62)); i % 4 == 0 and pc.append((t, KIT["lblock"], 72)); continue
        v = [78, 0, 50, 58, 84, 40, 54, 62][i % 8] + 5 * (lv - 1); v and pc.append((t, KIT["snare"], v - (20 if lv == 1 else 0))); lv >= 2 and i % 8 == 4 and pc.append((t, KIT["tamb"], 66)); i % 8 == 0 and lv > 1 and pc.append((t, KIT["kick"], 88))
    for j, (a, z) in enumerate(S[1:]): pc += [(b(a - .5 + i / 8), KIT["snare"], 50 + 11 * i) for i in range(4)] + [(b(a), KIT["crash"], 52 + 12 * j), (b(a), KIT["tri"], 70)]; x = 1.1 + .3 * j; m.foley("perc", "r04_swell", b(a) - x, -14 + 3 * j, 0, 1.0, cut=(4.7 - x, 4.75), fade=(.4, .05))
    me = [n for w, v in zip(W, (80, 86, 90, 98)) for n in tune(m, w, v, .86)]; s2, s3 = b(S[2][0]) - .05, b(S[3][0]) - .05; m.play("ww", PRG["flute"], me, human=.014); m.play("ww", PRG["clarinet"], [(t, p - 12, d, v - 4) for t, p, d, v in me], gain=-2, human=.01); m.play("ww", PRG["piccolo"], [(t, p + 12, d, v - 20) for t, p, d, v in me if t > s2], gain=-9, human=.008); m.play("ww", PRG["oboe"], [(t, p, d, v - 10) for t, p, d, v in me if s2 > t > b(S[1][0]) - .05], gain=-4, human=.01)
    m.play("str", PRG["violin"], [(t, p, d * 1.05, v - 6) for t, p, d, v in me if t > s3], gain=-3, human=.012)
    T = b(N - 1); full = ("D4", "F#4", "A4", "D5", "F#5"); lo += [(T, "D2", B * .5, 116)]; st += [(T, midi(u) + 12, B * .32, 110) for u in full[:4]]; hn += [(T, u, B * .35, 104) for u in full[:3]]; pz += [(T, u, B * .3, 104) for u in full]; tp += [(T, 38, B, 116)]; pc += [(T, KIT["crash"], 88), (T, KIT["kick"], 108), (T, KIT["snare"], 100)]; m.play("ww", PRG["flute"], [(T, "D6", B * .35, 104)]); m.play("ww", PRG["piccolo"], [(T, "A6", B * .3, 84)], gain=-8)
    m.play("pizz", PRG["pizz"], pz, human=.006); m.play("low", PRG["cello"], lo, human=.006); m.play("low", PRG["upright"], lo, human=.006); m.play("low", PRG["pizz"], [(t, midi(p) + 12, d, v) for t, p, d, v in lo], human=.006); m.play("low", PRG["bassoon"], lo, human=.006, gain=-5); m.play("str", PRG["strings"], st, human=.006); m.play("horn", PRG["horn"], hn, human=.012); m.play("harp", PRG["harp"], hp, human=.004); m.play("perc", PRG["timpani"], tp, human=.004); m.kit("perc", pc, kit=48)
    # 地図・羽根ペン・土の道・旗
    slide(m, "map", "a05_flip1", 0, b(1.5), 3, (.5, -.5), .9); hit(m, "map", "r06_parch2", 0.02, -6, pan=.3, cut=(0, .25))
    K = {"W": (("a05_sign1", "a05_pen3", "r06_quill3", "a05_pen2"), 0), "P": (("a05_pen3", "r06_quill3", "a05_pen2"), 0), "A": (("a05_draw4", "a05_sign1", "a05_draw3"), 2), "C": (("r06_spiral",), 1), "S": (("a05_pen3",), 1), "U": (("a05_sign1",), 3)}; strokes(m, "quill", lambda i: K[WHAT[i % 16]], rate=1.06, grow=.45)
    for i in range(int(S[2][1])): t = b(i); m.foley("foot", f"r06_step{i % 6 + 1}", t - .038, -1 - 2 * (i % 2), .25 * (-1) ** i, 1 + .04 * (i % 3), cut=(0, .4), fade=(.002, .1))
    for i, t in enumerate(m.evs("number")): hit(m, "map", ["p04_btn2", "knock"][i % 2], t, -2, rate=.9, pan=.2); m.play("harp", PRG["glock"], [(t, ["B5", "F6"][i % 2], .5, 80)], gain=-6)
    for i, (a, z) in enumerate(m.evs("camera")): slide(m, "map", ["a05_flip3", "a05_flip2", "a05_flip1"][i % 3], a, z, [3, 2, 2][i % 3], [(.5, -.5), (-.5, .5), (.5, -.4)][i % 3], [.95, 1.05, .9][i % 3]); [hit(m, "map", f"r06_flag{(i + q) % 3 + 1}", a + (z - a) * w, -4 - 2 * q, pan=.4 - .8 * q, rate=1.2 + .1 * q, fade=(.003, .1)) for q, w in enumerate((0, .4)) if i]
    orbit(m, ("harp", PRG["harp"], ("map", "r06_flag2")), W[3], {c: [midi(u) + 12 for u in v[2]] for c, v in G.items()}, 60, gain=-2); hit(m, "map", "r06_flag2", T + B * .3, -5, rate=1.2, pan=.2)
    m.ride("perc", [(0, 0), (T + B * .3, 0), (m.D, -18)])
    m.master = dict(target=-14, voice_space=("room", -20))
