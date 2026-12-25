"""A05 手描き 1 分図解。描く音が先、曲はその手つきに付いていく。列を消すと曲も消え、「同じ店なのに」で短調に変わる。
A 近所のお姉さん＝ウクレレ、口笛、手拍子、鉄琴。マーカーの実音
B 手元のささやき＝ペン・紙・消しゴムが主役。チェレスタは節の頭だけ
C 好奇心のかたまり＝本物のおもちゃの鉄琴、リコーダー、手拍子、小太鼓、紙箱。マーカーの「キュッ」と風船"""
from engine import *
import audio as SY                                       # 合成の部品（低音・キック）。engine の A は、この下の A(m) と名前がぶつかる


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


def run(m, bus, name, a, z, g=0, p=0, rate=1.0, **k):
    """続く動き（始, 終）に長さを合わせる。録音の頭の静かな所は飛ばし、動き出しと同時に鳴らす。縮め過ぎると濁るので、元が長い時は頭から切って使う"""
    c = k.pop("cut", None); x = np.abs(load_foley(name)).max(1); i0, i1 = (0, len(x)) if c is None else (int(c[0] * SR), min(len(x), int(c[1] * SR))); x = x[i0:i1]; e = np.convolve(x, np.ones(480) / 480, "same"); on = i0 / SR + max(0, int(np.argmax(e > e.max() * .3)) / SR - .006); d = max(.12, z - a); on = on if (i1 / SR - on) / rate > .35 * min(d, (i1 - i0) / SR) else i0 / SR; L = (i1 / SR - on) / rate; L = min(L, d * 1.5)
    fo(m, bus, name, a, g, p, rate, cut=(round(on, 3), round(on + L * rate, 3)), dur=min(d, 1.7 * L), fade=k.pop("fade", (.008, .06)), **k)


def close(m):
    """最後の和音の余韻を、終わりの手前でなめらかに閉じる（曲は最後の拍で終わっている）"""
    for n in m.B: m.ride(n, [(0, 0), (m.D - .32, 0), (m.D - .02, -15)])


def plan(m):
    """場面の変わり目が無い型なので、出来事から区切りを作る：描き出し／人が並ぶ／囲む・吹き出し／消す／書き直す／風"""
    T = [m.ev("person")[0], m.ev("lasso")[0], m.ev("erase")[0], m.ev("pen", 3)[0], m.ev("wind")[0]]; K = [0]; N = near(m, m.D)
    for i, t in enumerate(T): K.append(max(K[-1] + 1, int(np.floor(t / m.beat + .3)) if i == 0 else near(m, t)))
    K = [min(k, N - (5 - i)) for i, k in enumerate(K)]; return K, K[1:] + [N], N


def draw(m, bus, take, g=0, rates=(1, 1.06, .95, 1.03, .98)):
    """映像でペン先が動く間だけ鳴らす。take = 録音の並び（続けて同じ物を使わない）"""
    J = [(e, p) for e, p in zip(m.evs("pen"), (-.4, -.35, -.5, -.4, -.3, .1))] + [(e, .0 + .16 * i) for i, e in enumerate(m.evs("person"))] + [(m.ev("lasso"), .3), (m.ev("arrow"), .2), (m.ev("bubble"), .1), (m.ev("write"), .15)]; J.sort(key=lambda j: j[0][0])
    for i, ((a, z), p) in enumerate(J): run(m, bus, take[i % len(take)], a, z, g + [0, -1.5, .5, -1][i % 4], p, rates[i % len(rates)], fade=(.012, .07))
    return J


