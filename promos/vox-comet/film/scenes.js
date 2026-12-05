/* vox-comet: why airliner windows are round (de Havilland Comet 1 accidents, 1954). Facts: FAA Lessons Learned (Comet 1),
   BOAC 781 off Elba 1954-01-10, SAA 201 near Naples 1954-04-08, RAE Farnborough tank test (G-ALYU: 1,230 flights + 1,830 tank cycles). */
const IMG = n => `../generated-images/${n}`;
const { H, C, EO, EI, L, $ } = VOX;
const SVG = (w, h, inner) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`;
let G;

function medMap(W, Hh) {
  const P = d3.geoMercator().center([12.6, 41.3]).scale(3300).translate([W / 2, Hh / 2]).clipExtent([[0, 0], [W, Hh]]);
  const path = d3.geoPath(P);
  return { P, svg: `<defs><clipPath id="mc"><rect width="${W}" height="${Hh}"/></clipPath></defs><g clip-path="url(#mc)"><rect width="${W}" height="${Hh}" fill="#CFDDE2"/>
    <path d="${path(G.noAntarctica())}" fill="#E8DFC9" stroke="#8A7D66" stroke-width="1"/></g><rect width="${W}" height="${Hh}" fill="none" stroke="#1A1A1A" stroke-width="2"/>` };
}
function pin(x, y, id, label, sub, dx = 24) {
  const w = Math.max(label.length, sub.length * .8) * 30 + 34;
  if (dx < 0) dx = -(w + 24);
  return `<g id="${id}" opacity="0"><path d="M${x} ${y}L${x - 14} ${y - 28}A16 16 0 1 1 ${x + 14} ${y - 28}Z" fill="#E8412C" stroke="#FBFAF6" stroke-width="3"/><circle cx="${x}" cy="${y - 36}" r="6" fill="#FBFAF6"/>
    <rect x="${x + dx}" y="${y - 76}" width="${w}" height="92" fill="#FBFAF6" stroke="#1A1A1A" stroke-width="2"/>
    <text x="${x + dx + 16}" y="${y - 38}" font-size="30" font-weight="900">${label}</text><text x="${x + dx + 16}" y="${y - 2}" font-size="24" font-weight="700" fill="#555">${sub}</text></g>`;
}
function flowPlate(x0, kind) {
  const W = 400, Hh = 400, cx = x0 + W / 2, cy = 40 + Hh / 2, h = 70;
  let lines = '';
  for (let k = -6; k <= 6; k++) {
    if (k === 0) continue;
    const y0 = cy + k * 26, ak = Math.abs(k);
    let d = '';
    for (let x = x0; x <= x0 + W; x += 6) {
      const u = (x - cx) / (kind === 'sq' ? 70 : 95);
      const bump = kind === 'sq' ? Math.max(0, h + 14 - (ak - 1) * 26) * Math.exp(-(u ** 8)) : Math.max(0, h + 10 - (ak - 1) * 22) * Math.exp(-(u * u));
      d += (x === x0 ? 'M' : 'L') + x + ' ' + (y0 + Math.sign(k) * bump * .9).toFixed(1);
    }
    lines += `<path d="${d}" fill="none" stroke="#1E5BC6" stroke-width="${ak < 3 ? 3.5 : 2}" opacity="${ak < 3 ? .95 : .55}"/>`;
  }
  const hole = kind === 'sq' ? `<rect x="${cx - h}" y="${cy - h}" width="${2 * h}" height="${2 * h}" rx="8" fill="#F7F5EE" stroke="#1A1A1A" stroke-width="4"/>`
    : `<ellipse cx="${cx}" cy="${cy}" rx="${h}" ry="${h * 1.15}" fill="#F7F5EE" stroke="#1A1A1A" stroke-width="4"/>`;
  const glow = kind === 'sq' ? [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle class="gl-${kind}" cx="${cx + a * h}" cy="${cy + b * h}" r="34" fill="url(#hot)"/>`).join('')
    : [[0, -1], [0, 1]].map(([a, b]) => `<ellipse class="gl-${kind}" cx="${cx}" cy="${cy + b * h * 1.15}" rx="70" ry="22" fill="url(#warm)"/>`).join('');
  return `<rect x="${x0}" y="40" width="${W}" height="${Hh}" fill="#DCE1E6" stroke="#8892A0" stroke-width="2"/>${lines}${glow}${hole}`;
}

