// 傍観者効果。実験での個人の反応と、街で誰か一人でも動く確率を対比する。
window.FILM = {
  title: '人が多いと、なぜ誰も助けないのか',
  islands: [
    { name: 'plaza', x: 0, y: 0, z: 0, r: 8.5, yaw: 0, cliff: 'coral', top: 'plaza', sets: [{ kind: 'fence', gap: 50 }, { kind: 'planters' }, { kind: 'lamps' }] },
    { name: 'class', x: 26, y: 3, z: -15, r: 9, yaw: 60, cliff: 'orange', top: 'wood', trees: 6, sets: [{ kind: 'college' }] },
    { name: 'market', x: 26, y: -1, z: -45, r: 8.5, yaw: 120, cliff: 'pink', top: 'check' },
    { name: 'stage', x: 0, y: 2, z: -60, r: 7.5, yaw: 180, cliff: 'sunny', top: 'rings' },
    { name: 'scale', x: -26, y: 4, z: -45, r: 9.5, yaw: 240, cliff: 'teal', top: 'stone' },
    { name: 'tiny', x: -43, y: 1.5, z: -46.2, r: 5.2, yaw: 240, cliff: 'sky', top: 'grass', trees: 1, bushes: 2 },
  ],
  // island of each line (8 lines). Tour one way round the ring (ぐるぐる) and come home on the last line (the loop).
  lineIslands: ['plaza', 'class', 'market', 'stage', 'scale', 'tiny', 'scale', 'plaza'],

  // ---- the hero (always drawn at home; scenes change him with W.hero.override / W.beats.hero). false = no hero.
  //   look: body / skin / hair colours, style 1..3 (hair), s (size, 1.55), sprout (leaf on his head), coat / glasses / headset (props)
  hero: { island: 'plaza', u: 0, v: 0, yaw: 0, look: { body: '#FF5A5F', skin: '#FFE0C6', hair: '#2B2440', style: 1, s: 1.55, sprout: true } },
  // panel: { at: [-1.0, 0, 0.82], n: 30 },   // optional: vox-obey's 30-button console in front of the hero (W.panel)

  // ---- frame 0 AND the last frame (the loop). Default = close and low on the hero. yaw/pitch deg, d distance, t* target, f focal px.
  cam0: { yaw: -8, pitch: 12, d: 8.4, f: 1750, tx: 0, ty: 1.45, tz: 0, roll: 0 },

  captions: [
    [[{ t: '人がたくさんいる', size: 82, hi: ['たくさん'] }, { t: '場所で倒れたら、', size: 88, hi: ['倒れたら'] }],
     [{ t: '誰かが', size: 108, hi: ['誰か'] }, { t: '助けてくれる。', size: 92 }],
     [{ t: 'そう思っていませんか。', size: 75, hi: ['そう'] }]],
    [[{ t: 'インターホンの', size: 88, hi: ['インターホン'] }, { t: '向こうで、', size: 74 }],
     [{ t: '相手が発作を', size: 92, hi: ['発作'] }, { t: '起こしたように', size: 78 }],
     [{ t: '聞こえる実験が', size: 86, hi: ['実験'] }, { t: 'ありました。', size: 74 }]],
    [[{ t: '一人だと思った人は', size: 80, hi: ['一人'] }],
     [{ t: '8割以上が', src: '八割以上が', size: 118, hi: ['8割以上'] }, { t: '動いたのに、', size: 80 }],
     [{ t: 'ほかに4人', src: 'ほかに四人', size: 98, hi: ['4人'] }, { t: 'いると思うと、', size: 80 }],
     [{ t: '3割ほどでした。', src: '三割ほどでした。', size: 98, hi: ['3割'] }]],
    [[{ t: '誰かがやるだろう、', size: 86, hi: ['誰か'] }],
     [{ t: 'と責任が薄まって、', size: 86, hi: ['責任'] }],
     [{ t: '体が動かなくなる', size: 86, hi: ['動かなくなる'] }, { t: 'のです。', size: 72 }]],
    [[{ t: 'ところが、', size: 106, hi: ['ところが'] }],
     [{ t: '町の防犯カメラの', size: 88, hi: ['防犯カメラ'] }, { t: '映像を調べると、', size: 78 }],
     [{ t: 'ほとんどのケンカで、', size: 78, hi: ['ほとんど'] }],
     [{ t: '誰かが止めに', size: 94, hi: ['誰か'] }, { t: '入っていました。', size: 84 }]],
    [[{ t: 'しかも、', size: 100 }],
     [{ t: '周りの人が多いほど、', size: 76, hi: ['多いほど'] }],
     [{ t: '助ける人が', size: 104, hi: ['助ける人'] }, { t: '出やすかったのです。', size: 74 }]],
    [[{ t: 'つまり答えは、', size: 92 }],
     [{ t: '責任が', size: 124, hi: ['責任'] }, { t: '分かれるから。', size: 96, hi: ['分かれる'] }],
     [{ t: 'でも本当に', size: 76 }, { t: '危ない場面では、', size: 86, hi: ['危ない'] }],
     [{ t: '人は思ったより', size: 82 }, { t: '助け合う。', size: 112, hi: ['助け合う'] }]],
    [[{ t: 'だから助けを呼ぶ時は、', size: 72, hi: ['助けを呼ぶ'] }],
     [{ t: 'そこの黒い服の人、', size: 84, hi: ['黒い服'] }],
     [{ t: 'と一人を指名する。', size: 86, hi: ['一人', '指名'] }],
     [{ t: 'それだけで、', size: 84 }, { t: '人は動きます。', size: 102, hi: ['動きます'] }]],
  ],
  sources: [
    { text: 'Darley & Latané (1968)', from: 2, to: 4, dIn: 0.3 },
    { text: 'Philpot et al. (2020)', from: 5, to: 6, dIn: 0.3 },
  ],
  glyphs: '助けて黒い服の人責任分かれる助け合う以上割ほど',
  music: [
    { cue: 'build', line: 4, div: 1 },
    { cue: 'stop', line: 5 },
    { cue: 'break', line: 5, word: '町の' },
    { cue: 'resume', line: 5, word: '誰かが' },
    { cue: 'riser', line: 6, word: '助ける' },
    { cue: 'stop', line: 7 },
    { cue: 'drop', line: 7, word: '責任' },
    { cue: 'answer', line: 7, word: '責任' },
    { cue: 'outro', line: 8, at: -0.25, div: 2 },
  ],
};
