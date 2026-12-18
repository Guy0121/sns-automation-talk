# E engine v1 (2026-12-18) — style E ミニチュア3D: API reference

The shared engine of style E: a pastel toy world on floating islands, drawn by a small hand-written 3D renderer on one canvas
(perspective camera that never stops moving, flat/toon shading from one light, contact shadows, tilt-shift, whip blur, grain),
DOM captions, synthesized score + SFX. Generalized from the two published E films **promos/vox-loss** and **promos/vox-obey**
(each keeps its own copy; nothing published uses this folder). A new film = `film/config.js` + scene files `film/s1.js … s8.js`
+ a thin `sound.py`, copied from `promos/studio/templates/E/`.

| file | what |
|---|---|
| `iso3d.js` | `window.ISO`: camera/projection, toon primitives, easings, colour grade (byte-identical code to both films) |
| `world.js` | `WORLD.create(S) -> W`: islands, set pieces, pegs, hero, props (`W.draw.*`), text, particles, camera rig, sky, post, captions, sources, tags, `WORLD.extend` |
| `beats.js` | `W.beats.*`: ready-made recipes for the common beats (whip, crowd, tower, letters, scale, tags, hero pose, freeze, ghost, loop) |
| `main.js` | the runner: glyph preload, `STUDIO.define`, runs `window.SCENES`, idle camera, sources, music cue skeleton |
| `score.py` | `score(m, events, plan)`: the music (presets `bright`, `tension`) + 56 SFX recipes (`SFX`, `GAIN`, `MIX`, `SFX_DOC`) |
| `API.md` | this file |

Proof that the generalization lost nothing: `promos/kit-regress-e` = this engine + a config reproducing vox-obey + vox-obey's
**unchanged** scene files → pixel-identical frames and byte-identical `events.json` / `music.json` (§11).

Contents: 1 Quick start · 2 Scene rules · 3 Config (`window.FILM`) · 4 Helpers on W · 5 Islands and set pieces · 6 Drawables ·
7 Pegs and the hero · 8 Props `W.draw.*` · 9 Text · 10 Particles, camera, sky, post · 11 Regression · 12 Beats `W.beats.*` ·
13 Extending · 14 Sound (`score.py`, SFX table) · 15 ISO (low level) · 16 Status

---

## 1. Quick start

```bash
python3 promos/studio/make.py new <slug> --style E        # copies promos/studio/templates/E -> promos/<slug> (__SLUG__ replaced)
# write the 8 narration lines (line 1 = whisper hook) in DESIGN.md, then the paid narration request (Actions only, AGENTS.md: one
# narration-request.json per push) and `make.py timing <slug>` after it lands — or, for a test only:
python3 promos/studio/make.py borrow-voice <slug> --from vox-loss   # another film's voice + timing (qa refuses to pass it: never upload)
python3 promos/studio/make.py provisional <slug>          # (no narration yet) estimated timing, preview only
SHEET_DIR=promos/<slug>/build/sheet-a node promos/studio/render.cjs <slug> sheet 0.5,2,4,...   # stills; look at them
python3 promos/studio/make.py render <slug>               # 60 fps frames + mix -> out/<slug>.mp4
python3 promos/studio/make.py check <slug>                # check.py: text / motion / loop / sync / audio / story (FAIL blocks qa)
python3 promos/studio/make.py qa <slug>
```

The film folder: `film/index.html` (load order: gsap → `studio.js` → `engine/e/iso3d.js` → `world.js` → `beats.js` → `config.js` →
`props.js` → `s1.js … s8.js` → `engine/e/main.js` LAST), `film/config.js`, `film/props.js` (optional), `film/s1.js … s8.js`,
`sound.py`, `DESIGN.md`, `style.json`, `.gitignore` (`build/ out/`). A scene file:

```js
window.SCENES = window.SCENES || [];
window.SCENES.push({ name: 's3', lines: [3], build(S, W) {
  const w = W.win(3), { A, Z, i } = w, q = S.q, B = S.B;
  W.beats.whip(A, w.isl, { until: Z - 0.05 });
  W.beats.tower({ isl: w.isl, t0: q(W.kwOr(i, '倍', A + 1), 4), n: 8, label: c => c + '倍' });
} });
```

`lines` (1-based) are the lines the scene claims; main.js gives unclaimed lines the idle camera (whip to `W.LINE_ISL[i]` + slow
orbit). If `build` throws, main.js logs it with `console.error`, removes everything that scene registered (`W.dropScene`) and the
film still renders — but any logged error or warning **fails** `make.py render`, so fix it. A runtime error inside a draw is caught
per drawable and logged once (also fails the render).

## 2. Scene rules (both films followed these; break one and the film breaks)

- **Time**: never hardcode story seconds. Use `S.L[i].t0 / t1` (i 0-based), `S.kw(i, '言葉')` / `S.kwEnd(i, '言葉')` (throws if the
  word is not in line i) or `W.kwOr(i, '言葉', fallback)` (never throws), and snap every hit with `S.q(t, div)`: div 4 = 16th note
  (0.125 s), 8 = 32nd, 2 = 8th, 1 = beat. `S.B` = 0.5 s (120 BPM), `S.D` = film length.
