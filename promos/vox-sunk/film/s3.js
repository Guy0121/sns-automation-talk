// s3.js — line 3 of vox-sunk (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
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
    const H = W.hex, YAW = isl.yaw, YR = YAW * Math.PI / 180;
    const tGold = q(W.kwOr(i, '割引なし', L[i].t0 + 0.1), 4), tGrey = q(W.kwOr(i, '買った', tGold + 0.8), 4), tOpen = q(W.kwOr(i, 'そのあと', 10.5), 4);
    const tMany = q(W.kwOr(i, 'たくさん', 11.2), 4), tGo = q(W.kwOr(i, '通い', 11.9), 4);

    // ---- camera: whip to the market, hold both queues + the door, push in on たくさん
    const frm = (o) => Object.assign({ dyaw: 12, pitch: 26, d: 13.5, h: 1.6, v: -0.2, u: 0.0 }, o);
    W.beats.whip(A, w.isl, frm({ dur: 0.6 }));
    W.cam.orbit(A + 0.6, tMany - 0.3, 4, 0.3);
    W.cam.key(tMany - 0.4, W.cam.frame(isl, frm({ dyaw: 4, d: 12.4, pitch: 30, v: -0.6, h: 1.4 })), 0.8, 'inOutSine');
    W.cam.orbit(tMany + 0.5, Z - 0.05, 5, 0.3);
    W.beats.accents(3, { gain: 0.2, punch: false });

    // ---- the theatre entrance at the back of the market (marquee bulbs chase; the doors swing open on そのあと)
    const door = at(0, -5.4, 0), DOP = t => E.inOutCubic(seg(t, tOpen, tOpen + 0.45));
    W.add({ a: -1, b: D + 1, isl: w.isl, at: [door[0], door[1] + 1.5, door[2]], ground: g => W.shadow(g, door[0], door[1], door[2], 2.6, 0.2),
      draw: (g, t) => { const e = E.outBack(seg(t, A - 0.1, A + 0.5), 1.6); if (e < 0.01) return; W.draw.theatreDoor(g, door, { yaw: YAW, s: e, open: DOP(t), glow: t * 0.9 }); } });
    S.sfx('spot_on', tOpen, { gain: 0.35 }); S.sfx('wall_rise', tOpen + 0.05, { gain: 0.3 }); S.sfx('sparkle', tOpen + 0.2, { gain: 0.3 });

    // ---- the two queues: 8 full-price pegs (gold tickets) and 4 discount pegs (grey tickets)
    const GOLD = Array.from({ length: 8 }, (_, k) => ({ u: 1.0 + (k % 4) * 0.9, v: 2.2 + Math.floor(k / 4) * 1.2, k }));
    const GREY = Array.from({ length: 4 }, (_, k) => ({ u: -2.8 + (k % 2) * 1.1, v: 2.6 + Math.floor(k / 2) * 1.2, k }));
    const mk = (spot, kind, tPop, tEnter, tWalk) => {
      const peg = W.peg({ s: 0.84 }), base = at(spot.u, spot.v, 0), dst = at(spot.u * 0.18 + (kind === 'gold' ? 0.5 : -0.5), -4.7, 0), dm = W.pegDims({ y: 0, s: 0.84 }, peg);
      W.person(peg, t => {
        const u = t - tPop; if (u < 0) return null; if (t > tEnter + 0.1) return null;
        const wk = seg(t, tWalk, tEnter), moving = t > tWalk && t < tEnter, e = E.outElastic(u / 0.5, 0.4);
        const sc = 0.84 * Math.max(0.001, e) * (1 - E.inQuad(seg(t, tEnter - 0.22, tEnter)) * 0.97);
        const x = lerp(base[0], dst[0], E.inOutSine(wk)), z = lerp(base[2], dst[2], E.inOutSine(wk));
        const st = { x, y: isl.y + hop(u, 0.28, 0.4) + (moving ? 0.22 * Math.abs(Math.sin((t - tWalk) * 11)) : 0.02 * Math.sin(W.lp(t, 1.2) + spot.k)), z, floorY: isl.y, s: sc,
          yaw: moving ? Math.atan2(dst[0] - base[0], dst[2] - base[2]) : YR, eyes: kind === 'grey' && !moving && t > tOpen + 0.6 ? 'closed' : 'dot', mouth: kind === 'gold' && moving ? 'grin' : 'smile', look: -0.1 };
        const ph = 0.74 * 0.8;
        st.over = g => { const c = [x, st.y + (dm.head + 0.55 * 0.84) * Math.max(0.2, sc / 0.84), z]; W.draw.ticket(g, c, { w: 0.62 * Math.max(0.001, e), h: 0.36 * Math.max(0.001, e), yaw: moving ? YAW : YAW, col: H(kind === 'gold' ? '#FFD23F' : '#B5BDD6'), stripe: H('#FFF8EA'), tag: kind === 'gold' }); };
        return st; }, { a: tPop - 0.1, b: tEnter + 0.2, isl: w.isl });
      return { base, dst };
    };
    const goldT = GOLD.map((s_, k) => ({ tPop: q(tGold + k * B / 4, 4), tEnter: q(tMany + 0.18 + k * 0.125 * 1.1, 8), tWalk: 0 }));
    goldT.forEach((o, k) => { o.tWalk = o.tEnter - 1.1; mk(GOLD[k], 'gold', o.tPop, o.tEnter, o.tWalk);
      S.sfx('bub', o.tPop, { note: ['G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'A6', 'B6'][k], gain: 0.4, pan: 0.3 });
      S.sfx('tuned_pop', o.tEnter, { gain: 0.45, pitch: k * 0.6, pan: 0.0 }); W.burst({ t: o.tEnter, at: at(0.3, -4.5, 1.0), kind: 'sparkle', n: 3, r: 0.6, isl: w.isl }); });
    const greyT = [tGrey, tGrey + B / 4, tGrey + B / 2, tGrey + 0.75 * B].map(x => q(x, 4));
    const greyE = [q(tMany + 0.55, 8), q(tGo + 0.3, 8), 99, 99];
    greyT.forEach((tp, k) => { mk(GREY[k], 'grey', tp, greyE[k], greyE[k] - 1.3); S.sfx('bub', tp, { note: ['D5', 'E5', 'G5', 'A5'][k], gain: 0.3, pan: -0.3 });
      if (greyE[k] < 90) { S.sfx('glance', greyE[k], { pitch: -2, gain: 0.3 }); W.burst({ t: greyE[k], at: at(-0.5, -4.5, 1.0), kind: 'dust', n: 2, r: 0.5, isl: w.isl }); } });

    // ---- the tallies: one dot per entry (no digits). Gold (right) climbs quickly, grey (left) crawls.
    const tally = (u, times, col, name) => { const base = at(u, -2.9, 0);
      W.add({ a: tGold, b: Z + 0.6, isl: w.isl, at: [base[0], base[1] + 1.5, base[2]], ground: g => W.shadow(g, base[0], base[1], base[2], 0.6, 0.18),
        draw: (g, t) => { const e0 = E.outBack(seg(t, tOpen, tOpen + 0.3), 2); if (e0 < 0.01) return;
          W.draw.cyl(g, base, { r: 0.5 * e0, h: 0.14, n: 14, col: H('#FFF1DC') });
          times.forEach((tt, k) => { const e = E.outBack(seg(t, tt, tt + 0.22), 2.6); if (e < 0.01) return; const y = base[1] + 0.14 + 0.3 + k * 0.5 + 0.8 * (1 - e) * (1 - e); const p = P(base[0], y, base[2]); if (p[2] > 0.5) ISO3(g, p, 0.27 * e * p[3], col); }); } });
      times.forEach((tt, k) => { S.sfx('price_tick', tt + 0.02, { pitch: k * 1.2 + (name === 'grey' ? -4 : 0), gain: 0.5, pan: u > 0 ? 0.4 : -0.4 }); }); };
    const ISO3 = (g, p, r, col) => W.ISO.toonSphere(g, p, r, H(col), 1, true);
    tally(3.0, goldT.map(o => o.tEnter), '#FFC23D', 'gold');
    tally(-3.0, [greyE[0], greyE[1]], '#B5BDD6', 'grey');
    W.beats.hit(tGo, 1.0);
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
