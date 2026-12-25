"""make.py timing のあとに実行：句の始まりを、声の文字起こし（語ごとの時刻）と実際の間に合わせて直す（align.py は「それ、実は、」の並びを取り違えた）"""
import json
from pathlib import Path
p = Path(__file__).parent / "film/phrases.json"; d = json.loads(p.read_text())
T = [[.35, 2.15, 2.82, 3.31], [4.88, 6.05, 6.85, 7.65], [9.32, 9.95, 11.0], [13.02, 13.65, 15.18, 15.68], [17.06, 18.6, 20.6], [22.27, 22.95, 24.35, 25.15], [27.61, 28.35, 30.65, 31.45], [32.86, 33.2, 34.35, 35.4, 35.85]]
assert abs(d["D"] - 39.476) < .01, "rate が変わったら時刻を測り直す"
for L, t in zip(d["lines"], T):
    P = L["phrases"]; assert len(P) == len(t), (len(P), len(t)); ends = [b for a, b in L["pauses"]]; t = t[:1] + [min((e for e in ends if abs(e - x) < .36), key=lambda e: abs(e - x), default=x) for x in t[1:]]
    for i, q in enumerate(P):
        q["t0"] = round(t[i], 3); lim = t[i + 1] if i + 1 < len(P) else L["t1"]; q["t1"] = round(max([a for a, b in L["pauses"] if t[i] + .1 < a and abs(b - lim) < .02], default=lim), 3)
    print([(q["t0"], q["t1"], q["text"]) for q in P])
p.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
