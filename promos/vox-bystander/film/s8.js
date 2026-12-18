window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's8', lines: [8],
  build(S, W) {
    const { A, at, beat, step, fly, crowd, move, steps, pulse, burst, sound } = W.street(8);
    const call = beat('助け'), black = beat('黒い服'), choose = beat('指名'), run = beat('動きます');
    const exit = S.q(S.D - 1.65, 4);
    fly(14.4, 19, -13, { until: black, rate: 5, h: 1.5 });
    const stride = steps(run, 6, 0.35);
    const cells = [[2.78,0.18],[-2.8,0.18],[-1.5,-2],[1.3,-2],[-3.1,-2],[3.1,-2]];
    crowd(cells, A + S.B, 1.16, {
      out: exit, look: k => k ? { body: k % 2 ? W.PAL.sky : W.PAL.orange } : { body: W.hex('#181925'), style: 2 },
      mood(st, m, t) {
        st.yaw -= Math.sign(m.u) * 0.6;
        const focus = W.seg(t, black, black + 0.36);
        if (m.k) {
          st.sat = 1 - 0.82 * focus;
          return;
        }
        st.glow = focus * 0.4;
        st.eyes = t > choose ? 'happy' : 'dot';
        const k = W.E.inOutSine(W.seg(t, run, run + 6 * step));
        move(st, m.base, at(1.24, 0.18), k);
        st.y += stride(t) + W.hop(t - choose, 0.35, 0.26);
        if (t > choose) st.hands = [null, W.local(st, 0.58 * st.s, 1.78 * st.s, 0.2)];
      },
    });
    W.beats.hero(call, black, { pose: 'wave', mouth: 'o', hops: [call] });
    W.beats.say('助けて', { a: call, b: black - step, at: at(0, 0, 3.4), style: 'bubble', size: 74 });
    W.cam.key(black, { tx: 1.3, d: 11.6, pitch: 14, yaw: 9 }, 0.6, 'inOutSine');
    W.cam.orbit(black + 0.6, run, -5, 0.2);
    W.beats.hero(black, run, { pose: 'point', target: at(2.78, 0.18, 1.4), face: 'target', mouth: 'o' });
    pulse(black, at(2.78, 0.18, 0.12), '#FFD23F', 1.2, 'spot_on');
    W.beats.say('黒い服の人', { a: black + step, b: choose, at: at(2.48, 0, 2.86), size: 58, style: 'pill' });
    burst(beat('一人'), at(2.8, 0, 2.28));
    W.beats.bubble({ a: choose, b: run, at: at(3.18, 0, 2.84), kind: '！', r: 0.4 });
    sound('boing', choose, 0.24);
    pulse(beat('それだけ'), at(2.78, 0.18, 0.1), '#FFFFFF', 1.38, 'bub');
    W.cam.key(run, { tx: 0.52, d: 10, pitch: 12, yaw: -3 }, 0.83, 'inOutSine');
    W.cam.orbit(run + 0.83, S.D - 1.3, 4, 0.15);
    W.beats.hero(run, exit, { pose: 'cheer', eyes: 'happy', hops: [run + 6 * step] });
    burst(run + 6 * step, at(0.8, 0, 2.8), 'hearts', 'heart_pop');
    burst(exit, at(1.24, 0.18, 0.2), 'dust', 'coin_poof');
    W.beats.home();
  },
});
