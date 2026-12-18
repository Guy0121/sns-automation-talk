// s1.js — line 1 of vox-conform (whisper hook, plaza). Shared E engine (promos/studio/engine/e, API.md); film props: props.js.
// 本当は違うと思ったのに、みんなに合わせて、うなずいたことはありませんか。
//   frame 0 = CAM0, the hero alone (loop contract). 違う: a 「？」 pops over him. みんなに: a ring of 8 pegs pops in around him (one per
//   1/8 beat, sweeping round) and the camera eases back to show the ring; they nod in unison on every beat (nod knocks).
//   合わせて: he hesitates — wide eyes, wavy mouth, a shiver and a sweat drop. うなずいた: he nods WITH them on the beat; the 「？」
//   deflates (squeak). The world nods too (camera pitch dips on the nods). Slow orbit 4°/s, no cuts.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's1', lines: [1],
  build(S, W) {
    const w = W.win(1), { Z, i } = w, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P, TAU } = W;
    const HERO = W.hero.peg, HS = HERO.s, HD = W.pegDims({ y: 0, s: HS }, HERO).head;
    const ISL = W.ISL.plaza;

    // ---------------------------------------------------------------- beats (keywords of line 1, snapped to the grid)
    const tQ = q(W.kwOr(i, '違う', 0.5), 4);                              // 「？」 pops
    const tRing = Math.max(tQ + B, q(W.kwOr(i, 'みんな', 1.5), 4));        // the ring pops in
    const tHes = Math.max(tRing + B, q(W.kwOr(i, '合わせ', 2.25), 4));     // he hesitates (sweat)
    const tNodH = Math.max(tHes + B, q(W.kwOr(i, 'うなずい', 3.0), 1));    // he nods with them (on the beat)
    const NODS = []; for (let t = q(tRing + 0.45, 1); t < Z + 0.45; t += B) NODS.push(t);   // the ring nods on every beat
    const HNODS = NODS.filter(t => t >= tNodH - 0.01);
    const OUT = Z + 0.6;

    // ---------------------------------------------------------------- the ring of pegs (they face the hero)
    const R0 = 3.1, ANG = [-72, -104, -136, -168, 168, 136, 104, 72];
    const COLS = ['#5CC8FF', '#A68BFF', '#7FD6C2', '#8FA8FF', '#B79CFF', '#6FC3F2', '#9AB8FF', '#A0E3D0'].map(W.hex);
    const ring = ANG.map((a, k) => {
      const x = R0 * Math.sin(a * Math.PI / 180), z = R0 * Math.cos(a * Math.PI / 180);
      return { k, x, z, yaw: Math.atan2(-x, -z), tPop: tRing + k * B / 8, peg: W.peg({ s: 1.02, body: COLS[k] }) };
    });
    for (const m of ring) {
      W.person(m.peg, t => {
        const u = t - m.tPop; if (u < 0) return null;
        const st = { x: m.x, y: ISL.y + hop(u, 0.28, 0.4) + 0.02 * Math.sin(W.lp(t, 1.3) + m.k), z: m.z, floorY: ISL.y, yaw: m.yaw,
          s: 1.02 * Math.max(0.001, E.outElastic(u / 0.5, 0.4)), eyes: 'dot', mouth: 'smile', look: -0.04 };
        if (t >= tHes && t < tNodH) { st.eyes = 'dot'; st.mouth = 'flat'; }               // they wait for him
        if (t >= tNodH + 0.1) { st.eyes = 'happy'; st.mouth = 'smile'; }                  // satisfied: he joined in
        return W.nodSt(st, W.nodK(t, NODS));
      }, { a: tRing - 0.1, b: OUT, isl: 'plaza' });
      W.burst({ t: m.tPop, at: [m.x, ISL.y, m.z], kind: 'dust', n: 2, r: 0.6, isl: 'plaza' });
    }

    // ---------------------------------------------------------------- the hero
    const kAll = t => 1 - E.inOutCubic(seg(t, Z + 0.1, Z + 0.45));
    W.hero.override(0, Z + 0.5, (t, b) => {
      const st = Object.assign({}, b), k = kAll(t);
      if (t >= tQ) {                                                        // puzzled: looks up a little
        const kq = E.inOutSine(seg(t, tQ, tQ + 0.25)) * (1 - E.inOutSine(seg(t, tRing, tRing + 0.3)));
        st.look = (st.look || 0) + 0.12 * kq * k; st.mouth = 'flat';
        st.yaw = b.yaw + (0.18 * kq) * k;
        st.y += hop(t - tQ, 0.22, 0.08);
      }
      if (t >= tRing && t < tHes) {                                         // glances left, right at the pegs popping in
        const g1 = Math.sin(Math.PI * seg(t, tRing + 0.05, tHes - 0.05));
        st.yaw = b.yaw + (-0.55 * Math.sin(TAU * seg(t, tRing + 0.05, tHes - 0.05)) * g1) * k; st.eyes = 'wide'; st.mouth = 'o';
      }
      if (t >= tHes && t < tNodH + 0.1) {                                   // hesitation: shiver, sweat
        const kh = E.outCubic(seg(t, tHes, tHes + 0.1));
        st.eyes = 'wide'; st.mouth = 'wavy'; st.x += 0.025 * Math.sin((t - tHes) * 70) * kh * Math.exp(-(t - tHes) / 0.5) * k;
        st.q = 1 - 0.05 * kh; st.y -= 0.03 * kh;
      }
      if (t >= tNodH) {                                                     // joins the nod
        const kn = W.nodK(t, HNODS, 0.45);
        W.nodSt(st, kn * k, 1.15);
        st.eyes = kn > 0.35 ? 'closed' : 'dot'; st.mouth = 'flat'; st.eyeDrop = 0.13;
      }
      if (k < 1) { st.yaw = lerp(b.yaw, st.yaw, k); st.look = lerp(b.look || 0, st.look || 0, k); if (k < 0.5) { st.eyes = b.eyes; st.mouth = b.mouth; st.eyeDrop = b.eyeDrop; } }
      return st;
    });

    // 「？」 over the hero; deflates when he nods along
    const tDef = tNodH;
    W.add({ a: tQ, b: tDef + 0.6, layer: 'front', draw: (g, t) => {
      const hs = W.hero.state(t), u = t - tDef;
      const sIn = E.outBack(seg(t, tQ, tQ + 0.22), 2.6), sOut = u > 0 ? 1 - E.inBack(seg(u, 0, 0.45), 1.4) : 1, sc = sIn * sOut; if (sc < 0.02) return;
      const droop = u > 0 ? 0.45 * E.inQuad(seg(u, 0, 0.45)) : 0;
      const p = P(hs.x + 0.62, hs.y + HD + 0.85 - droop, hs.z); if (p[2] < 0.5) return;
      const wob = u > 0 ? 0.22 * Math.sin(u * 34) * (1 - seg(u, 0, 0.45)) : 0, r = 0.34 * p[3] * sc;
      g.save(); g.translate(p[0], p[1]); g.scale(1 + wob, 1 - wob); g.translate(-p[0], -p[1]);
      W.draw.bubble(g, p[0], p[1], r, { kind: '？', rot: 0.08 * Math.sin((t - tQ) * 5) + (u > 0 ? 0.5 * E.inQuad(seg(u, 0, 0.45)) : 0), tail: [-0.3 * r, 0.95 * r] });
      g.restore();
    } });
    // sweat drop sliding down his temple
    W.add({ a: tHes, b: tHes + 1.0, layer: 'front', draw: (g, t) => {
      const hs = W.hero.state(t), u = t - tHes, a = E.outCubic(seg(u, 0, 0.08)) * (1 - seg(u, 0.75, 1.0)); if (a < 0.02) return;
      const base = W.local(hs, -0.5, HD + 0.12 - 0.32 * E.inQuad(seg(u, 0.12, 0.9)), 0.25), p = P(...base); if (p[2] < 0.5) return;
      W.draw.sweat(g, p[0], p[1], 0.12 * p[3] * E.outBack(seg(u, 0, 0.15), 2.4), { a });
    } });

    // ---------------------------------------------------------------- camera: CAM0 -> ease back to show the ring -> settle in; slow orbit
    const C0 = W.cam.CAM0;
    W.cam.orbit(0.2, Z - 0.05, 4, 0.4);
    W.cam.key(tRing - 0.25, { d: 13.8, pitch: 27, ty: 1.0 }, 1.5, 'inOutSine');
    W.cam.key(tNodH - 0.25, { d: 11.6, pitch: 21, ty: 1.3, tx: C0.tx + 0.15 }, Math.max(0.6, Z - tNodH), 'inOutSine');
    W.cam.add(tRing, Z, t => ({ pitch: 0.9 * W.nodK(t, NODS) }));           // the world nods with them
    W.cam.punch(tQ, 0.012, 0.12);

    // ---------------------------------------------------------------- sound (whisper: everything soft)
    S.sfx('question_ping', tQ, { gain: 0.5, pan: 0.15 });
    const NOTES = ['E5', 'G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'A6'];
    ring.forEach((m, k) => S.sfx('bub', m.tPop, { note: NOTES[k], gain: 0.3, pan: clamp(m.x / 4, -0.6, 0.6) }));
    NODS.forEach((t, k) => S.sfx('nod', t, { pitch: k % 2 ? -2 : 0, gain: t >= tNodH - 0.01 ? 0.8 : 0.6, pan: k % 2 ? 0.2 : -0.2 }));
    S.sfx('glass_plink', tHes, { gain: 0.35, pan: -0.2 });
    S.sfx('glance', tHes + B / 4, { pitch: 5, gain: 0.35 });
    S.sfx('deflate', tDef + 0.04, { gain: 0.8, pan: 0.2 });
  },
});
