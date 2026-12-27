# styles — 13 種の映像スタイルを切り替える基盤（2026-12-24〜）

> **毎日の動画を作るときの入口は [formats/README.md](../../../formats/README.md)**（型ごとの指示書・ひな形・改善の記録）。ここは道具のしくみの説明。

> **2026-12-25 の直し（オーナー依頼）**：R01・R07・A15 を削除。残り 13 種に「声・演技・曲・効果音」の 3 パターン（A/B/C）を付けて比べる。音は作り直し（下の「声と音の 3 パターン」）。

オーナー依頼（2026-12-24）：「比較して選びたいと思います。それぞれ8秒の動画を作って。」「きちんと今後効率よく再現できるようにgithub上に整理しておいておいてね」

- **仕様**：`SPEC.md`（オーナーの原文。各スタイルの狙い・配色・合格条件・禁止事項）
- **設定**：`registry.js`（13 スタイルの色・書体・質感・カメラ・動き・場面の型・つなぎ・字幕・禁止）
- **見本**：`previews/<film>.mp4`（540p）と `.jpg`（6 コマ）。`compare.html` は前の版の 1 本ずつの見比べ（`previews/` を読む）。原寸の動画は `render` で作り直せる（git には入れない）
- 投稿・予約・有料の生成には一切触れない。ここは試作と比較のための場所。毎日の投稿の手順は `docs/runbooks/daily-vox.md`。

## 最短の手順

```bash
python3 promos/studio/make.py setup                                  # 初回だけ：書体（../fonts は git 対象外）
python3 promos/studio/styles/styles.py list                          # スタイルと作品の一覧
python3 promos/studio/styles/styles.py new P02 regret                # ひな形 films/P02-regret.js（色と書体は登録簿から入る）
python3 promos/studio/styles/styles.py sheet P02-regret 0,1,2,3,4,5,6,7.9   # 静止画を並べて目で見る（約 5 秒）
python3 promos/studio/styles/styles.py render P02-regret             # 60 fps で書き出し → 音 → 検査（約 70 秒）
python3 promos/studio/styles/styles.py preview P02-regret            # 見本を previews/ に
python3 promos/studio/styles/styles.py reel                           # 前の版（声なし）を 1 本に。3 パターン版は variants.py reel
python3 -m unittest tests.test_studio_styles
```

`sound.py` に音の関数を 1 つ書き、`SCORE` に登録するまで `render` は通らない。

## しくみ

| 物 | 役目 |
|---|---|
| `core/core.js` | 時刻の道具 `seg(t, 始, 終, 緩急)`、乱数（種を固定）、文字 `text`／`chars`（一字ずつ）／`vert`（縦書き）、紙 `paper`、破れた紙片 `slip`、起動 |
| `core/post.js` | 仕上げの質感（WebGL）：粒子・周辺減光・走査線・樽形・色ズレ・滲み・映写の揺れ。量は `registry.js` の `post` |
| `core/figure.js` | 独自の人物。横向き `FIG.figure`（8 種の服と髪、歩き・電話・指差し）と、正面のピクト `FIG.pic` |
| `core/cutout.js` | 写真風の切り抜き（網点＋白い縁＋影）。P02・R09 |
| `core/ink.js` | 書き順のある線画とペン先、手書きの文字。A05・R06・R04 |
| `films/<STYLE>-<題材>.js` | 1 本の作品。`draw(g, t)` が時刻 t の絵をすべて描く |
| `sound.py` | 音（numpy の合成だけ） |
| `render.cjs`・`styles.py` | 書き出し・検査・見本 |

**絵は時刻 t だけで決まる。**`Math.random`、実時間、CSS アニメは使わない（テストが止める）。どのコマから書き出しても同じ絵になる。

## 声と音の 3 パターン（2026-12-25〜）

オーナー：「残りの型それぞれにナレーションを付ける。トンマナに合わせた声・演技・効果音を、型ごとに3パターンずつ並べて比べられるように」「最初のラジオの型以外は音のクオリティが低いので、BGM・効果音・音ハメをもっと高品質に」。

