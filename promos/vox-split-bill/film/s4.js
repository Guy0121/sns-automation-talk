// s4.js — line 4 of vox-split-bill: meaning. 「全員が少しずつ頼みすぎて、結局、全員の会計が上がったのです。」
// Stage island: a table, the six diners with their stacks from line 3. On 頼みすぎ each adds one more plate (one per 1/16) and sweats a little;
// on 会計が上がった a long receipt unrolls off the table front and runs toward the camera; when it lands all six hold their heads and a chunky red arrow pops up.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's4', lines: [4],
  build(S, W) {
    const N = 4;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const isl = W.ISL[w.isl];
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);

    const tPop = q(W.kwOr(i, '全員が', A + 0.3), 4), tToo = q(W.kwOr(i, '頼みすぎ', A + 1.2), 4), tKek = q(W.kwOr(i, '結局', A + 2.0), 4);
    const tAcc = q(W.kwOr(i, '会計', A + 2.7), 4), tUp = W.kwOr(i, '上がった', tAcc + 0.6), tLand = q(Math.max(tUp + 0.55, tAcc + 1.0), 4);
    const TH = 0.62, DU = 1.05, V = -0.85, S_PEG = 1.25, TB = at(0, 0.45, 0), BASE_N = [3, 5, 4, 6, 4, 5];   // stacks as they ended on line 3
    const dm = W.pegDims({ y: 0, s: S_PEG }, W.diners[0]), HEAD = dm.head, RH = dm.rh;

    // ---- camera: whip in on the table, a push for the plates, then tilt up/back to follow the receipt down to the floor
    W.cam.key(A, W.cam.frame(isl, { u: 0, v: 0.4, h: 2.9, dyaw: -12, pitch: 15, d: 12.6 }), 0.5, 'inOutCubic');
    S.sfx('whoosh', A, { dur: 0.5, pitch: 1, sub: true, gain: 0.9 });
    W.cam.orbit(A + 0.5, tAcc - 0.1, 4, 0.3);
    W.cam.key(tAcc - 0.25, { pitch: 27, d: 13.6, ty: isl.y + 1.6 }, 0.75, 'inOutCubic');
    W.cam.orbit(tAcc + 0.5, Z - 0.05, 3, 0.3);

    // ---- table + stacks (alive A - 0.1 .. Z + 0.6)
    const tIn = A + 0.1;
    const tPlate = j => tToo + j * B / 4;
    const tFirst = j => tPop + j * B / 4 + 0.12;
    W.add({ a: A - 0.1, b: Z + 0.6, isl: isl.name, at: at(0, 1.2, 0.4),
      ground: (g, t) => { const k = E.outCubic(seg(t, tIn, tIn + 0.3)); W.shadow(g, TB[0] + 0.2, TB[1], TB[2] + 0.2, 3.4 * k, 0.16 * k); },
      draw: (g, t) => { const k = E.outBack(seg(t, tIn, tIn + 0.35), 1.6); if (k < 0.01) return;
        W.draw.table(g, TB, { len: 6.8 * k, d: 1.5, h: TH, yaw: isl.yaw, col: W.hex('#FFF8EA'), hem: W.hex('#FFB13D'),
          onTop: g2 => { for (let j = 0; j < 6; j++) { const t0 = tFirst(j), kk = E.outBack(seg(t, t0, t0 + 0.2), 2.0); if (kk < 0.01) continue;
            const pp = at((j - 2.5) * DU, 0.45, 0), add = E.outBack(seg(t, tPlate(j), tPlate(j) + 0.12), 1.3);
            W.draw.plateStack(g2, [pp[0], isl.y + TH, pp[2]], { n: Math.max(0.01, (BASE_N[j] + add) * (kk > 0.99 ? 1 : kk)), r: 0.36, seed: j + 3 }); } } }); } });
    S.sfx('wall_rise', tIn, { gain: 0.4 });
    for (let j = 0; j < 6; j++) {
      const u = (j - 2.5) * DU;
      S.sfx('plate_clink', tFirst(j), { note: ['G6', 'A6', 'B6', 'D7', 'E7', 'G7'][j], gain: 0.4, pan: clamp(u / 6, -0.6, 0.6) });
      S.sfx('plate_clink', tPlate(j), { note: ['E7', 'D7', 'B6', 'A6', 'G6', 'E6'][j], gain: 0.8, pan: clamp(u / 6, -0.6, 0.6) });
    }
    S.sfx('glance', tToo - 0.12, { pitch: 2, gain: 0.3 });

    // ---- the receipt: unrolls off the table front on 会計が上がった, runs along the floor toward the camera
    const RLEN = 5.2, lenAt = t => RLEN * E.outBack(seg(t, tAcc, tLand), 1.0);
    W.add({ a: tAcc - 0.05, b: Z + 0.6, isl: isl.name, at: at(0, 2.2, 0.3),
      ground: (g, t) => { const l = lenAt(t); if (l > 0.1) W.shadow(g, TB[0] + 0.1, TB[1], at(0, 2.0 + l * 0.35, 0)[2] + 0.3, 1.2, 0.1); },
      draw: (g, t) => { const l = lenAt(t); if (l < 0.05) return;
        W.draw.receipt(g, at(0, 1.2, 0), { len: l, w: 2.0, hT: TH, yaw: isl.yaw, hot: seg(t, tLand - 0.3, tLand) }); } });
    S.sfx('receipt_print', tAcc, { dur: tLand - tAcc, gain: 1.0 });
    S.sfx('calendar_flip', tAcc + 0.05, { dur: Math.max(0.5, tLand - tAcc - 0.2), gain: 0.5 });
    for (let k = 0; k < 4; k++) S.sfx('price_tick', tAcc + (tLand - tAcc) * (k + 1) / 5, { pitch: 3 * k, gain: 0.5 });
    W.cam.punch(tAcc, 0.014, 0.1);

    // ---- the big red up arrow (optional label of the idea: everyone's bill goes up)
    const AP = at(0, -1.2, 3.4);
    W.add({ a: tLand - 0.05, b: Z + 0.6, isl: isl.name, at: AP,
      draw: (g, t) => { const k = E.outBack(seg(t, tLand + 0.08, tLand + 0.4), 2.2); if (k < 0.01) return;
        W.draw.bigArrow(g, [AP[0], AP[1] + 0.12 * Math.sin((t - tLand) * 6), AP[2]], { s: 1.4 * k, yaw: isl.yaw, col: W.hex('#FF5A5F'), side: W.hex('#B8323C') }); } });
    S.sfx('impact_small', tLand, { gain: 0.8 }); S.sfx('boing', tLand + 0.02, { gain: 0.5 });
    S.sfx('stamp', tLand + 0.1, { gain: 0.9 });
    W.beats.hit(tLand + 0.1, 2.2);
    S.sfx('buzzer_wrong', tLand + 0.45, { gain: 0.25 });

    // ---- the diners: pop in, sheepish sweat on 頼みすぎ, hands on heads when the receipt lands
    const row = W.dinerRow({ isl: w.isl, u0: 0, du: DU, v: V, s: S_PEG, t0: tPop, step: B / 4, a: tPop - 0.2, b: Z + 0.6,
      mood: (st, m, t) => {
        const tp = tPlate(m.j), shy = seg(t, tp, tp + 0.2) * (1 - seg(t, tAcc - 0.1, tAcc + 0.1)), sw = seg(t, tp + 0.1, tp + 0.6);
        st.look = -0.15;
        if (t > tp) { st.mouth = 'wavy'; st.eyes = 'dot'; }
        const kHold = E.outBack(seg(t, tLand + m.j * 0.03, tLand + m.j * 0.03 + 0.2), 1.8);
        if (kHold > 0.01) {
          st.mouth = 'o'; st.eyes = 'wide'; st.y += hop(t - (tLand + m.j * 0.03), 0.25, 0.22);
          const sd = W.local(st, -(RH * 1.25), HEAD * (st.s / S_PEG) + 0.1, 0), sd2 = W.local(st, RH * 1.25, HEAD * (st.s / S_PEG) + 0.1, 0);
          const r0 = W.restHand(st, m.peg, -1), r1 = W.restHand(st, m.peg, 1);
          st.hands = [[lerp(r0[0], sd[0], kHold), lerp(r0[1], sd[1], kHold), lerp(r0[2], sd[2], kHold)], [lerp(r1[0], sd2[0], kHold), lerp(r1[1], sd2[1], kHold), lerp(r1[2], sd2[2], kHold)]];
        }
        if (sw > 0 && !(kHold > 0.01)) st.over = g => { const hd = [st.x + RH * 0.9, st.y + HEAD * (st.s / S_PEG) + 0.05 - 0.4 * E.inQuad(clamp(sw)), st.z], p = P(...hd);
          if (p[2] > 0.5) W.draw.sweat(g, p[0], p[1], 0.14 * p[3] * E.outBack(clamp(sw * 3), 2) * (1 - seg(t, tAcc - 0.1, tAcc + 0.1)), { rot: 0.2 }); };
        return st; } });
    for (let j = 0; j < 6; j++) S.sfx('glance', tLand + j * 0.03, { pitch: -2 * j, gain: 0.2, pan: clamp((j - 2.5) * 0.2, -0.6, 0.6) });
    S.sfx('question_ping', tKek, { gain: 0.2 });
  },
});
