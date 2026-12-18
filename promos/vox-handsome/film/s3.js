// s3.js — line 3 of vox-handsome (market). 「見た目がいい人ほど、優しくて、幸せな結婚をして、いい仕事につくと答えたのです。」
// Three framed portraits on plinths — good-looking / average / plain (W.draw.portrait kinds good / avg / plain) — pop up on 見た目.
// On 優しくて a heart, on 幸せな結婚 a ring, on いい仕事 a briefcase drops onto every portrait, big -> medium -> small (one per 16th),
// so the good-looking one's stack is the tallest every time; on 答えた a crown lands on the tallest stack. No numbers on screen.
// Rules: API.md §Scene rules.
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's3', lines: [3],
  build(S, W) {
    const w = W.win(3), { A, Z, i } = w, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, P } = W;
    const isl = W.ISL.market, Y0 = isl.y, at = (u, v, h = 0) => W.loc(isl, u, v, h), YAW = isl.yaw;

    // ---- times
    const tPort = q(W.kwOr(i, '見た目', w.t0), 4);
    const tHeart = Math.max(tPort + 1, q(W.kwOr(i, '優しく', tPort + 1.4), 4));
    const tRing = Math.max(tHeart + 3 * B / 4, q(W.kwOr(i, '幸せ', tHeart + 0.6), 4));
    const tCase = Math.max(tRing + 3 * B / 4, q(W.kwOr(i, 'いい仕事', tRing + 1.0), 4));
    const tCrown = Math.max(tCase + 1, q(W.kwOr(i, '答え', tCase + 1.3), 4));

    // ---- three slots: plinth + portrait; icons stack on top of the frame
    const PW = 1.4, PH = 1.75, PLH = 0.55, TOP0 = PLH + 0.04 + PH;      // portrait size, plinth height, stack base height
    const SLOTS = [{ u: -2.65, kind: 'good', s: 1.3, plinth: '#FFE07A' }, { u: 0, kind: 'avg', s: 0.78, plinth: '#C9F0DC' }, { u: 2.65, kind: 'plain', s: 0.44, plinth: '#D9DCEF' }]
      .map((sl, j) => Object.assign(sl, { j, base: at(sl.u, 0.4, 0), tPop: tPort + j * B / 4 }));
    // bot / top: how far each icon reaches below / above its centre (units of s), so every icon sits exactly on the one below
    const ICON = [{ kind: 'heart', bot: 0.37, top: 0.46, t: tHeart }, { kind: 'ring', bot: 0.5, top: 0.33, t: tRing }, { kind: 'case', bot: 0.35, top: 0.35, t: tCase }];
    const HGT = ic => ic.bot + ic.top - 0.05;
    const popK = (t, sl) => E.outBack(seg(t, sl.tPop, sl.tPop + 0.3), 2.2);
    for (const sl of SLOTS) {
      W.add({ a: A - 0.1, b: Z + 0.6, isl: 'market', at: [sl.base[0], Y0 + 1.2, sl.base[2]],
        ground: (g, t) => W.shadow(g, sl.base[0], Y0, sl.base[2], 0.95 * popK(t, sl), 0.22),
        draw: (g, t) => { const k = popK(t, sl); if (k < 0.01) return;
          W.draw.cyl(g, sl.base, { r: 0.82 * k, h: PLH * k, n: 18, col: W.hex(sl.plinth) });
          const c = [sl.base[0], Y0 + (PLH + 0.04) * k + PH / 2 * k, sl.base[2]];
          W.draw.portrait(g, c, { kind: sl.kind, w: PW * k, h: PH * k, yaw: YAW, t, frame: sl.kind === 'good' ? '#FFF3C4' : '#FFF6E6', depth: 0.07,
            sheen: sl.kind === 'good' ? seg(t, sl.tPop + 0.35, sl.tPop + 0.95) : 0 }); } });
      // the stack: one icon per keyword, falling from above, landing with a squash
      ICON.forEach((ic, m) => {
        const tL = ic.t + sl.j * B / 4, s = sl.s;
        const below = ICON.slice(0, m).reduce((h, x) => h + HGT(x) * s, 0);
        const yRest = Y0 + TOP0 - 0.04 + below;
        const yAt = t => { const u = seg(t, tL - 0.22, tL); return yRest + 3.2 * (1 - E.inQuad(u)); };
        W.add({ a: tL - 0.25, b: Z + 0.6, isl: 'market', at: t => [sl.base[0], yAt(t) + ic.bot * s, sl.base[2] + 0.05 + 0.01 * m],
          draw: (g, t) => { if (t < tL - 0.22) return;
            const sq = 1 - 0.25 * Math.exp(-(t - tL) / 0.06) * Math.cos((t - tL) * 38) * (t >= tL ? 1 : 0), y = yAt(t);
            const glow = sl.kind === 'good' ? 0.6 * pulse(t, tL, 0.25) + 0.7 * pulse(t, tCrown, 0.4) : 0;
            W.draw.icon3d(g, ic.kind, [sl.base[0], y + ic.bot * s * sq, sl.base[2] + 0.05], { s: s * (2 - sq), glow }); } });
        if (sl.kind === 'good') W.burst({ t: tL, at: [sl.base[0], yRest + 0.3, sl.base[2]], kind: m === 0 ? 'hearts' : 'sparkle', n: 9, r: 1.1, isl: 'market' });
        else W.burst({ t: tL, at: [sl.base[0], yRest + 0.2, sl.base[2]], kind: 'sparkle', n: 3, r: 0.4, isl: 'market' });
      });
    }
    // the crown on the tallest stack
    const g0 = SLOTS[0], topG = Y0 + TOP0 + ICON.reduce((h, x) => h + HGT(x) * g0.s, 0) + 0.05;
    const crownY = t => topG + 0.45 + 2.8 * (1 - E.inQuad(seg(t, tCrown - 0.25, tCrown)));
    W.add({ a: tCrown - 0.3, b: Z + 0.6, isl: 'market', at: t => [g0.base[0], crownY(t), g0.base[2] + 0.1],
      draw: (g, t) => { if (t < tCrown - 0.25) return; const k = 1 + 0.25 * pulse(t, tCrown, 0.1);
        W.glowAt(g, P(g0.base[0], crownY(t), g0.base[2]), 140 * k, '255,226,110', 0.5 * pulse(t, tCrown, 0.5) + 0.15);
        W.draw.crown(g, [g0.base[0], crownY(t), g0.base[2] + 0.1], { s: 0.95 * k }); } });
    W.burst({ t: tCrown, at: [g0.base[0], topG + 0.6, g0.base[2]], kind: 'confetti', n: 22, r: 2.2, col: ['#FFD23F', '#FF5A5F', '#5CC8FF', '#2FC79B'], isl: 'market' });

    // ---- camera
    // the camera rises with the stacks: portraits first, then up to the crown
    W.cam.key(A, W.cam.frame(isl, { dyaw: -16, pitch: 12, d: 12.8, h: 1.9, v: 0.4, u: -0.25 }), 0.6, 'inOutCubic');
    W.cam.orbit(A + 0.6, Z - 0.05, 4, 0.3);
    W.cam.key(tHeart - 0.3, W.cam.frame(isl, { dyaw: -16, pitch: 9, d: 12.8, h: 2.8, v: 0.4, u: -0.35 }), 1.5, 'inOutSine');
    W.cam.key(tCase - 0.2, W.cam.frame(isl, { dyaw: -16, pitch: 6, d: 13.2, h: 3.6, v: 0.4, u: -0.45 }), 1.1, 'inOutSine');

    // ---- sound
    S.sfx('whoosh', A, { dur: 0.6, pitch: 1, sub: true, gain: 0.9 });
    const PN = ['D6', 'B5', 'G5'];
    SLOTS.forEach(sl => { S.sfx('bub', sl.tPop, { note: PN[sl.j], gain: 0.55, pan: sl.u / 6 }); });
    S.sfx('sparkle', tPort + B, { gain: 0.5, pan: -0.4 }); S.sfx('glint', tPort + B + B / 4, { gain: 0.5, pan: -0.4 });
    const BIG = { heart: 'heart_pop', ring: 'glass_ding', case: 'bag_thud' };
    ICON.forEach((ic, m) => SLOTS.forEach(sl => {
      const tL = ic.t + sl.j * B / 4;
      S.sfx('block', tL, { pitch: [12, 7, 0][sl.j] + m * 2, gain: [0.95, 0.7, 0.5][sl.j], pan: sl.u / 6 });
      if (sl.j === 0) { S.sfx(BIG[ic.kind], tL, ic.kind === 'ring' ? { note: 'B6', gain: 0.6, pan: -0.4 } : { gain: 0.75, pan: -0.4 }); W.beats.hit(tL, 1.3); }
      else W.cam.punch(tL, 0.008, 0.07);
    }));
    S.sfx('coin_drop', tCrown - 0.25, { dur: 0.25, f0: 2600, f1: 1500, gain: 0.5, pan: -0.4 });
    S.sfx('coin_catch', tCrown, { gain: 0.85, pan: -0.4 }); S.sfx('confetti_pop', tCrown, { gain: 0.6 }); S.sfx('sparkle', tCrown + 0.1, { gain: 0.5, pan: -0.4 });
    W.beats.hit(tCrown, 1.8);
  },
});
