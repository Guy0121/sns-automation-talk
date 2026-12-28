# 共通の作り方（P01-A・P02-A・R03-A・P03-C）

1 本＝4 つのファイル。**絵も音も、声の時刻だけで動く**（`work.py` の `events` が、語を言う瞬間を絵と音に配る）。だから声を録り直しても、全部がずれずについてくる。

## 0. 準備（まっさらな環境で 1 回だけ）

```bash
git clone https://github.com/Guy0121/sns-automation-talk && cd sns-automation-talk   # 履歴が大きい。--depth 1 でもよい
bash formats/setup.sh      # 楽器の音源・Python の道具・書体（書体の取得に 10 分ほどかかることがある）。Node.js と Playwright（Chromium）は先に入れておく
```
要る権限：このリポジトリへの push と、GitHub Actions の起動（`gh`）。声の API の鍵は GitHub Secrets にあり、手元には要らない。

## 1. 企画（台本より先に）

1. [担当する公開枠](../docs/runbooks/daily-vox.md#担当と公開枠2026-12-28) を確認し、題材は `promos/studio/styles/ADOPTED.md` の表にある自分の枠から選ぶ。無くなったら、同じ基準で足す。
2. ひな形を作る：`python3 formats/format.py new p01a <slug>`（p01a・p02a・r03a・p03c）。
3. `PLAN.md` を埋める。**視聴者の本音**（口に出さない気持ち）→ **答え 1 文** → 理由 2 つまで → **持ち帰る考え方 1 文**。
4. 出典を調べる。だれに、何をさせて、どうなったか。追試も探す。どこまで確かめたか（原文／要旨／検索の引用）を書く。

## 2. 台本（7〜9 行、230〜270 字、30〜40 秒）

- 1 行目：最初の 2 秒で言い切る。問いかけだけにしない。
- 構成を 2〜3 案書いて 1 つ選ぶ。初稿を読み返し、**話が飛ぶ所**を直した改稿を PLAN.md に残す（例：`docs/studio-kit/examples/星ひとつのホテル.md`、手順 `docs/studio-kit/STORY.md`。声と尺は、ここと型の README を優先）。
- どの行も、見ている人の「だから私は？」に答えているか。答えていない行は削る。
- 途中で一度ひっくり返す。答えの行は「つまり答えは、〜から」。最後の行は、試せる一言か、本人に返す一言。
- 数字は 3 つまで。`LINES` の 3 つ目に、一文ごとの演技を英語で書く。

## 3. 仮の時刻で、絵を先に作る（無料）

```bash
cd promos/studio/styles
python3 work.py est <slug>                         # 声が無くても、字数から仮の時刻を作る
python3 work.py sheet <slug> 0,0.5,1,2,3.5,5,…      # 静止画を並べて見る → build/w-<slug>/contact.png
python3 work.py mix <slug>                         # 曲と効果音 → build/w-<slug>/mix.wav と数字
```

**時刻の取り方**（秒を直に書かない）

| 書く所 | 使う物 |
|---|---|
| `work.py` の `events(T)` | `T.kw('b','九割')` その語を言う瞬間／`T.end('b','九割')` 言い終わり／`T.a`・`T.a1` 行の始まり・終わり／`T.cuts[i]` 場面の頭／`T.q(t)` 半拍に寄せる／`T.beat` 1 拍 |
| `film.js` | `S.ev.<名前>`（配列）、`S.kw('b','九割')`、`S.t.a`・`S.t.a1`、`S.cut[i]`、`S.D` 全体の長さ、`S.q(t)` |
| `score.py` | `m.ev('名前')` 1 つ、`m.evs('名前')` 全部、`secs(m)` 場面ごとの拍 |

台本の語を変えたら、`T.kw` と `S.kw` と `pages({...})` の語も変える（無い語はエラーで止まる）。

**絵の道具**（`core/core.js`）：`seg(t, 始, 終, E.out3)` 0→1、`mix(a, b, k)`、`at(g, x, y, 回転, 大きさ, fn)`、`fade(g, 濃さ, fn)`、`text`・`chars`（一字ずつ）・`vert`（縦書き）、`hash(n)` 決まった乱数、`step(t, 12)` コマ落とし。人物は `FIG.figure(g, FIG.CAST[0〜7], {paint, walk, amp, arm, tilt})` と、正面の `FIG.pic`。`Math.random`・実時間・CSS アニメは使わない。

**何を描くか**は [SCENES.md](SCENES.md)：行の「関係」を選ぶ → 主役の物を決める → 型の見せ方にする。ひな形の絵（服、人の列、灯りの球、廊下の人）をそのまま使い回さない。

**絵の決まり**
- 0 コマ目に見出しと主役がそろっている（登場は負の時刻から始める）。
- 1 場面 1 つの見せ場。**音を消して 2 秒見て、意味が分かる**図にする。数は「人・物が動く量」で見せる。
- 同じ物を最後まで追わせる。場面が変わっても、主役や形を引き継ぐ。
- 見出し（結論）と字幕（語り）を同じ文にしない。
- 文字は x 60〜1000・y 110〜1660 の中。右端は YouTube のボタンが重なるので、主役は x 500 を中心に置く。
- 0.5 秒より長く完全に止まる所を作らない（ゆっくり寄る、揺れる、でよい）。
- 図・再現・たとえには「模式図」「再現映像」「たとえ」と小さく書く。

## 4. 声（有料。GitHub Actions だけ）

```bash
python3 work.py req <担当>-MMDD <slug> > voice/req-<担当>-MMDD.json      # 担当＝claude か codex。push の前に、実行中の Actions が無いことを見る（README の「分担と連携」）
python3 ../../../scripts/gemini_voice_lab.py --request voice/req-<担当>-MMDD.json --check     # 形だけ確かめる（通信なし・無料）
# commit して main へ push → Actions「Gemini voice lab」→ git pull → voice/<request_id>/<slug>.flac
python3 work.py prep <slug>      # 切り分け・拍合わせ・読み間違いの検査。「台本との一致」と「聞え」を必ず読む
```
- 型の声・話し方は `narr/cast.py` に入っていて、`work.py req` が付ける。変えない。演技の指示は 400 字まで。
- 1 日 100 回まで（日本時間 17:00 ごろ戻る）。月の上限は `logs/gemini-tts-usage/`。
- 読み違い → `work.py` に `SAY = {"b": "かなで書いた文"}` を足し、**新しい request_id** で録り直す（例：四十九日→しじゅうくにち、百七人→ひゃくしにん と読まれた）。

## 5. 仕上げ

```bash
python3 work.py sheet <slug> …                     # 声の本当の時刻で、もう一度全部の場面を見る
python3 work.py mix <slug> && python3 work.py render <slug> && python3 work.py qa <slug>     # render は数分。qa が "pass": true
python3 audio/check_req.py <担当>-check-MMDD <slug> > voice/req-<担当>-check-MMDD.json     # push すると、音を聞ける AI が 1 回聞く（1 本 1 円未満）→ voice/<request_id>/listen.json
```
**投稿してよい条件（全部）**
- [ ] `qa` が合格（1080×1920・60fps・28〜41 秒・音量 −16.5〜−13・ピーク −0.8 以下・文字のはみ出しなし）
- [ ] 目で見た：0 秒／各場面の変わり目の前後／いちばん大きい見せ場／最後の 0.5 秒。読めない・重なる・意味が分からない所が無い
- [ ] 答えの文字が 0.7 秒以上出ている（足りなければ `PAUSE = {"行": 秒}`）
- [ ] 語りが曲より 12 dB ほど上（`mix` の `voice_over_bed`。11 を切ったら曲か効果音を下げる）。`events_without_sound` に、意図しない見せ場が無い
- [ ] 聞き取り検査に、読み違い・音切れ・埋もれた語りが無い（あれば直して、差し替えは `work.py mux`）
- [ ] 台本の事実が PLAN.md の出典と合っている
- [ ] 出来に確信がある

## 6. 投稿

1. `git pull`。`state/<日付>-<slug>.json` と `queue/<日付>-<slug>/` が無いことを見る（別の AI が先に出していることがある）。
2. `works/<slug>/final/meta.json` を書く（見本 `queue/2026-12-26-average/meta.json`：title、description＝要約・出典・創作の部分・`#Shorts`、tags、`"privacy": "public"`、**`"publish_at": "YYYY-MM-DDT12:00:00+09:00"`（Codex は 17:00）**）→ `python3 work.py hold <slug>` → `python3 work.py queue <slug> <日付>`。
3. README の 3 つの検査 → commit → main へ push。`publish_at` があれば、早く入れても YouTube が予約にして、その時刻に公開する。`publish_at` が無いと、次の自動処理ですぐ公開されるので注意。
4. 予行 → 本番：
```bash
R=repos/Guy0121/sns-automation-talk/actions/workflows/saru-youtube-publish.yml/dispatches
gh api -X POST $R -f ref=main -f 'inputs[dry_run]=true' -f 'inputs[max_items]=1'     # ログで、対象がこの 1 本だけなのを見る
gh api -X POST $R -f ref=main -f 'inputs[dry_run]=false' -f 'inputs[max_items]=1'
```
5. `git pull` → `state/<日付>-<slug>.json` の `video_id` を見る。予約中は `"status": "scheduled"`。公開時刻を過ぎたら、もう一度 `dry_run=true` で起動して、ログの privacy が public なのを確かめ、state を `uploaded`・`public` に直す。`started` のままなら再投稿せず報告。YouTube は 1 日 6 本まで。
6. 記録する（README の「更新の決まり」）。

## 困ったとき

| 起きたこと | すること |
|---|---|
| HTTP 402 | 残高切れ。課金なし。その日は止めて報告。戻ったら同じ依頼を手動で起動 |
| HTTP 429 | 1 日 100 回の上限。17:00 ごろまで待つ。同じ依頼で続きから |
| `語が無い a ○○` | `film.js` の語が台本に無い |
| 文字が四角や別の書体になる | `python3 promos/studio/make.py setup` |
| 曲が鳴らない・音源が無い | `bash formats/setup.sh` |
| push が断られた | `git pull --no-rebase` してもう一度。上書きの push はしない |
| 書き出しが ffmpeg で失敗 | 同じ作品の書き出しが 2 つ走っていないかを見る（コマが消される）。1 つにして走らせ直す |
| 聞き取り検査で「息の音・吸気音」 | その作品の `work.py` に `GATE = True`（合間だけ下げる） |
| 投稿が 403 | 1 日の割り当て超過。17:00 JST を過ぎてから出し直す |
