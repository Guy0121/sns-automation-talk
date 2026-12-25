"""P02 紙面が動く心理学。紙・糊・マーカー・シャッター・皿の蓋、という「編集室の机」の音で動きを当てる。
A 報道番組＝ウッドベースとブラシのジャズファンク、クラビネット、エレピとビブラフォンの節（頭にピチカート）、金管の合いの手
B 種明かし＝指パッチン、忍び足のウッドベース、ビブラフォン。革靴・紙のこすれ・ライターの蓋。近くて暗い部屋
C ノリのいい解説＝ヒップホップ、ローズ、太いベース、オクターブ奏法のギター。紙を破る音をスクラッチに、ホチキスと判子をビートに"""
from engine import *
import os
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


def unclash(N, busy):
    """busy（旋律）と半音でぶつかる合いの手を外す"""
    return [x for x in N if not any(abs(x[1] - q[1]) in (1, 13) and min(x[0] + x[2], q[0] + q[2]) - max(x[0], q[0]) > .03 for q in busy)]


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
    """続く動き（始, 終）に長さを合わせる。録音の頭と尻の静かな所は飛ばし、動き出しと同時に鳴らし、動き終わりまで鳴らす。縮め過ぎると濁るので、元が長い時は頭から切って使う"""
    c = k.pop("cut", None); x = np.abs(load_foley(name)).max(1); i0, i1 = (0, len(x)) if c is None else (int(c[0] * SR), min(len(x), int(c[1] * SR))); x = x[i0:i1]; e = np.convolve(x, np.ones(480) / 480, "same"); i1 = i0 + int(np.where(e > e.max() * .14)[0][-1]) + 1; on = i0 / SR + max(0, int(np.argmax(e > e.max() * .4)) / SR - .006); d = max(.12, z - a); on = on if (i1 / SR - on) / rate > .35 * min(d, (i1 - i0) / SR) else i0 / SR; L = (i1 / SR - on) / rate; L = min(L, d * 1.5)
    fo(m, bus, name, a, g, p, rate, cut=(round(on, 3), round(on + L * rate, 3)), dur=min(d, 1.7 * L), fade=k.pop("fade", (.008, .06)), **k)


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


def scrape(name, d, turns=2.0, depth=.34, seed=0):
    """紙を破る音を、レコードを手で擦るように前後へ動かす（音程が速さで上下する）"""
    x = load_foley(name); n = int(d * SR); u = np.arange(n) / n; w = .5 - .5 * np.cos(2 * np.pi * turns * u ** (.85 + .1 * (seed % 3))); L = len(x) - 2; c = np.clip(.12 * L + w * min(depth * SR, .8 * L), 0, L); i = c.astype(int); f = (c - i)[:, None]
    y = x[i] * (1 - f) + x[i + 1] * f; v = np.abs(np.gradient(w)) * n; y = y * (np.minimum(1, v / (v.max() * .5 + 1e-9)) ** .8)[:, None] * np.minimum(1, np.minimum(u / .02, (1 - u) / .06))[:, None]; return y / (np.abs(y).max() + 1e-9) * .5


def plan(m):
    c = [near(m, t) for t in m.spec["cuts"]]; N = near(m, m.D); return [0] + c, c + [N], N


