"""R09 調査報道。証拠 → 比較 → 仕組み → 結論。曲は全部オリジナル。
A 調査報道のキャスター＝ピアノの旋律と 3-3-2 の反復、チェロ合奏の刻み／写真機・判子・頁　B 記者の取材メモ＝指で弾く低音・ブラシ・ビブラフォンの夜の小編成／活字の打鍵・写真機　C 記録映画＝マリンバの反復、ナイロン弦のギターと弦の合奏、終盤にハープ／写真を置く・頁・木の音
2026-12-25 試聴後の作り直し：ペン・鉛筆・マッチ・テープ・紙の擦れ・風切り・常時の打鍵と秒針・振り物を外した。印や線や丸は曲の音で描き、紙は低く丸めた短い空気の動き 2 回だけ。金管と木管の独奏はやめた。
曲は「場面 → 2 拍の小節（cell）」で組む。拍の数が変わっても、場面の終わりは半終止、最後の拍で終わる。"""
from engine import *


# ---------------------------------------------------------------- 楽譜の道具
class Sec:                                                # 場面ひとつ分の拍。変わり目の間を拍で等分する
    def __init__(s, a, z, beat): s.a, s.z, s.n = a, z, max(1, int(round((z - a) / beat))); s.u = (z - a) / s.n
    def __call__(s, b): return s.a + b * s.u


def secs(m): e = [0.0] + list(m.spec["cuts"]) + [m.D]; return [Sec(a, z, m.beat) for a, z in zip(e, e[1:])]


def line(cell, at, u, step=.5, vel=78, swing=0., legato=.94, acc=(6, 0, 3, 0), grace=.045):
    """'A4 - C5 .' → 音符。- のばす、. 休み、> 強く、~ 半音下の前打音、' 短く"""
    T = cell.split(); o = []; i = 0
    while i < len(T):
        k = T[i]
        if k in ".-": i += 1; continue
        n = 1
        while i + n < len(T) and T[i + n] == "-": n += 1
        s = k.lstrip(">~"); short = s.endswith("'"); s = s.rstrip("'"); b = i * step + (swing if (i % 2 and step == .5) else 0); t = at + b * u; d = n * step * u * (.45 if short else legato); v = vel + acc[i % len(acc)] + (12 if ">" in k else 0)
        if "~" in k: o.append((t - grace, midi(s) - 1, grace * 1.3, v - 16))
        o.append((t, s, d, v)); i += n
    return o


