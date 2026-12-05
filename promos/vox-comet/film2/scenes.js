/* vox-comet, desk edition (docs/runbooks/vox-desk-spec.md). Facts: FAA Lessons Learned (Comet 1); BOAC 781 off Elba 1954-01-10;
   SAA 201 near Naples 1954-04-08; Comet 1 in service from 1952-05-02; RAE Farnborough water-tank test (G-ALYU: 1,230 service + 1,830 tank
   pressurisations); Report of the Court of Inquiry (HMSO 1955); Comet 4 (1958) with oval windows. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
let G;

function flowPlate(x0, kind) {   /* force lines in a skin panel around a square or a round opening (schematic) */
  const W = 400, Hh = 380, cx = x0 + W / 2, cy = 70 + Hh / 2, h = 66;
  let lines = '';
  for (let k = -6; k <= 6; k++) {
    if (!k) continue;
    const y0 = cy + k * 25, ak = Math.abs(k);
    let d = '';
    for (let x = x0; x <= x0 + W; x += 6) {
      const u = (x - cx) / (kind === 'sq' ? 66 : 92);
      const bump = kind === 'sq' ? Math.max(0, h + 14 - (ak - 1) * 25) * Math.exp(-(u ** 8)) : Math.max(0, h + 10 - (ak - 1) * 21) * Math.exp(-(u * u));
      d += (x === x0 ? 'M' : 'L') + x + ' ' + (y0 + Math.sign(k) * bump * .9).toFixed(1);
    }
    lines += `<path d="${d}" fill="none" stroke="${H.TEAL}" stroke-width="${ak < 3 ? 3.2 : 1.8}" opacity="${ak < 3 ? .95 : .5}"/>`;
  }
  const hole = kind === 'sq' ? `<rect x="${cx - h}" y="${cy - h}" width="${2 * h}" height="${2 * h}" rx="7" fill="#F6F1E4" stroke="${H.INK}" stroke-width="3.5"/>`
    : `<ellipse cx="${cx}" cy="${cy}" rx="${h}" ry="${h * 1.15}" fill="#F6F1E4" stroke="${H.INK}" stroke-width="3.5"/>`;
  const glow = kind === 'sq' ? [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle class="gl-sq" cx="${cx + a * h}" cy="${cy + b * h}" r="30" fill="url(#hot)" opacity="0"/>`).join('')
    : [-1, 1].map(b => `<ellipse class="gl-rd" cx="${cx}" cy="${cy + b * h * 1.15}" rx="64" ry="18" fill="url(#warm)" opacity="0"/>`).join('');
  return `<rect x="${x0}" y="70" width="${W}" height="${Hh}" fill="#E6E6DA" stroke="${H.INK}" stroke-width="1.5"/>${lines}${glow}${hole}`;
}

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: '../film/timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['飛行機の窓は、なぜ丸いのか。', 'その理由は、70年あまり前の\n2つの墜落事故にあります。',
    '1954年。世界初のジェット旅客機\nコメットが、3か月のうちに2機、\n空の上でばらばらになりました。', '原因を探るため、イギリスの研究所は\n機体を丸ごと水槽に沈めました。',
    '水の圧力で、離陸と着陸を\n何千回もくり返す。\n飛行をまねしたのです。', 'すると、四角い窓の角から、\nひびが走りました。',
    '角があると、そこに力が集まる。\nくり返されるうちに金属が疲れて、\n裂けるのです。', 'それ以来、旅客機の窓は、\n角のない丸い形になりました。', 'あの丸い窓は、\n事故から学んだ形なのです。'],
  foot: '出典：FAA Lessons Learned（Comet 1）、英国の事故調査報告（HMSO, 1955）<br>写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  async prepare() { G = await VOXGEO.load(); },
  scenes: [
    { line: 0, area: [0, 0], head: ['飛行機の窓は、', 'なぜ<u>丸い</u>のか'], build(s) {
      s.piece(H.print(PR('oval.jpg'), 740, 920, { caption: 'AI生成イメージ' }), { x: 170, y: 440, rot: -1.5, at: .1, w: 740 });
      s.tape(450, 420, -5, .45, 170);
      s.piece(H.ring(530, 680), { x: 275, y: 555, at: s.line(0, .9), mode: 'write', dur: .6, shadow: false });
    } },
    { line: 1, area: [1, 0], head: ['理由は、', '<u>2つの墜落事故</u>'], build(s) {
      s.piece(H.print(PR('airliner.jpg'), 980, 560, { caption: '1950年代初めのジェット旅客機（イメージ）　AI生成イメージ' }), { x: 50, y: 470, rot: -1.5, at: s.line(1, .05), w: 980 });
      s.tape(80, 455, -18, s.line(1, .4)); s.tape(860, 458, 14, s.line(1, .55));
      s.piece(H.sticky([['1954年', 58], ['世界初の', 30, 700], ['ジェット旅客機', 38]], 360, 250), { x: 640, y: 960, rot: 6, at: s.line(1, 1.7), mode: 'pop', w: 360 });
    } },
    { line: 2, area: [2, 0], head: ['1954年、', '<u>3か月で2機</u>'], build(s) {
      const W = 620, Hh = 760, P = d3.geoMercator().center([12.4, 41.2]).scale(2900).translate([W / 2, Hh / 2]);
      const a = P([10.45, 42.62]), b = P([14.25, 40.35]);
      const inner = H.pin(a[0], a[1], { id: 'pa', title: '1954.01.10', sub: 'エルバ島沖', side: 'right' }) + H.pin(b[0], b[1], { id: 'pb', title: '1954.04.08', sub: 'ナポリ沖', side: 'left' });
      s.piece(H.sheet(H.map(W, Hh, P, G, { inner, id: 'md' }), W, Hh), { x: 40, y: 455, rot: -1, at: s.line(2, .05), w: W });
      s.tape(250, 435, 4, s.line(2, .4));
      const ev = [{ date: '1952.05', label: '就航' }, { date: '1954.01.10', label: 'BOAC 781便', sub: '空中分解', key: true }, { date: '1954.04.08', label: 'SAA 201便', sub: '空中分解', key: true }];
      s.piece(H.timeline({ id: 'tl', title: 'COMET 1', events: ev, w: 360, h: 760 }), { x: 680, y: 470, rot: 1.5, at: s.line(2, .7), w: 360 });
      s.show($('tl-e0'), s.line(2, 1.3), { sfx: 'pin' });
      s.show($('pa'), s.line(2, 2.6), { sfx: 'pin' }); s.show($('tl-e1'), s.line(2, 2.8));
      s.show($('pb'), s.line(2, 4.4), { sfx: 'pin' }); s.show($('tl-e2'), s.line(2, 4.6));
      s.piece(H.stamp('空中分解', H.RED, 58), { x: 330, y: 1250, rot: -8, at: s.line(2, 6.2), mode: 'pop' });
    } },
    { line: 3, area: [3, 0], head: ['原因を探るため、', '機体を<u>水槽</u>に沈めた'], build(s) {
      const W = 1000, Hh = 600;
      let wins = ''; for (let i = 0; i < 10; i++) wins += `<rect x="${250 + i * 50}" y="296" width="28" height="28" rx="3" fill="${H.INK}"/>`;
      const tank = `<defs>${H.mapDefs('tk')}</defs>${H.mono(50, 66, 'RAE FARNBOROUGH · WATER TANK TEST · 1954', { size: 19, ls: 4 })}${H.rule(50, W - 50, 86, true)}
        <rect x="60" y="130" width="${W - 120}" height="360" fill="#E6E6DA" stroke="${H.INK}" stroke-width="3"/><rect x="60" y="130" width="${W - 120}" height="360" fill="url(#tkh)"/>
        <path d="M160 260 H760 Q850 260 880 310 Q850 360 760 360 H160 Q110 360 110 310 Q110 260 160 260Z" fill="#F2EAD3" stroke="${H.INK}" stroke-width="3"/>${wins}
        <g transform="translate(${W - 150} 420)"><circle r="62" fill="#F6F1E4" stroke="${H.INK}" stroke-width="3"/><path id="ndl" d="M0 0L0 -48" stroke="${H.RED}" stroke-width="5" stroke-linecap="round"/><circle r="7" fill="${H.INK}"/></g>
        ${H.sans(60, 540, '機内の圧力を、水でかけては抜く', { size: 26 })}${H.mono(60, 572, 'PRESSURISE · RELEASE · REPEAT', { size: 16, ls: 3, weight: 500, color: '#555' })}`;
      s.piece(H.sheet(tank, W, Hh), { x: 40, y: 460, rot: -1, at: s.line(3, .05), w: W });
      s.tape(470, 440, -4, s.line(3, .4), 170);
      s.piece(H.clipping({ kicker: 'HMSO · LONDON · 1955', lines: ['Report of the Court of Inquiry', 'Comet G-ALYP and G-ALYY'], size: 30, w: 560, h: 250, note: '英国の事故調査報告' }), { x: 50, y: 1090, rot: -2, at: s.line(3, 2.2), w: 560 });
      s.piece(H.numeral({ id: 'cnt', label: '加圧のくり返し', value: '3,060', unit: '回', note: 'G-ALYU: 1,230 + 1,830', w: 420, h: 300, color: H.RED }), { x: 620, y: 1080, rot: 3, at: s.line(4, .1), w: 420 });
      const c0 = s.count($('cnt'), { to: 3060, at: s.line(4, .6), dur: Math.max(2.5, s.lineEnd(4) - s.line(4) - 1.2) });
      s.anim(t => { const n = $('ndl'); if (n) n.setAttribute('transform', `rotate(${(t > c0 ? 60 * Math.sin((t - c0) * 11) : -40).toFixed(1)})`); });
    } },
    { line: 5, area: [3, 1], head: ['四角い窓の', '<u>角</u>から、ひび'], build(s) {
      s.piece(H.print(PR('crack.jpg'), 520, 650, { caption: '金属の疲労き裂（イメージ）　AI生成イメージ' }), { x: 520, y: 760, rot: 3, at: s.line(5, .9), w: 520 });
      s.piece(`<div style="position:relative;width:720px"><img id="win" src="${PR('window-sticker.png')}" width="720">
        <svg width="720" height="720" style="position:absolute;left:0;top:0;overflow:visible"><path id="crk" d="M0 0" fill="none" stroke="${H.INK}" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg></div>`,
        { x: 50, y: 450, rot: -3, at: s.line(5, .05), w: 720 });
      s.piece(H.ring(150, 130), { x: 0, y: 0, at: s.line(5, 1.5), mode: 'write', dur: .5, shadow: false }).id = 'crring';
      s.draw($('crk'), s.line(5, 2.0), .9, { gain: 1.1 });
    } },
    { line: 6, area: [2, 1], head: ['角があると、', '<u>力が集まる</u>'], build(s) {
      const W = 960, Hh = 620;
      const inner = `<defs><radialGradient id="hot"><stop offset="0" stop-color="${H.RED}" stop-opacity=".95"/><stop offset="1" stop-color="${H.RED}" stop-opacity="0"/></radialGradient>
        <radialGradient id="warm"><stop offset="0" stop-color="#C0783A" stop-opacity=".5"/><stop offset="1" stop-color="#C0783A" stop-opacity="0"/></radialGradient></defs>
        ${H.mono(50, 46, 'STRESS AROUND AN OPENING · SCHEMATIC', { size: 17, ls: 3 })}${flowPlate(50, 'sq')}${flowPlate(510, 'rd')}
        ${H.serif(250, 510, '角：力が集中', { anchor: 'middle', size: 36, color: H.RED })}${H.serif(710, 510, '丸：力が分散', { anchor: 'middle', size: 36, color: H.TEAL })}
        ${H.mono(480, 570, '線＝機体の皮を流れる力（模式図）', { anchor: 'middle', size: 17, ls: 1, weight: 500, color: '#555' })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 60, y: 470, rot: -1, at: s.line(6, .05), w: W });
      s.piece(H.hand('くり返すと、金属が疲れて裂ける', 40), { x: 90, y: 1170, at: s.line(6, 2.8), mode: 'write', dur: .8, shadow: false });
      const pulses = []; for (let k = 0; k < 6; k++) pulses.push(s.snap(s.line(6, .9 + k * s.beat * 2), .3));
      pulses.forEach(t => s.sfx('tick', t, { raw: true, gain: .6 }));
      s.anim(t => { const ph = Math.max(...pulses.map(p => t >= p ? Math.exp(-(t - p) / .35) : 0));
        document.querySelectorAll('.gl-sq').forEach(e => e.setAttribute('opacity', (t > pulses[0] ? .35 + .65 * ph : 0).toFixed(2)));
        document.querySelectorAll('.gl-rd').forEach(e => e.setAttribute('opacity', (t > pulses[0] ? .2 + .3 * ph : 0).toFixed(2))); });
    } },
    { line: 7, area: [1, 1], head: ['それ以来、', '窓は<u>丸く</u>なった'], build(s) {
      s.piece(`<img src="${PR('window-sticker.png')}" width="440">`, { x: 60, y: 520, rot: -6, at: s.line(7, .05), w: 440 });
      s.piece(H.hand('×', 220, H.RED, 0), { x: 180, y: 560, at: s.line(7, .7), mode: 'write', dur: .4, shadow: false });
      s.piece(H.print(PR('oval.jpg'), 480, 640, { caption: 'AI生成イメージ' }), { x: 540, y: 500, rot: 3, at: s.line(7, 1.2), w: 480 });
      s.tape(700, 480, 10, s.line(7, 1.55));
      s.piece(H.sticky([['1958年', 54], ['コメット4は', 30, 700], ['楕円の窓に', 40]], 330, 240), { x: 120, y: 1060, rot: -5, at: s.line(7, 2.3), mode: 'pop', w: 330 });
    } },
    { line: 8, area: [0, 1], head: ['丸い窓は、', '事故から<u>学んだ形</u>'], build(s) {
      s.piece(H.cover({ kicker: 'DE HAVILLAND COMET · 1954', lines: ['丸い窓は、', '事故から', '学んだ形。'], note: 'BOAC 781 · SAA 201 · RAE TANK TEST' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
    } },
  ],
  ready() {
    /* start the crack at the upper-right corner of the window glass found in the sticker (dark, opaque pixels) */
    const img = $('win'); if (!img || !img.naturalWidth) return;
    const n = 240, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.drawImage(img, 0, 0, n, n * img.naturalHeight / img.naturalWidth);
    const d = g.getImageData(0, 0, n, n).data; let x1 = 0, y0 = n;
    for (let y = 30; y < n - 30; y++) for (let x = 30; x < n - 30; x++) { const i = (y * n + x) * 4; if (d[i + 3] > 200 && (d[i] + d[i + 1] + d[i + 2]) / 3 < 70) { x1 = Math.max(x1, x); y0 = Math.min(y0, y); } }
    const k = 720 / n, cx = x1 * k, cy = y0 * k;
    let p = `M${cx} ${cy}`, x = cx, y = cy; for (let i = 0; i < 6; i++) { x += 12 + DESK.rnd() * 9; y -= 5 + DESK.rnd() * 9; p += `L${x.toFixed(1)} ${y.toFixed(1)}`; }
    $('crk').setAttribute('d', p);
    const r = $('crring'); if (r) { const pc = r.parentElement; r.style.left = (50 + 3 * 1080 + cx - 75) + 'px'; r.style.top = (450 + 1920 + cy - 65) + 'px'; }
  },
});
