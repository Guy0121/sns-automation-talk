// s4.js — line 4 of vox-handsome (stage). 「顔の良さが、見えない中身まで、良く見せてしまうのです。」
// The good-looking peg of L1 stands centre stage. On 顔の良さ a spotlight clunks on and a golden halo appears over its head; on 見えない
// the light pours down its body, which turns gold from the head to the feet (W.drawPegPour); on 中身 a warm glow inside; on 良く見せて the
// halo pulses big and the four onlookers at the sides get heart eyes and hop. Rules: API.md §Scene rules.
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's4', lines: [4],
  build(S, W) {
    const w = W.win(4), { A, Z, i } = w, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const D2R = Math.PI / 180, isl = W.ISL.stage, Y0 = isl.y, at = (u, v, h = 0) => W.loc(isl, u, v, h);

    // ---- times
    const tSpot = q(W.kwOr(i, '顔の良さ', w.t0), 4);
    const tHalo = tSpot + B / 2;
    const tPour = Math.max(tHalo + B, q(W.kwOr(i, '見えない', tSpot + 1.2), 4));
    const tIn = Math.max(tPour + B / 4, q(W.kwOr(i, '中身', tPour + 0.3), 4));
    const tGood = Math.max(tIn + B / 4, q(W.kwOr(i, '良く見せて', tIn + 0.35), 4));
    const tEnd = Math.max(tGood + B, q(W.kwOr(i, 'しまう', tGood + 0.6), 4));
    const POUR = 0.5;                                                     // seconds for the gold to run from the head to the feet

    // ---- the star peg (W.LOOK.handsome) and its gold pour
    const PEG = W.peg(Object.assign({ s: 1.4 }, W.LOOK.handsome)), base = at(0, -0.3, 0), YAW = isl.yaw * D2R;
    const dims = W.pegDims({ y: 0, s: PEG.s }, PEG), HEAD = dims.head, TOPH = HEAD + dims.rh + 0.05;
    const level = t => Y0 + lerp(TOPH, -0.05, E.inOutSine(seg(t, tPour, tPour + POUR)));     // world height of the gold edge
    const pegSt = t => {
      const st = { x: base[0], y: Y0 + 0.02 * Math.sin(W.lp(t, 1.1)), z: base[2], floorY: Y0, yaw: YAW + 0.08 * Math.sin(W.lp(t, 0.4)), s: PEG.s, eyes: 'dot', mouth: 'smile', t };
      if (t >= tSpot) { st.eyes = 'happy'; st.mouth = 'grin'; }
      if (t >= tGood && t < tGood + 0.45) st.wink = 1;
      st.y += hop(t - tGood, 0.3, 0.25);
      const kp = E.outBack(seg(t, tEnd - 0.1, tEnd + 0.12), 1.8);                         // しまう: a little "ta-da" with both hands
      if (kp > 0.001) { const rl = W.restHand(st, PEG, -1), rr = W.restHand(st, PEG, 1), L = W.local(st, -0.75, 1.55, 0.15), R = W.local(st, 0.75, 1.55, 0.15);
        st.hands = [[lerp(rl[0], L[0], kp), lerp(rl[1], L[1], kp), lerp(rl[2], L[2], kp)], [lerp(rr[0], R[0], kp), lerp(rr[1], R[1], kp), lerp(rr[2], R[2], kp)]]; }
      st.glow = 0.5 * E.outCubic(seg(t, tPour, tPour + POUR)) + 0.6 * pulse(t, tGood, 0.3);
      return st;
    };
    W.add({ a: A - 0.1, b: Z + 0.6, isl: 'stage', at: [base[0], Y0 + 1.2, base[2]],
      ground: (g, t) => W.shadow(g, base[0], Y0, base[2], 0.62, 0.22),
      draw: (g, t) => { const st = pegSt(t);
        if (t < tPour) W.drawPeg(g, PEG, st);
        else W.drawPegPour(g, PEG, st, level(t), { col: '#FFC93D', tint: 0.4 });
        W.topKnot(g, PEG, st, t >= tPour + 0.05 ? { col: W.lerpC(PEG.hair, W.hex('#FFC93D'), 0.4) } : {});
        if (t >= tPour && t < tPour + POUR + 0.15) {    // the bright running edge of the light
          const lv = level(t), e = P(base[0], lv, base[2]), k = 1 - seg(t, tPour + POUR, tPour + POUR + 0.15);
          W.glowAt(g, e, 0.9 * e[3], '255,240,170', 0.85 * k);
          for (let j = 0; j < 3; j++) W.draw.sparkle(g, e[0] + (j - 1) * 0.42 * e[3], e[1] + 0.05 * e[3] * Math.sin(t * 30 + j), 0.16 * e[3], k, '255,255,230'); }
        if (t >= tIn) {                                  // 中身: a warm light inside the chest
          const c = P(base[0], Y0 + dims.chest - 0.1, base[2] + 0.2), k = E.outCubic(seg(t, tIn, tIn + 0.25));
          W.glowAt(g, c, 0.75 * c[3] * (1 + 0.15 * Math.sin(W.lp(t, 2))), '255,250,215', 0.75 * k + 0.4 * pulse(t, tGood, 0.3)); } } });

    // ---- spotlight + halo
    const haloC = t => [base[0], Y0 + TOPH + 0.32 + 0.06 * Math.sin(W.lp(t, 0.9)) + hop(t - tGood, 0.3, 0.25), base[2]];
    W.add({ a: tSpot - 0.05, b: Z + 0.6, isl: 'stage', at: [base[0], Y0 + 0.05, base[2] + 0.3], draw: () => {},
      ground: (g, t) => { const k = E.outCubic(seg(t, tSpot, tSpot + 0.12)); W.draw.spot(g, base, { r: 1.35, a: k * (0.85 + 0.15 * pulse(t, tGood, 0.3)), top: [base[0], Y0 + 9, base[2] - 1], col: '255,240,190' }); } });
    W.add({ a: tSpot - 0.05, b: Z + 0.6, layer: 'front', draw: (g, t) => {   // the light cone over everything at the peg (soft, additive look)
      const k = E.outCubic(seg(t, tSpot, tSpot + 0.12)); if (k < 0.01) return; const tp = P(base[0], Y0 + 9, base[2] - 1), fp = P(base[0], Y0, base[2]);
      const gr = g.createLinearGradient(tp[0], tp[1], fp[0], fp[1]); gr.addColorStop(0, `rgba(255,246,200,${0.02 * k})`); gr.addColorStop(1, `rgba(255,246,200,${0.16 * k})`);
      const rr = 1.5 * fp[3]; g.beginPath(); g.moveTo(tp[0] - 0.2 * fp[3], tp[1]); g.lineTo(tp[0] + 0.2 * fp[3], tp[1]); g.lineTo(fp[0] + rr, fp[1]); g.lineTo(fp[0] - rr, fp[1]); g.closePath(); g.fillStyle = gr; g.fill(); } });
    W.add({ a: tHalo - 0.05, b: Z + 0.6, isl: 'stage', at: t => haloC(t),
      draw: (g, t) => { const k = E.outBack(seg(t, tHalo, tHalo + 0.3), 2.4), pl = pulse(t, tGood, 0.35);
        W.draw.halo(g, haloC(t), { r: 0.44 * k * (1 + 0.45 * pl), th: 0.1 * (1 + 0.5 * pl), a: clamp(k * 1.5), glow: 0.45 + 0.9 * pl + 0.25 * pulse(t, tHalo, 0.3) }); } });

    // ---- four onlookers at the sides: they turn to the star; heart eyes + hop on 良く見せて
    const FANS = [[-2.35, 0.55], [-2.85, 1.9], [2.35, 0.55], [2.85, 1.9]].map(([u, v], k) => ({ k, u, v, p: at(u, v, 0), peg: W.peg({ s: 0.85 }), tPop: A + 0.15 + k * B / 8 }));
    for (const f of FANS) {
      const face = Math.atan2(base[0] - f.p[0], base[2] - f.p[2]), front = YAW;
      W.person(f.peg, t => {
        const u = t - f.tPop; if (u < 0) return null;
        const kk = E.outCubic(seg(t, tSpot + 0.1, tSpot + 0.35));
        const st = { x: f.p[0], y: Y0 + hop(u, 0.26, 0.3) + 0.02 * Math.sin(W.lp(t, 1.3) + f.k), z: f.p[2], floorY: Y0,
          yaw: lerp(front, front + W.wrap180((face - front) / D2R) * D2R * 0.62, kk), s: 0.85 * Math.max(0.001, E.outElastic(u / 0.45, 0.4)), eyes: 'dot', mouth: 'smile' };
        if (t >= tPour) { st.eyes = 'wide'; st.mouth = 'o'; }
        if (t >= tGood + f.k * B / 8) { const kh = E.outBack(seg(t, tGood + f.k * B / 8, tGood + f.k * B / 8 + 0.2), 2.4); st.mouth = 'grin'; st.y += hop(t - tGood - f.k * B / 8, 0.26, 0.3) + hop(t - tEnd - f.k * B / 8, 0.24, 0.22);
          const r = W.restHand(st, f.peg, 1), c = W.local(st, 0.4, 1.35, 0.1); st.hands = [null, [lerp(r[0], c[0], kh), lerp(r[1], c[1], kh), lerp(r[2], c[2], kh)]];
          const prev = st.over; st.over = g => { if (prev) prev(g); W.heartEyes(g, f.peg, st, kh * (1 + 0.12 * Math.max(0, Math.sin((t - tGood) * Math.PI * 4)))); }; }
        return st; }, { a: A - 0.1, b: Z + 0.6, isl: 'stage' });
      W.burst({ t: tGood + f.k * B / 8, at: [f.p[0], Y0 + 1.6, f.p[2]], kind: 'hearts', n: 4, r: 0.6, isl: 'stage' });
    }
    W.burst({ t: tGood, at: [base[0], Y0 + 2.2, base[2]], kind: 'sparkle', n: 14, r: 1.8, isl: 'stage' });
    W.burst({ t: tPour + POUR, at: [base[0], Y0 + 0.1, base[2]], kind: 'stars', n: 8, r: 1.3, col: ['#FFD23F', '#FFF3B0', '#FFB13D'], isl: 'stage' });

    // ---- camera
    W.cam.key(A, W.cam.frame(isl, { dyaw: -12, pitch: 15, d: 12.5, h: 0.9, v: 0.4 }), 0.6, 'inOutCubic');
    W.cam.orbit(A + 0.6, Z - 0.05, 5, 0.3);
    W.cam.key(tSpot - 0.05, { tx: base[0], ty: Y0 + HEAD + 0.1, tz: base[2], d: 7.2, pitch: 8 }, 0.55, 'outCubic');
    W.cam.key(tPour - 0.05, { ty: Y0 + 1.15, d: 7.8, pitch: 11 }, POUR + 0.15, 'inOutSine');
    W.cam.key(tGood - 0.06, { ty: Y0 + 1.35, d: 12.5, pitch: 14 }, 0.45, 'outCubic');

    // ---- sound
    S.sfx('whoosh', A, { dur: 0.6, pitch: 1, sub: true, gain: 0.9 });
    FANS.forEach(f => S.sfx('bub', f.tPop, { note: ['G5', 'B5', 'D6', 'E6'][f.k], gain: 0.3, pan: f.u / 6 }));
    S.sfx('spot_on', tSpot, { gain: 0.75 }); W.cam.punch(tSpot, 0.02, 0.1);
    S.sfx('halo', tHalo, { gain: 0.6 }); S.sfx('glint', tHalo, { gain: 0.5 });
    S.sfx('glow', tPour, { gain: 0.65 }); S.sfx('shimmer', tPour + 0.05, { gain: 0.35, chord: 'C6' });
    S.sfx('sparkle', tPour + POUR, { gain: 0.45 });
    S.sfx('bloom', tIn, { gain: 0.5 });
    S.sfx('heart_pop', tGood, { gain: 0.6 }); W.beats.hit(tGood, 1.7);
    FANS.forEach(f => S.sfx('bub', tGood + f.k * B / 8, { note: ['D6', 'E6', 'G6', 'A6'][f.k], gain: 0.4, pan: f.u / 6 }));
    S.sfx('glint', tGood + 0.05, { gain: 0.45 });
    S.sfx('swish', tEnd, { gain: 0.35, pitch: 3 }); S.sfx('tuned_pop', tEnd, { gain: 0.35 });
  },
});
