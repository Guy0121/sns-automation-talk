/* vox-hertz, desk edition (docs/runbooks/vox-desk-spec.md). Facts: IEEJ 電気技術史 No.83 (2020) — Tokyo Electric Light, Asakusa station,
   AEG 50 Hz, supply from 1895-09; Osaka Electric Lamp, GE 60 Hz, supply from 1897-03. East-west transfer through frequency converters:
   about 1.0 GW in March 2011 (Sakuma, Shin-Shinano, Higashi-Shimizu), 2.1 GW since the Hida-Shinano HVDC link (2021).
   The 50/60 Hz boundary is drawn approximately (Itoigawa - Fuji River). */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
let G, JP;

function japanMap(W, Hh, inner2 = '', id = 'jp') {
  const P = d3.geoMercator().fitExtent([[40, 40], [W - 40, Hh - 40]], { type: 'MultiPoint', coordinates: [[129.2, 30.9], [145.9, 45.6]] }), path = d3.geoPath(P);   /* main islands only */
  const line = [[136.4, 50], [137.86, 37.04], [138.63, 35.12], [139.6, 27]].map(p => P(p));   /* runs past the frame so the clips close outside it */
  const east = `M${line.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}L${W} ${Hh}L${W} 0Z`;
  const west = `M${line.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}L0 ${Hh}L0 0Z`;
  const inner = `<defs><clipPath id="${id}e"><path d="${east}"/></clipPath><clipPath id="${id}w"><path d="${west}"/></clipPath><clipPath id="${id}k"><rect x="0" y="${P([0, 39.6])[1].toFixed(1)}" width="${W}" height="${(P([0, 33.9])[1] - P([0, 39.6])[1]).toFixed(1)}"/></clipPath></defs>
    <path d="${path(JP)}" fill="${H.TEAL}" fill-opacity=".78" clip-path="url(#${id}e)"/><path d="${path(JP)}" fill="url(#${id}t)" clip-path="url(#${id}e)"/>
    <path d="${path(JP)}" fill="${H.RED}" fill-opacity=".8" clip-path="url(#${id}w)"/><path d="${path(JP)}" fill="url(#${id}d)" clip-path="url(#${id}w)"/>
    <path id="${id}b" d="M${line.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${H.INK}" stroke-width="4" stroke-dasharray="1" pathLength="1" stroke-dashoffset="1" clip-path="url(#${id}k)"/>${inner2(P)}`;
  return { P, svg: H.map(W, Hh, P, G, { inner, id }) };
}

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['日本の電気は、東と西で違います。\n東は50ヘルツ、西は60ヘルツ。', '一つの国の中で、\n電気の周波数が二つに分かれている。\n世界でも珍しい国です。',
    '始まりは明治。1895年、東京電灯が\nドイツ製の発電機で送電を始めます。\n50ヘルツでした。', 'いっぽう大阪電灯は1897年、\nアメリカ製の発電機を入れます。\nこちらは60ヘルツでした。',
    '町ごとに電気が広がるほど、\n機械が増えて、\nもう揃えられなくなりました。', 'その重さが見えたのは2011年。\n東日本大震災のときです。',
    '西から東へ送れる電気は、\n周波数を変える設備を通る、\nおよそ100万キロワットまででした。', 'いまは設備を増やし、\n210万キロワットまで\n送れるようになっています。',
    '130年前の発電機の買い物が、\nいまも日本の電気を\n二つに分けているのです。'],
  foot: '出典：電気学会『電気技術史』第83号（2020）「日本に50Hzと60Hzとが並存する理由」、資源エネルギー庁・電力広域的運営推進機関の資料<br>境界線はおおよそ　地図データ：Natural Earth（PD）　写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  async prepare() { G = await VOXGEO.load(); JP = G.byId(392); },
  scenes: [
    /* 1 — hook: the map splits in two */
    { line: 0, area: [0, 0], head: ['日本の電気は、', '東と西で<u>違う</u>'], build(s) {
      const W = 940, Hh = 900;
      const m = japanMap(W, Hh, P => { const f = P([138.63, 35.12]), it = P([137.86, 37.04]);
        return `${H.leader(f[0], f[1], f[0] + 70, f[1] + 110, 'FUJI RIVER', '富士川', { id: 'lf' })}${H.leader(it[0], it[1], it[0] - 40, it[1] - 120, 'ITOIGAWA', '糸魚川', { id: 'li' })}
          <g id="hz50" opacity="0">${H.serif(P([141, 39.5])[0] + 60, P([141, 39.5])[1] + 40, '50', { size: 120, color: H.TEAL })}${H.mono(P([141, 39.5])[0] + 70, P([141, 39.5])[1] + 80, 'Hz · EAST', { size: 20, ls: 3, color: H.TEAL })}</g>
          <g id="hz60" opacity="0">${H.serif(P([131.2, 37.4])[0], P([131.2, 37.4])[1], '60', { size: 120, color: H.RED })}${H.mono(P([131.2, 37.4])[0] + 10, P([131.2, 37.4])[1] + 40, 'Hz · WEST', { size: 20, ls: 3, color: H.RED })}</g>`; });
      s.piece(H.sheet(m.svg, W, Hh), { x: 70, y: 440, rot: -1.2, at: .1, w: W });
      s.tape(30, 420, -20, .55); s.tape(860, 424, 18, .7);
      s.draw($('jpb'), s.line(0, .9), .8, { sfx: 'marker' });
      s.show($('hz50'), s.line(0, 2.4), { sfx: 'stamp' }); s.show($('lf'), s.line(0, 1.6)); s.show($('li'), s.line(0, 1.9));
      s.show($('hz60'), s.line(0, 3.6), { sfx: 'stamp' });
    } },
    /* 2 — what 50 / 60 Hz means: 5 vs 6 waves in 0.1 s */
    { line: 1, area: [1, 0], head: ['一つの国に、', '<u>二つ</u>の周波数'], build(s) {
      const W = 940, Hh = 640, x0 = 70, x1 = 870;
      const wv = (n, y, amp) => { let d = ''; for (let x = x0; x <= x1; x += 2) d += (x === x0 ? 'M' : 'L') + x + ' ' + (y - amp * Math.sin((x - x0) / (x1 - x0) * n * 2 * Math.PI)).toFixed(1); return d; };
      const inner = `${H.mono(40, 58, 'ALTERNATING CURRENT IN 0.1 SECOND', { size: 17, ls: 3 })}
        <path d="M${x0} 120V600" stroke="${H.INK}" stroke-width="1.2"/><path d="M${x1} 120V600" stroke="${H.INK}" stroke-width="1.2" stroke-dasharray="5 5"/>
        ${H.mono(x0, 620, '0', { size: 16, anchor: 'middle' })}${H.mono(x1, 620, '0.1 s', { size: 16, anchor: 'middle' })}
        <path id="w50" d="${wv(5, 230, 70)}" fill="none" stroke="${H.TEAL}" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <path id="w60" d="${wv(6, 470, 70)}" fill="none" stroke="${H.RED}" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <g id="t50" opacity="0">${H.serif(x0 + 10, 132, '50 Hz', { size: 40, color: H.TEAL })}${H.sans(x0 + 150, 130, '東日本　1秒に50回', { size: 26 })}</g>
        <g id="t60" opacity="0">${H.serif(x0 + 10, 372, '60 Hz', { size: 40, color: H.RED })}${H.sans(x0 + 150, 370, '西日本　1秒に60回', { size: 26 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 70, y: 450, rot: 1, at: s.line(1, .05), w: W });
      s.draw($('w50'), s.line(1, .6), 1.2); s.show($('t50'), s.line(1, .7));
      s.draw($('w60'), s.line(1, 1.6), 1.2); s.show($('t60'), s.line(1, 1.7));
      s.piece(H.sticky([['世界でも', 32, 700], ['めずらしい', 46]], 330, 200), { x: 640, y: 1140, rot: 5, at: s.line(1, 3.2), mode: 'pop', w: 330 });
    } },
    /* 3 — Meiji: two cities, two generators */
    { line: 2, area: [2, 0], head: ['明治の、', '<u>発電機</u>えらび'], build(s) {
      s.piece(H.print(PR('dynamo.jpg'), 940, 500, { caption: '明治の発電所（イメージ）　AI生成イメージ' }), { x: 70, y: 440, rot: -1.5, at: s.line(2, .05), w: 940 });
      s.tape(80, 425, -16, s.line(2, .4));
      s.piece(H.clipping({ id: 'tk', kicker: 'TOKYO · ASAKUSA · 1895', lines: ['東京電灯', 'ドイツ製 → 50 Hz'], underline: [50, 380, 1], note: 'AEG GENERATOR', w: 470, h: 300, size: 40 }), { x: 40, y: 1010, rot: -2, at: s.line(2, 2.0), w: 470 });
      s.draw($('tk-u'), s.line(2, 3.6), .5);
      s.piece(H.clipping({ id: 'os', kicker: 'OSAKA · 1897', lines: ['大阪電灯', 'アメリカ製 → 60 Hz'], underline: [50, 420, 1], note: 'GE GENERATOR', w: 480, h: 300, size: 40 }), { x: 560, y: 1030, rot: 2, at: s.line(3, .3), w: 480 });
      s.draw($('os-u'), s.line(3, 2.0), .5);
    } },
    /* 4 — the grids grew apart */
    { line: 4, area: [3, 0], head: ['広がるほど、', '<u>揃えられない</u>'], build(s) {
      s.piece(H.print(PR('pylons.jpg'), 940, 600, { caption: 'AI生成イメージ' }), { x: 70, y: 450, rot: 1.5, at: s.line(4, .05), w: 940 });
      s.tape(430, 432, 6, s.line(4, .4), 170);
      s.piece(`<img src="${PR('bulb-sticker.png')}" width="300">`, { x: 700, y: 960, rot: 8, at: s.line(4, 1.4), w: 300 });
      s.piece(H.hand('機械が増えるほど、もう戻れない', 40), { x: 80, y: 1150, at: s.line(4, 2.4), mode: 'write', dur: .8, shadow: false });
    } },
    /* 5 — 2011: only through the converters */
    { line: 5, area: [3, 1], head: ['2011年、', '西から東へ<u>送れない</u>'], build(s) {
      s.piece(H.print(PR('converter.jpg'), 500, 600, { caption: '周波数変換所（イメージ）　AI生成イメージ' }), { x: 40, y: 450, rot: -2.5, at: s.line(5, .05), w: 500 });
      s.piece(H.stamp('2011.3.11', H.RED, 50), { x: 90, y: 1130, rot: -8, at: s.line(5, 1.0), mode: 'pop', w: 360 });
      const W = 480, Hh = 700;
      const m = japanMap(W, Hh, P => { const fc = [[137.79, 35.08, 'SAKUMA'], [137.93, 36.12, 'SHIN-SHINANO'], [138.56, 35.12, 'HIGASHI-SHIMIZU']].map(([lo, la, n], i) => { const p = P([lo, la]); return `<g class="fc" opacity="0"><rect x="${(p[0] - 9).toFixed(1)}" y="${(p[1] - 9).toFixed(1)}" width="18" height="18" fill="#F6F1E4" stroke="${H.INK}" stroke-width="3"/></g>`; }).join('');
        const a = P([135.5, 34.7]), b = P([139.7, 35.7]);
        return `${fc}<path id="fa" d="M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${Math.min(a[1], b[1]) - 90} ${b[0]} ${b[1]}" fill="none" stroke="${H.INK}" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`; }, 'jq');
      s.piece(H.sheet(m.svg, W, Hh), { x: 560, y: 470, rot: 2, at: s.line(5, .6), w: W });
      s.draw($('jqb'), s.line(5, 1.2), .5, { sfx: false });
      document.querySelectorAll('#desk .fc').forEach((e, i) => s.show(e, s.line(6, .4 + i * .3), { sfx: 'tick' }));
      s.draw($('fa'), s.line(6, 1.6), .8, { sfx: 'whoosh' });
      s.piece(H.hand('通れるのは変換所だけ', 38), { x: 560, y: 1200, at: s.line(6, 2.8), mode: 'write', dur: .7, shadow: false });
    } },
    /* 6 — converter capacity, then and now */
    { line: 7, area: [2, 1], head: ['いまは', '<u>210万kW</u>まで'], build(s) {
      s.piece(H.bars({ id: 'cv', title: '東西で送れる電力（周波数変換設備）', items: [{ label: '2011年', value: 100, text: '約100万kW', color: H.INK }, { label: '2021年〜', value: 210, text: '210万kW', color: H.RED }], max: 250, w: 940, h: 440 }), { x: 70, y: 460, rot: -1, at: s.line(7, .05), w: 940 });
      s.grow($('cv-b0'), s.line(7, .6), .6); s.grow($('cv-b1'), s.line(7, 1.4), 1.0);
      s.piece(H.numeral({ label: '送れる電力は', value: '2.1', unit: '倍', note: '210万kW ÷ 約100万kW', w: 420, h: 300 }), { x: 580, y: 1010, rot: 3, at: s.line(7, 2.6), w: 420 });
      s.piece(H.tab('FREQUENCY CONVERTERS', '周波数変換所'), { x: 110, y: 1050, rot: -3, at: s.line(7, 2.0), w: 300 });
    } },
    /* 7 — takeaway, cover, pull-back */
    { line: 8, area: [1, 1], head: ['130年前の買い物が、', '<u>いまも</u>続く'], build(s) {
      s.piece(H.print(PR('dynamo.jpg'), 900, 640, { caption: 'AI生成イメージ' }), { x: 90, y: 450, rot: 1.5, at: s.line(8, .05), w: 900 });
      s.tape(430, 432, 6, s.line(8, .45), 170);
      s.piece(H.hand('東は50、西は60のまま', 42), { x: 120, y: 1150, at: s.line(8, 1.6), mode: 'write', dur: .8, shadow: false });
      s.piece(H.cover({ kicker: '50 Hz | 60 Hz · SINCE 1895', lines: ['130年前の', '買い物が、', 'いまも。'], note: 'TOKYO 1895 AEG · OSAKA 1897 GE' }), { area: [0, 1], x: 110, y: 420, rot: -2, at: s.line(8, .4), sfx: false });
      s.piece(H.tape(170), { area: [0, 1], x: 450, y: 395, rot: 4, at: s.line(8, .5), mode: 'tape', sfx: false });
    } },
  ],
});
