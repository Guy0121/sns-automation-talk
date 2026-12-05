/* vox-greenland: why Greenland looks as big as Africa. Map geometry: Natural Earth 1:50m via d3-geo (exact, computed). */
const IMG = n => `../generated-images/${n}`;
const { H, C, EO, EI, L, $ } = VOX;
let G, P1, AFR, GL, glA, glB, glC;
const SVGNS = (w, h, inner, extra = '') => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" ${extra}>${inner}</svg>`;

function worldMap(w, h, proj, opts = {}) {
  const path = d3.geoPath(proj), id = opts.id || 'm';
  return `<defs><clipPath id="${id}c"><rect width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#${id}c)">
    <rect width="${w}" height="${h}" fill="#CFDDE2"/>
    <path d="${path(d3.geoGraticule10())}" fill="none" stroke="#AFC1C8" stroke-width=".8"/>
    <path d="${path(G.noAntarctica())}" fill="#E8DFC9" stroke="#8A7D66" stroke-width=".6"/>${opts.inner || ''}</g>
    <rect width="${w}" height="${h}" fill="none" stroke="#1A1A1A" stroke-width="2"/>`;
}

VOX.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  hook: true,
  subs: ['地図で見ると、グリーンランドはアフリカとほぼ同じ大きさです。', 'でも実際の面積は、アフリカのほうがおよそ14倍も大きい。',
    '犯人は、1569年に作られたメルカトル図法。', '船乗りのための地図でした。コンパスの角度を変えずに進む航路が、まっすぐの線になる。',
    'その代わりに、北や南へ行くほど陸地を大きく引き伸ばします。', '北緯60度では面積がおよそ4倍。北緯80度では30倍を超えます。',
    'だから北の果てのグリーンランドは、実物よりずっと大きく描かれるのです。', '丸い地球を平らな紙にすると、どこかが必ずゆがみます。',
    '地図は、何かを正しく見せるために、何かをゆがめているのです。'],
  foot: '面積：アフリカ約3037万km²、グリーンランド約216万km²<br>地図：Natural Earth（PD）　写真・絵：AI生成イメージ（Gemini）',
  async prepare() {
    G = await VOXGEO.load();
    P1 = d3.geoMercator().center([10, 0]).scale(159).translate([500, 480]).clipExtent([[0, 0], [1000, 700]]);
    AFR = G.africa();
    GL = G.byId(304);
    const c = d3.geoCentroid(GL), target = P1([20, 4]);
    const P2 = d3.geoMercator().rotate([-c[0], -c[1]]).scale(159).translate(target);
    glA = VOXGEO.pts(GL.geometry, P1); glB = VOXGEO.pts(GL.geometry, P2); glC = P1(c);
  },
  scenes: [
    { line: 0, head: ['地図の上では', '<span class="hl">同じ大きさ</span>？'], build(s) {
      const path = d3.geoPath(P1), afC = P1(d3.geoCentroid(AFR));
      const inner = `<path id="af" d="${path(AFR)}" fill="rgba(30,91,198,.35)" stroke="#1E5BC6" stroke-width="3" opacity="0"/>
        <path id="gl" d="${VOXGEO.path(glA)}" fill="rgba(232,65,44,.45)" stroke="#B3261E" stroke-width="3" opacity="0"/>
        <path id="glm" d="${VOXGEO.path(glA)}" fill="#E8412C" stroke="#7A160C" stroke-width="2" opacity="0"/>
        <path id="rg" d="${H.ell(glC[0], glC[1] + 8, 120, 92)}" fill="none" stroke="#E8412C" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <path id="ra" d="${H.ell(afC[0], afC[1], 150, 175)}" fill="none" stroke="#1E5BC6" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <g id="lg" opacity="0"><rect x="${glC[0] + 110}" y="${glC[1] - 70}" width="250" height="56" fill="#FBFAF6" stroke="#1A1A1A" stroke-width="2"/><text x="${glC[0] + 126}" y="${glC[1] - 30}" font-size="32" font-weight="900">グリーンランド</text></g>
        <g id="la" opacity="0"><rect x="${afC[0] + 150}" y="${afC[1] - 20}" width="150" height="56" fill="#FBFAF6" stroke="#1A1A1A" stroke-width="2"/><text x="${afC[0] + 166}" y="${afC[1] + 20}" font-size="32" font-weight="900">アフリカ</text></g>
        <g id="ng" opacity="0"><rect x="${afC[0] - 330}" y="${afC[1] - 24}" width="300" height="48" fill="#E8412C"/><text x="${afC[0] - 316}" y="${afC[1] + 10}" font-size="28" font-weight="900" fill="#fff">216万km²（実際の大きさ）</text></g>`;
      s.card(H.paper(SVGNS(1000, 700, worldMap(1000, 700, P1, { inner, id: 'wm' })), 1000, 700, { tear: 6 }), { x: 40, y: 470, rot: -1, at: .05, out: s.line(2) - .12, kind: 'paper', w: 1000 });
      s.show($('gl'), s.line(0, 1.0), { sfx: 'pin' }); s.draw($('rg'), s.line(0, 1.2), .6);
      s.show($('lg'), s.line(0, 1.4));
      s.show($('af'), s.line(0, 2.3), { sfx: 'pin' }); s.draw($('ra'), s.line(0, 2.5), .7); s.show($('la'), s.line(0, 2.7));
      /* line 1: lift Greenland off its latitude and lay it on the equator at true size */
      const tm = s.snap(s.line(1, .55)), dur = 2.0;
      s.sfx('slide', tm, { gain: 1.2, pan: -.3 }); s.sfx('drop', tm + dur - .05, { pan: .1 });
      s.show($('ng'), tm + dur + .1, { sfx: 'pin' });
      s.card(H.marker('アフリカは約14倍', 92, '#E8412C', -4), { x: 120, y: 1200, at: s.line(1, 2.9), from: 'pop', kind: 'stamp', out: s.line(2) - .12 });
      s.anim(t => {
        const f = EI(C((t - tm) / dur));
        const glm = $('glm');
        glm.setAttribute('opacity', t >= tm ? 1 : 0);
        glm.setAttribute('d', VOXGEO.path(VOXGEO.lerpPts(glA, glB, f)));
        $('gl').style.opacity = t >= tm ? .35 : $('gl').style.opacity;
        if (t >= tm) { $('rg').style.opacity = 1 - C((t - tm) / .3); $('lg').style.opacity = 1 - C((t - tm) / .3); }
        else $('rg').style.opacity = 1;
      });
    } },
    { line: 2, head: ['犯人は', '<span class="hl">メルカトル図法</span>'], build(s) {
      s.card(H.photo(IMG('ship.jpg'), 920, 520, { credit: 'AI生成イメージ' }), { x: 80, y: 450, rot: -2, at: s.line(2, .1), from: 'left', w: 920 });
      s.card(H.paper(`<text x="440" y="64" text-anchor="middle" font-size="24" letter-spacing="6" fill="#555" font-family="Noto Serif JP">GERARDUS MERCATOR · 1569</text><path d="M60 84H820" stroke="#333" stroke-width="1.5"/>
        <text x="440" y="150" text-anchor="middle" font-size="40" font-style="italic" font-weight="700" font-family="Noto Serif JP">Nova et Aucta Orbis Terrae Descriptio</text>
        <rect id="hlu" x="148" y="174" width="0" height="44" fill="#FFD84A" opacity=".9"/>
        <text x="440" y="206" text-anchor="middle" font-size="40" font-style="italic" font-weight="700" font-family="Noto Serif JP">ad Usum Navigantium …</text>
        <text x="440" y="262" text-anchor="middle" font-size="28" font-weight="700" fill="#B3261E">＝「航海者が使うための」世界地図</text>`, 880, 300), { x: 100, y: 1000, rot: 1.5, at: s.line(2, 1.0), from: 'right', kind: 'paper', w: 880 });
      s.card(H.sticky([['1569年', 58], ['航海用の', 34, 700], ['世界地図', 48]]), { x: 690, y: 820, rot: 6, at: s.line(2, 2.2), from: 'top', kind: 'sticky', w: 330 });
      const t = s.snap(s.line(2, 1.6)); s.sfx('marker', t, { dur: .5 });
      s.anim(tt => { const e = $('hlu'); if (e) e.setAttribute('width', (584 * EO(C((tt - t) / .5))).toFixed(1)); });
    } },
    { line: 3, head: ['船乗りのための地図', '角度一定が<span class="hl">直線</span>に'], build(s) {
      s.card(H.photo(IMG('compass-chart.jpg'), 520, 690, { credit: 'AI生成イメージ' }), { x: 50, y: 450, rot: -3, at: s.line(3, .05), from: 'left', w: 520 });
      const W = 560, Hh = 600, P3 = d3.geoMercator().center([-40, 40]).scale(370).translate([W / 2, Hh / 2]).clipExtent([[0, 0], [W, Hh]]);
      const a = P3([-9.14, 38.72]), b = P3([-74.0, 40.71]);
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      const arc = (p, r) => `M${p[0] + r} ${p[1]}A${r} ${r} 0 0 ${ang < 0 ? 0 : 1} ${p[0] + r * Math.cos(ang * Math.PI / 180)} ${p[1] + r * Math.sin(ang * Math.PI / 180)}`;
      const inner = `<path id="rh" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#E8412C" stroke-width="7" stroke-linecap="round" fill="none" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <circle cx="${a[0]}" cy="${a[1]}" r="10" fill="#1A1A1A"/><circle cx="${b[0]}" cy="${b[1]}" r="10" fill="#1A1A1A"/>
        <text x="${Math.min(a[0] + 20, W - 12)}" y="${a[1] - 26}" text-anchor="end" font-size="28" font-weight="900" style="paint-order:stroke;stroke:#CFDDE2;stroke-width:6px">リスボン</text><text x="${Math.max(b[0] - 20, 12)}" y="${b[1] - 26}" font-size="28" font-weight="900" style="paint-order:stroke;stroke:#CFDDE2;stroke-width:6px">ニューヨーク</text>
        <g id="ag" opacity="0"><path d="M${a[0]} ${a[1]}H${a[0] - 120}" stroke="#1A1A1A" stroke-width="2" stroke-dasharray="6 6"/><path d="M${b[0]} ${b[1]}H${b[0] + 120}" stroke="#1A1A1A" stroke-width="2" stroke-dasharray="6 6"/>
        <text x="${(a[0] + b[0]) / 2}" y="${(a[1] + b[1]) / 2 + 70}" text-anchor="middle" font-size="34" font-weight="900" fill="#B3261E" style="paint-order:stroke;stroke:#CFDDE2;stroke-width:6px">ずっと同じ方角</text></g>`;
      s.card(H.paper(SVGNS(W, Hh, worldMap(W, Hh, P3, { inner, id: 'at' })), W, Hh, { tear: 6 }), { x: 470, y: 690, rot: 2, at: s.line(3, .9), from: 'right', kind: 'paper', w: W });
      s.draw($('rh'), s.line(3, 3.0), 1.2, { sfx: 'pen', pan: .3 });
      s.show($('ag'), s.line(3, 4.3), { sfx: 'pin' });
    } },
    { line: 4, head: ['北へ行くほど', '<span class="hl">引き伸ばされる</span>'], build(s) {
      const path = d3.geoPath(P1), lats = [0, 30, 60, 80];
      const circ = lats.map((la, i) => `<path id="t${i}" d="${path(d3.geoCircle().center([-25, la]).radius(4.5)())}" fill="rgba(232,65,44,.35)" stroke="#B3261E" stroke-width="3" opacity="0"/>`).join('');
      const c60 = P1([-25, 60]), c80 = P1([-25, 80]), c0 = P1([-25, 0]);
      const inner = circ + `<text id="x0" x="${c0[0] + 34}" y="${c0[1] + 10}" font-size="30" font-weight="900" opacity="0">赤道：1倍</text>
        <g id="x60" opacity="0"><rect x="${c60[0] + 46}" y="${c60[1] - 28}" width="252" height="54" fill="#FBFAF6" stroke="#1A1A1A" stroke-width="2"/><text x="${c60[0] + 60}" y="${c60[1] + 10}" font-size="30" font-weight="900">北緯60度：約4倍</text></g>
        <g id="x80" opacity="0"><rect x="${c80[0] + 86}" y="${c80[1] - 28}" width="290" height="54" fill="#E8412C"/><text x="${c80[0] + 100}" y="${c80[1] + 10}" font-size="30" font-weight="900" fill="#fff">北緯80度：30倍超</text></g>`;
      s.card(H.paper(SVGNS(1000, 700, worldMap(1000, 700, P1, { inner, id: 'ts' })), 1000, 700, { tear: 6 }), { x: 40, y: 470, rot: 1, at: s.line(4, .05), from: 'bottom', kind: 'paper', w: 1000, out: s.line(6) - .12 });
      lats.forEach((la, i) => s.show($('t' + i), s.line(4, 1.2 + i * .45), { sfx: 'tick', pop: true }));
      s.show($('x0'), s.line(4, 1.3));
      s.show($('x60'), s.line(5, .2), { sfx: 'pin' });
      s.show($('x80'), s.line(5, 2.2), { sfx: 'stamp' });
      s.card(H.paper(`<text x="30" y="52" font-size="30" font-weight="700">同じ大きさの円を、地球の上に置いた</text>`, 560, 80, { tear: 4 }), { x: 60, y: 1180, rot: -1, at: s.line(4, 2.4), from: 'pop', kind: 'tag', out: s.line(6) - .12 });
    } },
    { line: 6, head: ['だからグリーンランドは', '<span class="hl">実物より巨大</span>に'], build(s) {
      s.card(H.photo(IMG('ice.jpg'), 480, 640, { credit: 'AI生成イメージ' }), { x: 50, y: 470, rot: -3, at: s.line(6, .05), from: 'left', w: 480 });
      s.card(H.photo(IMG('savanna.jpg'), 480, 640, { credit: 'AI生成イメージ' }), { x: 550, y: 520, rot: 3, at: s.line(6, .6), from: 'right', w: 480 });
      s.card(H.tag('グリーンランド 216万km²', '#E8412C', '#fff', 34), { x: 70, y: 1110, rot: -2, at: s.line(6, 1.4), from: 'pop', kind: 'tag' });
      s.card(H.tag('アフリカ 3037万km²', '#1E5BC6', '#fff', 34), { x: 600, y: 1160, rot: 2, at: s.line(6, 2.0), from: 'pop', kind: 'tag' });
    } },
    { line: 7, head: ['丸い地球を平らにすると', '<span class="hl">必ずゆがむ</span>'], build(s) {
      s.card(H.cutout(IMG('orange-peel.cutout.png'), 820, 820), { x: 130, y: 440, rot: -4, at: s.line(7, .05), from: 'bottom', kind: 'cutout', w: 820 });
      s.card(H.tag('球面は、破らずに平らにできない', '#1A1A1A', '#fff', 38), { x: 120, y: 1260, rot: -1.5, at: s.line(7, 1.6), from: 'pop', kind: 'tag' });
    } },
    { line: 8, head: ['地図は、何かのために', '何かを<span class="hl">ゆがめている</span>'], build(s) {
      const W = 900, h1 = 500, h2 = 440;
      const PM = d3.geoMercator().center([10, 18]).scale(140).translate([W / 2, h1 / 2]).clipExtent([[0, 0], [W, h1]]);
      const PE = d3.geoEqualEarth().fitExtent([[10, 10], [W - 10, h2 - 10]], { type: 'Sphere' });
      const hi = (P) => { const p = d3.geoPath(P); return `<path d="${p(AFR)}" fill="rgba(30,91,198,.45)" stroke="#1E5BC6" stroke-width="2"/><path d="${p(GL)}" fill="rgba(232,65,44,.6)" stroke="#B3261E" stroke-width="2"/>`; };
      s.card(H.paper(SVGNS(W, h1, worldMap(W, h1, PM, { inner: hi(PM), id: 'fm' })), W, h1, { tear: 6 }), { x: 90, y: 440, rot: -1.5, at: s.line(8, .05), from: 'left', kind: 'paper', w: W });
      s.card(H.paper(SVGNS(W, h2, worldMap(W, h2, PE, { inner: hi(PE), id: 'fe' })), W, h2, { tear: 6 }), { x: 90, y: 965, rot: 1.2, at: s.line(8, .8), from: 'right', kind: 'paper', w: W });
      s.card(H.tag('メルカトル：角度が正しい', '#1A1A1A', '#fff', 32), { x: 110, y: 890, rot: -2, at: s.line(8, 1.6), from: 'pop', kind: 'tag' });
      s.card(H.tag('正積図法：面積が正しい', '#1E5BC6', '#fff', 32), { x: 560, y: 1360, rot: 2, at: s.line(8, 2.3), from: 'pop', kind: 'tag' });
    } },
  ],
});
