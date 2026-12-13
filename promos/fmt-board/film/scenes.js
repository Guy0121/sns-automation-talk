/* FORMAT C "chalkboard" (variation test, 2026-12-13). Same narration/timing as vox-lottery (copied locally, not committed).
   Look: a dark green board; every diagram is DRAWN stroke by stroke in chalk on the beat (the viewer watches the idea being built),
   hand-written type (Klee One), yellow chalk for the key word, calmer camera (motion 1.3). Built for clarity. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../../vox-lottery/build/print/${n}`;
const W8 = '#F4F1E6', YE = '#F6D55C', PK = '#F2A7B6';
const svg = (w, h, inner) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const K = (txt, x, y, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" font-family="Klee One" font-weight="600" font-size="${o.size || 64}" fill="${o.color || W8}">${txt}</text>`;
const P = (id, d, o = {}) => `<path id="${id}" d="${d}" fill="none" stroke="${o.color || W8}" stroke-width="${o.w || 9}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;

DESK.define({
  timing: 'timing.json',
  desk: [4, 2],
  deskColor: '#23392F',
  theme: 'board',
  motion: 1.3,
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['あなたが払った300円。\n戻ってくるのは、平均で150円以下。\n宝くじは、買った瞬間に\n半分を失う仕組みです。',
    'これは法律で決まっています。\n当たりに回せるのは、売り上げの半分まで。\n残りは、自治体の事業や経費に回ります。',
    'しかも、年末ジャンボの1等は、\n2000万枚に1枚。',
    '毎日1枚ずつ買っても、\n当たるまでに何万年もかかる確率です。',
    'では、なぜ買うのか。人の脳は、\nとても小さな確率を、\n実際より大きく感じるからです。',
    '2000万分の1も、頭の中では\n「もしかしたら」に変わるのです。',
    'つまり答えは、お金としては損。\nでも人は、「もしかしたら」を\n買っている。',
    '当たらないのに買うのは、\nバカだからではない。脳が、\n小さな夢を大きく見せるからです。'],
  foot: 'フォーマット試作 C「黒板の手描き図解」（宝くじの回の音声を流用）',
  scenes: [
    { line: 0, area: [0, 0], head: ['宝くじ、当たらないのに', 'なぜ買うのか'], build(s) {
      s.punch('当たらない\nのに、\nなぜ買う？', 0, { style: 'hold', veil: 0, dur: 2.0, y: 980, size: 150, rot: -2, cls: 'chalk' });
      s.piece(svg(900, 760, `${P('c0', 'M450 120A230 230 0 1 1 449 120')}${P('c1', 'M450 100V600', { color: YE, w: 10 })}
        <g id="t0" opacity="0">${K('300円', 450, 390, { size: 110 })}</g>
        <g id="t1" opacity="0">${P('x1', 'M520 200L760 540M760 200L520 540', { color: PK, w: 12 })}${K('戻る 150円以下', 450, 700, { size: 64, color: YE })}</g>`), { x: 90, y: 480, at: s.line(0, .3), mode: 'pop', shadow: false, w: 900 });
      s.draw($('c0'), s.line(0, .6), .98, { sfx: 'pen' }); s.show($('t0'), s.line(0, 1.6));
      s.draw($('c1'), s.line(0, 3.0), .33, { sfx: 'swish' }); s.show($('t1'), s.line(0, 3.4)); s.draw($('x1'), s.line(0, 3.4), .33, { sfx: 'pen' });
    } },
    { line: 1, area: [1, 0], head: ['法律で、当たりは', '売上の半分まで'], build(s) {
      let hatch = ''; for (let i = 0; i < 9; i++) hatch += P('hz' + i, `M${50 + i * 50} 330L${100 + i * 50} 130`, { color: PK, w: 7 });
      s.piece(svg(920, 640, `${P('rb', 'M40 130H880V330H40Z')}${P('md', 'M460 90V370', { color: YE, w: 11 })}${hatch}
        <g id="lb" opacity="0">${K('当たり', 250, 450, { size: 64, color: PK })}${K('残り', 670, 450, { size: 64 })}${K('（自治体・経費）', 670, 520, { size: 40 })}</g>
        <g id="lw" opacity="0">${K('法律：半分を超えてはならない', 460, 610, { size: 46, color: YE })}</g>`), { x: 80, y: 520, at: s.line(1, .05), mode: 'pop', shadow: false, w: 920 });
      s.draw($('rb'), s.line(1, .4), .65, { sfx: 'pen' }); s.draw($('md'), s.line(1, 2.4), .33, { sfx: 'swish' });
      for (let i = 0; i < 9; i++) s.draw($('hz' + i), s.line(1, 2.9) + i * .0815, .16, { sfx: i ? false : 'pen' });
      s.show($('lb'), s.line(1, 4.0)); s.show($('lw'), s.line(1, 5.4));
    } },
    { line: 2, area: [2, 0], head: ['1等は', '2000万枚に1枚'], build(s) {
      s.piece(`<div style="font-family:'Klee One';font-weight:600;font-size:150px;color:${YE};text-align:center;width:1000px"><span id="cnt">20,000,000</span></div>
        <div style="font-family:'Klee One';font-weight:600;font-size:88px;color:${W8};text-align:center;width:1000px">枚に 1 枚</div>`, { x: 40, y: 740, at: s.line(2, .1), mode: 'pop', shadow: false, w: 1000 });
      s.count($('cnt'), { from: 0, to: 20000000, at: s.line(2, .3), dur: 2.6 });
      s.piece(svg(700, 60, P('u2', 'M0 30C200 10 500 50 700 25', { color: PK, w: 10 })), { x: 190, y: 960, at: s.line(2, .1), mode: 'pop', shadow: false, w: 700 });
      s.draw($('u2'), s.line(2, 3.0), .33, { sfx: 'pen' });
    } },
    { line: 3, area: [3, 0], head: ['毎日買っても', '何万年'], build(s) {
      /* tally marks 正: five strokes each, one stroke per sixteenth */
      const sei = (ox, oy, k) => [`M${ox} ${oy}H${ox + 90}`, `M${ox + 45} ${oy}V${oy + 100}`, `M${ox + 45} ${oy + 50}H${ox + 85}`, `M${ox + 15} ${oy + 40}V${oy + 100}`, `M${ox - 5} ${oy + 100}H${ox + 95}`].map((d, j) => P(`s${k}_${j}`, d, { w: 7 })).join('');
      let inner = ''; for (let k = 0; k < 12; k++) inner += sei(20 + (k % 6) * 150, 40 + Math.floor(k / 6) * 160, k);
      s.piece(svg(920, 400, inner + `<g id="tl" opacity="0">${K('…これを何万年', 460, 390, { size: 64, color: YE })}</g>`), { x: 80, y: 560, at: s.line(3, .05), mode: 'pop', shadow: false, w: 920 });
      for (let k = 0; k < 12; k++) for (let j = 0; j < 5; j++) s.draw($(`s${k}_${j}`), s.line(3, .3) + (k * 5 + j) * .0408, .08, { sfx: j ? false : 'pen' });
      s.show($('tl'), s.line(3, 2.8)); s.punch('何万年', s.line(3, 3.0), { y: 1270, size: 200, cls: 'chalk yel' });
    } },
    { line: 4, area: [3, 1], head: ['小さな確率を、脳は', '大きく感じる'], build(s) {
      let hatch = ''; for (let i = 0; i < 8; i++) hatch += P('f' + i, `M${240 + i * 50} 400L${280 + i * 50} 300`, { color: PK, w: 7 });
      s.piece(svg(920, 640, `${K('本当', 110, 170, { size: 60 })}${P('b1', 'M220 110H880V190H220Z')}${P('b1f', 'M228 115V185', { color: YE, w: 10 })}
        ${K('感じる', 110, 370, { size: 60, color: PK })}${P('b2', 'M220 300H880V400H220Z')}${hatch}
        <g id="nt" opacity="0">${K('小さいほど、ふくらむ', 460, 540, { size: 54, color: YE })}</g>`), { x: 80, y: 540, at: s.line(4, .05), mode: 'pop', shadow: false, w: 920 });
      s.draw($('b1'), s.line(4, .4), .33, { sfx: 'pen' }); s.draw($('b1f'), s.line(4, 1.0), .16); s.draw($('b2'), s.line(4, 2.0), .33, { sfx: 'pen' });
      for (let i = 0; i < 8; i++) s.draw($('f' + i), s.line(4, 2.6) + i * .0815, .16, { sfx: i ? false : 'pen' });
      s.show($('nt'), s.line(4, 4.0));
    } },
    { line: 5, area: [2, 1], head: ['2000万分の1が', '「もしかしたら」に'], build(s) {
      s.piece(svg(900, 700, `${P('bb', 'M150 380C80 220 260 90 450 120C640 90 820 220 750 380C820 540 600 620 450 580C300 620 80 540 150 380Z')}
        ${P('d1', 'M200 640A26 26 0 1 1 199 640', { w: 7 })}${P('d2', 'M130 700A16 16 0 1 1 129 700', { w: 7 })}
        <g id="mk" opacity="0">${K('もしかしたら', 450, 400, { size: 96, color: YE })}</g>`), { x: 90, y: 480, at: s.line(5, .05), mode: 'pop', shadow: false, w: 900 });
      s.draw($('bb'), s.line(5, .3), .98, { sfx: 'pen' }); s.draw($('d1'), s.line(5, .3), .33); s.draw($('d2'), s.line(5, .5), .33);
      s.show($('mk'), s.line(5, 1.4), { sfx: 'pop' });
    } },
    { line: 6, area: [1, 1], head: ['答えは、', 'お金としては損'], build(s) {
      s.piece(svg(900, 700, `${P('bx', 'M60 120H840V600H60Z', { color: YE, w: 11 })}
        <g id="a1" opacity="0">${K('答え', 450, 230, { size: 60, color: YE })}${K('お金としては 損', 450, 360, { size: 96 })}</g>
        <g id="a2" opacity="0">${K('でも「もしかしたら」を', 450, 470, { size: 60, color: PK })}${K('買っている', 450, 550, { size: 60, color: PK })}</g>
        ${P('ul', 'M520 380C580 390 700 385 760 375', { color: PK, w: 10 })}`), { x: 90, y: 480, at: s.line(6, .05), mode: 'pop', shadow: false, w: 900 });
      s.draw($('bx'), s.line(6, .2), .65, { sfx: 'pen' }); s.show($('a1'), s.line(6, .8), { sfx: 'hit', gain: .6 }); s.draw($('ul'), s.line(6, 1.4), .33, { sfx: 'pen' });
      s.show($('a2'), s.line(6, 2.6));
    } },
    { line: 7, area: [0, 1], head: ['当たらないのに', '買うのは脳のクセ'], build(s) {
      s.piece(H.print(PR('tickets.jpg'), 820, 690, { caption: '写真　AI生成イメージ' }), { x: 130, y: 440, rot: 1.5, at: s.line(7, .05), w: 820 });
      s.tape(470, 420, 4, s.line(7, .4), 170);
      s.punch('バカじゃない', s.line(7, .9), { y: 1250, size: 130, cls: 'chalk' });
      s.punch('脳が\n夢を大きく', s.line(7, 2.9), { y: 1240, size: 140, cls: 'chalk yel' });
    } },
  ],
});
