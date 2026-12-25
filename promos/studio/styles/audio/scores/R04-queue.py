"""R04 素朴な落書きの行列。「流されない」と歩く → 切り替わったら並んでいる → 聞くと「さあ」が前へ伝わる → 先頭はカラーコーン → もう少し待つ。笑いは間で作る。
A 無表情の棒読み＝へたうまのクラリネット、チューバ、ウクレレ風ギター。鉛筆と木の一打。オチの前は無音
B 無駄に熱血＝大げさなオーケストラと太鼓を、くだらない場面に当てる。「並んだ。」とコーンだけ、しょぼい
C 昔話のおばあさん＝三味線・木魚・尺八・鼓・拍子木。寄席のめくりと下駄
時刻は全部 spec から取る。曲は場面の拍数を数えて埋め、最後の拍で終わる。"""
from engine import *


# ---------------------------------------------------------------- 書きやすくする道具（この型だけで使う）
def bars(m):                                               # 場面の境目を拍で：[0, cut1, …, 終わり]
    return [0] + [int(round(c / m.beat)) for c in m.spec["cuts"]] + [int(round(m.D / m.beat))]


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


def wob(x, cents=14, hz_=.9, seed=1):             # 音程のふらつき（へたうま・尺八の揺り）。ゆっくりした乱れ＋小さな揺れ
    n = len(x); t = np.arange(n) / SR; r = np.random.default_rng(seed); k = np.interp(t, np.arange(0, n / SR + 1, .28), r.normal(0, 1, int((n / SR + 1) / .28) + 2)[: len(np.arange(0, n / SR + 1, .28))])
    c = cents * (k * .7 + .45 * np.sin(2 * np.pi * hz_ * 5 * t + 2 * np.sin(t))); p = np.cumsum(2 ** (c / 1200)); p = (p - p[0]) * (n - 1) / (p[-1] - p[0]); return np.stack([np.interp(p, np.arange(n), x[:, q]) for q in (0, 1)], 1)


STEP = [(.04, .36), (.93, 1.3), (2.33, 2.75), (3.26, 3.7), (4.7, 5.05)]    # 運動靴の 5 歩（同じ録音の別の一歩）


def foot(m, bus, t, i=0, gain=0, **k): hit(m, bus, "step_sneaker", t, gain, cut=STEP[i % 5], fade=(.001, .12), **k)


def off(ns, *w):                                           # 決まった時間帯 (始, 終) にかかる音を抜く（間を作る）
    return [(t, p, min(d, min([a - t - .02 for a, z in w if t < a] + [9])), v) for t, p, d, v in ns if not any(a - .02 <= t < z for a, z in w)]


