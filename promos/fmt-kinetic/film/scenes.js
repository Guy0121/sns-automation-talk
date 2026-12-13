/* FORMAT B "kinetic type" (variation test, 2026-12-13). Same narration/timing as vox-lottery (copied locally, not committed).
   Look: one bold colour field per scene (the camera whips between colours), giant words slammed on the beat, ONE big icon
   diagram per scene that moves a lot (coins split, bars cut, counters spin), camera energy x2.2. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../../vox-lottery/build/print/${n}`;
const bo = u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const field = (s, col, i) => s.piece(`<div style="width:1080px;height:1920px;background:${col}"></div>`, { x: 0, y: 0, at: s.line(i, -1.2), mode: 'pop', shadow: false, sfx: false, z: 0 });
const svg = (w, h, inner) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible">${inner}</svg>`;
const J = (txt, x, y, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" font-family="Zen Kaku Gothic New" font-weight="900" font-size="${o.size || 80}" fill="${o.color || H.INK}">${txt}</text>`;

DESK.define({
  timing: 'timing.json',
  desk: [4, 2],
  deskColor: '#FFD84A',
  theme: 'kinetic',
  motion: 2.2,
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
  foot: 'フォーマット試作 B「キネティック・タイポ」（宝くじの回の音声を流用）',
  scenes: [
    { line: 0, area: [0, 0], head: ['宝くじ、当たらないのに', 'なぜ<u>買う</u>のか'], build(s) {
      field(s, '#FFD84A', 0);
      s.punch('当たらない\nのに、\nなぜ買う？', 0, { style: 'hold', veil: .2, dur: 2.0, y: 980, size: 150, rot: -3 });
      s.piece(svg(900, 700, `<g id="cL"><path d="M450 120A230 230 0 0 0 450 580Z" fill="#E8B23A" stroke="${H.INK}" stroke-width="10"/></g>
        <g id="cR"><path d="M450 120A230 230 0 0 1 450 580Z" fill="#E8B23A" stroke="${H.INK}" stroke-width="10"/></g>
        <g id="c3">${J('300円', 450, 385, { size: 120 })}</g><g id="c1" opacity="0">${J('150円', 330, 385, { size: 96, color: H.RED })}</g>`), { x: 90, y: 520, at: s.line(0, .4), mode: 'pop', shadow: false, w: 900 });
      const t = s.line(0, 3.0); s.sfx('swish', t); s.sfx('hit', t + .326, { gain: .7 });
      s.anim(tt => { const u = C((tt - t) / .652), e = document.getElementById('cR'), c3 = document.getElementById('c3'), c1 = document.getElementById('c1');
        if (e) e.setAttribute('transform', `translate(${(700 * EI(u)).toFixed(1)} ${(-300 * EI(u)).toFixed(1)}) rotate(${(70 * u).toFixed(1)} 450 350)`);
        if (c3) c3.setAttribute('opacity', (1 - C(u * 3)).toFixed(2)); if (c1) c1.setAttribute('opacity', C(u * 3 - .5).toFixed(2)); });
      s.punch('半分', s.line(0, 5.6), { y: 1300, size: 230, color: H.RED });
    } },
    { line: 1, area: [1, 0], head: ['法律で、当たりは', '<u>半分まで</u>'], build(s) {
      field(s, '#F3EFE6', 1);
      s.piece(svg(940, 560, `<rect x="20" y="80" width="900" height="260" fill="#D9D2C3" stroke="${H.INK}" stroke-width="8"/>
        <rect id="hw" x="20" y="80" width="450" height="260" fill="${H.RED}" stroke="${H.INK}" stroke-width="8"/>
        <path id="ct" d="M470 30V390" stroke="${H.INK}" stroke-width="14" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
        <g id="l1" opacity="0">${J('当たり', 245, 240, { size: 84, color: '#fff' })}</g><g id="l2" opacity="0">${J('残り', 695, 240, { size: 84 })}</g>
        <g id="l3" opacity="0">${J('売上 100%', 470, 470, { size: 60 })}</g>`), { x: 70, y: 560, at: s.line(1, .1), mode: 'pop', shadow: false, w: 940 });
      s.show($('l3'), s.line(1, .4)); s.draw($('ct'), s.line(1, 2.6), .33, { sfx: 'swish' }); s.grow($('hw'), s.line(1, 2.9), .65);
      s.show($('l1'), s.line(1, 3.6), { sfx: 'hit', gain: .6 }); s.show($('l2'), s.line(1, 5.2));
      s.punch('法律で\n半分まで', s.line(1, 4.0), { y: 1250, size: 140 });
    } },
    { line: 2, area: [2, 0], head: ['1等は', '<u>2000万枚</u>に1枚'], build(s) {
      field(s, '#F3EFE6', 2);
      s.piece(`<div style="font-family:'Zen Kaku Gothic New';font-weight:900;font-size:150px;color:#E5332A;letter-spacing:-.04em;text-align:center;width:1000px"><span id="cnt">20,000,000</span></div>
        <div style="font-family:'Zen Kaku Gothic New';font-weight:900;font-size:90px;color:#1B1B1B;text-align:center;width:1000px">枚に<span style="color:#E5332A">1</span>枚</div>`, { x: 40, y: 760, at: s.line(2, .1), mode: 'pop', shadow: false, w: 1000 });
      s.count($('cnt'), { from: 0, to: 20000000, at: s.line(2, .3), dur: 2.6 });
    } },
    { line: 3, area: [3, 0], head: ['毎日買っても', '<u>何万年</u>'], build(s) {
      field(s, '#A9CBEA', 3);
      let cal = ''; for (let i = 0; i < 96; i++) cal += `<rect id="k${i}" x="${(i % 12) * 78}" y="${Math.floor(i / 12) * 78}" width="66" height="66" rx="8" fill="#F3EFE6" opacity="0"/>`;
      s.piece(svg(940, 640, cal), { x: 90, y: 520, at: s.line(3, .05), mode: 'pop', shadow: false, w: 940 });
      for (let i = 0; i < 96; i++) s.show($('k' + i), s.line(3, .3) + Math.floor(i / 12) * .163, { sfx: i % 12 ? false : 'pop', d: .05 });
      s.punch('何万年', s.line(3, 2.0), { y: 1250, size: 220 });
    } },
    { line: 4, area: [3, 1], head: ['小さな確率を、脳は', '<u>大きく</u>感じる'], build(s) {
      field(s, '#F3EFE6', 4);
      s.piece(svg(940, 620, `${J('本当', 110, 150, { size: 64 })}<rect x="220" y="90" width="700" height="90" fill="#D9D2C3"/><rect x="220" y="90" width="6" height="90" fill="${H.INK}"/>
        ${J('感じる', 110, 360, { size: 64, color: H.RED })}<rect x="220" y="300" width="700" height="90" fill="#D9D2C3"/><rect id="fb" x="220" y="300" width="420" height="90" fill="${H.RED}"/>
        <g id="ar" opacity="0"><path d="M240 210 C 300 280 520 260 600 300" fill="none" stroke="${H.INK}" stroke-width="8"/>${J('ふくらむ', 640, 260, { size: 54, anchor: 'start' })}</g>`), { x: 70, y: 560, at: s.line(4, .1), mode: 'pop', shadow: false, w: 940 });
      s.grow($('fb'), s.line(4, 2.4), 1.3); s.show($('ar'), s.line(4, 3.8), { sfx: 'thud' });
      s.punch('脳のクセ', s.line(4, 4.6), { y: 1290, size: 160 });
    } },
    { line: 5, area: [2, 1], head: ['2000万分の1が、', '<u>もしかしたら</u>に'], build(s) {
      field(s, '#F4B6C2', 5);
      s.piece(`<img src="${PR('jar-sticker.png')}" width="420">`, { x: 330, y: 470, rot: -6, at: s.line(5, .1), w: 420 });
      s.punch('もしかしたら', s.line(5, 1.4), { y: 1180, size: 150, style: 'pop', dur: 2.2 });
    } },
    { line: 6, area: [1, 1], head: ['答えは、', 'お金としては<u>損</u>'], build(s) {
      field(s, '#E5332A', 6);
      s.punch('損', s.line(6, .5), { y: 820, size: 520, color: '#fff', dur: 2.0 });
      s.punch('でも\n「もしかしたら」\nを買っている', s.line(6, 2.6), { y: 1000, size: 110, dur: 1.9 });
    } },
    { line: 7, area: [0, 1], head: ['当たらないのに', '買うのは<u>脳のクセ</u>'], build(s) {
      field(s, '#FFD84A', 7);
      s.piece(H.print(PR('tickets.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: 1.5, at: s.line(7, .05), w: 900 });
      s.punch('バカじゃない', s.line(7, .9), { y: 1280, size: 140, style: 'pop' });
      s.punch('脳が\n夢を大きく', s.line(7, 2.9), { y: 1260, size: 140, color: H.RED });
    } },
  ],
});
