"""A05 手描き 1 分図解。前半は人が集まる楽しい曲、消しゴムのひと拭きで曲が止まり、音が一つだけ残る。「同じ店なのに」は同じ節が短調で戻る。
A 近所のお姉さん＝ナイロン弦のギターが歌い、ウクレレ、ウッドベース、ブラシ。消えた後はフェルトピアノ
B 手元のささやき＝フェルトピアノ、チェレスタ、薄い弦。環境音は無し
C 落ち着いた好奇心＝柔らかいばちのマリンバとヴィブラフォン、ウッドベース。消えた後は低い弦とヴィブラフォンだけ
効果音は 1 本 3〜5 個。描く音の実録音（ペン・紙・風船・おもちゃ）は、聴き取りで「ノイズ」「漫画的」と言われたので全部やめ、人が並ぶ所は曲の音で数える"""
from engine import *
import os


# ---- 共通の道具（時刻はすべて拍と出来事から作る。場面の拍数が変わっても隙間なく埋まる）
def cells(k0, k1):
    """区間 [k0, k1) 拍を 4 拍ずつに割る。余り 1 は 3+2 に直し、小節が 1 拍だけにならないようにする"""
    o, k = [], k0
    while k < k1:
        L = k1 - k; n = 3 if L == 5 else min(4, L); o.append((k, n)); k += n
    return o


def near(m, t):
    return int(round(t / m.beat))


def swing(p, s=.5, g=.5):
    """拍の位置 p を跳ねさせる。g=.5 八分、g=.25 十六分。s=.5 なら真っ直ぐ、.66 で三連"""
    c = 2 * g; f = (p % c) / c; return p - p % c + c * (f * 2 * s if f < .5 else s + (f - .5) * 2 * (1 - s))


def gate(N, W):
    """W=[(始, 終)…] の間は弾かず、鳴っている音も止める（見せ場の前の「抜き」）"""
    o = []
    for t, p, d, v in N:
        if any(a - .03 <= t < b - .03 for a, b in W): continue
        for a, b in W:
            if t < a < t + d: d = max(.04, a - t)
        o.append((t, p, d, v))
    return o


def gate_d(H, W):
    return [h for h in H if not any(a - .03 <= h[0] < b - .03 for a, b in W)]


def tone(CH, t, p):
    """その瞬間に鳴っている和音の中で、p にいちばん近い音（出来事の時刻が動いても、必ず和音に乗る）"""
    up = [u for q, u in CH if q <= t + .03][-1]; pc = {midi(u) % 12 for u in up}; return min((q for q in range(p - 6, p + 7) if q % 12 in pc), key=lambda q: abs(q - p) + .1 * (q < p))


def climb(CH, T, p0, busy=()):
    """続く出来事に、和音の構成音を一つずつ上がっていく音をあてる（p0 から）。busy の音と半音でぶつかる時は、次の構成音へ飛ばす"""
    o, last = [], None
    for t in T:
        pc = {midi(u) % 12 for u in [u for q, u in CH if q <= t + .03][-1]}; on = [p for a, p, d, v in busy if a - .02 <= t + .05 < a + d]
        if last is not None and last >= p0 + 20: last -= 15                    # 上がり過ぎて金切り声にならないよう、2 オクターブ手前で一段下から上り直す
        c = [tone(CH, t, p0)] if last is None else [q for q in range(last + 1, last + 14) if q % 12 in pc]; last = next((q for q in c if all(abs(q - p) not in (1, 13) for p in on)), c[0]); o.append(last)
    return o


def pick(i, nc, L):
    """場面の i 番目の小節に使う和音の番号。最後の小節は必ず最後の和音（次の場面へつなぐ終止）にして、小節数が変わっても進行が途中で切れないようにする"""
    return L - 1 if nc > 1 and i == nc - 1 else i % max(1, L - 1)


def sing(N):
    """旋律の強弱：高い音へ向かって強く、長い音は支え、短い経過の音は軽く"""
    if not N: return N
    c = sum(p for _, p, _, _ in N) / len(N); return [(t, p, d, int(np.clip(v + 1.3 * np.clip(p - c, -9, 9) + (5 if d > .45 else -7), 30, 122))) for t, p, d, v in N]


