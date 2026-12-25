"""R10 ミニマル。オーナー指定（2026-12-24）：効果音は鉛筆で書くような「スーッ」。2026-12-25 の聞き取り評価で「砂利・ビニールのよう」と言われたので作り直した。
鉛筆：実録音の色だけを取り、粒と雑音の飛びを均して一筆ずつ長く描く（stroke）。大きな動き一つに一本、全部で 6 本まで。点の一つずつは紙の音でなく小さな鈴。止まる所は、息を止めて一音。
曲：透明な持続音と余白。A フェルトピアノと遠いチェロ　B ハープとチェレスタ、薄い弦　C ヴィブラフォンの静かな脈と低い弦のはじき。時刻はすべて spec から取る。"""
from engine import *


# ---------------------------------------------------------------- 鉛筆
# 46 種の候補を Gemini に名前を伏せて聞かせて選んだ線（audio/pencil-key*.json、voice/pencil-pick*/）。滑らかさ 8、心地よさ 7、鉛筆らしさ 6。
# 前の作り（低い帯域を均した物）は「風」（滑らかさ 2・鉛筆らしさ 1）、録音そのままは「シャッ」「砂利」に聞こえた
_tex = {}
PEN = ("pencil_mid1", "pencil_short5")                      # 単体でいちばん鉛筆に近かった二つの録音


def bp(x, a, b, o=2): return signal.sosfilt(signal.butter(o, [a, b], "bandpass", fs=SR, output="sos"), x)


def texture(name):                                         # 録音の大きさの波を平らにした「紙の目」
    if name not in _tex:
        x = load_foley(name).mean(1); e = np.sqrt(signal.sosfiltfilt(signal.butter(1, 1 / .02 / 6.28, fs=SR, output="sos"), x ** 2).clip(1e-12)); x = (x / (e + .05 * e.max()))[e > .4 * np.percentile(e, 95)]; _tex[name] = x / x.std()
    return _tex[name]