| 物 | 役目 |
|---|---|
| `narr/films.py` | 型ごとの語りと、映像の出来事の時刻（元の 8 秒の中の秒） |
| `narr/cast.py` | 13 種 × A/B/C の声・演技の指示・拍の速さ・曲と効果音の狙い |
| `timing.py`・`conform.py` | 声を語りごとに切り分け、拍と映像に合わせる。場面の変わり目は必ず拍の頭。映像の方を伸び縮みさせる |
| `audio/engine.py` | 音の土台：生楽器の音源（MuseScore General HQ、MIT）、CC0 の実録音、響き、声の下で伴奏を自動で下げる、仕上げ |
| `audio/foley.py`・`audio/foley/` | CC0 の実録音を探して取り込む道具と、取り込んだ音（出典は `CREDITS.json`） |
| `audio/ears.py` | 耳の代わりの公開モデル（音が言葉どおりに聞こえるか、出来の目安） |
| `audio/scores/<film>.py` | 作曲と効果音。**書く前に `audio/GUIDE.md` を読む** |
| `variants.py` | `prep`（時刻）→ `mix`（音）→ `video`（映像と合体）。`ev` で出来事の一覧 |
| `page.py` | 見比べページを作る（音の説明は最後の聞き比べの結果から） |
| `audio/review_req.py` | 前の版と名前を伏せて並べ、Gemini に聞かせる依頼を作る |
| `voice/takes.py`・`voice/cuts.py`・`voice/check_split.py` | 本番の声の依頼、読み間違いの検査、語りの境目、切り分けの検査 |
| `voice/`＋`scripts/gemini_voice_lab.py` | 使える声の一覧（`voice/catalog/voices.json`：日本語専用 115 人＋定番 30 人）、オーディション、本番の声。GitHub Actions だけで動く（`voice/req-*.json` を 1 つずつ push） |

```bash
apt-get install -y fluidsynth musescore-general-soundfont-lossless; pip install pyfluidsynth pedalboard pyloudnorm soundfile onnxruntime tokenizers   # 音の道具（初回だけ）
python3 variants.py prep P02-queue && python3 variants.py mix P02-queue && python3 variants.py video P02-queue
```

**声の手順**（`voice/`、`narr/`）

1. 一覧 `voice/catalog/voices.json`。聞いた結果は `critique.json`（Gemini に実際に聞かせた講評）と `features.json`（高さ・抑揚・明るさの計測）
2. 配役は `narr/cast.py`（声・型の演技）、一文ごとの演技は `narr/act.py`
3. `python3 voice/takes.py req <request_id> [film-V …] > voice/req-….json` → push（1 回の push に依頼 1 つ）→ `voice/<request_id>/` に届く。録り直しは別の request_id で作り、選んだ物を `voice/takes/` へ写す
4. `python3 voice/takes.py check`：文字に起こして台本と比べる（読み間違い）→ `python3 voice/cuts.py`：語りの境目を決める（録り直したら必ず）→ prep の後に `python3 voice/check_split.py`
5. `variants.py base all`（絵の原板。1 回だけ）→ `prep` → `mix` → `video`、全部つなぐのは `variants.py reel`

**Gemini の声は 1 日 100 回まで**（Tier 1、日本時間 17:00 ごろに戻る。断られた分は課金なし・同じ依頼で続きから）。毎日の投稿のナレーションと共用なので、大量に作る日は先に投稿の分を通す。

声は `voice/takes/<film>-<A|B|C>.flac` に置くと `prep` が使う。無い間は文字数から見積もった仮の時刻で動く。

## 本編の作り方（2026-12-26〜。毎日の動画はこれで作る）

使う型は [ADOPTED.md](ADOPTED.md) の 8 つ。1 本＝`works/<slug>/` の 4 ファイル。見本は `works/average`（P01-A）と `works/gorilla`（P03-C）。

| ファイル | 中身 |
|---|---|
| `PLAN.md` | 視聴者の本音、答え（1 文）、理由、出典と限界、構成。**台本の前に書く** |
| `work.py` | `STYLE`・`FILM`・`VAR`（型）、`TITLE`、`LINES`（id, 文, 一文ごとの演技, 新しい場面か）、`events(T)`＝絵と音が共有する出来事の時刻（`T.kw('b','九割')`＝その語を言う瞬間、`T.q()`＝半拍に寄せる） |
| `film.js` | 絵。`S.t.a`（行の始まり）、`S.ev.<出来事>`、`S.cut[i]`（場面の頭）、`S.kw()` だけで動かす。**秒を直に書かない** |
| `score.py` | `main(m)`。型の音の部品を使う：`audio/kits/p01a.py`（小唄の楽団 `Radio`）、`p03c.py`（事件報道 `Night`）、`p02a.py`（クール・ジャズ `Desk`）、`r10b.py`（ハープと鉛筆 `Quiet`）、`r03a.py`（ピアノの歌と弦 `Poem`）、`r04a.py`（クラリネットとチューバ `Band`）、`r04c.py`（カリンバと木の音 `Tale`）、`a05a.py`（ギターとウクレレ `Porch`） |

