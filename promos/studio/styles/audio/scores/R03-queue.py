"""R03 比喩の変形（灯りの中＝みんな、輪郭＝自分）。温かい → 輪郭が溶ける → 反転して寒い → 境目に立つ。
A 詩の朗読＝ピアノの歌と弦楽、柔らかい雪の足音と衣擦れ　B 独白＝チェロ独奏と心音、遠のく人のざわめき、広い石の空間　C 息の声＝合唱・ハープ・チェレスタの 3 連、風とグラスの氷の鐘
どれも「反転（cuts[0]）」の直前に音を抜き、最後は九度に留めて、どちらとも決めずに終わる。時刻はすべて spec から取る。"""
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


def close(m, buses, w=.6): ride(m, buses, [(m.D - w, 0), (m.D - w * .4, -7), (m.D - .02, -24)])             # 終わりの w 秒で、伸ばした音を自然に閉じる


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


SNOW, SOFT, CLOTH = [f"r03_snow{i}" for i in (1, 3, 5, 2, 4, 6)], [f"r03_soft{i}" for i in (1, 4, 2, 6, 3, 5)], [f"r03_cloth{i}" for i in (1, 4, 2, 5, 3)]


def walk(m, bus, t, i, cold, gain=0, pan=0.0, rate=1.0):
    """一歩＝踵の重み（低い）＋雪の沈み＋衣擦れ。cold が大きいほど雪が固く鳴る"""
    m.put(bus, thump(80, 48, .22, 1.2) * .5, t, gain - 9 + (i % 3), pan * .4)
    hit(m, bus, SOFT[i % 6], t, gain - 2 - 5 * cold, pan, rate * (.92 + .05 * ((i * 2) % 4)))
    if cold: hit(m, bus, SNOW[i % 6], t + .012, gain - 11 + 7 * cold, pan, rate * (.94 + .04 * ((i * 3) % 4)))
    m.foley(bus, CLOTH[i % 5], max(0, t - .16), gain - 18, pan * .8, .95 + .04 * (i % 4), cut=(0, .42), fade=(.06, .16))


def lamp(m, root, a, z, warm):
    """灯りの低い唸り。曲の主音に合わせた倍音列をゆっくり揺らす（電球と変圧器）"""
    t = np.arange(int((z - a) * SR)) / SR; f = hz(root); x = sum(np.sin(2 * np.pi * f * k * t + k) * w * (1 + .3 * np.sin(2 * np.pi * (.21 + .07 * k) * t + k)) for k, w in ((1, .5), (2, 1), (3, .35), (4, .5), (6, .22), (8, .12))); x = np.stack([x, np.roll(x, 190)], 1) * .1
    h = load_foley("p03_contactor").mean(1)[int(.75 * SR):int(1.95 * SR)]; h = signal.resample(h, int(len(h) * 120.06 / (f * 2))); w = int(.25 * SR); st = len(h) - w; v = np.hanning(2 * w)[:w]; h[:w] *= v; h[-w:] *= v[::-1]; y = np.zeros(len(t) + len(h))   # 変圧器の唸りの実録音を、主音に合わせて継ぎ目なく繰り返す
    for i in range(0, len(t), st): y[i:i + len(h)] += h
    y = y[:len(t)]; y /= np.sqrt((y ** 2).mean()); x = x * .3 + np.stack([y, np.roll(y, 311)], 1) * .1
    e = np.interp(t + a, *zip(*warm)); m.put("lamp", x * e[:, None], a)


