// s3.js — line 3 of vox-gift (E ミニチュア3D). The GIVERS' prediction as a physical chart: five gifts from plain to gold, and behind each a stack of heart
// blocks that rises like a staircase. The hero climbs it like a champion. The chart itself (W.CHART) is shared with s4, which flattens it.
window.GLYPHS = (window.GLYPHS || []).concat(['図高予想']);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's3', lines: [3],
  build(S, W) {
    const w = W.win(3), { A, Z, i } = w, B = S.B, q = S.q, { E, clamp, lerp, seg, pulse, hop, P } = W, H = W.hex, isl = W.ISL.market, at = (u, v, h = 0) => W.loc(isl, u, v, h), YAW = isl.yaw, D2R = Math.PI / 180;
    const tWho = Math.max(q(A + 0.45, 4), q(W.kwOr(i, 'あげた人', A + 0.3), 4)), tBox = q(W.kwOr(i, '高い物', A + 1.1), 4), tThx = q(W.kwOr(i, '相手', A + 1.9), 4), tWalk = q(W.kwOr(i, 'はずだ', A + 2.9), 4);
    const w4 = W.win(4), END = w4.Z + 0.6;
    // ---------------------------------------------------------------- the chart (shared state)
    const N = 5, HB = 0.68, DU = 1.3, V0 = -0.7, FLAT = 3;
    const CH = W.CHART = { N, HB, DU, V0, FLAT, up: [1, 2, 3, 4, 5], tBox: [], tRise: [], tFlat: 1e9, u: k => (k - (N - 1) / 2) * DU, wob: 0 };
    for (let k = 0; k < N; k++) { CH.tBox.push(tBox + k * B / 4); CH.tRise.push(q(tThx + k * B / 4 * (tWalk - tThx > 1.3 ? 1.5 : 1), 8)); }
    // top height of column k (floor = 0): rises on its beat, slams to the common height at CH.tFlat
    CH.h = (k, t) => { const u = E.outBack(seg(t, CH.tRise[k], CH.tRise[k] + 0.26), 1.7), h0 = CH.up[k] * HB * u; if (t < CH.tFlat) return h0;
      const f = t - CH.tFlat, hF = FLAT * HB, c = clamp(f / 0.17); return lerp(h0, hF, E.inQuad(c)) + (f > 0.17 ? Math.sign(h0 - hF) * 0.2 * Math.exp(-(f - 0.17) / 0.12) * Math.abs(Math.sin((f - 0.17) * 20)) : 0); };
    CH.top = (k, t) => at(CH.u(k), V0, CH.h(k, t));
    const ROW = [H('#FF86AE'), H('#FF6E9E')];
    for (let k = 0; k < N; k++) { const c = at(CH.u(k), V0), bx = 1.16;
      W.add({ a: A - 0.1, b: END, isl: 'market', at: at(CH.u(k), V0, 1), ground: (g, t) => { const h = CH.h(k, t); W.ISO.poly(g, W.oboxFaces(at(CH.u(k), V0, 0.012), W.frameOf(c, YAW).R, [0, 1, 0], W.frameOf(c, YAW).F, 1.24, 0.001, 1.24)[1].pts, W.rgb(H('#F3B9D4'), 1, 1), false); if (h > 0.05) W.shadow(g, ...c, 0.8, 0.2); },
        draw: (g, t) => { const h = CH.h(k, t); if (h < 0.02) return; const glow = t > CH.tFlat ? 0 : pulse(t, CH.tRise[k], 0.2);
          // blocks hang from the top, so a growing column pushes up out of the floor
          const parts = []; for (let top = h; top > 0.01; top -= HB) parts.push([Math.max(0, top - HB), top]); parts.reverse();
          parts.forEach(([y0, y1], j) => { const idx = parts.length - 1 - j; W.draw.box(g, [c[0], c[1] + y0 + 0.015, c[2]], { sx: bx, sy: y1 - y0 - 0.03, sz: bx, yaw: YAW, col: ROW[idx % 2], top: H('#FFE3EC'), light: 1.42 + 0.25 * glow });
            if (y1 - y0 > HB * 0.7) W.draw.heart(g, at(CH.u(k), V0 + bx / 2 + 0.03, (y0 + y1) / 2), { s: 0.4 * (1 + 0.2 * glow), col: H('#FFFFFF') }); }); } }); }
    // the gifts in front, plain → gold (stay through line 4)
    CH.boxPulse = [];   // s4 adds [t, k]
    for (let k = 0; k < N; k++) { const G = W.GIFTS[k], c = at(CH.u(k), V0 + 1.5);
      W.add({ a: CH.tBox[k], b: END, isl: 'market', at: [c[0], c[1] + 0.4, c[2]], ground: (g, t) => W.shadow(g, ...c, 0.6 * G.s, 0.22), draw: (g, t) => { const z = E.outElastic(seg(t, CH.tBox[k], CH.tBox[k] + 0.5), 0.42), y = hop(t - CH.tBox[k], 0.24, 0.5); let pu = 0; for (const [tt, kk] of CH.boxPulse) if (kk === k) pu += pulse(t, tt, 0.16);
        const gt = G.gold ? ((t - CH.tBox[k]) % 1.6) / 0.6 : -1;
        W.draw.gift(g, [c[0], c[1] + y + 0.25 * pu, c[2]], { s: G.s * 0.98 * Math.max(0.01, z) * (1 + 0.14 * pu), col: G.col, rib: G.rib, yaw: YAW + 16, glow: G.gold ? 0.55 : 0, glint: gt >= 0 && gt <= 1 ? gt : -1 }); } });
      S.sfx('bub', CH.tBox[k], { note: ['G5', 'A5', 'B5', 'D6', 'G6'][k], gain: 0.4, pan: -0.4 + 0.2 * k }); }
    S.sfx('gold_ting', CH.tBox[4], { gain: 0.6, pan: 0.3 });
    CH.tRise.forEach((t, k) => { S.sfx('block', t, { pitch: [0, 2, 4, 7, 12][k], gain: 0.7, pan: -0.4 + 0.2 * k }); S.sfx('heart_pop', t + 0.03, { gain: 0.18, pan: -0.4 + 0.2 * k }); W.cam.punch(t, 0.008 + 0.004 * k, 0.09);
      W.burst({ t: t + 0.1, at: at(CH.u(k), V0 + 0.3, CH.up[k] * HB + 0.2), kind: 'hearts', n: 2 + k, r: 0.8 + 0.15 * k, s: 0.55, floor: -2, life: 0.8, isl: 'market' }); });
    // 「高い →」 painted on the floor: only the direction, no values
    W.add({ a: A - 0.1, b: END, isl: 'market', at: at(0, 3.2, -0.4), draw: () => {}, ground: (g, t) => { const k = E.outCubic(seg(t, tBox, tBox + 0.6)); if (k < 0.01) return; const v = V0 + 2.95, hh = 0.013, u0 = -3.0, u1 = lerp(-3.0, 1.35, k), wd = 0.11;
      W.ISO.poly(g, [at(u0, v - wd * 0.35, hh), at(u1, v - wd, hh), at(u1, v + wd, hh), at(u0, v + wd * 0.35, hh)], W.rgb(H('#FF9F45'), 1, 1), false); W.ISO.poly(g, [at(u1, v - 0.3, hh), at(u1 + 0.5, v, hh), at(u1, v + 0.3, hh)], W.rgb(H('#FF9F45'), 1, 1), false);
      if (k > 0.8) { const tl = P(...at(1.95, v - 0.42, hh)), tr = P(...at(3.15, v - 0.42, hh)), bl = P(...at(1.95, v + 0.42, hh)); g.save(); W.faceT(g, tl, tr, bl, 220, 150); g.font = '900 104px "Zen Maru Gothic"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = `rgba(35,35,74,${seg(k, 0.8, 1)})`; g.fillText('高い', 110, 80); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); } } });
    // small note on both charts
    W.add({ a: tBox, b: w4.Z + 0.1, layer: 'hud', draw: (g, t) => { const a = seg(t, tBox, tBox + 0.2) * (1 - seg(t, w4.Z - 0.1, w4.Z + 0.1)); g.globalAlpha = a; g.font = '700 32px "Zen Maru Gothic"'; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = 'rgba(255,255,255,0.92)'; g.strokeText('※図はイメージ', 994, 1480); g.fillStyle = '#23234A'; g.fillText('※図はイメージ', 994, 1480); } });

    // ---------------------------------------------------------------- camera
    W.beats.whip(A, isl, { dyaw: 20, pitch: 21, d: 14.6, h: 2.0, v: -0.1, dur: 0.55 });
    W.cam.orbit(A + 0.5, Z - 0.05, -6, 0.3);
    W.cam.key(tThx - 0.1, W.cam.frame(isl, { u: 0, v: 0, h: 2.75, dyaw: 12, pitch: 17, d: 15.2 }), 0.6, 'inOutSine');
    W.cam.key(tWalk + 0.1, W.cam.frame(isl, { u: 0.35, v: 0, h: 3.0, dyaw: -4, pitch: 14, d: 14.4 }), 1.0, 'inOutSine');

    // ---------------------------------------------------------------- the label
    W.beats.say('あげた人の予想', { a: tWho, b: w4.t0 + 0.02, at: t => at(-1.7, V0, 4.05), style: 'pill', size: 60, bg: '#FFD23F' });

    // ---------------------------------------------------------------- the hero: waits at the foot, then climbs one heart step per 16th and cheers on top
    const step = Math.min(B / 2, Math.max(0.13, (Z - 0.45 - tWalk) / 6)), tS = Array.from({ length: N }, (_, k) => tWalk + k * step), tTop = q(tS[N - 1] + step, 8), SS = 1.1;
    CH.heroS = SS; CH.tTop = tTop;
    const foot = at(-3.55, V0 + 0.9, 0);
    W.heroOn('market', A + 0.2, Z - 0.001, (t, base) => { const st = Object.assign({}, base, { s: SS, eyes: 'dot', mouth: 'smile', floorY: isl.y }); let p = foot, y = hop(t - tWho, 0.3, 0.35) + 0.02 * Math.sin(t * 7), yaw = YAW * D2R + 0.35;
      let k = -1; for (let j = 0; j < N; j++) if (t >= tS[j]) k = j;
      if (k >= 0) { const a = k ? CH.top(k - 1, t) : foot, b = CH.top(k, t), u = seg(t, tS[k], tS[k] + step * 0.92), e = E.inOutQuad(u); p = [lerp(a[0], b[0], e), 0, lerp(a[2], b[2], e)]; y = lerp(a[1], b[1], E.outCubic(u)) - isl.y + 0.42 * Math.sin(Math.PI * u); yaw = YAW * D2R + lerp(1.0, 0.1, seg(t, tTop - 0.05, tTop + 0.15)); st.floorY = b[1]; st.q = 1 - 0.1 * Math.max(0, 1 - Math.abs(u - 1) * 6); st.mouth = 'grin'; st.eyes = 'happy'; }
      const up = E.outBack(seg(t, tTop - 0.05, tTop + 0.18), 2.2); if (t > tTop) y += Math.abs(Math.sin((t - tTop) * 7)) * 0.16;
      Object.assign(st, { x: p[0], z: p[2], y: isl.y + y, yaw });
      if (up > 0.01) { const dm = W.pegDims({ y: 0, s: SS }, W.hero.peg); st.hands = [-1, 1].map(sd => { const r = W.restHand(st, W.hero.peg, sd), c = W.local(st, sd * 0.5 * SS, dm.head + 0.55, 0.08); return [0, 1, 2].map(j => lerp(r[j], c[j], up)); }); }
      else if (t < tWalk && t > tBox) { const r = W.restHand(st, W.hero.peg, 1), c = W.local(st, 0.55, 1.5, 0.35), e = E.outBack(seg(t, tBox, tBox + 0.2), 2); st.hands = [null, [0, 1, 2].map(j => lerp(r[j], c[j], e))]; }
      return st; });
    tS.forEach((t, k) => S.sfx('mallet', t + step * 0.8, { note: ['G5', 'B5', 'D6', 'G6', 'B6'][k], gain: 0.5, pan: -0.4 + 0.2 * k }));
    S.sfx('fanfare', tTop, { gain: 0.6 }); W.beats.hit(tTop, 1.3);
    W.burst({ t: tTop, at: at(CH.u(4), V0, 5 * HB + 1.6), kind: 'confetti', n: 24, r: 2.2, isl: 'market' });
    S.sfx('swish', tWho, { gain: 0.25 });
  },
});
