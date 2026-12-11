/* vox-schaden, desk edition, beat style, cold open. Plan: promos/vox-schaden/PLAN.md. Theme: why other people's misfortune tastes sweet.
   Sources: Takahashi, H., et al. (2009) Science 323, 937-939 (two fMRI studies, 19 volunteers: envy rose with the other's superiority and
   with ACC activity; the envied person's misfortune activated the ventral striatum, and stronger ACC (envy) predicted stronger striatum
   response). Cikara, Botvinick & Fiske (2011) Psychological Science 22(3), 306-313 (Red Sox and Yankees fans: rival failure, even against
   a third team, activated the ventral striatum; that response correlated with self-reported likelihood of heckling, insulting, threatening
   or hitting a rival fan). Scatter plots and bar heights are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const bo = u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [3, 3],
  outro: { after: .25, dur: 1.9, fit: .72 },
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['知り合いの失敗を聞いて、\nちょっとだけ、気分がいい。\n最低ですか？　いいえ、それは、\n脳の報酬の仕組みで説明がつきます。',
    'ドイツ語には、この気持ちの\n名前があります。シャーデンフロイデ。\n「損害」と「喜び」。\n日本語なら、他人の不幸は蜜の味。',
    '2009年、日本の研究チームが、\n19人の脳を、MRIで調べました。',
    '自分より恵まれた人の話を読ませると、\n妬みが強いほど、\n痛みにもかかわる場所、\n前帯状皮質が強く働きました。',
    '次に、その人に不幸が起きる\n話を読ませると、今度は\n報酬の場所、線条体が働いた。\n妬みが強かった人ほど、強く。',
    'つまり、蜜の味がするのは、\n誰の不幸でもない。\n妬んでいた相手の不幸です。',
    '2011年のアメリカの研究では、\n野球ファンの脳の報酬の場所が、\nライバル球団の負けに反応しました。\n相手が、別のチームに\n負けた試合でさえ。',
    'しかも、その反応が強いファンほど、\n相手のファンを、やじったり、\nけなしたりしたい、と答えていました。',
    '蜜の味は、あなたが\n何を妬んでいるかの印。\nその甘さに気づいたら、\n自分が本当に欲しいものが、\n一つ分かったということです。'],
  foot: '出典：Takahashi ら (2009, Science)、Cikara, Botvinick & Fiske (2011, Psychological Science)<br>散布図と棒の高さは模式図（19人は数）。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['他人の不幸は、', 'なぜ<u>蜜の味</u>なのか'], build(s) {
      s.punch('他人の不幸、\nなぜ\n気持ちいい？', 0, { style: 'hold', veil: true, dur: 2.0, y: 900, size: 150, rot: -2 });
      s.piece(`<img src="${PR('honey-sticker.png')}" width="520">`, { x: 280, y: 430, rot: -6, at: .05, w: 520 });
      s.piece(H.sticky([['知り合いの', 36, 700], ['失敗', 96]], 380, 280, 'pink'), { x: 90, y: 1000, rot: -5, at: s.line(0, .6), mode: 'pop', w: 380 });
      s.piece(H.sticky([['ちょっと', 36, 700], ['うれしい', 76]], 380, 280, ''), { x: 600, y: 1020, rot: 5, at: s.line(0, 2.0), mode: 'pop', w: 380 });
    } },
    { line: 1, area: [1, 0], head: ['この気持ちの名前は、', '<u>シャーデンフロイデ</u>'], build(s) {
      const W = 920, Hh = 660;
      const inner = `${H.mono(40, 54, 'GERMAN · SCHADENFREUDE', { size: 17, ls: 4 })}
        <g id="w1" opacity="0">${H.serif(70, 230, 'Schaden', { size: 78 })}${H.sans(70, 300, '損害', { size: 44, color: H.TEAL, weight: 900 })}</g>
        <g id="w2" opacity="0">${H.serif(420, 230, '+', { size: 78 })}</g>
        <g id="w3" opacity="0">${H.serif(490, 230, 'Freude', { size: 78 })}${H.sans(490, 300, '喜び', { size: 44, color: H.RED, weight: 900 })}</g>
        <g id="w4" opacity="0">${H.rule(80, W - 80, 400)}${H.sans(W / 2, 520, '他人の不幸は、蜜の味', { size: 62, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: -1, at: s.line(1, .05), w: W });
      s.show($('w1'), s.line(1, 2.6)); s.show($('w2'), s.line(1, 3.6)); s.show($('w3'), s.line(1, 3.9)); s.show($('w4'), s.line(1, 5.4), { sfx: 'hit', gain: .5 });
    } },
    { line: 2, area: [2, 0], head: ['2009年、', '<u>19人</u>の脳を見た'], build(s) {
      s.piece(H.clipping({ id: 'tk', kicker: 'TAKAHASHI ET AL. · SCIENCE · 2009', lines: ['When your gain is my pain', 'and your pain is my gain'], underline: [50, 620, 1], note: 'Science 323, 937–939', h: 320, size: 44 }), { x: 100, y: 450, rot: -1.2, at: s.line(2, .05), w: 880 });
      const W = 880, Hh = 300;
      let ppl = '';
      for (let i = 0; i < 19; i++) { const x = 70 + (i % 10) * 82, y = 90 + Math.floor(i / 10) * 110; ppl += `<g id="p${i}" opacity="0"><circle cx="${x}" cy="${y}" r="18" fill="${H.INK}"/><path d="M${x - 24} ${y + 66}Q${x - 24} ${y + 24} ${x} ${y + 24}Q${x + 24} ${y + 24} ${x + 24} ${y + 66}Z" fill="${H.INK}"/></g>`; }
      s.piece(H.sheet(`${ppl}${H.sans(W - 30, 262, '19人', { size: 44, anchor: 'end', weight: 900 })}`, W, Hh), { x: 100, y: 860, rot: 1, at: s.line(2, 1.0), w: W });
      for (let i = 0; i < 19; i++) s.show($('p' + i), s.line(2, 1.6) + Math.floor(i / 5) * .163, { sfx: i % 5 ? false : 'pop', d: .08 });
    } },
    { line: 3, area: [2, 1], head: ['妬むほど、', '<u>痛み</u>の場所が働く'], build(s) {
      const W = 920, Hh = 800, X = v => 160 + v * 6.6, Y = v => 640 - v * 5;
      const pts = [[8, 14], [18, 20], [26, 34], [35, 30], [44, 48], [52, 46], [61, 64], [70, 62], [80, 82], [90, 88]];
      const inner = `${H.mono(40, 54, 'STUDY 1 · ENVY × ACC', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M160 640H${W - 60}M160 640V120" stroke="${H.INK}" stroke-width="3"/>
        ${H.sans(W - 60, 690, '妬みの強さ →', { size: 30, anchor: 'end' })}${H.sans(170, 110, '前帯状皮質（痛みにもかかわる）', { size: 28, color: H.TEAL })}
        ${pts.map(([a, b], i) => `<circle id="sp${i}" cx="${X(a)}" cy="${Y(b)}" r="16" fill="${H.TEAL}" opacity="0"/>`).join('')}
        <path id="tr" d="M${X(4)} ${Y(8)}L${X(94)} ${Y(92)}" stroke="${H.TEAL}" stroke-width="6" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 450, rot: 1, at: s.line(3, .05), w: W });
      for (let i = 0; i < pts.length; i++) s.show($('sp' + i), s.line(3, 1.4) + i * .163, { sfx: i % 2 ? false : 'pop', d: .08 });
      s.draw($('tr'), s.line(3, 4.0), .65, { sfx: 'swish' });
    } },
    { line: 4, area: [1, 1], head: ['その人の不幸で、', '<u>報酬</u>の場所が働く'], build(s) {
      const W = 920, Hh = 820;
      const row = (i, lab, a, b) => { const y = 170 + i * 200; return `${H.sans(60, y + 40, lab, { size: 32 })}
        <rect id="ea${i}" x="250" y="${y}" width="${a}" height="56" fill="${H.TEAL}"/>${H.sans(260 + a, y + 40, '妬み', { size: 24, color: H.TEAL })}
        <rect id="eb${i}" x="250" y="${y + 70}" width="${b}" height="56" fill="${H.RED}"/><g id="el${i}" opacity="0">${H.sans(260 + b, y + 110, '蜜の味', { size: 24, color: H.RED, weight: 900 })}</g>`; };
      const inner = `${H.mono(40, 54, 'STUDY 2 · MISFORTUNE × STRIATUM', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M246 120V760" stroke="${H.INK}" stroke-width="3"/>
        ${row(0, '妬み 小', 120, 90)}${row(1, '妬み 中', 300, 260)}${row(2, '妬み 大', 520, 560)}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 440, rot: -1, at: s.line(4, .05), w: W });
      for (let i = 0; i < 3; i++) s.grow($('ea' + i), s.line(4, .6), .65, { sfx: i ? false : undefined });
      for (let i = 0; i < 3; i++) { s.grow($('eb' + i), s.line(4, 4.4) + i * .326, .65); s.show($('el' + i), s.line(4, 4.4) + i * .326 + .652); }
    } },
    { line: 5, area: [0, 1], head: ['甘いのは、', '<u>妬んだ相手</u>の不幸'], build(s) {
      s.piece(H.sticky([['誰の不幸でも', 40, 700], ['ではない', 72]], 440, 300, 'blue'), { x: 90, y: 470, rot: -5, at: s.line(5, .1), mode: 'pop', w: 440 });
      s.piece(`<img src="${PR('honey-sticker.png')}" width="360">`, { x: 600, y: 440, rot: 10, at: s.line(5, 1.0), w: 360 });
      s.punch('妬んでいた\n相手の', s.line(5, 2.6), { y: 1170, size: 140 });
    } },
    { line: 6, area: [0, 2], head: ['ライバルが負けると、', '<u>報酬</u>の場所が反応'], build(s) {
      s.piece(H.clipping({ id: 'ck', kicker: 'CIKARA ET AL. · PSYCHOLOGICAL SCIENCE · 2011', lines: ['Us versus them'], underline: [50, 420, 0], note: 'Red Sox and Yankees fans', h: 240, size: 52 }), { x: 100, y: 430, rot: 1, at: s.line(6, .05), w: 880 });
      s.piece(`<img src="${PR('ball-sticker.png')}" width="240">`, { x: 760, y: 560, rot: -8, at: s.line(6, 1.4), w: 240 });
      const W = 880, Hh = 470;
      const inner = `${H.mono(40, 50, 'RIVAL LOSES TO A THIRD TEAM', { size: 17, ls: 4 })}
        ${H.sans(80, 160, 'ライバル', { size: 44, weight: 900 })}<g id="sc1" opacity="0">${H.serif(420, 165, '2', { size: 90, anchor: 'middle' })}</g>
        ${H.sans(80, 280, '別のチーム', { size: 44, weight: 900, color: '#777' })}<g id="sc2" opacity="0">${H.serif(420, 285, '5', { size: 90, anchor: 'middle' })}</g>
        <g id="rw" opacity="0"><rect x="560" y="120" width="260" height="180" rx="14" fill="${H.RED}"/>${H.sans(690, 200, '報酬の場所', { size: 34, anchor: 'middle', color: '#fff', weight: 900 })}${H.sans(690, 255, '反応', { size: 44, anchor: 'middle', color: '#fff', weight: 900 })}</g>
        ${H.sans(W / 2, 410, '自分のチームは試合にいないのに', { size: 30, anchor: 'middle' })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 720, rot: -1, at: s.line(6, 2.8), w: W });
      s.show($('sc1'), s.line(6, 5.6)); s.show($('sc2'), s.line(6, 6.0), { sfx: 'hit', gain: .5 }); s.show($('rw'), s.line(6, 6.6), { sfx: 'hit', gain: .7 });
    } },
    { line: 7, area: [1, 2], head: ['甘さが強いほど、', '<u>攻撃</u>したくなる'], build(s) {
      const W = 920, Hh = 800, X = v => 160 + v * 6.6, Y = v => 640 - v * 5;
      const pts = [[10, 18], [20, 14], [28, 30], [38, 34], [46, 40], [55, 52], [63, 56], [72, 70], [82, 74], [90, 86]];
      const inner = `${H.mono(40, 54, 'REWARD × WANT TO HECKLE', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M160 640H${W - 60}M160 640V120" stroke="${H.INK}" stroke-width="3"/>
        ${H.sans(W - 60, 690, '報酬の場所の反応 →', { size: 30, anchor: 'end' })}${H.sans(170, 110, 'やじりたい・けなしたい', { size: 28, color: H.RED })}
        ${pts.map(([a, b], i) => `<circle id="sq${i}" cx="${X(a)}" cy="${Y(b)}" r="16" fill="${H.RED}" opacity="0"/>`).join('')}
        <path id="tq" d="M${X(4)} ${Y(10)}L${X(94)} ${Y(90)}" stroke="${H.RED}" stroke-width="6" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 450, rot: 1, at: s.line(7, .05), w: W });
      for (let i = 0; i < pts.length; i++) s.show($('sq' + i), s.line(7, 1.0) + i * .163, { sfx: i % 2 ? false : 'pop', d: .08 });
      s.draw($('tq'), s.line(7, 3.4), .65, { sfx: 'swish' });
    } },
    { line: 8, area: [2, 2], head: ['蜜の味は、', '<u>欲しいもの</u>の印'], build(s) {
      s.piece(H.cover({ kicker: 'SCHADENFREUDE', lines: ['蜜の味は', '妬みの印', '欲しいもの', 'が分かる'], note: 'TAKAHASHI 2009 · CIKARA 2011' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
      s.punch('欲しいもの', s.line(8, 4.4), { y: 1250, size: 160, color: H.RED });
    } },
  ],
});
