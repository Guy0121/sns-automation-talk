"""語りの長さと曲の拍に合わせて、映像の時間を伸び縮みさせる（音ハメの元）。build(film, 語りの区切り, bpm) → spec
・場面の変わり目は拍の頭、見せ場（hits）は半拍に来る。語りは前の語りが終わってから、映像の合図の所で始まる
・film の時刻 → 出来上がりの時刻は、折れ点を単調な 3 次曲線でつなぐ（速さが急に変わらない）"""
import json, math, sys
from pathlib import Path
import numpy as np
from scipy.interpolate import PchipInterpolator
sys.path.insert(0, str(Path(__file__).resolve().parent / "narr"))
from films import FILMS


def build(film, durs, bpm, gap=.14, base=1.0, tail=.55, lead=.0, D0=8.0, maxslow=9):
    """durs: 語りごとの長さ（秒）。base: 語りに縛られない所の伸ばし率"""
    F = FILMS[film]; beat = 60 / bpm; L = F["lines"]; assert len(durs) == len(L), (film, len(durs), len(L))
    it = [(t, 0, "cut", None) for t in F["cuts"]] + [(t, 1, "ph", k) for k, (_, _, t) in enumerate(L)] + [(t, 2, "hit", None) for t in F["hits"]] + [(D0, 3, "end", None)]
    it.sort(); A, ph, pend = [(0., 0.)], [], 0.
    for t, _, kind, k in it:
        ft, fo = A[-1]; d = t - ft
        if kind == "ph":
            o = max(fo + d * base * (.8 if d > .3 else 1), pend + (gap if ph else 0))
            if o < fo + d * base: o = fo + d * base
            ph.append((o + lead, o + lead + durs[k])); pend = o + lead + durs[k]
        elif kind == "cut":
            o = math.ceil((max(fo + d * base * .86, pend + .04) - 1e-6) / beat) * beat
        elif kind == "hit":
            h = beat / 2; o = round((fo + d * base) / h) * h
            while o < fo + d * .55: o += h
        else:
            o = max(fo + d * base, pend + tail); o = math.ceil(o / (beat / 1) - 1e-6) * beat
        if t - ft < .012:                                  # ほぼ同じ瞬間は 1 点にまとめる
            if kind != "ph": continue
            if o > fo + .02 and len(A) > 1 : A[-1] = (ft, fo)
            continue
        A.append((t, max(o, fo + .02)))
    f, o = map(np.array, zip(*A)); W = PchipInterpolator(f, o); D = float(o[-1]); G = np.linspace(0, D0, 1601); O = W(G); inv = lambda x: float(np.interp(x, O, G))
    m = lambda x: [round(float(W(x[0])), 3), round(float(W(x[1])), 3)] if isinstance(x, (tuple, list)) else round(float(W(x)), 3)
    sl = np.diff(o) / np.diff(f)
    return dict(film=film, bpm=bpm, beat0=0, D=round(D, 4), cuts=[m(c) for c in F["cuts"]], phrases=[dict(id=L[k][0], text=L[k][1], t0=round(a, 3), t1=round(b, 3)) for k, (a, b) in enumerate(ph)], ev={k: [m(x) for x in v] for k, v in F["ev"].items()},
                warp=[[round(i / 60, 4), round(inv(i / 60), 4)] for i in range(int(D * 60) + 2)], stretch=[round(float(sl.min()), 2), round(float(sl.max()), 2)])


if __name__ == "__main__":
    for f, v in FILMS.items():                             # 声が届く前の見積もり（1 秒 7.2 字）
        s = build(f, [max(.5, len([c for c in x[1] if c not in "、。？… "]) / 7.2 + .12) for x in v["lines"]], 112); print(f, "D", round(s["D"], 2), "stretch", s["stretch"], [(p["t0"], p["t1"]) for p in s["phrases"]])
