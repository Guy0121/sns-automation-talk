// The question from the opening becomes a spoken objection, then two replies.
window.GLYPHS = (window.GLYPHS || []).concat(['ちがうと思う']);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's8', lines: [8],
  build(S, W) {
    const { A, i, isl } = W.win(8);
    const at = (u, v, h) => W.loc(isl, u, v, h);
    const beat = word => S.q(S.kw(i, word), 4);
    const step = S.B / 4;
    const doubt = beat('違う'), first = beat('最初'), speak = beat('言う');
    const turn = beat('あなた'), echo = beat('一言'), reply = beat('味方');
    const exit = S.q(S.D - 1.5, 4);
    const { beats, cam } = W;
    beats.whip(A, isl, { d: 10.8, pitch: 13, dyaw: -15, h: 1.85, until: turn });
    beats.hero(doubt, first, { pose: 'think', mouth: 'flat', look: 0.2 });
    beats.bubble({ a: doubt, b: first, at: at(0.88, 0, 3.75), kind: '？' });
    beats.hero(first, exit, { pose: 'wave', eyes: 'happy', mouth: 'grin',
      face: 'camera', hops: [first, echo, reply + S.B], glow: 0.32 });
    beats.say('ちがうと思う', { a: speak, b: echo, style: 'bubble', size: 66,
      at: at(0, 0, 3.54), col: '#23234A' });

    function shine(t, x, h, kind, sound) {
      W.burst({ t, at: at(x, 0, h), kind, n: 7, r: 0.9, life: 0.52, isl });
      S.sfx(sound, t, { pan: x / 6, gain: 0.34 });
    }
    shine(first + step, 0.86, 3.1, 'stars', 'glint');
    shine(speak + step, -1.38, 3.6, 'sparkle', 'sparkle');
    shine(speak + S.B, 1.38, 3.6, 'sparkle', 'glint');

    // Little points of light carry the message outwards on the sixteenths.
    cam.key(turn, cam.frame(W.ISL[isl], { d: 12.7, pitch: 17, dyaw: 9, h: 1.6 }), 0.65, 'inOutCubic');
    cam.orbit(turn + 0.65, S.D - 1.3, -6, 0.25);
    S.sfx('swish', turn, { dur: 0.55, gain: 0.42 });
    const notes = ['G5', 'B5', 'D6', 'E6'];
    notes.forEach((note, k) => {
      const t = echo + k * step;
      const x = (k % 2 ? -1 : 1) * (1.05 + 0.36 * k);
      W.burst({ t, at: at(x, 0, 2.25 + k * 0.15), kind: 'stars', n: 4, r: 0.48, isl });
      S.sfx('bub', t, { note, gain: 0.36, pan: x / 5 });
    });
    beats.crowd({
      isl, cells: [[2.15, -0.2], [-2.15, -0.2]], s: 1.14,
      t0: beat('誰か'), step: S.B / 2, out: exit,
      look: k => ({ style: k + 2, body: W.hex(k ? '#FFB832' : '#19B99C') }),
      mood(st, m, t) {
        const lift = reply + m.k * S.B;
        const k = W.E.outCubic(W.seg(t, lift, lift + 0.22));
        const side = Math.sign(m.u);
        st.yaw = -side * (0.66 - 0.53 * k);
        st.y += W.hop(t - lift, 0.34, 0.37);
        st.eyes = k > 0.5 ? 'happy' : 'dot';
        st.mouth = k > 0.5 ? 'grin' : 'o';
        const rest = W.restHand(st, m.peg, side);
        const high = W.local(st, side * st.s * 0.58, st.s * 1.75, 0.12);
        const hand = rest.map((v, j) => W.lerp(v, high[j], k));
        st.hands = side > 0 ? [null, hand] : [hand, null];
        return st;
      },
    });
    [1, -1].forEach((side, k) => {
      const t = reply + k * S.B;
      beats.hit(t, 1.1);
      S.sfx('boing', t, { gain: 0.38, pan: side * 0.4 });
      shine(t + step, side * 2.72, 2.7, 'stars', 'glint');
      shine(t + 2 * step, side * 1.52, 3.25, 'hearts', 'heart_pop');
      shine(exit, side * 2.15, 0.3, 'dust', 'coin_poof');
    });
    beats.home();
  },
});
