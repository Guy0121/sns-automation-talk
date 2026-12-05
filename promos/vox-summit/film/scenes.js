/* vox-summit, desk edition (docs/runbooks/vox-desk-spec.md). Facts: Everest 8,848.86 m (2020 survey, 27.988 N); Chimborazo 6,263 m
   (1.469 S), NOAA: Chimborazo's summit is the point farthest from Earth's centre. Distances computed here on the WGS84 ellipsoid
   (a 6378.137 km, b 6356.752 km): geocentric radius at the latitude + elevation -> Everest 6,382.3 km, Chimborazo 6,384.4 km.
   Ellipse drawings exaggerate the flattening (labelled). */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const A = 6378.137, B = 6356.752;
const rGeo = lat => { const p = lat * Math.PI / 180, c = Math.cos(p), s = Math.sin(p); return Math.sqrt(((A * A * c) ** 2 + (B * B * s) ** 2) / ((A * c) ** 2 + (B * s) ** 2)); };
const EV = rGeo(27.9881) + 8.849, CH = rGeo(-1.4692) + 6.263;
const fmt1 = v => v.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
let G;

/* exaggerated oblate Earth: ellipse rx, ry = rx * (1 - k) */
function peakPath(cx, cy, rx, ry, latDeg, len, w = 16) {   /* a small mountain standing on the ellipse at a latitude, pointing outward */
  const p = -latDeg * Math.PI / 180, x = cx + rx * Math.cos(p), y = cy + ry * Math.sin(p);
  const nx = Math.cos(p) / rx, ny = Math.sin(p) / ry, nn = Math.hypot(nx, ny), ux = nx / nn, uy = ny / nn;
  return { x, y, tx: x + ux * len, ty: y + uy * len, d: `M${(x - uy * w).toFixed(1)} ${(y + ux * w).toFixed(1)}L${(x + ux * len).toFixed(1)} ${(y + uy * len).toFixed(1)}L${(x + uy * w).toFixed(1)} ${(y - ux * w).toFixed(1)}Z` };
}

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['地球でいちばん宇宙に近い山頂は\nどこでしょう。\nエベレストではありません。', 'エベレストは、海面からの高さなら世界一。\n8,848メートルです。',
    'でも、地球の中心から測ると、\nもっと遠い山頂があります。', '南米エクアドルの火山、チンボラソ。\n高さは、6,263メートルしかありません。',
    '秘密は、地球の形です。\n地球は回っているので、\n赤道のあたりが少しふくらんでいます。', '赤道までの半径は、北極までより\nおよそ21キロも長いのです。',
    'チンボラソは、赤道のすぐ近く。\nふくらみのてっぺんに立っています。', 'その山頂は、地球の中心から6,384キロ。\nエベレストより、およそ2キロ遠いのです。',
    'どの物差しで測るかで、\n世界一は入れ替わるのです。'],
  foot: '出典：NOAA「Earth\'s highest point from the center」、標高 エベレスト 8,848.86 m（2020）／チンボラソ 6,263 m<br>距離は WGS84 楕円体で計算　地図データ：Natural Earth（PD）　写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  async prepare() { G = await VOXGEO.load(); },
  scenes: [
    /* 1 — hook */
    { line: 0, area: [0, 0], head: ['宇宙にいちばん近い山頂は、', '<u>エベレスト</u>ではない'], build(s) {
      s.piece(H.print(PR('earth-limb.jpg'), 940, 600, { caption: '宇宙から見た地球の縁　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 432, -4, .45, 170);
      s.piece(H.sticky([['Q.', 40], ['宇宙にいちばん', 30, 700], ['近い山頂は？', 36]], 330, 250), { x: 90, y: 1110, rot: -5, at: s.line(0, 1.4), mode: 'pop', w: 330 });
      s.piece(H.stamp('エベレスト ではない', H.RED, 46), { x: 470, y: 1180, rot: -7, at: s.line(0, 3.2), mode: 'pop', w: 520 });
    } },
    /* 2 — Everest: the tallest from sea level */
    { line: 1, area: [1, 0], head: ['海面からなら、', '<u>世界一</u>高い'], build(s) {
      s.piece(H.print(PR('everest.jpg'), 940, 560, { caption: 'ヒマラヤの最高峰（イメージ）　AI生成イメージ' }), { x: 70, y: 450, rot: 1.5, at: s.line(1, .05), w: 940 });
      s.tape(80, 435, -16, s.line(1, .4));
      s.piece(H.numeral({ id: 'evn', label: 'エベレストの標高', value: '8,848', unit: 'm', note: '2020 SURVEY: 8,848.86 m', w: 460, h: 300 }), { x: 540, y: 1080, rot: 3, at: s.line(1, 1.6), w: 460 });
      s.count($('evn'), { from: 0, to: 8848, at: s.line(1, 2.0), dur: 1.6 });
      s.piece(H.hand('海面から測ると', 42), { x: 90, y: 1150, at: s.line(1, 1.0), mode: 'write', dur: .6, shadow: false });
    } },
    /* 3 — two rulers: from sea level, from the centre */
    { line: 2, area: [2, 0], head: ['でも、中心から', '<u>測ったら</u>？'], build(s) {
      const W = 940, Hh = 860, cx = W / 2, cy = 2100, R = 1640;
      const arc = r => { const y = (cy - Math.sqrt(r * r - 520 * 520)).toFixed(1); return `M${cx - 520} ${y}A${r} ${r} 0 0 1 ${cx + 520} ${y}`; };
      const top = cy - R, mtn = `M${cx - 150} ${top + 6}L${cx - 30} ${top - 210}L${cx} ${top - 190}L${cx + 40} ${top - 240}L${cx + 170} ${top + 6}Z`;
      const inner = `${H.mono(40, 58, 'TWO WAYS TO MEASURE', { size: 17, ls: 3 })}
        <defs><clipPath id="tw"><rect x="14" y="14" width="${W - 28}" height="${Hh - 28}"/></clipPath></defs><g clip-path="url(#tw)">
        <path d="${arc(R)}" fill="none" stroke="${H.TEAL}" stroke-width="3"/><path d="${arc(R)}L${cx + 600} ${Hh}L${cx - 600} ${Hh}Z" fill="${H.TEAL}" opacity=".12"/>
        <path d="${mtn}" fill="#D8CBB0" stroke="${H.INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path id="ms1" d="M${cx + 230} ${top}V${top - 236}" stroke="${H.INK}" stroke-width="4" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <path id="ms2" d="M${cx + 40} ${Hh}L${cx + 40} ${top - 240}" stroke="${H.RED}" stroke-width="5" stroke-dasharray="1" pathLength="1" stroke-dashoffset="1"/></g>
        <g id="ml1" opacity="0">${H.mono(cx + 250, top - 150, 'FROM SEA LEVEL', { size: 17, ls: 3 })}${H.sans(cx + 250, top - 110, '海面からの高さ', { size: 30 })}</g>
        <g id="ml2" opacity="0">${H.mono(cx + 60, Hh - 160, 'FROM THE CENTRE', { size: 17, ls: 3, color: H.RED })}${H.sans(cx + 60, Hh - 120, '地球の中心からの距離', { size: 30, color: H.RED })}${H.mono(cx + 60, Hh - 80, '↓ 6,000 km 以上下まで', { size: 17, ls: 1, color: H.RED })}</g>
        ${H.mono(60, top + 60, 'SEA LEVEL', { size: 17, ls: 3, color: H.TEAL })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 70, y: 450, rot: -1, at: s.line(2, .05), w: W });
      s.draw($('ms1'), s.line(2, .6), .5); s.show($('ml1'), s.line(2, .9));
      s.draw($('ms2'), s.line(2, 1.6), .8, { sfx: 'whoosh' }); s.show($('ml2'), s.line(2, 2.2), { sfx: 'pin' });
    } },
    /* 4 — Chimborazo, on the map */
    { line: 3, area: [3, 0], head: ['エクアドルの火山、', '<u>チンボラソ</u>'], build(s) {
      s.piece(H.print(PR('chimborazo.jpg'), 500, 680, { caption: 'AI生成イメージ' }), { x: 40, y: 450, rot: -2.5, at: s.line(3, .05), w: 500 });
      const W = 480, Hh = 680;
      const sa = { type: 'FeatureCollection', features: G.countries.filter(f => { const [lo, la] = d3.geoCentroid(f); return lo > -90 && lo < -30 && la < 14 && la > -60; }) };
      const P = d3.geoMercator().fitExtent([[40, 40], [W - 40, Hh - 40]], sa), path = d3.geoPath(P), ch = P([-78.8175, -1.4692]);
      const inner = `<path d="${path(G.byId(218))}" fill="${H.RED}" opacity=".85"/><path id="eq" d="${path({ type: 'LineString', coordinates: [[-100, 0], [-20, 0]] })}" fill="none" stroke="${H.RED}" stroke-width="2.5" stroke-dasharray="10 6"/>
        ${H.mono(W - 60, P([0, 0])[1] - 10, 'EQUATOR', { anchor: 'end', size: 16, ls: 3, color: H.RED })}${H.pin(ch[0], ch[1], { id: 'chp', title: 'CHIMBORAZO', sub: 'チンボラソ', side: 'right', len: 50 })}`;
      s.piece(H.sheet(H.map(W, Hh, P, G, { inner, id: 'sa' }), W, Hh), { x: 560, y: 470, rot: 2, at: s.line(3, .7), w: W });
      s.show($('chp'), s.line(3, 1.4), { sfx: 'pin' });
      s.piece(H.numeral({ label: 'チンボラソの標高', value: '6,263', unit: 'm', note: 'ELEVATION ABOVE SEA LEVEL', w: 440, h: 280 }), { x: 90, y: 1170, rot: -2, at: s.line(3, 2.6), w: 440 });
      s.piece(H.hand('エベレストより2,500mも低い', 36), { x: 560, y: 1210, at: s.line(3, 3.4), mode: 'write', dur: .7, shadow: false });
    } },
    /* 5 — the Earth bulges at the equator: 21 km */
    { line: 4, area: [3, 1], head: ['地球は、', '赤道が<u>ふくらむ</u>'], build(s) {
      const W = 940, Hh = 660, cx = 330, cy = 340, rx = 250;
      const inner = `${H.mono(40, 58, 'OBLATE EARTH · FLATTENING EXAGGERATED', { size: 17, ls: 3 })}
        <ellipse id="oe" cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx}" fill="${H.TEAL}" fill-opacity=".14" stroke="${H.TEAL}" stroke-width="3"/>
        <path d="M${cx} ${cy - rx - 50}V${cy + rx + 50}" stroke="${H.INK}" stroke-width="1.5" stroke-dasharray="6 6"/>
        <path id="spin" d="M${cx - 60} ${cy - rx - 30}A60 18 0 1 0 ${cx + 60} ${cy - rx - 30}" fill="none" stroke="${H.INK}" stroke-width="2.5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <path d="M${cx - rx - 40} ${cy}H${cx + rx + 40}" stroke="${H.RED}" stroke-width="1.5" stroke-dasharray="6 6"/>${H.mono(cx - rx - 30, cy - 12, 'EQUATOR', { size: 15, ls: 3, color: H.RED })}
        <path id="ra" d="M${cx} ${cy}H${cx + rx}" stroke="${H.RED}" stroke-width="5"/><path id="rb" d="M${cx} ${cy}V${cy - rx}" stroke="${H.INK}" stroke-width="5"/>
        <g id="rl" opacity="0">${H.mono(640, 270, 'EQUATORIAL RADIUS', { size: 16, ls: 2, color: H.RED })}${H.serif(640, 318, '6,378 km', { size: 44, color: H.RED })}
        ${H.mono(640, 400, 'POLAR RADIUS', { size: 16, ls: 2 })}${H.serif(640, 448, '6,357 km', { size: 44 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 70, y: 450, rot: -1, at: s.line(4, .05), w: W });
      s.draw($('spin'), s.line(4, 1.2), .7, { sfx: 'whoosh' });
      const t0 = s.snap(s.line(4, 2.2)), dur = 1.6;
      s.sfx('swell', t0, { raw: true, dur });
      s.anim(t => { const ry = rx * (1 - .2 * EI(C((t - t0) / dur))); $('oe').setAttribute('ry', ry.toFixed(1)); $('rb').setAttribute('d', `M${cx} ${cy}V${(cy - ry).toFixed(1)}`); });
      s.show($('rl'), s.line(5, .3), { sfx: 'tick' });
      s.piece(H.numeral({ label: '赤道半径 − 極半径', value: '21', unit: 'km', note: '6,378.1 − 6,356.8 = 21.4 km', w: 420, h: 300 }), { x: 560, y: 1110, rot: 3, at: s.line(5, 1.2), w: 420 });
      s.piece(H.hand('回っているから、ふくらむ', 38), { x: 80, y: 1180, at: s.line(5, 2.2), mode: 'write', dur: .7, shadow: false });
    } },
    /* 6 — on the bulge: distances from the centre, computed */
    { line: 6, area: [2, 1], head: ['中心からは、', 'チンボラソが<u>遠い</u>'], build(s) {
      const W = 940, Hh = 600, cx = 300, cy = 330, rx = 230, ry = 184;
      const ch = peakPath(cx, cy, rx, ry, -1.47, 46), ev = peakPath(cx, cy, rx, ry, 27.99, 58);
      const inner = `${H.mono(40, 58, 'DISTANCE FROM THE CENTRE · EXAGGERATED', { size: 17, ls: 3 })}
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${H.TEAL}" fill-opacity=".14" stroke="${H.TEAL}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="6" fill="${H.INK}"/>
        <path d="M${cx - rx - 30} ${cy}H${cx + rx + 60}" stroke="${H.RED}" stroke-width="1.2" stroke-dasharray="5 5"/>
        <path d="${ev.d}" fill="${H.INK}"/><path d="${ch.d}" fill="${H.RED}"/>
        <path id="lev" d="M${cx} ${cy}L${ev.tx.toFixed(1)} ${ev.ty.toFixed(1)}" stroke="${H.INK}" stroke-width="3" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <path id="lch" d="M${cx} ${cy}L${ch.tx.toFixed(1)} ${ch.ty.toFixed(1)}" stroke="${H.RED}" stroke-width="4" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        ${H.leader(ev.tx + 4, ev.ty - 4, ev.tx + 80, ev.ty - 50, 'EVEREST', 'エベレスト', { id: 'lbe' })}${H.leader(ch.tx + 4, ch.ty, ch.tx + 70, ch.ty + 70, 'CHIMBORAZO', 'チンボラソ', { id: 'lbc', color: H.RED })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 70, y: 450, rot: 1, at: s.line(6, .05), w: W });
      s.show($('lbc'), s.line(6, .8), { sfx: 'pin' }); s.show($('lbe'), s.line(6, 1.3));
      s.draw($('lev'), s.line(7, .3), .6); s.draw($('lch'), s.line(7, 1.0), .6);
      s.piece(H.table({ id: 'dt', head: ['FROM THE CENTRE', '中心からの距離'], rows: [['EVEREST', fmt1(EV) + ' km'], ['CHIMBORAZO', fmt1(CH) + ' km']], w: 520, h: 330, valueSize: 40, emph: [1], foot: 'WGS84: r(lat) + elevation' }), { x: 50, y: 1070, rot: -1.5, at: s.line(7, 1.8), w: 520 });
      s.show($('dt-r0'), s.line(7, 2.2), { sfx: 'tick' }); s.show($('dt-r1'), s.line(7, 2.6), { sfx: 'tick' });
      s.piece(H.numeral({ label: 'チンボラソのほうが遠い', value: (CH - EV).toFixed(1), unit: 'km', note: `${fmt1(CH)} − ${fmt1(EV)}`, w: 400, h: 300, color: H.RED }), { x: 610, y: 1080, rot: 3, at: s.line(7, 3.4), w: 400 });
    } },
    /* 7 — takeaway, cover, pull-back */
    { line: 8, area: [1, 1], head: ['世界一は、', '<u>物差し</u>で変わる'], build(s) {
      s.piece(H.print(PR('chimborazo.jpg'), 900, 640, { caption: 'AI生成イメージ', fit: 'xMidYMin' }), { x: 90, y: 450, rot: 1.5, at: s.line(8, .05), w: 900 });
      s.tape(430, 432, 6, s.line(8, .45), 170);
      s.piece(H.hand('高さの一番と、遠さの一番', 42), { x: 120, y: 1150, at: s.line(8, 1.4), mode: 'write', dur: .8, shadow: false });
      s.piece(H.cover({ kicker: 'EVEREST 8,848 m · CHIMBORAZO 6,384.4 km', lines: ['世界一は、', '物差しで', '変わる。'], note: 'HIGHEST ≠ FARTHEST' }), { area: [0, 1], x: 110, y: 420, rot: -2, at: s.line(8, .4), sfx: false });
      s.piece(H.tape(170), { area: [0, 1], x: 450, y: 395, rot: 4, at: s.line(8, .5), mode: 'tape', sfx: false });
    } },
  ],
});
