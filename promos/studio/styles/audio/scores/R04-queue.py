"""R04 素朴な落書きの行列。「流されない」と歩く → 切り替わったら並んでいる → 聞くと「さあ」が前へ伝わる → 先頭はカラーコーン → もう少し待つ。笑いは間で作る。
A 無表情の棒読み＝へたうまのクラリネット、チューバ、ウクレレ風ギター。足音と木の一打。オチの前は無音
B 無駄に熱血＝弦の合奏・ホルン・ティンパニ（本物の録音を重ねる）を、くだらない場面に当てる。「並んだ。」とコーンだけ、しょぼい。先頭の名前の後は、太鼓を止めて弦だけで感動してみせる
C 昔話のおばあさん＝箏が主役で三味線は陰。木魚・鼓・拍子木は数回だけ。人の手の揺れを付ける
鉛筆や紙の擦れ・風切り音は使わない（2026-12-25、聞き比べの講評）。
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


def hum(ns, seed=1, late=.006, jit=.009, vj=7, B=.5):       # 人の手：同時の音は一緒にずれ、フレーズがゆっくり前後し、強弱がそろわない
    r = np.random.default_rng(seed); o = []; last = -9; d = 0; g = 0
    for t, p, L, v in sorted(ns, key=lambda q: q[0]):
        if t - last > .02: d = late + r.normal(0, jit) + .007 * math.sin(2 * np.pi * t / (B * 7)); g = r.normal(0, vj); last = t
        o.append((max(0, t + d), p, L * r.uniform(.9, 1.1), int(np.clip(v + g + r.normal(0, 2), 12, 122))))
    return o


# ---------------------------------------------------------------- A へたうまの三人組
def A(m):
    b, B = m.b, m.beat; s0, s1, s2, s3, s4, s5, N = bars(m); zoom = m.ev("zoom"); cone = m.ev("cone"); name = m.ev("name"); last = m.ev("last")
    m.bus("cl", "music", level=-20.5, fx=[pb.HighpassFilter(160), pb.PeakFilter(1500, -1, .8), pb.HighShelfFilter(5000, -3)], send={"room": -9, "studio": -18}, pan=-.12, duck=-6)
    m.bus("uke", "music", level=-20.5, fx=[pb.HighpassFilter(210), pb.PeakFilter(700, 2, .8)], send={"room": -10}, pan=.32, duck=-5); m.bus("tuba", "music", level=-18.5, fx=[pb.LowpassFilter(3800)], send={"room": -12}, pan=.05, duck=-3)
    m.bus("perc", "music", level=-28, fx=[pb.HighpassFilter(200)], send={"room": -10}, pan=-.3, duck=-3)
    m.bus("wood", "sfx", level=-26, fx=[pb.LowShelfFilter(260, 3), pb.LowpassFilter(6000)], send={"room": -9, "studio": -20}, duck=-2); m.bus("bug", "sfx", level=-41, fx=[pb.LowpassFilter(6000)], send={"room": -9}); m.bus("foot", "sfx", level=-29, fx=[pb.HighpassFilter(80), pb.LowpassFilter(3800), pb.LowpassFilter(5000)], send={"room": -10}, duck=-4); m.bus("dot", "music", level=-26, fx=[pb.HighpassFilter(150)], send={"room": -9}, pan=.2, duck=-4); dt = []
    cl, uk, tb, pc = [], [], [], []; STR = lambda a, z, prog, vel=74: [(m.b(q + o) + j * .011 * (1 if o == .5 else -1) + (.033 if o != .5 else 0), u, B * .3, vel - 5 * j - (14 if o == .75 else 0)) for q in np.arange(a, z) for o in (.5, .75) if o == .5 or int(q - a) % 2 for j, u in enumerate(prog[int(q - a) // 2 % len(prog)])]
    F_, Bb, C7, Dm = ["A4", "C5", "F5", "A5"], ["Bb4", "D5", "F5", "A5"], ["Bb4", "C5", "E5", "G5"], ["A4", "D5", "F5", "A5"]
    # いばって歩く：鼻歌の行進。足音は映像の一歩ずつ
    PR = [F_, C7, C7, F_]; BL = ["F2/1 C2/1 C2/1 G2/1", "C2/1 G2/1 F2/1 C2/1"]; TH = ["C5!/.5 D5/.25 C5/.25 A4/.5 F5/.5 E5!/.75 F5~/.25 D5/.5 C5/.5", "Bb4/.5 C5/.25 D5/.25 E5!/.5 G5/.5 F5!/1 C5/.5 -/.5"]; cl += lay(m, s0, s1, TH, 90, .84); uk += STR(s0, s1, PR); tb += lay(m, s0, s1, BL, 92, .5)
    st = m.evs("step"); [foot(m, "foot", t, i, -1.5 + .9 * i, pan=.35 - .14 * i, rate=[1, .93, 1.05, .9, 1.02][i % 5]) for i, t in enumerate(st)]
    # 並んだ：全部がぶつっと止まる。木の一打だけ。間。寄りで低い「ぷ」、点々は鉛筆で三つ
    hit(m, "wood", "r04_wood5", b(s1), 0, rate=.82); hit(m, "wood", "knock", b(s1), -4, rate=.8, pan=.1); foot(m, "foot", b(s1), 2, -4, rate=.8)
    m.foley("bug", "r04_cricket", (b(s1) + zoom) / 2 + B * .28, 0, .6, .9, fade=(.03, .15)); hit(m, "wood", "r04_wood2", zoom, -1, rate=.9, pan=-.1); tb += [(zoom, "F1", B * .4, 96)]; dt += [(zoom + B * (.5 + .42 * i), "C4", .12, 70 - 6 * i) for i in range(3)]
    # 聞いてみた：語尾の上がる問い → 「さあ」は二つの下がる音。人ごとに楽器が替わり、前へ行くほど低い
    ask = m.ev("ask"); m.hits.append((ask, "clarinet")); cl += [(ask + B * q, u, B * d, v) for q, u, d, v in ((.02, "A4", .3, 74), (.35, "A4", .3, 70), (.7, "C5", .3, 78), (1.05, "E5", .75, 90))]
    SA = [("bassoon", "A3", "F3"), ("clarinet", "G4", "E4"), ("nylon", "F4", "D4"), ("bassoon", "E3", "C3"), ("recorder", "D5", "Bb4"), ("clarinet", "C4", "A3"), ("tuba", "Bb1", "F1")]; m.bus("saa", "music", level=-21.5, fx=[pb.HighpassFilter(60)], send={"room": -9}, duck=-4)
    for i, t in enumerate(m.evs("saa")):
        p, u, w = SA[i % 7]; m.play("saa", PRG[p], [(t, u, .1, 94), (t + .125, w, .2 + .05 * (i % 2), 80)], human=.012, seed=i + 3); m.hits.append((t, "saa"))
    pa, pz = m.ev("pan"); a = int(math.ceil(pa / B - .01)); CR = lay(m, a, s4, ["F2/.5 -/.5 E2/.5 -/.5 Eb2/.5 -/.5 D2/.5 -/.5", "Db2/.5 -/.5 C2/.5 -/.5 B1/.5 -/.5 C2/.5 -/.5"], 84, .55); tb += off(CR, (b(s4) - B * .8, 99)); uk += off(STR(a, s4, [["A4", "C5", "Eb5"], ["Ab4", "B4", "D5"]], 62), (b(s4) - B * .8, 99)); pc += [(b(k + .5), KIT["lblock"] if k % 2 else KIT["hblock"], 66) for k in range(a, s4 - 1)]; m.hits.append((pa, "tuba"))
    # 先頭：止まる。こつん。それだけ。間を置いて、情けない「じゃーん」
    hit(m, "wood", "r04_plastic2", cone, -1, rate=.9); hit(m, "wood", "r04_wood6", cone, -5, rate=1.15, pan=.1); a_, z_ = m.ev("arrow"); dt += [(a_ + (name - a_) * i / 3, u, .14, 62 + 6 * i) for i, u in enumerate(("F4", "A4", "C5"))] + [(name, "E5", .5, 84)]; m.hits += [(a_, "pluck"), (name, "pluck")]
    nb = math.ceil((name + .02) / B * 2) / 2 + (1 if s5 - name / B > 3 else 0); cl += [(b(nb), "C5", B * .22, 86), (b(nb + .25), "C5", B * .2, 74), (b(nb + .5), "F5", B * 1.1, 98)]; tb += [(b(nb), "C2", B * .3, 88), (b(nb + .5), "F1", B * .9, 100)]; uk += [(b(nb + .5) + j * .022, u, B, 84 - 4 * j) for j, u in enumerate(F_)]; m.foley("bug", "r04_cricket", min(b(nb + 1.9), b(s5) - .55), -3, -.6, .85, fade=(.03, .15))
    # もう少し待つ：同じ鼻歌が、力の抜けた速さで戻る。最後は「ぽん、ぽん」
    hit(m, "wood", "r04_wood3", b(s5), -3, rate=.8, pan=-.1); foot(m, "foot", b(s5), 3, -6, rate=.75); tb += lay(m, s5, N - 1, BL, 84, .45); uk += STR(s5, N - 1, PR, 66); cl += lay(m, s5, N - 1, ["-/.5 C5/.5 D5~/.25 C5/.25 A4/.5 G4!/.75 A4~/.25 Bb4/.5 G4/.5", "E4/.75 G4~/.25 Bb4/.5 G4/.5 A4/1 G4/.5 E4/.5"], 80, .95)
    dt += [(m.ev("bubble"), "C5", .15, 70), (m.ev("bubble") + .07, "F5", .3, 74)]; m.hits.append((m.ev("bubble"), "pluck")); tb += [(b(N - 1), "F1", B * .35, 104)]; uk += [(b(N - 1) + j * .016, u, B * 1.5, 84 - 4 * j) for j, u in enumerate(F_)]; cl += [(b(N - 1), "F4", B * .2, 84)]; hit(m, "wood", "r04_wood5", b(N - 1) + B * .5, -4, rate=.95, pan=.1)
    s = m.B["cl"]["x"]; m.play("cl", PRG["clarinet"], cl, human=.02, seed=5); m.B["cl"]["x"] = wob(s, 16); m.play("cl", PRG["marimba"], [(t + .01, midi(p), d, v - 6) for t, p, d, v in cl], human=.012); m.play("cl", PRG["recorder"], [(t + .03, midi(p) + 12, d * .8, v - 26) for t, p, d, v in cl if t < b(s1) or t > b(s5)], gain=-10, human=.03, seed=8)
    m.play("dot", PRG["marimba"], dt, human=.006); m.play("dot", PRG["nylon"], dt, human=.006, gain=-3, seed=4); m.play("uke", PRG["nylon"], uk, human=.012); m.play("uke", PRG["banjo"], uk, gain=-18, human=.012); m.play("tuba", PRG["tuba"], tb, human=.012); m.play("tuba", PRG["upright"], tb, gain=-4, human=.012); m.play("tuba", PRG["bassoon"], [(t, midi(p) + 12, d, v) for t, p, d, v in tb], gain=-8, human=.012); m.kit("perc", pc + [(b(k + o), KIT["shaker"], w) for k in list(range(s0, s1)) + list(range(s5, N - 1)) for o, w in ((0, 50), (.25, 26), (.5, 62), (.75, 30))] + [(b(k + .5), KIT["stick"], 60) for k in list(range(s0, s1)) + list(range(s5, N - 1))], kit=0)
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
    b, B = m.b, m.beat; s0, s1, s2, s3, s4, s5, N = bars(m); zoom = m.ev("zoom"); cone = m.ev("cone"); name = m.ev("name"); T = b(N - 1)
    m.bus("low", "music", level=-20.5, fx=[pb.HighpassFilter(38), pb.PeakFilter(300, -2, 1)], send={"hall": -12}, duck=-4); m.bus("str", "music", level=-20, fx=[pb.HighpassFilter(150), pb.PeakFilter(1800, -2, .7)], send={"hall": -8}, width=1.25, duck=-7)
    m.bus("horn", "music", level=-23.5, fx=[pb.HighpassFilter(90), pb.LowpassFilter(3200)], send={"hall": -5}, pan=-.2, width=1.2, duck=-6); m.bus("pizz", "music", level=-22, fx=[pb.HighpassFilter(90)], send={"hall": -10}, pan=.1, duck=-5); m.bus("harp", "music", level=-24, fx=[pb.HighpassFilter(120)], send={"hall": -8}, pan=.3, duck=-5)
    m.bus("drum", "music", level=-20.5, fx=[pb.HighpassFilter(34)], send={"hall": -9}, duck=-3); m.bus("sfx", "sfx", level=-27, fx=[pb.HighpassFilter(40), pb.LowpassFilter(5000)], send={"hall": -13, "room": -16}, duck=-3); m.bus("puny", "sfx", level=-28, fx=[pb.HighpassFilter(150), pb.LowpassFilter(6000)], send={"room": -9}, duck=0)
    lo, vn, sl, hn, pz, hp, tp = [], [], [], [], [], [], []
    def ost(a, z, prog, v0=66, v1=84, div=2):              # 低弦の刻み。拍の頭に重み、だんだん強く
        n = int(round((z - a) * div))
        for i in range(n): t = b(a + i / div); r, f5 = prog[int(i // (div * 2)) % len(prog)]; w = v0 + (v1 - v0) * i / max(1, n - 1) + (12 if i % div == 0 else -8); u = [r, f5, midi(r) + 12, f5][i % 4]; lo.append((t, u, B / div * .7, w)); vn.append((t, midi(u) + 24, B / div * .6, w - 12))
    def blow(t, root, up, L, v=108):                       # 全員の一打：弦・ホルン・ティンパニ。金管の独奏は使わない
        r = midi(root); lo.extend([(t, r, L, v), (t, r + 12, L, v - 8)]); vn.extend([(t + .006, midi(u) + 12, L, v - 12) for u in up]); hn.extend([(t + .012, u, L * 1.1, v - 22) for u in up[:3]]); pz.extend([(t, midi(u), .2, v - 14) for u in up]); tp.append((t, r if r > 38 else r + 12, 1.3, v))
    # 英雄の歩み：弦の合奏が旋律、ホルンは下で支える。一歩ごとに地面が鳴る
    TH = ["D4!/.75 E4/.25 F4/.5 A4/.5 D5!/1 C5/.5 A4/.5", "Bb4!/.75 A4/.25 G4/.5 Bb4/.5 A4!/1 E4/.5 A4/.5"]; mel = lay(m, s0, s1, TH, 92, 1.0); vn += [(t, p + 12, d, v) for t, p, d, v in mel]; sl += [(t, p, d, v - 14) for t, p, d, v in mel]; ost(s0, s1, [("D2", "A2"), ("Bb1", "F2")], 72, 88)
    hn += [(b(s0 + 2 * k), u, min(2, s1 - s0 - 2 * k) * B * .96, 66) for k in range(math.ceil((s1 - s0) / 2)) for u in (("D3", "A3", "D4"), ("Bb2", "F3", "D4"))[k % 2]]; tp += [(b(s0), 38, 1.2, 96)] + [(b(s1 - .5 + i / 4), 45, .3, 60 + 12 * i) for i in range(2)]
    for i, t in enumerate(m.evs("step")): hit(m, "sfx", f"r04_stomp{i % 5 + 1}", t, 1 if i % 2 == 0 else -1, pan=.4 - .18 * i, rate=[1, .93, 1.04, .9, 1][i % 5])
    # 並んだ。：音楽が途中で落ちて、小さなベルと足がひとつ。それだけ
    hit(m, "puny", "p04_ding", b(s1), -3, rate=.8, cut=(0, .9), fade=(.001, .7)); foot(m, "puny", b(s1), 2, -3, rate=1.1)
    # 無表情への寄り：意味もなく重い一撃 → 余韻だけ
    blow(zoom, "D2", ["Ab3", "D4", "F4", "B4"], B * .9, 116); hit(m, "sfx", "vsco_gong_mf", zoom, 2, cut=(0, 5), fade=(.002, 2.5))
    # 「なんの列？」：弦の息をひそめた和音とハープ。「さあ」のたびに、弦をはじく音が半音ずつ上がる
    ask = m.ev("ask"); saa = m.evs("saa"); pa, pz_ = m.ev("pan"); sl += [(b(s3), u, saa[0] - b(s3) - .05, 58) for u in ("D3", "Ab3", "D4")]; hp += [(ask + B * q, u, B * 1.2, v) for q, u, v in ((0, "A4", 70), (.5, "Bb4", 74), (1, "D5", 78), (1.5, "Eb5", 86))]; m.hits.append((ask, "harp"))
    for i, t in enumerate(saa): pz += [(t + .004 * j, midi(u) + i, .22, 72 + 5 * i - 4 * j) for j, u in enumerate(("D3", "Ab3", "D4", "F4"))]; lo.append((t, midi("D2") + i, .16, 66 + 5 * i)); i % 3 == 0 and tp.append((t, midi("D2") + i, .6, 66 + 5 * i)); m.hits.append((t, "pizz"))
    a = max(math.ceil(saa[-1] / B * 2 + .2) / 2, s3); z = s4 - .5; sl += [(pa + (saa[-1] - pa) * k / 3, midi("Bb3") + 2 * k, (saa[-1] - pa) / 3, 48 + 6 * k) for k in range(3)]; m.hits.append((pa, "strings")); ost(a, z, [("A2", "E3"), ("A2", "E3")], 80, 104, 4)
    n = 7; k0 = min(b(z) - .4, b(a)); tp += [(k0 + (b(z) - k0) * i / n, 45, .3, 40 + 8 * i) for i in range(n)]
    # 先頭：完全な無音に、こつん。→ 名前。太鼓は止めたまま、弦とホルンだけが無駄に感動する（ニ長調）
    hit(m, "puny", "r04_plastic2", cone, 6, rate=1.0); m.hits.append((m.ev("arrow")[0], "silence"))
    tp.append((name, 38, 1.4, 92)); L = b(s5) - name; sl += [(name + .02 * j, u, L * .97, 92) for j, u in enumerate(("D3", "A3", "F#4", "A4"))]; lo.append((name, "D2", L * .9, 84)); hn += [(name + .03, u, L * .95, 68) for u in ("D3", "A3", "D4")]; m.hits.append((name, "strings")); hp += [(name + .03 + .04 * j, u, L, 76 - 2 * j) for j, u in enumerate(("D3", "A3", "D4", "F#4", "A4", "D5"))]
    e = math.ceil(name / B * 2 + .8) / 2; mel = lay(m, e, s5, ["A4/.5 D5!/.5 F#5!/1 E5/.5 D5/.5"], 84, 1.0); vn += [(t, p + 12, d, v - 8) for t, p, d, v in mel]; sl += [(t, p, d, v) for t, p, d, v in mel]
    # もう少し待つ：ハープと薄い弦。決意だけは壮大に、二つの和音で終わり、響きを残す
    foot(m, "puny", b(s5), 3, 0, rate=.9); bub = m.ev("bubble"); z = N - 2; hp += lay(m, s5, z, ["A4/.5 D5!/.75 C5~/.25 A4/.5", "Bb4/.75 A4/.25 G4/.5 A4/.5"], 82, 1.4); sl += [(b(s5), u, (z - s5) * B * .97, 54) for u in ("D3", "A3", "F4")]; pz += [(bub, "D4", .3, 72), (bub + .01, "A4", .3, 66)]; m.hits.append((bub, "pizz"))
    lo += [(b(z), "A1", B * .85, 96), (b(z), "A2", B * .85, 90)]; sl += [(b(z), u, B * .92, 92) for u in ("E4", "G4", "C#5")]; hn += [(b(z), u, B * .92, 74) for u in ("A3", "C#4", "E4")]; tp += [(b(z + i / 4), 45, .3, 56 + 11 * i) for i in range(4)]
    blow(T, "D2", ["D4", "F#4", "A4", "D5"], B * .5, 112); sl += [(T, u, B * .6, 96) for u in ("D4", "F#4", "A4", "D5")]; hit(m, "sfx", "vsco_gong_p", T, -2, cut=(0, 2), fade=(.002, 1.2))
    m.play("low", PRG["cello"], lo, human=.011, gain=-9); real(m, "low", CELLO, [(t, p, d, v) for t, p, d, v in lo if midi(p) > 35], 5); m.play("low", PRG["contrabass"], [(t, p, d, v) for t, p, d, v in lo if midi(p) < 50], gain=-1, human=.009); m.play("str", PRG["strings"], vn, human=.014); m.play("str", PRG["slowstr"], sl, human=.016, seed=3); m.play("str", PRG["strings"], sl, human=.016, seed=5, gain=-5)
    m.play("horn", PRG["horn"], hn, human=.018); m.play("pizz", PRG["pizz"], pz, human=.012); m.play("harp", PRG["harp"], hp, human=.010); real(m, "drum", TIMP, tp, 0, .3); m.play("drum", PRG["timpani"], tp, human=.006, gain=-8)
    for k in ("low", "str", "horn", "drum", "pizz"): m.ride(k, [(0, 0), (T + B * .5, 0), (m.D, -16)])
    m.master = dict(target=-14.5, voice_space=("studio", -20))


# ---------------------------------------------------------------- C 昔話（寄席囃子の小編成）
def C(m):
    b, B = m.b, m.beat; s0, s1, s2, s3, s4, s5, N = bars(m); zoom = m.ev("zoom"); cone = m.ev("cone"); name = m.ev("name"); T = b(N - 1)
    dull = [pb.HighShelfFilter(2600, -5), pb.Compressor(-26, 2.5, 1, 70)]                                                # 撥の当たりを丸める
    m.bus("koto", "music", level=-19.5, fx=[pb.HighpassFilter(110)] + dull, send={"studio": -9, "hall": -14}, pan=-.12, width=1.2, duck=-6); m.bus("sha", "music", level=-27, fx=[pb.HighpassFilter(120), pb.LowpassFilter(3200)] + dull, send={"studio": -9, "hall": -17}, pan=.25, duck=-6)
    m.bus("fue", "music", level=-23, fx=[pb.HighpassFilter(260), pb.LowpassFilter(5000)], send={"hall": -6, "studio": -14}, pan=.18, duck=-7); m.bus("bass", "music", level=-22, fx=[pb.LowpassFilter(1400)], send={"studio": -14}, duck=-3); m.bus("tai", "music", level=-25, fx=[pb.HighpassFilter(40), pb.LowpassFilter(2500)], send={"studio": -11, "hall": -16}, duck=-3)
    m.bus("mok", "music", level=-26, fx=[pb.LowpassFilter(3500)], send={"studio": -8}, pan=.12, duck=-4); m.bus("ki", "sfx", level=-26, fx=[pb.HighpassFilter(250), pb.LowpassFilter(5500)], send={"studio": -7, "hall": -13}, duck=-2); m.bus("tsu", "sfx", level=-24, fx=[pb.HighpassFilter(90)], send={"studio": -9, "hall": -15}, duck=-2); m.bus("geta", "sfx", level=-29, fx=[pb.HighpassFilter(140), pb.LowpassFilter(4000)], send={"studio": -9}, duck=-4)
    def ki(t, g=0, p=0): hit(m, "ki", "r04_wood2", t, g, pan=p, rate=1.2, cut=(0, .35), fade=(.0008, .2))                  # 拍子木
    def pon(t, g=0, p=0):                                  # 鼓：打った後に音程がわずかに上がる「ぽん」
        x = load_foley("r04_ghe")[: int(.9 * SR)].mean(1); n = len(x); u = np.arange(n) / SR; q = np.cumsum(2.0 * (1 + .12 * (1 - np.exp(-u / .07)))); q = q[q < n - 1]; y = np.interp(q, np.arange(n), x); y *= np.exp(-np.arange(len(y)) / SR / .2); m.put("tsu", y, t, g, p, hit="tsuzumi")
    sh, fu, kt, tk, mk, bs = [], [], [], [], [], []
    RIFF = ["D5!/.75 A4~/.25 D5/.5 F5/.5 G5!/.5 F5~/.25 D5/.25 C5/.5 A4~/.5", "G5!/.75 D5~/.25 G5/.5 A5/.5 C6!/.5 A5~/.25 G5/.25 F5/.5 D5~/.5"]
    # 流されない男のお通り：箏の旋律。三味線は弱拍に合いの手、下駄が歩く
    kt += lay(m, s0, s1, RIFF, 78, 1.6, swing=.06); kt += [(b(k), u, B * 1.8, 62) for k in range(s0, s1, 2) for u in (("D3", "A3"), ("G3", "D4"))[(k - s0) // 2 % 2]]; sh += lay(m, s0, s1, ["-/.5 D4/.25 A3~/.25 -/.5 D4/.5", "-/.5 G4/.25 D4~/.25 -/.5 G4/.5"], 70, .9, swing=.06); bs += lay(m, s0, s1, ["D2/1 A2/1", "G2/1 D2/1"], 70, .7); tk += [(b(k), 45, .5, 60 if (k - s0) % 2 == 0 else 42) for k in range(s0, s1)]
    for i, t in enumerate(m.evs("step")): hit(m, "geta", ["r04_wood1", "r04_wood4"][i % 2], t, -1.5 * (i % 2), pan=.35 - .15 * i, rate=[1.0, .78, 1.05, .8, .97][i % 5])
    # ちょん。間。ぽん。
    ki(b(s1), 0); pon(zoom, 0); kt += [(zoom, "D3", 1.6, 74)]
    # 聞いてみた：笛が首をかしげ、「さあ」は木魚と箏が一段ずつ下りる
    ask = m.ev("ask"); fu += [(ask + B * q, u, B * d, v) for q, u, d, v in ((.02, "A4", .45, 66), (.5, "C5", .45, 70), (1.0, "D5", .3, 72), (1.32, "F5", .75, 78))]; m.hits.append((ask, "flute")); saa = m.evs("saa"); SC = ["D5", "C5", "A4", "G4", "F4", "D4", "C4", "A3", "G3"]
    for i, t in enumerate(saa): kt += [(t, SC[i % 8], .6, 76), (t + .13, SC[i % 8 + 1], .7, 60)]; mk += [(t, 57 - 2 * (i % 7), .2, 82 - 6 * (i % 2))]; m.hits.append((t, "mokugyo"))
    pa, pz = m.ev("pan"); a = max(math.ceil(saa[-1] / B * 2 + .3) / 2, s3 + 1); z = b(s4) - B * .5; q, st, k = b(a), B * .4, 0; m.hits.append((pa, "koto"))
    while q < z - .05: kt.append((q, ["A3", "D4", "F4", "G4", "A4", "C5", "D5", "F5", "G5", "A5"][min(k, 9)], .5, 50 + 4 * min(k, 9))); q += max(.08, st); st *= .84; k += 1          # だんだん細かくなって上がる箏
    tk += [(b(q), 45, .4, 44) for q in range(int(ask / B) + 1, int(a))]; bs += [(b(q), ["D2", "A2"][(q - s3) % 2], B * .6, 58) for q in range(s3, int(a))]
    # 先頭：しん。こつん、のあとに「ちーん」。名前で、ぽん。箏がさらさらと下りる
    hit(m, "geta", "r04_plastic2", cone, 3, rate=.9); hit(m, "tsu", "bowl_bell", cone + .02, 6, rate=1.5, cut=(0, 3.4), fade=(.004, 1.8)); m.hits.append((m.ev("arrow")[0], "silence")); pon(name, -1, .1); kt.append((name, "D3", 1.5, 70)); g = max(name + .12, b(math.ceil(name / B * 2 + .6) / 2)); kt += [(g + j * (.065 + .004 * j), u, 1.0, 72 - 3 * j) for j, u in enumerate(("D6", "C6", "A5", "G5", "F5", "D5", "C5", "A4", "G4", "D4")) if g + j * (.065 + .004 * j) < b(s5) - .05]
    # もう少し、待つ：笛のひとふし。拍子木が二つ、最後にちょん。余韻を残す
    e = N - 2 if N - s5 >= 3 else N - 1; fu += lay(m, s5, e, ["D5!/1 C5/.25 A4/.25 G4/.5", "A4/.75 C5/.25 D5/1"], 72, 1.0, end="A4/.5 G4/.5"); kt += lay(m, s5, e, ["D3+A3/1 D4/.5 A3~/.5", "G3/1 A3/.5 C4~/.5"], 66, 1.6, swing=.05); bs += lay(m, s5, e, ["D2/2", "G2/2"], 64, .8); mk += [(b(k), 52, .2, 56) for k in range(s5, e)]; bub = m.ev("bubble"); kt += [(bub, "A5", .8, 66), (bub + .08, "D6", .9, 60)]; m.hits += [(bub, "koto"), (b(s5), "flute")]
    kt += lay(m, e, N - 1, ["A3/.5 C4/.25 E4/.25"], 68, 1.3); ki(b(e), -6, -.2); ki(b(e) + (T - b(e)) * .55, -4, .2)
    ki(T, 0); pon(T, -3); kt += [(T + j * .035, u, B * 2, 82 - 3 * j) for j, u in enumerate(("D3", "A3", "D4", "A4", "D5"))]; tk += [(T, 43, .6, 66)]; bs += [(T, "D2", B, 78)]
    m.play("koto", PRG["koto"], hum(kt, 3, .006, .011, 7, B), human=.002); m.play("koto", PRG["harp"], hum(kt, 3, .006, .011, 7, B), human=.004, gain=-9); m.play("sha", PRG["shamisen"], hum(sh, 7, .012, .012, 8, B), human=.002)
    x0 = m.B["fue"]["x"]; m.play("fue", PRG["flute"], hum(fu, 5, .010, .012, 5, B), human=.004); m.play("fue", PRG["shaku"], hum(fu, 5, .010, .012, 5, B), human=.004, gain=-8); m.B["fue"]["x"] = wob(x0, 4, .8, seed=4)
    m.play("tai", PRG["taiko"], hum(tk, 9, .006, .009, 6, B), human=.002); m.play("mok", PRG["marimba"], mk, human=.008); m.play("mok", PRG["woodblock"], mk, human=.008, gain=-12); m.play("bass", PRG["upright"], hum(bs, 11, .004, .008, 5, B), human=.002)
    for k in ("koto", "bass"): m.ride(k, [(0, 0), (T + B * .5, 0), (m.D, -16)])
    m.master = dict(target=-15, voice_space=("studio", -20))
