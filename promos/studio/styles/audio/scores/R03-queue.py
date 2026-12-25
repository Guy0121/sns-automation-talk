"""R03 比喩の変形（灯りの中＝みんな、輪郭＝自分）。温かい → 輪郭が溶ける → 反転して寒い → 境目に立つ。
A 詩の朗読＝ピアノの歌と薄い弦　B 独白＝低いフェルトピアノとチェロ合奏、心音、広い石の空間　C 息の声＝ナイロン弦の歌、ハープの 3 連、空気のような持続音
2026-12-25 の聞き取り評価で「布・雪・風の摩擦音が雑音に聞こえる」と言われたので、こする音は全部やめた。足音は柔らかい鈴、溶ける所は降りるハープ、寒い所は低く丸めた空気だけ。
2026-12-25 の最終の直し：反転の前後（5 秒台）で音が落ちて再開していたのを、伸ばした弦・低音・空気で橋を渡し、浅く沈んで戻る「一呼吸」に替えた。C は鉄琴をやめ、ナイロン弦と丸めたヴィブラフォン。
どれも最後は九度に留めて、どちらとも決めずに終わる。時刻はすべて spec から取る。"""
from engine import *


# ---------------------------------------------------------------- 部品（場面の拍数が変わっても成り立つように書く）
def secs(m):
    """場面ごとの (始まりの拍, 拍数)。cuts は必ず拍の頭に来ている"""
    q = [0] + [int(round((c - m.b(0)) / m.beat)) for c in m.spec["cuts"]] + [int(round((m.D - m.b(0)) / m.beat))]
    return [(a, max(0, z - a)) for a, z in zip(q, q[1:])]


