// Shared within this film: the same pulse travels from the intercom to a listener.
WORLD.extend((W, S) => {
  W.street = n => {
    const { A, Z, i, isl } = W.win(n);
    const island = W.ISL[isl];
    const at = (u, v, h = 0) => W.loc(island, u, v, h);
    const beat = word => S.q(S.kw(i, word), 4);
    const step = S.B / 4;
    const end = Z + 0.42;
    const yaw = island.yaw * Math.PI / 180;
    const sound = (type, t, gain = 0.36, pitch = 0, pan = 0) => S.sfx(type, t, { gain, pitch, pan });
    function fly(d, pitch, dyaw, options = {}) {
      W.beats.whip(A, isl, { d, pitch, dyaw, h: 1.45, until: Z - 0.06, rate: 5, ...options });
    }
    function pulse(t0, p, color, size, type = 'glass_plink', pitch = 0) {
      sound(type, t0, 0.32, pitch);
      W.add({ isl, a: t0, b: t0 + 0.53, at: p, draw(g, t) {
        const k = W.seg(t, t0, t0 + 0.53);
        const [x, y, z, scale] = W.P(...p);
        if (z < 0.5) return;
        g.save();
        g.globalAlpha = 1 - k;
        g.strokeStyle = color;
        g.lineWidth = 3 + 0.045 * scale * (1 - k);
        g.beginPath();
        const r = scale * size * W.E.outCubic(k);
        g.ellipse(x, y, r, r * 0.48, 0, 0, 2 * Math.PI);
        g.stroke();
        g.restore();
      } });
    }
    function burst(t, p, kind = 'sparkle', type = 'glint', r = 1.1) {
      W.burst({ t, at: p, kind, n: 10, r, isl, life: 0.6 });
      sound(type, t, 0.36);
    }
    function crowd(cells, t0, s, options = {}) {
      return W.beats.crowd({ cells, t0, isl, s, b: end, step, gain: 0.32, ...options });
    }
    function move(st, from, to, k) {
      st.x = W.lerp(from[0], to[0], k);
      st.z = W.lerp(from[2], to[2], k);
    }
    function steps(t0, count, pan) {
      for (let j = 0; j < count; j++) sound('step', t0 + j * step, 0.42, j % 2 ? 2 : 0, pan);
      return t => {
        const k = W.seg(t, t0, t0 + count * step);
        return 0.14 * Math.abs(Math.sin(k * Math.PI * count));
      };
    }
    return { A, Z, isl, island, at, beat, step, end, yaw, sound, fly, pulse, burst, crowd, move, steps };
  };
});
