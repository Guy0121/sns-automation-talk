/* A05-A「なぜ、三日坊主になるのか」。白い板に、しゃべりながら描く。時刻は全部 S（声）から。
   1 三日ぶんの印 → 六十六のます　2 食べる・飲む・動く → 数の線の上の 18 日と 254 日　3 慣れの曲線、三日目はここ　4 七日のうち一日さぼり → 次の日にもう一回　5 朝ごはん → きっかけ → 新しいこと */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text } = C, B = BOARD, { BL, K, OR, GN, o, wr, ln, box, tick, cross, apple, glass, runner, toast, S: ST, arc, curve, line, poly, arrow, person } = B, V = S.ev, X = S.cut, one = k => V[k][0], kw = S.kw, src = (g, s, t, a, y = 1500) => fade(g, seg(t, a, a + .3), () => text(g, s, 90, y, o(31, '#5b6670', 'src'))); let P; const A = {};
  // 1 ます目
  const N = 78, BX = i => [72 + (i % 11) * N, 600 + Math.floor(i / 11) * N];
  function s1(g, t) {
    wr(g, '3日坊主は、', 90, 226, 112, K, t, -.35, .5); wr(g, '当たり前。', 90, 376, 150, OR, t, one('atari') - .3, .5); const [a, z] = V.grid[0], n = t < a ? 3 : 3 + 63 * seg(t, a, z - .1, E.io2), zm = mix(3.3, 1, seg(t, a - .38, a + .05, E.io3)); g.save(); g.translate(mix(72, 90, (zm - 1) / 2.3), mix(600, 560, (zm - 1) / 2.3)); g.scale(zm, zm); g.translate(-72, -600);
    for (let i = 0; i < 66; i++) { const [x, y] = BX(i), k = clamp(n - i); if (k > 0) INK.draw(g, [box(x, y, 66, i < 3 ? K : '#8b98a5', i < 3 ? 8 : 5, i)], k); } if (n > 3 && n < 66) { const [x, y] = BX(Math.floor(n)); g.save(); B.ln(g, [ST(line(x, y, x + 40, y + 40), 'rgba(0,0,0,0)', 1, 1)], t, a, z - a + .01, K); g.restore(); } V.day3.forEach((d, i) => ln(g, [tick(...BX(i), 66, OR, 9, i)], t, d, .14, OR)); g.restore();
    if (t < a - .3) { fade(g, 1 - seg(t, a - .42, a - .3), () => { ln(g, arrow([[560, 1000], [640, 960], [700, 840]], BL, 13, 5, 40), t, .72, .25, BL); wr(g, 'ここで、やめがち。', 130, 1090, 96, BL, t, .95, .45, { k: 'lab' }); }); } const e = one('n66'); wr(g, '習慣になるまで', 90, 1160, 64, K, t, kw('a', '真ん中') - .1, .4, { k: 'lab' }); wr(g, '66日', 90, 1310, 210, OR, t, e - .05, .4, { k: 'num' }); wr(g, '（真ん中の人）', 540, 1350, 54, K, t, e + .4, .3, { k: 'lab' }); ln(g, [ST(arc(...BX(65).map(v => v + 33), 58, 56, -2, 4.6), OR, 10, 7)], t, e + .3, .25, OR);
  }
  // 2 研究と、数の線
  const DX = d => 90 + d * 3.2, LY = 1210;
  function s2(g, t) {
    const c0 = S.t.c - .1; if (t < c0) { wr(g, '毎日ひとつ、', 90, 226, 112, K, t, X[1] + .1, .4); wr(g, '続けた研究。', 90, 376, 130, BL, t, kw('b', '続けて') - .1, .5); } else { const l = kw('c', '遅い') - .08; if (t < l) { wr(g, '早い人は、', 90, 226, 112, K, t, c0, .3); wr(g, '18日。', 90, 376, 150, GN, t, one('d18') - .1, .3); } else { wr(g, '遅い人は、', 90, 226, 112, K, t, l, .3); wr(g, '254日。', 90, 376, 150, OR, t, kw('c', '二百') - .05, .4); } }
    [[190, '食べる', apple(190, 650, 88)], [500, '飲む', glass(500, 650, 88)], [810, '動く', runner(810, 660, 98)]].forEach(([x, s, q], i) => { const [a, z] = V.icon[i]; ln(g, q, t, a, z - a, i === 1 ? K : i ? BL : OR); wr(g, s, x, 830, 58, K, t, z - .05, .16, { align: 'center', k: 'lab' }); }); src(g, '96人が12週間。よく合った39人の計算（2010 ロンドンの大学）', t, X[1] + .6);
    const [l0, l1] = V.line[0]; ln(g, [ST(line(DX(0), LY, DX(254) + 14, LY), K, 11, 3)], t, l0, l1 - l0); const m = (d, s, a, col, h) => { ln(g, [ST(line(DX(d), LY - 26, DX(d), LY + 26), col, 12, d)], t, a - .1, .1, col); ln(g, person(DX(d), LY - 40, h, col, 9, d), t, a - .06, .28, col); wr(g, s, DX(d), LY + 76, 58, col, t, a + .16, .2, { align: 'center', k: 'num' }); };
    if (t > l1) { m(18, '18日', one('d18'), GN, 190); const [d0, d1] = V.d254[0]; ln(g, arrow([[DX(18) + 60, LY - 130], [480, LY - 250], [DX(254) - 70, LY - 150]], OR, 11, 9, 34), t, d0, d1 - d0, OR); m(254, '254日', d1, OR, 190); fade(g, seg(t, d1 + .3, d1 + .5), () => { INK.draw(g, [ST(line(DX(66), LY - 22, DX(66), LY + 22), K, 9, 66)], 1); text(g, '66日', DX(66) + 6, LY + 76, Object.assign(o(50, K, 'num'), { align: 'center' })); }); }
  }
  // 3 慣れの曲線（95% に 66 日で届く形）
  const OX = 150, OY = 1290, CX = d => OX + d / 90 * 740, CY = d => OY - 620 * (1 - Math.exp(-d / 22)), CV = Array.from({ length: 91 }, (_, d) => [CX(d), CY(d)]);
  function s3(g, t) {
    const [a, z] = V.axis[0], [c0, c1] = V.curve[0], h = one('here'), an = one('ans'), e = S.t.e - .1; if (t < e) { wr(g, 'やるたびに、', 90, 226, 112, K, t, X[2] + .1, .35); wr(g, '考えずにできる。', 90, 376, 112, GN, t, kw('d', '考え') - .1, .6); } else { wr(g, '3日では、', 90, 226, 112, K, t, h - .1, .3); wr(g, '体がまだ覚えない。', 90, 376, 100, OR, t, an - .1, .6); }
    ln(g, [ST(poly([OX, 610], [OX, OY], [910, OY]), K, 11, 2)], t, a, z - a); wr(g, 'くり返した日数 →', 520, OY + 66, 50, K, t, z, .25, { k: 'lab' }); if (t > z + .15) { g.save(); g.translate(96, 1080); g.rotate(-Math.PI / 2); wr(g, '慣れの強さ →', 0, 0, 50, K, t, z + .2, .25, { k: 'lab' }); g.restore(); }
    ln(g, [Object.assign(ST(CV, GN, 15, 4, 2))], t, c0, c1 - c0, GN); const u = seg(t, c0, c1, E.lin); if (u > 0) { let L = 0, T = 0; const seglen = CV.slice(1).map((p, i) => Math.hypot(p[0] - CV[i][0], p[1] - CV[i][1])); T = seglen.reduce((x, y) => x + y, 0); let i = 0; while (i < 89 && L + seglen[i] < T * u) L += seglen[i++]; const p = CV[i]; if (u >= 1) INK.draw(g, person(p[0] - 30, p[1] - 14, 190, GN, 10, 40), 1); }
    if (t > c1) { g.save(); g.setLineDash([16, 14]); g.strokeStyle = '#8b98a5'; g.lineWidth = 5; g.globalAlpha = seg(t, c1, c1 + .2); g.beginPath(); g.moveTo(CX(66), OY); g.lineTo(CX(66), CY(66)); g.stroke(); g.restore(); fade(g, seg(t, c1, c1 + .2), () => text(g, '66日', CX(66), OY - 330, Object.assign(o(56, K, 'num'), { align: 'left' }))); }
    if (t > h - .1) { ln(g, [ST(arc(CX(3), CY(3), 42, 42, -2, 4.6), OR, 12, 6)], t, h - .05, .22, OR); ln(g, arrow([[CX(3) + 190, CY(3) - 60], [CX(3) + 120, CY(3) - 70], [CX(3) + 58, CY(3) - 24]], OR, 11, 8, 30), t, h + .2, .2, OR); wr(g, '3日目は、ここ', CX(3) + 200, CY(3) - 54, 52, OR, t, h + .4, .4, { k: 'lab' }); }
    src(g, '図は模式図', t, z);
  }
  // 4 一日さぼり
  const Q = 118, RX = i => 74 + i * 124, RY = 700;
  function s4(g, t) {
    const ms = one('miss'), ok = one('ok'), ag = one('again'), gg = S.t.g - .1; if (t < gg) { wr(g, '1日さぼっても、', 90, 226, 112, K, t, X[3] + .05, .5); wr(g, 'ほぼ影響なし！', 90, 376, 124, GN, t, ok - .05, .5); } else { wr(g, '次の日に、', 90, 226, 112, K, t, gg, .3); wr(g, 'もう1回。', 90, 376, 150, OR, t, ag - .15, .4); }
    for (let i = 0; i < 7; i++) { ln(g, [box(RX(i), RY, Q - 8, K, 8, i)], t, X[3] + .05 + i * .05, .1); text(g, (i + 1) + '日', RX(i) + 55, RY - 40, Object.assign(o(38, '#5b6670', 'num'), { align: 'center' })); } V.row.forEach((a, i) => ln(g, [tick(RX(i), RY, Q - 8, OR, 14, i)], t, a, .12, OR)); ln(g, cross(RX(3), RY, Q - 8, BL, 14, 3), t, ms, .2, BL); wr(g, 'さぼり', RX(3) + 55, RY + 170, 56, BL, t, ms + .2, .2, { align: 'center', k: 'lab' });
    ln(g, [ST(poly([130, 1000], [130, 1380], [900, 1380]), K, 9, 2)], t, X[3] + .4, .3); const f = d => 1380 - 330 * (1 - Math.exp(-d / 2.6)), CA = Array.from({ length: 71 }, (_, i) => [130 + i * 10.6, f(i / 10)]), CB = CA.map(([x, y], i) => [x, y + (i > 30 ? 26 * Math.exp(-Math.pow((i - 38) / 7, 2)) + 8 : 0)]); ln(g, [ST(CB, GN, 13, 4, 1.5)], t, ok - .1, .5, GN); g.save(); g.setLineDash([14, 14]); g.strokeStyle = '#b7c0c9'; g.lineWidth = 6; g.globalAlpha = seg(t, ok + .4, ok + .6); g.beginPath(); CA.forEach((p, i) => i ? g.lineTo(p[0], p[1] - 14) : g.moveTo(p[0], p[1] - 14)); g.stroke(); g.restore(); wr(g, '慣れの線は、ほぼそのまま', 330, 1300, 52, GN, t, ok + .45, .35, { k: 'lab' }); src(g, '図は模式図', t, X[3] + .6);
    ln(g, arrow([[RX(3) + 60, RY - 70], [RX(3) + 124, RY - 124], [RX(4) + 50, RY - 66]], OR, 12, 9, 32), t, gg + .1, .25, OR); [ag, ...V.rest.slice(0, 2)].forEach((a, i) => ln(g, [tick(RX(4 + i), RY, Q - 8, OR, 14, 10 + i)], t, a, .12, OR));
  }
  // 5 きっかけ
  function s5(g, t) {
    const [a, z] = V.toast[0], [l0, l1] = V.link[0], q = one('cue'), e = one('last'); wr(g, 'コツは、', 90, 226, 112, K, t, X[4] + .05, .3); wr(g, 'きっかけを決める。', 90, 376, 104, OR, t, q - .1, .6); ln(g, toast(230, 800, 140), t, a, z - a); [0, 1, 2].forEach(i => ln(g, [ST(curve([[170 + i * 60, 640], [186 + i * 60, 610], [160 + i * 60, 580], [178 + i * 60, 548]]), '#8b98a5', 8, i)], t, z + i * .05, .12)); wr(g, '朝ごはんの', 230, 1010, 60, K, t, z - .1, .25, { align: 'center', k: 'lab' }); wr(g, 'あと', 230, 1084, 60, K, t, z + .15, .12, { align: 'center', k: 'lab' });
    ln(g, arrow([[400, 800], [500, 750], [600, 800]], OR, 16, 5, 50), t, l0, Math.max(.2, Math.min(.5, l1 - l0)), OR); ln(g, glass(770, 800, 120), t, l1, .4); wr(g, '新しいこと', 770, 1010, 60, K, t, l1 + .35, .25, { align: 'center', k: 'lab' }); [0, 1, 2, 3, 4, 5, 6].forEach(i => ln(g, [box(RX(i), 1210, Q - 8, i ? '#b7c0c9' : K, i ? 6 : 8, i)], t, q + .35 + i * .04, .08)); fade(g, seg(t, q + .4, q + .6), () => text(g, '1日目', RX(0) + 55, 1172, Object.assign(o(38, '#5b6670', 'num'), { align: 'center' }))); ln(g, [tick(RX(0), 1210, Q - 8, OR, 15, 1)], t, e, .16, OR);
  }
  const SC = [s1, s2, s3, s4, s5];
  STY.film({ id: 'w-mikka', style: 'A05', topic: '三日坊主', D: S.D, setup: () => { P = RADIO.pages({ a: ['習慣'], c: ['遅い'], d: ['考え'], e: ['まだ'], g: ['もう一回'], h: ['きっかけ'] }); }, draw(g, t) {
    B.begin(); B.bg(g); let i = 0; while (i < 4 && t >= X[i + 1]) i++; const k = i ? seg(t, X[i] - .02, X[i] + .26, E.io3) : 1; if (k < 1) { g.save(); g.translate(-k * 1100, 0); SC[i - 1](g, X[i] - .001); g.restore(); B.begin(); } g.save(); g.translate((1 - k) * 1100, 0); SC[i](g, t); g.restore(); B.pen(g);
    P.forEach(({ s, t0, t1 }) => { if (t < t0 || t > t1) return; text(g, s, 500, 1610, { f: B.F, w: 400, size: Math.min(46, 880 / [...s].length), fill: K, align: 'center', k: 'sub' }); });
  } });
})();
