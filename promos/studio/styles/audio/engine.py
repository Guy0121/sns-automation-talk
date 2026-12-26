"""映像スタイルの音の土台（2026-12-25〜）。生楽器の音源（SoundFont、MIT）＋ CC0 の実録音 ＋ 合成音 → バスごとの処理 → 声に合わせたダッキング → 仕上げ。

  m = Mix(spec)                       spec = timing.build() の結果（D, bpm, beat, ev{名前: [秒…]}, phrases[{t0,t1,text}], cuts[…]）
  m.bus('piano', 'music', level=-20, fx=[...], send={'hall': -14}, pan=0)     バスを作る（group は music / sfx / amb）
  m.play('piano', PRG['grand'], [(秒, 音名か MIDI 番号, 長さ秒, 強さ 1..127), …])   生楽器。font='ms'（既定、MuseScore General HQ）か 'fluid'
  m.kit('drums', [(秒, KIT['kick'], 強さ), …], kit=0)                         ドラム。kit: 0 標準 8 部屋 16 強い 24 電子 25 808 32 ジャズ 40 ブラシ 48 オーケストラ
  m.foley('sfx', '名前', 秒, gain=dB, pan=-1..1, rate=再生速度, cut=(始,終), fade=(入,出), dur=秒に伸縮, rev=False)   audio/foley/<名前>.flac
  m.put('sfx', 配列(モノ/ステレオ, 48k), 秒, gain=dB, pan=)                       自作の波形
  m.ride('piano', [(秒, dB), …])                                             音量の動き（直線でつなぐ）
  m.render(voice) → (stereo, stems)                                          仕上げ済み（-14 LUFS、真のピーク -1.5 dB 以下）
時刻はすべて「出来上がりの秒」。拍は m.b(n)＝n 拍目の秒、m.ev('名前')＝映像の出来事の秒、m.ph(k)＝k 番目の語りの (始, 終)。"""
import hashlib, json, math, sys, threading
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal
import pedalboard as pb

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1]))
import audio as A                                        # 既存の合成の部品（promos/studio/audio.py）
SR = 48000
CACHE = Path("/tmp/styles-audio-cache2"); CACHE.mkdir(exist_ok=True)
FONTS = {"ms": "/usr/share/sounds/sf2/MuseScore_General_Full.sf2", "fluid": "/usr/share/sounds/sf2/FluidR3_GM.sf2"}
PRG = dict(grand=0, bright=1, honky=3, rhodes=4, dx=5, harpsi=6, clav=7, celesta=8, glock=9, musicbox=10, vibes=11, marimba=12, xylo=13, bells=14, dulcimer=15, organ=16, perc_organ=17, church=19, reed=20, accordion=21, harmonica=22,
           nylon=24, steel=25, jazzgtr=26, clean=27, muted=28, overdrive=29, harmonics=31, upright=32, fingerbass=33, pickbass=34, fretless=35, slap=36, synbass=38, synbass2=39, violin=40, viola=41, cello=42, contrabass=43, trem=44, pizz=45, harp=46, timpani=47,
           strings=48, slowstr=49, synstr=50, choir=52, voice=53, orchhit=55, trumpet=56, trombone=57, tuba=58, mutetpt=59, horn=60, brass=61, soprano=64, alto=65, tenor=66, bari=67, oboe=68, enghorn=69, bassoon=70, clarinet=71,
           piccolo=72, flute=73, recorder=74, pan=75, bottle=76, shaku=77, whistle=78, ocarina=79, square=80, saw=81, calliope=82, newage=88, warm=89, polysyn=90, halo=94, sweep=95, sitar=104, banjo=105, shamisen=106, koto=107, kalimba=108, fiddle=110,
           tinkle=112, agogo=113, steeldrum=114, woodblock=115, taiko=116, tom=117, revcym=119, fret=120)
KIT = dict(kick2=35, kick=36, stick=37, snare=38, clap=39, snare2=40, ltom=41, hat=42, ltom2=43, pedal=44, mtom=45, open=46, mtom2=47, htom=48, crash=49, htom2=50, ride=51, china=52, bell=53, tamb=54, splash=55, cowbell=56, crash2=57, vibra=58, ride2=59,
           hbongo=60, lbongo=61, mconga=62, oconga=63, lconga=64, timb=65, agogo=67, cabasa=69, maracas=70, whistle=71, guiro=73, guiroL=74, claves=75, hblock=76, lblock=77, cuica=78, tri=81, trim=80, shaker=82, jingle=83, belltree=84, castanets=85, surdo=87, brush=38)
