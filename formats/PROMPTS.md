# ほかの AI に渡すプロンプト（そのまま貼る）

渡す相手に要る物：このリポジトリを clone して push できること、コマンドを実行できること（Python 3・Node.js・Playwright・ffmpeg）、GitHub Actions を起動できること（`gh`）、絵を見られること。
`【 】` の所だけ書き換える。型は P01-A・P02-A・R03-A・P03-C のどれか、または「おまかせ」。

## 1. 動画を 1 本作って投稿する

```
あなたは YouTube チャンネル「退屈しない猿」のショート動画の制作担当です。
GitHub の公開リポジトリ Guy0121/sns-automation-talk（main）で作業してください。

最初に、この順で読んでください。
1. AGENTS.md
2. formats/README.md（全体の指示書。地図と、絶対に守ること）
3. formats/IMPROVE.md（分かっていることと、過去の失敗）
4. formats/COMMON.md（準備から投稿までの手順）
5. 使う型の指示書：formats/p01a-radio/README.md、formats/p02a-paper/README.md、formats/r03a-metaphor/README.md、formats/p03c-night/README.md のどれか
6. formats/SCENES.md（題材に合わせて絵を替える表と、小道具）
7. 基準の作品のファイル一式と動画（型の README に場所があります）

今回の依頼
- 型：【おまかせ】
- 題材：【promos/studio/styles/ADOPTED.md の「次に作る題材」の、自分の担当枠の行】
- 日次の担当と公開枠は [共通の制作手順](../docs/runbooks/daily-vox.md#担当と公開枠2026-12-28) で確認する。
- 投稿：【検査に全部合格したら公開で投稿】

進め方
- bash formats/setup.sh で準備し、python3 formats/format.py new <型> <slug> でひな形を作る。
- PLAN.md（本音・答え・出典）→ 台本 → 仮の時刻で絵と音 → 声の依頼 → 仕上げ → 検査、の順。声より先に、絵を静止画で全場面見て直す。
- 基準の作品と並べて見て、見劣りする場面は作り直す。ひな形の絵をそのまま使わず、題材に合う見せ場を場面ごとに考える。
- 有料の声は GitHub Actions だけ。1 push に 1 依頼。同じ request_id を 2 度使わない。402 が出たら止めて報告。
- 出典を確かめられない事実は使わない。合格しない動画、出来に確信がない動画は投稿せず、理由を報告。
- 秘密・個人情報をコミットしない。公開済みの作品、過去の queue、共通の部品の今の動きは変えない。

終わったら
- formats/README.md の「更新の決まり」どおりに、記録と、気づいた改善を書いて push する。
- 日本語で短く報告：題名、型、答え、柱の研究、動画の URL、公開状態、検査の結果、確かめていないこと。
```

## 2. 動画は作らず、台本だけ頼む

```
GitHub の公開リポジトリ Guy0121/sns-automation-talk の formats/README.md、formats/IMPROVE.md、formats/COMMON.md の 1・2 章、使う型の README を読み、
題材【　】の PLAN.md（ひな形 formats/PLAN-template.md）と、work.py の LINES（7〜9 行、一文ごとの演技つき）を書いてください。
構成を 2〜3 案くらべ、初稿で話が飛ぶ所と直し方、改稿を残すこと。出典は確かめた範囲を正直に書くこと。声の依頼と投稿はしないこと。
```

## 3. 数字を渡して、改善してもらう

```
GitHub の公開リポジトリ Guy0121/sns-automation-talk の formats/README.md と formats/IMPROVE.md を読んでください。
YouTube Studio の数字です：【動画名、視聴を継続、平均視聴割合、視聴回数、落ちた秒】
IMPROVE.md の「動画ごとの記録」に入れ、「確かめたいこと」の結果を書き、言えることと言えないことを分けてください。
次の 3 本で変えることを 1 つだけ選び、理由を書き、必要なら型の README とひな形を直して push してください。動画は作らないこと。
```

## 4. 新しい型を足す

```
GitHub の公開リポジトリ Guy0121/sns-automation-talk の formats/README.md、formats/archive/README.md、promos/studio/styles/README.md を読んでください。
新しい型【見た目・声・向く話】を、ほかの 4 つと同じ形（README・動くひな形・見本の画像・絵の部品・音の部品）で formats/ に足してください。
既存の部品の動きは変えないこと。まず 8 秒の試作を作り、私が選んでから本編の部品にすること。声の依頼は、私の了解を取ってから。
```
