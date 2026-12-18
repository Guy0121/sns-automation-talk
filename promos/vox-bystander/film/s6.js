window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's6', lines: [6],
  build(S, W) {
    const { at, beat, step, fly, crowd, move, steps, pulse, burst } = W.street(6);
    const start = beat('しかも'), around = beat('周り'), help = beat('助ける');
    fly(11.9, 35, -18, { rate: 8, h: 0.95 });
    crowd([[0,0]], start + step, 1.18, {
      look: () => ({ body: W.PAL.hero, sprout: true }),
      mood(st, m, t) {
        st.q = 0.66 + 0.34 * W.seg(t, help, help + S.B);
        st.mouth = t < help ? 'o' : 'smile';
      },
    });
    const cells = [[-2.7,0.1],[2.7,0.1],[-0.74,-2.55],[0.74,-2.55],[-2,-1.65],[2,-1.65],[-2,1.9],[2,1.9]];
    const walks = [steps(help, 4, -0.35), steps(help + step, 4, 0.35)];
    crowd(cells, around, 0.98, {
      look: k => k < 2 ? { body: W.PAL.mint } : {},
      mood(st, m, t) {
        st.yaw += Math.atan2(-m.u, -m.v);
        if (m.k >= 2) return;
        const startWalk = help + m.k * step;
        const k = W.E.inOutSine(W.seg(t, startWalk, startWalk + S.B));
        move(st, m.base, at(Math.sign(m.u) * 1.05, 0.1), k);
        st.y += walks[m.k](t);
        st.glow = k * 0.5;
      },
    });
    pulse(beat('多い'), at(0, 0, 0.08), '#FFFFFF', 3.25, 'swish');
    burst(help + S.B, at(-1, 0, 1.95), 'hearts', 'heart_pop');
    burst(help + S.B + step, at(1, 0, 1.95), 'hearts', 'heart_pop');
    burst(beat('出やすかった') + S.B, at(0, 0, 2.2), 'sparkle', 'sparkle');
  },
});
