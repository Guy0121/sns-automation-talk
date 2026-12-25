// vox-gift — film-only props and set pieces. Loaded after config.js, before the scenes. (Never edit the shared engine for one film.)
//
//   W.draw.gift(g, base, o)      wrapped gift box (base = bottom centre). o {s (1), w/h/d (1 / .8 / 1, × s), yaw (deg), roll, pitch (rad),
//                                col, rib ([r,g,b]), open (0..1 lid flies up), glow (0..1), glint (0..1 position of a shine band, -1 = none), lit (0..1:
//                                how much of the night grade it ignores), sat, bow (true), lean (the open lid ends leaning on its right side)}  -> {top: [x,y,z] top centre, ay}
//   W.GIFTS[k]                   5 looks from plain to gold: {col, rib, s}   (k 0..4)      e.g. W.draw.gift(g, b, {...W.GIFTS[4], yaw: 20})
//   W.draw.cone(g, base, o)      {r, h, n, col, cap (snow colour) , capK (0.4), lit, sat}
//   W.draw.xtree(g, base, t, o)  decorated tree {s, lit}
//   W.draw.snowman(g, base, t, o) {s, yaw}
//   W.draw.cake(g, base, t, o)   birthday cake {s, flame (0..1)}
//   W.draw.clip(g, c, o)         clipboard {s, yaw, pitch, roll, col, rows (3), checks (0..rows, float), sat}
//   W.draw.cloud(g, x, y, r, o)  screen-space thought cloud {a (alpha), tint}
//   W.openPose(t, base, k)       the hero's opening pose (frame 0): proud, both hands up. k 0..1 blend from base -> state
//   W.openBox(t, st)             where the giant gold box sits on him -> {base, roll}
//   W.heroOn(isl, a, b, fn)      the hero AWAY from home: the engine paints W.hero inside the plaza's group (islands in between would cover him), so this
//                                hides the real one in [a, b] and draws his double on island isl. fn(t, base) -> peg state or null (base = idle state)
//   W.warm(st, k)                a peg state that ignores k (0.6) of the night grade (warm faces on the winter plaza)
//   W.heroAt(isl, u, v, h)       feet position helper {x,y,z,floorY,yaw}
// Night: W.sky is registered here (night in line 1, day from line 2, night again from line 8; loop-safe). Snowfall on the plaza too.
WORLD.extend((W, S, FILM, ISO) => {
  const { P, rgb, hex: H, E, clamp, lerp, seg, TAU } = W, PAL = W.PAL, G = ISO.G, D2R = Math.PI / 180, L = S.L, D = S.D;
  const sph = (g, c, r, col, spec = true) => { const p = P(c[0], c[1], c[2]); if (p[2] < 0.5) return; ISO.toonSphere(g, p, r * p[3], col, 1, spec); };
  // draw fn with the night grade reduced (lit objects: 1 = full daylight colours)
  const lit = (k, fn) => { const n = G.night; G.night = n * (1 - (k || 0)); try { fn(); } finally { G.night = n; } };
  W.lit = lit;
  // peg state wrapper: the peg ignores k of the night grade (warm faces at night)
  W.warm = (st, k = 0.6) => { if (!st) return st; const u0 = st.under, o0 = st.over; let n = 0; st.under = g => { n = G.night; G.night = n * (1 - k); if (u0) u0(g); }; st.over = g => { if (o0) o0(g); G.night = n; }; return st; };
  const add = (c, a, k) => [c[0] + a[0] * k, c[1] + a[1] * k, c[2] + a[2] * k];
  const mix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

  W.GIFTS = [
    { col: H('#D2AE86'), rib: H('#FFF3DC'), s: 0.56 }, { col: H('#8FE3C0'), rib: H('#FFFFFF'), s: 0.7 }, { col: H('#74C9FF'), rib: H('#FFF3B0'), s: 0.84 },
    { col: H('#B79CFF'), rib: H('#FFE3F1'), s: 0.98 }, { col: H('#FFC838'), rib: H('#FF5A5F'), s: 1.22, gold: true },
  ];

  W.draw.gift = (g, b, o = {}) => {
    const s = o.s ?? 1; if (s < 0.01) return { top: b, ay: [0, 1, 0] };
    const w = (o.w ?? 1) * s, h = (o.h ?? 0.8) * s, d = (o.d ?? 1) * s, sat = o.sat ?? 1, col = o.col || H('#FFC838'), rib = o.rib || H('#FF5A5F');
    const yaw = (o.yaw || 0) * D2R, ro = o.roll || 0, pi = o.pitch || 0, open = clamp(o.open || 0);
    let ax = [Math.cos(yaw), 0, -Math.sin(yaw)], ay = [0, 1, 0], az = [Math.sin(yaw), 0, Math.cos(yaw)];
    const rot = (a, c, an) => [a.map((v, i) => v * Math.cos(an) + c[i] * Math.sin(an)), c.map((v, i) => v * Math.cos(an) - a[i] * Math.sin(an))];
    [ay, az] = rot(ay, az, pi); [ax, ay] = rot(ax, ay, ro);
    const hb = h * 0.76, hl = h * 0.27;
    lit(o.lit || 0, () => {
      if (o.glow > 0.01) { const c = add(b, ay, h * 0.5), p = P(...c); W.glowAt(g, p, 1.5 * Math.max(w, h) * p[3], '255,214,110', 0.7 * o.glow); }
      const faces = (c, x, y, z, sx, sy, sz) => W.oboxFaces(c, x, y, z, sx, sy, sz).filter(f => ISO.facing(f.n, f.c)).sort((p, q) => ISO.CS(...q.c)[2] - ISO.CS(...p.c)[2]);
      const strip = (f, a0, a1) => [mix(f.pts[0], f.pts[1], a0), mix(f.pts[0], f.pts[1], a1), mix(f.pts[3], f.pts[2], a1), mix(f.pts[3], f.pts[2], a0)];
      const shine = (sp, f) => { if (!(o.glint >= 0 && o.glint <= 1) || !sp) return; const k = o.glint * 1.5 - 0.25; g.save(); ISO.pathPts(g, sp); g.clip();
        ISO.poly(g, [mix(f.pts[0], f.pts[1], k - 0.16), mix(f.pts[0], f.pts[1], k), mix(f.pts[3], f.pts[2], k + 0.22), mix(f.pts[3], f.pts[2], k + 0.06)], 'rgba(255,255,255,0.6)', false); g.restore(); };
      const SH = n => lerp(ISO.shadeOf(n), 1.02, o.lit ? 0.42 : 0.2);
      const body = faces(b, ax, ay, az, w, hb, d);
      for (const f of body) { if (f.k === 0 && !(pi || ro)) continue; if (f.k === 1 && open > 0.02) { ISO.poly(g, f.pts, rgb(H('#7A4A2A'), 0.9, sat), true); continue; }
        const sh = SH(f.n), sp = ISO.poly(g, f.pts, rgb(col, sh * 1.06, sat), true);
        if (f.k !== 0) { ISO.poly(g, strip(f, 0.4, 0.6), rgb(rib, sh * 1.05, sat), false); shine(sp, f); } }
      if (open > 0.02) { const c = add(b, ay, hb), p = P(...c); W.glowAt(g, p, 1.1 * w * p[3], '255,240,170', 0.8 * Math.min(1, open * 2)); }
      // lid (flies up and tips back when open)
      const lo = E.outCubic(open); let lc = add(add(b, ay, hb - 0.02 * s + lo * 1.1 * h), ax, lo * 0.55 * w); if (o.lean) lc = add(add(b, ay, hb * (1 - 0.95 * lo) + 0.5 * h * Math.sin(Math.PI * lo)), ax, lo * 0.72 * w); let lx = ax, ly = ay, lz = az;
      if (lo > 0) [lx, ly] = rot(ax, ay, (o.lean ? -1.25 : -0.9) * lo);
      for (const f of faces(lc, lx, ly, lz, w * 1.1, hl, d * 1.1)) { const sh = SH(f.n), sp = ISO.poly(g, f.pts, rgb(col, sh * 1.12, sat), true);
        ISO.poly(g, strip(f, 0.41, 0.59), rgb(rib, sh * 1.08, sat), false);
        if (f.k === 1) { const q = [f.pts[1], f.pts[2], f.pts[3], f.pts[0]]; ISO.poly(g, strip({ pts: q }, 0.41, 0.59), rgb(rib, sh * 1.08, sat), false); } shine(sp, f); }
      if (o.bow !== false) { const t0 = add(lc, ly, hl), r = 0.13 * Math.min(w, d);
        for (const [sd, up, l] of [[-1, 0.1, 0.3], [1, 0.1, 0.3], [-0.8, 0.2, 0.22], [0.8, 0.2, 0.22]]) { const a = P(...add(t0, ly, r * 0.7)), e = P(...add(add(t0, lx, sd * l * w), ly, r * 0.7 + up * w)); if (a[2] > 0.5) ISO.toonCapsule(g, a, e, r * a[3] * (Math.abs(sd) < 1 ? 0.8 : 1), rib, sat); }
        const kn = P(...add(t0, ly, r)); if (kn[2] > 0.5) ISO.toonSphere(g, kn, r * 1.05 * kn[3], rib.map(v => v * 0.92), sat); }
    });
    return { top: add(b, ay, h), ay };
  };

  // ---------------------------------------------------------------- winter
  W.draw.cone = (g, b, o = {}) => {
    const r = o.r || 1, h = o.h || 1, n = o.n || 12, sat = o.sat ?? 1, ap = [b[0], b[1] + h, b[2]], fs = [];
    for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, p0 = [b[0] + Math.cos(a0) * r, b[1], b[2] + Math.sin(a0) * r], p1 = [b[0] + Math.cos(a1) * r, b[1], b[2] + Math.sin(a1) * r], am = (a0 + a1) / 2;
      const m = Math.hypot(r, h), nn = [Math.cos(am) * h / m, r / m, Math.sin(am) * h / m]; fs.push({ p0, p1, n: nn, c: ISO.centroid([p0, p1, ap]), i }); }
    const vis = fs.filter(f => ISO.facing(f.n, f.c)).sort((x, y) => ISO.CS(...y.c)[2] - ISO.CS(...x.c)[2]);
    for (const f of vis) ISO.poly(g, [f.p0, f.p1, ap], rgb(o.col || H('#2FA77A'), ISO.shadeOf(f.n) * 1.05, sat), true);
    if (o.cap) for (const f of vis) { const k = (o.capK ?? 0.42), j = f.i % 2 ? 0.1 : -0.05, q0 = mix(ap, f.p0, k + j), q1 = mix(ap, f.p1, k + (f.i % 2 ? -0.05 : 0.1)); ISO.poly(g, [q0, q1, ap], rgb(o.cap, ISO.shadeOf(f.n) * 1.05, sat), true); }
  };
  const BAUB = [H('#FF5A5F'), H('#FFD23F'), H('#5CC8FF'), H('#FF8FC4'), H('#FFFFFF')];
  W.draw.xtree = (g, b, t, o = {}) => {
    const s = o.s || 1; const gp = P(b[0], b[1] + 2.4 * s, b[2]); W.glowAt(g, gp, 3.2 * s * gp[3], '255,214,130', 0.3 * G.night);
    lit(o.lit ?? 0.35, () => {
      W.draw.cyl(g, b, { r: 0.26 * s, h: 0.7 * s, n: 10, col: H('#9A6240') });
      const T = [[0.5, 1.75, 1.9], [1.5, 1.4, 1.7], [2.45, 1.05, 1.5], [3.3, 0.7, 1.3]];
      T.forEach(([y, r, h], k) => { W.draw.cone(g, [b[0], b[1] + y * s, b[2]], { r: r * s, h: h * s, n: 14, col: k % 2 ? H('#38B889') : H('#2FA77A'), cap: H('#F4FAFF'), capK: 0.3 });
        const N = 9 - k; for (let i = 0; i < N; i++) { const a = (i + 0.5 * (k % 2)) / N * TAU + 0.35, c = [b[0] + Math.cos(a) * r * 0.97 * s, b[1] + (y + 0.06) * s, b[2] + Math.sin(a) * r * 0.97 * s];
          if (!ISO.facing([Math.cos(a), 0.15, Math.sin(a)], c)) continue; const on = 0.5 + 0.5 * Math.sin(W.lp(t, 0.9) + i * 2.1 + k), col = BAUB[(i + k) % 5], p = P(...c);
          const gn = G.night; W.glowAt(g, p, 0.42 * s * p[3], col.join(','), (0.2 + 0.7 * on) * Math.min(1, gn * 2)); lit(0.6, () => sph(g, c, 0.115 * s, col)); } });
      const sp = P(b[0], b[1] + 4.72 * s, b[2]); W.glowAt(g, sp, 1.3 * s * sp[3], '255,232,140', 0.35 + 0.5 * G.night);
      W.draw.star(g, sp[0], sp[1], 0.38 * s * sp[3], 0.12 * Math.sin(W.lp(t, 0.5)), '#FFD94A', '#23234A', Math.max(2, 0.045 * s * sp[3]));
    });
  };
  W.draw.snowman = (g, b, t, o = {}) => {
    const s = o.s || 1, yaw = (o.yaw || 0) * D2R, f = [Math.sin(yaw), 0, Math.cos(yaw)], r = [Math.cos(yaw), 0, -Math.sin(yaw)], sn = H('#F4F9FF');
    const at = (u, h, v) => [b[0] + r[0] * u * s + f[0] * v * s, b[1] + h * s, b[2] + r[2] * u * s + f[2] * v * s];
    sph(g, at(0, 0.5, 0), 0.58 * s, sn); const c = at(0, 1.3, 0); sph(g, c, 0.42 * s, sn);
    const a = P(...at(-0.3, 0.98, 0.18)), e = P(...at(0.3, 0.98, 0.18)); ISO.toonCapsule(g, a, e, 0.09 * s * a[3], H('#FF5A5F'), 1);
    for (const sd of [-1, 1]) { const p = P(...at(0.14 * sd, 1.4, 0.38)); g.beginPath(); g.arc(p[0], p[1], 0.045 * s * p[3], 0, TAU); g.fillStyle = '#23234A'; g.fill(); }
    const n0 = P(...at(0, 1.29, 0.4)), n1 = P(...at(0.1, 1.27, 0.72)); ISO.toonCapsule(g, n0, n1, 0.045 * s * n0[3], H('#FF9F45'), 1);
    W.draw.cyl(g, at(0, 1.62, 0), { r: 0.3 * s, h: 0.05 * s, n: 12, col: PAL.navy }); W.draw.cyl(g, at(0, 1.67, 0), { r: 0.2 * s, h: 0.26 * s, n: 12, col: H('#3A3A6E') });
  };

  // ---------------------------------------------------------------- survey props
  W.draw.cake = (g, b, t, o = {}) => {
    const s = o.s || 1, fl = o.flame ?? 1; if (s < 0.01) return;
    W.draw.cyl(g, b, { r: 1.0 * s, h: 0.07 * s, n: 22, col: H('#FFFFFF') });
    W.draw.cyl(g, [b[0], b[1] + 0.07 * s, b[2]], { r: 0.82 * s, h: 0.5 * s, n: 22, col: H('#FFC4DC'), top: H('#FFF6EA') });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, c = [b[0] + Math.cos(a) * 0.76 * s, b[1] + 0.58 * s, b[2] + Math.sin(a) * 0.76 * s]; sph(g, c, 0.1 * s, H('#FFFFFF'), false); }
    W.draw.cyl(g, [b[0], b[1] + 0.57 * s, b[2]], { r: 0.52 * s, h: 0.4 * s, n: 20, col: H('#FFF1DC'), top: H('#FFFFFF') });
    const cs = []; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; cs.push([b[0] + Math.cos(a) * 0.32 * s, b[1] + 0.97 * s, b[2] + Math.sin(a) * 0.32 * s, i]); }
    cs.sort((p, q) => ISO.CS(q[0], q[1], q[2])[2] - ISO.CS(p[0], p[1], p[2])[2]);
    for (const [x, y, z, i] of cs) { const a = P(x, y, z), e = P(x, y + 0.36 * s, z); ISO.toonCapsule(g, a, e, 0.045 * s * a[3], [H('#FF5A5F'), H('#5CC8FF'), H('#FFD23F'), H('#2FC79B'), H('#A68BFF')][i], 1);
      if (fl > 0.02) { const f = P(x + 0.015 * Math.sin(t * 13 + i), y + 0.5 * s, z), r = 0.085 * s * f[3] * fl; W.glowAt(g, f, r * 4.5, '255,220,120', 0.55 * fl); g.beginPath(); g.ellipse(f[0], f[1], r * 0.72, r * (1.25 + 0.15 * Math.sin(t * 17 + i * 2)), 0, 0, TAU); g.fillStyle = '#FFB02E'; g.fill(); g.beginPath(); g.ellipse(f[0], f[1] + r * 0.3, r * 0.36, r * 0.62, 0, 0, TAU); g.fillStyle = '#FFF6C9'; g.fill(); } }
  };
  W.draw.clip = (g, c, o = {}) => {
    const s = o.s || 1; if (s < 0.01) return; const yaw = (o.yaw || 0) * D2R, w = 1.5 * s, h = 1.9 * s, sat = o.sat ?? 1;
    let ax = [Math.cos(yaw), 0, -Math.sin(yaw)], ay = [0, 1, 0], az = [Math.sin(yaw), 0, Math.cos(yaw)];
    const rot = (a, b, an) => [a.map((v, i) => v * Math.cos(an) + b[i] * Math.sin(an)), b.map((v, i) => v * Math.cos(an) - a[i] * Math.sin(an))];
    [ay, az] = rot(ay, az, (o.pitch || 0) * D2R); [ax, ay] = rot(ax, ay, (o.roll || 0) * D2R);
    const b0 = add(add(c, ay, -h / 2), az, -0.05 * s);
    for (const f of W.oboxFaces(b0, ax, ay, az, w, h, 0.1 * s).filter(f => ISO.facing(f.n, f.c)).sort((p, q) => ISO.CS(...q.c)[2] - ISO.CS(...p.c)[2])) ISO.poly(g, f.pts, rgb(o.col || H('#C98A55'), ISO.shadeOf(f.n) * 1.1, sat), true);
    const C = (a, b) => P(...add(add(add(c, ax, a * w / 2), ay, b * h / 2), az, 0.012 * s)), tl = C(-0.86, 0.82), tr = C(0.86, 0.82), bl = C(-0.86, -0.9); if (tl[2] < 0.5) return;
    g.save(); W.faceT(g, tl, tr, bl, 200, 260); g.fillStyle = '#FFFDF6'; g.fillRect(0, 0, 200, 260);
    const n = o.rows || 3; for (let i = 0; i < n; i++) { const y = 62 + i * 68; g.lineWidth = 7; g.strokeStyle = '#B9B4D8'; g.strokeRect(20, y - 20, 40, 40); g.fillStyle = '#C9C2E8'; g.fillRect(78, y - 14, 100, 11); g.fillRect(78, y + 8, 66, 11);
      const k = clamp((o.checks || 0) - i); if (k > 0) { g.beginPath(); g.moveTo(22, y - 2); g.lineTo(38, y + 14); if (k > 0.4) g.lineTo(lerp(38, 72, (k - 0.4) / 0.6), lerp(y + 14, y - 30, (k - 0.4) / 0.6)); g.lineWidth = 14; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = o.ink || '#FF4F5E'; g.stroke(); } }
    g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
    const k0 = P(...add(add(c, ay, h * 0.47), ax, -0.24 * s)), k1 = P(...add(add(c, ay, h * 0.47), ax, 0.24 * s)); ISO.toonCapsule(g, k0, k1, 0.09 * s * k0[3], H('#9BA7C9'), sat);
  };
  W.draw.cloud = (g, x, y, r, o = {}) => {
    const PF = [[-0.72, 0.12, 0.5], [-0.4, -0.38, 0.55], [0.12, -0.5, 0.6], [0.62, -0.22, 0.52], [0.74, 0.22, 0.44], [0.3, 0.44, 0.55], [-0.28, 0.44, 0.52], [0, 0, 0.7]];
    g.beginPath(); for (const [a, b, q] of PF) { g.moveTo(x + a * r + q * r + 0.07 * r, y + b * r * 0.85); g.arc(x + a * r, y + b * r * 0.85, q * r + 0.07 * r, 0, TAU); } g.fillStyle = `rgba(35,35,74,${o.a ?? 1})`; g.fill();
    g.beginPath(); for (const [a, b, q] of PF) { g.moveTo(x + a * r + q * r, y + b * r * 0.85); g.arc(x + a * r, y + b * r * 0.85, q * r, 0, TAU); } g.fillStyle = o.tint || '#FFF7FB'; g.fill();
  };

  // ---------------------------------------------------------------- the opening pose (frame 0 = last frame): s1 uses it at both ends of the film
  W.heroAt = (isl, u, v, h = 0) => { const I = typeof isl === 'string' ? W.ISL[isl] : isl, p = W.loc(I, u, v, h); return { x: p[0], y: p[1], z: p[2], floorY: p[1], yaw: I.yaw * D2R }; };
  W.heroOn = (isl, a, b, fn, o = {}) => { W.hero.override(a, b, () => null); W.person(W.hero.peg, t => fn(t, W.hero.idle(t)), Object.assign({ a, b, isl }, o)); };
  W.openPose = (t, base, k = 1) => {
    const st = Object.assign({}, base); if (k <= 0.001 || !W.hero) return st; const pg = W.hero.peg, dm = W.pegDims({ y: 0, s: pg.s }, pg);
    const sw = Math.sin(W.lp(t, 0.9)); st.lean = [0.09 * sw * k, 0]; st.yaw = lerp(base.yaw, W.hero.home ? base.yaw * 0.3 + 0.1 : base.yaw, k);
    st.hands = [-1, 1].map(sd => { const r = W.restHand(st, pg, sd), c = W.local(st, sd * 0.78, dm.head + 0.62, 0.12); return [lerp(r[0], c[0], k), lerp(r[1], c[1] + 0.05 * sd * sw, k), lerp(r[2], c[2], k)]; });
    if (k > 0.5) { st.mouth = 'grin'; st.eyes = 'happy'; }
    return st;
  };
  W.openBox = (t, st) => { const pg = W.hero.peg, dm = W.pegDims({ y: 0, s: pg.s }, pg), sw = Math.sin(W.lp(t, 0.9)); return { base: [st.x + 0.1 * sw, st.y + dm.head + 0.66, st.z], roll: 0.055 * Math.sin(W.lp(t, 0.9) + 0.5) }; };

  // ---------------------------------------------------------------- night <-> day (phase 0.245 = night ~0.48), snowfall
  const A2 = L[1].t0 - 0.25, A8 = L[7].t0 - 0.25, NP = 0.245;
  W.sky.cycle(-4, -3, NP); W.sky.cycle(A2 - 0.02, A2 + 0.5, -NP); W.sky.cycle(A8, A8 + 0.5, NP);
  const pz = W.ISL.plaza, r = S.rng(2412), FL = Array.from({ length: 90 }, () => ({ x: (r() - 0.5) * 15, z: -7 + r() * 13, ph: r(), k: 5 + ((r() * 4) | 0), s: 0.03 + 0.035 * r(), w: r() }));
  const vis = t => t < A2 + 0.6 || t > A8 - 0.1, HF = 9;
  W.add({ a: -1, b: D + 1, isl: 'plaza', emit: (t, put) => { if (!vis(t)) return;
    for (const f of FL) { const u = (f.ph + f.k * t / D) % 1, y = HF * (1 - u), x = f.x + 0.35 * Math.sin(W.lp(t, 0.3) + f.w * TAU), z = f.z; if (Math.hypot(x, z) > pz.r - 0.3 && y < 0.1) continue;
      put([pz.x + x, pz.y + y, pz.z + z], g => { const p = P(pz.x + x, pz.y + y, pz.z + z); if (p[2] < 2) return; g.beginPath(); g.arc(p[0], p[1], Math.max(1.5, f.s * p[3]), 0, TAU); g.fillStyle = `rgba(255,255,255,${0.9 * clamp(u * 12) * clamp((1 - u) * 12)})`; g.fill(); }); } } });
});

