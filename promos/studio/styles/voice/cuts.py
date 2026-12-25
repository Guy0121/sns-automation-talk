"""語りの境目を、文字起こしの語の時刻から決める → voice/takes/cuts.json（conform.py が使う）。間の長さだけで決めると、文の途中の間と取り違える（A05-A「…だけで、／おいしそう。」）
python3 voice/cuts.py [film-V ...]"""
import sys, json, difflib
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent)); import takes
sys.path[:0] = [str(takes.H.parent / "audio"), str(takes.H.parent)]; import ears, numpy as np
from faster_whisper import WhisperModel
def gaps(x):                                               # 10 ms ごとの大きさから、声の切れ目を全部
    e = np.sqrt((x[: len(x) // 160 * 160].reshape(-1, 160) ** 2).mean(1)); d = 20 * np.log10(np.convolve(e, np.ones(3) / 3, "same") + 1e-7); on = d > max(np.percentile(d, 8) + 7, d.max() - 40); i = np.flatnonzero(on); G, k = [], i[0]
    while k < i[-1]:
        j = k
        while not on[j]: j += 1
        if j - k >= 5: G.append((k * .01, j * .01))
        k = max(j, k + 1)
    return G, i[0] * .01, i[-1] * .01 + .01
if __name__ == "__main__":
    m = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4); p = takes.T / "cuts.json"; C = json.loads(p.read_text()) if p.exists() else {}
    for i in sys.argv[1:] or takes.ALL:
        x = ears.wav(takes.T / f"{i}.flac", 16000); W = [w for s in m.transcribe(x, language="ja", word_timestamps=True, beam_size=5)[0] for w in s.words]; got, tm = "", []
        for w in W:
            k = takes.kana(w.word); got += k; tm += [w.start + (w.end - w.start) * (q + .5) / max(1, len(k)) for q in range(len(k))]
        L = [takes.kana(t) for _, t, _ in takes.FILMS[i[:-2]]["lines"]]; want = "".join(L); M = {}
        for a, b, n in difflib.SequenceMatcher(None, want, got, autojunk=False).get_matching_blocks():
            for q in range(n): M[a + q] = tm[b + q]
        G, z0, z1 = gaps(x); pos, cut, last = 0, [], 0
        for l in L[:-1]:
            pos += len(l); a = max((M[q], q) for q in M if q < pos) if any(q < pos for q in M) else (z0, 0); b = min((M[q], q) for q in M if q >= pos) if any(q >= pos for q in M) else (z1, len(want)); e = a[0] + (b[0] - a[0]) * (pos - .5 - a[1]) / max(1, b[1] - a[1])
            c = [g for g in G if g[0] >= last]; g = min(c, key=lambda g: max(0, a[0] - .12 - g[1], g[0] - b[0] - .12) * 6 + abs((g[0] + g[1]) / 2 - e) * .5 - min(g[1] - g[0], .8)); cut.append([round(g[0], 2), round(g[1], 2)]); last = g[1]
        C[i] = dict(start=round(z0, 2), end=round(z1, 2), cuts=cut); print(i, [round(b - a, 2) for a, b in cut], cut, flush=True); p.write_text(json.dumps(C, ensure_ascii=False, indent=0))
