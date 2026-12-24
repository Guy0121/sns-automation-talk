// s2.js — line 2 of vox-sunk (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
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
    const R = S.rng(21), H = W.hex, YAW = isl.yaw;
    const tTheatre = q(W.kwOr(i, '劇場', L[i].t0), 4), tTicket = q(W.kwOr(i, 'チケット', L[i].t0 + 0.6), 4);
    const t3 = q(W.kwOr(i, '三つ', 5.44), 4), tVal = q(W.kwOr(i, '値段', t3 + 0.5), 4), tWhich = q(W.kwOr(i, 'どれか', tVal + 0.5), 4);
    const tRand = q(W.kwOr(i, 'ランダム', 7.19), 4), tSold = q(W.kwOr(i, '売った', tRand + 0.7), 4), tExp = q(W.kwOr(i, '実験', tSold + 0.4), 4);

    // ---- camera: whip to the theatre island, gentle push toward the booths, orbit
    const frm = (o) => Object.assign({ dyaw: 14, pitch: 24, d: 12.5, h: 2.7, v: -1.0, u: -0.9 }, o);
    W.beats.whip(A, w.isl, frm({ dur: 0.6 }));
    W.cam.orbit(A + 0.6, t3 - 0.4, 4, 0.3);
    W.cam.key(t3 - 0.35, W.cam.frame(isl, frm({ dyaw: 10, d: 11.8, pitch: 25, v: -0.2, u: 0.5, h: 2.5 })), 0.7, 'inOutSine');
    W.cam.key(tWhich - 0.3, W.cam.frame(isl, frm({ dyaw: 6, d: 11.0, pitch: 28, v: 2.4, u: 0.9, h: 1.7 })), 0.7, 'inOutSine');
    W.cam.orbit(tWhich + 0.5, Z - 0.05, 5, 0.3);
    W.beats.accents(2, { gain: 0.2, punch: false });

    // ---- the small theatre: the stage rises on 劇場, the curtains open; the ticket booth stands left
    const stageB = at(1.9, -4.2, 0), boothB = at(-3.5, -1.6, 0);
    W.add({ a: -1, b: D + 1, isl: w.isl, at: [stageB[0], stageB[1] + 1.5, stageB[2]], ground: g => W.shadow(g, stageB[0], stageB[1], stageB[2], 3.3, 0.2),
      draw: (g, t) => { const e = E.outBack(seg(t, tTheatre, tTheatre + 0.45), 1.8); if (t < tTheatre - 0.2 && t > A - 0.3 || e < 0.01) return;
        W.draw.stageSet(g, stageB, { yaw: YAW, s: Math.max(0.01, e), w: 5.2, open: E.inOutCubic(seg(t, tTicket - 0.3, tTicket + 0.6)) * 0.85 }); } });
    S.sfx('trapdoor', tTheatre, { gain: 0.5 }); S.sfx('wall_rise', tTheatre + 0.05, { gain: 0.55 }); W.beats.hit(tTheatre + 0.2, 1.2);
    S.sfx('flag_rise', tTicket - 0.3, { gain: 0.3 });
    W.burst({ t: tTheatre + 0.3, at: at(0.8, -2.2, 0.3), kind: 'dust', n: 6, r: 2.4, isl: w.isl });
    // ticket booth: box + striped awning + a sign 「チケット」
    W.add({ a: -1, b: D + 1, isl: w.isl, at: [boothB[0], boothB[1] + 1, boothB[2]], ground: g => W.shadow(g, boothB[0], boothB[1], boothB[2], 1.3, 0.2),
      draw: (g, t) => { const e = E.outBack(seg(t, tTheatre + 0.12, tTheatre + 0.5), 1.8); if (e < 0.01) return;
        const fr = W.frameOf(boothB, YAW);
        W.draw.box(g, boothB, { sx: 1.9 * e, sy: 2.1 * e, sz: 1.5 * e, yaw: YAW, col: H('#6FC7FF'), top: H('#9BDCFF') });
        W.draw.box(g, fr.at(0.0, 0.76 * e, 1.15 * e), { sx: 1.0 * e, sy: 0.7 * e, sz: 0.04, yaw: YAW, col: H('#23234A') });          // window
        W.draw.box(g, fr.at(0, 0.3, 2.1 * e), { sx: 2.3 * e, sy: 0.22 * e, sz: 1.9 * e, yaw: YAW, col: H('#FF5468'), top: H('#FF8A99') });   // roof / awning
        W.draw.signBoard(g, fr.at(0, 0.82 * e, 2.9 * e), { text: 'チケット', w: 1.9 * e, h: 0.62 * e, drop: 0.0, yaw: YAW, col: H('#FFD23F'), size: 150 });
      } });

    // ---- the year ticket (with a gold price tag, no digits) stamps in over the booth on チケット
    const tkPos = t => { const u = t - tTicket; return at(-3.5, -1.6, 3.7 + 0.1 * Math.sin(u * 3)); };
    W.add({ a: tTicket, b: t3 + 0.1, isl: w.isl, at: tkPos(tTicket), draw: (g, t) => {
      const e = E.outBack(seg(t, tTicket, tTicket + 0.25), 2.4) * (1 - E.inBack(seg(t, t3 - 0.15, t3 + 0.1), 1.6)); if (e < 0.02) return;
      const c = tkPos(t); W.draw.ticket(g, [c[0], c[1] + 0.2, c[2]], { w: 2.2 * e, h: 1.2 * e, yaw: YAW + 12 * Math.sin((t - tTicket) * 4) * Math.exp(-(t - tTicket) / 0.6), roll: -8, col: H('#FFD23F'), stripe: H('#FFF8EA'), tag: true }); } });
    S.sfx('stamp', tTicket, { gain: 0.8 }); W.beats.hit(tTicket, 1.4);
    W.burst({ t: tTicket + 0.05, at: [tkPos(tTicket)[0], tkPos(tTicket)[1] + 0.2, tkPos(tTicket)[2]], kind: 'sparkle', n: 9, r: 1.3, isl: w.isl });
    S.sfx('sparkle', tTicket + 0.08, { gain: 0.35 });

    // ---- three price boards (three sizes of ticket card) rise on 三つの値段
    const KIND = [{ w: 2.2, h: 1.28, col: '#FFC23D', post: 2.6, u: -1.5 }, { w: 1.6, h: 0.93, col: '#FF8FA3', post: 2.2, u: 0.8 }, { w: 1.1, h: 0.64, col: '#A9B4D6', post: 1.9, u: 2.7 }];
    const tB = [t3, tVal, tWhich - 0.12].map(x => q(x, 4));
    KIND.forEach((kd, k) => { const base = at(kd.u, -0.2, 0), tp = tB[k];
      W.add({ a: tp - 0.1, b: Z + 0.6, isl: w.isl, at: [base[0], base[1] + 1.2, base[2]], ground: g => W.shadow(g, base[0], base[1], base[2], 0.45, 0.18),
        draw: (g, t) => { const e = E.outBack(seg(t, tp, tp + 0.3), 2.2); if (e < 0.01) return;
          const top = base[1] + kd.post * e, bob = 0.04 * Math.sin(W.lp(t, 0.9) + k * 2);
          W.draw.cyl(g, base, { r: 0.07, h: kd.post * e, n: 8, col: W.PAL.navy });
          W.draw.ticket(g, [base[0], top + 0.12 + kd.h / 2 * e + bob, base[2]], { w: kd.w * e, h: kd.h * e, yaw: YAW, col: H(kd.col), stripe: H('#FFF8EA'), tag: k === 0 }); } });
      S.sfx('mug_place', tp, { note: ['E5', 'G5', 'B5'][k], gain: 0.55, pan: -0.3 + 0.3 * k }); W.cam.punch(tp, 0.012, 0.1); });

    // ---- the die: tossed on どれか, bounces, comes to rest on ランダム
    const dL = at(1.0, 1.5, 0), dStart = at(-1.8, 2.4, 3.4);
    const dice = t => { const u = seg(t, tWhich, tRand + 0.15); if (t < tWhich) return null; const e = E.inOutQuad(u);
      const x = lerp(dStart[0], dL[0], u), z = lerp(dStart[2], dL[2], u), yb = 0.4 + 2.2 * Math.abs(Math.sin(u * Math.PI * 2.5)) * (1 - u) ;
      return { p: [x, dL[1] + (u >= 1 ? 0.28 : yb), z], rx: u * 9.5, ry: u * 7.2, rz: u * 5.1 }; };
    W.add({ a: tWhich, b: Z + 0.6, isl: w.isl, at: t => (dice(t) || { p: dL }).p, ground: (g, t) => { const d = dice(t); if (d) W.shadow(g, d.p[0], dL[1], d.p[2], 0.35, 0.2); },
      draw: (g, t) => { const d = dice(t); if (!d) return; const u = seg(t, tWhich, tRand + 0.15); W.draw.dice(g, d.p, { s: 0.62, rx: u >= 1 ? 0.5 : d.rx, ry: u >= 1 ? 0.6 : d.ry, rz: u >= 1 ? 0.25 : d.rz }); } });
    for (let k = 0; k < 3; k++) S.sfx('coin_bounce', tWhich + 0.1 + k * 0.17, { pitch: -3 * k, gain: 0.6 });
    S.sfx('coin_roll', tWhich + 0.1, { dur: 0.5, gain: 0.35 }); S.sfx('sel', tRand + 0.15, { gain: 0.6, pitch: 4 }); W.beats.hit(tRand + 0.15, 1.2);

    // ---- nine pegs pop in on the beat, one per 16th, each gets a ticket of a random size
    const crowd = W.beats.crowd({ isl: w.isl, t0: tRand + 0.25, n: 9, cols: 3, du: 1.4, dv: 1.2, u0: 0.9, v0: 3.7, step: B / 4, order: 'rows', s: 0.74, out: Z + 0.1, seed: 5, gain: 0.5,
      mood: (st, m, t) => { const kd = KIND[ORDER[m.k]], dm = W.pegDims(Object.assign({}, st, { y: 0 }), m.peg), u = t - m.tPop, sc = E.outBack(seg(t, m.tPop + 0.12, m.tPop + 0.4), 2.4);
        if (sc > 0.02) st.over = g => { const c = [st.x, st.y + dm.head + 0.55 * 0.74 + 0.05 * Math.sin(W.lp(t, 1.0) + m.k), st.z]; W.draw.ticket(g, c, { w: kd.w * 0.36 * sc, h: kd.h * 0.36 * sc, yaw: YAW, col: H(kd.col), stripe: H('#FFF8EA'), tag: ORDER[m.k] === 0 }); };
        if (u > 0.5) { st.eyes = 'happy'; } return st; } });
    var ORDER = [1, 0, 2, 2, 1, 0, 0, 2, 1];
    crowd.forEach((c, k) => S.sfx('app_ping', c.tPop + 0.15, { gain: 0.12, pan: -0.4 + 0.1 * k }));
    W.beats.bubble({ a: tExp, b: Z - 0.05, kind: '？', r: 0.3, at: t => W.loc(isl, 0.9, 3.7, 3.4) });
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
