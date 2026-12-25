"""P01 人間研究ラジオ。同調つまみで局を探し、列の放送に合う。曲は全部オリジナル（前作で好評だった小唄の節を、生楽器で育て直した）。
A 昭和の小唄＝クラリネットと弱音トランペット、バンジョー、チューバ、ブラシ／つまみ・活字・判子　B 講堂の円舞曲＝弦楽四重奏（1 拍が 3 つに割れる）／音合わせ・チョーク・計器の唸り　C 夜ふけの小曲＝手風琴とギター／短波のうねり・遠い汽笛・布と紙
どの曲も「場面 → 2 拍の小節（cell）」で組み、拍の数が変わっても場面の終わりは半終止、最後の拍で終わる。"""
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


def noise(d, lo, hi, seed=1): R = np.random.default_rng(seed); return signal.sosfilt(signal.butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), R.standard_normal(int(d * SR)))


def curve(d, pts): t = np.arange(int(d * SR)) / SR; return np.interp(t, *zip(*pts))


def strike(m, bus, name, t, gain=0, pan=0, rate=1.0, cut=None, fade=(.002, .04)):      # 打つ音：最初の立ち上がりを t にぴたりと合わせる（いちばん大きい瞬間だと、余韻の長い音で早まる）
    x = np.abs(load_foley(name)).max(1); a, z = cut or (0, len(x) / SR); x = x[int(a * SR):int(z * SR)]; o = int(np.argmax(x > x.max() * .42)) / SR; b = max(0, o - .006); m.foley(bus, name, t - (o - b) / rate, gain, pan, rate, cut=(a + b, z), fade=fade)


_PW = {}


def top(name, cut=None):                                  # 打音の強さ：5 ミリ秒の山（dB）
    if (name, cut) not in _PW: x = load_foley(name); x = x[int(cut[0] * SR):int(cut[1] * SR)] if cut else x; _PW[name, cut] = 10 * np.log10(np.convolve((x ** 2).mean(1), np.ones(240) / 240).max() + 1e-9)
    return _PW[name, cut]


def even(name, fam, cut=None): return float(np.clip(np.median([top(n) for n in fam]) - top(name, cut), -9, 9))      # 同じ仲間の音の大きさを揃える足し引き（録音ごとに最大 10 dB 違う）


def glide(m, bus, name, a, z, gain=0, pan=0, rate=1.0, cut=None, rev=False, fade=(.012, .07)):      # 続く動きの音：頭の無音を捨て、いちばん鳴っている所を a から z までぴったり伸ばす。大きさも揃える
    x = load_foley(name); x = x[int(cut[0] * SR):int(cut[1] * SR)] if cut else x; x = x[::-1] if rev else x; x = signal.resample(x, int(len(x) / rate)) if rate != 1 else x; d = max(.14, z - a); lv = lambda y: np.sqrt(np.convolve((y ** 2).mean(1), np.ones(240) / 240, "same"))
    e = lv(x); on = np.where(e > .12 * e.max())[0]; x = x[on[0]:on[-1] + 1]; w = int(d * SR * 1.5)
    if len(x) > w: c = np.cumsum((x ** 2).sum(1)); i = int(np.argmax(c[w:] - c[:-w])); x = x[i:i + w]
    while len(x) < d * SR / 1.7: x = np.concatenate([x, x[::-1]])
    y = pb.time_stretch(x.T.astype(np.float32), SR, stretch_factor=len(x) / SR / (d + .03), high_quality=True).T.astype(float); e = lv(y); y = y[max(0, int(np.argmax(e > .12 * e.max())) - 96):][: int(d * SR)]; y = y / lv(y).max() * .2; k = np.arange(len(y)) / SR
    m.put(bus, y * (np.minimum(1, k / fade[0]) * np.minimum(1, (k[-1] - k) / fade[1]))[:, None], a, gain, pan, hit=name)


def now(ch, t): return next((c for q, c in sorted(ch, reverse=True) if q <= t + .03), ch[0][1])      # その瞬間に鳴っている和音（見せ場の一打を曲に合わせる）


def drum(h): return [(t, KIT[k], v) for t, k, v in h]


# ---------------------------------------------------------------- 世界の音
AM = [pb.HighpassFilter(120), pb.LowpassFilter(5600), pb.PeakFilter(1300, 2, .7), pb.Distortion(3), pb.LowpassFilter(6500), pb.Compressor(-20, 2.2, 8, 140)]      # 真空管の受信機：狭いが、つぶれない
SET = [pb.HighpassFilter(330), pb.HighpassFilter(260), pb.LowpassFilter(3300), pb.PeakFilter(1500, 4, .9), pb.Distortion(8), pb.LowpassFilter(4200)]                 # 箱の中の小さな拡声器
TYPE, LOAF, KNOB = [f"p01_type{i}" for i in (1, 2, 3, 4, 5, 6, 3, 8, 9)], [f"p01_loafer{i}" for i in (1, 2, 5, 3, 7, 4, 6, 8)], [f"p01_click{i}" for i in range(1, 5)]


def ether(m, bus, lock, passes, whistle=.05, seed=3):
    """局を探す雑音の海：帯域が動く雑音＋ぱちぱち＋うなりの笛。局を通る瞬間と、合った瞬間に引く"""
    d = lock + .5; n = int(d * SR); t = np.arange(n) / SR; near = np.ones(n)
    for p in passes: near *= 1 - .75 * np.exp(-((t - p - .06) / .085) ** 2)
    k = near * np.clip((lock + .06 - t) / .16, .0, 1) ** 1.2 * np.minimum(1, t / .03 + .35); R = np.random.default_rng(seed); wob = signal.sosfiltfilt(signal.butter(2, 5, fs=SR, output="sos"), R.standard_normal(n)); wob /= np.abs(wob).max()
    s = noise(d, 500, 1900, seed) * (.6 + .5 * wob) + noise(d, 1800, 4600, seed + 1) * (.5 - .4 * wob); cr = np.zeros(n); i = R.integers(0, n, int(d * 26)); cr[i] = R.uniform(-1, 1, len(i)) ** 3 * 9; cr = signal.sosfilt(signal.butter(2, [900, 4200], "bandpass", fs=SR, output="sos"), cr)
    st = np.stack([s, np.roll(s, 977) * .8 + noise(d, 700, 3000, seed + 5) * .3], 1) * .16 + stereo(cr) * .5; m.put(bus, st * k[:, None], 0)
    e = [0.0] + [p + .06 for p in passes] + [lock]; f = np.zeros(n)                                                                                                 # 笛：局に近づくと低く、離れると高く
    for a, z in zip(e, e[1:]): q = (t >= a) & (t < z); x = (t[q] - a) / (z - a); f[q] = 260 + 1500 * np.sin(np.pi * x) ** 1.4 * (1 if a else .7)
    f[f == 0] = 200; w = np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.clip((lock - t) / .1, 0, 1) * np.minimum(1, t / .1) * whistle * (1 + .4 * wob); m.put(bus, np.stack([w, np.roll(w, 300)], 1), 0)


