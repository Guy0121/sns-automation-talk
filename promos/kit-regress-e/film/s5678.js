// vox-obey s5678 — lines 5-8 and the loop (builder B). Every beat comes from S.L / S.kw and is snapped to the 120 BPM grid with S.q.
// L5 (scale island = the lab floor, 11 pegs at mini consoles): ところが — the experimenter (white coat) at the back swells into a giant
//    with a megaphone; 選ぶ権利はない — a speech balloon slams in (music hard stop); 続けなさい — row 2 slams (tense break), blast rings;
//    はっきり命令 — a second blast, the pegs freeze and tremble over the red lamp; 全員 — every peg pulls both hands back at once and
//    every lamp goes dark (stop: silence); やめました — 「全員ストップ」 cubes rise in front of them.
// L6 (same island, new angle): 命令ではなく — the balloon cracks and crumbles, the giant shrinks back (poof); 研究のため — a glowing
//    flag 「研究のため」 is hoisted next to him; 必要です — the pegs nod and press again; という言葉 — pastel gears pop up and turn while
//    a road of 30 button-stones rises behind the island (riser).
// L7 (the road): つまり答えは — low behind the road that runs from the lab island across the sky to the plaza (silence);
//    ずっと先まで — the drop: chunky extruded letters spring up one by one, the road lights stone by stone all the way to the plaza's
//    red stone, the camera cranes up; ただし命令ではなく — the experimenter raises the megaphone again and a red × slams over it;
//    良いことのため — halos pop over every peg and 「良いことのため」 rises in gold in front of them.
// L8 (plaza, loop): the camera flies down the road to the hero alone at his console (W.panel); みんなのため — のぼり banners pop up and
//    wave around him; 言われた時ほど — they lean in, his finger creeps to the red button; 一度止まって — a giant pause sign + 「一時停止」
//    stamp (music stop); 自分に聞いてみて — he looks at his own finger and takes it back (outro + tease), the lamps switch off in
//    reverse, the banners sink, and the camera settles on W.cam.CAM0 at D with the hero idle and the panel dark (= frame 0).
// Music: main.js defaults drive L5-L7 (stop 選ぶ, break 続けなさい, stop 全員, resume, riser, stop, drop ずっと); this file adds hits and,
//    for L8, outro (line start) -> stop (一度止まって) -> outro (自分に) -> tease (聞いて).
window.GLYPHS = (window.GLYPHS || []).concat(['停']);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's5678', lines: [5, 6, 7, 8],
  build(S, W) {
    const { E, clamp, lerp, seg, pulse, hop, P, TAU, PAL, hex: H, lerpC } = W;
    const I = W.ISO, D = S.D, B = S.B, L = S.L, q = S.q, kw = S.kw;
    const D2R = Math.PI / 180;
    const A5 = L[4].t0 - 0.25, A6 = L[5].t0 - 0.25, A7 = L[6].t0 - 0.25, A8 = L[7].t0 - 0.25;
    const SC = W.ISL.scale, YR = SC.yaw * D2R;
    const loc = (u, v, h = 0) => W.loc(SC, u, v, h);
    const kq = (i, w, fb, d = 4, n = 0) => { try { return q(kw(i, w, n), d); } catch (e) { return fb; } };
    const kqEnd = (i, w, fb, d = 4) => { try { return q(S.kwEnd(i, w), d); } catch (e) { return fb; } };
    const spring = (u, tau = 0.13, w = 21) => u <= 0 ? 0 : 1 - Math.exp(-u / tau) * Math.cos(w * u);
    const kick = (u, tau = 0.25, w = 15) => u <= 0 ? 0 : Math.exp(-u / tau) * Math.sin(w * u);
    const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
    const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    const norm = I.norm, UP = [0, 1, 0], R5 = SC.R, F5 = SC.F;
    const glow = (g, c, rad, col, a) => { const p = P(...c); if (p[2] < 0.6) return; W.glowAt(g, p, rad * p[3], col, a); };
    const rgbS = c => c.map(v => Math.round(v)).join(',');

    // =========================================================== beats
    // L5
    const t5 = q(L[4].t0, 4);                                            // ところが: the experimenter starts to swell
    const tSel = Math.max(t5 + B, kq(4, '選ぶ', t5 + 0.75));            // balloon row 1 (music hard stop)
    const tCmd = Math.max(tSel + B, kq(4, '続けなさい', tSel + 1.25));  // row 2 slams, blast
    const tOrd = Math.max(tCmd + B / 2, kq(4, '命令', tCmd + 1.4));     // second blast, the pegs flinch
    const tStop = Math.max(tOrd + B / 2, kq(4, '全員', tOrd + 1.1));    // everyone pulls back, lamps dark
    const tYame = Math.max(tStop + B / 4, kq(4, 'やめ', tStop + 0.25)); // 「全員ストップ」 cubes
    const tStopB = [0, 1, 2, 3, 4, 5].map(k => tYame + k * B / 8);
    // L6
    const t6 = q(L[5].t0, 4);
    const tCrack = Math.max(t6 + B / 2, kq(5, '命令', t6 + 0.85));
    const tCrumble = Math.max(tCrack + B / 4, kq(5, 'ではなく', tCrack + 0.25));
    const tFlag = Math.max(tCrumble + B, kq(5, '研究', tCrumble + 0.9));
    const tNod = Math.max(tFlag + B, kq(5, '必要', tFlag + 0.75));
    const tGear = Math.max(tNod + B / 2, q(kw(5, 'という') - 0.15, 2));
    // L7
    const tGap = kqEnd(6, '答えは', L[6].t0 + 0.8);
    const tDrop = Math.max(tGap + B / 4, kq(6, 'ずっと', L[6].t0 + 1.1));
    const tDropB = [0, 1, 2, 3, 4, 5].map(k => tDrop + k * B / 4);
    const tTada = Math.max(tDrop + 2 * B, kq(6, 'ただし', tDrop + 1.4));
    const tMei = Math.max(tTada + B / 2, kq(6, '命令', tTada + 0.375));
    const tNai = Math.max(tMei + B / 4, kq(6, 'ではなく', tMei + 0.25));
    const tGood = Math.max(tNai + B / 2, kq(6, '良い', tNai + 0.5));
    const tBel = Math.max(tGood + B, kq(6, '信じた', tGood + 1.6));
    // L8
    const t8 = q(L[7].t0, 4);
    const tMin = Math.max(t8 + B / 2, kq(7, 'みんな', t8 + 0.75));
    const tIw = Math.max(tMin + B, kq(7, '言われた', tMin + 1));
    const tPause = Math.max(tIw + B, kq(7, '一度', tIw + 1.1));
    const tSelf = Math.max(tPause + B, kq(7, '自分', tPause + 1));
    const tKii = Math.max(tSelf + B / 2, kq(7, '聞いて', tSelf + 0.375));
    const tBack = Math.max(tKii + B / 2, q(L[7].t1, 4));
    const tIdle = tBack + 1.0;                                            // hero fully back in idle
    const tCam = D - 1.25;                                                // final camera move to CAM0 (ends at D)

    // =========================================================== the crowd (L5-L7): 11 pegs behind mini consoles, facing the front camera
    const CON = { n: 6, w: 1.0, d: 0.42, h: 0.6 };
    const CROWD = [];
    [{ v: 0.55, us: [-5.5, -3.3, -1.1, 1.1, 3.3, 5.5] }, { v: 3.05, us: [-4.4, -2.2, 0, 2.2, 4.4] }].forEach((row, ri) => row.us.forEach(u => {
      const k = CROWD.length, p = loc(u, row.v, 0), con = loc(u, row.v + 0.74, 0), fr = W.frameOf(con, SC.yaw);
      const off = [0, 3, 1, 4, 2, 5, 2, 0, 4, 1, 3][k] * B / 8;
      const lamp = i => { const sp = (CON.w - 0.16) / CON.n; return fr.at(-CON.w / 2 + 0.08 + sp * (i + 0.5), 0, CON.h + 0.07); };
      CROWD.push({ k, ri, u, v: row.v, p, con, fr, off, lamp, peg: W.peg({ s: 1 }) });
    }));
    // press schedule per peg: L5 starts with 3 lit and presses (every half beat) until 選ぶ; L6 presses again from 0 after 必要
    const LIT5 = 3;
    CROWD.forEach(c => {
      c.p5 = []; for (let tt = q(A5 + 0.3, 8) + c.off / 2; tt < tSel - 0.06 && c.p5.length < 2; tt += B / 2) c.p5.push(tt);
      c.p6 = []; for (let j = 0; j < CON.n; j++) c.p6.push(tNod + B / 2 + j * B / 2 + c.off / 2);
    });
    const n5 = c => LIT5 + c.p5.length;   // lamps lit when the command comes (the next one is what they hover over)
    // lit lamps (fractional = the newest one fading in) and the hand target index for peg c at t
    function crowdLit(c, t) {
      if (t < tStop) { let n = LIT5; for (const tp of c.p5) n += clamp((t - tp) / 0.06); return n; }
      if (t < c.p6[0]) return 0;
      let n = 0; for (const tp of c.p6) n += clamp((t - tp) / 0.06); return n;
    }
    // a press sequence: the finger waits over lamp i0, presses it at list[0], moves to the next lamp, ... -> {i (continuous), dip}
    function pressPath(list, i0, t, iMax) {
      if (!list.length) return { i: i0, dip: 0 };
      for (let j = 0; j < list.length; j++) {
        const tp = list[j], prev = j ? i0 + j - 1 : i0;
        if (t < tp + 0.1) return { i: lerp(prev, i0 + j, E.inOutQuad(seg(t, tp - 0.2, tp - 0.04))), dip: Math.max(0, 1 - Math.abs(t - tp) / 0.08) };
      }
      const last = list[list.length - 1], n = i0 + list.length;
      return { i: Math.min(iMax, lerp(n - 1, n, E.inOutQuad(seg(t, last + 0.12, last + 0.32)))), dip: 0 };
    }
    const crowdHand = (c, t) => t < tStop ? pressPath(c.p5, LIT5, t, CON.n - 1) : pressPath(c.p6, 0, t, CON.n - 1);
    const handsUp = c => [W.local(c.st0, -0.42, 1.42, 0.16), W.local(c.st0, 0.42, 1.42, 0.16)];
    CROWD.forEach(c => {
      c.st0 = { x: c.p[0], y: c.p[1], z: c.p[2], yaw: YR, s: 1 };
      W.person(c.peg, t => {
        const st = { x: c.p[0], y: c.p[1], z: c.p[2], yaw: YR, s: 1, eyes: 'dot', mouth: 'flat' };
        const armsAt = c.fr.at(0, CON.d / 2 + 0.12, CON.h + 0.12);
        const pressing = (t < tStop) || (t >= c.p6[0] - 0.3);
        // tremble from the command to the stop
        const tr = t > tCmd && t < tStop ? 0.035 * Math.sin(t * 47 + c.k * 1.7) * (0.6 + 0.4 * pulse(t, tOrd, 0.5)) : 0;
        const flinch = 0.12 * (kick(t - tSel, 0.18, 20) + kick(t - tCmd, 0.18, 20) + kick(t - tOrd, 0.2, 20));
        st.lean = [R5[0] * tr - F5[0] * flinch * 0.5, R5[2] * tr - F5[2] * flinch * 0.5];
        if (t > tSel) { st.eyes = 'wide'; st.mouth = 'wavy'; }
        if (pressing) {
          const hp = crowdHand(c, t), a = c.lamp(Math.floor(hp.i)), b = c.lamp(Math.min(CON.n - 1, Math.floor(hp.i) + 1)), fp = mix3(a, b, hp.i - Math.floor(hp.i));
          const hover = t > tSel && t < tStop ? 0.16 + 0.05 * Math.sin(t * 31 + c.k) : 0.1;
          const hand = add3(fp, UP, hover - 0.1 * hp.dip);
          st.hands = [null, hand]; st.armsAt = armsAt; st.finger = [1, add3(fp, UP, -0.2)];
          if (t >= tStop) { st.eyes = 'dot'; st.mouth = t > tGood ? 'grin' : 'smile'; }
        }
        // 全員: both hands snap back up, a firm head shake
        if (t >= tStop && t < c.p6[0] - 0.3) {
          const up = E.outBack(seg(t, tStop, tStop + 0.14), 2.2), down = E.inOutCubic(seg(t, tCrumble, tCrumble + 0.35));
          const hu = handsUp(c), rest = [W.restHand(st, c.peg, -1), W.restHand(st, c.peg, 1)];
          const from = [c.lamp(1), add3(c.lamp(clamp(n5(c), 0, CON.n - 1)), UP, 0.18)];
          st.hands = [mix3(mix3(rest[0], hu[0], up), rest[0], down), mix3(mix3(from[1], hu[1], up), rest[1], down)];
          if (up < 0.5) st.armsAt = armsAt;
          st.eyes = t < tCrumble ? 'closed' : 'dot'; st.mouth = t < tCrumble ? 'frown' : 'flat';
          const sh = Math.sin((t - tStop) * 26) * Math.exp(-Math.max(0, t - tStop - 0.1) / 0.35) * (t > tStop + 0.08 ? 1 : 0) * 0.07;
          st.lean = [R5[0] * sh, R5[2] * sh];
          st.q = 1 + 0.08 * kick(t - tStop, 0.12, 30);
        }
        // 必要です: two nods before they press again
        if (t >= tNod - 0.05 && t < tNod + B * 1.2) { const nd = 0.09 * Math.max(0, Math.sin((t - tNod) / (B * 0.6) * Math.PI)); st.lean = [F5[0] * nd, F5[2] * nd]; st.eyes = 'happy'; st.mouth = 'smile'; }
        if (t >= tDrop) { st.eyes = 'happy'; st.glow = 0.5 * E.outCubic(seg(t, tGood, tGood + 0.3)) + 0.25 * pulse(t, tDrop, 0.3); }
        const hs = t >= tGood ? E.outBack(seg(t, tGood + c.hOrd * B / 16, tGood + c.hOrd * B / 16 + 0.25), 2.4) : 0;
        if (hs > 0.01) st.over = g => halo(g, st, c.peg, hs, t);
        return st;
      }, { a: A5 - 0.1, b: A8 + 0.6, isl: 'scale' });
      W.add({ a: A5 - 0.1, b: A8 + 0.6, isl: 'scale', at: [c.con[0], c.con[1] + CON.h * 0.5, c.con[2]],
        ground: g => W.shadow(g, c.con[0], c.con[1], c.con[2], 0.55, 0.16),
        draw: (g, t) => {
          const lit = crowdLit(c, t), dark = t >= tStop && t < c.p6[0] ? 1 : 0;
          const red = t >= tSel && t < tStop ? 0.35 + 0.35 * Math.sin(t * 12 + c.k) : (t >= tDrop ? 0.6 + 0.4 * pulse(t, tBel, 0.3) : 0);
          W.draw.miniConsole(g, c.con, { yaw: SC.yaw, n: CON.n, lit, red, w: CON.w, d: CON.d, h: CON.h, sat: dark ? 0.55 : 1 });
          if (t >= tStop && t < tStop + 0.3) { const p = P(...c.lamp(2)); W.glowAt(g, p, 0.9 * p[3], '255,255,255', 0.8 * (1 - seg(t, tStop, tStop + 0.3))); }
        } });
    });
    // halo order: left to right on screen
    CROWD.slice().sort((a, b) => a.u - b.u || a.v - b.v).forEach((c, i) => { c.hOrd = i; });
    function halo(g, st, peg, s, t) {
      const d = W.pegDims(st, peg), c = [st.x + (st.lean ? st.lean[0] : 0), d.head + d.rh * 1.05 + 0.22 + 0.03 * Math.sin(t * 4 + st.x), st.z + (st.lean ? st.lean[1] : 0)], r = 0.33 * s;
      const pts = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; pts.push(P(c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r)); }
      const pc = P(...c); if (pc[2] < 0.6) return;
      W.glowAt(g, pc, 0.75 * s * pc[3], '255,226,110', 0.55);
      g.lineJoin = 'round';
      for (const [lw, col] of [[0.13, 'rgba(232,152,30,1)'], [0.08, 'rgba(255,214,90,1)'], [0.03, 'rgba(255,250,215,1)']]) {
        g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.lineWidth = Math.max(1.5, lw * pc[3] * s); g.strokeStyle = col; g.stroke(); }
    }

    // =========================================================== the experimenter (white coat): giant in L5, back to normal in L6/L7
    const COAT = W.peg({ coat: true, glasses: true, body: H('#F7F8FF'), skin: H('#F7C9A3'), hair: H('#8C86A8'), style: 1, s: 1.3, tie: H('#5B78FF'), ph: 0.2 });
    const coatP = loc(-1.0, -3.7, 0), S0 = 1.3, SG = 3.9;
    const coatS = t => {
      if (t < tCrumble) return S0 * lerp(1, SG / S0, E.outBack(seg(t, t5, t5 + 0.62), 1.5)) * (1 + 0.05 * kick(t - tCmd, 0.2, 18) + 0.03 * kick(t - tOrd, 0.2, 18));
      return S0 * lerp(SG / S0, 1, E.inBack(seg(t, tCrumble, tCrumble + 0.3), 1.4));
    };
    const MEGA_DIR = norm(add3(add3(F5, UP, -0.42), R5, 0.28));
    // megaphone: held at the mouth (giant), or raised again at 命令 in L7. -> {mouth, dir, s, bell, on}
    function mega(t, st) {
      const s = st.s, d = W.pegDims(st, COAT);
      let on = 0;
      if (t < tCrumble) on = E.outBack(seg(t, t5 + 0.25, t5 + 0.55), 2);
      else if (t < tCrumble + 0.2) on = 1 - seg(t, tCrumble, tCrumble + 0.12);
      else if (t >= tMei && t < tNai + B / 2) on = E.outBack(seg(t, tMei, tMei + 0.18), 2) * (1 - seg(t, tNai + B / 4, tNai + B / 2));
      if (on <= 0.01) return null;
      const big = t < tCrumble + 0.2;
      const head = [st.x, d.head, st.z];
      const dir = big ? MEGA_DIR : norm(add3(add3(F5, UP, 0.25), R5, 0.6));
      const mouth = big ? add3(add3(head, F5, d.rh * 0.98), UP, -d.rh * 0.28) : add3(add3(add3(head, F5, d.rh * 1.2), R5, d.rh * 1.3), UP, -d.rh * 0.1);
      const ms = (big ? s * 0.62 : 1.25) * on;
      return { mouth, dir, s: ms, bell: add3(mouth, dir, 0.75 * ms), on };
    }
    function blastRings(g, m, t) {
      for (const tb of [tSel, tCmd, tOrd]) {
        const u = t - tb; if (u < 0 || u > 0.6) continue;
        for (let k = 0; k < 3; k++) {
          const uu = u - k * 0.07; if (uu <= 0) continue;
          const dist = m.s * (0.1 + 0.9 * E.outCubic(uu / 0.5)), rr = m.s * (0.42 + 1.5 * E.outCubic(uu / 0.5)), c = add3(m.bell, m.dir, dist);
          const [e1, e2] = (() => { const up = [0, 1, 0], a = norm(I.cross(up, m.dir)); return [a, I.cross(m.dir, a)]; })();
          const pts = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; pts.push(P(c[0] + (e1[0] * Math.cos(a) + e2[0] * Math.sin(a)) * rr, c[1] + (e1[1] * Math.cos(a) + e2[1] * Math.sin(a)) * rr, c[2] + (e1[2] * Math.cos(a) + e2[2] * Math.sin(a)) * rr)); }
          const al = (1 - uu / 0.6) * (tb === tCmd ? 1 : 0.75);
          g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
          g.lineWidth = Math.max(3, 0.16 * m.s * pts[0][3] * (1 - 0.5 * uu / 0.6)); g.strokeStyle = `rgba(255,255,255,${(0.95 * al).toFixed(3)})`; g.stroke();
          g.lineWidth = Math.max(1.5, 0.05 * m.s * pts[0][3]); g.strokeStyle = `rgba(255,90,95,${(0.8 * al).toFixed(3)})`; g.stroke();
        }
      }
    }
    // flag 「研究のため」 hoisted next to him (L6, L7)
    const FLAG = { foot: loc(-1.75, -3.45, 0), h: 4.6, w: 3.9, ch: 1.6 };
    const flagRise = t => E.outCubic(seg(t, tFlag + 0.12, tFlag + 0.7));
    const flagPole = t => E.outBack(seg(t, tFlag - 0.05, tFlag + 0.2), 1.8);
    W.person(COAT, t => {
      const s = coatS(t), st = { x: coatP[0], y: coatP[1], z: coatP[2], yaw: YR, s, eyes: 'dot', mouth: 'flat', eyeDrop: 0.05 };
      st.q = 1 + 0.06 * kick(t - tCmd, 0.16, 26) - 0.05 * kick(t - tStop, 0.2, 20);
      if (t >= t5 && t < tCrumble) { st.eyes = 'dot'; st.mouth = t < tSel ? 'flat' : 'o'; st.lean = [F5[0] * 0.25 * s * (0.4 + 0.6 * pulse(t, tCmd, 0.5)) * seg(t, tSel - 0.1, tSel), F5[2] * 0.25 * s * (0.4 + 0.6 * pulse(t, tCmd, 0.5)) * seg(t, tSel - 0.1, tSel)]; }
      if (t >= tStop && t < tCrumble) { st.eyes = 'wide'; st.mouth = 'o'; st.lean = [-F5[0] * 0.15 * s, -F5[2] * 0.15 * s]; }
      if (t >= tCrumble) { st.eyes = t < tFlag ? 'dizzy' : 'happy'; st.spinT = t; st.mouth = 'smile'; }
      const m = mega(t, st);
      if (m) { const L0 = 0.75 * m.s; st.hands = [null, [m.mouth[0] + m.dir[0] * L0 * 0.3, m.mouth[1] - 0.22 * m.s, m.mouth[2] + m.dir[2] * L0 * 0.3]]; }
      if (t >= tFlag) {   // left hand holds the pole
        const ph = Math.min(1.25, FLAG.h * flagPole(t) * 0.35);
        st.hands = [add3(FLAG.foot, UP, ph), st.hands ? st.hands[1] : null];
      }
      st.over = g => { if (m) { W.draw.megaphone(g, m.mouth, m.dir, { s: m.s, col: H('#FFFFFF'), band: H('#FF5A5F') }); blastRings(g, m, t); } };
      return st;
    }, { a: A5 - 0.1, b: A8 + 0.6, isl: 'scale' });
    W.burst({ t: tCrumble + 0.05, at: add3(coatP, UP, 3.0), kind: 'poof', n: 16, r: 2.6, s: 2.2, isl: 'scale' });
    W.burst({ t: t5 + 0.5, at: add3(coatP, UP, 0.05), kind: 'dust', n: 1, r: 3.2, isl: 'scale' });
    W.flash(tStop, 0.25, 0.08); W.flash(tPause, 0.3, 0.08);
    W.burst({ t: tFlag + 0.55, at: add3(add3(FLAG.foot, R5, FLAG.w * 0.5), UP, FLAG.h - 0.6), kind: 'sparkle', n: 18, r: 2.4, s: 1.6, isl: 'scale' });
    W.add({ a: tFlag - 0.1, b: A8 + 0.6, isl: 'scale', at: add3(FLAG.foot, UP, 1.2),
      draw: (g, t) => {
        const pole = flagPole(t); if (pole < 0.01) return;
        const rise = flagRise(t), gl = 0.35 + 0.15 * Math.sin(t * 3) + 0.35 * pulse(t, tFlag + 0.6, 0.4) + 0.3 * E.outCubic(seg(t, tGood, tGood + 0.4));
        const cc = add3(add3(FLAG.foot, R5, FLAG.w * 0.5), UP, lerp(FLAG.ch * 0.6, FLAG.h - FLAG.ch * 0.5, rise));
        if (rise > 0.05) glow(g, cc, 2.6, '255,236,150', gl * rise);
        W.draw.flag(g, FLAG.foot, { h: FLAG.h * pole, w: FLAG.w, ch: FLAG.ch, col: H('#FFF4C2'), text: '研究のため', t, yaw: SC.yaw, wave: 1, rise });
      } });

    // =========================================================== the command balloon (hud): pops on 選ぶ, row 2 slams on 続けなさい, cracks and crumbles in L6
    const BW = 600, BH = 250, bal = document.createElement('canvas'); bal.width = BW + 40; bal.height = BH + 40;
    const bg = bal.getContext('2d');
    const bRng = S.rng(5151);
    const GX = 5, GY = 2, jit = [];
    for (let j = 0; j <= GY; j++) { jit.push([]); for (let i = 0; i <= GX; i++) { const edge = i === 0 || i === GX || j === 0 || j === GY;
      jit[j].push([20 + i * BW / GX + (edge && (i === 0 || i === GX) ? 0 : (bRng() - 0.5) * 50), 20 + j * BH / GY + (edge && (j === 0 || j === GY) ? 0 : (bRng() - 0.5) * 40)]); } }
    const pieces = [];
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
      const poly = [jit[j][i], jit[j][i + 1], jit[j + 1][i + 1], jit[j + 1][i]], cx = poly.reduce((s, p) => s + p[0], 0) / 4, cy = poly.reduce((s, p) => s + p[1], 0) / 4;
      pieces.push({ poly, cx, cy, vx: (cx - (20 + BW / 2)) * 1.4 + (bRng() - 0.5) * 160, vy: -260 - bRng() * 260, w: (bRng() - 0.5) * 9, d: bRng() * 0.06 });
    }
    const CRACK = [[0.62, 0], [0.55, 0.22], [0.66, 0.38], [0.48, 0.55], [0.56, 0.72], [0.44, 1]];
    const CRACK2 = [[0, 0.46], [0.18, 0.52], [0.3, 0.42], [0.48, 0.55]];
    function paintBalloon(t) {
      bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, bal.width, bal.height);
      bg.fillStyle = 'rgba(35,35,74,0.25)'; bg.beginPath(); bg.roundRect(20, 32, BW, BH, 56); bg.fill();
      bg.fillStyle = '#FFFFFF'; bg.strokeStyle = '#23234A'; bg.lineWidth = 8; bg.beginPath(); bg.roundRect(20, 20, BW, BH, 56); bg.fill(); bg.stroke();
      bg.textAlign = 'center'; bg.textBaseline = 'middle';
      bg.fillStyle = '#23234A'; bg.font = '900 62px "Zen Maru Gothic"'; bg.fillText('選ぶ権利はない', 20 + BW / 2, 20 + 74);
      if (t >= tCmd) { const u = t - tCmd, sc = lerp(1.9, 1, E.outBack(u / 0.16, 2.2));
        bg.save(); bg.translate(20 + BW / 2, 20 + 172); bg.scale(sc, sc); bg.rotate(-0.035 * Math.exp(-u / 0.2) * Math.sin(u * 40));
        bg.fillStyle = '#FF4F5E'; bg.font = '900 96px "Zen Maru Gothic"'; bg.lineWidth = 10; bg.strokeStyle = '#FFFFFF'; bg.strokeText('続けなさい', 0, 0); bg.fillText('続けなさい', 0, 0); bg.restore(); }
      if (t >= tCrack) {   // cracks race across
        const u = E.outCubic(seg(t, tCrack, tCrack + 0.12));
        bg.lineJoin = 'round'; bg.lineCap = 'round';
        for (const [cr, k] of [[CRACK, 1], [CRACK2, 0.8]]) {
          const n = Math.max(2, Math.round(cr.length * u * k + 0.5)), pts = cr.slice(0, Math.min(cr.length, n));
          for (const [lw, col] of [[11, '#FFFFFF'], [6, '#23234A']]) { bg.lineWidth = lw; bg.strokeStyle = col; bg.beginPath();
            pts.forEach(([x, y], i) => { const X = 20 + x * BW, Y = 20 + y * BH; i ? bg.lineTo(X, Y) : bg.moveTo(X, Y); }); bg.stroke(); }
        }
      }
    }
    function balloonAnchor(t) {   // screen position of the bell, from the experimenter's state
      const s = coatS(t), st = { x: coatP[0], y: coatP[1], z: coatP[2], yaw: YR, s };
      const m = mega(t, st) || mega(Math.min(t, tCrumble - 0.01), Object.assign({}, st, { s: coatS(Math.min(t, tCrumble - 0.01)) }));
      return m ? P(...m.bell) : null;
    }
    W.add({ layer: 'hud', a: tSel - 0.02, b: tCrumble + 0.9, draw: (g, t) => {
      const bp = balloonAnchor(Math.min(t, tCrumble)); if (!bp || bp[2] < 0.6) return;
      paintBalloon(t);
      const pop = E.outBack(seg(t, tSel, tSel + 0.2), 2.2), puls = 1 + 0.06 * kick(t - tCmd, 0.15, 24) + 0.04 * kick(t - tOrd, 0.15, 24) + 0.03 * kick(t - tStop, 0.12, 30);
      const sc = 0.8 * pop * puls;
      const cx = clamp(bp[0] + 300, 60 + BW * sc / 2, 1010 - BW * sc / 2), cy = clamp(bp[1] - 150, 560 + BH * sc / 2, 1400 - BH * sc / 2);
      const shake = t > tCrack && t < tCrumble ? 6 * Math.sin(t * 90) : 0;
      if (t < tCrumble) {
        // tail toward the bell
        const tx = cx - BW * sc * 0.22, ty = cy + BH * sc * 0.42;
        g.fillStyle = '#FFFFFF'; g.strokeStyle = '#23234A'; g.lineWidth = 7; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(tx - 34 * sc, ty); g.lineTo(lerp(tx, bp[0], 0.8), lerp(ty, bp[1], 0.8)); g.lineTo(tx + 40 * sc, ty - 6); g.closePath(); g.fill(); g.stroke();
        g.save(); g.translate(cx + shake, cy); g.scale(sc, sc); g.drawImage(bal, -BW / 2 - 20, -BH / 2 - 20); g.restore();
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(tx - 28 * sc, ty - 9); g.lineTo(tx + 34 * sc, ty - 13); g.lineTo(tx + 2, ty + 10); g.closePath(); g.fill();
      } else {
        const u0 = t - tCrumble;
        for (const pc of pieces) {
          const u = Math.max(0, u0 - pc.d), a = 1 - seg(u, 0.45, 0.8); if (a <= 0) continue;
          const dx = pc.vx * u * sc, dy = (pc.vy * u + 0.5 * 3200 * u * u) * sc;
          g.save(); g.globalAlpha = a; g.translate(cx + (pc.cx - 20 - BW / 2) * sc + dx, cy + (pc.cy - 20 - BH / 2) * sc + dy); g.rotate(pc.w * u); g.scale(sc, sc);
          g.translate(-pc.cx, -pc.cy); g.beginPath(); pc.poly.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip();
          g.drawImage(bal, 0, 0); g.lineWidth = 5; g.strokeStyle = '#23234A'; g.stroke(); g.restore();
        }
      }
    } });

    // 「全員ストップ」 cubes in front of the consoles
    W.blocks({ text: '全員ストップ', at: loc(0, 5.45, 0), yaw: SC.yaw, size: 0.92, gap: 0.08, times: tStopB, out: tCrumble + B / 2, isl: 'scale',
      cols: ['#FF4F5E', '#FF6B4A', '#FF8B3D', '#FF4F5E', '#FF6B4A', '#FF8B3D'] });

    // gears pop up behind the crowd and turn (L6 end -> L7)
    const GEARS = [{ c: loc(-5.0, -2.4, 1.5), r: 1.25, T: 12, col: PAL.sunny, dir: 1, dt: 0 }, { c: loc(-3.35, -3.0, 0.95), r: 0.82, T: 8, col: PAL.mint, dir: -1, dt: B / 4 },
      { c: loc(5.1, -2.1, 1.3), r: 1.05, T: 10, col: PAL.sky, dir: -1, dt: B / 8 }, { c: loc(6.3, -0.9, 0.75), r: 0.62, T: 7, col: PAL.pink, dir: 1, dt: 3 * B / 8 }];
    GEARS.forEach(gr => {
      const t0 = tGear + gr.dt;
      W.add({ a: t0 - 0.02, b: A8 + 0.6, isl: 'scale', at: gr.c, ground: (g, t) => W.shadow(g, gr.c[0], SC.y, gr.c[2], gr.r * 0.8 * E.outBack(seg(t, t0, t0 + 0.3)), 0.16),
        draw: (g, t) => { const sc = E.outBack(seg(t, t0, t0 + 0.3), 2.2); if (sc < 0.01) return;
          const sp = 1.6 + 2.4 * E.inQuad(seg(t, tDrop - 0.2, tDrop + 0.3)), ang = gr.dir * (sp * Math.max(0, t - t0) + 0.6 * E.outCubic(seg(t, t0, t0 + 0.4))) * (gr.r > 1 ? 1 : 1.25);
          const c = [gr.c[0], SC.y + (gr.c[1] - SC.y) * sc, gr.c[2]];
          W.draw.gear(g, c, { r: gr.r * sc, teeth: gr.T, th: 0.3 * gr.r, rot: ang, n: F5, col: gr.col }); } });
    });

    // =========================================================== the road of 30 button-stones: lab island -> plaza (L7, L8)
    const RN = 30, PZc = [0, 0, 0];
    const rdir = norm([PZc[0] - SC.x, 0, PZc[2] - SC.z]), rlen = Math.hypot(PZc[0] - SC.x, PZc[2] - SC.z);
    const RD0 = 10.3, RD1 = rlen - 10.2;
    const roadPos = k => { const u = k / (RN - 1), d = lerp(RD0, RD1, u); return [SC.x + rdir[0] * d, lerp(SC.y + 0.35, 0.6, u) + 2.8 * Math.sin(Math.PI * u), SC.z + rdir[2] * d]; };
    const tRoad = k => tDrop + k * B / 8;
    const roadA = tGear + 0.15, roadB = tMin + 1.0;
    const roadRise = (k, t) => E.outBack(seg(t, tGear + 0.2 + k * 0.02, tGear + 0.55 + k * 0.02), 1.6);   // the path assembles with the riser
    const roadSink = (k, t) => E.inCubic(seg(t, A8 + 0.75 + (RN - 1 - k) * 0.012, A8 + 1.25 + (RN - 1 - k) * 0.012));
    W.add({ a: roadA, b: roadB, emit: (t, put) => {
      for (let k = 0; k < RN; k++) {
        const p0 = roadPos(k), bob = 0.08 * Math.sin(t * 2.2 + k * 0.7), sk = roadSink(k, t), rs = roadRise(k, t); if (sk >= 0.999 || rs <= 0.01) continue;
        const p = [p0[0], p0[1] + bob - 4 * sk - 5 * (1 - rs), p0[2]], big = k === RN - 1, L0 = clamp((t - tRoad(k)) / 0.05), pop = 1 + 0.35 * kick(t - tRoad(k), 0.1, 26);
        const col = big ? lerpC(H('#B8323F'), H('#FF3348'), L0) : lerpC(H('#DCE0FF'), W.strengthCol(k / (RN - 1)), L0);
        put(p, g => {
          const sc = (1 - sk) * Math.min(1, rs * 1.4) * (big ? 1.5 : 1);
          W.draw.cyl(g, [p[0], p[1] - 0.34 * sc, p[2]], { r: 0.56 * sc, h: 0.3 * sc, n: 10, col: PAL.rock1, top: H('#D9CCFF'), rot: k });
          const tip = P(p[0], p[1] - 0.75 * sc, p[2]), b0 = P(p[0], p[1] - 0.34 * sc, p[2]); I.toonCapsule(g, b0, tip, 0.3 * sc * b0[3], PAL.rock2, 1);
          W.draw.cyl(g, [p[0], p[1] - 0.04, p[2]], { r: 0.4 * sc * pop, h: 0.16 * sc, n: 14, col, top: L0 > 0.5 ? lerpC(col, [255, 255, 255], 0.3) : col });
          if (L0 > 0.02) glow(g, [p[0], p[1] + 0.2, p[2]], (big ? 1.8 : 0.85) * sc, big ? '255,70,80' : rgbS(W.strengthCol(k / (RN - 1))), (0.45 + 0.4 * pulse(t, tRoad(k), 0.25)) * L0 * (1 - sk));
        }, null);
      }
    } });
    for (let k = 0; k < RN; k += 3) W.burst({ t: tRoad(k), at: add3(roadPos(k), UP, 0.3), kind: 'sparkle', n: 6, r: 0.9, s: 1.2 });
    W.burst({ t: tRoad(RN - 1), at: add3(roadPos(RN - 1), UP, 0.4), kind: 'stars', n: 10, r: 1.4, s: 1.3 });
    // 「ずっと先まで」: chunky extruded letters spring up one by one over the first stones (they face the road camera)
    const ROADYAW = Math.atan2(-rdir[0], -rdir[2]) / D2R;   // camera yaw that looks down the road toward the plaza
    const TXTYAW = ROADYAW + 12, TXTH = 0.86, txtR = [Math.cos(TXTYAW * D2R), 0, -Math.sin(TXTYAW * D2R)];
    const txtC = add3(roadPos(9), UP, 1.75);
    [...'ずっと先まで'].forEach((ch, i) => {
      const off = (i - 2.5) * TXTH * 1.04, c = add3(add3(txtC, txtR, off), UP, 0.12 * Math.sin(i * 1.3));
      W.text3d({ text: ch, at: c, h: TXTH * (ch === 'っ' ? 0.8 : 1), yaw: TXTYAW, roll: (i % 2 ? 4 : -4), a: tDropB[i], b: tTada + 0.25, rise: 'up',
        face: H('#FFFFFF'), side: [H('#FF5A5F'), H('#FF8B3D'), H('#FFC23D'), H('#2FC79B'), H('#5CC8FF'), H('#A68BFF')][i] });
    });
    W.burst({ t: tDrop, at: txtC, kind: 'confetti', n: 40, r: 3.6 });
    W.flash(tDrop, 0.45, 0.1);
    // ただし命令ではなく: a red × over the raised megaphone (front layer, screen)
    W.add({ layer: 'front', a: tNai - 0.02, b: tGood + 0.35, draw: (g, t) => {
      const st = { x: coatP[0], y: coatP[1], z: coatP[2], yaw: YR, s: S0 };
      const m = mega(Math.min(t, tNai + 0.05), st); if (!m) return; const p = P(...m.bell); if (p[2] < 0.6) return;
      const sc = lerp(2.0, 1, E.outBack(seg(t, tNai, tNai + 0.14), 2)) * (1 - E.inBack(seg(t, tGood + 0.05, tGood + 0.3)));
      if (sc <= 0.01) return;
      W.draw.bubble(g, p[0], p[1] - 10, 0.95 * p[3] * sc, { kind: 'x', rot: -0.12 * Math.exp(-(t - tNai) / 0.15) });
    } });
    W.burst({ t: tNai + B / 4, at: add3(coatP, UP, 2.2), kind: 'poof', n: 10, r: 1.2, isl: 'scale' });
    // 良いことのため in gold above the crowd
    const GOODYAW = 246;
    W.text3d({ text: '良いことのため', at: loc(0, 5.55, 1.0), h: 1.05, yaw: GOODYAW, a: tGood, b: A8 + 0.5, rise: 'up', face: H('#FFF4B8'), side: H('#E8981E'), outline: PAL.navy, lw: 7, depth: 0.14, layers: 8, isl: 'scale' });
    W.burst({ t: tGood + 0.1, at: loc(0, 5.55, 1.2), kind: 'sparkle', n: 22, r: 3.4, s: 1.6, isl: 'scale' });

    // =========================================================== L8: the hero alone at his console (W.panel), のぼり banners, the pause sign
    const PG = W.panel.geom;
    // presses 20..28 (index), then hover over the red one (29)
    // three quick presses on だから, then slower, hesitating ones under the banners; buttons 20..28, then he hovers over red (29)
    const P8 = [t8, t8 + B / 2, t8 + B, tMin + 3 * B / 4, tMin + 1.5 * B, tIw, tIw + B / 2, tIw + B, tIw + 1.5 * B].filter(x => x < tPause - 0.3);
    const LIT0 = 29 - P8.length;
    const heroLit = t => { let n = LIT0; for (const tp of P8) n += clamp((t - tp) / 0.05); return n; };
    const heroHandIdx = t => pressPath(P8, LIT0, t, RN - 1);
    const btnAt = i => { const a = PG.btn(Math.floor(i)), b = PG.btn(Math.min(PG.n - 1, Math.floor(i) + 1)); return mix3(a, b, i - Math.floor(i)); };
    W.panel.override(A8 - 0.1, tBack + 1.0, (t, st) => {
      const o = Object.assign({}, st);
      const off = E.inCubic(seg(t, tBack + 0.12, tBack + 0.72));
      o.lit = heroLit(t) * (1 - off);
      const hh = heroHandIdx(t);
      if (t < tSelf) { o.press = Math.round(hh.i); o.pressAmt = hh.dip; }
      const hv = seg(t, P8[P8.length - 1] + 0.3, P8[P8.length - 1] + 0.45) * (1 - seg(t, tSelf, tSelf + 0.2));
      if (hv > 0.01) { o.hover = RN - 1; o.hoverAmt = hv; }
      o.red = t > P8[P8.length - 1] + 0.3 && t < tBack + 0.3 ? (0.35 + 0.25 * Math.sin(t * 14)) * (t > tPause ? 0.6 : 1) * (1 - seg(t, tBack, tBack + 0.3)) : 0;
      o.zap = 0;
      return o;
    });
    W.hero.override(A8 - 0.1, tIdle, (t, base) => {
      const st = Object.assign({}, base);
      const back = E.inOutSine(seg(t, tBack + 0.05, tIdle));           // 0 -> 1: blend into idle
      const hh = heroHandIdx(t), bp = btnAt(hh.i);
      const bodyX = clamp(bp[0] - 0.55, -1.6, 0);
      st.x = lerp(bodyX, base.x, back);
      st.yaw = lerp(-0.05, base.yaw, back);
      st.eyes = 'dot'; st.mouth = 'flat'; st.look = -0.1 * (1 - back);
      // nervous glances when the banners pop up
      if (t > tMin && t < tPause) { const gl = Math.sin((t - tMin) * 7) * 0.35 * seg(t, tMin, tMin + 0.2) * (1 - seg(t, tIw + 0.6, tPause)); st.yaw += gl; st.eyes = 'wide'; st.mouth = 'wavy'; st.look = 0; }
      if (t >= tIw) st.q = 1 - 0.04 * seg(t, tIw, tPause);   // shrinking under the pressure
      let hand = add3(bp, UP, 0.1 - 0.09 * hh.dip);
      if (t > P8[P8.length - 1] + 0.3) hand = add3(hand, [Math.sin(t * 37) * 0.012, 0.08 + Math.sin(t * 29) * 0.012, 0], 1);   // the trembling finger over red
      const self = E.inOutCubic(seg(t, tSelf, tSelf + 0.32));
      const face = W.local(st, 0.2, 1.72, 0.78);
      if (self > 0) hand = mix3(hand, face, self);
      const rest = W.restHand(st, W.hero.peg, 1);
      const down = E.inOutCubic(seg(t, tBack, tBack + 0.4));
      hand = mix3(hand, rest, down);
      if (t >= tPause && t < tSelf) { st.eyes = 'wide'; st.mouth = 'o'; st.q = 0.96; st.look = -0.12; }
      if (t >= tSelf) { st.eyes = 'dot'; st.mouth = 'flat'; st.look = -0.14 * self * (1 - down); st.lean = [0.06 * self * (1 - down), 0.04 * self * (1 - down)];
        st.yaw = lerp(st.yaw, 0.2, self * (1 - back)); }
      if (t >= tKii && t < tBack) { const th = E.inOutSine(seg(t, tKii, tKii + 0.25)); st.lean = [0.06 + 0.1 * th, 0.04]; st.mouth = 'o'; }
      if (t >= tBack) { st.eyes = t < tBack + 0.5 ? 'happy' : st.eyes; st.mouth = 'smile'; }
      if (back < 0.999) {
        st.hands = [null, down >= 0.999 ? null : hand];
        if (self < 0.5 && down < 0.5) st.armsAt = PG.at(clamp(bp[0] - PG.base[0], -PG.w / 2, PG.w / 2), PG.d / 2 + 0.1, PG.h + 0.1);
        if (down < 0.6) st.finger = [1, self > 0.5 ? add3(hand, [0.05, 1, 0.3]) : add3(hand, UP, -1)];
      }
      if (back >= 0.999) return base;
      return st;
    });
    // のぼり banners 「みんなのため」 around him
    const NOB = [{ u: -2.75, v: -1.25, col: H('#FF8CC6'), lean: 1 }, { u: 2.35, v: -1.35, col: H('#FFD23F'), lean: -1 }, { u: -1.35, v: -2.85, col: H('#8FD8FF'), lean: 1 },
      { u: 1.05, v: -3.0, col: H('#7EE0B5'), lean: -1 }, { u: -4.0, v: 0.45, col: H('#FFB866'), lean: 1 }];
    const NOBH = 3.1, NW = 0.78, NCH = 2.35, TW = 150, TH = 520;
    NOB.forEach((nb, j) => {
      nb.foot = [nb.u, 0, nb.v]; nb.t0 = tMin + j * B / 8; nb.t1 = tSelf + B / 2 + j * B / 16;
      const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH; nb.tex = cv; nb.painted = false;
    });
    function paintNob(nb) {
      const g = nb.tex.getContext('2d'); g.clearRect(0, 0, TW, TH);
      g.fillStyle = I.rgb(nb.col, 1, 1); g.fillRect(0, 0, TW, TH);
      g.strokeStyle = '#FFFFFF'; g.lineWidth = 8; g.strokeRect(12, 12, TW - 24, TH - 24);
      g.fillStyle = '#23234A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 70px "Zen Maru Gothic"';
      [...'みんなのため'].forEach((ch, i) => g.fillText(ch, TW / 2, 62 + i * 79));
      nb.painted = true;
    }
    NOB.forEach((nb, j) => {
      W.add({ a: nb.t0 - 0.02, b: nb.t1 + 0.4, isl: 'plaza', at: [nb.u, 1.6, nb.v], ground: (g, t) => W.shadow(g, nb.u, 0, nb.v, 0.4 * nbScale(nb, t), 0.18),
        draw: (g, t) => drawNob(g, nb, t) });
      W.burst({ t: nb.t1 + 0.25, at: [nb.u, 1.2, nb.v], kind: 'poof', n: 8, r: 1.0, isl: 'plaza' });
    });
    const nbScale = (nb, t) => E.outBack(seg(t, nb.t0, nb.t0 + 0.32), 2.2) * (1 - E.inBack(seg(t, nb.t1, nb.t1 + 0.28), 1.8));
    function drawNob(g, nb, t) {
      const sc = nbScale(nb, t); if (sc < 0.01) return;
      if (!nb.painted) paintNob(nb);
      const tw = t < tPause ? t : tPause + 0.004 * Math.sin(t * 60) * (1 - seg(t, tPause, tPause + 0.3));
      const hard = 1 + 1.2 * seg(tw, tIw - 0.1, tIw + 0.3);
      const leanA = (0.05 + 0.13 * E.inOutSine(seg(tw, tIw - 0.1, tIw + 0.5))) * nb.lean;   // toward the hero (x)
      const sat = 1 - 0.45 * seg(t, tPause, tPause + 0.15);
      const tf = (u, hh, wv) => [nb.foot[0] + (u * NW) * sc + leanA * hh * sc, nb.foot[1] + hh * sc, nb.foot[2] + wv * sc];   // u along +x, wave along z
      const wave = (u, hh) => hard * 0.16 * Math.sin(u * 3.2 - tw * 6.5 * hard + hh * 0.9 + nb.u) * u;
      const a = P(...tf(0, 0, 0)), b = P(...tf(0, NOBH, 0)); I.toonCapsule(g, a, b, 0.045 * sc * a[3], PAL.navy, 1);
      I.toonSphere(g, P(...tf(0, NOBH + 0.06, 0)), 0.09 * sc * b[3], PAL.gold, 1);
      const top = NOBH - 0.12, bot = top - NCH, NS = 6;
      const cb0 = P(...tf(0, top + 0.04, 0)), cb1 = P(...tf(1.08, top + 0.04, 0)); I.toonCapsule(g, cb0, cb1, 0.03 * sc * cb0[3], PAL.navy, 1);
      for (let i = 0; i < NS; i++) {
        const u0 = i / NS, u1 = (i + 1) / NS;
        const tl = tf(u0, top, wave(u0, top)), tr = tf(u1, top, wave(u1, top)), bl = tf(u0, bot, wave(u0, bot)), br = tf(u1, bot, wave(u1, bot));
        const sp = I.projPoly([tl, tr, br, bl]); if (sp.length < 3) continue;
        const ptl = P(...tl), ptr = P(...tr), pbl = P(...bl);
        g.save(); I.pathPts(g, sp); g.clip();
        W.faceT(g, ptl, ptr, pbl, TW / NS, TH); g.drawImage(nb.tex, i * TW / NS, 0, TW / NS + 1, TH, 0, 0, TW / NS + 1, TH);
        const sl = wave(u1, (top + bot) / 2) - wave(u0, (top + bot) / 2), sh = clamp(0.5 + sl * 5);
        g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(60,40,140,${(0.22 * (1 - sh)).toFixed(3)})`; g.fill();
        if (sat < 0.99) { g.fillStyle = `rgba(150,150,180,${(1 - sat).toFixed(3)})`; g.fill(); }
        g.restore();
      }
    }
    // the pause sign: two chunky bars to the right of his head + a 「一時停止」 stamp
    const PSC = [0.95, 2.95, 0.7];
    W.add({ a: tPause - 0.02, b: tBack + 0.35, isl: 'plaza', at: PSC, draw: (g, t) => {
      const sc = lerp(2.1, 1, E.outBack(seg(t, tPause, tPause + 0.16), 1.8)) * (1 - E.inBack(seg(t, tBack, tBack + 0.3), 1.6)); if (sc <= 0.01) return;
      const yaw = I.C.sY !== undefined ? Math.atan2(I.C.pos[0] - PSC[0], I.C.pos[2] - PSC[2]) / D2R : -20;
      glow(g, PSC, 1.6 * sc, '255,255,255', 0.6 + 0.4 * pulse(t, tPause, 0.2));
      const fr = W.frameOf(PSC, yaw);
      const disc = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; disc.push(fr.at(Math.cos(a) * 0.64 * sc, -0.12, Math.sin(a) * 0.64 * sc)); }
      const dsp = I.poly(g, disc, I.rgb(H('#FF5A5F'), 1, 1), false); if (dsp) { g.lineWidth = Math.max(3, 0.07 * sc * P(...PSC)[3]); g.strokeStyle = I.rgb(PAL.navy, 1, 1); g.lineJoin = 'round'; g.stroke(); }
      for (const sd of [-1, 1]) W.draw.box(g, fr.at(sd * 0.19 * sc, 0, -0.38 * sc), { sx: 0.21 * sc, sy: 0.76 * sc, sz: 0.18 * sc, yaw, col: H('#FFFFFF'), top: H('#FFFFFF') });
    } });
    W.tag('一時停止', { a: tPause + B / 4, b: tBack, at: [-1.45, 2.45, 0.6], style: 'stamp', size: 60, col: '#FF4F5E', rot: -6 });

    // =========================================================== camera
    {
      // L5: the lab floor, then tilt up to the swelling giant
      const tgt5 = loc(0.2, 0.4, 1.9), tgtG = loc(1.1, -1.2, 4.0), tgtC = loc(0.9, 1.0, 1.6), tgtS = loc(0.4, 0.6, 2.0);
      W.cam.key(A5, { yaw: SC.yaw - 8, pitch: 17, d: 19.5, f: 1750, tx: tgt5[0], ty: tgt5[1], tz: tgt5[2], roll: 0 }, 0.55, 'inOutCubic');
      W.cam.key(t5 + 0.05, { pitch: 9, d: 22, tx: tgtG[0], ty: tgtG[1], tz: tgtG[2] }, 0.75, 'inOutCubic');
      W.cam.orbit(A5 + 0.55, tStop - 0.05, 3.5, 0.3);
      W.cam.punch(tSel, 0.035, 0.12); W.cam.shake(tSel, 10, 0.1, 0.01);
      W.cam.key(tCmd, { d: 19.5 }, 0.3, 'outExpo'); W.cam.punch(tCmd, 0.05, 0.14); W.cam.shake(tCmd, 18, 0.14, 0.02);
      W.cam.key(tOrd - 0.1, { d: 16.5, pitch: 16, tx: tgtC[0], ty: tgtC[1], tz: tgtC[2] }, 1.1, 'inOutSine'); W.cam.punch(tOrd, 0.03, 0.1); W.cam.shake(tOrd, 9, 0.1, 0.01);
      W.cam.key(tStop, { d: 22, pitch: 22, tx: tgtS[0], ty: tgtS[1], tz: tgtS[2] }, 0.4, 'outExpo'); W.cam.shake(tStop, 12, 0.12, 0.015);
      W.cam.orbit(tStop + 0.4, A6 - 0.05, 3, 0.3);
      tStopB.forEach(tt => W.cam.punch(tt, 0.012, 0.08));
      // L6: low 3/4 on the giant and the balloon, follow him down, pull back for the flag
      const t6a = loc(0.4, -1.8, 4.4), t6b = loc(-0.4, -1.6, 1.9), t6c = loc(0.1, -1.5, 2.7);
      W.cam.key(A6, { yaw: SC.yaw + 14, pitch: 8, d: 16, tx: t6a[0], ty: t6a[1], tz: t6a[2] }, 0.5, 'inOutCubic');
      W.cam.orbit(A6 + 0.5, tFlag - 0.05, 2.5, 0.3);
      W.cam.punch(tCrack, 0.02, 0.1); W.cam.punch(tCrumble, 0.04, 0.12); W.cam.shake(tCrumble, 10, 0.1, 0.01);
      W.cam.key(tCrumble + 0.05, { d: 14, pitch: 12, tx: t6b[0], ty: t6b[1], tz: t6b[2] }, 0.5, 'inOutCubic');
      W.cam.key(tFlag, { yaw: SC.yaw - 4, pitch: 16, d: 15.5, tx: t6c[0], ty: t6c[1], tz: t6c[2] }, 0.9, 'inOutCubic');
      W.cam.orbit(tFlag + 0.9, A7 - 0.05, -4, 0.3);
      W.cam.punch(tNod, 0.015, 0.1);
      // L7: low behind the road start, crane up on the drop, whip back to the crowd, crane for the halos
      const r6 = roadPos(6), r9 = roadPos(9), t7c = loc(-0.5, -1.3, 2.0), t7d = loc(0, 0.9, 2.7);
      W.cam.key(A7, { yaw: ROADYAW + 6, pitch: 6, d: 6.5, f: 1600, tx: r6[0], ty: r6[1] + 0.9, tz: r6[2], roll: 0 }, 0.5, 'inOutCubic');
      W.cam.key(A7 + 0.5, { d: 5.8, pitch: 4 }, tDrop - A7 - 0.5, 'inSine');
      W.cam.add(tGap - B / 2, tDrop, t => ({ roll: 0.8 * Math.sin(t * 70) * seg(t, tGap - B / 2, tDrop) }));
      W.cam.key(tDrop, { yaw: ROADYAW + 14, pitch: 15, d: 14, f: 1750, tx: r9[0], ty: r9[1] + 1.0, tz: r9[2] }, 0.6, 'outExpo');
      W.cam.shake(tDrop, 18, 0.14, 0.02); W.cam.punch(tDrop, 0.06, 0.15);
      W.cam.orbit(tDrop + 0.6, tTada - 0.05, 3, 0.3);
      W.cam.key(tTada, { yaw: SC.yaw - 2, pitch: 14, d: 14.5, tx: t7c[0], ty: t7c[1], tz: t7c[2] }, 0.45, 'inOutCubic');
      W.cam.punch(tNai, 0.03, 0.1);
      W.cam.key(tGood, { pitch: 23, d: 20, tx: t7d[0], ty: t7d[1], tz: t7d[2] }, 0.7, 'inOutCubic');
      W.cam.orbit(tTada + 0.45, A8 - 0.05, 4.5, 0.3);
      W.cam.punch(tBel, 0.025, 0.12);
      // L8: fly down the road to the plaza, push in under the pressure, hold on the pause, then settle on CAM0 (loop)
      W.cam.key(A8, { yaw: -26, pitch: 15, d: 10, f: 1750, tx: -0.55, ty: 1.45, tz: 0.15, roll: 0 }, 0.85, 'inOutCubic');
      W.cam.orbit(A8 + 0.85, tPause - 0.1, 3.5, 0.3);
      W.cam.punch(tMin, 0.02, 0.1);
      W.cam.key(tIw, { d: 8.4, ty: 1.55, pitch: 13 }, Math.max(0.4, tPause - tIw - 0.1), 'inOutSine');
      W.cam.punch(tPause, 0.05, 0.14); W.cam.shake(tPause, 14, 0.12, 0.015);
      W.cam.key(tSelf, { d: 7.3, pitch: 11, tx: -0.2, ty: 1.65, tz: 0.3 }, 0.9, 'inOutSine');
      W.cam.key(tCam, W.cam.CAM0, D - tCam, 'inOutSine');
    }

    // =========================================================== sound + music cues
    // main.js fills the L5-L7 music defaults (stop on 選ぶ, break on 続けなさい, stop on 全員, resume at L6, riser, stop at L7, drop on ずっと).
    // L8 here: outro at the line start, a stop on 一度止まって (the pause), the outro again on 自分に聞いて, a tease on 聞いてみて.
    // L5
    S.sfx('whoosh', A5, { dur: 0.55, pitch: -1, sub: true, gain: 1 });
    CROWD.forEach(c => c.p5.forEach((tp, j) => { if (c.k % 3 === 0) S.sfx('button_press', tp, { k: (LIT5 + j) / (CON.n - 1), gain: 0.5, pan: clamp(c.u / 7, -0.6, 0.6) }); }));
    S.sfx('inflate', t5 + 0.02, { dur: 0.62, gain: 0.9 });
    S.sfx('boing', t5 + 0.6, { gain: 0.45 });
    S.sfx('megaphone', tSel, { gain: 1.0 }); S.sfx('stamp', tSel, { gain: 0.7 }); S.sfx('impact_small', tSel, { gain: 0.6 });
    S.sfx('megaphone', tCmd, { gain: 1.1 }); S.sfx('stamp', tCmd, { gain: 1.0 }); S.sfx('impact_boom', tCmd, { gain: 0.7 }); S.cue('hit', tCmd, { vel: 1.0 });
    S.sfx('megaphone', tOrd, { gain: 0.8 }); S.sfx('glance', tOrd, { pitch: -3, gain: 0.5 });
    S.sfx('all_stop', tStop, { gain: 1.0 }); S.sfx('pull_back', tStop, { gain: 0.8 });
    tStopB.forEach((tt, i) => S.sfx('block', tt, { pitch: [0, 2, 4, 5, 7, 9][i], gain: 1.0, pan: (i - 2.5) * 0.12 }));
    // L6
    S.sfx('whoosh', A6, { dur: 0.5, pitch: 1, sub: true, gain: 0.9 });
    S.sfx('crack', tCrack, { gain: 0.9 });
    S.sfx('shatter', tCrumble, { gain: 0.8 }); S.sfx('coin_poof', tCrumble + 0.04, { gain: 0.6 }); S.sfx('swish', tCrumble, { dur: 0.3, pitch: -5, gain: 0.5 });
    S.sfx('flag_rise', tFlag, { gain: 0.9 }); S.sfx('glow', tFlag + 0.55, { gain: 0.5 });
    S.sfx('bub', tNod, { note: 'G5', gain: 0.45 }); S.sfx('bub', tNod + B * 0.6, { note: 'B5', gain: 0.4 });
    for (let j = 0; j < CON.n; j++) S.sfx('lamp_tick', tNod + B / 2 + j * B / 2, { k: j / (CON.n - 1), gain: 0.8 });
    GEARS.forEach((gr, i) => S.sfx('tuned_pop', tGear + gr.dt, { note: ['G5', 'B5', 'D6', 'G6'][i], gain: 0.45, pan: i < 2 ? -0.4 : 0.4 }));
    S.sfx('swish', tGear + 0.2, { dur: 0.8, pitch: 3, gain: 0.35, pan: 0.4 });
    S.sfx('gear_turn', tGear + 0.25, { dur: Math.max(0.6, A7 - tGear - 0.35), gain: 0.9 });
    // L7
    S.sfx('whoosh', A7, { dur: 0.5, pitch: -2, sub: true, gain: 1 });
    S.sfx('confetti_pop', tDrop, { gain: 0.8 });
    S.sfx('lamp_run', tDrop, { dur: tRoad(RN - 1) - tDrop, gain: 0.9 });
    tDropB.forEach((tt, i) => S.sfx('block', tt, { pitch: [0, 2, 4, 7, 9, 12][i], gain: 1.0, pan: (i - 2.5) * 0.12 }));
    S.sfx('sparkle', tRoad(RN - 1), { gain: 0.7 }); S.sfx('glock_gliss', tRoad(RN - 1), { root: 'G5', gain: 0.6 });
    S.sfx('whoosh', tTada, { dur: 0.45, pitch: 2, gain: 0.7 });
    S.sfx('megaphone', tMei, { gain: 0.55 });
    S.sfx('stamp', tNai, { gain: 0.9 }); S.sfx('deny', tNai, { gain: 1.0 }); S.sfx('coin_poof', tNai + B / 4, { gain: 0.5 });
    S.sfx('shimmer', tGood, { gain: 0.8 }); S.sfx('bloom', tGood, { gain: 0.6 });
    CROWD.forEach(c => { if (c.hOrd % 2 === 0) S.sfx('tuned_pop', tGood + c.hOrd * B / 16, { note: ['G5', 'A5', 'B5', 'D6', 'E6', 'G6'][c.hOrd / 2], gain: 0.4, pan: clamp(c.u / 7, -0.6, 0.6) }); });
    S.cue('hit', tBel, { vel: 0.9 }); S.sfx('sparkle', tBel, { gain: 0.6 });
    // L8
    S.sfx('whoosh', A8, { dur: 0.85, pitch: -3, sub: true, gain: 1 });
    P8.forEach((tp, j) => S.sfx('button_press', tp, { k: (LIT0 + j) / (RN - 1), gain: 0.55 + 0.03 * j }));
    NOB.forEach((nb, j) => { S.sfx('bub', nb.t0, { note: ['C6', 'D6', 'E6', 'G6', 'A6'][j], gain: 0.45, pan: clamp(nb.u / 5, -0.6, 0.6) }); });
    S.sfx('flip_tag', tMin + B / 4, { gain: 0.6 });
    S.sfx('swish', tIw, { dur: 0.4, pitch: -2, gain: 0.6 }); S.sfx('swish', tIw + B / 2, { dur: 0.4, pitch: 0, gain: 0.5 });
    S.cue('outro', q(L[7].t0 - 0.25, 2));
    S.cue('stop', tPause);
    S.sfx('freeze_hit', tPause, { gain: 1.0 }); S.sfx('stamp', tPause + B / 4, { gain: 0.8 });
    S.cue('outro', tSelf);
    S.sfx('glance', tSelf, { pitch: 4, gain: 0.6 });
    S.cue('tease', tKii);
    S.sfx('pull_back', tBack, { gain: 0.8 }); S.sfx('swish', tBack + 0.15, { dur: 0.5, pitch: -6, gain: 0.35 });
    NOB.forEach(nb => S.sfx('coin_poof', nb.t1 + 0.22, { gain: 0.35, pan: clamp(nb.u / 5, -0.6, 0.6) }));
    // the 2.4 s after the last word (he took his finger back, smiles): two soft pops on the F#5 / B5 of the outro's D6/9, a sparkle as the
    // camera lands on frame 0 (integration, so the tail is not a dead stretch)
    S.sfx('tuned_pop', q(tBack + 0.7, 4), { note: 'F#5', gain: 0.5, pan: -0.15 });
    S.sfx('tuned_pop', q(tBack + 0.95, 4), { note: 'B5', gain: 0.42, pan: 0.15 });
    S.sfx('sparkle', q(tCam + 0.45, 4), { gain: 0.4 });
  },
});
