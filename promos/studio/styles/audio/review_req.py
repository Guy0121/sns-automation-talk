"""出来た音を、音を聞ける Gemini に講評させる依頼（gemini_voice_lab.py の listen）。python3 audio/review_req.py <request_id> > voice/req-….json
型ごとに A/B/C と前の版（previews/ の音。オーナーが『低い』と言った版。P01 だけは好評）を、どれがどれか分からない名前で並べる。答えは audio/review-key.json。先に BED=1 python3 variants.py mix all で声なしの音を作る"""
import sys, json, random, subprocess, zlib
from pathlib import Path
H = Path(__file__).resolve().parent.parent; sys.path.insert(0, str(H))
from narr.cast import CAST
from narr.films import FILMS
rid = sys.argv[1]; D = H / "voice" / rid / "in"; D.mkdir(parents=True, exist_ok=True); key, items = {}, []
for f in CAST:
    L = [("old", H / "previews" / f"{f}.mp4")] + [(v, H / "build" / f"{f}-{v}" / "bed.wav") for v in "ABC"]; random.Random(zlib.crc32((rid + f).encode())).shuffle(L); files = []; w = {}
    for n, (v, p) in zip("wxyz", L):
        o = D / f"{f}_{n}.mp3"; subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(p), "-vn", "-ac", "2", "-ar", "44100", "-b:a", "112k", "-map_metadata", "-1", str(o)], check=True); files.append(str(o.relative_to(H.parents[2]))); w[n] = v
    key[f] = w; story = "".join(l[1] for l in FILMS[f]["lines"])
    items.append(dict(id=f, files=files, prompt=f"""あなたは日本のテレビ・広告の一流の音楽プロデューサー兼音響効果の責任者です。これから、同じ 10 秒前後の短い映像のために作られた、4 つの別々の音（曲と効果音。語りは無い物もある）を聞かせます。映像の内容（語りの文）：「{story}」
4 つを実際に聞き、聞こえたとおりに厳しく評価してください。名前や順番から推測しないこと。JSON の配列だけを返す（前置き・```なし）。各要素：
{{"file": 見出しの名前, "heard": "聞こえた楽器・ジャンル・効果音を60字以内", "music": 1-10 曲の出来（旋律・和音・演奏の自然さ）, "sfx": 1-10 効果音の本物らしさと気持ちよさ, "mix": 1-10 音の釣り合いと透明さ, "pro": 1-10 テレビで流せる仕上がりか, "cheap": "安っぽい・不快・壊れて聞こえる所を、秒数つきで80字以内。無ければ空", "fix": "いちばん効く直しを1つ、60字以内"}}
最後に {{"rank": ["良い順のファイル名4つ"], "why": "80字以内"}} を足す。"""))
(H / "audio" / "review-key.json").write_text(json.dumps(dict(json.loads((H / "audio" / "review-key.json").read_text()) if (H / "audio" / "review-key.json").exists() else {}, **{rid: key}), ensure_ascii=False, indent=0))
print(json.dumps(dict(mode="listen", request_id=rid, model="gemini-helium", items=items), ensure_ascii=False, indent=0))
