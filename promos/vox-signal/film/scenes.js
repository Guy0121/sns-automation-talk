/* vox-signal, desk edition (docs/runbooks/vox-desk-spec.md). Facts: first automatic signal in Japan, Hibiya crossing, Tokyo, 1930
   (American-made, red / amber / green); early official wording 緑色信号; 1947 wording changed to 青色; 1973 rule: the go light is set as
   close to blue as the internationally accepted green allows; the Road Traffic Act Enforcement Order still says 青色の灯火.
   The colour-word strips are schematic (labelled 模式図). */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const SIG = '#1FA58C', BLUE = '#2C5FA8', AMB = '#E3A33A';
let G;

/* a hue strip 440-600 nm (schematic colours) with x(nm) mapping */
const NM = [[440, '#5B4BB3'], [470, '#2C6FBF'], [495, '#1AA0A8'], [520, '#2E9E4F'], [560, '#9DBB3A'], [580, '#E8C33A'], [600, '#E8893A']];
function strip(id, x0, x1, y, h) {
  const X = nm => x0 + (nm - 440) / 160 * (x1 - x0);
  return { X, svg: `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x0}" x2="${x1}">${NM.map(([n, c]) => `<stop offset="${((n - 440) / 160).toFixed(3)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>
    <rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" fill="url(#${id})"/><rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" fill="none" stroke="${H.INK}" stroke-width="1.5"/>` };
}
function bracket(id, xa, xb, y, up, title, sub, color) {
  const d = up ? -1 : 1;
  return `<g id="${id}" opacity="0"><path d="M${xa} ${y}V${y + 16 * d}H${xb}V${y}" fill="none" stroke="${color}" stroke-width="3"/>
    ${H.mono((xa + xb) / 2, y + (up ? -40 : 46), title, { anchor: 'middle', size: 18, ls: 3, color })}${H.sans((xa + xb) / 2, y + (up ? -72 : 82), sub, { anchor: 'middle', size: 30, color })}</g>`;
}

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['信号の「青」は、どう見ても緑色です。\nなのに、なぜ青と呼ぶのでしょうか。', '日本で最初の電気式の信号機は、\n1930年、東京・日比谷の交差点に\n置かれました。',
    'アメリカ製で、色は赤、黄、そして緑。\n当時の決まりでも\n「緑信号」と書かれていました。', 'ところが人々は、その緑の光を\n青信号と呼びました。',
    '日本語の「青」は、\nもともと緑まで含む言葉です。\n青葉、青りんご、青虫。どれも緑色です。', '1947年。呼び名に合わせて、\n法令のほうが「青色」に\n書き換えられました。',
    '色は変えずに、\n言葉のほうを変えたのです。', 'さらに1973年。\n国際的に緑と認められる範囲で、\nできるだけ青に近い色にすると決めました。',
    '青信号は、日本語の「青」の広さが\n交差点に残した色なのです。'],
  foot: '出典：道路交通法施行令（青色の灯火）、各県警察・交通安全団体の信号機の歴史の解説<br>色の帯は模式図　写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  async prepare() { G = await VOXGEO.load(); },
  scenes: [
    /* 1 — hook: the photo, and two colour chips: what you see / what you say */
    { line: 0, area: [0, 0], head: ['信号の「青」は、', 'どう見ても<u>緑</u>'], build(s) {
      s.piece(H.print(PR('signal-green.jpg'), 940, 580, { caption: 'AI生成イメージ' }), { x: 70, y: 440, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 425, -4, .45, 170);
      const chip = (c, en, ja) => H.sheet(`<rect x="22" y="22" width="276" height="200" fill="${c}"/>${H.mono(26, 262, en, { size: 17, ls: 3 })}${H.sans(26, 300, ja, { size: 30 })}`, 320, 330);
      s.piece(chip(SIG, 'WHAT YOU SEE', '見た目は　緑'), { x: 120, y: 1070, rot: -3, at: s.line(0, 1.2), w: 320 });
      s.piece(chip(BLUE, 'WHAT YOU SAY', '呼び名は　青'), { x: 560, y: 1060, rot: 2.5, at: s.line(0, 2.6), w: 320 });
      s.piece(H.hand('≠', 90, H.RED, 0), { x: 455, y: 1140, at: s.line(0, 3.4), mode: 'write', dur: .3, shadow: false });
    } },
    /* 2 — where it began: Tokyo, Hibiya, 1930 */
    { line: 1, area: [1, 0], head: ['1930年、日比谷に', '最初の<u>信号機</u>'], build(s) {
      const W = 620, Hh = 760, P = d3.geoMercator().center([138.2, 36.4]).scale(2300).translate([W / 2, Hh / 2]);
      const tk = P([139.76, 35.675]);
      const inner = `${H.pin(tk[0], tk[1], { id: 'hb', title: 'HIBIYA · 1930', sub: '日比谷交差点', side: 'left', len: 70 })}`;
      s.piece(H.sheet(H.map(W, Hh, P, G, { inner, id: 'jp' }), W, Hh), { x: 40, y: 450, rot: -1.5, at: s.line(1, .05), w: W });
      s.show($('hb'), s.line(1, 1.0), { sfx: 'pin' });
      s.piece(`<img src="${PR('signal-1930-sticker.png')}" width="380">`, { x: 640, y: 470, rot: 5, at: s.line(1, 1.6), w: 380 });
      s.piece(H.sticky([['1930年', 58], ['日本初の', 28, 700], ['電気式信号機', 34]], 330, 250), { x: 670, y: 1080, rot: -4, at: s.line(1, 2.6), mode: 'pop', w: 330 });
    } },
    /* 3 — the lamps were red / amber / GREEN, and the papers said 緑色信号; people said 青 */
    { line: 2, area: [2, 0], head: ['決まりでは緑。', 'でも呼び名は<u>青</u>'], build(s) {
      const W = 900, Hh = 420;
      const lamps = [[H.RED, 'RED', '赤'], [AMB, 'AMBER', '黄'], [SIG, 'GREEN', '緑']].map(([c, en, ja], i) => {
        const cx = 170 + i * 280;
        return `<g id="lp${i}" opacity="0"><circle cx="${cx}" cy="200" r="92" fill="#262420"/><circle cx="${cx}" cy="200" r="74" fill="${c}"/><circle cx="${cx - 24}" cy="176" r="18" fill="#fff" opacity=".25"/>
          ${H.mono(cx, 340, en, { anchor: 'middle', size: 18, ls: 3 })}${H.sans(cx, 384, ja, { anchor: 'middle', size: 34 })}</g>`;
      }).join('');
      s.piece(H.sheet(`${H.mono(40, 58, 'TRAFFIC SIGNAL · MADE IN USA · 1930', { size: 17, ls: 3 })}<rect x="60" y="96" width="780" height="208" rx="104" fill="#3A3832"/>${lamps}`, W, Hh), { x: 90, y: 450, rot: 1.2, at: s.line(2, .05), w: W });
      [0, 1, 2].forEach(i => s.show($('lp' + i), s.line(2, .7 + i * .35), { sfx: 'tick' }));
      s.piece(H.clipping({ id: 'mi', kicker: 'OFFICIAL WORDING · 1930s', lines: ['赤色信号　黄色信号　緑色信号'], underline: [606, 830, 0], note: '当時の表記では「緑」', h: 250, size: 44 }), { x: 100, y: 940, rot: -1.5, at: s.line(2, 2.0), w: 880 });
      s.draw($('mi-u'), s.line(2, 3.4), .5);
      s.piece(H.stamp('あお', BLUE, 64), { x: 760, y: 560, rot: -12, at: s.line(3, .9), mode: 'pop', w: 200 });
      s.piece(H.hand('みんなは「青」と呼んだ', 44, BLUE, -3), { x: 150, y: 1260, at: s.line(3, 1.6), mode: 'write', dur: .7, shadow: false });
    } },
    /* 4 — the Japanese word 青 covers green: strip with brackets + objects */
    { line: 4, area: [3, 0], head: ['日本語の「青」は、', '<u>緑</u>までふくむ'], build(s) {
      const W = 940, Hh = 470, st = strip('hs', 60, 880, 200, 70), X = st.X;
      const inner = `${H.mono(40, 58, 'COLOUR WORDS · SCHEMATIC', { size: 17, ls: 3 })}${H.sans(W - 40, 58, '模式図', { anchor: 'end', size: 20, weight: 500 })}${st.svg}
        ${bracket('bEb', X(440), X(492), 190, true, 'BLUE', '英語の blue', BLUE)}${bracket('bEg', X(498), X(565), 190, true, 'GREEN', '英語の green', SIG)}
        <g id="bJ" opacity="0"><path d="M${X(440)} 282V306H${X(565)}V282" fill="none" stroke="${H.RED}" stroke-width="5"/>${H.mono((X(440) + X(565)) / 2, 350, 'AO', { anchor: 'middle', size: 20, ls: 4, color: H.RED })}${H.sans((X(440) + X(565)) / 2, 396, '日本語の「あお」', { anchor: 'middle', size: 34, color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 70, y: 450, rot: -1, at: s.line(4, .05), w: W });
      s.show($('bEb'), s.line(4, .6), { sfx: 'tick' }); s.show($('bEg'), s.line(4, 1.0), { sfx: 'tick' }); s.show($('bJ'), s.line(4, 1.8), { sfx: 'pin' });
      s.piece(H.print(PR('leaves.jpg'), 520, 380, { caption: '青葉　AI生成イメージ' }), { x: 60, y: 970, rot: 2, at: s.line(4, 3.0), w: 520 });
      s.piece(`<img src="${PR('aoringo-sticker.png')}" width="330">`, { x: 640, y: 940, rot: -6, at: s.line(4, 3.8), w: 330 });
      s.piece(H.tab('AO-MUSHI', '青虫も、緑'), { x: 660, y: 1270, rot: 3, at: s.line(4, 4.6), w: 300 });
    } },
    /* 5 — 1947: the word in the law was rewritten, the colour stayed */
    { line: 5, area: [3, 1], head: ['1947年、', '<u>法令</u>のほうが変わった'], build(s) {
      const W = 900, Hh = 560;
      const inner = `${H.mono(50, 66, 'ROAD TRAFFIC REGULATION · 1947', { size: 19, ls: 5, color: '#555' })}${H.rule(50, W - 50, 86, true)}
        ${H.serif(70, 260, '緑色', { size: 150, id: 'w0' })}<path id="strk" class="boil" d="${H.wobble(60, 205, 380, 200, 3, 8)}" fill="none" stroke="${H.RED}" stroke-width="9" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        ${H.serif(450, 230, '→', { size: 90 })}<g id="w1" opacity="0">${H.serif(570, 260, '青色', { size: 150, color: BLUE })}</g>
        ${H.sans(70, 380, '進めの信号の呼び方', { size: 30 })}${H.mono(70, 430, 'COLOUR OF THE LAMP: UNCHANGED', { size: 18, ls: 3, color: H.RED })}
        ${H.mono(50, Hh - 40, '現在も道路交通法施行令は「青色の灯火」', { size: 17, ls: 1, weight: 500, color: '#555' })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 460, rot: 1.2, at: s.line(5, .05), w: W });
      s.draw($('strk'), s.line(5, 1.4), .45);
      s.show($('w1'), s.line(5, 2.0), { sfx: 'stamp' });
      s.piece(H.sticky([['色は', 34, 700], ['そのまま', 46], ['言葉だけ', 34, 700], ['変えた', 46]], 320, 300), { x: 600, y: 1060, rot: 5, at: s.line(6, .2), mode: 'pop', w: 320 });
      s.piece(H.print(PR('signal-green.jpg'), 440, 340, { caption: '色は緑のまま' }), { x: 110, y: 1060, rot: -3, at: s.line(6, .1), w: 440 });
    } },
    /* 6 — 1973: within the green range, as blue as possible */
    { line: 7, area: [2, 1], head: ['1973年、色も', '<u>青</u>へ歩み寄った'], build(s) {
      const W = 940, Hh = 560, st = strip('hs2', 60, 880, 250, 80), X = st.X;
      const inner = `${H.mono(40, 58, 'SIGNAL GREEN · SCHEMATIC', { size: 17, ls: 3 })}${H.sans(W - 40, 58, '模式図', { anchor: 'end', size: 20, weight: 500 })}${st.svg}
        <g id="rg" opacity="0"><rect x="${X(492)}" y="236" width="${X(545) - X(492)}" height="108" fill="none" stroke="${H.INK}" stroke-width="3" stroke-dasharray="8 6"/>
          ${H.mono((X(492) + X(545)) / 2, 222, 'ACCEPTED AS GREEN', { anchor: 'middle', size: 17, ls: 3 })}${H.sans((X(492) + X(545)) / 2, 190, '緑と認められる範囲', { anchor: 'middle', size: 28 })}</g>
        <g id="dot"><circle cx="0" cy="0" r="17" fill="#F6F1E4" stroke="${H.INK}" stroke-width="4"/><path d="M0 22V64" stroke="${H.INK}" stroke-width="2"/></g>
        <g id="dl" opacity="0">${H.sans(X(497), 430, 'できるだけ青寄りに', { size: 34, color: BLUE })}${H.mono(X(497), 470, 'AS BLUE AS GREEN ALLOWS', { size: 17, ls: 3, color: BLUE })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 70, y: 450, rot: -1, at: s.line(7, .05), w: W });
      s.show($('rg'), s.line(7, .8), { sfx: 'tick' });
      const t0 = s.snap(s.line(7, 1.8)), dur = 1.4;
      s.sfx('slide', t0, { raw: true, gain: .7 });
      s.anim(t => { const f = EI(C((t - t0) / dur)), x = L(X(526), X(497), f); $('dot').setAttribute('transform', `translate(${x.toFixed(1)} 290)`); });
      s.show($('dl'), t0 + dur, { sfx: 'pin' });
      s.piece(H.numeral({ label: '色の決まりの見直し', value: '1973', unit: '年', note: 'GO LIGHT: BLUISH GREEN', w: 420, h: 300 }), { x: 560, y: 1070, rot: 3, at: s.line(7, 3.4), w: 420 });
      s.piece(H.print(PR('signal-green.jpg'), 440, 330, { caption: 'いまの青信号　AI生成イメージ' }), { x: 90, y: 1080, rot: -2, at: s.line(7, 2.8), w: 440 });
    } },
    /* 7 — takeaway, then the cover and the pull-back */
    { line: 8, area: [1, 1], head: ['青信号は、', '言葉が残した<u>色</u>'], build(s) {
      s.piece(H.print(PR('leaves.jpg'), 900, 620, { caption: 'AI生成イメージ' }), { x: 90, y: 450, rot: 1.5, at: s.line(8, .05), w: 900 });
      s.tape(430, 432, 6, s.line(8, .45), 170);
      s.piece(H.hand('「青」は、緑もふくむ広い言葉', 42), { x: 110, y: 1130, at: s.line(8, 1.6), mode: 'write', dur: .8, shadow: false });
      s.piece(H.cover({ kicker: 'AO SHINGO · 1930–1973', lines: ['青信号は、', '言葉が', '残した色。'], note: 'GREEN LIGHT, CALLED BLUE' }), { area: [0, 1], x: 110, y: 420, rot: -2, at: s.line(8, .4), sfx: false });
      s.piece(H.tape(170), { area: [0, 1], x: 450, y: 395, rot: 4, at: s.line(8, .5), mode: 'tape', sfx: false });
    } },
  ],
});
