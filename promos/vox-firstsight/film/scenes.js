/* vox-firstsight, desk edition, beat style, NEXT-PLAN format + whisper hook. Plan: promos/vox-firstsight/PLAN.md.
   Sources: Zsok, Haucke, De Wit & Barelds (2017) Personal Relationships 24(4): 396 people (online, lab, speed dating); rated
   attractiveness was the strongest predictor of love at first sight (odds ratio about 9 per scale step); intimacy, passion and
   commitment were not high; no reciprocal case at the speed-dating events. Barelds & Barelds-Dijkstra (2007) JSPR 24(4): 137 couples;
   friends-first couples more similar in personality; love-at-first-sight couples did not report lower relationship quality.
   Hunt, Eastwick & Finkel (2015) Psychological Science: longer acquaintance before dating, weaker matching on attractiveness.
   Bars and meters are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const rise = (s, el, at, dur, o = {}) => {   /* vertical bar grows up from its own bottom */
  el.style.transformBox = 'fill-box'; el.style.transformOrigin = '50% 100%';
  if (o.sfx) s.sfx(o.sfx, at, { gain: .6 });
  s.anim(tt => { const u = C((tt - at) / dur); el.style.transform = `scaleY(${EO(u).toFixed(4)})`; });
};

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['あなたの一目惚れ。\nそれ、恋というより、\nほぼ見た目への反応です。',
    'オランダの大学が、\nおよそ400人の、\n出会いの瞬間を調べました。',
    '決め手は見た目。\n見た目の点が一段上がるごとに、\n一目惚れは約9倍起きやすくなりました。',
    'しかもその瞬間、親しさや、\nずっと一緒にいたい気持ちは、\n強くありませんでした。',
    'だから、出会いのパーティーの一目惚れに、\n両思いは一つもありませんでした。',
    'では、時間をかけた恋は？\n友達から始まった二人は、\n見た目より、性格が似ていました。',
    'つまり答えは、一目惚れは見た目から、\n時間をかけた恋は中身から始まる。\n入り口が違うのです。',
    'ところが、続いているカップルで比べると、\n幸せさはほぼ同じ。\n一目惚れも、育てれば恋になります。'],
  foot: '出典：Zsok ら (2017, Personal Relationships, 396人)、Barelds & Barelds-Dijkstra (2007, 137組)、Hunt ら (2015, Psychological Science)<br>棒とメーターは模式図。「約9倍」は見た目の評価1段ごとのオッズ比。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['一目惚れと、時間をかけた恋', '何が<u>違う</u>のか'], build(s) {
      s.punch('一目惚れと\n時間をかけた恋\n何が違う？', 0, { style: 'hold', veil: .45, dur: 2.0, y: 1180, size: 125, rot: -2 });
      s.piece(H.print(PR('glasses.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: -1.5, at: .05, w: 900 });
      s.tape(440, 410, -5, .3, 170);
      s.piece(H.sticky([['恋？', 70]], 360, 200, 'pink'), { x: 110, y: 1120, rot: -5, at: s.line(0, 2.2), mode: 'pop', w: 360 });
      s.piece(H.sticky([['見た目？', 62]], 400, 200, 'blue'), { x: 560, y: 1130, rot: 5, at: s.line(0, 3.6), mode: 'pop', w: 400 });
    } },
    { line: 1, area: [1, 0], head: ['およそ400人の', '<u>出会いの瞬間</u>'], build(s) {
      const W = 920, Hh = 660; let dots = '';
      for (let i = 0; i < 40; i++) dots += `<circle id="d${i}" cx="${130 + (i % 8) * 95}" cy="${150 + Math.floor(i / 8) * 82}" r="28" fill="${H.TEAL}" opacity="0"/>`;
      const inner = `${H.mono(40, 54, '396 PEOPLE · ONLINE / LAB / PARTY', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '● ＝ 10人', { anchor: 'end', size: 22, weight: 500 })}${dots}
        <g id="nl" opacity="0">${H.sans(W / 2, 600, '会った瞬間、恋に落ちた？', { size: 46, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: -1, at: s.line(1, .05), w: W });
      for (let i = 0; i < 40; i++) s.show($('d' + i), s.line(1, .5) + Math.floor(i / 8) * .163, { sfx: i % 8 ? false : 'pop', d: .06 });
      s.show($('nl'), s.line(1, 2.6), { sfx: 'thud' });
    } },
    { line: 2, area: [2, 0], head: ['決め手は、', '<u>見た目</u>'], build(s) {
      const W = 920, Hh = 760;
      const inner = `${H.mono(40, 54, 'LOVE AT FIRST SIGHT · LIKELIHOOD', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M120 620H${W - 60}" stroke="${H.INK}" stroke-width="3"/>
        <rect id="b1" x="200" y="560" width="200" height="60" fill="${H.TEAL}"/>
        <rect id="b9" x="540" y="140" width="200" height="480" fill="${H.RED}"/>
        ${H.sans(300, 680, '見た目 ふつう', { size: 32, anchor: 'middle', weight: 900 })}${H.sans(640, 680, '見た目 ＋1段', { size: 32, anchor: 'middle', weight: 900 })}
        <g id="x9" opacity="0">${H.sans(640, 120, '×9', { size: 80, anchor: 'middle', weight: 900, color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 460, rot: 1, at: s.line(2, .05), w: W });
      rise(s, $('b1'), s.line(2, 1.6), .5, { sfx: 'pop' });
      rise(s, $('b9'), s.line(2, 3.6), .9, { sfx: 'swish' });
      s.show($('x9'), s.line(2, 4.6), { sfx: 'hit', gain: .6 });
      s.punch('約9倍', s.line(2, 4.9), { y: 1340, size: 160 });
    } },
    { line: 3, area: [3, 0], head: ['その瞬間、', '<u>親しさ</u>はまだない'], build(s) {
      const W = 920, Hh = 640;
      const row = (y, lab, w, id, col) => `${H.sans(60, y + 45, lab, { size: 38, weight: 900, color: col === H.TEAL ? H.INK : '#999' })}
        <rect x="380" y="${y}" width="480" height="56" fill="none" stroke="${H.INK}" stroke-width="3"/><rect id="${id}" x="380" y="${y}" width="${w}" height="56" fill="${col}"/>`;
      const inner = `${H.mono(40, 54, 'AT FIRST SIGHT', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${row(130, '見た目に惹かれる', 450, 'm1', H.TEAL)}${row(280, '親しさ', 120, 'm2', '#D9D2C3')}${row(430, 'ずっと一緒に', 110, 'm3', '#D9D2C3')}
        <g id="ml" opacity="0">${H.sans(W / 2, 590, '恋の中身は、まだ育っていない', { size: 38, anchor: 'middle', weight: 900, color: H.TEAL })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: -1, at: s.line(3, .05), w: W });
      s.grow($('m1'), s.line(3, .3), .8); s.grow($('m2'), s.line(3, 1.4), .33); s.grow($('m3'), s.line(3, 2.6), .33);
      s.show($('ml'), s.line(3, 4.0), { sfx: 'thud' });
    } },
    { line: 4, area: [3, 1], head: ['出会いのパーティーで、', '<u>両思い</u>はゼロ'], build(s) {
      const W = 920, Hh = 700;
      const inner = `${H.mono(40, 54, 'SPEED DATING · MUTUAL CASES', { size: 17, ls: 4 })}
        <g id="ha" opacity="0">${H.sans(220, 260, '♥', { size: 150, anchor: 'middle', color: H.RED })}</g>
        <path id="ar" d="M320 210H600" fill="none" stroke="${H.INK}" stroke-width="8" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
        <g id="hb" opacity="0">${H.sans(700, 260, '♡', { size: 150, anchor: 'middle', color: '#999' })}</g>
        <g id="z0" opacity="0">${H.sans(W / 2, 560, '両思い　0', { size: 110, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: 1, at: s.line(4, .05), w: W });
      s.show($('ha'), s.line(4, .6), { sfx: 'pop' }); s.draw($('ar'), s.line(4, 1.1), .6, { sfx: 'swish' }); s.show($('hb'), s.line(4, 1.8));
      s.show($('z0'), s.line(4, 3.4), { sfx: 'hit', gain: .7 });
    } },
    { line: 5, area: [2, 1], head: ['友達から始まると、', '<u>性格</u>が似ている'], build(s) {
      s.piece(`<img src="${PR('hourglass-sticker.png')}" width="340">`, { x: 90, y: 470, rot: -7, at: s.line(5, .1), w: 340 });
      s.piece(H.sticky([['見た目の', 36, 700], ['釣り合い', 64], ['弱い', 50, 700]], 380, 300, 'blue'), { x: 520, y: 500, rot: 5, at: s.line(5, 3.6), mode: 'pop', w: 380 });
      s.piece(H.sticky([['性格が', 40, 700], ['似ている', 76]], 460, 300, 'pink'), { x: 380, y: 900, rot: -4, at: s.line(5, 4.6), mode: 'pop', w: 460 });
    } },
    { line: 6, area: [1, 1], head: ['答えは、', '<u>入り口</u>が違う'], build(s) {
      const W = 880, Hh = 660;
      const inner = `${H.mono(40, 54, 'THE ANSWER', { size: 17, ls: 4 })}
        <g id="a1" opacity="0">${H.sans(60, 190, '一目惚れ', { size: 56, weight: 900 })}${H.sans(W - 60, 190, '→ 見た目から', { size: 56, anchor: 'end', weight: 900, color: H.TEAL })}</g>
        <g id="a2" opacity="0">${H.sans(60, 320, '時間をかけた恋', { size: 56, weight: 900 })}${H.sans(W - 60, 320, '→ 中身から', { size: 56, anchor: 'end', weight: 900, color: H.RED })}</g>
        <g id="a3" opacity="0">${H.rule(80, W - 80, 410)}${H.sans(W / 2, 530, '入り口が違うだけ', { size: 70, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 500, rot: -1, at: s.line(6, .05), w: W });
      s.show($('a1'), s.line(6, .9), { sfx: 'hit', gain: .6 }); s.show($('a2'), s.line(6, 2.8), { sfx: 'hit', gain: .6 }); s.show($('a3'), s.line(6, 4.6));
      s.punch('入り口が違う', s.line(6, 4.8), { y: 1340, size: 130, color: H.RED });
    } },
    { line: 7, area: [0, 1], head: ['一目惚れも、', '<u>育てれば</u>恋'], build(s) {
      s.piece(H.print(PR('glasses.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: 1.5, at: s.line(7, .05), w: 900 });
      s.piece(H.sticky([['幸せさは', 36, 700], ['ほぼ同じ', 74]], 420, 270, ''), { x: 90, y: 1100, rot: -4, at: s.line(7, 2.4), mode: 'pop', w: 420 });
      s.piece(H.sticky([['育てれば', 36, 700], ['恋', 100]], 360, 270, 'pink'), { x: 600, y: 1110, rot: 5, at: s.line(7, 4.6), mode: 'pop', w: 360 });
    } },
  ],
});
