"""R02 あなたが被験者。二択 → 規則を一つ足してやり直す → 結果を並べる。人が一人ずつ席に着くたび、和音の音が一つずつ上がる。左＝空いている店、右＝行列の店。
A クイズ番組＝番組バンド（ピアノ・木琴・金管・小太鼓の連打）、鐘、札、椅子、拍手、レジの得点音
B やさしい先生＝ナイロンギター、鉄琴、手拍子、コントラバス。積み木・紙の札・木の駒
C 実験室＝電子の刻みとローズ、低いベース。ワイングラス、スイッチ、ラチェット、磁石の留め金"""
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


def sides(info):
    """films/R02-queue.js の仮想モデルと同じ計算。一人ずつ、0＝空いている店（左）1＝行列の店（右）"""
    a, c, w = 0, 3, []
    for i in range(12):
        u = (i * .618034 + .35) % 1; v = i % 2; pb_ = (c + .6) ** 2 / ((a + .6) ** 2 + (c + .6) ** 2); p = (.2 * pb_ + .8 * (.1 if v else .9)) if info else pb_
        w.append(int(u < p)); a, c = (a, c + 1) if u < p else (a + 1, c)
    return w


BR = 2 ** ((96 - 97.34) / 12)                             # 呼び鈴の録音（C#7 より 34 セント高い）を C7 に合わせる率
R1, R2 = sides(False), sides(True)
seat = lambda w, i: (.5 if w else -.5) + ((i * 5) % 5 - 2) * .1


def plan(m):
    c = [near(m, t) for t in m.spec["cuts"]]; N = near(m, m.D); return [0] + c, c + [N], N


