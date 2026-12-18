# kit-demo-e — 「失う痛みは、得る喜びより大きいのか」 (style E ミニチュア3D) — DEMO of the E template

Demo (2026-12-18): made ONLY from `promos/studio/templates/E` (copied, `__SLUG__` replaced), voice + timing COPIED from
`promos/vox-loss` (no paid generation; never upload). Lines 1–2 are new scenes written with the recipes; lines 3–8 are the
template defaults (`W.beats.arrive`: whip + orbit + phrase accents; line 8 adds `W.beats.home` for the loop).
Fill this in BEFORE writing scenes; keep it true while you work. Engine reference: `promos/studio/engine/e/API.md`.
Worked examples: `promos/kit-demo-e` (made from this template), `promos/vox-loss/DESIGN.md`, `promos/vox-obey/DESIGN.md` (published films).

One sentence: we feel a loss about twice as strongly as an equal gain (endowment effect), except for small amounts.

## Narration (8 lines, ~40–50 s, line 1 whispered)

| # | role | text (exactly what the voice says) | chars |
|---|---|---|---|
| 1 | hook (whisper) | 拾ったお金はすぐ忘れるのに、落としたお金は、何日も頭から離れない。 | 33 |
| 2 | setup | アメリカの大学で、半分の学生にだけ、マグカップを配った実験があります。 | |
| 3 | result | もらった人は、約七ドルでないと売らない。もらっていない人は、約三ドルしか払わない。 | |
| 4 | meaning | 同じカップなのに、自分の物になったとたん、手放すのが損に感じるのです。 | |
| 5 | escalation (meta-analysis) | たくさんの研究をまとめると、失う痛みは、得る喜びの、およそ二倍でした。 | |
| 6 | twist / caveat | ところが、小さな額では、この差がほとんど出ないという研究もあります。 | |
| 7 | answer | つまり答えは、大きい。特に、大事な物や大きなお金ほど、失う痛みが勝ちます。 | |
| 8 | takeaway + loop | だから手放せない時は、自分に聞く。今それを持っていなかったら、買うだろうか。 | |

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
| 1 | plaza, CAM0 close, orbit 4°/s, push-in on 落とした | 拾った → a coin pops into his hand (R10 hold + hop) · 忘れる → it poofs, he shrugs · 落とした → ！ bubble, he remembers (think pose, sad eyes), a see-through coin starts circling his head (R9-style `W.withAlpha`) · 何日も → one day/night cycle (R13) · 離れない → two more ghost coins, ？ bubble | coin_catch, sparkle, boing, coin_poof, swish, heartbeat, glance, boing (！), ghost, bub ×2, daynight ×2, question_ping | intro (auto) |
| 2 | class, whip at A (R1), push-in over the desks on だけ, orbit 6°/s | 大学 → 20 students pop into the seats in shuffled order, one per 32nd (R2 crowd with `cells` = the desks' seats) · だけ → a checkerboard half glows and hops, the other half greys out (crowd `mood`) · マグカップ → 10 mugs pop onto the chosen desks, one per 16th · 実験 → 「実験」 stamp (R6) + stars | whoosh, bub ×20, glow, mug_place ×10 (pentatonic), stamp | groove (auto) |
| 3 | market (template default) | idle: whip + orbit, a soft pop per phrase | whoosh, bub/glance | groove2 |
| 4 | stage (default) | idle | whoosh, bub/glance | build (L4) |
| 5 | scale (default) | idle | whoosh, bub/glance | full (L5) |
| 6 | tiny (default) | idle | whoosh, bub/glance | stop (L6 start), break (小さな額), riser |
| 7 | scale (default) | idle | whoosh, bub/glance | stop (L7 start), drop + answer on 大きい |
| 8 | plaza (default), `W.beats.home` settles on CAM0 at D | idle | whoosh, bub/glance, swish | outro |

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

- Islands / lineIslands: the default ring (plaza → class → market → stage → scale → tiny → scale → plaza)
- Hero: default (coral peg with a sprout on the plaza)
- Palette changes: none
- Score: `sound.py` PLAN = {"preset": "bright"} (as vox-loss); FILM.music words: break 小さな額, drop/answer 大きい

## Sources (shown bottom-left, FILM.sources)

- Kahneman, Knetsch & Thaler (1990) — lines 2–4
- Brown, Imai, Vieider & Camerer (2024) — line 5
- Gal & Rucker (2018) ほか／反論もあり — line 6

## Implemented / checked / not done

- Implemented: config.js (title, captions for lines 1–2 by hand, 3–8 automatic, sources, glyphs, music words), s1.js and s2.js (new scenes from the recipes), s3–s8 = template defaults.
- Checked (2026-12-18, final engine): stills of lines 1–2 every ~0.6 s and of every other line looked at; `make.py render`: 2615 frames in
  102 s (4 workers), 3 min 30 s in all; `make.py qa`: 1080x1920, 60 fps, 43.58 s, -14.2 LUFS, true peak -3.3 dBTP, 30.5 MB, **pass**;
  `make.py check`: story, text, motion, loop, audio PASS; sync WARN only (lines 3–8 have 4–6 SFX each: the placeholder phrase accents
  of the template defaults; lines 1–2: 13 and 34). Frame 0 vs last frame: mean abs difference 1.55 / 255 (frame 0 vs frame 3: 1.71).
- Not done: listening (Claude cannot hear the mix)
