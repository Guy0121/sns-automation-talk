window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's7', lines: [7],
  build(S, W) {
    const { A, Z, isl, island, at, beat, step, fly, crowd, move, steps, pulse, burst, sound } = W.street(7);
    const drop = beat('責任'), split = beat('分かれる'), turn = beat('でも'), unite = beat('助け合う');
    fly(9.4, 14, -10, { until: drop, h: 1.3 });
    crowd([[0, 0.4]], A + step, 1.36, {
      look: () => ({ body: W.PAL.hero, sprout: true }),
      mood(st, m, t) {
        st.eyes = t > turn ? 'happy' : 'dot';
        st.mouth = t > turn ? 'grin' : 'flat';
        st.y += W.hop(t - unite, 0.46, 0.52);
      },
    });
    W.cam.key(drop, W.cam.frame(island, { d: 14.6, pitch: 13, dyaw: 6, h: 1.9 }), 0.5, 'outExpo');
    W.cam.orbit(drop + S.B, turn, -5, 0.2);
    W.beats.hit(drop, 3.2);
    sound('impact_boom', drop, 0.1);
    const titleHits = W.beats.letters({ isl, sound: false, at: at(-1.9, -0.7, 2.55), text: '責任が', t0: drop, step,
      size: 0.92, cols: ['#FF5168','#FF9B54'], out: turn });
    titleHits.forEach((t, k) => sound('block', t, 0.22, k * 2));
    sound('swish', turn);
    W.beats.letters({ isl, at: at(1.425, -0.7, 2.55), text: '分かれる', t0: split,
      size: 0.92, cols: ['#856CEF','#519BFF'], out: turn + step });
    const gather = beat('人は');
    const walk = steps(gather, 6, 0);
    crowd([[-1.3,0.4],[1.3,0.4],[-2.5,-0.6],[2.5,-0.6],[-1.3,-1.3],[1.3,-1.3]], split + step, 1.03, {
      mood(st, m, t) {
        const spread = W.E.inOutCubic(W.seg(t, m.tPop, m.tPop + 0.7));
        const k = spread * (1 - W.E.inOutSine(W.seg(t, gather, gather + 6 * step)));
        move(st, m.base, at(m.u * 1.65, m.v), k);
        st.y += walk(t);
        st.yaw += Math.sign(m.u) * (1.5 * k - 0.6);
        st.eyes = t > unite ? 'happy' : 'dot';
      },
    });
    W.cam.key(turn, W.cam.frame(island, { d: 16, pitch: 21, dyaw: -12, h: 1.68 }), 0.55, 'inOutCubic');
    W.cam.orbit(turn + 0.55, unite, 6, 0.3);
    pulse(beat('危ない'), at(0, 0, 0.1), '#FF5168', 4.2, 'heartbeat');
    W.cam.key(unite, W.cam.frame(island, { d: 12.6, pitch: 13, dyaw: 3, h: 1.6 }), Z - unite, 'outCubic');
    W.beats.word3d({ isl, text: '助け合う', a: unite, b: Z + 0.45, at: at(0, -0.4, 3.05),
      confetti: false, h: 1.12, side: W.PAL.mint, k: 2.6, sound: false });
    burst(unite, at(-1.9, 0, 1.8), 'hearts', 'heart_pop', 1.2);
    burst(unite + step, at(1.8, 0, 2.2), 'sparkle', 'sparkle');
  },
});
