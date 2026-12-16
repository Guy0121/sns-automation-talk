# 選択肢が多いと、なぜ選べないのか — FINAL BUILD SPEC 「ORBIT CASE」

Backbone: **curiosity-engine**.
- Structure: a case file. A question HUD and a 7-segment 答えまで ring are visible from frame 0, and each line ends on an open-loop tease bubble.
- Character: きみ. Spiral eyes mean overwhelmed, dot eyes mean relief.
- Motion: everything orbits. Choices always swirl; order is the same items locked to an axis.
- Turn: the evidence becomes 1 of 50 tiles, falls through a peg board and lands near 0.
- Ending: the answer becomes a tool, and the last frame is a seamless loop into frame 0.

Grafted in:
- **From data-theatre:** 100-dot proportion grids (3 vs 30 gold), which replace curiosity's 2-vs-12 bags because those would visually contradict 10分の1. Also the squashLand ease, the red-hue lint, the coin-spin 0, phrase boundaries from detected silences, and the bar-phase reset at anchors.
- **From kinetic-world:**
  - visuals: orbit depth math and ghost trails; the time-stop at それ with a granular music hold and a shutter ring; the slot-reel phone; the reticle that misses twice; the sun/moon day dial; the rotating hexagon tangle whose 15 zips rise in pitch; the needle that stops dead and grows into a ruler; the criterion flip 顔→優しさ that re-sorts the swarm and crowns a DIFFERENT winner; the jam and dating dots landing at the extreme left of the 50.
  - audio: a voice-anchored tempo map, gap swells, a look-ahead multiband duck, whisper treatment, and wrap-around reverb tails at the loop.
  - render: sub-frame motion blur, the grain anti-banding layer, and the encode settings.

Removed, because the stack or the owner's taste rules them out:
- the world-map flight, nested dot rooms and van Wijk arcs (cost and confusion);
- the RGB/slice glitch (reads cheap);
- 240 fps + tmix segment renders and Physics2D (replaced by analytic arcs and sub-frame averaging);
- CSS blur on the whole camera;
- pink hearts, the slide whistle and boing (childish);
- red needle or ruler (owner rule: red ONLY on the answer word);
- the marquee header (TV look); comment chips and the 3%/30% labels (clutter, extra numbers);
- per-character karaoke fill (drift risk);
- WebGL of any kind.

---

## 1. Story arc (what the viewer feels and what stays open)

| Line | Voice | Visual metaphor | HUD question | Open loop at line end |
|---|---|---|---|---|
| 1 | whisper hook | a vortex of 24 profile cards around the phone; きみ's eyes spiral; FREEZE | なぜ選べない？ | bubble 「じゃあ、なにのせい？」 |
| 2 | jam setup | 3/4-view lazy-susan: 24 small jars (left, lilac) vs 6 big jars (right, mint) | なぜ選べない？ | bubble 「どっちが売れた？」 with hopping jar icons |
| 3 | jam result | passers stop (6 vs 4), then two 100-dot grids: 3 gold vs 30 gold; 10分の1 STAMP | 犯人は［多すぎ］？ ✓ | bubble 「恋でも同じ？」 |
| 4 | dating | twins orbited by 24 vs 6 cards; reticle misses twice on the left; a day dial spins a week; hearts 38% vs 80% | ［多すぎ］ ✓✓ | the suspect pill flies to centre stage as a verdict (✓✓), riser |
| 5 | TWIST | FREEZE and crack; zoom-out: the scene is tile 1 of 50; the sunflower spins into a funnel and the peg board drops dots onto a number line; the average needle swings to 0; ほぼ0 | じゃあ、なぜ？ | the 7 left-tail dots glow; bubble 「左はしは なぜ？」 |
| 6 | conditions | a rotating hexagon whose comparison lines knot (比べにくい); きみ's chest compass spins (好みがはっきりしない) | じゃあ、なぜ？ ＋ 2 clue icons | blackout pre-drop: only the spinning compass is lit |
| 7 | ANSWER | 答え chip; 「数が多いから」 struck through; DROP: 「何で選ぶか」 in red (the only red in the film) | 答え！ (? morphs to !) | the needle keeps spinning: "so how do I stop it?" |
| 8 | payoff | the needle STOPS and grows into a ruler; the cards snap into a ranking pyramid under 顔, then reshuffle under 優しさ and a different person wins; きみ relieved | fades out | loop: back to frame 0 |

---

## 2. Format, pipeline contract, determinism

**Output**
- 1080x1920, 60 fps, about 46-50 s.
- Encode: H.264 High, CRF 14, preset slow, tune animation, yuv420p, BT.709 tagged (`-colorspace bt709 -color_primaries bt709 -color_trc bt709`).
- Audio: AAC 320 kbps, 48 kHz stereo.

**Inputs the page reads** (in order: narration, then solver, then page, then audio)
1. `narration.json`: the line start and end of each of the 8 lines in the final WAV.
2. `anchors.json`: keyword onset times. For each line:
   - split the line into phrases at silences longer than 90 ms below -40 dBFS;
   - place keywords inside each phrase by mora proportion (each 、 adds 0.18 s of weight);
   - snap each keyword to the nearest spectral-flux onset within ±120 ms;
   - a manual override table is checked by ear once per line.
   Anchors used:
   - L1: いい人, 多すぎて, だれも, 選べない, それ, あなたの
   - L2: 試食, 24, 6, 比べた
   - L3: 足を止めた, 多かった, でも, 買った, 割合, 十分の一
   - L4: 恋人, 24人, 6人, 後の満足, 低かった
   - L5: ところが, 似た実験, 平均, 多すぎる, ほぼゼロ
   - L6: 選べなく, 比べにくい, 自分の好み, はっきり
   - L7: つまり, 答え, 数が, ではなく, 何で選ぶか, 決まって, 選べない
   - L8: だから, 一つだけ, 顔か, 優しさか, それだけで, 選びやすく
3. `beats.json`: the tempo map (section 10.1). The page and the synth share it.

**Outputs the page exports**
- `window.__events`: a list of `{t, type, pan, gain, pitch, dur, params}`, written by the `hit()` helper at each visual impact frame.
- `window.__automation`: per-frame (60 Hz) arrays: `orbitSpeed` (rev/s of the active vortex), `orbitPhase`, `compassRate` (needle rev/s), `orbitSpeedL` and `orbitSpeedR` (for line 4).
- `window.__blurWindows`: `[t0, t1]` spans where any layer moves faster than 1400 screen px/s.

**Rendering**
- One `gsap.timeline({paused:true})`; `window.seek(t)` calls `tl.seek(t, false)`; `gsap.ticker.lagSmoothing(0)`.
- Inside `__blurWindows`, the renderer seeks t + {-3, -1, +1, +3}/480 s and averages the four captures in numpy (a 180° shutter). Everywhere else it takes one capture.

**Determinism rules (hard)**
- No Math.random: use mulberry32 with fixed seeds, precomputed into arrays at build time.
- No CSS transitions or animations, no requestAnimationFrame logic, no `repeat:-1` (every loop has a finite repeat count computed from its scene length), no timeScale tweens.
- No real-time physics: every fall is an analytic arc; springs are closed-form `elastic` eases or precomputed arrays.
- No two tweens touch the same property of the same object in overlapping time ranges. Staggers and durations are fitted to the window available.
- Orbit angles are integrated from linear phase tweens plus separate speed segments, so the phase is an analytic function of t.

**Loop exactness**
- The state at t = T (one frame after the last frame) must equal the state at t = 0.
- Every idle oscillator (float, bob, breathing, grid rotation, camera drift) has its period rounded so that T/period is an integer.
- The vortex phase satisfies φ(T) = φ(0) + m, where m is an integer number of whole revolutions.
- The grain layer is excluded from the equality check.

**Build stack**
- The world is SVG: symbols plus `<use>` for cards, jars, tiles and dots.
- All type is HTML in two layers:
  - `#type-world` gets the same transform matrix as `#cam`;
  - `#type-screen` is fixed (captions, HUD text, bubbles, source tags).
- No AI images. Everything is drawn in SVG.

---

## 3. Palette (lint-enforced)

| Token | Hex | Use |
|---|---|---|
| Night Ink | #0D1330 | base background, outline and stroke of all type, card silhouettes, text on cream and yellow |
| Deep Indigo | #1B2456 | radial background glow centre, phone screen, tile backs |
| Abyss | #070A1C | vignette, extrusions, shadows (rgba(7,10,28,.45-.6)), blackout overlay (85%) |
| Orbit Line | #34407A | polar grid (25%), pegs, empty ring segments, orbit guide ellipses, number-line ticks |
| Mist | #8F98C9 | passers-by, struck or inactive states, source tags, 「足を止めた人」 labels |
| Paper Cream | #F6F0E4 | all main components, main type, captions, strike lines, burst rays |
| Card Shade | #D9D0BF | placeholder bars on cards, under-shading, turntable rim band |
| Signal Yellow | #FFD23F | THE single highlight: HUD fill, ? and ! glyphs, tease bubbles, buyer bags, 10分の1 / 0 digits, crown, marker underlines, glints on key items |
| Yellow Deep | #5C4300 | extrusion under yellow type |
| Lilac (MANY / 24) | #9B8CFF | everything on the 24 side: the 24 digits, left half of the turntable, twin A's scarf, the left heart, the suspect pill, 多いと悪い |
| Mint (FEW / 6) | #3DDBB5 | everything on the 6 side: the 6 digits, right half, twin B's scarf, the right heart, 多いと良い, 優しさ meters |
| Card tints | #C9C1FF #A9EBD9 #FFE7A0 #C4C9E6 | photo-block backgrounds on profile cards |
| Jam fills | #B07CFF #FFA94D #FFC04D #5FD39A #3BB8C9 #E58BFF | jars (OKLCH L .70 C .15, red band skipped) |
| Answer Red | #FF2D3D | ONLY 「何で選ぶか」 (the L7 slam and its caption words) |
| Answer Red Deep | #7A0E1E | extrusion under the red word only |

**Red lint**
- At build time, walk every computed `fill`, `stroke`, `color` and `background-color`.
- FAIL if hue is in [340°, 20°], S > 50% and 25% < L < 80%, unless the element carries `data-answer`.
- Jam, hearts, stamps, confetti and the needle are never red. The red word turns cream once it becomes the L8 label.

**Left/right rule.** Left always means MANY (24, lilac) and right always means FEW (6, mint), in every scene: turntable halves, twins, number-line ends. They are never swapped, even mid-spin, because the turntable always comes to rest with 24 on the left.

---

## 4. Typography

**Families** (Google Fonts css2, `display=block`, one `&text=` subset per family built from every string in the script):
- **Dela Gothic One 400.** Numbers (24, 6, the digits of 10分の1, 0) and the answer 何で選�か. Run a per-glyph coverage check: measure each character on a canvas against the fallback, and wrap any missing glyph in a span set to Zen Kaku Gothic New 900.
- **Zen Kaku Gothic New 700 / 900.** Captions (700); headlines and big words (900).
- **M PLUS Rounded 1c 700 / 800.** The HUD, pills, tags, tease bubbles and labels (800); source tags (700).
- **Shippori Mincho B1 500.** The whispered caption page of line 1 only.

**Loading**
1. `await Promise.all(document.fonts.load('<weight> 100px "<family>"', subsetText) …)`.
2. `await document.fonts.ready`, then assert `document.fonts.check` for every face.
3. Only after that, split the characters and build the timeline. No frame is captured before this.

**Global settings**
- `font-feature-settings: "palt" 1` on everything except the whisper (which uses `"palt" 0` with letter-spacing 0.08em).
- `word-break: keep-all; line-break: strict`. Line breaks are set by hand at phrase (bunsetsu) boundaries, so a particle or 。 is never alone on a row and 選べ|ない is never split.
- No faux bold: every weight is a real file.

**Sizes** (px at 1080x1920)

