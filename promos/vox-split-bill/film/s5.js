// s5.js — line 5 of vox-split-bill (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
// Role of line 5 in the 8-line arc: Twist / weighing: ところが / でも / それでも. Stop the world (freeze), weigh two things (scale).
// Music: stop -> break (FILM.music or W.beats.freeze).
// Rules (API.md §Scene rules): times only from S.L / S.kw / W.kwOr, snapped with S.q (S.B = 0.5 s); camera keys only inside [A, Z];
// every visual hit has an S.sfx on the same frame; no Math.random (S.rng); drawables may live from A - 0.1 to Z + 0.6;
// own text stays inside x 60-1000, y 500-1490; kanji you draw on the canvas must be preloaded (FILM.glyphs or window.GLYPHS below).
// Recipes for this line are at the bottom (all recipes: s1-s8; index in DESIGN.md). Copy one into build(), change the keyword and positions.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's5', lines: [5],
  build(S, W) {
    const N = 5;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;   // A/Z: this line's window; i: 0-based line index
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const isl = W.ISL[w.isl];                          // this line's island (FILM.lineIslands)
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);   // island-local point: u right, v toward its front camera, h up
    W.beats.arrive(5);                      // DEFAULT: whip to this line's island at A (+ whoosh) and orbit until Z. Delete when you key your own camera.

    // ---- your beats here (copy recipes from below) ----
  },
});

/* =====================================================================  RECIPES (copy into build above; each works on its own)
// ---- R7. Freeze / desaturate moment (the twist)
//      seen in: vox-obey s5678.js L5 (全員: everything halts, all_stop, music 'stop'); lab-iso (freeze_hit + grey). End your orbit at tF.
    const tF = q(W.kwOr(i, 'ところが', w.t0), 4), tGo = q(tF + 3 * B, 4);
    W.beats.freeze(tF, tGo, { sat: 0.12, resume: 'break' });   // grey + flash + freeze_hit + snap zoom + music 'stop' at tF, 'break' at tGo
    W.beats.bubble({ a: tF + B / 2, b: tGo, at: at(0, 0, 3.4), kind: '！', r: 0.42 });
    // per object instead of the whole picture: most W.draw.* take sat: 0..1, a peg state takes st.sat (vox-obey s1234.js ~310)

// ---- R8. Balance scale tilt
//      seen in: vox-loss s345.js ~490-570 (the scale slams to 2倍 and wobbles; scale_slam + punch/shake), s678.js ~119-140
    const t1 = q(W.kwOr(i, '失う', A + 0.8), 4), t2 = q(W.kwOr(i, '得る', t1 + 1), 4), t3 = q(W.kwOr(i, '二倍', t2 + 1), 4);
    const sc = W.beats.scale({ at: at(0, 0.2, 0), s: 1.2, a: A + 0.2, b: Z + 0.6, isl: w.isl,
      keys: [[t1, 0.12], [t2, -0.1], [t3, 0.45]],              // [time, tilt rad]: + = the left pan (0) goes down; 0.45 = a full slam
      pans: (g, k, pc, t) => W.draw.coin(g, [pc[0], pc[1] + 0.3, pc[2]], { r: 0.3 + 0.15 * k, n: [0, 0.3, 1] }) });
    // sc.geom(t).pans[0] = world point of the left pan (hang tags / pegs on it); sc.tilt(t)
*/
