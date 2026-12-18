// vox-conform — film config for the shared E engine (ミニチュア3D). ALL film-specific settings live here; never edit promos/studio/engine/e.
// Reference: promos/studio/engine/e/API.md (§Config lists every key with its default). Worked example: promos/kit-demo-e/film/config.js.
// 「人は、なぜ周りに合わせてしまうのか」 — Asch の線の長さの実験。Beat sheet: ../DESIGN.md.
window.FILM = {
  title: '人は、なぜ周りに合わせてしまうのか',

  // ---- islands: the default ring (centre 0,0,-30, radius 30). The class island keeps only the college façade (no desks): s2 builds
  // the Asch lab table (reference bar + bars A/B/C) and the row of 8 seats itself.
  islands: [
    { name: 'plaza', x: 0, y: 0, z: 0, r: 8.5, yaw: 0, cliff: 'coral', top: 'plaza', sets: [{ kind: 'fence', gap: 50 }, { kind: 'planters' }, { kind: 'lamps' }] },
    { name: 'class', x: 26, y: 3, z: -15, r: 9, yaw: 60, cliff: 'orange', top: 'wood', trees: 6, sets: [{ kind: 'college' }] },
    { name: 'market', x: 26, y: -1, z: -45, r: 8.5, yaw: 120, cliff: 'pink', top: 'check' },
    { name: 'stage', x: 0, y: 2, z: -60, r: 7.5, yaw: 180, cliff: 'sunny', top: 'rings' },
    { name: 'scale', x: -26, y: 4, z: -45, r: 9.5, yaw: 240, cliff: 'teal', top: 'stone' },
    { name: 'tiny', x: -38, y: 1.5, z: -46.2, r: 3.2, yaw: 240, cliff: 'sky', top: 'grass', trees: 1, bushes: 2 },
  ],
  // L1 plaza (ring of nodding pegs) -> L2 class (lab table) -> L3 market (groups of four) -> L4 stage (alone) -> L5 scale (the ally,
  // gauge) -> L6 tiny (spotlight, backs turned) -> L7 scale (answer letters) -> L8 plaza (home, the loop)
  lineIslands: ['plaza', 'class', 'market', 'stage', 'scale', 'tiny', 'scale', 'plaza'],

  // ---- the hero: coral peg with a sprout, at home on the plaza
  hero: { island: 'plaza', u: 0, v: 0, yaw: 0, look: { body: '#FF5A5F', skin: '#FFE0C6', hair: '#2B2440', style: 1, s: 1.55, sprout: true } },

  // ---- frame 0 AND the last frame (the loop): close and low on the hero, who stands ALONE in this shot (s1's ring pegs pop in after
  // t = 0.2; anything s8 adds must be gone or out of this frame by D).
  cam0: { yaw: -8, pitch: 12, d: 8.4, f: 1750, tx: 0, ty: 1.45, tz: 0, roll: 0 },

  palette: {},

  // ---- captions (one entry per line; rows read narration substrings inside ONE phrase; coral = hi)
  captions: [
    // 1 本当は違うと思ったのに、みんなに合わせて、うなずいたことはありませんか。(whisper)
    [[{ t: '本当は', size: 64 }, { t: '違うと思ったのに、', size: 86, hi: ['違う'] }],
      [{ t: 'みんなに合わせて、', size: 94, hi: ['合わせて'] }],
      [{ t: 'うなずいたことは', size: 82, hi: ['うなずいた'] }, { t: 'ありませんか。', size: 66 }]],
    // 2 線の長さを比べるだけの簡単なテストを、周りが全員サクラの部屋でやらせた実験があります。
    [[{ t: '線の長さを比べるだけの', size: 68, hi: ['線の長さ'] }, { t: '簡単なテストを、', size: 82, hi: ['簡単なテスト'] }],
      [{ t: '周りが全員', size: 74, hi: ['全員'] }, { t: 'サクラの部屋で', size: 100, hi: ['サクラ'] }],
      [{ t: 'やらせた実験があります。', size: 70, hi: ['実験'] }]],
    // 3 サクラがわざと間違えた答えを言うと、四人に三人が、少なくとも一度は合わせました。
    [[{ t: 'サクラがわざと', size: 74, hi: ['わざと'] }, { t: '間違えた答えを言うと、', size: 76, hi: ['間違えた答え'] }],
      [{ t: '4人に3人が、', src: '四人に三人が、', size: 120, hi: ['4人に3人'] }],
      [{ t: '少なくとも一度は', size: 70 }, { t: '合わせました。', size: 98, hi: ['合わせました'] }]],
    // 4 一人なら、ほとんど誰も間違えない問題なのに、です。
    [[{ t: '一人なら、', size: 106, hi: ['一人'] }],
      [{ t: 'ほとんど誰も', size: 78 }, { t: '間違えない', size: 112, hi: ['間違えない'] }],
      [{ t: '問題なのに、', size: 84 }, { t: 'です。', size: 72 }]],
    // 5 ところが、正しい答えを言う味方が一人いるだけで、合わせる人は大きく減りました。
    [[{ t: 'ところが、', size: 98 }],
      [{ t: '正しい答えを言う', size: 70, hi: ['正しい答え'] }, { t: '味方が一人いるだけで、', size: 80, hi: ['味方が一人'] }],
      [{ t: '合わせる人は', size: 72 }, { t: '大きく減りました。', size: 96, hi: ['大きく減りました'] }]],
    // 6 仲間外れになる怖さが、目に見える答えさえ、曲げてしまうのです。
    [[{ t: '仲間外れになる', size: 92, hi: ['仲間外れ'] }, { t: '怖さが、', size: 104, hi: ['怖さ'] }],
      [{ t: '目に見える答えさえ、', size: 84, hi: ['目に見える答え'] }],
      [{ t: '曲げてしまうのです。', size: 88, hi: ['曲げて'] }]],
    // 7 つまり答えは、ひとりになるのが怖いから。でも、味方が一人いれば、人は本当のことを言える。
    [[{ t: 'つまり答えは、', size: 78 }],
      [{ t: 'ひとりになるのが', size: 88, hi: ['ひとり'] }, { t: '怖いから。', size: 120, hi: ['怖い'] }],
      [{ t: 'でも、', size: 66 }, { t: '味方が一人いれば、', size: 96, hi: ['味方が一人'] }],
      [{ t: '人は本当のことを', size: 82, hi: ['本当のこと'] }, { t: '言える。', size: 110, hi: ['言える'] }]],
    // 8 だから、違うと思ったら、最初に言う。あなたの一言が、誰かの味方になります。
    [[{ t: 'だから、', size: 66 }, { t: '違うと思ったら、', size: 84, hi: ['違う'] }],
      [{ t: '最初に言う。', size: 120, hi: ['最初に言う'] }],
      [{ t: 'あなたの一言が、', size: 80, hi: ['一言'] }, { t: '誰かの味方になります。', size: 82, hi: ['味方'] }]],
  ],
  caption: { y: 232, ink: '#23234A', hi: '#FF4F5E' },

  // ---- sources (bottom-left pill): the Asch line-judgement studies, lines 2-5
  sources: [
    { text: 'Asch (1951, 1956)', from: 2, to: 5, dIn: 0.3 },
  ],
  // kanji drawn on the canvas / in tags that are not in the narration or captions
  glyphs: '正解',

  // ---- music skeleton (score: ../sound.py PLAN, preset "tension": E minor ticking groove -> G major answer).
  // intro L1 (whisper) -> groove L2 -> groove2 L3 (auto) -> build under L4 (alone, nobody errs) -> tape-stop on ところが (L5) ->
  // warm groove on 正しい答え / the ally -> tense half-time break on 仲間外れ (L6, the fear) -> riser -> つまり答えは in silence ->
  // THE big drop on ひとり (L7) -> outro (L8) that loops into the whisper intro.
  music: [
    { cue: 'build', line: 4, div: 1 },                                  // 一人なら… builds into the twist
    { cue: 'stop', line: 5, at: -0.06 },                                // ところが in silence
    { cue: 'resume', line: 5, word: '正しい', div: 2 },                  // warm groove: the ally
    { cue: 'break', line: 6, at: -0.06, div: 2 },                       // the fear: tense half-time
    { cue: 'riser', line: 6, edge: 'end', at: -1.6, div: 2 },           // ~1.6 s riser into the answer
    { cue: 'stop', line: 7, at: -0.08 },                                // つまり答えは… in silence
    { cue: 'drop', line: 7, word: 'ひとり', unless: 1.2 },               // THE big drop on the answer word (a scene drop within 1.2 s wins)
    { cue: 'answer', line: 7, word: 'ひとり' },
    { cue: 'outro', line: 8, at: -0.25, div: 2 },                       // gentle tail that loops into the whisper intro
  ],

  idle: { dyaw: 16, pitch: 27, whip: 0.6, rate: 7, accents: true },
  post: { grain: 0.045, vignette: 0.22, focusY: 960, focusHalf: 400 },
};