# ---------------------------------------------------------------- A へたうまの三人組
def A(m):
    b, B = m.b, m.beat; s0, s1, s2, s3, s4, s5, N = bars(m); zoom = m.ev("zoom"); cone = m.ev("cone"); name = m.ev("name"); last = m.ev("last")
    m.bus("cl", "music", level=-19.5, fx=[pb.HighpassFilter(160), pb.PeakFilter(1500, 1.5, .8), pb.HighShelfFilter(5000, -3)], send={"room": -9, "studio": -18}, pan=-.12, duck=-6)
    m.bus("uke", "music", level=-20.5, fx=[pb.HighpassFilter(210), pb.PeakFilter(700, 2, .8)], send={"room": -10}, pan=.32, duck=-5); m.bus("tuba", "music", level=-18.5, fx=[pb.LowpassFilter(3800)], send={"room": -12}, pan=.05, duck=-3)
    m.bus("perc", "music", level=-28, fx=[pb.HighpassFilter(200)], send={"room": -10}, pan=-.3, duck=-3)
    m.bus("wood", "sfx", level=-25, fx=[pb.LowShelfFilter(260, 3)], send={"room": -9, "studio": -20}, duck=-1); m.bus("pen", "sfx", level=-32, fx=[pb.HighpassFilter(150), pb.HighShelfFilter(6500, -2)], send={"room": -15}); m.bus("foot", "sfx", level=-26, fx=[pb.HighpassFilter(80), pb.LowpassFilter(4500)], send={"room": -11})
    cl, uk, tb, pc = [], [], [], []; STR = lambda a, z, prog, vel=74: [(m.b(q + o) + j * .011 * (1 if o == .5 else -1) + (.033 if o != .5 else 0), u, B * .3, vel - 5 * j - (14 if o == .75 else 0)) for q in np.arange(a, z) for o in (.5, .75) if o == .5 or int(q - a) % 2 for j, u in enumerate(prog[int(q - a) // 2 % len(prog)])]
    F_, Bb, C7, Dm = ["A4", "C5", "F5", "A5"], ["Bb4", "D5", "F5", "A5"], ["Bb4", "C5", "E5", "G5"], ["A4", "D5", "F5", "A5"]
    # いばって歩く：鼻歌の行進。足音は映像の一歩ずつ
    PR = [F_, C7, C7, F_]; BL = ["F2/1 C2/1 C2/1 G2/1", "C2/1 G2/1 F2/1 C2/1"]; TH = ["C5!/.5 D5/.25 C5/.25 A4/.5 F5/.5 E5!/.75 F5~/.25 D5/.5 C5/.5", "Bb4/.5 C5/.25 D5/.25 E5!/.5 G5/.5 F5!/1 C5/.5 -/.5"]; cl += lay(m, s0, s1, TH, 90, .84); uk += STR(s0, s1, PR); tb += lay(m, s0, s1, BL, 92, .5)
    st = m.evs("step"); [foot(m, "foot", t, i, -1.5 + .9 * i, pan=.35 - .14 * i, rate=[1, .93, 1.05, .9, 1.02][i % 5]) for i, t in enumerate(st)]; m.foley("pen", "underline", max(0, st[0] - .02), -8, .2, 1.1)
    # 並んだ：全部がぶつっと止まる。木の一打だけ。間。寄りで低い「ぷ」、点々は鉛筆で三つ
    hit(m, "wood", "r04_wood5", b(s1), 0, rate=.82); hit(m, "wood", "knock", b(s1), -4, rate=.8, pan=.1); foot(m, "foot", b(s1), 2, -4, rate=.8)
    m.foley("pen", "r04_cricket", (b(s1) + zoom) / 2 + B * .28, -5, .6, 1.0, fade=(.02, .1)); hit(m, "wood", "r04_wood2", zoom, -1, rate=.9, pan=-.1); tb += [(zoom, "F1", B * .4, 96)]; [m.foley("pen", ["pencil_short6", "pencil_short3", "pencil_short5"][i], zoom + B * (.45 + .4 * i), -2, .3 + .12 * i, 1.2, cut=(0, .13), fade=(.002, .05)) for i in range(3)]
    # 聞いてみた：語尾の上がる問い → 「さあ」は二つの下がる音。人ごとに楽器が替わり、前へ行くほど低い
    ask = m.ev("ask"); hit(m, "pen", "pencil_short3", ask, -5, pan=.4, cut=(.02, .5), fade=(.003, .1)); cl += [(ask + B * q, u, B * d, v) for q, u, d, v in ((.02, "A4", .3, 74), (.35, "A4", .3, 70), (.7, "C5", .3, 78), (1.05, "E5", .75, 90))]
    SA = [("bassoon", "A3", "F3"), ("clarinet", "G4", "E4"), ("nylon", "F4", "D4"), ("bassoon", "E3", "C3"), ("recorder", "D5", "Bb4"), ("clarinet", "C4", "A3"), ("tuba", "Bb1", "F1")]; m.bus("saa", "music", level=-21.5, fx=[pb.HighpassFilter(60)], send={"room": -9}, duck=-4)
    for i, t in enumerate(m.evs("saa")):
        p, u, w = SA[i % 7]; m.play("saa", PRG[p], [(t, u, .1, 94), (t + .125, w, .2 + .05 * (i % 2), 80)], human=.012, seed=i + 3); m.hits.append((t, "saa")); hit(m, "pen", ["pencil_short1", "pencil_short4", "pencil_short2", "pencil_short5"][i % 4], t, [-6, -8, -3, -6][i % 4], pan=.3 - .13 * i, rate=1.05 + .04 * i, cut=[(.03, .27), (.28, .5), (0, .24), (.02, .26)][i % 4], fade=(.003, .08))
    pa, pz = m.ev("pan"); a = int(math.ceil(pa / B - .01)); CR = lay(m, a, s4, ["F2/.5 -/.5 E2/.5 -/.5 Eb2/.5 -/.5 D2/.5 -/.5", "Db2/.5 -/.5 C2/.5 -/.5 B1/.5 -/.5 C2/.5 -/.5"], 84, .55); tb += off(CR, (b(s4) - B * .8, 99)); uk += off(STR(a, s4, [["A4", "C5", "Eb5"], ["Ab4", "B4", "D5"]], 62), (b(s4) - B * .8, 99)); pc += [(b(k + .5), KIT["lblock"] if k % 2 else KIT["hblock"], 66) for k in range(a, s4 - 1)]; m.foley("foot", "whoosh_air", pa - .06, -11, -.3, .7)
    # 先頭：止まる。こつん。それだけ。間を置いて、情けない「じゃーん」
    hit(m, "wood", "r04_plastic2", cone, -1, rate=.9); hit(m, "wood", "r04_wood6", cone, -5, rate=1.15, pan=.1); a_, z_ = m.ev("arrow"); m.foley("pen", "pencil_mid4", a_, 1, .1, 1.05, dur=max(.2, z_ - a_ + .08), fade=(.01, .05)); hit(m, "pen", "pencil_mid1", name, -1, pan=-.3, cut=(.05, .7))
    nb = math.ceil((name + .02) / B * 2) / 2 + (1 if s5 - name / B > 3 else 0); cl += [(b(nb), "C5", B * .22, 86), (b(nb + .25), "C5", B * .2, 74), (b(nb + .5), "F5", B * 1.1, 98)]; tb += [(b(nb), "C2", B * .3, 88), (b(nb + .5), "F1", B * .9, 100)]; uk += [(b(nb + .5) + j * .022, u, B, 84 - 4 * j) for j, u in enumerate(F_)]; m.foley("pen", "r04_cricket", min(b(nb + 1.9), b(s5) - .55), -9, -.6, .94, fade=(.02, .1))
    # もう少し待つ：同じ鼻歌が、力の抜けた速さで戻る。最後は「ぽん、ぽん」
    hit(m, "wood", "r04_wood3", b(s5), -3, rate=.8, pan=-.1); foot(m, "foot", b(s5), 3, -6, rate=.75); tb += lay(m, s5, N - 1, BL, 84, .45); uk += STR(s5, N - 1, PR, 66); cl += lay(m, s5, N - 1, ["-/.5 C5/.5 D5~/.25 C5/.25 A4/.5 G4!/.75 A4~/.25 Bb4/.5 G4/.5", "E4/.75 G4~/.25 Bb4/.5 G4/.5 A4/1 G4/.5 E4/.5"], 80, .95)
    hit(m, "pen", "pencil_short6", m.ev("bubble"), -1, pan=.2, cut=(0, .45), fade=(.002, .1)); tb += [(b(N - 1), "F1", B * .35, 104)]; uk += [(b(N - 1) + j * .012, u, B * .5, 88 - 4 * j) for j, u in enumerate(F_)]; cl += [(b(N - 1), "F4", B * .2, 84)]; hit(m, "wood", "r04_wood5", b(N - 1) + B * .5, -4, rate=.95, pan=.1)
    s = m.B["cl"]["x"]; m.play("cl", PRG["clarinet"], cl, human=.02, seed=5); m.B["cl"]["x"] = wob(s, 16); m.play("cl", PRG["marimba"], [(t + .01, midi(p), d, v - 6) for t, p, d, v in cl], human=.012); m.play("cl", PRG["recorder"], [(t + .03, midi(p) + 12, d * .8, v - 26) for t, p, d, v in cl if t < b(s1) or t > b(s5)], gain=-10, human=.03, seed=8)
    m.play("uke", PRG["nylon"], uk, human=.007); m.play("uke", PRG["banjo"], uk, gain=-14, human=.007); m.play("tuba", PRG["tuba"], tb, human=.012); m.play("tuba", PRG["upright"], tb, gain=-4, human=.012); m.play("tuba", PRG["bassoon"], [(t, midi(p) + 12, d, v) for t, p, d, v in tb], gain=-8, human=.012); m.kit("perc", pc + [(b(k + o), KIT["shaker"], w) for k in list(range(s0, s1)) + list(range(s5, N - 1)) for o, w in ((0, 50), (.25, 26), (.5, 62), (.75, 30))] + [(b(k + .5), KIT["stick"], 60) for k in list(range(s0, s1)) + list(range(s5, N - 1))], kit=0)
    m.master = dict(target=-14.5, voice_space=("booth", -20))


# ---------------------------------------------------------------- B 無駄に熱血（大オーケストラ）
CELLO = [(36, "vcs_C2a", "vcs_C2b"), (40, "vcs_E2a", "vcs_E2b"), (42.95, "vcs_G2a", "vcs_G2b"), (49.93, "vcs_D3a", "vcs_D3c"), (53, "vcs_F3a", "vcs_F3a"), (57, "vcs_A3a", "vcs_A3b"), (60.1, "vcs_C4a", "vcs_C4a")]; TIMP = [(41.5, "timp_F2", "timp_F2b"), (46.7, "timp_Bb2", "timp_Bb2b"), (49.6, "timp_Cs3", "timp_Cs3"), (52.6, "timp_E3", "timp_E3")]   # 実際に鳴っている高さ（半音の小数）
_rs = {}


def real(m, bus, S, notes, gain=0, rel=.1):                 # 本物の弦・ティンパニの録音（CC0）を近い高さから移して弾く。GM 音源の作り物っぽさを隠す
    for i, (t, p, d, v) in enumerate(notes):
        p = midi(p); r = min(S, key=lambda q: abs(q[0] - p)); k = (r[1 + i % 2], p - r[0])
        if k not in _rs: x = load_foley(k[0]); x = signal.resample(x, int(len(x) / 2 ** (k[1] / 12))); e = np.maximum.accumulate(np.abs(x).max(1)); _rs[k] = x[max(0, int(np.argmax(e > e[-1] * .4)) - int(.012 * SR)):]
        x = _rs[k]; n = min(len(x), int((d + rel) * SR)); f = int(min(rel, .5 * n / SR) * SR); y = x[:n].copy(); y[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5; m.put(bus, y, t - .010, gain + 28 * math.log10(max(v, 20) / 110))


def B(m):
    b, B = m.b, m.beat; s0, s1, s2, s3, s4, s5, N = bars(m); zoom = m.ev("zoom"); cone = m.ev("cone"); name = m.ev("name"); gap = B * .5
    m.bus("low", "music", level=-20, fx=[pb.HighpassFilter(38), pb.PeakFilter(300, -2, 1)], send={"hall": -13}, duck=-4); m.bus("str", "music", level=-18.5, fx=[pb.HighpassFilter(150), pb.HighShelfFilter(7000, 2)], send={"hall": -10}, width=1.25, duck=-7)
    m.bus("brass", "music", level=-20.5, fx=[pb.HighpassFilter(100), pb.PeakFilter(1200, -1.5, .8)], send={"hall": -7}, width=1.2, duck=-7); m.bus("choir", "music", level=-26, fx=[pb.HighpassFilter(180)], send={"church": -9}, width=1.4, duck=-7)
    m.bus("taiko", "music", level=-19, fx=[pb.HighpassFilter(34), pb.Compressor(-16, 3, 15, 120)], send={"hall": -10}, duck=-2.5); m.bus("snr", "music", level=-26, fx=[pb.HighpassFilter(160)], send={"hall": -9}, pan=.15, duck=-4); m.bus("cym", "music", level=-26, fx=[pb.HighpassFilter(200)], send={"hall": -12}, duck=-4); m.bus("solo", "music", level=-24, fx=[pb.HighpassFilter(180)], send={"hall": -6}, pan=-.1, duck=-6)
    m.bus("sfx", "sfx", level=-26, fx=[pb.HighpassFilter(40)], send={"hall": -13, "room": -16}); m.bus("puny", "sfx", level=-27, fx=[pb.HighpassFilter(150)], send={"booth": -8}, duck=0); m.bus("crowd", "sfx", level=-31, fx=[pb.HighpassFilter(180), pb.HighShelfFilter(6000, -2)], send={"hall": -12}, duck=-6); m.bus("wind", "amb", level=-38, fx=[pb.HighpassFilter(200)])
    lo, vn, br, ch, tk, sn, cy = [], [], [], [], [], [], []
    def tutti(t, root, up, L, v=118, chor=True, cyl=True, big=1):
        r = midi(root); lo.extend([(t, r, L, v), (t, r - 12 if r > 34 else r, L, v)]); vn.extend([(t, midi(u) + 12, L, v - 8) for u in up] + [(t, midi(up[-1]) + 24, L, v - 16)]); br.extend([(t, u, L * .95, v) for u in up] + [(t, r + 12, L, v)]); chor and ch.extend([(t, midi(u) + (12 if midi(u) < 60 else 0), L * 1.15, v - 10) for u in up]); tk.extend([(t, 36, 1, min(127, v + 8)), (t + .012, 43, 1, v - 8)]); real(m, "taiko", TIMP, [(t, r if r > 38 else r + 12, min(1.2, L * .9), v)], 2, .22); cyl and cy.append((t, v))
    def ost(a, z, prog, v0=70, v1=92):                     # 低弦の 16 分。拍の頭と裏に重み
        for i in range(int(round((z - a) * 4))):
            t = b(a + i / 4); r, f5 = prog[int(i // 8) % len(prog)]; w = v0 + (v1 - v0) * i / max(1, (z - a) * 4); u = [r, r, f5, r, midi(r) + 12, r, f5, r][i % 8]; k = [14, -14, 0, -10, 8, -14, 2, -8][i % 8]; lo.append((t, u, B * .17, w + k)); vn.append((t, midi(u) + 24, B * .16, w + k - 8))
    # 英雄の歩み：一歩ごとに地面が鳴る
    TH = ["D4!/.75 E4/.25 F4/.5 A4/.5 D5!/1 C5/.5 A4/.5", "Bb4!/.75 A4/.25 G4/.5 Bb4/.5 A4!/1 E4/.5 A4/.5"]; mel = lay(m, s0, s1, TH, 104, .95); br += mel; vn += [(t, p + 12, d, v - 8) for t, p, d, v in mel]; ost(s0, s1, [("D2", "A2"), ("D2", "A2"), ("Bb1", "F2"), ("A1", "E2")], 78, 92); ch += [(b(s0 + 2 * k), u, B * 2, 80) for k in range(math.ceil((s1 - s0) / 2)) for u in (("D4", "F4", "A4"), ("D4", "F4", "A4"), ("Bb3", "D4", "F4"), ("A3", "C#4", "E4"))[k % 4] if s0 + 2 * k < s1]
    ch = [(t, p, min(d, b(s1) - t), v) for t, p, d, v in ch]
    for i, t in enumerate(m.evs("step")): hit(m, "sfx", f"r04_stomp{i % 5 + 1}", t, 3 if i % 2 == 0 else 1.5, pan=.4 - .18 * i, rate=[1, .93, 1.04, .9, 1][i % 5]); tk.append((t, 38 - 2 * (i % 2), .8, 104))
    cy.append((b(s0), 88)); sn += [(b(s1 - 1 + i / 4), 38, 60 + 14 * i) for i in range(4)]
    # 並んだ。：音楽が途中で落ちる。三角ひとつ、こおろぎ、風
    hit(m, "puny", "p04_ding", b(s1), -2, rate=1.7, cut=(0, .9), fade=(.001, .7)); foot(m, "puny", b(s1), 2, -4, rate=1.2); m.foley("wind", "wind_soft", b(s1), 0, 0, 1.0, cut=(1, 1 + max(.5, zoom - b(s1))), fade=(.1, .15)); m.foley("puny", "r04_cricket", (b(s1) + zoom) / 2, -4, .5, fade=(.02, .08))
    # 無表情への寄り：意味もなく世界が割れる一撃 → 余韻だけ
    tutti(zoom, "D2", ["Ab3", "D4", "F4", "B4"], B * .7, 124); hit(m, "sfx", "r04_gong", zoom, -4, cut=(0, 5), rate=.9, fade=(.002, 2)); hit(m, "sfx", "boom_far", zoom, -2, cut=(.38, 1.75), fade=(.002, .8)); m.foley("sfx", "r04_thunder", zoom + .05, -10, -.3, 1, cut=(0, 3), fade=(.05, 1.6))
    # 「なんの列？」：弦がざわめき、「さあ」のたびに半音ずつ上がる一撃
    ask = m.ev("ask"); saa = m.evs("saa"); m.play("str", PRG["trem"], [(b(s3), u, saa[0] - b(s3) - .06, 84) for u in ("D4", "Eb4", "A4")], cc=[(0, 11, 60), (b(s3), 11, 50), (saa[0], 11, 120), (saa[0] + .1, 11, 100)]); m.play("solo", PRG["horn"], [(ask + B * q, u, B * d, 92) for q, u, d in ((0, "A3", .4), (.5, "Bb3", .4), (1, "D4", .4), (1.5, "Eb4", 1.1))]); m.play("solo", PRG["oboe"], [(ask + B * q, u, B * d, 88) for q, u, d in ((0, "A4", .4), (.5, "Bb4", .4), (1, "D5", .4), (1.5, "Eb5", 1.1))]); hit(m, "sfx", "whoosh_low", ask, -8)
    q = b(s3)
    while q < saa[0] - .05: tk += [(q, 34, .6, 78), (q + B * .25, 34, .5, 58)]; q += B
    for i, t in enumerate(saa):
        s = i; tutti(t, midi("D2") + s, [midi(u) + s for u in ("Ab3", "D4", "F4", "B4")], .13, 92 + 4 * i, i % 2 == 0 or i > 4, i in (0, 6)); hit(m, "sfx", ["whoosh_quick", "whoosh_short", "whoosh_mid"][i % 3], t, -9, pan=.5 - .16 * i, rate=1 + .04 * i)
    pa, pz = m.ev("pan"); a = max(math.ceil(saa[-1] / B * 4) / 4, s3); z = s4 - .5; ost(a, z, [("G#2", "D3"), ("A2", "E3")], 88, 116); n = int((z - a) * 4); br += [(b(a) + i * B / 2, midi("A3") + [0, 1, 4, 5, 7, 8, 10, 12, 13, 16, 17, 19][min(i, 11)], B * .42, 88 + 3 * i) for i in range(int((z - a) * 2))]; r0 = min(s4 - 2, a + 1); sn += [(b(r0) + i * B / 8, 38, 38 + 74 * i / max(1, (z - r0) * 8)) for i in range(int((z - r0) * 8))]; tk += [(b(r0) + i * B / 4, 36 + i % 2 * 5, .5, 70 + 6 * i) for i in range(int((z - r0) * 4))]
    x = load_foley("r04_swell"); d = min(4.6, b(z) - pa); m.foley("cym", "r04_swell", b(z) - d, 0, 0, 1.0, cut=(4.7 - d, 4.7), fade=(.2, .03)); m.hits.append((pa, "ostinato")) if abs(pa - b(round(pa / B * 4) / 4)) < .07 else hit(m, "sfx", "whoosh_low", pa, -8, pan=-.4)
    # 先頭：静まり返って、こつん。→ 名前が出た瞬間、大歓声と凱旋の和音（ニ長調）
    hit(m, "puny", "r04_plastic2", cone, 5, rate=1.1); hit(m, "puny", "p04_ding", cone + .02, -9, rate=2.0, cut=(0, .3), fade=(.001, .2)); m.foley("sfx", "whoosh_blade", m.ev("arrow")[0], -13, .3, 1.2, cut=(.42, .8)); m.hits.append((m.ev("arrow")[0], "whoosh"))
    e = max(math.ceil(name / B * 2 - .1) / 2, s4 + .5); L = s5 - e; tutti(name, "D2", ["D4", "F#4", "A4", "D5"], B * min(1.2, max(.4, L * .45)), 120); hit(m, "sfx", "r04_crash", name, -6, fade=(.002, 2), cut=(0, 3.5)); m.foley("crowd", "r04_cheer", name - .03, 0, 0, 1.0, cut=(.3, .3 + (b(s5) - name) + .1), fade=(.05, .12)); m.hits.append((name, "tutti"))
    fan = lay(m, math.ceil(name / B + .9), s5, ["A4/.25 A4/.25 D5!/.5 F#5/.5 E5/.25 D5/.25", "G5!/.5 F#5/.25 E5/.25 A5!/.75 -/.25"], 106, .8); br += fan; vn += [(t, p + 12, d, v - 6) for t, p, d, v in fan]; ost(math.ceil(name / B + .9), s5, [("D2", "A2"), ("G2", "D3")], 84, 96); sn += [(b(k + o), 38, v) for k in range(math.ceil(name / B + .9), s5) for o, v in ((0, 84), (.5, 60), (.75, 74))]
    # もう少し待つ：風の中の独奏 → 決意だけは壮大に終わる
    m.foley("wind", "wind_soft", b(s5), 2, 0, .9, cut=(3, 3 + (N - s5) * B * .5), fade=(.08, .4)); foot(m, "puny", b(s5), 3, 0, rate=.9); bub = m.ev("bubble"); z = N - 2; sol = lay(m, s5, z, ["A4/.5 D5!/1 C5/.25 A4/.25", "Bb4/.75 A4/.25 G4/.5 A4/.5"], 84, 1.0); m.play("solo", PRG["violin"], sol, cc=[(b(s5), 1, 50)], human=.015); m.play("solo", PRG["cello"], [(b(s5), "D3", (z - s5) * B * .95, 62), (b(s5), "A3", (z - s5) * B * .95, 52)], gain=-3); hit(m, "sfx", "whoosh_air", bub, -9)
    A_ = lay(m, z, N - 1, ["A3+E4+A4/.25 A3+E4+A4/.25 C#4+G4+C#5!/.25 E4+A4+E5!/.25"], 104, .8); br += A_; vn += [(t, p + 12, d, v) for t, p, d, v in A_]; tk += [(b(z + i / 4), 36 + 3 * (i % 2), .5, 96 + 6 * i) for i in range(4)]; sn += [(b(z + i / 8), 38, 60 + 7 * i) for i in range(8)]; lo += [(b(z), "A1", B * .9, 112), (b(z), "A2", B * .9, 104)]; tutti(b(N - 1), "D2", ["D4", "F#4", "A4", "D5"], B * .42, 124); hit(m, "sfx", "r04_crash", b(N - 1), -7, cut=(0, 1.2), fade=(.002, .8)); hit(m, "sfx", "r04_stomp2", b(N - 1), -3)
    m.play("low", PRG["cello"], lo, human=.007, gain=-8); real(m, "low", CELLO, [(t, p, d, v) for t, p, d, v in lo if midi(p) > 35], 5); m.play("low", PRG["contrabass"], [(t, p, d, v) for t, p, d, v in lo if midi(p) < 50], gain=-1, human=.004); m.play("str", PRG["strings"], vn, human=.012); m.play("str", PRG["violin"], [n for n in vn if midi(n[1]) > 69], gain=-9, human=.008); m.play("brass", PRG["brass"], br, human=.008, gain=-6); m.play("brass", PRG["horn"], [(t, p, d, v) for t, p, d, v in br if midi(p) < 74], gain=-1, human=.014); m.play("brass", PRG["trombone"], [(t, midi(p) - 12, d, v - 8) for t, p, d, v in br if midi(p) > 57], gain=-5, human=.006)
    m.play("choir", PRG["choir"], ch, human=.01); m.play("taiko", PRG["taiko"], tk, human=.004); m.kit("snr", sn, kit=48); m.kit("cym", [(t, KIT["crash"], v - 20) for t, v in cy], kit=48)
    dip = [q for t in m.evs("step") if t > .06 for q in ((t - .05, 0), (t - .01, -2.5), (t + .07, -2.5), (t + .16, 0))]
    for k in ("low", "str", "brass", "choir", "taiko", "cym", "sfx"): m.ride(k, [(0, 0)] + (dip if k in ("low", "str", "brass", "choir") else []) + [(b(N - 1) + B * .42, 0), (m.D, -20)])                      # 最後の一打は響きだけ残して消える
    m.master = dict(target=-14, voice_space=("studio", -20))


# ---------------------------------------------------------------- C 昔話（寄席囃子の小編成）
def ks(f, d, v, seed):                                     # 撥で弾いた弦（自作）：細い弦の減衰＋さわり（倍音の唸り）＋胴の皮
    r = np.random.default_rng(seed); N = SR / f - 1; L = int(N); fr = N - L; n = int(d * SR); ex = signal.lfilter([.6], [1, -.4], r.standard_normal(L)); ex -= np.roll(ex, int(L * .12)) * .9; a = np.zeros(L + 4); a[0] = 1; q = .992
    for i, h in enumerate((.18 * (1 - fr), .18 * fr + .64 * (1 - fr), .64 * fr + .18 * (1 - fr), .18 * fr)): a[L + i] -= q * h
    x = np.zeros(n); x[:min(L, n)] = ex[:n]; y = signal.lfilter([1], a, x); y /= np.abs(y).max() + 1e-9; t = np.arange(n) / SR; bz = signal.sosfilt(signal.butter(2, [1800, 6500], "bandpass", fs=SR, output="sos"), np.tanh(y * 6) * .25 * np.exp(-t / .25)); bd = signal.sosfilt(signal.butter(2, [260, 1100], "bandpass", fs=SR, output="sos"), y)
    return (y * .5 + bd * .6 + bz * .8 + np.sin(2 * np.pi * 240 * t) * np.exp(-t / .014) * .5 + r.standard_normal(n) * np.exp(-t / .004) * .2) * np.exp(-t / .35) * v / 127 * np.minimum(1, (d - t) / .03)


def bachi(m, bus, notes):                                  # 三味線：音源（音程と胴）に、自作の撥とさわりを重ねる
    m.play(bus, PRG["shamisen"], notes, human=.004); m.play(bus, PRG["banjo"], notes, human=.004, gain=-13)
    for i, (t, p, d, v) in enumerate(notes): m.put(bus, ks(hz(p), max(.12, min(d * 1.4, .7)), v, i), t, -11)


def C(m):
    b, B = m.b, m.beat; s0, s1, s2, s3, s4, s5, N = bars(m); zoom = m.ev("zoom"); cone = m.ev("cone"); name = m.ev("name")
    m.bus("sha", "music", level=-17.5, fx=[pb.HighpassFilter(120), pb.PeakFilter(2800, -1.5, .9), pb.HighShelfFilter(4500, -3)], send={"studio": -11, "hall": -20}, pan=-.22, duck=-6); m.bus("fue", "music", level=-22, fx=[pb.HighpassFilter(260), pb.HighShelfFilter(6500, -2)], send={"hall": -8, "studio": -14}, pan=.2, duck=-7); m.bus("koto", "music", level=-25, fx=[pb.HighpassFilter(100)], send={"hall": -9}, pan=.42, duck=-6)
    m.bus("tai", "music", level=-22, fx=[pb.HighpassFilter(40)], send={"studio": -11, "hall": -18}, duck=-3); m.bus("mok", "music", level=-24.5, fx=[pb.LowpassFilter(5000)], send={"studio": -9}, pan=.12, duck=-3); m.bus("bass", "music", level=-22, fx=[pb.LowpassFilter(1400)], send={"studio": -14}, duck=-3)
    m.bus("ki", "sfx", level=-21, fx=[pb.HighpassFilter(250)], send={"studio": -8, "hall": -15}, duck=-1); m.bus("tsu", "sfx", level=-22.5, fx=[pb.HighpassFilter(90)], send={"studio": -9, "hall": -16}, duck=-1.5); m.bus("geta", "sfx", level=-26, fx=[pb.HighpassFilter(140)], send={"studio": -11}); m.bus("ppr", "sfx", level=-30, fx=[pb.HighpassFilter(130)], send={"studio": -12}); m.bus("kyaku", "sfx", level=-39, fx=[pb.HighpassFilter(150), pb.LowpassFilter(5500)], send={"hall": -10}, duck=-8)
    def ki(t, g=0, p=0, r=1.0): hit(m, "ki", "r04_clave", t, g - 2, pan=p, rate=.62 * r, fade=(.0005, .1)); hit(m, "ki", "r04_wood2", t, g, pan=p, rate=1.35 * r, cut=(0, .3), fade=(.0005, .15))                      # 拍子木
    def pon(t, g=0, p=0, hi=False):                        # 鼓：打った後に音程が上がる「ぽん」。高いのは「た」
        x = load_foley("r04_ghe")[: int(.9 * SR)].mean(1); n = len(x); u = np.arange(n) / SR; rate = (3.1 if hi else 2.0) * (1 + .20 * (1 - np.exp(-u / .07))); q = np.cumsum(rate); q = q[q < n - 1]; y = np.interp(q, np.arange(n), x); y *= np.exp(-np.arange(len(y)) / SR / (.08 if hi else .2)); m.put("tsu", y, t, g, p, hit="tsuzumi"); hit(m, "tsu", "r04_na", t, g - 9, pan=p, rate=1.5 if hi else .9, cut=(0, .4), fade=(.001, .3))
    sh, fu, kt, tk, mk, bs = [], [], [], [], [], []
    RIFF = ["D4!/.5 A3/.25 D4/.25 F4!/.5 G4/.25 F4/.25 D4/.5 C4/.25 D4/.25 A3!/.5 -/.5", "G4!/.5 D4/.25 G4/.25 A4!/.5 C5/.25 A4/.25 G4/.5 F4/.25 G4/.25 D4!/.5 -/.5"]
    # 流されない男のお通り：三味線と下駄
    sh += lay(m, s0, s1, RIFF, 92, .9, swing=.05); bs += lay(m, s0, s1, ["D2/1 A2/1", "G2/1 D2/1"], 76, .6); tk += [(b(k), 45, .5, 82 if k % 2 == 0 else 60) for k in range(s0, s1)] + [(b(k + .5), 52, .3, 54) for k in range(s0, s1)]
    for i, t in enumerate(m.evs("step")): hit(m, "geta", ["r04_wood1", "r04_wood4"][i % 2], t, 0, pan=.35 - .15 * i, rate=[1.0, .78, 1.05, .8, .97][i % 5]); m.foley("geta", "r04_wood6", t + .085, -9, .35 - .15 * i, [1.5, 1.25][i % 2])
    # ちょん。間。ぽん。
    ki(b(s1), 1); m.foley("kyaku", "r04_chuckle1", b(s1) + B * .5, 2, .2, .95, fade=(.15, .3)); pon(zoom, 1); sh += [(zoom, "D3", .5, 96)]
    # 聞いてみた：尺八が首をかしげ、「さあ」は木魚と三味線が一段ずつ下りる
    ask = m.ev("ask"); fu += [(ask + B * q, u, B * d, v) for q, u, d, v in ((0, "A4", .45, 78), (.5, "C5", .4, 82), (1.0, "D5", .25, 84), (1.25, "F5", .85, 94))]; m.foley("ppr", "breath_rise", ask - .02, -9, .2, 1.4, cut=(0, .4), fade=(.05, .2)); hit(m, "ppr", "a05_flip2", ask, -5, rate=1.15, cut=(0, .5))
    for i, t in enumerate(m.evs("saa")): u, w = ["D5", "C5", "A4", "G4", "F4", "D4", "C4", "A3"][i % 7:i % 7 + 2]; sh += [(t, u, .3, 96), (t + .11, w, .25, 74)]; mk += [(t, 60 - 2 * i, .2, 104)]; m.hits.append((t, "mokugyo")); i % 3 == 0 and pon(t, -5, .4 - .15 * i, True); kt += [(t + .01, midi(u) + 12, .5, 60)]
    pa, pz = m.ev("pan"); a = max(math.ceil(m.evs("saa")[-1] / B * 2 + .3) / 2, s3 + 1); z = b(s4) - B * .5; q, st, k = b(a), B * .5, 0
    while q < z - .03: sh.append((q, ["D4", "D4", "F4", "D4"][k % 4], .1, 70 + 3 * min(k, 14))); tk.append((q, 47 if k % 2 else 43, .3, 54 + 4 * min(k, 14))); q += max(.055, st); st *= .87; k += 1          # だんだん細かくなる連打
    tk += [(b(q) + (B * .5 if o else 0), 45 if not o else 52, .3, 58 + 14 * (not o)) for q in range(int(ask / B), int(a)) for o in (0, 1)]; bs += [(b(q), ["D2", "A2"][(q - s3) % 2], B * .6, 66) for q in range(s3, int(a))]; m.foley("ppr", "a05_flip3", pa, -3, -.3, .9, dur=max(.4, pz - pa), fade=(.02, .1))
    # 先頭：しん。木魚のあとは「ちーん」。めくりに名前
    hit(m, "tsu", "bowl_bell", cone, 9, rate=1.5, cut=(0, 3.4), fade=(.002, 1.8)); hit(m, "geta", "r04_plastic2", cone, 0, rate=.95); m.foley("ppr", "a05_flip4", m.ev("arrow")[0], -5, .2, 1.1, cut=(0, .32), fade=(.004, .06)); hit(m, "ppr", "a05_flip1", name, 1, rate=1.05, cut=(.03, .6), pan=-.2, fade=(.002, .12)); t = max(name + .12, b(math.ceil(name / B * 2 + .6) / 2)); pon(t, -4, -.3, True); pon(t + B * .5, 1, .1)
    g = t + B * .5; sh += [(g + j * .018, u, 1.0, 96) for j, u in enumerate(("D3", "A3", "D4"))]; kt += [(g + B * .6 + j * .055, u, .9, 78 - 2 * j) for j, u in enumerate(("D6", "C6", "A5", "G5", "F5", "D5", "C5", "A4", "G4", "D4")) if g + B * .6 + j * .055 < b(s5) - .05]
    # もう少し、待つ：尺八のひとふし。拍子木がだんだん詰まって、ちょん
    e = N - 2 if N - s5 >= 3 else N - 1; fu += lay(m, s5, e, ["D5!/1 C5/.25 A4/.25 G4/.5", "A4/.75 C5/.25 D5/1"], 84, 1.0, end="A4/.5 G4/.5"); sh += lay(m, s5, e, ["D3+A3/1 D4/.5 A3/.5", "G3/1 A3/.5 C4/.5"], 80, .9); bs += lay(m, s5, e, ["D2/2", "G2/2"], 70, .8); mk += [(b(k + o), 50 if o else 55, .2, 74) for k in range(s5, e) for o in (0, .5)]; ki(b(s5), -5, -.2); pon(m.ev("bubble"), -4, .3)
    q, st = b(e), B * .5
    while q < b(N - 1) - .06: ki(q, -9 + 5 * (q - b(e)) / B, .05 * ((-1) ** len(m.hits)), 1.0); q += st; st = max(.065, st * .74)
    T = b(N - 1); ki(T, 2); pon(T, -1); sh += [(T + j * .014, u, B * .8, 100) for j, u in enumerate(("D3", "A3", "D4"))]; tk += [(T, 43, .6, 104)]; bs += [(T, "D2", .5, 88)]
    bachi(m, "sha", sh); x0 = m.B["fue"]["x"]; m.play("fue", PRG["shaku"], fu, human=.015); m.play("fue", PRG["flute"], fu, gain=-7, human=.015); m.B["fue"]["x"] = wob(x0, 11, 1.0, seed=4); m.play("koto", PRG["koto"], kt, human=.005); m.play("tai", PRG["taiko"], tk, human=.006); m.play("mok", PRG["woodblock"], mk, human=.004); m.play("bass", PRG["upright"], bs)
    for k in ("sha", "tsu", "tai", "ki"): m.ride(k, [(0, 0), (T + B * .4, 0), (m.D, -18)])
    m.master = dict(target=-14.5, voice_space=("studio", -20))
