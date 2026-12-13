# 机コラージュ型 解説ショート — 仕様書と全コード（自動生成）

このファイルは `python3 scripts/make_vox_bundle.py` が生成する。手で編集しない。正本は各ファイル。

# 机コラージュ型 解説ショート 仕様書（Vox スタイル・desk 版）

この仕様書どおりに作れば、どのテーマでも、`promos/vox-greenland/film2`（2026-12-03 オーナー承認）と同じ品質と同じ見え方の解説ショートを再現できる。
数値はすべて実装の値である。変えるときは理由を書く。できないことは、できたふりをせず報告する。

- **引き継ぎの入口**：`docs/vox-handover/README.md`（作品一覧・いまの状態・ルール・次の作業。見本の動画付き）
- **お手本の実装**：`promos/vox-greenland/film2/scenes.js`（共通部品だけで組んだ完成品）
- **雛形**：`promos/vox-shorts/template/`（`make.py new` が複製する）
- **全コード入りの1ファイル**：`docs/VOX_DESK_BUNDLE.md`（`python3 scripts/make_vox_bundle.py` で再生成）
- **位置づけ**：`sns-automation-talk` で作る解説ショートの制作仕様。投稿は `queue/<id>/video.mp4` ＋ `meta.json` を置いて **非公開** でアップロードし（`docs/runbooks/saru-youtube.md`）、公開するかは `meta.json` の `privacy`（毎日の 3 本は承認済みで public、他は既定の非公開）。効果音はこの型ではオーナー指示による仕様。

---

## 1. 完成像

| 項目 | 値 |
|---|---|
| 画面 | 1080×1920、30 fps、H.264（yuv420p, CRF 23, 最大 10 Mb/s）+ AAC 192 kb/s 48 kHz |
| 長さ | 45〜55 秒（台本 9 行・約 230〜290 字。行間を詰めた後の実測） |
| 音 | -14 LUFS（許容 -15〜-13）、ピーク -1.0 dBFS 以下（実績 -1.3〜-1.5） |
| 構成 | 1 枚の大きな「研究机」（既定 4×2 画面）に資料を手で貼っていき、カメラが資料から資料へ移動、最後に引いて机全体を見せる |
| 素材 | Gemini で生成した写真・物の切り抜き 4〜6 点（網点二色刷りに加工）、計算で描く図（地図・表・グラフ）、必要ならパブリックドメインの実写資料 |
| 文字 | 見出し（明朝＋黄色マーカー）、字幕（白い帯＋角ゴシック）、注記（点と引き出し線＋等幅）、手書きメモ（赤） |

---

## 2. コンセプトと 10 の原則

**「研究者の机の上で、証拠を一枚ずつ手で並べて見せる」**

1. **机は 1 枚**。場面ごとにカードを出し入れしない。資料は置いたら机に残り、カメラが次の資料へ移る。最後に引いて全体が見えるので、置いた物はすべて最終画面の一部になる。
2. **手で置く**。紙は持ち上げると影が伸び、置くと影が締まる。動きは 1 秒 12 コマのコマ撮り（stepped）。カメラだけ滑らかに動く。
3. **印刷物の質感**。写真は網点の二色刷り（版ずれ付き）、紙は縁がちぎれていて、角にマスキングテープを貼る。光沢・グラデーション・発光は使わない。
4. **4 色だけ**：墨 `#1B1B1B`、紙 `#EFE8D8`、朱 `#C8402A`、深い青緑 `#2F5D7C`。黄色 `#FFD84A` は見出しのマーカー専用。
5. **データは計算して描く**。比率・面積・地図・年代は数値から作図する。目分量の図は描かない。画像モデルに文字・数字・地図・図表を描かせない。
6. **1 画面 1 つの主役**。主役 1 点＋添え物 1〜2 点まで。重ねるのは 20〜60 px の範囲で意図的に。
7. **文字の序列を守る**。見出し（明朝 96 px）＞数字（明朝 200 px 級）＞字幕（角ゴ 44 px）＞注記（等幅 17〜22 px）＞手書き（赤 36〜44 px）。
8. **箱で囲まない**。注記は「点・細い線・ラベル」。強調はマーカー 1 か所、赤い手書きの丸 1 か所まで。
9. **人の手の跡**を少しだけ：手書きの赤ペン、震える線（line boil）、ちぎれ、テープ。多用すると安っぽくなる。
10. **出典と生成の明示**。写真には「AI生成イメージ」、実写資料には撮影年とライセンス、最後に出典を等幅で小さく出す。

**AI っぽさを避けるための禁止事項**：画面中央に全部を揃える配置、角丸の白カードの羅列、絵文字・アイコン素材、ネオン・紫のグラデ、発光、立体ボタン風、1 画面に 3 つ以上の強調色、画像生成の中の文字、同じ大きさの部品の等間隔並べ、字幕の自動改行任せ。

---

## 3. デザイントークン

### 3.1 色

| 名前 | 値 | 用途 |
|---|---|---|
| INK | `#1B1B1B` | 文字、線、網点の墨版 |
| PAPER | `#EFE8D8` | 紙（網点の下地） |
| sheet | `#F6F1E4`（地図枠内の陸 `#F2EAD3`、海 `#E6E6DA`＋斜線） | 資料の紙 |
| RED（朱） | `#C8402A` | 主役の対象、手書き、強調の数値 |
| TEAL（深い青緑） | `#2F5D7C` | 比較の相手、海の斜線、寒色の版 |
| marker | `#FFD84A`（乗算、不透明度 .95） | 見出しのキーワード下半分だけ |
| graticule | `#A4543A` 点線 2/4 | 地図の緯線経線 |
| 字幕帯 | `#FFFFFF`＋影 `0 3px 0 rgba(0,0,0,.10)` | 字幕 |

### 3.2 書体（`promos/vox-shorts/fetch_fonts.sh` が Google Fonts から取得、`fonts/` は git 対象外）

| 役割 | 書体 | 太さ | 大きさ | 字間 |
|---|---|---|---|---|
| 見出し 1 行目 | Shippori Mincho B1 | 600 | 50 px | .02em |
| 見出し 2 行目 | Shippori Mincho B1 | 800 | 96 px | -.01em |
| 字幕 | Zen Kaku Gothic New | 700 | 44 px / 行送り 1.5 | .03em、`font-feature-settings:"palt"` |
| 大きい数字 | Shippori Mincho B1 | 800 | 150〜210 px | -6 |
| 紙の上の本文・ラベル | Noto Sans JP | 700 | 20〜28 px | 0 |
| データ・小見出し・出典 | IBM Plex Mono | 500/600 | 16〜22 px | 1〜5 |
| 手書きメモ | Klee One | 600 | 36〜46 px、回転 -3〜-4° | 0 |
| 欧文の題・古文書 | Shippori Mincho B1 | 600 | 39 px | 0 |

### 3.3 質感

- 机：`vox-sky/generated-images/paper-bg.jpg` を 1 画面サイズで敷き詰め、大きな明暗のムラ（radial-gradient 2 枚）を重ねる。
- 粒子：256 px のノイズを乗算・不透明度 .09 で画面全体に。1 コマごとにずらす。
- 周辺減光：`radial-gradient(125% 95% at 50% 45%, transparent 58%, rgba(70,50,25,.24))`。
- 影（紙を置いた状態）：`drop-shadow(3px 5px 3px rgba(40,30,15,.34)) drop-shadow(0 1px 1px rgba(40,30,15,.25))`。持ち上げ中は最大 `19px 31px 17px / .22`。

---

## 4. 画面設計（座標はすべて 1 画面＝1080×1920 の左上基準）

```
y=0     ┌──────────────────────────┐
        │ (Shorts UI 上部)          │
y=196   │ 見出し1行目 50px          │  left 72
y=258   │ 見出し2行目 96px＋マーカー │  幅 960 まで（9〜10 字）
y≈430   ├──────────────────────────┤
        │ 資料ゾーン                │  x 30〜1050、y 430〜1420
        │ （主役 1＋添え物 1〜2）     │
y=1420  ├──────────────────────────┤
y=1452  │ 字幕（白帯、中央揃え）      │  2 行で約 1452〜1600、3 行で〜1650
y=1600  │ 出典（引きの場面だけ）      │  left 72、等幅 19px
y=1660  │ (Shorts UI 下部・ここより下に重要物を置かない)
y=1920  └──────────────────────────┘
```

### 4.1 構図の型（お手本の座標）

| 型 | 使いどころ | 配置（x, y, 幅×高さ, 回転） |
|---|---|---|
| A 主役 1 枚 | フック、象徴的な写真 | print 940×900 at (70,450) -1.5°、テープ 1 |
| B 主役＋数字 | 意外な事実 | 地図/写真 1000×720 at (40,470) -1.2°、numeral 380×320 at (650,1085) +3° |
| C 写真＋文書 | 出典・人物・年 | print 900×560 at (90,470) +1.5°、clipping 880×320 at (100,1065) -1.5° |
| D 写真＋図 | 仕組み | print 500×660 at (50,450) -3°、図 600×640 at (445,700) +2° |
| E 図＋データ列 | 計算した比較 | 地図/図 760×720 at (30,470) -1°、table 262×720 at (790,470) +1.2° |
| F 2 枚＋比較図 | 2 者比較 | print 470×590 at (50,450) -2° と (560,480) +2°、squares 760×330 at (150,1090) -0.8° |
| G 物の切り抜き | 原理・たとえ | sticker 780 幅 at (150,470) -5°、手書き at (110,1300) |
| H 2 枚の図を上下 | 結論の対比 | 900×500 at (90,455) -1.5°、900×460 at (90,965) +1.2°、tab 300×84 2 枚 |
| J 写真＋暗い図版＋数字 | 宇宙・夜・設計図・内部構造 | print 940×520 at (70,440) -1.5°、plate 600×420 at (60,1010) +1°、numeral 420×300 at (640,1010) +3° |
| K 写真＋暗い図版（大） | 光・波・流れの仕組み | 小さい print 450×560 at (50,440) -3°＋手書き、plate 900×620 at (90,780) +1° |
| I 表紙 | 結論・引きの着地点 | cover 860×980 at (110,420) -2°（下端 1400、注記が字幕に隠れない）、テープ at (450,395) |

- 回転は -3〜+3°（付箋・スタンプは ±6〜8°）。隣り合う資料は回転の向きを逆にする。
- テープは資料の上辺に 1〜2 本、外へ 20〜30 px はみ出す。回転 ±4〜24°。
- 主役の資料は画面幅の 85〜93%。添え物は 35〜45%。

---

## 5. 机とカメラの設計

- 既定は **4 列×2 行**。上の段を左→右（[0,0]→[3,0]）、下の段を右→左（[3,1]→[0,1]）。最後の場面は [0,1] の表紙（または結論）にし、引きで全体を見せる。
- 1 場面＝1 区画。場面数が 7 なら区画が 1 つ余るので、表紙を余った区画に `area` 指定で置く（お手本の [0,1]）。
- 場面と台本の行の対応：場面の開始＝担当する最初の行の開始 −0.12 秒。1 場面に 1〜2 行。
- カメラ：次の場面の開始 0.45 秒前に動き出し、0.75 秒かけて EI（ease-in-out cubic）で移動。途中で 7% 縮み、進行方向に 0.8° 傾く。
- 引き（outro）：最後の行の終わり +0.25 秒から 1.9 秒、机全体が画面に収まる倍率 ×0.94 まで。
- 別の机の形も可（3×2 なら場面 5〜6、4×3 なら長尺）。`desk:[cols,rows]` と各場面の `area` を変えるだけ。

---

## 6. 部品カタログ（`promos/vox-shorts/engine/desk.js` の `DESK.H`）

すべて文字列のマークアップを返し、`s.piece(html, {x,y,rot,at,w,mode,...})` で机に置く。`id` を持つ要素は `s.show` / `s.draw` / `s.grow` で動かす。

| 部品 | 呼び方 | 既定 | 使いどころ |
|---|---|---|---|
| print | `H.print(src, w, h, {caption, fit, border:14})` | 縁ちぎれの紙＋写真。キャプションは等幅 19px で下に | 生成写真（網点加工済み）、実写資料 |
| sheet | `H.sheet(innerSvg, w, h, {j:4, fill})` | 縁ちぎれの紙に任意の SVG | 自作の図・説明図 |
| map | `H.map(w, h, proj, G, {inner, id})` | 斜線の海、紙色の陸、朱の点線経緯線、二重罫＋目盛りの枠 | 地図全般（`inner` に強調形を重ねる） |
| mapDefs | `H.mapDefs(id)` | `#<id>h` 海の斜線、`#<id>t` 青緑の斜線塗り、`#<id>d` 朱の網点 | 塗りのパターン |
| tape | `s.tape(x, y, rot, at, w=150)` | 半透明のマスキングテープ（ノイズ入り） | 資料の固定 |
| hand | `H.hand(text, size=44, color=RED, rot=-3)` | Klee One の手書き | 一言メモ（1 画面 1 つまで） |
| arrow | `H.arrow(x0,y0,x1,y1, color)` | 手書きの曲がった矢印（震え付き） | メモから対象へ |
| ring | `H.ring(w, h, color)` | 手書きの丸（書き始めが重なる） | 表の行・写真の一点を囲む |
| leader | `H.leader(x0,y0,x1,y1, title, sub, {id, align, color})` | 点・細線・英字小見出し＋日本語 | 図中のラベル（箱は使わない） |
| mono/serif/sans/rule | `H.mono(x,y,text,{size,ls,weight,color,anchor,id})` ほか | 書体指定済みの SVG テキスト。`id` を付けると `s.show` / `s.count` の対象にできる | 自作図の文字 |
| numeral | `H.numeral({label, value, unit, note, w:380, h:320, color, id})` | ラベル＋巨大数字＋単位（同じ行に流し込み）＋計算式。数字の大きさは単位の幅まで含めてカードに収まるよう自動で決まる（最大 210px。和文の単位は 1em、欧文・数字は .6em で見積もる）。`id` を付けると `s.count` で数字が増えていく | 意外な数字（1 本に 1〜2 回） |
| table | `H.table({id, head:[左,右], rows:[[l,v]…], ys, emph:[i…], foot})` | 縦長のデータ列。`ys` で地図の位置に行を揃えられる。行 id `<id>-r<i>` | 計算値の一覧 |
| squares | `H.squares({title, a:{label,ja,value}, b:{…}})` | 面積比を正方形の辺 √(a/b) で正確に描く | 大きさの比較 |
| bars | `H.bars({id, title, items:[{label,value,text,color}], max, unit})` | 横棒、値を棒の先に直接書く。棒 id `<id>-b<i>`（`s.grow`） | 量の比較 |
| timeline | `H.timeline({id, title, events:[{date,label,sub,key}]})` | 縦の年表、`key` は朱。行 id `<id>-e<i>` | 経緯・順番 |
| clipping | `H.clipping({id, kicker, lines, underline:[x0,x1,行], note})` | 文書の切り抜き（等幅の書誌＋明朝の題）。下線 id `<id>-u` | 論文・法律・新聞の題 |
| tab | `H.tab(en, ja, w=300)` | 小さな見出し札 | 図の名前 |
| sticky | `H.sticky([[text,size,weight]…], w, h, color)` | 紙の付箋（2026-12-06 オーナー承認の標準）。`color` は 空（黄）/`'pink'`/`'blue'`/`'green'`/`'orange'`。めくれ・折れ角は付けない。**文字は糊の帯（上 19%）と下の浮き（下 22%）を避けて中央に置く** | 年・場所の一言。色は内容で使い分ける |
| stamp | `H.stamp(text, color, size)` | 二重線のゴム印（乗算） | 判定・結論の一語 |
| plate | `H.plate(innerSvg, w, h, {fill:'#15233A', border:14})` | 紙のフチ付きの暗い刷り版（紺の地＋細かい網点）。中の図は PAPER `#F2EAD3`・黄 `#FFD84A`・淡い青 `#9FC4DC`・朱で描く | 夜空、宇宙、設計図、X 線、回路など「暗い所で光る」図 |
| pin | `H.pin(x, y, {id, title, sub, side:'right'\|'left', len:60})` | 朱の地図ピン＋点と細線の引き出し（英字小見出し＋日本語）。最初は透明、`s.show(id)` で出す | 地図上の事件・場所 |
| cover | `H.cover({kicker, lines:[…], note})` | 表紙。明朝 150px、最終行に黄色マーカー | 結論と引きの着地点 |
| VOXGEO | `load() byId() africa() pts() path() lerpPts()` | Natural Earth 1:50m、頂点そのままの投影 | 地図、実物大モーフ |

### 6.1 置き方（`mode`）と自動で付く効果音

| mode | 動き | 効果音（自動） |
|---|---|---|
| `place`（既定） | 右上 70/-110 px から 0.5 秒で運ぶ（12 fps 階段状）。運ぶ間 +5° と 3.5% 拡大、持ち上げ影。着地後に小さく揺れて止まる | `slide`（開始）＋`drop`（0.46 秒後） |
| `tape` | 0.22 秒で現れる（その場） | `slap` |
| `write` | 0.22 秒で現れる。手書き・丸・矢印 | `pen`（`dur` 秒） |
| `pop` | 0.22 秒で現れる（付箋・スタンプ） | `pin` |
| `s.draw(el, at, dur)` | pathLength=1 の線を描く（EO） | `pen` |
| `s.show(el, at, {d:.3, sfx})` | フェードイン | 任意 |
| `s.grow(el, at, dur)` | 棒を左から伸ばす | `slide`（小） |
| `s.count(el, {from:0, to, at, dur:2.5, suffix, fmt, ticks:12})` | 数字を減速しながら数え上げる（`toLocaleString` で 3 桁区切り。`fmt(v)` で自由な書式） | `tick` を `ticks` 回、数字の進みに合わせて |
| `s.anim(fn(t))` | 毎コマ呼ばれる自由な動き（星が増える、光が満ちる等）。`t` だけで決まる式で書く（決定的） | なし（必要なら `s.sfx`） |

- 時刻は `s.line(i, 秒)`（その行の開始から何秒後）で書く。エンジンが場面ごとの拍（約 100 BPM の 8 分音符）に 0.16 秒以内で吸着させる。
- 場面の終わり 0.3 秒前より後に置こうとすると `late piece/draw/show` のエラーになる（`make.py sheet` が止まる）。台本の行に対して遅すぎる演出を防ぐ。

### 6.2 見出し

- `head: ['1行目（12字まで）', '2行目（9字まで、<u>キーワード</u>を1つ）']`。
- 2 行目の `<u>…</u>` の下半分に黄色のマーカーが左から引かれる（見出しが出て 0.65 秒後、0.45 秒）。乗算で重ねるので文字は墨のまま。
- 言い方：問い（「同じ大きさ？」）、名詞止め（「メルカトル図法」）、言い切り（「必ずゆがむ」）。感嘆符は使わない。
- `<u>` は 2 行目だけ。1 行目に書くとタグがそのまま文字で出る（`make.py sheet` で見つかる）。

### 6.3 字幕

- 白い帯、Zen Kaku Gothic New 700、44 px、`palt`、`line-break:strict`、`white-space:pre-line`。
- **改行は手で入れる**（`\n`）。意味の切れ目で切る。1 行 18 字以内、基本 2 行、やむを得ないときだけ 3 行。1 文字だけの行、語の途中の改行は禁止。
- 数字は算用数字（1569年、14倍、30倍）。台本側は読み間違い防止のために漢数字やかなで書いてよい（字幕とは別の配列）。
- 表示：行の開始 0.05 秒前から、行の終わり +0.5 秒まで。

---

## 7. 台本（9 行の型）

| 行 | 役割 | 例（グリーンランド） | 目安 |
|---|---|---|---|
| n01 | 問い・違和感（フック） | 地図で見ると、グリーンランドは、アフリカとほぼ同じ大きさです。 | 25〜32 字 |
| n02 | 意外な事実（数字） | でも実際の面積は、アフリカのほうが、およそ十四倍も大きい。 | 25〜30 字 |
| n03 | 出典・人・年 | 犯人は、千五百六十九年に作られた、メルカトル図法。 | 20〜26 字 |
| n04 | 仕組み 1 | 船乗りのための地図でした。コンパスの角度を変えずに進む航路が、まっすぐの線になる。 | 30〜40 字 |
| n05 | 仕組み 2（代償） | その代わりに、北や南へ行くほど、陸地を大きく引き伸ばします。 | 25〜30 字 |
| n06 | 証拠（数字） | 北緯六十度では、面積がおよそ四倍。北緯八十度では、三十倍を超えます。 | 25〜32 字 |
| n07 | 結果 | だから、北の果てのグリーンランドは、実物よりずっと大きく描かれるのです。 | 28〜34 字 |
| n08 | 原理（一般化） | 丸い地球を平らな紙にすると、どこかが必ず、ゆがみます。 | 22〜28 字 |
| n09 | 結論（静かな言い換え） | 地図は、何かを正しく見せるために、何かを、ゆがめているのです。 | 24〜30 字 |

- 合計 230〜290 字（句読点を除く）。生成後に 1.07 倍・行間 0.4〜0.6 秒に詰めて 45〜55 秒になる。
- 読みが割れる固有名詞はかなで書く（例「のちのレイリーきょう」）。数字は漢数字で書いてよい。
- 1 行 1 主張。主語を省きすぎない。最後の行は問いへの答えを言い換えて静かに終える。
- 事実は一次資料に近い出典で確認し、仮説は「〜とされる」と書き分ける。出典は `foot` に書く。
- ナレーション：`gemini-3.8-flash-tts`、声 `Charon`、style は雛形の文（ドキュメンタリーの落ち着いた語り）。1 回の呼び出しで全 9 行。長さのためだけに作り直さない。

### 7.1 研究 → 切り口 → 台本（テーマが抽象的なとき）

テーマが「事実が 1 つある」型でなく、考え方・心理・コミュニケーションのときは、台本の前に次の 3 段を踏む（例：`promos/vox-concrete/RESEARCH.md`）。

1. **研究**：心理学・認知科学・歴史・文学・逸話から、主張を支える一次資料（論文名・著者・年）を 3〜5 個集める。二次情報しか確認できない数字は使わず、`RESEARCH.md` に「使わない」と理由を書く。
2. **切り口**：「当たり前の主張」ではなく、一段ひねった問いに言い換える（例：「浅い」ではなく「遠い」）。フックは n01 の問い、ひねりは n02。
3. **台本**：9 行の型に載せる。研究は結論だけでなく「誰に・何をさせて・何を測ったら・どうだったか」の手順で語ると説得力が出る（オーナーの指摘、vox-concrete v2）。共感できる具体例（会話など）は、一度削った後でも読者の反応が良ければ戻す（v3）。人の発言は原文が確認できなければ「〜という趣旨」と言い、画面にも「要約」と書く。抽象と具体を行き来させ、各主張に具体物（実験・場面・一句）を 1 つ付ける。図は必ず「模式図」「例（イメージ）」と書き、研究の数値は載せない。

---

## 8. 画像（Gemini）と実写資料

### 8.1 何を生成し、何を描くか

| 種類 | 方法 |
|---|---|
| 現場・物・質感の写真（氷原、帆船の油絵、試験片、星空） | Gemini で生成 → 網点二色刷り |
| 手に取れる物（本、地球儀、望遠鏡、オレンジの皮） | Gemini で緑背景に生成 → 切り抜き → 白フチのステッカー |
| 地図・グラフ・表・年表・数字・文字 | コードで描く（生成しない） |
| 実在の人物 | 生成しない。Wikimedia Commons のパブリックドメインの写真・版画を使い、撮影年とライセンスを画面に出す |
| 実在の文書の題・書誌 | 生成しない。`H.clipping` で正しい題を組版する |

### 8.2 依頼ファイル（`image-request.json`）

- 1 本 4〜6 枚、`gemini-nano-banana-2.1`、`image_size:"1K"`、`mime_type:"image/jpeg"`（PNG は API が 400 で拒否する）。1 枚約 0.034 ドル。
- 縦横比：写真 `3:4`（既定）、横長の情景 `16:9`、切り抜き `1:1`＋`"cutout":true`、背景 `9:16`。
- 共通 style（雛形にある文をそのまま使う）：1 枚のまっすぐな記録写真（画面いっぱい）、**コラージュ・破った紙・額・縁・写真の白枠を描かない**、自然でやや低彩度、フィルム粒子、**文字・数字・ロゴ・署名・透かし・人物・顔を一切入れない**。
  - 以前の文（"Asset for an editorial mixed-media collage…"）では、モデルが写真そのものをコラージュ風（破った紙の層・白枠）に作ることがあった（vox-summit、vox-signal の葉）。コラージュにするのは机の側の仕事で、部品は素直な写真にする。
- 指示文の書き方（1 枚 2〜3 文）：①何を、どこから（「真上から見た〜」「〜の接写」）②光と質感（「強い斜光で金属の質感」）③入れない物（「人・建物・船なし」）。
- 例：`Aerial photograph of a vast white ice sheet with bright blue meltwater channels meeting a dark rocky coastline and the sea. No people, no buildings.`
- 切り抜き用：`The peel of one orange removed and pressed flat ... seen straight from above. Only the flattened peel.`（緑背景の指示はスクリプトが自動で足す）
- 届いた部品は必ず目で確認する（例：「海」が金属板に見えたので使わなかった）。

### 8.3 生成の流れと決まり

- `image-request.json` を main に push すると `gemini-image-generation.yml` が動く。**有料**。オーナーの承認が要る。1 push に依頼 1 つ。
- 同じワークフローの待ち状態が重なると古い方が取り消されるので、前の実行が動き出してから次を push する。
- 台帳 `logs/gemini-image-usage/YYYY-MM.json`：呼ぶ前に予約。400 は返金、結果不明は自動で再試行しない。月の上限は仮に 40 枚・3 ドル（オーナーが決める）。
- 詳細：`docs/runbooks/gemini-images.md`。

### 8.4 実写資料（Wikimedia Commons）

- パブリックドメインのみ。API と `upload.wikimedia.org` は連続アクセスで 429 になるので、間を空けて 1 ファイルずつ取る（User-Agent を付ける）。
- `promos/<slug>/archival/SOURCES.json` に出典 URL・作者・年・ライセンス・取得日を書き、画面のキャプションにも出す。

---

## 9. 印刷加工（`promos/vox-shorts/print_fx.py`、ローカル・無料）

| 対象 | コマンド例 |
|---|---|
| 寒色の写真（氷・空・海・機械） | `duotone SRC DST --tint #2F5D7C --cell 6.5` |
| 大地・歴史の写真 | `duotone SRC DST --tint #C0783A --cell 6.5` |
| 油絵・古写真 | `duotone SRC DST --tint #B07A3C --tint-strength .55 --cell 6.5` |
| 物・道具の写真 | `duotone SRC DST --tint #8A6A45 --tint-strength .6 --cell 6` |
| 切り抜き → ステッカー | `sticker SRC.cutout.png DST.png --border 16` |
| 「解像度が低い」見本（モザイク） | `duotone SRC DST --mosaic 16 …`（横 16 ブロックに粗くしてから刷る。同じ写真の鮮明版と並べて「低→高」を見せる。例：vox-concrete のプロム会場） |

