"""P02 紙面が動く心理学。紙・糊・マーカー・シャッター・皿の蓋、という「編集室の机」の音で動きを当てる。
A 報道番組＝半分の速さのクール・ジャズ。ウッドベースとブラシ、エレピ、ビブラフォンの三つの音、遠いクラビネット（金管なし）
B 種明かし＝指パッチン、忍び足のウッドベース、ビブラフォン、革靴。近くて暗い部屋。最後は低音の上に一音だけ
C ノリのいい解説＝ヒップホップ、ローズ、太いベース、オクターブ奏法のギター。判子のような低い一打
2026-12-25 の聴き取りで「乾いた擦れ音が砂利・歪みに聞こえる」と分かり、擦る音・細かなクリックを全廃した。紙は場面替えの 2 回だけ（soft）"""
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


def finale(m, lo=0):
    """最後の和音の時刻。語りが先に終わっていれば半拍早く食って入り、余韻を長く残す。まだ語りの中なら last_hit に任せる"""
    N = near(m, m.D); z = max(p["t1"] for p in m.spec["phrases"]) + .04; t = m.b(N - 1.5); return t if t >= max(z, lo) else last_hit(m, max(m.b(N - 1), lo))


def soft(m, bus, name, a, z, g=0, p=0, lp=3600, hp=200, cut=None, rate=1.0, top=.42, seed=0):
    """紙・布・消しゴムの動きを「短くやわらかい、ひと息」にする（2026-12-25 の聴き取りで、乾いた擦れ音は砂利・歪みに聞こえた）。
    録音を 6 枚ずらして重ねて細かいパチパチをならし、高域を丸め、山なりにふくらんで消える音量にする。top＝山の位置（0〜1）"""
    x = load_foley(name).mean(1); x = x[int(cut[0] * SR):int(cut[1] * SR)] if cut else x; x = signal.resample(x, max(64, int(len(x) / rate))); n = max(480, int((z - a) * SR)); R = np.random.default_rng(seed + 11); X = np.tile(x, n // len(x) + 2)
    e = np.sqrt(np.convolve(x ** 2, np.ones(960) / 960, "same")); X = X / (np.tile(e, n // len(x) + 2) + e.max() * .15); y = np.stack([sum(np.roll(X, int(R.integers(len(x))))[:n] for _ in range(6)) for _ in "LR"], 1); y = y.mean(1, keepdims=True) * .8 + y * .35
    y = signal.sosfilt(signal.butter(2, [hp, lp], "bandpass", fs=SR, output="sos"), signal.sosfilt(signal.butter(2, lp, fs=SR, output="sos"), y, axis=0), axis=0); u = np.linspace(0, 1, n) ** (np.log(.5) / np.log(top)); y *= (np.sin(np.pi * u) ** 1.6)[:, None]
    w = int(.05 * SR); y *= db(-18) / np.sqrt(np.convolve((y ** 2).mean(1), np.ones(w) / w, "same").max() + 1e-12); m.put(bus, y, a, g, p, hit=name)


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
    for n in m.B: m.ride(n, [(0, 0), (m.D - .3, 0), (m.D - .02, -13)])
    guard(m)


def plan(m):
    c = [near(m, t) for t in m.spec["cuts"]]; N = near(m, m.D); return [0] + c, c + [N], N


def A(m):
    """報道番組の切れ味：ニ短調、半分の速さに感じる乾いたクール・ジャズ。ウッドベースとブラシ、エレピの和音。ビブラフォンが「タ・タ・ターン」と三つの音だけで問いかけ、クラビネットは遠くで短く返す。金管は使わない（MIDI 臭さの元だった）"""
    b, sw = m.b, lambda p: m.b(swing(p, .57, .25)); K0, K1, N = plan(m); J, L, S = m.ev("jump"), m.ev("land"), m.ev("slam"); W = [(J, L), (S - m.beat * .5, S)]; R = np.random.default_rng(3); nq = m.ev("neq")
    C = {"Dm": (38, [60, 64, 65, 69]), "G": (43, [59, 64, 65, 69]), "Gm": (31, [58, 62, 65, 69]), "C": (36, [58, 62, 64, 69]), "F": (41, [57, 60, 64, 67]), "Bb": (34, [57, 60, 62, 65]), "A": (33, [55, 58, 61, 65]), "E": (40, [56, 58, 62, 65])}
    HAR = [["Dm", "G"], ["Gm", "C", "F"], ["Bb", "E", "Dm", "A"], ["Dm", "Bb", "A"]]
    # 節は 1 つだけ：八分休んで、二つ駆け上がり、長い音で止まる。語りの隙間に置く
    TA = {"Dm": ("A4", "C5", "E5"), "G": ("A4", "B4", "F5"), "Gm": ("A4", "Bb4", "D5"), "C": ("G4", "Bb4", "E5"), "F": ("A4", "C5", "G5"), "Bb": ("A4", "C5", "F5"), "E": ("G#4", "Bb4", "D5"), "A": ("G4", "Bb4", "C#5")}
    bs, ep, cl, vb, br, kk, rd, CH = [], [], [], [], [], [], [], []
    for s, (k0, k1) in enumerate(zip(K0, K1)):
        cs = cells(k0, k1)
        for i, (k, n) in enumerate(cs):
            h = HAR[s][pick(i, len(cs), len(HAR[s]))]; root, up = C[h]; CH.append((b(k), up)); last = k + n == k1; g = lambda q: sw(k + q); thin = s == 3; lo = root + 12 * (root < 33)
            bs += [(g(q), lo + d, l * m.beat, v) for q, d, l, v in ([(0, 0, 1.2, 104), (1.5, 12, .2, 62), (1.75, 10, .22, 70), (2.5, 7, .75, 92), (3.5, 5 if i % 2 else 3, .4, 74)] if not thin else [(0, 0, 1.9, 92), (2, 7, .9, 78), (3, 3, .8, 70)]) if q < n - (.55 if last and s < 3 else 0)]
            if last and s < 3 and n > 1: nx = C[HAR[s + 1][0]][0]; nx += 12 * (nx < 33); bs += [(g(n - .5), nx + 2, .24 * m.beat, 78), (g(n - .25), nx + 1, .22 * m.beat, 84)]          # 半音で次の場面の低音へ下りる
            ep += [(g(q) + .009 * j + R.uniform(0, .004), u, min(l, n - q) * m.beat, v - 4 * j) for q, l, v in (((0, 1.4, 74), (2.75, .5, 58)) if not thin else ((0, 3.6, 66),)) if q < n for j, u in enumerate(up)]
            if s in (1, 2) and not (last and s == 2): cl += [(g(q) + .003 * j, u, .07, v) for q, v in ((.75, 60), (3.25, 70)) if q < n - .5 for j, u in enumerate(up[1:3])]
            if s < 3: vb += [(g(q), midi(p), min(d, n - q) * m.beat, v) for q, p, d, v in zip((.5, 1, 1.5), TA[h], (.42, .42, 2.2), (72, 80, 94)) if q < n - .1]
            for q in range(n):                              # ブラシ：2 拍目裏ではなく「半分の速さ」の 3 拍目を叩く
                br += [(g(q), KIT["snare"], 84 if not thin else 52)] if q == 2 else [(g(q), KIT["brush"], int(R.integers(24, 34)))] if q else []
                if not thin: br += [(g(q + .75), KIT["brush"], int(R.integers(18, 28)))]
                rd += [(g(q), KIT["ride"], [44, 32, 40, 34][q % 4])] + ([(g(q + .75), KIT["ride"], 24)] if q % 2 else []) if s in (1, 2) else [(g(q), KIT["pedal"], 46)] if q % 2 else []
            kk += [(g(q), KIT["kick"], v) for q, v in (((0, 88), (1.75, 58), (2.75, 66)) if not thin else ((0, 74),)) if q < n]
            if last and s < 3 and n > 1: br += [(g(n - .5), KIT["snare"], 54), (g(n - .25), KIT["ltom"], 66)]
    end = finale(m, nq + .16); cutS = lambda x: gate([y for y in x if y[0] < S - .02], W); cutD = lambda x: gate_d([y for y in x if y[0] < S - .02], W)
    J9 = climb(CH, m.evs("ring_join"), 57, vb); hold = lambda x: gate([y for y in x if y[0] < S - .02], W[1:]); vb2 = cutS(vb); ep2 = hold(ep) + [(t, p, .3, 52 + 2 * i) for i, (t, p) in enumerate(zip(m.evs("ring_join"), J9))]                 # 一人増えるたび、エレピが一段上がる
    rest = [k + q for k in range(int(np.ceil((nq + .14) / m.beat)), N) for q in (0, .5) if b(k + q) < end - .1]
    sd = nq - S - .04; vb2 += [(L, 62, .5, 78), (L, 69, .6, 82), (end, 69, 1.4, 84)]
    ep2 += [(L + .008 * j, u, .5, 78) for j, u in enumerate((57, 60, 64))] + [(S + .008 * j, u, sd, 88 - 4 * j) for j, u in enumerate((46, 53, 57, 62))] + [(nq, u, .12, 74) for u in (56, 62)] + [(end + .02 * j, u, 1.4, 78 - 4 * j) for j, u in enumerate((50, 57, 60, 64, 65))]
    bs2 = cutS(bs) + [(L, 38, .6, 108), (S, 34, sd, 112), (nq, 33, .14, 86), (end, 38, 1.2, 100)] + [(b(k), 33 + 12 * (j % 2), .3 * m.beat, 64) for j, k in enumerate(rest)]
    m.bus("bass", "music", level=-19, fx=[pb.HighpassFilter(38), pb.PeakFilter(240, -2, .9), pb.PeakFilter(900, 3, .9), pb.LowpassFilter(4200), pb.Compressor(-22, 2.6, 12, 140)], send={"room": -17}, duck=-2.5); m.play("bass", PRG["upright"], bs2, human=.007)
    m.bus("ep", "music", level=-22, fx=[pb.HighpassFilter(150), pb.PeakFilter(420, -3, .9), pb.HighShelfFilter(3000, 2), pb.LowpassFilter(7000), pb.Chorus(.7, .12, 8, 0, .25)], send={"room": -10, "plate": -14}, pan=-.28, duck=-6); m.play("ep", PRG["rhodes"], ep2, human=.008)
    m.bus("vibes", "music", level=-20, fx=[pb.HighpassFilter(200), pb.HighShelfFilter(2500, 2), pb.LowpassFilter(9000)], send={"studio": -9, "plate": -10.5}, pan=.22, duck=-5); m.play("vibes", PRG["vibes"], vb2, human=.009)
    m.bus("clav", "music", level=-32, fx=[pb.HighpassFilter(260), pb.LowpassFilter(3200)], send={"room": -8}, pan=.5, duck=-6); m.play("clav", PRG["clav"], cutS(cl), human=.006)
    m.bus("kick", "music", level=-26, fx=[pb.HighpassFilter(42), pb.LowpassFilter(2600)], send={"room": -16}, duck=-1.5); m.kit("kick", cutD(kk) + [(L, KIT["kick"], 100), (S, KIT["kick"], 108), (end, KIT["kick"], 80)], 32, human=.005)
    m.bus("brush", "music", level=-26.5, fx=["lowcut", pb.LowpassFilter(8500)], send={"room": -10}, pan=.08, duck=-3); m.kit("brush", cutD(br) + [(L, KIT["snare"], 82), (S, KIT["snare"], 78), (end, KIT["brush"], 46)], 40, human=.008)
    m.bus("ride", "music", level=-32, fx=["lowcut300", pb.LowpassFilter(9000)], send={"room": -12}, pan=.3, duck=-3); m.kit("ride", cutD(rd), 32, human=.007)
    # ---- 効果音は 6 つだけ：靴音、着地、紙が 1 枚めくれる（場面替え 2 回）、輪に加わる木の音、皿、決めの一打
    m.bus("body", "sfx", gain=-4, fx=[pb.HighpassFilter(60), pb.LowpassFilter(3500)], send={"room": -11}, duck=-2); m.bus("page", "sfx", gain=-9, fx=[pb.LowpassFilter(5000)], send={"room": -9}, duck=-2.5); m.bus("dish", "sfx", gain=-12, fx=[pb.HighpassFilter(200), pb.LowpassFilter(3200)], send={"studio": -8}, duck=-2.5)
    for i, t in enumerate(m.evs("step")): fo(m, "body", f"p02_shoe{i % 4 + 1}", t, -1 + (i % 2), .5 - i * .2, 1, at_peak=True)
    fo(m, "body", "p02_thump", L, 3, .25, .95, cut=(.145, .5), at_peak=True)
    a, z = m.ev("tear"); soft(m, "page", "p01_page2", a, z, 0, -.2, 4200, seed=1); fo(m, "body", "r02_wood5", m.ev("card_flip"), -6, -.4, .72, at_peak=True)
    for i, t in enumerate(m.evs("ring_join")):
        if i in (0, 8): fo(m, "body", "r02_block3", t, -7, -.5 + .5 * (i > 0), .8, at_peak=True)
    a, z = m.ev("page_turn"); soft(m, "page", "p01_page2", a, z, 0, .2, 4000, seed=2)
    fo(m, "body", "p02_thump", m.ev("cloche_land"), -2, .2, 1.15, cut=(.145, .45), at_peak=True); fo(m, "dish", "p02_lid1", m.ev("lid"), 0, .25, .84, cut=(0, .4), fade=(.004, .32))
    fo(m, "body", "bassdrum", S, 4, 0, 1.0, cut=(0, .8), at_peak=True); fo(m, "body", "p02_thump", S, 2, 0, .85, cut=(.145, .5), at_peak=True); fo(m, "body", "knock", nq, -6, 0, .8, at_peak=True)
    close(m); m.master = dict(voice_space=("studio", -23), target=-14.5)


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
    end = finale(m, m.ev("neq") + .16); cutS = lambda x: [y for y in x if y[0] < S - .02]; G = lambda x: gate(cutS(x), W); Gd = lambda x: gate_d(cutS(x), W)
    Gc = lambda x: gate([y for y in x if y[0] < S - .02], W + [(b(k) - m.beat * .5, b(k)) for k in K0[1:]])   # 刻みは場面の変わり目の直前だけ抜き、太鼓のフィルを通す
    for i, (t, p) in enumerate(zip(m.evs("ring_join"), climb(CH, m.evs("ring_join"), 62, vb + gt))): vb.append((t, p, .1, 58 + 4 * i))
    for i, (t, p) in enumerate(zip(m.evs("look_hop"), climb(CH, m.evs("look_hop"), 67, vb + gt))): vb.append((t, p, .14, 74 + 5 * i))
    sd = min(1.2, end - S - .04); vb = G(vb) + [(m.ev("notice"), 75, .3, 88), (m.ev("notice") + .07, 82, .4, 96), (L, 64, m.beat * .9, 84), (L, 71, m.beat * .9, 84), (m.ev("equal"), 70, .25, 84), (S, 67, sd, 92), (S, 75, sd, 96), (S, 78, sd, 100), (S, 83, sd, 104), (end, 66, 1.4, 84)]          # 落ちは、ぽつんと一音（鈴のような三つ重ねはやめた）
    bs = G(bs) + [(L, 40, .7, 116), (S, 28 + 12, m.beat * .9, 118), (S, 28, m.beat * .9, 112), (end, 40, 1.3, 98), (end, 28, 1.3, 84)] + [(b(k), (47, 45, 43, 42)[j % 4], .8 * m.beat, 88) for j, k in enumerate(rest) if b(k) < end - .1]
    m.bus("bass", "music", level=-19.5, fx=[pb.HighpassFilter(38), pb.PeakFilter(190, -2.5, 1), pb.PeakFilter(1000, 6, .8), pb.LowpassFilter(5500), pb.Compressor(-22, 3, 8, 140), pb.Distortion(3)], send={"room": -15}, duck=-2.5); m.play("bass", PRG["upright"], bs, human=.006)
    m.bus("vibes", "music", level=-20.5, fx=[pb.HighpassFilter(180), pb.LowpassFilter(9000), pb.Chorus(4.6, .05, 6, 0, .22)], send={"plate": -8, "alley": -11.5}, pan=.2, duck=-5); m.play("vibes", PRG["vibes"], vb, human=.007)
    m.bus("gtr", "music", level=-25.5, fx=[pb.HighpassFilter(190), pb.LowpassFilter(4600)], send={"plate": -9}, pan=-.45, duck=-7); m.play("gtr", PRG["jazzgtr"], Gc(gt) + [(S + .012 * j, u, sd - .05, 78) for j, u in enumerate((52, 59, 63, 67))], human=.006)
    m.bus("clar", "music", level=-26.5, fx=[pb.LowpassFilter(3600)], send={"plate": -8}, pan=-.15, duck=-6); m.play("clar", PRG["clarinet"], Gc(cl), cc=[(0, 11, 60), (b(K0[1]), 11, 76), (b(K1[2]), 11, 105)], human=.012)
    m.bus("brush", "music", level=-29, fx=["lowcut", pb.LowpassFilter(8000)], send={"room": -9, "plate": -18}, pan=.08, duck=-4); m.kit("brush", Gd(br) + [(b(k), KIT["snare"], 88) for k in K0[1:]] + [(S, KIT["snare"], 96), (end, KIT["brush"], 70)] + [(b(k + q), KIT["brush"], 40 + 24 * (q > 0)) for k in rest for q in (0, .65) if b(k + q) < end - .05], 40); m.kit("brush", Gd(hh) + [(S, KIT["ride"], 84), (L, KIT["pedal"], 80)], 32, gain=-2)
    m.bus("low", "music", level=-29, fx=[pb.LowpassFilter(1800)], send={"plate": -10}, duck=-3); m.play("low", PRG["trem"], [(b(K0[3]), u, S - m.beat - b(K0[3]), 52) for u in (40, 52)] + [(b(K0[2]), u, b(K1[2]) - b(K0[2]), 40) for u in (45, 52)], bank=0, cc=[(b(K0[2]), 11, 40), (b(K1[2]), 11, 90), (b(K0[3]) + .05, 11, 55), (S - m.beat, 11, 120)]); m.play("low", PRG["grand"], [(S, u, sd, 92) for u in (28, 40, 47)] + [(end + .01 * j, u, 1.4, 58 - 4 * j) for j, u in enumerate((52, 59, 62))])
    # ---- 指パッチン（曲の 2・4 拍）と、忍び足の小道具
    m.bus("snaps", "sfx", level=-27.5, fx=["lowcut300", pb.LowpassFilter(5200)], send={"plate": -9, "room": -14}, duck=-2); sn = [k for s, (k0, k1) in enumerate(zip(K0, K1)) for kk, n in cells(k0, k1) for k in range(kk + 1, kk + n, 2)]
    for i, k in enumerate(sn):
        t = b(k)
        if gate_d([(t, 0)], W) and t < S: fo(m, "snaps", ("p02_snap2", "p02_snap3")[i % 2], t, (0, -2.5, -.5, -3)[i % 4], (.35, .5, .42, .28)[i % 4], .95 + .02 * (i % 3), at_peak=True)
    m.bus("body", "sfx", gain=-4.5, fx=[pb.HighpassFilter(60), pb.LowpassFilter(3600)], send={"alley": -11, "room": -12}, duck=-2); m.bus("page", "sfx", gain=-12, fx=[pb.LowpassFilter(4500)], send={"plate": -13, "room": -10}, duck=-2.5); m.bus("metal", "sfx", gain=-14, fx=[pb.HighpassFilter(180), pb.LowpassFilter(2800)], send={"plate": -7}, duck=-2.5)
    for i, t in enumerate(m.evs("step")): fo(m, "body", ("p01_loafer1", "p02_walk2", "p03_heel1", "p02_sole2")[i % 4], t, -3 + i, .7 - i * .15, [1, .95, 1.02, .98][i % 4], at_peak=True)          # 忍び足（好評）は残す
    fo(m, "body", "p02_walk2", L, 4, .4, .86, at_peak=True); fo(m, "body", "bassdrum", L, -2, .2, 1, cut=(0, .6), at_peak=True)
    a, z = m.ev("tear"); soft(m, "page", "p01_page2", a, z, 0, -.4, 3600, seed=3); fo(m, "body", "p01_loafer1", m.ev("card_flip"), -5, -.5, 1.1, at_peak=True)
    for i, t in enumerate(m.evs("ring_join")):
        if i % 4 == 0: fo(m, "body", ("p01_loafer1", "p02_walk2", "p02_sole2")[i // 4 % 3], t, -5 + i * .3, (-.6, .6, 0)[i // 4 % 3], 1.05, at_peak=True)                   # 靴音は 1・5・9 人目だけ。間はビブラフォンが数える
    a, z = m.ev("page_turn"); soft(m, "page", "p01_page2", a, z, 1, .3, 3400, rate=.9, seed=4)
    fo(m, "body", "p02_thump", m.ev("cloche_land"), -2, .2, 1, cut=(.145, .5), at_peak=True); fo(m, "metal", "lid", m.ev("lid"), 0, .35, .74, cut=(0, .6), fade=(.004, .5))
    fo(m, "body", "bassdrum", S, 4, 0, .82, cut=(0, 1.2), at_peak=True); fo(m, "body", "p02_walk2", S, 1, 0, .7, at_peak=True); fo(m, "body", "p02_shoe2", m.ev("neq"), -1, -.1, .8, at_peak=True)
    close(m); m.master = dict(voice_space=("booth", -20), target=-15)


def C(m):
    """ノリのいい解説：ヘ短調のヒップホップ。ローズと太いベース、ギター（オクターブ奏法）の節。効果音は判子のような低い一打と、紙がめくれるやわらかい息だけ"""
    b, sw = m.b, lambda p: m.b(swing(p, .58, .25)); K0, K1, N = plan(m); J, L, S = m.ev("jump"), m.ev("land"), m.ev("slam"); W = [(J, L), (S - m.beat * .5, S)]; R = np.random.default_rng(7)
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
            hh += [(g(q / 4), KIT["hat"] if q % 16 != 14 else KIT["open"], [84, 34, 66, 44][q % 4] + int(R.integers(-5, 6)) - 22 * thin) for q in range(n * 4) if q % 2 == 0 or q % 16 in (7, 13)]
            bs += [(g(q), root + 12 * (root < 27) + dn, d * m.beat, v) for q, dn, d, v in ((0, 0, .7, 112), (.75, 0, .2, 80), (1.5, 7, .4, 92), (2.25, 12, .22, 84), (2.5, 9 if maj else 10, .5, 100), (3.25, 7, .2, 74), (3.5, 4 if maj else 5, .4, 90)) if q < n and (not thin or q in (0, 1.5, 2.5))]
            rh += [(g(q) + j * .006, u, min(d, n - q) * m.beat, v - 3 * j) for q, d, v in ((0, 3.4 if thin else 1.3, 84), (1.5, .3, 62), (2.5, .9, 74)) if q < n and (not thin or q == 0) for j, u in enumerate(up)]
            fl += sing([(g(q), midi(p), min(d, n - q) * m.beat * .95, 94 - 8 * (q % 1 > 0)) for q, p, d in (hook(HAR[s][hi]) if s < 3 else hook(HAR[s][hi])[:3] if i == 0 else []) if q < n - .1])
            if last and s < 3 and n > 1: sn += [(g(n - .5), 90), (g(n - .25), 104)]
    rest = [k for k in range(int(np.ceil((m.ev("neq") + .12) / m.beat)), N - 1)]          # 決めと最後の一打の間が拍を跨ぐ時は、低音と刻みで橋を架ける
    end = finale(m, m.ev("neq") + .16); cutS = lambda x: [y for y in x if y[0] < S - .02]; G = lambda x: gate(cutS(x), W); Gd = lambda x: gate_d(cutS(x), W)
    Gc = lambda x: gate([y for y in x if y[0] < S - .02], W + [(b(k) - m.beat * .5, b(k)) for k in K0[1:]])   # 刻みは場面の変わり目の直前だけ抜き、太鼓のフィルを通す
    kk = Gd(kk) + [(L, 122), (S, 127), (end, 110)]; sn2 = Gd(sn) + [(S, 104), (end, 84)]
    top = [(t, p, .1, 74 + 4 * i) for i, (t, p) in enumerate(zip(m.evs("ring_join"), climb(CH, m.evs("ring_join"), 60, fl)))] + [(m.ev("notice"), 72, .2, 78), (m.ev("notice") + .07, 75, .3, 86), (m.ev("equal"), 67, .2, 80), (end + .03, 72, 1.2, 82)]
    link = [(S - m.beat * .5, u, m.beat * .5, 50 + 3 * j) for j, u in enumerate((58, 61, 64))]                 # 決めの前は無音にせず、和音の響きと低音の二歩で渡す
    m.bus("kick", "music", level=-22, fx=[pb.HighpassFilter(34), pb.PeakFilter(300, -4, 1), "punch"], duck=-1.5)
    for t, v in kk: m.put("kick", A_kick(v / 127), t, 20 * np.log10(v / 127) * 1.4)
    m.kit("kick", [(t, KIT["kick"], v) for t, v in kk], 16, gain=-5, human=0)
    m.bus("snare", "music", level=-25, fx=[pb.HighpassFilter(150), pb.PeakFilter(200, 2, 1), pb.LowpassFilter(6500), "punch"], send={"plate": -14, "room": -12}, duck=-3); m.kit("snare", [(t, KIT["snare"], v) for t, v in sn2], 8, human=.003); m.kit("snare", [(t + .004, KIT["clap"], v - 20) for t, v in sn2 if v > 80], 25, gain=-3, human=.002)
    m.bus("hats", "music", level=-32, fx=["lowcut300", pb.LowpassFilter(9000)], send={"room": -14}, pan=.25, duck=-3); m.kit("hats", Gd(hh) + [(S, KIT["open"], 96), (L, KIT["open"], 92), (end, KIT["ride"], 66)] + [(b(k + q / 4), KIT["hat"], [70, 32, 58, 40][q]) for k in rest for q in (0, 2) if b(k + q / 4) < end - .05], 0, human=.003)
    m.bus("bass", "music", level=-20, fx=[pb.HighpassFilter(34), pb.PeakFilter(800, 4, .8), pb.LowpassFilter(3500), pb.Compressor(-20, 3, 8, 120)], duck=-2); bs2 = G(bs) + [(S - m.beat * .5, 36, .24 * m.beat, 82), (S - m.beat * .25, 31, .24 * m.beat, 90)] + [(L, 29, .8, 118), (S, 29, m.beat * .95, 124), (end, 29 + 12, 1.2, 104)] + [(b(k + q), 29 + d, .3 * m.beat, v) for k in rest for q, d, v in ((0, 12, 92), (.5, 7, 76)) if b(k + q) < end - .1]; m.play("bass", PRG["fingerbass"], [(t, p + (12 if p < 28 else 0), d, v) for t, p, d, v in bs2], human=.003)
    for t, p, d, v in bs2: m.put("bass", stereo(SY.sub_bass(hz(p + (12 if p < 28 else 0)), d + .03, v / 127)), t, -9)
    m.bus("rhodes", "music", level=-20.5, fx=[pb.HighpassFilter(170), pb.PeakFilter(380, -3, .9), pb.PeakFilter(1500, -2.5, .7), pb.Chorus(.9, .2, 8, 0, .35), pb.LowpassFilter(7000)], send={"studio": -11, "plate": -17}, pan=-.12, duck=-6); m.play("rhodes", PRG["rhodes"], link + stop(gate(cutS(rh), W[:1]), S) + [(S + .008 * j, u, min(1.2, end - S - .04), 100) for j, u in enumerate((53, 56, 60, 63, 67))] + [(end + .014 * j, u, 1.4, 92 - 4 * j) for j, u in enumerate((53, 56, 60, 63, 67))], human=.005); m.play("rhodes", PRG["rhodes"], G(top) + [x for x in top if x[0] >= S - .02], gain=-1, human=.004)
    m.bus("lead", "music", level=-22.5, fx=[pb.HighpassFilter(280), pb.LowpassFilter(8500), pb.Delay(m.beat * .75, .25, .16)], send={"plate": -10}, pan=.18, duck=-6); m.play("lead", PRG["jazzgtr"], [(t + .012 * (o == 0), p - o, d, v * (1 if o else .8)) for t, p, d, v in G(fl) for o in (12, 0)], human=.006)     # 節はギターのオクターブ奏法
    # ---- 効果音は「判子」1 種類の仲間に絞る：木とフェルトの低い一打。紙は場面替えの 2 回だけ（擦り・ホチキス・細かなクリックは全部やめた）
    m.bus("stamp", "sfx", gain=-4.5, fx=[pb.HighpassFilter(55), pb.LowpassFilter(3200)], send={"room": -13}, duck=-2.5); m.bus("page", "sfx", gain=-10, fx=[pb.LowpassFilter(5000)], send={"room": -10, "plate": -18}, duck=-2.5)
    for i, t in enumerate(m.evs("step")): fo(m, "stamp", ["p02_shoe1", "p02_shoe3"][i % 2], t, -1 + i * .5, .5 - i * .25, 1.05, at_peak=True)
    fo(m, "stamp", "p02_thump", L, 3, .2, .95, cut=(.145, .5), at_peak=True); a, z = m.ev("tear"); soft(m, "page", "p01_page2", a, z, 0, -.25, 4400, seed=5); fo(m, "stamp", "r02_wood5", m.ev("card_flip"), -5, -.4, .8, at_peak=True)
    fo(m, "stamp", "knock", m.ev("ring_join"), -5, -.5, .9, at_peak=True); fo(m, "stamp", "knock", m.ev("ring_join", -1), -3, .4, 1.1, at_peak=True); fo(m, "stamp", "p02_thump", m.ev("type"), -4, 0, 1.3, cut=(.145, .4), at_peak=True)
    a, z = m.ev("page_turn"); soft(m, "page", "p01_page2", a, z, 1, .25, 4200, rate=1.1, seed=6); fo(m, "stamp", "p02_thump", m.ev("cloche_land"), -2, .2, 1.15, cut=(.145, .5), at_peak=True); fo(m, "stamp", "r02_block3", m.ev("lid"), -14, .3, .75, at_peak=True)
    fo(m, "stamp", "bassdrum", S, 4, 0, .95, cut=(0, .8), at_peak=True); fo(m, "stamp", "p02_thump", S, 3, 0, .85, cut=(.145, .5), at_peak=True); fo(m, "stamp", "knock", m.ev("neq"), -2, 0, .8, at_peak=True); fo(m, "stamp", "p02_thump", end, -2, 0, 1.05, cut=(.145, .5), at_peak=True)
    close(m); m.master = dict(voice_space=("studio", -23), target=-14)


def A_kick(v):
    """合成のキックは終わりが急に切れて「プツ」と鳴るので、尾を閉じる"""
    y = np.array(SY.kick(v), float); n = int(.08 * SR); y[-n:] = (y[-n:].T * np.linspace(1, 0, n) ** 2).T; return y