def stop(N, z):
    """z の時刻で鳴っている音を止める（次の和音へ濁りを残さない）"""
    return [(t, p, min(d, z - t) if t < z - .02 else d, v) for t, p, d, v in N]


_lv = {}


def fo(m, bus, name, t, g=0, p=0, rate=1.0, at_peak=False, **k):
    """録音ごとの大小をそろえてから置く（g は聞こえの差だけを書く）。at_peak：当たった瞬間（最初に山の半分を超える所）を t に合わせる。engine の at_peak は余韻の山に合うことがあるので、ここで測る"""
    q = (name, str(k.get("cut")))
    if q not in _lv:
        x = load_foley(name); x = x[int(k["cut"][0] * SR):int(k["cut"][1] * SR)] if k.get("cut") else x; w = int(.05 * SR); e = np.convolve((x ** 2).mean(1), np.ones(w) / w, "same"); a = np.abs(x).max(1); _lv[q] = (-18 - 10 * np.log10(e.max() + 1e-9), int(np.argmax(a > a.max() * .5)) / SR)
    lev, on = _lv[q]; m.foley(bus, name, t - (on / rate if at_peak else 0), g + lev, p, rate, **k)
    if at_peak: m.hits.append((round(t, 3), name))


def last_hit(m, t):
    """最後の一打の時刻。t（最後の拍）がまだ語りの中なら、語り終わりの直後の十六分まで遅らせる（最後の言葉に当てない）"""
    z = max(p["t1"] for p in m.spec["phrases"]) + .03; q = m.beat / 4
    while t < z and t + q < m.D - .28: t += q
    return t


def guard(m, top=-27):
    """声がある時だけ：語りの最中に、声の帯域（400〜5k）で飛び出す打音・旋律だけを、その瞬間だけ押さえる。低音ときらめきは残す。
    engine の自動の下げは語り 1 本の平均で決まるので、見せ場の一打が最後の言葉に重なると負ける。top は声の平均（約 -21.5）より 5.5 dB 下"""
    if m.spec.get("provisional") and not os.environ.get("GHOST"): return
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    h, w, E = 480, int(.06 * SR), {}; bp = signal.butter(2, [300, 5000], "bandpass", fs=SR, output="sos"); b1 = signal.butter(1, [400, 5000], "bandpass", fs=SR, output="sos")
    def level(b):
        y = fx(b["x"], b["fx"]); return y, (b["level"] - lufs(y[: m.N]) if b["level"] is not None else 0)
    for n, b in m.B.items():
        if np.abs(b["x"]).max() < 1e-6: continue
        y, g = level(b); E[n] = (uniform_filter1d(signal.sosfilt(bp, y.mean(1)) ** 2, w)[::h] * 10 ** ((g + b["gain"] + b["duck"]) / 10) + 1e-12, g)
    tot = sum(v for v, _ in E.values()); t = np.arange(len(tot)) * h / SR; on = np.zeros(len(tot)); last = np.zeros(len(tot))
    for p in m.spec["phrases"]: on[(t > p["t0"] - .01) & (t < p["t1"] + .02)] = 1; last[(t > p["t1"] - .7) & (t < p["t1"] + .02)] = 4.5          # 語りの最後の 0.7 秒（落ちの言葉）は、さらに 4.5 dB 下まで
    over = uniform_filter1d(maximum_filter1d(np.clip(10 * np.log10(tot) - top + last, 0, 16) * on, 5), 5)
    for n, (v, g) in E.items():
        dip = over * np.clip((10 * np.log10(v / tot) + 19) / 7, 0, 1)
        if dip.max() < .5: continue
        b = m.B[n]; G = 10 ** (-np.interp(np.arange(m.L), np.arange(len(dip)) * h, dip) / 20); b["x"] = b["x"] + signal.sosfiltfilt(b1, b["x"], axis=0) * (G - 1)[:, None]
        if b["level"] is not None: b["gain"] += g - level(b)[1]           # 山を押さえた分だけ全体が持ち上がるのを防ぐ


