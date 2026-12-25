// s1.js — line 1 of vox-gift (E ミニチュア3D). Hook, whispered: the hero lifts an absurdly huge gold gift in the snow; hook words stand in front of him.
//   高い → the box grows one more size (thunk) · 喜ばれる → his thought cloud fills with hearts · 思い込み → the cloud bursts, the receiver just blinks.
// Also owns the loop: the opening picture (box in his hands, hook words, receiver) comes back by itself from D - 1.15 (see config.js LOOP CONTRACT).
window.GLYPHS = (window.GLYPHS || []).concat(['高喜']);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's1', lines: [1],
  build(S, W) {
    const w = W.win(1), { Z, i } = w, D = S.D, q = S.q, { E, clamp, lerp, seg, pulse, hop, P } = W, H = W.hex, CAM0 = W.cam.CAM0;
    const tHigh = q(Math.max(0.35, W.kwOr(i, '高い', 0.4)), 4), tPres = q(W.kwOr(i, 'プレゼント', 1), 4), tJoy = q(W.kwOr(i, '喜ばれる', 1.8), 4), tSore = q(W.kwOr(i, 'それ', 2.6), 4), tJitsu = q(W.kwOr(i, '実は', 3), 4),
      tGive = q(W.kwOr(i, 'あげる側', 3.4), 4), tBurst = q(W.kwOr(i, '思い込み', 4), 4), END = Z + 0.65, tBack = D - 1.15;
    const HERO = W.hero.peg;

    // ---------------------------------------------------------------- camera: slow whisper drift, creeping up to the cloud, then to the deadpan receiver
    W.cam.orbit(0.2, Z - 0.05, 1.1, 0.4);                                             // slow: the hook words in front must stay inside the frame
    W.cam.key(tJoy - 0.2, Object.assign({}, CAM0, { d: CAM0.d * 0.985, tx: CAM0.tx + 0.05 }), 0.8, 'inOutSine');
    W.cam.key(tBurst + 0.15, Object.assign({}, CAM0, { d: CAM0.d * 0.8, tx: CAM0.tx + 0.95, ty: CAM0.ty + 0.18 }), 0.55, 'inOutCubic');

    // ---------------------------------------------------------------- the giant box (0..Z and again from tBack)
    const grow = t => t > END ? E.outBack(seg(t, tBack, tBack + 0.45), 1.8) : 1 + 0.15 * E.outElastic(seg(t, tHigh, tHigh + 0.55), 0.4);
    const BOX = { w: 2.65, h: 1.5, d: 2.2 };
    const boxK = t => t < END || t >= tBack;
    const heroState = (t, base) => { const back = t > END, k = back ? E.inOutCubic(seg(t, tBack - 0.05, tBack + 0.35)) : 1, st = W.openPose(t, base, k);
      if (!back) { const u = t - tHigh; st.q = 1 - 0.13 * pulse(t, tHigh, 0.18) * Math.cos(Math.max(0, u) * 22); if (t >= tBurst) { st.eyes = 'wide'; st.mouth = 'o'; } }
      return W.warm(st); };
    W.hero.override(0, END, heroState); W.hero.override(tBack - 0.05, D + 1, heroState);
    W.add({ a: -1, b: D + 1, isl: 'plaza', at: t => [0, 3.6, 0.35], draw: (g, t) => { if (!boxK(t)) return;
      const st = W.hero.state(t); if (!st) return; const b = W.openBox(t, st), s = grow(t), wob = 0.1 * pulse(t, tHigh, 0.35) * Math.sin((t - tHigh) * 19);
      const gl = t < END ? seg(t, tPres, tPres + 0.5) : -1;
      W.draw.gift(g, b.base, { s, w: BOX.w, h: BOX.h, d: BOX.d, yaw: 24, roll: b.roll + (t < END ? wob : 0), col: H('#FFC838'), rib: H('#FF4F5E'), lit: 0.8, glow: 0.75, glint: gl > 0 && gl < 1 ? gl : -1 }); } });
    S.sfx('inflate', tHigh - 0.12, { dur: 0.25, gain: 0.4 }); S.sfx('bag_thud', tHigh, { gain: 0.6 }); S.sfx('gold_ting', tHigh + 0.02, { gain: 0.7 });
    W.cam.punch(tHigh, 0.03, 0.14); W.cam.shake(tHigh, 6, 0.09, 0.004);
    W.burst({ t: tHigh, at: [0, 0.05, 0.4], kind: 'dust', n: 8, r: 1.3, isl: 'plaza' });
    W.burst({ t: tHigh + 0.02, at: [0, 3.8, 0.8], kind: 'sparkle', n: 10, r: 2.0, isl: 'plaza' });
    S.sfx('glint', tPres, { gain: 0.6 });
    S.sfx('sleigh', q(0.25, 4), { gain: 0.45, dur: 1.5 });
    S.sfx('lift', tBack, { gain: 0.45 }); S.sfx('sleigh', tBack + 0.1, { gain: 0.4, dur: 1 });

    // ---------------------------------------------------------------- the hook words, standing in the snow (frame 0, whole line, and back for the loop)
    const HOOK = [...'高いほど喜ばれる？'], CW = 0.6, HP0 = [CAM0.tx - 0.32, 0.4, 2.75];
    HOOK.forEach((ch, k) => { const u = (k - (HOOK.length - 1) / 2) * CW, red = k < 2 || (k > 3 && k < 8), out = t => seg(t, tBurst + 0.04 + k * 0.025, tBurst + 0.36 + k * 0.025);   // the claim pops off with the cloud
      W.add({ a: -1, b: D + 1, isl: 'plaza', at: [HP0[0] + u, HP0[1], HP0[2]], ground: (g, t) => { if (t < END) { const c = 1 - out(t); if (c > 0.05) W.shadow(g, HP0[0] + u, 0, HP0[2], 0.3 * c, 0.2); } else if (t > tBack + 0.2) W.shadow(g, HP0[0] + u, 0, HP0[2], 0.3, 0.2); },
        draw: (g, t) => { let s = 1, dy = 0, ro = 0; if (t > END) { const v = t - (tBack + 0.15 + k * 0.04); if (v < 0) return; s = E.outBack(clamp(v / 0.24), 2); }
          else { const th = tHigh + k * 0.02; dy = hop(t - th, 0.26, 0.22); if (k === 8) { ro = 14 * pulse(t, tSore, 0.35) * Math.sin((t - tSore) * 14); dy += hop(t - tSore, 0.3, 0.35); }
            const o = out(t); if (o >= 1) return; if (o > 0) { dy += 1.9 * o * (1 - o); ro += (k % 2 ? 1 : -1) * 38 * o; s = 1 - E.inBack(o, 1.7); } }
          if (s < 0.02) return;
          W.lit(0.85, () => W.draw.extrude(g, ch, [HP0[0] + u, HP0[1] + dy, HP0[2]], { h: 0.68 * s, yaw: -8, roll: ro + (k % 2 ? 1.5 : -1.5), depth: 0.2, lw: 15, layers: 7, face: red ? H('#FF4F5E') : H('#FFFFFF'), side: red ? H('#B92A48') : H('#8FA6D8') })); } }); });

    // ---------------------------------------------------------------- the receiver, opposite him: politely unimpressed
    const RX = W.peg({ body: H('#5CC8FF'), hair: H('#8A4F2A'), style: 1, s: 1.35 }), R0 = [2.55, 0, 0.55];
    W.person(RX, t => { const back = t > END; if (back && t < tBack) return null; const s = back ? E.outBack(seg(t, tBack + 0.1, tBack + 0.4), 2) : 1; if (s < 0.02) return null;
      const u = t - tBurst; const blink = !back && ((u > 0.42 && u < 0.52) || (u > 0.68 && u < 0.78) || (u > 1.25 && u < 1.35));
      return W.warm({ x: R0[0], y: 0.02 * Math.sin(W.lp(t, 0.9)), z: R0[2], floorY: 0, yaw: lerp(-0.55, 0.05, back ? 0 : E.inOutCubic(seg(t, tBurst + 0.15, tBurst + 0.4))), s: 1.35 * s, eyes: blink ? 'closed' : 'dot', mouth: 'flat', look: back || u < 0.1 ? 0.06 : 0 }); }, { isl: 'plaza' });
    const RH = [R0[0], 2.55, R0[2]];
    for (const dt of [0.42, 0.68]) S.sfx('glance', q(tBurst + dt, 8), { gain: 0.45, pitch: dt > 0.5 ? -2 : 1, pan: 0.3 });
    W.beats.bubble({ a: q(tBurst + 0.85, 4), b: Z + 0.3, kind: '…', r: 0.32, at: [RH[0] + 0.5, RH[1] + 0.55, RH[2]] });

    // ---------------------------------------------------------------- his thought cloud: hearts pile in, then it pops like a soap bubble
    const tC = tJoy - 0.12, HB = [2.1, 4.1, 0.3], HE = [[-0.42, 0.1, 0.36], [0.36, 0.18, 0.42], [-0.02, -0.34, 0.34], [0.02, 0.42, 0.26], [-0.62, -0.26, 0.2], [0.66, -0.26, 0.22]];
    const cloudR = 0.84;
    W.add({ a: tC, b: tBurst + 0.4, layer: 'front', draw: (g, t) => {
      const p = P(...HB), hd = P(0.55, 2.35, 0.3), bu = t - tBurst; if (bu < 0) {
        const k = E.outBack(seg(t, tC, tC + 0.28), 2) * (1 + 0.16 * E.inQuad(seg(t, tGive, tBurst))), r = cloudR * p[3] * k * (1 + 0.012 * Math.sin(t * 5)); if (r < 2) return;
        [0.2, 0.48, 0.74].forEach((u, j) => { const kk = E.outBack(seg(t, tC - 0.1 + j * 0.05, tC + 0.1 + j * 0.05), 2); g.beginPath(); g.arc(lerp(hd[0], p[0] - r * 0.7, u), lerp(hd[1], p[1] + r * 0.75, u), (0.07 + 0.05 * j) * p[3] * kk, 0, W.TAU); g.fillStyle = '#FFF7FB'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#23234A'; g.stroke(); });
        const sh = 3 * seg(t, tGive, tBurst) * Math.sin(t * 60); W.draw.cloud(g, p[0] + sh, p[1], r, { tint: '#FFF3F8' });
        HE.forEach(([x, y, s], j) => { const th = tJoy + j * 0.09, e = E.outElastic(seg(t, th, th + 0.5), 0.4); if (e < 0.02) return; const bt = 1 + 0.1 * Math.max(0, Math.sin((t - tJoy) * Math.PI * 4 - j * 0.3));
          const c = [HB[0] + x * k * 0.88, HB[1] - 0 + y * k * 0.8, HB[2]]; W.lit(1, () => W.draw.heart(g, c, { s: s * 1.15 * e * bt, col: j % 2 ? H('#FF7FA8') : H('#FF4F7A') })); });
        g.save(); g.beginPath(); g.ellipse(p[0] - r * 0.62, p[1] - r * 0.52, r * 0.2, r * 0.1, -0.7, 0, W.TAU); g.fillStyle = 'rgba(255,255,255,0.95)'; g.fill(); g.restore();
      } else { const u = E.outCubic(seg(t, tBurst, tBurst + 0.3)), r = cloudR * p[3] * (1.16 + 0.5 * u); g.lineCap = 'round';
        for (let j = 0; j < 16; j++) { const a = j / 16 * W.TAU, r1 = r * (1 + 0.1 * (j % 2)), r0 = r1 - 0.42 * p[3] * (1 - u); g.beginPath(); g.moveTo(p[0] + Math.cos(a) * r0, p[1] + Math.sin(a) * r0 * 0.88); g.lineTo(p[0] + Math.cos(a) * r1, p[1] + Math.sin(a) * r1 * 0.88); g.lineWidth = 12 * (1 - u) + 1; g.strokeStyle = j % 3 ? `rgba(255,255,255,${1 - u})` : `rgba(255,150,190,${1 - u})`; g.stroke(); } }
    } });
    S.sfx('bub', tC, { note: 'G5', gain: 0.4 });
    HE.slice(0, 5).forEach((_, j) => S.sfx('heart_pop', tJoy + j * 0.09, { gain: 0.3 - 0.03 * j, pan: 0.2 }));
    S.sfx('glance', tSore, { gain: 0.5, pitch: 3 }); S.sfx('bub', tJitsu, { note: 'D6', gain: 0.2 });
    S.sfx('soap_pop', tBurst, { gain: 0.9, pan: 0.15 }); W.cam.punch(tBurst, 0.02, 0.1);
    W.burst({ t: tBurst, at: HB, kind: 'hearts', n: 9, r: 1.7, s: 0.6, floor: 0, life: 0.8, isl: 'plaza' });
    W.burst({ t: tBurst, at: HB, kind: 'sparkle', n: 12, r: 1.8, isl: 'plaza' });
  },
});