def A(m):
    """報道番組の切れ味：ニ短調のジャズファンク。クラビネットの刻み、ウッドベース、ブラシ、ピチカートの節に、金管が見出しのように切り込む"""
    b, sw = m.b, lambda p: m.b(swing(p, .56, .25)); K0, K1, N = plan(m); J, L, S = m.ev("jump"), m.ev("land"), m.ev("slam"); W = [(J, L), (S - m.beat, S)]; R = np.random.default_rng(3)
    C = {"Dm": (38, [65, 69, 72, 76]), "G": (31, [65, 69, 71, 76]), "Gm": (31, [65, 70, 74, 77]), "C": (36, [64, 70, 74, 81 - 12]), "F": (29, [64, 67, 69, 72]), "Bb": (34, [62, 68, 72, 74]), "A": (33, [61, 67, 70, 72]), "E": (28, [62, 68, 71, 74])}
    HAR = [["Dm", "G"], ["Gm", "C", "F"], ["Bb", "A", "Dm", "A"], ["Dm", "Bb", "A"]]
    MEL = [[[(0, "D5", .5), (.75, "F5", .25), (1, "E5", .6), (1.75, "C5", .25), (2, "A4", .8), (3, "C5", .3), (3.5, "D5", .5)], [(0, "B4", .5), (.5, "D5", .3), (.75, "E5", .7), (1.75, "D5", .25), (2, "B4", .5), (2.75, "A4", .3), (3.25, "G4", .3), (3.5, "A4", .5)]],
           [[(.5, "Bb4", .4), (1, "D5", .4), (1.5, "F5", .9), (2.75, "E5", .25), (3, "D5", .5), (3.75, "C5", .25)], [(0, "E5", .6), (.75, "D5", .3), (1.25, "C5", .3), (1.75, "A4", .9), (3, "G4", .4), (3.5, "Bb4", .5)], [(0, "A4", .7), (1, "C5", .4), (1.5, "E5", .5), (2, "D5", 1), (3.25, "C5", .5)]],
           [[(0, "D5", 1.4), (1.5, "F5", .5), (2, "Ab5", 1.2), (3.25, "G5", .25), (3.5, "F5", .5)], [(0, "E5", 1.4), (1.5, "G5", .5), (2, "Bb5", 1.2), (3.25, "A5", .6)]], []]
    kick, sn, bs, cl, pz, br, st = [], [], [], [], [], [], []
    CH = []
    for s, (k0, k1) in enumerate(zip(K0, K1)):
        cs = cells(k0, k1)
        for i, (k, n) in enumerate(cs):
            hi = pick(i, len(cs), len(HAR[s])); root, up = C[HAR[s][hi]]; CH.append((b(k), up)); last = k + n == k1; g = lambda q: b(k) + (sw(k + q) - b(k)); thin = s == 3
            for q, dn, d, v in ([(0, 0, .7, 100), (.75, 12, .2, 66), (1.25, 0, .2, 48), (1.5, 7, .45, 90), (2, 0, .6, 96), (2.75, 10, .22, 72), (3.25, 7, .2, 54), (3.5, 5, .45, 88)] if not thin else [(0, 0, .5, 92), (1.5, 0, .3, 70), (2, 7, .4, 84), (3.5, 10, .3, 78)]):
                if q < n: bs.append((g(q), root + dn + (12 if root + dn < 28 else 0), d * m.beat, v))
            if last and n > 1 and s < 3: bs = [x for x in bs if x[0] < g(n - .55)] + [(g(n - .5), C[HAR[s + 1][0]][0] + 1, .22, 84), (g(n - .25), C[HAR[s + 1][0]][0] - 1 + 12, .2, 70)]    # 次の場面の根音へ半音で寄る
            for q, v, o in ([(.5, 88, 0), (.75, 40, 1), (1.25, 62, 0), (1.75, 84, 0), (2.25, 42, 1), (2.5, 90, 0), (3, 46, 1), (3.25, 78, 0), (3.75, 58, 0)] if not thin else [(.75, 74, 0), (2.5, 78, 0)]):
                if q < n: cl += [(g(q) + j * .003, u, .09 if v > 60 else .045, v - 3 * j) for j, u in enumerate(up[1:3] if o else up)]
            for q in range(int(n * 4)):                    # ブラシ：2・4 拍を叩き、間に小さな返しを入れる
                p = q / 4; bt = q % 4 == 0; two = int(p) % 2 == 1
                if bt and two: sn.append((g(p), KIT["snare"], 98 if not thin else 60))
                elif not thin and q % 16 in (3, 7, 9, 14): sn.append((g(p), KIT["brush"], int(R.integers(26, 44))))
                if (q % 2 == 0) or (s == 2 and q % 4 == 3): st.append((g(p), KIT["hat"] if q % 8 != 6 else KIT["pedal"], [70, 0, 48, 38][q % 4] + int(R.integers(0, 10)) - (18 if thin else 0)))
            for q in ((0, 2.5) if not thin else (0,)) + ((1.75,) if i % 2 and not thin else (1.5,) if s == 0 else ()):
                if q < n: kick.append((g(q), KIT["kick"], 96 if q == 0 else 78))
            if last and s < 3 and n > 1: sn += [(g(n - 1 + q), a, v) for q, a, v in ((.25, KIT["mtom"], 62), (.5, KIT["snare"], 78), (.75, KIT["ltom"], 86))]; st.append((b(k1), KIT["splash"] if s != 1 else KIT["crash"], 74))
            mel = MEL[s][hi % len(MEL[s])] if MEL[s] else []
            pz += sing([(g(q), midi(p), min(d, n - q) * m.beat, 94 - (6 if q % 1 else 0)) for q, p, d in mel if q < n - .1])
            if thin: pz += [(g(q), p, .3, v) for q, p, v in ((.5, 62, 70), (1, 65, 76), (1.5, 68, 82), (2.5, 69, 88), (3, 68, 74)) if q < n]
    nq = m.ev("neq") - S - .03; hitc = [(L, [50, 57, 60, 64, 69], .32), (S, [46, 58, 62, 65, 69, 72], min(.5, nq)), (m.ev("neq"), [50, 57, 60, 65, 69, 76], .13)] + [(b(c), [53, 57, 62, 65] if j != 1 else [53, 58, 62, 65, 69], .16) for j, c in enumerate(K0[1:])]
    end = last_hit(m, b(N - 1) if b(N - 1) > m.ev("neq") + .12 else m.ev("neq") + m.beat * .5)
    hitc.append((end, [50, 57, 60, 65, 69, 76], .3))       # 最後の言葉のあとに、いちばん明るい一打（見せ場の S は語りの中なので低い音と紙が主役）
    for t, ch, d in hitc: br += [(t, u, d, 112 if t == end else 104 if t == L else 92) for u in ch]
    for j, k in enumerate(range(K0[2], K1[2])):              # 輪が育つ間、金管は合いの手をだんだん詰める
        if j % 2 and j < K1[2] - K0[2] - 1: up = [u for q, u in CH if q <= b(k) + .03][-1]; br += [(sw(k + .5) , u - 1, .1, 66 + 5 * j) for u in up] + [(sw(k + .75), u, .13, 76 + 5 * j) for u in up]          # その場の和音へ、半音下から
    rest = [k for k in range(int(np.ceil((m.ev("neq") + .12) / m.beat)), N - 1)]          # 決めと最後の一打の間が拍を跨ぐ時は、低音と刻みで橋を架ける
    G = lambda x: gate([y for y in x if y[0] < S - .02], W); Gd = lambda x: gate_d([y for y in x if y[0] < S - .02], W)
    Gc = lambda x: gate([y for y in x if y[0] < S - .02], W + [(b(k) - m.beat * .5, b(k)) for k in K0[1:]])   # 刻みは場面の変わり目の直前だけ抜き、太鼓のフィルを通す
    bs2 = G(bs) + [(L, 26 + 12, .5, 112), (S, 34, m.beat * .9, 116), (end, 38, .45, 104), (end, 26 + 12, .45, 90)] + [(b(k + q), 38 + d, .3 * m.beat, v) for k in rest for q, d, v in ((0, 0, 86), (.5, 7, 70))]; cl2 = Gc(cl) + [(S, u, min(.5, nq), 100) for u in (62, 65, 69, 72)] + [(end, u, .1, 96) for u in (65, 69, 72, 76)]; pz2 = G(pz)
    for i, (t, p) in enumerate(zip(m.evs("ring_join"), climb(CH, m.evs("ring_join"), 62, pz2))): pz2.append((t, p, .1, 66 + 4 * i))         # 一人増えるたび一段上がる
    for t, p in zip(m.evs("look_hop"), climb(CH, m.evs("look_hop"), 74, pz2)): pz2.append((t, p, .12, 88))
    pz2 += [(m.ev("equal"), 69, .14, 90), (m.ev("equal"), 81, .14, 80), (S, 74, .4, 100), (S, 62, .4, 100), (end, 74, .2, 104), (end, 81, .2, 90), (m.ev("notice"), 80, .14, 92), (m.ev("notice") + .06, 86, .2, 100)]
    br = unclash([x for x in br if x[2] < .14 and x[0] < S - .1], pz2) + [x for x in br if not (x[2] < .14 and x[0] < S - .1)]
    m.bus("kick", "music", level=-24.5, fx=[pb.HighpassFilter(42), pb.PeakFilter(105, 2, 1), pb.LowpassFilter(5200), "punch"], send={"room": -20}, duck=-1.5); m.kit("kick", Gd(kick) + [(L, KIT["kick"], 118), (S, KIT["kick"], 122), (S, KIT["kick2"], 110), (end, KIT["kick"], 118)], 8, human=.002)
    m.bus("brush", "music", level=-23, fx=["lowcut", pb.HighShelfFilter(7000, 1.5), "glue"], send={"room": -11, "studio": -17}, duck=-4); m.kit("brush", Gd(sn) + [(L, KIT["snare"], 112), (S, KIT["snare"], 112), (end, KIT["snare"], 114)] + [(b(k + q), KIT["brush"], 44 + 20 * (q == .5)) for k in rest for q in (0, .5, .75)], 40)
    m.bus("cym", "music", level=-30, fx=["lowcut300"], send={"room": -14}, pan=.22, duck=-3); m.kit("cym", Gd(st) + [(S, KIT["splash"], 84), (L, KIT["splash"], 92), (end, KIT["crash"], 108)], 32)
    m.bus("bass", "music", level=-20.5, fx=[pb.HighpassFilter(38), pb.PeakFilter(850, 3, 1), pb.LowpassFilter(5000), pb.Compressor(-22, 3, 8, 120), pb.Distortion(2)], send={"room": -20}, duck=-2.5); m.play("bass", PRG["upright"], bs2, human=.004)
    m.bus("clav", "music", level=-24, fx=[pb.HighpassFilter(210), pb.Distortion(5), pb.PeakFilter(1500, 2.5, 1), pb.Phaser(.35, .4, 900, .1, .3), pb.LowpassFilter(7500)], send={"room": -13}, pan=-.38, duck=-8); m.play("clav", PRG["clav"], cl2, human=.004)
    m.bus("pizz", "music", level=-19.5, fx=[pb.HighpassFilter(180), pb.HighShelfFilter(5000, 2)], send={"studio": -9, "hall": -18}, pan=.16, duck=-5); m.play("pizz", PRG["pizz"], pz2, gain=-6, human=.005); m.play("pizz", PRG["rhodes"], [(t, p, max(d, .16), v) for t, p, d, v in pz2], human=.004); m.play("pizz", PRG["vibes"], [(t, p, d, v * .7) for t, p, d, v in pz2], gain=-4, human=.004)     # 節はエレピとビブラフォン。ピチカートは音の頭だけ
    m.bus("brass", "music", level=-24, fx=[pb.HighpassFilter(160), pb.LowpassFilter(6200), "glue"], send={"studio": -8, "hall": -14}, pan=.05, duck=-5.5); m.play("brass", PRG["brass"], br, human=.006); m.play("brass", PRG["mutetpt"], [(t, max(q[1]) + 12, d, 84) for t, q, d in ((x[0], (0, x[1]), x[2]) for x in hitc)], gain=-4)
    # ---- 効果音：紙面の世界（紙・糊・マーカー・シャッター・蓋）
    m.bus("paper", "sfx", level=-22.3, fx=["lowcut", pb.PeakFilter(3000, 1.5, .8), pb.Compressor(-20, 2.5, 3, 80)], send={"room": -13}, duck=-2.5); m.bus("metal", "sfx", level=-25, fx=["lowcut"], send={"studio": -8, "hall": -14}, duck=-2.5); m.bus("body", "sfx", level=-23, fx=[pb.LowpassFilter(6500)], send={"room": -14}, duck=-2.5)
    for i, t in enumerate(m.evs("step")): fo(m, "body", "step_sneaker", t, -3 + (i % 2) * 1.5, .5 - i * .1, [1, 1.05, .97, 1.08][i % 4], cut=[(.03, .4), (.94, 1.3), (2.33, 2.7), (3.45, 3.85)][i % 4], at_peak=True)
    mk = m.evs("marker"); [run(m, "paper", n, a, z, g, p, r) for (a, z), n, g, p, r in zip(mk, ("p02_mark3", "marker1", "a05_flip2", "marker2"), (-4, -3, -2, -3), (-.45, .1, -.2, .2), (1, 1.05, .95, 1.1))]
    fo(m, "paper", "p02_rip2", m.ev("notice"), -9, .35, 1.7, cut=(0, .16)); run(m, "paper", "whoosh_quick", J, L, -5, .3); fo(m, "body", "p02_thump", L, 2, .35, cut=(.145, .5), at_peak=True); fo(m, "paper", "p02_shut3", L, 1.5, 0, 1.05, at_peak=True); fo(m, "body", "bassdrum", L, -2, .2, 1.25, cut=(0, .5), at_peak=True)
    a, z = m.ev("tear"); run(m, "paper", "tear_long", a, z, 1.5, -.3, 1.05, cut=(0, .9)); fo(m, "paper", "p02_rip1", a + (z - a) * .55, -1, .5, 1.0)
    t = m.ev("card_in"); fo(m, "paper", "p02_card3", t, -3, -.5, .95, at_peak=True); fo(m, "paper", "p02_tapetear", t, -8, -.5, 1.2, cut=(.0, .4)); fo(m, "paper", "p02_card2", m.ev("card_flip"), 1.5, -.5, 1, at_peak=True)
    a, z = m.ev("strike"); run(m, "paper", "a05_flip1", a, z, 1, 0, 1.12)
    for i, t in enumerate(m.evs("look_hop")): fo(m, "paper", ["whoosh_short", "whoosh_low"][i % 2], t, -13, .45 - i * .3, 1.5 + .12 * i, cut=[(.02, .2), (.05, .25)][i % 2])
    for i, t in enumerate(m.evs("check")): fo(m, "paper", ["a05_pen3", "p02_mark2", "a05_flip2", "p02_mark3"][i % 4], t, -6, .4 - i * .3, 1.35 + .05 * i, cut=(.05, .2), fade=(.004, .04), at_peak=True)
    a, z = m.ev("yellow_wipe"); run(m, "paper", "whoosh_mid", a, z, -4, 0, 1); fo(m, "paper", "p02_rip3", a + .03, -5, .3, .9, dur=z - a)
    a, z = m.ev("ring_fill"); [run(m, "paper", "p02_pagerub", a + (z - a) * i / 3, a + (z - a) * (i + 1.15) / 3, -12 + i, .4 * (i - 1), 1, cut=[(.24, .8), (.4, .8), (.24, .7)][i], fade=(.02, .12)) for i in range(3)]
    for i, t in enumerate(m.evs("ring_join")): fo(m, "paper", f"p02_card{(i * 5) % 6 + 1}", t, -8 + i * .5, np.sin(i * 1.9) * .7, .96 + i * .035, cut=(0, .3), at_peak=True)
    for i, t in enumerate(m.evs("type")): fo(m, "metal", "type_slow", t, -6 + i * .5, -.2 + i * .1, 1 + .03 * i, cut=[(.42, .56), (.81, .92), (1.13, 1.24), (2.15, 2.3), (1.46, 1.6)][i % 5], fade=(.001, .03), at_peak=True)
    a, z = m.ev("page_turn"); run(m, "paper", "p02_pagerub", a, z, 0, .3, 1, cut=(.24, 1.0)); fo(m, "paper", "p02_news", a + (z - a) * .55, 3, .1, 1, cut=(.5, 1.0), at_peak=True); run(m, "paper", "whoosh_air", a, z, -7, -.3)
    for i, t in enumerate(m.evs("cloche_land")): fo(m, "metal", ["p02_lid1", "p02_lid2"][i % 2], t, -4, .25 - .1 * i, [1.0, .9][i % 2], cut=(0, .5), fade=(.002, .35)); fo(m, "body", "knock", t, -4, .2, .7, at_peak=True)
    for i, t in enumerate(m.evs("lid")): fo(m, "metal", ["p02_lid2", "lid"][i % 2], t, -3 + i, .3 - .5 * i, [1.5, 1.68][i % 2], cut=(0, 1.2), fade=(.002, .6)); fo(m, "paper", "whoosh_short", t, -9, .3 - .5 * i, 1.2)
    t = m.ev("equal"); fo(m, "paper", "p02_gun1", t, -3, 0, 1.05, cut=(.04, .2), at_peak=True)
    fo(m, "body", "bassdrum", S, 3, 0, 1.0, cut=(0, 1.0), at_peak=True); fo(m, "paper", "p02_shut2", S, 3, 0, .92, at_peak=True); fo(m, "paper", "p02_rip3", S, 0, 0, .85); fo(m, "body", "knock", S, -7, 0, .5, at_peak=True)          # S は「…証明じゃない」の最中。胴の低い一打とシャッターだけにして、声の帯域を空ける
    t = m.ev("neq"); fo(m, "paper", "p02_rip2", t, 0, .1, 1.25, cut=(.1, .4)); fo(m, "paper", "p02_card6", t, 0, -.1, 1, at_peak=True); fo(m, "paper", "p02_shut3", end, 0, .1, .96, at_peak=True); fo(m, "body", "bassdrum", end, 0, 0, 1.15, cut=(0, .5), at_peak=True)
    close(m); m.master = dict(voice_space=("studio", -23), target=-14)


