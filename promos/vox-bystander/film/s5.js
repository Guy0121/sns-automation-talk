window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's5', lines: [5],
  build(S, W) {
    const { A, Z, isl, island, at, beat, step, yaw, crowd, move, steps, pulse, burst, sound } = W.street(5);
    const stop = beat('ところが'), street = beat('町の'), camera = beat('防犯カメラ');
    const conflict = beat('ケンカ'), help = beat('誰か'), part = beat('止めに');
    W.cam.key(A, W.cam.frame(island, { d: 12, pitch: 32, h: 1.1, dyaw: 0 }), stop - A, 'outExpo');
    sound('whoosh', A, 0.4);
    W.beats.bubble({ a: stop, b: street, at: at(0, 0, 2.58), kind: '？', r: 0.51 });
    W.beats.freeze(stop, street, { stop: false, sat: 0.1 });
    W.cam.key(street, W.cam.frame(island, { d: 14, pitch: 43, h: 0.6, dyaw: -18 }), 0.6, 'inOutSine');
    W.cam.orbit(street + 0.6, help, 6, 0.22);
    W.cam.key(help, W.cam.frame(island, { d: 10, pitch: 16, h: 1.25, dyaw: 8 }), 0.64, 'inOutCubic');
    W.cam.orbit(help + 0.64, Z, -6, 0.2);
    crowd([[-2.7,-1], [2.7,-1], [-2.65,1.85], [2.65,1.85], [-1.52,-2.4], [1.52,-2.4]], street, 0.96,
      { mood(st, m) { st.yaw = yaw + Math.atan2(-m.u, -m.v); } });
    crowd([[-0.74,0], [0.74,0]], A, 1.27, {
      step: step / 2, look: k => ({ body: k ? W.PAL.orange : W.PAL.sky }),
      mood(st, m, t) {
        const side = Math.sign(m.u);
        const k = W.E.inOutCubic(W.seg(t, part, part + 0.5));
        move(st, m.base, at(side * 1.85, 0), k);
        st.yaw -= side * 1.35;
        st.lean = [-side * (0.16 + 0.08 * Math.sin(t * 17)) * (1 - k), 0];
        st.mouth = k > 0.7 ? 'flat' : 'wavy';
      },
    });
    const stride = steps(help, 5, -0.15);
    crowd([[0,-2.5]], camera + 3 * step, 1.26, {
      look: () => ({ body: W.PAL.mint, sprout: true }),
      mood(st, m, t) {
        const k = W.E.inOutSine(W.seg(t, help, help + 5 * step));
        move(st, m.base, at(0, 0.25), k);
        st.y += stride(t);
        st.hands = [-1,1].map(side => W.local(st, side * (0.38 + 0.59 * k), 0.5 + 0.77 * k, 0.1));
      },
    });
    // Recording corners track the change from distant surveillance to an eye-level view.
    W.add({ a: camera, b: help, layer: 'front', draw(g, t) {
      g.save();
      g.globalAlpha = W.seg(t, camera, camera + 0.15) * (1 - W.seg(t, help - 0.22, help));
      g.strokeStyle = 'white';
      g.lineWidth = 10;
      for (const x of [92, 964]) for (const y of [572, 1390]) {
        g.beginPath();
        g.moveTo(x, y + (y < 900 ? 78 : -78));
        g.lineTo(x, y);
        g.lineTo(x + (x < 500 ? 78 : -78), y);
        g.stroke();
      }
      g.fillStyle = '#FF355F';
      g.beginPath();
      g.arc(898, 630, 20 + 4 * Math.cos((t - camera) * 2 * Math.PI / S.B), 0, 2 * Math.PI);
      g.fill();
      g.restore();
    } });
    sound('freeze_shutter', camera, 0.31);
    for (let t = camera + S.B; t < help; t += S.B) sound('tick', t, 0.28);
    burst(conflict, at(0, 0, 2.6), 'stars', 'snap_pluck');
    sound('swish', part);
    pulse(part + step, at(0, 0, 0.1), '#2FD9A0', 2.4, 'glow');
    burst(part + 3 * step, at(0, 0, 2.3), 'hearts', 'heart_pop');
  },
});