def whistle(m, bus, N, g=0, breath=.05):
    """口笛：音から音へなめらかに滑り、遅れてビブラートが付く。息の音を音程の周りだけに混ぜる"""
    L = int((m.D + .6) * SR); f = np.zeros(L); a = np.zeros(L); vib = np.zeros(L)
    for i, (t, p, d, v) in enumerate(N):
        i0, i1 = int(t * SR), min(L, int((t + d) * SR)); nx = int(N[i + 1][0] * SR) if i + 1 < len(N) else L; f[i0:nx] = hz(p); n = i1 - i0
        if n < 100: continue
        e = np.minimum(1, np.minimum(np.arange(n) / (.035 * SR), (n - np.arange(n)) / (.06 * SR))); a[i0:i1] = np.maximum(a[i0:i1], e * (v / 127) * (1 - .15 * np.arange(n) / n)); vib[i0:i1] = np.clip((np.arange(n) / SR - .16) / .2, 0, 1)
    f[: int(N[0][0] * SR)] = hz(N[0][1]); q = math.exp(-1 / (.022 * SR)); lf = signal.lfilter([1 - q], [1, -q], np.log(f), zi=[np.log(f[0]) * q])[0]; t = np.arange(L) / SR; lf += vib * np.sin(2 * np.pi * 5.6 * t) * .011 + np.sin(2 * np.pi * .7 * t) * .002
    ph = 2 * np.pi * np.cumsum(np.exp(lf)) / SR; s = np.sin(ph) + .06 * np.sin(2 * ph) + .02 * np.sin(3 * ph); R = np.random.default_rng(2); nz = signal.sosfilt(signal.butter(2, 500, fs=SR, output="sos"), R.standard_normal(L)); s = s * (1 + .04 * nz * 6) + breath * 14 * nz * np.sin(ph) + breath * .5 * signal.sosfilt(signal.butter(2, [1500, 6000], "bandpass", fs=SR, output="sos"), R.standard_normal(L))
    m.put(bus, s * a * .3, 0, g)


def claps(m, bus, T, g=0):
    for i, t in enumerate(T):
        for j, (n, p, r) in enumerate((("a05_clap1", -.5, 1.0), ("a05_clap2", .45, .94), ("a05_clap1", .1, 1.17))): fo(m, bus, n, t + [0, .008, .015][j] + .004 * ((i * 3 + j) % 3), g - j * 1.5 + (i % 2), p, r * (1 + .02 * ((i + j) % 3 - 1)), at_peak=True)


