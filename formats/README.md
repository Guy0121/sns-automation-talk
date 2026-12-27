# 動画フォーマットの全体指示書（入口はここだけ）

YouTube チャンネル「退屈しない猿」のショート動画を、だれが（どの AI が）作っても同じ質で作るための一式。オーナー 2026-12-27「全体の指示書と各フォーマットとか、youtube動画を最も管理のしやすい方法で整理してまとめたい。よりよくするための改善や分析もまとめていってアップデートしていく前提で」。

## 読む順番

1. この README（全体の決まりと地図）
2. [IMPROVE.md](IMPROVE.md)（数字で分かっていること・失敗から分かったこと。**同じ失敗をしないため、作る前に読む**）
3. [COMMON.md](COMMON.md)（準備 → 企画 → 台本 → 声 → 絵 → 音 → 検査 → 投稿。4 つの型で共通）
4. 使う型のフォルダの README（下の表）
5. [SCENES.md](SCENES.md)（題材に合わせて絵を替える表と、小道具）
6. [自分の担当枠](../docs/runbooks/daily-vox.md#担当と公開枠2026-12-28) を確認し、`promos/studio/styles/ADOPTED.md` の「次に作る題材」から、その枠の行を読む

ほかの AI に渡す文面は [PROMPTS.md](PROMPTS.md)。

## 型の一覧

| 型 | フォルダ | 見た目 | 声 | 向く話 | 状態 |
|---|---|---|---|---|---|
| **P01-A 人間研究ラジオ** | [p01a-radio](p01a-radio/README.md) | 原稿用紙に人と図 | 昭和の名調子 | 見栄・自惚れ・「それ私だ」と笑える話 | **使う** |
| **P02-A 紙面が動く心理学** | [p02a-paper](p02a-paper/README.md) | 切り抜き写真と破れた紙 | 報道番組の切れ味 | 比べて違いが出る話・実験・「逆だった」 | **使う** |
| **R03-A ビジュアルメタファー** | [r03a-metaphor](r03a-metaphor/README.md) | 影絵と灯り | 詩の朗読 | 恋・孤独・言葉の意味・静かに刺さる話 | **使う** |
| **P03-C 深夜の人間観察** | [p03c-night](p03c-night/README.md) | 監視映像と事件の聞き取り | 淡々とした事件報道 | 自分の嫌な所・見落とし・人を試す話 | **使う** |
| E ミニチュア3D | [e-miniature3d](e-miniature3d/README.md) | 空に浮く島の 3D | Charon（1 行目ささやき） | 群衆・比較・数 | 休み（作れる） |
| C 紙のジオラマ | [c-paper-diorama](c-paper-diorama/README.md) | 紙の舞台と人形 | 同上 | 恋・家族の物語 | 休み（見本を写して作る） |
| D マンガのコマ割り | [d-manga](d-manga/README.md) | 白黒のコマ | 同上 | 恥・失敗・あるある | 休み（見本を写して作る） |
| そのほか | [archive](archive/README.md) | | | | 使わない |

**使ってよいのは「使う」の 4 つだけ**（オーナー 2026-12-27）。毎日の型は題材表の行に書いてある（12/28〜31 は Claude Code が P01-A・R03-A、Codex が P02-A・P03-C）。題材に合う型を選び、迷ったら題名を読んだときの気持ちで決める：笑う＝P01-A、へえ＝P02-A、しんとする＝R03-A、ぞくっとする＝P03-C。

## 地図（部品は 1 か所。型のフォルダには複製しない）

| 何 | どこ |
|---|---|
| 型ごとの指示書・ひな形・見本の画像 | `formats/<型>/`（`README.md`、`template/`、`preview.jpg`） |
| 作品を作る場所（1 本＝1 フォルダ） | `promos/studio/styles/works/<slug>/`（`PLAN.md`・`work.py`・`film.js`・`score.py`） |
| 作る道具 | `formats/format.py`（ひな形）、`promos/studio/styles/work.py`（声の依頼〜検査） |
| 絵の部品 | `promos/studio/styles/core/`（`core.js` 共通、`figure.js` 人物、`kit-p01.js`・`kit-p02.js`・`kit-r03.js`・`kit-p03.js`、どの型でも使う小道具 `props.js`） |
| 音の部品 | `promos/studio/styles/audio/`（`kits/p01a.py`・`p02a.py`・`r03a.py`・`p03c.py`、手引き `GUIDE.md`、実録音 `foley/`） |
| 声の配役 | `promos/studio/styles/narr/cast.py`、一覧 `promos/studio/styles/voice/catalog/` |
| テーマの決まりと、次の題材 | `promos/studio/styles/ADOPTED.md` |
| 使った題材（重複よけ） | `docs/vox-handover/TOPICS.md` |
| 完成した動画 → 投稿の記録 | `queue/<日付>-<slug>/` → `state/<日付>-<slug>.json` |
| 毎日の運用と実績 | `docs/runbooks/daily-vox.md`、投稿の仕組み `docs/runbooks/saru-youtube.md` |

共通の部品を型ごとに複製しないのは、直しが 1 か所で済み、食い違わないようにするため。部品を直すと公開済みの作品も変わりうるので、**足すのはよいが、今ある関数の動きは変えない**。

## Claude Code と Codex の分担と連携（2026-12-28〜）

| | Claude Code | Codex |
|---|---|---|
| 公開時刻（日本時間） | 12:00 | 17:00 |
| 制作の開始 | 07:07（10:07 は遅れたときの予備、12:07 に公開確認） | 14:00（17:00 に公開確認） |

2 人は直接やり取りできない。**伝える手段は main のリポジトリだけ**（PLAN.md、queue、state、この一式の記録）。

- 始める前と push の前に `git pull origin main`。相手の枠の企画・queue・state・作品フォルダは触らない。
- **声の依頼を push する前に、ほかの声の実行が無いことを見る**。同じ順番待ちを共有していて、待ちが 2 つになると古いほうが取り消される：
  `gh api 'repos/Guy0121/sns-automation-talk/actions/runs?per_page=10' --jq '.workflow_runs[]|select(.status!="completed")|.name'`
- 依頼の番号とファイル名に担当を入れる（`claude-1228` → `voice/req-claude-1228.json`、Codex は `codex-…`）。同じ番号を取り合わないため。
- 共通の部品（`core/`、`audio/kits/`、`formats/`）は、足すのはよいが、今ある動きは変えない。直したら IMPROVE.md の「変更の記録」に書く。
- 作品フォルダの名前は題材が分かる物にして、相手と重ねない。
- Gemini の声の回数（1 日 100 回）と月の秒数は 2 人で共通。

## 絶対に守ること

1. **有料の生成（声）は GitHub Actions だけ。** 1 push に 1 依頼。同じ request_id を 2 度使わない。HTTP 402 が出たらその日は止めて報告。
2. **公開リポジトリ。** 秘密・個人情報を入れない。
3. **事実は出典を確かめた物だけ。** 追試で揺らいだ研究は柱にしないか、隠さず言う。数字は 3 つまで。研究者名・専門用語は語りに出さず、画面に小さく。医療・投資・ギャンブルの助言、政治の主張、特定の人の中傷、見た目で人を下げる言い方はしない。
4. **冒頭 2 秒で結論か意外な事実を言い切る。30〜40 秒。最後は最初の絵に戻る。**
5. **映像・曲・効果音は全部コードと CC0 の録音で作る。** 動画生成 AI・画像生成・既存のキャラクター・実在の曲・ロゴは使わない。
6. **検査に合格しない物、出来に確信がない物は投稿しない。** 理由を報告する。
7. 公開済みの作品・過去の queue・台帳を書き換えない。
8. push の前に 3 つ：`git grep -n '^<<<<<<<'`、`python3 -c "import ast; ast.parse(open('scripts/gemini_38_flash_narration.py').read())"`、`python3 -m unittest discover -s tests -v`。

## 更新の決まり（この一式を育てる）

| いつ | どこに書く |
|---|---|
| 1 本公開した | [IMPROVE.md](IMPROVE.md) の「動画ごとの記録」に 1 行（型・仮説・聞き取り検査の点）、TOPICS.md、daily-vox.md |
| オーナーが数字をくれた | IMPROVE.md の数字の欄 → 「分かっていること」を直す → 型の選び方が変わるなら、この README |
| オーナーが好き嫌いを言った | 言葉どおり引用して、その型の README の「オーナーの言葉」。全部の型に効くならここか COMMON.md |
| 作っていて失敗・発見があった | その型だけなら型の README の「改善の記録」、共通なら IMPROVE.md |
| 良い場面・部品ができた | `core/kit-*.js`・`audio/kits/*.py` に足し、型の README の部品の表に 1 行。ひな形に入れる価値があれば `template/` も |
| 型を足す・休ませる | `formats/<新しい型>/`、上の一覧、ADOPTED.md |

書いたら `python3 formats/format.py check`（指示書が指すファイルがあるかを調べる。テストでも毎回動く）。**推測と、確かめた事実を分けて書く。測っていない数字を約束しない。**

## いまの状態（2026-12-27）

- **できている**：4 つの型の指示書・動くひな形・見本。ひな形は 4 つとも、声なしの仮の時刻で全場面の絵を目で見て、曲と効果音も合成した。書体も入っていないまっさらな複製で、準備 → ひな形 → 絵まで通し、文字のはみ出しが無いことを 4 つとも確かめた。P02-A は書き出しと最終検査（`qa`）まで合格（楽器の音源と Python の道具は、もともと入っている環境だった）。
- **確かめていない**：ほかの AI がこの一式だけで 1 本を完成させること。人の耳での確認（制作者の AI は聞けない）。4 つの型の視聴の数字（オーナーのスタジオにある）。
- **この一式に無い物**：12/14〜18 の「毎日の 3D ショート」の素材。YouTube へ直接送る別の作り方で、リポジトリには投稿の記録（`state/`）しか無い。
