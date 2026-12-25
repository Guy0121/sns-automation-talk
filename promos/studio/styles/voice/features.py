"""オーディションの測れる特徴（高さ・抑揚・速さ・明るさ・音質の点）。python3 voice/features.py → voice/catalog/features.json（計測済みは飛ばす）"""
import sys, json, glob
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent / "audio")); OUT = H / "catalog" / "features.json"
def one(p):
    import numpy as np, ears
    y = ears.wav(p, 16000); W, H0 = 1024, 320; F = np.lib.stride_tricks.sliding_window_view(np.pad(y, (0, W)), W)[::H0]; r = np.sqrt((F ** 2).mean(1)); on = np.flatnonzero(r > r.max() * .03); F, r = F[on[0]:on[-1] + 1], r[on[0]:on[-1] + 1]
    G = F * np.hanning(W); S = np.abs(np.fft.rfft(G, 2 * W)); A = np.fft.irfft(S ** 2)[:, :W]; w = np.fft.irfft(np.abs(np.fft.rfft(np.hanning(W), 2 * W)) ** 2)[:W]; N = A / (A[:, :1] + 1e-9) / (w / w[0] + 1e-3); lo, hi = 16000 // 450, 16000 // 65; R = N[:, lo:hi]
    b = R.max(1); k = (R > .92 * b[:, None]).argmax(1) + lo  # 一番短い周期を選び、1 オクターブ下に外れるのを防ぐ
    v = (r > r.max() * .12) & (b > .6); f = 16000 / k[v]; s = 12 * np.log2(f / np.median(f)); s = s[np.abs(s) < 10]; c = (S * np.fft.rfftfreq(2 * W, 1 / 16000)).sum(1) / (S.sum(1) + 1e-9)
    return Path(p).stem, dict(sec=round(len(r) * H0 / 16000, 2), hz=round(float(np.median(f))), move=round(float(s.std()), 2), bright=round(float(np.median(c[r > r.max() * .12]))), voiced=round(float(v.sum() / (r > r.max() * .12).sum()), 2), pause=round(float((r < r.max() * .04).mean()), 2), aes=ears.score((np.resize(y, 160000), 16000)))
if __name__ == "__main__":
    D = json.loads(OUT.read_text()) if OUT.exists() else {}; F = [f for f in sorted(glob.glob(str(H / "audition-*" / "*.mp3"))) if Path(f).stem not in D]
    with ProcessPoolExecutor(3) as ex:
        for k, d in ex.map(one, F): D[k] = d
    OUT.write_text(json.dumps(D, ensure_ascii=False, indent=0)); print(len(D))
