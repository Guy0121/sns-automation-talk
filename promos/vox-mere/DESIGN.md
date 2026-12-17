# vox-mere — 「何度も見ると、なぜ好きになるのか」 (style C 紙のジオラマ)

A layered paper-cut storybook theatre. One proscenium arch (terra/mustard/cream frames, side drapes, valance, a heart crest,
apron with footlights, a drop curtain) frames a stage of **8 depth layers** of paper flats; the camera dollies and pans with
parallax by depth. Every piece is paper: flat colour + a procedural paper texture in soft-light, soft drop shadows that move with
a key light, a 12 fps stop-motion "boil" and grain. Characters are paper puppets with split-pin joints. Captions are paper strips
taped under the stage. Look, technique and sound come from `promos/lab-paper` (the 6-second test the owner liked); the film is
organised like `promos/vox-loss` (shared world + scene files with time windows). Narration: 8 lines, line 1 whispered.
Music: `sound.py`, F major chamber-folk at 120 BPM with swung 16ths, driven by cues.

## Files and owners

| file | what | owner |
|---|---|---|
| `film/util.js` | DOM/SVG helpers, paper textures, keyframes/springs (from lab-paper) | framework |
| `film/world.js` | the stage and the `W` API (below), captions, sources, light, curtain, render loop | framework |
| `film/main.js` | glyph preload, `STUDIO.define`, runs `window.SCENES` in try/catch, idle camera, sources, music cues | framework |
| `film/s12.js` | lines 1–2 (+ the loop pre-roll of line 1's set during `[D - 0.62, D]`) | framework |
| `film/s345.js` | lines 3–5 | builder B |
| `film/s678.js` | lines 6–8 | builder C |
| `sound.py` | score + paper foley recipes (names at the top of the file and below) | framework |

A scene file is
```js
window.SCENES = window.SCENES || [];
window.SCENES.push({ name: 's345', lines: [3, 4, 5], build(S, W) { ... } });
```
`lines` (1-based) are the lines it claims; main.js gives unclaimed lines an idle camera drift over the empty stage. If `build`
throws, main.js logs it, removes everything that scene registered (items, camera/light/curtain keys, shakes; SFX/cues already
emitted stay) and the film still renders. An error inside an item's `update` is caught and logged once and that item freezes —
but any logged error fails `make.py render`, so fix them.

## Hard rules for scene builders

- **Time**: never hardcode story seconds. Use `S.L[i].t0/t1`, `S.kw(i, '言葉')`, `S.kwEnd(i, '言葉')` (i is 0-based) and snap hits
  with `S.q(t, div)` (div 4 = 16th, 8 = 32nd, 1 = beat). `S.B` = 0.5 s. `D = S.D` (≈ 39.3 s). `W.sw(t)` swings an odd 16th like
  the music (+25 ms) if you want a hit to sit in the groove.
- **Your window** for line n (1-based): `A = S.L[n-1].t0 - 0.25` … `Z = S.L[n].t0 - 0.25` (`W.win(n)` → `{A, Z}`; line 1 starts at 0,
  line 8 ends at D).
  - Items appear from `A - 0.1` at the earliest and must be gone by `Z + 0.6` (fold/lift/slide them out: give every item an `exit`
    at `Z … Z + 0.2`). The previous scene's set folds down while yours pops up — that overlap is the pop-up-book page change.
  - Camera / light / curtain keys only inside your window. Your first camera key is at A (from wherever the previous scene left
    it; keys always start from the current state), e.g. `W.cam.key(A, W.cam.frame(540, 780, 40), 0.55, 'power3.inOut')` plus a
    sound (`S.sfx('swish', A, {dur: 0.4})`). Finish moves by Z.
- **Loop** (line 8): at `t = D` the camera must be `W.cam.HOME` (key it so the move ends exactly at D, ending with zero velocity,
  e.g. `W.cam.key(D - 1.2, W.cam.HOME, 1.2, 'sine.inOut')`, nothing after). The curtain dips: close it fully (`W.curtain.key(t, 1,
  0.6, 'power2.in')` arriving by `D - 0.6`); world.js already keys the rise from 1 to `CUR0` during `[D - 0.55, D]`, s12 shows line
  1's set again behind it from `D - 0.62` and resets the light, so the last frame flows into frame 0. Nothing of yours may be
  visible after `D - 0.62`. (main.js adds the camera/curtain keys itself if line 8 forgets.)
- **Every visual impact has a sound** on the same frame (`S.sfx`, names below). Snap both to the grid. `W.letters` emits its own
  `stand` sounds (pass `sfx: false` to silence).
- **Determinism**: no `Math.random` (`S.rng(seed)`), no CSS transitions/animations, no timers, no `repeat: -1`. Everything is a pure
  function of t: an `update(t, it)` must set the same state for the same t whatever frame came before (the world resets
  `it.dx dy r rx ry s sx sy o` to neutral before each update; inner SVG attributes you touch must be set every frame).
  Loop-periodic decoration: `W.lp(t, hz)` = a phase with a whole number of cycles over D.
- **Text**: captions are automatic (don't draw narration text). Facts on screen: only 「15回」 and the attendance conditions
  0・5・10・15 (tally marks / small labels). No other numbers or claims. Sources are registered by main.js (lines 2–4, 5, 6) — don't
  add more. Your own text must stay inside x 60–1000, y 220–1290 (above the caption strips, which sit at y ≈ 1290–1512) and away
  from the source tag at the top-left (x 60–560, y 220–275) while a source is shown. If you draw glyphs that are not in the
  narration (kana, digits, latin and 回正楽好取違 are preloaded), push them first: `window.GLYPHS = (window.GLYPHS || []).concat(['漢'])`
  at the top of your file.
- Only edit your own files. world.js's header lists every signature.

## Stage geometry (stage px, camera HOME)

Screen 1080×1920. Arch opening x 84–996, y 186–1236 (round top, r 196); stage floor line `W.FLOOR` = 1190; apron 1218–1294;
caption strips are bottom-anchored at y 1512 (one or two rows, ~150–230 px tall); the bottom (y > 1500) is the teal pit with a row
of paper audience heads (YouTube's UI covers it). Bushes on the apron corners (fore layer) hide x < 330 and x > 740 below y ≈ 1130
— keep important things out of those corners or raise them.

Layers (depth d; the world scales a layer by `(1300 + d) / (1300 + d - z)` for camera dolly z, pans by `PERS / (1300 + d - z)`):
`sky` 900 (backdrops; the world's sunburst base backdrop lives here) · `far` 760 · `back` 600 · `mid` 440 · `set` 300 · `act` 160
(actors) · `near` 40 · `front` −80 — all clipped to the arch opening — then `fore` −330 (in front of the proscenium, not clipped)
and `hud` (screen space, no camera, under the captions). Each layer casts one soft drop shadow away from the key light; a layer
with nothing visible is skipped.

## The W API (world.js)

**Utilities** `W.C` palette · `W.P(d, fill, extra, tx)` paper piece (svg string) · `W.shape.{circ, ell, rr, heart, star, deckle,
scallops, arch, cloud, crescent}` path strings · `W.kf(t, [[t, v, ease], ...])` · `W.spring(t, t0, amp, f, decay)` ·
`W.bump(t, t0, amp, decay)` · `W.seg(t, a, b)` · `W.pulse` · `W.hop(u, dur, h)` · `W.clamp` · `W.lerp` · `W.E('power2.out')(u)` ·
`W.mix(hexA, hexB, u)` · `W.lp` · `W.sw` · `W.rng` · `W.hash(a, b)` · `W.uid()` · `W.proj(layer, x, y)` / `W.unproj` (valid inside
an update: layer point ↔ screen).

**Items** `W.add({layer, a, b, x, y, w, h, ax, ay, svg | el | html, enter, exit, update(t, it), z, also, name})` → `it`
- The box `w × h` (default the whole 1080×1920 stage) is placed so its anchor `(ax, ay)` (default bottom-centre) sits at layer point
  `(x, y)`. `svg` is markup for an `<svg>` of that size (viewBox 0 0 w h); `it.g` is the svg, `it.q(sel)` / `it.qa(sel)` query it.
- Visible during `[a, b]` (defaults: `enter.t` … `exit.t + exit.dur`) and during each `also: [[a2, b2]]` window.
- `enter: {t, type, dur}` — `pop` (stands up on its bottom hinge, default), `drop` (flies in from above on strings), `slideL`,
  `slideR`, `rise`, `grow`, `flip`, `fade`. `exit: {t, type, dur}` — `fold` (default, folds flat on its hinge), `lift`, `slideL`,
  `slideR`, `sink`, `shrink`, `flip`, `fade`.
- `update(t, it)` runs every frame while visible: set `it.dx, it.dy` (px), `it.r` (deg), `it.rx, it.ry` (3D deg about the anchor),
  `it.s, it.sx, it.sy`, `it.o` (opacity), and/or touch the inner SVG. Enter/exit offsets are added on top.
- `z` = z-index within the layer (items without z stack in creation order).

**Puppets** `W.puppet(kind, spec)` → item (spec as `W.add` plus `x, y` = feet on the layer, `s`, `back`, `colors`, `seed`). **Known quirk (12/17 integration):** `s` in the spec is not applied by world.js (the world resets `it.s` to 1 every frame); to scale a puppet set `it.s` inside its `update` (s345 does). The `s` values in s12.js are therefore dead and the L1/L2 puppets render at natural size, which is the look that was reviewed and kept.
Kinds: `girl` (bob hair, teal dress, **chest heart**), `boy` (terra sweater), `woman` (long hair, mustard cardigan — s12 dresses the
L2 woman in `colors: {hair: '#2B2233', body: C.pink, sleeve: C.pink}`), `student` (a seated bust 200×236, seeded hair/shirt,
back view unless `back: false`). Full puppets are 260×520 (≈ 490 px tall at s 1), feet at the anchor. Call `it.pose({...})` in the
update: `walk` (phase in rad: legs/arms swing + bob), `legL legR armL armR` (deg, + = outward/up; student `armR` 0 down … 160 up),
`head` (tilt), `headY`, `bob`, `lean`, `look` (−1..1 eyes left/right), `lookY`, `eyes` ('dot' 'happy' 'shut' 'half' 'wide'
'heart'), `blink` 0..1, `mouth` ('smile' 'closed' 'o' 'yawn' 'frown' 'zip' 'open'), `blush` 0..1, `heart` `{fill, grey, wilt,
glow, beat}` (girl), `headFlip` 0 (back of head) … 1 (face; animate it for a paper card-flip turn).

**Props** `W.draw.*` return svg strings (place them inside an item's `svg`): `heartMeter(s)` (drive with `W.heart(groupOrItemG,
{fill 0..1, grey 0..1, wilt 0..1, glow 0..1, beat 0..1})`) · `tally(x, y, n, {size, gap, color, lw})` (chalk 正 strokes; reveal
with `W.tally(it.q('.tally'), nFloat)`) · `heart(cx, cy, s, fill)` · `star(cx, cy, R, fill)` · `cloud(x, y, s, fill)` · `sun(cx, cy, r)` ·
`moon(cx, cy, r)` · `tree(x, y, s)` · `house(x, y, w, h, {wall, roof, flat})` (windows have class `win`) · `flower(x, y, s, col)` ·
`grass(x0, x1, y, col, h)` · `lamp(x, y, h)` · `window(x, y, w, h, {sky, inner})` · `clock(cx, cy, r)` (hands `.hh` `.mh`) ·
`blackboard(x, y, w, h)` · `desk(x, y, w, {h})` · `bench(x, y, w)` · `busStop(x, y)` · `card(w, h, {seed, hair, bg, shirt, band})`
(portrait card of a woman, label band at the bottom) · `balloon(cx, cy, s, col)` (heart balloon on a string) · `thought(w, h)` ·
`speech(w, h, {tail 0..1, fill})` · `zipper(x, y, w)` · `calendar(w, h, {pages})` (pages `.pg`, top page last) · `sparkle(cx, cy, r)`.

**Letters** `W.letters({text, x (centre), y (centre), size, color | colors[], layer ('near'), t + step | times[], out, outStep,
font ('Kaisei Decol'), adv, jitter, seed, sfx, gain, update(t, it, i)})` → `{items, times}`: cut-paper glyphs (kraft outline,
cream outline, textured colour) that stand up on hinges one by one with a spring, idle-sway, and fold down at `out`.

**Particles** `W.burst({t, x, y, layer, kind: 'hearts'|'confetti'|'scraps'|'stars', n, spread, up, dur, seed, colors, size, wind,
stagger, z})` (one item; `scraps` blow away with `wind`).

**Camera** `W.cam.key(t, {x, y, z, r}, dur = 0.6, ease = 'power2.inOut')` (named fields only; later keys take over) ·
`W.cam.frame(px, py, z, {d = 160, sx, sy, r})` → the camera that puts layer point (px, py) of depth d at the screen centre (or
(sx, sy)) with dolly z · `W.cam.add(a, b, t => ({x, y, z, r}))` additive · `W.cam.shake(t, amp = 8, dec = 0.25)` · `W.cam.at(t)` /
`W.cam.HOME`. A slow hand-held drift is always added. Useful dolly: z 0 (wide, whole arch) … 150 (close); z > 220 shows the arch's
inner edge.

**Light** `W.light.key(t, {x, y, night 0..1, warm 0..1, R}, dur, ease)` (x/y = screen position of the key light: the light pool,
the warm glow and every layer's shadow direction follow it) · `W.light.set(a, b, (t, st) => partial)` override.

**Curtain** `W.curtain.key(t, c, dur, ease)` (0 open … 1 closed; frame 0 starts at `CUR0` = 0.42 rising) · `W.curtain.set(a, b, t => c)`.

**Captions / sources** automatic (`W.CAPS` in world.js holds the paper-strip pages per line). `W.caption(i, {hide: [a, b]})` hides
line i's strips for a moment (0-based line). `W.source(text, a, b)` (main.js only).

## Palette (`W.C`)

cream `#F4E7CF`, creamL `#FBF4E6`, kraft `#C99E6B` / kraftD `#9E7646`, terra `#C65F3C` / terraD `#9A3F25`, mustard `#E2A63B` /
mustardD `#B07A1E`, teal `#2F857F` / tealD `#1C5551`, ink navy `#1F2A44`, night `#26345A` / nightD `#131A2E`, rose `#E2806C`,
pink `#E8707A` / pinkL `#F4B3AE` (hearts), grey `#B5AEA4` / greyD `#857E75` (unfelt hearts, wilting), sage `#9DBB9A`, board
`#2D4A43`, chalk `#F1EEDF`, skin `#F6DCC0`, wall `#EBD9B6`, stage teal `#1F4C4A`. Warm paper light by day (soft-light glow at the key
light, warm falloff); night = indigo multiply + cool shadows.

## Type

Captions: Zen Antique Soft 400, ink, keywords terraD, ≥ 64 px (whisper line 1: softer ink, fade-in), on cream deckle-edged strips
with washi tape corners, unfolding from their top edge; pages per line in `CAPS`. Hero letters: Kaisei Decol 700 (W.letters).
Hand-written labels / tags / tally numbers: Klee One 600. Source tag: Klee One 600 26 px on a kraft tag at the top-left.

## Sound (sound.py)

Music cues (main.js emits defaults; a scene may emit its own and the default is skipped): `L1`…`L8` (line starts), `intro` (0:
music box + felt EP, whisper), `groove` (L2: pizzicato bass, felt EP comp, woodblock, claps, swung shaker), `lift` (L5: glock arps,
bowed strings, fuller), `stop` (dead stop before 「ところが」), `break` (L6: wilting music box, sparse), `riser` (into the answer),
`answer` (L7 warm Fmaj9 hit), `outro` (L8: light groove, ends on a pickup into frame 0), `end`. Optional: `hit` (`{note}` felt-piano
accent), `letter` (`{i}` felt-note ladder, one per standing letter).

SFX (`S.sfx(name, t, {gain, pan, pitch, dur, ...})`, t = the impact frame): `fold` (pop-up fold snap) · `pon` (pop-up pop,
`note`) · `rustle` (`dur`, `rise`) · `page_flip` (ends in a slap at t; `dur` = swoosh before t) · `card_flip` · `tap` · `whirr`
(spinning paper, `dur`) · `zip` (ratchet spin, `dur`) · `tiny_bell` (`note`, `dur`) · `unwind` · `blink` · `click` · `stand` (letter
standing up, `pitch`) · `bead` · `flick` · `step` (paper footstep) · `heart_pop` (heart fills, `pitch` in semitones) · `chalk`
(chalk stroke, `dur`) · `sparkle` (glock twinkle) · `thump` (flat landing) · `swish` (paper air for camera moves, `dur`) ·
`slide_whistle` (`dir: 'up'|'down'`, `dur`) · `yawn` · `crumple` (`dur`) · `roll` (ball on paper, `dur`) · `tick` (counter,
`pitch`) · `zipper` (`dur`) · `wilt` (`dur`) · `flutter` (papers flying, `dur`) · `curtain` (`dur`) · `stamp` · `balloon`.

Mix (12/17 integration): the music sits about 20 dB under the voice, so `sound.py` lifts it where it would otherwise vanish: the L6 break
+4.5 dB (brk .. riser) and the tail after the last word +6 dB over 0.5 s (the outro groove and the pickup that lands on frame 0 are
then audible; +8 dB made the tail the loudest peak and pushed the rest of the score down 1.7 dB, so it was cut back). Final mix is
loudness-normalised by `audio.py` (target -14 LUFS), true peak about -3 dBTP.
