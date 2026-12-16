# lab-swipe — B「スワイプPOV」 (6.0 s, 120 BPM, 3 bars)

## Concept
The screen IS the app. First-person: your own thumb swipes an original (unnamed) dating app late at night (23:47).
Every face is "相性 96–99%". The faster you swipe, the more "残り" grows. The stack explodes into an endless mosaic,
notifications pile up, your thumb taps cell after cell and commits to none. それ、= the app freezes (glitch, dim).
Then the app itself speaks in a system modal: あなたのせいじゃない。 — and a mystery notification asks じゃあ、なにのせい？

## Beat sheet (s)
| t | picture | sound |
|---|---|---|
| 0.00 | card #0 (ミオ) already dragged left by the thumb; counter 残り 1,284人 | Dm9 lo-fi EP + 808 + vinyl |
| 0.35 | caption bar rises; chars pop on the voice | |
| 0.50 | swipe L (1/4) | pluck A4 + swish, ✕ button pulse, counter rolls UP |
| 0.75 / 1.00 / 1.25 | swipes R / L / L (8ths) | plucks C5 D5 C5, clap on 1.0 |
| 1.375–1.875 | swipes on 16ths during 多すぎて (R L L R L) | plucks D5 F5 G5 A5 C6, hats 16ths |
| 2.00 | ZOOM-OUT: the card is one cell of a mosaic (≈200 cards), speed lines, flash, glitch | drop: Bbmaj7 future-bass stab + D6 + riffle + sub boom |
| 2.07–3.35 | caption だれも選べない。; notifications pile (8ths→16ths); thumb taps a cell, lets go, taps another (indecision); counter 9,999+ red; UI jitters, cells re-shuffle | supersaw pump, triplet hat rolls, riser, notif blips in key, glitch bursts |
| 3.4375 | FREEZE: everything stops, displacement + RGB split, glitch bars, dim + desaturate, hero 「それ、」 | glitch stutter + tape stop -> silence (vinyl only) |
| 3.875 / 4.00 | micro glitch; app logo appears and beats once | glitch tick, heartbeat thump |
| 4.25 | logo blooms into a system modal; warm glow, bokeh; thumb lets go | Fmaj9 bloom + soft clap + shimmer |
| 4.25–5.07 | 「あなたの／せいじゃない。」 chars pop on the voice; highlighter draws under せいじゃない | sparse lo-fi beat, clap 5.0 (button pulses) |
| 5.125 | dark notification drops in: ？？？「じゃあ、なにのせい？」 + typing dots | message chime A5→D6, hats, 808 glide up |
| 5.25–6.00 | typing dots, ？ pulses, slight push-in | reverse A7sus4 swell to 6.0 |

## Palette
app bg #FFF3EE→#F4EEFF→#EEF4FF, blobs #FFB3C7 #C7B5FF #A8F0DC; brand gradient #FF5C8A→#8C5CFF; ink #1E1530; sub #8A7FA8;
like #FF4F7B; nope #7C8BB0; freeze dim rgba(12,8,24,.62); glitch #29E0FF / #FF2B6B; modal #FFFFFF→#FFF4F7; warm glow #FFC2A8/#FF8FB1;
tease banner rgba(26,20,44,.94).

## Type
Captions: frosted dark glass bar (narrator layer) Noto Sans JP 900 66–78 px, karaoke brighten, emphasis words in gradient.
UI: Noto Sans JP 500/700/900, Inter (ages, time), Space Grotesk 700 (odometer numerals). Hero: Noto Sans JP 900 112–210 px.

## Components
card stack (12 DOM cards: SVG portrait = bg + person layers, parallax inside the card, compat ring, いいかも／また今度 stamps, tint),
thumb (SVG, pivots from off-screen bottom-right, press/lift shadow, touch ripples), odometer counter, action buttons, notifications stack,
mosaic (one SVG, <use> of 16 portrait cells), glitch SVG filter (turbulence-quantized displacement + RGB split), system modal, tease banner.

## Camera
World camera (pure function): 1.0 until 2.0, expo zoom-out to 0.17, then slow scroll + roll; frozen at 3.4375; screen push-in 1→1.035 during
the freeze; thumb exits at 4.25; small push toward the banner at the end.
