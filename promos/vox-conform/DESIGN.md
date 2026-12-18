# vox-conform — 「人は、なぜ周りに合わせてしまうのか」 (style E ミニチュア3D)

Engine reference: `promos/studio/engine/e/API.md`. Made from `promos/studio/templates/E`. Planning notes: `PLAN.md`.
Worked examples: `promos/kit-demo-e`, `promos/vox-loss`, `promos/vox-obey` (published films).

One sentence: we nod along against our own eyes because being the odd one out is scary (Asch: 4 in 3 went along at least once, alone
almost nobody errs) — but one ally is enough to say the truth, so if you think it's different, say it first: you become someone's ally.

## Narration (8 lines, D = 43.26 s, line 1 whispered; real timing in `film/phrases.json`)

Line starts 0.35 / 4.68 / 10.26 / 15.66 / 19.05 / 24.12 / 28.36 / 35.37 s.

| # | role | text | 
|---|---|---|
| 1 | hook (whisper) | 本当は違うと思ったのに、みんなに合わせて、うなずいたことはありませんか。 |
| 2 | setup: the study | 線の長さを比べるだけの簡単なテストを、周りが全員サクラの部屋でやらせた実験があります。 |
| 3 | result: the number | サクラがわざと間違えた答えを言うと、四人に三人が、少なくとも一度は合わせました。 |
| 4 | contrast: alone | 一人なら、ほとんど誰も間違えない問題なのに、です。 |
| 5 | twist (ところが) | ところが、正しい答えを言う味方が一人いるだけで、合わせる人は大きく減りました。 |
| 6 | explanation | 仲間外れになる怖さが、目に見える答えさえ、曲げてしまうのです。 |
| 7 | answer | つまり答えは、ひとりになるのが怖いから。でも、味方が一人いれば、人は本当のことを言える。 |
| 8 | takeaway + loop | だから、違うと思ったら、最初に言う。あなたの一言が、誰かの味方になります。 |

Facts on screen: only 「4人に3人」 (+ the bars A/B/C as decoration). Source pill: Asch (1951, 1956), lines 2–5 (config.js).

## Files and owners (two builders)

| file | owner | what |
|---|---|---|
| `film/config.js` | A | title, islands (default ring; class island has only the college: s2 builds its own lab), lineIslands, hero, CAM0, captions of all 8 lines, source, glyphs, music map |
| `film/props.js` | A | film props shared by every scene (API below) |
| `sound.py` | A | PLAN `tension` + film SFX `nod`, `deflate`, `thunk` |
| `film/s1.js … s4.js` | A | lines 1–4 |
| `film/s5.js … s8.js` | B | lines 5–8 |

### props.js (film-only; stable API — s5–s8 use it)

- `W.draw.bar(g, base, {h, w, yaw, col, top, bend (rad, + leans to the frame's right), n, sat, light})` → tip point. A chunky bar; `bend` curves it.
- `W.barSet({at, yaw, a, b, isl, s, rise: [tRef, tA, tB, tC], hs, col(k, t), bend(k, t), out, sat(t)})` → `{foot(k), top(k, t), fr, riseK, outK}`.
  The Asch card as toy bars: reference (k 0, dark, own plinth) + A B C (k 1..3, heights 1.0 / 2.1 / 1.5 × s; **C matches** the reference 1.5).
- `W.draw.blossom(g, x, y, r, {rot, a, sat})` サクラ badge; `W.draw.check(g, x, y, r, {k, col, side})` chunky ✓; `W.draw.sweat(g, x, y, r, {a})`;
  `W.draw.arrow(g, a, b, {w, head, col, k, a, lift})` fat arrow (world points; `lift` arcs it); `W.draw.stool(g, base, {r, h, col})`.
- `W.nodK(t, times, dur)` nod envelope; `W.nodSt(st, k, amt)` applies a nod; `W.pointSt(st, peg, target, k, side)` arm + finger at a point.
- `W.vcLab` (made by s2, used by s3): the class-island lab (bars, 7 pegs, hero copy) with `mods` / `heroMods` / `colHooks` hooks.

### Loop contract

Frame 0 = `CAM0` (close and low on the hero, `cam0` in config.js) with the hero **alone** and idle on the plaza. s1's ring of pegs pops in
on みんな (t ≈ 1.5 s) and is gone after the whip at the end of line 1. Whatever s8 adds on the plaza must be gone, or out of the CAM0 frame,
by D; the camera ends on CAM0 exactly at D (`W.beats.home()`).

## Why it does not get boring

- A new visual idea on every phrase (pop, swap, point, arrows, whip, number, ✓), every hit on a keyword snapped to the 120 BPM grid with
  its SFX on the same frame; never a still camera (orbits 4–6°/s, push-ins on story turns).
