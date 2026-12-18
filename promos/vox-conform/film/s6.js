// s6.js — line 6 of vox-conform (builder B). Shared E engine (promos/studio/engine/e, API.md); film props: props.js; helpers: window.VCB (s5.js).
// 仲間外れになる怖さが、目に見える答えさえ、曲げてしまうのです。
//   A (whip) -> the tiny islet: four pegs chat in a cluster, the hero (double) stands at the edge facing them.
//   仲間外れ: a spotlight clunks on him and the world goes dark around him; the four turn their backs one per 16th.
//   怖さ: he shivers, sweat drops, the camera pushes in (heartbeat). 目に見える答え: the reference bar and bar C rise beside him,
//   a dashed line joins their tops; 答え: a check pops on it (they are equal — anyone can see it). 曲げて: bar C BENDS toward the
//   crowd (rubber creak), the line snaps red; しまうのです: he looks back at the crowd and nods along.
// Music (FILM.music): break on the line start (the fear), riser at the end into L7. Facts on screen: none.
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's6', lines: [6],
  build(S, W) {
    const w = W.win(6), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W, H = W.hex, V = window.VCB(W);
    const isl = W.ISL[w.isl], YR = isl.yaw * Math.PI / 180, Y = isl.y;
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);
    const kq = (word, fb, d = 4) => q(W.kwOr(i, word, fb), d);

    // ---------------------------------------------------------------- beats
    const tTurn = Math.max(A + 0.3, kq('仲間外れ', L[i].t0));           // spotlight + backs turned
    const tFear = Math.max(tTurn + 2 * B, kq('怖さ', tTurn + 0.9));      // shiver, push-in
    const tSee = Math.max(tFear + B, kq('目に見える', tFear + 0.85));    // the two bars rise
    const tAns = Math.max(tSee + B, kq('答え', tSee + 0.6));             // equal: dashed line + check
    const tBend = Math.max(tAns + B, kq('曲げて', tAns + 0.75));         // bar C bends toward the crowd
    const tShim = Math.max(tBend + B / 4, kq('しまう', tBend + 0.25));   // he nods along
    const NODS = [tShim, tShim + B];
    const OUT = Z + 0.6;

    // ---------------------------------------------------------------- people
    const HP = W.hero.peg, HS = 1.05, hB = at(-1.15, 0.5, 0);
    const G = [[1.4, 0.6], [0.55, 1.05], [0.8, -0.45], [1.75, -0.6]];   // (the islet's tree stands behind them, not behind the hero)
    const GCOL = ['#5CC8FF', '#A68BFF', '#7FD6C2', '#8FA8FF'].map(H);
    const grp = G.map(([u, v], k) => { const p = at(u, v, 0); return { k, p, peg: W.peg({ s: 0.8, body: GCOL[k] }), tT: tTurn + k * B / 4,
      yaw0: Math.atan2(hB[0] - p[0], hB[2] - p[2]) }; });
    const cen = at(1.1, 0.15, 0), away = (() => { const d = [cen[0] - hB[0], 0, cen[2] - hB[2]], m = Math.hypot(d[0], d[2]); return [d[0] / m - isl.F[0] * 0.8, 0, d[2] / m - isl.F[2] * 0.8]; })();
    grp.forEach(m => {
      const yawAway = Math.atan2(away[0], away[2]) + 0.25 * (m.k - 1.5);   // backs to the hero (and half to us): they face away from him
      W.person(m.peg, t => {
        const st = { x: m.p[0], y: Y + 0.02 * Math.sin(W.lp(t, 1.3) + m.k), z: m.p[2], floorY: Y, yaw: m.yaw0, s: 0.8, eyes: 'happy', mouth: 'smile' };
        const u = E.inOutCubic(seg(t, m.tT, m.tT + 0.22));
        st.yaw = m.yaw0 + W.wrap180((yawAway - m.yaw0) * 180 / Math.PI) * Math.PI / 180 * u;
        st.y += hop(t - m.tT, 0.22, 0.12);
        if (t >= m.tT + 0.1) { st.eyes = 'closed'; st.mouth = 'flat'; }
        return st;
      }, { a: A - 0.1, b: OUT, isl: w.isl });
    });
    const toGrp = Math.atan2(cen[0] - hB[0], cen[2] - hB[2]);
    const bars0 = at(-0.62, -0.85, 0), bars1 = at(-0.02, -0.85, 0), toBars = Math.atan2((bars0[0] + bars1[0]) / 2 - hB[0], (bars0[2] + bars1[2]) / 2 - hB[2]);
    const yawMix = (a, b, u) => a + W.wrap180((b - a) * 180 / Math.PI) * Math.PI / 180 * u;
    W.person(HP, t => {
      const st = { x: hB[0], y: Y + 0.02 * Math.sin(W.lp(t, 1.1)), z: hB[2], floorY: Y, yaw: YR, s: HS, eyes: 'dot', mouth: 'smile', eyeDrop: 0.1 };
      // where he looks: the group -> camera (fear) -> the bars -> back to the group
      let yw = yawMix(YR, toGrp, 0.75);
      yw = yawMix(yw, YR + 0.15, E.inOutSine(seg(t, tFear - 0.1, tFear + 0.2)));
      yw = yawMix(yw, toBars, E.inOutSine(seg(t, tSee, tSee + 0.25)));
      yw = yawMix(yw, toGrp, E.inOutSine(seg(t, tBend + 0.05, tBend + 0.35)));
      st.yaw = yw;
      if (t >= tTurn) { st.eyes = 'wide'; st.mouth = 'o'; st.y += hop(t - tTurn - 0.15, 0.2, 0.08); }
      const fear = seg(t, tFear, tFear + 0.15);
      if (fear > 0) { st.eyes = 'sad'; st.mouth = 'wavy'; st.q = 1 - 0.07 * fear; st.look = -0.1;
        const sh = 0.03 * fear * (1 - 0.6 * seg(t, tSee, tSee + 0.3)); st.x += sh * Math.sin(t * 61); st.z += sh * Math.cos(t * 53); }
      if (t >= tSee) { st.eyes = 'dot'; st.mouth = 'flat'; st.look = 0.04; }
      if (t >= tAns) { st.eyes = 'wide'; st.mouth = 'o'; }
      if (t >= tBend) { st.eyes = 'closed'; st.mouth = 'wavy'; st.look = -0.12; }
      W.nodSt(st, W.nodK(t, NODS, 0.45), 1.1);
      const sw = seg(t, tFear, tFear + 0.08) * (1 - seg(t, Z - 0.2, Z));
      if (sw > 0.01) st.over = g => { const dm = W.pegDims(st, HP), ln = st.lean || [0, 0], p = P(st.x + ln[0], dm.head, st.z + ln[1]); if (p[2] < 0.5) return;
        const R = dm.rh * p[3], slide = 0.5 * E.inQuad(((t - tFear) % 1.1) / 1.1);
        W.draw.sweat(g, p[0] - 0.98 * R, p[1] - 0.2 * R + slide * R, 0.065 * HS * p[3], { a: sw }); };
      return st;
    }, { a: A - 0.1, b: OUT, isl: w.isl });

    // ---------------------------------------------------------------- spotlight + darkness
    const spotA = t => E.outCubic(seg(t, tTurn, tTurn + 0.12)) * (1 - seg(t, Z, Z + 0.35));
    W.add({ a: tTurn - 0.02, b: OUT, isl: w.isl, at: hB, ground: (g, t) => {
      const a = spotA(t) * (0.85 + 0.15 * pulse(t, tTurn, 0.25)); if (a < 0.01) return;
      W.draw.spot(g, hB, { r: 0.95, a, top: [hB[0] - 0.6, Y + 9, hB[2] - 0.4] }); }, draw: () => {} });
    W.add({ a: tTurn - 0.02, b: OUT, layer: 'front', draw: (g, t) => {
      const a = 0.66 * E.outCubic(seg(t, tTurn, tTurn + 0.35)) * (1 - E.inCubic(seg(t, Z - 0.05, Z + 0.3))); if (a < 0.01) return;
      const c = at(-0.65, -0.15, 1.0), p = P(...c); if (p[2] < 0.5) return;
      V.dark(g, [p[0], p[1]], 1.15 * p[3], 3.1 * p[3], a);
    } });

    // ---------------------------------------------------------------- the visible answer: reference + C, equal -> C bends
    const BH = 1.5, BS = 1.0;
    const rise = (t, t0) => E.outBack(seg(t, t0, t0 + 0.3), 1.8);
    const bend = t => 0.78 * E.outBack(seg(t, tBend, tBend + 0.42), 1.5) + 0.24 * E.inOutSine(seg(t, tShim, tShim + 0.5)) + 0.05 * V.kick(t - tBend - 0.42, 0.25, 14);   // + = toward the crowd (right)
    const tipC = t => { const h = BH * BS * rise(t, tSee + B / 4), bd = bend(t); if (Math.abs(bd) < 0.002) return [bars1[0], bars1[1] + h, bars1[2]];
      const r = h / bd, R = isl.R; return [bars1[0] + R[0] * r * (1 - Math.cos(bd)), bars1[1] + r * Math.sin(bd), bars1[2] + R[2] * r * (1 - Math.cos(bd))]; };
    for (const [pt, t0, col, k] of [[bars0, tSee, V.REF, 0], [bars1, tSee + B / 4, V.BAR, 1]]) {
      W.add({ a: t0 - 0.02, b: OUT, isl: w.isl, at: [pt[0], pt[1] + 0.7, pt[2]], ground: (g, t) => W.shadow(g, pt[0], pt[1], pt[2], 0.3 * rise(t, t0), 0.2),
        draw: (g, t) => { const r = rise(t, t0); if (r < 0.01) return;
          W.draw.bar(g, pt, { h: BH * BS * r, w: 0.36, yaw: isl.yaw, col: k && t > tAns ? W.lerpC(V.BAR, V.GOOD, E.outCubic(seg(t, tAns, tAns + 0.2)) * (1 - seg(t, tBend, tBend + 0.3))) : col, bend: k ? bend(t) : 0 }); } });
      W.burst({ t: t0, at: pt, kind: 'dust', n: 1, r: 0.6, isl: w.isl });
    }
    // dashed line between the two tops (equal), a check on 答え; it snaps red when C bends
    W.add({ a: tAns - 0.02, b: OUT, layer: 'front', draw: (g, t) => {
      const a = P(...[bars0[0], bars0[1] + BH * BS + 0.12, bars0[2]]), b = P(...V.add3(tipC(t), [0, 1, 0], 0.12)); if (a[2] < 0.5 || b[2] < 0.5) return;
      const k = E.outCubic(seg(t, tAns, tAns + 0.18)), snap = seg(t, tBend + 0.08, tBend + 0.14), fade = 1 - seg(t, tBend + 0.3, tBend + 0.7);
      if (fade < 0.01) return;
      g.save(); g.lineCap = 'round'; g.setLineDash([0.09 * a[3], 0.09 * a[3]]);
      const mx = lerp(a[0], b[0], 0.5), my = lerp(a[1], b[1], 0.5);
      const seg2 = (x0, y0, x1, y1, col, lw) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = lw; g.strokeStyle = col; g.stroke(); };
      const col = snap > 0 ? `rgba(255,79,94,${fade.toFixed(3)})` : 'rgba(255,255,255,1)', lw = Math.max(3, 0.05 * a[3]);
      if (snap <= 0) seg2(a[0], a[1], lerp(a[0], b[0], k), lerp(a[1], b[1], k), col, lw);
      else { const gp = 0.12 * snap; seg2(a[0], a[1] + 8 * snap, lerp(a[0], mx, 1 - gp), lerp(a[1], my, 1 - gp) + 20 * snap, col, lw); seg2(lerp(b[0], mx, 1 - gp), lerp(b[1], my, 1 - gp) + 20 * snap, b[0], b[1] + 8 * snap, col, lw); }
      g.setLineDash([]);
      const ck = E.outBack(seg(t, tAns + 0.06, tAns + 0.26), 2.2) * (1 - E.inBack(seg(t, tBend, tBend + 0.18), 1.6));
      if (ck > 0.02 && W.draw.check) W.draw.check(g, mx, my - 0.42 * a[3], 0.3 * a[3] * ck, { k: E.outCubic(seg(t, tAns + 0.06, tAns + 0.3)) });
      g.restore();
    } });
    W.burst({ t: tAns + 0.08, at: at(-0.32, -0.85, BH + 0.4), kind: 'sparkle', n: 10, r: 0.9, isl: w.isl });

    // ---------------------------------------------------------------- camera
    W.cam.key(A, W.cam.frame(isl, { u: 0.0, v: 0.2, h: 1.1, dyaw: 8, pitch: 15, d: 8.8 }), 0.5, 'inOutCubic');
    W.cam.orbit(A + 0.5, tFear - 0.15, 3.5, 0.3);
    W.cam.key(tFear - 0.1, W.cam.frame(isl, { u: -0.95, v: 0.4, h: 1.3, dyaw: 14, pitch: 10, d: 6.2 }), 0.8, 'inOutSine');
    W.cam.orbit(tFear + 0.7, tSee - 0.1, -3, 0.2);
    W.cam.key(tSee - 0.05, W.cam.frame(isl, { u: -0.35, v: -0.1, h: 1.3, dyaw: 6, pitch: 13, d: 7.6 }), 0.55, 'inOutCubic');
    W.cam.orbit(tSee + 0.5, Z - 0.05, 3.5, 0.3);
    W.cam.punch(tTurn, 0.02, 0.12); W.cam.punch(tAns, 0.015, 0.1);
    W.cam.punch(tBend, 0.035, 0.14); W.cam.shake(tBend, 7, 0.1, 0.008);

    // ---------------------------------------------------------------- sound
    S.sfx('whoosh', A, { dur: 0.5, pitch: -1, sub: true, gain: 0.9 });
    S.sfx('spot_on', tTurn, { gain: 0.85 });
    grp.forEach(m => { S.sfx('swish', m.tT, { dur: 0.25, pitch: -2 - m.k, gain: 0.35, pan: -0.4 }); S.sfx('glance', m.tT + 0.05, { pitch: -2 - 2 * m.k, gain: 0.3, pan: -0.4 }); });
    S.sfx('heartbeat', tFear, { gain: 0.9 }); S.sfx('glass_plink', tFear + B / 2, { gain: 0.3, pan: 0.2 });
    S.sfx('wall_rise', tSee - 0.02, { gain: 0.45 }); S.sfx('wall_rise', tSee + B / 4 - 0.02, { gain: 0.4, pan: 0.2 });
    S.sfx('glass_ding', tAns, { gain: 0.55 }); S.sfx('sparkle', tAns + 0.06, { gain: 0.4 });
    S.sfx('tug', tBend, { dur: 0.6, gain: 0.8 }); S.sfx('rubber_twang', tBend + 0.02, { gain: 0.6 }); S.sfx('crack', tBend + 0.1, { gain: 0.45 });
    NODS.forEach((t, k) => S.sfx('nod', t, { pitch: -3 - 2 * k, gain: 0.7 }));
    S.sfx('deflate', tShim + 0.1, { gain: 0.35, pan: 0.2 });
  },
});
