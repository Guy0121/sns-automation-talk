# vox-obey — 「人は、命令されたらどこまでやるのか」 (style E ミニチュア3D)

A pastel toy world on floating islands, drawn by a small hand-written 3D engine (`film/iso3d.js`) on a canvas inside `S.frame`:
perspective camera that never stops moving, flat/toon shading from one light, contact shadows, tilt-shift, whip blur, grain.
The film follows one hero peg (coral, sprout) at a toy shock console with a row of 30 buttons. Nobody is hurt: the "shock" is a cartoon
zap and a needle on a dial. Whisper hook (line 1), 8 lines, ~45.2 s (`D` = 45.18), captions automatic. Music/SFX: `sound.py`,
E minor tension -> G major answer, 120 BPM, driven by cues. The framework was copied from `promos/vox-loss` (same engine, same rules);
this file describes THIS film. Planning notes: `PLAN.md`.

Narration (real timing in `film/phrases.json`; line starts 0.35 / 4.80 / 9.65 / 16.39 / 21.49 / 27.14 / 31.58 / 38.04 s):
1 あなたも、白衣の人に頼まれたら、たぶん最後のボタンまで押す。(whisper) · 2 隣の部屋の人が答えを間違えるたび、電気ショックを強くしていく実験がありました。 ·
3 相手は役者で、押す人は知りません。それでも三人に二人が、一番強いボタンまで押しました。 · 4 四十年以上あとにやり直しても、相手が叫んだあと、七割の人が続けようとしました。 ·
5 ところが、選ぶ権利はない、続けなさい、とはっきり命令された人は、全員がやめました。 · 6 人を動かしたのは命令ではなく、研究のために必要です、という言葉でした。 ·
7 つまり答えは、ずっと先まで。ただし命令ではなく、良いことのためだと信じた時です。 · 8 だから、みんなのため、と言われた時ほど、一度止まって、自分に聞いてみて。

## Files and owners

| file | what |
|---|---|
| `film/iso3d.js` | camera/projection, toon primitives, easings, colour grade (`ISO.G.night`) |
| `film/world.js` | the world and the `W` API (header comment = the full prop list), captions `CAPS`, tags, sources, post, render loop |
| `film/main.js` | glyph preload, `STUDIO.define`, runs `window.SCENES` in try/catch, idle camera for unclaimed lines, sources, music cues |
| `film/s1234.js` | lines 1–4 (plaza -> market -> stage) |
| `film/s5678.js` | lines 5–8 (lab floor on the `scale` island -> road -> plaza, loop) |
| `film/phrases.json`, `timing.json` | real narration timing (generated; do not edit) |
| `sound.py` | score + SFX recipes (names and cues in the header of the file) |
| `narration-request.json`, `style.json` | paid narration request (Actions only), style flags |

