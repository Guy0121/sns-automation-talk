// s1.js — line 1 of vox-sunk (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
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
    // ---------------------------------------------------------------- camera: whisper orbit on CAM0 with a slow push-in on 元を取ろう
    const tTake = q(W.kwOr(i, '元を取', 1.34), 4), tPlate = q(W.kwOr(i, '皿を取', 3.0), 4), tBuf = q(W.kwOr(i, '食べ放題', 2.45), 4);
    const tFull = q(0.35, 4), tHard = q(W.kwOr(i, '苦しい', 0.6), 4);
    W.cam.orbit(0.2, Z - 0.05, 3.5, 0.4);
    W.cam.key(tTake - 0.1, Object.assign({}, W.cam.CAM0, { d: 7.1, ty: 1.55 }), 0.9, 'inOutSine');
    W.beats.accents(1, { gain: 0.2, punch: false });

    // ---------------------------------------------------------------- the price sign 「元を取る」 on a gantry, swinging (loop-safe), kicked on 元を取ろう
    const GP = W.loc('plaza', 2.75, -1.6, 0), HANG = [GP[0] - 1.0, GP[1] + 4.4, GP[2] + 0.1];
    W.add({ a: -1, b: D + 1, isl: 'plaza', at: [GP[0] - 0.5, GP[1] + 3.2, GP[2]],
      ground: g => W.shadow(g, GP[0], GP[1], GP[2], 0.5, 0.2),
      draw: (g, t) => {
        W.draw.cyl(g, GP, { r: 0.3, h: 0.18, n: 12, col: W.hex('#C9D3E6') });
        const a0 = P(GP[0], GP[1] + 0.15, GP[2]), a1 = P(GP[0], GP[1] + 4.45, GP[2]);
        W.ISO.toonCapsule(g, a0, a1, 0.09 * a0[3], W.PAL.navy, 1);
        const b0 = P(GP[0], GP[1] + 4.4, GP[2] + 0.1), b1 = P(HANG[0] - 0.9, HANG[1], HANG[2]);
        W.ISO.toonCapsule(g, b0, b1, 0.07 * b0[3], W.PAL.navy, 1);
        const kick = 0.4 * W.pulse(t, tTake, 0.9) * Math.sin((t - tTake) * 5.5) + 0.12 * W.pulse(t, tPlate, 0.9) * Math.sin((t - tPlate) * 6);
        const swing = 0.16 * Math.sin(W.lp(t, 0.77)) + kick;
        W.draw.signBoard(g, HANG, { text: '元を取る', w: 2.3, h: 1.0, drop: 0.55, swing, yaw: 0, col: W.hex('#FFD23F'), size: 150 });
      } });
    S.sfx('tuned_pop', tTake, { gain: 0.5 });
    S.sfx('swish', tTake + 0.05, { gain: 0.4, pitch: 1 });

    // ---------------------------------------------------------------- the stack: one plate leaves at 皿を取って and the rest wobble
    W.buffet.mod((t, st) => { if (t >= tPlate && t < Z + 0.7) { st.n = 9; const u = t - tPlate; st.wob = Math.exp(-u / 0.55) * 1.4; st.phase = u * 21; } });
    // plates with food pop up along the counter on 食べ放題 (one per 16th)
    const FOODS = [['#FF9F45', -2.1], ['#7EE08A', -0.75], ['#FF5A5F', 1.15], ['#FFD23F', 2.0]];
    FOODS.forEach(([c, dz], k) => { const tp = tBuf + k * B / 4, p0 = W.loc('plaza', 1.45, -0.45 + dz, 1.1);
      W.add({ a: tp, b: Z + 0.6, isl: 'plaza', at: [p0[0], p0[1] + 0.2, p0[2]], draw: (g, t) => { const e = E.outElastic(seg(t, tp, tp + 0.4), 0.45); if (e < 0.02) return;
        const y = p0[1] + 0.4 * (1 - e) * (1 - e) * Math.sign(1 - e) + 0.02 ; W.draw.plate(g, [p0[0], y, p0[2]], { r: 0.34 * Math.max(0.05, e), th: 0.05, food: W.hex(c) }); } });
      S.sfx('bub', tp, { note: ['G5', 'B5', 'D6', 'E6'][k], gain: 0.4, pan: -0.2 + 0.2 * k }); });

    // ---------------------------------------------------------------- the hero: stuffed (belly, sweat, green) yet his hand keeps reaching
    const HERO = W.hero.peg, TOP = t => W.buffet.top(t);
    const bump = (t, a, b) => { const u = seg(t, a, b); return Math.sin(u * Math.PI); };
    W.hero.override(0, Z + 0.7, (t, base) => {
      const st = Object.assign({}, base), kf = E.outBack(seg(t, tFull, tFull + 0.35), 2.2);
      const turn = E.inOutCubic(seg(t, tTake - 0.25, tTake + 0.25)), yaw1 = 0.95;
      st.yaw = base.yaw + yaw1 * turn; st.x = base.x + 0.5 * turn;
      st.lean = [0.12 * turn, 0];
      // phase 1: 元を取ろう = two reaches that fall short; phase 2 (皿を取って) = grab, lift, hold
      const top = TOP(t), rest = W.restHand(st, HERO, 1), hov = [top[0] - 0.1, top[1] + 0.35, top[2]];
      let hp, plate = false;
      const hold = W.local(st, 0.32, 1.35, 0.55);
      if (t < tPlate - 0.35) { const k = Math.max(0.75 * bump(t, tTake, tTake + 0.4), 0.85 * bump(t, tTake + 0.45, tTake + 0.9), 0.9 * bump(t, tPlate - 0.9, tPlate - 0.35));
        hp = [lerp(rest[0], hov[0], k), lerp(rest[1], hov[1], k), lerp(rest[2], hov[2], k)]; }
      else if (t < tPlate) { const k = E.inOutCubic(seg(t, tPlate - 0.35, tPlate)); hp = [lerp(hov[0], top[0], k), lerp(hov[1], top[1] + 0.12, k), lerp(hov[2], top[2], k)]; }
      else { const k = E.outCubic(seg(t, tPlate + 0.12, tPlate + 0.7)); plate = true;
        const from = [top[0], top[1] + 0.12, top[2]]; hp = [lerp(from[0], hold[0], k), lerp(from[1], hold[1], k), lerp(from[2], hold[2], k)]; }
      st.hands = [kf > 0.5 ? W.local(st, -0.42, 1.0, 0.45) : null, hp];
      st.look = 0.05;
      const sh = Math.sin(t * 40) * 0.0;
      W.fullHero(st, t, kf);
      st.eyes = t >= tPlate ? 'wide' : 'sad';
      const prev = st.over;
      if (plate) st.over = g => { prev && prev(g); W.draw.plate(g, [hp[0], hp[1] - 0.03, hp[2]], { r: W.buffet.r, th: W.buffet.th, food: W.hex('#FF9F45') }); };
      return st;
    });
    S.sfx('inflate', tFull - 0.05, { dur: 0.35, gain: 0.35 });
    S.sfx('boing', tFull + 0.1, { gain: 0.5 });
    W.beats.bubble({ a: tFull + 0.25, b: tTake - 0.1, kind: '…', r: 0.3, at: t => { const h = W.hero.state(t); return [h.x + 0.7, h.y + 3.1, h.z]; } });
    W.beats.bubble({ a: tPlate + 0.15, b: Z - 0.05, kind: '！', r: 0.32, at: t => { const h = W.hero.state(t); return [h.x - 0.7, h.y + 3.1, h.z]; } });
    S.sfx('lift', tPlate, { gain: 0.8 });
    S.sfx('mug_place', tPlate + 0.05, { note: 'A5', gain: 0.4 });
    W.burst({ t: tPlate + 0.05, at: [W.buffet.top(tPlate)[0], W.buffet.top(tPlate)[1] + 0.2, W.buffet.top(tPlate)[2]], kind: 'dust', n: 3, r: 0.4, isl: 'plaza' });
    [0.04, 0.32, 0.6].forEach((dt, k) => S.sfx('plate_clink', q(tPlate + dt, 8), { pitch: -2 + 2 * k, gain: 0.5 - 0.12 * k }));   // the stack's plates clink and settle
    S.sfx('gulp', tHard + 0.05, { gain: 0.6 });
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
