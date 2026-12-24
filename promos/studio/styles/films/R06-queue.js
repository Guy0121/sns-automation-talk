/* R06 成長する一枚の思考地図 × 行列（8 秒）　描いた絵は消さない。矢印をたどって移動し、最後に引くと輪になっている
   一、列がある（0–2.1）→ 二、人が見る（2.1–4.1）→ 三、また並ぶ（4.1–6.0）→ 全体（6.0–8.0） */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text } = C, { S, draw, write, pen, person, shop, arc, curve, line, arrow, poly } = INK, INKC = '#253039', BL = '#244B7A', OR = '#D97828', KF = '"Klee One"', YF = '"Yusei Magic"', A = {};
  A.setup = () => {
    A.n1 = [...shop(130, 1240, 280, 380, INKC, 10, 11)]; A.q1 = [0, 1, 2].map(i => person(510 + i * 125, 1240, 250, BL, 11, 20 + i * 5));
    A.a12 = arrow([[860, 800], [1060, 640], [1300, 600], [1470, 690]], OR, 15, 41, 52);
    // 二：大きな目。瞳の中に列が映る
    A.eye = [S(curve([[1500, 1000], [1660, 840], [1880, 790], [2100, 840], [2260, 1000], [2100, 1160], [1880, 1210], [1660, 1160], [1500, 1000]]), INKC, 13, 51), S(arc(1880, 1000, 176, 176), INKC, 12, 52), ...[-2, -1, 0, 1, 2].map(i => S(line(1880 + i * 130, 806 + Math.abs(i) * 26, 1880 + i * 160, 716 + Math.abs(i) * 34), INKC, 11, 53 + i))];
    A.ref = [0, 1, 2].flatMap(i => person(1800 + i * 80, 1090, 170, BL, 8, 70 + i * 4)); A.a23 = arrow([[1980, 1330], [1960, 1520], [1840, 1790], [1690, 1950]], OR, 15, 81, 52);
    // 三：列が伸びる
    A.q3 = [0, 1, 2, 3, 4].map(i => person(860 + i * 130, 2460, 270, i === 4 ? OR : BL, 11, 90 + i * 4)); A.gnd = [S(line(760, 2468, 1500, 2464), INKC, 10, 120)]; A.plus = [S(line(1450, 2180, 1530, 2180), OR, 16, 121), S(line(1490, 2140, 1490, 2220), OR, 16, 122)];
    A.a31 = arrow([[760, 2250], [520, 2090], [390, 1800], [400, 1420]], OR, 15, 131, 52); A.ring = [S(arc(1130, 1500, 330, 200, -2.8, 3.7), OR, 14, 141, 9)];
  };
  const CAM = [[0, 500, 900, 1], [2.02, 520, 890, 1.03], [2.62, 1830, 1000, 1], [4.05, 1850, 1010, 1.03], [4.66, 1130, 2180, 1], [5.95, 1100, 2170, 1.03], [6.75, 1125, 1560, .425], [8, 1125, 1560, .435]];
  const cam = t => { for (let i = 0; i < CAM.length - 1; i++) if (t <= CAM[i + 1][0]) { const a = CAM[i], b = CAM[i + 1], move = Math.abs(a[1] - b[1]) > 200, k = seg(t, a[0], b[0], move ? E.io3 : E.lin); return [1, 2, 3].map(j => mix(a[j], b[j], k)); } return CAM[CAM.length - 1].slice(1); };
  STY.film({ id: 'R06-queue', style: 'R06', topic: '行列', D: 8, setup: A.setup,
    draw(g, t) {
      const [cx, cy, z] = cam(t); g.fillStyle = '#FAF8F3'; g.fillRect(0, 0, W, H); g.save(); g.translate(500, 900); g.scale(z, z); g.translate(-cx, -cy);
      g.fillStyle = 'rgba(36,75,122,.10)'; const sp = 90; for (let y = -9; y < 38; y++) for (let x = -8; x < 32; x++) g.fillRect(x * sp, y * sp, 5, 5);
      let tip = null, tc = INKC; const D = (st, a, b, c = INKC) => { const k = seg(t, a, b, E.lin), r = draw(g, st, k); if (k > 0 && k < 1) { tip = r; tc = c; } }, R = (s, x, y, o, a, b) => { const k = seg(t, a, b, E.lin), r = write(g, s, x, y, o, k); if (k > 0 && k < 1) { tip = r; tc = o.fill; } }, HD = (n, s, x, y, a, b, c = INKC) => { const k = seg(t, a - .1, a + .1, E.back); if (k > 0) at(g, x - 62, y, 0, k, () => { g.fillStyle = OR; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); text(g, n, 0, 0, { f: YF, w: 400, size: 60, fill: '#fff', align: 'center', nolog: 1 }); }); R(s, x + 10, y, { f: YF, w: 400, size: 122, fill: c, k: 'head' }, a, b); };
      // 一
      HD('1', '列がある。', 160, 560, -1.2, .45); const k1 = mix(.45, 1, seg(t, 0, .7, E.lin)); draw(g, A.n1, k1); A.q1.forEach((p, i) => D(p, .5 + i * .36, .84 + i * .36, BL)); D(A.a12, 1.62, 2.16, OR);
      // 二
      HD('2', '人が見る。', 1560, 560, 2.2, 2.68); D(A.eye, 2.3, 3.05); D(A.ref, 3.05, 3.62, BL); if (t > 3.62) { const u = Math.sin((t - 3.6) * 5) * 7; g.strokeStyle = BL; g.lineWidth = 6; g.globalAlpha = .5; g.beginPath(); g.arc(1880, 1000, 150 + u, 0, 7); g.stroke(); g.globalAlpha = 1; } D(A.a23, 3.66, 4.2, OR);
      // 三
      HD('3', 'また並ぶ。', 830, 1950, 4.26, 4.72); D(A.gnd, 4.4, 4.6); A.q3.forEach((p, i) => i < 4 ? draw(g, p, seg(t, 4.44 + i * .1, 4.66 + i * .1, E.lin)) : D(p, 4.96, 5.34, OR)); D(A.plus, 5.34, 5.52, OR); D(A.a31, 5.56, 6.12, OR);
      // 俯瞰：輪の上を橙の点が回り続ける
      const fl = seg(t, 6.5, 6.8); if (fl > 0) { const all = [A.a12[0].p, A.a23[0].p, A.a31[0].p]; for (let j = 0; j < 3; j++) for (let q = 0; q < 3; q++) { const u = ((t * .85 + q / 3) % 1), P = all[j], p = P[Math.min(P.length - 1, Math.floor(u * P.length))]; g.globalAlpha = fl; g.fillStyle = OR; g.beginPath(); g.arc(p[0], p[1], 27, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(p[0], p[1], 12, 0, 7); g.fill(); g.globalAlpha = 1; } }
      R('列は、', 1140, 1400, { f: YF, w: 400, size: 180, fill: INKC, align: 'center', k: 'big' }, 6.62, 6.9); R('列を育てる。', 1140, 1610, { f: YF, w: 400, size: 180, fill: OR, align: 'center', k: 'big' }, 6.9, 7.3);
      D([S(curve([[640, 1740], [1000, 1716], [1340, 1734], [1640, 1710]]), OR, 20, 150, 6)], 7.3, 7.5, OR);
      pen(g, tip, tc, 1 / Math.max(.6, z)); g.restore();
      if (t > 6.7) fade(g, seg(t, 6.9, 7.2), () => text(g, '人の選択を手がかりにする＝社会的証明', 500, 1530, { f: KF, w: 600, size: 44, fill: INKC, align: 'center', k: 'sub' }));
      const SB = [[0, 1.95, '店の前に、列ができている。'], [2.5, 3.95, '通りかかった人の目に入る。'], [4.6, 5.95, 'その人も、列の一部になる。']]; SB.forEach(([a, b, s]) => { if (t < a || t > b) return; fade(g, Math.min(a ? seg(t, a, a + .2) : 1, 1 - seg(t, b - .15, b)), () => text(g, s, 500, 1530, { f: KF, w: 600, size: 50, fill: INKC, align: 'center', k: 'sub' })); });
    } });
})();
