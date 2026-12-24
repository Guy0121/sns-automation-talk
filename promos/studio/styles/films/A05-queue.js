/* A05 手描き 1 分図解 × 行列（8 秒）　白い紙、三色のペン。ペン先が線の先を追う
   0.0 店はもう半分描けている → 1.5 人が一人ずつ → 3.4 囲んで矢印「おいしそう！」 → 5.2 消しゴムで列だけ消す → 6.4 同じ店なのに「だいじょうぶ？」 */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, mk } = C, { S, draw, write, pen, person, shop, arc, curve, line, arrow, poly } = INK, BL = '#244D8C', INKC = '#1E2529', OR = '#EB721D', F = '"Yusei Magic"', A = {}, o = (size, fill, k = 'head') => ({ f: F, w: 400, size, fill, k });
  A.setup = () => { A.shop = shop(96, 1290, 300, 420, INKC, 10); A.sign = [S(poly([150, 850], [350, 850], [350, 780], [150, 780], [150, 850]), INKC, 9, 90)]; A.ppl = [0, 1, 2, 3, 4].map(i => person(500 + i * 100, 1290 + (i % 2) * 4, 250, BL, 10, 40 + i * 4)); A.las = [S(arc(724, 1168, 278, 190, -2.5, 4.0), OR, 13, 71, 7)]; A.arr = arrow([[700, 968], [668, 900], [600, 850], [560, 800]], OR, 13, 74); A.bub = [S(curve([[250, 700], [120, 650], [110, 560], [250, 500], [520, 490], [820, 505], [900, 590], [830, 690], [560, 716], [420, 712], [330, 768], [340, 706], [250, 700]]), INKC, 10, 81, 3)]; A.sweat = [S(curve([[430, 960], [408, 1000], [430, 1022], [452, 1000], [430, 960]]), BL, 9, 95)]; A.under = [S(curve([[90, 440], [400, 426], [700, 436], [880, 424]]), OR, 14, 97, 4)];
    A.dust = Array.from({ length: 34 }, (_, i) => [C.hash(i * 3), C.hash(i * 5 + 1), C.hash(i * 7 + 2)]); };
  STY.film({ id: 'A05-queue', style: 'A05', topic: '行列', D: 8, setup: A.setup,
    draw(g, t) {
      g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(36,77,140,.055)'; for (let y = 0; y < 34; y++) for (let x = 0; x < 19; x++) { g.beginPath(); g.arc(30 + x * 58, 30 + y * 58, 3, 0, 7); g.fill(); }
      let tip = null, tc = INKC; const T = (r, c) => { if (r) { tip = r; tc = c; } };
      // 見出し（書く → 消して書き直す）
      const er2 = seg(t, 5.28, 5.62, E.io2); g.save(); g.beginPath(); g.rect(0, 0, W, 470); g.rect(0, 100, mix(0, W, er2), 372); g.clip('evenodd'); if (t < 5.64) { T(t < .5 ? write(g, '列があるだけで、', 90, 226, o(96, INKC), mix(.62, 1, seg(t, 0, .34, E.lin))) : (write(g, '列があるだけで、', 90, 226, o(96, INKC), 1), null), INKC); const k = seg(t, .36, .92, E.lin); const r = write(g, 'おいしそう。', 90, 366, o(138, OR), k); if (k < 1) T(r, OR); } g.restore();
      const w1 = seg(t, 6.12, 6.5, E.lin), w2 = seg(t, 6.5, 6.95, E.lin); if (w1 > 0) { let r = write(g, '同じ店なのに、', 90, 226, o(104, INKC), w1); if (w1 < 1) T(r, INKC); r = write(g, '不安になる。', 90, 366, o(138, BL), w2); if (w2 > 0 && w2 < 1) T(r, BL); }
      // 店
      const ks = mix(.52, 1, seg(t, 0, .95, E.lin)); let r = draw(g, A.shop, ks); if (ks < 1 && t >= .92) T(r, INKC); if (t < .95 && t > .05) { /* 見出しと店は別の手で同時に描かず、店は早送り */ } draw(g, A.sign, seg(t, .92, 1.2, E.lin)); if (t > .92 && t < 1.2) T(draw(g, A.sign, seg(t, .92, 1.2, E.lin)), INKC); fade(g, seg(t, 1.18, 1.3), () => text(g, 'ごはん', 250, 816, { f: F, w: 400, size: 48, fill: INKC, align: 'center', k: 'label' }));
      // 人：一人 0.36 秒。消しゴムの通ったところから消える
      const er = seg(t, 5.2, 6.02, E.io2), ex = mix(1060, 426, er), ez = Math.sin(t * 42) * 92 * (er > 0 && er < 1 ? 1 : 0); g.save(); if (er > 0) { g.beginPath(); g.rect(0, 460, ex, 1200); g.clip(); }
      A.ppl.forEach((p, i) => { const k = seg(t, 1.3 + i * .39, 1.3 + i * .39 + .36, E.lin); const q = draw(g, p, k); if (k > 0 && k < 1) T(q, BL); });
      let k = seg(t, 3.36, 3.9, E.io2); let q = draw(g, A.las, k); if (k > 0 && k < 1) T(q, OR); k = seg(t, 3.94, 4.16, E.lin); q = draw(g, A.arr, k); if (k > 0 && k < 1) T(q, OR); g.restore();
      // 吹き出し
      k = seg(t, 4.16, 4.52, E.lin); q = draw(g, A.bub, k); if (k > 0 && k < 1) T(q, INKC); k = seg(t, 4.52, 4.92, E.lin); const bo = 1 - seg(t, 5.62, 5.8); fade(g, bo, () => { const q2 = write(g, 'きっと当たり！', 500, 604, Object.assign(o(92, OR, 'label'), { align: 'center' }), k); if (k > 0 && k < 1) T(q2, OR); });
      k = seg(t, 6.95, 7.3, E.lin); if (k > 0) { const q2 = write(g, 'だいじょうぶ？', 500, 604, Object.assign(o(92, BL, 'label'), { align: 'center' }), k); if (k < 1) T(q2, BL); }
      // 消しゴム本体と、かす
      if (er > 0 && er < 1) { at(g, ex, 1150 + ez, -.35, 1, () => { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(-62, -96, 150, 220); g.fillStyle = '#F4F6F8'; g.strokeStyle = '#AEB6C0'; g.lineWidth = 4; C.rr(g, -76, -110, 150, 220, 16); g.fill(); g.stroke(); g.fillStyle = BL; g.fillRect(-76, -20, 150, 130); }); } if (er > 0) A.dust.forEach(([a, b, c], i) => { const x = 460 + a * 540; if (x > ex) { const u = clamp((t - 5.2 - (1 - (x - 420) / 640) * .8) * 2.4); g.fillStyle = `rgba(120,130,145,${.7 * (1 - u * .55)})`; at(g, x + (b - .5) * 60 * u, 1080 + b * 220 + u * 60, c * 6 + u * 2, 1, () => g.fillRect(-9, -2.5, 18, 5)); } });
      // ひとり残された店の前：風だけ
      k = seg(t, 7.0, 7.7, E.lin); draw(g, [S(curve([[520, 1180], [620, 1150], [700, 1190], [790, 1150], [770, 1110], [730, 1130]]), '#9AA5B5', 8, 88)], k); draw(g, [S(curve([[560, 1262], [660, 1240], [760, 1270], [860, 1236]]), '#9AA5B5', 8, 89)], clamp(k * 1.4 - .4));
      if (t > .1) pen(g, tip, tc, 1);
      if (t >= 7.72) draw(g, A.sweat, 0);
    } });
})();