型の絵の部品：`core/kit-p01.js`（**図解は原稿用紙の上の `sheet`・`folk` 人・`level` 基準の線・`seats` ます・`up` 矢印で描く**。同調盤・計器・受信機・マイクは飾りだけ。めくり）、`core/kit-p03.js`（監視画面・廊下・夜道・ゴリラ・字幕）、`core/kit-p02.js`（台紙・切り抜きの人・服・値札・硬貨・見出しの紙片・紙めくり、`PAPER`）、`core/kit-r10.js`（点の並び・割れて合わさる拍手の点・鉛筆の線・語りの字、`DOTS`）、`core/kit-r03.js`（灯りの球・輪郭の自分・機械・とげ、`LAMPS`）、`core/kit-r04.js`（豆の人・ふきだし・旗・小判、`DOODLE`）、`core/kit-a05.js`（白い板・ペン・ます・印、`BOARD`）。ほかの型は、最初の 1 本を作るときに `films/<型>-queue.js` と `audio/scores/<型>-queue.py` から同じように切り出す。

```bash
cd promos/studio/styles
python3 work.py req <request_id> <slug> [<slug>] > voice/req-….json   # 声の依頼。push すると GitHub が作る（1 回の push に 1 つ。2 本分を 1 つの依頼にまとめてよい）
python3 work.py est <slug>        # 声を待つ間の仮の時刻
python3 work.py sheet <slug> 0,1.5,3,…   # 静止画を並べて全場面を見る
python3 work.py mix <slug>; python3 audio/profile.py build/w-<slug>/mix.wav build/w-<slug>/spec.json   # 音と、曲の穴の確認
python3 work.py prep <slug>       # 声が届いたら：切り分け、拍合わせ、読み間違いの検査（絵と音の時刻が入れ替わる）
python3 work.py mix <slug> && python3 work.py render <slug> && python3 work.py qa <slug>
python3 work.py mux <slug>        # 音だけ作り直したとき、書き出し済みの絵に差し替える
```

完成した音は 1 回、`python3 audio/check_req.py <request_id> <slug>… > voice/req-….json` を push して Gemini に聞かせる（1 本 1 円未満。読み間違い・音切れ・埋もれた語り）。読みが違ったら `work.py` の `SAY = {行: "かな書きの文"}` で読みを指定して録り直す（例：四十九日 →「しじゅうくにち」と読まれた）。語尾の息の音は `mix` が消す。

声が届いてから必ず見る所：答えの文字が 0.7 秒以上出ているか（足りなければ `work.py` に `PAUSE = {行: 秒}`）。語りは曲と効果音より 12 dB 上（`mix` の `voice_over_bed`）。公開用は `queue/<id>/video.mp4` へ、映像を 11 Mbps 以下に落として置く（元のままだと 80 MB を超え、GitHub の 100 MB に近い）。

良くするための決まり：冒頭の 0 コマ目に見出しと主役をそろえる。1 場面 1 つの見せ場。数字は「量」で見せる（人が動く、針が振り切れる）。最後の絵を最初の絵へつなぐ。見た人が試したくなる仕掛けを 1 つ入れる（`gorilla` は答えの場面の隅を本当にゴリラが歩く）。

## 作品の一覧（題材は P04 以外すべて「行列」。比べやすくするため）

