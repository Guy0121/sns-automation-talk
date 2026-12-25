#!/usr/bin/env python3
"""CC0 の実録音を探して取り込む（Freesound 由来、FSD50K。CC0 と書かれた物だけ）。
  foley.py search pencil stroke [-n 30]      題・説明・札を検索（すべての語を含む物）→ id 長さ 題
  foley.py peek <id>                         落として調べる：長さ・雑音・立ち上がりの秒・波形（文字）と /tmp/foley/<id>.png（スペクトログラム）
  foley.py get <id> <名前> [--cut 0.2:1.4] [--gain dB] [--denoise]   切り出して foley/<名前>.flac に置き、CREDITS.json に記録
"""
import argparse, json, subprocess, sys, urllib.request
from pathlib import Path
import numpy as np, soundfile as sf
from scipy import signal
HERE = Path(__file__).resolve().parent; TMP = Path("/tmp/foley"); TMP.mkdir(exist_ok=True)
URL = "https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/"


def index():
    p = TMP / "cc0.json"
    if not p.exists():
        D = {}
        for s in ("dev", "eval"):
            for k, v in json.load(urllib.request.urlopen(URL + f"metadata/{s}_clips_info_FSD50K.json")).items():
                if "publicdomain/zero" in v["license"]:
                    D[k] = dict(v, split=s)
        p.write_text(json.dumps(D))
    return json.loads(p.read_text())


def fetch(i):
    v = index()[i]; p = TMP / f"{i}.wav"
    if not p.exists():
        p.write_bytes(urllib.request.urlopen(URL + f"clips/{v['split']}/{i}.wav").read())
    return p, v


def onsets(x, sr):
    h = int(.01 * sr); e = np.sqrt((x[: len(x) // h * h].reshape(-1, h) ** 2).mean(1)) + 1e-7; d = 20 * np.log10(e); fl = np.percentile(d, 10); th = max(fl + 9, d.max() - 34); on, last = [], -99
    for i in range(1, len(d)):
        if d[i] > th and d[max(0, i - 3):i].min() < d[i] - 7 and i - last > 8:
            on.append(round(i * .01, 2)); last = i
    return on, d, fl


def main():
    a = argparse.ArgumentParser(); s = a.add_subparsers(dest="c", required=True)
    q = s.add_parser("search"); q.add_argument("w", nargs="+"); q.add_argument("-n", type=int, default=30)
    q = s.add_parser("peek"); q.add_argument("id", nargs="+")
    q = s.add_parser("get"); q.add_argument("id"); q.add_argument("name"); q.add_argument("--cut"); q.add_argument("--gain", type=float, default=0); q.add_argument("--denoise", action="store_true"); a = a.parse_args()
    if a.c == "search":
        R = [(k, v) for k, v in index().items() if all(w.lower() in (v["title"] + " " + v["description"] + " " + " ".join(v["tags"])).lower() for w in a.w)]
        R.sort(key=lambda kv: -sum(w.lower() in kv[1]["title"].lower() for w in a.w)); print(len(R), "件")
        for k, v in R[: a.n]: print(k, "|", v["title"][:60], "|", v["description"][:110].replace("\n", " "))
    elif a.c == "peek":
        for i in a.id:
            p, v = fetch(i); x, sr = sf.read(p, always_2d=True); x = x.mean(1); on, d, fl = onsets(x, sr); S = np.abs(np.fft.rfft(x)) ** 2; F = np.fft.rfftfreq(len(x), 1 / sr); n = 64; g = d[: len(d) // max(1, len(d) // n) * max(1, len(d) // n)].reshape(-1, max(1, len(d) // n)).max(1)
            print(f"{i} | {v['title']} | {len(x)/sr:.2f}s 山 {d.max():.0f}dB 雑音 {fl:.0f}dB 重心 {(S*F).sum()/S.sum():.0f}Hz 立ち上がり {on[:24]}\n   " + "".join(" ▁▂▃▄▅▆▇█"[int(np.clip((q - d.max() + 48) / 6, 0, 8))] for q in g))
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(p), "-lavfi", "showspectrumpic=s=900x360:legend=1", str(TMP / f"{i}.png")])
    else:
        p, v = fetch(a.id); x, sr = sf.read(p, always_2d=True)
        if a.cut:
            b, e = map(float, a.cut.split(":")); x = x[int(b * sr):int(e * sr)]
        if a.denoise:                                      # 静かな所を雑音とみなして引く
            f, t, Z = signal.stft(x[:, 0], sr, nperseg=1024); M = np.abs(Z); nf = np.percentile(M, 12, axis=1, keepdims=True) * 1.8; Z *= np.maximum(.06, 1 - nf / (M + 1e-9)); x = signal.istft(Z, sr, nperseg=1024)[1][:, None]
        x = signal.resample_poly(x, 48000, sr, axis=0) if sr != 48000 else x; x = signal.sosfilt(signal.butter(2, 45, "highpass", fs=48000, output="sos"), x, axis=0); x = x / (np.abs(x).max() + 1e-9) * .7 * 10 ** (a.gain / 20); f = 96; x[:f] *= np.linspace(0, 1, f)[:, None]; x[-480:] *= np.linspace(1, 0, 480)[:, None]
        sf.write(HERE / "foley" / f"{a.name}.flac", np.clip(x, -1, 1), 48000, subtype="PCM_16"); c = HERE / "foley" / "CREDITS.json"
        import fcntl
        with open(HERE / "foley" / ".lock", "w") as l:
            fcntl.flock(l, fcntl.LOCK_EX); C = json.loads(c.read_text()) if c.exists() else {}; C[a.name] = {"freesound_id": a.id, "title": v["title"], "uploader": v["uploader"], "license": "CC0 1.0", "cut": a.cut}; c.write_text(json.dumps(dict(sorted(C.items())), ensure_ascii=False, indent=1) + "\n")
        print("ok", a.name, round(len(x) / 48000, 2), "s")


if __name__ == "__main__":
    main()
