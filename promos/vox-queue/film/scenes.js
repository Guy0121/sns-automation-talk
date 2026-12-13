/* vox-queue, desk edition, beat style, NEXT-PLAN format (8 lines, 4x2 desk, light cold open, explicit answer).
   Plan: promos/vox-queue/PLAN.md. Sources: Bill Hammack, "Mathematics of Lines" (engineerguy.com, 2004): with three lines your
   line is the fastest only one time in three; one queue feeding several registers. Redelmeier & Tibshirani (1999) Nature 401:35
   and the University of Toronto summary: 70% judged the next lane faster although it was slightly slower. Trial grid is illustrative. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const person = (x, y, c, id) => `<g ${id ? `id="${id}" opacity="0"` : ''}><circle cx="${x}" cy="${y}" r="20" fill="${c}"/><path d="M${x - 27} ${y + 78}Q${x - 27} ${y + 27} ${x} ${y + 27}Q${x + 27} ${y + 27} ${x + 27} ${y + 78}Z" fill="${c}"/></g>`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['あなたが並んだレジだけ、なぜか遅い。\n気のせいではありません。\n本当に、隣の方が速いことが多いのです。',
    '列が3つあるとします。\nどの列にも、もたつく客が\nランダムに現れる。',
    'すると、あなたの列が一番速い確率は、\n3回に1回だけ。',
    'つまり3回に2回は、どこかの列に負ける。\n運が悪いのではなく、数の問題です。',
    'しかも、脳がそれを大げさにします。',
    '道路の実験では、隣の車線が\n実は少し遅いのに、7割の人が\n隣の方が速いと答えました。\n抜かれる場面ばかり、目に残るからです。',
    'だから答えは、隣のレジは\n本当に速いことが多く、\nしかも実際以上に速く見える。',
    '負けない並び方は一つ。\n一本の列から空いたレジへ進む、\nフォーク並び。そこでは、運の差が消えます。'],
  foot: '出典：B. Hammack「Mathematics of Lines」(2004)、Redelmeier & Tibshirani (1999, Nature)、トロント大学の紹介記事<br>3回の勝ち負けの図は説明のための例。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['隣のレジは、', 'なぜ<u>速く見える</u>のか'], build(s) {
      s.punch('隣の列、\nなぜ\n速い？', 0, { style: 'hold', veil: .45, dur: 2.0, y: 1180, size: 150, rot: -2 });
      s.piece(H.print(PR('checkout.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: -1.5, at: .05, w: 900 });
      s.tape(440, 410, -5, .3, 170);
      s.piece(H.sticky([['あなたの列だけ', 34, 700], ['遅い…', 80]], 420, 270, 'blue'), { x: 90, y: 1100, rot: -5, at: s.line(0, .8), mode: 'pop', w: 420 });
      s.piece(H.stamp('気のせい？', H.INK, 56), { x: 560, y: 1150, rot: 8, at: s.line(0, 2.4), mode: 'pop', w: 400 });
    } },
    { line: 1, area: [1, 0], head: ['どの列にも、', '<u>もたつく客</u>が出る'], build(s) {
      const W = 920, Hh = 700, lanes = ['あなた', '隣 1', '隣 2'];
      const inner = `${H.mono(40, 54, 'THREE LINES', { size: 17, ls: 4 })}
        ${lanes.map((n, i) => { const y = 150 + i * 190; return `${H.sans(60, y + 60, n, { size: 34, weight: 900, color: i ? H.INK : H.TEAL })}<path d="M200 ${y + 100}H${W - 60}" stroke="#D9D2C3" stroke-width="6"/>${[0, 1, 2, 3, 4].map(k => person(260 + k * 120, y, i ? H.INK : H.TEAL)).join('')}`; }).join('')}
        ${[[0, 2], [1, 4], [2, 1]].map(([i, k], j) => person(260 + k * 120, 150 + i * 190, H.RED, 'sl' + j)).join('')}
        <g id="sl" opacity="0">${H.sans(W / 2, 680, '赤い人＝もたつく客（どこに出るかは運）', { size: 30, anchor: 'middle', color: H.RED, weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh + 20), { x: 80, y: 480, rot: -1, at: s.line(1, .05), w: W });
      for (let j = 0; j < 3; j++) s.show($('sl' + j), s.line(1, 2.6) + j * .326, { sfx: 'hit', gain: .4 });
      s.show($('sl'), s.line(1, 3.8));
    } },
    { line: 2, area: [2, 0], head: ['あなたの列が一番速いのは', '<u>3回に1回</u>'], build(s) {
      const W = 920, Hh = 640;
      const inner = `${H.mono(40, 54, 'WHO WINS · 3 TRIES', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '例', { anchor: 'end', size: 22, weight: 500 })}
        ${['1回目', '2回目', '3回目'].map((n, r) => `${H.sans(60, 170 + r * 170, n, { size: 34, weight: 900 })}${['あなた', '隣 1', '隣 2'].map((l, c) => `<rect x="${230 + c * 220}" y="${110 + r * 170}" width="190" height="100" rx="14" fill="#fff" stroke="${H.INK}" stroke-width="3"/>${H.sans(325 + c * 220, 172 + r * 170, l, { size: 30, anchor: 'middle', color: c ? H.INK : H.TEAL })}`).join('')}`).join('')}
        ${[[0, 0], [1, 2], [2, 1]].map(([r, c], j) => `<g id="w${j}" opacity="0"><rect x="${230 + c * 220}" y="${110 + r * 170}" width="190" height="100" rx="14" fill="${c ? H.RED : H.TEAL}"/>${H.sans(325 + c * 220, 175 + r * 170, '1位', { size: 44, anchor: 'middle', color: '#fff', weight: 900 })}</g>`).join('')}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: 1, at: s.line(2, .05), w: W });
      for (let j = 0; j < 3; j++) s.show($('w' + j), s.line(2, .6) + j * .652, { sfx: 'hit', gain: .5 });
    } },
    { line: 3, area: [3, 0], head: ['3回に2回は、', '<u>どこかに負ける</u>'], build(s) {
      const W = 880, Hh = 520;
      const inner = `${H.mono(40, 54, 'YOUR LINE', { size: 17, ls: 4 })}
        ${[0, 1, 2].map(i => `<g id="o${i}" opacity="0"><circle cx="${190 + i * 250}" cy="230" r="100" fill="${i ? H.RED : H.TEAL}"/>${H.sans(190 + i * 250, 248, i ? '負け' : '勝ち', { size: 50, anchor: 'middle', color: '#fff', weight: 900 })}</g>`).join('')}
        <g id="ol" opacity="0">${H.sans(W / 2, 450, '運ではなく、数の問題', { size: 44, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 540, rot: -1, at: s.line(3, .05), w: W });
      for (let i = 0; i < 3; i++) s.show($('o' + i), s.line(3, .4) + i * .326, { sfx: i ? 'thud' : 'pop' });
      s.show($('ol'), s.line(3, 2.8));
      s.punch('3回に2回', s.line(3, 1.6), { y: 1300, size: 170 });
    } },
    { line: 4, area: [3, 1], head: ['しかも、脳が', '<u>大げさ</u>にする'], build(s) {
      s.piece(`<img src="${PR('basket-sticker.png')}" width="380">`, { x: 90, y: 520, rot: -6, at: s.line(4, .1), w: 380 });
      s.piece(H.sticky([['脳が', 40, 700], ['大げさに', 84]], 480, 320, 'pink'), { x: 430, y: 760, rot: 5, at: s.line(4, .6), mode: 'pop', w: 480 });
    } },
    { line: 5, area: [2, 1], head: ['隣が遅くても、', '<u>7割</u>が「速い」'], build(s) {
      const W = 920, Hh = 780;
      const inner = `${H.mono(40, 54, 'NEXT LANE · DRIVERS', { size: 17, ls: 4 })}
        ${[...Array(10)].map((_, i) => person(110 + i * 78, 130, '#D9D2C3') + person(110 + i * 78, 130, H.RED, 'pp' + i)).join('')}
        <g id="pl" opacity="0">${H.sans(W / 2, 300, '10人中7人「隣が速い」', { size: 48, anchor: 'middle', weight: 900, color: H.RED })}${H.sans(W / 2, 360, '（本当は隣が少し遅い映像）', { size: 30, anchor: 'middle' })}</g>
        ${H.sans(80, 480, 'あなた', { size: 34, weight: 900, color: H.TEAL })}<path d="M220 470H860" stroke="#D9D2C3" stroke-width="40"/>
        ${H.sans(80, 590, '隣', { size: 34, weight: 900 })}<path d="M220 580H860" stroke="#D9D2C3" stroke-width="40"/>
        <rect id="car" x="220" y="560" width="110" height="40" rx="10" fill="${H.INK}"/><rect x="500" y="450" width="110" height="40" rx="10" fill="${H.TEAL}"/>
        <g id="cl" opacity="0">${H.sans(W / 2, 700, '抜かれる場面だけ、目に残る', { size: 38, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 450, rot: 1, at: s.line(5, .05), w: W });
      for (let i = 0; i < 7; i++) s.show($('pp' + i), s.line(5, 2.4) + i * .163, { sfx: i % 2 ? false : 'pop', d: .08 });
      s.show($('pl'), s.line(5, 3.6), { sfx: 'hit', gain: .5 });
      const t = s.line(5, 5.4); s.sfx('swish', t);
      s.anim(tt => { const e = document.getElementById('car'); if (e) e.setAttribute('x', (220 + 560 * EO(C((tt - t) / .978))).toFixed(1)); });
      s.show($('cl'), t + .652);
    } },
    { line: 6, area: [1, 1], head: ['答えは、', '本当に<u>速い</u>ことが多い'], build(s) {
      const W = 880, Hh = 640;
      const inner = `${H.mono(40, 54, 'THE ANSWER', { size: 17, ls: 4 })}
        <g id="a1" opacity="0">${H.sans(W / 2, 200, '隣のレジは', { size: 48, anchor: 'middle', weight: 900 })}${H.sans(W / 2, 300, '本当に速いことが多い', { size: 64, anchor: 'middle', weight: 900, color: H.RED })}</g>
        <g id="a2" opacity="0">${H.rule(80, W - 80, 380)}${H.sans(W / 2, 470, 'しかも', { size: 40, anchor: 'middle' })}${H.sans(W / 2, 550, '実際以上に速く見える', { size: 56, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 500, rot: -1, at: s.line(6, .05), w: W });
      s.show($('a1'), s.line(6, .6), { sfx: 'hit', gain: .7 }); s.show($('a2'), s.line(6, 2.6));
      s.punch('本当に速い', s.line(6, 1.4), { y: 1330, size: 140, color: H.RED });
    } },
    { line: 7, area: [0, 1], head: ['負けない並び方は、', '<u>フォーク並び</u>'], build(s) {
      s.piece(H.print(PR('checkout.jpg'), 900, 640, { caption: '写真　AI生成イメージ' }), { x: 90, y: 420, rot: 1.5, at: s.line(7, .05), w: 900 });
      const W = 880, Hh = 420;
      const inner = `${H.mono(40, 50, 'ONE LINE → ANY FREE REGISTER', { size: 17, ls: 4 })}
        ${[0, 1, 2, 3].map(k => person(80 + k * 90, 230, H.TEAL)).join('')}
        ${[0, 1, 2].map(i => `<path id="fk${i}" d="M430 270C540 270 560 ${130 + i * 120} 680 ${130 + i * 120}" fill="none" stroke="${H.RED}" stroke-width="8" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/><rect x="700" y="${100 + i * 120}" width="130" height="64" rx="10" fill="${H.INK}"/>${H.sans(765, 142 + i * 120, 'レジ', { size: 28, anchor: 'middle', color: '#fff', weight: 900 })}`).join('')}
        <g id="fl" opacity="0">${H.sans(W / 2, 400, '運の差が消える', { size: 40, anchor: 'middle', weight: 900, color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 1000, rot: -1, at: s.line(7, 1.6), w: W });
      for (let i = 0; i < 3; i++) s.draw($('fk' + i), s.line(7, 2.6) + i * .163, .33, { sfx: i ? false : 'swish' });
      s.show($('fl'), s.line(7, 4.6), { sfx: 'thud' });
    } },
  ],
});
