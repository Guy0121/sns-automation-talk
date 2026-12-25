// s4.js — line 4 of vox-gift (E ミニチュア3D). THE TWIST, the key picture of the film: the heart staircase slams flat under the hero's feet.
//   ところが → music stops, snap in on the hero on top, the block creaks · もらった人 → out again, new label 「もらった人の感謝」 · 感謝 → every stack is the same height
//   (clunk), he drops, boing; the old staircase stays as a dashed ghost · 値段 → the gifts still go from plain to gold · いなかった → a level line runs across.
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's4', lines: [4],
  build(S, W) {
    const w = W.win(4), { A, Z, i, t0 } = w, B = S.B, q = S.q, { E, clamp, lerp, seg, pulse, hop, P } = W, H = W.hex, isl = W.ISL.market, at = (u, v, h = 0) => W.loc(isl, u, v, h), YAW = isl.yaw, D2R = Math.PI / 180, CH = W.CHART;
    const tBut = q(t0, 8), tWho = q(W.kwOr(i, 'もらった人', t0 + 0.7), 4), tThx = q(W.kwOr(i, '感謝', t0 + 1.5), 4), tPrice = q(W.kwOr(i, '値段', t0 + 2.3), 4), tNot = q(W.kwOr(i, 'いなかった', t0 + 3.4), 4), tTie = q(W.kwOr(i, '結びついて', t0 + 2.9), 4), END = Z + 0.6;
    const { N, HB, DU, V0, FLAT } = CH, tF = CH.tFlat = tThx - 0.17, tClunk = tThx, SS = CH.heroS, top4 = at(CH.u(4), V0, 5 * HB);

    // ---------------------------------------------------------------- camera: whip in on the hero (silence), whip out with a full side swing, hold the flat chart
    W.cam.key(A, W.cam.frame(isl, { u: CH.u(4) - 0.1, v: V0, h: 5 * HB + 0.35, dyaw: 8, pitch: 6, d: 8.6 }), 0.34, 'inOutCubic'); S.sfx('whoosh', A, { dur: 0.35, pitch: 3, gain: 0.7 });
    W.cam.key(tWho - 0.1, W.cam.frame(isl, { u: 0, v: 0, h: 2.45, dyaw: -14, pitch: 15, d: 15.0 }), 0.42, 'inOutCubic'); S.sfx('whoosh', tWho - 0.1, { dur: 0.4, pitch: 1, gain: 0.7 });
    W.cam.key(tPrice - 0.1, W.cam.frame(isl, { u: 0, v: 0, h: 2.3, dyaw: -2, pitch: 15, d: 14.4 }), 1.2, 'inOutSine');
    W.cam.orbit(tClunk + 0.3, Z - 0.05, 5, 0.4); W.cam.orbit(A + 0.35, tWho - 0.12, 7, 0.15);

    // ところが: nothing moves but the creak
    S.sfx('record_stop', A + 0.02, { gain: 0.55 }); S.sfx('tug', tBut + 0.12, { dur: Math.max(0.3, tWho - tBut - 0.2), gain: 0.3 });
    W.beats.bubble({ a: tBut, b: tWho - 0.12, kind: '？', r: 0.3, at: at(CH.u(4) + 0.95, V0, 5 * HB + 2.0), sound: 'question_ping' });

    // ---------------------------------------------------------------- flat: clunk
    W.beats.say('もらった人の感謝', { a: tWho, b: Z - 0.06, at: () => at(-1.45, V0, 4.3), style: 'pill', size: 60, bg: '#8FDCFF' });
    S.sfx('trapdoor', tF, { gain: 0.6 }); S.sfx('clunk_flat', tClunk, { gain: 1 }); W.beats.hit(tClunk, 2.4);
    for (let k = 0; k < N; k++) W.burst({ t: tClunk, at: at(CH.u(k), V0 + 0.7, 0.05), kind: 'dust', n: 4, r: 1.0, isl: 'market' });
    // the blocks that used to be there: dashed outlines of the old steps above the flat line
    W.add({ a: tClunk, b: END, isl: 'market', at: at(CH.u(4), V0 - 0.75, 3), draw: (g, t) => { const a = seg(t, tClunk + 0.12, tClunk + 0.4), f = V0 - 0.55, up = [];
      for (let k = FLAT; k < N; k++) for (let j = FLAT; j < CH.up[k]; j++) up.push([[k, j], [k + 1, j], [k + 1, j + 1], [k, j + 1]].map(([x, y]) => P(...at((x - N / 2) * DU, f, y * HB))));
      g.lineJoin = 'round'; for (const sp of up) { g.beginPath(); sp.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = `rgba(255,134,174,${0.28 * a})`; g.fill(); g.setLineDash([18, 15]); g.lineWidth = 9; g.strokeStyle = `rgba(35,35,74,${0.4 * a})`; g.stroke(); g.lineWidth = 5; g.strokeStyle = `rgba(255,255,255,${a})`; g.stroke(); g.setLineDash([]); } } });
    // 値段: the gifts bounce from plain to gold; every heart stack answers with the same little nothing
    for (let k = 0; k < N; k++) { const t = tPrice + k * B / 4; CH.boxPulse.push([t, k]); S.sfx('mallet', t, { note: ['G5', 'A5', 'B5', 'D6', 'G6'][k], gain: 0.42, pan: -0.4 + 0.2 * k }); }
    // いなかった: a level line runs along the tops
    W.add({ a: tNot, b: END, layer: 'front', draw: (g, t) => { const k = E.inOutCubic(seg(t, tNot, tNot + 0.45)), y = FLAT * HB + 0.0, f = V0 + 0.6, a = P(...at(-3.45, f, y)), b = P(...at(lerp(-3.45, 3.45, k), f, y)); if (k < 0.01) return; g.lineCap = 'round';
      for (const [lw, c] of [[26, '#23234A'], [14, '#FFD23F']]) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); } } });
    S.sfx('swish', tNot, { gain: 0.5, pitch: 3 }); S.sfx('ding', tNot + 0.45, { gain: 0.5 }); W.cam.punch(tNot + 0.45, 0.012, 0.1);

    // ---------------------------------------------------------------- receivers: they pop up on the stacks, all equally happy, all at the same height
    const LK = [{ body: H('#5CC8FF'), style: 1, hair: H('#8A4F2A') }, { body: H('#2FC79B'), style: 1, hair: H('#3A2A50') }, { body: H('#A68BFF'), style: 3, cap: H('#FF9F45') }, { body: H('#4FD1D9'), style: 1, hair: H('#B5651D') }], tP = q(tClunk + 0.45, 4);
    LK.forEach((lk, k) => { const tp = tP + k * B / 4, s = 0.82; if (tp > tTie + 0.6) return; W.person(W.peg(Object.assign({ s }, lk)), t => { if (t < tp) return null; const c = CH.top(k, t), n = Math.max(0, hop(t - CH.boxPulse[k][0], 0.22, 0.12));
      return { x: c[0], y: c[1] + hop(t - tp, 0.26, 0.5) + n, z: c[2], floorY: c[1], yaw: YAW * D2R, s: s * Math.max(0.02, E.outElastic(seg(t, tp, tp + 0.5), 0.42)), eyes: 'happy', mouth: 'smile' }; }, { a: tp, b: END, isl: 'market', shadow: false });
      S.sfx('bub', tp, { note: 'D6', gain: 0.35, pan: -0.4 + 0.2 * k }); });

    // ---------------------------------------------------------------- the hero: frozen cheer → '?' → the floor goes → boing → dazed look at the camera
    const pg = W.hero.peg, dm = W.pegDims({ y: 0, s: SS }, pg), hF = FLAT * HB, tLand = tClunk + 0.32;
    W.heroOn('market', A, END, (t, base) => { const c = at(CH.u(4), V0, 0), fall = seg(t, tF + 0.1, tLand), st = Object.assign({}, base, { s: SS, x: c[0], z: c[2], yaw: YAW * D2R + 0.1, floorY: isl.y + CH.h(4, t) });
      let y = CH.h(4, t); if (t >= tF) { const y0 = 5 * HB; y = t < tLand ? lerp(y0 + 0.25 * Math.sin(Math.PI * clamp(fall * 1.6)), hF, E.inQuad(fall)) : hF + hop(t - tLand, 0.3, 0.75) + hop(t - tLand - 0.3, 0.2, 0.25); }
      st.y = isl.y + y; const u = t - tLand; st.q = t > tLand ? 1 - 0.3 * Math.exp(-u / 0.09) + 0.12 * Math.exp(-u / 0.25) * Math.sin(u * 25) : t > tF ? 1.12 : 1;
      const wob = t > tBut && t < tF ? 0.05 * Math.sin((t - tBut) * 34) * seg(t, tBut + 0.1, tF) : 0; st.lean = [wob, 0];
      const up = t < tBut ? 1 : t < tF ? lerp(1, 0.75, E.outCubic(seg(t, tBut, tBut + 0.2))) : t < tLand ? 1.15 : lerp(1.15, 0, E.inOutCubic(seg(t, tLand, tLand + 0.35)));
      const sr = E.outBack(seg(t, tNot + 0.1, tNot + 0.3), 2);
      st.hands = [-1, 1].map(sd => { const r = W.restHand(st, pg, sd), a = W.local(st, sd * 0.5 * SS, dm.head + 0.55 + (t > tF && t < tLand ? 0.12 * Math.sin(t * 50 + sd) : 0), 0.08), b = W.local(st, sd * 0.68 * SS, dm.chest + 0.1, 0.25); return [0, 1, 2].map(j => lerp(lerp(r[j], a[j], up), b[j], sr)); });
      if (t < tBut) { st.eyes = 'happy'; st.mouth = 'grin'; } else if (t < tF) { st.eyes = 'wide'; st.mouth = 'flat'; } else if (t < tLand + 0.3) { st.eyes = 'wide'; st.mouth = 'o'; } else if (t < tNot) { st.eyes = 'dizzy'; st.mouth = 'wavy'; st.spinT = t; } else { st.eyes = 'dot'; st.mouth = 'flat'; }
      return st; });
    S.sfx('boing', tLand, { gain: 0.8 }); S.sfx('dizzy', tLand + 0.35, { dur: 0.7, gain: 0.35 }); W.cam.shake(tLand, 7, 0.09, 0.004);
    W.burst({ t: tLand, at: at(CH.u(4), V0, hF + 0.1), kind: 'stars', n: 6, r: 1.1, floor: -1, isl: 'market' });
  },
});
