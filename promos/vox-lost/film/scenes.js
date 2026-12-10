/* vox-lost, desk edition, beat style. Plan: promos/vox-lost/PLAN.md. Theme: why pay has not risen for 30 years.
   Sources: MOF Policy Research Institute, Public Policy Review (nominal wage per person peaked in 1997, fell until 2009, rose 2022-24, 2024
   still slightly below 1997; hourly nominal wage about 9 % above 1997 in 2024); Nikkei 225 closes 1989-12-29 38,915.87 and 2024-02-22
   39,098.68 (Nikkei, kabutan); Rikkyo Univ. Prof. Shuto Wakana via CNN (firms avoided price rises and held down wages); R. Katz
   (labour productivity +40 % vs real wages -2 %, 1995-2024; retained earnings). The wage curve is schematic; bar values are computed. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const arr = (x0, y0, x1, y1, c = H.INK) => { const a = Math.atan2(y1 - y0, x1 - x0), h = 16;
  return `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M${x1} ${y1}L${(x1 - h * Math.cos(a - .45)).toFixed(1)} ${(y1 - h * Math.sin(a - .45)).toFixed(1)}M${x1} ${y1}L${(x1 - h * Math.cos(a + .45)).toFixed(1)} ${(y1 - h * Math.sin(a + .45)).toFixed(1)}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`; };
/* vertical bars that rise from a baseline: [{x, w, v, color, label, text, id}], value -> pixels via k */
const vbars = (base, k, items) => items.map(b => `<rect id="${b.id}" x="${b.x}" y="${base}" width="${b.w}" height="0" fill="${b.color}" data-h="${(b.v * k).toFixed(1)}" data-base="${base}"/>
  ${H.sans(b.x + b.w / 2, base + 40, b.label, { size: 26, anchor: 'middle' })}<g id="${b.id}t" opacity="0">${H.sans(b.x + b.w / 2, base - b.v * k - 16, b.text, { size: 30, anchor: 'middle', color: b.color })}</g>`).join('');