// winter plaza: snow blanket, tree, snowman, snow piles, ring of footprints. Must be the FIRST set of the island (the blanket lies under the shadows).
WORLD.setPiece('xmas', (isl, o, ctx) => {
  const W = ctx.W, H = W.hex, I = W.ISO, y = isl.y, A = (u, v) => [isl.x + u, y, isl.z + v];
  isl.decor.push({ p: [isl.x, y - 0.4, isl.z - isl.r], draw: () => {}, ground: g => {
    I.poly(g, I.circlePts(isl.x, y + 0.008, isl.z, isl.r - 0.06, 40), W.rgb(H('#EAF3FF'), 1, 1), false);
    I.poly(g, I.circlePts(isl.x + 0.1, y + 0.01, isl.z - 0.2, 5.4, 36), W.rgb(H('#F7FBFF'), 1.02, 1), false);
    for (const [u, v, r] of [[-4.6, 1.6, 0.7], [3.9, 3.0, 0.9], [-2.2, 4.4, 0.6], [4.9, -1.4, 0.6]]) I.poly(g, I.circlePts(isl.x + u, y + 0.012, isl.z + v, r, 16), W.rgb(H('#DCE9FB'), 1, 1), false);
    for (let k = 0; k < 9; k++) I.poly(g, I.circlePts(isl.x + 0.35 + k * 0.42, y + 0.014, isl.z + 1.1 + 0.42 * k + (k % 2 ? 0.16 : -0.16), 0.1, 10), W.rgb(H('#C6D8F2'), 1, 1), false);
  } });
  const tr = A(-2.75, -3.0);
  isl.decor.push({ p: [tr[0], y + 2, tr[2]], ground: g => ctx.shadow(g, ...tr, 1.7, 0.2), draw: (g, t) => W.draw.xtree(g, tr, t, { s: 1.12 }) });
  const sm = A(1.45, -2.7);
  isl.decor.push({ p: [sm[0], y + 0.8, sm[2]], ground: g => ctx.shadow(g, ...sm, 0.6, 0.2), draw: (g, t) => W.draw.snowman(g, sm, t, { s: 0.95, yaw: 12 }) });
  for (const [u, v, r] of [[-5.6, -2.4, 0.55], [-5.0, -3.0, 0.4], [5.8, -1.6, 0.5], [4.2, -4.4, 0.6], [3.5, -5.0, 0.45], [-6.3, 1.0, 0.45], [6.3, 1.4, 0.4]]) { const p = A(u, v);
    isl.decor.push({ p: [p[0], y + 0.2, p[2]], draw: g => { const q = W.P(p[0], y + r * 0.35, p[2]); I.toonSphere(g, q, r * q[3], H('#F4F9FF'), 1, false); } }); }
});
