# sns-automation-talk — エージェントの入口

- このリポジトリの主な作業は、**知識系ショート動画（2026-12-26〜 `formats/` の 4 つの型。それ以前は C 紙のジオラマ・D マンガ・E ミニチュア3D、さらに前は Vox 風の机コラージュ型）の制作と、退屈しない猿チャンネルへの投稿**。
- **動画を作る・直す前に `formats/README.md` を読む**（2026-12-27〜。全体の指示書・型ごとの一式・改善の記録・ほかの AI に渡す文面。続きはそこが示す順に）。E・C・D の型の詳しい使用書は `docs/studio-kit/README.md`、作品一覧と経緯は `docs/vox-handover/README.md`。
- **1 本公開するたび、`formats/IMPROVE.md` と、その型の README の「改善の記録」を更新する**（オーナー 2026-12-27「今後アップデートあったら更新してってね」。どこに何を書くかは `formats/README.md` の「更新の決まり」）。
- **台本の推敲（2026-12-20）**　構成を複数試し、初稿で話が飛ぶ箇所と直し方、改稿版を残す。音声を頼む前に [手順](docs/studio-kit/STORY.md) と [検査例・未確認事項](docs/runbooks/daily-vox.md#台本の見直し) を確認する。
- **動画の改善（2026-12-24 オーナー指示）**：冒頭 2 秒で結論・意外な事実を言い切る／尺は 30〜40 秒（8 行・230〜270 字）。詳細は `docs/runbooks/daily-vox.md` 1.34。
- **毎日の動画のテーマと型（2027-01-02 オーナー指示「人間関係だけをテーマに絞ろう、好かれる、モテる、恋愛、結婚、離婚、コネクション作り、心理学、哲学、これらをテーマに気になる問いを端的に解決する動画にして」）**：12:00・17:00 の両枠とも、題材は人間関係だけ。1 本で 1 つの問いを、冒頭 2 秒の答え → 理由 → 今日から使える一言で解決する。決まりと題材は `promos/studio/styles/ADOPTED.md`。型はこれまでどおり 4 つ（P01-A・P02-A・R03-A・P03-C）で、声・曲・効果音も型のもの。教科書や自己啓発ふうの題材は選ばない（2026-12-27「全然面白くない」）。作る前に `promos/studio/styles/README.md` と `audio/GUIDE.md`。ほかの型と C・D・E の型は使わない。
- **有料の生成は GitHub Actions だけ**。依頼ファイル（`promos/<slug>/image-request*.json`、`narration-request*.json`）を main に push して起動する。**1 回の push に 1 依頼**。`make.py` は無料の処理だけ。
- **日次の担当（2026-12-28〜）**：Claude Code は 12:00、Codex は 17:00（日本時間）。担当ごとに毎日 1 本を制作・予約・公開確認する。着手前に最新 main の [日次手順](docs/runbooks/daily-vox.md#担当と公開枠2026-12-28) と対象枠の PLAN・queue・state・進行中の Actions を照合する。
- **投稿は `queue/<id>/video.mp4` ＋ `meta.json` 経由**（`docs/runbooks/saru-youtube.md`）。2026-12-20 から心理学ショートは毎日 JST 12:00・17:00 各 1 本、オーナー承認で自動公開（`--privacy public --slot 12:00` または `--privacy public --slot 17:00`）。`docs/runbooks/daily-vox.md` を参照。それ以外は非公開が既定で、依頼された作品だけ queue に入れる。
- 3Dショートは、動画をYouTubeへ直接送る `Saru private 3D Short` を使う。毎日の3Dショートはオーナー承認により日本時間17:00を目標に公開で投稿する。手順は `docs/runbooks/saru-youtube.md`。
- **このリポジトリは public。**秘密・個人情報（メールアドレス等）・未公開にしたい物をコミットしない。`SARU_YOUTUBE_*`、`GEMINI_API_KEY` は GitHub Secrets のみ。
- 予算の上限（音声は `MONTHLY_LIMITS`、画像は `scripts/gemini_image_generate.py` の `MONTHLY_LIMITS`。2026-12 は音声 7,486 秒、画像 420 枚・15 ドル）は、足りなくなったときに必要な分だけ上げてよい（オーナー 2026-12-17「今後は聞かないで。勝手に上げて」）。引用をコメントに書き、報告する。
- main に push する前に実行：
  - `git grep -n '^<<<<<<<'`（衝突の印が無いこと）
  - `python3 -c "import ast; ast.parse(open('scripts/gemini_38_flash_narration.py').read())"`
  - `python3 -m unittest discover -s tests -v`
- 運用を変えたら、同じコミットで該当 runbook と `docs/vox-handover/README.md` を更新し、「実装した／検査した／未了」を分けて書く。測っていない数値を約束しない。
