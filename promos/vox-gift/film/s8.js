// s8.js — line 8 of vox-gift (style E ミニチュア3D): the takeaway + the loop. 「だから、値段で迷ったら、想像してみて。それ、来週も使っていますか。」
// Home, the snowy night plaza. 値段で迷ったら: the hero weighs a tiny gold box against a plain kraft box, looking from one to the other (？).
// 想像してみて: eyes closed, a big thought bubble with next week's seven empty days. それ、来週も: the mug hops through the days and stamps every one while
// the gold box droops. 使っていますか: he looks straight at the viewer, the plain box pops open and the mug peeks out, glowing. Then everything poofs away;
// from D - 1.2 the hero is idle again and s1.js puts the opening picture back (config.js LOOP CONTRACT); the camera lands on CAM0 at D.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's8', lines: [8],
  build(S, W) {
    const N = 8, K = window.GIFTB;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W, H = W.hex, PAL = W.PAL, D2R = Math.PI / 180, TAU = W.TAU;
    const kw = (word, d) => W.kwOr(i, word, d), HERO = W.hero.peg, HS = HERO.s, dm = W.pegDims({ y: 0, s: HS }, HERO);

    // ------------------------------------------------------------------ beats
    const tBox = Math.max(q(A + 0.375, 4), q(L[i].t0, 4));                          // both boxes pop into his hands
    const tMayo = Math.max(tBox + B / 2, q(kw('値段', tBox + 0.5), 4));               // weighing
    const tImg = Math.max(tMayo + B, q(kw('想像', tMayo + 1), 4));                    // the bubble with next week
    const tSore = Math.max(tImg + B, q(kw('それ', tImg + 1), 4));                     // the mug drops in
    const tWk = Math.max(tSore + B / 4, q(kw('来週', tSore + 0.35), 4));               // stamps, one per 16th
    const tSt = [0, 1, 2, 3, 4, 5, 6].map(k => tWk + k * B / 4);
    const tUse = Math.max(tSt[4], q(kw('使って', tWk + 0.6), 4));                      // he looks at you, the plain box opens
    const tEnd = Math.min(q(D - 1.5, 4), Math.max(tUse + B, q(L[i].t1 + 0.85, 4)));  // poof
    const tBack = D - 1.2;                                                              // from here s1.js lifts the giant box again

    // ------------------------------------------------------------------ the hero
    const sway = t => { const u = (t - tMayo) / B; if (u < 0 || t > tImg) return 0; const n = Math.floor(u), f = E.inOutCubic(clamp((u - n) / 0.45)), v = m => m < 0 ? 0 : m % 2 ? 1 : -1; return lerp(v(n - 1), v(n), f) * (1 - E.inOutSine(seg(t, tImg - 0.15, tImg))); };
    const holdK = t => E.outBack(seg(t, tBox - 0.1, tBox + 0.15), 1.6) * (1 - E.inOutSine(seg(t, tEnd, tEnd + 0.3)));
    const handL = (st, t) => { const s = sway(t), dr = E.inOutSine(seg(t, tWk, tSt[6])) ; return W.local(st, -0.98, dm.chest + 0.22 - 0.3 * s - 0.55 * dr, 0.42); };          // gold: droops during the stamps
    const handR = (st, t) => { const s = sway(t), up = E.outBack(seg(t, tUse, tUse + 0.25), 1.6); return W.local(st, lerp(0.98, 1.08, up), dm.chest + 0.22 + 0.3 * s + 0.22 * up, lerp(0.42, 0.75, up)); };
    W.hero.override(A - 0.1, tBack, (t, b) => {
      const st = Object.assign({}, b), k = holdK(t), live = 1 - E.inOutSine(seg(t, tEnd, tBack - 0.05)), s = sway(t), cy = (W.cam.at(t).yaw) * D2R;
      const tc = E.inOutCubic(seg(t, tUse - 0.1, tUse + 0.12));
      st.yaw = K.aim(b.yaw, K.aim(b.yaw * 0.3 + 0.42 * s, cy, tc), live); st.lean = [0.1 * s * live, 0];
      st.y = b.y + (hop(t - tBox, 0.24, 0.14) + hop(t - tUse, 0.28, 0.24) + hop(t - tEnd, 0.24, 0.12)) * live;
      st.q = 1 - 0.05 * pulse(t, tBox, 0.12) * live;
      st.hands = [K.mix(W.restHand(st, HERO, -1), handL(st, t), k), K.mix(W.restHand(st, HERO, 1), handR(st, t), k)];
      if (t < tMayo) { st.eyes = 'wide'; st.mouth = 'smile'; }
      else if (t < tImg) { st.eyes = 'dot'; st.mouth = Math.abs(s) > 0.5 ? 'wavy' : 'flat'; }
      else if (t < tUse - 0.05) { st.eyes = 'closed'; st.mouth = 'smile'; }
      else if (t < tEnd) { st.eyes = t < tUse + 0.45 ? 'wide' : 'dot'; st.mouth = 'grin'; }
      else if (t < tBack - 0.2) { st.eyes = 'happy'; st.mouth = 'smile'; }
      return W.warm ? W.warm(st) : st; });

    // ------------------------------------------------------------------ the two boxes
    const gone = t => 1 - E.inBack(seg(t, tEnd, tEnd + 0.16), 1.6), popB = (t, d) => Math.max(0, E.outBack(seg(t, tBox + d, tBox + d + 0.22), 2.2) * gone(t));
    const heroSt = t => W.hero.state(t) || { x: 0, y: 0, z: 0, yaw: 0 };
    W.add({ a: tBox - 0.05, b: tEnd + 0.3, isl: 'plaza', at: t => { const h = handL(heroSt(t), t); return [h[0], h[1] + 0.3, h[2] + 0.35]; }, draw: (g, t) => { const h = handL(heroSt(t), t), k = popB(t, 0); if (k < 0.02) return; const dr = seg(t, tWk, tSt[6]);
      const sh = ((t - tBox) % 1.2) / 0.5; W.draw.gift(g, [h[0], h[1] + 0.06, h[2] + 0.05], { s: 0.62 * k, yaw: 18, roll: 0.1 * sway(t) + 0.22 * dr, col: H('#FFC838'), rib: H('#FF4F5E'), lit: 0.75, glow: 0.7 * (1 - dr), sat: 1 - 0.35 * dr, glint: dr < 0.1 && sh < 1 ? sh : -1 }); } });
    W.add({ a: tBox - 0.05, b: tEnd + 0.3, isl: 'plaza', at: t => { const h = handR(heroSt(t), t); return [h[0], h[1] + 0.3, h[2] + 0.35]; }, draw: (g, t) => { const h = handR(heroSt(t), t), k = popB(t, 0.0625), op = E.outBack(seg(t, tUse, tUse + 0.2), 1.4); if (k < 0.02) return; const b = [h[0], h[1] + 0.04, h[2] + 0.05];
      const s = 0.95 * k; if (op > 0.05) { const p = P(b[0], b[1] + 0.7, b[2]); W.glowAt(g, p, 1.15 * p[3], '255,236,140', 0.7 * clamp(op)); W.lit(0.85, () => K.mug(W, g, [b[0], b[1] + s * 0.34 + 0.42 * op * k, b[2] - 0.02], { s: 1.25 * k, yaw: 70 })); }
      W.draw.gift(g, b, { s, h: 0.74, yaw: -16, roll: 0.08 * sway(t) * (1 - clamp(op)), col: H('#D2AE86'), rib: H('#FFF3DC'), lit: 0.6, open: 0 , bow: op < 0.05, ...(op > 0.05 ? { h: 0.56 } : {}) }); } });
    S.sfx('bub', tBox, { note: 'D5', gain: 0.55, pan: -0.25 }); S.sfx('glint', tBox + 0.0625, { gain: 0.45, pan: -0.25 }); S.sfx('bub', tBox + 0.0625, { note: 'G5', gain: 0.5, pan: 0.25 });
    for (let t = tMayo, k = 0; t < tImg - 0.2; t += B, k++) { S.sfx('scale_tick', t + 0.0625, { pitch: k % 2 ? 3 : -2, gain: 0.55, pan: k % 2 ? 0.3 : -0.3 }); S.sfx('glance', t, { pitch: k % 2 ? 4 : 0, gain: 0.4 }); }
    W.beats.bubble({ a: tMayo + 0.125, b: tImg - 0.02, kind: '？', at: t => { const h = heroSt(t); return [h.x + 0.05, h.y + 3.15, h.z]; }, r: 0.36 });

    // ------------------------------------------------------------------ the thought bubble: next week's seven days, stamped by the mug
    const BC = t => { return [0.12, 4.12, 0.1]; };
    W.add({ a: tImg - 0.05, b: tEnd + 0.25, layer: 'front', draw: (g, t) => { const p = P(...BC(t)); if (p[2] < 0.5) return; const u = E.outBack(seg(t, tImg, tImg + 0.28), 1.8) * (1 - E.inBack(seg(t, tEnd - 0.06, tEnd + 0.1), 1.6)); if (u < 0.02) return;
      const k = p[3] * u, x = p[0], y = p[1] + 3 * Math.sin((t - tImg) * 2.6), hd = P(0.25, 2.62, 0.2); K.cloud(W, g, x, y, 2.55 * k, 0.8 * k, [hd[0] - x, (hd[1] - y) * 0.98]);
      const tw = 0.6 * k, th = 0.74 * k;
      for (let j = 0; j < 7; j++) { const pu = E.outBack(seg(t, tImg + 0.08 + j * 0.03, tImg + 0.26 + j * 0.03), 2), mk = E.outBack(seg(t, tSt[j], tSt[j] + 0.16), 2.8), lit = seg(t, tSt[j], tSt[j] + 0.06); if (pu < 0.02) continue;
        const cx = x + (j - 3) * 0.655 * k, cy = y + 0.12 * k - 0.1 * k * pulse(t, tSt[j], 0.1); g.save(); g.translate(cx, cy); g.scale(pu, pu); g.lineJoin = 'round'; g.beginPath(); g.roundRect(-tw / 2, -th / 2, tw, th, 0.09 * k); g.fillStyle = lit > 0.5 ? '#FFF3B8' : '#F4F1FF'; g.fill(); g.save(); g.clip(); g.fillStyle = j === 6 ? '#FF6B78' : j === 5 ? '#4FB4F2' : '#8C7BE8'; g.fillRect(-tw / 2, -th / 2, tw, th * 0.38); g.restore(); g.lineWidth = Math.max(3, 0.03 * k); g.strokeStyle = '#23234A'; g.stroke();
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${Math.round(0.24 * k)}px "Zen Maru Gothic"`; g.fillText(K.DAYS[j], 0, -th * 0.3); if (mk > 0.02) K.mugIcon(g, -0.02 * k, th * 0.2, 0.16 * k * mk); g.restore(); }
      // the header 「来週」 and the hopping mug
      const hu = E.outBack(seg(t, tWk - 0.05, tWk + 0.15), 2.2); if (hu > 0.02) { g.save(); g.translate(x - 1.62 * k, y - 0.66 * k); g.rotate(-0.06); g.scale(hu, hu); g.beginPath(); g.roundRect(-0.52 * k, -0.2 * k, 1.04 * k, 0.4 * k, 0.2 * k); g.fillStyle = '#FF4F5E'; g.fill(); g.lineWidth = Math.max(3, 0.035 * k); g.strokeStyle = '#23234A'; g.stroke(); g.fillStyle = '#fff'; g.font = `900 ${Math.round(0.29 * k)}px "Zen Maru Gothic"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('来週', 0, 0.015 * k); g.restore(); }
      if (t >= tSore - 0.1) { let mx, my; const y0 = y - 0.02 * k; if (t < tSt[0]) { const f = seg(t, tSore - 0.1, tSt[0]); mx = x - 3 * 0.655 * k; my = y0 - 1.15 * k * (1 - E.inQuad(f)); } else { let j = 0; while (j < 6 && t >= tSt[j + 1]) j++; const f = j < 6 ? clamp((t - tSt[j]) / (B / 4)) : 0, fin = j === 6 ? seg(t, tSt[6], tSt[6] + 0.3) : 0; mx = x + (j - 3 + f) * 0.655 * k; my = y0 - 4 * f * (1 - f) * 0.42 * k - 1.2 * k * E.inBack(fin, 1.2); if (fin >= 1) return; }
        const al = t < tSt[0] ? seg(t, tSore - 0.1, tSore) : 1 - seg(t, tSt[6] + 0.12, tSt[6] + 0.3); g.save(); g.globalAlpha = al; K.mugIcon(g, mx, my, 0.25 * k); g.restore(); } } });
    S.sfx('ghost', tImg, { gain: 0.45 }); S.sfx('mask_pop', tImg, { gain: 0.45 }); [0, 1, 2].forEach(k => S.sfx('sel', tImg + 0.125 * (k + 1), { pitch: 2 * k, gain: 0.3 }));
    S.sfx('coin_slip', tSore, { gain: 0.35 });
    tSt.forEach((t, k) => { S.sfx('mug_place', t, { note: ['G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'A6'][k], gain: 0.55, pan: (k - 3) * 0.1 }); W.cam.punch(t, 0.005, 0.06); });
    // 使っていますか: the look at you
    S.sfx('question_ping', tUse + 0.125, { gain: 0.65 }); S.sfx('mask_pop', tUse, { gain: 0.6, pan: 0.25 }); S.sfx('glow', tUse + 0.0625, { gain: 0.4 }); W.cam.punch(tUse, 0.02, 0.12);
    W.burst({ t: tUse, at: [0.9, 2.1, 1.0], kind: 'sparkle', n: 12, r: 1.3, isl: 'plaza' });
    W.beats.bubble({ a: tUse + 0.125, b: tEnd, kind: '？', at: t => { const h = heroSt(t); return [h.x - 1.05, h.y + 2.55, h.z + 0.3]; }, r: 0.38, sound: false });
    // poof: the plaza is his again
    S.sfx('coin_poof', tEnd, { gain: 0.5 }); for (const u of [-0.98, 0.75]) W.burst({ t: tEnd + 0.03, at: [u, 1.6, 0.6], kind: 'poof', n: 7, r: 0.8, isl: 'plaza' });

    // ------------------------------------------------------------------ camera: whip home, slow drift, a little closer for the question, CAM0 at D
    W.cam.key(A, { yaw: 9, pitch: 9, d: 11.4, f: 1750, tx: 0.05, ty: 2.75, tz: 0, roll: 0 }, 0.55, 'inOutCubic'); S.sfx('whoosh', A, { dur: 0.6, pitch: 0, sub: true, gain: 0.9 });
    W.cam.orbit(A + 0.6, D - 1.35, -4, 0.3);
    W.cam.key(tUse - 0.12, { d: 10.9 }, 0.4, 'outCubic');
    W.beats.home({ dur: 1.25 });
  },
});