def fit(ph, n, L, at=0.0):
    """長さ L 拍の旋律 [(拍, 音, 長さ, 強さ)] を n 拍の場面に敷く。足りなければ繰り返し、余れば切って最後の音を場面の終わりまで伸ばす"""
    o = []
    for k in range(int(n // L) + 1):
        o += [[k * L + b, p, d, v] for b, p, d, v in ph if k * L + b < n - .2]
    if n % L and len(o) > 2 and o[-1][0] > n - .8 and o[-1][2] < .8: o.pop(); o[-1][2] = n - o[-1][0]   # 途中で切れる時は、駆け込みの音を捨てて前の音に留まる
    for q in o: q[2] = min(q[2], n - q[0])
    return [(at + b, p, d, v) for b, p, d, v in o]


def notes(m, L, leg=1.0):
    """拍の音符 → 秒の音符（最後まで m.D の中に収める）"""
    o = [(m.b(b), p, max(.05, min(d * leg * m.beat, m.D - m.b(b) - .03)), v) for b, p, d, v in L if m.b(b) < m.D - .06]; nx = {}
    for i in sorted(range(len(o)), key=lambda i: -o[i][0]):   # 同じ高さを打ち直す時は、前の音を先に離す（後の音が途中で切れない）
        t, p, d, v = o[i]; k = midi(p); o[i] = (t, p, max(.05, min(d, nx.get(k, 1e9) - t - .015)), v); nx[k] = t
    return o


def breathe(ns, lo=70, hi=112):
    """弓と息の表情：一音ごとにふくらんでしぼむ（cc11）"""
    c = [(0, 11, lo)]
    for t, p, d, v in ns:
        for q, w in ((0, 0), (.25, .7), (.5, 1), (.75, .75), (.97, .15)): c.append((t + d * q, 11, int(lo + (hi - lo) * w * min(1, d / .5))))
    return c


def ride(m, buses, pts):
    """音量の動きを足し重ねる（場面の強弱＋見せ場前の抜き＋終わりの閉じ）。pts = [(秒, dB)]"""
    for b in buses:
        c = m.B[b].setdefault("curves", []); c.append(sorted(pts)); T = sorted({t for q in c for t, _ in q}); m.B[b]["ride"] = [(t, float(sum(np.interp(t, *zip(*q)) for q in c))) for t in T]


def gap(m, buses, t, w): ride(m, buses, [(t - w - .05, 0), (t - w, -45), (t - .02, -45), (t - .004, 0)])    # 見せ場 t の直前 w 秒だけ、楽器を抜く（残響だけが残る）


def close(m, buses, w=.6): ride(m, buses, [(m.D - w, 0), (m.D - w * .55, -4), (m.D - w * .25, -12), (m.D - .02, -28)])   # 終わりの w 秒で、伸ばした音を自然に閉じる


def breath(m, buses, t, dip=-3.5):
    """場面の境 t を一呼吸でまたぐ：切らずに浅く沈み、境のあとゆっくり戻る"""
    ride(m, buses, [(t - 1.3 * m.beat, 0), (t - .25 * m.beat, dip), (t + .2 * m.beat, dip * .8), (t + 1.6 * m.beat, 0)])


def bridge(m, bus, t, ps, gain=-12, back=1.6, fwd=2.4):
    """境 t をまたいで伸びる弦の合奏（前後の和音に共通の音）。ゆっくり入り、ゆっくり消える"""
    for i, p in enumerate(ps): tone(m, bus, CELLI if midi(p) < 56 else VIOLA, p, t - back * m.beat, (back + fwd * .6) * m.beat, gain - 1.5 * i, (-.35, .35, 0)[i % 3], a=back * m.beat * .75, r=fwd * .4 * m.beat, off=.2 + .1 * i, lp=4500)


def strike(x):
    """打った瞬間（山の 0.3 倍を最初に越える所、秒）。鐘・低い一打は、いちばん大きい所が打点より 40〜120 ms 遅いので、山では合わせない"""
    e = np.sqrt(signal.lfilter([.01], [1, -.99], (x ** 2).mean(1))); return int(np.argmax(e > .3 * e.max())) / SR


def hit(m, bus, name, t, gain=0, pan=0, rate=1.0, cut=None, fade=(.003, .03), pre=.03):
    """打った瞬間を t に合わせた実録音。前の無音・こすれは pre 秒だけ残して切る（見せ場の前の静けさに漏らさない）"""
    x = load_foley(name); a, z = cut or (0, len(x) / SR); on = a + strike(x[int(a * SR):int(z * SR)]); s = max(a, on - pre * rate); w = (on - s) / rate
    m.foley(bus, name, t - w, gain, pan, rate, cut=(s, z), fade=(max(.001, w * .8), fade[1])); m.hits.append((round(t, 3), name))


def swish(m, bus, name, a, z, gain=0, p0=0.0, p1=0.0, rate=1.0, rev=False, edge=(.15, .15)):
    """続く動き：録音の前後の無音を落とし、聞こえる所だけを a〜z に合わせる。左右は p0 → p1 へ動く。rev=True は着地へ向けて膨らむ形"""
    x = load_foley(name).mean(1); e = np.sqrt(signal.lfilter([.002], [1, -.998], x ** 2)); i = np.nonzero(e > .12 * e.max())[0]; x = x[i[0]:i[-1]]; x = x[::-1] if rev else x; x = signal.resample(x, int(len(x) / rate)); n = int((z - a) * SR)
    x = pb.time_stretch(x[None].astype(np.float32), SR, stretch_factor=len(x) / n, high_quality=True)[0].astype(float); n = len(x); u = np.arange(n) / n; q = (p0 + (p1 - p0) * u + 1) * np.pi / 4; g = np.minimum(1, u / edge[0]) * np.minimum(1, (1 - u) / edge[1])
    m.put(bus, (x * g)[:, None] * np.stack([np.cos(q), np.sin(q)], 1) * 1.414, a, gain); m.hits.append((round(a, 3), name))


def mark(m, t, name): m.hits.append((round(t, 3), name))   # 楽器の音符で出来事に当てた時


def tone(m, bus, table, note, t, dur, gain=0, p=0, a=.003, r=.25, off=0.0, lp=None):
    """録音した一音を、いちばん近い高さの録音から音程を合わせて鳴らす。table = {名前: (MIDI, ずれ cent)}"""
    n = midi(note); k = min(table, key=lambda q: abs(table[q][0] - n)); x = load_foley(k)[int(off * SR):]; rate = 2 ** ((n - table[k][0] - table[k][1] / 100) / 12); x = signal.resample(x, int(len(x) / rate)); x = x[: int((dur + r) * SR)].copy()
    i = np.arange(len(x)) / SR; x *= (np.minimum(1, i / a) * np.clip((dur + r - i) / r, 0, 1) ** 1.3)[:, None]
    if lp: x = fx(x, [pb.LowpassFilter(lp)])
    m.put(bus, x, t, gain, p); return x


def snap(m, har, t, note, last=None):
    """効果音の音程を、その瞬間に鳴っている和音の構成音へ寄せる（直前と同じ音は避ける）。har = [(始まりの拍, 長さ, 構成音の名前の列)]"""
    b = (t - m.b(0)) / m.beat + .08; ch = next((c for a, d, c in har if a <= b < a + d), har[-1][2]); pc = {midi(p) % 12 for p in ch}; n = midi(note); return min((q for q in range(n - 9, n + 10) if q % 12 in pc and q != last), key=lambda q: (abs(q - n), -q))


GLASS = {"glass_Eb4": (63, 11), "glass_E4": (64, 2), "glass_Fs4": (66, 5), "glass_G4": (67, 6), "glass_Bb4": (70, 5), "glass_B4": (71, 6), "glass_Eb5": (75, 23), "glass_Fs5": (78, 11), "glass_Gs5": (80, 11), "glass_A5": (81, 10), "glass_C6": (84, 5), "glass_D6": (86, 0), "glass_F6": (89, -6)}
VIOLA = {"vla_D3": (50, 0), "vla_F4": (65, -8), "vla_C5": (72, -6), "vla_B5": (83, 16)}
CELLI = {"vc_C2": (36, 3), "vc_E2": (40, 2), "vc_B2": (47, 0), "vc_D3": (50, 5), "vc_F3": (53, 2), "vc_D5": (74, -4)}


def thump(f0=95, f1=44, dur=.6, drive=1.6):
    """腹に来る低い一打（正弦の落下＋軽い歪み）。実録音の打撃の下に敷く"""
    t = np.arange(int(dur * SR)) / SR; f = f1 + (f0 - f1) * np.exp(-t / .045); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (dur * .28)) * np.minimum(1, t / .003); return np.tanh(x * drive) / np.tanh(drive) * .7 * np.clip((dur - t) / .08, 0, 1)   # 終わりを閉じる（切り落とすと低い所でも「プツ」と鳴る）


def valve(f0, f1, d, seed):
    """心臓の弁の音：12 ms かけて立つ低い胴鳴り＋こもった雑音（ドラムのキックに聞こえないように、尖った頭を付けない）"""
    R = np.random.default_rng(seed); n = int(d * SR); t = np.arange(n) / SR; f = f1 + (f0 - f1) * np.exp(-t / .03); x = np.sin(2 * np.pi * np.cumsum(f) / SR + .6) + .35 * np.sin(2 * np.pi * np.cumsum(f * 1.52) / SR); b = signal.sosfilt(signal.butter(2, [45, 170], "bandpass", fs=SR, output="sos"), R.standard_normal(n)); b /= np.abs(b).max()
    return (x * .6 + b * 1.1) * (1 - np.exp(-t / .006)) * np.exp(-t / (d * .24))


def airpad(m, bus, chords, cut=900, a=.9, r=1.3, seed=1):
    """空気のような持続音：わずかにずらした鋸波を深く丸め、和音から和音へ溶ける。chords = [(秒, 終わり, [音], dB)]"""
    R = np.random.default_rng(seed)
    for t, z, ch, g in chords:
        n = int((z - t + r) * SR); i = np.arange(n) / SR; x = np.zeros((n, 2)); e = np.minimum(1, i / a) ** 1.2 * np.clip((z - t + r - i) / r, 0, 1) ** 1.4
        for p in ch:
            for k in range(6): f = hz(p) * 2 ** ((k - 2.5) * .045 / 12); w = sum(np.sin(2 * np.pi * f * h * i + R.uniform(0, 6.28)) / h ** 1.6 / (1 + (f * h / cut) ** 2) for h in range(1, 7) if f * h < 5000); q = ((k - 2.5) / 2.8 * (-1) ** midi(p) + 1) * np.pi / 4; x += (w * (1 + .25 * np.sin(2 * np.pi * (.11 + .05 * k) * i + k)))[:, None] * [np.cos(q), np.sin(q)]
        m.put(bus, x * e[:, None] * .03, t, g)


def bell(p, d=2.2, soft=1.0):
    """柔らかい鈴：丸い基音に、すぐ消える倍音を少しだけ"""
    f = hz(p); i = np.arange(int(d * SR)) / SR; x = sum(w * np.sin(2 * np.pi * f * h * i) * np.exp(-i / (d * q)) for h, w, q in ((1, 1, .26), (2.003, .22 * soft, .13), (3.01, .10 * soft, .06), (5.4, .035 * soft, .02))); return x * np.minimum(1, i / .004) * np.clip((d - i) / .2, 0, 1) * .3


def step(m, bus, t, p, g=0, q=0.0, low=True, d=1.8):
    """一歩＝柔らかい鈴ひとつ＋足の裏の重み（低く短い、こすれなし）"""
    m.put(bus, bell(p, d, .5), t, g, q, hit="step"); low and m.put(bus, thump(82, 50, .2, 1.05) * np.minimum(1, np.arange(int(.2 * SR)) / SR / .008), t, g - 15, q * .4)


def breeze(m, bus, a, z, lp=1300, g=0, p0=-.3, p1=.3):
    """寒い空気：風の実録音を低く丸め、ゆっくり満ちて引く。むき出しの雑音にしない"""
    x = load_foley("r03_wind_low").mean(1)[: int((z - a) * SR)]; x = signal.sosfilt(signal.butter(3, [180, lp], "bandpass", fs=SR, output="sos"), x); n = len(x); u = np.arange(n) / n; q = (p0 + (p1 - p0) * u + 1) * np.pi / 4; m.put(bus, (x * np.sin(np.pi * u) ** 1.3)[:, None] * np.stack([np.cos(q), np.sin(q)], 1), a, g, hit="air")


def cascade(m, bus, a, z, ps, v0=46, v1=30):
    """輪郭が溶ける：ハープの音がだんだん間を空けて降りていく"""
    n = len(ps); m.play(bus, PRG["harp"], [(a + (z - a) * .85 * (i / n) ** 1.25, p, 2.2, int(v0 + (v1 - v0) * i / n)) for i, p in enumerate(ps)], gain=8, human=.008); mark(m, a, "harp")


def A(m):
    S = secs(m); (s1, n1), (s2, n2), (s3, n3) = S; c1, c2 = m.spec["cuts"]; B = m.beat; f3 = s3 + max(1, n3 - 2)                     # f3：最後の和音の拍
    m.bus("piano", "music", level=-21, fx=[pb.LowShelfFilter(220, 1.5), pb.HighShelfFilter(6000, -1.5), pb.Compressor(-24, 2, 12, 200)], send={"hall": -9, "studio": -15}, width=.85, duck=-2)
    m.bus("strings", "music", level=-33, fx=[pb.HighpassFilter(180), pb.PeakFilter(380, -3.5, .8), pb.LowpassFilter(5000), pb.PeakFilter(2600, -2, .8), pb.HighShelfFilter(7000, -2)], send={"hall": -8}, duck=-2, width=1.15); m.bus("pad", "music", level=-29, fx=[pb.HighpassFilter(120), pb.PeakFilter(350, -3, .8)], send={"church": -8}, duck=-2, width=1.3); m.bus("low", "music", level=-28.5, fx=[pb.LowpassFilter(1400)], send={"hall": -15}, duck=-1.5)
    W = [("D2", ["A3", "E4", "F#4"], ["D3", "A3", "F#4", "E4"]), ("B1", ["A3", "D4", "F#4"], ["B2", "F#3", "D4", "F#4"]), ("G1", ["B3", "D4", "F#4"], ["G2", "D3", "B3", "A3"]), ("A1", ["A3", "C#4", "E4"], ["A2", "E3", "B3", "C#4"])]
    P, G, L = [], [], []                                    # ピアノ・弦・低音（拍で書く）
    P += [(b, p, d, v + 4) for b, p, d, v in fit([(.5, "A4", .5, 54), (1, "D5", 1.5, 66), (2.5, "E5", .5, 58), (3, "F#5", 1.5, 72), (4.5, "E5", .5, 60), (5, "D5", .5, 58), (5.5, "B4", .5, 54), (6, "C#5", 1, 60), (7, "E5", .5, 56), (7.5, "D5", .5, 54)], n1, 8, s1)]
    for k in range(0, n1, 2):                               # 二拍ごとに和音が開く
        lo, up, arp = W[(k // 2) % 4]; d = min(2, n1 - k); L.append((s1 + k, lo, d, 62)); G += [(s1 + k, u, d, 58 + 3 * j + 2 * k) for j, u in enumerate(up)]
        P += [(s1 + k + .5 * j, u, min(1.6, d - .5 * j + .1), 40 + (4 if j == 0 else 0) + k) for j, u in enumerate(arp) if .5 * j < d]
    h = max(1, (n2 + 1) // 2)                               # 寒い：低音が消え、高い弦の震えと、ひとりのピアノ
    for a, d, up in ((0, h, ["A4", "D5", "A5"]), (h, n2 - h, ["G4", "D5", "A5"])):
        if d > 0: G += [(s2 + a, u, d, 44) for u in up]
    P += fit([(.5, "D6", 1, 50), (1.5, "A5", .75, 44), (2.5, "D6", .5, 48), (3, "A5", 1, 44), (4.25, "G5", .75, 42)], n2, 5, s2); P += [(s2 + n2 - 1, "Bb2", 1, 38), (s2 + n2 - 1 + .02, "F3", 1, 34)] if n2 > 2 else []
    L += [(s2, "Bb1", n2, 44)]; P += [(s2 + .01 * j, u, 1.9, 40 - 3 * j) for j, u in enumerate(("Bb2", "F3"))]   # 寒い場面の低音は、薄いまま一本でつなぐ
    E = [("G1", ["B3", "D4", "A4"], ["G2", "D3", "B3", "G3"], "B4"), ("A1", ["C#4", "E4", "B4"], ["A2", "E3", "C#4", "E4"], "C#5"), ("B1", ["B3", "D4", "A4"], ["B2", "F#3", "D4", "A3"], "D5")]
    for k in range(f3 - s3):                                # 境目：一拍ごとに和音が上がり、
        lo, up, arp, me = E[k % 3]; L.append((s3 + k, lo, 1, 64)); G += [(s3 + k, u, 1, 60 + 4 * k) for u in up]; P += [(s3 + k + .25 * j, u, 1.05 - .25 * j, 44 + 3 * j) for j, u in enumerate(arp)] + [(s3 + k, me, 1, 62 + 4 * k)]
    r = s3 + n3 - f3; L += [(f3, "D2", r, 70), (f3, "D1", r, 52)]; G += [(f3, u, r, 66) for u in ("A3", "E4", "F#4", "A4")]; P += [(f3 + j * .02, u, r, 58) for j, u in enumerate(("D2", "A2", "F#3", "A3", "D4"))] + [(f3, "F#5", r * .55, 72), (f3 + r * .5, "E5", r * .5, 58)]   # 最後は九度（E）に留まる
    m.play("piano", PRG["grand"], notes(m, P), cc=[(max(0, m.b(b) + .05), 64, v) for k in range(0, S[-1][0] + S[-1][1], 1) for b, v in ((k - .06, 0), (k, 96))], human=.012)
    g = notes(m, G, 1.02); sw = [(0, 11, 60), (c1 - 1.2 * B, 11, 104), (c1 - .4 * B, 11, 90), (c1, 11, 58), (c2 - B, 11, 62), (c2, 11, 86), (m.b(f3), 11, 116), (m.D - .5, 11, 84), (m.D - .05, 11, 30)]; m.play("strings", PRG["slowstr"], gain=-9, notes=[q for q in g if not c1 - .05 < q[0] < c2 - .05], cc=[(t, 11, int(v)) for t, v in zip(np.arange(0, m.D, .05), np.interp(np.arange(0, m.D, .05), [q[0] for q in sw], [q[2] for q in sw]))], human=.02)
    for i, (t, p, d, v) in enumerate(q for q in g if not c1 - .05 < q[0] < c2 - .05): tone(m, "strings", VIOLA, p, t, d, -5 + (v - 60) * .15, (-.6, -.2, .25, .6)[i % 4], a=.38, r=.6, off=.1 + .11 * (i % 5))   # 本物の弦の合奏を重ねる
    for t, p, d, v in [q for q in g if c1 - .05 < q[0] < c2 - .05]: tone(m, "strings", {"vln_trem_A4": (69, -16), "vln_trem_E5": (76, -8)}, p, t, d, -20, .35 if midi(p) > 72 else -.3, a=.5, r=.8)
    CL = [(("F#3", 1.5), ("A3", .5)), (("B3", 1), ("A3", 1)), (("G3", 1), ("B3", 1)), (("C#4", 1), ("E4", 1))]; Y = []   # チェロの対旋律：ピアノの歌が伸びる間に、二拍ごとの和音の中を歩く
    for k in range(0, n1, 2):
        b = s1 + k
        for p, w in CL[(k // 2) % 4]:
            if b < s1 + n1: Y.append((b, p, min(w, s1 + n1 - b), 66 + k * 2)); b += w
    for i, (t, p, d, v) in enumerate(notes(m, Y, 1.03)): tone(m, "strings", CELLI, p, t, d, -8 + (v - 66) * .15, .3, a=.2, r=.45, off=.25 + .07 * (i % 3), lp=5000)
    m.play("low", PRG["contrabass"], notes(m, L, 1.0), human=.015); [tone(m, "low", CELLI, midi(p) + 12, t, d, -7, .1, a=.12, r=.3) for t, p, d, v in notes(m, L)]
    airpad(m, "pad", [(0, c1 - .3, ["D3", "A3", "E4"], 0), (c1 - .5, c2 - .05, ["Bb2", "F3", "D4", "A4"], -1.5), (c2, m.b(f3), ["G3", "D4", "B3"], -1), (m.b(f3), m.D - .3, ["D3", "A3", "E4"], 1)], 900)
    bridge(m, "pad", c1, ("D4", "A4"), -13); breath(m, ["piano", "strings", "low", "pad"], c1, -2.5); close(m, ["piano", "strings", "low", "pad"], 1.7)
    # 効果音：鈴の足音・溶けるハープ・低い一打・空気だけ
    m.bus("step", "sfx", level=-27, fx=[pb.LowpassFilter(5000)], send={"hall": -5, "church": -12}, duck=-1); m.bus("cue", "sfx", level=-38, fx=[pb.HighpassFilter(35), pb.LowpassFilter(1200)], send={"hall": -9}, duck=-1); m.bus("air", "amb", level=-35, fx=[pb.LowpassFilter(1100)], send={"church": -7}, duck=-3)
    for i, t in enumerate(m.evs("step_in")): mark(m, t, "step"); i % 2 == 0 and step(m, "step", t, ("D5", "A4", "D5", "F#5", "A5")[i % 5], -5 + i * .6, -.6 + .14 * i)
    a, z = m.ev("melt"); cascade(m, "step", a, z, ["A5", "F#5", "D5", "B4", "A4", "F#4"]); a, z = m.ev("outline_flicker")
    step(m, "step", a, "B5", -6, .3, False, 2.6)
    a = m.ev("invert")[0]; m.put("cue", thump(66, 36.7, 1.5, 1.1), a, -4, hit="low"); m.put("step", bell("D5", 3, .4), a, -6, .2); mark(m, m.ev("cold")[0], "air"); breeze(m, "air", c1 - 1.5 * B, c2 + .3 * B)   # 空気は境の前から満ちて、寒さへ渡す
    for i, t in enumerate(m.evs("step_out")): step(m, "step", t, ("A5", "F5", "D5")[i % 3], -4 - 2.5 * i, -.2 - .28 * i, False, 2.6)
    a = m.ev("warm_back")[0]; m.put("cue", thump(74, 49, 1.0, 1.05), a, -8, hit="low")
    for i, t in enumerate(m.evs("step_edge")): step(m, "step", t, ("B4", "E5")[i % 2], -3, -.2 + .4 * i, True, 2.4)
    m.master = dict(voice_space=("studio", -19), target=-15.5)


def B(m):
    S = secs(m); (s1, n1), (s2, n2), (s3, n3) = S; c1, c2 = m.spec["cuts"]; B = m.beat; f3 = s3 + max(1, n3 - 2)
    m.bus("cello", "music", level=-31, fx=[pb.HighpassFilter(150), pb.PeakFilter(330, -5, .8), pb.LowpassFilter(4500)], send={"church": -8}, pan=.12, duck=-2); m.bus("felt", "music", level=-22, fx=[pb.PeakFilter(300, -2.5, .9), pb.LowpassFilter(5500), pb.Compressor(-26, 2, 15, 220)], send={"church": -9, "hall": -10}, pan=-.06, width=.8, duck=-2); m.bus("pad", "music", level=-31, fx=[pb.HighpassFilter(190), pb.PeakFilter(400, -4, .8)], send={"church": -8}, duck=-2, width=1.3); m.bus("choir", "music", level=-32.5, fx=[pb.HighpassFilter(140), pb.PeakFilter(300, -6, .7), pb.LowpassFilter(2600)], send={"church": -9}, duck=-2, width=1.2); m.bus("sub", "music", level=-26, fx=[pb.LowpassFilter(500)], send={}, duck=-2)
    # 独りの歌（ニ長調の温かさ → 一人のロ短調 → 最後は B と F# の開いた五度に、ミが残る）
    M = fit([(0, "F#3", 1, 62), (1, "A3", .5, 64), (1.5, "D4", 1.5, 80), (3, "C#4", .5, 66), (3.5, "B3", .5, 62), (4, "E4", 1.25, 84), (5.25, "D4", .25, 62), (5.5, "C#4", .5, 64), (6, "B3", 1, 68), (7, "A3", 1, 62)], n1, 8, s1)   # 動機「ファ♯・ラ・レ」。チェロがいちばん歌う高さ。和音（ミより下）と声（低い男声）の上に置く
    M += fit([(.5, "F#3", .5, 52), (1, "A3", .5, 56), (1.5, "B3", 1.5, 64), (3.25, "G3", .5, 54), (3.75, "F#3", 1.25, 50)], n2, 5, s2); r = s3 + n3 - f3   # 同じ動機が、レまで届かない
    up = [("B3", 60), ("C#4", 66), ("D4", 72)][-min(3, f3 - s3):]; M += [(s3 + k, up[k % len(up)][0], 1, up[k % len(up)][1] + 4) for k in range(f3 - s3)] + [(f3, "F#4", r * .6, 86), (f3 + r * .55, "E4", r * .45, 62)]
    ns = notes(m, M, .99); m.play("felt", PRG["grand"], [(t, p, d + .5, v - 14) for t, p, d, v in ns] + [(t + .015, midi(p) + 12, d + .3, v - 34) for t, p, d, v in ns if d > .9 * B], cc=[(max(0, m.b(k) + q), 64, w) for k in range(0, S[-1][0] + S[-1][1]) for q, w in ((-.04, 0), (.05, 90))], human=.014)   # 歌うのは弱音ペダルのピアノ。チェロは本物の合奏の録音だけを薄く重ねる
    airpad(m, "pad", [(0, c1 - .3, ["A3", "E4"], 0), (c1 - .5, c2 - .05, ["B3", "F#4"], -2), (c2, m.D - .3, ["F#3", "C#4", "E4"], 0)], 800)
    for t, p, d, v in ns: tone(m, "cello", CELLI, p, t, d, -13 + (v - 60) * .1, .12, a=.09, r=.22, off=.35)   # 本物の弓の擦れを重ねる
    C = [("D2", "E3", "A3", "A4"), ("B1", "D3", "A3", "F#4"), ("G1", "B2", "F#3", "D4"), ("A1", "C#3", "G3", "E4")]   # 低音一声と、間を空けた上の二声＋遠い高い一声（ヴィオラ）
    for k in range(0, n1, 2):
        for j, p in enumerate(C[(k // 2) % 4]): tone(m, "choir", CELLI if j < 3 else VIOLA, p, m.b(s1 + k), min(2, n1 - k) * B, -9 - 1.5 * j, (-.5, .1, .55, -.3)[j], a=.45, r=.8, off=.2 + .1 * j)
        m.play("sub", PRG["contrabass"], notes(m, [(s1 + k, midi(C[(k // 2) % 4][0]) - (12 if midi(C[(k // 2) % 4][0]) > 40 else 0), min(2, n1 - k), 60)]))
    for k in range(f3 - s3):
        for j, p in enumerate((("G1", "D2", "B2"), ("A1", "E2", "C#3"), ("B1", "F#2", "D3"))[-min(3, f3 - s3):][k % min(3, f3 - s3)]): tone(m, "choir", CELLI, p, m.b(s3 + k), B, -8 - j, (-.5, .1, .55)[j], a=.16, r=.35, off=.3)
    for j, p in enumerate(("B1", "F#2", "C#3", "F#3")): tone(m, "choir", CELLI, p, m.b(f3), r * B - .3, -7 - j, (-.5, .2, .5, -.2)[j], a=.14, r=.28, off=.25)
    m.play("sub", PRG["contrabass"], notes(m, [(f3, "B1", r, 66), (s2, "B1", n2, 46)])); m.play("felt", PRG["grand"], notes(m, [(s2, "B2", 1.9, 42), (s2 + .015, "F#3", 1.9, 36)]), human=.01)   # 寒い場面も、低いシ一本でつなぐ
    bridge(m, "pad", c1, ("B3", "F#4"), -14); breath(m, ["cello", "felt", "pad", "choir", "sub"], c1, -2.5); close(m, ["cello", "felt", "pad", "choir", "sub"], 1.8)
    # 心音（曲の拍そのもの）。溶けるほど近づき、反転で止まり、離れて遅くなる
    m.bus("heart", "sfx", level=-31, fx=[pb.LowpassFilter(300)], send={"church": -20}, duck=-1)
    def beat(t, g): m.put("heart", valve(62, 42, .34, int(t * 7)), t, g); m.put("heart", valve(78, 54, .24, int(t * 7) + 50) * .7, t + min(.30, B * .3), g); mark(m, t, "heart")
    for k in range(n1 - 1): beat(m.b(s1 + k), -9 + 8 * k / max(1, n1 - 1))
    for k in range(1, n2, 2): beat(m.b(s2 + k), -8)
    for k in range(n3 - 1): beat(m.b(s3 + k), -4 - (3 if k > n3 - 3 else 0))
    # 世界の音：人いきれが遠のき、息と雪だけが残る
    m.bus("crowd", "amb", level=-39, fx=["lowcut", pb.LowpassFilter(1300)], send={"church": -5}, duck=-4); x = load_foley("murmur"); L = c1 + 1.2 * B; k = int(np.ceil(L * SR / len(x))); x = np.tile(x, (k, 1))[: int(L * SR)]; i = np.arange(len(x)) / SR; a, z = m.ev("melt"); e = np.interp(i, [0, m.ev("step_in", 0), z, c1 - .3 * B, L], [.12, .3, .8, .7, 0]); far = fx(x, [pb.LowpassFilter(700)]); w = np.interp(i, [a, z], [0, 1])[:, None]; m.put("crowd", (far * 1.2 * (1 - w) + x * w) * e[:, None], 0); x = load_foley("murmur")[: int((m.D - c2) * SR)]; i = np.arange(len(x)) / SR; m.put("crowd", fx(x, [pb.LowpassFilter(520)]) * np.interp(i, [0, .8, m.D - c2 - .4, m.D - c2], [0, .55, .4, 0])[:, None], c2)
    m.bus("step", "sfx", level=-28, fx=[pb.LowpassFilter(4000)], send={"church": -4}, duck=-1); m.bus("cue", "sfx", level=-38, fx=[pb.HighpassFilter(32), pb.LowpassFilter(1000)], send={"church": -9}, duck=-1); m.bus("wind", "amb", level=-35.5, fx=[pb.LowpassFilter(1000)], send={"church": -7}, duck=-3)
    for i, t in enumerate(m.evs("step_in")): mark(m, t, "step"); i % 2 == 0 and step(m, "step", t, ("D4", "A4", "D5", "A4", "E5")[i % 5], -6, -.5 + .12 * i)
    mark(m, m.ev("melt")[0], "crowd"); a, z = m.ev("outline_flicker"); step(m, "step", a, "E5", -3, .4, False, 3)      # 溶ける所は、近づく人いきれと心音だけに任せる
    a = m.ev("invert")[0]; m.put("cue", thump(58, 32.7, 1.8, 1.1), a, -7, hit="low"); hit(m, "cue", "vsco_gong_p", a, -14, 0, .8, cut=(0, 6), fade=(.002, 2.5)); mark(m, m.ev("cold")[0], "air"); breeze(m, "wind", c1 - 1.5 * B, c2 + .3 * B, 850)
    for i, t in enumerate(m.evs("step_out")): step(m, "step", t, ("F#5", "D5", "B4")[i % 3], -3 - 3 * i, -.2 - .3 * i, False, 3)
    mark(m, m.ev("warm_back")[0], "piano")
    for i, t in enumerate(m.evs("step_edge")): step(m, "step", t, ("F#4", "C#5")[i % 2], -3, .4 * i - .2, True, 2.6)
    m.master = dict(voice_space=("room", -18), target=-16)


def C(m):
    S = secs(m); (s1, n1), (s2, n2), (s3, n3) = S; c1, c2 = m.spec["cuts"]; B = m.beat; f3 = s3 + max(1, n3 - 2); T = 1 / 3
    m.bus("harp", "music", level=-23.5, fx=[pb.PeakFilter(320, -3, .8), pb.LowpassFilter(6500)], send={"hall": -9}, pan=-.15, duck=-2); m.bus("choir", "music", level=-34, fx=[pb.HighpassFilter(220), pb.PeakFilter(900, -3, .8), pb.LowpassFilter(4500)], send={"church": -6}, duck=-2, width=1.25); m.bus("pad", "music", level=-28, fx=[pb.HighpassFilter(160), pb.PeakFilter(400, -4, .7)], send={"church": -9}, duck=-2, width=1.35); m.bus("cel", "music", level=-22, fx=[pb.HighpassFilter(110), pb.PeakFilter(250, -2, .9), pb.LowpassFilter(5500), pb.Compressor(-24, 2, 10, 160)], send={"hall": -9, "studio": -14}, pan=.12, duck=-2); m.bus("bass", "music", level=-28, fx=[pb.LowpassFilter(700)], send={"hall": -18}, duck=-2); m.bus("glass", "sfx", level=-33, fx=[pb.HighpassFilter(200), pb.LowpassFilter(2600)], send={"church": -5}, duck=-2)
    CH = [("Ab2", ["Eb3", "C4", "G4", "Bb4", "C5", "G4"], ["Eb4", "G4", "C5"]), ("F2", ["C3", "Ab3", "Eb4", "G4", "C5", "Eb4"], ["C4", "Eb4", "C5"]), ("Db2", ["Ab2", "F3", "C4", "Eb4", "Ab4", "C4"], ["F4", "Ab4", "C5"]), ("Eb2", ["Bb2", "Ab3", "Db4", "F4", "Bb4", "Db4"], ["F4", "Ab4", "Bb4"])]
    H, V, Q, L = [], [], [], []
    for k in range(0, n1, 2):                               # 8 分の 12 のゆりかご
        lo, arp, vo = CH[(k // 2) % 4]; d = min(2, n1 - k); L.append((s1 + k, lo, d, 62)); V += [(s1 + k, u, d, 56 + 3 * k) for u in vo]; H += [(s1 + k, lo, d, 62)] + [(s1 + k + T * j, arp[(j - 1) % 6], min(1.5, d - T * j + .1), 46 + (8 if j % 3 == 0 else 0) + (j % 6) * 2) for j in range(1, int(d * 3))]
    Q += fit([(1, "Eb5", 2 * T, 62), (1 + 2 * T, "F5", T, 56), (2, "G5", 1 + T, 70), (3 + T, "F5", T, 58), (3 + 2 * T, "Eb5", T, 56), (4, "C5", 1, 64), (5, "Eb5", 2 * T, 58), (5 + 2 * T, "Ab5", 1, 66), (6 + 2 * T, "G5", T, 58), (7, "F5", 1, 60)], n1, 8, s1)
    h = max(1, (n2 + 1) // 2)                               # 寒い：合唱は一声、氷の鐘だけ
    V += [(s2, "G5", h, 46), (s2, "C5", h, 40)] + ([(s2 + h, "Ab5", n2 - h, 46), (s2 + h, "Eb5", n2 - h, 42)] if n2 > h else []); I = fit([(0, "G5", 1, 0), (2 * T, "C6", 1, -4), (1 + T, "Eb6", 1, -2), (2, "Bb5", 1, -3), (2 + 2 * T, "F6", 1, -4), (3, "Eb6", 1, -2), (3 + 2 * T, "C6", 1, -4), (4 + T, "Ab5", 1, -3)], n2, 5, s2); r = s3 + n3 - f3
    for k in range(f3 - s3):
        lo, arp, vo = CH[(2, 3, 1)[k % 3]]; L.append((s3 + k, lo, 1, 64)); V += [(s3 + k, u, 1, 60 + 4 * k) for u in vo]; H += [(s3 + k + T / 2 * j, ([lo] + arp)[j], 1 - T / 2 * j, 52 + 3 * j) for j in range(6)]; Q += [(s3 + k, ("Ab5", "Bb5", "Ab5")[k % 3], 1, 66)]
    H += [(s2 + .05 * j, p, 2, 46 - 2 * j) for j, p in enumerate(("F2", "C3", "Eb3"))] + ([(s2 + h + .05 * j, p, n2 - h, 42 - 2 * j) for j, p in enumerate(("Db3", "Ab3"))] if n2 > h else []); L += [(s2, "F1", h, 48)] + ([(s2 + h, "Db2", n2 - h, 44)] if n2 > h else [])   # 寒い場面も、低音と散らした和音でつなぐ
    fin = ["Db2", "Ab2", "F3", "Ab3", "C4", "Eb4"]; H += [(f3 + .045 * j, p, r, 56 + 2 * j) for j, p in enumerate(fin)]; L.append((f3, "Db2", r, 64)); V += [(f3, u, r, 66) for u in ("F4", "Ab4", "C5")]; Q += [(f3 + .5, "F5", r * .62 - .5, 62), (f3 + r * .62, "Eb5", r * .38, 54)]   # 甘い主和音に帰らず、九度に留まる
    m.play("harp", PRG["harp"], notes(m, H), human=.01); v = notes(m, V, 1.02); g = np.arange(0, m.D, .05); [tone(m, "choir", VIOLA, p, t, d, -12 + (q - 60) * .12, (-.5, .1, .5)[i % 3], a=.4, r=.7, off=.15 + .1 * (i % 4), lp=4500) for i, (t, p, d, q) in enumerate(v)]; m.play("choir", PRG["choir"], v, gain=-8, cc=[(t, 11, int(q)) for t, q in zip(g, np.interp(g, [0, c1 - B, c1 - .3 * B, c1, c2 - B, c2, m.b(f3), m.D - .5, m.D], [54, 108, 92, 64, 74, 86, 116, 80, 20]))], human=.03); m.play("choir", PRG["voice"], [(t, p - 0 if isinstance(p, int) else p, d, max(1, q - 14)) for t, p, d, q in v if t > .01], font="fluid", gain=-14, human=.03, seed=4)
    q_ = [(t, midi(p) - 12, d, q) for t, p, d, q in notes(m, Q, 1.1)]; m.play("cel", PRG["nylon"], [(t, p, d + .35, q + 4) for t, p, d, q in q_], human=.014); m.play("cel", PRG["vibes"], [(t + .012, p, d, q - 22) for t, p, d, q in q_], gain=-6, human=.01, seed=6)   # 歌はナイロン弦、奥に丸いヴィブラフォン
    m.play("bass", PRG["contrabass"], notes(m, L), human=.012)
    m.play("glass", PRG["vibes"], [(m.b(b), midi(p) - 12, 1.6, 46 + 2 * q) for b, p, d, q in I[::2]], human=.012, seed=8)      # 寒い所：間を空けた柔らかいヴィブラフォンだけ
    airpad(m, "pad", [(0, m.b(s1 + 2), ["Ab3", "Eb4", "C4"], 0), (m.b(s1 + 2), m.b(s1 + 4), ["Ab3", "Eb4", "C4"], 0), (m.b(s1 + 4), c1 - .3, ["Ab3", "F4", "C4"], 1), (c1 - .5, c2 - .05, ["Ab3", "Eb4", "C4"], -1.5), (c2, m.b(f3), ["Ab3", "F4", "C4"], 0), (m.b(f3), m.D - .3, ["Ab3", "F4", "C4"], 1)], 850)
    bridge(m, "pad", c1, ("C4", "Eb4"), -13); breath(m, ["harp", "choir", "cel", "bass", "pad"], c1, -2.5); close(m, ["harp", "choir", "cel", "bass", "pad"], 1.7)
    # 空気と鈴。足音は 3 連の中の一音になる
    m.bus("wind", "amb", level=-36, fx=[pb.LowpassFilter(1100)], send={"church": -7}, duck=-4); m.bus("step", "sfx", level=-29, fx=[pb.LowpassFilter(3000)], send={"church": -4}, duck=-1); m.bus("cue", "sfx", level=-38, fx=[pb.HighpassFilter(35), pb.LowpassFilter(1200)], send={"church": -9}, duck=-1)
    def foot(t, p, g=0, q=0.0): m.put("step", pan(sampled(PRG["vibes"], [(0, midi(p) - 12, 1.8, 58)], human=0), q), t, g + 6); mark(m, t, "step")   # 一歩＝丸めたヴィブラフォン一音
    for i, t in enumerate(m.evs("step_in")): mark(m, t, "step"); i % 2 == 0 and foot(t, ("Eb5", "G5", "C5", "Eb5", "Ab5")[i % 5], -6 + .5 * i, -.6 + .15 * i)
    a, z = m.ev("melt"); cascade(m, "step", a, z, ["C6", "Ab5", "Eb5", "C5", "Ab4", "Eb4"], 44, 26); a, z = m.ev("outline_flicker"); foot(a, "G5", -5, .4)
    a = m.ev("invert")[0]; m.put("cue", thump(62, 34.6, 1.4, 1.05), a, -5, hit="low"); foot(a, "C5", -6, -.2); mark(m, m.ev("cold")[0], "air"); breeze(m, "wind", c1 - 1.5 * B, c2 + .3 * B, 950)
    for i, t in enumerate(m.evs("step_out")): foot(t, ("G5", "Eb5", "C5")[i % 3], -4 - 2.5 * i, -.2 - .28 * i)
    mark(m, m.ev("warm_back")[0], "harp")
    for i, t in enumerate(m.evs("step_edge")): foot(t, ("C5", "F5")[i % 2], -4, .4 * i - .2)
    m.master = dict(voice_space=("studio", -18), target=-16)
