// s3.js — line 3 of vox-conform (class lab -> market). Shared E engine (API.md); film props: props.js; the lab comes from s2 (W.vcLab).
// サクラがわざと間違えた答えを言うと、四人に三人が、少なくとも一度は合わせました。
//   (lab, new angle) わざと: all 7 badge pegs turn and point at the WRONG bar B. 間違えた: 7 coral arrows fly from them into B (thunk each),
//   B turns coral. 答え: a 「B」 bubble pops over each of them. The hero (front of the row) sweats, glances at C, shrinks.
//   (whip to the market in the pause) 四人に: 4 groups of 4 pegs pop onto tiles. 三人: in every group three turn and point the same wrong
//   way (a coral arrow over them), one stays (mint ring); chunky 3D 「4人に3人」 rises (stamp + confetti). 合わせました: the threes nod in
//   unison on the beat.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's3', lines: [3],
  build(S, W) {
    const w = W.win(3), { A, Z, i } = w, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P, TAU } = W;
    const lab = W.vcLab; if (!lab) throw new Error('s3 needs the lab of s2 (W.vcLab)');
    const yawTo = (p, tgt) => Math.atan2(tgt[0] - p[0], tgt[2] - p[2]);
    const CORAL = W.hex('#FF5A5F'), BARC = W.hex('#5B6CFF');

    // ================================================================ phrase 1: the lab
    const tPoint = Math.max(A + 0.25, q(W.kwOr(i, 'わざと', A + 0.7), 4));
    const tArr = Math.max(tPoint + B / 2, q(W.kwOr(i, '間違え', tPoint + 0.25), 4));
    const ARR = lab.pegs.map((m, k) => tArr + k * B / 16);                  // arrow k lands
    const tSay = Math.max(ARR[6] + B / 4, q(W.kwOr(i, '答え', tArr + 0.5), 4));
    const SAY = lab.pegs.map((m, k) => tSay + k * B / 16);
    const tLeave = lab.tLeave, LAB_OUT = lab.OUT;
    const bars = lab.bars, Bmid = t => { const f = bars.foot(2), tp = bars.top(2, t); return [(f[0] + tp[0]) / 2, (f[1] + tp[1]) / 2 + 0.25, (f[2] + tp[2]) / 2]; };
    const PEG_HD = W.pegDims({ y: 0, s: 0.86 }, {}).head, STOOL = 0.42 * 0.95;
    // the 7 point at B
    lab.mods.push((st, m, t) => {
      if (t < tPoint - 0.02) return st;
      const k = E.inOutCubic(seg(t, tPoint, tPoint + 0.18)) * (1 - E.inOutCubic(seg(t, tLeave + 0.3, tLeave + 0.55)));
      const tgt = Bmid(t), yT = yawTo([st.x, 0, st.z], tgt);
      st.yaw = lerp(st.yaw, st.yaw + W.wrap180((yT - st.yaw) * 180 / Math.PI) * Math.PI / 180 * 0.55, k);
      const sv = [Math.cos(st.yaw), -Math.sin(st.yaw)], side = (tgt[0] - st.x) * sv[0] + (tgt[2] - st.z) * sv[1] > 0 ? 1 : -1;
      W.pointSt(st, m.peg, tgt, k, side);
      st.mouth = t >= SAY[m.k] ? 'grin' : 'smile'; st.eyes = t >= SAY[m.k] ? 'happy' : 'dot';
      st.y += hop(t - SAY[m.k], 0.22, 0.14);
      return st;
    });
    lab.colHooks.push((k, t) => k === 2 && t >= ARR[0] - 0.01 ? W.lerpC(BARC, CORAL, E.outCubic(seg(t, ARR[0], ARR[0] + 0.15))) : null);
    // arrows
    for (const m of lab.pegs) {
      const tl = ARR[m.k], t0 = tl - 0.14;
      W.add({ a: t0, b: LAB_OUT, layer: 'front', draw: (g, t) => {
        const k = E.inOutSine(seg(t, t0, tl)), fade = 1 - seg(t, tLeave + 0.2, tLeave + 0.45); if (k < 0.01 || fade < 0.01) return;
        const from = [m.p[0], m.p[1] + STOOL + PEG_HD + 0.45, m.p[2]], tb = bars.top(2, t), fb = bars.foot(2);
        const hk = 0.35 + 0.55 * m.k / 6, to = [lerp(fb[0], tb[0], hk), lerp(fb[1], tb[1], hk), lerp(fb[2], tb[2], hk)];   // spread along B
        const quiver = 0.05 * Math.sin((t - tl) * 60) * pulse(t, tl, 0.12), dir = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
        const end = [to[0] - dir[0] * (0.05 + quiver), to[1] - dir[1] * (0.05 + quiver), to[2] - dir[2] * (0.05 + quiver)];
        W.draw.arrow(g, from, end, { w: 0.13, head: 0.36, k, a: fade, lift: 0.5 + 0.32 * m.k });
      } });
    }
    // 「B」 bubbles
    for (const m of lab.pegs) W.beats.bubble({ a: SAY[m.k], b: tLeave + 0.1, kind: 'B', r: 0.27, col: '#FF4F5E', sound: false,
      at: [m.p[0] + 0.25, m.p[1] + STOOL + PEG_HD + 0.62, m.p[2]] });
    // the hero (front of the row): glances at the pointing, sweats, looks at C, shrinks
    const HD2 = W.pegDims({ y: 0, s: lab.hero.s }, W.hero.peg).head;
    lab.heroMods.push((st, h, t) => {
      if (t < tPoint) return st;
      const kOut = 1 - E.inOutCubic(seg(t, tLeave + 0.3, tLeave + 0.55));
      const kL = E.inOutSine(seg(t, tPoint, tPoint + 0.25)) * (1 - E.inOutSine(seg(t, tArr + B, tArr + B + 0.25)));
      const kC = E.inOutSine(seg(t, tArr + B, tArr + B + 0.25));
      const yPegs = yawTo(h.p, lab.pegs[3].p), yC = yawTo(h.p, bars.foot(3));
      let y = st.yaw; y = lerp(y, y + W.wrap180((yPegs - y) * 180 / Math.PI) * Math.PI / 180, kL * kOut); y = lerp(y, y + W.wrap180((yC - y) * 180 / Math.PI) * Math.PI / 180 * 0.8, kC * kOut);
      st.yaw = y; st.eyes = 'wide'; st.mouth = t >= tArr ? 'wavy' : 'o';
      if (t >= tSay) { const ks = E.inOutSine(seg(t, tSay, tSay + 0.4)) * kOut; st.q = 1 - 0.08 * ks; st.look = -0.1 * ks; st.eyeDrop = 0.14; }
      st.x += 0.02 * Math.sin((t - tArr) * 70) * pulse(t, tArr, 0.4);
      return st;
    });
    W.add({ a: tArr, b: tArr + 1.1, layer: 'front', draw: (g, t) => {
      const u = t - tArr, a = E.outCubic(seg(u, 0, 0.08)) * (1 - seg(u, 0.8, 1.1)); if (a < 0.02) return;
      const hp = lab.hero.p, st = { x: hp[0], y: hp[1] + STOOL, z: hp[2], yaw: 0 }, base = [hp[0] - 0.28, hp[1] + STOOL + HD2 + 0.1 - 0.3 * E.inQuad(seg(u, 0.1, 0.95)), hp[2] + 0.2];
      const p = P(...base); if (p[2] < 0.5) return; W.draw.sweat(g, p[0], p[1], 0.11 * p[3] * E.outBack(seg(u, 0, 0.15), 2.4), { a });
    } });

    // ================================================================ phrase 2: the market, groups of four
    const MK = W.ISL.market, MKR = MK.yaw * Math.PI / 180;
    const tGrp = Math.max(tLeave + B, q(W.kwOr(i, '四人', tLeave + 0.5), 4));
    const tThree = Math.max(tGrp + B, q(W.kwOr(i, '三人', tGrp + 0.5), 4));
    const tAw = Math.max(tThree + B * 2, q(W.kwOr(i, '合わせ', tThree + 1.4), 4));
    const NODS = [tAw, tAw + B];
    const GR = [{ u: -3.05, v: -1.7, stay: 2 }, { u: 3.05, v: -1.7, stay: 0 }, { u: -3.05, v: 1.9, stay: 3 }, { u: 3.05, v: 1.9, stay: 1 }];
    const TILE = ['#FFE9A8', '#D9F4FF', '#E6DCFF', '#DDF6EA'].map(W.hex);
    const WRONG = W.loc(MK, -12, 0.4, 2.0);                                // "the same wrong way": everybody points screen-left
    const crowd = [];
    GR.forEach((gr, gi) => {
      gr.tPop = tGrp + gi * B / 8;
      for (let k = 0; k < 4; k++) {
        const u = gr.u + (k - 1.5) * 0.98, base = W.loc(MK, u, gr.v, 0);
        crowd.push({ gi, k, u, v: gr.v, base, peg: W.peg({ s: 0.84 }), tPop: gr.tPop + k * B / 32, stays: k === gr.stay, tTurn: tThree + k * B / 32 });
      }
    });
    const OUT2 = Z + 0.6;
    for (const m of crowd) {
      W.person(m.peg, t => {
        const u = t - m.tPop; if (u < 0) return null;
        const st = { x: m.base[0], y: MK.y + hop(u, 0.28, 0.4) + 0.02 * Math.sin(W.lp(t, 1.3) + m.k + m.gi), z: m.base[2], floorY: MK.y, yaw: MKR,
          s: 0.84 * Math.max(0.001, E.outElastic(u / 0.5, 0.4)), eyes: 'dot', mouth: 'smile', look: -0.06 };
        if (!m.stays) {
          const k = E.outBack(seg(t, m.tTurn, m.tTurn + 0.2), 1.6), yT = yawTo(m.base, WRONG);
          st.yaw = lerp(MKR, MKR + W.wrap180((yT - MKR) * 180 / Math.PI) * Math.PI / 180 * 0.62, k);
          const kp = E.inOutCubic(seg(t, m.tTurn + 0.05, m.tTurn + 0.22));
          const sv = [Math.cos(st.yaw), -Math.sin(st.yaw)], side = (WRONG[0] - st.x) * sv[0] + (WRONG[2] - st.z) * sv[1] > 0 ? 1 : -1;
          W.pointSt(st, m.peg, WRONG, kp, side);
          if (t >= m.tTurn) { st.eyes = 'happy'; st.mouth = 'grin'; }
          W.nodSt(st, W.nodK(t, NODS), 1);
        } else if (t >= tThree) {                                           // the one who stays: looks at the others, a little lonely
          const k = E.inOutSine(seg(t, tThree + 0.1, tThree + 0.4));
          st.yaw = MKR + 0.5 * k * Math.sin(TAU * seg(t, tThree + 0.1, tThree + 1.6)); st.eyes = 'wide'; st.mouth = 'flat';
        }
        return st;
      }, { a: m.tPop - 0.1, b: OUT2, isl: 'market' });
    }
    // tiles + rings (coral under the three, mint under the one)
    GR.forEach((gr, gi) => {
      const c0 = W.loc(MK, gr.u, gr.v, 0.012);
      W.add({ a: gr.tPop - 0.1, b: OUT2, isl: 'market', at: W.loc(MK, gr.u, gr.v, 0.02), draw: () => {},
        ground: (g, t) => {
          const sc = E.outBack(seg(t, gr.tPop - 0.05, gr.tPop + 0.25), 1.8); if (sc < 0.02) return;
          const pts = [[-2.15, -0.75], [2.15, -0.75], [2.15, 0.8], [-2.15, 0.8]].map(([du, dv]) => W.loc(MK, gr.u + du * sc, gr.v + dv * sc, 0.012));
          if (W.ISO.poly(g, pts, W.rgb(TILE[gi], 1, 1), false)) { g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.stroke(); }
          for (const m of crowd) if (m.gi === gi && t >= tThree) {
            const k = E.outBack(seg(t, m.tTurn, m.tTurn + 0.2), 2), pg = 0.2 * pulse(t, m.tTurn, 0.3) + (m.stays ? 0 : 0.18 * W.nodK(t, NODS));
            if (W.ISO.groundCircle(g, m.base[0], MK.y + 0.02, m.base[2], (0.46 + pg) * k, 18)) { g.fillStyle = m.stays ? 'rgba(47,217,160,0.55)' : 'rgba(255,90,95,0.5)'; g.fill(); }
          }
        } });
      // the arrow over the three: the same wrong way
      const three = crowd.filter(m => m.gi === gi && !m.stays), uc = three.reduce((s, m) => s + m.u, 0) / 3;
      const tA = tThree + B / 4;
      W.add({ a: tA - 0.05, b: OUT2, isl: 'market', at: W.loc(MK, uc, gr.v, 2.5), draw: (g, t) => {
        const k = E.outBack(seg(t, tA, tA + 0.2), 1.6); if (k < 0.02) return;
        const bob = 0.08 * Math.sin(W.lp(t, 1.0) + gi);
        W.draw.arrow(g, W.loc(MK, uc + 1.0, gr.v, 2.45 + bob), W.loc(MK, uc - 1.25, gr.v, 2.45 + bob), { w: 0.26, head: 0.5, k });
      } });
    });
    W.beats.word3d({ text: '4人に3人', at: W.loc(MK, 0, 0.15, 3.75), h: 1.3, a: tThree, b: OUT2 - 0.1, isl: 'market', rise: 'up',
      side: W.hex('#FF5A5F'), side2: W.hex('#FFB4A8'), k: 2.2 });

    // ================================================================ camera
    W.cam.key(A, W.cam.frame('class', { dyaw: 6, pitch: 21, d: 13.6, h: 1.3, v: 0.2, u: 0.6 }), 0.5, 'inOutCubic');
    W.cam.orbit(A + 0.5, tLeave - 0.05, 5, 0.3);
    W.cam.punch(ARR[3], 0.02, 0.1); W.cam.shake(ARR[6], 5, 0.08, 0.006);
    W.beats.whip(tLeave, 'market', { dyaw: 9, pitch: 31, d: 17.0, h: 1.1, v: 0.2, dur: 0.45, until: tAw - 0.3, rate: -5 });
    W.cam.key(tAw - 0.3, W.cam.frame('market', { dyaw: 6, pitch: 27, d: 15.2, h: 1.1, v: 0.3 }), 0.7, 'inOutSine');
    W.cam.orbit(tAw + 0.4, Z - 0.05, 6, 0.3);
    W.cam.punch(tAw, 0.025, 0.1);

    // ================================================================ sound
    S.sfx('swish', A, { dur: 0.4, gain: 0.55, pitch: -1 });
    S.sfx('swish', tPoint, { dur: 0.3, gain: 0.5, pitch: 4 }); S.sfx('glance', tPoint, { pitch: 3, gain: 0.4 });
    ARR.forEach((t, k) => S.sfx('thunk', t, { pitch: k, gain: 0.75, pan: -0.35 }));
    S.sfx('buzzer_wrong', ARR[6] + B / 8, { gain: 0.35, pan: -0.3 });
    const NOTES = ['B5', 'D6', 'E6', 'G6', 'A6', 'B6', 'D7'];
    SAY.forEach((t, k) => S.sfx('bub', t, { note: NOTES[k], gain: 0.45, pan: 0.1 + k * 0.05 }));
    S.sfx('glass_plink', tArr + 0.02, { gain: 0.3, pan: 0.3 });
    GR.forEach((gr, gi) => S.sfx('bub', gr.tPop, { note: ['E5', 'G5', 'B5', 'D6'][gi], gain: 0.5, pan: gr.u / 6 }));
    S.sfx('swish', tThree, { dur: 0.3, gain: 0.5, pitch: 2 });
    S.sfx('glance', tThree + 0.1, { pitch: -2, gain: 0.35, pan: 0.2 });
    NODS.forEach((t, k) => { S.sfx('nod', t, { pitch: -2 - k * 2, gain: 0.9 }); S.sfx('nod', t + 0.02, { pitch: 3, gain: 0.5, pan: 0.3 }); });
    S.sfx('stamp', tAw, { gain: 0.35 });
  },
});