- 仕組み：色版（下地）を少し（3,2 px）ずらして塗り、その上に 45° スクリーンの墨の網点（セル 6〜7 px、面積は暗さの 1.2 乗）を重ね、紙の粒子を足す。
- `print.json` に一覧を書き、`make.py prints <slug>` でまとめて作る（出力は `build/print/`、git 対象外。いつでも作り直せる）。
- 透明部分のある画像（PNG の肖像・切り抜き）は、紙の色に合成してから刷る（実装済み。以前は透明部分が黒く刷られた）。
- 夜空・宇宙の写真は `--tint #15233A --tint-strength .85 --cell 6`（暗部が紺に沈み、星だけ網点で抜ける）。深海・遠景は `--tint #2F5D7C --tint-strength .75`。
- 色そのものが話題のとき（信号の緑、ポストの赤など）は、その色相だけを 3 色目のインクとして平らに刷る：`--spot-hue 140,200 --spot-ink #1FA58C`（色相は 0〜360 度。彩度 .22 以上の画素を拾い、光って白く飛んだ中心も埋める）。それ以外の写真は二色刷りのまま。
- 生成画像が写真の周りに紙の縁や額を描いてしまったら、作り直さず `--crop 左,上,右,下`（幅と高さに対する割合、例 `.17,.11,.83,.87`）で写真だけ切り出して刷る。
- 古い肖像写真（ダゲレオタイプ等）は `--tint #8A6A45 --tint-strength .5 --cell 5.5`。細かいセルにすると顔が潰れない。

### 9.1 切り抜き（`scripts/cutout_chroma.py`）

- 背景色を画像の外周から測り、外周とつながった背景だけを透明にする（物の内側の緑は残る）。囲まれた背景のすき間（花びらの間、三脚の脚の間）も、背景色にほぼ一致すれば透明にする。縁 6 px の緑かぶりを除き、1 px 縮める。
- 作り直しは無料：`python3 scripts/cutout_chroma.py X.jpg X.cutout.png`。必ず明るい背景と暗い背景の両方で確認する。

---

## 10. 地図（使う場合）

- データ：Natural Earth 1:50m（`promos/vox-shorts/vendor/countries-50m.json`、world-atlas 2.0.2、PD）、d3-geo 3.1.1、topojson-client 3.1.0。
- 主な投影：メルカトル `d3.geoMercator().center([lon,lat]).scale(s).translate([w/2, h/2])`、正積 `d3.geoEqualEarth().fitExtent(...)`。
- 実物大の移動：同じ国の頂点を 2 つの投影で投影し、点ごとに補間する（`VOXGEO.pts` → `lerpPts`）。行き先の投影は `geoMercator().rotate([-中心経度, -中心緯度]).translate(目的地)`（赤道上なので縮尺の誤差がない）。
- 切り抜いた跡は朱の点線で残す。紙片は白縁 9 px＋朱＋網点、影は持ち上げに応じて 2→14 px、3→23 px、ぼかし 2→10。
- ティソーの円は `d3.geoCircle().center([lon,lat]).radius(4.5)` を投影する（手で描かない）。面積倍率は 1/cos²(緯度)。
- 遠い離島を持つ国（日本など）は国の形で `fitExtent` すると本土が小さくなる。見せたい範囲の 2 隅を `{type:'MultiPoint', coordinates:[[西,南],[東,北]]}` にして合わせる。
- 1 つの国を 2 色に分ける（東西の周波数、方言、文化圏）：境界の折れ線を枠の外まで延ばし、それと枠の 2 辺で作った多角形を clipPath にして、国の形を 2 回塗る（`promos/vox-hertz/film/scenes.js` の `japanMap()`）。境界線を描く線は、延ばした部分が見えないよう別の clipPath で切る。境界が厳密でなければ脚注に「おおよそ」と書く。
- 大陸の一部だけ（南米など）を枠に合わせるときは、重心が範囲に入る国を集めた FeatureCollection を `fitExtent` に渡す。
- 地図の外にある物（地球の中心、楕円体の形）は図で描く。誇張したら図の見出しに `EXAGGERATED` と書き、数値は表や numeral で正確に出す（`promos/vox-summit`）。

---

## 11. 音

| 層 | 仕様 |
|---|---|
| ナレーション | 生成済みの音声を行ごとに切り出し、ffmpeg `atempo=1.07`（高さはそのまま）、行間を元の 0.5 倍・0.40〜0.60 秒に詰めて並べ直す（`build/vo_tight.wav`）。HPF 75 Hz、2.5〜6 kHz を軽く持ち上げ、2.5:1 の圧縮 |
| 曲 | 作曲・合成（第三者の音源なし）。D マイナー、Dm9→B♭maj7→Fmaj7→C(add9) を 1 小節 1 和音。FM エレピ、パッド、サブベース、8 分の控えめな刻み、山場だけ柔らかいキック。場面ごとに拍が整数になるようテンポを約 100 BPM の数%内で合わせ、カットで和音が変わる。導入→積み上げ→山場→着地。最後は Dm(add9) を鳴らし切る |
| 効果音 | すべて合成。紙のすべり、紙の着地、付箋、マーカー、ペン、ピン、時計の刻み、風切り（カメラ移動）、冒頭の低いインパクト 1 回、引きのスウェル |
| ミックス | 曲 ×0.34、話している間 -10 dB、効果音は話している間 -3 dB、共通の軽いリバーブ。2 パスの loudnorm で -14 LUFS、TP -1.5 dB |

効果音の音量（`vox.py` の `GAIN`、ナレーションの最大 -3 dBFS に対して）：slide .22、drop .12、slap .12、marker .16、pen .14、stamp .14、pin .12、tick .07、whoosh .09、boom .32、swell .08。

---

## 11.5 ビート版（`style: 'beat'`、2026-12-10 オーナー依頼「ラップとかヒップホップレベルでリズミカルに」）

`DESK.define({ style: 'beat', bpm: 92, ... })` と `promos/<slug>/style.json`（`{"style": "beat", "rate": 1.15, "gap": [0.12, 0.28]}`）で切り替える。どちらも無い作品は従来どおり（既存作品の見た目・音は変わらない）。

| 層 | ビート版の仕様 |
|---|---|
| ナレーション | `style.json` の `rate`（1.15）と行間 `gap`（0.12〜0.28 秒）で詰める。録音は作り直さない（無料） |
| 拍の格子（2026-12-11〜） | **t = 0 から一定テンポ（`bpm`、既定 92 → 1 拍 0.652 秒、8 分 0.326 秒）の 1 本の格子**を、曲・カット・紙の着地・パンチ文字・カメラが全部共有する。場面の切れ目は声の頭の手前の拍へ切り下げる（2 拍未満にはしない）。`snap()` は許容幅なしで 8 分に強制、パンチ文字は拍に強制。以前の「場面ごとに拍を作り直す」方式は、場面が変わるたびに曲の小節がずれて音ハメが外れていた（オーナー 2026-12-11「音ハメが全然上手く行ってない」） |
| 曲 | ブーンバップ（全体の格子、既定 92 BPM）：キックは各小節の 8 分の 0・3 番目、スネアは 2・6 番目、ハイハットは 8 分（跳ねなし＝格子どおり）、808 ベースはコードの根音、短いマイナーのスタブ。カットの直前の 1 拍は 16 分のスネアロール、カットの瞬間にキック。曲 ×0.40、話している間 -7 dB。声（1 本の録音）は格子に乗せない |
| 効果音（追加） | `hit`（パンチ文字・カット）、`scratch`（冒頭）、`pop`（付箋・スタンプ・図の出現）、`swish`（紙が飛ぶ・カメラのホイップ）、`thud`（紙の着地） |
| カメラ | カットは 0.38 秒のホイップ＋白フラッシュ。**曲が実際にキックを鳴らす時刻**（8 分の 0・3 番目）に 3% のバウンス、スネア（2・6 番目）で 0.5° の傾き |
| 紙 | 8 分に乗せて出し、**ちょうど 8 分 1 つ後（0.326 秒）にオーバーシュートして着地**、その瞬間に `thud`。`swish` は着地へ向けて膨らむ位置（着地 −0.2 秒）。付箋・スタンプは 1.35 倍から弾む |
| 図解 | `grow` は SVG の棒なら棒自身の左端から伸びる（2026-12-12 修正：以前は紙の左端が原点で、伸びながら左から滑ってきた）。`show` は 0.55 倍からオーバーシュートで弾んで出る（SVG の `transform` 属性を持たない要素のみ）＋小さな `pop`。`grow`（棒）は長さを拍の整数倍にしてオーバーシュート、伸び切った拍に `thud`。`count` は 16 分でカチカチ鳴って拍で止まる。`draw` の長さも 8 分の整数倍。同じ瞬間の同じ効果音は 1 つにまとめる（10 本の棒が同時に出ても pop は 1 回） |
| 見出し | 2 行目が 1.7 倍からスラム、1 行目は左から滑り込む。マーカーは 0.25 秒後 |
| パンチ文字 | `s.punch('言葉', s.line(i, 秒), { x, y, size, color, style: 'slam'\|'pop', dur })`。画面座標（机ではない）に、白フチの極太ゴシック（Zen Kaku Gothic New 900）を 2.4 倍から叩きつけ、揺れて止まり、1.2 秒で抜ける。`hit` が自動で鳴る。**既定の色は黒（2026-12-11〜、オーナー「余計な赤いテキストが出過ぎ」）。1 本に 2〜3 個まで、赤は答えの 1 語だけ（`color: RED`）**。動きは文字ではなく図解で出す。字幕（y 1452〜）と重ならない y 1150〜1300 が基本 |
| 見出し `head` | `head[0]`（上の小さい行）は文字としてそのまま出る（`<u>` を書くと `<u>` と表示される）。マーカー `<u>…</u>` は `head[1]` にだけ書く（2026-12-12、3 作品で同じ間違いがあったため明記） |
| 冒頭（cold open） | `s.punch(問い, 0, { style: 'hold', veil: true, dur: 2.0, y: 900, size: 150 })`：0 フレーム目から全面に問い（1 行 7 字以内、白フチ黒文字）。紙色の幕（`#veil`、`veil: true` は不透明度 .88、数で指定もできる。2026-12-13〜 の標準は `veil: .45, y: 1180` で写真の上半分を見せたまま下に問い）で机を隠し、拍ごとに 4% 弾み、`dur` を拍の整数倍に丸めた最後の 0.2 秒で上へ飛んで消える。`hit` で始まり、抜けに `swish` |
| 字幕 | 手で入れた改行ごとに、声がそこに来たら弾んで出る（文字数で配分）。いま読んでいる行に黄色のマーカー。画面に出るのは声が来た行だけ、最新の 2 行まで（まだ読んでいない行の空白で字幕帯が膨らまない。2026-12-11〜） |

例：`promos/vox-copy2`（vox-copy のビート版）。

## 11.55 冒頭ささやき（`hook_whisper`、2026-12-14〜 標準）

`style.json` の `"hook_whisper": true` で、`vox.py` の声の処理（`vo_chain`）が `timing.json` の 1 行目の区間だけに FX4（高音を上げる・圧縮・短い響き）をかけ、その区間の音量を残りの声より 2.5 dB 低い所に合わせる（前後 20 ms でつなぐ）。演技そのものはナレーションの依頼の `lines[0].style`（`HOOK_WHISPER_STYLE`）で出す。検査した：生の音量差 15.6 dB のささやきが、処理後 0.7 dB 差になった。

## 11.6 見た目のバリエーション（2026-12-13 試作、`docs/vox-handover/FORMATS.md`）

`DESK.define` に足した設定（指定しなければ今までと同じ）：`motion`（揺れの強さ、2 以上でパンチ文字ごとにカメラが寄る）、`deskColor`（単色の背景、`paper` を省く）、`theme: 'kinetic' | 'board' | 'telop'`（見出しの字体・色）。パンチ文字の `cls: 'telop'`（`'telop red'`）と `cls: 'chalk'`（`'chalk yel'`）。試作は `promos/fmt-kinetic`・`fmt-board`・`fmt-telop`（音声は vox-lottery のものをローカルにコピーして使う。`narration/` と `build/vo_tight.wav` はコミットしない）。

**エンジン予約の id**：`stage desk hd h1 h2 ul ulp sub subt foot veil pun flash grain vig` は場面の中で使わない（使うとエンジンがそれを掴んで、見出しが消えたりマーカーがずれる。2026-12-13 から sheet／render でエラーを出す）。

## 12. 作り方（手順）

```bash
# 0) 一度だけ：フォント
bash promos/vox-shorts/fetch_fonts.sh

# 1) 雛形
python3 promos/vox-shorts/make.py new <slug> --title "題名"
#    -> promos/<slug>/{film/index.html, film/scenes.js, draft-image-request.json, draft-narration-request.json, print.json}

# 2) 台本（9 行）と部品（4〜6 枚）を書く → 検査
python3 promos/vox-shorts/make.py check <slug>

# 3) 仮タイミングで配置を作り込む（無料）
python3 promos/vox-shorts/make.py timing <slug> --provisional
python3 promos/vox-shorts/make.py sheet <slug>      # build/contact.png を目で見る

# 4) 有料の生成（オーナー承認後）。draft を正式名に変え、1 push に 1 依頼で main へ
#    image-request.json → 画像ワークフロー、narration-request.json → 音声ワークフロー（約 10〜15 分ずつ）
git pull   # 結果（generated-images/, narration/）を取り込む

# 5) 仕上げ
python3 promos/vox-shorts/make.py prints <slug>     # 網点・ステッカー
python3 promos/vox-shorts/make.py timing <slug>     # 実測タイミング＋詰め
python3 promos/vox-shorts/make.py sheet <slug>      # 各行の終わりと引きのコマを確認
python3 promos/vox-shorts/make.py render <slug>     # コマ→曲・効果音・ミックス→MP4（約 3 分）
python3 promos/vox-shorts/make.py qa <slug>         # build/qa.json と build/qa_contact.png
```

---

## 13. 検査（毎回）

自動（`make.py qa`）：1080×1920、30/1、全編デコード、-15〜-13 LUFS、ピーク ≤ -1.0 dBFS。

目視（`make.py sheet` の contact）：
- [ ] 各行の終わりに、その行で言った物がすべて画面にある（遅すぎる演出がない）
- [ ] 見出し 2 行目が 960 px に収まり、マーカーがキーワードの下半分だけにかかる
- [ ] 字幕が手で改行され、1 文字の行・語の途中の改行がない
- [ ] ラベルが資料の端で切れない、他の文字と重ならない
- [ ] 主要な物が y 180〜1660 に収まる
- [ ] 生成写真に「AI生成イメージ」、実写に年とライセンス、最後に出典
- [ ] 数値はすべて計算か出典から（目分量の図がない）
- [ ] 引きで机全体が見え、空いた区画がない（表紙で埋める）
- [ ] 耳で確認：読み間違い、効果音が大きすぎないか、曲がナレーションを邪魔しないか

---

## 14. 失敗例と対策（実際に起きたこと）

| 症状 | 原因 | 対策 |
|---|---|---|
| 画像 6 枚すべて HTTP 400 | API は出力 PNG を受け付けない | `mime_type:"image/jpeg"` のみ（スクリプトで強制済み） |
| 依頼を続けて push したら途中の実行が消えた | 同じ concurrency グループの待ちは 1 つだけ | 前の実行が動き出してから次を push |
| 切り抜きの周りに灰色のもや | 生成の緑背景は均一でない | 背景色を外周から測る（実装済み） |
| 地球が半透明 | 緑の陸・青緑の海が背景に近い | 外周とつながった背景だけ透明に（実装済み） |
| 皮の間・脚の間に緑が残る | 囲まれた背景 | 背景色にほぼ一致する所は透明に（実装済み）。作り直しは無料 |
| 塗りつぶしが効かない | Pillow の `fromarray` が読み取り専用のメモリを共有 | `.copy()` してから描く |
| 行の区切りを取り違えた | 文中の「。」の間が行間と同じくらい長い | 文字数に合う区切りを動的計画法で選ぶ（実装済み） |
| 曲のテンポが場面ごとに 78〜107 BPM で揺れた | 小節単位で場面に合わせた | 拍単位で合わせる（約 100 BPM の数%内） |
| ピンが出ない | 部品の内部 id と自作 id の衝突 | エンジンは `dk*`/`tp*`/`vxp*` 接頭辞。自作 id は場面固有の名前にする |
| 退場したカードの線だけ残った | 子要素の visibility を visible にした | `inherit` にする（実装済み） |
| ラベルが地図の外で切れた | 端の点に対して外側へ出した | 端では内側へ。`make.py sheet` で確認 |
| 生成した「海」が金属板に見えた | 指示が曖昧 | 届いた部品は全部見て、合わなければ使わない |
| Commons で 429 | 連続アクセス | 間を空ける、User-Agent を付ける |
| ファイルが 320 MB | 粒子で CRF 18 が肥大 | CRF 23、最大 10 Mb/s |
| 「138億年」の単位がカードからはみ出した | 数字の大きさを桁数だけで決めていた | 単位の幅も含めて収める（実装済み） |
| 「3,060 回」の数字と単位が離れた | 数字と単位を別の `<text>` にしていた | 1 つの `<text>` の tspan にする（実装済み） |
| 表紙の注記が字幕に隠れた | 表紙が縦に長すぎた | cover の既定の高さ 980（y 420 で下端 1400） |
| 透明 PNG の肖像が黒い四角に刷られた | 透明を無視して灰色に変換していた | 紙色に合成してから刷る（実装済み） |
| 生成が HTTP 402「prepayment credits are depleted」で止まった（2026-12-03、vox-hertz と vox-summit の作り直し） | Gemini API の前払い残高が尽きた | 請求されない。台帳は `rejected_payment_required` で返金され、再実行できる（実装済み）。オーナーが AI Studio で残高を足してから、同じ依頼を `workflow_dispatch`（request_path）で流し直す。済んだ画像はチェックポイントで再課金されない |
| 依頼を main に入れていないのに有料生成のワークフローが 2 つ走り、失敗した | スクリプト（`scripts/gemini_*`）の変更が main に入ると、両方のワークフローが起動する | 依頼ファイルを探す最初の段階（Resolve request）で止まるので課金はない。依頼の push はその実行が終わってから |
| 切り抜きの中に緑の影が残った（シナモン） | 背景の影が暗い緑で、外周から測った背景色との距離が閾値を超えた | 色相で「緑が優勢（g が r・b より 12 以上大きい）」かつ外周につながる部分だけを背景にして切り直す。生成物は書き換えず `asset/<id>.rekey.png` に出し、`print.json` の `src` をそちらに向ける |
| main に入れた台本の依頼に、上限の変更を cherry-pick したら衝突の印（`<<<<<<<`）ごと push してしまい、ナレーションが SyntaxError で止まった（2026-12-05、課金なし） | 同じ日に別の作業が main の上限を先に変えていた。`cherry-pick -n` は衝突しても止まらず、続く `git add` が印を入れた | main への push 前に `git grep -n '^<<<<<<<'` と `python3 -c 'import ast'` を必ず通す。共有の値（上限など）は main の最新を読んでから足し算で決める |
| 黄色い背景の文字が、付箋でなく幾何図形に見えた（2026-12-05、オーナー） | `.sticky` が単色の長方形だった | 紙らしさ（平らな単色に近い色＋紙の繊維・色むら、上の糊の帯の境目、少し浮いた下端と接地影、手書き体 Klee One）に作り直した（2026-12-06、実装済み、`desk.css`）。グラデーションの光沢と折れ角は、図形やアイコンに見えるので付けない（右下をめくる案も試し、不採用）。付箋の台詞は短く、行ごとに大きさを変える |
| 場面が 9 になり 4×2 の机に入らない | 机の区画は列×行 | `desk:[3,3]` にして、終わりの引きは `outro:{fit:.72}` で縮める（区画に空白が多いと既定の .94 では見出しと脚注に重なる） |
| 数字の変化が伝わらない（2026-12-09、オーナー：vox-crash の 1,000 マスが赤くなるだけ、−4,451 円が数字だけ） | 色の変化や数字の表示だけで「どう変わったか」を見せた | 同じ物差しの上で before → after を動かす（棒の高さ、折れ線の落差、差の幅に金額）。「1 つの取引が全体を数え直す」は、1 本が下がる→その値の線→残りがその線で切り落とされる、の順に動かす（`promos/vox-crash2`）。軸を途中から始めるときは波線と注記 |
| ビート版の字幕で、行と行の間に細い灰色の線が出た（2026-12-10） | `#sub span` の白い背景・影・余白が、行ごとの `span.ck` にも効いていた | `.ck` では padding・box-shadow・background を消す。`#subt` は `inline-block`、行は `display:block; width:fit-content`（実装済み） |
| 字幕が「と呼\nばれ」で折り返した | 1 行が帯の幅を超えた | 字幕は 1 行 20 字前後で自分で `\n` を入れる。「」付きの長い語は独立した行にする |

---

## 15. ファイル構成

```
promos/vox-shorts/
  engine/desk.js      机エンジン（部品 DESK.H、配置・カメラ・見出し・字幕・効果音イベント・拍）
  engine/desk.css     書体・字幕・見出し・質感
  engine/geo.js       Natural Earth の読み込みと頂点そのままの投影（モーフ用）
  engine/engine.js    第1世代エンジン（vox-comet / vox-night / 旧 vox-greenland/film 用、変更しない）
  render.cjs          Playwright でコマ書き出し（FILM 環境変数で film ディレクトリ指定）
  vox.py              timing（実測＋詰め）/ audio（作曲・効果音・ミックス）/ encode
  print_fx.py         網点二色刷り・ステッカー
  make.py             一括実行（new/check/prints/timing/sheet/render/qa/all）
  template/           雛形（film/, template-*-request.json, print.json, gitignore.txt）
  vendor/             d3-geo, d3-array, topojson-client, countries-50m.json（npm から、ライセンス同梱）
  fetch_fonts.sh      Google Fonts を fonts/ へ（git 対象外）
scripts/gemini_image_generate.py, scripts/cutout_chroma.py, .github/workflows/gemini-image-generation.yml
promos/<slug>/        film/, generated-images/, narration/, archival/, print.json, build/（対象外）, out/（対象外）
```

雛形のリクエストは `template-*.json`、`make.py new` が作る下書きは `draft-*.json` という名前にしてある。`image-request*.json` / `narration-request*.json` という名前のファイルが main に入ると有料の生成が始まるため。

---

## 16. 作例と実績

| 作品 | film | 使った型・部品 | 結果 |
|---|---|---|---|
| `promos/vox-sky` | `film` | 最初の Vox 風（平らなコラージュ版）。机の紙 `paper-bg.jpg` の出どころ | 机版ではない。QA の記録なし |
| `promos/vox-greenland` | `film2` | 地図（モーフ・ティソー円）、numeral、table、squares、clipping、cover | 基準作。QA 合格（-14.1 LUFS、-1.3 dBFS） |
| `promos/vox-comet` | `film2` | 写真＋ring、地図＋pin＋timeline＋stamp、試験槽の図＋s.count、亀裂の写真に描く線、応力の流れの図、sticky、cover | QA 合格（47.1 秒、-14.0 LUFS、-1.4 dBFS） |
| `promos/vox-night` | `film2` | 夜空の写真、plate×3（視線と星・地平線・赤方偏移の波）、s.anim で星と光が満ちる、パブリックドメインの肖像（ポー 1848）、clipping×2、numeral、sticky、cover | QA 合格（52.2 秒、-14.1 LUFS、-1.4 dBFS） |
| `promos/vox-signal` | `film` | 色の写真（信号の緑だけ 3 色目のインク）、色見本 2 枚、日本地図＋pin、3 灯の図＋clipping＋stamp、色名の範囲の帯（模式図）、法令の書き換え（取り消し線）、範囲の中で点が動く帯、numeral、cover | QA 合格（56.2 秒、-14.2 LUFS、-1.3 dBFS） |
| `promos/vox-summit` | `film` | 宇宙からの写真、numeral＋s.count、「2 つの物差し」の図、南米の地図＋赤道＋pin、楕円にふくらむ地球（s.anim）、楕円体で計算した距離の表、cover | 2026-12-05 に作り直した写真で再書き出し。QA は `promos/vox-summit/build/qa.json` |
| `promos/vox-hertz` | `film` | 日本を東西 2 色に塗り分けた地図、50/60 Hz の波（0.1 秒に 5 回と 6 回）、clipping×2、bars＋numeral、cover | QA は `promos/vox-hertz/build/qa.json`（2026-12-05 に生成・書き出し） |
| `promos/vox-concrete` | `film` | 「何かを残したいんだよね」はなぜ浅く聞こえる？（話の解像度）。研究→切り口→台本の 3 段で作り、オーナーの指摘で 2 回改訂（v2：導入を問いに、軸を「解像度」に、実験は手順から語る、島田紳助は趣旨の要約と明示。v3：共感の例「嫌いなところがある」「具体的には？」を戻す、付箋を付箋らしく）。机は 3×3、終わりの引きは `outro.fit: .72`。空の「頭の中」、モザイク→鮮明の同じ写真、マイクのステッカー、手順の紙、波の 2 本線と散布図（模式図）、単語カード、会話の紙（例）、ファスナーの図と棒（模式図）、WHEN/WHERE/WHAT と例文 | v3 は 79.7 秒、QA 合格（-14.0 LUFS、-1.3 dBFS）。耳と目の確認はオーナー待ち |

テーマごとの図はシーンファイルの中で関数にして書く（例：`olbers()`、`wave()`）。エンジンに足すのは、2 本以上で使う物だけ（`plate`、`pin`、`count` はこうして足した）。

---

## 17. 未検証・制限

- 音（曲・効果音・ナレーションの速さ）は数値で調整しており、耳での確認はオーナー頼み。
- 書き出しは 1 本約 3 分（コマ約 90 秒＋作曲約 60 秒＋エンコード）。机が大きいほどコマが重くなる。
- 生成画像の質は毎回ぶれる。指示文で絞り、届いた物を目で選ぶ。
- 月の画像上限（40 枚・3 ドル）は仮の値。


---

# 全コード

## `promos/vox-shorts/engine/desk.js`

