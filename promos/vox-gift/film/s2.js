// s2.js — line 2 of vox-gift (E ミニチュア3D). Setup: a survey asked BOTH sides of birthday gifts.
//   誕生日 → the cake drops in, candles light · あげた人 → givers pop in on the left, each with a wrapped box · もらった人 → receivers on the right, each with an
//   opened box · 両方 → everybody raises a hand · 聞いた/調査 → two clipboards slam in, ticks run down both.
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's2', lines: [2],
  build(S, W) {
    const w = W.win(2), { A, Z, i } = w, B = S.B, q = S.q, { E, clamp, lerp, seg, pulse, hop, P } = W, H = W.hex, isl = W.ISL.class, at = (u, v, h = 0) => W.loc(isl, u, v, h), YAW = isl.yaw, D2R = Math.PI / 180;
    const tCake = Math.max(q(A + 0.45, 4), q(W.kwOr(i, '誕生日', A + 0.4), 4)), tGift = q(W.kwOr(i, '贈り物', A + 0.9), 4), tG = q(W.kwOr(i, 'あげた人', A + 1.5), 4), tR = q(W.kwOr(i, 'もらった人', A + 2.3), 4), tBoth = q(W.kwOr(i, '両方', A + 3.2), 4), tAsk = q(W.kwOr(i, '聞いた', A + 3.6), 4), tSurv = q(W.kwOr(i, '調査', A + 4), 4), END = Z + 0.6;

    // ---------------------------------------------------------------- camera: arrive on the cake, swing left / right with each group, then wide
    W.beats.whip(A, isl, { dyaw: 10, pitch: 22, d: 11.5, h: 1.6, v: 0.6, dur: 0.55 });
    W.cam.orbit(A + 0.5, Z - 0.05, 5, 0.3);
    W.cam.key(tG - 0.12, W.cam.frame(isl, { u: -1.5, v: 0.5, h: 1.7, dyaw: 2, pitch: 20, d: 11.6 }), 0.36, 'inOutCubic');
    W.cam.key(tR - 0.12, W.cam.frame(isl, { u: 1.5, v: 0.5, h: 1.7, dyaw: -6, pitch: 20, d: 11.6 }), 0.36, 'inOutCubic');
    W.cam.key(tBoth - 0.2, W.cam.frame(isl, { u: 0, v: 0.3, h: 1.75, dyaw: -5, pitch: 21, d: 13.2 }), 0.45, 'inOutCubic');

    // two floor pads: coral = givers, blue = receivers
    for (const [u, col, t0] of [[-2.35, '#FFB3B5', tG], [2.35, '#A9DEFF', tR]]) W.add({ a: A - 0.1, b: END, isl: 'class', at: at(u, 0.6, -0.4), draw: () => {}, ground: (g, t) => { const k = 0.86 + 0.14 * E.outBack(seg(t, t0, t0 + 0.3), 2.4), c = at(u, 0.6, 0.012);
      W.ISO.poly(g, W.ISO.circlePts(...c, 2.2 * k, 30), W.rgb(H(col), 1, 1), false); W.ISO.poly(g, W.ISO.circlePts(c[0], c[1] + 0.004, c[2], 1.98 * k, 30), W.rgb(W.lerpC(H(col), [255, 255, 255], 0.35), 1, 1), false); } });

    // ---------------------------------------------------------------- the birthday cake on a little table, centre back
    const cb = at(0, -1.5, 0), TH = 0.75;
    W.add({ a: A - 0.1, b: END, isl: 'class', at: [cb[0], cb[1] + 1, cb[2]], ground: g => W.shadow(g, ...cb, 1.2, 0.2), draw: (g, t) => {
      W.draw.cyl(g, cb, { r: 0.18, h: TH, n: 10, col: W.PAL.woodDeep }); W.draw.cyl(g, [cb[0], cb[1] + TH, cb[2]], { r: 1.25, h: 0.1, n: 24, col: H('#FFF8EA'), top: H('#FFFFFF') });
      const u = seg(t, tCake - 0.3, tCake); if (u <= 0) return; const sq = 1 - 0.16 * pulse(t, tCake, 0.12);
      W.draw.cake(g, [cb[0], cb[1] + TH + 0.1 + 5 * (1 - E.inQuad(u)), cb[2]], t, { s: 1.12 * (2 - sq) * 0.98, flame: E.outBack(seg(t, tGift, tGift + 0.25), 2.5) }); } });
    S.sfx('coin_drop', tCake - 0.28, { dur: 0.25, gain: 0.3 }); S.sfx('bag_thud', tCake, { gain: 0.5 }); W.beats.hit(tCake, 1.2);
    W.burst({ t: tCake, at: [cb[0], cb[1] + 1.6, cb[2]], kind: 'confetti', n: 24, r: 2.4, isl: 'class' }); S.sfx('confetti_pop', tCake + 0.02, { gain: 0.5 });
    S.sfx('glow', tGift, { gain: 0.5 }); W.burst({ t: tGift, at: [cb[0], cb[1] + 2.6, cb[2]], kind: 'sparkle', n: 8, r: 1.3, isl: 'class' });

    // ---------------------------------------------------------------- the two groups
    const NOTE = ['G5', 'B5', 'D6'], cellsG = [[-3.15, 0.15], [-1.7, -0.1], [-2.45, 1.35]], cellsR = [[1.7, -0.1], [3.15, 0.15], [2.45, 1.35]];
    const LG = [null, { body: H('#FF9F45'), style: 1, hair: H('#8A4F2A') }, { body: H('#FF8FC4'), style: 3, cap: H('#FFD23F') }], LR = [{ body: H('#5CC8FF'), style: 1, hair: H('#8A4F2A') }, { body: H('#2FC79B'), style: 1, hair: H('#3A2A50') }, { body: H('#A68BFF'), style: 3, cap: H('#FF9F45') }];
    const GK = [4, 2, 1], RK = [4, 1, 2];
    const raise = (t, k) => E.outBack(seg(t, tBoth + k * 0.03, tBoth + 0.2 + k * 0.03), 2.4) ;
    const group = (cells, t0, side, looks, kinds) => cells.forEach(([u, v], k) => {
      const p = at(u, v), s = k === 2 ? 1.12 : 1.2, tp = t0 + k * B / 4, G = W.GIFTS[kinds[k]], gs = 0.55 + 0.3 * G.s, hero = side < 0 && k === 0;
      const state = t => { if (t < tp) return null; const r = raise(t, k + (side > 0 ? 3 : 0)), z = E.outElastic(seg(t, tp, tp + 0.5), 0.42);
        const st = { x: p[0], y: p[1] + hop(t - tp, 0.26, 0.35) + hop(t - tBoth - k * 0.03, 0.3, 0.3) + 0.02 * Math.sin(W.lp(t, 1.2) + k), z: p[2], floorY: p[1], yaw: YAW * D2R - side * 0.18, s: s * Math.max(0.02, z), eyes: t > tBoth && t < tAsk ? 'happy' : 'dot', mouth: t > tBoth ? 'grin' : 'smile' };
        const holdL = W.local(st, -0.27 * s, 0.62 * s, 0.42 * s), holdR = W.local(st, 0.27 * s, 0.62 * s, 0.42 * s), up = W.local(st, -side * 0.5 * s, 1.95 * s, 0.05 * s), sd = side > 0 ? 0 : 1;
        const hands = [holdL, holdR]; hands[sd] = [lerp(hands[sd][0], up[0], r), lerp(hands[sd][1], up[1], r), lerp(hands[sd][2], up[2], r)]; st.hands = hands;
        const gb = W.local(st, side * 0.05, 0.36 * s, 0.6 * s);
        st.over = g => { W.draw.gift(g, gb, { s: gs * s * 0.86 * Math.max(0.02, z), col: G.col, rib: G.rib, yaw: YAW - side * 14, lean: true, open: side > 0 ? 0.35 + 0.65 * E.outBack(seg(t, tp + 0.12, tp + 0.4), 1.6) : 0, glint: side < 0 ? clamp((t - tp - 0.2) / 0.5) || -1 : -1 }); };
        return st; };
      if (hero) W.heroOn('class', A + 0.28, END, state);
      else W.person(W.peg(Object.assign({ s }, looks[k])), state, { a: tp, b: END, isl: 'class' });
      S.sfx('bub', tp, { note: NOTE[k], gain: 0.42, pan: side * 0.3 }); W.burst({ t: tp, at: p, kind: 'dust', n: 2, r: 0.7, isl: 'class' });
      if (side > 0) { S.sfx('lid_pop', tp + 0.14, { gain: 0.4, pitch: k * 2, pan: 0.3 }); W.burst({ t: tp + 0.2, at: W.loc(isl, u, v + 0.6, 1.4), kind: 'sparkle', n: 5, r: 0.8, isl: 'class' }); }
    });
    group(cellsG, tG, -1, LG, GK); group(cellsR, tR, 1, LR, RK);
    W.beats.say('あげた人', { a: tG, b: END - 0.55, at: at(-2.45, 0.3, 3.5), style: 'pill', size: 58, bg: '#FFD23F' });
    W.beats.say('もらった人', { a: tR, b: END - 0.55, at: at(2.5, 0.3, 3.5), style: 'pill', size: 58, bg: '#8FDCFF' });
    S.sfx('sleigh', tBoth, { gain: 0.35, dur: 0.6 }); for (let k = 0; k < 6; k++) S.sfx('bub', tBoth + k * 0.03, { note: ['G5', 'A5', 'B5', 'D6', 'E6', 'G6'][k], gain: 0.16, pan: k < 3 ? -0.3 : 0.3 });
    W.beats.hit(tBoth, 1);

    // ---------------------------------------------------------------- the clipboards: one per side, same questions
    [[-1, tAsk], [1, tAsk + B / 4]].forEach(([sd, t0], k) => { const c0 = at(sd * 0.74, 2.5, 0.98);
      W.add({ a: t0 - 0.18, b: END, isl: 'class', at: c0, ground: (g, t) => W.shadow(g, c0[0], isl.y, c0[2], 0.7 * seg(t, t0 - 0.1, t0), 0.22), draw: (g, t) => { const u = E.inQuad(seg(t, t0 - 0.18, t0)), kick = pulse(t, t0, 0.14) * Math.sin((t - t0) * 40);
        W.draw.clip(g, [c0[0], c0[1] + 3.5 * (1 - u), c0[2]], { s: 0.84, yaw: YAW + sd * 4, pitch: -14, roll: sd * -4 + 12 * kick, col: sd < 0 ? H('#FF8B73') : H('#5CB8F0'), ink: sd < 0 ? '#FF4F5E' : '#2E86E0', checks: 3 * seg(t, tSurv + k * 0.12, tSurv + 0.75 + k * 0.12) }); } });
      S.sfx('stamp', t0, { gain: 0.45, pan: sd * 0.3 }); W.beats.hit(t0, 0.9);
      for (let j = 0; j < 3; j++) S.sfx('sel', q(tSurv + k * 0.12 + j * 0.25, 8), { pitch: j * 3 + k * 2, gain: 0.32, pan: sd * 0.3 }); });
  },
});
