// s2.js — line 2 of vox-conform (class island: the Asch lab). Shared E engine (API.md); film props: props.js (W.barSet, W.draw.*).
// 線の長さを比べるだけの簡単なテストを、周りが全員サクラの部屋でやらせた実験があります。
//   whip to the class island. 線の長さ: the reference bar and bars A B C rise on a plinth (block per bar). 比べる: a dashed line runs from
//   the reference across A (too short), B (too tall), C (match: mint + glint). 簡単な: a small ✓ pops over C.
//   周りが全員: the hero pops onto a stool at the right end of a row, then 7 pegs pop onto the stools beside him. サクラ: a cherry-blossom
//   badge pops onto each of the 7 (sparkle). 実験: they wink at the camera one after another (in on it); the camera leans in on the
//   hero, who has no badge and looks around.
// The lab (bars, row, hero copy) stays until s3 whips to the market: s3 animates it through W.vcLab (mods on the pegs / hero copy).
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's2', lines: [2],
  build(S, W) {
    const w = W.win(2), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P, TAU } = W;
    const isl = W.ISL.class, IY = isl.yaw, IYR = IY * Math.PI / 180;
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);

    // ---------------------------------------------------------------- beats
    const tBars = Math.max(A + 0.25, q(W.kwOr(i, '線', A + 0.3), 4));
    const RISE = [0, 1, 2, 3].map(k => tBars + k * B / 4);
    const tCmp = Math.max(RISE[3] + B / 2, q(W.kwOr(i, '比べ', A + 0.9), 4));
    const CMP = [1, 2, 3].map(k => tCmp + k * B / 4);                     // the dashed line reaches A, B, C
    const tEasy = Math.max(CMP[2] + B / 2, q(W.kwOr(i, '簡単', A + 1.6), 4));
    const tRow = Math.max(tEasy + B, q(W.kwOr(i, '周り', A + 3.0), 4));     // the hero pops onto his stool
    const POPS = Array.from({ length: 7 }, (_, k) => tRow + B / 4 + k * B / 8);
    const tBadge = Math.max(POPS[6] + B / 4, q(W.kwOr(i, 'サクラ', A + 3.6), 4));
    const BADGE = POPS.map((_, k) => tBadge + k * B / 16);
    const tWink = Math.max(BADGE[6] + B / 2, q(W.kwOr(i, '実験', A + 4.6), 4));
    const WINK = POPS.map((_, k) => tWink + k * B / 16);
    // s3 stays in this lab for its first phrase and whips to the market in the pause after it: the lab lives until then
    const L3 = L[2], tLeave = q(L3.phrases && L3.phrases.length > 1 ? L3.phrases[0].t1 + 0.06 : L3.t0 + 2.0, 4);
    const OUT = tLeave + 0.6;

    // ---------------------------------------------------------------- the lab: bars (front) and a row of 8 stools (back)
    // seats on a diagonal receding to the back right: seat 0 = the hero (front end, next to the bars), seats 1..7 = the 7 pegs
    const S0 = [0.75, 2.55], S7 = [4.75, -2.95], STOOL_H = 0.42;
    const SEAT_U = Array.from({ length: 8 }, (_, j) => lerp(S0[0], S7[0], j / 7)), SEAT_V = Array.from({ length: 8 }, (_, j) => lerp(S0[1], S7[1], j / 7));
    const BAR_AT = at(-2.35, 1.0, 0), BAR_YAW = IY + 16;
    const lab = { mods: [], heroMods: [], tLeave, OUT, isl: 'class' };
    W.vcLab = lab;
    const cMint = W.hex('#2FD9A0'), cWrongA = W.hex('#B8B8D8');
    const flashC = (t, k) => { if (k === 3 && t >= CMP[2]) return W.lerpC(W.hex('#5B6CFF'), cMint, E.outCubic(seg(t, CMP[2], CMP[2] + 0.12))); return null; };
    lab.colHooks = [];
    const bars = W.barSet({ at: BAR_AT, yaw: BAR_YAW, a: RISE[0], b: OUT, isl: 'class', s: 1.08, rise: RISE,
      col: (k, t) => { for (const h of lab.colHooks) { const c = h(k, t); if (c) return c; } return flashC(t, k); },
      bend: (k, t) => k === 1 ? 0.08 * Math.sin((t - CMP[0]) * 30) * pulse(t, CMP[0], 0.12) : k === 2 ? 0.07 * Math.sin((t - CMP[1]) * 30) * pulse(t, CMP[1], 0.12) : 0 });
    lab.bars = bars;
    // stools pop with their pegs
    const seatPt = j => at(SEAT_U[j], SEAT_V[j], 0);
    const seatT = j => j === 0 ? tRow : POPS[j - 1];
    for (let k = 0; k < 8; k++) {
      const p0 = seatPt(k);
      W.add({ a: seatT(k) - 0.1, b: OUT, isl: 'class', at: [p0[0], p0[1] + 0.25, p0[2]],
        ground: (g, t) => { if (t >= seatT(k) - 0.06) W.shadow(g, p0[0], p0[1], p0[2], 0.34, 0.18); },
        draw: (g, t) => { const kk = E.outBack(seg(t, seatT(k) - 0.06, seatT(k) + 0.16), 2); if (kk < 0.02) return; W.draw.stool(g, p0, { r: 0.3 * kk, h: STOOL_H * kk, col: W.hex(k === 0 ? '#FFD23F' : '#FFB47A') }); } });
    }

    // ---------------------------------------------------------------- the 7 pegs (サクラ) and the hero's copy
    const yawTo = (p, tgt) => Math.atan2(tgt[0] - p[0], tgt[2] - p[2]);
    const facing0 = j => { const p = seatPt(j); return lerp(IYR, yawTo(p, BAR_AT), 0.42); };
    const badge = (st, peg, t, tb) => {                                   // cherry blossom on the chest (drawn after the peg)
      if (t < tb) return; const dm = W.pegDims(st, peg), pt = W.local(st, -0.13 * dm.s, dm.chest - st.y + 0.02, dm.r * 1.02);
      const f = [Math.sin(st.yaw), 0, Math.cos(st.yaw)]; if (!W.ISO.facing(f, pt)) return;
      const pp = P(...pt), k = E.outBack(seg(t, tb, tb + 0.2), 2.6); if (pp[2] < 0.5) return;
      W.draw.blossom(st._g, pp[0], pp[1], 0.15 * dm.s * pp[3] * k, { rot: 0.3 + 0.6 * pulse(t, tb, 0.15), sat: st.sat ?? 1 });
    };
    const pegs = POPS.map((tp, k) => ({ k, j: k + 1, tPop: tp, peg: W.peg({ s: 0.86 }), p: seatPt(k + 1), tBadge: BADGE[k], tWink: WINK[k] }));
    lab.pegs = pegs;
    for (const m of pegs) {
      W.person(m.peg, t => {
        const u = t - m.tPop; if (u < 0) return null;
        let st = { x: m.p[0], y: m.p[1] + STOOL_H * 0.95 + hop(u, 0.28, 0.35) + 0.015 * Math.sin(W.lp(t, 1.3) + m.k), z: m.p[2], floorY: m.p[1], yaw: facing0(m.j),
          s: 0.86 * Math.max(0.001, E.outElastic(u / 0.5, 0.4)), eyes: 'dot', mouth: 'smile', look: -0.05 };
        if (t >= m.tWink && t < m.tWink + 0.55) { st.wink = 1; st.mouth = 'grin'; st.yaw = lerp(st.yaw, IYR, E.outCubic(seg(t, m.tWink - 0.08, m.tWink + 0.05))); }
        for (const f of lab.mods) st = f(st, m, t) || st;
        const tb = m.tBadge, prev = st.over, pg = m.peg;
        st.over = g => { if (prev) prev(g); st._g = g; badge(st, pg, t, tb); };
        return st;
      }, { a: m.tPop - 0.1, b: OUT, isl: 'class' });
      W.burst({ t: m.tBadge + 0.02, at: [m.p[0], m.p[1] + 1.6, m.p[2]], kind: 'hearts', n: 3, r: 0.6, col: ['#FFB3D6', '#FF8CC6'], isl: 'class', s: 0.6 });
    }
    const HERO = W.hero.peg, HP = seatPt(0), HS2 = 0.98;
    const heroCopy = { p: HP, s: HS2, tPop: tRow };
    lab.hero = heroCopy;
    W.person(HERO, t => {
      const u = t - tRow; if (u < 0) return null;
      let st = { x: HP[0], y: HP[1] + STOOL_H * 0.95 + hop(u, 0.3, 0.45) + 0.02 * Math.sin(W.lp(t, 1.1)), z: HP[2], floorY: HP[1], yaw: facing0(0),
        s: HS2 * Math.max(0.001, E.outElastic(u / 0.55, 0.4)), eyes: 'dot', mouth: 'smile', eyeDrop: 0.1 };
      if (t >= tBadge) { const kk = E.inOutSine(seg(t, tBadge, tBadge + 0.3)) * (1 - E.inOutSine(seg(t, tWink - 0.2, tWink + 0.1)));   // looks along the row
        st.yaw = lerp(st.yaw, yawTo(HP, seatPt(4)), kk); st.eyes = 'wide'; st.mouth = 'o'; }
      if (t >= tWink) { st.eyes = 'wide'; st.mouth = 'wavy'; st.yaw = lerp(st.yaw, IYR + 0.2, E.inOutSine(seg(t, tWink, tWink + 0.3))); st.look = 0.06; }
      for (const f of lab.heroMods) st = f(st, heroCopy, t) || st;
      return st;
    }, { a: tRow - 0.1, b: OUT, isl: 'class' });

    // ---------------------------------------------------------------- the comparison: a dashed line from the reference across A B C
    W.add({ a: tCmp - 0.05, b: tRow + 0.3, layer: 'front', draw: (g, t) => {
      const kk = E.inOutSine(seg(t, tCmp, CMP[2])), fade = 1 - seg(t, tRow - 0.2, tRow + 0.2); if (kk < 0.01 || fade < 0.01) return;
      const r0 = bars.top(0, t), c3 = bars.foot(3), y = r0[1], end = [c3[0] + bars.fr.R[0] * 0.35, y, c3[2] + bars.fr.R[2] * 0.35];
      const a = P(r0[0], y, r0[2]), b0 = P(...end); if (a[2] < 0.5 || b0[2] < 0.5) return;
      const bx = lerp(a[0], b0[0], kk), by = lerp(a[1], b0[1], kk);
      g.save(); g.globalAlpha = fade; g.lineCap = 'round'; g.setLineDash([14, 11]); g.lineDashOffset = -t * 60;
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(bx, by); g.lineWidth = 9; g.strokeStyle = W.rgb(W.PAL.navy, 1, 1); g.stroke();
      g.lineWidth = 5; g.strokeStyle = t >= CMP[2] ? '#2FD9A0' : '#FFFFFF'; g.stroke(); g.restore();
    } });
    // little marks as the line passes: A (short) and B (tall) get a grey ×, C a mint glow
    [[1, CMP[0]], [2, CMP[1]]].forEach(([k, tk]) => W.add({ a: tk, b: tRow + 0.2, layer: 'front', draw: (g, t) => {
      const sc = E.outBack(seg(t, tk, tk + 0.18), 2.4) * (1 - seg(t, tRow - 0.2, tRow + 0.2)); if (sc < 0.02) return;
      const tp = bars.top(k, t), p = P(tp[0], tp[1] + 0.45, tp[2]); if (p[2] < 0.5) return;
      W.draw.bubble(g, p[0], p[1], 0.2 * p[3] * sc, { kind: 'x', col: '#9A9AC0' }); } }));
    W.add({ a: CMP[2], b: OUT, layer: 'front', draw: (g, t) => {
      const tp = bars.top(3, t), p = P(tp[0], tp[1] - 0.6, tp[2]); if (p[2] < 0.5) return;
      W.glowAt(g, p, 1.3 * p[3], '120,255,200', 0.55 * pulse(t, CMP[2], 0.35) + 0.5 * pulse(t, tEasy, 0.3)); } });
    // 簡単: a small ✓ over C
    W.add({ a: tEasy, b: tRow + 0.6, layer: 'front', draw: (g, t) => {
      const sc = E.outBack(seg(t, tEasy, tEasy + 0.22), 2.6) * (1 - E.inBack(seg(t, tRow + 0.1, tRow + 0.4), 1.5)); if (sc < 0.02) return;
      const tp = bars.top(3, t), p = P(tp[0], tp[1] + 0.75, tp[2]); if (p[2] < 0.5) return;
      W.draw.check(g, p[0], p[1], 0.42 * p[3] * sc, { k: E.outCubic(seg(t, tEasy, tEasy + 0.2)) }); } });

    // ---------------------------------------------------------------- camera
    W.beats.whip(A, 'class', { dyaw: -4, pitch: 26, d: 12.0, h: 1.0, v: 0.8, u: -1.2, dur: 0.55, gain: 0.85 });
    W.cam.orbit(A + 0.55, tWink - 0.3, 6, 0.3);
    W.cam.key(tRow - 0.3, W.cam.frame('class', { dyaw: 2, pitch: 24, d: 14.0, h: 1.2, v: 0.0, u: 1.1 }), 0.6, 'inOutSine');
    W.cam.key(tWink - 0.3, W.cam.frame('class', { dyaw: -16, pitch: 19, d: 11.0, h: 1.4, v: 0.6, u: 1.6 }), Math.max(0.6, Z - tWink + 0.2), 'inOutSine');
    W.cam.punch(tEasy, 0.02, 0.1);
    W.cam.punch(tBadge, 0.015, 0.1);

    // ---------------------------------------------------------------- sound
    RISE.forEach((t, k) => S.sfx('block', t, { pitch: [0, 4, 7, 12][k], gain: 0.8, pan: -0.3 + k * 0.2 }));
    S.sfx('swish', tCmp, { gain: 0.45, pitch: 3 });
    S.sfx('sel', CMP[0], { pitch: 0, gain: 0.6, pan: -0.1 }); S.sfx('deny', CMP[0] + 0.02, { gain: 0.35 });
    S.sfx('sel', CMP[1], { pitch: 2, gain: 0.6, pan: 0.05 });
    S.sfx('glint', CMP[2], { gain: 0.8, pan: 0.2 }); S.sfx('sel', CMP[2], { pitch: 7, gain: 0.7, pan: 0.2 });
    S.sfx('tuned_pop', tEasy, { gain: 0.6 }); S.sfx('sparkle', tEasy + 0.03, { gain: 0.45 });
    S.sfx('boing', tRow, { gain: 0.45, pan: 0.4 }); S.sfx('bub', tRow, { note: 'G5', gain: 0.45, pan: 0.4 });
    const NOTES = ['E5', 'G5', 'A5', 'B5', 'D6', 'E6', 'G6'];
    POPS.forEach((t, k) => S.sfx('bub', t, { note: NOTES[k], gain: 0.42, pan: clamp(SEAT_U[k + 1] / 6, -0.6, 0.6) }));
    BADGE.forEach((t, k) => S.sfx('glass_plink', t, { gain: 0.32, pan: clamp(SEAT_U[k + 1] / 6, -0.6, 0.6) }));
    S.sfx('sparkle', tBadge + 0.05, { gain: 0.5 });
    WINK.forEach((t, k) => S.sfx('glint', t, { gain: 0.3, pan: clamp(SEAT_U[k + 1] / 6, -0.6, 0.6) }));
    S.sfx('question_ping', tWink + 7 * B / 16 + B / 4, { gain: 0.35, pan: 0.4 });
  },
});
