/* R10 極限まで削いだモーション × 行列（8 秒）　点 48 個。点の番号は最後まで変わらない
   0.0  格子で静止。0.35 に一つだけ動く → 1.1 近い点から順にならう（距離＝遅れ）→ 2.6 流れになる
   4.1  一本の線で二つに分かれ、少ない側から多い側へ移り続ける → 6.0 一点だけ止まる（色はここだけ）→ 格子へ戻ってループ */
(function () {
  const { W, H, E, seg, clamp, mix, text, hash } = C, INK = '#171A1A', GR = '#969B9B', TL = '#307F7D', BG = '#F7F7F2', F = '"Zen Kaku Gothic New"';
  const N = 48, CX = 500, CY = 850, LEAD = 20, STAY = 27, grid = i => [CX + ((i % 6) - 2.5) * 126, CY + (Math.floor(i / 6) - 3.5) * 126], L0 = grid(LEAD), dist = i => { const p = grid(i); return Math.hypot(p[0] - L0[0], p[1] - L0[1]); };
  const ord = [...Array(N).keys()].sort((a, b) => dist(a) - dist(b) || a - b), rank = []; ord.forEach((v, k) => rank[v] = k);
  const R = 292, om = 1.05, arc = (i, t) => { const a = -Math.PI / 2 - rank[i] * Math.PI * 2 / N + om * (t - 1.0) + .5; return [CX + Math.cos(a) * R, CY + Math.sin(a) * R]; };
  // 二つの集まり：最初は 24／24。左から右へ、多い側に引かれるほど間隔が短くなる
  const half = i => rank[i] % 2, li = i => Math.floor(rank[i] / 2), cross = i => half(i) ? -1 : 4.95 + .95 * Math.pow(li(i) / 24, .62);     // 左の i が渡り始める時刻
  const pack = (cx, k, t, n) => { const a = k * 2.39996 + t * .25, r = 25 * Math.sqrt(k + .5); return [cx + Math.cos(a) * r, CY + Math.sin(a) * r]; };
  const two = (i, t) => { if (i === STAY) return [CX - 206, CY]; const k = li(i), left = !half(i); const a = pack(left ? CX - 206 : CX + 206, k, t); if (!left) return pack(CX + 206 + 0 * t, k, t); const q = seg(t, cross(i), cross(i) + .62, E.io3), b = pack(CX + 206, 24 + k, t); return [mix(a[0], b[0], q), mix(a[1], b[1], q) - Math.sin(q * Math.PI) * 60 * (k % 2 ? 1 : -1)]; };
  function pos(i, t) {
    const g0 = grid(i), d = dist(i);
    // 1) 一つが動き、近い順にならう：右へ出て、円の流れに乗る
    const t0 = i === LEAD ? .34 : 1.02 + d / 560 * 1.05, k1 = seg(t, t0, t0 + (i === LEAD ? 1.7 : 1.15), E.io3), r1 = arc(i, t); let p = [mix(g0[0], r1[0], k1), mix(g0[1], r1[1], k1)]; const s1 = Math.sin(k1 * Math.PI) * 74; p = [p[0] + s1, p[1] - s1 * .25];
    // 2) 二つに分かれる
    if (t > 3.95) { const k2 = seg(t, 4.0 + (rank[i] % 7) * .03, 4.72 + (rank[i] % 7) * .03, E.io3), q = two(i, t); p = [mix(p[0], q[0], k2), mix(p[1], q[1], k2)]; }
    // 3) 格子へ戻る（ループ）
    if (t > 7.1) { const k3 = seg(t, 7.12 + d / 560 * .22, 7.70 + d / 560 * .22, E.io3); p = [mix(p[0], g0[0], k3), mix(p[1], g0[1], k3)]; }
    return p;
  }
  const LINES = [[-.4, .98, 'ひとつ、動く。'], [1.12, 2.52, 'となりが、ならう。'], [2.66, 3.98, 'やがて、流れになる。'], [4.14, 5.78, 'なぜ、同じ方へ？'], [5.96, 7.86, '止まると、流れが見える。']];
  function draw(g, t) {
    g.fillStyle = BG; g.fillRect(0, 0, W, H);
    // 流れの線：点が乗り終わると、点の間が線でつながる
    const ln = seg(t, 2.5, 3.5, E.io2) * (1 - seg(t, 3.7, 4.05, E.io2)); if (ln > 0) { g.strokeStyle = GR; g.lineWidth = 2; g.globalAlpha = .9; g.beginPath(); const a0 = -Math.PI / 2 + om * (t - 1) + .5; g.arc(CX, CY, R, a0 - Math.PI * 2 * ln, a0); g.stroke(); g.globalAlpha = 1; }
    // 境目
    const b = seg(t, 4.05, 4.55, E.io3) * (1 - seg(t, 7.0, 7.4, E.io3)); if (b > 0) { g.strokeStyle = GR; g.lineWidth = 2; g.beginPath(); g.moveTo(CX, CY - 330 * b); g.lineTo(CX, CY + 330 * b); g.stroke(); }
    for (let i = 0; i < N; i++) {
      const p = pos(i, t), q = pos(i, Math.max(0, t - 1 / 60)), v = Math.hypot(p[0] - q[0], p[1] - q[1]), a = Math.atan2(p[1] - q[1], p[0] - q[0]), r = 14.5, st = Math.min(26, Math.max(0, v - 5.2) * 1.5);
      const tl = i === STAY ? seg(t, 5.75, 6.15, E.io2) * (1 - seg(t, 7.35, 7.8, E.io2)) : 0, grow = 1 + tl * .7;
      g.save(); g.translate(p[0], p[1]); g.rotate(a); g.fillStyle = tl > 0 ? `rgb(${mix(23, 48, tl)},${mix(26, 127, tl)},${mix(26, 125, tl)})` : INK; g.beginPath(); g.roundRect(-r * grow - st, -r * grow * (1 - st * .008), r * 2 * grow + st, r * 2 * grow * (1 - st * .008), r * grow); g.fill(); g.restore();
      if (tl > 0) { const rr = seg(t, 6.0, 7.2, E.out3); g.strokeStyle = TL; g.globalAlpha = (1 - rr) * tl; g.lineWidth = 2.5; g.beginPath(); g.arc(p[0], p[1], 22 + rr * 120, 0, 7); g.stroke(); g.globalAlpha = 1; }
    }
    LINES.forEach(([a, z, s], j) => { const k = Math.min(seg(t, a, a + .42, E.out3), 1 - seg(t, z - .16, z, E.in2)); if (t < a || t > z || k <= 0) return; g.save(); g.globalAlpha = k; const w = C.measure(g, s, { f: F, w: 500, size: 66, ls: 5 }); text(g, s, 500 - w / 2 + (1 - seg(t, a, a + .8, E.out4)) * 26, 1420, { f: F, w: 500, size: 66, ls: 5, fill: INK, k: 'head' }); g.restore(); });
  }
  STY.film({ id: 'R10-queue', style: 'R10', topic: '行列', D: 8, draw });
})();
