// s8.js — line 8 of vox-handsome (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
// 「だから人を見る時は、顔を見たあとに、一つだけ、中身の証拠を探してみて。」 — the takeaway at home (plaza) + the loop.
//   A          whip home to a two-shot: the good-looking person of lines 1-7 (W.LOOK.handsome, petals) walks in to the hero.
//   人を見る    the hero turns to it (glance).
//   顔を見た    his eyes turn into hearts (as on 性格まで in line 1), hearts pop; push-in on the two faces.
//   あとに      he shakes his head: the hearts are gone.
//   一つだけ    he raises one finger (glint at the tip).
//   中身        he holds up a magnifying glass to the other's chest; the camera pushes onto the lens: through it, the body is see-through
//              and shows what is inside — a beating heart and two turning gears.  証拠  heartbeat + gears.  探して  the lens scans.
//   みて        he looks to camera with a smile; the glass sparkles away, the other person waves and walks off to the right.
//   D - 1.25    W.beats.home: the camera settles on CAM0 at D, the hero idle, nothing of this scene left (last frame = frame 0).
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's8', lines: [8],
  build(S, W) {
    const N = 8;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P, hex: H } = W;
    const D2R = Math.PI / 180, TAU = W.TAU;
    const ISN = W.hero ? W.hero.isl : w.isl, isl = W.ISL[ISN];
    const kick = (u, tau = 0.25, wv = 15) => u <= 0 ? 0 : Math.exp(-u / tau) * Math.sin(wv * u);
    const mix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    const tHome = D - 1.25;                                                    // W.beats.home: CAM0 from here, exactly at D
    if (!W.hero) { W.beats.arrive(N); W.beats.home(); return; }

    // =========================================================== beats
    const tSee = Math.max(A + 0.5, q(W.kwOr(i, '人を見る', A + 0.6), 4));          // hero turns to the other person
    const tFace = Math.max(tSee + B, q(W.kwOr(i, '顔を見た', tSee + 1), 4));        // heart eyes
    const tAfter = Math.max(tFace + B / 2, q(W.kwOr(i, 'あとに', tFace + 0.5), 4)); // head shake: hearts gone
    const tOne = Math.max(tAfter + B, q(W.kwOr(i, '一つ', tAfter + 1), 4));         // one finger up
    const tLens = Math.max(tOne + B, q(W.kwOr(i, '中身', tOne + 0.9), 4));          // magnifier on the chest
    const tProof = Math.max(tLens + B / 4, q(W.kwOr(i, '証拠', tLens + 0.35), 4));  // heartbeat + gears
    const tScan = Math.max(tProof + B / 4, q(W.kwOr(i, '探して', tProof + 0.35), 4));
    const tLook = Math.max(tScan + B / 4, q(W.kwOr(i, 'みて', tScan + 0.3), 4));    // to camera, smile
    const tPut = Math.max(tLook + B, q(L[i].t1 + 0.25, 4));                        // the glass sparkles away
    const tBye = tPut + B / 4, tWalk = tBye + B / 2, tGone = Math.min(tWalk + 1.5, D - 0.35);   // the other person waves and walks off
    const hEnd = Math.min(tPut + 0.6, tHome - 0.1);                                // hero override fully blended out before the home move

    // =========================================================== the other person (the good-looking one) walks in and off
    const LK = (W.LOOK && W.LOOK.handsome) || { body: H('#5CC8FF'), skin: H('#FFE3CC'), hair: H('#8A4B2A'), style: 2, ph: 0.8 };
    const PS = 1.38, peg = W.peg(Object.assign({ s: PS }, LK));
    const HOME = W.hero.home, SPOT = [HOME[0] + 1.75, HOME[1], HOME[2] + 0.7], ENTER = [HOME[0] + 4.6, HOME[1], HOME[2] + 0.2], EXIT = [HOME[0] + 6.2, HOME[1], HOME[2] - 0.4];
    const tArr = tSee - B / 4;                                                     // arrives just before the hero turns
    const yawFace = -0.78, nStepIn = Math.max(2, Math.round((tArr - A) / (B / 2)));
    function stO(t) {
      if (t < A - 0.1 || t > tGone + 0.05) return null;
      const win = E.inOutSine(seg(t, A - 0.1, tArr)), wout = E.inSine(seg(t, tWalk, tGone));
      const pos = t < tWalk ? mix(ENTER, SPOT, win) : mix(SPOT, EXIT, wout);
      const walking = (t < tArr && t > A - 0.1) || (t > tWalk);
      const stepPh = walking ? Math.abs(Math.sin((t - (t < tArr ? q(A + 0.05, 4) : tWalk)) * Math.PI / (B / 2))) : 0;
      let yaw = t < tArr ? lerp(-1.35, yawFace, E.inOutCubic(seg(t, tArr - 0.3, tArr))) : t < tWalk ? yawFace : lerp(yawFace, 1.25, E.inOutCubic(seg(t, tWalk - 0.1, tWalk + 0.25)));
      const st = { x: pos[0], y: HOME[1] + 0.09 * stepPh + 0.02 * Math.sin(W.lp(t, 1.2)), z: pos[2], floorY: HOME[1], yaw, s: PS, eyes: 'dot', mouth: 'smile', blush: 1,
        lean: walking ? [0.04 * Math.sin(yaw), 0.04 * Math.cos(yaw)] : [0, 0] };
      if (t >= tFace && t < tAfter + 0.2) { st.eyes = 'happy'; st.mouth = 'grin'; }
      if (t >= tLens && t < tPut) { st.eyes = 'wide'; st.mouth = 'o'; st.look = -0.08; }
      if (t >= tLook && t < tPut) { st.eyes = 'happy'; st.mouth = 'grin'; st.look = 0; }
      // wave bye (right hand up, waggling)
      const wv = E.outBack(seg(t, tBye, tBye + 0.15), 1.6) * (1 - E.inOutCubic(seg(t, tWalk + 0.3, tWalk + 0.6)));
      if (wv > 0.001) { const d = W.pegDims({ y: 0, s: PS }, peg), r = W.restHand(st, peg, 1), c = W.local(st, (0.48 + 0.08 * Math.sin((t - tBye) * 16)) * PS, d.head + 0.1, 0.05);
        st.hands = [null, mix(r, c, wv)]; st.eyes = 'happy'; st.mouth = 'grin'; }
      st.over = g => { glintsAt(g, st, t); xray(g, st, t); };
      return st;
    }
    W.person(peg, stO, { a: A - 0.1, b: tGone + 0.1, isl: ISN });
    for (let k = 0; k < nStepIn; k++) S.sfx('step', q(A + 0.05, 4) + k * B / 2, { gain: 0.32, pan: 0.45 });
    for (let k = 0; k < 4; k++) S.sfx('step', tWalk + k * B / 2, { gain: 0.3 - 0.05 * k, pan: 0.5 + 0.1 * k });
    if (W.petals) W.petals({ a: A, b: tSee + 1.4, n: 10, r: 0.7, h: 2.2, fall: 1.6, seed: 83, isl: ISN,
      at: t => { const st = stO(Math.min(t, tGone)) || { x: SPOT[0], y: 0, z: SPOT[2] }; return [st.x, st.y + 1.5, st.z]; } });
    // sparkly glints around its head (the same 'good-looking' marks as lines 1 and 5)
    function glintsAt(g, st, t) {
      const d = W.pegDims(st, peg), amt = 0.6 + 1.2 * pulse(t, tSee, 0.4) + 1.0 * pulse(t, tFace, 0.4);
      [[-1.25, 0.55, 0], [1.3, 0.2, 1.7], [0.55, 1.25, 3.1], [-0.8, -0.35, 4.4]].forEach(([u, h, ph]) => {
        const tw = 0.5 + 0.5 * Math.sin(W.lp(t, 1.4) + ph), p = P(st.x + Math.cos(st.yaw) * u * d.rh, d.head + h * d.rh, st.z - Math.sin(st.yaw) * u * d.rh);
        if (p[2] < 0.6) return; W.draw.sparkle(g, p[0], p[1], Math.max(1.5, 0.05 * p[3] * (0.6 + 0.6 * tw)), clamp(amt * (0.35 + 0.65 * tw)), '255,246,190'); });
    }

    // =========================================================== the magnifier and what it shows (drawn after the other person)
    const lensK = t => E.outBack(seg(t, tLens - 0.05, tLens + 0.2), 1.8) * (1 - E.inBack(seg(t, tPut, tPut + 0.22), 2));
    const lensPt = (st, t) => { const d = W.pegDims(st, peg), sc = 0.06 * Math.sin((t - tScan) * 9) * seg(t, tScan, tScan + 0.1) * (1 - seg(t, tLook, tLook + 0.2));
      return [st.x - 0.1, d.chest - 0.12 + sc, st.z + 0.55]; };
    const GEAR = H('#FFC23D'), GEAR2 = H('#5CC8FF');
    function xray(g, st, t) {
      const k = lensK(t); if (k < 0.01) return;
      const c = lensPt(st, t), hand = heroHand(t), pc = P(...c), ph = P(...hand); if (pc[2] < 0.5) return;
      const ang = Math.atan2(ph[1] - pc[1], ph[0] - pc[0]), R = 0.46 * k;
      const beat = 1 + 0.22 * (pulse(t, tProof, 0.12) + pulse(t, tProof + B / 2, 0.12) + pulse(t, tScan + B / 2, 0.12) + pulse(t, tLook, 0.12) + pulse(t, tLook + B / 2, 0.12));
      const gr = 3.2 * Math.max(0, t - tProof) + 0.4 * (t - tLens);
      const inner = (gg) => {
        gg.fillStyle = 'rgba(170,225,255,0.55)'; gg.fillRect(0, 0, 1080, 1920);
        W.drawPeg(gg, Object.assign({}, peg, { sprout: false }), Object.assign({}, st, { body: H('#D8F3FF'), over: null, hands: null, glow: 0 }));
        const d = W.pegDims(st, peg), fz = [Math.sin(st.yaw) * 0.12, Math.cos(st.yaw) * 0.12];
        W.draw.gear(gg, [st.x - 0.16 + fz[0], d.chest - 0.42, st.z + fz[1]], { r: 0.17, teeth: 8, rot: gr, col: GEAR });
        W.draw.gear(gg, [st.x + 0.13 + fz[0], d.chest - 0.58, st.z + fz[1]], { r: 0.13, teeth: 7, rot: -gr * 1.25 + 0.2, col: GEAR2 });
        W.draw.heart(gg, [st.x + fz[0] * 1.5, d.chest - 0.05, st.z + fz[1] * 1.5], { s: 0.26 * beat });
      };
      if (W.draw.magnifier) W.draw.magnifier(g, c, { r: R, ang, inner: (gg) => inner(gg) });
      else { g.save(); g.beginPath(); g.arc(pc[0], pc[1], R * pc[3], 0, TAU); g.clip(); inner(g); g.restore();
        g.beginPath(); g.arc(pc[0], pc[1], R * pc[3], 0, TAU); g.lineWidth = 0.1 * pc[3]; g.strokeStyle = '#FF5A5F'; g.stroke(); }
      const sp = pulse(t, tProof, 0.3) + pulse(t, tLook, 0.3); if (sp > 0.02) W.glowAt(g, pc, R * 1.6 * pc[3], '255,190,210', 0.4 * sp);
    }
    W.burst({ t: tPut, at: [SPOT[0] - 0.1, 1.0, SPOT[2] + 0.55], kind: 'sparkle', n: 14, r: 1.0, isl: ISN });

    // =========================================================== the hero
    const HERO = W.hero.peg, HS = HERO.s, dmH = W.pegDims({ y: 0, s: HS }, HERO), CH = dmH.chest, HD = dmH.head;
    const turnK = t => E.outBack(seg(t, tSee, tSee + 0.25), 1.5) * (1 - E.inOutCubic(seg(t, tLook - 0.05, tLook + 0.25)));
    const camK = t => E.inOutCubic(seg(t, tLook - 0.05, tLook + 0.25)) * (1 - E.inOutCubic(seg(t, tPut + 0.1, hEnd)));
    const oneK = t => E.outBack(seg(t, tOne - 0.05, tOne + 0.15), 1.8) * (1 - E.inOutCubic(seg(t, tLens - 0.2, tLens)));
    const holdK = t => E.outCubic(seg(t, tLens - 0.15, tLens + 0.1)) * (1 - E.inOutCubic(seg(t, tPut, tPut + 0.3)));
    const heartK = t => E.outBack(seg(t, tFace, tFace + 0.18), 2.4) * (1 - E.inBack(seg(t, tAfter, tAfter + 0.16), 2));
    let lastHand = [SPOT[0] - 0.9, 1.2, SPOT[2] + 0.4];
    function heroHand(t) { const st = W.hero.state(t); return (st && st.hands && st.hands[1]) || lastHand; }
    W.hero.override(A - 0.1, hEnd, (t, base) => {
      const st = Object.assign({}, base), k = E.inOutCubic(seg(t, A, A + 0.25)) * (1 - E.inOutCubic(seg(t, hEnd - 0.4, hEnd)));
      if (k <= 0.001) return st;
      // yaw: toward the other person, a head shake on あとに, back to camera on みて
      let yaw = base.yaw + 0.62 * turnK(t) - 0.1 * camK(t);
      yaw += 0.3 * Math.sin((t - tAfter) * 26) * Math.exp(-Math.max(0, t - tAfter) / 0.18) * (t >= tAfter ? 1 : 0);
      st.yaw = lerp(base.yaw, yaw, k);
      st.y = base.y + hop(t - tOne, 0.22, 0.12) + hop(t - tLook, 0.24, 0.16);
      if (t >= tSee && t < tFace) { st.eyes = 'dot'; st.mouth = 'o'; }
      if (t >= tFace && t < tAfter + 0.1) { st.mouth = 'grin'; st.blush = 1; }
      if (t >= tAfter && t < tAfter + 0.25) { st.eyes = 'closed'; st.mouth = 'flat'; }
      if (t >= tOne && t < tLens) { st.eyes = 'dot'; st.mouth = 'smile'; }
      if (t >= tLens && t < tLook) { st.eyes = 'wide'; st.mouth = 'o'; }
      if (t >= tLook && t < hEnd - 0.2) { st.eyes = 'happy'; st.mouth = 'grin'; }
      // hands: one finger up (一つだけ), then the magnifier held out toward the other person's chest (中身の証拠)
      const ok = oneK(t), hk = holdK(t);
      if (ok > 0.001 || hk > 0.001) {
        const rest = W.restHand(st, HERO, 1), up = W.local(st, 0.42 * HS, HD + 0.05, 0.18);
        let hand = mix(rest, up, ok);
        if (hk > 0.001) { const so = stO(t) || { x: SPOT[0], y: 0, z: SPOT[2], yaw: yawFace, s: PS }, lp = lensPt(so, t), sh = W.local(st, 0.45 * HS, CH + 0.05, 0);
          const dv = [sh[0] - lp[0], sh[1] - lp[1], sh[2] - lp[2]], m = Math.hypot(...dv) || 1, grip = [lp[0] + dv[0] / m * 0.95, lp[1] + dv[1] / m * 0.95, lp[2] + dv[2] / m * 0.95];
          hand = mix(hand, grip, hk); lastHand = grip; }
        st.hands = [null, mix(W.restHand(st, HERO, 1), hand, k)];
        if (ok > 0.5 && hk < 0.5) st.finger = [1, [hand[0], hand[1] + 1, hand[2]]];
      }
      const hkE = heartK(t), prev = st.over, oneG = pulse(t, tOne + 0.1, 0.25);
      st.over = g => { if (prev) prev(g); if (hkE > 0.01 && W.heartEyes) W.heartEyes(g, HERO, st, hkE);
        if (oneG > 0.03 && st.hands && st.hands[1]) { const p = P(st.hands[1][0], st.hands[1][1] + 0.3, st.hands[1][2]); W.draw.sparkle(g, p[0], p[1], 0.07 * p[3], oneG, '255,246,190'); } };
      return st;
    });
    W.burst({ t: tFace, at: [HOME[0] + 0.55, HD + 0.05, HOME[2] + 0.5], kind: 'hearts', n: 6, r: 0.8, isl: ISN });
    W.burst({ t: tAfter, at: [HOME[0] + 0.1, HD + 0.15, HOME[2] + 0.4], kind: 'poof', n: 5, r: 0.5, isl: ISN });

    // =========================================================== sound (every visual hit)
    S.sfx('whoosh', A, { dur: 0.6, pitch: 0, sub: true, gain: 0.95 });
    S.sfx('glance', tSee, { pitch: 3, gain: 0.55, pan: 0.2 }); S.sfx('sparkle', tSee, { gain: 0.45, pan: 0.45 });
    S.sfx('heart_pop', tFace, { gain: 0.75 }); S.sfx('glint', tFace + B / 4, { gain: 0.5, pan: 0.45 });
    S.sfx('glance', tAfter, { pitch: 0, gain: 0.5, pan: -0.2 }); S.sfx('glance', tAfter + 0.12, { pitch: -2, gain: 0.45, pan: 0.2 }); S.sfx('coin_poof', tAfter, { gain: 0.35 });
    S.sfx('sel', tOne, { pitch: 7, gain: 0.55 }); S.sfx('glint', tOne + B / 8, { gain: 0.55 });
    S.sfx('lift', tLens - B / 8, { gain: 0.6, pan: 0.2 }); S.sfx('glass_ding', tLens, { gain: 0.5, pan: 0.3 });
    S.sfx('heartbeat', tProof, { gain: 0.8, pan: 0.3 }); S.sfx('gear_turn', tProof, { dur: tLook - tProof + 0.4, gain: 0.5, pan: 0.35 });
    S.sfx('sel', tScan, { pitch: 4, gain: 0.4, pan: 0.3 });
    S.sfx('glow', tLook, { gain: 0.6 }); S.sfx('bub', tLook, { note: 'G5', gain: 0.45 });
    S.sfx('sparkle', tPut, { gain: 0.6, pan: 0.3 }); S.sfx('coin_poof', tPut, { gain: 0.35, pan: 0.3 });
    S.sfx('bub', tBye, { note: 'D6', gain: 0.35, pan: 0.45 });
    [tFace, tOne, tLens, tProof, tLook].forEach((t, k) => W.cam.punch(t, [0.015, 0.012, 0.02, 0.012, 0.015][k], 0.1));

    // =========================================================== camera: whip home (two-shot), faces, the finger, onto the lens, home
    W.cam.key(A, { yaw: 10, pitch: 8, d: 9.8, f: 1750, tx: HOME[0] + 0.95, ty: 1.35, tz: HOME[2] + 0.35, roll: 0 }, 0.6, 'inOutCubic');
    W.cam.orbit(A + 0.6, tFace - 0.1, 3, 0.3);
    W.cam.key(tFace - B / 8, { d: 7.9, ty: 1.75, pitch: 7 }, 0.4, 'outCubic');
    W.cam.key(tOne - B / 8, { tx: HOME[0] + 0.65, d: 7.5, ty: 1.85 }, 0.4, 'inOutCubic');
    W.cam.orbit(tOne + 0.3, tLens - 0.15, 2.5, 0.2);
    { const lc = [SPOT[0] - 0.4, 1.42, SPOT[2] + 0.3];
      W.cam.key(tLens - B / 8, { tx: lc[0], ty: lc[1], tz: lc[2], d: 5.6, pitch: 6 }, 0.45, 'outCubic'); }
    W.cam.key(tLook, { tx: HOME[0] + 0.8, ty: 1.5, tz: HOME[2] + 0.3, d: 8.6, pitch: 9 }, 0.7, 'inOutCubic');
    W.cam.orbit(tLook + 0.7, tHome - 0.05, 2, 0.2);
    { const PF = Object.assign({ focusY: 960, focusHalf: 400 }, (W.FILM && W.FILM.post) || {});   // blend back to the default focus before the home move
      W.focus(A, tHome, t => { const u = E.inOutSine(seg(t, tPut, tHome)); return { y: lerp(1000, PF.focusY + (W.camState().oy || 0), u), half: lerp(460, PF.focusHalf, u) }; }); }
    W.beats.home({ dur: D - tHome });
  },
});
