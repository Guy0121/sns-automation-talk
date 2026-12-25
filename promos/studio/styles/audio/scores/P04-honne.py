"""P04 本音翻訳機。「平気」→ 翻訳機の走査 → 本音がドン → 頭の中で回り続ける → 理由の候補 3 枚 → 日常へ。
A どたばた喜劇＝ピチカート・木管・木琴・チューバの小編成。走査で止まり、当たりは全員で一打＋ゴムの「びよん」。回る場面は半音ずつ上がる木琴
B 真顔の翻訳機＝矩形波と三角波の自作チップ音源（響きと歪みで厚く）＋電子ドラム。本物のサーボ・電卓・レシート印字・受付のベル
C 親友のツッコミ＝シティポップ。ローズ、カッティング、太いベース、手拍子、鉄琴。泡、指パッチン、トランプ、開栓
時刻は全部 spec から取る。曲は「場面の拍数」を数えて埋めるので、語りの長さが変わっても最後の拍で終わる。"""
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


def by_card(m, a, z, cells, vel, leg):                      # 候補の札が変わった所で和音も変わる伴奏。cells[0] は最初の札の前、[1..3] は札ごと（1 拍の句）
    c = m.evs("card"); w = lambda x: min(sum(q <= m.b(x) + .05 for q in c), len(cells) - 1); o = []
    for k in range(a, z):                                   # 札が拍の裏に来ることがあるので、半拍ごとに和音を決める（前の和音の音が札の一打に残らない）
        o += [n for n in lay(m, k, k + 1, [cells[w(k)][(k - a) % 2]], vel, leg) if n[0] < m.b(k + .5) - .02 or w(k) == w(k + .5)]
        if w(k) != w(k + .5): o = [(t, p, min(d, m.b(k + .5) - t - .02), v) for t, p, d, v in o]; o += [n for n in lay(m, k + .5, k + 1, [cells[w(k + .5)][(k - a) % 2]], vel, leg)]
    return o


def ticks(m, name="count", n=24):                           # 数字が増える瞬間（二乗で加速）
    a, z = m.ev(name); return [a + (z - a) * math.sqrt(k / n) for k in range(n)]