```js
/* "Desk" collage engine (1080x1920): one large desk of paper pieces, a camera that travels from area to area, and a
   final pull-back over the whole desk. Pieces are placed by hand: lifted (long soft shadow), carried in stepped
   stop-motion (12 fps), set down (shadow tightens, tiny settle). Typography: serif headline with a hand-drawn underline,
   subtitles as ink on paper. Same contract as engine.js: window.__film.seek(t), .events (SFX), .grid (beats). */
(function () {
  const C = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const EO = x => 1 - (1 - x) ** 3, EI = x => x < .5 ? 4 * x * x * x : 1 - ((-2 * x + 2) ** 3) / 2;
  const L = (a, b, f) => a + (b - a) * f;
  let seed = 23; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const $ = id => document.getElementById(id);
  const tf = (e, s) => { e.style.transform = s; };
  const AW = 1080, AH = 1920, BEAT = 60 / 100, STEP = 1 / 12;
  const INK = '#1B1B1B', PAPER = '#EFE8D8', RED = '#C8402A', TEAL = '#2F5D7C';
  let uid = 0;

  function deckle(w, h, j = 6, st = 16) {   /* torn / deckled outline */
    const p = [];
    for (let x = 0; x <= w; x += st) p.push([x, (rnd() - .5) * j]);
    for (let y = 0; y <= h; y += st) p.push([w + (rnd() - .5) * j, y]);
    for (let x = w; x >= 0; x -= st) p.push([x, h + (rnd() - .5) * j]);
    for (let y = h; y >= 0; y -= st) p.push([(rnd() - .5) * j, y]);
    return 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z';
  }
  function wobble(x0, y0, x1, y1, amp = 2.2, n = 9) {   /* hand-drawn stroke */
    let d = `M${x0.toFixed(1)} ${y0.toFixed(1)}`;
    for (let i = 1; i <= n; i++) { const f = i / n; d += `L${L(x0, x1, f).toFixed(1)} ${(L(y0, y1, f) + (rnd() - .5) * amp + Math.sin(f * 3.1) * amp * .6).toFixed(1)}`; }
    return d;
  }
  function loop(cx, cy, rx, ry) {   /* hand-drawn ellipse that overshoots its start */
    let d = '';
    for (let i = 0; i <= 40; i++) { const a = -0.4 + i / 40 * (Math.PI * 2 + .55), w = 1 + (rnd() - .5) * .05; d += (i ? 'L' : 'M') + (cx + rx * w * Math.cos(a)).toFixed(1) + ' ' + (cy + ry * w * Math.sin(a) + i * .18).toFixed(1); }
    return d;
  }
  const H = {
    INK, PAPER, RED, TEAL, deckle, wobble, loop,
    print(src, w, h, o = {}) {   /* a printed photo on paper with a deckled edge */
      const id = 'dk' + (uid++), b = o.border ?? 14;
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible"><defs><clipPath id="${id}"><rect x="${b}" y="${b}" width="${w - 2 * b}" height="${h - 2 * b}"/></clipPath></defs>
        <path d="${deckle(w, h, 5)}" fill="#F6F1E4"/><g clip-path="url(#${id})"><image href="${src}" x="${b}" y="${b}" width="${w - 2 * b}" height="${h - 2 * b}" preserveAspectRatio="${o.fit || 'xMidYMid'} slice"/></g>
        ${o.caption ? `<text x="${b}" y="${h + 30}" font-family="IBM Plex Mono" font-size="19" letter-spacing="1.5" fill="#4A4A4A">${o.caption}</text>` : ''}</svg>`;
    },
    sheet(inner, w, h, o = {}) {   /* a sheet of paper carrying vector content */
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible"><path d="${deckle(w, h, o.j ?? 4)}" fill="${o.fill || '#F6F1E4'}"/>${inner}</svg>`;
    },
    tape(w = 150, h = 44) {
      const id = 'tp' + (uid++);
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible"><defs><filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${uid}"/><feColorMatrix values="0 0 0 0 .93  0 0 0 0 .89  0 0 0 0 .78  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>
        <path d="M6 2 L${w - 4} 0 L${w - 9} ${h * .3} L${w} ${h * .55} L${w - 6} ${h} L4 ${h - 2} L9 ${h * .6} L0 ${h * .35}Z" fill="rgba(236,228,205,.78)"/>
        <path d="M6 2 L${w - 4} 0 L${w - 9} ${h * .3} L${w} ${h * .55} L${w - 6} ${h} L4 ${h - 2} L9 ${h * .6} L0 ${h * .35}Z" fill="#fff" filter="url(#${id})"/></svg>`;
    },
    hand(text, size = 44, color = RED, rot = -3) { return `<div class="hand" style="font-size:${size}px;color:${color};transform:rotate(${rot}deg)">${text}</div>`; },
    /* ocean hatching, land paper, red-brown graticule, double-rule frame with ticks: an engraved atlas look */
    mapDefs(id) {
      return `<pattern id="${id}h" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0 4.5H9" stroke="${TEAL}" stroke-width="1" opacity=".42"/></pattern>
        <pattern id="${id}d" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="4" cy="4" r="1.6" fill="#7A1E10" opacity=".35"/></pattern>
        <pattern id="${id}t" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 3.5H7" stroke="${TEAL}" stroke-width="1.6" opacity=".75"/></pattern>`;
    },
    map(w, h, proj, G, o = {}) {
      const path = d3.geoPath(proj), id = o.id || ('mp' + (uid++)), m = 26;
      let ticks = '';
      for (let x = m; x <= w - m; x += 24) ticks += `<rect x="${x}" y="${m - 10}" width="12" height="6" fill="${(x / 24) % 2 ? INK : 'none'}" stroke="${INK}" stroke-width=".8"/><rect x="${x}" y="${h - m + 4}" width="12" height="6" fill="${(x / 24) % 2 ? INK : 'none'}" stroke="${INK}" stroke-width=".8"/>`;
      return `<defs>${H.mapDefs(id)}<clipPath id="${id}c"><rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}"/></clipPath></defs>
        <path d="${deckle(w, h, 4)}" fill="#F3EDDF"/>
        <g clip-path="url(#${id}c)"><rect width="${w}" height="${h}" fill="#E6E6DA"/><rect width="${w}" height="${h}" fill="url(#${id}h)"/>
        <path d="${path(d3.geoGraticule10())}" fill="none" stroke="#A4543A" stroke-width=".7" stroke-dasharray="2 4" opacity=".8"/>
        <path d="${path(G.noAntarctica())}" fill="#F2EAD3" stroke="#3A3328" stroke-width=".9" stroke-linejoin="round"/>${o.inner || ''}</g>
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="${INK}" stroke-width="2.2"/><rect x="${m - 6}" y="${m - 6}" width="${w - 2 * m + 12}" height="${h - 2 * m + 12}" fill="none" stroke="${INK}" stroke-width=".8"/>${ticks}`;
    },
    leader(x0, y0, x1, y1, title, sub, o = {}) {   /* dot, thin rule, label: no boxes */
      const al = o.align || (x1 >= x0 ? 'start' : 'end'), dx = al === 'start' ? 10 : -10;
      return `<g id="${o.id || ''}" opacity="0"><circle cx="${x0}" cy="${y0}" r="5" fill="${INK}"/><path d="M${x0} ${y0}L${x1} ${y1}" stroke="${INK}" stroke-width="1.4"/>
        <text x="${x1 + dx}" y="${y1 - 6}" text-anchor="${al}" font-family="IBM Plex Mono" font-weight="600" font-size="20" letter-spacing="2" fill="${o.color || INK}" style="paint-order:stroke;stroke:#F2EAD3;stroke-width:5px">${title}</text>
        ${sub ? `<text x="${x1 + dx}" y="${y1 + 26}" text-anchor="${al}" font-family="Noto Sans JP" font-weight="700" font-size="28" fill="${INK}" style="paint-order:stroke;stroke:#F2EAD3;stroke-width:6px">${sub}</text>` : ''}</g>`;
    },

    /* ---------- generic components (any theme). Each returns markup for s.piece(); ids are for s.show/s.draw ---------- */
    mono(x, y, text, o = {}) { return `<text ${o.id ? `id="${o.id}" ` : ''}x="${x}" y="${y}" text-anchor="${o.anchor || 'start'}" font-family="IBM Plex Mono" font-weight="${o.weight || 600}" font-size="${o.size || 19}" letter-spacing="${o.ls ?? 3}" fill="${o.color || INK}">${text}</text>`; },
    serif(x, y, text, o = {}) { return `<text ${o.id ? `id="${o.id}" ` : ''}x="${x}" y="${y}" text-anchor="${o.anchor || 'start'}" font-family="Shippori Mincho B1" font-weight="${o.weight || 800}" font-size="${o.size || 48}" letter-spacing="${o.ls ?? 0}" fill="${o.color || INK}">${text}</text>`; },
    sans(x, y, text, o = {}) { return `<text ${o.id ? `id="${o.id}" ` : ''}x="${x}" y="${y}" text-anchor="${o.anchor || 'start'}" font-family="Noto Sans JP" font-weight="${o.weight || 700}" font-size="${o.size || 26}" fill="${o.color || INK}">${text}</text>`; },
    rule(x0, x1, y, double = false) { return `<path d="M${x0} ${y}H${x1}${double ? `M${x0} ${y + 5}H${x1}` : ''}" stroke="${INK}" stroke-width="1.1"/>`; },
    /* one big number with a label above and a computation note below, e.g. 14 倍 */
    numeral({ label, value, unit = '', note = '', w = 380, h = 320, color = INK, id = '' }) {
      /* value and unit share one <text>: the unit always sits right after the number, whatever its width; s.count targets the value tspan */
      /* fit value + unit into the card: digits ~.6em (tight tracking), unit at .34 of the value size (CJK 1em, Latin .6em) */
      const em = str => [...String(str)].reduce((a, ch) => a + (/[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 1 : .6), 0);
      const fit = (w - 70) / (em(value) + (unit ? .34 * em(unit) + .06 : 0));
      const big = Math.min(210, (w - 60) / Math.max(1, String(value).length) * 1.55, fit);
      return H.sheet(`${H.sans(34, 62, label)}<text x="30" y="${(70 + big * .85).toFixed(1)}" font-family="Shippori Mincho B1" font-weight="800" fill="${color}">
        <tspan ${id ? `id="${id}"` : ''} font-size="${big.toFixed(1)}" letter-spacing="-6">${value}</tspan>${unit ? `<tspan font-size="${(big * .34).toFixed(1)}" dx="10" fill="${INK}">${unit}</tspan>` : ''}</text>
        ${H.rule(30, w - 30, h - 50)}${note ? H.mono(32, h - 22, note, { size: 17, ls: 1, weight: 500 }) : ''}`, w, h);
    },
    /* data column: header, rows (label | value), optional row y positions (to align with a map), foot formula */
    table({ id = 'tb', head = ['', ''], rows, w = 262, h = 720, ys = null, foot = '', valueSize = 48, emph = [] }) {
      const y0 = 130, step = (h - 200) / Math.max(1, rows.length - 1);
      const body = rows.map((r, i) => { const y = ys ? ys[i] : y0 + i * step; return `<g id="${id}-r${i}" opacity="0">${H.mono(26, y + 10, r[0], { size: 22, ls: 1 })}
        ${H.serif(w - 26, y + 16, r[1], { anchor: 'end', size: valueSize, color: emph.includes(i) ? RED : INK })}<path d="M26 ${y + 30}H${w - 26}" stroke="${INK}" stroke-width=".8"/></g>`; }).join('');
      return H.sheet(`${H.mono(26, 58, head[0], { size: 17 })}${H.sans(w - 26, 58, head[1], { anchor: 'end', size: 20 })}${H.rule(26, w - 26, 72, true)}${body}${foot ? H.mono(26, h - 30, foot, { size: 16, ls: 0, weight: 500, color: '#555' }) : ''}`, w, h);
    },
    /* two areas as squares whose sides are in the ratio sqrt(a/b): exact visual of a size ratio */
    squares({ title, a, b, w = 760, h = 330, side = 230 }) {
      const g = side / Math.sqrt(a.value / b.value), base = h - 30;
      return H.sheet(`<defs>${H.mapDefs('sq' + (uid++))}</defs>${H.sans(40, 54, title, { size: 24 })}
        <rect x="40" y="${base - side}" width="${side}" height="${side}" fill="${a.fill || `url(#sq${uid - 1}t)`}" stroke="${a.color || TEAL}" stroke-width="2.5"/>
        <rect x="${80 + side}" y="${base - g}" width="${g}" height="${g}" fill="${b.color || RED}"/>
        ${H.mono(100 + side + g, base - 40, b.label, { size: 18, ls: 2 })}${H.serif(100 + side + g, base - 8, b.ja, { size: 34, color: b.color || RED })}
        ${H.mono(60 + side + 160, base - side + 24, a.label, { size: 18, ls: 2 })}${H.serif(60 + side + 160, base - side + 64, a.ja, { size: 34, color: a.color || TEAL })}`, w, h);
    },
    /* horizontal bars with direct labels; ids <id>-b<i> are scaleX-able rects (use s.grow) */
    bars({ id = 'br', title = '', items, w = 860, h = 460, max = null, unit = '' }) {
      const m = max ?? Math.max(...items.map(i => i.value)), x0 = 230, bw = w - x0 - 150, rh = (h - 110) / items.length;
      return H.sheet(`${title ? H.sans(40, 56, title, { size: 24 }) : ''}${items.map((it, i) => { const y = 90 + i * rh, len = bw * it.value / m;
        return `${H.sans(x0 - 18, y + rh * .5 + 9, it.label, { anchor: 'end', size: 26 })}<rect id="${id}-b${i}" x="${x0}" y="${y + rh * .18}" width="${len.toFixed(1)}" height="${(rh * .64).toFixed(1)}" fill="${it.color || (i === 0 ? RED : INK)}" style="transform-box:fill-box;transform-origin:left center;transform:scaleX(0)"/>
          ${H.serif(x0 + len + 14, y + rh * .5 + 14, it.text || (it.value + unit), { size: 36, color: it.color || (i === 0 ? RED : INK) })}`; }).join('')}`, w, h);
    },
    /* vertical timeline; ids <id>-e<i> */
    timeline({ id = 'tl', title = '', events, w = 560, h = 900 }) {
      const y0 = title ? 120 : 70, step = (h - y0 - 60) / Math.max(1, events.length - 1);
      return H.sheet(`${title ? H.sans(40, 64, title, { size: 24 }) : ''}<path d="M86 ${y0}V${y0 + step * (events.length - 1)}" stroke="${INK}" stroke-width="2"/>
        ${events.map((e, i) => { const y = y0 + i * step; return `<g id="${id}-e${i}" opacity="0"><circle cx="86" cy="${y}" r="${e.key ? 13 : 9}" fill="${e.key ? RED : INK}"/>
          ${H.mono(120, y - 10, e.date, { size: 20, ls: 2, color: e.key ? RED : INK })}${H.sans(120, y + 26, e.label, { size: 28 })}${e.sub ? H.sans(120, y + 60, e.sub, { size: 21, weight: 500, color: '#555' }) : ''}</g>`; }).join('')}`, w, h);
    },
    /* a document clipping: kicker, serif lines, optional note; underline a span with s.draw on '<id>-u' */
    clipping({ id = 'cl', kicker, lines, note = '', w = 880, h = 320, size = 39, underline = null }) {
      const ys = lines.map((_, i) => 160 + i * (size * 1.42));
      const u = underline ? `<path id="${id}-u" class="boil" d="${wobble(underline[0], ys[underline[2] || 0] + 14, underline[1], ys[underline[2] || 0] + 12, 3, 10)}" fill="none" stroke="${RED}" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>` : '';
      return H.sheet(`${H.mono(50, 66, kicker, { size: 19, ls: 5, color: '#555' })}${H.rule(50, w - 50, 86, true)}${lines.map((l, i) => H.serif(50, ys[i], l, { size, weight: 600 })).join('')}${u}${note ? H.mono(50, h - 26, note, { size: 16, ls: 1, weight: 500, color: '#555' }) : ''}`, w, h);
    },
    /* a dark printed plate (night sky, blueprint, X-ray): paper border, deep ink-blue field; draw on it in PAPER / light colours */
    plate(inner, w, h, o = {}) {
      const id = 'pl' + (uid++), b = o.border ?? 14;
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible"><defs><clipPath id="${id}"><rect x="${b}" y="${b}" width="${w - 2 * b}" height="${h - 2 * b}"/></clipPath>
        <pattern id="${id}n" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3" cy="3" r=".9" fill="#fff" opacity=".05"/></pattern></defs>
        <path d="${deckle(w, h, 5)}" fill="#F6F1E4"/><g clip-path="url(#${id})"><rect width="${w}" height="${h}" fill="${o.fill || '#15233A'}"/><rect width="${w}" height="${h}" fill="url(#${id}n)"/>${inner}</g></svg>`;
    },
    /* a map pin with a dot-and-rule label; id for s.show */
    pin(x, y, { id = '', title = '', sub = '', side = 'right', len = 60 } = {}) {
      const dx = side === 'right' ? len : -len;
      return `<g id="${id}" opacity="0"><path d="M${x} ${y}L${x - 11} ${y - 22}A13 13 0 1 1 ${x + 11} ${y - 22}Z" fill="${RED}" stroke="#F6F1E4" stroke-width="2.5"/><circle cx="${x}" cy="${y - 29}" r="4.5" fill="#F6F1E4"/>
        <path d="M${x + (side === 'right' ? 14 : -14)} ${y - 29}H${x + dx}" stroke="${INK}" stroke-width="1.4"/>
        <text x="${x + dx + (side === 'right' ? 10 : -10)}" y="${y - 34}" text-anchor="${side === 'right' ? 'start' : 'end'}" font-family="IBM Plex Mono" font-weight="600" font-size="19" letter-spacing="2" fill="${RED}" style="paint-order:stroke;stroke:#F2EAD3;stroke-width:5px">${title}</text>
        ${sub ? `<text x="${x + dx + (side === 'right' ? 10 : -10)}" y="${y - 4}" text-anchor="${side === 'right' ? 'start' : 'end'}" font-family="Noto Sans JP" font-weight="700" font-size="26" fill="${INK}" style="paint-order:stroke;stroke:#F2EAD3;stroke-width:6px">${sub}</text>` : ''}</g>`;
    },
    tab(en, ja, w = 300) { return H.sheet(`${H.mono(22, 34, en, { size: 17 })}${H.sans(22, 66, ja, { size: 24 })}`, w, 84); },
    sticky(lines, w = 330, h = 250, color = '') { return `<div class="sticky ${color}" style="width:${w}px;height:${h}px"><i></i>${lines.map(([t, s, wt]) => `<div style="font-size:${s}px;font-weight:${wt || 900}">${t}</div>`).join('')}</div>`; },
    stamp(text, color = RED, size = 54) { return `<div class="stamp" style="color:${color};border-color:${color};font-size:${size}px">${text}</div>`; },
    arrow(x0, y0, x1, y1, color = RED) {
      const a = Math.atan2(y1 - y0, x1 - x0), hx = (d) => [x1 - 18 * Math.cos(a + d), y1 - 18 * Math.sin(a + d)];
      const mx = (x0 + x1) / 2 - (y1 - y0) * .18, my = (y0 + y1) / 2 + (x1 - x0) * .18, [ax, ay] = hx(.5), [bx, by] = hx(-.5);
      return `<svg width="1" height="1" style="overflow:visible;position:absolute;left:0;top:0"><path class="boil" d="M${x0} ${y0}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x1} ${y1}M${ax.toFixed(1)} ${ay.toFixed(1)}L${x1} ${y1}L${bx.toFixed(1)} ${by.toFixed(1)}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    },
    ring(w, h, color = RED) { return `<svg width="${w}" height="${h}" style="overflow:visible"><path class="boil" d="${loop(w / 2, h / 2, w / 2 - 6, h / 2 - 6)}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"/></svg>`; },
    cover({ kicker, lines, note = '', w = 860, h = 980 }) {   /* h 980 at y 420 keeps the note above the subtitle band */
      const ys = lines.map((_, i) => 330 + i * 170);
      return H.sheet(`${H.mono(70, 110, kicker, { size: 22, ls: 5 })}${H.rule(70, w - 70, 132)}${lines.map((l, i) => H.serif(64, ys[i], l, { size: 150 })).join('')}
        <path d="${wobble(70, ys[ys.length - 1] + 30, 520, ys[ys.length - 1] + 26, 4, 12)}" fill="none" stroke="#FFD84A" stroke-width="40" opacity=".9" style="mix-blend-mode:multiply"/>
        ${note ? H.mono(70, h - 60, note, { size: 20, ls: 1, weight: 500, color: '#555' }) : ''}`, w, h);
    },
  };

  const S = { def: null, T: null, scenes: [], pieces: [], anims: [], events: [], draws: [], shows: [], boil: [], puns: [] };
  const BT = () => S.def.style === 'beat';
  const MO = () => S.def.motion || 1;   /* camera energy: 1 = standard beat style, 2 = "グワングワン" */
  const backOut = u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
  function sceneTimes() {
    const lines = S.T.lines, defs = S.def.scenes;
    if (BT()) {   /* beat style: one global grid from t = 0; every cut lands on a beat (floor, so the picture leads the voice) */
      const B = 60 / (S.def.bpm || 92), t0b = [];
      defs.forEach((d, i) => { const raw = i === 0 ? 0 : Math.floor((lines[d.line][0] - .12) / B) * B; t0b.push(i === 0 ? 0 : Math.max(raw, t0b[i - 1] + 2 * B)); });
      return defs.map((d, i) => { const t0 = t0b[i], t1 = i < defs.length - 1 ? t0b[i + 1] : S.T.D;
        return { t0, t1, bars: (t1 - t0) / B / 4, beats: Math.max(1, Math.round((t1 - t0) / B)), beat: B, idx: i, area: d.area }; });
    }
    const t0s = defs.map((d, i) => i === 0 ? 0 : Math.max(0, lines[d.line][0] - .12));
    return defs.map((d, i) => {
      const t0 = t0s[i], t1 = i < defs.length - 1 ? t0s[i + 1] : S.T.D;
      const B0 = S.def.bpm ? 60 / S.def.bpm : BEAT, beats = Math.max(4, Math.round((t1 - t0) / B0)), beat = (t1 - t0) / beats;
      return { t0, t1, bars: beats / 4, beats, beat, idx: i, area: d.area };
    });
  }
  const sceneAt = t => S.scenes.find(s => t >= s.t0 && t < s.t1) || S.scenes[S.scenes.length - 1];
  const GB = () => 60 / (S.def.bpm || 92);
  /* beat style: everything is forced onto the global eighth-note grid (div 2) or the beat (div 1) */
  function snapG(t, div = 2) { const q = GB() / div; return Math.round(t / q) * q; }
  function snap(t, tol = .16) { if (BT()) return snapG(t, 2); const s = sceneAt(t), q = s.beat / 2, k = Math.round((t - s.t0) / q), ts = s.t0 + k * q; return Math.abs(ts - t) <= tol ? ts : t; }
  function ev(type, t, o = {}) {
    /* beat style: one sound per type per instant (ten bars popping together = one pop, not ten stacked) */
    if (BT() && S.events.some(e => e.type === type && Math.abs(e.t - t) < .02)) return;
    S.events.push({ type, t: +t.toFixed(3), gain: o.gain ?? 1, pan: o.pan ?? 0, dur: o.dur ?? 0 }); }
  const panOf = x => C((x - 540) / 540, -1, 1) * .55;

  function makeScene(sc) {
    const ox = sc.area[0] * AW, oy = sc.area[1] * AH;
    return {
      t0: sc.t0, t1: sc.t1, beat: sc.beat, ox, oy, snap,
      line: (i, off = 0) => S.T.lines[i][0] + off,
      lineEnd: (i, off = 0) => S.T.lines[i][1] + off,
      piece(html, o = {}) {
        const el = document.createElement('div'); el.className = 'piece'; el.innerHTML = html;
        const bx = o.area ? o.area[0] * AW : ox, by = o.area ? o.area[1] * AH : oy;
        el.style.left = (bx + (o.x || 0)) + 'px'; el.style.top = (by + (o.y || 0)) + 'px';
        $('desk').appendChild(el);
        const t = snap(o.at ?? sc.t0 + .2);
        const p = { el, t, rot: o.rot || 0, mode: o.mode || 'place', from: o.from || [70, -110], z: o.z || 0, shadow: o.shadow !== false };
        if (o.z) el.style.zIndex = o.z;
        S.pieces.push(p);
        if (t > sc.t1 - .3) console.error(`late piece at ${t.toFixed(2)} s, scene ends ${sc.t1.toFixed(2)} s`);
        const pan = panOf((o.x || 0) + (o.w || 400) / 2);
        if (o.sfx !== false) {
          if (p.mode === 'place' && BT()) { ev('swish', t + GB() / 2 - .2, { pan, gain: o.light ? .5 : .8 }); ev('thud', t + GB() / 2, { pan, gain: o.light ? .5 : .85 }); }
          else if (p.mode === 'place') { ev('slide', t - .04, { pan, gain: o.light ? .5 : .85 }); ev('drop', t + .46, { pan, gain: o.light ? .45 : .9 }); }
          else if (BT() && p.mode !== 'write') ev('pop', t, { pan, gain: .7 });
          else if (p.mode === 'tape') ev('slap', t, { pan, gain: .55 });
          else if (p.mode === 'write') ev('pen', t, { pan, dur: o.dur || .6, gain: .8 });
          else ev('pin', t, { pan, gain: .7 });
        }
        return el;
      },
      tape(x, y, rot, at, w = 150) { return this.piece(H.tape(w), { x, y, rot, at, mode: 'tape', shadow: false, z: 5 }); },
      draw(el, at, dur, o = {}) { const t = snap(at); if (t > sc.t1 - .15) console.error(`late draw at ${t.toFixed(2)}`); if (BT()) dur = Math.max(.5, Math.round(dur / (GB() / 2))) * GB() / 2; S.draws.push({ el, t, dur }); if (o.sfx !== false) ev(o.sfx || 'pen', t, { dur, gain: o.gain ?? .9 }); return t; },
      show(el, at, o = {}) { const t = snap(at); if (t > sc.t1 - .15) console.error(`late show at ${t.toFixed(2)}`); S.shows.push({ el, t, d: o.d ?? .3 }); if (o.sfx || (BT() && o.sfx !== false)) ev(o.sfx || 'pop', t, { gain: o.gain ?? (o.sfx ? .8 : .45) }); return t; },
      sfx(type, at, o = {}) { ev(type, o.raw ? at : snap(at), o); },
      anim(fn) { S.anims.push(fn); },
      /* beat style: a big word slammed onto the screen (screen coordinates, not the desk) */
      punch(text, at, o = {}) {
        const t = o.style === 'hold' ? at : snapG(at, 1), el = document.createElement('div'); el.className = 'pun' + (o.cls ? ' ' + o.cls : '');
        const sz = o.size || 150, col = o.color || INK;   /* ink by default; red only when asked (owner 2026-12-11: too much red text) */
        el.innerHTML = `<span class="o" style="font-size:${sz}px">${text}</span><span class="f" style="font-size:${sz}px;color:${col}">${text}</span>`;
        $('pun').appendChild(el);
        const p = { el, t, dur: o.dur || 1.2, x: o.x ?? 540, y: o.y ?? 900, rot: o.rot ?? (S.puns.length % 2 ? 4 : -4), style: o.style || 'slam', veil: o.veil === true ? .88 : (+o.veil || 0) };   /* veil: true = .88, or a number (e.g. .5 keeps the photo visible behind the question) */
        S.puns.push(p);
        if (p.style === 'hold') { p.dur = Math.max(1, Math.round((o.dur || 1.6) / GB())) * GB(); if (o.sfx !== false) { ev('hit', t, { gain: .8 }); ev('swish', t + p.dur - .2, { gain: .9 }); } }   /* cold open: on screen from frame 0, flies off on a beat */
        else if (o.sfx !== false) ev(o.sfx || (p.style === 'pop' ? 'pop' : 'hit'), t, { gain: o.gain ?? .9 });
        return t;
      },
      /* animated number: from -> to with ease-out, formatted (default thousands separator + suffix), soft ticks while it runs */
      count(el, { from = 0, to, at, dur = 2.5, suffix = '', fmt = null, ticks = 12 }) {
        const t = snap(at); if (t > sc.t1 - .3) console.error(`late count at ${t.toFixed(2)}`);
        if (BT()) { const q = GB() / 4; dur = Math.max(2, Math.round(dur / GB())) * GB(); for (let k = 0; k < Math.round(dur / q); k++) ev('tick', t + k * q, { gain: .5 + .4 * k * q / dur }); ev('thud', t + dur, { gain: .7 }); }   /* ticks on sixteenths, lands on a beat */
        else for (let k = 0; k < ticks; k++) ev('tick', t + dur * (1 - (1 - k / ticks) ** 1.6), { gain: .8 });
        S.anims.push(tt => { const p = C((tt - t) / dur), v = L(from, to, 1 - (1 - p) ** 1.6), txt = fmt ? fmt(v) : Math.round(v).toLocaleString('en-US') + suffix; if (el.textContent !== txt) el.textContent = txt; });
        return t;
      },
      grow(el, at, dur = .6, o = {}) { const t = snap(at); if (el instanceof SVGElement) { el.style.transformBox = 'fill-box'; el.style.transformOrigin = '0% 50%'; }   /* grow from the bar's own left end, not the sheet's */ if (BT()) dur = Math.max(1, Math.round(dur / GB())) * GB(); if (o.sfx !== false) ev(o.sfx || (BT() ? 'swish' : 'slide'), BT() ? Math.max(0, t + dur - .2) : t, { gain: o.gain ?? .5 }); if (BT()) ev('thud', t + dur, { gain: .5 });
        S.anims.push(tt => { const u = C((tt - t) / dur); el.style.transform = `scaleX(${(BT() ? backOut(u) : EO(u)).toFixed(4)})`; }); return t; },
    };
  }

  function camAt(t) {
    const i = S.scenes.indexOf(sceneAt(t)), sc = S.scenes[i];
    const pos = s => [s.area[0] * AW, s.area[1] * AH];
    let [x, y] = pos(sc), s = 1, r = 0;
    const wa = BT() ? .22 : .45, wb = BT() ? .16 : .3;
    if (i > 0) {   /* travel from the previous area: starts .45 s before the cut, lands .3 s after (beat: .22 / .16) */
      const a = sc.t0 - wa, b = sc.t0 + wb;
      if (t < b) { const f = EI(C((t - a) / (b - a))), [px, py] = pos(S.scenes[i - 1]); x = L(px, x, f); y = L(py, y, f); s = 1 - .07 * MO() * Math.sin(Math.PI * f); r = .8 * MO() * Math.sin(Math.PI * f) * (x > px ? 1 : -1); }
    }
    if (i < S.scenes.length - 1) {
      const nx = S.scenes[i + 1], a = nx.t0 - wa;
      if (t >= a) { const f = EI(C((t - a) / (wa + wb))), [qx, qy] = pos(nx); x = L(x, qx, f); y = L(y, qy, f); s = 1 - .07 * MO() * Math.sin(Math.PI * f); r = .8 * MO() * Math.sin(Math.PI * f) * (qx > x ? 1 : -1); }
    }
    if (BT()) {   /* bump on the kicks the music actually plays (eighths 0 and 3 of each bar), a small tilt on the snares (2 and 6) */
      const q = GB() / 2, e = Math.floor(t / q);
      for (let k = 0; k < 8; k++) { const ek = e - k, m = ((ek % 8) + 8) % 8; if (m === 0 || m === 3) { s *= 1 + .03 * MO() * Math.exp(-(t - ek * q) / .09); break; } }
      for (let k = 0; k < 8; k++) { const ek = e - k, m = ((ek % 8) + 8) % 8; if (m === 2 || m === 6) { r += (m === 2 ? .5 : -.5) * MO() * Math.exp(-(t - ek * q) / .07); break; } }
      if (MO() > 1) for (const p of S.puns) { const u = t - p.t; if (p.style !== 'hold' && u >= 0 && u < .6) { s *= 1 + .045 * (MO() - 1) * Math.exp(-u / .12); r += 1.1 * (MO() - 1) * Math.sin(u * 42) * Math.exp(-u / .1); } }   /* motion > 1: the camera punches in when a word slams */
    }
    const o = S.def.outro;
    if (o) {   /* pull back over the whole desk */
      const f = EI(C((t - S.outroAt) / o.dur));
      const cols = S.def.desk[0], rows = S.def.desk[1], fs = Math.min(1080 / (cols * AW), 1920 / (rows * AH)) * (o.fit || .94);
      const cx = cols * AW / 2 - AW / 2, cy = rows * AH / 2 - AH / 2;
      x = L(x, cx, f); y = L(y, cy, f); s = L(s, fs, f); r = L(r, 0, f);
    }
    return { x, y, s, r };
  }

  function seek(t) {
    const sc = sceneAt(t), def = S.def.scenes[S.scenes.indexOf(sc)];
    const cam = camAt(t);
    tf($('desk'), `translate(540px,960px) rotate(${cam.r.toFixed(3)}deg) scale(${cam.s.toFixed(4)}) translate(${(-cam.x - 540).toFixed(1)}px,${(-cam.y - 960).toFixed(1)}px)`);
    const fr = Math.round(t * 30);
    tf($('grain'), `translate(${(fr * 37) % 64 - 32}px,${(fr * 53) % 64 - 32}px)`);
    const ts = BT() ? t : Math.floor(t / STEP) * STEP;   /* stop-motion clock for hand-placed paper (beat: smooth) */
    for (const p of S.pieces) {
      const vis = t >= p.t - .001; p.el.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) continue;
      if (p.mode === 'place' && BT()) {
        const q = GB() / 2, u = C((t - p.t) / q), f = backOut(u), lift = 1 - EO(C((t - p.t - q * .55) / (q * .6)));
        tf(p.el, `translate(${((1 - f) * p.from[0] * 1.6).toFixed(1)}px,${((1 - f) * p.from[1] * 1.6).toFixed(1)}px) rotate(${(p.rot + (1 - f) * 9).toFixed(2)}deg) scale(${(1 + .06 * lift).toFixed(4)})`);
        if (p.shadow) p.el.style.filter = `drop-shadow(${(3 + 16 * lift).toFixed(1)}px ${(5 + 26 * lift).toFixed(1)}px ${(3 + 14 * lift).toFixed(1)}px rgba(40,30,15,${(.34 - .12 * lift).toFixed(2)})) drop-shadow(0 1px 1px rgba(40,30,15,.25))`;
      } else if (p.mode === 'place') {
        const u = C((ts - p.t) / .5), f = EO(u), lift = 1 - EO(C((ts - p.t - .3) / .25));
        const settle = u >= 1 ? 0 : Math.sin(u * Math.PI * 2) * (1 - u) * .8;
        tf(p.el, `translate(${((1 - f) * p.from[0]).toFixed(1)}px,${((1 - f) * p.from[1]).toFixed(1)}px) rotate(${(p.rot + (1 - f) * 5 + settle).toFixed(2)}deg) scale(${(1 + .035 * lift).toFixed(4)})`);
        if (p.shadow) p.el.style.filter = `drop-shadow(${(3 + 16 * lift).toFixed(1)}px ${(5 + 26 * lift).toFixed(1)}px ${(3 + 14 * lift).toFixed(1)}px rgba(40,30,15,${(.34 - .12 * lift).toFixed(2)})) drop-shadow(0 1px 1px rgba(40,30,15,.25))`;
      } else {
        const u = C((t - p.t) / (BT() ? .16 : .22));
        p.el.style.opacity = u.toFixed(3);
        tf(p.el, BT() && p.mode !== 'tape' ? `rotate(${p.rot}deg) scale(${(1.35 - .35 * backOut(u)).toFixed(4)})` : `rotate(${p.rot}deg) scale(${(1.06 - .06 * EO(u)).toFixed(4)})`);
        if (p.shadow && p.mode !== 'tape') p.el.style.filter = 'drop-shadow(2px 3px 3px rgba(40,30,15,.25))';
      }
    }
    for (const d of S.draws) { const p = C((t - d.t) / d.dur); d.el.style.strokeDashoffset = (1 - EO(p)).toFixed(4); d.el.style.visibility = p > 0 ? 'inherit' : 'hidden'; }
    for (const s of S.shows) {
      const u = C((t - s.t) / (BT() ? Math.min(s.d, .12) : s.d)); s.el.style.opacity = u.toFixed(3);
      if (BT() && !s.el.hasAttribute('transform')) { const v = C((t - s.t) / .22); s.el.style.transformBox = 'fill-box'; s.el.style.transformOrigin = '50% 50%'; s.el.style.transform = v >= 1 ? '' : `scale(${(.55 + .45 * backOut(v)).toFixed(4)})`; }
    }
    const bf = Math.floor(t * 8);   /* line boil on hand-drawn marks */
    S.boil.forEach((e, i) => { const a = Math.sin(bf * 12.9898 + i * 78.233) * 43758.5453; const j = (a - Math.floor(a)) - .5; e.setAttribute('transform', `translate(${(j * 1.6).toFixed(2)} ${(j * -1.2).toFixed(2)})`); });
    for (const fn of S.anims) fn(t, ts);
    let veil = 0;
    for (const p of S.puns) {   /* slam: 2.4x -> .92 -> 1 with a shake, out with a quick scale-up fade */
      const u = t - p.t, on = u >= 0 && u < p.dur; p.el.style.visibility = on ? 'visible' : 'hidden'; if (!on) continue;
      if (p.style === 'hold') {   /* cold open: full size from frame 0 (the feed decides in the first second), a beat bump, then off */
        const out = C((u - (p.dur - .2)) / .2), q = GB(), b = 1 + .04 * Math.exp(-((u % q)) / .09);
        tf(p.el, `translate(${p.x}px,${(p.y - 260 * EI(out)).toFixed(1)}px) translate(-50%,-50%) rotate(${p.rot}deg) scale(${(b * (1 + .5 * out)).toFixed(4)})`);
        p.el.style.opacity = (1 - out).toFixed(3); if (p.veil) veil = Math.max(veil, p.veil * (1 - out)); continue;
      }
      const ina = p.style === 'pop' ? 1.6 : 2.4, k = C(u / .14), sIn = u < .14 ? L(ina, .92, EO(k)) : L(.92, 1, EO(C((u - .14) / .1)));
      const out = C((u - (p.dur - .16)) / .16), sh = u < .22 ? Math.sin(u * 95) * 9 * (1 - u / .22) : 0;
      tf(p.el, `translate(${(p.x + sh).toFixed(1)}px,${p.y}px) translate(-50%,-50%) rotate(${p.rot}deg) scale(${(sIn * (1 + .3 * out)).toFixed(4)})`);
      p.el.style.opacity = (C(u / .05) * (1 - out)).toFixed(3);
    }
    $('veil').style.opacity = veil.toFixed(3);
    if (BT()) { const cut = S.scenes.find(s2 => s2.idx > 0 && t >= s2.t0 - .02 && t < s2.t0 + .12); $('flash').style.opacity = cut ? (.55 * (1 - C((t - cut.t0 + .02) / .14))).toFixed(3) : 0; }
    /* headline */
    const hd = def.head || ['', ''], key = S.scenes.indexOf(sc) + (t >= S.outroAt && S.def.outroHead ? 'o' : '');
    const H2 = t >= S.outroAt && S.def.outroHead ? S.def.outroHead : hd;
    if ($('h1').dataset.k !== key) {
      $('h1').dataset.k = key; $('h1').textContent = H2[0]; $('h2').innerHTML = H2[1];
      const u = $('h2').querySelector('u'), svg = $('ul');
      if (u) {   /* highlighter on the lower half of the keyword, laid under the ink (multiply) */
        const r = u.getBoundingClientRect(), b = $('hd').getBoundingClientRect(), hh = r.height, y = r.bottom - b.top - hh * .3;
        svg.innerHTML = `<path id="ulp" d="${wobble(r.left - b.left - 4, y + 2, r.right - b.left + 6, y - 2, 2.5, 14)}" fill="none" stroke="#FFD84A" stroke-width="${(hh * .42).toFixed(1)}" stroke-linecap="butt" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" opacity=".95"/>`;
      }
      else svg.innerHTML = '';
      $('hd').dataset.t0 = t >= S.outroAt && S.def.outroHead ? S.outroAt : sc.t0;
    }
    const h0 = +$('hd').dataset.t0, hend = t >= S.outroAt && S.def.outroHead ? S.T.D + 1 : sc.t1;
    if (BT()) [$('h1'), $('h2')].forEach((e, i) => { const u = C((t - h0 - .04 - i * .1) / .2), o = t > hend - .2 ? C((hend - t) / .2) : 1; e.style.opacity = (C(u * 3) * o).toFixed(3); tf(e, i ? `scale(${(1.7 - .7 * backOut(u)).toFixed(4)})` : `translateX(${((1 - EO(u)) * -80).toFixed(1)}px)`); });
    else [$('h1'), $('h2')].forEach((e, i) => { const p = EO(C((t - h0 - .12 - i * .14) / .45)), o = t > hend - .3 ? C((hend - t) / .3) : 1; e.style.opacity = (p * o).toFixed(3); tf(e, `translateY(${((1 - p) * 18).toFixed(1)}px)`); });
    const up = $('ulp'); if (up) { up.style.strokeDashoffset = (1 - EO(C((t - h0 - (BT() ? .25 : .65)) / (BT() ? .2 : .45)))).toFixed(3); up.style.opacity = (t > hend - .3 ? C((hend - t) / .3) : 1).toFixed(3); }
    /* subtitle */
    const ls = S.T.lines, li = ls.findIndex((l, i) => t >= l[0] - .05 && t < (ls[i + 1] ? ls[i + 1][0] - .05 : S.T.D));
    const st = li >= 0 && t < ls[li][1] + .5 ? S.def.subs[li] : '';
    if (BT()) {   /* each hand-broken line of the subtitle pops in when the voice reaches it; the newest one is marked */
      if ($('subt').dataset.k !== String(li) + st) {
        $('subt').dataset.k = String(li) + st;
        const parts = st ? st.split('\n') : [];
        $('subt').innerHTML = parts.map(x => `<span class="ck">${x}</span>`).join('');
        const n = parts.map(x => x.replace(/[、。「」？！\s]/g, '').length || 1), tot = n.reduce((a, b) => a + b, 0);
        let cum = 0; S.ck = parts.map((_, i) => { const at = ls[li][0] - .05 + (ls[li][1] - ls[li][0]) * cum / tot; cum += n[i]; return at; });
      }
      const cks = $('subt').querySelectorAll('.ck'), last = S.ck ? S.ck.filter(a => t >= a).length - 1 : -1;
      cks.forEach((c, i) => { const u = C((t - S.ck[i]) / .12); c.style.display = (u <= 0 || i < last - 1) ? 'none' : '';   /* only spoken lines, at most the last 2 on screen (no empty box waiting for later lines) */ c.style.transform = u >= 1 ? 'none' : `scale(${(1.25 - .25 * backOut(u)).toFixed(4)})`; c.classList.toggle('now', i === last); });
    } else if ($('subt').textContent !== st) $('subt').textContent = st;
    $('sub').style.opacity = st ? 1 : 0;
    $('foot').style.opacity = C((t - S.footAt) / .4);
  }

  function grain() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), im = g.createImageData(256, 256);
    for (let i = 0; i < im.data.length; i += 4) { const v = 96 + rnd() * 160; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); $('grain').style.backgroundImage = `url(${c.toDataURL()})`;
  }

  async function boot() {
    const def = S.def;
    $('stage').innerHTML = `<div id="desk" style="width:${def.desk[0] * AW}px;height:${def.desk[1] * AH}px"></div>
      <div id="hd"><div id="h1"></div><div id="h2"></div><svg id="ul" width="960" height="320" viewBox="0 0 960 320"></svg></div>
      <div id="sub"><span id="subt"></span></div><div id="foot"></div><div id="veil"></div><div id="pun"></div><div id="flash"></div><div id="grain"></div><div id="vig"></div>`;
    if (def.style === 'beat') $('stage').classList.add('beat');
    if (def.theme) $('stage').classList.add('th-' + def.theme);   /* format variations: kinetic / board / telop */
    if (def.deskColor) { $('desk').style.backgroundColor = def.deskColor; $('stage').style.background = def.deskColor; }
    if (def.paper) $('desk').style.backgroundImage = `radial-gradient(60% 40% at 30% 30%,rgba(255,255,255,.18),transparent 70%),radial-gradient(70% 50% at 80% 70%,rgba(120,90,50,.10),transparent 70%),url(${def.paper})`;
    $('desk').style.backgroundSize = `100% 100%,100% 100%,${AW}px ${AH}px`;
    S.T = await (await fetch(def.timing || 'timing.json', { cache: 'no-store' })).json();
    if (S.T.lines.length !== def.subs.length) throw new Error('timing/subs mismatch');
    S.scenes = sceneTimes();
    if (def.prepare) await def.prepare(H);
    S.outroAt = def.outro ? S.T.lines[S.T.lines.length - 1][1] + def.outro.after : 1e9;
    S.scenes.forEach((sc, i) => {
      if (i > 0 && BT()) { ev('swish', sc.t0 - .2, { gain: .9 }); ev('hit', sc.t0, { gain: .55 });   /* cuts sit on the global beat grid */ }
      else if (i > 0) { ev('whoosh', sc.t0 - .42, { gain: .75 }); }
      if (def.scenes[i].head && def.scenes[i].head[1].includes('<u>')) ev('marker', snap(sc.t0 + (BT() ? .25 : .65)), { dur: BT() ? .2 : .45, gain: .55 });
      def.scenes[i].build(makeScene(sc), H);
    });
    /* ids the engine looks up with $(): a scene element with the same id steals it (2026-12-13: hatch ids h1/h2 hid the headline) */
    for (const id of ['stage', 'desk', 'hd', 'h1', 'h2', 'ul', 'ulp', 'sub', 'subt', 'foot', 'veil', 'pun', 'flash', 'grain', 'vig'])
      if ($('desk').querySelector('#' + id)) console.error(`scene uses reserved id "${id}" (the engine's own element); rename it`);
    if (def.outro) ev('swell', S.outroAt - .6, { dur: 1.2, gain: .8 });
    if (def.hook != null) ev('boom', .2, { gain: .9 });
    if (BT()) ev('scratch', 0, { gain: .9 });
    $('foot').innerHTML = def.foot || '';
    S.footAt = def.outro ? S.outroAt + .3 : S.T.lines[S.T.lines.length - 1][0] + .6;
    S.boil = [...document.querySelectorAll('#desk .boil')];
    grain();
    await document.fonts.ready;
    await Promise.all([...document.images, ...document.querySelectorAll('image')].map(im => (im.complete || im.tagName === 'image') ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
    if (def.ready) await def.ready(H);
    S.events.sort((a, b) => a.t - b.t);
    window.__film = { seek, D: S.T.D, events: S.events, grid: S.scenes.map(s => ({ t0: s.t0, t1: s.t1, bars: s.bars, beats: s.beats, beat: s.beat, ...(def.style ? { style: def.style, bpm: def.bpm || 92 } : {}) })), missing: [...document.images].filter(i => !i.naturalWidth).map(i => i.src) };
  }
  window.DESK = { define(def) { S.def = def; boot().catch(e => { window.__initError = String(e.stack || e); }); }, H, C, EO, EI, L, rnd, $ };
})();
```

## `promos/vox-shorts/engine/desk.css`

```css
html,body{margin:0;background:#000}
#stage{position:relative;width:1080px;height:1920px;overflow:hidden;background:#E9E1CF;color:#1B1B1B}
#desk{position:absolute;left:0;top:0;transform-origin:0 0;background-repeat:no-repeat,no-repeat,repeat}
.piece{position:absolute;transform-origin:50% 50%;will-change:transform}
.piece svg{display:block}
#hd{position:absolute;left:72px;top:196px;width:960px;z-index:6}
#h1{font-family:'Shippori Mincho B1',serif;font-weight:600;font-size:50px;line-height:1.25;letter-spacing:.02em;white-space:nowrap}
#h2{font-family:'Shippori Mincho B1',serif;font-weight:800;font-size:96px;line-height:1.12;letter-spacing:-.01em;white-space:nowrap}
#h2 u{text-decoration:none}
#h2 em{font-style:normal;color:#C8402A}
#ul{position:absolute;left:0;top:0;overflow:visible;pointer-events:none;mix-blend-mode:multiply}
#sub{position:absolute;left:0;right:0;top:1452px;display:flex;justify-content:center;z-index:6;transition:none}
#sub span{font-family:'Zen Kaku Gothic New','Noto Sans JP',sans-serif;font-weight:700;font-size:44px;line-height:1.5;letter-spacing:.03em;font-feature-settings:"palt" 1;white-space:pre-line;line-break:strict;
  color:#141414;text-align:center;max-width:980px;padding:12px 30px 14px;background:#FFFFFF;box-shadow:0 3px 0 rgba(0,0,0,.10)}
#foot{position:absolute;left:72px;top:1600px;z-index:6;font-family:'IBM Plex Mono',monospace;font-weight:500;font-size:19px;letter-spacing:1px;line-height:1.6;color:#4A4A4A}
.hand{font-family:'Klee One',cursive;font-weight:600;white-space:nowrap;line-height:1.2}
#grain{position:absolute;inset:-64px;opacity:.09;pointer-events:none;mix-blend-mode:multiply;z-index:8}
#vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(125% 95% at 50% 45%,transparent 58%,rgba(70,50,25,.24));z-index:8}
/* Sticky note (paper): near-flat colour, paper fibre + mottle, glue strip at the top, slightly lifted bottom, soft cast shadow.
   No gradient sheen, no folded corner. Colours: add class y (default) / pink / blue / green / orange via H.sticky(..., color). */
.sticky{position:relative;box-sizing:border-box;padding:40px 18px 22px;display:flex;flex-direction:column;align-items:center;justify-content:center;
  font-family:'Klee One','Noto Sans JP',sans-serif;line-height:1.32;text-align:center;color:#2B2822;--c:#FBE87F;
  --noise:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' seed='4'/><feColorMatrix values='0 0 0 0 .45  0 0 0 0 .38  0 0 0 0 .2  0 0 0 .30 0'/></filter><rect width='100%' height='100%' filter='url(%23f)'/></svg>");
  --mottle:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.012 .02' numOctaves='3' seed='9'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 -.25'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>");
  background:var(--noise),var(--mottle),linear-gradient(180deg,rgba(255,255,255,.10) 0,rgba(255,255,255,0) 30%,rgba(120,90,0,.05) 100%),var(--c);
  background-blend-mode:multiply,soft-light,normal,normal;border-radius:1px 1px 2px 2px;
  box-shadow:0 .5px 0 rgba(255,255,255,.5) inset,0 1px 1.5px rgba(50,35,8,.35),0 9px 11px -5px rgba(50,35,8,.38),0 20px 24px -12px rgba(50,35,8,.30)}
.sticky.pink{--c:#F7BFC6}.sticky.blue{--c:#B0DAEE}.sticky.green{--c:#C6E2A6}.sticky.orange{--c:#FACB85}
.sticky::before{content:"";position:absolute;left:0;right:0;top:0;height:19%;background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(255,255,255,.05));border-bottom:1px solid rgba(110,80,0,.13);box-shadow:0 1px 0 rgba(255,255,255,.22)}
.sticky::after{content:"";position:absolute;left:0;right:0;bottom:0;height:22%;background:linear-gradient(180deg,rgba(90,60,0,0),rgba(90,60,0,.07) 70%,rgba(255,255,255,.10))}
.sticky i{position:absolute;left:5%;right:5%;bottom:-7px;height:16px;z-index:-1;background:radial-gradient(ellipse at 50% 0,rgba(40,28,8,.45),rgba(40,28,8,0) 70%);filter:blur(2.5px)}
.sticky div{position:relative;z-index:1;text-shadow:0 0 .6px rgba(43,40,34,.7);opacity:.94}
.stamp{font-family:'Shippori Mincho B1',serif;font-weight:800;border:6px double;padding:6px 26px;letter-spacing:.06em;white-space:nowrap;opacity:.88;mix-blend-mode:multiply}
/* beat style (def.style = 'beat'): punch words, cut flash, subtitle line pops */
#pun{position:absolute;inset:0;z-index:7;pointer-events:none}
.pun{position:absolute;left:0;top:0;transform-origin:50% 50%;white-space:pre;text-align:center;line-height:1.02;letter-spacing:-.02em;font-family:'Zen Kaku Gothic New','Noto Sans JP',sans-serif;font-weight:900;filter:drop-shadow(0 10px 0 rgba(27,27,27,.22))}
.pun .o{display:block;color:#fff;-webkit-text-stroke:22px #fff}
.pun .f{position:absolute;left:0;top:0;right:0}
.pun.ink .f{color:#1B1B1B}
#veil{position:absolute;inset:0;z-index:7;background:#F3ECDD;opacity:0;pointer-events:none}
#flash{position:absolute;inset:0;z-index:9;background:#fff;opacity:0;pointer-events:none}
.beat #sub #subt{font-size:44px;letter-spacing:.02em;display:inline-block}
.beat #subt .ck{display:block;width:fit-content;margin:0 auto;transform-origin:50% 60%;line-height:1.5;padding:0;box-shadow:none;background:none;max-width:none}
.beat #subt .ck.now{background:linear-gradient(transparent 58%,rgba(255,216,74,.9) 58%)}

/* telop: Japanese variety-show caption band (punch cls 'telop'; colour via o.color = band colour) */
.pun.telop .o{-webkit-text-stroke:0;color:transparent;padding:.08em .35em}
.pun.telop .f{color:#1B1B1B!important;background:#FFD84A;padding:.08em .35em;box-shadow:12px 12px 0 #1B1B1B;transform:skewX(-8deg)}
.pun.telop.red .f{background:#E5332A;color:#fff!important}
.pun.chalk .o{-webkit-text-stroke:0;color:transparent}
.pun.chalk .f{color:#F4F1E6!important;font-family:'Zen Kaku Gothic New',sans-serif;text-shadow:0 0 2px rgba(255,255,255,.5)}
.pun.chalk.yel .f{color:#F6D55C!important}

/* format themes (2026-12-13 variations) */
.th-kinetic #h1{font-family:'Zen Kaku Gothic New',sans-serif;font-weight:900;color:#1B1B1B}
.th-kinetic #h2{font-family:'Zen Kaku Gothic New',sans-serif;font-weight:900;color:#1B1B1B;font-size:92px}
.th-kinetic #foot{color:#1B1B1B}
.th-board #h1{font-family:'Klee One',sans-serif;font-weight:600;color:#E9E4D4}
.th-board #h2{font-family:'Klee One',sans-serif;font-weight:600;color:#F6D55C;font-size:90px}
.th-board #foot{color:#C9C4B4}
.th-board #grain{opacity:.35}
.th-telop #h1{font-family:'Zen Kaku Gothic New',sans-serif;font-weight:900;color:#fff;-webkit-text-stroke:10px #1B1B1B;paint-order:stroke fill}
.th-telop #h2{font-family:'Zen Kaku Gothic New',sans-serif;font-weight:900;color:#FFD84A;-webkit-text-stroke:14px #1B1B1B;paint-order:stroke fill;font-size:92px}
.th-telop #foot{color:#ddd}
.th-telop #ul{display:none}
```

## `promos/vox-shorts/engine/geo.js`

```js
/* Map helpers on Natural Earth 1:50m (world-atlas countries-50m.json, public domain) with d3-geo.
   rawPath() projects every vertex itself (no adaptive resampling), so two projections of one geometry have the same
   vertex list and can be morphed point by point. */
window.VOXGEO = {
  async load() {
    const topo = await (await fetch('../../vox-shorts/vendor/countries-50m.json')).json();
    this.topo = topo;
    this.countries = topojson.feature(topo, topo.objects.countries).features;
    return this;
  },
  byId(id) { return this.countries.find(f => +f.id === id); },
  noAntarctica() { return { type: 'FeatureCollection', features: this.countries.filter(f => +f.id !== 10) }; },
  rings(geom) { return geom.type === 'Polygon' ? geom.coordinates : geom.coordinates.flat(); },
  pts(geom, proj) { return this.rings(geom).map(r => r.map(p => proj(p))); },
  path(ptsRings) { return ptsRings.map(r => 'M' + r.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z').join(''); },
  lerpPts(A, B, f) { return A.map((r, i) => r.map((q, j) => [q[0] + (B[i][j][0] - q[0]) * f, q[1] + (B[i][j][1] - q[1]) * f])); },
  /* Africa = countries whose centroid lies in the continent box, minus the Arabian peninsula, the Levant and Malta. */
  africa() {
    const g = this.topo.objects.countries.geometries.filter(gm => {
      const f = this.byId(+gm.id); if (!f) return false;
      const [lon, lat] = d3.geoCentroid(f);
      return lon > -20 && lon < 52 && lat > -36 && lat < 35.5 && !(lon > 42 && lat > 12) && !(lon > 32 && lat > 30);
    });
    return topojson.merge(this.topo, g);
  },
};
```

## `promos/vox-shorts/render.cjs`

```js
// usage: node render.cjs <project> sheet t1,t2,...   stills -> promos/<project>/build/sheet
//        node render.cjs <project> frames [WORKERS]   all frames (30 fps) + events.json + grid.json -> promos/<project>/build
// Serves promos/ over http so a film can load ../../vox-shorts/engine, ../generated-images and timing.json.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), PORT = +(process.env.PORT || 8782), FPS = 30;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
const server = http.createServer((q, r) => {
  const p = path.normalize(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])));
  if (!p.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
});
const [proj, mode, arg] = process.argv.slice(2);
const OUT = path.join(ROOT, proj, 'build');
async function open(browser) {
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(`http://127.0.0.1:${PORT}/${proj}/${process.env.FILM || 'film'}/index.html`);
  await pg.waitForFunction('window.__film || window.__initError', null, { timeout: 120000 });
  const ie = await pg.evaluate('window.__initError'); if (ie) throw new Error(ie);
  return [pg, errs];
}
(async () => {
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  try {
    fs.mkdirSync(OUT, { recursive: true });
    if (mode === 'sheet') {
      const b = await chromium.launch(); const [pg, errs] = await open(b);
      const info = await pg.evaluate('({D:window.__film.D,missing:window.__film.missing,grid:window.__film.grid,events:window.__film.events.length})');
      const out = path.join(OUT, 'sheet'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
      for (const t of arg.split(',').map(Number)) { await pg.evaluate(t => window.__film.seek(t), t); await pg.screenshot({ path: `${out}/t${t.toFixed(2).replace('.', '_')}.png` }); }
      console.log(JSON.stringify(info), 'errors', errs.slice(0, 5)); await b.close();
    } else if (mode === 'frames') {
      const workers = +arg || 4;
      const b0 = await chromium.launch(); const [p0] = await open(b0);
      const meta = await p0.evaluate('({D:window.__film.D,events:window.__film.events,grid:window.__film.grid,missing:window.__film.missing})'); await b0.close();
      if (meta.missing.length) throw new Error('missing images: ' + meta.missing.join(', '));
      fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify(meta.events, null, 1));
      fs.writeFileSync(path.join(OUT, 'grid.json'), JSON.stringify(meta.grid, null, 1));
      const N = Math.ceil(meta.D * FPS), out = path.join(OUT, 'frames'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
      const t0 = Date.now();
      await Promise.all(Array.from({ length: workers }, async (_, w) => {
        const b = await chromium.launch(); const [pg, errs] = await open(b);
        for (let i = w; i < N; i += workers) { await pg.evaluate(t => window.__film.seek(t), i / FPS); await pg.screenshot({ path: `${out}/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 }); }
        if (errs.length) console.log('worker', w, 'errors', errs.slice(0, 3)); await b.close();
      }));
      fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify({ D: meta.D, N, fps: FPS }));
      console.log('frames', N, 'D', meta.D, 'events', meta.events.length, 'sec', ((Date.now() - t0) / 1000).toFixed(1));
    } else throw new Error('mode must be sheet or frames');
  } finally { server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
```

## `promos/vox-shorts/vox.py`

```python
#!/usr/bin/env python3
"""Vox-style shorts: timing, original score, sound design, mix and encode (no paid calls, no third-party audio).

  python3 vox.py timing <project>   narration/narration.wav -> film/timing.json (DP on character counts, lead trimmed)
  python3 vox.py audio  <project>   build/grid.json + build/events.json -> build/music.wav, build/sfx.wav, build/vo.wav, build/mix.wav
  python3 vox.py encode <project>   build/frames + build/mix.wav -> out/<project>.mp4

Score: an original, synthesized documentary cue in D minor (FM electric piano, warm pad, sub bass, soft ticks and a
low pulse). The film gives one tempo per scene so every scene is a whole number of bars: chords change on the cut,
pulses sit on the grid, intensity follows the scene index (intro, build, peak, resolve). Sound design: paper slides,
photo drops, sticky-note slaps, marker and pen strokes, pins, ticks, soft whooshes and one low hook boom, all
synthesized here and placed by the film's own event list (same snapped times as the visuals). Mix: narration first
(HPF, gentle compression, presence), music ducked ~10 dB under speech, SFX ~3 dB, shared reverb, -14 LUFS, TP -1.5 dB.
"""
import json
import math
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter, sosfilt

ROOT = Path(__file__).resolve().parents[1]
SR = 48000
LEAD, TAIL = 0.45, 2.4
RATE, GAP_MIN, GAP_MAX, LEAD_TIGHT = 1.07, 0.40, 0.60, 0.35   # narration tempo (see timing())
rng = np.random.default_rng(7)


# ---------------------------------------------------------------- timing
def load_mono(path):
    sr, x = wavfile.read(path)
    x = x.astype(np.float64)
    if x.ndim > 1:
        x = x.mean(axis=1)
    return sr, x / (np.abs(x).max() or 1.0)


def style_of(P):
    """promos/<slug>/style.json (optional): {"style": "beat", "rate": 1.15, "gap": [0.12, 0.28]} -> faster, tighter narration."""
    f = P / "style.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}


def timing(proj):
    P = ROOT / proj
    sty = style_of(P)
    RATE_ = sty.get("rate", RATE)
    GMIN, GMAX = sty.get("gap", [GAP_MIN, GAP_MAX])
    req = json.loads((P / "narration-request.json").read_text(encoding="utf-8"))
    texts = [ln["text"] for ln in req["lines"]]
    n = len(texts)
    chars = np.array([len(re.sub(r"[、。？！\s]", "", t)) for t in texts], float)
    sr, x = load_mono(P / "narration" / "narration.wav")
    hop = int(sr * 0.01)
    env = np.sqrt(np.convolve(x ** 2, np.ones(hop) / hop, mode="valid")[::hop])
    voiced = env > 0.02
    idx = np.flatnonzero(voiced)
    first, last = int(idx[0]), int(idx[-1])
    gaps, i = [], first
    while i < last:
        if not voiced[i]:
            j = i
            while j < last and not voiced[j]:
                j += 1
            if j - i >= 15:
                gaps.append((i, j))
            i = j
        else:
            i += 1
    G = len(gaps)
    if G < n - 1:
        raise SystemExit(f"only {G} pauses for {n} lines")
    starts, ends = [first] + [g[1] for g in gaps], [g[0] for g in gaps] + [last]
    rate = ((last - first) / 100 - (n - 1) * 1.0) / chars.sum()
    memo = {}

    def solve(line, s):
        if (line, s) in memo:
            return memo[(line, s)]
        if line == n - 1:
            res = (math.log(((ends[G] - starts[s]) / 100) / (chars[line] * rate)) ** 2, [])
        else:
            res = (float("inf"), None)
            for e in range(s, G - (n - 2 - line)):
                d = (ends[e] - starts[s]) / 100
                cost = math.log(d / (chars[line] * rate)) ** 2 - 0.15 * (gaps[e][1] - gaps[e][0]) / 100
                sub = solve(line + 1, e + 1)
                if sub[1] is not None and cost + sub[0] < res[0]:
                    res = (cost + sub[0], [e] + sub[1])
        memo[(line, s)] = res
        return res

    _, chosen = solve(0, 0)
    S = [first] + [gaps[e][1] for e in chosen]
    E = [gaps[e][0] for e in chosen] + [last]
    # Tempo: the narration is already paid for and is never regenerated for length. Tighten it locally instead:
    # every line is cut out of the original, time-stretched with ffmpeg atempo (pitch kept) and re-placed with
    # shorter pauses. Rate 1.07 and pauses of 0.40-0.60 s were chosen to stay natural for a calm documentary voice.
    seg_pad_a, seg_pad_b = 0.05, 0.09
    sr0, raw = wavfile.read(P / "narration" / "narration.wav")
    assert sr0 == SR, sr0
    raw = raw.astype(np.float64) / 32768
    raw = raw.mean(axis=1) if raw.ndim > 1 else raw
    tmp = P / "build" / "tight"
    tmp.mkdir(parents=True, exist_ok=True)
    vo = np.zeros(int((len(raw) / SR) * SR))
    lines, pos, cursor = [], LEAD_TIGHT, 0
    for k, (s0, e0) in enumerate(zip(S, E)):
        a_i = max(int(s0 * 0.01 * SR) - int(seg_pad_a * SR), 0)
        b_i = min(int(e0 * 0.01 * SR) + int(seg_pad_b * SR), len(raw))
        if k + 1 < len(S):
            b_i = min(b_i, int((S[k + 1] * 0.01 - 0.05) * SR))
        seg = raw[a_i:b_i].copy()
        ramp = int(0.006 * SR)
        seg[:ramp] *= np.linspace(0, 1, ramp)
        seg[-ramp:] *= np.linspace(1, 0, ramp)
        src, dst = tmp / f"s{k}.wav", tmp / f"t{k}.wav"
        wavfile.write(src, SR, (np.clip(seg, -1, 1) * 32767).astype(np.int16))
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-af", f"atempo={RATE_}", "-ar", str(SR), str(dst)], check=True)
        _, st = wavfile.read(dst)
        st = st.astype(np.float64) / 32768
        lead = seg_pad_a / RATE_                     # stretched lead-in before the first voiced sample
        start = pos - lead
        i0 = int(round(start * SR))
        need = i0 + len(st) + SR
        if need > len(vo):
            vo = np.concatenate([vo, np.zeros(need - len(vo))])
        vo[i0:i0 + len(st)] += st
        dur = (e0 - s0) * 0.01 / RATE_
        lines.append([round(pos, 3), round(pos + dur, 3)])
        orig_gap = ((S[k + 1] - E[k]) * 0.01) if k + 1 < len(S) else 0
        pos = pos + dur + min(max(orig_gap * 0.5, GMIN), GMAX)
    D = round(lines[-1][1] + TAIL, 3)
    vo = vo[:int(D * SR) + SR]
    (P / "build").mkdir(exist_ok=True)
    wavfile.write(P / "build" / "vo_tight.wav", SR, (np.clip(vo, -1, 1) * 32767).astype(np.int16))
    cps = [round(c / (e - s), 2) for c, (s, e) in zip(chars, lines)]
    out = {"lines": lines, "D": D, "audio_offset": 0, "tight": {"rate": RATE_, "gap_min": GMIN, "gap_max": GMAX, "file": "build/vo_tight.wav"},
           "chars_per_second": cps, "method": "dp-char-count+tighten", "source": "narration/narration.wav"}
    (P / "film").mkdir(exist_ok=True)
    (P / "film" / "timing.json").write_text(json.dumps(out, indent=2) + "\n", encoding="utf-8")
    for t, (s, e), c in zip(texts, lines, cps):
        print(f"{s:6.2f}-{e:6.2f} {c:4.1f} c/s  {t}")
    print("D", D, "gaps", [round(lines[i + 1][0] - lines[i][1], 2) for i in range(len(lines) - 1)])
    if max(cps) / min(cps) > (2.4 if sty else 2.0):
        raise SystemExit("speaking rate spread > 2x: boundaries doubtful, check by ear")


# ---------------------------------------------------------------- synthesis helpers
def env_ad(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


def onepole_lp(x, fc):
    a = math.exp(-2 * math.pi * fc / SR)
    return lfilter([1 - a], [1, -a], x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype="high", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype="low", fs=SR, output="sos"), x)


def noise(n):
    return rng.standard_normal(n)


def place(bus, sig, t, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= len(bus) or i + len(sig) <= 0:
        return
    s = sig if i >= 0 else sig[-i:]
    i = max(i, 0)
    m = min(len(s), len(bus) - i)
    th = (pan + 1) * math.pi / 4
    bus[i:i + m, 0] += s[:m] * gain * math.cos(th)
    bus[i:i + m, 1] += s[:m] * gain * math.sin(th)


def reverb(st, mix=0.25, decay=1.8):
    """Small Schroeder plate: 4 parallel combs + 2 allpasses per channel, decorrelated delays."""
    out = np.zeros_like(st)
    for ch, spread in ((0, 0), (1, 23)):
        x = st[:, ch]
        y = np.zeros_like(x)
        for dms in (29.7, 37.1, 41.1, 43.7):
            d = int(SR * dms / 1000) + spread
            g = 10 ** (-3 * d / SR / decay)
            b = np.zeros(d + 1); b[0] = 1
            a = np.zeros(d + 1); a[0] = 1; a[d] = -g
            y += lfilter(b, a, x)
        for dms, g in ((5.0, .7), (1.7, .7)):
            d = int(SR * dms / 1000) + spread // 4
            b = np.zeros(d + 1); b[0] = -g; b[d] = 1
            a = np.zeros(d + 1); a[0] = 1; a[d] = -g
            y = lfilter(b, a, y)
        out[:, ch] = lp(y, 6500) * 0.25
    return st * (1 - mix) + out * mix


# ---------------------------------------------------------------- instruments
def ep_note(f, dur, vel=1.0):
    """FM electric piano: 1:1 carrier/modulator with a decaying index, plus a soft tine partial."""
    n = int((dur + 1.6) * SR)
    t = np.arange(n) / SR
    idx = 1.8 * np.exp(-t / 0.35) + 0.25
    mod = np.sin(2 * np.pi * f * t) * idx
    car = np.sin(2 * np.pi * f * t + mod)
    tine = np.sin(2 * np.pi * f * 7.0 * t) * np.exp(-t / 0.06) * 0.08
    amp = np.minimum(1, t / 0.004) * np.exp(-t / 1.4)
    rel = np.clip(1 - (t - dur) / 0.5, 0, 1)
    return (car + tine) * amp * rel * vel


def pad_chord(freqs, dur):
    n = int((dur + 1.2) * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.12):
            ph = 2 * np.pi * f * (1 + det / 100) * t + rng.uniform(0, 6.28)
            y += sum(np.sin(k * ph) / k for k in range(1, 6))
    y = onepole_lp(y, 1400)
    att = np.minimum(1, t / 0.9)
    rel = np.clip(1 - (t - dur) / 1.2, 0, 1)
    return y * att * rel / (len(freqs) * 4)


def sub_note(f, dur):
    n = int((dur + 0.3) * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(4 * np.pi * f * t)
    return y * np.minimum(1, t / 0.03) * np.clip(1 - (t - dur) / 0.3, 0, 1)


def tick(vel=1.0):
    n = int(0.05 * SR)
    return hp(noise(n), 6500, 4) * env_ad(n, 0.0005, 0.012) * vel


def pulse_kick(vel=1.0):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = 48 + 60 * np.exp(-t / 0.04)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16) * vel


NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def hz(name):
    m = re.match(r"([A-G])(b|#)?(\d)", name)
    k = NOTE[m[1]] + {"b": -1, "#": 1, None: 0}[m[2]] + 12 * (int(m[3]) + 1)
    return 440 * 2 ** ((k - 69) / 12)


# D minor documentary loop, one chord per bar: Dm9, Bbmaj7, Fmaj7, C(add9)
CHORDS = [("D2", ["F3", "A3", "C4", "E4"]), ("Bb1", ["D3", "F3", "A3", "C4"]),
          ("F2", ["E3", "A3", "C4", "G4"]), ("C2", ["E3", "G3", "D4", "G4"])]


def score(grid, D):
    N = int(D * SR) + SR
    ep, pad, bass, perc = (np.zeros((N, 2)) for _ in range(4))
    nsc = len(grid)
    bar_i = 0
    for si, sc in enumerate(grid):
        beat = sc["beat"]
        level = 0 if si == 0 else (1 if si < nsc * 0.45 else (2 if si < nsc - 1 else 3))  # intro, build, peak, resolve
        beats = int(round(sc.get("beats", sc["bars"] * 4)))
        pos = 0
        while pos < beats:
            slot = min(4, beats - pos)                 # a bar, or a closing half bar
            t0 = sc["t0"] + pos * beat
            pos += slot
            root, tones = CHORDS[bar_i % 4]
            bar_i += 1
            freqs = [hz(x) for x in tones]
            place(pad, pad_chord(freqs, slot * beat), t0, 0.55 if level < 3 else 0.45)
            for k, f in enumerate(freqs):
                place(ep, ep_note(f, beat * min(2, slot), 0.55), t0 + k * 0.012, 0.22, pan=-0.3 + 0.2 * k)
            if level >= 1:
                for k, (bt, f) in enumerate([(1.5, freqs[2]), (3.0, freqs[3]), (3.5, freqs[1])]):
                    if bt < slot:
                        place(ep, ep_note(f * 2, beat, 0.4), t0 + bt * beat, 0.16, pan=0.35 - 0.3 * k)
            if 1 <= level < 3:
                place(bass, sub_note(hz(root), slot * beat - 0.05), t0, 0.5)
                for e8 in range(slot * 2):
                    vel = (0.9 if e8 % 2 == 0 else 0.45) * (1.0 if level == 2 else 0.6)
                    place(perc, tick(vel), t0 + e8 * beat / 2 + (0.012 if e8 % 2 else 0), 0.10, pan=0.25)
            if level == 2:
                for bt in (0, 2):
                    if bt < slot:
                        place(perc, pulse_kick(0.9), t0 + bt * beat, 0.35)
    # last chord: resolve on Dm(add9) and let it ring past the end
    last = grid[-1]
    tl = last["t0"] + 0.02
    for k, f in enumerate([hz("D3"), hz("A3"), hz("E4"), hz("F4")]):
        place(ep, ep_note(f, 3.0, 0.5), tl + k * 0.02, 0.18)
    mix = reverb(ep, 0.32, 2.2) + reverb(pad, 0.4, 2.6) + bass + reverb(perc, 0.15, 1.2)
    fade = np.ones(N)
    fe = int((D - 1.2) * SR)
    fade[fe:] = np.clip(1 - np.arange(N - fe) / (1.2 * SR), 0, 1)
    fade[:int(0.25 * SR)] = np.linspace(0, 1, int(0.25 * SR))
    return (mix * fade[:, None])[:int(D * SR)]


# ---------------------------------------------------------------- beat style (hip-hop / boom bap)
def kick808(vel=1.0):
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    f = 46 + 110 * np.exp(-t / 0.025)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22)
    click = hp(noise(n), 2500) * env_ad(n, 0.0003, 0.004) * 0.5
    return np.tanh((body + click) * 1.6) * vel


def snare(vel=1.0):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05) * 0.6
    nz = bp(noise(n), 1200, 7500) * np.exp(-t / 0.11)
    clap = sum(hp(noise(n), 900) * env_ad(n, 0.0004, 0.012) * (np.arange(n) >= int(k * 0.011 * SR)) for k in range(3)) * 0.35
    return (tone + nz + clap) * vel


def hat(vel=1.0, open_=False):
    n = int((0.18 if open_ else 0.05) * SR)
    return hp(noise(n), 7200, 4) * env_ad(n, 0.0004, 0.06 if open_ else 0.013) * vel


def bass808(f, dur):
    n = int((dur + 0.08) * SR)
    t = np.arange(n) / SR
    ff = f * (1 + 0.6 * np.exp(-t / 0.03))
    y = np.sin(2 * np.pi * np.cumsum(ff) / SR)
    return np.tanh(y * 1.8) * np.minimum(1, t / 0.004) * np.clip(1 - (t - dur) / 0.08, 0, 1) * np.exp(-t / max(dur, .3) * .6)


BEAT_CHORDS = [("D2", ["F3", "A3", "D4"]), ("Bb1", ["F3", "Bb3", "D4"]), ("G1", ["G3", "Bb3", "D4"]), ("A1", ["E3", "A3", "C#4"])]


def beat_score(grid, D):
    """Boom-bap on ONE global grid from t = 0 (same grid desk.js snaps cuts, punches and lands to):
    kick on eighths 0 and 3 of every bar, snare on 2 and 6, straight hats, 808 on the root, a minor-key stab per bar,
    a sixteenth snare roll on the beat before every cut, drums out for the last second."""
    N = int(D * SR) + SR
    drums, bass, keys = (np.zeros((N, 2)) for _ in range(3))
    bpm = grid[0].get("bpm") or 92
    B = 60.0 / bpm
    cuts = [sc["t0"] for sc in grid[1:]]
    fill_beats = {int(round(c / B)) - 1 for c in cuts}          # the beat that leads into each cut
    nbeats = int(D / B) + 1
    for g in range(0, nbeats, 4):                               # bars
        root, tones = BEAT_CHORDS[(g // 4) % 4]
        t0 = g * B
        if t0 > D - 1.0:
            break
        for e in range(8):                                     # eighths of this bar
            te = t0 + e * B / 2
            if te > D - 1.0:
                break
            gb = g + e // 2
            if gb in fill_beats:
                if e % 2 == 0:
                    for k in range(4):                         # sixteenth snare roll into the cut
                        place(drums, snare(0.35 + 0.15 * k), te + k * B / 4, 0.55, pan=-0.1 + 0.07 * k)
                continue
            if e in (0, 3):
                place(drums, kick808(0.95 if e == 0 else 0.75), te, 0.75)
            if e in (2, 6):
                place(drums, snare(0.9), te, 0.62, pan=0.05)
            place(drums, hat(0.75 if e % 2 == 0 else 0.45, open_=(e == 7)), te, 0.22, pan=0.3)
        place(bass, bass808(hz(root), B * 1.4), t0, 0.55)
        place(bass, bass808(hz(root), B * 0.6), t0 + 1.5 * B, 0.35)
        for k, x in enumerate(tones):
            place(keys, ep_note(hz(x) * 2, B * 0.45, 0.6), t0, 0.11, pan=-0.25 + 0.25 * k)
            place(keys, ep_note(hz(x) * 2, B * 0.3, 0.45), t0 + 2.5 * B, 0.07, pan=0.25 - 0.25 * k)
    for c in cuts:                                             # a crash-ish kick exactly on every cut
        place(drums, kick808(1.0), c, 0.6)
    mix = drums + bass + reverb(keys, 0.3, 1.6)
    fade = np.ones(N)
    fe = int((D - 1.0) * SR)
    fade[fe:] = np.clip(1 - np.arange(N - fe) / (1.0 * SR), 0, 1)
    return (np.tanh(mix * 0.9) * fade[:, None])[:int(D * SR)]


# ---------------------------------------------------------------- sound design
def sfx_sig(kind, dur):
    if kind == "slide":                       # paper sliding across paper
        n = int(0.42 * SR)
        x = bp(noise(n), 900, 6000) * env_ad(n, 0.12, 0.16)
        return x * (1 + 0.25 * np.sin(2 * np.pi * 23 * np.arange(n) / SR)) * 0.5
    if kind == "drop":                        # photo landing: soft slap + low body
        n = int(0.3 * SR)
        t = np.arange(n) / SR
        slap = hp(noise(n), 1800) * env_ad(n, 0.0008, 0.018)
        body = np.sin(2 * np.pi * np.cumsum(70 + 50 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.09)
        return slap * 0.6 + body * 0.7
    if kind == "slap":                        # sticky note
        n = int(0.2 * SR)
        return hp(noise(n), 1200) * env_ad(n, 0.0005, 0.025) * 0.9
    if kind in ("marker", "pen"):             # felt marker / pen stroke with texture
        d = max(dur, 0.25)
        n = int(d * SR)
        t = np.arange(n) / SR
        lo, hi, am = (2500, 7500, 17) if kind == "marker" else (1800, 5200, 9)
        x = bp(noise(n), lo, hi) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * am * t)))
        e = np.minimum(1, t / 0.03) * np.clip((d - t) / 0.06, 0, 1)
        return x * e * 0.32
    if kind == "stamp":
        n = int(0.4 * SR)
        t = np.arange(n) / SR
        return (hp(noise(n), 900) * env_ad(n, 0.0005, 0.02) * 0.6 +
                np.sin(2 * np.pi * np.cumsum(60 + 70 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.12))
    if kind == "pin":
        n = int(0.25 * SR)
        t = np.arange(n) / SR
        return hp(noise(n), 3000) * env_ad(n, 0.0003, 0.006) * 0.8 + np.sin(2 * np.pi * 1760 * t) * np.exp(-t / 0.05) * 0.25
    if kind == "tick":
        n = int(0.06 * SR)
        t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 2600 * t) + 0.4 * np.sin(2 * np.pi * 5200 * t)) * np.exp(-t / 0.012) * 0.5
    if kind == "whoosh":                      # air past the camera, swept band
        n = int(0.55 * SR)
        t = np.arange(n) / SR
        x = noise(n)
        y = np.zeros(n)
        blk = 256
        for i in range(0, n, blk):
            fc = 400 + 3800 * math.sin(math.pi * min(1, i / n)) ** 2
            seg = x[i:i + blk]
            y[i:i + blk] = onepole_lp(seg, fc)
        e = np.sin(np.pi * np.clip(t / (n / SR), 0, 1)) ** 2
        return hp(y, 250) * e * 0.9
    if kind == "boom":                        # restrained low impact for the hook
        n = int(2.2 * SR)
        t = np.arange(n) / SR
        f = 40 + 45 * np.exp(-t / 0.08)
        body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.7)
        air = lp(noise(n), 900) * env_ad(n, 0.002, 0.3) * 0.25
        return body + air
    if kind == "swell":
        d = max(dur, 1.0)
        n = int(d * SR)
        t = np.arange(n) / SR
        x = bp(noise(n), 300, 5000) * (t / d) ** 2
        return x * np.clip((d - t) / 0.05, 0, 1) * 0.6
    if kind == "hit":                         # punchy impact under a slammed word
        n = int(0.5 * SR)
        t = np.arange(n) / SR
        body = np.sin(2 * np.pi * np.cumsum(55 + 140 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.16)
        crack = hp(noise(n), 1500) * env_ad(n, 0.0003, 0.03) * 0.7
        return np.tanh((body + crack) * 1.5)
    if kind == "scratch":                     # vinyl scratch: band-passed noise with a fast back-and-forth pitch sweep
        n = int(0.42 * SR)
        t = np.arange(n) / SR
        x = noise(n)
        y = np.zeros(n)
        blk = 128
        for i in range(0, n, blk):
            fc = 700 + 2600 * abs(math.sin(2 * math.pi * 3.5 * i / SR))
            y[i:i + blk] = onepole_lp(x[i:i + blk], fc)
        return hp(y, 400) * (np.abs(np.sin(2 * np.pi * 7 * t)) ** .5) * env_ad(n, 0.01, 0.12) * 1.4
    if kind == "pop":                         # bubbly blip
        n = int(0.09 * SR)
        t = np.arange(n) / SR
        return np.sin(2 * np.pi * np.cumsum(700 + 1400 * t / 0.09) / SR) * np.exp(-t / 0.03)
    if kind == "swish":                       # fast air swish for whips and flying paper
        n = int(0.24 * SR)
        t = np.arange(n) / SR
        y = bp(noise(n), 1500, 9000) * np.sin(np.pi * t / (n / SR)) ** 2
        return y * 1.1
    if kind == "thud":                        # short low landing
        n = int(0.16 * SR)
        t = np.arange(n) / SR
        return np.sin(2 * np.pi * np.cumsum(60 + 90 * np.exp(-t / 0.015)) / SR) * np.exp(-t / 0.05) + hp(noise(n), 2000) * env_ad(n, 0.0004, 0.01) * 0.4
    raise ValueError(kind)


GAIN = {"slide": 0.22, "drop": 0.12, "slap": 0.12, "marker": 0.16, "pen": 0.14, "stamp": 0.14, "pin": 0.12,
        "tick": 0.07, "whoosh": 0.09, "boom": 0.32, "swell": 0.08,
        "hit": 0.30, "scratch": 0.16, "pop": 0.10, "swish": 0.13, "thud": 0.16}


def sound(events, D):
    bus = np.zeros((int(D * SR) + SR, 2))
    for e in events:
        sig = sfx_sig(e["type"], e.get("dur", 0))
        place(bus, sig, e["t"], GAIN[e["type"]] * e.get("gain", 1), e.get("pan", 0))
    return reverb(bus, 0.18, 1.1)[:int(D * SR)]


# ---------------------------------------------------------------- narration and mix
def compress(x, thr_db=-22, ratio=2.5, att=0.008, rel=0.12):
    a, r = math.exp(-1 / (att * SR)), math.exp(-1 / (rel * SR))
    lvl = lfilter([1 - r], [1, -r], x ** 2)  # mean-square detector (release-weighted)
    lvl = np.maximum(lvl, lfilter([1 - a], [1, -a], x ** 2))
    db = 10 * np.log10(lvl + 1e-12)
    over = np.maximum(0, db - thr_db)
    return x * 10 ** (-(over * (1 - 1 / ratio)) / 20)


HOOK_WHISPER_STYLE = ("耳元でささやく。秘密を打ち明けるように、低く小さな声で、息まじりに。"
                      "ゆっくりすぎず、言葉ははっきり聞き取れるように。")
WHISPER_FX = "highshelf=f=6000:g=5,acompressor=threshold=-28dB:ratio=4:makeup=4,aecho=0.6:0.3:12:0.2"


def hook_whisper(v, line, below_db=2.5):
    """Owner 2026-12-14 「今後は冒頭囁きで行こう」: line 1 is read as a whisper (lines[0].style in the narration request).
    Here: close-mic treatment (FX4) on that line only, then level it to `below_db` under the rest of the voice."""
    import tempfile
    a, b = max(0, int((line[0] - 0.05) * SR)), min(len(v), int((line[1] + 0.12) * SR))
    seg = v[a:b].copy()
    if len(seg) < SR // 4:
        return v
    with tempfile.TemporaryDirectory() as td:
        src, dst = Path(td) / "a.wav", Path(td) / "b.wav"
        wavfile.write(src, SR, (np.clip(seg, -1, 1) * 32767).astype(np.int16))
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), "-af", f"{WHISPER_FX},atrim=0:{len(seg) / SR:.6f}",
                        "-ac", "1", "-ar", str(SR), str(dst)], check=True)
        _, w = wavfile.read(dst)
    w = w.astype(np.float64) / 32768
    w = np.concatenate([w, np.zeros(max(0, len(seg) - len(w)))])[:len(seg)]
    rest = np.concatenate([v[:a], v[b:]])
    rms = lambda x: math.sqrt(float(np.mean(x[np.abs(x) > 0.01] ** 2))) if np.any(np.abs(x) > 0.01) else 0.0
    rw, rr = rms(w), rms(rest)
    if rw > 0 and rr > 0:
        w *= rr / rw * 10 ** (-below_db / 20)
    f = int(0.02 * SR)
    ramp = np.linspace(0, 1, f)
    w[:f] = w[:f] * ramp + seg[:f] * (1 - ramp)
    w[-f:] = w[-f:] * ramp[::-1] + seg[-f:] * (1 - ramp[::-1])
    out = v.copy()
    out[a:b] = np.clip(w, -1, 1)
    return out


def vo_chain(P, D):
    tim = json.loads((P / "film" / "timing.json").read_text(encoding="utf-8"))
    sr, v = wavfile.read(P / (tim["tight"]["file"] if tim.get("tight") else "narration/narration.wav"))
    assert sr == SR, sr
    v = v.astype(np.float64) / 32768
    v = v.mean(axis=1) if v.ndim > 1 else v
    s0 = int(round(tim["audio_offset"] * SR))
    v = v[s0:] if s0 >= 0 else np.concatenate([np.zeros(-s0), v])
    N = int(D * SR)
    v = np.concatenate([v, np.zeros(max(0, N - len(v)))])[:N]
    if style_of(P).get("hook_whisper") and tim.get("lines"):
        v = hook_whisper(v, tim["lines"][0])
    v = hp(v, 75)
    v = v + 0.25 * bp(v, 2500, 6000)     # gentle presence lift
    v = compress(v)
    return v / (np.abs(v).max() or 1) * 0.7


def duck_env(v, depth_db, att=0.06, rel=0.45):
    a, r = math.exp(-1 / (att * SR)), math.exp(-1 / (rel * SR))
    x = np.abs(v)
    e = np.empty_like(x)
    acc = 0.0
    for i in range(0, len(x), 64):
        blk = x[i:i + 64].max()
        acc = a * acc + (1 - a) * blk if blk > acc else r * acc + (1 - r) * blk
        e[i:i + 64] = acc
    return 1 - (1 - 10 ** (depth_db / 20)) * np.clip(e / 0.08, 0, 1)


def audio(proj):
    P = ROOT / proj
    B = P / "build"
    grid = json.loads((B / "grid.json").read_text())
    events = json.loads((B / "events.json").read_text())
    D = json.loads((P / "film" / "timing.json").read_text())["D"]
    N = int(D * SR)
    beat = bool(grid) and grid[0].get("style") == "beat"
    music = (beat_score if beat else score)(grid, D)[:N]
    sfx = sound(events, D)[:N]
    vo = vo_chain(P, D)
    m_duck = duck_env(vo, -7 if beat else -10)[:, None]
    s_duck = duck_env(vo, -2 if beat else -3)[:, None]
    mix = np.stack([vo, vo], 1) + music * (0.40 if beat else 0.34) * m_duck + sfx * s_duck
    for name, x in (("music", music), ("sfx", sfx), ("vo", np.stack([vo, vo], 1)), ("premix", mix)):
        wavfile.write(B / f"{name}.wav", SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(B / "premix.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                          capture_output=True, text=True).stderr
    j = json.loads(meas[meas.rindex("{"):meas.rindex("}") + 1])
    af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
          f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(B / "premix.wav"), "-af", af, "-ar", str(SR), str(B / "mix.wav")], check=True)
    print("audio ok", proj, "events", len(events), "scenes", len(grid), "premix", j["input_i"], "LUFS ->", j["output_i"], "TP", j["output_tp"])


def encode(proj):
    P = ROOT / proj
    info = json.loads((P / "build" / "frames.json").read_text())
    (P / "out").mkdir(exist_ok=True)
    out = P / "out" / f"{proj}.mp4"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-framerate", "30", "-i", str(P / "build" / "frames" / "f%05d.jpg"),
                    "-i", str(P / "build" / "mix.wav"), "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-maxrate", "10M", "-bufsize", "20M",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-frames:v", str(info["N"]), "-shortest",
                    "-movflags", "+faststart", str(out)], check=True)
    print("encoded", out)


if __name__ == "__main__":
    {"timing": timing, "audio": audio, "encode": encode}[sys.argv[1]](sys.argv[2])
```

## `promos/vox-shorts/print_fx.py`

```python
#!/usr/bin/env python3
"""Print treatments for collage parts (deterministic, local, no API).

  python3 print_fx.py duotone SRC DST --ink #1B1B1B --tint #2F5D7C --paper #EFE8D8 [--cell 7] [--angle 45] [--shift 3,2] [--crop l,t,r,b]
      Two-ink print: a flat tint plate (soft, slightly misregistered like a riso pass) under an amplitude-modulated
      halftone of the ink plate on a rotated screen. Gives a printed, hand-made surface instead of a glossy photo.
      --spot-hue 140,200 --spot-ink #1FA58C keeps one hue as a flat third ink (a lit signal, a red stamp) on top of the halftone.
      --crop takes fractions of the width/height (e.g. .16,.10,.84,.88) to drop a frame the image model drew around the photo.
  python3 print_fx.py sticker SRC DST [--border 14] [--paper #FBF8F0]
      Cut-out sticker: the alpha is dilated into a white paper border with a slightly rough edge.
"""
import argparse
import math

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def duotone(src, dst, ink, tint, paper, cell=7, angle=45, shift=(3, 2), tint_strength=0.75, gamma=1.0, crop=None, spot_hue=None, spot_ink=None, mosaic=0):
    im = Image.open(src)
    if crop:
        W0, H0 = im.size
        im = im.crop((round(crop[0] * W0), round(crop[1] * H0), round(crop[2] * W0), round(crop[3] * H0)))
    if im.mode in ("RGBA", "LA", "P"):          # transparent areas print as paper, not black
        im = im.convert("RGBA")
        bg = Image.new("RGBA", im.size, hexrgb(paper) + (255,))
        bg.alpha_composite(im)
        im = bg
    if mosaic:                                  # "low resolution" look: N square blocks across, nearest-neighbour back up
        W0, H0 = im.size
        n = max(2, int(mosaic)); m = max(1, round(n * H0 / W0))
        im = im.convert("RGB").resize((n, m), Image.BOX).resize((W0, H0), Image.NEAREST)
    rgb = im.convert("RGB")
    im = im.convert("L")
    W, H = im.size
    lum = np.asarray(im).astype(np.float32) / 255.0
    lum = np.clip(lum, 0, 1) ** gamma
    ss = 2                                  # supersample for round dots
    # tint plate: smooth, darker where the image is darker, offset a few pixels
    tint_a = (1 - lum) * tint_strength
    tint_a = np.roll(np.roll(tint_a, shift[1], axis=0), shift[0], axis=1)
    base = np.ones((H, W, 3), np.float32) * np.array(hexrgb(paper), np.float32)
    t = np.array(hexrgb(tint), np.float32)
    base = base * (1 - tint_a[..., None]) + t * tint_a[..., None]
    # ink plate: AM halftone on a rotated screen, dot area ~ darkness^1.2 (keeps highlights clean)
    big = Image.new("L", (W * ss, H * ss), 0)
    d = ImageDraw.Draw(big)
    a = math.radians(angle)
    ca, sa = math.cos(a), math.sin(a)
    step = cell * ss
    R = int(math.hypot(W, H) * ss / step) + 2
    sm = Image.fromarray((lum * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(cell / 2))
    sl = np.asarray(sm).astype(np.float32) / 255.0
    for i in range(-R, R):
        for j in range(-R, R):
            cx = (i * ca - j * sa) * step + W * ss / 2
            cy = (i * sa + j * ca) * step + H * ss / 2
            if cx < -step or cy < -step or cx > W * ss + step or cy > H * ss + step:
                continue
            x, y = int(min(max(cx / ss, 0), W - 1)), int(min(max(cy / ss, 0), H - 1))
            dark = (1 - sl[y, x]) ** 1.2
            if dark < 0.04:
                continue
            r = step * 0.5 * math.sqrt(dark) * 1.12
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
    dots = np.asarray(big.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255.0 * 0.92
    out = base * (1 - dots[..., None]) + np.array(hexrgb(ink), np.float32) * dots[..., None]
    if spot_hue:   # third ink: pixels of one hue (and their glow centre) printed flat in spot_ink, slightly misregistered
        hsv = np.asarray(rgb.convert("HSV")).astype(np.float32)
        h, sat, val = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
        lo, hi = spot_hue
        m = ((h >= lo) & (h <= hi) & (sat > .22) & (val > .25)).astype(np.uint8) * 255
        k = max(3, int(min(W, H) * .012) | 1)
        from scipy.ndimage import binary_fill_holes   # the over-exposed core of a lit lamp has no hue: fill it
        m = np.asarray(Image.fromarray(m).filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.MinFilter(k))) > 127
        mi = Image.fromarray(binary_fill_holes(m).astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(1.2))
        sm_ = np.asarray(mi).astype(np.float32) / 255 * 0.92
        sm_ = np.roll(np.roll(sm_, -shift[1], axis=0), -shift[0], axis=1)
        out = out * (1 - sm_[..., None]) + np.array(hexrgb(spot_ink), np.float32) * sm_[..., None]
    # paper grain
    rng = np.random.default_rng(3)
    out += rng.normal(0, 4, out.shape[:2])[..., None]
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(dst, quality=92)


def sticker(src, dst, border=14, paper="#FBF8F0"):
    im = Image.open(src).convert("RGBA")
    a = im.split()[3]
    pad = border * 3
    W, H = im.size
    canvas = Image.new("RGBA", (W + 2 * pad, H + 2 * pad), (0, 0, 0, 0))
    alpha = Image.new("L", canvas.size, 0)
    alpha.paste(a, (pad, pad))
    grown = alpha.filter(ImageFilter.MaxFilter(2 * border + 1)).filter(ImageFilter.GaussianBlur(1.6))
    rough = np.asarray(grown).astype(np.float32)
    rng = np.random.default_rng(5)
    rough = np.clip((rough - 128) * 3 + 128 + rng.normal(0, 18, rough.shape), 0, 255)
    edge = Image.fromarray(rough.astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)).point(lambda v: 255 if v > 140 else 0)
    paper_layer = Image.new("RGBA", canvas.size, hexrgb(paper) + (255,))
    paper_layer.putalpha(edge)
    out = Image.alpha_composite(Image.new("RGBA", canvas.size, (0, 0, 0, 0)), paper_layer)
    out.alpha_composite(im, (pad, pad))
    bb = out.getbbox()
    out.crop(bb).save(dst)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("mode", choices=["duotone", "sticker"])
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--ink", default="#1B1B1B")
    ap.add_argument("--tint", default="#2F5D7C")
    ap.add_argument("--paper", default="#EFE8D8")
    ap.add_argument("--cell", type=float, default=7)
    ap.add_argument("--angle", type=float, default=45)
    ap.add_argument("--shift", default="3,2")
    ap.add_argument("--tint-strength", type=float, default=0.75)
    ap.add_argument("--gamma", type=float, default=1.0)
    ap.add_argument("--border", type=int, default=14)
    ap.add_argument("--crop", default="")
    ap.add_argument("--spot-hue", default="")
    ap.add_argument("--spot-ink", default="#1FA58C")
    ap.add_argument("--mosaic", type=int, default=0, help="duotone: pixelate to N blocks across before printing (low-resolution look)")
    a = ap.parse_args()
    if a.mode == "duotone":
        duotone(a.src, a.dst, a.ink, a.tint, a.paper, a.cell, a.angle, tuple(int(v) for v in a.shift.split(",")), a.tint_strength, a.gamma,
                [float(v) for v in a.crop.split(",")] if a.crop else None,
                [float(v) for v in a.spot_hue.split(",")] if a.spot_hue else None, a.spot_ink, a.mosaic)
    else:
        sticker(a.src, a.dst, a.border, a.paper if a.paper != "#EFE8D8" else "#FBF8F0")
```

## `promos/vox-shorts/make.py`

```python
#!/usr/bin/env python3
"""One entry point for desk-style explainer shorts (spec: docs/runbooks/vox-desk-spec.md). No paid call is ever made here:
image and narration generation run only in GitHub Actions when their request files land on main.

  python3 promos/vox-shorts/make.py new <slug> --title "題名"     scaffold promos/<slug>/ from the template
  python3 promos/vox-shorts/make.py check <slug>                   validate both request files (no placeholders, schema, budget estimate)
  python3 promos/vox-shorts/make.py prints <slug>                  print_fx for every entry of print.json -> build/print/
  python3 promos/vox-shorts/make.py timing <slug>                  measured timing from narration (or --provisional before it exists)
  python3 promos/vox-shorts/make.py sheet <slug> [t1,t2,...]       stills at each line end (+ outro) -> build/contact.png; fails on late/missing
  python3 promos/vox-shorts/make.py render <slug>                  frames -> score + sound design + mix -> MP4
  python3 promos/vox-shorts/make.py qa <slug>                      decode, size, fps, frames, loudness, peak, final contact sheet -> build/qa.json
  python3 promos/vox-shorts/make.py all <slug>                     prints, timing, sheet, render, qa
Options: --film DIR (default film; the greenland reference uses film2).
"""
import argparse
import json
import math
import re
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PROMOS = HERE.parent
ROOT = PROMOS.parent
sys.path.insert(0, str(ROOT / "scripts"))


def run(cmd, env=None, capture=False):
    print("$", " ".join(str(c) for c in cmd))
    r = subprocess.run([str(c) for c in cmd], env=env, capture_output=capture, text=True)
    if r.returncode:
        if capture:
            print(r.stdout[-2000:], r.stderr[-2000:])
        raise SystemExit(f"failed: {cmd[0]} ({r.returncode})")
    return r.stdout if capture else ""


def new(slug, title):
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{1,40}", slug):
        raise SystemExit("slug: lowercase letters, digits, hyphens")
    P = PROMOS / slug
    if P.exists():
        raise SystemExit(f"{P} exists")
    T = HERE / "template"
    (P / "film").mkdir(parents=True)
    shutil.copy(T / "film" / "scenes.js", P / "film" / "scenes.js")
    (P / "film" / "index.html").write_text((T / "film" / "index.html").read_text(encoding="utf-8").replace("__TITLE__", title), encoding="utf-8")
    for src, dst in (("template-image-request.json", "draft-image-request.json"), ("template-narration-request.json", "draft-narration-request.json")):
        (P / dst).write_text((T / src).read_text(encoding="utf-8").replace("__SLUG__", slug), encoding="utf-8")
    shutil.copy(T / "print.json", P / "print.json")
    shutil.copy(T / "gitignore.txt", P / ".gitignore")
    print(f"created {P}\n- write the script into draft-narration-request.json and the parts into draft-image-request.json\n"
          f"- `make.py check {slug}`, then rename the drafts to image-request.json / narration-request.json and push each to main in its own commit (owner approval required: paid)")


def check(slug):
    import gemini_image_generate as gi
    import gemini_38_promo_narration as gn
    P = PROMOS / slug
    total = 0.0
    for name, val in (("image-request", gi.validate), ("narration-request", gn.validate)):
        f = next((p for p in (P / f"{name}.json", P / f"draft-{name}.json") if p.exists()), None)
        if not f:
            raise SystemExit(f"missing {name}")
        txt = f.read_text(encoding="utf-8")
        if "__" in txt or "TODO" in txt:
            raise SystemExit(f"{f.name}: placeholders left")
        req = json.loads(txt)
        val(req) if name == "narration-request" else val(req, ROOT)
        if name == "image-request":
            total = sum(gi.PRICE_USD[req["model"]][i.get("image_size", req["image_size"])] for i in req["images"])
            print(f"{f.name}: {len(req['images'])} images, estimated USD {total:.3f}")
        else:
            sty = json.loads((P / "style.json").read_text(encoding="utf-8")) if (P / "style.json").exists() else {}
            if sty.get("hook_whisper") and "ささや" not in req["lines"][0].get("style", ""):
                raise SystemExit(f"{f.name}: style.json has hook_whisper but lines[0].style has no whisper direction (owner 2026-12-14)")
            chars = sum(len(re.sub(r"[、。？！\s]", "", ln["text"])) for ln in req["lines"])
            print(f"{f.name}: {len(req['lines'])} lines, {chars} chars, reserve {req['duration_seconds']} s (about {chars / 5.5 + len(req['lines']):.0f} s spoken)")
    print("ok")


def prints(slug):
    P = PROMOS / slug
    (P / "build" / "print").mkdir(parents=True, exist_ok=True)
    for e in json.loads((P / "print.json").read_text(encoding="utf-8")):
        run([sys.executable, HERE / "print_fx.py", e["mode"], P / e["src"], P / "build" / "print" / e["out"], *e.get("args", [])])


def provisional(slug, film):
    P = PROMOS / slug
    f = next(p for p in (P / "narration-request.json", P / "draft-narration-request.json") if p.exists())
    req = json.loads(f.read_text(encoding="utf-8"))
    t, lines = 0.35, []
    for ln in req["lines"]:
        d = max(2.0, len(re.sub(r"[、。？！\s]", "", ln["text"])) / 6.0)
        lines.append([round(t, 2), round(t + d, 2)])
        t += d + 0.5
    (P / film).mkdir(exist_ok=True)
    (P / film / "timing.json").write_text(json.dumps({"lines": lines, "D": round(t + 1.9, 2), "provisional": True}, indent=2) + "\n", encoding="utf-8")
    print("provisional timing written (layout only; render refuses it)")


def timing(slug, film, prov=False):
    P = PROMOS / slug
    if prov or not (P / "narration" / "narration.wav").exists():
        return provisional(slug, film)
    run([sys.executable, HERE / "vox.py", "timing", slug])
    if film != "film":
        print(f"note: {film}/scenes.js should read '../film/timing.json' (DESK.define timing:)")


def env_for(film):
    import os
    e = dict(os.environ)
    e["FILM"] = film
    return e


def sheet(slug, film, times=None):
    P = PROMOS / slug
    tim_path = P / film / "timing.json"
    if not tim_path.exists():
        tim_path = P / "film" / "timing.json"
    tim = json.loads(tim_path.read_text())
    ts = times or [round(l[1] - .05, 2) for l in tim["lines"]] + [round(tim["D"] - .1, 2)]
    out = run(["node", HERE / "render.cjs", slug, "sheet", ",".join(str(t) for t in ts)], env=env_for(film), capture=True)
    print(out.strip()[-600:])
    bad = re.findall(r"late (?:piece|draw|show)[^'\"]*", out)
    miss = re.search(r'"missing":\[(.*?)\]', out)
    from PIL import Image
    fs = sorted((P / "build" / "sheet").glob("t*.png"), key=lambda f: float(f.stem[1:].replace("_", ".")))
    ims = [Image.open(f).resize((270, 480)) for f in fs]
    cols = 5
    W = Image.new("RGB", (270 * cols, 480 * math.ceil(len(ims) / cols)), "white")
    for i, im in enumerate(ims):
        W.paste(im, (270 * (i % cols), 480 * (i // cols)))
    W.save(P / "build" / "contact.png")
    print("contact sheet:", P / "build" / "contact.png")
    if bad:
        raise SystemExit("late elements: " + "; ".join(bad))
    if miss and miss.group(1).strip():
        print("WARNING missing images:", miss.group(1))


def render(slug, film):
    P = PROMOS / slug
    tim = json.loads(((P / film / "timing.json") if (P / film / "timing.json").exists() else (P / "film" / "timing.json")).read_text())
    if tim.get("provisional"):
        raise SystemExit("timing is provisional: generate the narration first")
    run(["node", HERE / "render.cjs", slug, "frames", "4"], env=env_for(film))
    run([sys.executable, HERE / "vox.py", "audio", slug])
    run([sys.executable, HERE / "vox.py", "encode", slug])


def qa(slug):
    P = PROMOS / slug
    mp4 = P / "out" / f"{slug}.mp4"
    probe = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", mp4], capture=True))
    v = next(s for s in probe["streams"] if s["codec_type"] == "video")
    a = next(s for s in probe["streams"] if s["codec_type"] == "audio")
    run(["ffmpeg", "-v", "error", "-i", mp4, "-f", "null", "-"])
    lo = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(mp4), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", lo)[-1])
    pk = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", lo)[-1])
    res = {"file": str(mp4.relative_to(ROOT)), "width": v["width"], "height": v["height"], "fps": v["r_frame_rate"], "frames": int(v["nb_frames"]),
           "duration": float(probe["format"]["duration"]), "video_codec": v["codec_name"], "audio_codec": a["codec_name"], "loudness_lufs": I, "true_peak_dbfs": pk,
           "size_bytes": int(probe["format"]["size"])}
    ok = res["width"] == 1080 and res["height"] == 1920 and res["fps"] == "30/1" and -15 <= I <= -13 and pk <= -1.0
    res["pass"] = ok
    (P / "build" / "qa.json").write_text(json.dumps(res, indent=2) + "\n")
    from PIL import Image
    n = 6
    frames = []
    for k in range(n):
        t = res["duration"] * (k + .5) / n
        f = P / "build" / f"qa{k}.png"
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", mp4, "-frames:v", "1", "-vf", "scale=270:480", f])
        frames.append(Image.open(f))
    W = Image.new("RGB", (270 * n, 480), "white")
    for k, im in enumerate(frames):
        W.paste(im, (270 * k, 0))
    W.save(P / "build" / "qa_contact.png")
    print(json.dumps(res, ensure_ascii=False))
    if not ok:
        raise SystemExit("QA failed")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("cmd", choices=["new", "check", "prints", "timing", "sheet", "render", "qa", "all"])
    ap.add_argument("slug")
    ap.add_argument("times", nargs="?")
    ap.add_argument("--title", default="")
    ap.add_argument("--film", default="film")
    ap.add_argument("--provisional", action="store_true")
    a = ap.parse_args()
    if a.cmd == "new":
        new(a.slug, a.title or a.slug)
    elif a.cmd == "check":
        check(a.slug)
    elif a.cmd == "prints":
        prints(a.slug)
    elif a.cmd == "timing":
        timing(a.slug, a.film, a.provisional)
    elif a.cmd == "sheet":
        sheet(a.slug, a.film, [float(x) for x in a.times.split(",")] if a.times else None)
    elif a.cmd == "render":
        render(a.slug, a.film)
    elif a.cmd == "qa":
        qa(a.slug)
    else:
        prints(a.slug); timing(a.slug, a.film); sheet(a.slug, a.film); render(a.slug, a.film); qa(a.slug)


if __name__ == "__main__":
    main()
```

## `promos/vox-shorts/fetch_fonts.sh`

```bash
#!/usr/bin/env bash
# Download the films' fonts (OFL, Google Fonts) into ./fonts and write fonts/fonts.css with local URLs.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p fonts/files
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36"
curl -s -A "$UA" "https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@500;700;900&family=Noto+Sans+JP:wght@500;700;900&family=Caveat:wght@700&family=Shippori+Mincho+B1:wght@600;800&family=IBM+Plex+Mono:wght@500;600&family=Klee+One:wght@600&family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap" > fonts/all.css
grep -o "https://fonts.gstatic.com[^)]*" fonts/all.css | sort -u | while read -r u; do f="fonts/files/$(echo "$u" | sed 's#https://fonts.gstatic.com/s/##; s#/#_#g')"; [ -s "$f" ] || curl -s -o "$f" "$u"; done
python3 - <<'PY'
import re
s=open('fonts/all.css').read()
s=re.sub(r'https://fonts.gstatic.com/s/([^)]*)',lambda m:'files/'+m.group(1).replace('/','_'),s)
open('fonts/fonts.css','w').write(s)
PY
echo "fonts ready: $(ls fonts/files | wc -l) files, $(du -sh fonts | cut -f1)"
```

## `promos/vox-shorts/template/film/index.html`

```html
<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>__TITLE__</title>
<link rel="stylesheet" href="../../vox-shorts/fonts/fonts.css"><link rel="stylesheet" href="../../vox-shorts/engine/desk.css">
<script src="../../vox-shorts/vendor/d3-array.min.js"></script><script src="../../vox-shorts/vendor/d3-geo.min.js"></script><script src="../../vox-shorts/vendor/topojson-client.min.js"></script>
<script src="../../vox-shorts/engine/geo.js"></script>
</head><body><div id="stage"></div><script src="../../vox-shorts/engine/desk.js"></script><script src="scenes.js"></script></body></html>
```

## `promos/vox-shorts/template/film/scenes.js`

```js
/* TEMPLATE — desk-style explainer short (see docs/runbooks/vox-desk-spec.md). Copied by `make.py new <slug>`.
   Replace every 「…」 text and every TODO. Keep: one idea per scene, one hero piece per screen, headline <= 9 chars on line 2.
   Narration: 9 lines (n01..n09) -> scenes below use s.line(i, seconds-after-line-start) so everything follows the voice.
   Desk: 4 x 2 screens. Camera path: top row left->right, bottom row right->left, ends on the cover at [0,1], then pulls back. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;   // print_fx outputs (duotone prints, stickers); see print.json

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',   // shared desk paper; replace only if the theme needs another surface
  desk: [4, 2],
  hook: true,                                            // one low boom under the first piece
  outro: { after: .25, dur: 1.9 },                       // pull back over the whole desk after the last line
  /* Subtitles: hand-set line breaks at phrase boundaries, <= 18 full-width chars per line, 2 lines (3 only if unavoidable).
     Use digits (1569年, 14倍) even when the narration text spells them in kanji for the voice. */
  subs: ['「問いの1行目、\n問いの2行目」', '「意外な事実」', '「出典」', '「仕組み1」', '「仕組み2」', '「証拠」', '「結果」', '「原理」', '「結論」'],
  foot: '出典：TODO（一次資料）<br>写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  async prepare() { /* load data here, e.g. G = await VOXGEO.load(); compute projections, values, ratios */ },
  scenes: [
    /* 1 HOOK (line n01) — the most surprising picture within the first seconds */
    { line: 0, area: [0, 0], head: ['見出しの小さい行、', '<u>キーワード</u>？'], build(s) {
      s.piece(H.print(PR('hero.jpg'), 940, 900, { caption: 'TODO キャプション　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.piece(H.ring(420, 300), { x: 330, y: 700, at: s.line(0, 1.2), mode: 'write', dur: .6, shadow: false });
      s.piece(H.hand('TODO 手書きメモ', 40) + H.arrow(10, 60, -60, 140), { x: 640, y: 1240, at: s.line(0, 1.9), mode: 'write', dur: .6, shadow: false });
    } },
    /* 2 TWIST (n02) — one big number */
    { line: 1, area: [1, 0], head: ['でも実際は、', '<u>数字</u>が違う'], build(s) {
      s.piece(H.print(PR('context.jpg'), 900, 520, { caption: 'TODO　AI生成イメージ' }), { x: 90, y: 460, rot: 1.5, at: s.line(1, .05), w: 900 });
      s.tape(440, 440, -5, s.line(1, .4));
      s.piece(H.numeral({ label: 'TODO ラベル', value: '14', unit: '倍', note: 'TODO 計算式 a ÷ b' }), { x: 600, y: 1040, rot: 3, at: s.line(1, 1.6), w: 380 });
    } },
    /* 3 SOURCE (n03) — the document / person / event, as a clipping + a sticky date */
    { line: 2, area: [2, 0], head: ['始まりは、', '<u>一枚の記録</u>'], build(s) {
      s.piece(H.clipping({ id: 'src', kicker: 'TODO AUTHOR · PLACE · YEAR', lines: ['TODO title line 1', 'TODO title line 2'], underline: [46, 380, 0], note: 'TODO 出典の書誌' }), { x: 100, y: 520, rot: -1.5, at: s.line(2, .1), w: 880 });
      s.draw($('src-u'), s.line(2, 1.4), .55);
      s.piece(H.sticky([['1569年', 58], ['TODO', 32, 700], ['TODO', 44]]), { x: 640, y: 900, rot: 6, at: s.line(2, 2.0), mode: 'pop', w: 330 });
    } },
    /* 4 MECHANISM (n04, n05) — one diagram sheet (custom SVG) next to a detail print */
    { line: 3, area: [3, 0], head: ['仕組みは、', '<u>ここ</u>にある'], build(s) {
      s.piece(H.print(PR('detail.jpg'), 480, 620, { caption: 'AI生成イメージ' }), { x: 50, y: 450, rot: -3, at: s.line(3, .05), w: 480 });
      const W = 560, Hh = 640;
      const diagram = `${H.sans(40, 70, 'TODO 図のタイトル')}${H.rule(40, W - 40, 90)}
        <path id="mech" d="M80 520 C 200 200, 360 600, 480 220" fill="none" stroke="${H.RED}" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        ${H.leader(480, 220, 380, 150, 'TODO', 'TODO 注記', { id: 'mech-l' })}`;
      s.piece(H.sheet(diagram, W, Hh), { x: 470, y: 700, rot: 2, at: s.line(3, .8), w: W });
      s.draw($('mech'), s.line(4, .3), 1.2);
      s.show($('mech-l'), s.line(4, 1.6), { sfx: 'pin' });
    } },
    /* 5 EVIDENCE (n06) — bars or a table with computed values */
    { line: 5, area: [3, 1], head: ['数字で見ると、', '<u>差は歴然</u>'], build(s) {
      s.piece(H.bars({ id: 'ev', title: 'TODO 比較の題', items: [{ label: 'A', value: 14, text: '14' }, { label: 'B', value: 1, text: '1' }] }), { x: 110, y: 520, rot: -1, at: s.line(5, .1), w: 860 });
      s.grow($('ev-b0'), s.line(5, 1.0)); s.grow($('ev-b1'), s.line(5, 1.4));
    } },
    /* 6 CONSEQUENCE (n07) — a timeline */
    { line: 6, area: [2, 1], head: ['その結果、', '<u>こう変わった</u>'], build(s) {
      const ev = [{ date: '1954', label: 'TODO 出来事', key: true }, { date: '1955', label: 'TODO' }, { date: '1958', label: 'TODO', sub: 'TODO 補足' }];
      s.piece(H.timeline({ id: 'tl', title: 'TODO 年表の題', events: ev, w: 620, h: 860 }), { x: 230, y: 470, rot: 1.2, at: s.line(6, .05), w: 620 });
      ev.forEach((e, i) => s.show($('tl-e' + i), s.line(6, .8 + i * .7), { sfx: 'pin' }));
    } },
    /* 7 PRINCIPLE (n08) — one tactile object (sticker) and a handwritten rule */
    { line: 7, area: [1, 1], head: ['つまり、', '<u>原理</u>はひとつ'], build(s) {
      s.piece(`<img src="${PR('object-sticker.png')}" width="760">`, { x: 160, y: 470, rot: -5, at: s.line(7, .05), w: 760 });
      s.piece(H.hand('TODO 原理を一言で', 42), { x: 110, y: 1300, at: s.line(7, 1.4), mode: 'write', dur: .8, shadow: false });
      s.piece(H.stamp('TODO'), { x: 700, y: 560, rot: -8, at: s.line(7, 2.2), mode: 'pop' });
    } },
    /* 8 TAKEAWAY (n09) — the cover sheet; then the camera pulls back over the whole desk */
    { line: 8, area: [0, 1], head: ['結論の小さい行、', '<u>結論のキーワード</u>'], build(s) {
      s.piece(H.cover({ kicker: 'TODO SUBJECT · YEAR', lines: ['TODO', 'TODO', 'TODO。'], note: 'TODO data line' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
    } },
  ],
});
```

## `promos/vox-shorts/template/template-image-request.json`

```json
{
  "project": "__SLUG__",
  "request_id": "__SLUG__-parts-v1",
  "artifact_name": "__SLUG__-parts-v1",
  "model": "gemini-nano-banana-2.1",
  "aspect_ratio": "3:4",
  "image_size": "1K",
  "mime_type": "image/jpeg",
  "style": "A single straight documentary photograph to be printed and cut out by hand later: one continuous real photo that fills the whole frame edge to edge. Not a collage, no torn or layered paper, no frame, border, mat or photo print edge. Natural slightly desaturated colours, soft film grain. Absolutely no text, letters, numbers, logos, signatures, watermarks, flags with symbols, people or faces anywhere in the image.",
  "images": [
    {"id": "hero-photo", "prompt": "__ONE CONCRETE PHOTO OF THE SUBJECT, e.g. 'Aerial photograph of ... seen from high above. No people.'__"},
    {"id": "context-photo", "aspect_ratio": "16:9", "prompt": "__A WIDE SCENE THAT SETS PLACE OR ERA, e.g. 'A 1950s airfield ... black-and-white photograph style, no markings.'__"},
    {"id": "detail-photo", "prompt": "__A MACRO OR CLOSE-UP THAT SHOWS THE MECHANISM, e.g. 'Macro photograph of ...'__"},
    {"id": "object", "aspect_ratio": "1:1", "cutout": true, "prompt": "__ONE PHYSICAL OBJECT TO CUT OUT, whole object visible, e.g. 'A brass compass, top view.'__"}
  ]
}
```

## `promos/vox-shorts/template/template-narration-request.json`

```json
{
  "project": "__SLUG__",
  "request_id": "__SLUG__-v1",
  "artifact_name": "__SLUG__-v1",
  "model": "gemini-3.8-flash-tts",
  "voice": "Charon",
  "style": "落ち着いた知的なドキュメンタリーのナレーター。調べた事実を一つずつ見せながら語るように、はっきり、少し速めのテンポで。問いかけの行は軽く間を取り、数字や年号は粒立てて。すべての行で、同じ声色と音域を保つ。",
  "duration_seconds": 60,
  "lines": [
    {"id": "n01", "text": "__HOOK: the surprising question or claim, 25-32 characters__"},
    {"id": "n02", "text": "__THE TWIST: the surprising fact with a number__"},
    {"id": "n03", "text": "__THE SOURCE: who / when / where (a document, a person, an event)__"},
    {"id": "n04", "text": "__MECHANISM 1__"},
    {"id": "n05", "text": "__MECHANISM 2__"},
    {"id": "n06", "text": "__EVIDENCE: numbers / comparison__"},
    {"id": "n07", "text": "__CONSEQUENCE__"},
    {"id": "n08", "text": "__PRINCIPLE: the general rule behind it__"},
    {"id": "n09", "text": "__TAKEAWAY: one quiet sentence that reframes the hook__"}
  ]
}
```

## `promos/vox-shorts/template/print.json`

```json
[
  {"src": "generated-images/hero-photo.jpg", "out": "hero.jpg", "mode": "duotone", "args": ["--tint", "#2F5D7C", "--cell", "6.5"]},
  {"src": "generated-images/context-photo.jpg", "out": "context.jpg", "mode": "duotone", "args": ["--tint", "#B07A3C", "--tint-strength", ".55", "--cell", "6.5"]},
  {"src": "generated-images/detail-photo.jpg", "out": "detail.jpg", "mode": "duotone", "args": ["--tint", "#8A6A45", "--tint-strength", ".6", "--cell", "6"]},
  {"src": "generated-images/object.cutout.png", "out": "object-sticker.png", "mode": "sticker", "args": ["--border", "16"]}
]
```

## `promos/vox-greenland/film2/index.html`

```html
<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>地図のうそ（desk）</title>
<link rel="stylesheet" href="../../vox-shorts/fonts/fonts.css"><link rel="stylesheet" href="../../vox-shorts/engine/desk.css">
<script src="../../vox-shorts/vendor/d3-array.min.js"></script><script src="../../vox-shorts/vendor/d3-geo.min.js"></script><script src="../../vox-shorts/vendor/topojson-client.min.js"></script>
<script src="../../vox-shorts/engine/geo.js"></script>
</head><body><div id="stage"></div><script src="../../vox-shorts/engine/desk.js"></script><script src="scenes.js"></script></body></html>
```

## `promos/vox-greenland/film2/scenes.js`

```js
/* vox-greenland, desk edition (reference implementation of docs/runbooks/vox-desk-spec.md).
   One research desk (4x2 screens); the camera travels between pieces of paper and pulls back at the end.
   Maps: Natural Earth 1:50m via d3-geo (exact). Tissot circles and area factors (1/cos^2 latitude) are computed. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
let G, AFR, GL, glA, glB, P1;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: '../film/timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['地図で見ると、グリーンランドは\nアフリカとほぼ同じ大きさです。', 'でも実際の面積は、\nアフリカのほうがおよそ14倍も大きい。',
    '犯人は、\n1569年に作られたメルカトル図法。', '船乗りのための地図でした。\nコンパスの角度を変えずに進む航路が、\nまっすぐの線になる。',
    'その代わりに、北や南へ行くほど\n陸地を大きく引き伸ばします。', '北緯60度では面積がおよそ4倍。\n北緯80度では30倍を超えます。',
    'だから北の果てのグリーンランドは、\n実物よりずっと大きく描かれるのです。', '丸い地球を平らな紙にすると、\nどこかが必ずゆがみます。',
    '地図は、何かを正しく見せるために、\n何かをゆがめているのです。'],
  foot: '地図データ：Natural Earth（PD）　面積：アフリカ3037万km²／グリーンランド216万km²<br>写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  async prepare() {
    G = await VOXGEO.load(); AFR = G.africa(); GL = G.byId(304);
    P1 = d3.geoMercator().center([10, 0]).scale(156).translate([500, 488]);
    const c = d3.geoCentroid(GL), target = P1([20, 4]);
    glA = VOXGEO.pts(GL.geometry, P1);
    glB = VOXGEO.pts(GL.geometry, d3.geoMercator().rotate([-c[0], -c[1]]).scale(156).translate(target));
  },
  scenes: [
    /* 1 — hook: the map, both shapes marked, then Greenland is cut out and carried to the equator at true size */
    { line: 0, area: [0, 0], head: ['地図の上では、', '<u>同じ大きさ</u>？'], build(s) {
      const W = 1000, Hh = 720, path = d3.geoPath(P1), afC = P1(d3.geoCentroid(AFR)), gC = P1(d3.geoCentroid(GL)), id = 'wm';
      const inner = `<path d="${path(AFR)}" fill="url(#${id}t)" stroke="${H.TEAL}" stroke-width="2.4"/>
        <path id="gl0" d="${VOXGEO.path(glA)}" fill="${H.RED}" stroke="#7A1E10" stroke-width="1.5" opacity="0"/>
        <path id="glh" d="${VOXGEO.path(glA)}" fill="none" stroke="${H.RED}" stroke-width="2" stroke-dasharray="5 5" opacity="0"/>
        <defs><filter id="gls" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow id="glsd" dx="2" dy="3" stdDeviation="2" flood-color="#28200f" flood-opacity=".35"/></filter></defs>
        <g id="glp" opacity="0" filter="url(#gls)"><path id="glb" d="${VOXGEO.path(glA)}" fill="none" stroke="#F6F1E4" stroke-width="9" stroke-linejoin="round"/>
          <path id="glf" d="${VOXGEO.path(glA)}" fill="${H.RED}"/><path id="gld" d="${VOXGEO.path(glA)}" fill="url(#${id}d)"/></g>
        <path class="boil" id="lg" d="${H.loop(gC[0] + 4, gC[1] + 10, 120, 96)}" fill="none" stroke="${H.RED}" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        ${H.leader(gC[0] + 70, gC[1] - 30, gC[0] + 250, gC[1] - 90, 'GREENLAND', 'グリーンランド', { id: 'lbg' })}
        ${H.leader(afC[0] + 60, afC[1] - 10, afC[0] + 250, afC[1] + 40, 'AFRICA', 'アフリカ', { id: 'lba' })}`;
      s.piece(H.sheet(H.map(W, Hh, P1, G, { inner, id }), W, Hh), { x: 40, y: 470, rot: -1.2, at: .1, w: W });
      s.tape(10, 450, -24, .55); s.tape(900, 452, 20, .7);
      s.draw($('lg'), s.line(0, 1.0), .6); s.show($('lbg'), s.line(0, 1.3)); s.show($('gl0'), s.line(0, 1.0), { d: .2 });
      s.show($('lba'), s.line(0, 2.5), { sfx: 'pin' });
      const tm = s.snap(s.line(1, .4)), dur = 1.9;
      s.sfx('slide', tm, { raw: true, gain: 1.1, pan: -.3 }); s.sfx('drop', tm + dur, { raw: true, pan: .1 });
      s.anim((t, ts) => {
        const on = t >= tm, f = EI(C((ts - tm) / dur)), lift = on ? Math.sin(Math.PI * C((ts - tm) / dur)) : 0;
        const d = VOXGEO.path(VOXGEO.lerpPts(glA, glB, f));
        ['glb', 'glf', 'gld'].forEach(k => $(k).setAttribute('d', d));
        $('glp').setAttribute('opacity', on ? 1 : 0); $('gl0').style.display = on ? 'none' : '';
        $('glh').setAttribute('opacity', on ? .9 : 0); $('lg').style.opacity = on ? C(1 - (t - tm) / .3) : 1;
        const sd = $('glsd'); sd.setAttribute('dx', (2 + 12 * lift).toFixed(1)); sd.setAttribute('dy', (3 + 20 * lift).toFixed(1)); sd.setAttribute('stdDeviation', (2 + 8 * lift).toFixed(1)); sd.setAttribute('flood-opacity', (.38 - .15 * lift).toFixed(2));
      });
      s.piece(H.hand('これが実物大', 40, H.RED, -4) + H.arrow(250, 40, 350, 80), { x: 130, y: 935, at: tm + dur + .25, mode: 'write', dur: .6, shadow: false });
      s.piece(H.numeral({ label: 'アフリカの面積は', value: '14', unit: '倍', note: '30.37M km² ÷ 2.17M km²' }), { x: 650, y: 1085, rot: 3, at: s.line(1, 2.7), w: 380 });
    } },
    /* 2 — the source: a print and the 1569 title plate */
    { line: 2, area: [1, 0], head: ['犯人は、', '<u>メルカトル</u>図法'], build(s) {
      s.piece(H.print(PR('ship.jpg'), 900, 560, { caption: '16世紀の大型帆船　AI生成イメージ' }), { x: 90, y: 470, rot: 1.5, at: s.line(2, .05), w: 900 });
      s.tape(440, 450, -5, s.line(2, .45), 170);
      s.piece(H.clipping({ id: 'mt', kicker: 'GERARDUS MERCATOR · DUISBURG · 1569', lines: ['Nova et Aucta Orbis Terrae Descriptio', 'ad Usum Navigantium Emendate', 'Accommodata'], underline: [46, 412, 1] }),
        { x: 100, y: 1065, rot: -1.5, at: s.line(2, .95), w: 880 });
      s.draw($('mt-u'), s.line(2, 1.8), .55);
      s.piece(H.hand('＝航海者が使うために', 36, H.RED, -3), { x: 520, y: 1300, at: s.line(2, 2.3), mode: 'write', dur: .7, shadow: false });
    } },
    /* 3 — the mechanism: a constant bearing is a straight line */
    { line: 3, area: [2, 0], head: ['船乗りのための地図。', '角度一定が<u>直線</u>に'], build(s) {
      s.piece(H.print(PR('compass.jpg'), 500, 660, { caption: 'AI生成イメージ' }), { x: 50, y: 450, rot: -3, at: s.line(3, .05), w: 500 });
      s.tape(190, 428, 6, s.line(3, .45));
      const W = 600, Hh = 640, P = d3.geoMercator().center([-42, 38]).scale(380).translate([W / 2, Hh / 2]);
      const a = P([-9.14, 38.72]), b = P([-74.0, 40.71]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const arc = p => `M${p[0]} ${p[1] - 52}A52 52 0 0 0 ${(p[0] + 52 * Math.cos(ang)).toFixed(1)} ${(p[1] + 52 * Math.sin(ang)).toFixed(1)}`;
      const inner = `<path d="M${a[0]} ${a[1] - 90}V${a[1]}M${b[0]} ${b[1] - 90}V${b[1]}" stroke="${H.INK}" stroke-width="1.2" stroke-dasharray="4 4"/>
        <path id="rh" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${H.RED}" stroke-width="6" stroke-linecap="round" fill="none" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <g id="arcs" opacity="0"><path d="${arc(a)}" fill="none" stroke="${H.INK}" stroke-width="2.4"/><path d="${arc(b)}" fill="none" stroke="${H.INK}" stroke-width="2.4"/>
          ${H.serif(a[0] - 40, a[1] - 52, 'θ', { size: 30 })}${H.serif(b[0] - 40, b[1] - 52, 'θ', { size: 30 })}</g>
        <circle cx="${a[0]}" cy="${a[1]}" r="8" fill="${H.INK}"/><circle cx="${b[0]}" cy="${b[1]}" r="8" fill="${H.INK}"/>
        ${H.mono(a[0] - 12, a[1] + 44, 'LISBON', { anchor: 'end', size: 18, ls: 2 })}${H.mono(b[0] + 12, b[1] + 44, 'NEW YORK', { size: 18, ls: 2 })}
        ${H.mono(W - 40, Hh - 46, 'MERIDIANS ARE VERTICAL → BEARING θ IS CONSTANT', { anchor: 'end', size: 16, ls: 1, weight: 500, color: '#555' })}`;
      s.piece(H.sheet(H.map(W, Hh, P, G, { inner, id: 'at' }), W, Hh), { x: 445, y: 700, rot: 2, at: s.line(3, .8), w: W });
      s.tape(700, 680, -14, s.line(3, 1.15));
      s.draw($('rh'), s.line(3, 2.6), 1.1);
      s.show($('arcs'), s.line(3, 3.4), { sfx: 'pin' });
      s.piece(H.hand('ずっと同じ角度', 38, H.RED, -3), { x: 500, y: 1360, at: s.line(3, 3.8), mode: 'write', dur: .6, shadow: false });
    } },
    /* 4 — the cost: equal circles grow toward the pole; the data column is computed */
    { line: 4, area: [3, 0], head: ['北へ行くほど、', '<u>引き伸ばされる</u>'], build(s) {
      const W = 760, Hh = 720, P = d3.geoMercator().center([-20, 0]).scale(150).translate([W / 2, 560]), path = d3.geoPath(P);
      const lats = [0, 30, 60, 80], fac = lats.map(l => 1 / Math.cos(l * Math.PI / 180) ** 2);
      const inner = lats.map((l, i) => `<path id="c${i}" d="${path(d3.geoCircle().center([-30, l]).radius(4.5)())}" fill="${H.RED}" fill-opacity="0" stroke="${H.RED}" stroke-width="3" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('');
      s.piece(H.sheet(H.map(W, Hh, P, G, { inner, id: 'ts' }), W, Hh), { x: 30, y: 470, rot: -1, at: s.line(4, .05), w: W });
      s.tape(330, 452, 3, s.line(4, .4));
      const ys = lats.map(l => P([-30, l])[1]);
      s.piece(H.table({ id: 'af', head: ['LAT.', '面積の倍率'], rows: lats.map((l, i) => [`${l}°`, `×${fac[i] < 10 ? fac[i].toFixed(1) : Math.round(fac[i])}`]), ys, emph: [2, 3], foot: '= 1 / cos²(緯度)' }),
        { x: 790, y: 470, rot: 1.2, at: s.line(4, .7), w: 262 });
      lats.forEach((l, i) => { const t = s.line(4, 1.3 + i * .5); s.draw($('c' + i), t, .45, { sfx: 'pen', gain: .6 }); s.show($('af-r' + i), t + .2); });
      s.anim(t => lats.forEach((l, i) => $('c' + i).setAttribute('fill-opacity', (.22 * C((t - s.line(4, 1.6 + i * .5)) / .3)).toFixed(2))));
      s.piece(H.ring(270, 110), { x: 783, y: ys[2] + 470 - 40, at: s.line(5, .2), mode: 'write', dur: .5, shadow: false });
      s.piece(H.ring(270, 110), { x: 783, y: ys[3] + 470 - 40, at: s.line(5, 2.2), mode: 'write', dur: .5, shadow: false });
    } },
    /* 5 — consequence: two specimens and an exact size comparison */
    { line: 6, area: [3, 1], head: ['だからグリーンランドは', '<u>実物より巨大</u>に'], build(s) {
      s.piece(H.print(PR('ice.jpg'), 470, 590, { caption: 'GREENLAND　AI生成イメージ' }), { x: 50, y: 450, rot: -2, at: s.line(6, .05), w: 470 });
      s.piece(H.print(PR('savanna.jpg'), 470, 590, { caption: 'AFRICA　AI生成イメージ' }), { x: 560, y: 480, rot: 2, at: s.line(6, .55), w: 470 });
      s.tape(230, 430, -6, s.line(6, .35)); s.tape(740, 462, 8, s.line(6, .85));
      s.piece(H.squares({ title: '面積を、正方形にすると', a: { label: 'AFRICA', ja: '3037万km²', value: 30.37 }, b: { label: 'GREENLAND', ja: '216万km²', value: 2.166 } }),
        { x: 150, y: 1090, rot: -.8, at: s.line(6, 1.3), w: 760 });
    } },
    /* 6 — the principle: a sphere cannot be flattened without tearing */
    { line: 7, area: [2, 1], head: ['丸い地球を平らにすると、', '<u>必ずゆがむ</u>'], build(s) {
      s.piece(`<img src="${PR('peel-sticker.png')}" width="780">`, { x: 150, y: 470, rot: -5, at: s.line(7, .05), w: 780 });
      s.piece(H.hand('球は、破らずに平らにできない', 42, H.RED, -3), { x: 110, y: 1300, at: s.line(7, 1.5), mode: 'write', dur: .9, shadow: false });
    } },
    /* 7 — the takeaway: two projections, each right about something; then the pull-back over the desk */
    { line: 8, area: [1, 1], head: ['地図は、何かのために', '何かを<u>ゆがめている</u>'], build(s) {
      const W = 900, h1 = 500, h2 = 460;
      const PM = d3.geoMercator().center([10, 18]).scale(138).translate([W / 2, h1 / 2]);
      const PE = d3.geoEqualEarth().fitExtent([[36, 36], [W - 36, h2 - 36]], { type: 'Sphere' });
      const hi = (P, id) => { const p = d3.geoPath(P); return `<path d="${p(AFR)}" fill="url(#${id}t)" stroke="${H.TEAL}" stroke-width="2"/><path d="${p(GL)}" fill="${H.RED}"/>`; };
      s.piece(H.sheet(H.map(W, h1, PM, G, { inner: hi(PM, 'fm'), id: 'fm' }), W, h1), { x: 90, y: 455, rot: -1.5, at: s.line(8, .05), w: W });
      s.piece(H.sheet(H.map(W, h2, PE, G, { inner: hi(PE, 'fe'), id: 'fe' }), W, h2), { x: 90, y: 965, rot: 1.2, at: s.line(8, .75), w: W });
      s.piece(H.tab('MERCATOR', '角度が正しい'), { x: 640, y: 905, rot: 2.5, at: s.line(8, 1.5), w: 300 });
      s.piece(H.tab('EQUAL EARTH', '面積が正しい'), { x: 120, y: 1365, rot: -2, at: s.line(8, 2.2), w: 300 });
      s.piece(H.cover({ kicker: 'THE MERCATOR PROJECTION · 1569', lines: ['地図は、', 'ゆがんで', 'いる。'], note: 'GREENLAND 2.17M km² · AFRICA 30.37M km²' }),
        { area: [0, 1], x: 110, y: 420, rot: -2, at: s.line(8, .4), sfx: false });
      s.piece(H.tape(170), { area: [0, 1], x: 450, y: 395, rot: 4, at: s.line(8, .5), mode: 'tape', sfx: false });
    } },
  ],
});
```

## `scripts/gemini_image_generate.py`

```python
#!/usr/bin/env python3
"""Gemini image generation (Nano Banana) for video parts: one paid call per image, ledger-guarded.

Request (promos/<name>/image-request*.json):
  {"project": "...", "request_id": "...", "artifact_name": "...",
   "model": "gemini-nano-banana-2.1", "aspect_ratio": "9:16", "image_size": "1K", "mime_type": "image/jpeg",
   "style": "<shared direction prepended to every prompt>",
   "images": [{"id": "paper-doc", "prompt": "...", "cutout": true, "references": ["promos/<name>/asset/ref.png"],
               "aspect_ratio": "1:1", "image_size": "2K"}]}      # per-image aspect_ratio / image_size override the request

Outputs, next to the request (generated-images/):
  <id>.jpg                the generated image (exact bytes returned by the API, no re-encode)
  <id>.cutout.png         only when "cutout": true. Gemini documents no transparent output, so the prompt asks for a flat
                          key-colour background and scripts/cutout_chroma.py removes it. Review every cutout by eye.
  image-result.json       per-image sha256, size, prompt hash, attempt, estimated cost, synthetic-media flag
The shared monthly ledger (logs/gemini-image-usage/YYYY-MM.json) is reserved BEFORE every paid call and reconciled after it.
API shape verified against https://ai.google.dev/gemini-api/docs/image-generation on 2026-12-02 (Interactions API, same
endpoint family as the TTS scripts). All outputs carry a SynthID watermark and must be labelled as AI-generated.
No fallback to other models. Never retry an unknown paid outcome.
"""

import argparse
import base64
import hashlib
import json
import os
import re
import struct
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests

ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions"
API_REVISION = "2026-05-20"
JST = timezone(timedelta(hours=9))
# Standard-tier estimates from https://ai.google.dev/gemini-api/docs/pricing (USD per output image, 2026-12-02).
# Only listed combinations may be requested; anything else is rejected before spending.
PRICE_USD = {
    "gemini-nano-banana-2.1": {"1K": 0.0336, "2K": 0.0504, "4K": 0.113},
    "gemini-3.1-flash-lite-image": {"1K": 0.0336},
}
ASPECTS = {"1:1", "1:4", "1:8", "2:3", "3:2", "3:4", "4:1", "4:3", "4:5", "5:4", "8:1", "9:16", "16:9", "21:9"}
# Live API 2026-12-02: response_format.mime_type accepts only image/jpeg (image/png -> HTTP 400 "Supported values: 'image/jpeg'").
MIME = {"image/jpeg": ".jpg"}
REF_MIME = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp"}
# PROVISIONAL ceilings chosen by the implementer, not by the owner: change here (and note why) once the owner decides.
LIMIT_IMAGES = 40
LIMIT_USD = 3.0
# 2026-12-06: owner approved, in chat (answer to "12月の生成の上限を、毎日3本に必要な分まで上げてよいですか？"):
#   「画像420枚・約15ドル／音声5,600秒に上げる」 -> 2026-12 images 40 -> 420, USD 3.0 -> 15.0 (daily 3 Vox shorts, 12/7-12/31, ~5 images each).
#   Do not raise again without a new owner approval quoted here.
MONTHLY_LIMITS = {"2026-12": (420, 15.0)}  # YYYY-MM -> (images, usd) owner-approved overrides
MAX_IMAGES_PER_REQUEST = 8
MAX_ATTEMPTS_PER_IMAGE = 3
MAX_PROMPT_CHARS = 2000
MAX_REF_BYTES = 7_000_000
ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,40}$")
HEX_RE = re.compile(r"^#[0-9A-Fa-f]{6}$")
KEY_SUFFIX = (" Place the subject alone on a perfectly flat, uniform, {name} ({key}) background: no shadows, no gradient, "
              "no floor, no reflections, none of that colour anywhere on the subject, and keep the whole subject inside the frame with a margin.")
RETRIABLE = {"rejected_no_image", "no_image_returned"}
BLOCKING = {"reserved", "unknown_outcome"}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def validate(request, repo_root=None):
    root = Path(repo_root or Path(__file__).resolve().parents[1]).resolve()
    allowed = {"project", "request_id", "artifact_name", "model", "aspect_ratio", "image_size", "mime_type", "style", "images"}
    extra = set(request) - allowed
    if extra:
        raise ValueError(f"unknown request keys: {sorted(extra)}")
    for key in ("project", "request_id", "artifact_name", "style"):
        if not isinstance(request.get(key), str) or not request[key].strip():
            raise ValueError(f"{key} is required")
    model = request.get("model")
    if model not in PRICE_USD:
        raise ValueError(f"model must be one of {sorted(PRICE_USD)}")
    if request.get("aspect_ratio") not in ASPECTS:
        raise ValueError(f"aspect_ratio must be one of {sorted(ASPECTS)}")
    if request.get("image_size") not in PRICE_USD[model]:
        raise ValueError(f"image_size for {model} must be one of {sorted(PRICE_USD[model])} (uppercase K)")
    if request.get("mime_type", "image/jpeg") not in MIME:
        raise ValueError(f"mime_type must be one of {sorted(MIME)}")
    images = request.get("images")
    if not isinstance(images, list) or not 1 <= len(images) <= MAX_IMAGES_PER_REQUEST:
        raise ValueError(f"images must hold 1..{MAX_IMAGES_PER_REQUEST} items")
    seen = set()
    for image in images:
        extra = set(image) - {"id", "prompt", "cutout", "key", "references", "aspect_ratio", "image_size"}
        if extra:
            raise ValueError(f"unknown image keys: {sorted(extra)}")
        if not ID_RE.match(str(image.get("id", ""))) or image["id"] in seen:
            raise ValueError(f"image id must be unique lowercase [a-z0-9-]: {image.get('id')!r}")
        seen.add(image["id"])
        if image.get("aspect_ratio") is not None and image["aspect_ratio"] not in ASPECTS:
            raise ValueError(f"{image['id']}: aspect_ratio must be one of {sorted(ASPECTS)}")
        if image.get("image_size") is not None and image["image_size"] not in PRICE_USD[model]:
            raise ValueError(f"{image['id']}: image_size for {model} must be one of {sorted(PRICE_USD[model])}")
        prompt = image.get("prompt")
        if not isinstance(prompt, str) or not prompt.strip() or len(prompt) > MAX_PROMPT_CHARS:
            raise ValueError(f"{image['id']}: prompt must be 1..{MAX_PROMPT_CHARS} characters")
        if image.get("key") is not None and not HEX_RE.match(image["key"]):
            raise ValueError(f"{image['id']}: key must be #RRGGBB")
        refs = image.get("references", [])
        if not isinstance(refs, list) or len(refs) > 4:
            raise ValueError(f"{image['id']}: at most 4 references")
        for ref in refs:
            path = (root / ref).resolve()
            if root not in path.parents or not path.is_file() or path.suffix.lower() not in REF_MIME:
                raise ValueError(f"{image['id']}: reference must be an existing png/jpg/webp inside the repository: {ref}")
            if path.stat().st_size > MAX_REF_BYTES:
                raise ValueError(f"{image['id']}: reference too large: {ref}")


def prompt_for(request, image):
    text = request["style"].strip() + "\n\n" + image["prompt"].strip()
    if image.get("cutout"):
        key = (image.get("key") or "#00FF00").upper()
        text += KEY_SUFFIX.format(key=key, name="pure green" if key == "#00FF00" else "pure solid key-colour")
    return text


def body_for(request, image, root):
    content = [{"type": "text", "text": prompt_for(request, image)}]
    for ref in image.get("references", []):
        path = Path(root) / ref
        content.append({"type": "image", "mime_type": REF_MIME[path.suffix.lower()],
                        "data": base64.b64encode(path.read_bytes()).decode("ascii")})
    return {"model": request["model"], "input": content,
            "response_format": {"type": "image", "mime_type": request.get("mime_type", "image/jpeg"),
                                "aspect_ratio": image.get("aspect_ratio") or request["aspect_ratio"],
                                "image_size": image.get("image_size") or request["image_size"]}}


def extract_image(payload):
    """Last generated image block of the response, like the SDK's interaction.output_image. Returns (bytes, mime) or None."""
    found = None
    for step in payload.get("steps", []) or []:
        if step.get("type") != "model_output":
            continue
        for block in step.get("content", []) or []:
            if block.get("type") == "image" and block.get("data"):
                found = (base64.b64decode(block["data"]), block.get("mime_type", "image/jpeg"))
    return found


def image_size_of(data):
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return struct.unpack(">II", data[16:24])
    if data[:2] == b"\xff\xd8":
        i = 2
        while i + 9 < len(data):
            if data[i] != 0xFF:
                i += 1
                continue
            marker = data[i + 1]
            if 0xC0 <= marker <= 0xCF and marker not in (0xC4, 0xC8, 0xCC):
                h, w = struct.unpack(">HH", data[i + 5:i + 9])
                return w, h
            i += 2 + struct.unpack(">H", data[i + 2:i + 4])[0]
    return None, None


def safe_excerpt(payload):
    """Response summary for the attempt log without any base64 image data."""
    texts = [b.get("text", "")[:300] for s in payload.get("steps", []) or [] if s.get("type") == "model_output"
             for b in s.get("content", []) or [] if b.get("type") == "text"]
    return {"top_level_keys": sorted(payload), "status": payload.get("status"), "text": texts[:2]}


def load_ledger(ledger_root, month):
    path = Path(ledger_root) / f"{month}.json"
    images, usd = MONTHLY_LIMITS.get(month, (LIMIT_IMAGES, LIMIT_USD))
    ledger = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {
        "month": month, "reserved_images": 0, "reserved_usd": 0.0, "requests": []}
    ledger["hard_limit_images"], ledger["hard_limit_usd"] = images, usd
    return path, ledger


def save_ledger(path, ledger):
    path.parent.mkdir(parents=True, exist_ok=True)
    ledger["reserved_usd"] = round(ledger["reserved_usd"], 4)
    path.write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def reserve(ledger, request, image, prompt_hash, cost):
    size, aspect = image.get("image_size") or request["image_size"], image.get("aspect_ratio") or request["aspect_ratio"]
    key = f"{request['request_id']}/{image['id']}"
    prior = [e for e in ledger["requests"] if e["key"] == key]
    if any(e["status"] in BLOCKING for e in prior):
        raise RuntimeError(f"{key}: an earlier attempt is {prior[-1]['status']} (paid outcome unknown); check it, do not rebill")
    if any(e["status"] == "generated" for e in prior):
        raise RuntimeError(f"{key}: already generated; reuse the checkpoint")
    if len(prior) >= MAX_ATTEMPTS_PER_IMAGE:
        raise RuntimeError(f"{key}: {MAX_ATTEMPTS_PER_IMAGE} attempts used; change the prompt and request_id")
    if ledger["reserved_images"] + 1 > ledger["hard_limit_images"]:
        raise RuntimeError(f"Monthly Gemini image hard stop: {ledger['reserved_images'] + 1} images exceeds {ledger['hard_limit_images']}")
    if ledger["reserved_usd"] + cost > ledger["hard_limit_usd"] + 1e-9:
        raise RuntimeError(f"Monthly Gemini image hard stop: ${ledger['reserved_usd'] + cost:.3f} exceeds ${ledger['hard_limit_usd']:.2f}")
    entry = {"key": key, "request_id": request["request_id"], "image_id": image["id"], "attempt": len(prior) + 1,
             "run_key": f"promo:{request['project']}", "prompt_sha256": prompt_hash, "model": request["model"],
             "image_size": size, "aspect_ratio": aspect, "estimated_usd": cost,
             "status": "reserved", "generated_at_jst": datetime.now(JST).isoformat(timespec="seconds")}
    ledger["reserved_images"] += 1
    ledger["reserved_usd"] += cost
    ledger["requests"].append(entry)
    return entry


def refund(ledger, entry):
    ledger["reserved_images"] -= 1
    ledger["reserved_usd"] -= entry["estimated_usd"]
    entry["refunded"] = True


def generate(request_path, output_dir, ledger_root, root=None, post=requests.post):
    root = Path(root or Path(__file__).resolve().parents[1]).resolve()
    request_path = Path(request_path)
    request = json.loads(request_path.read_bytes())
    validate(request, root)
    out_dir = request_path.parent / "generated-images"
    out_dir.mkdir(parents=True, exist_ok=True)
    Path(output_dir).mkdir(parents=True, exist_ok=True)
    result_path = out_dir / "image-result.json"
    result = json.loads(result_path.read_text(encoding="utf-8")) if result_path.exists() else {"images": {}}
    result.update({"request_id": request["request_id"], "project": request["project"], "model": request["model"],
                   "synthetic_media": True, "synthid_watermark": True})
    month = datetime.now(JST).strftime("%Y-%m")
    ledger_path, ledger = load_ledger(ledger_root, month)
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    attempts, failures = [], []

    for image in request["images"]:
        body = body_for(request, image, root)
        cost = PRICE_USD[request["model"]][body["response_format"]["image_size"]]
        refs = [sha((root / r).read_bytes()) for r in image.get("references", [])]
        prompt_hash = sha(json.dumps([body["model"], prompt_for(request, image), body["response_format"], refs],
                                     ensure_ascii=False).encode("utf-8"))
        have = result["images"].get(image["id"])
        target = out_dir / have["file"] if have else None
        if have and have.get("prompt_sha256") == prompt_hash and target.exists() and sha(target.read_bytes()) == have["sha256"]:
            print(f"{image['id']}: checkpoint HIT (no API call)")
            (Path(output_dir) / have["file"]).write_bytes(target.read_bytes())
            continue
        if not api_key:
            raise RuntimeError("GEMINI_API_KEY secret is missing; nothing was reserved or generated")
        entry = reserve(ledger, request, image, prompt_hash, cost)
        save_ledger(ledger_path, ledger)
        try:
            r = post(ENDPOINT, json=body, timeout=300,
                     headers={"x-goog-api-key": api_key, "Content-Type": "application/json", "Api-Revision": API_REVISION})
        except requests.RequestException as exc:
            entry["status"] = "unknown_outcome"
            entry["error"] = type(exc).__name__
            save_ledger(ledger_path, ledger)
            raise RuntimeError(f"{image['id']}: request failed ({type(exc).__name__}); outcome unknown, not retrying") from exc
        attempt = {"image_id": image["id"], "attempt": entry["attempt"], "http_status": r.status_code}
        if r.status_code in (400, 422):
            entry["status"] = "rejected_no_image"
            refund(ledger, entry)
            attempt["message"] = r.text[:400]
            failures.append(image["id"])
        elif r.status_code == 402:   # payment_required: the API refused the call (prepaid credit depleted); nothing was billed
            entry["status"] = "rejected_payment_required"
            refund(ledger, entry)
            save_ledger(ledger_path, ledger)
            attempts.append({**attempt, "message": r.text[:400]})
            (Path(output_dir) / "attempts.json").write_text(json.dumps(attempts, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            raise RuntimeError(f"Gemini API HTTP 402 (refused, not billed; top up the prepaid credit, then push the request again): {r.text[:400]}")
        elif not r.ok:
            entry["status"] = "unknown_outcome"
            save_ledger(ledger_path, ledger)
            attempts.append({**attempt, "message": r.text[:400]})
            (Path(output_dir) / "attempts.json").write_text(json.dumps(attempts, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            raise RuntimeError(f"Gemini API HTTP {r.status_code} (outcome unknown, not retrying): {r.text[:400]}")
        else:
            payload = r.json()
            got = extract_image(payload)
            if got is None:
                entry["status"] = "no_image_returned"
                attempt["response"] = safe_excerpt(payload)
                failures.append(image["id"])
            else:
                data, mime = got
                name = image["id"] + {"image/png": ".png"}.get(mime, ".jpg")
                (out_dir / name).write_bytes(data)
                (Path(output_dir) / name).write_bytes(data)
                width, height = image_size_of(data)
                record = {"file": name, "sha256": sha(data), "bytes": len(data), "mime_type": mime, "width": width,
                          "height": height, "prompt_sha256": prompt_hash, "attempt": entry["attempt"],
                          "estimated_usd": cost, "generated_at_jst": datetime.now(JST).isoformat(timespec="seconds")}
                if image.get("cutout"):
                    import cutout_chroma
                    cut = cutout_chroma.cutout(data, key=cutout_chroma.parse_hex(image["key"]) if image.get("key") else None)
                    cname = image["id"] + ".cutout.png"
                    (out_dir / cname).write_bytes(cut)
                    (Path(output_dir) / cname).write_bytes(cut)
                    record["cutout_file"], record["cutout_sha256"] = cname, sha(cut)
                result["images"][image["id"]] = record
                entry["status"], entry["output_sha256"] = "generated", record["sha256"]
        attempts.append(attempt)
        save_ledger(ledger_path, ledger)
        result_path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    (Path(output_dir) / "attempts.json").write_text(json.dumps(attempts, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    result_path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if failures:
        raise RuntimeError(f"No image for: {', '.join(failures)} (see attempts.json); successful images were kept")
    print(f"Generated/verified {len(request['images'])} image(s); ledger {ledger['reserved_images']}/{ledger['hard_limit_images']} images, "
          f"${ledger['reserved_usd']:.3f}/${ledger['hard_limit_usd']:.2f}")


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--request", required=True)
    parser.add_argument("--output-dir", required=True)
    parser.add_argument("--ledger-root", default="logs/gemini-image-usage")
    args = parser.parse_args()
    generate(Path(args.request), Path(args.output_dir), Path(args.ledger_root))


if __name__ == "__main__":
    main()
```

## `scripts/cutout_chroma.py`

```python
#!/usr/bin/env python3
"""Remove a flat key-colour background from a generated image: soft alpha, despill, 1 px edge shrink.

Gemini image output documents no transparency, so parts are generated on a flat key colour (default #00FF00) and keyed out
here. This is deterministic and cheap but not magic: hair, glass and key-coloured subjects need a human look, and the
runbook requires reviewing every cutout on dark and light backgrounds before it goes into a video.
"""
import argparse
import io
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def parse_hex(value):
    value = value.lstrip("#")
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))


def border_key(rgb, ring=6):
    """Median colour of the outer ring and how far the ring itself strays from it (generated key backgrounds are not flat)."""
    edge = np.concatenate([rgb[:ring].reshape(-1, 3), rgb[-ring:].reshape(-1, 3), rgb[:, :ring].reshape(-1, 3), rgb[:, -ring:].reshape(-1, 3)])
    key = np.median(edge, axis=0)
    spread = np.percentile(np.sqrt(((edge - key) ** 2).sum(axis=1)), 99.5)
    return key, spread


def cutout(png_bytes, key=None, lo=None, hi=None, shrink=1, band=6):
    """key=None measures the background from the image border (recommended); a fixed key keeps the old behaviour."""
    img = Image.open(io.BytesIO(png_bytes)).convert("RGB")
    rgb = np.asarray(img).astype(np.float32)
    if key is None:
        key_arr, spread = border_key(rgb)
        lo = lo if lo is not None else max(70.0, spread + 25.0)
    else:
        key_arr = np.array(key, dtype=np.float32)
        lo = lo if lo is not None else 70.0
    hi = hi if hi is not None else lo + 80.0
    dist = np.sqrt(((rgb - key_arr) ** 2).sum(axis=2))
    alpha = np.clip((dist - lo) / (hi - lo), 0.0, 1.0)
    # Only background connected to the image border may turn transparent: green-ish colours inside the subject
    # (land, foliage, teal glass) stay opaque unless they are within a few pixels of real background.
    bgmask = Image.fromarray(((dist < lo) * 255).astype(np.uint8)).copy()  # fromarray can share read-only memory: draw on a copy
    h, w = dist.shape
    border = [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
    for xy in border:
        if bgmask.getpixel(xy) == 255:
            ImageDraw.floodfill(bgmask, xy, 128)
    outside = np.asarray(bgmask) == 128
    near = np.asarray(Image.fromarray((outside * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0
    alpha = np.where(near, alpha, 1.0)
    alpha[outside] = 0.0
    # Enclosed pockets of pure backdrop (the gap in a ring or between petals) are transparent too; only colours far
    # closer to the key than any real subject colour qualify, so green land or foliage inside the subject stays opaque.
    pocket = dist < 0.45 * lo
    alpha[pocket] = 0.0
    alpha_img = Image.fromarray((alpha * 255).astype(np.uint8))
    for _ in range(max(0, shrink)):
        alpha_img = alpha_img.filter(ImageFilter.MinFilter(3))
    alpha = np.asarray(alpha_img).astype(np.float32) / 255.0
    # Despill only in a band around removed background, never in the interior of the subject.
    hole = Image.fromarray(((alpha < 0.5) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * band + 1))
    edge = np.asarray(hole) > 0
    if key_arr[1] >= key_arr[0] and key_arr[1] >= key_arr[2]:  # green key: clamp green to the other channels
        limit = np.maximum(rgb[..., 0], rgb[..., 2])
        rgb[..., 1] = np.where(edge, np.minimum(rgb[..., 1], limit), rgb[..., 1])
    out = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), (alpha * 255).astype(np.uint8)])
    buf = io.BytesIO()
    Image.fromarray(out, "RGBA").save(buf, format="PNG", optimize=True)
    return buf.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("src")
    parser.add_argument("dst")
    parser.add_argument("--key", default=None, help="#RRGGBB; default measures the background from the image border")
    args = parser.parse_args()
    Path(args.dst).write_bytes(cutout(Path(args.src).read_bytes(), key=parse_hex(args.key) if args.key else None))


if __name__ == "__main__":
    main()
```

## `.github/workflows/gemini-image-generation.yml`

```yaml
name: Generate Gemini images (video parts)

# Same shape as gemini-38-promo-narration.yml: a committed request file (or a manual dispatch) triggers ONE ledger-guarded run.
# Paid calls: one per image, reserved in logs/gemini-image-usage/YYYY-MM.json before the call. See docs/runbooks/gemini-images.md.
on:
  push:
    branches: [main]
    paths:
      - 'promos/**/image-request*.json'
  workflow_dispatch:
    inputs:
      request_path:
        description: Repository path to promos/<name>/image-request*.json
        required: true
        type: string

permissions:
  contents: write

concurrency:
  group: gemini-image-generation-${{ github.ref }}
  cancel-in-progress: false

jobs:
  generate:
    runs-on: ubuntu-latest
    env:
      GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
      DISPATCH_PATH: ${{ inputs.request_path }}
      OUTPUT_DIR: image-output
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 2
      - name: Resolve request
        shell: bash
        run: |
          set -euo pipefail
          if [[ "$GITHUB_EVENT_NAME" == workflow_dispatch ]]; then
            request="$DISPATCH_PATH"
          else
            request="$(git diff --name-only '${{ github.event.before }}' "$GITHUB_SHA" -- 'promos/**/image-request*.json' | head -n 1)"
          fi
          [[ "$request" == promos/*/image-request*.json && -f "$request" ]]
          echo "REQUEST_PATH=$request" >> "$GITHUB_ENV"
          echo "ARTIFACT_NAME=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["artifact_name"])' "$request")" >> "$GITHUB_ENV"
      - name: Move to latest main before reserving (serialized runs start on older commits)
        shell: bash
        run: |
          set -euo pipefail
          git fetch --no-tags --depth=2 origin main
          git reset -q --hard FETCH_HEAD
          # The request bytes must be exactly those of the triggering commit (dispatch runs on main already).
          if [[ "$GITHUB_EVENT_NAME" != workflow_dispatch ]]; then
            cmp <(git show "$GITHUB_SHA:$REQUEST_PATH") "$REQUEST_PATH"
          fi
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - run: python -m pip install 'requests>=2.32,<3' 'Pillow>=10,<14' 'numpy>=1.26,<3'
      - name: Generate images (one paid call per image, ledger reserved first)
        shell: bash
        run: |
          set -euo pipefail
          mkdir -p "$OUTPUT_DIR"
          python scripts/gemini_image_generate.py --request "$REQUEST_PATH" --output-dir "$OUTPUT_DIR" 2>&1 | tee "$OUTPUT_DIR/generation.log"
      - name: Upload images for review
        if: always()
        continue-on-error: true   # images are persisted by the commit below; a full artifact quota must not fail the run
        uses: actions/upload-artifact@v4
        with:
          name: ${{ env.ARTIFACT_NAME }}-gemini-images
          path: |
            ${{ env.OUTPUT_DIR }}/*
            logs/gemini-image-usage/*.json
          if-no-files-found: warn
          retention-days: 3
      - name: Persist ledger, images and result
        if: always()
        shell: bash
        run: |
          set -euo pipefail
          git config user.name 'github-actions[bot]'
          git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
          [[ -d logs/gemini-image-usage ]] && git add logs/gemini-image-usage
          dir="$(dirname "$REQUEST_PATH")"
          if [[ -d "$dir/generated-images" ]]; then
            git add "$dir/generated-images"
          fi
          if [[ -f "$OUTPUT_DIR/generation.log" ]] && ! grep -q '^Generated/verified' "$OUTPUT_DIR/generation.log"; then
            mkdir -p "$dir/generated-images"
            python3 - "$OUTPUT_DIR/generation.log" "$OUTPUT_DIR/attempts.json" "$dir/generated-images/image-error.json" <<'PY'
          import json, sys
          from pathlib import Path
          log = Path(sys.argv[1]).read_text(encoding="utf-8", errors="replace")
          att = Path(sys.argv[2])
          out = {"error_tail": log[-2000:]}
          if att.exists():
              out["attempts"] = json.loads(att.read_text(encoding="utf-8"))
          Path(sys.argv[3]).write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
          PY
            git add "$dir/generated-images/image-error.json"
          fi
          if ! git diff --cached --quiet; then
            git commit -m "Record Gemini image generation outcome for $ARTIFACT_NAME"
            # main moves while a run generates (other sessions push), so retry like the narration workflow
            ok=0
            for i in 1 2 3 4 5; do
              if git pull --rebase origin main && git push origin HEAD:main; then ok=1; break; fi
              sleep $((i * 5))
            done
            [[ "$ok" == 1 ]]
          fi
```

---

## 付録 A: vendor（インライン化しない）

`promos/vox-shorts/vendor/` は npm から取得したまま置いている（ライセンス同梱）。作り直すとき:

```bash
mkdir -p /tmp/v && cd /tmp/v && npm init -y >/dev/null && npm install world-atlas@2.0.2 topojson-client@3.1.0 d3-geo@3.1.1 d3-array@3.2.4
cp node_modules/d3-geo/dist/d3-geo.min.js node_modules/d3-array/dist/d3-array.min.js node_modules/topojson-client/dist/topojson-client.min.js \
   node_modules/world-atlas/countries-50m.json <repo>/promos/vox-shorts/vendor/
```

机の紙: `promos/vox-sky/generated-images/paper-bg.jpg`（Gemini 生成、9:16、768×1376）。音声生成は既存の `scripts/gemini_38_promo_narration.py` と `.github/workflows/gemini-38-promo-narration.yml` を使う。

