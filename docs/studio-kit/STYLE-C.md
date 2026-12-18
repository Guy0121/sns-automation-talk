# STYLE-C.md — C 紙のジオラマ（気持ち・恋・家族の話）

**状態（2026-12-18）：全編の見本はあるが、共通エンジンは途中。** E のような `make.py new --style C` はまだ使えない（`promos/studio/templates/C` が無い）。

- 手本の全編：`promos/vox-mere`（公開済み、動画 ID qysjaCkbNY8）。`film/world.js`（紙の舞台・人形・小道具・字幕・出典）、`film/util.js`、`film/main.js`（場面を回す）、`film/s12.js`・`s345.js`・`s678.js`（場面）、`sound.py`（室内楽：ピチカート、オルゴール、紙の効果音）、`DESIGN.md`（**場面を書く人向けの規則：窓 A/Z、API、パレット、文字**）。分解：`examples/vox-mere.md`。
- 6 秒の見本：`promos/lab-paper`。
- 共通化の途中：`promos/studio/engine/c/`（`util.js`、`world.js`、`beats.js`、`main.js` まであるが、`score.py`・`API.md`・テンプレート・検証は無い）と `promos/kit-regress-c/`（検証の準備）。**この途中の物は信用しない**。共通化を続けるなら、E の手順（`promos/studio/engine/e/`、`templates/E/`、`kit-regress-e` で画素の差 0 を確かめる）をそのまま真似る。
- C で新しい作品を作る最短の道：`promos/vox-mere` を `promos/<slug>/` に写し、`film/s*.js`・`film/world.js` 内の作品固有の物（字幕 `CAPS`、出典、場面）を台本に合わせて書き換え、`sound.py` と `DESIGN.md` を更新する。台本・タイミング・音量・検査・投稿は E と同じ（PIPELINE.md、QA.md）。
- 見た目の決まり：紙の舞台（アーチの幕）、5 層以上の視差、紙の質感と層ごとの影、温かい色（クリーム・テラコッタ・マスタード・ティール・紺）、関節のある紙の人形、飛び出す絵本のように立ち上がる切り紙の文字、紙の帯の字幕。使う話：恋・家族・孤独・救い（気持ちの物語）。
