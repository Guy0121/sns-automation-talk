"""R08 幾何学の世界（行列＝引力）。人が星へ落ちる → 芯に人が詰まって重くなる → 通りすがりの軌道が曲がる → 割ると、中の一皿は同じ大きさ。
A 壮大な科学番組＝低弦の刻み・ピアノと弦の主題・ティンパニ・星のチェレスタ、丸い低音とハープで開く　B 宇宙のナビゲーター＝四つ打ちのシンセポップ、泡と光線　C ゆるい SF＝ボサノバ（ナイロンギター・オルガン・ヴィブラフォンの歌）、マリンバとハープの粒・栓抜き
どの版も「開く（cuts[2]）」の直前で音を抜いて当て、皿は左右の星に一つずつ、等号は同じ高さの二音で鳴らす。"""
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


def landing(m, s4, n4, w=.95):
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


SPIC = [{"vcs_C2a": (36, 0), "vcs_E2a": (40, 0), "vcs_G2a": (43, -10), "vcs_D3a": (50, -8), "vcs_F3a": (53, 0), "vcs_A3a": (57, 2), "vcs_C4a": (60, 10)}, {"vcs_C2b": (36, 0), "vcs_E2b": (40, 0), "vcs_G2b": (43, -4), "vcs_D3b": (50, -13), "vcs_A3b": (57, -4)}, {"vcs_C2a": (36, 0), "vcs_G2b": (43, -4), "vcs_D3c": (50, -6), "vcs_F3a": (53, 0), "vcs_A3a": (57, 2)}]   # 短い弓の録音（三通りを順に使う）
TIMP = [{"timp_F2": (41, 47), "timp_Bb2": (47, -32), "timp_Cs3": (50, -41), "timp_E3": (53, -42)}, {"timp_F2b": (41, 54), "timp_Bb2b": (47, 0), "timp_Cs3": (50, -41), "timp_E3": (53, -42)}]
HORN = {"horn_D3": (50, 5), "horn_A3": (57, -2)}


