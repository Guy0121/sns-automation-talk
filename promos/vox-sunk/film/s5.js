// s5.js — line 5 of vox-sunk (style E ミニチュア3D): the TWIST. 「ところが、時間や手間をつぎ込んだだけだと、この効果は弱いという研究もあります。」
// Scale island. ところが: the music stops, the world greys out and freezes (colour drops). 時間・手間: a peg lifts six icon blocks (clock / gear, no coins)
// one by one onto a pedestal. この効果: a THIN rubber band joins the heap to the peg's ankle (compare the coin's heavy rope in L6): the peg steps away,
// the band stretches thin and on 弱い it snaps with a limp ping; a small cold cloud drizzles over them (no confetti). 研究: study cards flutter down,
// あります: a shrug and a ？. Colour stays muted until the answer (L7) gives it back.
// Shared helpers for s5-s8 live on window.SUNKB (this file loads first of the four). Never writes outside film/s5-s8.js.
window.GLYPHS = (window.GLYPHS || []).concat(['時', '間', '手', '・']);
window.SUNKB = window.SUNKB || (() => {
  const K = {};
  K.spring = (u, tau = 0.13, w = 21) => u <= 0 ? 0 : 1 - Math.exp(-u / tau) * Math.cos(w * u);        // 0 -> 1 with a toy overshoot
  K.kick = (u, tau = 0.25, w = 15) => u <= 0 ? 0 : Math.exp(-u / tau) * Math.sin(w * u);              // decaying wiggle (0 at both ends)
  K.mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  K.face = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);                                 // peg yaw (rad) that looks from -> to
  // points of a hanging line from a to b with a sag (world units) in n segments
  K.sag = (a, b, n, sag, wob = 0, ph = 0) => Array.from({ length: n + 1 }, (_, k) => { const u = k / n, s = 4 * u * (1 - u);
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * s + wob * Math.sin(u * 9 + ph) * s * 0.6, a[2] + (b[2] - a[2]) * u]; });
  // a toon rope through world points: lw world width, col [r,g,b], twist (stripes)
  K.rope = (W, g, pts, o = {}) => {
    const pp = pts.map(p => W.P(p[0], p[1], p[2])); if (pp.some(p => p[2] < 0.5)) return;
    const k = pp[Math.floor(pp.length / 2)][3], lw = Math.max(1.5, (o.lw || 0.08) * k), col = o.col || W.hex('#D9955B'), sat = o.sat ?? 1;
    g.lineCap = 'round'; g.lineJoin = 'round';
    const path = () => { g.beginPath(); pp.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };
    path(); g.lineWidth = lw + Math.max(3, lw * 0.34); g.strokeStyle = W.rgb(W.PAL.navy, 1, 1); g.stroke();
    path(); g.lineWidth = lw; g.strokeStyle = W.rgb(col, 1, sat); g.stroke();
    if (o.twist) { path(); g.setLineDash([lw * 0.55, lw * 0.9]); g.lineDashOffset = -(o.ph || 0); g.lineWidth = lw * 0.55; g.strokeStyle = W.rgb(col, 0.78, sat); g.stroke(); g.setLineDash([]); }
  };
  return K;
})();
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's5', lines: [5],
  build(S, W) {
    const N = 5, K = window.SUNKB;
    const w = W.win(N), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W, H = W.hex, PAL = W.PAL, D2R = Math.PI / 180, TAU = W.TAU;
    const isl = W.ISL[w.isl], YAW = isl.yaw * D2R;
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);
    const kw = (word, d) => W.kwOr(i, word, d);

    // ------------------------------------------------------------------ beats (all from the voice)
    const tF = q(kw('ところが', L[i].t0), 4);                       // music stop, grey, freeze
    const tB0 = q(kw('時間', L[i].t0 + 0.7), 4);                    // first block (時間) ... six blocks, one per 8th
    const tBk = [0, 1, 2, 3, 4, 5].map(k => tB0 + k * B / 2);
    const tGo = q(tB0 - 0.02, 2);                                   // the freeze lets go as the first block lifts (= the 'break' cue)
    const tBand = q(kw('この効果', tBk[5] + 0.5), 4);               // the thin rubber band appears
    const tStep = tBand + B / 2;                                    // the peg steps away; the band stretches
    const tWeak = Math.max(tStep + B, q(kw('弱い', tBand + 1.2), 4));   // snap
    const tCloud = tWeak - B / 4;
    const tStudy = Math.max(tWeak + B / 2, q(kw('研究', tWeak + 0.6), 4));
    const tAri = Math.max(tStudy + B / 2, q(kw('あります', tStudy + 0.7), 4));

    // ------------------------------------------------------------------ the stage: pedestal (left), heap slots, the peg (right)
    const PED = at(-1.95, 0.35), PEDTOP = 0.62, BS = 0.64;
    const PEGHOME = at(2.0, 0.75), PEGS = 1.25;
    const PEG = W.peg({ s: PEGS, body: H('#7FB5FF'), skin: H('#FFE0C6'), hair: H('#5A4636'), style: 2, cap: H('#7FB5FF'), ph: 0.35 });
    const SLOTS = [[-0.72, 0.0, 0, '#8ED4FF', 'clock'], [0.72, 0.0, 0, '#B7A4FF', 'gear'], [0, 0.04, 0, '#FFD36B', 'clock'],
      [-0.36, 0.02, 1, '#9BE7C4', 'gear'], [0.36, 0.02, 1, '#FFA9B8', 'clock'], [0, 0.02, 2, '#8ED4FF', 'gear']];
    const slotTop = k => { const s = SLOTS[k]; return [PED[0] + s[0] * Math.cos(YAW) + s[1] * Math.sin(YAW), PED[1] + PEDTOP + s[2] * BS * 0.985, PED[2] - s[0] * Math.sin(YAW) + s[1] * Math.cos(YAW)]; };
    const HDIR = (() => { const dx = PED[0] - PEGHOME[0], dz = PED[2] - PEGHOME[2], m = Math.hypot(dx, dz); return [dx / m, dz / m]; })();
    const HANDSTART = [PEGHOME[0] + HDIR[0] * 0.62, PEGHOME[1] + 1.4, PEGHOME[2] + HDIR[1] * 0.62];   // where each block leaves the peg's hands (in front of his chest)
    const FLY = 0.25;

    // pedestal (static from A) + shadow
    W.add({ a: A - 0.1, b: Z + 0.6, isl: w.isl, at: [PED[0], PED[1] + 0.3, PED[2]],
      ground: g => W.shadow(g, PED[0], PED[1], PED[2], 1.7, 0.22),
      draw: g => { W.draw.cyl(g, PED, { r: 1.25, h: 0.12, n: 20, col: H('#B9B1E8') });
        W.draw.cyl(g, [PED[0], PED[1] + 0.12, PED[2]], { r: 1.05, h: PEDTOP - 0.2, n: 20, col: H('#D8D2F7'), top: H('#EDE9FF') });
        W.draw.cyl(g, [PED[0], PED[1] + PEDTOP - 0.08, PED[2]], { r: 1.2, h: 0.08, n: 20, col: H('#B9B1E8'), top: H('#F4F1FF') }); } });

    // the heap of time/effort blocks: flight from the peg's hands, landing squash, icons (clock / gear) on the camera-facing side
    const blockPos = (k, t) => { const e = slotTop(k), u = clamp((t - (tBk[k] - FLY)) / FLY); if (t < tBk[k] - FLY) return null;
      const p = K.mix(HANDSTART, e, E.inOutSine(u)); p[1] += 4 * u * (1 - u) * 1.3; return p; };
    W.add({ a: tBk[0] - FLY - 0.1, b: Z + 0.6, isl: w.isl, at: [PED[0], PED[1] + 1.2, PED[2]],
      draw: (g, t) => {
        const ls = [];
        for (let k = 0; k < 6; k++) { const p = blockPos(k, t); if (!p) continue; const landed = t >= tBk[k], lv = SLOTS[k][2];
          ls.push({ k, p, landed, lv, depth: W.ISO.CS(p[0], p[1] + BS / 2, p[2])[2] }); }
        ls.sort((a, b) => (a.landed - b.landed) || (a.lv - b.lv) || (b.depth - a.depth));
        for (const o of ls) { const k = o.k, sl = SLOTS[k], sq = o.landed ? 1 - 0.2 * pulse(t, tBk[k], 0.09) * Math.cos((t - tBk[k]) * 30) : 1;
          const pop = E.outBack(seg(t, tBk[k] - FLY - 0.04, tBk[k] - FLY + 0.12), 2.2), sc = Math.max(0.001, pop);
          const col = H(sl[3]), wob = o.landed ? 0 : (t - tBk[k]) * 5, yw = (k * 17 % 30) - 10 + wob * 40;
          W.draw.box(g, o.p, { sx: BS * sc * (2 - sq), sy: BS * sc * sq, sz: BS * sc * (2 - sq), yaw: yw + isl.yaw, col, sat: 1 });
          const cp = W.ISO.C.pos, dv = [cp[0] - o.p[0], 0, cp[2] - o.p[2]], dl = Math.hypot(dv[0], dv[2]) || 1;
          const ic = [o.p[0] + dv[0] / dl * BS * 0.5 * sc, o.p[1] + BS * 0.5 * sc * sq, o.p[2] + dv[2] / dl * BS * 0.5 * sc];
          if (sl[4] === 'clock') W.draw.clockIcon(g, ic, { s: BS * 0.34 * sc, rot: 0.4 + k + (t - tBk[k]) * 0.3 }); else W.draw.gearIcon(g, ic, { s: BS * 0.34 * sc, rot: (t - tBk[k]) * 1.5 + k }); } } });
    tBk.forEach((tk, k) => {
      S.sfx('lift', tk - FLY, { gain: 0.45, pan: 0.2 }); S.sfx('block', tk, { pitch: [0, 2, 4, 7, 9, 12][k], gain: 0.8, pan: -0.25 });
      W.cam.punch(tk, 0.008, 0.08); const e = slotTop(k); W.burst({ t: tk, at: e, kind: 'dust', n: 4, r: 0.55, isl: w.isl });
    });
    W.beats.say('時間・手間', { a: tBk[1], b: Z - 0.05, at: [PED[0] + 0.0, PED[1] + PEDTOP + 3.55, PED[2]], style: 'pill', size: 46, bg: '#C8E8FF' });

    // ------------------------------------------------------------------ the peg
    const stepK = t => E.inOutCubic(seg(t, tStep, tStep + 0.5));                // walks away (right) while the band stretches
    const snapped = t => t >= tWeak;
    const pegXY = t => { const x = PEGHOME[0] + 0.95 * stepK(t) - (t >= tWeak ? 0.35 * E.outCubic(seg(t, tWeak, tWeak + 0.3)) : 0); return [x, PEGHOME[1], PEGHOME[2] - 0.15 * stepK(t)]; };
    const handState = (st, t) => {
      // carry phase: both hands follow the block (or wait at HANDSTART); then rest
      let kAct = -1; for (let k = 0; k < 6; k++) if (t >= tBk[k] - FLY - 0.15) kAct = k;
      if (kAct < 0) return null;
      const env = kAct < 5 ? 1 : 1 - E.inOutCubic(seg(t, tBk[5] + 0.05, tBk[5] + 0.35)); if (env <= 0.001) return null;
      let p = blockPos(kAct, t); if (!p || t >= tBk[kAct]) p = HANDSTART.slice(); const up = E.outCubic(seg(t, tBk[kAct] - FLY - 0.15, tBk[kAct] - FLY));
      return [-1, 1].map((sd, ii) => { const r = W.restHand(st, PEG, sd), tg = [p[0] + sd * 0.0, p[1] - 0.05, p[2] + sd * 0.16], u = env * (kAct === 0 ? up : 1);
        return [lerp(r[0], tg[0], u), lerp(r[1], tg[1], u), lerp(r[2], tg[2], u)]; });
    };
    W.person(PEG, t => {
      const pp = pegXY(t), look = [PED[0], 0, PED[2]];
      let yaw = K.face(pp, look) * (1 - 0.0);
      if (t >= tStep && t < tWeak) yaw = lerp(yaw, YAW + 0.9, 0.6 * stepK(t));            // turns to leave (right, away from the heap)
      if (t >= tWeak) yaw = lerp(YAW + 0.5, YAW, E.outCubic(seg(t, tWeak + 0.3, tWeak + 0.8)));
      const st = { x: pp[0], y: PEGHOME[1] + hop(t - tStep, 0.25, 0.14) + hop(t - tStep - 0.3, 0.2, 0.08) + hop(t - tWeak, 0.4, 0.5) + hop(t - tAri, 0.2, 0.08), z: pp[2], floorY: PEGHOME[1], yaw, s: PEGS, q: 1,
        eyes: 'dot', mouth: 'smile', eyeDrop: 0.1 };
      if (t >= tF && t < tB0) { st.eyes = 'wide'; st.mouth = 'o'; }
      else if (t >= tB0 && t < tBand) { st.eyes = 'dot'; st.mouth = 'smile'; st.q = 1 + 0.02 * Math.sin(t * 12); }
      else if (t >= tBand && t < tWeak) { st.eyes = 'dot'; st.mouth = 'flat'; st.lean = [-0.12 * stepK(t) * Math.cos(yaw), 0.12 * stepK(t) * Math.sin(yaw)]; }
      else if (t >= tWeak && t < tStudy) { st.eyes = 'happy'; st.mouth = 'grin'; }
      else if (t >= tStudy) { st.eyes = t < tAri ? 'wide' : 'dot'; st.mouth = t < tAri ? 'o' : 'wavy'; }
      const hs = handState(st, t); if (hs) st.hands = hs;
      if (t >= tAri) { const k = E.outBack(seg(t, tAri, tAri + 0.2), 1.8); st.hands = [-1, 1].map(sd => { const r = W.restHand(st, PEG, sd), c = W.local(st, sd * 0.62 * PEGS, W.pegDims({ y: 0, s: PEGS }, PEG).chest - 0.02, 0.2);
        return [lerp(r[0], c[0], k), lerp(r[1], c[1], k), lerp(r[2], c[2], k)]; }); }
      return st;
    }, { a: A - 0.1, b: Z + 0.6, isl: w.isl });
    W.beats.bubble({ a: tF + 0.12, b: tB0 - 0.05, kind: '！', at: t => { const p = pegXY(t); return [p[0], p[1] + 2.5, p[2]]; }, r: 0.4 });
    S.sfx('glance', tF + 0.125, { pitch: 5, gain: 0.45 });

    // ------------------------------------------------------------------ the thin rubber band (weak pull), vs the coin's heavy rope in L6
    const BANDA = at(-0.85, 0.5, 0.42);
    const ankle = t => { const p = pegXY(t); return [p[0] - 0.05, p[1] + 0.3, p[2] + 0.05]; };
    W.add({ a: tBand - 0.05, b: Z + 0.6, isl: w.isl, at: [-0.4, PED[1] + 0.5, PED[2] + 1], layer: 'obj',
      draw: (g, t) => {
        if (t < tBand) return; const grow = E.outCubic(seg(t, tBand, tBand + 0.25));
        const tight = E.inOutCubic(seg(t, tStep, tStep + 0.5));
        if (t < tWeak) { const e = ankle(t), a = BANDA, tip = K.mix(a, e, grow);
          const sag = (1 - tight) * 0.7 * grow + 0.0, lw = lerp(0.07, 0.028, tight);
          K.rope(W, g, K.sag(a, tip, 14, sag, 0.08 * (1 - tight), t * 6), { lw, col: H('#FF7FA1') });
          }
        else { const u = seg(t, tWeak, tWeak + 0.5); if (u >= 1) return; const e0 = ankle(tWeak), a = BANDA, ee = K.mix(e0, [a[0] + 0.5, a[1] + 0.1, a[2] + 0.35], E.inCubic(clamp(u * 2.4)));
          K.rope(W, g, K.sag(a, ee, 14, 0.3 * u, 0.35 * (1 - u) * Math.sin(u * 40), 0), { lw: 0.028 * (1 - u * 0.6), col: H('#FF7FA1') }); } },
      ground: () => {} });
    S.sfx('bub', tBand, { note: 'D6', gain: 0.45, pan: 0.0 });
    S.sfx('sel', tStep, { pitch: 0, gain: 0.45 }); S.sfx('sel', tStep + 0.125, { pitch: 3, gain: 0.4 }); S.sfx('sel', tStep + 0.375, { pitch: 6, gain: 0.35 });
    S.sfx('rubber_twang', tWeak, { gain: 0.8 }); S.sfx('boing', tWeak + 0.125, { gain: 0.5 });
    W.burst({ t: tWeak, at: [BANDA[0] + 0.8, BANDA[1] + 0.2, BANDA[2]], kind: 'poof', n: 5, r: 0.7, isl: w.isl });
    W.cam.punch(tWeak, 0.012, 0.1);

    // ------------------------------------------------------------------ the small cold cloud (drizzle, no confetti)
    const CLOUD = at(0.05, 0.6, 3.4);
    W.add({ a: tCloud, b: Z + 0.6, isl: w.isl, layer: 'front', draw: (g, t) => {
      const u = E.outBack(seg(t, tCloud, tCloud + 0.4), 1.6) * (1 - E.inCubic(seg(t, Z + 0.15, Z + 0.55))); if (u < 0.02) return;
      const cx = CLOUD[0] + 0.25 * Math.sin((t - tCloud) * 0.7), cy = CLOUD[1] + 0.05 * Math.sin((t - tCloud) * 2.3), cz = CLOUD[2];
      // rain (behind the cloud): 26 drops falling from the cloud to the floor, deterministic phase per drop
      const r = S.rng(77), drops = 26; g.lineCap = 'round';
      for (let k = 0; k < drops; k++) { const ox = (r() - 0.5) * 2.4, oz = (r() - 0.5) * 1.2, sp = 5.2 + r() * 1.6, ph = r(), len = 0.3 + r() * 0.2;
        const f = ((t - tCloud) * sp / 4.3 + ph) % 1, y = cy - 0.3 - f * (cy - 0.3 - PED[1] - 0.1); if (f < 0.04) continue;
        const a = P(cx + ox, y, cz + oz), b = P(cx + ox - 0.05, y - len, cz + oz); if (a[2] < 0.5) continue;
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineWidth = Math.max(2, 0.05 * a[3]); g.strokeStyle = `rgba(110,160,230,${(0.8 * u).toFixed(3)})`; g.stroke(); }
      const puffs = [[-0.62, 0, 0, 0.42], [0, 0.18, 0, 0.58], [0.66, 0, 0, 0.42], [-0.22, -0.08, 0.35, 0.36], [0.3, -0.08, 0.35, 0.36]];
      for (const [dx, dy, dz, rr] of puffs) { const p = P(cx + dx, cy + dy, cz + dz); if (p[2] < 0.5) continue; W.ISO.toonSphere(g, p, rr * u * p[3], H('#C3CFE6'), 0.9, false); } } });
    S.sfx('bub', tCloud, { note: 'D5', gain: 0.4 });
    for (let k = 0; k < 6; k++) S.sfx('tick', tWeak + 0.125 + k * B / 2, { gain: 0.1, pan: (k % 2 ? 0.3 : -0.3) });

    // ------------------------------------------------------------------ study cards flutter down; a ？ on あります
    const CARDS = [[-2.9, 2.2, -14, 0], [-1.7, 2.7, 8, 1], [-0.6, 2.3, -4, 2]];
    CARDS.forEach(([u, v, yaw, k]) => { const tk = tStudy + k * B / 4, e = at(u, v, 0.03 + k * 0.012);
      W.add({ a: tk - 0.1, b: Z + 0.6, isl: w.isl, at: [e[0], e[1] + 0.3, e[2]], ground: (g, t) => { if (t > tk) W.shadow(g, e[0], e[1], e[2], 0.5, 0.15); },
        draw: (g, t) => { const f = clamp((t - (tk - 0.5)) / 0.5); if (f <= 0) return; const y = e[1] + 3.6 * (1 - E.inQuad(f)), sway = 0.5 * (1 - f) * Math.sin(f * 9 + k);
          W.draw.card(g, [e[0] + sway, y + 0.04, e[2]], { w: 0.85, h: 1.1, yaw: isl.yaw + yaw, pitch: lerp(40, 88, E.outCubic(f)), roll: (1 - f) * 25 * Math.sin(k + f * 6), col: H(['#FFFFFF', '#FFF1C9', '#E4F2FF'][k]) }); } });
      S.sfx('card_flip_tick', tk, { gain: 0.5, pan: -0.3 }); });
    S.sfx('card_rain', tStudy - 0.25, { dur: 0.7, gain: 0.5 });
    W.beats.bubble({ a: tAri, b: Z - 0.05, kind: '？', at: t => { const p = pegXY(t); return [p[0] + 0.1, p[1] + 2.75, p[2]]; }, r: 0.42 });

    // ------------------------------------------------------------------ freeze (grey) + muted colour until the answer
    W.beats.freeze(tF, tGo, { sat: 0.1, resume: 'break', hold: true });
    W.grade(tGo - 0.1, Z + 0.4, t => lerp(0.42, 0.5, E.inOutSine(seg(t, Z - 0.1, Z + 0.4))));   // L6 keeps 0.55; L7's drop gives the colour back

    // ------------------------------------------------------------------ camera
    W.beats.whip(A, w.isl, { dur: 0.55, dyaw: 10, pitch: 20, d: 12.4, h: 2.8, u: 0.1, v: 0.5 });
    W.cam.orbit(tGo, Z - 0.05, 5, 0.3);
    W.cam.key(tBand - 0.1, { d: 10.8, pitch: 17 }, 0.7, 'inOutCubic');
    W.cam.key(tWeak - 0.1, { d: 9.4, pitch: 15 }, 0.5, 'outCubic');
    W.cam.key(tStudy - 0.1, { d: 11.2, pitch: 20 }, 0.7, 'inOutCubic');
  },
});
