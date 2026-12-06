# 移行の記録（2026-12-05、sns-automation → sns-automation-talk）

移行元：`Guy0121/sns-automation` ブランチ `claude/explanation-animation-formats-vgcuvk`（`9371c75`）。移行元のファイルは変更・削除していない。

## 実装した
- `promos/vox-shorts`＋8 作品（sky, greenland, comet, night, signal, summit, hertz, concrete）、関連スクリプト・テスト・仕様書・見本（`git archive` でコピー。作品ごとにコミット）。
- 台帳：画像は移行元のまま（38 枚・約 1.28 ドル、上限 40 枚・3 ドル）。音声は `vox-*` の 10 件だけ（予約 674 秒）、上限 674 秒（`MONTHLY_LIMITS = {"2026-12": 674}`）。
- 新規：`AGENTS.md`、`docs/runbooks/gemini-narration.md`、`scripts/enqueue_video.py`、`tests/test_enqueue_video.py`、`.gitignore`。`docs/vox-handover/README.md` と仕様書の位置づけを書き直し。
- 持ち込まなかった物：移行元の新チャンネル用トークン手順・`youtube_make_token.py`・接続テスト（このリポジトリの `saru-youtube-*` で代替）、monkeys-paw、移行元の日次パイプライン文書。

## 検査した
結果は最後の報告（チャット）と、このファイルの下の「検査の結果」を参照。

## 未了（オーナーの作業を含む）
`GEMINI_API_KEY` の登録、Gemini 残高の確認、音声上限（674 秒）を上げるかの判断、有料生成の実機確認（このリポジトリでは未実行）。

## 2026-12-06 追記
- `main` を作成（`adb3875` → 有料ワークフローは別の push で `f5c7f51`）。Gemini の実行は 0 件。
- 8 作品を `make.py` で書き出した（1080×1920、30 fps、47〜80 秒、QA 合格、-14 LUFS 前後）。有料生成なし。
  - `vox-greenland` は `print.json` が移行元に無かったため、`promos/vox-greenland/print.json` を **復元した（網点の色などは推定値）**。元の承認済みの見た目と完全に同じとは限らない。
  - `vox-sky` は旧方式（`render.cjs` / `finish.py`）で、`scripts/generate_calm_bgm.py` を移行元から追加コピーした。
