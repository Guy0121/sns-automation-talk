// s4.js — line 4 of vox-split-bill (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
// Role of line 4 in the 8-line arc: Meaning / escalation: what it means, a second study, a bigger version. Letters, tags, stamps.
// Music: build (bright: from L4) -> full.
// Rules (API.md §Scene rules): times only from S.L / S.kw / W.kwOr, snapped with S.q (S.B = 0.5 s); camera keys only inside [A, Z];
// every visual hit has an S.sfx on the same frame; no Math.random (S.rng); drawables may live from A - 0.1 to Z + 0.6;
// own text stays inside x 60-1000, y 500-1490; kanji you draw on the canvas must be preloaded (FILM.glyphs or window.GLYPHS below).
// Recipes for this line are at the bottom (all recipes: s1-s8; index in DESIGN.md). Copy one into build(), change the keyword and positions.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's4', lines: [4],
  build(S, W) {
    const N = 4;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;   // A/Z: this line's window; i: 0-based line index
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const isl = W.ISL[w.isl];                          // this line's island (FILM.lineIslands)
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);   // island-local point: u right, v toward its front camera, h up
    W.beats.arrive(4);                      // DEFAULT: whip to this line's island at A (+ whoosh) and orbit until Z. Delete when you key your own camera.

    // ---- your beats here (copy recipes from below) ----
  },
});

/* =====================================================================  RECIPES (copy into build above; each works on its own)
// ---- R5. Big 3D letters rising one per 1/8 beat
//      seen in: vox-obey s5678.js ~48 + ~303 (「全員ストップ」 W.blocks, one per B/8, 'block' per letter); vox-loss s678.js ~42 + ~241 (「大きい」 one per B/4) + ~264 (punch per letter)
    const tLet = q(W.kwOr(i, 'やめ', A + 0.8), 4);
    const tL = W.beats.letters({ text: 'ストップ', at: at(0, -0.8, 0), t0: tLet, step: B / 8, size: 1.25, isl: w.isl,
      cols: ['#FF5A5F', '#FFC23D', '#5CC8FF', '#2FC79B'], out: Z - 0.05 });
    // step: B / 8 = one per 1/8 beat (the films' ripple), B / 4 = 16ths, B / 2 = 8th notes (heavy). tL = landing times (hang punches/bursts on them)

// ---- R6. Speech bubble / tag / stamp anchored in 3D
//      seen in: vox-loss s345.js ~161 (stamps 売らない / 払わない), s678.js ~379 (question bubble); vox-obey s1234.js ~250 (「役者」 stamp)
    const tTag = q(W.kwOr(i, '自分', A + 1.2), 4);
    W.beats.say('自分の物', { a: tTag, b: Z - 0.05, at: at(1.8, 0.5, 2.6), style: 'stamp', size: 64, col: '#FF4F5E', rot: -8 });
    W.beats.say('ほんと？', { a: tTag + B, b: Z - 0.05, at: at(-1.6, 0.2, 3.0), style: 'bubble', size: 52 });
    // styles: pill (yellow, tail) | stamp (slams in, rotated) | bubble (white, tail) | plain (white text, navy outline). Stay inside x 60-1000,
    // y 500-1490 (W.tag clamps to y >= 220; the caption card covers 232-~480). The sound comes with the style (stamp: 'stamp' + hit).
*/
