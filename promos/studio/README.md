# studio — 動きと音から作る解説ショート（2026-12-16〜）

オーナー依頼（2026-12-16）：「次の動画は一旦今までの作り方を忘れて超ハイクオリティな解説動画を作ってみてください。アニメーションのぐるぐる動く分かりやすいのと伝わりやすいのと見てて飽きないで見てて面白い常に次が先が気になるような。音楽や音ハメ、サウンドエフェクト、アニメーション、テキストデザイン、コンポーネントデザイン全てにこだわって。」

机コラージュ（`promos/vox-shorts/`）とは別の道具。画像生成は使わず、絵はすべて HTML/SVG で描く。1 本目は `promos/vox-jam`、その設計書は `SPEC-vox-jam.md`（色・文字・動き・部品・絵コンテ・曲・効果音・ミックス・ループ・品質の基準）。

## しくみ

- **1 本のタイムライン**：`engine/studio.js` の `STUDIO.define({phrases, bpm, build(S)})`。場面は GSAP の止めたタイムライン 1 本に積む。書き出しは Playwright が `seek(t)` で 1/60 秒ずつ止めて撮る（`render.cjs`、4 並列）。時間で決まる動き（軌道、針、回転台）は `S.frame` で毎コマ計算するので、どのコマから撮っても同じ絵になる。
- **時刻**：`film/phrases.json`（行と句、`align.py` が作る）。場面は `S.kw(行, '言葉')` で言葉の出る時刻を得て、`S.q(t, 分割)` で 120 BPM の格子に吸着させる。ナレーションが変わっても場面は書き直さない。
- **音**：場面が `S.sfx(種類, t, {...})`、`S.cue(名前, t)`、`S.auto(名前, 値)` を出し、`render.cjs` が `build/events.json`・`build/music.json` に書き出す。`audio.py` がそれを読み、効果音 39 種（表は SPEC §11）と曲（区切りは S1〜S8、Dm→E♭→F、最後の A7 が最初の Dm に戻る）を合成し、声と合わせて -14 LUFS に。
- **部品**：`engine/kit.js`（`window.K`）— 背景とカメラ、軌道 `orbit`、カード `card`、問いの欄 `hud`（7 区切りの輪）、字幕 `captions`（行の区切りは SPEC §5 のとおり手で指定）、キャラ `kimi`、吹き出し `bubble`、出典 `source`、文字 `word`/`slam`/`pill`/`marker`。
- **ループ**：最後のコマが最初のコマに戻るように作る（背景の回転・漂いの周期は D を割り切る値）。

## 手順

```bash
python3 promos/studio/make.py setup                   # 一度だけ：GSAP 3.13 と Google Fonts（vendor/・fonts/ は git 対象外）
python3 promos/studio/make.py new <slug> --style E    # 新しい作品：templates/<E|C|D>/ を promos/<slug>/ に写す（__SLUG__ を置換。既存の slug は拒否）
python3 promos/studio/make.py provisional <slug>      # ナレーション前：文字数から仮の時刻（見本専用、qa が通さない。narration-request.json の文が要る）
python3 promos/studio/make.py borrow-voice <slug> --from vox-loss   # 試作・回帰テスト専用：公開済みの作品の声と時刻を写す（有料の生成なし。qa は通さない）
python3 promos/studio/make.py sheet <slug> 1.0,2.5,…  # 静止画 → build/contact.png を目で見る
python3 promos/studio/make.py check <slug>            # 自動検査 check.py → 表と build/check.json（FAIL は直す。下の「自動検査」）
# 有料：narration-request.json を 1 push に 1 つ main へ（AGENTS.md のルール）。結果は narration/ に自動でコミットされる
git pull
python3 promos/studio/make.py timing <slug>           # 実測の時刻（vox.py timing → align.py）
python3 promos/studio/make.py render <slug>           # 60 fps の全コマ → 音の合成 → out/<slug>.mp4
python3 promos/studio/make.py qa <slug>               # 1080×1920、60 fps、-15〜-13 LUFS、ピーク -1 dBFS 以下、95 MB 未満、仮の時刻でない、借りた声でない ＋ check.py（FAIL が 1 つでもあれば不合格）
python3 scripts/make_vox_handover.py                  # 見本・WORKS.md
```