const rise = (s, id, at, dur = .45) => { s.sfx('thud', at, { gain: .6 }); s.show($(id + 't'), at + dur * .8); s.anim(t => { const e = document.getElementById(id); if (!e) return; const k = EO(C((t - at) / dur)), h = +e.dataset.h * k; e.setAttribute('height', h.toFixed(1)); e.setAttribute('y', (+e.dataset.base - h).toFixed(1)); }); };

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  style: 'beat',
  bpm: 92,
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['真面目に働いてきたのに、\n給料が上がらない。\nそれは、あなたのせいではありません。',
    '日本の1人あたりの名目賃金は、\n1997年がピーク。\n2024年でも、まだ少し下回っています。',
    'その間に、株価は戻りました。\n1989年の最高値を、2024年に、\n34年ぶりに超えたのです。',
    'じゃあ、なぜ給料だけが、\n戻らないのか。',
    '1つ目は、値上げへの恐れ。\n90年代半ばから物価が下がり続け、\n企業は値上げを避けて、その分、\n賃金を抑えてきた、と指摘されています。',
    '2つ目は、成果の行き先。ある試算では、\n1995年から2024年に、1人が生み出す\n価値は4割増えたのに、\n実質賃金は2％減りました。',
    '増えた分は、給料ではなく、\n会社の中にためこまれてきた、\nという見方があります。',
    'ただし、1時間あたりで見ると、\n話は変わります。時給は2024年に、\n97年より約9％高くなりました。\n短い時間で働く人が増えたことも、\n1人あたりを押し下げてきたのです。',
    '給料が上がらなかったのは、\nあなたが怠けたからではない。\n仕組みが、値上げを\n止めていたからなのです。'],
  foot: '出典：財務総合政策研究所 Public Policy Review（名目賃金の推移）、日経平均（1989年12月29日・2024年2月22日の終値）、CNN（首藤若菜・立教大教授）、R. Katz の試算（生産性と実質賃金）<br>賃金の曲線は模式図、棒は計算値。特定の政党・政策を評価するものではありません。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['給料が上がらないのは、', '<u>あなた</u>のせい？'], build(s) {
      s.piece(H.print(PR('desk.jpg'), 940, 900, { caption: '写真　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.punch('上がらない', s.line(0, 1.6), { y: 1180, size: 150 });
      s.punch('あなたのせい\nじゃない', s.line(0, 3.8), { y: 1180, size: 120, cls: 'ink' });
    } },
    { line: 1, area: [1, 0], head: ['1人あたりの給料、', '<u>1997年</u>が頂点'], build(s) {
      const W = 920, Hh = 600, yr = y => 90 + (y - 1997) / 27 * 760, v = x => 470 - (x - 80) * 13;
      const pts = [[1997, 100], [2003, 94], [2009, 89], [2015, 90], [2021, 91], [2024, 98]];
      const d = pts.map((p, i) => (i ? 'L' : 'M') + yr(p[0]).toFixed(1) + ' ' + v(p[1]).toFixed(1)).join('');
      const inner = `${H.mono(40, 54, 'NOMINAL WAGE PER PERSON', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M90 ${v(100)}H${W - 40}" stroke="${H.RED}" stroke-width="3" stroke-dasharray="10 8"/>${H.sans(W - 40, v(100) - 14, '1997年の水準', { size: 24, anchor: 'end', color: H.RED })}
        <path id="wl" d="${d}" fill="none" stroke="${H.TEAL}" stroke-width="7" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        ${[1997, 2009, 2024].map(y => `${H.mono(yr(y), 540, String(y), { size: 20, anchor: 'middle' })}`).join('')}
        <g id="wk" opacity="0"><circle cx="${yr(2024)}" cy="${v(98)}" r="12" fill="${H.TEAL}"/>${H.sans(yr(2024) - 30, v(98) + 90, 'まだ少し下', { size: 28, anchor: 'end', color: H.TEAL })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 520, rot: -1, at: s.line(1, .05), w: W });
      s.draw($('wl'), s.line(1, 1.0), 2.0);
      s.show($('wk'), s.line(1, 3.4), { sfx: 'pop' });
      s.punch('1997年が\nピーク', s.line(1, 1.8), { y: 1250, size: 120 });
    } },
    { line: 2, area: [2, 0], head: ['株価は、', '<u>34年</u>で戻った'], build(s) {
      const W = 920, Hh = 660, base = 540, k = 380 / 40000;
      const inner = `${H.mono(40, 54, 'NIKKEI 225 · CLOSE (YEN)', { size: 17, ls: 4 })}
        <path d="M60 ${base}H${W - 60}" stroke="${H.INK}" stroke-width="3"/>
        ${vbars(base, k, [{ x: 150, w: 150, v: 38915.87, color: H.INK, label: '1989年12月29日', text: '38,915', id: 'n89' }, { x: 620, w: 150, v: 39098.68, color: H.RED, label: '2024年2月22日', text: '39,098', id: 'n24' }])}
        <g id="gap" opacity="0">${arr(320, 300, 600, 300)}${H.sans(460, 280, '34年2か月', { size: 34, anchor: 'middle' })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: 1, at: s.line(2, .05), w: W });
      rise(s, 'n89', s.line(2, 1.2)); s.show($('gap'), s.line(2, 2.6), { sfx: 'swish' }); rise(s, 'n24', s.line(2, 3.4));
      s.punch('34年ぶり', s.line(2, 4.6), { y: 1260, size: 160 });
    } },
    { line: 3, area: [3, 0], head: ['じゃあ、なぜ', '<u>給料だけ</u>？'], build(s) {
      s.piece(H.sticky([['株価は', 40, 700], ['戻った', 66]], 380, 290, 'blue'), { x: 90, y: 560, rot: -5, at: s.line(3, .1), mode: 'pop', w: 380 });
      s.piece(H.sticky([['給料は', 40, 700], ['戻らない', 60]], 400, 290, 'pink'), { x: 570, y: 620, rot: 5, at: s.line(3, .6), mode: 'pop', w: 400 });
      s.punch('なぜ？', s.line(3, 1.2), { y: 1150, size: 220 });
    } },
    { line: 4, area: [3, 1], head: ['理由1、', '<u>値上げ</u>が怖い'], build(s) {
      const W = 920, Hh = 640;
      const box = (y, t, c, id) => `<g id="${id}" opacity="0"><rect x="180" y="${y}" width="560" height="100" rx="6" fill="${c}"/>${H.sans(460, y + 66, t, { size: 40, anchor: 'middle', color: '#EFE8D8' })}</g>`;
      const inner = `${H.mono(40, 54, 'DEFLATION', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${box(100, '物価が下がり続ける', H.TEAL, 'd1')}<g id="da1" opacity="0">${arr(460, 210, 460, 270)}</g>
        ${box(280, '企業は値上げを避ける', H.INK, 'd2')}<g id="da2" opacity="0">${arr(460, 390, 460, 450)}</g>
        ${box(460, 'その分、賃金を抑える', H.RED, 'd3')}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: -1, at: s.line(4, .05), w: W });
      s.show($('d1'), s.line(4, 1.6), { sfx: 'pop' }); s.show($('da1'), s.line(4, 3.0)); s.show($('d2'), s.line(4, 3.4), { sfx: 'pop' }); s.show($('da2'), s.line(4, 5.0)); s.show($('d3'), s.line(4, 5.4), { sfx: 'pop' });
      s.punch('値上げが\n怖い', s.line(4, .8), { y: 1250, size: 130 });
    } },
    { line: 5, area: [2, 1], head: ['成果は増えたのに、', '給料は<u>減った</u>'], build(s) {
      const W = 920, Hh = 700, base = 560, k = 3.0;
      const inner = `${H.mono(40, 54, '1995 → 2024 · 1995 = 100', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '計算値（R. Katz の試算）', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M60 ${base}H${W - 60}" stroke="${H.INK}" stroke-width="3"/><path d="M60 ${base - 100 * k}H${W - 60}" stroke="${H.INK}" stroke-width="2" stroke-dasharray="6 8" opacity=".5"/>${H.mono(70, base - 100 * k - 10, '100', { size: 18 })}
        ${vbars(base, k, [{ x: 200, w: 180, v: 140, color: H.TEAL, label: '1人が生み出す価値', text: '140（＋40％）', id: 'pr' }, { x: 560, w: 180, v: 98, color: H.RED, label: '実質賃金', text: '98（−2％）', id: 'rw' }])}
        <g id="gapb" opacity="0"><rect x="560" y="${base - 140 * k}" width="180" height="${42 * k}" fill="none" stroke="${H.INK}" stroke-width="3" stroke-dasharray="8 6"/>${H.sans(650, base - 140 * k - 14, '会社の中へ？', { size: 28, anchor: 'middle' })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 470, rot: 1, at: s.line(5, .05), w: W });
      rise(s, 'pr', s.line(5, 4.4)); rise(s, 'rw', s.line(5, 6.8));
      s.show($('gapb'), s.line(6, .6), { sfx: 'pop' });
      s.punch('＋40％', s.line(5, 5.0), { y: 1300, x: 330, size: 130, color: H.TEAL });
      s.punch('−2％', s.line(5, 7.4), { y: 1300, x: 760, size: 130 });
    } },
    { line: 7, area: [1, 1], head: ['ただし、時給なら', '<u>上がっている</u>'], build(s) {
      const W = 920, Hh = 660, base = 540, k = 3.4;
      const inner = `${H.mono(40, 54, '2024 · 1997 = 100', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '財務総研の論文より', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M60 ${base}H${W - 60}" stroke="${H.INK}" stroke-width="3"/><path d="M60 ${base - 100 * k}H${W - 60}" stroke="${H.RED}" stroke-width="3" stroke-dasharray="10 8"/>${H.sans(W - 60, base - 100 * k - 12, '1997年', { size: 24, anchor: 'end', color: H.RED })}
        ${vbars(base, k, [{ x: 200, w: 180, v: 98.5, color: '#8C8576', label: '1人あたり', text: 'わずかに下', id: 'pp' }, { x: 560, w: 180, v: 109, color: H.TEAL, label: '1時間あたり', text: '約＋9％', id: 'ph' }])}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: -1, at: s.line(7, .05), w: W });
      rise(s, 'pp', s.line(7, 1.4)); rise(s, 'ph', s.line(7, 3.6));
      s.punch('時給は\n＋9％', s.line(7, 4.4), { y: 1270, size: 120, color: H.TEAL });
    } },
    { line: 8, area: [0, 1], head: ['結論、', '<u>怠けて</u>いない'], build(s) {
      s.piece(H.cover({ kicker: 'LOST DECADES', lines: ['止めたのは', 'あなた', 'じゃない'], note: 'DEFLATION · PRODUCTIVITY · HOURS' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
      s.punch('仕組みが\n止めていた', s.line(8, 3.0), { y: 1240, size: 110 });
    } },
  ],
});
