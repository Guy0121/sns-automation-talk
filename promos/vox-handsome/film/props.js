// vox-handsome — film-only props (WORLD.extend, API.md §Extending). Loaded after config.js, before the scenes; every scene may use them.
// Index (details in DESIGN.md §Props):
//   W.LOOK.handsome / average / plain     peg looks (W.peg(Object.assign({ s: 1 }, W.LOOK.handsome))) — the same three faces as the portraits
//   W.draw.face2d(g, kind, o)             2D face in a 100 x 125 box (kind 'good' | 'avg' | 'plain'); used by portrait
//   W.draw.portrait(g, centre, o)         framed portrait / photo card in 3D (w h yaw pitch roll flip kind frame back depth mat polaroid sheen sat t)
//   W.draw.icon2d(g, kind, x, y, r, o)    flat icon: heart ring case star smile house (o.l light, o.sat)
//   W.draw.icon3d(g, kind, centre, o)     chunky extruded icon facing the camera (o.s: 1 ≈ 1 world unit tall)
//   W.draw.briefcase(g, base, o)          3D briefcase (s yaw col sat)
//   W.draw.crown(g, centre, o)            chunky gold crown facing the camera (s)
//   W.draw.sign(g, hand, o)               guess sign on a stick held at a world point (k scale, icon, col, s, tilt)
//   W.draw.halo(g, centre, o)             golden halo ring lying flat (r th a glow)
//   W.draw.cloudDark(g, centre, o)        small dark rain cloud (s t rain a)
//   W.draw.magnifier(g, centre, o)        magnifying glass (r ang handle col inner(g, cx, cy, rPx))
//   W.heartEyes(g, peg, st, k)            heart-shaped eyes over a peg (call from st.over)
//   W.topKnot(g, peg, st, o)              the handsome look's bun on top of the head (call from st.over)
//   W.drawPegPour(g, peg, st, yLevel, o)  a peg whose part above world height yLevel is gold (light pouring down)
//   W.petals(o)                           blossom petals drifting down around a (moving) point
WORLD.extend((W, S, FILM, ISO) => {
  const { P, rgb, hex: H, E, clamp, lerp } = W;
  const { facing, poly, pathPts, heartPath, shadeOf, norm, circlePts, projPoly, CS } = ISO;
  const TAU = Math.PI * 2, D2R = Math.PI / 180;

  // ------------------------------------------------------------------ the three looks (pegs and portraits share them)
  W.LOOK = {
    handsome: { body: H('#5CC8FF'), skin: H('#FFE3CC'), hair: H('#8A4B2A'), style: 1, ph: 0.8 },   // + W.topKnot (the bun of the portraits)
    average: { body: H('#FFC23D'), skin: H('#FFD7B8'), hair: H('#3A2E2A'), style: 1, ph: 0.6 },
    plain: { body: H('#B9BED8'), skin: H('#F3D3BC'), hair: H('#5A5468'), style: 3, cap: H('#8E93B5'), ph: 0.2 },
  };
  const FACE = {
    good: { bg: '#BFE9FF', body: '#5CC8FF', skin: '#FFE3CC', hair: '#8A4B2A', style: 'bun' },
    avg: { bg: '#FFF1C9', body: '#FFC23D', skin: '#FFD7B8', hair: '#3A2E2A', style: 'bowl' },
    plain: { bg: '#E6E4EF', body: '#B9BED8', skin: '#F3D3BC', hair: '#5A5468', style: 'cap', cap: '#8E93B5' },
  };
  const star4 = (g, x, y, r, rot, fill) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = rot + i * Math.PI / 4, rr = i % 2 ? r * 0.3 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = fill; g.fill(); };

  // ------------------------------------------------------------------ 2D face (100 x 125 box; o {sat, t, hpx (box height actually shown)})
  W.draw.face2d = (g, kind, o = {}) => {
    const F = FACE[kind] || FACE.avg, sat = o.sat ?? 1, t = o.t || 0, c = (hx, l = 1, a = 1) => rgb(H(hx), l, sat, a), hb = Math.max(125, o.hpx || 125);
    g.fillStyle = c(F.bg); g.fillRect(-2, -2, 104, hb + 4);
    if (kind === 'good') { const rg = g.createRadialGradient(50, 54, 4, 50, 54, 66); rg.addColorStop(0, 'rgba(255,255,255,0.85)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(-2, -2, 104, hb + 4); }
    g.beginPath(); g.ellipse(50, 130, 42, 34, 0, Math.PI, TAU); g.fillStyle = c(F.body, 0.9); g.fill();
    g.beginPath(); g.ellipse(46, 126, 32, 24, 0, Math.PI, TAU); g.fillStyle = c(F.body, 1.06); g.fill();
    if (F.style === 'bun') { g.beginPath(); g.arc(50, 31, 12.5, 0, TAU); g.fillStyle = c(F.hair); g.fill(); }
    g.beginPath(); g.arc(50, 63, 27, 0, TAU); g.fillStyle = c(F.skin, 0.88); g.fill();
    g.beginPath(); g.arc(48, 61, 25.6, 0, TAU); g.fillStyle = c(F.skin, 1.03); g.fill();
    g.save(); g.beginPath(); g.arc(50, 63, 27.6, 0, TAU); g.clip();
    if (F.style === 'bun') { g.fillStyle = c(F.hair); g.beginPath(); g.ellipse(50, 41, 31, 18, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(33, 50, 11, 8, -0.7, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(44, 39, 12, 4, -0.3, 0, TAU); g.fillStyle = c(F.hair, 1.25); g.fill(); }
    else if (F.style === 'bowl') { g.beginPath(); g.ellipse(50, 40, 31, 19, 0, 0, TAU); g.fillStyle = c(F.hair); g.fill(); }
    else { g.beginPath(); g.ellipse(50, 42, 31, 17, 0, 0, TAU); g.fillStyle = c(F.cap); g.fill(); }
    g.restore();
    if (F.style === 'cap') { g.beginPath(); g.ellipse(60, 51, 22, 5, -0.06, 0, TAU); g.fillStyle = c(F.cap, 0.82); g.fill(); }
    const navy = c('#23234A');
    for (const ex of [39, 61]) {
      if (kind === 'good') { g.beginPath(); g.ellipse(ex, 65, 4.3, 5.8, 0, 0, TAU); g.fillStyle = navy; g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + 1.4, 62.8, 2.0, 0, TAU); g.fill(); g.beginPath(); g.arc(ex - 1.3, 67.6, 0.95, 0, TAU); g.fill();
        g.strokeStyle = navy; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex + (ex < 50 ? -3.6 : 3.6), 60.5); g.lineTo(ex + (ex < 50 ? -6 : 6), 58.6); g.stroke(); }
      else if (kind === 'avg') { g.beginPath(); g.ellipse(ex, 65, 2.9, 3.9, 0, 0, TAU); g.fillStyle = navy; g.fill(); g.beginPath(); g.arc(ex + 0.9, 63.7, 1.0, 0, TAU); g.fillStyle = '#fff'; g.fill(); }
      else { g.beginPath(); g.ellipse(ex, 66, 2.1, 2.5, 0, 0, TAU); g.fillStyle = navy; g.fill(); }
    }
    if (kind !== 'plain') for (const ex of [32, 68]) { g.beginPath(); g.ellipse(ex, 74, 6, 3.4, 0, 0, TAU); g.fillStyle = c('#FF7FA8', 1, kind === 'good' ? 0.6 : 0.32); g.fill(); }
    g.strokeStyle = navy; g.fillStyle = navy; g.lineCap = 'round';
    if (kind === 'good') { g.beginPath(); g.arc(50, 75.5, 6.6, 0.08 * Math.PI, 0.92 * Math.PI); g.closePath(); g.fill(); g.beginPath(); g.ellipse(50, 80, 3.2, 1.5, 0, 0, TAU); g.fillStyle = c('#FF8A9A'); g.fill(); }
    else if (kind === 'avg') { g.lineWidth = 2.2; g.beginPath(); g.arc(50, 74, 5, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke(); }
    else { g.lineWidth = 2.2; g.beginPath(); g.moveTo(45.5, 79); g.lineTo(54.5, 79); g.stroke(); }
    if (kind === 'good' && o.twinkle !== false) { const tw = k => 0.72 + 0.28 * Math.sin(W.lp(t, 1.6) + k * 2.1);
      star4(g, 82, 22, 9 * tw(0), 0, 'rgba(255,255,255,0.97)'); star4(g, 18, 36, 6 * tw(1), 0.3, 'rgba(255,246,190,0.97)'); star4(g, 86, 76, 5 * tw(2), 0.1, 'rgba(255,255,255,0.92)'); }
  };

  // ------------------------------------------------------------------ framed portrait / photo card (a thin plate with a face on its front)
  // c centre; o {w (1.3), h (1.62), yaw (deg; the side it faces), pitch, roll, flip (deg spin about its own vertical axis), kind, frame '#hex',
  //   back '#hex', depth (0.06), mat (border, fraction of w, 0.09), polaroid (wider bottom border), sheen (0..1 sweep of a light band), sat, t}
  W.draw.portrait = (g, c, o = {}) => {
    const yaw = ((o.yaw || 0) + (o.flip || 0)) * D2R, pit = (o.pitch || 0) * D2R, rol = (o.roll || 0) * D2R, w = o.w || 1.3, h = o.h || 1.62, sat = o.sat ?? 1;
    let ax = [Math.cos(yaw), 0, -Math.sin(yaw)], ay = [0, 1, 0], az = [Math.sin(yaw), 0, Math.cos(yaw)];
    const rot = (a, b, ang) => [a.map((x, i) => x * Math.cos(ang) + b[i] * Math.sin(ang)), b.map((x, i) => x * Math.cos(ang) - a[i] * Math.sin(ang))];
    [ay, az] = rot(ay, az, pit); [ax, ay] = rot(ax, ay, rol);
    const dep = o.depth ?? 0.06;
    const K = (a, b, d = 0) => [c[0] + ax[0] * a * w / 2 + ay[0] * b * h / 2 + az[0] * d, c[1] + ax[1] * a * w / 2 + ay[1] * b * h / 2 + az[1] * d, c[2] + ax[2] * a * w / 2 + ay[2] * b * h / 2 + az[2] * d];
    const front = facing(az, c), sg = front ? 1 : -1, fr = H(o.frame || '#FFF6E6'), n = front ? az : az.map(x => -x);
    poly(g, [K(-1, -1, -sg * dep), K(1, -1, -sg * dep), K(1, 1, -sg * dep), K(-1, 1, -sg * dep)], rgb(fr, 0.6, sat), true);
    const sides = [[[-1, 1], [1, 1], ay], [[1, -1], [-1, -1], ay.map(x => -x)], [[-1, -1], [-1, 1], ax.map(x => -x)], [[1, 1], [1, -1], ax]];
    for (const [p0, p1, nn] of sides) { const cc = K((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 0);
      if (facing(nn, cc)) poly(g, [K(p0[0], p0[1], -dep), K(p1[0], p1[1], -dep), K(p1[0], p1[1], dep), K(p0[0], p0[1], dep)], rgb(fr, shadeOf(nn) * 0.86, sat), true); }
    const sp = poly(g, [K(-1, -1, sg * dep), K(1, -1, sg * dep), K(1, 1, sg * dep), K(-1, 1, sg * dep)], rgb(front ? fr : H(o.back || '#E9E2FF'), shadeOf(n), sat), true);
    if (!sp) return;
    if (!front) {   // the back: a soft pattern of dots so the flip reads
      const p = P(...c); g.fillStyle = rgb(H('#CFC6F5'), 1, sat); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const q = P(...K(i * 0.45, j * 0.45, -dep * 1.02)); g.beginPath(); g.arc(q[0], q[1], 0.06 * p[3], 0, TAU); g.fill(); }
      return; }
    const bw = w * (o.mat ?? 0.09), bt = bw, bb = o.polaroid ? h * 0.2 : bw;
    const ia = 1 - 2 * bw / w, yT = 1 - 2 * bt / h, yB = -(1 - 2 * bb / h);
    const tl = P(...K(-ia, yT, dep)), tr = P(...K(ia, yT, dep)), br = P(...K(ia, yB, dep)), bl = P(...K(-ia, yB, dep));
    const hpx = 100 * (h - bt - bb) / (w - 2 * bw);
    g.save(); pathPts(g, [tl, tr, br, bl]); g.clip();
    W.faceT(g, tl, tr, bl, 100, hpx);
    W.draw.face2d(g, o.kind || 'avg', { sat, t: o.t, hpx });
    if (o.sheen > 0 && o.sheen < 1) { const x = -40 + o.sheen * 180; g.beginPath(); g.moveTo(x, -5); g.lineTo(x + 22, -5); g.lineTo(x - 18, hpx + 5); g.lineTo(x - 40, hpx + 5); g.closePath(); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fill(); }
    g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.lineWidth = Math.max(1, 0.012 * P(...c)[3]); g.strokeStyle = rgb(fr, 0.8, sat); pathPts(g, [tl, tr, br, bl]); g.stroke();
  };

  // ------------------------------------------------------------------ flat icons (x, y centre px, r radius px; o {l light, sat})
  W.draw.icon2d = (g, kind, x, y, r, o = {}) => {
    const sat = o.sat ?? 1, l = o.l ?? 1, c = (hx, k = 1) => rgb(H(hx), l * k, sat), hi = l > 0.95;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    if (kind === 'heart') { heartPath(g, x, y + r * 0.12, r * 1.8); g.fillStyle = c('#FF4F7A'); g.fill();
      if (hi) { g.beginPath(); g.ellipse(x - r * 0.42, y - r * 0.34, r * 0.2, r * 0.12, -0.6, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fill(); } }
    else if (kind === 'ring') { g.lineWidth = r * 0.3; g.strokeStyle = c('#F2B52C'); g.beginPath(); g.arc(x, y + r * 0.3, r * 0.55, 0, TAU); g.stroke();
      if (hi) { g.lineWidth = r * 0.1; g.strokeStyle = c('#FFE89A'); g.beginPath(); g.arc(x, y + r * 0.3, r * 0.58, Math.PI * 1.08, Math.PI * 1.55); g.stroke(); }
      g.beginPath(); g.moveTo(x - r * 0.4, y - r * 0.4); g.lineTo(x - r * 0.2, y - r * 0.64); g.lineTo(x + r * 0.2, y - r * 0.64); g.lineTo(x + r * 0.4, y - r * 0.4); g.lineTo(x, y - r * 0.08); g.closePath();
      g.fillStyle = c('#7FDBFF'); g.fill(); if (hi) { g.beginPath(); g.moveTo(x - r * 0.4, y - r * 0.4); g.lineTo(x - r * 0.2, y - r * 0.64); g.lineTo(x + r * 0.2, y - r * 0.64); g.lineTo(x + r * 0.4, y - r * 0.4); g.closePath(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fill(); } }
    else if (kind === 'case') { g.lineWidth = r * 0.17; g.strokeStyle = c('#6E4126'); g.beginPath(); g.moveTo(x - r * 0.3, y - r * 0.36); g.lineTo(x - r * 0.3, y - r * 0.6); g.lineTo(x + r * 0.3, y - r * 0.6); g.lineTo(x + r * 0.3, y - r * 0.36); g.stroke();
      g.beginPath(); g.roundRect(x - r * 0.9, y - r * 0.4, r * 1.8, r * 1.1, r * 0.16); g.fillStyle = c('#B5764A'); g.fill();
      g.fillStyle = c('#9A5F38'); g.fillRect(x - r * 0.9, y - r * 0.02, r * 1.8, r * 0.12);
      g.beginPath(); g.roundRect(x - r * 0.15, y - r * 0.1, r * 0.3, r * 0.26, r * 0.05); g.fillStyle = c('#FFD23F'); g.fill(); }
    else if (kind === 'star') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r * 0.95; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = c('#FFC83D'); g.fill(); }
    else if (kind === 'smile') { g.beginPath(); g.arc(x, y, r * 0.86, 0, TAU); g.fillStyle = c('#FFD23F'); g.fill(); g.fillStyle = c('#23234A'); g.strokeStyle = c('#23234A');
      for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(x + sd * r * 0.3, y - r * 0.18, r * 0.09, r * 0.14, 0, 0, TAU); g.fill(); }
      g.lineWidth = r * 0.12; g.beginPath(); g.arc(x, y + r * 0.02, r * 0.42, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
    else if (kind === 'house') { g.fillStyle = c('#FFF3DE'); g.fillRect(x - r * 0.62, y - r * 0.1, r * 1.24, r * 0.82); g.beginPath(); g.moveTo(x - r * 0.85, y - r * 0.05); g.lineTo(x, y - r * 0.82); g.lineTo(x + r * 0.85, y - r * 0.05); g.closePath(); g.fillStyle = c('#FF5A5F'); g.fill();
      g.fillStyle = c('#C48A64'); g.fillRect(x - r * 0.14, y + r * 0.28, r * 0.28, r * 0.44); }
    g.restore();
  };
  // chunky icon facing the camera: c centre (world), o {s (1 ≈ 1 unit tall), sat, glow (0..1)}
  W.draw.icon3d = (g, kind, c, o = {}) => {
    const p = P(...c); if (p[2] < 0.5) return; const r = 0.5 * (o.s || 1) * p[3], L2 = ISO.C.L2, N = 5, dz = kind === 'ring' ? 0.022 : 0.045;
    if (o.glow > 0.01) W.glowAt(g, p, r * 2.2, '255,230,140', 0.6 * o.glow);
    for (let i = N; i >= 1; i--) W.draw.icon2d(g, kind, p[0] - L2[0] * dz * r * i, p[1] - L2[1] * dz * r * i + 0.6 * dz * r * i, r, { l: 0.68 + 0.05 * (N - i) / N, sat: o.sat });
    W.draw.icon2d(g, kind, p[0], p[1], r, { sat: o.sat });
  };
  // 3D briefcase: base = floor point (bottom centre), o {s, yaw (deg), col, sat}
  W.draw.briefcase = (g, base, o = {}) => {
    const s = o.s || 1, yaw = o.yaw || 0, sat = o.sat ?? 1, fr = W.frameOf(base, yaw), col = o.col ? H(o.col) : H('#B5764A');
    W.draw.box(g, base, { sx: 1.0 * s, sy: 0.66 * s, sz: 0.36 * s, yaw, col, sat });
    W.draw.box(g, fr.at(0, 0.005, 0.3 * s), { sx: 1.02 * s, sy: 0.07 * s, sz: 0.37 * s, yaw, col: H('#8E5733'), sat });
    for (const u of [-0.24, 0.24]) W.draw.box(g, fr.at(u * s, 0, 0.66 * s), { sx: 0.07 * s, sy: 0.16 * s, sz: 0.09 * s, yaw, col: H('#6E4126'), sat });
    W.draw.box(g, fr.at(0, 0, 0.8 * s), { sx: 0.55 * s, sy: 0.07 * s, sz: 0.1 * s, yaw, col: H('#6E4126'), sat });
    W.draw.box(g, fr.at(0, 0.185 * s, 0.4 * s), { sx: 0.16 * s, sy: 0.12 * s, sz: 0.03 * s, yaw, col: W.PAL.gold, sat });
  };
  // crown facing the camera: c centre, o {s, sat}
  W.draw.crown = (g, c, o = {}) => {
    const p = P(...c); if (p[2] < 0.5) return; const r = 0.5 * (o.s || 1) * p[3], L2 = ISO.C.L2, sat = o.sat ?? 1;
    const path = (x, y) => { g.beginPath(); g.moveTo(x - r * 0.9, y + r * 0.5); g.lineTo(x - r * 0.95, y - r * 0.45); g.lineTo(x - r * 0.45, y - r * 0.05); g.lineTo(x, y - r * 0.7);
      g.lineTo(x + r * 0.45, y - r * 0.05); g.lineTo(x + r * 0.95, y - r * 0.45); g.lineTo(x + r * 0.9, y + r * 0.5); g.closePath(); };
    for (let i = 6; i >= 1; i--) { path(p[0] - L2[0] * 0.07 * r * i, p[1] - L2[1] * 0.07 * r * i + 0.05 * r * i); g.fillStyle = rgb(W.PAL.goldDeep, 0.85 + 0.03 * (6 - i), sat); g.fill(); }
    path(p[0], p[1]); g.fillStyle = rgb(W.PAL.gold, 1.05, sat); g.fill();
    g.fillStyle = rgb(W.PAL.goldDeep, 1, sat); g.fillRect(p[0] - r * 0.9, p[1] + r * 0.22, r * 1.8, r * 0.14);
    for (const [dx, col] of [[-0.5, '#FF5A7A'], [0, '#5CC8FF'], [0.5, '#2FC79B']]) { g.beginPath(); g.arc(p[0] + dx * r, p[1] + r * 0.29, r * 0.11, 0, TAU); g.fillStyle = rgb(H(col), 1, sat); g.fill(); }
    for (const dx of [-0.95, 0, 0.95]) { g.beginPath(); g.arc(p[0] + dx * r, p[1] - (dx ? 0.5 : 0.75) * r, r * 0.12, 0, TAU); g.fillStyle = rgb(W.PAL.goldHi || W.PAL.gold, 1.1, sat); g.fill(); }
  };
  // a guess sign held up on a stick: hand = world point; o {k (0..1 scale), icon, col ('#hex' border), s (board size, world, 0.62), tilt (rad), sat}
  W.draw.sign = (g, hand, o = {}) => {
    const k = o.k ?? 1; if (k < 0.02) return; const ph = P(...hand); if (ph[2] < 0.5) return;
    const sat = o.sat ?? 1, top = P(hand[0], hand[1] + 0.5 * k, hand[2]), half = (o.s || 0.62) * k * ph[3] / 2;
    g.save(); g.lineCap = 'round';
    g.strokeStyle = rgb(H('#C48A64'), 1, sat); g.lineWidth = Math.max(2, 0.045 * ph[3]); g.beginPath(); g.moveTo(ph[0], ph[1]); g.lineTo(top[0], top[1]); g.stroke();
    g.translate(top[0], top[1] - half * 0.92); g.rotate(o.tilt || 0);
    g.beginPath(); g.roundRect(-half + half * 0.08, -half + half * 0.14, half * 2, half * 2, half * 0.28); g.fillStyle = 'rgba(35,35,74,0.22)'; g.fill();
    g.beginPath(); g.roundRect(-half, -half, half * 2, half * 2, half * 0.28); g.fillStyle = rgb(H('#FFFFFF'), 1, sat); g.fill();
    g.lineWidth = half * 0.15; g.strokeStyle = rgb(H(o.col || '#23234A'), 1, sat); g.stroke();
    W.draw.icon2d(g, o.icon || 'heart', 0, half * 0.04, half * 0.62, { sat });
    g.restore();
  };

  // ------------------------------------------------------------------ halo, dark cloud, magnifier
  // golden halo lying flat: c centre, o {r (0.42), th (line width, world, 0.09), a (alpha), glow (0..1)}
  W.draw.halo = (g, c, o = {}) => {
    const r = o.r || 0.42, a = o.a ?? 1; if (a < 0.01) return;
    const pts = circlePts(c[0], c[1], c[2], r, 32), sp = projPoly(pts); if (sp.length < 3) return;
    const pc = P(...c), lw = (o.th || 0.09) * pc[3];
    if (o.glow > 0.01) W.glowAt(g, pc, r * 2.8 * pc[3], '255,226,110', 0.6 * o.glow * a);
    g.save(); g.globalAlpha = clamp(a); g.lineJoin = 'round'; g.lineCap = 'round';
    pathPts(g, sp); g.lineWidth = lw * 1.55; g.strokeStyle = rgb(W.PAL.goldDeep, 1, 1); g.stroke();
    pathPts(g, sp); g.lineWidth = lw; g.strokeStyle = rgb(W.PAL.gold, 1.1, 1); g.stroke();
    const zc = CS(...c)[2]; g.lineWidth = lw * 0.35; g.strokeStyle = 'rgba(255,252,225,0.95)'; g.beginPath(); let on = false;
    for (let i = 0; i <= pts.length; i++) { const q = pts[i % pts.length], s2 = sp[i % sp.length]; if (CS(...q)[2] < zc) { on ? g.lineTo(s2[0], s2[1] - lw * 0.2) : g.moveTo(s2[0], s2[1] - lw * 0.2); on = true; } else on = false; }
    g.stroke(); g.restore();
  };
  // small dark rain cloud: c centre, o {s (1), t, rain (0..1), a (alpha), col '#hex'}
  W.draw.cloudDark = (g, c, o = {}) => {
    const s = o.s || 1, a = o.a ?? 1; if (a < 0.01) return; const p = P(...c); if (p[2] < 0.5) return; const k = p[3] * s, t = o.t || 0, col = H(o.col || '#6E7393');
    g.save(); g.globalAlpha = clamp(a);
    if (o.rain > 0.01) { g.strokeStyle = 'rgba(120,170,255,0.85)'; g.lineWidth = Math.max(1.5, 0.035 * k); g.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const u = ((t * 1.7 + i * 0.37) % 1), x = p[0] + (i - 3) * 0.17 * k, y = p[1] + (0.2 + u * 0.9) * k; g.globalAlpha = clamp(a * o.rain * (1 - u)); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 0.03 * k, y + 0.16 * k); g.stroke(); }
      g.globalAlpha = clamp(a); }
    for (const [dx, dy, rr] of [[-0.42, 0.06, 0.3], [0.42, 0.08, 0.28], [-0.12, -0.12, 0.38], [0.2, -0.05, 0.33], [0, 0.12, 0.3]]) ISO.toonSphere(g, [p[0] + dx * k, p[1] + dy * k], rr * k, col, 1, false);
    g.restore();
  };
  // magnifying glass: c lens centre (world); o {r (0.55 world), ang (screen rad of the handle, default down-right), col '#hex' rim, inner(g, cx, cy, rPx) draws inside the lens}
  W.draw.magnifier = (g, c, o = {}) => {
    const p = P(...c); if (p[2] < 0.5) return; const R = (o.r || 0.55) * p[3], ang = o.ang ?? 0.8, col = H(o.col || '#FF5A5F');
    g.save(); g.lineCap = 'round';
    const hx = p[0] + Math.cos(ang) * R, hy = p[1] + Math.sin(ang) * R;
    g.strokeStyle = rgb(H('#23234A'), 1, 1); g.lineWidth = R * 0.36; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.cos(ang) * R * 1.1, hy + Math.sin(ang) * R * 1.1); g.stroke();
    g.beginPath(); g.arc(p[0], p[1], R, 0, TAU); g.fillStyle = 'rgba(225,245,255,0.55)'; g.fill();
    if (o.inner) { g.save(); g.beginPath(); g.arc(p[0], p[1], R * 0.94, 0, TAU); g.clip(); o.inner(g, p[0], p[1], R); g.restore(); }
    g.beginPath(); g.ellipse(p[0] - R * 0.38, p[1] - R * 0.4, R * 0.26, R * 0.12, -0.75, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fill();
    g.beginPath(); g.arc(p[0], p[1], R, 0, TAU); g.lineWidth = R * 0.2; g.strokeStyle = rgb(col, 1, 1); g.stroke();
    g.lineWidth = R * 0.06; g.strokeStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(p[0], p[1], R * 1.02, Math.PI * 1.05, Math.PI * 1.45); g.stroke();
    g.restore();
  };

  // ------------------------------------------------------------------ peg helpers
  // heart-shaped eyes over a peg (draw from st.over after the peg): k 0..1 scale
  W.heartEyes = (g, peg, st, k = 1) => {
    if (k < 0.02) return; const d = W.pegDims(st, peg), ln = st.lean || [0, 0], yaw = st.yaw || 0, hx = st.x + ln[0], hz = st.z + ln[1];
    for (const sd of [-1, 1]) {
      const ea = yaw + sd * 0.4, ex = Math.sin(ea), ez = Math.cos(ea), ey = 0.06 - (st.eyeDrop || 0) + (st.look || 0);
      const wp = [hx + ex * d.rh * 0.97, d.head + d.rh * ey, hz + ez * d.rh * 0.97]; if (!facing(norm([ex, ey, ez]), wp)) continue;
      const p = P(...wp), sz = d.rh * 0.44 * p[3] * k;
      heartPath(g, p[0], p[1] + sz * 0.08, sz); g.fillStyle = rgb(H('#FF3F6C'), 1, 1); g.fill();
      g.lineWidth = Math.max(1, sz * 0.09); g.strokeStyle = rgb(H('#B8173F'), 1, 1); g.stroke();
      g.beginPath(); g.ellipse(p[0] - sz * 0.2, p[1] - sz * 0.12, sz * 0.1, sz * 0.06, -0.6, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill();
    }
  };
  // the handsome look's top knot (the bun of the portraits): draw from st.over after the peg; o {col: [r,g,b] override}
  W.topKnot = (g, peg, st, o = {}) => {
    const d = W.pegDims(st, peg), ln = st.lean || [0, 0], yaw = st.yaw || 0, c = [st.x + ln[0] - Math.sin(yaw) * d.rh * 0.3, d.head + d.rh * 1.0, st.z + ln[1] - Math.cos(yaw) * d.rh * 0.3];
    const p = P(...c); if (p[2] < 0.5) return; ISO.toonSphere(g, p, d.rh * 0.42 * p[3], o.col || peg.hair, st.sat ?? 1);
  };
  // a peg whose part above world height yLevel is "gold" (o {col '#hex' body, tint 0..1 head tint, glow 0..1})
  W.drawPegPour = (g, peg, st, yLevel, o = {}) => {
    W.drawPeg(g, peg, st);
    const p0 = P(st.x, yLevel, st.z); if (p0[2] < 0.5) return;
    const gold = H(o.col || '#FFC93D'), tint = o.tint ?? 0.35;
    g.save(); g.beginPath(); g.rect(-50, -50, 1180, p0[1] + 50); g.clip();
    W.drawPeg(g, Object.assign({}, peg, { skin: W.lerpC(peg.skin, gold, tint * 0.6), hair: W.lerpC(peg.hair, gold, tint) }), Object.assign({}, st, { body: gold, glow: Math.max(st.glow || 0, o.glow || 0) }));
    g.restore();
  };
  // blossom petals drifting down around a (moving) point: o {a, b, at: [x,y,z] | t => pt, n (14), r (1.2), h (2.6), fall (1.7 s), seed, isl, col: ['#hex']}
  W.petals = (o) => {
    const r = S.rng(o.seed || 77), n = o.n || 14, cols = (o.col || ['#FFB3D1', '#FF8CC6', '#FFD6E8', '#FFF0F6']).map(H), R0 = o.r || 1.2;
    const ps = Array.from({ length: n }, (_, i) => ({ dx: (r() - 0.5) * 2 * R0, dz: (r() - 0.5) * 1.2 * R0, ph: r(), sp: (o.fall || 1.7) * (0.8 + 0.4 * r()), sw: 0.12 + r() * 0.2, rot: r() * TAU, c: cols[i % cols.length], sz: 0.06 + 0.045 * r() }));
    return W.add({ a: o.a, b: o.b, isl: o.isl, emit: (t, put) => {
      const base = typeof o.at === 'function' ? o.at(t) : o.at, fade = clamp((t - o.a) / 0.3) * (1 - clamp((t - (o.b - 0.35)) / 0.35));
      if (fade < 0.01) return;
      for (const q of ps) {
        const u = ((t - o.a) / q.sp + q.ph) % 1, pt = [base[0] + q.dx + Math.sin((t - o.a) * 3 + q.ph * 9) * q.sw, base[1] + (o.h || 2.6) * (1 - u), base[2] + q.dz];
        const al = fade * Math.min(1, u * 6, (1 - u) * 5);
        put(pt, g => { const pp = P(...pt); if (pp[2] < 0.5) return; const sz = q.sz * pp[3];
          g.save(); g.translate(pp[0], pp[1]); g.rotate(q.rot + (t - o.a) * 3.2 * (q.ph - 0.5)); g.scale(1, 0.5 + 0.45 * Math.abs(Math.cos((t - o.a) * 4.4 + q.ph * 7)));
          g.beginPath(); g.ellipse(0, 0, sz, sz * 0.62, 0, 0, TAU); g.fillStyle = rgb(q.c, 1, 1, al); g.fill(); g.restore(); });
      } } });
  };
});
