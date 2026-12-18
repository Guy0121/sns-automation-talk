// s7.js — line 7 of vox-handsome (style E ミニチュア3D, shared engine: promos/studio/engine/e, reference API.md).
// 「つまり答えは、顔の良さで、中身まで良いと思い込まれるから。逆の損も、同時に起きています。」 — THE answer (island 'mind').
//   A          whip to the mind island, low and close over the floor between two people: the good-looking one (left, lilac) and the
//              'below average' one (right, grey) of lines 5-6. Music stop (FILM.music): つまり答えは in silence, the floor trembles.
//   答えは (end) THE DROP: 「思い込み」 letter cubes burst out of the floor one per 1/8 beat (confetti, stars, flash, shake), the camera
//              rides back to the wide two-shot. The scene emits the 'drop' cue here (right after 答えは; replaces the FILM.music default).
//   顔の良さ    the left face glints (wink, sparkles).
//   中身        a golden halo pops over the left head, a spotlight falls on it.   良い   its whole body turns gold and glows.
//   思い込      the letters ripple (one hop per 1/8 beat).   から   they flash.
//   逆の損      a dark rain cloud pops over the right head; it greys out and looks down.
//   同時に      halo and cloud pulse on the same frame (glow + lightning), both people hop together; rain until the whip.
// Everything sinks / pops out by Z + 0.6 (the mind island is in the background of the plaza shots: nothing may stay for the loop).
window.GLYPHS = (window.GLYPHS || []).concat(['思', '込']);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's7', lines: [7],
  build(S, W) {
    const N = 7;
    const w = W.win(N), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P, hex: H } = W;
    const I = W.ISO, D2R = Math.PI / 180, TAU = W.TAU;
    const ISN = W.ISL.mind ? 'mind' : w.isl, isl = W.ISL[ISN];
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);
    const FACE = isl.yaw * D2R;
    const kick = (u, tau = 0.25, wv = 15) => u <= 0 ? 0 : Math.exp(-u / tau) * Math.sin(wv * u);
    const LK = W.LOOK || {};
    const LOOK = (W.cast && W.cast.hs && W.cast.hs.LOOK) || [
      Object.assign({ cap: H('#8E93B5') }, LK.plain || { body: H('#B9BED8'), skin: H('#F3D3BC'), hair: H('#5A5468'), style: 3, ph: 0.2 }),
      Object.assign({ cap: H('#FFC23D') }, LK.average || { body: H('#FFC23D'), skin: H('#FFD7B8'), hair: H('#3A2E2A'), style: 1, ph: 0.6 }),
      Object.assign({ cap: H('#5CC8FF') }, LK.handsome || { body: H('#5CC8FF'), skin: H('#FFE3CC'), hair: H('#8A4B2A'), style: 2, ph: 0.8 })];
    const glints = (W.cast && W.cast.hs && W.cast.hs.glints) || null;

    // =========================================================== beats
    const kwE = (wd, d) => { try { return S.kwEnd(i, wd); } catch (e) { return d; } };
    const tDrop = Math.max(A + 0.75, q(kwE('答えは', w.t0 + 0.6), 2));                   // right after 答えは (on the grid)
    const tFace = Math.max(tDrop + B, q(W.kwOr(i, '顔の良さ', tDrop + 0.5), 4));
    const tHalo = Math.max(tFace + B, q(W.kwOr(i, '中身', tFace + 1), 4));
    const tGold = Math.max(tHalo + B / 4, q(W.kwOr(i, '良い', tHalo + 0.5), 4));
    const tRip = Math.max(tGold + B / 4, q(W.kwOr(i, '思い込', tGold + 0.25), 4));
    const tFlash = Math.max(tRip + B, q(W.kwOr(i, 'から', tRip + 0.6), 4));
    const tCloud = Math.max(tFlash + B, q(W.kwOr(i, '逆', tFlash + 1), 4));
    const tBoth = Math.max(tCloud + B / 4, q(W.kwOr(i, '同時', tCloud + 0.25), 4));
    const tRain = Math.max(tBoth + B / 2, q(W.kwOr(i, '起きて', tBoth + 0.5), 4));
    const tOut = q(Z + 0.05, 4);                                                                // everything leaves under the whip

    // =========================================================== letters 「思い込み」 (own cubes: rise, ripple, flash, sink)
    const TXT = [...'思い込み'], SZ = 1.15, GAP = 0.1, VROW = 1.45, cols = ['#FF5A5F', '#FFC23D', '#5CC8FF', '#2FC79B'].map(H);
    const wRow = TXT.length * SZ + (TXT.length - 1) * GAP * SZ;
    const tLet = TXT.map((_, k) => tDrop + k * B / 8), tHop = TXT.map((_, k) => tRip + k * B / 8);
    const blocks = TXT.map((ch, k) => { const u = -wRow / 2 + SZ / 2 + k * SZ * (1 + GAP), p = at(u, VROW, 0);
      return { ch, b: SZ, x: p[0], z: p[2], floor: isl.y, col: cols[k], font: '400 66px "Dela Gothic One"', ink: W.PAL.navy, dy: 56, k }; });
    for (const b of blocks) {
      const k = b.k, yaw0 = FACE + (k % 2 ? 0.05 : -0.05);
      const st = t => { const u = t - tLet[k]; if (u < 0) return null;
        let y = b.floor - SZ * 1.08 + SZ * 1.08 * E.outBack(u / 0.2, 2.6) + hop(t - tHop[k], 0.26, 0.45);
        if (t > tOut) y -= SZ * 1.15 * E.inCubic((t - tOut) / 0.25);
        const uf = t >= tFlash ? t - tFlash + 0.12 : u;                                   // drawBlock flashes white at u ~ 0.1-0.3
        return { y, yaw: yaw0 + 0.22 * Math.exp(-u / 0.12) * Math.sin(u * 38) + 0.12 * kick(t - tHop[k], 0.15, 24), u: uf }; };
      W.add({ a: tLet[k], b: tOut + 0.3, isl: ISN, at: [b.x, b.floor + SZ * 0.5, b.z],
        ground: (g, t) => { const s = st(t); if (!s) return; W.shadow(g, b.x, b.floor, b.z, SZ * 0.62 * clamp((s.y - b.floor + SZ) / SZ), 0.25);
          const u = t - tLet[k]; if (u < 0.35 && I.groundCircle(g, b.x, b.floor + 0.02, b.z, lerp(SZ * 0.5, SZ * 1.4, E.outCubic(u / 0.35)), 16)) { g.strokeStyle = `rgba(255,255,255,${0.95 * (1 - u / 0.35)})`; g.lineWidth = 5; g.stroke(); } },
        draw: (g, t) => { const s = st(t); if (s) W.draw.block(g, b, s); } });
    }
    tLet.forEach((t, k) => { S.sfx('block', t, { pitch: [0, 4, 7, 12][k], gain: 1.05, pan: (k / 3 - 0.5) * 0.6 }); W.cam.punch(t, 0.02, 0.08); });
    tHop.forEach((t, k) => S.sfx('block', t, { pitch: [12, 14, 16, 19][k], gain: 0.4, pan: (k / 3 - 0.5) * 0.6 }));
    S.sfx('swish', tOut, { gain: 0.35, pitch: -3 });
    // the floor trembles before the drop (dust where the letters will come out)
    blocks.forEach((b, k) => W.burst({ t: tDrop - B + k * B / 8, at: [b.x, isl.y + 0.02, b.z], kind: 'dust', n: 2, r: 0.7, isl: ISN }));
    W.burst({ t: tDrop, at: at(0, VROW + 0.3, 1.8), kind: 'confetti', n: 46, r: 3.4, floor: isl.y, col: ['#FF5A5F', '#FFC23D', '#5CC8FF', '#2FC79B', '#A68BFF'], isl: ISN });
    W.burst({ t: tDrop, at: at(0, VROW, 1.4), kind: 'stars', n: 10, r: 3.0, isl: ISN });
    W.flash(tDrop, 0.5, 0.1);
    S.cue('drop', tDrop);
    S.sfx('swell', tDrop - B, { dur: B, gain: 0.4 });
    S.sfx('confetti_pop', tDrop, { gain: 0.8 }); S.sfx('impact_boom', tDrop, { gain: 0.75 });
    W.burst({ t: tFlash, at: at(0, VROW, SZ + 0.2), kind: 'sparkle', n: 16, r: 2.6, isl: ISN });
    S.sfx('sparkle', tFlash, { gain: 0.6 }); W.beats.hit(tFlash, 1.2);

    // =========================================================== the two people
    const PS = 1.3, uL = -1.45, uR = 1.45, vP = -1.45;
    const pegL = W.peg(Object.assign({ s: PS }, LOOK[2])), pegR = W.peg(Object.assign({ s: PS }, LOOK[0]));
    const bL = at(uL, vP, 0), bR = at(uR, vP, 0);
    const dimL = W.pegDims({ y: isl.y, s: PS }, pegL), HEAD = dimL.head - isl.y;
    const outK = t => E.inBack(seg(t, tOut, tOut + 0.3), 1.6);
    const goldK = t => E.inOutCubic(seg(t, tGold, tGold + 0.35));
    const haloK = t => E.outBack(seg(t, tHalo, tHalo + 0.28), 2.4);
    const cloudK = t => E.outBack(seg(t, tCloud, tCloud + 0.28), 2.2);
    const greyK = t => E.inOutCubic(seg(t, tCloud, tCloud + 0.4));
    const both = t => pulse(t, tBoth, 0.3) + 0.6 * pulse(t, tRain, 0.3);
    function stL(t) { if (t < A - 0.1) return null; const o = outK(t); if (o >= 0.999) return null;
      const st = { x: bL[0], y: isl.y + 0.025 * Math.sin(W.lp(t, 1.3) + 1) + hop(t - tBoth, 0.3, 0.3) + hop(t - tGold, 0.22, 0.12), z: bL[2], floorY: isl.y,
        yaw: FACE + 0.22, s: PS * (1 - o), eyes: 'dot', mouth: 'smile', look: -0.04, blush: 1 };
      if (t >= tFace && t < tHalo) { st.wink = 1; st.mouth = 'grin'; }
      if (t >= tGold) { st.eyes = 'happy'; st.mouth = 'grin'; }
      const gk = goldK(t); if (gk > 0) st.glow = 0.3 * gk + 0.45 * pulse(t, tGold, 0.35) + 0.5 * both(t);
      st.over = g => { pour(g, st, gk); if (glints) glints(g, st, pegL, t, 1 + 1.5 * pulse(t, tFace, 0.35)); halo(g, st, t); };
      return st; }
    function stR(t) { if (t < A - 0.1) return null; const o = outK(t); if (o >= 0.999) return null;
      const gk = greyK(t);
      const st = { x: bR[0], y: isl.y + 0.02 * Math.sin(W.lp(t, 1.3) + 2) + hop(t - tBoth, 0.3, 0.3), z: bR[2], floorY: isl.y,
        yaw: FACE - 0.22, s: PS * (1 - o), q: 1 - 0.07 * gk, eyes: 'dot', mouth: 'smile', look: -0.04, sat: lerp(1, 0.35, gk) };
      if (t >= tCloud) { st.eyes = 'sad'; st.mouth = 'frown'; st.look = -0.12; }
      st.over = g => cloud(g, st, t);
      return st; }
    W.person(pegL, stL, { a: A - 0.1, b: tOut + 0.35, isl: ISN });
    W.person(pegR, stR, { a: A - 0.1, b: tOut + 0.35, isl: ISN });

    // 良い: gold pours down the body from the head (as line 4: the part above a falling level is drawn gold; props.js W.drawPegPour)
    const GOLD = H('#FFC93D'), pegGold = Object.assign({}, pegL, { skin: W.lerpC(pegL.skin, GOLD, 0.2), hair: W.lerpC(pegL.hair, GOLD, 0.35) });
    function pour(g, st, gk) {
      if (gk <= 0.001) return; const d = W.pegDims(st, pegL), yl = lerp(d.head + d.rh * 1.1, st.y - 0.05, gk), p0 = P(st.x, yl, st.z); if (p0[2] < 0.5) return;
      g.save(); g.beginPath(); g.rect(-50, -50, 1180, p0[1] + 50); g.clip(); W.drawPeg(g, pegGold, Object.assign({}, st, { body: GOLD, over: null })); g.restore();
    }
    // halo: a golden ring floating over the head (+ a soft glow); drawn after the peg (props.js W.draw.halo when present)
    function halo(g, st, t) {
      const k = haloK(t) * (1 - outK(t)); if (k < 0.01) return;
      const hd = W.pegDims(st, pegL).head, y = hd + 0.42 * PS + 0.05 * Math.sin(W.lp(t, 1.1)) + 0.2 * (1 - k), r = 0.36 * PS * k * (1 + 0.15 * both(t));
      const c = P(st.x, y, st.z); if (c[2] < 0.6) return;
      if (W.draw.halo) { W.draw.halo(g, [st.x, y, st.z], { r, th: 0.09 * PS, glow: 0.7 + 0.5 * both(t) }); return; }
      W.glowAt(g, c, (0.9 + 0.5 * both(t)) * c[3] * k, '255,228,120', 0.55 + 0.35 * both(t));
      if (I.groundCircle(g, st.x, y, st.z, r, 28)) {
        g.lineJoin = 'round'; g.strokeStyle = '#23234A'; g.lineWidth = Math.max(4, 0.16 * c[3] * k); g.stroke();
        g.strokeStyle = '#F2B731'; g.lineWidth = Math.max(3, 0.11 * c[3] * k); g.stroke();
        g.strokeStyle = '#FFF2A8'; g.lineWidth = Math.max(1.5, 0.045 * c[3] * k); g.stroke(); }
    }
    // dark cloud: puffs over the head, rain under it from 逆, a lightning zap on 同時に
    const PUFF = [[-0.42, 0, 0.3], [0, 0.12, 0.38], [0.4, 0.02, 0.3], [-0.2, -0.12, 0.26], [0.2, -0.1, 0.27]];
    function cloud(g, st, t) {
      const k = cloudK(t) * (1 - outK(t)); if (k < 0.01) return;
      const hd = W.pegDims({ y: st.y, s: PS }, pegR).head, cy = hd + 1.05 * PS + 0.06 * Math.sin((t - tCloud) * 5), side = [Math.cos(st.yaw), -Math.sin(st.yaw)];
      // rain first (behind the puffs)
      const rr = seg(t, tCloud + 0.15, tCloud + 0.4) * (1 - outK(t));
      if (rr > 0.01) { g.lineCap = 'round';
        for (let j = 0; j < 9; j++) { const ph = ((t - tCloud) * 2.2 + j * 0.37) % 1, ox = (j / 8 - 0.5) * 0.9 * PS, p0 = P(st.x + side[0] * ox, cy - 0.2 - ph * 1.6, st.z + side[1] * ox), p1 = P(st.x + side[0] * ox, cy - 0.38 - ph * 1.6, st.z + side[1] * ox);
          if (p0[2] < 0.6) continue; g.strokeStyle = `rgba(120,160,230,${(0.85 * rr * (1 - ph * 0.6)).toFixed(3)})`; g.lineWidth = Math.max(2, 0.035 * p0[3]); g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke(); } }
      const sh = 1 + 0.18 * pulse(t, tBoth, 0.2);
      for (const [u, h, r] of PUFF) { const c = P(st.x + side[0] * u * PS * k, cy + h * PS * k, st.z + side[1] * u * PS * k); if (c[2] < 0.6) continue;
        I.toonSphere(g, c, r * PS * k * sh * c[3], H('#6E6A8C'), 1); }
      const zap = pulse(t, tBoth, 0.12) + 0.7 * pulse(t, tRain, 0.12);
      if (zap > 0.05) { const c = P(st.x + side[0] * 0.42 * PS, cy - 0.42 * PS, st.z + side[1] * 0.42 * PS); W.draw.zap(g, c[0], c[1] + 0.12 * c[3], 0.3 * c[3] * Math.min(1, zap + 0.3), 0.25, '#FFE45C', 3); }
    }
    // spotlight on the left person from 中身
    W.add({ a: tHalo - 0.02, b: tOut + 0.3, isl: ISN, at: bL, draw: () => {},
      ground: (g, t) => W.draw.spot(g, bL, { r: 1.0, a: E.outCubic(seg(t, tHalo, tHalo + 0.2)) * (1 - outK(t)) * (0.85 + 0.3 * both(t)), top: [bL[0], bL[1] + 9, bL[2]] }) });
    // the beat effects
    W.burst({ t: tFace, at: [bL[0], isl.y + HEAD + 0.1, bL[2]], kind: 'sparkle', n: 14, r: 1.1, col: ['#FFF6BE', '#FFFFFF', '#FFC94D'], isl: ISN });
    S.sfx('glint', tFace, { gain: 0.8, pan: -0.4 }); S.sfx('sparkle', tFace, { gain: 0.45, pan: -0.4 });
    S.sfx('spot_on', tHalo, { gain: 0.6, pan: -0.4 }); S.sfx('bub', tHalo, { note: 'B5', gain: 0.45, pan: -0.4 }); W.cam.punch(tHalo, 0.012, 0.1);
    S.sfx('glow', tGold, { gain: 0.65, pan: -0.4 });
    W.burst({ t: tGold, at: [bL[0], isl.y + 1.2, bL[2]], kind: 'sparkle', n: 12, r: 1.2, col: ['#FFE98A', '#FFFFFF', '#FFD23F'], isl: ISN });
    S.sfx('thud', tCloud, { gain: 0.55, pan: 0.4 }); S.sfx('deny', tCloud, { gain: 0.5, pan: 0.4 }); W.cam.punch(tCloud, 0.014, 0.1);
    W.burst({ t: tCloud, at: [bR[0], isl.y + HEAD + 0.85, bR[2]], kind: 'poof', n: 7, r: 0.9, isl: ISN });
    S.sfx('glow', tBoth, { gain: 0.6, pan: -0.4 }); S.sfx('zap_small', tBoth, { k: 0.6, gain: 0.6, pan: 0.4 });
    S.sfx('boing', tBoth, { gain: 0.35 }); S.cue('hit', tBoth, { vel: 0.9 });
    W.beats.hit(tBoth, 2); W.flash(tBoth, 0.2, 0.07, '255,240,200');
    S.sfx('bub', tRain, { note: 'E6', gain: 0.35, pan: -0.4 }); S.sfx('zap_small', tRain, { k: 0.3, gain: 0.35, pan: 0.4 });
    S.sfx('coin_poof', tOut, { gain: 0.3 });

    // =========================================================== camera
    const low = at(0, -0.4, 1.35);
    W.cam.key(A, { yaw: isl.yaw + 5, pitch: 6, d: 10.2, f: 1650, tx: low[0], ty: low[1], tz: low[2], roll: 0 }, 0.5, 'outExpo');
    S.sfx('whoosh', A, { dur: 0.5, pitch: 1, sub: true, gain: 1 });
    W.cam.key(A + 0.5, { d: 9.0, pitch: 5 }, tDrop - A - 0.5, 'inSine');
    W.cam.add(tDrop - B, tDrop, t => ({ roll: 0.5 * Math.sin(t * 90) * seg(t, tDrop - B, tDrop) }));
    const wideA = W.cam.frame(isl, { u: 0, v: -0.2, h: 1.45, dyaw: -6, pitch: 19, d: 11.4, f: 1750 });
    W.cam.key(tDrop, wideA, 0.45, 'outExpo');
    W.cam.shake(tDrop, 18, 0.14, 0.02); W.cam.punch(tDrop, 0.06, 0.15);
    W.cam.orbit(tDrop + 0.45, Z - 0.05, 3.2, 0.3);
    { const tg = at(0.1, -0.5, 1.6); W.cam.key(tHalo - B / 8, { tx: tg[0], ty: tg[1], tz: tg[2], d: 10.9, pitch: 18 }, 0.5, 'inOutCubic'); }
    { const tg = at(0, -0.3, 1.55); W.cam.key(tCloud - B / 8, { tx: tg[0], ty: tg[1], tz: tg[2], d: 11.6, pitch: 19 }, 0.45, 'inOutCubic'); }
    W.focus(A, Z + 0.1, () => ({ y: 1040, half: 500 }));
  },
});
