# vox-sunk — 「元を取ろうとして、なぜ損を重ねるのか」 (style E ミニチュア3D)

Fill this in BEFORE writing scenes; keep it true while you work. Engine reference: `promos/studio/engine/e/API.md`.
Worked examples: `promos/kit-demo-e` (made from this template), `promos/vox-loss/DESIGN.md`, `promos/vox-obey/DESIGN.md` (published films).

One sentence: 食べ放題で苦しいのに皿を取り続けるのは、払った分が惜しくて、もう戻らないお金を取り返そうとするから（サンクコスト）。迷ったら「今日が初めてでも、お金を払ってこれをやりますか」と聞く。

## Narration (8 lines, ~40–50 s, line 1 whispered)

| # | role | text (exactly what the voice says) | chars |
|---|---|---|---|
| 1 | hook (whisper) | もう苦しいのに、元を取ろうと、まだ食べ放題の皿を取っていませんか。 | 31 |
| 2 | setup: the study | 劇場の年間チケットを、三つの値段のどれかで、ランダムに売った実験がありました。 | 38 |
| 3 | result | 割引なしで買った人のほうが、そのあと、劇場にたくさん通いました。 | 31 |
| 4 | meaning | 同じ劇なのに、高く払った人ほど、行かないと損だと感じたと考えられています。 | 36 |
| 5 | twist (ところが) | ところが、時間や手間をつぎ込んだだけだと、この効果は弱いという研究もあります。 | 38 |
| 6 | explanation | 払ったお金は戻らないのに、払ったという事実だけが、次の判断を引っ張るのです。 | 37 |
| 7 | answer | つまり答えは、払った分が惜しくて、もう戻らないお金を、取り返そうとするから。 | 37 |
| 8 | takeaway (loops into 1) | だから迷ったら聞いてみて。今日が初めてでも、お金を払ってこれをやりますか。 | 36 |

Timing (film/phrases.json, D = 38.91 s): L1 0.35–4.10, L2 4.38–8.50, L3 8.78–12.49, L4 12.77–17.09, L5 17.37–21.61, L6 21.89–26.34, L7 26.62–31.30, L8 31.58–36.51.
On screen: no amounts of money and no digits (the only number is the source pill 「Arkes & Blumer (1985)」, lines 2–7). Prices are sizes of ticket cards.

Rules that the checker (`make.py check`) enforces: 8 lines, line 1 ≤ 40 characters, at most 3 numbers on screen, 35–58 s, every
spoken word in the captions (FILM.captions), no speech stretch > 3.5 s without an SFX, text inside x 60–1000 / y 220–1520, loop.

## Why it does not get boring (keep all of these)

- A new visual idea on every narration phrase (~every 1.5–2 s): pop, swap, slam, whip, number, letter. Never a still camera.
- Each line lives on its own island; the camera whips there at the line start (A) with a whoosh, and orbits 5–9°/s while it plays.
- Every visual hit lands on a keyword, snapped to the 120 BPM grid (`S.q`), with its sound on the same frame (and a punch for big ones).
- Numbers become objects (towers, crowds split 7:3, a scale that slams), not text.
- Energy curve: whisper → groove → build → the twist STOPS everything (silence, grey) → explanation → silence → THE big drop on
  the answer word (biggest visual + first tonic chord of the score) → gentle outro that loops into the whisper.
- The last frame equals frame 0 (camera on CAM0, hero idle): the Short loops seamlessly.

## Beat sheet (one row per beat; times = keywords, never seconds)

| line | island / camera | keyword → what happens on screen | sound (S.sfx) | music cue |
|---|---|---|---|---|
| 1 (s1, whisper) | plaza = buffet corner; CAM0 + 3.5°/s orbit, slow push-in at 元を取ろう | 苦しい → belly bulges (squash), face goes green, sweat drop, gulp; 元を取ろう → he turns, two reaches at the tall plate stack fall short, sign 「元を取る」 on its gantry swings; 食べ放題 → four plates of food pop on the counter (one per 16th); 皿を取って → he takes the top plate, the stack wobbles (clink ×3), 「！」 | inflate + boing, gulp, tuned_pop + swish, bub ×4, lift, mug_place, plate_clink ×3 | intro (auto) |
| 2 (s2) | class = small theatre; whip (A), push to boards at 三つ, closer at どれか | 劇場 → stage + red curtains + ticket booth rise; チケット → a big gold ticket (price tag) stamps in; 三つの値段 → three ticket boards (large / medium / small) rise, one per word; どれか → a die is tossed and bounces; ランダム → it lands; 売った → nine pegs pop in one per 16th, each gets a ticket of a random size; 実験 → 「？」 | trapdoor + wall_rise, stamp, mug_place ×3 (E5 G5 B5), coin_bounce ×3, bub ×9, app_ping, sel | groove (auto) |
| 3 (s3) | market; whip, push in on たくさん (all queues + door stay in view) | 割引なし → 8 gold-ticket pegs pop in (right queue); 買った → 4 grey-ticket pegs (left queue); そのあと → the theatre door swings open, marquee bulbs chase; たくさん → gold pegs stream through the door (one per 1/8 beat), grey trickle (two); 通いました → the dot towers: gold climbs high, grey stays short (no digits) | bub, spot_on + wall_rise, tuned_pop per entry, price_tick per dot | groove2 (auto) |
| 4 (s4) | stage island; whip, push in on the coin | 同じ劇なのに → two identical mini stages, two pegs (gold ticket / grey ticket), 「＝」; 高く払った → a heavy coin drops on the gold peg's feet (squash, thud, shake, chain to her ankle); 行かないと → she holds the ticket and stares, sweat; 損 → thought bubble with a seat, red X slams; 感じた/考えられ → 「…」, the grey peg relaxes | coin_drop, bag_thud + impact_small, buzzer_wrong, question_ping, bub | build (auto) |
| 5 (s5, other builder) | scale island | twist: music stops on ところが, colour drops, time-and-effort blocks (clock, gear) on a pedestal, thin rubber band vs the coin rope, cold drizzle | stop, `cold_drizzle` (film SFX) | stop at ところが, break under 時間や手間 |
| 6 (s6, other builder) | tiny islet | buried coin marker, rope pulls the hero's ankle | tug | riser at the end |
| 7 (s7, other builder) | scale | silence, then on 払った分 THE big drop: 「元を取りたい」「もう戻らない」, six pegs reach for plates | drop | stop, drop (word 払った分) |
| 8 (s8, other builder) | home (plaza), fly in, settle on CAM0 at D | plate back on the counter, relieved shrug, 「今日が初めてでも？」, sits; frame = frame 0 | | outro |

