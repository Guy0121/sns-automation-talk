// s7.js — line 7 of vox-sunk (style E ミニチュア3D): THE ANSWER. 「つまり答えは、払った分が惜しくて、もう戻らないお金を、取り返そうとするから。」
// Scale island (stone floor). つまり答えは: silence, muted colour, the camera creeps in low, a spotlight ring and a half-buried gold coin that pulses
// like a heartbeat. 払った分 = THE drop (the config's 'drop' cue is on the same word): colour floods back, flash, the 3D letters 「元を取りたい」 rise
// (one per 1/8 beat), confetti. 戻らない: 「もう戻らない」 slams down in dark blocks right in front of it (hit 3), the coin sags. 取り返そう: six small pegs
// pop in behind, each with a plate, and all reach for their plates in unison, once per half beat, until the whip to the plaza.
window.GLYPHS = (window.GLYPHS || []).concat(['元', 'を', '取', 'り', 'た', 'い', 'も', 'う', '戻', 'ら', 'な']);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's7', lines: [7],
  build(S, W) {
    const N = 7, K = window.SUNKB;
    const w = W.win(N), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W, H = W.hex, PAL = W.PAL, D2R = Math.PI / 180, TAU = W.TAU;
    const isl = W.ISL[w.isl], YAW = isl.yaw * D2R, FACE = isl.F;
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);
    const kw = (word, d) => W.kwOr(i, word, d);

    // ------------------------------------------------------------------ beats
    const tDrop = q(kw('払った分', L[i].t0 + 1.15), 4);              // THE drop (same word as FILM.music 'drop')
    const tLet = [0, 1, 2, 3, 4, 5].map(k => tDrop + k * B / 8);     // 元 を 取 り た い: one per 1/8 beat
    const tSlam = Math.max(tDrop + 2 * B, q(kw('もう戻らない', tDrop + 1.5), 4));   // 「もう戻らない」 slams
    const tPegs = Math.max(tSlam + B, q(kw('お金を', tSlam + 0.8), 4));              // six pegs pop in
    const tReach0 = Math.max(tPegs + 6 * B / 4 + B / 2, q(kw('取り返', tPegs + 1.0), 4));
    const tReach = [0, 1, 2, 3, 4].map(k => tReach0 + k * B / 2).filter(t => t < Z - 0.2);

    // ------------------------------------------------------------------ layout (island-local): pegs far, row 1 back, row 2 front, the coin nearest
    const ROW1 = at(0, -2.5, 0), ROW2 = at(0, 0.55, 0), COIN = at(0, 3.9, 0), PEGV = -5.7;
    const LS = 1.3;

    // spotlight ring on the floor where the letters will stand: it comes on in the silence and flares on the drop
    const tSpot = q(A + 0.55, 4);
    W.add({ a: tSpot - 0.05, b: Z + 0.6, isl: w.isl, layer: 'obj', at: [ROW1[0], ROW1[1], ROW1[2]],
      ground: (g, t) => { const u = E.outCubic(seg(t, tSpot, tSpot + 0.35)); if (u < 0.01) return;
        const a = (0.6 + 0.4 * pulse(t, tDrop, 0.4)) * u * (t < tDrop ? 1 : 0.55);
        const mid = [(ROW1[0] + ROW2[0]) / 2, ROW1[1], (ROW1[2] + ROW2[2]) / 2]; if (W.ISO.groundCircle(g, mid[0], mid[1] + 0.02, mid[2], 5.1 * (0.9 + 0.1 * u), 40)) { g.fillStyle = `rgba(255,246,200,${(0.22 * a).toFixed(3)})`; g.fill(); g.lineWidth = 6; g.strokeStyle = `rgba(255,255,255,${(0.6 * a).toFixed(3)})`; g.stroke(); } },
      draw: () => {} });
    S.sfx('spot_on', tSpot, { gain: 0.5 });

    // ------------------------------------------------------------------ the sunk coin on the floor: heartbeat in the silence, a kick on every slam
    const hb = []; for (let t = q(A + 0.3, 4); t < tDrop - 0.15; t += B) hb.push(t);
    const COINR = 1.0, beatP = t => { let p = 0; for (const th of hb) p = Math.max(p, pulse(t, th, 0.16)); p = Math.max(p, 0.6 * pulse(t, tDrop, 0.25), 0.9 * pulse(t, tSlam, 0.3));
      if (t > tDrop) { const ph = ((t - tDrop) / B) % 1; p = Math.max(p, 0.35 * Math.exp(-ph / 0.18)); } return p; };
    W.add({ a: A - 0.1, b: Z + 0.6, isl: w.isl, at: [COIN[0], COIN[1] + 0.8, COIN[2]],
      ground: (g, t) => { W.shadow(g, COIN[0], COIN[1], COIN[2], 1.2 + 0.2 * beatP(t), 0.22);
        let tp = null; for (const th of hb) if (t >= th) tp = th; if (t >= tDrop) tp = tDrop + Math.floor((t - tDrop) / B) * B; if (tp !== null) { const u = (t - tp) / 0.5; if (u < 1 && W.ISO.groundCircle(g, COIN[0], COIN[1] + 0.02, COIN[2], 1.3 + 1.6 * E.outCubic(u), 28)) { g.lineWidth = 7 * (1 - u); g.strokeStyle = `rgba(255,214,90,${(0.8 * (1 - u)).toFixed(3)})`; g.stroke(); } } },
      draw: (g, t) => { const bp = beatP(t), sink = 0.1 * E.outCubic(seg(t, tSlam, tSlam + 0.2)), cy = COIN[1] + 1.0 - sink + 0.03 * Math.sin(t * 2.1);
        const pc = P(COIN[0], cy + 0.3, COIN[2]); W.glowAt(g, pc, (2.2 + 1.4 * bp) * pc[3] * 0.5, '255,214,90', 0.22 + 0.45 * bp);
        W.draw.coin(g, [COIN[0], cy, COIN[2]], { r: COINR * (1 + 0.1 * bp), n: FACE, glint: pulse(t, tDrop, 0.3), glintPos: seg(t, tDrop, tDrop + 0.4) });
        W.draw.cyl(g, COIN, { r: 1.15, h: 0.2, n: 20, col: H('#A97B52'), top: H('#7A5638') });
        W.draw.cyl(g, [COIN[0], COIN[1] + 0.19, COIN[2]], { r: 0.85, h: 0.06, n: 16, col: H('#B68B60'), top: H('#8A6642') }); } });
    hb.forEach((t, k) => S.sfx('heartbeat', t, { gain: 0.55 + 0.1 * k }));
    for (let t = tDrop + B; t < Z - 0.2; t += B) S.sfx('lamp_tick', t, { k: 0.3 + 0.5 * ((t - tDrop) / (Z - tDrop)), gain: 0.14 });

    // ------------------------------------------------------------------ the letters: 「元を取りたい」 rises on the drop; 「もう戻らない」 slams in front
    W.blocks({ text: '元を取りたい', at: ROW1, yaw: isl.yaw, size: LS, gap: 0.1, times: tLet, isl: w.isl, cols: ['#FF9F45', '#FFC23D', '#FF5A5F', '#FFC23D', '#FF9F45', '#FF5A5F'] });
    const SC = [0, 2, 4, 7, 9, 12];
    tLet.forEach((t, k) => { S.sfx('block', t, { pitch: SC[k], gain: 0.8, pan: (k / 5 - 0.5) * 0.6 }); W.cam.punch(t, 0.012, 0.08); });
    const tS2 = [0, 1, 2, 3, 4, 5].map(k => tSlam + k * 0.03);
    W.blocks({ text: 'もう戻らない', at: ROW2, yaw: isl.yaw, size: LS, gap: 0.1, times: tS2, isl: w.isl, cols: ['#5B5F97', '#6B5BA8', '#5B5F97', '#6B5BA8', '#5B5F97', '#6B5BA8'], jitter: 3 });
    S.sfx('impact_boom', tSlam, { gain: 0.95 }); S.sfx('block', tSlam, { pitch: -5, gain: 0.9 }); S.sfx('thud', tSlam + 0.0625, { gain: 0.8 });
    W.beats.hit(tSlam, 3);
    W.burst({ t: tSlam + 0.1, at: [ROW2[0], ROW2[1] + 0.4, ROW2[2] + 0.6], kind: 'dust', n: 14, r: 3.2, isl: w.isl });

    // the drop: colour floods back, flash, confetti, stars
    S.sfx('impact_boom', tDrop, { gain: 0.9 }); S.sfx('confetti_pop', tDrop + 0.125, { gain: 0.85 }); S.sfx('bloom', tDrop + 0.125, { gain: 0.5 });
    W.burst({ t: tDrop + 0.05, at: [ROW1[0], ROW1[1] + 2.2, ROW1[2] + 0.5], kind: 'confetti', n: 30, r: 3.8, col: ['#FF5A5F', '#FFD23F', '#5CC8FF', '#2FC79B', '#A68BFF'], isl: w.isl });
    W.burst({ t: tDrop + 0.1, at: [ROW1[0], ROW1[1] + 1.2, ROW1[2]], kind: 'stars', n: 14, r: 3.2, isl: w.isl });
    W.beats.hit(tDrop, 3);
    W.grade(A - 0.1, tDrop + 0.3, t => t < tDrop - 0.02 ? lerp(0.45, 0.3, E.inOutSine(seg(t, A, A + 0.5))) : lerp(0.3, 1, E.outCubic(seg(t, tDrop - 0.02, tDrop + 0.16))));

    // ------------------------------------------------------------------ six small pegs behind, each with a plate; they reach in unison
    const PEGCOLS = ['#5CC8FF', '#FFC23D', '#A68BFF', '#2FC79B', '#FF9F45', '#FF8FB2'], HAIRS = ['#2B2440', '#5A4636', '#2B2440', '#8A5A3C', '#2B2440', '#5A4636'];
    const cells = [-3.75, -2.25, -0.75, 0.75, 2.25, 3.75].map(u => [u, PEGV]);
    const PS = 1.25;
    const reachK = t => { let k = 0; for (const tr of tReach) k = Math.max(k, E.outBack(clamp((t - tr) / 0.14), 1.6) * (1 - E.inCubic(clamp((t - tr - 0.16) / 0.24)))); return k; };
    const crowd = W.beats.crowd({ isl: w.isl, t0: tPegs, n: 6, cells, step: B / 4, s: PS, order: 'rows', poof: true, gain: 0.5,
      look: k => ({ body: H(PEGCOLS[k]), skin: H('#FFE0C6'), hair: H(HAIRS[k]), style: 1 + (k % 3), cap: H(PEGCOLS[k]), ph: 0.2 + 0.13 * k }),
      mood: (st, m, t) => { const k = reachK(t), pl = [m.base[0] + FACE[0] * 0.95, m.base[1] + 0.12, m.base[2] + FACE[2] * 0.95];
        st.eyes = k > 0.2 ? 'wide' : 'dot'; st.mouth = k > 0.2 ? 'grin' : 'smile'; st.lean = [FACE[0] * 0.22 * k, FACE[2] * 0.22 * k];
        st.hands = [-1, 1].map(sd => { const r = W.restHand(st, m.peg, sd), c = [pl[0] + isl.R[0] * sd * 0.22, pl[1] + 0.25, pl[2] + isl.R[2] * sd * 0.22]; return [lerp(r[0], c[0], k), lerp(r[1], c[1], k), lerp(r[2], c[2], k)]; });
        return st; },
      b: Z + 0.6 });
    crowd.forEach((m, k) => { const pl = [m.base[0] + FACE[0] * 0.95, m.base[1], m.base[2] + FACE[2] * 0.95];
      W.add({ a: m.tPop - 0.05, b: Z + 0.6, isl: w.isl, at: [pl[0], pl[1] + 0.2, pl[2]], ground: (g, t) => { if (t > m.tPop) W.shadow(g, pl[0], pl[1], pl[2], 0.4, 0.16); },
        draw: (g, t) => { const u = E.outBack(seg(t, m.tPop + 0.12, m.tPop + 0.36), 2); if (u < 0.01) return; W.draw.plate(g, [pl[0], pl[1] + 0.02, pl[2]], { r: 0.4 * u, food: H(['#FF9F45', '#7EE08A', '#FF5A5F', '#FFD23F', '#FF9FB2', '#C8E86A'][k]) }); } }); });
    tReach.forEach((t, k) => { S.sfx('sel', t, { pitch: 3 * (k % 3), gain: 0.5, pan: 0 }); S.sfx('glance', t + 0.0625, { pitch: k, gain: 0.3 }); W.cam.punch(t, 0.008, 0.08); });

    // ------------------------------------------------------------------ camera: low creep in the silence, wide pull-back on the drop, orbit
    W.beats.whip(A, w.isl, { dur: 0.5, dyaw: 6, pitch: 11, d: 12.5, h: 1.2, u: 0, v: 1.8 });
    W.cam.key(A + 0.55, { d: 10.4, pitch: 8 }, tDrop - A - 0.6, 'inSine');
    W.cam.key(tDrop - 0.02, W.cam.frame(isl, { dyaw: 8, pitch: 31, d: 17.2, h: 1.5, u: 0, v: -1.1 }), 0.55, 'outExpo');
    W.cam.orbit(tDrop + 0.6, Z - 0.05, 6, 0.3);
    W.cam.shake(tDrop + 0.05, 4, 0.5, 0.002);
  },
});
