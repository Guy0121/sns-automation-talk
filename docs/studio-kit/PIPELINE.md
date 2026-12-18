# PIPELINE.md — 話題から公開まで（コマンドは全部この repo で動く）

## 1. 前提の確認
- 場所：リポジトリの根（`/home/user/sns-automation-talk`）。`git pull origin main`。
- 道具：Python 3（numpy、scipy、Pillow）、Node.js と Playwright（Chromium）、ffmpeg。無ければ `python3 -m pip install -q scipy numpy pillow`。Playwright は入っている物を使う（`playwright install` しない）。
- `bash promos/studio/fetch_vendor.sh`（GSAP と Google Fonts を `promos/studio/vendor`・`fonts` に取る。git 対象外なので**コンテナが作り直されるたびに実行**）。

## 2. 台本まで
STORY.md。`promos/<slug>/PLAN.md` と `narration-request.json`、`style.json`。slug は `vox-` で始める（テストと一覧がそれを前提にしている）。

## 3. 作業フォルダ
`python3 promos/studio/make.py new <slug> --style E`（既に `promos/<slug>/` があると断る）。`narration-request.json` は作らない。**先に new、あとで台本ファイルを置く**順にする。既にフォルダがある場合：`cp -rn promos/studio/templates/E/. promos/<slug>/ && grep -rl __SLUG__ promos/<slug> | xargs sed -i "s/__SLUG__/<slug>/g"`。

## 4. ナレーションの生成（有料。ここだけ GitHub Actions）
1. `narration-request.json`（STORY.md §5）、`PLAN.md`、`style.json` だけを commit して main に push。**1 回の push に 1 依頼**。
2. 起動する workflow：`.github/workflows/gemini-38-promo-narration.yml`（`promos/**/narration-request*.json` の変更で動く）。自分の実行は `head_sha` で選ぶ：`gh api "repos/<owner>/<repo>/actions/workflows/gemini-38-promo-narration.yml/runs?per_page=3" --jq '.workflow_runs[]|[.status,.conclusion,.head_sha[0:7]]|@tsv'`。
3. 成功すると bot が `promos/<slug>/narration/narration.wav` と `narration-result.json` を commit する。`git pull` で取る。
4. **同じ request_id を二度送らない**（二重課金）。失敗の種類：
   - **HTTP 402**（残高切れ）：課金されない。`narration/narration-error.json` が bot に commit される。残高がオーナーに補充されたら、**同じ依頼**を `gh api -X POST repos/<owner>/<repo>/actions/workflows/gemini-38-promo-narration.yml/dispatches -f ref=main -f 'inputs[request_path]=promos/<slug>/narration-request.json'` で再実行（その日の残りの新しい依頼は止める）。
   - 予算超過：`scripts/gemini_38_flash_narration.py` の `MONTHLY_LIMITS`（2026-12 は 7200 秒）。オーナーの承認（2026-12-17「今後は聞かないで。勝手に上げて」）の範囲で、足りない分だけ上げ、引用をコメントに書いて報告する。台帳 `logs/gemini-tts-usage/2026-12.json`。
5. 時刻：`python3 promos/studio/make.py timing <slug>`（`vox.py timing` → `align.py` が `film/timing.json` と `film/phrases.json` を作る。`build/vo_tight.wav` も）。出力の「行ごとの開始〜終了」と句の時刻を目で見て、台本どおりに区切れているか確かめる。

## 5. 映像・音を作る
STYLE-E.md の順（config → sound → DESIGN → 場面）。確認：
```bash
python3 promos/studio/make.py provisional <slug>              # ナレーション前でも仮の時刻で作業できる（投稿は通らない）
python3 promos/studio/make.py sheet <slug> 0.3,2,4,6.5,…        # 静止画：build/contact.png と build/sheet/
python3 promos/studio/make.py check <slug>                    # 自動検査（QA.md）
PORT=8931 python3 promos/studio/make.py render <slug>         # 全コマ→音→書き出し。約 6〜20 分（このコンテナ、4 並列）。並行して別の作品を撮るときは PORT を変える
python3 promos/studio/make.py qa <slug>                       # 合格まで
```
- 書き出しは長いので、バックグラウンドで動かし（`nohup … &`、ログをファイルに）、**mp4 が出来上がるまで（`audio.py encode` の終了まで）読まない**（途中の mp4 は壊れている）。
- コンテナが作り直されると、commit していない作業と `out/` は消えることがある（ファイルは多くの場合残る）。節目ごとに commit する。