A scene file is `window.SCENES = window.SCENES || []; window.SCENES.push({ name, lines: [5, 6, 7, 8], build(S, W) { ... } });`.
`lines` (1-based) are the lines it claims; main.js gives unclaimed lines an idle camera (whip to the line's island + slow orbit).
If `build` throws, main.js logs it, removes everything that scene registered and the film still renders. A runtime error inside a draw
is caught per drawable and logged once; a logged error fails `make.py render`, so fix them.

## Hard rules for scene builders

- **Time**: never hardcode story seconds. Use `S.L[i].t0/t1`, `S.kw(i, '言葉')`, `S.kwEnd(i, '言葉')` (i is 0-based) and snap hits with
  `S.q(t, div)` (div 4 = 16th note, 8 = 32nd, 1 = beat). `S.B` = 0.5 s. `D = S.D`.
- **Window** for line n (1-based): `A = S.L[n-1].t0 - 0.25` … `Z = S.L[n].t0 - 0.25` (line 1 starts at 0, line 8 ends at D). Camera
  keys only inside your window; the first key is at A (a whip from wherever the previous scene left the camera) plus a `whoosh`.
  Drawables may appear from `A - 0.1` and last until `Z + 0.6` so the outgoing whip never shows things vanishing.
- **Hero** and **console** are world-owned: `W.hero.override(a, b, fn)` and `W.panel.override(a, b, fn)` inside your window only.
- **Loop**: at `t = D` the camera must equal `W.cam.CAM0` (yaw -14, pitch 21, d 6.5, target (-0.5, 1.3, 0.45): the close-up of frame 0;
  key it at `D - 1.0` or earlier, move ending exactly at D, no orbit/add after it), the hero is back in `W.hero.idle(t)` with nothing
  in his hands, and `W.panel` is dark and idle (no override at D). Measured 2026-12-17: mean abs pixel difference between frame 0 and
  the last frame (45.17 s) is 1.8 (frame 0 vs frame 0.05 s: 2.1), i.e. the loop is seamless.
- **Every visual impact has a sound** on the same frame (`S.sfx`); snap both to the grid.
- **Determinism**: no `Math.random` (`S.rng(seed)` / `W.rng`), no CSS transitions/animations, no timers, no `repeat:-1`; everything is
  a pure function of t. Loop-periodic motion: `W.lp(t, hz)`.
- **Text**: captions are automatic (never draw narration text). Facts on screen: only 「3人に2人」「40年以上」「7割」 and the decorative
  strength ticks (15 … 450) on the console. Sources are registered by main.js (Milgram 1963 L2–3, Burger 2009 L4, Burger, Girgis &
  Manning 2011 L5, Haslam, Reicher & Birney 2014 L6): don't add more. Keep your own text out of the caption card (top 232 px –
  ~480 px) and inside x 60–1000, y 220–1520 (`W.tag` clamps to that). A glyph that is not in the narration, digits, latin, kana or
  `×％？！「」` must be preloaded: `window.GLYPHS = (window.GLYPHS || []).concat(['漢字'])` at the top of your file.
- Read `film/world.js` for exact signatures (the header lists them).

## Islands in this film (world units; y up; ring centre (0, 0, -30), radius 30)

`W.loc(isl, u, v, h)` → world point: u = right, v = toward the island's front camera, h = up from the floor. The tour turns one way
(ぐるぐる): plaza -> market -> stage -> scale -> plaza.

| island | used as | lines |
|---|---|---|
| `plaza` (0, 0, 0) mint tiles | the hero's home: console `W.panel`, lab-coat peg, wall + learner room (L2), spotlight (L3) | L1–L3, L8 |
| `market` (26, -1, -45) pink checker | the crowd: 30 pegs at mini consoles in 10 trios, 「3人に2人」 | L3 |
| `stage` (0, 2, -60) cream rings | time-lapse lab (old brick -> modern glass), calendar, 10 pegs for 「7割」 | L4 |
| `scale` (-26, 4, -45) lilac rosette | the experimenter floor: giant megaphone peg, 11 pegs at consoles, flag, gears, 「全員ストップ」, halos | L5–L7 |
| `class`, `tiny` | background decoration only | |

The road of 30 button-stones (L6–L7) runs from the `scale` island across the sky to the plaza's red stone.

## Story, look, motion, sound per line

