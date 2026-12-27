# studio-kit — 同じ品質のショート動画を、別の AI が作り直すための一式（入口はここだけ）

> **2026-12-27〜 全体の入口は [formats/README.md](../../formats/README.md)。** 毎日の動画は 4 つの型（P01-A・P02-A・R03-A・P03-C）で作る。ここは、休みにしている E・C・D の型の詳しい使用書。

作成: 2026-12-18。オーナー依頼：「同じクオリティの動画をこれから作成していくために…一式のファイル…使用書…詳細に…他の AI でも、全く同じことができるように…一式のそこのパスを参照すれば全部が分かる…この3つの動画、特に 3D…でもどんな動画でも適用できるように汎用性は必要…アニメーション・サウンド・BGM・演出・サウンドエフェクト・音ハメ・話の構成・飽きさせない工夫」。

**読む順番はこの README → STORY.md → STORYBOARD.md → STYLE-E.md → SOUND.md → PIPELINE.md → QA.md。** 作る前に `examples/` の 1 本を読む。

## 1. これは何か

- チャンネル「退屈しない猿」の心理学の解説ショート。1080×1920、60 fps、40〜50 秒、ナレーション 8 行（1 行目はささやき）、毎日 JST 12:00・17:00 に各 1 本、予約公開。
- 絵・動き・曲・効果音は**すべてコードで作る**（画像生成なし）。HTML/SVG/canvas＋GSAP を 1 本の止めたタイムラインに積み、Playwright が 1/60 秒ずつ撮り、Python が曲と効果音を合成して声と混ぜる。
- 見た目は 3 型。**E ミニチュア3D**（多め。群衆・比較・数・選択・実験）、**C 紙のジオラマ**（恋・気持ちの物語）、**D マンガのコマ割り**（恥・失敗・あるある）。
- **この一式で再現が確認できているのは E だけ**（共通エンジン＋テンプレート＋自動チェッカー）。C と D には作品ごとの全編の見本がある（§6）。

## 2. 品質の基準（この 3 本が基準。公開済み）

| 作品 | 型 | 題 | 動画 ID | 全編の分解 |
|---|---|---|---|---|
| `promos/vox-loss` | E | 失う痛みは、得る喜びより大きいのか | 4mZkSBWIjxc | `examples/vox-loss.md` |
| `promos/vox-obey` | E | 人は、命令されたらどこまでやるのか | EnT4uERA7jg | `examples/vox-obey.md` |
| `promos/vox-mere` | C | 何度も見ると、なぜ好きになるのか | qysjaCkbNY8 | `examples/vox-mere.md` |

基準になる数字（公開済み 3 本を `check.py` で測った値）：1 秒に動きが入らない時間 0 秒（最長の静止 0）、効果音は 1 行あたり 20〜59 個、声の間に効果音が無い最長 0.9〜1.4 秒、効果音の 55〜61% が 1/16 の格子に乗る、−14.2〜−14.5 LUFS、ピーク −3.2〜−3.4 dBTP、最初と最後のコマの差 2/255 前後。

## 3. 一式の地図（全部この repo の中。パスはリポジトリの根から）

