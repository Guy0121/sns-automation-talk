// s3.js — line 3 of vox-split-bill (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
// Role of line 3 in the 8-line arc: Result: the first number. Make the number physical (a tower, a crowd split, a chunky 3D number) and land it on the word.
// Music: groove2 (+16th hats).
// Rules (API.md §Scene rules): times only from S.L / S.kw / W.kwOr, snapped with S.q (S.B = 0.5 s); camera keys only inside [A, Z];
// every visual hit has an S.sfx on the same frame; no Math.random (S.rng); drawables may live from A - 0.1 to Z + 0.6;
// own text stays inside x 60-1000, y 500-1490; kanji you draw on the canvas must be preloaded (FILM.glyphs or window.GLYPHS below).
// Recipes for this line are at the bottom (all recipes: s1-s8; index in DESIGN.md). Copy one into build(), change the keyword and positions.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's3', lines: [3],
  build(S, W) {
    const N = 3;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;   // A/Z: this line's window; i: 0-based line index
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const isl = W.ISL[w.isl];                          // this line's island (FILM.lineIslands)
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);   // island-local point: u right, v toward its front camera, h up
    W.beats.arrive(3);                      // DEFAULT: whip to this line's island at A (+ whoosh) and orbit until Z. Delete when you key your own camera.

    // ---- your beats here (copy recipes from below) ----
  },
});

/* =====================================================================  RECIPES (copy into build above; each works on its own)
// ---- R3. Number tower / coin stack counting up
//      seen in: vox-loss s345.js ~195-212 (約7ドル / 約3ドル counted up: price_tick per step with rising pitch, coin_catch + sparkle on the total, punch per tick); W.draw.coinStack (world.js) gives the stack
    const tCount = q(W.kwOr(i, '倍', A + 1.0), 4);
    const tower = W.beats.tower({ isl: w.isl, u: -1.8, v: 0.6, t0: tCount, n: 10, step: B / 4, label: c => c * 10 + '%', out: Z + 0.05 });
    // tower.top(t) = world point on top of the stack (hang a tag or a peg on it); tower.times = landing times; tower.count(t) = coins so far

// ---- R4. One chunky 3D word / number on the hit word
//      seen in: vox-obey s1234.js ~324 (「3人に2人」 W.text3d rise 'up' + confetti); vox-loss s345.js ~546 (「×2」 + shake 22 + flash)
    const tBig = q(W.kwOr(i, '二倍', A + 1.6), 4);
    W.beats.word3d({ text: '2倍', at: at(1.4, -1.2, 3.4), h: 1.4, a: tBig, b: Z + 0.4, isl: w.isl, side: W.hex('#FF5A5F'), side2: W.hex('#FFB4A8') });
    // kanji-heavy words read better with lw: 7, depth: 0.14, layers: 8, face: W.hex('#FFF8EA') (vox-obey L7 良いことのため).
    // preload every kanji you draw: window.GLYPHS = (window.GLYPHS || []).concat(['倍']) at the top of this file (or FILM.glyphs)
*/
