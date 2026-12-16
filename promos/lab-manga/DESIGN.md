# lab-manga — D「マンガのコマ割り」

Concept: the hook is told as one page of a gag manga. Panels slam onto a paper page on the beat and the camera reads them in
Japanese order (top → bottom, right → left). The page overloads with faces, cracks and falls apart; a hard cut to an empty
white panel and silence on 「それ、」; then a monkey (the channel's 猿, original ink drawing) tears through the panel border on
a red speed-line burst and shouts 「あなたのせいじゃない。」. The page turns (right-to-left book, so the left edge lifts) onto
a black page: 「じゃあ、なにのせい？」 + a silhouette with glinting eyes + 「つづく→」.

## Beat sheet (120 BPM, B = 0.5 s, grid 1/8 = 0.125 s)
| t (s) | picture | sound |
|---|---|---|
| 0.000 | P1 eye close-up already landed: squash settle, shake, focus lines | crash + orch hit Em + kick + taiko |
| 0.30–0.60 | caption box 「アプリにいい人が／多すぎて、」 types in | — |
| 0.25 / 0.50 / 0.75 | faces reflected in the iris multiply (grid zooms out stepwise) | tiny pops |
| 0.875 | shock: pupil shrinks, gloom lines drop, iris trembles | 「ガーン」 brass stinger |
| 1.000 | P2 (hand + phone) slams in from the lower left; camera pans down | slam + orch hit C |
| 1.00–1.375 | feed on the phone scrolls faster and faster | ratchet ticks |
| 1.375 | faces burst out of the screen, focus lines, 「ズラァッ」 lettering slams; 2-frame negative flash; 「多すぎて」 turns red | crash + orch hit + pop cascade |
| 2.000 | P3 (protagonist, spiral eyes, sweat) slams in bottom right; camera pans | slam + orch hit A |
| 2.07 | hero slab 「だれも」 | — |
| 2.25 | 「ぐるぐる」 lettering orbits the head | slide whistle wobble |
| 2.375 | 「選べない。」 stamps + red brush underline; P4 (hesitating thumb) slams | stamp |
| 2.50 / 2.625 / 2.75 | three mini face panels slam over the page; camera pulls back to the whole page | rising orch stabs + snare roll + riser |
| 2.875 | cracks run across the page | crack |
| 3.000 | page collapses: panels tumble, letters fall, debris; negative flash | taiko + orch hit (B) + crash + rip; guitar dive-bomb |
| 3.4375 | HARD CUT: one empty white panel, 「それ、」 caption | total silence |
| 3.625 / 3.75 / 3.875 | 「…」 dots appear one by one in a balloon; 「シーン…」 (the manga sound of silence) fades in | soft pen taps |
| 4.000 | 「ミシッ」, panel border trembles, small crack | creak; reverse cymbal 3.8→4.25 |
| 4.250 | FRAME BREAK: monkey bursts through the top border, red panel + black speed lines, jagged balloon 「あなたの／せいじゃない。」 | huge hit: taiko + kick + orch hit C + crash + wood crack; chorus |
| 4.25–5.07 | balloon pulses on 8ths, monkey bobs, lines flicker | chorus (C → D), mids carved for the voice |
| 5.07–5.33 | page curl from the bottom-left corner to the right | page flip + drum fill |
| 5.25 | black page: caption 「じゃあ、なにのせい？」 | — |
| 5.352 | caption 「試食のジャムを、」: the shared vo.wav already starts vox-jam line 2 here, so it is subtitled | (voice) |
| 5.500 | 「つづく→」 slams, silhouette eyes glint | stinger B7 (unresolved) + stamp |

## Palette
paper #F4F0E6 · ink #161414 · paper back #E6DFCE · accent hot red #FF2D3F (only accent) · next page #121010

## Type
- Caption boxes (narration): Noto Serif JP 900, black on white box, 6 px ink border, hard ink offset shadow.
- Hero slab 「だれも選べない。」: Dela Gothic One, white on ink slab, red offset.
- Balloon: Dela Gothic One 112–124 px ink.
- Onomatopoeia: Reggae One (ズラァッ, red fill + ink stroke + white outer stroke), Potta One (ぐるぐる, ミシッ), Klee One (シーン…).
- つづく→: Reggae One red.

## Components
paper page (fibre texture + grain), panel(poly) with clip + ink border + slam, gradation screentone (real dot growth),
focus lines (3 flicker variants), face icons (6 hair types, normal + inverted for reflections), eye, phone + hand,
protagonist head (spiral eyes), thumb panel, monkey, jagged balloon, oval balloon, caption box, page curl (fold line
math: clip-path on the page + reflected flap), black next page with silhouette.

## Camera
World transform (cx, cy, scale, roll) + decaying shakes. P1 s 1.45→1.6, P2 s 1.3, P3 s 1.5, overview s 1.0, white panel
s 1.0→1.06, frame break punch s 1.0→1.12 with overshoot.

## Music (anime-OP synth rock, E minor, 120 BPM, 3 bars)
Bar 1 Em → C, bar 2 A → B (stabs rising, snare roll + riser) → collapse hit + dive bomb → full stop at 3.4375,
bar 3 reverse cymbal → hit on 4.25 (pushed downbeat) → chorus C → D → drum fill → B7 stinger at 5.5 ringing to 6.0.
Instruments: distorted saw power chords (double-tracked L/R), saw bass + sub, kick, snare+clap with room, 16th hats,
crash, taiko, orchestra hit (brass + strings + timpani + noise). 1–5 kHz carved while the voice speaks.

## SFX (new recipes in sound.py)
panel_slam (whoosh pre-roll + paper/wood thwack), gaan (comic brass shock), pop_cascade, zura (metallic swipe),
slide_whistle, stamp, page_rip, debris, pen_tap, creak, frame_break, page_flip, glint.