| film | 冒頭の一言 | 動きで分かること |
|---|---|---|
| `P01-queue` | 人間は、列を見ると並ぶ。 | 雑音の波が同調で澄み、地面の線になって人が並ぶ。計器「列の長さ」は振り切れ「味」は動かない |
| `P02-queue` | 同じ味なのに、列のある店へ | 空いた店に入りかけた人が列へ飛び移る。列が輪になって育つ。二つの蓋の中身は同じ |
| `P03-queue` | 味を、まだ知らない。 | 早送りで列が町を埋め、巻き戻すと、先頭の一人は準備中の店の前に立っていただけ |
| `P04-honne` | 全然、気にしてないよ。 | 翻訳機のガラスが通った所だけ、言葉と表情が入れ替わる |
| `R02-queue` | あなたなら、どっちに入る？ | 考える間 → 前の人だけ見える 12 人 → 口コミも見える同じ 12 人（仮想モデル） |
| `R03-queue` | みんなと同じは、あたたかい。 | 灯りに入ると輪郭が溶け、離れると戻るが寒い |
| `R04-queue` | おれは、流されない。 | 次のコマでもう並んでいる。「さあ」が前へ伝わり、先頭はカラーコーン |
| `R05-queue` | ３人の列は消える。５人の列は伸びる。 | 反応曲線の階段をたどると、分かれ目の左右で行き先が変わる（仮想モデル） |
| `R06-queue` | 列がある。 | 描き足した三つの絵が、引くと輪になっている |
| `R08-queue` | 行列には、引力がある。 | 人が増えるほど星が重くなり、通りすがりの進路が曲がる（たとえ） |
| `R09-queue` | メニューも、値段も、同じ。 | 印が同じ行を走り、違いの「列」を囲んだ丸が、そのまま図の一つ目の丸になる |
| `R10-queue` | ひとつ、動く。 | 48 個の点が、近い順にならい、流れ、片寄る。一点だけ止まる |
| `A05-queue` | 列があるだけで、おいしそう。 | 人を消しゴムで消すと、同じ店なのに不安になる |

事実の扱い：用語「社会的証明」は R. Cialdini『影響力の武器』（1984）。人数などの数は実測ではなく、画面に「仮想例」「模式図」などと書く。

## 良くするための決まり（作って分かったこと）

1. **0 コマ目に絵と見出しをそろえる。**登場の動きは負の時刻から始める（`seg(t, -.3, .1)`）。
2. **同じ物を最後まで追わせる。**写真の人 → ピクト → 輪、波 → 地面、囲みの丸 → 図の丸。場面を差し替えるより、形を引き継ぐ。
3. **見出しと字幕を同じ文にしない。**見出しは結論、字幕は語り。
4. **文字の範囲は x 60〜1000・y 110〜1660。**`qa` が、0.3 秒以上止まっている文字のはみ出しと重なりを調べる。通過中の文字と、`k` の無い文字は数えない。
5. **仮想モデルは結果を見てから見出しを書く。**R02 は最初、見出しと逆の結果になった。
6. 切り抜きは 8〜12 コマ／秒、紙とカメラは 60 コマ／秒で動かすと、紙らしさと滑らかさが両立する。

## 実装した／検査した／未了（2026-12-25）

- **実装した**：3 種の削除。声 145 件の一覧と、100 声のオーディション・講評。13 種 × 3 パターンの配役・一文ごとの演技・本番の声（39 本すべて別の声）。生楽器と実録音による曲と効果音。拍と声に合わせた映像。R10 の鉛筆の「スーッ」（46 種の候補から選択）。見比べページ、つないだ動画。
- **検査した**：声は文字起こしで台本と照合（39 本、読み間違いは見つからず）、切り分けも語りごとに照合。音は、前の版と名前を伏せて Gemini に 3 回聞かせた（`audio/review-1〜3.txt`）。3 回目は 13 種すべてで 3 パターンとも前の版より上。「テレビで流せる仕上がり」の平均は 前の版 2.3、A 6.9、B 6.2、C 6.2。
- **見られる場所**：13 種 × 3 パターンをつないだ動画（7 分 36 秒、番号札つき）を YouTube に非公開で投稿（`state/2026-12-25-style-reel-voices.json`）。見比べページはオーナー本人だけが開ける。
- **弱い所**：効果音の点は 4.5〜4.8 で、曲（6.7〜7.5）より低い。3 回目で 5 点以下は P01-B、P03-C、R02-B、R05-C、R06-A、R06-C、R08-B、R09-A、R09-B。同じ音でも回によって 1〜4 点動くので（例：楽譜を変えていない R06-C が 8 → 4）、1 回の点だけで良し悪しを決めない。
- **未了**：人の耳での確認（Claude は聞けない）、オーナーの選択、残り 45 声のオーディション（回数の上限で未録音）、選んだ型での本編。

## 前の版（2026-12-24、声なし 8 秒・16 種）

- 16 本をつないだ比較用の動画（128 秒）は YouTube に非公開で送った（`state/2026-12-24-style-reel.json`）。`sound.py`・`styles.py` は前の版の道具。
- 次の改善の見立ては `REVIEW.md`。参考画像 `assets/` は届いていない。
