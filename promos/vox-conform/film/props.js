// vox-conform — film-only props (WORLD.extend hook, API.md §13). Loaded after config.js, before the scenes; never edit the shared engine.
// Shared by every scene of this film (s1-s8):
//   W.draw.bar(g, base, o)        chunky 3D bar (the Asch "line"), optionally BENT: o {h, w, yaw (deg), col, top, bend (rad, + leans to the
//                                 frame's right), n (segments), sat, light}  -> tip point
//   W.barSet(o)                   the Asch card as toy bars: a reference bar on its own plinth + bars A B C (C matches) with 3D letters.
//                                 o {at (floor centre), yaw (deg, the side the letters face), a, b, isl, s (1), rise: [tRef, tA, tB, tC],
//                                 hs ([1.5, 1.0, 2.1, 1.5] ref A B C), col(k, t) -> colour array | null, bend(k, t) -> rad, out (pop-out time),
//                                 sat(t)}  -> {foot(k), top(k, t), at}
//   W.draw.blossom(g, x, y, r, o)  cherry-blossom badge (screen px; o {rot, a, sat}) — the サクラ mark
//   W.draw.check(g, x, y, r, o)    chunky extruded check mark (screen px; o {col, side, k (draw-on 0..1)})
//   W.draw.sweat(g, x, y, r, o)    sweat drop (screen px)
//   W.draw.arrow(g, a, b, o)       fat 3D-looking arrow from world point a to b (o {w (world), head, col '#hex', k (grow 0..1), a (alpha),
//                                 lift (world units: arcs up through the midpoint)})
//   W.draw.stool(g, base, o)       toy stool (o {r, h, col, sat})
//   W.nodK(t, times, dur)          0..1 envelope of a nod on each of times (down fast, up slow)
//   W.nodSt(st, k, amt)            applies a nod of size k to a peg state (lean toward where it faces, look down, slight squash)
//   W.pointSt(st, peg, target, k, side)   arm + finger pointing at a world target (blend k), returns st
WORLD.extend((W, S, FILM, ISO) => {
  const I = ISO, { P, E, clamp, lerp, seg, TAU } = W, H = W.hex, D2R = Math.PI / 180;
  const navy = () => W.rgb(W.PAL.navy, 1, 1);

  // ------------------------------------------------------------------ bar (optionally bent)
  W.draw.bar = (g, base, o = {}) => {
    const h = o.h || 1.5, w = o.w || 0.36, yaw = (o.yaw || 0) * D2R, bend = o.bend || 0, n = o.n || (Math.abs(bend) > 0.002 ? 12 : 1), sat = o.sat ?? 1;
    const R = [Math.cos(yaw), 0, -Math.sin(yaw)], F = [Math.sin(yaw), 0, Math.cos(yaw)];
    const col = o.col || H('#5B6CFF'), top = o.top || col.map(v => Math.min(255, v * 1.1 + 28));
    const faces = [], dl = h / n;
    let c = base.slice(), ang = 0;
    for (let k = 0; k < n; k++) {
      const a0 = ang + bend / n * 0.5, ay = [R[0] * Math.sin(a0), Math.cos(a0), R[2] * Math.sin(a0)], ax = [R[0] * Math.cos(a0), -Math.sin(a0), R[2] * Math.cos(a0)];
      for (const f of W.oboxFaces(c, ax, ay, F, w, dl * (n > 1 ? 1.04 : 1), w)) { if (f.k === 0 || (f.k === 1 && k < n - 1)) continue; faces.push(f); }
      c = [c[0] + ay[0] * dl, c[1] + ay[1] * dl, c[2] + ay[2] * dl]; ang += bend / n;
    }
    faces.filter(f => I.facing(f.n, f.c)).sort((a, b) => I.CS(...b.c)[2] - I.CS(...a.c)[2])
      .forEach(f => I.poly(g, f.pts, W.rgb(f.k === 1 ? top : col, I.shadeOf(f.n) * (o.light || 1), sat), true));
    return c;
  };

  // ------------------------------------------------------------------ the Asch card as a set of toy bars
  const BAR_U = [-1.75, -0.35, 0.6, 1.55], BAR_H = [1.5, 1.0, 2.1, 1.5], LET = ['', 'A', 'B', 'C'];
  const BAR_COL = H('#5B6CFF'), REF_COL = H('#3B3F8F');
  W.barSet = (o) => {
    const s = o.s || 1, yaw = o.yaw ?? 0, fr = W.frameOf(o.at, yaw), hs = o.hs || BAR_H, rise = o.rise || [o.a, o.a, o.a, o.a];
    const foot = k => fr.at(BAR_U[k] * s, 0, 0.26 * s);
    const riseK = (k, t) => E.outBack(seg(t, rise[k], rise[k] + 0.3), 1.8);
    const outK = t => o.out !== undefined ? E.inBack(seg(t, o.out, o.out + 0.3), 1.6) : 0;
    const bendOf = (k, t) => (o.bend ? o.bend(k, t) : 0) || 0;
    const tip = (k, t) => { const b = foot(k), hh = hs[k] * s * riseK(k, t) * (1 - outK(t)), bd = bendOf(k, t);
      if (Math.abs(bd) < 0.002) return [b[0], b[1] + hh, b[2]];
      const r = hh / bd; return [b[0] + fr.R[0] * r * (1 - Math.cos(bd)), b[1] + r * Math.sin(bd), b[2] + fr.R[2] * r * (1 - Math.cos(bd))]; };
    const plinth = (g, uc, w, k, sat) => W.draw.box(g, fr.at(uc * s, 0, 0), { sx: w * s * k, sy: 0.26 * s * k, sz: 0.95 * s * k, yaw, col: H('#FFF8EA'), side: H('#F3E3C6'), sat });
    W.add({ a: o.a - 0.1, b: o.b, isl: o.isl, at: fr.at(0, 0, 0.8 * s),
      ground: (g, t) => { const k = Math.max(riseK(0, t), riseK(1, t)) * (1 - outK(t)); if (k > 0.01) W.shadow(g, o.at[0], o.at[1], o.at[2], 2.4 * s * k, 0.16); },
      draw: (g, t) => {
        const kp = E.outBack(seg(t, rise[0] - 0.12, rise[0] + 0.15), 1.6) * (1 - outK(t)); if (kp < 0.01) return;
        const sat = o.sat ? o.sat(t) : 1;
        plinth(g, BAR_U[0], 0.95, kp, sat); plinth(g, 0.6, 2.95, kp, sat);
        const order = [0, 1, 2, 3].sort((a, b) => I.CS(...foot(b))[2] - I.CS(...foot(a))[2]);
        for (const k of order) {
          const kk = riseK(k, t) * (1 - outK(t)); if (kk < 0.01) continue;
          const c = (o.col && o.col(k, t)) || (k ? BAR_COL : REF_COL);
          W.draw.bar(g, foot(k), { h: hs[k] * s * kk, w: 0.38 * s, yaw, col: c, bend: bendOf(k, t), sat });
        }
        for (let k = 1; k < 4; k++) {                                   // 3D letters on the plinth front
          const kk = riseK(k, t) * (1 - outK(t)); if (kk < 0.05) continue;
          W.draw.extrude(g, LET[k], fr.at(BAR_U[k] * s, 0.62 * s, 0.17 * s), { h: 0.36 * s * Math.min(1, kk), yaw, depth: 0.07 * s, lw: 9, side: H('#3B3F8F'), face: W.PAL.white, sat });
        }
      } });
    return { foot, top: tip, at: o.at, fr, riseK, outK };
  };

  // ------------------------------------------------------------------ screen-space marks
  W.draw.blossom = (g, x, y, r, o = {}) => {
    if (r < 0.8) return;
    const rot = o.rot || 0, sat = o.sat ?? 1;
    g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha *= o.a ?? 1;
    g.lineWidth = Math.max(1.2, r * 0.16); g.strokeStyle = navy(); g.lineJoin = 'round';
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU - Math.PI / 2, cx = Math.cos(a) * r * 0.55, cy = Math.sin(a) * r * 0.55;
      g.save(); g.translate(cx, cy); g.rotate(a + Math.PI / 2);
      g.beginPath(); g.moveTo(0, r * 0.5); g.bezierCurveTo(r * 0.5, r * 0.3, r * 0.42, -r * 0.42, r * 0.1, -r * 0.48); g.lineTo(0, -r * 0.34); g.lineTo(-r * 0.1, -r * 0.48);
      g.bezierCurveTo(-r * 0.42, -r * 0.42, -r * 0.5, r * 0.3, 0, r * 0.5); g.closePath();
      g.fillStyle = W.rgb(H('#FFB3D6'), 1, sat); g.fill(); g.stroke(); g.restore();
    }
    g.beginPath(); g.arc(0, 0, r * 0.24, 0, TAU); g.fillStyle = W.rgb(H('#FFD23F'), 1, sat); g.fill(); g.lineWidth = Math.max(1, r * 0.1); g.stroke();
    g.restore();
  };
  W.draw.check = (g, x, y, r, o = {}) => {
    const pts = [[-0.62, -0.02], [-0.2, 0.42], [0.66, -0.5]], k = o.k ?? 1;
    const L1 = Math.hypot(0.42, 0.44), L2 = Math.hypot(0.86, 0.92), tot = L1 + L2, len = tot * k;
    const path = (dx, dy) => { g.beginPath(); g.moveTo(x + pts[0][0] * r + dx, y + pts[0][1] * r + dy);
      const u1 = Math.min(1, len / L1); g.lineTo(x + lerp(pts[0][0], pts[1][0], u1) * r + dx, y + lerp(pts[0][1], pts[1][1], u1) * r + dy);
      if (len > L1) { const u2 = Math.min(1, (len - L1) / L2); g.lineTo(x + lerp(pts[1][0], pts[2][0], u2) * r + dx, y + lerp(pts[1][1], pts[2][1], u2) * r + dy); } };
    const lw = r * 0.36, dep = r * 0.17, side = o.side || '#1E9E78', col = o.col || '#2FD9A0';
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    path(0, dep); g.lineWidth = lw + r * 0.13; g.strokeStyle = navy(); g.stroke();
    for (let i = 6; i >= 1; i--) { path(0, dep * i / 6); g.lineWidth = lw; g.strokeStyle = side; g.stroke(); }
    path(0, 0); g.lineWidth = lw + r * 0.1; g.strokeStyle = navy(); g.stroke();
    path(0, 0); g.lineWidth = lw; g.strokeStyle = col; g.stroke();
    path(-r * 0.03, -r * 0.07); g.lineWidth = lw * 0.25; g.strokeStyle = 'rgba(255,255,255,0.75)'; g.stroke();
    g.restore();
  };
  W.draw.sweat = (g, x, y, r, o = {}) => {
    if (r < 0.8) return;
    g.save(); g.globalAlpha *= o.a ?? 1; g.beginPath(); g.moveTo(x, y - r * 1.7);
    g.bezierCurveTo(x + r * 0.35, y - r * 0.9, x + r, y - r * 0.2, x + r, y + r * 0.25); g.arc(x, y + r * 0.25, r, 0, Math.PI);
    g.bezierCurveTo(x - r, y - r * 0.2, x - r * 0.35, y - r * 0.9, x, y - r * 1.7); g.closePath();
    g.fillStyle = '#8FDCFF'; g.fill(); g.lineWidth = Math.max(1.5, r * 0.2); g.strokeStyle = navy(); g.stroke();
    g.beginPath(); g.ellipse(x - r * 0.38, y + r * 0.05, r * 0.16, r * 0.3, 0.3, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill();
    g.restore();
  };
  W.draw.arrow = (g, a, b, o = {}) => {
    const k = o.k ?? 1; if (k < 0.02) return;
    const lift = o.lift || 0, c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + lift, (a[2] + b[2]) / 2], N = lift ? 16 : 2;
    const pts = [];
    for (let j = 0; j <= N; j++) { const s = k * j / N, m = 1 - s, w3 = [m * m * a[0] + 2 * m * s * c[0] + s * s * b[0], m * m * a[1] + 2 * m * s * c[1] + s * s * b[1], m * m * a[2] + 2 * m * s * c[2] + s * s * b[2]];
      const p = P(...w3); if (p[2] < 0.5) return; pts.push(p); }
    const pe = pts[N], pp = pts[N - 1], ex = pe[0] - pp[0], ey = pe[1] - pp[1], el = Math.hypot(ex, ey); if (el < 0.5) return;
    let L = 0; for (let j = 1; j <= N; j++) L += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); if (L < 3) return;
    const sc = pe[3], hl = Math.min(L * 0.5, (o.head || 0.5) * sc), ux = ex / el, uy = ey / el, w0 = (o.w || 0.2) * 0.5;
    // shaft: stop where the head starts
    const nk = [pe[0] - ux * hl, pe[1] - uy * hl], L2 = [], R2 = [];
    let acc = 0;
    for (let j = 0; j <= N; j++) {
      if (j) acc += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
      const last = acc >= L - hl || j === N, q0 = last ? nk : pts[j], qa = pts[Math.max(0, j - 1)], qb = pts[Math.min(N, j + 1)];
      let dx = last ? ux : qb[0] - qa[0], dy = last ? uy : qb[1] - qa[1]; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
      const wv = w0 * (last ? sc : pts[j][3]);
      L2.push([q0[0] - dy * wv, q0[1] + dx * wv]); R2.push([q0[0] + dy * wv, q0[1] - dx * wv]);
      if (last) break;
    }
    const hw = w0 * sc * 2.5, nx = -uy, ny = ux;
    const shape = (ox, oy) => { g.beginPath(); L2.forEach((q, j) => j ? g.lineTo(q[0] + ox, q[1] + oy) : g.moveTo(q[0] + ox, q[1] + oy));
      g.lineTo(nk[0] - nx * hw + ox, nk[1] - ny * hw + oy); g.lineTo(pe[0] + ox, pe[1] + oy); g.lineTo(nk[0] + nx * hw + ox, nk[1] + ny * hw + oy);
      for (let j = R2.length - 1; j >= 0; j--) g.lineTo(R2[j][0] + ox, R2[j][1] + oy); g.closePath(); };
    const col = H(o.col || '#FF5A5F'), dep = Math.max(2, 0.07 * sc);
    g.save(); g.globalAlpha *= o.a ?? 1; g.lineJoin = 'round';
    shape(0, dep); g.fillStyle = W.rgb(col, 0.62, 1); g.fill(); g.lineWidth = Math.max(2, 0.035 * sc); g.strokeStyle = navy(); g.stroke();
    shape(0, 0); g.fillStyle = W.rgb(col, 1, 1); g.fill(); g.stroke();
    g.restore();
  };
  W.draw.stool = (g, base, o = {}) => {
    const r = o.r || 0.3, h = o.h || 0.42, sat = o.sat ?? 1;
    W.draw.cyl(g, base, { r: r * 0.32, h: h * 0.9, n: 10, col: H('#C48A64'), sat });
    W.draw.cyl(g, [base[0], base[1] + h * 0.82, base[2]], { r, h: h * 0.18, n: 16, col: o.col || H('#FFB47A'), sat });
  };

  // ------------------------------------------------------------------ peg motion helpers
  W.nodK = (t, times, dur = 0.42) => { let k = 0;
    for (const tb of times) { const u = t - tb; if (u < 0 || u > dur) continue; k = Math.max(k, u < 0.07 ? E.outCubic(u / 0.07) : 1 - E.inOutSine((u - 0.07) / (dur - 0.07))); }
    return k; };
  W.nodSt = (st, k, amt = 1) => { if (k <= 0) return st; const y = st.yaw || 0, s = st.s || 1, ln = st.lean || [0, 0], m = 0.3 * s * k * amt;
    st.lean = [ln[0] + Math.sin(y) * m, ln[1] + Math.cos(y) * m]; st.look = (st.look || 0) - 0.2 * k * amt; st.q = (st.q || 1) * (1 - 0.08 * k * amt); st.y = (st.y || 0) - 0.04 * s * k * amt; return st; };
  W.pointSt = (st, peg, target, k, side = 1) => { if (k <= 0.001) return st;
    const s = st.s || peg.s || 1, dm = W.pegDims({ y: 0, s }, peg), sh = W.local(st, 0.3 * s * side, dm.chest - 0.05 * s, 0);
    const d = [target[0] - sh[0], target[1] - sh[1], target[2] - sh[2]], m = Math.hypot(...d) || 1, hand = [sh[0] + d[0] / m * 0.6 * s, sh[1] + d[1] / m * 0.6 * s, sh[2] + d[2] / m * 0.6 * s];
    const r = W.restHand(st, peg, side), hp = [lerp(r[0], hand[0], k), lerp(r[1], hand[1], k), lerp(r[2], hand[2], k)];
    st.hands = side > 0 ? [st.hands ? st.hands[0] : null, hp] : [hp, st.hands ? st.hands[1] : null];
    if (k > 0.6) st.finger = [side, target];
    return st; };
});
