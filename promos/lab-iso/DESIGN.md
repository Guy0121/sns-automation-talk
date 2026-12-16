# lab-iso — E「ミニチュア3D」 (rotating miniature world, macro → micro)

## Concept
A bright toy diorama floating in a pastel sky, rendered with a small hand-written 3D engine (canvas inside S.frame):
yaw + pitch + roll camera, perspective, painter's sort, flat/toon shading from one fixed light, contact shadows,
tilt-shift blur top and bottom, film grain. The protagonist stands on a podium in the middle of a tiled plaza. The app
"spawns" candidates: tiny peg people pop out of the floor in beat-synced waves until the plaza is a dense pattern. A
roulette arrow over the protagonist spins and cannot pick anyone. Time freezes on 「それ、」: the world goes grey, the
camera cuts to a low hero close-up (dolly-zoom), only the protagonist keeps colour and moves. On 「あなたのせいじゃない」
colour flows back out of him and toy letter blocks rise out of the floor one per 1/8 beat. Tease: a floor tile opens
like a trapdoor, a giant 3D 「？」 springs out, label 「じゃあ、なにのせい？」.

## Beat sheet (s)
| t | picture | sound |
|---|---|---|
| 0.00–0.60 | camera punches down through a ring of foreground clouds (pitch 76°→38°, roll −16°→0) onto the island | down-whoosh, pluck arp starts |
| 0.375 | phone screen flashes, sky-blue ping ring runs over the floor | glass ping |
| 0.5 / 1.0 / 1.25 / 1.5 / 1.75 / 2.0 | 6 crowd waves (4, 8, 12, 16, 20, 24 people), each wave pops on 1/8-beat steps, hearts float up, camera zoom punch | each wave = ascending tuned pops (G major pent.), clap on 2 & 4 |
| 2.07–2.9 | camera spirals up to top-down, crowd becomes a dot pattern; roulette arrow pops above the protagonist | glock gliss up, riser, 8th supersaw stabs |
| 2.25–3.375 | reticle jumps between candidates (16ths, then 32nds), arrow spins to each, target hops | ratchet tick per jump, pitch climbs; snare roll |
| 3.4375 | FREEZE: white flash, grey world, hard cut to low hero close-up, AF brackets lock on the protagonist, 「それ、」 | tape-stop + filter down, shutter + glass ting + sub drop |
| 3.44–4.25 | dolly-zoom push; frozen hearts and dust in mid air; only the protagonist moves (glances left, right, at camera, blinks) | near-silence: room air, soft pips on glances, reverse swell into 4.25 |
| 4.25 | colour wave ring from the protagonist, confetti burst behind him, face turns relieved (^ ^), camera cranes up/back | DROP: Gmaj9 supersaw + kick + clap, sidechain pump |
| 4.25–5.06 | 10 letter blocks + 「。」 ball rise one per 1/8-beat step (rhythm x x x . x x x . x x x .) | chord chop per block, stone thunk |
| 5.07–5.4 | camera whips up/around | whoosh |
| 5.125 / 5.1875 | tile trapdoor opens with light / giant 3D 「？」 springs out, people near it hop away | clack / boing |
| 5.3125–6.0 | label 「じゃあ、なにのせい？」 floats, ？ wobbles | question glock (D5→E6), D9sus4 + reverse cymbal to the cut |

## Palette
sky #6CC6FF → #BDEBFF → #FFDDF0, sun #FFF3C4; grass #7EE0B5; tiles #EFFCF5 / #DDF6EA, grout #B5E6CF;
cliff coral #FF8B73 / #F06F5C; rock lilac #B49CF5; podium sunshine #FFD23F + lilac #A68BFF; protagonist coral #FF5A5F;
crowd sky #5CC8FF, lilac #A68BFF, sunshine #FFC83D, mint #2FC79B, pink #FF8CC6, orange #FF9F45, blue #5B78FF, teal #29B6C6, white #F6F3FF;
ink/navy #23234A. Shadows tint toward lilac; freeze = desaturated with a cool tint.

## Type
Captions: Zen Maru Gothic 900, navy on a white rounded card with soft shadow; keywords coral. Per-character drop-in.
「それ、」: Zen Maru Gothic 900 168 px white with navy layered shadow. Blocks: Dela Gothic One (せいじゃない) and
M PLUS Rounded 1c 900 (あなたの) printed on the front faces with a true affine mapping. 「？」: Dela Gothic One, layered extrusion.

## Music
Bright future-bass / synth-pop, G major, 120 BPM, 3 bars. Bar 1: Cmaj9 → D6, 16th pluck arp, light four-on-floor, claps on 2/4,
shaker. Bar 2: Bm7 → Em9, 8th supersaw stabs with pump, snare roll 16ths → 32nds, riser, stop at 3.4375 (tape-stop).
Freeze: air + one glassy note + reverse Gmaj9 swell. Bar 3: Gmaj9 drop at 4.25 with a chord chop per block → D9sus4 tease, reverse cymbal to 6.0.
Low end shelved about −6 dB below 100 Hz for phone speakers. Custom SFX in sound.py: bub, app_ping, spin_up, sel, freeze_hit, af_lock, glance, bloom, block, trapdoor, boing.

## Camera
Keyframed yaw/pitch/distance/target/focal + continuous orbit term (34°/s, accelerating 240° in the spiral), beat zoom punches on waves,
roll kicks on roulette jumps, shake on the freeze / drop / ？. Hard cut at 3.4375; dolly-zoom (d 4.8→7.4, f 1800→2775) through the freeze.
