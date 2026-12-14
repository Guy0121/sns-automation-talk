/* vox-marshmallow, desk edition, beat style, NEXT-PLAN format + whisper hook. Plan: promos/vox-marshmallow/PLAN.md.
   Sources: Mischel, Shoda & Rodriguez (1989) Science 244 (Stanford preschool delay-of-gratification studies and follow-ups).
   Watts, Duncan & Quan (2018) Psychological Science 29(7): 900+ children; the association with later achievement was about half the
   original, and about two-thirds smaller again after controlling for family background and early cognitive ability.
   Kidd, Palmeri & Aslin (2013) Cognition 126(1): 28 children; after an unreliable adult they waited about 3 minutes on average,
   after a reliable adult about 12 minutes. Gap bars are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const scaleTo = (s, el, at, from, to, dur, o = {}) => {   /* horizontal bar resizes from its own left end */
  el.style.transformBox = 'fill-box'; el.style.transformOrigin = '0% 50%';
  if (o.sfx) s.sfx(o.sfx, at, { gain: o.gain ?? .6 });
  s.anim(tt => { const u = C((tt - at) / dur); el.style.transform = `scaleX(${L(from, to, EO(u)).toFixed(4)})`; });
};

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['待てない子は、将来しくじる。\nあなたも、そう思わされて\nきましたよね。',
    '一人きりの部屋で、お菓子を我慢できたら、\nもう一つもらえる。\n有名な実験です。',
    '長く待てた子ほど、後の成績が良かった。\nだから、我慢は才能だと\n言われてきました。',
    'ところが、900人を超える子どもで追試すると、\nその差はぐっと小さくなりました。',
    'しかも、家の豊かさや、\nもともとの学力をそろえると、\n差はさらに縮みました。',
    '別の実験では、\n約束を破られた子は3分で食べ、\n守られた子は12分待てました。',
    'つまり答えは、ほとんどノー。\n成功とつながっていたのは、\n我慢強さより、育った環境でした。',
    '待てなかった子は、\nダメなんじゃない。\n待つ理由が、なかっただけです。'],
  foot: '出典：Mischel ら (1989, Science)、Watts, Duncan & Quan (2018, Psychological Science, 900人超)、Kidd, Palmeri & Aslin (2013, Cognition, 28人・平均の待ち時間)<br>成績の差の棒は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['我慢できる子は、', '本当に<u>成功</u>するのか'], build(s) {
      s.punch('我慢できる子\n本当に\n成功する？', 0, { style: 'hold', veil: .45, dur: 2.0, y: 1180, size: 135, rot: -2 });
      s.piece(H.print(PR('plate.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: -1.5, at: .05, w: 900 });
      s.tape(440, 410, -5, .3, 170);
      s.piece(H.sticky([['待てない子は', 40, 700], ['しくじる？', 62]], 460, 250, 'pink'), { x: 300, y: 1090, rot: -4, at: s.line(0, 2.1), mode: 'pop', w: 460 });
    } },
    { line: 1, area: [1, 0], head: ['一人きりで、', 'お菓子を<u>我慢</u>'], build(s) {
      s.piece(`<img src="${PR('timer-sticker.png')}" width="380">`, { x: 90, y: 470, rot: -7, at: s.line(1, .1), w: 380 });
      s.piece(H.sticky([['今食べる', 40, 700], ['1個', 96]], 360, 280, 'blue'), { x: 560, y: 500, rot: 5, at: s.line(1, 1.6), mode: 'pop', w: 360 });
      s.piece(H.sticky([['待てたら', 40, 700], ['2個', 96]], 360, 280, ''), { x: 520, y: 860, rot: -4, at: s.line(1, 2.8), mode: 'pop', w: 360 });
    } },
    { line: 2, area: [2, 0], head: ['待てた子ほど、', '<u>成績</u>が良かった'], build(s) {
      const W = 920, Hh = 700;
      const inner = `${H.mono(40, 54, 'LATER GRADES', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(60, 215, '待てなかった子', { size: 36, weight: 900 })}<rect id="g1" x="360" y="170" width="260" height="64" fill="#9AA8B0"/>
        ${H.sans(60, 375, '長く待てた子', { size: 36, weight: 900 })}<rect id="g2" x="360" y="330" width="500" height="64" fill="${H.TEAL}"/>
        <g id="gl" opacity="0">${H.rule(80, W - 80, 480)}${H.sans(W / 2, 590, '我慢は、才能？', { size: 64, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: 1, at: s.line(2, .05), w: W });
      s.grow($('g1'), s.line(2, .6), .5); s.grow($('g2'), s.line(2, 1.4), .8);
      s.show($('gl'), s.line(2, 3.6), { sfx: 'thud' });
    } },
    { line: 3, area: [3, 0], head: ['900人でやり直すと、', '差は<u>小さく</u>'], build(s) {
      const W = 920, Hh = 700;
      const inner = `${H.mono(40, 54, 'GAP IN LATER GRADES', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <g id="nn" opacity="0">${H.sans(W / 2, 220, '900人超', { size: 120, anchor: 'middle', weight: 900, color: H.TEAL })}</g>
        ${H.sans(60, 395, '昔の実験', { size: 34, weight: 900, color: '#999' })}<rect x="300" y="350" width="560" height="60" fill="#D9D2C3"/>
        ${H.sans(60, 525, 'やり直し', { size: 34, weight: 900 })}<rect id="gp" x="300" y="480" width="560" height="60" fill="${H.TEAL}"/>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: -1, at: s.line(3, .05), w: W });
      s.show($('nn'), s.line(3, 1.0), { sfx: 'hit', gain: .6 });
      scaleTo(s, $('gp'), s.line(3, 2.9), 1, .5, .7, { sfx: 'swish' });
    } },
    { line: 4, area: [3, 1], head: ['家の豊かさをそろえると、', '差は<u>さらに縮む</u>'], build(s) {
      const W = 920, Hh = 700;
      const inner = `${H.mono(40, 54, 'SAME HOMES, SAME STARTING ABILITY', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <g id="c1" opacity="0"><rect x="70" y="110" width="360" height="90" rx="45" fill="#F3E6B8"/>${H.sans(250, 170, '家の豊かさ', { size: 40, anchor: 'middle', weight: 900 })}</g>
        <g id="c2" opacity="0"><rect x="470" y="110" width="390" height="90" rx="45" fill="#F3E6B8"/>${H.sans(665, 170, 'もともとの学力', { size: 40, anchor: 'middle', weight: 900 })}</g>
        ${H.sans(60, 335, '昔の実験', { size: 34, weight: 900, color: '#999' })}<rect x="300" y="290" width="560" height="60" fill="#D9D2C3"/>
        ${H.sans(60, 465, 'そろえると', { size: 34, weight: 900 })}<rect id="gq" x="300" y="420" width="280" height="60" fill="${H.TEAL}"/>
        <g id="gz" opacity="0">${H.sans(W / 2, 620, '我慢の差は、ほんの少し', { size: 46, anchor: 'middle', weight: 900, color: H.TEAL })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: 1, at: s.line(4, .05), w: W });
      s.show($('c1'), s.line(4, .6), { sfx: 'pop' }); s.show($('c2'), s.line(4, 1.6), { sfx: 'pop' });
      scaleTo(s, $('gq'), s.line(4, 3.0), 1, .33, .7, { sfx: 'swish' });
      s.show($('gz'), s.line(4, 3.8));
    } },
    { line: 5, area: [2, 1], head: ['約束を破られた子は、', '<u>3分</u>で食べた'], build(s) {
      const W = 920, Hh = 700;
      const inner = `${H.mono(40, 54, 'AVERAGE WAIT · 28 CHILDREN', { size: 17, ls: 4 })}
        ${H.sans(60, 215, '約束を破られた', { size: 36, weight: 900 })}<rect id="w1" x="400" y="170" width="110" height="64" fill="#9AA8B0"/><g id="t1" opacity="0">${H.sans(530, 220, '3分', { size: 54, weight: 900 })}</g>
        ${H.sans(60, 375, '約束を守られた', { size: 36, weight: 900 })}<rect id="w2" x="400" y="330" width="440" height="64" fill="${H.TEAL}"/><g id="t2" opacity="0">${H.sans(830, 440, '12分', { size: 54, weight: 900, anchor: 'end', color: H.TEAL })}</g>
        <g id="wl" opacity="0">${H.rule(80, W - 80, 510)}${H.sans(W / 2, 610, '待てるかは、大人しだい', { size: 52, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: -1, at: s.line(5, .05), w: W });
      s.grow($('w1'), s.line(5, 1.2), .4); s.show($('t1'), s.line(5, 1.9), { sfx: 'hit', gain: .5 });
      s.grow($('w2'), s.line(5, 2.8), 1.0); s.show($('t2'), s.line(5, 4.0), { sfx: 'hit', gain: .6 });
      s.show($('wl'), s.line(5, 4.6));
      s.punch('約束しだい', s.line(5, 4.4), { y: 1340, size: 140 });
    } },
    { line: 6, area: [1, 1], head: ['答えは、', 'ほとんど<u>ノー</u>'], build(s) {
      const W = 880, Hh = 660;
      const inner = `${H.mono(40, 54, 'THE ANSWER', { size: 17, ls: 4 })}
        <g id="a1" opacity="0">${H.sans(W / 2, 170, '成功とつながっていたのは', { size: 46, anchor: 'middle', weight: 900 })}</g>
        <g id="a2" opacity="0">${H.sans(W / 2, 300, '我慢強さ', { size: 64, anchor: 'middle', weight: 900, color: '#999' })}<path d="M290 280H590" stroke="${H.INK}" stroke-width="8"/></g>
        <g id="a3" opacity="0">${H.rule(80, W - 80, 380)}${H.sans(W / 2, 510, '育った環境', { size: 96, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 500, rot: -1, at: s.line(6, .05), w: W });
      s.show($('a1'), s.line(6, 1.6), { sfx: 'hit', gain: .6 }); s.show($('a2'), s.line(6, 3.4)); s.show($('a3'), s.line(6, 4.4), { sfx: 'thud' });
      s.punch('環境', s.line(6, 4.6), { y: 1340, size: 170, color: H.RED });
    } },
    { line: 7, area: [0, 1], head: ['待てなかった子は、', '<u>ダメ</u>じゃない'], build(s) {
      s.piece(H.print(PR('plate.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: 1.5, at: s.line(7, .05), w: 900 });
      s.piece(H.sticky([['待つ理由が', 40, 700], ['なかった', 80]], 480, 280, ''), { x: 300, y: 1090, rot: 4, at: s.line(7, 2.6), mode: 'pop', w: 480 });
    } },
  ],
});
