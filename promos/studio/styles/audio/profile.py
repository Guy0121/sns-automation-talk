"""0.5 秒ごとの大きさを並べ、曲の穴や段差を見つける。python3 audio/profile.py <wav> [spec.json]"""
import sys, json, numpy as np, soundfile as sf
x, sr = sf.read(sys.argv[1], always_2d=True); S = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else dict(cuts=[]); h = sr // 2
for i in range(0, len(x) - h // 2, h): t = i / sr; v = 10 * np.log10((x[i:i + h] ** 2).mean() + 1e-9); print(f"{t:5.1f} {v:6.1f} {'#' * max(0, int(v + 50))}{'  <場面' if any(t <= c < t + .5 for c in S['cuts']) else ''}")
