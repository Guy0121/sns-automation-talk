# E ミニチュア3D（休み。作れる）

![見本](preview.jpg)

**ひとことで**：空に浮く島のミニチュアを、カメラがぐるぐる回る。ピン人形の群衆で、比較・数・選択・実験を見せる。声は Charon、1 行目だけささやき。
**いまは使わない**（オーナー 2026-12-27 に 4 つの型へ絞った）。戻すときは、全体の README の一覧と `promos/studio/styles/ADOPTED.md` を直す。

ほかの 4 つの型とは**道具が別**（`promos/studio/make.py` と GSAP）。`formats/COMMON.md` の 1・2・6 章（企画・台本・投稿）は共通、作り方は下を読む。

| 何 | どこ |
|---|---|
| 使用書（15 手順と 12 のルール） | `docs/studio-kit/README.md` |
| この型の作り方 | `docs/studio-kit/STYLE-E.md`、部品の辞書 `promos/studio/engine/e/API.md` |
| 台本・絵コンテ・音・手順・検査 | `docs/studio-kit/STORY.md`・`docs/studio-kit/STORYBOARD.md`・`docs/studio-kit/SOUND.md`・`docs/studio-kit/PIPELINE.md`・`docs/studio-kit/QA.md` |
| ひな形 | `promos/studio/templates/E/`（`python3 promos/studio/make.py new <slug> --style E`） |
| 見本 | `promos/vox-loss/`（公開 4mZkSBWIjxc、秒ごとの分解 `docs/studio-kit/examples/vox-loss.md`）、`promos/vox-obey/`、`promos/vox-handsome/` |

- 声の依頼は `promos/<slug>/narration-request.json`（`docs/runbooks/gemini-narration.md`）。
- 分かっていること：4 つの型より 1 本に時間がかかる（最初の全編は約 5 時間）。効果音が声より大きくなりやすい（`check.py` が 0.15 秒単位で教える）。
