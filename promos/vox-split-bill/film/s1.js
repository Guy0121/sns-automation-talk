// s1.js — line 1 of vox-split-bill (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
// Role of line 1 in the 8-line arc: Hook (whisper). A bold claim or question about the viewer in 3-5 s; close and low on the hero (CAM0); one slow orbit, no cuts;
// small personal gestures (hold, look, a '？'). Music: intro (soft pad + music box).
// Rules (API.md §Scene rules): times only from S.L / S.kw / W.kwOr, snapped with S.q (S.B = 0.5 s); camera keys only inside [A, Z];
// every visual hit has an S.sfx on the same frame; no Math.random (S.rng); drawables may live from A - 0.1 to Z + 0.6;
// own text stays inside x 60-1000, y 500-1490; kanji you draw on the canvas must be preloaded (FILM.glyphs or window.GLYPHS below).
// Recipes for this line are at the bottom (all recipes: s1-s8; index in DESIGN.md). Copy one into build(), change the keyword and positions.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's1', lines: [1],
  build(S, W) {
    const N = 1;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;   // A/Z: this line's window; i: 0-based line index
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const isl = W.ISL[w.isl];                          // this line's island (FILM.lineIslands)
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);   // island-local point: u right, v toward its front camera, h up
    W.beats.arrive(1);                      // DEFAULT: slow orbit (4 deg/s) on CAM0. Replace with your own camera when you write the scene.

    // ---- your beats here (copy recipes from below) ----
  },
});

/* =====================================================================  RECIPES (copy into build above; each works on its own)
// ---- R10. Hero override: pose, hold an item, hop
//      seen in: vox-loss s12.js ~52-100 (catch / hold / reach: hands lerped from W.restHand, hop, eyes + mouth per beat); vox-obey s5678.js ~390 (blend back into idle)
    const tHold = q(W.kwOr(i, 'お金', w.t0 + 0.8), 4), tHop = q(W.kwOr(i, '忘れ', tHold + 1), 4);
    W.beats.hero(tHold - 0.15, tHop + 0.9, { pose: 'hold', hops: [tHop], eyes: 'happy', mouth: 'grin',
      hold: (g, hp, t) => W.draw.coin(g, [hp[0], hp[1] + 0.18, hp[2] + 0.1], { r: 0.26, n: [0.2, 0.2, 1] }) });
    S.sfx('coin_catch', tHold, { gain: 0.8 });
    // poses: cheer shrug point (with target: [x,y,z]) think hold wave; face: 'camera' | 'target' | radians; spin: [t, turns]; glow: 0..1
    // the override blends in/out over 0.18 s by itself. By hand: W.hero.override(a, b, (t, base) => { const st = Object.assign({}, base);
    //   st.hands = [null, W.local(st, 0.4, 1.6, 0.5)]; st.y += hop(t - tHop, 0.3, 0.3); st.eyes = 'happy'; return st; });

// ---- R6b. Reaction bubble over the hero ('!', '？', '…', 'x' or a short word)
//      seen in: vox-obey s1234.js ~197 ('…' at the hero's ear), ~241 ('x' on a wrong answer), ~255 ('？' over the hero)
    const tQ = q(W.kwOr(i, '離れない', w.t1 - 0.8), 4);
    W.beats.bubble({ a: tQ, b: Z - 0.05, kind: '？', r: 0.34, at: t => { const h = W.hero.state(t); return [h.x + 0.55, h.y + 3.1, h.z]; } });
*/
