// vox-sunk — film-only props and set pieces. Loaded after config.js, before the scenes. (Never edit the shared engine for one film.)
// Everything here is shared by all scenes (s1-s8). Reference: promos/studio/engine/e/API.md §Extending.
//
//   W.draw.plate(g, base, o)       one buffet plate: o {r 0.34, col (rim), food: [r,g,b] | null (a blob on it), sat}
//   W.draw.plateStack(g, base, o)  n plates, the upper ones sway: o {n, wob (0..1 side sway growing with height), sway (rad phase), r, cols[], sat}
//                                  -> top plate centre [x,y,z]
//   W.draw.dish(g, base, o)        a tray with 2-3 coloured food blobs: o {col (tray), food [[r,g,b]...], s, sat}
//   W.draw.counter(g, base, o)     the buffet counter: o {sx (width), sz (length), h (1.0), col, top, sat}
//   W.draw.signBoard(g, hang, o)   a board hanging by two ropes from the point `hang`: o {text, w, h, drop, swing (rad), yaw, col, ink, size, sat}
//   W.draw.ticket(g, c, o)         a ticket (card with a notch + stripe): o {w, h, yaw, pitch, roll, col, stripe, sat, tag (gold price tag, no digits)}
//   W.draw.stageSet(g, base, o)    a small theatre stage: platform + back wall + red curtains: o {yaw, open (0..1), w, s, sat}
//   W.draw.theatreDoor(g, base, o) the theatre entrance: facade + door + marquee: o {yaw, s, open (0..1), glow, sat}
//   W.draw.dice(g, c, o)           a toy die: o {s, rx, ry, rz (rad), col, pip, sat}
//   W.draw.clockIcon(g, c, o)      flat clock on a block (time):   {s, col, sat, rot (hand angle)}   (screen facing)
//   W.draw.gearIcon(g, c, o)       flat gear on a block (effort):  {s, col, sat, rot}                (screen facing)
//   W.draw.drop(g, x, y, r, o)     screen-space sweat drop {col}
//
// Buffet set piece (island 'plaza', config.js sets: [{ kind: 'buffet' }]): a counter at x 1.45 along z with plate stacks, dishes
// and ONE tall plate stack (the one the hero takes from). The tall stack is driven by W.buffet so s1 and s8 can change it:
//   W.buffet.mod(fn)   fn(t, st) mutates st { n (plates in the tall stack, default 10), wob (0..1 sway, 0), phase }   (call in a scene's build)
//   W.buffet.top(t)    world point of the top plate of the tall stack at time t (hands go there)
//   W.buffet.cx / .cz  counter centre x / tall-stack z;   W.buffet.topY  counter top height
// ---- buffet state (top level: the set piece below runs while the islands are built, before WORLD.extend callbacks)
const BUF = { cx: 1.45, cz: 0.25, topY: 1.1, mods: [], step: 0.09, th: 0.07, r: 0.4 };
  BUF.mod = fn => { BUF.mods.push(fn); };
  BUF.state = t => { const st = { n: 10, wob: 0, phase: 0 }; for (const fn of BUF.mods) fn(t, st); return st; };
  BUF.top = t => { const st = BUF.state(t), b = [BUF.cx, BUF.topY, BUF.cz], dx = st.wob * 0.2 * Math.sin(st.phase + (st.n - 1) * 0.35);
    return [b[0] + dx, b[1] + Math.max(0, st.n - 1) * BUF.step + BUF.th, b[2] + st.wob * 0.08 * Math.cos(st.phase * 1.3)]; };

