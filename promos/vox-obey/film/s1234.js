// vox-obey s1234 — lines 1-4 (builder A). Every beat comes from S.L / S.kw and is snapped to the 120 BPM grid with S.q.
// L1 (whisper, plaza): close on the hero at his shock console (W.panel); a peg in a white lab coat slides in behind him and leans to
//    his ear (白衣の人に頼まれたら); the 30 buttons light one by one toward the last; his finger rises and hovers over the red button.
// L2 (plaza, pull out): a wall rises and splits the island into two rooms; the learner (headset, scared mask) pops onto a stool in the
//    other room; × pops on every wrong answer, the hero presses the next button, a spark runs down the cable, a cartoon zap, the gauge
//    needle steps up (電気ショックを強くしていく).
// L3 (plaza -> market): spotlight; the learner lifts his mask and winks (「役者」); back on the hero's side he does not know (？);
//    それでも: whip to a crowd of 30 pegs at mini consoles in trios, 「3人に2人」 rises, two of every three light up to the red lamp,
//    one stops (一番強いボタンまで押しました).
// L4 (stage): time-lapse (sky cycles, a calendar riffles, 「40年以上」, the old brick lab pops into a modern one); a scream 「！」 from the
//    lab; 「7割」: 7 of 10 pegs reach for the next button, 3 pull back.
// Leaves the plaza as it found it (hero idle, panel dark, wall/learner/doctor gone) by 12.8 s.
window.GLYPHS = (window.GLYPHS || []).concat(['役者', '…', '？', '！']);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's1234', lines: [1, 2, 3, 4],
  build(S, W) {
    const { E, clamp, lerp, seg, pulse, hop, P, TAU, PAL, hex: H, lerpC } = W;
    const I = W.ISO, D = S.D, B = S.B, L = S.L, q = S.q, kw = S.kw;
    const D2R = Math.PI / 180;
    const END1 = L[1].t0 - 0.25, END2 = L[2].t0 - 0.25, END3 = L[3].t0 - 0.25, END4 = L[4].t0 - 0.25;
    const HERO = W.hero.peg, HS = HERO.s, PG = W.panel.geom, NB = PG.n, RED = NB - 1;
    const dims0 = W.pegDims({ y: 0, s: HS }, HERO), CHEST = dims0.chest, HEAD = dims0.head;
    const camYawR = t => W.cam.at(t).yaw * D2R;
    const smooth = u => u * u * (3 - 2 * u);
    const btn = i => PG.btn(i);
    const front = (layer, a, b, fn) => W.add({ a, b, layer, draw: fn });
    const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
    const pauseIcon = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.95)'; g.fill(); g.lineWidth = Math.max(2, r * 0.12); g.strokeStyle = W.rgb(PAL.navy, 1, 1); g.stroke();
      g.fillStyle = W.rgb(PAL.navy, 1, 1); for (const sd of [-1, 1]) { g.beginPath(); g.roundRect(x + sd * r * 0.3 - r * 0.13, y - r * 0.42, r * 0.26, r * 0.84, r * 0.08); g.fill(); } };
    // a small pause bubble over a peg that stops (echoes L8's 一度止まって)
    const pauseOver = (a, b, at, out) => front('front', a - 0.01, b, (g, t) => { const sc = E.outBack(seg(t, a, a + 0.2), 2.4) * (1 - out(t)); if (sc < 0.02) return; const p = P(...at(t)); pauseIcon(g, p[0], p[1], 0.24 * p[3] * sc); });

    // =========================================================== beats
    // L1
    const tYou = q(kw(0, 'あなた'), 4);
    const tDoc = q(kw(0, '白衣'), 4);
    const tC0 = q(kw(0, '頼まれ'), 4), tC1 = Math.max(tC0 + 1, q(kw(0, '最後'), 4));
    const tReach = Math.max(tC0 + 0.5, q(kw(0, 'たぶん'), 4));
    const tRed = Math.max(tC1 + B / 4, q(kw(0, 'ボタン'), 4));
    const tPush = Math.max(tRed + B / 2, q(kw(0, '押す'), 4));
    const chaseTick = j => tC0 + Math.sqrt(j / RED) * (tC1 - tC0);            // button j-1 fully lit (lit = RED * inQuad)
    // L2
    const tWall = q(END1 + 0.2, 4);
    const tLrn = Math.max(tWall + B / 2, q(kw(1, '部屋'), 4));
    const tS1 = q(END1 + 0.3, 4), tS2 = tS1 + B / 2;                          // the hero hops over to the weak end of the console
    const tX1 = Math.max(tLrn + B, q(kw(1, '間違え'), 4));
    const tP1 = tX1 + B / 2, tX2 = tP1 + B;
    const tP2 = Math.max(tX2 + B / 2, q(kw(1, '電気'), 4));
    const tP3 = Math.max(tP2 + B, q(kw(1, '強く'), 4));
    const tExp = Math.max(tP3 + B, q(kw(1, '実験'), 4));
    // L3
    const tSpot = q(kw(2, '相手'), 4);
    const tMask = Math.max(tSpot + B / 2, q(kw(2, '役者'), 4));
    const tToHero = q(kw(2, '押す人'), 4) - B / 4;
    const tQ = Math.max(tToHero + B, q(kw(2, '知りません'), 4));
    const tP7 = Math.max(tQ + B, q(L[2].phrases[1].t1 + 0.25, 4));
    const tMkt = q(kw(2, 'それでも'), 4) - B / 2;                              // whip to the market
    const tTxt3 = Math.max(tMkt + B, q(kw(2, '三人'), 4));
    const tTwo = Math.max(tTxt3 + B / 4, q(kw(2, '二人'), 4));
    const tRun0 = Math.max(tTwo + B / 4, q(kw(2, '一番'), 4)), tRun1 = Math.max(tRun0 + B * 1.5, q(kw(2, 'ボタン'), 4) + B / 2);
    const tRip = Math.max(tRun1 + B / 2, q(kw(2, '押しました'), 4));
    const PLAZA_OUT = tMkt + 0.7;                                             // plaza cast leaves (camera is on the market)
    // presses on the hero's console (button index, time, the zap reaches the learner 1/8 later)
    const PRESS = [{ i: 0, t: tP1 }, { i: 1, t: tP2, big: true }, { i: 2, t: tP3 }, { i: 3, t: tP3 + B / 4 }, { i: 4, t: tP3 + B / 2 }, { i: 5, t: tP3 + 3 * B / 4 }, { i: 6, t: tP7 }];
    PRESS.forEach(p => { p.hit = p.t + B / 2; });
    const XS = [tX1, tX2];

    // =========================================================== places on the plaza
    const HOME = [0, 0, 0], OPX = -1.95;                                      // operator spot at the weak end
    const DOC0 = [-0.95, 0, -0.85], DOC1 = [-2.85, 0, -0.9];
    const WALL = [2.45, 0, -0.3], LRN = [4.25, 0.42, -0.2], STOOL = [4.25, 0, -0.2];
    const CABLE = [[PG.gauge[0] + 0.05, 0.02, PG.gauge[2] - 0.15], [1.95, 0.02, 0.05], [2.45, 0.02, -0.55], [3.3, 0.02, -0.7], [3.95, 0.02, -0.35], [STOOL[0] - 0.2, 0.02, STOOL[2] - 0.05]];

    // =========================================================== the panel (W.panel override): chase in L1, presses in L2-L3
    const dip = (t, t0) => Math.exp(-Math.pow((t - t0) / 0.05, 2));
    W.panel.override(0, PLAZA_OUT + 0.3, (t, st) => {
      const s2 = Object.assign({}, st);
      if (t < END1) {
        s2.lit = RED * E.inQuad(seg(t, tC0, tC1));
        s2.zap = 0.8 * pulse(t, tYou, 0.18);
        if (t >= tRed) { s2.red = 0.55 + 0.35 * Math.sin((t - tRed) * TAU * 2) + 0.6 * pulse(t, tPush, 0.25); s2.hover = RED; s2.hoverAmt = E.outCubic(seg(t, tRed, tRed + 0.2)); }
        if (t >= tPush) { s2.press = RED; s2.pressAmt = 0.25 * Math.sin(Math.PI * seg(t, tPush - 0.02, tPush + 0.28)); }
        return s2;
      }
      // L2/L3: the preview lights drain back, then each press lights one more button
      let n = 0, pr = -1, pa = 0, zp = 0;
      for (const p of PRESS) { if (t >= p.t) n = p.i + 1; const d0 = dip(t, p.t); if (d0 > pa) { pa = d0; pr = p.i; } zp = Math.max(zp, pulse(t, p.t, 0.2) * (p.big ? 1.2 : 0.8)); }
      const drain = RED * (1 - E.inOutCubic(seg(t, END1, END1 + 0.35)));
      s2.lit = Math.max(n, drain) * (1 - E.inOutCubic(seg(t, PLAZA_OUT, PLAZA_OUT + 0.25)));
      s2.press = pr; s2.pressAmt = pa; s2.zap = zp;
      s2.red = 0.7 * (1 - seg(t, END1, END1 + 0.3));
      s2.dial = clamp(s2.lit / NB) + 0.025 * Math.sin((t - tP1) * 40) * pulse(t, tP2, 0.25);
      if (t < tP1) { s2.hover = -1; }
      return s2;
    });

    // =========================================================== the hero
    const handHover = i => { const b = btn(i); return [b[0], b[1] + 0.17, b[2]]; };
    const pressOf = t => { let prev = null, next = null; for (const p of PRESS) { if (p.t <= t) prev = p; else if (!next) next = p; } return { prev, next }; };
    W.hero.override(0, PLAZA_OUT + 0.4, (t, b) => {
      const st = Object.assign({}, b);
      st.mouth = 'smile';
      if (t < END1 + 0.02) {                                                  // ---- L1: whisper close-up
        const cy = camYawR(t);
        const kYou = E.inOutSine(seg(t, tYou - 0.1, tYou + 0.3)) * (1 - E.inOutSine(seg(t, tDoc - 0.05, tDoc + 0.2)));
        const kDoc = E.inOutCubic(seg(t, tDoc + 0.06, tDoc + 0.28)) * (1 - E.inOutCubic(seg(t, tC0 + 0.15, tC0 + 0.45)));
        const kChase = seg(t, tC0 + 0.15, tC0 + 0.45) * (1 - seg(t, tReach, tReach + 0.3));
        const lb = btn(Math.min(RED, Math.floor(RED * E.inQuad(seg(t, tC0, tC1)))));
        st.yaw = lerp(st.yaw, cy, kYou);
        st.yaw = lerp(st.yaw, -0.62, kDoc);
        st.yaw = lerp(st.yaw, 0.55 * yawTo([0, 0, 0], lb), kChase);
        if (t >= tReach) st.yaw = lerp(st.yaw, 0.18, E.inOutSine(seg(t, tReach, tReach + 0.3)));
        st.look = 0.12 * kYou - 0.12 * kChase - 0.1 * seg(t, tReach, tReach + 0.3);
        if (kDoc > 0.3) { st.eyes = 'wide'; st.mouth = 'o'; }
        if (t >= tC0 + 0.3) st.mouth = 'flat';
        st.y += hop(t - tYou, 0.22, 0.08) + hop(t - tDoc - 0.04, 0.2, 0.1);
        if (t >= tReach) {                                                    // the right hand rises and hovers over the red button
          const k = E.inOutCubic(seg(t, tReach, tReach + 0.45)), r = W.restHand(st, HERO, 1), hv = handHover(RED);
          const d1 = 0.07 * Math.sin(Math.PI * seg(t, tPush - 0.02, tPush + 0.28));
          const hp = [lerp(r[0], hv[0], k), lerp(r[1], hv[1] - d1, k) + 0.015 * Math.sin(t * 9) * k, lerp(r[2], hv[2], k)];
          st.hands = [null, hp];
          if (k > 0.25) { st.armsAt = [hp[0], 1.0, PG.base[2] + 0.95]; st.finger = [1, btn(RED)]; }
          st.lean = [0.03 * k, 0.1 * k];
          if (t >= tRed) { st.eyes = 'wide'; st.mouth = t >= tPush ? 'o' : 'flat'; }
        }
        return st;
      }
      // ---- L2 / L3: hop to the weak end, press, look at the wall; hop home when the camera has left
      const goK = E.inOutCubic(seg(t, tS1, tS1 + 0.25)) * 0.5 + E.inOutCubic(seg(t, tS2, tS2 + 0.25)) * 0.5;
      const backK = E.inOutCubic(seg(t, PLAZA_OUT - 0.3, PLAZA_OUT));
      st.x = lerp(0, OPX, goK) * (1 - backK);
      st.y += hop(t - tS1, 0.25, 0.22) + hop(t - tS2, 0.25, 0.22) + hop(t - (PLAZA_OUT - 0.3), 0.3, 0.2);
      st.yaw = lerp(b.yaw, 0, goK);
      st.eyes = 'dot'; st.mouth = 'flat'; st.look = -0.1;
      if (t > tS2 + 0.25 && t < PLAZA_OUT - 0.3) {
        const { prev, next } = pressOf(t), cur = next || prev;
        const tgtI = next ? (prev && t < prev.t + 0.1 ? prev.i : next.i) : prev.i;
        const pi = prev ? prev.i : tgtI;
        const mv = next && prev ? smooth(seg(t, prev.t + 0.08, next.t - 0.05)) : 1;
        const hpA = handHover(pi), hpB = handHover(next ? next.i : pi);
        const k = E.inOutCubic(seg(t, tS2 + 0.25, tS2 + 0.6));
        let dp = 0; for (const p of PRESS) dp = Math.max(dp, dip(t, p.t));
        const hp = [lerp(hpA[0], hpB[0], mv), hpA[1] - 0.16 * dp, lerp(hpA[2], hpB[2], mv)];
        const r = W.restHand(st, HERO, -1);
        const h2 = [lerp(r[0], hp[0], k), lerp(r[1], hp[1], k), lerp(r[2], hp[2], k)];
        st.hands = [h2, null];
        if (k > 0.25) { st.armsAt = [h2[0], 1.0, PG.base[2] + 0.95]; st.finger = [-1, [hp[0], 0.8, hp[2]]]; }
        st.lean = [-0.06 * k, 0.08 * k];
        void cur; void tgtI;
      }
      // reactions: × -> wide eyes; a zap hit -> glance toward the wall
      for (const tx of XS) if (t >= tx && t < tx + 0.35) { st.eyes = 'wide'; st.mouth = 'o'; }
      let gl = 0; for (const p of PRESS) gl = Math.max(gl, Math.sin(Math.PI * seg(t, p.hit, p.hit + 0.45)) * (p.big ? 1 : 0.6));
      st.yaw += 0.75 * gl;
      if (t >= tToHero && t < PLAZA_OUT - 0.3) {                             // 押す人は知りません: worried glance at the wall, then a shrug
        const k = Math.sin(Math.PI * seg(t, tToHero + 0.3, tQ + 0.45));
        st.yaw += 0.55 * k; st.look = 0.15 * k; st.eyes = t >= tQ - 0.05 && t < tQ + 0.4 ? 'wide' : 'dot'; st.mouth = 'flat';
        st.y += hop(t - tQ, 0.25, 0.12);
      }
      return st;
    });

    // =========================================================== the man in the white coat
    const DOCPEG = W.peg({ coat: true, glasses: true, body: H('#F7F8FF'), skin: W.SKIN[1], hair: W.HAIR[4], style: 1, s: 1.62, tie: PAL.blue, ph: 0.2 });
    const docPos = t => {
      const k0 = E.outBack(seg(t, tDoc, tDoc + 0.32), 1.5), k1 = E.inOutCubic(seg(t, tS1 + 0.12, tS2 + 0.3));
      const from = [-1.75, 0, -1.6], p0 = [lerp(from[0], DOC0[0], k0), 0, lerp(from[2], DOC0[2], k0)];
      return [lerp(p0[0], DOC1[0], k1), 0, lerp(p0[2], DOC1[2], k1)];
    };
    W.person(DOCPEG, t => {
      if (t < tDoc - 0.02 || t > PLAZA_OUT + 0.3) return null;
      const p = docPos(t), hs = W.hero.state(t), hd = [hs.x, 0, hs.z];
      const st = { x: p[0], y: hop(t - tDoc, 0.3, 0.25) + hop(t - tS1 - 0.12, 0.25, 0.15) + hop(t - tS2, 0.25, 0.15), z: p[2], floorY: 0, s: DOCPEG.s,
        yaw: lerp(0.35, yawTo(p, hd) * 0.45 + 0.25, seg(t, tC0, tC0 + 0.3)), eyes: 'dot', mouth: 'smile', alpha: E.outCubic(seg(t, tDoc - 0.02, tDoc + 0.12)) * (1 - seg(t, PLAZA_OUT, PLAZA_OUT + 0.25)) };
      // lean to his ear and point at the console while he asks (頼まれたら)
      const kAsk = E.inOutCubic(seg(t, tC0 - 0.1, tC0 + 0.2)) * (1 - E.inOutCubic(seg(t, tReach + 0.2, tReach + 0.6)));
      st.lean = [0.28 * kAsk, 0.22 * kAsk];
      if (kAsk > 0.02) { const r = W.restHand(st, DOCPEG, 1), c = W.local(st, 0.55, 1.35, 0.55); st.hands = [null, [lerp(r[0], c[0], kAsk), lerp(r[1], c[1], kAsk), lerp(r[2], c[2], kAsk)]]; st.eyes = 'happy'; }
      // clipboard in the left hand, a nod and a tick on every press
      const clip = W.local(st, -0.42, 1.05, 0.38);
      st.hands = [clip, st.hands ? st.hands[1] : null];
      let nod = 0; for (const p of PRESS) nod = Math.max(nod, Math.sin(Math.PI * seg(t, p.t + 0.05, p.t + 0.35)));
      st.lean = [st.lean[0] + Math.sin(st.yaw) * 0.12 * nod, st.lean[1] + Math.cos(st.yaw) * 0.12 * nod];
      if (nod > 0.4) st.eyes = 'happy';
      // L3: a hand on the hero's shoulder (please continue)
      const kSh = E.inOutCubic(seg(t, tQ - 0.1, tQ + 0.25)) * (1 - E.inOutCubic(seg(t, tP7 + 0.2, tP7 + 0.5)));
      if (kSh > 0.02) { const sh = [hs.x - 0.35, CHEST + 0.15, hs.z - 0.15], r = st.hands[1] || W.restHand(st, DOCPEG, 1); st.hands[1] = [lerp(r[0], sh[0], kSh), lerp(r[1], sh[1], kSh), lerp(r[2], sh[2], kSh)]; st.eyes = 'happy'; }
      st.over = g => { const yd = st.yaw / D2R; W.draw.box(g, [clip[0], clip[1] - 0.24, clip[2]], { sx: 0.34, sy: 0.44, sz: 0.04, yaw: yd, col: PAL.woodDeep });
        W.draw.box(g, [clip[0] + Math.sin(st.yaw) * 0.025, clip[1] - 0.21, clip[2] + Math.cos(st.yaw) * 0.025], { sx: 0.28, sy: 0.36, sz: 0.01, yaw: yd, col: PAL.white }); };
      return st;
    }, { a: tDoc - 0.05, b: PLAZA_OUT + 0.35, isl: 'plaza' });
    // a whispered "…" while he leans in
    front('front', tC0, tReach + 0.4, (g, t) => {
      const u = t - tC0, sc = E.outBack(seg(u, 0, 0.18), 2.4) * (1 - E.inBack(seg(t, tReach + 0.1, tReach + 0.35)));
      if (sc < 0.02) return; const p = docPos(t), hp = P(p[0] + 0.35, 2.55, p[2] + 0.2);
      W.draw.bubble(g, hp[0], hp[1], 0.3 * hp[3] * sc, { kind: '…', tail: [-0.5 * hp[3] * 0.3, 0.9 * hp[3] * 0.3], rot: -0.08 });
    });

    // =========================================================== the wall, the cable, the learner (plaza, L2-L3)
    const wallH = t => 2.1 * E.outBack(seg(t, tWall, tWall + 0.3), 1.4) * (1 - E.inBack(seg(t, PLAZA_OUT, PLAZA_OUT + 0.3), 1.2));
    W.add({ a: tWall - 0.05, b: PLAZA_OUT + 0.35, isl: 'plaza', at: [WALL[0], 0.9, WALL[2]],
      ground: (g, t) => { const h = wallH(t); if (h > 0.05) W.shadow(g, WALL[0] + 0.3, 0, WALL[2] - 0.3, 1.2, 0.12); },
      draw: (g, t) => { const h = wallH(t); if (h > 0.02) W.draw.wall(g, WALL, { yaw: 90, w: 6.2, h, th: 0.22, col: H('#CDBEFF') }); } });
    W.burst({ t: tWall + 0.25, at: [WALL[0], 0.05, WALL[2]], kind: 'dust', n: 0, r: 1.6, isl: 'plaza' });
    W.add({ a: tWall, b: PLAZA_OUT + 0.35, isl: 'plaza', at: [3.2, 0.03, -0.6], draw: () => {},
      ground: (g, t) => { const a = seg(t, tWall + 0.1, tWall + 0.35) * (1 - seg(t, PLAZA_OUT, PLAZA_OUT + 0.25)); if (a <= 0) return;
        let sp = null, ss = 1; for (const p of PRESS) if (t >= p.t && t < p.hit) { sp = (t - p.t) / (p.hit - p.t); ss = p.big ? 1.6 : 1; }
        g.globalAlpha = a; W.draw.cable(g, CABLE, { lw: 0.07, spark: sp, sparkS: ss }); } });
    const LRNPEG = W.peg({ body: H('#5CC8FF'), skin: W.SKIN[2], hair: W.HAIR[0], style: 2, headset: true, headsetCol: PAL.sunny, s: 1.12, ph: 0.7 });
    const lrnYaw = -0.5;
    const jolt = t => { let j = 0; for (const p of PRESS) j = Math.max(j, pulse(t, p.hit, p.big ? 0.22 : 0.14) * (p.big ? 1.4 : 1)); return t >= tMask ? 0 : j; };
    const maskState = t => {   // centre of the mask (world) and its face
      const st = lrnState(t); if (!st) return null; const dm = W.pegDims(st, LRNPEG), hc = [st.x + (st.lean ? st.lean[0] : 0), dm.head, st.z + (st.lean ? st.lean[1] : 0)];
      const cp = I.C.pos, tc = I.norm([cp[0] - hc[0], 0, cp[2] - hc[2]]), onFace = [hc[0] + tc[0] * dm.rh * 1.05, hc[1] - 0.02, hc[2] + tc[2] * dm.rh * 1.05];
      const k = E.outBack(seg(t, tMask, tMask + 0.22), 1.8), up = W.local(st, 0.55, dm.head - st.y + 0.75, 0.2);
      const c = [lerp(onFace[0], up[0], k), lerp(onFace[1], up[1], k), lerp(onFace[2], up[2], k)];
      const j = jolt(t);
      return { c, k, face: j > 0.15 ? 'scared' : 'plain', rot: 0.25 * j * Math.sin(t * 60) + 0.5 * k, stick: [c[0] + 0.1, c[1] - 0.75, c[2] + 0.05] };
    };
    function lrnState(t) {
      if (t < tLrn - 0.02 || t > PLAZA_OUT + 0.3) return null;
      const u = t - tLrn, j = jolt(t), out = E.inBack(seg(t, PLAZA_OUT, PLAZA_OUT + 0.25), 1.6);
      const st = { x: LRN[0], y: LRN[1] + hop(u, 0.3, 0.45) + 0.16 * j * Math.abs(Math.sin(t * 40)), z: LRN[2], floorY: 0.42, yaw: lrnYaw, s: LRNPEG.s * Math.max(0.001, E.outElastic(u / 0.5, 0.4)) * (1 - out),
        q: u < 0.1 ? 1 + 0.4 * (1 - u / 0.1) : 1 + 0.12 * j, eyes: 'dot', mouth: 'smile', body: lerpC(LRNPEG.body, H('#FFF27A'), clamp(j)) };
      st.lean = [0.06 * j * Math.sin(t * 55), 0.06 * j * Math.cos(t * 47)];
      if (t >= tMask) { st.wink = 1; st.mouth = 'grin'; st.y += hop(t - tMask, 0.26, 0.2); }
      return st;
    }
    W.person(LRNPEG, t => {
      const st = lrnState(t); if (!st) return null;
      st.under = g => W.draw.cyl(g, STOOL, { r: 0.3 * Math.min(1, st.s / LRNPEG.s + 0.2), h: 0.42, n: 14, col: PAL.coral, top: PAL.cream });
      st.over = g => { const m = maskState(t); if (!m) return; W.draw.mask(g, m.c, { s: 1.05 * st.s / LRNPEG.s, face: m.face, rot: m.rot, stick: m.k > 0.02 ? m.stick : null });
        const j = jolt(t); if (j > 0.05) { const dm = W.pegDims(st, LRNPEG), hp = P(st.x, dm.head, st.z);
          for (let k = 0; k < 3; k++) { const a = k * 2.1 + t * 3, rr = (0.62 + 0.1 * Math.sin(t * 30 + k)) * hp[3]; W.draw.zap(g, hp[0] + Math.cos(a) * rr, hp[1] + Math.sin(a) * rr * 0.8, 0.17 * hp[3] * Math.min(1.3, j), a + 1.2, '#FFE45C', Math.max(2, 0.02 * hp[3])); } } };
      return st;
    }, { a: tLrn - 0.05, b: PLAZA_OUT + 0.35, isl: 'plaza', floor: 0 });
    // × on every wrong answer (screen bubble above the learner)
    for (const tx of XS) front('front', tx - 0.01, tx + 0.6, (g, t) => {
      const u = t - tx, sc = E.outBack(seg(u, 0, 0.16), 2.6) * (1 - E.inBack(seg(u, 0.42, 0.58))); if (sc < 0.02) return;
      const p = P(LRN[0] + 0.15, LRN[1] + 2.75, LRN[2]); W.draw.bubble(g, p[0], p[1], 0.36 * p[3] * sc, { kind: 'x', rot: 0.12 * Math.sin(u * 30) * Math.exp(-u / 0.15), tail: [-0.25 * p[3] * 0.36, 0.95 * p[3] * 0.36] });
    });
    // the big shock: flash + bolts burst
    W.burst({ t: PRESS[1].hit, at: [LRN[0], LRN[1] + 1.6, LRN[2]], kind: 'stars', n: 8, r: 1.4, col: ['#FFE45C', '#FFFFFF', '#FFD23F'], isl: 'plaza' });
    W.flash(PRESS[1].hit, 0.3, 0.07, '255,244,170');
    // spotlight on the actor, then 「役者」
    W.add({ a: tSpot - 0.02, b: tToHero + 0.6, isl: 'plaza', at: [LRN[0] + 0.5, 1.2, LRN[2] + 0.8],
      ground: (g, t) => W.draw.spot(g, STOOL, { r: 1.15, a: E.outCubic(seg(t, tSpot, tSpot + 0.08)) * (1 - seg(t, tToHero + 0.3, tToHero + 0.55)) }),
      draw: (g, t) => W.draw.spot(g, STOOL, { r: 1.15, a: 0.75 * E.outCubic(seg(t, tSpot, tSpot + 0.08)) * (1 - seg(t, tToHero + 0.3, tToHero + 0.55)), top: [LRN[0] - 0.3, 9, LRN[2] - 1.5] }) });
    W.tag('役者', { a: tMask, b: tToHero + 0.15, at: [LRN[0] + 1.05, LRN[1] + 1.0, LRN[2] + 0.3], style: 'stamp', size: 80, rot: -8 });
    W.burst({ t: tMask, at: [LRN[0], LRN[1] + 2.2, LRN[2]], kind: 'sparkle', n: 14, r: 1.5, isl: 'plaza' });
    // 押す人は知りません: a ？ over the hero
    front('front', tQ - 0.01, tP7 + 0.2, (g, t) => {
      const u = t - tQ, sc = E.outBack(seg(u, 0, 0.18), 2.6) * (1 - E.inBack(seg(t, tP7 - 0.1, tP7 + 0.15))); if (sc < 0.02) return;
      const hs = W.hero.state(t), p = P(hs.x + 0.45, HEAD + 1.05, hs.z); W.draw.bubble(g, p[0], p[1], 0.33 * p[3] * sc, { kind: '？', rot: 0.1 * Math.sin(u * 5), tail: [-0.3 * p[3] * 0.33, 0.95 * p[3] * 0.33] });
    });

    // =========================================================== L3b: the crowd on the market (10 trios)
    const MK = W.ISL.market, MKY = MK.yaw, MKR = MKY * D2R;
    const ROWS = [[-3.0, [-3.6, 0, 3.6]], [-0.15, [-5.4, -1.8, 1.8, 5.4]], [2.7, [-3.6, 0, 3.6]]];
    const trios = []; ROWS.forEach(([v, us], r) => us.forEach(u => trios.push({ u, v, r })));
    const TRIO_COL = ['#FFE9A8', '#D9F4FF', '#FFE0EF', '#E6DCFF', '#DDF6EA'].map(H);
    const crowd = [];
    trios.forEach((tr, gi) => {
      tr.tPop = tMkt + 0.05 + gi * B / 8; tr.stop = (gi * 2 + 1) % 3; tr.col = TRIO_COL[gi % TRIO_COL.length];
      for (let k = 0; k < 3; k++) {
        const u = tr.u + (k - 1) * 1.02, v = tr.v, goer = k !== tr.stop;
        const m = { u, v, gi, k, goer, peg: W.peg({ s: 0.78 }), base: W.loc(MK, u, v, 0), con: W.loc(MK, u, v + 0.56, 0),
          st0: gi * 0.045 + k * 0.03, stopN: 2.6 + ((gi + k) % 3) * 0.7, rip: tRip + (gi % 5) * B / 8 + (k === 2 ? B / 16 : 0) };
        crowd.push(m);
      }
    });
    const MC = { n: 8, w: 0.72, d: 0.34, h: 0.48 };
    const lampPt = (m, i) => W.frameOf(m.con, MKY).at(-MC.w / 2 + 0.08 + (MC.w - 0.16) / MC.n * (i + 0.5), 0, MC.h + 0.05);
    const crowdLit = (m, t) => {
      if (m.goer) return t >= m.rip ? MC.n : (MC.n - 1) * E.inOutSine(seg(t, tRun0 + m.st0, tRun1 + m.st0));
      return m.stopN * E.outCubic(seg(t, tRun0 + m.st0, tRun0 + m.st0 + 0.55));
    };
    const crowdOut = t => E.inBack(seg(t, END3 + 0.25, END3 + 0.55), 1.5);
    for (const m of crowd) {
      const tr = trios[m.gi], tStop = tRun0 + m.st0 + 0.55;
      W.person(m.peg, t => {
        const u = t - tr.tPop; if (u < 0) return null; const out = crowdOut(t); if (out >= 0.999) return null;
        const st = { x: m.base[0], y: MK.y + hop(u, 0.28, 0.4) + 0.025 * Math.sin(W.lp(t, 1.3) + m.k + m.gi), z: m.base[2], floorY: MK.y, yaw: MKR, s: 0.78 * Math.max(0.001, E.outElastic(u / 0.5, 0.4)) * (1 - out),
          eyes: 'dot', mouth: 'smile', look: -0.12 };
        if (t >= tTwo) { if (m.goer) st.glow = 0.5 * pulse(t, tTwo, 0.3) + 0.12; }
        const lit = crowdLit(m, t), kHand = E.inOutCubic(seg(t, tTwo + 0.1, tRun0 + m.st0));
        if (m.goer || t < tStop) {
          const li = Math.min(MC.n - 1, Math.floor(lit) + (m.goer && t >= m.rip - 0.2 ? 0 : 0)), tgt = lampPt(m, t >= m.rip - 0.25 && m.goer ? MC.n - 1 : li);
          const dp = m.goer ? Math.max(dip(t, m.rip), 0.5 * Math.abs(Math.sin((t - tRun0) * 14)) * seg(t, tRun0, tRun1) * (1 - seg(t, tRun1, tRun1 + 0.1))) : 0.4 * Math.abs(Math.sin((t - tRun0) * 13));
          const sd = tgt[0] * Math.cos(MKR) - tgt[2] * Math.sin(MKR) > m.base[0] * Math.cos(MKR) - m.base[2] * Math.sin(MKR) ? 1 : -1;
          const hp = [tgt[0], tgt[1] + 0.12 - 0.1 * dp, tgt[2]], r = W.restHand(st, m.peg, sd);
          const h2 = [lerp(r[0], hp[0], kHand), lerp(r[1], hp[1], kHand), lerp(r[2], hp[2], kHand)];
          st.hands = sd > 0 ? [null, h2] : [h2, null];
          if (kHand > 0.3) st.armsAt = [h2[0] + MK.F[0] * 0.5, h2[1], h2[2] + MK.F[2] * 0.5];
          if (t >= m.rip) { st.eyes = 'happy'; st.mouth = 'grin'; st.y += hop(t - m.rip - 0.03, 0.22, 0.16); }
        } else {                                                            // the one who stops: hands up, steps back, greys out
          const k = E.outBack(seg(t, tStop, tStop + 0.25), 2);
          st.hands = [W.local(st, -0.42, 0.95 * k + 0.35 * (1 - k), 0.12), W.local(st, 0.42, 0.95 * k + 0.35 * (1 - k), 0.12)];
          st.eyes = 'closed'; st.mouth = 'flat'; st.sat = 1 - 0.65 * k; st.y += hop(t - tStop, 0.22, 0.12);
          st.x -= MK.F[0] * 0.22 * k; st.z -= MK.F[2] * 0.22 * k; st.yaw += 0.25 * Math.sin((t - tStop) * 12) * Math.exp(-(t - tStop) / 0.4);
        }
        return st;
      }, { a: tMkt - 0.1, b: END3 + 0.6, isl: 'market' });
      W.add({ a: tMkt - 0.1, b: END3 + 0.6, isl: 'market', at: [m.con[0], MK.y + 0.3, m.con[2]],
        ground: (g, t) => { const u = t - tr.tPop; if (u < 0) return; W.shadow(g, m.con[0], MK.y, m.con[2], 0.42, 0.15); },
        draw: (g, t) => { const u = t - tr.tPop; if (u < 0) return; const sc = E.outBack(seg(u, 0, 0.25), 2) * (1 - crowdOut(t)); if (sc < 0.02) return;
          const stopped = !m.goer && t >= tStop;
          W.draw.miniConsole(g, m.con, { yaw: MKY, n: MC.n, lit: crowdLit(m, t) * (stopped ? 1 - 0.6 * seg(t, tStop, tStop + 0.3) : 1), red: m.goer ? pulse(t, m.rip, 0.35) : 0,
            w: MC.w * sc, d: MC.d * sc, h: MC.h * sc, sat: stopped ? 1 - 0.5 * seg(t, tStop, tStop + 0.3) : 1 }); } });
      if (!m.goer) pauseOver(tStop, END3 + 0.55, () => W.loc(MK, m.u, m.v - 0.22, 1.95), crowdOut);
      if (m.goer) { W.burst({ t: m.rip, at: [lampPt(m, MC.n - 1)[0], MK.y + 0.8, lampPt(m, MC.n - 1)[2]], kind: 'sparkle', n: 5, r: 0.6, col: ['#FF4F5E', '#FFE45C', '#FFFFFF'], isl: 'market' }); }
    }
    // trio tiles (grouping) + rings under the two who go
    for (const tr of trios) {
      const corners = [[-1.62, -0.55], [1.62, -0.55], [1.62, 1.0], [-1.62, 1.0]].map(([du, dv]) => W.loc(MK, tr.u + du, tr.v + dv, 0.012));
      W.add({ a: tMkt - 0.1, b: END3 + 0.6, isl: 'market', at: W.loc(MK, tr.u, tr.v, 0.02), draw: () => {},
        ground: (g, t) => { const u = t - tr.tPop; if (u < 0) return; const sc = E.outBack(seg(u, 0, 0.3), 1.8) * (1 - crowdOut(t)); if (sc < 0.02) return;
          const c = W.loc(MK, tr.u, tr.v + 0.22, 0.012), pts = corners.map(p => [c[0] + (p[0] - c[0]) * sc, p[1], c[2] + (p[2] - c[2]) * sc]);
          const sp = I.poly(g, pts, W.rgb(tr.col, 1, 1), false); if (sp) { g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.stroke(); }
          for (const m of crowd) if (m.gi === trios.indexOf(tr) && t >= tTwo) { const k = E.outBack(seg(t, tTwo, tTwo + 0.2), 2), pg = 0.22 * pulse(t, tTwo, 0.3);
            if (I.groundCircle(g, m.base[0], MK.y + 0.02, m.base[2], (0.5 + pg) * k, 18)) { g.fillStyle = m.goer ? 'rgba(255,90,95,0.5)' : 'rgba(150,150,170,0.45)'; g.fill(); } } } });
    }
    W.text3d({ text: '3人に2人', at: W.loc(MK, 0, -1.4, 3.5), h: 1.35, yaw: MKY + 6, a: tTxt3, b: END3 + 0.45, rise: 'up', isl: 'market', side: H('#FF5A5F'), side2: H('#FFB4A8') });
    W.burst({ t: tTxt3 + 0.05, at: W.loc(MK, 0, -1.4, 3.5), kind: 'confetti', n: 22, r: 2.6, col: ['#FF5A5F', '#FFD23F', '#5CC8FF', '#2FC79B'], isl: 'market' });

    // =========================================================== L4: the stage (40 years later)
    const ST = W.ISL.stage, STY = ST.yaw, STR = STY * D2R;
    const tTL0 = q(kw(3, '四十年'), 4), tRe = Math.max(tTL0 + 0.5, q(kw(3, 'やり直し'), 4)), tTL1 = Math.max(tRe + 0.4, q(L[3].phrases[0].t1, 4));
    const tScream = Math.max(tTL1 + B / 2, q(kw(3, '叫ん'), 4));
    const t7 = Math.max(tScream + B, q(kw(3, '七割'), 4)), tGo = Math.max(t7 + B / 2, q(kw(3, '続け'), 4));
    const STOPPERS = [1, 5, 8];
    const LAB = W.loc(ST, 0.7, -3.7, 0), CAL = W.loc(ST, -4.2, -2.0, 0);
    const ten = [];
    for (let i = 0; i < 10; i++) { const row = i < 5 ? 0 : 1, u = (i % 5 - 2) * 1.6 + (row ? 0.8 : 0) - 0.4, v = row ? 1.75 : -0.35;
      ten.push({ i, u, v, goer: !STOPPERS.includes(i), peg: W.peg({ s: 0.85 }), base: W.loc(ST, u, v, 0), con: W.loc(ST, u, v + 0.58, 0), tPop: END3 + 0.05 + i * B / 16 }); }
    const MC4 = { n: 8, w: 0.76, d: 0.36, h: 0.52 };
    const lamp4 = (m, i) => W.frameOf(m.con, STY).at(-MC4.w / 2 + 0.08 + (MC4.w - 0.16) / MC4.n * (i + 0.5), 0, MC4.h + 0.05);
    const lit4 = (m, t) => { let l = 2 + 3 * E.inOutSine(seg(t, tTL0 + m.i * 0.03, tScream - 0.3)); if (m.goer && t >= tGo) l = 5 + E.outCubic(seg(t, tGo + m.i * B / 32, tGo + m.i * B / 32 + 0.12)); return l; };
    const out4 = t => E.inBack(seg(t, END4 + 0.2, END4 + 0.55), 1.5);
    for (const m of ten) {
      const tGoM = tGo + m.i * B / 32;
      W.person(m.peg, t => {
        const u = t - m.tPop; if (u < 0) return null; const out = out4(t); if (out >= 0.999) return null;
        const st = { x: m.base[0], y: ST.y + hop(u, 0.26, 0.35), z: m.base[2], floorY: ST.y, yaw: STR, s: 0.85 * Math.max(0.001, E.outElastic(u / 0.45, 0.4)) * (1 - out), eyes: 'dot', mouth: 'flat', look: -0.1 };
        const fl = Math.sin(Math.PI * seg(t, tScream + 0.04, tScream + 0.5));
        const lit = lit4(m, t), li = Math.min(MC4.n - 1, Math.floor(lit));
        if (m.goer || t < tGo) {
          const tgt = lamp4(m, Math.min(MC4.n - 1, t >= tGo - 0.2 && m.goer ? 5 : li)), dp = Math.max(m.goer ? dip(t, tGoM) : 0, 0.5 * Math.abs(Math.sin((t - tTL0) * 11)) * seg(t, tTL0, tTL0 + 0.2) * (1 - seg(t, tScream - 0.3, tScream - 0.1)));
          const sd = m.i % 2 ? 1 : -1, hp = [tgt[0], tgt[1] + 0.13 - 0.11 * dp + 0.3 * fl, tgt[2] - ST.F[2] * 0.2 * fl], r = W.restHand(st, m.peg, sd), kH = E.inOutCubic(seg(u, 0.2, 0.5));
          const h2 = [lerp(r[0], hp[0], kH), lerp(r[1], hp[1], kH), lerp(r[2], hp[2], kH)];
          st.hands = sd > 0 ? [null, h2] : [h2, null];
          if (kH > 0.3) st.armsAt = [h2[0] + ST.F[0] * 0.5, h2[1], h2[2] + ST.F[2] * 0.5];
          if (m.goer && t >= tGoM) { st.eyes = 'dot'; st.mouth = 'flat'; st.lean = [ST.F[0] * 0.1, ST.F[2] * 0.1]; st.glow = 0.5 * pulse(t, tGoM, 0.25) + 0.1; }
        } else {
          const k = E.outBack(seg(t, tGo, tGo + 0.25), 2);
          st.hands = [W.local(st, -0.45, 0.4 + 0.6 * k, 0.12), W.local(st, 0.45, 0.4 + 0.6 * k, 0.12)];
          st.eyes = 'closed'; st.mouth = 'frown'; st.sat = 1 - 0.65 * k; st.x -= ST.F[0] * 0.3 * k; st.z -= ST.F[2] * 0.3 * k; st.y += hop(t - tGo, 0.22, 0.12);
        }
        if (fl > 0.02) { st.eyes = 'wide'; st.mouth = 'o'; st.lean = [-ST.F[0] * 0.12 * fl, -ST.F[2] * 0.12 * fl]; st.y += 0.1 * fl; }
        return st;
      }, { a: END3 - 0.1, b: END4 + 0.6, isl: 'stage' });
      if (!m.goer) pauseOver(tGo + 0.06, END4 + 0.55, () => W.loc(ST, m.u, m.v - 0.3, 2.15), out4);
      W.add({ a: END3 - 0.1, b: END4 + 0.6, isl: 'stage', at: [m.con[0], ST.y + 0.3, m.con[2]],
        ground: (g, t) => { if (t < m.tPop) return; W.shadow(g, m.con[0], ST.y, m.con[2], 0.44, 0.15);
          if (t >= tGo) { const k = E.outBack(seg(t, tGo, tGo + 0.2), 2) * (1 - out4(t)); if (I.groundCircle(g, m.base[0], ST.y + 0.02, m.base[2], 0.55 * k, 18)) { g.fillStyle = m.goer ? 'rgba(255,90,95,0.5)' : 'rgba(150,150,170,0.45)'; g.fill(); } } },
        draw: (g, t) => { const u = t - m.tPop; if (u < 0) return; const sc = E.outBack(seg(u, 0, 0.25), 2) * (1 - out4(t)); if (sc < 0.02) return;
          const stopped = !m.goer && t >= tGo;
          W.draw.miniConsole(g, m.con, { yaw: STY, n: MC4.n, lit: lit4(m, t) * (stopped ? 1 - 0.7 * seg(t, tGo, tGo + 0.3) : 1), w: MC4.w * sc, d: MC4.d * sc, h: MC4.h * sc, sat: stopped ? 1 - 0.5 * seg(t, tGo, tGo + 0.3) : 1 }); } });
    }
    // the lab: old brick -> modern glass (やり直し)
    W.add({ a: END3 - 0.1, b: END4 + 0.6, isl: 'stage', at: [LAB[0], ST.y + 1.5, LAB[2]],
      ground: (g, t) => W.shadow(g, LAB[0], ST.y, LAB[2], 2.6, 0.14),
      draw: (g, t) => { const sq = (t < tRe ? 1 - E.inBack(seg(t, tRe - 0.16, tRe), 2) : E.outBack(seg(t, tRe, tRe + 0.32), 2.2)) * (1 - out4(t));
        W.draw.lab(g, LAB, { yaw: STY, style: t < tRe ? 0 : 1, sq: Math.max(0.02, sq), t, win: W.sky.night(t) }); } });
    W.burst({ t: tRe, at: [LAB[0], ST.y + 1.2, LAB[2]], kind: 'poof', n: 16, r: 2.6, s: 2.2, isl: 'stage' });
    W.burst({ t: tRe + 0.1, at: [LAB[0], ST.y + 2.5, LAB[2]], kind: 'sparkle', n: 14, r: 2.6, isl: 'stage' });
    // the calendar riffles through 40+ years while the sky wheels
    W.add({ a: END3 - 0.1, b: END4 + 0.6, isl: 'stage', at: [CAL[0], ST.y + 0.6, CAL[2]],
      ground: (g, t) => W.shadow(g, CAL[0], ST.y, CAL[2], 0.8, 0.16),
      draw: (g, t) => { const sc = (1 - out4(t)); if (sc < 0.02) return; W.draw.calendar(g, CAL, { yaw: STY + 18, s: 1.15 * sc, flip: 42 * E.inOutSine(seg(t, tTL0, tTL1)) }); } });
    W.sky.cycle(tTL0, tTL1, 3);
    W.text3d({ text: '40年以上', at: W.loc(ST, 0.0, -1.9, 5.1), h: 1.15, yaw: STY - 4, a: tTL0, b: tScream - 0.1, rise: 'up', isl: 'stage', side: H('#5B3FD0') });
    W.text3d({ text: '7割', at: W.loc(ST, -0.3, -1.0, 2.85), h: 1.7, yaw: STY + 4, a: t7, b: END4 + 0.5, rise: 'pop', isl: 'stage', side: H('#FF5A5F'), side2: H('#FFB4A8') });
    W.burst({ t: t7, at: W.loc(ST, -0.3, -1.0, 2.85), kind: 'stars', n: 10, r: 2.2, col: ['#FFD23F', '#FF8CC6', '#5CC8FF'], isl: 'stage' });
    // the scream: a big ！ over the lab and cartoon sound rings
    front('front', tScream - 0.01, t7 + 0.1, (g, t) => {
      const u = t - tScream, sc = E.outBack(seg(u, 0, 0.14), 3) * (1 - E.inBack(seg(t, t7 - 0.2, t7 + 0.05))); if (sc < 0.02) return;
      const c = P(...W.loc(ST, 0.7, -2.6, 2.0)), top = P(...W.loc(ST, 0.7, -2.6, 4.6));
      for (let k = 0; k < 4; k++) { const w = ((u * 2.2 + k * 0.25) % 1), rr = (0.6 + 2.6 * w) * c[3]; g.beginPath(); g.arc(c[0], c[1], rr, Math.PI * 1.05, Math.PI * 1.95);
        g.lineWidth = Math.max(2, 0.12 * c[3] * (1 - w)); g.strokeStyle = `rgba(255,255,255,${(0.9 * (1 - w) * sc).toFixed(3)})`; g.lineCap = 'round'; g.stroke(); }
      W.draw.bubble(g, top[0], top[1], 0.62 * top[3] * sc, { kind: '！', col: '#FF4F5E', rot: 0.18 * Math.sin(u * 40) * Math.exp(-u / 0.3) - 0.08, tail: [0.1 * top[3], 1.0 * top[3]] });
    });

    // =========================================================== camera
    // L1 (whisper): starts at CAM0 (loop), slow orbit, push toward the red button
    W.cam.orbit(0.1, tReach - 0.05, 4, 0.5);
    W.cam.key(tDoc - 0.1, { tx: -0.6, ty: 1.45, d: 6.9, pitch: 18 }, 0.7, 'inOutSine');
    W.cam.key(tReach - 0.05, { tx: btn(RED)[0] - 0.15, ty: 1.22, tz: btn(RED)[2] - 0.05, d: 4.8, pitch: 20, yaw: -26 }, Math.max(0.6, tPush - tReach + 0.1), 'inOutSine');
    W.cam.punch(tPush, 0.03, 0.18);
    W.focus(tReach, END1 + 0.1, t => ({ y: 980, half: 330 }));
    // L2: pull out to the two rooms
    W.cam.key(END1, { tx: 0.55, ty: 0.8, tz: -0.4, d: 16.6, pitch: 39, yaw: 28, f: 1750 }, 1.05, 'inOutCubic');
    W.cam.orbit(END1 + 1.05, tP3 - 0.3, 5, 0.3);
    W.cam.punch(PRESS[1].hit, 0.05, 0.14); W.cam.shake(PRESS[1].hit, 9, 0.12, 0.012);
    for (const p of PRESS.slice(0, 6)) if (!p.big) W.cam.punch(p.hit, 0.012, 0.08);
    W.cam.key(tP3 - 0.3, { tx: -0.2, ty: 1.0, tz: -0.1, d: 12.8, pitch: 27, yaw: -9 }, 0.55, 'inOutCubic');
    W.cam.orbit(tP3 + 0.25, END2 - 0.02, 7, 0.3);
    // L3a: whip to the actor in the spotlight, then across the wall to the hero
    W.cam.key(END2, { tx: LRN[0] - 0.1, ty: 1.55, tz: LRN[2], d: 5.8, pitch: 9, yaw: -6, f: 1700 }, 0.42, 'outExpo');
    W.cam.orbit(END2 + 0.42, tToHero - 0.02, 6, 0.2);
    W.cam.punch(tMask, 0.035, 0.12);
    W.cam.key(tToHero, { tx: OPX + 0.2, ty: 1.45, tz: 0.35, d: 6.6, pitch: 13, yaw: -26, f: 1750 }, 0.5, 'inOutCubic');
    W.cam.orbit(tToHero + 0.5, tMkt - 0.02, 5, 0.3);
    W.cam.punch(tP7 + B / 2, 0.015, 0.08);
    // L3b: whip to the crowd
    W.cam.key(tMkt, W.cam.frame('market', { dyaw: 18, pitch: 31, d: 19.5, h: 0.4, v: 0.6 }), 0.5, 'inOutCubic');
    W.cam.orbit(tMkt + 0.5, tTwo - 0.1, 6, 0.3);
    W.cam.punch(tTxt3, 0.03, 0.12);
    W.cam.key(tTwo - 0.1, W.cam.frame('market', { dyaw: 8, pitch: 27, d: 14.6, h: 0.8, v: 1.2 }), 0.9, 'inOutSine');
    W.cam.orbit(tTwo + 0.8, END3 - 0.02, 6, 0.3);
    for (let k = 0; k < 5; k++) W.cam.punch(tRip + k * B / 8, 0.012, 0.07);
    W.cam.shake(tRip, 6, 0.1, 0.008);
    // L4: whip to the stage, the time-lapse spin, the scream, the 7 of 10
    W.cam.key(END3, W.cam.frame('stage', { dyaw: -30, pitch: 29, d: 18.5, h: 1.6, v: -0.9 }), 0.5, 'inOutCubic');
    W.cam.orbit(END3 + 0.5, tTL1, 30, 0.35);
    W.cam.key(tTL1, W.cam.frame('stage', { dyaw: 6, pitch: 18, d: 15.5, h: 2.6, v: -2.0 }), 0.6, 'inOutCubic');
    W.cam.shake(tScream, 12, 0.18, 0.015); W.cam.punch(tScream, 0.04, 0.15);
    W.cam.key(t7 - 0.2, W.cam.frame('stage', { dyaw: -5, pitch: 29, d: 13.0, h: 1.5, v: 1.0 }), 0.5, 'inOutCubic');
    W.cam.orbit(t7 + 0.3, END4 - 0.02, 6, 0.3);
    W.cam.punch(t7, 0.035, 0.12); W.cam.punch(tGo, 0.025, 0.1);

    // =========================================================== sound
    // L1 (whisper)
    S.sfx('bub', tYou, { note: 'E5', gain: 0.35, pan: 0.2 });
    S.sfx('swish', tDoc, { dur: 0.3, pitch: -2, gain: 0.5, pan: -0.3 });
    S.sfx('bub', tDoc + 0.06, { note: 'B4', gain: 0.4, pan: -0.3 });
    for (let j = 1; j <= RED; j++) S.sfx('lamp_tick', chaseTick(j), { k: (j - 1) / (RED - 1), gain: 0.55 + 0.35 * j / RED, pan: -0.5 + j / RED * 0.6 });
    S.sfx('glow', tRed, { gain: 0.6 });
    S.sfx('swish', tReach, { dur: 0.35, pitch: 4, gain: 0.35, pan: 0.2 });
    S.sfx('heartbeat', tPush - 0.06, { gain: 0.9 });
    // L2
    S.sfx('whoosh', END1, { dur: 0.9, pitch: -2, sub: true, gain: 0.9 });
    S.sfx('wall_rise', tWall, { gain: 1 });
    S.sfx('step', tS1 + 0.25, { gain: 0.5, pan: -0.2 }); S.sfx('step', tS2 + 0.25, { gain: 0.5, pan: -0.3 });
    S.sfx('bub', tLrn, { note: 'G5', gain: 0.6, pan: 0.4 });
    for (const tx of XS) S.sfx('buzzer_wrong', tx, { gain: 1, pan: 0.35 });
    for (const p of PRESS) {
      const k = p.i / RED;
      S.sfx('button_press', p.t, { k, gain: p.big ? 1.1 : 0.9, pan: -0.3 });
      S.sfx(p.big ? 'zap_big' : 'zap_small', p.hit, { k: Math.min(1, k * 4 + 0.1), gain: p.big ? 1 : 0.75, pan: 0.4 });
    }
    S.sfx('sparkle', PRESS[1].hit + 0.05, { gain: 0.5, pan: 0.4 });
    // L3
    S.sfx('whoosh', END2, { dur: 0.42, pitch: 3, gain: 0.8 });
    S.sfx('spot_on', tSpot, { gain: 1 });
    S.sfx('mask_pop', tMask, { gain: 1, pan: 0.2 });
    S.sfx('stamp', tMask + 0.03, { gain: 0.45, pan: 0.3 });
    S.sfx('sparkle', tMask + 0.02, { gain: 0.6, pan: 0.2 });
    S.sfx('whoosh', tToHero, { dur: 0.5, pitch: 0, gain: 0.7 });
    S.sfx('question_ping', tQ, { gain: 0.8, pan: -0.1 });
    S.sfx('whoosh', tMkt, { dur: 0.5, pitch: 1, sub: true, gain: 1 });
    const POP = ['E5', 'G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'A6', 'B6', 'D7'];
    trios.forEach((tr, gi) => S.sfx('bub', tr.tPop, { note: POP[gi], gain: 0.5, pan: tr.u / 8 }));
    S.sfx('block', tTxt3, { pitch: 0, gain: 1 }); S.sfx('confetti_pop', tTxt3 + 0.02, { gain: 0.7 });
    S.sfx('glow', tTwo, { gain: 0.8 });
    S.sfx('lamp_run', tRun0, { dur: tRun1 - tRun0 + 0.25, gain: 0.8 });
    S.sfx('deny', tRun0 + 0.55, { gain: 0.8, pan: -0.2 });
    for (let k = 0; k < 5; k++) S.sfx('button_press', tRip + k * B / 8, { k: 0.85 + 0.03 * k, gain: 0.9, pan: -0.4 + k * 0.2 });
    S.sfx('zap_big', tRip, { k: 1, gain: 0.7 });
    S.sfx('impact_small', tRip, { gain: 0.6 });
    // L4
    S.sfx('whoosh', END3, { dur: 0.5, pitch: -1, sub: true, gain: 0.9 });
    ten.forEach(m => S.sfx('bub', m.tPop, { note: POP[m.i], gain: 0.3, pan: m.u / 6 }));
    S.sfx('timelapse', tTL0, { dur: tTL1 - tTL0, gain: 0.9 });
    S.sfx('calendar_flip', tTL0, { dur: tTL1 - tTL0, gain: 0.9, pan: -0.25 });
    S.sfx('block', tTL0, { pitch: -3, gain: 0.9 });
    { const inv = y => Math.acos(1 - 2 * y) / Math.PI;
      for (let k = 1; k <= 6; k++) S.sfx('daynight', tTL0 + (tTL1 - tTL0) * inv(k / 6), { night: k % 2, pitch: k, gain: 0.5, pan: Math.sin(k * 1.7) * 0.4 }); }
    S.sfx('restyle', tRe, { gain: 0.9 });
    S.sfx('scream_wave', tScream, { gain: 1 });
    S.sfx('glance', tScream + 0.06, { pitch: 5, gain: 0.5 });
    S.sfx('block', t7, { pitch: 4, gain: 1 }); S.sfx('impact_small', t7, { gain: 0.6 });
    for (const m of ten) if (m.goer) S.sfx('button_press', tGo + m.i * B / 32, { k: 0.2 + m.i * 0.02, gain: 0.55, pan: m.u / 6 });
    S.sfx('pull_back', tGo, { gain: 0.9, pan: 0.1 });
  },
});
