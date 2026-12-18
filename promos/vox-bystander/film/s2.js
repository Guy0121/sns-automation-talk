window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's2', lines: [2],
  build(S, W) {
    const { A, Z, isl, island, at, beat, step, fly, crowd, pulse, burst, sound } = W.street(2);
    const start = beat('インターホン'), call = beat('相手'), alarm = beat('発作'), hear = beat('聞こえる');
    fly(10.8, 18, -12, { h: 1.2, until: alarm });
    W.cam.key(alarm, W.cam.frame(island, { d: 8, pitch: 13, h: 1.25, dyaw: 10 }), 0.6, 'inOutCubic');
    W.cam.orbit(alarm + 0.6, Z - 0.05, -5, 0.25);
    crowd([[-1.12, 0]], start + step, 1.48, {
      look: () => ({ headset: true, body: W.PAL.hero, sprout: true }),
      mood(st, m, t) {
        st.yaw += 0.65;
        st.eyes = t > alarm ? 'wide' : 'dot';
        st.mouth = t > alarm ? 'o' : 'flat';
        st.y += W.hop(t - alarm, 0.32, 0.27);
      },
    });
    const lights = Array.from({ length: 6 }, (_, k) => start + (k + 2) * step);
    lights.forEach((t, k) => sound('block', t, 0.25, k));
    W.add({ a: A, b: Z + 0.4, isl, at: at(1, 0, 1), draw(g, t) {
      const box = (u, v, h, sx, sy, sz, col) => W.draw.box(g, at(u, v, h), { sx, sy, sz, col, yaw: island.yaw });
      box(1, 0, 0, 2.05, 0.22, 1.05, W.PAL.wood);
      box(1, 0, 0.22, 1.85, 1.55, 0.65, W.PAL.navy);
      box(1, 0.34, 0.48, 1.6, 1.08, 0.05, W.PAL.cream);
      lights.forEach((on, k) => {
        if (t < on) return;
        const active = t > call && t < hear;
        const h = active ? 0.26 + 0.56 * Math.abs(Math.sin(16 * t + k)) : 0.19;
        box(0.38 + k * 0.25, 0.39, 1 - h / 2, 0.13, h, 0.08, active ? W.PAL.hero : W.PAL.mint);
      });
    } });
    sound('wall_rise', start, 0.35);
    for (let j = 0; j < 9; j++) {
      const t = call + j * 2 * step;
      pulse(t, at(1, 0.45, 1), t < alarm ? '#FFFFFF' : '#FF715F', 1.16, 'glass_plink', j % 3);
    }
    W.beats.bubble({ a: alarm, b: hear, at: at(-1.5, 0, 2.92), kind: '！' });
    burst(hear, at(-0.55, 0, 2.1), 'stars');
    pulse(beat('実験'), at(-1.1, 0, 0.05), '#FFD23F', 1, 'bub');
  },
});
