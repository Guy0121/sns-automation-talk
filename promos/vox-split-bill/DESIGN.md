# vox-split-bill — 「TODO 問い」 (style E ミニチュア3D)

Fill this in BEFORE writing scenes; keep it true while you work. Engine reference: `promos/studio/engine/e/API.md`.
Worked examples: `promos/kit-demo-e` (made from this template), `promos/vox-loss/DESIGN.md`, `promos/vox-obey/DESIGN.md` (published films).

One sentence: TODO (the question, the surprising answer, what the viewer should do).

## Narration (8 lines, ~40–50 s, line 1 whispered)

| # | role | text (exactly what the voice says) | chars |
|---|---|---|---|
| 1 | hook (whisper): a claim/question about the viewer, ≤ 40 chars | TODO | |
| 2 | setup: the study / the situation (who did what) | TODO | |
| 3 | result: the first number | TODO | |
| 4 | meaning / escalation (a second study, a bigger version) | TODO | |
| 5 | twist: ところが / でも / それでも | TODO | |
| 6 | explanation / honest caveat (反論もあり) | TODO | |
| 7 | answer: つまり答えは、<short answer>。+ the condition | TODO | |
| 8 | takeaway: something to ask yourself; ends so line 1 can follow (loop) | TODO | |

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
| 1 | plaza, CAM0 close + slow orbit 3–4°/s | TODO 「…」 → hero … | TODO | intro (auto) |
| 2 | TODO, whip at A | TODO | whoosh + TODO | groove (auto) |
| 3 | TODO | TODO | TODO | groove2 (auto) |
| 4 | TODO | TODO | TODO | build (bright: auto) |
| 5 | TODO | TODO (freeze / scale) | TODO | stop / break |
| 6 | TODO | TODO | TODO | riser at the end |
| 7 | TODO | silence, then on 「TODO」 THE big drop: TODO | TODO | stop, drop (word) |
| 8 | home (plaza), fly in, settle on CAM0 at D | TODO | TODO | outro |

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

- Islands / lineIslands: TODO (default ring: plaza → class → market → stage → scale → tiny → scale → plaza)
- Hero: TODO (default coral peg with a sprout on the plaza)
- Palette changes: TODO (none)
- Score: `sound.py` PLAN = TODO ("bright" playful G major | "tension" uneasy E minor)

## Sources (shown bottom-left, FILM.sources)

- TODO Author (year) — lines n–m

## Implemented / checked / not done

- Implemented: TODO
- Checked: TODO (sheets looked at; `make.py render`, `make.py qa` numbers: LUFS, true peak, frames; `make.py check` table)
- Not done: listening (Claude cannot hear the mix)
