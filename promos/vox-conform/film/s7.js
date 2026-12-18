// s7.js — line 7 of vox-conform (builder B). Shared E engine (promos/studio/engine/e, API.md); film props: props.js; helpers: window.VCB (s5.js).
// つまり答えは、ひとりになるのが怖いから。でも、味方が一人いれば、人は本当のことを言える。
//   A (whip) -> the scale island, emptied: the hero (double) stands alone in a pool of light, everything else dark; the camera creeps in
//   low and trembles (つまり答えは: silence, music stop from FILM.music). ひとり = THE drop (FILM.music 'drop' on the same 16th): the
//   lights slam on, chunky 3D letters 「ひとり」 spring up behind him one per 16th, crane up + shake; 怖い: 「が怖い」 land (怖 in red),
//   the letters and the hero shiver. 味方: the ally pops in beside him with a warm glow and gold letters 「味方1人」 rise below the first
//   row (1人 on 一人); the cold row shrinks and greys. 本当: both raise a hand; 言える: a speech bubble with a check pops over the hero.
// Facts on screen: none besides 1人 (= the narration's 一人).
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's7', lines: [7],
  build(S, W) {
    const w = W.win(7), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W, H = W.hex, V = window.VCB(W);
    const isl = W.ISL[w.isl], YR = isl.yaw * Math.PI / 180, Y = isl.y;
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);
    const kq = (word, fb, d = 4) => q(W.kwOr(i, word, fb), d);
    let tGap = L[i].t0 + 0.8; try { tGap = S.kwEnd(i, '答えは'); } catch (e) { }

    // ---------------------------------------------------------------- beats
    const tDrop = Math.max(A + 0.75, kq('ひとり', L[i].t0 + 1.2));     // THE drop (= FILM.music drop, word ひとり)
    const tKo = Math.max(tDrop + 3 * B / 2, kq('怖い', tDrop + 1.0));   // 怖 slams
    const tMik = Math.max(tKo + B, kq('味方', tKo + 1.1));              // the ally + 味方
    const tOne = Math.max(tMik + B / 2, kq('一人', tMik + 0.6));        // 1人
    const tHon = Math.max(tOne + B, kq('本当', tOne + 1.1));            // both raise a hand
    const tIe = Math.max(tHon + B, kq('言える', tHon + 1.1));           // the check bubble
    const T1 = [tDrop, tDrop + B / 4, tDrop + B / 2, tKo - B / 4, tKo, tKo + B / 4];
    const T2 = [tMik, tMik + B / 4, tOne, tOne + B / 4];
    const OUT = Z + 0.6;

    // ---------------------------------------------------------------- the two rows of letters
    const TYAW = isl.yaw - 3, TR = [Math.cos(TYAW * Math.PI / 180), 0, -Math.sin(TYAW * Math.PI / 180)];
    const C1 = at(-0.45, -1.5, 4.15), H1 = 1.0, C2 = at(0.95, -0.55, 2.75), H2 = 0.98;
    const cold = t => E.inOutCubic(seg(t, tOne + B / 2, tOne + B / 2 + 0.45));
    const shiver = t => 3.5 * Math.sin(t * 52) * (pulse(t, tKo, 0.35) + 0.4 * pulse(t, tDrop + B / 2, 0.3));
    const SIDE1 = ['#5B6CFF', '#7A5BFF', '#4B57D6', '#8E7BFF', '#FF4F5E', '#5B6CFF'].map(H);
    [...'ひとりが怖い'].forEach((ch, k) => {
      const big = ch === '怖', hh = H1 * (big ? 1.18 : 1), c = V.add3(V.add3(C1, TR, (k - 2.5) * H1 * 1.06), [0, 1, 0], 0.07 * Math.sin(k * 1.7) + (big ? 0.06 : 0));
      V.word({ text: ch, at: c, h: hh, yaw: TYAW, roll: k % 2 ? 3 : -3, a: T1[k], b: OUT, rise: 'up', isl: w.isl,
        face: H('#FFFFFF'), side: SIDE1[k], lw: big ? 8 : 10, depth: 0.16, layers: 9,
        mod: t => { const cd = cold(t); return { sc: 1 - 0.2 * cd, dy: -0.35 * cd, sat: 1 - 0.6 * cd, roll: shiver(t) * (1 - cd) }; } });
    });
    [...'味方1人'].forEach((ch, k) => {
      const c = V.add3(V.add3(C2, TR, (k - 1.5) * H2 * 1.04), [0, 1, 0], 0.05 * Math.sin(k * 2.1));
      V.word({ text: ch, at: c, h: H2, yaw: TYAW, roll: k % 2 ? -3 : 3, a: T2[k], b: OUT, rise: 'up', isl: w.isl,
        face: H('#FFF4B8'), side: H('#E8981E'), outline: W.PAL.navy, lw: 8, depth: 0.15, layers: 9,
        mod: t => ({ sc: 1 + 0.06 * pulse(t, tHon, 0.25) + 0.05 * pulse(t, tIe, 0.25) }) });
    });
    W.add({ a: tMik - 0.02, b: OUT, layer: 'front', draw: (g, t) => {           // warm glow behind the ally's row
      const p = P(...C2); if (p[2] < 0.5) return;
      W.glowAt(g, p, 3.2 * p[3], '255,214,110', 0.5 * E.outCubic(seg(t, tMik, tMik + 0.4)) + 0.25 * pulse(t, tOne, 0.4) + 0.2 * pulse(t, tIe, 0.4)); } });

    // ---------------------------------------------------------------- the hero (double) and the ally
    const HP = W.hero.peg, HS = 1.25, hB = at(-0.95, 1.55, 0);
    const ALLY = W.peg({ s: 1.05, body: H('#FFC93C'), skin: H('#F7C9A3'), hair: H('#5A3E2B'), style: 2, ph: 0.7 });
    const aB = at(0.8, 1.6, 0), toAlly = Math.atan2(aB[0] - hB[0], aB[2] - hB[2]), toHero = Math.atan2(hB[0] - aB[0], hB[2] - aB[2]);
    const yawMix = (a, b, u) => a + W.wrap180((b - a) * 180 / Math.PI) * Math.PI / 180 * u;
    const raise = t => E.outBack(seg(t, tHon, tHon + 0.25), 1.6);
    W.person(HP, t => {
      const st = { x: hB[0], y: Y + 0.02 * Math.sin(W.lp(t, 1.1)), z: hB[2], floorY: Y, yaw: YR, s: HS, eyes: 'sad', mouth: 'flat', look: -0.12, eyeDrop: 0.1 };
      const sc = (t < tMik ? 0.018 : 0.018 * (1 - seg(t, tMik, tMik + 0.3))) * (t < tDrop ? 0.6 : 1) + 0.04 * pulse(t, tKo, 0.35);
      st.x += sc * Math.sin(t * 59); st.z += sc * Math.cos(t * 47);
      st.y += hop(t - tDrop, 0.26, 0.22);
      if (t >= tDrop) { st.eyes = 'wide'; st.mouth = 'o'; st.look = 0.16; }
      if (t >= tKo) { st.eyes = 'sad'; st.mouth = 'wavy'; st.q = 0.95; st.look = 0.05; }
      const turn = E.inOutSine(seg(t, tMik, tMik + 0.22)) * (1 - E.inOutSine(seg(t, tHon - 0.15, tHon + 0.1)));
      st.yaw = yawMix(YR, toAlly, 0.85 * turn);
      if (t >= tMik) { st.eyes = 'wide'; st.mouth = 'o'; st.q = 1; }
      if (t >= tOne) { st.eyes = 'happy'; st.mouth = 'smile'; st.q = 1.03; st.y += hop(t - tOne, 0.26, 0.18); }
      const r = raise(t);
      if (r > 0) { st.hands = [null, V.handUp(st, HP, 1, r, 0.25, 0.36)]; st.eyes = 'happy'; st.mouth = 'grin'; }
      if (t >= tIe) { st.mouth = t < tIe + 0.3 ? 'o' : 'grin'; st.y += hop(t - tIe, 0.24, 0.14); }
      return st;
    }, { a: A - 0.1, b: OUT, isl: w.isl });
    W.person(ALLY, t => {
      const u = t - tMik; if (u < 0) return null;
      const st = { x: aB[0], y: Y + hop(u, 0.3, 0.5) + 0.02 * Math.sin(W.lp(t, 1.2) + 1), z: aB[2], floorY: Y, yaw: YR, s: 1.05 * Math.max(0.001, E.outElastic(u / 0.5, 0.4)),
        eyes: 'happy', mouth: 'grin', glow: 0.55 * E.outCubic(seg(u, 0, 0.3)) + 0.3 * pulse(t, tOne, 0.35) };
      st.yaw = yawMix(YR, toHero, 0.7 * (1 - E.inOutSine(seg(t, tHon - 0.15, tHon + 0.1))));
      const r = raise(t - B / 8); if (r > 0) st.hands = [V.handUp(st, ALLY, -1, r, 0.25, 0.36), null];
      return st;
    }, { a: tMik - 0.05, b: OUT, isl: w.isl });
    W.burst({ t: tMik, at: aB, kind: 'dust', n: 1, r: 0.9, isl: w.isl });
    W.burst({ t: tMik + 0.03, at: V.add3(aB, [0, 1, 0], 1.3), kind: 'sparkle', n: 16, r: 1.5, isl: w.isl });
    W.burst({ t: tHon + 0.1, at: at(-0.05, 1.6, 2.6), kind: 'hearts', n: 6, r: 1.2, isl: w.isl });
    // the check bubble over the hero on 言える
    W.add({ a: tIe - 0.02, b: OUT, layer: 'front', draw: (g, t) => {
      const hs = { x: hB[0], z: hB[2] }, p = P(hB[0] - 0.55, Y + 3.05, hB[2]); if (p[2] < 0.5) return;
      const k = E.outBack(seg(t, tIe, tIe + 0.22), 2.4); if (k < 0.02) return; const r = 0.42 * p[3] * k;
      W.draw.bubble(g, p[0], p[1], r, { kind: ' ', rot: 0.06 * Math.sin((t - tIe) * 9) * Math.exp(-(t - tIe) / 0.4), tail: [0.35 * r, 1.0 * r] });
      W.draw.check(g, p[0], p[1] + 0.04 * r, r * 0.62, { k: E.outCubic(seg(t, tIe + 0.05, tIe + 0.28)) });
    } });
    W.burst({ t: tIe + 0.1, at: [hB[0] - 0.55, Y + 3.05, hB[2]], kind: 'sparkle', n: 12, r: 1.0, isl: w.isl });

    // ---------------------------------------------------------------- lights: dark until the drop (a pool of light on him)
    W.add({ a: A - 0.02, b: tDrop + 0.3, layer: 'front', draw: (g, t) => {
      const a = 0.68 * E.outCubic(seg(t, A, A + 0.3)) * (1 - E.outCubic(seg(t, tDrop, tDrop + 0.12))); if (a < 0.01) return;
      const p = P(hB[0], Y + 1.1, hB[2]); if (p[2] < 0.5) return; V.dark(g, [p[0], p[1]], 0.85 * p[3], 2.4 * p[3], a); } });
    W.add({ a: A - 0.02, b: tDrop + 0.2, isl: w.isl, at: hB, draw: () => {}, ground: (g, t) => {
      const a = E.outCubic(seg(t, A, A + 0.3)) * (1 - seg(t, tDrop, tDrop + 0.12)); if (a > 0.01) W.draw.spot(g, hB, { r: 1.0, a, top: [hB[0] - 0.5, Y + 9, hB[2] - 0.5] }); } });
    W.flash(tDrop, 0.5, 0.1);

    // ---------------------------------------------------------------- camera
    W.cam.key(A, W.cam.frame(isl, { u: -0.95, v: 1.55, h: 1.25, dyaw: -8, pitch: 5, d: 6.8 }), 0.5, 'inOutCubic');
    W.cam.key(A + 0.5, { d: 5.9, pitch: 3 }, Math.max(0.3, tDrop - A - 0.5), 'inSine');
    W.cam.add(tGap - B / 2, tDrop, t => ({ roll: 0.8 * Math.sin(t * 70) * seg(t, tGap - B / 2, tDrop) }));
    W.cam.key(tDrop, W.cam.frame(isl, { u: -0.15, v: 0.1, h: 2.85, dyaw: -4, pitch: 11, d: 16.5 }), 0.6, 'outExpo');
    W.cam.shake(tDrop, 18, 0.14, 0.02); W.cam.punch(tDrop, 0.06, 0.15);
    W.cam.orbit(tDrop + 0.6, tMik - 0.05, 3, 0.3);
    W.cam.punch(tKo, 0.03, 0.1); W.cam.shake(tKo, 8, 0.1, 0.01);
    T1.forEach(t => W.cam.punch(t, 0.012, 0.08)); T2.forEach(t => W.cam.punch(t, 0.012, 0.08));
    W.cam.key(tMik, W.cam.frame(isl, { u: 0.2, v: 0.35, h: 2.6, dyaw: 6, pitch: 11, d: 15.2 }), 0.6, 'inOutCubic');
    W.cam.orbit(tMik + 0.6, tHon - 0.05, -3, 0.3);
    W.cam.key(tHon, W.cam.frame(isl, { u: -0.05, v: 1.0, h: 2.3, dyaw: 2, pitch: 9, d: 11.8 }), 1.0, 'inOutSine');
    W.cam.orbit(tHon + 1.0, Z - 0.05, 3.5, 0.3);
    W.cam.punch(tIe, 0.025, 0.12);

    // ---------------------------------------------------------------- sound
    const SC = [0, 2, 4, 7, 9, 12];
    S.sfx('whoosh', A, { dur: 0.5, pitch: -2, sub: true, gain: 0.9 });
    S.sfx('heartbeat', q(tGap - 0.55, 4), { gain: 0.55 });
    S.sfx('impact_boom', tDrop, { gain: 1.0 }); S.sfx('bloom', tDrop, { gain: 0.6 }); S.sfx('stamp', tDrop, { gain: 0.6 });
    T1.forEach((t, k) => S.sfx('block', t, { pitch: SC[k], gain: 1.0, pan: (k - 2.5) * 0.12 }));
    S.sfx('stamp', tKo, { gain: 0.8 }); S.sfx('impact_small', tKo, { gain: 0.6 }); S.sfx('glance', tKo + 0.05, { pitch: -5, gain: 0.45 });
    S.sfx('heart_pop', tMik, { gain: 0.6, pan: 0.2 }); S.sfx('glow', tMik + 0.05, { gain: 0.55 });
    T2.forEach((t, k) => S.sfx('block', t, { pitch: 12 + [0, 2, 4, 7][k], gain: 0.95, pan: 0.15 + k * 0.08 }));
    S.sfx('coin_catch', tOne + B / 4, { gain: 0.6, pan: 0.2 }); S.sfx('sparkle', tOne + B / 4, { gain: 0.45 });
    S.sfx('swish', tOne + B / 2, { dur: 0.45, pitch: -4, gain: 0.4, pan: -0.2 });
    S.sfx('swish', tHon, { dur: 0.3, pitch: 3, gain: 0.5 }); S.sfx('boing', tHon + 0.02, { gain: 0.35 }); S.sfx('heart_pop', tHon + 0.1, { gain: 0.4 });
    S.sfx('tuned_pop', tIe, { note: 'B5', gain: 0.6 }); S.sfx('glass_ding', tIe + 0.05, { gain: 0.5 }); S.sfx('sparkle', tIe + 0.1, { gain: 0.45 });
  },
});
