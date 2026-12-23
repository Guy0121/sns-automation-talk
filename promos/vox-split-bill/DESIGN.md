# vox-split-bill — 「割り勘だと、なぜ高いものを頼んでしまうのか」 (style E ミニチュア3D)

Engine reference: `promos/studio/engine/e/API.md`. Worked examples: `promos/kit-demo-e`, `promos/vox-loss/DESIGN.md`, `promos/vox-obey/DESIGN.md`.
Research and plan: `PLAN.md` (source: Gneezy, Haruvy & Yafe 2004, abstract only; the sketch with the menu and the plates is an illustration, not the experiment).

One sentence: 割り勘では「得は自分のもの、損は六人で分ける」ので全員が頼みすぎて全員の会計が上がる。だから割り勘の前に「自分の分だけにしませんか」と言ってみる。

## Narration (8 lines, 42.4 s, line 1 whispered; timing in `film/phrases.json`)

| # | role | text (exactly what the voice says) | chars |
|---|---|---|---|
| 1 | hook (whisper) | 割り勘と言われた瞬間、メニューの一番高い所を探していませんか。 | 31 |
| 2 | setup | 六人の食事で、お金の払い方だけを変えて、何を頼むか調べた実験がありました。 | 36 |
| 3 | result | 自分の分だけ払う時より、みんなで割る時のほうが、一人ひとりが多く頼みました。 | 38 |
| 4 | meaning | 全員が少しずつ頼みすぎて、結局、全員の会計が上がったのです。 | 29 |
| 5 | twist | ところが、先に聞かれると、多くの人は、自分の分だけ払うほうがいいと答えました。 | 38 |
| 6 | explanation | 頼んで増えた代金は、六人で割られます。自分に返るのは、六分の一だけだと考えられています。 | 43 |
| 7 | answer | つまり答えは、得は自分のもの、損は六人で分けるから。みんなが同じ計算をします。 | 38 |
| 8 | takeaway | だから割り勘の前に、一言。自分の分だけにしませんか、と言ってみてください。 | 36 |

Numbers on screen: only 「6人」「1/6」 (captions) and decorative price tags with no readable text. No amounts of money.

## Why it does not get boring (kept)

- A new visual idea on every phrase: board pop, finger slide, coin eyes, sweat; sign flip, six pops, plates; table pan, plate stacks, bubbles; plates, receipt, heads, arrow.
- Each line on its own island; whip at A with a whoosh; orbit 3–6°/s; small camera keys on the keywords (`W.cam.key`), punches on every hit.
- Energy: whisper → groove (L2) → groove2 (L3) → build (L4) → twist in silence (L5, config `stop`/`break`) → riser → silence → the drop on 「得は自分」 → outro that loops into the whisper.
- Frame 0 = last frame: CAM0, hero idle, nothing in his hands; the menu board of line 1 only exists from 言われた to the hand-off; every prop of L2–L4 ends at Z + 0.6.

## Beat sheet (times = keywords; lines 1–4 written and rendered, lines 5–8 planned for the other builder)