- `new` と `borrow-voice` は `narration-request*.json`・`narration/recover.json` を決して作らない（push すると有料の生成が動く）。`borrow-voice` は `narration/narration.wav`・`film/timing.json`・`film/phrases.json`・`style.json`・`build/vo_tight.wav` を写し、`narration/BORROWED.json` に借り元を書く。自分の声がある作品には `--force` なしでは上書きしない。
- 書き出しの道具 `render.cjs` の環境変数：`PORT`（既定 8792。並行して動かすときは人ごとに変える）、`FPS`、`SHEET_DIR`、`BUILD_DIR`（出力先を `promos/<slug>/build` 以外に）、`SCALE`（撮る倍率。0.25 で 270×480）。モードは `sheet`・`frames`・`export`・`scan`（文字の配置の調査、check.py が使う）。

投稿は机版と同じく `enqueue_video.py`（`docs/runbooks/saru-youtube.md`）。

### 自動検査 `check.py`（2026-12-18〜）

`python3 promos/studio/make.py check <slug>`（＝`python3 promos/studio/check.py <slug>`）。表（PASS／WARN／FAIL、時刻、何を→どう直すか）を出し、`build/check.json` に全部を書く。FAIL は投稿前に必ず直す（`qa` が止める）。WARN は見て、意図でなければ直す。オプション：`--out DIR`（公開済みの作品を調べるときに作品のフォルダへ書かない）、`--only text,motion,loop,sync,audio,story`、`--fresh`（調査・試し撮り・音の分解をやり直す）。`check.py --selftest` は作品なしで自分を試す。

| 検査 | 何を見るか | 基準 |
|---|---|---|
| story | 台本 | 8 行（FAIL）、「答えは」の行（FAIL）、1 行目 40 字以内・数字 3 つまで・`hook_whisper`・35〜58 秒（WARN） |
| text | 0.25 秒ごとに画面の DOM／SVG の文字の箱 | 文字どうしの重なり、安全域 x 60〜1000・y 220〜1520 の外、箱で切れる・はみ出す、システムの字体への置き換え（FAIL）、字幕と台本の違い（FAIL）、不透明な物が字幕を隠す（FAIL）。1 回の調査だけの小さなはみ出し（登場の弾み）は数えない |
| motion | コマの変化（`build/frames`、無いか古ければ 20 fps・270×480 の試し撮り） | 0.1 秒で画面の 0.4 % 未満しか変わらない状態が 0.5 秒超で WARN、1.0 秒超で FAIL |
| loop | 最初と最後のコマ | 平均の差 6／255 超で WARN |
| sync | `events.json`・`music.json` | 効果音が 1/16 の格子に乗る割合 45 % 未満、1 行 12 個未満、声の間に効果音なし 2 秒超（3.5 秒超は FAIL）、曲の合図のない行、鳴らし方のない効果音の名前（FAIL） |
| audio | `mix.wav`（＋`out/<slug>.mp4`）と、`audio.py` をその場で動かして分けた声・曲・効果音 | -15〜-13 LUFS、ピーク -1 dBTP 以下、音割れ、-50 dBFS 以下の無音 1 秒以上（FAIL）、声の出ている所で曲が声より 6 dB 未満（3 dB 未満は FAIL）、効果音が声より 3 dB 超 0.15 秒以上（WARN） |

作品側の約束（共有エンジンは守っている）：

- 字幕の 1 枚ごとの外側の要素に `data-cap="<行、0 から>"`。これで字幕と台本を 1 字ずつ比べる（無いと推定で、抜けた言葉だけを見る）。まとめて 1 つの文字として扱いたい要素には `data-text`。
- 意図した静止は `S.cue('freeze_ok', t0, {dur})`、意図した無音は `S.cue('silence_ok', t0, {dur})`。曲の `score.py`／`sound.py` は知らない合図の名前を無視すること。
- 文字はすべて読み込んだ Web フォントで描く（記号・絵文字・まれな漢字は置き換えに注意）。canvas に描いた文字は調べられない。
- 出典などの小さな文字（指定の文字の大きさ 32 px 以下）は安全域の外でも WARN だけ。

基準の合わせ方（2026-12-18、公開済みの 3 本を `--out` で、作品のフォルダに書かずに検査）：