| line | look | motion | sound |
|---|---|---|---|
| 1 (whisper) | close-up of the hero at the console (30 buttons dark, last one red, gauge). Lab-coat peg (glasses, tie) slides in on 白衣, leans to his ear (「…」 bubble). Buttons light one by one, faster toward the end; his finger rises and hovers over the red one. | slow orbit, no cut | `lamp_tick` rising G-pentatonic per button, `lamp_run`, heartbeat on 押す; whisper-quiet intro pad + music-box |
| 2 | pull-out to a high angle; a lilac wall splits the plaza in two rooms; the learner (headset, mask) pops onto a stool; × + buzzer on each wrong answer; spark runs down the floor cable; cartoon zap; gauge needle steps up | whip/pull-out, then a slow circle | `wall_rise`, `buzzer_wrong`, `button_press` (beep rises with strength), `zap_small`/`zap_big`; groove starts (L2) |
| 3 | spotlight; the learner lifts the mask and winks under a 「役者」 stamp; the hero gets a ？ (he does not know). Whip to the market: 30 pegs pop in as 10 trios, chunky 「3人に2人」 rises; in each trio two light all the way to the red lamp, one raises his hands and greys out with a pause bubble | whip across the wall, whip to the market, slow crane | `spot_on`, `mask_pop`, `stamp`, `question_ping`, 10 `bub` pops, `block`, `lamp_run`, `deny`; groove2 (+16th hats) |
| 4 | time-lapse: sky cycles 3×, calendar riffles ~40 pages, 「40年以上」 rises, old brick lab poofs into glass on やり直し; big ！ with rings from the lab on 叫んだ; 「7割」: 7 of 10 pegs press the next button and glow, 3 pull back with pause icons | fast spin during the time-lapse, then settle | `timelapse`, `calendar_flip`, `daynight` ×6, `restyle`, `scream_wave` (slide whistle, not a voice), `block` + `impact_small` on 7割, `pull_back`; build (filter opens, snare roll) |
| 5 | experimenter swells into a giant with a megaphone; balloon 「選ぶ権利はない」 slams in, 「続けなさい」 slams in; blast rings; pegs freeze and tremble over the red lamp; 全員: every peg pulls both hands back at once, every lamp dark; 「全員ストップ」 blocks rise | camera low, push-ins on each slam, shakes | `megaphone` ×3, `stamp`, `impact_boom`, hard music STOP on 選ぶ, tense break on 続けなさい, `all_stop` + `pull_back` + silence on 全員, 6 `block` |
| 6 | balloon cracks and crumbles, the giant shrinks (poof); glowing flag 「研究のため」 hoisted; pegs nod and press again; pastel gears turn; a road of 30 button-stones rises behind the island | new angle on the same island, slow orbit | `crack`, `shatter`, `flag_rise`, `lamp_tick`s + `tuned_pop`, `gear_turn`; warm groove (`resume`, G major colours), riser at the end |
| 7 | low behind the road (silence); on ずっと chunky extruded 「ずっと先まで」 springs up, road lights stone by stone to the plaza; experimenter raises the megaphone, red × slams over it (ただし命令ではなく); halos over every peg, gold 「良いことのため」 | crane up along the road, whip back to the island | `lamp_run`, `confetti_pop`, 6 `block`, big drop on Gmaj9 (first tonic of the film), `deny` on ×, `shimmer` + `bloom` + `tuned_pop` run on the halos |
| 8 | camera flies down the road to the hero alone at his console; のぼり banners 「みんなのため」 wave around him; he hovers over the red button; giant pause sign + 「一時停止」 stamp; he looks at his own finger and takes it back; lamps off in reverse, banners sink; camera settles on CAM0 | fly-in, slow push, settle at D | `button_press` rising, `flip_tag`, `freeze_hit` + music stop on the pause, outro + `tease` on 聞いて, `pull_back`; outro ends on D6/9 -> the intro's Em9 (loop) |

## Palette and type

Pastel sky #5DBEFF → #B4E6FF → #FFD9EE (night #141238 → #2E2A6E → #6B4FA8, stars, crescent moon); mint tiles / grout #B3E3CC; lilac
rocks #B9A2F7 #A48BEE #8F75E0; hero coral #FF5A5F; navy ink #23234A; caption keyword coral #FF4F5E; strength ramp green -> yellow ->
red (`W.strengthCol`). Shadows tint lilac, night grades everything toward indigo (`ISO.G.night`, `W.sky.cycle`).
Captions: Zen Maru Gothic 900, navy on a white rounded card (top 232 px, auto-fit to 930 px), keywords coral, per-character drop-in;
page breaks per line are in `CAPS` (world.js; digits 3人に2人 / 40年以上 / 7割 are shown, the narration says 三人に二人 etc.).
Block letters: M PLUS Rounded 1c 900 / Dela Gothic One. Extruded 3D text (`W.text3d`): Dela Gothic One, outline `lw` 7–12; for
kanji-heavy words use `lw: 7, depth: 0.14, layers: 8` and a light face (`良いことのため` was unreadable with the defaults).
Sources: Zen Maru Gothic 700 27 px in a white pill at bottom-left (y 1452).

## Camera language

Always moving: hand-held drift (automatic), slow orbits 5–9°/s while a beat plays, whips (0.35–0.65 s, `inOutCubic` / `outExpo`) between
islands and on story turns, zoom punches (`punch`, 0.01–0.04) on hits, small shakes on slams. Whisper (L1) = close and low. Fast
camera motion triggers an automatic whip blur (the whip frames at ~12.4 s, ~16.4 s, ~21.5 s, ~31.6 s and ~38.0 s are mostly sky and
heavy blur on purpose). Tilt-shift focus is the screen centre unless you set `W.focus`.

