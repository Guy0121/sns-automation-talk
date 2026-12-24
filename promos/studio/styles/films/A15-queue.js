/* A15 ピクトグラム・データエッセイ × 行列（8 秒）　同じ 24 人が席を移る。母数は最後まで 24（仮想例）
   0.0 二つの店を同じ尺度で。1 人ずつ列の長い方へ → 3.4 盤面が上へ縮み、同じ 24 人で「ついたて」の条件 → 6.2 二つを並べて意味を示す */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, hash, rr } = C, BG = '#FAF6EE', PU = '#4B255B', LI = '#D9C5DF', YE = '#F6C649', INK = '#27212C', F = '"Zen Kaku Gothic New"', NF = '"Space Grotesk"', N = 24;
  const c1 = i => i < 4 ? (i === 0 ? 0 : 1) : [7, 13, 19].includes(i) ? 0 : 1, c2 = i => (i * 7 + 3) % 24 < 12 ? 0 : 1;      // 1 回目 4:20、2 回目 12:12（仮想例）
  const idx = (f, i) => { let k = 0; for (let j = 0; j < i; j++) if (f(j) === f(i)) k++; return k; };
  // 盤面：左右に 5 列×4 段の席。y0 は盤面の上端、s は縮尺
  const seat = (side, k, y0, s) => [500 + (side ? 1 : -1) * 225 * 1 + ((k % 5) - 2) * 76 , y0 + (190 + Math.floor(k / 5) * 118) * s + 96 * s];
  const pool = i => [500 + ((i % 12) - 5.5) * 70, 1430 + Math.floor(i / 12) * 104];
  function board(g, y0, s, lab, wall, k, na, nb, t) {
    g.save(); g.globalAlpha *= k; for (const side of [0, 1]) { const x = 500 + (side ? 225 : -225); g.fillStyle = side ? '#F1E7F4' : '#fff'; rr(g, x - 208, y0, 416, 690 * s, 30); g.fill(); g.strokeStyle = PU; g.lineWidth = 5; g.stroke(); // 店の屋根
      g.save(); rr(g, x - 208, y0, 416, 690 * s, 30); g.clip(); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff' : PU; g.beginPath(); g.roundRect(x - 208 + i * 52, y0 - 10, 52, 74 * Math.max(.7, s), [0, 0, 26, 26]); g.fill(); } g.restore();
      for (let q = 0; q < 20; q++) { const p = seat(side, q, y0, s); g.fillStyle = 'rgba(75,37,91,.13)'; g.beginPath(); g.ellipse(p[0], p[1] + 1, 20, 5, 0, 0, 7); g.fill(); } }
    if (wall > 0) { for (const side of [0, 1]) { const x = 500 + (side ? 225 : -225), hh = 492 * s * wall; g.fillStyle = 'rgba(75,37,91,.16)'; g.fillRect(x - 196, y0 + 690 * s - hh - 6, 392, hh); g.strokeStyle = PU; g.lineWidth = 4; g.setLineDash([10, 10]); g.strokeRect(x - 196, y0 + 690 * s - hh - 6, 392, hh); g.setLineDash([]); } }
    text(g, String(na), 275, y0 + 122 * Math.max(s, .82), { f: NF, w: 700, size: 88 * Math.max(s, .8), fill: PU, align: 'center' }); text(g, String(nb), 725, y0 + 122 * Math.max(s, .82), { f: NF, w: 700, size: 88 * Math.max(s, .8), fill: PU, align: 'center' }); g.restore();
  }
  STY.film({ id: 'A15-queue', style: 'A15', topic: '行列', D: 8,
    draw(g, t) {
      g.fillStyle = BG; g.fillRect(0, 0, W, H);
      const up = seg(t, 3.36, 3.96, E.io3), y1 = mix(600, 452, up), s1 = mix(1, .74, up), y2 = 1022, s2 = .74, b2 = seg(t, 3.7, 4.1, E.out3);
      const T1 = i => i < 4 ? -1 : .28 + (i - 4) * .125, T2 = i => 4.16 + i * .068; let na = 0, nb = 0, ma = 0, mb = 0;
      for (let i = 0; i < N; i++) { if (t > T1(i) + .34) c1(i) ? nb++ : na++; if (t > T2(i) + .34) c2(i) ? mb++ : ma++; }
      board(g, y1, s1, '', 0, 1, na, nb, t); if (b2 > 0) board(g, y2 + (1 - b2) * 120, s2, '', seg(t, 3.95, 4.25, E.out3) , b2, ma, mb, t);
      // 1 回目の人（盤面と一緒に縮む）
      for (let i = 0; i < N; i++) { const q = seat(c1(i), idx(c1, i), y1, s1), p = pool(i), k = seg(t, T1(i), T1(i) + .42, E.io3), x = mix(p[0], q[0], E.out2(k)), y = mix(p[1], q[1], k) - Math.sin(k * Math.PI) * 46, bump = Math.sin(clamp((t - T1(i) - .4) / .2) * Math.PI) * .12, last = t - T1(i) < .62 && t - T1(i) > 0; FIG.pic(g, x, y, 100 * mix(1, .8, up), c1(i) ? (last ? YE : PU) : (last ? YE : PU), { sq: bump }); }
      // 2 回目：同じ 24 人が下の待機列に戻って選び直す
      if (b2 > 0) for (let i = 0; i < N; i++) { const q = seat(c2(i), idx(c2, i), y2, s2), p = [500 + ((i % 12) - 5.5) * 70, 1590], k = seg(t, T2(i), T2(i) + .42, E.io3), en = seg(t, 3.8 + (i % 12) * .02, 4.05 + (i % 12) * .02, E.back), x = mix(p[0], q[0], E.out2(k)), y = mix(p[1], q[1], k) - Math.sin(k * Math.PI) * 40, last = t - T2(i) < .5 && t - T2(i) > 0; if (i >= 12 && k <= 0) continue; FIG.pic(g, x, y, 80 * en, last ? YE : PU, {}); }
      // 最後：多い側だけ黄色の囲み
      const hi = seg(t, 6.2, 6.6, E.io3); if (hi > 0) { g.strokeStyle = YE; g.lineWidth = 16; g.lineCap = 'round'; const x = 725, y = y1, w = 440, h = 690 * s1 + 24, per = 2 * (w + h); g.setLineDash([per * hi, per]); rr(g, x - w / 2, y - 12, w, h, 40); g.stroke(); g.setLineDash([]); }
      const T = (s, x, y, o) => text(g, s, x, y, Object.assign({ f: F, w: 900, size: 96, fill: INK, ls: -2, k: 'head' }, o));
      const a = 1 - seg(t, 3.3, 3.5), b = seg(t, 3.9, 4.15, E.out3) * (1 - seg(t, 6.1, 6.25)), c = seg(t, 6.25, 6.5, E.out3);
      if (a > 0) fade(g, a, () => { T('列が見えると、', 90, 226, { size: 92 }); T('20人が、同じ店へ。', 88, 360, { size: 100, fill: PU, ls: -4 }); text(g, '空いている店', 275, 540, { f: F, w: 900, size: 40, fill: INK, align: 'center', k: 'label' }); text(g, '行列の店', 725, 540, { f: F, w: 900, size: 40, fill: INK, align: 'center', k: 'label' }); });
      if (b > 0) fade(g, b, () => { T('列を隠すと、', 90, 216, { size: 92 }); T('半分ずつに。', 88, 344, { size: 112, fill: PU }); });
      if (c > 0) fade(g, c, () => { T('「見える」だけで、', 72, 216, { size: 92 }); T('人はかたよる。', 88, 344, { size: 112, fill: PU }); });
      text(g, '同じ24人・仮想例', 500, 1650 - 24, { f: F, w: 700, size: 34, fill: '#6d6474', align: 'center', k: 'src' });
    } });
})();