def close(m):
    """最後の和音の余韻を、終わりの手前でなめらかに閉じる（曲は最後の拍で終わっている）"""
    for n in m.B: m.ride(n, [(0, 0), (m.D - .32, 0), (m.D - .02, -15)])
    guard(m)


def plan(m):
    """場面の変わり目が無い型なので、出来事から区切りを作る：描き出し／人が並ぶ／囲む・吹き出し／消す／書き直す／風"""
    T = [m.ev("person")[0], m.ev("lasso")[0], m.ev("erase")[0], m.ev("pen", 3)[0], m.ev("wind")[0]]; K = [0]; N = near(m, m.D)
    for i, t in enumerate(T): K.append(max(K[-1] + 1, int(np.floor(t / m.beat + .3)) if i == 0 else near(m, t)))
    K = [min(k, N - (5 - i)) for i, k in enumerate(K)]; return K, K[1:] + [N], N


PEN = ("pencil_mid1", "pencil_short5"); _tex = {}


def texture(name):
    """録音の大きさの波を平らにした「紙の目」（R10 の鉛筆と同じ作り）"""
    if name not in _tex: x = load_foley(name).mean(1); e = np.sqrt(signal.sosfiltfilt(signal.butter(1, 1 / .02 / 6.28, fs=SR, output="sos"), x ** 2).clip(1e-12)); x = (x / (e + .05 * e.max()))[e > .4 * np.percentile(e, 95)]; _tex[name] = x / x.std()
    return _tex[name]