# ---------------------------------------------------------------- A どたばた喜劇
def A(m):
    b, B = m.b, m.beat; s0, s1, s2, s3, s4, N = bars(m); slam = m.ev("slam"); sa, sz = m.ev("scan"); Sb = slam / B
    m.bus("cl", "music", level=-20.5, fx=[pb.HighpassFilter(150), pb.PeakFilter(2600, -2, 1)], send={"studio": -11, "hall": -18}, pan=-.16, duck=-6)
    m.bus("fag", "music", level=-24, fx=[pb.HighpassFilter(70)], send={"studio": -12}, pan=.3, duck=-5)
    m.bus("pizz", "music", level=-20.5, fx=[pb.HighpassFilter(90)], send={"studio": -9, "hall": -17}, duck=-5)
    m.bus("xylo", "music", level=-23.5, fx=[pb.HighShelfFilter(7000, -3)], send={"studio": -9, "hall": -16}, pan=.28, duck=-6)
    m.bus("bass", "music", level=-22, fx=[pb.LowpassFilter(2200)], send={"room": -14}, duck=-3)
    m.bus("str", "music", level=-24, fx=[pb.HighpassFilter(170)], send={"hall": -9}, duck=-6)
    m.bus("tutti", "music", level=-19.5, fx=["glue"], send={"hall": -11}, duck=-3)
    m.bus("drum", "music", level=-24, fx=[pb.HighpassFilter(45)], send={"room": -11, "hall": -20}, duck=-3)
    m.bus("sfx", "sfx", level=-22, fx=[pb.HighpassFilter(90)], send={"room": -13}); m.bus("toy", "sfx", level=-25, fx=[pb.LowpassFilter(9000), pb.HighpassFilter(180)], send={"room": -12, "plate": -20})
    # 主題：すまし顔の散歩（C）。クラリネットが歌い、ピチカートが裏を打つ
    TH = ["G4/.5 C5/.5 E5/.5 D5/.25 E5/.25 G5!/.75 E5~/.25 C5/1", "A4/.5 D5/.5 F5/.5 E5/.25 F5/.25 A5!/.75 G5~/.25 E5/1"]
    OOM = ["-/.5 E4+G4/.5 -/.5 E4+G4~/.5", "-/.5 F4+A4/.5 -/.5 F4+B4~/.5"]; BS = ["C2/1 G2/1", "D2/1 G2/1"]; cl, pz, bs, fg, xy, st, dr = [], [], [], [], [], [], []
    cl += lay(m, s0, s1, TH, 84, .82, end="G5!/.5 F#5~/.25 F5~/.25"); pz += lay(m, s0, s1, OOM, 74, .5); bs += lay(m, s0, s1, BS, 88, .6); fg += lay(m, s0, s1, ["C3/.5 -/.5 G2/.5 -/.5"], 72, .5)
    for i, t in enumerate(m.evs("twitch")): hit(m, "toy", ["p04_squeak1", "p04_squeak2"][i % 2], t, -3 - i, pan=.35 + .1 * i, rate=1.12 + .12 * i); pz += [(t, "B5", .1, 88), (t, "C6", .1, 78)]
    # 走査：全員が息をのむ。弦のさざ波が上がり、木琴が忍び足。当たりの半拍前に消える
    cut = max(sa + .3, slam - B * .42); n8 = np.arange(sa, cut - .02, B / 2); UP = ["B3", "D4", "F4", "Ab4", "B4", "D5", "F5", "Ab5", "B5", "D6"]
    for i, t in enumerate(n8): xy += [(t, UP[min(i + 2, 9)], .12, 58 + 5 * i), (t + B / 4, UP[min(i + 3, 9)], .1, 46 + 5 * i)]; bs += [(t, 36 + i, .1, 60 + 4 * i)]
    for j, u in enumerate(("B3", "D4", "F4", "Ab4")): st += [(sa + j * .04, u, cut - sa - j * .04, 70)]
    m.play("str", PRG["trem"], st, cc=[(0, 11, 60), (sa, 11, 45), (cut, 11, 120), (cut + .1, 11, 90)])
    m.foley("sfx", "p04_scanner", sa, -7, 0, 1.12, dur=cut - sa, fade=(.05, .04)); m.foley("sfx", "windup", sa + .02, -9, -.4, 1.1, cut=(0, 1.2), dur=cut - sa - .02, fade=(.02, .04))
    # 当たり：全員の一打＋ゴムのびよん
    def stab(t, root, ch, v=112, L=.28, brass=True):
        m.play("tutti", PRG["strings"], [(t, u, L, v) for u in ch] + [(t, midi(u) + 12, L, v - 14) for u in ch[1:]], human=.003, seed=int(t * 100)); m.play("tutti", PRG["grand"], [(t, midi(root) - 12, .5, v), (t, root, .5, v - 6)], gain=-3, human=.002); m.play("tutti", PRG["timpani"], [(t, root, .8, min(127, v + 6))], gain=-1, human=.002)
        if brass: m.play("tutti", PRG["brass"], [(t, u, L * .8, v - 16) for u in ch], gain=-5, human=.003)
    stab(slam, "C2", ["C4", "Eb4", "F#4", "A4", "C5"], 120, .34); hit(m, "sfx", "p04_ruler", slam, 1, rate=.92); m.foley("sfx", "p04_elastic3", slam + .10, -5, .15, .8, fade=(.005, .3)); hit(m, "sfx", "r04_crash", slam, -9, cut=(0, 1.6), fade=(.002, .9))
    for i, u in enumerate(("C6", "B5", "A5", "F#5", "Eb5", "C5", "A4", "F#4", "Eb4", "C4")): xy.append((slam + .16 + i * .045, u, .08, 92 - 5 * i))
    # うろたえ：低いファゴットの「しまった」→ 次の場面へ駆け出す
    e = math.ceil(Sb * 2 + 1.6) / 2; fg += lay(m, e, s2, ["Eb3!/.5 D3/.5 Db3/.5 C3/.5", "F#3!/.5 F3/.5 Eb3/.5 C3/.5"], 82, .5); pz += lay(m, e, s2, ["-/.25 C5~/.25 -/.25 Eb5~/.25"], 66, .4); st2 = [(b(e), u, (s2 - e) * B - .1, 60) for u in ("C4", "Eb4", "F#4")]; xy += lay(m, s2 - 1, s2, ["G4/.25 A4/.25 B4/.25 D5!/.25"], 82, .5)
    # 回り続ける一言：ハ短調のかけっこ。2 拍ごとに調が上がっていく
    UPK = lambda k: [0, 1, 2, 3, 5, 6, 7, 8, 10, 11, 12][min(k, 10)]; mid = s3 - 1
    xy += lay(m, s2, mid, ["C5!/.25 D5/.25 Eb5/.25 G5/.25 F5/.25 Eb5/.25 D5/.25 B4/.25"] , 80, .5, step=lambda k: UPK(k // 1)); cl += lay(m, s2, mid, ["C5!/.5 Eb5/.25 D5/.25 C5/.5 G5!/.5", "Eb5!/.5 D5/.25 C5/.25 B4/.5 C5!/.5"], 86, .55, step=UPK)
    bs += lay(m, s2, mid, ["C2/.5 G2~/.5 Eb2/.5 G2~/.5"], 92, .5, step=UPK); pz += lay(m, s2, mid, ["-/.25 G4+Eb4/.25 -/.25 G4+Eb4~/.25"], 78, .4, step=UPK); fg += lay(m, s2, mid, ["C3/.25 C3~/.25 G2/.5 Eb3/.25 D3~/.25 G2/.5"], 74, .5, step=UPK)
    for i, t in enumerate(m.evs("orbit_pop")): hit(m, "toy", ["cork", "p04_duck1", "pops", "p04_squeak3", "p04_bub1", "p04_duck2"][i % 6], t, [4, -1, 3, -3, 3, 0][i % 6], pan=.8 * math.sin(i * 1.9 + .6), rate=1 + .06 * i, **({"cut": (.47, .8)} if i % 6 == 2 else {}))
    T = ticks(m); [m.foley("toy", ["r04_wood2", "r04_wood3", "r04_wood6", "r04_wood1"][i % 4], t, -13 + i * .28, math.sin(i * .9) * .6, 1.7 + i * .035, cut=(0, .09), fade=(.001, .03)) for i, t in enumerate(T)]
    a, z = m.ev("bars"); m.foley("sfx", "whoosh_mid", a, -5, -.3); xy += [(b(mid) + i * B / 8, midi("G4") + i * 2, .06, 78 + 4 * i) for i in range(8)]; bs += [(b(mid), "G2", .3, 100)]; cl += [(b(mid) + i * B / 8, midi("D5") + i * 2 - (i > 2), .08, 76 + 3 * i) for i in range(8)]; hit(m, "sfx", "whoosh_short", a, -8, pan=.4)
    # 理由の候補：札が滑り込むたびに一打。見栄＝きらきら、不安＝ふるえ、守る＝行進の太鼓
    cards = m.evs("card"); CH = [("F2", ["F4", "A4", "C5", "E5"]), ("D2", ["F4", "Ab4", "B4", "D5"]), ("G2", ["F4", "B4", "D5", "G5"])]
    pz += by_card(m, s3, s4, [("E4!/.5 G4/.5", "B4/.5 G4/.5"), ("F4!/.5 A4/.5", "C5/.5 A4/.5"), ("F4!/.5 Ab4/.5", "B4/.5 Ab4/.5"), ("F4!/.5 B4/.5", "D5/.5 B4/.5")], 70, .4); fg += by_card(m, s3, s4, [("C3/.5 -/.5", "G2/.5 -/.5"), ("F2/.5 -/.5", "C3/.5 -/.5"), ("D3/.5 -/.5", "Ab2/.5 -/.5"), ("G2/.5 -/.5", "D3/.5 -/.5")], 74, .4); bs += by_card(m, s3, s4, [("C2/1", "G2/1"), ("F2/1", "C2/1"), ("D2/1", "Ab2/1"), ("G2/1", "D2/1")], 80, .5)
    for i, t in enumerate(cards):
        r, ch = CH[i % 3]; m.foley("sfx", ["whoosh_quick", "whoosh_short", "whoosh_air"][i % 3], t - .24, -8, [-.7, .7, -.7][i % 3]); hit(m, "sfx", ["p04_card1", "p04_card3", "p04_card2"][i % 3], t, -2, pan=[-.3, .3, 0][i % 3]); stab(t, r, ch, 84 + 5 * i, .14, i == 2)
    t1, t2, t3 = cards[:3]; xy += [(t1 + .08 + i * .055, u, .1, 80 - 3 * i) for i, u in enumerate(("F5", "A5", "C6", "E6", "C6", "A5", "F5"))]; m.play("str", PRG["trem"], st2 + [(t2, u, min(t3 - t2 - .08, B * 1.6), 84) for u in ("Ab4", "B4", "D5")] + [(b(s3), u, max(.2, t1 - b(s3) - .1), 50) for u in ("A4", "C5")], gain=-2)
    dr += [(t3 + i * B / 4, KIT["snare"], 70 - 6 * (i % 2) + 3 * i) for i in range(6) if t3 + i * B / 4 < b(s4) - B * .4]
    # 日常へ：主題が弦に包まれて帰ってくる。文字は鉄琴の駆け上がり、うなずきは低い二音
    a, z = m.ev("iris"); m.foley("sfx", "p04_elastic1", a, -9, 0, 1.25, dur=max(.3, z - a), fade=(.05, .15)); L = N - s4
    cl += lay(m, s4, N - 1, ["E5!/1 D5/.25 C5/.25 D5/.5 A4/.5 D5/.5 F5/.5 E5/.5", "G5!/1 E5/.5 C5/.5 F5/.5 A4/.5 D5/.5 B4/.5"], 80, .92, end="D5/.5 B4/.5"); pz += lay(m, s4, N - 1, OOM, 64, .5); bs += lay(m, s4, N - 1, BS, 80, .6, end="G2/.5 B2/.5")
    m.play("str", PRG["strings"], [(b(k), u, min(2, N - 1 - k) * B * .96, 62) for k in range(s4, N - 1, 2) for u in (("E4", "G4", "C5"), ("F4", "A4", "D5"))[(k - s4) // 2 % 2]], gain=1, human=.012)
    m.bus("bell", "music", level=-26, send={"hall": -9}, pan=.1, duck=-4); m.play("bell", PRG["celesta"], [(t, u, .3, 66 + 2 * i) for i, (t, u) in enumerate(zip(m.evs("type"), "C5 D5 E5 G5 A5 C6 E5 G5 A5 C6 D6 E6".split()))], human=.002)
    for i, t in enumerate(m.evs("type")): i % 3 or hit(m, "toy", ["p04_bub2", "p04_bub4", "p04_bub5", "p04_bub3"][i // 3 % 4], t, -10, pan=-.4 + i * .06, rate=1.3 + i * .03)
    m.hits += [(t, "celesta") for t in m.evs("type")]; hit(m, "toy", "p04_squeak2", m.ev("shrink"), -7, rate=.9, pan=.3); t = m.ev("nod"); fg += [(t, "G2", .14, 92), (t + B / 2, "C3", .2, 88)]; m.hits.append((t, "bassoon"))
    stab(b(N - 1), "C2", ["C4", "E4", "G4", "C5"], 100, .16, False); xy += [(b(N - 1), "C6", .2, 96), (b(N - 1), "E5", .2, 84)]; m.kit("drum", [(b(N - 1), KIT["tri"], 70)]); hit(m, "toy", "p04_duck2", b(N - 1) + B * .5, -5, rate=1.25, pan=.25)
    # 太鼓：足ぶみは軽く、かけっこは列車のように
    dr += [(b(k), KIT["pedal"], 62) for k in range(s0, s1)] + [(b(k + .5), KIT["stick"], 58 + 8 * (k % 2)) for k in range(s0, s1)] + [(b(k + .5), KIT["stick"], 52) for k in range(s4, N - 1)]
    dr += [(b(s2 + i / 4), KIT["brush"] if i % 4 != 2 else KIT["snare"], [60, 38, 74, 44][i % 4]) for i in range((mid - s2) * 4)] + [(b(k), KIT["kick"], 84) for k in range(s2, mid)] + [(b(s2), KIT["splash"], 72), (b(s3), KIT["splash"], 60), (b(s4), KIT["tri"], 58)]
    dr += [(b(mid) + i * B / 6, KIT["snare"], 46 + 9 * i) for i in range(6)]
    m.kit("drum", dr, kit=40); m.play("cl", PRG["clarinet"], cl, human=.008); m.play("cl", PRG["piccolo"], [(t, p + 12, d, v - 14) for t, p, d, v in cl if b(s2) - .02 <= t < b(s3) - .05], gain=-8)
    m.play("fag", PRG["bassoon"], fg, human=.008); m.play("pizz", PRG["pizz"], pz, human=.007); m.play("xylo", PRG["xylo"], xy, human=.004); m.play("bass", PRG["pizz"], [(t, p + 12, d, v) for t, p, d, v in [(q[0], midi(q[1]), q[2], q[3]) for q in bs]], gain=-6); m.play("bass", PRG["upright"], bs); m.play("bass", PRG["tuba"], bs, gain=-7)
    m.master = dict(target=-14, voice_space=("room", -20))


# ---------------------------------------------------------------- B 真顔の翻訳機（自作のチップ音源）
def pulse(notes_hz, dur, duty=.25, vel=1.0, dec=.0, vib=0.0, slide=0.0, rate=60):
    """矩形波。notes_hz が複数なら 1/rate 秒ごとに切り替わる和音（アルペジオ）。4 倍で作って落とすので折り返しの濁りが出ない"""
    O = 4; n = int((dur + .02) * SR) * O; t = np.arange(n) / (SR * O); f = np.asarray(notes_hz, float)[(t * rate).astype(int) % len(notes_hz)] * 2 ** (slide * np.minimum(1, t / dur) / 12) * 2 ** (vib * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .12) / .1, 0, 1) / 12)
    ph = np.cumsum(f) / (SR * O); x = np.where(ph % 1 < duty, 1.0, -1.0) - (2 * duty - 1); x = signal.resample_poly(x, 1, O); t = np.arange(len(x)) / SR
    env = np.minimum(1, t / .002) * np.minimum(1, np.maximum(0, dur + .012 - t) / .012) * (np.exp(-t / dec) if dec else .72 + .28 * np.exp(-t / .07)); return x * env * vel * .3


def trib(f, dur, vel=1.0, slide=0.0):                       # 三角波の低音（16 段の階段）＋素直な低い正弦
    n = int((dur + .02) * SR); t = np.arange(n) / SR; ph = np.cumsum(f * 2 ** (slide * np.minimum(1, t / dur) / 12)) / SR; x = 2 * np.abs(2 * (ph % 1) - 1) - 1; x = np.round(x * 7.5) / 7.5 * .55 + np.sin(2 * np.pi * ph) * .6
    return np.tanh(x * 1.3) * np.minimum(1, t / .003) * np.minimum(1, np.maximum(0, dur + .015 - t) / .015) * vel * .6


def B(m):
    b, B = m.b, m.beat; s0, s1, s2, s3, s4, N = bars(m); slam = m.ev("slam"); sa, sz = m.ev("scan"); f = lambda n, k=0: hz(n) * 2 ** (k / 12); cut = slam - B * .5
    soft = [pb.LowpassFilter(9500), pb.HighpassFilter(180), pb.PeakFilter(3000, -3, .8)]
    m.bus("lead", "music", level=-20, fx=[pb.LowpassFilter(4200)] + soft[1:] + [pb.Delay(B * .75, .22, .16), pb.Chorus(.6, .12, 8, 0, .25)], send={"plate": -13, "room": -14}, pan=-.08, duck=-7)
    m.bus("arp", "music", level=-24.5, fx=[pb.LowpassFilter(6500), pb.HighpassFilter(300), pb.Chorus(.9, .25, 7, 0, .5)], send={"plate": -9}, width=1.9, duck=-7)
    m.bus("pad", "music", level=-23, fx=[pb.LowpassFilter(3200), pb.HighpassFilter(200), "chorus"], send={"plate": -9}, width=1.3, duck=-7)
    m.bus("bass", "music", level=-21.5, fx=[pb.LowpassFilter(2600), pb.Compressor(-20, 3, 8, 90)], duck=-2.5)
    m.bus("drum", "music", level=-17, fx=[pb.HighpassFilter(38), pb.Compressor(-16, 2.5, 12, 90)], send={"room": -14, "plate": -24}, duck=-3)
    m.bus("mach", "sfx", level=-25.5, fx=[pb.HighpassFilter(170), pb.PeakFilter(5200, -2, 1)], send={"booth": -8, "room": -16}); m.bus("key", "sfx", level=-24.5, fx=[pb.HighpassFilter(220)], send={"room": -12}); m.bus("hit", "sfx", level=-22.5, send={"room": -12, "plate": -18}, duck=-1.5)
    def lead(a, z, ph, k=None, **o):
        [(m.put("lead", pulse([hz(p)], d, .25 if v >= 70 else .5, v / 90, vib=.25 if d > B * .7 else 0), t), m.put("lead", trib(hz(p), d, v / 90), t, -3)) for t, p, d, v in lay(m, a, z, ph, 78, .82, step=k, **o)]
    def bass(a, z, ph, k=None, vel=84, leg=.72, **o): [m.put("bass", trib(hz(p), d, v / 90), t) for t, p, d, v in lay(m, a, z, ph, vel, leg, step=k, **o)]
    def arp(a, z, chords, per=2, div=4, vel=60, tr=0):      # 16 分の分散和音。左右に振る
        for i in range(int((z - a) * div)):
            c = chords[int(i / div // per) % len(chords)]; u = c[[0, 2, 1, 3, 2, 1, 3, 2][i % 8] % len(c)]; m.put("arp", pulse([f(u, tr)], B / div * .7, .125, (vel + 14 * (i % 4 == 0) - 8 * (i % 2)) / 90, dec=.12), b(a + i / div), pan=.55 * math.sin(i * .8))
    def chord(t, ch, d, vel=.8, duty=.5): [m.put("pad", pulse([hz(u)], d, duty, vel * .5), t, pan=-.5 + j / (len(ch) - 1)) for j, u in enumerate(ch)]
    G, Em, C, Am, B7, D7 = ["G4", "B4", "D5", "F#5"], ["E4", "G4", "B4", "D5"], ["C4", "E4", "G4", "B4"], ["A3", "C4", "E4", "G4"], ["B3", "D#4", "A4", "F#4"], ["D4", "F#4", "A4", "C5"]
    # 平気な顔：ト長調。無邪気な機械の口笛
    TH = ["D5!/.5 B4/.25 D5/.25 G5/.75 F#5~/.25 E5/.5 D5/.5 B4/1", "E5!/.5 C5/.25 E5/.25 A5/.75 G5~/.25 F#5/.5 E5/.5 D5/1"]
    BL = ["G2/.5 -/.25 D3~/.25 G2/.5 B2/.5 C3/.5 -/.25 G2~/.25 E3/.5 C3~/.5", "A2/.5 -/.25 E3~/.25 A2/.5 C3/.5 D3/.5 -/.25 A2~/.25 F#2/.5 A2/.5"]
    lead(s0, s1, TH, end="D5/.25 E5/.25 F#5!/.25 -/.25"); bass(s0, s1, BL); arp(s0, s1, [G, C, Am, D7], vel=46)
    for i, t in enumerate(m.evs("twitch")):                 # 眉がぴくっ：本物のサーボ＋同じ音が二度つまずく
        hit(m, "mach", ["p04_servo2", "p04_servo7"][i % 2], t, 0, pan=.35, rate=1.3 - .12 * i); [m.put("lead", pulse([f("F#5", i)], .03, .125, .55), t + q * .045, pan=.3) for q in range(3)]
    # 走査：拍が消え、読み取りの駆動音と上がっていくアルペジオ。当たりの半拍前に電源が落ちたように切れる
    k = 0; t = sa
    while t < cut - .03: u = (t - sa) / (cut - sa); m.put("arp", pulse([f(["E4", "G4", "Bb4", "D5"][k % 4], 12 * (k // 8) + u * 5)], .05, .125 + .25 * u, .45 + .5 * u, dec=.08), t, pan=.8 * math.sin(k * .7)); t += B / 4 * (1 - .45 * u); k += 1
    chord(sa, ["E3", "Bb3", "D4", "G4"], cut - sa, .7); m.put("bass", trib(hz("E2"), cut - sa, .7, slide=7), sa); m.foley("mach", "p04_scanner", sa, -4, 0, 1.0, dur=cut - sa, fade=(.03, .02)); hit(m, "mach", "p04_btn1", sa, 2, pan=-.3); m.foley("mach", "p04_servo1", sa + .12, -2, .4, .9); m.foley("mach", "p04_servo4", cut - .02, -6, -.2)
    # 判定：低い一打＋レシートが一気に出る
    def boom(t, g=0, low="E1"):
        n = int(.5 * SR); u = np.arange(n) / SR; m.put("hit", np.tanh(np.sin(2 * np.pi * np.cumsum(hz(low) * (1 + 3.2 * np.exp(-u / .03))) / SR) * 2) * np.exp(-u / .17) * .55, t, g)
    boom(slam); chord(slam, ["E3", "Bb3", "D4", "F#4", "C5"], B * .8, 1.5); hit(m, "hit", "p04_balloon", slam, -5, rate=.62); hit(m, "hit", "p04_key2", slam, -3, rate=.7); m.foley("mach", "p04_printer2", slam + B * .5, -3, .25, 1.0, dur=None, cut=(0, max(.3, b(s2) - slam - B * .75)), fade=(.01, .05)); hit(m, "hit", "p04_ding", slam + .005, -13, rate=.75, fade=(.002, .8))
    e = math.ceil(slam / B * 2 + 1) / 2; bass(e, s2, ["E2!/.5 -/.25 E2~/.25 Bb2/.5 A2/.5"], leg=.6); lead(e, s2, ["-/.5 Bb4/.25 A4/.25 G4/.5 E4/.5"], end="E5/.125 F#5/.125 G5/.125 A5/.125 B5!/.25 -/.25"); arp(e, s2, [["E4", "G4", "Bb4", "D5"]], vel=44)
    # 再生が止まらない：ホ短調。回るたびに声部が一つ増える
    lead(s2, s3 - 1, ["E5!/.25 E5~/.25 G5/.25 E5/.25 B5!/.5 A5/.25 G5/.25 F#5/.25 F#5~/.25 A5/.25 F#5/.25 D5!/.5 B4/.5", "C5!/.25 C5~/.25 E5/.25 C5/.25 G5!/.5 F#5/.25 E5/.25 D#5/.25 D#5~/.25 F#5/.25 A5/.25 B5!/.5 F#5/.5"])
    bass(s2, s3 - 1, ["E2/.25 E3~/.25 E2/.25 E3~/.25 E2/.25 E3~/.25 G2/.25 E3~/.25 D2/.25 D3~/.25 D2/.25 D3~/.25 D2/.25 D3~/.25 F#2/.25 D3~/.25", "C2/.25 C3~/.25 C2/.25 C3~/.25 C2/.25 C3~/.25 E2/.25 C3~/.25 B1/.25 B2~/.25 B1/.25 B2~/.25 B1/.25 B2~/.25 D#2/.25 B2~/.25"], leg=.8); arp(s2, s3, [Em, D7, C, B7], vel=58, tr=12)
    for i, t in enumerate(m.evs("orbit_pop")): hit(m, "key", ["p04_btn2", "p04_key1", "p04_bub4", "p04_key4", "p04_btn1", "p04_snap3"][i % 6], t, 5, pan=.85 * math.sin(i * 1.9 + .6), rate=1.1 + .05 * i); m.put("lead", pulse([f(u, 12) for u in (Em, D7, C)[i // 2 % 3][: 3]], .16, .25, .5 + .05 * i, dec=.09, rate=50), t, pan=.8 * math.sin(i * 1.9 + .6))
    for i, t in enumerate(ticks(m)): hit(m, "key", ["p04_key1", "p04_key3", "p04_key5", "p04_key2", "p04_key4"][i % 5], t, -8 + i * .3, pan=.5 * math.sin(i * 1.3), rate=.95 + .02 * i, cut=(0, .14), fade=(.001, .04))
    a, z = m.ev("bars"); mid = s3 - 1; m.put("lead", pulse([hz("B5")], z - a, .25, .6, slide=-30), a); m.foley("mach", "whoosh_mid", a, -3, -.2); hit(m, "key", "p04_servo7", a, 0, pan=.4); bass(mid, s3, ["B1/.5 -/.25 D#2/.25"])
    # 判定三つ：電卓の一打 → 和音 → 受付のベル。間は空ける
    CH = [["C4", "E4", "G4", "B4", "D5"], ["A3", "C4", "Eb4", "G4", "B4"], ["D4", "G4", "A4", "C5", "E5"]]; [m.put("bass", trib(hz(p), d, v / 90), t) for t, p, d, v in by_card(m, s3, s4, [("B1/.75 B2~/.25", "F#2/.5 A2/.5"), ("C2/.75 C3~/.25", "G2/.5 E2/.5"), ("A1/.75 A2~/.25", "Eb2/.5 G2/.5"), ("D2/.75 D3~/.25", "A2/.5 F#2/.5")], 84, .72)]
    for q in range(s3, s4): arp(q, q + 1, [([B7] + CH)[min(sum(c <= b(q) + .05 for c in m.evs("card")), 3)][:4]], per=1, vel=40)
    for i, t in enumerate(m.evs("card")): boom(t, -5 + i, ["C2", "A1", "D2"][i % 3]); chord(t, CH[i % 3], B * .55, 1.3); hit(m, "hit", ["p04_key4", "p04_key2", "p04_btn2"][i % 3], t, -3, rate=.8, pan=[-.3, .3, 0][i % 3]); hit(m, "mach", ["p04_servo6", "p04_servo8", "p04_servo7"][i % 3], t - B * .45, -5, pan=[-.6, .6, -.6][i % 3], rate=1.15, cut=(0, .24), fade=(.004, .04)); hit(m, "key", "p04_ding", t + B * .25, -8, pan=[-.2, .2, 0][i % 3], rate=[1.0, .89, 1.12][i % 3], cut=(0, .9), fade=(.002, .6))
    a, z = m.ev("iris"); m.put("lead", pulse([hz("D6")], z - a, .125, .35, slide=-24), a); m.hits.append((a, "power down")); m.foley("mach", "p04_servo8", a + .02, -4, 0, .8)
    # 日常：主題が小さく戻る。文字は一字ごとに電卓のキーと音階、うなずきはサーボ、最後にベルが一つ
    lead(s4, N - 1, ["G5!/1 F#5/.25 E5/.25 D5/.5 E5/.5 G5/.5 B4/1", "C5/.5 E5/.5 A5!/.75 G5/.25 F#5/.5 E5/.5 D5/1"], end="A5/.25 G5/.25 F#5/.25 D5/.25"); bass(s4, N - 1, BL, end="D3/.5 D2/.5"); arp(s4, N - 1, [G, C, Am, D7], vel=46); chord(b(s4), ["B3", "D4", "F#4", "A4"], B * 1.8, .7)
    for i, t in enumerate(m.evs("type")): hit(m, "key", ["p04_key1", "p04_key3", "p04_key5"][i % 3], t, -4 + .3 * i, pan=-.5 + .09 * i, rate=1.15 + .03 * i, cut=(0, .12), fade=(.001, .04)); m.put("arp", pulse([hz(["G5", "A5", "B5", "D6", "E6", "G6", "B5", "D6", "E6", "G6", "A6", "B6"][i % 12])], .06, .25, .5, dec=.05), t, pan=-.6 + .1 * i)
    hit(m, "mach", "p04_servo1", m.ev("shrink"), -6, rate=1.3); t = m.ev("nod"); hit(m, "mach", "p04_servo6", t, -1, rate=1.0, cut=(0, .2)); hit(m, "mach", "p04_servo6", t + B * .5, -3, rate=.82, cut=(0, .22))
    boom(b(N - 1), -4, "G1"); chord(b(N - 1), ["G3", "B3", "D4", "F#4", "A4"], B * .45, 1.2); hit(m, "hit", "p04_ding", b(N - 1), -4, fade=(.002, .7)); m.put("lead", pulse([hz("G5")], B * .4, .25, .8), b(N - 1))
    # 電子ドラム：平気＝軽い、回る＝四つ打ち、候補＝半分の速さ
    d = []; HT = KIT["hat"]
    for i in range(s0 * 4, s1 * 4): d += [(b(i / 4), HT, 74 - 26 * (i % 2) - 10 * (i % 4 == 0))] + ([(b(i / 4), KIT["kick"], 96)] if i % 8 in (0, 5) else []) + ([(b(i / 4), KIT["stick"], 88)] if i % 8 == 4 else [])
    for i in range(int(e * 4), s2 * 4): d += ([(b(i / 4), KIT["kick"], 100)] if i % 8 in (0, 3) else []) + ([(b(i / 4), KIT["clap"], 86)] if i % 8 == 4 else []) + [(b(i / 4), HT, 50 + 14 * (i % 2 == 0))]
    for i in range(s2 * 4, mid * 4): d += ([(b(i / 4), KIT["kick"], 112)] if i % 4 == 0 else []) + ([(b(i / 4), KIT["snare"], 100), (b(i / 4), KIT["clap"], 74)] if i % 8 == 4 else [(b(i / 4), KIT["snare"], 34)] if i % 16 in (7, 13) else []) + [(b(i / 4), HT if i % 4 != 2 else KIT["open"], [70, 44, 64, 50][i % 4])]
    d += [(b(mid + i / 6), KIT["snare"], 60 + 9 * i) for i in range(6)] + [(b(s2), KIT["crash"], 74), (b(s4), KIT["crash"], 52)]
    for i in range(s3 * 4, s4 * 4): d += ([(b(i / 4), KIT["kick"], 98)] if i % 16 in (0, 6, 11) else []) + ([(b(i / 4), KIT["clap"], 88)] if i % 16 == 8 else []) + ([(b(i / 4), HT, 58 - 18 * (i % 4 == 2))] if i % 2 == 0 else [])
    for i in range(s4 * 4, (N - 1) * 4): d += [(b(i / 4), HT, 60 - 24 * (i % 2))] + ([(b(i / 4), KIT["kick"], 88)] if i % 8 in (0, 5) else []) + ([(b(i / 4), KIT["stick"], 82)] if i % 8 == 4 else [])
    m.kit("drum", d, kit=25, human=.0015); m.kit("drum", [(t, k, v - 18) for t, k, v in d if k in (KIT["kick"], KIT["snare"])], kit=24, gain=-4, human=.001)
    m.master = dict(target=-14, voice_space=("booth", -20))


# ---------------------------------------------------------------- C 親友のツッコミ（シティポップ）
def C(m):
    b, B = m.b, m.beat; s0, s1, s2, s3, s4, N = bars(m); slam = m.ev("slam"); sa, sz = m.ev("scan"); sw = .035; cut = slam - B * .45
    m.bus("rho", "music", level=-21.5, fx=[pb.HighpassFilter(130), pb.PeakFilter(380, -2.5, 1), pb.HighShelfFilter(4500, 4), pb.Chorus(.8, .22, 8, 0, .4), pb.Compressor(-22, 2, 15, 160)], send={"plate": -12}, width=1.3, duck=-7)
    m.bus("gtr", "music", level=-24, fx=[pb.HighpassFilter(320), pb.PeakFilter(2400, 2, .8), pb.Compressor(-22, 3, 4, 80), pb.Chorus(1.1, .15, 6, 0, .3)], send={"room": -11, "plate": -17}, pan=-.5, duck=-7); m.bus("gtr2", "music", level=-26, fx=[pb.HighpassFilter(320), pb.Chorus(.6, .2, 9, 0, .4)], send={"plate": -12}, pan=.5, duck=-7)
    m.bus("bass", "music", level=-20, fx=[pb.HighpassFilter(36), pb.Compressor(-20, 3.5, 12, 110), pb.PeakFilter(900, 2, .8), pb.LowpassFilter(5000)], duck=-2.5)
    m.bus("drum", "music", level=-19.5, fx=[pb.HighpassFilter(36), pb.Compressor(-16, 2.5, 14, 100), pb.HighShelfFilter(8000, 1.5)], send={"room": -13, "plate": -24}, duck=-3); m.bus("clap", "music", level=-26, fx=[pb.HighpassFilter(400)], send={"plate": -9, "room": -9}, width=1.4, duck=-4)
    m.bus("mel", "music", level=-21.5, fx=[pb.HighpassFilter(250)], send={"plate": -9}, pan=.12, duck=-6); m.bus("str", "music", level=-26, fx=[pb.HighpassFilter(260), pb.LowpassFilter(9000)], send={"hall": -9}, width=1.3, duck=-7)
    m.bus("bub", "sfx", level=-24, fx=[pb.HighpassFilter(140)], send={"plate": -13, "room": -14}); m.bus("hand", "sfx", level=-23, fx=[pb.HighpassFilter(150)], send={"room": -11, "plate": -16})
    CD = {"G": ("G2", ["B3", "D4", "F#4", "A4"]), "F#": ("F#2", ["A3", "C#4", "E4", "B4"]), "B": ("B2", ["A3", "D4", "F#4", "A4"]), "E": ("E2", ["G3", "B3", "D4", "F#4"]), "E9": ("E2", ["G#3", "B3", "D4", "F#4"]), "A": ("A2", ["G3", "B3", "C#4", "F#4"]), "D": ("D2", ["F#3", "A3", "C#4", "E4"]), "Bb": ("Bb2", ["Ab3", "C4", "D4", "G4"])}
    def comp(a, z, prog, per=2, full=True, vel=74):         # 一つの和音を per 拍。食って入る裏のローズ、16 分の刻みギター、跳ねるベース
        R, G, L, Bs = [], [], [], []; q = a; i = 0
        while q < z:
            r, ch = CD[prog[i % len(prog)]]; d = min(per, z - q); nx = CD[prog[(i + 1) % len(prog)]][0]
            for o, ln, v in ((0, .7, 0), (.75, .4, -12), (1.5, .45, -6)):
                if o < d: R += [(b(q + o + (sw if o % .5 else 0)) + j * .006, u, ln * B, vel + v - 3 * j) for j, u in enumerate(ch)]
            if full:
                for k, v in enumerate((60, 34, 82, 40, 0, 74, 38, 66)):
                    if k / 4 < d and v: G += [(b(q + k / 4 + (sw if k % 2 else 0)) + j * .003, midi(u) + 12, B * (.16 if v < 50 else .2), v - 4 * j) for j, u in enumerate(ch[1:])]
            r0 = midi(r); w = midi(nx) - r0; ap = r0 + (w + 1 if w < 0 else w - 1) if w else r0 + 7
            for o, n, ln, v in ((0, r0, .55, 100), (.75, r0, .2, 74), (1, r0 + 12, .2, 88), (1.25, r0, .15, 48), (1.5, r0 + 7, .3, 84), (1.75, ap, .22, 78)):
                if o < d: Bs.append((b(q + o + (sw if o % .5 else 0)), n, ln * B, v))
            q += per; i += 1
        m.play("rho", PRG["rhodes"], R, human=.005, seed=a + 1); m.play("bass", PRG["fingerbass"], Bs, human=.004, seed=a + 2); m.play("bass", PRG["slap"], [n for n in Bs if n[3] > 80], gain=-9, human=.003, seed=a + 3)
        if G: m.play("gtr", PRG["muted"], [(t, p, d, v) for t, p, d, v in G if v < 58], human=.003, seed=a + 4); m.play("gtr", PRG["clean"], [(t, p, d, v) for t, p, d, v in G if v >= 58], human=.003, seed=a + 5)
    def beat(a, z, lvl=1.0, clap=True, fill=True):          # 裏の弱い打ち（ゴースト）と 16 分のハット
        d, c = [], []
        for i in range(a * 4, z * 4):
            t = b(i / 4 + (sw if i % 2 else 0)); q = i - a * 4; last = fill and i >= z * 4 - 3
            if q % 16 in (0, 7, 10): d.append((t, KIT["kick"], 108 if q % 16 == 0 else 90))
            if q % 8 == 4: d.append((t, KIT["snare"], 104)); clap and c.append(t)
            elif q % 16 in (6, 9, 15) and not last: d.append((t, KIT["snare"], 30 + 5 * (q % 3)))
            if last: d.append((t, [KIT["snare"], KIT["htom"], KIT["ltom"]][i % 3], 84 + 6 * (i % 4)))
            d.append((t, KIT["open"] if q % 8 == 2 else KIT["hat"], int([78, 42, 66, 50][q % 4] * lvl)))
        m.kit("drum", d, kit=8, human=.003, seed=a); m.kit("drum", [x for x in d if x[1] in (36, 38) and x[2] > 80], kit=0, gain=-5, human=.002, seed=a + 1)
        for i, t in enumerate(c): hit(m, "clap", ["p04_clap1", "p04_snap4", "p04_clap1", "p04_snap3"][i % 4], t, 0, pan=[-.3, .3][i % 2], rate=[1, 1, 1.07, 1.05][i % 4])
    mel = []
    # 平気な顔：明るく歩く
    comp(s0, s1, ["D", "G"]); beat(s0, s1, .9, True, False); mel += lay(m, s0, s1, ["F#5!/.5 A5/.25 F#5/.25 E5/.5 D5/.25 E5/.25 A5!/1 F#5/.5 D5/.5", "C#6!/.5 A5/.25 F#5/.25 E5/.5 F#5/.5 B5/1 A5/.5 F#5/.5"], 88, .8, swing=sw)
    for i, t in enumerate(m.evs("twitch")): hit(m, "bub", ["p04_bub6", "p04_bub2"][i % 2], t, 1 - i, pan=.35 - .1 * i, rate=1.3 + .2 * i)
    # 翻訳：水の中へ。拍が消え、ローズだけがゆっくり開く → 指パッチンで明るみに出る
    m.play("rho", PRG["rhodes"], [(sa + j * .09, u, cut - sa - j * .09, 72 + 3 * j) for j, u in enumerate(("E3", "B3", "D4", "F#4", "A4", "B4", "D5"))]); m.foley("bub", "p04_bubbles", sa, -2, 0, 1.0, dur=cut - sa, fade=(.05, .06)); m.play("str", PRG["strings"], [(sa, u, cut - sa, 62) for u in ("B4", "D5", "F#5")], cc=[(0, 11, 30), (sa, 11, 30), (cut, 11, 120), (cut + .2, 11, 100)])
    for i in range(6): t = sa + (cut - sa) * (i + .3) / 6.5; m.foley("bub", ["p04_bub1", "p04_bub4", "p04_bub3", "p04_bub5", "p04_bub2", "p04_bub6"][i], t, -5 + i * .5, .7 * math.sin(i * 2.1), .85 + .13 * i)
    hit(m, "hand", "p04_snap3", slam, 3, pan=0); hit(m, "hand", "p04_snap4", slam, -3, pan=-.4, rate=.9); hit(m, "hand", "p04_fizz", slam, -5, pan=.2); m.foley("bub", "p04_chimes", slam - .018, -7, .3, 1.5, cut=(0, 2.2), fade=(.002, 1.2)); e = math.ceil(slam / B * 2 + .5) / 2; r, ch = CD["Bb"]
    m.play("rho", PRG["rhodes"], [(slam, u, B * .9, 104) for u in ch]); m.play("gtr2", PRG["clean"], [(slam + j * .012, midi(u) + 12, B * .8, 96) for j, u in enumerate(ch[1:])]); m.play("bass", PRG["fingerbass"], [(slam, "Bb1", B * .5, 116)]); m.play("bass", PRG["slap"], [(slam, "Bb2", .1, 110)], gain=-6); m.kit("drum", [(slam, KIT["kick"], 118), (slam, KIT["crash"], 84), (slam, KIT["snare"], 104)], kit=8)
    e = int(math.ceil(slam / B + .6)); comp(e, s2, ["A", "Bb"]); beat(e, s2, .9); mel += lay(m, e, s2, ["-/.5 E5/.25 F#5/.25 G5!/.5 E5/.5", "-/.5 C5/.25 D5/.25 F5!/.5 D5/.5"], 84, .75, swing=sw)
    # ずっと再生中：サビの一歩手前。弦が後ろで上がる
    PR = ["G", "F#", "B", "E9", "E", "A"]; comp(s2, s3, PR); beat(s2, s3, 1.0); mel += lay(m, s2, s3, ["-/.5 A5/.25 B5/.25 D6!/.75 B5/.25 A5/.5 F#5/.5 E5/.5 F#5/.5", "-/.25 D5/.25 E5/.25 F#5/.25 A5!/.75 G#5/.25 F#5/.5 E5/.25 D5/.25 B4!/1", "-/.5 G5/.25 A5/.25 B5!/.75 A5/.25 F#5/.5 E5/.5 C#5/.5 E5/.5"], 92, .85, swing=sw)
    st, q = [], s2
    while q < s3: r, ch = CD[PR[(q - s2) // 2 % 6]]; st += [(b(q), midi(u) + 12, min(2, s3 - q) * B * .97, 66) for u in ch[1:]]; q += 2
    m.play("str", PRG["strings"], st, human=.012, cc=[(b(s2) - .01, 11, 70), (b(s3) - .1, 11, 120)])
    for i, t in enumerate(m.evs("orbit_pop")): hit(m, "bub", ["p04_bub3", "p04_bub1", "p04_bub5", "p04_bub4", "p04_bub2", "cork"][i % 6], t, 0, pan=.85 * math.sin(i * 1.9 + .6), rate=.9 + .09 * i); ct = [midi(u) + o_ for u in CD[PR[max(0, int(t / B - s2 + .02)) // 2 % 6]][1] for o_ in (0, 12)]; w = midi(["A4", "B4", "D5", "E5", "F#5", "A5"][i % 6]); m.play("mel", PRG["vibes"], [(t, min(ct, key=lambda q: abs(q - w)), .18, 74 + 2 * i)], gain=-3)   # 目当ての高さにいちばん近い、その和音の音
    a, z = m.ev("count"); m.foley("hand", "p04_riffle", a, -5, 0, 1.0, cut=(.3, 1.66), dur=z - a, fade=(.03, .04)); m.hits.append((a, "riffle"))
    for i, t in enumerate(ticks(m)): i % 2 or m.foley("hand", ["p04_card4", "p04_card3", "p04_card1"][i // 2 % 3], t - [.018, .034, .03][i // 2 % 3], -11 + .4 * i, .6 * math.sin(i), 1.5 + .03 * i, cut=[(0, .1), (.075, .2), (0, .1)][i // 2 % 3], fade=(.001, .04))
    hit(m, "hand", "whoosh_air", m.ev("bars")[0], -4)
    # 候補三枚：バンドが止まって、一枚ごとにキメ。間は指パッチンとベースだけ
    cards = m.evs("card"); KM = [CD["G"], CD["Bb"], CD["A"]]; WK = by_card(m, s3, s4, [("E2/.75 E3/.25", "B2/.5 F#2/.5"), ("G2/.75 G3/.25", "D3/.5 B2/.5"), ("Bb2/.75 Bb3/.25", "F2/.5 G#2/.5"), ("A2/.75 A3/.25", "E2/.5 G2/.5")], 92, .5); WK = [w for w in WK if all(abs(w[0] - c) > .1 for c in cards)]; m.play("bass", PRG["fingerbass"], WK); m.play("bass", PRG["slap"], WK, gain=-9)
    for i, t in enumerate(cards):
        r, ch = KM[i % 3]; m.play("rho", PRG["rhodes"], [(t, u, B * .4, 100) for u in ch]); m.play("gtr2", PRG["clean"], [(t + j * .008, midi(u) + 12, B * .35, 92) for j, u in enumerate(ch[1:])]); m.play("bass", PRG["fingerbass"], [(t, r, B * .35, 114)]); m.play("bass", PRG["slap"], [(t, r, .1, 108)], gain=-7); m.kit("drum", [(t, KIT["kick"], 112), (t, KIT["snare"], 92), (t, KIT["splash"], 66)], kit=8)
        hit(m, "hand", ["p04_card1", "p04_card3", "p04_card2"][i % 3], t, 0, pan=[-.35, .35, 0][i % 3]); m.foley("hand", ["whoosh_quick", "whoosh_short", "whoosh_air"][i % 3], t - .2, -10, [-.7, .7, -.7][i % 3]); mel += [(t + B * .25 * q, midi(u), B * .22, 82 + 5 * q) for q, u in enumerate((["D5", "F#5", "A5"], ["D5", "F5", "Ab5"], ["E5", "F#5", "B5"])[i % 3])]
    for i in range((s4 - s3) * 2): t = b(s3 + i / 2 + .5); i % 2 and all(abs(t - c) > .1 for c in cards) and t < b(s4) - .1 and hit(m, "clap", ["p04_snap2", "p04_snap3", "p04_snap4"][i % 3], t, 2, pan=[-.25, .25][i // 2 % 2]); 
    m.kit("drum", [(b(s3 + i / 4 + (sw if i % 2 else 0)), KIT["hat"], 34 + 22 * (i % 4 == 2)) for i in range((s4 - s3) * 4)] + [(b(s4 - 1 + i / 4), [38, 38, 50, 43][i], 66 + 12 * i) for i in range(4)], kit=8)
    a, z = m.ev("iris"); m.foley("bub", "p04_bubbles", a, -8, 0, 1.3, cut=(1.5, 2.5), dur=max(.3, z - a), fade=(.03, .1)); m.hits.append((a, "bubbles"))
    # 笑って話そう：主題が帰って、長七の和音にきらっと
    comp(s4, N - 1, ["G", "A"], vel=78); beat(s4, N - 1, 1.0, True, True); mel += lay(m, s4, N - 1, ["F#5!/.5 A5/.25 B5/.25 D6!/.5 C#6/.25 A5/.25 B5/.5 A5/.25 F#5/.25"], 92, .85, swing=sw, end="E5/.25 F#5/.25 A5/.25 C#6/.25"); m.play("str", PRG["strings"], [(b(s4), u, (N - 1 - s4) * B * .97, 66) for u in ("F#5", "A5", "B4")])
    for i, t in enumerate(m.evs("type")): m.play("mel", PRG["vibes"], [(t, ["D5", "E5", "F#5", "A5", "B5", "D6", "F#5", "A5", "B5", "D6", "E6", "F#6"][i % 12], .2, 58 + 2 * i)], gain=-5, human=0); m.hits.append((t, "vibes")); i % 2 or hit(m, "bub", ["p04_bub2", "p04_bub4", "p04_bub6"][i // 2 % 3], t, -7, pan=-.4 + .07 * i, rate=1.4 + .04 * i)
    hit(m, "bub", "p04_bub5", m.ev("shrink"), -4, rate=.8); hit(m, "hand", "p04_snap2", m.ev("nod"), 0, pan=.2); T = b(N - 1); m.play("rho", PRG["rhodes"], [(T + j * .012, u, B * 1.5, 92) for j, u in enumerate(("D3", "F#3", "A3", "C#4", "E4"))]); m.play("bass", PRG["fingerbass"], [(T, "D2", B * .9, 108)]); m.play("gtr2", PRG["clean"], [(T + j * .02, u, B, 84) for j, u in enumerate(("F#4", "A4", "C#5", "E5"))]); m.kit("drum", [(T, KIT["kick"], 104), (T, KIT["crash"], 62)], kit=8); mel += [(T, midi("A5"), B, 92), (T + B * .25, midi("E6"), B * .7, 76)]; hit(m, "hand", "p04_snap4", T + B * .5, -2, pan=-.2); m.foley("bub", "p04_chimes", T, -8, .3, 1.6, cut=(0, .8), fade=(.002, .4))
    m.play("mel", PRG["glock"], mel, human=.005, gain=-6); m.play("mel", PRG["vibes"], [(t, p - 12, d * 1.1, v) for t, p, d, v in mel], human=.006); m.play("mel", PRG["rhodes"], [(t, p - 12, d, v - 6) for t, p, d, v in mel], gain=-3, human=.006)
    for k in ("rho", "gtr2", "mel", "bass", "bub"): m.ride(k, [(0, 0), (T + B * .35, 0), (m.D, -22)])   # 最後の和音は拍の中で自然に消す
    m.master = dict(target=-14, voice_space=("room", -20))
