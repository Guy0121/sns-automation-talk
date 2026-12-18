# sns-automation-talk — エージェントの入口

- このリポジトリの主な作業は、**知識系ショート動画（2026-12-17〜 `promos/studio/` の C 紙のジオラマ・D マンガ・E ミニチュア3D をテーマで使い分け、E 多め。以前は Vox 風の机コラージュ型）の制作と、退屈しない猿チャンネルへの非公開投稿**。
- **動画を作る・直す前に `docs/studio-kit/README.md` を読む**（2026-12-18〜。別の AI が同じ品質で作り直すための一式：台本・絵コンテ・E ミニチュア3D の作り方・音・パイプライン・検査・見本）。**その次に `docs/vox-handover/README.md` を読む**（作品一覧、守るルール、いまの状態、作り方の最短手順）。続きは README が示す物だけ読む。
- **有料の生成は GitHub Actions だけ**。依頼ファイル（`promos/<slug>/image-request*.json`、`narration-request*.json`）を main に push して起動する。**1 回の push に 1 依頼**。`make.py` は無料の処理だけ。
- **投稿は `queue/<id>/video.mp4` ＋ `meta.json` 経由**（`docs/runbooks/saru-youtube.md`）。既定は非公開（`privacy` 省略）。**毎日の 3 本（`docs/runbooks/daily-vox.md`、2026-12-14 から昼 1 本・夜 2 本、JST 12:00・17:00・19:00 ごろ投稿（12-14 夕方から。同日昼までは夜を 19:00・21:00 で予定）。以前は朝・昼・夜に 1 本ずつ）は、オーナー承認（2026-12-06）で `privacy: public`**。それ以外の動画は、オーナーが「上げて」と言った作品だけ queue に入れる。
- 3Dショートは、動画をYouTubeへ直接送る `Saru private 3D Short` を使う。毎日の3Dショートはオーナー承認により日本時間17:00を目標に公開で投稿する。手順は `docs/runbooks/saru-youtube.md`。
- **このリポジトリは public。**秘密・個人情報（メールアドレス等）・未公開にしたい物をコミットしない。`SARU_YOUTUBE_*`、`GEMINI_API_KEY` は GitHub Secrets のみ。
- 予算の上限（音声は `MONTHLY_LIMITS`、画像は `scripts/gemini_image_generate.py` の `MONTHLY_LIMITS`。2026-12 は音声 7,200 秒、画像 420 枚・15 ドル）は、足りなくなったときに必要な分だけ上げてよい（オーナー 2026-12-17「今後は聞かないで。勝手に上げて」）。引用をコメントに書き、報告する。
- main に push する前に実行：
  - `git grep -n '^<<<<<<<'`（衝突の印が無いこと）
  - `python3 -c "import ast; ast.parse(open('scripts/gemini_38_flash_narration.py').read())"`
  - `python3 -m unittest discover -s tests -v`
- 運用を変えたら、同じコミットで該当 runbook と `docs/vox-handover/README.md` を更新し、「実装した／検査した／未了」を分けて書く。測っていない数値を約束しない。
