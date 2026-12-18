# SOUND.md — 曲・効果音・音ハメ・音量

仕組み：場面が `S.sfx(名前, t, {…})` と `S.cue(名前, t)` を出す → `render.cjs` が `build/events.json`・`build/music.json` に書く → `promos/studio/audio.py` が読み、作品の `sound.py` の `music(m, events)` で曲、効果音の表で効果音を**全部 Python で合成**（サンプル音源なし、48 kHz ステレオ）→ 声と混ぜて −14 LUFS。声は `promos/vox-shorts/vox.py` の `vo_chain`（1 行目だけ近い響きにして音量を揃える）。

## 1. 曲の作り方（E の共通エンジン）

`sound.py`（テンプレートのまま使う。中身は `promos/studio/engine/e/score.py`）：
```python
PLAN = {"preset": "bright", "transpose": 0, "answer_line": 7}
def music(m, events): return E.score(m, events, PLAN)
SFX = dict(E.SFX); GAIN = dict(E.GAIN); MIX = dict(E.MIX)     # MIX = {"music": .55, "sfx": .58, "duck_db": -10}
```
- **preset**：`bright`（vox-loss：ト長調、フューチャーベース、遊び心。L2 groove → L3 groove2 → L4 build → L5 full）、`tension`（vox-obey：ホ短調、時計の刻み、不穏。L2 groove → L3 groove2、以降は合図）。どちらも**答えの語で、その映画で最初の主音の和音（Gmaj9）に着地**する。それまでの和音は主音に触れない（待たせる）。曲全体は 120 BPM。`transpose`（半音、−5〜+4）で調を変えられる（効果音は変わらない）。
- **曲の合図（cue）**：`config.js` の `music` と、場面の `S.cue(名前, t)`。`build`（フィルターが開く・スネアロール）、`stop`（テープストップして次の合図まで無音）、`break`（半拍の緊張）、`resume`（暖かい groove）、`riser`（次の合図まで上げる）、`drop`（衝撃＋全開。`answer_line` の開始 −0.6 秒以降が**大きな drop**）、`outro`（最初の intro へつながる）、`tease`（問いの音）、`hit {vel}`（和音の一撃）。同じ名前の合図を場面が ±0.75 秒以内に出すと、config の既定を置き換える。
- **エネルギーの曲線（全作品共通）**：ささやき（intro、静か）→ groove → groove2 → build → ひっくり返しで**止める（stop・break）** → riser → 「つまり答えは」は**無音** → 答えの語で**最大の drop** → outro（最初へ）。
- 曲を作り込みたいとき：`promos/studio/engine/e/score.py` の `PRESETS`（和音進行 `prog`、フィルター `cut`、音量 `vel`）を読む。共有ファイルは書き換えず、作品の `sound.py` で `music()` を自分で書く（`audio.py` の `kick`・`pluck`・`pad`・`ep` などの楽器と `put`・`reverb` が使える。`promos/lab-manga/sound.py`・`promos/vox-mere/sound.py` が自作の例）。
- 低音：スマホのスピーカー向けに 100 Hz 以下は約 −5 dB、キックは打撃の高域（1.5〜5 kHz）を足す。声の帯域（1〜5 kHz）を曲が埋めない。

## 2. 効果音（`S.sfx`）

- 一覧と鳴り方：`promos/studio/engine/e/API.md` §14 の表（56 種：名前・どんな音・いつ使うか・引数・gain）＋ `audio.py` 内蔵の 39 種（`promos/studio/SPEC-vox-jam.md` §11）。作品だけの音は `sound.py` の `SFX["名前"] = fn`（`ev` → 48 kHz の配列。`GAIN["名前"]` も）。
- よく使う物：`whoosh {dur, pitch, sub}`（島の whip ごとに必ず）、`bub {note}`（人・物が出るたび。ペンタトニックで 1 音ずつ上げる）、`block {pitch}`（文字 1 つごと）、`stamp`／`impact_small`／`impact_boom`（叩きつけ）、`price_tick`（数が上がるたび）、`sparkle`、`glow`、`question_ping`、`confetti_pop`、`swish`。
- 全部の効果音の gain の目安は 0.2〜0.5（`GAIN` に既定がある）。大きな衝撃だけ 0.6〜0.8。

## 3. 音ハメの規則

1. 画面の動き 1 つに、同じコマ（`S.q` の格子）の効果音 1 つ。**時刻は絵のコードと同じ変数を使う**（ずれない）。
2. 1 行あたり 20 個以上（公開済み 3 本は 20〜59）。声の間の効果音の空白は 2 秒未満（3.5 秒超は FAIL）。
3. 大きな瞬間（答え・ひっくり返し）は、**直前を無音**にして落差を作る（曲 `stop`、効果音を止める）。
4. 同じ瞬間に 3 つ以上重ねない。声が読まれている間の効果音は声より 6 dB 以上小さく（check.py の audio が、効果音が声を 5〜12 dB 超える所を WARN）。
5. ささやきの行は曲と効果音を小さく（ささやきの下では曲をさらに −6 dB。`audio.py` が自動）。
6. 効果音の約半数（公開版で 53〜61%）が 1/16 の格子に乗る。`check.py` の sync が 45% 未満で WARN。

## 4. 音量の目標

| 項目 | 目標 | 確認 |
|---|---|---|
| 全体 | −14 LUFS（−15〜−13） | `make.py qa` |
| ピーク | −1 dBTP 以下（mp4 で測る。**AAC に通すと約 2 dB 上がる**ので、WAV で −3 dBTP に抑えてある：`audio.py` の `loudnorm`） | `make.py qa` |
| 声と曲の差 | 声の出ている所で曲が声より 6 dB 以上小さい | `check.py` audio |
| 無音 | −50 dBFS 以下が 1 秒以上続かない（意図した無音は `S.cue('silence_ok', t, {dur})`） | `check.py` audio |

## 5. 聞けないときの検査（AI は音を聞けない）

- 0.5 秒ごとの音量：`python3 promos/studio/audio.py demo <slug>` で `build/music_only.wav`・`sfx_only.wav` ができる。numpy で 0.25〜0.5 秒ごとの RMS を出し、意図しない穴（−40 dB 未満）、割れ（±1 超）がないか、衝撃の所が持ち上がっているか見る。
- スペクトログラム：`ffmpeg -i build/mix.wav -lavfi showspectrumpic=s=1600x500:legend=1 out.png` を見る。低音が過剰（20〜80 Hz が 50% 超）なら `sound.py` の MIX を下げる。
- **耳での確認はできない**ので、投稿後にオーナーの感想を聞く（報告に「音は数値のみ検査」と書く）。
