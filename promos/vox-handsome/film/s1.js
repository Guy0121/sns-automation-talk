// s1.js — line 1 of vox-handsome (whisper hook, plaza, CAM0). 「顔がいい人を見ると、性格まで良さそうに見える。あなたも、そうでしょう。」
// A sparkly good-looking peg (W.LOOK.handsome, the same face as the photo in L2, the 'good' portrait in L3 and the gold peg in L4) walks in
// with petals and glints, winks; thought bubbles 「優しそう」「仕事できそう」 pop over it; the hero's eyes turn into hearts on 性格まで;
// on あなたも he turns to the camera (push-in), winks on そうでしょう, a small '？'. Frame 0 = only the idle hero on CAM0 (the loop).
// Rules: API.md §Scene rules (times from S.kw / W.kwOr snapped with S.q; camera keys inside [A, Z]; a sound on every hit; no Math.random).
window.GLYPHS = (window.GLYPHS || []).concat(['優', '仕', '事']);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's1', lines: [1],
  build(S, W) {
    const w = W.win(1), { Z, i } = w, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const D2R = Math.PI / 180, isl = W.ISL.plaza, Y0 = isl.y;
    const HERO = W.hero.peg, HD = W.pegDims({ y: 0, s: HERO.s }, HERO).head;

    // ---- times (all from the narration)
    const tWalk = 0.25;
    const tFace = q(W.kwOr(i, '顔がいい', w.t0), 4);                    // the good-looking peg is noticed
    const tHeart = q(W.kwOr(i, '性格まで', tFace + 1.5), 4);              // hearts in the hero's eyes
    const tWink = tHeart - B / 2;                                           // the peg arrives and winks just before
    const tKind = q(W.kwOr(i, '良さそう', tHeart + 0.4), 4);              // 「優しそう」
    const tWork = q(W.kwOr(i, '見える', tKind + 0.6), 4);                 // 「仕事できそう」
    const tYou = q(W.kwOr(i, 'あなた', tWork + 1.2), 4);                  // the hero turns to the camera
    const tSo = Math.max(tYou + B / 2, q(W.kwOr(i, 'そうでしょう', tYou + 0.3) + 0.25, 4));   // his wink
    const tQ = q(Math.min(Z - 0.35, tSo + B / 2), 4);                       // '？'

    // ---- the good-looking peg: walks in from the right, stops beside the hero, poses and winks
    const PEG = W.peg(Object.assign({ s: 1.42 }, W.LOOK.handsome));
    const p0 = W.loc(isl, 4.9, -0.8, 0), p1 = W.loc(isl, 2.05, -0.42, 0), p2 = W.loc(isl, 1.78, -0.32, 0);
    const pegPos = t => { const u = seg(t, tWalk, tWink); if (t < tWink) { const k = E.outCubic(u); return [lerp(p0[0], p1[0], k), Y0, lerp(p0[2], p1[2], k)]; }
      const k = seg(t, tWink, Z + 0.6); return [lerp(p1[0], p2[0], k), Y0, lerp(p1[2], p2[2], k)]; };
    const pegState = t => {
      if (t < tWalk - 0.05) return null;
      const pp = pegPos(t), walking = t < tWink, u = seg(t, tWalk, tWink);
      const turn = E.inOutCubic(seg(t, tWink - 0.15, tWink + 0.15));
      const st = { x: pp[0], y: Y0 + (walking ? 0.07 * Math.abs(Math.sin(Math.PI * (t - tWalk) / (B / 2))) * (1 - u * u) : 0) + 0.025 * Math.sin(W.lp(t, 1.1)), z: pp[2], floorY: Y0,
        yaw: lerp(-1.15, -0.32, turn) + 0.06 * Math.sin(W.lp(t, 0.5)), s: PEG.s, eyes: 'dot', mouth: 'smile', look: 0.02,
        glow: 0.22 + 0.6 * pulse(t, tWink, 0.3) + 0.3 * pulse(t, tKind, 0.25) + 0.3 * pulse(t, tWork, 0.25) };
      if (t >= tWink) { st.mouth = 'grin'; if (t < tWink + 0.42) st.wink = 1; }
      // pose: left hand on the hip, right hand flicks up beside the face on the wink, then rests at the chin
      const kp = E.outBack(seg(t, tWink - 0.08, tWink + 0.12), 1.8);
      if (kp > 0.001) { const rl = W.restHand(st, PEG, -1), rr = W.restHand(st, PEG, 1), hip = W.local(st, -0.52, 0.92, 0.05), up = W.local(st, 0.5, 1.72, 0.22);
        st.hands = [[lerp(rl[0], hip[0], kp), lerp(rl[1], hip[1], kp), lerp(rl[2], hip[2], kp)], [lerp(rr[0], up[0], kp), lerp(rr[1], up[1], kp), lerp(rr[2], up[2], kp)]]; }
      // sparkles twinkling round the head (loop-periodic, no randomness)
      st.over = g => { W.topKnot(g, PEG, st); const hd = P(st.x, st.y + 1.85, st.z); if (hd[2] < 0.5) return; const k = hd[3];
        for (let j = 0; j < 4; j++) { const a = j * 1.7 + 0.4, tw = 0.5 + 0.5 * Math.sin(W.lp(t, 1.4) * (1 + j * 0.25) + j * 2.3);
          W.draw.sparkle(g, hd[0] + Math.cos(a) * 0.62 * k, hd[1] - 0.1 * k + Math.sin(a) * 0.5 * k, (0.09 + 0.05 * tw) * k, 0.4 + 0.6 * tw, '255,246,190'); }
        if (t > tWink - 0.05 && t < tWink + 0.5) { const u2 = seg(t, tWink, tWink + 0.45), ey = P(...W.local(st, 0.18, 1.95, 0.3));
          W.draw.sparkle(g, ey[0] + 0.12 * k, ey[1] - 0.08 * k, 0.32 * k * Math.sin(Math.PI * u2), 1, '255,255,255'); } };
      return st;
    };
    W.person(PEG, pegState, { a: 0, b: Z + 0.6, isl: 'plaza' });
    W.petals({ a: tWalk, b: Z + 0.6, at: t => { const pp = pegPos(t); return [pp[0], Y0 + 0.2, pp[2]]; }, n: 16, r: 1.05, h: 3.1, seed: 101, isl: 'plaza' });

    // ---- thought bubbles over the peg (what everybody imagines)
    const headOf = (du, dh) => t => { const pp = pegPos(t); return [pp[0] + du, Y0 + 2.15 + dh, pp[2]]; };
    W.beats.say('優しそう', { a: tKind, b: tYou - 0.02, at: headOf(-1.15, 0.2), style: 'bubble', size: 50, rot: -4 });
    W.beats.say('仕事できそう', { a: tWork, b: tYou - 0.02, at: headOf(0.6, 0.95), style: 'bubble', size: 46, rot: 3 });

    // ---- the hero: watches it walk in, heart eyes on 性格まで, turns to the camera on あなたも, winks on そうでしょう
    const lookAt = 0.55 * Math.atan2(p1[0] - W.hero.home[0], p1[2] - W.hero.home[2]);   // a 3/4 turn: he looks at it and we still see his eyes
    W.beats.hero(tFace - 0.1, tYou + 0.05, { face: lookAt, mouth: 'smile', look: 0.04, ease: 0.3 });
    W.hero.override(tHeart - 0.05, tYou + 0.05, (t, base) => {
      const st = Object.assign({}, base), k = E.outBack(seg(t, tHeart, tHeart + 0.22), 2.6) * (1 - E.inBack(seg(t, tYou - 0.2, tYou + 0.02), 1.4));
      const beat = 1 + 0.14 * Math.max(0, Math.sin((t - tHeart) * Math.PI * 4));
      st.y += hop(t - tHeart, 0.28, 0.16); st.mouth = 'grin'; st.lean = [0.05 * k, 0];
      const prev = st.over; st.over = g => { if (prev) prev(g); W.heartEyes(g, HERO, st, k * beat); };
      return st; });
    W.beats.hero(tYou - 0.08, Z + 0.55, { face: 'camera', mouth: 'smile', ease: 0.16 });
    W.hero.override(tSo - 0.02, tSo + 0.5, (t, base) => Object.assign({}, base, { wink: -1, mouth: 'grin' }));
    W.beats.bubble({ a: tQ, b: Z + 0.4, kind: '？', r: 0.3, at: t => { const h = W.hero.state(t); return [h.x - 0.72, h.y + HD + 0.45, h.z + 0.2]; } });
    W.burst({ t: tHeart, at: [W.hero.home[0] + 0.1, Y0 + HD + 0.35, W.hero.home[2] + 0.3], kind: 'hearts', n: 7, r: 0.9, isl: 'plaza' });

    // ---- camera: the whisper close-up; widen to take in the peg, push in on the hero for あなたも
    W.cam.orbit(0.2, Z - 0.05, 3.6, 0.4);
    W.cam.key(tWalk, { tx: 0.95, ty: 1.95, d: 8.9, pitch: 10 }, 1.6, 'inOutSine');
    W.cam.punch(tHeart, 0.014, 0.12);
    W.cam.key(tYou - 0.1, { tx: 0.05, ty: 1.95, d: 6.2, pitch: 8 }, 0.65, 'inOutCubic');
    W.cam.punch(tSo, 0.01, 0.1);

    // ---- sound (whisper: small and soft)
    S.sfx('sparkle', tFace, { gain: 0.45, pan: 0.35 });
    for (let t = tWalk; t < tWink - 0.01; t += B / 2) S.sfx('step', t, { gain: 0.45, pan: clamp(pegPos(t)[0] / 6, -0.5, 0.5) });
    S.sfx('glint', tWink, { gain: 0.7, pan: 0.25 }); S.sfx('swish', tWink - 0.06, { gain: 0.3, pitch: 4 });
    S.sfx('heart_pop', tHeart, { gain: 0.6 }); S.sfx('heartbeat', q(tWork + 0.55, 4), { gain: 0.45 });
    S.sfx('glance', tYou, { gain: 0.55, pitch: 3 });
    S.sfx('glint', tSo, { gain: 0.5, pan: -0.1 });
  },
});
