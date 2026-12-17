# vox-loss — 「失う痛みは、得る喜びより大きいのか」 (style E ミニチュア3D)

One continuous pastel toy world of floating islands, drawn by a small hand-written 3D engine (`film/iso3d.js`) on a canvas
inside `S.frame`: perspective camera that never stops moving, flat/toon shading from one light, contact shadows, tilt-shift,
whip blur, grain. Look, engine and sound come from `promos/lab-iso` (the 6-second test the owner loved). Narration: 8 lines,
line 1 whispered; captions are automatic. Music: `sound.py`, G major, 120 BPM, driven by cues.

## Files and owners

| file | what | owner |
|---|---|---|
| `film/iso3d.js` | camera/projection, toon primitives, easings, colour grade (`ISO.G.night`) | framework |
| `film/world.js` | the world and the `W` API (below), render loop, captions, tags, sources, post | framework |
| `film/main.js` | glyph preload, `STUDIO.define`, runs `window.SCENES` in try/catch, idle camera, sources, music cues | framework |
| `film/s12.js` | lines 1–2 | framework |
| `film/s345.js` | lines 3–5 | builder B |
| `film/s678.js` | lines 6–8 | builder C |
| `sound.py` | score + SFX recipes (names at the top of the file) | framework |

A scene file is `window.SCENES = window.SCENES || []; window.SCENES.push({ name, lines: [3, 4, 5], build(S, W) { ... } });`.
`lines` (1-based) are the lines it claims: main.js gives unclaimed lines an idle camera (whip to the line's island + slow orbit).
If `build` throws, main.js logs it, removes everything that scene registered (drawables, camera keys, hero overrides; SFX/cues
already emitted stay) and the film still renders. Runtime errors inside a draw are caught per drawable and logged once — but a
logged error fails `make.py render`, so fix them.

## Hard rules for scene builders

- **Time**: never hardcode story seconds. Use `S.L[i].t0/t1`, `S.kw(i, '言葉')`, `S.kwEnd(i, '言葉')` (i is 0-based) and snap hits
  with `S.q(t, div)` (div 4 = 16th note, 8 = 32nd, 1 = beat). `S.B` = 0.5 s. `D = S.D` (~43.6 s with the real narration).
- **Your window** for line n (1-based): `A = S.L[n-1].t0 - 0.25` … `Z = S.L[n].t0 - 0.25` (line 1 starts at 0, line 8 ends at D).
  - Camera (`key`/`orbit`/`add`/`shake`/`punch`) only inside your window. Your **first key is at A**: a whip from wherever the
    previous scene left the camera, e.g. `W.cam.key(A, W.cam.frame('market', {...}), 0.55, 'inOutCubic')` plus
    `S.sfx('whoosh', A, {dur: 0.55, sub: true})`. End every orbit by Z. Do not assume a particular camera state at A
    (keys start from the current state; yaw takes the shortest way).
  - Drawables: appear from `A - 0.1` (they can pop in during the incoming whip); last until at most `Z + 0.6` so the outgoing
    whip does not show things vanishing (sink/fade them, or keep them static and let `b` cut after Z + 0.6).
  - The hero is world-owned: change him only with `W.hero.override(a, b, fn)` inside your window.
- **Loop** (line 8): at `t = D` the camera must equal `W.cam.CAM0` (key it at `D - 1.0` or earlier with the move ending exactly at D,
  no orbit/add after that key), the hero must be back in `W.hero.idle(t)` with nothing in his hands, and nothing of yours visible
  on the plaza at D. s12 draws the opening coin already falling during `[D - 0.8, D]`, so the last frame flows into frame 0.
- **Every visual impact has a sound** on the same frame (`S.sfx`). Snap both to the grid.
- **Determinism**: no `Math.random` (`S.rng(seed)` / `W.rng`), no CSS transitions/animations, no timers, no `repeat:-1`;
  everything is a pure function of t. Loop-periodic motion: `W.lp(t, hz)` gives a phase with a whole number of cycles over D.
- **Text**: captions are automatic (don't draw narration text). Facts on screen are only 7ドル, 3ドル, 2倍. Sources are registered
  by main.js (lines 2–4, 5, 6) — don't add more. Keep your own text out of the caption card (top 232 px – ~480 px) and inside
  x 60–1000, y 220–1520 (`W.tag` clamps to that). If you draw glyphs that are not in the narration, digits, latin, kana or
  `×％？！「」`, push them before main.js runs: `window.GLYPHS = (window.GLYPHS || []).concat(['漢字'])` at the top of your file.
- Only edit your own files. Read `film/world.js` for exact signatures (the header lists them).

## Island layout (world units; y up; ring centre (0, 0, -30), radius 30)

Each island's *front yaw* is the camera yaw that looks at it from outside the ring, so the other islands float in the background.
The tour turns one way all film long (ぐるぐる): plaza 0° → class 60° → market 120° → stage 180° → scale 240° → plaza 360°.

| island | centre (x, y, z) | r (floor `inner`) | front yaw | floor | for |
|---|---|---|---|---|---|
| `plaza` | (0, 0, 0) | 8.5 (7.25) | 0 | mint tiles, stone ring, fence with a gap at 50° (`plaza.gap`), pots, lamps that glow at night | L1, L8 (hero home) |
| `class` | (26, 3, -15) | 9 (7.75) | 60 | wooden planks, university facade at local v -5.7, 4×5 desks (`class.seats`) | L2 |
| `market` | (26, -1, -45) | 8.5 (7.25) | 120 | pink checker tiles | L3 |
| `stage` | (0, 2, -60) | 7.5 (6.25) | 180 | concentric sunny/cream rings (turntable) | L4 |
| `scale` | (-26, 4, -45) | 9.5 (8.25) | 240 | lilac stone rosette | L5, L7 |
| `tiny` | (-38, 1.5, -46.2) | 3.2 (1.95) | 240 | grass islet in front of `scale` (big scale stays in the background) | L6 |

`W.loc(isl, u, v, h)` → world point: u = right, v = toward the front camera, h = up from the island floor (`isl.y`). A peg facing
the front camera has `yaw = isl.yaw * Math.PI / 180`. Islands are static (they do not bob); decorative minis and clouds do.

## Palette (PAL in world.js)

sky #5DBEFF → #B4E6FF → #FFD9EE (night #141238 → #2E2A6E → #6B4FA8, stars, crescent moon); grass #7EE0B5 / side #57C996;
tiles #F2FDF7 / #DDF6EA, grout #B3E3CC, stone #FFF0D6; rocks lilac #B9A2F7 #A48BEE #8F75E0; cliff bands per island (coral,
orange, pink, sunny, teal, sky); hero coral #FF5A5F; gold coin #FFC83D / deep #E8981E / highlight #FFF1A6; mug white #FFFDF6 with
a coral band; wood #F6D29A; navy ink #23234A; caption keyword coral #FF4F5E. Shadows tint lilac (`ISO.rgb`), night grades everything
toward indigo (`ISO.G.night`, driven by `W.sky.cycle`).

## Type

Captions: Zen Maru Gothic 900, navy on a white rounded card (top 232 px, auto-fit to 930 px wide), keywords coral, per-character
drop-in timed by phrase share; rows ≥ 62 px, big rows (≥ 90 px) slam in. Page breaks per line are in `CAPS` (world.js);
`W.caption(i, {y})` moves line i's card (keep it inside 220–1520). Block letters: M PLUS Rounded 1c 900 or Dela Gothic One on the
cream front face of a coloured cube. Extruded letters (`W.draw.extrude`): Dela Gothic One, white face, navy outline, violet sides.
Sources: Zen Maru Gothic 700 27 px in a white pill at bottom-left (y 1452). Tags: Zen Maru Gothic 900.

## Camera language

Always moving: hand-held drift (automatic), slow orbits 5–9°/s while a beat plays, whips (0.35–0.65 s, `inOutCubic` / `outExpo`)
between islands and on story turns, zoom punches (`punch`, 0.01–0.04) on hits, small shakes on slams. Whisper (L1) = close and
low (d 7–8.5, pitch 3–12°). Establishing shots ~ `W.cam.frame(isl, {dyaw: 15–25, pitch: 25–33})`. Fast camera motion triggers
an automatic whip blur. Tilt-shift focus is the screen centre unless you set `W.focus`.

## The W API (world.js)

Utilities: `W.E` (eases: lin inQuad outQuad inCubic outCubic inOutCubic inOutQuad inOutSine inSine outSine outQuint inExpo outExpo
inOutExpo inBack outBack outElastic), `clamp lerp seg(t,a,b) pulse(t,t0,dec) hop(u,dur,h) lerpC lp(t,hz) wrap180`, `W.P(x,y,z)` →
[sx, sy, depth, px-per-unit], `W.rgb(col, light, sat, alpha)`, `W.hex`, `W.rng`, `W.PAL`, `W.BODY/SKIN/HAIR`, `W.ISO` (all of iso3d).

**Drawables** `W.add({a, b, layer, at, draw(g, t), ground(g, t), isl, emit(t, put)})`
- `layer`: `'obj'` (default; painter-sorted in the 3D world), `'back'` (right after the sky), `'front'` (after the world, before
  tilt-shift), `'hud'` (after tilt-shift/vignette, crisp; before flash + grain).
- obj: either `at` (point or `t => point`) + `draw`, or `emit(t, put)` with `put(point, drawFn(g), groundFn(g) | null, islName?)`
  for several sorted pieces per frame. `ground` decals draw on that island's floor before any object on it.
- Painter's order: islands are groups sorted far → near; a group draws its cliffs, floor, ground decals, then its objects sorted
  by depth. An object belongs to the island whose cylinder contains it (horizontal r + 1, from y - 0.8 up) or to `isl` if given;
  others are "free" and sorted against the island groups (a coin falling under an island is free).
- Draws run inside `save/restore`; `setTransform` is reset after each.

**People** `W.peg({body, skin, hair, style: 1|2|3, cap, s})` (seeded random defaults) · `W.person(peg, t => st | null, {a, b, isl,
shadow, floor})` · `W.drawPeg(g, peg, st)` · `W.local(st, side, up, fwd)` · `W.restHand(st, peg, side)` · `W.pegDims(st, peg)` →
`{s, r, h, rh, head, chest}` (heights above st.y). Peg state `st`: `x, y, z` (feet, world), `floorY` (shadow), `yaw` (radians;
0 faces +z), `s`, `q` (squash, >1 taller), `eyes` ('dot' 'happy' 'closed' 'wide' 'dizzy' 'sad'), `look` (eyes up), `mouth`
('smile' 'grin' 'frown' 'o' 'flat' 'wavy'), `hands: [pt|null, pt|null]` (side −1, +1; side +1 is screen-right when the peg faces
the camera; arms are drawn to them), `lean: [dx, dz]` (head offset: reach, tug, wobble), `glow` 0..1, `sat` 0..1 (grey out),
`alpha` (ghost: composited through a temp canvas; not nestable), `arms: false`, `body` (colour override), `spinT` (dizzy eyes),
`under(g)` / `over(g)` (draw a held item behind / in front).

**Hero** `W.hero.peg` (coral, sprout, s 1.55), `W.hero.idle(t)` (plaza centre, gentle bob/sway/blink, D-periodic),
`W.hero.override(a, b, (t, base) => st | null)` (stack in registration order), `W.hero.state(t)`, `W.hero.info` (last draw:
`ph` screen head, `R`, `head` world).

**Props** `W.draw.*` (all take `g` first; `c` = centre, `base` = bottom centre; `sat` greys; `yaw` in degrees unless noted):
`coin(g, c, {r, th, n: faceNormal, rot, col, deep, hi, glint, glintPos})` · `mug(g, base, {s, yaw: handle dir, col, band, glow,
inside})` · `desk(g, base, {yaw, w, d, h})` · `box(g, base, {sx, sy, sz, yaw, col, top, side, light})` · `cyl(g, base, {r, h, n, col,
top, rot})` · `coinStack(g, base, {h, r, step})` (price tower) · `scale(g, base, {s, tilt: rad (+ = side −1 down), yaw, col, metal,
panDraw(g, i, panTop)})` → geometry, also `W.scaleGeom(base, o)` → `{piv, ends, pans: [left, right] pan-top points}` ·
`card(g, c, {w, h, yaw, pitch, roll, col, ink})` (study card) · `bag(g, base, {s})` · `house(g, base, {s, yaw, roof})` ·
`heart(g, c, {s, col})` · `drone(g, c, {s, yaw}, t)` · `star(g, x, y, r, rot, fill, stroke, lw)` (screen) ·
`sparkle(g, x, y, r, a)` (screen) · `shadow(g, x, y, z, r, alpha)` · `college(g, base, yaw, t)`.
Oriented boxes: `W.oboxFaces(c, ax, ay, az, sx, sy, sz)`.

**3D text** `W.blocks({text, at: floor centre, yaw, size, gap, cols, font, ink, times[] | t0 + step, out, isl})` → blocks
`[{ch, t, x, z}]` rising out of the floor one per time (lab-iso letter cubes; use `times` on the 1/8 grid and give each an SFX) ·
`W.text3d({text, at: centre, h, yaw, roll, a, b, rise: 'pop'|'up', depth, font, face, side, outline, isl})` (registered extruded
text) · `W.draw.extrude(g, text, c, {h, yaw, roll, depth, font, face, side, side2, outline, lw, layers, sx})` (draw it yourself).

**Particles** `W.burst({t, at, kind: 'sparkle'|'poof'|'confetti'|'dust'|'hearts'|'stars', n, r, s, life, col: [hex], seed,
floor, isl})`.

**Camera** `W.cam.key(t, {yaw, pitch, roll (deg), d, f, tx, ty, tz}, dur = 0.6, ease = 'inOutCubic', {turns})` moves the named
fields from the state at t to the targets (later keys take over the fields they name; yaw takes the shortest way + 360·turns) ·
`W.cam.orbit(a, b, degPerSec, ramp)` yaw drift (absorbed by the next yaw key) · `W.cam.add(a, b, t => ({field: offset}))` additive
(return 0 at both ends) · `W.cam.shake(t, amp px, dec s, roll rad)` · `W.cam.punch(t, amt, dec)` (d shrinks by amt) ·
`W.cam.frame(isl, {u, v, h, dyaw, pitch, d, f, roll})` → key values for a shot of an island · `W.cam.at(t)` · `W.cam.CAM0`
(= {yaw −8, pitch 12, d 8.4, f 1750, target (0, 1.45, 0)}, frame 0 and the last frame) · `W.camState()` (this frame).

**Sky** `W.sky.cycle(a, b, n)`: n whole day → night → day cycles (sun and moon wheel round the view axis, world darkens).
`W.sky.night(t)` 0..1, `W.sky.phase(t)`.

**Screen text** `W.caption(i, {y})` · `W.tag(text, {a, b, at: pt | t => pt, style: 'pill'|'stamp'|'bubble'|'plain', size, col, bg,
rot, dx, dy})` (DOM, anchored to a 3D point, pops in at a, out at b, clamped to the safe area) · `W.source(text, a, b)` (main.js only).

**Post** `W.focus(a, b, t => y | {y, half})` tilt-shift band · `W.flash(t, amt, dec, 'r,g,b')`.

**Shared cast** `W.cast` (from s12): `students` (20: `{seat: {row, col, u, v, p, desk, yaw}, peg, owner, tPop, tLand, tLift}`),
`owners` (the 10 in drop order), `mugTimes`, `studentsUntil` (s12 draws the class until this time, default L3 window start + 0.6;
a later scene that continues the students in place may set it earlier in its build and draw them itself).

## Music cues and sound (sound.py)

main.js emits `L1`…`L8` (line starts), `answer` (大きい), `end`, and fills in defaults unless a scene emitted its own:
`build` (L4), `stop` (L6 start), `break` (小さな額), `riser` (end of L6), `stop` (L7 start), `drop` (大きい, the big drop),
`outro` (L8). Scenes may also emit `drop` (an earlier drop restarts the full section with an impact, e.g. ×2 in L5), `tease`
(question sting), `hit` (one chord stab, `{vel}`). Sections: intro (whisper: soft pad + plucks) → groove (L2) → groove2 (L3,
+16th hats, chops) → build (L4, filter opens, riser, snare roll into L5) → full (L5, hook) → stop/break (L6, half-time) → riser →
stop (つまり答えは in silence) → big drop on 大きい (first time on the tonic Gmaj9) → outro (L8) ending on D6/9 into the intro.

Custom SFX names (with parameters) are listed at the top of `sound.py`; the 39 in `promos/studio/audio.py` (whoosh, swish, thud,
impact_boom, confetti_pop, tuned_pop, …) also work.

## Lines 1–2 (s12.js)

- L1 plaza (whisper): opening coin already falling (frame 0 = last frame) → caught on 拾った (sparkle, hop) → glint → すぐ忘れる:
  coin shrinks into a poof + a thought cloud that gets crossed out → his own coin pops into his hand → 落とした: it slips,
  bounces twice, rolls through the fence gap and falls off the island (camera follows over the edge) → 何日も: whip back to a low
  close-up, a giant ghost coin orbits his head, the sun and moon wheel round him three times (night grades the world, lamps glow)
  → 頭から離れない: he spins dizzy, stars circle his head.
- L2 classroom: whip; 20 students pop in row by row (アメリカの大学で, stars over the flag on 大学) → 半分の学生にだけ: a drone zips
  over the rows and drops a mug on every other student, one per 1/8 beat; owners get a golden ring and glow, the others grey out
  and look at the nearest mug → マグカップを配った: owners raise their mugs → 実験: 「実験」 cubes rise in front of the class.

## Implemented / checked / not done (2026-12-17)

- Implemented: world.js (world, W API, captions for all 8 lines, sources, tags, post), main.js (scene runner, idle camera, music
  cues), s12.js (lines 1–2), sound.py (full-length score from cues + 37 custom SFX), empty s345.js / s678.js.
- Checked: contact sheets of 0–10 s (real narration timing, D 43.58 s) and of the idle world over the whole film, no page
  errors; every SFX recipe renders finite audio; the score renders 43.6 s in ~5 s.
- Not done: lines 3–8 (builders B and C); listening (Claude cannot hear the mix).