| 作品 | 結果 | 主な数値 | WARN の中身 |
|---|---|---|---|
| vox-loss（E） | WARN | 一番長い静止 0 秒、ループ差 1.9、格子 61 %、1 行 21〜43 個、声の間の最長 0.9 秒、-14.2 LUFS／-3.2 dB、声−曲 最小 8.4・中央 19.6 dB | 25.0 秒の打撃音が声より 8 dB 大きい 0.15 秒／字幕の印なし |
| vox-obey（E） | WARN | 静止 0 秒、ループ差 2.0（試し撮り）、格子 55 %、1 行 20〜35 個、最長 1.4 秒、-14.4 LUFS／-3.4 dB、声−曲 最小 6.9・中央 17.0 dB | `build/frames` が場面のコードより古い（12/17 13:04 に s5678.js を変更）／字幕の印なし |
| vox-mere（C） | WARN | 静止 0 秒、ループ差 3.4、格子 55 %、1 行 25〜59 個、最長 1.0 秒、-14.5 LUFS／-3.2 dB、声−曲 最小 4.2・中央 14.0 dB | 19.5 秒で曲が声の 4.2 dB 下／字幕の印なし |

わざと壊した試験用の作品（字幕の言葉違い、重なり、安全域の外、切れる文字、はみ出すピル、字幕を隠す板、置き換わる字体「𠮷♨」、2 秒の静止と `freeze_ok` の除外、ループの継ぎ目、効果音の不足・格子外・名前違い、曲の合図の抜け、声を埋める曲、最後の無音、借りた声）では、すべてが該当の時刻で FAIL／WARN になった。試験用の作品は検査のあと消した。

## 実装した／検査した／未了（2026-12-16）

- 実装した：エンジン、書き出し、句の時刻合わせ、効果音と曲の合成、`make.py`、vox-jam の全 8 行の場面とループ。
- 検査した：仮の時刻で全編を 60 fps で書き出し、コマを目視。最初と最後のコマの差は平均 2.9／255（輪郭の 1 画素未満のずれだけ）。音の帯域と音量を数値で確認（mp4 で -14.7 LUFS、ピーク -2.3 dBFS。AAC で山が約 2 dB 上がるので、WAV の段階で -3 dBTP に抑える）。
- 検査した（本番）：実測の時刻（47.5 秒）で書き出し、`qa` 合格。
- 未了：耳での確認（Claude は音を聞けない）。
- 書き出しの時間：3,088 コマ（51.5 秒）でコマ撮り 186 秒、音の合成と書き出しを含めて約 6 分（このコンテナ、4 並列）。

## 方向性テスト（lab、2026-12-16〜17）

オーナー「他のパターンも見てみたいかな。一旦5秒の動画何パターンか作ってみて、で比較しようかな」。同じナレーション（vox-jam の 1 行目、冒頭ささやき、有料の生成なし）で 6 秒のクリップを方向性ごとに作り、並べて比べる。道具は `lab.py`（使い方は docstring：`hook`・`new`・`sheet`・`render`・`remix`・`qa`・`reel`）。パターンごとに `promos/lab-<名前>/`（`film/`＋曲と効果音の `sound.py`）。

| | パターン | 中身 | 構成 |
|---|---|---|---|
| A | 軌道（今の型） | vox-jam の最初の 5.3 秒（紺のフラットな世界、回るカード、問いの欄） | 謎の問いを置いて手がかりで埋める |
| B | スワイプPOV `lab-swipe` | 画面そのものがアプリ（架空）。指でスワイプ、増える数、モザイク化、グリッチで停止、アプリからのお知らせ | 一人称の共感 → あふれる → システムが責任を返す |
| C | 紙のジオラマ `lab-paper` | 切り絵の舞台、紙の人形、飛び出すカードのモビール、紙の手が止める、立ち上がる紙の文字 | 絵本のような三人称の小さな物語 |
| D | マンガのコマ割り `lab-manga` | 白黒＋赤、トーン、コマが拍で叩きつけ、描き文字、白いコマで無音、枠を破るツッコミ | フリ → エスカレート → 急停止 → オチの反転 |
| E | ミニチュア3D `lab-iso` | 自作の 3D（遠近・陰影・ティルトシフト）の浮島、湧く群衆、灰色で停止、積み木の文字 | 俯瞰（群衆）→ 一人の大写し |

- 実装した：`lab.py`、共有の声 `lab/hook-jam/`（1 行目だけ。2 行目の頭が入っていたのを 2026-12-17 に修正）、パターン B〜E（B・C は作業中に使用上限で止まったが、止まる前の版が QA 合格。C は止まる直前の修正を書き出し直した）、比較用のつなぎ `lab/out/compare.mp4`（git 対象外）。
- 検査した：4 本とも `lab.py qa` 合格（1080×1920、60 fps、-14.3〜-14.7 LUFS、ピーク -1.2〜-3.4 dBFS）、コマの目視。
- 未了：オーナーが見て方向を選ぶこと。耳での確認。C の DESIGN.md（作り手が止まったため無い）。
