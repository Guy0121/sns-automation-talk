// s6.js — line 6 of vox-handsome (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
// 「ところが、もっと大きかったのは、平均より下とされた人の損。約九パーセント少なかったのです。」 — the twist, same towers (scale island).
//   A          a small push-in on the two towers of line 5.
//   ところが    FREEZE: the picture greys out (freeze_hit, music stop), a '！' pops over the good-looking peg.
//   もっと      colour back + music break; the camera swings left (story turn) to reveal an empty third plate.
//   大きかった   the 'below average' person (drab grey, cap) pops in and its tower fills as high as the average one (coin_roll).
//   平均        a dashed level line glows across all three towers at the average height (af_lock).
//   下          a red arrow pops over the third peg; its face falls.
//   損          four coins jump off its tower one per 32nd and tumble off the island: the tower sinks clearly under the line; push-in.
//   九パーセント a red 3D 「−9%」 SLAMS over it, bigger than the 「+5%」 (impact, shake).
//   少なかった   the third peg slumps; the camera pulls back (riser) so 「−9%」 and 「+5%」 are compared side by side.
// Builds on W.cast.hs from s5.js (layout, towers, looks); falls back to the template default if s5 did not run.
window.GLYPHS = (window.GLYPHS || []).concat(['−', '%']);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's6', lines: [6],
  build(S, W) {
    const N = 6;
    const w = W.win(N), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P, hex: H } = W;
    const HS = W.cast && W.cast.hs;
    if (!HS) { W.beats.arrive(N); return; }
    const { ISN, at, LAY, pairU, pegBase, towerBase, FACE } = HS, isl = W.ISL[ISN];
    const kick = (u, tau = 0.25, wv = 15) => u <= 0 ? 0 : Math.exp(-u / tau) * Math.sin(wv * u);

    // =========================================================== beats
    const tF = q(W.kwOr(i, 'ところが', w.t0), 4);
    const tGo = Math.max(tF + 3 * B / 2, q(W.kwOr(i, 'もっと', tF + 0.75), 4));          // colour back, swing left, break
    const tBig = Math.max(tGo + B / 2, q(W.kwOr(i, '大きかった', tGo + 0.4), 4));      // third person + tower
    const nFill = 10, tFill = Array.from({ length: nFill }, (_, j) => tBig + B / 4 + j * B / 16);
    const tAvgL = Math.max(tFill[nFill - 1] + B / 2, q(W.kwOr(i, '平均', tBig + 1.1), 4)); // the level line
    const tDown = Math.max(tAvgL + B / 4, q(W.kwOr(i, '下', tAvgL + 0.4), 4));          // red arrow, sad face
    const tLoss = Math.max(tDown + B / 2, q(W.kwOr(i, '損', tDown + 0.7), 4));          // coins jump off
    const tOff = [0, 1, 2, 3].map(k => tLoss + k * B / 8);
    const t9 = Math.max(tOff[3] + B / 4, q(W.kwOr(i, '九パーセント', tLoss + 0.4), 4)); // 「−9%」 slam
    const tLess = Math.max(t9 + B, q(W.kwOr(i, '少なかった', t9 + 1), 4));             // slump + pull back
    const tRiser = Math.max(t9 + B / 2, q(L[i].t1 - 1.6, 2));

    // =========================================================== the freeze (ところが)
    W.cam.key(A, { d: HS.wide.d * 0.9 }, tF - A - 0.02, 'outCubic');
    W.beats.freeze(tF, tGo, { sat: 0.12, resume: 'break' });
    W.beats.bubble({ a: tF + B / 4, b: tGo + B / 2, kind: '！', r: 0.36, at: t => { const st = HS.pegSt[2](t); return st ? [st.x + 0.2, W.pegDims(st, HS.pegG).head + 0.6, st.z] : at(2, 0, 2.6); } });

    // =========================================================== the third person and its tower
    const T0 = HS.mkTower(0, { a: tBig - 0.05, b: Z + 0.6, ev: tFill.map(t => [t, 1]).concat(tOff.map(t => [t, -1])),
      sat: t => lerp(1, 0.55, E.inOutCubic(seg(t, tLoss, tLoss + 0.5))) });
    HS.towers[0] = T0;
    const b0 = pegBase(0);
    const st0 = t => { const u = t - tBig; if (u < 0) return null;
      const slump = E.inOutCubic(seg(t, tLess, tLess + 0.35));
      const st = { x: b0[0], y: isl.y + hop(u, 0.28, 0.4) + 0.02 * Math.sin(W.lp(t, 1.3) + 2), z: b0[2], floorY: isl.y, yaw: FACE + 0.08,
        s: LAY.ps * Math.max(0.001, E.outElastic(u / 0.5, 0.4)), q: 1 - 0.1 * slump - 0.06 * kick(t - t9, 0.12, 30), eyes: 'dot', mouth: 'smile', look: -0.05 };
      if (t >= tDown) { st.eyes = 'sad'; st.mouth = 'frown'; st.look = -0.12; }
      if (t >= tLoss && t < t9) { st.yaw += 0.5 * E.outCubic(seg(t, tLoss, tLoss + 0.15)); st.eyes = 'wide'; st.mouth = 'o'; }   // watches its coins fly off
      if (t >= t9 && t < t9 + 0.4) { st.eyes = 'wide'; st.mouth = 'o'; }
      st.sat = lerp(1, 0.75, slump);
      return st; };
    HS.pegSt[0] = st0;
    HS.peg0 = HS.mkPeg(0, st0, { a: tBig - 0.05, b: Z + 0.6 });
    W.burst({ t: tBig, at: b0, kind: 'dust', n: 1, r: 0.6, isl: ISN });
    S.sfx('bub', tBig, { note: 'A5', gain: 0.55, pan: -0.35 }); S.sfx('boing', tBig, { gain: 0.3, pan: -0.35 });
    S.sfx('coin_roll', tFill[0], { dur: tFill[nFill - 1] - tFill[0] + 0.1, gain: 0.7, pan: -0.3 });
    S.sfx('coin_catch', q(tFill[nFill - 1] + B / 8, 4), { gain: 0.5, pan: -0.3 });

    // =========================================================== the level line at the average height (平均)
    const lvl = 10 * LAY.ch + 0.03, xL = towerBase(0), xR = towerBase(2);
    const lineA = at(pairU(0) + LAY.towerDu - 0.95, LAY.v + 0.15, 0), lineB = at(pairU(2) + LAY.towerDu + 0.95, LAY.v + 0.15, 0);
    W.add({ a: tAvgL - 0.02, b: Z + 0.6, layer: 'obj', isl: ISN, at: [(xL[0] + xR[0]) / 2, isl.y + lvl, (xL[2] + xR[2]) / 2 + 0.6],
      draw: (g, t) => {
        const u = E.outCubic(seg(t, tAvgL, tAvgL + 0.3)); if (u <= 0.01) return;
        const p0 = P(lineA[0], isl.y + lvl, lineA[2]), p1w = [lerp(lineA[0], lineB[0], u), isl.y + lvl, lerp(lineA[2], lineB[2], u)], p1 = P(...p1w);
        const fl = 1 + 0.8 * pulse(t, tAvgL, 0.25) + 0.6 * pulse(t, tLoss + B / 2, 0.3);
        g.lineCap = 'round'; g.setLineDash([0.16 * p0[3], 0.12 * p0[3]]);
        g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]);
        g.strokeStyle = W.rgb(W.PAL.navy, 1, 1, 0.9); g.lineWidth = Math.max(5, 0.12 * p0[3] * fl); g.stroke();
        g.strokeStyle = '#FFFFFF'; g.lineWidth = Math.max(3, 0.07 * p0[3] * fl); g.stroke(); g.setLineDash([]);
        for (const p of [p0, p1]) { g.beginPath(); g.arc(p[0], p[1], Math.max(3, 0.07 * p[3]), 0, W.TAU); g.fillStyle = '#FFFFFF'; g.fill(); g.lineWidth = 2; g.strokeStyle = W.rgb(W.PAL.navy, 1, 1); g.stroke(); }
      } });
    S.sfx('af_lock', tAvgL, { gain: 0.7 }); S.sfx('swish', tAvgL, { gain: 0.35, pitch: 4, pan: -0.3 });
    W.cam.punch(tAvgL, 0.01, 0.1);
    // a soft spot under the average person while the line draws
    W.add({ a: tAvgL - 0.02, b: tLoss + 0.6, isl: ISN, at: pegBase(1), draw: () => {},
      ground: (g, t) => W.draw.spot(g, pegBase(1), { r: 0.75, a: E.outCubic(seg(t, tAvgL, tAvgL + 0.2)) * (1 - seg(t, tLoss, tLoss + 0.5)) }) });

    // =========================================================== 下: a red arrow over the third person
    W.add({ a: tDown - 0.02, b: Z + 0.6, layer: 'front', draw: (g, t) => {
      const st = st0(t); if (!st) return; const hd = W.pegDims(st, HS.peg0).head, p = P(st.x + 0.05, hd + 0.75 + 0.05 * Math.sin((t - tDown) * 6), st.z); if (p[2] < 0.6) return;
      const sc = E.outBack(seg(t, tDown, tDown + 0.22), 2.4) * (1 - E.inBack(seg(t, t9 - 0.15, t9), 1.5)); if (sc < 0.02) return;
      const r = 0.36 * p[3] * sc, dy = r * 0.25 * kick(t - tLoss, 0.2, 18);
      g.save(); g.translate(p[0], p[1] + dy); g.lineJoin = 'round';
      g.beginPath(); g.moveTo(-0.32 * r, -0.9 * r); g.lineTo(0.32 * r, -0.9 * r); g.lineTo(0.32 * r, 0); g.lineTo(0.72 * r, 0); g.lineTo(0, 0.85 * r); g.lineTo(-0.72 * r, 0); g.lineTo(-0.32 * r, 0); g.closePath();
      g.lineWidth = 0.22 * r; g.strokeStyle = '#23234A'; g.stroke(); g.fillStyle = '#FF4F5E'; g.fill();
      g.beginPath(); g.moveTo(-0.2 * r, -0.78 * r); g.lineTo(-0.2 * r, -0.12 * r); g.lineWidth = 0.1 * r; g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineCap = 'round'; g.stroke();
      g.restore(); } });
    S.sfx('deny', tDown, { gain: 0.6, pan: -0.35 }); S.sfx('bub', tDown, { note: 'D5', gain: 0.35, pan: -0.35 });
    W.cam.punch(tDown, 0.012, 0.1);

    // =========================================================== 損: four coins jump off and tumble off the island
    const away = [-isl.R[0], 0, -isl.R[2]], fwd = isl.F;
    tOff.forEach((t, k) => {
      const top = 10 - k, y0 = T0.base[1] + top * LAY.ch, dx = 0.45 + 0.2 * k, dz = -1.3 - 0.3 * k, up = 0.7 + 0.15 * (k % 3);
      W.add({ a: t, b: t + 1.2, isl: ISN, at: t2 => { const u = t2 - t; return [T0.base[0] + away[0] * dx * u * 2 + fwd[0] * dz * u, y0 + up * u * 3 - 6 * u * u, T0.base[2] + away[2] * dx * u * 2 + fwd[2] * dz * u]; },
        draw: (g, t2) => { const u = t2 - t; if (u < 0 || u > 1.15) return;
          const c = [T0.base[0] + away[0] * dx * u * 2 + fwd[0] * dz * u, y0 + up * u * 3 - 6 * u * u, T0.base[2] + away[2] * dx * u * 2 + fwd[2] * dz * u];
          const sp = 9 + 3 * k; W.draw.coin(g, c, { r: LAY.r * 0.8, n: [Math.sin(u * sp), Math.cos(u * sp), 0.35], sat: 0.9 }); } });
      S.sfx('coin_bounce', t, { pitch: 2 - 2 * k, gain: 0.55, pan: -0.45 });
    });
    S.sfx('coin_fall_far', tOff[3] + B / 4, { dur: 1.1, gain: 0.35, pan: -0.6 });
    W.burst({ t: tLoss, at: [T0.base[0], T0.base[1] + 10 * LAY.ch, T0.base[2]], kind: 'poof', n: 6, r: 0.8, isl: ISN });

    // =========================================================== 九パーセント: 「−9%」 slams, bigger than 「+5%」
    const p9 = at(pairU(0) + LAY.towerDu - 0.1, LAY.v + 0.15, (HS.p5 ? HS.p5[1] - isl.y : 2.9) + 0.15);
    W.beats.word3d({ text: '−9%', at: p9, h: 1.2, a: t9, b: Z + 0.5, isl: ISN, rise: 'pop', side: H('#C81E3C'), side2: H('#FF6B7D'), face: H('#FFF1F2'),
      lw: 11, depth: 0.2, k: 3, sound: 'stamp' });
    S.sfx('impact_boom', t9, { gain: 0.7 });
    W.flash(t9, 0.18, 0.08, '255,120,130');
    W.burst({ t: t9 + 0.02, at: [p9[0], p9[1] - 0.3, p9[2]], kind: 'stars', n: 8, r: 1.5, col: ['#FF4F5E', '#FFFFFF', '#FFD23F'], isl: ISN });
    // 少なかった: the sign throbs once, the person slumps
    S.sfx('thud', tLess, { gain: 0.5, pan: -0.3 }); S.sfx('glance', tLess, { pitch: -5, gain: 0.4, pan: -0.3 });
    W.cam.punch(tLess, 0.015, 0.12);

    // =========================================================== camera
    const wideAll = W.cam.frame(isl, { u: pairU(1) + 0.15, v: 0, h: 2.6, dyaw: -10, pitch: 13, d: 13.6 });
    W.cam.key(tGo, wideAll, 0.55, 'inOutCubic');
    S.sfx('whoosh', tGo, { dur: 0.55, pitch: -1, sub: true, gain: 0.85 });
    W.cam.orbit(tGo + 0.55, tLoss - 0.05, 3.5, 0.25);
    { const tg = at(pairU(0) + 0.45, LAY.v, 2.3);
      W.cam.key(tLoss - B / 8, { tx: tg[0], ty: tg[1], tz: tg[2], d: 9.0, pitch: 11 }, 0.4, 'outCubic'); }
    W.cam.key(t9, { d: 8.4 }, 0.25, 'outExpo');
    { const tg = at(pairU(1) + 0.05, LAY.v, 2.65);
      W.cam.key(tRiser, { yaw: isl.yaw - 4, tx: tg[0], ty: tg[1], tz: tg[2], d: wideAll.d + 1.8, pitch: 12 }, Math.max(0.6, Z - 0.1 - tRiser), 'inOutSine'); }
    W.focus(A, Z + 0.1, () => ({ y: 1080, half: 480 }));
    S.sfx('swish', q(Z - 0.3, 4), { gain: 0.3, pitch: -2 });
  },
});
