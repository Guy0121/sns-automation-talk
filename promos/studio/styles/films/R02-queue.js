/* R02 あなたが被験者 × 行列（8 秒）　状態は step(state) だけで決まる仮想モデル（実測ではない）
   0.0 二択を出し、考える間 → 2.0 規則「前の人が見える」で 12 人が選ぶ → 4.5 「口コミも見える」を足して同じ 12 人でやり直す → 6.6 二つの結果を並べる */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, rng, rr } = C, BG = '#F8F4EB', TL = '#168F91', CO = '#E76C5E', INK = '#20242D', F = '"Zen Maru Gothic"', M = 12;
  // 純粋関数：前の人の数だけを見る／口コミ（一人ずつ別の手がかり）も見る
  const next = (s, i, info) => { const u = (i * .618034 + .35) % 1, v = i % 2, pb = (s.b + .6) ** 2 / ((s.a + .6) ** 2 + (s.b + .6) ** 2), p = info ? .2 * pb + .8 * (v ? .1 : .9) : pb; return u < p ? { a: s.a, b: s.b + 1, w: [...s.w, 1] } : { a: s.a + 1, b: s.b, w: [...s.w, 0] }; };
  const simu = info => { let s = { a: 0, b: 3, w: [] }; const H = [s]; for (let i = 0; i < M; i++) { s = next(s, i, info); H.push(s); } return H; }, R1 = simu(false), R2 = simu(true);
  const slot = (side, k) => [(side ? 736 : 264) + ((k % 5) - 2) * 78, 1006 + Math.floor(k / 5) * 122];
  function shop(g, x, y, s, col, lab, t) { at(g, x, y, 0, s, () => { g.fillStyle = 'rgba(32,36,45,.10)'; rr(g, -196, -178, 404, 396, 44); g.fill(); g.fillStyle = '#fff'; rr(g, -202, -190, 404, 396, 44); g.fill(); g.strokeStyle = col; g.lineWidth = 9; g.stroke(); g.fillStyle = col; rr(g, -126, -70, 252, 178, 14); g.fill(); g.fillStyle = '#fff'; rr(g, -40, -12, 80, 120, 8); g.fill(); rr(g, -104, -8, 48, 52, 6); g.fill(); rr(g, 56, -8, 48, 52, 6); g.fill(); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#fff' : INK; g.beginPath(); g.roundRect(-144 + i * 48, -112, 48, 58, [0, 0, 24, 24]); g.fill(); } g.fillStyle = INK; g.fillRect(-150, -124, 300, 16); text(g, lab, 0, 160, { f: F, w: 900, size: 46, fill: INK, align: 'center', k: 'label' }); }); }
  function runSim(g, t, t0, S, info) {
    const dt = .165; let na = 0, nb = 3; const heads = []; 
    for (let q = 0; q < 3; q++) { const p0 = slot(1, q); FIG.pic(g, p0[0], p0[1] + 100, 104, INK, {}); }
    for (let i = 0; i < M; i++) { const w = S[M].w[i], b = t0 + i * dt, k = seg(t, b, b + .42, E.io3); if (w) nb++; else na++; const q = slot(w, w ? nb - 1 : na - 1); if (k <= 0) continue; const sx = 500, sy = 1410, x = mix(sx, q[0], E.out2(k)), y = mix(sy, q[1] + 100, k) - Math.sin(k * Math.PI) * 60, land = seg(t, b + .40, b + .62, E.lin); FIG.pic(g, x, y, 104 * clamp(k * 3), w ? CO : TL, { lean: Math.sin(k * Math.PI) * (w ? .16 : -.16), sq: Math.sin(land * Math.PI) * .10 }); if (k > 0 && k < .55) heads.push([i, x, y]); }
    let ca = 0, cb = 3; for (let i = 0; i < M; i++) if (t > t0 + i * dt + .38) S[M].w[i] ? cb++ : ca++;
    return [ca, cb];
  }
  const RULE = (g, s, k, col, y = 1500) => { if (k <= 0) return; at(g, 500, y, 0, k, () => { const w = C.measure(g, s, { f: F, w: 900, size: 46 }) + 84; rr(g, -w / 2, -46, w, 92, 46); g.fillStyle = col; g.fill(); text(g, s, 0, 0, { f: F, w: 900, size: 46, fill: '#fff', align: 'center', k: 'rule' }); }); };
  const cnt = (g, n, x, col, t) => text(g, String(n), x, 930, { f: F, w: 900, size: 116, fill: col, align: 'center', k: '' });
  STY.film({ id: 'R02-queue', style: 'R02', topic: '行列', D: 8,
    draw(g, t) {
      g.fillStyle = BG; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(32,36,45,.045)'; for (let y = 0; y < 24; y++) for (let x = 0; x < 14; x++) { g.beginPath(); g.arc(20 + x * 80, 20 + y * 82, 4, 0, 7); g.fill(); }
      const go = seg(t, 1.86, 2.2, E.io3), end = seg(t, 6.52, 6.86, E.io3), ys = mix(860, 620, go), pick = Math.sin(clamp((t - .5) / 1.3) * Math.PI * 4);
      if (t < 6.86) { g.save(); g.globalAlpha = 1 - end; const b1 = t < 1.86 ? Math.max(0, pick) * .05 : 0, b2 = t < 1.86 ? Math.max(0, -pick) * .05 : 0; shop(g, 264, ys, mix(1.06, .92, go) + b1, TL, '空いている店', t); shop(g, 736, ys, mix(1.06, .92, go) + b2, CO, '行列の店', t); g.restore(); }
      if (t < 2.2) { const o = 1 - go; fade(g, o, () => { text(g, 'あなたなら、', 90, 236, { f: F, w: 900, size: 100, fill: INK, k: 'head' }); text(g, 'どっちに入る？', 90, 384, { f: F, w: 900, size: 124, fill: INK, ls: -3, k: 'head' });
          for (let i = 0; i < 4; i++) FIG.pic(g, 600 + i * 90, 1290 - Math.abs(Math.sin(t * 5 + i)) * 10, 150, CO, {}); g.setLineDash([10, 14]); g.strokeStyle = TL; g.lineWidth = 6; g.lineCap = 'round'; rr(g, 110, 1128, 300, 170, 30); g.stroke(); g.setLineDash([]); text(g, 'だれもいない', 260, 1214, { f: F, w: 700, size: 40, fill: TL, align: 'center', k: 'label' });
          // 考える間：輪が減る
          const k = 1 - seg(t, .35, 1.85, E.lin); g.lineWidth = 20; g.strokeStyle = 'rgba(32,36,45,.12)'; g.beginPath(); g.arc(500, 1476, 76, 0, 7); g.stroke(); g.strokeStyle = INK; g.beginPath(); g.arc(500, 1476, 76, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); g.stroke(); text(g, String(Math.max(1, Math.ceil(k * 3))), 500, 1476, { f: F, w: 900, size: 84, fill: INK, align: 'center' }); }); }
      const H2 = (a, b, k) => fade(g, k, () => { text(g, a, 90, 216 + (1 - k) * 40, { f: F, w: 900, size: 88, fill: INK, ls: -2, k: 'head' }); text(g, b, 90, 334 + (1 - k) * 40, { f: F, w: 900, size: 88, fill: CO, ls: -2, k: 'head' }); });
      if (t >= 2.1 && t < 4.5) { H2('前の人が見えると、', '列は列を呼ぶ。', seg(t, 2.16, 2.4, E.out3)); fade(g, 1 - seg(t, 4.34, 4.5), () => { const [a, b] = runSim(g, t, 2.3, R1, false); cnt(g, a, 264, TL, t); cnt(g, b, 736, CO, t); }); RULE(g, '見えるもの：前の人', seg(t, 2.2, 2.45, E.back) * (1 - seg(t, 4.36, 4.5)), INK); }
      if (t >= 4.5 && t < 6.86) { H2('口コミも見えると、', '選び方が分かれる。', seg(t, 4.56, 4.8, E.out3) * (1 - end)); fade(g, seg(t, 4.5, 4.6) * (1 - end), () => { const [a, b] = runSim(g, t, 4.68, R2, true); cnt(g, a, 264, TL, t); cnt(g, b, 736, CO, t); }); RULE(g, '見えるもの：前の人＋口コミ', seg(t, 4.52, 4.78, E.back) * (1 - end), TL); }
      if (t > 6.6) { // 結果の比較：同じ 15 人を横一列に
        const k = seg(t, 6.6, 6.95, E.out3); [[R1[M], '前の人だけ', 700], [R2[M], '口コミもある', 1060]].forEach(([s, lab, y], r) => { fade(g, k, () => { g.fillStyle = '#fff'; rr(g, 70, y - 90, 860, 290, 40); g.fill(); text(g, lab, 112, y - 38, { f: F, w: 900, size: 46, fill: INK, k: 'label' }); }); const L = [...Array(s.a).fill(0), ...Array(s.b).fill(1)]; L.forEach((w, i) => { const q = seg(t, 6.68 + r * .1 + i * .02, 6.98 + r * .1 + i * .02, E.back); if (q > 0) FIG.pic(g, 120 + i * 54, y + 164, 118 * q, w ? CO : TL, {}); }); });
        const h = seg(t, 6.72, 6.98, E.out3); fade(g, h, () => { text(g, '選び方は、', 90, 252, { f: F, w: 900, size: 104, fill: INK, k: 'head' }); text(g, '条件で変わる。', 90, 400, { f: F, w: 900, size: 124, fill: CO, ls: -3, k: 'head' }); }); fade(g, seg(t, 7.0, 7.3), () => { text(g, '空いている店', 212, 1370, { f: F, w: 900, size: 38, fill: TL, k: 'label' }); text(g, '行列の店', 600, 1370, { f: F, w: 900, size: 38, fill: CO, k: 'label' }); FIG.pic(g, 180, 1394, 58, TL); FIG.pic(g, 568, 1394, 58, CO); }); }
      fade(g, t > 2.2 ? 1 : 0, () => text(g, '※仮想モデル。実測ではありません', 500, 1610, { f: F, w: 700, size: 32, fill: '#6b6f78', align: 'center', k: 'src' }));
    } });
})();