## Recipes (copy-paste blocks at the bottom of the scene files)

| recipe | file | what |
|---|---|---|
| R1 whip to an island + whoosh | s2.js | `W.beats.whip` |
| R2 pop-in crowd on the beat | s2.js | `W.beats.crowd` |
| R3 number tower counting up | s3.js | `W.beats.tower` |
| R4 chunky 3D word / number | s3.js | `W.beats.word3d` |
| R5 3D letters, one per 1/8 beat | s4.js | `W.beats.letters` |
| R6 tag / stamp / speech bubble | s4.js | `W.beats.say` |
| R6b reaction bubble (！ ？ … x) | s1.js | `W.beats.bubble` |
| R7 freeze / desaturate (the twist) | s5.js | `W.beats.freeze` |
| R8 balance scale tilt | s5.js | `W.beats.scale` |
| R9 ghost / alpha copy | s6.js | `W.beats.ghost`, `W.withAlpha` |
| R10 hero pose / hold / hop | s1.js | `W.beats.hero` |
| R11 camera orbit / punch / shake / push-in | s7.js | `W.cam.*`, `W.beats.hit` |
| R12 loop ending to the opening shot | s8.js | `W.beats.home` |
| R13 day/night cycles (time passes) | s6.js | `W.sky.cycle` |
| R14 the answer moment (big drop) | s7.js | `W.beats.word3d` + burst |

## Look (only what differs from the engine defaults; see config.js)

- Islands / lineIslands: the default ring, with changes: plaza = buffet corner (fence + lamps + the film set piece `buffet`: a counter at x 1.45, dishes, a short plate stack and ONE tall plate stack driven by `W.buffet`), class = a bare wooden stage floor (no desks/college; the stage, curtains and ticket booth are drawn by s2), market = the theatre entrance (door facade drawn by s3). lineIslands: plaza, class, market, stage, scale, tiny, scale, plaza (line 5 = the scale island for the "time and effort" blocks, line 6 = the tiny islet, line 7 = the scale island again).
- Hero: default coral peg with the sprout on the plaza. `W.fullHero(st, t, k)` (props.js) adds the stuffed look (belly, squash, green face, sweat) for s1 and for s8's deflation.
- cam0: default with tx 0.55 (the counter is at the hero's right).
- Palette changes: none.
- Score: `sound.py` PLAN = "bright" (a playful buffet), `line_sections` L2 groove, L3 groove2, L4 build (L5 is the twist: `stop` at ところが, `break` under 時間や手間 = cold half-time, `riser` out of line 6, `stop` before つまり答えは, THE drop on 払った分, `outro` on line 8), `tail_swell` on. Film SFX: `plate_clink`, `cold_drizzle` (the twist's small cold shower, dur 1.6), `gulp`.
- Film props (props.js): plate, plateStack, dish, counter, signBoard, ticket (with a gold tag), stageSet, theatreDoor, dice, clockIcon, gearIcon, drop; buffet set piece; header documents the options.

## Sources (shown bottom-left, FILM.sources)

- Arkes & Blumer (1985) — lines 2–7 (劇場の年間チケット実験)。台本の事実は PLAN.md の「研究（確認した範囲）」の範囲だけ。

## Implemented / checked / not done

- Implemented: config.js, props.js, sound.py, s1–s4 (this stage); s5–s8 by the other builder.
- Checked: sheets of lines 1–4 looked at (frames listed in the stage report); no page errors in the sheet renders; text inside the caption bounds on every frame looked at.
- Not done: full render / `make.py check` / `make.py qa` (not run at this stage), listening (Claude cannot hear the mix).

## 統合・仕上げ（2026-12-24）
- 実装した: s1〜s8 を一本にまとめて通しで確認。1.5 秒ごと 26 枚と各行の頭 ±0.3 秒 21 枚のシートで見た。s8 の「今日が初めてでも？」吹き出しが字幕カードと重なっていた（check.py の text FAIL）ので、床の高さに下げた。
- 実装した: 音量。初回の書き出しは -15.4 LUFS で FAIL だった。SFX は自分のピークで正規化されるため、`freeze_hit` を 0.30、`whoosh` を 0.22 に下げ、`MIX sfx` を 1.15 に上げた。音楽を上げると「声との差」が FAIL するので音楽は 0.55 のまま。
- 検査した: `make.py qa vox-sunk` は pass（story / text / motion / loop / sync PASS、audio は WARN のみ）。-14.9 LUFS、true peak -1.6 dBFS、1080x1920、60 fps。書き出しは 2 回。
- 未了: 実際に耳で聞いていない（`plate_clink` / `cold_drizzle` / `gulp` を含む）。audio WARN は「SFX が声より最大 15 dB 大きい瞬間」（カメラの切り替えと一部の効果音）。-14.9 LUFS は下限 -15 の近く。
