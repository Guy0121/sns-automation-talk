"""P03 深夜の人間観察。監視映像・早送り・巻き戻し・消える蛍光灯。怖さは「余白」と近い物音で作る。曲は全部オリジナル。
A 深夜特番＝低い持続音、逆回しのピアノ、こする弦、遠い太鼓／靴音・映像の乱れ・早送り・灯が切れる　B 耳元の怪談＝音程の揺れるオルゴールと低音の弓／きしみ・水滴・心音・衣擦れ　C 事件報道＝冷たい電子音の 16 分と低いピアノ、秒針／無線・写真機・頭出し・鉄の扉
場面ごとに拍で組み、「赤い一打」の前で息を止め、灯が消えたら曲も消える。最後の拍で終わる。"""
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




def warp(x, speed):                                       # 速さの曲線で読み出す（早送り・巻き戻し・回転むら）。x: 2 列、speed: 出力の標本ごとの速さ
    p = np.cumsum(speed); p = p[p < len(x) - 2]; return np.stack([np.interp(p, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)


def chatter(m, bus, a, z, lo=2.6, hi=6.5, gain=0, rev=False):      # 早送りの「キュルキュル」：本物の人声のざわめきを速く回し、頭の擦れでふるわせる
    x = load_foley("murmur"); x = np.concatenate([x, x[::-1], x]); x = x[::-1] if rev else x; n = int((z - a) * SR); t = np.arange(n) / SR; k = t / (z - a); y = warp(x, (lo + (hi - lo) * k ** 1.5) * (1 + .10 * np.sin(2 * np.pi * 9 * t) + .05 * np.sin(2 * np.pi * 23 * t)))
    n = len(y); e = np.minimum(1, np.minimum(t[:n] / .05, (z - a - t[:n]) / .03)) * (.72 + .28 * np.sin(2 * np.pi * (5 + 8 * k[:n]) * t[:n])); m.put(bus, y * e[:, None], a, gain, 0, hit="chatter")


def tear(m, bus, t, seed=0, gain=0, z=.11):               # 映像の乱れ：火花の雑音・砕けた声・低い段差。画面の乱れと同じ長さ
    R = np.random.default_rng(seed + 7); a = .07; n = int((a + z) * SR); q = np.arange(n) / SR; x = np.zeros((n, 2))
    for nm, c, g in (("p03_spark3", .1 + .3 * seed, .9), ("p03_ff", .2 + .5 * seed, .5), ("murmur", 1.0 + 2 * seed, .5)): y = load_foley(nm)[int(c * SR):][:n]; x[: len(y)] += y / (np.abs(y).max() + 1e-6) * g
    k = int(.018 * SR); g = np.repeat(R.choice([0, .25, 1, 1], n // k + 1), k)[:n]; x = np.round(x * 18) / 18 * g[:, None]; x[int(a * SR):] *= np.linspace(1, .15, n - int(a * SR))[:, None]; m.put(bus, x * .5, t - a, gain, 0); strike(m, bus, f"p03_boom{seed % 3 + 1}", t, gain - 2, 0, 1.0 + .06 * seed)


def back(notes, prog, dur, font="ms"):                    # 逆回し：弾いた音を裏返し、終わりの瞬間に吸い込まれる
    x = sampled(prog, [(0, p, dur * 1.2, v) for p, v in notes], font=font, tail=dur + 1); n = int(dur * SR); y = x[:n][::-1].copy(); y[: int(.3 * n)] *= np.linspace(0, 1, int(.3 * n))[:, None] ** 2; return y


def people(m, bus, names, gain=0, rate=1.0, far=.55):     # 通りの靴音：右の遠くから列の後ろへ
    f = m.evs("step") + m.evs("join")
    for i, t in enumerate(f): x = i / max(1, len(f) - 1); strike(m, bus, names[i % len(names)], t, gain - 6 * (1 - x) * far, .8 - .95 * x, rate * (1 + .05 * ((i * 3) % 4 - 1.5)))


HEEL = [f"p03_heel{i}" for i in (1, 3, 2, 5, 4, 6, 7)]


# ================================================================ A 深夜特番の低い語り
def A(m):
    S = secs(m); g = m.evs("glitch"); red = m.ev("red_hit"); off = m.ev("light_off"); sign = m.ev("sign"); look = m.ev("look_back"); pop = m.evs("timelapse_pop"); van = m.evs("vanish"); ff = m.ev("line_grow"); con = m.ev("cone_on"); gz = m.ev("gaze_turn")
    # 旋律：半音でにじむ 4 音の節。ピアノ 1 本、長い響き
    pn, dn, st_, tr, os_ = [], [], [], [], []; TH = [["A4 - - Bb4", "A4 - F4 E4"], ["D5 - Eb5 -"], ["D5 - - Eb5", "D5 - Bb4 A4", "C#5 - - -"], ["A4 - - Bb4", "A4 - F4 E4", "D4 - - -"]]; BASS = [["D2", "Bb1"], ["G1"], ["G1", "Eb2", "A1"], ["D2", "Bb1", "A1"]]
    CH = {"D2": ("D3", "A3", "F4", "E4"), "Bb1": ("F3", "Bb3", "D4", "A4"), "G1": ("G3", "Bb3", "D4", "A4"), "Eb2": ("G3", "Bb3", "Eb4", "D4"), "A1": ("G3", "A3", "C#4", "Bb4")}
    for i, s_ in enumerate(S):
        for b in range(0, s_.n, 2):
            t = s_(b); j = b // 2; c = TH[min(i, 3)]; r = BASS[min(i, 3)][j % len(BASS[min(i, 3)])]; d = min(2, s_.n - b) * s_.u
            if not (i == len(S) - 1 and t > off - .1): dn += [(t, r, d * 1.05, 84), (t, midi(r) + 12, d * 1.05, 66), (t, midi(r) + 19, d * 1.05, 52)]
            if t < off - .1:                              # 和音は弦が薄く支え、ピアノが遠くで 8 分をたたく
                st_ += [(t, p, d * 1.06, 60 + 5 * i) for p in CH[r][:3]]
                os_ += [(s_(b + k / 2), CH[r][[0, 1, 3, 1][k % 4]], s_.u * .9, 44 + 8 * (k % 4 == 0)) for k in range(int(round(d / s_.u * 2))) if s_(b + k / 2) < off - .15 and not red - .7 * s_.u < s_(b + k / 2) < red + .3]
            if i != 1 and d > s_.u * 1.5:
                q = [n for n in line(c[j % len(c)], t, s_.u, vel=76 + 4 * i, legato=1.6, acc=(6, 0, 0, 0)) if not (red - s_.u * .7 < n[0] < red + .2) and not (i == len(S) - 1 and n[0] > off - .25)]; pn += q + [(a, midi(p) - 12, e, v - 16) for a, p, e, v in q]
    st = S[1]; n = max(4, st.n * 4)                       # 早送り：弦のふるえが半音ずつせり上がる
    for k in range(n): x = k / n; tr += [(st(st.n * x), midi(p) + int(x * 8), st.n * st.u / n * 1.05, 44 + 60 * x) for p in ("D4", "Eb4", "A4")]
    pn += [(t, midi(p), .5, 40 + 5 * i) for i, (t, p) in enumerate(zip(pop, ("D5", "F5", "A5", "Bb5", "D6", "F6", "A6", "Bb6", "C#7", "D7")))]
    m.bus("str", "music", level=-23.5, fx=[pb.HighpassFilter(130), pb.PeakFilter(450, -4, .8), pb.HighShelfFilter(3000, 3)], send={"hall": -9}, width=1.2, duck=-6); m.play("str", PRG["slowstr"], st_, human=.02, cc=[(0, 11, 70)] + [(s_(q), 11, int(74 + 34 * np.sin(q / max(1, s_.n) * np.pi))) for s_ in S for q in range(s_.n)]); m.bus("ost", "music", level=-25, fx=[pb.HighpassFilter(200), pb.PeakFilter(450, -3, .8), pb.LowpassFilter(6500)], send={"hall": -9}, pan=.25, duck=-6); m.play("ost", PRG["grand"], os_, human=.008, cc=[(0, 64, 100)])
    m.bus("drone", "music", level=-26.5, fx=[pb.HighpassFilter(45), pb.LowpassFilter(900), pb.Compressor(-22, 2, 30, 250)], send={"hall": -13}, duck=-3); m.bus("piano", "music", level=-18.5, fx=[pb.HighpassFilter(110), pb.PeakFilter(420, -4, .8), pb.HighShelfFilter(3500, 4), pb.LowpassFilter(9000)], send={"hall": -9, "church": -15}, pan=-.12, duck=-5); m.bus("rev", "music", level=-22, fx=[pb.HighpassFilter(90), pb.LowpassFilter(6500)], send={"hall": -9}, duck=-4); m.bus("trem", "music", level=-25.5, fx=[pb.HighpassFilter(220), pb.LowpassFilter(6500)], send={"hall": -8}, width=1.3, duck=-6); m.bus("drum", "music", level=-24.5, fx=[pb.HighpassFilter(45), pb.LowpassFilter(1800)], send={"hall": -8}, duck=-2); m.bus("scrape", "music", level=-32, fx=[pb.HighpassFilter(260), pb.LowpassFilter(5200)], send={"church": -5}, pan=.35, duck=-6)
    m.play("drone", PRG["contrabass"], dn, human=.02, cc=[(0, 11, 60)] + [(s_(b), 11, int(76 + 30 * np.sin(b * 1.3) ** 2)) for s_ in S for b in range(s_.n)]); N = int(off * SR); q = np.arange(N) / SR; f0 = hz("D1"); sub = sum(np.sin(2 * np.pi * f0 * k * (1 + d) * q + k) * w for k, d, w in ((1, 0, .9), (1, .009, .6), (2, 0, .5), (2, -.006, .45), (3, .003, .22))) * (.75 + .25 * np.sin(2 * np.pi * .23 * q)) * np.minimum(1, q / .4) * np.clip((off - q) / .02, 0, 1); m.put("drone", np.tanh(sub * .8) * .10, 0)
    m.play("piano", PRG["grand"], pn, cc=[(0, 64, 127)], human=.015); m.play("trem", PRG["trem"], tr, human=.004); m.bus("ice", "music", level=-28, fx=[pb.HighpassFilter(600)], send={"hall": -5}, pan=.3, duck=-6); m.play("ice", PRG["celesta"], [(t + .012, midi(p) + 12, d, v * .8) for t, p, d, v in pn[::2] if t < off - .2], human=.01)
    for i, t in enumerate(g): x = back([(p, 92) for p in (("D3", "A3", "Eb4", "Bb4"), ("G2", "D3", "Ab3", "F4"), ("A2", "E3", "Bb3", "G4"))[i % 3]], PRG["grand"], min(1.7, t * .8)); m.put("rev", x, t - len(x) / SR - .01, 0, [-.2, .2, 0][i % 3])
    x = back([(p, 96) for p in ("C#3", "G3", "D4", "Ab4")], PRG["grand"], min(1.6, (red - g[1]) * .7)); m.put("rev", x, red - len(x) / SR - .14, 0)
    beat = [(s_(b), 96 if b == 0 else 70) for i, s_ in enumerate(S) for b in range(s_.n) if (b % 4 == 0 or b % 4 == 3 and i != 1 or i == 1) and s_(b) < off - .2 and not red - .5 * s_.u < s_(b) < red + .25 * s_.u]
    m.play("drum", PRG["taiko"], [(t, "D2", 1.0, v) for t, v in beat] + [(t + m.beat * .25, "D2", .6, v - 34) for t, v in beat if v > 90], human=.012)
    m.foley("scrape", "p03_vscrape2", max(0, g[0] - 1.3), 0, 0, .8, cut=(.2, 1.9), fade=(.9, .08)); m.foley("scrape", "p03_vscrape3", max(0, red - 1.4), 2, 0, .9, cut=(.3, 1.8), fade=(1.0, .05)); m.foley("scrape", "p03_bowbell", look - .05, 4, 0, .5, cut=(.1, 3), fade=(.3, .8))
    m.bus("hit", "music", level=-21, fx=[pb.HighpassFilter(36), pb.Compressor(-18, 3, 12, 160)], send={"church": -12}, duck=-1); m.play("hit", PRG["grand"], [(red, p, 2.6, v) for p, v in (("D1", 120), ("Eb1", 96), ("D2", 112), ("A2", 84))]); m.play("hit", PRG["taiko"], [(red, "D2", 1.4, 124), (red, "A1", 1.4, 110)]); m.play("hit", PRG["trem"], [(t, p, max(.3, m.ev("label") - t), 72 + 12 * i) for i, (t, p) in enumerate(zip(m.evs("outline"), ("D4", "Ab4", "Eb5")))])
    L = S[-1]; m.play("hit", PRG["grand"], [(sign, "A1", 1.6, 82), (sign, "Bb1", 1.6, 66), (look, "Eb6", 2.2, 62), (look + .02, "A5", 2.2, 48), (L(L.n - 1), "D1", 1.0, 96), (L(L.n - 1), "D2", 1.0, 84)]); m.play("hit", PRG["taiko"], [(L(L.n - 1), "D2", 1.0, 92)])
    band = ["ice", "str", "ost", "drone", "piano", "trem", "drum", "rev", "scrape"]
    if g[1] + .6 < red: hole(m, band, red - .22 * m.beat - .05, red, -40)
    # 灯が消えたら、低音だけが残る。札のあと、節の頭だけがぽつりと戻る
    m.bus("after", "music", level=-24, fx=[pb.HighpassFilter(60), pb.PeakFilter(420, -3, .8), pb.HighShelfFilter(3500, 3)], send={"hall": -7}, pan=-.1, duck=-5); k0 = int(np.ceil((sign - L.a) / L.u + .4)); r = [k for k in range(k0, L.n - 1) if abs(L(k) - look) > .3 * L.u]
    m.play("after", PRG["grand"], [(L(k), p, L.u * 2, 62 - 3 * i) for i, (k, p) in enumerate(zip(r, ("A4", "Bb4", "A4", "F4", "E4", "F4", "A4")))] + [(L(k), midi(p) - 12, L.u * 2, 48) for k, p in zip(r, ("A4", "Bb4", "A4", "F4", "E4", "F4", "A4"))], cc=[(0, 64, 127)], human=.015); m.play("after", PRG["slowstr"], [(sign + .1, p, L(L.n - .4) - sign - .1, 54) for p in ("D3", "A3", "E4")], cc=[(0, 11, 60), (sign + .1, 11, 50), (L(L.n - 1), 11, 100)]); m.play("after", PRG["contrabass"], [(sign + .1, "D2", L(L.n - .4) - sign - .1, 60)])
    for b in ("str", "ost", "drone", "piano", "trem", "drum"): m.B[b]["ride"] = sorted(m.B[b]["ride"] + [(off - .01, 0), (off + .06, -30), (m.D, -34)])

    m.bus("feet", "sfx", level=-27, fx=[pb.HighpassFilter(100), pb.HighShelfFilter(3000, 3)], send={"alley": -12, "hall": -17}, duck=-2); people(m, "feet", HEEL, rate=.94); m.foley("feet", "p03_cloth", m.ev("join") + .05, -12, -.1, 1.0, cut=(.5, 1.1), fade=(.05, .2))
    m.bus("tv", "sfx", level=-22.5, fx=[pb.HighpassFilter(120), pb.LowpassFilter(7500), pb.Distortion(4)], send={"room": -13}, duck=-3); m.bus("tape", "sfx", level=-28, fx=[pb.HighpassFilter(420), pb.LowpassFilter(5600)], send={"plate": -13}, duck=-5)
    for i, t in enumerate(g): tear(m, "tv", t, i, 0)
    chatter(m, "tape", ff[0], ff[1], gain=0); m.foley("tape", "p03_ff", ff[0], -7, .2, 1.3, dur=ff[1] - ff[0], fade=(.03, .05))
    for i, t in enumerate(pop): strike(m, "tape", HEEL[i % 7], t, -1 + .5 * i, np.sin(i * 1.7) * .7, 1.7 + .13 * i)
    m.bus("lamp", "sfx", level=-26, fx=[pb.HighpassFilter(90), pb.LowpassFilter(8000)], send={"alley": -9}, duck=-2); strike(m, "lamp", "p03_contactor", con, -4, .5, 1.25, cut=(0, .8), fade=(.002, .3)); m.foley("lamp", "p03_whine", con, -20, .4, .5, cut=(0, .8), fade=(.02, .4))
    m.foley("lamp", "p03_creak2", gz[0], -13, .3, .72, dur=gz[1] - gz[0] + .1, fade=(.08, .1)); strike(m, "tv", "bassdrum", red, 3, 0, .9, cut=(0, 1.3), fade=(.002, .6))
    for i, t in enumerate(m.evs("outline")): m.foley("lamp", "p03_spark1", t, -10 + i, -.2 - .25 * i, 1.0 + .15 * i, cut=(.02, .2), fade=(.002, .1)); strike(m, "lamp", "p03_step0", t, -9, -.2 - .25 * i, .8)
    strike(m, "lamp", "p01_type2", m.ev("label"), -5, -.2, .7); strike(m, "lamp", "p01_type6", m.ev("label") + .06, -8, -.2, .8)
    chatter(m, "tape", g[-1] + .02, van[-1] + .14, lo=5.5, hi=3.0, gain=-3, rev=True); m.foley("tape", "p03_rewind", g[-1], -4, 0, 1.2, cut=(0, 1.8), dur=van[-1] - g[-1] + .16, fade=(.02, .04))
    for i, t in enumerate(van): m.foley("feet", HEEL[(i * 2 + 1) % 7], t - .0, -2, .7 - .3 * i, .9, rev=True, fade=(.002, .01)); m.foley("tv", "p03_spark2", t, -9, .7 - .3 * i, 1.1 + .08 * i, cut=(.05 + .12 * i, .15 + .12 * i), fade=(.002, .05))
    m.bus("switch", "sfx", level=-23, fx=[pb.HighpassFilter(70), pb.LowShelfFilter(250, 4)], send={"room": -12, "alley": -15}, pan=-.3, duck=-1); strike(m, "switch", "p03_switch2", off, 0, 0, .8); strike(m, "switch", "p03_contactor", off, -17, 0, 1.4, cut=(0, .35)); m.foley("lamp", "p03_spark1", max(0, off - .16), -12, -.3, 1.2, cut=(0, .16), fade=(.03, .01)); m.foley("lamp", "glass_clink", off + .09, -24, -.3, .8)                       # 蛍光灯が切れる：接点の音、冷えるガラス
    strike(m, "lamp", "p01_woodhit", sign, -2, -.3, .95)
    for k in range(1, 5): strike(m, "lamp", "knock", sign + .17 * k + .012 * k * k, -9 - 3.5 * k, -.3 + .06 * (-1) ** k, 1.35 + .05 * (k % 2))                                                        # 札が揺れて、扉に当たる
    m.foley("lamp", "p03_cloth", look - .02, -14, .1, .9, cut=(.6, 1.2), fade=(.04, .2)); m.foley("lamp", "p03_step0", look, -14, .1, .7)
    m.bus("hum", "amb", level=-44, fx=[pb.HighpassFilter(90), pb.LowpassFilter(5000)], send={"room": -14}, pan=-.35); [m.foley("hum", "p03_fridge", k * 7.7, 0, 0, 1, cut=(0, min(8, off - k * 7.7)), fade=(.1, .004)) for k in range(3) if off - k * 7.7 > .2]
    m.bus("night", "amb", level=-48, fx=[pb.LowpassFilter(1400)], send={"alley": -8}); [m.foley("night", "wind_soft", k * 4.0, 0, .3 * (-1) ** k, .8, fade=(.6, .8)) for k in range(int(m.D / 4) + 1)]
    m.master = dict(voice_space=("hall", -23), target=-15)


# ================================================================ B 耳元の怪談
def B(m):
    S = secs(m); g = m.evs("glitch"); red = m.ev("red_hit"); off = m.ev("light_off"); sign = m.ev("sign"); look = m.ev("look_back"); pop = m.evs("timelapse_pop"); van = m.evs("vanish"); ff = m.ev("line_grow"); con = m.ev("cone_on"); gz = m.ev("gaze_turn"); L = S[-1]
    # 子守歌。歌えるのに、三つ目の音だけ少し違う
    TH = [(("A2", "E3"), "E5 A5 C6 B5"), (("E2", "B2"), "G#5 - E5 -"), (("F2", "C3"), "F5 A5 C6 E6"), (("E2", "G#2"), "B5 - G#5 -"), (("D2", "A2"), "D5 F5 A5 G#5")]
    mb, bw, lo = [], [], []; idx = 0
    for i, s_ in enumerate(S[:-1]):
        for b in range(0, s_.n, 2):
            (r, f), c = TH[idx % 5]; idx += 1; t = s_(b); d = min(2, s_.n - b); q = line(" ".join(c.split()[: d * 2]), t, s_.u, vel=72, legato=1.5, acc=(10, 0, 4, 0)); q = [n for n in q if not red - .75 * s_.u < n[0] < red + .6 * s_.u]; mb += q
            if i != 1: mb += [(t, midi(r) + 24, s_.u, 54), (s_(b + min(1, d - .5)), midi(f) + 24, s_.u, 46)]
            bw += [(t, r, d * s_.u * 1.04, 80), (t + s_.u * .5, midi(f), d * s_.u * .8, 52)]
    for i, (t, p) in enumerate(zip(pop, ("A5", "C6", "E6", "F6", "G#6", "A6", "C7", "E7", "F7", "G#7"))): mb.append((t, p, .6, 56 + 3 * i))
    W = L(L.n) - 0; e = [(sign, "A5"), (look, "C6")]; k0 = int(np.ceil((sign - L.a) / L.u + .35)); mb2 = [(t, p, 1.6, 74) for t, p in e] + [(look + .55 * L.u, "B5", 1.6, 60), (L(L.n - 1), "E5", 1.4, 66), (L(L.n - 1), "B4", 1.4, 54)] + [(L(k), ("A3", "E4", "C4")[(k - k0) % 3], 1.8, 52) for k in range(k0, L.n - 1)]                        # 灯が消えてからは、一音ずつ。最後は解決しない
    raw = sampled(PRG["musicbox"], sorted(mb + mb2, key=lambda n: n[0]), tail=2, human=.012); n = len(raw); q = np.arange(n) / SR
    m.bus("box", "music", level=-18.5, fx=[pb.HighpassFilter(240), pb.HighShelfFilter(5500, -2), pb.PeakFilter(1100, 2, .8), pb.PeakFilter(2600, -3, .8)], send={"room": -9, "church": -10}, pan=-.12, duck=-6)
    for c, k, pn_, gn in ((0, .0, -.35, 0), (-.24, 1.7, .4, -5)): sp = 2 ** ((c + .30 * np.sin(2 * np.pi * .55 * q + k) + .10 * np.sin(2 * np.pi * 3.1 * q + k)) / 12); pos = np.arange(n) + np.cumsum(sp - 1 - (sp - 1).mean()); m.put("box", np.stack([np.interp(pos, np.arange(n), raw[:, j]) for j in (0, 1)], 1), 0, gn, pn_)      # 回転むら：同じ節がわずかにずれて二重に
    bk = sampled(PRG["musicbox"], [(k * m.beat / 4, p, .5, 78) for k, p in enumerate(("E5", "G#5", "B5", "D6", "C6", "A5", "F5", "E5", "D5", "B4", "G#4", "E4"))], tail=.5); dv = van[-1] + .2 - g[-1]; bk = bk[: int(dv * 1.5 * SR)][::-1]; bk = warp(bk, np.linspace(1.9, 1.1, int(dv * SR))); m.put("box", bk, g[-1] + .02, -1, .1, hit="rewound box")                             # 巻き戻し：オルゴールも逆さに回る
    bw += [(off + .25, "A1", L(L.n - .3) - off - .25, 72), (off + .25, "E2", L(L.n - .3) - off - .25, 58), (off + .25, "A2", L(L.n - .3) - off - .25, 58)]; bw += [(g[-1], "E2", off - g[-1], 88), (g[-1], "F2", off - g[-1], 64)] if off - g[-1] > .3 else []
    m.bus("bow", "music", level=-20.5, fx=[pb.HighpassFilter(38), pb.LowpassFilter(1500)], send={"church": -11}, pan=.15, duck=-3); m.play("bow", PRG["contrabass"], [(t, midi(p), d, v) for t, p, d, v in bw], human=.03, cc=swell(sorted(bw, key=lambda n: n[0]), 58, 116)); m.play("bow", PRG["cello"], [(t, midi(p) + 12, d, v * .55) for t, p, d, v in bw[::2]], human=.03, gain=-3)
    hz_ = [(S[1](b), p, S[1].u * 1.05, 50 + 12 * b) for b in range(S[1].n) for p in (("A3", "C4", "E4"), ("A3", "D4", "F4"), ("B3", "D4", "G#4"), ("C4", "E4", "A4"))[b % 4]] + [(off + .3, p, L(L.n - .3) - off - .3, 58) for p in ("A3", "E4")] + [(look, "C4", max(.5, L(L.n - .3) - look), 58)]
    m.bus("str", "music", level=-24, fx=[pb.HighpassFilter(170), pb.LowpassFilter(5200)], send={"church": -9}, width=1.3, duck=-6); m.play("str", PRG["slowstr"], hz_, human=.02)
    m.bus("harm", "music", level=-33, fx=[pb.HighpassFilter(180), pb.LowpassFilter(3500)], send={"church": -5}, pan=-.4, duck=-5); m.foley("harm", "p03_bassharm", g[1] + .02, 0, 0, 1.0, cut=(0, max(.6, red - g[1] - .15)), fade=(.5, .05)); m.foley("harm", "p03_vscrape2", max(0, red - 1.5), -2, .5, .6, cut=(.3, 1.2), fade=(1.1, .03)); m.foley("harm", "p03_bassharm", off + .3, -7, 0, .5, cut=(2, 2 + (m.D - off) * .5), fade=(1.0, .5))

    # 心音：ふつう → 早送りで倍 → 赤い一打で止まる → 最後に一度だけ
    m.bus("heart", "sfx", level=-26, fx=[pb.HighpassFilter(34), pb.LowpassFilter(320), pb.LowpassFilter(500)], send={"room": -16}, duck=-1); H = [(s_(b), 0) for i, s_ in enumerate(S[:3]) for b in (np.arange(0, s_.n, .5) if i == 1 else range(s_.n)) if s_(b) < red - .9 * s_.u or i < 2] + [(L(L.n - 2), -1)]
    for t, v in H: k = .5 if S[1].a <= t < S[1].z - .01 else 1.0; strike(m, "heart", "p03_boom1", t, v, 0, .8); strike(m, "heart", "p03_boom2", t + .26 * (k ** .5), v - 5, 0, .92)
    m.bus("near", "sfx", level=-28, fx=[pb.HighpassFilter(110), pb.HighShelfFilter(6000, 2)], send={"room": -17}, duck=-2); m.bus("room", "sfx", level=-28.5, fx=[pb.HighpassFilter(140), pb.LowpassFilter(5200)], send={"church": -7, "room": -14}, duck=-3); m.bus("feet", "sfx", level=-28, fx=[pb.LowpassFilter(3800)], send={"alley": -6}, duck=-2)
    people(m, "feet", ["p01_loafer2", "p01_loafer5", "p01_loafer1", "p01_loafer4", "p01_loafer7", "p01_loafer8"], rate=.8); m.foley("near", "p03_cloth", m.ev("join") - .02, -2, -.2, .85, cut=(.4, 1.5), fade=(.06, .3)); strike(m, "room", "p03_floor", m.ev("join"), -5, .2, .8, cut=(0, .8))
    drip = [(s_(b + o), k) for k, (s_, b, o) in enumerate([(s_, b, .62 + .3 * ((b * 7 + i) % 3) / 3) for i, s_ in enumerate(S) for b in range(0, s_.n, 2) if i != 1])]
    for t, k in drip:
        if t < m.D - .5 and not red - .4 < t < red + .4: strike(m, "room", ["p03_drip1", "p03_drip2", "p03_drip3"][k % 3], t, -4 - (k % 3), [.6, -.5, .3, -.7][k % 4], [1.0, .86, 1.1, .78][k % 4])
    x = load_foley("p03_breath")
    for t, d, gn, r in [(max(.05, g[0] - 1.0), 1.0, -4, False), (max(0, red - 1.05), .9, 0, False), (off + .35, 1.3, -3, True), (look + .12, .8, -2, False)]: m.foley("near", "p03_breath", t, gn, .45, .8, dur=d, fade=(d * .45, d * .4), rev=r)                                # 耳のそばの息
    m.bus("tv", "sfx", level=-29, fx=[pb.HighpassFilter(150), pb.LowpassFilter(4200)], send={"room": -11}, duck=-3)
    for i, t in enumerate(g): tear(m, "tv", t, i, -2); strike(m, "room", "p03_creak1", t, -5, [-.4, .4, 0][i % 3], [.7, .82, .6][i % 3])
    m.bus("tape", "sfx", level=-30, fx=[pb.HighpassFilter(300), pb.LowpassFilter(3000)], send={"church": -9}, duck=-5); chatter(m, "tape", ff[0], ff[1], lo=1.8, hi=4.2)
    for i, t in enumerate(pop): strike(m, "feet", f"p01_loafer{i % 8 + 1}", t, -6 + .5 * i, np.sin(i * 1.7) * .7, 1.25 + .07 * i)
    m.foley("room", "bowl_bell", con - .02, -14, .4, .5, cut=(0, 2.2), fade=(.05, 1.0)); strike(m, "near", "p03_step0", con, -10, .3, .6); m.foley("near", "p03_creak2", gz[0], 0, .3, .62, cut=(0, 1.1), dur=gz[1] - gz[0] + .15, fade=(.05, .1))                    # 首が回る、きしみ
    m.bus("hit", "music", level=-22.5, fx=[pb.HighpassFilter(34), pb.LowpassFilter(4500)], send={"church": -8}, duck=-1); m.play("hit", PRG["contrabass"], [(red, p, 1.5, 116) for p in ("A1", "Bb1")]); m.play("hit", PRG["trem"], [(red, p, 1.2, 84) for p in ("A3", "Bb3", "E4")]); m.play("hit", PRG["taiko"], [(red, "A1", 1.3, 122)]); strike(m, "heart", "p03_boom3", red, 5, 0, .75)
    for i, t in enumerate(m.evs("outline")): strike(m, "room", "p03_drip1", t, -4, -.2 - .25 * i, .7 + .12 * i); m.foley("near", "p03_cloth", t, -10, -.2 - .25 * i, 1.2, cut=(.6 + .2 * i, .8 + .2 * i), fade=(.02, .08))
    strike(m, "near", "knock", m.ev("label"), -8, -.2, .8)
    for i, t in enumerate(van): m.foley("near", "blow", t - .0, -9, .7 - .3 * i, 1.0 + .06 * i, cut=(2.6, 2.95), fade=(.01, .18)); strike(m, "feet", f"p01_loafer{i + 1}", t, -4, .7 - .3 * i, .7)                                                               # 一人ずつ、息を吹き消すように
    strike(m, "near", "p01_type6", off, 0, -.3, .55); strike(m, "room", "p03_boom2", off, -6, -.3, 1.1); strike(m, "room", "p01_woodhit", sign, -4, -.3, .75); m.foley("room", "p03_creakdoor", sign + .12, -16, -.35, .8, cut=(.1, 1.2), fade=(.1, .4)); m.foley("near", "p03_creak2", look - .01, -4, .1, .55, cut=(.02, .75), fade=(.01, .2))
    m.bus("wind", "amb", level=-47, fx=[pb.LowpassFilter(900)], send={"church": -8}); [m.foley("wind", "wind_soft", k * 4.0, 0, .3 * (-1) ** k, .7, fade=(.8, .9)) for k in range(int(m.D / 4) + 1)]
    m.foley("near", "windup", .0, -7, -.3, 1.0, cut=(0, min(1.0, S[0].u)), fade=(.004, .1))
    # オルゴールの歯車：曲が鳴っている間だけ、かすかに回る。灯が消えると止まる
    m.bus("gear", "sfx", level=-41, fx=[pb.HighpassFilter(500), pb.LowpassFilter(5200)], send={"room": -9}, pan=-.12, duck=-4); k = 0; t = .0
    while t < off - .05: strike(m, "gear", ["clock1", "clock2"][k % 2], t, -3 * (k % 3), .1 * (-1) ** k, 1.9 + .2 * np.sin(k * .7)); k += 1; t += m.beat / 6 * (.62 if S[1].a < t < S[1].z else 1) * (1 + .06 * np.sin(k))
    m.master = dict(voice_space=("room", -26), target=-16)


# ================================================================ C 淡々とした事件報道
def pluck(f, d, v, bright=1.0, seed=0):                   # 冷たい電子音：のこぎり波を倍音で足し、明るさが先に消える。左右でわずかに高さが違う
    n = int(d * SR); t = np.arange(n) / SR; o = np.zeros((n, 2)); K = min(28, int(9000 / f))
    for c, dt in ((0, .9982), (1, 1.0021)):
        for k in range(1, K + 1): o[:, c] += np.sin(2 * np.pi * f * dt * k * t + k * .7 + c) / k * np.exp(-np.maximum(0, t - .03) * (1.0 + k * 1.9 / bright)) * (1 + .5 * np.exp(-((k * f - 900 * bright) / 420) ** 2)) + np.sin(2 * np.pi * f * (2 - dt) * k * t * 1.0009 + k * 1.9) / k * .6 * np.exp(-t * (1.2 + k * 2.2 / bright))      # 2 本目をずらして厚く、明るい山を 900 Hz あたりに
    return o * (np.minimum(1, t / .002) * np.minimum(1, (d - t) / .01))[:, None] * (v / 127) ** 1.5


def C(m):
    S = secs(m); g = m.evs("glitch"); red = m.ev("red_hit"); off = m.ev("light_off"); sign = m.ev("sign"); look = m.ev("look_back"); pop = m.evs("timelapse_pop"); van = m.evs("vanish"); ff = m.ev("line_grow"); con = m.ev("cone_on"); gz = m.ev("gaze_turn"); L = S[-1]
    H = {"Em": ("E2", ["E3", "B3", "G3", "F#4"]), "C": ("C2", ["E3", "B3", "G3", "C4"]), "Am": ("A1", ["E3", "C4", "A3", "B3"]), "B": ("B1", ["D#3", "B3", "F#3", "A3"]), "Bb": ("Bb1", ["D3", "Bb3", "F3", "E4"]), "G": ("G1", ["D3", "B3", "G3", "A3"])}
    PART = [[("Em", "B4 - - C5"), ("C", "B4 - G4 -")], [("Am", "C5 - E5 -"), ("B", "D#5 - F#5 -")], [("Em", ">G5 - - F#5"), ("C", "E5 - B4 -"), ("B", "C5 - A4 -")], [("Am", "C5 - - B4"), ("Em", "G4 - B4 -"), ("C", "E5 - D5 B4"), ("B", "A4 - F#4 -")]]
    sq, pn, bs, dr = [], [], [], []; quiet = (off - .02, L(min(L.n - 1, int(np.ceil((sign - L.a) / L.u + .3)))))
    for i, s_ in enumerate(S):
        P = PART[min(i, 3)]; x = [.35, .8, .6, .3][min(i, 3)]
        for b in range(0, s_.n, 2):
            c = P[(b // 2) % len(P)]; lo, up = H[c[0]]; d = min(2, s_.n - b); t = s_(b); pn += [n for n in line(" ".join(c[1].split()[: d * 2]), t, s_.u, vel=70 + 14 * x, legato=1.3) if not quiet[0] - .1 < n[0] < quiet[1]]
            bs += [(t, lo, d * s_.u * .98, 84)] if not quiet[0] < t < quiet[1] else []
            for k in range(d * 4):
                q = s_(b + k / 4)
                if quiet[0] < q < quiet[1] or q > L(L.n - 1) - .02: continue
                sq.append((q, midi(up[[0, 1, 2, 1, 3, 1, 2, 1][k % 8]]) + (12 if i == 1 and k % 8 > 3 else 0), 78 + (22 if k % 4 == 0 else 8 if k % 4 == 2 else -10) + 10 * x, .5 + x + .35 * np.sin((q / m.D) * 9)))
            for k in range(d):
                q = s_(b + k)
                if not quiet[0] < q < quiet[1]: dr += [(q, "kick", 92 if k == 0 else 66)] + ([(s_(b + k + .5), "hat", 44), (s_(b + k + .75), "hat", 30)] if i in (1, 2) else [(s_(b + k + .5), "hat", 30)]) + ([(q, "stick", 58)] if k == 1 and i > 0 else [])
    m.bus("seq", "music", level=-21, fx=[pb.HighpassFilter(110), pb.Distortion(6), pb.LowpassFilter(3600), pb.Chorus(.4, .3, 9, 0, .4), pb.Delay(m.beat * .75, .25, .16)], send={"plate": -11, "hall": -15}, duck=-6); m.bus("piano", "music", level=-20.5, fx=[pb.HighpassFilter(80), pb.PeakFilter(400, -2, .9), pb.Compressor(-22, 2, 10, 160)], send={"hall": -9, "plate": -13}, pan=.1, duck=-6); m.bus("bass", "music", level=-22, fx=[pb.HighpassFilter(34), pb.LowpassFilter(1300), pb.Distortion(5), pb.Compressor(-20, 3, 10, 120)], duck=-3); m.bus("drums", "music", level=-24, fx=[pb.HighpassFilter(38), pb.Compressor(-18, 3, 8, 90)], send={"room": -13, "plate": -18}, duck=-3); m.bus("pad", "music", level=-24.5, fx=[pb.HighpassFilter(200), pb.LowpassFilter(3800)], send={"hall": -7}, width=1.4, duck=-6)
    for i, (t, p, v, br) in enumerate(sq): m.put("seq", pluck(hz(p), .42, v, .7 + br) * .22, t, 0, .28 * np.sin(i * .8))
    m.play("piano", PRG["grand"], [(t, midi(p) - 12, d, v + 4) for t, p, d, v in pn] + [(t, midi(p) - 24, d, v - 8) for t, p, d, v in pn] + [(t, p, d, 70) for t, p, d, v in bs] + [(t, midi(p) - 12, d, 62) for t, p, d, v in bs if midi(p) > 33], human=.004); m.play("bass", PRG["synbass"], bs, human=0); m.play("bass", PRG["contrabass"], [(t, p, d, 60) for t, p, d, v in bs], gain=-2); m.kit("drums", drum(dr), kit=24, human=.002); m.play("pad", PRG["slowstr"], [(t, midi(p) + o, d * 1.05, 62) for t, p, d, v in bs for o in (24, 31, 36)], human=.01); m.play("pad", PRG["trem"], [(t, midi(p) + 24, d, 40) for t, p, d, v in bs], human=.01, gain=-3)
    band = ["seq", "piano", "bass", "drums", "pad"]
    if g[1] + .6 < red: hole(m, band, red - .5 * m.beat, red, -40, rec=.004)
    m.bus("hit", "music", level=-22, fx=[pb.HighpassFilter(32), pb.Compressor(-18, 3, 10, 120)], send={"hall": -10}, duck=-1); m.play("hit", PRG["grand"], [(red, p, 2.0, 118) for p in ("E1", "E2", "Bb2")] + [(sign, p, 1.4, 88) for p in ("E1", "B1")] + [(look, "Bb5", 1.6, 70), (look + .01, "E5", 1.6, 60)]); m.play("hit", PRG["taiko"], [(red, "E2", 1.0, 118)]); m.play("hit", PRG["trem"], [(t, p, max(.3, m.ev("label") - t), 70 + 10 * i) for i, (t, p) in enumerate(zip(m.evs("outline"), ("E4", "Bb4", "F5")))])
    e = L(L.n - 1); m.play("hit", PRG["grand"], [(e, p, .8, 108) for p in ("E1", "E2", "B2", "G3")]); m.kit("hit", drum([(e, "kick", 112), (e, "stick", 70)]), kit=24); m.put("seq", pluck(hz("E3"), .5, 110, 1.6) * .3, e)

    # 報道局の音：無線・写真機・テープの頭出し・秒針・鉄の扉
    m.bus("clock", "sfx", level=-30, fx=[pb.HighpassFilter(700), pb.LowpassFilter(9000)], send={"room": -12}, pan=-.4, duck=-3)
    for s_ in S:
        for b in range(s_.n):
            t = s_(b)
            if not red - .3 < t < red + .25 and t < e - .02: strike(m, "clock", ["clock1", "clock2"][b % 2], t, 2 if quiet[0] < t < quiet[1] else 0, 0, [1.5, 1.35, 1.55, 1.4][b % 4])                      # 曲が止まっても、秒針は止まらない
    m.bus("radio", "sfx", level=-29, fx=[pb.HighpassFilter(520), pb.LowpassFilter(3000), pb.Distortion(12), pb.LowpassFilter(3400)], send={"room": -12}, pan=.45, duck=-8)

    def squelch(t, name, gain=0): z = load_foley("p03_spark2"); m.foley("radio", "p03_spark2", t - .02, gain - 6, 0, 1.3, cut=(.1, .17), fade=(.002, .03)); m.foley("radio", name, t + .05, gain, 0, .97); m.foley("radio", "p03_spark2", t + .07 + len(load_foley(name)) / SR / .97, gain - 4, 0, 1.0, cut=(.3, .42), fade=(.002, .06))
    squelch(.03, "p03_radio2"); squelch(m.ev("label") + .1, "p03_roger", -2) if S[2].z - m.ev("label") > .75 else None
    m.bus("feet", "sfx", level=-25, fx=[pb.HighpassFilter(120), pb.LowpassFilter(5000)], send={"alley": -12}, duck=-2); people(m, "feet", HEEL, rate=1.05)
    m.bus("cam", "sfx", level=-25, fx=[pb.HighpassFilter(110), pb.LowShelfFilter(260, 3)], send={"room": -11}, duck=-2); strike(m, "cam", "r09_shut4", m.ev("join"), 0, 0, 1.0); strike(m, "cam", "r09_shut2", m.ev("label"), -1, -.2, 1.0); m.foley("cam", "r09_wind1", m.ev("join") + .16, -9, .1, 1.3, cut=(0, .7))
    m.bus("tv", "sfx", level=-24.5, fx=[pb.HighpassFilter(140), pb.LowpassFilter(7000), pb.Distortion(4)], send={"room": -15}, duck=-3); m.bus("tape", "sfx", level=-27, fx=[pb.HighpassFilter(450), pb.LowpassFilter(5600)], send={"plate": -15}, duck=-5)
    for i, t in enumerate(g): tear(m, "tv", t, i, 0); strike(m, "cam", ["p01_click4", "p01_click2", "p01_click1"][i % 3], max(0, t - .07), -5, 0, .7)          # 頭出しの釦
    chatter(m, "tape", ff[0], ff[1], lo=3.2, hi=6.2)
    for i, t in enumerate(pop): strike(m, "cam", f"r09_shut{[4, 2, 3, 5, 6, 7][i % 6]}", t, -9 + .5 * i, np.sin(i * 1.7) * .6, 1.1 + .05 * i); m.put("seq", pluck(hz(["E3", "G3", "B3", "C4", "E4", "G4", "B4", "C5", "D#5", "E5"][i % 10]), .5, 84 + 3 * i, 1.4) * .2, t, 0, np.sin(i * 1.7) * .6)
    strike(m, "cam", "p01_click3", con, -1, .4, 1.1); m.foley("tape", "p03_whine", con, -10, .4, .6, cut=(0, .7), fade=(.02, .4)); m.foley("cam", "r09_wind1", gz[0], -6, .3, .9, dur=gz[1] - gz[0], fade=(.02, .04)); strike(m, "tv", "bassdrum", red, 3, 0, 1.0, cut=(0, .9), fade=(.002, .4))
    for i, t in enumerate(m.evs("outline")): strike(m, "cam", f"r09_shut{[3, 6, 7][i]}", t, -4, -.2 - .25 * i, 1.0 + .08 * i)
    chatter(m, "tape", g[-1] + .02, van[-1] + .12, lo=6, hi=3.6, gain=-2, rev=True)
    for i, t in enumerate(van): strike(m, "cam", f"r09_shut{[5, 2, 4, 6, 3][i % 5]}", t, -4, .7 - .3 * i, .85 + .04 * i); m.foley("tv", "p03_spark2", t, -9, .7 - .3 * i, 1.2, cut=(.05 + .12 * i, .13 + .12 * i), fade=(.002, .04))
    m.bus("door", "sfx", level=-22, fx=[pb.HighpassFilter(45), pb.LowpassFilter(5000)], send={"hall": -9, "alley": -12}, duck=-2); strike(m, "door", "p03_door", off, 0, -.25, .9, fade=(.002, .8)); strike(m, "door", "p01_type6", off, -8, -.3, .5); strike(m, "door", "p01_woodhit", sign, -5, -.3, 1.1)
    for k in range(1, 4): strike(m, "door", "knock", sign + .16 * k, -13 - 3 * k, -.3, 1.5)
    m.foley("feet", "p03_cloth", look, -10, .1, 1.1, cut=(.6, 1.1), fade=(.01, .2)); strike(m, "cam", "p01_click1", look, -8, .1, .9)
    m.master = dict(voice_space=("booth", -20), target=-14.5)
