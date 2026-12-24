// s4.js — line 4 of vox-sunk (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
// Role of line 4 in the 8-line arc: Meaning / escalation: what it means, a second study, a bigger version. Letters, tags, stamps.
// Music: build (bright: from L4) -> full.
// Rules (API.md §Scene rules): times only from S.L / S.kw / W.kwOr, snapped with S.q (S.B = 0.5 s); camera keys only inside [A, Z];
// every visual hit has an S.sfx on the same frame; no Math.random (S.rng); drawables may live from A - 0.1 to Z + 0.6;
// own text stays inside x 60-1000, y 500-1490; kanji you draw on the canvas must be preloaded (FILM.glyphs or window.GLYPHS below).
// Recipes for this line are at the bottom (all recipes: s1-s8; index in DESIGN.md). Copy one into build(), change the keyword and positions.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's4', lines: [4],
  build(S, W) {
    const N = 4;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;   // A/Z: this line's window; i: 0-based line index
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const isl = W.ISL[w.isl];                          // this line's island (FILM.lineIslands)
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);   // island-local point: u right, v toward its front camera, h up
    const H = W.hex, YAW = isl.yaw, YR = YAW * Math.PI / 180;
    const tSame = q(W.kwOr(i, '同じ', L[i].t0), 4), tHigh = q(W.kwOr(i, '高く', 13.9), 4), tNot = q(W.kwOr(i, '行かない', 14.8), 4), tLoss = q(W.kwOr(i, '損', tNot + 0.6), 4);
    const tFeel = q(W.kwOr(i, '感じた', tLoss + 0.9), 4), tCons = q(W.kwOr(i, '考えられ', tFeel + 0.6), 4);

    // ---- camera: whip to the stage island (wide), push in on the heavy coin, slow orbit
    const frm = (o) => Object.assign({ dyaw: 12, pitch: 22, d: 11.2, h: 1.5, v: 0.6, u: 0.0 }, o);
    W.beats.whip(A, w.isl, frm({ dur: 0.6 }));
    W.cam.orbit(A + 0.6, tHigh - 0.45, 4, 0.3);
    W.cam.key(tHigh - 0.4, W.cam.frame(isl, frm({ dyaw: 6, d: 8.6, pitch: 20, u: -1.5, v: 1.2, h: 1.5 })), 0.5, 'inOutCubic');
    W.cam.orbit(tHigh + 0.4, Z - 0.05, 4.5, 0.3);
    W.beats.accents(4, { gain: 0.2, punch: false });

    // ---- two identical stages (同じ劇) and two pegs, one with a full-price (gold, tagged) ticket, one with a grey discount ticket
    for (const sd of [-1, 1]) { const b0 = at(sd * 3.7, -3.9, 0), tp = tSame + (sd > 0 ? B / 4 : 0);
      W.add({ a: tp - 0.1, b: Z + 0.6, isl: w.isl, at: [b0[0], b0[1] + 1, b0[2]], ground: g => W.shadow(g, b0[0], b0[1], b0[2], 1.7, 0.2),
        draw: (g, t) => { const e = E.outBack(seg(t, tp, tp + 0.4), 1.9); if (e < 0.01) return; W.draw.stageSet(g, b0, { yaw: YAW, s: 0.55 * e, w: 5.2, open: 0.8 * E.inOutSine(seg(t, tp + 0.2, tp + 0.7)) }); } });
      S.sfx('mug_place', tp, { note: sd < 0 ? 'D6' : 'E6', gain: 0.5, pan: 0.4 * sd }); W.cam.punch(tp, 0.012, 0.09); }
    const pA = W.peg({ s: 0.95 }), pB = W.peg({ s: 0.95 }), baseA = at(-1.7, 1.2, 0), baseB = at(1.9, 1.2, 0), dmA = W.pegDims({ y: 0, s: 0.95 }, pA);
    const tPopA = tSame + 0.05, tPopB = tSame + B / 4 + 0.05;
    const tLand = tHigh, tFall = 0.45, hv = W.hop;
    W.person(pB, t => { const u = t - tPopB; if (u < 0) return null; const rel = t > tCons - 0.2;
      return { x: baseB[0], y: isl.y + hop(u, 0.28, 0.4) + 0.02 * Math.sin(W.lp(t, 1.1)), z: baseB[2], floorY: isl.y, yaw: YR, s: 0.95 * Math.max(0.001, E.outElastic(u / 0.5, 0.4)), eyes: rel ? 'happy' : 'dot', mouth: rel ? 'grin' : 'smile', blush: rel ? 0.5 : 0,
        over: g => { const sc = E.outBack(seg(t, tPopB + 0.15, tPopB + 0.45), 2.4); if (sc < 0.02) return; W.draw.ticket(g, [baseB[0], isl.y + dmA.head + 0.55 + 0.04 * Math.sin(W.lp(t, 1.0)), baseB[2]], { w: 0.95 * sc, h: 0.55 * sc, yaw: YAW, col: H('#B5BDD6'), stripe: H('#FFF8EA') }); } }; }, { a: tPopB - 0.1, b: Z + 0.5, isl: w.isl });
    const coinC = at(-1.1, 1.55, 0), CR = 0.52;
    const squash = t => W.pulse(t, tLand, 0.14);
    W.person(pA, t => { const u = t - tPopA; if (u < 0) return null; const k = squash(t), guilt = E.inOutSine(seg(t, tNot - 0.05, tNot + 0.3)), after = t > tLand;
      const lean = guilt * 0.15;
      return { x: baseA[0], y: isl.y + hop(u, 0.28, 0.4) + (after ? 0.04 * Math.sin(W.lp(t, 1.1)) * 0 : 0.02 * Math.sin(W.lp(t, 1.1))), z: baseA[2], floorY: isl.y, yaw: YR + (after ? 0.12 : 0), s: 0.95 * Math.max(0.001, E.outElastic(u / 0.5, 0.4)),
        q: 1 - 0.38 * k, eyes: guilt > 0.5 ? 'sad' : (after ? 'wide' : 'dot'), mouth: guilt > 0.5 ? 'frown' : (after ? 'o' : 'smile'), look: guilt > 0.5 ? 0.25 : -0.1, lean: [0, -lean],
        hands: after ? [W.local({ x: baseA[0], y: isl.y, z: baseA[2], yaw: YR, s: 0.95 }, -0.42, 1.25, 0.45), W.local({ x: baseA[0], y: isl.y, z: baseA[2], yaw: YR, s: 0.95 }, 0.42, 1.25, 0.45)] : null,
        over: g => { const sc = E.outBack(seg(t, tPopA + 0.15, tPopA + 0.45), 2.4); if (sc < 0.02) return; const held = after ? E.inOutCubic(seg(t, tNot - 0.1, tNot + 0.35)) : 0;
          const c = [baseA[0] + (-0.0) * held, isl.y + lerp(dmA.head + 0.55, 1.15, held) + 0.04 * Math.sin(W.lp(t, 1.0)), baseA[2] + 0.62 * held];
          W.draw.ticket(g, c, { w: lerp(1.2, 1.45, held) * sc, h: lerp(0.7, 0.85, held) * sc, yaw: YAW, pitch: -22 * held, col: H('#FFD23F'), stripe: H('#FFF8EA'), tag: true }); } }; }, { a: tPopA - 0.1, b: Z + 0.5, isl: w.isl });
    S.sfx('bub', tPopA, { note: 'G5', gain: 0.4, pan: -0.3 }); S.sfx('bub', tPopB, { note: 'D6', gain: 0.4, pan: 0.3 });
    W.beats.bubble({ a: tSame + 0.5, b: tHigh - 0.25, kind: '＝', r: 0.3, at: W.loc(isl, 0.1, 1.2, 3.5), sound: 'bub' });

    // ---- 高く払った: the heavy coin drops from the sky onto the gold peg's feet and stays (ball and chain)
    const coinY = t => { const u = seg(t, tLand - tFall, tLand); return t >= tLand ? CR * 0.16 / 2 + 0.01 : 7.5 * (1 - E.inQuad(u)) + CR * 0.1; };
    W.add({ a: tLand - tFall - 0.1, b: D + 1, isl: w.isl, at: [coinC[0], coinC[1] + 0.3, coinC[2]],
      ground: (g, t) => { const u = seg(t, tLand - tFall, tLand); if (t > tLand - tFall - 0.1) W.shadow(g, coinC[0], coinC[1], coinC[2], CR * (0.5 + 0.9 * u), 0.15 + 0.15 * u); },
      draw: (g, t) => { if (t < tLand - tFall) return; const y = isl.y + coinY(t), land = t >= tLand;
        const bounce = land ? 0.18 * Math.max(0, Math.sin((t - tLand) * 26)) * Math.exp(-(t - tLand) / 0.1) : 0;
        if (land) { // chain: 6 links from the coin edge to the peg's ankle
          const ank = [baseA[0] + 0.2, isl.y + 0.12, baseA[2] + 0.1], cs = [coinC[0] + 0.5, isl.y + 0.1, coinC[2] - 0.15];
          for (let k = 0; k < 6; k++) { const f = (k + 0.5) / 6, p = P(lerp(cs[0], ank[0], f), lerp(cs[1], ank[1], f) + 0.07 * Math.sin(f * Math.PI), lerp(cs[2], ank[2], f)); if (p[2] > 0.5) W.ISO.toonSphere(g, p, 0.06 * p[3], W.PAL.navy, 1, false); } }
        W.draw.coin(g, [coinC[0], y + bounce, coinC[2]], { r: CR, th: CR * 0.32, n: [0, 1, 0.0001], rot: 0.4 }); } });
    S.sfx('coin_drop', tLand - tFall, { dur: tFall, f0: 2000, f1: 900, gain: 0.8 });
    S.sfx('bag_thud', tLand, { gain: 1.0 }); S.sfx('impact_small', tLand, { gain: 0.5 }); S.sfx('coin_bounce', tLand + 0.08, { pitch: -4, gain: 0.5 }); S.sfx('boing', tLand + 0.12, { gain: 0.35, pitch: -3 });
    W.beats.hit(tLand, 2.2); W.burst({ t: tLand, at: [coinC[0], coinC[1] + 0.1, coinC[2]], kind: 'dust', n: 8, r: 1.2, isl: w.isl });

    // ---- 行かないと損: she stares at the big ticket; a thought bubble with a crossed-out seat
    const bPos = t => { const p0 = [baseA[0] - 0.9, isl.y + dmA.head + 1.9, baseA[2]]; return [p0[0], p0[1] + 0.06 * Math.sin(W.lp(t, 0.9)), p0[2]]; };
    W.add({ a: tNot + 0.3, b: Z + 0.2, layer: 'front', draw: (g, t) => {
      const sc = E.outBack(seg(t, tNot + 0.3, tNot + 0.65), 2.4) * (1 - E.inBack(seg(t, Z - 0.1, Z + 0.2), 1.4)); if (sc < 0.02) return;
      const c = bPos(t), p = P(...c); if (p[2] < 0.5) return; const r = 0.85 * p[3] * sc;
      const hp = P(baseA[0], isl.y + dmA.head + 0.55, baseA[2]);
      for (let k = 0; k < 3; k++) { const f = 0.3 + k * 0.27, x = lerp(hp[0], p[0], f), y = lerp(hp[1], p[1] + r * 0.9, f); g.beginPath(); g.arc(x, y, (0.1 + 0.06 * k) * hp[3] * sc, 0, W.TAU); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#23234A'; g.stroke(); }
      W.draw.bubble(g, p[0], p[1], r, { kind: ' ' });
      // the seat (theatre seat: back + cushion), then a red cross over it
      g.save(); g.translate(p[0], p[1]); g.lineJoin = 'round'; g.lineWidth = Math.max(2, r * 0.07); g.strokeStyle = '#23234A';
      g.fillStyle = '#FF8FA3'; g.beginPath(); g.roundRect(-r * 0.36, -r * 0.5, r * 0.72, r * 0.62, r * 0.14); g.fill(); g.stroke();
      g.fillStyle = '#E2526E'; g.beginPath(); g.roundRect(-r * 0.46, r * 0.1, r * 0.92, r * 0.3, r * 0.1); g.fill(); g.stroke();
      const xk = E.outBack(seg(t, tLoss, tLoss + 0.18), 2.4); if (xk > 0.01) { g.strokeStyle = '#FF2E4D'; g.lineCap = 'round'; g.lineWidth = r * 0.2; g.beginPath(); g.moveTo(-r * 0.55 * xk, -r * 0.55 * xk); g.lineTo(r * 0.55 * xk, r * 0.55 * xk); g.moveTo(r * 0.55 * xk, -r * 0.55 * xk); g.lineTo(-r * 0.55 * xk, r * 0.55 * xk); g.stroke(); }
      g.restore(); } });
    S.sfx('bub', tNot + 0.3, { note: 'E5', gain: 0.5 }); S.sfx('bub', tNot + 0.38, { note: 'G5', gain: 0.3 });
    S.sfx('buzzer_wrong', tLoss, { gain: 0.5 }); W.beats.hit(tLoss, 1.5); S.sfx('question_ping', tNot, { gain: 0.4 });
    // 感じた: the coin pulses, the chain tightens (sweat)
    W.add({ a: tNot, b: Z + 0.3, layer: 'front', draw: (g, t) => { const dp = P(baseA[0] + 0.55, isl.y + dmA.head - 0.15, baseA[2]); if (dp[2] < 0.5) return; const k = seg(t, tNot, tNot + 0.2) * (1 - seg(t, Z - 0.1, Z + 0.2)); const u = (t * 1.3) % 1;
      W.draw.drop(g, dp[0], dp[1] + u * 0.45 * dp[3], 0.1 * dp[3] * k * (1 - 0.5 * u), {}); } });
    W.beats.bubble({ a: tFeel, b: Z - 0.05, kind: '…', r: 0.28, at: t => W.loc(isl, 1.9, 1.2, 4.0) });
    S.sfx('glance', tFeel, { pitch: -3, gain: 0.3 }); S.sfx('lamp_tick', tCons, { k: 0.4, gain: 0.5 });
  },
});

