"""R05 数理モーション（三人の列は消え、五人の列は伸びる。分かれ目の曲線）。どの版でも「消える＝音が降りる」「伸びる＝音が昇る」を旋律・低音・粒の全部で行い、分かれ目（cuts[2]）で景色が変わる。
A 好奇心の解説＝ローズ・ピチカート・ヴィブラフォンの小さなバンド、分かれ目で短三度上へ転調　B 早口の理系＝前半は間の多いピアノとカリンバ、分かれ目で弦と拍が一気に開く　C 物理学者＝ピアノとチェロ、低い持続音、丸いガラスと弦と深い水
2026-12-25 の聞き取り評価で「中盤のこする音が雑音・歪みに聞こえる」と言われたので、線を描く鉛筆と風切りは全部やめ、線はハープの駆け上がり（glide）で描く。"""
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


def landing(m, s4, n4, w=1.2):
    """終わりの和音の拍：余韻が w 秒以上残る、いちばん遅い拍。語りの最後の語に重なるので、太鼓なしで柔らかく置く"""
    e = s4 + n4 - 1
    while e > s4 + 1 and m.D - m.b(e) < w: e -= 1
    return e


def after(m): return (int(np.ceil(((m.spec["phrases"][-1]["t1"] - .06) - m.b(0)) / m.beat * 2)) / 2)   # 語り終わりの直後の半拍（最後の一音を置く所）


def strike(x):
    """打った瞬間（山の 0.3 倍を最初に越える所、秒）。低い一打・銅鑼・瀬戸物は、いちばん大きい所が打点より 40〜120 ms 遅いので、山では合わせない"""
    e = np.sqrt(signal.lfilter([.01], [1, -.99], (x ** 2).mean(1))); return int(np.argmax(e > .3 * e.max())) / SR


def hit(m, bus, name, t, gain=0, pan=0, rate=1.0, cut=None, fade=(.003, .03), pre=.03):
    """打った瞬間を t に合わせた実録音。前の無音・こすれは pre 秒だけ残して切る（見せ場の前の静けさに漏らさない）"""
    x = load_foley(name); a, z = cut or (0, len(x) / SR); on = a + strike(x[int(a * SR):int(z * SR)]); s = max(a, on - pre * rate); w = (on - s) / rate
    m.foley(bus, name, t - w, gain, pan, rate, cut=(s, z), fade=(max(.001, w * .8), fade[1])); m.hits.append((round(t, 3), name))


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


# ---------------------------------------------------------------- 自作シンセ（折り返しの無い鋸波を重ね、低域通過の開き閉じで表情を付ける）
def saw(f, n, ph=0.0):
    d = np.broadcast_to(np.asarray(f, float) / SR, (n,)); p = (ph + np.cumsum(d)) % 1.0; y = 2 * p - 1; a = p < d; y[a] -= 2 * p[a] / d[a] - (p[a] / d[a]) ** 2 - 1; b = p > 1 - d; q = (p[b] - 1) / d[b]; y[b] -= q * q + 2 * q + 1; return y


_FC = np.geomspace(90, 18000, 96); _SOS = {}


def sweep(x, fc, q=.9):
    """時間で動く低域通過（12 dB/oct、共振つき）。fc は標本ごとの周波数"""
    y = np.empty_like(x); z = np.zeros((1, 2) + x.shape[1:]); B = 96
    for i in range(0, len(x), B):
        k = int(np.argmin(np.abs(np.log(_FC) - np.log(np.clip(fc[i], 90, 18000)))))
        if (k, q) not in _SOS:
            w = 2 * np.pi * _FC[k] / SR; al = np.sin(w) / 2 / q; c = np.cos(w); a0 = 1 + al; _SOS[k, q] = np.array([[(1 - c) / 2 / a0, (1 - c) / a0, (1 - c) / 2 / a0, 1, -2 * c / a0, (1 - al) / a0]])
        y[i:i + B], z = signal.sosfilt(_SOS[k, q], x[i:i + B], axis=0, zi=z)
    return y


def syn(note, dur, hi=5000, lo=300, dec=.14, sus=.25, a=.003, r=.12, voices=6, det=.13, sub=0.0, q=1.1, seed=0, glide=None, vib=0.0):
    """一音。hi → lo へ dec 秒で閉じる。voices 本を det 半音の幅に散らし、左右に広げる"""
    n = int((dur + r) * SR); t = np.arange(n) / SR; R = np.random.default_rng(seed + midi(note) * 7); f = hz(note) * np.ones(n)
    if glide is not None: f = f * 2 ** ((midi(glide) - midi(note)) / 12 * np.exp(-t / .035))
    if vib: f = f * 2 ** (vib / 12 * np.sin(2 * np.pi * 5.4 * t) * np.clip((t - .18) / .25, 0, 1))
    x = np.zeros((n, 2))
    for k in range(voices):
        c = (k / max(1, voices - 1) - .5) * 2 if voices > 1 else 0; s = saw(f * 2 ** (c * det / 12), n, R.random()); p = (c * (-1) ** k * .8 + 1) * np.pi / 4; x += s[:, None] * [np.cos(p), np.sin(p)]
    x /= max(1, voices) ** .6
    if sub: x += (np.sin(2 * np.pi * np.cumsum(f) / 2 / SR) * sub)[:, None]
    x = sweep(x, lo + (hi - lo) * np.exp(-t / dec), q); e = np.minimum(1, t / a) * (sus + (1 - sus) * np.exp(-t / (dec * 1.6))) * np.where(t > dur, np.clip(1 - (t - dur) / r, 0, 1) ** 2, 1); return x * e[:, None] * .5


def pump(m, kicks, depth=.75, rel=.2):
    """キックのたびに他の音がへこむ（ポンプ）"""
    t = np.arange(m.L) / SR; e = np.ones(m.L)
    for k in kicks: i = int(k * SR); w = t[i:i + int(rel * 2.4 * SR)] - k; e[i:i + len(w)] = np.minimum(e[i:i + len(w)], 1 - depth * np.exp(-w / (rel * .45)) * np.clip(1 - w / (rel * 2.4), 0, 1))
    return e[:, None]