def B(m):
    """種明かしのひそひそ：ホ短調。指パッチンと忍び足のベース、ビブラフォンの問いかけに、低いクラリネットが含み笑いで返す"""
    b, sw = m.b, lambda p: m.b(swing(p, .65)); K0, K1, N = plan(m); J, L, S = m.ev("jump"), m.ev("land"), m.ev("slam"); W = [(J, L), (S - m.beat, S)]
    C = {"Em": (40, [55, 61, 66]), "Am": (33, [55, 60, 66]), "C7": (36, [59, 64, 66]), "F#": (42, [57, 60, 64]), "B7": (35, [57, 63, 67]), "G": (43, [59, 62, 66])}
    HAR = [["Em", "C7"], ["F#", "B7", "Em"], ["Am", "C7", "F#", "B7"], ["Em", "F#", "B7"]]
    WALK = {"Em": [(0, 40), (1, 43), (2, 45), (2.5, 46), (3, 47)], "C7": [(0, 36), (1, 40), (2, 42), (2.5, 41), (3, 40)], "F#": [(0, 42), (1, 45), (2, 48), (2.5, 45), (3, 42)], "B7": [(0, 47), (1, 45), (2, 42), (2.5, 41), (3, 39)], "Am": [(0, 45), (1, 48), (2, 43), (2.5, 42), (3, 40)], "G": [(0, 43), (1, 42), (2, 38), (3, 39)]}
    MEL = [[[(.5, "B4", .5), (1, "E5", .5), (1.5, "F#5", .5), (2, "G5", 1), (3.5, "D#5", .5)], [(0, "E5", 1.4), (1.5, "A#4", .5), (2, "B4", 1.6)]],
           [[(0, "C5", .5), (.5, "E5", .5), (1, "A5", 1.2), (2.5, "G5", .5), (3, "F#5", .9)], [(0, "D#5", .5), (.5, "C5", .5), (1, "A4", 1.4), (2.5, "G4", .5), (3, "B4", .9)], [(0, "E5", .5), (.5, "B4", .5), (1, "F#5", 1.8)]],
           [[(0, "E5", 1.4), (1.5, "C5", .5), (2, "B4", 1.6)], [(0, "F#5", 1.4), (1.5, "E5", .5), (2, "C5", 1.6)], [(0, "A5", 1.4), (1.5, "G5", .5), (2, "E5", 1.6)], [(0, "B5", 1.5), (2, "A5", 1.5)]],
           [[(.5, "B4", .4), (1.5, "B4", .4), (2.5, "A#4", .45), (3, "B4", .8)], [(.5, "C5", .4), (1.5, "C5", .4), (2, "A4", 1.2)], []]]
    bs, vb, cl, gt, br, hh = [], [], [], [], [], []
    CH = []
    for s, (k0, k1) in enumerate(zip(K0, K1)):
        cs = cells(k0, k1)
        for i, (k, n) in enumerate(cs):
            hi = pick(i, len(cs), len(HAR[s])); h = HAR[s][hi]; root, up = C[h]; CH.append((b(k), up)); g = lambda q: sw(k + q); last = k + n == k1
            bs += [(g(q), p, (.8 if q % 1 == 0 and q != 2 else .4) * m.beat, 100 - 9 * (q % 1 > 0) - 6 * (q == 1)) for q, p in WALK[h] if q < n] + [(g(q), WALK[h][0][1] + 12, .06, 38) for q in (1.5,) if q < n]   # 小さな空打ちで忍び足に
            vb += sing([(g(q), midi(p), min(d, n - q) * m.beat, 88 - 8 * (q % 1 > 0) + 4 * (q == 1)) for q, p, d in MEL[s][hi] if q < n - .1])
            if s < 3: gt += [(g(q) + j * .012, u, .16 if q else .9, 62 - 4 * j) for q in (0, 1.5, 3) if q < n for j, u in enumerate(up)]
            if s in (1, 2): cl += [(g(q), p, d * m.beat, v) for q, p, d, v in ((1.5, up[1] - 12 * (up[1] > 60), .2, 76), (2, up[0], .2, 68), (2.5, up[1] - 12 * (up[1] > 60), .45, 88)) if q < n]      # 含み笑い：短く三つ
            for q in range(n * 2): br.append((g(q / 2), [KIT["brush"], KIT["snare"]][q % 4 == 2], [46, 24, 74, 30][q % 4] - (16 if s == 3 else 0)))
            hh += [(g(q), KIT["pedal"], 60) for q in range(1, n, 2)] + [(g(q), KIT["ride"], [58, 30, 50, 44][int(q * 2) % 4]) for q in (0, 1, 1.5, 2, 3, 3.5) if q < n and s in (1, 2)]
            if last and s < 3 and n > 1: br += [(g(n - 1 + q), KIT["snare"], v) for q, v in ((0, 60), (.5, 82))]
    rest = [k for k in range(int(np.ceil((m.ev("neq") + .12) / m.beat)), N - 1)]          # 決めと最後の一打の間が拍を跨ぐ時は、低音と刻みで橋を架ける
    end = last_hit(m, b(N - 1) if b(N - 1) > m.ev("neq") + .12 else m.ev("neq") + m.beat * .5); cutS = lambda x: [y for y in x if y[0] < S - .02]; G = lambda x: gate(cutS(x), W); Gd = lambda x: gate_d(cutS(x), W)
    Gc = lambda x: gate([y for y in x if y[0] < S - .02], W + [(b(k) - m.beat * .5, b(k)) for k in K0[1:]])   # 刻みは場面の変わり目の直前だけ抜き、太鼓のフィルを通す
    for i, (t, p) in enumerate(zip(m.evs("ring_join"), climb(CH, m.evs("ring_join"), 62, vb + gt))): vb.append((t, p, .1, 58 + 4 * i))
    for i, (t, p) in enumerate(zip(m.evs("look_hop"), climb(CH, m.evs("look_hop"), 67, vb + gt))): vb.append((t, p, .14, 74 + 5 * i))
    sd = min(1.2, end - S - .04); vb = G(vb) + [(m.ev("notice"), 75, .3, 88), (m.ev("notice") + .07, 82, .4, 96), (L, 64, m.beat * .9, 84), (L, 71, m.beat * .9, 84), (m.ev("equal"), 70, .25, 84), (S, 67, sd, 92), (S, 75, sd, 96), (S, 78, sd, 100), (S, 83, sd, 104), (end, 71, .9, 84), (end + .03, 76, .9, 80), (end + .06, 83, .9, 88)]
    bs = G(bs) + [(L, 40, .7, 116), (S, 28 + 12, m.beat * .9, 118), (S, 28, m.beat * .9, 112), (end, 40, .5, 100)] + [(b(k), (47, 45, 43, 42)[j % 4], .8 * m.beat, 88) for j, k in enumerate(rest)]
    m.bus("bass", "music", level=-19.5, fx=[pb.HighpassFilter(38), pb.PeakFilter(190, -2.5, 1), pb.PeakFilter(1000, 6, .8), pb.LowpassFilter(5500), pb.Compressor(-22, 3, 8, 140), pb.Distortion(3)], send={"room": -15}, duck=-2.5); m.play("bass", PRG["upright"], bs, human=.006)
    m.bus("vibes", "music", level=-20.5, fx=[pb.HighpassFilter(180), pb.LowpassFilter(9000), pb.Chorus(4.6, .05, 6, 0, .22)], send={"plate": -9, "alley": -13}, pan=.2, duck=-5); m.play("vibes", PRG["vibes"], vb, human=.007)
    m.bus("gtr", "music", level=-25.5, fx=[pb.HighpassFilter(190), pb.LowpassFilter(4600)], send={"plate": -9}, pan=-.45, duck=-7); m.play("gtr", PRG["jazzgtr"], Gc(gt) + [(S + .012 * j, u, sd - .05, 78) for j, u in enumerate((52, 59, 63, 67))], human=.006)
    m.bus("clar", "music", level=-26.5, fx=[pb.LowpassFilter(3600)], send={"plate": -8}, pan=-.15, duck=-6); m.play("clar", PRG["clarinet"], Gc(cl), cc=[(0, 11, 60), (b(K0[1]), 11, 76), (b(K1[2]), 11, 105)], human=.012)
    m.bus("brush", "music", level=-27.5, fx=["lowcut", pb.HighShelfFilter(6000, 1)], send={"room": -9, "plate": -18}, pan=.08, duck=-4); m.kit("brush", Gd(br) + [(b(k), KIT["snare"], 88) for k in K0[1:]] + [(S, KIT["snare"], 96), (end, KIT["brush"], 70)] + [(b(k + q), KIT["brush"], 40 + 24 * (q > 0)) for k in rest for q in (0, .65)], 40); m.kit("brush", Gd(hh) + [(S, KIT["ride"], 84), (L, KIT["pedal"], 80)], 32, gain=-2)
    m.bus("low", "music", level=-29, fx=[pb.LowpassFilter(1800)], send={"plate": -10}, duck=-3); m.play("low", PRG["trem"], [(b(K0[3]), u, S - m.beat - b(K0[3]), 52) for u in (40, 52)] + [(b(K0[2]), u, b(K1[2]) - b(K0[2]), 40) for u in (45, 52)], bank=0, cc=[(b(K0[2]), 11, 40), (b(K1[2]), 11, 90), (b(K0[3]) + .05, 11, 55), (S - m.beat, 11, 120)]); m.play("low", PRG["grand"], [(S, u, sd, 92) for u in (28, 40, 47)])
    # ---- 指パッチン（曲の 2・4 拍）と、忍び足の小道具
    m.bus("snaps", "sfx", level=-24.5, fx=["lowcut300", pb.HighShelfFilter(7000, -2)], send={"plate": -9, "room": -14}, duck=-2); sn = [k for s, (k0, k1) in enumerate(zip(K0, K1)) for kk, n in cells(k0, k1) for k in range(kk + 1, kk + n, 2)]
    for i, k in enumerate(sn):
        t = b(k)
        if gate_d([(t, 0)], W) and t < S: fo(m, "snaps", ("p02_snap2", "p04_snap4", "p02_snap3", "p04_snap3")[i % 4], t, (0, -1.5, -.5, -2)[i % 4], (.35, .5, .42, .28)[i % 4], .97 + .02 * (i % 3), at_peak=True)
    fo(m, "snaps", "p02_snap2", end, 0, .3, 1.02, at_peak=True)
    m.bus("near", "sfx", level=-22.8, fx=[pb.HighpassFilter(90), pb.LowShelfFilter(250, 2), pb.HighShelfFilter(9000, 2), pb.Compressor(-22, 2.5, 3, 90)], send={"booth": -10, "plate": -22}, duck=-1); m.bus("metal", "sfx", level=-26, fx=["lowcut"], send={"plate": -8, "alley": -14}); m.bus("body", "sfx", level=-25, fx=[pb.LowpassFilter(8000)], send={"alley": -11, "room": -13})
    for i, t in enumerate(m.evs("step")): fo(m, "body", ("p01_loafer1", "p02_walk2", "p03_heel1", "p02_sole2")[i % 4], t, -2 + i, .7 - i * .15, [1, .95, 1.02, .98][i % 4], at_peak=True); fo(m, "body", f"p02_shoe{i % 4 + 1}", t, -10 + i, .7 - i * .15, 1, at_peak=True)
    mk = m.evs("marker"); [run(m, "near", n, a, z, g, p, r) for (a, z), n, g, p, r in zip(mk, ("pencil_mid2", "p02_mark2", "pencil_long2", "p02_mark3"), (-7, -6, -6, -7), (-.6, .3, -.4, .4), (.9, .82, .95, .85))]
    fo(m, "metal", "p02_zippo1", m.ev("notice"), -2, .4, 1, cut=(0, .2), at_peak=True); run(m, "near", "whoosh_low", J, L, -7, .3, .8); fo(m, "body", "p02_walk2", L, 6, .4, .88, at_peak=True); fo(m, "body", "p02_shoe1", L, 2, .4, .86, at_peak=True); fo(m, "body", "bassdrum", L, -3, .2, 1, cut=(0, .6), at_peak=True); fo(m, "near", "p02_crumple", L + .02, -4, .4, .9, cut=(.1, .45))
    a, z = m.ev("tear"); run(m, "near", "p02_rip2", a, z, -2, -.4, .8); fo(m, "near", "p02_rip1", a + (z - a) * .5, -5, .4, .85)
    t = m.ev("card_in"); fo(m, "near", "p02_pagerub", t, -5, -.6, 1, cut=(.25, .6)); fo(m, "near", "knock", t, -8, -.6, 1.05, at_peak=True); fo(m, "near", "p02_card4", m.ev("card_flip"), -1, -.6, .88, at_peak=True); fo(m, "metal", "p02_zippo2", m.ev("card_flip") + .05, -7, -.5, 1.2, cut=(.05, .25))
    a, z = m.ev("strike"); run(m, "near", "pencil_long1", a, z, -4, 0, .95, cut=(.3, 1.2))
    for i, t in enumerate(m.evs("look_hop")): fo(m, "near", "p02_pagerub", t, -11, .5 - i * .33, 1.1 + .06 * i, cut=[(.3, .45), (.6, .76), (.85, 1.0), (1.1, 1.26)][i % 4], fade=(.02, .06))
    for i, t in enumerate(m.evs("check")): fo(m, "near", ["pencil_short3", "pencil_short5", "pencil_short6", "pencil_short4"][i % 4], t, -9, .4 - i * .3, 1.1 + .04 * i, cut=(.02, .16), fade=(.004, .05))
    a, z = m.ev("yellow_wipe"); run(m, "near", "whoosh_air", a, z, -7, 0, .8); run(m, "near", "p02_pagerub", a, z, -1, -.3, .85)
    a, z = m.ev("ring_fill"); [run(m, "near", "p02_pagerub", a + (z - a) * i / 3, a + (z - a) * (i + 1.15) / 3, -12 + i, .4 * (i - 1), .85, cut=[(.24, .8), (.4, .8), (.24, .7)][i], fade=(.02, .12)) for i in range(3)]
    for i, t in enumerate(m.evs("ring_join")): fo(m, "body" if i % 3 else "metal", ["p02_zippo2", "p01_loafer1", "p02_shoe2", "p02_zippo1", "p02_walk2", "p02_shoe1"][i % 6], t, -1 + i * .4, np.sin(i * 1.9) * .8, 1.15 + .03 * i, cut=(0, .28), fade=(.003, .08), at_peak=True)
    for i, t in enumerate(m.evs("type")): fo(m, "near", "type_burst", t, -9, -.2 + i * .1, .84 + .04 * i, cut=[(.07, .16), (.18, .27), (.27, .36), (.41, .52), (.18, .28)][i % 5])
    a, z = m.ev("page_turn"); run(m, "near", "p02_pagerub", a, z, -1, .3, .84, cut=(.24, 1.0)); fo(m, "near", "p02_news", a + (z - a) * .55, 1, .1, .85, cut=(.5, 1.0), at_peak=True)
    for i, t in enumerate(m.evs("cloche_land")): fo(m, "metal", ["lid", "p02_lid1"][i % 2], t, -4, .3 - .2 * i, [.8, .74][i % 2], cut=(0, .8), fade=(.002, .5)); fo(m, "body", "knock", t, -5, .2, .6, at_peak=True)
    for i, t in enumerate(m.evs("lid")): fo(m, "metal", ["p02_lid1", "p02_lid2"][i % 2], t, 0, .35 - .6 * i, [1.12, 1.26][i % 2], cut=(0, 1.6), fade=(.002, .9)); fo(m, "near", "blow", t, -15, 0, 1.2, cut=(2.75, 3.1), fade=(.05, .15))
    fo(m, "metal", "p02_zippo1", m.ev("equal"), 0, 0, .95, cut=(0, .22), at_peak=True)
    fo(m, "body", "bassdrum", S, 3, 0, .82, cut=(0, 1.2), at_peak=True); fo(m, "body", "p02_walk2", S, 1, 0, .7, at_peak=True); fo(m, "near", "p02_shut1", S, -2, 0, .8, at_peak=True); fo(m, "near", "p02_rip2", S, -2, 0, .75); fo(m, "near", "p02_card5", m.ev("neq"), -3, .1, .85, at_peak=True); fo(m, "metal", "p02_zippo1", end, -1, .2, .9, cut=(0, .3), at_peak=True); fo(m, "body", "p02_shoe2", m.ev("neq"), -2, -.1, .8, at_peak=True)
    close(m); m.master = dict(voice_space=("booth", -20), target=-15)


