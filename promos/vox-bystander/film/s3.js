window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's3', lines: [3],
  build(S, W) {
    const { isl, island, at, beat, step, end, fly, crowd, sound, burst } = W.street(3);
    const alone = beat('一人'), high = beat('八割'), others = beat('ほか'), low = beat('三割');
    fly(13.8, 17, -7, { h: 1.85, rate: 2 });
    crowd([[-2.93, 0.2]], alone + step, 1.08, { look: () => ({ headset: true, body: W.PAL.hero }) });
    crowd([[0.42, -0.25], [2.86, -0.25], [0.4, 1.12], [2.9, 1.12]], beat('四人'), 0.78,
      { look: () => ({ headset: true }) });
    function column(u, start, height, label, col) {
      const base = at(u, -0.5);
      const ticks = Array.from({ length: 7 }, (_, j) => start + j * step);
      ticks.forEach((t, j) => sound('price_tick', t, 0.44, j, u / 4));
      W.add({ a: start, b: end, isl, at: base, draw(g, t) {
        const k = W.seg(t, start, start + 7 * step);
        W.draw.cyl(g, base, { r: 0.64, h: 0.09, col: W.PAL.navy });
        for (let j = 0; j < 7; j++) {
          if (t < ticks[j]) break;
          const h = height / 7;
          W.draw.cyl(g, at(u, -0.5, 0.1 + j * h), { r: 0.56, h: h - 0.018, col });
        }
        W.draw.cyl(g, at(u, -0.5, 0.1 + height * k), { r: 0.64, h: 0.035, col: W.PAL.cream });
      } });
      W.beats.word3d({ isl, text: label, a: start + step, b: end, at: at(u, -0.5, 3.35),
        yaw: island.yaw, h: 0.58, side: col, sound: false, confetti: false });
      sound('stamp', start + step, 0.28);
      burst(start + 7 * step, at(u, -0.5, height + 0.2));
    }
    column(-1.6, high, 3 * 0.85, '8割以上', W.PAL.mint);
    column(1.6, low - step, 3 * 0.31, '3割ほど', W.PAL.hero);
    W.cam.punch(others, 0.025, 0.22);
    sound('swish', others);
    burst(beat('動いた'), at(-2.93, 0.2, 1.85), 'stars', 'sparkle');
  },
});