_N = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def midi(n):
    """'C4' 'F#3' 'Bb2' か番号 → MIDI 番号（C4 = 60）"""
    if isinstance(n, (int, float, np.integer)):
        return int(n)
    k = _N[n[0]] + n.count("#") - n[1:].count("b")
    return k + 12 * (int(n.lstrip("ABCDEFG#b")) + 1)


def hz(n):
    return 440 * 2 ** ((midi(n) - 69) / 12)


def db(x):
    return 10 ** (x / 20)


# ---------------------------------------------------------------- 生楽器
_syn, _lock = {}, threading.Lock()


def _synth(font):
    import fluidsynth
    if font not in _syn:
        s = fluidsynth.Synth(gain=.5, samplerate=float(SR), **{"synth.polyphony": 256, "synth.reverb.active": 0, "synth.chorus.active": 0})
        _syn[font] = (s, s.sfload(FONTS[font]))
    return _syn[font]


def sampled(prog, notes, font="ms", bank=0, tail=3.0, cc=None, human=.006, seed=1):
    """音符 [(秒, 音, 長さ, 強さ)] を演奏してステレオにする。cc = [(秒, 番号, 値)]（11 表情、1 ビブラート、64 ペダル）"""
    if not notes:
        return np.zeros((1, 2))
    R = np.random.default_rng(seed)
    ns = [(max(0., t + R.uniform(-human, human)), midi(p), d, int(np.clip(v + R.normal(0, 3 if human else 0), 1, 127))) for t, p, d, v in notes]
    key = CACHE / (hashlib.sha1(json.dumps([prog, ns, font, bank, tail, cc], default=float).encode()).hexdigest() + ".npy")
    try:
        y = np.load(key).astype(float) / 32767; key.touch(); return y
    except Exception:                                      # 無い・書きかけ・満杯で壊れた物は作り直す
        pass
    with _lock:
        s, sid = _synth(font)
        s.system_reset(); ch = 9 if bank == 128 else 0
        s.program_select(ch, sid, bank, prog)
        ev = [(t, 1, p, v) for t, p, d, v in ns] + [(t + d, 0, p, 0) for t, p, d, v in ns] + [(t, 2, c, v) for t, c, v in (cc or [])]
        ev.sort(key=lambda e: (e[0], e[1]))
        out, pos = [], 0
        for t, k, a, v in ev:
            n = int(t * SR) - pos
            if n > 0:
                out.append(s.get_samples(n)); pos += n
            (s.noteon(ch, a, v) if k == 1 else s.noteoff(ch, a) if k == 0 else s.cc(ch, a, int(v)))
        out.append(s.get_samples(int(tail * SR)))
    x = np.concatenate(out).reshape(-1, 2) / 32768
    _keep(key, x); return x


def _keep(key, x, limit=1.2e9):
    """演奏の一時保存。16 bit で置き、全体が limit バイトを超えたら古い順に消す（2026-12-25、改稿のたびに増えて満杯になったため）"""
    import os
    try:
        t = key.with_suffix(f".{os.getpid()}.tmp")
        with open(t, "wb") as f: np.save(f, (np.clip(x, -1, 1) * 32767).astype(np.int16))
        os.replace(t, key); L = sorted(((q.stat().st_mtime, q.stat().st_size, q) for q in CACHE.glob("*.npy")), reverse=True); n = 0
        for _, z, q in L:
            n += z
            if n > limit: q.unlink(missing_ok=True)
    except OSError:                                        # 満杯・ほかの実行が同時に消した：保存しないだけで続ける
        pass


# ---------------------------------------------------------------- 響き（帯域ごとに減り方の違う残響を作り、畳み込む）
SPACE = {"booth": (.18, .002, 9000, .5), "room": (.45, .006, 9000, .9), "studio": (.7, .010, 11000, 1.0), "plate": (1.5, .004, 12000, 1.0), "hall": (2.4, .024, 7500, 1.0), "church": (4.2, .035, 5200, 1.0), "alley": (1.1, .045, 4200, 1.0), "tube": (.35, .012, 3000, .4)}
_ir = {}