class Lane:
    """音符を貯めてから、まとめてポンプや反響をかけてバスへ置く"""
    def __init__(s, m): s.m, s.x = m, np.zeros((m.L, 2))
    def add(s, x, t, g=0, p=0):
        x = pan(x, p); i = max(0, int(t * SR)); n = min(len(x), len(s.x) - i)
        if n > 0: s.x[i:i + n] += x[:n] * db(g)
    def out(s, bus, env=1.0): s.m.put(bus, s.x * env, 0)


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


def glide(m, bus, HA, a, z, p0, p1, n=7, v0=34, v1=54, prog="harp", curve=1.0, gain=0):
    """線が伸びる音：ハープがその時の和音の音だけを拾って、p0 から p1 へ滑る。こする音・風切りの代わり"""
    o, last = [], None
    for i in range(n):
        u = i / max(1, n - 1); t = a + (z - a) * u ** (1 / curve) * .96; last = snap(m, HA, t, int(round(midi(p0) + (midi(p1) - midi(p0)) * u)), last); o.append((t, last, min(.9, hold(m, HA, t) + .05), int(v0 + (v1 - v0) * u)))
    m.play(bus, PRG[prog], o, gain=gain, human=.004); mark(m, a, prog)


WOOD = [f"r05_wood{i}" for i in (2, 5, 1, 3, 4, 6)]
PZ = {"r05_pzG2": (43, -5), "r05_pzD3": (50, -6), "r05_pzA3": (57, 2), "r05_pzC4": (60, 4), "r05_pzE4": (64, -1), "r05_pzG4": (67, 5), "r05_pzD5": (74, 11)}   # チェロ合奏の弾いた音（VSCO 2、CC0）


def hold(m, har, t):
    """t に置いた効果音の音を、和音が変わるまでに離すための長さ（秒）"""
    b = (t - m.b(0)) / m.beat + .08; e = next((a + d for a, d, c in har if a <= b < a + d), m.D); return max(.12, m.b(e) - t)


def stop(m, buses, z):
    """ゼロに着いた瞬間から次の拍（和音が昇り始める所）まで、曲を止める。ゼロは拍の途中に来ることがあるので、半端な間を「止まった」に変える"""
    w = m.b(z) - m.ev("zero")
    if .12 * m.beat < w < m.beat: t = m.b(z); ride(m, buses, [(t - w - .02, 0), (t - w + .12, -15), (t - .06, -15), (t - .004, 0)])   # 切り落とさず、余韻を残して引く


