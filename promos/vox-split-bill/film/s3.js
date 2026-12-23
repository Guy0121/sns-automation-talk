// s3.js — line 3 of vox-split-bill: result. 「自分の分だけ払う時より、みんなで割る時のほうが、一人ひとりが多く頼みました。」
// Market island: two tables side by side. Left (自分で払う): six diners, one plate each, calm. Right (みんなで割る): six diners; on 多く頼みました the plate stacks
// grow, one plate per 1/32 note, round-robin, each diner's thought bubble shows a price tag going up. The camera pans left -> right -> pushes in on the right.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's3', lines: [3],
  build(S, W) {
    const N = 3;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const isl = W.ISL[w.isl];
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);

    const tL = q(W.kwOr(i, '自分の分だけ', A + 0.3), 4), tR = q(W.kwOr(i, 'みんなで割る', A + 2.0), 4), tMore = q(W.kwOr(i, '一人ひとり', A + 3.4), 8);
    const TH = 0.5, UL = -3.15, UR = 3.15, DU = 0.9, V = -0.75, S_PEG = 1.05, ST = B / 8;
    const EXTRA = [2, 4, 3, 5, 3, 4];                                   // plates added on top of the first one, per diner (right table)
    const order = [];                                                    // round-robin: one add per 1/32 note
    for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) if (EXTRA[k] > r) order.push({ k, r });
    const tAdd = e => tMore + e * ST;                                    // time of the e-th add
    const addsOf = (k, t) => order.reduce((c, o, e) => c + (o.k === k && t >= tAdd(e) ? 1 : 0), 0);
    const fracAdds = (k, t) => { let c = 0; order.forEach((o, e) => { if (o.k === k) c += E.outBack(seg(t, tAdd(e), tAdd(e) + 0.1), 1.3); }); return c; };
    const lastAdd = k => { let t = tMore; order.forEach((o, e) => { if (o.k === k) t = tAdd(e); }); return t; };

    // ---- camera
    const frm = (u, d, pitch = 23, dyaw = 12) => W.cam.frame(isl, { u, v: 0.3, h: 2.7, dyaw, pitch, d });
    W.cam.key(A, frm(0, 17.5, 22), 0.5, 'inOutCubic');
    S.sfx('whoosh', A, { dur: 0.5, pitch: 1, sub: true, gain: 0.9 });
    W.cam.orbit(A + 0.5, Z - 0.05, 4, 0.3);
    W.cam.key(tL - 0.15, frm(-2.2, 10.4, 18), 0.7, 'inOutSine');
    W.cam.key(tR - 0.2, frm(2.2, 10.4, 18), 0.7, 'inOutCubic');
    W.cam.key(tMore - 0.2, frm(3.0, 9.3, 16), 0.7, 'inOutSine');

    // ---- two tables + their signs + the plates on them (alive A - 0.1 .. Z + 0.6). Plates are drawn by the table (onTop), so the painter order never hides them.
    const tIn = A + 0.12, K6 = [0, 1, 2, 3, 4, 5];
    const plateBase = (u0, j) => { const p = at(u0 + (j - 2.5) * DU, 0.3, 0); return [p[0], isl.y + TH, p[2]]; };
    const tPopL = j => tL + j * B / 4, tPopR = j => tR + j * B / 4;
    for (const [u0, flip, tt] of [[UL, 0, tIn], [UR, 1, tIn + 0.1]]) {
      const TB = at(u0, 0.3, 0), SG = at(u0, -2.1, 0);
      W.add({ a: A - 0.1, b: Z + 0.6, isl: isl.name, at: at(u0, 1.0, 0.4),
        ground: (g, t) => { const k = E.outCubic(seg(t, tt, tt + 0.3)); W.shadow(g, TB[0] + 0.2, TB[1], TB[2] + 0.2, 3.0 * k, 0.16 * k); },
        draw: (g, t) => { const k = E.outBack(seg(t, tt, tt + 0.35), 1.6); if (k < 0.01) return;
          W.draw.table(g, TB, { len: 5.4 * k, d: 1.2, h: TH, yaw: isl.yaw, col: W.hex('#FFF8EA'), hem: W.hex(flip ? '#FF8A8A' : '#7ED6A5'),
            onTop: g2 => { for (const j of K6) { const tp = (flip ? tPopR(j) : tPopL(j)) + 0.12, kk = E.outBack(seg(t, tp, tp + 0.2), 2.2); if (kk < 0.01) continue;
              const n = flip ? 1 + fracAdds(j, t) : 1, pb = plateBase(u0, j);
              W.draw.plateStack(g2, [pb[0], pb[1] + 0.5 * (1 - E.outCubic(seg(t, tp, tp + 0.14))), pb[2]], { n: Math.max(0.01, kk > 0.99 ? n : kk), r: 0.3, seed: j + (flip ? 3 : 0) }); } } }); } });
      W.add({ a: A - 0.1, b: Z + 0.6, isl: isl.name, at: at(u0, -2.1, 2.2),
        draw: (g, t) => { const k = E.outBack(seg(t, tt + 0.1, tt + 0.45), 1.8); if (k < 0.01) return;
          W.draw.billSign(g, SG, { yaw: isl.yaw, s: 0.72 * k, h: 3.0, flip }); } });
    }
    S.sfx('wall_rise', tIn, { gain: 0.4 });
    S.sfx('mug_place', tIn + 0.1, { note: 'D6', gain: 0.35 });
    K6.forEach(j => { S.sfx('plate_clink', tPopL(j) + 0.12, { note: ['G6', 'A6', 'B6', 'D7', 'E7', 'G7'][j], gain: 0.5, pan: clamp((UL + (j - 2.5) * DU) / 6, -0.6, 0.6) });
      S.sfx('plate_clink', tPopR(j) + 0.12, { note: ['G6', 'A6', 'B6', 'D7', 'E7', 'G7'][j], gain: 0.5, pan: clamp((UR + (j - 2.5) * DU) / 6, -0.6, 0.6) }); });

    // ---- left diners (pay for themselves): calm
    const left = W.dinerRow({ isl: w.isl, u0: UL, du: DU, v: V, s: S_PEG, t0: tL, step: B / 4, a: tL - 0.2, b: Z + 0.6,
      mood: (st, m, t) => { st.mouth = 'smile'; st.look = -0.1; return st; } });
    // ---- right diners (split the bill): the stacks grow on 多く頼みました, each with a thought bubble (price tag going up)
    const right = W.dinerRow({ isl: w.isl, u0: UR, du: DU, v: V, s: S_PEG, t0: tR, step: B / 4, a: tR - 0.2, b: Z + 0.6,
      mood: (st, m, t) => {
        st.look = -0.2;
        if (t > tMore) { st.mouth = 'grin'; st.eyes = 'happy';
          for (let e2 = 0; e2 < order.length; e2++) if (order[e2].k === m.k) st.y += hop(t - tAdd(e2), 0.16, 0.1); }
        return st; } });
    right.forEach((m, j) => {
      const t1 = tAdd(order.findIndex(o => o.k === m.k));
      W.add({ a: t1 - 0.05, b: Z + 0.6, layer: 'front', draw: (g, t) => {
        const sc = E.outBack(seg(t, t1, t1 + 0.25), 2.4) * (1 - E.inBack(seg(t, Z + 0.05, Z + 0.5), 1.5)); if (sc < 0.02) return;
        const hp = [m.base[0], m.base[1] + 1.45 + 0.3 * (j % 2), m.base[2]], p = P(...hp); if (p[2] < 0.5) return;
        const kk = clamp(addsOf(m.k, t) / EXTRA[m.k]);
        W.draw.tagBubble(g, p[0], p[1] - 0.2 * p[3], 0.4 * p[3] * sc * (1 + 0.12 * pulse(t, lastAdd(m.k), 0.12)), { k: kk }); } });
    });
    order.forEach((o, e) => {
      const t = tAdd(e);
      S.sfx('plate_clink', t, { note: ['G6', 'A6', 'B6', 'D7', 'E7', 'G7', 'A7'][e % 7], gain: 0.62, pan: clamp((o.k - 2.5) * 0.15 + 0.4, -0.6, 0.6) });
      if (e % 3 === 0) S.sfx('price_tick', t, { pitch: e / 2, gain: 0.5 });
    });
    W.cam.punch(tMore, 0.016, 0.1);
    const tEnd = tAdd(order.length - 1) + 0.1;
    S.sfx('tuned_pop', tEnd, { gain: 0.45 }); W.cam.punch(tEnd, 0.02, 0.12);
    W.burst({ t: tEnd, at: at(UR, 0.3, 2.4), kind: 'sparkle', n: 10, r: 3.0, isl: isl.name });
  },
});