def ir(name):
    if name not in _ir:
        rt, pre, bright, width = SPACE[name]; R = np.random.default_rng(abs(hash(name)) % 999 if False else sum(map(ord, name)))
        n = int((rt * 1.25 + pre) * SR); t = np.arange(n) / SR; h = np.zeros((n, 2))
        for lo, hi, k in ((60, 250, 1.1), (250, 1000, 1.0), (1000, 3500, .82), (3500, 8000, .55), (8000, 16000, .34)):
            if lo > bright:
                break
            nz = signal.sosfilt(signal.butter(2, [lo, min(hi, 20000)], "bandpass", fs=SR, output="sos"), R.standard_normal((n, 2)), axis=0)
            h += nz * np.exp(-6.9 * t / (rt * k))[:, None] * (1 - np.exp(-t / .004))[:, None]
        for i in range(9):                                # 初期反射
            d = int((pre * .4 + R.uniform(.004, .045) * min(1.4, .5 + rt)) * SR)
            if d < n:
                h[d, i % 2] += R.uniform(4, 9) * .8 ** i
        h = np.roll(h, int(pre * SR), 0); h[: int(pre * SR)] = 0
        m, s = h.mean(1, keepdims=True), (h[:, :1] - h[:, 1:]) / 2
        h = np.concatenate([m + s * width, m - s * width], 1)
        h = signal.sosfilt(signal.butter(2, 180, "highpass", fs=SR, output="sos"), h, axis=0)   # 低域は濁るので残響に入れない
        _ir[name] = h / np.sqrt((h ** 2).sum(0).mean()) * .56
    return _ir[name]


def space(x, name):
    h = ir(name)
    return np.stack([signal.fftconvolve(x[:, c], h[:, c])[: len(x)] for c in (0, 1)], 1)


def fx(x, chain):
    """pedalboard の列を通す（文字列は近道）"""
    if not chain:
        return x
    return pb.Pedalboard([FX[c]() if isinstance(c, str) else c for c in chain])(x.T.astype(np.float32), SR).T.astype(float)


FX = {
    "lowcut": lambda: pb.HighpassFilter(140), "lowcut300": lambda: pb.HighpassFilter(300), "air": lambda: pb.HighShelfFilter(9000, 3), "dark": lambda: pb.LowpassFilter(3800), "warm": lambda: pb.LowShelfFilter(220, 2.5), "nomud": lambda: pb.PeakFilter(320, -4, .9),
    "tape": lambda: pb.Distortion(4), "glue": lambda: pb.Compressor(-20, 2.2, 12, 140), "punch": lambda: pb.Compressor(-18, 4, 18, 90), "squash": lambda: pb.Compressor(-28, 6, 3, 90), "chorus": lambda: pb.Chorus(.7, .18, 9, 0, .35),
    "crush": lambda: pb.Bitcrush(9), "phone": lambda: pb.Pedalboard([pb.HighpassFilter(420), pb.LowpassFilter(3100)]), "radio": lambda: pb.Pedalboard([pb.HighpassFilter(240), pb.HighpassFilter(200), pb.LowpassFilter(4300), pb.PeakFilter(1500, 3, .8), pb.Distortion(9), pb.LowpassFilter(5200)]),
    "tv": lambda: pb.Pedalboard([pb.HighpassFilter(170), pb.LowpassFilter(7200), pb.PeakFilter(900, 2, .7), pb.Distortion(5)]), "echo8": lambda: pb.Delay(.25, .28, .22),
}


def stereo(x):
    x = np.asarray(x, float)
    return np.stack([x, x], 1) if x.ndim == 1 else x


def pan(x, p):
    x = stereo(x); a = (np.clip(p, -1, 1) + 1) * np.pi / 4
    return x * np.array([np.cos(a), np.sin(a)]) * 1.4142


def load_foley(name):
    p = HERE / "foley" / f"{name}.flac"
    if not p.exists():
        raise FileNotFoundError(f"foley/{name}.flac がない（foley.py get で追加）。ある物: {' '.join(sorted(f.stem for f in p.parent.glob('*.flac')))}")
    x, sr = sf.read(p, always_2d=True)
    if sr != SR:
        x = signal.resample_poly(x, SR, sr, axis=0)
    return np.repeat(x, 2, 1) if x.shape[1] == 1 else x


def lufs(x):
    import pyloudnorm
    return pyloudnorm.Meter(SR).integrated_loudness(x if len(x) > SR * .5 else np.pad(x, ((0, SR), (0, 0))))


