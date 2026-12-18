window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's4', lines: [4],
  build(S, W) {
    const { at, beat, step, fly, crowd, pulse, burst, sound } = W.street(4);
    const start = beat('誰か'), split = beat('責任'), lock = beat('動かなく');
    fly(12.6, 28, -15, { h: 1.14, rate: 7 });
    const spots = [[0, -2.1], [-1.85, -0.7], [1.85, -0.7], [-1.28, 1.35], [1.28, 1.35]];
    const people = crowd(spots, start + step, 1.12, {
      mood(st, m, t) {
        const k = W.seg(t, split, split + 0.54);
        st.yaw += (1 - k) * Math.atan2(-m.u, -m.v);
        st.mouth = k ? 'wavy' : 'o';
        st.sat = 1 - 0.72 * k;
        st.q = 1 - 0.2 * W.seg(t, lock, lock + 0.2);
      },
    });
    W.beats.say('責任', { a: beat('やる'), b: split, at: at(0, 0, 2.68), style: 'pill', size: 78 });
    burst(split, at(0, 0, 2.4), 'stars', 'confetti_pop', 2.2);
    people.forEach(({ u, v, k }) => {
      burst(split + k * step, at(u, v, 2.2), 'sparkle', 'bub', 0.65);
      pulse(beat('体が') + k * step, at(u, v, 0.12), '#FF5068', 0.93, 'ratchet', k);
      pulse(lock + (k + 1) * step, at(u, v, 0.09), '#23234A', 0.68, 'lock_click', -k);
    });
    W.cam.punch(lock, 0.04, 0.2);
    sound('thud', lock, 0.28);
  },
});