| 何 | どこ |
|---|---|
| この使用書 | `docs/studio-kit/`（README、STORY、STORYBOARD、STYLE-E、SOUND、PIPELINE、QA、examples/） |
| 共通の部品（エンジン本体） | `promos/studio/engine/studio.js`（1 本のタイムライン、`S.kw`・`S.q`・`S.sfx`・`S.cue`） |
| E の共通エンジン | `promos/studio/engine/e/`（`world.js`、`beats.js`、`iso3d.js`、`main.js`、`score.py`、**`API.md` = 完全な辞書**） |
| E のテンプレート | `promos/studio/templates/E/`（`film/config.js` に全設定、`film/s1.js`〜`s8.js` に注釈つきの例、`sound.py`、`DESIGN.md` の枠） |
| 道具 | `promos/studio/make.py`（new / borrow-voice / timing / provisional / sheet / render / check / qa）、`check.py`（自動検査）、`render.cjs`、`audio.py`、`align.py`、`contact.py`、`fetch_vendor.sh` |
| 道具の説明 | `promos/studio/README.md` |
| E の見本（全編） | `promos/vox-loss`、`promos/vox-obey`、`promos/kit-demo-e`（テンプレートだけから作った 1〜2 行目の見本） |
| E の再現の証明 | `promos/kit-regress-e`（共通エンジン＋vox-obey の場面ファイルそのまま。公開版と 24 コマで画素の差 0.0） |
| C の見本（全編） | `promos/vox-mere`（`film/world.js`、`util.js`、`s12/s345/s678.js`、`sound.py`、`DESIGN.md`） |
| 3 型の 6 秒の見本 | `promos/lab-iso`（E）、`promos/lab-paper`（C）、`promos/lab-manga`（D）。比較動画は `promos/studio/lab/`（`lab.py reel`） |
| **16 種の映像スタイル**（2026-12-24、選考中） | `promos/studio/styles/`（`README.md`・`SPEC.md`・`registry.js`・`previews/`）。8 秒の試作用で、下の手順とは別の道具 |
| 運用の約束 | `AGENTS.md`、`docs/runbooks/daily-vox.md`（毎日の手順、1.31 の型の選び方）、`docs/vox-handover/NEXT-PLAN.md`（話題の順と 2.5 章の 5 つの確認）、`docs/runbooks/saru-youtube.md`（投稿） |

## 4. 15 手順のクイックスタート（E の 1 本。コマンドは全部この順で動く）

```bash
cd <リポジトリの根>
git pull origin main
python3 -m pip install -q scipy numpy pillow
bash promos/studio/fetch_vendor.sh                                   # 1. GSAP とフォントを取る（vendor/ fonts/ は git 対象外）
python3 promos/studio/make.py new <slug> --style E                   # 2. 先に雛形（既に promos/<slug>/ があると断る。narration-request.json は作らない）
# 3. 話題を決め、出典を確認し、promos/<slug>/PLAN.md を書く（STORY.md §2〜§3）
# 4. promos/<slug>/narration-request.json と style.json を書く（STORY.md §5 の雛形。8 行、1 行目に HOOK_WHISPER_STYLE、duration_seconds = ceil(字数×0.175)+3）
python3 -c "import json;json.load(open('promos/<slug>/narration-request.json'))"   # 5. 形の確認
# 6. narration-request.json と PLAN.md と style.json だけを commit して main へ push → GitHub Actions が音声を作る（有料。1 push に 1 依頼。同じ request_id を再送しない）
# 7. Actions 完了を待ち、git pull → promos/<slug>/narration/narration.wav ができる
python3 promos/studio/make.py timing <slug>                          # 8. 実測の時刻 → film/timing.json と film/phrases.json
# 9. film/config.js（字幕の改行・色、島、出典）→ film/s1.js〜s8.js（行ごとの場面）→ sound.py（曲の型）。STYLE-E.md の順に書く
python3 promos/studio/make.py sheet <slug> 1,3,5,…                   # 10. 静止画を見る（build/contact.png）。各行の t0−0.3 / t0 / t0+0.3 と 1.5 秒ごと
python3 promos/studio/make.py check <slug>                           # 11. 自動検査。FAIL を全部直す（QA.md）
python3 promos/studio/make.py render <slug>                          # 12. 全コマ＋音＋書き出し（約 6〜20 分）
python3 promos/studio/make.py qa <slug>                              # 13. 合格まで直す
python3 scripts/make_vox_handover.py                                 # 14. WORKS に 1 項目足してから実行（PIPELINE.md §6）→ queue → push → publish（PIPELINE.md §7）
# 15. state/<id>.json の video_id を確かめて daily-vox.md の実績に書く
```

## 5. 絶対に守る 12 のルール（これだけは読む）

