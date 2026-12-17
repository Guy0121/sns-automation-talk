// vox-loss s12 — lines 1-2 (framework builder). Every beat is derived from S.L / S.kw and snapped to the 120 BPM grid with S.q.
// L1 (whisper, plaza): a coin falls from the sky, the hero catches it, it sparkles and is gone (すぐ忘れる); his own coin slips, bounces,
//    rolls out through the gap in the fence and falls off the island (落とした); a giant ghost coin orbits his head while the sun and
//    moon wheel around him (何日も); he spins dizzy (頭から離れない).
// L2 (classroom island): whip, 20 students pop in row by row (アメリカの大学で), a drone drops a mug on every other student, one per
//    1/8 beat (半分の学生にだけ), the owners glow, everyone lifts their mug (マグカップを配った), 「実験」 blocks rise (実験があります).
// Also draws the loop pre-roll: the opening coin already falling during [D - 0.8, D].
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's12', lines: [1, 2],
  build(S, W) {
    const { E, clamp, lerp, seg, pulse, hop, P, TAU, PAL, lp, hex: H } = W;
    const I = W.ISO, D = S.D, B = S.B, L = S.L, q = S.q, kw = S.kw, ke = S.kwEnd;
    const END1 = L[1].t0 - 0.25, END2 = L[2].t0 - 0.25;
    const HERO = W.hero.peg, HS = HERO.s, plaza = W.ISL.plaza, cls = W.ISL.class;
    const norm = I.norm;

    // =========================================================== LINE 1 beats
    const tCatch = q(kw(0, '拾った') + 0.1, 4);
    const tForget = Math.max(tCatch + 0.5, q(kw(0, '忘れる'), 4));
    const tSlip = Math.max(tForget + 0.75, q(kw(0, '落とした'), 4));
    const tPocket = Math.max(tForget + 0.375, q(tSlip - 0.5, 4));
    const tB1 = tSlip + B / 2, tB2 = tB1 + B / 2, tEdge = tSlip + 2 * B;
    const tGhost = Math.max(tEdge + 0.125, q(kw(0, '何日'), 4));
    const tDizzy = Math.max(tGhost + 0.5, q(kw(0, '離れない'), 4));
    const tCycEnd = Math.max(tGhost + 0.75, q(L[0].t1 - 0.05, 4));
    const dims0 = W.pegDims({ y: 0, s: HS }, HERO), CHEST = dims0.chest, HEAD = dims0.head;

    // ---------------- the sky coin (also the loop pre-roll during [D - 0.8, D])
    const G_FALL = 16, CATCH = [0, CHEST + 0.22, 0.5];
    const coinFallY = tt => CATCH[1] + 0.5 * G_FALL * (tCatch - tt) * (tCatch - tt);
    // ---------------- the dropped coin: hand -> two bounces -> roll -> off the edge through the fence gap
    const H0 = [0.5, CHEST + 0.32, 0.3], GAP = plaza.gap.pt;
    const dir = norm([GAP[0] - H0[0], 0, GAP[2] - H0[2]]), dist = Math.hypot(GAP[0] - H0[0], GAP[2] - H0[2]);
    const perp = [dir[2], 0, -dir[0]], RC = 0.3;
    const dropS = t => { if (t < tB1) return 1.0 * seg(t, tSlip, tB1); if (t < tB2) return 1.0 + 2.2 * seg(t, tB1, tB2); if (t < tEdge) return 3.2 + (dist - 3.2) * seg(t, tB2, tEdge); return dist + 3.2 * (t - tEdge); };
    function dropState(t) {
      const s = dropS(t), x = H0[0] + dir[0] * s, z = H0[2] + dir[2] * s;
      let y, n, tumble = 0;
      if (t < tB1) { const T = tB1 - tSlip, v0 = (RC - H0[1] + 0.5 * 28 * T * T) / T, u = t - tSlip; y = H0[1] + v0 * u - 0.5 * 28 * u * u; tumble = u * 11; }
      else if (t < tB2) { y = RC + hop(t - tB1, tB2 - tB1, 0.6); tumble = (t - tB1) * 3; }
      else if (t < tEdge) { y = RC + hop(t - tB2, 0.16, 0.14); }
      else { const u = t - tEdge; y = RC - 0.5 * 13 * u * u; tumble = u * 7; }
      const w = t >= tB2 && t < tEdge ? 0.22 * Math.sin((t - tB2) * 34) * Math.exp(-(t - tB2) / 0.3) : 0;
      n = norm([perp[0] * Math.cos(tumble + w), Math.sin(tumble + w), perp[2] * Math.cos(tumble + w)]);
      return { c: [x, y, z], n, rot: s / RC };
    }

    // ---------------- hero override for line 1 (+ the start of L2 while the camera whips away)
    const ghostTheta = t => 0.8 + TAU * 1.25 * (t - tGhost);
    const camYawGhost = -20;
    W.hero.override(0, L[1].t0 + 0.5, (t, b) => {
      const st = Object.assign({}, b);
      st.mouth = 'smile';
      if (t < tPocket - 0.15) {                       // catch, sparkle, forget
        st.yaw = 0;
        const up = E.inOutCubic(seg(t, 0.12, tCatch - 0.04)), down = E.inOutCubic(seg(t, tForget + 0.06, tForget + 0.36)), k = up * (1 - down);
        st.look = 0.2 * up * (1 - seg(t, tCatch, tCatch + 0.18)) - 0.05 * k * seg(t, tCatch, tCatch + 0.2);
        if (k > 0.001) st.hands = [-1, 1].map(sd => { const r = W.restHand(st, HERO, sd), c = W.local(st, sd * 0.2, CHEST + 0.12, 0.44); return [lerp(r[0], c[0], k), lerp(r[1], c[1], k), lerp(r[2], c[2], k)]; });
        st.y += hop(t - tCatch, 0.34, 0.3);
        if (t > tCatch + 0.32 && t < tCatch + 0.5) st.q = 1 - 0.14 * Math.sin((t - tCatch - 0.32) / 0.18 * Math.PI);
        if (t >= tCatch - 0.02 && t < tForget) { st.eyes = 'happy'; st.mouth = 'grin'; }
        else if (t >= tForget) { st.eyes = t < tForget + 0.12 ? 'closed' : 'dot'; st.mouth = 'flat'; }
      } else if (t < tGhost - 0.1) {                  // own coin pops into his hand, slips, he reaches after it
        const k = E.outBack(seg(t, tPocket - 0.15, tPocket + 0.05), 1.6);
        const look = t < tSlip ? 0.35 * k : Math.atan2(dir[0], dir[2]) * E.inOutCubic(seg(t, tSlip, tSlip + 0.2));
        st.yaw = look;
        if (t < tSlip) { st.eyes = 'happy'; st.mouth = 'smile';
          const r = W.restHand(st, HERO, 1), c = [H0[0], H0[1] - 0.08, H0[2]]; st.hands = [null, [lerp(r[0], c[0], k), lerp(r[1], c[1], k), lerp(r[2], c[2], k)]]; }
        else { const u = E.outCubic(seg(t, tSlip, tSlip + 0.25));
          st.eyes = 'wide'; st.mouth = 'o';
          st.lean = [dir[0] * 0.32 * u, dir[2] * 0.32 * u];
          const reach = W.local(st, 0.28, CHEST + 0.05, 0.62 * u + 0.2), reach2 = W.local(st, -0.28, CHEST + 0.1, 0.55 * u + 0.15);
          st.hands = [reach2, reach];
          st.y += hop(t - tSlip, 0.22, 0.12); }
      } else {                                        // ghost coin + day/night wheel, then dizzy
        const th = ghostTheta(t);
        st.yaw = (camYawGhost * Math.PI / 180) + 0.55 * Math.sin(th) * (1 - seg(t, tDizzy - 0.05, tDizzy));
        st.eyes = 'sad'; st.mouth = 'frown';
        if (t >= tDizzy) {
          const u = t - tDizzy, env = 1 - seg(t, END1 + 0.15, L[1].t0 + 0.5);
          st.yaw = (camYawGhost * Math.PI / 180) + 4 * Math.PI * (1 - Math.exp(-u / 0.22));
          st.lean = [0.2 * Math.cos(u * 9) * env, 0.2 * Math.sin(u * 9) * env];
          st.eyes = env > 0.2 ? 'dizzy' : 'dot'; st.spinT = u; st.mouth = env > 0.2 ? 'wavy' : 'flat';
          st.y += hop(u, 0.2, 0.18);
        }
      }
      return st;
    });

    // ---------------- line 1 drawables (plaza)
    // the sky coin: falls (loop pre-roll + frame 0), lands in his hands, glints, then shrinks into a poof
    W.add({ a: -1, b: tForget + 0.3, isl: 'plaza', emit: (t, put) => {
      const st = W.hero.state(t);
      let c, sc = 1;
      if (t < tCatch) c = [CATCH[0], coinFallY(t), CATCH[2]];
      else { c = W.local(st, 0, CHEST + 0.22, 0.5); if (t > tForget) sc = 1 - E.inBack(seg(t, tForget, tForget + 0.22), 2.2); }
      if (sc <= 0.01) return;
      const spin = t < tCatch ? t * 9 : 0.25 * Math.sin((t - tCatch) * 7) * Math.exp(-(t - tCatch) / 0.5);
      put(c, g => { if (t >= tCatch && t < tForget) { const p = P(...c), rr = 0.9 * p[3]; const rg = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], rr);
          rg.addColorStop(0, `rgba(255,236,140,${0.55 * (0.6 + 0.4 * Math.sin((t - tCatch) * 12))})`); rg.addColorStop(1, 'rgba(255,236,140,0)'); g.fillStyle = rg; g.fillRect(p[0] - rr, p[1] - rr, rr * 2, rr * 2); }
        W.draw.coin(g, c, { r: 0.3 * sc, n: [Math.sin(spin), 0.12, Math.cos(spin)], glint: pulse(t, tCatch + 0.375, 0.12) + 0.6 * pulse(t, tCatch, 0.1), glintPos: seg(t, tCatch + 0.33, tCatch + 0.5) }); },
        t < tCatch ? g => W.shadow(g, c[0], 0, c[2], 0.3 * clamp(1 - (c[1] - CATCH[1]) / 6), 0.18) : null);
    } });
    W.add({ a: D - 0.85, b: D + 1, isl: 'plaza', emit: (t, put) => {                    // loop pre-roll of the same coin
      const c = [CATCH[0], coinFallY(t - D), CATCH[2]], spin = (t - D) * 9;
      put(c, g => W.draw.coin(g, c, { r: 0.3, n: [Math.sin(spin), 0.12, Math.cos(spin)] }));
    } });
    W.burst({ t: tCatch, at: [CATCH[0], CATCH[1] + 0.1, CATCH[2]], kind: 'sparkle', n: 16, r: 1.6, isl: 'plaza' });
    W.burst({ t: tCatch + 0.375, at: [CATCH[0] + 0.2, CATCH[1] + 0.35, CATCH[2] + 0.1], kind: 'sparkle', n: 5, r: 0.7, isl: 'plaza' });
    W.burst({ t: tForget + 0.12, at: [CATCH[0], CATCH[1] + 0.05, CATCH[2] + 0.05], kind: 'poof', n: 9, r: 0.8, isl: 'plaza' });
    // a little thought cloud with the coin that pops (すぐ忘れる)
    W.add({ a: tForget - 0.02, b: tForget + 0.45, isl: 'plaza', emit: (t, put) => {
      const u = t - tForget, sc = E.outBack(u / 0.12, 2.5) * (1 - seg(u, 0.22, 0.3)), c = [0.75, HEAD + 0.75 + u * 0.4, 0.2];
      if (sc <= 0.01) return;
      put(c, g => { const p = P(...c), r = 0.34 * sc * p[3]; g.fillStyle = 'rgba(255,255,255,0.95)';
        for (const [dx, dy, rr] of [[0, 0, 1], [-0.7, 0.15, 0.7], [0.7, 0.15, 0.72], [-0.3, -0.45, 0.7], [0.35, -0.42, 0.66]]) { g.beginPath(); g.arc(p[0] + dx * r, p[1] + dy * r, rr * r, 0, TAU); g.fill(); }
        for (const [dx, dy, rr] of [[-0.9, 1.3, 0.22], [-1.25, 1.75, 0.13]]) { g.beginPath(); g.arc(p[0] + dx * r, p[1] + dy * r, rr * r, 0, TAU); g.fill(); }
        g.beginPath(); g.arc(p[0], p[1], r * 0.42, 0, TAU); g.fillStyle = W.rgb(PAL.gold, 1, 1); g.fill(); g.lineWidth = r * 0.08; g.strokeStyle = W.rgb(PAL.goldDeep, 1, 1); g.stroke();
        if (u > 0.16) { g.strokeStyle = `rgba(35,35,74,${(1 - seg(u, 0.16, 0.3)).toFixed(3)})`; g.lineWidth = r * 0.13; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0] - r * 0.5, p[1] - r * 0.5); g.lineTo(p[0] + r * 0.5, p[1] + r * 0.5); g.stroke(); } });
    } });
    W.burst({ t: tForget + 0.26, at: [0.75, HEAD + 0.85, 0.2], kind: 'poof', n: 7, r: 0.6, isl: 'plaza' });
    // his own coin: pops into the hand, slips, bounces, rolls, falls off the edge into the sky below
    W.add({ a: tPocket - 0.15, b: tGhost + 1.2, emit: (t, put) => {
      if (t < tSlip) { const st = W.hero.state(t), hp = st.hands && st.hands[1]; if (!hp) return; const c = [hp[0] + 0.02, hp[1] + 0.2, hp[2] + 0.06], sc = E.outBack(seg(t, tPocket - 0.12, tPocket + 0.04), 2.4);
        if (sc < 0.01) return; put(c, g => W.draw.coin(g, c, { r: 0.24 * sc, n: [0.3, 0.15, 1], glint: pulse(t, tPocket + 0.2, 0.1), glintPos: seg(t, tPocket + 0.15, tPocket + 0.3) }), null, 'plaza'); return; }
      const ds = dropState(t), alpha = 1 - seg(t, tEdge + 0.9, tEdge + 1.3);
      put(ds.c, g => W.withAlpha(g, alpha, gg => W.draw.coin(gg, ds.c, { r: 0.24, n: ds.n, rot: ds.rot })), t < tEdge ? g => W.shadow(g, ds.c[0], 0, ds.c[2], 0.2 * clamp(1 - ds.c[1] / 2), 0.2) : null, t < tEdge + 0.15 ? 'plaza' : undefined);
      if (t > tB2 && t < tEdge) for (let k = 1; k <= 3; k++) { const d2 = dropState(t - k * 0.03); put(d2.c, g => W.withAlpha(g, 0.22 / k, gg => W.draw.coin(gg, d2.c, { r: 0.24, n: d2.n, rot: d2.rot })), null, 'plaza'); }
    } });
    W.burst({ t: tB1, at: [H0[0] + dir[0] * 1.0, 0.02, H0[2] + dir[2] * 1.0], kind: 'dust', n: 5, r: 0.7, isl: 'plaza' });
    W.burst({ t: tB2, at: [H0[0] + dir[0] * 3.2, 0.02, H0[2] + dir[2] * 3.2], kind: 'dust', n: 4, r: 0.55, isl: 'plaza' });
    W.burst({ t: tEdge, at: [GAP[0], 0.3, GAP[2]], kind: 'sparkle', n: 8, r: 0.9, isl: 'plaza' });
    // ghost coin orbiting his head (何日も頭から離れない), with afterimages
    W.add({ a: tGhost - 0.02, b: L[1].t0 + 0.6, isl: 'plaza', emit: (t, put) => {
      const appear = E.outElastic(seg(t, tGhost, tGhost + 0.5), 0.4) * (1 - E.inBack(seg(t, END1 + 0.15, L[1].t0 + 0.5), 1.8));
      if (appear <= 0.01) return;
      const st = W.hero.state(t), hd = st ? [st.x + (st.lean ? st.lean[0] : 0), HEAD + st.y, st.z + (st.lean ? st.lean[1] : 0)] : [0, HEAD, 0];
      const night = W.sky.night(t);
      for (let k = 3; k >= 0; k--) {
        const th = ghostTheta(t - k * 0.035), c = [hd[0] + Math.cos(th) * 1.3, hd[1] + 0.32 + 0.18 * Math.sin(2 * th), hd[2] + Math.sin(th) * 1.3];
        const cp = I.C.pos, n = norm([cp[0] - c[0], (cp[1] - c[1]) * 0.4, cp[2] - c[2]]), sp = 0.7 * Math.sin(th * 1.5), nn = [n[0] * Math.cos(sp) - n[2] * Math.sin(sp), n[1], n[0] * Math.sin(sp) + n[2] * Math.cos(sp)];
        put(c, g => {
          if (k === 0) { const p = P(...c), rr = 1.5 * appear * p[3]; const rg = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], rr);
            rg.addColorStop(0, `rgba(225,215,255,${(0.45 + 0.35 * night).toFixed(3)})`); rg.addColorStop(1, 'rgba(225,215,255,0)'); g.fillStyle = rg; g.fillRect(p[0] - rr, p[1] - rr, rr * 2, rr * 2); }
          W.withAlpha(g, (k === 0 ? 0.78 : 0.22 / k) * clamp(appear), gg => W.draw.coin(gg, c, { r: 0.55 * appear, n: nn, col: H('#F4EEFF'), deep: H('#B9A6F2'), hi: H('#FFFFFF') }));
        });
      }
    } });
    W.burst({ t: tGhost, at: [0, HEAD + 0.4, 0], kind: 'sparkle', n: 14, r: 2.0, col: ['#E7DEFF', '#FFFFFF', '#C9B8FF'], isl: 'plaza' });
    // dizzy stars around his head
    W.add({ a: tDizzy, b: L[1].t0 + 0.5, isl: 'plaza', emit: (t, put) => {
      const u = t - tDizzy, env = E.outBack(seg(u, 0, 0.2), 2) * (1 - seg(t, END1 + 0.1, L[1].t0 + 0.4)); if (env <= 0.01) return;
      const st = W.hero.state(t), hx = st.x + (st.lean ? st.lean[0] : 0), hz = st.z + (st.lean ? st.lean[1] : 0);
      for (let k = 0; k < 3; k++) { const a = u * 7 + k * TAU / 3, c = [hx + Math.cos(a) * 0.62, HEAD + st.y + 0.62, hz + Math.sin(a) * 0.62];
        put(c, g => { const p = P(...c); W.draw.star(g, p[0], p[1], 0.17 * env * p[3], a * 2, '#FFD23F', '#23234A', Math.max(2, 0.03 * p[3])); }); }
    } });
    // the sun and moon wheel round him: 3 days in a breath
    W.sky.cycle(tGhost, tCycEnd, 3);

    // ---------------- line 1 camera (whisper: slow, intimate)
    W.cam.orbit(0.05, tSlip - 0.05, 5, 0.4);
    W.cam.punch(tCatch, 0.035, 0.14);
    W.cam.key(tForget - 0.2, { d: 7.4, ty: 1.55, pitch: 10 }, 0.8, 'inOutSine');
    W.cam.key(tSlip - 0.05, { tx: H0[0] + dir[0] * 2.6, ty: 0.7, tz: H0[2] + dir[2] * 2.6, d: 10.5, pitch: 25 }, 0.6, 'inOutCubic');
    W.cam.key(tB2 - 0.05, { tx: GAP[0] + dir[0] * 0.5, ty: -0.9, tz: GAP[2] + dir[2] * 0.5, d: 7.6, pitch: 46 }, 0.5, 'inOutCubic');
    W.cam.key(tGhost - 0.14, { tx: 0, ty: 2.15, tz: 0, d: 7.4, pitch: 3, f: 1600, yaw: camYawGhost, roll: 0 }, 0.36, 'outExpo');
    W.cam.orbit(tGhost + 0.2, END1 - 0.02, 9, 0.3);
    W.cam.add(tDizzy, END1, t => { const u = t - tDizzy, env = Math.sin(Math.PI * seg(t, tDizzy, END1)); return { roll: 5 * Math.sin(u * 8) * env, d: -0.4 * env }; });
    W.focus(tSlip, tGhost - 0.1, t => { const p = P(...dropState(t).c); return { y: clamp(p[1], 700, 1300), half: 440 }; });

    // ---------------- line 1 sound
    S.sfx('coin_drop', D - 0.8, { dur: 0.8, f0: 2600, f1: 1500, gain: 0.8 });
    S.sfx('coin_drop', 0, { dur: tCatch, f0: 1500, f1: 1150, gain: 0.8 });
    S.sfx('coin_catch', tCatch, { gain: 1 });
    S.sfx('sparkle', tCatch, { gain: 0.8, pan: 0.1 });
    S.sfx('step', tCatch + 0.34, { gain: 0.6 });
    S.sfx('glint', tCatch + 0.375, { gain: 0.6, pan: 0.2 });
    S.sfx('coin_poof', tForget, { gain: 0.9 });
    S.sfx('bub', tForget + 0.26, { note: 'D6', gain: 0.5 });
    S.sfx('bub', tPocket - 0.06, { note: 'B5', gain: 0.8, pan: 0.2 });
    S.sfx('glint', tPocket + 0.2, { gain: 0.5, pan: 0.2 });
    S.sfx('coin_slip', tSlip, { gain: 0.9, pan: 0.15 });
    S.sfx('glance', tSlip + 0.04, { pitch: 7, gain: 0.8 });
    S.sfx('coin_bounce', tB1, { pitch: 0, gain: 1, pan: 0.25 });
    S.sfx('coin_bounce', tB2, { pitch: -3, gain: 0.8, pan: 0.35 });
    S.sfx('coin_roll', tB2, { dur: tEdge - tB2 + 0.05, gain: 0.8, pan: 0.4 });
    S.sfx('coin_fall_far', tEdge, { dur: 1.4, gain: 1, pan: 0.3 });
    S.sfx('whoosh', tGhost - 0.14, { dur: 0.36, pitch: 3, gain: 0.7 });
    S.sfx('ghost', tGhost, { gain: 1 });
    { // a soft chime each time the moon / the sun reaches the top of the wheel
      const inv = y => Math.acos(1 - 2 * y) / Math.PI;
      for (let k = 1; k <= 6; k++) { const t = tGhost + (tCycEnd - tGhost) * inv(k / 6); S.sfx('daynight', t, { night: k % 2, pitch: k, gain: 0.7, pan: Math.sin(k * 1.7) * 0.4 }); }
    }
    S.sfx('dizzy', tDizzy, { dur: Math.max(0.5, END1 - tDizzy + 0.3), gain: 0.9 });
    S.sfx('whoosh', tDizzy, { dur: 0.4, pitch: 6, gain: 0.5 });

    // =========================================================== LINE 2 beats
    const tPop0 = q(kw(1, 'アメリカ') + 0.04, 4);
    const tUni = Math.max(tPop0 + B / 2, q(kw(1, '大学'), 4));
    const tDrop0 = Math.max(tUni + B / 2, S.q(kw(1, '半分') + 0.04, 8));
    const tLift = Math.max(tDrop0 + 10 * B / 8 + B / 2, q(kw(1, 'マグカップ'), 4));
    const tGlow = Math.min(tLift - B / 2, Math.max(tDrop0 + 10 * B / 8 + 0.06, q(kw(1, 'だけ'), 4)));
    const tExp = Math.max(tLift + B / 2, q(kw(1, '実験'), 4));
    const seats = cls.seats;
    W.cast = W.cast || {};
    const students = seats.map((st, i) => ({ seat: st, i, peg: W.peg({ s: 0.82 }), owner: (st.row + st.col) % 2 === 0, tPop: tPop0 + (3 - st.row) * B / 4 + st.col * B / 16, ph: (i * 0.37) % 1 }));
    const snake = []; for (let r = 0; r < 4; r++) { const row = students.filter(s => s.seat.row === r).sort((a, b) => a.seat.col - b.seat.col); if (r % 2) row.reverse(); snake.push(...row.filter(s => s.owner)); }
    snake.forEach((s, k) => { s.k = k; s.tLand = tDrop0 + k * B / 8; s.tRel = s.tLand - 0.18; s.tLift = tLift + k * B / 16; s.mugYaw = 60 + ((k * 47) % 90); });
    for (const s of students) if (!s.owner) {      // the nearest owner (they look at that mug)
      let best = null, bd = 1e9; for (const o of snake) { const d = Math.hypot(o.seat.u - s.seat.u, o.seat.v - s.seat.v); if (d < bd) { bd = d; best = o; } } s.near = best; }
    W.cast.students = students; W.cast.owners = snake; W.cast.studentsUntil = END2 + 0.6; W.cast.mugTimes = { land: snake.map(s => s.tLand), lift: tLift, glow: tGlow };
    const DESK_TOP = 0.57;
    function studentState(s, t) {
      if (t < s.tPop || t > W.cast.studentsUntil) return null;
      const u = t - s.tPop, seat = s.seat;
      const st = { x: seat.p[0], y: cls.y + 0.03 * Math.sin(lp(t, 1.2) + s.ph * TAU) + hop(u, 0.28, 0.45), z: seat.p[2], floorY: cls.y, yaw: seat.yaw * Math.PI / 180, s: 0.82 * Math.max(0.001, E.outElastic(u / 0.5, 0.4)),
        q: u < 0.1 ? 1 + 0.4 * (1 - u / 0.1) : 1, eyes: 'dot', mouth: 'smile' };
      if (s.owner) {
        if (t >= s.tLand) { st.eyes = 'happy'; st.mouth = 'grin'; st.y += hop(t - s.tLand - 0.02, 0.24, 0.3); st.glow = 0.85 * pulse(t, s.tLand, 0.22) + 0.9 * pulse(t, tGlow, 0.3) + 0.22; }
        if (t >= s.tLift) { const k = E.outBack(seg(t, s.tLift, s.tLift + 0.22), 1.8), sd = s.seat.col < 2 ? 1 : -1, r = W.restHand(st, s.peg, sd), c = W.local(st, sd * 0.5, 1.12, 0.22);
          st.hands = sd > 0 ? [null, [lerp(r[0], c[0], k), lerp(r[1], c[1], k), lerp(r[2], c[2], k)]] : [[lerp(r[0], c[0], k), lerp(r[1], c[1], k), lerp(r[2], c[2], k)], null];
          st.y += hop(t - s.tLift - 0.05, 0.26, 0.22); }
      } else if (t >= tGlow) { st.sat = 1 - 0.55 * E.outCubic(seg(t, tGlow, tGlow + 0.2)); }
      if (!s.owner && t >= tGlow + B / 4) {
        const k = E.outBack(seg(t, tGlow + B / 4, tGlow + B / 4 + 0.16), 2), o = s.near.seat, ang = Math.atan2(o.p[0] - seat.p[0], o.p[2] - seat.p[2]);
        st.yaw = lerp(st.yaw, st.yaw + W.wrap180((ang - st.yaw) * 180 / Math.PI) * Math.PI / 180 * 0.8, k);
        st.eyes = 'sad'; st.mouth = 'frown'; st.lean = [Math.sin(ang) * 0.08 * k, Math.cos(ang) * 0.08 * k];
      }
      return st;
    }
    function mugPos(s, t) {   // where an owner's mug is (null before it is released)
      if (t < s.tRel) return null;
      const top = [s.seat.desk[0], cls.y + DESK_TOP, s.seat.desk[2]];
      if (t < s.tLand) { const u = (t - s.tRel) / (s.tLand - s.tRel); return { p: [top[0], top[1] + 2.1 * (1 - u * u), top[2]], sq: 1 }; }
      if (t < s.tLift) return { p: top, sq: 1 - 0.22 * Math.exp(-(t - s.tLand) / 0.05) * Math.cos((t - s.tLand) * 40) };
      const st = studentState(s, t); if (!st) return null;
      const sd = s.seat.col < 2 ? 1 : -1, hold = W.local(st, sd * 0.6, 1.0 + 0.12 * E.outBack(seg(t, s.tLift, s.tLift + 0.22), 1.8), 0.26), k = E.outCubic(seg(t, s.tLift, s.tLift + 0.2));
      return { p: [lerp(top[0], hold[0], k), lerp(top[1], hold[1], k), lerp(top[2], hold[2], k)], sq: 1, held: k > 0.5 };
    }
    for (const s of students) {
      W.person(s.peg, t => {
        const st = studentState(s, t); if (!st) return null;
        if (s.owner) { const m = mugPos(s, t); if (m && m.held) st.over = g => W.draw.mug(g, m.p, { s: 0.8, yaw: s.mugYaw }); }
        return st;
      }, { a: END1 - 0.1, b: END2 + 1.5, isl: 'class' });
      if (s.owner) W.add({ a: END1, b: END2 + 1.5, isl: 'class', emit: (t, put) => {
        if (t > W.cast.studentsUntil) return;
        const m = mugPos(s, t); if (!m || m.held) return;
        put([m.p[0], m.p[1] + 0.2, m.p[2] + 0], g => W.draw.mug(g, m.p, { s: 0.8 * (m.sq || 1), yaw: s.mugYaw, glow: 0.8 * pulse(t, s.tLand, 0.2) }),
          t < s.tLand ? g => W.shadow(g, m.p[0], cls.y + DESK_TOP, m.p[2], 0.2 * clamp((m.p[1] - cls.y - DESK_TOP) / 2 + 0.3), 0.2) : null);
      } });
      W.burst({ t: s.tPop, at: [s.seat.p[0], cls.y + 0.02, s.seat.p[2]], kind: 'dust', n: 0, r: 0.5, isl: 'class' });
      if (s.owner) W.add({ a: s.tLand, b: END2 + 1.5, isl: 'class', at: [s.seat.p[0], cls.y + 0.02, s.seat.p[2]], draw: () => {},
        ground: (g, t) => { if (t > W.cast.studentsUntil) return; const u = E.outBack(seg(t, s.tLand, s.tLand + 0.2), 2.2), pg = 0.25 * pulse(t, tGlow, 0.3);
          if (I.groundCircle(g, s.seat.p[0], cls.y + 0.015, s.seat.p[2] + 0.05, (0.62 + pg) * u, 20)) { g.fillStyle = 'rgba(255,214,70,0.55)'; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.85)'; g.stroke(); } } });
      if (s.owner) W.burst({ t: s.tLand, at: [s.seat.desk[0], cls.y + DESK_TOP + 0.3, s.seat.desk[2]], kind: 'sparkle', n: 6, r: 0.9, isl: 'class' });
    }
    // the drone: zips over the rows, releasing one mug per 1/8 beat
    const WAY = snake.map(s => ({ t: s.tRel, p: [s.seat.desk[0], cls.y + DESK_TOP + 2.0, s.seat.desk[2]] }));
    { const f = WAY[0], l = WAY[WAY.length - 1], a0 = W.loc(cls, -9, 2.6, 3.4), a1 = W.loc(cls, 9, -3.2, 3.6);
      WAY.unshift({ t: f.t - 0.45, p: a0 }); WAY.push({ t: l.t + 0.45, p: a1 }); }
    const droneAt = t => { let i = 0; while (i < WAY.length - 2 && WAY[i + 1].t <= t) i++; const A = WAY[i], Bq = WAY[i + 1], u = clamp((t - A.t) / (Bq.t - A.t));
      return [lerp(A.p[0], Bq.p[0], u), lerp(A.p[1], Bq.p[1], u) + 0.08 * Math.sin(t * 30), lerp(A.p[2], Bq.p[2], u)]; };
    W.add({ a: WAY[0].t, b: WAY[WAY.length - 1].t, isl: 'class', at: t => droneAt(t), draw: (g, t) => W.draw.drone(g, droneAt(t), { s: 1.7, yaw: cls.yaw }, t),
      ground: (g, t) => { const p = droneAt(t); W.shadow(g, p[0], cls.y, p[2], 0.75, 0.14); } });
    // 大学: sparkle over the flag; 実験: letter blocks rise in front of the class
    W.burst({ t: tUni, at: W.loc(cls, 0, -5.7, 5.0), kind: 'stars', n: 7, r: 1.6, col: ['#FFD23F', '#FF8CC6', '#5CC8FF'], isl: 'class' });
    const expBlocks = W.blocks({ text: '実験', at: W.loc(cls, -2.7, 4.9, 0), yaw: cls.yaw - 4, size: 1.3, gap: 0.14, cols: ['#5CC8FF', '#A68BFF'], font: '400 66px "Dela Gothic One"',
      times: [tExp, tExp + B / 4], out: END2 + 0.35, isl: 'class' });

    // ---------------- line 2 camera
    W.cam.key(END1, W.cam.frame('class', { dyaw: 24, pitch: 31, d: 18.5, h: 0.5, v: -0.4 }), 0.62, 'inOutCubic');
    W.cam.orbit(END1 + 0.62, tDrop0 - 0.3, 6, 0.3);
    W.cam.punch(tUni, 0.025, 0.12);
    W.cam.key(tDrop0 - 0.4, W.cam.frame('class', { dyaw: 6, pitch: 21, d: 13.2, h: 0.7, v: 0.5 }), 1.0, 'inOutSine');
    W.cam.orbit(tDrop0 - 0.4, tLift - 0.15, 9, 0.3);
    for (const s of snake) W.cam.punch(s.tLand, 0.006, 0.06);
    W.cam.punch(tGlow, 0.03, 0.12);
    { const c = W.loc(cls, -0.4, 2.1, 0.8);
      W.cam.key(tLift - 0.12, { tx: c[0], ty: c[1], tz: c[2], d: 7.6, pitch: 13, yaw: cls.yaw - 12, f: 1700 }, 0.55, 'outCubic'); }
    { const c = W.loc(cls, -2.1, 3.5, 1.0);
      W.cam.key(tExp - 0.16, { tx: c[0], ty: c[1], tz: c[2], d: 11.5, pitch: 17, yaw: cls.yaw + 4 }, 0.42, 'outCubic'); }
    W.cam.orbit(tExp + 0.3, END2 - 0.02, 7, 0.25);
    expBlocks.forEach(b => W.cam.punch(b.t, 0.03, 0.1));

    // ---------------- line 2 sound
    S.sfx('whoosh', END1, { dur: 0.6, pitch: 1, sub: true, gain: 1 });
    const POP = ['G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'A6', 'B6'];
    for (const s of students) S.sfx('bub', s.tPop, { note: POP[Math.min(7, (3 - s.seat.row) + (s.seat.col >> 1))], gain: 0.42, pan: (s.seat.col - 2) * 0.18 });
    S.sfx('app_ping', tUni, { gain: 0.8 });
    S.sfx('drone', WAY[0].t, { dur: WAY[WAY.length - 1].t - WAY[0].t, gain: 0.8 });
    const MUGN = ['G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'A6', 'B6', 'D7', 'E7'];
    snake.forEach((s, k) => S.sfx('mug_place', s.tLand, { note: MUGN[k % MUGN.length], gain: 0.85, pan: s.seat.u / 6 }));
    S.sfx('glow', tGlow, { gain: 0.9 });
    S.sfx('glance', tGlow + B / 4, { pitch: -2, gain: 0.6, pan: -0.3 }); S.sfx('glance', tGlow + B / 4 + 0.04, { pitch: -5, gain: 0.5, pan: 0.3 });
    S.sfx('lift', tLift, { gain: 0.9 });
    expBlocks.forEach((b, i) => S.sfx('block', b.t, { pitch: 2 + i * 3, gain: 1, pan: -0.25 + i * 0.2 }));
  },
});