def A(m):
    """ハ長調。ウクレレを弾きながら描いている人。人が並ぶほど手拍子と低音が増え、消しゴムで曲も止まる"""
    b, sw = m.b, lambda p: m.b(swing(p, .6, .25)); K0, K1, N = plan(m); er, ez = m.ev("erase"); end = b(N - 1); W = [(er, ez)]
    U = {"C": (36, [67, 64, 67, 72]), "Am": (33, [69, 64, 67, 72]), "F": (41, [69, 65, 67, 72]), "G": (43, [67, 62, 67, 71]), "Dm": (38, [69, 62, 65, 72]), "E7": (40, [68, 62, 64, 71]), "Fm": (41, [68, 65, 67, 72]), "G7": (43, [67, 62, 65, 71]), "Am9": (33, [67, 64, 71, 76])}
    HAR = [["C"], ["C", "Am", "F", "G"], ["F", "G", "E7", "Am"], [], ["Dm", "E7", "Am"], ["Fm", "Am9"]]
    MEL = [[[(0, "E6", .5), (.75, "G6", .25), (1, "A6", .75)]],
           [[(0, "G6", .75), (1, "E6", .25), (1.5, "D6", .25), (2, "C6", .75), (3, "D6", .5), (3.5, "E6", .5)], [(0, "A5", .75), (1, "C6", .5), (1.75, "E6", .25), (2, "D6", 1.2), (3.5, "C6", .5)], [(0, "A5", .5), (.75, "C6", .25), (1, "F6", 1), (2.5, "E6", .5), (3, "D6", .9)], [(0, "B5", .5), (.75, "D6", .25), (1, "G6", 1.5)]],
           [[(0, "F6", 1), (1.5, "E6", .25), (1.75, "F6", .25), (2, "A6", 1.4)], [(0, "G6", .75), (1, "F6", .25), (1.5, "D6", .5), (2, "B5", 1.4)], [(0, "E6", .5), (.75, "D6", .25), (1, "B5", 1.4)], [(0, "C6", 1.8)]], [],
           [[(0, "A5", 1), (1.5, "D6", .5), (2, "C6", 1)], [(0, "B5", 1), (1.5, "G#5", .5), (2, "E5", .9)], [(0, "A5", 1)]], [[(0, "Ab5", .9)], []]]
    uk, bs, wh, gl, cp, sh = [], [], [], [], [], []
    CH = []
    for s, (k0, k1) in enumerate(zip(K0, K1)):
        if not HAR[s]: continue
        cs = cells(k0, k1)
        for i, (k, n) in enumerate(cs):
            hi = pick(i, len(cs), len(HAR[s])); root, up = U[HAR[s][hi]]; CH.append((b(k), up)); g = lambda q: sw(k + q); soft = s >= 4
            if not soft:                                 # 下・下上・上下上。上げは高い弦から、弱く短く
                for q, dn, v in ((0, 1, 96), (.75, 1, 66), (1, 1, 88), (1.5, 0, 58), (1.75, 1, 52), (2.25, 0, 62), (2.5, 1, 78), (3, 1, 90), (3.5, 0, 60), (3.75, 1, 50)):
                    if q < n: uk += [(g(q) + j * (.009 if dn else .006), u, (.42 if q in (0, 1, 3) else .16) * m.beat, v - 4 * j) for j, u in enumerate(up if dn else up[::-1][:3])]
            else: uk += [(g(q), up[j % 4] - (0 if j else 0), 1.2 * m.beat, 74 - 5 * j) for j, q in enumerate((0, .5, 1, 1.5, 2, 3)) if q < n]
            bs += [(g(q), root + d, l * m.beat, v) for q, d, l, v in (((0, 0, .8, 98), (1.5, 0, .35, 66), (2, 7 if root < 40 else -5, .8, 90), (3.5, 0, .35, 68)) if not soft else ((0, 0, 1.7, 74),)) if q < n and s]
            wh += sing([(g(q), midi(p) - 12, min(d, n - q) * m.beat, 94) for q, p, d in MEL[s][hi] if q < n - .1])
            if s in (1, 2): cp += [g(q) for q in ((1, 3) if s == 1 else (1, 2.5, 3)) if q < n]; sh += [(g(q / 4), [62, 26, 46, 34][q % 4]) for q in range(n * 4)]; gl += [(g(q), up[j] + 12, .2, 62) for q, j in ((2.5, 3), (3.5, 1)) if q < n and s == 2]
            if s == 4: sh += [(g(q), 40) for q in range(1, n, 2)]
    Q = lambda x: [y for y in x if y[0] < end - .02]; uk = stop(gate(Q(uk), W), end); bs = gate(Q(bs), W); wh = gate(Q(wh), W); gl = Q(gate(gl, W))
    gl += [(m.ev("write")[1], u, 1, 84) for u in {tone(CH, m.ev("write")[1], q) for q in (79, 84, 88)}] + [(e[1] - .02, p, .4, 62 + 5 * i) for i, (e, p) in enumerate(zip(m.evs("person"), climb(CH, [e[1] - .02 for e in m.evs("person")], 84, wh)))]
    L = ez - er; uk += [(er + L * q, u, .3, 70 - 9 * j) for j, (q, u) in enumerate(((.12, 72), (.34, 67), (.56, 64), (.8, 59)))]           # 消えていく：単音がぽつぽつ落ちる
    uk += [(end + j * .03, u, 1, 82 - 4 * j) for j, u in enumerate((57, 64, 67, 71, 76))]
    m.bus("uke", "music", level=-19.5, fx=[pb.HighpassFilter(170), pb.PeakFilter(2800, 1.5, .8), pb.HighShelfFilter(7000, 1)], send={"room": -9, "hall": -21}, pan=-.2, duck=-6); m.play("uke", 24, uk, bank=8, human=.006); m.play("uke", PRG["nylon"], [(t, p, d, v * .7) for t, p, d, v in uk], gain=-5, human=.004)
    m.bus("whis", "music", level=-23.5, fx=[pb.HighpassFilter(400), pb.LowpassFilter(7000)], send={"room": -10, "hall": -12}, pan=.12, duck=-6); whistle(m, "whis", wh)
    m.bus("bass", "music", level=-21.5, fx=[pb.HighpassFilter(40), pb.PeakFilter(800, 2.5, 1), pb.LowpassFilter(3500), pb.Compressor(-22, 2.5, 10, 120)], send={"room": -18}, duck=-2.5); m.play("bass", PRG["upright"], bs + [(end, 33 + 12, .5, 84)], human=.006)
    m.bus("glock", "music", level=-29, fx=[pb.HighpassFilter(500), pb.LowpassFilter(9000)], send={"room": -9, "hall": -11}, pan=.35, duck=-4); m.play("glock", PRG["glock"], gl, human=.005)
    m.bus("hand", "music", level=-25.5, fx=["lowcut300", pb.LowpassFilter(9500)], send={"room": -8}, duck=-3); claps(m, "hand", [t for t in cp if gate_d([(t, 0)], W)]); m.kit("hand", gate_d([(t, KIT["shaker"], v) for t, v in sh], W), 0, gain=-4); m.kit("hand", gate_d([(sw(k + q), KIT["kick"], v) for k in range(K0[1], K1[2]) for q, v in ((0, 78 if (k - K0[1]) % 2 == 0 else 0),) if v], W), 40, gain=2)
    # ---- 手元
    m.bus("pen", "sfx", level=-22.5, fx=[pb.HighpassFilter(170), pb.HighShelfFilter(6500, -4.5), pb.PeakFilter(3200, -1.5, .8), pb.Compressor(-22, 2.5, 4, 90)], send={"booth": -12, "room": -16}, duck=-2); m.bus("desk", "sfx", level=-24, fx=[pb.LowpassFilter(7000)], send={"room": -11})
    m.bus("rub", "sfx", level=-32.5, fx=[pb.HighpassFilter(170), pb.LowShelfFilter(700, 4), pb.LowpassFilter(6000)], send={"booth": -12, "room": -16}, duck=-2)
    draw(m, "pen", ["a05_flip2", "a05_pen3", "a05_flip4", "a05_flip1", "a05_pen3", "a05_flip3", "a05_flip2", "a05_draw3", "a05_flip1"])
    fo(m, "desk", "r02_latch", .02, -4, -.3, .9, at_peak=True); run(m, "rub", "a05_erase1", er, ez, 0, .15, .92, fade=(.02, .15)); fo(m, "desk", "a05_tap", er, 0, .5, 1.1, at_peak=True); fo(m, "pen", "blow", ez - .05, -9, .2, 1.1, cut=(2.7, 3.35), fade=(.05, .2))
    m.bus("air", "sfx", level=-31, fx=["lowcut300", pb.LowpassFilter(4500)], send={"hall": -9}, duck=-3); a, z = m.ev("wind"); fo(m, "air", "wind_soft", a, 0, .3, 1.1, cut=(5.0, 5.0 + (m.D - a) * 1.1), fade=(.3, .3)); m.hits.append((round(a, 3), "wind"))
    fo(m, "desk", "a05_pentap", end, 0, .4, 1, at_peak=True); fo(m, "desk", "a05_tap", end + .11, -9, .45, 1.5, at_peak=True); close(m); m.master = dict(voice_space=("room", -22), target=-14.5)


