// s8.js — line 8 of vox-split-bill (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
// Role of line 8 in the 8-line arc: Takeaway + loop: what the viewer can do (a question to ask themselves); fly home to the hero; settle on CAM0 at D.
// Music: outro that loops into the whisper intro.
// Rules (API.md §Scene rules): times only from S.L / S.kw / W.kwOr, snapped with S.q (S.B = 0.5 s); camera keys only inside [A, Z];
// every visual hit has an S.sfx on the same frame; no Math.random (S.rng); drawables may live from A - 0.1 to Z + 0.6;
// own text stays inside x 60-1000, y 500-1490; kanji you draw on the canvas must be preloaded (FILM.glyphs or window.GLYPHS below).
// Recipes for this line are at the bottom (all recipes: s1-s8; index in DESIGN.md). Copy one into build(), change the keyword and positions.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's8', lines: [8],
  build(S, W) {
    const N = 8;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;   // A/Z: this line's window; i: 0-based line index
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const isl = W.ISL[w.isl];                          // this line's island (FILM.lineIslands)
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);   // island-local point: u right, v toward its front camera, h up
    W.beats.arrive(8);                      // DEFAULT: whip home + orbit; replace with your own camera
    W.beats.home();                         // KEEP (or key W.cam.CAM0 yourself): the last frame must equal frame 0 (the loop)

    // ---- your beats here (copy recipes from below) ----
  },
});

/* =====================================================================  RECIPES (copy into build above; each works on its own)
// ---- R12. Loop ending to the opening shot
//      seen in: vox-loss s678.js ~391 (W.cam.key(tCam, W.cam.CAM0, D - tCam, 'inOutSine')); vox-obey s5678.js L8 (hero blends back into idle before D)
    W.beats.home({ dur: 1.25 });       // = W.cam.key(D - 1.25, W.cam.CAM0, 1.25, 'inOutSine'): no orbit / add / shake after D - 1.25
    // the hero must be back in W.hero.idle(t) at D: end every W.hero.override before D - 0.3 (W.beats.hero blends out by itself);
    // nothing new may appear in the last ~0.5 s; the 'outro' cue (FILM.music) ends on the chord that starts the intro.
    // Check: python3 promos/studio/make.py sheet <slug> 0,<D - 0.02>: the two frames must look the same (vox-obey: mean diff 1.8/255).
*/
