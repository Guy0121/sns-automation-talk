#!/usr/bin/env python3
"""耳の代わり（ローカル・無料）。人の評価を学んだモデルの点なので、目安として版どうしの比較に使う。
  ears.py score a.mp4 b.wav …            Audiobox Aesthetics（Meta, CC-BY 4.0）：CE 楽しさ／CU 素材としての使いやすさ／PC 密度／PQ 録音・制作の質（1〜10）
  ears.py like a.wav "pencil drawing on paper" "white noise" …   CLAP：音が言葉にどれだけ近いか（与えた言葉どうしの割合 %）"""
import subprocess, sys, urllib.request
from pathlib import Path
import numpy as np
from scipy import signal
D = Path("/opt/ears"); HF = "https://huggingface.co/"
SRC = {"aes.onnx": "Microck/audiobox-aesthetics-onnx/resolve/main/aes.int8.onnx", "clap_a.onnx": "Xenova/clap-htsat-unfused/resolve/main/onnx/audio_model.onnx", "clap_t.onnx": "Xenova/clap-htsat-unfused/resolve/main/onnx/text_model_fp16.onnx", "tokenizer.json": "Xenova/clap-htsat-unfused/resolve/main/tokenizer.json"}
_s = {}


def sess(n):
    import onnxruntime as o
    if n not in _s:
        D.mkdir(exist_ok=True); p = D / n
        if not p.exists(): urllib.request.urlretrieve(HF + SRC[n], p)
        so = o.SessionOptions(); so.intra_op_num_threads = 2; so.log_severity_level = 3; _s[n] = o.InferenceSession(str(p), so, providers=["CPUExecutionProvider"])
    return _s[n]


def wav(p, sr):
    if isinstance(p, tuple): x, s = p; return signal.resample_poly(np.asarray(x).mean(1) if np.ndim(x) > 1 else x, sr, s).astype(np.float32)
    return np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(p), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)


def score(p):
    x = wav(p, 16000); M, S = np.array([5.06865, 5.73633, 3.18591, 6.57505]), np.array([1.93029, 1.75669, 1.86637, 1.51466]); r, w = [], []
    for i in range(0, len(x), 160000):
        s = x[i:i + 160000]
        if len(s) < 16000 and r: continue
        r.append(sess("aes.onnx").run(None, {"wav": s[None, None]})[0][0]); w.append(len(s))
    return dict(zip(("CE", "CU", "PC", "PQ"), np.round(np.average(r, axis=0, weights=w) * S + M, 2).tolist()))


def _mel():
    f = np.linspace(0, 24000, 513); hz2 = lambda h: np.where(h < 1000, h * 3 / 200, 15 + np.log(np.maximum(h, 1) / 1000) * 27 / np.log(6.4)); inv = lambda m: np.where(m < 15, m * 200 / 3, 1000 * np.exp((m - 15) * np.log(6.4) / 27)); c = inv(np.linspace(hz2(np.array(50.)), hz2(np.array(14000.)), 66)); B = np.zeros((64, 513))
    for i in range(64): B[i] = np.maximum(0, np.minimum((f - c[i]) / (c[i + 1] - c[i]), (c[i + 2] - f) / (c[i + 2] - c[i + 1]))) * 2 / (c[i + 2] - c[i])
    return B


def embed(p):
    x = wav(p, 48000); n = 480000; x = x[:n] if len(x) >= n else np.pad(np.tile(x, max(1, n // len(x))), (0, 0)); x = np.pad(x, (0, n - len(x))); x = np.pad(x, 512, "reflect"); F = np.lib.stride_tricks.sliding_window_view(x, 1024)[::480] * signal.get_window("hann", 1024); P = np.abs(np.fft.rfft(F, axis=1)) ** 2
    m = 10 * np.log10(np.maximum(P @ _mel().T, 1e-10)); a = sess("clap_a.onnx").run(None, {"input_features": m[None, None].astype(np.float32)})[0][0]; return a / np.linalg.norm(a)


def words(T):
    from tokenizers import Tokenizer
    sess("clap_t.onnx"); p = D / "tokenizer.json"
    if not p.exists(): urllib.request.urlretrieve(HF + SRC["tokenizer.json"], p)
    k = Tokenizer.from_file(str(p)); o = []
    for t in T:
        e = k.encode("This is a sound of " + t); names = {i.name for i in sess("clap_t.onnx").get_inputs()}; f = {"input_ids": np.array([e.ids], np.int64), "attention_mask": np.array([e.attention_mask], np.int64)}; v = sess("clap_t.onnx").run(None, {a: b for a, b in f.items() if a in names})[0][0]; o.append(v / np.linalg.norm(v))
    return np.array(o)


def like(p, T):
    s = words(T) @ embed(p); q = np.exp(s * 18.6 - (s * 18.6).max()); return {t: (round(float(a), 3), round(float(b) * 100)) for t, a, b in zip(T, s, q / q.sum())}


if __name__ == "__main__":
    if sys.argv[1] == "score":
        for f in sys.argv[2:]: print(f"{Path(f).name:28}", score(f))
    else: print(like(sys.argv[2], sys.argv[3:]))