| Element | Font | Size |
|---|---|---|
| Odometers 24 / 6 | Dela | 240 |
| 10分の1 stamp | digits Dela 200 (Signal Yellow); 分の Zen Kaku 900 72 (Cream) | — |
| ほぼ0 | 0 in Dela 300 (yellow); ほぼ in Zen Kaku 900 100 (cream) | — |
| 何で選ぶか | Dela | 150 (5 chars, about 750 px wide) |
| あなたの／せいじゃない | Zen Kaku 900 | 92 |
| 数が多いから | Zen Kaku 900 | 96 |
| が決まっていない | Zen Kaku 900 | 72 |
| 多い | Zen Kaku 900 | 110 |
| Tags (比べにくい, 好みが／はっきりしない, 顔, 優しさ) | M PLUS 800 | 48-64 |
| Pills and labels | M PLUS 800 | 34-44 |
| HUD question | M PLUS 800 | 44 |
| Tease bubble | M PLUS 800 | 40 |
| Source tag | M PLUS 700 | 24 |
| Captions | Zen Kaku 700 | 54 (whisper: Shippori 52) |

**Display-type treatment ("sticker slab")**
- Each character is a span with `data-ch` and a `::before` stroke copy behind the fill layer.
- The stroke copy has `-webkit-text-stroke` at twice the outline width in Night Ink, so the visible outline sits outside the glyph: 6 px for type of 90 px and up, 4 px for 40-89 px.
- The stroke layer carries a hard extrusion `text-shadow: 0 1px 0 #070A1C, 0 2px 0 #070A1C … 0 8px 0 #070A1C, 0 16px 22px rgba(7,10,28,.5)`.
- letter-spacing -0.01em, line-height 1.08.
- Yellow words: fill #FFD23F, extrusion #5C4300.
- The answer: fill #FF2D3D, 7 px Night Ink outline, a 10-step extrusion in #7A0E1E, then the soft shadow.

**Character animations** (all per-character)
- **pop-flip** (default in): from {yPercent 80, rotationX -80, opacity 0, transformOrigin '50% 100%'}, 0.42 s, back.out(2.2), stagger 0.028.
- **slam** (numbers and the answer): from {scale 2.4, opacity 0}, 0.28 s, CustomEase `slam` = `M0,0 C0.08,0.72 0.16,1.12 0.3,1.06 0.46,0.99 0.62,1 1,1`, stagger 0.05. The landing is quantized to a 16th. On land, a 1-frame cream flash ring: a circle stroke 6 px, r 80→420, opacity 1→0, 0.35 s, power2.out.
- **breathe** (whisper captions only): opacity 0→.88, filter blur(10px)→0, letter-spacing .30em→.08em, 0.7 s, sine.out, stagger 0.045.
- **scatter** (out): to {y -40, rotation seeded ±18°, opacity 0}, 0.25 s, power2.in, stagger 0.012 from the end. Exits are always faster than entrances.
- **flip** (HUD text swaps): the old text rotationX 0→90 (power2.in 0.14 s), then the new text 90→0 (power3.out 0.2 s).
- **marker underline**: a 14 px rough-edged SVG path in Signal Yellow at 85%, DrawSVG 0→100% in 0.3 s power3.out, placed behind the word at baseline +6 px.
- **Emphasis pulse**: emphasised words scale 1→1.04→1 on each downbeat while on screen (0.18 s, sine.inOut).

---

## 5. Captions (designed, sound-off-complete)

**Block**
- Zen Kaku Gothic New 700, 54 px, line-height 1.36, letter-spacing 0.02em, `palt`.
- At most 2 rows of 15 full-width characters, centred at x = 510, max width 860 (x 80-940), top at y 1336. The block ends by y 1490.
- Paper Cream fill. The outline uses the same two-layer method: a 10 px stroke copy (5 px visible) in Night Ink plus `0 4px 0 #070A1C, 0 0 22px rgba(7,10,28,.85)`.
- **No box** (the owner rejected the telop look).

**Pages**
- Split at 、 and 。. Each page must be on screen at least 0.9 s; shorter chunks merge with a neighbour.
- Page in: each character y 20→0, opacity 0→1, 0.26 s, power3.out, stagger 0.014. It starts 60 ms before the page's first anchor.
- Page out: the whole page goes y -12 and opacity 0, 0.15 s, power2.in, overlapping the next page by 60 ms.

**Colour keys**
- 24 in Lilac, 6 in Mint.
- 多すぎて, 10分の1, ほぼゼロ, 比べにくい, 好み and 一つだけ in Signal Yellow.
- 何で選ぶか in Answer Red.
- At most 2 coloured words per page. Each coloured word pops (scale 1→1.1→1, back.out(3), 0.3 s) at its anchor.
- Numbers are written as Arabic numerals to match the on-screen digits.

**Exact pages** (`／` = row break)
- L1:
  - P1 (whisper style): 「アプリにいい人が多すぎて、／だれも選べない。」
  - P2: no caption. The stage headline 「それ、」 plus 「あなたの／せいじゃない。」 IS the caption for this part.
- L2: 「試食のジャムを、／24種類にした日と、」 「6種類にした日を／比べた実験があります。」
- L3: 「足を止めた人は、／24種類の日が多かった。」 「でも、そこから／買った人の割合は、」 「10分の1でした。」
- L4: 「恋人選びでも、／24人から選んだ人は、」 「6人から選んだ人より、／後の満足が低かった。」
- L5: 「ところが、似た実験を／たくさん集めて平均すると、」 「多すぎる悪さは、／ほぼゼロでした。」
- L6: 「選べなくなるのは、／比べにくい時や、」 「自分の好みが／はっきりしない時です。」
- L7: 「つまり答えは、／数が多いからではなく、」 「何で選ぶかが／決まっていないから、」 「選べないのです。」
- L8: 「だから選ぶ前に、／一つだけ決める。」 「顔か、優しさか。」 「それだけで、／選びやすくなります。」

**Whisper style** (L1 P1)
- Shippori Mincho B1 500, 52 px, Cream at 88%, using the **breathe** animation.
- During P1 the caption has a 1 px cream underline that draws left to right (DrawSVG), keeping pace with the whisper.

No caption in the final 0.8 s before T (keeps the loop seam clean).

---

## 6. Layout and safe zones

- **HUD:** x 60-640, y 200-320 (top-left).
- **Source tag:** right-aligned at x 1010, baseline y 236, at most 2 rows.
- **Stage:** y 340-1300. Nothing important at x > 930 below y 1000 (the Shorts right rail).
- **Tease bubble:** right edge x 930, centre y 1262.
- **Caption band:** y 1336-1490, x 80-940.
- **Nothing below y 1500.**
- **Text budget:** at most 2 display-text elements, plus the caption, plus the HUD, at any instant.

**Camera rig**
- `#cam` and `#type-world` get `translate(540px,860px) rotate(rot) scale(s) translate(-cx,-cy)`. Identity is cx 540, cy 860, s 1, rot 0.
- Zoom is always tweened on ln(s), never on s.

---

## 7. Motion language

### 7.1 Ease set (the only eases used)

| Name | Definition | Duration and use |
|---|---|---|
| enter | back.out(1.7) | 0.42 s; small items back.out(2.4), 0.30 s |
| slam | see §4 | 0.28 s |
| squashLand | CustomEase `M0,0 C0.14,0 0.27,0.6 0.4,1.06 0.52,1.12 0.62,0.96 0.74,1.01 0.86,1 1,1`, paired with an impact scaleX 1.15 / scaleY 0.85 that springs back with elastic.out(1, .45) | 0.3 s; jars, pawns, tags |
| exit | power2.in | 0.22-0.30 s |
| camBig | expo.inOut | 0.9-1.2 s |
| camSmall | power3.inOut | 0.5-0.7 s |
| camLand | CustomEase `M0,0 C0.3,0 0.2,1.018 0.58,1.006 0.8,1 1,1` | every whip arrival; overshoot ≤ 1.8% |
| spring | elastic.out(1, .35) | needles, levels |
| spinUp / spinDown | power2.in / expo.out | applied to orbit speed |
| steady orbit | 'none' | constant orbits |
| flip | power2.in 0.12 s, then power2.out 0.14 s | card, tag and flap flips |
| float | sine.inOut | idle motion |

**Overshoot budget:** small pops 15-25%; big type 6-8%; camera ≤ 2% (only through camLand and the single L7 punch-in); snaps show exactly one visible bounce.

**Glint (premium touch).** On every pop of a cream object (cards, jars, pills, stamp, tag, tiles), a white diagonal band sweeps across, clipped to the shape: 40 px wide, 14% opacity, 30° tilt, 0.35 s, power2.out.

### 7.2 ぐるぐる principle

Nothing travels in a straight line:
- entrances ride MotionPath arcs (curviness 1.25-1.5);
- every transition carries a rotational component;
- choices are always shown orbiting.

Orbit speed is the storytelling dial:
- **L1:** 0.15 → 1.1 rev/s, then FREEZE.
- **L4:** left 0.55 rev/s, right 0.25 rev/s.
- **L5:** sunflower 20 → 360 °/s.
- **L6/L7:** compass up to 3 rev/s.
- **L8:** 1.1 rev/s → stop when the axis arrives.

### 7.3 Vortex math (shared by cards, jars, tiles and twins)

For item i of N in a ring with centre (cx, cy), radii rx and ry, and ring tilt τ:

- **Position**
  - φ_i = 2π(phase + i/N) + jitter_i, with jitter_i ≤ 0.04 rad (seeded)
  - local x = rx·cos φ, local y = ry·sin φ, then rotate the pair by τ
  - radius breathing: multiply both radii by 1 + 0.06·sin(2π f_b t + seed_i), where f_b = round(0.7·T)/T
- **Depth**
  - d = (sin φ + 1)/2
  - scale = 0.62 + 0.45·d
  - darkening: an Abyss overlay rect inside the item symbol at opacity 0.45·(1 - d) (no CSS filters)
  - z-order re-sorted by d every frame
- **Tilt:** 8°·cos φ.
- **Trails:** when |ω| > 0.5 rev/s, draw 3 ghost `<use>` copies at phase offsets -0.012 / -0.024 / -0.036 rev with opacity .25 / .12 / .06.
- **Speed control:** phase comes from piecewise segments. Constant segments use ease 'none'; speed changes are their own segments eased with spinUp or spinDown. All of it is exported to `__automation.orbitSpeed`.

### 7.4 Camera

- **Base drift that never stops:** rot += 0.8°·sin(2πt/P1) and s ×= 1 + 0.010·sin(2πt/P2). P1 ≈ 8 s and P2 ≈ 4 s, rounded so that T/P is an integer.
- **Per-line push:** s ×1.00→1.035, linear across each line (except L5's zoom and L7's punch).
- **Roll:** at most 4° while any in-world text is on screen; larger only inside transitions; always back to 0° by the next voice onset.
- **Shake:** offset = A·e^(−t/0.12)·(sin(2π·23t+φ1) + 0.6·sin(2π·37t+φ2)), with seeded φ; rotation ±0.4°. A is 10 px for 10分の1 and ほぼ0, 12 px for the answer, and 4 px for tag stamps. Nothing else shakes.
- **Beat-reactive:** only the background rings (every beat) and the idle bobs of jars and cards (downbeats). The camera NEVER pulses to the beat.

### 7.5 Timing rules

- Something meaningful changes every 0.8-1.5 s.
- No element is static for more than 0.8 s: idle float and bob are always on, and gaps always carry transition motion.
- Every display word stays readable for at least 1.2 s; numbers hold for at least 0.6 s before anything replaces them.
- One primary motion at a time, plus at most one secondary.
- Each transition starts 0.35-0.6 s before the next voice onset and lands ON that onset, which is a downbeat of the tempo map.
- No fades to black and no full-frame crossfades.

### 7.6 Transition grammar (zero hard cuts)

1. **Suck + flip-morph** (L1→2): the frozen cards are sucked back into the phone; the phone flips on Y and becomes the turntable.
2. **Same set, camera move** (L2→3): a 260 px tilt down to the walkway.
3. **Grid swirl → orbit hand-off** (L3→4): both 100-dot grids spin and collapse to points, and the cards burst out around the twins.
4. **Freeze + zoom-out reveal** (L4→5): the scene becomes tile 1 of 50.
5. **Camera dive** into the glowing left tail (L5→6).
6. **Blackout pre-drop** (L6→7).
7. **Word-to-tool flight** (L7→8): the red word flies up and docks as the cream criterion label.
8. **Loop** (L8→L1): the ruler retracts, the winner becomes the phone screen, the cards settle into the frame-0 orbit, and the camera returns to identity.

