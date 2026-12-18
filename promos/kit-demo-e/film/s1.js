// s1.js — line 1 of kit-demo-e (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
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
    // ===== kit-demo-e line 1 (whisper hook, plaza, CAM0): the coin he picks up is forgotten at once; the coin he lost circles his head
    // for days. Recipes used: R10 hero (hold / shrug / think), R6b bubble, R13 sky cycle, R9-style ghost (W.withAlpha), R11 camera.
    const HERO = W.hero.peg, home = W.hero.home, HEAD = W.pegDims({ y: 0, s: HERO.s }, HERO).head;
    const tPick = q(W.kwOr(i, '拾った', w.t0), 4), tForget = q(W.kwOr(i, '忘れる', tPick + 0.9), 4);
    const tDrop = q(W.kwOr(i, '落とした', tForget + 1.2), 4), tDays = q(W.kwOr(i, '何日も', tDrop + 1.1), 4), tHead = q(W.kwOr(i, '離れない', tDays + 0.6), 4);

    // camera: the whisper close-up (CAM0) with a slow orbit, a gentle push-in toward his head when the lost coin appears
    W.cam.orbit(0.2, Z - 0.05, 4, 0.4);
    W.cam.key(tDrop - 0.1, { d: W.cam.CAM0.d * 0.86, ty: 1.75, pitch: 15 }, 1.4, 'inOutSine');

    // R10: the found coin pops into his hand (hold), he forgets it at once (shrug), then thinks about the lost one for days
    const coinIn = t => E.outBack(seg(t, tPick, tPick + 0.2), 2.4) * (1 - E.inBack(seg(t, tForget, tForget + 0.18), 1.6));
    W.beats.hero(tPick - 0.1, tForget + 0.25, { pose: 'hold', eyes: 'happy', mouth: 'grin', hops: [tPick],
      hold: (g, hp, t) => { const k = coinIn(t); if (k > 0.02) W.draw.coin(g, [hp[0], hp[1] + 0.2 * k, hp[2] + 0.1], { r: 0.27 * k, n: [0.25, 0.15, 1], glint: pulse(t, tPick + 0.1, 0.25) }); } });
    W.beats.hero(tForget + 0.25, tDrop, { pose: 'shrug', eyes: 'closed', mouth: 'smile' });
    W.beats.hero(tDrop, Z - 0.35, { pose: 'think', eyes: 'sad', mouth: 'wavy', look: 0.25 });
    S.sfx('coin_catch', tPick, { gain: 0.7 }); S.sfx('sparkle', tPick + 0.05, { gain: 0.4 });
    W.burst({ t: tPick, at: W.loc('plaza', 0.6, 0.6, 1.6), kind: 'sparkle', n: 9, r: 0.8, isl: 'plaza' });
    S.sfx('coin_poof', tForget, { gain: 0.6 }); W.burst({ t: tForget + 0.05, at: W.loc('plaza', 0.5, 0.6, 1.7), kind: 'poof', n: 7, r: 0.5, isl: 'plaza' });
    S.sfx('swish', tForget + 0.25, { gain: 0.4, pitch: 3 });                          // the shrug
    S.sfx('heartbeat', tDrop, { gain: 0.8 }); S.sfx('glance', tDrop + B, { pitch: -2, gain: 0.4, pan: 0.2 });   // he remembers, looks up

    // R6b: '！' when he remembers the coin he dropped, '？' at the end (it will not leave his head)
    const overHead = dx => t => { const h = W.hero.state(t); return [h.x + dx, h.y + HEAD + 0.55, h.z]; };
    W.beats.bubble({ a: tDrop, b: tDays - 0.05, kind: '！', r: 0.36, at: overHead(0.75) });
    W.beats.bubble({ a: tHead + 2 * B, b: Z, kind: '？', r: 0.3, at: overHead(-0.7), sound: 'question_ping' });

    // ghost coins circling his head (R9-style alpha: W.withAlpha on any drawable); one on 落とした, three on 離れない
    const ORB = [tDrop, tHead, tHead + B / 2];
    ORB.forEach((t0, k) => {
      const pos = t => { const h = W.hero.state(t), a = (t - t0) * 2.4 + k * 2.1, r = 0.95 + 0.1 * k; return [h.x + Math.cos(a) * r, h.y + HEAD + 0.25 + 0.12 * Math.sin(a * 2), h.z + Math.sin(a) * r]; };
      W.add({ a: t0, b: Z + 0.6, isl: 'plaza', at: pos, draw: (g, t) => {
        const al = 0.75 * E.outCubic(seg(t, t0, t0 + 0.3)) * (1 - seg(t, Z - 0.1, Z + 0.4)), a = (t - t0) * 2.4 + k * 2.1;
        W.withAlpha(g, al, gg => W.draw.coin(gg, pos(t), { r: 0.24, n: [Math.cos(a), 0.2, Math.sin(a)] }), 'rgba(206,194,255,0.5)'); } });
      S.sfx(k ? 'bub' : 'ghost', t0, k ? { note: k === 1 ? 'B5' : 'D6', gain: 0.45 } : { gain: 0.6 });
    });
    W.cam.punch(tHead, 0.015, 0.1);

    // R13: 何日も — days and nights race by while the coin keeps circling
    W.sky.cycle(tDays, Math.min(Z - 0.1, tDays + 3 * B), 1);
    S.sfx('daynight', tDays + 0.35, { night: 1, gain: 0.6 }); S.sfx('daynight', tDays + 1.05, { night: 0, pitch: 1, gain: 0.6 });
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
