// s2.js — line 2 of vox-split-bill (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
// Role of line 2 in the 8-line arc: Setup: the study / the situation. Whip to a new island; people pop in; a clear picture of who did what.
// Music: groove starts on L2.
// Rules (API.md §Scene rules): times only from S.L / S.kw / W.kwOr, snapped with S.q (S.B = 0.5 s); camera keys only inside [A, Z];
// every visual hit has an S.sfx on the same frame; no Math.random (S.rng); drawables may live from A - 0.1 to Z + 0.6;
// own text stays inside x 60-1000, y 500-1490; kanji you draw on the canvas must be preloaded (FILM.glyphs or window.GLYPHS below).
// Recipes for this line are at the bottom (all recipes: s1-s8; index in DESIGN.md). Copy one into build(), change the keyword and positions.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's2', lines: [2],
  build(S, W) {
    const N = 2;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;   // A/Z: this line's window; i: 0-based line index
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const isl = W.ISL[w.isl];                          // this line's island (FILM.lineIslands)
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);   // island-local point: u right, v toward its front camera, h up
    W.beats.arrive(2);                      // DEFAULT: whip to this line's island at A (+ whoosh) and orbit until Z. Delete when you key your own camera.

    // ---- your beats here (copy recipes from below) ----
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
