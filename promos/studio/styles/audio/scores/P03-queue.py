"""P03 深夜の人間観察。監視映像・早送り・消える蛍光灯。怖さは「余白」で作る。曲は全部オリジナル。
A 深夜特番＝ピアノと弦の静かな劇伴／遠い靴音・灯を切る音・札　B 耳元の怪談＝子守歌のヴィブラフォンとマリンバ、低い弓／靴音・心音・しずく　C 事件報道＝指で弾く低音とピチカート、エレピと低いピアノ（半分の速さの刻み）／写真機・靴音・秒針・鉄の扉
2026-12-25 試聴後の作り直し：擦る音・映像の乱れ・早送りと巻き戻しの声・息・きしみ・逆回し・せり上がる弦を全部外し、早送り（人が増える）と巻き戻し（人が消える）は和音の音の上り下りで描く。実音は 1 版 5〜6 種だけ。
場面ごとに拍で組み、「赤い一打」の前で息を止め、灯が消えたら曲も消える。最後の拍で終わり、余韻で閉じる。"""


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


def strike(m, bus, name, t, gain=0, pan=0, rate=1.0, cut=None, fade=(.002, .04)):      # 打つ音：最初の立ち上がりを t にぴたりと合わせる（いちばん大きい瞬間だと、余韻の長い音で早まる）
    x = np.abs(load_foley(name)).max(1); a, z = cut or (0, len(x) / SR); x = x[int(a * SR):int(z * SR)]; o = int(np.argmax(x > x.max() * .42)) / SR; b = max(0, o - .006); m.foley(bus, name, t - (o - b) / rate, gain, pan, rate, cut=(a + b, z), fade=fade)


_PW = {}


def top(name):                                            # 打音の強さ：5 ミリ秒の山（dB）
    if name not in _PW: _PW[name] = 10 * np.log10(np.convolve((load_foley(name) ** 2).mean(1), np.ones(240) / 240).max() + 1e-9)
    return _PW[name]


def even(name, fam): return float(np.clip(np.median([top(n) for n in fam]) - top(name), -12, 12))      # 同じ仲間の音の大きさを揃える（録音ごとに 10 dB 以上違い、一歩だけ聞こえなくなる）


def pedal(ts, z): return [(0, 64, 127)] + [e for t in ts for e in ((max(.01, t - .03), 64, 0), (t + .05, 64, 127))] + [(z, 64, 0)]      # 和音が変わるたびに踏み替える（踏みっぱなしだと全部の音が混ざって濁る）


def now(ch, t): return next((c for q, c in sorted(ch, reverse=True) if q <= t + .03), ch[0][1])      # その瞬間に鳴っている和音（見せ場の一打を曲に合わせる）


def drum(h): return [(t, KIT[k], v) for t, k, v in h]


def cue(m, bus, prog, notes, name, human=.003, **k):       # 出来事を曲の音で描く：弾いて、鳴らした瞬間を記録する
    m.play(bus, PRG[prog], notes, human=human, **k); m.hits += [(round(t, 3), name) for t in sorted({n[0] for n in notes})]


def tail(m, t, depth=-20):                                # 終わり：最後の一打のあと、全部の楽器を余韻だけ残して引く
    for b in m.B.values(): b["ride"] = sorted((b["ride"] or [(0, 0)]) + [(t + .3 * (m.D - t), b["ride"][-1][1] if b["ride"] else 0), (m.D - .01, (b["ride"][-1][1] if b["ride"] else 0) + depth)])


def people(m, bus, names, gain=0, rate=1.0, far=.55):     # 通りの靴音：右の遠くから列の後ろへ
    f = m.evs("step") + m.evs("join")
    for i, t in enumerate(f): x = i / max(1, len(f) - 1); strike(m, bus, names[i % len(names)], t, gain - 6 * (1 - x) * far + even(names[i % len(names)], names), .8 - .95 * x, rate * (1 + .05 * ((i * 3) % 4 - 1.5)))