1. **有料の生成は GitHub Actions だけ。** `narration-request*.json` を main に push すると動く。1 push に 1 依頼。同じ request_id を二度送らない。HTTP 402（残高切れ）は課金されないので、残高が戻ってから同じ依頼をもう一度（手動なら `workflow_dispatch`）。
2. このリポジトリは**公開**。秘密・個人情報をコミットしない。
3. 台本の事実は**出典を確認できるものだけ**。研究者名・専門用語はナレーションに出さない（出典は画面に小さく）。数字は 1 本 3 つまで。医療・投資・ギャンブルの助言、政治的な主張、特定の人への中傷はしない。追試で揺らいだ研究は隠さず「でも別の研究では」と入れる。
4. 時刻を**秒で書かない**。`S.L[i].t0`、`S.kw(行, '言葉')`、`S.q(t, 分割)`（120 BPM の格子）だけ。ナレーションが変わっても場面が動く。
5. 乱数は `S.rng`/`W.rng`、CSS の transition/animation・タイマー・`repeat:-1` を使わない。画面は時刻の関数にする（どの時刻から撮っても同じ絵）。
6. 画面のすべての動きに**同じコマの効果音**（`S.sfx`）。格子に吸着させる。
7. 字幕はナレーションを**1 字残さず**出す（`FILM.captions`）。文字は安全域 x 60〜1000、y 220〜1520 の中。字幕は 54 px 以上。
8. 最初の絵が、最後の絵に戻る（ループ）。
9. 音量は −14 LUFS 前後、ピークは −1 dBTP 以下（AAC で約 2 dB 上がるので WAV の段階で −3 dBTP に抑える。`audio.py` がやる）。
10. `make.py check` と `qa` の **FAIL を残して投稿しない**。出来に確信がなければ投稿せず理由を報告。
11. 共有エンジン（`promos/studio/engine/*`）は**直さない**。作品ごとの追加は `film/props.js` と `film/config.js`。直す必要があれば報告して別の作業にする。
12. 既存の作品・過去の queue・台帳の上限を書き換えない。push 前に `git grep -n '^<<<<<<<'`、`python3 -c "import ast; ast.parse(open('scripts/gemini_38_flash_narration.py').read())"`、`python3 -m unittest discover -s tests -v`。

## 6. いま何ができて、何が未了か（2026-12-18、正直に）

- **できている（検査済み）**: E の共通エンジン・テンプレート・自動チェッカー。共通エンジン上で vox-obey の場面を変えずに動かすと、公開版と 24 コマで画素が一致（差 0.0）。テンプレートだけから作った見本 `kit-demo-e` は qa 合格。公開済み 3 本は `check.py` で FAIL なし（WARN のみ）。
- **公開済み**　vox-handsome・vox-conform・vox-bystander は完成。再生成・再投稿しない。次の企画は [欲望と笑い](examples/欲望と笑い.md) と NEXT-PLAN.md を参照。
- **途中（共通化）**: C の共通エンジン `promos/studio/engine/c/`（util.js、world.js、beats.js、main.js はあるが `score.py`・`API.md`・テンプレート・検証は無い）と `promos/kit-regress-c`。C の全編は `promos/vox-mere` を写して作る（`STYLE-C.md` は未作成。vox-mere の `DESIGN.md` が仕様）。
- **D の全編（2026-12-23）**　[法廷](../../promos/vox-mic-thief/DESIGN.md)で qa 合格。[STYLE-D.md](STYLE-D.md) に構成を記録。D 専用の共通化は未了。
- **聞いていない**: 曲と効果音は数値と波形でしか検査していない。耳での確認はオーナー。
- 公開済み 3 本の `check.py` WARN（実際の小さな問題）：vox-loss 25.0 秒で衝撃音が声より最大 8 dB 大きい 0.15 秒、vox-mere 19.5〜20.0 秒で曲が声より 4.2 dB しか低くない。直すなら `sound.py` の該当箇所の音量。