def B(m):
    """手元のささやき：紙の上の細かい音が主役。左右にゆっくり動く。チェレスタは出来事の頭に一音だけ、下にごく薄い和音"""
    b = m.b; K0, K1, N = plan(m); er, ez = m.ev("erase"); end = b(N - 1); W = [(er + .05, ez)]
    ce = [(.04, 76, 1.2, 58), (.04 + m.beat, 84, 2, 46)] + [(z, [72, 76, 77, 81, 84][i % 5], 2, 48 + 4 * i) for i, (a, z) in enumerate(m.evs("person"))]; a, z = m.ev("lasso"); ce += [(a, 69, 2, 54), (z, 76, 2, 58), (m.ev("arrow")[1], 79, 2, 58), (m.ev("bubble")[1], 81, 2, 60)]; z = m.ev("write")[1]; ce += [(z, 84, 3, 66), (z + .09, 88, 3, 60)]
    P = m.evs("pen")[3:]; ce += [(P[0][0], 74, 2, 52), (P[1][0], 77, 2, 54), (P[2][0], 81, 2, 50), (P[2][1], 80, 2.4, 56), (end, 77, 1.4, 54), (end + .04, 72, 1.4, 46), (end + .08, 65, 1.4, 48)]
    HAR = [[53, 60, 64], [50, 57, 65], [58, 62, 69], [48, 60, 67], [55, 58, 65], [49, 56, 65]]; pd, fe = [], []; CH = [(b(k), HAR[i]) for i, k in enumerate(K0)]; ce = stop([(t, tone(CH, t, p) if t < end - .02 else p, d, v) for t, p, d, v in ce], end)
    for s, (k0, k1) in enumerate(zip(K0, K1)):
        if not HAR[s]: continue
        pd += [(b(k0), u, (k1 - k0) * m.beat + .1, 52) for u in HAR[s]]
        for i, (k, n) in enumerate(cells(k0, k1)): fe += [(b(k + q), u + (12 if j == 3 else 0) - (12 if j == 0 else 0), min(2, n - q) * m.beat, 50 - 3 * j) for j, q in enumerate((0, .5, 1, 1.5, 2.5)) for u in [HAR[s][(0, 1, 2, 1, 2)[j]]] if q < n]
    fe = stop(gate([x for x in fe if x[0] < end - .02], W), end) + [(end, u, 1.4, 48) for u in (41, 53, 60, 69)]
    m.bus("cel", "music", level=-21.5, fx=[pb.LowpassFilter(5500), pb.LowShelfFilter(400, 2)], send={"hall": -5, "room": -14}, pan=.18, duck=-4); m.play("cel", PRG["celesta"], ce, human=.008)
    m.bus("felt", "music", level=-21.5, fx=[pb.LowpassFilter(3400), pb.LowShelfFilter(200, 2), pb.Compressor(-26, 2, 10, 200)], send={"hall": -7, "room": -12}, pan=-.15, width=.8, duck=-4); m.play("felt", PRG["grand"], fe, bank=8, cc=[(0, 64, 100), (er, 64, 0), (ez, 64, 100)], human=.014)
    m.bus("pad", "music", level=-27, fx=[pb.LowpassFilter(2400)], send={"hall": -5}, width=1.3, duck=-4); m.play("pad", PRG["slowstr"], stop([x for x in pd if x[0] < end - .02], end) + [(end, u, m.D - end, 46) for u in (53, 60, 65)], bank=0, human=.03)
    # ---- 主役：手元。録り口の近い音にして、部屋の響きはほとんど付けない
    m.bus("hand", "sfx", level=-21, fx=[pb.HighpassFilter(120), pb.LowShelfFilter(280, 2), pb.PeakFilter(3500, -2, .7), pb.HighShelfFilter(7500, -4), pb.Compressor(-24, 3, 3, 110)], send={"booth": -9, "studio": -22}, duck=-4)
    m.bus("rub", "sfx", level=-32, fx=[pb.HighpassFilter(110), pb.LowShelfFilter(700, 5), pb.LowpassFilter(5000)], send={"booth": -9, "studio": -20}, duck=-3)
    J = draw(m, "hand", ["pencil_mid2", "a05_felt1", "pencil_mid5", "a05_flip2", "pencil_mid1", "a05_flip1", "pencil_mid3", "a05_pen3", "a05_flip3"], 0, (.88, .94, .84, .9, .97))
    for i, ((a, z), p) in enumerate(J):                      # 線の合間：手が紙をなでる、指先が触れる、ペン先を置く
        fo(m, "hand", "a05_pentap", a, -10 + i % 3, p, .85 + .07 * (i % 4), cut=(0, .2)); q = (J[i + 1][0][0] if i + 1 < len(J) else end) - z
        if q > .22: fo(m, "hand", "p02_pagerub", z + .04, -13, -p, .8, cut=[(.25, .6), (.6, .95), (.9, 1.25)][i % 3], fade=(.08, .12))
    fo(m, "hand", "p02_crumple", .01, -10, .5, .85, cut=(.05, .4), fade=(.03, .15)); fo(m, "hand", "a05_cap", 0, -8, -.4, .9, cut=(.0, .2))
    L = ez - er; n = max(2, int(round(L / .8)))             # 消しゴム：右から左へ、ゆっくり何度も
    for i in range(n): run(m, "rub", ["a05_erase1", "a05_erase2"][i % 2], er + L * i / n, er + L * (i + 1) / n + .05, -.4 * i, .6 - 1.2 * i / max(1, n - 1), .82 + .05 * (i % 2), cut=[(.0, 1.1), (.3, 1.6), (1.15, 2.4)][i % 3], fade=(.05, .12))
    fo(m, "hand", "knock", er, -9, .5, .8, at_peak=True); fo(m, "hand", "blow", ez - .1, -5, .1, .9, cut=(2.65, 3.4), fade=(.08, .25))
    for i in range(3): fo(m, "hand", "p02_pagerub", ez + .1 + i * .09, -8 - i * 2, -.2 - i * .2, .9 + .08 * i, cut=(.45 + .2 * i, .62 + .2 * i), fade=(.03, .06))          # 消しかすを手で払う
    m.bus("air", "sfx", level=-33, fx=["lowcut300", pb.LowpassFilter(3500)], send={"hall": -7}, duck=-2); a, z = m.ev("wind"); fo(m, "air", "wind_soft", a, 0, .3, .9, cut=(5.0, 5.0 + (m.D - a) * .9), fade=(.3, .4)); m.hits.append((round(a, 3), "wind"))
    fo(m, "hand", "a05_tap", end, -6, .35, .85, at_peak=True); fo(m, "hand", "p02_pagerub", end + .15, -14, -.3, .75, cut=(.25, .6), fade=(.08, .15)); close(m); m.master = dict(voice_space=("booth", -19), target=-16)