WORLD.extend((W, S, FILM, ISO) => {
  const { P, rgb, hex: H, E, clamp, lerp, seg, TAU } = W, PAL = W.PAL;
  const D2R = Math.PI / 180;
  const sph = (g, c, rWorld, col, sat = 1, spec = true) => { const p = P(c[0], c[1], c[2]); if (p[2] < 0.5) return; ISO.toonSphere(g, p, rWorld * p[3], col, sat, spec); };

  // ---------------------------------------------------------------- buffet bits
  W.draw.plate = (g, b, o = {}) => {
    const r = o.r ?? 0.34, sat = o.sat ?? 1, rim = o.col || H('#FFF8EA');
    const th = o.th ?? 0.05;
    W.draw.cyl(g, b, { r, h: th, n: 18, col: rim, sat });
    W.draw.cyl(g, [b[0], b[1] + th, b[2]], { r: r * 0.68, h: 0.008, n: 18, col: H('#FFFFFF'), top: H('#FFFDF6'), sat });
    if (o.food) sph(g, [b[0], b[1] + th + r * 0.34 * 0.7, b[2]], r * 0.34, o.food, sat);
  };
  W.draw.plateStack = (g, b, o = {}) => {
    const n = Math.max(0, Math.round(o.n ?? 8)), r = o.r ?? 0.34, step = o.step ?? 0.06, th = o.th ?? 0.05, wob = o.wob || 0, sw = o.sway || 0, cols = o.cols || [H('#FFF8EA'), H('#FFE2A8'), H('#BDE9FF')];
    let top = [b[0], b[1], b[2]];
    for (let k = 0; k < n; k++) {
      const hgt = k / Math.max(1, n - 1), dx = wob * 0.2 * hgt * hgt * Math.sin(sw + k * 0.35), dz = wob * 0.08 * hgt * Math.cos(sw * 1.3);
      top = [b[0] + dx, b[1] + k * step, b[2] + dz];
      W.draw.plate(g, top, { r, th, col: cols[k % cols.length], sat: o.sat });
    }
    return [top[0], top[1] + th, top[2]];
  };
  W.draw.dish = (g, b, o = {}) => {
    const s = o.s || 1, sat = o.sat ?? 1, food = o.food || [H('#FF9F45'), H('#7EE08A'), H('#FF5A5F')];
    W.draw.box(g, b, { sx: 0.95 * s, sy: 0.09 * s, sz: 0.62 * s, col: o.col || H('#C9D3E6'), sat });
    food.forEach((c, i) => sph(g, [b[0] + (i - (food.length - 1) / 2) * 0.27 * s, b[1] + 0.2 * s, b[2] + (i % 2 ? 0.07 : -0.05) * s], 0.17 * s, c, sat));
  };
  W.draw.counter = (g, b, o = {}) => {
    const sat = o.sat ?? 1, h = o.h ?? 1.0, sx = o.sx ?? 0.9, sz = o.sz ?? 5;
    W.draw.box(g, b, { sx, sy: h, sz, col: o.col || H('#FF9FB2'), side: o.side, sat });
    W.draw.box(g, [b[0], b[1] + h, b[2]], { sx: sx + 0.14, sy: 0.1, sz: sz + 0.14, col: o.top || H('#FFF1DC'), top: H('#FFF8EA'), sat });
  };

  // ---------------------------------------------------------------- hanging sign
  W.draw.signBoard = (g, hang, o = {}) => {
    const w = o.w ?? 2.2, h = o.h ?? 1.0, drop = o.drop ?? 0.9, sw = o.swing || 0, sat = o.sat ?? 1, yaw = o.yaw || 0;
    const fr = W.frameOf(hang, yaw), sx = Math.sin(sw) * (drop + h / 2);
    const pt = (u, dv) => [fr.at(u + sx, 0, 0)[0], hang[1] - dv - (1 - Math.cos(sw)) * 0.0, fr.at(u + sx, 0, 0)[2]];
    const tl = pt(-w / 2, drop), tr = pt(w / 2, drop), br = pt(w / 2, drop + h), bl = pt(-w / 2, drop + h);
    g.lineCap = 'round';
    for (const [a, c] of [[[hang[0] + fr.R[0] * -w / 2, hang[1], hang[2] + fr.R[2] * -w / 2], tl], [[hang[0] + fr.R[0] * w / 2, hang[1], hang[2] + fr.R[2] * w / 2], tr]]) {
      const pa = P(...a), pc = P(...c); g.beginPath(); g.moveTo(pa[0], pa[1]); g.lineTo(pc[0], pc[1]); g.lineWidth = Math.max(2, 0.03 * pa[3]); g.strokeStyle = rgb(PAL.navy, 1, 1); g.stroke(); }
    const sp = ISO.poly(g, [tl, tr, br, bl], rgb(o.col || H('#FFD23F'), 1.03, sat), true);
    if (sp) { g.beginPath(); sp.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.lineWidth = Math.max(3, 0.05 * sp[0][3]); g.lineJoin = 'round'; g.strokeStyle = rgb(PAL.navy, 1, 1); g.stroke(); }
    if (o.text) { const ptl = P(...tl), ptr = P(...tr), pbl = P(...bl), WP = 300, HP = Math.round(300 * h / w);
      g.save(); W.faceT(g, ptl, ptr, pbl, WP, HP); g.fillStyle = o.ink || '#23234A'; g.textAlign = 'center'; g.textBaseline = 'middle';
      let fs = o.size ?? Math.round(HP * 0.58); g.font = `900 ${fs}px "Zen Maru Gothic"`; const tw = g.measureText(o.text).width; if (tw > WP * 0.88) { fs = Math.floor(fs * WP * 0.88 / tw); g.font = `900 ${fs}px "Zen Maru Gothic"`; }
      g.fillText(o.text, WP / 2, HP * 0.54); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); }
    return { c: [(tl[0] + br[0]) / 2, (tl[1] + br[1]) / 2, (tl[2] + br[2]) / 2] };
  };

  // ---------------------------------------------------------------- tickets
  // a card with a perforation notch on both sides and a stripe; w/h in world units. tag = gold price tag hanging off the corner (no digits)
  W.draw.ticket = (g, c, o = {}) => {
    const w = o.w ?? 0.9, h = o.h ?? 0.5, sat = o.sat ?? 1, col = o.col || H('#FF8FA3');
    const yaw = (o.yaw || 0) * D2R, pit = (o.pitch || 0) * D2R, rol = (o.roll || 0) * D2R;
    let ax = [Math.cos(yaw), 0, -Math.sin(yaw)], ay = [0, 1, 0], az = [Math.sin(yaw), 0, Math.cos(yaw)];
    const rot = (a, b, ang) => [a.map((v, i) => v * Math.cos(ang) + b[i] * Math.sin(ang)), b.map((v, i) => v * Math.cos(ang) - a[i] * Math.sin(ang))];
    [ay, az] = rot(ay, az, pit); [ax, ay] = rot(ax, ay, rol);
    const C = (a, b, off = 0.012) => [c[0] + ax[0] * a * w / 2 + ay[0] * b * h / 2 + az[0] * off, c[1] + ax[1] * a * w / 2 + ay[1] * b * h / 2 + az[1] * off, c[2] + ax[2] * a * w / 2 + ay[2] * b * h / 2 + az[2] * off];
    const frontSide = ISO.facing(az, c), nn = frontSide ? az : az.map(v => -v);
    ISO.poly(g, [C(-1, -1, 0), C(1, -1, 0), C(1, 1, 0), C(-1, 1, 0)], rgb(frontSide ? col : H('#FFE6EC'), ISO.shadeOf(nn) * 1.32, sat), true);
    if (frontSide) {
      ISO.poly(g, [C(-0.72, 0.62), C(0.72, 0.62), C(0.72, 0.3), C(-0.72, 0.3)], rgb(o.stripe || H('#FFF8EA'), 1, sat), false);
      for (let k = 0; k < 3; k++) { const a = -0.45 + k * 0.45; ISO.poly(g, [C(a - 0.12, -0.05), C(a + 0.12, -0.05), C(a + 0.12, -0.5), C(a - 0.12, -0.5)], rgb(o.stripe || H('#FFF8EA'), 0.96, sat), false); }
      for (const sd of [-1, 1]) sph(g, C(sd * 1.0, 0, 0.0), 0.07 * Math.min(w, h * 1.6), H('#FFE9A0'), 0, false);   // notches (punched holes)
    }
    if (o.tag) { const tp = C(0.82, -0.9, 0.03), p = P(...tp); if (p[2] > 0.5) { const r = 0.2 * Math.min(w, h * 1.8) * p[3];
      g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.fillStyle = rgb(PAL.gold, 1, 1); g.fill(); g.lineWidth = Math.max(2, r * 0.18); g.strokeStyle = rgb(PAL.navy, 1, 1); g.stroke();
      g.beginPath(); g.arc(p[0], p[1], r * 0.55, 0, TAU); g.lineWidth = Math.max(1.5, r * 0.12); g.strokeStyle = rgb(PAL.goldDeep, 1, 1); g.stroke(); } }
  };

  // ---------------------------------------------------------------- theatre
  W.draw.stageSet = (g, b, o = {}) => {
    const s = o.s || 1, yaw = o.yaw || 0, sat = o.sat ?? 1, open = clamp(o.open ?? 0.6), w = (o.w || 5) * s, fr = W.frameOf(b, yaw);
    W.draw.box(g, b, { sx: w, sy: 0.35 * s, sz: 3.2 * s, yaw, col: H('#C98A55'), top: H('#E3A872'), sat });                         // platform
    const wall = fr.at(0, -1.45 * s, 0.35 * s);
    W.draw.box(g, wall, { sx: w, sy: 3.1 * s, sz: 0.2 * s, yaw, col: H('#7A62D8'), top: H('#8C77E8'), sat });                         // back wall
    // red curtains: two pleated panels that open sideways; valance on top
    const cw = (w / 2) * (1 - 0.82 * open) , hgt = 3.0 * s;
    for (const sd of [-1, 1]) {
      const cu = sd * (w / 2 - cw / 2), base = fr.at(cu, -1.15 * s, 0.35 * s), N = 5;
      for (let i = 0; i < N; i++) { const uu = cu + (i - (N - 1) / 2) * (cw / N), bb = fr.at(uu, -1.15 * s + 0.05 * s * (i % 2), 0.35 * s);
        W.draw.box(g, bb, { sx: cw / N * 1.04, sy: hgt * (0.98 - 0.0 * i), sz: 0.12 * s, yaw, col: i % 2 ? H('#E2384A') : H('#FF5468'), top: H('#FF8A99'), sat }); }
    }
    W.draw.box(g, fr.at(0, -1.15 * s, 0.35 * s + hgt), { sx: w * 1.04, sy: 0.4 * s, sz: 0.22 * s, yaw, col: H('#FFC23D'), top: H('#FFD76A'), sat });   // valance
    for (const sd of [-1, 1]) W.draw.box(g, fr.at(sd * (w / 2 + 0.12), -1.15 * s, 0.35 * s), { sx: 0.24 * s, sy: hgt + 0.4 * s, sz: 0.3 * s, yaw, col: H('#FFD76A'), sat });
  };
  W.draw.theatreDoor = (g, b, o = {}) => {
    const s = o.s || 1, yaw = o.yaw || 0, sat = o.sat ?? 1, open = clamp(o.open ?? 0), fr = W.frameOf(b, yaw), w = 4.0 * s, h = 3.4 * s;
    W.draw.box(g, b, { sx: w, sy: h, sz: 0.8 * s, yaw, col: H('#FFE6BF'), top: H('#FFF1DC'), sat, light: 1.3 });                              // facade
    const door = fr.at(0, 0.41 * s, 0), dw = 1.5 * s, dh = 2.3 * s;
    W.draw.box(g, door, { sx: dw + 0.2 * s, sy: dh + 0.15 * s, sz: 0.04 * s, yaw, col: H('#8A4A3C'), sat });                          // frame
    W.draw.box(g, fr.at(0, 0.44 * s, 0), { sx: dw, sy: dh, sz: 0.04 * s, yaw, col: lerp(0, 1, open) > 0.5 ? H('#FFEFB0') : H('#6A3A52'), sat });   // dark opening
    for (const sd of [-1, 1]) {   // two door leaves swung open
      const hinge = fr.at(sd * dw / 2, 0.46 * s, 0), ang = (open * 78) * sd;
      const fr2 = W.frameOf(hinge, yaw - ang * 0.0), cen = [hinge[0] + fr.R[0] * (-sd) * dw / 4 * Math.cos(open * 1.35) + fr.F[0] * Math.sin(open * 1.35) * dw / 4, hinge[1], hinge[2] + fr.R[2] * (-sd) * dw / 4 * Math.cos(open * 1.35) + fr.F[2] * Math.sin(open * 1.35) * dw / 4];
      W.draw.box(g, cen, { sx: dw / 2 * 0.98, sy: dh, sz: 0.06 * s, yaw: yaw + ang * 0.0 + sd * open * 78, col: H('#E2384A'), sat });
    }
    W.draw.box(g, fr.at(0, 0.55 * s, h), { sx: w * 1.1, sy: 0.55 * s, sz: 1.1 * s, yaw, col: H('#FF5468'), top: H('#FF8A99'), sat });          // marquee
    for (let k = 0; k < 7; k++) { const p = fr.at(-w * 0.46 + k * w * 0.92 / 6, 1.12 * s, h + 0.28 * s), glow = 0.55 + 0.45 * Math.sin(k * 1.7 + (o.glow || 0) * 6);
      sph(g, p, 0.09 * s, lerpBulb(glow), sat, false); }
  };
  const lerpBulb = k => [255, Math.round(210 + 45 * k), Math.round(110 + 80 * k)];

  // ---------------------------------------------------------------- dice, icons
  W.draw.dice = (g, c, o = {}) => {
    const s = o.s || 0.55, sat = o.sat ?? 1, col = o.col || H('#FFFDF6'), rx = o.rx || 0, ry = o.ry || 0, rz = o.rz || 0;
    const R = (v) => { let [x, y, z] = v; let c1 = Math.cos(rx), s1 = Math.sin(rx); [y, z] = [y * c1 - z * s1, y * s1 + z * c1];
      c1 = Math.cos(ry); s1 = Math.sin(ry); [x, z] = [x * c1 + z * s1, -x * s1 + z * c1]; c1 = Math.cos(rz); s1 = Math.sin(rz); [x, y] = [x * c1 - y * s1, x * s1 + y * c1]; return [x, y, z]; };
    const V = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) V.push(R([x, y, z]).map((v, i) => c[i] + v * s / 2));
    const idx = (x, y, z) => (x > 0 ? 4 : 0) + (y > 0 ? 2 : 0) + (z > 0 ? 1 : 0);
    const faces = [[[-1, 0, 0], 3], [[1, 0, 0], 4], [[0, -1, 0], 6], [[0, 1, 0], 1], [[0, 0, -1], 5], [[0, 0, 1], 2]];
    const fs = faces.map(([n, pips]) => {
      const vs = n[0] ? [[n[0], -1, -1], [n[0], 1, -1], [n[0], 1, 1], [n[0], -1, 1]] : n[1] ? [[-1, n[1], -1], [1, n[1], -1], [1, n[1], 1], [-1, n[1], 1]] : [[-1, -1, n[2]], [1, -1, n[2]], [1, 1, n[2]], [-1, 1, n[2]]];
      const pts = vs.map(v => V[idx(...v)]), nn = R(n), cc = pts.reduce((a, p) => a.map((x, i) => x + p[i] / 4), [0, 0, 0]);
      return { pts, n: nn, c: cc, pips, vs }; });
    const vis = fs.filter(f => ISO.facing(f.n, f.c)).sort((a, b) => ISO.CS(...b.c)[2] - ISO.CS(...a.c)[2]);
    const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
    for (const f of vis) { ISO.poly(g, f.pts, rgb(col, ISO.shadeOf(f.n), sat), true);
      const pa = f.vs[0], pb = f.vs[1], pd = f.vs[3];
      for (const [a, b] of PIP[f.pips]) { const p = f.c.map((x, i) => x + (f.pts[1][i] - f.pts[0][i]) * a * 0.27 + (f.pts[3][i] - f.pts[0][i]) * b * 0.27 + f.n[i] * 0.004);
        const pp = P(...p); if (pp[2] > 0.5) { g.beginPath(); g.arc(pp[0], pp[1], 0.075 * s * pp[3] * 1.6, 0, TAU); g.fillStyle = o.pip || '#23234A'; g.fill(); } } }
  };
  // flat icon blocks (screen facing): a rounded tile with a clock / gear on it
  W.draw.clockIcon = (g, c, o = {}) => {
    const p = P(...c); if (p[2] < 0.5) return; const s = (o.s || 0.5) * p[3], sat = o.sat ?? 1;
    g.save(); g.translate(p[0], p[1]); g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fillStyle = rgb(o.col || H('#FFF8EA'), 1, sat); g.fill(); g.lineWidth = s * 0.16; g.strokeStyle = rgb(PAL.navy, 1, 1); g.stroke();
    g.lineWidth = s * 0.14; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(o.rot || 0) * s * 0.52, -Math.cos(o.rot || 0) * s * 0.52); g.moveTo(0, 0); g.lineTo(Math.sin((o.rot || 0) * 12) * s * 0.7, -Math.cos((o.rot || 0) * 12) * s * 0.7); g.stroke();
    g.beginPath(); g.arc(0, 0, s * 0.09, 0, TAU); g.fillStyle = rgb(PAL.navy, 1, 1); g.fill(); g.restore();
  };
  W.draw.gearIcon = (g, c, o = {}) => {
    const p = P(...c); if (p[2] < 0.5) return; const s = (o.s || 0.5) * p[3], sat = o.sat ?? 1, T = 8;
    g.save(); g.translate(p[0], p[1]); g.rotate(o.rot || 0); g.beginPath();
    for (let i = 0; i < T * 4; i++) { const a = i / (T * 4) * TAU, r = (i % 4 === 1 || i % 4 === 2) ? s : s * 0.78; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.closePath(); g.fillStyle = rgb(o.col || H('#9BA7C9'), 1, sat); g.fill(); g.lineWidth = s * 0.14; g.lineJoin = 'round'; g.strokeStyle = rgb(PAL.navy, 1, 1); g.stroke();
    g.beginPath(); g.arc(0, 0, s * 0.3, 0, TAU); g.fillStyle = rgb(PAL.navy, 1, 1); g.fill(); g.restore();
  };
  W.draw.drop = (g, x, y, r, o = {}) => {
    g.save(); g.translate(x, y); g.beginPath(); g.moveTo(0, -r * 1.5); g.bezierCurveTo(r * 1.2, -r * 0.2, r * 1.0, r, 0, r); g.bezierCurveTo(-r * 1.0, r, -r * 1.2, -r * 0.2, 0, -r * 1.5); g.closePath();
    g.fillStyle = o.col || '#7FD6FF'; g.fill(); g.lineWidth = Math.max(2, r * 0.22); g.lineJoin = 'round'; g.strokeStyle = '#23234A'; g.stroke();
    g.beginPath(); g.arc(-r * 0.3, 0.1 * r, r * 0.22, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill(); g.restore();
  };

  // ---------------------------------------------------------------- the stuffed hero (use inside W.hero.override; mutates and returns st)
  //   W.fullHero(st, t, k, o): k 0..1 fullness (belly bulge, squash, green face, sweat drop); o {sweat (true), tint (0.38)}
  W.fullHero = (st, t, k, o = {}) => {
    if (k <= 0.001) return st;
    const peg = W.hero.peg, prev = st.over, tint = o.tint ?? 0.38;
    st.q = (st.q || 1) * (1 - 0.12 * k); st.eyes = st.eyes || 'sad'; st.mouth = st.mouth === 'smile' || !st.mouth ? 'wavy' : st.mouth;
    const sn = Object.assign({}, st);
    st.over = g => {
      if (prev) prev(g);
      const d = W.pegDims(Object.assign({}, sn, { y: 0 }), peg), by = sn.y + d.r + d.h * 0.42, bc = W.local(sn, 0, by - sn.y, d.r * 0.62), rad = d.r * (0.5 + 0.5 * k) * 1.0;
      sph(g, bc, rad, W.hero.peg.body || H('#FF5A5F'), 1, true);
      const hc = W.local(sn, 0, d.head - sn.y, d.rh * 0.5), hp = P(...hc);
      if (hp[2] > 0.5 && tint > 0) { const R0 = d.rh * hp[3], cy = hp[1] + 0.28 * R0, rg = g.createRadialGradient(hp[0], cy, 0, hp[0], cy, 0.95 * R0); rg.addColorStop(0, `rgba(110,215,120,${(tint * k).toFixed(3)})`); rg.addColorStop(0.7, `rgba(110,215,120,${(0.8 * tint * k).toFixed(3)})`); rg.addColorStop(1, 'rgba(110,215,120,0)'); g.save(); g.fillStyle = rg; g.beginPath(); g.ellipse(hp[0], cy, 0.95 * R0, 0.78 * R0, 0, 0, TAU); g.fill(); g.restore(); }
      if (o.sweat !== false) { const u = ((t * 1.4) % 1), dp = P(hc[0] + d.rh * 0.95, hc[1] + d.rh * 0.65 - u * d.rh * 1.2, hc[2]); if (dp[2] > 0.5) W.draw.drop(g, dp[0], dp[1], 0.11 * d.rh * 2.4 * dp[3] * (1 - 0.6 * u * u) * k, {}); }
    };
    return st;
  };

  // ---------------------------------------------------------------- buffet state (the tall stack the hero takes from)
  W.buffet = BUF;

});

