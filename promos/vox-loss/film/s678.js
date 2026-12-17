// vox-loss s678 — lines 6-8 and the loop (builder C). Every beat comes from S.L / S.kw and is snapped to the 120 BPM grid with S.q.
// L6 (the tiny islet in front of the scale island): ところが — the camera dives off the big scale down to a tiny scale (the music tape-stops).
//    小さな額 — two tiny coins drop on its pans (break). この差がほとんど出ない — a researcher peg compares the pans with a magnifier while the
//    beam wobbles and settles almost level; the big scale behind loses its colour and its weights. 研究もあります — two study cards pop up,
//    a big 「？」 springs out over the tiny scale (tease) and the camera pulls back (riser).
// L7 (scale island): つまり答えは in silence — the camera creeps low over the floor, which trembles. 大きい — the big drop: 「大きい」 cubes
//    burst out of the floor (confetti, flash) and the big scale gets its colour back. 特に — the camera cranes up to the scale, 「失う」「得る」
//    cubes rise under the pans. 大事な物や大きなお金ほど — the stakes grow on both pans (coin -> money bag -> house -> heart) and the 失う side
//    sinks lower each step. 失う痛み — the heart on the 失う side cracks. 勝ちます — the 失う side slams down (hit).
// L8 (plaza): だから手放せない時は — the hero hugs his mug and shakes his head; 自分に聞く — a translucent ghost of himself without the mug
//    steps out of him; 今それを持っていなかったら、買うだろうか — the ghost asks 「持ってなかったら、買う？」, the hero looks at the mug and sets it
//    down gently; the ghost merges back, the mug sparkles away and the camera rises back to CAM0 at D while s12's coin falls (loop).
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's678', lines: [6, 7, 8],
  build(S, W) {
    const { E, clamp, lerp, seg, pulse, hop, P, TAU, PAL, hex: H } = W;
    const I = W.ISO, D = S.D, B = S.B, L = S.L, q = S.q, kw = S.kw;
    const D2R = Math.PI / 180;
    const A6 = L[5].t0 - 0.25, A7 = L[6].t0 - 0.25, A8 = L[7].t0 - 0.25;
    const SC = W.ISL.scale, TI = W.ISL.tiny;
    // 0 -> 1 with a toy overshoot; a decaying kick (0 at both ends)
    const spring = (u, tau = 0.13, w = 21) => u <= 0 ? 0 : 1 - Math.exp(-u / tau) * Math.cos(w * u);
    const kick = (u, tau = 0.25, w = 15) => u <= 0 ? 0 : Math.exp(-u / tau) * Math.sin(w * u);
    const mix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    const camN = (c, up = 0.25) => { const cp = I.C.pos; return I.norm([cp[0] - c[0], (cp[1] - c[1]) * up, cp[2] - c[2]]); };
    const glowAt = (g, c, rad, rgba) => { const p = P(...c), rr = rad * p[3]; if (p[2] < 0.6 || rr < 1) return; const rg = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], rr);
      rg.addColorStop(0, rgba); rg.addColorStop(1, rgba.replace(/[\d.]+\)$/, '0)')); g.fillStyle = rg; g.fillRect(p[0] - rr, p[1] - rr, rr * 2, rr * 2); };

    // =========================================================== beats
    // L6
    const tLand6 = q(A6 + 0.75, 4);                                             // the dive lands
    const tC1 = Math.max(tLand6 + B / 2, q(kw(5, '小さな額'), 2)), tC2 = tC1 + B / 2;   // tiny coin on 失う, on 得る (break)
    const tW0 = Math.max(tC2 + B, q(kw(5, 'この差'), 2)), tWob = [tW0, tW0 + B, tW0 + 2 * B];   // magnifier: 失う, 得る, 失う
    const tFlat = Math.max(tWob[2] + B / 4, q(kw(5, '出ない'), 4));            // settles level, shrug, big scale fades
    const tPull = q(Math.max(L[5].t1 - 1.6, tFlat + B / 2), 2);                // riser + camera pull-back
    const tStudy = Math.max(tPull + B, q(kw(5, '研究'), 4));                   // study cards
    const tQ = Math.max(tStudy + B / 4, q(kw(5, 'あります'), 4));              // 「？」 (tease)
    // L7
    const tStop7 = q(L[6].t0 - 0.08, 4);                                        // つまり答えは in silence
    const tBig = Math.max(tStop7 + 2 * B, q(kw(6, '大きい'), 4));              // THE drop
    const tLet = [tBig, tBig + B / 4, tBig + B / 2];
    const tCrane = Math.max(tBig + B, q(kw(6, '特に') - 0.15, 4));
    const tLab = [tCrane, tCrane + B / 8, tCrane + B / 4, tCrane + 3 * B / 8];  // 失 う 得 る
    const tS0 = Math.max(tCrane + B / 2, q(kw(6, '大事な物'), 4)), tSt = [0, 1, 2, 3].map(k => tS0 + k * B);   // coin bag house heart
    const tPain = Math.max(tSt[3] + B / 2, q(kw(6, '失う'), 4));
    const tCrack = Math.max(tPain + B / 4, q(kw(6, '痛み'), 4));
    const tWin = Math.max(tCrack + B / 2, q(kw(6, '勝ち'), 4));
    // L8
    const tHug = Math.max(A8 + 0.5, q(kw(7, '手放せない'), 4));
    const tShake = Math.max(tHug + B, q(kw(7, '時は'), 4));
    const tGhost = Math.max(tShake + B / 2, q(kw(7, '自分'), 4));
    const tTurn = Math.max(tGhost + B / 2, q(kw(7, '聞く'), 4));
    const tNod = tTurn + B;
    const tBub = Math.max(tNod + B / 2, q(kw(7, '今'), 4));
    const tG1 = Math.max(tBub + B / 2, q(kw(7, '持って'), 4)), tG2 = Math.max(tG1 + B / 2, q(kw(7, 'なかったら'), 4));
    const tLook = Math.max(tG2 + B / 2, q(kw(7, '買う'), 4)), tThink = tG2 + (tLook - tG2 >= B ? B / 2 : B / 4);   // "hmm" head tilt
    const tSet0 = tLook + B / 2, tDown = tSet0 + 3 * B / 4, tGone = tDown + B;
    const tCam = D - 1.25;                                                      // final camera move back to CAM0 (ends at D)

    // =========================================================== the big scale on the scale island (L6 background, L7 hero)
    // Hand-off from s345 (W.cast.bigScale): same base / size / yaw / tilt(t) and the same 「失う」×2 「得る」 weight cubes, so the copy drawn
    // here from B's `until` on is identical; B's own fade is switched off (its drawable ends at that moment anyway).
    const BIGC = (W.cast && W.cast.bigScale) || null;
    const BIG = { base: BIGC ? BIGC.base : W.loc(SC, 0, -0.9, 0), s: BIGC ? BIGC.s : 1.55, yaw: BIGC ? BIGC.yaw : SC.yaw };
    const tiltB = BIGC && typeof BIGC.tilt === 'function' ? BIGC.tilt : () => 0.47;
    const bigFrom = BIGC && BIGC.until ? BIGC.until : A6 - 0.1;
    if (BIGC) BIGC.until = bigFrom + 0.4;
    const bR = [Math.cos(BIG.yaw * D2R), 0, -Math.sin(BIG.yaw * D2R)], bF = [Math.sin(BIG.yaw * D2R), 0, Math.cos(BIG.yaw * D2R)];
    const bLoc = (u, v, h) => [BIG.base[0] + bR[0] * u + bF[0] * v, BIG.base[1] + h, BIG.base[2] + bR[2] * u + bF[2] * v];
    const TILT7 = [0.1, 0.19, 0.28, 0.37], TILT_WIN = 0.56;
    function bigTilt(t) {
      if (t < A7) return lerp(tiltB(t), 0.03, E.inOutCubic(seg(t, tFlat, tFlat + 0.8))) + 0.03 * kick(t - tFlat - 0.8, 0.3, 9);
      let a = 0.03 * (1 - spring(t - tBig, 0.1, 18)), prev = 0;
      tSt.forEach((ts, k) => { a += (TILT7[k] - prev) * spring(t - ts); prev = TILT7[k]; });
      return a + (TILT_WIN - prev) * spring(t - tWin, 0.09, 26);
    }
    const bigFaded = t => t < A7 ? E.inOutCubic(seg(t, tFlat, tFlat + 0.6)) : 1 - E.outCubic(seg(t, tBig, tBig + 0.12));
    // the L5 result left on the pans (as s345 draws them); they pop off when the doubt comes in (出ない)
    const WB = 0.98, WTS = [{ pan: 0, lvl: 0, ch: '失う', col: H('#FF5A5F') }, { pan: 0, lvl: 1, ch: '失う', col: H('#FF5A5F') }, { pan: 1, lvl: 0, ch: '得る', col: H('#2FC79B') }];
    WTS.forEach(w => { w.blk = { ch: w.ch, b: WB, x: 0, z: 0, floor: null, col: w.col, font: '900 42px "M PLUS Rounded 1c"', ink: PAL.navy, dy: 55 }; });
    // the growing stakes: 0 coin, 1 money bag, 2 house, 3 heart (drawn on a pan top)
    function stake(g, k, top, sc, side, t) {
      if (sc <= 0.01) return;
      if (k === 0) { const c = [top[0], top[1] + 0.56 * sc, top[2]]; W.draw.coin(g, c, { r: 0.53 * sc, n: camN(c), glint: pulse(t, tSt[0] + 0.1, 0.12), glintPos: seg(t, tSt[0] + 0.05, tSt[0] + 0.25) }); }
      else if (k === 1) W.draw.bag(g, top, { s: 1.12 * sc });
      else if (k === 2) W.draw.house(g, top, { s: 1.02 * sc, yaw: BIG.yaw + side * 10 });
      else {
        const sh = side < 0 && t > tCrack ? 0.05 * kick(t - tCrack, 0.2, 40) : 0, c = [top[0] + sh, top[1] + 0.86 * sc, top[2]];
        if (side < 0 && t > tWin) glowAt(g, c, 1.7, `rgba(255,90,110,${(0.55 * pulse(t, tWin, 0.35) + 0.12).toFixed(3)})`);
        W.draw.heart(g, c, { s: 1.0 * sc });
        if (side < 0 && t >= tCrack) {   // 失う痛み: the heart on the 失う side cracks
          const p = P(...c), s2 = 1.2 * sc * p[3], u = E.outCubic(seg(t, tCrack, tCrack + 0.12));
          const zz = [[0, -0.3], [-0.07, -0.16], [0.06, -0.04], [-0.05, 0.08], [0.04, 0.2], [0, 0.3]].slice(0, 1 + Math.round(5 * u));
          g.lineJoin = 'round'; g.lineCap = 'round';
          for (const [lw, col] of [[0.075, 'rgba(255,255,255,0.9)'], [0.04, '#23234A']]) { g.lineWidth = lw * s2; g.strokeStyle = col; g.beginPath(); zz.forEach(([x, y], i) => i ? g.lineTo(p[0] + x * s2, p[1] + y * s2) : g.moveTo(p[0] + x * s2, p[1] + y * s2)); g.stroke(); }
        }
      }
    }
    function stakesOn(g, i, top, t) {
      const side = i === 0 ? -1 : 1;
      for (let k = 0; k < 4; k++) {
        const ta = tSt[k] - 0.2, tb = tSt[k];
        if (t < ta) break;
        const next = k < 3 ? tSt[k + 1] : Infinity;
        if (t >= next + 0.32) continue;
        let c = top, sc = 1;
        if (t < tb) { const u = seg(t, ta, tb); c = [top[0], top[1] + 2.6 * (1 - u * u), top[2]]; }
        else if (t < next) sc = 1 + 0.2 * kick(t - tb, 0.1, 30);
        else { const u = (t - next) / 0.32; c = [top[0] + bR[0] * side * 2.6 * u, top[1] + hop(u, 1, 1.6), top[2] + bR[2] * side * 2.6 * u]; sc = 1 - E.inCubic(u); }
        stake(g, k, c, sc, side, t);
      }
    }
    W.add({ a: bigFrom, b: A8 + 0.6, isl: 'scale', at: [BIG.base[0], BIG.base[1] + 2, BIG.base[2]],
      draw: (g, t) => {
        const fd = bigFaded(t), tilt = bigTilt(t), sat = lerp(1, 0.22, fd), alpha = lerp(1, 0.5, fd);
        const wS = t < A7 ? 1 - E.inBack(seg(t, tFlat + 0.05, tFlat + 0.3), 2) : 0;
        if (t > tBig - 0.02 && t < tBig + 0.4) glowAt(g, [BIG.base[0], BIG.base[1] + 2.4, BIG.base[2]], 4.5, `rgba(255,236,150,${(0.6 * pulse(t, tBig, 0.12)).toFixed(3)})`);
        W.withAlpha(g, alpha, gg => W.draw.scale(gg, BIG.base, { s: BIG.s, tilt, yaw: BIG.yaw, sat, panDraw: (g2, i, pc) => {
          if (wS > 0.01) { const top = pc[1] + 0.06 * BIG.s;
            for (const w of WTS) { if (w.pan !== i) continue; w.blk.x = pc[0]; w.blk.z = pc[2]; w.blk.b = WB * wS;
              W.draw.block(g2, w.blk, { y: top + w.lvl * WB * 0.98 * wS, yaw: BIG.yaw * D2R + (w.pan ? -0.12 : 0.12) + 0.08 * w.lvl, u: 9 }); } }
          if (t >= A7) stakesOn(g2, i, pc, t);
        } }));
      } });
    W.add({ a: bigFrom, b: A8 + 0.6, isl: 'scale', at: [BIG.base[0], BIG.base[1] + 0.05, BIG.base[2]], draw: () => {},
      ground: g => W.shadow(g, BIG.base[0], BIG.base[1], BIG.base[2], 1.6, 0.22) });
    { const gm = W.scaleGeom(BIG.base, { s: BIG.s, tilt: 0.25, yaw: BIG.yaw });
      gm.pans.forEach((pc, i) => W.burst({ t: tFlat + 0.1, at: [pc[0], pc[1] + 0.8, pc[2]], kind: 'poof', n: i ? 6 : 9, r: 1.2, isl: 'scale' })); }

    // =========================================================== LINE 6 — the tiny scale (小さな額)
    const TS = { base: W.loc(TI, -0.2, 0.2, 0), s: 0.62, yaw: TI.yaw };
    function tinyTilt(t) {
      let a = 0.15 * kick(t - tC1, 0.24, 14) + 0.05 * spring(t - tC1, 0.12, 20) - 0.13 * kick(t - tC2, 0.24, 14) - 0.03 * spring(t - tC2, 0.12, 20);
      tWob.forEach((tw, k) => { a += (k % 2 ? -1 : 1) * 0.075 * kick(t - tw, 0.28, 13); });
      const st = E.inOutCubic(seg(t, tFlat - 0.05, tFlat + 0.3));
      return 0.02 + (a - 0.02) * (1 - st) + 0.012 * Math.sin((t - tFlat) * 7) * st * Math.exp(-Math.max(0, t - tFlat) / 1.5);
    }
    const tsG = t => W.scaleGeom(TS.base, { s: TS.s, tilt: tinyTilt(t), yaw: TS.yaw });
    W.add({ a: A6 - 0.1, b: A7 + 0.6, isl: 'tiny', at: [TS.base[0], TS.base[1] + 0.9, TS.base[2]],
      ground: g => W.shadow(g, TS.base[0], TS.base[1], TS.base[2], 0.5, 0.22),
      draw: (g, t) => W.draw.scale(g, TS.base, { s: TS.s, tilt: tinyTilt(t), yaw: TS.yaw, panDraw: (g2, i, top) => {
        const tl = i === 0 ? tC1 : tC2; if (t < tl - 0.22) return;
        const u = seg(t, tl - 0.22, tl), c = [top[0], top[1] + 0.17 + 1.8 * (1 - u * u), top[2]];
        W.draw.coin(g2, c, { r: 0.16 * (1 + 0.25 * kick(t - tl, 0.08, 40)), n: camN(c), glint: pulse(t, tl + 0.06, 0.1), glintPos: seg(t, tl, tl + 0.2) });
      } }) });
    // the researcher: stands behind the tiny scale and peers at each pan through a magnifier (his eye comes out huge in the glass)
    const RS = W.peg({ body: H('#F3EFFF'), skin: W.SKIN[1], hair: W.HAIR[1], style: 2, s: 0.95 });
    const panU = [-0.2 - 1.9 * TS.s, -0.2 + 1.9 * TS.s];
    const RU = [[-9, 0.62], [tWob[0] - 0.16, panU[0] + 0.05], [tWob[1] - 0.16, panU[1] - 0.05], [tWob[2] - 0.16, panU[0] + 0.05], [tFlat + 0.02, 0.62]];
    const rsU = t => { let i = 0; while (i < RU.length - 1 && RU[i + 1][0] <= t) i++; if (i === 0) return RU[0][1]; return lerp(RU[i - 1][1], RU[i][1], E.inOutCubic(seg(t, RU[i][0], RU[i][0] + 0.2))); };
    const rsHop = t => RU.slice(1).reduce((s, [tt]) => s + hop(t - tt, 0.2, 0.16), 0);
    const RS_HEAD = W.pegDims({ y: 0, s: RS.s }, RS).head, RS_CHEST = W.pegDims({ y: 0, s: RS.s }, RS).chest;
    const lensUp = t => E.outBack(seg(t, tC1 - 0.3, tC1 - 0.1), 1.6) * (1 - E.inOutCubic(seg(t, tFlat, tFlat + 0.15)));
    function rsState(t) {
      const p = W.loc(TI, rsU(t), -0.95, 0), u0 = t - (A6 - 0.1);
      const st = { x: p[0], y: p[1] + hop(t - tLand6, 0.26, 0.22) + rsHop(t) + hop(t - tQ, 0.24, 0.25), z: p[2], floorY: p[1], yaw: TI.yaw * D2R + 0.25 * Math.sin(TAU * t / (4 * B)) * (1 - lensUp(t)),
        s: RS.s * Math.min(1, 0.4 + u0 * 6), eyes: 'dot', mouth: 'smile' };
      if (t >= tC1 - 0.1 && t < tFlat) { st.eyes = 'closed'; st.mouth = 'o'; }        // one eye shut behind the lens; the lens draws the other one
      if (t >= tFlat && t < tStudy) { st.eyes = 'closed'; st.mouth = 'flat'; st.y += hop(t - tFlat, 0.2, 0.12); }
      if (t >= tStudy) { st.eyes = t >= tQ ? 'wide' : 'dot'; st.mouth = t >= tQ ? 'o' : 'wavy'; }
      const k = lensUp(t), lens = mix(W.local(st, 0.5, RS_CHEST - 0.05, 0.25), W.local(st, 0.12, RS_HEAD + 0.03, 0.36), k);
      const hand = [lens[0], lens[1] - 0.3, lens[2]];
      const sh = E.outBack(seg(t, tFlat, tFlat + 0.2), 2) * (1 - E.inOutCubic(seg(t, tStudy - 0.1, tStudy + 0.1)));
      const other = t >= tStudy ? W.local(st, -0.3, RS_HEAD + 0.12 + 0.05 * Math.sin((t - tStudy) * 30), 0.05)
        : mix(W.restHand(st, RS, -1), W.local(st, -0.62, RS_CHEST + 0.4, 0.15), sh);
      st.hands = [other, sh > 0.01 ? mix(hand, W.local(st, 0.62, RS_CHEST + 0.4, 0.15), sh) : hand];
      st.lens = sh > 0.01 ? mix(lens, W.local(st, 0.62, RS_CHEST + 0.7, 0.15), sh) : lens; st.lensK = k;
      return st;
    }
    W.person(RS, t => {
      const st = rsState(t);
      st.over = g => {   // the magnifier: a glass disc on a stick (and his giant eye in it while it is in front of his face)
        const c = P(...st.lens), hp = P(...st.hands[1]), kk = c[3], r = 0.21 * kk; if (c[2] < 0.6) return;
        g.lineCap = 'round'; g.strokeStyle = W.rgb(PAL.navy, 1, 1); g.lineWidth = Math.max(2, 0.07 * kk);
        g.beginPath(); g.moveTo(hp[0], hp[1]); g.lineTo(c[0], c[1] + r); g.stroke();
        g.beginPath(); g.arc(c[0], c[1], r, 0, TAU); g.fillStyle = 'rgba(214,240,255,0.5)'; g.fill();
        if (st.lensK > 0.5) { const look = Math.sin(TAU * t / (2 * B)) * 0.18; g.beginPath(); g.ellipse(c[0], c[1], r * 0.62, r * 0.7, 0, 0, TAU); g.fillStyle = '#fff'; g.fill();
          g.beginPath(); g.arc(c[0] + look * r, c[1] + r * 0.08, r * 0.34, 0, TAU); g.fillStyle = W.rgb(PAL.navy, 1, 1); g.fill();
          g.beginPath(); g.arc(c[0] + look * r + r * 0.12, c[1] - r * 0.05, r * 0.11, 0, TAU); g.fillStyle = '#fff'; g.fill(); }
        g.lineWidth = Math.max(2, 0.06 * kk); g.strokeStyle = W.rgb(PAL.sunny, 1, 1); g.beginPath(); g.arc(c[0], c[1], r, 0, TAU); g.stroke();
        g.beginPath(); g.arc(c[0], c[1], r * 0.8, -2.5, -1.5); g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = Math.max(1.5, 0.035 * kk); g.stroke();
      };
      return st;
    }, { a: A6 - 0.1, b: A7 + 0.6, isl: 'tiny' });
    // 研究: two study cards pop up beside the tiny scale
    [[tStudy, -1.75, 0.55, 12], [tStudy + B / 4, -1.2, 1.15, -9]].forEach(([tc, u, v, roll], j) => {
      const base = W.loc(TI, u, v, 0);
      W.add({ a: tc - 0.02, b: A7 + 0.6, isl: 'tiny', at: [base[0], base[1] + 0.4, base[2]],
        ground: (g, t) => W.shadow(g, base[0], base[1], base[2], 0.3 * clamp((t - tc) / 0.15), 0.2),
        draw: (g, t) => { const k = E.outBack(seg(t, tc, tc + 0.22), 2.2) * (1 - E.inBack(seg(t, A7 + 0.05, A7 + 0.35), 2));
          if (k <= 0.01) return; W.draw.card(g, [base[0], base[1] + 0.45 * k + 0.05 * Math.sin((t - tc) * 6 + j), base[2]], { w: 0.6 * k, h: 0.8 * k, yaw: TI.yaw + (j ? -18 : 22), roll: roll + 6 * kick(t - tc, 0.2, 20), ink: j ? PAL.mint : PAL.lilac }); } });
      W.burst({ t: tc, at: [base[0], base[1] + 0.4, base[2]], kind: 'sparkle', n: 6, r: 0.7, isl: 'tiny' });
    });
    // the big 「？」 over the tiny scale
    const qAt = W.loc(TI, -0.2, 0.25, 2.75);
    W.add({ a: tQ - 0.02, b: A7 + 0.6, isl: 'tiny', at: qAt, draw: (g, t) => {
      const k = E.outBack(seg(t, tQ, tQ + 0.26), 2.8) * (1 - E.inBack(seg(t, A7 + 0.1, A7 + 0.38), 2)); if (k <= 0.01) return;
      const y = qAt[1] + hop(t - tQ - B, 0.22, 0.2);
      glowAt(g, [qAt[0], y, qAt[2]], 1.4 * k, 'rgba(255,240,170,0.5)');
      W.draw.extrude(g, '？', [qAt[0], y, qAt[2]], { h: 1.35 * k, yaw: TI.yaw + 25 * kick(t - tQ, 0.3, 14), roll: 10 * kick(t - tQ - B, 0.2, 18), face: H('#FFD23F'), side: H('#E8981E'), side2: H('#FFC23D') });
    } });
    W.burst({ t: tQ, at: qAt, kind: 'stars', n: 8, r: 1.4, col: ['#FFD23F', '#FF8CC6', '#5CC8FF'], isl: 'tiny' });
    W.burst({ t: tC1, at: W.loc(TI, panU[0], 0.2, 1.0), kind: 'sparkle', n: 6, r: 0.5, isl: 'tiny' });
    W.burst({ t: tC2, at: W.loc(TI, panU[1], 0.2, 1.0), kind: 'sparkle', n: 6, r: 0.5, isl: 'tiny' });

    // ---------------- line 6 camera: dive off the big scale, compare up close, pull back (big scale faded behind, 「？」 above)
    { const tgt = W.loc(TI, -0.25, 0.1, 1.05), tgt2 = W.loc(TI, -0.6, 0.0, 2.0);
      W.cam.key(A6, { yaw: TI.yaw + 6, pitch: 4, d: 6.9, f: 1750, tx: tgt[0], ty: tgt[1], tz: tgt[2], roll: 0 }, 0.75, 'inOutCubic');
      W.cam.add(A6, A6 + 0.75, t => { const s = Math.sin(Math.PI * seg(t, A6, A6 + 0.75)); return { pitch: 26 * s, d: 4 * s }; });
      W.cam.orbit(A6 + 0.8, tW0 - 0.15, 3, 0.3);
      W.cam.key(tW0 - 0.15, { d: 5.9, pitch: 3 }, 1.1, 'inOutSine');
      W.cam.orbit(tW0 - 0.15, tPull, 3, 0.3);
      W.cam.add(tW0, tFlat + 0.4, t => ({ roll: -40 * (tinyTilt(t) - 0.02) * Math.sin(Math.PI * seg(t, tW0, tFlat + 0.4)) }));
      W.cam.key(tPull, { d: 10.8, pitch: 3, tx: tgt2[0], ty: tgt2[1], tz: tgt2[2], yaw: TI.yaw + 12 }, 1.0, 'inOutCubic');
      W.cam.orbit(tPull + 1.0, A7 - 0.02, 3, 0.2);
      for (const tt of [tC1, tC2]) W.cam.punch(tt, 0.02, 0.1);
      for (const tt of tWob) W.cam.punch(tt, 0.008, 0.08);
      W.cam.punch(tQ, 0.035, 0.12);
      W.focus(A6 + 0.6, A7 + 0.1, t => { const G2 = tsG(t), p = P(...G2.piv); return { y: clamp(p[1] + 60, 620, 1350), half: 380 }; });
    }
    // ---------------- line 6 sound + cues
    S.sfx('whoosh', A6, { dur: 0.75, pitch: -2, sub: true, gain: 1 });
    S.sfx('bub', tLand6, { note: 'D6', gain: 0.5, pan: 0.3 });
    S.cue('break', tC1);
    S.sfx('coin_bounce', tC1, { pitch: 7, gain: 0.9, pan: -0.25 }); S.sfx('bub', tC1, { note: 'B5', gain: 0.5, pan: -0.25 });
    S.sfx('coin_bounce', tC2, { pitch: 9, gain: 0.9, pan: 0.25 }); S.sfx('bub', tC2, { note: 'D6', gain: 0.5, pan: 0.25 });
    tWob.forEach((tw, k) => { S.sfx('scale_tick', tw, { pitch: [5, 8, 5][k], gain: 0.8, pan: k % 2 ? 0.3 : -0.3 }); S.sfx('glance', tw, { pitch: [2, 5, 2][k], gain: 0.4 }); });
    S.sfx('sel', tFlat, { pitch: 0, gain: 0.7 });
    S.sfx('coin_poof', tFlat + 0.1, { gain: 0.5, pan: -0.4 });
    S.cue('riser', tPull);
    S.sfx('whoosh', tPull, { dur: 1.0, pitch: -4, gain: 0.45 });
    S.sfx('card_flip_tick', tStudy, { gain: 0.8, pan: -0.3 }); S.sfx('bub', tStudy, { note: 'G5', gain: 0.5, pan: -0.3 });
    S.sfx('card_flip_tick', tStudy + B / 4, { gain: 0.7, pan: -0.15 }); S.sfx('bub', tStudy + B / 4, { note: 'A5', gain: 0.5, pan: -0.15 });
    S.cue('tease', tQ);
    S.sfx('question_ping', tQ, { gain: 0.9 }); S.sfx('boing', tQ, { gain: 0.6 });
    S.sfx('bub', tQ + B, { note: 'E6', gain: 0.35 });

    // =========================================================== LINE 7 — 大きい + the growing stakes
    const letAt = bLoc(0, 5.5, 0);
    const bigLetters = W.blocks({ text: '大きい', at: letAt, yaw: BIG.yaw, size: 1.5, gap: 0.1, cols: ['#FF5A5F', '#FFC23D', '#5CC8FF'], font: '400 66px "Dela Gothic One"',
      times: tLet, out: tCrane + B / 4, isl: 'scale' });
    const labL = W.blocks({ text: '失う', at: bLoc(-2.95, 2.2, 0), yaw: BIG.yaw, size: 0.82, gap: 0.1, cols: ['#FF5A5F', '#FF8CC6'], times: tLab.slice(0, 2), out: A8 + 0.25, isl: 'scale' });
    const labR = W.blocks({ text: '得る', at: bLoc(2.95, 2.2, 0), yaw: BIG.yaw, size: 0.82, gap: 0.1, cols: ['#5CC8FF', '#2FC79B'], times: tLab.slice(2), out: A8 + 0.25, isl: 'scale' });
    // the floor trembles before the drop (dust rings where the letters will come out)
    bigLetters.forEach((b, i) => W.burst({ t: tBig - B + i * B / 4, at: [b.x, letAt[1] + 0.02, b.z], kind: 'dust', n: 3, r: 0.8, isl: 'scale' }));
    W.burst({ t: tBig, at: bLoc(0, 5.5, 1.6), kind: 'confetti', n: 46, r: 3.4, floor: SC.y, col: ['#FF5A5F', '#FFC23D', '#5CC8FF', '#2FC79B', '#A68BFF'], isl: 'scale' });
    W.burst({ t: tBig, at: bLoc(0, 5.5, 1.0), kind: 'stars', n: 10, r: 3.0, isl: 'scale' });
    tSt.forEach((ts, k) => { for (const sd of [-1, 1]) { const G2 = W.scaleGeom(BIG.base, { s: BIG.s, tilt: TILT7[k], yaw: BIG.yaw }), p = G2.pans[sd < 0 ? 0 : 1];
      W.burst({ t: ts, at: [p[0], p[1] + 0.5, p[2]], kind: k === 3 ? 'hearts' : 'sparkle', n: k === 3 ? 6 : 8, r: 1.0, isl: 'scale' }); } });
    { const G2 = W.scaleGeom(BIG.base, { s: BIG.s, tilt: TILT_WIN, yaw: BIG.yaw }), p = G2.pans[0];
      W.burst({ t: tWin, at: [p[0], p[1] + 0.8, p[2]], kind: 'stars', n: 10, r: 1.8, col: ['#FF5A5F', '#FFD23F', '#FFFFFF'], isl: 'scale' });
      W.burst({ t: tWin, at: [p[0], p[1] + 0.05, p[2]], kind: 'dust', n: 4, r: 1.3, isl: 'scale' }); }
    W.flash(tBig, 0.5, 0.1);
    W.flash(tWin, 0.22, 0.08, '255,120,130');

    // ---------------- line 7 camera
    { const low = bLoc(0, 5.5, 0.7), mid = bLoc(0, -0.3, 2.3);
      W.cam.key(A7, { yaw: BIG.yaw - 6, pitch: 16, d: 8.4, f: 1300, tx: low[0], ty: low[1], tz: low[2], roll: 0 }, 0.5, 'outExpo');
      W.cam.key(A7 + 0.5, { d: 7.6, pitch: 15 }, tBig - A7 - 0.5, 'inSine');
      W.cam.add(tBig - B, tBig, t => ({ roll: 0.5 * Math.sin(t * 90) * seg(t, tBig - B, tBig) }));
      W.cam.key(tBig, { d: 9.2, pitch: 15 }, 0.35, 'outExpo');
      W.cam.shake(tBig, 18, 0.14, 0.02); W.cam.punch(tBig, 0.06, 0.15);
      tLet.slice(1).forEach(tt => W.cam.punch(tt, 0.02, 0.08));
      W.cam.key(tCrane, { yaw: BIG.yaw - 14, pitch: 10, d: 13, f: 1500, tx: mid[0], ty: mid[1], tz: mid[2] }, 0.5, 'inOutCubic');
      W.cam.orbit(tCrane + 0.5, tPain - 0.05, 6, 0.3);
      tSt.forEach((tt, k) => W.cam.punch(tt, 0.012 + 0.006 * k, 0.1));
      const lp0 = W.scaleGeom(BIG.base, { s: BIG.s, tilt: TILT_WIN, yaw: BIG.yaw }).pans[0];
      const pt = mix(lp0, mid, 0.35);
      W.cam.key(tPain, { tx: pt[0], ty: pt[1] + 0.5, tz: pt[2], d: 10.5, pitch: 12 }, 0.6, 'inOutCubic');
      W.cam.orbit(tPain, A8 - 0.02, 3, 0.2);
      W.cam.shake(tWin, 14, 0.12, 0.015); W.cam.punch(tWin, 0.045, 0.12);
      W.focus(tCrane, A8 + 0.1, t => { const p = P(...BIG.base.map((v, i) => i === 1 ? v + 1.9 : v)); return { y: clamp(p[1], 700, 1250), half: 430 }; });
    }

    // ---------------- line 7 sound + cues (the default stop at L7 start and the big drop on 大きい, made explicit here)
    S.sfx('whoosh', A7, { dur: 0.5, pitch: 1, sub: true, gain: 1 });
    S.cue('stop', tStop7);
    S.sfx('swell', tBig - B, { dur: B, gain: 0.45 });
    S.cue('drop', tBig);
    tLet.forEach((tt, i) => S.sfx('block', tt, { pitch: [0, 4, 7][i], gain: 1.1, pan: (i - 1) * 0.3 }));
    S.sfx('confetti_pop', tBig, { gain: 0.8 });
    S.sfx('whoosh', tCrane, { dur: 0.5, pitch: 3, gain: 0.6 });
    tLab.forEach((tt, i) => S.sfx('block', tt, { pitch: 9 + i * 2, gain: 0.55, pan: i < 2 ? -0.4 : 0.4 }));
    S.sfx('coin_catch', tSt[0], { gain: 0.9 }); S.sfx('coin_bounce', tSt[0] + 0.02, { pitch: -2, gain: 0.6, pan: 0.3 });
    S.sfx('bag_thud', tSt[1], { gain: 1 });
    S.sfx('house_thud', tSt[2], { gain: 1 });
    S.sfx('heart_pop', tSt[3], { gain: 1 });
    tSt.forEach((tt, k) => S.sfx('scale_tick', tt + 0.06, { pitch: -2 * k, gain: 0.6, pan: -0.3 }));
    S.sfx('glance', tPain, { pitch: -3, gain: 0.5 });
    S.sfx('crack', tCrack, { gain: 0.9, pan: -0.25 });
    S.sfx('scale_slam', tWin, { gain: 1.1, pan: -0.2 });
    S.cue('hit', tWin, { vel: 1.1 });
    S.sfx('boing', tWin + B / 2, { gain: 0.45, pan: 0.35 });

    // =========================================================== LINE 8 — 自分に聞く (plaza) and the loop
    const HERO = W.hero.peg, HS = HERO.s, dimsH = W.pegDims({ y: 0, s: HS }, HERO), CHEST = dimsH.chest, HEAD = dimsH.head;
    const GSP = [1.85, 0, 0.35], DOWN = [-0.85, 0, 0.8], MUG_S = 1.05, H_END = Math.min(tGone + 0.5, tCam);
    const mugHold = (st, hug) => W.local(st, 0, CHEST - 0.44, 0.52 - 0.08 * hug);
    const hugK = t => E.outBack(seg(t, tHug, tHug + 0.18), 2) * (1 - E.inOutSine(seg(t, tHug + 0.45, tHug + 0.8)));
    const setK = t => E.inOutSine(seg(t, tSet0, tDown));
    const mugGlow = t => 0.35 + 0.6 * pulse(t, tHug, 0.3) + 0.3 * pulse(t, A8 + 0.4, 0.2);
    function sides(st, c, up) { const y = st.yaw || 0, sv = [Math.cos(y), -Math.sin(y)]; return [-1, 1].map(sd => [c[0] + sv[0] * sd * 0.31, c[1] + up, c[2] + sv[1] * sd * 0.31]); }
    W.hero.override(A8 - 0.1, H_END, (t, b) => {
      const st = Object.assign({}, b), back = E.inOutSine(seg(t, tGone + 0.05, H_END)), k = 1 - back;
      let yaw = 0.3 * b.yaw, look = 0;
      yaw += 0.62 * E.outBack(seg(t, tTurn, tTurn + 0.22), 1.6) * (1 - E.inOutCubic(seg(t, tLook - 0.05, tLook + 0.2)));
      const toMug = E.inOutCubic(seg(t, tLook - 0.05, tLook + 0.2)) * (1 - E.inOutCubic(seg(t, tDown + 0.1, tGone)));
      yaw -= 0.32 * toMug; look -= 0.14 * toMug;
      if (t >= tShake) yaw += 0.34 * Math.sin((t - tShake) * 24) * Math.exp(-(t - tShake) / 0.22);
      yaw -= 0.25 * setK(t) * (1 - E.outCubic(seg(t, tDown, tGone)));
      st.yaw = lerp(b.yaw, yaw, k); st.look = look * k;
      const hug = hugK(t), bend = setK(t) * (1 - E.outCubic(seg(t, tDown + 0.05, tDown + 0.45)));
      st.q = 1 - 0.09 * hug - 0.17 * bend + 0.06 * kick(t - tDown - 0.05, 0.12, 22);
      st.y = b.y + hop(t - tGhost, 0.2, 0.14) + hop(t - tGone, 0.26, 0.2) + hop(t - tNod, 0.16, 0.06);
      const dd = [DOWN[0], DOWN[2]], dm = Math.hypot(...dd);
      st.lean = [dd[0] / dm * 0.34 * bend, dd[1] / dm * 0.34 * bend];
      { const env = Math.sin(Math.PI * seg(t, tThink, tThink + 0.5)), y0 = st.yaw; st.lean[0] += Math.cos(y0) * 0.1 * env; st.lean[1] -= Math.sin(y0) * 0.1 * env; st.look += 0.1 * env; }
      // face
      st.eyes = 'dot'; st.mouth = 'smile';
      if (t >= tHug && t < tHug + 0.5) { st.eyes = 'happy'; st.mouth = 'grin'; }
      else if (t >= tShake && t < tGhost) { st.eyes = t < tShake + 0.3 ? 'closed' : 'dot'; st.mouth = 'flat'; }
      else if (t >= tGhost && t < tTurn) { st.eyes = 'wide'; st.mouth = 'o'; }
      else if (t >= tTurn && t < tSet0) { st.mouth = t >= tG2 ? 'wavy' : 'flat'; if (t >= tG1 && t < tG1 + 0.12) st.eyes = 'closed'; }
      else if (t >= tDown && t < tGone + 0.3) { st.eyes = 'happy'; st.mouth = 'grin'; }
      if (back > 0.5) { st.eyes = b.eyes; st.mouth = b.mouth; }
      // the mug: held at the chest until it is set down
      if (t < tDown) {
        const mb = mix(mugHold(st, hug), DOWN, setK(t)), my = st.yaw / D2R + 90;
        st.hands = sides(st, mb, 0.24);
        st.over = g => W.draw.mug(g, mb, { s: MUG_S, yaw: my, glow: mugGlow(t) });
      } else {
        const r = E.inOutCubic(seg(t, tDown, tDown + 0.3));
        if (r < 1) { const h0 = sides(st, DOWN, 0.24); st.hands = [-1, 1].map((sd, i) => mix(h0[i], W.restHand(st, HERO, sd), r)); }
      }
      return st;
    });
    // the mug on the floor after it is set down; it sparkles away (nothing stays on the plaza)
    W.add({ a: tDown - 0.02, b: tGone + 0.3, isl: 'plaza', at: [DOWN[0], 0.3, DOWN[2]],
      ground: (g, t) => { const u = E.outBack(seg(t, tDown, tDown + 0.2), 2) * (1 - seg(t, tGone - 0.1, tGone + 0.15));
        if (u > 0.01 && I.groundCircle(g, DOWN[0], 0.012, DOWN[2], 0.55 * u, 20)) { g.fillStyle = 'rgba(255,214,70,0.45)'; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.8)'; g.stroke(); }
        W.shadow(g, DOWN[0], 0, DOWN[2], 0.3, 0.2); },
      draw: (g, t) => { if (t < tDown) return; const sc = 1 - E.inBack(seg(t, tGone, tGone + 0.22), 2.2); if (sc <= 0.01) return;
        W.draw.mug(g, DOWN, { s: MUG_S * sc * (1 - 0.12 * kick(t - tDown, 0.08, 30)), yaw: 90 - 0.25 / D2R, glow: 0.4 * pulse(t, tDown, 0.25) }); } });
    W.burst({ t: tGone + 0.1, at: [DOWN[0], 0.35, DOWN[2]], kind: 'sparkle', n: 14, r: 1.1, isl: 'plaza' });
    W.burst({ t: tHug, at: [0, HEAD + 0.5, 0.2], kind: 'hearts', n: 5, r: 0.9, isl: 'plaza' });

    // the ghost: himself without the mug (translucent lilac), steps out of him, asks, then merges back
    function ghostSt(t) {
      if (t < tGhost - 0.02 || t > tDown + 0.4) return null;
      const out = E.inOutCubic(seg(t, tDown, tDown + 0.32)), u = E.outBack(seg(t, tGhost, tGhost + 0.34), 1.5) * (1 - out);
      const st = { x: lerp(0.05, GSP[0], u), y: (0.1 + 0.05 * Math.sin(TAU * (t - tGhost) / (2 * B))) * u + hop(t - tNod, 0.2, 0.12) + hop(t - tG1, 0.22, 0.16),
        z: lerp(0.02, GSP[2], u), floorY: 0, yaw: -0.55 * u, s: HS, q: 1 + 0.05 * kick(t - tG2, 0.15, 25), eyes: 'happy', mouth: 'smile', eyeDrop: 0.1 };
      if (t >= tBub && t < tG2 + 0.6) st.mouth = Math.floor((t - tBub) / 0.125) % 2 ? 'o' : 'smile';
      const open = E.outBack(seg(t, tGhost + 0.15, tGhost + 0.4), 1.8) * (1 - E.inOutCubic(seg(t, tLook - 0.1, tLook + 0.15)));
      const pts = [[-1, 1].map(sd => W.local(st, sd * 0.62, CHEST + 0.02, 0.22)),                         // open arms: "nothing in my hands"
        null,                                                                                              // tBub: points at the mug (filled below)
        [-1, 1].map(sd => W.local(st, sd * 0.78, CHEST + 0.12, 0.12)),                                     // 持って: arms wide
        [-1, 1].map(sd => W.local(st, sd * 0.5, CHEST + 0.5, 0.1))];                                       // なかったら: shrug
      const hs = W.local(st, -0.25, CHEST, 0), mug = mugHold(W.hero.state(Math.min(t, tSet0)), 0);
      const dv = [mug[0] - hs[0], mug[1] + 0.3 - hs[1], mug[2] - hs[2]], dl = Math.hypot(...dv) || 1;
      pts[1] = [[hs[0] + dv[0] / dl * 0.72, hs[1] + dv[1] / dl * 0.72, hs[2] + dv[2] / dl * 0.72], W.local(st, 0.5, CHEST - 0.2, 0.15)];
      const ph = t < tBub ? 0 : t < tG1 ? 1 : t < tG2 ? 2 : 3, t0 = [tGhost, tBub, tG1, tG2][ph];
      const prev = pts[Math.max(0, ph - 1)], cur = pts[ph], e = E.outBack(seg(t, t0, t0 + 0.18), 1.6);
      const rest = [-1, 1].map(sd => W.restHand(st, HERO, sd));
      st.hands = [0, 1].map(i => mix(rest[i], mix(prev[i], cur[i], ph ? e : 1), open));
      st.alpha = 0.62 * clamp(seg(t, tGhost, tGhost + 0.12)) * (1 - out);
      return st;
    }
    W.add({ a: tGhost - 0.02, b: tDown + 0.4, isl: 'plaza', emit: (t, put) => {
      const st = ghostSt(t); if (!st || st.alpha < 0.01) return;
      put([st.x, st.y + 1.2, st.z + 0.05], g => {
        glowAt(g, [st.x, st.y + CHEST, st.z], 1.6, `rgba(214,200,255,${(0.5 * st.alpha).toFixed(3)})`);
        W.withAlpha(g, st.alpha, gg => W.drawPeg(gg, HERO, st), 'rgba(206,194,255,0.55)');
      }, g => W.shadow(g, st.x, 0, st.z, 0.5, 0.12 * st.alpha));
    } });
    W.burst({ t: tGhost, at: [0.9, 1.3, 0.2], kind: 'sparkle', n: 14, r: 1.4, col: ['#E7DEFF', '#FFFFFF', '#C9B8FF'], isl: 'plaza' });
    W.burst({ t: tDown + 0.1, at: [0.3, 1.4, 0.15], kind: 'sparkle', n: 12, r: 1.2, col: ['#E7DEFF', '#FFFFFF', '#FFE98A'], isl: 'plaza' });
    W.tag('持ってなかったら、買う？', { a: tBub, b: tSet0, style: 'bubble', size: 56,
      at: t => { const st = ghostSt(Math.min(t, tDown - 0.01)) || { x: GSP[0], y: 0, z: GSP[2] }; return [st.x - 0.3, HEAD + st.y + 0.5, st.z]; } });

    // ---------------- line 8 camera: whip home, two-shot, down to the mug, then rise back to CAM0 (= frame 0)
    W.cam.key(A8, { yaw: 12, pitch: 6, d: 6.6, f: 1750, tx: 0.35, ty: 1.25, tz: 0, roll: 0 }, 0.6, 'inOutCubic');
    W.cam.orbit(A8 + 0.6, tGhost - 0.1, 5, 0.3);
    W.cam.punch(tHug, 0.02, 0.12);
    W.cam.key(tGhost - 0.06, { tx: 0.95, ty: 1.4, d: 7.6, pitch: 8 }, 0.5, 'outCubic');
    W.cam.orbit(tGhost + 0.45, tLook - 0.1, 4, 0.3);
    W.cam.punch(tBub, 0.015, 0.12);
    W.cam.key(tLook - 0.1, { tx: -0.35, ty: 0.95, tz: 0.35, d: 6.2, pitch: 5, yaw: 6 }, 0.6, 'inOutCubic');
    W.cam.punch(tDown, 0.012, 0.1);
    W.cam.key(tCam, W.cam.CAM0, D - tCam, 'inOutSine');
    W.focus(tLook - 0.1, tCam + 0.6, t => { const p = P(DOWN[0], 0.4, DOWN[2]), k = E.inOutSine(seg(t, tGone, tCam + 0.6)); return { y: lerp(clamp(p[1], 700, 1400), 960 + (W.camState().oy || 0), k), half: lerp(420, 400, k) }; });

    // ---------------- line 8 sound
    S.sfx('whoosh', A8, { dur: 0.6, pitch: 0, sub: true, gain: 1 });
    S.sfx('glow', A8 + 0.4, { gain: 0.5 });
    S.sfx('glow', tHug, { gain: 0.7 }); S.sfx('bub', tHug, { note: 'G5', gain: 0.5 });
    S.sfx('glance', tShake, { pitch: 0, gain: 0.5, pan: -0.2 }); S.sfx('glance', tShake + 0.12, { pitch: -2, gain: 0.45, pan: 0.2 });
    S.sfx('ghost', tGhost, { gain: 0.9 });
    S.sfx('glance', tTurn, { pitch: 4, gain: 0.55, pan: 0.3 });
    S.sfx('bub', tNod, { note: 'D6', gain: 0.4, pan: 0.3 });
    S.cue('tease', tBub);
    S.sfx('bub', tBub, { note: 'B5', gain: 0.6, pan: 0.3 });
    S.sfx('sel', tG1, { pitch: 2, gain: 0.5, pan: 0.3 }); S.sfx('sel', tG2, { pitch: 5, gain: 0.5, pan: 0.3 });
    S.sfx('glance', tThink, { pitch: -1, gain: 0.35, pan: -0.2 }); S.sfx('bub', tThink, { note: 'A5', gain: 0.3, pan: -0.2 });
    S.sfx('glance', tLook, { pitch: -3, gain: 0.5 });
    S.sfx('swish', tSet0, { dur: 0.35, pitch: -3, gain: 0.35 });
    S.sfx('mug_place', tDown, { note: 'G5', gain: 0.7, pan: -0.2 });
    S.sfx('bloom', tDown + 0.1, { gain: 0.5 });
    S.sfx('sparkle', tGone + 0.1, { gain: 0.7, pan: -0.2 }); S.sfx('coin_poof', tGone + 0.05, { gain: 0.45, pan: -0.2 });
    S.sfx('step', tGone, { gain: 0.4 });
    S.sfx('whoosh', tCam, { dur: D - tCam, pitch: -6, gain: 0.3 });
  },
});
