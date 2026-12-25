// vox-gift — film config for the shared E engine (ミニチュア3D). ALL film-specific settings live here; never edit promos/studio/engine/e.
// Reference: promos/studio/engine/e/API.md (§Config lists every key with its default). Worked example: promos/kit-demo-e/film/config.js.
// Exact reproduction of a published film with this file: promos/kit-regress-e/film/config.js (vox-obey).
// Every key is optional; delete what you do not change. Colours are '#RRGGBB' strings.
window.FILM = {
  title: '高いプレゼントほど、喜ばれるのか',

  // ---- islands: the stage. Default = the ring of 6 islands used by vox-loss and vox-obey (centre 0,0,-30, radius 30; each island's
  // front camera looks inward, so the others float behind). Keep the ring unless the story needs fewer/more places.
  //   name, x, y, z (world units; the hero is ~2.4 tall), r (radius 3..10), yaw (deg: direction its front camera looks FROM),
  //   cliff: coral | orange | pink | sunny | teal | sky (+ FILM.cliffs), top: grass | plaza | wood | check | rings | stone,
  //   trees / bushes (counts; default from r), sets: built-in set pieces fence | planters | lamps | desks | college (API.md §Set pieces)
  islands: [
    // plaza = snowy winter-night plaza (L1, L8). Set piece 'xmas' (props.js): snow cover, decorated tree, snow banks, snowfall. Night comes
    //   from W.sky (props.js registers it: night in L1, day from line 2 on, night again from line 8 on; s6 may add whole W.sky.cycle turns).
    { name: 'plaza', x: 0, y: 0, z: 0, r: 8.5, yaw: 0, cliff: 'coral', top: 'plaza', trees: 0, bushes: 0, sets: [{ kind: 'xmas' }, { kind: 'fence', gap: 50, col: ['#FFFFFF', '#FF8B73'] }, { kind: 'lamps', at: [-38, -150] }] },
    // class = the birthday survey (L2)
    { name: 'class', x: 26, y: 3, z: -15, r: 9, yaw: 60, cliff: 'orange', top: 'wood', trees: 3, bushes: 2, sets: [] },
    // market = the heart chart (L3 the staircase, L4 the flat line): W.CHART (props.js)
    { name: 'market', x: 26, y: -1, z: -45, r: 8.5, yaw: 120, cliff: 'pink', top: 'check', trees: 2, bushes: 1 },
    // stage = the ring box (L5)
    { name: 'stage', x: 0, y: 2, z: -60, r: 7.5, yaw: 180, cliff: 'sunny', top: 'rings', trees: 1, bushes: 2 },
    // scale = the lid moment | the days after (L6)
    { name: 'scale', x: -26, y: 4, z: -45, r: 9.5, yaw: 240, cliff: 'teal', top: 'stone', trees: 2, bushes: 1 },
    // answer = the free sixth place of the ring (L7: the answer words + the calendar behind)
    { name: 'answer', x: -26, y: 1, z: -15, r: 8.5, yaw: 300, cliff: 'sky', top: 'rings', trees: 2, bushes: 1 },
  ],
  // island of each line (8 lines): one way round the ring, L3 + L4 share the chart, and home on the last line (the loop).
  lineIslands: ['plaza', 'class', 'market', 'market', 'stage', 'scale', 'answer', 'plaza'],

  // ---- the hero (always drawn at home; scenes change him with W.hero.override / W.beats.hero). false = no hero.
  //   look: body / skin / hair colours, style 1..3 (hair), s (size, 1.55), sprout (leaf on his head), coat / glasses / headset (props)
  hero: { island: 'plaza', u: 0, v: 0, yaw: 0, look: { body: '#FF5A5F', skin: '#FFE0C6', hair: '#2B2440', style: 1, s: 1.55, sprout: true } },
  // panel: { at: [-1.0, 0, 0.82], n: 30 },   // optional: vox-obey's 30-button console in front of the hero (W.panel)

  // ---- frame 0 AND the last frame (the loop). Default = close and low on the hero. yaw/pitch deg, d distance, t* target, f focal px.
  // LOOP CONTRACT (s1.js owns it): from D - 1.15 s1 puts the opening picture back by itself (the hero lifts the giant gold box, the hook words
  // rise in the snow). s8 only has to: give the hero back (its overrides end by D - 1.0) and call W.beats.home().
  cam0: { yaw: -8, pitch: 10, d: 12.2, f: 1750, tx: 0.2, ty: 2.5, tz: 0, roll: 0 },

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
    [[{ t: '高いプレゼントほど', size: 88, hi: ['高い'] }, { t: '喜ばれる。', size: 104, hi: ['喜ばれる'] }],
      [{ t: 'それ、実は、', size: 72 }, { t: 'あげる側の', size: 96, hi: ['あげる側'] }],
      [{ t: '思い込みです。', size: 124, hi: ['思い込み'] }]],
    // L2
    [[{ t: '誕生日の贈り物を、', size: 90, hi: ['誕生日'] }],
      [{ t: 'あげた人と、', size: 92, hi: ['あげた人'] }, { t: 'もらった人の、', size: 92, hi: ['もらった人'] }],
      [{ t: '両方に聞いた', size: 100, hi: ['両方'] }, { t: '調査があります。', size: 80 }]],
    // L3
    [[{ t: 'あげた人は、', size: 80, hi: ['あげた人'] }, { t: '高い物ほど、', size: 100, hi: ['高い物ほど'] }],
      [{ t: '相手は感謝した', size: 96, hi: ['感謝した'] }, { t: 'はずだと思っていました。', size: 68, hi: ['はずだ'] }]],
    // L4 (twist)
    [[{ t: 'ところが、', size: 128, hi: ['ところが'] }],
      [{ t: 'もらった人の', size: 84, hi: ['もらった人'] }, { t: '感謝は、', size: 104, hi: ['感謝'] }],
      [{ t: '値段とは、', size: 96, hi: ['値段'] }, { t: '結びついて', size: 92 }],
      [{ t: 'いなかったんです。', size: 92, hi: ['いなかった'] }]],
    // L5
    [[{ t: '婚約指輪でも', size: 92, hi: ['婚約指輪'] }, { t: '同じ。', size: 112, hi: ['同じ'] }],
      [{ t: '高いほど喜ばれると', size: 86, hi: ['高いほど'] }, { t: '思っていたのは、', size: 74 }],
      [{ t: '贈った男性の', size: 92, hi: ['男性'] }, { t: 'ほうだけ。', size: 104, hi: ['だけ'] }]],
    // L6
    [[{ t: 'あげる人は、', size: 76, hi: ['あげる人'] }, { t: '箱を開ける瞬間を。', size: 92, hi: ['開ける瞬間'] }],
      [{ t: 'もらう人は、', size: 76, hi: ['もらう人'] }, { t: 'そのあとの毎日を', size: 98, hi: ['毎日'] }],
      [{ t: '見ていると', size: 80 }, { t: '考えられています。', size: 72 }]],
    // L7 (answer)
    [[{ t: 'つまり答えは、', size: 96, hi: ['答え'] }],
      [{ t: '高いほど喜ばれる', size: 96, hi: ['高いほど'] }, { t: 'とは限らない。', size: 116, hi: ['限らない'] }],
      [{ t: '見るべきは、', size: 76 }, { t: 'そのあとの毎日。', size: 104, hi: ['毎日'] }]],
    // L8
    [[{ t: 'だから、', size: 68 }, { t: '値段で迷ったら、', size: 98, hi: ['値段'] }],
      [{ t: '想像してみて。', size: 104, hi: ['想像'] }],
      [{ t: 'それ、来週も', size: 100, hi: ['来週も'] }, { t: '使っていますか。', size: 104, hi: ['使っていますか'] }]],
  ],
  caption: { y: 246, ink: '#23234A', hi: '#FF4F5E' },     // card top (px) and colours

  // ---- sources (one at a time, bottom-left pill). from/to = lines (1-based) during which it shows.
  sources: [
    { text: 'Flynn & Adams (2009)', from: 2, to: 5, dIn: 0.3 },
    { text: 'Galak et al. (2016)', from: 6, to: 6 },
  ],
  // every kanji your scenes DRAW on the canvas (3D words, tags) that is not in the narration/captions: preload here
  glyphs: '高喜贈予想感謝値段図日月火水木金土来週毎答',

  // ---- music skeleton (score: ../sound.py PLAN). The preset's line map gives intro (L1) -> groove (L2) -> groove2 (L3) [-> build (L4)
  // -> full (L5) for "bright"]. These cues add the story turns; a scene that emits the same cue (S.cue) within ±0.75 s wins.
  //   { cue, line (1-based), word (optional keyword of that line), at (s offset), edge: 'start' | 'end', div (grid: 4 = 16th, 2 = 8th, 1 = beat) }
  music: [
    { cue: 'riser', line: 3, edge: 'end', at: -1.3, div: 2 }, // the climb up the heart stairs
    { cue: 'stop', line: 4, at: -0.06 },                    // the twist (ところが) opens in silence
    { cue: 'break', line: 4, word: 'もらった', div: 2 },      // half-time under the flat chart
    { cue: 'resume', line: 5, at: 0, div: 1 },              // warm groove for the ring
    { cue: 'riser', line: 6, edge: 'end', at: -1.6, div: 2 }, // into the answer
    { cue: 'stop', line: 7, at: -0.08 },                    // つまり答えは… in silence
    { cue: 'drop', line: 7, word: '高いほど' },              // THE big drop on 高いほど喜ばれるとは限らない
    { cue: 'answer', line: 7, word: '高いほど' },
    { cue: 'outro', line: 8, at: -0.25, div: 2 },           // gentle tail that loops into the whisper intro
  ],

  // ---- camera on lines no scene claims (whip to the line's island, slow orbit, a soft pop per phrase), post-processing knobs
  idle: { dyaw: 16, pitch: 27, whip: 0.6, rate: 7, accents: true },
  post: { grain: 0.045, vignette: 0.22, focusY: 960, focusHalf: 400 },
};
