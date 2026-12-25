// s7.js — line 7 of vox-gift (style E ミニチュア3D): THE ANSWER. 「つまり答えは、高いほど喜ばれるとは限らない。見るべきは、そのあとの毎日。」
// Answer island. つまり答えは: silence, a spotlight on the bare floor, the ground trembles. 高いほど = THE drop: a toy tower shoots out of the floor in
// three pushes, so it reads from the top: 「高い」 → 「＝」 → 「うれしい」. 限らない: a coral beam smashes diagonally through the ＝ and it becomes ≠ (hit 3).
// 見るべきは: the everyday mug hops onto a pedestal in front. そのあとの毎日: the seven day tiles rise round it and light up one by one, the mug glows,
// the receiver hugs the warmth of it. Music: stop (L7 start) and drop (高いほど) come from FILM.music.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's7', lines: [7],
  build(S, W) {
    const N = 7, K = window.GIFTB;
    const w = W.win(N), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W, H = W.hex, PAL = W.PAL, D2R = Math.PI / 180, TAU = W.TAU;
    const isl = W.ISL[w.isl], YAW = isl.yaw * D2R, FR = { R: isl.R, F: isl.F };
    const at = (u, v, h = 0) => W.loc(isl, u, v, h), kw = (word, d) => W.kwOr(i, word, d);

    // ------------------------------------------------------------------ beats
    const tDrop = q(kw('高いほど', L[i].t0 + 1), 4);                                   // the config's 'drop' cue sits on the same word
    const tEq = tDrop + B / 2, tJoy = tDrop + B;                                       // three pushes, one per 8th
    const tNe = Math.max(tJoy + B / 2, q(kw('とは限らない', tDrop + 1.3), 4));            // the beam: ＝ -> ≠
    const tLook = Math.max(tNe + B, q(kw('見るべき', tNe + 1), 4));                      // the mug
    const tDay = Math.max(tLook + B, q(kw('そのあと', tLook + 0.8), 4));                 // tiles
    const tLit = [0, 1, 2, 3, 4, 5, 6].map(k => tDay + k * B / 4);

    // ------------------------------------------------------------------ the tower: うれしい (floor) / ＝ / 高い. It rises in three pushes.
    const V0 = -1.5, S1 = 1.4, S2 = 1.95, GAP = 1.5, BT = 0.42, TW = at(0, V0);         // V0 depth on the island; sizes in world units
    const TOTAL = S1 + GAP + S2, push = t => { const a = E.outBack(seg(t, tDrop, tDrop + 0.2), 1.9), b = E.outBack(seg(t, tEq, tEq + 0.2), 1.9), c = E.outBack(seg(t, tJoy, tJoy + 0.2), 1.9); return S2 * a + GAP * b + S1 * c - TOTAL; };
    const fr = W.frameOf(TW, isl.yaw), jolt = t => K.kick(t - tNe, 0.16, 30);
    // horizontal beam (local u, height) with a rotation about the facing axis, clipped at the floor
    const beam = (g, u, h, len, th, ang, col, v = 0, dep = 0.62) => { const r = [isl.R[0] * Math.cos(ang), Math.sin(ang), isl.R[2] * Math.cos(ang)], up = [-isl.R[0] * Math.sin(ang), Math.cos(ang), -isl.R[2] * Math.sin(ang)], c = fr.at(u, v, h); c[0] -= up[0] * th / 2; c[1] -= up[1] * th / 2; c[2] -= up[2] * th / 2;
      const I = W.ISO; for (const f of W.oboxFaces(c, r, up, isl.F, len, th, dep).filter(x => I.facing(x.n, x.c)).sort((a, b) => I.CS(...b.c)[2] - I.CS(...a.c)[2])) { const pts = I.clipY(f.pts, isl.y); if (pts.length < 3) continue; const front = f.n[0] * isl.F[0] + f.n[2] * isl.F[2] > 0.9; const sp = I.poly(g, pts, W.rgb(col, front ? 1.04 : I.shadeOf(f.n), 1), true); if (front && sp) { I.pathPts(g, sp); g.lineJoin = 'round'; g.lineWidth = 0.07 * P(...f.c)[3]; g.strokeStyle = W.rgb(PAL.navy, 1, 1); g.stroke(); } } };
    const YEL = H('#FFC23D'), COR = H('#FF4F5E');
    const word = (g, t, txt, size, y, cols, wig) => [...txt].map((ch, k) => ({ ch, k })).forEach(({ ch, k }) => { const n = txt.length, u = (k - (n - 1) / 2) * size * 1.04, p = fr.at(u, 0, 0), hy = 0.14 * Math.abs(K.kick(t - tNe - 0.02 * k, 0.16, 20)) * wig;
      W.draw.block(g, { x: p[0], z: p[2], b: size, floor: isl.y, ch, col: H(cols[k % cols.length]) }, { y: isl.y + y + hy, yaw: YAW + (k % 2 ? 1 : -1) * 0.03 + (k % 2 ? 0.1 : -0.1) * wig * jolt(t), u: 9 }); });
    W.add({ a: tDrop - 0.05, b: Z + 0.6, isl: w.isl, at: [TW[0], TW[1] + 1, TW[2]], ground: (g, t) => { const k = clamp(1 + push(t) / TOTAL); for (const u of [-1.8, 0, 1.8]) { const p = fr.at(u, 0.2, 0); W.shadow(g, p[0], p[1], p[2], 1.5 * (0.5 + 0.5 * k), 0.22); } },
      draw: (g, t) => { const y = push(t);
        word(g, t, 'うれしい', S1, y, ['#FF8FC0', '#FF9F45', '#2FC79B', '#5CC8FF'], 0.6);
        const nk = t >= tNe ? 1 : 0, col = W.lerpC(YEL, COR, E.outCubic(seg(t, tNe, tNe + 0.12))), jy = 0.12 * jolt(t), hop2 = 0.16 * E.outBack(seg(t, tNe, tNe + 0.2), 2), m = y + S1 + GAP / 2;
        beam(g, -0.05, m + 0.36 + jy, 2.7, BT, 0.05 * jolt(t) + 0.0 * nk, col, 0.22); beam(g, 0.05, m - 0.36 - jy, 2.7, BT, -0.05 * jolt(t), col, 0.22);
        word(g, t, '高い', S2, y + S1 + GAP + hop2 * 0, ['#FF5A5F', '#FFC23D'], 1);
        if (t >= tNe - 0.11) { const u = E.inQuad(seg(t, tNe - 0.11, tNe)), ov = 0.12 * K.kick(t - tNe, 0.13, 28); beam(g, lerp(3.4, 0, u), m + lerp(4.2, 0, u) , 2.6, BT * 1.05, 1.02 + ov, COR, 0.62, 0.5); } } });
    // sounds + hits of the tower
    S.sfx('impact_boom', tDrop, { gain: 0.95 }); S.sfx('wall_rise', tDrop - 0.0625, { gain: 0.7 }); S.sfx('confetti_pop', tDrop + 0.125, { gain: 0.8 }); S.sfx('bloom', tDrop + 0.0625, { gain: 0.5 });
    [tDrop, tEq, tJoy].forEach((t, k) => { S.sfx('block', t, { pitch: [0, 4, 7][k], gain: 0.9 }); W.burst({ t, at: at(0, V0 + 0.9, 0.05), kind: 'dust', n: 8, r: 2.6 + 0.4 * k, isl: w.isl }); if (k) { W.cam.punch(t, 0.018, 0.1); S.sfx('impact_small', t, { gain: 0.55 }); } });
    W.beats.hit(tDrop, 3); W.burst({ t: tDrop + 0.05, at: at(0, V0 + 0.8, 2.6), kind: 'confetti', n: 34, r: 4.2, col: ['#FF5A5F', '#FFD23F', '#5CC8FF', '#2FC79B', '#A68BFF'], isl: w.isl });
    S.sfx('swish', tNe - 0.125, { dur: 0.16, pitch: 5, gain: 0.6 }); S.sfx('impact_boom', tNe, { gain: 0.9 }); S.sfx('stamp', tNe, { gain: 0.9 }); S.sfx('crack', tNe + 0.03, { gain: 0.55 });
    W.beats.hit(tNe, 3); W.burst({ t: tNe, at: at(0, V0 + 1.0, S1 + GAP / 2), kind: 'stars', n: 18, r: 3.6, isl: w.isl }); W.burst({ t: tNe + 0.02, at: at(0, V0 + 1.0, S1 + GAP / 2), kind: 'poof', n: 10, r: 2.2, isl: w.isl });

    // ------------------------------------------------------------------ the silence: a spotlight and a trembling floor
    const tSpot = q(A + 0.5, 4), trem = []; for (let t = tSpot + B / 2; t < tDrop - 0.1; t += B / 2) trem.push(t);
    W.add({ a: tSpot - 0.05, b: tDrop + 0.4, isl: w.isl, at: at(0, V0 - 0.5, 0.1), ground: (g, t) => { const k = E.outCubic(seg(t, tSpot, tSpot + 0.2)) * (1 - seg(t, tDrop, tDrop + 0.3)); if (k < 0.01) return; const c = at(0, V0, 0.02);
        for (const tr of trem) { const u = (t - tr) / 0.45; if (u > 0 && u < 1 && W.ISO.groundCircle(g, c[0], c[1], c[2], 0.6 + 2.6 * E.outCubic(u), 32)) { g.lineWidth = 9 * (1 - u); g.strokeStyle = `rgba(255,255,255,${(0.95 * (1 - u)).toFixed(3)})`; g.stroke(); } }
        const cr = seg(t, tSpot + 0.1, tDrop); g.lineCap = 'round'; for (let j = 0; j < 7; j++) { const a = j / 7 * TAU + 0.4, l = (0.5 + 1.3 * cr) * (0.7 + 0.3 * ((j * 5) % 3)), p0 = P(c[0], c[1], c[2]), p1 = P(c[0] + Math.cos(a) * l * 0.55, c[1], c[2] + Math.sin(a) * l * 0.55), p2 = P(c[0] + Math.cos(a + 0.25) * l, c[1], c[2] + Math.sin(a + 0.25) * l); g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.lineWidth = 6 + 4 * cr; g.strokeStyle = `rgba(120,96,160,${(0.75 * k * Math.min(1, cr * 3)).toFixed(3)})`; g.stroke(); } },
      draw: (g, t) => { const k = E.outCubic(seg(t, tSpot, tSpot + 0.2)) * (1 - seg(t, tDrop, tDrop + 0.2)); W.draw.spot(g, at(0, V0, 0.03), { r: 2.3, a: 0.95 * k, top: at(0, V0, 9.5) });
        for (const tr of trem) { const u = t - tr; for (let j = 0; j < 6; j++) { const a = j * 1.05 + tr * 7, y = hop(u, 0.3, 0.35 + 0.1 * (j % 3)); if (y <= 0) continue; const c = at(Math.cos(a) * 0.9, V0 + Math.sin(a) * 0.9, y), p = P(...c); g.beginPath(); g.arc(p[0], p[1], 0.07 * p[3], 0, TAU); g.fillStyle = W.rgb(H('#D9A06C'), 1, 1); g.fill(); } } } });
    S.sfx('spot_on', tSpot, { gain: 0.6 }); trem.forEach((t, k) => { S.sfx('heartbeat', t, { gain: 0.5 + 0.12 * k }); W.cam.shake(t, 3 + 1.5 * k, 0.09, 0.002); });

    // ------------------------------------------------------------------ the everyday mug on its pedestal, the seven days round it
    const MV = 4.6, MP = at(0, MV), PH = 0.62, mugUp = t => E.outBack(seg(t, tLook, tLook + 0.3), 1.9), glow = t => 0.35 * seg(t, tLook, tLook + 0.3) + 0.65 * seg(t, tDay, tLit[6] + 0.2);
    const mugPt = t => [MP[0], MP[1] + PH * mugUp(t) + hop(t - tLook - 0.05, 0.36, 0.7) + (t > tDay ? 0.06 * Math.abs(Math.sin((t - tDay) / B * Math.PI)) : 0), MP[2]];
    // its glow lies behind the day tiles (sorted there), so the days stay readable
    W.add({ a: tLook - 0.05, b: Z + 0.6, isl: w.isl, at: at(0, 0.2, 0.5), draw: (g, t) => { const gk = glow(t), k = mugUp(t); if (k < 0.02) return; const m = mugPt(t), pc = P(m[0], m[1] + 0.5, m[2]);
        W.glowAt(g, pc, (1.3 + 0.7 * gk) * pc[3], '255,236,140', 0.75 * gk);
        if (gk > 0.4) for (let j = 0; j < 12; j++) { const a = j / 12 * TAU + (t - tDay) * 0.5, r0 = 0.95 * pc[3], r1 = (1.25 + 0.3 * (j % 2) + 0.08 * Math.sin(t * 9 + j)) * pc[3]; g.beginPath(); g.moveTo(pc[0] + Math.cos(a) * r0, pc[1] + Math.sin(a) * r0); g.lineTo(pc[0] + Math.cos(a) * r1, pc[1] + Math.sin(a) * r1); g.lineCap = 'round'; g.lineWidth = 0.08 * pc[3]; g.strokeStyle = `rgba(255,214,90,${(0.9 * seg(gk, 0.4, 0.8)).toFixed(3)})`; g.stroke(); }
      } });
    W.add({ a: tLook - 0.05, b: Z + 0.6, isl: w.isl, at: [MP[0], MP[1] + 0.8, MP[2]], ground: (g, t) => { const k = mugUp(t); W.shadow(g, MP[0], MP[1], MP[2], 0.9 * clamp(k), 0.22);
        const gk = glow(t); if (gk > 0.36 && W.ISO.groundCircle(g, MP[0], MP[1] + 0.02, MP[2], 1.3 + 1.6 * gk, 36)) { g.fillStyle = `rgba(255,236,140,${(0.4 * gk).toFixed(3)})`; g.fill(); } },
      draw: (g, t) => { const k = mugUp(t); if (k < 0.02) return; W.draw.cyl(g, MP, { r: 0.72, h: Math.max(0.02, (PH - 0.1) * k), n: 20, col: H('#FFE7A6') }); W.draw.cyl(g, [MP[0], MP[1] + (PH - 0.1) * k, MP[2]], { r: 0.82, h: 0.1, n: 20, col: H('#FFF6DC'), top: H('#FFFFFF') });
        const m = mugPt(t);
        K.mug(W, g, m, { s: 2.0 * Math.min(1.1, k), yaw: isl.yaw + 80 }); } });
    S.sfx('mug_place', tLook + 0.375, { note: 'G5', gain: 0.8 }); S.sfx('mask_pop', tLook, { gain: 0.5 }); W.cam.punch(tLook + 0.375, 0.02, 0.1);
    W.burst({ t: tLook + 0.05, at: at(0, MV, 1.1), kind: 'sparkle', n: 12, r: 1.6, isl: w.isl });
    const TILES = [0, 1, 2, 3, 4, 5, 6].map(k => ({ k, u: (k - 3) * 1.03, v: 1.65 + 0.045 * (k - 3) * (k - 3), yaw: isl.yaw - (k - 3) * 3.5 }));   // one legible row between the words and the mug
    TILES.forEach(T => { const p = at(T.u, T.v), ta = tLook + 0.125 + 0.03 * Math.abs(T.k - 3), fr2 = W.frameOf(p, T.yaw);
      W.add({ a: ta - 0.05, b: Z + 0.6, isl: w.isl, at: [p[0], p[1] + 0.5, p[2]], ground: (g, t) => W.shadow(g, p[0], p[1], p[2], 0.5 * seg(t, ta, ta + 0.2), 0.2),
        draw: (g, t) => { const u = E.outBack(seg(t, ta, ta + 0.25), 1.8); if (u < 0.03) return; const lk = seg(t, tLit[T.k], tLit[T.k] + 0.08), pc = P(p[0], p[1] + 0.55, p[2]); if (lk > 0) W.glowAt(g, pc, 1.15 * pc[3], '255,226,110', (0.45 + 0.4 * pulse(t, tLit[T.k], 0.2)) * lk);
          K.tile(W, g, [p[0], p[1] + 0.05 + hop(t - tLit[T.k], 0.24, 0.3), p[2]], { R: fr2.R, F: fr2.F }, { w: 0.92, h: 1.08 * u, lean: 0.12, day: T.k, lit: lk, mark: E.outBack(seg(t, tLit[T.k], tLit[T.k] + 0.18), 2.6) }); } }); });
    tLit.forEach((t, k) => { S.sfx('lamp_tick', t, { k: k / 6, gain: 0.5, pan: (k - 3) * 0.12 }); S.sfx('bub', t, { note: ['G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'A6'][k], gain: 0.5, pan: (k - 3) * 0.12 }); W.cam.punch(t, 0.005, 0.06); });
    S.sfx('glow', tDay, { gain: 0.6 }); S.sfx('sparkle', tLit[5], { gain: 0.7 }); W.burst({ t: tLit[5], at: at(0, MV, 1.6), kind: 'hearts', n: 10, r: 2.0, isl: w.isl }); W.cam.punch(tLit[5], 0.02, 0.12);

    // ------------------------------------------------------------------ giver and receiver watch from both sides of the mug
    W.hero.override(A - 0.12, Z + 0.02, () => null);
    const HERO = W.hero.peg, HER = K.recv(W, 1.12);
    [[HERO, -1.95, 0], [HER, 1.95, 0.06]].forEach(([pg, u, dl]) => { const p = at(u, MV + 0.55), ta = tLook + 0.2 + dl, PS = 1.12, dm = W.pegDims({ y: 0, s: PS }, pg);
      W.person(pg, t => { const k = E.outBack(seg(t, ta, ta + 0.25), 1.9); if (k < 0.03) return null; const j = t > tLit[6] ? hop((t - tLit[6]) % B, 0.32, 0.22) : 0, st = { x: p[0], y: p[1] + j, z: p[2], floorY: p[1], s: PS * k, yaw: K.aim(YAW, K.face(p, MP), 0.5), eyes: t < tDay ? 'wide' : 'happy', mouth: t < tDay ? 'o' : 'grin', blush: true, eyeDrop: 0.05 };
        const c = E.outBack(seg(t, tDay, tDay + 0.25), 1.5); if (k > 0.99 && c > 0) { const s1 = u < 0 ? 1 : -1; st.hands = [-1, 1].map(sd => K.mix(W.restHand(st, pg, sd), W.local(st, sd * 0.42, dm.head + (sd === s1 ? 0.12 : 0.02), 0.25), t > tLit[6] ? 1 : sd === s1 ? c : 0)); }
        return st; }, { a: ta - 0.05, b: Z + 0.6, isl: w.isl }); S.sfx('bub', ta, { note: u < 0 ? 'D5' : 'G5', gain: 0.4, pan: u < 0 ? -0.3 : 0.3 }); });

    // ------------------------------------------------------------------ camera: low creep -> pull back on the drop -> slam in on ≠ -> crane down to the days
    W.beats.whip(A, w.isl, { dur: 0.5, dyaw: 10, pitch: 24, d: 11.5, h: 0.9, u: 0, v: V0 });
    W.cam.key(A + 0.52, { d: 9.6, pitch: 17 }, tDrop - A - 0.56, 'inSine');
    W.cam.key(tDrop - 0.02, W.cam.frame(isl, { dyaw: -9, pitch: 7, d: 13.4, h: 2.55, u: 0, v: V0 }), 0.5, 'outExpo');
    W.cam.orbit(tDrop + 0.5, tLook - 0.12, 6, 0.3); W.cam.orbit(tLook + 0.43, Z - 0.05, 5, 0.3);
    W.cam.key(tNe - 0.06, { d: 11.7 }, 0.22, 'outExpo');
    W.cam.key(tLook - 0.12, W.cam.frame(isl, { dyaw: 0, pitch: 29, d: 15.6, h: 2.05, u: 0, v: 0.6 }), 0.55, 'inOutCubic'); S.sfx('swish', tLook - 0.12, { dur: 0.45, pitch: -2, gain: 0.45 });
    W.cam.key(tDay, { d: 15.0 }, 1.2, 'outCubic');
  },
});
