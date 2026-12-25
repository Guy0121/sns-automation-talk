"""オーディションの講評を頼む依頼を作る（gemini_voice_lab.py の listen）。python3 listen_req.py <request_id> > req-….json（もう講評した声は入れない）"""
import json, glob, os, sys
from pathlib import Path
H = Path(__file__).resolve().parent; DONE = {f for p in H.glob("*/listen.json") for i in json.loads(p.read_text())["items"].values() if "text" in i for f in i["files"]}
F = [f for f in sorted(glob.glob(str(H / "audition-*" / "*.mp3"))) if "promos/studio/styles/voice/" + os.path.relpath(f, H) not in DONE]; B = "promos/studio/styles/voice/"; N = 8; G = [F[i:i + N] for i in range(0, len(F), N)]
P = """あなたは日本のテレビ・ラジオの配役監督です。次の音声は、違う声が同じ一文「人はなぜ、列を見ると、並びたくなるんでしょう。」を読んだオーディションです。各音声を実際に聞き、聞こえたとおりに評価してください。名前からの推測はしないこと。
JSON の配列だけを返す（前置き・```なし）。各要素：{"voice": 音声の見出しの名前, "sex": "男|女|中性", "age": "聞こえる年代 例 30代", "timbre": "声質を20字以内", "accent": "標準語|なまりあり(どこ)", "natural": 1-10 日本語の自然さ, "charisma": 1-10 引き込む力, "acting": 1-10 表情の豊かさ, "clarity": 1-10 聞き取りやすさ, "fits": 次の記号から似合う順に最大4つ, "flaw": "欠点を20字以内、無ければ空"}
記号：RADIO 昭和の放送／LECTURE 学者の講義／NIGHT 夜の番組／NEWS 切れのよい報道／SLY ひそひそ種明かし／TRIVIA 元気な雑学／MYST 低い怪談・深夜特番／WHISPER ささやき／COLD 冷たい事件報道／COMIC 喜劇／ROBOT 無表情な機械／FRIEND 親友／QUIET 静かな朗読／QUIZ クイズ司会／TEACHER やさしい先生／POEM 詩／DEADPAN 棒読みの笑い／HOT 熱血／FOLK 昔話／MATH 理系の解説／SPACE 壮大な科学番組／SCIFI ゆるいSF／REPORT 記者／DOCU 大人の記録映画／KID 好奇心の子ども"""
print(json.dumps({"mode": "listen", "request_id": sys.argv[1], "model": "gemini-helium", "items": [{"id": f"g{k:02d}", "files": [B + os.path.relpath(f, H) for f in g], "prompt": P} for k, g in enumerate(G)]}, ensure_ascii=False, indent=0))
