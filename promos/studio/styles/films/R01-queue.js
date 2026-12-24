/* R01 観察と変形 × 行列（8 秒）　真上から見た 30 個のカップ。物の番号は最後まで変わらない。カメラは動かない
   0.0 向きはばらばら → 1.3 最初の一つが向くと、近い順にそろう → 3.3 中身の色で並べ替える（向きは同じまま、中身は違う）
   → 5.6 最初の一つを裏返すと、順に崩れて始まりへ戻る（ループ） */
(function () {
  const { W, H, E, seg, clamp, mix, at, text, chars, hash } = C, BG = '#F7F3E9', INK = '#1E2524', OR = '#F06D23', TL = '#15857C', F = '"Zen Kaku Gothic New"';
  const CO = 5, RO = 6, N = 30, SP = 164, CX = 482, CY = 935, LEAD = 11, cell = k => [CX + ((k % CO) - 2) * SP, CY + (Math.floor(k / CO) - 2.5) * SP], L0 = cell(LEAD);
  const kind = i => i === LEAD ? 1 : [0, 1, 2][Math.floor(hash(i * 5.3 + 2) * 3)], A0 = i => (1 + Math.floor(hash(i * 3.7 + 9) * 7)) * Math.PI / 4;   // 0 は「そろった向き」（右）
  const d = i => { const p = cell(i); return Math.hypot(p[0] - L0[0], p[1] - L0[1]) / SP; };
  const sorted = [...Array(N).keys()].sort((a, b) => kind(a) - kind(b) || a - b), slot = []; sorted.forEach((v, k) => slot[v] = k);
  const col = ['#3A2A22', OR, TL];
  function cup(g, i, x, y, a, s, lift) {
    g.save(); g.fillStyle = 'rgba(30,37,36,.13)'; g.beginPath(); g.arc(x + 7 + lift * 26, y + 9 + lift * 34, 56 * s, 0, 7); g.fill(); g.translate(x, y - lift * 20); g.scale(s, s); g.rotate(a);
    g.strokeStyle = INK; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.roundRect(40, -17, 36, 34, 15); g.stroke(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(0, 0, 54, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = col[kind(i)]; g.beginPath(); g.arc(0, 0, 39, 0, 7); g.fill();
    g.rotate(-a); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 28, -2.5, -1.6); g.stroke(); g.restore();
  }
  const LN = [[-.4, 1.22, 'むきは、', 'ばらばら。'], [1.34, 3.2, 'ひとつ向くと、', 'みんな向く。'], [3.34, 5.5, 'なかみは、', 'ちがうのに。'], [5.64, 8.1, 'きっかけは、', 'さいしょの一つ。']];
  STY.film({ id: 'R01-queue', style: 'R01', topic: '行列（同調）', D: 8,
    draw(g, t) {
      g.fillStyle = BG; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(30,37,36,.10)'; for (let k = 0; k < 42; k++) { const p = cell(k % N); g.fillRect(p[0] - 1.5, p[1] - 1.5, 3, 3); }
      const order = [...Array(N).keys()].sort((a, b) => (a === LEAD) - (b === LEAD));
      for (const i of order) {
        const D1 = d(i), t1 = i === LEAD ? .62 : 1.36 + D1 * .27, k1 = seg(t, t1, t1 + .34, E.back), t3 = i === LEAD ? 5.72 : 6.3 + D1 * .21, k3 = seg(t, t3, t3 + .34, E.back);
        // 向き：近道で 0 へ、また元へ
        let a0 = A0(i); if (a0 > Math.PI) a0 -= Math.PI * 2; let a = a0 * (1 - k1) + a0 * k3;
        // 並べ替え：行ごとに横へ、次に縦へ（升目に沿って動く）
        const p = cell(i), q = cell(slot[i]), m = 3.38 + (slot[i] % CO) * .07 + Math.floor(slot[i] / CO) * .05, kx = seg(t, m, m + .5, E.io3), ky = seg(t, m + .42, m + .95, E.io3), bk = 6.5 + D1 * .12, bx = seg(t, bk, bk + .42, E.io3), by = seg(t, bk + .3, bk + .75, E.io3);
        const x = mix(mix(p[0], q[0], kx), p[0], bx), y = mix(mix(p[1], q[1], ky), p[1], by);
        const lift = i === LEAD ? Math.max(Math.sin(k1 * Math.PI) , Math.sin(clamp((t - 5.6) / .7) * Math.PI)) * .6 : Math.max(Math.sin(clamp((t - t1) / .34) * Math.PI) * .12, Math.sin(kx * Math.PI) * .5, Math.sin(ky * Math.PI) * .5, Math.sin(bx * Math.PI) * .5, Math.sin(by * Math.PI) * .5);
        if (i === LEAD) { const r = Math.max(seg(t, .3, .55, E.back) * (1 - seg(t, 3.2, 3.4)), seg(t, 5.5, 5.75, E.back) * (1 - seg(t, 7.5, 7.8))); if (r > 0) { g.strokeStyle = OR; g.lineWidth = 9; g.beginPath(); g.arc(x, y - lift * 20, 88 * r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * r); g.stroke(); } }
        cup(g, i, x, y, a, 1 + lift * .10, lift);
      }
      LN.forEach(([a, z, s1, s2], j) => { if (t < a || t > z) return; const o = 1 - seg(t, z - .12, z, E.in2), k = seg(t, a, a + .3, E.out4), k2 = seg(t, a + .1, a + .42, E.out4), base = { f: F, w: 900, size: 100, fill: INK, ls: 2, k: 'head' }; g.save(); g.beginPath(); g.rect(0, 120, W, 118); g.clip(); g.globalAlpha = o; text(g, s1, 96, 180 + (1 - k) * 110, base); g.restore(); g.save(); g.beginPath(); g.rect(0, 246, W, 122); g.clip(); g.globalAlpha = o; text(g, s2, 96, 306 + (1 - k2) * 110, Object.assign({}, base, { fill: j === 3 ? OR : INK })); g.restore(); });
    } });
})();
