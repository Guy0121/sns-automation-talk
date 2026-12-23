// s6.js — line 6 of vox-split-bill (builder B). L6 (tiny islet): 頼んで増えた代金は — one big coin (the price of one extra dish) drops in and swells;
//   六人で割られます — it pops into six small coins (one per 1/32) that fan into a ring, then five fly to the five other diners (they carry them,
//   frowning); 自分に返るのは — the camera slides to the hero's double, he lifts an open palm and ONE coin comes back; 六分の一 — a chunky 「1/6」
//   pops over him; he is unimpressed ('…'); 考えられています — the five nod twice. Calm staging (riser comes from FILM.music at the end of the line).
// The hero is world-owned at the plaza, so this scene stands a look-alike double (W.peg with the hero's look) on the islet; the five others are
// W.diners[1..5] (props.js; W.sb.diner(k) in s5.js falls back to fixed looks).
// Rules (API.md §Scene rules): times only from S.L / S.kw / W.kwOr, snapped with S.q; camera keys only inside [A, Z]; every hit has an S.sfx.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's6', lines: [6],
  build(S, W) {
    const N = 6;
    const w = W.win(N), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop } = W;
    const isl = W.ISL[w.isl], YR = isl.yaw * Math.PI / 180, H = W.hex, I = W.ISO;
    const kq = (word, fb, div = 4, n = 0) => q(W.kwOr(i, word, fb, n), div);
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);
    const R = isl.R, F = isl.F;
    const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

    // ---- times (all from the narration)
    const tCoin = Math.max(q(A + 0.5, 4), kq('頼んで', A + 0.5));            // the big coin lands (during 頼んで)
    const tGrow = Math.max(tCoin + B / 2, kq('増えた', tCoin + 0.5));        // 増えた: it swells
    const tSplit = Math.max(tGrow + B, kq('六人で', tGrow + 1.0));           // 六人で: pops into six coins
    const tFly = Math.max(tSplit + B / 2, kq('割られ', tSplit + 0.4));       // 割られます: five fly to the others
    const tPalm = Math.max(tFly + B, kq('自分に', tFly + 1.0));              // 自分に: the hero lifts a palm
    const tRet = Math.max(tPalm + B / 2, kq('返る', tPalm + 0.4));           // 返る: his coin comes back
    const tOne = Math.max(tRet + B / 2, kq('六分の一', tRet + 0.8));         // 六分の一: 「1/6」
    const tUn = Math.max(tOne + B, kq('だけだ', tOne + 0.8));                // だけだ: unimpressed
    const tNod = Math.max(tUn + B / 2, kq('考えられ', tUn + 0.8));           // 考えられています: five nods
    const tLand = tRet + 0.25;                                               // the returned coin sits in his palm

    // ---- the cast: hero double (front) + five diners in an arc behind the coin
    const S6 = 0.66, SH = 0.95;
    const HERO = W.peg({ body: W.PAL.hero, skin: H('#FFE0C6'), style: 1, hair: H('#2B2440'), ph: 0.9, hero: true, sprout: true, s: SH });
    const hBase = at(0.05, 1.0, 0);
    const SPOT = [[-1.55, -0.25], [-0.82, -1.0], [0, -1.35], [0.82, -1.0], [1.55, -0.25]];
    const GUY = SPOT.map((p, k) => ({ k, u: p[0], v: p[1], base: at(p[0], p[1], 0), peg: W.sb.diner(k + 1) }));
    const COIN0 = at(0, 0.15, 2.75);                                         // where the big coin hovers
    const RING = 0.9;                                                       // the six small coins on a ring in the screen plane
    const ringPos = (k, t) => { const a = -Math.PI / 2 + k * Math.PI / 3 + 0.35 * (t - tSplit);       // k = 0 starts at the bottom, closest to the hero
      return [COIN0[0] + R[0] * Math.cos(a) * RING, COIN0[1] + Math.sin(a) * RING * 0.9, COIN0[2] + R[2] * Math.cos(a) * RING]; };
    const rest = (t, k) => ringPos(k, tSplit);                               // spots at the moment they pop (the ring then stands still: calm)
    const nCoin = I.norm([F[0], 0.38, F[2]]);
    const spinN = a => I.norm([R[0] * Math.sin(a) * 0.9 + F[0] * Math.cos(a), 0.3, R[2] * Math.sin(a) * 0.9 + F[2] * Math.cos(a)]);
    const chestAt = (base, s) => [base[0] + F[0] * 0.3 * s, base[1] + 0.71 * s, base[2] + F[2] * 0.3 * s];

    // flight schedule: coins 1..5 (guy k = coin k + 1 - 1... see below) leave at tFly + j * B/8 and land 0.4 s later; the hero's coin (ring 0) stays until tRet
    const order = [2, 1, 3, 0, 4];                                           // centre first, then outwards (guys indices)
    const tLaunch = new Array(5), tArr = new Array(5);
    order.forEach((gk, j) => { tLaunch[gk] = q(tFly + j * B / 8, 8); tArr[gk] = tLaunch[gk] + 0.375; });
    const ringIdx = gk => gk + 1;                                            // coin 0 = the hero's, coins 1..5 = guys 0..4 (anticlockwise)

    // ---- camera: whip to the islet, a calm orbit, slide in on the hero at 自分に
    const fr = o => W.cam.frame(isl, Object.assign({ pitch: 22, d: 7.3, h: 1.35, v: 0.2 }, o));
    W.cam.key(A, fr({ dyaw: -8 }), 0.5, 'inOutCubic'); S.sfx('whoosh', A, { dur: 0.5, pitch: 1, gain: 0.9 });
    W.cam.orbit(A + 0.5, Z - 0.05, 5, 0.4);
    W.cam.key(tPalm - 0.1, fr({ dyaw: 2, d: 6.7, h: 1.2, v: 0.8, pitch: 18 }), 0.7, 'inOutCubic');
    W.cam.key(tNod - 0.1, fr({ dyaw: 6, d: 7.6, h: 1.3, v: 0.2, pitch: 22 }), 0.9, 'inOutSine');

    // ---- the five diners
    const NOTE = ['G5', 'A5', 'B5', 'D6', 'E6', 'G6'];
    GUY.forEach(gx => {
      const k = gx.k, hasArr = t => t >= tArr[k];
      W.person(gx.peg, t => {
        const st = { x: gx.base[0], y: isl.y + 0.015 * Math.sin(W.lp(t, 1.3) + k), z: gx.base[2], floorY: isl.y, yaw: YR, s: S6, eyes: 'dot', mouth: 'smile', look: 0.1 };
        const ch = 0.71 * S6;
        if (t < tFly - 0.15) { st.look = 0.3; return st; }                  // looking up at the coin
        if (!hasArr(t)) {                                                   // reaching up for it
          const ku = E.outCubic(seg(t, tFly - 0.15, tFly + 0.05));
          st.hands = [mix3(W.restHand(st, {}, -1), W.local(st, -0.2 * S6, ch + 0.5 * S6, 0.25 * S6), ku), mix3(W.restHand(st, {}, 1), W.local(st, 0.2 * S6, ch + 0.5 * S6, 0.25 * S6), ku)];
          st.eyes = 'wide'; st.mouth = 'o'; st.look = 0.3; return st;
        }
        const u = t - tArr[k], dz = u < 0.18 ? 0.1 * Math.sin(u / 0.18 * Math.PI) : 0;     // catch: a little drop, then carrying it
        st.q = 1 - dz; st.y += hop(u, 0.2, 0.06);
        const hp = W.local(st, 0, ch, 0.3 * S6);
        st.hands = [W.local(st, -0.17 * S6, ch - 0.02, 0.28 * S6), W.local(st, 0.17 * S6, ch - 0.02, 0.28 * S6)];
        st.eyes = 'sad'; st.mouth = 'frown'; st.look = -0.1; st.lean = [F[0] * 0.07, F[2] * 0.07];
        // five nods on 考えられています
        if (t > tNod) { const nn = t - tNod; st.y += hop(nn, 0.25, 0.1) + hop(nn - 0.5, 0.25, 0.1); }
        st.over = g => { const c = [hp[0] + F[0] * 0.1, hp[1] + 0.12 * S6, hp[2] + F[2] * 0.1]; W.draw.coin(g, c, { r: 0.2, n: nCoin }); };
        return st;
      }, { a: A - 0.1, b: Z + 0.6, isl: w.isl });
    });

    // ---- the hero's double (front, facing the camera)
    const hPalm = st => W.local(st, 0.5 * SH, 0.78 * SH, 0.3 * SH);
    W.person(HERO, t => {
      const st = { x: hBase[0], y: isl.y + 0.02 * Math.sin(W.lp(t, 1.1)), z: hBase[2], floorY: isl.y, yaw: YR, s: SH, eyes: 'dot', eyeDrop: 0.1, mouth: 'smile', look: 0.2 };
      if (t < tFly - 0.1) return st;
      st.look = 0.3; st.mouth = 'flat';
      const kp = E.outBack(seg(t, tPalm, tPalm + 0.3), 1.8);
      if (kp > 0.001) { const r1 = W.restHand(st, {}, 1), p = hPalm(st); st.hands = [null, mix3(r1, p, clamp(kp, 0, 1.1))]; }
      if (t > tOne) { st.eyes = 'closed'; st.look = -0.1; st.eyeDrop = 0.14; }       // unimpressed
      if (t >= tLand) { const hp = hPalm(st); st.over = g => W.draw.coin(g, [hp[0], hp[1] + 0.11, hp[2]], { r: 0.2, n: I.norm([0, 1, 0.05]), glint: 0.5 * pulse(t, tLand, 0.3) }); }
      return st;
    }, { a: A - 0.1, b: Z + 0.6, isl: w.isl });

    // ---- the big coin (drops in, swells), the six small coins (ring), and the flights
    const bigR = t => 0.45 + 0.35 * E.outBack(seg(t, tGrow, tGrow + 0.28), 2.2);
    W.add({ a: tCoin - 0.375, b: tSplit + 0.12, isl: w.isl, at: COIN0,
      ground: (g, t) => { if (t > tCoin - 0.05) W.shadow(g, COIN0[0], isl.y, COIN0[2], 0.45 + 0.5 * seg(t, tGrow, tGrow + 0.3), 0.18); },
      draw: (g, t) => {
        let y = COIN0[1] + 0.06 * Math.sin((t - tCoin) * 3), k = 1;
        const dr = seg(t, tCoin - 0.375, tCoin); if (dr < 1) y = lerp(COIN0[1] + 4.2, COIN0[1], E.inQuad(dr)); else { const u = t - tCoin; if (u < 0.3) y += 0.5 * Math.abs(Math.sin(u / 0.3 * Math.PI * 1.5)) * Math.exp(-u / 0.2) * 1.5; }
        if (t > tSplit) k = 1 - E.inBack(seg(t, tSplit, tSplit + 0.1), 2);
        if (k < 0.02) return;
        W.draw.coin(g, [COIN0[0], y, COIN0[2]], { r: bigR(t) * k, n: spinN((t - tCoin) * 2.2), glint: 0.5 * pulse(t, tGrow, 0.4) }); } });
    for (let k = 0; k < 6; k++) {
      const tp = q(tSplit + k * B / 8, 8), guyIdx = k - 1, tl = k === 0 ? tRet : tLaunch[guyIdx], ta = k === 0 ? tLand : tArr[guyIdx];
      const target = k === 0 ? t => { const hs = { x: hBase[0], y: isl.y, z: hBase[2], yaw: YR, s: SH }; const p = hPalm(hs); return [p[0], p[1] + 0.11, p[2]]; } : (() => { const gb = GUY[guyIdx].base; return () => chestAt(gb, S6); })();
            W.add({ a: tp - 0.05, b: ta + 0.05, isl: w.isl, at: t => ringPos(k, tSplit),
        draw: (g, t) => {
          const u = t - tp; if (u < 0 || t > ta) return;
          const p0 = ringPos(k, tSplit), pop = E.outBack(clamp(u / 0.18), 2.4);
          let c = [p0[0], p0[1] + 0.04 * Math.sin((t - tp) * 4 + k), p0[2]];
          if (t >= tl) { const e = E.inOutCubic(seg(t, tl, ta)), tg = target(t); c = mix3(p0, tg, e); c[1] += 0.55 * Math.sin(Math.PI * e); }
          W.draw.coin(g, c, { r: 0.34 * pop - (t >= tl ? 0.14 * E.inOutCubic(seg(t, tl, ta)) : 0), n: spinN((t - tp) * 2.5 + k), glint: 0.4 * pulse(t, tp, 0.25) });
        } });
      // sounds
      S.sfx('bub', tp, { note: NOTE[k], gain: 0.5, pan: clamp((k - 2.5) / 4, -0.5, 0.5) });
      if (k > 0) { S.sfx('coin_slip', tl, { gain: 0.35, pan: clamp(GUY[guyIdx].u / 3, -0.6, 0.6) }); S.sfx('coin_bounce', ta, { pitch: -guyIdx, gain: 0.45, pan: clamp(GUY[guyIdx].u / 3, -0.6, 0.6) }); }
    }

    // ---- hits and accents
    S.sfx('coin_drop', tCoin - 0.375, { dur: 0.375, f0: 2000, f1: 1000, gain: 0.8 });
    S.sfx('coin_bounce', tCoin, { gain: 0.7 }); W.beats.hit(tCoin, 1);
    W.burst({ t: tCoin, at: at(0, 0.15, 0.05), kind: 'dust', n: 6, r: 1.0, isl: w.isl });
    S.sfx('inflate', tGrow - 0.0625, { dur: 0.3, gain: 0.5 }); S.sfx('sparkle', tGrow + 0.25, { gain: 0.45 });
    W.burst({ t: tGrow + 0.25, at: COIN0, kind: 'sparkle', n: 10, r: 1.6, isl: w.isl }); W.cam.punch(tGrow + 0.25, 0.012, 0.1);
    S.sfx('coin_poof', tSplit, { gain: 0.6 }); W.beats.hit(tSplit, 1.6);
    W.burst({ t: tSplit, at: COIN0, kind: 'stars', n: 10, r: 1.8, isl: w.isl });
    S.sfx('lift', tPalm, { gain: 0.5 }); W.cam.punch(tPalm, 0.01, 0.1);
    S.sfx('coin_catch', tLand, { gain: 0.9 }); W.beats.hit(tLand, 1.2);
    W.burst({ t: tLand, at: [hBase[0] + R[0] * 0.5 * SH + F[0] * 0.3 * SH, hBase[1] + 0.8 * SH, hBase[2] + R[2] * 0.5 * SH + F[2] * 0.3 * SH], kind: 'sparkle', n: 6, r: 0.7, isl: w.isl });

    // 「1/6」: a chunky 3D label over the hero, then his flat '…'
    W.beats.word3d({ text: '1/6', at: at(0.7, 1.0, 2.15), h: 0.7, a: tOne, b: Z + 0.4, isl: w.isl, k: 2, depth: 0.2, lw: 6, layers: 6 });
    W.beats.bubble({ a: tUn, b: Z + 0.4, kind: '…', r: 0.34, at: at(-0.85, 1.0, 2.0) });
    // five nods (the diners' hops are in their states); soft knocks on 考えられています
    S.sfx('sel', tNod, { pitch: 0, gain: 0.5 }); S.sfx('sel', tNod + 0.5, { pitch: 2, gain: 0.5 });
  },
});

/* =====================================================================  RECIPES (copy into build above; each works on its own)
// ---- R9. Ghost / alpha copy
//      seen in: vox-loss s678.js ~374 (the hero's see-through double, tinted lilac with W.withAlpha); s12.js ~146 (ghost coins)
    const tG = q(W.kwOr(i, 'もし', A + 0.6), 4);
    const gp = W.peg({ s: 1.2 }), gpos = at(1.8, 0.4);
    W.beats.ghost(gp, t => ({ x: gpos[0], y: isl.y + 0.25 + 0.12 * Math.sin(W.lp(t, 0.8)), z: gpos[2], yaw: isl.yaw * Math.PI / 180, s: 1.2,
      eyes: 'closed', mouth: 'smile' }), { a: tG, b: Z + 0.3, isl: w.isl, alpha: 0.55 });
*/