VOX.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  hook: true,
  subs: ['飛行機の窓は、なぜ丸いのか。', 'その理由は、70年あまり前の2つの墜落事故にあります。',
    '1954年。世界初のジェット旅客機コメットが、3か月のうちに2機、空の上でばらばらになりました。', '原因を探るため、イギリスの研究所は機体を丸ごと水槽に沈めました。',
    '水の圧力で、離陸と着陸を何千回もくり返す。飛行をまねしたのです。', 'すると、四角い窓の角から、ひびが走りました。',
    '角があると、そこに力が集まる。くり返されるうちに金属が疲れて、裂けるのです。', 'それ以来、旅客機の窓は、角のない丸い形になりました。', 'あの丸い窓は、事故から学んだ形なのです。'],
  foot: '出典：FAA Lessons Learned（Comet 1）、英国の事故調査（1955）<br>地図：Natural Earth　写真：AI生成イメージ（Gemini）',
  async prepare() { G = await VOXGEO.load(); },
  scenes: [
    { line: 0, head: ['飛行機の窓は', 'なぜ<span class="hl">丸い</span>のか'], build(s) {
      s.card(H.photo(IMG('oval-window.jpg'), 940, 900, { credit: 'AI生成イメージ', extra: `<path id="rw" d="${H.ell(470, 450, 300, 380)}" fill="none" stroke="#E8412C" stroke-width="9" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>` }), { x: 70, y: 450, rot: -1.5, at: .05, from: 'bottom' });
      s.draw($('rw'), s.line(0, 1.1), .7);
    } },
    { line: 1, head: ['理由は', '<span class="hl">2つの墜落事故</span>'], build(s) {
      s.card(H.photo(IMG('airliner.jpg'), 980, 560, { credit: 'AI生成イメージ', halftone: .35 }), { x: 50, y: 470, rot: -2, at: s.line(1, .05), from: 'left', w: 980 });
      s.card(H.sticky([['1954年', 60], ['世界初の', 32, 700], ['ジェット旅客機', 40]], 360, 250), { x: 640, y: 950, rot: 5, at: s.line(1, 1.4), from: 'top', kind: 'sticky' });
    } },
    { line: 2, head: ['1954年', '<span class="hl">3か月で2機</span>'], build(s) {
      const W = 940, Hh = 760, m = medMap(W, Hh), a = m.P([10.45, 42.62]), b = m.P([14.25, 40.35]);
      const inner = m.svg + pin(a[0], a[1], 'pinA', '1月10日 エルバ島沖', 'BOAC 781便') + pin(b[0], b[1], 'pinB', '4月8日 ナポリ沖', 'SAA 201便');
      s.card(H.paper(SVG(W, Hh, inner), W, Hh, { tear: 6 }), { x: 70, y: 450, rot: 1, at: s.line(2, .05), from: 'bottom', kind: 'paper', w: W });
      s.show($('pinA'), s.line(2, 2.4), { sfx: 'pin', pan: -.3 });
      s.show($('pinB'), s.line(2, 4.0), { sfx: 'pin', pan: .3 });
      s.card(H.marker('空中分解', 84, '#E8412C', -4), { x: 120, y: 1240, at: s.line(2, 5.4), from: 'pop', kind: 'stamp' });
    } },
    { line: 3, head: ['原因を探るため', '機体を<span class="hl">水槽</span>に沈めた'], build(s) {
      const W = 940, Hh = 820;
      let wins = ''; for (let i = 0; i < 9; i++) wins += `<rect x="${250 + i * 52}" y="356" width="30" height="30" rx="4" fill="#3A4656"/>`;
      const inner = `<rect width="${W}" height="${Hh}" fill="#F7F5EE"/>
        <text x="40" y="70" font-size="30" font-weight="900">英国 王立航空研究所（ファーンバラ）の試験</text>
        <rect x="60" y="140" width="820" height="430" fill="#A9CBE3" stroke="#1A1A1A" stroke-width="4"/><path d="M60 170 Q 160 155 260 170 T 460 170 T 660 170 T 880 170" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/>
        <path d="M170 320 H700 Q790 320 815 370 Q790 420 700 420 H170 Q120 420 120 370 Q120 320 170 320Z" fill="#D9DDE2" stroke="#1A1A1A" stroke-width="4"/>${wins}
        <g transform="translate(470 680)"><circle r="92" fill="#FBFAF6" stroke="#1A1A1A" stroke-width="5"/>${Array.from({ length: 9 }, (_, i) => { const a = (-210 + i * 30) * Math.PI / 180; return `<path d="M${(70 * Math.cos(a)).toFixed(1)} ${(70 * Math.sin(a)).toFixed(1)}L${(84 * Math.cos(a)).toFixed(1)} ${(84 * Math.sin(a)).toFixed(1)}" stroke="#1A1A1A" stroke-width="4"/>`; }).join('')}
        <path id="ndl" d="M0 0L0 -70" stroke="#E8412C" stroke-width="6" stroke-linecap="round"/><circle r="10" fill="#1A1A1A"/><text y="54" text-anchor="middle" font-size="24" font-weight="700">機内の圧力</text></g>
        <text x="40" y="640" font-size="30" font-weight="700">加圧のくり返し</text><text id="cnt" x="40" y="720" font-size="76" font-weight="900" fill="#E8412C">0回</text>
        <text x="610" y="640" font-size="24" font-weight="700" fill="#555">G-ALYU：就航1,230回</text><text x="610" y="676" font-size="24" font-weight="700" fill="#555">＋水槽1,830回で破壊</text>`;
      s.card(H.paper(SVG(W, Hh, inner), W, Hh, { tear: 6 }), { x: 70, y: 450, rot: -1, at: s.line(3, .05), from: 'right', kind: 'paper', w: W, out: s.line(5) - .12 });
      const c0 = s.snap(s.line(4, .2)), c1 = s.line(4) + Math.max(3.2, s.lineEnd(4) - s.line(4) - .4);
      for (let k = 0; k < 14; k++) s.sfx('tick', c0 + (c1 - c0) * (1 - (1 - k / 14) ** 1.6), { raw: true, gain: .8, pan: -.2 });
      s.anim(t => {
        const p = C((t - c0) / (c1 - c0)), n = Math.round(3060 * (1 - (1 - p) ** 1.6));
        const e = $('cnt'); if (e) { const v = n.toLocaleString('en-US') + '回'; if (e.textContent !== v) e.textContent = v; }
        const nd = $('ndl'); if (nd) nd.setAttribute('transform', `rotate(${(t > c0 && t < c1 ? 60 * Math.sin((t - c0) * (6 + 18 * p)) : -30).toFixed(1)})`);
      });
    } },
    { line: 5, head: ['四角い窓の', '<span class="hl">角</span>から、ひび'], build(s) {
      s.card(H.photo(IMG('crack.jpg'), 560, 700, { credit: 'AI生成イメージ' }), { x: 470, y: 640, rot: 3, at: s.line(5, .9), from: 'right', w: 560 });
      s.card(`<div style="position:relative;width:760px;height:760px">${H.cutout(IMG('square-window.cutout.png'), 760)}<svg id="ck" width="760" height="760" viewBox="0 0 760 760" style="position:absolute;inset:0;overflow:visible">
        <path id="crk" d="M0 0" fill="none" stroke="#111" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <path id="crr" d="M0 0" fill="none" stroke="#E8412C" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg></div>`, { x: 40, y: 450, rot: -3, at: s.line(5, .05), from: 'left', kind: 'cutout', w: 760 });
      s.draw($('crr'), s.line(5, 1.5), .6, { gain: .8 });
      s.draw($('crk'), s.line(5, 2.1), .9, { sfx: 'pen', gain: 1.2 });
    } },
    { line: 6, head: ['角があると', '<span class="hl">力が集まる</span>'], build(s) {
      const W = 900, Hh = 600;
      const inner = `<defs><radialGradient id="hot"><stop offset="0" stop-color="#E8412C" stop-opacity=".95"/><stop offset="1" stop-color="#E8412C" stop-opacity="0"/></radialGradient>
        <radialGradient id="warm"><stop offset="0" stop-color="#F2A03D" stop-opacity=".55"/><stop offset="1" stop-color="#F2A03D" stop-opacity="0"/></radialGradient></defs>
        <rect width="${W}" height="${Hh}" fill="#F7F5EE"/>${flowPlate(30, 'sq')}${flowPlate(470, 'rd')}
        <text x="230" y="510" text-anchor="middle" font-size="36" font-weight="900" fill="#B3261E">角：力が集中</text><text x="670" y="510" text-anchor="middle" font-size="36" font-weight="900" fill="#1E5BC6">丸：力が分散</text>
        <text x="450" y="570" text-anchor="middle" font-size="24" font-weight="700" fill="#555">青い線＝機体の皮にかかる力の流れ（模式図）</text>`;
      s.card(H.paper(SVG(W, Hh, inner), W, Hh, { tear: 6 }), { x: 90, y: 470, rot: -1, at: s.line(6, .05), from: 'bottom', kind: 'paper', w: W });
      s.card(H.tag('くり返すと、金属が「疲れて」裂ける', '#1A1A1A', '#fff', 36), { x: 90, y: 1170, rot: -1.5, at: s.line(6, 2.6), from: 'pop', kind: 'tag' });
      const pulses = []; for (let k = 0; k < 6; k++) pulses.push(s.snap(s.line(6, .8 + k * s.beat * 2), .3));
      pulses.forEach(t => s.sfx('tick', t, { raw: true, gain: .6 }));
      s.anim(t => { const ph = Math.max(...pulses.map(p => Math.exp(-Math.max(0, t - p) / .35) * (t >= p ? 1 : 0)));
        document.querySelectorAll('.gl-sq').forEach(e => e.setAttribute('opacity', (t > pulses[0] ? .35 + .65 * ph : 0).toFixed(2)));
        document.querySelectorAll('.gl-rd').forEach(e => e.setAttribute('opacity', (t > pulses[0] ? .2 + .3 * ph : 0).toFixed(2))); });
    } },
    { line: 7, head: ['それ以来', '窓は<span class="hl">丸く</span>なった'], build(s) {
      s.card(H.cutout(IMG('square-window.cutout.png'), 460), { x: 60, y: 520, rot: -6, at: s.line(7, .05), from: 'left', kind: 'cutout', w: 460 });
      s.card(H.marker('×', 220, '#E8412C', 0), { x: 200, y: 600, at: s.line(7, .7), from: 'pop', kind: 'stamp' });
      s.card(H.photo(IMG('oval-window.jpg'), 480, 640, { credit: 'AI生成イメージ' }), { x: 550, y: 560, rot: 3, at: s.line(7, 1.3), from: 'right', w: 480 });
      s.card(H.sticky([['1958年', 54], ['コメット4は', 32, 700], ['楕円の窓に', 40]], 330, 240), { x: 380, y: 1120, rot: -4, at: s.line(7, 2.4), from: 'top', kind: 'sticky' });
    } },
    { line: 8, head: ['丸い窓は', '事故から<span class="hl">学んだ形</span>'], build(s) {
      s.card(H.photo(IMG('airliner.jpg'), 1000, 560, { credit: 'AI生成イメージ', halftone: .3 }), { x: 40, y: 470, rot: -1, at: s.line(8, .05), from: 'bottom', w: 1000, zoom: .04 });
      s.card(H.photo(IMG('oval-window.jpg'), 420, 520, { credit: 'AI生成イメージ' }), { x: 560, y: 860, rot: 4, at: s.line(8, .9), from: 'right', w: 420 });
    } },
  ],
  ready() {
    /* crack overlay: start at the upper-right corner of the window opening found in the cutout (dark pixels near the centre) */
    const img = document.querySelector('img[src$="square-window.cutout.png"]'); if (!img || !img.naturalWidth) return;
    const n = 200, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.drawImage(img, 0, 0, n, n);
    const d = g.getImageData(0, 0, n, n).data; let x0 = n, y0 = n, x1 = 0, y1 = 0;
    for (let y = 40; y < 160; y++) for (let x = 40; x < 160; x++) { const i = (y * n + x) * 4, v = (d[i] + d[i + 1] + d[i + 2]) / 3; if (d[i + 3] > 200 && v < 90) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
    const k = 760 / n, cx = (x1 > x0 ? x1 : 130) * k, cy = (y1 > y0 ? y0 : 70) * k;
    let p = `M${cx} ${cy}`, x = cx, y = cy; for (let i = 0; i < 6; i++) { x += 10 + VOX.rnd() * 8; y -= 4 + VOX.rnd() * 10; p += `L${x.toFixed(1)} ${y.toFixed(1)}`; }
    VOX.$('crk').setAttribute('d', p);
    VOX.$('crr').setAttribute('d', H.ell(cx, cy, 46, 40));
  },
});
