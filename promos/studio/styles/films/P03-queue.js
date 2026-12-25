/* P03 深夜の人間観察 × 行列（8 秒）
   S1 0.0–2.1  夜の店先。白い影の列に、もう一人。「味を、まだ知らない」
   S2 2.1–4.0  真上からの監視映像を早送り。1 人 → 行列。赤い線が列をなぞって伸びる
   S3 4.0–6.0  一人の視線を光の扇で見せる。店には情報がない → 光は「人」へ向く。社会的証明
   S4 6.0–8.0  同じ店先を巻き戻す。後ろから一人ずつ消え、残った先頭の一人と「準備中」の札 */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, chars, mk, rng, hash, step } = C;
  const NAVY = '#090D18', RED = '#DE3439', WHITE = '#EEF1F2', VIO = '#5C5480', MF = '"Noto Serif JP"', GF = '"Zen Kaku Gothic New"', DF = '"DotGothic16"', A = {};
  const ghost = (a = 0, tint = 0) => p => p === 'eye' || p === 'line' ? null : ({ topD: '#9aa1b4', legD: '#8d94a8', bagD: '#aab0c0', bag: '#c6cbd6', skinD: '#c2c7d2', ear: '#cfd3dc', hair: '#c9cedb', hat: '#c9cedb', phone: '#fff', arm: '#dfe3ea', skin: '#f6f8f9', leg: '#d5d9e2', shoe: '#aeb4c3' }[p] || WHITE);
  A.setup = () => {
    A.stat = Array.from({ length: 6 }, (_, k) => mk(200, 200, g => { const im = g.createImageData(200, 200), R = rng(100 + k); for (let i = 0; i < 40000; i++) { const v = 20 + R() * 190; im.data.set([v, v, v * 1.06, 255], i * 4); } g.putImageData(im, 0, 0); }));
    // 真上から見た街：道（暗い）と屋根（やや明るい）
    A.path = (() => { const P = [[300, 640], [300, 980], [780, 980], [780, 1220], [240, 1220], [240, 1480], [980, 1480], [980, 820], [700, 820], [700, 560], [1120, 560]], out = []; const r = 60; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < d; s += 4) { let x = mix(a[0], b[0], s / d), y = mix(a[1], b[1], s / d); out.push([x, y]); } } const sm = out.map((_, i) => { let x = 0, y = 0, n = 0; for (let k = -14; k <= 14; k++) { const q = out[clamp(i + k, 0, out.length - 1)]; x += q[0]; y += q[1]; n++; } return [x / n, y / n]; }); return sm; })();
    A.town = mk(1300, 2100, g => { g.fillStyle = '#121a30'; g.fillRect(0, 0, 1300, 2100); const R = rng(8), bl = (x, y, w, h) => { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x + 16, y + 20, w, h); const v = 38 + R() * 16; g.fillStyle = `rgb(${v},${v + 6},${v + 22})`; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(150,160,200,.16)'; g.lineWidth = 3; g.strokeRect(x + 8, y + 8, w - 16, h - 16); for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(150,160,200,.09)'; g.fillRect(x + 20 + R() * (w - 80), y + 20 + R() * (h - 70), 26 + R() * 30, 20 + R() * 26); } };
      [[-60, 560, 290, 340], [390, 560, 230, 330], [780, 560, 130, 180], [-60, 1060, 230, 340], [370, 1060, 330, 80], [870, 900, 30, 480], [330, 1310, 560, 90], [-60, 1560, 1300, 400], [-60, 300, 1300, 190], [1050, 640, 200, 900]].forEach(a => bl(...a)); });
  };
  const osd = (g, t, tc, tag) => { g.save(); g.globalAlpha = .92; const o = { f: DF, w: 400, size: 38, fill: WHITE, k: 'osd' }; if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = RED; g.beginPath(); g.arc(112, 152, 12, 0, 7); g.fill(); } text(g, tag, 138, 152, o); text(g, tc, 930, 152, Object.assign({}, o, { align: 'right' })); g.restore(); };
  // 字幕：縁取りのある白、短い黒帯。深夜番組の下テロップ
  const SUBS = [[-.3, 2.05, 'この人たちは、まだ、味を知らない。'], [2.25, 3.95, 'それでも、列は伸びていく。'], [4.08, 5.95, '見ているのは、店ではなく、前の人。'], [6.18, 6.94, '最初の一人は、'], [6.98, 8.1, 'ただ、立っていただけかもしれない。']];
  const subs = (g, t) => SUBS.forEach(([a, b, s]) => { if (t < a || t > b) return; const k = seg(t, a, a + .16, E.out3); fade(g, k, () => { const w = C.measure(g, s, { f: GF, w: 900, size: 44 }); g.fillStyle = 'rgba(4,6,14,.78)'; g.fillRect(490 - (w / 2 + 34) * k, 1532, (w + 68) * k, 82); g.fillStyle = RED; g.fillRect(490 - (w / 2 + 34) * k, 1532, 8, 82); text(g, s, 494, 1573, { f: GF, w: 900, size: 44, fill: WHITE, align: 'center', k: 'sub' }); }); });
  function store(g, x, y, lit, t, sign) {                               // 店（左端、足元 y）。窓の光が道に落ちる
    const w = 400, h = 520; g.save(); g.translate(x, y);
    const sp = g.createLinearGradient(0, 0, 760, 200); sp.addColorStop(0, `rgba(238,241,242,${.34 * lit})`); sp.addColorStop(1, 'rgba(238,241,242,0)'); g.fillStyle = sp; g.beginPath(); g.moveTo(120, 0); g.lineTo(350, 0); g.lineTo(900, 270); g.lineTo(60, 270); g.closePath(); g.fill();
    g.fillStyle = '#2a3354'; g.fillRect(-40, -h, w + 40, h); g.fillStyle = '#3d4871'; g.beginPath(); g.moveTo(-60, -h + 60); g.lineTo(-60, -h - 30); g.lineTo(w - 10, -h - 30); g.lineTo(w + 46, -h + 60); g.closePath(); g.fill(); g.fillStyle = '#56628f'; for (let i = 0; i < 15; i++) { g.fillRect(-40 + i * 32, -h - 30, 3, 90); }
    const wl = mix(.09, 1, lit); g.fillStyle = `rgba(238,241,242,${wl * .92})`; g.fillRect(120, -400, 230, 396); g.fillStyle = `rgba(92,84,128,${.25 + .2 * (1 - lit)})`; g.fillRect(120, -400, 230, 396); g.fillStyle = '#10162a'; for (const [a, b, c, d] of [[108, -412, 254, 12], [108, -412, 12, 412], [350, -412, 12, 412], [229, -400, 12, 400], [120, -270, 230, 8], [120, -140, 230, 8]]) g.fillRect(a, b, c, d);
    // 暖簾
    for (let i = 0; i < 4; i++) { const a = Math.sin(t * 1.9 + i * .8) * .05; g.save(); g.translate(108 + i * 64, -416); g.transform(1, 0, a, 1, 0, 0); g.fillStyle = lit > .4 ? '#3a4264' : '#1d2438'; g.fillRect(2, 0, 60, 96); g.fillStyle = '#7c86ad'; g.fillRect(2, 84, 60, 4); g.restore(); }
    // 看板灯
    g.fillStyle = `rgba(238,241,242,${.25 + .7 * lit})`; g.fillRect(20, -360, 62, 190); C.vert(g, 'めし', 51, -334, { f: MF, size: 54, ls: 10, fill: '#10162a', nolog: 1 });
    if (sign > 0) at(g, 235, -250, Math.sin(t * 5) * .05 * Math.exp(-(t - 6.9) * 1.6), [sign, sign], () => { g.strokeStyle = '#aab'; g.lineWidth = 4; g.beginPath(); g.moveTo(-40, -44); g.lineTo(0, -96); g.lineTo(40, -44); g.stroke(); g.fillStyle = WHITE; g.fillRect(-116, -46, 232, 104); g.strokeStyle = RED; g.lineWidth = 7; g.strokeRect(-107, -37, 214, 86); text(g, '準備中', 0, 6, { f: MF, size: 64, fill: RED, align: 'center', k: 'sign' }); });
    g.restore();
  }
  function street(g, t, lit) { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#0a0f1f'); s.addColorStop(.5, '#1a2444'); s.addColorStop(.655, '#33416e'); s.addColorStop(.66, '#131a30'); s.addColorStop(1, '#05070f'); g.fillStyle = s; g.fillRect(-200, -200, W + 400, H + 400); for (let i = 0; i < 9; i++) { const h = 180 + hash(i + 3) * 300; g.fillStyle = 'rgba(20,27,52,.92)'; g.fillRect(380 + i * 92, 1262 - h - 40, 84, h + 40); if (hash(i + 20) > .5) { g.fillStyle = 'rgba(214,206,240,.55)'; g.fillRect(400 + i * 92, 1262 - h + 20, 18, 26); } } }
  const GX = i => 470 + i * 94, GY = 1272;
  function man(g, i, x, y, s, t, o = {}) { // 白い影と、道に伸びる影
    fade(g, .5 * (o.a === undefined ? 1 : o.a), () => { g.save(); g.translate(x, y); g.transform(1, 0, .9, -.38, 0, 0); g.scale(-s, s); FIG.figure(g, FIG.CAST[i % 8], { paint: () => '#02030a', walk: o.walk || 0, amp: o.amp || 0 }); g.restore(); });
    fade(g, o.a === undefined ? 1 : o.a, () => at(g, x, y + Math.sin(t * 1.6 + i * 2) * 1.5, Math.sin(t * .9 + i * 1.7) * .006, [-s, s], () => FIG.figure(g, FIG.CAST[i % 8], { paint: ghost(), walk: o.walk || 0, amp: o.amp || 0, look: o.look, tilt: o.tilt })));
  }
  function s1(g, t) {
    const z = 1 + .05 * seg(t, 0, 2.1, E.lin); g.save(); g.translate(500, 1100); g.scale(z, z); g.translate(-500, -1100); street(g, t, 1); store(g, 20, GY, 1 - (hash(Math.floor(t * 24)) > .93 ? .18 : 0), t, 0);
    const nx = mix(1230, GX(5), seg(t, .5, 1.62, E.out2)), mv = clamp((GX(5) - nx) / -260); man(g, 7, nx, GY, 372, t, { walk: -t * 9, amp: clamp((nx - GX(5)) / 40) * .8 });
    for (let i = 4; i >= 0; i--) { const push = Math.sin(seg(t, 1.6 + (4 - i) * .05, 1.95 + (4 - i) * .05, E.lin) * Math.PI) * 7; man(g, i, GX(i) - push, GY, 372, t); } g.restore();
    osd(g, t, 'AM 2:14', '再現映像');
    text(g, '味を、まだ', 84, 300, { f: MF, size: 112, fill: WHITE, ls: 2, k: 'head' });
    chars(g, '知らない。', 84, 462, { f: MF, size: 176, fill: RED, ls: -4, k: 'head' }, i => { const q = seg(t, -.62 + i * .085, -.2 + i * .085, E.out3); return { a: q, dy: (1 - q) * 16 }; });
  }
  function s2(g, t) {
    const z = mix(1.75, .9, seg(t, 2.1, 3.9, E.io2)); g.save(); g.translate(490, 1012); g.scale(z, z); g.translate(-mix(330, 490, seg(t, 2.1, 3.9, E.io2)), -mix(760, 960, seg(t, 2.1, 3.9, E.io2))); g.drawImage(A.town, -100, 0);
    // 店（真上）
    g.fillStyle = 'rgba(238,241,242,.16)'; g.beginPath(); g.arc(300, 600, 130, 0, 7); g.fill(); g.fillStyle = WHITE; g.fillRect(240, 520, 120, 84); g.fillStyle = RED; g.fillRect(240, 520, 120, 16); text(g, '店', 300, 570, { f: MF, size: 52, fill: NAVY, align: 'center', nolog: 1 });
    const grow = E.in2(clamp((t - 2.14) / 1.66)), N = Math.max(1, Math.floor(grow * 84)), P = A.path, sp = 10.6;
    // 赤い線が列をなぞる
    const L = Math.min(P.length - 1, Math.floor((N + .5) * sp)); g.strokeStyle = RED; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= L; i += 3) { const p = P[i]; i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.globalAlpha = .75; g.stroke(); g.globalAlpha = 1;
    for (let i = 0; i < N; i++) { const p = P[Math.min(P.length - 1, Math.floor(i * sp + 6))], j = hash(i) * 6 - 3, a = hash(i + 50) * 6.28 + Math.sin(t * 6 + i) * .2, born = i / 84, fr = clamp((grow - born) * 26); g.save(); g.translate(p[0] + j, p[1] + hash(i + 9) * 6 - 3); g.scale(fr, fr); g.fillStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.ellipse(9, 12, 20, 12, .6, 0, 7); g.fill(); g.rotate(a * .12); g.fillStyle = '#aab0c4'; g.beginPath(); g.ellipse(0, 0, 21, 12, 0, 0, 7); g.fill(); g.fillStyle = WHITE; g.beginPath(); g.arc(0, 0, 10.5, 0, 7); g.fill(); g.restore(); }
    // 列の最後尾を追う枠
    const e = P[L], s = 44 + 6 * Math.sin(t * 20); g.strokeStyle = WHITE; g.lineWidth = 5; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(e[0] + a * s, e[1] + b * (s - 20)); g.lineTo(e[0] + a * s, e[1] + b * s); g.lineTo(e[0] + a * (s - 20), e[1] + b * s); g.stroke(); }
    g.restore();
    const sh = g.createLinearGradient(0, 0, 0, 560); sh.addColorStop(0, 'rgba(5,7,16,.95)'); sh.addColorStop(.75, 'rgba(5,7,16,.8)'); sh.addColorStop(1, 'rgba(5,7,16,0)'); g.fillStyle = sh; g.fillRect(-60, -60, W + 120, 620);
    const mm = Math.floor(14 + grow * 285); osd(g, t, `AM ${2 + Math.floor(mm / 60)}:${String(mm % 60).padStart(2, '0')}`, '早送り ▶▶');
    const q = seg(t, 2.16, 2.42, E.out3); fade(g, q, () => text(g, 'それでも、', 84, 290, { f: MF, size: 104, fill: WHITE, k: 'head' })); const st = 1 + .16 * grow; fade(g, seg(t, 2.42, 2.6, E.out3), () => { g.save(); g.translate(84, 440); g.scale(st, 1); text(g, '列は伸びる。', 0, 0, { f: MF, size: 132, fill: RED, ls: -6, k: 'head' }); g.restore(); });
    text(g, '※仮想の再現です', 930, 566, { f: GF, w: 700, size: 30, fill: 'rgba(238,241,242,.8)', align: 'right', k: 'src' });
  }
  function s3(g, t) {
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#080b16'); bg.addColorStop(1, '#141a30'); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(92,84,128,.30)'; g.lineWidth = 2; for (let i = 0; i <= 12; i++) { g.beginPath(); g.moveTo(i * 90, 0); g.lineTo(i * 90, H); g.stroke(); } for (let i = 0; i <= 21; i++) { g.beginPath(); g.moveTo(0, i * 90 + 30); g.lineTo(W, i * 90 + 30); g.stroke(); }
    const turn = seg(t, 4.72, 5.02, E.io3), gy = 1420, S = 620, hx = 842, hy = gy - S * .925;
    // 目からの光：店（左上のモニター） → 前の人たち
    const a0 = Math.atan2(790 - hy, 260 - hx), a1 = Math.atan2(1230 - hy, 250 - hx), ang = mix(a0, a1 - Math.PI * 0, turn), on = seg(t, 4.12, 4.36, E.out3), sp = mix(.15, .21, turn), LL = 900;
    g.save(); g.translate(hx - 40, hy); const gr = g.createRadialGradient(0, 0, 10, 0, 0, LL); const c = turn > .5 ? '222,52,57' : '238,241,242'; gr.addColorStop(0, `rgba(${c},${.62 * on})`); gr.addColorStop(1, `rgba(${c},.03)`); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, LL * on, ang - sp, ang + sp); g.closePath(); g.fill(); g.restore();
    // 店のモニター：砂嵐
    const mo = seg(t, 4.02, 4.26, E.back); at(g, 262, 800, 0, mo, () => { const dim = 1 - turn * .55; g.fillStyle = '#2a3150'; C.rr(g, -178, -146, 356, 292, 26); g.fill(); g.save(); C.rr(g, -154, -124, 308, 248, 30); g.clip(); g.drawImage(A.stat[Math.floor(t * 20) % 6], -154, -124, 308, 248); g.fillStyle = `rgba(9,13,24,${.35 + turn * .35})`; g.fillRect(-154, -124, 308, 248); g.restore(); g.fillStyle = NAVY; g.fillRect(-118, -44, 236, 88); g.globalAlpha = dim; text(g, '味　？', 0, 0, { f: MF, size: 64, fill: WHITE, align: 'center', k: 'label' }); });
    // 前に並ぶ人：光が当たると赤い輪郭
    for (let i = 2; i >= 0; i--) { const x = 176 + i * 172, k = seg(t, 4.86 + (2 - i) * .1, 5.02 + (2 - i) * .1, E.out3), en = seg(t, 4.1 + i * .06, 4.4 + i * .06, E.out4), s = 440; g.save(); g.translate(0, (1 - en) * 60); g.globalAlpha = en; if (k > 0) for (let q = 0; q < 14; q++) { const a = q / 14 * 6.283; at(g, x + Math.cos(a) * 8 * k, gy + Math.sin(a) * 8 * k, 0, [-s, s], () => FIG.figure(g, FIG.CAST[i + 1], { paint: p => p === 'eye' || p === 'line' ? null : RED })); } at(g, x, gy, 0, [-s, s], () => FIG.figure(g, FIG.CAST[i + 1], { paint: k > .5 ? ghost() : p => p === 'eye' || p === 'line' ? null : '#4b5478' })); g.restore(); }
    const en = seg(t, 4.0, 4.3, E.out4); at(g, hx + (1 - en) * 300, gy, 0, [-S, S], () => FIG.figure(g, FIG.CAST[4], { paint: ghost(), arm: 'hang', tilt: mix(-.12, .16, turn) }));
    g.fillStyle = WHITE; g.fillRect(60, gy + 6, 900 * en, 5);
    osd(g, t, 'CH 09', '検証');
    if (turn < .5) { const q = seg(t, 4.06, 4.3, E.out3); fade(g, q, () => text(g, '店ではなく、', 84, 300, { f: MF, size: 120, fill: WHITE, k: 'head' })); }
    else { text(g, '店ではなく、', 84, 300, { f: MF, size: 120, fill: 'rgba(238,241,242,.45)', k: 'head' }); }
    const q2 = seg(t, 4.84, 4.98, E.out3); if (q2 > 0) at(g, 84, 470, 0, mix(1.35, 1, q2), () => fade(g, q2, () => { text(g, '人を見ている。', 0, 0, { f: MF, size: 136, fill: RED, ls: -8, k: 'head' }); }));
    const q3 = seg(t, 5.28, 5.5, E.out3); if (q3 > 0) { fade(g, q3, () => { g.fillStyle = NAVY; g.fillRect(84, 566, 510 * q3, 84); g.strokeStyle = WHITE; g.lineWidth = 4; g.strokeRect(84, 566, 510 * q3, 84); if (q3 > .8) text(g, '＝ 社会的証明', 339, 609, { f: GF, w: 900, size: 58, fill: WHITE, align: 'center', k: 'label' }); }); }
  }
  function s4(g, t) {
    const z = mix(1.05, 1.22, seg(t, 6.0, 8, E.io2)); const lit = 1 - seg(t, 6.86, 6.94, E.lin) * .85 - (t > 6.94 && t < 7.0 ? -.3 : 0);
    g.save(); g.translate(330, 1120); g.scale(z, z); g.translate(mix(-500, -400, seg(t, 6, 8, E.io2)) + 170, -1120); street(g, t, 1); store(g, 20, GY, lit, t, seg(t, 6.92, 7.12, E.back2));
    for (let i = 5; i >= 0; i--) { const off = 6.12 + (5 - i) * .13, k = i === 0 ? 0 : seg(t, off, off + .12, E.lin); if (k >= 1) continue; if (k > 0) { g.save(); g.beginPath(); for (let y = 0; y < 30; y++) if (hash(y * 7 + i + Math.floor(t * 40)) > k) g.rect(GX(i) - 120 + (hash(y + Math.floor(t * 40)) - .5) * 50, GY - 400 + y * 14, 240, 13); g.clip(); man(g, i === 5 ? 7 : i, GX(i), GY, 372, t); g.restore(); } else man(g, i === 5 ? 7 : i, GX(i), GY, 372, t, i === 0 && t > 7.3 ? { look: mix(1, -1, seg(t, 7.3, 7.46, E.io3)) || .05, tilt: mix(.16, 0, seg(t, 7.3, 7.46, E.io3)) } : {}); }
    g.restore();
    osd(g, t, 'AM 2:14', t < 6.9 ? '◀◀ 巻戻し' : '再現映像');
    const q = seg(t, 6.2, 6.44, E.out3); fade(g, q, () => text(g, '最初の一人は、', 84, 300, { f: MF, size: 108, fill: WHITE, k: 'head' }));
    chars(g, 'ただ立ってた。', 84, 456, { f: MF, size: 136, fill: RED, ls: -8, k: 'head' }, i => { const p = seg(t, 7.0 + i * .045, 7.2 + i * .045, E.out3); return { a: p, dy: (1 - p) * 14 }; });
  }
  STY.film({ id: 'P03-queue', style: 'P03', topic: '行列', D: 8, setup: A.setup,
    draw(g, t) { g.fillStyle = NAVY; g.fillRect(0, 0, W, H); if (t < 2.1) s1(g, t); else if (t < 4.0) s2(g, t); else if (t < 6.0) s3(g, t); else s4(g, t); subs(g, t); },
    post(t) { const c = [2.1, 4.0, 6.0].reduce((m, x) => Math.max(m, t > x - .07 && t < x + .10 ? 1 : 0), 0); return { tear: c * .9 + (t > 6.1 && t < 6.8 ? .10 : 0), roll: C.hash(Math.floor(t * 24)) * .8, chroma: 1.6 + c * 7 }; } });
})();
