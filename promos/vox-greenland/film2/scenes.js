/* vox-greenland, desk edition (reference implementation of docs/runbooks/vox-desk-spec.md).
   One research desk (4x2 screens); the camera travels between pieces of paper and pulls back at the end.
   Maps: Natural Earth 1:50m via d3-geo (exact). Tissot circles and area factors (1/cos^2 latitude) are computed. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
let G, AFR, GL, glA, glB, P1;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: '../film/timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['地図で見ると、グリーンランドは\nアフリカとほぼ同じ大きさです。', 'でも実際の面積は、\nアフリカのほうがおよそ14倍も大きい。',
    '犯人は、\n1569年に作られたメルカトル図法。', '船乗りのための地図でした。\nコンパスの角度を変えずに進む航路が、\nまっすぐの線になる。',
    'その代わりに、北や南へ行くほど\n陸地を大きく引き伸ばします。', '北緯60度では面積がおよそ4倍。\n北緯80度では30倍を超えます。',
    'だから北の果てのグリーンランドは、\n実物よりずっと大きく描かれるのです。', '丸い地球を平らな紙にすると、\nどこかが必ずゆがみます。',
    '地図は、何かを正しく見せるために、\n何かをゆがめているのです。'],
  foot: '地図データ：Natural Earth（PD）　面積：アフリカ3037万km²／グリーンランド216万km²<br>写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  async prepare() {
    G = await VOXGEO.load(); AFR = G.africa(); GL = G.byId(304);
    P1 = d3.geoMercator().center([10, 0]).scale(156).translate([500, 488]);
    const c = d3.geoCentroid(GL), target = P1([20, 4]);
    glA = VOXGEO.pts(GL.geometry, P1);
    glB = VOXGEO.pts(GL.geometry, d3.geoMercator().rotate([-c[0], -c[1]]).scale(156).translate(target));
  },
  scenes: [
    /* 1 — hook: the map, both shapes marked, then Greenland is cut out and carried to the equator at true size */
    { line: 0, area: [0, 0], head: ['地図の上では、', '<u>同じ大きさ</u>？'], build(s) {
      const W = 1000, Hh = 720, path = d3.geoPath(P1), afC = P1(d3.geoCentroid(AFR)), gC = P1(d3.geoCentroid(GL)), id = 'wm';
      const inner = `<path d="${path(AFR)}" fill="url(#${id}t)" stroke="${H.TEAL}" stroke-width="2.4"/>
        <path id="gl0" d="${VOXGEO.path(glA)}" fill="${H.RED}" stroke="#7A1E10" stroke-width="1.5" opacity="0"/>
        <path id="glh" d="${VOXGEO.path(glA)}" fill="none" stroke="${H.RED}" stroke-width="2" stroke-dasharray="5 5" opacity="0"/>
        <defs><filter id="gls" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow id="glsd" dx="2" dy="3" stdDeviation="2" flood-color="#28200f" flood-opacity=".35"/></filter></defs>
        <g id="glp" opacity="0" filter="url(#gls)"><path id="glb" d="${VOXGEO.path(glA)}" fill="none" stroke="#F6F1E4" stroke-width="9" stroke-linejoin="round"/>
          <path id="glf" d="${VOXGEO.path(glA)}" fill="${H.RED}"/><path id="gld" d="${VOXGEO.path(glA)}" fill="url(#${id}d)"/></g>
        <path class="boil" id="lg" d="${H.loop(gC[0] + 4, gC[1] + 10, 120, 96)}" fill="none" stroke="${H.RED}" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        ${H.leader(gC[0] + 70, gC[1] - 30, gC[0] + 250, gC[1] - 90, 'GREENLAND', 'グリーンランド', { id: 'lbg' })}
        ${H.leader(afC[0] + 60, afC[1] - 10, afC[0] + 250, afC[1] + 40, 'AFRICA', 'アフリカ', { id: 'lba' })}`;
      s.piece(H.sheet(H.map(W, Hh, P1, G, { inner, id }), W, Hh), { x: 40, y: 470, rot: -1.2, at: .1, w: W });
      s.tape(10, 450, -24, .55); s.tape(900, 452, 20, .7);
      s.draw($('lg'), s.line(0, 1.0), .6); s.show($('lbg'), s.line(0, 1.3)); s.show($('gl0'), s.line(0, 1.0), { d: .2 });
      s.show($('lba'), s.line(0, 2.5), { sfx: 'pin' });
      const tm = s.snap(s.line(1, .4)), dur = 1.9;
      s.sfx('slide', tm, { raw: true, gain: 1.1, pan: -.3 }); s.sfx('drop', tm + dur, { raw: true, pan: .1 });
      s.anim((t, ts) => {
        const on = t >= tm, f = EI(C((ts - tm) / dur)), lift = on ? Math.sin(Math.PI * C((ts - tm) / dur)) : 0;
        const d = VOXGEO.path(VOXGEO.lerpPts(glA, glB, f));
        ['glb', 'glf', 'gld'].forEach(k => $(k).setAttribute('d', d));
        $('glp').setAttribute('opacity', on ? 1 : 0); $('gl0').style.display = on ? 'none' : '';
        $('glh').setAttribute('opacity', on ? .9 : 0); $('lg').style.opacity = on ? C(1 - (t - tm) / .3) : 1;
        const sd = $('glsd'); sd.setAttribute('dx', (2 + 12 * lift).toFixed(1)); sd.setAttribute('dy', (3 + 20 * lift).toFixed(1)); sd.setAttribute('stdDeviation', (2 + 8 * lift).toFixed(1)); sd.setAttribute('flood-opacity', (.38 - .15 * lift).toFixed(2));
      });
      s.piece(H.hand('これが実物大', 40, H.RED, -4) + H.arrow(250, 40, 350, 80), { x: 130, y: 935, at: tm + dur + .25, mode: 'write', dur: .6, shadow: false });
      s.piece(H.numeral({ label: 'アフリカの面積は', value: '14', unit: '倍', note: '30.37M km² ÷ 2.17M km²' }), { x: 650, y: 1085, rot: 3, at: s.line(1, 2.7), w: 380 });
    } },
    /* 2 — the source: a print and the 1569 title plate */
    { line: 2, area: [1, 0], head: ['犯人は、', '<u>メルカトル</u>図法'], build(s) {
      s.piece(H.print(PR('ship.jpg'), 900, 560, { caption: '16世紀の大型帆船　AI生成イメージ' }), { x: 90, y: 470, rot: 1.5, at: s.line(2, .05), w: 900 });
      s.tape(440, 450, -5, s.line(2, .45), 170);
      s.piece(H.clipping({ id: 'mt', kicker: 'GERARDUS MERCATOR · DUISBURG · 1569', lines: ['Nova et Aucta Orbis Terrae Descriptio', 'ad Usum Navigantium Emendate', 'Accommodata'], underline: [46, 412, 1] }),
        { x: 100, y: 1065, rot: -1.5, at: s.line(2, .95), w: 880 });
      s.draw($('mt-u'), s.line(2, 1.8), .55);
      s.piece(H.hand('＝航海者が使うために', 36, H.RED, -3), { x: 520, y: 1300, at: s.line(2, 2.3), mode: 'write', dur: .7, shadow: false });
    } },
    /* 3 — the mechanism: a constant bearing is a straight line */
    { line: 3, area: [2, 0], head: ['船乗りのための地図。', '角度一定が<u>直線</u>に'], build(s) {
      s.piece(H.print(PR('compass.jpg'), 500, 660, { caption: 'AI生成イメージ' }), { x: 50, y: 450, rot: -3, at: s.line(3, .05), w: 500 });
      s.tape(190, 428, 6, s.line(3, .45));
      const W = 600, Hh = 640, P = d3.geoMercator().center([-42, 38]).scale(380).translate([W / 2, Hh / 2]);
      const a = P([-9.14, 38.72]), b = P([-74.0, 40.71]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const arc = p => `M${p[0]} ${p[1] - 52}A52 52 0 0 0 ${(p[0] + 52 * Math.cos(ang)).toFixed(1)} ${(p[1] + 52 * Math.sin(ang)).toFixed(1)}`;
      const inner = `<path d="M${a[0]} ${a[1] - 90}V${a[1]}M${b[0]} ${b[1] - 90}V${b[1]}" stroke="${H.INK}" stroke-width="1.2" stroke-dasharray="4 4"/>
        <path id="rh" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${H.RED}" stroke-width="6" stroke-linecap="round" fill="none" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <g id="arcs" opacity="0"><path d="${arc(a)}" fill="none" stroke="${H.INK}" stroke-width="2.4"/><path d="${arc(b)}" fill="none" stroke="${H.INK}" stroke-width="2.4"/>
          ${H.serif(a[0] - 40, a[1] - 52, 'θ', { size: 30 })}${H.serif(b[0] - 40, b[1] - 52, 'θ', { size: 30 })}</g>
        <circle cx="${a[0]}" cy="${a[1]}" r="8" fill="${H.INK}"/><circle cx="${b[0]}" cy="${b[1]}" r="8" fill="${H.INK}"/>
        ${H.mono(a[0] - 12, a[1] + 44, 'LISBON', { anchor: 'end', size: 18, ls: 2 })}${H.mono(b[0] + 12, b[1] + 44, 'NEW YORK', { size: 18, ls: 2 })}
        ${H.mono(W - 40, Hh - 46, 'MERIDIANS ARE VERTICAL → BEARING θ IS CONSTANT', { anchor: 'end', size: 16, ls: 1, weight: 500, color: '#555' })}`;
      s.piece(H.sheet(H.map(W, Hh, P, G, { inner, id: 'at' }), W, Hh), { x: 445, y: 700, rot: 2, at: s.line(3, .8), w: W });
      s.tape(700, 680, -14, s.line(3, 1.15));
      s.draw($('rh'), s.line(3, 2.6), 1.1);
      s.show($('arcs'), s.line(3, 3.4), { sfx: 'pin' });
      s.piece(H.hand('ずっと同じ角度', 38, H.RED, -3), { x: 500, y: 1360, at: s.line(3, 3.8), mode: 'write', dur: .6, shadow: false });
    } },
    /* 4 — the cost: equal circles grow toward the pole; the data column is computed */
    { line: 4, area: [3, 0], head: ['北へ行くほど、', '<u>引き伸ばされる</u>'], build(s) {
      const W = 760, Hh = 720, P = d3.geoMercator().center([-20, 0]).scale(150).translate([W / 2, 560]), path = d3.geoPath(P);
      const lats = [0, 30, 60, 80], fac = lats.map(l => 1 / Math.cos(l * Math.PI / 180) ** 2);
      const inner = lats.map((l, i) => `<path id="c${i}" d="${path(d3.geoCircle().center([-30, l]).radius(4.5)())}" fill="${H.RED}" fill-opacity="0" stroke="${H.RED}" stroke-width="3" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('');
      s.piece(H.sheet(H.map(W, Hh, P, G, { inner, id: 'ts' }), W, Hh), { x: 30, y: 470, rot: -1, at: s.line(4, .05), w: W });
      s.tape(330, 452, 3, s.line(4, .4));
      const ys = lats.map(l => P([-30, l])[1]);
      s.piece(H.table({ id: 'af', head: ['LAT.', '面積の倍率'], rows: lats.map((l, i) => [`${l}°`, `×${fac[i] < 10 ? fac[i].toFixed(1) : Math.round(fac[i])}`]), ys, emph: [2, 3], foot: '= 1 / cos²(緯度)' }),
        { x: 790, y: 470, rot: 1.2, at: s.line(4, .7), w: 262 });
      lats.forEach((l, i) => { const t = s.line(4, 1.3 + i * .5); s.draw($('c' + i), t, .45, { sfx: 'pen', gain: .6 }); s.show($('af-r' + i), t + .2); });
      s.anim(t => lats.forEach((l, i) => $('c' + i).setAttribute('fill-opacity', (.22 * C((t - s.line(4, 1.6 + i * .5)) / .3)).toFixed(2))));
      s.piece(H.ring(270, 110), { x: 783, y: ys[2] + 470 - 40, at: s.line(5, .2), mode: 'write', dur: .5, shadow: false });
      s.piece(H.ring(270, 110), { x: 783, y: ys[3] + 470 - 40, at: s.line(5, 2.2), mode: 'write', dur: .5, shadow: false });
    } },
    /* 5 — consequence: two specimens and an exact size comparison */
    { line: 6, area: [3, 1], head: ['だからグリーンランドは', '<u>実物より巨大</u>に'], build(s) {
      s.piece(H.print(PR('ice.jpg'), 470, 590, { caption: 'GREENLAND　AI生成イメージ' }), { x: 50, y: 450, rot: -2, at: s.line(6, .05), w: 470 });
      s.piece(H.print(PR('savanna.jpg'), 470, 590, { caption: 'AFRICA　AI生成イメージ' }), { x: 560, y: 480, rot: 2, at: s.line(6, .55), w: 470 });
      s.tape(230, 430, -6, s.line(6, .35)); s.tape(740, 462, 8, s.line(6, .85));
      s.piece(H.squares({ title: '面積を、正方形にすると', a: { label: 'AFRICA', ja: '3037万km²', value: 30.37 }, b: { label: 'GREENLAND', ja: '216万km²', value: 2.166 } }),
        { x: 150, y: 1090, rot: -.8, at: s.line(6, 1.3), w: 760 });
    } },
    /* 6 — the principle: a sphere cannot be flattened without tearing */
    { line: 7, area: [2, 1], head: ['丸い地球を平らにすると、', '<u>必ずゆがむ</u>'], build(s) {
      s.piece(`<img src="${PR('peel-sticker.png')}" width="780">`, { x: 150, y: 470, rot: -5, at: s.line(7, .05), w: 780 });
      s.piece(H.hand('球は、破らずに平らにできない', 42, H.RED, -3), { x: 110, y: 1300, at: s.line(7, 1.5), mode: 'write', dur: .9, shadow: false });
    } },
    /* 7 — the takeaway: two projections, each right about something; then the pull-back over the desk */
    { line: 8, area: [1, 1], head: ['地図は、何かのために', '何かを<u>ゆがめている</u>'], build(s) {
      const W = 900, h1 = 500, h2 = 460;
      const PM = d3.geoMercator().center([10, 18]).scale(138).translate([W / 2, h1 / 2]);
      const PE = d3.geoEqualEarth().fitExtent([[36, 36], [W - 36, h2 - 36]], { type: 'Sphere' });
      const hi = (P, id) => { const p = d3.geoPath(P); return `<path d="${p(AFR)}" fill="url(#${id}t)" stroke="${H.TEAL}" stroke-width="2"/><path d="${p(GL)}" fill="${H.RED}"/>`; };
      s.piece(H.sheet(H.map(W, h1, PM, G, { inner: hi(PM, 'fm'), id: 'fm' }), W, h1), { x: 90, y: 455, rot: -1.5, at: s.line(8, .05), w: W });
      s.piece(H.sheet(H.map(W, h2, PE, G, { inner: hi(PE, 'fe'), id: 'fe' }), W, h2), { x: 90, y: 965, rot: 1.2, at: s.line(8, .75), w: W });
      s.piece(H.tab('MERCATOR', '角度が正しい'), { x: 640, y: 905, rot: 2.5, at: s.line(8, 1.5), w: 300 });
      s.piece(H.tab('EQUAL EARTH', '面積が正しい'), { x: 120, y: 1365, rot: -2, at: s.line(8, 2.2), w: 300 });
      s.piece(H.cover({ kicker: 'THE MERCATOR PROJECTION · 1569', lines: ['地図は、', 'ゆがんで', 'いる。'], note: 'GREENLAND 2.17M km² · AFRICA 30.37M km²' }),
        { area: [0, 1], x: 110, y: 420, rot: -2, at: s.line(8, .4), sfx: false });
      s.piece(H.tape(170), { area: [0, 1], x: 450, y: 395, rot: 4, at: s.line(8, .5), mode: 'tape', sfx: false });
    } },
  ],
});