def A(m):
    """クイズ番組：ヘ長調。考える間は時計とピアノの問いかけ、人が動くと番組バンドが走り、結果の前に小太鼓の連打 → 一瞬止めて、発表のファンファーレ"""
    b = m.b; K0, K1, N = plan(m); cut = b(K0[3]); W = [(cut - m.beat * .5, cut)]; R = np.random.default_rng(4); end = last_hit(m, b(N - 1)); g0 = m.ev("cards_up")[0]
    C = {"F": (41, [57, 60, 65, 69]), "Dm": (38, [57, 60, 65, 69]), "Gm": (43, [58, 62, 65, 69]), "C": (36, [58, 62, 64, 67]), "Bb": (34, [58, 62, 65, 67]), "A7": (33, [57, 61, 64, 67]), "D7": (38, [57, 60, 66, 71]), "G7": (43, [59, 62, 65, 69]), "Eb": (39, [58, 62, 67, 70])}
    HAR = [["C"], ["F", "Dm", "Gm", "C"], ["Bb", "A7", "Dm", "C"], ["F", "Bb", "C"]]
    MEL = [[[(0, "G5", .4), (.5, "E5", .4), (1, "G5", .4), (1.5, "Bb5", .4), (2, "A5", .4), (2.5, "F#5", .4), (3, "G5", .8)]],
           [[(0, "C5", .5), (.5, "F5", .5), (1, "A5", .75), (2, "G5", .25), (2.5, "F5", .5), (3, "D5", .5), (3.5, "C5", .5)], [(0, "F5", .75), (1, "A5", .5), (1.5, "C6", .75), (2.5, "A5", .5), (3, "F5", .5), (3.5, "G5", .5)], [(0, "Bb5", .5), (.5, "A5", .5), (1, "G5", .75), (2, "D5", .5), (2.5, "G5", .5), (3, "F5", .9)], [(0, "E5", .5), (.5, "G5", .5), (1, "C6", 1.2), (2.5, "Bb5", .5), (3, "G5", .9)]],
           [[(0, "D6", .5), (.5, "Bb5", .5), (1.25, "F5", .5), (2, "D5", .5), (2.5, "F5", .5), (3, "Bb5", .7)], [(0, "C#6", .5), (.5, "A5", .5), (1.25, "E5", .5), (2, "C#5", .5), (2.5, "E5", .5), (3, "A5", .7)], [(0, "D6", .5), (.5, "A5", .5), (1.25, "F5", .5), (2, "A5", 1)], [(0, "C6", .5), (.5, "G5", .5), (1.25, "E5", .5), (2, "G5", .5), (2.5, "A5", .4), (3, "Bb5", .8)]],
           [[(0, "C6", .5), (.75, "A5", .25), (1, "F5", .5), (1.5, "A5", .5), (2, "C6", .5), (2.5, "D6", .5), (3, "C6", .9)], [(0, "Bb5", .5), (.5, "D6", .5), (1, "C6", .5), (1.5, "Bb5", .4)], [(0, "G5", .4), (.5, "E5", .4)]]]
    bs, pn, xy, kd, br, vb = [], [], [], [], [], []
    CH = []
    for s, (k0, k1) in enumerate(zip(K0, K1)):
        cs = cells(k0, k1)
        for i, (k, n) in enumerate(cs):
            hi = pick(i, len(cs), len(HAR[s])); root, up = C[HAR[s][hi]]; CH.append((b(k), up)); g = lambda q: b(k + q); last = k + n == k1; nx = C[HAR[min(3, s + 1)][0]][0]
            if s == 0:
                bs += [(g(q), 36 + d, .2, v) for q, d, v in ((0, 0, 92), (1, 0, 66), (2, 0, 84), (3, 7, 80)) if q < n]; pn += [(g(q + .5), u, .12, 58 + 6 * q) for q in range(n) for u in (58, 64)]
                kd += [(g(q / 2), KIT["stick"] if q % 2 else KIT["pedal"], 44 + 6 * (q % 2)) for q in range(n * 2)] + ([(g(n - .5), KIT["snare"], 84), (g(n - .25), KIT["snare"], 96)] if last else [])
            else:
                bs += [(g(q), root + d, .42 * m.beat * (1 if q % 1 == 0 else .8), v) for q, d, v in ((0, 0, 108), (.75, 0, 60), (1, 7, 90), (1.5, 9 if up[1] % 12 == (root + 4) % 12 else 10, 76), (2, 12, 100), (2.75, 7, 64), (3, 5, 90), (3.5, 4, 78)) if q < n - (.55 if last else 0)] + ([(g(n - .5), nx - 1 + 12 * (nx < 36), .2, 90)] if last and s < 3 and n > 1 else [])
                pn += [(g(q) + j * .002, u + (12 if s == 3 else 0), d * m.beat, v - 4 * j) for q, d, v in ((.5, .3, 86), (1.25, .2, 62), (1.5, .4, 90), (2.5, .3, 84), (3.25, .2, 66), (3.5, .35, 88)) if q < n for j, u in enumerate(up)]
                kd += [(g(q), KIT["kick"], v) for q, v in ((0, 112), (1.5, 74), (2, 100), (2.75, 66)) if q < n] + [(g(q), KIT["snare"], 108) for q in (1, 3) if q < n] + [(g(q), KIT["snare"], int(R.integers(24, 38))) for q in (.75, 1.75, 2.25, 3.25) if q < n]
                kd += [(g(q / 4), KIT["hat"] if q % 8 != 6 else KIT["open"], [82, 30, 62, 38][q % 4] + int(R.integers(-4, 5))) for q in range(n * 4) if q % 2 == 0 or s == 3] + [(g(q + .5), KIT["tamb"], 58) for q in range(n) if s >= 2]
                if last and s < 3 and n > 1: kd += [(g(n - 1 + q), a, v) for q, a, v in ((0, KIT["snare"], 92), (.25, KIT["htom"], 80), (.5, KIT["mtom"], 90), (.75, KIT["ltom"], 100))]
                kd.append((b(k0), KIT["crash"], 100))
            xy += sing([(g(q), midi(p), min(d, n - q) * m.beat, 94 - 8 * (q % 1 > 0)) for q, p, d in MEL[s][hi] if q < n - .1])
            if s == 1 or s == 3: br += [(g(q), u, .16, v) for q, v in ((n - .5, 92),) if n > 2 for u in up]
            if s == 2: vb += [(g(q), u, .22, 78) for q in (.75, 2.75) if q < n for u in up[1:]]       # 二つに分かれる：右から金管の返事
    row = m.evs("row"); xy = gate([x for x in xy if x[0] < end - .02], W); G = lambda x: gate([y for y in x if y[0] < end - .02], W); Gd = lambda x: gate_d([y for y in x if y[0] < end - .02], W)
    seats = [(t, p, .14, 62 + 3 * i) for i, (t, p) in enumerate(zip(m.evs("sit1"), climb(CH, m.evs("sit1"), 62, xy)))]; s2 = [[(t, tone(CH, t, ([70, 74, 77, 82, 86, 89] if not R2[i] else [69, 72, 76, 81, 84, 88])[(i // 2) % 6]), .14, 52 + 3 * i) for i, t in enumerate(m.evs("sit2")) if R2[i] == w] for w in (0, 1)]
    roll0 = max(b(K0[2]), cut - m.beat * 2.5); nr = int((W[0][0] + m.beat * .3 - roll0) / .052); kr = [(roll0 + i * .052, KIT["snare"], int(26 + 74 * (i / nr) ** 1.6) + (i % 2) * 5) for i in range(nr)]
    m.bus("bass", "music", level=-20.5, fx=[pb.HighpassFilter(40), pb.PeakFilter(900, 3, 1), pb.LowpassFilter(4500), pb.Compressor(-22, 3, 8, 110)], send={"room": -20}, duck=-2.5); m.play("bass", PRG["fingerbass"], G(bs) + [(cut, 29, m.beat * .9, 116), (end, 41, .35, 112), (end, 29, .35, 100)], human=.004)
    m.bus("piano", "music", level=-22.5, fx=[pb.HighpassFilter(170), pb.HighShelfFilter(4500, 1.5), "glue"], send={"studio": -11}, pan=-.3, duck=-7); m.play("piano", PRG["bright"], gate(G(pn), [(b(k) - m.beat * .5, b(k)) for k in K0[1:3]]) + [(cut, u, m.beat * .7, 104) for u in (53, 57, 60, 65)] + [(end, u, .3, 104) for u in (57, 60, 65, 69, 77)], human=.005); m.play("piano", PRG["rhodes"], [(t, p - 12, d, v * .8) for t, p, d, v in xy], gain=-1)
    m.bus("xylo", "music", level=-22, fx=[pb.HighpassFilter(350), pb.LowpassFilter(10000)], send={"studio": -9, "hall": -19}, pan=.22, duck=-5); m.play("xylo", PRG["xylo"], xy + seats + [(end, 89, .2, 100), (end, 84, .2, 90)], human=.004); m.play("xylo", PRG["glock"], [(t, p, d, v * .55) for t, p, d, v in xy], gain=-6)
    m.bus("two", "music", level=-29, fx=[], send={"studio": -9}, duck=-4); [m.put("two", pan(sampled(PRG[q], s2[w], seed=5 + w), (-.65, .65)[w]), 0) for w, q in enumerate(("marimba", "xylo"))]
    m.put("two", pan(sampled(PRG["glock"], [(t, 65 + [0, 4, 7, 12, 16, 19, 24, 28, 31, 36][min(9, i * 10 // len(row))], .2, 60 + 3 * i) for i, t in enumerate(row)]), 0), 0, -2)
    m.bus("brass", "music", level=-23.5, fx=[pb.HighpassFilter(170), pb.LowpassFilter(6800), "glue"], send={"studio": -8, "hall": -13}, pan=.1, duck=-5)
    fan = [(cut, (53, 60, 65, 69, 72), m.beat * .7, 112), (cut + m.beat * .75, (57, 60, 65, 69, 74), m.beat * .22, 96), (cut + m.beat, (57, 60, 65, 72, 77), .8 * m.beat, 112), (end, (53, 60, 65, 69, 77), .22, 116), (g0, (55, 58, 64, 72), .16, 92), (b(K0[1]), (53, 57, 60, 65), .2, 102), (b(K0[2]), (53, 58, 62, 65, 70), .2, 100)] + ([(end - m.beat * q, [u for t, u in CH if t <= end - m.beat * q + .03][-1], .16, v) for q, v in ((1, 100), (.5, 106))] if N - K0[3] >= 4 else [])
    m.play("brass", PRG["brass"], G(br) + G(vb) + [(t, u, d, v) for t, ch, d, v in fan for u in ch], human=.005); m.play("brass", PRG["trumpet"], [(t, ch[-1], d, v - 12) for t, ch, d, v in fan], gain=-5, human=.005)
    m.bus("kit", "music", level=-20.5, fx=[pb.HighpassFilter(40), pb.PeakFilter(400, -2, 1), pb.PeakFilter(3800, -2, .8), "glue"], send={"room": -13, "studio": -20}, duck=-3.5); m.kit("kit", Gd(kd) + [(cut, KIT["crash"], 112), (cut, KIT["kick"], 122), (cut, KIT["snare"], 112), (end, KIT["kick"], 116), (end, KIT["snare"], 110), (end, KIT["splash"], 96)], 0, human=.003)
    rt = max(roll0, max(q for q, _ in CH if q < cut - .02))          # ティンパニは属和音（C）に入ってから
    m.bus("roll", "music", level=-29, fx=["lowcut"], send={"studio": -9}, duck=-3); m.kit("roll", kr, 48, human=.004); m.play("roll", PRG["timpani"], [(rt + i * .07, 36, .2, int(30 + 55 * i / max(1, (W[0][0] - rt) / .07))) for i in range(int((W[0][0] - rt) / .07))] + [(cut, 41, 1, 110)], gain=-3)
    # ---- 効果音：スタジオの道具
    m.bus("prop", "sfx", level=-21.5, fx=["lowcut", pb.Compressor(-20, 2.5, 3, 80)], send={"room": -12, "studio": -18}, duck=-1.5); m.bus("bell", "sfx", level=-27.5, fx=[pb.HighpassFilter(400), pb.LowpassFilter(9000)], send={"studio": -9}); m.bus("crowd", "sfx", level=-30, fx=[pb.HighpassFilter(250), pb.LowpassFilter(9000)], send={"hall": -9}, duck=-6)
    for i, t in enumerate(m.evs("count")): fo(m, "bell", "r02_service", t, -2 + i, 0, [BR, BR, BR * 1.26][i % 3], cut=(0, .8), fade=(.001, .4), at_peak=True); fo(m, "prop", "r02_tick", t, -4, 0, .9, at_peak=True)
    for q in range(1, near(m, g0) * 2):                     # 考える間：時計
        t = b(q / 2)
        if np.abs(np.array(m.evs("count")) - t).min() > .1: fo(m, "prop", ["r02_tick", "r02_tock"][q % 2], t, -8, .1, [1, .94][q % 2])
    a, z = m.ev("cards_up"); fo(m, "prop", "p02_card2", a, 0, -.45, 1, at_peak=True); fo(m, "prop", "p02_card5", z, -1, .45, 1.07, at_peak=True); run(m, "prop", "whoosh_quick", a, z, -7)
    for ev, sit, w in (("go1", "sit1", R1), ("go2", "sit2", R2)):
        for i, t in enumerate(m.evs(ev)): fo(m, "prop", "step_sneaker", t, -17 + (i % 2), seat(w[i], i) * .4, 1.3 + .07 * (i % 4), cut=[(.04, .22), (.95, 1.12), (2.34, 2.5), (3.46, 3.62)][i % 4], fade=(.003, .05), at_peak=True)
        for i, t in enumerate(m.evs(sit)): fo(m, "prop", ("r02_block2", "a05_box1", "r02_wood4", "r02_block3", "a05_box2", "r02_wood3")[i % 6], t, -3 + i * .25, seat(w[i], i), 1 + .04 * ((i * 5) % 5 - 2), at_peak=True)
    t = m.ev("clear"); run(m, "prop", "whoosh_mid", t, t + .3, -6, 0, 1.2); [fo(m, "prop", f"p02_card{j + 3}", t + j * m.beat / 4, -4 - j, (-.3, .3)[j % 2], 1.1 + .06 * j, at_peak=True) for j in range(2)]
    fo(m, "crowd", "r02_applause", cut, 0, 0, 1, cut=(.1, min(5.5, .1 + m.D - cut)), fade=(.05, .3)); fo(m, "prop", "bassdrum", cut, 0, 0, 1.3, cut=(0, .6), at_peak=True); m.hits.append((cut, "fanfare")); fo(m, "prop", "r02_chaching", m.ev("headline"), 1, .1, 1, cut=(.04, 1.2), fade=(.004, .5), at_peak=True)
    [fo(m, "prop", f"r02_wood{i % 6 + 1}", t, -12, -.6 + i * .09, 1.3 + .03 * i, cut=(0, .1)) for i, t in enumerate(row)]
    close(m); m.master = dict(voice_space=("studio", -21), target=-14)


def B(m):
    """やさしい先生：ニ長調。ナイロンギターの分散和音に、鉄琴のわらべ歌のような節。手拍子は教室の生徒。駒を置くたび木の音がひとつ"""
    b, sw = m.b, lambda p: m.b(swing(p, .55)); K0, K1, N = plan(m); cut = b(K0[3]); W = [(cut - m.beat * .5, cut)]; end = last_hit(m, b(N - 1)); g0 = m.ev("cards_up")[0]
    C = {"D": (38, [57, 62, 66, 69]), "Bm": (35, [57, 62, 66, 69]), "G": (43, [59, 62, 67, 69]), "A": (33, [57, 61, 64, 71]), "Em": (40, [59, 62, 67, 71]), "F#m": (42, [57, 61, 64, 69]), "Gm": (43, [58, 62, 67, 70])}
    HAR = [["G", "A"], ["D", "Bm", "G", "A"], ["Em", "F#m", "G", "A"], ["D", "G", "A"]]
    MEL = [[[(0, "B5", .5), (.5, "A5", .5), (1, "D5", .9), (2, "B5", .5), (2.5, "A5", .5), (3, "E5", .9)], [(0, "C#5", .5), (.5, "E5", .5), (1, "A5", 1)]],
           [[(0, "F#5", .5), (.5, "F#5", .5), (1, "A5", .5), (1.5, "F#5", .5), (2, "D5", 1), (3, "E5", .5), (3.5, "F#5", .5)], [(0, "D5", .5), (.5, "E5", .5), (1, "F#5", .5), (1.5, "A5", 1), (3, "B5", .9)], [(0, "B5", .5), (.5, "A5", .5), (1, "G5", .5), (1.5, "B5", .5), (2, "A5", 1.5)], [(0, "E5", .5), (.5, "F#5", .5), (1, "G5", .5), (1.5, "E5", .5), (2, "C#5", 1.5)]],
           [[(0, "G5", .5), (.5, "F#5", .5), (1, "E5", 1), (2, "B5", 1), (3, "A5", .5), (3.5, "G5", .5)], [(0, "A5", .5), (.5, "E5", .5), (1, "F#5", 1), (2, "C#6", 1), (3, "B5", .9)], [(0, "D6", .5), (.5, "B5", .5), (1, "G5", 1), (2, "B5", 1)], [(0, "C#6", .5), (.5, "A5", .5), (1, "E5", 1), (2, "G5", 1)]],
           [[(0, "F#5", .5), (.5, "A5", .5), (1, "D6", 1), (2, "B5", .5), (2.5, "A5", .5), (3, "F#5", .9)], [(0, "B5", .5), (.5, "G5", .5), (1, "A5", .5), (1.5, "F#5", .4)], [(0, "E5", .4), (.5, "C#5", .4)]]]
    bs, gt, gl, pz, cp = [], [], [], [], []
    CH = []
    for s, (k0, k1) in enumerate(zip(K0, K1)):
        cs = cells(k0, k1)
        for i, (k, n) in enumerate(cs):
            hi = pick(i, len(cs), len(HAR[s])); root, up = C[HAR[s][hi]]; CH.append((b(k), up)); g = lambda q: sw(k + q); last = k + n == k1
            pat = [(0, root + 12 * (root < 40), 88), (.5, up[1], 58), (1, up[2], 70), (1.5, up[3], 60), (2, root + 7 + 12 * (root < 40), 78), (2.5, up[1], 56), (3, up[2], 72), (3.5, up[3], 62)]
            if s in (2, 3): pat += [(.75, up[2], 40), (1.75, up[0], 38), (2.75, up[2], 42), (3.75, up[0], 40)]
            gt += [(g(q), p, min(1.4, n - q + .05) * m.beat, v) for q, p, v in pat if q < n]                       # 次の和音へ響きを残さない
            if s: gt += [(g(q) + j * .008, u, .16, 60 - 4 * j) for q in (1, 3) if q < n for j, u in enumerate(up[1:])]
            bs += [(g(q), root + d, l * m.beat, v) for q, d, l, v in (((0, 0, 1.6, 96), (2, 7 if root < 40 else -5, 1.0, 84), (3.5, 0, .4, 66)) if s else ((0, 0, .8, 80), (2, 0, .8, 70))) if q < n]
            gl += sing([(g(q), midi(p) + 12, min(d, n - q) * m.beat, 84 - 8 * (q % 1 > 0)) for q, p, d in MEL[s][hi] if q < n - .1])
            if s in (1, 3): cp += [g(q) for q in (1, 3) if q < n] + ([g(3.5)] if n == 4 and i % 2 else [])
            if s == 2: cp += [g(q) for q in (1.5, 3) if q < n]; pz += [(g(q), up[j % 4] + 12, .2, 74) for j, q in enumerate((.5, 1.5, 2.5, 3.5)) if q < n]
            if s == 1: pz += [(g(q), u, .2, 60) for q in (.5, 2.5) if q < n for u in up[1:3]]
    G = lambda x: gate([y for y in x if y[0] < end - .02], W); mel2 = G(gl)
    st = [(t, p, min([.3] + [q - t for q, _ in CH if q > t + .05]), 48 + 3 * i) for i, (t, p) in enumerate(zip(m.evs("sit1"), climb(CH, m.evs("sit1"), 57)))]
    m.bus("gtr", "music", level=-19.5, fx=[pb.HighpassFilter(95), pb.PeakFilter(220, -2, 1), pb.HighShelfFilter(6000, 1.5)], send={"room": -9, "hall": -20}, pan=-.22, duck=-6); m.play("gtr", PRG["nylon"], stop(G(gt), end) + [(cut + j * .012, u, 1.4, 92 - 3 * j) for j, u in enumerate((50, 57, 62, 66, 69, 74))] + [(end + j * .016, u, .55, 88 - 3 * j) for j, u in enumerate((38 + 12, 57, 62, 66, 69))], human=.008)
    m.bus("glock", "music", level=-25.5, fx=[pb.HighpassFilter(500), pb.LowpassFilter(9000)], send={"room": -9, "hall": -13}, pan=.2, duck=-5); m.play("glock", PRG["glock"], mel2 + [(cut, 90, .8, 92), (end, 86, .5, 90), (end, 90, .5, 84)], human=.007)
    m.bus("rec", "music", level=-23, fx=[pb.HighpassFilter(250), pb.LowpassFilter(6000)], send={"room": -9, "hall": -14}, pan=.05, duck=-6); m.play("rec", PRG["clarinet"], [(t, p - 24 + 12 * (p - 24 < 60), d * .92, v * .8) for t, p, d, v in mel2 if t >= b(K0[1]) - .02] + [(end, 74, .4, 70)], human=.012, cc=[(0, 11, 96)])
    m.bus("tuned", "music", level=-26, fx=[pb.HighpassFilter(200)], send={"room": -8}, duck=-4); m.play("tuned", PRG["marimba"], st, human=.004); s2 = m.evs("sit2")
    for w in (0, 1): m.put("tuned", pan(sampled(PRG[("marimba", "kalimba")[w]], [(t, tone(CH, t, ([62, 66, 69, 74, 78, 81], [64, 67, 71, 76, 79, 83])[w][(i // 2) % 6]), .3, 60 + 2 * i) for i, t in enumerate(s2) if R2[i] == w], seed=6 + w), (-.6, .6)[w]), 0)
    m.put("tuned", sampled(PRG["marimba"], [(t, [62, 66, 69, 74, 78, 81, 86][i // 2 % 7], .2, 54 + 3 * i) for i, t in enumerate(m.evs("row"))]), 0)
    m.bus("pizz", "music", level=-26, fx=[pb.HighpassFilter(200)], send={"room": -9, "hall": -16}, pan=.4, duck=-6); m.play("pizz", PRG["pizz"], G(pz) + [(cut, u, .3, 90) for u in (62, 69, 74)] + [(end, u, .2, 88) for u in (62, 66, 74)])
    m.bus("bass", "music", level=-21, fx=[pb.HighpassFilter(38), pb.PeakFilter(800, 2, 1), pb.LowpassFilter(3500), pb.Compressor(-22, 2.5, 10, 140)], send={"room": -17}, duck=-2.5); m.play("bass", PRG["upright"], G(bs) + [(cut, 38, 1.2, 108), (end, 38, .5, 100)], human=.006)
    m.bus("hand", "music", level=-26, fx=["lowcut300", pb.LowpassFilter(9000)], send={"room": -7}, duck=-3); cp = [t for t in cp if gate_d([(t, 0)], W) and t < end - .02] + [end]
    for i, t in enumerate(cp):                               # 三人ぶんの手拍子を、少しずつずらす
        for j, (n, p, r) in enumerate((("a05_clap1", -.5, 1.0), ("a05_clap2", .45, .92), ("a05_clap1", .15, 1.16))): fo(m, "hand", n, t + [0, .009, .016][j] + .004 * ((i * 3 + j) % 3), -j * 1.5 + (i % 2), p, r * (1 + .02 * ((i + j) % 3 - 1)), at_peak=True)
    m.kit("hand", [(b(q / 2), KIT["shaker"], [30, 52][q % 2]) for q in range(K0[1] * 2, (N - 1) * 2) if gate_d([(b(q / 2), 0)], W)], 0, gain=-5)
    # ---- 積み木・紙の札・木の駒
    m.bus("wood", "sfx", level=-21.5, fx=[pb.HighpassFilter(110), pb.LowShelfFilter(300, 1.5), pb.Compressor(-20, 2, 4, 90)], send={"room": -9}, duck=-1.5); m.bus("card", "sfx", level=-25, fx=["lowcut"], send={"room": -11}, duck=-2)
    for i, t in enumerate(m.evs("count")): fo(m, "wood", ["r02_block2", "r02_block3", "r02_block2"][i % 3], t, 1 + i, -.2 + .2 * i, [.8, .9, 1.06][i % 3], at_peak=True)
    a, z = m.ev("cards_up"); fo(m, "card", "p02_card1", a, 1, -.4, .92, at_peak=True); fo(m, "card", "p02_card6", z, 0, .4, .95, at_peak=True); fo(m, "card", "pencil_mid2", a, -8, 0, 1, dur=z - a)
    for ev, sit, w in (("go1", "sit1", R1), ("go2", "sit2", R2)):
        for i, t in enumerate(m.evs(ev)): fo(m, "card", ["pencil_short3", "pencil_short5", "pencil_short4"][i % 3], t, -10, seat(w[i], i) * .3, .8 + .05 * (i % 4), cut=(.02, .18), fade=(.01, .08), at_peak=True)
        for i, t in enumerate(m.evs(sit)): fo(m, "wood", (["r02_wood6", "r02_block2", "r02_wood3", "r02_block3", "r02_wood2"] if w[i] else ["r02_block3", "r02_wood5", "r02_block2", "r02_wood4"])[i % (5 if w[i] else 4)], t, -3 + i * .2, seat(w[i], i), (1.0 if w[i] else .84) * (1 + .03 * ((i * 5) % 5 - 2)), at_peak=True)
    t = m.ev("clear"); fo(m, "wood", "r02_toys", t, -4, .2, 1.1, cut=(1.05, 1.5), fade=(.004, .15), at_peak=True); fo(m, "card", "p02_pagerub", t, -5, -.2, 1, cut=(.25, .7))
    fo(m, "wood", "a05_tap", cut, 1, 0, .8, at_peak=True); m.hits.append((cut, "chord")); fo(m, "card", "p02_card3", m.ev("headline"), 1, 0, 1, at_peak=True)
    for i, t in enumerate(m.evs("row")): fo(m, "wood", f"r02_wood{i % 6 + 1}", t, -12 + .3 * i, -.65 + i * .1, 1.15 + .02 * i, cut=(0, .12))
    fo(m, "wood", "r02_block2", end, -1, .1, .95, at_peak=True)
    close(m); m.master = dict(voice_space=("room", -20), target=-15)


GL = {52: "r02_glassE4", 58: "r02_glassBb4", 59: "r02_glassB4", 63: "r02_glassEb5", 69: "r02_glassA5", 72: "r02_glassC6", 77: "r02_glassF6"}


def glass(m, bus, t, p, g=0, x=0, cut=.9):
    """録音したワイングラスを、欲しい音の高さにして鳴らす（いちばん近いグラスを選ぶ）"""
    q = min(GL, key=lambda k: abs(k + 12 - p)); fo(m, bus, GL[q], t, g, x, 2 ** ((p - q - 12) / 12), cut=(0, cut), fade=(.001, .4))


def C(m):
    """実験室の観察者：ロ短調。スイッチとグラスで組んだ十六分の刻み、ローズの和音、低いベース。被験者が席に着くとグラスが一つ鳴る"""
    b = m.b; K0, K1, N = plan(m); cut = b(K0[3]); W = [(cut - m.beat, cut)]; end = last_hit(m, b(N - 1)); g0 = m.ev("cards_up")[0]
    C_ = {"Bm": (35, [62, 66, 69, 71]), "G": (31, [62, 66, 69, 71]), "Em": (40, [62, 67, 71, 74]), "A": (33, [61, 64, 69, 71]), "F#": (30, [61, 64, 71, 73]), "D": (38, [61, 64, 66, 69])}
    HAR = [["Bm", "G"], ["Bm", "G", "Em", "A"], ["G", "A", "D", "F#"], ["Bm", "Em", "F#"]]
    MEL = [[[(0, "F#5", 1.4), (1.5, "E5", .5), (2, "C#5", 1.5)], [(0, "D5", 2)]], [[(.5, "B4", .5), (1, "D5", .5), (1.5, "F#5", 1.2), (3, "E5", .9)], [(.5, "D5", .5), (1, "F#5", .5), (1.5, "A5", 1.2), (3, "F#5", .9)], [(0, "G5", 1.4), (1.5, "F#5", .5), (2, "D5", 1.5)], [(0, "E5", 1.4), (1.5, "C#5", .5), (2, "A4", 1.5)]],
           [[(0, "D5", .5), (.75, "F#5", .5), (1.5, "B5", 1), (3, "A5", .9)], [(0, "E5", .5), (.75, "A5", .5), (1.5, "C#6", 1), (3, "B5", .9)], [(0, "A5", 1.4), (1.5, "F#5", .5), (2, "D5", 1.5)], [(0, "C#5", 1), (1.5, "E5", .5), (2, "B4", 1.5)]], [[(0, "F#5", 1), (1.5, "D5", .5), (2, "C#5", .9), (3, "D5", .9)], [(0, "B4", 1.8)], [(0, "C#5", .9)]]]
    bs, rh, ar, ld, kd = [], [], [], [], []
    CH = []
    for s, (k0, k1) in enumerate(zip(K0, K1)):
        cs = cells(k0, k1)
        for i, (k, n) in enumerate(cs):
            hi = pick(i, len(cs), len(HAR[s])); root, up = C_[HAR[s][hi]]; CH.append((b(k), up)); g = lambda q: b(k + q)
            bs += [(g(q), root + d, l * m.beat, v) for q, d, l, v in (((0, 0, 1.1, 110), (1.5, 0, .4, 88), (2.5, 7, .4, 92), (3, 12, .3, 74), (3.5, 10, .4, 86)) if s else ((0, 0, 1.6, 84), (2, 0, 1.4, 76))) if q < n]
            rh += [(g(q) + j * .007, u, min(l, n - q) * m.beat, v - 4 * j) for q, l, v in ((0, 1.9, 82), (2.5, 1.2, 66)) if q < n for j, u in enumerate(up)]
            for q in range(n * 4):
                if s == 0 and q % 2: continue
                ar.append((g(q / 4), up[[0, 2, 1, 3, 2, 0, 3, 1][q % 8]], .1, [92, 50, 70, 58][q % 4] - 14 * (s == 0)))
            ld += sing([(g(q), midi(p), min(d, n - q) * m.beat, 86 - 8 * (q % 1 > 0)) for q, p, d in MEL[s][hi] if q < n - .1])
            if s: kd += [(g(q), 0, v) for q, v in ((0, 112), (1.5, 72), (2, 96), (3.25, 62)) if q < n] + [(g(q), 1, 92) for q in (1, 3) if q < n]
    G = lambda x: stop(gate([y for y in x if y[0] < end - .02], W), end); Gd = lambda x: gate_d([y for y in x if y[0] < end - .02], W)
    m.bus("bass", "music", level=-20.5, fx=[pb.HighpassFilter(34), pb.Distortion(5), pb.LowpassFilter(1500), pb.Compressor(-20, 2.5, 8, 120)], duck=-2.5)
    b2 = G(bs) + [(cut, 35, 1.2, 118), (end, 35, .5, 100)]; m.play("bass", PRG["fretless"], b2, human=.003); [m.put("bass", stereo(SY.sub_bass(hz(p + 12 * (p < 33)), d + .03, v / 127)), t, -10) for t, p, d, v in b2]
    m.bus("rhodes", "music", level=-22, fx=[pb.HighpassFilter(180), pb.PeakFilter(420, -5, .7), pb.PeakFilter(2200, 3, .8), pb.Chorus(.8, .25, 9, 0, .45), pb.LowpassFilter(6500)], send={"studio": -9, "plate": -14}, duck=-6); m.play("rhodes", PRG["rhodes"], G(rh) + [(cut + j * .01, u, min([1.8] + [q - cut - .05 for q, _ in CH if q > cut + .1] + [end - cut - .05]), 98) for j, u in enumerate((54, 57, 62, 66, 71))] + [(end + j * .01, u, .6, 82) for j, u in enumerate((54, 62, 66, 73))], human=.006)
    m.bus("arp", "music", level=-25.5, fx=[pb.HighpassFilter(250), pb.LowpassFilter(5000), pb.Chorus(1.4, .3, 7, 0, .5), pb.Delay(m.beat * .75, .3, .2)], send={"plate": -13}, duck=-7)
    for i, (t, p, d, v) in enumerate(G(ar)): y = np.array(SY.pluck(hz(p), .16, v / 127, 1500 + 700 * np.sin(i * .21)), float); y[-1920:] = (y[-1920:].T * np.linspace(1, 0, 1920)).T; m.put("arp", stereo(y), t, 0, np.sin(i * .8) * .45)
    m.bus("lead", "music", level=-20, fx=[pb.HighpassFilter(300), pb.PeakFilter(2200, 2.5, .7), pb.LowpassFilter(9000)], send={"plate": -8, "studio": -14}, pan=.15, duck=-5); m.play("lead", PRG["vibes"], G(ld), human=.006); m.play("lead", PRG["warm"], [(t, p, d, v * .7) for t, p, d, v in G(ld)], gain=-4); m.play("lead", PRG["celesta"], [(t, p + 12, d, v * .7) for t, p, d, v in G(ld)], gain=-7)          # 一段上にガラス質の芯を足し、小さなスピーカーでも節が聞こえるように
    m.bus("pad", "music", level=-28, fx=[pb.HighpassFilter(240), pb.LowpassFilter(2600), pb.Chorus(.5, .3, 9, 0, .5)], send={"plate": -9}, width=1.3, duck=-5); m.play("pad", PRG["halo"], G([(b(k), u, n * m.beat, 60) for s, (k0, k1) in enumerate(zip(K0, K1)) for i, (k, n) in enumerate(cells(k0, k1)) for u in C_[HAR[s][pick(i, len(cells(k0, k1)), len(HAR[s]))]][1][:3]]) + [(end, u, m.D - end, 60) for u in (59, 62, 66)], human=.01)
    m.bus("beat", "music", level=-24, fx=[pb.HighpassFilter(38), "glue"], send={"room": -14, "plate": -22}, duck=-3)
    for i, (t, q, v) in enumerate(Gd(kd) + [(cut, 0, 124), (end, 0, 100)]):
        if q == 0: y = np.array(SY.kick(v / 127, 48), float); z = int(.08 * SR); y[-z:] = (y[-z:].T * np.linspace(1, 0, z) ** 2).T; m.put("beat", y, t, -2)          # 合成のキックは尾が急に切れるので閉じる
        else: m.kit("beat", [(t, KIT["stick"], v)], 25, gain=3, human=0, seed=i); fo(m, "beat", f"p02_snap{i % 3 + 1}", t, -8, .2, .92, at_peak=True)
    # ---- 計測器・スイッチ・ガラス・磁石
    m.bus("tick", "sfx", level=-29, fx=["lowcut300", pb.LowpassFilter(11000)], send={"booth": -12, "plate": -20}, duck=-3); tk = ["r02_ratch1", "clock1", "r02_ratch2", "r02_toggle1", "clock2", "r02_ratch3"]
    for q in range(0, (N - 1) * 4):
        t = b(q / 4)
        if (q % 4 != 0 if q >= K0[1] * 4 else q % 4 == 2) and gate_d([(t, 0)], W) and (q * 7) % 5 != 0: fo(m, "tick", tk[(q * 5) % 6], t, [0, -7, -2, -5][q % 4], [.0, -.5, .4, .55][q % 4], 1.1 + .06 * (q % 3), cut=(.01, .1), fade=(.001, .04), at_peak=True)
    m.bus("glass", "sfx", level=-26, fx=[pb.HighpassFilter(250), pb.LowpassFilter(6500)], send={"plate": -8, "hall": -16}, duck=-2.5); m.bus("lab", "sfx", level=-22.5, fx=["lowcut", pb.HighShelfFilter(8000, -1.5), pb.Compressor(-20, 2.5, 3, 80)], send={"studio": -12, "plate": -20}, duck=-1.5)
    for i, t in enumerate(m.evs("count")): glass(m, "glass", t, [78, 71, 66][i % 3], 0, -.25 + .25 * i, 1.4); fo(m, "lab", ["r02_toggle1", "r02_toggle2"][i % 2], t, -3, 0, .95, at_peak=True)
    a, z = m.ev("cards_up"); fo(m, "lab", "r02_snapon2", a, -2, -.4, 1.05, at_peak=True); fo(m, "lab", "r02_snapon1", z, -2, .4, 1, at_peak=True); run(m, "lab", "whoosh_low", a, z, -8)
    up1, dn = [62, 64, 66, 69, 71, 73, 74, 76, 78, 81, 83, 85], ([59, 62, 66, 69, 74, 78], [64, 67, 69, 71, 76, 79])
    for ev, sit, w in (("go1", "sit1", R1), ("go2", "sit2", R2)):
        for i, t in enumerate(m.evs(ev)): fo(m, "tick", ["r02_ratch2", "r02_ratch1", "r02_ratch3"][i % 3], t, 2, seat(w[i], i) * .3, .85 + .05 * (i % 3), at_peak=True)
        for i, t in enumerate(m.evs(sit)): glass(m, "glass", t, tone(CH, t, up1[i % 12] if sit == "sit1" else dn[w[i]][(i // 2) % 6]), -5 + .3 * i, seat(w[i], i), .7); fo(m, "lab", ["r02_snapon1", "r02_toggle2", "r02_snapon3", "r02_snapon2", "r02_toggle1"][i % 5], t, -7, seat(w[i], i), 1.05 + .05 * (i % 3), cut=(0, .22), at_peak=True)
    t = m.ev("clear"); fo(m, "lab", "r02_snapon3", t, -2, 0, .9, at_peak=True); run(m, "lab", "whoosh_air", t - .05, t + .35, -9)
    up = cut - W[0][0]                                  # 発表の前：グラスの響きを逆回しにして、磁石が付く瞬間へ吸い込む
    for p, x in ((66, -.4), (73, .4)): q = min(GL, key=lambda k: abs(k + 12 - p)); r = 2 ** ((p - q - 12) / 12); fo(m, "glass", GL[q], W[0][0], -4, x, r, cut=(0, up * r), rev=True, fade=(.06, .006))
    fo(m, "lab", "r02_snapon1", cut, 1, 0, .85, at_peak=True); fo(m, "lab", "r02_magnet1", cut, 0, 0, .75, at_peak=True); fo(m, "lab", "bassdrum", cut, 0, 0, .95, cut=(0, .9), at_peak=True); [glass(m, "glass", cut + j * .014, p, 0, (-.5, 0, .5)[j], 1.5) for j, p in enumerate((66, 74, 81))]
    glass(m, "glass", m.ev("headline"), 90, 0, .2, 1.4); [glass(m, "glass", t, [62, 66, 69, 71, 74, 78, 81, 83, 86, 90][i * 10 // 14], -11 + .3 * i, -.6 + i * .09, .4) for i, t in enumerate(m.evs("row"))]
    glass(m, "glass", end, 78, -1, 0, 1.0); fo(m, "lab", "r02_toggle2", end, -2, 0, .9, at_peak=True)
    close(m); m.master = dict(voice_space=("booth", -20), target=-15)