def spans(ch, n, w=2, at=0):
    """和音を w 拍ずつ n 拍に敷く → (始まり, 長さ, 和音)"""
    return [(at + k, min(w, n - k), ch[(k // w) % len(ch)]) for k in range(0, n, w)]


def rumble(m, bus, note, a, z, pts, wob=1.7):
    """重力の唸り：主音の低い正弦と倍音をゆっくりうねらせる。pts = [(秒, 量)]"""
    t = np.arange(int((z - a) * SR)) / SR; f = hz(note); w = 1 + .35 * np.sin(2 * np.pi * wob * t); x = np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * 1.003 * t) * w + .3 * np.tanh(3 * np.sin(2 * np.pi * f * 1.5 * t)) * w ** 2; m.put(bus, np.stack([x, np.roll(x, 260)], 1) * .2 * np.interp(t + a, *zip(*pts))[:, None], a)


def A(m):
    S = secs(m); (s1, n1), (s2, n2), (s3, n3), (s4, n4) = S; c1, c2, c3 = m.spec["cuts"]; B = m.beat; f4 = s4 + max(1, n4 - 2)
    m.bus("low", "music", level=-27, fx=[pb.HighpassFilter(45), pb.PeakFilter(300, -5, .7), pb.LowpassFilter(5000), pb.Compressor(-20, 2.2, 12, 120)], send={"studio": -11, "hall": -12}, duck=-2); m.bus("horn", "music", level=-24, fx=[pb.PeakFilter(400, -3, .9), pb.LowpassFilter(6000)], send={"hall": -7}, pan=-.1, duck=-2.5); m.bus("str", "music", level=-29, fx=[pb.HighpassFilter(230), pb.PeakFilter(420, -3.5, .8), pb.LowpassFilter(7000)], send={"hall": -8}, duck=-2.5, width=1.25)
    m.bus("choir", "music", level=-35, fx=[pb.HighpassFilter(250)], send={"church": -8}, duck=-3, width=1.3); m.bus("star", "music", level=-25, fx=[pb.HighpassFilter(300), pb.LowpassFilter(7500)], send={"hall": -6, "plate": -14}, pan=.2, duck=-2.5); m.bus("perc", "music", level=-31, fx=[pb.HighpassFilter(38), pb.PeakFilter(140, -3, .8)], send={"hall": -10}, duck=-2)
    C = dict(Dm=("D2", ["A3", "D4", "F4", "A4"]), Bb=("Bb1", ["Bb3", "D4", "F4", "G4"]), Gm=("G1", ["Bb3", "D4", "G4"]), F=("F2", ["A3", "C4", "F4", "G4"]), Cc=("C2", ["G3", "C4", "E4", "G4"]), As=("A1", ["A3", "D4", "E4", "G4"]), A7=("A1", ["A3", "C#4", "E4", "G4"]), D=("D2", ["A3", "D4", "F#4", "A4"]), Bm=("B1", ["B3", "D4", "F#4", "A4"]), G=("G1", ["B3", "D4", "G4", "A4"]), A=("A1", ["A3", "C#4", "E4", "B4"]))
    P = spans(["Dm", "Bb", "Gm"], n1, 2, s1) + spans(["Bb", "Gm", "As"], n2, 2, s2) + [(s3 + k, 1, c) for k, c in enumerate(((["F", "Cc", "Gm", "Bb"] * 4)[: max(0, n3 - 1)] + ["A7"])[-n3:])] + [(s4 + k, 1, c) for k, c in enumerate((["D", "Bm", "G", "A"] + ["Bm", "G", "A"] * 3)[: f4 - s4])] + [(f4, s4 + n4 - f4, "D")]
    L, G, H = [], [], []                                    # 低弦の刻み・弦の和音・太鼓
    for b, d, c in P:
        lo, vo = C[c]; r = midi(lo); fin = b == f4; quiet = b == s4
        if fin or quiet: L += [(b, r, d, 76), (b, r + 12, d, 66)]
        else: L += [(b + q * .25, r + (12, 7, 12, 19)[(q // 2) % 4], .24, 64 + (16 if q % 4 == 0 else 0) + (q * 5) % 6) for q in range(0, int(d * 4), 2)]   # 刻みは八分に減らす（細かい連打は打ち込みに聞こえる） + [(b, r, min(d, 1), 78)]
        G += [(b, u, d, 62 + 3 * j) for j, u in enumerate(vo)]
        if fin or b in (s3, s4): H.append((b, "D2" if c in ("Dm", "D", "G", "Bm", "Gm") else "Bb1" if c == "Bb" else "A1" if c in ("A7", "A", "As") else "C2", .8, 84 if b == s3 else 66 if b == s4 else 48))   # ティンパニは節目だけ（毎小節打つと低い所が濁り、星の音を隠す）
    if n2 > 1: pass
    T = fit([(0, "D4", .75, 90), (.75, "E4", .25, 74), (1, "A4", 1.25, 100), (2.25, "G4", .25, 78), (2.5, "F4", .5, 84), (3, "D4", 1, 80)], n1, 4, s1) + fit([(0, "Bb4", 1, 92), (1, "A4", .5, 80), (1.5, "F4", .5, 76), (2, "G4", 1, 88), (3, "D5", 1, 96), (4, "E5", 1, 98)], n2, 5, s2)
    vl = {"F": [("C5", .75), ("D5", .25)], "Cc": [("E5", .5), ("G5", .5)], "Gm": [("F5", .5), ("D5", .5)], "Bb": [("F5", .5), ("Bb5", .5)], "A7": [("A5", .5), ("G5", .5)]}; J = []
    for b, d, c in P:
        if s3 <= b < s4: q = 0; k = b - s3; [J.append((b + (0 if i == 0 else vl[c][0][1]), p, w, 84 + 3 * k)) for i, (p, w) in enumerate(vl[c])]; T.append((b, {"F": "A4", "Cc": "G4", "Gm": "Bb4", "Bb": "D5", "A7": "C#5"}[c], 1, 78))
        if b > s4 and b < f4: T += [(b, {"Bm": "D4", "G": "G4", "A": "A4"}[c], .75, 84), (b + .75, {"Bm": "E4", "G": "B4", "A": "C#5"}[c], .25, 80)]; J.append((b, {"Bm": "F#5", "G": "G5", "A": "E5"}[c], 1, 80))
    r = s4 + n4 - f4; T += [(s4, "F#4", 1, 84), (s4, "A4", 1, 78), (s4, "D4", 1, 78), (f4, "A4", r, 74), (f4, "F#4", r, 70), (f4, "D4", r, 72)]; J += [(s4, "D5", 1, 96), (s4, "A5", 1, 92), (f4, "F#5", r, 72), (f4, "A5", r, 66)]
    l = notes(m, L); m.play("low", PRG["pizz"], [q for q in l if q[2] < .25], gain=-6, human=.01); m.play("low", PRG["strings"], [q for q in l if q[2] >= .25], gain=-14, human=.012); [tone(m, "low", SPIC[i % 3], p, max(0, t - .02), .3, -10 + (v - 80) * .2, (-.25, .2, .05)[i % 3], a=.002, r=.18, lp=7500) for i, (t, p, d, v) in enumerate(q for q in l if q[2] < .25)]; m.play("low", PRG["contrabass"], [(t, midi(p) if midi(p) > 27 else midi(p) + 12, d, v) for t, p, d, v in l if d > .25], human=.01)
    g = np.arange(0, m.D, .05); arc = np.interp(g, [0, c1 - .2, c1, c2 - .1, c2, c3 - B * .6, c3, c3 + .5 * B, c3 + B, m.b(f4) - .1, m.b(f4), m.D - .5, m.D], [84, 104, 66, 112, 88, 122, 124, 92, 72, 88, 96, 80, 30]); cc = [(t, 11, int(v)) for t, v in zip(g, arc)]
    gg = notes(m, G + J, 1.02); m.play("str", PRG["slowstr"], gg, cc=cc, gain=-8, human=.02); [tone(m, "str", VIOLA, p, t, d, -8 + (v - 70) * .12, (-.6, -.2, .25, .6)[i % 4], a=.16, r=.45, off=.12 + .1 * (i % 5), lp=7000) for i, (t, p, d, v) in enumerate(gg)]
    th = notes(m, T, .98); m.play("horn", PRG["grand"], [(t, midi(p) - 12 * k, d + .5, v - 24 - 10 * k) for t, p, d, v in th for k in (0, 1)], cc=[(max(0, m.b(k) + q), 64, w) for k in range(s4 + n4) for q, w in ((-.03, 0), (.05, 96))], human=.012); m.play("horn", PRG["horn"], th, cc=breathe(th, 60, 96), gain=-17, human=.02)   # 主題はピアノの両手と弦の合奏。ホルンは奥に影だけ
    rub = lambda t, n, d: any(a < t + d - .05 and t < a + w - .05 and abs(midi(u) - n) == 1 for a, u, w, _ in gg); [tone(m, "horn", CELLI, midi(p) - 12, t, d, -9 + (v - 85) * .12, .25, a=.14, r=.4, off=.2 + .1 * (i % 3), lp=5000) for i, (t, p, d, v) in enumerate(th) if not rub(t, midi(p) - 12, d)]   # 一オクターブ下はチェロ合奏（和音と半音でぶつかる所は休む）
    [tone(m, "horn", HORN, midi(p) - (12 if midi(p) > 67 and not rub(t, midi(p) - 12, d) else 0), t, d, -19 + (v - 85) * .12, -.1, a=.12, r=.2, off=.03, lp=5000) for t, p, d, v in th]
    m.play("choir", PRG["choir"], notes(m, [q for q in G if q[0] >= s2]), cc=cc, human=.03); [tone(m, "perc", TIMP[i % 2], midi(p) + (12 if midi(p) < 41 else 0), t, 1.4, -4 + (v - 90) * .28, -.12, r=.8) for i, (t, p, d, v) in enumerate(notes(m, H))]; m.play("perc", PRG["timpani"], notes(m, H), gain=-9, human=0); m.kit("perc", [(m.b(s4), KIT["kick2"], 66), (m.b(s4), KIT["crash"], 46), (m.b(s2), KIT["ride"], 44)], kit=48, gain=-3); ride(m, ["low", "horn", "str", "choir", "star", "perc"], [(c3 - 1.2 * B, 0), (c3 - .1, -7), (c3, 0)]); close(m, ["low", "horn", "str", "choir", "star"], 1.15)
    ride(m, ["low", "str", "horn"], [(c1 - .05, 0), (c1, -2.5), (c2 - .1, 1), (c2, 0), (c3, 1.5), (c3 + .6 * B, -.5), (c3 + B, -4), (m.b(f4) - .1, -1), (m.b(f4), 1)])
    # 効果音：重力の唸り・着地の柔らかい重み・星の一音。擦れ・風切り・石の殻・木の粒は全部やめた（2026-12-25、「浮く・硬い」と言われたため）
    m.bus("grav", "sfx", level=-30, fx=[pb.LowpassFilter(420)], send={"hall": -20}, duck=-1); m.bus("land", "sfx", level=-29, fx=[pb.LowpassFilter(3000)], send={"hall": -10}, duck=-2); m.bus("cue", "sfx", level=-34, fx=[pb.HighpassFilter(30), pb.PeakFilter(300, -4, .8), pb.LowpassFilter(1800)], send={"hall": -7, "church": -14}, duck=-2); mb = []
    a, z = m.ev("zoom_in"); o = m.ev("zoom_out"); rumble(m, "grav", "D1", 0, m.D, [(0, .4), (c1, .7), (z, 1.2), (o[1], 1.6), (c3 - .8 * B, 1.0), (c3 - .1 * B, 0), (m.D, 0)]); mark(m, a, "low"); mark(m, m.ev("cut_open")[0], "low"); mark(m, o[0], "low")
    sc = ("D6", "A5", "F5", "E5", "A5", "D5")
    for i, t in enumerate(m.evs("fly")): mark(m, t, "star"); i % 3 == 0 and mb.append((t, sc[(i // 3) % 6], .8, 54 + (i * 5) % 9))
    for i, t in enumerate(m.evs("land")): mark(m, t, "land"); i % 3 == 0 and m.put("land", thump(78 + 3 * i, 50, .34, 1.05), t, -6 + .5 * i, (-1) ** i * .2)      # 三人に一人だけ、柔らかい重み
    N = m.evs("block"); sc = ("G4", "Bb4", "D5", "F5", "A5", "Bb5", "D6", "F6"); q = max(1, len(N) // 6)
    for i, t in enumerate(N): u = i / max(1, len(N) - 1); mark(m, t, "star"); i % q == 0 and mb.append((t, sc[min(7, int(u * 8))], .6, 46 + int(16 * u)))         # 人が詰まる：和音が六段で昇る
    m.put("cue", thump(78, 41, 1.0, 1.1), c2, -8); arc = ("A6", "F6", "E6", "C6", "D6", "Bb5", "A5", "G5", "E5")
    for i, t in enumerate(m.evs("comet")): mark(m, t, "star"); i % 2 == 0 and mb.append((t, midi(arc[i % 9]) - 5, .9, 58 - i))
    for i, t in enumerate(m.evs("comet_land")): mark(m, t, "land"); i % 3 == 0 and m.put("land", thump(76 + 4 * i, 47, .4, 1.05), t, -4 + .4 * i, -.35)
    a, z = m.ev("open"); m.put("cue", thump(74, 36.7, 1.8, 1.1), c3, -3, hit="low"); hit(m, "cue", "vsco_gong_p", c3, -14, .1, .85, cut=(0, 5), fade=(.004, 2.5)); mark(m, a, "open"); m.play("star", PRG["harp"], [(c3 + .07 * j, p, 2.0, 62 - 3 * j) for j, p in enumerate(("D3", "A3", "F#4", "A4", "D5"))], human=.006)      # 開く：硬い衝撃音の代わりに、丸い低音・弱い銅鑼・ハープの散らし
    t = m.ev("bowl"); [tone(m, "land", GLASS, "A5", t + .035 * j, 1.2, -8, (-.5, .5)[j], a=.006) for j in (0, 1)]; mb.append((t, "D6", .9, 62)); mark(m, t, "bowl")
    t = m.ev("equal"); mb += [(t, "D6", .3, 68), (t + B / 4, "D6", .9, 68)]; mark(m, t, "equal"); mb += [(m.b(after(m)), "A5", 2, 58), (m.b(after(m) + .12), "D6", 2, 54)]
    HA = [(b, d, C[c][1] + [C[c][0]]) for b, d, c in P]; mb = [(t, snap(m, HA, t, p), max(.12, min(d, next((m.b(a + q) for a, q, c in HA if t < m.b(a + q) - .03), m.D) - t)), v) for t, p, d, v in mb]; m.play("star", PRG["celesta"], mb, gain=-2, human=.004); m.play("star", PRG["harp"], [(t, midi(p) - 12, d + .4, max(1, v - 4)) for t, p, d, v in mb], human=.004)
    m.master = dict(voice_space=("studio", -20), target=-14)


def B(m):
    S = secs(m); (s1, n1), (s2, n2), (s3, n3), (s4, n4) = S; c1, c2, c3 = m.spec["cuts"]; B = m.beat; e4 = landing(m, s4, n4); n4 = e4 - s4 + 1; r4 = (m.D - m.b(e4)) / B; S[-1] = (s4, n4); la4 = after(m)
    m.bus("bass", "music", level=-18.5, fx=[pb.HighpassFilter(36), pb.Compressor(-18, 3, 8, 90)], duck=-2, width=.4); m.bus("stab", "music", level=-26.5, fx=[pb.HighpassFilter(200), pb.PeakFilter(1500, -3, .7), pb.LowpassFilter(5000)], send={"plate": -12, "hall": -20}, duck=-7, width=1.3); m.bus("pad", "music", level=-24, fx=[pb.HighpassFilter(250), pb.Chorus(.5, .2, 9, 0, .4)], send={"hall": -12}, duck=-7, width=1.4); m.bus("vox", "music", level=-28.5, fx=[pb.HighpassFilter(300), pb.LowpassFilter(5000), pb.Chorus(.6, .2, 9, 0, .4), pb.Delay(B * .75, .25, .2)], send={"plate": -9}, duck=-7, width=1.4); m.bus("arp", "music", level=-31, fx=[pb.HighpassFilter(350), pb.LowpassFilter(5000), pb.Delay(B * .75, .3, .25)], send={"plate": -13}, duck=-6, pan=.15, width=1.3); m.bus("lead", "music", level=-20.5, fx=[pb.HighpassFilter(250), pb.LowpassFilter(4200), pb.Chorus(.7, .15, 8, 0, .3), pb.Delay(B * .5, .2, .15)], send={"plate": -13}, duck=-5); m.bus("drums", "music", level=-18, fx=[pb.LowShelfFilter(75, -2.5), pb.Compressor(-15, 3, 16, 70), pb.LowpassFilter(12000)], send={"room": -14, "plate": -25}, duck=-2.5)
    C = dict(E=("E2", ["E3", "B3", "E4", "G#4"], ["E5", "G#5", "B5", "F#5"]), A=("A1", ["E3", "A3", "C#4", "E4"], ["E5", "A5", "C#6", "B5"]), Csm=("C#2", ["E3", "G#3", "C#4", "E4"], ["E5", "G#5", "C#6", "B5"]), Fsm=("F#1", ["F#3", "A3", "C#4", "F#4"], ["F#5", "A5", "C#6", "E5"]), B=("B1", ["F#3", "B3", "D#4", "F#4"], ["F#5", "B5", "D#6", "C#6"]), Gsm=("G#1", ["D#3", "G#3", "B3", "D#4"], ["D#5", "G#5", "B5", "F#5"]))
    P = spans(["E", "Csm", "A", "B"], n1, 2, s1) + spans(["Fsm", "Gsm", "A"], n2, 2, s2) + spans(["A", "Csm", "B"], n3, 2, s3) + [(s4 + k, 1, c) for k, c in enumerate((["E", "E", "A", "B", "Csm", "A", "B"] * 2)[: n4 - 1])] + [(e4, r4, "E")]; P = [(b, d, "B" if b + d == e4 else c) for b, d, c in P]
    ks, H = [], []                                          # 四つ打ち。場面の終わりに詰め、最初に開く
    for i, (s, n) in enumerate(S):
        for k in range(n):
            b = s + k; x = k % 4
            if b == e4: H += [(b, KIT["ride"], 44)]; break
            ks.append(b); H += [(b + .5, KIT["open"], 78 - 10 * (i == 1)), (b, KIT["hat"], 44), (b + .25, KIT["hat"], 58), (b + .75, KIT["hat"], 62)] + ([(b, KIT["clap"], 98), (b, KIT["snare"], 60)] if x in (1, 3) else [(b + .75, KIT["clap"], 26)]) + [(b + .25 * j, KIT["tamb"], (60, 30, 48, 34)[j]) for j in range(4) if i == 3]
            if k == n - 1 and i < 3: H += [(b + .25 * j, KIT["snare2"], 46 + 14 * j) for j in range(4)]
        if i: H.append((s, KIT["crash"], 82))
    kt = [m.b(b) for b in ks if not c3 - B * .6 < m.b(b) < c3 - .02]; [m.put("drums", thump(172, 50, .34, 2.8), t, 1) for t in kt]; [m.foley("drums", "knock", t, -17 + i % 2, 0, 1.7, cut=(0, .05)) for i, t in enumerate(kt)]; HH = [(m.b(b), k, v) for b, k, v in H]; m.kit("drums", HH, kit=25, human=.002); m.kit("drums", [q for q in HH if q[1] in (KIT["snare"], KIT["snare2"], KIT["crash"], KIT["tamb"])], kit=16, gain=-3, human=.002); [m.foley("drums", "snap", m.b(b), -13, .2, .97 + .03 * (i % 3)) for i, (b, k, v) in enumerate(H) if k == KIT["clap"] and v > 90]
    ba, st, ar, le, pd = (Lane(m) for _ in range(5)); op = lambda t: float(np.interp(t, [0, c1 - .05, c1, c2 - .1, c2, c3 - .3, c3, m.D], [2000, 3800, 1400, 4600, 3200, 5200, 5200, 3600]))
    for b, d, c in P:
        lo, vo, hi = C[c]; t0 = m.b(b); r = midi(lo); fin = b == e4
        for j, u in enumerate(vo[1:]): pd.add(syn(midi(u) + 12 * (j == 0), d * B * .97, op(t0) * .7, op(t0 + d * B) * .5, .6, .9, .09, .15, 7, .22, seed=j + 20), t0, -9, (.6, -.6, 0)[j])
        for q in ((0,) if fin else np.arange(0, d, .5)): ba.add(fat(r + (12 if q % 1 else 0), B * (r4 * .9 if fin else .38), 1500 + op(t0) * .15), m.b(b + q), -1.5 * (q % 1 > 0) - 4 * fin)
        for q, w in (((0, r4 * .9),) if fin else ((0, .45), (.75, .3)) if d < 2 else ((0, .45), (.75, .3), (1.5, .4))):
            for j, u in enumerate(vo): st.add(syn(u, w * B, op(t0 + q * B), 500, .24, .5, .008, .14, 7, .19, seed=j), m.b(b + q), -8 + (q == 0) - 4 * fin, (-.55, .3, -.2, .6)[j])
        for i in range(1 if fin else int(d * 4)): ar.add(syn(hi[(0, 2, 1, 3, 2, 0, 3, 1)[i % 8]], B * .16, op(t0) * 1.1, 500, .06, .08, .001, .08, 3, .08, seed=i % 5), t0 + i * B / 4, -4 - (i % 4 != 0) * 2.5, np.sin(i * 1.9) * .7)
    M = fit([(0, "B4", .5, 0), (.5, "E5", .5, 1), (1, "G#5", .75, 2), (1.75, "F#5", .25, -1), (2, "E5", .5, 0), (2.5, "C#5", .5, -1), (3, "B4", .5, 0), (3.5, "C#5", .5, -1), (4, "E5", 1, 1)], n1, 5, s1) + fit([(0, "A4", 1, 0), (1, "C#5", .5, 0), (1.5, "E5", .5, 0), (2, "D#5", 1, 1), (3, "B4", 1, 0), (4, "C#5", .5, 0), (4.5, "E5", .5, 1)], n2, 5, s2) + fit([(0, "E5", .5, 1), (.5, "A5", 1, 2), (1.5, "G#5", .5, 0), (2, "E5", .75, 0), (2.75, "F#5", .25, -1), (3, "G#5", 1, 1), (4, "F#5", .5, 0), (4.5, "D#5", .5, 0)], n3, 5, s3)
    mj = {"E": [("B5", .5), ("G#5", .5)], "A": [("A5", .75), ("C#6", .25)], "B": [("B5", .5), ("F#5", .5)], "Csm": [("G#5", .5), ("E5", .5)]}
    for b, d, c in P:
        if s4 <= b < e4: M += [(b, mj[c][0][0], mj[c][0][1], 2), (b + mj[c][0][1], mj[c][1][0], mj[c][1][1], 0)]
    M += [(e4, "E5", la4 - e4, -2), (la4, "B5", max(.4, (m.D - m.b(la4)) / B - .1), -2)]; last = None
    for i, (b, p, d, g) in enumerate(M):                    # 場面の長さが変わって和音とずれた時：拍の頭で和音と半音でぶつかる音だけ、いちばん近い和音の音へ寄せる
        ch = {midi(q) % 12 for a, w, c in P if a <= b < a + w for q in C[c][1]}
        if b % 1 == 0 and d >= .5 and midi(p) % 12 not in ch and {(midi(p) + 1) % 12, (midi(p) - 1) % 12} & ch: M[i] = (b, min((q for q in range(midi(p) - 6, midi(p) + 7) if q % 12 in ch), key=lambda q: abs(q - midi(p))), d, g)
    for i, (t, p, d, g) in enumerate(notes(m, M, .97)): le.add(syn(midi(p) - 12, d, op(t) * .9, 1500, .3, .75, .006, .12, 5, .11, q=1.0, seed=i, glide=midi(last) - 12 if last and i % 2 else None, vib=.13), t, g - 2, -.04); m.play("lead", PRG["rhodes"], [(t, p, d + .1, 78 + 3 * g)], gain=0, tail=.8, human=0); le.add(syn(midi(p), d, 5200, 1600, .3, .7, .004, .1, 3, .1, seed=i + 3), t, g - 1, .12); 0 and le.add(syn(midi(p), .1, 7000, 900, .05, .05, .002, .1, 2, .05, seed=i), t, g - 11, .1); last = p
    vx = [(b + q, u, w, 92) for b, d, c in P for q, w in (((0, .8),) if b == e4 else ((.5, .4),) if d < 2 else ((.5, .4), (1.5, .4))) for u in C[c][1][1:]]; m.play("vox", PRG["choir"], notes(m, vx), human=.012, seed=6)   # 「ウ」の合いの手（裏拍）
    ba.out("bass", pump(m, kt, .6, B * .3)); st.out("stab", pump(m, kt, .8, B * .5)); ar.out("arp", pump(m, kt, .5, B * .4)); le.out("lead"); pd.out("pad", pump(m, kt, .85, B * .5)); A5 = ["bass", "stab", "arp", "lead", "vox", "pad", "drums"]; gap(m, A5, c3, B * .5); close(m, A5, .95); ride(m, ["stab", "arp", "drums", "lead"], [(c1 - .05, 0), (c1, -3), (c2 - .1, 0), (c2, .5), (c3 - .1, 1), (c3, 1.5), (c3 + B, 0), (m.D, 0)])
    # 効果音：泡・ポン・光線
    m.bus("pop", "sfx", level=-21.5, fx=[pb.HighpassFilter(90), pb.LowpassFilter(7000)], send={"plate": -13, "room": -13}, duck=-6); m.bus("laser", "sfx", level=-29, fx=[pb.HighpassFilter(250), pb.LowpassFilter(4500), pb.Delay(B * .5, .3, .25)], send={"plate": -9}, duck=-2, width=1.2); m.bus("cue", "sfx", level=-26, fx=[pb.HighpassFilter(30)], send={"plate": -14, "hall": -17}, duck=-5)
    def ray(t, d, p0, p1, g, a0, a1, i=0):                  # 光線：下がる音が左右へ走る
        n = int(d * SR); u = np.arange(n) / n; f = hz(p0) * 2 ** ((midi(p1) - midi(p0)) / 12 * u ** .6); x = sweep((saw(f, n, .2 * i % 1) + saw(f * 1.008, n, .6))[:, None].repeat(2, 1) * .3, 900 + 6500 * (1 - u), 1.5); q = (a0 + (a1 - a0) * u + 1) * np.pi / 4; m.put("laser", x * np.stack([np.cos(q), np.sin(q)], 1) * (np.minimum(1, u / .04) * (1 - u) ** 1.4)[:, None], t, g); mark(m, t, "ray")
    def pop(t, p, i, g=0, pn=0.0, br=.5): hit(m, "pop", f"r08_pop{i % 5 + 1}", t, g - 5, pn, 2 ** ((midi(p) - 74) / 24)); m.put("pop", syn(p, .06, 1500 + 6000 * br, 300, .05, .05, .001, .1, 2, .06, seed=i), t, g - 8, pn * .7); mark(m, t, "pop")
    sc = ("B5", "E6", "G#5", "C#6", "F#5", "B5", "E5"); [(mark(m, t, "ray"), i % 3 == 0 and ray(t, .34, midi(sc[i % 7]) + 12, midi(sc[i % 7]) - 5, -5 - (i % 3) * 1.5, (-1) ** i * .9, (-1) ** i * .1, i)) for i, t in enumerate(m.evs("fly"))]
    for i, t in enumerate(m.evs("land")): mark(m, t, "pop"); i % 2 == 0 and pop(t, ("E4", "G#4", "B4", "E5", "C#5", "E5", "G#5", "B5", "A5", "C#6", "B5", "E6")[i % 12], i, -3 + .25 * i, (-1) ** i * (.1 + .05 * i), .3 + .05 * i)
    a, z = m.ev("zoom_in"); mark(m, a, "whoosh"); a, z = m.ev("cut_open"); hit(m, "pop", "r08_bub2", z, 1, 0, .8); mark(m, a, "squeak")
    N = m.evs("block"); sc = ("F#4", "A4", "C#5", "E5", "F#5", "G#5", "B5", "C#6", "E6")
    for i, t in enumerate(N): u = i / max(1, len(N) - 1); mark(m, t, "pop"); i % 3 == 0 and hit(m, "pop", f"r08_bub{(i * 2) % 5 + 1}", t, -11 + 6 * u, np.sin(i * 2.4) * .6, .9 + .9 * u + .04 * (i % 3), cut=(0, .22), fade=(.002, .08)); (i % 6 == 0) and m.put("pop", syn(sc[min(8, int(u * 9))], .05, 1500 + 5000 * u, 300, .05, .05, .001, .08, 2, .06, seed=i), t, -13 + 4 * u, np.sin(i) * .5)
    a, z = m.ev("zoom_out"); mark(m, a, "whoosh"); m.put("cue", thump(150, 55, .5, 2), c2, -5)
    for i, t in enumerate(m.evs("comet")): mark(m, t, "ray"); i % 3 == 0 and ray(t, .8, midi(("E6", "C#6", "B5", "G#5")[i % 4]) + 12 - i // 4 * 5, ("E5", "C#5", "B4", "G#4")[i % 4], -4, .9, -.7, i)
    for i, t in enumerate(m.evs("comet_land")): mark(m, t, "pop"); i % 2 == 0 and pop(t, ("B4", "C#5", "E5", "F#5", "G#5", "B5", "E6")[i % 7], i + 2, .4 * i, -.55 + .05 * i, .5 + .07 * i); hit(m, "pop", f"r08_bub{i % 5 + 1}", t, -7, -.4, .9 + .05 * i)
    a, z = m.ev("open"); m.put("cue", thump(130, 41.2, 1, 1.5), c3, -2); hit(m, "cue", "cork", c3, -6, 0, .8); hit(m, "cue", "deep_boom", c3, -17, 0, 1.5, cut=(0, 1.2), fade=(.002, .8)); m.foley("cue", "vsco_chimes_up", c3, -18, .3, 1.5, cut=(.3, 2.2), fade=(.01, 1.2)); mark(m, a, "open")
    t = m.ev("bowl"); [(hit(m, "pop", ("r08_bowl2", "r08_bowl1")[j], t + .03 * j, 1 - 3 * j, (-.5, .5)[j], 1.1, fade=(.002, .12)), pop(t + .03 * j, ("E5", "E5")[j], j, -2, (-.5, .5)[j], .9)) for j in (0, 1)]; t = m.ev("equal"); [pop(t + j * B / 4, "B5", j + 1, 0, (-.35, .35)[j], 1) for j in (0, 1)]; [tone(m, "pop", GLASS, "B5", t + j * B / 4, .5, -5, (-.35, .35)[j], lp=6000) for j in (0, 1)]
    m.master = dict(voice_space=("studio", -22), target=-14)


def fat(p, d, hi):
    """太いベース：基音の正弦＋閉じていく鋸波を軽く歪ませる"""
    x = np.tanh(syn(p, d, hi, 180, .13, .5, .003, .04, 3, .08, q=1.8, seed=2).mean(1) * 2.4) * .55; t = np.arange(len(x)) / SR; return x + np.sin(2 * np.pi * hz(p) * t) * np.minimum(1, t / .004) * np.clip((d + .04 - t) / .04, 0, 1) * .3


def C(m):
    S = secs(m); (s1, n1), (s2, n2), (s3, n3), (s4, n4) = S; c1, c2, c3 = m.spec["cuts"]; B = m.beat; e4 = landing(m, s4, n4); n4 = e4 - s4 + 1; r4 = (m.D - m.b(e4)) / B; S[-1] = (s4, n4); la4 = after(m)
    m.bus("gtr", "music", level=-24.5, fx=[pb.HighpassFilter(110), pb.PeakFilter(300, -3, .8), pb.PeakFilter(1100, -2.5, .8)], send={"room": -12, "plate": -18}, pan=-.28, duck=-3); m.bus("organ", "music", level=-35, fx=[pb.HighpassFilter(280), pb.PeakFilter(900, -4, .7), pb.LowpassFilter(3200), pb.Chorus(5.8, .10, 5, 0, .5)], send={"studio": -12}, pan=.32, duck=-7); m.bus("bass", "music", level=-23, fx=[pb.HighpassFilter(40), pb.LowpassFilter(3000), pb.Compressor(-20, 3, 12, 110)], send={"room": -20}, duck=-2); m.bus("lead", "music", level=-23, fx=[pb.HighpassFilter(180), pb.LowpassFilter(5500)], send={"plate": -13, "hall": -17}, pan=.1, duck=-3); m.bus("vib", "music", level=-31, fx=[pb.LowpassFilter(5000)], send={"plate": -11}, pan=.4, duck=-5); m.bus("drums", "music", level=-27.5, fx=[pb.HighpassFilter(45), pb.LowpassFilter(9500)], send={"room": -10, "plate": -20}, duck=-3)
    C = dict(F=("F1", ["E3", "A3", "C4", "G4"], ["A3", "C4", "E4"]), Gm=("G1", ["F3", "Bb3", "D4", "A4"], ["Bb3", "D4", "F4"]), C7=("C2", ["E3", "Bb3", "D4", "A4"], ["Bb3", "D4", "E4"]), Dm=("D2", ["F3", "C4", "E4", "A4"], ["A3", "C4", "D4"]), Bb=("Bb1", ["F3", "A3", "D4", "G4"], ["A3", "D4", "F4"]), Bbm=("Bb1", ["F3", "Ab3", "Db4", "G4"], ["Ab3", "Db4", "G4"]), Am=("A1", ["G3", "C4", "E4", "B4"], ["G3", "C4", "E4"]), Db=("Db2", ["F3", "Ab3", "C4", "Eb4"], ["Ab3", "C4", "F4"]))
    P = spans(["F", "Dm", "Gm"], n1, 2, s1) + spans(["Bb", "Bbm", "Am"], n2, 2, s2) + [(b, d, c if b + d < s4 else "C7") for b, d, c in spans(["Dm", "Gm", "C7"], n3, 2, s3)] + [(b, min(d, e4 - b), c if b + d < e4 else "C7") for b, d, c in spans(["F", "Gm", "F", "Gm"], n4 - 1, 2, s4)]
    G, O, L, V = [], [], [], []
    for b, d, c in P:
        lo, vo, ov = C[c]; r = midi(lo); k = ((b - [s for s, n in S if s <= b][-1]) // 2) % 2; L += [(b, r, .7, 88), (b + .75, r, .2, 52)] + ([(b + 1, r + 7 if r < 36 else r - 5, .7, 80), (b + 1.75, r + (7 if r < 36 else -5), .2, 54)] if d > 1 else [])
        for q, w, v in (((.0, .3, 66), (.75, .3, 74), (1.5, .4, 70)) if k == 0 else ((.25, .3, 62), (1, .3, 74), (1.75, .24, 62))): G += [(b + q + .006 * j, u, w, v + 3 * j) for j, u in enumerate(vo[:3])] if q < d - .1 else []
        G += [(b, r + 12, .8, 64)] + ([(b + 1, r + 19 if r < 36 else r + 7, .7, 58)] if d > 1 else []); O += [(b, u, d, 58) for u in ov]
    lo, vo, ov = C["F"]; L += [(e4, "F1", r4, 72)]; G += [(e4 + .035 * j, u, r4, 58) for j, u in enumerate(["F2", "C3", "A3", "D4", "G4"])]; O += [(e4, u, r4, 60) for u in ("A3", "D4", "G4")]; V += [(la4 + .33 * j, u, 3, 56 - 5 * j) for j, u in enumerate(("D5", "G5"))]
    M = fit([(0, "C5", .75, 82), (.75, "E5", .5, 74), (1.25, "G5", 1.0, 96), (2.5, "F5", .25, 70), (2.75, "E5", .5, 78), (3.25, "C5", .75, 80), (4.5, "D5", .5, 74), (5, "A4", 1, 82)], n1, 6, s1) + fit([(.25, "D5", .5, 76), (.75, "F5", 1, 88), (2, "Db5", .75, 82), (2.75, "F5", .5, 74), (3.25, "E5", .75, 84), (4.25, "G5", .75, 86)], n2, 5, s2) + fit([(0, "A5", .75, 94), (.75, "F5", .5, 78), (1.25, "E5", .75, 82), (2.25, "D5", .25, 70), (2.5, "F5", .5, 80), (3, "A5", .75, 90), (4, "G5", .5, 84), (4.5, "Bb5", .5, 86)], n3, 5, s3)
    M += fit([(.5, "C5", .25, 74), (.75, "E5", .5, 78), (1.25, "G5", .75, 92), (2.25, "F5", .25, 74), (2.5, "D5", .5, 78), (3, "C5", .5, 80), (3.5, "D5", .25, 74), (3.75, "E5", .25, 78), (4, "G5", .75, 88), (4.75, "E5", .25, 80)], max(1, n4 - 1), 5, s4) + [(e4, "F5", la4 - e4, 66), (la4, "A5", 9, 62)]
    ns = notes(m, M, .93); m.play("lead", PRG["rhodes"], [(t, midi(p) - 12, d, v - 12) for t, p, d, v in ns], gain=-3, human=.012); m.play("lead", PRG["vibes"], [(t, p, d + .15, v - 16) for t, p, d, v in ns], human=.012, seed=7)   # 歌はヴィブラフォンとローズ（口笛はやめた）; m.play("vib", PRG["vibes"], [(t + .02, midi(p) - 12, d, v - 8) for t, p, d, v in ns if False and not any(m.b(b) < t + d and t < m.b(b + w) and abs(midi(u) - midi(p) + 12) == 1 for b, u, w, _ in O)] + notes(m, V), human=.008)
    m.play("gtr", PRG["nylon"], notes(m, G), human=.007); m.play("bass", PRG["upright"], notes(m, L), human=.007); m.play("organ", PRG["organ"], notes(m, O, .97), cc=[(0, 11, 90), (c2, 11, 104), (m.D, 11, 96)], human=.01); H = []
    for i, (s, n) in enumerate(S):
        for k in range(n):
            b = s + k
            if b == e4: H += [(b, KIT["ride"], 34)]; break
            H += [(b + .25 * j, KIT["shaker"] if i != 1 else KIT["cabasa"], (48, 22, 36, 26)[j] + (k * 5 + j * 3) % 9) for j in range(4)] + [(b, KIT["kick"], 78), (b + .75, KIT["kick"], 48)] + [(b + q, KIT["stick"], 52) for q in {0: (0, .75), 1: (.5,), 2: (.5,), 3: (.25,)}[k % 4]] + ([(b + .5, KIT["oconga"], 40)] if k % 4 == 3 else []) + ([(b, KIT["ride"], 34)] if i >= 2 and k % 2 == 0 else [])
        if i in (0, 1): H += [(s + n - .25, KIT["lconga"], 56)]
    m.kit("drums", [(m.b(b), k, v) for b, k, v in H if m.b(b) < m.D - .05], kit=40); AL = ["gtr", "organ", "bass", "lead", "vib", "drums"]; gap(m, AL, c3, B * .4); close(m, AL, .75); ride(m, ["gtr", "drums"], [(c1 - .05, 0), (c1, -2), (c2 - .1, 0), (c2, .5), (c3, 1)])
    # 効果音：マリンバの低い音・ハープの流れ・栓・瀬戸物だけ。円盤の滑る音・定規のバネ・きしみ・風切りは全部やめた（2026-12-25、「悪目立ち・うるさい」と言われたため）
    m.bus("land", "sfx", level=-29, fx=[pb.HighpassFilter(70), pb.LowpassFilter(5000)], send={"room": -12, "plate": -15}, duck=-2); m.bus("cue", "sfx", level=-30, fx=[pb.HighpassFilter(40), pb.LowpassFilter(4500)], send={"room": -12, "plate": -15}, duck=-2); HA = [(b, d, C[c][1]) for b, d, c in P] + [(e4, 9, C["F"][1])]; la = [None]; mb, hp = [], []
    def mar(t, p, v, L=.5): la[0] = snap(m, HA, t, p, la[0]); mb.append((t, la[0], L, v))
    for i, t in enumerate(m.evs("fly")): mark(m, t, "harp"); i % 6 == 0 and hp.extend((t + .075 * j, snap(m, HA, t, midi("C6") - 4 * j), .7, 54 - 4 * j) for j in range(4))      # 落ちていく人：ハープが短く四音降りる
    for i, t in enumerate(m.evs("land")): mark(m, t, "marimba"); i % 6 == 0 and mar(t, ("F3", "C4")[(i // 6) % 2], 70)
    for k in ("zoom_in", "cut_open", "zoom_out"): mark(m, m.ev(k)[0], "music")
    N = m.evs("block"); q = max(1, len(N) // 6)
    for i, t in enumerate(N): u = i / max(1, len(N) - 1); mark(m, t, "marimba"); i % q == 0 and mar(t, int(57 + 17 * u), 56 + int(14 * u), .35)       # 詰まるほど昇る六音
    for i, t in enumerate(m.evs("comet")): mark(m, t, "harp"); i % 4 == 0 and t < c3 - .3 and hp.extend((t + .11 * j, snap(m, HA, t, midi("E6") - 4 * j - i // 2), .7, 52 - 3 * j) for j in range(5))
    for i, t in enumerate(m.evs("comet_land")): mark(m, t, "marimba"); i % 5 == 0 and mar(t, ("A3", "F4")[(i // 5) % 2], 66)
    a, z = m.ev("open"); hit(m, "cue", "cork", c3, -7, 0, .8); m.put("cue", thump(88, 43.65, .7, 1.1), c3, -4); mark(m, a, "cork")
    t = m.ev("bowl"); hit(m, "land", "r08_bowl1", t, -11, -.4, .9, fade=(.002, .25)); mar(t, "A4", 60, .8); mark(m, t, "bowl"); t = m.ev("equal"); mark(m, t, "marimba"); mb += [(t + j * B / 4, "C5", .5, 70) for j in (0, 1)]
    m.play("land", PRG["marimba"], mb, human=0); m.play("land", PRG["harp"], hp, gain=-3, human=.005)
    m.master = dict(voice_space=("room", -20), target=-14)