def times(m): e = m.ev; return secs(m), m.evs("glitch"), e("red_hit"), e("light_off"), e("sign"), e("look_back"), m.evs("timelapse_pop"), m.evs("vanish"), e("cone_on"), e("label"), m.evs("outline")


HEEL = [f"p03_heel{i}" for i in (1, 3, 5, 4, 6, 7)]                                  # heel2 は靴音でなく「プチッ」と鳴るので使わない


# ================================================================ A 深夜特番の低い語り
def A(m):
    S, g, red, off, sign, look, pop, van, con, lab, outl = times(m); L = S[-1]
    # 旋律：半音でにじむ 4 音の節。ピアノ 1 本、長い響き
    pn, dn, st_, os_, ped = [], [], [], [], []; TH = [["A4 - - Bb4", "A4 - F4 E4"], ["D5 - Eb5 -"], ["D5 - - Eb5", "D5 - Bb4 A4", "C#5 - - -"], ["A4 - - Bb4", "A4 - F4 E4", "D4 - - -"]]; BASS = [["D2", "Bb1"], ["D2"], ["G1", "D2", "A1"], ["D2", "Bb1", "A1"]]
    CH = {"D2": ("D3", "A3", "F4", "E4"), "Bb1": ("F3", "Bb3", "D4", "A4"), "G1": ("G3", "Bb3", "D4", "A4"), "A1": ("E3", "G3", "C#4", "A4")}
    for i, s_ in enumerate(S):
        for b in range(0, s_.n, 2):
            t = s_(b); j = b // 2; c = TH[min(i, 3)]; r = BASS[min(i, 3)][j % len(BASS[min(i, 3)])]; d = min(2, s_.n - b) * s_.u; ped.append(t)
            if t > off - .1: continue
            dn += [(t, midi(r) + (12 if midi(r) < 36 else 0), s_.u * .8, 74)]; st_ += [(t, p, d * 1.02, 54 + 6 * i) for p in CH[r][:3]]      # 和音は弦が薄く支え、ピアノが遠くで 8 分をたたく
            os_ += [(s_(b + k / 2), CH[r][[0, 1, 3, 1][k % 4]], s_.u * .45, 42 + 9 * (k % 4 == 0) - 5 * (k % 2) + 5 * (i == 1) * k / 2) for k in range(int(round(d / s_.u * 2))) if s_(b + k / 2) < off - .15 and not abs(s_(b + k / 2) - red) < .1]
            if i != 1 and d > s_.u * 1.5: q = [n for n in line(c[j % len(c)], t, s_.u, vel=72 + 4 * i, legato=1.0, acc=(6, 0, 0, 0)) if not abs(n[0] - red) < .12 and not (i == len(S) - 1 and n[0] > off - .25)]; pn += q + [(a, midi(p) + 12, e, v - 28) for a, p, e, v in q]      # 重ねは上の八度。下に重ねると弦と低音にぶつかって濁る
    m.bus("str", "music", level=-25.5, fx=[pb.HighpassFilter(130), pb.PeakFilter(450, -4, .8), pb.PeakFilter(1800, -2, .7)], send={"hall": -9}, width=1.2, duck=-6); m.play("str", PRG["slowstr"], st_, human=.02, cc=[(0, 11, 66)] + [(s_(q), 11, int(70 + (44 if i == 1 else 32) * (q / max(1, s_.n) if i == 1 else np.sin(q / max(1, s_.n) * np.pi)))) for i, s_ in enumerate(S) for q in range(s_.n)])
    m.bus("ost", "music", level=-26, fx=[pb.HighpassFilter(200), pb.PeakFilter(450, -3, .8), pb.LowpassFilter(4500)], send={"hall": -9}, pan=.25, duck=-6); m.play("ost", PRG["grand"], os_, human=.012, cc=pedal(ped, off))
    m.bus("drone", "music", level=-27, fx=[pb.HighpassFilter(55), pb.PeakFilter(200, -2, .8), pb.LowpassFilter(1800)], send={"room": -14}, duck=-3); m.play("drone", PRG["upright"], dn, human=.014)      # 低音はのばさず、小節の頭で一度だけ指ではじく（濁った持続音をやめた）
    m.bus("piano", "music", level=-18.5, fx=[pb.HighpassFilter(100), pb.PeakFilter(420, -3, .8), pb.HighShelfFilter(3000, 4), pb.LowpassFilter(12000)], send={"hall": -11, "church": -18}, pan=-.12, duck=-5); m.play("piano", PRG["grand"], pn, cc=pedal(ped, off), human=.014)
    m.bus("ice", "music", level=-29, fx=[pb.HighpassFilter(500), pb.LowpassFilter(9000)], send={"hall": -5}, pan=.3, duck=-6); m.play("ice", PRG["celesta"], [(t + .012, midi(p) + 12, d, v * .7) for t, p, d, v in pn if t < off - .2 and midi(p) < 77], human=.012)
    # 人が増える・消える・気づく：同じピアノの一音ずつ
    m.bus("one", "music", level=-23.5, fx=[pb.HighpassFilter(150), pb.PeakFilter(1500, -2, .8), pb.LowpassFilter(7000)], send={"hall": -7}, pan=.1, duck=-6)
    cue(m, "one", "grand", [(t, p, .7, 44 + 3 * i) for i, (t, p) in enumerate(zip(pop, ("D4", "A4", "D5", "E5", "F5", "A5", "D6", "E6", "F6", "A6")))] + [(t, p, .9, 58 - 3 * i) for i, (t, p) in enumerate(zip(van, ("A6", "F6", "D6", "A5", "F5")))] + [(t, p, 1.0, 50 + 3 * i) for i, (t, p) in enumerate(zip(outl, ("D4", "Ab4", "D5")))] + [(con, "D6", 1.2, 46), (con, "A5", 1.2, 40), (lab, "F5", 1.0, 54)], "piano note")
    m.bus("hit", "music", level=-26, fx=[pb.HighpassFilter(110), pb.PeakFilter(400, -3, .8), pb.LowpassFilter(5000)], send={"hall": -11}, duck=-5); cue(m, "hit", "grand", [(red + .012 * j, p, 1.3, v) for j, (p, v) in enumerate((("D3", 62), ("A3", 56), ("F4", 58), ("A4", 60)))] + [(sign, "D3", 2.0, 48), (sign + .02, "A3", 2.0, 50), (sign + .55 * L.u, "F4", 1.6, 46), (look, "A4", 1.6, 56), (look + .5 * L.u, "Bb4", .5, 46), (look + .8 * L.u, "A4", 1.2, 48)], "piano")      # 気づく瞬間は、中音域のやわらかい和音ひとつ
    if g[1] + .6 < red: hole(m, ["ice", "ost", "piano", "one"], red - .2 * m.beat, red, -7, .03)
    # 灯が消えたら、低音だけが残る。札のあと、節の頭だけがぽつりと戻る
    m.bus("after", "music", level=-24, fx=[pb.HighpassFilter(150), pb.PeakFilter(420, -3, .8), pb.LowpassFilter(9000)], send={"hall": -10}, pan=-.1, duck=-5); k0 = int(np.ceil((sign - L.a) / L.u + .4)); r = [k for k in range(k0, L.n - 1) if abs(L(k) - look) > .3 * L.u]; seq = ("A4", "Bb4", "A4", "F4", "E4", "F4", "A4")
    m.play("after", PRG["grand"], [(L(k), p, L.u * 2, 62 - 2 * i) for i, (k, p) in enumerate(zip(r, seq))] + [(L(k), midi(p) + 12, L.u * 2, 36) for k, p in zip(r, seq)], cc=pedal([L(k) for k in r], m.D), human=.014); m.play("after", PRG["slowstr"], [(sign + .1, p, L(L.n - .3) - sign - .1, 66) for p in ("D4", "F4", "A4")], cc=[(0, 11, 60), (sign + .1, 11, 66), (L(L.n - 1), 11, 100)])
    z = max(L(L.n - 1), m.ph(-1)[1] + .05); m.play("after", PRG["grand"], [(L(L.n - 1) + .02 * j, p, 1.2, 46 - 2 * j) for j, p in enumerate(("D3", "A3", "F4"))] + [(z, "A5", 1.0, 52)], human=.006); m.bus("wry", "music", level=-30, fx=[pb.HighpassFilter(120)], send={"room": -9, "hall": -12}, pan=.15, duck=-2); cue(m, "wry", "pizz", [(z, "D3", .4, 70), (z + .008, "D4", .4, 62), (L(0), "D4", .3, 42)], "pizzicato")      # 語りが終わってから、指ではじく一音で軽く閉じる
    for b in ("str", "ost", "drone", "piano", "ice"): m.B[b]["ride"] = sorted((m.B[b]["ride"] or [(0, 0)]) + [(off - .01, 0), (off + .16, -30), (m.D - .05, -34)])

    # 実音は 3 つだけ：遠い靴音、灯を切る音、戸に当たる札
    m.bus("feet", "sfx", level=-31, fx=[pb.HighpassFilter(90), pb.LowpassFilter(3000)], send={"alley": -11, "hall": -15}, duck=-2); people(m, "feet", HEEL, rate=.94)
    m.bus("wood", "sfx", level=-33, fx=[pb.HighpassFilter(70), pb.LowpassFilter(3000), pb.LowpassFilter(4200)], send={"room": -11, "hall": -15}, pan=-.3, duck=-1); strike(m, "wood", "p03_switch2", off, 1, 0, .7); strike(m, "wood", "p01_deskthud", off, -6, 0, 1.2); strike(m, "wood", "p01_woodhit", sign, -3, 0, .8); strike(m, "wood", "p01_woodhit", sign + .2, -13, .1, .9)
    tail(m, L(L.n - 1), -14); m.master = dict(voice_space=("hall", -23), target=-15)