- Each line lives on its own island (plaza → class → market → stage → scale → tiny → scale → plaza); line 3 starts in the class lab
  (continuity with line 2) and whips to the market in the pause before 四人に三人.
- The number becomes objects: 4 groups of 4 pegs, three in each turn and point the same wrong way, one stays.
- Energy: whisper → groove → groove2 → build (alone, nobody errs) → STOP on ところが → warm (the ally) → tense break (the fear) → riser →
  silence (つまり答えは) → THE big drop on ひとり → outro → loop.

## Beat sheet (lines 1–4: builder A; times are keywords, never seconds)

| line | island / camera | keyword → on screen | sound | music |
|---|---|---|---|---|
| 1 | plaza, CAM0, orbit 4°/s; eases back on みんな to show the ring, settles in on うなずいた; pitch dips on every nod | 違う → 「？」 over the hero (hop, looks up) · みんな → 8 pegs pop in around him one per 1/8 beat, then nod in unison on every beat · 合わせ → he hesitates: wide eyes, wavy mouth, shiver, sweat drop · うなずい → he nods WITH them on the beat; the 「？」 wobbles and deflates; the ring's eyes go happy | question_ping, bub ×8, nod per beat, glass_plink + glance, deflate | intro |
| 2 | class, whip at A; move right on 周り; lean in on the hero at 実験 | 線 → reference bar + A B C rise (one per 16th) · 比べ → dashed line runs from the reference across A (×), B (×), C (mint, match) · 簡単 → small ✓ over C · 周り → the hero pops onto the front stool of a diagonal row, 7 pegs pop onto the stools behind him · サクラ → a cherry-blossom badge on each of the 7 · 実験 → they wink one after another; the hero looks along the row, puzzled | block ×4, swish, sel ×3 + deny + glint, tuned_pop + sparkle, boing, bub ×7, glass_plink ×7, glint ×7, question_ping | groove |
| 3 | class (new angle, orbit) → whip to market in the pause → push-in at 合わせ | わざと → the 7 turn and point at bar B · 間違え → 7 coral arrows arc into B (spread along it), B turns coral; the hero sweats · 答え → 「B」 bubbles pop over the 7; the hero looks at C and shrinks · 四人 → 4 groups of 4 pegs pop onto tiles · 三人 → in each group 3 turn and point the same wrong way (coral arrow over them, coral rings), 1 stays (mint ring, looks around); 3D 「4人に3人」 rises · 合わせ → the threes nod in unison twice | swish, thunk ×7, buzzer_wrong, bub ×7, whoosh, bub ×4, stamp + impact (word3d), nod ×2, stamp | groove2 |
| 4 | stage, short whip at A, orbit; push-in at 間違えない | 一人 → spotlight clunks on, the hero pops onto a stool, alone · then the bars rise · ほとんど → he points at C at once, 「C」 bubble, C turns mint · 間違えない → big ✓ slams in (glow, confetti, hit) · 問題 → happy hop, both hands up · です → soft pop | block ×4, spot_on + bub, swish + bub + glint, stamp + bloom + confetti_pop, boing + sparkle, bub | build (FILM.music) |
| 5–8 | builder B: see s5.js … s8.js headers | | | stop/resume (L5), break + riser (L6), stop + drop on ひとり (L7), outro (L8) |

## Look

- Islands: default ring; `class` has only `college` (no desks). lineIslands default.
- Hero: default coral peg with a sprout (look in config.js); s2–s4 draw a smaller copy of him (`W.person(W.hero.peg, …)`) in the lab and on the stage.
- Bars: reference dark navy `#3B3F8F`, A B C periwinkle `#5B6CFF`; match = mint `#2FD9A0`; the wrong pick = coral `#FF5A5F`.
- Score: `sound.py` PLAN `{"preset": "tension"}`; music map in config.js (`build` L4, `stop` + `resume` L5, `break` + `riser` L6,
  `stop` + `drop`/`answer` on ひとり L7 (a scene drop within 1.2 s wins), `outro` L8).

## Implemented / checked / not done (builder A, 2026-12-18)

- Implemented: config.js (all 8 caption lines, source, music map), props.js, sound.py (tension + 3 film SFX), s1–s4.
- Checked: sheets of lines 1–4 looked at (build/contact-a.png) over 3 review rounds; no page errors from s1–s4; caption rows each read a
  substring of one narration phrase and concatenate exactly to the narration (script check); the 3 film SFX render (numpy shapes/peaks).
- Not done: listening (Claude cannot hear the mix); the full render / `make.py check` / `qa` numbers belong to the final integration.
