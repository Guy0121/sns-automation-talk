window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's1', lines: [1],
  build(S, W) {
    const { Z, at, beat, step, crowd, pulse, sound } = W.street(1);
    const ring = beat('たくさん'), fall = beat('倒れたら'), look = beat('誰か'), ask = beat('そう');
    W.cam.orbit(0.05, Z - 0.05, 4, 0.25);
    W.cam.key(ring, { d: 13.6, pitch: 26, ty: 1.1 }, 1.2, 'inOutSine');
    W.cam.key(ask - S.B, { d: 10.8, pitch: 16, ty: 1.55 }, 1.1, 'inOutSine');
    const places = [[-1,-2],[1,-2],[-2.3,-1.3],[2.3,-1.3],[-3,0],[3,0],[-2.2,1.6],[2.2,1.6]];
    crowd(places, ring, 1.04, {
      mood(st, m, t) {
        const turn = look + m.k * step;
        st.yaw = Math.atan2(-m.u, -m.v) + 1.5 * W.E.inOutCubic(W.seg(t, turn, turn + 0.3));
        st.mouth = t > fall ? 'o' : 'smile';
        st.y += W.hop(t - turn, 0.28, 0.16);
      },
    }).forEach(m => sound('glance', look + m.k * step, 0.27, m.k - 3));
    W.hero.override(fall, Z + 0.35, (t, base) => {
      const k = W.E.outCubic(W.seg(t, fall, fall + 0.42));
      return { ...base, q: 1 - 0.44 * k, lean: [-0.85 * k, 0.28 * k], eyes: 'closed', mouth: 'wavy' };
    });
    sound('swish', fall, 0.28);
    pulse(fall + 3 * step, at(0, 0, 0.1), '#FFFFFF', 2.4, 'thud');
    pulse(beat('助けて'), at(0, 0, 0.1), '#FF6369', 2.8, 'heartbeat');
    W.beats.bubble({ a: ask, b: Z, at: at(0.3, 0, 2.4), kind: '？', r: 0.43 });
    W.beats.bubble({ a: ask + 2 * step, b: Z, at: at(-2, 1.6, 2.25), kind: '…' });
  },
});
