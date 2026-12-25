# vox-gift — 「高いプレゼントほど、喜ばれるのか」 (style E ミニチュア3D)

> Timing: film/phrases.json is REAL (D = 39.476 s). Do not run `make.py timing` again; if you do, run `python3 promos/vox-gift/fix_phrases.py` right after (phrase starts corrected from the transcription).

Engine reference: `promos/studio/engine/e/API.md`. Research, limits and the script history: `PLAN.md`.

One sentence: people who give think an expensive gift is appreciated more; the gratitude of people who receive was not tied to the price — so look past
the moment the lid opens and picture the gift in use next week.

The key picture: a staircase made of heart blocks (the givers' prediction) that slams flat (the receivers' gratitude) under the hero's feet.

## Narration

The 8 lines are in `narration-request.json` / `film/phrases.json` (line 1 whispered). Captions with page breaks: `film/config.js`.

## Beat sheet (times = keywords, never seconds)

| line | island / camera | keyword → what happens on screen | sound | music cue |
|---|---|---|---|---|
| 1 | plaza, snowy night, CAM0, drift 1°/s | frame 0: the hero holds up a huge gold gift, 「高いほど喜ばれる？」 stands in the snow · 高い → box one size up · 喜ばれる → thought cloud of hearts · 思い込み → the cloud pops, the hook words pop off too, the receiver blinks, 「…」 | bag_thud, gold_ting, heart_pop, soap_pop, glance | intro |
| 2 | class, whip; swings left, right, wide | 誕生日 → cake drops · 贈り物 → candles light · あげた人 / もらった人 → each group pops in with its label (wrapped / opened boxes) · 両方 → all raise a hand · 聞いた → two clipboards slam · 調査 → ticks run down | bag_thud, bub, lid_pop, stamp, sel | groove |
| 3 | market, slow counter-orbit | あげた人 → label 「あげた人の予想」 · 高い物 → five gifts, plain to gold, arrow 「高い」 · 相手は → heart stacks rise 1-2-3-4-5 · はずだ → the hero climbs them, cheers on top | bub, block, mallet, fanfare | build, riser |
| 4 | market, snap in on the hero, whip out | ところが → silence, 「？」 · もらった人 → label 「もらった人の感謝」 · 感謝 → all stacks slam to the same height, he drops, boing; dashed outlines show the missing blocks · receivers pop up on top, all level · 値段 → the gifts hop from plain to gold, nothing changes · いなかった → a level line runs across | record_stop, tug, trapdoor, clunk_flat, boing, ding | stop, break |
| 5 | stage | ring box, giant gem (s5.js) | see s5.js | resume |
| 6 | scale | the lid moment / the days after (s6.js) | see s6.js | groove2, riser |
| 7 | answer | つまり答えは in silence, the big drop on 高いほど (s7.js) | see s7.js | stop, drop |
| 8 | plaza, night again | tiny gold box or modest box, next week (s8.js); from D - 1.15 s1.js rebuilds the opening picture | see s8.js | outro |

## Look

- Six islands of equal rank on the ring (`answer` fills the sixth place). Night (~0.48) only on the plaza lines: `W.sky.cycle` calls in `film/props.js`.
- Warm objects at night ignore part of the night grade (`W.lit`, `W.warm`).
- The hero away from the plaza is a double drawn on that island (`W.heroOn`); otherwise islands in between cover him.
- The chart carries no numbers and no axis values; 「※図はイメージ」 stays on screen while it is up. The heights are illustrative, not data.
- Score: `sound.py`, preset "bright" plus a sleigh-bell / glockenspiel layer (original figure).

## Sources (bottom-left)

- Flynn & Adams (2009): lines 2-5. Galak et al. (2016): line 6.

## Implemented / checked / not done

- Implemented: config, props, sound, s1-s8.
- Timing: align.py swapped short phrases; `fix_phrases.py` corrects `film/phrases.json` (run it after `make.py timing`). Its tolerance is .36 s, so 高いほど / 値段で / 来週も (L7, L8) start on the voice and not in the pause before it.
- SFX over the voice: `VOICE_CLEAR` in `sound.py` holds story seconds of this narration (the L7 hit on とは限らない); re-measure if the narration changes.
- Checked: stills of every line and hand-off; one full render; `make.py qa` pass (1080x1920, 60 fps, 39.476 s, -14.6 LUFS, true peak -3.4 dBFS; check.py all PASS); 15 frames taken from the mp4.
- Not done: listening (Claude cannot hear the mix); watching the mp4 in motion (frames only).