| line | island / camera | keyword → what happens on screen | sound (S.sfx) | music cue |
|---|---|---|---|---|
| 1 | plaza, CAM0 close, slow orbit 4°/s + a push to the board (tx 0.8) | 言われた: the menu board (6 price-tag cards, wood) rises beside the hero, he turns; メニュー…一番高い: his finger slides up the list and stops on the gold top card (sparkles); 探して: gold coins in his eyes; ませんか: eyes sad, sweat drop | wall_rise, bub, lamp_run (finger), tuned_pop + glint, coin_catch, bub/glance (guilty) | intro (auto) |
| 2 | class (= the restaurant), whip tight on the table, orbit 4°/s, pull-up on 払い方, push-in on 実験 | 六人: six diners pop in, one per 1/16; 払い方: the bill sign flips 自分で払う → みんなで割る, back on 変えて; 頼む: six plates land, one per 1/16; 実験: a happy hop wave along the row + sparkles | whoosh, wall_rise, bub per diner, card_flip_tick + tuned_pop, plate_clink (G6…G7), boing wave, app_ping | groove (auto) |
| 3 | market, wide on both tables → pan left (自分の分だけ) → pan right (みんなで割る) → push-in (一人ひとり) | left table: six calm diners, one plate each; right table: six diners, then on 多く頼みました 21 plates stack up round-robin (one per 1/32), each diner's thought bubble shows a price tag with the arrow growing | whoosh, plate_clink per plate (rising notes), price_tick, tuned_pop at the end | groove2 (auto) |
| 4 | stage, whip tight on the table, tilt up/back (pitch 27) for the receipt | 全員が: diners + their stacks from line 3; 頼みすぎ: +1 plate each, one per 1/16, sweat drops; 会計が上がった: a receipt unrolls off the table front and across the floor (coral total bar), lands → all six hold their heads + chunky red ↑ arrow | whoosh, plate_clink, receipt_print (film-only SFX) + calendar_flip + price_tick, impact_small + boing + stamp + hit, glance wave, buzzer_wrong (low) | build (auto) |
| 5 | scale — twist (other builder) | stop in silence on ところが; colour drops; six paddles 「自分の分だけ」 on 自分の分だけ; a ？ over the table | freeze_hit … | stop (config L5), break on 先に聞かれると |
| 6 | tiny islet (other builder) | one big coin splits into six on 六人で割られます; five fly away, one returns on 六分の一 | … | riser at the end (config) |
| 7 | scale (other builder) | silence, then on 「得は自分」 the biggest hit: 3D 得は自分 / 損は六人, six diners do the same calculation | … | stop, drop (word 得は自分) |
| 8 | plaza (other builder) | hero raises his hand first; one diner joins on 言ってみて; CAM0 return | … | outro |

## Props and helpers made for this film (`film/props.js`)

`W.diners` (the same six pegs everywhere), `W.dinerRow` (pop in a row with fixed pegs), `W.draw.menuBoard` / `W.menuPt` / `W.menuArt`, `W.draw.table` (`onTop` draws the plates), `W.draw.plateStack` (fractional count = the top plate grows in), `W.draw.billSign` (flips between two faces), `W.draw.receipt` (strip falling off the table, curving onto the floor), `W.draw.tagBubble`, `W.draw.sweat`, `W.draw.eyeCoins`, `W.draw.bigArrow`. Film-only SFX in `sound.py`: `plate_clink`, `receipt_print`.

## Look

- Islands: the default ring. `class` is the restaurant (wood floor; the school desks/college are dropped), `market` two tables, `stage` one table + receipt. lineIslands unchanged.
- Hero: default coral peg with a sprout; in line 1 he stands next to the menu board.
- Diners: blue, purple, orange, green, pink, yellow bodies (fixed), same order on every island.
- Palette: engine defaults. Score: `sound.py` PLAN `bright` (G major), `tail_swell` on.

## Sources (bottom-left)

- Gneezy, Haruvy & Yafe (2004)（要旨ベース）— lines 2–7

## Implemented / checked / not done

- Implemented: `config.js` (captions for all 8 lines, music map, source), `props.js`, `sound.py` (+2 SFX), `s1.js`–`s4.js` (lines 1–4).
- Checked: sheets of lines 1–4 rendered and looked at over 3 review rounds (framing of every line, plates hidden by the painter order → fixed with `onTop`, SFX density of line 1 raised from 9 to ~20); no page errors; `make.py check` (2026-12-23, with the other builder's files in place): story / text / motion / loop PASS, sync WARN only on lines 7–8 (not mine), audio WARN = no render yet; the two film-only SFX render to non-empty arrays; `python3 -m unittest discover -s tests` OK (49).
- Not done: lines 5–8 (other builder), full render, `make.py check` / `qa`, listening (Claude cannot hear the mix).