---

## 8. Components

### 8.1 Orbit Stage (background)

**Look**
- `body` background #0D1330.
- Radial gradient: #1B2456 at the stage centre (540, 860), #0D1330 at 70%, #070A1C at the corners.
- Polar grid: concentric circles every 120 px (r 120-1080) and 24 spokes, 1.5 px #34407A at 25%.
- Radial vignette: Abyss 55% at the corners (70% during L1 until the freeze lifts).
- Grain: 4 pre-rendered 512 px seeded noise tiles; tile index = floor(frame/2) mod 4; 5% opacity, `mix-blend-mode: overlay`.

**Motion**
- The grid rotates -6°/s through a single linear tween, rounded so that T·rate ≡ 0 (mod 15°).
- Every beat the rings breathe: scale 1→1.012→1 and opacity +8%, 0.3 s sine.out.
- Rotation speed follows the sections: ×2 in the L1 vortex and the L7 drop; ×0.3 in the L5 twist.

### 8.2 HUD: question dial (答えまで progress)

**Look**
- Ring at (112, 262), r 48: 7 arc segments, 10 px stroke, 6° gaps, starting at -90° and running clockwise. Empty segments are #34407A; filled ones are #FFD23F with a 12 px yellow glow (one feGaussianBlur on the ring only).
- Centre glyph: Dela 「？」 at 60 px, yellow, pre-converted to an SVG path so it can MorphSVG to 「！」.
- Question text: x 186, baseline 280, M PLUS 800 44 px, Cream.
  - Acts: なぜ選べない？ → 犯人は［多すぎ］？ → じゃあ、なぜ？ → 答え！
  - In ［多すぎ］ the word sits in a Lilac pill (Night Ink text 36 px, h 56, r 28) with 2 tick slots on its right; the ✓ marks are SVG paths in yellow.

**Motion**
- At 60% opacity at frame 0; up to 100% on あなたのせいじゃない.
- One segment fills at the end of each line 1-7: a 0.3 s clockwise DrawSVG wipe, a `lock_click`, and a scale pop 1.15→1 with back.out(3).
- Text swaps use **flip**. ✓ stamps land with **slam** (scale 1.6→1).
- At the end of L4 the pill detaches (see L4) and leaves the dashed outline of an empty slot.
- At the answer the ring spins 360° (power3.inOut 0.5 s), ? morphs to ! (MorphSVG 0.35 s), and a glow burst fires (yellow ring r 48→120, opacity 1→0, 0.4 s).
- The HUD fades to 0 at L8 一つだけ. In the loop tail it returns to the frame-0 state: segments drain counter-clockwise in 0.4 s with descending ticks, ! morphs back to ?, the text reads なぜ選べない？, opacity 60%.

### 8.3 Tease bubble (the open loop)

**Look**
- A Signal Yellow pill (h 76, r 38, padding 0 30) with a 16 px speech tail at the lower left.
- Left icon: a 44 px Night Ink circle holding a yellow 「？」.
- Text: M PLUS 800 40 px, Night Ink, at most 9 characters.
- Shadow: 0 10px 20px rgba(7,10,28,.5).
- Anchored with its right edge at x 930 and its centre at y 1262.

**Motion**
- Arrives in the last 0.9 s of its line, on an arc from (1180, 1180) (MotionPath, curviness 1.3), 0.45 s back.out(1.7).
- While waiting: rotation ±3° on half-beats and a 4 px bob on beats.
- When the next line answers it, it pops: scale 1.15 then 0, 0.2 s power2.in, bursting into 6 yellow 10 px confetti dots (seeded radial 60-120 px, 0.35 s).
- Used only after L1, L2, L3 and L5.

### 8.4 きみ (viewer proxy) and twins A and B

**Look** (origin at the feet centre)
- Head: circle r 55 at (0, -175), Paper Cream, 3 px Night Ink outline, 2 px white 40% highlight arc at the upper left.
- Body: rounded trapezoid from y -120 to 0, 100 px wide at the top and 124 px at the bottom, radius 28, Cream.
- Scarf: 22 px band at y -120…-98, Signal Yellow (twin A Lilac, twin B Mint).
- Eyes: Night Ink dots r 8 at (±19, -178).
- Mouth: a 3 px path in 4 MorphSVG shapes (smile / flat / wavy / o).
- Arms: 14 px round-cap Cream strokes with a 3 px Night Ink outline.
- Spiral-eye state: each eye becomes an Archimedean spiral (2.5 turns, 34 px, 3 px stroke).
- Optional chest compass (L6-L8): hub at (0, -62); a 92 px Cream disc with a 4 px Night Ink rim and 4 ticks. The needle is a 70x14 diamond, half Night Ink and half Signal Yellow (never red).
- Contact shadow: a 120x22 ellipse with a radial gradient rgba(7,10,28,.4)→0.
- Default placement: feet at (540, 1290).

**Motion**
- Idle float: y ±5 px and rotation ±1.5° (sine.inOut, about a 2 s period, loop-rounded).
- Blink every 2.5-3.5 s (seeded): eye scaleY 1→0.1→1 over 0.12 s.
- The eyes track the active object (offset ≤ 6 px, power2.out 0.2 s).
- Overwhelmed: the eyes morph to spirals (0.2 s) that rotate 360° per beat, and the body wobbles ±4° at 8 Hz, decaying over 0.6 s.
- Relief: the spirals rotate -540° and morph back to dots (0.5 s expo.out), with a 4-point sparkle at the head.
- Hops: crouch scaleY 0.9 for 0.08 s, then y -24, landing with squashLand.

### 8.5 Phone

**Look**
- 300x600 at (540, 720), rotated -8°, radius 48.
- Paper Cream 10 px bezel; screen #1B2456 inset 20 px with radius 32; three faint Cream status lines at 20%.
- No brand and no UI clone.
- At frame 0 the screen shows hero card #B at 240x320.

**Motion**
- Idle float ±6 px on a sine of about 3 s (loop-rounded).
- **Slot reel** (L1): the screen card cycles through 10 seeded cards, each a scaleY squash 1→0.06→1 accelerating from 0.09 s to 0.035 s per flip.
- **Burst** (L1): cards leave along precomputed 1.25-turn spiral paths into their orbit slots; see L1.
- **Flip-morph** (L1→2): scaleX 1→0 (power2.in 0.18 s), swap to the turntable, which grows scaleX 0→1 (power2.out 0.22 s).
- **Loop tail:** the rim draws around card #B (DrawSVG 0.35 s, power3.out) while the screen fill fades in under it.

### 8.6 Profile card

**Look**
- 120x160 base, radius 18, Paper Cream, 2 px top highlight #FFFFFF at 40%.
- Photo block: the top 58% in one of the 4 card tints, holding a Night Ink bust silhouette (head r 22 plus a shoulders path) with one of 6 seeded hair shapes.
- Two Card Shade bars (64x8 and 44x8) and a 16 px outline heart at the bottom right.
- Hidden meter strip: 5 dots of 9 px, lit in yellow for 顔 and Mint for 優しさ.
- Shadow: a 100x22 radial-gradient ellipse under the card (no filter).
- No X/like buttons and no swipe stack.
- Hero cards:
  - **#A:** wavy hair, yellow tint; top for 顔, 優しさ rank 14.
  - **#B:** bun with round glasses, mint tint; top for 優しさ, 顔 rank 9; also the frame-0 phone card.
  - Other scores are seeded.

**Motion**
- Positioned by the vortex (§7.3).
- Follow-through: rotation lags 2-4 frames (rotation = 0.15 × velocity angle).
- Flights ride arcs (0.45 s power3.out).
- Snaps use back.out(1.6).

### 8.7 Turntable (lazy-susan) and jars (L2-L3)

