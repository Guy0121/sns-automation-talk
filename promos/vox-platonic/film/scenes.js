/* vox-platonic, desk edition, beat style. Plan: promos/vox-platonic/PLAN.md. Theme: can a man and a woman stay "just friends" — and what
   "platonic" originally meant. Sources: Plato, Symposium (Diotima's ladder, ~210a: from loving one beautiful body to all bodies, souls,
   knowledge, Beauty itself); Marsilio Ficino coined amor platonicus (15th-century Florence); W. Davenant, The Platonick Lovers (1630s,
   mocking the idea); Bleske-Rechek et al. (2012) J. Social and Personal Relationships (88 pairs of cross-sex friends asked separately;
   men more attracted than women; men tend to over-infer interest; attraction listed as a cost about five times as often as a benefit,
   BPS Research Digest). Figures are schematic except the 1-to-5 count. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const person = (x, y, c, id) => `<g ${id ? `id="${id}"` : ''}><circle cx="${x}" cy="${y}" r="22" fill="${c}"/><path d="M${x - 30} ${y + 90}Q${x - 30} ${y + 30} ${x} ${y + 30}Q${x + 30} ${y + 30} ${x + 30} ${y + 90}Z" fill="${c}"/></g>`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [3, 3],
  outro: { after: .25, dur: 1.9, fit: .72 },
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['体の関係はない。でも、特別な人。\nその「プラトニック」、実は、\nプラトンが言った意味とは、\n逆かもしれません。',
    'プラトンの『饗宴』で語られる恋は、\n一人の美しい体を\n愛することから始まります。',
    'そこから、すべての美しい体、心、知識へと、\nはしごを登るように、美そのものへ向かう。\n体は、出発点だったのです。',
    '体を抜きにした恋、という意味を広めたのは、\n15世紀のフィレンツェの学者、フィチーノ。\n1630年代のイギリスでは、\nからかいの言葉にもなりました。',
    'では、体の関係のない男女は、\n本当に、ただの友達でいられるのか。',
    '2012年、アメリカの研究チームは、\n異性の友達どうし88組に、別々に、\n相手への気持ちを聞きました。',
    '男性は、女性より、友達に強く\n惹かれていました。そして、相手も\n自分に気がある、と思い込みがちでした。',
    'しかも、友情の中の恋心は、\n得よりも、負担として挙げられることが、\n5倍多かったのです。',
    'プラトニックは、体を捨てた恋ではない。\n体から始まって、その先を見る恋。\nあなたの気持ちは、\nそのはしごの、どの段ですか。'],
  foot: '出典：プラトン『饗宴』（ディオティマのはしご）、M. フィチーノ（15世紀）、W. ダヴェナント『The Platonick Lovers』（1630年代）、Bleske-Rechek ら (2012, J. Social and Personal Relationships)、BPS Research Digest<br>図は模式図（1対5は数）。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['その「プラトニック」、', '意味が<u>逆</u>かも'], build(s) {
      s.piece(H.print(PR('cafe.jpg'), 940, 900, { caption: '写真　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.punch('体の関係は\nない', s.line(0, .4), { y: 1150, size: 120, cls: 'ink' });
      s.punch('意味が逆？', s.line(0, 4.0), { y: 1180, size: 140 });
    } },
    { line: 1, area: [1, 0], head: ['プラトンの恋は、', '<u>体</u>から始まる'], build(s) {
      s.piece(H.clipping({ id: 'sym', kicker: 'PLATO · SYMPOSIUM · ~210a', lines: ['『饗宴』', 'ディオティマの教え'], underline: [50, 330, 0], note: '恋は、一人の美しい体を愛することから始まる', h: 290, size: 46 }), { x: 100, y: 470, rot: 1.2, at: s.line(1, .05), w: 880 });
      s.tape(80, 450, -10, s.line(1, .4));
      s.draw($('sym-u'), s.line(1, 1.0), .4);
      s.punch('体から\n始まる', s.line(1, 2.6), { y: 1180, size: 150 });
    } },
    { line: 2, area: [2, 0], head: ['恋は、美へ登る', '<u>はしご</u>'], build(s) {
      const W = 920, Hh = 760;
      const rungs = ['一人の美しい体', 'すべての美しい体', '心', '知識', '美そのもの'];
      const inner = `${H.mono(40, 54, "DIOTIMA'S LADDER", { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M200 700V90M380 700V90" stroke="${H.INK}" stroke-width="8"/>
        ${rungs.map((r, i) => { const y = 640 - i * 130; return `<path d="M200 ${y}H380" stroke="${H.INK}" stroke-width="8"/><g id="rg${i}" opacity="0">${H.sans(420, y + 12, r, { size: i === 4 ? 46 : 36, color: i === 4 ? H.RED : (i === 0 ? H.TEAL : H.INK) })}</g>`; }).join('')}
        <circle id="cl" cx="290" cy="620" r="22" fill="${H.RED}"/>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 470, rot: -1, at: s.line(2, .05), w: W });
      const t0 = s.line(2, .4), dt = .95;
      for (let i = 0; i < 5; i++) s.show($('rg' + i), t0 + i * dt, { sfx: 'pop', d: .15 });
      s.anim(t => { const u = C((t - t0) / dt, 0, 4), r = Math.floor(u), f = EO(C((u - r) / .35)), c = document.getElementById('cl'); if (c) c.setAttribute('cy', (620 - 130 * Math.min(4, r + f)).toFixed(1)); });
      s.punch('体は\n出発点', s.line(2, 4.6), { y: 1330, size: 110 });
    } },
    { line: 3, area: [2, 1], head: ['「体ぬき」の意味は、', '<u>後</u>から付いた'], build(s) {
      const W = 920, Hh = 520, x0 = 80, x1 = 860, yr = y => ({ '-380': 170, '1470': 520, '1635': 760 })[String(y)];
      const ev = (y, top, sub, c, id) => `<g id="${id}" opacity="0"><circle cx="${yr(y)}" cy="300" r="16" fill="${c}"/><path d="M${yr(y)} 284V200" stroke="${c}" stroke-width="3"/>${H.sans(yr(y), 180, top, { size: 30, anchor: 'middle', color: c })}${H.sans(yr(y), 360, sub, { size: 22, anchor: 'middle' })}</g>`;
      const inner = `${H.mono(40, 54, 'MEANING OF "PLATONIC"', { size: 17, ls: 4 })}
        <path d="M${x0} 300H${x1}" stroke="${H.INK}" stroke-width="4"/><path d="M320 285l14 30M340 285l14 30" stroke="${H.INK}" stroke-width="4"/>${H.sans(345, 270, '約1800年', { size: 22, anchor: 'middle' })}
        ${ev(-380, 'プラトン', '紀元前4世紀', H.TEAL, 'e0')}${ev(1470, 'フィチーノ', '15世紀・フィレンツェ', H.INK, 'e1')}${ev(1635, 'からかいの言葉', '1630年代・イギリス', H.RED, 'e2')}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 560, rot: 1, at: s.line(3, .05), w: W });
      s.show($('e0'), s.line(3, .4), { sfx: 'pop' }); s.show($('e1'), s.line(3, 2.6), { sfx: 'pop' }); s.show($('e2'), s.line(3, 5.6), { sfx: 'pop' });
      s.punch('約1800年後', s.line(3, 3.4), { y: 1250, size: 130, cls: 'ink' });
    } },
    { line: 4, area: [1, 1], head: ['男女は、ただの', '<u>友達</u>でいられる？'], build(s) {
      s.piece(H.sticky([['体の関係', 38, 700], ['なし', 66]], 360, 280, 'blue'), { x: 90, y: 560, rot: -5, at: s.line(4, .1), mode: 'pop', w: 360 });
      s.piece(H.sticky([['ただの', 38, 700], ['友達？', 66]], 360, 280, 'pink'), { x: 600, y: 600, rot: 5, at: s.line(4, 1.0), mode: 'pop', w: 360 });
      s.punch('本当に？', s.line(4, 2.2), { y: 1150, size: 200 });
    } },
    { line: 5, area: [0, 1], head: ['異性の友達、', '<u>88組</u>に聞いた'], build(s) {
      s.piece(H.clipping({ id: 'br', kicker: 'BLESKE-RECHEK ET AL. · 2012', lines: ['Benefit or Burden?', 'Attraction in Cross-Sex Friendship'], underline: [50, 380, 0], note: 'J. Social and Personal Relationships', h: 280, size: 36 }), { x: 100, y: 450, rot: -1.2, at: s.line(5, .05), w: 880 });
      const W = 880, Hh = 400;
      const inner = `${H.mono(40, 50, 'ASKED SEPARATELY', { size: 17, ls: 4 })}${person(300, 170, H.TEAL)}${person(580, 170, H.RED)}
        <path d="M340 160h200" stroke="${H.INK}" stroke-width="3" stroke-dasharray="8 6"/><path d="M440 120v120" stroke="${H.INK}" stroke-width="5"/>${H.sans(440, 340, '同じ質問を、相手に知られずに', { size: 28, anchor: 'middle' })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 800, rot: 1, at: s.line(5, 1.6), w: W });
      s.punch('88組', s.line(5, 3.0), { y: 1330, size: 150 });
    } },
    { line: 6, area: [0, 2], head: ['惹かれていたのは、', '<u>男性</u>のほう'], build(s) {
      const W = 920, Hh = 560;
      const inner = `${H.mono(40, 54, 'ATTRACTION TO THE FRIEND', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M260 100V340" stroke="${H.INK}" stroke-width="3"/>
        ${H.sans(240, 170, '男性', { size: 36, anchor: 'end', color: H.TEAL })}<rect id="am" x="266" y="130" width="520" height="66" fill="${H.TEAL}"/>
        ${H.sans(240, 290, '女性', { size: 36, anchor: 'end', color: H.RED })}<rect id="aw" x="266" y="250" width="250" height="66" fill="${H.RED}"/>
        <g id="ov" opacity="0">${H.sans(W / 2, 450, '「相手も気がある」と思い込みがち', { size: 34, anchor: 'middle', color: H.TEAL })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 520, rot: -1, at: s.line(6, .05), w: W });
      s.grow($('am'), s.line(6, .8), .5); s.grow($('aw'), s.line(6, 1.8), .5);
      s.show($('ov'), s.line(6, 4.0), { sfx: 'pop' });
      s.punch('思い込み', s.line(6, 4.6), { y: 1260, size: 150, color: H.TEAL });
    } },
    { line: 7, area: [1, 2], head: ['友情の中の恋心は、', '<u>負担</u>が5倍'], build(s) {
      const W = 920, Hh = 540, b = (x, y, c, id) => `<rect id="${id}" x="${x}" y="${y}" width="110" height="110" rx="6" fill="${c}" opacity="0"/>`;
      const inner = `${H.mono(40, 54, 'LISTED AS BENEFIT vs COST', { size: 17, ls: 4 })}
        ${H.sans(60, 170, '得', { size: 44, color: H.TEAL })}${b(160, 100, H.TEAL, 'k0')}
        ${H.sans(60, 360, '負担', { size: 44, color: H.RED })}${[0, 1, 2, 3, 4].map(i => b(160 + i * 130, 290, H.RED, 'c' + i)).join('')}
        ${H.sans(W - 60, 490, '負担として挙げられたのは、得の5倍', { size: 28, anchor: 'end' })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 540, rot: 1, at: s.line(7, .05), w: W });
      s.show($('k0'), s.line(7, 1.2), { sfx: 'pop', d: .12 });
      for (let i = 0; i < 5; i++) s.show($('c' + i), s.line(7, 2.4 + i * .3), { sfx: 'pop', d: .12 });
      s.punch('5倍', s.line(7, 4.2), { y: 1250, size: 200 });
    } },
    { line: 8, area: [2, 2], head: ['結論、あなたの気持ちは', 'はしごの<u>どの段</u>？'], build(s) {
      s.piece(H.cover({ kicker: 'PLATONIC LOVE', lines: ['体から', '始まり', 'その先へ'], note: 'PLATO · FICINO · BLESKE-RECHEK 2012' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
      s.piece(`<img src="${PR('ladder-sticker.png')}" width="220">`, { x: 760, y: 1080, rot: 6, at: s.line(8, 3.0), w: 220 });
      s.punch('どの段？', s.line(8, 5.2), { y: 1260, size: 150 });
    } },
  ],
});
