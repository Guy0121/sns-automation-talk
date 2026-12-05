# sns-automation-talk — エージェントの入口

- このリポジトリの主な作業は、**Vox 風（机コラージュ型）の知識系ショート動画の制作と、退屈しない猿チャンネルへの非公開投稿**。
- **最初に `docs/vox-handover/README.md` を読む**（作品一覧、守るルール、いまの状態、作り方の最短手順）。続きは README が示す物だけ読む。
- **有料の生成は GitHub Actions だけ**。依頼ファイル（`promos/<slug>/image-request*.json`、`narration-request*.json`）を main に push して起動する。**1 回の push に 1 依頼**。`make.py` は無料の処理だけ。
- **投稿は `queue/<id>/video.mp4` ＋ `meta.json` 経由で非公開のみ**（`docs/runbooks/saru-youtube.md`）。**公開はオーナーが YouTube Studio で手動で行う。**`queue/` への追加は、オーナーが「この動画を上げて」と言った作品だけ。
- **このリポジトリは public。**秘密・個人情報（メールアドレス等）・未公開にしたい物をコミットしない。`SARU_YOUTUBE_*`、`GEMINI_API_KEY` は GitHub Secrets のみ。
- 予算の上限（音声は `MONTHLY_LIMITS`、画像は 40 枚・3 ドル）は、オーナーのチャットでの承認なしに上げない。
- main に push する前に実行：
  - `git grep -n '^<<<<<<<'`（衝突の印が無いこと）
  - `python3 -c "import ast; ast.parse(open('scripts/gemini_38_flash_narration.py').read())"`
  - `python3 -m unittest discover -s tests -v`
- 運用を変えたら、同じコミットで該当 runbook と `docs/vox-handover/README.md` を更新し、「実装した／検査した／未了」を分けて書く。測っていない数値を約束しない。