def A(m):
    S = secs(m); (s1, n1), (s2, n2), (s3, n3) = S; c1, c2 = m.spec["cuts"]; B = m.beat; f3 = s3 + max(1, n3 - 2)                     # f3：最後の和音の拍
    m.bus("piano", "music", level=-18, fx=[pb.LowShelfFilter(220, 1.5), pb.HighShelfFilter(6000, -1.5), pb.Compressor(-24, 2, 12, 200)], send={"hall": -9, "studio": -15}, width=.85, duck=-5)
    m.bus("strings", "music", level=-25, fx=[pb.PeakFilter(2600, -2, .8), pb.HighShelfFilter(7000, -2)], send={"hall": -8}, duck=-6, width=1.15); m.bus("low", "music", level=-24.5, fx=[pb.LowpassFilter(1600)], send={"hall": -15}, duck=-3); m.bus("ice", "music", level=-27, fx=[pb.HighpassFilter(500), pb.LowpassFilter(9000)], send={"hall": -5}, duck=-5)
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
    E = [("G1", ["B3", "D4", "A4"], ["G2", "D3", "B3", "G3"], "B4"), ("A1", ["C#4", "E4", "B4"], ["A2", "E3", "C#4", "E4"], "C#5"), ("B1", ["B3", "D4", "A4"], ["B2", "F#3", "D4", "A3"], "D5")]
    for k in range(f3 - s3):                                # 境目：一拍ごとに和音が上がり、
        lo, up, arp, me = E[k % 3]; L.append((s3 + k, lo, 1, 64)); G += [(s3 + k, u, 1, 60 + 4 * k) for u in up]; P += [(s3 + k + .25 * j, u, 1.05 - .25 * j, 44 + 3 * j) for j, u in enumerate(arp)] + [(s3 + k, me, 1, 62 + 4 * k)]
    r = s3 + n3 - f3; L += [(f3, "D2", r, 70), (f3, "D1", r, 52)]; G += [(f3, u, r, 66) for u in ("A3", "E4", "F#4", "A4")]; P += [(f3 + j * .02, u, r, 58) for j, u in enumerate(("D2", "A2", "F#3", "A3", "D4"))] + [(f3, "F#5", r * .55, 72), (f3 + r * .5, "E5", r * .5, 58)]   # 最後は九度（E）に留まる
    m.play("piano", PRG["grand"], notes(m, P), cc=[(max(0, m.b(b) + .05), 64, v) for k in range(0, S[-1][0] + S[-1][1], 1) for b, v in ((k - .06, 0), (k, 96))], human=.012)
    g = notes(m, G, 1.02); sw = [(0, 11, 60), (c1 - 1.2 * B, 11, 104), (c1 - .4 * B, 11, 90), (c1, 11, 58), (c2 - B, 11, 62), (c2, 11, 86), (m.b(f3), 11, 116), (m.D - .5, 11, 84), (m.D - .05, 11, 30)]; m.play("strings", PRG["slowstr"], [q for q in g if not c1 - .05 < q[0] < c2 - .05], cc=[(t, 11, int(v)) for t, v in zip(np.arange(0, m.D, .05), np.interp(np.arange(0, m.D, .05), [q[0] for q in sw], [q[2] for q in sw]))], human=.02)
    for i, (t, p, d, v) in enumerate(q for q in g if not c1 - .05 < q[0] < c2 - .05): tone(m, "strings", VIOLA, p, t, d, -8 + (v - 60) * .2, (-.6, -.2, .25, .6)[i % 4], a=.22, r=.4, off=.1 + .11 * (i % 5))   # 本物の弦の合奏を重ねる
    for t, p, d, v in [q for q in g if c1 - .05 < q[0] < c2 - .05]: tone(m, "strings", {"vln_trem_A4": (69, -16), "vln_trem_E5": (76, -8)}, p, t, d, -15, .35 if midi(p) > 72 else -.3, a=.18, r=.5)
    CL = [(("F#3", 1.5), ("A3", .5)), (("B3", 1), ("A3", 1)), (("G3", 1), ("B3", 1)), (("C#4", 1), ("E4", 1))]; Y = []   # チェロの対旋律：ピアノの歌が伸びる間に、二拍ごとの和音の中を歩く
    for k in range(0, n1, 2):
        b = s1 + k
        for p, w in CL[(k // 2) % 4]:
            if b < s1 + n1: Y.append((b, p, min(w, s1 + n1 - b), 66 + k * 2)); b += w
    for i, (t, p, d, v) in enumerate(notes(m, Y, 1.03)): tone(m, "strings", CELLI, p, t, d, -4 + (v - 66) * .2, .3, a=.1, r=.3, off=.25 + .07 * (i % 3), lp=5000)
    m.play("low", PRG["contrabass"], notes(m, L, 1.0), human=.015); [tone(m, "low", CELLI, midi(p) + 12, t, d, -7, .1, a=.12, r=.3) for t, p, d, v in notes(m, L)]
    gap(m, ["piano", "strings", "low"], c1, B * .5); close(m, ["piano", "strings", "low"])
    # 効果音
    m.bus("step", "sfx", level=-24.5, fx=[pb.HighShelfFilter(7000, -3), pb.LowShelfFilter(180, 2)], send={"room": -14, "hall": -20}, duck=-1); m.bus("air", "amb", level=-40, fx=["lowcut", pb.LowpassFilter(5200)], send={"hall": -14}); m.bus("lamp", "amb", level=-37, fx=[pb.LowpassFilter(1500)], send={"hall": -18}, duck=-3); m.bus("cue", "sfx", level=-23, fx=[pb.HighpassFilter(35)], send={"hall": -9}, duck=-1)
    for i, t in enumerate(m.evs("step_in")): walk(m, "step", t, i, 0, -3 + i * .5, -.6 + .13 * i)
    a, z = m.ev("melt"); swish(m, "step", "r03_cloth3", a, a + (z - a) * .6, -4, .3, 0, .82, edge=(.08, .35)); swish(m, "step", "r03_cloth5", a + (z - a) * .42, z, -6, -.3, 0, .8, edge=(.3, .4))
    a, z = m.ev("outline_flicker")                          # 輪郭が一瞬戻る：グラスの縁が光る
    for j, p in enumerate(("F#5", "A5", "E6", "B5")): tone(m, "ice", GLASS, p, a + (z - a) * .19 * j, 1.5, 3 + j, -.4 + .25 * j, a=.008, lp=5200)
    mark(m, a, "glass"); a, z = m.ev("invert"); m.put("cue", thump(70, 36.7, 1.3, 1.4), a, -3); hit(m, "cue", "deep_boom", a, -11, 0, 1.2, cut=(0, 2.5), fade=(.002, 1.4)); m.foley("cue", "r03_wind_gust", max(0, a - .25), -11, .3, 1, cut=(.9, 3.6), fade=(.3, 1.6)); tone(m, "ice", GLASS, "D6", a, 2.4, 1, .3); tone(m, "ice", GLASS, "A5", a + .03, 2.2, -3, -.3)
    a, z = m.ev("cold"); m.foley("air", "r03_wind_low", a, 0, -.2, 1, cut=(0, min(11.8, z - a + .5)), fade=(.4, .7))
    for i, t in enumerate(m.evs("step_out")): walk(m, "step", t, i + 1, 1, 1 - i, -.25 - .22 * i, 1.03)
    a, z = m.ev("warm_back"); hit(m, "cue", "bassdrum", a, -13, 0, .8); m.foley("step", "r03_cloth5", a + .02, -4, .1, .9, at_peak=True); lamp(m, "D2", 0, m.D, [(0, 0), (.6, .8), (c1 - .02, 1), (c1 + .05, .05), (c2 - .1, .05), (c2 + .5, 1), (m.D - .4, 1), (m.D, 0)])
    for i, t in enumerate(m.evs("step_edge")): walk(m, "step", t, i + 3, .15 + .75 * i, -1, -.15 + .3 * i)
    m.master = dict(voice_space=("studio", -19), target=-15.5)


def B(m):
    S = secs(m); (s1, n1), (s2, n2), (s3, n3) = S; c1, c2 = m.spec["cuts"]; B = m.beat; f3 = s3 + max(1, n3 - 2)
    m.bus("cello", "music", level=-17.5, fx=[pb.LowShelfFilter(200, 2), pb.PeakFilter(1100, -2, .9), pb.PeakFilter(2800, 3, .8), pb.LowpassFilter(9500)], send={"church": -7.5, "room": -14}, pan=-.08, duck=-4.5); m.bus("choir", "music", level=-26.5, fx=[pb.LowpassFilter(2600)], send={"church": -10}, duck=-4, width=1.2); m.bus("sub", "music", level=-26, fx=[pb.LowpassFilter(500)], send={}, duck=-2)
    # 独りの歌（ニ長調の温かさ → 一人のロ短調 → 最後は B と F# の開いた五度に、ミが残る）
    M = fit([(0, "F#3", 1, 62), (1, "A3", .5, 64), (1.5, "D4", 1.5, 80), (3, "C#4", .5, 66), (3.5, "B3", .5, 62), (4, "E4", 1.25, 84), (5.25, "D4", .25, 62), (5.5, "C#4", .5, 64), (6, "B3", 1, 68), (7, "A3", 1, 62)], n1, 8, s1)   # 動機「ファ♯・ラ・レ」。チェロがいちばん歌う高さ。和音（ミより下）と声（低い男声）の上に置く
    M += fit([(.5, "F#3", .5, 52), (1, "A3", .5, 56), (1.5, "B3", 1.5, 64), (3.25, "G3", .5, 54), (3.75, "F#3", 1.25, 50)], n2, 5, s2); r = s3 + n3 - f3   # 同じ動機が、レまで届かない
    up = [("B3", 60), ("C#4", 66), ("D4", 72)][-min(3, f3 - s3):]; M += [(s3 + k, up[k % len(up)][0], 1, up[k % len(up)][1] + 4) for k in range(f3 - s3)] + [(f3, "F#4", r * .6, 86), (f3 + r * .55, "E4", r * .45, 62)]
    ns = notes(m, M, .99); m.play("cello", PRG["cello"], ns, font="fluid", cc=breathe(ns, 74, 118), human=.018)
    for t, p, d, v in ns: tone(m, "cello", CELLI, p, t, d, -13 + (v - 60) * .1, .12, a=.09, r=.22, off=.35)   # 本物の弓の擦れを重ねる
    C = [("D2", "A2", "E3", "A4"), ("B1", "F#2", "D3", "A4"), ("G1", "D2", "B2", "F#4"), ("A1", "E2", "C#3", "G4")]   # 低い三声＋遠い高い一声（ヴィオラ）
    for k in range(0, n1, 2):
        for j, p in enumerate(C[(k // 2) % 4]): tone(m, "choir", CELLI if j < 3 else VIOLA, p, m.b(s1 + k), min(2, n1 - k) * B, -9 - 1.5 * j, (-.5, .1, .55, -.3)[j], a=.35, r=.5, off=.2 + .1 * j)
        m.play("sub", PRG["contrabass"], notes(m, [(s1 + k, midi(C[(k // 2) % 4][0]) - (12 if midi(C[(k // 2) % 4][0]) > 40 else 0), min(2, n1 - k), 60)]))
    for k in range(f3 - s3):
        for j, p in enumerate((("G1", "D2", "B2"), ("A1", "E2", "C#3"), ("B1", "F#2", "D3"))[-min(3, f3 - s3):][k % min(3, f3 - s3)]): tone(m, "choir", CELLI, p, m.b(s3 + k), B, -8 - j, (-.5, .1, .55)[j], a=.16, r=.35, off=.3)
    for j, p in enumerate(("B1", "F#2", "C#3", "F#3")): tone(m, "choir", CELLI, p, m.b(f3), r * B - .3, -7 - j, (-.5, .2, .5, -.2)[j], a=.14, r=.28, off=.25)
    m.play("sub", PRG["contrabass"], notes(m, [(f3, "B1", r, 74)])); gap(m, ["cello", "choir", "sub"], c1, B * .75); close(m, ["cello", "choir", "sub"])
    # 心音（曲の拍そのもの）。溶けるほど近づき、反転で止まり、離れて遅くなる
    m.bus("heart", "sfx", level=-23, fx=[pb.LowpassFilter(300)], send={"church": -20}, duck=-1)
    def beat(t, g): m.put("heart", valve(62, 42, .34, int(t * 7)), t, g); m.put("heart", valve(78, 54, .24, int(t * 7) + 50) * .7, t + min(.30, B * .3), g); mark(m, t, "heart")
    for k in range(n1 - 1): beat(m.b(s1 + k), -9 + 8 * k / max(1, n1 - 1))
    for k in range(1, n2, 2): beat(m.b(s2 + k), -8)
    for k in range(n3 - 1): beat(m.b(s3 + k), -4 - (3 if k > n3 - 3 else 0))
    # 世界の音：人いきれが遠のき、息と雪だけが残る
    m.bus("crowd", "amb", level=-33, fx=["lowcut", pb.LowpassFilter(2600)], send={"church": -8}, duck=-3); x = load_foley("murmur"); L = c1 + .15; k = int(np.ceil(L * SR / len(x))); x = np.tile(x, (k, 1))[: int(L * SR)]; i = np.arange(len(x)) / SR; a, z = m.ev("melt"); e = np.interp(i, [0, m.ev("step_in", 0), z, c1 - .3 * B, L], [.12, .3, 1, 1, 0]); far = fx(x, [pb.LowpassFilter(700)]); w = np.interp(i, [a, z], [0, 1])[:, None]; m.put("crowd", (far * 1.2 * (1 - w) + x * w) * e[:, None], 0); x = load_foley("murmur")[: int((m.D - c2) * SR)]; i = np.arange(len(x)) / SR; m.put("crowd", fx(x, [pb.LowpassFilter(520)]) * np.interp(i, [0, .8, m.D - c2 - .4, m.D - c2], [0, .55, .4, 0])[:, None], c2)
    m.bus("step", "sfx", level=-28, fx=[pb.LowpassFilter(4200), pb.PeakFilter(1800, -3, .8), pb.LowShelfFilter(160, 2)], send={"church": -12, "room": -16}, duck=-1); m.bus("cue", "sfx", level=-24, fx=[pb.HighpassFilter(32)], send={"church": -9}, duck=-1); m.bus("wind", "amb", level=-39, fx=["lowcut", pb.LowpassFilter(3600)], send={"church": -12})
    for i, t in enumerate(m.evs("step_in")): walk(m, "step", t, i, 0, -2 - i * .4, -.5 + .1 * i, .88)
    a, z = m.ev("melt"); swish(m, "step", "r03_cloth5", a, z, -7, -.2, .2, .74, edge=(.12, .5)); a, z = m.ev("outline_flicker"); m.foley("cue", "r03_breath1", a, -2, .1, .92, fade=(.08, .2)); tone(m, "cue", CELLI, "E5", a, z - a, -5, .4, a=.12, r=.4, off=.4)
    a = m.ev("invert")[0]; m.put("cue", thump(62, 32.7, 1.6, 1.5), a, -3); hit(m, "cue", "vsco_gong_p", a, -8, 0, .8, cut=(0, 6), fade=(.002, 2.5)); m.foley("cue", "r03_breath2", a + .1, -13, .25, .85, fade=(.08, .4)); a, z = m.ev("cold"); m.foley("wind", "r03_wind_low", a, 0, .2, .85, cut=(.5, min(11.8, (z - a + .4) * .85 + .5)), fade=(.5, .7))
    for i, t in enumerate(m.evs("step_out")): walk(m, "step", t, i + 1, .8, 1 - 2 * i, -.3 - .2 * i, .9)
    a = m.ev("warm_back")[0]; m.foley("step", "r03_cloth2", a, -5, .1, .85); mark(m, a, "murmur")
    for i, t in enumerate(m.evs("step_edge")): walk(m, "step", t, i + 3, .1 + .6 * i, -1, .2 * i - .1, .9)
    m.master = dict(voice_space=("room", -18), target=-16)


def C(m):
    S = secs(m); (s1, n1), (s2, n2), (s3, n3) = S; c1, c2 = m.spec["cuts"]; B = m.beat; f3 = s3 + max(1, n3 - 2); T = 1 / 3
    m.bus("harp", "music", level=-21.5, fx=[pb.HighShelfFilter(6500, 1.5), pb.LowShelfFilter(180, 1)], send={"hall": -9, "plate": -18}, pan=-.15, duck=-5); m.bus("choir", "music", level=-22.5, fx=[pb.PeakFilter(900, -2, .8), pb.HighShelfFilter(7000, 2)], send={"church": -5.5}, duck=-6, width=1.25); m.bus("cel", "music", level=-20.5, fx=[pb.LowpassFilter(9500)], send={"hall": -7}, pan=.25, duck=-5); m.bus("bass", "music", level=-26, fx=[pb.LowpassFilter(700)], send={"hall": -18}, duck=-2); m.bus("glass", "sfx", level=-26, fx=[pb.HighpassFilter(300), pb.LowpassFilter(8500)], send={"church": -6}, duck=-3)
    CH = [("Ab2", ["Eb3", "C4", "G4", "Bb4", "C5", "G4"], ["Eb4", "G4", "C5"]), ("F2", ["C3", "Ab3", "Eb4", "G4", "C5", "Eb4"], ["C4", "Eb4", "C5"]), ("Db2", ["Ab2", "F3", "C4", "Eb4", "Ab4", "C4"], ["F4", "Ab4", "C5"]), ("Eb2", ["Bb2", "Ab3", "Db4", "F4", "Bb4", "Db4"], ["F4", "Ab4", "Bb4"])]
    H, V, Q, L = [], [], [], []
    for k in range(0, n1, 2):                               # 8 分の 12 のゆりかご
        lo, arp, vo = CH[(k // 2) % 4]; d = min(2, n1 - k); L.append((s1 + k, lo, d, 62)); V += [(s1 + k, u, d, 56 + 3 * k) for u in vo]; H += [(s1 + k, lo, d, 62)] + [(s1 + k + T * j, arp[(j - 1) % 6], min(1.5, d - T * j + .1), 46 + (8 if j % 3 == 0 else 0) + (j % 6) * 2) for j in range(1, int(d * 3))]
    Q += fit([(1, "Eb5", 2 * T, 62), (1 + 2 * T, "F5", T, 56), (2, "G5", 1 + T, 70), (3 + T, "F5", T, 58), (3 + 2 * T, "Eb5", T, 56), (4, "C5", 1, 64), (5, "Eb5", 2 * T, 58), (5 + 2 * T, "Ab5", 1, 66), (6 + 2 * T, "G5", T, 58), (7, "F5", 1, 60)], n1, 8, s1)
    h = max(1, (n2 + 1) // 2)                               # 寒い：合唱は一声、氷の鐘だけ
    V += [(s2, "G5", h, 46), (s2, "C5", h, 40)] + ([(s2 + h, "Ab5", n2 - h, 46), (s2 + h, "Eb5", n2 - h, 42)] if n2 > h else []); I = fit([(0, "G5", 1, 0), (2 * T, "C6", 1, -4), (1 + T, "Eb6", 1, -2), (2, "Bb5", 1, -3), (2 + 2 * T, "F6", 1, -4), (3, "Eb6", 1, -2), (3 + 2 * T, "C6", 1, -4), (4 + T, "Ab5", 1, -3)], n2, 5, s2); r = s3 + n3 - f3
    for k in range(f3 - s3):
        lo, arp, vo = CH[(2, 3, 1)[k % 3]]; L.append((s3 + k, lo, 1, 64)); V += [(s3 + k, u, 1, 60 + 4 * k) for u in vo]; H += [(s3 + k + T / 2 * j, ([lo] + arp)[j], 1 - T / 2 * j, 52 + 3 * j) for j in range(6)]; Q += [(s3 + k, ("Ab5", "Bb5", "C6")[k % 3], 1, 66)]
    fin = ["Ab1", "Eb2", "Ab2", "C3", "Eb3", "Bb3", "C4", "Eb4", "G4", "Bb4", "Eb5"]; H += [(f3 + .045 * j, p, r, 56 + 2 * j) for j, p in enumerate(fin)]; L.append((f3, "Ab1", r, 72)); V += [(f3, u, r, 66) for u in ("Eb4", "G4", "Bb4", "C5")]; Q += [(f3 + .5, "G5", r * .5, 70), (f3 + r * .62, "Bb5", r * .38, 60)]
    m.play("harp", PRG["harp"], notes(m, H), human=.01); v = notes(m, V, 1.02); g = np.arange(0, m.D, .05); m.play("choir", PRG["choir"], v, cc=[(t, 11, int(q)) for t, q in zip(g, np.interp(g, [0, c1 - B, c1 - .3 * B, c1, c2 - B, c2, m.b(f3), m.D - .5, m.D], [54, 108, 92, 64, 74, 86, 116, 80, 20]))], human=.03); m.play("choir", PRG["voice"], [(t, p - 0 if isinstance(p, int) else p, d, max(1, q - 14)) for t, p, d, q in v if t > .01], font="fluid", gain=-5, human=.03, seed=4)
    m.play("cel", PRG["celesta"], notes(m, Q, 1.1), human=.008); [tone(m, "cel", GLASS, p, t, d, -19, .1, lp=3500) for t, p, d, q in notes(m, Q)]; m.play("bass", PRG["contrabass"], notes(m, L), human=.012)
    for b, p, d, q in I: tone(m, "glass", GLASS, p, m.b(b), 1.6, q - 2, np.sin(b * 2.3) * .7, r=.6)
    gap(m, ["harp", "choir", "cel", "bass"], c1, B * .5); close(m, ["harp", "choir", "cel", "bass"])
    # 風・氷・布
    m.bus("wind", "amb", level=-32, fx=["lowcut", pb.HighShelfFilter(5000, -4)], send={"church": -11}, duck=-4); m.bus("step", "sfx", level=-26, fx=[pb.HighpassFilter(90), pb.LowpassFilter(3800)], send={"church": -9, "hall": -13}, duck=-1); m.bus("cue", "sfx", level=-23.5, fx=[pb.HighpassFilter(35)], send={"church": -9}, duck=-1)
    for i, t in enumerate(m.evs("step_in")): m.foley("step", CLOTH[i % 5], max(.12, t - .02), -5, -.6 + .15 * i, .9 + .05 * (i % 3), fade=(.05, .15), at_peak=True); hit(m, "step", SOFT[(i + 2) % 6], t, -3, -.5 + .12 * i, 1.08 + .03 * (i % 3))
    a, z = m.ev("melt"); m.foley("cue", "vsco_chimes_down", a, -16, .3, .8, fade=(.3, 1.5), cut=(0, min(5.8, max(1, z - a)))); swish(m, "step", "r03_cloth3", a, a + (z - a) * .8, -5, .25, -.2, .7, edge=(.12, .4)); a, z = m.ev("outline_flicker")
    for j, p in enumerate(("C6", "Eb6", "G6")): tone(m, "glass", GLASS, p, a + (z - a) * .2 * j, 1.3, -1 + j, .5 - .4 * j)
    mark(m, a, "glass"); a = m.ev("invert")[0]; m.put("cue", thump(66, 34.6, 1.1, 1.2), a, -4); m.foley("cue", "r03_wind_gust", a + .45, -8, -.2, 1, cut=(1.2, 4.6), fade=(.35, 2), at_peak=True); tone(m, "glass", GLASS, "C5", a, 2.6, 2, -.2); tone(m, "glass", GLASS, "G6", a + .015, 2, -2, .4); m.foley("cue", "vsco_chimes_up", a, -20, .35, 1.0, cut=(.2, 4), fade=(.02, 2)); mark(m, a, "glass")
    a, z = m.ev("cold"); m.foley("wind", "r03_wind_low", a, 0, .3, 1.2, cut=(0, min(11.8, (z - a + .5) * 1.2)), fade=(.4, .8))
    for i, t in enumerate(m.evs("step_out")): walk(m, "step", t, i + 2, 1, -1 - i, -.3 - .2 * i, 1.12)
    a = m.ev("warm_back")[0]; m.foley("step", "r03_cloth5", a + .02, 3, .1, .9, at_peak=True); mark(m, a, "cloth")
    for i, t in enumerate(m.evs("step_edge")): walk(m, "step", t, i + 4, .2 + .7 * i, -2, .3 * i - .15, 1.08)
    m.master = dict(voice_space=("studio", -18), target=-16)
