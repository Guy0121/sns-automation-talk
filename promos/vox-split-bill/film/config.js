// vox-split-bill — film config for the shared E engine (ミニチュア3D). Reference: promos/studio/engine/e/API.md §3.
// Restaurant story: plaza (hook, hero + menu board) -> class island turned into the restaurant (6 pegs at a long table) -> market (two
// tables side by side) -> stage (receipt strip) -> scale (twist: paddles) -> tiny islet (coin split) -> scale (answer) -> plaza (loop).
window.FILM = {
  title: '割り勘だと、なぜ高いものを頼んでしまうのか',

  // islands: the default ring. 'class' is the restaurant (wood floor, long table drawn by props.js; the school desks/college are dropped).
  islands: [
    { name: 'plaza', x: 0, y: 0, z: 0, r: 8.5, yaw: 0, cliff: 'coral', top: 'plaza', sets: [{ kind: 'fence', gap: 50 }, { kind: 'planters' }, { kind: 'lamps' }] },
    { name: 'class', x: 26, y: 3, z: -15, r: 9, yaw: 60, cliff: 'orange', top: 'wood', trees: 5 },
    { name: 'market', x: 26, y: -1, z: -45, r: 8.5, yaw: 120, cliff: 'pink', top: 'check' },
    { name: 'stage', x: 0, y: 2, z: -60, r: 7.5, yaw: 180, cliff: 'sunny', top: 'rings' },
    { name: 'scale', x: -26, y: 4, z: -45, r: 9.5, yaw: 240, cliff: 'teal', top: 'stone' },
    { name: 'tiny', x: -38, y: 1.5, z: -46.2, r: 3.2, yaw: 240, cliff: 'sky', top: 'grass', trees: 1, bushes: 2 },
  ],
  lineIslands: ['plaza', 'class', 'market', 'stage', 'scale', 'tiny', 'scale', 'plaza'],

  hero: { island: 'plaza', u: 0, v: 0, yaw: 0, look: { body: '#FF5A5F', skin: '#FFE0C6', hair: '#2B2440', style: 1, s: 1.55, sprout: true } },

  // frame 0 AND the last frame: close and low on the hero (he holds the menu board in L1 and L8; idle in frame 0)
  cam0: { yaw: -8, pitch: 12, d: 8.4, f: 1750, tx: 0, ty: 1.45, tz: 0, roll: 0 },

  palette: {},

  // ---- captions (all 8 lines). 6人 / 1/6 are the only numbers (narration: 六人, 六分の一).
  captions: [
    // L1
    [[{ t: '割り勘と言われた瞬間、', size: 70, hi: ['割り勘'] }],
      [{ t: 'メニューの', size: 74 }, { t: '一番高い所を', size: 100, hi: ['一番高い'] }, { t: '探していませんか。', size: 78, hi: ['探して'] }]],
    // L2
    [[{ t: '6人の食事で、', src: '六人の食事で、', size: 96, hi: ['6人'] }],
      [{ t: 'お金の', size: 72 }, { t: '払い方だけを', size: 100, hi: ['払い方'] }, { t: '変えて、', size: 76 }],
      [{ t: '何を頼むか', size: 74 }, { t: '調べた実験が', size: 92, hi: ['実験'] }, { t: 'ありました。', size: 68 }]],
    // L3
    [[{ t: '自分の分だけ', size: 90, hi: ['自分の分'] }, { t: '払う時より、', size: 72 }],
      [{ t: 'みんなで割る', size: 98, hi: ['みんなで割る'] }, { t: '時のほうが、', size: 72 }],
      [{ t: '一人ひとりが', size: 76 }, { t: '多く頼みました。', size: 100, hi: ['多く'] }]],
    // L4
    [[{ t: '全員が', size: 84, hi: ['全員'] }, { t: '少しずつ頼みすぎて、', size: 70, hi: ['頼みすぎ'] }],
      [{ t: '結局、', size: 74 }, { t: '全員の会計が', size: 94, hi: ['会計'] }, { t: '上がったのです。', size: 90, hi: ['上がった'] }]],
    // L5 (the twist)
    [[{ t: 'ところが、', size: 118, hi: ['ところが'] }],
      [{ t: '先に聞かれると、', size: 84 }, { t: '多くの人は、', size: 76 }],
      [{ t: '自分の分だけ', size: 104, hi: ['自分の分だけ'] }, { t: '払うほうがいいと', size: 72 }, { t: '答えました。', size: 72 }]],
    // L6
    [[{ t: '頼んで増えた代金は、', size: 68, hi: ['増えた'] }],
      [{ t: '6人で', src: '六人で', size: 112, hi: ['6人'] }, { t: '割られます。', size: 92, hi: ['割られ'] }],
      [{ t: '自分に返るのは、', size: 74 }, { t: '1/6', src: '六分の一', size: 128, hi: ['1/6'] }, { t: 'だけだと考えられています。', size: 58 }]],
    // L7 (answer)
    [[{ t: 'つまり答えは、', size: 84 }],
      [{ t: '得は自分のもの、', size: 96, hi: ['得は自分'] }],
      [{ t: '損は6人で分けるから。', src: '損は六人で分けるから。', size: 84, hi: ['損は6人'] }],
      [{ t: 'みんなが', size: 78 }, { t: '同じ計算を', size: 100, hi: ['同じ計算'] }, { t: 'します。', size: 72 }]],
    // L8
    [[{ t: 'だから割り勘の前に、', size: 76, hi: ['割り勘'] }, { t: '一言。', size: 124, hi: ['一言'] }],
      [{ t: '自分の分だけに', size: 92, hi: ['自分の分だけ'] }, { t: 'しませんか、', size: 76 }],
      [{ t: 'と言ってみて', size: 90, hi: ['言ってみて'] }, { t: 'ください。', size: 80 }]],
  ],
  caption: { y: 232, ink: '#23234A', hi: '#FF4F5E' },

  sources: [
    { text: 'Gneezy, Haruvy & Yafe (2004)（要旨ベース）', from: 2, to: 7, dIn: 0.3 },
  ],
  // every character DRAWN on the canvas / in tags that is not in the narration or captions
  glyphs: '自分で払うみんなで割る全員会計↑得損円',

  // ---- music: preset 'bright' (intro L1 -> groove L2 -> groove2 L3 -> build L4 -> full L5 by the preset). Our twist is LINE 5 (ところが):
  // silence at its start, tense half-time under L5-L6, riser into the answer, silence, THE drop on 「得は自分」.
  music: [
    { cue: 'stop', line: 5, at: -0.06 },                    // ところが… in silence
    { cue: 'break', line: 5, word: '先に聞かれると', div: 2 },  // tense half-time under the honest answer
    { cue: 'riser', line: 6, edge: 'end', at: -1.6, div: 2 }, // ~1.6 s riser into the answer
    { cue: 'stop', line: 7, at: -0.08 },                    // つまり答えは… in silence
    { cue: 'drop', line: 7, word: '得は自分' },               // THE big drop (L7 scene's letters land on it)
    { cue: 'answer', line: 7, word: '得は自分' },
    { cue: 'outro', line: 8, at: -0.25, div: 2 },           // gentle tail that loops into the whisper intro
  ],

  idle: { dyaw: 16, pitch: 27, whip: 0.6, rate: 7, accents: true },
  post: { grain: 0.045, vignette: 0.22, focusY: 960, focusHalf: 400 },
};
