# ナレーション（Gemini 3.8 Flash TTS）の依頼・台帳・復旧

有料。**GitHub Actions だけ**で実行する（`make.py` は無料の処理のみ）。移行元 `sns-automation` の `scripts/gemini_38_promo_narration.py` の説明と `docs/runbooks/promo-movies.md` の Vox の節から、このリポジトリで必要な部分だけを書き直した。

## 依頼ファイル
`promos/<slug>/narration-request*.json`：
`{project, request_id, artifact_name, model: "gemini-3.8-flash-tts", voice, style, duration_seconds, lines: [{id, text, style?}]}`
- `request_id` は一意で、**同じ ID は二度請求しない**（台帳が拒否する）。
- `duration_seconds` は正直な見積もり（5〜300）。目安は「句読点を除く文字数 ÷ 2.7」秒。
- 1 行ごとに別の注釈項目として **1 回の呼び出し** で送る（声と抑揚をそろえるため）。行に任意の `style` を付けると、その行だけ指示に追記される。
- 声と話し方の選択はオーナーのもの。モデルは固定で、他のモデルへの代替はしない。固有名詞はかなで書く。
- 雛形 `template-*.json`、下書き `draft-*.json` は push しても起動しない（`tests/test_vox_desk.py` が守る）。

## 実行
`narration-request*.json` を main に push すると `.github/workflows/gemini-38-promo-narration.yml` が動く（`promos/**/narration/recover.json` の push でも起動）。
- **1 回の push に 1 依頼**。続けて push すると前の待ち実行が消える。
- 前提：リポジトリのシークレット `GEMINI_API_KEY`（オーナーの作業）、Gemini の前払い残高。
- 出力（依頼ファイルの隣）：`narration/narration.wav`（48 kHz mono、全長）、`narration/narration-result.json`（ハッシュ、長さ、通った依頼の形、試行ログ）。結果はワークフローが main にコミットする（`git pull --rebase origin main` → push、最大 5 回再試行）。

## 台帳と上限
- `logs/gemini-tts-usage/YYYY-MM.json`：有料呼び出しの前に予約し、後で確定する。
- 上限は `scripts/gemini_38_flash_narration.py` の `MONTHLY_LIMITS`（なければ `LIMIT`＝3000）。**2026-12 は 674 秒で余裕なし**（移行時の vox-* 10 件の予約合計）。
- **上限はオーナーがチャットで承認したときだけ上げる。**同じコミットで、引用と理由をコメントに書く。
- 請求済み・未確定の結果は台帳に残る（`lost_unpersisted` など）。予算を過小に数えない。

## 失敗の扱い
- HTTP 400/422：拒否、音声なし、予約は解放される（別の依頼の形を試す）。
- **HTTP 402（前払い残高切れ）**：生成されていない。残高を補充してから、同じ依頼を `workflow_dispatch`（`request_path`）で再実行する。新しい `request_id` を作らない（台帳に予約が残っている場合は内容を確認してから）。
- その他の失敗：予約が残る（有料の結果が不明）。台帳と実行ログを見て、勝手に再請求しない。
- **復旧（API を呼ばない）**：音声は生成されたが保存に失敗したときは、`promos/<slug>/narration/recover.json` = `{"request_id", "run_id"（有料の実行）, "reason"}` をコミットして push。ワークフローがその実行の成果物（`<artifact_name>-promo-narration`、保存期間 3 日）を取得し、`scripts/recover_promo_narration.py` が request_id・依頼のバイト列・WAV のハッシュを確かめて `narration.wav`／`narration-result.json` を復元し、台帳の完了記録を一度だけ統合する。

- **HTTP 429「100 requests per day on Tier 1」**：`gemini-3.8-flash-tts` は 1 日 100 回まで（2026-12-25 に確認。日本時間 17:00 ごろに戻る）。課金なし。待つか、AI Studio で Tier を上げる。`scripts/gemini_voice_lab.py` は最初の 1 回で止まり、同じ依頼を出し直すと続きから作る。毎日の投稿と `promos/studio/styles/voice/` の大量生成は同じ枠を使う。

## 検査の状態（移行時）
実装した：移行元と同じコード。検査した：`tests/test_promo_narration.py`（オフライン）。**未了：このリポジトリでの実機の有料実行**（シークレット未設定）。
