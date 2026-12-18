# STYLE-E.md — E ミニチュア3D の 1 本を共通エンジンで作る

完全な辞書は **`promos/studio/engine/e/API.md`**（W の全関数、config の全キー、効果音の表）。ここは「どの順に何を書くか」。手本：`promos/vox-loss`、`promos/vox-obey`（公開済み。各自のコピーで動く）、`promos/vox-handsome`（共通エンジン上の最初の公開作品、テンプレートから）、`promos/kit-demo-e`（テンプレートの 1〜2 行目の見本）。再現の証明：`promos/kit-regress-e`。

## 1. 見た目の決まり

- 世界：空に浮かぶ島のリング（plaza → class → market → stage → scale → tiny。中心 (0,0,−30)、半径 30）。行ごとに 1 つの島を割り当て、カメラは 1 方向に巡る（ぐるぐる）。
- 絵：自作の 3D（遠近・ベタ塗り＋1 方向の光・接地影・上下のティルトシフトのぼかし・粒状感）。ピン人形（丸い胴＋頭、腕）。主人公は珊瑚色（#FF5A5F）で頭に芽。パステルの空（#5DBEFF → #B4E6FF → #FFD9EE）。
- 文字：字幕は Zen Maru Gothic 900・紺（#23234A）・白い角丸カード・キーワードは珊瑚（#FF4F5E）、1 文字ずつ落ちる。3D の語は Dela Gothic One、積み木の文字は M PLUS Rounded 1c 900。
- カメラは**止めない**。行頭に whip、行の間は 5〜9°/秒で回る（ささやきの行は 3〜4°/秒）。

## 2. 作る順番（この順に。各段で `make.py sheet` を見る）

1. `make.py new <slug> --style E`。`film/config.js` を開く（全キーに説明が付いている）。
2. **`config.js`**（最初に全部）：`title`、`islands`/`lineIslands`（8 行ぶん。既定のリングのままでよい）、`hero`、`cam0`（最初と最後の構図。既定は主人公の近景）、**`captions`（8 行すべて）**、`sources`、`glyphs`、`music`。
   - `captions[i]` は行 i の「ページ」の並び。ページ = 行の並び。1 行 = `{ t: 表示する字, src: 台本のその部分, size: 60〜132, hi: [珊瑚色にする語] }`。
   - 台本の全文字がどこかのページの `src` に入ること（`check.py` の text が 1 字ずつ照合して FAIL にする）。数字は `t: '3人に2人', src: '三人に二人'` のように表示は洋数字・照合は漢数字。
   - 1 ページ＝1〜2 秒で読める量（1 行 14 字以内、2 行まで）。語の強調は 90〜132 px（1 行に 1 語）。
3. **`sound.py`**：`PLAN = {"preset": "bright"|"tension", "transpose": 0, "answer_line": 7}`（SOUND.md）。明るい話は bright、不穏・重い話は tension。
4. **`DESIGN.md`**：8 行の役目表とビートシートを埋める（STORYBOARD.md §2、§7）。書いてから場面に入る。
5. **`s1.js` 〜 `s8.js`**：行ごとに 1 ファイル（`window.SCENES.push({name, lines:[n], build(S, W){…}})`）。各ファイルの末尾の `RECIPES` に R1〜R14（コピーして語と位置だけ変える）：
   - 各レシピ（`templates/E/film/s1.js〜s8.js` の末尾、行の役目に合う物が入っている）：R1 島へ whip（音つき）／R2 群衆が拍で出る／R3 数字の塔・コインの山／R4 大きな 3D の語・数字 1 つ／R5 3D 文字が 1/8 拍ごとにせり上がる／R6 吹き出し・タグ・stamp／R7 凍結・彩度を落とす（ひっくり返し）／R8 天秤の傾き／R9 ゴースト／R10 主人公の動作（持つ・跳ぶ・指す）／R6b 主人公の頭上の反応（!・？・…）／R11 カメラ（回転・punch・揺れ・寄り）／R12 最初の構図へ戻るループ／R13 時間の経過（昼夜）／R14 答えの瞬間（語＋文字＋紙吹雪を 1 つのヒットに）。引数の正確な名前は `API.md` §12。
   - 新しい道具が要るときは `film/props.js` に `WORLD.extend(fn)` で足す（公開済み vox-obey の `film/world.js` 差分が手本：コンソール・壁・メガホン・旗・カレンダー・歯車）。**共有エンジンは書き換えない。**
6. 静止画：各行の A−0.3、A、A+0.3 と 1.5 秒ごと、最初と最後（D−0.02）。字がはみ出していないか、島の物が隣の島に透けていないか、人が小さすぎないか（目安：顔が画面の幅の 1/12 以上）。
7. `make.py check` → `render` → `qa`。

## 3. 場面を書くときの型（コピーして使う）

```js
window.SCENES = window.SCENES || [];
window.SCENES.push({ name: 's3', lines: [3], build(S, W) {
  const w = W.win(3), { A, Z, i } = w, q = S.q, L = S.L;
  const isl = W.ISL[w.isl];
  W.beats.whip(A, w.isl, { dyaw: 18, pitch: 30, until: Z - 0.05 });             // カメラ＋whoosh。窓の中だけ
  const crowd = W.beats.crowd({ isl: w.isl, n: 9, cols: 3, t0: q(W.kwOr(i, '一度', A + 0.8), 4), step: S.B / 4 });   // 1/16 拍ごとに出る
  const tT = q(W.kwOr(i, '三人', A + 3), 4);
  W.beats.word3d({ text: '3人に2人', at: W.loc(isl, 0, -0.5, 1.2), a: tT, b: Z + 0.4, isl: w.isl });            // 一番大きい瞬間
  S.cue('hit', tT);                                                              // 曲の合図（任意）
} });
```

## 4. よくある失敗と直し方

| 症状 | 原因 | 直し方 |
|---|---|---|
| render が止まる／console error | 場面の例外（`W.dropScene` で場面ごと落ちる） | `[scene sN] build failed` の行を読み、その行を直す。警告も失敗扱い |
| 文字が四角（豆腐）になる | canvas に描く漢字の先読み漏れ | `window.GLYPHS = (window.GLYPHS || []).concat(['漢字'])` を場面の先頭に |
| 字幕がカードからはみ出す | 1 行が長い | ページを分ける（1 行 14 字以内）。`size` を下げる（最小 60） |
| 別の島の物が透けて見える | 島の外に物を置いた | `W.loc(isl, u, v, h)` の u, v を島の半径内に。物の `isl` を指定 |
| 人が小さくて何か分からない | カメラが遠い | `W.beats.whip(…, {zoom: 0.8})` で寄る。群衆は 12 体以内 |
| 最後と最初が合わない | home を忘れた／最後に物が残る | `W.beats.home()`、最後の物は D−0.8 までに消す |
| 効果音が声に勝つ | 同時に 3 つ以上／gain が大きい | `S.sfx(…, {gain: 0.5})`、ヒットを声の切れ目へ |
| 乱数で毎回違う | `Math.random` | `S.rng(seed)` / `W.rng` |
| カメラが跳ぶ | 窓の外でキー | キーは `[A, Z]` の中だけ。最初のキーは A |