def rub(m, er, ez, g=0, seed=0, lo=420, hi=2300, real=.35, frac=.5):
    """消しゴムは、やわらかい「スッ」を一度だけ。R10 の stroke と同じく、本物の粒と、録音の音色だけを写した息を混ぜる。明るい所は切り、入りも抜けも丸くする"""
    d = float(np.clip((ez - er) * frac, .42, .75)); n = int(d * SR); R = np.random.default_rng(seed + 13); u = np.arange(n) / n; v = np.sin(np.pi * u ** .8) ** 1.5; k = int(.09 * SR); h = np.hanning(k); out = np.zeros((n, 2))
    P = 0
    for q in PEN: f, w = signal.welch(texture(q), SR, nperseg=2048); P = P + w / w.sum()
    air = np.fft.irfft(np.fft.rfft(R.standard_normal(n)) * np.sqrt(np.interp(np.fft.rfftfreq(n, 1 / SR), f, P)), n)
    for c in (0, 1):
        y = np.zeros(n + 2 * k)
        for j, i in enumerate(range(0, n + k, k // 2)): t = texture(PEN[j % 2]); a = R.integers(0, max(1, len(t) - k)); w = t[a:a + k]; y[i:i + len(w)] += w * h[:len(w)]
        y = y[k // 2:k // 2 + n]; out[:, c] = real * y / y.std() + (1 - real) * air / air.std()
    mid = out.mean(1, keepdims=True); out = signal.sosfilt(signal.butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), mid + (out - mid) * .5, axis=0) * v[:, None]; q = (.35 - .6 * u + 1) * np.pi / 4; out *= np.stack([np.cos(q), np.sin(q)], 1) * 1.414
    m.bus("rub", "sfx", gain=g, send={"room": -12, "hall": -20}, duck=-1.5); m.put("rub", out / np.sqrt((out ** 2).mean()) * .05, er, 0, hit="eraser")


def alone(m, er, ez): return er + (ez - er) * .66                       # 消した後、静けさの中に一音だけ置く時刻


def pens(m, start, end, g=(0, 0)):
    """手元の小さな音は二つだけ：ペンを置く、最後にペンを寝かせる"""
    m.bus("desk", "sfx", gain=-9, fx=[pb.HighpassFilter(90), pb.LowpassFilter(2800)], send={"room": -9, "studio": -16}, duck=-2); fo(m, "desk", start, .03, g[0], -.25, .85, at_peak=True); fo(m, "desk", "a05_pentap", end, g[1], .3, .8, at_peak=True)


def strum(t, up, d, v, gap=.013):
    """弦を順に鳴らす。弾き始めの弦が強く、奥へ行くほど弱い"""
    return [(t + gap * j, u, d - gap * j, v - 4 * j) for j, u in enumerate(up)]


def A(m):
    """ハ長調、八分をゆるく跳ねる。ギターの節をウクレレとブラシが支える。並ぶ人は柔らかいマリンバの一音ずつ。消えた後は、同じ節をフェルトピアノがイ短調でぽつぽつ弾き、ヘ短調の六の和音で宙に浮いたまま終わる"""
    b, sw = m.b, lambda p: m.b(swing(p, .57)); K0, K1, N = plan(m); er, ez = m.ev("erase"); end = last_hit(m, b(N - 1)); W = [(er, ez)]
    U = {"C": (36, [60, 64, 67, 71]), "Am": (33, [60, 64, 67, 69]), "F": (41, [60, 65, 67, 69]), "G": (43, [59, 62, 65, 69]), "Dm": (38, [60, 62, 65, 69]), "Am9": (33, [59, 60, 64, 67]), "Fm": (41, [56, 60, 62, 65])}
    HAR = [["C"], ["C", "Am", "F", "G"], ["F", "Dm", "G"], [], ["Am9"], ["Fm"]]
    MEL = [[[(.5, "G4", .5), (1, "C5", .5), (1.5, "D5", .5), (2, "E5", 1.5)]],
           [[(0, "E5", 1), (1, "G5", .5), (1.5, "A5", 1), (2.5, "G5", .5), (3, "E5", .9)], [(0, "C5", 1), (1, "E5", .5), (1.5, "D5", 1.4), (3, "C5", .9)], [(0, "A4", 1), (1, "C5", .5), (1.5, "F5", 1.4), (3, "E5", .9)], [(0, "D5", .5), (.5, "B4", .5), (1, "G4", .9), (2, "B4", .5), (2.5, "D5", 1.4)]],
           [[(0, "A5", 1), (1, "G5", .5), (1.5, "F5", 1), (2.5, "E5", .5), (3, "D5", .9)], [(0, "F5", 1), (1, "E5", .5), (1.5, "D5", 1.4)], [(0, "D5", 1), (1, "B4", .5), (1.5, "D5", 1.4)]]]
    uk, bs, gt, mb, ft, br, pd, CH = [], [], [], [], [], [], [], []; R = np.random.default_rng(5)
    for s, (k0, k1) in enumerate(zip(K0, K1)):
        if not HAR[s]: continue
        cs = cells(k0, k1)
        for i, (k, n) in enumerate(cs):
            hi = pick(i, len(cs), len(HAR[s])); root, up = U[HAR[s][hi]]; CH.append((b(k), up)); g = lambda q: sw(k + q)
            if s >= 4: bs += [(g(0), root, (n - .1) * m.beat, 62)]; pd += [(b(k), u, n * m.beat, 56) for u in up[:3]]; continue
            for q, l, v in ((0, .9, 66), (1, .35, 58), (1.5, .8, 50), (2.5, .4, 52), (3, .8, 62)):
                if q < n: uk += strum(g(q), up if q != 1.5 else up[::-1][:3], min(l, n - q) * m.beat, v)
            bs += [(g(q), root + d, l * m.beat, v) for q, d, l, v in ((0, 0, 1.3, 88), (1.5, 0, .4, 60), (2, 7 if root < 40 else -5, 1.2, 78), (3.5, 0, .4, 58)) if q < n]
            gt += sing([(g(q), midi(p), min(d, n - q) * m.beat * .98, 84) for q, p, d in MEL[s][hi] if q < n - .1])
            if s: br += [(g(q), KIT["brush"], int(v + R.integers(-4, 5))) for q, v in ((0, 30), (1, 52), (2, 28), (2.5, 22), (3, 54), (3.5, 24)) if q < n]
    if er - b(K0[3]) > .1: CH.append((b(K0[3]), U["C"][1])); uk += strum(b(K0[3]), U["C"][1], er - b(K0[3]), 66); bs += [(b(K0[3]), 36, er - b(K0[3]), 82)]
    CH.sort(); mb += [(e[1] - .02, p, .5, 60 + 3 * i) for i, (e, p) in enumerate(zip(m.evs("person"), climb(CH, [e[1] - .02 for e in m.evs("person")], 67, gt)))]; w = m.ev("write")[1]; mb += [(w + .07 * j, tone(CH, w, q), .7, 66 - 4 * j) for j, q in enumerate((72, 79))]
    # 消えた後：フェルトピアノの一音 → 同じ節（ミ・ソ・ラ）が短調で遅く戻る → 宙に浮いた和音 → 最後に一音
    a4, a5 = K0[4], K0[5]; ft += [(alone(m, er, ez), 64, 1.0, 62)] + [(b(a4 + q), p, d * m.beat, v) for q, p, d, v in ((0, 45, 2, 50), (0, 64, .95, 66), (1, 67, .95, 62), (1.5, 59, .5, 44)) if a4 + q < a5] + strum(b(a5), [53, 56, 60, 62], m.D - b(a5), 56, .02) + [(b(a5), 68, 1.4 * m.beat, 64), (end, 74, m.D - end, 58)]
    m.bus("gtr", "music", level=-20.5, fx=[pb.HighpassFilter(120), pb.PeakFilter(260, -2, 1), pb.LowpassFilter(7500)], send={"room": -9, "hall": -15}, pan=.1, duck=-5.5); m.play("gtr", PRG["nylon"], gate(gt, W), human=.01)
    m.bus("uke", "music", level=-24, fx=[pb.HighpassFilter(180), pb.LowpassFilter(5500)], send={"room": -9, "hall": -17}, pan=-.34, duck=-6); m.play("uke", 24, gate(uk, W), bank=8, human=.008)
    m.bus("mar", "music", level=-26, fx=[pb.HighpassFilter(160), pb.LowpassFilter(4200)], send={"room": -9, "hall": -13}, pan=.36, duck=-4); m.play("mar", PRG["marimba"], gate(mb, W), human=.006)
    m.bus("bass", "music", level=-22, fx=[pb.HighpassFilter(38), pb.PeakFilter(800, 2, 1), pb.LowpassFilter(3000), pb.Compressor(-22, 2.2, 12, 140)], send={"room": -16}, duck=-2.5); m.play("bass", PRG["upright"], gate(bs, W), human=.008)
    m.bus("brush", "music", level=-32, fx=["lowcut300", pb.LowpassFilter(7000)], send={"room": -9}, pan=-.08, duck=-3); m.kit("brush", gate_d(br, W), 40, human=.008)
    m.bus("felt", "music", level=-24, fx=[pb.HighpassFilter(60), pb.LowShelfFilter(220, 2), pb.LowpassFilter(3800)], send={"hall": -8, "room": -12}, duck=-4); m.play("felt", PRG["grand"], ft, bank=8, human=.012)
    m.bus("pad", "music", level=-33, fx=[pb.HighpassFilter(150), pb.LowpassFilter(2000)], send={"hall": -6}, width=1.2, duck=-4); m.play("pad", PRG["slowstr"], pd, human=.01); m.hits.append((round(b(a5), 3), "wind"))
    pens(m, "r02_block2", end, (-3, -5)); rub(m, er, ez, -7.5, 1); close(m); m.master = dict(voice_space=("room", -22), target=-14.5)


def B(m):
    """手元のささやき：弱音ピアノの節とチェレスタ、下にごく薄い弦。紙やペンの環境音は置かず、静けさは曲の余白で作る。消えた後はニ短調へ、なめらかに沈む"""
    b = m.b; K0, K1, N = plan(m); er, ez = m.ev("erase"); end = last_hit(m, b(N - 1)); W = [(er + .05, ez)]
    C = {"F": (41, [57, 60, 64, 67]), "Dm": (38, [53, 57, 60, 64]), "Bb": (46, [53, 57, 60, 62]), "Gm": (43, [53, 58, 62, 69]), "Cs": (36, [53, 58, 60, 67]), "Db": (37, [53, 56, 60, 63]), "Bbm": (46, [53, 56, 61, 65])}
    HAR = [["F"], ["Dm", "Bb"], ["Gm", "Cs", "F"], ["Cs"], ["Dm", "Bb"], ["Gm"]]
    # 弱音ピアノの節：「ターーン・タ・ターン」と下りてくる 1 つの形を、和音ごとに移す。線を描く間は長い音で待つ
    MEL = {"F": [(0, "C5", .9), (1, "A4", .5), (1.5, "G4", 1.4), (3, "A4", .9)], "Dm": [(0, "F5", 1.4), (1.5, "E5", .5), (2, "C5", 1.8)], "Bb": [(0, "D5", 1.4), (1.5, "C5", .5), (2, "A4", 1.8)], "Gm": [(0, "Bb4", .9), (1, "D5", .5), (1.5, "F5", 1.4), (3, "D5", .9)], "Cs": [(0, "G5", 1.4), (1.5, "F5", .5), (2, "D5", 1.8)], "Db": [(0, "Ab4", .9), (1, "F4", 1)], "Bbm": [(0, "Db5", 1.4), (1.5, "C5", .5), (2, "Ab4", 1.8)]}
    pd, fe, me, CH = [], [], [], []
    for s, (k0, k1) in enumerate(zip(K0, K1)):
        cs = cells(k0, k1)
        for i, (k, n) in enumerate(cs):
            h = HAR[s][pick(i, len(cs), len(HAR[s]))]; root, up = C[h]; CH.append((b(k), up)); L = n * m.beat; pd += [(b(k), u, L - .03, 52) for u in up[:3]]
            if s == 3: continue                          # 消している間は、手と、落ちていく音だけ
            fe += [(b(k), root, L - .03, 56)] + [(b(k + q), up[j], min(1.6, n - q) * m.beat - .02, v) for q, j, v in ((.5, 1, 40), (1, 2, 46), (1.5, 0, 38), (2.5, 2, 44), (3, 1, 40), (3.5, 3, 36)) if q < n]
            me += sing([(b(k + q), midi(p), min(d, n - q) * m.beat, 72) for q, p, d in MEL[h] if q < n - .1])
    me = stop(gate([x for x in me if x[0] < end - .02], W), end); fe = stop(gate([x for x in fe if x[0] < end - .02], W), end)
    if er - b(K0[3]) > .1: fe += strum(b(K0[3]), [41, 53, 57, 60, 64], er - b(K0[3]) + .05, 56, .02); me.append((b(K0[3]), 69, er - b(K0[3]) + .05, 66))          # ヘ長調にいったん落ち着いてから、消える
    # チェレスタは出来事の頭に一音。人が並ぶと一段ずつ上がり、消すと落ちていく
    P = m.evs("pen")[3:]; ce = [(.04, 76, 1.2, 58), (.04 + m.beat, 84, 1.6, 48)] + [(z, p, 1.2, 52 + 5 * i) for i, ((a, z), p) in enumerate(zip(m.evs("person"), climb(CH, [z for a, z in m.evs("person")], 74, me)))]
    ce += [(t, q, 1.4, v) for t, q, v in ((m.ev("lasso")[1], 82, 58), (m.ev("write")[1], 84, 68), (m.ev("write")[1] + .09, 89, 60), (P[0][0], 77, 52), (P[2][1], 77, 48))]
    ce = stop([(t, next((q for d0 in (0, 3, -3, 5, -5, 8) for q in [tone(CH, t, p + d0)] if all(abs(q - x[1]) not in (1, 13) for x in me if x[0] - .02 <= t + .05 < x[0] + x[2])), tone(CH, t, p)), d, v) for t, p, d, v in ce if t < end - .02], end) + [(alone(m, er, ez), 72, 1.4, 60), (end, 76, 1.6, 46)]
    ce.sort(); cut = [t for t, _ in CH] + [end]          # 余韻は和音の変わり目で止め、隣の音と半音で濁る時は次の音で止める
    for i, (t, p, d, v) in enumerate(ce):
        z = min([c for c in cut if c > t + .1] + [t + d]); z = min([z] + [q[0] for q in ce[i + 1:] + me if q[0] > t + .06 and abs(q[1] - p) in (1, 13)]); ce[i] = (t, p, min(d, z - t), v)
    m.bus("cel", "music", level=-21, fx=[pb.LowpassFilter(6500), pb.LowShelfFilter(400, 2)], send={"hall": -9, "room": -14}, pan=.18, duck=-4); m.play("cel", PRG["celesta"], ce, human=.008)
    m.bus("felt", "music", level=-20, fx=[pb.HighpassFilter(40), pb.LowShelfFilter(200, 3), pb.PeakFilter(1400, 1.5, .7), pb.LowpassFilter(4800), pb.Compressor(-26, 2, 10, 200)], send={"hall": -11, "room": -12}, pan=-.12, width=.8, duck=-4); m.play("felt", PRG["grand"], fe + me + [(end, u, 1.4, v) for u, v in ((38, 46), (50, 38), (57, 38), (60, 40), (65, 48))], bank=8, cc=[(0, 64, 0)], human=.012)
    m.bus("bass", "music", level=-24, fx=[pb.HighpassFilter(38), pb.PeakFilter(700, 3, .8), pb.LowpassFilter(3000)], send={"room": -14}, duck=-2.5); m.play("bass", PRG["upright"], [x for x in fe if x[1] < 47] + [(end, 38, 1.4, 46)], human=.006)          # 弱く弾いたコントラバス：低い所を 1 本だけ支える
    m.bus("pad", "music", level=-28, fx=[pb.HighpassFilter(160), pb.LowpassFilter(2600)], send={"hall": -6}, width=1.3, duck=-4); m.play("pad", PRG["slowstr"], stop([x for x in pd if x[0] < end - .02], end) + [(end, u, m.D - end, 46) for u in (53, 57, 60)], bank=0, human=.01)
    # ---- 手元：ペンを置く、消しゴムのひと拭き、最後にペンを寝かせる。風は薄い弦が受け持つ
    m.hits.append((round(b(K0[5]), 3), "wind")); pens(m, "a05_tap", end, (-4, -7)); rub(m, er, ez, -8, 2, 380, 2000, .3, .4); close(m); m.master = dict(voice_space=("booth", -19), target=-15)


def C(m):
    """ト長調。柔らかいばちのマリンバが八分で静かに回り、ヴィブラフォンが節を歌う。並ぶ人はマリンバが一段ずつ上がって数える。消えた後は、同じ節がト短調で戻り、動きが止まって低い弦だけになる"""
    b = m.b; K0, K1, N = plan(m); er, ez = m.ev("erase"); end = last_hit(m, b(N - 1)); W = [(er, ez)]; R = np.random.default_rng(9)
    H = {"G": (43, [55, 59, 62, 66]), "C": (36, [55, 60, 64, 67]), "D": (38, [54, 60, 62, 66]), "Em": (40, [55, 59, 62, 67]), "Am": (45, [55, 60, 64, 67]), "Gm": (43, [55, 58, 62, 65]), "Cm": (36, [55, 58, 60, 63]), "Eb": (39, [55, 58, 62, 67])}
    HAR = [["G"], ["G", "Em", "C", "D"], ["C", "Am", "Em", "D"], [], ["Gm", "Eb"], ["Cm"]]
    MEL = [[[(0, "D5", 1), (1, "B4", .5), (1.5, "G4", 1.4)]],
           [[(0, "D5", 1), (1, "E5", .5), (1.5, "D5", 1), (2.5, "B4", .5), (3, "G4", .9)], [(0, "B4", 1), (1, "D5", .5), (1.5, "G5", 1.4), (3, "F#5", .9)], [(0, "E5", 1), (1, "G5", .5), (1.5, "E5", 1), (2.5, "D5", .5), (3, "C5", .9)], [(0, "D5", 1), (1, "C5", .5), (1.5, "A4", 1.4), (3, "B4", .9)]],
           [[(0, "G5", 1), (1, "E5", .5), (1.5, "G5", 1), (2.5, "E5", .5), (3, "D5", .9)], [(0, "E5", 1), (1, "C5", .5), (1.5, "E5", 1.4)], [(0, "G5", 1), (1, "D5", .5), (1.5, "B4", 1.4)], [(0, "F#5", 1.4), (1.5, "E5", .5), (2, "D5", 1.6)]], [],
           [[(0, "D5", 1), (1, "Bb4", .5), (1.5, "G4", 1.4)], [(0, "Bb4", 1.6)]], [[]]]
    mb, vb, bs, br, pd, CH = [], [], [], [], [], []
    for s, (k0, k1) in enumerate(zip(K0, K1)):
        if not HAR[s]: continue
        cs = cells(k0, k1)
        for i, (k, n) in enumerate(cs):
            hi = pick(i, len(cs), len(HAR[s])); root, up = H[HAR[s][hi]]; CH.append((b(k), up)); g = lambda q: b(k + q)
            vb += sing([(g(q), midi(p), min(d, n - q) * m.beat, 78 - 8 * (s >= 4)) for q, p, d in MEL[s][hi] if q < n - .1])
            if s >= 4: bs += [(g(0), root, (n - .1) * m.beat, 60)]; pd += [(g(0), u, n * m.beat, 58) for u in [root + 12] + up[1:]]; continue
            mb += [(g(q / 2), up[[0, 2, 1, 3, 2, 1, 3, 2][q % 8]], .3, [70, 46, 56, 50][q % 4] - 8 * (s == 0) + int(R.integers(-3, 4))) for q in range(n * 2)]
            bs += [(g(q), root + d, l * m.beat, v) for q, d, l, v in ((0, 0, 1.7, 86), (2, 7 if root < 42 else -5, 1.2, 74), (3.5, 0, .4, 54)) if q < n]
            if s: br += [(g(q), KIT["brush"], v) for q, v in ((1, 44), (2.5, 22), (3, 48)) if q < n]
    if er - b(K0[3]) > .1: mb += strum(b(K0[3]), H["G"][1], er - b(K0[3]), 62, .02); bs += [(b(K0[3]), 43, er - b(K0[3]), 80)]; vb += [(b(K0[3]), 74, er - b(K0[3]), 72)]
    mb += [(e[1], p, .5, 70 + 3 * i) for i, (e, p) in enumerate(zip(m.evs("person"), climb(CH, [e[1] for e in m.evs("person")], 71, vb)))]; vb += [(alone(m, er, ez), 74, 1.2, 66), (end, 74, m.D - end, 54)] + strum(b(K0[5]), [63, 67, 70], end - b(K0[5]) + .3, 58, .03)
    m.bus("mar", "music", level=-22.5, fx=[pb.HighpassFilter(110), pb.PeakFilter(2600, -3, .8), pb.LowpassFilter(3800)], send={"room": -9, "hall": -14}, pan=-.24, duck=-5.5); m.play("mar", PRG["marimba"], gate(mb, W), human=.009)
    m.bus("vibes", "music", level=-21.5, fx=[pb.HighpassFilter(180), pb.LowpassFilter(6000)], send={"studio": -10, "hall": -12}, pan=.2, duck=-5); m.play("vibes", PRG["vibes"], gate(vb, W) + [x for x in vb if abs(x[0] - alone(m, er, ez)) < 1e-6], human=.01)
    m.bus("bass", "music", level=-22, fx=[pb.HighpassFilter(38), pb.PeakFilter(800, 2, 1), pb.LowpassFilter(2800), pb.Compressor(-22, 2.2, 12, 140)], send={"room": -15}, duck=-2.5); m.play("bass", PRG["upright"], gate(bs, W), human=.008)
    m.bus("brush", "music", level=-33, fx=["lowcut300", pb.LowpassFilter(6500)], send={"room": -9}, pan=.08, duck=-3); m.kit("brush", gate_d(br, W), 40, human=.008)
    m.bus("low", "music", level=-28, fx=[pb.HighpassFilter(70), pb.LowpassFilter(1800)], send={"hall": -6}, width=1.2, duck=-4); m.play("low", PRG["slowstr"], pd, human=.01); m.hits.append((round(b(K0[5]), 3), "wind"))
    pens(m, "a05_box2", end, (-4, -6)); rub(m, er, ez, -8, 3, 400, 2100, .4, .45); close(m); m.master = dict(voice_space=("room", -22), target=-14.5)
