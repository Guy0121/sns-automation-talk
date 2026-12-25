"""P04 本音翻訳機。「平気」→ 翻訳機の走査 → 本音がドン → 頭の中で回り続ける → 理由の候補 3 枚 → 日常へ。
A どたばた喜劇＝マリンバ・ピチカート・クラリネット・ウッドベースの小編成。走査はハープと弦のさざ波、当たりは低い一打。回る場面はマリンバ 1 本に絞って語りを空ける
B 真顔の翻訳機＝柔らかいシンセ（倍音を足して作るので耳に刺さらない）・ローズ・丸い電子ベース・静かなリズムマシン。効果音は機械のボタン 4 回だけ
C 親友のツッコミ＝シティポップ。「翻訳します」で全部止めてローズ 1 台まで落とし、当たりの後は半分の速さ、回る場面で戻る。効果音は指パッチンと札だけ
乾いた擦れ・笛のような音・泡の電子音は使わない（2026-12-25、聞き比べの講評）。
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


def loose(m, ns, seed=1, jit=.007, vj=6):                   # 人の手：同時の音は一緒にずれ、強弱はゆっくり波打つ
    r = np.random.default_rng(seed); o = []; last = -9; d = g = 0
    for t, p, L, v in sorted(ns, key=lambda q: q[0]):
        if t - last > .02: d = r.normal(0, jit); g = r.normal(0, vj) + 4 * math.sin(2 * np.pi * t / (m.beat * 7)); last = t
        o.append((max(0, t + d), p, L * r.uniform(.9, 1.15), int(np.clip(v + g, 20, 118))))
    return o


def cue(m, bus, t, notes, v=74, gap=.09, L=.9):             # 話を助ける小さな合図：カリンバとチェレスタを重ねた柔らかい音
    ns = [(t + gap * i, u, L, v - 5 * i) for i, u in enumerate(notes)]; m.play(bus, PRG["kalimba"], ns, human=.002); m.play(bus, PRG["celesta"], ns, human=.002, gain=-5); m.hits.append((t, "cue"))


# ---------------------------------------------------------------- A どたばた喜劇
def A(m):
    b, B = m.b, m.beat; s0, s1, s2, s3, s4, N = bars(m); slam = m.ev("slam"); sa, sz = m.ev("scan"); Sb = slam / B
    m.bus("cl", "music", level=-21, fx=[pb.HighpassFilter(150), pb.PeakFilter(1800, -2.5, .8), pb.HighShelfFilter(4500, -4)], send={"studio": -11, "hall": -18}, pan=-.16, duck=-6)
    m.bus("fag", "music", level=-28, fx=[pb.HighpassFilter(70)], send={"studio": -12}, pan=.3, duck=-5)
    m.bus("pizz", "music", level=-20.5, fx=[pb.HighpassFilter(90)], send={"studio": -9, "hall": -17}, duck=-5)
    m.bus("xylo", "music", level=-21.5, fx=[pb.HighShelfFilter(5000, -3)], send={"studio": -9, "hall": -16}, pan=.28, duck=-6)
    m.bus("bass", "music", level=-22, fx=[pb.LowpassFilter(2200)], send={"room": -14}, duck=-3)
    m.bus("str", "music", level=-24, fx=[pb.HighpassFilter(170)], send={"hall": -9}, duck=-6)
    m.bus("tutti", "music", level=-19.5, fx=["glue"], send={"hall": -11}, duck=-3)
    m.bus("drum", "music", level=-26, fx=[pb.HighpassFilter(45)], send={"room": -11, "hall": -20}, duck=-3)
    m.bus("sfx", "sfx", level=-27, fx=[pb.HighpassFilter(60), pb.LowpassFilter(5000), pb.LowpassFilter(5000)], send={"room": -11}, duck=-4); m.bus("harp", "music", level=-24, fx=[pb.HighpassFilter(140)], send={"hall": -9}, pan=.2, duck=-5)
    # 主題：すまし顔の散歩（C）。クラリネットが歌い、ピチカートが裏を打つ
    TH = ["G4/.5 C5/.5 E5/.5 D5/.25 E5/.25 G5!/.75 E5~/.25 C5/1", "A4/.5 D5/.5 F5/.5 E5/.25 F5/.25 A5!/.75 G5~/.25 E5/1"]
    OOM = ["-/.5 E4+G4/.5 -/.5 E4+G4~/.5", "-/.5 F4+A4/.5 -/.5 F4+B4~/.5"]; BS = ["C2/1 G2/1", "D2/1 G2/1"]; cl, pz, bs, fg, xy, st, dr = [], [], [], [], [], [], []
    cl += lay(m, s0, s1, TH, 84, .82, end="G5!/.5 F#5~/.25 F5~/.25"); pz += lay(m, s0, s1, OOM, 74, .5); bs += lay(m, s0, s1, BS, 88, .6); fg += lay(m, s0, s1, ["C3/.5 -/.5 G2/.5 -/.5"], 72, .5)
    for i, t in enumerate(m.evs("twitch")): pz += [(t, "B5", .1, 84), (t + .012, "C6", .1, 70)]; m.hits.append((t, "pizz"))
    # 走査：全員が息をのむ。弦のさざ波が上がり、木琴が忍び足。当たりの半拍前に消える
    cut = max(sa + .3, slam - B * .42); n8 = np.arange(sa, cut - .02, B / 2); UP = ["B3", "D4", "F4", "Ab4", "B4", "D5", "F5", "Ab5", "B5", "D6"]
    for i, t in enumerate(n8): bs += [(t, 36 + i, .1, 56 + 4 * i)] if i % 2 == 0 else []
    for j, u in enumerate(("B3", "D4", "F4", "Ab4")): st += [(sa + j * .04, u, cut - sa - j * .04, 70)]
    m.play("str", PRG["trem"], st, cc=[(0, 11, 60), (sa, 11, 45), (cut, 11, 82), (cut + .1, 11, 90)])
    n = 9; hp = [(sa + (cut - sa) * .97 * (j / n) ** .82, UP[j], B * 1.5, 52 + 5 * j) for j in range(n)]; m.hits.append((sa, "harp"))    # 走査の光に合わせてハープが上がる
    # 当たり：全員の一打＋ゴムのびよん
    def stab(t, root, ch, v=112, L=.28, low=True):         # low=False：ティンパニとピアノの低音を重ねない（濁らせない）
        m.play("tutti", PRG["strings"], [(t, u, L, v) for u in ch] + [(t, midi(u) + 12, L, v - 14) for u in ch[1:]], human=.008, seed=int(t * 100)); low and m.play("tutti", PRG["grand"], [(t, midi(root) - 12, .6, v - 14), (t + .006, root, .6, v - 24)], gain=-4, human=.005); low and m.play("tutti", PRG["timpani"], [(t, root, .8, min(127, v + 6))], gain=-1, human=.002)
        m.play("tutti", PRG["pizz"], [(t + .004, u, L, v - 8) for u in ch], gain=1, human=.006)
    stab(slam, "C2", ["C4", "Eb4", "F#4", "A4", "C5"], 112, .3, low=False); bs.append((slam, "C2", .3, 104)); hit(m, "sfx", "r04_wood5", slam, 3, rate=.95)   # 低音はウッドベース 1 本だけ。乾いた木の一打で締める
    for i, u in enumerate(("C6", "B5", "A5", "F#5", "Eb5", "C5", "A4", "F#4", "Eb4", "C4")): xy.append((slam + .17 + i * (.05 + .003 * i), u, .14, 80 - 4 * i))
    # うろたえ：低いファゴットの「しまった」→ 次の場面へ駆け出す
    e = math.ceil(Sb * 2 + 1.6) / 2; fg += lay(m, e, s2, ["Eb3!/.5 D3/.5 Db3/.5 C3/.5", "F#3!/.5 F3/.5 Eb3/.5 C3/.5"], 82, .5); st2 = [(b(e), u, (s2 - e) * B - .1, 60) for u in ("C4", "Eb4", "F#4")]; xy += lay(m, s2 - 1, s2, ["G4/.25 A4/.25 B4/.25 D5!/.25"], 82, .5)
    # 回り続ける一言：ハ短調のかけっこ。2 拍ごとに調が上がっていく
    UPK = lambda k: [0, 1, 2, 3, 5, 6, 7, 8, 10, 11, 12][min(k, 10)]; mid = s3 - 1
    xy += lay(m, s2, mid, ["C5!/.25 D5~/.25 Eb5/.5 F5/.25 Eb5~/.25 -/.5", "G5!/.25 F5~/.25 Eb5/.5 D5/.25 B4~/.25 -/.5"], 74, .7, step=lambda k: UPK(k // 1)); cl += lay(m, s2, mid, ["G4/2", "Eb4/2"], 58, .8, step=UPK)
    bs += lay(m, s2, mid, ["C2/.5 G2~/.5 Eb2/.5 G2~/.5"], 92, .5, step=UPK); pz += lay(m, s2, mid, ["-/.5 G4+Eb4/.5 -/.5 G4+Eb4~/.5"], 66, .4, step=UPK)
    for i, t in enumerate(m.evs("orbit_pop")): k = UPK(max(0, int((t / B - s2) / 2 + .02))); pz += [(t, midi(["C5", "Eb5", "G5", "Eb5", "G5", "C6"][i % 6]) + k, .14, 78 + 3 * i)]; m.hits.append((t, "pizz")); i % 2 or hit(m, "sfx", "cork", t, -7 + i, pan=.7 * math.sin(i * 1.9 + .6), rate=1 + .07 * i)      # 言葉が一つ飛び出すたびに、はじく音
    hit(m, "sfx", "r04_wood5", m.ev("count")[0], -8, rate=1.3)
    a, z = m.ev("bars"); xy += [(b(mid) + i * B / 8, midi("G4") + i * 2, .1, 62 + 4 * i) for i in range(8)]; bs += [(b(mid), "G2", .3, 100)]; hp += [(a + i * .045, u, B, 54 + 4 * i) for i, u in enumerate(("G4", "B4", "D5", "F5", "G5"))]; m.hits.append((a, "harp"))
    # 理由の候補：札が滑り込むたびに一打。見栄＝きらきら、不安＝ふるえ、守る＝行進の太鼓
    cards = m.evs("card"); CH = [("F2", ["F4", "A4", "C5", "E5"]), ("D2", ["F4", "Ab4", "B4", "D5"]), ("G2", ["F4", "B4", "D5", "G5"])]
    pz += by_card(m, s3, s4, [("E4!/.5 G4/.5", "B4/.5 G4/.5"), ("F4!/.5 A4/.5", "C5/.5 A4/.5"), ("F4!/.5 Ab4/.5", "B4/.5 Ab4/.5"), ("F4!/.5 B4/.5", "D5/.5 B4/.5")], 70, .4); fg += by_card(m, s3, s4, [("C3/.5 -/.5", "G2/.5 -/.5"), ("F2/.5 -/.5", "C3/.5 -/.5"), ("D3/.5 -/.5", "Ab2/.5 -/.5"), ("G2/.5 -/.5", "D3/.5 -/.5")], 74, .4); bs += by_card(m, s3, s4, [("C2/1", "G2/1"), ("F2/1", "C2/1"), ("D2/1", "Ab2/1"), ("G2/1", "D2/1")], 80, .5)
    for i, t in enumerate(cards):
        r, ch = CH[i % 3]; hit(m, "sfx", "p04_card2", t, -7, pan=[-.3, .3, 0][i % 3], rate=[1, .94, 1.05][i % 3], fade=(.006, .1)); stab(t, r, ch, 76 + 6 * i, .16)
    t1, t2, t3 = cards[:3]; xy += [(t1 + .08 + i * .055, u, .1, 80 - 3 * i) for i, u in enumerate(("F5", "A5", "C6", "E6", "C6", "A5", "F5"))]; m.play("str", PRG["trem"], st2 + [(t2, u, min(t3 - t2 - .08, B * 1.6), 84) for u in ("Ab4", "B4", "D5")] + [(b(s3), u, max(.2, t1 - b(s3) - .1), 50) for u in ("A4", "C5")], gain=-2)
    dr += [(t3 + i * B / 4, KIT["snare"], 44 - 6 * (i % 2) + 3 * i) for i in range(6) if t3 + i * B / 4 < b(s4) - B * .4]
    # 日常へ：主題が弦に包まれて帰ってくる。文字は鉄琴の駆け上がり、うなずきは低い二音
    a, z = m.ev("iris"); hp += [(a + (z - a) * i / 7, u, B * 1.5, 72 - 4 * i) for i, u in enumerate(("E6", "C6", "A5", "G5", "E5", "D5", "C5"))]; m.hits.append((a, "harp"))
    cl += lay(m, s4, N - 1, ["E5!/1 D5/.25 C5/.25 D5/.5 A4/.5 D5/.5 F5/.5 E5/.5", "G5!/1 E5/.5 C5/.5 F5/.5 A4/.5 D5/.5 B4/.5"], 80, .92, end="D5/.5 B4/.5"); pz += lay(m, s4, N - 1, OOM, 64, .5); bs += lay(m, s4, N - 1, BS, 80, .6, end="G2/.5 B2/.5")
    m.play("str", PRG["strings"], [(b(k), u, min(2, N - 1 - k) * B * .96, 62) for k in range(s4, N - 1, 2) for u in (("E4", "G4", "C5"), ("F4", "A4", "D5"))[(k - s4) // 2 % 2]], gain=1, human=.012)
    m.bus("bell", "music", level=-26, send={"hall": -9}, pan=.1, duck=-4); m.play("bell", PRG["celesta"], [(t, u, .3, 66 + 2 * i) for i, (t, u) in enumerate(zip(m.evs("type"), "C5 D5 E5 G5 A5 C6 E5 G5 A5 C6 D6 E6".split()))], human=.002)
    m.hits += [(t, "celesta") for t in m.evs("type")]; t = m.ev("shrink"); m.hits.append((t, "harp")); t = m.ev("nod"); fg += [(t, "G2", .14, 92), (t + B / 2, "C3", .2, 88)]; m.hits.append((t, "bassoon"))
    stab(b(N - 1), "C2", ["C4", "E4", "G4", "C5"], 92, .22); xy += [(b(N - 1), "C6", .2, 96), (b(N - 1), "E5", .2, 84)]; m.kit("drum", [(b(N - 1), KIT["tri"], 48)]); hp += [(b(N - 1) + j * .024, u, B * 2, 78 - 2 * j) for j, u in enumerate(("C3", "G3", "E4", "G4", "C5", "E5", "G5"))]
    # 太鼓：足ぶみは軽く、かけっこは列車のように
    dr += [(b(k), KIT["pedal"], 62) for k in range(s0, s1)] + [(b(k + .5), KIT["stick"], 58 + 8 * (k % 2)) for k in range(s0, s1)] + [(b(k + .5), KIT["stick"], 52) for k in range(s4, N - 1)]
    dr += [(b(s2 + i / 4), KIT["brush"] if i % 4 != 2 else KIT["snare"], [40, 22, 56, 26][i % 4]) for i in range((mid - s2) * 4)] + [(b(k), KIT["kick"], 74) for k in range(s2, mid)] + [(b(s2), KIT["ride"], 50), (b(s3), KIT["ride"], 44), (b(s4), KIT["tri"], 58)]
    dr += [(b(mid) + i * B / 6, KIT["snare"], 30 + 6 * i) for i in range(6)]
    m.kit("drum", dr, kit=40); m.play("cl", PRG["clarinet"], [(t + .012, p, d * 1.05, v - 14) for t, p, d, v in cl], human=.014, seed=6); m.play("xylo", PRG["marimba"], [(t, p, d, v - 6) for t, p, d, v in cl if not b(s2) - .02 <= t < b(s3) - .05], human=.010, seed=7)
    m.play("fag", PRG["bassoon"], [(t, p, d, v - 12) for t, p, d, v in fg], human=.012); pz, xy = loose(m, pz, 3), loose(m, xy, 5); m.play("pizz", PRG["pizz"], pz, human=.006); m.play("pizz", PRG["nylon"], pz, human=.006, gain=-9, seed=8); m.play("xylo", PRG["marimba"], xy, human=.004); m.play("harp", PRG["harp"], hp, human=.006); m.play("bass", PRG["pizz"], [(t, p + 12, d, v) for t, p, d, v in [(q[0], midi(q[1]), q[2], q[3]) for q in bs]], gain=-6); m.play("bass", PRG["upright"], bs, human=.009)
    for k in ("tutti", "harp", "xylo", "drum", "bass"): m.ride(k, [(0, 0), (b(N - 1) + B * .3, 0), (m.D, -20)])
    m.master = dict(target=-14, voice_space=("room", -20))


# ---------------------------------------------------------------- B 真顔の翻訳機（柔らかいシンセとリズムマシン）
def soft(f, d, cut=1400, cut2=None, tau=.12, att=.004, rel=.06, dec=None, odd=False, det=3.0, seed=0):
    """倍音を一つずつ足して作る柔らかいシンセ。cut＝明るさ（Hz）の始まり、cut2＝落ち着く先、tau＝暗くなる速さ、dec＝音量の減り、odd＝中空の音色、det＝左右のずれ（セント）"""
    n = int((d + rel) * SR); t = np.arange(n) / SR; c = (cut2 or cut) + (cut - (cut2 or cut)) * np.exp(-t / tau); r = np.random.default_rng(seed); o = np.zeros((n, 2))
    for k in range(1, 40, 2 if odd else 1):
        if k * f > 9000: break
        g = np.exp(-(k - 1) * f / c) / k ** .8; q = r.uniform(0, 2 * np.pi)
        for ch in (0, 1): o[:, ch] += g * np.sin(2 * np.pi * k * f * 2 ** ((ch - .5) * det * 2 / 1200) * t + (q if k > 1 else 0) + ch * .3 * (k > 1))
    e = (1 - np.exp(-t / att * 2)) * np.where(t < d, 1, np.maximum(0, 1 - (t - d) / rel) ** 2) * (np.exp(-t / dec) if dec else 1); return o * e[:, None] * .3


def thump(low=48, d=.32, click=.0, top=2.4, tau=.028):     # 丸い電子の一打（下がる正弦波だけ）
    n = int(d * 2.2 * SR); u = np.arange(n) / SR; return np.tanh(np.sin(2 * np.pi * np.cumsum(low * (1 + top * np.exp(-u / tau))) / SR) * 1.3) * np.exp(-u / (d * .42)) * np.minimum(1, u / .002) * np.minimum(1, (n / SR - u) / .03) * .6


def B(m):
    b, B = m.b, m.beat; s0, s1, s2, s3, s4, N = bars(m); slam = m.ev("slam"); sa, sz = m.ev("scan"); cut = slam - B * .45; mid = s3 - 1; R = np.random.default_rng(11); T = b(N - 1)
    m.bus("lead", "music", level=-20.5, fx=[pb.HighpassFilter(200), pb.LowpassFilter(5200), pb.Delay(B * .75, .2, .14), pb.Chorus(.5, .1, 8, 0, .2)], send={"plate": -11, "room": -16}, pan=-.06, duck=-7)
    m.bus("arp", "music", level=-23, fx=[pb.HighpassFilter(220), pb.LowpassFilter(6500)], send={"plate": -10, "room": -14}, width=1.5, duck=-7)
    m.bus("rho", "music", level=-22, fx=[pb.HighpassFilter(140), pb.PeakFilter(420, -2.5, 1), pb.Chorus(.7, .2, 8, 0, .35), pb.Compressor(-22, 2, 15, 160)], send={"plate": -13}, width=1.25, duck=-6)
    m.bus("pad", "music", level=-27, fx=[pb.HighpassFilter(180), pb.LowpassFilter(3600), pb.Chorus(.4, .25, 9, 0, .4)], send={"hall": -9}, width=1.4, duck=-6)
    m.bus("bass", "music", level=-21.5, fx=[pb.HighpassFilter(38), pb.LowpassFilter(1800), pb.Compressor(-20, 2.5, 12, 110)], duck=-2.5)
    m.bus("kick", "music", level=-24, fx=[pb.HighpassFilter(34)], duck=-2); m.bus("drum", "music", level=-28, fx=[pb.HighpassFilter(200), pb.LowpassFilter(7000), pb.LowpassFilter(9000)], send={"room": -11, "plate": -20}, duck=-4)
    m.bus("mach", "sfx", level=-27, fx=[pb.HighpassFilter(140), pb.LowpassFilter(5000), pb.LowpassFilter(6500)], send={"room": -10}, duck=-4); m.bus("cue", "sfx", level=-23.5, fx=[pb.HighpassFilter(300), pb.LowpassFilter(7000)], send={"plate": -9, "room": -14}, pan=.12, duck=-3); m.bus("hit", "sfx", level=-24, fx=[pb.LowpassFilter(2500)], send={"room": -14, "hall": -20}, duck=-2)
    me, rh, vb, bs, ar, pd, kk, dr = [], [], [], [], [], [], [], []; HT, RIM = KIT["hat"], KIT["stick"]
    CD = {"G": ("G1", ["B3", "D4", "F#4", "A4"]), "Em": ("E2", ["G3", "B3", "D4", "F#4"]), "C": ("C2", ["G3", "B3", "D4", "E4"]), "D": ("D2", ["G3", "A3", "C4", "E4"]), "Am": ("A1", ["G3", "B3", "C4", "E4"]), "B7": ("B1", ["A3", "D#4", "F#4", "G4"]), "Gm": ("G1", ["Bb3", "D4", "F4", "A4"]), "Dn": ("D2", ["F#3", "A3", "C4", "E4"])}
    def comp(a, z, prog, per=2, v=66, notes=True, drums=1, arp=1):   # 一つの和音を per 拍。ローズは頭と裏、ベースは跳ねて止まる、はじく音は隙間だけ
        q, i = a, 0
        while q < z - 1e-6:
            r, ch = CD[prog[i % len(prog)]]; d = min(per, z - q); r = midi(r); nx = midi(CD[prog[(i + 1) % len(prog)]][0])
            if notes: rh.extend([(b(q + o) + .007 * j + .006, u, ln * B, v + w - 3 * j) for o, ln, w in ((0, .9, 0), (1.5, .4, -12)) if o < d for j, u in enumerate(ch)])
            bs.extend([(b(q + o), n, ln * B, w) for o, n, ln, w in ((0, r, .6, 96), (.75, r + 12, .18, 66), (1.25, r, .2, 74), (1.5, r + 7, .3, 84), (1.75, nx + (2 if nx <= r else -1), .16, 58)) if o < d])
            if arp: ar.extend([(b(q + o) + .004, midi(ch[k]) + 12, .11 * arp + .03, w) for o, k, w in ((.5, 2, 64), (.75, 1, 46), (1.25, 3, 58), (1.75, 0, 50)) if o < d])
            q += per; i += 1
        for i in range(int(round((z - a) * 4))):
            t = b(a + i / 4) + (.010 if i % 2 else 0)
            if drums and i % 8 in ((0, 5) if drums < 2 else (0, 4)): kk.append((t, 1 if i % 8 == 0 else .75))
            if drums and i % 8 == 4: dr.append((t, RIM, 84))
            if drums and i % 2 == 0 or (drums == 2 and i % 8 == 7): dr.append((t, HT, [46, 0, 60, 0][i % 4] or 30))
    # 平気な顔：同じ音を三回、まじめに言う機械の主題（ト長調）
    TH = ["D5!/.5 D5/.5 D5/.5 B4/.25 A4/.25 B4/.75 D5~/.25 G4/1", "E5!/.5 E5/.5 E5/.5 D5/.25 B4/.25 A4/.75 B4~/.25 D5/1"]
    comp(s0, s1, ["G", "C", "Am", "D"]); me += lay(m, s0, s1, TH, 80, .72)
    for i, t in enumerate(m.evs("twitch")): vb += [(t, ["F#5", "F5"][i % 2], .09, 76 - 6 * i)]; m.hits.append((t, "vibes"))      # 眉がぴくっ：半音ずれるだけ
    # 走査：拍が消え、ボタンを一つ押す音。和音がゆっくり明るくなり、はじく音が一段ずつ上がる。当たりの前に静まる
    hit(m, "mach", "p04_btn1", sa, 0, pan=-.2, rate=.9)
    for j, u in enumerate(("E3", "B3", "D4", "F#4")): x = soft(hz(u), cut - sa + B * .5 - .05, 420, 2100, (cut - sa) * .9, att=.5, rel=.16, det=5, seed=j); m.put("pad", x, sa - B * .5, 7, pan=-.4 + .27 * j)   # 半拍前から重ねて、切れ目を作らない
    n = max(4, int(round((cut - sa) / (B / 2)))); vb += [(sa + (cut - sa) * k / n, ["E4", "B4", "D5", "F#5", "G5", "B5", "D6"][min(k, 6)], .3, 46 + 5 * k) for k in range(n)]; bs += [(sa, "E1", max(.3, cut - sa - .1), 70)]
    rh += [(sa + .012 * j, u, cut - sa - .1, 52 - 2 * j) for j, u in enumerate(("G3", "B3", "D4", "F#4"))]; dr += [(b(s1 + i / 2), HT, 40 - 7 * i) for i in range(4) if b(s1 + i / 2) < cut]; cue(m, "cue", sa + B * .25, ["B5", "E6"], 70)      # 合図 1「翻訳、始めます」。拍は止めずに遠のかせる
    # 本音：丸い低い一打と、ローズのひと和音。あとは半分の速さ
    m.put("hit", thump(41, .5), slam, 2, hit="thump"); hit(m, "hit", "r04_wood6", slam, -8, rate=.62); rh += [(slam + .008 * j, u, B * 1.5, 92 - 4 * j) for j, u in enumerate(("E3", "Bb3", "D4", "F#4", "A4"))]; vb += [(slam + .01, "F#5", B, 78), (slam + .07, "D5", B, 60)]
    e = math.ceil(slam / B * 2 + 1) / 2; bs += lay(m, e, s2, ["E2/.5 -/.5 D2/.5 -/.5", "C2/.5 -/.5 B1/.5 -/.5"], 84, .7); rh += [(b(e + 1), u, B * .8, 54) for u in ("G3", "B3", "D4") if e + 1 < s2]; dr += [(b(k), RIM, 60) for k in range(int(math.ceil(e)), s2) if (k - s1) % 2]
    [m.put("pad", soft(hz(u), b(s2) - b(e) - .12, 520, 900, .8, att=.25, rel=.14, det=5, seed=j), b(e), 1, pan=-.3 + .3 * j) for j, u in enumerate(("E3", "B3", "D4"))]; vb += [(b(s2 - .75 + .25 * i), u, B * .3, 50 + 6 * i) for i, u in enumerate(("E4", "G4", "B4"))]
    # 再生が止まらない：ホ短調。同じ短い句が機械的に回り、二拍ごとに一段ずつ上がる
    PR = ["Em", "Dn", "C", "B7"]; comp(s2, mid, PR, v=54, drums=2, arp=.8); CEL = ["-/.75 B4/.25 E5/.5 B4/.5", "-/.75 A4/.25 F#5/.5 D5/.5", "-/.75 B4/.25 G5/.5 E5/.5", "-/.75 B4/.25 A5/.5 F#5/.5"]; vb += [(t, p, d, v) for t, p, d, v in lay(m, s2, mid, CEL, 58, .7)]
    for k in range(s2, mid, 2): [m.put("pad", soft(hz(u), min(2, mid - k) * B - .06, 700 + 250 * ((k - s2) // 2), att=.18, rel=.16, det=5, seed=j), b(k), 3, pan=-.4 + .27 * j) for j, u in enumerate(CD[PR[(k - s2) // 2 % 4]][1])]
    for i, t in enumerate(m.evs("orbit_pop")): ch = CD[PR[max(0, int(t / B - s2 + .02)) // 2 % 4]][1]; u = midi(ch[[0, 2, 1, 3, 2, 3][i % 6]]) + 12; x = soft(hz(u), .16, 2300, 700, .05, dec=.10, odd=True, seed=i); m.put("arp", x, t, 5 + .5 * i, pan=.65 * math.sin(i * 1.9 + .6), hit="pluck")       # 言葉が飛び出すたびに、和音の中の一音
    m.hits.append((m.ev("count")[0], "groove")); a, z = m.ev("bars"); vb += [(b(mid) + i * B / 4, u, B * .3, 66 - 5 * i) for i, u in enumerate(("B5", "F#5", "D#5"))]; vb.append((a, "B4", .2, 58)); m.hits.append((a, "vibes")); bs += [(b(mid), "B1", B * .9, 84)]
    rh += [(b(mid) + .008 * j, u, (s3 - mid) * B * .97, 56 - 2 * j) for j, u in enumerate(CD["B7"][1])]; dr += [(b(mid + i / 2), HT, 44 - 4 * i) for i in range((s3 - mid) * 2)]; cue(m, "cue", b(mid) + B * .5, ["D#6", "F#6"], 72, B * .25)   # 合図 2「二十七回目」：数え札。和音は次の場面まで残す
    # 判定三つ：ボタン → 低い一打と和音。間は低音と縁打ちだけ
    CH = [("C2", ["E4", "G4", "B4", "D5"]), ("A1", ["Eb4", "G4", "B4", "C5"]), ("D2", ["E4", "G4", "A4", "C5"])]; bs += by_card(m, s3, s4, [("B1/.75 -/.25", "F#2/.5 -/.5"), ("C2/.75 -/.25", "G2/.5 E2/.5"), ("A1/.75 -/.25", "Eb2/.5 -/.5"), ("D2/.75 -/.25", "A2/.5 F#2/.5")], 80, .75); cards = m.evs("card"); rh += [(b(s3) + .008 * j, u, max(.2, cards[0] - b(s3) - .06), 50) for j, u in enumerate(CD["B7"][1])]
    for i, t in enumerate(cards):
        r, ch = CH[i % 3]; nx = (cards + [b(s4)])[i + 1]; hit(m, "mach", "p04_btn2", t, -3, pan=[-.3, .3, 0][i % 3], rate=[1, .92, 1.08][i % 3]); m.put("hit", thump(hz(r) * (1 if hz(r) < 70 else .5), .3), t, -5, hit="thump"); rh += [(t + .007 * j, u, min(B * 1.4, nx - t - .05), 80 - 3 * j) for j, u in enumerate(ch)]
        vb += [(t + B * .5 + B * .25 * q, u, B * .4, 62 + 5 * q) for q, u in enumerate((["B5", "D6"], ["B5", "G5"], ["A5", "C6"])[i % 3]) if t + B * .5 + B * .25 * q < nx - .04]
    dr += [(b(k + o), HT, 38) for k in range(s3, s4) for o in (0, .5)] + [(b(k), RIM, 62) for k in range(s3, s4) if (k - s3) % 2]
    a, z = m.ev("iris"); vb += [(a + (z - a) * i / 4, u, B * .6, 62 - 5 * i) for i, u in enumerate(("C6", "A5", "F#5", "D5"))]; m.hits.append((a, "vibes"))
    # 日常：主題がローズと柔らかい和音に包まれて戻る。文字は小さな音階、うなずきは低い二音、最後の和音は自然に消える
    comp(s4, N - 1, ["G", "C", "Am", "D"], v=70); me += lay(m, s4, N - 1, TH, 82, .8, end="E5/.5 F#5/.5"); [m.put("pad", soft(hz(u), (N - 1 - s4) * B - .1, 1100, att=.3, rel=.3, det=5, seed=j), b(s4), 3, pan=-.4 + .4 * j) for j, u in enumerate(("B3", "D4", "G4"))]
    for i, t in enumerate(m.evs("type")): u = ["G5", "A5", "B5", "D6", "E6", "G6", "B5", "D6", "E6", "G6", "A6", "B6"][i % 12]; m.put("arp", soft(hz(u), .05, 2600, 900, .04, dec=.06, seed=i), t, -2 + .2 * i, pan=-.5 + .09 * i, hit="pluck")
    m.hits.append((m.ev("shrink"), "vibes")); t = m.ev("nod"); vb += [(t, "D5", .16, 72), (t + B * .5, "G5", .3, 78)]; cue(m, "cue", t, ["D6", "G6"], 74, B * .5, 1.2)      # 合図 3：うなずき
    rh += [(T + .014 * j, u, B * 2, 84 - 4 * j) for j, u in enumerate(("G2", "D3", "B3", "F#4", "A4"))]; bs.append((T, "G1", B * .9, 92)); vb += [(T + .02, "D6", B, 74), (T + B * .25, "G6", B, 58)]; kk.append((T, .9)); m.hits.append((T, "final")); [m.put("pad", soft(hz(u), B * .9, 900, att=.03, rel=.3, det=5, seed=j), T, 2) for j, u in enumerate(("B3", "D4", "F#4"))]
    # 鳴らす。人の手の揺れは、強弱と 8〜12 ミリ秒のずれで付ける
    for i, (t, p, d, v) in enumerate(me): m.put("lead", soft(hz(p), d, 1900, 800, .16, att=.008, rel=.07, odd=True, det=4, seed=i), t + R.normal(0, .003), 20 * math.log10(v / 90))
    m.play("lead", PRG["vibes"], [(t, p, d, v - 14) for t, p, d, v in me], gain=-3, human=.006)
    for i, (t, p, d, v) in enumerate(ar): m.put("arp", soft(hz(p), d, 1500, 500, .05, dec=.09, seed=i), t + R.normal(0, .004), 20 * math.log10(max(20, v + R.normal(0, 5)) / 90), pan=.5 * math.sin(i * .9))
    for i, (t, p, d, v) in enumerate(bs): m.put("bass", soft(hz(p), d, 620, 260, .09, att=.006, rel=.05, det=0, seed=1), t, 20 * math.log10(v / 90))
    for t, g in kk: m.put("kick", thump(46, .24), t, 20 * math.log10(g))
    m.play("rho", PRG["rhodes"], rh, human=.006); m.play("lead", PRG["vibes"], vb, human=.005, seed=4); m.kit("drum", dr, kit=25, human=.004)
    for k in ("rho", "lead", "bass", "pad", "arp"): m.ride(k, [(0, 0), (T + B * .35, 0), (m.D, -20)])
    m.master = dict(target=-14.5, voice_space=("booth", -20))


# ---------------------------------------------------------------- C 親友のツッコミ（シティポップ）
def C(m):
    b, B = m.b, m.beat; s0, s1, s2, s3, s4, N = bars(m); slam = m.ev("slam"); sa, sz = m.ev("scan"); sw = .035; cut = slam - B * .45
    m.bus("rho", "music", level=-21.5, fx=[pb.HighpassFilter(130), pb.PeakFilter(380, -2.5, 1), pb.HighShelfFilter(4500, 4), pb.Chorus(.8, .22, 8, 0, .4), pb.Compressor(-22, 2, 15, 160)], send={"plate": -12}, width=1.3, duck=-7)
    m.bus("gtr", "music", level=-24, fx=[pb.HighpassFilter(320), pb.PeakFilter(2400, 2, .8), pb.Compressor(-22, 3, 4, 80), pb.Chorus(1.1, .15, 6, 0, .3)], send={"room": -11, "plate": -17}, pan=-.5, duck=-7); m.bus("gtr2", "music", level=-26, fx=[pb.HighpassFilter(320), pb.Chorus(.6, .2, 9, 0, .4)], send={"plate": -12}, pan=.5, duck=-7)
    m.bus("bass", "music", level=-20, fx=[pb.HighpassFilter(36), pb.Compressor(-20, 3.5, 12, 110), pb.PeakFilter(900, 2, .8), pb.LowpassFilter(5000)], duck=-2.5)
    m.bus("drum", "music", level=-19.5, fx=[pb.HighpassFilter(36), pb.Compressor(-16, 2.5, 14, 100), pb.HighShelfFilter(8000, 1.5)], send={"room": -13, "plate": -24}, duck=-3); m.bus("clap", "music", level=-29, fx=[pb.HighpassFilter(300), pb.LowpassFilter(7000)], send={"plate": -9, "room": -9}, width=1.4, duck=-4)
    m.bus("mel", "music", level=-21.5, fx=[pb.HighpassFilter(250)], send={"plate": -9}, pan=.12, duck=-6); m.bus("str", "music", level=-31, fx=[pb.HighpassFilter(260), pb.LowpassFilter(3600)], send={"hall": -9}, width=1.3, duck=-7); m.bus("cue", "sfx", level=-25, fx=[pb.HighpassFilter(300), pb.LowpassFilter(7000)], send={"plate": -9}, pan=-.15, duck=-3)
    m.bus("hand", "sfx", level=-25, fx=[pb.HighpassFilter(150), pb.LowpassFilter(5500), pb.LowpassFilter(7000)], send={"room": -9, "plate": -15}, duck=-4)
    CD = {"G": ("G2", ["B3", "D4", "F#4", "A4"]), "F#": ("F#2", ["A3", "C#4", "E4", "B4"]), "B": ("B2", ["A3", "D4", "F#4", "A4"]), "E": ("E2", ["G3", "B3", "D4", "F#4"]), "Em7": ("E2", ["G3", "B3", "D4", "F#4"]), "E9": ("E2", ["G#3", "B3", "D4", "F#4"]), "A": ("A2", ["G3", "B3", "C#4", "F#4"]), "D": ("D2", ["F#3", "A3", "C#4", "E4"]), "Bb": ("Bb2", ["Ab3", "C4", "D4", "G4"])}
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
        for i, t in enumerate(c): hit(m, "clap", "p04_clap1", t + .004 * (i % 3), -i % 2, pan=[-.3, .3][i % 2], rate=[1, .95, 1.07, 1.02][i % 4])
    mel = []
    # 平気な顔：明るく歩く
    comp(s0, s1, ["D", "G"]); beat(s0, s1, .9, True, False); mel += lay(m, s0, s1, ["F#5!/.5 A5/.25 F#5/.25 E5/.5 D5/.25 E5/.25 A5!/1 F#5/.5 D5/.5", "C#6!/.5 A5/.25 F#5/.25 E5/.5 F#5/.5 B5/1 A5/.5 F#5/.5"], 88, .8, swing=sw)
    for i, t in enumerate(m.evs("twitch")): m.play("mel", PRG["vibes"], [(t, ["C#6", "C6"][i % 2], .1, 80)]); m.hits.append((t, "vibes"))
    # 翻訳：バンドが全部止まる。残るのは低いローズ一台。音数を減らし、短調へ沈む → 指パッチンひとつで本音
    m.play("rho", PRG["rhodes"], [(sa + j * .10, u, cut - sa - j * .10, 58 + 3 * j) for j, u in enumerate(("E2", "B2", "G3", "C#4", "F#4"))], human=.008); m.hits.append((sa, "drop")); r, ch = CD["Bb"]
    hit(m, "hand", "p04_snap3", slam, 0); hit(m, "hand", "p01_deskthud", slam, 2, rate=.8)
    cue(m, "cue", sa, ["F#5", "B5"], 72, B * .5); m.play("rho", PRG["rhodes"], [(slam, u, b(int(math.ceil(slam / B + .6))) - slam, 96) for u in ch]); m.play("gtr2", PRG["clean"], [(slam + j * .012, midi(u) + 12, B * .8, 96) for j, u in enumerate(ch[1:])]); m.play("bass", PRG["fingerbass"], [(slam, "Bb1", B * .5, 116)]); m.play("bass", PRG["slap"], [(slam, "Bb2", .1, 110)], gain=-6); m.kit("drum", [(slam, KIT["kick"], 118), (slam, KIT["ride"], 60)], kit=8)
    e = int(math.ceil(slam / B + .6)); comp(e, s2, ["Em7", "Bb"], full=False, vel=62)   # まだ戻らない：ギターも拍手もなし、縁打ちだけの半分の速さ
    m.kit("drum", [(b(e - .5), KIT["hat"], 30)] * (b(e - .5) > slam + .1) + [(b(k + o), KIT["hat"], 40) for k in range(e, s2) for o in (0, .5)] + [(b(k), KIT["stick"], 78) for k in range(e, s2) if (k - e) % 2] + [(b(s2 - .5 + i / 4), KIT["snare"], 58 + 18 * i) for i in range(2)], kit=8); mel += lay(m, e, s2, ["-/.5 E5~/.25 F#5~/.25 G5/1", "-/.5 C5~/.25 D5~/.25 F5/1"], 74, .85, swing=sw)
    # ずっと再生中：サビの一歩手前。弦が後ろで上がる
    PR = ["G", "F#", "B", "E9", "E", "A"]; comp(s2, s3, PR); beat(s2, s3, .85, True, False); mel += lay(m, s2, s3, ["-/.5 A5/.25 B5/.25 D6!/.75 B5/.25 A5/.5 F#5/.5 E5/.5 F#5/.5", "-/.25 D5/.25 E5/.25 F#5/.25 A5!/.75 G#5/.25 F#5/.5 E5/.25 D5/.25 B4!/1", "-/.5 G5/.25 A5/.25 B5!/.75 A5/.25 F#5/.5 E5/.5 C#5/.5 E5/.5"], 92, .85, swing=sw)
    st, q = [], s2
    while q < s3: r, ch = CD[PR[(q - s2) // 2 % 6]]; st += [(b(q), midi(u) + 12, min(2, s3 - q) * B * .97, 66) for u in ch[1:]]; q += 2
    m.play("str", PRG["strings"], st, human=.012, cc=[(b(s2) - .01, 11, 70), (b(s3) - .1, 11, 120)])
    for i, t in enumerate(m.evs("orbit_pop")): m.hits.append((t, "vibes")); ct = [midi(u) + o_ for u in CD[PR[max(0, int(t / B - s2 + .02)) // 2 % 6]][1] for o_ in (0, 12)]; w = midi(["A4", "B4", "D5", "E5", "F#5", "A5"][i % 6]); m.play("mel", PRG["vibes"], [(t, min(ct, key=lambda q: abs(q - w)), .18, 80 + 2 * i)], gain=-1)   # 目当ての高さにいちばん近い、その和音の音
    m.hits.append((m.ev("count")[0], "chorus")); t = m.ev("bars")[0]; m.play("rho", PRG["rhodes"], [(t + .05 * i, u, B * .5, 78 - 4 * i) for i, u in enumerate(("E5", "C#5", "A4", "F#4"))]); m.hits.append((t, "rhodes")); cue(m, "cue", t, ["E6", "C#6"], 66, B * .5)
    # 候補三枚：バンドが止まって、一枚ごとにキメ。間は指パッチンとベースだけ
    cards = m.evs("card"); KM = [CD["G"], CD["Bb"], CD["A"]]; WK = by_card(m, s3, s4, [("E2/.75 E3/.25", "B2/.5 F#2/.5"), ("G2/.75 G3/.25", "D3/.5 B2/.5"), ("Bb2/.75 Bb3/.25", "F2/.5 G#2/.5"), ("A2/.75 A3/.25", "E2/.5 G2/.5")], 92, .5); WK = [w for w in WK if all(abs(w[0] - c) > .1 for c in cards)]; m.play("bass", PRG["fingerbass"], WK); m.play("bass", PRG["slap"], WK, gain=-9)
    for i, t in enumerate(cards):
        r, ch = KM[i % 3]; m.play("rho", PRG["rhodes"], [(t, u, B * .4, 100) for u in ch]); m.play("gtr2", PRG["clean"], [(t + j * .008, midi(u) + 12, B * .35, 92) for j, u in enumerate(ch[1:])]); m.play("bass", PRG["fingerbass"], [(t, r, B * .35, 114)]); m.play("bass", PRG["slap"], [(t, r, .1, 108)], gain=-7); m.kit("drum", [(t, KIT["kick"], 112), (t, KIT["snare"], 74)], kit=8)
        hit(m, "hand", "p04_card2", t, -4, pan=[-.35, .35, 0][i % 3], rate=[1, .94, 1.06][i % 3], fade=(.005, .1)); mel += [(t + B * .25 * q, midi(u), B * .22, 82 + 5 * q) for q, u in enumerate((["D5", "F#5", "A5"], ["D5", "F5", "Ab5"], ["E5", "F#5", "B5"])[i % 3])]
    m.kit("drum", [(b(s3 + i / 4 + (sw if i % 2 else 0)), KIT["hat"], 34 + 22 * (i % 4 == 2)) for i in range((s4 - s3) * 4)] + [(b(s4 - 1 + i / 4), [38, 38, 50, 43][i], 66 + 12 * i) for i in range(4)], kit=8)
    a, z = m.ev("iris"); m.play("mel", PRG["vibes"], [(a + (z - a) * i / 5, u, B * .6, 70 - 4 * i) for i, u in enumerate(("E6", "C#6", "A5", "F#5", "D5"))]); m.hits += [(a, "vibes"), (m.ev("shrink"), "vibes")]
    # 笑って話そう：主題が帰って、長七の和音にきらっと
    comp(s4, N - 1, ["G", "A"], full=False, vel=68); m.kit("drum", [(b(k + o), KIT["hat"], 34 + 16 * (o > 0)) for k in range(s4, N - 1) for o in (0, .5)] + [(b(k), KIT["stick"] if (k - s4) % 2 else KIT["kick"], 74) for k in range(s4, N - 1)], kit=8); mel += lay(m, s4, N - 1, ["F#5!/.5 A5/.25 B5/.25 D6!/.5 C#6/.25 A5/.25 B5/.5 A5/.25 F#5/.25"], 76, .85, swing=sw, end="E5/.25 F#5/.25 A5/.25 C#6/.25"); m.play("str", PRG["strings"], [(b(s4), u, (N - 1 - s4) * B * .97, 66) for u in ("F#5", "A5", "B4")])
    for i, t in enumerate(m.evs("type")): m.play("mel", PRG["vibes"], [(t, ["D5", "E5", "F#5", "A5", "B5", "D6", "F#5", "A5", "B5", "D6", "E6", "F#6"][i % 12], .2, 58 + 2 * i)], gain=-5, human=0); m.hits.append((t, "vibes"))
    hit(m, "hand", "p04_snap4", m.ev("nod"), -5, pan=.2, rate=.9); cue(m, "cue", m.ev("nod") + B * .5, ["A5", "E6"], 70, B * .25, 1.2); T = b(N - 1); m.play("rho", PRG["rhodes"], [(T + j * .012, u, B * 1.5, 92) for j, u in enumerate(("D3", "F#3", "A3", "C#4", "E4"))]); m.play("bass", PRG["fingerbass"], [(T, "D2", B * .9, 108)]); m.play("gtr2", PRG["clean"], [(T + j * .02, u, B, 84) for j, u in enumerate(("F#4", "A4", "C#5", "E5"))]); m.kit("drum", [(T, KIT["kick"], 84), (T, KIT["ride"], 44)], kit=8); mel += [(T, midi("A5"), B, 78), (T + B * .25, midi("E6"), B * .7, 66)]; m.hits.append((T, "final"))
    m.play("mel", PRG["glock"], [(t, p, d, v - 12) for t, p, d, v in mel], human=.007, gain=-9); m.play("mel", PRG["vibes"], [(t, p - 12, d * 1.1, v) for t, p, d, v in mel], human=.006); m.play("mel", PRG["rhodes"], [(t, p - 12, d, v - 6) for t, p, d, v in mel], gain=-3, human=.006)
    for k in ("rho", "gtr2", "mel", "bass"): m.ride(k, [(0, 0), (T + B * .35, 0), (m.D, -22)])   # 最後の和音は拍の中で自然に消す
    m.master = dict(target=-14, voice_space=("room", -20))