def cells(n, theme, half, size=2):
    """n 拍を size 拍の小節で埋める。最後は half（半終止）。余りの拍は埋め草（None）として返す"""
    k = max(1, n // size); seq = [theme[i % len(theme)] for i in range(k - 1)] + [half]; o = [(i * size, c) for i, c in enumerate(seq)]; r = n - k * size
    return o, ([(k * size, r)] if r > 0 else [])


def arch(notes, amount=10):                               # 句の山：真ん中へ向けて強く
    if not notes: return notes
    a, z = notes[0][0], notes[-1][0] + 1e-6; return [(t, p, d, v + amount * (np.sin((t - a) / (z - a) * np.pi) - .5)) for t, p, d, v in notes]


def swell(notes, lo=70, hi=112):                          # 息：長い音ほど膨らんで引く
    c = [(0, 11, lo)]
    for t, p, d, v in notes:
        if d > .3: c += [(t + d * f, 11, int(lo + (hi - lo) * np.sin(np.pi * min(1, .25 + f * .75)))) for f in np.linspace(0, .95, 9)]
        else: c.append((t, 11, int((lo + hi) / 2 + 8)))
    return sorted(c)


def hole(m, buses, a, z, depth=-34, rec=.012):            # 見せ場の前の抜き
    for b in buses: m.B[b]["ride"] = sorted(m.B[b]["ride"] + [(a - .03, 0), (a + .02, depth), (z - rec, depth), (z, 0)])


def curve(d, pts): t = np.arange(int(d * SR)) / SR; return np.interp(t, *zip(*pts))


def strike(m, bus, name, t, gain=0, pan=0, rate=1.0, cut=None, fade=(.002, .04)):      # 打つ音：最初の立ち上がりを t にぴたりと合わせる（いちばん大きい瞬間だと、余韻の長い音で早まる）
    x = np.abs(load_foley(name)).max(1); a, z = cut or (0, len(x) / SR); x = x[int(a * SR):int(z * SR)]; o = int(np.argmax(x > x.max() * .42)) / SR; b = max(0, o - .006); m.foley(bus, name, t - (o - b) / rate, gain, pan, rate, cut=(a + b, z), fade=fade)


def now(ch, t): return next((c for q, c in sorted(ch, reverse=True) if q <= t + .03), ch[0][1])      # その瞬間に鳴っている和音（見せ場の一打を曲に合わせる）


def drum(h): return [(t, KIT[k], v) for t, k, v in h]




def page(m, bus, a, z, gain=0, pan=0, name="p01_page2", hi=2400):      # 紙が動く：頁の録音の高い擦れを落とし、息のように入って消える短い空気だけにする
    x = load_foley(name); e = np.convolve((x ** 2).mean(1), np.ones(int(.05 * SR)), "same"); n = int(max(.22, min(.5, z - a)) * SR); c = max(0, min(len(x) - n, int(np.argmax(e)) - n // 3)); x = x[c:c + n]; x = signal.sosfiltfilt(signal.butter(2, [140, hi], "bandpass", fs=SR, output="sos"), x, axis=0); k = np.arange(len(x)) / len(x)
    m.put(bus, x / (np.sqrt((x ** 2).mean()) + 1e-9) * .1 * (np.sin(np.pi * k ** .7) ** 2)[:, None], a, gain, pan, hit="page")


def cue(m, bus, prog, notes, name, human=.003, **k):       # 出来事を曲の音で描く：弾いて、鳴らした瞬間を記録する
    m.play(bus, PRG[prog], notes, human=human, **k); m.hits += [(round(t, 3), name) for t in sorted({n[0] for n in notes})]


def pedal(ts, z): return [(0, 64, 127)] + [e for t in ts for e in ((max(.01, t - .03), 64, 0), (t + .05, 64, 127))] + [(z, 64, 0)]      # 和音が変わるたびに踏み替える


def tail(m, t, depth=-16):                                # 終わり：最後の一打のあと、全部の楽器を余韻だけ残して引く
    for b in m.B.values(): b["ride"] = sorted((b["ride"] or [(0, 0)]) + [(t + .3 * (m.D - t), 0), (m.D - .01, depth)])


def sweep(H, cd, a, z, n, lo, v, k=2):                    # 印・線・丸を描く手：その瞬間の和音を n 音で駆け上がる
    q = sorted({midi(x) % 12 for x in H[now(cd, a)][k - 1]}); p = [x for x in range(lo, lo + 48) if x % 12 in q][:n]; return [(a + (z - a) * i / n, x, .5, v - 10 + 10 * i / n) for i, x in enumerate(p)]


CELLO = [(36, "vcs_C2a", "vcs_C2b"), (40, "vcs_E2a", "vcs_E2b"), (42.95, "vcs_G2a", "vcs_G2b"), (49.93, "vcs_D3a", "vcs_D3c"), (53, "vcs_F3a", "vcs_F3a"), (57, "vcs_A3a", "vcs_A3b")]; _rs = {}      # 実際に鳴っている高さ（半音の小数）


def spiccato(m, bus, notes, gain=0):                       # 本物のチェロ合奏の短い弓（CC0 の録音）。GM 音源の作り物っぽさを隠す
    for i, (t, p, d, v) in enumerate(notes):
        p = midi(p); q = min(CELLO, key=lambda o: abs(o[0] - p)); k = (q[1 + i % 2], round(p - q[0], 2))
        if k not in _rs: x = load_foley(k[0]); x = signal.resample(x, int(len(x) / 2 ** (k[1] / 12))); e = np.abs(x).max(1); x = x[max(0, int(np.argmax(e > e.max() * .4)) - int(.010 * SR)):][: int(.5 * SR)].copy(); x[-int(.12 * SR):] *= np.linspace(1, 0, int(.12 * SR))[:, None]; _rs[k] = x / np.sqrt((x[: int(.15 * SR)] ** 2).mean()) * .1
        m.put(bus, _rs[k], max(0, t - .010), gain + 30 * math.log10(max(v, 20) / 110))


def tone(H, cd, t, i, lo=74): q = sorted({midi(x) % 12 for x in H[now(cd, t)][-1]}); return min(n for n in range(lo + 3 * i, lo + 3 * i + 13) if n % 12 in q)      # その瞬間の和音の音だけで、i が増えるほど上る（合図の鈴）


def seal(m, bus, t, gain=0, pan=0, rate=1.0): strike(m, bus, "p01_deskthud", t, gain, pan, .82 * rate); strike(m, bus, "p01_woodhit", t, gain - 9, pan, .85 * rate)      # 判子：机のやわらかい「とん」と木の柄


SHUT, CARD, TYPE = [f"r09_shut{i}" for i in (4, 2)], [f"r09_card{i}" for i in range(1, 8)], [f"p01_type{i}" for i in (1, 2, 3, 4, 5, 6)]


def fit(S, TH, HALF, start=0):                            # 場面 S を小節で埋める → [(拍, cell)], [(拍, 余り)]
    k = max(1, S.n // 2); seq = [TH[(start + i) % len(TH)] for i in range(k - 1)] + [HALF]; r = S.n - k * 2; return [(i * 2, c) for i, c in enumerate(seq)], ([(k * 2, r)] if r > 0 else [])


# ================================================================ A 調査報道のキャスター
def A(m):
    S = secs(m); ci, lb = m.ev("circle"), m.ev("label"); ck = m.ev("check"); mk = m.evs("marker"); nd = m.evs("node")
    H = {"Dm": ("D2", ["D4", "A4", "F4", "E4"], ["D3", "A3", "F4"]), "Bb": ("Bb1", ["D4", "Bb4", "F4", "A4"], ["D3", "Bb3", "F4"]), "Gm": ("G1", ["D4", "Bb4", "G4", "A4"], ["D3", "Bb3", "G4"]), "A7": ("A1", ["C#4", "A4", "E4", "G4"], ["E3", "A3", "G4"]), "F": ("F2", ["C4", "A4", "F4", "G4"], ["C3", "A3", "F4"]), "C": ("C2", ["E4", "C5", "G4", "D4"], ["E3", "C4", "G4"]), "Am": ("A1", ["C4", "A4", "E4", "B4"], ["C3", "A3", "E4"])}
    PART = [([("Dm", ">D5 - E5 F5"), ("Bb", ">F5 - E5 C5")], ("A7", "D5 - C#5 -"), .0), ([("Gm", ">D5 - F5 A5")], ("A7", "G5 - E5 C#5"), .35), ([("Dm", ">F5 - G5 A5"), ("Gm", ">Bb5 - A5 G5")], ("A7", "~A5 - G5 E5"), .7), ([("Bb", ">F5 - D5 F5"), ("C", ">G5 - E5 G5"), ("Am", "~A5 - G5 E5")], ("A7", "F5 - E5 C#5"), 1.0)]
    pn, lh, sp, tn, pd, dr, bell, cd = [], [], [], [], [], [], [], []

    def bar(S_, b, c, x, last=False):
        lo, os_, ch = H[c[0]]; t = S_(b); u = S_.u; v = 54 + 14 * x; cd.append((t, c[0]))
        for i in range(8):                                # 16 分の反復：3-3-2 の強弱
            j = [0, 1, 2, 0, 1, 2, 0, 3][i]; pn.append((S_(b + i / 4), os_[j], u * .3, v + (16 if i in (0, 3, 6) else -8) - (4 if i % 2 else 0)))
        lh.extend([(t, lo, u * .9, 74 + 14 * x), (t, midi(lo) + 12, u * .9, 62 + 14 * x), (S_(b + .75), midi(lo) + 12, u * .4, 50 + 14 * x), (S_(b + 1.5), midi(lo) + 7, u * .4, 54 + 14 * x)])
        for i in range(4): sp.append((S_(b + i / 2), midi(lo) + 12, u * .2, 70 + 18 * x + (14 if i == 0 else -8 * (i % 2))))
        if x > .5: sp.extend([(S_(b + q), midi(lo) + 12, u * .12, 52 + 18 * x) for q in (.25, .75, 1.25, 1.75)])
        pd.extend([(t, p, u * 2.02, 48 + 18 * x) for p in ch]); tn.extend(line(c[1], t, u, vel=74 + 14 * x, legato=1.03))
        dr.extend([(t, "kick", 62 + 20 * x), (S_(b + 1.5), "kick", 40 + 24 * x)] + ([(S_(b + 1), "stick", 48 + 16 * x), (S_(b + 1.75), "stick", 26 + 14 * x)] if x > 0 else []) + ([(S_(b + 1.25), "ltom", 40 + 22 * x), (S_(b + 1.75), "ltom2", 44 + 22 * x)] if x > .6 else []))
    for i, S_ in enumerate(S):
        th, half, x = PART[min(i, 3)]
        if i < len(S) - 1: B_, R_ = fit(S_, th, half)
        else:
            g = max(0, S_.n - 2); k = g // 2; B_ = [(2 * j + g % 2, (th + [half])[-(k - j)] if k <= 4 else th[j % 3]) for j in range(k)]; R_ = [(0, 1)] if g % 2 else []
        for b, c in B_: bar(S_, b, c, x)
        for b, k in R_:                                   # 余りの 1 拍：足踏みして次へ送る
            for j in range(k): lh.append((S_(b + j), "A1", S_.u * .8, 82)); pn.extend([(S_(b + j + q / 4), p, S_.u * .24, 62 + 8 * q) for q, p in enumerate(("A4", "C#5", "E5", "G5"))]); sp.extend([(S_(b + j + q / 4), "A2", S_.u * .16, 66 + 8 * q) for q in range(4)]); tn.append((S_(b + j), "E5", S_.u, 80)); dr.extend([(S_(b + j + q / 4), "ltom", 48 + 12 * q) for q in range(4)])
    L = S[-1]; f = L.n - 2; tn += [(L(f), "D5", L.u * 1.4, 88)]; pd += [(L(f), p, L.u * 1.5, 62) for p in ("D3", "A3", "F4")]; lh += [(L(f), "D2", L.u * .9, 88), (L(f), "D1", L.u * .9, 84)]; pn += [(L(f + q / 4), p, L.u * .3, 78 - 4 * q) for q, p in enumerate(("D4", "A4", "F4", "E4"))]
    e = L(f + 1); lh += [(e, p, 1.2, 88) for p in ("D1", "D2", "A2")]; pn += [(e + .010 * j, p, 1.2, 66) for j, p in enumerate(("D4", "F4", "A4"))]; pd += [(e, p, .9, 62) for p in ("D3", "A3", "F4")]; sp += [(e, "D2", .3, 84)]; dr += [(e, "kick", 74)]; tn.append((e, "D5", 1.2, 80))
    a = ci[0]; q = H[now(cd, a)][1]; bell += [(a, midi(q[0]) + 24, .6, 66), (a, midi(q[1]) + 12, .6, 54), (lb, tone(H, cd, lb, 2, 74), .5, 58)] + [(t, tone(H, cd, t, i, 80), .5, 56 + 5 * i) for i, t in enumerate(nd)] + [(t, tone(H, cd, t, i, 74), .5, 58 + 6 * i) for i, t in enumerate(m.evs("equal"))] + sweep(H, cd, *ci, 6, 74, 50) + [n for p, z in m.evs("ring") for n in sweep(H, cd, p, z, 4, 76, 46)]
    m.bus("piano", "music", level=-23.5, fx=[pb.HighpassFilter(180), pb.PeakFilter(420, -4, .8), pb.PeakFilter(1500, -3, .7), pb.LowpassFilter(7000)], send={"room": -13, "hall": -15}, pan=-.12, width=1.1, duck=-6); m.bus("low", "music", level=-22.5, fx=[pb.HighpassFilter(38), pb.LowpassFilter(3500), pb.Compressor(-20, 2.5, 12, 160)], send={"hall": -19}, duck=-3); m.bus("spic", "music", level=-23.5, fx=[pb.HighpassFilter(80), pb.PeakFilter(1800, 2, .8)], send={"room": -11, "hall": -15}, pan=.18, duck=-4)
    m.bus("tune", "music", level=-19, fx=[pb.HighpassFilter(160), pb.PeakFilter(420, -3, .8), pb.HighShelfFilter(3000, 4)], send={"hall": -10, "room": -14}, pan=.06, duck=-6); m.bus("sing", "music", level=-26.5, fx=[pb.HighpassFilter(180), pb.PeakFilter(1800, -2, .8), pb.LowpassFilter(6000)], send={"hall": -8}, width=1.3, duck=-6); m.bus("pad", "music", level=-28, fx=[pb.HighpassFilter(140), pb.LowpassFilter(5000)], send={"hall": -8}, duck=-6); m.bus("drums", "music", level=-28, fx=[pb.HighpassFilter(45), pb.LowpassFilter(3500)], send={"room": -11, "hall": -17}, duck=-3); m.bus("bell", "music", level=-27, fx=[pb.HighpassFilter(400), pb.LowpassFilter(9000)], send={"hall": -7}, pan=.3)
    tn.sort(); m.play("piano", PRG["grand"], pn, human=.004); m.play("low", PRG["grand"], lh, human=.004, cc=[(0, 64, 0)]); spiccato(m, "spic", sp); m.play("spic", PRG["contrabass"], [(t, midi(p) - 12 if midi(p) > 45 else midi(p), d * 1.2, v) for t, p, d, v in sp], human=.006, gain=-10); m.play("tune", PRG["grand"], arch(tn, 8) + [(t, midi(p) + 12, d, v - 24) for t, p, d, v in arch(tn, 8)], human=.010, cc=pedal([t for t, _ in cd], m.D)); m.play("sing", PRG["slowstr"], [(t, midi(p) - 12, d * 1.05, v * .8) for t, p, d, v in tn], cc=swell(tn, 60, 112), human=.02); m.play("pad", PRG["slowstr"], pd, human=.02); m.kit("drums", drum(dr), kit=48, human=.004); cue(m, "bell", "celesta", bell, "celesta")
    band = ["piano", "low", "spic", "tune", "sing", "pad", "drums"]
    if S[1].a + S[1].u * .8 < a: hole(m, band, a - .4 * S[1].u, a, -24)
    if ck[0] - S[-1].a > S[-1].u * 1.2: hole(m, band, ck[0] - .25 * S[-1].u, ck[0], -20)
    m.bus("hit", "music", level=-24.5, fx=[pb.HighpassFilter(32), pb.LowpassFilter(3500)], send={"hall": -11}, duck=-2)
    for t, v in ((a, 92), (ck[0], 84)): r = midi(H[now(cd, t)][0]); r2 = r + 12 if r < 38 else r; m.play("hit", PRG["timpani"], [(t, r2, 1.2, v)]); m.play("hit", PRG["grand"], [(t, r2 - 12, 1.4, v), (t, r2, 1.4, v - 6), (t, r2 + 12, 1.2, v - 14)])

    # 実音：写真機 2 回、判子、頁 2 回だけ。印・丸・線は鉄琴（チェレスタ）とピアノが描く
    m.bus("cam", "sfx", level=-29, fx=[pb.HighpassFilter(110), pb.LowShelfFilter(260, 4), pb.LowpassFilter(3200), pb.LowpassFilter(4500)], send={"room": -11, "hall": -18}); m.bus("desk", "sfx", level=-27, fx=[pb.HighpassFilter(48), pb.LowpassFilter(2600)], send={"room": -11, "hall": -17}); m.bus("paper", "sfx", level=-28, send={"room": -9})
    for i, t in enumerate(m.evs("photo")): strike(m, "cam", SHUT[i % 2], t, -2 * i, -.4 + .8 * i, .95 - .06 * i)
    for i, t in enumerate(nd): seal(m, "desk", t, -5 + i, -.3 + .1 * i, 1.0 + .05 * i)
    seal(m, "desk", ck[0], 0, 0, .9); p, q = m.ev("sheets_out"); page(m, "paper", p, q, 0, -.3); p, q = m.ev("sheet_in"); page(m, "paper", p, q, 0, .3, "p01_page1")
    cue(m, "low", "grand", [(t, midi(H[now(cd, t)][0]) + 24 - 5 * i, .5, 62) for i, t in enumerate(m.evs("unknown"))], "low piano")
    tail(m, e)
    m.master = dict(voice_space=("studio", -23), target=-14.5)


# ================================================================ B 記者の取材メモ
def B(m):
    S = secs(m); ci, lb = m.ev("circle"), m.ev("label"); ck = m.ev("check"); mk = m.evs("marker"); nd = m.evs("node"); sw = .17
    # 低音の歩き方（2 拍ぶん）、和音の殻、旋律
    H = {"Cm": (("C2", "Eb2"), ["Eb3", "Bb3", "D4"]), "F7": (("F2", "A2"), ["Eb3", "A3", "D4"]), "Ab": (("Ab1", "C2"), ["G3", "C4", "Eb4"]), "G7": (("G1", "B1"), ["F3", "B3", "Eb4"]), "Dm7b5": (("D2", "F2"), ["C3", "Ab3", "F4"]), "Bb7": (("Bb1", "D2"), ["Ab3", "D4", "G4"]), "Eb": (("Eb2", "G2"), ["G3", "D4", "F4"])}
    TH = [("Cm", ". >G4 ~Eb5 D5"), ("F7", "C5 - A4' C5"), ("Dm7b5", ". Ab4 C5 >F5"), ("Eb", "D5 - Bb4' G4"), ("Ab", ". C5 >Eb5 G5")]; HALF = ("G7", "F5 Eb5' >B4 -"); HALF2 = ("G7", ". Ab4 >B4 D5")
    tp, wb, gt, dr, cd = [], [], [], [], []

    def bar(S_, b, c, vel=0, tune=True):
        (r1, r2), sh = H[c[0]]; t = S_(b); u = S_.u; cd.append((t, c[0])); wb.extend([(t, r1, u * .9, 92 + vel), (S_(b + 1), r2, u * .82, 84 + vel), (S_(b + 1.5 + sw), None, u * .22, 54 + vel)])
        gt.extend([(S_(b + q) + j * .006, p, d, v + vel - 3 * j) for q, d, v in ((.5 + sw, u * .16, 60), (1.5 + sw * .8, u * .3, 52)) for j, p in enumerate(sh)][: 6 if b % 4 else 3])
        dr.extend([(S_(b), "ride", 50), (S_(b + 1), "ride", 62), (S_(b + 1.5 + sw), "ride", 40), (S_(b + 1), "pedal", 60), (S_(b), "kick", 34), (S_(b + .5 + sw), "snare2", 24), (S_(b + 1.5 + sw), "snare2", 34 if b % 4 else 20)])
        if tune: tp.extend(line(c[1], t, u, vel=84 + vel, swing=sw, legato=.9))
    for i, S_ in enumerate(S):
        if i < len(S) - 1:
            B_, R_ = fit(S_, TH, HALF if i % 2 else HALF2, start=[0, 3, 4][min(i, 2)])
            for b, c in B_: bar(S_, b, c, vel=[0, 0, 5][min(i, 2)], tune=i > 0 or b > 0 or S_.n <= 2)
        else:
            g = S_.n - 2; k = g // 2; o = g % 2; R_ = [(0, 1)] if o else []; seq = ([TH[2], HALF] if k == 2 else [HALF] if k == 1 else [TH[j % 5] for j in range(k - 2)] + [TH[2], HALF]) if k else []
            for j, c in enumerate(seq): bar(S_, o + 2 * j, c, vel=2)
        for b, k in R_:
            for j in range(k): wb.append((S_(b + j), "G1", S_.u * .8, 92)); gt.extend([(S_(b + j + .5 + sw) + .006 * q, p, S_.u * .2, 64) for q, p in enumerate(H["G7"][1])]); dr.extend([(S_(b + j + q / 3), "snare2", 34 + 14 * q) for q in range(3)] + [(S_(b + j), "ride", 58)]); tp.extend(line("D5 >B4", S_(b + j), S_.u, vel=78, swing=sw))
    L = S[-1]; f = L.n - 2; tp += line(". G4", L(f), L.u, vel=78, swing=sw) + [(L(f + 1), "C5", 1.2, 84)]; wb += [(L(f), "C2", L.u * .8, 90), (L(f + .5 + sw), "G1", L.u * .25, 72), (L(f + 1), "C2", 1.0, 94)]; gt += [(L(f + 1) + .014 * j, p, 1.0, 66) for j, p in enumerate(("Eb3", "A3", "D4", "G4"))]; dr += [(L(f), "ride", 54), (L(f + .5 + sw), "snare2", 40), (L(f + 1), "kick", 56), (L(f + 1), "ride", 58)]
    a = ci[0]; wb.sort(key=lambda n: n[0])
    for i, (t, p, d, v) in enumerate(wb):                 # 小節の終わりの短い音は、次の根音へ半音で近づく
        if p is None: q = midi(wb[i + 1][1]) if i + 1 < len(wb) else 36; wb[i] = (t, q + (1 if midi(wb[i - 1][1]) >= q else -1), d, v)
    m.bus("vib", "music", level=-20, fx=[pb.HighpassFilter(200), pb.PeakFilter(900, -2, .8), pb.HighShelfFilter(4000, 2)], send={"plate": -11, "room": -13}, pan=.16, duck=-6); m.bus("dbl", "music", level=-24, fx=[pb.LowpassFilter(5000)], send={"plate": -12}, pan=-.05, duck=-6); m.bus("bass", "music", level=-20.5, fx=[pb.HighpassFilter(42), pb.LowpassFilter(4200), pb.PeakFilter(800, 2.5, .8), pb.Compressor(-20, 3, 14, 120)], send={"room": -14}, duck=-3)
    m.bus("gtr", "music", level=-24.5, fx=[pb.HighpassFilter(150), pb.LowpassFilter(4500)], send={"room": -11, "plate": -15}, pan=-.35, duck=-6); m.bus("drums", "music", level=-26.5, fx=[pb.HighpassFilter(60), pb.LowpassFilter(9000)], send={"room": -9}, pan=.1, width=1.6, duck=-4)
    tp.sort(); m.play("vib", PRG["vibes"], [(t, midi(p) + (12 if midi(p) < 65 else 0), d * 1.25, v) for t, p, d, v in arch(tp, 8)], human=.011); m.play("dbl", PRG["jazzgtr"], [(t, midi(p) - 12, d, v * .8) for t, p, d, v in tp], human=.009); m.play("bass", PRG["upright"], wb, human=.007); m.play("gtr", PRG["rhodes"], gt, human=.010); m.kit("drums", drum(dr), kit=40, human=.006)
    band = ["vib", "dbl", "bass", "gtr", "drums"]
    if S[1].a + S[1].u * .8 < a: hole(m, band, a - .5 * S[1].u, a, -24)
    if ck[0] - S[-1].a > S[-1].u * 1.2: hole(m, ["vib", "dbl", "gtr", "drums"], ck[0] - .3 * S[-1].u, ck[0], -20)
    m.bus("hit", "music", level=-24.5, fx=[pb.HighpassFilter(38), pb.LowpassFilter(5000)], send={"plate": -12}, duck=-3)
    for t, v in ((a, 88), (ck[0], 80)): m.play("hit", PRG["grand"], [(t + .004 * j, p, 1.1, v - 3 * j) for j, p in enumerate([midi(H[now(cd, t)][0][0]) - (12 if midi(H[now(cd, t)][0][0]) > 38 else 0), H[now(cd, t)][0][0]] + H[now(cd, t)][1] + [midi(H[now(cd, t)][1][1]) + 12])])

    # 出来事は曲の音で：印＝低いピチカート、一致＝ビブラフォン、丸と線＝ギターの駆け上がり
    m.bus("say", "music", level=-24, fx=[pb.HighpassFilter(120), pb.LowpassFilter(7000)], send={"room": -11, "plate": -14}, pan=-.12, duck=-6); cue(m, "say", "vibes", [(t, tone(H, cd, t, i, 72), .6, 60 + 6 * i) for i, t in enumerate(m.evs("equal"))] + [(t, tone(H, cd, t, i, 72), .7, 64 + 5 * i) for i, t in enumerate(nd)], "vibraphone")
    cue(m, "say", "pizz", [n for p, q in [ci] + m.evs("ring") for n in sweep(H, cd, p, q, 4, 55, 68)] + [(p, tone(H, cd, p, 0, 50), .4, 58) for p, _ in m.evs("marker")] + [(t, tone(H, cd, t, 1 - i, 46), .5, 72) for i, t in enumerate(m.evs("unknown"))], "pizzicato")
    # 実音：写真機 2 回、題札の活字 3 打、判子、頁 2 回
    m.bus("cam", "sfx", level=-29, fx=[pb.HighpassFilter(110), pb.LowShelfFilter(260, 4), pb.LowpassFilter(3200), pb.LowpassFilter(4500)], send={"room": -10}); m.bus("key", "sfx", level=-28, fx=[pb.HighpassFilter(110), pb.LowShelfFilter(300, 3), pb.LowpassFilter(3400)], send={"room": -10}, pan=.3); m.bus("desk", "sfx", level=-28, fx=[pb.HighpassFilter(55), pb.LowpassFilter(2600)], send={"room": -11}); m.bus("paper", "sfx", level=-28, send={"room": -9})
    for i, t in enumerate(m.evs("photo")): strike(m, "cam", SHUT[(i + 1) % 2], t, -2 * i, -.4 + .8 * i, 1.0)
    for k in range(3): strike(m, "key", TYPE[(k * 2 + 1) % 6], lb + k * S[1].u / 4, -2 * k, 0, .8 + .03 * k)
    seal(m, "desk", ck[0], 0, 0, 1.0); p, q = m.ev("sheets_out"); page(m, "paper", p, q, 0, -.3, "p01_page3"); p, q = m.ev("sheet_in"); page(m, "paper", p, q, 0, .3)
    tail(m, L(f + 1))
    m.master = dict(voice_space=("room", -22), target=-14.5)


# ================================================================ C 女性のドキュメンタリー
def C(m):
    S = secs(m); ci, lb = m.ev("circle"), m.ev("label"); ck = m.ev("check"); mk = m.evs("marker"); nd = m.evs("node")
    H = {"Gm": ("G2", ["G3", "D4", "A4", "Bb4"], ["Bb3", "D4", "A4"]), "Eb": ("Eb2", ["G3", "D4", "Bb4", "F4"], ["Bb3", "D4", "G4"]), "Cm": ("C2", ["G3", "Eb4", "Bb4", "D4"], ["Bb3", "Eb4", "G4"]), "D7": ("D2", ["F#3", "D4", "A4", "C5"], ["A3", "C4", "F#4"]), "Bb": ("Bb1", ["F3", "D4", "A4", "C5"], ["Bb3", "D4", "F4"]), "F": ("F2", ["A3", "E4", "G4", "C5"], ["A3", "C4", "G4"]), "Am": ("A1", ["G3", "Eb4", "A4", "C5"], ["A3", "Eb4", "G4"])}
    PART = [([("Gm", "~D5 - - Bb4"), ("Eb", "D5 - C5 G4")], ("D7", "A4 - - C5"), 0), ([("Cm", "~Eb5 - D5 Bb4")], ("D7", "C5 - A4 F#4"), .4), ([("Eb", "~G5 - F5 D5"), ("Bb", "F5 - D5 C5")], ("Am", "Eb5 - C5 A4"), .7), ([("Eb", "~D5 - G5 F5"), ("F", "~E5 - C5 A4"), ("Cm", "Eb5 - D5 C5")], ("D7", "~A4 - C5 F#5"), 1)]
    ma, vb, st, eh, bs, pc, cd, hp, hi = [], [], [], [], [], [], [], [], []

    def bar(S_, b, c, x):
        lo, os_, ch = H[c[0]]; t = S_(b); u = S_.u; cd.append((t, c[0]))
        for i in range(8):                                # 3-3-2 の反復。右手と左手が半拍ずれて編み合う
            ma.append((S_(b + i / 4), os_[[0, 2, 1, 0, 3, 1, 0, 2][i]], u * .4, 58 + 10 * x + (18 if i in (0, 3, 6) else 0) - 5 * (i % 2)))
            if x > 0 and i in (1, 4, 7) or x > .6 and i in (2, 5): vb.append((S_(b + i / 4), midi(os_[[1, 2, 3, 2, 1, 3, 2, 3][i]]) + 12, u * .6, 44 + 14 * x))
        st.extend([(t, p, u * 2.04, 54 + 16 * x) for p in ch]); bs.extend([(t, lo, u * 1.4, 78 + 10 * x), (S_(b + 1.5), midi(lo) + (12 if midi(lo) < 40 else 0), u * .45, 58 + 10 * x)]); eh.extend(line(c[1], t, u, vel=76 + 10 * x, legato=1.03)); pc.extend([(t, "ltom", 40 + 16 * x), (S_(b + 1.5), "ltom", 30 + 16 * x)] if x > .3 else [])
        if x == 1: hp.extend([(S_(b + i / 4), midi(sorted(ch, key=midi)[i % 3]) + 12 * (1 + i // 3), u * .8, 50 + 2 * i) for i in range(8)]); hi.extend([(t0, midi(p) + 12, d, v - 14) for t0, p, d, v in line(c[1].replace("~", ""), t, u, vel=74, legato=1.05)])      # 結論：ハープが加わり、弦が一段上で歌う
    for i, S_ in enumerate(S):
        th, half, x = PART[min(i, 3)]
        if i < len(S) - 1: B_, R_ = fit(S_, th, half)
        else: g = max(0, S_.n - 2); k = g // 2; B_ = [(2 * j + g % 2, (th + [half])[-(k - j)] if k <= 4 else th[j % 3]) for j in range(k)]; R_ = [(0, 1)] if g % 2 else []
        for b, c in B_: bar(S_, b, c, x)
        for b, k in R_:
            for j in range(k): ma.extend([(S_(b + j + q / 4), p, S_.u * .4, 64 + 5 * q) for q, p in enumerate(("F#3", "D4", "A4", "C5"))]); bs.append((S_(b + j), "D2", S_.u * .9, 78)); st.extend([(S_(b + j), p, S_.u * 1.03, 62) for p in H["D7"][2]]); eh.append((S_(b + j), "D5", S_.u, 74))
    L = S[-1]; f = L.n - 2; eh.append((L(f), "G4", L.u * 1.5, 80)); st += [(L(f), p, L.u * 1.6, 62) for p in ("Bb3", "D4", "A4")]; bs += [(L(f), "G1", L.u * 1.5, 88)]; ma += [(L(f + q / 4), p, .4, 70 - 4 * q) for q, p in enumerate(("G3", "A4", "D4", "Bb4"))]; e = L(f + 1); ma += [(e + .014 * j, p, .8, 72) for j, p in enumerate(("G2", "D3", "Bb3", "D4"))]; hp += [(e + .03 * j, p, 1.4, 66) for j, p in enumerate(("G3", "D4", "Bb4", "D5", "G5"))]; vb += [(e + .1, "D6", 1.2, 54)]; bs.append((e, "G1", 1.2, 82)); eh.append((e, "Bb4", 1.2, 68)); st += [(e, p, .9, 58) for p in ("Bb3", "D4", "G4")]
    a = ci[0]; ck2 = sweep(H, cd, *ci, 6, 67, 60, 3) + [n for p, q in m.evs("ring") for n in sweep(H, cd, p, q, 4, 67, 54, 3)]; vb += [(t, tone(H, cd, t, i, 79), .6, 74) for i, t in enumerate(nd)] + [(t, tone(H, cd, t, i, 74), .5, 66) for i, t in enumerate(m.evs("equal"))] + [(lb, tone(H, cd, lb, 2, 72), .7, 60)]
    m.bus("mar", "music", level=-20.5, fx=[pb.HighpassFilter(90), pb.PeakFilter(300, -4, .8), pb.HighShelfFilter(3000, 4)], send={"studio": -10, "hall": -17}, pan=-.22, width=1.15, duck=-6); m.bus("vib", "music", level=-26, send={"hall": -8}, pan=.35, duck=-6); m.bus("str", "music", level=-25, fx=[pb.HighpassFilter(150), pb.LowpassFilter(7000)], send={"hall": -7}, width=1.2, duck=-6); m.bus("horn", "music", level=-21, fx=[pb.HighpassFilter(140), pb.HighShelfFilter(3000, 3)], send={"hall": -10, "room": -14}, pan=.12, duck=-6); m.bus("sing", "music", level=-26.5, fx=[pb.HighpassFilter(200), pb.PeakFilter(1800, -2, .8), pb.LowpassFilter(6500)], send={"hall": -8}, width=1.3, duck=-6); m.bus("harp", "music", level=-25, fx=[pb.HighpassFilter(160)], send={"hall": -9}, pan=.28, duck=-6); m.bus("bass", "music", level=-24, fx=[pb.HighpassFilter(40), pb.PeakFilter(160, -3, .8), pb.LowpassFilter(3500), pb.Compressor(-20, 2.5, 15, 160)], send={"room": -16}, duck=-3); m.bus("perc", "music", level=-29, send={"room": -10}, pan=-.1, duck=-4)
    eh.sort(); m.play("mar", PRG["marimba"], ma, human=.004); cue(m, "vib", "vibes", vb, "vibraphone", human=.005); m.play("str", PRG["slowstr"], st, human=.02); m.play("horn", PRG["nylon"], [(t, p, d * 1.3, v + 8) for t, p, d, v in arch(eh, 8)], human=.012); m.play("sing", PRG["slowstr"], [(t, midi(p) - 12, d * 1.05, v * .8) for t, p, d, v in eh] + hi, cc=swell(eh, 62, 110), human=.02); cue(m, "harp", "harp", hp + ck2, "harp"); m.play("bass", PRG["upright"], bs, human=.006); m.play("bass", PRG["contrabass"], [(t, p, d, v * .6) for t, p, d, v in bs], gain=-3); m.kit("perc", drum(pc), kit=48)
    band = ["mar", "vib", "str", "horn", "bass", "perc"]
    if S[1].a + S[1].u * .8 < a: hole(m, ["mar", "horn", "sing", "bass", "perc", "str"], a - .4 * S[1].u, a, -24)
    if ck[0] - S[-1].a > S[-1].u * 1.2: hole(m, ["mar", "horn", "perc", "harp"], ck[0] - .25 * S[-1].u, ck[0], -20)
    m.bus("hit", "music", level=-24, fx=[pb.HighpassFilter(36)], send={"hall": -9}, duck=-3)
    for t, v in ((a, 86), (ck[0], 78)): h = H[now(cd, t)]; r = midi(h[0]); m.play("hit", PRG["timpani"], [(t, r + 12 if r < 36 else r, 1.4, v)]); m.play("hit", PRG["pizz"], [(t, p, .6, v) for p in [r, r + 12] + h[1][:3]]); m.play("hit", PRG["marimba"], [(t, p, .6, v - 10) for p in h[1][:2]])

    # 実音：写真を机に置く、頁、木の音。印・丸はハープとビブラフォン
    m.bus("desk", "sfx", level=-27, fx=[pb.HighpassFilter(55), pb.LowpassFilter(2800)], send={"studio": -11, "hall": -18}); m.bus("paper", "sfx", level=-28, send={"studio": -9})
    for i, t in enumerate(m.evs("photo")): strike(m, "desk", "p01_deskthud", t, -1 - i, -.3 + .6 * i, 1.0 - .08 * i); strike(m, "desk", CARD[2 + 3 * i], t, -10, -.3 + .6 * i, .7)
    for i, t in enumerate(nd): strike(m, "desk", "p01_woodhit", t, -4 + i, -.3, .8 + .08 * i)
    strike(m, "desk", "p01_deskthud", ck[0], 0, 0, .8); p, q = m.ev("sheets_out"); page(m, "paper", p, q, 0, -.3, "p01_page1"); p, q = m.ev("sheet_in"); page(m, "paper", p, q, 0, .3, "p01_page3")
    cue(m, "hit", "pizz", [(t, midi(H[now(cd, t)][0]) + 12 - 5 * i + (12 if i else 0), .5, 70) for i, t in enumerate(m.evs("unknown"))], "pizzicato")
    tail(m, e)
    m.master = dict(voice_space=("studio", -22), target=-15)
