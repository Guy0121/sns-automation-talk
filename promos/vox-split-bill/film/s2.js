// s2.js — line 2 of vox-split-bill: setup. 「六人の食事で、お金の払い方だけを変えて、何を頼むか調べた実験がありました。」
// The class island is the restaurant: a long cloth table, a bill sign hanging above it. The camera whips in; on 六人 the six diners pop in (one per 1/16);
// the sign flips 「自分で払う」 -> 「みんなで割る」 on 払い方 and back on 変えて; on 頼む six plates land one per 1/16; on 実験 a happy wave runs along the row.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's2', lines: [2],
  build(S, W) {
    const N = 2;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const isl = W.ISL[w.isl];
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);

    const tRoku = q(W.kwOr(i, '六人', A + 0.35), 4);
    const tFlip1 = q(W.kwOr(i, '払い方', A + 1.6), 4), tFlip2 = q(W.kwOr(i, '変えて', tFlip1 + 1.2), 4);
    const tOrder = q(W.kwOr(i, '頼む', A + 3.2), 4), tExp = q(W.kwOr(i, '実験', Z - 1.3), 4);
    const TB = at(0, 0.5, 0), TH = 0.6, DU = 1.3, V = -0.8, S_PEG = 1.3, SIGN = at(0, -2.5, 0);

    // ---- camera: whip in tight on the table (the first key is at A), a slow pull-up to show the sign, a push-in on the experiment
    W.cam.key(A, W.cam.frame(isl, { u: 0, v: 0.3, h: 3.1, dyaw: 12, pitch: 15, d: 13.2 }), 0.5, 'inOutCubic');
    S.sfx('whoosh', A, { dur: 0.5, pitch: 1, sub: true, gain: 0.9 });
    W.cam.orbit(A + 0.5, Z - 0.05, 4, 0.3);
    W.cam.key(tFlip1 - 0.1, { d: 13.8, pitch: 17, ty: isl.y + 3.2 }, 0.9, 'inOutSine');
    W.cam.key(tExp - 0.1, { d: 12.6, pitch: 14, ty: isl.y + 3.0 }, 0.8, 'inOutSine');

    // ---- the restaurant: table + the six plates + the bill sign (static furniture alive from A - 0.1 to Z + 0.6)
    const tIn = A + 0.15;
    const flipAt = t => E.outBack(seg(t, tFlip1, tFlip1 + 0.32), 1.5) + (E.outBack(seg(t, tFlip2, tFlip2 + 0.32), 1.5));
    const plateT = j => tOrder + j * B / 4;
    const plateAt = j => { const p = at((j - 2.5) * DU, 0.15, 0); return [p[0], isl.y + TH, p[2]]; };
    W.add({ a: A - 0.1, b: Z + 0.6, isl: isl.name, at: at(0, 1.2, 0.5),
      ground: (g, t) => { const k = E.outCubic(seg(t, tIn, tIn + 0.3)); W.shadow(g, TB[0] + 0.3, TB[1], TB[2] + 0.3, 5.0 * k, 0.16 * k); },
      draw: (g, t) => { const k = E.outBack(seg(t, tIn, tIn + 0.35), 1.6); if (k < 0.01) return;
        W.draw.table(g, TB, { len: 8.4 * k, d: 1.5, h: TH, yaw: isl.yaw, col: W.hex('#FFF8EA'), hem: W.hex('#FF8A6B'),
          onTop: g2 => { for (let j = 0; j < 6; j++) { const tp = plateT(j), kk = E.outBack(seg(t, tp, tp + 0.22), 2.2); if (kk < 0.01) continue; const pb = plateAt(j);
            W.draw.plateStack(g2, [pb[0], pb[1] + 0.6 * (1 - E.outCubic(seg(t, tp, tp + 0.15))), pb[2]], { n: kk > 0.99 ? 1 : kk, r: 0.44, seed: j }); } } }); } });
    W.add({ a: A - 0.1, b: Z + 0.6, isl: isl.name, at: at(0, -2.5, 3.0),
      ground: (g, t) => { const k = E.outCubic(seg(t, tIn + 0.1, tIn + 0.4)); W.shadow(g, SIGN[0], SIGN[1], SIGN[2], 0.5 * k, 0.2); },
      draw: (g, t) => { const k = E.outBack(seg(t, tIn + 0.1, tIn + 0.45), 1.8); if (k < 0.01) return;
        W.draw.billSign(g, SIGN, { yaw: isl.yaw, s: 1.2 * k, h: 1.9, flip: flipAt(t) }); } });
    S.sfx('wall_rise', tIn, { gain: 0.45 });
    S.sfx('mug_place', tIn + 0.1, { note: 'G5', gain: 0.4 });
    for (let j = 0; j < 6; j++) S.sfx('plate_clink', plateT(j), { note: ['G6', 'A6', 'B6', 'D7', 'E7', 'G7'][j], gain: 0.9, pan: clamp((j - 2.5) * DU / 6, -0.6, 0.6) });

    // ---- the six diners pop in on 六人 (one per 1/16)
    const row = W.dinerRow({ isl: w.isl, u0: 0, du: DU, v: V, s: S_PEG, t0: tRoku, step: B / 4, a: tRoku - 0.2, b: Z + 0.6,
      mood: (st, m, t) => {
        if (t > tFlip1 && t < tFlip2 + 0.6) { st.look = 0.35; st.mouth = 'o'; }              // they watch the sign flip
        if (t > tOrder + m.j * B / 4 && t < tExp) { st.mouth = 'grin'; st.eyes = 'happy'; }   // plates landed: pleased
        const tw = tExp + m.j * B / 4;                                                         // the happy wave on 実験
        if (t > tw) { st.eyes = 'happy'; st.mouth = 'grin'; st.y += hop(t - tw, 0.3, 0.28); }
        return st; } });
    for (let j = 0; j < 6; j++) S.sfx('boing', tExp + j * B / 4, { gain: 0.22, pan: clamp((j - 2.5) * 0.2, -0.6, 0.6) });
    for (let j = 0; j < 6; j++) { const tw = tExp + j * B / 4; W.cam.punch(tw, 0.004, 0.07); }
    S.sfx('card_flip_tick', tFlip1, { gain: 0.8 }); S.sfx('tuned_pop', tFlip1 + 0.3, { gain: 0.45 });
    S.sfx('card_flip_tick', tFlip2, { gain: 0.8 }); S.sfx('tuned_pop', tFlip2 + 0.3, { gain: 0.35 });
    W.cam.punch(tFlip1 + 0.3, 0.012, 0.1); W.cam.punch(tFlip2 + 0.3, 0.012, 0.1);
    W.burst({ t: tExp, at: at(0, 0.3, 2.6), kind: 'sparkle', n: 12, r: 3.4, isl: isl.name });
    S.sfx('app_ping', tExp, { gain: 0.35 });
  },
});
