// vox-sunk — film config for the shared E engine (ミニチュア3D). ALL film-specific settings live here; never edit promos/studio/engine/e.
// Reference: promos/studio/engine/e/API.md (§Config lists every key with its default). Worked example: promos/kit-demo-e/film/config.js.
// Exact reproduction of a published film with this file: promos/kit-regress-e/film/config.js (vox-obey).
// Every key is optional; delete what you do not change. Colours are '#RRGGBB' strings.
window.FILM = {
  title: '元を取ろうとして、なぜ損を重ねるのか',

  // ---- islands: the stage. Default = the ring of 6 islands used by vox-loss and vox-obey (centre 0,0,-30, radius 30; each island's
  // front camera looks inward, so the others float behind). Keep the ring unless the story needs fewer/more places.
  //   name, x, y, z (world units; the hero is ~2.4 tall), r (radius 3..10), yaw (deg: direction its front camera looks FROM),
  //   cliff: coral | orange | pink | sunny | teal | sky (+ FILM.cliffs), top: grass | plaza | wood | check | rings | stone,
  //   trees / bushes (counts; default from r), sets: built-in set pieces fence | planters | lamps | desks | college (API.md §Set pieces)
  islands: [
    // plaza = the buffet corner (counter, plate stacks: set piece 'buffet' in props.js); class = the small theatre (stage built in s2)
    { name: 'plaza', x: 0, y: 0, z: 0, r: 8.5, yaw: 0, cliff: 'coral', top: 'plaza', sets: [{ kind: 'fence', gap: 50 }, { kind: 'lamps' }, { kind: 'buffet' }] },
    { name: 'class', x: 26, y: 3, z: -15, r: 9, yaw: 60, cliff: 'orange', top: 'wood', trees: 0, bushes: 1, sets: [] },
    { name: 'market', x: 26, y: -1, z: -45, r: 8.5, yaw: 120, cliff: 'pink', top: 'check', trees: 1, bushes: 2 },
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
  cam0: { yaw: -8, pitch: 12, d: 8.4, f: 1750, tx: 0.55, ty: 1.45, tz: 0, roll: 0 },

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
    // L1 (whisper)
    [[{ t: 'もう苦しいのに、', size: 72 }, { t: '元を取ろうと、', size: 100, hi: ['元を取ろう'] }],
      [{ t: 'まだ食べ放題の', size: 84, hi: ['食べ放題'] }, { t: '皿を取っていませんか。', size: 76 }]],
    // L2
    [[{ t: '劇場の年間チケットを、', size: 78, hi: ['チケット'] }],
      [{ t: '三つの値段の', size: 96, hi: ['三つ'] }, { t: 'どれかで、', size: 72 }],
      [{ t: 'ランダムに', size: 104, hi: ['ランダム'] }, { t: '売った実験が', size: 80, hi: ['実験'] }, { t: 'ありました。', size: 64 }]],
    // L3
    [[{ t: '割引なしで', size: 98, hi: ['割引なし'] }, { t: '買った人のほうが、', size: 72 }],
      [{ t: 'そのあと、', size: 76 }, { t: '劇場に', size: 72 }, { t: 'たくさん通いました。', size: 86, hi: ['通いました'] }]],
    // L4
    [[{ t: '同じ劇なのに、', size: 72 }, { t: '高く払った人ほど、', size: 96, hi: ['高く払った'] }],
      [{ t: '行かないと損だと', size: 104, hi: ['行かないと損'] }, { t: '感じたと考えられています。', size: 64 }]],
    // L5 (twist)
    [[{ t: 'ところが、', size: 128, hi: ['ところが'] }],
      [{ t: '時間や手間を', size: 96, hi: ['時間や手間'] }, { t: 'つぎ込んだだけだと、', size: 70 }],
      [{ t: 'この効果は', size: 66 }, { t: '弱いという研究も', size: 92, hi: ['弱い'] }, { t: 'あります。', size: 64 }]],
    // L6
    [[{ t: '払ったお金は', size: 88, hi: ['払ったお金'] }, { t: '戻らないのに、', size: 96, hi: ['戻らない'] }],
      [{ t: '払ったという', size: 72 }, { t: '事実だけが、', size: 100, hi: ['事実'] }],
      [{ t: '次の判断を', size: 76 }, { t: '引っ張るのです。', size: 100, hi: ['引っ張る'] }]],
    // L7 (answer)
    [[{ t: 'つまり答えは、', size: 96, hi: ['答え'] }],
      [{ t: '払った分が', size: 84, hi: ['払った分'] }, { t: '惜しくて、', size: 120, hi: ['惜しくて'] }],
      [{ t: 'もう戻らない', size: 110, hi: ['戻らない'] }, { t: 'お金を、', size: 80 }],
      [{ t: '取り返そう', size: 124, hi: ['取り返そう'] }, { t: 'とするから。', size: 72 }]],
    // L8
    [[{ t: 'だから', size: 70 }, { t: '迷ったら聞いてみて。', size: 88, hi: ['迷ったら'] }],
      [{ t: '今日が', size: 80 }, { t: '初めてでも、', size: 108, hi: ['初めて'] }],
      [{ t: 'お金を払って', size: 96, hi: ['お金を払って'] }, { t: 'これをやりますか。', size: 84, hi: ['これをやりますか'] }]],
  ],
  caption: { y: 232, ink: '#23234A', hi: '#FF4F5E' },     // card top (px) and colours

  // ---- sources (one at a time, bottom-left pill). from/to = lines (1-based) during which it shows.
  sources: [
    { text: 'Arkes & Blumer (1985)', from: 2, to: 7, dIn: 0.3 },
  ],
  // every kanji your scenes DRAW on the canvas (3D words, tags) that is not in the narration/captions: preload here
  glyphs: '元を取る戻もうら皿',

  // ---- music skeleton (score: ../sound.py PLAN). The preset's line map gives intro (L1) -> groove (L2) -> groove2 (L3) [-> build (L4)
  // -> full (L5) for "bright"]. These cues add the story turns; a scene that emits the same cue (S.cue) within ±0.75 s wins.
  //   { cue, line (1-based), word (optional keyword of that line), at (s offset), edge: 'start' | 'end', div (grid: 4 = 16th, 2 = 8th, 1 = beat) }
  music: [
    { cue: 'stop', line: 5, at: -0.06 },                    // the twist line (ところが) opens in silence
    { cue: 'break', line: 5, word: '時間', div: 2 },         // cold half-time under 時間や手間 (the small cold shower)
    { cue: 'riser', line: 6, edge: 'end', at: -1.6, div: 2 }, // ~1.6 s riser into the answer
    { cue: 'stop', line: 7, at: -0.08 },                    // つまり答えは… in silence
    { cue: 'drop', line: 7, word: '払った分' },              // THE big drop on the answer (払った分が惜しくて)
    { cue: 'answer', line: 7, word: '払った分' },
    { cue: 'outro', line: 8, at: -0.25, div: 2 },           // gentle tail that loops into the whisper intro
  ],

  // ---- camera on lines no scene claims (whip to the line's island, slow orbit, a soft pop per phrase), post-processing knobs
  idle: { dyaw: 16, pitch: 27, whip: 0.6, rate: 7, accents: true },
  post: { grain: 0.045, vignette: 0.22, focusY: 960, focusHalf: 400 },
};
