// s5.js — line 5 of vox-handsome (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
// 「実際の給料を調べた研究でも、見た目がいい人は、約五パーセント多くもらっていました。」 — the salary towers (scale island).
//   A        whip to the scale island: two people stand beside two empty tower plates — 'average' (blue, centre) and 'good-looking'
//            (lilac, sparkly, right). The left plate (k = 0) stays empty for line 6 (the 'below average' person, s6.js).
//   実際      both pegs pop in.
//   給料      coins rain onto both plates in turns (one per 32nd, alternating average / good-looking): the two towers rise together.
//   (end)     coin_catch + sparkle on both tops.
//   見た目     the good-looking peg turns to camera, winks, sparkles; the camera pushes toward its tower.
//   約 五     two more coins drop on the good-looking tower only: it ends slightly taller.
//   パーセント chunky 3D 「+5%」 rises over it (stamp + confetti).   多く  the tower glows.   もらって  he cheers (hop).
//   (tail)    the average peg glances at the taller tower: '…'.
// Hand-off to s6.js through W.cast.hs (layout, the towers with their coin events, the three looks, peg states, mkTower / mkPeg).
// Rules (API.md §Scene rules): times only from S.L / S.kw / W.kwOr, snapped with S.q (S.B = 0.5 s); camera keys only inside [A, Z].
window.GLYPHS = (window.GLYPHS || []).concat(['+', '%']);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's5', lines: [5],
  build(S, W) {
    const N = 5;
    const w = W.win(N), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P, hex: H } = W;
    const D2R = Math.PI / 180;
    const ISN = W.ISL.scale ? 'scale' : w.isl, isl = W.ISL[ISN];
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);
    const Z6 = W.win(6).Z;
    const kick = (u, tau = 0.25, wv = 15) => u <= 0 ? 0 : Math.exp(-u / tau) * Math.sin(wv * u);

    // =========================================================== shared cast (s6 builds on it)
    // pairs left -> right: 0 'below average' (line 6), 1 average, 2 good-looking. Each pair = a peg + its coin tower to its right.
    const LAY = { gap: 2.5, v: 0.1, pegDu: -0.6, towerDu: 0.45, ch: 0.2, r: 0.5, ps: 0.95 };
    // the three looks of the film (props.js W.LOOK: the same faces as the portraits of lines 2-4); fallback if props.js lacks them
    const LK = W.LOOK || {};
    const LOOK = [
      Object.assign({ cap: H('#8E93B5') }, LK.plain || { body: H('#B9BED8'), skin: H('#F3D3BC'), hair: H('#5A5468'), cap: H('#8E93B5'), style: 3, ph: 0.2 }),   // below average
      Object.assign({ cap: H('#FFC23D') }, LK.average || { body: H('#FFC23D'), skin: H('#FFD7B8'), hair: H('#3A2E2A'), style: 1, ph: 0.6 }),                   // average
      Object.assign({ cap: H('#5CC8FF') }, LK.handsome || { body: H('#5CC8FF'), skin: H('#FFE3CC'), hair: H('#8A4B2A'), style: 2, ph: 0.8 }),                 // good-looking
    ];
    const pairU = k => (k - 1) * LAY.gap;
    const pegBase = k => at(pairU(k) + LAY.pegDu, LAY.v, 0);
    const towerBase = k => at(pairU(k) + LAY.towerDu, LAY.v + 0.15, 0);
    const FACE = isl.yaw * D2R;
    // sparkly glints around a head (the good-looking look): screen-space 4-point stars, loop-safe twinkle
    function glints(g, st, peg, t, amt = 1) {
      if (amt <= 0.01) return;
      const d = W.pegDims(st, peg), hd = d.head, r = d.rh;
      [[-1.25, 0.55, 0], [1.3, 0.2, 1.7], [0.55, 1.25, 3.1], [-0.8, -0.35, 4.4]].forEach(([u, h, ph]) => {
        const tw = 0.5 + 0.5 * Math.sin(W.lp(t, 1.4) * 1 + ph), p = P(st.x + Math.cos(st.yaw || 0) * u * r, hd + h * r, st.z - Math.sin(st.yaw || 0) * u * r);
        if (p[2] < 0.6) return; W.draw.sparkle(g, p[0], p[1], Math.max(1.5, 0.05 * p[3] * (0.6 + 0.6 * tw)), amt * (0.35 + 0.65 * tw), '255,246,190');
      });
    }
    // a person of the cast: st(t) returns a peg state (null = hidden)
    function mkPeg(k, stFn, o = {}) {
      const peg = W.peg(Object.assign({ s: LAY.ps }, LOOK[k]));
      W.person(peg, t => { const st = stFn(t); if (st && k === 2) { const prev = st.over, ga = st.glints ?? 1; st.over = g => { if (prev) prev(g); glints(g, st, peg, t, ga); }; } return st; },
        { a: o.a, b: o.b, isl: ISN });
      return peg;
    }
    // a coin tower: ev = [[t, +n | -n], ...] (coins landing / leaving); the next landing coin falls in from above
    function mkTower(k, o) {
      const base = towerBase(k), T = { k, base, ev: o.ev || [], ch: LAY.ch, r: LAY.r, sat: o.sat || (() => 1), glow: o.glow || (() => 0) };
      const popK = t => E.outBack(seg(t, o.a, o.a + 0.3), 2) * (o.out !== undefined ? 1 - E.inBack(seg(t, o.out, o.out + 0.3), 1.6) : 1);
      T.height = t => { let h = 0; for (const [tt, d] of T.ev) { if (t < tt) continue; const u = clamp((t - tt) / 0.14); h += d * LAY.ch * (d > 0 ? E.outBack(u, 2.2) : E.inOutCubic(u)); } return Math.max(0, h); };
      T.count = t => T.ev.reduce((c, [tt, d]) => c + (t >= tt ? d : 0), 0);
      T.top = t => [base[0], base[1] + T.height(t), base[2]];
      T.pop = popK;
      W.add({ a: o.a - 0.05, b: o.b, isl: ISN, at: [base[0], base[1] + 0.8, base[2]],
        ground: (g, t) => { const s = popK(t); if (s > 0.01) { W.shadow(g, base[0], base[1], base[2], LAY.r * 1.3 * s, 0.22);
          if (W.ISO.groundCircle(g, base[0], base[1] + 0.012, base[2], LAY.r * 1.32 * s, 20)) { g.fillStyle = W.rgb(H('#FFFFFF'), 1, 1, 0.55); g.fill(); g.lineWidth = 3; g.strokeStyle = W.rgb(W.PAL.navy, 1, 1, 0.25); g.stroke(); } } },
        draw: (g, t) => {
          const s = popK(t); if (s < 0.01) return;
          const h = T.height(t) * s, gl = T.glow(t);
          if (gl > 0.01) W.glowAt(g, P(base[0], base[1] + h * 0.6, base[2]), (0.9 + h * 0.6) * P(...base)[3], '255,226,110', 0.75 * gl);
          if (h > 0.02) W.draw.coinStack(g, base, { h, r: LAY.r * s, step: LAY.ch, sat: T.sat(t) });
          for (const [tt, d] of T.ev) { if (d <= 0) continue; const u = (t - (tt - 0.2)) / 0.2; if (u <= 0 || u >= 1) continue;
            const y0 = base[1] + T.height(tt - 1e-4); W.draw.coin(g, [base[0], y0 + 2.8 * (1 - E.inQuad(u)) + LAY.ch * 0.5, base[2]], { r: LAY.r * 0.95, n: [0, 1, 0.3], sat: T.sat(t) }); }
        } });
      return T;
    }
    W.cast = W.cast || {};
    const HS = W.cast.hs = { ISN, at, LAY, LOOK, pairU, pegBase, towerBase, FACE, mkPeg, mkTower, glints, towers: [], pegSt: [] };

    // =========================================================== beats (keywords -> grid)
    const tPeg = [q(W.kwOr(i, '実際', A + 0.3), 4), 0]; tPeg[1] = tPeg[0] + B / 4;
    const tPay = Math.max(tPeg[1] + B / 4, q(W.kwOr(i, '給料', A + 0.6), 4));            // coin rain starts
    const nRain = 10, stepR = B / 8;                                                     // per tower; landings alternate avg / good
    const tAvg = Array.from({ length: nRain }, (_, j) => tPay + 2 * j * stepR), tGood = tAvg.map(t => t + stepR);
    const tFull = tGood[nRain - 1] + stepR;                                               // both towers full: coin_catch
    const tLook = Math.max(tFull + B / 2, q(W.kwOr(i, '見た目', tFull + 0.6), 4));       // good-looking peg: turn, wink, sparkle
    const tNice = Math.max(tLook + B / 4, q(W.kwOr(i, 'いい人', tLook + 0.4), 4));
    const tX1 = Math.max(tNice + B / 4, q(W.kwOr(i, '約', tNice + 0.3), 4)), tX2 = tX1 + B / 4;   // two extra coins (約 / 五)
    const t5 = Math.max(tX2 + B / 8, q(W.kwOr(i, 'パーセント', tX2 + 0.2), 4));           // 「+5%」
    const tMore = Math.max(t5 + B / 2, q(W.kwOr(i, '多く', t5 + 0.7), 4));              // glow
    const tGet = Math.max(tMore + B / 4, q(W.kwOr(i, 'もらって', tMore + 0.3), 4));      // cheer + hop
    const tPeek = Math.max(tGet + B, q(L[i].t1 - 0.5, 4));                              // the average peg glances: '…'

    // =========================================================== the two pegs and towers of this line
    const towAvg = mkTower(1, { a: tPeg[0], b: Z6 + 0.6, ev: tAvg.map(t => [t, 1]) });
    const towGood = mkTower(2, { a: tPeg[1], b: Z6 + 0.6, ev: tGood.map(t => [t, 1]).concat([[tX1, 1], [tX2, 1]]),
      glow: t => 0.9 * pulse(t, tMore, 0.45) + 0.25 * seg(t, tMore, tMore + 0.3) * (1 - seg(t, Z - 0.4, Z)) });
    HS.towers[1] = towAvg; HS.towers[2] = towGood;
    HS.t5 = t5;
    // the average peg: idle bounce, glances at the taller tower at the end
    const bA = pegBase(1);
    HS.pegSt[1] = t => { const u = t - tPeg[0]; if (u < 0) return null;
      const st = { x: bA[0], y: isl.y + hop(u, 0.28, 0.4) + 0.025 * Math.sin(W.lp(t, 1.3)), z: bA[2], floorY: isl.y, yaw: FACE - 0.12, s: LAY.ps * Math.max(0.001, E.outElastic(u / 0.5, 0.4)),
        eyes: 'dot', mouth: 'smile', look: -0.05 };
      const peek = E.inOutCubic(seg(t, tPeek, tPeek + 0.25)) * (1 - E.inOutCubic(seg(t, Z6 - 0.2, Z6 + 0.1)));
      st.yaw += 0.75 * peek;
      if (t >= tFull && t < tFull + 0.35) { st.eyes = 'happy'; st.mouth = 'grin'; }
      if (peek > 0.5 && t < Z) { st.mouth = 'flat'; st.look = 0.05; }
      return st; };
    // the good-looking peg: pop, turn to camera + wink on 見た目, cheer on もらって
    const bG = pegBase(2);
    HS.pegSt[2] = t => { const u = t - tPeg[1]; if (u < 0) return null;
      const st = { x: bG[0], y: isl.y + hop(u, 0.28, 0.4) + hop(t - tGet, 0.3, 0.32) + hop(t - tNice, 0.2, 0.12) + 0.025 * Math.sin(W.lp(t, 1.3) + 1), z: bG[2], floorY: isl.y,
        yaw: FACE + 0.1, s: LAY.ps * Math.max(0.001, E.outElastic(u / 0.5, 0.4)), eyes: 'dot', mouth: 'smile', look: -0.05, blush: 1 };
      const turn = E.outBack(seg(t, tLook, tLook + 0.22), 1.8) * (1 - E.inOutCubic(seg(t, tX1, tX1 + 0.3)));
      st.yaw += -0.35 * turn;
      if (t >= tLook && t < tX1) { st.wink = 1; st.mouth = 'grin'; }
      // cheer: both hands up from もらって, then back down
      const ch = E.outBack(seg(t, tGet - 0.05, tGet + 0.15), 1.6) * (1 - E.inOutCubic(seg(t, tGet + 0.7, tGet + 1.0)));
      if (ch > 0.001) { const pg = HS.pegG, dm = W.pegDims({ y: 0, s: st.s }, pg);
        st.hands = [-1, 1].map(sd => { const r = W.restHand(st, pg, sd), c = W.local(st, sd * 0.42 * st.s, dm.head + 0.25, 0.08); return [lerp(r[0], c[0], ch), lerp(r[1], c[1], ch), lerp(r[2], c[2], ch)]; });
        if (ch > 0.5) { st.eyes = 'happy'; st.mouth = 'grin'; } }
      st.glints = 1 + 1.5 * pulse(t, tLook, 0.35);
      return st; };
    HS.pegA = mkPeg(1, t => HS.pegSt[1](t), { a: tPeg[0] - 0.05, b: Z6 + 0.6 });
    HS.pegG = mkPeg(2, t => HS.pegSt[2](t), { a: tPeg[1] - 0.05, b: Z6 + 0.6 });
    if (W.petals) W.petals({ a: tLook - 0.1, b: tGet + 1.0, n: 9, r: 0.55, h: 1.6, fall: 1.5, seed: 51, isl: ISN,
      at: t => { const st = HS.pegSt[2](t) || { x: bG[0], y: isl.y, z: bG[2] }; return [st.x, st.y + 1.2, st.z]; } });
    tPeg.forEach((tp, k) => { const b0 = pegBase(k + 1); W.burst({ t: tp, at: b0, kind: 'dust', n: 1, r: 0.6, isl: ISN });
      S.sfx('bub', tp, { note: ['D6', 'G6'][k], gain: 0.5, pan: k ? 0.3 : -0.05 }); });

    // =========================================================== effects of the beats
    // coin rain: a tick per landing (pitch climbs with each pair), panned to its tower
    tAvg.forEach((t, j) => { S.sfx('price_tick', t, { pitch: j, gain: 0.55, pan: -0.05 }); });
    tGood.forEach((t, j) => { S.sfx('price_tick', t, { pitch: j + 0.5, gain: 0.55, pan: 0.35 }); });
    S.sfx('coin_drop', tPay - B / 2, { dur: 0.25, f0: 2600, f1: 1500, gain: 0.35 });
    S.sfx('coin_catch', tFull, { gain: 0.75 });
    for (const T of [towAvg, towGood]) W.burst({ t: tFull, at: [T.base[0], T.base[1] + nRain * LAY.ch + 0.2, T.base[2]], kind: 'sparkle', n: 8, r: 0.9, isl: ISN });
    W.beats.hit(tFull, 1);
    // 見た目がいい人: sparkle + glint on the good-looking peg
    { const hd = W.pegDims({ y: isl.y, s: LAY.ps }, HS.pegG).head;
      W.burst({ t: tLook, at: [bG[0], hd + 0.2, bG[2]], kind: 'sparkle', n: 14, r: 1.1, col: ['#FFF6BE', '#FFFFFF', '#FFC94D'], isl: ISN });
      W.burst({ t: tNice, at: [bG[0], hd + 0.1, bG[2]], kind: 'stars', n: 5, r: 0.8, col: ['#FFD23F', '#FFFFFF'], isl: ISN }); }
    S.sfx('sparkle', tLook, { gain: 0.6, pan: 0.35 }); S.sfx('glance', tLook, { pitch: 5, gain: 0.45, pan: 0.35 });
    S.sfx('glint', tNice, { gain: 0.8, pan: 0.35 });
    // the two extra coins on the good-looking tower
    [tX1, tX2].forEach((t, j) => { S.sfx('price_tick', t, { pitch: 12 + 2 * j, gain: 0.8, pan: 0.4 }); W.cam.punch(t, 0.012, 0.08); });
    S.sfx('coin_catch', tX2, { gain: 0.55, pan: 0.4 });
    // 「+5%」 over the good-looking tower (stays through line 6 for the comparison with 「−9%」)
    const p5 = at(pairU(2) + LAY.towerDu - 0.2, LAY.v + 0.15, (nRain + 2) * LAY.ch + 0.85);
    HS.p5 = p5;
    W.beats.word3d({ text: '+5%', at: p5, h: 0.8, a: t5, b: Z6 + 0.5, isl: ISN, rise: 'up', side: H('#18A77E'), side2: H('#7EE8B9'), face: H('#FFFFFF'), lw: 10, depth: 0.16, k: 2 });
    S.sfx('glow', tMore, { gain: 0.55, pan: 0.35 });
    W.burst({ t: tMore, at: [towGood.base[0], towGood.base[1] + 1.0, towGood.base[2]], kind: 'sparkle', n: 10, r: 1.0, isl: ISN });
    S.sfx('boing', tGet, { gain: 0.45, pan: 0.35 }); S.sfx('bub', tGet, { note: 'B5', gain: 0.4, pan: 0.35 });
    W.beats.bubble({ a: tPeek, b: q(W.kwOr(i + 1, 'ところが', Z + 0.25), 4) + B / 2, kind: '…', r: 0.3, at: t => { const st = HS.pegSt[1](t); return st ? [st.x - 0.25, W.pegDims(st, HS.pegA).head + 0.55, st.z] : bA; } });

    // =========================================================== camera: face-on (fair comparison), subjects low in the frame,
    // a short push onto the good-looking face on 見た目, back out for 約五パーセント
    const mid = (pairU(1) + pairU(2)) / 2 + 0.3;
    const wide = W.cam.frame(isl, { u: mid, v: 0, h: 2.4, dyaw: -9, pitch: 13, d: 11.0 });
    HS.wide = wide;
    W.cam.key(A, wide, 0.6, 'inOutCubic');
    S.sfx('whoosh', A, { dur: 0.6, pitch: 1, sub: true, gain: 0.9 });
    W.cam.orbit(A + 0.6, Z - 0.05, 3.6, 0.3);
    { const hd = W.pegDims({ y: isl.y, s: LAY.ps }, HS.pegG).head, tg = [bG[0], hd - 0.15, bG[2]];
      W.cam.key(tLook - B / 8, { tx: tg[0], ty: tg[1], tz: tg[2], d: 6.2, pitch: 9 }, 0.32, 'outCubic');
      W.cam.key(tX1 - B / 8, { tx: wide.tx, ty: wide.ty, tz: wide.tz, d: wide.d, pitch: wide.pitch }, 0.45, 'inOutCubic');
      S.sfx('swish', tX1 - B / 8, { gain: 0.35, pitch: 2 }); }
    W.focus(A, Z + 0.1, () => ({ y: 1080, half: 470 }));
  },
});