**Turntable look**
- A 3/4-view ellipse at world (540, 930), rx 400, ry 140, with a 28 px Card Shade side band.
- Cream top surface with 24 faint radial stripes (#D9D0BF at 50%).
- Two half-surfaces computed each frame from the rotation φ: the 24 half is tinted Lilac at 18% with a 6 px Lilac rim accent; the 6 half Mint at 18% with a Mint rim.
- Sign 「試食」: 220x90 at world (540, 600), Mint and Cream stripes, M PLUS 800 40 px Night Ink, hanging from 2 strings.

**Jar look**
- Small jar 60x75 (24 set); big jar 96x120 (6 set).
- Glass body path with a 4 px Cream outline, jam fill up to 80% (jam palette), lid band 16 px in Lilac (small) or Mint (big), a Cream label circle with a fruit dot, and a white 30% specular stripe on the left.
- Placement: polar positions on the disc plane; the 24 sit on 3 arcs (normalised r .35 / .6 / .85, angles 110°-250°); the 6 at r .55 / .8, angles -55°…55°.
- Screen position: x = cx + r·rx·cos(θ+φ), y = cy + r·ry·sin(θ+φ); scale 0.85 + 0.15·d; z-sorted.

**Motion**
- The sign swings in: rotation -30°→0, elastic.out(1, .4), 0.9 s.
- Jar pop: from y -60, scale 0→1 and rotation ±30°→±4° (seeded), back.out(2.5), 0.3 s, landing with squashLand.
- Jam inside lags 3 frames (translateY ±3 px).
- Jars bob 4 px on downbeats.
- The disc spin is a tween on φ: 360° with power3.inOut over 0.9 s, ending with the 24 half on the LEFT.

### 8.8 Odometer counter

**Look**
- Dela digits in their side colour (Lilac 24, Mint 6) at 240 px, each digit column clipped by an overflow mask, with a 4 px Cream underline.
- A 「種類」 pill beside it (M PLUS 800 44 px, side-colour pill, Night Ink text).

**Motion**
- Each column rolls through 0-9 with translateY (power3.out 0.8 s; the ones column does 2 extra cycles) and lands exactly on a beat.
- Landing squash: scaleY 0.82→1 with elastic.out(1, .4).
- One `tick` per digit passing the window (rate capped at 30/s).
- After 比べた, each counter FLIP-shrinks to 0.35 and becomes a label pill above its half: 「24種類の日」 Lilac and 「6種類の日」 Mint (M PLUS 800 40 px).

### 8.9 Pawn crowd, 100-dot grids, buyer bags, 10分の1 stamp (L3)

**Pawns**
- 36x56: a 22 px head on a capsule body. Passers are Mist at 50%; stoppers are Cream with a side-colour foot ring (24x8).
- They walk on an S-curve MotionPath along world y 1150-1250, two lanes of 10 per side, entering on 16ths. The walking bob is 3 px, driven by path progress.
- Stoppers peel off with a hop (y -18, back.out 0.3 s) and a yellow 「！」 (Dela 28 px) that pops with back.out(3). 6 stop on the left, 4 on the right, at seeded positions in front of their halves.

**Grids**
- Two 10x10 grids of 22 px Cream dots with 8 px gaps (292 px square), centred at world (300, 1700) and (780, 1700).
- Label 「足を止めた人」 (M PLUS 800 34 px, Mist) at y 1520 above each.

**Buyers**
- A dot flips (rotationY 0→180, 0.22 s power2.inOut, icon swap at 90°) into a 26 px Signal Yellow shopping-bag icon with Night Ink handles.
- Left: 3 dots. Right: 30 dots, as 3 full rows, each row a left-to-right wave (stagger 0.012 s).

**Stamp**
- 「10分の1」: digits in Dela 200 Signal Yellow and 分の in Zen Kaku 900 72 Cream, inside a rounded-rect stamp frame of about 600x260.
- The frame has a 10 px Night Ink border and a worn-edge SVG mask of 40 seeded speckles, and is rotated -8°.

**Stamp motion**
- Anticipation: rise 40 px and scale to 1.3 (0.1 s, power2.out).
- Slam to scale 1 in 0.12 s (power4.in) onto the left grid.
- Shockwave ring r 130→330, stroke 8→0, opacity .8→0, 0.45 s power2.out.
- Shake A = 10.
- The left grid's dots ripple outward (radial stagger 0.008 s, scale 1.25→1).

### 8.10 Twin orbits, reticle, day dial, heart gauges (L4)

**Layout**
- Twin A feet at (290, 1290); twin B feet at (790, 1290).
- Orbit rings around each twin's waist:
  - left: centre (290, 1170), rx 220, ry 70, 24 cards at base scale 0.42;
  - right: centre (790, 1170), rx 160, ry 60, 6 cards at base scale 0.6;
  - ring tilt -8°.
- Ghost numerals 「24人」 and 「6人」: Dela 150 px, Night Ink fill at 0, 4 px Cream stroke at 22% opacity, at y 700 over each twin.

**Reticle**
- A 5 px Signal Yellow circle, r 46, with 4 notch ticks.
- Hunting: it chases a target card's screen position with a 0.12 s lag; a miss jumps it to the next card.
- Lock: scale 1.3→1 with back.out(3).

**Day dial**
- At (540, 470): a 140 px half-disc arc (4 px Cream). A Signal Yellow sun pin (28 px) and a Cream moon pin (24 px) orbit it 7 times (power2.inOut 0.8 s).
- 7 small dots (10 px, Orbit Line) under the dial light yellow one per revolution. No digits.

**Hearts**
- 110 px heart outlines (5 px Cream) at (290, 900) and (790, 900), filled with liquid in the side colour.
- The surface is a sine path recomputed each frame: amplitude 6 px decaying with τ 0.6 s, phase linear in t.
- 「満足」 pill (Cream, Night Ink M PLUS 800 40 px) at (540, 900).
- Left heart: a Lilac down-arrow (DrawSVG 0.25 s) and a droop (scaleY .94, rotation -6°), plus a thought bubble (3 mini cards orbiting at 0.4 rev/s with a ？ inside).
- Right heart: a 4-point sparkle and a hop for twin B.

### 8.11 Sunflower of 50 tiles (L5)

**Look**
- 50 tiles of 96 px, radius 18, Cream, with a Card Shade 4 px bottom edge.
- Each tile carries a Night Ink 4 px line icon: jam jar, chocolate, pen, mug, gift, T-shirt, book, ice cream, card or flower (10 icons; the shadow tint seeded).
- Golden-angle placement around the stage centre: θ = n·137.508°, r = 60·√n.
- Tile 1 is the live L4 dating scene, clipped. Tile 2 is a static mini of the jam turntable. Both have a 5 px yellow outline.

**Motion**
- The other 48 tiles pop from the centre outward on 32nds (scale 0→1, back.out(2)) as the camera reveals them.
- The sunflower rotates 20°/s, then spins up to 360°/s (power2.in, 0.8 s) while the tiles shrink to 20 px dots (scale 0.21, power2.in) and spiral into a funnel at (540, 560).

### 8.12 Peg board, number line, average needle (L5)

**Look**
- 10 rows of 6 px #34407A pegs at y 620 + 42r (r = 0…9), horizontal pitch 77 px, in a triangle.
- Number line: Cream 4 px at y 1250, x 155-925, with 11 bin ticks at x 155 + 77b.
- Labels at y 1292 (M PLUS 800 34 px): 「多いと悪い」 Lilac, left-aligned at x 80; a yellow 「0」 under the centre; 「多いと良い」 Mint, right-aligned at x 940.
- Average needle: a yellow 40 px triangle on a 140 px stem above the line.

**Motion** (deterministic Galton)
- Target bin counts [1, 2, 4, 6, 8, 8, 8, 6, 4, 2, 1]: mean bin 5 (= 0), wide spread.
- The two yellow-outlined dots (jam and dating) are assigned to bins 0 and 1, the extreme left.
- Each dot's 10 left/right steps are a seeded shuffle containing the right number of R moves. Each row hop takes 0.06 s on a parabolic arc (up power1.out, down power2.in) of ±38.5 px.
- Release stagger is 0.025 s, so the fall lasts about 1.9 s in total.
- Dots stack in their bin at a 22 px pitch from y 1240 upward.
- The needle drops in at the far left and swings to 0 with spring (elastic.out(1, .35), 1.2 s).
- Afterwards the 7 left-tail dots (bins 0-2) glow yellow and pulse on beats.

### 8.13 Condition vignettes (L6)

**A, 比べにくい**
- A hexagon of 6 mini cards (64x86), r 150, centred at (540, 640), rotating 40°/s. Each card carries a different attribute icon in yellow or Mint: ★, ♪ note, book, bowl, plane, paw.
- 15 pair lines: quadratic curves, 3 px Cream at 60%. Each draws in 0.08 s (DrawSVG), one per 32nd. Their control points wobble ±40 px (seeded sines) so the lines bow and cross into a knot.
- A 「？」 pin pops in the knot.
- Tag 「比べにくい」 at (540, 430): Cream pill h 84, M PLUS 800 48 px Night Ink, 4 px yellow outline; slams in with shake A = 4.

**B, 好みがはっきりしない**
- きみ (feet at (540, 1290)) with the chest compass.
- Needle: twitches ±40° twice (back.inOut 0.25 s), then spins faster (spinUp to 3 rev/s), exported to `compassRate`.
- The eyes go to spirals; a sweat-drop pin (Cream teardrop 18 px) appears.
- Tag 「好みが／はっきりしない」: two rows, M PLUS 800 44 px, at (300, 1120).

### 8.14 Answer slab (L7)

- 「答え」 chip: Cream pill at (540, 420), Zen Kaku 900 64 px Night Ink.
- 「数が多いから」 at y 600 (Zen Kaku 900 96 px, Cream), with a ghost swirl of 24 Lilac card silhouettes (20% opacity) orbiting behind it (rx 380, ry 90, 0.8 rev/s).
- Strike: a 14 px Cream line drawn left to right (DrawSVG 0.22 s, power3.out).
- 「何で選ぶか」 at y 790 (Dela 150, Answer Red).
- 12 Cream burst rays (8 px, 120 px long) around the word: they draw out with DrawSVG 0→100% while drawing off from the start (0.3 s), then fade.
- 「が決まっていない」 at y 940 (Zen Kaku 900 72, Cream).
- The compass on きみ's chest (hub at (540, 1228)) carries a rotating yellow dashed trail ring (r 70, dasharray 6 10, rotating at -2 rev/s).

### 8.15 Needle-ruler, criterion tag, ranking pyramid (L8)

**Ruler**
- A Cream rounded bar 36x660 at x 522-558, y 400-1060, radius 18.
- Night Ink 3 px ticks every 30 px, alternating sides: 14 px long, every 5th 24 px.

**Criterion tag** (split-flap)
- A Night Ink frame of 240x110 at (540, 330), radius 20, holding Cream flaps with Zen Kaku 900 64 px Night Ink text: ？ → 顔 → 優しさ.
- Each change is 3 flaps, 0.06 s apart, done as rotationX halves of the top and bottom panels.
- Above it, the docked label 「何で選ぶか」 (Dela 51 px, Cream) at (540, 240).

**Ranking slots**
- Rank 0: (540, 520), scale 1.0, in front of the ruler; 6 px yellow ring (rounded rect +10 px) and a yellow crown pin (44x30) at the top-right corner.
- Rank k ≥ 1:
  - side = −1 if k is odd, +1 if k is even;
  - x = 540 + side·(100 + 5k);
  - y = 640 + 26(k − 1);
  - scale = 0.78 − 0.34·(k − 1)/22;
  - z-order rises with k, so each card's top (the face) stays visible, except rank 0, which is always on top.
- The result is a pyramid widening downward, from (540, 520) to about y 1212.

**Motion**
- See L8. Snaps fly on MotionPath arcs. Reshuffles ride semicircular arcs whose bulge alternates left and right by rank parity (power3.inOut 0.6 s).

### 8.16 Source tag

M PLUS Rounded 1c 700, 24 px, Mist at 85%, right-aligned at x 1010, y 236. Fades in and out over 0.3 s.
- L2-L3: 「Iyengar & Lepper (2000)」
- L4: 「D'Angelo & Toma (2017)／追試では逆の結果も」
- L5: 「Scheibehenne ほか (2010)」
- L6: 「Chernev ほか (2015)」

---

## 9. Storyboard

Times are seconds from the line's voice onset. Expected lengths: L1 5.0, L2 5.6, L3 6.6, L4 5.8, L5 6.2, L6 4.8, L7 6.0, L8 6.0. `@word` marks an anchor from `anchors.json`. Between anchors, beat times scale proportionally to the real audio. Event names in SFX lists match §11.

### LINE 1: whisper hook (voice starts at t = 0.12)

**Visual**
- **0.00 = frame 0 = the loop seam.**
  - The phone sits at (540, 720), -8°, showing #B.
  - 12 faint cards (opacity .55) orbit it at ω 0.15 rev/s (ring centre (540, 720), rx 430, ry 170, tilt -12°), with cards passing behind and in front of the phone.
  - きみ (feet at (540, 1290)) looks up with dot eyes.
  - HUD at 60% showing なぜ選べない？. Vignette 70%.
  - The camera is already drifting. Nothing is static.
- **0.08-0.80:** the phone's screen slot-reels through 10 cards, accelerating.
- **@いい人 (≈0.55) to 2.3:** 12 new cards burst out of the screen on an accelerating grid (four on 16ths, then eight on 32nds). Each follows its spiral path into a slot (0.5 s, power2.out, scale 0.3→orbit scale), making 24.
  - Faint cards rise to opacity 1.
  - Orbit speed rises 0.15 → 1.1 rev/s (spinUp, 1.6 s); trails switch on above 0.5 rev/s.
  - Camera: s 1.00 → 0.92 and roll 0 → +4° (sine.inOut, 1.6 s).
- **@選べない (≈2.3):** きみ's eyes spiral and its body wobbles at 8 Hz; the phone screen shows a yellow spinner arc (r 30, 2 rev/s).
- **@それ (≈3.35): FREEZE.**
  - Every orbit segment ends dead on this frame (no ease), followed by a seeded 2-frame jitter of 6 px.
  - The world layer gets saturate(0.45) brightness(0.8) over 4 frames; きみ sits on a separate layer and stays in colour.
  - A Cream 3 px shutter ring flashes at the frame edge (inset 24 px, opacity 1→0, 0.2 s).
  - The headline 「それ、」 pops (Zen Kaku 900 70 px, at (540, 400)).
- **@あなたの (≈3.6) to 5.0:**
  - 「あなたの／せいじゃない」 (Zen Kaku 900 92 px, rows at y 480 and 590) arrives with pop-flip over the dimmed phone.
  - A spotlight bloom on きみ: a radial gradient, Cream at 14% → 0, r 300, at (540, 1180).
  - The spirals unwind to dots and blink; a small smile.
  - Camera: slow dolly s 0.92 → 0.97 and roll → 0.
  - The HUD rises to 100% and the question pops.
- **≈4.2:** the tease bubble 「じゃあ、なにのせい？」 arrives. Ring segment 1 fills at the line's end.

**Text**
- Caption P1 in whisper style.
- Stage headline: 「それ、」, then 「あなたの／せいじゃない」.
- HUD: なぜ選べない？
- Bubble: じゃあ、なにのせい？

**SFX**
- `heartbeat` at 0.00 and every 2 beats until the freeze.
- `card_flip_tick` ×10, rising one semitone each.
- `tuned_pop` ladder ×12 (D minor pentatonic ascending D4→D6, panned by x).
- `swirl_bed` driven by automation.
- `freeze_shutter` at それ; swirl_bed and the clock cut dead; `room_tone` underneath.
- `shimmer` (Dm add9) for the spotlight.
- `lock_click` for the HUD pop and again for the ring segment.
- `question_ping` for the bubble.

**Music:** Intro (§10.3, S1). Granular freeze at それ. Reverse swell into L2.

**Transition out** (starts 0.45 s before L2)
- The frozen cards thaw and are sucked back along their reversed spirals into the phone (power3.in, stagger 0.012 s from the outermost); `whoosh` reversed (suck), pan R→L.
- The phone flips and becomes the turntable.
- Camera roll -30° → 0 (camLand 0.6 s); saturation back to 1.
- The bubble pops. The turntable lands ON the L2 downbeat.

### LINE 2: the jam experiment

**Visual**
- **0.0:** the turntable settles with squashLand and the 試食 sign swings in. Camera: s 1.00 → 1.35 centred on the left half (cx 400, cy 900), camSmall 0.6 s.
- **@24 (≈1.0-2.5):** 24 small jars pop onto the left half, one per 32nd (1.5 s, the chaos run). The odometer 「24」 rolls in at world (300, 560) and lands on a beat; the 「種類」 pill clicks on.
- **@6 (≈2.8-3.8):** the camera pans right (cx 400 → 690, s 1.35 → 1.25, camSmall 0.5 s). 6 big jars pop on calm 8ths, then the odometer 「6」 (Mint) at world (790, 560).
- **@比べた (≈4.0-5.6):**
  - The turntable spins a full 360° (0.9 s) while the camera pulls back to identity.
  - The counters FLIP-shrink into the pills 「24種類の日」 and 「6種類の日」.
  - All jars hop together on the next downbeat.
  - Source tag in. Ring segment 2.
  - The bubble 「どっちが売れた？」 arrives with two 18 px jar icons (Lilac, Mint) hopping alternately on 8ths inside it.

**Text:** captions L2; odometers; pills; sign 試食; bubble.

**SFX**
- `whoosh` (small) for the sign swing.
- `glass_plink` ×24, a D minor pentatonic run in seeded random order, panned across the jars' x.
- `tick` odometer roll ending in a clunk, ×2.
- `glass_plink` heavy ×6, ascending A4 C5 D5 F5 G5 A5.
- `whoosh` with sub-swoosh on the 360° spin, pan L→R.
- `tok` hop (marimba_hit at A3, -24).
- `lock_click`; `question_ping`.

**Music:** S2, Groove A. The jar runs ARE the melody of their bars.

**Transition out:** a camera tilt down 260 px (camSmall 0.5 s) reveals the walkway; the first passers are already walking in during the gap.

### LINE 3: who stopped, who bought

**Visual**
- **0.0:** passers stream along the walkway.
- **@足を止めた (≈0.2-1.3):** 6 stop on the left, 4 on the right, each with a hop and a 「！」.
- **@多かった (≈1.6):** 「多い」 (Zen Kaku 900 110, Cream) slams above the left cluster and its yellow marker underline draws; the left cluster jiggles.
- **@でも (≈2.75):** stop-time. Every pawn freezes for 1 beat. 「多い」 tilts 12° and slides off (exit). The camera dips y +30 px and back (power4.out 0.25 s), then pans down 560 px (camSmall 0.55 s) to the grids.
- **@買った (≈3.2-4.8):** each cluster pours in a spiral stagger (0.008 s per dot) into its 100-dot grid. Then the call-and-response on 8ths:
  - left dot 1 / right row 1 / left dot 2 / right row 2 / left dot 3 / right row 3.
  - 3 yellow bags against 30 yellow bags, visible without reading a number.
- **@十分の一 (≈5.0, quantized to the 16th):** the 10分の1 STAMP slams onto the left grid; shockwave, shake, ripple.
- **≈6.0:** the HUD flips to 犯人は［多すぎ］？ and the first ✓ stamps. Ring segment 3. Bubble 「恋でも同じ？」 with a tiny Cream heart icon.

**Text:** captions L3; 「多い」; 「足を止めた人」 ×2; stamp; HUD; bubble.

**SFX**
- `step` on 8ths, 2 lanes, alternating pan.
- `ping_stop` ×6 (G6, left) and ×4 (B6, right); `tuned_pop` for the 「！」s (soft).
- `impact_small` for 多い (impact_boom variant without sub, -18).
- でも: the music stops and a single reverse tick plays.
- `plinko_ping` soft roll for the pour (-30).
- Call and response: left `marimba_hit` A4, F4, D4 (descending, sad); right `glock_gliss` rows rooted on D5, F5 and A5 (ascending, bright).
- `impact_boom` stamp variant (with its reverse-crash pre-roll); `glass_ding` A5.
- `lock_click` and a `slam` thunk for the ✓; `question_ping`.

**Music:** S3. Groove A plus shaker and arp. One-beat stop on でも. The impact on 十分の一 brings a crash and the groove back on the next beat.

**Transition out** (0.45 s before L4)
- Both grids spin 360° while their dots spiral to their centres (power3.in 0.45 s); the stamp scatters out.
- At L4's onset, 24 cards (left) and 6 cards (right) burst out of the two points into the twin orbits (0.4 s, back.out(1.7)).
- Camera roll +20° → 0 (camLand). `whoosh` with swirl tail.

### LINE 4: the dating experiment

**Visual**
- **0.0 @恋人:** twins A and B appear (hop-land) inside their orbits. Left orbit 0.55 rev/s, right 0.25 rev/s. Ghost numerals 24人 / 6人 behind. The HUD question shakes once (x ±6 px, 3 cycles, 0.25 s).
- **@24人 (≈1.2-2.7):** the left reticle hunts, misses twice (each miss a jump to the next card), then locks on the third. The card flies on an arc into A's hands. A's eyes keep flicking toward passing cards every 0.4 s (regret glances).
- **@6人 (≈2.8-3.9):** the right reticle locks first try; the card flies to B; B looks only at its card.
- **@後の満足 (≈4.0-4.9):**
  - the day dial spins 7 times, its 7 dots lighting one by one;
  - both orbits slow by 50% and dim to 60%;
  - the hearts fill to 55% (left) and 80% (right), power2.out 1.0 s.
- **@低かった (≈4.9-5.8):**
  - the left level wobbles down to 38% (spring 0.8 s), the down-arrow draws, A droops and its thought bubble opens;
  - B hops with a sparkle; the 満足 pill pops;
  - source tag.
- **End (last 0.8 s + gap):**
  - The second ✓ stamps on the HUD pill.
  - The pill detaches from the HUD and flies on an arc (0.5 s power3.inOut) to screen (540, 600), growing to ×2.2 with ✓✓ and a soft Lilac glow: the verdict.
  - Ring segment 4.

**Text:** captions L4; 24人 / 6人 ghosts; 満足; verdict pill. No bubble here: the verdict is the open loop.

**SFX**
- Two `swirl_bed` instances (left faster, panned -0.6; right panned +0.6).
- `reticle` whirr; 2 miss blips; `lock_click` at 50% ×2.
- Card flights: small `whoosh` plus `marimba_hit` (A5 for A, D6 for B).
- `dial_bells` ×7.
- `heart_fill` ×2: the left ends on a dull minor-2nd dyad (E5+F5), the right on a bright major-3rd ding (F5+A5).
- The droop glide at -26.
- `slam` for the ✓; `whoosh` for the pill flight; `riser` (2 beats) plus a snare roll.

**Music:** S4, Groove B. The regret bell line. Riser and roll into the tape-stop.

**Transition out:** see L5 (the freeze begins exactly on the L5 onset).

### LINE 5: TWIST

**Visual**
- **@ところが (0.0): FREEZE.**
  - Every L4 orbit, float and liquid ends dead on this frame; seeded 2-frame 6 px jitter.
  - The L4 layer goes to saturate(0.35) in 4 frames.
  - A hairline crack draws across the verdict pill (3 px Cream zigzag, DrawSVG 0.12 s).
- **@似た実験 (≈0.6-2.2): ZOOM-OUT.**
  - The L4 scene is the content of sunflower tile 1. The camera starts at s = 11.25 framed on tile 1 and tweens ln(s) down to s = 1.0 (camBig 1.2 s).
  - Roll follows a sine bump that peaks at +35° mid-zoom and returns to 0.
  - Tile 1's `clip-path: inset(var(--ins) round 18px)` tweens --ins from -110% to 0% over the first 0.45 s (power2.in), so the scene becomes a rounded tile.
  - The other 48 tiles pop outward on 32nds; tile 2 (jam) is beside tile 1. The sunflower turns 20°/s.
  - The verdict pill stays in screen space, shrinking to ×1.4 at (540, 380).
  - The fastest 0.4 s of the zoom falls inside `__blurWindows`.
- **@平均 (≈2.2-3.6):**
  - the sunflower spins up and the tiles shrink to dots and spiral into the funnel at (540, 560);
  - the pegs and the number line fade in (0.3 s), with labels 多いと悪い / 0 / 多いと良い;
  - the Galton fall runs about 2.4-4.3 s, and the two yellow-outlined dots land at the far left.
- **@多すぎる (≈3.6-4.7):** the average needle drops in at the far left and swings to 0 (spring 1.2 s).
- **@ほぼゼロ (≈4.7, quantized to the 16th):**
  - 「ほぼ 0」 slams at y 760; the 0 then does one rotationY coin spin (0.5 s, back.out(1.5)). Flash ring, shake A = 10; the pegs dim to 40%.
  - The verdict pill SHATTERS into 9 pre-cut polygon shards (clip-path), each flying a seeded arc with gravity-like power2.in, rotating ±360° over 0.7 s and leaving the frame.
  - The HUD empty slot is struck with a scribble, the text flips to じゃあ、なぜ？, and ring segment 5 fills.
  - The L4 tile stays desaturated (it is evidence); everything else is in full colour.
- **Last 0.8 s:** the 7 left-tail dots glow and pulse on beats. Bubble 「左はしは なぜ？」 with a left-pointing arrow icon. Source tag.

**Text:** captions L5; number-line labels; ほぼ 0; HUD; bubble.

**SFX**
- `tape_stop` (music bus) and `freeze_shutter`; `crack` (from crack_shatter).
- Zoom-out: a long descending `whoosh` (1.2 s) with sub-swoosh, pan centre→wide.
- 48 `tuned_pop` tile pops at -30.
- `swirl_bed` spin-up (centre frequency rising to 1.2 kHz).
- `plinko_ping` on first peg contact and landing only.
- Needle wobble: a sine whose pitch follows the needle's angular velocity, -26.
- `impact_boom` zero variant with `coin_spin` and `glass_ding` A5.
- `shatter` (from crack_shatter); `scribble`; `lock_click`; `question_ping`.

**Music:** S5, Twist.

**Transition out** (0.7 s before L6)
- The camera dives along a MotionPath arc from (540, 860) to (240, 1150) at world scale, s 1 → 2.6 (camSmall 0.7 s), roll -15° → 0.
- The 7 glowing dots expand and burst (`shimmer`) into the 6 hexagon cards plus きみ.

### LINE 6: when it happens

**Visual**
- **@選べなく (0-1.1):** the hexagon's cards pop on 16ths from the burst and the hexagon starts rotating. きみ appears below (hop-land) with the chest compass, needle still. Source tag.
- **@比べにくい (≈1.1-2.3):** 15 comparison lines draw, one per 32nd, and knot; the 「？」 pops; the 比べにくい tag slams in.
- **@自分の好み (≈2.4-4.4):**
  - Vignette A dims to 50% and きみ's area brightens (spotlight r 260).
  - The needle twitches twice, then spins up to 3 rev/s; the eyes spiral; the sweat drop appears.
  - The 好みが／はっきりしない tag slams in.
- **Last 0.7 s:**
  - Both tags shrink and fly on arcs into the HUD as 2 clue icons beside the ring (`lock_click` ×2); ring segment 6.
  - An Abyss overlay at 85% covers everything except きみ, the compass and the HUD (0.25 s), so only the spinning compass is lit: the blackout pre-drop.

**Text:** captions L6; the two tags; HUD.

**SFX**
- Dive `whoosh`; `shimmer`.
- `zip_line` ×15, each one semitone higher (from C6).
- `rubber_twang` at the knot; `tuned_pop` for 「？」.
- `slam` with tag thunks.
- `ratchet` driven by compassRate.
- Two small `whoosh` plus `lock_click` for the clue flights.

**Music:** S6, Build. Hard cut at L7's onset.

### LINE 7: THE ANSWER

**Visual**
- **@つまり (0-1.0):** near black: only きみ with the spinning compass and the HUD. The 「答え」 chip drops in at y 420 (back.out 0.4 s).
- **@数が (≈1.0-2.4):** 「数が多いから」 pop-flips in at y 600 with the ghost swirl behind it.
- **@ではなく (≈1.9):** the strike draws; the phrase and its ghost cards fall out of frame (y +500, rotation 14°, power2.in 0.4 s).
- **@何で選ぶか (≈2.5, bar-phase anchor): DROP.**
  - 「何で選ぶか」 slams in character by character in Answer Red at y 790; the burst rays fire.
  - The overlay lifts from 85% to 0 in 0.25 s; the grid goes bright and pulses on beats; its speed doubles.
  - Camera punch-in s ×1.06 (slam ease), then ×1.03 (sine.inOut 0.3 s); shake A = 12.
  - The HUD ring spins, ? morphs to !, the text flips to 答え！, ring segment 7 fills with a glow burst.
  - This is the first and only red pixel of the film.
- **@決まって (≈3.3-4.6):** 「が決まっていない」 pop-flips in at y 940. The compass spins faster (to 3.5 rev/s) with its yellow dashed trail ring.
- **@選べない (≈4.7-6.0):** きみ shakes with spiral eyes. All text breathes on beats; the red word pulses 1→1.04 on downbeats.

**Text:** 答え; 数が多いから (struck); 何で選ぶか (red); が決まっていない; HUD 答え！; captions L7.

**SFX**
- `heartbeat` ×2; `room_tone`.
- `tuned_pop` C6 for the chip.
- `scribble` plus a crumple (8 seeded 8 ms bursts of noise band-passed 1-3 kHz) as the phrase falls.
- `reverse_swell` (reverse cymbal) ending exactly on 何.
- `impact_boom` answer variant, the biggest sound of the film; `glass_ding` C6; ray burst noise (HP 6 kHz, 80 ms, -20).
- `lock_click` unlock variant plus `shimmer` (F chord) for the ring.
- `ratchet` at its maximum rate.

**Music:** S7a pre-drop, then S7b DROP in F major.

**Transition out** (0.5 s before L8)
- 「数が多いから」 is already gone.
- 「が決まっていない」 scatters out.
- 「何で選ぶか」 stays in place in red until L8's onset (its flight is described in L8).

### LINE 8: payoff and loop

**Visual**
- **@だから (0-1.2):**
  - The red word shrinks (scale → 0.34) and flies on an arc (0.6 s power3.inOut) to (540, 240), tweening red → cream during the flight. It docks as the label 「何で選ぶか」 above the empty tag frame, which pops in at (540, 330) showing 「？」.
  - The HUD fades out.
  - 24 cards spiral in from off-screen into a vortex (centre (540, 820), rx 430, ry 170, tilt -12°) at 1.1 rev/s (entrance 0.6 s power3.out): chaos is back.
  - きみ: spiral eyes; the compass spins.
- **@一つだけ (≈1.3, quantized to the 16th): NEEDLE STOPS DEAD**, pointing up (power4.out 0.12 s, 4° recoil).
  - It pops off the compass, rises spinning one turn to (540, 730), and grows into the ruler y 400-1060 (scaleY 0.1 → 1, power4.out 0.35 s): a maypole through the vortex, with cards passing in front of and behind it.
  - The vortex slows to 0.3 rev/s (spinDown 0.8 s).
- **@顔か (≈2.6):**
  - The tag flaps to 顔 and every card's 顔 meter lights in yellow.
  - The vortex releases: each card flies along an arc from its live orbit position to its 顔 rank slot. Stagger runs from rank 0 down and is fitted so that all snaps finish before 優しさ (default: 0.36 s each, stagger 0.018 s).
  - #A takes rank 0 with the ring and the crown.
- **@優しさか (≈3.3):**
  - The tag flaps to 優しさ and the meters switch to Mint.
  - Every card moves to its 優しさ slot along a semicircular arc with alternating bulge (power3.inOut 0.6 s): a swirling shuffle.
  - #B rises to rank 0; the crown hops from A to B (arc 0.4 s).
- **@それだけで (≈4.2-6.0):**
  - #B lifts forward to (540, 600) at ×1.35 with a yellow halo (r 140 radial, 30% → 0); the others dim to 40%.
  - きみ's spirals unwind into dots with a sparkle; きみ hops; a Cream heart pin pops above #B.
- **LOOP TAIL** (from the end of the L8 voice to T, 0.9-1.6 s, no captions):
  1. The tag and label scatter (0.25 s).
  2. The ruler retracts down into the hub (scaleY → 0, power3.in 0.3 s); the compass shrinks into きみ's chest (scale 0, 0.25 s).
  3. #B moves to (540, 720) and scales to 2.0 (240x320) while the phone draws around it (rim DrawSVG 0.35 s, body and screen fade-in).
  4. The 11 lowest-ranked cards shrink into the screen (spiral, power3.in).
  5. The remaining 12 drift into the frame-0 orbit at ω0 = 0.15 rev/s, with opacity → .55. Their phase segments are solved so φ(T) = φ(0) + m, and the final 0.5 s is linear at ω0.
  6. きみ looks up (eye offset (0, -4)).
  7. The HUD returns at 60%: ring drained, ? glyph, なぜ選べない？.
  8. Camera → identity with drift phase = frame 0. Vignette → 70%.
  9. The state at T equals frame 0.

**Text:** captions L8 (P3 ends at least 0.8 s before T); docked label; tag ？/顔/優しさ.

**SFX**
- `whoosh` for the word flight; `swirl_bed` for the vortex.
- `needle_lock` (the heaviest click of the film) on 一つだけ; `axis_zing` as the ruler grows.
- `flip_tag` ×2.
- 顔 sort: `snap_pluck` ×12 ascending F major pentatonic (F4 G4 A4 C5 D5 F5 G5 A5 C6 D6 F6 G6) on 32nds, two cards per note.
- 優しさ shuffle: `whoosh` swirl plus `snap_pluck` ×8 (C6 A5 G5 F5 then F5 G5 A5 C6), then `glass_ding` C6 as B tops the ranking.
- `heart_pop` (`tuned_pop` A5 plus sparkle); `shimmer`.
- Tail: reverse `whoosh` (ruler); `tuned_pop` descending ×11 (suck-in); ring-drain `tick` ×7 descending; a `reverse_swell` whose last sample is its peak.

**Music:** S8, Payoff, then the tail.

---

## 10. Music: original score "Orbit Case" (numpy/scipy, 48 kHz, float32 stereo)

### 10.1 Tempo map (voice-anchored; shared via `beats.json`)

**Anchors:** each line onset, plus the 何 onset of L7 (the drop). The bar phase resets at every anchor (anchor = beat 1).

**Line onsets**
- Line 1 voice starts at 0.12 s; section 1 starts at 0.00.
- For i = 1…7, choose gap g_i ∈ [0.12, 0.28] and an integer n_i (beats in section i) to minimise |tempo_i − 120|, where tempo_i = 60·n_i / (onset_{i+1} − onset_i), constrained to [116, 124]. Relax to [112, 128] only if needed.
- Round every onset to a multiple of 1/60 s.
- Sections whose beat count is not a multiple of 4 end with a partial "pickup" bar, which holds only a fill, a stop, a reverse swell or silence.

**L7 split at 何**
- Sub-sections 7a (onset → 何) and 7b (何 → L8 onset) each get integer beats in [112, 128] if possible.
- If 7a cannot fit, its final beat absorbs the remainder; that beat carries only the reverse cymbal.

**Section 8 plus tail**
- Exactly 120 BPM. T = onset_8 + 0.5·n_8, with T in [end_8 + 0.9, end_8 + 1.6].

**Quantization**
- 十分の一, ほぼゼロ and 一つだけ quantize to the nearest 16th of their section grid (|shift| ≤ 62 ms; the visual and the SFX move together).
- All other SFX quantize to the nearest 16th only if the shift is ≤ 40 ms; otherwise they stay locked to the visual.

**Humanise:** ±6 ms timing and ±1.5 dB velocity on hats, pizz and marimba only (seeded). Never on SFX or anchors.

### 10.2 Key plan and leitmotifs

**Keys:** D minor (the mystery) → E♭ Neapolitan colour at the twist → build on C7 → **F major at the answer drop** (relative-major release) → payoff in F → A7 tail → loops into Dm(add9).

**Leitmotifs**
- **Question motif** (music box): D5 F5 A5 on 16ths, then E6 held 1.5 beats. Always unresolved.
- **Answer motif** (bells): C5 F5 A5 on 16ths, then C6 held 2 beats over F. It resolves the question motif.
- **Chaos run versus order run:** the 24 jar pops in L2 are random D minor pentatonic 32nds; the L8 snaps are ascending F major pentatonic 32nds. The ear hears chaos become order.

### 10.3 Arrangement per section (voicings exact)

**S1 Intro (L1)**
- Drone: D1 (36.71 Hz) + D2 (73.42 Hz) sines, tanh(1.2x), -26 dBFS.
- Pad Dm(add9): D3 F3 A3 E4, LPF 800 Hz, -30 dBFS, already at sustain at t = 0 (no attack, because of the loop).
- Clock tick/tock on 8ths, -30 dBFS, pan ±0.3.
- `heartbeat` every 2 beats.
- From @いい人: marimba ostinato on 16ths, D4 A4 F4 C5 E5 C5 A4 F4, through a LPF opening 1.2 → 2.4 kHz with orbit speed, -24 dBFS. The burst pops sit on the same 16th/32nd grid.
- @だれも: question motif.
- @それ: `granular_freeze` of the music bus. The clock and heartbeat stop; the drone and room tone stay.
- @あなたの: pad LPF opens 800 Hz → 3 kHz over 2 beats; the clock resumes on quarters at the HUD pop.
- Pickup: 4 rim 16ths (-30 → -20 dBFS) plus a `reverse_swell` of Dm9 ending on the L2 downbeat.

**S2 Groove A (L2)**
- Kick at 16th positions {0, 6, 10} of each bar; rim on {4, 12}.
- Closed hats on 16ths, velocities [.9, .35, .6, .35]; open hat on 14 of bar 4.
- Pizz (Karplus-Strong) on 8ths: R R ♭3 R 5 R ♭7 R, built on each chord's root in octave 3.
- Sub on roots, rhythm {0, 6, 10}.
- Pad chords, one per bar:
  - Dm9 = D3 F3 A3 C4 E4
  - B♭maj7 = B♭2 D3 F3 A3
  - Gm9 = G2 B♭2 D3 F3 A3
  - A7sus4 → A7 = A2 D3 E3 G3 → A2 C#3 E3 G3
- The marimba ostinato continues, LPF 2.4 → 6 kHz over bar 1.
- The jar runs (SFX) are mixed as melody (+2 dB send to reverb).

**S3 (L3)**
- Adds a 16th shaker and a 16th arp pluck on chord tones (dotted-8th delay, fb .3, wet .2). Chords continue from S2.
- @でも: 1-beat full stop, leaving only the clock and a reverse tick.
- Before 十分の一: a 1-bar `riser`.
- Impact, then crash plus open hat; the groove returns on the next beat.

**S4 Groove B (L4)**
- Half-time: kick {0, 10}, clap on 8.
- FM EP on offbeat 8ths.
- Bell regret line: A5 G5 F5 E5 | D5 (whole note, landing under 低かった).
- Chords: B♭maj7 | Gm9 | A7sus4 | A7.
- Last bar: 2-beat `riser` (A2→A3) plus a snare roll (rim) accelerating 16ths → 32nds, -24 → -14 dBFS.

**S5 Twist (L5)**
- `tape_stop` over [onset − 0.25, onset + 0.20], then 1 beat of room tone.
- No drums.
- E♭maj7(#11) pad (E♭2 B♭2 D3 G3 A3) over an E♭1 sine pedal, LPF 700 Hz with a 0.2 Hz ±150 Hz wobble.
- Clock on quarters only (time slows).
- The `plinko_ping`s are the melody, using E♭ Lydian notes (E♭5 F5 G5 A5 B♭5 C6 D6, seeded).
- @ほぼゼロ: impact, then the pad moves to Gm9 (G2 B♭2 D3 F3 A3); 2 beats of near silence (ticks only); then the question motif once at -26.

**S6 Build (L6)**
- Half-time kick {0}, clap on 8; the pizz returns.
- Chords: B♭add9 (B♭2 D3 F3 C4) | C6 (C3 E3 G3 A3) | Dm7 (D3 F3 A3 C4) | C7sus4 → C7 (C3 F3 G3 B♭3 → C3 E3 G3 B♭3).
- Pad LPF sweeps exponentially 700 Hz → 5 kHz across the section.
- 2-bar `riser` (C3→C4) plus a rim roll in the last beat.
- **Hard cut at the L7 onset**: no tail, the riser included.

**S7a Pre-drop (L7 onset → 何)**
- 0-1 beat: `heartbeat` ×2 plus a C1 + C2 drone (dominant pedal) at -26 dBFS.
- @数が: the S2 groove (kick, rim, hats, pizz) re-enters through an "underwater" LPF at 500 Hz, at -6 dB.
- @ではなく: the LPF snaps to 150 Hz for 1 beat.
- Final beat: `reverse_swell` (reverse cymbal) ending exactly at 何.

**S7b DROP (何 → L8)**, F major
- Four-on-the-floor kick; claps on 2 and 4; open hats on offbeats.
- Supersaw pad, LPF 6 kHz, pumping with the kick.
- Sub plus saw bass (polyBLEP saw, LPF 400 Hz, -8 dB under the sub) on 8ths.
- 16th arp; crash on beat 1.
- Answer motif on bells.
- Chords:
  - Fmaj9 = F2 C3 E3 G3 A3
  - C/E = E2 C3 E3 G3
  - Dm9 = D2 C3 E3 F3 A3
  - B♭maj7 = B♭1 F2 A2 D3
- The widest mix of the film.

**S8 Payoff (L8)**
- Kick out for the first 2 beats (だから選ぶ前に): pad plus FM EP only.
- After the needle-lock, on the next beat: soft four-on-the-floor kick, claps on 2 and 4, 16th hats with 54% swing, sub, FM EP with tremolo. The flap clacks and snaps sit on the 16th grid.
- Chords: F (F2 C3 F3 A3) | C/E | B♭maj7 | Gm7 (2 beats) → A7 (2 beats).
- @それだけで: bells double the top line.
- **Tail** (after the L8 voice):
  - drums out;
  - A7sus4 → A7 pad (A2 D3 E3 G3 → A2 C#3 E3 G3), LPF closing 8 kHz → 1.2 kHz;
  - question motif (music box, -24);
  - the `reverse_swell` (of the Dm(add9) chord) peaks on the final sample. Then YouTube's loop resolves the A7 into the t = 0 Dm(add9) and heartbeat, like a downbeat.

### 10.4 Instrument recipes

- **Kick:** phase = 2π∫f with f(t) = 45 + 105·e^(−t/0.03) Hz; amp e^(−t/0.25); click = 2 ms of noise HP 3 kHz at -18 dB; out = tanh(1.6x)/tanh(1.6). Drop version: amp τ 0.32 s, tanh drive 1.9.
- **Clap:** noise bursts at 0 / 9 / 18 ms (each e^(−t/0.006)) plus a tail e^(−t/0.14), band-pass 1.1-4.5 kHz (Butterworth 2nd order, sosfilt), plus a 200 Hz sine body e^(−t/0.05) at -10 dB; 7 ms Haas delay on R; reverb send -12 dB.
- **Rim:** noise BP 2.4 kHz (Q 3) for 25 ms, plus an 820 Hz sine of 30 ms.
- **Hats:** white noise through a 4th-order HP at 7.5 kHz; closed e^(−t/0.025), open e^(−t/0.18); pan ±0.15 (seeded).
- **Shaker:** noise BP 5-9 kHz, 10 ms attack, 60 ms decay, swung 16ths, -28 dBFS.
- **Clock tick/tock:** noise BP 3.2 kHz (Q 8) e^(−t/0.004), plus a sine e^(−t/0.01) at 1.9 kHz (tick) or 2.6 kHz (tock).
- **Sub:** sin + 0.25·sin(2ωt), then tanh(2x); 5 ms attack, 40 ms release, 40 ms glide; LPF 180 Hz; mono.
- **Pizz (Karplus-Strong):** delay N = fs/f; seeded noise burst LPF 3 kHz; loop y[n] = 0.995·0.5·(y[n−N] + y[n−N−1]); amp ×0.8; pan ±0.2.
- **Marimba (modal):** sin(ωt)·e^(−t/0.45) + 0.35·sin(3.93ωt)·e^(−t/0.09) + 0.12·sin(9.54ωt)·e^(−t/0.03), plus a 2 ms mallet noise band-passed at 2f.
- **Music box (FM):** carrier f, modulator 3.5f, index 2.2·e^(−t/0.15); amp e^(−t/1.0); HP 400 Hz; ping-pong delay 0.375 s, fb 0.35, wet 0.3.
- **Pad:** 5 polyBLEP saws per note detuned [−14, −7, 0, +7, +14] cents, panned [−.6, −.3, 0, .3, .6]; 2-pole resonant LPF (Q 0.9) at the cutoff for the section; ADSR 0.35 / 0.2 / 0.8 / 0.9 s; chorus of 2 copies at 12 and 17 ms, modulated ±2 ms at 0.3 Hz. The supersaw (drop) uses 7 saws at ±20 cents and a 30 ms attack.
- **Arp pluck:** saw + 50% square; LPF envelope 5 kHz → 700 Hz (τ 0.09 s); amp τ 0.18 s.
- **Bells:** partials [1, 2, 3.01, 4.2]·f, amps [1, .45, .25, .12], decays [1.2, .7, .4, .25] s.
- **FM EP:** 1:1 FM, index 1.0·e^(−t/0.4) + 0.2; a 14f tine at -24 dB with a 40 ms decay; amp decay 1.6 s; 4.5 Hz tremolo at 15%, anti-phase L/R.
- **Glock:** partials [1, 2.76, 5.40, 8.93], amps [1, .4, .2, .08], decays [.9, .35, .15, .06] s.
- **Reverb:** a synthetic stereo impulse response of independent L/R noise × e^(−t/0.45) (RT60 about 1.4 s), first-order LPF at 6.5 kHz, 18 ms pre-delay, 6 early taps at 11-43 ms, applied with fftconvolve. Sends: pad -10, bells and music box -8, marimba -12, clap -12, SFX -16 dB.

---

## 11. SFX recipes

All SFX: 2-5 ms fades on every edge; DC removal; layered as transient, body and tail; seeded round-robin of ±3% pitch and ±1.5 dB; reverb send -16 dB unless stated. Peak levels are dBFS before the master.

| name | recipe | used for |
|---|---|---|
| tuned_pop | f(t) = f0·(1 + 0.6e^(−t/0.008)); env (1 − e^(−t/0.002))·e^(−t/0.06); + 1 ms click (noise·e^(−t/0.0008), HP 4 kHz, -14 dB); tanh(1.2x); 4 round-robins (±15 cents, τ ±10%); 0.12 s; -22 | card burst ladder, tiles, 「！」, chips, heart pin, suck-in (descending) |
| glass_plink | partials f·[1, 2.32, 4.25, 6.63], amps [1, .5, .25, .12], decays [.5, .25, .12, .06] s; + 1 ms noise tick HP 4 kHz -12 dB. Heavy variant: pitch ×0.7 plus a 120 Hz sine e^(−t/0.04) at -10 dB; -20 | jars (24 chaotic, 6 calm) |
| whoosh | pink noise (Kellet: b=[0.049922035, −0.095993537, 0.050612699, −0.004408786], a=[1, −2.494956002, 2.017265875, −0.5221894]); 2nd-order BP, Q 1.2, centre log-sweep 350→3500 Hz (reversed for retreats and sucks) over D = clamp(0.3 + 0.0004·distance_px, 0.3, 1.2) s, processed in 64-sample blocks with lfilter zi; env sin(π·u)^1.5 with u = (t/D)^0.8; equal-power pan glide in the direction of motion. Big moves add a sub-swoosh (sine 70→40 Hz, env sin(πt/D), -12 dB). -16 big / -22 small | all camera moves, flights, spins |
| swirl_bed | pink noise → BP Q 1.5, centre 300 + 700·v Hz (v = orbitSpeed/1.1, clamped 0-1.3); AM at the card-pass rate (rev/s × N, clamped 4-26 Hz), depth 0.3; pan = 0.5·sin(2π·orbitPhase); gain −34 + 10v. Sampled from __automation at 60 Hz with linear interpolation | L1 and L8 vortex, L4 twins (two instances), L5 spin-up |
| tick | noise BP 3.2 kHz (Q 8) e^(−t/0.004) + a 1.9 kHz sine e^(−t/0.01). Odometer: one per digit pass (≤ 30/s), ending in a clunk (modal 180 + 420 Hz, e^(−t/0.06), -18); -28 | odometers, ring drain, clock |
| card_flip_tick | 2 ms noise HP 3 kHz + a 1.6 kHz sine of 8 ms; +1 semitone per flip; -26 | L1 slot reel |
| lock_click | 2 transients 14 ms apart, each 3 ms of noise through feedback combs (0.9 and 1.4 ms, fb 0.6) + a 900 Hz sine of 20 ms; the second is +3 dB. Heavy: + 70 Hz sine e^(−t/0.08). Unlock: second transient pitch ×1.3; -18 | HUD segments, clue dock, reticle lock (50%) |
| impact_boom | f(t) = 38 + 72e^(−t/0.06), amp e^(−t/0.9); + noise burst LPF 1.5 kHz (50 ms); + crack (noise HP 1.8 kHz, e^(−t/0.025), -8 dB); + a 0.5 s pre-roll reverse crash (HP 4 kHz noise × e^(−t/0.4), reversed, ending at the hit); tanh(2x); reverb send -10. Stamp: + paper thwack (noise BP 350-1400 Hz, e^(−t/0.07)), -8. Zero: -3 dB. Answer: + clap + an Fmaj9 stab (FM EP + supersaw, 4 ms attack, 1.2 s decay), 12 ms Haas widening on the tail only, -6 (the loudest) | 10分の1, ほぼ0, 何で選ぶか |
| impact_small | the impact_boom crack plus thwack, no sub; -18 | 「多い」, tags |
| glass_ding | partials f·[1, 2.76, 5.40, 8.93], amps [1, .5, .25, .12], decays [1.6, .9, .5, .3] s; 4 Hz vibrato ±3 cents on partial 2; ping-pong delay 0.375 s, fb .3, wet .25; f = A5 (880 Hz) or C6 (1046.5 Hz); -20 | after impacts, the L8 winner |
| marimba_hit | the marimba voice with a single note; -20 | left buys (sad), card picks |
| glock_gliss | glock voice, 10 notes within 0.12 s up the pentatonic from the row root; rows +1.5 dB each; -22 | right buys (3 rows) |
| heartbeat | lub: 55 Hz sine, 5 ms attack, τ 0.12 + 30 Hz sine at -6 dB, LPF 200 Hz; dub at +0.17 s, -4 dB; -18 | t = 0, L1, L7 pre-drop |
| room_tone | pink noise LPF 3 kHz, -54, with a ±1 dB drift at 0.1 Hz | under every silence |
| freeze_shutter | 2 ms click + a 40 ms comb ring (2.4 kHz, fb 0.7); -16 | それ, ところが |
| granular_freeze (bus process) | capture the music bus from t_f − 0.17 to t_f − 0.05 s (120 ms); loop it with 40 ms Hann crossfades; LPF 1.5 kHz; -8 dB; hold 1 beat, then fade over 1.2 s | time-stop at それ |
| tape_stop (bus process) | rate r(u) = (1 − u/0.45)^1.6 for u ∈ [0, 0.45], starting at onset − 0.25; read position = cumsum(r)/fs; np.interp per channel; block-wise LPF sweep 12 kHz → 400 Hz; then mute (room tone only) for 1 beat; + a 70 Hz thud e^(−t/0.1) at the end, -14 | ところが |
| scribble | noise BP 3 kHz (Q 2) × \|sin(2π·28t)\| with ±15% seeded rate jitter; duration = the DrawSVG duration; ends with a 10 ms HP flick; -20 | strikes |
| crack_shatter | crack: 3 clicks within 80 ms (3 ms noise, HP 3 kHz) + a 1.2 kHz ring of 60 ms. Shatter: 9 glass_plinks at seeded D6-D7 pentatonic pitches spread over 0.25 s + a noise swish HP 2 kHz, 0.3 s; -16 | verdict pill (L5) |
| coin_spin | ticks of 2 ms (BP 4 kHz) at a rate decaying 30 → 6 Hz over 0.5 s; -26 | the 0 spin |
| step | 60 ms noise LPF 700 Hz + a 95 Hz sine τ 0.04; on 8ths; alternating pan ±0.3; velocity .7-1 (seeded); -30 | pawns |
| ping_stop | sine G6 (left) or B6 (right), 8 ms attack, 150 ms decay, + a 2× partial at -12 dB; -24 | stoppers |
| zip_line | 30 ms of white noise HP 3 kHz through a BP sweeping 6 → 2 kHz; the sweep frequencies ×2^(n/12) for the n-th line; -24 | the 15 comparison lines |
| rubber_twang | sine gliding 300 → 700 → 250 Hz over 0.4 s with 7 Hz vibrato ±40 Hz; env sin(πt/T); -24 | the knot tightening |
| ratchet | 1 ms impulses → BP 3.2 kHz (Q 8) → comb (1.1 ms, fb .5); one click per 15° of needle rotation from __automation.compassRate, clamped 4-32 Hz; pitch ×(rate/8)^0.3; -24 | the compass |
| needle_lock | 1 ms click + modal ring (1200 / 2950 / 5100 Hz, decays 80 / 40 / 20 ms) + a 120 Hz thunk of 60 ms + reverb send -12; -10 (the heaviest click) | 一つだけ |
| axis_zing | polyBLEP saw, exponential glide 200 → 1600 Hz over 0.35 s, through a LPF tracking 3× the pitch; + two sines at the end pitch ±7 cents, decay 0.4 s; -20 | the ruler growing |
| flip_tag | per flap: 2 ms noise HP 2 kHz + a 1.4 kHz sine of 6 ms + a 400 Hz body τ 15 ms; 3 flaps 60 ms apart, the last +4 dB; -20 | ？ → 顔 → 優しさ |
| snap_pluck | the Karplus-Strong voice (damping 0.996, 0.15 s decay) + a 1 ms click; -20 | ranking snaps |
| plinko_ping | sine on a chord-scale note (octaves 5-6), τ 0.09, + a 1 ms click; pan = (x − 540)/540·0.7; only on first peg contact and landing, at most 1 per 32nd per side; -26 | the Galton fall |
| reticle | whirr: 600 Hz sine AM at 18 Hz, -30, while hunting; miss: sine 500 → 380 Hz, 60 ms, -26 | L4 |
| dial_bells | 7 bell-voice notes ascending the D minor pentatonic D5 … D6, 0.11 s apart; -24 | the day dial |
| heart_fill | sine glide 300 → 700 Hz (left: → 520 Hz and shorter) with 7 Hz vibrato + 8 tuned bubbles (1-2 kHz, seeded); the left ends on E5+F5, the right on F5+A5; droop: sine 300 → 190 Hz over 0.6 s at -26; -24 | L4 hearts |
| question_ping | music box D5 → E6 (2 notes, 16th); -24 | tease bubbles |
| confetti_pop | 6 micro-ticks (1 ms noise HP 5 kHz) within 80 ms + a tuned_pop at E6; -26 | bubble exit |
| riser | noise BP sweeping 400 → 7000 Hz + a 5-voice supersaw gliding up one octave over the section length; amp (t/T)^2; ends exactly on the target anchor with no tail; -18 peak | S3, S4, S6 |
| reverse_swell | render the next section's first chord, convolve it with the 1.4 s IR, reverse it, keep the last L s (L = 1 beat or what remains); ends on the anchor; -20 | into L2, into 何, the loop tail |
| shimmer | 6 sines on chord tones in octaves 6-7, seeded phases, 9 Hz tremolo depth .4, 0.2 s attack, 0.8 s decay; alternate voices hard L/R at 70%; -24 | spotlight, glowing dots, ring complete |

**Density cap**
- At most 3 foreground SFX within 60 ms, except deliberate rolls.
- Priority: impact > whoosh > lock and needle > pop > tick.
- Impacts go only in voice gaps or exactly on their hit word.

---

## 12. Voice, mix, master

**Voice**
- HP 80 Hz; dynamic de-ess at 6-8 kHz (-4 dB).
- 3:1 compression; target about -16 LUFS short-term.
- Whispered line 1: +5 dB, 3:1 compression, and an 8%-wet 0.6 s plate (a short IR) so it is as present as the normal lines.

**Ducking**
- A VAD envelope from the narration (20 ms RMS, threshold -40 dBFS, 30 ms look-ahead).
- Music bus: -9 dB while the voice is active (attack 20 ms, release 250 ms).
- The music's 1-4 kHz band (Linkwitz-Riley 4th-order splits at 1 k and 4 k) ducks a further -4 dB.
- Under the L1 whisper, the music bus drops another -6 dB.
- In the gaps between lines the music swells +2 dB, so each transition breathes.
- SFX bus: -4 dB under voice, except impacts, tape_stop, granular_freeze and needle_lock.

**Sidechain:** each kick drives the pad, bass and arp with a precomputed gain curve g = 1 − 0.45·e^(−t/0.12) (about -5 dB, about 140 ms recovery).

**EQ:** HP 120 Hz on everything except kick, sub, booms and heartbeat; -3 dB at 2.5-4 kHz on pads and arps; HP 30 Hz on every bus.

**Music bus glue:** 2:1, threshold -16 dB, attack 10 ms, release 120 ms, then tanh(1.1x) tape saturation and a high shelf of -1.5 dB at 9 kHz.

**Master**
1. Sum the buses, HP 28 Hz.
2. RMS compressor 2:1 (30 / 200 ms).
3. Measure BS.1770-4 integrated loudness (pyloudnorm, or our own K-weighting in scipy biquads) and gain to -14.0 LUFS.
4. 4× oversampled true-peak limiter (resample_poly): 5 ms look-ahead, 50 ms release, ceiling -1.2 dBFS on the oversampled signal.
5. Re-measure: integrated must be -14 ±0.5 LUFS and true peak ≤ -1.0 dBTP. Iterate once if not.

**Levels**
- Music bed about -26 LUFS under voice and about -20 LUFS in gaps.
- Micro SFX -30 to -24; mid SFX -22 to -16; impacts -10 to -6 (pre-master).

---

## 13. Loop ending (picture and sound)

**Picture**
- The state at T equals frame 0: phone with #B, 12 faint cards at φ(0) + m and ω0 0.15 rev/s, きみ with dot eyes looking up, HUD at 60% (ring empty, ?, なぜ選べない？), camera at identity with drift phase 0, vignette 70%, no text.
- The last 0.5 s of the orbit is linear at ω0, so velocity is continuous across the seam.
- Every oscillator period divides T.

**Sound**
- t = 0 starts at full level with the heartbeat "lub", the Dm(add9) drone and the pad at sustain. No fade-in.
- The file ends on the A7 tail with the reverse swell peaking on its last sample. No fade-out to silence.
- Render the score as a loop: reverb and delay tails that spill past T are added onto the start (samples 0 … 1.5 s), with a 15 ms crossfade at the seam.
- The total length is a whole number of beats on the S8 grid.

---

## 14. Quality bars (all must pass before upload)

**Picture**
1. Fonts: `document.fonts.check` is true for every face; no fallback or tofu in sampled frames 0, 1, 60, and the first frame of every line; Dela coverage check passed.
2. Red lint passes. The first red pixel appears at the 何 onset; no red appears after the docking flight completes.
3. Frame 0 versus the frame at T (excluding the grain layer): mean absolute difference < 0.5/255. The orbit velocity matches across the seam.
4. Determinism: rendering frames 0, 900 and 2400 twice gives byte-identical PNGs.
5. No static: for every 48-frame window (0.8 s), at least 0.3% of pixels change by more than 2/255.
6. Every line onset has a visual impact frame within ±1 frame; every transition lands on its onset.
7. At most 2 display-text elements plus caption plus HUD on screen at any instant. In-world display words stay readable for at least 1.2 s; numbers hold for at least 0.6 s.
8. Safe zones: no caption pixel outside x 80-940 or y 1336-1490; nothing important at x > 930 below y 1000; nothing below y 1500. Captions never overlap stage objects brighter than #8F98C9 without their outline.
9. Captions: every page holds at least 0.9 s; no orphan particles or 。; no caption in the final 0.8 s; numerals in captions match the on-screen digits; red only on 何で選ぶか.
10. Clarity test (sound off, first watch): a 12-year-old can say (a) 24 jars attracted more people but far fewer bought (3 gold vs 30 gold); (b) people choosing from 24 were less satisfied; (c) when lots of experiments are averaged, the needle sits at 0; (d) the answer is the red word 「何で選ぶか」; (e) picking one criterion turns the swirl into a ranking.
11. Motion: only the listed eases are used; no straight-line travel except steady orbits; camera overshoot ≤ 2%; roll ≤ 4° while in-world text is visible; shake only on the 3 impacts and the tag stamps.
12. Strokes are at least 3 px on screen at every zoom; `vector-effect: non-scaling-stroke` on the grid, the number line, the ruler ticks and the thread-like lines.
13. Motion blur is present in every `__blurWindows` span and nowhere else; no strobing on the fast orbits (trails on above 0.5 rev/s).
14. No brands, no app UI clones, no logos. Cards show only placeholder bars. Source tags appear on L2-L6.

**Sound**
15. Loudness -14 ±0.5 LUFS integrated; true peak ≤ -1.0 dBTP after 4× oversampling.
16. Voice intelligibility: music is at least 9 dB under the voice in every voiced 400 ms window; the whisper line is judged as present as line 2.
17. Every line onset lands on a beat of `beats.json` (|Δ| < 5 ms); 何 is a downbeat; the 十分の一, ほぼゼロ and 一つだけ hits are within 62 ms of their anchors.
18. No clicks or DC: every note and SFX has 2-5 ms edge fades; DC offset < 0.001; no inter-sample overs.
19. No more than 3 foreground SFX within 60 ms except the rolls; each impact is unmistakably the loudest moment of its line; the answer hit is the loudest of the film.
20. Leitmotifs audible: the question motif in L1, after ほぼゼロ and in the tail; the answer motif on the drop; the chaos run (L2) against the order run (L8).
21. Silence is never digital: room tone under the freeze, the tape-stop gap and the pre-drop.
22. The loop sounds continuous: the A7 tail resolves into the t = 0 heartbeat and Dm, with no dry restart (wrap-around tails present).

**Delivery**
23. 1080x1920, 60 fps, H.264 CRF 14, preset slow, tune animation, yuv420p, BT.709 tagged; AAC 320 kbps, 48 kHz.
24. Upload with the title 「選択肢が多いと、なぜ選べないのか」. Optional pinned comment: 「あなたは 顔派？ 優しさ派？」 (the engagement prompt lives outside the picture to keep the frame clean).

---

## 15. Build order (about 2 hours, in priority order)

**Part 1 (core)**
1. Fonts, palette tokens, camera rig, timeline, the `hit()` export and the tempo-map solver.
2. The orbit engine (§7.3), the profile card symbol and the phone, which give L1 and the loop.
3. HUD, captions and tease bubble.

**Part 2 (scenes)**
4. L2-L3: turntable, jars, odometer, pawns, 100-dot grids, stamp.
5. L4: twins, reticle, day dial, hearts.
6. L5: tile zoom, sunflower, Galton board, shatter.
7. L6-L8: hexagon, compass, answer slab, ruler and ranking, loop tail.

**Part 3 (sound and finish)**
8. Synth: instruments, then SFX, then mix and master.
9. Render, then the checklist (§14).

**If time runs short, cut first** (the story survives without them):
- the L4 thought bubble;
- the coin spin on 0;
- the ghost swirl behind 数が多いから.
