// s6.js — line 6 of vox-split-bill (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
// Role of line 6 in the 8-line arc: Explanation / counter-evidence: why it happens, the honest caveat. Calmer staging: ghosts, time passing.
// Music: break / warm, riser at the end into L7.
// Rules (API.md §Scene rules): times only from S.L / S.kw / W.kwOr, snapped with S.q (S.B = 0.5 s); camera keys only inside [A, Z];
// every visual hit has an S.sfx on the same frame; no Math.random (S.rng); drawables may live from A - 0.1 to Z + 0.6;
// own text stays inside x 60-1000, y 500-1490; kanji you draw on the canvas must be preloaded (FILM.glyphs or window.GLYPHS below).
// Recipes for this line are at the bottom (all recipes: s1-s8; index in DESIGN.md). Copy one into build(), change the keyword and positions.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's6', lines: [6],
  build(S, W) {
    const N = 6;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;   // A/Z: this line's window; i: 0-based line index
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const isl = W.ISL[w.isl];                          // this line's island (FILM.lineIslands)
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);   // island-local point: u right, v toward its front camera, h up
    W.beats.arrive(6);                      // DEFAULT: whip to this line's island at A (+ whoosh) and orbit until Z. Delete when you key your own camera.

    // ---- your beats here (copy recipes from below) ----
  },
});

/* =====================================================================  RECIPES (copy into build above; each works on its own)
// ---- R9. Ghost / alpha copy
//      seen in: vox-loss s678.js ~374 (the hero's see-through double, tinted lilac with W.withAlpha); s12.js ~146 (ghost coins)
    const tG = q(W.kwOr(i, 'もし', A + 0.6), 4);
    const gp = W.peg({ s: 1.2 }), gpos = at(1.8, 0.4);
    W.beats.ghost(gp, t => ({ x: gpos[0], y: isl.y + 0.25 + 0.12 * Math.sin(W.lp(t, 0.8)), z: gpos[2], yaw: isl.yaw * Math.PI / 180, s: 1.2,
      eyes: 'closed', mouth: 'smile' }), { a: tG, b: Z + 0.3, isl: w.isl, alpha: 0.55 });
    // any drawable can be see-through: draw(g, t) { W.withAlpha(g, 0.5, gg => W.draw.coin(gg, c, {...})); }   a peg state takes alpha too

// ---- R13. Time passes: day/night cycles
//      seen in: vox-loss s12.js ~159 (W.sky.cycle(tGhost, tCycEnd, 3) on 何日も); vox-obey s1234.js ~382 (time-lapse, 'daynight' per half cycle)
    const tD0 = q(W.kwOr(i, '何日', A + 0.5), 4), tD1 = tD0 + 4 * B, nCyc = 2;
    W.sky.cycle(tD0, tD1, nCyc);                                // n full day -> night -> day cycles in [tD0, tD1] (stars, moon, lamps glow)
    for (let k = 0; k < nCyc * 2; k++) S.sfx('daynight', tD0 + (k + 0.5) * (tD1 - tD0) / (nCyc * 2), { night: k % 2 ? 0 : 1, pitch: k, gain: 0.7 });
*/