WORLD.setPiece('buffet', (isl, o, ctx) => {
    const W = ctx.W, H = W.hex;
    const x0 = isl.x + BUF.cx, y0 = isl.y, z0 = isl.z, len = 5.6, zc = isl.z - 0.45;
    BUF.cz = BUF.cz + isl.z; BUF.topY = isl.y + 1.1; BUF.isl = isl;
    const cx = x0, TOP = BUF.topY;
    isl.decor.push({ p: [cx, y0 + 0.6, zc], ground: g => ctx.shadow(g, cx, y0, zc, 2.3, 0.2), draw: g => W.draw.counter(g, [cx, y0, zc], { sx: 0.9, sz: len, h: 1.0 }) });
    const spots = [[-2.2, 'dish', 0], [-1.0, 'dishB', 1], [1.25, 'dishC', 2], [2.2, 'stack3', 3]];
    for (const [dz, kind, k] of spots) {
      const z = zc + dz, b = [cx, TOP, z];
      isl.decor.push({ p: [cx, TOP + 0.3, z], draw: g => {
        if (kind === 'stack3') W.draw.plateStack(g, b, { n: 4, cols: [H('#FFF8EA'), H('#BDE9FF')] });
        else W.draw.dish(g, b, { food: [[H('#FFB13D'), H('#7EE08A'), H('#FF5A5F')], [H('#C8E86A'), H('#FF7A45'), H('#FFD23F')], [H('#FF9FB2'), H('#FFD23F')]][k % 3], col: H('#C9D3E6') }); } });
    }
    // the tall stack (driven by W.buffet.mod)
    isl.decor.push({ p: [cx, TOP + 0.5, BUF.cz], ground: g => ctx.shadow(g, cx, TOP, BUF.cz, 0.5, 0.18), draw: (g, t) => {
      const st = BUF.state(t); W.draw.plateStack(g, [cx, TOP, BUF.cz], { n: st.n, wob: st.wob, sway: st.phase, step: BUF.step, th: BUF.th, r: BUF.r }); } });
  });