# ================================================================ B 耳元の怪談
def B(m):
    S, g, red, off, sign, look, pop, van, con, lab, outl = times(m); L = S[-1]
    # 子守歌。歌えるのに、三つ目の音だけ少し違う
    TH = [(("A2", "E3"), "E5 A5 C6 B5"), (("E2", "B2"), "G#5 - E5 -"), (("F2", "C3"), "F5 A5 C6 E6"), (("E2", "G#2"), "B5 - G#5 -"), (("D2", "A2"), "D5 F5 A5 G#5")]
    mb, bw, cd = [], [], []; idx = 0; TRI = {"A2": ("A3", "C4", "E4"), "E2": ("G#3", "B3", "E4"), "F2": ("A3", "C4", "F4"), "D2": ("A3", "D4", "F4")}
    for i, s_ in enumerate(S[:-1]):
        for b in range(0, s_.n, 2):
            (r, f), c = TH[idx % 5]; idx += 1; t = s_(b); d = min(2, s_.n - b); cd.append((t, TRI[r])); q = line(" ".join(c.split()[: d * 2]), t, s_.u, vel=70, legato=1.5, acc=(10, 0, 4, 0)); mb += [n for n in q if not abs(n[0] - red) < .06]
            if i != 1: mb += [(t, midi(r) + 24, s_.u, 52), (s_(b + min(1, d - .5)), midi(f) + 24, s_.u, 44)]
            bw += [(t, r, d * s_.u * 1.04, 76), (t + s_.u * .5, midi(f), d * s_.u * .8, 48)]
    up = lambda t, k: sorted(midi(x) for x in now(cd, t))[k % 3] + 12 * (k // 3)
    mk = [(t, up(t, i) + 12, .6, 50 + 2 * i) for i, t in enumerate(pop[:8])] + [(t, p, 1.0, 66 - 3 * i) for i, (t, p) in enumerate(zip(van, ("E5", "D5", "B4", "G#4", "E4")))] + [(con, "E5", 1.2, 50)] + [(t, p, .9, 52 + 4 * i) for i, (t, p) in enumerate(zip(outl, ("A4", "C5", "D#5")))] + [(lab, "E5", 1.0, 62)] + [(sign, "A4", 1.6, 58), (look, "C5", 1.6, 62)]
    k0 = int(np.ceil((sign - L.a) / L.u + .35)); mb2 = [(look + .55 * L.u, "B4", 1.6, 54), (L(L.n - 1), "A4", 1.6, 66), (L(L.n - 1), "E5", 1.6, 54), (L(L.n - 1), "A3", 1.6, 56)] + [(L(k), ("A3", "E4", "C4")[(k - k0) % 3], 1.8, 50) for k in range(k0, L.n - 1)]                        # 灯が消えてからは、一音ずつ
    allb = sorted([(t, p, d, v + 5 * np.sin(i * 1.9) + 4 * (i % 3 == 0)) for i, (t, p, d, v) in enumerate(mb + mk + mb2)], key=lambda n: n[0])      # 強さを一音ずつ変える
    m.bus("box", "music", level=-19.5, fx=[pb.HighpassFilter(140), pb.PeakFilter(450, -2, .8), pb.PeakFilter(2600, -2, .8), pb.LowpassFilter(9000)], send={"room": -10, "hall": -14}, pan=-.12, width=1.15, duck=-6); m.play("box", PRG["vibes"], [(t, p, d * 1.2, v - 4) for t, p, d, v in allb], human=.016, seed=4); m.play("box", PRG["marimba"], [(t, midi(p) - (12 if midi(p) > 71 else 0), d, v + 2) for t, p, d, v in allb], human=.016, seed=4, gain=-1); m.play("box", PRG["celesta"], [(t + .008, p, d, v - 26) for t, p, d, v in allb if midi(p) > 72], human=.016, seed=4); m.hits += [(round(t, 3), "mallets") for t, *_ in mk]      # ヴィブラフォン＋一段下のマリンバ＋ごく薄いチェレスタ（オルゴール音源の作り物っぽさをやめた）
    # 指で弾く低音が、子守歌を足元から支える
    m.bus("pluck", "music", level=-24, fx=[pb.HighpassFilter(45), pb.LowpassFilter(2600)], send={"room": -11, "hall": -15}, pan=.1, duck=-3); m.play("pluck", PRG["upright"], [(t, p, d * .5, v) for t, p, d, v in bw[::2]] + [(L(L.n - 1), "A1", 1.2, 74)], human=.012); m.play("pluck", PRG["pizz"], [(s_(b + 1), p, .3, 46 + 5 * i) for i, s_ in enumerate(S[:3]) for b in range(0, s_.n - 1, 2) if not abs(s_(b + 1) - red) < .06 for p in now(cd, s_(b + 1))], human=.012)
    bw += [(g[-1], "E2", off - g[-1], 78), (g[-1], "B2", off - g[-1], 54)] if off - g[-1] > .3 else []; bw += [(off + .25, p, L(L.n - .2) - off - .25, v) for p, v in (("A1", 64), ("E2", 54), ("A2", 52))]
    m.bus("bow", "music", level=-24, fx=[pb.HighpassFilter(38), pb.LowpassFilter(1100)], send={"church": -11}, pan=.15, duck=-3); m.play("bow", PRG["contrabass"], bw, human=.03, cc=swell(sorted(bw, key=lambda n: n[0]), 58, 108))
    hz_ = [(t, p, (cd[k + 1][0] if k + 1 < len(cd) else g[-1]) - t, 50 + 8 * (S[1].a - .01 < t < S[1].z - .01)) for k, (t, c) in enumerate(cd) for p in c] + [(off + .3, p, L(L.n - .2) - off - .3, 56) for p in ("A3", "E4")] + [(look, "C4", max(.5, L(L.n - .2) - look), 54)]
    m.bus("str", "music", level=-26, fx=[pb.HighpassFilter(170), pb.PeakFilter(1500, -3, .7), pb.LowpassFilter(5000)], send={"church": -10}, width=1.3, duck=-6); m.play("str", PRG["slowstr"], hz_, human=.02)
    m.bus("hit", "music", level=-27, fx=[pb.HighpassFilter(50), pb.LowpassFilter(2600)], send={"room": -9, "hall": -13}, duck=-3); cue(m, "hit", "upright", [(red, "A1", 1.2, 84), (red, "E2", 1.2, 70)], "low pluck"); m.play("hit", PRG["pizz"], [(red, p, .6, 84) for p in ("A2", "E3", "A3")])
    if g[1] + .6 < red: hole(m, ["box", "pluck"], red - .2 * m.beat, red, -4, .04)      # 止めずに、ひと息だけ引く

    # 実音：近い靴音、見つめる間の心音、しずく、灯を切る音、札、袖の空気
    m.bus("feet", "sfx", level=-29, fx=[pb.LowpassFilter(2600)], send={"alley": -9}, duck=-2); people(m, "feet", ["p01_loafer2", "p01_loafer5", "p01_loafer1", "p01_loafer4", "p01_loafer7", "p01_loafer8"], rate=.8)
    m.bus("heart", "sfx", level=-35, fx=[pb.HighpassFilter(45), pb.LowpassFilter(260)], send={"room": -16}, duck=-1)
    for t in [S[2](b) for b in range(1, S[2].n) if S[2](b) < red - .8 * S[2].u] + [L(L.n - 2)]: strike(m, "heart", "p03_boom1", t, 0, 0, .8); strike(m, "heart", "p03_boom2", t + .26, -5, 0, .92)
    m.bus("drop", "sfx", level=-32, fx=[pb.HighpassFilter(200), pb.LowpassFilter(3600)], send={"church": -8}, pan=.4, duck=-3); [strike(m, "drop", n_, t, -2 * k, -.5 * k, r) for k, (n_, t, r) in enumerate((("p03_drip2", S[0](1.62), .9), ("p03_drip1", off + .62 * (look - off), .8)))]
    m.bus("wood", "sfx", level=-29, fx=[pb.HighpassFilter(80), pb.LowpassFilter(3800)], send={"room": -13}, pan=-.3, duck=-1); strike(m, "wood", "p01_click4", off, 0, 0, .6); strike(m, "wood", "p01_woodhit", sign, -2, 0, .7)
    tail(m, L(L.n - 1), -14); m.master = dict(voice_space=("room", -26), target=-16)


# ================================================================ C 淡々とした事件報道
def C(m):
    S, g, red, off, sign, look, pop, van, con, lab, outl = times(m); L = S[-1]
    H = {"Em": ("E2", ["E3", "B3", "G3", "F#4"]), "C": ("C2", ["E3", "B3", "G3", "C4"]), "Am": ("A1", ["E3", "C4", "A3", "B3"]), "B": ("B1", ["D#3", "B3", "F#3", "A3"])}
    PART = [[("Em", "B4 - - C5"), ("C", "B4 - G4 -")], [("Am", "C5 - E5 -"), ("B", "D#5 - F#5 -")], [("Em", "G5 - - F#5"), ("C", "E5 - B4 -"), ("B", "C5 - A4 -")], [("Am", "C5 - - B4"), ("Em", "G4 - B4 -"), ("C", "E5 - D5 B4"), ("B", "A4 - F#4 -")]]
    pn, bs, pz, ep, dr, cd = [], [], [], [], [], []; quiet = (off - .02, L(min(L.n - 2, int(np.ceil((sign - L.a) / L.u + .3))))); hush = lambda q: quiet[0] < q < quiet[1]; gap = lambda q, u: red - .6 * u < q < red - .02
    for i, s_ in enumerate(S):
        P = PART[min(i, 3)]; x = [.2, .7, .6, .3][min(i, 3)]; lastb = s_.n - (2 if i == len(S) - 1 else 0)
        for b in range(0, lastb, 2):                      # 2 拍で 1 歩。低音の一歩と、裏で応えるピチカート。間が主役
            ch, mel = P[(b // 2) % len(P)]; lo, up = H[ch]; d = min(2, lastb - b); t = s_(b); u = s_.u; cd.append((t, ch)); v = 14 * x
            if not hush(t): bs.append((t, lo, u * 1.5, 82 + v)); ep += [(t + .006 * k, p, d * u * .96, 50 + v - 3 * k) for k, p in enumerate(up[:3])]; dr.append((t, "kick", 48 + v - 20 * (i == 2)))
            if d > 1 and not hush(s_(b + 1.5)) and not gap(s_(b + 1.5), u): bs.append((s_(b + 1.5), midi(lo) + 7, u * .45, 58 + v))
            if d > 1 and not hush(s_(b + 1)) and not gap(s_(b + 1), u): pz += [(s_(b + 1) + .004 * k, midi(p) + 12, .3, 54 + v - 3 * k) for k, p in enumerate(sorted(up[:3], key=midi))]; dr.append((s_(b + 1), "brush", 40 + v))
            if i in (1, 2): pz += [(s_(b + q), midi(up[[0, 2, 1][k]]) + 12, .25, 44 + v) for k, q in enumerate((.5, 1.5, 1.75)) if q < d and not gap(s_(b + q), u)]; dr += [(s_(b + q), "ride", 24) for q in ((0, .5, 1, 1.5) if i == 1 else (0, 1)) if q < d and not gap(s_(b + q), u)]
            pn += [n for n in line(" ".join(mel.split()[: d * 2]), t, u, vel=70 + v, legato=1.0) if not hush(n[0] + .1) and not gap(n[0], u)]
    f, e = L(L.n - 2), L(L.n - 1); cd.append((f, "Em")); pn += [(f, "G4", L.u, 72)]; bs += [(f, "B1", L.u * .9, 76), (e, "E1", 1.0, 90), (e, "E2", 1.0, 72)]; ep += [(f, p, L.u * .95, 48) for p in ("D#3", "A3", "F#4")] + [(e + .012 * k, p, 1.2, 60 - 3 * k) for k, p in enumerate(("E3", "B3", "G4", "D5"))]; pn += [(e, "E4", 1.2, 74)]
    m.bus("piano", "music", level=-20, fx=[pb.HighpassFilter(80), pb.PeakFilter(400, -2, .9), pb.HighShelfFilter(2500, 5), pb.LowpassFilter(12000)], send={"hall": -10, "plate": -14}, pan=.1, duck=-6); m.play("piano", PRG["grand"], [(t, midi(p) - 12, d, v + 4) for t, p, d, v in pn] + [(t, p, d, v - 16) for t, p, d, v in pn], human=.010)
    m.bus("ep", "music", level=-24.5, fx=[pb.HighpassFilter(140), pb.PeakFilter(900, -2, .8), pb.LowpassFilter(4200), pb.Chorus(.5, .12, 9, 0, .25)], send={"plate": -11}, pan=-.22, width=1.2, duck=-6); m.play("ep", PRG["rhodes"], ep, human=.010)
    m.bus("bass", "music", level=-20.5, fx=[pb.HighpassFilter(38), pb.LowpassFilter(3200), pb.Compressor(-20, 2.5, 14, 140)], send={"room": -14}, duck=-3); m.play("bass", PRG["upright"], bs, human=.008)
    m.bus("pizz", "music", level=-22.5, fx=[pb.HighpassFilter(170), pb.HighShelfFilter(3000, 3)], send={"room": -10, "hall": -13}, pan=.26, duck=-6); m.play("pizz", PRG["pizz"], pz, human=.010); m.bus("drums", "music", level=-29, fx=[pb.HighpassFilter(45), pb.LowpassFilter(7000)], send={"room": -8}, duck=-3); m.kit("drums", drum(dr), kit=40, human=.006)
    m.bus("pad", "music", level=-28, fx=[pb.HighpassFilter(180), pb.LowpassFilter(3200)], send={"hall": -7}, width=1.4, duck=-6); m.play("pad", PRG["slowstr"], [(t, p, (cd[k + 1][0] if k + 1 < len(cd) else e) - t, 54) for k, (t, c) in enumerate(cd) if not hush(t) for p in H[c][1][:3]] + [(e, p, .9, 56) for p in ("E3", "B3", "G4")], human=.02)
    rr = midi(H[now(cd, red + .05)][0]); m.bus("hit", "music", level=-23.5, fx=[pb.HighpassFilter(34), pb.LowpassFilter(3500)], send={"hall": -10}, duck=-1); cue(m, "hit", "grand", [(red, p, min(1.4, S[2].z - red), 82) for p in (rr - 12 if rr > 33 else rr, rr + (12 if rr <= 33 else 0), rr + 19)] + [(sign, p, max(.4, quiet[1] - sign), 74) for p in ("E1", "E2")] + [(look, "B5", 1.0, 58), (look + .012, "F#5", 1.0, 46)], "low piano")
    m.bus("count", "music", level=-24, fx=[pb.HighpassFilter(180), pb.LowpassFilter(6500)], send={"room": -10, "hall": -12}, duck=-6); q = lambda t, k: sorted(midi(x) for x in H[now(cd, t)][1][:3])[k % 3] + 12 * (k // 3)
    cue(m, "count", "pizz", [(t, q(t, i + 1), .3, 56 + 3 * i) for i, t in enumerate(pop)] + [(t, q(t, i + 4), .3, 66 + 5 * i) for i, t in enumerate(outl)] + [(t, q(t, 7 - i), .3, 74 - 5 * i) for i, t in enumerate(van)] + [(con, q(con, 7), .4, 58)], "pizzicato")      # 一人増えると一段のぼり、一人消えると一段おりる
    if g[1] + .6 < red: hole(m, ["piano", "ep", "bass", "pizz", "drums", "pad", "count"], red - .3 * m.beat, red, -14, .03)
    for b in ("piano", "ep", "bass", "pizz", "drums", "pad"): m.B[b]["ride"] = sorted((m.B[b]["ride"] or [(0, 0)]) + [(off - .01, 0), (off + .14, -30), (quiet[1] - .03, -30), (quiet[1] - .005, 0)])

    # 実音：写真機 2 回、靴音、鉄の扉、灯が消えた間だけの秒針
    m.bus("cam", "sfx", level=-29.5, fx=[pb.HighpassFilter(110), pb.LowShelfFilter(260, 4), pb.LowpassFilter(3200), pb.LowpassFilter(4500)], send={"room": -11}, duck=-2); strike(m, "cam", "r09_shut4", m.ev("join"), 0, 0, .95); strike(m, "cam", "r09_shut2", lab, -1, -.2, .95)
    m.bus("feet", "sfx", level=-30, fx=[pb.HighpassFilter(100), pb.LowpassFilter(3200)], send={"alley": -11}, duck=-2); f_ = m.evs("step"); [strike(m, "feet", HEEL[i % 6], t, -4 * (1 - i / len(f_)) + even(HEEL[i % 6], HEEL), .8 - .16 * i, 1.0 + .04 * (i % 3)) for i, t in enumerate(f_)]
    m.bus("door", "sfx", level=-27, fx=[pb.HighpassFilter(45), pb.LowpassFilter(1800)], send={"hall": -9}, duck=-2); strike(m, "door", "p03_door", off, 0, -.25, .85, cut=(0, .9), fade=(.002, .5)); strike(m, "door", "p01_woodhit", sign, -13, -.3, .9)
    m.bus("clock", "sfx", level=-36, fx=[pb.HighpassFilter(400), pb.LowpassFilter(3800)], send={"room": -9}, pan=-.35, duck=-3); [strike(m, "clock", ["r02_tick", "r02_tock"][b % 2], L(b), 0, 0, [.8, .74][b % 2]) for b in range(L.n - 1) if off + .1 < L(b) < quiet[1] + .1]
    tail(m, e, -14); m.master = dict(voice_space=("booth", -20), target=-15)