def stroke(d, seed=0, lo=1500, hi=8000, peak=.35, real=.45, tooth=.15, bright=.5):
    """一筆の「スーーッ」。本物の粒（real）と、録音の音色だけを写した息を混ぜ、筆の速さ（ゆっくり入り、peak で最も速く、ゆっくり抜ける）で大きさと明るさを動かす"""
    n = int(d * SR); R = np.random.default_rng(seed + 13); u = np.arange(n) / n; v = np.where(u < peak, np.sin(np.pi / 2 * np.minimum(1, u / peak)) ** .8, np.cos(np.pi / 2 * np.clip((u - peak) / (1 - peak), 0, 1)).clip(0) ** .9) * (1 + .08 * np.interp(u, np.linspace(0, 1, 6), R.uniform(-1, 1, 6)))
    P = 0
    for q in PEN: f, w = signal.welch(texture(q), SR, nperseg=2048); P = P + w / w.sum()
    air = np.fft.irfft(np.fft.rfft(R.standard_normal(n)) * np.sqrt(np.interp(np.fft.rfftfreq(n, 1 / SR), f, P)), n); out = np.zeros((n, 2)); g = int(.09 * SR); h = np.hanning(g)
    for c in (0, 1):
        y = np.zeros(n + 2 * g)
        for k, i in enumerate(range(0, n + g, g // 2)): t = texture(PEN[k % 2]); j = R.integers(0, max(1, len(t) - g)); w = t[j:j + g]; y[i:i + len(w)] += w * h[:len(w)]
        y = y[g // 2:g // 2 + n]; out[:, c] = real * y / y.std() + (1 - real) * air / air.std()
    mid = out.mean(1, keepdims=True); out = mid + (out - mid) * .5; ph = np.cumsum(150 * (.5 + .8 * v) / SR); t = signal.sosfilt(signal.butter(1, 900, fs=SR, output="sos"), R.standard_normal(n)); am = (1 + tooth * (.5 * np.sin(2 * np.pi * ph) + .5 * t / t.std()))[:, None]
    out = np.stack([bp(out[:, c] * am[:, 0], lo, hi) for c in (0, 1)], 1); H = signal.sosfilt(signal.butter(1, 3500, "highpass", fs=SR, output="sos"), out, axis=0); out = (out + H * (bright * (v - .4) * 1.5)[:, None]) * (v ** 1.1)[:, None]; k = int(.004 * SR); out[:k] *= np.linspace(0, 1, k)[:, None]
    return out / np.sqrt((out ** 2).mean()) * .05


def move(x, p0, p1, turn=0):
    u = np.arange(len(x)) / len(x); q = p0 + (p1 - p0) * u if not turn else .8 * np.sin(u * 2 * np.pi - .6); q = (q + 1) * np.pi / 4; return x * np.stack([np.cos(q), np.sin(q)], 1) * 1.414


def pencils(m, level=-26, lo=1500, hi=8000, cross=True, home=0):
    m.bus("pencil", "sfx", level=level, fx=[pb.HighpassFilter(400)], send={"room": -16, "hall": -22}, duck=-1.5); K = dict(lo=lo, hi=hi); g = 0
    def draw(a, z, gain, p0, p1, seed, turn=0, peak=.42): m.put("pencil", move(stroke(z - a, seed, peak=peak, **K), p0, p1, turn), a, gain, hit="pencil")
    a, z = m.ev("first_dot"); draw(a - .02, z, 0, -.45, .2, 1, peak=.38)                    # 最初の一点：長い「スーーッ」
    a, z = m.ev("circle_line"); draw(a, z + .25, -1, 0, 0, 3, turn=1, peak=.5)              # ひと筆の円：左右をぐるりと回る
    a, z = m.ev("line_draw"); draw(a, z + .15, .5, .05, .05, 4, peak=.35)                   # 境目の縦の線
    a, z = m.ev("home"); draw(a, z - .12, -4 + home, .4, -.3, 6, peak=.4)                   # 戻る：遠い一本


# ---------------------------------------------------------------- 透明な響き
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


def dots(m, bus, scale, g0=-15, g1=-9):
    """ならう点・渡る点：一つずつ小さな鈴。和音の音で少しずつ昇り、左から右へ渡る"""
    F, X = m.evs("follow_dot"), m.evs("cross_dot")
    for i, t in enumerate(F): m.put(bus, bell(scale[0][(i * 3) % len(scale[0])], 1.4, .6), t, g0 + (g1 - g0) * i / len(F), np.sin(i * 2.3) * .7, hit="bell")
    for i, t in enumerate(X): m.put(bus, bell(scale[1][min(len(scale[1]) - 1, i * len(scale[1]) // len(X))], 1.2, .6), t, g0 + (g1 - g0) * i / len(X), -.6 + 1.2 * i / len(X), hit="bell")


def hush(m, buses, t, w, deep=-30):
    """止まる瞬間 t の前 w 秒で、すっと息を止める（切り落とさず、響きは残す）"""
    for b in buses: m.B[b]["ride"] = sorted(m.B[b]["ride"] + [(0, 0), (t - w * 1.8, 0), (t - w * .35, deep), (t - .01, deep), (t + .02, 0), (m.D, 0)])


def scene(m):
    q = [m.ev("first_dot")[0], m.ev("follow")[0], m.ev("circle_line")[0], m.ev("split")[0], m.ev("cross")[0], m.ev("stop_dot"), m.ev("home")[0]]; return q


def close_pad(m, buses, w=1.3):
    for b in buses: m.B[b]["ride"] = sorted([p for p in m.B[b]["ride"] if p[0] < m.D - w] + [(m.D - w, 0), (m.D - .1, -15), (m.D, -26)])


def A(m):
    f, w, c, s, x, st, h = scene(m); B = m.beat; pencils(m, -26.5)
    m.bus("pad", "music", level=-24, fx=[pb.HighpassFilter(90), pb.PeakFilter(350, -3, .8)], send={"church": -7}, duck=-4, width=1.3); m.bus("piano", "music", level=-20.5, fx=[pb.PeakFilter(330, -3, .9), pb.LowpassFilter(8000), pb.Compressor(-26, 2, 15, 220)], send={"hall": -6, "church": -13}, width=.9, duck=-4.5)
    m.bus("bell", "music", level=-24, fx=[pb.HighpassFilter(400)], send={"church": -4}, duck=-3); m.bus("cello", "music", level=-29, fx=[pb.LowpassFilter(3000), pb.PeakFilter(300, -3, .8)], send={"church": -6}, pan=.2, duck=-4)
    CH = [(0, c, ["D3", "A3", "E4"], 0), (c, s, ["G2", "D3", "B3", "F#4"], 0), (s, st - .05, ["E3", "B3", "D4", "A4"], -1), (st + .02, h, ["B2", "F#3", "D4", "A4"], 0), (h, m.D - .4, ["D3", "A3", "E4", "F#4"], 1)]; airpad(m, "pad", CH, 850)
    dots(m, "bell", (["D5", "E5", "A5", "B5", "D6", "E6", "F#6"], ["B4", "D5", "E5", "A5", "B5", "D6"]))
    N = [(f, "A4", 2.6, 50), (f + .012, "D4", 2.6, 38), (f + B, "E5", 2.2, 44), (c - .02, "G2", 2.4, 42), (c, "D3", 2.4, 36), (c + .02, "B4", 2.4, 50), (c + B, "F#5", 2, 46), (c + B * 1.5, "D5", 1.8, 38)]                    # 一つ動く＝一音、流れになる＝和音が開く
    N += [(s, "E3", 2, 42), (s + .015, "D5", 2, 46), (s + B * .75, "A4", 1.6, 38), (x, "A2", 1.0, 40)]
    N += [(st, "A5", 3.2, 60)] + [(st + B * k, p, 2.4, v) for k, p, v in ((1.25, "F#5", 40), (1.75, "D5", 38)) if st + B * k < h - .2]                 # 一点だけ止まる：高い一音のあとは余白
    N += [(h, "D2", 2.2, 44), (h + .02, "A3", 2.2, 38), (h + .04, "F#4", 2.2, 40), (h + .06, "E5", 2.2, 50)] + ([(h + B * .9, "A5", 1.6, 36)] if h + B * .9 < m.D - .5 else []); m.play("piano", PRG["grand"], N, cc=[(0, 64, 100)] + [q for t in (c, s, st, h) for q in ((t - .04, 64, 0), (t + .06, 64, 100))], human=.01)
    m.put("bell", bell("A5", 3.4), st, 1, -.35, hit="bell"); m.put("bell", bell("D4", 2.2), s, -4, -.6, hit="bell"); m.put("bell", bell("E4", 2.2), s + .03, -4, .6); m.put("bell", bell("E5", 2.4), h, -4, .2)
    for t, z, p in ((c, s, "vc_B2"), (st + .1, h, "vc_F3"), (h, m.D - .3, "vc_D3")):   # 遠いチェロの合奏（実録音）
        n = min(z - t + .5, 5); y = load_foley(p)[int(.2 * SR):]; r = {"vc_F3": 2 ** (1 / 12), "vc_B2": 1.0, "vc_D3": 1.0}[p]; y = signal.resample(y, int(len(y) / r)); y = y[: int(n * SR)]; i = np.arange(len(y)) / SR; m.put("cello", y * (np.minimum(1, i / .8) * np.clip((len(y) / SR - i) / .9, 0, 1))[:, None], t, 0)
    hush(m, ["pad", "cello", "piano"], st, .3); close_pad(m, ["pad", "cello"]); m.master = dict(voice_space=("studio", -21), target=-16)


def B(m):
    f, w, c, s, x, st, h = scene(m); B = m.beat; pencils(m, -26.5, lo=1200, hi=7000, home=1)                        # 濃い鉛筆：少し低く丸い
    m.bus("harp", "music", level=-20.5, fx=[pb.HighpassFilter(80), pb.PeakFilter(300, -3, .8), pb.LowpassFilter(9000)], send={"hall": -6, "church": -14}, pan=-.12, duck=-4.5); m.bus("cel", "music", level=-24.5, fx=[pb.LowpassFilter(8000)], send={"church": -4}, pan=.2, duck=-3.5); m.bus("str", "music", level=-26, fx=[pb.HighpassFilter(170), pb.PeakFilter(400, -3, .7), pb.LowpassFilter(5200)], send={"church": -6}, duck=-5, width=1.3); m.bus("pad", "music", level=-28, fx=[pb.HighpassFilter(80), pb.PeakFilter(350, -3, .8)], send={"church": -8}, duck=-4, width=1.3)
    airpad(m, "pad", [(0, c, ["E3", "B3"], 0), (c, s, ["C3", "G3"], 0), (s, st - .05, ["A2", "E3"], 0), (st + .02, h, ["G2", "D3"], 0), (h, m.D - .4, ["E3", "B3", "F#4"], 0)], 700)
    R = [(f, ["E4", "B4", "F#5"], .34), (c, ["C3", "G3", "E4", "B4", "D5", "G5"], .5), (s, ["A2", "E3", "C4", "G4", "B4"], .5), (st + B * 1.1, ["G3", "D4", "B4", "A4"], .5), (h, ["E3", "B3", "G4", "B4", "F#5", "B5"], .22)]; E = [w, s, st, h, m.D]; N = []
    for (t, up, g), z in zip(R, (c, s, st - .35, h, m.D)): N += [(t + j * m.beat * g, u, 3, 58 - 3 * j + (j == len(up) - 1) * 6) for j, u in enumerate(up) if t + j * m.beat * g < z - .12]
    m.play("harp", PRG["harp"], N, human=.012)
    m.play("cel", PRG["celesta"], [(f, "B5", 2.5, 52), (c + B * 1.5, "D6", 2, 44), (st, "E6", 3, 62), (st + .02, "B5", 3, 46), (h + B * .75, "F#6", 1.6, 40)], human=0); m.hits += [(round(st, 3), "celesta")]; m.put("cel", bell("E5", 3.4), st, -5, 0); dots(m, "cel", (["E5", "G5", "B5", "D6", "E6", "F#6"], ["C5", "E5", "G5", "B5", "D6", "E6"]), -17, -11)
    for j, p in enumerate(("G4", "E5")): m.put("cel", bell(p, 2.0), s + .03 * j, -8, (-.6, .6)[j], hit="bell")
    m.play("str", PRG["slowstr"], [(t + .02, p, z - t, 42) for t, z, ch in ((c, s, ("E4", "B4", "G4")), (s, st - .3, ("E4", "C5", "G4")), (st + B, h, ("D4", "B4")), (h, m.D - .5, ("E4", "B4", "F#5"))) for p in ch], cc=[(t, 11, int(v)) for t, v in zip(np.arange(0, m.D, .06), np.interp(np.arange(0, m.D, .06), [0, c, (c + s) / 2, s, x, st - .3, h, h + .9, m.D - .2], [40, 40, 92, 60, 95, 60, 52, 92, 26]))], human=.03)
    hush(m, ["harp", "str", "pad"], st, .32); close_pad(m, ["pad", "str"]); m.master = dict(voice_space=("room", -20), target=-16)


def C(m):
    f, w, c, s, x, st, h = scene(m); B = m.beat; pencils(m, -26.5, lo=1900, hi=9000, home=-1)                       # 硬い鉛筆：細く、軽い
    m.bus("vib", "music", level=-20.5, fx=[pb.LowpassFilter(8500), pb.PeakFilter(420, -2, .9)], send={"hall": -6, "church": -15}, pan=-.18, duck=-5); m.bus("mar", "music", level=-26, fx=[pb.LowpassFilter(3200), pb.HighpassFilter(120)], send={"hall": -9}, pan=.3, duck=-5); m.bus("pad", "music", level=-26, fx=[pb.HighpassFilter(110), pb.PeakFilter(380, -3, .8)], send={"church": -7}, duck=-4, width=1.3); m.bus("bass", "music", level=-25.5, fx=[pb.LowpassFilter(1100), pb.HighpassFilter(40)], send={"room": -14}, duck=-3); m.bus("bell", "music", level=-24.5, fx=[pb.HighpassFilter(500)], send={"church": -4}, duck=-3)
    CH = [(0, c, "E2", ["B3", "D4", "F#4"], ["E4", "B4", "D5", "F#5"]), (c, s, "C2", ["B3", "E4", "G4"], ["E4", "G4", "B4", "D5"]), (s, st, "A1", ["C4", "E4", "B4"], ["E4", "A4", "B4", "E5"]), (st, h, "G1", ["B3", "D4", "A4"], ["D4", "A4", "B4", "D5"]), (h, m.D, "E2", ["B3", "D4", "F#4"], ["E4", "B4", "F#5", "B5"])]
    airpad(m, "pad", [(t + (.02 if t else 0), z - (.05 if z == st else .4 if z == m.D else 0), [midi(lo) + 12] + up, 0) for t, z, lo, up, _ in CH], 800); V, M = [], []
    for i in range(int(m.D / B * 2)):                       # 八分の静かな脈。点が動き始めてから現れ、止まると消え、最後は戻らない
        t = m.b(i / 2)
        if not (w - .05 < t < st - B * .7): continue
        ar = next(a for q, z, _, _, a in CH if q - .05 <= t < z - .05); u = (t - w) / (st - w); V.append((t, ar[(0, 2, 1, 3, 2, 1)[i % 6]], .9, 40 + 14 * u + 8 * (i % 6 == 0) + (i * 5) % 5))
        if t > c and i % 3 == 0: M.append((t, midi(ar[(i // 3) % 4]) - 12, .5, 48))
    V += [(f, "B4", 2.4, 50), (st, "B5", 3.4, 66), (st + .012, "E5", 3.2, 46), (h, "E4", 2.4, 48), (h + .03, "B4", 2.4, 46), (h + .06, "F#5", 2.4, 54)] + [(st + B * k, p, 2.2, 42) for k, p in ((2, "D5"), (2.5, "A4")) if st + B * k < h - .2]
    m.play("vib", PRG["vibes"], V, human=.006); m.play("mar", PRG["marimba"], M, human=.006); m.play("bass", PRG["upright"], [(max(0, t), midi(lo) + (12 if midi(lo) < 28 else 0), min(2.2, z - t), 58) for t, z, lo, _, _ in CH[1:]], human=.004)
    dots(m, "bell", (["E5", "F#5", "B5", "D6", "E6"], ["A4", "B4", "E5", "A5", "B5"]), -16, -10); m.put("bell", bell("B5", 3.2), st, -1, -.3, hit="bell"); [m.put("bell", bell(p, 1.8), s, -5, q, hit="bell") for p, q in (("E4", -.6), ("B4", .6))]
    hush(m, ["vib", "mar", "pad", "bass"], st, .28); close_pad(m, ["pad"]); m.master = dict(voice_space=("studio", -21), target=-15.5)
