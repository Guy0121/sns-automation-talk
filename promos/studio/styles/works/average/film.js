/* P01-A 人間研究ラジオ「なぜ、自分だけは平均より上だと思うのか」。時刻は全部 S（声）から。場面：同調盤 → 原稿と山 → 計器 → 闇の光 → 難しい芸当 → そろばん → 受信機の全景 → 最初へ */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, chars, vert, mk, rng, hash, noise, step } = C, R = RADIO, { SEP, INK, BR, KF, MF, INKP, BG } = R, V = S.ev, X = S.cut, RUST = '#7d3527', TOP = ['恋愛', '見栄', '後悔', '自惚', '嫉妬'];
  let P; const A = {}, one = k => V[k][0], hd = (size, ls = -4) => ({ f: KF, w: 400, size, fill: SEP, ls, k: 'head' });
  A.setup = () => { R.setup(); P = R.pages({ b: ['九割'], e: ['皆さま'], f: ['今度'], h: ['平均'], g: ['他人'], d: ['見ている'] }); };
  const rise = (g, s, x, y, o, t, t0, d = .05) => chars(g, s, x, y, o, i => { const q = seg(t, t0 + i * d, t0 + i * d + .22, E.out3); return { a: q, dy: (1 - q) * 20 }; });
  const wheel = (g, x, y, r, a = 0, col = INK) => at(g, x, y, a, 1, () => { g.strokeStyle = col; g.lineWidth = r * .2; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.lineWidth = r * .16; g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(0, 0); g.lineTo(0, r); g.stroke(); g.fillStyle = col; g.beginPath(); g.arc(0, 0, r * .28, 0, 7); g.fill(); });
  const needle = t => { const L = one('lock'), D = V.dial_pass, a = [[-.5, -390], [D[0], -304], [D[1], -140], [D[2], 20], [L - .12, 178], [L, 146], [L + .12, 152]]; for (let i = 0; i < a.length - 1; i++) if (t < a[i + 1][0]) return mix(a[i][1], a[i + 1][1], E.io2(clamp((t - a[i][0]) / (a[i + 1][0] - a[i][0])))); return 152; };
  const WY = 868, bell = x => Math.exp(-Math.pow((x - 500) / 205, 2) / 2), GY = 1404;

  // 1 同調盤：針が「自惚」に合い、雑音の波が澄む
  function s1(g, t) {
    const L = one('lock'), k = seg(t, L - .1, L + .2, E.io2), go = seg(t, X[1] - .4, X[1] + .2, E.io3), z = (1 + .05 * seg(t, 0, X[1], E.lin)) * 1.42, nx = needle(t);
    R.room(g); g.save(); g.translate(500, 1200 + go * 900); g.scale(z, z); g.translate(-520, -1236); g.drawImage(R.A.wood, 60, 1080, 900, 700); g.fillStyle = 'rgba(12,8,5,.42)'; g.fillRect(60, 1080, 900, 700); g.fillStyle = '#17110b'; g.fillRect(60, 1072, 900, 10); g.fillStyle = 'rgba(231,219,195,.3)'; g.fillRect(60, 1082, 900, 2);
    at(g, 520, 1236, 0, .84, () => R.dial(g, { nx, top: TOP, lock: [3, seg(t, L - .03, L + .12, E.out3)] })); R.knob(g, 300, 1398, 50, nx * .018); R.knob(g, 706, 1398, 50, -1); g.restore();
    g.save(); g.strokeStyle = SEP; g.lineWidth = 6; g.lineJoin = 'round'; g.shadowColor = 'rgba(231,219,195,.6)'; g.shadowBlur = 14; g.beginPath(); for (let x = -10; x <= W + 10; x += 4) { const y = WY + R.wave(x, t, k) * mix(86, 54, k) * (1 - go * .8); x < -6 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.restore();
    fade(g, 1 - go, () => { g.save(); g.translate(948, WY); g.rotate(Math.PI); R.mic(g, 0, 0, .98); g.restore(); }); fade(g, .5, () => { g.fillStyle = BR; g.fillRect(0, WY - 128, W, 2); g.fillRect(0, WY + 128, W, 2); });
    fade(g, 1 - go, () => { text(g, 'あなたは、', 84, 250, hd(118)); const p = k > 0 ? 1 + .05 * Math.sin(seg(t, L, L + .3, E.lin) * Math.PI) : 1; at(g, 78, 446, 0, p, () => text(g, '平均より上。', 0, 0, hd(152, -8))); g.fillStyle = SEP; g.fillRect(84, 556, 840, 4); text(g, '架空放送　第四回', 84, 614, { f: MF, w: 600, size: 34, fill: '#c9bb9d', k: 'src' }); });
  }

  // 原稿用紙と「みんなの山」。people(t) が人の位置を返す
  const sheet = (g, up, z, fn) => { g.save(); g.translate(0, (1 - up) * H); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 40; g.drawImage(R.A.ms, 0, 0); g.shadowColor = 'transparent'; g.translate(500, 1200); g.scale(z, z); g.translate(-500, -1200); fn(); g.restore(); };
  const hill = (g, t, k, wob) => { g.save(); g.fillStyle = 'rgba(122,84,58,.16)'; g.beginPath(); g.moveTo(-60, GY); for (let x = -60; x <= W + 80; x += 8) g.lineTo(x, GY - bell(x) * 330 * k + Math.sin(x * Math.PI * 2 / 150 - t * 5) * 40 * wob); g.lineTo(W + 80, GY); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); for (let x = -60; x <= W + 80; x += 6) { const y = GY - bell(x) * 330 * k + Math.sin(x * Math.PI * 2 / 150 - t * 5) * 40 * wob; x < -56 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.fillRect(-60, GY, W + 200, 6); g.restore(); };
  const mid = (g, k) => { if (k <= 0) return; g.save(); g.strokeStyle = RUST; g.lineWidth = 6; g.setLineDash([18, 14]); g.beginPath(); g.moveTo(500, GY); g.lineTo(500, GY - 400 * k); g.stroke(); g.restore(); fade(g, k, () => { g.fillStyle = RUST; g.fillRect(410, GY - 462, 180, 60); text(g, '真ん中', 500, GY - 431, { f: KF, w: 400, size: 44, fill: SEP, align: 'center', k: 'lab' }); }); };
  const slot = i => i === 0 ? 300 : 560 + (i - 1) * 31;                      // 0 番だけが「下」
  function person(g, i, x, t, moving, h = 232, lift = 0, car = true) { at(g, x, GY + 2 - lift, 0, [h, h], () => FIG.figure(g, FIG.CAST[(i * 3 + 4) % 8], { paint: INKP, walk: step(t, 18) * 11 + i, amp: moving ? .8 : 0, arm: 'cross' })); if (car) wheel(g, x + h * .16, GY - lift - h * .60, h * .085, moving ? Math.sin(t * 9 + i) * .5 : .1, '#3a2a1d'); }
  function s2(g, t) {
    const [p0, p1] = V.page[0], up = seg(t, p0, p1, E.io3); sheet(g, up, 1 + .035 * seg(t, X[1], X[2], E.lin), () => {
      const k = seg(t, X[1] + .1, X[1] + .7, E.io3); hill(g, t, k, 1 - k); mid(g, seg(t, X[1] + .5, X[1] + .85, E.out3));
      for (let i = 14; i >= 0; i--) { const [a, b] = V.walk[i === 0 ? 14 : i - 1], q = seg(step(t, 18), a, b, E.out2); if (q <= 0) continue; fade(g, clamp(q * 5), () => person(g, i, mix(-90, slot(i), q), t, q < 1)); }
      const bx = (x, w, y, h) => { g.fillStyle = 'rgba(231,219,195,.9)'; g.fillRect(x, y, w, h); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(x, y, w, h); }; const pr = (t0, d) => i => { const q = seg(t, t0 + i * d, t0 + i * d + .09, E.in2); return { a: q, s: mix(1.5, 1, q) }; };
      bx(816, 200, 158, 690); vert(g, '運転の腕前', 896, 216, { f: KF, w: 400, size: 112, ls: 16, fill: INK, k: 'head' }, pr(X[1] + .22, .1));
      const T0 = one('big'), q = seg(t, T0, T0 + .12, E.in3); if (q > 0) { const s = mix(1.7, 1, q); at(g, 420, 420, -.03, s, () => fade(g, q, () => { text(g, '九割超が', 0, -96, { f: KF, w: 400, size: 96, fill: INK, align: 'center', k: 'head' }); text(g, '「私は上」', 0, 62, { f: KF, w: 400, size: 150, fill: RUST, align: 'center', ls: -14, k: 'head' }); })); }
      fade(g, seg(t, T0 + .4, T0 + .7), () => { text(g, '真ん中より上だと答えた学生', 84, 640, { f: MF, w: 600, size: 34, fill: '#4b4032', k: 'src' }); text(g, 'アメリカ 93%　スウェーデン 69%', 84, 694, { f: MF, w: 600, size: 38, fill: INK, k: 'src' }); text(g, 'Svenson (1981)　図は模式図', 84, 746, { f: MF, w: 600, size: 30, fill: '#5b5142', k: 'src' }); });
    });
  }

  // 3 計器：九割が「上」と言い、席は半分しかない
  function s3(g, t) {
    const [a, b] = V.needle[0], M = one('needle_max'), v1 = mix(.03, .95, seg(t, a, M, E.back)), jj = t > M ? noise(t * 26, 1) * .035 : 0, v2 = mix(.03, .5, seg(t, X[2] + .1, X[2] + .7, E.back)) + noise(t * 5, 6) * .006, z = 1.46 + .05 * seg(t, X[2], X[3], E.lin), off = seg(t, X[3] - .12, X[3], E.in2);
    R.room(g); g.save(); g.translate(500, 1000); g.scale(z, z); g.translate(-520, -1000); const sh = t > M && t < M + .25 ? (hash(Math.floor(t * 60)) - .5) * 8 : 0; g.translate(sh, 0); R.radio(g, { m1: v1, m2: v2, j1: jj, l1: '「上」の声', l2: '上の席', lamp: .35 + .65 * (.5 + .5 * Math.sin(t * 9)), dial: { nx: 152, top: TOP, lock: [3, 1], glow: .95 } }); g.restore();
    const d = g.createLinearGradient(0, 0, 0, 660); d.addColorStop(0, 'rgba(20,16,12,.96)'); d.addColorStop(.78, 'rgba(20,16,12,.82)'); d.addColorStop(1, 'rgba(20,16,12,0)'); g.fillStyle = d; g.fillRect(0, 0, W, 660);
    rise(g, '席は、半分しか', 84, 262, hd(112), t, X[2] + .12, .035); rise(g, 'ございません。', 84, 420, hd(112), t, T9('九割'), .035);
    const s = one('seal'), q = seg(t, s - .09, s, E.in3); if (q > 0) at(g, 776, 700, .1, mix(2, 1, q), () => { g.globalAlpha = q * .95; g.fillStyle = 'rgba(231,219,195,.94)'; g.fillRect(-124, -124, 248, 248); g.strokeStyle = '#a03a28'; g.lineWidth = 11; g.strokeRect(-110, -110, 220, 220); vert(g, '勘定', 54, -98, { f: KF, w: 400, size: 92, fill: '#a03a28', nolog: 1 }); vert(g, '不合', -52, -98, { f: KF, w: 400, size: 92, fill: '#a03a28', nolog: 1 }); });
    if (off > 0) { g.fillStyle = `rgba(10,8,6,${off})`; g.fillRect(-10, -10, W + 20, H + 20); }
  }
  const T9 = w => S.kw('c', w);

  // 4 闇：自分だけを照らす → 灯りがつくと、全員が同じ台の上
  const cone = (g, x, y, w, a) => { if (a <= 0) return; const b = g.createLinearGradient(0, 300, 0, y); b.addColorStop(0, `rgba(255,236,196,${.55 * a})`); b.addColorStop(1, `rgba(255,236,196,${.10 * a})`); g.save(); g.fillStyle = b; g.beginPath(); g.moveTo(x - 26, 250); g.lineTo(x + 26, 250); g.lineTo(x + w, y); g.lineTo(x - w, y); g.closePath(); g.fill(); g.fillStyle = `rgba(255,236,196,${.42 * a})`; g.beginPath(); g.ellipse(x, y, w, w * .16, 0, 0, 7); g.fill(); g.restore(); };
  function s4(g, t) {
    const F = 1440, sp = seg(t, one('spot') - .04, one('spot') + .06, E.out3), up = seg(t, ...V.podium[0], E.back), L = V.lights, lit = i => seg(t, L[i], L[i] + .1, E.out3), z = mix(1.16, 1, seg(t, L[0] - .2, L[0] + .7, E.io3)), dim = seg(t, X[4] - .05, X[4] + .4);
    const b = g.createLinearGradient(0, 0, 0, H); b.addColorStop(0, '#0e0b08'); b.addColorStop(1, '#241c15'); g.fillStyle = b; g.fillRect(0, 0, W, H); g.save(); g.translate(500, 1200); g.scale(z, z); g.translate(-500, -1200); g.fillStyle = '#17110c'; g.fillRect(-300, F, 1700, 900);
    const who = [[96, 1], [262, 3], [738, 2], [904, 6]], box = (x, h, on, w = 80) => { g.fillStyle = on > .5 ? '#6b543d' : '#1d1610'; g.fillRect(x - w, F - h, w * 2, h + 10); if (on > .5) { g.fillStyle = '#a3947a'; g.fillRect(x - w, F - h, w * 2, 8); text(g, '上', x, F - h / 2 + 6, { f: KF, w: 400, size: 58, fill: SEP, align: 'center', nolog: 1 }); } };
    who.forEach(([x, c], i) => { const on = lit(i), hh = 104 * on; cone(g, x, F - hh, 112, on * .8); box(x, hh || 1, on, 74); at(g, x, F - hh, 0, [x > 500 ? -452 : 452, 452], () => FIG.figure(g, FIG.CAST[c], { paint: on > .3 ? p => INKP(p) === INK ? '#3b2f24' : INKP(p) : p => p === 'eye' || p === 'line' ? null : '#2b2219', arm: 'cross' })); if (on > .3) wheel(g, x + (x > 500 ? -1 : 1) * 74, F - hh - 270, 42, Math.sin(t * 3 + i) * .3, '#15110d'); });
    const hx = 500, hh = 104 * up; cone(g, hx, F - hh, 170, sp); if (up > 0) box(hx, hh, 1, 96); at(g, hx, F - hh, 0, [560, 560], () => FIG.figure(g, FIG.CAST[4], { paint: sp > .3 ? p => ({ skin: '#e9d9b8', skinD: '#a5906e', ear: '#cfbd98', top: '#5a4632', topD: '#3d2f21', arm: '#6b543d', leg: '#33281d', legD: '#251c14', hair: '#17120d', shoe: '#0d0a07', eye: '#17120d', line: 'rgba(231,219,195,.6)', bag: '#2a2018' }[p] || '#33281d') : p => p === 'eye' || p === 'line' ? null : '#1b1510', arm: t > one('wheel') ? 'cross' : 'hang', tilt: t > one('podium' in V ? 'wheel' : 'spot') ? -.12 : .22 }));
    const wq = seg(t, one('wheel') - .02, one('wheel') + .16, E.back2 || E.back); if (wq > 0) wheel(g, hx + 92, F - hh - 336, 56 * wq, Math.sin(t * 4) * .35, '#d9ccb0'); g.restore();
    const sw = seg(t, L[0] - .05, L[0] + .1); fade(g, (1 - sw), () => { rise(g, '見ているのは、', 84, 262, hd(108), t, X[3] + .1, .04); rise(g, '自分だけ。', 84, 436, hd(168, -8), t, S.kw('d', 'ご自分'), .05); });
    fade(g, sw, () => { rise(g, 'みんなも、', 84, 262, hd(118), t, L[0], .04); rise(g, '運転できる。', 84, 436, hd(146, -6), t, L[0] + .25, .04); });
  }

  // 5 難しい芸当：同じ人たちが、こんどは「下」へ雪崩れ込む
  function s5(g, t) {
    const [p0, p1] = V.page[1], up = seg(t, p0, p1, E.io3), D = V.drop, [a, b] = V.slide[0]; sheet(g, up, 1 + .035 * seg(t, X[4], X[5], E.lin), () => {
      hill(g, t, 1, 0); mid(g, 1);
      for (let i = 14; i >= 0; i--) { const d = hash(i + 4) * .22, q = seg(step(t, 18), a + d, b + d, E.io2), x = mix(slot(i), 1000 - slot(i), q), mv = q > 0 && q < 1; g.save(); if (i) { g.translate(x, 0); g.scale(-1, 1); g.translate(-x, 0); } person(g, i, x, t, mv, 232, mv ? Math.abs(Math.sin(q * 9)) * 12 : 0, false); g.restore(); }
      const jx = 330, jy = 906, fail = seg(t, D[0], D[0] + .2); at(g, jx, jy, Math.sin(t * 7) * .02 * (1 - fail), [330, 330], () => FIG.figure(g, FIG.CAST[2], { paint: INKP, arm: fail > .5 ? 'hang' : 'point', tilt: fail > .5 ? .3 : -.35 })); g.fillStyle = INK; g.fillRect(150, jy + 12, 380, 6);
      for (let i = 0; i < 5; i++) { const ph = (t * 1.15 + i / 5) % 1, x0 = jx + 40 + Math.cos(ph * 6.283) * 150, y0 = jy - 430 - Math.sin(ph * 6.283) * 150, f = clamp((t - D[i]) / .42), hx = mix(x0, 190 + i * 74, clamp((t - D[i]) / .3)), y = t < D[i] ? y0 : Math.min(jy - 14, y0 + f * f * 560), bo = t > D[i] + .42 ? Math.abs(Math.sin((t - D[i] - .42) * 12)) * 60 * Math.exp(-(t - D[i] - .42) * 6) : 0; g.fillStyle = i % 2 ? RUST : INK; g.beginPath(); g.arc(t < D[i] ? x0 : hx, y - bo, 26, 0, 7); g.fill(); g.fillStyle = 'rgba(231,219,195,.5)'; g.beginPath(); g.arc((t < D[i] ? x0 : hx) - 8, y - bo - 9, 7, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(231,219,195,.9)'; g.fillRect(816, 200, 158, 690); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(816, 200, 158, 690); vert(g, '難しい芸当', 896, 216, { f: KF, w: 400, size: 112, ls: 16, fill: INK, k: 'head' }, i => { const q = seg(t, X[4] + .2 + i * .1, X[4] + .3 + i * .1, E.in2); return { a: q, s: mix(1.5, 1, q) }; });
      const l = one('low'), q = seg(t, l - .08, l, E.in3); if (q > 0) at(g, 690, 420, 0, mix(1.6, 1, q), () => fade(g, q, () => vert(g, '私は下', 0, -190, { f: KF, w: 400, size: 124, ls: 8, fill: RUST, k: 'head' })));
      text(g, 'Kruger (1999)、再現 2022　図は模式図', 84, 1482, { f: MF, w: 600, size: 30, fill: '#5b5142', k: 'src' });
    });
  }

  // 6 そろばん：自分の列だけ置かれ、他人の列は手つかず → 忘れていた珠が、順に上がる
  function s6(g, t) {
    const B = V.bead, ans = one('answer'), z = 1 + .04 * seg(t, X[5], X[6], E.lin), X0 = 70, Y0 = 800, BW = 860, BH = 640, by = Y0 + 176; g.save(); R.room(g); g.translate(500, 1120); g.scale(z, z); g.translate(-500, -1120);
    g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 50; g.shadowOffsetY = 24; g.drawImage(R.A.wood, 0, 100, 800, 600, X0 - 34, Y0 - 34, BW + 68, BH + 68); g.shadowColor = 'transparent'; g.fillStyle = '#17110b'; g.fillRect(X0, Y0, BW, BH); g.drawImage(R.A.sep, 0, 0, BW, BH, X0 + 6, Y0 + 6, BW - 12, BH - 12); g.fillStyle = 'rgba(60,42,26,.30)'; g.fillRect(X0 + 6, Y0 + 6, BW - 12, BH - 12);
    const hi = seg(t, ans, ans + .3); for (let c = 0; c < 9; c++) {
      const x = X0 + 62 + c * 92, me = c === 0, on = me ? seg(t, X[5] + .25, X[5] + .45, E.out3) : seg(t, B[c - 1] - .03, B[c - 1] + .07, E.out3), dim = me || on > .5 ? 1 : mix(.42, .75, hi); if (me || hi > 0) { g.fillStyle = me ? `rgba(255,236,196,${.5 * (1 - .4 * hi)})` : `rgba(255,236,196,${.42 * hi * (on > .5 ? 1 : .5 + .5 * Math.sin(t * 12 + c))})`; g.fillRect(x - 43, Y0 + 6, 86, BH - 12); }
      g.fillStyle = '#4a3521'; g.fillRect(x - 5, Y0 + 6, 10, BH - 12); const bead = (y) => { g.save(); g.globalAlpha *= dim; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 3, y + 8, 41, 34, 0, 0, 7); g.fill(); const q = g.createLinearGradient(0, y - 36, 0, y + 36); q.addColorStop(0, '#8a5a36'); q.addColorStop(.45, '#5b3520'); q.addColorStop(1, '#2a170c'); g.fillStyle = q; g.beginPath(); g.moveTo(x - 41, y); g.lineTo(x - 17, y - 35); g.lineTo(x + 17, y - 35); g.lineTo(x + 41, y); g.lineTo(x + 17, y + 35); g.lineTo(x - 17, y + 35); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,220,170,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 36, y - 2); g.lineTo(x + 36, y - 2); g.stroke(); g.restore(); };
      bead(mix(Y0 + 48, by - 44, on)); for (let k = 0; k < 4; k++) bead(mix(by + 172 + k * 76, by + 52 + k * 76, on)); }
    g.drawImage(R.A.wood, 100, 40, 700, 30, X0, by - 12, BW, 26); const tag = (s, x, w, c) => { g.fillStyle = c; g.fillRect(x, Y0 - 112, w, 66); text(g, s, x + w / 2, Y0 - 78, { f: KF, w: 400, size: 46, fill: SEP, align: 'center', k: 'lab' }); }; tag('自分', X0 + 6, 118, '#6e3a2c'); fade(g, .35 + .65 * hi, () => tag('他　　　　　人', X0 + 150, BW - 156, '#3b2c1f')); g.restore();
    text(g, '答え', 84, 210, { f: KF, w: 400, size: 64, fill: '#c9bb9d', k: 'head' }); const st = one('strike'), sq = seg(t, st, st + .22, E.io2), o = hd(118); fade(g, 1 - seg(t, ans - .12, ans), () => { text(g, '自惚れ', 84, 370, Object.assign({}, o, { fill: '#b8a98a' })); g.fillStyle = '#b8462f'; g.fillRect(70, 366, 392 * sq, 14); });
    rise(g, '他人の、', 84, 340, hd(112), t, ans, .05); rise(g, '数え忘れ。', 84, 510, hd(166, -8), t, B[0], .05);
  }

  // 7 全景：放送は、聴いている本人へ戻る
  function s7(g, t) {
    const [a, b] = V.pull[0], q = seg(t, a, b, E.io3), z = mix(1.75, .92, q) * (1 + .03 * seg(t, b, S.D, E.lin)), cy = mix(1236, 1010, q); R.room(g); g.save(); g.translate(500, mix(1100, 1010, q)); g.scale(z, z); g.translate(-mix(520, 560, q), -cy); g.fillStyle = '#1a1510'; g.fillRect(-900, 1440, 3000, 900); g.fillStyle = 'rgba(231,219,195,.10)'; g.fillRect(-900, 1440, 3000, 4);
    R.radio(g, { m1: .95 + noise(t * 20, 2) * .02, m2: .5, l1: '「上」の声', l2: '上の席', lamp: .35 + .65 * (.5 + .5 * Math.sin(t * 6)), dial: { nx: 152 + noise(t * 3, 9) * 3, top: TOP, lock: [3, 1], glow: .95 } }); R.mic(g, 1010, 1090, .86); g.restore();
    fade(g, seg(t, a + .3, a + .6) * (1 - seg(t, S.D - .5, S.D - .3)), () => text(g, 'お聴きの、あなたは', 84, 250, hd(88))); const l = one('line2'); fade(g, seg(t, l - .04, l + .06), () => at(g, 78, 446, 0, 1 + .07 * Math.sin(seg(t, l, l + .3, E.lin) * Math.PI), () => text(g, '平均より上。', 0, 0, hd(152, -8))));
  }

  function draw(g, t) {
    const c2 = V.curl[0], c5 = V.curl[1];
    if (t < X[1] + .25) s1(g, t); if (t >= V.page[0][0] && t < c2[1]) s2(g, t); if (t >= c2[0] && t < X[3]) { const k = seg(t, ...c2, E.io3); k < 1 ? R.curl(g, k, () => s3(g, t)) : s3(g, t); }
    if (t >= X[3] && t < V.page[1][1]) s4(g, t); if (t >= V.page[1][0] && t < c5[1]) s5(g, t); if (t >= c5[0] && t < X[6] + .02) { const k = seg(t, ...c5, E.io3); k < 1 ? R.curl(g, k, () => s6(g, t)) : s6(g, t); }
    if (t >= X[6]) { s7(g, t); fade(g, 1 - seg(t, X[6], X[6] + .14), () => { g.fillStyle = '#0e0b08'; g.fillRect(0, 0, W, H); }); }
    const lp = seg(t, S.D - .3, S.D - .03, E.io2); if (lp > 0) fade(g, lp, () => s1(g, t - S.D));                      // 最初の絵へ溶けて戻る
    R.subs(g, t, P); R.scratches(g, t);
  }
  STY.film({ id: 'w-average', style: 'P01', topic: '平均より上', D: S.D, setup: A.setup, draw });
})();
