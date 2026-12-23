// s7.js — line 7 of vox-split-bill (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
// Role of line 7 in the 8-line arc: Answer: つまり答えは… in silence, then THE big drop on the answer word. Biggest visual of the film.
// Music: stop at L7 start, drop on the answer word.
// Rules (API.md §Scene rules): times only from S.L / S.kw / W.kwOr, snapped with S.q (S.B = 0.5 s); camera keys only inside [A, Z];
// every visual hit has an S.sfx on the same frame; no Math.random (S.rng); drawables may live from A - 0.1 to Z + 0.6;
// own text stays inside x 60-1000, y 500-1490; kanji you draw on the canvas must be preloaded (FILM.glyphs or window.GLYPHS below).
// Recipes for this line are at the bottom (all recipes: s1-s8; index in DESIGN.md). Copy one into build(), change the keyword and positions.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's7', lines: [7],
  build(S, W) {
    const N = 7;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;   // A/Z: this line's window; i: 0-based line index
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const isl = W.ISL[w.isl];                          // this line's island (FILM.lineIslands)
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);   // island-local point: u right, v toward its front camera, h up
    W.beats.arrive(7);                      // DEFAULT: whip to this line's island at A (+ whoosh) and orbit until Z. Delete when you key your own camera.

    // ---- your beats here (copy recipes from below) ----
  },
});

/* =====================================================================  RECIPES (copy into build above; each works on its own)
// ---- R11. Camera language: orbit, punch, shake, push-in
//      seen in: vox-obey DESIGN.md 'Camera language'; vox-loss s678.js ~263 (big drop: shake 18 + punch 0.06), s345.js ~197 (shake 9 + punch 0.025)
    W.cam.orbit(A + 0.6, Z - 0.05, 6, 0.3);                     // always moving: 5-9 deg/s while a beat plays (whisper: 3-4)
    const tAns = q(W.kwOr(i, '大きい', w.t0 + 0.9), 4);
    W.cam.key(tAns - 0.1, { d: W.cam.frame(isl).d * 0.78, pitch: 22 }, 0.3, 'outExpo');   // push-in on the slam (partial keys are fine)
    W.beats.hit(tAns, 3);                                        // punch + shake + flash (k: 1 small, 2 medium, 3 huge)
    // by hand: W.cam.punch(t, 0.03, 0.12); W.cam.shake(t, 12, 0.1, 0.012); W.flash(t, 0.3, 0.07); every hit needs its S.sfx on the same t

// ---- R14. The answer moment (big drop): word + letters + confetti on one hit
//      seen in: vox-loss s678.js ~241-290 (大きい: blocks + scale slam + stamps + drop), vox-obey s5678.js L7 (ずっと先まで: text3d + road lighting)
    const tDrop = q(W.kwOr(i, '大きい', w.t0 + 0.9), 4);       // the 'drop' cue of FILM.music must sit on the same word
    W.beats.word3d({ text: '大きい', at: at(0, -0.6, 3.6), h: 1.6, a: tDrop, b: Z + 0.4, isl: w.isl, k: 3 });
    W.burst({ t: tDrop + B, at: at(0, 0, 1.5), kind: 'stars', n: 14, r: 3, isl: w.isl }); S.sfx('glow', tDrop + B, { gain: 0.6 });
*/
