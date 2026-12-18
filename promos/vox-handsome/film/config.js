// vox-handsome — film config for the shared E engine (ミニチュア3D). ALL film-specific settings live here; never edit promos/studio/engine/e.
// Reference: promos/studio/engine/e/API.md (§Config lists every key with its default). Worked example: promos/kit-demo-e/film/config.js.
// 「顔がいい人は、なぜ得をするのか」 — L1 plaza (whisper) → L2 class → L3 market → L4 stage → L5–L6 scale (towers) → L7 mind → L8 plaza (loop).
window.FILM = {
  title: '顔がいい人は、なぜ得をするのか',

  // ---- islands: the default ring (vox-loss / vox-obey) + 'mind' closing the ring at yaw 300 (the answer island of line 7).
  // 'tiny' stays as decoration beside 'scale' (no line lives there).
  islands: [
    { name: 'plaza', x: 0, y: 0, z: 0, r: 8.5, yaw: 0, cliff: 'coral', top: 'plaza', sets: [{ kind: 'fence', gap: 50 }, { kind: 'planters' }, { kind: 'lamps' }] },
    { name: 'class', x: 26, y: 3, z: -15, r: 9, yaw: 60, cliff: 'orange', top: 'wood', trees: 6, sets: [{ kind: 'desks' }, { kind: 'college' }] },
    { name: 'market', x: 26, y: -1, z: -45, r: 8.5, yaw: 120, cliff: 'pink', top: 'check' },
    { name: 'stage', x: 0, y: 2, z: -60, r: 7.5, yaw: 180, cliff: 'sunny', top: 'rings', bushes: 0 },   // no bushes: the L4 close-ups look across its front edge
    { name: 'scale', x: -26, y: 4, z: -45, r: 9.5, yaw: 240, cliff: 'teal', top: 'stone' },
    { name: 'tiny', x: -38, y: 1.5, z: -46.2, r: 3.2, yaw: 240, cliff: 'sky', top: 'grass', trees: 1, bushes: 2 },
    { name: 'mind', x: -27, y: 2, z: -13, r: 8, yaw: 300, cliff: 'sky', top: 'grass', trees: 4, bushes: 3 },
  ],
  // island of each line (8 lines): one way round the ring (ぐるぐる); L5 and L6 share the salary towers; home on the last line (the loop).
  lineIslands: ['plaza', 'class', 'market', 'stage', 'scale', 'scale', 'mind', 'plaza'],

  // ---- the hero (always drawn at home; scenes change him with W.hero.override / W.beats.hero)
  hero: { island: 'plaza', u: 0, v: 0, yaw: 0, look: { body: '#FF5A5F', skin: '#FFE0C6', hair: '#2B2440', style: 1, s: 1.55, sprout: true } },

  // ---- frame 0 AND the last frame (the loop): close and low on the hero (default)
  cam0: { yaw: -8, pitch: 12, d: 8.4, f: 1750, tx: 0, ty: 1.45, tz: 0, roll: 0 },

  // ---- captions: pages → rows { t, src, size, hi }. Key word of each line 90–124 px, coral = the word the picture shows.
  captions: [
    // L1 (whisper)
    [[{ t: '顔がいい人を見ると、', size: 76, hi: ['顔がいい人'] }],
      [{ t: '性格まで', size: 100, hi: ['性格まで'] }, { t: '良さそうに見える。', size: 76 }],
      [{ t: 'あなたも、', size: 70, hi: ['あなた'] }, { t: 'そうでしょう。', size: 80 }]],
    // L2
    [[{ t: '大学生に', size: 66 }, { t: '顔写真だけを見せて、', size: 84, hi: ['顔写真だけ'] }],
      [{ t: 'その人の', size: 62 }, { t: '性格や将来を', size: 84, hi: ['性格', '将来'] }],
      [{ t: '想像してもらう', size: 92, hi: ['想像'] }, { t: '実験がありました。', size: 64 }]],
    // L3
    [[{ t: '見た目がいい人ほど、', size: 80, hi: ['見た目がいい人'] }],
      [{ t: '優しくて、', size: 92, hi: ['優しくて'] }, { t: '幸せな結婚をして、', size: 80, hi: ['結婚'] }],
      [{ t: 'いい仕事につくと', size: 92, hi: ['いい仕事'] }, { t: '答えたのです。', size: 66 }]],
    // L4
    [[{ t: '顔の良さが、', size: 84, hi: ['顔の良さ'] }],
      [{ t: '見えない中身まで、', size: 100, hi: ['中身'] }, { t: '良く見せてしまうのです。', size: 70, hi: ['良く見せて'] }]],
    // L5
    [[{ t: '実際の給料を', size: 84, hi: ['給料'] }, { t: '調べた研究でも、', size: 64 }],
      [{ t: '見た目がいい人は、', size: 78, hi: ['見た目がいい人'] }],
      [{ t: '約5%', src: '約五パーセント', size: 120, hi: ['5%'] }, { t: '多くもらっていました。', src: '多くもらっていました。', size: 70, hi: ['多く'] }]],
    // L6 (the twist)
    [[{ t: 'ところが、', size: 90 }],
      [{ t: 'もっと大きかったのは、', size: 78, hi: ['もっと大きかった'] }],
      [{ t: '平均より下とされた', size: 72, hi: ['平均より下'] }, { t: '人の損。', size: 104, hi: ['損'] }],
      [{ t: '約9%', src: '約九パーセント', size: 124, hi: ['9%'] }, { t: '少なかったのです。', size: 74, hi: ['少なかった'] }]],
    // L7 (the answer)
    [[{ t: 'つまり答えは、', size: 74 }],
      [{ t: '顔の良さで、', size: 70 }, { t: '中身まで良いと', size: 88, hi: ['中身まで良い'] }],
      [{ t: '思い込まれるから。', size: 112, hi: ['思い込まれる'] }],
      [{ t: '逆の損も、', size: 90, hi: ['逆の損'] }, { t: '同時に起きています。', size: 72, hi: ['同時に'] }]],
    // L8 (what to do; loops into L1)
    [[{ t: 'だから人を見る時は、', size: 68 }, { t: '顔を見たあとに、', size: 80, hi: ['顔を見たあと'] }],
      [{ t: '一つだけ、', size: 82, hi: ['一つだけ'] }, { t: '中身の証拠を', size: 104, hi: ['中身の証拠'] }, { t: '探してみて。', size: 76 }]],
  ],
  caption: { y: 232, ink: '#23234A', hi: '#FF4F5E' },

  // ---- sources (bottom-left pill), lines 1-based
  sources: [
    { text: 'Dion, Berscheid & Walster (1972)', from: 2, to: 4, dIn: 0.3 },
    { text: 'Hamermesh & Biddle (1994)', from: 5, to: 6 },
  ],
  // kanji the scenes draw (tags, 3D words, labels) that are not in the narration/captions
  glyphs: '優しそう仕事できそう思い込み平均以下美人普通給料得損証拠性格将来結婚＋−',

  // ---- music skeleton (score: ../sound.py PLAN = bright). intro L1 → groove L2 → groove2 L3 → build L4 → full L5; then the turns:
  music: [
    { cue: 'stop', line: 6, at: -0.06 },                    // ところが… in silence
    { cue: 'break', line: 6, word: 'もっと', div: 2 },        // tense half-time under the twist (平均より下 / 損 / 9%)
    { cue: 'riser', line: 6, edge: 'end', at: -1.6, div: 2 }, // ~1.6 s riser into the answer
    { cue: 'stop', line: 7, at: -0.08 },                    // つまり… in silence
    { cue: 'drop', line: 7, word: '答え' },                   // THE big drop on 答えは (思い込み letters rise on it)
    { cue: 'answer', line: 7, word: '答え' },                 // informational (same time as the drop)
    { cue: 'outro', line: 8, at: -0.25, div: 2 },           // gentle tail that loops into the whisper intro
  ],

  // ---- camera on lines no scene claims, post-processing
  idle: { dyaw: 16, pitch: 27, whip: 0.6, rate: 7, accents: true },
  post: { grain: 0.045, vignette: 0.22, focusY: 960, focusHalf: 400 },
};
