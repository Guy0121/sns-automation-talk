// s8.js — line 8 of vox-sunk (style E ミニチュア3D): the takeaway + the loop. 「だから迷ったら聞いてみて。今日が初めてでも、お金を払ってこれをやりますか。」
// Plaza (home). The camera whips home and frames the hero beside the buffet counter. 迷ったら: he reaches for ONE more plate again (the stack loses one,
// a ？ pops up). 聞いてみて: he turns to the camera, plate in one hand, the other at his chin. 今日が初めてでも: a bubble 「今日が初めてでも？」 and he sets the
// plate BACK on the stack (it clinks and sways), shrugs, relieved. お金を払って・これを・やりますか: a thought bubble fills with a coin, a plate and a ？; on
// やりますか he sits down, relaxed. Then the bubble pops, he stands, blends back to the idle pose and the camera returns to CAM0 exactly at D (= frame 0).
// Nothing of this scene stays: the plate is back on the stack, the stack's sway has died out, the hero is on W.hero.idle(t) from D - 0.35.
window.GLYPHS = (window.GLYPHS || []).concat(['今', '日', '初', '？']);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's8', lines: [8],
  build(S, W) {
    const N = 8, K = window.SUNKB;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W, H = W.hex, PAL = W.PAL, D2R = Math.PI / 180, TAU = W.TAU;
    const isl = W.ISL[w.isl];
    const kw = (word, d) => W.kwOr(i, word, d);
    const HERO = W.hero.peg, HS = HERO.s, dm = W.pegDims({ y: 0, s: HS }, HERO), CH = dm.chest, HD = dm.head;
    const TOP = t => W.buffet.top(t), BUF = W.buffet;

    // ------------------------------------------------------------------ beats
    const tReach0 = q(A + 0.12, 4);                                   // he turns to the stack and reaches (the old habit)
    const tPick = q(Math.max(tReach0 + 0.6, kw('迷', A + 0.9)), 4);    // the plate comes off the stack (迷ったら)
    const tQ = tPick + B / 2;                                         // ？
    const tAsk = Math.max(tQ + B / 2, q(kw('聞い', tQ + 0.8), 4));    // turns to the camera, hand to chin (聞いてみて)
    const tBub = Math.max(tAsk + B, q(kw('今日が', tAsk + 1.2), 4));   // 「今日が初めてでも？」 + the plate goes back
    const tFly = tBub + B / 4, tLand = tFly + 0.375;                   // plate flight to the stack, lands (clink)
    const tShrug = tLand + 0.125;
    const tPay = Math.max(tShrug + B, q(kw('お金', tShrug + 0.8), 4)), tThis = Math.max(tPay + B / 2, q(kw('これ', tPay + 0.8), 4));
    const tSit = Math.max(tThis + B / 2, q(kw('やります', tThis + 0.6), 4));   // sits down relaxed
    const tPop = q(Math.min(L[i].t1 + 0.25, tSit + 1.0), 4);                // the thought bubble pops
    const tUp = q(Math.max(tPop + B / 2, D - 1.95), 4);                     // stands up again (hop)
    const tBack = D - 0.35;                                           // the override is fully idle from here
    const tHome = D - 1.25;                                           // camera back to CAM0 (W.beats.home)

    // the plate leaves the tall stack at tPick and is back on it at tLand: the stack sways when it clinks
    BUF.mod((t, st) => { if (t >= tPick && t < tLand) st.n -= 1; if (t >= tLand && t < tLand + 2.2) { const u = t - tLand; st.wob = Math.max(st.wob, Math.exp(-u / 0.5) * 1.1); st.phase = u * 21; } });
    const hold = st => W.local(st, 0.32, 1.35, 0.55);
    const plateAt = (g, p) => W.draw.plate(g, [p[0], p[1] - 0.03, p[2]], { r: BUF.r, th: BUF.th, food: H('#FF9F45') });

    // ------------------------------------------------------------------ the hero
    const mixH = (r, c, k) => [lerp(r[0], c[0], k), lerp(r[1], c[1], k), lerp(r[2], c[2], k)];
    W.hero.override(A - 0.1, tBack, (t, b) => {
      const st = Object.assign({}, b), back = E.inOutSine(seg(t, tUp + 0.2, tBack)), live = 1 - back;
      const toStack = E.inOutCubic(seg(t, tReach0, tReach0 + 0.3)) * (1 - E.inOutCubic(seg(t, tAsk - 0.12, tAsk + 0.22)));
      const toCam = E.inOutCubic(seg(t, tAsk - 0.12, tAsk + 0.25));
      const camYaw = W.cam.at(t).yaw * D2R;
      let yaw = b.yaw + 0.95 * toStack + W.wrap180((camYaw - b.yaw) / D2R) * D2R * toCam * 0.9;
      st.yaw = lerp(b.yaw, yaw, live); st.x = b.x + 0.5 * toStack * live; st.lean = [0.12 * toStack * live, 0];
      // sit: squash down, a little puff; up again with a hop
      const sit = E.outBack(seg(t, tSit, tSit + 0.22), 1.8) * (1 - E.inOutCubic(seg(t, tUp, tUp + 0.18)));
      st.q = 1 - 0.3 * sit * live + 0.05 * K.kick(t - tSit - 0.1, 0.12, 24) * live;
      st.y = b.y + hop(t - tUp - 0.08, 0.34, 0.34) * live + hop(t - tShrug, 0.22, 0.1) * live;
      // hands
      const rest = [W.restHand(st, HERO, -1), W.restHand(st, HERO, 1)], top = TOP(t), hov = [top[0] - 0.1, top[1] + 0.38, top[2]];
      let hr = rest[1], hl = rest[0], carry = null;
      if (t < tPick) { const k = E.inOutCubic(seg(t, tReach0 + 0.1, tPick - 0.12)), k2 = E.inOutCubic(seg(t, tPick - 0.14, tPick)); hr = mixH(mixH(rest[1], hov, k), [top[0], top[1] + 0.12, top[2]], k2); }
      else if (t < tBub + 0.05) { const k = E.outCubic(seg(t, tPick + 0.1, tPick + 0.55)), from = [top[0], top[1] + 0.12, top[2]]; hr = mixH(from, hold(st), k); carry = hr; }
      else if (t < tLand) { const u = E.inOutSine(seg(t, tFly, tLand)), to = [top[0], top[1] + 0.18, top[2]], h0 = hold(st); hr = mixH(h0, to, u); hr[1] += 4 * u * (1 - u) * 0.5; carry = u < 1 ? hr : null; }
      else { hr = mixH(mixH(rest[1], rest[1], 0), rest[1], 1); }
      const kAsk = E.outBack(seg(t, tAsk, tAsk + 0.22), 1.6) * (1 - E.inOutCubic(seg(t, tLand - 0.2, tLand + 0.12)));
      hl = mixH(rest[0], W.local(st, -0.12 * HS, HD - 0.26, 0.3 * HS), kAsk);
      const sh = E.outBack(seg(t, tShrug, tShrug + 0.22), 1.8) * (1 - E.inOutCubic(seg(t, tPay + 0.2, tPay + 0.55)));
      if (sh > 0.001) { hl = mixH(hl, W.local(st, -0.62 * HS, CH - 0.02, 0.2), sh); hr = mixH(hr, W.local(st, 0.62 * HS, CH - 0.02, 0.2), sh); }
      st.hands = [mixH(rest[0], hl, live), mixH(rest[1], hr, live)];
      const plateNow = carry ? carry : null;
      if (plateNow) { const pn = plateNow; st.over = g => { plateAt(g, pn); }; }
      // face
      let eyes = b.eyes, mouth = b.mouth;
      if (t >= tReach0 && t < tPick) { eyes = 'dot'; mouth = 'grin'; }
      else if (t >= tPick && t < tAsk) { eyes = 'wide'; mouth = 'o'; }
      else if (t >= tAsk && t < tLand) { eyes = 'dot'; mouth = 'flat'; }
      else if (t >= tLand && t < tSit) { eyes = 'happy'; mouth = 'grin'; }
      else if (t >= tSit && t < tUp) { eyes = t < tSit + 0.4 ? 'closed' : 'happy'; mouth = 'smile'; }
      else if (t >= tUp && t < tBack - 0.25) { eyes = 'happy'; mouth = 'grin'; }
      if (live > 0.5) { st.eyes = eyes; st.mouth = mouth; }
      return st;
    });
    // ？ over his head on 迷ったら
    const head = t => { const h = W.hero.state(t); return h ? [h.x, h.y + 2.55, h.z] : [0, 2.6, 0]; };
    W.beats.bubble({ a: tQ, b: tAsk - 0.05, kind: '？', at: t => { const p = head(t); return [p[0] + 0.55, p[1], p[2]]; }, r: 0.34 });
    S.sfx('lift', tPick, { gain: 0.8 }); S.sfx('mug_place', tPick + 0.125, { note: 'A5', gain: 0.35 });
    for (let k = 0; k < 4; k++) S.sfx('glance', tPick + 0.25 + k * 0.125, { pitch: -3 + k, gain: 0.16 });
    S.sfx('sel', tReach0 + 0.25, { pitch: 0, gain: 0.35 });
    S.sfx('glance', tAsk, { pitch: 4, gain: 0.5, pan: 0.2 }); S.sfx('bub', tAsk, { note: 'E6', gain: 0.3 });
    W.cam.punch(tAsk, 0.012, 0.1);

    // the plate going back: the bubble, the clink, a relieved puff
    W.beats.say('今日が初めてでも？', { a: tBub, b: tPay - 0.1, at: t => { const p = head(t); return [p[0] + 0.45, p[1] - 2.45, p[2] + 0.6]; }, style: 'bubble', size: 50 });   // low on the floor beside him: up in the air it sat under the caption card (check.py text overlap)
    S.sfx('swish', tFly, { dur: 0.35, pitch: -2, gain: 0.4 });
    S.sfx('mug_place', tLand, { note: 'G5', gain: 0.75, pan: 0.3 }); S.sfx('coin_bounce', tLand + 0.0625, { pitch: 3, gain: 0.3, pan: 0.3 });
    for (let k = 0; k < 5; k++) S.sfx('glance', tLand + 0.125 + k * 0.125, { pitch: -2 + k, gain: 0.2, pan: 0.3 });
    W.cam.punch(tLand, 0.012, 0.1);
    S.sfx('swish', tShrug, { dur: 0.4, pitch: -4, gain: 0.35 }); S.sfx('bub', tShrug, { note: 'D6', gain: 0.4 });
    W.burst({ t: tShrug, at: W.loc(isl, 0.25, 0.4, 1.9), kind: 'poof', n: 5, r: 0.7, isl: w.isl });

    // thought bubble: a coin, a plate, a ？ (no numbers); it pops with the hero already relaxed
    W.add({ a: tPay - 0.05, b: tPop + 0.4, layer: 'front', draw: (g, t) => {
      const p0 = head(t), pc = P(p0[0] + 1.35, p0[1] - 0.05, p0[2]); if (pc[2] < 0.5) return;
      const u0 = E.outBack(seg(t, tPay, tPay + 0.25), 2) * (1 - E.inBack(seg(t, tPop, tPop + 0.18), 2)); if (u0 < 0.02) return;
      const k = pc[3] * u0, rx = 1.05 * k, ry = 0.56 * k, wob = 0.03 * Math.sin((t - tPay) * 4);
      g.save(); g.translate(pc[0], pc[1]); g.rotate(wob);
      g.lineJoin = 'round'; g.fillStyle = '#fff'; g.strokeStyle = W.rgb(PAL.navy, 1, 1); g.lineWidth = Math.max(3, 0.07 * k);
      for (const [dx, dy, r] of [[-1.12, 0.78, 0.09], [-0.98, 0.5, 0.15]]) { g.beginPath(); g.arc(dx * k, dy * k, r * k, 0, TAU); g.fill(); g.stroke(); }
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill(); g.stroke();
      const pop = (t0) => E.outBack(seg(t, t0, t0 + 0.2), 2.4);
      const cu = pop(tPay); if (cu > 0.01) { g.save(); g.translate(-0.66 * k, 0); g.scale(cu, cu); g.beginPath(); g.arc(0, 0, 0.3 * k, 0, TAU); g.fillStyle = W.rgb(PAL.gold, 1, 1); g.fill(); g.lineWidth = Math.max(3, 0.06 * k); g.stroke();
        g.beginPath(); g.arc(0, 0, 0.18 * k, 0, TAU); g.strokeStyle = W.rgb(PAL.goldDeep, 1, 1); g.stroke(); g.restore(); }
      const pu = pop(tThis); if (pu > 0.01) { g.save(); g.translate(-0.02 * k, 0.03 * k); g.scale(pu, pu); g.beginPath(); g.ellipse(0, 0, 0.36 * k, 0.19 * k, 0, 0, TAU); g.fillStyle = '#FFF8EA'; g.fill(); g.strokeStyle = W.rgb(PAL.navy, 1, 1); g.lineWidth = Math.max(3, 0.06 * k); g.stroke();
        g.beginPath(); g.ellipse(0, 0, 0.22 * k, 0.11 * k, 0, 0, TAU); g.fillStyle = '#FFFFFF'; g.fill(); g.beginPath(); g.arc(0, 0, 0.07 * k, 0, TAU); g.fillStyle = '#FF9F45'; g.fill(); g.restore(); }
      const qu = pop(tSit); if (qu > 0.01) { g.save(); g.translate(0.68 * k, 0.02 * k); g.scale(qu, qu); g.fillStyle = W.rgb(PAL.navy, 1, 1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${Math.round(0.7 * k)}px "M PLUS Rounded 1c"`; g.fillText('？', 0, 0.03 * k); g.restore(); }
      g.restore(); } });
    S.sfx('bub', tPay, { note: 'G5', gain: 0.55 }); S.sfx('coin_catch', tPay + 0.0625, { gain: 0.35 });
    S.sfx('bub', tThis, { note: 'B5', gain: 0.55 }); S.sfx('mug_place', tThis + 0.0625, { note: 'D6', gain: 0.25 });
    S.sfx('question_ping', tSit, { gain: 0.6 });
    S.sfx('boing', tSit, { gain: 0.35, pitch: -4 }); S.sfx('swish', tSit + 0.0625, { dur: 0.3, pitch: -5, gain: 0.3 });
    W.burst({ t: tSit + 0.08, at: W.loc(isl, 0, 0.2, 0.15), kind: 'dust', n: 4, r: 0.8, isl: w.isl });
    S.sfx('coin_poof', tPop, { gain: 0.45 }); W.burst({ t: tPop, at: W.loc(isl, 1.0, 0.3, 3.0), kind: 'sparkle', n: 10, r: 1.0, isl: w.isl });
    S.sfx('boing', tUp + 0.125, { gain: 0.45 }); S.sfx('glance', tUp + 0.375, { pitch: 5, gain: 0.3 });

    // ------------------------------------------------------------------ camera: whip home, two-shot, slow orbit, back to CAM0 exactly at D
    const SHOT = { yaw: 3, pitch: 9, d: 7.6, f: 1750, tx: 0.75, ty: 1.45, tz: 0.15, roll: 0 };
    W.cam.key(A, SHOT, 0.55, 'inOutCubic'); S.sfx('whoosh', A, { dur: 0.6, pitch: 0, sub: true, gain: 0.95 });
    W.cam.orbit(A + 0.6, tHome - 0.05, -2.4, 0.3);
    W.cam.key(tAsk - 0.1, { d: 7.0 }, 0.7, 'inOutSine');
    W.beats.home({ dur: 1.25 });
  },
});
