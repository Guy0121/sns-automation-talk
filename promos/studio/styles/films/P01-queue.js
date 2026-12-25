/* P01 人間研究ラジオ × 行列（8 秒）  架空の放送。実在の局・人物・標章は使わない
   S1 0.0–2.3  同調盤の接写。針が「恋愛・見栄・後悔」を通り過ぎ「行列」に合う。雑音の波が澄み、波の山が人の頭になっていく
   S2 2.3–5.2  原稿用紙。波がそのまま地面の線になり、乙の店へ人が一人ずつ並ぶ。活字「社会的証明」が升目に刷られる
   S3 5.2–8.0  二つの計器：「列の長さ」は振り切れ、「味」は動かない → 引いて受信機とマイクの全景。問いで終わる */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, chars, vert, mk, rng, hash, noise, step, paper } = C;
  const BG = '#201C18', SEP = '#E7DBC3', INK = '#26231E', BR = '#9B9385', KF = '"Zen Antique Soft"', MF = '"Shippori Mincho B1"', A = {};
  A.setup = () => {
    A.sep = paper(1200, 2040, [231, 219, 195], 21, 1.7); A.wood = mk(800, 1000, g => { const R = rng(4), b = g.createLinearGradient(0, 0, 800, 0); b.addColorStop(0, '#2b2118'); b.addColorStop(.18, '#5b4632'); b.addColorStop(.5, '#6b543d'); b.addColorStop(.85, '#4c3a29'); b.addColorStop(1, '#231a13'); g.fillStyle = b; g.fillRect(0, 0, 800, 1000); for (let i = 0; i < 260; i++) { const y = R() * 1000; g.strokeStyle = R() < .5 ? 'rgba(20,12,6,.20)' : 'rgba(235,205,160,.08)'; g.lineWidth = 1 + R() * 3; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(260, y + R() * 26 - 13, 520, y + R() * 26 - 13, 800, y + R() * 16 - 8); g.stroke(); } });
    // 原稿用紙（生成り、茶の升目）
    A.ms = mk(W, H, g => { g.drawImage(A.sep, 0, 0); g.strokeStyle = 'rgba(122,84,58,.42)'; g.lineWidth = 2; const s = 84; for (let c = 0; c < 12; c++) { const x = 1000 - c * (s + 18); if (x < 30) break; for (let r = 0; r < 20; r++) { const y = 176 + r * s; if (y > 1760) break; g.strokeRect(x - s, y, s, s); } g.beginPath(); g.moveTo(x + 9, 176); g.lineTo(x + 9, 1856); g.stroke(); } g.lineWidth = 5; g.strokeRect(26, 158, W - 52, 1716); });
    A.scr = mk(W, H, g => { const R = rng(77); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(255,250,235,${.10 + R() * .2})`; g.lineWidth = 1 + R() * 1.5; const x = R() * W, y = R() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + R() * 8 - 4, y + 80 + R() * 500); g.stroke(); } });
  };
  // 版画風：墨の塗りに、斜めの彫り線で明るい面を作る
  const INKP = p => p === 'eye' ? SEP : p === 'line' ? 'rgba(231,219,195,.75)' : ({ skin: '#cdbfa4', skinD: '#6d6252', ear: '#a89a80', topD: '#15130f', legD: '#15130f', bag: '#6d6252', bagD: '#3a352d', leg: '#3a352d', hat: '#4a4439' }[p] || INK);
  const wave = (x, t, k) => { // k: 0 雑音 → 1 澄んだ波
    const nz = (noise(x * .11 + Math.floor(t * 30) * 7.3, 3) * .7 + noise(x * .37 + Math.floor(t * 30) * 3.1, 5) * .5), si = Math.sin(x * Math.PI * 2 / 150 - t * 5.2); return mix(nz * (1 + .5 * Math.sin(x * .02 + t * 9)), si, k); };
  // 同調盤（幅 760、中心 0,0）
  const TOP = ['恋愛', '見栄', '後悔', '行列', '嫉妬'], TX = i => -304 + i * 152;
  const needle = t => { const a = [[-.4, -390], [.15, -300], [.55, -150], [.95, 96], [1.18, 176], [1.42, 146], [1.6, 153], [1.72, 152]]; for (let i = 0; i < a.length - 1; i++) if (t < a[i + 1][0]) return mix(a[i][1], a[i + 1][1], E.io2(clamp((t - a[i][0]) / (a[i + 1][0] - a[i][0])))); return 152; };
  function dial(g, t, glow = 1) {
    g.fillStyle = '#120d09'; C.rr(g, -400, -92, 800, 184, 22); g.fill(); g.strokeStyle = '#a3947a'; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#4a3d2c'; g.lineWidth = 3; C.rr(g, -390, -82, 780, 164, 16); g.stroke();
    g.save(); C.rr(g, -386, -78, 772, 156, 14); g.clip(); const b = g.createLinearGradient(0, -80, 0, 80); b.addColorStop(0, '#c9b78f'); b.addColorStop(.5, '#efe2c2'); b.addColorStop(1, '#bca981'); g.fillStyle = b; g.fillRect(-400, -90, 800, 180); g.fillStyle = `rgba(20,14,8,${1 - glow})`; g.fillRect(-400, -90, 800, 180);
    for (let i = 0; i <= 70; i++) { const x = -372 + i * 10.6; g.fillStyle = INK; g.fillRect(x, 30, i % 5 ? 1.6 : 3, i % 5 ? 14 : 27); } g.fillRect(-386, 28, 772, 2.5);
    const nx = needle(t); TOP.forEach((w, i) => { const near = clamp(1 - Math.abs(nx - TX(i)) / 60), lock = i === 3 ? seg(t, 1.5, 1.7, E.out3) : 0; if (lock) { g.fillStyle = INK; g.fillRect(TX(i) - 58 * lock, -56, 116 * lock, 72); } text(g, w, TX(i), -20, { f: KF, w: 400, size: 46 + near * 6, fill: lock > .5 ? SEP : INK, align: 'center', k: 'dial', nolog: glow < .9 }); });
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(nx + 5, -80, 5, 160); g.fillStyle = '#6e3a2c'; g.fillRect(nx - 3, -80, 6, 160); const gl = g.createLinearGradient(-380, -80, 100, 80); gl.addColorStop(0, 'rgba(255,255,255,.34)'); gl.addColorStop(.35, 'rgba(255,255,255,.04)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(-400, -90, 800, 90); g.restore();
  }
  function knob(g, x, y, r, a) { at(g, x, y, 0, 1, () => { g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(5, 9, r + 3, 0, 7); g.fill(); const b = g.createRadialGradient(-r * .3, -r * .4, 2, 0, 0, r * 1.1); b.addColorStop(0, '#6d5f4c'); b.addColorStop(.6, '#2c241b'); b.addColorStop(1, '#110d09'); g.fillStyle = b; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.rotate(a); g.strokeStyle = 'rgba(231,219,195,.20)'; g.lineWidth = r * .05; for (let i = 0; i < 30; i++) { g.rotate(Math.PI / 15); g.beginPath(); g.moveTo(0, -r * .82); g.lineTo(0, -r * .98); g.stroke(); } g.fillStyle = '#cbbd9e'; g.fillRect(-r * .045, -r * .74, r * .09, r * .4); }); }
  function meter(g, x, y, r, v, lab, jit) { at(g, x, y, 0, r / 100, () => {
    g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(3, 6, 108, 0, 7); g.fill(); g.fillStyle = '#a3947a'; g.beginPath(); g.arc(0, 0, 106, 0, 7); g.fill(); g.fillStyle = '#4a3d2c'; g.beginPath(); g.arc(0, 0, 99, 0, 7); g.fill(); g.fillStyle = '#ecdfc2'; g.beginPath(); g.arc(0, 0, 94, 0, 7); g.fill();
    g.strokeStyle = INK; for (let i = 0; i <= 20; i++) { const a = mix(-2.35, -.79, i / 20), l = i % 5 ? 9 : 17; g.lineWidth = i % 5 ? 1.8 : 3.4; g.beginPath(); g.moveTo(Math.cos(a) * 80, 22 + Math.sin(a) * 80); g.lineTo(Math.cos(a) * (80 - l), 22 + Math.sin(a) * (80 - l)); g.stroke(); } g.lineWidth = 2; g.beginPath(); g.arc(0, 22, 80, -2.35, -.79); g.stroke(); g.strokeStyle = '#8a3b2b'; g.lineWidth = 7; g.beginPath(); g.arc(0, 22, 86, -1.12, -.79); g.stroke();
    const a = mix(-2.35, -.79, v) + jit; g.strokeStyle = INK; g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-Math.cos(a) * 12, 22 - Math.sin(a) * 12); g.lineTo(Math.cos(a) * 82, 22 + Math.sin(a) * 82); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(0, 22, 8, 0, 7); g.fill();
    text(g, lab, 0, 56, { f: KF, w: 400, size: 29, fill: INK, align: 'center', k: 'meter', nolog: 1 }); g.fillStyle = 'rgba(255,255,255,.20)'; g.beginPath(); g.ellipse(-30, -46, 46, 20, -.5, 0, 7); g.fill(); }); }
  function mic(g, x, y, s) { at(g, x, y, 0, s, () => { // 環と四本のばねで吊った、架空の古いマイク
    const m = g.createLinearGradient(-120, 0, 120, 0); m.addColorStop(0, '#2c2721'); m.addColorStop(.3, '#c9bda5'); m.addColorStop(.55, '#6f6656'); m.addColorStop(1, '#211d18'); g.fillStyle = m; g.fillRect(-9, 118, 18, 330); g.beginPath(); g.ellipse(0, 452, 104, 24, 0, 0, 7); g.fill(); g.fillStyle = '#17130f'; g.beginPath(); g.ellipse(0, 462, 110, 22, 0, 0, Math.PI); g.fill();
    g.strokeStyle = '#15120e'; g.lineWidth = 27; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.stroke(); g.strokeStyle = m; g.lineWidth = 18; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.stroke();
    for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2 + Math.PI / 4); g.strokeStyle = '#d8ccb2'; g.lineWidth = 3.4; g.beginPath(); for (let q = 0; q <= 24; q++) { const yy = 72 + q * 1.6, xx = Math.sin(q * 1.9) * 7; q ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); g.restore(); }
    const b = g.createRadialGradient(-22, -28, 4, 0, 0, 82); b.addColorStop(0, '#d9cdb3'); b.addColorStop(.55, '#7d7362'); b.addColorStop(1, '#2a251f'); g.fillStyle = b; g.beginPath(); g.arc(0, 0, 76, 0, 7); g.fill(); g.fillStyle = '#17130f'; for (let r = 0; r < 5; r++) for (let i = 0; i < Math.max(1, r * 7); i++) { const a = i / Math.max(1, r * 7) * 6.283; g.beginPath(); g.arc(Math.cos(a) * r * 12.5, Math.sin(a) * r * 12.5, 3.5, 0, 7); g.fill(); } }); }
  function radio(g, t, o) {                                               // 受信機の全景：x140–900, y560–1440
    g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 60; g.shadowOffsetY = 30; g.beginPath(); g.moveTo(140, 1440); g.lineTo(140, 860); g.bezierCurveTo(140, 640, 300, 560, 520, 560); g.bezierCurveTo(740, 560, 900, 640, 900, 860); g.lineTo(900, 1440); g.closePath(); g.fillStyle = '#4c3a29'; g.fill(); g.restore();
    g.save(); g.clip(); g.drawImage(A.wood, 120, 520, 800, 960); const v = g.createLinearGradient(0, 560, 0, 1440); v.addColorStop(0, 'rgba(255,230,190,.14)'); v.addColorStop(1, 'rgba(0,0,0,.42)'); g.fillStyle = v; g.fillRect(120, 520, 800, 960); g.restore(); g.strokeStyle = '#1b130c'; g.lineWidth = 8; g.beginPath(); g.moveTo(140, 1440); g.lineTo(140, 860); g.bezierCurveTo(140, 640, 300, 560, 520, 560); g.bezierCurveTo(740, 560, 900, 640, 900, 860); g.lineTo(900, 1440); g.stroke(); g.fillStyle = '#1b130c'; g.fillRect(120, 1430, 800, 30);
    g.save(); g.beginPath(); g.arc(520, 785, 160, 0, 7); g.fillStyle = '#17110b'; g.fill(); g.clip(); g.fillStyle = '#8d7b5c'; g.fillRect(340, 600, 360, 360); g.fillStyle = 'rgba(38,28,18,.5)'; for (let y = 0; y < 46; y++) g.fillRect(340, 612 + y * 8, 360, 3); g.fillStyle = '#2c2116'; for (let i = 0; i < 7; i++) g.fillRect(382 + i * 42, 600, 15, 380); g.restore(); g.strokeStyle = '#2a1f14'; g.lineWidth = 13; g.beginPath(); g.arc(520, 785, 163, 0, 7); g.stroke(); g.strokeStyle = 'rgba(231,219,195,.28)'; g.lineWidth = 3; g.beginPath(); g.arc(520, 785, 171, 3.4, 5.6); g.stroke();
    meter(g, 330, 1046, 104, o.m1, '列の長さ', o.j1 || 0); meter(g, 710, 1046, 104, o.m2, '味', o.j2 || 0); g.fillStyle = `rgba(214,120,72,${o.lamp})`; g.beginPath(); g.arc(520, 1020, 15, 0, 7); g.fill(); g.strokeStyle = '#a3947a'; g.lineWidth = 4; g.stroke(); text(g, '放送中', 520, 1066, { f: KF, w: 400, size: 27, fill: '#d8c9a8', align: 'center', nolog: 1 });
    at(g, 520, 1236, 0, .84, () => dial(g, o.dt, o.glow)); knob(g, 280, 1372, 38, o.dt * 2); knob(g, 760, 1372, 38, -1);
  }
  const room = (g) => { const b = g.createRadialGradient(520, 900, 100, 520, 900, 1250); b.addColorStop(0, '#4a4136'); b.addColorStop(.55, '#2b251f'); b.addColorStop(1, '#14110e'); g.fillStyle = b; g.fillRect(-200, -200, W + 400, H + 400); };
  // 字幕：無声映画の下段のような、明朝の一行と細い罫
  const SUBS = [[-.3, 2.2, '人間には、奇妙な習性がございます。'], [2.5, 5.05, '他人の選択を、良し悪しの手掛かりにする。'], [5.3, 6.6, 'ところが、列の長さで、味は分かりません。'], [6.8, 8.1, '架空放送「人間研究ラヂオ」']];
  const subs = (g, t) => SUBS.forEach(([a, b, s]) => { if (t < a || t > b) return; const k = Math.min(seg(t, a, a + .24, E.out3), 1 - seg(t, b - .12, b, E.in2)), y = 1562; g.save(); g.globalAlpha = k; g.fillStyle = 'rgba(24,20,16,.90)'; g.fillRect(70, y - 46, 850, 92); g.fillStyle = SEP; g.fillRect(70, y - 46, 850, 3); g.fillRect(70, y + 43, 850, 3); text(g, s, 495, y, { f: MF, w: 600, size: 40, fill: SEP, align: 'center', k: 'sub' }); g.restore(); });
  const WY = 868;
  function s1(g, t) {
    room(g); const lock = seg(t, 1.42, 1.72, E.io2), go = seg(t, 1.78, 2.5, E.io3), pz = 1 + .05 * seg(t, 0, 2.3, E.lin);
    g.save(); g.translate(0, go * 900); g.translate(500, 1200); g.scale(pz * 1.42, pz * 1.42); g.translate(-520, -1236); g.drawImage(A.wood, 60, 1080, 900, 700); g.fillStyle = 'rgba(12,8,5,.42)'; g.fillRect(60, 1080, 900, 700); g.fillStyle = '#17110b'; g.fillRect(60, 1072, 900, 10); g.fillStyle = 'rgba(231,219,195,.3)'; g.fillRect(60, 1082, 900, 2); at(g, 520, 1236, 0, .84, () => dial(g, t, 1)); knob(g, 300, 1398, 50, needle(t) * .018); knob(g, 706, 1398, 50, -1); g.restore();
    // 波形：雑音 → 同調
    g.save(); g.strokeStyle = SEP; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); for (let x = -10; x <= W + 10; x += 4) { const y = WY + wave(x, t, lock) * mix(86, 54, lock) * (1 - go * .8); x < -6 ? g.moveTo(x, y) : g.lineTo(x, y); } g.shadowColor = 'rgba(231,219,195,.6)'; g.shadowBlur = 14; g.stroke(); g.restore();
    if (go < 1) fade(g, 1 - go, () => { g.save(); g.translate(948, WY); g.rotate(Math.PI); mic(g, 0, 0, .98); g.restore(); });
    fade(g, .5, () => { g.fillStyle = BR; g.fillRect(0, WY - 128, W, 2); g.fillRect(0, WY + 128, W, 2); });
    // 見出し
    const o = 1 - go; fade(g, o, () => { text(g, '人間は、', 84, 262, { f: KF, w: 400, size: 128, fill: SEP, k: 'head' }); chars(g, '列を見ると並ぶ。', 78, 452, { f: KF, w: 400, size: 112, fill: SEP, ls: -4, k: 'head' }, (i) => { const q = seg(t, -.55 + i * .06, -.3 + i * .06, E.out3); return { a: q, dy: (1 - q) * 20 }; }); g.fillStyle = SEP; g.fillRect(84, 552, 840 * seg(t, .1, .7, E.io3), 4); });
    text(g, '架空放送　第三回', 84, 610, { f: MF, w: 600, size: 34, fill: '#c9bb9d', k: 'src' });
  }
  function shop(g, x, y, lab, busy) { at(g, x, y, 0, 1, () => { g.fillStyle = INK; g.fillRect(-122, -286, 244, 286); g.fillStyle = '#d9ccb0'; g.fillRect(-104, -178, 208, 178); g.fillStyle = INK; for (let i = 0; i < 10; i++) g.fillRect(-104 + i * 21, -178, busy ? 4 : 10, 178); g.fillStyle = '#d9ccb0'; g.fillRect(-46, -160, 92, 160); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(-46, -160, 92, 160); g.beginPath(); g.moveTo(0, -160); g.lineTo(0, 0); g.moveTo(-46, -80); g.lineTo(46, -80); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.moveTo(-154, -276); g.lineTo(-116, -356); g.lineTo(116, -356); g.lineTo(154, -276); g.closePath(); g.fill(); g.strokeStyle = '#d9ccb0'; g.lineWidth = 2.4; for (let i = 0; i < 15; i++) { g.beginPath(); g.moveTo(-112 + i * 16, -354); g.lineTo(-148 + i * 21, -278); g.stroke(); }
    g.fillStyle = SEP; g.beginPath(); g.arc(0, -232, 42, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); text(g, lab, 0, -232, { f: KF, w: 400, size: 52, fill: INK, align: 'center', nolog: 1 }); }); }
  function s2(g, t) {
    const up = seg(t, 1.86, 2.5, E.io3); g.save(); g.translate(0, (1 - up) * H); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 40; g.drawImage(A.ms, 0, 0); g.shadowColor = 'transparent';
    const z = 1 + .03 * seg(t, 2.4, 5.2, E.lin); g.translate(500, 1200); g.scale(z, z); g.translate(-500, -1200); const gy = 1404;
    // 波が地面の線へほどける
    const fl = seg(t, 2.35, 2.95, E.io3); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); for (let x = -40; x <= W + 40; x += 6) { const y = gy + 4 + Math.sin(x * Math.PI * 2 / 150 - t * 5.2) * 46 * (1 - fl); x < -36 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    const a1 = seg(t, 2.4, 2.76, E.back), a2 = seg(t, 2.5, 2.86, E.back); g.save(); g.beginPath(); g.rect(-60, 700, 1300, gy - 700); g.clip(); shop(g, 176, gy + (1 - a1) * 380, '乙', true); shop(g, 900, gy + (1 - a2) * 380, '甲', false); g.restore();
    // 一人ずつ、紙の上を歩いて並ぶ（18 fps のコマ送り）
    const n = 6, tt = step(t, 18); for (let i = n - 1; i >= 0; i--) { const t0 = 2.62 + i * .30, k = seg(tt, t0, t0 + .62, E.out2), x1 = 326 + i * 74, x0 = i % 2 ? 1180 : 720, x = mix(x0 + 100, x1, k); if (k <= 0) continue; g.save(); g.globalAlpha = clamp(k * 6); at(g, x, gy, 0, [-272, 272], () => FIG.figure(g, FIG.CAST[i], { paint: INKP, walk: -tt * 11 + i, amp: k < 1 ? .85 * (1 - k * .5) : 0 })); g.restore(); }
    // 活字：升目に一字ずつ刷る
    const col = (s, x, y, size, t0, dt, f, w) => vert(g, s, x, y, { f, w, size, ls: size === 128 ? 14 : 12, fill: INK, k: size === 128 ? 'head' : 'def' }, i => { const q = seg(t, t0 + i * dt, t0 + i * dt + .09, E.in2), h = seg(t, t0 + i * dt + .09, t0 + i * dt + .2, E.out3); return { a: q, s: mix(1.5, 1, q), dy: Math.sin(h * Math.PI) * 5, fill: `rgba(38,35,30,${mix(1, .93, h)})` }; });
    g.fillStyle = 'rgba(231,219,195,.88)'; g.fillRect(806, 200, 168, 740); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(806, 200, 168, 740); col('社会的証明', 890, 216, 128, 2.60, .12, KF, 400);
    col('他人の選択を、', 726, 236, 66, 3.25, .035, MF, 600); col('手掛かりにする', 622, 316, 66, 3.52, .035, MF, 600); col('心の働きなり。', 518, 396, 66, 3.79, .035, MF, 600);
    // 印
    const st = seg(t, 4.2, 4.3, E.in3); if (st > 0) at(g, 236, 830, -.14, mix(1.8, 1, st), () => { g.globalAlpha = st * .88; g.strokeStyle = '#7d3527'; g.lineWidth = 9; g.strokeRect(-92, -92, 184, 184); vert(g, '研究', 44, -82, { f: KF, w: 400, size: 76, fill: '#7d3527', nolog: 1 }); vert(g, '人間', -44, -82, { f: KF, w: 400, size: 76, fill: '#7d3527', nolog: 1 }); });
    fade(g, seg(t, 3.0, 3.3), () => text(g, '図は模式図', 84, 980, { f: MF, w: 600, size: 30, fill: '#5b5142', k: 'src' }));
    g.restore();
  }
  function s3(g, t) {
    const pull = seg(t, 6.28, 7.05, E.io3), z = mix(1.46, .92, pull), cx = mix(520, 560, pull), cy = mix(1000, 1010, pull);
    room(g); g.save(); g.translate(500, mix(980, 1010, pull)); g.scale(z, z); g.translate(-cx, -cy);
    g.fillStyle = '#1a1510'; g.fillRect(-900, 1440, 3000, 900); g.fillStyle = 'rgba(231,219,195,.10)'; g.fillRect(-900, 1440, 3000, 4);
    const v1 = mix(.02, .97, seg(t, 5.46, 6.0, E.back)), jj = t > 5.9 ? noise(t * 26, 1) * .03 : 0, v2 = .015 + Math.abs(noise(t * 7, 6)) * .035; radio(g, t, { m1: v1, m2: v2, j1: jj, lamp: .35 + .65 * (.5 + .5 * Math.sin(t * 6)), dt: 9, glow: .95 });
    mic(g, 1010, 1090, .86 * 1); g.restore();
    const o1 = 1 - pull; { const d = g.createLinearGradient(0, 0, 0, 640); d.addColorStop(0, `rgba(20,16,12,${.96 * o1})`); d.addColorStop(.75, `rgba(20,16,12,${.82 * o1})`); d.addColorStop(1, 'rgba(20,16,12,0)'); g.fillStyle = d; g.fillRect(0, 0, W, 640); } fade(g, o1 * seg(t, 5.3, 5.5), () => { text(g, '列は、', 84, 270, { f: KF, w: 400, size: 104, fill: SEP, k: 'head' }); at(g, 400, 262, 0, 1, () => text(g, '振り切れても。', 0, 8, { f: KF, w: 400, size: 86, fill: SEP, ls: -4, k: 'head' })); fade(g, seg(t, 5.84, 6.0), () => text(g, '味の針は、動かず。', 84, 430, { f: KF, w: 400, size: 92, fill: SEP, ls: -4, k: 'head' })); });
    const L = ['その列、', '御自分で', '選びましたか。']; L.forEach((s, j) => { const o = { f: KF, w: 400, size: j === 2 ? 118 : 104, fill: SEP, ls: -2, k: 'head' }; chars(g, s, 84, 236 + j * 138, o, i => { const q = seg(t, 6.82 + j * .16 + i * .03, 7.0 + j * .16 + i * .03, E.out3); return { a: q, dy: (1 - q) * 18 }; }); });
  }
  function draw(g, t) {
    if (t < 2.52) s1(g, t); if (t >= 1.86 && t < 5.52) s2(g, t);
    // めくり：原稿が上へ巻き上がって計器が現れる
    if (t >= 5.0) { const k = seg(t, 5.0, 5.5, E.io3), y = mix(H + 60, -260, k); if (k < 1) { g.save(); g.beginPath(); g.rect(0, y, W, H + 400); g.clip(); s3(g, t); g.restore(); const b = g.createLinearGradient(0, y - 110, 0, y + 120); b.addColorStop(0, 'rgba(0,0,0,.0)'); b.addColorStop(.12, '#bfb091'); b.addColorStop(.45, '#fbf2dc'); b.addColorStop(.8, '#cdbf9f'); b.addColorStop(1, '#7c705a'); g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 50; g.shadowOffsetY = 24; g.fillStyle = b; g.fillRect(-10, y - 100, W + 20, 215); g.restore(); } else s3(g, t); }
    subs(g, t);
    // 映写の傷：24 fps、薄く
    const f = Math.floor(t * 12); g.save(); g.globalAlpha = .5; g.drawImage(A.scr, (hash(f) - .5) * 900, (hash(f + 5) - .5) * 700); g.restore();
  }
  STY.film({ id: 'P01-queue', style: 'P01', topic: '行列', D: 8, setup: A.setup, draw });
})();