TOY = [(82.86, "a05_toy1"), (85.01, "a05_toy2"), (86.88, "a05_toy3"), (87.79, "a05_toy4"), (89.93, "a05_toy5"), (91.9, "a05_toy6"), (93.82, "a05_toy7"), (95.31, "a05_toy8")]


def toy(m, bus, N, g=0, low=12):
    """録音したおもちゃの鉄琴を、ずれた音程ごと実測して正しい高さに直して弾く（同じ音の連打は隣の板から作り、揃い過ぎを避ける）"""
    last = None
    for i, (t, p, d, v) in enumerate(N):
        c = sorted(TOY, key=lambda k: abs(k[0] - low - p)); q = c[1] if c[0][1] == last else c[0]; last = q[1]; r = 2 ** ((p - q[0]) / 12)
        fo(m, bus, q[1], t, g + 22 * np.log10(max(20, v) / 100), 0, r, at_peak=True, cut=(0, min(1.7, max(.25, d + .35) * r)), fade=(.0005, .2))


def C(m):
    """ト長調、速いマーチ。おもちゃの鉄琴とリコーダーが追いかけっこ。箱が大太鼓、マーカーの「キュッ」が合いの手。期待の吹き出しは、消す瞬間に風船ごと割れる"""
    b = m.b; K0, K1, N = plan(m); er, ez = m.ev("erase"); end = b(N - 1); W = [(er - m.beat * .5, ez)]; R = np.random.default_rng(9)
    H = {"G": (43, [59, 62, 67]), "C": (36, [60, 64, 67]), "D": (38, [57, 62, 66]), "Em": (40, [59, 64, 67]), "Am": (45, [60, 64, 69]), "B7": (35, [57, 63, 66]), "D7": (38, [60, 62, 66]), "Cm": (36, [60, 63, 67])}
    HAR = [["G"], ["G", "C", "Am", "D7"], ["C", "D", "B7", "Em"], [], ["Em", "Cm", "Am"], ["D7", "G"]]
    MEL = [[[(0, "D6", .5), (.5, "B5", .5), (1, "G5", .5), (1.5, "A5", .5), (2, "B5", .9)]],
           [[(0, "D6", .5), (.5, "D6", .5), (1, "E6", .5), (1.5, "D6", .5), (2, "B5", .5), (2.5, "G5", .5), (3, "A5", .5), (3.5, "B5", .5)], [(0, "C6", .5), (.5, "E6", .5), (1, "G6", 1), (2, "E6", .5), (2.5, "C6", .5), (3, "D6", .9)], [(0, "E6", .5), (.5, "C6", .5), (1, "A5", .5), (1.5, "C6", .5), (2, "E6", 1), (3, "D6", .5), (3.5, "C6", .5)], [(0, "D6", .5), (.5, "A5", .5), (1, "F#5", .5), (1.5, "A5", .5), (2, "C6", 1), (3, "B5", .5), (3.5, "A5", .5)]],
           [[(0, "G6", 1), (1, "E6", .5), (1.5, "G6", .5), (2, "C6", 1), (3, "D6", .5), (3.5, "E6", .5)], [(0, "F#6", 1), (1, "D6", .5), (1.5, "F#6", .5), (2, "A5", 1), (3, "B5", .5), (3.5, "C6", .5)], [(0, "D#6", 1), (1, "B5", .5), (1.5, "D#6", .5), (2, "F#6", 1)], [(0, "G6", 1.5), (2, "E6", 1)]], [],
           [[(0, "E6", 1), (1.5, "B5", .5), (2, "G5", 1)], [(0, "Eb6", 1), (1.5, "C6", .5), (2, "G5", 1)], [(0, "C6", 1), (1, "A5", 1)]], [[(0, "F#5", .5), (.5, "A5", .5)], []]]
    ty, rc, bs, pk, dr, bx, cp, ac = [], [], [], [], [], [], [], []
    CH = []
    for s, (k0, k1) in enumerate(zip(K0, K1)):
        if not HAR[s]: continue
        cs = cells(k0, k1)
        for i, (k, n) in enumerate(cs):
            hi = pick(i, len(cs), len(HAR[s])); root, up = H[HAR[s][hi]]; CH.append((b(k), up)); g = lambda q: b(k + q); soft = s >= 4; last = k + n == k1; mel = sing([(g(q), midi(p), min(d, n - q) * m.beat, 96 - 10 * (q % 1 > 0)) for q, p, d in MEL[s][hi] if q < n - .1])
            ty += [(t, p - 12, d, v) for t, p, d, v in mel]; rc += [(t, p, d * .86, v - 10) for t, p, d, v in mel] if (s == 1 and i % 2) or s in (2, 4) else []
            bs += [(g(q), root + d, .3 * m.beat * (2 if soft else 1), v) for q, d, v in (((0, 0, 100), (1, 7 if root < 42 else -5, 82), (2, 0, 96), (3, 7 if root < 42 else -5, 84)) if not soft else ((0, 0, 74),)) if q < n]
            pk += [(g(q), u, .12, v) for q, v in ((.5, 78), (1.5, 70), (2.5, 80), (3.5, 72)) if q < n and not soft for u in up] + ([(g(q), up[j % 3], .2, 58) for j, q in enumerate((0, 1, 2, 3)) if q < n] if soft else [])
            if s in (1, 2):
                dr += [(g(q), KIT["snare"], v) for q, v in ((1, 92), (1.5, 40), (1.75, 46), (3, 96), (3.25, 38), (3.5, 58), (3.75, 50)) if q < n]; bx += [(g(q), v) for q, v in ((0, 0), (2, -1), (2.5, -5)) if q < n]; cp += [g(q) for q in ((1, 3) if s == 1 else (1, 1.5, 3)) if q < n]
                if last: dr += [(g(n - 1 + q * .25), KIT["snare"], 60 + 14 * q) for q in range(4)]
            if s == 4: dr += [(g(q), KIT["stick"], 60) for q in range(1, n)]
    Q = lambda x: gate([y for y in x if y[0] < end - .02], W); Qd = lambda x: gate_d([y for y in x if y[0] < end - .02], W)
    fin = [(end - m.beat, 62, .3, 84), (end - m.beat * .5, 66, .3, 88)]; ty = [x for x in Q(ty) if x[0] < end - m.beat - .02 or N - K0[5] < 2] + fin + [(end, 67, .8, 104), (end + .02, 71, .8, 84), (end + .04, 79, .8, 90)]
    ty += [(e[1], p, .3, 60 + 5 * i) for i, (e, p) in enumerate(zip(m.evs("person"), climb(CH, [e[1] for e in m.evs("person")], 79)))]; ty.sort()
    m.bus("toy", "music", level=-20.5, fx=[pb.HighpassFilter(260), pb.HighShelfFilter(6500, -5), pb.PeakFilter(3500, -3, .8)], send={"room": -9, "studio": -16}, pan=-.12, duck=-5); toy(m, "toy", ty)
    m.bus("rec", "music", level=-24, fx=[pb.HighpassFilter(300), pb.LowpassFilter(7500)], send={"room": -9, "hall": -16}, pan=.28, duck=-6); m.play("rec", PRG["recorder"], [(t, p, d, v) for t, p, d, v in Q(rc)] + [(end, 79, .4, 88)], human=.01)
    m.bus("bass", "music", level=-22, fx=[pb.HighpassFilter(42), pb.LowpassFilter(3000), pb.PeakFilter(700, 2, 1)], send={"room": -14}, duck=-2.5); m.play("bass", PRG["bassoon"], [(t, p, d, v * .8) for t, p, d, v in Q(bs)] + [(end, 43, .35, 92)], human=.006); m.play("bass", PRG["pizz"], [(t, p, d, v) for t, p, d, v in Q(bs)] + [(end, 43, .4, 104), (end - m.beat, 38, .3, 88)], bank=50, gain=5, human=.005)
    m.bus("uke", "music", level=-25, fx=[pb.HighpassFilter(200)], send={"room": -9}, pan=-.4, duck=-7); tip = [(b(k), (74, 71, 67, 66, 62)[min(4, j)], .3, 60 - 3 * min(6, j)) for j, k in enumerate(range(near(m, er) + 1, K0[4])) if b(k) < ez - .05]          # 消している間：抜き足で一拍に一音だけ下りる
    m.play("uke", 24, tip + [(t + .008 * (j % 3), p, d, v) for j, (t, p, d, v) in enumerate(Q(pk))] + [(end + .012 * j, u, .5, 88) for j, u in enumerate((55, 62, 67, 71))], bank=8, human=.004)
    m.bus("drum", "music", level=-26, fx=["lowcut", pb.LowpassFilter(9000), "glue"], send={"room": -10}, pan=.1, duck=-4); m.kit("drum", Qd(dr) + [(end, KIT["snare"], 100)], 48, human=.004); m.bus("hand", "music", level=-26, fx=["lowcut300", pb.LowpassFilter(9500)], send={"room": -8}, duck=-3); claps(m, "hand", [t for t in cp if gate_d([(t, 0)], W)] + [end])
    # ---- 工作の机：マーカーの「キュッ」、紙箱の太鼓、風船
    m.bus("box", "sfx", level=-23, fx=[pb.HighpassFilter(55), pb.LowShelfFilter(160, 4), pb.LowpassFilter(4500), "punch"], send={"room": -12}, duck=-2)
    for i, (t, v) in enumerate([x for x in bx if gate_d([(x[0], 0)], W)] + [(end, 1)]): fo(m, "box", ["a05_box2", "a05_box4", "a05_box1"][i % 3], t, v, -.1 + .1 * (i % 3), .8 + .04 * (i % 2), at_peak=True)
    m.bus("pen", "sfx", level=-22, fx=[pb.HighpassFilter(200), pb.HighShelfFilter(6500, -4), pb.PeakFilter(3500, -2, .8), pb.Compressor(-22, 2.5, 4, 90)], send={"booth": -11, "room": -14}, duck=-2.5)
    m.bus("rub", "sfx", level=-31, fx=[pb.HighpassFilter(170), pb.LowShelfFilter(700, 4), pb.LowpassFilter(6500)], send={"booth": -12, "room": -16}, duck=-2)
    J = draw(m, "pen", ["a05_wb1", "a05_flip3", "a05_flip4", "a05_pen2", "a05_wb3", "a05_draw3", "a05_flip2"], 0, (1.1, 1.18, 1.04, 1.14)); sq = ["a05_sq1", "a05_sq3", "a05_sq5", "a05_sq2", "a05_sq6", "a05_sq4"]
    for i, ((a, z), p) in enumerate(J):
        if i % 2 == 0: fo(m, "pen", sq[(i // 2) % 6], z - .12, -7, p, 1.0 + .06 * (i % 3), cut=(.1, .3), fade=(.01, .05))               # 線の終わりの「キュッ」
    m.bus("ball", "sfx", level=-24, fx=[pb.HighpassFilter(90), pb.LowpassFilter(9000)], send={"room": -9, "studio": -15}); a, z = m.ev("bubble"); run(m, "ball", "a05_inflate1", a, m.ev("write")[1], -3, .2, 1.1, cut=(.05, 1.6)); run(m, "ball", "a05_balrub", a, z, -13, .3, 1.3); fo(m, "ball", "pops", m.ev("write")[1], -7, .3, 1.2, cut=(1.79, 2.1), at_peak=True)
    fo(m, "ball", "a05_balloon", er, 2, .2, 1.05, at_peak=True); fo(m, "box", "a05_box2", er, 0, .2, .7, at_peak=True)
    run(m, "rub", "a05_erase2", er + .06, ez, 0, .15, 1.05, fade=(.05, .12)); fo(m, "pen", "blow", ez - .04, -8, .2, 1.3, cut=(2.75, 3.3), fade=(.05, .15)); m.hits.append((round(er, 3), "eraser"))
    a, z = m.ev("wind"); m.bus("air", "sfx", level=-32, fx=["lowcut300", pb.LowpassFilter(5000)], send={"hall": -10}, duck=-3); fo(m, "air", "wind_soft", a, 0, .3, 1.3, cut=(5.0, 5.0 + (m.D - a) * 1.3), fade=(.25, .2)); m.hits.append((round(a, 3), "wind"))
    close(m); m.master = dict(voice_space=("room", -22), target=-14.5)