- **Window of line n** (1-based): `A = L[n-1].t0 - 0.25` … `Z = L[n].t0 - 0.25` (line 1 starts at A = 0, the last line ends at D);
  `W.win(n)` returns `{n, i, A, Z, t0, t1, last, isl}`. Camera keys only inside your window; the first key is at A (a whip from wherever
  the previous scene left the camera) with a `whoosh`. Drawables may appear from `A - 0.1` and must last until `Z + 0.6` so the outgoing
  whip never shows things vanishing (the next scene's whip blurs them away).
- **Hand-off**: each line normally lives on its own island (`FILM.lineIslands`); the whip at A carries the eye. A second whip inside a
  line is a story turn. Never leave the camera still: orbit 5–9°/s while a beat plays (whisper line 3–4°/s).
- **Hero** (and the optional console `W.panel`) are world-owned and always drawn: change them only with `W.hero.override(a, b, fn)` /
  `W.panel.override` inside your window. Overrides stack in registration order.
- **Loop**: at t = D the picture must equal frame 0: the camera ends exactly on `W.cam.CAM0` (key it at `D - 1.25` or earlier, the move
  ending at D, no orbit/add/shake after it: `W.beats.home()`), the hero is back in `W.hero.idle(t)` with nothing in his hands, the panel
  idle. If no scene claims the last line, main.js keys CAM0 at `D - 1.2` itself. Check: sheet at `0` and `D - 0.02` (vox-obey measured a
  mean difference of 1.8/255 between them).
- **Sound on every visual hit**: each pop, slam, letter, stamp, whip has an `S.sfx` on the same (grid) time; big ones also get a camera
  `punch`/`shake` (`W.beats.hit`). Music cues: `S.cue(name, t)` (§14).
- **Determinism**: no `Math.random` (use `S.rng(seed)` / `W.rng`), no CSS transitions/animations, no timers, no `repeat: -1`; every
  draw is a pure function of t. Loop-periodic motion: `W.lp(t, hz)` (whole cycles over D).
- **Text**: never draw narration text (captions are automatic). Own text stays inside x 60–1000, y ~500–1490 (the caption card covers
  232 px to ~480 px; `W.tag` clamps to y ≥ 220 and would hide under the card). Facts on screen only if the narration says them;
  sources via `FILM.sources` only.
- **Glyphs**: every character drawn on the canvas or in a tag must be preloaded before frame 0. main.js preloads ASCII, kana,
  `×÷±＋－＝％＄￥？！「」『』（）、。・…〜ー／＆`, the narration, all caption/source text and `FILM.glyphs`; a scene adds its own with
  `window.GLYPHS = (window.GLYPHS || []).concat(['倍'])` at the top of its file.
- **Fonts**: captions Zen Maru Gothic 900; letter blocks M PLUS Rounded 1c 900; 3D text Dela Gothic One (all loaded by main.js).

## 3. Config: `window.FILM` (film/config.js)

All keys optional. Colours are `'#RRGGBB'` strings here (converted to arrays by the engine).

| key | default | meaning |
|---|---|---|
| `title` | – | informational |
| `islands` | the 6-island ring (below) | `[{name, x, y, z, r, yaw, cliff, top, trees, bushes, inner, sets}]` (§5). Replaces the whole list. |
| `lineIslands` | `['plaza','class','market','stage','scale','tiny','scale','plaza']` (or the list cycled when `islands` is set) | island of each line; idle camera and `W.beats.arrive` whip there |
| `hero` | `{island: <first island>, u: 0, v: 0, yaw: 0, look: {}}` | `false` = no hero. `look`: `body skin hair cap tie headsetCol` ('#hex'), `style` 1..3, `s` (1.55), `sprout`, `coat`, `glasses`, `headset`. `idle`: `{bob: 0.03, sway: 0.22, mouth: 'smile', eyes: 'dot', eyeDrop: 0.1}` |
| `panel` | none (`W.panel = null`) | vox-obey's console: `{at: [x,y,z], n: 30, w: 3.7, d: 0.62, h: 0.86, yaw: 0, island}` |
| `cam0` | `{yaw: -8, pitch: 12, d: 8.4, f: 1750, tx: 0, ty: 1.45, tz: 0, roll: 0}` | frame 0 and the last frame (vox-obey: `{yaw: -14, pitch: 21, d: 6.5, tx: -0.5, ty: 1.3, tz: 0.45}`) |
| `palette` | `{}` | any `W.PAL` key → '#hex' (sky, grass, tiles, hero, navy, gold …, see §4) |
| `bodies` / `skins` / `hairs` | built-in pastel lists | crowd colours (`W.peg()` picks from them) |
| `cliffs` | – | extra cliff colour names: `{mint: ['#light', '#dark']}` |
| `captions` | `[]` → automatic pages | per line: pages → rows `{t, src, size, hi}` (§9) |
| `caption` | `{y: 232, ink: '#23234A', hi: '#FF4F5E'}` | caption card top and colours |
| `sources` | `[]` | `[{text, from, to, dIn: 0.2, dOut: 0.2}]` lines (1-based) during which it shows; or `(S, W) => [{text, a, b}]` |
| `glyphs` | `''` | extra characters to preload |
| `music` | `[]` | music cue defaults (§14): `[{cue, line, word, at, edge, div, data, unless}]` or a function `(S, W, {cue0, has, kwOr}) => {}` |
| `idle` | `{dyaw: 16, pitch: 27, whip: 0.6, rate: 7, ramp: 0.4, whoosh: {dur: 0.5, pitch: 2, gain: 0.7}, accents: true}` | camera + phrase accents for unclaimed lines |
| `post` | `{grain: 0.045, vignette: 0.22, focusY: 960, focusHalf: 400}` | grain alpha, vignette darkness, tilt-shift focus row / half height (px) |
| `sun` | `[0.45, 0.21, -0.87]` | sun direction (low, behind the hero in plaza shots) |
| `minis` | 9 decorative mini islands on the ring | `[{x, y, z, s, ph}]` |
| `fonts` / `bpm` | the 4 studio fonts / 120 | rarely changed (the score assumes 120 BPM) |

Default islands (vox-loss = vox-obey):

```js
{ name: 'plaza', x: 0, y: 0, z: 0, r: 8.5, yaw: 0, cliff: 'coral', top: 'plaza', sets: [{ kind: 'fence', gap: 50 }, { kind: 'planters' }, { kind: 'lamps' }] },
{ name: 'class', x: 26, y: 3, z: -15, r: 9, yaw: 60, cliff: 'orange', top: 'wood', trees: 6, sets: [{ kind: 'desks' }, { kind: 'college' }] },
{ name: 'market', x: 26, y: -1, z: -45, r: 8.5, yaw: 120, cliff: 'pink', top: 'check' },
{ name: 'stage', x: 0, y: 2, z: -60, r: 7.5, yaw: 180, cliff: 'sunny', top: 'rings' },
{ name: 'scale', x: -26, y: 4, z: -45, r: 9.5, yaw: 240, cliff: 'teal', top: 'stone' },
{ name: 'tiny', x: -38, y: 1.5, z: -46.2, r: 3.2, yaw: 240, cliff: 'sky', top: 'grass', trees: 1, bushes: 2 },
```

## 4. Helpers on W

| name | what | example |
|---|---|---|
| `W.S`, `W.ISO`, `W.FILM` | the studio context, the 3D toolkit, the config | `const I = W.ISO;` |
| `W.D`, `W.B`, `W.TAU` | film length, one beat (0.5 s), 2π | `W.cam.orbit(A, W.D - 1.3, 6)` |
| `W.E.<ease>(u)` | easings on 0..1: `lin outCubic inCubic inQuad outQuad inOutCubic inOutQuad inOutSine outQuint outExpo inExpo outBack(u, s) inOutExpo outSine inSine inBack(u, s) outElastic(u, p)` | `const k = W.E.outBack(W.seg(t, t0, t0 + 0.25), 2.2);` |
| `W.clamp(x, a=0, b=1)`, `W.lerp(a, b, u)`, `W.seg(t, a, b)` | clamp / mix / 0..1 progress of t through [a, b] | `y = W.lerp(0, 2, W.seg(t, a, a + 0.4))` |
| `W.pulse(t, t0, dec)` | 0 before t0, then `exp(-(t - t0)/dec)` | `glow: 0.6 * W.pulse(t, tHit, 0.3)` |
| `W.hop(u, dur, h)` | parabola of height h over [0, dur] (0 outside) | `st.y += W.hop(t - tJump, 0.3, 0.35)` |
| `W.lerpC(c1, c2, u)` | colour-array mix | `col: W.lerpC(W.PAL.sky, W.PAL.hero, k)` |
| `W.lp(t, hz)` | loop-safe phase (a whole number of cycles over D) | `0.1 * Math.sin(W.lp(t, 0.8))` |
| `W.wrap180(deg)` | wrap to -180..180 | |
| `W.P(x, y, z)` | world → screen `[sx, sy, depth, pxPerUnit]` (valid inside a draw) | `const p = W.P(...pt); g.arc(p[0], p[1], 0.2 * p[3], 0, W.TAU)` |
| `W.rgb(col, light=1, sat=1, a=1)` | colour array → CSS (with night grade) | `g.fillStyle = W.rgb(W.PAL.navy, 1, 1)` |
| `W.hex('#RRGGBB')` | → `[r, g, b]` (what every `W.draw.*` colour option wants) | `{ col: W.hex('#FF9F45') }` |
| `W.rng`, `S.rng(seed)` | deterministic random → function returning [0,1) | `const r = S.rng(42); r()` |
| `W.PAL` | palette (arrays): `skyTop skyMid skyBot nightTop nightMid nightBot sun moon grass grassSide tileA tileB grout stone coral coralDeep rock1 rock2 rock3 sunny lilac hero navy white cream leaf blossom trunk cloud cloudSh gold goldDeep goldHi mint sky pink orange blue teal wood woodDeep mug` | `W.PAL.hero` |
| `W.BODY`, `W.SKIN`, `W.HAIR` | crowd colour lists | `W.peg({ body: W.BODY[3] })` |
| `W.win(n)` | line window `{n, i, A, Z, t0, t1, last, isl}` | `const { A, Z, i } = W.win(4);` |
| `W.kwOr(i, word, dflt, n)` | `S.kw` with a fallback (logged with console.log) | `const t = S.q(W.kwOr(3, '七割', L[3].t0 + 1), 4);` |
| `W.strengthCol(k)` | green → yellow → red ramp (k 0..1) | `col: W.strengthCol(0.8)` |
| `W.frameOf(base, yawDeg)` | local frame `{R, F, at(u, v, h)}` of a prop | `const fr = W.frameOf(pt, 30); fr.at(0.5, 0, 1)` |
| `W.faceT(g, tl, tr, bl, wpx, hpx)` | map a wpx×hpx drawing space onto a projected quad (then draw in 2D; reset with `g.setTransform(1,0,0,1,0,0)`) | see `drawConsoleBody` |
| `W.glowAt(g, screenPt, rPx, 'r,g,b', a)` (= `W.draw.glow`) | soft radial glow | `W.glowAt(g, W.P(...pt), 60, '255,230,120', 0.6)` |
| `W.camState()` | the camera state of the frame being drawn | |

## 5. Islands and set pieces

`W.ISL.<name>` = `{name, x, y, z, r, inner (= r - 1.25), yaw, R (right), F (toward its front camera), top, cliff, decor[], flowers[] …}`;
`W.islands` = the list; `W.LINE_ISL[i]` = island of line i.

- `W.loc(isl, u, v, h)` → world point: u to the island's right, v toward its front camera, h up from its floor.
  `W.loc('market', -2, 1, 0)` = a floor point left-front of the market centre.
- `W.cam.frame(isl, {u, v, h, dyaw, pitch, d, f, roll})` → a camera state looking at that island from its front (§10).
- Floors (`top`): `grass` (flowers only), `plaza` (mint tiles), `wood` (planks), `check` (pink checker), `rings` (cream rings),
  `stone` (lilac rosette). Cliffs: `coral orange pink sunny teal sky` + `FILM.cliffs`. Trees in the back half, bushes in the front half.
- Built-in set pieces (`sets` on an island in `FILM.islands`):

| kind | options | exports |
|---|---|---|
| `fence` | `gap` (world angle of the opening, deg, 50), `n` (44 bollards), `col` [two '#hex'] | `isl.gap = {ang, pt, fence}` |
| `planters` | `at: [[angleDeg, radius, colourKey or '#hex'], …]` (6 default) | – |
| `lamps` | `at: [angleDeg, …]` (4), `r` (6.9) — glow at night | – |
| `desks` | `rows` 4, `cols` 5, `du` 1.62, `dv` 1.55, `v0` 2.35 | `isl.seats[] = {row, col, u, v, p (seat floor point), desk (desk floor point; top at +0.56), yaw, i}` |
| `college` | `u` 0, `v` -5.7 | `isl.building` (facade floor point) |

Example (students at the class desks): `for (const s of W.ISL.class.seats) W.person(W.peg({ s: 0.7 }), t => ({ x: s.p[0], y: s.p[1], z: s.p[2], yaw: W.ISL.class.yaw * Math.PI / 180, s: 0.7 }), { isl: 'class' });`

## 6. Drawables

`W.add(spec)` registers anything that is drawn: `{a, b, layer, at, draw(g, t), ground(g, t), emit(t, put), isl}` → spec.

- `a`, `b`: alive in [a, b] (default -1 … D+1). Return early inside `draw` for finer timing.
- `layer`: `'obj'` (default; painter-sorted with everything else in 3D by the depth of `at`), `'back'` (over the sky, under the world),
  `'front'` (over the world, under the post-processing: screen-space overlays that should still get tilt-shift/vignette),
  `'hud'` (over everything, after post).
- `at`: `[x, y, z]` or `t => [x, y, z]` (the sort point; use the object's centre). `isl`: island name — the item is sorted inside that
  island's group (needed when it stands on an island; otherwise it is auto-assigned by position).
- `draw(g, t)`: draw with the 2D context g (use `W.P` to project). `ground(g, t)`: drawn first, under everything on that island (shadows,
  floor rings, cables).
- `emit(t, put)`: several sort points from one item: `put(pt, drawFn, groundFn?, islName?)`.

```js
W.add({ a: t0, b: Z + 0.6, isl: 'market', at: W.loc('market', 0, 1, 0.5),
  ground: (g, t) => W.shadow(g, ...W.loc('market', 0, 1, 0), 0.5, 0.2),
  draw: (g, t) => { const k = W.E.outBack(W.seg(t, t0, t0 + 0.25), 2); if (k > 0.01) W.draw.box(g, W.loc('market', 0, 1, 0), { sx: k, sy: k, sz: k, col: W.PAL.sunny }); } });
```

- `W.shadow(g, x, y, z, r, alpha=0.2)` soft contact shadow (call from `ground`).
- `W.withAlpha(g, alpha, fn, tint?)` draws `fn(gg)` through a temp canvas with alpha (ghosts: overlapping parts do not show through each
  other); `tint` = CSS colour laid over it. `W.withAlpha(g, 0.5, gg => W.draw.coin(gg, c, { r: 0.3 }), 'rgba(206,194,255,0.5)')`
- `W.dropScene(name)` removes everything a scene registered (main.js does it when `build` throws).
- `W.person(peg, t => st, {a, b, isl, shadow, floor})` = a peg drawable (§7).

## 7. Pegs and the hero

`W.peg(o)` → a peg spec (random pastel colours from the seed sequence, overridable): `body skin hair cap tie headsetCol` (arrays),
`style` 1..3 (hair: 1 bowl, 2 bun, 3 cap), `s` (size; 1 ≈ 2.4 units tall… the hero is 1.55), `ph` (phase), `sprout` (leaf), `coat`
(white lab coat + tie), `glasses`, `headset`, `hero`. Every `W.peg()` call advances the seed sequence: create pegs in a fixed order.

Peg **state** (what `st(t)` returns; `null` = not drawn): `x y z` (feet), `yaw` (radians; the peg faces `[sin yaw, cos yaw]`; to face an
island's front camera use `isl.yaw * Math.PI / 180`), `s`, `q` (squash: < 1 flat, > 1 tall), `floorY` (shadow height), `eyes`
(`dot happy closed wide sad dizzy`), `wink` (-1 | 1), `eyeDrop`, `look` (eyes up/down), `mouth` (`smile grin flat o wavy frown`),
`blush`, `hands: [left, right]` (world points or null = rest), `finger: [side, worldPt]`, `lean: [dx, dz]`, `glow` (0..1 halo), `sat`
(0..1), `alpha`, `body` (override colour), `arms: false`, `armsAt: pt` (draw the arms in a separate pass sorted at pt: hands over a
desk), `headset`, `spinT` (dizzy spin), `sproutWig`, `under(g)` / `over(g)` (draw before / after the peg).

```js
const p = W.peg({ s: 0.8 }), base = W.loc('stage', 1, 0.5, 0), isl = W.ISL.stage;
W.person(p, t => t < t0 ? null : { x: base[0], y: isl.y + W.hop(t - t0, 0.3, 0.4), z: base[2], yaw: isl.yaw * Math.PI / 180, s: 0.8 * W.E.outElastic((t - t0) / 0.5, 0.4),
  eyes: t > t1 ? 'happy' : 'dot', mouth: 'smile', hands: t > t1 ? [W.local({ x: base[0], y: isl.y, z: base[2], yaw: 0 }, -0.4, 1.4, 0.1), null] : null }), { isl: 'stage' });
```

- `W.local(st, side, up, fwd)` → world point in the peg's frame (side + = screen-right when it faces the camera; up from the feet).
- `W.restHand(st, peg, side)` → where that hand hangs at rest (lerp from it to a target for smooth reaches).
- `W.pegDims(st, peg)` → `{s, r, h, rh, head, chest}` (head/chest are absolute y: pass `{y: 0, s}` for heights above the feet).
- `W.drawPeg(g, peg, st)` draws one directly (inside your own drawable); returns `{ph, head, …}` or null.

**The hero** (`W.hero`, null when `FILM.hero = false`): `peg`, `home` (world point), `isl`, `idle(t)` (state: breathing bob, slow sway,
blinks), `state(t)` (after overrides), `info` (screen info of the last draw), `override(a, b, (t, base) => st)`:

```js
W.hero.override(a, b, (t, base) => { const st = Object.assign({}, base);
  st.hands = [null, W.local(st, 0.45, 2.3, 0.1)]; st.eyes = 'happy'; st.y += W.hop(t - tHop, 0.3, 0.3); return st; });
```

Blend back to `base` before b (`lerp(..., k)` with k → 0) or use `W.beats.hero` (blends in/out by itself).

## 8. Props: `W.draw.*`

All take the 2D context first; world positions are `[x, y, z]`; colour options are arrays (`W.hex('#…')`, `W.PAL.x`) unless noted;
`sat` (0..1) greys a prop. Call them from a drawable's `draw(g, t)`.

| call | options | seen in |
|---|---|---|
| `box(g, centreBottom, o)` | `sx sy sz yaw(deg) col top side light sat` | everywhere |
| `cyl(g, base, o)` | `r h n col top rot sat` | planters, buttons |
| `coin(g, centre, o)` | `r th n (face normal) rot col deep hi sat glint glintPos` | vox-loss L1 |
| `coinStack(g, base, o)` | `h r col step sat` | vox-loss L3 |
| `mug(g, base, o)` | `s yaw (handle dir) col band inside sat glow` | vox-loss L2 |
| `desk(g, base, o)` | `yaw w d h col sat` (top at +0.56) | class desks |
| `college(g, base, yawDeg, t)` | – | class set piece |
| `scale(g, base, o)` → geom | `s tilt (rad, + = left pan down) yaw col metal sat panDraw(g, i, panPt)`; `W.scaleGeom(base, o)` → `{piv, ends, pans}` | vox-loss L5 |
| `card(g, centre, o)` | `w h yaw pitch roll col back ink sat` | vox-loss L5 |
| `bag(g, base, o)`, `house(g, base, o)` | `s col sat` / `s yaw col roof sat` | vox-loss L6 |
| `heart(g, centre, o)` | `s col sat` (faces the camera) | vox-loss |
| `drone(g, centre, o, t)` | `s yaw col sat` | vox-loss L2 |
| `block(g, b, st)` | one letter cube (use `W.blocks`) | |
| `extrude(g, text, centre, o)` | `h yaw roll depth font face side side2 outline lw layers sx sat` (use `W.text3d`) | |
| `star(g, x, y, r, rot, fill, stroke, lw)`, `sparkle(g, x, y, r, a, 'r,g,b')` | screen space, CSS colours | |
| `console(g, base, o)` → geom | the 30-button console: `n w d h yaw lit press pressAmt hover hoverAmt dial red zap dark body top sat`; `W.consoleGeom(base, o)` → `{btn(i), us, at, R, F, gauge, …}`; `consoleBody`, `gauge` | vox-obey L1–L2 |
| `miniConsole(g, base, o)` | `yaw n lit red w d h body top sat` | vox-obey L3–L5 crowds |
| `wall(g, base, o)` | `yaw w h th col trim sat` | vox-obey L2 |
| `cable(g, [pts], o)` | `lw col spark (0..1) sparkS` (from a `ground` fn) | vox-obey L2 |
| `zap(g, x, y, r, rot, fill, lw)` | screen; CSS | vox-obey L2 |
| `bubble(g, x, y, r, o)` | screen; `kind` `'x' '!' '?' '…'` or short text, `col bg` (CSS) `rot tail: [dx, dy] font` | vox-obey L1–L3 |
| `megaphone(g, mouthPt, dir, o)` → bell | `s col band` | vox-obey L5 |
| `flag(g, foot, o)` | `h w ch col text ink font t yaw wave rise sat` | vox-obey L6 |
| `calendar(g, base, o)` | `yaw s flip page(g, i) col` | vox-obey L4 |
| `mask(g, centre, o)` | `s face ('scared' 'plain' 'smile') stick rot col` | vox-obey L3 |
| `spot(g, floorPt, o)` | `r a top col ('r,g,b')` | vox-obey L3 |
| `gear(g, centre, o)` | `r teeth th rot (rad) n col` | vox-obey L6 |
| `lab(g, base, o)` | `yaw style (0 brick … 1 glass) sq s t win` | vox-obey L4 |
| `stopSign(g, foot, o)` | `yaw s text col` | vox-obey |
| `glow(g, screenPt, rPx, 'r,g,b', a)` | soft glow | |
| `shadow(g, x, y, z, r, a)` | contact shadow | |

```js
W.add({ a: t0, b: Z + 0.6, isl: 'stage', at: W.loc('stage', 0, 0, 1),
  draw: (g, t) => W.draw.flag(g, W.loc('stage', 0, 0, 0), { h: 3, w: 2, ch: 1, col: W.hex('#FFF4C2'), text: 'みんな', t, yaw: W.ISL.stage.yaw, rise: W.seg(t, t0, t0 + 0.6) }) });
```

## 9. Text

**Captions** are automatic from `FILM.captions` (never draw narration yourself). `FILM.captions[i]` = pages of line i; page = rows;
row = `{t, src, size, hi}`: `t` shown text, `src` the narration substring it reads (default `t`; `null` = shares the previous row's span,
for one phrase split over two rows), `size` px (60–132; the line's key words 90–132), `hi` substrings in the keyword colour. Each
character drops in when it is spoken; a page leaves when the next one comes. A line without pages gets `W.autoPages(line)` (one row per
phrase, two rows per page; drafts only). `W.caption(i, {y})` moves a line's card; `W.CAPS` is the list.

```js
[[{ t: '40年以上あとに', src: '四十年以上あとに', size: 78, hi: ['40年以上'] }, { t: 'やり直しても、', size: 64 }],
 [{ t: '7割の人が', src: '七割の人が', size: 100, hi: ['7割'] }, { t: '続けようとしました。', size: 66 }]]
```

- `W.source(text, a, b)` — the bottom-left 出典 pill (main.js registers `FILM.sources`; one at a time).
- `W.tag(text, {a, b, at, style, size, col, bg, rot, dx, dy})` — DOM text anchored to a 3D point (`at` point or `t => pt`); styles
  `pill` (yellow, tail), `stamp` (slams in, rotated, coloured border), `bubble` (white, tail), `plain` (white with navy outline).
  `W.tag('売らない', { a: t, b: Z - 0.06, at: W.loc('market', -3, 0.6, 2.7), style: 'stamp', size: 64, col: '#FF4F5E', rot: -9 })`
- `W.blocks({text, at, yaw, size, gap, cols, font, ink, times | t0 + step, out, isl, jitter})` → blocks with `.t` — rising letter cubes
  (one per `times[k]`), dust ring on landing, sink at `out`. `W.blocks({ text: '実験', at: W.loc('class', -2.7, 4.9, 0), yaw: 56, size: 1.3, t0, step: S.B / 2 })`
- `W.text3d({text, at, h, yaw, a, b, rise: 'pop' | 'up', depth, font, face, side, side2, outline, lw, layers, isl})` — extruded 3D word.
  `W.text3d({ text: '7割', at: W.loc('stage', 0, -1, 2.85), h: 1.7, yaw: 184, a: t7, b: Z + 0.5, rise: 'pop', side: W.hex('#FF5A5F') })`.
  Kanji-heavy: `lw: 7, depth: 0.14, layers: 8` and a light `face`.

## 10. Particles, camera, sky, post

- `W.burst({t, at, kind, n, r, seed, life, col: ['#hex'…], s, floor, isl})` — kinds `sparkle poof confetti dust hearts stars`.
  `W.burst({ t, at: W.loc('market', 0, 0, 1), kind: 'confetti', n: 22, r: 2.6, isl: 'market' })`
- **Camera** (`W.cam`, degrees; state `{yaw, pitch, d, f, tx, ty, tz, roll}`):
  - `key(t, v, dur=0.6, ease='inOutCubic', {turns})` — move to (any subset of) v over [t, t + dur]; yaw takes the short way (+ `turns`
    full circles). `W.cam.key(tMkt, W.cam.frame('market', { dyaw: 18, pitch: 31, d: 19.5 }), 0.5, 'inOutCubic')`
  - `orbit(a, b, degPerSec, ramp=0.3)` — add a yaw drift (eased in/out). `W.cam.orbit(A + 0.5, Z - 0.05, 6, 0.3)`
  - `add(a, b, t => ({field: delta}))` — additive per-frame offsets. `W.cam.add(a, b, t => ({ ty: 0.2 * Math.sin((t - a) * 4) }))`
  - `punch(t, amt=0.04, dec=0.12)` zoom kick; `shake(t, amp=10 px, dec=0.1, roll=0.01)`.
  - `frame(isl, {u, v, h, dyaw, pitch, d, f, roll})` → state; `at(t)` → state at t (valid at build time for keys registered so far);
    `CAM0`. Automatic: hand-held drift (loops with D) and whip blur when the view moves fast.
- **Sky**: `W.sky.cycle(a, b, n)` n full day → night → day cycles (stars, moon, lamps glow, everything grades toward indigo);
  `W.sky.night(t)` 0..1, `W.sky.phase(t)`. `W.sky.cycle(tTL0, tTL1, 3)` + `S.sfx('daynight', …)` per half cycle.
- **Post**: `W.focus(a, b, t => y | {y, half})` tilt-shift focus row override; `W.flash(t, amt=0.6, dec=0.08, 'r,g,b')`;
  `W.grade(a, b, t => sat)` desaturates the whole picture (captions stay in colour; lowest active sat wins; new in v1).

## 11. Regression proof (2026-12-18)

`promos/kit-regress-e` = `engine/e/*` + `film/config.js` (islands, hero look, console, CAM0, glyphs, the 8 caption lines, sources
and music defaults copied from vox-obey) + **unchanged** copies of `promos/vox-obey/film/s1234.js` and `s5678.js` + vox-obey's voice files.
Measured: 24 frames (0.0 … 45.15 s, every line and hand-off) of vox-obey vs kit-regress-e: mean absolute pixel difference **0.000 / 255**
on every frame (max pixel difference 0); `events.json` (224 SFX) and `music.json` (24 cues) byte-identical. `score.py` reproduces both
scores sample-exactly: `score(m, ev, {"preset": "tension"})` on vox-obey's music.json and `{"preset": "bright"}` on vox-loss's: max
abs difference 0.0 vs each film's own `sound.music()`.

## 12. Beats: `W.beats.*` (beats.js)

Recipes that combine the W API the way the films did by hand, with the sound and camera accents built in. They return hit times.
Copy-paste versions with the keyword plumbing are in `templates/E/film/s1.js … s8.js` (R1–R14).

| call | does | example |
|---|---|---|
| `arrive(n, o)` | whip to `W.LINE_ISL[n-1]` at A (+ whoosh), orbit to Z, phrase accents (= the idle camera, but the line counts as claimed); `accents: false` to skip them | `W.beats.arrive(4)` |
| `accents(n, o)` → times | a soft `bub` on every narration phrase of line n (+ `glance` ticks inside phrases > 1.8 s) and a tiny punch; main.js adds them to idle lines too (`FILM.idle.accents: false` turns that off) | `W.beats.accents(6, { gain: 0.25 })` |
| `whip(t, isl, o)` → t + dur | camera whip to `W.cam.frame(isl, {dyaw: 16, pitch: 27, d: r·2.15·zoom, h, u, v})` + whoosh; `until` adds an orbit (`rate` 6) | `W.beats.whip(A, 'market', { dyaw: 18, pitch: 31, until: Z - 0.05 })` |
| `hit(t, k)` | punch + shake (k ≥ 1.5) + flash (k ≥ 2.5) | `W.beats.hit(tSlam, 2)` |
| `crowd(o)` → `[{peg, base, tPop, k, u, v, row, col}]` | pegs pop in one per `step` with 'bub' up a pentatonic; grid (`n cols du dv u0 v0 stagger`) or `cells: [[u, v]…]`; `order` rows/centre/shuffle; `mood(st, m, t)`; `out` | `W.beats.crowd({ isl: 'market', t0, n: 15, cols: 5, order: 'centre', out: Z + 0.1 })` |
| `tower(o)` → `{times, count(t), top(t)}` | coin stack, one coin per step with rising `price_tick`, number label on top, `coin_catch` + sparkle at the end | `W.beats.tower({ isl: 'stage', u: -2, t0, n: 10, label: c => c * 10 + '%' })` |
| `letters(o)` → times | `W.blocks` one per `step` (default B/8 = 1/8 beat as vox-obey; B/4 = 16ths as vox-loss) + `block` rising + punch | `W.beats.letters({ text: 'ストップ', at: W.loc(isl, 0, -0.8, 0), t0, isl: 'scale' })` |
| `word3d(o)` → a | `W.text3d` + stamp + impact + confetti + hit | `W.beats.word3d({ text: '2倍', at, a: tBig, b: Z + 0.4, isl: 'scale' })` |
| `scale(o)` → `{tilt(t), geom(t)}` | balance scale slamming between `keys: [[t, tilt]…]` (scale_slam / scale_tick + hits), `pans(g, i, pt, t)` | `W.beats.scale({ at, s: 1.2, a: A, b: Z + 0.6, keys: [[t1, 0.12], [t2, 0.45]] })` |
| `say(text, o)` → a | `W.tag` + its sound (stamp: stamp + hit; pill: tuned_pop; bubble: bub) | `W.beats.say('自分の物', { a, b, at, style: 'stamp', col: '#FF4F5E' })` |
| `bubble(o)` → a | canvas reaction bubble (`kind` ! ！ ? ？ … x or text) over a point / `t => pt`, with sound | `W.beats.bubble({ a, b, kind: '？', at: t => [...] })` |
| `hero(a, b, o)` | hero pose `cheer shrug point think hold wave`, `hold(g, handPt, t, k)` item, `hops`, `eyes mouth look`, `face` ('camera' / 'target' / rad), `spin: [t, turns]`, `glow`; blends in/out (`ease` 0.18 s) | `W.beats.hero(a, b, { pose: 'cheer', hops: [t1], eyes: 'happy' })` |
| `freeze(a, b, o)` | `W.grade` to `sat` (0.15) + flash + freeze_hit + snap zoom; music `stop` at a, optional `resume` cue at b. End your orbit at a. | `W.beats.freeze(tF, tF + 1.5, { resume: 'break' })` |
| `ghost(peg, st, o)` | see-through tinted peg (`alpha` 0.55, `tint`), fades in/out, 'ghost' sound | `W.beats.ghost(W.peg(), t => ({…}), { a, b, isl })` |
| `home(o)` → t | the loop: key `W.cam.CAM0` at `D - dur` (1.25) ending exactly at D + a soft swish | `W.beats.home()` |

## 13. Extending (film/props.js)

Never edit the engine for one film. Two hooks (register at load time, before main.js runs):

```js
WORLD.extend((W, S, FILM, ISO) => {            // runs at the end of WORLD.create, before the scenes
  W.draw.cone = (g, base, o = {}) => { W.draw.cyl(g, base, { r: 0.4 * (o.s || 1), h: 0.9 * (o.s || 1), n: 10, col: W.hex('#FF9F45') }); };
});
WORLD.setPiece('cones', (isl, o, ctx) => {     // island furniture: FILM.islands[k].sets: [{ kind: 'cones', n: 6 }]
  for (let k = 0; k < (o.n || 6); k++) { const a = k / (o.n || 6) * Math.PI * 2, p = [isl.x + Math.cos(a) * (isl.r - 1.2), isl.y, isl.z + Math.sin(a) * (isl.r - 1.2)];
    isl.decor.push({ p: [p[0], p[1] + 0.4, p[2]], draw: g => ctx.W.draw.cone(g, p), ground: g => ctx.shadow(g, p[0], p[1], p[2], 0.4, 0.2) }); }
});
```

`ctx = {W, S, P, shadow, Y}`; set pieces run while the islands are built, so `W.draw.*` may be used only inside `draw`. If a prop proves
useful in two films, move it into the engine (new version header, re-run §11).

## 14. Sound: `score.py`

The film's `sound.py` (template) loads `engine/e/score.py` and sets a PLAN:

```python
PLAN = {"preset": "bright", "transpose": 0, "answer_line": 7}
def music(m, events): return E.score(m, events, PLAN)
SFX = dict(E.SFX); GAIN = dict(E.GAIN); MIX = dict(E.MIX)
```

- **Presets**: `bright` (vox-loss: G major future-bass; pre-answer loop IV-V-iii-vi Cmaj9 D6/9 Bm7 Em9 never touching the tonic; sections
  from lines: intro L1 → groove L2 → groove2 L3 → build L4 → full L5) and `tension` (vox-obey: E minor Em9 Cmaj7 Am9 B7sus with a
  ticking-clock rim; intro → groove L2 → groove2 L3, later sections from cues; warm section; tail swell). Both land THE big drop on
  Gmaj9 (the first tonic of the film) and loop the outro into the intro.
- **PLAN keys**: `preset`, `transpose` (semitones, whole score; SFX keep their pitch), `answer_line` (7), `line_sections`
  (`[["L4", "build"], …]`), `tail_swell`, `cut` / `vel` (per-section pad cutoff / velocity overrides).
- **Cues** (main.js emits `L1..LN`, `end`, and `FILM.music`; scenes call `S.cue(name, t, data)` on the grid):
  `build` (filter opens, riser, snare roll in the last bar), `stop` (tape-stop to silence until the next section cue), `break` (tense
  half-time), `resume` (warm groove), `riser` (to the next section cue), `drop` (impact + full energy; at/after `answer_line` start -
  0.6 s = THE big drop), `outro` (loops into the intro), `tease` (question sting), `hit {vel}` (chord stab), `answer` (info).
  A scene's own cue of the same name within ±`unless` (0.75 s) of a `FILM.music` default replaces it.
- **Typical arc** (both films): whisper intro (L1) → groove (L2) → groove2 (L3) → build (L4) → full / stop+break (L5–L6, the twist)
  → riser → stop (L7 start: つまり答えは in silence) → big drop on the answer word → outro (L8) → loop.
- **Mix** (audio.py): music ducked −10 dB under the voice (−6 dB more under the whisper), SFX bus compressed, loudnorm −14 LUFS,
  true peak ≤ −1 dBTP after AAC. `MIX = {"music": .55, "sfx": .58, "duck_db": -10}`.
- **SFX**: `S.sfx(name, t, {gain, pan, pitch, dur, …})`. The 56 E recipes (table below, `E.SFX_DOC`) + the 39 built into audio.py
  (`E.BUILTIN_SFX`: recipes in `promos/studio/SPEC-vox-jam.md` §11). Most used: `whoosh {dur, pitch, sub}` on every whip, `bub {note}`
  per pop, `block {pitch}` per letter, `stamp` / `impact_small` / `impact_boom` on slams, `sparkle`, `glow`, `question_ping`,
  `confetti_pop`, `swish`. A film-only SFX: a function `ev -> array` (48 kHz, mono or stereo) added to `SFX` with a `GAIN` in sound.py.

| name | sounds like | use for | params | gain | origin |
|---|---|---|---|---|---|
| `bub` | soft bubbly pop with a pitch blip | each peg / item popping in (crowds: one per 16th, walk a pentatonic) | note: 'G5' (any note name) | 0.24 | lab-iso, vox-obey L3 crowd |
| `app_ping` | two-note phone notification (E6 -> B6) with echo | a screen / app / notification appears | – | 0.24 | lab-iso |
| `spin_up` | ratchet clicks accelerating + small whoosh | something starts spinning / a dial winds up | – | 0.30 | lab-iso |
| `sel` | wooden knock + short sine blip | selecting / ticking items one by one (raise pitch per item) | pitch: semitones | 0.32 | lab-iso |
| `freeze_hit` | double click + glassy E6 bell + low thump (1.6 s) | time freezes / everything greys out (pair with a music stop) | – | 0.62 | lab-iso |
| `af_lock` | two quick 2.35 kHz beeps | camera autofocus lock, a target locks on | – | 0.16 | lab-iso |
| `glance` | tiny upward sine chirp | a peg glances / turns its head | pitch: semitones | 0.14 | lab-iso |
| `bloom` | thump + G major shimmer chord + air | a big reveal blooms (answer object appears) | – | 0.32 | lab-iso, vox-obey L7 halos |
| `block` | wooden knock with a pitched body | each 3D letter block / brick lands (one per letter, pitch up the scale) | pitch: 0..12 (+6 Hz per step) | 0.27 | lab-iso, vox-loss/vox-obey letter rows |
| `trapdoor` | two wooden clacks + a rising saw | a hatch / floor opens, something drops through | – | 0.40 | lab-iso |
| `boing` | cartoon spring boing | a hop, a bounce, a comic surprise | – | 0.38 | lab-iso |
| `coin_drop` | cartoon falling whistle f0 -> f1 | anything falling (chain two across the loop seam) | dur (s), f0 (Hz, 2400), f1 (Hz, 1200) | 0.20 | vox-loss L1 |
| `coin_catch` | bright double ting + clunk, echo | a coin / item caught or landing in a hand | – | 0.36 | vox-loss L1, L8 |
| `sparkle` | 10 tiny high bells cascading (stereo) | shine, magic, value appears; under bursts of kind 'sparkle' | – | 0.26 | vox-loss, vox-obey L8 |
| `glint` | single very high ting + air | a glint on metal / an eye-catch | – | 0.22 | vox-loss |
| `coin_poof` | reverse ting into a puff + blip (pre-roll 0.12 s) | something vanishes in a poof | – | 0.30 | vox-loss |
| `coin_slip` | quick metallic slide up + ting | something slips out of a hand | – | 0.26 | vox-loss L1 |
| `coin_bounce` | ting + tap, pitchable | each bounce of a falling object (lower pitch per bounce) | pitch: semitones | 0.32 | vox-loss L1 |
| `coin_roll` | fast rattling ticks over dur | a coin / wheel rolling away | dur (s) | 0.22 | vox-loss L1 |
| `coin_fall_far` | long falling whistle + far-away ting | something falls off the island into the sky | dur (s) | 0.30 | vox-loss L1 |
| `ghost` | wobbly B4+F#5 hum + breath + reverse whoosh (stereo) | a ghost / memory / see-through copy appears | – | 0.34 | vox-loss L1, L8 |
| `daynight` | bell + tiny whoosh (low for night, high for day) | each half of a day/night cycle (W.sky.cycle) | night: 0|1, pitch: 0..2 | 0.22 | vox-loss, vox-obey L4 |
| `dizzy` | alternating high chirps + wobble (stereo) | a peg spins / is dizzy / confused | dur (s) | 0.24 | vox-loss |
| `drone` | buzzy propeller hum panning L->R | a toy drone / flying prop crosses the frame | dur (s) | 0.18 | vox-loss L2 |
| `mug_place` | ceramic clunk + bell tone | an object is set down on a desk (walk the note per object) | note: 'D6' | 0.30 | vox-loss L2 |
| `glow` | rising G major bell arpeggio + air | an object starts glowing / becomes precious | – | 0.30 | vox-loss L3 |
| `lift` | short whoosh + ting | an object is lifted / picked up | – | 0.24 | vox-loss |
| `price_tick` | click + sine tick | a counter / price / number ticks up (raise pitch per step) | pitch: semitones | 0.22 | vox-loss L3, counters |
| `stamp` | paper-thwack impact (pre-roll) | a stamp / tag slams onto something; big caption words | – | 0.45 | vox-loss L3, vox-obey L3/L5 |
| `scale_slam` | heavy impact + chiming coins + wood | a balance scale slams to one side | – | 0.60 | vox-loss L5 |
| `scale_tick` | wooden creak + click | a balance scale wobbles / small tilt steps | pitch: semitones | 0.22 | vox-loss L5 |
| `card_rain` | many paper flicks over dur (stereo) | a rain of cards / papers / studies falls | dur (s) | 0.26 | vox-loss L5 |
| `inflate` | rising saw squeeze over dur | something inflates / grows / a giant swells | dur (s) | 0.26 | vox-loss L5, vox-obey L5 |
| `tug` | rope-stretch creak over dur | a tug of war, pulling, resistance | dur (s) | 0.26 | vox-loss L6 |
| `bag_thud` | soft heavy sack thud + coins | a money bag / sack lands | – | 0.40 | vox-loss L6 |
| `house_thud` | wooden house drop | a house / building lands | – | 0.40 | vox-loss L6 |
| `heart_pop` | bubbly pop + bell | a heart pops above a peg | – | 0.34 | vox-loss |
| `lamp_tick` | music-box tick up a G pentatonic | a lamp / button / step lights (k rises with the count) | k: 0..1 | 0.14 | vox-obey L1 |
| `lamp_run` | ticks that accelerate and climb over dur | many lamps racing on, a road lighting up | dur (s) | 0.20 | vox-obey L1, L3, L7 |
| `button_press` | click + thunk + beep that rises with k | pressing a button / key (k = strength) | k: 0..1 | 0.30 | vox-obey L2, L8 |
| `zap_small` | cartoon bzzt with crackle | a small electric zap (not painful-looking) | k: 0..1 (brighter) | 0.26 | vox-obey L2 |
| `zap_big` | long bzzzt + spring boing + crackle tail | the big cartoon shock | k: 0..1 | 0.40 | vox-obey L2 |
| `buzzer_wrong` | quiz-show bu-buu | a wrong answer, an X mark | – | 0.34 | vox-obey L2 |
| `scream_wave` | slide whistle up/down with vibrato (not a voice) | a cartoon scream / shout / alarm | – | 0.36 | vox-obey L4 |
| `mask_pop` | cork pop + ta-da glock | a reveal: mask off, disguise dropped | – | 0.25 | vox-obey L3 |
| `calendar_flip` | riffle of paper flips over dur | calendar pages / time passing | dur (s) | 0.26 | vox-obey L4 |
| `megaphone` | switch click + feedback squeal + horn blare | an order is shouted through a megaphone | – | 0.42 | vox-obey L5 |
| `all_stop` | power-down sweep + relay clicks + clunk | everything stops at once (pair with a music stop) | – | 0.44 | vox-obey L5 |
| `flag_rise` | G major glissando + cloth flutter | a flag / banner is hoisted | – | 0.30 | vox-obey L6 |
| `gear_turn` | ratchet ticks + low hum over dur | gears / machinery turning | dur (s) | 0.24 | vox-obey L6 |
| `wall_rise` | stone slide up + thud at +0.25 s | a wall / block rises out of the floor | – | 0.40 | vox-obey L2 |
| `spot_on` | theatre spotlight clunk + hum | a spotlight switches on | – | 0.38 | vox-obey L3 |
| `deny` | two-note 'nope' (E5 -> C5) | refusal, a red X, someone pulls back | – | 0.26 | vox-obey L3, L7 |
| `pull_back` | backwards swish + 'nope' | a hand / peg pulls back from a button | – | 0.26 | vox-obey L4, L5, L8 |
| `timelapse` | rising filtered rush + accelerating clock ticks | a time-lapse / years pass | dur (s) | 0.28 | vox-obey L4 |
| `restyle` | poof + G major bell arpeggio | an object transforms into a new version | – | 0.30 | vox-obey L4 |

Built into audio.py (also usable): `tuned_pop` `glass_plink` `whoosh` `swish` `swirl_bed` `tick` `card_flip_tick` `lock_click` `impact_boom` `impact_small` `glass_ding` `marimba_hit` `glock_gliss` `heartbeat` `room_tone` `freeze_shutter` `crack` `shatter` `coin_spin` `step` `ping_stop` `zip_line` `rubber_twang` `ratchet` `needle_lock` `axis_zing` `flip_tag` `snap_pluck` `plinko_ping` `reticle` `reticle_miss` `dial_bells` `heart_fill` `question_ping` `confetti_pop` `shimmer` `scribble` `thud` `swell`.

## 15. ISO (low level, `W.ISO`)

`clamp lerp seg E D2R C (camera: pos, f, cx, cy …) L (light dir) G ({night}) setCam P CS (camera space) SP projPoly circlePts dirToScreen
facing lambert rgb hex shadeOf sub cross norm faceNormal centroid clipY pathPts poly(g, pts, fill, seam) groundCircle(g, x, y, z, r, n)
capsulePath toonCapsule(g, a, b, r, col, sat) toonSphere(g, c, r, col, sat, spec) boxFaces prismFaces faceTransform heartPath`.
Use them for custom props (see `W.draw.*` sources in world.js): project with `P`, cull with `facing(n, c)`, sort far → near by
`CS(...c)[2]`, fill with `poly(g, pts, rgb(col, shadeOf(n), sat))`.

## 16. Status (2026-12-18)

- Implemented: engine v1 (iso3d, world with FILM config + set pieces + extend hooks + `W.grade` + automatic caption pages + `W.win` /
  `W.kwOr`, beats.js, main.js, score.py with presets + SFX_DOC), template `promos/studio/templates/E`, demo `promos/kit-demo-e`,
  regression `promos/kit-regress-e`.
- Checked: §11 (pixels, events, cues, both scores); every `W.beats` recipe (R1–R14 exactly as written in the template) rendered in a
  scratch film with vox-loss's voice (stills looked at, no page errors); the verbatim template (`make.py new` + `borrow-voice`) renders
  with no page errors and `make.py check` story/text/sync show no FAIL; the demo `promos/kit-demo-e` rendered and passed `make.py qa`
  (numbers in its DESIGN.md). Placeholder lines (template defaults) get WARN `sfx_sparse` from check.py on purpose: write the scenes.
- check.py hooks in the engine: caption pages carry `data-cap="<line, 0-based>"`; `W.beats.freeze` emits `S.cue('freeze_ok', a, {dur})`
  (intended stillness); `W.beats.accents` keeps placeholder speech from being silent (no 'sfx_gap' FAIL).
- Not done: listening (Claude cannot hear); C and D engines are separate (engine/c, engine/d).
