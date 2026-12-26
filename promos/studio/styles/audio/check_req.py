"""完成した音（build/w-<slug>/mix.wav）を、音を聞ける Gemini に 1 回聞かせる依頼。python3 audio/check_req.py <request_id> <slug>… > voice/req-….json（push すると GitHub が動く。1 本 1 円未満）。結果は voice/<request_id>/listen.json。
見る所：misread（読み間違い）、glitch（音切れ・雑音）、masked（曲に埋もれた語り）"""
import importlib.util, json, subprocess, sys
from pathlib import Path
H = Path(__file__).resolve().parent.parent; rid, slugs = sys.argv[1], sys.argv[2:]; D = H / "voice" / rid / "in"; D.mkdir(parents=True, exist_ok=True); items = []
for s in slugs:
    o = D / f"{s}.mp3"; subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(H / "build" / f"w-{s}" / "mix.wav"), "-ac", "2", "-ar", "44100", "-b:a", "128k", "-map_metadata", "-1", str(o)], check=True)
    sp = importlib.util.spec_from_file_location(s, H / "works" / s / "work.py"); w = importlib.util.module_from_spec(sp); sp.loader.exec_module(w)
    items.append(dict(id=s, files=[str(o.relative_to(H.parents[2]))], prompt="日本語の短い解説動画の完成した音声（語り・曲・効果音）です。全体を実際に聞き、聞こえたとおりに答えてください。語りの台本（この通りに読むのが正しい）：\n" + "\n".join(l[1] for l in w.LINES) + getattr(w, "READ", "") + '\nJSON だけを返す（前置き・```なし）：{"kana": "聞こえた語りを、漢字を使わず、ひらがなだけで全文", "misread": ["台本と違う読み・不自然なアクセント・途切れた語（時刻つき。無ければ空）"], "glitch": ["ノイズ・歪み・音の途切れ・急な大きさの変化（時刻つき。無ければ空）"], "masked": ["曲や効果音で語りが聞き取りにくい所（時刻つき。無ければ空）"], "voice": 1-10 語りの自然さ, "music": 1-10 曲の出来, "sfx": 1-10 効果音の自然さと合い方, "mix": 1-10 釣り合い, "worst": "いちばん直すべき点を80字以内"}'))
print(json.dumps(dict(mode="listen", request_id=rid, model="gemini-helium", items=items), ensure_ascii=False, indent=0))