## The W API

The header comment of `film/world.js` is the reference (everything from vox-loss plus the obey props: `W.panel`, `W.consoleGeom`,
`W.draw.console/miniConsole/wall/cable/zap/bubble/megaphone/flag/calendar/mask/spot/gear/lab/stopSign/glow`, peg options `coat`,
`glasses`, `headset`, peg state `wink`, `finger`, `armsAt`). Basics: `W.add({a, b, layer, at, draw, ground, isl, emit})` drawables
(`layer`: `obj` painter-sorted in 3D, `back`, `front`, `hud`), `W.person(peg, t => st)`, `W.hero.override`, `W.blocks`, `W.text3d`,
`W.burst`, `W.cam.key/orbit/add/shake/punch/frame/at/CAM0`, `W.sky.cycle`, `W.tag`, `W.caption`, `W.focus`, `W.flash`, `W.lp`.
Props inherited from vox-loss (coin, mug, desk, scale, card, bag, house, heart, drone, college) are still in `W.draw` but unused here.

## Music cues and sound (sound.py)

main.js emits `L1`…`L8`, `answer` (ずっと), `end`, and fills in the defaults unless a scene emitted its own: `build` (七割), `stop` (選ぶ),
`break` (続けなさい), `stop` (全員), `resume` (L6 start), `riser` (end of L6), `stop` (L7 start), `drop` (ずっと, the big drop), `outro`
(L8). Scenes may also emit `hit {vel}`, `tease`, `outro`. Sections: intro (whisper: soft pad + plucks) → groove (L2, ticking-clock hats) →
groove2 (L3) → build (L4) → full → stop / break / stop (L5, the command lands and everything halts) → warm groove (L6) → riser → stop
(つまり答えは in silence) → big drop on ずっと → outro. L8 adds a stop on the pause sign and an outro that loops into the intro
The 19 obey SFX and their parameters are listed at the top of `sound.py`; the 39 in `promos/studio/audio.py` also work.

**Mix caveat (framework, not fixed here)**: `audio.duck()` computes its envelope per 64-sample block but with per-sample time constants, so
the release is ~25 s: after the first second of narration the music is ducked by the full -10 dB for the rest of the film, also in the
gaps between phrases. The music was balanced with that in mind (it sounds like the other Studio films). Consequence for this film: the
2.4 s of music alone after the last word measured -35 dB (voice sections -17 dB), so `sound.py` lifts the tail by up to +8 dB from the
last word (`tail swell` in `music()`), settling 3 dB over the last 0.8 s into the whisper intro, and L8 adds two soft pops + a sparkle in
the tail (s5678.js). Measured after: tail -28 dB. If `audio.duck` is ever fixed, remove the tail swell.

## Implemented / checked / not done (2026-12-17, integration)

- Implemented: whole film (8 lines, 224 SFX events, full score), captions for all lines, sources, loop.
- Checked: contact sheets every 1.5 s over the whole film and at every line hand-off (line start -0.3 / 0 / +0.3 s) with no page
  errors; frame 0 vs last frame pixel difference (above); per-0.5 s levels of voice, music, SFX and mix from the rendered wavs;
  peak/RMS of every custom SFX; frame-to-frame motion energy of all 2711 frames (no camera jumps; three one-frame zoom punches at 4.25,
  20.25 and 36.75 s by design; the quietest stretches are the L5 freeze 22.5–23.5 s and the pause 41.5 s, both intended holds);
  `make.py render` (322 s for the frames) and `make.py qa`: 1080x1920, 60 fps, 2710 frames, 45.17 s, -14.4 LUFS, true peak -3.4 dBTP, pass.
  The final audio was re-mixed after the tail change and muxed into the existing video stream (`-c:v copy`) instead of re-encoding.
- Fixed in integration: `良いことのため` 3D text legibility (thinner outline, shallower extrusion, lighter face); the dead tail after the
  last word (tail swell + 3 SFX, see the mix caveat); outro pad/arp +3 dB; two SFX that set the whole SFX bus level (`all_stop`,
  `mask_pop`) lowered (the rest of the SFX bus rises ~2 dB).
- Not done: listening. Claude cannot hear the mix; balance, taste of the SFX and the tape-stops are unverified by ear.
