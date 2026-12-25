"""声 → 語りごとに切り分け → 拍と映像に合わせて並べる。conform(film, var, voice_path, conf) → build/<film>-<var>/{spec.json, voice.wav}"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf
from scipy import signal
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE / "narr")]
import timing
from films import FILMS
SR = 48000


def split(x, texts):
    """無音の切れ目を選び、文の長さの比に合うように N 個へ分ける → [(始, 終)]（秒）"""
    h = int(.01 * SR); e = np.sqrt((x[: len(x) // h * h].reshape(-1, h) ** 2).mean(1)); d = 20 * np.log10(np.convolve(e, np.ones(3) / 3, "same") + 1e-7); th = max(np.percentile(d, 8) + 7, d.max() - 40); on = d > th
    i = np.flatnonzero(on); a, z = i[0], i[-1] + 1; gaps, k = [], a
    while k < z:
        if not on[k]:
            j = k
            while j < z and not on[j]: j += 1
            if j - k >= 7: gaps.append((k, j))
            k = j
        else: k += 1
    n = len(texts); w = np.array([len([c for c in t if c not in "、。？！…・ <>|"]) + .9 for t in texts], float); 
    if len(gaps) < n - 1: raise RuntimeError(f"切れ目が足りない {len(gaps)} < {n-1}")
    sp = z - a - sum(j - k for k, j in gaps); w = w / w.sum(); best = {(0, -1): (0, None)}        # dp[使った切れ目の数, 最後の切れ目]
    dur = lambda s, t: sum(1 for q in range(s, t) if on[q]) / sp
    for m in range(1, n):
        for g in range(m - 1, len(gaps)):
            c = [(best[(m - 1, p)][0] + (dur(gaps[p][1] if p >= 0 else a, gaps[g][0]) - w[m - 1]) ** 2 * 60 / w[m - 1] - min(gaps[g][1] - gaps[g][0], 70) * .012, p) for p in ([-1] if m == 1 else range(m - 2, g)) if (m - 1, p) in best]
            if c: best[(m, g)] = min(c)
    m, g = min(((best[(n - 1, g)][0] + (dur(gaps[g][1], z) - w[-1]) ** 2 * 60 / w[-1], g) for g in range(n - 2, len(gaps)) if (n - 1, g) in best))if n > 1 else (0, None)
    cut = []
    for q in range(n - 1, 0, -1): cut.append(g); g = best[(q, g)][1]
    cut = [gaps[c] for c in cut[::-1]]; s = [a] + [c[1] for c in cut]; t = [c[0] for c in cut] + [z]
    return [(max(0, u - 3) * .01, min(len(d), v + 9) * .01) for u, v in zip(s, t)], [round((c[1] - c[0]) * .01, 2) for c in cut]


def squeeze(x, most=.26):
    """語りの中の長すぎる間を詰める"""
    h = int(.01 * SR); e = np.sqrt((x[: len(x) // h * h].reshape(-1, h) ** 2).mean(1)); on = 20 * np.log10(e + 1e-7) > 20 * np.log10(e.max()) - 38; out, k, n = [], 0, len(on)
    while k < n:
        j = k
        while j < n and on[j] == on[k]: j += 1
        seg = x[k * h: j * h]
        if not on[k] and k and j < n and (j - k) * .01 > most:
            m = int(most / 2 * SR); f = np.linspace(1, 0, 240); a, b = seg[:m].copy(), seg[-m:].copy(); a[-240:] *= f; b[:240] *= f[::-1]; seg = np.concatenate([a, b])
        out.append(seg); k = j
    return np.concatenate(out + [x[n * h:]])


def conform(film, var, path, conf):
    x, sr = sf.read(path, always_2d=True); x = signal.resample_poly(x.mean(1), SR, sr) if sr != SR else x.mean(1); L = FILMS[film]["lines"]; c = HERE / "voice" / "takes" / "cuts.json"; c = json.loads(c.read_text()).get(f"{film}-{var}") if c.exists() and Path(path).parent.name == "takes" else None; parts = []
    if c: E = [c["start"]] + [q[1] for q in c["cuts"]]; F = [q[0] for q in c["cuts"]] + [c["end"]]; seg = [(max(0, u - .03), min(len(x) / SR, w + .09)) for u, w in zip(E, F)]; gaps = [round(q[1] - q[0], 2) for q in c["cuts"]]      # voice/cuts.py：文字起こしで決めた境目
    else: seg, gaps = split(x, [l[1] for l in L])
    P = [squeeze(x[int(a * SR):int(b * SR)], conf.get("maxpause", .2)) for a, b in seg]; want = sum(len([c for c in l[1] if c not in "、。？！…・ "]) for l in L) / conf["rate"]
    auto = min(1.25, max(1, sum(map(len, P)) / SR / (want * 1.08)))              # 配役の rate より遅い読みは、音の高さを変えずに 1.25 倍まで速める
    for p, l in zip(P, L):
        tempo = conf.get("line_tempo", {}).get(l[0], conf.get("tempo", auto))
        if abs(tempo - 1) > .01:
            import pedalboard as pb
            p = pb.time_stretch(p.astype(np.float32)[None], SR, stretch_factor=tempo, high_quality=True)[0].astype(float)
        f = 240; p[:f] *= np.linspace(0, 1, f); p[-f * 4:] *= np.linspace(1, 0, f * 4); parts.append(p)
    s = timing.build(film, [len(p) / SR for p in parts], conf["bpm"], gap=conf.get("gap", .12), base=conf.get("base", 1.0), tail=conf.get("tail", .5)); v = np.zeros(int(s["D"] * SR) + SR)
    if conf.get("level_lines", True):                      # 行ごとの大きさの差をならす（ささやきと叫びの差は半分だけ残す）
        r = np.array([np.sqrt((p ** 2).mean()) for p in parts]); g = (np.median(r) / r) ** .6; parts = [p * k for p, k in zip(parts, g)]
    for p, q in zip(parts, s["phrases"]):
        i = int(q["t0"] * SR); v[i:i + len(p)] += p
    d = HERE / "build" / f"{film}-{var}"; d.mkdir(parents=True, exist_ok=True); s.update(var=var, conf=conf, split_gaps=gaps); (d / "spec.json").write_text(json.dumps(s, ensure_ascii=False)); sf.write(d / "voice.wav", v, SR, subtype="FLOAT"); return s