def true_peak(x):
    return 20 * np.log10(np.abs(signal.resample_poly(x, 4, 1, axis=0)).max() + 1e-9)


def db_arr(d):
    return (10 ** (d / 20))[:, None]


def limit(x, ceil_db=-1.6, look=.004, rel=.09):
    """先読みリミッター（pedalboard の Limiter は音量を勝手に持ち上げるので使わない）。4 倍で山を見る"""
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    pk = np.abs(signal.resample_poly(x, 4, 1, axis=0)).max(1); pk = pk[: len(pk) // 4 * 4].reshape(-1, 4).max(1); pk = np.pad(pk, (0, len(x) - len(pk))); g = np.minimum(1, db(ceil_db) / (pk + 1e-9)); n = int(look * SR) | 1
    g = minimum_filter1d(g, n * 2 + 1); a = math.exp(-1 / (rel * SR)); y = signal.lfilter([1 - a], [1, -a], (1 - g)[::1]); d = np.maximum(1 - g, y); return x * (1 - uniform_filter1d(d, n))[:, None]


VOICE = {  # 声の仕上げ。型の世界に合わせる
    "clean": ["lowcut80"], "warm": ["lowcut80", "vwarm"], "close": ["lowcut80", "vclose"], "radio": ["radio"], "tv": ["tv"], "bright": ["lowcut80", "vbright"], "deep": ["lowcut80", "vdeep"],
}
FX.update({"lowcut80": lambda: pb.HighpassFilter(85), "vwarm": lambda: pb.Pedalboard([pb.LowShelfFilter(200, 2), pb.PeakFilter(420, -2.5, 1), pb.HighShelfFilter(8500, 1.5)]), "vclose": lambda: pb.Pedalboard([pb.LowShelfFilter(180, 3), pb.PeakFilter(3200, 1.5, .8), pb.HighShelfFilter(9000, 3)]),
           "vbright": lambda: pb.Pedalboard([pb.PeakFilter(300, -2.5, 1), pb.PeakFilter(3500, 2.5, .8), pb.HighShelfFilter(8000, 2)]), "vdeep": lambda: pb.Pedalboard([pb.LowShelfFilter(170, 4), pb.PeakFilter(500, -3, 1), pb.PeakFilter(2800, 2, .8)])})


def deess(x, thr=-30):
    b = signal.butter(2, [5200, 11000], "bandpass", fs=SR, output="sos"); s = signal.sosfiltfilt(b, x, axis=0); e = np.sqrt(signal.lfilter([.004], [1, -.996], (s ** 2).mean(1)) + 1e-12)
    g = np.minimum(1, (db(thr) / e) ** .6); return x - s * (1 - g)[:, None]


class Mix:
    def __init__(s, spec):
        s.spec, s.D, s.bpm, s.beat = spec, spec["D"], spec["bpm"], 60 / spec["bpm"]
        s.N = int(round(s.D * SR)); s.L = s.N + 4 * SR; s.B = {}; s.hits = []

    def b(s, n):
        return s.spec.get("beat0", 0) + n * s.beat

    def ev(s, name, i=0):
        return s.spec["ev"][name][i]

    def evs(s, name):
        return s.spec["ev"][name]

    def ph(s, k):
        p = s.spec["phrases"][k]; return p["t0"], p["t1"]

    def bus(s, name, group="music", gain=0, fx=(), send=None, pan=0, duck=None, width=1.0, level=None):
        """level: そのバスの仕上がりの大きさ（LUFS。例 主役の曲 -20、支え -25、効果音 -21、空気 -38）。書けば素材の大小に関係なく揃う（gain より先に合わせる）。
        duck: 声が出ている間に下げる dB（music 既定 -7、amb -5、sfx -2）"""
        s.B[name] = dict(group=group, gain=gain, fx=list(fx), send=send or {}, pan=pan, duck={"music": -7, "amb": -5, "sfx": -2}[group] if duck is None else duck, width=width, level=level, ride=[], x=np.zeros((s.L, 2))); return name

    def _add(s, name, x, t, g=1.0):
        b = s.B[name]["x"]; i = int(round(t * SR)); x = stereo(x)
        if i < 0:
            x, i = x[-i:], 0
        n = min(len(x), len(b) - i)
        if n > 0:
            b[i:i + n] += x[:n] * g

    def play(s, bus, prog, notes, font="ms", bank=0, gain=0, cc=None, human=.006, tail=3.0, seed=1):
        s._add(bus, sampled(prog, notes, font, bank, tail, cc, human, seed), 0, db(gain) * 2)

    def kit(s, bus, hits, kit=0, font="ms", gain=0, human=.004, seed=2):
        s._add(bus, sampled(kit, [(t, k, .12, v) for t, k, v in hits], font, 128, 2.5, None, human, seed), 0, db(gain) * 2)

    def put(s, bus, x, t, gain=0, pan=0, hit=None):
        s._add(bus, globals()["pan"](x, pan), t, db(gain)); hit and s.hits.append((round(t, 3), hit))

    def foley(s, bus, name, t, gain=0, pan=0, rate=1.0, cut=None, fade=(.003, .03), dur=None, rev=False, at_peak=False):
        """at_peak=True：いちばん大きい瞬間を t に合わせる（衝突音・切る音の音ハメ用）"""
        x = load_foley(name)
        if cut:
            x = x[int(cut[0] * SR):int(cut[1] * SR)]
        if rev:
            x = x[::-1]
        if rate != 1:
            x = signal.resample(x, max(8, int(len(x) / rate)))
        if dur:
            x = pb.time_stretch(x.T.astype(np.float32), SR, stretch_factor=len(x) / SR / dur, high_quality=True).T.astype(float)
        a, z = int(fade[0] * SR), int(fade[1] * SR); x = x.copy()
        if a > 0: x[:a] *= np.linspace(0, 1, a)[:, None][: len(x)]
        if z > 0: x[-z:] *= np.linspace(1, 0, z)[:, None][-len(x):]
        if at_peak:
            e = signal.lfilter([.02], [1, -.98], np.abs(x).max(1)); t = t - max(0, int(np.argmax(e)) - 48) / SR
        s._add(bus, globals()["pan"](x, pan), t, db(gain)); s.hits.append((round(t, 3), name))

    def ride(s, bus, pts):
        s.B[bus]["ride"] = sorted(pts)

    def render(s, voice=None, voice_fx="clean", voice_space=("studio", -24), target=-14.0, tp=-1.6, voice_gain=0.0, clear=9.0):
        L = s.L; key = np.zeros(L); vo = np.zeros((L, 2))
        if voice is not None:
            v = stereo(voice)[:L]; v = v / (np.abs(v).max() + 1e-9) * .5; v = fx(v, VOICE[voice_fx]); v = deess(v); v = fx(v, [pb.Compressor(-24, 3.2, 4, 90), pb.Compressor(-14, 2, 20, 200)]); v *= db(-15.5 - lufs(v)); v = limit(v, -4)
            vo[: len(v)] = v * db(voice_gain); wet = space(vo, voice_space[0]); vo = vo + wet * db(voice_space[1])
            e = np.abs(vo).max(1); e = signal.lfilter([1 - math.exp(-1 / (.006 * SR))], [1, -math.exp(-1 / (.006 * SR))], e); hold = int(.16 * SR)
            on = (e > db(-38)).astype(float); on = signal.fftconvolve(on, np.ones(hold) / hold)[: L]; key = np.clip(on * 2, 0, 1); k = int(.05 * SR); key = np.convolve(key, np.ones(k) / k, "same")
        sends, stems = {}, {"voice": vo}
        for n, b in s.B.items():
            x = fx(b["x"], b["fx"])
            if b["level"] is not None and np.abs(x).max() > 1e-6:
                x = x * db(b["level"] - lufs(x[: s.N]))
            x = x * db(b["gain"])
            if b["width"] != 1:
                m, d = x.mean(1, keepdims=True), (x[:, :1] - x[:, 1:]) / 2 * b["width"]; x = np.concatenate([m + d, m - d], 1)
            if b["pan"]:
                x = pan(x, b["pan"])
            if b["ride"]:
                t, g = zip(*b["ride"]); x = x * (10 ** (np.interp(np.arange(L) / SR, t, g) / 20))[:, None]
            if voice is not None and b["duck"]:           # 声の帯域（400〜5k）を深く、低音と高音は浅く下げる
                mid = signal.sosfiltfilt(signal.butter(1, [400, 5000], "bandpass", fs=SR, output="sos"), x, axis=0)
                x = (x - mid) * (10 ** (key * b["duck"] * .45 / 20))[:, None] + mid * (10 ** (key * b["duck"] / 20))[:, None]
            for sp, g in b["send"].items():
                sends[sp] = sends.get(sp, 0) + x * db(g)
            stems[n] = x
        wet = sum((space(v, k) for k, v in sends.items()), np.zeros((L, 2)))
        if voice is not None:
            wet = wet * (10 ** (key * -4 / 20))[:, None]
        stems["space"] = wet
        if voice is not None:                              # 語りごとに「声が伴奏より clear dB 上」になるまで、足りない分だけ伴奏を下げる（曲と空間は全部、効果音は半分）
            bp = signal.butter(2, [300, 5000], "bandpass", fs=SR, output="sos"); f = lambda y: signal.sosfilt(bp, y.mean(1)); V = f(vo); sfx = [n for n, b in s.B.items() if b["group"] == "sfx"]; add = np.zeros(L)
            for _ in range(3):
                bed = f(sum(y * db_arr(add * (.5 if n in sfx else 1)) for n, y in stems.items() if n != "voice"))
                for p in s.spec["phrases"]:
                    a, z = int(p["t0"] * SR), int(p["t1"] * SR); lack = clear - 20 * np.log10((V[a:z].std() + 1e-9) / (bed[a:z].std() + 1e-9))
                    if lack > .3: w = np.zeros(L); w[max(0, a - int(.03 * SR)):z] = 1; add -= np.convolve(w, np.hanning(int(.16 * SR)) / np.hanning(int(.16 * SR)).sum(), "same") * min(lack * 1.15, 8)
                add = np.maximum(add, -14)
            for n in list(stems):
                if n != "voice": stems[n] = stems[n] * db_arr(add * (.5 if n in sfx else 1))
        mus = sum(v for k, v in stems.items() if k != "voice"); x = mus + vo
        x = fx(x, [pb.HighpassFilter(28), pb.Compressor(-16, 1.8, 25, 180)])[: s.N]
        f = int(.12 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
        for _ in range(4):                                # 音量を合わせ、山を抑える（数回で収束する）
            x = x * db(target - lufs(x)); x = limit(x, tp)
        over = true_peak(x) - tp
        if over > 0:
            x *= db(-over)
        return x, stems


def report(m, x, stems):
    """耳の代わりの数字。voice_over_bed は語りの間の声と伴奏の差（300〜5000 Hz、dB）"""
    N = m.N; bp = signal.butter(2, [300, 5000], "bandpass", fs=SR, output="sos"); v = signal.sosfilt(bp, stems["voice"][:N].mean(1)); bed = signal.sosfilt(bp, sum(s for k, s in stems.items() if k != "voice")[:N].mean(1))
    r = dict(LUFS=round(lufs(x), 1), TP=round(true_peak(x), 1), D=m.D, voice_over_bed=[])
    for p in m.spec["phrases"]:
        a, z = int(p["t0"] * SR), int(p["t1"] * SR); r["voice_over_bed"].append(round(20 * np.log10((v[a:z].std() + 1e-9) / (bed[a:z].std() + 1e-9)), 1))
    mono = x.mean(1); S = np.abs(np.fft.rfft(mono)) ** 2; F = np.fft.rfftfreq(len(mono), 1 / SR); tot = S.sum()
    r["bands_dB"] = {f"{a}-{b}": round(10 * np.log10(S[(F >= a) & (F < b)].sum() / tot + 1e-9), 1) for a, b in ((20, 80), (80, 250), (250, 800), (800, 2500), (2500, 6000), (6000, 16000))}
    w = int(.05 * SR); e = np.sqrt((mono[: len(mono) // w * w].reshape(-1, w) ** 2).mean(1)); r["quietest_dB"] = round(20 * np.log10(e.min() + 1e-6), 1); r["silent_s"] = round(float((e < db(-50)).sum() * .05), 2)
    r["stereo_corr"] = round(float(np.corrcoef(x[:, 0], x[:, 1])[0, 1]), 2)
    on = np.array(sorted(t for t, _ in m.hits)) if m.hits else np.array([-9.]); r["events_without_sound"] = [f"{k}@{t:.2f}" for k, L in m.spec["ev"].items() for t in ((q[0] if isinstance(q, list) else q) for q in L) if np.abs(on - t).min() > .07]
    return r
