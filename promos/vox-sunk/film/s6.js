// s6.js — line 6 of vox-sunk (style E ミニチュア3D): the explanation. 「払ったお金は戻らないのに、払ったという事実だけが、次の判断を引っ張るのです。」
// Tiny islet. 払った: a gold coin drops and thuds in; 戻らない: it sinks into a mound and a grave-like sign 「もどらない」 rises beside it.
// 事実: a see-through gold coin (the fact of having paid) floats up out of the mound. The next plate pops up on a stand at the right. 判断を引っ張る:
// a HEAVY rope (the contrast to L5's thin band) snaps from the buried coin round the hero's ankle and drags him toward the plate: he strains, leans
// back, and is pulled one hop at a time. A stand-in of the hero (same peg spec) acts on the islet; the real hero is hidden for this window.
// Colour stays muted (0.55) until the L7 drop.
window.GLYPHS = (window.GLYPHS || []).concat(['も', 'ど', 'ら', 'な', 'い']);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's6', lines: [6],
  build(S, W) {
    const N = 6, K = window.SUNKB;
    const w = W.win(N), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W, H = W.hex, PAL = W.PAL, D2R = Math.PI / 180, TAU = W.TAU;
    const isl = W.ISL[w.isl], YAW = isl.yaw * D2R;
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);
    const kw = (word, d) => W.kwOr(i, word, d);
    const HERO = W.hero.peg, HS = 1.35;

    // ------------------------------------------------------------------ beats
    const tLand = q(Math.max(A + 0.75, kw('お金', A + 0.7)), 4);              // the coin lands
    const tFall = tLand - 0.375;
    const tBury = Math.max(tLand + B / 2, q(kw('戻らない', tLand + 0.5), 4));  // it sinks, the sign rises
    const tFact = q(kw('払ったという', tBury + 1.0), 4);                       // the see-through coin floats up
    const tPlate = Math.max(tFact + B, q(kw('事実', tFact + 0.8), 4));         // the next plate pops up
    const tRope = Math.max(tPlate + B, q(kw('次の', tPlate + 0.8), 4));        // the heavy rope snaps on
    const tPull = Math.max(tRope + B / 2, q(kw('引っ張る', tRope + 0.7), 4));
    const tSt = [tRope + B / 4, tRope + B / 2 + B / 4, tRope + B + B / 4];   // hero is dragged one hop at a time

    // ------------------------------------------------------------------ the world on the islet
    const COIN = at(0.7, -0.05), PLATE = at(1.75, 0.95), SIGN = at(-0.75, -1.35);
    const HERO0 = at(-1.75, 0.55);
    const FACE = isl.F;                                                  // unit vector toward the island's front camera (the coin faces it)
    const hero = t => {            // position (x, z) of the stand-in: three drags toward the coin / plate
      let u = 0; tSt.forEach((ts, k) => { u += [0.17, 0.17, 0.21][k] * E.outBack(seg(t, ts, ts + 0.22), 1.6); });
      const d = [COIN[0] - HERO0[0], COIN[2] - HERO0[2]], m = Math.hypot(d[0], d[1]); return [HERO0[0] + d[0] / m * u * 1.4 + 0, HERO0[2] + d[1] / m * u * 1.4]; };
    const dirToCoin = (p) => { const d = [COIN[0] - p[0], COIN[2] - p[1]], m = Math.hypot(d[0], d[1]) || 1; return [d[0] / m, d[1] / m]; };

    // mound + coin + sign (one drawable per object so the painter sorts them with the peg)
    const coinY = t => { if (t < tFall) return null; const f = clamp((t - tFall) / 0.375), land = t >= tLand;
      if (!land) return COIN[1] + 0.62 + 4.4 * (1 - E.inQuad(f));
      const u = t - tLand, bounce = 0.22 * hop(u, 0.3, 1) * (t < tBury ? 1 : 0);
      return COIN[1] + 0.62 + bounce - 0.3 * E.inOutCubic(seg(t, tBury, tBury + 0.35)); };
    W.add({ a: tFall - 0.1, b: Z + 0.6, isl: w.isl, at: [COIN[0], COIN[1] + 0.5, COIN[2]],
      ground: (g, t) => { if (t > tFall) W.shadow(g, COIN[0], COIN[1], COIN[2], 0.8, 0.22 * clamp((t - tFall) / 0.375)); },
      draw: (g, t) => { const cy = coinY(t); if (cy === null) return;
        const buried = E.inOutCubic(seg(t, tBury, tBury + 0.35)), sq = 1 + 0.08 * K.kick(t - tLand, 0.12, 28);
        const spin = t < tLand ? (1 - E.inQuad(clamp((t - tFall) / 0.375))) * 7 : 0;
        W.draw.coin(g, [COIN[0], cy, COIN[2]], { r: 0.6 * sq, n: [FACE[0] * Math.cos(spin) + 0.0, Math.sin(spin) * 0.6, FACE[2] * Math.cos(spin)], glint: pulse(t, tLand + 0.05, 0.15), glintPos: seg(t, tLand, tLand + 0.3) });
        const mk = E.outBack(seg(t, tBury - 0.02, tBury + 0.3), 1.6) * 1 + (t < tBury ? 0 : 0);
        if (mk > 0.01) { W.draw.cyl(g, [COIN[0], COIN[1], COIN[2]], { r: 0.86 * mk, h: 0.2 * mk, n: 18, col: H('#A97B52'), top: H('#7A5638') });
          W.draw.cyl(g, [COIN[0] + 0.02, COIN[1] + 0.19 * mk, COIN[2] - 0.02], { r: 0.62 * mk, h: 0.07 * mk, n: 14, col: H('#B68B60'), top: H('#8A6642') }); } } });
    S.sfx('coin_drop', tFall, { dur: 0.375, gain: 0.5 }); S.sfx('bag_thud', tLand, { gain: 0.8 }); S.sfx('coin_bounce', tLand + 0.0625, { pitch: 0, gain: 0.55 });
    W.cam.punch(tLand, 0.018, 0.1); W.burst({ t: tLand, at: [COIN[0], COIN[1] + 0.1, COIN[2]], kind: 'dust', n: 6, r: 0.9, isl: w.isl });
    S.sfx('thud', tBury, { gain: 0.8 }); W.burst({ t: tBury, at: [COIN[0], COIN[1] + 0.2, COIN[2]], kind: 'dust', n: 9, r: 1.3, isl: w.isl });
    W.beats.hit(tBury, 1.6);

    // the grave-like sign 「もどらない」: post + board with the text mapped onto its face (W.faceT)
    const SIGNH = 0.95, BW = 1.6, BH = 0.72;
    W.add({ a: tBury - 0.05, b: Z + 0.6, isl: w.isl, at: [SIGN[0], SIGN[1] + 0.7, SIGN[2]],
      ground: (g, t) => { if (t > tBury) W.shadow(g, SIGN[0], SIGN[1], SIGN[2], 0.8, 0.18); },
      draw: (g, t) => { const u = E.outBack(seg(t, tBury + 0.2, tBury + 0.55), 2.0); if (u < 0.02) return; const tilt = 0.05 * K.kick(t - tBury - 0.45, 0.2, 22);
        W.draw.box(g, SIGN, { sx: 0.2, sy: SIGNH * u, sz: 0.2, col: H('#9A7A62'), yaw: isl.yaw });
        const y0 = SIGNH * u, c = [SIGN[0], SIGN[1] + y0, SIGN[2]], fs = BW / 2;
        W.draw.box(g, [c[0], c[1] - 0.05, c[2]], { sx: BW, sy: BH * u, sz: 0.16, col: H('#F4F0FF'), top: H('#FFFFFF'), yaw: isl.yaw });
        const R = isl.R, p = (du, dh) => [c[0] + R[0] * du + FACE[0] * 0.085, c[1] - 0.05 + dh * u + 0.0, c[2] + R[2] * du + FACE[2] * 0.085];
        const tl = P(...p(-fs, BH)), tr = P(...p(fs, BH)), bl = P(...p(-fs, 0));
        if (tl[2] > 0.5) { g.save(); W.faceT(g, tl, tr, bl, 300, 123); g.fillStyle = '#23234A'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.font = '900 64px "Zen Maru Gothic"'; g.fillText('もどらない', 150 + tilt * 40, 66); g.strokeStyle = '#FF4F5E'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(28, 108); g.lineTo(272, 108); g.stroke(); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); } } });
    S.sfx('wall_rise', tBury + 0.25, { gain: 0.8 });

    // the see-through coin = "the fact of having paid": floats up out of the mound, hovers, pulses
    W.add({ a: tFact - 0.05, b: Z + 0.6, isl: w.isl, at: [COIN[0], COIN[1] + 2.4, COIN[2]],
      draw: (g, t) => { const u = E.outCubic(seg(t, tFact, tFact + 0.5)); if (u < 0.02) return;
        const c = [COIN[0] - 0.05, COIN[1] + 0.9 + 1.25 * u + 0.08 * Math.sin((t - tFact) * 3.2), COIN[2]], pc = P(...c);
        W.glowAt(g, pc, 1.5 * pc[3] * (0.7 + 0.3 * Math.sin((t - tFact) * 6)), '255,226,110', 0.5 * u);
        W.withAlpha(g, 0.62 * u, gg => W.draw.coin(gg, c, { r: 0.5 * (0.6 + 0.4 * u), n: FACE, glint: 0.4 + 0.3 * Math.sin((t - tFact) * 4) }), 'rgba(255,236,170,0.35)'); } });
    S.sfx('ghost', tFact, { gain: 0.8 }); S.sfx('glow', tFact + 0.25, { gain: 0.35 });

    // the next plate on a stand (right)
    const PPOP = t => E.outBack(seg(t, tPlate, tPlate + 0.28), 2.2);
    W.add({ a: tPlate - 0.05, b: Z + 0.6, isl: w.isl, at: [PLATE[0], PLATE[1] + 0.6, PLATE[2]],
      ground: (g, t) => { if (t > tPlate) W.shadow(g, PLATE[0], PLATE[1], PLATE[2], 0.7, 0.2); },
      draw: (g, t) => { const u = PPOP(t); if (u < 0.01) return;
        W.draw.cyl(g, PLATE, { r: 0.5 * u, h: 0.62 * u, n: 14, col: H('#E7D9C6'), top: H('#F4EADB') });
        W.draw.plate(g, [PLATE[0], PLATE[1] + 0.62 * u, PLATE[2]], { r: 0.62 * u, col: H('#FFF8EA'), food: H('#FF9F45') });
        const gl = W.P(PLATE[0], PLATE[1] + 0.95 * u, PLATE[2]); W.glowAt(g, gl, 0.9 * gl[3], '255,200,110', 0.35 * u * (0.7 + 0.3 * Math.sin(t * 7))); } });
    S.sfx('bub', tPlate, { note: 'B5', gain: 0.55, pan: 0.3 }); S.sfx('sparkle', tPlate + 0.125, { gain: 0.35, pan: 0.3 });
    W.burst({ t: tPlate + 0.05, at: [PLATE[0], PLATE[1] + 1.0, PLATE[2]], kind: 'sparkle', n: 8, r: 0.9, isl: w.isl });

    // ------------------------------------------------------------------ the stand-in hero
    const hero3 = t => { const p = hero(t); return [p[0], HERO0[1], p[1]]; };
    const ankle = t => { const p = hero3(t), d = dirToCoin([p[0], p[2]]); return [p[0] + d[0] * 0.12, p[1] + 0.32, p[2] + d[1] * 0.12]; };
    const ANCHOR = [COIN[0] - 0.4, COIN[1] + 0.72, COIN[2] + 0.12];
    const taut = t => E.outCubic(seg(t, tRope + 0.08, tRope + 0.3));
    W.hero.override(A - 0.12, Z + 0.7, () => null);                       // the real hero rests; his stand-in works here
    W.person(HERO, t => {
      const p = hero3(t), dc = dirToCoin([p[0], p[2]]), tg = tRope <= t ? 1 : 0;
      let yaw = lerp(YAW + 0.25 * Math.sin(t * 0.9), K.face(p, [COIN[0], 0, COIN[2]]), 0);
      const toCoin = E.inOutCubic(seg(t, tBury, tBury + 0.4)) * (1 - E.inOutCubic(seg(t, tPlate, tPlate + 0.3)));
      const toPlate = E.inOutCubic(seg(t, tPlate, tPlate + 0.3));
      yaw = lerp(YAW + 0.2 * Math.sin(t * 0.9), K.face(p, COIN), toCoin * 0.9);
      yaw = lerp(yaw, K.face(p, PLATE), toPlate);
      const st = { x: p[0], y: p[1] + 0.02 * Math.sin(t * 5.5) * (1 - tg), z: p[2], floorY: p[1], yaw, s: HS, q: 1, eyes: 'dot', mouth: 'smile', eyeDrop: 0.1 };
      if (t >= tBury && t < tFact) { st.eyes = 'sad'; st.mouth = 'frown'; }
      else if (t >= tFact && t < tPlate) { st.eyes = 'wide'; st.mouth = 'o'; st.look = -0.1; }
      else if (t >= tPlate && t < tRope) { st.eyes = 'happy'; st.mouth = 'grin'; }
      else if (t >= tRope) { st.eyes = 'sad'; st.mouth = 'frown'; }
      if (t >= tRope) {                                                  // strains: leans back from the coin, squashed, hands up and shaking
        const k = taut(t), sh = Math.sin((t - tRope) * 34);
        st.lean = [-dc[0] * 0.3 * k + 0.02 * sh, -dc[1] * 0.3 * k]; st.q = 1 - 0.08 * k + 0.02 * sh * k;
        const sc = W.pegDims({ y: 0, s: HS }, HERO).chest;
        st.hands = [-1, 1].map(sd => { const r = W.restHand(st, HERO, sd), c = W.local(st, sd * 0.62 * HS, sc + 0.35 + 0.12 * Math.sin((t - tRope) * 22 + sd), 0.18);
          return [lerp(r[0], c[0], k), lerp(r[1], c[1], k), lerp(r[2], c[2], k)]; });
        tSt.forEach(ts => { st.y += hop(t - ts, 0.2, 0.12); });
      }
      return st; }, { a: A - 0.1, b: Z + 0.6, isl: w.isl });
    W.beats.bubble({ a: tFact + 0.15, b: tPlate, kind: '…', at: t => { const p = hero3(t); return [p[0], p[1] + 3.0, p[2]]; }, r: 0.4 });
    W.beats.bubble({ a: tPlate + 0.1, b: tRope, kind: '！', at: t => { const p = hero3(t); return [p[0], p[1] + 3.0, p[2]]; }, r: 0.4, sound: 'glance' });

    // the heavy rope: coin (mound) -> ankle; it snaps on at tRope, sags a little while slack, stays taut and shakes while he is dragged
    W.add({ a: tRope - 0.05, b: Z + 0.6, isl: w.isl, at: [(COIN[0] + HERO0[0]) / 2, COIN[1] + 0.5, (COIN[2] + HERO0[2]) / 2],
      draw: (g, t) => { if (t < tRope) return; const e = ankle(t), grow = E.outCubic(seg(t, tRope, tRope + 0.09)), tip = K.mix(ANCHOR, e, grow), k = taut(t);
        const sag = lerp(0.5, 0.02, k) + 0.04 * Math.sin((t - tRope) * 30) * k;
        K.rope(W, g, K.sag(ANCHOR, tip, 16, sag, 0.02 * k, t * 40), { lw: 0.2, col: H('#D9955B'), twist: true, ph: (t - tRope) * 30 });
        if (grow > 0.95) { const p = P(e[0], e[1], e[2]); if (p[2] > 0.5) { g.lineWidth = Math.max(3, 0.1 * p[3]); g.strokeStyle = W.rgb(PAL.navy, 1, 1); g.beginPath(); g.ellipse(p[0], p[1], 0.2 * p[3], 0.1 * p[3], 0, 0, TAU); g.stroke();
          g.lineWidth = Math.max(2, 0.06 * p[3]); g.strokeStyle = W.rgb(H('#D9955B'), 1, 1); g.beginPath(); g.ellipse(p[0], p[1], 0.2 * p[3], 0.1 * p[3], 0, 0, TAU); g.stroke(); } } } });
    S.sfx('rubber_twang', tRope, { gain: 0.6 }); S.sfx('impact_small', tRope, { gain: 0.6 }); S.sfx('tug', tRope + 0.125, { dur: Z - tRope - 0.25, gain: 0.55 });
    W.beats.hit(tRope, 1.8);
    tSt.forEach((ts, k) => { S.sfx('step', ts, { gain: 0.6, pan: -0.2 + 0.1 * k }); S.sfx('sel', ts, { pitch: 2 * k, gain: 0.4 }); W.cam.punch(ts, 0.01, 0.1);
      W.burst({ t: ts, at: [hero3(ts + 0.2)[0], isl.y + 0.1, hero3(ts + 0.2)[2]], kind: 'dust', n: 4, r: 0.6, isl: w.isl }); });

    // ------------------------------------------------------------------ colour (muted until the answer) + camera
    W.grade(A - 0.2, Z + 0.25, t => 0.45);
    W.beats.whip(A, w.isl, { dur: 0.55, dyaw: 12, pitch: 15, d: 10.2, h: 1.5, u: 0.15, v: 0.2 });
    W.cam.orbit(A + 0.55, tRope - 0.1, 4, 0.3);
    W.cam.key(tFact - 0.1, { d: 9.4, pitch: 13 }, 0.8, 'inOutCubic');
    W.cam.key(tRope - 0.12, { d: 8.4, pitch: 11 }, 0.5, 'outCubic');
    W.cam.shake(tRope, 6, 0.12, 0.006);
    W.cam.orbit(tRope + 0.3, Z - 0.05, -3, 0.3);
  },
});
