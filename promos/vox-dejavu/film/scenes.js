/* vox-dejavu, desk edition, beat style, cold open. Plan: promos/vox-dejavu/PLAN.md. Theme: why déjà vu happens.
   Sources: Brown (2003) Psychological Bulletin 129 (about 60% have experienced it, frequency falls with age, linked to stress and
   fatigue; most common at 15-25 per SMU summary of Brown 2004); Cleary et al. (2012) Consciousness and Cognition (Colorado State, rooms
   built in The Sims: same object layout as a forgotten room -> most déjà vu); Cleary & Claxton (2018) Psychological Science (feeling of
   prediction, confident, but not accurate); Urquhart, Sivakumaran, Macfarlane & O'Connor (2021) Memory 29(7) (fMRI, memory-conflict regions).
   Age bars and confidence bars are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const person = (x, y, c, id) => `<g ${id ? `id="${id}" opacity="0"` : ''}><circle cx="${x}" cy="${y}" r="22" fill="${c}"/><path d="M${x - 30} ${y + 86}Q${x - 30} ${y + 30} ${x} ${y + 30}Q${x + 30} ${y + 30} ${x + 30} ${y + 86}Z" fill="${c}"/></g>`;
/* a 3x3 room plan with icons at given cells */
const room = (ox, oy, items, col, id) => `<g ${id ? `id="${id}"` : ''}><rect x="${ox}" y="${oy}" width="330" height="330" fill="#fff" stroke="${H.INK}" stroke-width="5"/>
  ${items.map(([r, c, sh]) => { const x = ox + 55 + c * 110, y = oy + 55 + r * 110;
    return sh === 'c' ? `<circle cx="${x}" cy="${y}" r="34" fill="${col}"/>` : sh === 's' ? `<rect x="${x - 34}" y="${y - 34}" width="68" height="68" fill="${col}"/>` : `<path d="M${x} ${y - 38}L${x + 38} ${y + 30}H${x - 38}Z" fill="${col}"/>`; }).join('')}</g>`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [3, 3],
  outro: { after: .25, dur: 1.9, fit: .72 },
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['初めての場所なのに、\n来たことがある気がする。\n予知？　いいえ。それは、あなたの記憶が、\n自分のまちがいに気づいた瞬間\nなのかもしれません。',
    'デジャヴを経験したことがある人は、\n6割ほど。15歳から25歳に一番多く、\n年をとるにつれて減っていきます。',
    '疲れているときや、\nストレスがあるときにも、\n起きやすいとされます。',
    '2012年、アメリカの\nコロラド州立大学は、\nゲームで作った部屋を、\n次々に人に見せました。',
    '見た目はまったく違うのに、\n家具の配置だけが、\n前に見て忘れた部屋と同じ。\nそのとき、デジャヴが\n一番多く起きたのです。',
    '「この先、何が起きるか分かる」。\nそんな感じも、よく一緒に来ます。',
    '2018年の実験では、\nその予感がした人は、自信満々でした。\nでも実際には、当たっていませんでした。',
    'イギリスの研究では、デジャヴの最中、\n記憶のくい違いを調べる\n脳の場所が働いていました。\n「なじみがある」と「覚えがない」の、\nぶつかり合いです。',
    'デジャヴは、予知でも、\n不思議な力でもない。\nあなたの脳が、記憶のまちがいに\n気づいた合図です。'],
  foot: '出典：Brown (2003, Psychological Bulletin)、Cleary ら (2012, Consciousness and Cognition)、Cleary & Claxton (2018, Psychological Science)、Urquhart, O\'Connor ら (2021, Memory)<br>年齢と自信の棒は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['デジャヴは、', 'なぜ<u>起きる</u>のか'], build(s) {
      s.punch('初めてなのに、\n知ってる\n気がする…', 0, { style: 'hold', veil: true, dur: 2.0, y: 900, size: 125, rot: -2 });
      s.piece(H.print(PR('room.jpg'), 900, 820, { caption: '写真　AI生成イメージ' }), { x: 90, y: 440, rot: -1.5, at: .05, w: 900 });
      s.tape(440, 420, -5, .3, 170);
      s.piece(H.sticky([['来たこと', 36, 700], ['ある…？', 76]], 400, 270, 'blue'), { x: 90, y: 1060, rot: -6, at: s.line(0, .8), mode: 'pop', w: 400 });
      s.piece(H.stamp('予知？', H.INK, 64), { x: 580, y: 1100, rot: 8, at: s.line(0, 2.6), mode: 'pop', w: 340 });
    } },
    { line: 1, area: [1, 0], head: ['経験者は6割、', '<u>若い人</u>ほど多い'], build(s) {
      const W = 920, Hh = 900;
      const ages = [['15〜25', 300], ['26〜40', 210], ['41〜60', 130], ['61〜', 70]];
      const inner = `${H.mono(40, 54, 'DÉJÀ VU', { size: 17, ls: 4 })}
        ${[...Array(10)].map((_, i) => person(110 + i * 78, 120, '#D9D2C3') + person(110 + i * 78, 120, H.RED, 'pp' + i)).join('')}
        <g id="pl" opacity="0">${H.sans(W / 2, 290, '経験あり 約6割', { size: 48, anchor: 'middle', weight: 900, color: H.RED })}</g>
        ${H.sans(W - 40, 360, '起きやすさ・模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M80 800H${W - 40}" stroke="${H.INK}" stroke-width="3"/>
        ${ages.map(([a, h], i) => `<rect id="ag${i}" x="${120 + i * 190}" y="${800 - h}" width="130" height="${h}" fill="${i ? H.INK : H.RED}" style="transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0)"/>${H.sans(185 + i * 190, 850, a + '歳', { size: 28, anchor: 'middle' })}`).join('')}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 430, rot: -1, at: s.line(1, .05), w: W });
      for (let i = 0; i < 6; i++) s.show($('pp' + i), s.line(1, .5) + i * .163, { sfx: i % 2 ? false : 'pop', d: .08 });
      s.show($('pl'), s.line(1, 1.6));
      const bo = u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
      ages.forEach((_, i) => { const t = s.line(1, 3.0) + i * .326; s.sfx(i ? 'pop' : 'thud', t, { gain: .4 }); s.anim(tt => { const e = document.getElementById('ag' + i); if (e) e.style.transform = `scaleY(${bo(C((tt - t) / .326)).toFixed(4)})`; }); });
    } },
    { line: 2, area: [2, 0], head: ['疲れやストレスで、', '<u>起きやすい</u>'], build(s) {
      s.piece(H.sticky([['疲れている', 64]], 440, 260, ''), { x: 110, y: 560, rot: -5, at: s.line(2, .3), mode: 'pop', w: 440 });
      s.piece(H.sticky([['ストレス', 72]], 440, 260, 'pink'), { x: 520, y: 760, rot: 5, at: s.line(2, 1.3), mode: 'pop', w: 440 });
    } },
    { line: 3, area: [2, 1], head: ['ゲームで作った', '<u>部屋</u>を見せた'], build(s) {
      s.piece(H.clipping({ id: 'cl', kicker: 'CLEARY ET AL. · COLORADO STATE · 2012', lines: ['Familiarity from the', 'configuration of objects'], underline: [50, 560, 1], note: 'Consciousness and Cognition', h: 330, size: 44 }), { x: 100, y: 450, rot: -1.2, at: s.line(3, .05), w: 880 });
      s.piece(`<img src="${PR('chair-sticker.png')}" width="320">`, { x: 600, y: 860, rot: 6, at: s.line(3, 2.6), w: 320 });
      s.piece(H.sticky([['見た目の', 34, 700], ['違う部屋', 64]], 400, 260, 'blue'), { x: 120, y: 900, rot: -4, at: s.line(3, 3.6), mode: 'pop', w: 400 });
    } },
    { line: 4, area: [1, 1], head: ['配置だけ', '<u>同じ</u>だと起きる'], build(s) {
      const W = 920, Hh = 760;
      const A = [[0, 0, 'c'], [1, 2, 's'], [2, 1, 't']], B = [[0, 0, 's'], [1, 2, 't'], [2, 1, 'c']];
      const inner = `${H.mono(40, 54, 'SAME LAYOUT · DIFFERENT LOOK', { size: 17, ls: 4 })}
        ${H.sans(225, 130, '前に見て忘れた部屋', { size: 28, anchor: 'middle', color: '#888' })}${H.sans(695, 130, '新しい部屋', { size: 28, anchor: 'middle', weight: 900 })}
        <g opacity=".45">${room(60, 160, A, '#888')}</g>${room(530, 160, B, H.TEAL)}
        ${A.map(([r, c], i) => `<path id="lk${i}" d="M${60 + 55 + c * 110} ${160 + 55 + r * 110}L${530 + 55 + c * 110} ${160 + 55 + r * 110}" stroke="${H.RED}" stroke-width="5" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>`).join('')}
        <g id="dv" opacity="0">${H.sans(W / 2, 620, '配置が同じ → デジャヴ最多', { size: 44, anchor: 'middle', weight: 900, color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 470, rot: 1, at: s.line(4, .05), w: W });
      for (let i = 0; i < 3; i++) s.draw($('lk' + i), s.line(4, 3.0) + i * .326, .33, { sfx: i ? false : 'swish' });
      s.show($('dv'), s.line(4, 4.6), { sfx: 'hit', gain: .6 });
    } },
    { line: 5, area: [0, 1], head: ['「次に何が起きるか', '<u>分かる</u>」'], build(s) {
      s.piece(H.sticky([['この先', 40, 700], ['分かる…', 96]], 500, 360, 'pink'), { x: 290, y: 600, rot: -4, at: s.line(5, .1), mode: 'pop', w: 500 });
    } },
    { line: 6, area: [0, 2], head: ['予感は、', '<u>当たらない</u>'], build(s) {
      s.piece(H.clipping({ id: 'cc', kicker: 'CLEARY & CLAXTON · 2018', lines: ['Déjà vu: an illusion', 'of prediction'], underline: [50, 520, 1], note: 'Psychological Science', h: 320, size: 44 }), { x: 100, y: 420, rot: 1, at: s.line(6, .05), w: 880 });
      const W = 880, Hh = 440;
      const inner = `${H.mono(40, 50, 'PREDICTION', { size: 17, ls: 4 })}${H.sans(W - 40, 50, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(60, 150, '自信', { size: 40, weight: 900, color: H.RED })}<rect id="cf" x="220" y="105" width="600" height="64" fill="${H.RED}"/>
        ${H.sans(60, 280, '当たり', { size: 40, weight: 900 })}<rect x="220" y="235" width="600" height="64" fill="#D9D2C3"/><rect id="ac" x="220" y="235" width="160" height="64" fill="${H.INK}"/>
        <g id="al" opacity="0">${H.sans(400, 280, 'ふつうと同じ', { size: 32, weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 780, rot: -1, at: s.line(6, 1.0), w: W });
      s.grow($('cf'), s.line(6, 2.0), 1.3); s.grow($('ac'), s.line(6, 4.4), .33); s.show($('al'), s.line(6, 4.8), { sfx: 'thud' });
      s.punch('当たらない', s.line(6, 4.9), { y: 1320, size: 140 });
    } },
    { line: 7, area: [1, 2], head: ['脳の中の', '<u>ぶつかり合い</u>'], build(s) {
      const W = 920, Hh = 740;
      const inner = `${H.mono(40, 54, "URQUHART, O'CONNOR ET AL. · 2021 · fMRI", { size: 17, ls: 4 })}
        <g id="m1"><rect x="60" y="200" width="330" height="160" rx="16" fill="${H.TEAL}"/>${H.sans(225, 270, 'なじみが', { size: 40, anchor: 'middle', color: '#fff', weight: 900 })}${H.sans(225, 325, 'ある', { size: 40, anchor: 'middle', color: '#fff', weight: 900 })}</g>
        <g id="m2"><rect x="530" y="200" width="330" height="160" rx="16" fill="${H.INK}"/>${H.sans(695, 270, '覚えが', { size: 40, anchor: 'middle', color: '#fff', weight: 900 })}${H.sans(695, 325, 'ない', { size: 40, anchor: 'middle', color: '#fff', weight: 900 })}</g>
        <g id="bang" opacity="0"><path d="M460 190l24 60 60-24-36 54 56 30-64 10 10 64-50-42-40 50 4-66-62-4 54-36-34-56 60 26z" fill="${H.RED}"/></g>
        <g id="ml" opacity="0">${H.sans(W / 2, 520, '記憶のくい違いを調べる場所が', { size: 36, anchor: 'middle', weight: 900 })}${H.sans(W / 2, 580, '働いていた', { size: 36, anchor: 'middle', weight: 900, color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 470, rot: 1, at: s.line(7, .05), w: W });
      const t = s.line(7, 5.6);
      s.anim(tt => { const u = C((tt - t) / .326), b = EI(u), e1 = document.getElementById('m1'), e2 = document.getElementById('m2'); if (e1) e1.setAttribute('transform', `translate(${(40 * b).toFixed(1)} 0)`); if (e2) e2.setAttribute('transform', `translate(${(-40 * b).toFixed(1)} 0)`); });
      s.sfx('swish', t); s.show($('bang'), t + .326, { sfx: 'hit', gain: .8 });
      s.show($('ml'), s.line(7, 1.6));
    } },
    { line: 8, area: [2, 2], head: ['デジャヴは、', '記憶の<u>合図</u>'], build(s) {
      s.piece(H.cover({ kicker: 'DÉJÀ VU', lines: ['予知でなく', '記憶の', 'まちがいに', '気づく合図'], note: 'BROWN 2003 · CLEARY 2012/2018 · O\'CONNOR 2021' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
      s.punch('合図', s.line(8, 4.0), { y: 1250, size: 220, color: H.RED });
    } },
  ],
});