def walkers(m, bus, gain=0, rate=1.0, steps=3):           # 右から来て、列の後ろで止まる靴音。最後の一歩を重く
    for i, (a, z) in enumerate(m.evs("walk")):
        for k in range(steps):
            x = k / (steps - 1); m.foley(bus, LOAF[(i * steps + k) % 8], a + (z - a) * .88 * x, gain + (-5 + 4 * x) + (i % 2), .75 - .9 * x + i * .1, rate * (1 + .045 * ((i * 5 + k * 3) % 5 - 2)))


def stamp(m, bus, t, gain=0, soft=False):                 # 判子：木の柄＋机＋紙
    strike(m, bus, "p01_deskthud", t, gain, -.28, .86); strike(m, bus, "p01_woodhit", t, gain - 6, -.22, .8 if soft else .92); strike(m, bus, "p01_type6", t + .008, gain - 10, -.2, .55); m.foley(bus, "p01_page4", t + .05, gain - 14, -.35, .9)


# ================================================================ A 昭和の名調子
def A(m):
    S1, S2, S3 = secs(m)[0], secs(m)[1], secs(m)[-1]; lock = m.ev("lock"); passes = m.evs("dial_pass"); seal = m.ev("seal"); nm = m.ev("needle_max"); pull = m.ev("pull_back")
    H = {"Am": ("A1", "E2", ["A3", "C4", "E4", "F#4"]), "Dm": ("D2", "A1", ["A3", "D4", "F4", "B4"]), "E7": ("E2", "B1", ["G#3", "D4", "E4", "B4"]), "F": ("F2", "C2", ["A3", "C4", "E4", "F4"]), "Am2": ("A1", "C2", ["A3", "E4", "G4", "C5"])}
    TH = [("Am", "A4 . C5 A4"), ("Dm", ">E5 - D5 C5"), ("E7", "B4 . C5 D5"), ("Am2", "~E5 - - ."), ("F", "A4 . C5 >E5")]; HALF = ("E7", ">D5 - B4 G#4")
    lead, trump, banjo, mando, tuba, acc, dr, walk, gtr, vln, cd = [], [], [], [], [], [], [], [], [], [], []

    def bar(sec, b, c, vel=0, n=2, tune=True, sparse=False):
        ch, mel = c; lo, fi, up = H[ch]; t = sec(b); u = sec.u; cd.append((t, ch))
        tuba.extend([(t, lo, u * .55, 92 + vel), (sec(b + 1), fi, u * .5, 80 + vel)] if not sparse else [(t, lo, u * .8, 84 + vel)])
        for k in (0, 1): gtr.extend([(sec(b + k) + j * .008, p, u * (.62 if k == 0 else .42), 60 + vel - 3 * j + 12 * k) for j, p in enumerate(up)])
        for k, j in ((.6, 1), (1.1, 3), (1.6, 2)): banjo.append((sec(b + k), up[j], u * .5, 62 + vel + 6 * (k > 1)))
        walk.extend([(t, lo, u * .85, 88 + vel), (sec(b + 1), fi, u * .8, 80 + vel)] + ([] if sparse else [(sec(b + 1.6), None, u * .3, 60 + vel)]))      # 指で弾く低音が歩く（None は次の根音へ半音で近づく音。あとで決める）
        acc.extend([(t, p, u * 1.9, 54) for p in up[:3]]); dr.extend([(t, "kick", 62), (sec(b + .5), "brush", 70 + vel), (sec(b + 1), "kick", 46), (sec(b + 1.5), "brush", 78 + vel), (sec(b + 1.29), "snare2", 30), (sec(b + .8), "snare2", 26)] + [(sec(b + q), "hat", v) for q, v in ((0, 44), (.6, 26), (1, 50), (1.6, 34))])
        if tune: lead.extend(line(mel, t, u, vel=80 + vel, swing=.1))
        if tune: vln.extend([(q, midi(p) + (12 if midi(p) < 76 else 0), d, 58 + (v - 80) * .6) for q, p, d, v in line(mel.replace("~", ""), t, u, swing=.1, legato=1.04)])
        for t1, p, d, v in line(mel, t, u, swing=.1) if tune and not sparse else []:                         # のばす音の上で、マンドリンのふるえ
            if d > u * .8: mando.extend([(q, midi(p) + (12 if midi(p) < 70 else 0) - 5 * (i % 2 == 1) * 0, .08, 44 + 22 * np.sin(np.pi * i / 7)) for i, q in enumerate(np.linspace(t1 + .05, t1 + d, 8))])

    # 1) 局を探す：恋の歌、行進曲、後悔の弦が通り過ぎて、小唄に合う
    m.bus("ether", "sfx", level=-21.5, fx=[pb.HighpassFilter(300), pb.LowpassFilter(5200)], duck=-3); ether(m, "ether", lock, passes)
    m.bus("scan", "music", level=-23.5, fx=SET, send={"tube": -10}, duck=-5); st = [(PRG["violin"], ["E5", "G5", "C6"], [0, .16, .34]), (PRG["brass"], ["Bb3", "D4", "F4", "Bb4"], [0, 0, .12, .24]), (PRG["cello"], ["F#4", "E4", "D#4"], [0, .2, .42])]
    r = [(0, -60)]
    for i, p in enumerate(passes):
        g, ns, off = st[i % 3]; m.play("scan", g, [(max(0, p - .16 + o), x, .34, 92) for x, o in zip(ns, off)], seed=i + 5); r += [(max(.001, p - .13), -40), (p - .01, 0), (p + .16, 0), (p + .27, -40)]
    m.B["scan"]["ride"] = sorted(r + [(lock - .05, -60), (m.D, -60)])
    lb = max(1, int(np.ceil((lock - S1.a) / S1.u - .3)))                                                    # 合った所から一座が前奏を弾く
    for b in range(0, S1.n):
        if b >= lb - 2:
            t = S1(b); walk.append((t, ["E2", "A1"][(S1.n - b) % 2], S1.u * .85, 86)); tuba.append((t, ["E2", "A1"][(S1.n - b) % 2], S1.u * .5, 78)); banjo.extend([(S1(b + .53) + j * .007, p, .16, 76 - 4 * j) for j, p in enumerate(H["Am"][2])]); dr.extend([(t, "kick", 56), (S1(b + .5), "brush", 72), (t, "hat", 38), (S1(b + .66), "hat", 28)])
    e = S1(S1.n); lead += [(e - S1.u * (1 - k / 3), p, S1.u / 3 * .95, 66 + 7 * k) for k, p in enumerate(("E4", "F#4", "G#4"))]; dr += [(e - S1.u * (.5 - k / 8), "snare", 40 + 11 * k) for k in range(4)]
    # 2) 原稿：小唄。判子の前で息を止め、当てる
    C, R = cells(S2.n, TH, HALF)
    for b, c in C: bar(S2, b, c)
    for b, k in R:
        for j in range(k): walk.append((S2(b + j), ["E2", "B1"][j % 2], S2.u * .8, 88)); tuba.append((S2(b + j), ["E2", "B1"][j % 2], S2.u * .5, 90)); banjo.extend([(S2(b + j + .5) + i * .007, p, .15, 80) for i, p in enumerate(H["E7"][2])]); lead.extend(line("E5 >G#4", S2(b + j), S2.u, vel=84)); dr.extend([(S2(b + j + q), "snare", 46 + 40 * q) for q in (0, .25, .5, .75)])
    for t, p, d, v in list(lead):                                                                            # 長い音の後ろで、弱音トランペットが返事をする
        if d > S2.u * .8 and S2.a - .01 < t < S2.z - 1.6 * S2.u: q = [n for n in range(midi(p) - 9, midi(p)) if n % 12 in {midi(x) % 12 for x in H[now(cd, t + S2.u * .5)][2]}]; trump += [(t + S2.u * .54, q[0], .13, 74), (t + S2.u * .8, q[-1], .16, 84)]      # 返事も、その時の和音の音だけで
    # 3) 針が上がる：半音ずつせり上がり、振り切れて止まる
    nb = max(1, int(round((nm - S3.a) / S3.u * 2)) / 2); CL = ["Am", "Dm", "E7"]; k = 0
    for i in range(int(nb * 2)):
        t = S3(i / 2); x = i / max(1, nb * 2 - 1); q = midi("E2") + int(i / 2)
        if i % 2 == 0: walk.append((t, q, S3.u * .8, 82 + 20 * x)); tuba.append((t, q, S3.u * .5, 78 + 24 * x)); lead += [(t, q + 24 + 3 * min(5, i // 2), min(S3.u * .9, nm - t - .03), 70 + 26 * x)]; dr.append((t, "kick", 50 + 20 * x))
        else: banjo.extend([(t + S3.u * .07 + j * .006, q + 24 + d, .12, 60 + 30 * x) for j, d in enumerate((0, 3, 6, 9))]); dr.append((t, "brush", 56 + 30 * x))
    if nm > S3(1): mando += [(t, midi("E5") + int(round((t - S3.a) / (nm - S3.a) * 11)), .07, 48 + 44 * (t - S3.a) / (nm - S3.a)) for t in np.arange(S3.a, nm - .04, S3.u / 8)]
    tuba.append((nm, "E1", .5, 112)); banjo += [(nm + j * .004, p, .3, 104) for j, p in enumerate(["G#3", "D4", "F4", "B4"])]; trump += [(nm, p, .16, 104) for p in ("G#4", "D5", "F5")]; lead.append((nm, "G#5", .14, 100)); walk.append((nm, "E1", .5, 110)); dr += [(nm, "kick", 118), (nm, "snare", 104), (nm, "splash", 96)]
    rb = int(np.ceil((max(nm + .8 * S3.u, pull[0] - .3 * S3.u) - S3.a) / S3.u)); left = S3.n - rb                       # 間（ま）のあと、箱の中から小唄が戻る
    if left % 2 and left > 2: lead += line("E4 G#4", S3(rb), S3.u, vel=74); rb += 1; left -= 1
    REP = {2: [], 4: [HALF], 6: [TH[0], HALF], 8: [TH[0], TH[4], HALF], 10: [TH[0], TH[1], TH[2], HALF]}.get(left) or [TH[i % 5] for i in range(max(0, left // 2 - 2))] + ([HALF] if left >= 4 else [])
    for i, c in enumerate(REP): bar(S3, rb + 2 * i, c, vel=-4, sparse=i == 0)
    f = S3.n - 2; t = S3(f); lead += [(t, "A4", S3.u * .5, 88), (S3(f + .5), "E5", S3.u * .4, 78), (S3(f + 1), "A5", S3.u * .5, 96)]; walk += [(t, "A1", S3.u * .5, 90), (S3(f + .5), "E2", S3.u * .4, 78), (S3(f + 1), "A1", S3.u * .9, 104)]; tuba += [(t, "A1", S3.u * .5, 92), (S3(f + .5), "E2", S3.u * .4, 80), (S3(f + 1), "A1", S3.u * .6, 104)]
    banjo += [(S3(f + q) + j * .006, p, .3 if q == 1 else .15, v) for q, v in ((0, 78), (.5, 70), (1, 98)) for j, p in enumerate(["A3", "C4", "E4", "F#4", "A4"])]; trump += [(S3(f + 1), p, .15, 92) for p in ("C5", "E5")]; dr += [(t, "kick", 60), (S3(f + .5), "brush", 70), (S3(f + 1), "kick", 100), (S3(f + 1), "snare", 74), (S3(f + 1), "splash", 70)]
    acc += [(t, p, S3.u * .9, 50) for p in H["Am"][2][:3]]

    walk.sort(key=lambda n: n[0])
    for i, (t, p, d, v) in enumerate(walk):
        if p is None: q = midi(walk[i + 1][1]) if i + 1 < len(walk) and walk[i + 1][1] is not None else 33; walk[i] = (t, q + (1 if midi(walk[i - 1][1]) >= q else -1), d, v)
    m.bus("lead", "music", level=-18.5, fx=AM, send={"room": -11, "plate": -17}, pan=-.06, duck=-6); m.bus("trump", "music", level=-25, fx=AM, send={"room": -10}, pan=.34, duck=-6); m.bus("banjo", "music", level=-26, fx=AM, send={"room": -12}, pan=-.32, duck=-6); m.bus("gtr", "music", level=-26, fx=AM, send={"room": -11}, pan=.22, duck=-6); m.bus("vln", "music", level=-24.5, fx=AM, send={"room": -8, "plate": -14}, pan=.16, duck=-6); m.bus("mando", "music", level=-27, fx=AM, send={"room": -10}, pan=.3)
    m.bus("bass", "music", level=-22.5, fx=[pb.HighpassFilter(62), pb.LowpassFilter(3400), pb.PeakFilter(900, 3, .8), pb.Distortion(3), pb.Compressor(-20, 3, 12, 120)], send={"room": -14}, duck=-3); m.bus("tuba", "music", level=-29, fx=[pb.HighpassFilter(55), pb.LowpassFilter(2600), pb.Distortion(4), pb.Compressor(-20, 3, 12, 120)], send={"room": -15}, pan=.05, duck=-3); m.bus("acc", "music", level=-30, fx=AM, send={"room": -10}, pan=.2, width=.8); m.bus("drums", "music", level=-25, fx=[pb.HighpassFilter(70), pb.LowpassFilter(7000), pb.Distortion(3)], send={"room": -10}, pan=.12, duck=-4)
    lead.sort(); m.play("lead", PRG["clarinet"], arch(lead, 6), cc=swell(lead) + [(0, 1, 18)], human=.008); m.play("trump", PRG["mutetpt"], trump, human=.008); m.play("banjo", PRG["banjo"], banjo, human=.005); m.play("mando", PRG["steel"], mando, human=.004); m.play("gtr", PRG["jazzgtr"], gtr, human=.005); m.play("vln", PRG["strings"], vln, cc=swell(vln, 74, 116), human=.012); m.play("tuba", PRG["tuba"], tuba, human=.007); m.play("bass", PRG["upright"], walk, human=.006); m.play("acc", PRG["accordion"], acc); m.kit("drums", drum(dr), kit=40)
    band = ["gtr", "vln", "bass", "lead", "trump", "banjo", "mando", "tuba", "acc", "drums"]
    for b in band: m.ride(b, [(0, -26), (max(.05, lock - .12), -20), (lock + .02, 0)])                        # 雑音の奥で鳴っていて、合うと前へ出る
    if S2.a + S2.u < seal < S2.z: hole(m, band, seal - .55 * S2.u, seal)
    hole(m, band, nm + .2, S3(rb) - .02 if left >= 2 else S3(S3.n - 2) - .02)
    m.kit("drums", drum([(seal, "kick", 110), (seal, "snare", 70)]), kit=40); h = H[now(cd, seal)]; m.play("tuba", PRG["tuba"], [(seal, midi(h[0]) - (12 if midi(h[0]) > 35 else 0), .45, 110)]); m.play("banjo", PRG["banjo"], [(seal + j * .005, p, .3, 100) for j, p in enumerate(h[2])])

    # 手の音：放送室の机の上。つまみ・活字・判子・原稿・計器
    m.bus("desk", "sfx", level=-21.5, fx=[pb.HighpassFilter(70), pb.LowShelfFilter(200, 2), pb.HighShelfFilter(7000, -2)], send={"room": -11}, duck=-2); m.bus("type", "sfx", level=-24.5, fx=[pb.HighpassFilter(110), pb.PeakFilter(300, 3, .8), pb.HighShelfFilter(6500, -3)], send={"room": -11}); m.bus("feet", "sfx", level=-29, fx=[pb.LowpassFilter(5200)], send={"room": -7}); m.bus("paper", "sfx", level=-25, fx=["lowcut"], send={"room": -12})
    for i, p in enumerate(passes): strike(m, "desk", KNOB[i % 4], p, -5, -.3 + .3 * i, 1.0 + .08 * i)
    strike(m, "desk", "p01_click4", lock, 2, 0, .72); strike(m, "desk", "p01_woodhit", lock, -8, 0, 1.3)
    a, z = m.ev("paper_up"); glide(m, "paper", "p01_letter2", a, z, 0, .1, .95); glide(m, "paper", "p01_rustle", a, z, -5, -.2); strike(m, "paper", "p01_page4", z, -4, 0, .9, cut=(0, .3), fade=(.002, .1))
    for i, t in enumerate(m.evs("print_char")): strike(m, "type", TYPE[(i * 2) % 9], t, -1 + .5 * i + even(TYPE[(i * 2) % 9], TYPE), .34, .84 + .03 * i); strike(m, "type", "p01_deskthud", t, -13, .3, 1.5, cut=(0, .22))
    a, z = m.ev("small_type"); N = 19; R0 = np.random.default_rng(11); x = 0
    for i in range(N): t = a + (z - a) * (i + .28 * R0.uniform(-1, 1)) / N; strike(m, "type", TYPE[(i * 4 + i // 9) % 9], max(a, t), -11 + 3 * R0.uniform(-1, 1) + (3 if i % 5 == 0 else 0) + even(TYPE[(i * 4 + i // 9) % 9], TYPE), .25 - .5 * i / N, 1.12 + .06 * R0.uniform(-1, 1))
    if z + .05 < seal: m.foley("type", "p01_bell", z, -9, -.1, .943, fade=(.002, .4))                          # 行の終わりの鈴
    walkers(m, "feet"); stamp(m, "desk", seal, 3)
    a, z = m.ev("roll_up"); glide(m, "paper", "p01_letter3", a, z, 0, .2, .85); glide(m, "paper", "p01_rustle", a, z, -4, -.1, .9); strike(m, "paper", "r06_page1", z, -5, .1, .85)
    a, z = m.ev("needle_rise"); m.bus("gauge", "sfx", level=-27, fx=["lowcut"], send={"room": -11}, pan=-.3); glide(m, "gauge", "p01_wind", a, nm, 0, fade=(.02, .015)); strike(m, "desk", "springload", nm, -9, -.35, 1.25); m.foley("desk", "p01_type8", nm, -3, -.35, .7); strike(m, "desk", "p01_deskthud", nm, 0, -.3, 1.1); m.foley("desk", "p01_click2", nm + .16, -10, -.35, 1.5); m.foley("desk", "p01_click3", nm + .27, -14, -.3, 1.6)
    m.bus("air", "sfx", level=-30, fx=[pb.LowpassFilter(2600)], send={"room": -8}); glide(m, "air", "whoosh_long", pull[0], pull[0] + .8 * (pull[1] - pull[0]), 0, 0, .7, fade=(.06, .5))
    for i, t in enumerate(m.evs("question")): strike(m, "desk", KNOB[(i + 1) % 4], t, 1, .1 * i, 1.0 + .08 * i)
    m.bus("groove", "amb", level=-45, fx=[pb.HighpassFilter(350), pb.LowpassFilter(5000)]); [m.foley("groove", "p01_crackle", i * 4.9, 0, 0, fade=(.15, .15)) for i in range(int(m.D / 4.9) + 1)]
    m.master = dict(voice_space=("room", -19), target=-14.5)


# ================================================================ B 博士の講義
def B(m):
    S1, S2, S3 = secs(m)[0], secs(m)[1], secs(m)[-1]; lock = m.ev("lock"); passes = m.evs("dial_pass"); seal = m.ev("seal"); nm = m.ev("needle_max"); pull = m.ev("pull_back")
    H = {"D": ("D3", ["F#4", "A4"]), "Bm": ("B2", ["F#4", "D4"]), "G": ("G2", ["G4", "D4"]), "E7": ("G#2", ["E4", "D4"]), "A7": ("A2", ["G4", "C#4"]), "A7b": ("E3", ["G4", "C#4"]), "Em": ("E3", ["G4", "B3"]), "F#d": ("F#3", ["A4", "D4"])}
    TH = [("D", "Bm", "F#5 - - D5 - E5"), ("G", "E7", ">B4 - - G#4 - B4"), ("A7", "A7b", "C#5 - E5 >G5 - F#5"), ("F#d", "Bm", "~A5 - - F#5 - -"), ("Em", "E7", "G5 - F#5 E5 - D5")]; HALF = ("A7b", "A7", "C#5 - D5 ~E5 - -")
    v1, v2, va, vc, pz, cd = [], [], [], [], [], []

    def bar(sec, b, c, vel=0, thin=False):                # 1 拍＝円舞曲の 1 小節：低音・刻み・刻み
        for k in (0, 1):
            lo, up = H[c[k]]; t = sec(b + k); u = sec.u; cd.append((t, c[k])); pz.append((t, lo, u * .8, 84 + vel - 8 * k))
            if not thin: vc.append((t, lo, u * .9, 46 + vel))
            for q in (1, 2): v2.append((sec(b + k + q / 3), up[0], u * .2, 60 + vel - 8 * (q == 2))); va.append((sec(b + k + q / 3), up[1], u * .2, 58 + vel - 8 * (q == 2)))
        v1.extend(line(c[2], sec(b), sec.u, step=1 / 3, vel=82 + vel, acc=(8, 0, 0, 4, 0, 0), legato=1.0))

    # 1) 針を下ろす。雑音の海の底で、楽団が音を合わせている。合った瞬間に円舞曲
    m.bus("ether", "sfx", level=-50, fx=[pb.HighpassFilter(300), pb.LowpassFilter(3200)], send={"room": -12}, duck=-3); ether(m, "ether", lock, passes, whistle=.0, seed=8)
    m.bus("tune", "music", level=-26, fx=[pb.HighpassFilter(130), pb.LowpassFilter(4800)], send={"hall": -8}, duck=-5); m.foley("tune", "p01_tuning", 0, 0, 0, 1.0589, cut=(0, min(5.9, (lock + .1) * 1.06)), fade=(.25, .16)); r = [(0, -5)]
    for p in passes: r += [(max(.01, p - .14), -7), (p, 0), (p + .2, -5)]
    m.ride("tune", sorted(r) + [(lock - .06, -4), (lock + .05, -60)])
    lb = int(np.ceil((lock - S1.a) / S1.u - .3)); e = S1.z
    for b in range(0, S1.n): bs = ["A2", "E3"][(S1.n - b) % 2]; pz.append((S1(b), bs, S1.u * .8, 80)); [(v2.append((S1(b + q / 3), "G4", S1.u * .2, 58)), va.append((S1(b + q / 3), "C#4", S1.u * .2, 56))) for q in (1, 2)]
    v1 += [(e - S1.u * (1 - k / 3), p, S1.u / 3, 64 + 8 * k) for k, p in enumerate(("A4", "C#5", "E5"))]
    # 2) 黒板：主題
    C_, R_ = cells(S2.n, TH, HALF)
    for b, c in C_: bar(S2, b, c)
    for b, k in R_:
        for j in range(k): pz.append((S2(b + j), "A2", S2.u * .7, 86)); v1 += line("E5 F#5 G5", S2(b + j), S2.u, step=1 / 3, vel=80); v2 += [(S2(b + j + q / 3), "G4", S2.u * .2, 66) for q in (1, 2)]; va += [(S2(b + j + q / 3), "C#4", S2.u * .2, 64) for q in (1, 2)]
    # 3) 計器：全員のふるえが半音ずつ上がり、振り切れて止まる。「味」は、つま弾き一つ
    trem = []; nb = max(1.0, (nm - S3.a) / S3.u); k = max(2, int(round(nb * 2)))
    for i in range(k):
        t = S3.a + (nm - S3.a) * i / k; x = i / (k - 1); d = (nm - S3.a) / k; trem += [(t, midi(p) + int(round(x * 7)), d * 1.02, 50 + 52 * x) for p in ("A3", "C#4", "G4", "E5")]; pz.append((t, midi("A2") + int(round(x * 7)), .3, 66 + 34 * x))
    pz += [(nm, p, .5, 112) for p in ("E2", "B2", "G#3", "D4")]; v1.append((nm, "B5", .12, 104)); v2.append((nm, "F5", .12, 100)); va.append((nm, "G#4", .12, 100)); vc.append((nm, "E2", .16, 108))
    rb = int(np.ceil((max(nm + .9 * S3.u, pull[0] - .3 * S3.u) - S3.a) / S3.u)); left = S3.n - rb; pz.append(((nm + S3(rb)) / 2, "A2", .3, 52))
    if left % 2 and left > 2: v1 += line("A4 C#5 E5", S3(rb), S3.u, step=1 / 3, vel=66); rb += 1; left -= 1
    REP = [] if left < 4 else [TH[(i + (0 if left > 4 else 2)) % 5] for i in range(left // 2 - 2)] + [HALF]
    for i, c in enumerate(REP): bar(S3, rb + 2 * i, c, vel=-6, thin=True)
    f = S3.n - 2; v1 += line("D5 - F#5 ~A5 - -", S3(f), S3.u, step=1 / 3, vel=78); v1 += [(S3(f + 1), "D5", S3.u * .5, 76)]; pz += [(S3(f), "D3", .6, 82), (S3(f + 1 / 3), "A3", .4, 62), (S3(f + 2 / 3), "F#3", .4, 62)] + [(S3(f + 1) + j * .012, p, .8, 92 - 3 * j) for j, p in enumerate(("D2", "A2", "F#3", "D4", "A4"))]; vc.append((S3(f), "D3", S3.u * 1.7, 58))
    W = [pb.HighpassFilter(90), pb.LowpassFilter(9000), pb.PeakFilter(480, -2, .8), pb.PeakFilter(3000, -2.5, .7), pb.Compressor(-22, 1.8, 15, 160)]; m.bus("v1", "music", level=-19, fx=W, send={"hall": -9, "room": -13}, pan=-.3, duck=-6); m.bus("v2", "music", level=-25, fx=W, send={"hall": -10, "room": -11}, pan=-.1, duck=-6); m.bus("va", "music", level=-25, fx=W, send={"hall": -10, "room": -11}, pan=.14, duck=-6); m.bus("vc", "music", level=-26, fx=W, send={"hall": -11}, pan=.32, duck=-4); m.bus("pz", "music", level=-20.5, fx=W, send={"hall": -11, "room": -12}, pan=.26, duck=-4); m.bus("trem", "music", level=-22, fx=W, send={"hall": -9}, duck=-5)
    v1.sort(); m.play("v1", PRG["violin"], arch(v1, 8), cc=swell(v1, 72, 118), human=.010, gain=-3.5); m.play("v1", PRG["strings"], [(t, p, d, v * .9) for t, p, d, v in v1], cc=swell(v1, 74, 118), human=.014, gain=0)      # 独奏に薄い合奏を重ね、弓の粗さを隠す
    m.play("v2", PRG["strings"], v2, human=.007); m.play("va", PRG["viola"], va, human=.007); m.play("vc", PRG["cello"], vc, human=.01); m.play("pz", PRG["pizz"], pz, human=.006); m.play("pz", PRG["upright"], [(t, midi(p) - (12 if midi(p) > 45 else 0), d, v) for t, p, d, v in pz if midi(p) < 56], human=.006, gain=-5)      # コントラバスの指はじきを一段下に重ね、円舞曲の足元を作る
    m.play("trem", PRG["trem"], trem, cc=[(S3.a, 11, 55), (nm - .05, 11, 122), (nm + .02, 11, 0)])
    band = ["v1", "v2", "va", "vc", "pz", "trem"]
    for q in ("pz", "v2", "va"): m.ride(q, [(0, -7), (lock - .15, -5), (lock + .02, 0)])
    if S2.a + S2.u < seal < S2.z: hole(m, band, seal - .5 * S2.u, seal)
    h = H[now(cd, seal)]; m.play("pz", PRG["pizz"], [(seal, p, .5, 108) for p in [midi(h[0]) - 12 if midi(h[0]) > 47 else h[0], h[0]] + h[1]]); m.play("vc", PRG["cello"], [(seal, h[0], .3, 100)])

    # 講堂の音：つまみ・白墨・本・計器のモーター。広い響き
    m.bus("desk", "sfx", level=-20.5, fx=[pb.HighpassFilter(60), pb.LowShelfFilter(180, 1)], send={"hall": -13, "room": -13}); m.bus("chalk", "sfx", level=-27.5, fx=["lowcut300", pb.PeakFilter(3500, -3, .7), pb.HighShelfFilter(6500, -5)], send={"hall": -12, "room": -11}, pan=.22); m.bus("feet", "sfx", level=-34.5, fx=[pb.LowpassFilter(3400)], send={"hall": -8}); m.bus("paper", "sfx", level=-28, fx=["lowcut"], send={"hall": -14})
    m.bus("groove", "amb", level=-55, fx=[pb.HighpassFilter(300), pb.LowpassFilter(4500)]); [m.foley("groove", "p01_crackle", i * 4.9, 0, 0, fade=(.15, .15)) for i in range(int(m.D / 4.9) + 1)]; m.foley("desk", "needle", .0, -8, .1, cut=(0, .7), fade=(.002, .3))
    for i, p in enumerate(passes): strike(m, "desk", KNOB[(i + 2) % 4], p, -2, -.25 + .25 * i, .8 + .07 * i)
    strike(m, "desk", "p01_click4", lock, 4, 0, .62); strike(m, "desk", "knock", lock, -2, 0, .8)
    a, z = m.ev("paper_up"); glide(m, "paper", "p01_letter1", a, z, 0, .2, .85); glide(m, "paper", "p01_rustle", a, z, -4, -.1, .82)
    BB, TAP = [f"p01_bb{i}" for i in (1, 3, 2, 6, 4)], [f"p01_chalktap{i}" for i in range(1, 5)]                                   # 黒板に白墨で一画ずつ（録音 231453。ほかの白墨の録音は足音やペンに聞こえた）
    for i, t in enumerate(m.evs("print_char")): strike(m, "chalk", BB[i % 5], t, 0 + .4 * i + even(BB[i % 5], BB), .05 * i, .95 + .03 * i); strike(m, "chalk", TAP[i % 4], t, -9 + even(TAP[i % 4], TAP), .05 * i, .94 + .04 * i)       # こすれる一画＋当たる芯
    a, z = m.ev("small_type"); glide(m, "chalk", "p01_bbwrite", a, z, 1, -.15, 1.06, fade=(.004, .08))
    walkers(m, "feet", rate=.9, steps=2); stamp(m, "desk", seal, 2, soft=True); strike(m, "desk", "boom_far", seal, -16, 0, 1.0, cut=(0, .9), fade=(.002, .5))
    a, z = m.ev("roll_up"); glide(m, "paper", "p01_letter3", a, z, 0, .2, .8); glide(m, "paper", "p01_rustle", a, z, -5, -.1, .8); strike(m, "paper", "r06_page1", z, -5, -.2, .75)
    a = m.ev("needle_rise")[0]; d = nm - a + .35; f = curve(d, [(0, 46), (nm - a, 118), (d, 92)]); ph = 2 * np.pi * np.cumsum(f) / SR; hum = np.tanh(1.8 * (np.sin(ph) + .5 * np.sin(2.01 * ph) + .3 * np.sin(5 * ph + np.sin(ph * .13)))) * curve(d, [(0, 0), ((nm - a) * .8, .7), (nm - a, 1), (d, 0)]); m.bus("gauge", "sfx", level=-26, fx=[pb.LowpassFilter(2400), pb.HighpassFilter(80)], send={"room": -9, "hall": -14}, pan=-.3)
    m.put("gauge", hum * .3, a, 0, 0, hit="gauge"); glide(m, "gauge", "p01_projector", a, nm, -5, 0, .8, fade=(.05, .02)); strike(m, "desk", "springload", nm, -8, -.35, 1.0); strike(m, "desk", "p01_woodhit", nm, 5, -.3, 1.1); strike(m, "desk", "p01_deskthud", nm, 3, -.3, 1.0); strike(m, "desk", "p01_type4", nm, 0, -.35, .6)
    m.bus("air", "sfx", level=-31, fx=[pb.LowpassFilter(2200)], send={"hall": -8}); glide(m, "air", "whoosh_long", pull[0], pull[0] + .8 * (pull[1] - pull[0]), 0, 0, .65, fade=(.06, .5))
    for i, t in enumerate(m.evs("question")): strike(m, "chalk", ["p01_bb2", "p01_bb5", "p01_bb6"][i % 3], t, 1 + even(["p01_bb2", "p01_bb5", "p01_bb6"][i % 3], BB), .1 * i, 1.0 + .06 * i)
    m.master = dict(voice_space=("hall", -23), target=-15)


# ================================================================ C 夜ふけの女性司会
def C(m):
    S1, S2, S3 = secs(m)[0], secs(m)[1], secs(m)[-1]; lock = m.ev("lock"); passes = m.evs("dial_pass"); seal = m.ev("seal"); nm = m.ev("needle_max"); pull = m.ev("pull_back")
    H = {"Dm": ("D2", ["A3", "D4", "F4", "C5"]), "Gm": ("G2", ["Bb3", "D4", "F4", "A4"]), "C9": ("C2", ["Bb3", "E4", "G4", "D4"]), "F": ("F2", ["A3", "C4", "E4", "G4"]), "Bb": ("Bb1", ["Bb3", "D4", "F4", "A4"]), "A7": ("A1", ["G3", "C#4", "E4", "A4"]), "Em7b5": ("E2", ["G3", "Bb3", "D4", "G4"])}
    TH = [("Dm", "~A4 - - D5"), ("Gm", ">F5 - E5 D5"), ("C9", "~E5 - - D5"), ("F", "C5 - A4 -"), ("Bb", "D5 - C5 Bb4")]; HALF = ("A7", "A4 - >C#5 E5")
    ac, gt, bs, dr, lo, cd = [], [], [], [], [], []

    def bar(sec, b, c, vel=0, tune=True, drums=True):
        lo_, up = H[c[0]]; t = sec(b); u = sec.u; cd.append((t, c[0])); bs.extend([(t, lo_, u * 1.35, 86 + vel), (sec(b + 1.5), midi(lo_) + 7 if midi(lo_) < 40 else midi(lo_) - 5, u * .45, 66 + vel)])
        for i, j in enumerate((0, 1, 2, 3, 2, 1, 3, 2)):                                                    # 指で弾く分散和音：三連の間で揺れる
            if drums or i % 2 == 0: gt.append((sec(b + i / 4), up[j], u * min(1.4 if i % 2 == 0 else .6, 2 - i / 4), 66 + vel + (12 if i == 0 else 5 if i == 4 else -7 * (i % 2))))
        if drums: dr.extend([(t, "kick", 44), (sec(b + 1), "brush", 58 + vel), (sec(b + .5), "snare2", 28), (sec(b + 1.5), "snare2", 32), (sec(b + .75), "snare2", 18)] + [(sec(b + q / 2), "ride", 34 - 8 * (q % 2)) for q in range(4)])
        lo.extend([(t, p, u * 1.95, 44 + vel) for p in up[1:3]])
        if tune: ac.extend(line(c[1], t, u, vel=80 + vel, legato=1.02))

    # 1) 短波：遠い国の歌が寄せては引く。汽笛。合うと、すぐ隣でギターが鳴る
    m.bus("ether", "sfx", level=-40, fx=[pb.HighpassFilter(250), pb.LowpassFilter(1800), pb.LowpassFilter(2400)], send={"plate": -9}, duck=-3); ether(m, "ether", lock, passes, whistle=.0, seed=21)
    m.bus("far", "music", level=-24, fx=[pb.HighpassFilter(260), pb.LowpassFilter(3000), pb.Chorus(.35, .5, 11, 0, .5)], send={"hall": -4}, duck=-5); m.play("far", PRG["choir"], [(0, p, lock + .2, 74) for p in ("D4", "A4")] + [(p, q, .7, 88) for p, q in zip(passes, ("F5", "E5", "D5"))], human=.02); r = [(0, -8)]
    for p in passes: r += [(max(.01, p - .16), -9), (p + .02, 0), (p + .24, -6)]
    m.ride("far", sorted(r) + [(lock, -8), (lock + .5, -60)])
    m.bus("horn", "sfx", level=-31, fx=[pb.LowpassFilter(1100)], send={"hall": -3}, pan=.45, duck=-4); m.foley("horn", "p01_horn", .02, 0, 0, .821, cut=(.3, 2.6), fade=(.4, 1.3))                    # 港の方の、低い汽笛
    lb = max(0, int(np.ceil((lock - S1.a) / S1.u - .3))); e = S1.z
    for b in range(0, S1.n): bs.append((S1(b), ["D2", "A1"][(S1.n - b) % 2], S1.u * .9, 80)); gt += [(S1(b + i / 4), p, S1.u * (1 - i / 4) * .98, 60 + 5 * i) for i, p in enumerate([("D3", "A3", "D4", "F4"), ("A3", "E4", "G4", "C#4")][(S1.n - b) % 2])]
    ac += line("F4 G4", e - S1.u, S1.u, vel=66)
    C_, R_ = cells(S2.n, TH, HALF)
    for b, c in C_: bar(S2, b, c)
    for b, k in R_:
        for j in range(k): bs.append((S2(b + j), "A1", S2.u * .9, 82)); gt += [(S2(b + j + i / 4), p, S2.u, 74 - 4 * i) for i, p in enumerate(("G4", "E4", "C#4", "A3"))]; ac += line("G5 E5", S2(b + j), S2.u, vel=80); dr += [(S2(b + j + q / 4), "snare2", 30 + 8 * q) for q in range(4)]
    # 3) 蛇腹がふくらみ、振り切れたところで息が切れる
    k = max(2, int(round((nm - S3.a) / S3.u * 2))); E7, A7 = ("D4", "F4", "Ab4", "B4", "D5", "F5"), ("C#4", "E4", "G4", "Bb4", "C#5", "E5", "G5")      # E7(♭9) → A7(♭9)：減七の和音を一段ずつのぼる
    for i in range(k):
        t = S3.a + (nm - S3.a) * i / k; d = (nm - S3.a) / k; x = i / (k - 1); h = E7 if x < .5 else A7; ac.append((t, h[min(len(h) - 1, 2 + int(x * min(k, 5)))], d * .98, 62 + 32 * x)); lo += [(t, midi(p) - (12 if midi(p) > 66 else 0), d * .98, 44 + 34 * x) for p in h[1:4]]
        gt += [(t + d * q / 2, midi(p) - 12, d * (1 - q / 2) * .98, 56 + 32 * x) for q, p in enumerate((h[1], h[3]))]; (i % 2 == 0) and bs.append((t, "E2" if x < .5 else "A1", d * 1.9, 72 + 26 * x))
    gt += [(nm + j * .011, p, 1.4, 100 - 4 * j) for j, p in enumerate(("A2", "E3", "G3", "C#4", "G4", "Bb4"))]; bs.append((nm, "A1", .9, 104)); ac.append((nm, "E5", .13, 96)); dr += [(nm, "kick", 88), (nm, "brush", 80)]
    rb = int(np.ceil((max(nm + .9 * S3.u, pull[0] - .3 * S3.u) - S3.a) / S3.u)); left = S3.n - rb
    if left % 2 and left > 2: ac += line("E4 G4", S3(rb), S3.u, vel=62); gt += [(S3(rb + i / 4), p, S3.u, 54 + 3 * i) for i, p in enumerate(("A2", "E3", "G3", "C#4"))]; rb += 1; left -= 1
    REP = [] if left < 4 else [[TH[0], TH[1], TH[4], TH[2]][i % 4] for i in range(left // 2 - 2)] + [HALF]
    for i, c in enumerate(REP): bar(S3, rb + 2 * i, c, vel=-8, drums=i > 0)
    f = S3.n - 2; ac.append((S3(f), "D5", S3.u * 1.55, 74)); lo += [(S3(f), p, S3.u * 1.6, 42) for p in ("F4", "A4")]; bs += [(S3(f), "D2", S3.u, 84), (S3(f + 1), "D2", S3.u, 78)]; gt += [(S3(f + i / 4), p, 1.4, 68 - 2 * i) for i, p in enumerate(("D3", "A3", "D4", "F4"))] + [(S3(f + 1) + .02 * j, p, 1.2, 74 - 4 * j) for j, p in enumerate(("D3", "A3", "D4", "F4", "A4", "E5"))]; dr.append((S3(f + 1), "ride", 36))
    TUBE = [pb.HighpassFilter(70), pb.LowpassFilter(8000), pb.HighShelfFilter(3000, 2), pb.Distortion(2), pb.Compressor(-22, 2, 14, 180)]
    m.bus("acc", "music", level=-21.8, fx=TUBE + [pb.PeakFilter(1800, -2.5, .8), pb.PeakFilter(500, -2, .8)], send={"plate": -9, "hall": -12}, pan=.14, duck=-6); m.bus("pad", "music", level=-28, fx=TUBE, send={"hall": -9}, pan=.2, duck=-6); m.bus("gtr", "music", level=-20.5, fx=TUBE, send={"plate": -13, "room": -12}, pan=-.26, duck=-6); m.bus("bass", "music", level=-24, fx=[pb.HighpassFilter(45), pb.LowpassFilter(2200), pb.Distortion(2)], send={"room": -16}, duck=-3); m.bus("drums", "music", level=-29, fx=[pb.LowpassFilter(8000)], send={"plate": -12}, duck=-4)
    ac.sort(); m.play("acc", PRG["accordion"], arch(ac, 8), cc=swell(ac, 66, 112), human=.012); m.play("pad", PRG["slowstr"], lo, human=.02); m.play("gtr", PRG["nylon"], gt, human=.009); m.play("bass", PRG["upright"], bs, human=.008); m.kit("drums", drum(dr), kit=40, human=.006)
    band = ["acc", "pad", "gtr", "bass", "drums"]
    for q in ("gtr", "bass"): m.ride(q, [(0, -8), (lock - .2, -6), (lock + .02, 0)])
    if S2.a + S2.u < seal < S2.z: hole(m, ["acc", "pad", "drums"], seal - .5 * S2.u, seal, -30); hole(m, ["gtr", "bass"], seal - .25 * S2.u, seal, -30)
    h = H[now(cd, seal)]; m.play("gtr", PRG["nylon"], [(seal + .01 * j, p, 1.0, 96) for j, p in enumerate([midi(h[0]) + 12] + h[1])]); m.play("bass", PRG["upright"], [(seal, h[0], .8, 100)])

    # 深夜の放送室：布と紙と、やわらかい打鍵。近い音は短い部屋、遠い音は長い廊下
    m.bus("soft", "sfx", level=-26, fx=[pb.LowpassFilter(3600), pb.LowShelfFilter(250, 4)], send={"room": -11}); m.bus("paper", "sfx", level=-26, fx=["lowcut", pb.HighShelfFilter(6000, -3)], send={"room": -11}); m.bus("feet", "sfx", level=-35, fx=[pb.LowpassFilter(1900)], send={"hall": -4}); m.bus("cloth", "sfx", level=-32, fx=["lowcut", pb.LowpassFilter(7000)], send={"room": -12})
    for i, p in enumerate(passes): strike(m, "soft", KNOB[(i * 3) % 4], p, -6, -.2 + .2 * i, .7 + .05 * i)
    strike(m, "soft", "p01_click2", lock, 1, 0, .55); m.foley("cloth", "p01_coat1", lock + .1, -3, -.3, .9, fade=(.1, .3))
    a, z = m.ev("paper_up"); glide(m, "paper", "p01_letter1", a, z, 0, .2, .8); glide(m, "cloth", "p01_coat2", a, z + .15, 0, .2, .85, fade=(.06, .2))
    for i, t in enumerate(m.evs("print_char")): strike(m, "soft", TYPE[(i * 4 + 1) % 9], t, -1 + .4 * i + even(TYPE[(i * 4 + 1) % 9], TYPE), .2, .62 + .025 * i); strike(m, "paper", "p01_page4", t, -13, .25, 1.1 + .06 * i, cut=(0, .2), fade=(.002, .08))
    a, z = m.ev("small_type"); n = 15
    for i in range(n): strike(m, "soft", TYPE[(i * 4 + 2) % 9], a + (z - a) * i / n, -11 + 2.5 * np.sin(i * 1.9) + even(TYPE[(i * 4 + 2) % 9], TYPE), .3 - .5 * i / n, .8 + .04 * np.sin(i * 2.7))
    walkers(m, "feet", rate=.82, steps=2); strike(m, "soft", "p01_deskthud", seal, 3, -.25, .7); strike(m, "soft", "p01_woodhit", seal, -8, -.2, .62); m.foley("cloth", "p01_coat2", seal - .02, -3, -.3, 1.2, cut=(.55, 1.0), fade=(.01, .15))
    a, z = m.ev("roll_up"); glide(m, "paper", "p01_letter3", a, z, 0, .1, .75); glide(m, "cloth", "p01_coat1", a, z + .1, 1, -.2, .8, fade=(.06, .2)); strike(m, "paper", "r06_page1", z, -8, .1, .7)
    a = m.ev("needle_rise")[0]; d = nm - a + .9; t = np.arange(int(d * SR)) / SR; f = curve(d, [(0, 98), (nm - a, 147), (d, 139)]); ph = 2 * np.pi * np.cumsum(f) / SR; w = (np.sin(ph) + .45 * np.sin(2.007 * ph) + .25 * np.sin(3.02 * ph)) * (1 + .5 * np.sin(2 * np.pi * np.cumsum(curve(d, [(0, 3), (nm - a, 11), (d, 5)])) / SR)) * curve(d, [(0, 0), (nm - a - .05, 1), (nm - a + .05, .5), (d, 0)])
    m.bus("tube", "sfx", level=-29, fx=[pb.Distortion(6), pb.LowpassFilter(1800), pb.Chorus(.5, .4, 9, 0, .5)], send={"hall": -8}, pan=-.25); m.put("tube", w * .2, a, 0, 0, hit="tube"); glide(m, "soft", "p01_wind", a, nm, -10, -.3, .6, fade=(.03, .02)); m.foley("soft", "p01_type4", nm, 0, -.3, .5); strike(m, "soft", "p01_deskthud", nm, -1, -.3, .85); m.foley("soft", "p01_click3", nm + .2, -9, -.3, .9)
    m.foley("horn", "p01_horn", max(0, nm + .45), -1, 0, .615, cut=(.3, 2.6), fade=(.6, 1.6)); m.bus("air", "sfx", level=-33, fx=[pb.LowpassFilter(1800)], send={"hall": -6}); glide(m, "air", "whoosh_long", pull[0], pull[0] + .8 * (pull[1] - pull[0]), 0, 0, .6, fade=(.08, .5))
    for i, t in enumerate(m.evs("question")): strike(m, "paper", "p01_page4", t, -9, -.2 + .2 * i, 1.0 + .1 * i, cut=(0, .25), fade=(.002, .08)); strike(m, "soft", TYPE[i], t, -9 + even(TYPE[i], TYPE), -.2 + .2 * i, .6)
    m.bus("warm", "amb", level=-50, fx=[pb.LowpassFilter(4000), pb.HighpassFilter(90)]); [m.foley("warm", "p01_crackle", i * 4.9, 0, 0, .7, fade=(.2, .2)) for i in range(int(m.D / 4.9) + 1)]
    m.master = dict(voice_space=("room", -21), target=-15.5)
