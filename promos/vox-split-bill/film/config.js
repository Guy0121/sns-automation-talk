// vox-split-bill — film config for the shared E engine (ミニチュア3D). ALL film-specific settings live here; never edit promos/studio/engine/e.
// Reference: promos/studio/engine/e/API.md (§Config lists every key with its default). Worked example: promos/kit-demo-e/film/config.js.
// Exact reproduction of a published film with this file: promos/kit-regress-e/film/config.js (vox-obey).
// Every key is optional; delete what you do not change. Colours are '#RRGGBB' strings.
window.FILM = {
  title: 'TODO 問いのタイトル',

  // ---- islands: the stage. Default = the ring of 6 islands used by vox-loss and vox-obey (centre 0,0,-30, radius 30; each island's
  // front camera looks inward, so the others float behind). Keep the ring unless the story needs fewer/more places.
  //   name, x, y, z (world units; the hero is ~2.4 tall), r (radius 3..10), yaw (deg: direction its front camera looks FROM),
  //   cliff: coral | orange | pink | sunny | teal | sky (+ FILM.cliffs), top: grass | plaza | wood | check | rings | stone,
  //   trees / bushes (counts; default from r), sets: built-in set pieces fence | planters | lamps | desks | college (API.md §Set pieces)
  islands: [
    { name: 'plaza', x: 0, y: 0, z: 0, r: 8.5, yaw: 0, cliff: 'coral', top: 'plaza', sets: [{ kind: 'fence', gap: 50 }, { kind: 'planters' }, { kind: 'lamps' }] },
    { name: 'class', x: 26, y: 3, z: -15, r: 9, yaw: 60, cliff: 'orange', top: 'wood', trees: 6, sets: [{ kind: 'desks' }, { kind: 'college' }] },
    { name: 'market', x: 26, y: -1, z: -45, r: 8.5, yaw: 120, cliff: 'pink', top: 'check' },
    { name: 'stage', x: 0, y: 2, z: -60, r: 7.5, yaw: 180, cliff: 'sunny', top: 'rings' },
    { name: 'scale', x: -26, y: 4, z: -45, r: 9.5, yaw: 240, cliff: 'teal', top: 'stone' },
    { name: 'tiny', x: -38, y: 1.5, z: -46.2, r: 3.2, yaw: 240, cliff: 'sky', top: 'grass', trees: 1, bushes: 2 },
  ],
  // island of each line (8 lines). Tour one way round the ring (ぐるぐる) and come home on the last line (the loop).
  lineIslands: ['plaza', 'class', 'market', 'stage', 'scale', 'tiny', 'scale', 'plaza'],

  // ---- the hero (always drawn at home; scenes change him with W.hero.override / W.beats.hero). false = no hero.
  //   look: body / skin / hair colours, style 1..3 (hair), s (size, 1.55), sprout (leaf on his head), coat / glasses / headset (props)
  hero: { island: 'plaza', u: 0, v: 0, yaw: 0, look: { body: '#FF5A5F', skin: '#FFE0C6', hair: '#2B2440', style: 1, s: 1.55, sprout: true } },
  // panel: { at: [-1.0, 0, 0.82], n: 30 },   // optional: vox-obey's 30-button console in front of the hero (W.panel)

  // ---- frame 0 AND the last frame (the loop). Default = close and low on the hero. yaw/pitch deg, d distance, t* target, f focal px.
  cam0: { yaw: -8, pitch: 12, d: 8.4, f: 1750, tx: 0, ty: 1.45, tz: 0, roll: 0 },

  // ---- palette overrides (any key of W.PAL; API.md §Palette), crowd colours, extra cliff colours
  palette: {
    // skyTop: '#5DBEFF', skyMid: '#B4E6FF', skyBot: '#FFD9EE', grass: '#7EE0B5', hero: '#FF5A5F', navy: '#23234A',
  },
  // bodies: ['#5CC8FF', '#A68BFF', ...],   skins: [...],   hairs: [...],   cliffs: { mint: ['#9FF0C8', '#5FD6A0'] },

  // ---- captions: FILM.captions[i] = pages of line i (0-based); page = rows; row = { t: shown text, src: narration substring it reads
  // (default t; null = shares the previous row's span), size: px (60-132; the key word of the line 90-132), hi: [substrings in coral] }.
  // Shown text may use digits for kanji numbers (t: '3人に2人', src: '三人に二人'). A line left out gets automatic pages (drafts only).
  // Example (vox-obey line 1):
  //   [[{ t: 'あなたも、', size: 66 }, { t: '白衣の人に頼まれたら、', size: 66, hi: ['白衣の人'] }],
  //    [{ t: 'たぶん', size: 62 }, { t: '最後のボタンまで押す。', size: 82, hi: ['最後のボタン'] }]],
  captions: [
    // line 1 …, line 2 …, (one entry per line)
  ],
  caption: { y: 232, ink: '#23234A', hi: '#FF4F5E' },     // card top (px) and colours

  // ---- sources (one at a time, bottom-left pill). from/to = lines (1-based) during which it shows.
  sources: [
    // { text: 'Author (2011)', from: 2, to: 3 },
  ],
  // every kanji your scenes DRAW on the canvas (3D words, tags) that is not in the narration/captions: preload here
  glyphs: '',

  // ---- music skeleton (score: ../sound.py PLAN). The preset's line map gives intro (L1) -> groove (L2) -> groove2 (L3) [-> build (L4)
  // -> full (L5) for "bright"]. These cues add the story turns; a scene that emits the same cue (S.cue) within ±0.75 s wins.
  //   { cue, line (1-based), word (optional keyword of that line), at (s offset), edge: 'start' | 'end', div (grid: 4 = 16th, 2 = 8th, 1 = beat) }
  music: [
    { cue: 'stop', line: 6, at: -0.06 },                    // the twist line opens in silence (ところが / でも)
    { cue: 'break', line: 6, at: 0.75, div: 2 },            // tense half-time under the twist (word: '<twist keyword>')
    { cue: 'riser', line: 6, edge: 'end', at: -1.6, div: 2 }, // ~1.6 s riser into the answer
    { cue: 'stop', line: 7, at: -0.08 },                    // つまり答えは… in silence
    { cue: 'drop', line: 7, at: 0.9 },                      // THE big drop on the answer word (set word: '<answer keyword>')
    { cue: 'answer', line: 7, at: 0.9 },                    // informational (same time as the drop)
    { cue: 'outro', line: 8, at: -0.25, div: 2 },           // gentle tail that loops into the whisper intro
  ],

  // ---- camera on lines no scene claims (whip to the line's island, slow orbit, a soft pop per phrase), post-processing knobs
  idle: { dyaw: 16, pitch: 27, whip: 0.6, rate: 7, accents: true },
  post: { grain: 0.045, vignette: 0.22, focusY: 960, focusHalf: 400 },
};
