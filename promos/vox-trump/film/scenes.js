/* vox-trump, desk edition, beat style. Plan: promos/vox-trump/PLAN.md. Theme: why a man whose companies went bankrupt six times was
   elected president twice. Numbers only, no evaluation. Sources: Trump Tower (1983); PolitiFact 2016-06-21 (six Chapter 11 filings by
   Trump companies: 1991, 1992 x3, 2004, 2009); The Apprentice (NBC 2004, first season averaged 20.7M viewers, Nielsen); 2016 national
   exit poll ("can bring needed change" 39%, Trump 82-83%: Brookings, Fox News, ABC); 2016 popular vote Clinton +2.9M (CNN), electoral
   304-227; 2020 electoral 232-306; 2024 electoral 312-226, popular 49.8-48.3%, first Republican popular-vote win since 2004 (NPR, CFR);
   2024 ABC exit poll ("change" voters 74% Trump); Pew Research Center validated voters 2025-06-26 (Hispanic voters for Trump 28/36/48%). */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const bo = u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const person = (x, y, c, id, s = 1) => `<g ${id ? `id="${id}"` : ''} opacity="${id ? 0 : 1}"><circle cx="${x}" cy="${y}" r="${26 * s}" fill="${c}"/><path d="M${x - 36 * s} ${y + 104 * s}Q${x - 36 * s} ${y + 36 * s} ${x} ${y + 36 * s}Q${x + 36 * s} ${y + 36 * s} ${x + 36 * s} ${y + 104 * s}Z" fill="${c}"/></g>`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [3, 3],
  outro: { after: .25, dur: 1.9, fit: .72 },
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['会社を6回、破産させた男が、\n世界一の権力者に、2度選ばれた。\nなぜアメリカは、トランプを選ぶのか。',
    '1946年、ニューヨークの\n不動産業者の家に生まれ、\n1983年、マンハッタンに\n自分の名前のタワーを建てます。',
    'ところが、カジノなどの会社は、\n1991年から、6回、\n破産法の適用を申請しました。',
    '転機は、テレビでした。\n2004年、番組\n「アプレンティス」の司会に。\n最初のシーズンは、\n毎週平均2070万人が見ました。',
    '2016年。一番重視したのは\n「変化を起こせるか」\nという人が、39%。\nその8割以上が、\nトランプに入れました。',
    'ただし得票数では、\nクリントン氏が約290万票多かった。\n勝てたのは、州ごとの勝者総取りで、\n選挙人を304対227で取ったから。',
    '2020年は負けました。\nでも2024年、戻ってきた。\n今度は得票数でも勝ち、\n共和党では2004年以来です。',
    'ピュー研究所の調べでは、\nヒスパニック系の有権者のトランプ票は、\n28、36、48%と、増え続けました。',
    '2024年も、\n「変化」を一番に選んだ人の、\n4人に3人がトランプへ。\n票は、好き嫌いより先に、\n「今を変えてくれそうか」で動くのです。'],
  foot: '出典：PolitiFact (2016)、NBC/Nielsen（The Apprentice 2004）、2016年・2024年 全米出口調査（ABC・Fox News・Brookings 報道）、CNN、NPR、CFR、Pew Research Center (2025, validated voters)<br>政治的な評価はしていません。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['破産6回の男が、', 'なぜ<u>2度</u>も大統領に？'], build(s) {
      s.piece(H.sticky([['会社の破産', 40, 700], ['6回', 120]], 400, 340, ''), { x: 80, y: 520, rot: -5, at: s.line(0, .2), mode: 'pop', w: 400 });
      s.piece(`<img src="${PR('chips-sticker.png')}" width="300">`, { x: 150, y: 890, rot: -8, at: s.line(0, 1.0), w: 300 });
      s.piece(H.sticky([['大統領', 40, 700], ['2度', 120]], 400, 340, 'blue'), { x: 590, y: 560, rot: 5, at: s.line(0, 2.4), mode: 'pop', w: 400 });
      s.punch('なぜ？', s.line(0, 4.2), { y: 1250, size: 220 });
    } },
    { line: 1, area: [1, 0], head: ['不動産業者の息子、', '<u>タワー</u>を建てる'], build(s) {
      const W = 920, Hh = 760, x = yy => 120 + (yy - 1940) * 9;
      const inner = `${H.mono(40, 54, 'TIMELINE', { size: 17, ls: 4 })}
        <path d="M80 620H${W - 60}" stroke="${H.INK}" stroke-width="4"/>
        ${[1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020].map(y => `<path d="M${x(y)} 612v16" stroke="${H.INK}" stroke-width="3"/>${H.mono(x(y), 668, y, { size: 18, anchor: 'middle', ls: 0 })}`).join('')}
        <g id="b46" opacity="0"><circle cx="${x(1946)}" cy="620" r="16" fill="${H.TEAL}"/>${H.sans(x(1946), 580, '1946 誕生', { size: 30, anchor: 'start', color: H.TEAL })}</g>
        <rect id="tw" x="${x(1983) - 50}" y="160" width="100" height="460" fill="${H.INK}" style="transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0)"/>
        <g id="t83" opacity="0">${H.sans(x(1983) + 70, 230, '1983', { size: 40 })}${H.sans(x(1983) + 70, 280, 'トランプタワー', { size: 32 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 470, rot: -1, at: s.line(1, .05), w: W });
      s.show($('b46'), s.line(1, .5));
      const t0 = s.line(1, 3.2); s.sfx('swish', t0); s.sfx('thud', t0 + .652);
      s.anim(t => { const e = document.getElementById('tw'); if (e) e.style.transform = `scaleY(${bo(C((t - t0) / .652)).toFixed(4)})`; });
      s.show($('t83'), t0 + .652);
    } },
    { line: 2, area: [2, 0], head: ['なのに会社は、', '<u>6回</u>破産'], build(s) {
      const W = 920, Hh = 620, yrs = ['1991', '1992', '1992', '1992', '2004', '2009'];
      const inner = `${H.mono(40, 54, 'CHAPTER 11 FILINGS', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '企業の破産法申請', { anchor: 'end', size: 22, weight: 500 })}
        ${yrs.map((y, i) => { const cx = 170 + (i % 3) * 290, cy = 200 + Math.floor(i / 3) * 250; return `<g id="bk${i}" opacity="0"><rect x="${cx - 120}" y="${cy - 80}" width="240" height="160" rx="8" fill="none" stroke="${H.RED}" stroke-width="7"/>${H.sans(cx, cy - 10, '破産', { size: 46, anchor: 'middle', color: H.RED, weight: 900 })}${H.mono(cx, cy + 50, y, { size: 30, anchor: 'middle', ls: 2, color: H.RED })}</g>`; }).join('')}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: 1, at: s.line(2, .05), w: W });
      for (let i = 0; i < 6; i++) s.show($('bk' + i), s.line(2, 1.3) + i * .326, { sfx: 'hit', gain: .45 });
    } },
    { line: 3, area: [2, 1], head: ['転機は', '<u>テレビ</u>'], build(s) {
      s.piece(H.print(PR('tv.jpg'), 620, 740, { caption: '写真　AI生成イメージ' }), { x: 60, y: 440, rot: -2, at: s.line(3, .05), w: 620 });
      s.tape(300, 420, -5, s.line(3, .4), 160);
      s.piece(H.clipping({ id: 'ap', kicker: 'NBC · 2004', lines: ['The Apprentice'], underline: [40, 330, 0], note: '司会：トランプ（14シーズン）', h: 220, w: 520, size: 46 }), { x: 500, y: 520, rot: 3, at: s.line(3, 1.6), w: 520 });
      s.piece(H.numeral({ label: '最初のシーズン　毎週平均', value: '2,070', unit: '万人', w: 520, h: 300, id: 'vw' }), { x: 480, y: 900, rot: -2, at: s.line(3, 3.4), w: 520 });
      s.count($('vw'), { from: 0, to: 2070, at: s.line(3, 3.8), dur: 2.0 });
    } },
    { line: 4, area: [1, 1], head: ['2016年、', '<u>「変化」</u>を選んだ人'], build(s) {
      const W = 920, Hh = 860, cell = 56, g = 8, ox = 140, oy = 110;
      let cells = '';
      for (let i = 0; i < 100; i++) { const r = Math.floor(i / 10), c = i % 10, x = ox + c * (cell + g), y = oy + r * (cell + g);
        cells += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="6" fill="#D9D2C3"/>${i < 39 ? `<rect id="cg${i}" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="6" fill="${H.TEAL}" opacity="0"/>` : ''}${i < 32 ? `<rect id="ch${i}" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="6" fill="${H.RED}" opacity="0"/>` : ''}`; }
      const inner = `${H.mono(40, 54, '2016 EXIT POLL · 100 VOTERS', { size: 17, ls: 4 })}${cells}
        <g id="lb1" opacity="0">${H.sans(ox, 880 - 70, '「変化を起こせるか」を最重視　39人', { size: 32, color: H.TEAL })}</g>
        <g id="lb2" opacity="0">${H.sans(ox, 880 - 20, 'そのうちトランプへ　8割以上', { size: 36, color: H.RED, weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh + 40), { x: 80, y: 430, rot: -.8, at: s.line(4, .05), w: W });
      const ta = s.line(4, 1.6), tb = s.line(4, 4.6);
      for (let i = 0; i < 39; i++) s.show($('cg' + i), ta + Math.floor(i / 10) * .326, { sfx: i % 10 ? false : 'pop', d: .1 });
      s.show($('lb1'), ta + 1.3);
      for (let i = 0; i < 32; i++) s.show($('ch' + i), tb + Math.floor(i / 10) * .163, { sfx: i % 10 ? false : 'pop', d: .06 });
      s.show($('lb2'), tb + .9);
    } },
    { line: 5, area: [0, 1], head: ['得票数では負け、', '<u>選挙人</u>で勝った'], build(s) {
      const W = 920, Hh = 760, sc = 8.6, sv = 1.18;
      const bar = (id, y, w, c, lab, val) => `${H.sans(250, y + 50, lab, { size: 32, anchor: 'end', color: c })}<rect id="${id}" x="270" y="${y}" width="${w}" height="72" fill="${c}"/><g id="${id}v" opacity="0">${H.sans(258 + w, y + 52, val, { size: 34, color: '#fff', weight: 900, anchor: 'end' })}</g>`;
      const inner = `${H.mono(40, 54, '2016 · SAME SCALE', { size: 17, ls: 4 })}
        ${H.sans(60, 120, '得票数', { size: 40 })}
        ${bar('pc', 150, 65.8 * sc, H.TEAL, 'クリントン', '6580万')}${bar('pt', 240, 63.0 * sc, H.RED, 'トランプ', '6300万')}
        <g id="gap" opacity="0"><path d="M${270 + 63 * sc} 330V140" stroke="${H.INK}" stroke-width="3" stroke-dasharray="8 6"/>${H.sans(270 + 64.4 * sc, 370, '約290万票差', { size: 28, anchor: 'middle' })}</g>
        ${H.sans(60, 450, '選挙人（270で当選）', { size: 40 })}
        ${bar('ec', 480, 227 * sv * 1.9 / 1.18, H.TEAL, 'クリントン', '227')}${bar('et', 570, 304 * sv * 1.9 / 1.18, H.RED, 'トランプ', '304')}
        <path d="M${270 + 270 * 1.9} 465V660" stroke="${H.INK}" stroke-width="4"/>${H.mono(270 + 270 * 1.9, 695, '270', { size: 24, anchor: 'middle', ls: 0 })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 430, rot: .8, at: s.line(5, .05), w: W });
      s.grow($('pc'), s.line(5, .6), .65); s.show($('pcv'), s.line(5, 1.4)); s.grow($('pt'), s.line(5, 1.0), .65); s.show($('ptv'), s.line(5, 1.8)); s.show($('gap'), s.line(5, 2.4));
      s.grow($('ec'), s.line(5, 5.2), .65); s.show($('ecv'), s.line(5, 6.0)); s.grow($('et'), s.line(5, 5.6), 1.3); s.show($('etv'), s.line(5, 7.0));
      s.punch('逆転', s.line(5, 7.0), { y: 1340, size: 170 });
    } },
    { line: 6, area: [0, 2], head: ['一度負けて、', '<u>戻ってきた</u>'], build(s) {
      const W = 920, Hh = 820, sv = 1.25;
      const row = (i, yr, tr, op, res, extra) => { const y = 150 + i * 220; return `<g id="yr${i}" opacity="0">${H.serif(60, y + 60, yr, { size: 56 })}
        <rect x="260" y="${y}" width="${tr * sv}" height="56" fill="${H.RED}"/>${H.sans(270 + tr * sv, y + 42, `${tr}`, { size: 30, color: H.RED, weight: 900 })}
        <rect x="260" y="${y + 66}" width="${op * sv}" height="56" fill="${H.TEAL}"/>${H.sans(270 + op * sv, y + 108, `${op}`, { size: 30, color: H.TEAL, weight: 900 })}</g>
        <g id="rs${i}" opacity="0">${H.sans(W - 50, y + 96, res, { size: 48, anchor: 'end', weight: 900, color: res === '負け' ? H.TEAL : H.RED })}${extra ? H.sans(W - 50, y + 150, extra, { size: 24, anchor: 'end' }) : ''}</g>`; };
      const inner = `${H.mono(40, 54, 'ELECTORAL VOTES · TRUMP vs OPPONENT', { size: 17, ls: 4 })}
        ${row(0, '2016', 304, 227, '勝ち', '得票数は負け')}${row(1, '2020', 232, 306, '負け', '')}${row(2, '2024', 312, 226, '勝ち', '得票数でも 49.8%対48.3%')}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 450, rot: -1, at: s.line(6, .05), w: W });
      s.show($('yr0'), s.line(6, .1)); s.show($('rs0'), s.line(6, .4));
      s.show($('yr1'), s.line(6, .3)); s.show($('rs1'), s.line(6, .9), { sfx: 'thud' });
      s.show($('yr2'), s.line(6, 2.0)); s.show($('rs2'), s.line(6, 3.0), { sfx: 'hit', gain: .6 });
    } },
    { line: 7, area: [1, 2], head: ['ヒスパニック系の票が', '<u>増え続けた</u>'], build(s) {
      const W = 920, Hh = 760, X = i => 200 + i * 280, Y = v => 640 - v * 9;
      const inner = `${H.mono(40, 54, 'HISPANIC VOTERS FOR TRUMP · PEW', { size: 17, ls: 4 })}
        <path d="M120 640H${W - 60}" stroke="${H.INK}" stroke-width="3"/>${[0, 25, 50].map(v => `<path d="M120 ${Y(v)}H${W - 60}" stroke="${H.INK}" stroke-width="1" opacity=".25"/>${H.mono(100, Y(v) + 8, v + '%', { size: 20, anchor: 'end', ls: 0 })}`).join('')}
        <path d="M${X(0)} ${Y(50)}H${W - 60}" stroke="${H.INK}" stroke-width="2" stroke-dasharray="10 8" opacity=".6"/>${H.sans(W - 60, Y(50) - 14, '半数', { size: 22, anchor: 'end' })}
        <path id="hl" d="M${X(0)} ${Y(28)}L${X(1)} ${Y(36)}L${X(2)} ${Y(48)}" fill="none" stroke="${H.RED}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        ${[[0, 28, '2016'], [1, 36, '2020'], [2, 48, '2024']].map(([i, v, y]) => `<g id="hp${i}" opacity="0"><circle cx="${X(i)}" cy="${Y(v)}" r="18" fill="${H.RED}"/>${H.sans(X(i), Y(v) - 36, v + '%', { size: 52, anchor: 'middle', color: H.RED, weight: 900 })}</g>${H.mono(X(i), 690, y, { size: 26, anchor: 'middle', ls: 0 })}`).join('')}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 470, rot: 1, at: s.line(7, .05), w: W });
      s.show($('hp0'), s.line(7, 3.4)); s.draw($('hl'), s.line(7, 3.4), 1.6, { sfx: 'swish' });
      s.show($('hp1'), s.line(7, 4.2)); s.show($('hp2'), s.line(7, 5.0), { sfx: 'hit', gain: .6 });
    } },
    { line: 8, area: [2, 2], head: ['票を動かすのは、', '<u>「変化」</u>'], build(s) {
      const W = 880, Hh = 560;
      const inner = `${H.mono(40, 54, '2024 EXIT POLL · "CHANGE" VOTERS', { size: 17, ls: 4 })}
        ${[0, 1, 2, 3].map(i => person(170 + i * 180, 170, '#D9D2C3') + person(170 + i * 180, 170, i < 3 ? H.RED : H.TEAL, 'pp' + i, 1)).join('')}
        <g id="pl" opacity="0">${H.sans(W / 2, 400, '4人に3人がトランプへ', { size: 48, anchor: 'middle', weight: 900, color: H.RED })}${H.sans(W / 2, 460, '（74%、ABC 出口調査）', { size: 26, anchor: 'middle' })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 440, rot: -1.5, at: s.line(8, .05), w: W });
      for (let i = 0; i < 4; i++) s.show($('pp' + i), s.line(8, 1.6) + i * .326);
      s.show($('pl'), s.line(8, 3.0));
      s.piece(`<img src="${PR('ballot-sticker.png')}" width="300">`, { x: 650, y: 980, rot: 6, at: s.line(8, 4.0), w: 300 });
      s.punch('変化', s.line(8, 5.6), { y: 1200, size: 220, color: H.RED });
    } },
  ],
});