/* =====================================================================  RECIPES (copy into build above; each works on its own)
// ---- R5. Big 3D letters rising one per 1/8 beat
//      seen in: vox-obey s5678.js ~48 + ~303 (「全員ストップ」 W.blocks, one per B/8, 'block' per letter); vox-loss s678.js ~42 + ~241 (「大きい」 one per B/4) + ~264 (punch per letter)
    const tLet = q(W.kwOr(i, 'やめ', A + 0.8), 4);
    const tL = W.beats.letters({ text: 'ストップ', at: at(0, -0.8, 0), t0: tLet, step: B / 8, size: 1.25, isl: w.isl,
      cols: ['#FF5A5F', '#FFC23D', '#5CC8FF', '#2FC79B'], out: Z - 0.05 });
    // step: B / 8 = one per 1/8 beat (the films' ripple), B / 4 = 16ths, B / 2 = 8th notes (heavy). tL = landing times (hang punches/bursts on them)

// ---- R6. Speech bubble / tag / stamp anchored in 3D
//      seen in: vox-loss s345.js ~161 (stamps 売らない / 払わない), s678.js ~379 (question bubble); vox-obey s1234.js ~250 (「役者」 stamp)
    const tTag = q(W.kwOr(i, '自分', A + 1.2), 4);
    W.beats.say('自分の物', { a: tTag, b: Z - 0.05, at: at(1.8, 0.5, 2.6), style: 'stamp', size: 64, col: '#FF4F5E', rot: -8 });
    W.beats.say('ほんと？', { a: tTag + B, b: Z - 0.05, at: at(-1.6, 0.2, 3.0), style: 'bubble', size: 52 });
    // styles: pill (yellow, tail) | stamp (slams in, rotated) | bubble (white, tail) | plain (white text, navy outline). Stay inside x 60-1000,
    // y 500-1490 (W.tag clamps to y >= 220; the caption card covers 232-~480). The sound comes with the style (stamp: 'stamp' + hit).
*/