def spans(ch, n, w=2, at=0):
    """和音を w 拍ずつ n 拍に敷く → (始まり, 長さ, 和音)"""
    return [(at + k, min(w, n - k), ch[(k // w) % len(ch)]) for k in range(0, n, w)]


def web(m, s3, n3):
    """階段の場面を「降りる前半／昇る後半」に分ける拍（ゼロに着く瞬間）"""
    z = round((m.ev("zero") - m.b(0)) / m.beat); return int(np.clip(z, s3 + 1, s3 + n3 - 1))


def A(m):
    S = secs(m); (s1, n1), (s2, n2), (s3, n3), (s4, n4) = S; c1, c2, c3 = m.spec["cuts"]; B = m.beat; z = web(m, s3, n3); e4 = landing(m, s4, n4); n4 = e4 - s4 + 1; r4 = (m.D - m.b(e4)) / B; S[-1] = (s4, n4); la4 = after(m)
    m.bus("keys", "music", level=-26, fx=[pb.Chorus(.8, .16, 8, 0, .3), pb.PeakFilter(350, -2, .9), pb.HighShelfFilter(5000, 2)], send={"studio": -14, "plate": -20}, pan=-.22, duck=-2.5); m.bus("vibes", "music", level=-26.5, fx=[pb.LowpassFilter(5500)], send={"plate": -13, "hall": -19}, pan=.16, duck=-2.5); m.bus("pizz", "music", level=-30.5, fx=[pb.HighpassFilter(160), pb.LowpassFilter(6000)], send={"studio": -9, "hall": -17}, pan=.3, duck=-2.5, width=1.2)
    m.bus("str", "music", level=-30.5, fx=[pb.HighpassFilter(170), pb.PeakFilter(2600, -3, .8), pb.LowpassFilter(6500)], send={"hall": -9}, duck=-2.5, width=1.2); m.bus("bass", "music", level=-26.5, fx=[pb.HighpassFilter(38), pb.LowpassFilter(3200), pb.Compressor(-20, 3, 12, 110)], send={"room": -20}, duck=-2); m.bus("drums", "music", level=-30.5, fx=[pb.HighpassFilter(35), pb.Compressor(-18, 2.4, 18, 110), pb.LowpassFilter(9000)], send={"room": -11, "studio": -18}, duck=-3)
    C = dict(D=("D2", ["F#3", "A3", "B3", "E4"], ["D4", "F#4", "A4", "B4", "D5", "E5"]), G=("G1", ["F#3", "B3", "D4", "A4"], ["D4", "G4", "B4", "D5", "F#5", "A5"]), As=("A1", ["G3", "B3", "D4", "E4"], ["E4", "G4", "B4", "D5", "E5", "G5"]), Bm=("B1", ["F#3", "A3", "D4", "E4"], ["D4", "F#4", "A4", "C#5", "D5", "F#5"]), BmA=("A1", ["F#3", "B3", "D4"], ["C#4", "F#4", "B4", "D5", "F#4", "B4"]), Fsm=("F#1", ["E3", "A3", "C#4"], ["C#4", "E4", "A4", "C#5", "A4", "E4"]), Em=("E1", ["D3", "G3", "B3", "F#4"], ["B3", "E4", "G4", "B4", "G4", "E4"]),
             Gm=("G1", ["F3", "Bb3", "D4", "G4"], ["D4", "F4", "Bb4", "D5", "Bb4", "F4"]), Am=("A1", ["G3", "C4", "E4"], ["E4", "G4", "C5", "E5", "C5", "G4"]), Bb=("Bb1", ["F3", "A3", "D4", "C5"], ["D4", "F4", "Bb4", "D5", "F5", "Bb5"]), Cs=("C2", ["G3", "Bb3", "D4", "F4"], ["G4", "Bb4", "D5", "F5", "G5", "Bb5"]), F=("F1", ["E3", "A3", "C4", "G4"], ["C4", "F4", "A4", "C5", "G5", "A5"]))
    dn = ["Bm", "BmA", "G", "Fsm", "Em"]; upc = ["G", "Gm", "Am", "Bb", "Cs"]; na, nb = z - s3, s4 - z
    P = spans(["D", "G", "As"], n1, 2, s1) + spans(["Bm", "G", "As"], n2, 2, s2) + [(s3 + k, 1, dn[min(k, 4)]) for k in range(na)] + [(z + k, 1, upc[max(0, 5 - nb + k)] if nb <= 5 else upc[min(4, k)]) for k in range(nb)]
    en = {1: [], 2: ["F"], 3: ["F", "Cs"]}.get(n4, ["F"] * (n4 - 3) + ["Bb", "Cs"]); P += [(s4 + k, 1, c) for k, c in enumerate(en)]
    K, Z, T, L, V = [], [], [], [], []
    for b, d, c in P:
        lo, vo, ar = C[c]; late = s3 <= b < s4
        for q, w, v in ((0, .7, 62), (.75, .2, 46), (1.5, .45, 56)) if d > 1 else ((0, .45, 60), (.75, .22, 44)):
            K += [(b + q + .008 * j, u, w, v + 2 * j) for j, u in enumerate(vo)]
        L += [(b, lo, .62, 84), (b + .75, midi(lo) + 12, .2, 54)] + ([(b + 1.25, lo, .2, 48), (b + 1.5, midi(lo) + 7, .42, 74)] if d > 1 else [])
        T += [(b, u, d, 50 + 6 * (b >= z)) for u in vo[-3:]] if b >= s1 + n1 // 2 else []
        st = 1 if b < s2 else .5 if b < z else .25           # 前半は一拍に一つ。昇り始めてから細かく
        Z += [(b + st * i, ar[i % 6] if b >= z or b < s3 else ar[::-1][i % 6], .2, 50 + (14 if i % max(1, int(1 / st)) == 0 else 0) + (i * 5) % 7 + (b - s2) * (1 if b < s3 else 0)) for i in range(int(d / st))]
    V += fit([(.5, "D5", 1, 70), (1.5, "F#5", 1.5, 80), (3, "A5", 1, 76), (4.5, "E5", 1.5, 74), (6, "D5", 2, 70)], n1, 8, s1) + fit([(0, "B4", 1.5, 72), (2, "D5", 1, 74), (3, "F#5", 1, 82), (4, "E5", 2, 74)], n2, 6, s2)
    fall = {"Bm": ("D5", "B4"), "BmA": ("C#5", "A4"), "G": ("B4", "G4"), "Fsm": ("A4", "F#4"), "Em": ("G4", "E4")}; rise = {"G": ("G4", "B4"), "Gm": ("Bb4", "D5"), "Am": ("C5", "E5"), "Bb": ("D5", "F5"), "Cs": ("G5", "Bb5"), "F": ("C6", "A5")}
    for b, d, c in P:
        if s3 <= b < s4: q = (fall if b < z else rise)[c]; V += [(b, q[0], .95, 72)] + ([(b + .5, q[1], .5, 74)] if b >= z else [])
        if b >= s4: V += {"F": [(b, "C6", .75, 94), (b + .75, "A5", .25, 74)], "Bb": [(b, "Bb5", .5, 86), (b + .5, "D6", .5, 90)], "Cs": [(b, "C6", .5, 88), (b + .5, "G5", .5, 80)]}[c]
    lo, vo, ar = C["F"]; K += [(e4 + .03 * j, u, r4, 58) for j, u in enumerate(["F2", "C3"] + vo)]; L.append((e4, lo, r4, 74)); V += [(la4, "A5", m.D, 66), (la4 + .25, "C6", m.D, 58)]; T += [(e4, u, r4, 58) for u in ("A4", "C5", "F5")]   # 語りの下に柔らかく着地し、語り終わりの直後に二音だけ答える
    m.play("keys", PRG["rhodes"], notes(m, K), human=.007); v = notes(m, V); m.play("vibes", PRG["vibes"], v, human=.006); m.play("vibes", PRG["rhodes"], [(t, midi(p) - 12, d, q - 14) for t, p, d, q in v], gain=-4, cc=breathe(v, 80, 112), human=.01, seed=3); m.play("pizz", PRG["pizz"], notes(m, Z), human=.006)
    m.play("str", PRG["strings"], notes(m, T, 1.02), cc=[(0, 11, 50), (c1, 11, 60), (c2 - .1, 11, 92), (c2 + .05, 11, 76), (m.b(z), 11, 56), (c3 - B * .5, 11, 116), (c3, 11, 108), (m.D - 1, 11, 90), (m.D - .1, 11, 40)], human=.015); m.play("bass", PRG["fingerbass"], notes(m, L), human=.005)
    for i, (t, p, d, q) in enumerate(notes(m, T)): tone(m, "str", VIOLA, p, t, d, -20, (-.5, .1, .5)[i % 3], a=.12, r=.25, off=.15 + .1 * (i % 4), lp=6000)
    H = []                                                  # 太鼓：輪の縁とブラシの裏打ち、場面の終わりに小さな崩し
    for i, (s, n) in enumerate(S):
        for k in range(n):
            b = s + k; x = k % 4; last = k == n - 1; soft = b < z
            if b == e4: H += [(b, KIT["kick"], 56), (b, KIT["ride"], 40)]; break
            if i == 0: H += [(b, KIT["kick"], 74)] if x in (0, 2) else [(b + .5, KIT["hat"], 30)]; continue   # 前半は足だけ。場面が進むごとに一つずつ足す
            H += [(b, KIT["kick"], 96)] if x in (0, 2) else [(b, KIT["snare"], 80)] if not soft else [(b, KIT["stick"], 66)]
            H += [(b + .25 * j, KIT["shaker"] if i else KIT["hat"], (52, 26, 40, 30)[j] + (k * 3 + j) % 6) for j in range(4)] + ([(b + .75, KIT["snare"], 24)] if x in (0, 2) else [(b + .5, KIT["kick"], 62), (b + .25, KIT["snare"], 20)])
            if last and i == 1: H += [(b + .5, KIT["snare"], 58), (b + .625, KIT["snare"], 34), (b + .75, KIT["ltom2"], 70)]
        H += [(s, KIT["ride"], 58 if i == 3 else 44)] if i else []
    for j in range(int(max(1, nb - 1) * 4)): H.append((z + j * .25, KIT["snare"], 22 + 46 * j / max(1, nb * 4)))
    m.kit("drums", [(m.b(b), k, v) for b, k, v in H if m.b(b) < m.D - .05], kit=40)
    stop(m, ["keys", "vibes", "pizz", "str", "bass", "drums"], z); ride(m, ["keys", "vibes", "pizz", "str", "bass", "drums"], [(c3 - .9 * B, 0), (c3 - .12 * B, -6), (c3 - .01, 0)]); close(m, ["keys", "vibes", "str", "bass", "pizz", "drums"], 1.0)
    ride(m, ["keys", "pizz", "drums"], [(0, -3), (c1 - .1, -2), (c2 - .1, 0), (c2 + .1, -2), (m.b(z) - .1, -5), (m.b(z), -3), (c3 - .1, 2), (c3, 1)])   # 降りる前半は痩せ、昇る後半で太る
    # 効果音：木の駒・鉛筆・弾いた音。粒の高さは和音の音
    m.bus("dot", "sfx", level=-26, fx=[pb.HighpassFilter(120), pb.LowpassFilter(4500)], send={"studio": -9, "hall": -13}, duck=-2); m.bus("line", "sfx", level=-27, fx=[pb.HighpassFilter(220), pb.LowpassFilter(8000)], send={"hall": -7}, duck=-3); m.bus("cue", "sfx", level=-28, fx=[pb.HighpassFilter(32)], send={"hall": -13, "room": -16}, duck=-1); mb = []; HA = [(b, d, [q for q in C[c][1] + [C[c][0]] if q not in dict(G=("F#3", "G1"), Bb=("Bb1",), F=("F1",)).get(c, ())]) for b, d, c in P]
    def dot(t, p, i, g=0, pn=0.0): p = snap(m, HA, t, p, mb[-1][1] if mb else None); mark(m, t, "marimba"); mb.append((t, p, min(.3, hold(m, HA, t)), 74 + int(g * 2)))
    for i, t in enumerate(m.evs("fade_dot")): dot(t, ("F#5", "D5", "B4")[i % 3], i, -1.5 * i, .1 - .25 * i)
    for i, t in enumerate(m.evs("grow_dot")): mark(m, t, "dot"); i % 2 and dot(t, ("D4", "F#4", "A4", "B4", "D5", "F#5")[i % 6], i + 1, -2 + .7 * i, .05 + .13 * i)
    a, q = m.ev("to_axis"); glide(m, "line", HA, a, q, "D4", "B4", 6, 30, 46); dot(m.ev("land_axis"), "B4", 2, 0, .1); mark(m, m.ev("diag")[0], "keys"); a, q = m.ev("curve"); glide(m, "line", HA, a, q - .1, "D4", "A5", 10, 34, 62, curve=1.5)
    for i, t in enumerate(m.evs("web_a_corner")): mark(m, t, "dot"); i % 2 == 0 and dot(t, ("F#5", "D5", "B4", "A4", "F#4", "E4")[i % 6], i, -.5 * i, .3 - .12 * i)
    mark(m, m.ev("web_a")[0], "vibes"); t = m.ev("zero"); m.put("cue", thump(90, 41, .8, 1.1), t, -5, hit="low"); mb.append((t, snap(m, HA, t, "E3"), min(.6, hold(m, HA, t)), 96))
    mark(m, m.ev("web_b")[0], "vibes")
    for i, t in enumerate(m.evs("web_b_corner")): mark(m, t, "dot"); i % 2 and dot(t, ("G4", "Bb4", "D5", "F5", "G5", "Bb5")[i % 6], i + 3, -1 + .8 * i, -.3 + .14 * i)
    t = m.ev("full"); mb += [(t, snap(m, HA, t, "C6"), .6, 74)]; mark(m, t, "pizz"); a, q = m.ev("threshold"); m.put("cue", thump(88, 43.65, 1.0, 1.1), c3, -4); mark(m, a, "drum")
    t = m.ev("ball"); dot(t, "C6", 4, 1, .1); m.play("dot", PRG["pizz"], mb, gain=-3, human=0); m.play("dot", PRG["marimba"], [(t, midi(p) - 12, d, v - 14) for t, p, d, v in mb], gain=-3, human=0)
    m.master = dict(voice_space=("studio", -21), target=-14)


def B(m):
    S = secs(m); (s1, n1), (s2, n2), (s3, n3), (s4, n4) = S; c1, c2, c3 = m.spec["cuts"]; B = m.beat; z = web(m, s3, n3); e4 = landing(m, s4, n4, 1.35); n4 = e4 - s4 + 1; r4 = (m.D - m.b(e4)) / B; S[-1] = (s4, n4); la4 = after(m)
    m.bus("piano", "music", level=-21, fx=[pb.HighpassFilter(150), pb.PeakFilter(400, -2.5, .8), pb.LowpassFilter(9000), pb.Compressor(-22, 2.2, 10, 120)], send={"plate": -13, "hall": -17}, width=1.05, duck=-6); m.bus("lead", "music", level=-20.5, fx=[pb.HighpassFilter(220), pb.LowpassFilter(8000), pb.Delay(B * .75, .18, .12)], send={"plate": -11, "hall": -15}, pan=.1, duck=-5); m.bus("pad", "music", level=-26, fx=[pb.HighpassFilter(180), pb.PeakFilter(450, -3, .8)], send={"hall": -10}, duck=-6, width=1.3); m.bus("str", "music", level=-26, fx=[pb.HighpassFilter(200), pb.LowpassFilter(7000)], send={"hall": -8}, duck=-7, width=1.2)
    m.bus("pluck", "music", level=-29, fx=[pb.HighpassFilter(250), pb.LowpassFilter(5500), pb.Delay(B * .75, .25, .18)], send={"plate": -10}, duck=-6, width=1.3); m.bus("bass", "music", level=-20.5, fx=[pb.HighpassFilter(34), pb.LowpassFilter(1800), pb.Compressor(-18, 3, 8, 90)], duck=-2, width=.4); m.bus("drums", "music", level=-20, fx=[pb.LowShelfFilter(75, -2), pb.LowpassFilter(11000), pb.Compressor(-16, 2.5, 16, 80)], send={"room": -11, "studio": -18}, duck=-3)
    C = dict(Fsm=("F#1", ["E3", "A3", "C#4", "F#4"], ["F#4", "A4", "C#5", "E5"]), D=("D1", ["F#3", "A3", "B3", "E4"], ["D4", "F#4", "A4", "C#5"]), Bm=("B1", ["F#3", "A3", "D4", "E4"], ["B3", "D4", "F#4", "A4"]), E=("E1", ["E3", "G#3", "B3", "F#4"], ["E4", "G#4", "B4", "E5"]), Csm=("C#1", ["E3", "G#3", "B3"], ["C#4", "E4", "G#4", "B4"]), EG=("G#1", ["E3", "B3", "D4", "F#4"], ["G#4", "B4", "D5", "E5"]), A=("A1", ["E3", "A3", "B3", "C#4", "F#4"], ["A4", "C#5", "E5", "A5"]))
    na, nb = z - s3, s4 - z; dn = ["Fsm", "E", "D", "Csm", "Bm"]; up = ["Bm", "D", "E", "Fsm", "EG"]
    P = spans(["Fsm", "D"], n1, 3 if n1 % 2 == 0 and n1 % 3 == 0 else 2, s1) + spans(["Bm", "E"], n2, 3 if n2 > 4 else 2, s2) + [(s3 + k, 1, dn[min(k, 4)]) for k in range(na)] + [(z + k, 1, up[max(0, 5 - nb + k)] if nb <= 5 else up[min(k, 3)] if k < nb - 1 else "EG") for k in range(nb)]
    en = {1: [], 2: ["A"], 3: ["A", "E"]}.get(n4, ["A"] * (n4 - 3) + ["D", "E"]); P += [(s4 + k, 1, c) for k, c in enumerate(en)] + [(e4, r4, "A")]
    K, W, H, ks, BA = [], [], [], [], []
    for b, d, c in P:                                       # ピアノ：前半は一小節に二つだけ。分かれ目のあとで裏拍まで開く
        lo, vo, a4 = C[c]; v = 50 if b < s2 else 56 if b < s3 else 40 if b < z else 52 + 22 * (b - z) / max(1, nb) if b < s4 else 80 if b < e4 else 60
        at_ = ((0, r4 if b == e4 else .9),) if d == 1 and b < s4 or b == e4 else ((0, .4), (.75, .3)) if d == 1 else ((0, 1.2), (1.5, .4)); K += [(b + q + .006 * j, u, w, v + 2 * j - 6 * (q > 0)) for q, w in at_ if q < d for j, u in enumerate(vo[-4:])]
        BA += [(b, lo, r4 * .9 if b == e4 else d * .9 if d == 1 else 1.3, -5 if b == e4 else 0)] + ([(b + 1.5, midi(lo) + 7, .4, -4)] if d > 1 and b < e4 else []) + ([(b + .5, midi(lo) + 12, .3, -5)] if b >= s4 and b < e4 else [])
        W += [(b + i / 4, a4[(0, 1, 2, 3, 1, 2, 3, 2)[i % 8]], .3, 50 + 12 * (i % 4 == 0)) for i in range(4 * d)] if z + nb / 2 <= b < e4 else []
    for i, (s, n) in enumerate(S):                          # 太鼓：前半は足と振り物だけ、降りる所で消え、昇る所で戻り、最後に手拍子と輪
        for k in range(n):
            b = s + k; x = k % 4
            if b == e4: H += [(b, KIT["ride"], 40)]; break
            if s3 <= b < z: continue
            if z <= b < s4: ks.append(b); H += [(b + j / 4, KIT["shaker"], 26 + 34 * (b - z + j / 4) / max(1, nb)) for j in range(4)]; continue
            ks += ([b] if i == 3 or x in (0, 2) else []) + ([b + .75] if x == 1 and i else []); H += [(b + .5 * j, KIT["shaker"], (44, 34)[j] + (k * 5) % 7) for j in range(2)] + ([(b, KIT["stick"], 52)] if x in (1, 3) and i in (1,) else []) + ([(b, KIT["snare"], 74), (b, KIT["clap"], 62)] if x in (1, 3) and i == 3 else []) + ([(b + .5, KIT["ride"], 50)] if i == 3 else [])
    kt = [m.b(b) for b in ks if not c3 - B * .5 < m.b(b) < c3 - .02]; [m.put("drums", thump(118, 50, .32, 1.3), t, (-3 if t < c3 - .02 else 0)) for t in kt]; m.kit("drums", [(m.b(b), k, v) for b, k, v in H if not c3 - B * .5 < m.b(b) < c3 - .02], kit=8, gain=-2, human=.005)
    m.play("piano", PRG["grand"], notes(m, K), human=.008); [m.put("bass", bassnote(midi(p) + (12 if midi(p) < 28 else 0), d * B, 700, True), m.b(b), g) for b, p, d, g in BA]; m.play("bass", PRG["fingerbass"], notes(m, [(b, midi(p) + (12 if midi(p) < 28 else 0), d, 70) for b, p, d, g in BA]), gain=-2, human=.004)
    w = notes(m, W); m.play("pluck", PRG["nylon"], w, human=.006); m.play("pluck", PRG["marimba"], w, gain=-4, human=.006, seed=5)
    MT = dict(Fsm=("C#5", "E5", "F#5", "A5", "F#5"), D=("C#5", "E5", "F#5", "A5", "E5"), Bm=("D5", "F#5", "A5", "B5", "A5"), E=("B4", "E5", "G#5", "B5", "G#5")); TOP = dict(A=("E5", "A5", "B5", "C#6", "A5"), D=("F#5", "A5", "B5", "D6", "A5"), E=("G#5", "B5", "E6", "B5", "G#5"))
    def motif(b, d, T, half):                               # 動機「長・短・長、跳ねて、戻る」を和音の音で言い直す（和音の長さが変わっても同じ形で歌える）
        if d == 1: return [(b, T[0], .45, 0), (b + .5, T[1], .22, -2), (b + .75, T[2], .25, 1)] if half == 0 else [(b, T[3], .5, 1), (b + .5, T[4], .45, -1)]
        return [(b, T[0], .45, 0), (b + .5, T[1], .22, -2), (b + .75, T[2], .7, 1), (b + 1.5, T[3], .45, 1)] + ([(b + 2, T[4], .75, 0)] if d > 2 else [])
    hook = [q for k, (b, d, c) in enumerate(P) if b < s3 for q in motif(b, d, MT[c], 0)[: 5 if k % 2 == 0 else 3]] + [(s3 + k, ("C#5", "B4", "A4", "G#4", "F#4")[min(k, 4)], .9, -3 - k) for k in range(na)] + [(z + k, ("F#4", "A4", "B4", "C#5", "E5")[max(0, 5 - nb) + k if nb <= 5 else min(4, k)], .9, -3 + k) for k in range(nb)]   # 前の和音の答えは半分に減らし、息をつく
    hook += [q for b, d, c in P if s4 <= b < e4 for q in motif(b, d, TOP[c], (b - s4) % 2)] + [(e4, "E5", la4 - e4, -2), (la4, "A5", 9, -1), (la4 + .25, "C#6", 9, -3)]; hn = notes(m, hook, .98)
    m.play("lead", PRG["kalimba"], [(t, p, max(d, .4), 78 + 5 * g) for t, p, d, g in hn], human=.006); m.play("lead", PRG["vibes"], [(t, p, d, 56 + 5 * g) for t, p, d, g in hn], human=.006, seed=3); m.play("lead", PRG["rhodes"], [(t, midi(p) - 12, d, 58 + 5 * g) for t, p, d, g in hn], gain=-3, human=.006, seed=4)
    airpad(m, "pad", [(m.b(b), m.b(b + d), C[c][1][:3], -4 if b < s2 else -2 if b < s3 else -5 if b < z else -3 + 3 * (b - z) / max(1, nb) if b < s4 else 2) for b, d, c in P], 1100, .12, .35)
    G = [(b, u, d, 66) for b, d, c in P if b >= z for u in C[c][1][-3:]] + [(b, midi(C[c][2][1]) + 12, d, 60) for b, d, c in P if s4 <= b < e4]; sg = notes(m, G, 1.02); m.play("str", PRG["strings"], sg, cc=[(0, 11, 30), (m.b(z), 11, 34), (c3 - B * .6, 11, 100), (c3, 11, 116), (m.b(e4), 11, 84), (m.D - .5, 11, 60), (m.D - .05, 11, 30)], human=.014); [tone(m, "str", VIOLA, p, t, d, -14 + (-8 if t < c3 - .1 else 0), (-.5, .1, .5, -.2)[i % 4], a=.08, r=.25, off=.15 + .1 * (i % 3), lp=6500) for i, (t, p, d, v) in enumerate(sg)]
    AL = ["piano", "lead", "pad", "str", "pluck", "bass", "drums"]; stop(m, AL, z); gap(m, AL, c3, B * .45); close(m, AL, 1.15); ride(m, ["piano", "lead", "drums"], [(c1 - .05, -1), (c1, 0), (c2 - .05, 0), (c2, -2), (m.b(z), -3), (c3 - .1, 0), (c3, 2), (m.D, 2)])
    # 効果音：小さな木の実のような粒（マリンバとカリンバ、奥に水滴）。降りる粒は暗く、昇る粒は明るい
    m.bus("grain", "sfx", level=-26.5, fx=[pb.HighpassFilter(160), pb.LowpassFilter(4500)], send={"plate": -10, "hall": -14}, duck=-3); m.bus("line", "sfx", level=-28, fx=[pb.HighpassFilter(220), pb.LowpassFilter(8000)], send={"hall": -7}, duck=-3); m.bus("cue", "sfx", level=-24, fx=[pb.HighpassFilter(30), pb.LowpassFilter(3000)], send={"hall": -13}, duck=-4)
    HA = [(b, d, C[c][1] + C[c][2]) for b, d, c in P]; la = [None]; mb = []
    def grain(t, p, i, br, g=0, pn=0.0): p = la[0] = snap(m, HA, t, p, la[0]); mb.append((t, p, min(.4, hold(m, HA, t)), 70 + 4 * g + 14 * br)); mark(m, t, "grain")
    for i, t in enumerate(m.evs("fade_dot")): grain(t, ("F#5", "C#5", "A4")[i % 3], i, .4 - .2 * i, -1.5 * i, -.4 + .2 * i)
    for i, t in enumerate(m.evs("grow_dot")): mark(m, t, "grain"); i % 2 and grain(t, ("C#4", "E4", "A4", "C#5", "E5", "A5")[i % 6], i, .2 + .13 * i, -3 + .5 * i, .1 + .1 * i)
    d_ = m.evs("fade_dot"); m.play("line", PRG["vibes"], [(t, snap(m, HA, t, p), 1.3, 58 - 8 * i) for i, (t, p) in enumerate(zip(d_, ("F#5", "C#5", "A4")))], gain=1, human=0, seed=9)   # 消える点：長い余韻のヴィブラフォンが、一音ごとに弱く低く
    a, q = m.ev("to_axis"); glide(m, "line", HA, a, q - .05, "D4", "B4", 5, 30, 44); grain(m.ev("land_axis"), "B4", 2, .5, 1); mark(m, m.ev("diag")[0], "piano"); a, q = m.ev("curve"); glide(m, "line", HA, a, q - .08, "E4", "B5", 8, 34, 60, curve=1.6)
    mark(m, m.ev("web_a")[0], "piano"); mark(m, m.ev("web_b")[0], "piano")
    for i, t in enumerate(m.evs("web_a_corner")): i % 2 == 0 and grain(t, ("C#5", "B4", "A4", "G#4", "F#4", "C#4")[i % 6], i, .4 - .08 * i, -.6 * i, .4 - .15 * i)       # 角は一つおきに鳴らす（六つ全部だと騒がしい）
    t = m.ev("zero"); m.put("cue", thump(84, 38, .9, 1.2), t, -3, hit="low"); hit(m, "cue", "deep_water", t, -10, 0, .8, cut=(0, 1.6), fade=(.002, .6))
    for i, t in enumerate(m.evs("web_b_corner")): i % 2 == 1 and grain(t, ("D4", "F#4", "A4", "B4", "D5", "F#5")[i % 6], i + 1, .3 + .12 * i, -2 + .6 * i, -.4 + .16 * i)
    grain(m.ev("full"), "E5", 1, .9, 1); a = m.ev("threshold")[0]; m.put("cue", thump(110, 46, .8, 1.5), c3, -1); mark(m, a, "drop"); grain(m.ev("ball"), "A5", 0, .9, 2)
    m.play("grain", PRG["marimba"], mb, human=0); m.play("grain", PRG["kalimba"], mb, gain=-12, human=0)
    m.master = dict(voice_space=("studio", -22), target=-14)


def bassnote(p, d, hi, up):
    """芯の丸い正弦（基音）＋歪ませた鋸波（二、三倍音）。小さなスピーカーでも低音の動きが聞こえる"""
    x = syn(p + 12, d, hi, 220, .16, .6, .003, .05, 2, .06, q=1.3, seed=1).mean(1); x = np.tanh(x * 2.6) * .5; t = np.arange(len(x)) / SR; s = np.sin(2 * np.pi * hz(p) * t) * np.minimum(1, t / .005) * np.clip((d + .05 - t) / .05, 0, 1); return x * (1.25 if up else 1) + s * (.12 if up else .38)


def A_kick(i):
    """電子のキック：胴の落下＋指先の革の音（毎回わずかに違う）"""
    x = thump(165 + 6 * (i % 3), 47, .42, 2.6); k = load_foley("knock").mean(1)[: int(.03 * SR)] * .25 * (1 + .2 * (i % 2)); x[: len(k)] += k * np.linspace(1, 0, len(k)); return x


def C(m):
    S = secs(m); (s1, n1), (s2, n2), (s3, n3), (s4, n4) = S; c1, c2, c3 = m.spec["cuts"]; B = m.beat; z = web(m, s3, n3); f4 = s4 + max(1, n4 - 2)
    m.bus("piano", "music", level=-19.5, fx=[pb.PeakFilter(270, -3.5, .8), pb.HighShelfFilter(7000, -1), pb.Compressor(-22, 2, 15, 220)], send={"hall": -9, "studio": -17}, width=.95, duck=-5); m.bus("cello", "music", level=-20.5, fx=[pb.LowShelfFilter(200, 1.5), pb.PeakFilter(1200, -3, .8), pb.LowpassFilter(5500)], send={"hall": -7}, pan=.15, duck=-5); m.bus("drone", "music", level=-26, fx=[pb.LowpassFilter(900)], send={"church": -12}, duck=-3, width=1.3)
    C = dict(Csm=("C#2", ["G#2", "E3", "B3", "E4", "G#4"]), A=("A1", ["E2", "C#3", "G#3", "B3", "C#4"]), Fsm=("F#1", ["C#2", "A2", "E3", "G#3", "C#4"]), B=("B1", ["F#2", "A2", "E3", "F#3", "C#4"]), Bn=("B1", ["F#2", "A2", "D#3", "F#3", "C#4"]), Gsm=("G#1", ["D#2", "B2", "F#3", "B3", "D#4"]), Bs=("B1", ["F#2", "A2", "D#3", "A3", "F#4"]), E=("E2", ["B2", "G#3", "B3", "F#4", "G#4"]))
    na, nb = z - s3, s4 - z; dn = ["Csm", "Bn", "A", "Gsm", "Fsm"]; up = ["Fsm", "Gsm", "A", "B", "Bs"]   # Bn：旋律のレ♯とぶつからない B（四度のミを抜く）
    P = spans(["Csm", "A", "Fsm"], n1, 2, s1) + spans(["Fsm", "Bn"], n2, 2, s2) + [(s3 + k, 1, dn[min(k, 4)]) for k in range(na)] + [(z + k, 1, up[max(0, 5 - nb + k)] if nb <= 5 else up[min(k, 4)]) for k in range(nb)] + [(s4 + k, 1, ("E", "A", "B")[k % 3]) for k in range(f4 - s4)]
    K, V = [], []
    for b, d, c in P:
        lo, ar = C[c]; w = b - z if b >= z and b < s4 else 0; st = .5 if b < s3 or b >= s4 else (.5 if b < z else 1 / 3 if b < z + nb / 2 else .25); fl = s3 <= b < z; K += [(b, lo, d * 1.1, 60 + 3 * w), (b + .01, midi(lo) - 12, d, 44)] if midi(lo) > 34 else [(b, lo, d * 1.1, 62 + 3 * w)]
        K += [(b + st * (i + 1), (ar[::-1] if fl else ar)[i % 5], min(1.2, s4 - b - st * (i + 1)) if b < s4 else 1.2, 42 + 3 * w + (i * 7) % 6 + (6 if i == 1 else 0)) for i in range(int(round(d / st)) - 1)]
    K += fit([(0, "G#5", 1.5, 60), (1.5, "D#5", .5, 50), (2, "E5", 1, 58), (3, "C#5", 1, 54), (4, "B4", 1, 56), (5, "G#4", 1, 50)], n1, 6, s1)
    V += fit([(0, "C#4", 1.5, 78), (1.5, "E4", .5, 66), (2, "D#4", 1, 80), (3, "B3", .5, 64), (3.5, "C#4", .5, 68), (4, "A3", 1, 74)], n2, 5, s2) + [(s3 + k, ("E4", "D#4", "C#4", "B3", "A3")[min(k, 4)], 1, 74 - 5 * k) for k in range(na)] + [(z + k, ("C#4", "D#4", "E4", "F#4", "A4")[max(0, 5 - nb + k)] if nb <= 5 else ("C#4", "D#4", "E4", "F#4", "A4")[min(k, 4)], 1, 70 + 7 * k) for k in range(nb)]
    r = s4 + n4 - f4; V += [(s4 + k, ("B4", "C#5", "A4")[k % 3], 1, 94 - 4 * k) for k in range(f4 - s4)] + [(f4, "G#4", r, 84)]; K += [(f4 + .03 * j, p, r, 66 - j) for j, p in enumerate(("E1", "E2", "B2", "G#3", "B3", "F#4", "B4"))] + [(s4 + k + .5, ("E5", "E5", "D#5")[k % 3], .5, 58) for k in range(f4 - s4)] + [(f4 + r * .5, "E5", r * .5, 56), (f4 + r * .5 + .02, "B5", r * .5, 50)]
    m.play("piano", PRG["grand"], notes(m, K), cc=[(max(0, m.b(k) + q), 64, v) for k in range(s4 + n4) for q, v in ((-.03, 0), (.05, 100))], human=.011); ns = notes(m, V, .99); m.play("cello", PRG["cello"], ns, font="fluid", cc=breathe(ns, 72, 120), human=.018)
    for i, (t, p, d, v) in enumerate(ns): tone(m, "cello", CELLI, p, t, d, -17 + (v - 70) * .1, .1, a=.1, r=.25, off=.3, lp=6000)
    for a, q, p in ((s1, s2, "C#2"), (s2, s3, "B1"), (s3, z, "C#2"), (z, s4, "B1"), (s4, s4 + n4, "E2")):
        for j, u in enumerate((0, 7, 12)): x = midi(p) + u; tone(m, "drone", CELLI, x, m.b(a), min(5.6, (q - a) * B - .1), -8 - 3 * j, (0, -.6, .6)[j], a=.5, r=.6, off=.1 * j)
        m.play("drone", PRG["contrabass"], notes(m, [(a, p, q - a, 60)]), human=0)
    gap(m, ["piano", "cello", "drone"], c3, B * .3); close(m, ["piano", "cello", "drone"], 1.4)
    # 効果音：ガラスの球を置く・弦を弾く・深い所へ着く
    m.bus("glass", "sfx", level=-25, fx=[pb.HighpassFilter(200), pb.PeakFilter(3000, -5, .7), pb.LowpassFilter(5000)], send={"hall": -6, "church": -12}, duck=-1.5); m.bus("string", "sfx", level=-24, fx=[pb.HighpassFilter(70), pb.LowpassFilter(7000)], send={"hall": -8}, duck=-1.5); m.bus("line", "sfx", level=-26.5, fx=[pb.HighpassFilter(200), pb.LowpassFilter(6000)], send={"hall": -5}, duck=-3); m.bus("cue", "sfx", level=-24, fx=[pb.HighpassFilter(28), pb.LowpassFilter(2200)], send={"church": -9}, duck=-3)
    SP = dict(Csm=("C#4", "E4", "G#4", "B4"), A=("A4", "C#4", "E4", "B4"), Fsm=("F#4", "A4", "C#4", "E4"), B=("B4", "E4", "F#4", "A4"), Bn=("B4", "D#4", "F#4", "A4"), Gsm=("G#4", "B4", "D#4", "F#4"), Bs=("B4", "D#4", "F#4", "A4"), E=("E4", "G#4", "B4", "F#4")); HA = [(b, d, SP[c]) for b, d, c in P] + [(f4, 9, SP["E"])]; la = [None]   # 効果音に使う音：和音から半音でぶつかる組を除いた物
    def ball(t, p, i, g=0, pn=0.0, L=1.6): p = la[0] = snap(m, HA, t, midi(p) - (12 if midi(p) > 81 else 0), la[0]); tone(m, "glass", GLASS, p, t, min(L, hold(m, HA, t) + .15), g - 8, pn, a=.006, r=.5, lp=2200); m.put("glass", bell(p, max(.8, L * 1.2), .4), t, g - 3, pn); mark(m, t, "glass")
    for i, t in enumerate(m.evs("fade_dot")): ball(t, ("G#5", "E5", "C#5")[i % 3], i, -2 * i, -.4 + .15 * i, .9 - .2 * i)
    for i, t in enumerate(m.evs("grow_dot")): ball(t, ("C#5", "E5", "G#5", "B5", "C#6", "E6")[i % 6], i, -3 + .6 * i, .05 + .13 * i)
    a, q = m.ev("to_axis"); glide(m, "line", HA, a, q - .08, "C#4", "B4", 5, 28, 40); t = m.ev("land_axis"); ball(t, "F#5", 1, 0, 0); m.put("cue", thump(84, 46.2, .8, 1.05), t, -9)
    mark(m, m.ev("diag")[0], "piano"); a, q = m.ev("curve"); glide(m, "line", HA, a, q - .1, "C#4", "F#5", 9, 30, 56, curve=1.6)
    def pluck(t, p, i, g=0, pn=0.0): p = la[0] = snap(m, HA, t, p, la[0]); L = min(1.2, hold(m, HA, t) + .1); m.play("string", PRG["harp"], [(t, p, L, 84)], gain=g, human=0, seed=i); n = midi(p) - (12 if midi(p) > 76 else 0); k = min(PZ, key=lambda q: abs(PZ[q][0] - n)); tone(m, "string", PZ, n, t - .004, L, g - 8, pn, a=.001, r=.4, off=max(0, strike(load_foley(k)) - .004)); mark(m, t, "string")   # ハープ＋本物のチェロのピチカート
    pluck(m.ev("web_a")[0], "G#5", 3, -1, .5)
    for i, t in enumerate(m.evs("web_a_corner")): pluck(t, ("E5", "C#5", "B4", "G#4", "E4", "C#4")[i % 6], i, -.5 * i, .4 - .15 * i)
    t = m.ev("zero"); m.put("cue", thump(80, 34.6, 1.5, 1.4), t, -1); hit(m, "cue", "deep_water", t, -5, -.2, .66, fade=(.002, 1)); hit(m, "cue", "vsco_gong_p", t, -13, 0, .7, cut=(0, 5), fade=(.002, 2.5))
    for i, t in enumerate(m.evs("web_b_corner")): pluck(t, ("A4", "C#5", "E5", "F#5", "A5", "C#6")[i % 6], i + 2, -1.5 + .7 * i, -.4 + .15 * i)
    a = m.ev("web_b")[0]; mark(m, a, "piano"); t = m.ev("full"); ball(t, "F#5", 2, 1, .2, 2); ball(t + .02, "B5", 3, 0, -.2, 2); [tone(m, "line", VIOLA, p, c3 - 2.4 * B, 2.0 * B, -8, q, a=1.6 * B, r=.2, off=.2) for p, q in (("A4", -.5), ("F#4", .5))]
    a = m.ev("threshold")[0]; m.put("cue", thump(85, 41.2, 1.4, 1.5), c3, -1); hit(m, "cue", "deep_boom", c3, -12, 0, 1.1, cut=(0, 2.4), fade=(.002, 1.4)); mark(m, a, "boom"); ball(m.ev("ball"), "E5", 0, 3, 0, 2.4); ball(m.ev("ball") + .03, "G#5", 1, -2, .3, 2)
    m.master = dict(voice_space=("room", -20), target=-15)