def C(m):
    """ノリのいい解説：ヘ短調のヒップホップ。ローズと太いベース、ギター（オクターブ奏法）の節。紙を破る音を擦り、ホチキスと判子を打楽器に使う"""
    b, sw = m.b, lambda p: m.b(swing(p, .58, .25)); K0, K1, N = plan(m); J, L, S = m.ev("jump"), m.ev("land"), m.ev("slam"); W = [(J, L), (S - m.beat, S)]; R = np.random.default_rng(7)
    C_ = {"Fm": (29, [56, 60, 63, 67]), "Db": (25, [56, 60, 63, 65]), "Bbm": (34, [56, 60, 61 + 4, 68]), "C7": (24, [58, 64, 67, 73]), "Ab": (32, [55, 60, 63, 70]), "Eb": (27, [55, 61, 65, 70])}
    HAR = [["Fm", "Db"], ["Bbm", "C7", "Fm"], ["Db", "Eb", "Ab", "C7"], ["Fm", "Db", "C7"]]
    # 口ずさめる節は 1 つだけ：「タン・タタン・タン・ターン」と上がって戻る形を、和音ごとに移して繰り返す（場面が変わっても同じ曲だと分かる）
    HK = {"Fm": ("C5", "Eb5", "F5", "G5", "F5", "Eb5", "C5"), "Db": ("C5", "Eb5", "F5", "Ab5", "F5", "Eb5", "F5"), "Bbm": ("C5", "F5", "Ab5", "Bb5", "Ab5", "F5", "Eb5"), "C7": ("E5", "G5", "Bb5", "G5", "E5", "Bb4", "G4"), "Eb": ("Bb4", "Db5", "F5", "G5", "F5", "Bb5", "G5"), "Ab": ("C5", "Eb5", "G5", "Bb5", "G5", "Eb5", "C5")}
    RH = ((0, .45), (.5, .22), (.75, .6), (1.5, .4), (2, .6), (2.75, .22), (3, .85)); hook = lambda h: [(q, p, d) for (q, d), p in zip(RH, HK[h])]
    kk, sn, hh, bs, rh, fl = [], [], [], [], [], []
    CH = []
    for s, (k0, k1) in enumerate(zip(K0, K1)):
        cs = cells(k0, k1)
        for i, (k, n) in enumerate(cs):
            hi = pick(i, len(cs), len(HAR[s])); root, up = C_[HAR[s][hi]]; maj = HAR[s][hi] in ("Db", "Ab"); CH.append((b(k), up)); g = lambda q: sw(k + q); last = k + n == k1; thin = s == 3
            KP = [(0, 118), (.75, 74), (2.25, 104), (2.5, 88)] if i % 2 == 0 else [(0, 118), (1.5, 82), (2.5, 108), (3.75, 70)]
            kk += [(g(q), v) for q, v in KP if q < n and (not thin or q == 0)]; sn += [(g(q), 112) for q in (1, 3) if q < n and not thin] + [(g(q), int(R.integers(26, 40))) for q in (1.75, 2.75, 3.25) if q < n and not thin]
            hh += [(g(q / 4), KIT["hat"] if q % 16 != 14 else KIT["open"], [84, 34, 66, 44][q % 4] + int(R.integers(-5, 6)) - 22 * thin) for q in range(n * 4) if q % 2 == 0 or q % 16 in (3, 7, 11, 13)]
            bs += [(g(q), root + 12 * (root < 27) + dn, d * m.beat, v) for q, dn, d, v in ((0, 0, .7, 112), (.75, 0, .2, 80), (1.5, 7, .4, 92), (2.25, 12, .22, 84), (2.5, 9 if maj else 10, .5, 100), (3.25, 7, .2, 74), (3.5, 4 if maj else 5, .4, 90)) if q < n and (not thin or q < 1)]
            rh += [(g(q) + j * .006, u, min(d, n - q) * m.beat, v - 3 * j) for q, d, v in ((0, 1.3, 84), (1.5, .3, 62), (2.5, .9, 74)) if q < n and (not thin or q == 0) for j, u in enumerate(up)]
            fl += sing([(g(q), midi(p), min(d, n - q) * m.beat * .95, 94 - 8 * (q % 1 > 0)) for q, p, d in (hook(HAR[s][hi]) if s < 3 else hook(HAR[s][hi])[:3] if i == 0 else []) if q < n - .1])
            if last and s < 3 and n > 1: sn += [(g(n - .5), 90), (g(n - .25), 104)]
    rest = [k for k in range(int(np.ceil((m.ev("neq") + .12) / m.beat)), N - 1)]          # 決めと最後の一打の間が拍を跨ぐ時は、低音と刻みで橋を架ける
    end = last_hit(m, b(N - 1) if b(N - 1) > m.ev("neq") + .12 else m.ev("neq") + m.beat * .5); cutS = lambda x: [y for y in x if y[0] < S - .02]; G = lambda x: gate(cutS(x), W); Gd = lambda x: gate_d(cutS(x), W)
    Gc = lambda x: gate([y for y in x if y[0] < S - .02], W + [(b(k) - m.beat * .5, b(k)) for k in K0[1:]])   # 刻みは場面の変わり目の直前だけ抜き、太鼓のフィルを通す
    kk = Gd(kk) + [(L, 122), (S, 127), (end, 110)]; sn2 = Gd(sn) + [(S, 112), (end, 118)]
    top = [(t, p, .1, 74 + 4 * i) for i, (t, p) in enumerate(zip(m.evs("ring_join"), climb(CH, m.evs("ring_join"), 67, fl)))] + [(t, p, .12, 92) for t, p in zip(m.evs("look_hop"), climb(CH, m.evs("look_hop"), 75, fl))] + [(m.ev("notice"), 84, .2, 96), (m.ev("notice") + .07, 87, .3, 104), (m.ev("equal"), 79, .2, 96), (S, 84, .5, 88), (end, 84, .5, 100), (end, 87, .5, 104)]
    m.bus("kick", "music", level=-22, fx=[pb.HighpassFilter(34), pb.PeakFilter(300, -4, 1), "punch"], duck=-1.5)
    for t, v in kk: m.put("kick", A_kick(v / 127), t, 20 * np.log10(v / 127) * 1.4)
    m.kit("kick", [(t, KIT["kick"], v) for t, v in kk], 16, gain=-5, human=0)
    m.bus("snare", "music", level=-23, fx=[pb.HighpassFilter(150), pb.PeakFilter(200, 2, 1), pb.Distortion(4), "punch"], send={"plate": -14, "room": -12}, duck=-3); m.kit("snare", [(t, KIT["snare"], v) for t, v in sn2], 8, human=.003); m.kit("snare", [(t + .004, KIT["clap"], v - 20) for t, v in sn2 if v > 80], 25, gain=-3, human=.002)
    m.bus("hats", "music", level=-29, fx=["lowcut300", pb.LowpassFilter(12500)], send={"room": -14}, pan=.25, duck=-3); m.kit("hats", Gd(hh) + [(S, KIT["open"], 96), (L, KIT["open"], 92), (end, KIT["crash"], 104)] + [(b(k + q / 4), KIT["hat"], [70, 32, 58, 40][q]) for k in rest for q in range(4)], 0, human=.003)
    m.bus("bass", "music", level=-20, fx=[pb.HighpassFilter(34), pb.PeakFilter(800, 4, .8), pb.LowpassFilter(3500), pb.Compressor(-20, 3, 8, 120)], duck=-2); bs2 = G(bs) + [(L, 29, .8, 118), (S, 29, m.beat * .95, 124), (end, 29 + 12, .4, 108)] + [(b(k + q), 29 + d, .3 * m.beat, v) for k in rest for q, d, v in ((0, 12, 92), (.5, 7, 76))]; m.play("bass", PRG["fingerbass"], [(t, p + (12 if p < 28 else 0), d, v) for t, p, d, v in bs2], human=.003)
    for t, p, d, v in bs2: m.put("bass", stereo(SY.sub_bass(hz(p + (12 if p < 28 else 0)), d + .03, v / 127)), t, -9)
    m.bus("rhodes", "music", level=-20, fx=[pb.HighpassFilter(170), pb.PeakFilter(380, -3, .9), pb.Chorus(.9, .2, 8, 0, .35), pb.LowpassFilter(7000)], send={"studio": -11, "plate": -17}, pan=-.12, duck=-6); m.play("rhodes", PRG["rhodes"], Gc(rh) + [(S + .008 * j, u, min(1.2, end - S - .04), 100) for j, u in enumerate((53, 56, 60, 63, 67))] + [(end, u, .5, 104) for u in (53, 56, 60, 63, 67)], human=.005); m.play("rhodes", PRG["rhodes"], G(top) + [x for x in top if x[0] >= S - .02], gain=-1, human=.004)
    m.bus("lead", "music", level=-21.5, fx=[pb.HighpassFilter(280), pb.LowpassFilter(8500), pb.Delay(m.beat * .75, .25, .16)], send={"plate": -10}, pan=.18, duck=-6); m.play("lead", PRG["jazzgtr"], [(t + .012 * (o == 0), p - o, d, v * (1 if o else .8)) for t, p, d, v in G(fl) for o in (12, 0)], human=.006)     # 節はギターのオクターブ奏法
    # ---- 紙のスクラッチ・ホチキス・判子
    m.bus("cut", "sfx", level=-21.5, fx=["lowcut", pb.PeakFilter(2200, 2, .8), pb.Compressor(-20, 3, 3, 80)], send={"room": -14, "plate": -20}, duck=-2.5); m.bus("tool", "sfx", level=-23, fx=["lowcut", pb.HighShelfFilter(8000, -1.5)], send={"room": -12}, duck=-2.5); m.bus("stamp", "sfx", level=-23, fx=[pb.LowpassFilter(5000)], send={"room": -14}, duck=-2.5)
    def sc(t, d, turns, name="p02_rip2", g=0, p=0, seed=0): m.put("cut", scrape(name, d, turns, .3, seed), t, g, p, hit="scratch")
    for s in range(3):                                      # 場面の終わりのフィルは、紙を擦る
        t = b(K1[s]) - m.beat * .5
        if not (m.ev("tear")[0] - .1 < t < m.ev("tear")[1]) or s: sc(t, m.beat * .48, 1.5 + s % 2 * .5, ["p02_rip3", "p02_rip2", "p02_rip1"][s], -2, (-1) ** s * .4, s)
    for j, k in enumerate(range(0, near(m, S) - 1)):       # ホチキスを裏拍の打楽器に
        t = sw(k + (.75 if j % 2 else .5))
        if gate_d([(t, 0)], W) and k < K0[3]: fo(m, "tool", f"p02_gun{j % 3 + 1}", t, -9 + (j % 3), .5 - .2 * (j % 3), 1.08 + .05 * (j % 4), cut=[(.04, .2), (.06, .24), (.0, .14)][j % 3], fade=(.002, .05), at_peak=True)
    for i, t in enumerate(m.evs("step")): fo(m, "tool", "step_sneaker", t, -1 + i * .7, .5 - i * .15, 1.12 + .05 * (i % 2), cut=[(.03, .4), (.94, 1.3), (2.33, 2.7), (3.45, 3.85)][i % 4], at_peak=True)
    mk = m.evs("marker"); [run(m, "cut", n, a, z, g, p, r) for (a, z), n, g, p, r in zip(mk, ("a05_flip4", "p02_mark3", "a05_wb3", "marker2"), (-5, -5, -8, -5), (-.4, .2, -.2, .3), (.8, 1.15, .86, 1.1))]
    fo(m, "tool", "p02_gun2", m.ev("notice"), -2, .4, 1.2, cut=(.06, .3), at_peak=True); sc(J, L - J, 1.5, "p02_rip3", -2, .3, 1); fo(m, "stamp", "p02_thump", L, 3, .3, .95, cut=(.145, .5), at_peak=True); fo(m, "tool", "p02_gun1", L, 0, .2, .92, cut=(.04, .5), at_peak=True)
    a, z = m.ev("tear"); run(m, "cut", "tear_long", a, z, 0, -.3, 1.2, cut=(.6, 1.5)); sc(a + (z - a) * .5, (z - a) * .5, 1, "p02_rip3", -4, .4, 2)
    fo(m, "tool", "p02_gun3", m.ev("card_in"), -1, -.5, 1, cut=(0, .16), at_peak=True); fo(m, "cut", "scissors", m.ev("card_flip"), -5, -.5, 1.1, at_peak=True); fo(m, "tool", "p02_card5", m.ev("card_flip"), 1, -.4, 1.08, at_peak=True)
    a, z = m.ev("strike"); sc(a - .02, max(.16, z - a + .02), .5, "p02_rip2", -3, 0, 0)
    for i, t in enumerate(m.evs("look_hop")): fo(m, "cut", "p02_rip%d" % (i % 3 + 1), t, -9, .5 - i * .33, 1.5 + .1 * i, cut=(.1, .25), fade=(.004, .05))
    for i, t in enumerate(m.evs("check")): fo(m, "stamp", "knock", t, -3 + i * .5, .4 - i * .3, 1.0 + .08 * i, at_peak=True)
    a, z = m.ev("yellow_wipe"); run(m, "cut", "whoosh_long", a, z, -5, 0, 1.1, cut=(.15, 1.0)); fo(m, "cut", "p02_tapetear", a, -4, 0, 1, dur=z - a)
    a, z = m.ev("ring_fill"); [run(m, "cut", "p02_pagerub", a + (z - a) * i / 3, a + (z - a) * (i + 1.15) / 3, -13 + i, .4 * (i - 1), 1.1, cut=[(.24, .8), (.4, .8), (.24, .7)][i], fade=(.02, .12)) for i in range(3)]
    for i, t in enumerate(m.evs("ring_join")): fo(m, ["tool", "stamp", "cut"][i % 3], ["p02_gun3", "knock", "p02_card1", "p02_gun2", "knock", "p02_card6", "p02_gun1", "knock", "p02_card4"][i % 9], t, -6 + i * .4, np.sin(i * 1.9) * .75, 1.02 + .04 * i, at_peak=True, cut=(0, .2) if i % 3 == 0 else (0, .33), fade=(.002, .05))
    for i, t in enumerate(m.evs("type")): fo(m, "stamp", "knock", t, -5 + i * .6, -.2 + i * .1, .8 + .05 * i, at_peak=True); fo(m, "tool", "p02_gun3", t, -11, -.2 + i * .1, 1.3, cut=(0, .1), at_peak=True)
    a, z = m.ev("page_turn"); run(m, "cut", "p02_pagerub", a, z, -2, .3, 1.15, cut=(.24, 1.0)); fo(m, "cut", "p02_news", a + (z - a) * .55, 1, .1, 1.1, cut=(.5, 1.0), at_peak=True); sc(a + .1, (z - a) * .7, 2, "p02_rip3", -6, -.3, 1)
    for i, t in enumerate(m.evs("cloche_land")): fo(m, "tool", ["p02_lid1", "lid"][i % 2], t, -4, .3 - .2 * i, [1.2, 1.05][i % 2], cut=(0, .4), fade=(.002, .3)); fo(m, "stamp", "p02_thump", t, -3, .2, 1.2, cut=(.145, .5), at_peak=True)
    for i, t in enumerate(m.evs("lid")): fo(m, "tool", ["lid", "p02_lid1"][i % 2], t, -4, .35 - .6 * i, [1.7, 1.9][i % 2], cut=(0, 1.1), fade=(.002, .6))
    fo(m, "tool", "p02_gun2", m.ev("equal"), -4, 0, 1, cut=(.06, .3), at_peak=True)
    fo(m, "stamp", "bassdrum", S, 3, 0, .95, cut=(0, .8), at_peak=True); fo(m, "stamp", "knock", S, -7, 0, .45, at_peak=True); fo(m, "tool", "p02_gun1", S, 2, 0, .85, at_peak=True); fo(m, "cut", "p02_rip3", S, 1, 0, .88); sc(m.ev("neq"), .2, .5, "p02_rip2", 3, .2, 1); fo(m, "stamp", "knock", m.ev("neq"), -1, 0, .7, at_peak=True); fo(m, "tool", "p02_gun1", end, 0, .1, 1, at_peak=True); fo(m, "stamp", "bassdrum", end, 0, 0, 1.1, cut=(0, .6), at_peak=True)
    close(m); m.master = dict(voice_space=("studio", -23), target=-14)


def A_kick(v):
    """合成のキックは終わりが急に切れて「プツ」と鳴るので、尾を閉じる"""
    y = np.array(SY.kick(v), float); n = int(.08 * SR); y[-n:] = (y[-n:].T * np.linspace(1, 0, n) ** 2).T; return y
