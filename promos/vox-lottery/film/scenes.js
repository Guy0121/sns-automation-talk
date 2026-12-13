/* vox-lottery, desk edition, beat style, NEXT-PLAN format (50 s, 8 lines, 4x2 desk, light cold open, explicit answer).
   Plan: promos/vox-lottery/PLAN.md. Sources: 当せん金付証票法 第5条 (prize money <= 50% of sales; actual 45-47%, 総務省);
   年末ジャンボ 2026: one 1st prize per unit of 20,000,000 tickets (prefecture notices, 宝くじ公式); overweighting of small
   probabilities (Kahneman & Tversky 1979). "何万年": 20,000,000 / 365 ≈ 55,000 years. Perceived-probability bars are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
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
  foot: '出典：当せん金付証票法 第5条、総務省「宝くじ」資料、年末ジャンボ宝くじ 2026 の発売案内、Kahneman & Tversky (1979)<br>「何万年」は 2000万÷365 の計算。感じ方の棒は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['宝くじ、当たらないのに', 'なぜ<u>買う</u>のか'], build(s) {
      s.punch('当たらない\nのに、\nなぜ買う？', 0, { style: 'hold', veil: .45, dur: 2.0, y: 1180, size: 140, rot: -2 });
      s.piece(H.print(PR('tickets.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: -1.5, at: .05, w: 900 });
      s.tape(440, 410, -5, .3, 170);
      const W = 880, Hh = 300;
      const inner = `${H.sans(60, 90, '払う', { size: 34, weight: 900 })}<rect id="p1" x="200" y="50" width="600" height="60" fill="${H.INK}"/>${H.sans(790, 95, '300円', { size: 34, anchor: 'end', color: '#fff', weight: 900 })}
        ${H.sans(60, 200, '戻る', { size: 34, weight: 900, color: H.RED })}<rect x="200" y="160" width="600" height="60" fill="#D9D2C3"/><rect id="p2" x="200" y="160" width="300" height="60" fill="${H.RED}"/>
        <g id="p2l" opacity="0">${H.sans(520, 205, '150円以下', { size: 34, weight: 900, color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 1120, rot: 1, at: s.line(0, 1.0), w: W });
      s.grow($('p1'), s.line(0, 1.4), .65); s.grow($('p2'), s.line(0, 2.8), .65); s.show($('p2l'), s.line(0, 3.5), { sfx: 'thud' });
    } },
    { line: 1, area: [1, 0], head: ['法律で、当たりは', '売り上げの<u>半分まで</u>'], build(s) {
      const W = 920, Hh = 640;
      const inner = `${H.mono(40, 54, 'WHERE YOUR 300 YEN GOES', { size: 17, ls: 4 })}
        <rect x="60" y="120" width="800" height="150" fill="#D9D2C3"/>
        <rect id="hw" x="60" y="120" width="400" height="150" fill="${H.RED}"/>
        <g id="hl" opacity="0">${H.sans(260, 210, '当たり', { size: 48, anchor: 'middle', color: '#fff', weight: 900 })}${H.sans(260, 330, '半分まで', { size: 40, anchor: 'middle', color: H.RED, weight: 900 })}</g>
        <g id="rl" opacity="0">${H.sans(660, 210, '残り', { size: 48, anchor: 'middle', weight: 900 })}${H.sans(660, 330, '自治体の事業・経費', { size: 34, anchor: 'middle' })}</g>
        <path id="ln" d="M460 100V300" stroke="${H.INK}" stroke-width="6" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
        ${H.sans(W / 2, 470, '当せん金付証票法 第5条', { size: 30, anchor: 'middle' })}${H.sans(W / 2, 530, '「発売総額の5割を超えてはならない」', { size: 30, anchor: 'middle', weight: 900 })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 520, rot: -1, at: s.line(1, .05), w: W });
      s.draw($('ln'), s.line(1, 1.0), .33, { sfx: 'swish' }); s.grow($('hw'), s.line(1, 2.4), .65); s.show($('hl'), s.line(1, 3.1)); s.show($('rl'), s.line(1, 5.0));
    } },
    { line: 2, area: [2, 0], head: ['1等は、', '<u>2000万枚</u>に1枚'], build(s) {
      s.piece(H.numeral({ label: '年末ジャンボ 1等', value: '20,000,000', unit: '枚に1枚', w: 900, h: 280, id: 'nm', color: H.RED }), { x: 90, y: 560, rot: -1, at: s.line(2, .05), w: 900 });
      s.count($('nm'), { from: 0, to: 20000000, at: s.line(2, .6), dur: 2.0 });
    } },
    { line: 3, area: [3, 0], head: ['毎日買っても、', '<u>何万年</u>'], build(s) {
      const W = 880, Hh = 600, N = 60;
      let cal = ''; for (let i = 0; i < N; i++) cal += `<rect id="c${i}" x="${60 + (i % 12) * 64}" y="${100 + Math.floor(i / 12) * 64}" width="52" height="52" rx="6" fill="#D9D2C3" opacity="0"/>`;
      const inner = `${H.mono(40, 54, 'ONE TICKET A DAY', { size: 17, ls: 4 })}${cal}
        <g id="cl" opacity="0">${H.sans(W / 2, 500, '…これを何万年も続ける確率', { size: 40, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 540, rot: 1, at: s.line(3, .05), w: W });
      for (let i = 0; i < N; i++) s.show($('c' + i), s.line(3, .4) + Math.floor(i / 12) * .163, { sfx: i % 12 ? false : 'pop', d: .06 });
      s.show($('cl'), s.line(3, 1.8));
      s.punch('何万年', s.line(3, 2.6), { y: 1300, size: 180 });
    } },
    { line: 4, area: [3, 1], head: ['脳は、小さな確率を', '<u>大きく</u>感じる'], build(s) {
      const W = 920, Hh = 640;
      const inner = `${H.mono(40, 54, 'REAL vs FELT', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(60, 190, '本当の確率', { size: 34, weight: 900 })}<rect x="300" y="145" width="560" height="64" fill="#D9D2C3"/><rect id="r1" x="300" y="145" width="4" height="64" fill="${H.INK}"/>${H.sans(320, 190, 'ほぼゼロ', { size: 28 })}
        ${H.sans(60, 330, '感じる確率', { size: 34, weight: 900, color: H.RED })}<rect x="300" y="285" width="560" height="64" fill="#D9D2C3"/><rect id="r2" x="300" y="285" width="260" height="64" fill="${H.RED}"/>
        <g id="rl" opacity="0">${H.sans(W / 2, 500, '小さな確率ほど、大きく感じる', { size: 38, anchor: 'middle', weight: 900, color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 520, rot: -1, at: s.line(4, .05), w: W });
      s.grow($('r2'), s.line(4, 2.4), 1.3); s.show($('rl'), s.line(4, 3.8));
    } },
    { line: 5, area: [2, 1], head: ['2000万分の1が、', '<u>もしかしたら</u>に'], build(s) {
      s.piece(`<img src="${PR('jar-sticker.png')}" width="360">`, { x: 90, y: 520, rot: -6, at: s.line(5, .1), w: 360 });
      s.piece(H.sticky([['もしかしたら', 72]], 520, 300, 'pink'), { x: 460, y: 760, rot: 5, at: s.line(5, 1.6), mode: 'pop', w: 520 });
    } },
    { line: 6, area: [1, 1], head: ['答えは、', 'お金としては<u>損</u>'], build(s) {
      const W = 880, Hh = 650;
      const inner = `${H.mono(40, 54, 'THE ANSWER', { size: 17, ls: 4 })}
        <g id="a1" opacity="0">${H.sans(W / 2, 220, 'お金としては', { size: 52, anchor: 'middle', weight: 900 })}${H.sans(W / 2, 360, '損', { size: 120, anchor: 'middle', weight: 900, color: H.RED })}</g>
        <g id="a2" opacity="0">${H.rule(80, W - 80, 410)}${H.sans(W / 2, 490, '買っているのは', { size: 40, anchor: 'middle' })}${H.sans(W / 2, 570, '「もしかしたら」', { size: 56, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 520, rot: 1, at: s.line(6, .05), w: W });
      s.show($('a1'), s.line(6, .8), { sfx: 'hit', gain: .7 }); s.show($('a2'), s.line(6, 2.6));
      s.punch('損', s.line(6, 1.4), { y: 1300, size: 220, color: H.RED });
    } },
    { line: 7, area: [0, 1], head: ['当たらないのに', '買うのは<u>脳のクセ</u>'], build(s) {
      s.piece(H.print(PR('tickets.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: 1.5, at: s.line(7, .05), w: 900 });
      s.piece(H.sticky([['バカだから', 36, 700], ['じゃない', 70]], 420, 270, 'blue'), { x: 90, y: 1100, rot: -5, at: s.line(7, .8), mode: 'pop', w: 420 });
      s.piece(H.sticky([['脳が', 36, 700], ['夢を大きく', 60]], 440, 270, ''), { x: 540, y: 1120, rot: 5, at: s.line(7, 2.6), mode: 'pop', w: 440 });
    } },
  ],
});
