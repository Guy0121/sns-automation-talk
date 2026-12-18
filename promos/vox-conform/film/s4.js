// s4.js — line 4 of vox-conform (stage island: alone). Shared E engine (API.md); film props: props.js (W.barSet, W.draw.check).
// 一人なら、ほとんど誰も間違えない問題なのに、です。
//   whip to the stage: the same bars rise on the rings. 一人: a spotlight clunks on and the hero (alone on a stool) pops in.
//   ほとんど: he answers at once — points at C, a 「C」 bubble pops, C glows mint. 間違えない: a big chunky ✓ slams in over him
//   (stamp + bloom + confetti + hit). 問題なのに: he hops, happy; です: a last soft pop. Music: build (FILM.music) into the twist.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's4', lines: [4],
  build(S, W) {
    const w = W.win(4), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P, TAU } = W;
    const isl = W.ISL.stage, IY = isl.yaw, IYR = IY * Math.PI / 180;
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);
    const yawTo = (p, tgt) => Math.atan2(tgt[0] - p[0], tgt[2] - p[2]);

    // ---------------------------------------------------------------- beats
    const tAlone = Math.max(q(A + 0.35, 4), q(W.kwOr(i, '一人', A + 0.3), 4));   // spotlight + the hero, alone (the whip lands at A + 0.35)
    const RISE = [0, 1, 2, 3].map(k => tAlone + B / 2 + k * B / 8);        // then the bars rise
    const tAns = Math.max(RISE[3] + B / 2, q(W.kwOr(i, 'ほとんど', tAlone + 0.8), 4));
    const tChk = Math.max(tAns + B, q(W.kwOr(i, '間違えない', tAns + 0.7), 4));
    const tHop = Math.max(tChk + B, q(W.kwOr(i, '問題', tChk + 0.5), 4));
    const tDesu = Math.max(tHop + B / 2, q(W.kwOr(i, 'です', L[i].t1 - 0.2), 4));
    const OUT = Z + 0.6;

    // ---------------------------------------------------------------- the bars and the lone hero on a stool
    const BAR_AT = at(-1.55, -0.6, 0), BAR_YAW = IY + 14;
    const mint = W.hex('#2FD9A0'), BARC = W.hex('#5B6CFF');
    const bars = W.barSet({ at: BAR_AT, yaw: BAR_YAW, a: RISE[0], b: OUT, isl: 'stage', s: 1.0, rise: RISE,
      col: (k, t) => k === 3 && t >= tAns ? W.lerpC(BARC, mint, E.outCubic(seg(t, tAns, tAns + 0.15))) : null });
    const SP = at(2.55, 0.85, 0), STOOL_H = 0.42, HERO = W.hero.peg, HS = 1.05, HD = W.pegDims({ y: 0, s: HS }, HERO).head;
    W.add({ a: tAlone - 0.1, b: OUT, isl: 'stage', at: [SP[0], SP[1] + 0.25, SP[2]],
      ground: (g, t) => { if (t >= tAlone - 0.06) W.shadow(g, SP[0], SP[1], SP[2], 0.36, 0.2); },
      draw: (g, t) => { const kk = E.outBack(seg(t, tAlone - 0.06, tAlone + 0.16), 2); if (kk < 0.02) return; W.draw.stool(g, SP, { r: 0.32 * kk, h: STOOL_H * kk, col: W.hex('#FFD23F') }); } });
    // spotlight (drawn under everything on the stage) + its beam
    const spotA = t => E.outCubic(seg(t, tAlone, tAlone + 0.08)) * (0.85 + 0.15 * Math.sin(W.lp(t, 0.9)));
    W.add({ a: tAlone - 0.02, b: OUT, isl: 'stage', at: [SP[0], SP[1] + 1.4, SP[2] + 0.6],
      ground: (g, t) => W.draw.spot(g, SP, { r: 1.2, a: spotA(t) }),
      draw: (g, t) => W.draw.spot(g, SP, { r: 1.2, a: 0.7 * spotA(t), top: [SP[0] + 1.2, SP[1] + 9, SP[2] - 1.5] }) });
    const C3 = () => { const f = bars.foot(3); return [f[0], f[1] + 1.0, f[2]]; };
    W.person(HERO, t => {
      const u = t - tAlone; if (u < 0) return null;
      const st = { x: SP[0], y: SP[1] + STOOL_H * 0.95 + hop(u, 0.3, 0.45) + 0.02 * Math.sin(W.lp(t, 1.1)), z: SP[2], floorY: SP[1],
        yaw: lerp(IYR, yawTo(SP, BAR_AT), 0.35), s: HS * Math.max(0.001, E.outElastic(u / 0.55, 0.4)), eyes: 'dot', mouth: 'smile', eyeDrop: 0.1 };
      if (t >= tAns) {                                                        // answers at once: points at C
        const k = E.inOutCubic(seg(t, tAns, tAns + 0.16));
        const sv = [Math.cos(st.yaw), -Math.sin(st.yaw)], tg = C3(), side = (tg[0] - st.x) * sv[0] + (tg[2] - st.z) * sv[1] > 0 ? 1 : -1;
        W.pointSt(st, HERO, tg, k * (1 - E.inOutCubic(seg(t, tHop - 0.1, tHop + 0.1))), side);
        st.eyes = 'happy'; st.mouth = 'grin';
      }
      if (t >= tHop) {                                                        // happy hop, both hands up
        const k = E.outBack(seg(t, tHop, tHop + 0.2), 2) * (1 - E.inOutCubic(seg(t, Z + 0.2, Z + 0.5))), r0 = W.restHand(st, HERO, -1), r1 = W.restHand(st, HERO, 1);
        const c0 = W.local(st, -0.45 * HS, HD + 0.25, 0.1), c1 = W.local(st, 0.45 * HS, HD + 0.25, 0.1);
        st.hands = [[lerp(r0[0], c0[0], k), lerp(r0[1], c0[1], k), lerp(r0[2], c0[2], k)], [lerp(r1[0], c1[0], k), lerp(r1[1], c1[1], k), lerp(r1[2], c1[2], k)]];
        st.finger = null; st.y += hop(t - tHop, 0.3, 0.32); st.yaw = lerp(st.yaw, IYR, E.inOutSine(seg(t, tHop, tHop + 0.3)));
      }
      return st;
    }, { a: tAlone - 0.1, b: OUT, isl: 'stage' });
    W.burst({ t: tAlone, at: SP, kind: 'dust', n: 4, r: 0.8, isl: 'stage' });
    // 「C」 bubble
    W.beats.bubble({ a: tAns, b: Z + 0.3, kind: 'C', r: 0.3, col: '#1E9E78', sound: false, at: [SP[0] + 0.45, SP[1] + STOOL_H + HD + 0.7, SP[2]] });
    W.add({ a: tAns, b: OUT, layer: 'front', draw: (g, t) => {
      const tp = bars.top(3, t), p = P(tp[0], tp[1] - 0.6, tp[2]); if (p[2] < 0.5) return;
      W.glowAt(g, p, 1.4 * p[3], '120,255,200', 0.6 * pulse(t, tAns, 0.4) + 0.25); } });
    // the big ✓
    const CHK = at(0.55, 0.5, 3.35);
    W.add({ a: tChk - 0.02, b: OUT, layer: 'front', draw: (g, t) => {
      const u = t - tChk, sc = E.outBack(seg(u, 0, 0.28), 2.6) * (1 + 0.08 * pulse(t, tHop, 0.15)); if (sc < 0.02) return;
      const p = P(CHK[0], CHK[1] + 0.06 * Math.sin(W.lp(t, 0.8)), CHK[2]); if (p[2] < 0.5) return;
      W.glowAt(g, p, 2.2 * p[3] * sc, '150,255,210', 0.45 + 0.4 * pulse(t, tChk, 0.3));
      g.save(); g.translate(p[0], p[1]); g.rotate(-0.25 * (1 - E.outBack(seg(u, 0, 0.3), 2)) + 0.04 * Math.sin(u * 14) * Math.exp(-u / 0.3)); g.translate(-p[0], -p[1]);
      W.draw.check(g, p[0], p[1], 1.25 * p[3] * sc, { k: E.outCubic(seg(u, 0, 0.16)) });
      g.restore();
    } });
    W.burst({ t: tChk + 0.04, at: CHK, kind: 'confetti', n: 26, r: 2.8, col: ['#2FD9A0', '#FFD23F', '#5CC8FF', '#FFFFFF'], isl: 'stage' });
    W.burst({ t: tHop, at: [SP[0], SP[1] + 2.4, SP[2]], kind: 'stars', n: 6, r: 1.0, col: ['#FFD23F', '#FFFFFF'], isl: 'stage' });

    // ---------------------------------------------------------------- camera
    W.beats.whip(A, 'stage', { dyaw: -14, pitch: 22, d: 11.0, h: 1.35, v: 0.3, u: 0.6, dur: 0.35, until: tChk - 0.25, rate: 6 });
    W.cam.key(tChk - 0.25, W.cam.frame('stage', { dyaw: -5, pitch: 18, d: 10.4, h: 1.8, v: 0.4, u: 0.7 }), 0.5, 'outCubic');
    W.cam.orbit(tChk + 0.3, Z - 0.05, 6, 0.3);
    W.beats.hit(tChk, 2.2);
    W.cam.punch(tAns, 0.02, 0.1); W.cam.punch(tDesu, 0.012, 0.08);

    // ---------------------------------------------------------------- sound
    RISE.forEach((t, k) => S.sfx('block', t, { pitch: [0, 4, 7, 12][k], gain: 0.7, pan: -0.3 + k * 0.15 }));
    S.sfx('spot_on', tAlone, { gain: 0.9 }); S.sfx('bub', tAlone, { note: 'G5', gain: 0.5, pan: 0.3 });
    S.sfx('swish', tAns, { dur: 0.25, gain: 0.45, pitch: 5 }); S.sfx('bub', tAns, { note: 'E6', gain: 0.55, pan: 0.3 }); S.sfx('glint', tAns + 0.02, { gain: 0.7, pan: -0.2 });
    S.sfx('stamp', tChk, { gain: 0.9 }); S.sfx('bloom', tChk, { gain: 0.7 }); S.sfx('confetti_pop', tChk + 0.03, { gain: 0.6 });
    S.sfx('boing', tHop, { gain: 0.45, pan: 0.3 }); S.sfx('sparkle', tHop + 0.02, { gain: 0.45 });
    S.sfx('bub', tDesu, { note: 'B5', gain: 0.4 });
  },
});
