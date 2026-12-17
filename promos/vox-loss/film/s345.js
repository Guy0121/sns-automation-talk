// vox-loss s345 — lines 3-5 (builder B). Every beat comes from S.L / S.kw and is snapped to the 120 BPM grid with S.q.
// L3 (market island): the mug owners stand on the left, the non-owners on the right. Coins drop into two price towers, one per
//    1/8 beat (7 for 売らない, 3 for 払わない); 「約7ドル」「約3ドル」 letter cubes rise in front; stamps slam; a dashed line from the
//    tall tower to the short one shows the gap.
// L4 (stage island): one mug spins on a turntable under a spotlight (同じカップ); the owner grabs it, a 「自分の物」 tag snaps on and
//    the mug inflates and glows (自分の物になったとたん); the other peg grabs the handle: tug of war with stretched arms, the owner
//    yanks it back, the other falls on his bottom, a ✕ bubble pops (手放すのが損).
// L5 (scale island): study cards rain down and pile up (たくさんの研究), swirl together into a giant balance scale (まとめると); two
//    「失う」 weights land on the left pan, one 「得る」 on the right; the scale slams down and a big 3D 「×2」 rises (二倍, music drop).
// Hand-off: W.cast.bigScale {base, s, yaw, tilt(t), until, tSlam}. This scale is drawn until min(`until`, L6 window start + 0.6) and
//    fades over [until - 0.4, until]; s678 draws an identical copy (same weights and weight yaw) from that moment and sets `until`
//    0.4 s later, so no fade shows and nothing pops.
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's345', lines: [3, 4, 5],
  build(S, W) {
    const { E, clamp, lerp, seg, pulse, hop, P, TAU, PAL, lp, rgb, hex: H } = W;
    const I = W.ISO, B = S.B, L = S.L, q = S.q, D2R = Math.PI / 180;
    // keyword time (0-based line i); falls back to a share of the line if the word is missing
    const kwt = (i, w, n, frac) => { try { return S.kw(i, w, n || 0); } catch (e) { return L[i].t0 + (L[i].t1 - L[i].t0) * frac; } };
    const A3 = L[2].t0 - 0.25, Z3 = L[3].t0 - 0.25, A4 = Z3, Z4 = L[4].t0 - 0.25, A5 = Z4, Z5 = L[5].t0 - 0.25;
    const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    const yawTo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
    const angMix = (a, b, u) => a + W.wrap180((b - a) / D2R) * D2R * u;
    const sinkK = (t, Z) => 1 - E.inBack(seg(t, Z + 0.1, Z + 0.5), 1.6);          // shrink away under the outgoing whip
    const steps = (t, a, b, n, h) => { let y = 0; const d = (b - a) / n; for (let i = 0; i < n; i++) y += hop(t - a - i * d, d, h); return y; };
    const cast = W.cast = W.cast || {};
    const ownC = cast.owners || [], nonC = (cast.students || []).filter(s => !s.owner);
    const pegFrom = (arr, k) => (arr[k] && arr[k].peg) ? Object.assign({}, arr[k].peg) : W.peg();
    // side vector of a peg (+ = its screen-right when it faces the camera)
    const sideV = st => [Math.cos(st.yaw || 0), 0, -Math.sin(st.yaw || 0)];
    function popSt(t, tPop, isl, pos, s0, ko, ph) {
      const u = t - tPop;
      return { x: pos[0], y: isl.y + 0.03 * Math.sin(lp(t, 1.3) + ph * TAU) + hop(u, 0.3, 0.42), z: pos[2], floorY: isl.y,
        s: Math.max(0.002, s0 * E.outElastic(u / 0.5, 0.4) * ko), q: u < 0.1 ? 1 + 0.4 * (1 - u / 0.1) : 1, eyes: 'dot', mouth: 'smile' };
    }

    // =====================================================================================================================
    // LINE 3 — market island: price towers
    // =====================================================================================================================
    const mk = W.ISL.market, MY = mk.y, FY3 = mk.yaw * D2R, S3 = 1.0;
    const at3 = (u, v, h = 0) => W.loc(mk, u, v, h);
    const ph3 = L[2].phrases;
    const tOwn = q(kwt(2, 'もらった', 0, 0.0), 4);
    const tRaise = tOwn + B;
    const tYaku7 = Math.max(tRaise + B / 2, q(kwt(2, '約', 0, 0.17), 8));
    const t7 = Math.max(tYaku7 + B / 8, q(kwt(2, '七', 0, 0.19), 8));
    const tDoru7 = Math.max(t7 + B / 8, q(kwt(2, 'ドル', 0, 0.21), 8));
    const tUri = Math.max(tDoru7 + B / 2, q(kwt(2, '売らない', 0, 0.34), 4));
    const tPan = Math.max(tUri + B / 2, q((ph3[1] ? ph3[1].t1 : tUri + 0.4) + 0.06, 4));
    const tNon = Math.max(tPan + B, q(kwt(2, 'もらっていない', 0, 0.53), 4));
    const tLook = tNon + B;
    const tYaku3 = Math.max(tLook + B / 4, q(kwt(2, '約', 1, 0.74), 8));
    const t3 = Math.max(tYaku3 + B / 8, q(kwt(2, '三', 0, 0.76), 8));
    const tDoru3 = Math.max(t3 + B / 8, q(kwt(2, 'ドル', 1, 0.78), 8));
    const tHara = Math.max(tDoru3 + B / 2, q(kwt(2, '払わない', 0, 0.88), 4));
    const tGap = Math.min(tHara - B / 4, t3 + B);
    const tGlare = tHara + B / 2;
    const c7 = Array.from({ length: 7 }, (_, k) => t7 - (6 - k) * B / 8);
    const c3 = Array.from({ length: 3 }, (_, k) => t3 - (2 - k) * B / 8);
    const COIN_DEEP = H('#FFAE2E'), COIN_R = 0.6, COIN_TH = 0.36, H7 = 7 * COIN_TH, H3 = 3 * COIN_TH;
    const TW7 = at3(-1.5, -0.6, 0), TW3 = at3(1.5, -0.6, 0), TU = 1.5, TV = -0.6;

    // ---------------- the two groups
    const OWN = [[-3.3, 1.15], [-2.3, 1.4], [-3.65, -0.05], [-2.75, -0.05]].map(([u, v], k) => ({ u, v, k, pos: at3(u, v), peg: pegFrom(ownC, [0, 3, 6, 9][k]), tPop: tOwn + k * B / 8, ph: k * 0.31,
      mugYaw: mk.yaw + 90 + [20, -25, 35, -10][k] }));
    const NON = [[2.3, 1.4], [3.3, 1.15], [2.75, -0.05], [3.65, -0.05]].map(([u, v], k) => ({ u, v, k, pos: at3(u, v), peg: pegFrom(nonC, [1, 4, 6, 8][k]), tPop: tNon + k * B / 8, ph: 0.5 + k * 0.27 }));
    function ownerSt(p, t) {
      if (t < p.tPop) return null;
      const ko = sinkK(t, Z3); if (ko < 0.01) return null;
      const st = popSt(t, p.tPop, mk, p.pos, S3, ko, p.ph);
      st.yaw = FY3 + (p.u < -3.0 ? 0.3 : 0.15);
      st.eyes = 'happy'; st.mouth = 'smile'; st.glow = 0.18 + 0.7 * pulse(t, tRaise, 0.25);
      const dm = W.pegDims(st, p.peg), chest = dm.chest - st.y, head = dm.head - st.y;
      // mug: at the chest; raised on tRaise; hugged on 売らない
      const up = E.outBack(seg(t, tRaise, tRaise + 0.14), 2) * (1 - E.inOutCubic(seg(t, tRaise + 0.32, tRaise + 0.56)));
      const hug = E.outCubic(seg(t, tUri - 0.04, tUri + 0.12));
      const mh = lerp(chest - 0.3, head + 0.12, up), mf = lerp(0.42, 0.3, hug) + 0.1 * up;
      // watching the coins stack (look up at the tower)
      const watch = seg(t, c7[0] - 0.1, c7[0] + 0.1) * (1 - seg(t, tUri - 0.1, tUri));
      if (watch > 0) { st.yaw = angMix(st.yaw, yawTo(p.pos, TW7), 0.55 * watch); st.look = 0.25 * watch; st.eyes = t > t7 ? 'wide' : 'dot'; st.mouth = 'o'; }
      if (t >= t7 && t < tUri) { st.eyes = 'happy'; st.mouth = 'grin'; st.y += hop(t - t7 - p.k * B / 16, 0.24, 0.22); }
      if (t >= tUri) {
        const u = t - tUri, sh = Math.exp(-u / 0.3);
        st.yaw = FY3 + 0.15 + 0.42 * Math.sin(u * TAU * 4.5) * sh;
        st.eyes = u < 0.6 ? 'closed' : 'happy'; st.mouth = u < 0.6 ? 'flat' : 'smile'; st.y += hop(u, 0.2, 0.14);
      }
      if (t >= tGlare) { const k = E.outBack(seg(t, tGlare, tGlare + 0.2), 2); st.yaw = angMix(st.yaw, yawTo(p.pos, at3(3.2, 0.7)), 0.6 * k); st.eyes = 'dot'; st.mouth = 'flat'; st.look = -0.05 * k; }
      const mb = W.local(st, 0, mh, mf), sv = sideV(st), ms = 0.78 * st.s / S3, hw = 0.24 * ms + 0.05, hy = mh + 0.2 * ms;
      st.hands = [-1, 1].map(sd => { const c = W.local(st, 0, hy, mf); return [c[0] + sv[0] * sd * hw, c[1], c[2] + sv[2] * sd * hw]; });
      st.over = g => W.draw.mug(g, mb, { s: ms, yaw: p.mugYaw + 25 * Math.sin(lp(t, 0.5) + p.ph * 4), glow: 0.5 * pulse(t, tRaise, 0.3) + 0.6 * pulse(t, tUri, 0.25) });
      return st;
    }
    function nonSt(p, t) {
      if (t < p.tPop) return null;
      const ko = sinkK(t, Z3); if (ko < 0.01) return null;
      const st = popSt(t, p.tPop, mk, p.pos, S3, ko, p.ph);
      st.yaw = FY3 - (p.u > 3.0 ? 0.3 : 0.15); st.sat = 0.55;
      if (t >= tLook && t < tHara) {         // they eye the owners' mugs, unimpressed
        const k = E.outBack(seg(t, tLook, tLook + 0.18), 2) * (1 - seg(t, c3[0] - 0.15, c3[0]));
        st.yaw = angMix(st.yaw, yawTo(p.pos, at3(-3.3, 0.8)), 0.6 * k); st.eyes = 'dot'; st.mouth = 'flat';
      }
      if (t >= c3[0] - 0.15 && t < tHara) { const k = seg(t, c3[0] - 0.15, c3[0]); st.yaw = angMix(st.yaw, yawTo(p.pos, TW3), 0.5 * k); st.look = 0.12 * k; }
      const dm = W.pegDims(st, p.peg), chest = dm.chest - st.y;
      if (t >= tHara) {                      // arms crossed, head shake
        const u = t - tHara, k = E.outBack(seg(u, 0, 0.14), 2), sh = Math.exp(-u / 0.3);
        st.yaw = FY3 - 0.15 + 0.42 * Math.sin(u * TAU * 4.5) * sh;
        st.eyes = 'closed'; st.mouth = 'frown'; st.y += hop(u, 0.2, 0.14);
        st.hands = [-1, 1].map(sd => { const r = W.restHand(st, p.peg, sd), c = W.local(st, -sd * 0.16, chest - 0.02 + sd * 0.05, 0.3); return mix3(r, c, k); });
        if (t >= tGlare) { const k2 = E.outBack(seg(t, tGlare, tGlare + 0.2), 2); st.yaw = angMix(st.yaw, yawTo(p.pos, at3(-3.2, 0.7)), 0.6 * k2); st.eyes = 'dot'; }
      }
      return st;
    }
    for (const p of OWN) W.person(p.peg, t => ownerSt(p, t), { a: A3 - 0.1, b: Z3 + 0.6, isl: 'market' });
    for (const p of NON) W.person(p.peg, t => nonSt(p, t), { a: A3 - 0.1, b: Z3 + 0.6, isl: 'market' });
    // owners' golden rings (the L2 look)
    for (const p of OWN) W.add({ a: p.tPop, b: Z3 + 0.6, isl: 'market', at: [p.pos[0], MY + 0.02, p.pos[2]], draw: () => {},
      ground: (g, t) => { const ko = sinkK(t, Z3), u = E.outBack(seg(t, p.tPop + 0.1, p.tPop + 0.3), 2.2) * ko, pg = 0.25 * pulse(t, tRaise, 0.3) + 0.2 * pulse(t, tUri, 0.25);
        if (u > 0.01 && I.groundCircle(g, p.pos[0], MY + 0.015, p.pos[2] + 0.05, (0.62 + pg) * u, 20)) { g.fillStyle = 'rgba(255,214,70,0.55)'; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.85)'; g.stroke(); } } });
    for (const p of OWN) W.burst({ t: p.tPop, at: [p.pos[0], MY + 0.02, p.pos[2]], kind: 'dust', n: 0, r: 0.5, isl: 'market' });
    for (const p of NON) W.burst({ t: p.tPop, at: [p.pos[0], MY + 0.02, p.pos[2]], kind: 'dust', n: 0, r: 0.5, isl: 'market' });

    // ---------------- the price towers: coins fall one per 1/8 beat and stack
    const tGlint7 = tPan + B / 2;
    function tower(base, lands, seed, glintT) {
      const r = S.rng(seed), spins = lands.map(() => r() * TAU), wob = lands.map(() => r() * TAU);
      W.add({ a: A3 - 0.1, b: Z3 + 0.6, isl: 'market', emit: (t, put) => {
        const ko = sinkK(t, Z3); if (ko < 0.01) return;
        const n = lands.filter(x => x <= t).length, tl = n ? lands[n - 1] : -9;
        const sq = 1 - 0.18 * Math.exp(-(t - tl) / 0.05) * Math.cos((t - tl) * 45) * (n ? 1 : 0);
        const R = COIN_R * ko, TH = COIN_TH * ko;
        put([base[0], base[1] + Math.max(0.3, n * TH * 0.5), base[2]], g => {
          for (let k = 0; k < n; k++) {
            const top = k === lands.length - 1, c = [base[0], base[1] + (k + 0.5) * TH * sq, base[2]];
            W.draw.coin(g, c, { r: R, th: TH * 0.84 * sq, n: [0, 1, 0], rot: spins[k], deep: COIN_DEEP, glint: top ? pulse(t, glintT, 0.14) + 0.8 * pulse(t, lands[k], 0.12) : 0, glintPos: seg(t, glintT - 0.05, glintT + 0.25) });
          }
          for (let k = 0; k < lands.length; k++) {
            const u = lands[k] - t; if (u <= 0 || u > 0.55) continue;
            const y = base[1] + (k + 0.5) * TH + 0.5 * 34 * u * u, a = u * 16 + wob[k];
            W.draw.coin(g, [base[0] + 0.15 * Math.sin(a) * u, y, base[2]], { r: R, th: TH * 0.84, n: I.norm([0.55 * Math.sin(a), 1, 0.55 * Math.cos(a)]), rot: spins[k], deep: COIN_DEEP });
          }
        }, g => W.shadow(g, base[0], base[1], base[2], R * 1.15, n ? 0.24 : 0));
      } });
      lands.forEach((tl, k) => { if (k === lands.length - 1) W.burst({ t: tl, at: [base[0], base[1] + lands.length * COIN_TH + 0.2, base[2]], kind: 'sparkle', n: 12, r: 1.3, isl: 'market' }); });
    }
    tower(TW7, c7, 71, tGlint7);
    tower(TW3, c3, 73, tGlare);

    // ---------------- price labels: letter cubes rising out of the floor in front of each tower (big digit)
    function priceRow(chars, sizes, uc, v, times, cols, yaw) {
      const gap = 0.06, w = sizes.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1); let u = uc - w / 2; const out = [];
      chars.forEach((ch, i) => { const c = u + sizes[i] / 2; u += sizes[i] + gap;
        out.push(...W.blocks({ text: ch, at: at3(c, v, 0), yaw, size: sizes[i], cols: [cols[i]], font: i === 1 ? '400 70px "Dela Gothic One"' : '400 62px "Dela Gothic One"',
          times: [times[i]], out: Z3 + 0.1, isl: 'market' })); });
      return out;
    }
    const row7 = priceRow(['約', '7', 'ド', 'ル'], [0.46, 0.92, 0.5, 0.5], -TU, 2.3, [tYaku7, t7, tDoru7, tDoru7 + B / 8], ['#FF9F45', '#FF5A5F', '#FFC23D', '#FFC23D'], mk.yaw + 5);
    const row3 = priceRow(['約', '3', 'ド', 'ル'], [0.46, 0.92, 0.5, 0.5], TU, 2.3, [tYaku3, t3, tDoru3, tDoru3 + B / 8], ['#5CC8FF', '#5B78FF', '#A68BFF', '#A68BFF'], mk.yaw - 5);

    // ---------------- stamps
    W.tag('売らない', { a: tUri, b: Z3 - 0.06, at: at3(-3.0, 0.65, 2.75), style: 'stamp', size: 64, col: '#FF4F5E', rot: -9 });
    W.tag('払わない', { a: tHara, b: Z3 - 0.06, at: at3(3.0, 0.65, 2.75), style: 'stamp', size: 64, col: '#4766E8', rot: 8 });

    // ---------------- the gap: a dashed line from the tall tower's top over the short tower, and a double arrow down to its top
    W.add({ a: tGap, b: Z3 + 0.5, layer: 'front', draw: (g, t) => {
      const u = t - tGap, ko = sinkK(t, Z3) * (1 - seg(t, Z3, Z3 + 0.2)); if (ko < 0.01) return;
      const k1 = E.outCubic(seg(u, 0, 0.16)), k2 = E.outBack(seg(u, 0.12, 0.3), 2);
      const AU = TU - COIN_R - 0.22, a = P(...at3(-TU + COIN_R * 0.95, TV, H7)), b = P(...at3(AU + 0.25, TV, H7)), top = P(...at3(AU, TV, H7)), bot = P(...at3(AU, TV, H3));
      const b3 = P(...at3(TU - COIN_R * 0.95, TV, H3));
      g.globalAlpha = ko; g.lineCap = 'round';
      const ex = lerp(a[0], b[0], k1), ey = lerp(a[1], b[1], k1);
      g.setLineDash([18, 13]); g.lineDashOffset = -u * 60;
      g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 13; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(ex, ey); g.stroke();
      g.strokeStyle = W.rgb(PAL.navy, 1, 1); g.lineWidth = 7; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(ex, ey); g.stroke();
      g.setLineDash([]);
      if (k2 > 0.01) {
        // short dashed tick at the short tower's top, then a double arrow spanning the gap
        g.setLineDash([12, 10]); g.strokeStyle = W.rgb(PAL.navy, 1, 1); g.lineWidth = 6;
        g.beginPath(); g.moveTo(bot[0], bot[1]); g.lineTo(lerp(bot[0], b3[0], clamp(k2)), lerp(bot[1], b3[1], clamp(k2))); g.stroke(); g.setLineDash([]);
        let dx = bot[0] - top[0], dy = bot[1] - top[1]; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
        const p0 = [top[0] + dx * 10, top[1] + dy * 10], p1 = [top[0] + dx * lerp(10, len - 8, k2), top[1] + dy * lerp(10, len - 8, k2)];
        const head = (p, s2) => { const fx = dx * s2, fy = dy * s2; g.beginPath(); g.moveTo(p[0] - fy * 17 - fx * 4, p[1] + fx * 17 - fy * 4); g.lineTo(p[0] + fx * 16, p[1] + fy * 16); g.lineTo(p[0] + fy * 17 - fx * 4, p[1] - fx * 17 - fy * 4); g.closePath(); };
        for (const [col, lw] of [['#FFFFFF', 22], ['#FF4F5E', 11]]) {
          g.strokeStyle = col; g.fillStyle = col; g.lineWidth = lw; g.lineJoin = 'round';
          g.beginPath(); g.moveTo(p0[0] + dx * 6, p0[1] + dy * 6); g.lineTo(p1[0] - dx * 6, p1[1] - dy * 6); g.stroke();
          head(p0, -1); g.stroke(); g.fill(); head(p1, 1); g.stroke(); g.fill();
        }
      }
    } });

    // ---------------- line 3 camera
    W.cam.key(A3, W.cam.frame(mk, { u: -1.7, v: 0.5, h: 1.2, dyaw: 16, pitch: 23, d: 10.8 }), 0.55, 'inOutCubic');
    W.cam.orbit(A3 + 0.55, c7[0] - 0.1, 6, 0.25);
    W.cam.key(c7[0] - 0.12, W.cam.frame(mk, { u: -1.95, v: 0.9, h: 1.25, dyaw: 7, pitch: 19, d: 10.4 }), t7 - c7[0] + 0.3, 'inOutSine');
    c7.forEach(tt => W.cam.punch(tt, 0.006, 0.05));
    W.cam.punch(t7, 0.03, 0.12);
    W.cam.shake(tUri, 9, 0.1, 0.008); W.cam.punch(tUri, 0.025, 0.1);
    W.cam.key(tPan, W.cam.frame(mk, { u: 0.8, v: 0.4, h: 1.3, dyaw: 4, pitch: 22, d: 11.6 }), 0.6, 'inOutCubic');
    W.cam.orbit(tPan + 0.6, tHara - 0.05, 5, 0.3);
    c3.forEach(tt => W.cam.punch(tt, 0.006, 0.05));
    W.cam.punch(t3, 0.025, 0.1);
    W.cam.shake(tHara, 9, 0.1, 0.008);
    W.cam.key(tHara + B / 4, W.cam.frame(mk, { u: -0.25, v: 0.5, h: 1.3, dyaw: 2, pitch: 26, d: 13.2 }), Math.min(0.42, Z3 - tHara - B / 4 - 0.02), 'outCubic');

    // ---------------- line 3 sound
    S.sfx('whoosh', A3, { dur: 0.55, pitch: 1, sub: true, gain: 1 });
    const POP3 = ['G5', 'B5', 'D6', 'G6'], POPN = ['D5', 'E5', 'G5', 'A5'];
    OWN.forEach((p, k) => S.sfx('bub', p.tPop, { note: POP3[k], gain: 0.5, pan: -0.4 }));
    S.sfx('lift', tRaise, { gain: 0.7, pan: -0.3 }); S.sfx('glow', tRaise, { gain: 0.45, pan: -0.3 });
    c7.forEach((tt, k) => S.sfx('price_tick', tt, { pitch: [0, 2, 4, 5, 7, 9, 11][k], gain: 0.9, pan: -0.25 }));
    S.sfx('coin_catch', t7, { gain: 0.7, pan: -0.2 }); S.sfx('sparkle', t7, { gain: 0.6, pan: -0.2 });
    row7.forEach((b, i) => S.sfx('block', b.t, { pitch: [0, 5, 3, 7][i], gain: i === 1 ? 1 : 0.75, pan: -0.3 + i * 0.08 }));
    S.sfx('stamp', tUri, { gain: 1, pan: -0.3 }); S.cue('hit', tUri, { vel: 0.7 });
    S.sfx('whoosh', tPan, { dur: 0.5, pitch: 3, gain: 0.55 });
    S.sfx('glint', tGlint7, { gain: 0.6, pan: -0.3 });
    NON.forEach((p, k) => S.sfx('bub', p.tPop, { note: POPN[k], gain: 0.45, pan: 0.4 }));
    S.sfx('glance', tLook, { pitch: -3, gain: 0.6, pan: 0.3 }); S.sfx('glance', tLook + 0.05, { pitch: -6, gain: 0.5, pan: 0.4 });
    c3.forEach((tt, k) => S.sfx('price_tick', tt, { pitch: [-5, -3, -1][k], gain: 0.9, pan: 0.25 }));
    S.sfx('coin_bounce', t3, { pitch: -5, gain: 0.6, pan: 0.2 }); S.sfx('sparkle', t3, { gain: 0.4, pan: 0.2 });
    row3.forEach((b, i) => S.sfx('block', b.t, { pitch: [-2, 3, 1, 5][i], gain: i === 1 ? 1 : 0.75, pan: 0.1 + i * 0.08 }));
    S.sfx('sel', tGap, { pitch: 2, gain: 0.7, pan: 0.1 }); S.sfx('swish', tGap + 0.12, { gain: 0.5 });
    S.sfx('stamp', tHara, { gain: 1, pan: 0.3 }); S.cue('hit', tHara, { vel: 0.6 });
    S.sfx('glance', tGlare, { pitch: 2, gain: 0.55, pan: -0.3 }); S.sfx('glance', tGlare + 0.03, { pitch: -1, gain: 0.55, pan: 0.3 });

    // =====================================================================================================================
    // LINE 4 — stage island: the mug on the turntable, ownership, tug of war
    // =====================================================================================================================
    const stg = W.ISL.stage, SY = stg.y, FY4 = stg.yaw * D2R, S4 = 1.2;
    const at4 = (u, v, h = 0) => W.loc(stg, u, v, h);
    const tSame = q(kwt(3, '同じ', 0, 0.02), 4);
    const tCup = Math.max(tSame + B / 2, q(kwt(3, 'カップ', 0, 0.1), 4));
    const tNanoni = Math.max(tCup + B / 2, q(kwt(3, 'なのに', 0, 0.2), 4));
    const tGrab = Math.max(tNanoni + B / 2, q(kwt(3, '自分', 0, 0.32), 4));
    const tTag = Math.max(tGrab + B / 2, q(kwt(3, '物', 0, 0.38), 4));
    const tInf = Math.max(tTag + B / 2, q(kwt(3, 'とたん', 0, 0.55), 4));
    const tReach = Math.max(tInf + B / 2, q(kwt(3, '手放す', 0, 0.65), 4));
    const tTug = tReach + B / 4;
    const tSon = Math.max(tTug + 3 * B / 4, q(kwt(3, '損', 0, 0.78), 4));
    const tFall = tSon + B / 4, tNo = tSon + B / 2;
    const tFeel = Math.max(tNo + B / 2, q(kwt(3, '感じる', 0, 0.86), 4));
    const PED = at4(0, -0.35, 0), PED_H = 0.95, PLATE_H = 0.14, MUG0 = 1.45, MUG1 = 2.05;
    const A_HOME = at4(-2.1, 0.35), A_GRAB = at4(-0.95, 0.3), A_HOLD = at4(-1.55, 0.45), A_TUG = at4(-1.95, 0.5);
    const B_HOME = at4(2.1, 0.35), B_TUG = at4(1.2, 0.5), B_FALL = at4(2.05, 0.75);
    const TUGC = at4(-0.38, 0.85, 0), dAB = I.norm([B_TUG[0] - A_TUG[0], 0, B_TUG[2] - A_TUG[2]]);
    const tAPop = A4 + 0.15, tBPop = A4 + 0.15 + B / 8;
    const spin = t => 140 * (t - A4);   // turntable (deg)
    const MUG_BRIGHT = [318, 314, 300];   // over-bright white: the stage is back-lit, keep the mug reading white
    const pegA = pegFrom(ownC, 2), pegB = pegFrom(nonC, 3);
    const add3 = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
    // tug oscillation (-1..1) between tTug and tSon: the mug and both bodies sway together, arms stay stretched
    const osc = t => t < tTug || t > tSon ? 0 : Math.sin((t - tTug) * TAU * 3.2) * (0.55 + 0.45 * seg(t, tTug, tSon));
    // body positions (no hands) — the mug is placed from these, then the hands from the mug
    function bodyA(t) {
      let pos = A_HOME;
      if (t >= tGrab - 0.3) pos = mix3(A_HOME, A_GRAB, E.inOutCubic(seg(t, tGrab - 0.3, tGrab - 0.03)));
      if (t >= tGrab + 0.06) pos = mix3(A_GRAB, A_HOLD, E.inOutCubic(seg(t, tGrab + 0.06, tGrab + 0.4)));
      if (t >= tReach) pos = mix3(A_HOLD, A_TUG, E.inOutCubic(seg(t, tReach, tTug)));
      if (t >= tTug) pos = add3(A_TUG, dAB, 0.14 * osc(t));
      if (t >= tSon) pos = mix3(A_TUG, A_HOLD, E.outCubic(seg(t, tSon, tSon + 0.3)));
      const yaw = t < tTag ? angMix(FY4, yawTo(pos, PED), 0.55) : angMix(FY4, yawTo(pos, bodyB(t)), t < tSon + 0.1 ? 0.55 : 0.2);
      return { pos, yaw };
    }
    function bodyB(t) {
      let pos = B_HOME;
      if (t >= tReach) pos = mix3(B_HOME, B_TUG, E.inOutCubic(seg(t, tReach, tTug)));
      if (t >= tTug) pos = add3(B_TUG, dAB, 0.14 * osc(t));
      if (t >= tSon) pos = mix3(B_TUG, B_FALL, E.outCubic(seg(t, tSon, tFall)));
      return pos;
    }
    const mugS = t => lerp(MUG0, MUG1, E.outElastic(seg(t, tInf, tInf + 0.55), 0.35)) * (1 + 0.04 * Math.sin(lp(t, 2)) * seg(t, tInf + 0.5, tInf + 0.8));
    function mugAt(t) {   // -> {base, s, yaw (deg), glow}
      const s = mugS(t), plate = [PED[0], SY + PED_H + PLATE_H, PED[2]];
      const onPlate = [plate[0], plate[1] + hop(t - tSame, 0.26, 0.35), plate[2]];
      const a = bodyA(t), aSt = { x: a.pos[0], y: SY, z: a.pos[2], yaw: a.yaw };
      const holdA = W.local(aSt, 0.4 + (s - MUG0) * 0.25, 0.14, 0.4 + (s - MUG0) * 0.1);   // low, at his side: his face stays visible
      const bp = bodyB(t);
      let base, yaw = stg.yaw + 90 + spin(t);
      const y0 = stg.yaw + 90 + spin(tGrab), toB = yawTo(holdA, bp) / D2R;
      if (t < tGrab) base = onPlate;
      else {
        const k = E.inOutCubic(seg(t, tGrab, tGrab + 0.32));
        base = mix3(onPlate, holdA, k); base[1] += hop(t - tGrab, 0.32, 0.25);
        yaw = y0 + W.wrap180(toB - y0) * E.outCubic(seg(t, tGrab, tGrab + 0.4));
        if (t >= tTug) { const tp = add3([TUGC[0], SY + 0.3, TUGC[2]], dAB, 0.3 * osc(t)); base = mix3(base, tp, E.outBack(seg(t, tTug, tTug + 0.12), 1.6)); base[1] += 0.05 * Math.sin((t - tTug) * 40) * (t < tSon ? 1 : 0); }
        if (t >= tSon) { const hug = W.local(aSt, 0.34 + (s - MUG0) * 0.2, 0.1, 0.42); base = mix3(base, hug, E.outBack(seg(t, tSon, tSon + 0.16), 1.6)); }
      }
      const glow = 0.25 * pulse(t, tSame, 0.2) + (t >= tTag ? 0.25 + 0.75 * pulse(t, tInf, 0.35) + 0.12 * Math.sin(lp(t, 2)) : 0) + 0.5 * pulse(t, tFeel, 0.3);
      return { base, s, yaw, glow };
    }
    const handleAt = m => { const R = 0.24 * m.s, hd = [Math.sin(m.yaw * D2R), 0, Math.cos(m.yaw * D2R)];
      return [m.base[0] + hd[0] * (R + 0.2 * m.s), m.base[1] + 0.46 * m.s * 0.52, m.base[2] + hd[2] * (R + 0.2 * m.s)]; };
    function stA(t) {
      if (t < tAPop) return null;
      const ko = sinkK(t, Z4); if (ko < 0.01) return null;
      const a = bodyA(t), st = popSt(t, tAPop, stg, a.pos, S4, ko, 0.2);
      st.yaw = a.yaw;
      st.y += steps(t, tGrab - 0.3, tGrab - 0.03, 2, 0.12) + steps(t, tGrab + 0.06, tGrab + 0.4, 2, 0.1);
      const m = mugAt(t), mc = [m.base[0], m.base[1] + 0.23 * m.s, m.base[2]], sv = sideV(st);
      if (t < tGrab - 0.3) {        // points at the mug on 同じ
        const k = E.outBack(seg(t, tSame, tSame + 0.15), 2) * (1 - seg(t, tNanoni, tNanoni + 0.15));
        if (k > 0.001) { const r = W.restHand(st, pegA, 1), c = W.local(st, 0.42, 1.25, 0.5); st.hands = [null, mix3(r, c, k)]; }
        st.eyes = t >= tNanoni ? 'dot' : 'happy'; st.look = 0.1;
        if (t >= tNanoni) st.yaw = angMix(st.yaw, yawTo(a.pos, bodyB(t)), 0.5 * E.outBack(seg(t, tNanoni, tNanoni + 0.15), 2));
      } else {
        const reach = E.outCubic(seg(t, tGrab - 0.25, tGrab));
        const hw = 0.24 * m.s + 0.07;
        const onMug = [-1, 1].map(sd => [mc[0] + sv[0] * sd * hw, mc[1] + 0.02, mc[2] + sv[2] * sd * hw]);
        st.hands = [-1, 1].map((sd, i) => t < tGrab ? mix3(W.restHand(st, pegA, sd), onMug[i], reach) : onMug[i]);
        st.eyes = t < tTag ? 'wide' : 'happy'; st.mouth = t < tTag ? 'o' : 'grin';
        if (t >= tInf) st.y += hop(t - tInf, 0.3, 0.25);
        if (t >= tReach && t < tTug) { st.eyes = 'wide'; st.mouth = 'o'; }
        if (t >= tTug && t < tSon) { const dB = I.norm([bodyB(t)[0] - a.pos[0], 0, bodyB(t)[2] - a.pos[2]]); st.lean = [-dB[0] * 0.3, -dB[2] * 0.3]; st.eyes = 'closed'; st.mouth = 'wavy'; st.q = 0.92; }
        if (t >= tSon) {
          const u = t - tSon; st.eyes = u < 0.15 ? 'closed' : 'happy'; st.mouth = u < 0.15 ? 'flat' : 'smile'; st.y += hop(u, 0.24, 0.18);
          st.yaw = angMix(st.yaw, FY4 - 0.35, E.outCubic(seg(t, tSon + 0.1, tSon + 0.4)));
          st.glow = 0.3 * pulse(t, tFeel, 0.3);
        }
      }
      return st;
    }
    function stB(t) {
      if (t < tBPop) return null;
      const ko = sinkK(t, Z4); if (ko < 0.01) return null;
      const bp = bodyB(t), st = popSt(t, tBPop, stg, bp, S4, ko, 0.7);
      const aPos = bodyA(t).pos;
      st.yaw = angMix(FY4, t < tGrab ? yawTo(bp, PED) : yawTo(bp, aPos), 0.55);
      st.y += steps(t, tReach, tTug, 2, 0.12);
      if (t < tGrab) {
        const k = E.outBack(seg(t, tSame + B / 8, tSame + B / 8 + 0.15), 2) * (1 - seg(t, tNanoni, tNanoni + 0.15));
        if (k > 0.001) { const r = W.restHand(st, pegB, -1), c = W.local(st, -0.42, 1.25, 0.5); st.hands = [mix3(r, c, k), null]; }
        st.eyes = t >= tNanoni ? 'dot' : 'happy'; st.look = 0.1;
        if (t >= tNanoni) st.yaw = angMix(st.yaw, yawTo(bp, aPos), 0.5 * E.outBack(seg(t, tNanoni, tNanoni + 0.15), 2));
      } else if (t < tReach) { st.eyes = t < tTag ? 'wide' : 'sad'; st.mouth = t < tTag ? 'o' : 'frown'; st.y += hop(t - tGrab, 0.2, 0.15); }
      else if (t < tSon) {
        const m = mugAt(t), hd = handleAt(m), sv = sideV(st), k = E.outCubic(seg(t, tReach + 0.05, tTug));
        st.hands = [-1, 1].map(sd => mix3(W.restHand(st, pegB, sd), [hd[0] + sv[0] * sd * 0.09, hd[1] + 0.03 * sd, hd[2] + sv[2] * sd * 0.09], k));
        st.eyes = t < tTug ? 'happy' : 'closed'; st.mouth = t < tTug ? 'grin' : 'wavy';
        if (t >= tTug) { const dA = I.norm([aPos[0] - bp[0], 0, aPos[2] - bp[2]]); st.lean = [-dA[0] * 0.32, -dA[2] * 0.32]; st.q = 0.92; }
      } else {                       // grip slips: flies back, lands on his bottom
        const u = t - tSon;
        st.y += hop(u, tFall - tSon, 0.35) - 0.16 * E.outBack(seg(t, tFall, tFall + 0.12), 2);
        st.q = t < tFall ? 1.08 : 1 - 0.3 * Math.exp(-(t - tFall) / 0.12) - 0.12;
        st.hands = [-1, 1].map(sd => W.local(st, sd * 0.5, 1.3 - 0.4 * seg(t, tFall, tFall + 0.3), 0.1));
        st.eyes = t < tFall + 0.35 ? 'dizzy' : 'sad'; st.spinT = u; st.mouth = t < tFall + 0.35 ? 'o' : 'frown';
        st.lean = [0, 0];
      }
      return st;
    }
    W.person(pegA, stA, { a: A4 - 0.1, b: Z4 + 0.6, isl: 'stage' });
    W.person(pegB, stB, { a: A4 - 0.1, b: Z4 + 0.6, isl: 'stage' });
    W.burst({ t: tAPop, at: [A_HOME[0], SY + 0.02, A_HOME[2]], kind: 'dust', n: 0, r: 0.6, isl: 'stage' });
    W.burst({ t: tBPop, at: [B_HOME[0], SY + 0.02, B_HOME[2]], kind: 'dust', n: 0, r: 0.6, isl: 'stage' });
    // owner ring under A from 自分の物
    W.add({ a: tTag, b: Z4 + 0.6, isl: 'stage', emit: (t, put) => { const a = bodyA(t).pos, ko = sinkK(t, Z4);
      put([a[0], SY + 0.02, a[2]], () => {}, g => { const u = E.outBack(seg(t, tTag, tTag + 0.2), 2.2) * ko, pg = 0.3 * pulse(t, tInf, 0.3);
        if (u > 0.01 && I.groundCircle(g, a[0], SY + 0.015, a[2] + 0.05, (0.78 + pg) * u, 22)) { g.fillStyle = 'rgba(255,214,70,0.55)'; g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.stroke(); } }); } });
    // pedestal + turntable + chase lights + spotlight (the light follows the mug)
    const LIGHT = at4(0, -0.6, 8.5);
    W.add({ a: A4 - 0.1, b: Z4 + 0.6, isl: 'stage', at: [PED[0], SY + 0.6, PED[2]],
      ground: (g, t) => { const ko = sinkK(t, Z4), m = mugAt(t), x = m.base[0], z = m.base[2], rr = 1.25 * ko;
        if (rr > 0.05 && I.groundCircle(g, x, SY + 0.01, z, rr, 26)) { const p = P(x, SY, z), R0 = 1.6 * p[3]; const rg = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], R0);
          rg.addColorStop(0, 'rgba(255,250,215,0.85)'); rg.addColorStop(1, 'rgba(255,250,215,0.15)'); g.fillStyle = rg; g.fill(); }
        W.shadow(g, PED[0], SY, PED[2], 0.95 * ko, 0.22); },
      draw: (g, t) => {
        const ko = sinkK(t, Z4); if (ko < 0.01) return;
        const r0 = 0.8 * ko, ph = spin(t) * D2R;
        W.draw.cyl(g, PED, { r: r0, h: PED_H * ko, n: 18, col: H('#FFF3DE'), top: H('#FFE7C2') });
        const band = [PED[0], SY + PED_H * ko * 0.55, PED[2]];
        W.draw.cyl(g, band, { r: r0 * 1.02, h: 0.16 * ko, n: 18, col: PAL.hero });
        const pl = [PED[0], SY + PED_H * ko, PED[2]];
        W.draw.cyl(g, pl, { r: 0.95 * ko, h: PLATE_H * ko, n: 20, col: PAL.lilac, top: H('#C9B8FF'), rot: ph });
        for (let i = 0; i < 12; i++) { const a = ph + i / 12 * TAU, bp = [PED[0] + Math.cos(a) * 0.95 * ko, SY + (PED_H + PLATE_H * 0.5) * ko, PED[2] + Math.sin(a) * 0.95 * ko];
          if (!I.facing([Math.cos(a), 0, Math.sin(a)], bp)) continue; const pp = P(...bp), on = (i + Math.floor(t * 8)) % 2 === 0;
          I.toonSphere(g, pp, 0.07 * ko * pp[3], on ? H('#FFF4B0') : H('#FFB84D'), 1, false);
          if (on) { g.beginPath(); g.arc(pp[0], pp[1], 0.16 * ko * pp[3], 0, TAU); g.fillStyle = 'rgba(255,240,170,0.35)'; g.fill(); } }
        // light beam
        const m = mugAt(t), fp = I.projPoly(I.circlePts(m.base[0], SY + 0.01, m.base[2], 1.25, 24)), lp0 = P(...LIGHT);
        if (fp.length > 2 && lp0[2] > 0.5) {
          let lo = fp[0], hi = fp[0]; for (const p of fp) { if (p[0] < lo[0]) lo = p; if (p[0] > hi[0]) hi = p; }
          const gr = g.createLinearGradient(0, lp0[1], 0, Math.max(lo[1], hi[1]));
          gr.addColorStop(0, 'rgba(255,252,225,0)'); gr.addColorStop(1, `rgba(255,252,225,${(0.32 * ko).toFixed(3)})`);
          g.beginPath(); g.moveTo(lp0[0] - 8, lp0[1]); g.lineTo(lp0[0] + 8, lp0[1]); g.lineTo(hi[0], hi[1]); g.lineTo(lo[0], lo[1]); g.closePath(); g.fillStyle = gr; g.fill();
        }
      } });
    // the mug (its own sorted piece: on the plate, in hands, in the tug)
    W.add({ a: A4 - 0.1, b: Z4 + 0.6, isl: 'stage', emit: (t, put) => {
      const ko = sinkK(t, Z4); if (ko < 0.01) return;
      const m = mugAt(t), c = [m.base[0], m.base[1] + 0.23 * m.s, m.base[2]];
      put(c, g => {
        W.draw.mug(g, m.base, { s: m.s * ko, yaw: m.yaw, glow: Math.min(1, m.glow), col: MUG_BRIGHT });
        if (t >= tTug && t < tSon) { const p = P(...c), k = 0.5 + 0.5 * Math.sin((t - tTug) * 50); g.strokeStyle = `rgba(255,255,255,${0.7 * k})`; g.lineWidth = 5; g.lineCap = 'round';
          for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(p[0] + sd * 0.75 * m.s * p[3] * 0.5, p[1] - 0.3 * p[3]); g.lineTo(p[0] + sd * 0.95 * m.s * p[3] * 0.5, p[1] - 0.45 * p[3]); g.stroke(); } }
      });
    } });
    W.burst({ t: tSame, at: [PED[0], SY + PED_H + PLATE_H + 0.9, PED[2]], kind: 'sparkle', n: 7, r: 0.9, isl: 'stage' });
    { const m = mugAt(tInf); W.burst({ t: tInf, at: [m.base[0], m.base[1] + 0.5, m.base[2]], kind: 'sparkle', n: 18, r: 1.8, isl: 'stage' }); }
    { const m = mugAt(tFeel); W.burst({ t: tFeel, at: [m.base[0], m.base[1] + 0.8, m.base[2]], kind: 'hearts', n: 6, r: 1.1, isl: 'stage' }); }
    W.burst({ t: tFall, at: [B_FALL[0], SY + 0.02, B_FALL[2]], kind: 'dust', n: 0, r: 0.8, isl: 'stage' });
    W.burst({ t: tFall, at: [B_FALL[0], SY + 1.6, B_FALL[2]], kind: 'stars', n: 5, r: 0.8, col: ['#FFD23F', '#FFFFFF'], isl: 'stage' });
    // 「自分の物」 name tag follows the mug
    W.tag('自分の物', { a: tTag, b: Z4 + 0.02, at: t => { const m = mugAt(t); return [m.base[0], m.base[1] + 0.46 * m.s + 0.35, m.base[2]]; }, style: 'pill', size: 50, bg: '#FFD23F', dy: -18, dx: 95 });
    // the refusal bubble: a big coral ✕ above the owner
    W.add({ a: tNo, b: Z4 + 0.6, isl: 'stage', emit: (t, put) => {
      const st = stA(t); if (!st) return;
      const dm = W.pegDims(st, pegA), sv = sideV(st), c = [st.x - sv[0] * 0.55, dm.head + 1.05, st.z - sv[2] * 0.55];
      const u = t - tNo, sc = E.outBack(seg(u, 0, 0.18), 2.6) * sinkK(t, Z4 - 0.1); if (sc < 0.01) return;
      put(c, g => { const p = P(...c), r = 0.5 * sc * p[3], wob = 0.2 * Math.exp(-u / 0.25) * Math.sin(u * 30), hp = P(st.x, dm.head + 0.35, st.z);
        g.save(); g.translate(p[0], p[1]); g.rotate(wob);
        const hx = hp[0] - p[0], hy = hp[1] - p[1], hm = Math.hypot(hx, hy) || 1, tx = hx / hm * r * 1.55, ty = hy / hm * r * 1.55, px = -hy / hm * r * 0.32, py = hx / hm * r * 0.32;
        g.beginPath(); g.moveTo(hx / hm * r * 0.7 + px, hy / hm * r * 0.7 + py); g.lineTo(tx, ty); g.lineTo(hx / hm * r * 0.7 - px, hy / hm * r * 0.7 - py); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = r * 0.12; g.strokeStyle = W.rgb(PAL.navy, 1, 1); g.stroke();
        g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.stroke();
        g.lineCap = 'round'; g.strokeStyle = '#FF4F5E'; g.lineWidth = r * 0.3;
        g.beginPath(); g.moveTo(-r * 0.45, -r * 0.45); g.lineTo(r * 0.45, r * 0.45); g.moveTo(r * 0.45, -r * 0.45); g.lineTo(-r * 0.45, r * 0.45); g.stroke();
        g.restore(); });
    } });

    // ---------------- line 4 camera
    W.cam.key(A4, W.cam.frame(stg, { u: 0, v: 0, h: 1.25, dyaw: -16, pitch: 21, d: 11.2 }), 0.55, 'inOutCubic');
    W.cam.orbit(A4 + 0.55, tGrab - 0.32, 10, 0.3);
    W.cam.punch(tSame, 0.02, 0.1);
    W.cam.key(tGrab - 0.32, W.cam.frame(stg, { u: -0.85, v: 0.25, h: 1.45, dyaw: 12, pitch: 13, d: 8.4 }), 0.5, 'inOutCubic');
    W.cam.orbit(tGrab + 0.2, tReach - 0.22, 6, 0.2);
    W.cam.punch(tTag, 0.02, 0.1); W.cam.punch(tInf, 0.05, 0.16);
    W.cam.key(tReach - 0.22, W.cam.frame(stg, { u: -0.3, v: 0.3, h: 1.35, dyaw: 2, pitch: 11, d: 9.2 }), 0.42, 'inOutCubic');
    W.cam.add(tTug, tSon, t => { const env = Math.sin(Math.PI * seg(t, tTug, tSon)); return { roll: 1.8 * Math.sin((t - tTug) * TAU * 3.2) * env, d: -0.4 * env }; });
    W.cam.shake(tSon, 15, 0.12, 0.02); W.cam.punch(tSon, 0.04, 0.12); W.cam.shake(tFall, 7, 0.08, 0.01);
    W.cam.key(tSon + 0.06, W.cam.frame(stg, { u: 0.2, v: 0.5, h: 1.3, dyaw: -3, pitch: 12, d: 9.8 }), 0.3, 'outCubic');   // both: the yank and the fall
    W.cam.key(tFeel - 0.15, W.cam.frame(stg, { u: -1.25, v: 0.6, h: 1.35, dyaw: -8, pitch: 14, d: 7.4 }), Math.min(0.5, Z4 - tFeel + 0.1), 'inOutCubic');   // push in on the owner
    W.cam.orbit(tFeel + 0.2, Z4 - 0.02, 5, 0.15);
    W.cam.punch(tFeel, 0.02, 0.12);

    // ---------------- line 4 sound
    S.sfx('whoosh', A4, { dur: 0.55, pitch: 2, sub: true, gain: 1 });
    S.sfx('bub', tAPop, { note: 'B5', gain: 0.5, pan: -0.3 }); S.sfx('bub', tBPop, { note: 'E5', gain: 0.5, pan: 0.3 });
    S.sfx('spin_up', A4 + 0.3, { gain: 0.35 });
    S.sfx('tuned_pop', tSame, { note: 'D6', gain: 0.6 }); S.sfx('sparkle', tSame, { gain: 0.4 });
    S.sfx('glint', tCup, { gain: 0.6 });
    S.sfx('glance', tNanoni, { pitch: 3, gain: 0.55, pan: -0.3 }); S.sfx('glance', tNanoni + 0.04, { pitch: 0, gain: 0.55, pan: 0.3 });
    S.sfx('step', tGrab - 0.3, { gain: 0.45, pan: -0.3 }); S.sfx('step', tGrab - 0.165, { gain: 0.45, pan: -0.2 });
    S.sfx('lift', tGrab, { gain: 0.8 }); S.sfx('swish', tGrab, { gain: 0.5 });
    S.sfx('flip_tag', tTag, { gain: 0.8 }); S.sfx('af_lock', tTag, { gain: 0.9 });
    S.sfx('inflate', tInf, { dur: 0.42, gain: 1 }); S.sfx('glow', tInf + 0.1, { gain: 0.7 });
    S.sfx('step', tReach, { gain: 0.45, pan: 0.3 }); S.sfx('step', tReach + B / 8, { gain: 0.45, pan: 0.2 });
    S.sfx('swish', tTug - 0.05, { gain: 0.5, pan: 0.2 });
    S.sfx('tug', tTug, { dur: tSon - tTug, gain: 1 });
    S.sfx('rubber_twang', tSon, { gain: 0.9 }); S.sfx('whoosh', tSon, { dur: 0.3, pitch: 6, gain: 0.5, pan: 0.3 });
    S.sfx('boing', tFall, { gain: 0.8, pan: 0.35 }); S.sfx('thud', tFall, { pitch: -3, gain: 0.6, pan: 0.35 });
    S.sfx('stamp', tNo, { gain: 0.75, pan: -0.25 });
    S.sfx('heart_pop', tFeel, { gain: 0.7, pan: -0.2 });

    // =====================================================================================================================
    // LINE 5 — scale island: card rain -> balance scale -> ×2
    // =====================================================================================================================
    const scl = W.ISL.scale, CY = scl.y, FY5 = scl.yaw * D2R;
    const at5 = (u, v, h = 0) => W.loc(scl, u, v, h);
    const SB = at5(0, -0.9, 0), SS = 1.3, VY5 = scl.yaw - 22;   // VY5: the 3/4 view the scale is shot from (失う pan nearer)
    const tRain0 = q(Math.max(A5 + 0.3, L[4].t0), 8);
    const tGather = Math.max(tRain0 + 6 * B / 4, q(kwt(4, 'まとめる', 0, 0.17), 4));
    const tScale = tGather + 3 * B / 4;
    const tW1 = Math.max(tScale + B / 2, q(kwt(4, '失う', 0, 0.38), 4));
    const tW2 = Math.max(tW1 + B / 2, q(kwt(4, '痛み', 0, 0.44), 4));
    const tW3 = Math.max(tW2 + B / 2, q(kwt(4, '得る', 0, 0.58), 4));
    const tJoy = Math.max(tW3 + B / 2, q(kwt(4, '喜び', 0, 0.63), 4));
    const tLoad = Math.max(tJoy + B / 2, q(kwt(4, 'およそ', 0, 0.78), 4));
    const tX2 = Math.max(tLoad + B / 2, q(kwt(4, '二倍', 0, 0.85), 4));
    // tilt targets: + = 失う side (side -1, screen-left) down
    const tCreak = Math.min(tLoad - B / 4, tJoy + B / 2);
    const TILT = [[tW1, 0.2, 'spring'], [tW2, 0.33, 'spring'], [tW3, 0.2, 'spring'], [tCreak, 0.26, 'spring'], [tLoad, 0.12, 'ease'], [tX2, 0.47, 'slam']];
    function tilt(t) {
      let v = 0.035 * Math.sin(lp(t, 1.0)) * (1 - seg(t, tW1 - 0.2, tW1)), prev = 0;
      for (const [tk, tg, kind] of TILT) { if (t < tk) break; const u = t - tk, d = tg - prev;
        if (kind === 'ease') v += d * E.inOutSine(u / (tX2 - tLoad));
        else if (kind === 'slam') v += d * (1 - Math.exp(-u / 0.06) * Math.cos(u * 30));
        else v += d * (1 - Math.exp(-u / 0.1) * Math.cos(u * 21));
        prev = tg; }
      return v;
    }
    const scaleS = t => SS * E.outBack(seg(t, tScale, tScale + 0.32), 2.2);
    cast.bigScale = { base: SB, s: SS, yaw: scl.yaw, tilt, until: Z5 + 0.6, tSlam: tX2 };
    // weights: two 「失う」 on the left pan (stacked), one 「得る」 on the right
    const WB = 0.98;
    const WTS = [{ pan: 0, lvl: 0, t: tW1, ch: '失う', col: H('#FF5A5F') }, { pan: 0, lvl: 1, t: tW2, ch: '失う', col: H('#FF5A5F') }, { pan: 1, lvl: 0, t: tW3, ch: '得る', col: H('#2FC79B') }];
    const wBlock = w => ({ ch: w.ch, b: WB, x: 0, z: 0, floor: null, col: w.col, font: '900 42px "M PLUS Rounded 1c"', ink: PAL.navy, dy: 55 });
    WTS.forEach(w => { w.blk = wBlock(w); });
    function weightY(w, t, panTop) {   // bottom y of a weight (falls from above, lands with a tiny bounce)
      const yLand = panTop + w.lvl * WB * 0.98;
      if (t >= w.t) return yLand + hop(t - w.t - 0.02, 0.16, 0.12) * (t > tX2 && w.pan === 1 ? 0 : 1) + (w.pan === 1 ? hop(t - tX2, 0.35, 0.6) : 0) + (w.pan === 0 ? hop(t - tX2 - w.lvl * 0.03, 0.18, 0.1 + 0.08 * w.lvl) : 0);
      const u = w.t - t; return yLand + 0.5 * 40 * u * u;
    }
    W.add({ a: A5 - 0.1, b: Z5 + 0.6, isl: 'scale', at: [SB[0], CY + 2.0, SB[2]],   // also gated by cast.bigScale.until (s678 takes over there)
      ground: (g, t) => { const s = scaleS(t), until = cast.bigScale.until; if (s > 0.02 && t <= until) W.shadow(g, SB[0], CY, SB[2], 1.6 * s / SS, 0.22 * (1 - seg(t, until - 0.4, until))); },
      draw: (g, t) => {
        const bs = cast.bigScale, until = bs.until; if (t > until) return;
        const s = scaleS(t); if (s < 0.02) return;
        const fade = 1 - seg(t, until - 0.4, until), tl = tilt(t);
        const drawIt = gg => W.draw.scale(gg, SB, { s, tilt: tl, yaw: scl.yaw, panDraw: (g2, i, pc) => {
          const top = pc[1] + 0.06 * s;
          for (const w of WTS) { if (w.pan !== i || t < w.t - 0.32) continue;
            w.blk.x = pc[0]; w.blk.z = pc[2]; const y = weightY(w, t, top);
            W.draw.block(g2, w.blk, { y, yaw: FY5 + (w.pan ? -0.12 : 0.12) + 0.08 * w.lvl, u: t - w.t }); }   // same yaw as s678's copy
        } });
        if (fade < 0.999) W.withAlpha(g, fade, drawIt); else drawIt(g);
      } });
    // study cards: rain, pile up, swirl into the scale
    const NC = 45, rc = S.rng(505);
    const CARDS = Array.from({ length: NC }, (_, i) => {
      const ang = rc() * TAU, rad = 0.5 + 2.9 * Math.sqrt(rc()), tl = tRain0 + Math.floor(i / 4) * B / 8 + rc() * 0.03;
      return { ang, rad, tl, ts: Math.max(A5 - 0.05, tl - 0.9), h0: 7 + rc() * 4, yaw0: rc() * 360, spinD: (rc() < 0.5 ? -1 : 1) * (360 + rc() * 360), ph: rc() * TAU,
        restYaw: rc() * 360, restP: -90 + (rc() - 0.5) * 24, restR: (rc() - 0.5) * 24, hl: 0.03 + 0.03 * (i % 7), col: [PAL.white, H('#FFF8EA'), H('#F3EFFF')][i % 3],
        ink: [PAL.lilac, PAL.hero, PAL.sky, PAL.mint, PAL.orange][i % 5], gd: (i % 12) * 0.012 };
    });
    const PIV_H = 2.6 * SS;
    W.add({ a: A5 - 0.1, b: tScale + 0.05, isl: 'scale', emit: (t, put) => {
      for (const c of CARDS) {
        if (t < c.ts) continue;
        let x, y, z, yaw, pitch, roll, sc = 1;
        const lx = SB[0] + Math.cos(c.ang) * c.rad, lz = SB[2] + Math.sin(c.ang) * c.rad;
        if (t < c.tl) {
          const u = (t - c.ts) / (c.tl - c.ts), e = 1 - Math.pow(1 - u, 1.6);
          x = lx + 0.35 * Math.sin(u * 7 + c.ph) * (1 - u); z = lz + 0.35 * Math.cos(u * 6 + c.ph) * (1 - u); y = CY + c.hl + c.h0 * (1 - e);
          yaw = c.yaw0 + c.spinD * u; pitch = -90 + 75 * Math.sin(u * 9 + c.ph) * (1 - u * 0.7); roll = 30 * Math.sin(u * 7 + c.ph);
        } else if (t < tGather + c.gd) {
          const u = t - c.tl; x = lx; z = lz; y = CY + c.hl + hop(u, 0.12, 0.08); yaw = c.restYaw; pitch = c.restP; roll = c.restR;
        } else {
          const u = E.inCubic(seg(t, tGather + c.gd, tScale - 0.02)), r = c.rad * (1 - u), a = c.ang + u * TAU * 1.2;
          x = SB[0] + Math.cos(a) * r; z = SB[2] + Math.sin(a) * r; y = CY + c.hl + u * PIV_H;
          yaw = c.restYaw + u * 540; pitch = lerp(c.restP, 0, u); roll = c.restR * (1 - u); sc = 1 - 0.75 * u;
          if (sc < 0.05) continue;
        }
        const pc = [x, y, z];
        put(pc, g => W.draw.card(g, pc, { w: 0.95 * sc, h: 1.22 * sc, yaw, pitch, roll, col: c.col, ink: c.ink }),
          t < c.tl ? g => W.shadow(g, x, CY, z, 0.32 * clamp(1 - (y - CY) / 8), 0.14) : null);
      }
    } });
    W.burst({ t: tScale, at: [SB[0], CY + PIV_H, SB[2]], kind: 'confetti', n: 26, r: 2.6, floor: CY, col: ['#FF5A5F', '#FFD23F', '#5CC8FF', '#A68BFF', '#2FC79B'], isl: 'scale' });
    W.burst({ t: tScale, at: [SB[0], CY + 0.2, SB[2]], kind: 'dust', n: 0, r: 1.6, isl: 'scale' });
    // landing puffs on the pans
    for (const w of WTS) { const gm = W.scaleGeom(SB, { s: SS, tilt: tilt(w.t + 0.02), yaw: scl.yaw }), pc = gm.pans[w.pan];
      W.burst({ t: w.t, at: [pc[0], pc[1] + 0.1 + w.lvl * WB, pc[2]], kind: 'poof', n: 7, r: 0.9, isl: 'scale' }); }
    { const gm = W.scaleGeom(SB, { s: SS, tilt: 0.2, yaw: scl.yaw }), pc = gm.pans[1];
      W.burst({ t: tJoy, at: [pc[0], pc[1] + 1.2, pc[2]], kind: 'sparkle', n: 9, r: 1.0, isl: 'scale' }); }
    { const gm = W.scaleGeom(SB, { s: SS, tilt: 0.47, yaw: scl.yaw }), pc = gm.pans[0];
      W.burst({ t: tX2, at: [pc[0], pc[1] + 0.4, pc[2]], kind: 'stars', n: 10, r: 2.2, col: ['#FFD23F', '#FF8CC6', '#FFFFFF'], isl: 'scale' });
      W.burst({ t: tX2, at: [SB[0], CY + 0.05, SB[2]], kind: 'dust', n: 0, r: 2.2, isl: 'scale' }); }
    // ×2
    W.text3d({ text: '×2', at: at5(-0.4, -0.6, 5.15), h: 1.75, yaw: VY5 + 4, a: tX2, b: Z5 + 0.5, rise: 'up', depth: 0.55, side: H('#E8435A'), side2: H('#FF8A7A'), isl: 'scale' });
    // ---------------- line 5 camera
    W.cam.key(A5, W.cam.frame(scl, { u: 0, v: 0.2, h: 0.4, dyaw: -26, pitch: 47, d: 11.5 }), 0.55, 'inOutCubic');
    W.cam.orbit(A5 + 0.55, tGather - B / 4, 8, 0.25);
    W.cam.key(tGather - B / 4, W.cam.frame(scl, { u: -0.2, v: -0.7, h: 2.35, dyaw: -24, pitch: 15, d: 12.6 }), 0.75, 'inOutCubic');
    W.cam.punch(tScale, 0.045, 0.14); W.cam.shake(tScale, 7, 0.08, 0.01);
    W.cam.orbit(tScale + 0.25, tLoad - 0.05, 5, 0.3);
    for (const w of WTS) { W.cam.punch(w.t, 0.022, 0.1); W.cam.shake(w.t, 6, 0.07, 0.008); }
    W.cam.key(tLoad, W.cam.frame(scl, { u: -0.6, v: -0.6, h: 2.9, dyaw: -18, pitch: 7, d: 11.4 }), tX2 - tLoad, 'inCubic');
    W.cam.shake(tX2, 22, 0.14, 0.025); W.cam.punch(tX2, 0.06, 0.16); W.flash(tX2, 0.32, 0.07);
    W.cam.orbit(tX2 + 0.12, Z5 - 0.02, 7, 0.2);

    // ---------------- line 5 sound + music
    S.sfx('whoosh', A5, { dur: 0.55, pitch: 3, sub: true, gain: 1 });
    S.sfx('card_rain', tRain0 - 0.3, { dur: tGather - tRain0 + 0.45, gain: 1 });
    for (let k = 0; k < 12; k += 2) S.sfx('card_flip_tick', tRain0 + k * B / 8, { gain: 0.35, pan: Math.sin(k) * 0.4 });
    S.sfx('spin_up', tGather, { gain: 0.6 }); S.sfx('whoosh', tGather + 0.1, { dur: tScale - tGather - 0.1, pitch: 4, reverse: true, gain: 0.5 });
    S.sfx('bloom', tScale, { gain: 0.9 }); S.sfx('thud', tScale, { pitch: -2, gain: 0.8 }); S.sfx('confetti_pop', tScale, { gain: 0.6 });
    S.sfx('block', tW1, { pitch: -5, gain: 1, pan: -0.35 }); S.sfx('thud', tW1, { pitch: -3, gain: 0.7, pan: -0.35 }); S.sfx('scale_tick', tW1 + 0.03, { pitch: 0, gain: 0.8, pan: -0.2 });
    S.sfx('block', tW2, { pitch: -7, gain: 1, pan: -0.35 }); S.sfx('thud', tW2, { pitch: -5, gain: 0.75, pan: -0.35 }); S.sfx('scale_tick', tW2 + 0.03, { pitch: -2, gain: 0.8, pan: -0.2 });
    S.sfx('block', tW3, { pitch: 4, gain: 0.9, pan: 0.35 }); S.sfx('scale_tick', tW3 + 0.03, { pitch: 3, gain: 0.8, pan: 0.2 });
    S.sfx('sparkle', tJoy, { gain: 0.6, pan: 0.35 });
    S.sfx('scale_tick', tCreak, { pitch: -4, gain: 0.8, pan: -0.2 }); W.cam.punch(tCreak, 0.012, 0.08);
    S.sfx('scale_tick', tLoad, { pitch: 7, gain: 0.7 }); S.sfx('swell', tLoad, { dur: tX2 - tLoad, gain: 0.6 });
    S.sfx('scale_slam', tX2, { gain: 1 }); S.sfx('impact_boom', tX2, { gain: 0.7 }); S.sfx('confetti_pop', tX2 + 0.02, { gain: 0.5 });
    S.cue('drop', tX2);
  },
});
