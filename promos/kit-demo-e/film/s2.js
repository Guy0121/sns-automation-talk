// s2.js — line 2 of kit-demo-e (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
// Role of line 2 in the 8-line arc: Setup: the study / the situation. Whip to a new island; people pop in; a clear picture of who did what.
// Music: groove starts on L2.
// Rules (API.md §Scene rules): times only from S.L / S.kw / W.kwOr, snapped with S.q (S.B = 0.5 s); camera keys only inside [A, Z];
// every visual hit has an S.sfx on the same frame; no Math.random (S.rng); drawables may live from A - 0.1 to Z + 0.6;
// own text stays inside x 60-1000, y 500-1490; kanji you draw on the canvas must be preloaded (FILM.glyphs or window.GLYPHS below).
// Recipes for this line are at the bottom (all recipes: s1-s8; index in DESIGN.md). Copy one into build(), change the keyword and positions.
window.GLYPHS = (window.GLYPHS || []).concat(['実験']);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's2', lines: [2],
  build(S, W) {
    const N = 2;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;   // A/Z: this line's window; i: 0-based line index
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const isl = W.ISL[w.isl];                          // this line's island (FILM.lineIslands)
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);   // island-local point: u right, v toward its front camera, h up
    // ===== kit-demo-e line 2 (class island): students pop into their seats; only half of them get a mug (the other half greys out);
    // 「実験」 stamps onto the college. Recipes used: R1 whip, R2 crowd (cells = the desks' seats), R6 say (stamp), R11 camera.
    const CL = W.ISL.class, seats = CL.seats;
    const tUni = q(W.kwOr(i, '大学', w.t0 + 0.4), 4), tHalf = q(W.kwOr(i, 'だけ', tUni + 1.4), 4);
    const tMug = q(W.kwOr(i, 'マグカップ', tHalf + 0.6), 4), tExp = q(W.kwOr(i, '実験', tMug + 1.0), 4);

    // R1: whip to the class island, then a push-in over the desks on だけ, slow orbit to the hand-off
    W.beats.whip(A, 'class', { dyaw: 14, pitch: 30, zoom: 1.05, dur: 0.55, until: tHalf - 0.15, rate: 5 });
    W.cam.key(tHalf - 0.1, W.cam.frame('class', { dyaw: 4, pitch: 38, d: 15.5, v: 1.0, h: 0.6 }), 0.6, 'inOutCubic');
    W.cam.orbit(tHalf + 0.5, Z - 0.05, 6, 0.3);

    // R2: one student per seat, in shuffled order, one per 32nd note from 大学; the chosen half: k % 2 (a checkerboard)
    const chosen = s => (s.row + s.col) % 2 === 0;
    const crowd = W.beats.crowd({ isl: 'class', t0: tUni, cells: seats.map(s => [s.u, s.v]), step: B / 8, s: 0.72, order: 'shuffle', seed: 21, gain: 0.32,
      mood: (st, m, t) => {
        const yes = chosen(seats[m.k]), k = E.outCubic(seg(t, tHalf, tHalf + 0.25));
        if (yes) { st.glow = 0.55 * pulse(t, tHalf, 0.35) + 0.12 * k; if (t >= tHalf) { st.eyes = 'happy'; st.mouth = 'grin'; st.y += hop(t - tHalf - 0.02 * (m.k % 5), 0.26, 0.22); } }
        else if (t >= tHalf) { st.sat = 1 - 0.6 * k; st.eyes = 'dot'; st.mouth = 'flat'; st.look = -0.2 * k; }
        return st; } });
    S.sfx('glow', tHalf, { gain: 0.7 }); W.cam.punch(tHalf, 0.02, 0.12);

    // mugs pop onto the chosen desks, one per 16th, up a pentatonic (W.draw.mug)
    const mine = seats.filter(chosen), NOTES = ['G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'A6', 'B6', 'D7', 'E7'];
    mine.forEach((s, k) => {
      const t0 = tMug + k * B / 4, base = [s.desk[0], s.desk[1] + 0.56, s.desk[2]];
      W.add({ a: t0 - 0.05, b: Z + 0.6, isl: 'class', at: [base[0], base[1] + 0.3, base[2]],
        draw: (g, t) => { const sc = E.outBack(seg(t, t0, t0 + 0.22), 2.6); if (sc < 0.02) return; W.draw.mug(g, base, { s: 0.75 * sc, yaw: CL.yaw + 70, glow: 0.6 * pulse(t, t0, 0.3) }); } });
      S.sfx('mug_place', t0, { note: NOTES[k % NOTES.length], gain: 0.55, pan: Math.max(-0.6, Math.min(0.6, s.u / 5)) });
    });

    // R6: 「実験」 stamp over the middle of the class (the college top is under the caption card in this framing: keep tags below y ~500)
    W.beats.say('実験', { a: tExp, b: Z - 0.05, at: W.loc(CL, 0, -0.6, 3.2), style: 'stamp', size: 96, col: '#FF4F5E', rot: -7 });
    W.burst({ t: tExp, at: W.loc(CL, 0, -0.6, 2.6), kind: 'stars', n: 10, r: 2.2, isl: 'class' });
  },
});

/* =====================================================================  RECIPES (copy into build above; each works on its own)
// ---- R1. Whip to an island with sound
//      seen in: vox-obey s1234.js ~417 (W.cam.key(tMkt, W.cam.frame('market', {...}), 0.5, 'inOutCubic')) + ~462 (S.sfx('whoosh', tMkt, ...))
    const tIn = W.beats.whip(A, w.isl, { dyaw: 18, pitch: 31, zoom: 1.05, dur: 0.5, until: Z - 0.05, rate: 6 });   // returns A + 0.5
    // by hand: W.cam.key(A, W.cam.frame(isl, { dyaw: 18, pitch: 31 }), 0.5, 'inOutCubic'); S.sfx('whoosh', A, { dur: 0.5, pitch: 1, sub: true });
    //          W.cam.orbit(A + 0.5, Z - 0.05, 6, 0.3);
    // a second whip inside the line (story turn): W.beats.whip(q(W.kwOr(i, 'word', A + 2), 4), 'stage', { dyaw: -20, pitch: 22, dur: 0.45 });

// ---- R2. Pop-in crowd on the beat
//      seen in: vox-obey s1234.js ~262-300 (30 pegs pop in one per B/8 with an elastic scale + hop); vox-loss s12.js ~290 ('bub' per pop, notes up a pentatonic)
    const tCrowd = q(W.kwOr(i, '学生', A + 0.6), 4);                  // the word that brings them in
    const crowd = W.beats.crowd({ isl: w.isl, t0: tCrowd, n: 15, cols: 5, du: 1.2, dv: 1.3, v0: 0.4, step: B / 4, order: 'centre',
      out: Z + 0.1,                                                       // pop out at the hand-off (omit to keep them)
      mood: (st, m, t) => { if (t > tCrowd + 1.5 && m.k % 3 === 0) { st.eyes = 'happy'; st.mouth = 'grin'; } return st; } });
    // crowd[k] = {peg, base, tPop, k, u, v, row, col}: hang more on it, e.g. a sparkle when the last one lands
    const last = crowd[crowd.length - 1];
    W.burst({ t: last.tPop + 0.1, at: [last.base[0], last.base[1] + 1.6, last.base[2]], kind: 'sparkle', n: 8, isl: w.isl });
    S.sfx('sparkle', last.tPop + 0.1, { gain: 0.5 });
*/