## 6. 投稿の準備
1. `scripts/make_vox_handover.py` の `WORKS` の末尾に 1 項目足す（形は直前の項目：`("<slug>", "film", "<題名>", "<作った日・枠・柱の実験・出典・答え・注意>")`）。`python3 scripts/make_vox_handover.py`（見本の縮小版 mp4 と `docs/vox-handover/WORKS.md` ができる）。
2. `python3 scripts/enqueue_video.py <slug> --title "<題名>" --privacy public`（`queue/<日付>-<slug>/video.mp4` と `meta.json`。毎日の 3 本は公開、それ以外は非公開が既定）。
3. `queue/*/<slug>/meta.json` の `description` に**出典（論文名・年）と「図は模式図」「音声・音楽・映像は AI／プログラムで生成」**、`tags` を書く。
4. `docs/runbooks/daily-vox.md` の「## 実績」に 1 行（日付・枠・slug・題名・何が特別か・遅れたか）。
5. push 前：`git grep -n '^<<<<<<<'`、`python3 -c "import ast; ast.parse(open('scripts/gemini_38_flash_narration.py').read())"`、`python3 -m unittest discover -s tests -v`（**全部通ること**）。

## 7. 投稿
```bash
git add promos/<slug> queue/<日付>-<slug> scripts/make_vox_handover.py docs && git commit … && git pull --no-rebase origin main && git push origin main
gh api -X POST repos/<owner>/<repo>/actions/workflows/saru-youtube-publish.yml/dispatches -f ref=main -f 'inputs[dry_run]=false' -f 'inputs[max_items]=1'
# dry_run を指定しないと投稿されない（既定は試運転）。実行の完了を待ち、git pull
cat state/<日付>-<slug>.json        # {"status": "uploaded", "video_id": "...", "privacy": "public"} を確かめる
```
投稿後に `video_id` を `daily-vox.md` の実績へ。YouTube が非公開に固定した場合は実際の公開状態を報告する。

## 8. 作りかけの作品を仕上げる（`WIP.md` のある作品）
いま `promos/vox-conform`（場面は 1〜7 行目まで完成、**8 行目が未完成**）と `promos/vox-bystander`（場面は未着手。テンプレートのまま）。ナレーションは生成済みなので**再生成しない**。
1. `WIP.md` を読む。`git pull`。`bash promos/studio/fetch_vendor.sh`。
2. `film/DESIGN.md` のビートシートで足りない行を確かめ、`film/s*.js` を STYLE-E.md の手順で書く（vox-conform は `s8.js`、vox-bystander は `config.js` と `s1.js〜s8.js` と `sound.py` の PLAN）。台本と物語の案は `promos/<slug>/PLAN.md` と各 `narration-request.json`。
3. §5 → §6 → §7。仕上げたら `WIP.md` を**消す**（テストが「WORKS と見本が要る」を要求するため、項目を足す）。
4. 時刻：vox-conform は D ≈ 43.3 秒、vox-bystander は D ≈ 47.3 秒（`film/phrases.json`）。

## 9. 使用量の上限・中断
- 5 時間・週の使用量の上限に当たると、AI は止まる。書き出し（Python・Node）は AI の上限とは別に動く。上限が戻ったら、同じ作業を続ける（`git status` で未 commit の作業を確かめる）。
- 毎日の枠（JST 11:07・16:07・18:07 の定期実行、投稿ワークフローの拾い 12:00・17:00・19:00）に間に合わなくても、仕上げてから投稿し、遅れを報告する（`AGENTS.md` と `daily-vox.md`）。
