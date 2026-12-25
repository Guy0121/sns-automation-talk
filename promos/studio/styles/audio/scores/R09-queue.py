"""R09 調査報道。証拠 → 比較 → 仕組み → 結論。印・紙・写真・判子が画面の動きと同時に鳴る。曲は全部オリジナル。
A 調査報道のキャスター＝ピアノの反復（3-3-2）と低弦の刻み、弦の長い旋律／写真機・赤ペン・判子　B 記者の取材メモ＝指で弾く低音と弱音トランペットのジャズ／タイプライターが打楽器、マッチ、はがすテープ　C 記録映画＝マリンバの反復と弦の持続、イングリッシュホルン／資料の頁・写真を置く・時計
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




def glide(m, bus, name, a, z, gain=0, pan=0, rate=1.0, cut=None, rev=False, fade=(.012, .07)):      # 続く動きの音：頭の無音を捨て、いちばん鳴っている所を a から z までぴったり伸ばす。大きさも揃える
    x = load_foley(name); x = x[int(cut[0] * SR):int(cut[1] * SR)] if cut else x; x = x[::-1] if rev else x; x = signal.resample(x, int(len(x) / rate)) if rate != 1 else x; d = max(.14, z - a); lv = lambda y: np.sqrt(np.convolve((y ** 2).mean(1), np.ones(240) / 240, "same"))
    e = lv(x); on = np.where(e > .12 * e.max())[0]; x = x[on[0]:on[-1] + 1]; w = int(d * SR * 1.5)
    if len(x) > w: c = np.cumsum((x ** 2).sum(1)); i = int(np.argmax(c[w:] - c[:-w])); x = x[i:i + w]
    while len(x) < d * SR / 1.7: x = np.concatenate([x, x[::-1]])
    y = pb.time_stretch(x.T.astype(np.float32), SR, stretch_factor=len(x) / SR / (d + .03), high_quality=True).T.astype(float); e = lv(y); y = y[max(0, int(np.argmax(e > .12 * e.max())) - 96):][: int(d * SR)]; y = y / lv(y).max() * .2; k = np.arange(len(y)) / SR
    m.put(bus, y * (np.minimum(1, k / fade[0]) * np.minimum(1, (k[-1] - k) / fade[1]))[:, None], a, gain, pan, hit=name)


def spread(m, bus, name, t, gain, dur, rate=1.0, w=.6, cut=None, fade=(.01, .06)): glide(m, bus, name, t, t + dur, gain, -w, rate, cut, fade=fade); glide(m, bus, name, t + .011, t + .011 + dur, gain - 1, w, rate * .96, cut, fade=fade)      # 左右二枚に同じ印：ごくわずかにずらして広げる


def round_pen(m, bus, name, a, z, gain=0, turns=1.0, wide=.7, rate=1.0, cut=None):       # ひと筆の丸：筆の音が左右を回る。頭の無音は捨て、描き始めと同時に鳴らす
    x = load_foley(name); x = x[int(cut[0] * SR):int(cut[1] * SR)] if cut else x; x = signal.resample(x, int(len(x) / rate)); lv = lambda y: np.sqrt(np.convolve((y ** 2).mean(1), np.ones(240) / 240, "same")); e = lv(x); x = x[int(np.argmax(e > .2 * e.max())):]; d = z - a + .05
    x = pb.time_stretch(x.T.astype(np.float32), SR, stretch_factor=len(x) / SR / d, high_quality=True).T.astype(float); e = lv(x); x = x[max(0, int(np.argmax(e > .2 * e.max())) - 96):]; x = x / lv(x).max() * .2; t = np.arange(len(x)) / len(x); q = np.sin(t * 2 * np.pi * turns - .9) * wide
    m.put(bus, x * np.stack([np.cos((q + 1) * np.pi / 4), np.sin((q + 1) * np.pi / 4)], 1) * 1.4 * (np.minimum(1, np.minimum(t / .02, (1 - t) / .1)) * (.75 + .25 * np.sin(t * np.pi)))[:, None], a, gain, 0, hit=name)


CELLO = [(36, "vcs_C2a", "vcs_C2b"), (40, "vcs_E2a", "vcs_E2b"), (42.95, "vcs_G2a", "vcs_G2b"), (49.93, "vcs_D3a", "vcs_D3c"), (53, "vcs_F3a", "vcs_F3a"), (57, "vcs_A3a", "vcs_A3b")]; _rs = {}      # 実際に鳴っている高さ（半音の小数）


def spiccato(m, bus, notes, gain=0):                       # 本物のチェロ合奏の短い弓（CC0 の録音）。GM 音源の作り物っぽさを隠す
    for i, (t, p, d, v) in enumerate(notes):
        p = midi(p); q = min(CELLO, key=lambda o: abs(o[0] - p)); k = (q[1 + i % 2], round(p - q[0], 2))
        if k not in _rs: x = load_foley(k[0]); x = signal.resample(x, int(len(x) / 2 ** (k[1] / 12))); e = np.abs(x).max(1); x = x[max(0, int(np.argmax(e > e.max() * .4)) - int(.010 * SR)):][: int(.5 * SR)].copy(); x[-int(.12 * SR):] *= np.linspace(1, 0, int(.12 * SR))[:, None]; _rs[k] = x / np.sqrt((x[: int(.15 * SR)] ** 2).mean()) * .1
        m.put(bus, _rs[k], max(0, t - .010), gain + 30 * math.log10(max(v, 20) / 110))


def tone(H, cd, t, i, lo=74): q = sorted({midi(x) % 12 for x in H[now(cd, t)][2]}); return min(n for n in range(lo + 3 * i, lo + 3 * i + 13) if n % 12 in q)      # その瞬間の和音の音だけで、i が増えるほど上る（合図の鈴）


def seal(m, bus, t, gain=0, pan=0, rate=1.0): strike(m, bus, "p01_deskthud", t, gain, pan, .92 * rate); strike(m, bus, "p01_woodhit", t, gain - 7, pan, 1.05 * rate); strike(m, bus, "p01_type6", t, gain - 11, pan, .6 * rate)


SHUT, CARD, TYPE = [f"r09_shut{i}" for i in (4, 2, 3, 5, 6, 7)], [f"r09_card{i}" for i in range(1, 8)], [f"p01_type{i}" for i in (1, 2, 3, 4, 5, 6, 3, 8, 9)]


def fit(S, TH, HALF, start=0):                            # 場面 S を小節で埋める → [(拍, cell)], [(拍, 余り)]
    k = max(1, S.n // 2); seq = [TH[(start + i) % len(TH)] for i in range(k - 1)] + [HALF]; r = S.n - k * 2; return [(i * 2, c) for i, c in enumerate(seq)], ([(k * 2, r)] if r > 0 else [])


# ================================================================ A 調査報道のキャスター
def A(m):
    S = secs(m); ci, lb = m.ev("circle"), m.ev("label"); ck = m.ev("check"); mk = m.evs("marker"); nd = m.evs("node")
    H = {"Dm": ("D2", ["D4", "A4", "F4", "E4"], ["D3", "A3", "F4"]), "Bb": ("Bb1", ["D4", "Bb4", "F4", "A4"], ["D3", "Bb3", "F4"]), "Gm": ("G1", ["D4", "Bb4", "G4", "A4"], ["D3", "Bb3", "G4"]), "A7": ("A1", ["C#4", "A4", "E4", "G4"], ["E3", "A3", "G4"]), "F": ("F2", ["C4", "A4", "F4", "G4"], ["C3", "A3", "F4"]), "C": ("C2", ["E4", "C5", "G4", "D4"], ["E3", "C4", "G4"]), "Am": ("A1", ["C4", "A4", "E4", "B4"], ["C3", "A3", "E4"])}
    PART = [([("Dm", ">D5 - E5 F5"), ("Bb", ">F5 - E5 C5")], ("A7", "D5 - C#5 -"), .0), ([("Gm", ">D5 - F5 A5")], ("A7", "G5 - E5 C#5"), .35), ([("Dm", ">F5 - G5 A5"), ("Gm", ">Bb5 - A5 G5")], ("A7", "~A5 - G5 E5"), .7), ([("Bb", ">F5 - D5 F5"), ("C", ">G5 - E5 G5"), ("Am", "~A5 - G5 E5")], ("A7", "F5 - E5 C#5"), 1.0)]
    pn, lh, sp, tn, pd, dr, bell, cd = [], [], [], [], [], [], [], []

    def bar(S_, b, c, x, last=False):
        lo, os_, ch = H[c[0]]; t = S_(b); u = S_.u; v = 60 + 16 * x; cd.append((t, c[0]))
        for i in range(8):                                # 16 分の反復：3-3-2 の強弱
            j = [0, 1, 2, 0, 1, 2, 0, 3][i]; pn.append((S_(b + i / 4), os_[j], u * .3, v + (16 if i in (0, 3, 6) else -8) - (4 if i % 2 else 0)))
        lh.extend([(t, lo, u * .9, 74 + 14 * x), (t, midi(lo) + 12, u * .9, 62 + 14 * x), (S_(b + .75), midi(lo) + 12, u * .4, 50 + 14 * x), (S_(b + 1.5), midi(lo) + 7, u * .4, 54 + 14 * x)])
        for i in range(4): sp.append((S_(b + i / 2), midi(lo) + 12, u * .2, 70 + 18 * x + (14 if i == 0 else -8 * (i % 2))))
        if x > .5: sp.extend([(S_(b + q), midi(lo) + 12, u * .12, 52 + 18 * x) for q in (.25, .75, 1.25, 1.75)])
        pd.extend([(t, p, u * 2.02, 48 + 18 * x) for p in ch]); tn.extend(line(c[1], t, u, vel=74 + 14 * x, legato=1.03))
        dr.extend([(t, "kick", 62 + 20 * x), (S_(b + 1.5), "kick", 40 + 24 * x)] + [(S_(b + i / 4), "shaker", 30 + 10 * x + (12 if i in (0, 3, 6) else 0) - 6 * (i % 2)) for i in range(8)] + ([(S_(b + 1), "stick", 48 + 16 * x), (S_(b + 1.75), "stick", 26 + 14 * x)] if x > 0 else []) + ([(S_(b + 1.25), "ltom", 40 + 22 * x), (S_(b + 1.75), "ltom2", 44 + 22 * x)] if x > .6 else []))
    for i, S_ in enumerate(S):
        th, half, x = PART[min(i, 3)]
        if i < len(S) - 1: B_, R_ = fit(S_, th, half)
        else:
            g = max(0, S_.n - 2); k = g // 2; B_ = [(2 * j + g % 2, (th + [half])[-(k - j)] if k <= 4 else th[j % 3]) for j in range(k)]; R_ = [(0, 1)] if g % 2 else []
        for b, c in B_: bar(S_, b, c, x)
        for b, k in R_:                                   # 余りの 1 拍：足踏みして次へ送る
            for j in range(k): lh.append((S_(b + j), "A1", S_.u * .8, 82)); pn.extend([(S_(b + j + q / 4), p, S_.u * .24, 62 + 8 * q) for q, p in enumerate(("A4", "C#5", "E5", "G5"))]); sp.extend([(S_(b + j + q / 4), "A2", S_.u * .16, 66 + 8 * q) for q in range(4)]); tn.append((S_(b + j), "E5", S_.u, 80)); dr.extend([(S_(b + j + q / 4), "ltom", 48 + 12 * q) for q in range(4)])
    L = S[-1]; f = L.n - 2; tn += [(L(f), "D5", L.u * 1.4, 88)]; pd += [(L(f), p, L.u * 1.5, 62) for p in ("D3", "A3", "F4")]; lh += [(L(f), "D2", L.u * .9, 88), (L(f), "D1", L.u * .9, 84)]; pn += [(L(f + q / 4), p, L.u * .3, 78 - 4 * q) for q, p in enumerate(("D4", "A4", "F4", "E4"))]
    e = L(f + 1); lh += [(e, p, .5, 112) for p in ("D1", "D2", "A2")]; pn += [(e, p, .5, 96) for p in ("D4", "F4", "A4", "D5")]; sp += [(e, "D3", .3, 112), (e, "D2", .3, 112)]; dr += [(e, "kick", 112), (e, "ltom", 90)]; tn.append((e, "D5", .22, 100))
    a = ci[0]; q = H[now(cd, a)][1]; bell += [(a, midi(q[0]) + 24, .5, 74), (a, midi(q[1]) + 12, .5, 60)] + [(t, tone(H, cd, t, i, 84), .45, 62 + 6 * i) for i, t in enumerate(nd)] + [(t, tone(H, cd, t, i, 74), .4, 64 + 8 * i) for i, t in enumerate(m.evs("equal"))]
    m.bus("piano", "music", level=-19.5, fx=[pb.HighpassFilter(180), pb.PeakFilter(420, -4, .8), pb.HighShelfFilter(3500, 4), pb.Compressor(-22, 2.2, 6, 120)], send={"room": -13, "hall": -15}, pan=-.12, width=1.1, duck=-6); m.bus("low", "music", level=-22.5, fx=[pb.HighpassFilter(38), pb.LowpassFilter(3500), pb.Compressor(-20, 2.5, 12, 160)], send={"hall": -19}, duck=-3); m.bus("spic", "music", level=-23.5, fx=[pb.HighpassFilter(80), pb.PeakFilter(1800, 2, .8)], send={"room": -11, "hall": -15}, pan=.18, duck=-4)
    m.bus("tune", "music", level=-21.5, fx=[pb.HighpassFilter(250), pb.HighShelfFilter(6000, 1.5)], send={"hall": -8}, pan=.08, duck=-7); m.bus("pad", "music", level=-27, fx=[pb.HighpassFilter(140), pb.LowpassFilter(5000)], send={"hall": -8}, duck=-6); m.bus("drums", "music", level=-25, fx=[pb.HighpassFilter(45), pb.Compressor(-20, 3, 10, 90)], send={"room": -11, "hall": -17}, duck=-3); m.bus("bell", "music", level=-29, fx=[pb.HighpassFilter(400)], send={"hall": -7}, pan=.3)
    tn.sort(); m.play("piano", PRG["grand"], pn, human=.004); m.play("low", PRG["grand"], lh, human=.004, cc=[(0, 64, 0)]); spiccato(m, "spic", sp); m.play("spic", PRG["cello"], sp, human=.006, gain=-14); m.play("spic", PRG["contrabass"], [(t, midi(p) - 12 if midi(p) > 45 else midi(p), d * 1.2, v) for t, p, d, v in sp], human=.006, gain=-10); m.play("tune", PRG["strings"], arch(tn, 6), cc=swell(tn, 76, 118), human=.012); m.play("tune", PRG["viola"], [(t, midi(p) - 12, d, v * .85) for t, p, d, v in tn], cc=swell(tn, 70, 110), human=.014, gain=-3); m.play("pad", PRG["slowstr"], pd, human=.02); m.kit("drums", drum(dr), kit=48, human=.004); m.play("bell", PRG["celesta"], bell)
    band = ["piano", "low", "spic", "tune", "pad", "drums"]
    if S[1].a + S[1].u * .8 < a: hole(m, band, a - .5 * S[1].u, a)
    if ck[0] - S[-1].a > S[-1].u * 1.2: hole(m, band, ck[0] - .25 * S[-1].u, ck[0])
    m.bus("hit", "music", level=-23, fx=[pb.HighpassFilter(32), pb.Compressor(-18, 3, 10, 120)], send={"hall": -11}, duck=-2)
    for t, v in ((a, 118), (ck[0], 104)): r = midi(H[now(cd, t)][0]); r2 = r + 12 if r < 38 else r; m.play("hit", PRG["timpani"], [(t, r2, 1.2, v)]); m.play("hit", PRG["grand"], [(t, r2 - 12, 1.4, v), (t, r2, 1.4, v - 6), (t, r2 + 12, 1.2, v - 14)])

    # 机の上の手：蛍光ペン・判子・写真機・赤ペン
    m.bus("pen", "sfx", level=-29.5, fx=["lowcut300", pb.HighShelfFilter(8000, -2)], send={"room": -13}); m.bus("paper", "sfx", level=-25, fx=["lowcut"], send={"room": -11, "studio": -14}); m.bus("cam", "sfx", level=-23.5, fx=[pb.HighpassFilter(110), pb.LowShelfFilter(260, 3)], send={"room": -11, "hall": -18}); m.bus("desk", "sfx", level=-25, fx=[pb.HighpassFilter(48), pb.LowShelfFilter(160, 2)], send={"room": -11, "hall": -17})
    PEN = [("marker1", (.02, .58), 1.0), ("underline", None, .92), ("marker2", (.06, .5), 1.06), ("marker_long", (.0, .9), .97)]
    for i, (p, q) in enumerate(mk): n, c, r = PEN[i % 4]; spread(m, "pen", n, p, 4 if i < 3 else 2, dur=max(.2, q - p + .04), rate=r, w=.6 if i < 3 else .2, cut=c, fade=(.01, .06))
    for i, t in enumerate(m.evs("equal")): seal(m, "desk", t, -8 + 1.5 * i, 0, 1.25 + .07 * i)
    p, q = m.ev("sheets_out"); glide(m, "paper", "p01_rustle", p, p + max(.4, q - p + .1), 0, -.6, fade=(.02, .15)); glide(m, "paper", "p01_page2", p + .02, p + .02 + max(.35, q - p), 0, .6, 1.1, fade=(.01, .1))
    for i, t in enumerate(m.evs("photo")): strike(m, "cam", SHUT[i * 2 % 6], t, 0, -.5 + i, 1 - .06 * i); strike(m, "paper", CARD[2 + 3 * i], t, -2, -.5 + i, .85); strike(m, "desk", "p01_deskthud", t, -8, -.4 + .8 * i, 1.3)
    round_pen(m, "pen", "marker_long", *ci, gain=5); strike(m, "desk", "bassdrum", a, -3, 0, 1.0, cut=(0, 1.2), fade=(.002, .5))
    strike(m, "cam", TYPE[2], lb, -2, .35, .8); strike(m, "cam", TYPE[5], lb + .07, -4, .4, .9)
    p, q = m.ev("photo_out"); strike(m, "paper", "r06_page1", p, -3, -.5, .9); glide(m, "paper", "p01_rustle", p + .03, p + .03 + max(.35, q - p), -2, .3, 1.15, fade=(.02, .15)); p, q = m.ev("circle_move"); glide(m, "paper", "whoosh_long", p, p + max(.35, q - p), -8, 0, 1.0, fade=(.03, .1))
    for i, t in enumerate(nd): seal(m, "desk", t, -5 + 1.5 * i, -.45 + .1 * i, 1.0 + .09 * i)
    for i, (p, q) in enumerate(m.evs("line")): glide(m, "pen", f"pencil_short{i + 3}", p, p + max(.2, q - p + .03), 4, -.4, .95, fade=(.008, .05))
    for i, (p, q) in enumerate(m.evs("ring")): round_pen(m, "pen", ["marker2", "marker1"][i], p, q, gain=6, wide=.5, rate=1 + .06 * i, cut=(.06, .5))
    p, q = m.ev("sheet_in"); glide(m, "paper", "p01_rustle", p, p + max(.5, q - p), 1, 0, .85, fade=(.015, .15)); glide(m, "paper", "p01_page2", p + .02, q, 0, .1, .8, fade=(.01, .12)); strike(m, "desk", "p01_deskthud", p + (q - p) * .62, -9, 0, .8)
    spread(m, "pen", "marker_long", ck[0], 5, dur=max(.3, ck[1] - ck[0]), w=.35, cut=(0, 1.2), fade=(.008, .08)); seal(m, "desk", ck[0], 0, 0, .9)
    for i, t in enumerate(m.evs("unknown")): glide(m, "pen", f"pencil_short{5 + i}", t, t + .2, 4, -.3, .9, fade=(.004, .1)); strike(m, "desk", "knock", t, -2, -.3, 1.5 - .2 * i)
    m.master = dict(voice_space=("studio", -23), target=-14)


# ================================================================ B 記者の取材メモ
def B(m):
    S = secs(m); ci, lb = m.ev("circle"), m.ev("label"); ck = m.ev("check"); mk = m.evs("marker"); nd = m.evs("node"); sw = .17
    # 低音の歩き方（2 拍ぶん）、和音の殻、旋律
    H = {"Cm": (("C2", "Eb2"), ["Eb3", "Bb3", "D4"]), "F7": (("F2", "A2"), ["Eb3", "A3", "D4"]), "Ab": (("Ab1", "C2"), ["G3", "C4", "Eb4"]), "G7": (("G1", "B1"), ["F3", "B3", "Eb4"]), "Dm7b5": (("D2", "F2"), ["C3", "Ab3", "F4"]), "Bb7": (("Bb1", "D2"), ["Ab3", "D4", "G4"]), "Eb": (("Eb2", "G2"), ["G3", "D4", "F4"])}
    TH = [("Cm", ". >G4 ~Eb5 D5"), ("F7", "C5 - A4' C5"), ("Dm7b5", ". Ab4 C5 >F5"), ("Eb", "D5 - Bb4' G4"), ("Ab", ". C5 >Eb5 G5")]; HALF = ("G7", "F5 Eb5' >B4 -"); HALF2 = ("G7", ". Ab4 >B4 D5")
    tp, wb, gt, dr, ty, cd = [], [], [], [], [], []

    def bar(S_, b, c, vel=0, tune=True, typ=True, nxt=None):
        (r1, r2), sh = H[c[0]]; t = S_(b); u = S_.u; cd.append((t, c[0])); wb.extend([(t, r1, u * .9, 92 + vel), (S_(b + 1), r2, u * .82, 84 + vel), (S_(b + 1.5 + sw), None, u * .22, 54 + vel)])
        gt.extend([(S_(b + q) + j * .006, p, d, v + vel - 3 * j) for q, d, v in ((.5 + sw, u * .16, 60), (1.5 + sw * .8, u * .3, 52)) for j, p in enumerate(sh)][: 6 if b % 4 else 3])
        dr.extend([(S_(b), "ride", 50), (S_(b + 1), "ride", 62), (S_(b + 1.5 + sw), "ride", 40), (S_(b + 1), "pedal", 60), (S_(b), "kick", 34), (S_(b + .5 + sw), "snare2", 24), (S_(b + 1.5 + sw), "snare2", 34 if b % 4 else 20)])
        if typ:                                           # タイプライターが、はねる刻みの相棒
            for q, v in ((0, -7), (.5 + sw, -3), (1, -1), (1.33, -9), (1.5 + sw, -4)): ty.append((S_(b + q), v))
        if tune: tp.extend(line(c[1], t, u, vel=84 + vel, swing=sw, legato=.9))
    for i, S_ in enumerate(S):
        if i < len(S) - 1:
            B_, R_ = fit(S_, TH, HALF if i % 2 else HALF2, start=[0, 3, 4][min(i, 2)])
            for b, c in B_: bar(S_, b, c, vel=[0, 0, 5][min(i, 2)], tune=i > 0 or b > 0 or S_.n <= 2)
        else:
            g = S_.n - 2; k = g // 2; o = g % 2; R_ = [(0, 1)] if o else []; seq = ([TH[2], HALF] if k == 2 else [HALF] if k == 1 else [TH[j % 5] for j in range(k - 2)] + [TH[2], HALF]) if k else []
            for j, c in enumerate(seq): bar(S_, o + 2 * j, c, vel=2)
        for b, k in R_:
            for j in range(k): wb.append((S_(b + j), "G1", S_.u * .8, 92)); gt.extend([(S_(b + j + .5 + sw) + .006 * q, p, S_.u * .2, 64) for q, p in enumerate(H["G7"][1])]); dr.extend([(S_(b + j + q / 3), "snare2", 34 + 14 * q) for q in range(3)] + [(S_(b + j), "ride", 58)]); ty.append((S_(b + j), -2)); tp.extend(line("D5 >B4", S_(b + j), S_.u, vel=78, swing=sw))
    L = S[-1]; f = L.n - 2; tp += line(". G4", L(f), L.u, vel=78, swing=sw) + [(L(f + 1), "C5", L.u * .22, 104)]; wb += [(L(f), "C2", L.u * .8, 90), (L(f + .5 + sw), "G1", L.u * .25, 72), (L(f + 1), "C2", L.u * .8, 112)]; gt += [(L(f + 1) + .006 * j, p, .45, 88) for j, p in enumerate(("Eb3", "A3", "D4", "G4"))]; dr += [(L(f), "ride", 54), (L(f + .5 + sw), "snare2", 40), (L(f + 1), "kick", 84), (L(f + 1), "splash", 66), (L(f + 1), "snare", 70)]; ty += [(L(f + q), v) for q, v in ((0, -3), (1 / 3, -6), (2 / 3, -2), (1, 1))]
    a = ci[0]; wb.sort(key=lambda n: n[0])
    for i, (t, p, d, v) in enumerate(wb):                 # 小節の終わりの短い音は、次の根音へ半音で近づく
        if p is None: q = midi(wb[i + 1][1]) if i + 1 < len(wb) else 36; wb[i] = (t, q + (1 if midi(wb[i - 1][1]) >= q else -1), d, v)
    m.bus("tpt", "music", level=-20, fx=[pb.HighpassFilter(220), pb.LowpassFilter(6500), pb.PeakFilter(1400, -2, .8), pb.PeakFilter(3200, -2.5, 1)], send={"plate": -11, "room": -12}, pan=.16, duck=-7); m.bus("dbl", "music", level=-25, fx=[pb.LowpassFilter(5000)], send={"plate": -12}, pan=-.05, duck=-6); m.bus("bass", "music", level=-20.5, fx=[pb.HighpassFilter(42), pb.LowpassFilter(4200), pb.PeakFilter(800, 2.5, .8), pb.Compressor(-20, 3, 14, 120)], send={"room": -14}, duck=-3)
    m.bus("gtr", "music", level=-22.5, fx=[pb.HighpassFilter(150), pb.LowpassFilter(5500)], send={"room": -11}, pan=-.35, duck=-6); m.bus("drums", "music", level=-24.5, fx=[pb.HighpassFilter(60), pb.HighShelfFilter(9000, 1)], send={"room": -9}, pan=.1, width=1.6, duck=-4); m.bus("typ", "sfx", level=-23.5, fx=[pb.HighpassFilter(130), pb.HighShelfFilter(6500, -4), pb.PeakFilter(350, 3, .8)], send={"room": -9}, pan=.34, duck=-4)
    tp.sort(); m.play("tpt", PRG["mutetpt"], arch(tp, 8), cc=swell(tp, 78, 114), human=.009); m.play("dbl", PRG["jazzgtr"], [(t, midi(p) - 12, d, v * .8) for t, p, d, v in tp], human=.009); m.play("bass", PRG["upright"], wb, human=.007); m.play("gtr", PRG["jazzgtr"], gt, human=.006); m.kit("drums", drum(dr), kit=40, human=.006)
    for i, (t, g) in enumerate(sorted(ty)): strike(m, "typ", TYPE[(i * 5 + i // 9) % 9], t, g + .8 * np.sin(i * 1.7), .12 * np.sin(i * 2.1), 1 + .03 * np.sin(i * 2.9))
    band = ["tpt", "dbl", "bass", "gtr", "drums", "typ"]
    if S[1].a + S[1].u * .8 < a: hole(m, band, a - .67 * S[1].u, a)
    if ck[0] - S[-1].a > S[-1].u * 1.2: hole(m, ["tpt", "dbl", "gtr", "drums", "typ"], ck[0] - .4 * S[-1].u, ck[0])
    m.bus("hit", "music", level=-24, fx=[pb.HighpassFilter(38)], send={"plate": -13}, duck=-3)
    for t, v in ((a, 112), (ck[0], 98)): m.play("hit", PRG["grand"], [(t + .004 * j, p, 1.1, v - 3 * j) for j, p in enumerate([midi(H[now(cd, t)][0][0]) - (12 if midi(H[now(cd, t)][0][0]) > 38 else 0), H[now(cd, t)][0][0]] + H[now(cd, t)][1] + [midi(H[now(cd, t)][1][1]) + 12])])

    # 手帳のまわり：マッチ、はがすテープ、写真、鉛筆
    m.bus("hand", "sfx", level=-22.5, fx=[pb.HighpassFilter(80), pb.LowShelfFilter(220, 2), pb.HighShelfFilter(8000, -2)], send={"room": -12}); m.bus("pen", "sfx", level=-25, fx=["lowcut300", pb.HighShelfFilter(7500, -3)], send={"room": -13}); m.bus("cam", "sfx", level=-24, fx=[pb.HighpassFilter(110), pb.LowShelfFilter(260, 3)], send={"room": -10})
    m.foley("hand", "r09_match1", .0, -1, -.4, .95, cut=(.05, 1.1), fade=(.002, .45))
    PEN = [("pencil_mid3", None), ("underline", None), ("pencil_short4", None), ("marker1", (.02, .58))]
    for i, (p, q) in enumerate(mk): n, c = PEN[i % 4]; spread(m, "pen", n, p, 0, dur=max(.2, q - p + .03), rate=1 + .05 * i, w=.5 if i < 3 else .15, cut=c, fade=(.01, .06))
    for i, t in enumerate(m.evs("equal")): strike(m, "hand", TYPE[(3 * i + 1) % 9], t, -4 + i, .1 * i - .1, .68 + .05 * i); strike(m, "hand", "knock", t, -9 + i, 0, 1.3 + .1 * i)
    p, q = m.ev("sheets_out"); glide(m, "hand", "r09_peel2", p, p + max(.3, q - p), -2, -.45); glide(m, "hand", "p01_page3", p + .02, q, -2, .5, 1.05)
    m.foley("typ", "p01_bell", S[1].a, -6, -.6, .749, fade=(.002, .4)) if S[1].a - p > .08 else None                                                # 行送りの鈴
    for i, t in enumerate(m.evs("photo")): strike(m, "cam", SHUT[(i * 3 + 1) % 6], t, 0, -.45 + .9 * i, 1.05); strike(m, "hand", "r09_peel4", t + .02, -8, -.4 + .8 * i, 1.15); strike(m, "hand", CARD[i], t, -5, -.4 + .8 * i, .9)
    round_pen(m, "pen", "pencil_long2", *ci, gain=7, turns=1.05); strike(m, "hand", "p01_deskthud", a, -2, 0, .9); m.foley("hand", "r09_match3", a, -10, .1, .9, cut=(0, .5), fade=(.002, .3))
    for k in range(3): strike(m, "cam", TYPE[(k * 4 + 2) % 9], lb + k * .055, 1 - 2 * k, .4, 1.0 + .05 * k)
    p, q = m.ev("photo_out"); glide(m, "hand", "r09_peel3", p, p + max(.3, q - p), -2, -.4, .88); strike(m, "hand", "p01_page4", p, -5, .4, .9); p, q = m.ev("circle_move"); glide(m, "hand", "whoosh_mid", p, q, -13, 0, .9, fade=(.03, .1))
    for i, t in enumerate(nd): strike(m, "hand", CARD[(2 * i + 2) % 7], t, -2, -.4, .8 + .06 * i); strike(m, "hand", "p01_woodhit", t, -7 + i, -.35, 1.3 + .12 * i)
    for i, (p, q) in enumerate(m.evs("line")): glide(m, "pen", f"pencil_short{3 + 2 * i}", p, p + max(.2, q - p + .02), 0, -.4, 1.05, fade=(.008, .05))
    for i, (p, q) in enumerate(m.evs("ring")): round_pen(m, "pen", f"pencil_mid{1 + i}", p, q, gain=2, wide=.5)
    p, q = m.ev("sheet_in"); glide(m, "hand", "p01_carriage", p, q, -5, .3, 1.15, cut=(.45, 1.12), fade=(.02, .02)); glide(m, "hand", "p01_page2", p, q, -1, 0, 1.0)
    round_pen(m, "pen", "marker1", ck[0], ck[1], gain=6, wide=.3); seal(m, "hand", ck[0], -1, 0, 1.05)
    for i, t in enumerate(m.evs("unknown")): glide(m, "pen", f"pencil_short{4 + i}", t, t + .19, 3, -.3, 1.0, fade=(.004, .08)); strike(m, "hand", TYPE[i * 3], t, -3 + 3 * i, -.3, .8 - .08 * i)
    m.master = dict(voice_space=("room", -22), target=-14)


# ================================================================ C 女性のドキュメンタリー
def C(m):
    S = secs(m); ci, lb = m.ev("circle"), m.ev("label"); ck = m.ev("check"); mk = m.evs("marker"); nd = m.evs("node")
    H = {"Gm": ("G2", ["G3", "D4", "A4", "Bb4"], ["Bb3", "D4", "A4"]), "Eb": ("Eb2", ["G3", "D4", "Bb4", "F4"], ["Bb3", "D4", "G4"]), "Cm": ("C2", ["G3", "Eb4", "Bb4", "D4"], ["Bb3", "Eb4", "G4"]), "D7": ("D2", ["F#3", "D4", "A4", "C5"], ["A3", "C4", "F#4"]), "Bb": ("Bb1", ["F3", "D4", "A4", "C5"], ["Bb3", "D4", "F4"]), "F": ("F2", ["A3", "E4", "G4", "C5"], ["A3", "C4", "G4"]), "Am": ("A1", ["G3", "Eb4", "A4", "C5"], ["A3", "Eb4", "G4"])}
    PART = [([("Gm", "~D5 - - Bb4"), ("Eb", "D5 - C5 G4")], ("D7", "A4 - - C5"), 0), ([("Cm", "~Eb5 - D5 Bb4")], ("D7", "C5 - A4 F#4"), .4), ([("Eb", "~G5 - F5 D5"), ("Bb", "F5 - D5 C5")], ("Am", "Eb5 - C5 A4"), .7), ([("Eb", "~D5 - G5 F5"), ("F", "~E5 - C5 A4"), ("Cm", "Eb5 - D5 C5")], ("D7", "~A4 - C5 F#5"), 1)]
    ma, vb, st, eh, bs, pc, cd = [], [], [], [], [], [], []

    def bar(S_, b, c, x):
        lo, os_, ch = H[c[0]]; t = S_(b); u = S_.u; cd.append((t, c[0]))
        for i in range(8):                                # 3-3-2 の反復。右手と左手が半拍ずれて編み合う
            ma.append((S_(b + i / 4), os_[[0, 2, 1, 0, 3, 1, 0, 2][i]], u * .4, 58 + 10 * x + (18 if i in (0, 3, 6) else 0) - 5 * (i % 2)))
            if x > 0 and i in (1, 4, 7) or x > .6 and i in (2, 5): vb.append((S_(b + i / 4), midi(os_[[1, 2, 3, 2, 1, 3, 2, 3][i]]) + 12, u * .6, 44 + 14 * x))
        st.extend([(t, p, u * 2.04, 54 + 16 * x) for p in ch]); bs.extend([(t, lo, u * 1.4, 78 + 10 * x), (S_(b + 1.5), midi(lo) + (12 if midi(lo) < 40 else 0), u * .45, 58 + 10 * x)]); eh.extend(line(c[1], t, u, vel=76 + 10 * x, legato=1.03)); pc.extend([(S_(b + q), "shaker", v + 8 * x) for q, v in ((.5, 30), (.75, 20), (1.5, 34), (1.75, 22))] + ([(t, "ltom", 44 + 14 * x), (S_(b + 1.5), "ltom", 34 + 14 * x)] if x > .3 else []))
    for i, S_ in enumerate(S):
        th, half, x = PART[min(i, 3)]
        if i < len(S) - 1: B_, R_ = fit(S_, th, half)
        else: g = max(0, S_.n - 2); k = g // 2; B_ = [(2 * j + g % 2, (th + [half])[-(k - j)] if k <= 4 else th[j % 3]) for j in range(k)]; R_ = [(0, 1)] if g % 2 else []
        for b, c in B_: bar(S_, b, c, x)
        for b, k in R_:
            for j in range(k): ma.extend([(S_(b + j + q / 4), p, S_.u * .4, 64 + 5 * q) for q, p in enumerate(("F#3", "D4", "A4", "C5"))]); bs.append((S_(b + j), "D2", S_.u * .9, 78)); st.extend([(S_(b + j), p, S_.u * 1.03, 62) for p in H["D7"][2]]); eh.append((S_(b + j), "D5", S_.u, 74))
    L = S[-1]; f = L.n - 2; eh.append((L(f), "G4", L.u * 1.5, 80)); st += [(L(f), p, L.u * 1.6, 62) for p in ("Bb3", "D4", "A4")]; bs += [(L(f), "G1", L.u * 1.5, 88)]; ma += [(L(f + q / 4), p, .4, 70 - 4 * q) for q, p in enumerate(("G3", "A4", "D4", "Bb4"))]; e = L(f + 1); ma += [(e + .008 * j, p, .5, 86) for j, p in enumerate(("G2", "D3", "Bb3", "A4", "D5"))]; vb += [(e, "D6", .55, 70)]; bs.append((e, "G1", .5, 84))
    a = ci[0]; vb += [(t, tone(H, cd, t, i, 79), .6, 74) for i, t in enumerate(nd)] + [(t, tone(H, cd, t, i, 74), .5, 66) for i, t in enumerate(m.evs("equal"))] + [(a, midi(H[now(cd, a)][0]) + 48, .9, 74), (a, midi(H[now(cd, a)][0]) + 43, .9, 64)]
    m.bus("mar", "music", level=-18.5, fx=[pb.HighpassFilter(90), pb.PeakFilter(300, -4, .8), pb.HighShelfFilter(3000, 6)], send={"studio": -10, "hall": -17}, pan=-.22, width=1.15, duck=-6); m.bus("vib", "music", level=-26, send={"hall": -8}, pan=.35, duck=-6); m.bus("str", "music", level=-25, fx=[pb.HighpassFilter(150), pb.LowpassFilter(7000)], send={"hall": -7}, width=1.2, duck=-6); m.bus("horn", "music", level=-21.5, fx=[pb.HighpassFilter(200), pb.PeakFilter(2800, -2, .9)], send={"hall": -8, "room": -14}, pan=.12, duck=-7); m.bus("bass", "music", level=-24, fx=[pb.HighpassFilter(40), pb.PeakFilter(160, -3, .8), pb.LowpassFilter(3500), pb.Compressor(-20, 2.5, 15, 160)], send={"room": -16}, duck=-3); m.bus("perc", "music", level=-29, send={"room": -10}, pan=-.1, duck=-4)
    eh.sort(); m.play("mar", PRG["marimba"], ma, human=.004); m.play("vib", PRG["vibes"], vb, human=.005); m.play("str", PRG["slowstr"], st, human=.02); m.play("horn", PRG["enghorn"], arch(eh, 8), cc=swell(eh, 72, 114), human=.012, gain=-2); m.play("horn", PRG["cello"], [(t, midi(p) - 12, d, v) for t, p, d, v in arch(eh, 8)], cc=swell(eh, 72, 114), human=.014, gain=-1); m.play("bass", PRG["upright"], bs, human=.006); m.play("bass", PRG["contrabass"], [(t, p, d, v * .6) for t, p, d, v in bs], gain=-3); m.kit("perc", drum(pc), kit=48)
    band = ["mar", "vib", "str", "horn", "bass", "perc"]
    if S[1].a + S[1].u * .8 < a: hole(m, ["mar", "horn", "bass", "perc", "str"], a - .5 * S[1].u, a)
    if ck[0] - S[-1].a > S[-1].u * 1.2: hole(m, ["mar", "horn", "perc"], ck[0] - .25 * S[-1].u, ck[0])
    m.bus("hit", "music", level=-24, fx=[pb.HighpassFilter(36)], send={"hall": -9}, duck=-3)
    for t, v in ((a, 104), (ck[0], 88)): h = H[now(cd, t)]; r = midi(h[0]); m.play("hit", PRG["timpani"], [(t, r + 12 if r < 36 else r, 1.4, v)]); m.play("hit", PRG["pizz"], [(t, p, .6, v) for p in [r, r + 12] + h[1][:3]]); m.play("hit", PRG["marimba"], [(t, p, .6, v - 10) for p in h[1][:2]])

    # 資料室：頁・蛍光ペン・写真・時計。近くて静か
    m.bus("clock", "sfx", level=-32, fx=[pb.HighpassFilter(300), pb.LowpassFilter(7000)], send={"room": -7, "hall": -18}, pan=.5, duck=-3); m.bus("pen", "sfx", level=-26.5, fx=["lowcut300", pb.PeakFilter(4000, -2, .8)], send={"studio": -13}); m.bus("paper", "sfx", level=-25.5, fx=["lowcut"], send={"studio": -12}); m.bus("desk", "sfx", level=-25, fx=[pb.HighpassFilter(55), pb.LowShelfFilter(180, 2)], send={"studio": -11, "hall": -18})
    for S_ in S:
        for b in range(S_.n):
            t = S_(b)
            if not (a - .6 * S_.u < t < a + .3) and t < m.D - .2: strike(m, "clock", ["r02_tick", "r02_tock"][b % 2], t, -2 * (b % 2), 0, [1.0, .96, 1.03, .98][b % 4])
    PEN = [("marker_long", (0, .75), .9), ("marker2", (.05, .5), .85), ("marker1", (.02, .58), .88), ("underline", None, .8)]
    for i, (p, q) in enumerate(mk): n, c, r = PEN[i % 4]; spread(m, "pen", n, p, 0, dur=max(.2, q - p + .06), rate=r, w=.55 if i < 3 else .2, cut=c, fade=(.015, .08))
    for i, t in enumerate(m.evs("equal")): strike(m, "desk", CARD[(i * 2 + 1) % 7], t, -5, 0, .75); strike(m, "desk", "knock", t, -8, 0, 1.05 + .09 * i)
    p, q = m.ev("sheets_out"); glide(m, "paper", "p01_rustle", p, p + max(.45, q - p + .1), 1, -.5, .92, fade=(.02, .2)); strike(m, "paper", "r06_page1", p + .02, -2, .5, .9)
    for i, t in enumerate(m.evs("photo")): strike(m, "paper", CARD[(i * 3 + 2) % 7], t, 1, -.4 + .8 * i, .72 + .05 * i); strike(m, "desk", "p01_deskthud", t, -6, -.35 + .7 * i, 1.15 - .1 * i)
    round_pen(m, "pen", "marker_long", *ci, gain=4, rate=.85); strike(m, "desk", "p01_deskthud", a, -2, 0, .7)
    strike(m, "paper", "p01_page4", lb, -3, .35, 1.0); strike(m, "desk", "knock", lb, -7, .35, 1.4)
    p, q = m.ev("photo_out"); glide(m, "paper", "p01_page2", p, p + max(.4, q - p), 1, -.35, .85, fade=(.01, .12)); strike(m, "paper", "p01_page3", p, -6, -.3, .9); p, q = m.ev("circle_move"); glide(m, "paper", "whoosh_air", p, p + max(.35, q - p), -9, 0, .8, fade=(.03, .1))
    for i, t in enumerate(nd): strike(m, "desk", "p01_woodhit", t, 1 + i * .5, -.35, .85 + .1 * i); strike(m, "paper", CARD[(i * 2 + 4) % 7], t, -4, -.3, .85)
    for i, (p, q) in enumerate(m.evs("line")): glide(m, "pen", f"pencil_mid{3 + i}", p, p + max(.2, q - p + .03), 4, -.35, .9, fade=(.01, .06))
    for i, (p, q) in enumerate(m.evs("ring")): round_pen(m, "pen", ["marker1", "marker2"][i], p, q, gain=5, wide=.45, rate=.85, cut=(.05, .5))
    p, q = m.ev("sheet_in"); glide(m, "paper", "p01_page2", p, q, 2, .15, .75, fade=(.01, .12)); glide(m, "paper", "p01_rustle", p + .03, p + .03 + max(.5, q - p), 0, -.1, .8, fade=(.03, .2)); strike(m, "desk", "p01_deskthud", p + (q - p) * .62, -7, 0, .8)
    spread(m, "pen", "marker_long", ck[0], 3, dur=max(.3, ck[1] - ck[0] + .05), rate=.85, w=.35, cut=(0, 1.2), fade=(.015, .1)); strike(m, "desk", "p01_deskthud", ck[0], -3, 0, .85)
    for i, t in enumerate(m.evs("unknown")): glide(m, "pen", f"pencil_short{6 - i}", t, t + .2, 6, -.3, .85, fade=(.004, .1)); strike(m, "desk", "knock", t, -4, -.3, 1.05 - .1 * i)
    m.master = dict(voice_space=("studio", -22), target=-15)
