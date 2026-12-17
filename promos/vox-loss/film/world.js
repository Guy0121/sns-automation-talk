/* vox-loss — the shared toy world (style E ミニチュア3D). Loaded after iso3d.js and before the scene files.
   main.js calls WORLD.create(S) -> W (also window.W), runs every scene in window.SCENES ({name, lines, build(S, W)}), then
   W.finish() (captions, idle camera for unclaimed lines, the S.frame render loop). The full contract is ../DESIGN.md.

   Everything is a pure function of t: no Math.random (W.rng / S.rng), no timers, no CSS transitions. Units: world units
   (the hero is ~2.4 tall), degrees for every camera angle and for `yaw` options, seconds for time.

   W.ISL.<name>            islands {name,x,y,z,r,inner,yaw}: plaza(L1,L8) class(L2) market(L3) stage(L4) scale(L5,L7) tiny(L6)
   W.loc(isl, u, v, h)     island-local -> world [x,y,z]; u = right, v = toward the island's front camera, h = up from its floor
   W.add(spec)             drawable {a, b, layer:'obj'|'back'|'front'|'hud', at:[x,y,z]|t=>pt, draw(g,t), ground(g,t), isl, emit(t,put)}
   W.person(peg, st(t), o) a peg person drawable; W.peg(o) makes a peg spec; W.drawPeg(g, peg, st); W.local(st, side, up, fwd)
   W.hero                  the protagonist on the plaza (always drawn): .idle(t), .override(a, b, fn(t, base) -> st|null), .info
   W.draw.*                props: coin mug desk box cyl coinStack scale card bag house heart drone block extrude star shadow
   W.blocks(o) / W.text3d(o)   rising letter cubes / extruded 3D text (registered drawables, return their hit times)
   W.burst(o)              particles: sparkle poof confetti dust hearts stars
   W.cam                   key(t, v, dur, ease, {turns}) orbit(a, b, degPerSec, ramp) add(a, b, fn) shake(t, amp, dec) punch(t, amt, dec)
                           at(t) frame(isl, o) CAM0
   W.sky                   cycle(a, b, n): n full day->night->day cycles in [a, b]; night(t)
   W.caption(i, {y})       move line i's caption card (0-based line); W.source(text, a, b); W.tag(text, o)
   W.focus(a, b, fn)       tilt-shift focus row (screen y) override; W.flash(t, amt, dec, rgb)
*/
(function () {
  'use strict';
  function create(S) {
    const I = window.ISO;
    const { clamp, lerp, seg, E, D2R, C, G, setCam, P, CS, projPoly, circlePts, rgb, hex, shadeOf, facing, norm, cross, clipY, pathPts, poly,
      groundCircle, toonCapsule, toonSphere, boxFaces, prismFaces, faceTransform, heartPath, centroid, faceNormal } = I;
    const TAU = Math.PI * 2, D = S.D, B = S.B, H = hex;
    const pulse = (t, t0, d) => t >= t0 ? Math.exp(-(t - t0) / d) : 0;
    const hop = (u, dur, h) => u > 0 && u < dur ? h * 4 * (u / dur) * (1 - u / dur) : 0;
    const lerpC = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    const lp = (t, hz) => TAU * Math.max(1, Math.round(hz * D)) / D * t;          // loop-safe phase: whole cycles over D
    const wrap180 = a => ((a % 360) + 540) % 360 - 180;
    const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
    const PAL = {
      skyTop: H('#5DBEFF'), skyMid: H('#B4E6FF'), skyBot: H('#FFD9EE'), nightTop: H('#141238'), nightMid: H('#2E2A6E'), nightBot: H('#6B4FA8'),
      sun: H('#FFF4C8'), moon: H('#FFF6D8'),
      grass: H('#7EE0B5'), grassSide: H('#57C996'), tileA: H('#F2FDF7'), tileB: H('#DDF6EA'), grout: H('#B3E3CC'), stone: H('#FFF0D6'),
      coral: H('#FF8B73'), coralDeep: H('#F06F5C'), rock1: H('#B9A2F7'), rock2: H('#A48BEE'), rock3: H('#8F75E0'),
      sunny: H('#FFD23F'), lilac: H('#A68BFF'), hero: H('#FF5A5F'), navy: H('#23234A'), white: H('#FFFFFF'), cream: H('#FFF8EA'),
      leaf: H('#3FCB8E'), blossom: H('#FF9CCB'), trunk: H('#C48A64'), cloud: H('#FFFFFF'), cloudSh: H('#E4DDFF'),
      gold: H('#FFC83D'), goldDeep: H('#E8981E'), goldHi: H('#FFF1A6'), mint: H('#2FC79B'), sky: H('#5CC8FF'), pink: H('#FF8CC6'),
      orange: H('#FF9F45'), blue: H('#5B78FF'), teal: H('#29B6C6'), wood: H('#F6D29A'), woodDeep: H('#E2B06A'), mug: H('#FFFDF6'),
    };
    const BODY = ['#5CC8FF', '#A68BFF', '#FFC83D', '#2FC79B', '#FF8CC6', '#FF9F45', '#5B78FF', '#29B6C6', '#F3EFFF', '#B6E35A'].map(H);
    const SKIN = ['#FFE2C8', '#F7C9A3', '#E0A577', '#B57A52', '#86573A'].map(H);
    const HAIR = ['#2B2440', '#5A3A2A', '#F2C35B', '#E36B5A', '#3A3A5E'].map(H);
    const W = { S, ISO: I, PAL, BODY, SKIN, HAIR, D, B, TAU, E, clamp, lerp, seg, pulse, hop, lerpC, lp, wrap180, P, rgb, hex: H, rng: S.rng, _scene: 'world' };

    // ================================================================== registry (drawables)
    const ITEMS = [];
    W.add = (spec) => { const s = Object.assign({ a: -1, b: D + 1, layer: 'obj' }, spec); s.scene = W._scene; ITEMS.push(s); return s; };
    // ================================================================== canvases
    const root = document.getElementById('root');
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const cvMain = mk(1080, 1920); cvMain.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1920px'; root.appendChild(cvMain);
    const cvScn = mk(1080, 1920), cvBlur = mk(540, 960), cvMask = mk(1080, 1920), cvTmp = mk(1080, 1920);
    const X = cvMain.getContext('2d'), Y = cvScn.getContext('2d'), XB = cvBlur.getContext('2d'), XM = cvMask.getContext('2d'), XT = cvTmp.getContext('2d');
    const capLayer = document.createElement('div'); capLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden'; root.appendChild(capLayer);
    const cvGrain = mk(256, 256);
    { const g = cvGrain.getContext('2d'), im = g.createImageData(256, 256), r = S.rng(77);
      for (let i = 0; i < 256 * 256; i++) { const v = 128 + (r() - 0.5) * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
      g.putImageData(im, 0, 0); }
    const grainPat = X.createPattern(cvGrain, 'repeat');
    const cvVig = mk(1080, 1920);
    { const g = cvVig.getContext('2d'), rg = g.createRadialGradient(540, 900, 520, 540, 960, 1250);
      rg.addColorStop(0, 'rgba(40,30,90,0)'); rg.addColorStop(1, 'rgba(40,30,90,0.22)'); g.fillStyle = rg; g.fillRect(0, 0, 1080, 1920); }
    // draw fn() through a temp canvas and composite it with alpha (ghosts: overlapping parts do not show through each other)
    W.withAlpha = (g, alpha, fn, tint) => {
      if (alpha <= 0.003) return;
      if (alpha >= 0.997 && !tint) { fn(g); return; }
      XT.setTransform(1, 0, 0, 1, 0, 0); XT.globalAlpha = 1; XT.globalCompositeOperation = 'source-over'; XT.clearRect(0, 0, 1080, 1920);
      fn(XT);
      XT.setTransform(1, 0, 0, 1, 0, 0);
      if (tint) { XT.globalCompositeOperation = 'source-atop'; XT.fillStyle = tint; XT.fillRect(0, 0, 1080, 1920); XT.globalCompositeOperation = 'source-over'; }
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alpha; g.drawImage(cvTmp, 0, 0); g.restore();
    };

    // ================================================================== islands
    const ISL = {}, ISLIST = [];
    const CLIFF = { coral: ['#FF8B73', '#F06F5C'], orange: ['#FFB866', '#F59A3E'], pink: ['#FF9FCB', '#F07AB0'], sunny: ['#FFD86A', '#F2BC34'],
      teal: ['#74DFD2', '#3FC2B4'], sky: ['#8FD8FF', '#5CC2F5'] };
    function island(name, o) {
      const isl = Object.assign({ name, inner: o.r - 1.25, top: 'grass', cliff: 'coral' }, o);
      const rnd = S.rng(1000 + ISLIST.length * 77);
      const yr = isl.yaw * D2R;
      isl.R = [Math.cos(yr), 0, -Math.sin(yr)]; isl.F = [Math.sin(yr), 0, Math.cos(yr)];
      const k = isl.r / 9, N = Math.max(14, Math.round(28 * Math.min(1, k + 0.2))), cl = CLIFF[isl.cliff].map(H);
      const rings = [[isl.r, 0, 0, PAL.grassSide], [isl.r, -0.45 * Math.max(0.6, k), 0, cl[0]], [isl.r * 0.97, -1.5 * k, 0.05, PAL.rock1], [isl.r * 0.77, -3.3 * k, 0.6, PAL.rock2],
        [isl.r * 0.42, -5.3 * k, 0.55, PAL.rock3], [isl.r * 0.11, -6.9 * k, 0.25, PAL.rock3]];
      const V = rings.map(([r, y, j]) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU, rr = r * (1 + (rnd() - 0.5) * j * 0.18);
        return [isl.x + Math.cos(a) * rr, isl.y + y + (j ? (rnd() - 0.5) * j * 0.6 * k : 0), isl.z + Math.sin(a) * rr]; }));
      const tip = [isl.x + 0.3 * k, isl.y - 7.9 * k, isl.z - 0.2 * k];
      isl.faces = [];
      const pushF = (pts, col) => { let n = faceNormal(pts); const c = centroid(pts); if (n[0] * (c[0] - isl.x) + n[2] * (c[2] - isl.z) < 0) n = n.map(v => -v); isl.faces.push({ pts, n, c, col }); };
      for (let q = 0; q < rings.length - 1; q++) for (let i = 0; i < N; i++) {
        const j = (i + 1) % N, col = q === 1 && i % 2 ? cl[1] : rings[q][3];
        if (q < 2) pushF([V[q][i], V[q][j], V[q + 1][j], V[q + 1][i]], col);
        else { pushF([V[q][i], V[q][j], V[q + 1][j]], col); pushF([V[q][i], V[q + 1][j], V[q + 1][i]], col); }
      }
      for (let i = 0; i < N; i++) pushF([V[5][i], V[5][(i + 1) % N], tip], PAL.rock3);
      isl.debris = Array.from({ length: isl.r > 5 ? 3 : 1 }, (_, i) => { const a = rnd() * TAU, rr = isl.r * (0.35 + rnd() * 0.45);
        return { x: isl.x + Math.cos(a) * rr, y: isl.y - (7 + rnd() * 4) * k, z: isl.z + Math.sin(a) * rr, s: (0.5 + rnd() * 0.5) * Math.max(0.5, k), ph: rnd() }; });
      // decor: trees in the back half, bushes in the front half, flowers on the grass ring
      isl.decor = []; isl.flowers = [];
      const back = a => Math.cos(a - Math.atan2(-isl.F[2], -isl.F[0])) > 0.15;   // angle points away from the front camera
      const nT = o.trees ?? Math.round(isl.r * 1.1), nB = o.bushes ?? Math.round(isl.r * 1.2);
      for (let i = 0; i < nT; i++) { let a; let tries = 0; do { a = rnd() * TAU; tries++; } while (!back(a) && tries < 40);
        const rr = isl.r - 0.7 - rnd() * 0.35; addTree(isl, isl.x + Math.cos(a) * rr, isl.z + Math.sin(a) * rr, 0.8 + rnd() * 0.6, 0.55 + rnd() * 0.32, i % 3 === 1 ? PAL.blossom : PAL.leaf); }
      for (let i = 0; i < nB; i++) { let a; let tries = 0; do { a = rnd() * TAU; tries++; } while (back(a) && tries < 40);
        const rr = isl.r - 0.55 - rnd() * 0.25; addBush(isl, isl.x + Math.cos(a) * rr, isl.z + Math.sin(a) * rr, 0.3 + rnd() * 0.16, i % 4 === 2 ? PAL.blossom : PAL.leaf); }
      for (let i = 0; i < Math.round(isl.r * 9); i++) { const a = rnd() * TAU, rr = isl.inner + 0.35 + rnd() * (isl.r - isl.inner - 0.55);
        isl.flowers.push({ x: isl.x + Math.cos(a) * rr, z: isl.z + Math.sin(a) * rr, c: [PAL.white, H('#FFE066'), PAL.blossom, H('#C7B5FF')][i % 4] }); }
      ISL[name] = isl; ISLIST.push(isl);
      return isl;
    }
    function addTree(isl, x, z, h, cr, c) {
      const y = isl.y, ph = (x * 7.3 + z * 3.1) % 1;
      isl.decor.push({ p: [x, y + 1, z], ground: g => shadow(g, x, y, z, cr * 0.95, 0.2),
        draw: (g, t) => { const a = P(x, y, z), b = P(x, y + h, z); toonCapsule(g, a, b, 0.12 * a[3], PAL.trunk, 1); const sw = 0.06 * Math.sin(lp(t, 0.5) + ph * TAU);
          toonSphere(g, P(x + sw, y + h + cr * 0.8, z), cr * b[3], c, 1); } });
    }
    function addBush(isl, x, z, cr, c) {
      const y = isl.y;
      isl.decor.push({ p: [x, y + 0.3, z], draw: () => { const b = P(x, y, z); toonSphere(g0(), P(x, y + cr * 0.7, z), cr * b[3], c, 1); toonSphere(g0(), P(x + 0.3, y + cr * 0.5, z + 0.2), cr * 0.7 * b[3], c, 1); } });
    }
    const g0 = () => Y;
    W.ISL = ISL; W.islands = ISLIST;
    W.loc = (isl, u = 0, v = 0, h = 0) => { if (typeof isl === 'string') isl = ISL[isl]; return [isl.x + isl.R[0] * u + isl.F[0] * v, isl.y + h, isl.z + isl.R[2] * u + isl.F[2] * v]; };
    W.island = island;

    // layout: islands sit on a ring (centre 0,0,-30, radius 30); each one's front camera is outside the ring looking in, so the
    // other islands float in the background. Tour: plaza(0°) -> class(60°) -> market(120°) -> stage(180°) -> scale(240°) -> plaza(360°).
    island('plaza', { x: 0, y: 0, z: 0, r: 8.5, yaw: 0, cliff: 'coral', top: 'plaza', fenceGap: 50 });
    island('class', { x: 26, y: 3, z: -15, r: 9, yaw: 60, cliff: 'orange', top: 'wood', trees: 6 });
    island('market', { x: 26, y: -1, z: -45, r: 8.5, yaw: 120, cliff: 'pink', top: 'check' });
    island('stage', { x: 0, y: 2, z: -60, r: 7.5, yaw: 180, cliff: 'sunny', top: 'rings' });
    island('scale', { x: -26, y: 4, z: -45, r: 9.5, yaw: 240, cliff: 'teal', top: 'stone' });
    island('tiny', { x: -38, y: 1.5, z: -46.2, r: 3.2, yaw: 240, cliff: 'sky', top: 'grass', trees: 1, bushes: 2 });
    W.LINE_ISL = ['plaza', 'class', 'market', 'stage', 'scale', 'tiny', 'scale', 'plaza'];

    // plaza fence (little bollards) with a gap at fenceGap degrees (world angle atan2(z, x)): the L1 coin rolls out through it
    { const isl = ISL.plaza, gap = isl.fenceGap * D2R, rr = isl.inner + 0.75;
      isl.gap = { ang: gap, pt: [Math.cos(gap) * isl.r, 0, Math.sin(gap) * isl.r], fence: rr };
      for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; if (Math.abs(wrap180((a - gap) / D2R)) < 9) continue;
        const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
        isl.decor.push({ p: [x, 0.3, z], draw: () => { const p0 = P(x, 0, z), p1 = P(x, 0.42, z); toonCapsule(Y, p0, p1, 0.085 * p0[3], i % 2 ? PAL.cream : PAL.coral, 1); } }); } }
    { const isl = ISL.plaza;
      for (const [ad, rr, col] of [[132, 5.4, PAL.lilac], [158, 6.1, PAL.coral], [22, 6.0, PAL.sky], [-28, 5.6, PAL.sunny], [-148, 5.8, PAL.pink], [-105, 6.2, PAL.mint]]) {
        const a = ad * D2R, x = Math.cos(a) * rr, z = Math.sin(a) * rr, bc = col === PAL.mint ? PAL.blossom : PAL.leaf;
        isl.decor.push({ p: [x, 0.5, z], ground: g => shadow(g, x, 0, z, 0.42, 0.2), draw: () => { drawCyl(Y, [x, 0, z], { r: 0.34, h: 0.42, n: 12, col, top: H('#8A5A3C') });
          const b = P(x, 0.42, z); toonSphere(Y, P(x, 0.82, z), 0.46 * b[3], bc, 1); toonSphere(Y, P(x + 0.22, 0.66, z + 0.1), 0.3 * b[3], bc, 1); } });
      }
      for (const ad of [142, 30, -62, -160]) {
        const a = ad * D2R, x = Math.cos(a) * 6.9, z = Math.sin(a) * 6.9;
        isl.decor.push({ p: [x, 1.2, z], ground: g => shadow(g, x, 0, z, 0.3, 0.18), draw: () => { const a0 = P(x, 0, z), a1 = P(x, 2.5, z); toonCapsule(Y, a0, a1, 0.07 * a0[3], PAL.navy, 1);
          const n = G.night, lc = P(x, 2.62, z); if (n > 0.02) { const rr = 1.6 * lc[3]; const rg = Y.createRadialGradient(lc[0], lc[1], 0, lc[0], lc[1], rr); rg.addColorStop(0, `rgba(255,230,150,${(0.7 * n).toFixed(3)})`); rg.addColorStop(1, 'rgba(255,230,150,0)'); Y.fillStyle = rg; Y.fillRect(lc[0] - rr, lc[1] - rr, rr * 2, rr * 2); }
          const gn = G.night; G.night = gn * 0.2; toonSphere(Y, lc, 0.24 * lc[3], H('#FFF1B8'), 1); G.night = gn; } });
      }
    }
    // classroom set: a toy university facade at the back, 4 x 5 desks (seats exported for scenes)
    { const isl = ISL.class; isl.seats = [];
      for (let row = 0; row < 4; row++) for (let col = 0; col < 5; col++) {
        const u = (col - 2) * 1.62, v = 2.35 - row * 1.55;
        const seat = { row, col, u, v, p: W.loc(isl, u, v, 0), desk: W.loc(isl, u, v + 0.62, 0), yaw: isl.yaw, i: isl.seats.length };
        isl.seats.push(seat);
        const dk = seat.desk;
        isl.decor.push({ p: [dk[0], dk[1] + 0.3, dk[2]], ground: g => shadow(g, dk[0], dk[1], dk[2], 0.55, 0.16),
          draw: () => drawDesk(Y, dk, { yaw: isl.yaw }) });
      }
      const bc = W.loc(isl, 0, -5.7, 0);
      isl.building = bc;
      isl.decor.push({ p: [bc[0], bc[1] + 1.5, bc[2]], ground: g => shadow(g, bc[0], bc[1], bc[2], 3.0, 0.14), draw: (g, t) => drawCollege(g, bc, isl.yaw, t) });
    }

    // ================================================================== small helpers
    function shadow(g, x, y, z, r, a = 0.2) { if (groundCircle(g, x + r * 0.35, y + 0.012, z - r * 0.28, r, 16)) { g.fillStyle = `rgba(70,50,150,${a})`; g.fill(); } }
    W.shadow = shadow;
    function sortFaces(fs) { return fs.filter(f => facing(f.n, f.c)).sort((a, b) => CS(...b.c)[2] - CS(...a.c)[2]); }
    // oriented box: centre-bottom c, half-extents along local axes ax (right), ay (up), az (fwd) given as unit vectors
    function oboxFaces(c, ax, ay, az, sx, sy, sz) {
      const V = [];
      for (const [dx, dy, dz] of [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1], [-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]])
        V.push([c[0] + ax[0] * dx * sx / 2 + ay[0] * dy * sy + az[0] * dz * sz / 2, c[1] + ax[1] * dx * sx / 2 + ay[1] * dy * sy + az[1] * dz * sz / 2, c[2] + ax[2] * dx * sx / 2 + ay[2] * dy * sy + az[2] * dz * sz / 2]);
      const F = [[0, 1, 2, 3], [4, 7, 6, 5], [3, 2, 6, 7], [1, 0, 4, 5], [2, 1, 5, 6], [0, 3, 7, 4]];
      return F.map((ix, k) => { const pts = ix.map(i => V[i]); return { pts, n: faceNormal(pts), c: centroid(pts), k }; });   // k: 0 bottom 1 top 2 front 3 back 4 right 5 left
    }
    W.oboxFaces = oboxFaces;
    function drawBox(g, c, o = {}) {
      const yaw = (o.yaw || 0) * D2R, sat = o.sat ?? 1, col = o.col || PAL.cream, top = o.top || col.map(v => Math.min(255, v * 1.06 + 14));
      const fs = sortFaces(boxFaces(c[0], c[1], c[2], o.sx || 1, o.sy || 1, o.sz || 1, yaw));
      for (const f of fs) poly(g, f.pts, rgb(f.n[1] > 0.9 ? top : (o.side && Math.abs(f.n[1]) < 0.5 ? o.side : col), shadeOf(f.n) * (o.light || 1), sat), true);
      return fs;
    }
    function drawCyl(g, base, o = {}) {
      const n = o.n || 16, r = o.r || 0.5, h = o.h || 0.5, sat = o.sat ?? 1, col = o.col || PAL.cream;
      const fs = prismFaces(base[0], base[2], base[1], base[1] + h, r, n, o.rot || 0).filter(f => facing(f.n, f.c));
      fs.sort((a, b) => CS(...b.c)[2] - CS(...a.c)[2]);
      for (const f of fs) poly(g, f.pts, rgb(f.top ? (o.top || col.map(v => Math.min(255, v * 1.06 + 14))) : col, f.top ? 1.02 : shadeOf(f.n), sat), true);
      return fs;
    }

    // ================================================================== props
    function basis(n) { const up = Math.abs(n[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]; const u = norm(cross(up, n)); const v = cross(n, u); return [u, v]; }
    function discPts(c, n, u, v, off, r, N) { const out = []; for (let i = 0; i < N; i++) { const a = i / N * TAU, ca = Math.cos(a) * r, sa = Math.sin(a) * r;
      out.push([c[0] + n[0] * off + u[0] * ca + v[0] * sa, c[1] + n[1] * off + u[1] * ca + v[1] * sa, c[2] + n[2] * off + u[2] * ca + v[2] * sa]); } return out; }
    // coin: c centre, o {r, th, n (face normal), rot (emblem rotation), col, sat, glint 0..1}
    function drawCoin(g, c, o = {}) {
      const r = o.r ?? 0.32, th = o.th ?? r * 0.24, n = norm(o.n || [0, 0, 1]), sat = o.sat ?? 1, pc = P(...c);
      if (pc[2] < 0.6) return;
      const N = r * pc[3] > 30 ? 22 : 14;
      const [u0, v0] = basis(n), ro = o.rot || 0;
      const u = add3(u0.map(x => x * Math.cos(ro)), v0, Math.sin(ro)), v = cross(n, u);
      const col = o.col || PAL.gold, deep = o.deep || PAL.goldDeep, hi = o.hi || PAL.goldHi;
      const front = discPts(c, n, u, v, th / 2, r, N), back = discPts(c, n, u, v, -th / 2, r, N);
      const side = facing(n, c) ? 1 : -1;
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N, a = (i + 0.5) / N * TAU, rn = add3(u.map(x => x * Math.cos(a)), v, Math.sin(a)), pts = [front[i], front[j], back[j], back[i]];
        if (facing(rn, centroid(pts))) poly(g, pts, rgb(deep, shadeOf(rn) * 0.95, sat), true);
      }
      const fn = side > 0 ? n : n.map(x => -x), off = side * th / 2 * 1.02;
      const fp = poly(g, side > 0 ? front : back, rgb(col, shadeOf(fn) * 1.02, sat), true);
      const inner = projPoly(discPts(c, n, u, v, off, r * 0.74, N));
      if (inner.length > 2) { pathPts(g, inner); g.strokeStyle = rgb(deep, 0.95, sat); g.lineWidth = Math.max(1, r * 0.07 * pc[3]); g.stroke(); }
      const em = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, rr = r * (i % 2 ? 0.17 : 0.47), ca = Math.cos(a) * rr, sa = Math.sin(a) * rr;
        em.push([c[0] + n[0] * off + u[0] * ca + v[0] * sa, c[1] + n[1] * off + u[1] * ca + v[1] * sa, c[2] + n[2] * off + u[2] * ca + v[2] * sa]); }
      const es = projPoly(em); if (es.length > 2) { pathPts(g, es); g.fillStyle = rgb(hi, 1, sat); g.fill(); }
      if (o.glint > 0.01 && fp) { g.save(); pathPts(g, fp); g.clip(); const R = r * pc[3], k = (o.glintPos ?? 0.5) * 2 - 1;
        g.translate(pc[0], pc[1]); g.rotate(-0.7); g.fillStyle = `rgba(255,255,255,${(0.85 * o.glint).toFixed(3)})`; g.fillRect(k * R * 1.4 - R * 0.18, -R * 2, R * 0.36, R * 4); g.restore(); }
    }
    // mug: base = bottom centre, o {s, yaw (deg, handle direction), col, band, sat, glow}
    function drawMug(g, base, o = {}) {
      const s = o.s || 1, yaw = (o.yaw ?? 90) * D2R, sat = o.sat ?? 1, col = o.col || PAL.mug, band = o.band || PAL.hero;
      const R = 0.24 * s, Hh = 0.46 * s;
      const hd = [Math.sin(yaw), 0, Math.cos(yaw)];
      const hc = [base[0] + hd[0] * (R + 0.075 * s), base[1] + Hh * 0.52, base[2] + hd[2] * (R + 0.075 * s)];
      const handle = (gg) => {
        const pts = []; for (let i = 0; i <= 10; i++) { const a = -1.75 + i / 10 * 3.5; pts.push(P(hc[0] + hd[0] * Math.cos(a) * 0.12 * s, hc[1] + Math.sin(a) * 0.15 * s, hc[2] + hd[2] * Math.cos(a) * 0.12 * s)); }
        const k = P(...hc)[3];
        gg.lineCap = 'round'; gg.lineJoin = 'round';
        for (const [w, l] of [[0.075, 0.72], [0.05, 1.02]]) { gg.beginPath(); gg.moveTo(pts[0][0], pts[0][1]); for (const p of pts) gg.lineTo(p[0], p[1]); gg.strokeStyle = rgb(col, l, sat); gg.lineWidth = Math.max(2, w * s * k); gg.stroke(); }
      };
      const handleBehind = CS(...hc)[2] > CS(base[0], base[1] + Hh * 0.5, base[2])[2];
      if (o.glow > 0.01) { const cc = P(base[0], base[1] + Hh * 0.5, base[2]); const rr = 1.1 * s * cc[3]; const rg = g.createRadialGradient(cc[0], cc[1], 0, cc[0], cc[1], rr);
        rg.addColorStop(0, `rgba(255,236,140,${0.75 * o.glow})`); rg.addColorStop(1, 'rgba(255,236,140,0)'); g.fillStyle = rg; g.fillRect(cc[0] - rr, cc[1] - rr, rr * 2, rr * 2); }
      if (handleBehind) handle(g);
      const fs = [];
      for (const [y0, y1, c] of [[0, 0.3, col], [0.3, 0.62, band], [0.62, 1, col]])
        for (const f of prismFaces(base[0], base[2], base[1] + Hh * y0, base[1] + Hh * y1, R, 14, 0)) if (!f.top) { f.col = c; fs.push(f); }
      for (const f of sortFaces(fs)) poly(g, f.pts, rgb(f.col, shadeOf(f.n), sat), true);
      const topY = base[1] + Hh;
      if (C.pos[1] > topY) {
        poly(g, circlePts(base[0], topY, base[2], R, 16), rgb(col, 1.04, sat), false);
        poly(g, circlePts(base[0], topY + 0.002, base[2], R * 0.8, 16), rgb(o.inside || H('#8A5A3C'), 0.9, sat), false);
      }
      if (!handleBehind) handle(g);
    }
    function drawDesk(g, c, o = {}) {
      const yaw = (o.yaw || 0) * D2R, w = o.w || 1.15, d = o.d || 0.58, h = o.h || 0.56, sat = o.sat ?? 1;
      const R = [Math.cos(yaw), -Math.sin(yaw)], F = [Math.sin(yaw), Math.cos(yaw)];
      const legs = [];
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) legs.push([c[0] + R[0] * a * (w / 2 - 0.07) + F[0] * b * (d / 2 - 0.07), c[1], c[2] + R[1] * a * (w / 2 - 0.07) + F[1] * b * (d / 2 - 0.07)]);
      legs.sort((p, q) => CS(...q)[2] - CS(...p)[2]);
      for (const L of legs) { const a = P(L[0], L[1], L[2]), b = P(L[0], L[1] + h - 0.06, L[2]); toonCapsule(g, a, b, 0.035 * a[3], PAL.woodDeep, sat); }
      drawBox(g, [c[0], c[1] + h - 0.08, c[2]], { sx: w, sy: 0.09, sz: d, yaw: o.yaw || 0, col: o.col || PAL.wood, sat });
    }
    function drawCollege(g, c, yawDeg, t) {
      const yaw = yawDeg * D2R, R = [Math.cos(yaw), 0, -Math.sin(yaw)], F = [Math.sin(yaw), 0, Math.cos(yaw)];
      const at = (u, v, h) => [c[0] + R[0] * u + F[0] * v, c[1] + h, c[2] + R[2] * u + F[2] * v];
      drawBox(g, at(0, 0.2, 0), { sx: 6.2, sy: 0.25, sz: 2.6, yaw: yawDeg, col: PAL.stone });                // steps
      drawBox(g, at(0, -0.4, 0.25), { sx: 5.4, sy: 2.5, sz: 1.5, yaw: yawDeg, col: H('#FFF3DE'), top: H('#FFE7C2') });
      // windows on the facade (between the columns)
      for (let i = -2; i <= 2; i++) { const w0 = at(i * 1.05 - 0.24, 0.36, 0.95), w1 = at(i * 1.05 + 0.24, 0.36, 0.95), w2 = at(i * 1.05 + 0.24, 0.36, 2.05), w3 = at(i * 1.05 - 0.24, 0.36, 2.05);
        if (facing(F, w0)) { poly(g, [w0, w1, w2, w3], rgb(H('#9FD8FF'), 1, 1)); } }
      const cols = [];
      for (let i = -2.5; i <= 2.5; i += 1.05) cols.push(at(i, 0.55, 0.25));
      cols.sort((p, q) => CS(...q)[2] - CS(...p)[2]);
      for (const q of cols) { const a = P(...q), b = P(q[0], q[1] + 2.25, q[2]); toonCapsule(g, a, b, 0.13 * a[3], PAL.cream, 1); }
      // pediment (triangular prism)
      const l0 = at(-3.0, 0.75, 2.75), r0 = at(3.0, 0.75, 2.75), tp = at(0, 0.75, 3.75), l1 = at(-3.0, -1.2, 2.75), r1 = at(3.0, -1.2, 2.75), tp1 = at(0, -1.2, 3.75);
      const roof = [{ pts: [l0, r0, tp], n: F, col: PAL.cream }, { pts: [l0, tp, tp1, l1], col: PAL.coral }, { pts: [tp, r0, r1, tp1], col: PAL.coralDeep }];
      roof.forEach(f => { if (!f.n) { let n = faceNormal(f.pts); if (n[1] < 0) n = n.map(x => -x); f.n = n; } f.c = centroid(f.pts); });
      for (const f of roof.filter(f => facing(f.n, f.c)).sort((a, b) => CS(...b.c)[2] - CS(...a.c)[2])) poly(g, f.pts, rgb(f.col, shadeOf(f.n), 1));
      drawBox(g, at(0, 0.6, 2.5), { sx: 6.0, sy: 0.25, sz: 0.4, yaw: yawDeg, col: PAL.cream });
      // round clock in the pediment
      const cc = at(0, 0.78, 3.1), pc = P(...cc);
      if (facing(F, cc)) { g.beginPath(); g.arc(pc[0], pc[1], 0.3 * pc[3], 0, TAU); g.fillStyle = rgb(PAL.white, 1, 1); g.fill(); g.lineWidth = 0.07 * pc[3]; g.strokeStyle = rgb(PAL.navy, 1, 1); g.stroke();
        const ha = lp(t, 0.25); g.beginPath(); g.moveTo(pc[0], pc[1]); g.lineTo(pc[0] + Math.sin(ha) * 0.2 * pc[3], pc[1] - Math.cos(ha) * 0.2 * pc[3]); g.lineWidth = 0.05 * pc[3]; g.stroke(); }
      // flag on the roof
      const fp = at(0, -0.2, 3.7), ft = at(0, -0.2, 5.0), a = P(...fp), b = P(...ft);
      g.strokeStyle = rgb(PAL.navy, 1, 1); g.lineWidth = Math.max(1.5, 0.05 * a[3]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      const wv = Math.sin(lp(t, 1.6)) * 0.12, fl = [ft, at(0.9, -0.2 + wv, 4.85), at(0, -0.2, 4.55)].map(p => P(...p));
      g.beginPath(); g.moveTo(fl[0][0], fl[0][1]); g.quadraticCurveTo((fl[0][0] + fl[1][0]) / 2, fl[0][1] - 0.08 * b[3] * Math.sin(lp(t, 1.6) + 1), fl[1][0], fl[1][1]); g.lineTo(fl[2][0], fl[2][1]); g.closePath();
      g.fillStyle = rgb(PAL.hero, 1, 1); g.fill();
    }
    // stack of coins as one ribbed cylinder: base, o {h, r, col, sat}
    function drawCoinStack(g, base, o = {}) {
      const r = o.r || 0.4, h = Math.max(0.05, o.h || 1), sat = o.sat ?? 1;
      drawCyl(g, base, { r, h, n: 16, col: o.col || PAL.goldDeep, top: PAL.gold, sat });
      const step = o.step || 0.11, k = P(...base)[3];
      g.strokeStyle = rgb(PAL.goldHi, 0.95, sat, 0.75); g.lineWidth = Math.max(1, 0.018 * k);
      for (let y = step; y < h - 0.02; y += step) { const pts = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; const ang = Math.atan2(C.pos[2] - base[2], C.pos[0] - base[0]) - Math.PI / 2 + a;
        pts.push(P(base[0] + Math.cos(ang) * r * 1.002, base[1] + y, base[2] + Math.sin(ang) * r * 1.002)); }
        g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts) g.lineTo(p[0], p[1]); g.stroke(); }
      const tc = [base[0], base[1] + h + 0.002, base[2]];
      if (C.pos[1] > tc[1]) { const sp = projPoly(circlePts(tc[0], tc[1], tc[2], r * 0.7, 14)); if (sp.length > 2) { pathPts(g, sp); g.strokeStyle = rgb(PAL.goldDeep, 1, sat); g.lineWidth = Math.max(1, 0.03 * k); g.stroke(); } }
    }
    // balance scale: base = floor centre, o {s, tilt (rad, + = side -1 goes down), yaw (deg, beam runs along local right), col, sat}
    function scaleGeom(base, o = {}) {
      const s = o.s || 1, yaw = (o.yaw || 0) * D2R, tilt = o.tilt || 0, Rv = [Math.cos(yaw), 0, -Math.sin(yaw)];
      const piv = [base[0], base[1] + 2.6 * s, base[2]], L = 1.9 * s, drop = 1.15 * s;
      const eL = [piv[0] - Rv[0] * L * Math.cos(tilt), piv[1] - L * Math.sin(tilt), piv[2] - Rv[2] * L * Math.cos(tilt)];
      const eR = [piv[0] + Rv[0] * L * Math.cos(tilt), piv[1] + L * Math.sin(tilt), piv[2] + Rv[2] * L * Math.cos(tilt)];
      return { piv, ends: [eL, eR], pans: [[eL[0], eL[1] - drop, eL[2]], [eR[0], eR[1] - drop, eR[2]]], s, Rv, yaw };
    }
    function drawScale(g, base, o = {}) {
      const G2 = scaleGeom(base, o), s = G2.s, sat = o.sat ?? 1, col = o.col || PAL.lilac, metal = o.metal || PAL.gold;
      drawCyl(g, base, { r: 0.75 * s, h: 0.25 * s, n: 16, col, sat });
      const a = P(base[0], base[1] + 0.2 * s, base[2]), b = P(...G2.piv);
      toonCapsule(g, a, b, 0.13 * s * a[3], col, sat);
      const pans = G2.pans.map((p, i) => ({ p, e: G2.ends[i], i, d: CS(...p)[2] }));
      const drawPan = (pn) => {
        const k = P(...pn.e)[3];
        g.strokeStyle = rgb(PAL.navy, 1, sat, 0.75); g.lineWidth = Math.max(1, 0.02 * s * k);
        for (let j = 0; j < 3; j++) { const aa = j / 3 * TAU + 0.5, rim = P(pn.p[0] + Math.cos(aa) * 0.78 * s, pn.p[1] + 0.06 * s, pn.p[2] + Math.sin(aa) * 0.78 * s), e = P(...pn.e);
          g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(rim[0], rim[1]); g.stroke(); }
        const fs = prismFaces(pn.p[0], pn.p[2], pn.p[1] - 0.06 * s, pn.p[1] + 0.06 * s, 0.85 * s, 18, 0).filter(f => facing(f.n, f.c)).sort((x, y) => CS(...y.c)[2] - CS(...x.c)[2]);
        for (const f of fs) poly(g, f.pts, rgb(f.top ? PAL.goldHi : metal, f.top ? 1.02 : shadeOf(f.n), sat), true);
        if (o.panDraw) o.panDraw(g, pn.i, pn.p);
      };
      pans.sort((x, y) => y.d - x.d);
      drawPan(pans[0]);
      // beam
      const bc = [(G2.ends[0][0] + G2.ends[1][0]) / 2, (G2.ends[0][1] + G2.ends[1][1]) / 2 - 0.08 * s, (G2.ends[0][2] + G2.ends[1][2]) / 2];
      const ax = norm([G2.ends[1][0] - G2.ends[0][0], G2.ends[1][1] - G2.ends[0][1], G2.ends[1][2] - G2.ends[0][2]]);
      const az = norm(cross(ax, [0, 1, 0])), ay = cross(az, ax);
      for (const f of sortFaces(oboxFaces(bc, ax, ay, az, 2 * 1.95 * s, 0.16 * s, 0.2 * s))) poly(g, f.pts, rgb(metal, shadeOf(f.n), sat), true);
      toonSphere(g, P(...G2.piv), 0.2 * s * P(...G2.piv)[3], PAL.hero, sat);
      drawPan(pans[1]);
      return G2;
    }
    function drawCard(g, c, o = {}) {   // study card: c centre, o {w, h, yaw, pitch, roll (deg), col, sat}
      const yaw = (o.yaw || 0) * D2R, pit = (o.pitch || 0) * D2R, rol = (o.roll || 0) * D2R, w = o.w || 0.7, h = o.h || 0.9, sat = o.sat ?? 1;
      let ax = [Math.cos(yaw), 0, -Math.sin(yaw)], ay = [0, 1, 0], az = [Math.sin(yaw), 0, Math.cos(yaw)];
      const rot = (a, b, ang) => [add3(a.map(x => x * Math.cos(ang)), b, Math.sin(ang)), add3(b.map(x => x * Math.cos(ang)), a, -Math.sin(ang))];
      [ay, az] = rot(ay, az, pit); [ax, ay] = rot(ax, ay, rol);
      const corner = (a, b) => [c[0] + ax[0] * a * w / 2 + ay[0] * b * h / 2, c[1] + ax[1] * a * w / 2 + ay[1] * b * h / 2, c[2] + ax[2] * a * w / 2 + ay[2] * b * h / 2];
      const pts = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
      const front = facing(az, c), n = front ? az : az.map(x => -x);
      const sp = poly(g, pts, rgb(front ? (o.col || PAL.white) : (o.back || H('#E9E2FF')), shadeOf(n), sat), true);
      if (sp && front) { g.save(); pathPts(g, sp); g.clip(); faceTransform(g, P(...pts[3]), P(...pts[2]), P(...pts[0]));
        g.fillStyle = rgb(o.ink || PAL.lilac, 1, sat); g.fillRect(12, 12, 76, 16); g.fillStyle = rgb(H('#C9C2E8'), 1, sat);
        for (let i = 0; i < 4; i++) g.fillRect(12, 40 + i * 13, i === 3 ? 44 : 76, 6); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); }
    }
    function drawBag(g, base, o = {}) {   // money sack
      const s = o.s || 1, sat = o.sat ?? 1, col = o.col || H('#D9B27A');
      const c = P(base[0], base[1] + 0.5 * s, base[2]);
      toonSphere(g, c, 0.55 * s * c[3], col, sat);
      const nk = P(base[0], base[1] + 1.0 * s, base[2]); toonCapsule(g, P(base[0], base[1] + 0.85 * s, base[2]), nk, 0.17 * s * nk[3], col, sat);
      for (const sd of [-1, 1]) toonSphere(g, P(base[0] + sd * 0.16 * s, base[1] + 1.12 * s, base[2]), 0.13 * s * nk[3], col, sat, false);
      g.beginPath(); g.ellipse(nk[0], nk[1] + 0.06 * s * nk[3], 0.2 * s * nk[3], 0.06 * s * nk[3], 0, 0, TAU); g.fillStyle = rgb(PAL.hero, 1, sat); g.fill();
      g.beginPath(); g.arc(c[0], c[1] + 0.05 * s * c[3], 0.24 * s * c[3], 0, TAU); g.fillStyle = rgb(PAL.gold, 1.02, sat); g.fill();
      g.lineWidth = 0.05 * s * c[3]; g.strokeStyle = rgb(PAL.goldDeep, 1, sat); g.stroke();
    }
    function drawHouse(g, base, o = {}) {
      const s = o.s || 1, yaw = o.yaw || 0, sat = o.sat ?? 1, yr = yaw * D2R;
      const R = [Math.cos(yr), 0, -Math.sin(yr)], F = [Math.sin(yr), 0, Math.cos(yr)];
      drawBox(g, base, { sx: 1.2 * s, sy: 0.9 * s, sz: 1.0 * s, yaw, col: o.col || H('#FFF3DE'), sat });
      const at = (u, v, h) => [base[0] + R[0] * u + F[0] * v, base[1] + h, base[2] + R[2] * u + F[2] * v];
      const l0 = at(-0.72 * s, 0.6 * s, 0.9 * s), r0 = at(0.72 * s, 0.6 * s, 0.9 * s), l1 = at(-0.72 * s, -0.6 * s, 0.9 * s), r1 = at(0.72 * s, -0.6 * s, 0.9 * s), t0 = at(0, 0.6 * s, 1.55 * s), t1 = at(0, -0.6 * s, 1.55 * s);
      const roof = [{ pts: [l0, t0, t1, l1], col: o.roof || PAL.hero }, { pts: [t0, r0, r1, t1], col: o.roof || PAL.hero }, { pts: [l0, r0, t0], col: H('#FFF3DE') }, { pts: [r1, l1, t1], col: H('#FFF3DE') }];
      roof.forEach(f => { f.n = faceNormal(f.pts); f.c = centroid(f.pts); const cc = [base[0], base[1] + 0.9 * s, base[2]]; if ((f.c[0] - cc[0]) * f.n[0] + (f.c[1] - cc[1]) * f.n[1] + (f.c[2] - cc[2]) * f.n[2] < 0) f.n = f.n.map(x => -x); });
      for (const f of roof.filter(f => facing(f.n, f.c)).sort((a, b) => CS(...b.c)[2] - CS(...a.c)[2])) poly(g, f.pts, rgb(f.col, shadeOf(f.n), sat));
      if (facing(F, at(0, 0.5 * s, 0.4 * s))) {
        poly(g, [at(-0.14 * s, 0.505 * s, 0), at(0.14 * s, 0.505 * s, 0), at(0.14 * s, 0.505 * s, 0.5 * s), at(-0.14 * s, 0.505 * s, 0.5 * s)], rgb(H('#C48A64'), 1, sat));
        for (const u of [-0.38, 0.38]) poly(g, [at((u - 0.13) * s, 0.505 * s, 0.45 * s), at((u + 0.13) * s, 0.505 * s, 0.45 * s), at((u + 0.13) * s, 0.505 * s, 0.7 * s), at((u - 0.13) * s, 0.505 * s, 0.7 * s)], rgb(H('#9FD8FF'), 1, sat));
      }
    }
    function drawHeart(g, c, o = {}) {   // puffy extruded heart facing the camera
      const s = o.s || 1, sat = o.sat ?? 1, col = o.col || H('#FF4F7A'), p = P(...c), sz = 1.2 * s * p[3];
      const N = 8, dx = C.L2[0] * -0.06 * sz, dy = C.L2[1] * -0.06 * sz + 0.04 * sz;
      for (let i = N; i >= 1; i--) { heartPath(g, p[0] + dx * i / N, p[1] + dy * i / N, sz); g.fillStyle = rgb(col, 0.7 + 0.1 * (1 - i / N), sat); g.fill(); }
      heartPath(g, p[0], p[1], sz); g.fillStyle = rgb(col, 1.04, sat); g.fill();
      g.save(); heartPath(g, p[0], p[1], sz); g.clip(); g.beginPath(); g.ellipse(p[0] - sz * 0.22, p[1] - sz * 0.18, sz * 0.12, sz * 0.07, -0.6, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fill(); g.restore();
    }
    function drawDrone(g, c, o = {}, t = 0) {
      const s = o.s || 1, sat = o.sat ?? 1, k = P(...c)[3];
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const rp = P(c[0] + a * 0.42 * s, c[1] + 0.12 * s, c[2] + b * 0.42 * s), arm = P(c[0], c[1] + 0.06 * s, c[2]);
        g.strokeStyle = rgb(PAL.navy, 1, sat); g.lineWidth = Math.max(1.5, 0.05 * s * k); g.beginPath(); g.moveTo(arm[0], arm[1]); g.lineTo(rp[0], rp[1]); g.stroke();
        const sp = projPoly(circlePts(c[0] + a * 0.42 * s, c[1] + 0.16 * s, c[2] + b * 0.42 * s, 0.26 * s, 12));
        if (sp.length > 2) { pathPts(g, sp); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fill(); }
        const ang = t * 70 + a * b; const q0 = P(c[0] + a * 0.42 * s + Math.cos(ang) * 0.25 * s, c[1] + 0.16 * s, c[2] + b * 0.42 * s + Math.sin(ang) * 0.25 * s), q1 = P(c[0] + a * 0.42 * s - Math.cos(ang) * 0.25 * s, c[1] + 0.16 * s, c[2] + b * 0.42 * s - Math.sin(ang) * 0.25 * s);
        g.strokeStyle = rgb(PAL.navy, 1, sat, 0.7); g.lineWidth = Math.max(1, 0.03 * s * k); g.beginPath(); g.moveTo(q0[0], q0[1]); g.lineTo(q1[0], q1[1]); g.stroke();
      }
      drawBox(g, [c[0], c[1] - 0.08 * s, c[2]], { sx: 0.5 * s, sy: 0.22 * s, sz: 0.5 * s, yaw: o.yaw || 0, col: o.col || PAL.sky, sat });
      const e = P(c[0], c[1] - 0.15 * s, c[2]); toonSphere(g, e, 0.08 * s * e[3], PAL.hero, sat);
    }
    function drawStar(g, x, y, r, rot = 0, fill = '#FFD23F', stroke = null, lw = 0) {
      g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i / 10 * TAU, rr = i % 2 ? r * 0.45 : r; i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      g.closePath(); if (stroke) { g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = stroke; g.stroke(); } g.fillStyle = fill; g.fill();
    }
    function drawSparkle(g, x, y, r, a = 1, col = '255,251,224') {
      g.fillStyle = `rgba(${col},${a})`; g.beginPath(); g.moveTo(x, y - r * 2); g.quadraticCurveTo(x, y, x + r * 2, y); g.quadraticCurveTo(x, y, x, y + r * 2); g.quadraticCurveTo(x, y, x - r * 2, y); g.quadraticCurveTo(x, y, x, y - r * 2); g.fill();
    }
    // letter cube (lab-iso): st {y (bottom), yaw (rad), u (age since landing)}; b {ch, x, z, b (size), col, font, floor}
    function drawBlock(g, b, st) {
      const faces = sortFaces(boxFaces(b.x, st.y, b.z, b.b, b.b, b.b, st.yaw));
      for (const f of faces) {
        const pts = b.floor === null ? f.pts : clipY(f.pts, b.floor);
        if (pts.length < 3) continue;
        const isFront = f.n[0] * Math.sin(st.yaw) + f.n[2] * Math.cos(st.yaw) > 0.9, isTop = f.n[1] > 0.9;
        const col = isFront ? PAL.cream : isTop ? b.col.map(v => Math.min(255, v * 1.08 + 18)) : b.col;
        const sp = poly(g, pts, rgb(col, isFront ? 1.0 : shadeOf(f.n), 1));
        if (isFront && sp) {
          const V = f.pts, tl = P(...V[3]), tr = P(...V[2]), bl = P(...V[0]);
          g.save(); pathPts(g, sp); g.clip(); faceTransform(g, tl, tr, bl);
          g.lineWidth = 7; g.strokeStyle = rgb(b.col, 0.95, 1); g.beginPath(); g.roundRect(7, 7, 86, 86, 14); g.stroke();
          g.fillStyle = rgb(b.ink || PAL.navy, 1, 1); g.textAlign = 'center'; g.textBaseline = 'middle';
          g.font = b.font || '900 64px "M PLUS Rounded 1c"'; g.fillText(b.ch, 50, b.dy ?? 54);
          const gl = Math.exp(-Math.max(0, st.u - 0.14) / 0.09) * (st.u > 0.1 ? 1 : 0);
          if (gl > 0.02) { g.fillStyle = `rgba(255,255,255,${0.75 * gl})`; g.fillRect(0, 0, 100, 100); }
          g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
        }
      }
    }
    // extruded 3D text: c = centre (world), o {h (world height), yaw (deg), roll (deg), depth, font (at 100px), face, side, outline, sat, sx}
    function drawExtrude(g, text, c, o = {}) {
      const h = o.h || 1, yaw = (o.yaw || 0) * D2R, roll = (o.roll || 0) * D2R, depth = o.depth ?? h * 0.22, sat = o.sat ?? 1;
      const font = o.font || '400 100px "Dela Gothic One"';
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = font; const wpx = Math.max(40, g.measureText(text).width); g.restore();
      const Wd = h * wpx / 100 * (o.sx || 1);
      const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = fz, rz = -fx;
      const right = [rx * Math.cos(roll), Math.sin(roll), rz * Math.cos(roll)], up = [-rx * Math.sin(roll), Math.cos(roll), -rz * Math.sin(roll)];
      const pt = (a, b2) => P(c[0] + right[0] * a + up[0] * b2, c[1] + right[1] * a + up[1] * b2, c[2] + right[2] * a + up[2] * b2);
      const tl = pt(-Wd / 2, h / 2), tr = pt(Wd / 2, h / 2), bl = pt(-Wd / 2, -h / 2);
      if (tl[2] < 0.5 || tr[2] < 0.5) return;
      const pc = P(...c), pbk = P(c[0] - fx * depth, c[1], c[2] - fz * depth), ex = pbk[0] - pc[0], ey = pbk[1] - pc[1];
      const glyph = (dx, dy, fill, stroke, lw) => { g.setTransform((tr[0] - tl[0]) / wpx, (tr[1] - tl[1]) / wpx, (bl[0] - tl[0]) / 100, (bl[1] - tl[1]) / 100, tl[0] + dx, tl[1] + dy);
        g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
        if (stroke) { g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = stroke; g.strokeText(text, wpx / 2, 56); } if (fill) { g.fillStyle = fill; g.fillText(text, wpx / 2, 56); } };
      const N = o.layers || 12, side = o.side || H('#5B3FD0'), side2 = o.side2 || side.map(v => Math.min(255, v * 1.35 + 20)), outline = rgb(o.outline || PAL.navy, 1, 1);
      g.save();
      glyph(ex, ey, null, outline, o.lw || 12);
      for (let i = N; i >= 1; i--) glyph(ex * i / N, ey * i / N, rgb(lerpC(side, side2, 1 - i / N), 1, sat), null, 0);
      glyph(0, 0, null, outline, (o.lw || 12) * 0.75);
      glyph(0, 0, typeof o.face === 'string' ? o.face : rgb(o.face || PAL.white, 1, sat), null, 0);
      g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
    }
    W.draw = { coin: drawCoin, mug: drawMug, desk: drawDesk, box: drawBox, cyl: drawCyl, coinStack: drawCoinStack, scale: drawScale, card: drawCard,
      bag: drawBag, house: drawHouse, heart: drawHeart, drone: drawDrone, block: drawBlock, extrude: drawExtrude, star: drawStar, sparkle: drawSparkle,
      shadow, college: drawCollege };
    W.scaleGeom = scaleGeom;

    // ================================================================== pegs (people)
    let pegN = 0;
    W.peg = (o = {}) => { const r = S.rng(4000 + pegN++); return Object.assign({ body: BODY[(r() * BODY.length) | 0], skin: SKIN[(r() * SKIN.length) | 0], hair: HAIR[(r() * HAIR.length) | 0],
      style: 1 + ((r() * 3) | 0), cap: BODY[(r() * BODY.length) | 0], ph: r(), s: 1 }, o); };
    const HERO = W.peg({ body: PAL.hero, skin: H('#FFE0C6'), style: 1, hair: H('#2B2440'), ph: 0.9, hero: true, sprout: true, s: 1.55 });
    // world point in a peg's frame: side (+ = screen-right when the peg faces the camera), up (from the feet), fwd (where it faces)
    W.local = (st, side, up, fwd) => { const y = st.yaw || 0, sv = [Math.cos(y), -Math.sin(y)], fv = [Math.sin(y), Math.cos(y)];
      return [st.x + sv[0] * side + fv[0] * fwd, st.y + up, st.z + sv[1] * side + fv[1] * fwd]; };
    W.restHand = (st, peg, sd) => { const { s, r, h } = W.pegDims(st, peg), y = st.yaw || 0, sv = [Math.cos(y), -Math.sin(y)], fv = [Math.sin(y), Math.cos(y)], ln = st.lean || [0, 0];
      return [st.x + sv[0] * sd * (r * 0.92 + 0.1 * s) + fv[0] * 0.05 * s + ln[0] * 0.65, st.y + r + h * 0.82 - 0.38 * s, st.z + sv[1] * sd * (r * 0.92 + 0.1 * s) + fv[1] * 0.05 * s + ln[1] * 0.65]; };
    W.pegDims = (st, peg = {}) => { const s = st.s || peg.s || 1, q = st.q || 1, r = 0.3 * s / Math.sqrt(q), h = 0.55 * s * q, rh = 0.34 * s; return { s, r, h, rh, head: st.y + r + h + r * 0.55 + rh * 0.78, chest: st.y + r + h * 0.75 }; };
    function drawPeg(g, p, st) {
      const { s, r, h, rh, head: yh } = W.pegDims(st, p), sat = st.sat ?? 1, x = st.x, z = st.z, y0 = st.y, yaw = st.yaw || 0;
      const ln = st.lean || [0, 0];
      const pa = P(x, y0 + r, z), pb = P(x + ln[0] * 0.8, y0 + r + h, z + ln[1] * 0.8), ph = P(x + ln[0], yh, z + ln[1]);
      if (ph[2] < 0.8 || pa[2] < 0.8) return null;
      const k = (pa[3] + pb[3]) / 2;
      const sv = [Math.cos(yaw), 0, -Math.sin(yaw)], fv = [Math.sin(yaw), 0, Math.cos(yaw)];
      if (st.glow > 0.01) { const cc = P(x, y0 + h * 0.8, z), rr = 1.3 * s * cc[3]; const rg = g.createRadialGradient(cc[0], cc[1], 0, cc[0], cc[1], rr);
        rg.addColorStop(0, `rgba(255,232,120,${0.8 * st.glow})`); rg.addColorStop(1, 'rgba(255,232,120,0)'); g.fillStyle = rg; g.fillRect(cc[0] - rr, cc[1] - rr, rr * 2, rr * 2); }
      // arms
      const arms = [];
      if (st.arms !== false) for (const sd of [-1, 1]) {
        const sh = [x + sv[0] * sd * r * 0.92 + ln[0] * 0.65, y0 + r + h * 0.82, z + sv[2] * sd * r * 0.92 + ln[1] * 0.65];
        const hand = (st.hands && st.hands[sd < 0 ? 0 : 1]) || W.restHand(st, p, sd);
        arms.push({ sh, hand, d: CS(...hand)[2] + CS(...sh)[2] });
      }
      const bodyD = CS(x, y0 + r + h * 0.6, z)[2] * 2;
      const drawArm = A => { const a = P(...A.sh), b = P(...A.hand); toonCapsule(g, a, b, 0.075 * s * a[3], p.body, sat); toonSphere(g, b, 0.095 * s * b[3], p.skin, sat, false); };
      for (const A of arms) if (A.d > bodyD) drawArm(A);
      toonCapsule(g, pa, pb, r * k, st.body || p.body, sat);
      const R = rh * ph[3], fx = Math.sin(yaw), fz = Math.cos(yaw), hx = x + ln[0], hz = z + ln[1];
      if (p.style === 2) { const bc = P(hx - fx * rh * 0.55, yh + rh * 0.55, hz - fz * rh * 0.55); if (bc[2] > ph[2]) toonSphere(g, bc, rh * 0.42 * bc[3], p.hair, sat, false); }
      toonSphere(g, ph, R, p.skin, sat);
      if (p.style === 1 || p.style === 3 || p.hero) {
        const hc = P(hx - fx * rh * 0.42, yh + rh * 0.98, hz - fz * rh * 0.42);
        g.save(); g.beginPath(); g.arc(ph[0], ph[1], R * 1.03, 0, TAU); g.clip();
        g.beginPath(); g.arc(hc[0], hc[1], R * (p.style === 3 ? 0.84 : 0.9), 0, TAU);
        const hcol = p.style === 3 && !p.hero ? p.cap : p.hair;
        g.fillStyle = rgb(hcol, 0.86, sat); g.fill();
        g.beginPath(); g.arc(hc[0] + C.L2[0] * R * 0.22, hc[1] + C.L2[1] * R * 0.22, R * 0.8, 0, TAU); g.fillStyle = rgb(hcol, 1.06, sat); g.fill();
        g.restore();
      }
      if (p.style === 2) { const bc = P(hx - fx * rh * 0.55, yh + rh * 0.55, hz - fz * rh * 0.55); if (bc[2] <= ph[2]) toonSphere(g, bc, rh * 0.42 * bc[3], p.hair, sat, false); }
      const up = P(hx, yh + rh, hz); let ux = up[0] - ph[0], uy = up[1] - ph[1]; const um = Math.hypot(ux, uy) || 1; ux /= um; uy /= um;
      const eyes = st.eyes || 'dot', ang = Math.atan2(uy, ux) + Math.PI / 2, eyeDrop = st.eyeDrop || 0;
      for (const sd of [-1, 1]) {
        const ea = yaw + sd * 0.4, ex = Math.sin(ea), ez = Math.cos(ea), ey = 0.06 - eyeDrop + (st.look || 0);
        const wp = [hx + ex * rh * 0.93, yh + rh * ey, hz + ez * rh * 0.93], n = norm([ex, ey, ez]);
        if (!facing(n, wp)) continue;
        const e = P(...wp), tc = norm([C.pos[0] - wp[0], C.pos[1] - wp[1], C.pos[2] - wp[2]]), fs = clamp(n[0] * tc[0] + n[1] * tc[1] + n[2] * tc[2], 0.25, 1);
        const er = rh * 0.125 * e[3] * (p.hero ? 1.15 : 1);
        g.fillStyle = rgb(PAL.navy, 1, 1); g.strokeStyle = rgb(PAL.navy, 1, 1); g.lineCap = 'round';
        if (eyes === 'happy') { g.lineWidth = Math.max(1.5, er * 0.55); g.beginPath(); g.ellipse(e[0] + ux * er * 0.3, e[1] + uy * er * 0.3, er * fs, er * 0.9, ang, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); }
        else if (eyes === 'closed') { g.lineWidth = Math.max(1.5, er * 0.5); g.beginPath(); g.moveTo(e[0] - uy * er * fs, e[1] + ux * er * fs); g.lineTo(e[0] + uy * er * fs, e[1] - ux * er * fs); g.stroke(); }
        else if (eyes === 'dizzy') { g.lineWidth = Math.max(1.2, er * 0.32); g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU * 1.6 + sd * (st.spinT || 0) * 9, rr = er * 1.25 * i / 24; i ? g.lineTo(e[0] + Math.cos(a) * rr * fs, e[1] + Math.sin(a) * rr) : g.moveTo(e[0], e[1]); } g.stroke(); }
        else if (eyes === 'sad') { g.beginPath(); g.ellipse(e[0], e[1], er * 0.75 * fs, er * 1.0, ang, 0, TAU); g.fill();
          const px = -uy, py = ux, ins = Math.sign((ph[0] - e[0]) * px + (ph[1] - e[1]) * py) || 1, cx0 = e[0] + ux * er * 2.0, cy0 = e[1] + uy * er * 2.0;
          g.lineWidth = Math.max(1.4, er * 0.38); g.beginPath(); g.moveTo(cx0 + px * ins * er * 0.9 + ux * er * 0.45, cy0 + py * ins * er * 0.9 + uy * er * 0.45); g.lineTo(cx0 - px * ins * er * 0.9, cy0 - py * ins * er * 0.9); g.stroke(); }
        else { const big = eyes === 'wide' ? 1.35 : 1; g.beginPath(); g.ellipse(e[0], e[1], er * 0.8 * big * fs, er * 1.15 * big, ang, 0, TAU); g.fill();
          if (p.hero || eyes === 'wide') { g.beginPath(); g.arc(e[0] + ux * er * 0.45 * big - uy * er * 0.2, e[1] + uy * er * 0.45 * big + ux * er * 0.2, er * 0.32 * big, 0, TAU); g.fillStyle = '#fff'; g.fill(); } }
      }
      if (p.hero || p.ph > 0.5 || st.blush) for (const sd of [-1, 1]) {
        const ea = yaw + sd * 0.72, ex = Math.sin(ea), ez = Math.cos(ea), wp = [hx + ex * rh * 0.92, yh - rh * 0.16, hz + ez * rh * 0.92], n = norm([ex, -0.16, ez]);
        if (!facing(n, wp)) continue;
        const e = P(...wp); g.beginPath(); g.ellipse(e[0], e[1], rh * 0.17 * e[3], rh * 0.1 * e[3], ang, 0, TAU); g.fillStyle = rgb(H('#FF7FA8'), 1, Math.max(sat, p.hero ? 1 : 0), 0.55); g.fill();
      }
      const mouth = st.mouth;
      if (mouth) {
        const m = [hx + fx * rh * 0.93, yh - rh * 0.3, hz + fz * rh * 0.93];
        if (facing(norm([fx, -0.3, fz]), m)) {
          const pm = P(...m), rr = 0.1 * s * pm[3] * (p.hero ? 0.75 : 0.6);
          g.strokeStyle = rgb(PAL.navy, 1, 1); g.fillStyle = rgb(PAL.navy, 1, 1); g.lineWidth = Math.max(1.4, rr * 0.35); g.lineCap = 'round';
          g.beginPath();
          if (mouth === 'smile') { g.arc(pm[0], pm[1] - rr * 0.4, rr, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
          else if (mouth === 'grin') { g.arc(pm[0], pm[1] - rr * 0.3, rr * 1.1, 0.05 * Math.PI, 0.95 * Math.PI); g.closePath(); g.fill(); }
          else if (mouth === 'frown') { g.arc(pm[0], pm[1] + rr * 0.7, rr * 0.8, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
          else if (mouth === 'o') { g.ellipse(pm[0], pm[1], rr * 0.45, rr * 0.6, 0, 0, TAU); g.fill(); }
          else if (mouth === 'flat') { g.moveTo(pm[0] - rr * 0.5, pm[1]); g.lineTo(pm[0] + rr * 0.5, pm[1]); g.stroke(); }
          else if (mouth === 'wavy') { for (let i = 0; i <= 12; i++) { const u = i / 12; const xx = pm[0] - rr * 0.8 + u * rr * 1.6, yy = pm[1] + Math.sin(u * TAU * 1.5) * rr * 0.22; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); }
        }
      }
      for (const A of arms) if (A.d <= bodyD) drawArm(A);
      if (p.sprout) {
        const wig = st.sproutWig ?? 0.35 * Math.sin(lp(st.t || 0, 2.2));
        const base = [hx, yh + rh * 0.98, hz], p0 = P(...base), tipW = [hx + Math.sin(wig) * 0.32 * s / 1.45, yh + rh * 1.42, hz + 0.05], p1 = P(...tipW);
        g.strokeStyle = rgb(H('#2FA872'), 0.9, 1); g.lineWidth = Math.max(2, 0.05 * p0[3]); g.lineCap = 'round';
        g.beginPath(); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(p0[0], (p0[1] + p1[1]) / 2, p1[0], p1[1]); g.stroke();
        for (const sd of [-1, 1]) { const lw = [tipW[0] + sd * 0.2 * s / 1.45, tipW[1] + 0.06, tipW[2]], pl = P(...lw);
          g.beginPath(); g.ellipse((p1[0] + pl[0]) / 2, (p1[1] + pl[1]) / 2, 0.13 * s / 1.45 * p1[3], 0.065 * s / 1.45 * p1[3], Math.atan2(pl[1] - p1[1], pl[0] - p1[0]), 0, TAU); g.fillStyle = rgb(H('#4FD68F'), 1.05, 1); g.fill(); }
      }
      return { ph, R, ux, uy, yh, rh, head: [hx, yh, hz] };
    }
    W.drawPeg = drawPeg;
    // a peg person drawable: st(t) -> {x,y,z,yaw(rad),s,q,eyes,mouth,hands,lean,glow,sat,alpha,under(g),over(g)} or null
    W.person = (peg, stFn, o = {}) => W.add({ a: o.a ?? -1, b: o.b ?? D + 1, isl: o.isl,
      emit: (t, put) => { const st = stFn(t); if (!st) return; st.t = t; const d = W.pegDims(st, peg);
        put([st.x, st.y + d.h * 0.9, st.z], g => { if (st.under) st.under(g); W.withAlpha(g, st.alpha ?? 1, gg => drawPeg(gg, peg, st)); if (st.over) st.over(g); },
          o.shadow === false ? null : g => shadow(g, st.x, o.floor ?? (st.floorY ?? st.y), st.z, 0.42 * d.s * (1 - 0.35 * clamp((st.y - (st.floorY ?? st.y)) / 0.8)), 0.2 * (st.alpha ?? 1))); } });

    // ================================================================== the hero (always on the plaza; scenes override his state)
    const heroOv = [];
    const BLINKS = Math.round(D / 2.9);
    function heroIdle(t) {
      const bt = (t * BLINKS / D) % 1;
      return { x: 0, y: 0.03 * Math.sin(lp(t, 1.1)), z: 0, floorY: 0, yaw: 0.22 * Math.sin(lp(t, 0.18)), s: HERO.s, q: 1, eyes: bt > 0.97 ? 'closed' : 'dot', eyeDrop: 0.1, mouth: 'smile' };
    }
    W.hero = { peg: HERO, idle: heroIdle, info: null,
      override: (a, b, fn) => heroOv.push({ a, b, fn, scene: W._scene }),
      state: t => { let st = heroIdle(t); for (const o of heroOv) if (t >= o.a && t <= o.b && st) { try { st = o.fn(t, st); } catch (e) { reportErr(o, e); } } return st; } };
    W.add({ a: -1, b: D + 1, isl: 'plaza', emit: (t, put) => {
      const st = W.hero.state(t); if (!st) return; st.t = t;
      put([st.x, st.y + 1.2, st.z], g => { if (st.under) st.under(g); let info = null; W.withAlpha(g, st.alpha ?? 1, gg => { info = drawPeg(gg, HERO, st); }); W.hero.info = info; if (st.over) st.over(g); },
        g => shadow(g, st.x, st.floorY ?? 0, st.z, 0.62 * (1 - 0.35 * clamp((st.y - (st.floorY ?? 0)) / 1.2)), 0.22));
    } });

    // ================================================================== particles
    // W.burst({t, at:[x,y,z], kind, n, r (spread), seed, life, col:[hex..], isl})
    W.burst = (o) => {
      const kind = o.kind || 'sparkle', n = o.n || 12, r = S.rng(o.seed || Math.round(o.t * 997 + n)), life = o.life || { sparkle: 0.55, poof: 0.45, confetti: 1.5, dust: 0.4, hearts: 0.9, stars: 0.5 }[kind];
      const cols = (o.col || ['#FFD23F', '#FFFFFF', '#FFE98A']).map(H), sc = o.s || 1;
      const ps = Array.from({ length: n }, (_, i) => { const a = r() * TAU, el = (r() - 0.3) * 1.6, sp = (0.6 + r() * 0.8) * (o.r || 1.6);
        return { dx: Math.cos(a) * Math.cos(el), dy: Math.sin(el) + (kind === 'confetti' ? 1.2 : 0), dz: Math.sin(a) * Math.cos(el), sp, c: cols[i % cols.length], ph: r() * TAU, d: r() * 0.06, sz: 0.6 + r() * 0.6, spin: (r() - 0.5) * 20 }; });
      const at = o.at;
      W.add({ a: o.t, b: o.t + life + 0.1, isl: o.isl, emit: (t, put) => {
        const u0 = t - o.t;
        if (kind === 'dust') put([at[0], at[1] + 0.05, at[2]], () => {}, g => { const u = clamp(u0 / life); if (groundCircle(g, at[0], at[1] + 0.02, at[2], lerp(0.3, 1.1, E.outCubic(u)) * (o.r || 1), 20)) { g.strokeStyle = `rgba(255,255,255,${0.9 * (1 - u)})`; g.lineWidth = 5; g.stroke(); } });
        for (const p of ps) {
          const u = u0 - p.d; if (u < 0 || u > life) continue;
          const k = kind === 'confetti' ? 2.2 : 5, hx = (1 - Math.exp(-k * u)) / k;
          let x = at[0] + p.dx * p.sp * hx * (kind === 'confetti' ? 1.4 : 1), y = at[1] + p.dy * p.sp * hx, z = at[2] + p.dz * p.sp * hx;
          if (kind === 'confetti') { y += -4.2 * u * u; if (o.floor !== undefined && y < o.floor + 0.02) y = o.floor + 0.02; }
          if (kind === 'hearts') y += u * 1.2;
          if (kind === 'poof' || kind === 'dust') y += u * 0.6;
          const fade = 1 - clamp((u - life * 0.6) / (life * 0.4));
          put([x, y, z], g => {
            const q = P(x, y, z); if (q[2] < 0.6) return;
            if (kind === 'sparkle') drawSparkle(g, q[0], q[1], Math.max(1.5, 0.07 * sc * q[3] * p.sz * (1 - u / life * 0.7)), fade, p.c.join(','));
            else if (kind === 'stars') drawStar(g, q[0], q[1], Math.max(2, 0.14 * sc * q[3] * p.sz) * E.outBack(u / 0.12) * fade, p.ph + u * 6, rgb(p.c, 1, 1), rgb(PAL.navy, 1, 1, 0.8), 2);
            else if (kind === 'poof' || kind === 'dust') { const rr = Math.max(2, 0.16 * sc * q[3] * p.sz * (0.5 + E.outCubic(u / life))); g.beginPath(); g.arc(q[0], q[1], rr, 0, TAU); g.fillStyle = `rgba(255,255,255,${0.85 * fade})`; g.fill(); }
            else if (kind === 'hearts') { heartPath(g, q[0], q[1], 0.3 * sc * q[3] * p.sz * E.outBack(u / 0.15, 3) * fade); g.fillStyle = rgb(H('#FF5F8F'), 1, 1); g.fill(); }
            else if (kind === 'confetti') { const s2 = 0.08 * sc * q[3] * p.sz, fl = Math.cos(p.ph + 12 * u); g.save(); g.globalAlpha = fade; g.translate(q[0], q[1]); g.rotate(p.ph + p.spin * u); g.scale(1, Math.max(0.15, Math.abs(fl))); g.fillStyle = rgb(p.c, fl > 0 ? 1.05 : 0.8, 1); g.fillRect(-s2, -s2 * 0.6, s2 * 2, s2 * 1.2); g.restore(); }
          });
        }
      } });
    };

    // ================================================================== letter blocks + extruded text (registered)
    // W.blocks({text, at:[x,y,z] floor centre of the row, yaw (deg, the side the letters face), size, gap, cols, font, ink, times[] | t0+step, out, isl})
    W.blocks = (o) => {
      const chars = [...o.text], size = o.size || 1, gap = o.gap ?? 0.12, yaw = (o.yaw || 0) * D2R;
      const cols = (o.cols || ['#FF5A5F', '#FF9F45', '#FFC23D', '#2FC79B', '#5CC8FF', '#A68BFF']).map(c => typeof c === 'string' ? H(c) : c);
      const w = chars.length * size + (chars.length - 1) * gap * size, ux = Math.cos(yaw), uz = -Math.sin(yaw);
      const out = chars.map((ch, i) => { const u = -w / 2 + size / 2 + i * size * (1 + gap);
        return { ch, b: size, x: o.at[0] + ux * u, z: o.at[2] + uz * u, floor: o.at[1], col: cols[i % cols.length], font: o.font, ink: o.ink, dy: o.dy,
          t: o.times ? o.times[i] : (o.t0 + i * (o.step ?? B / 4)), yaw: yaw + (o.jitter ? (i % 2 ? 1 : -1) * o.jitter * D2R : 0) }; });
      for (const b of out) {
        const st = t => { const u = t - b.t; if (u < 0) return null; let y = b.floor - b.b * 1.08 + b.b * 1.08 * E.outBack(u / 0.2, 2.6);
          if (o.out !== undefined && t > o.out) y -= b.b * 1.15 * E.inCubic((t - o.out) / 0.25);
          return { y, yaw: b.yaw + 0.22 * Math.exp(-u / 0.12) * Math.sin(u * 38), u }; };
        W.add({ a: b.t, b: o.out !== undefined ? o.out + 0.3 : D + 1, isl: o.isl, at: [b.x, b.floor + b.b * 0.5, b.z],
          ground: (g, t) => { const s = st(t); if (!s) return; shadow(g, b.x, b.floor, b.z, b.b * 0.62 * clamp((s.y - b.floor + b.b) / b.b), 0.25);
            if (s.u < 0.35 && groundCircle(g, b.x, b.floor + 0.02, b.z, lerp(b.b * 0.5, b.b * 1.3, E.outCubic(s.u / 0.35)), 16)) { g.strokeStyle = `rgba(255,255,255,${0.95 * (1 - s.u / 0.35)})`; g.lineWidth = 5; g.stroke(); } },
          draw: (g, t) => { const s = st(t); if (s) drawBlock(g, b, s); } });
      }
      return out;
    };
    // W.text3d({text, at: centre, h, yaw, a, b, rise: 'pop'|'up', ...drawExtrude options, isl}) -> spec
    W.text3d = (o) => {
      const st = t => { const u = t - o.a; if (u < 0) return null; let sc = 1, dy = 0;
        if ((o.rise || 'pop') === 'up') dy = -o.h * 1.2 * (1 - E.outElastic(u / 0.6, 0.42)); else sc = E.outBack(u / 0.28, 2.4);
        if (o.b !== undefined && t > o.b - 0.2) sc *= 1 - E.inBack((t - (o.b - 0.2)) / 0.2);
        return { sc, dy, wob: 0.25 * Math.exp(-u / 0.35) * Math.sin(u * 16) }; };
      return W.add({ a: o.a, b: o.b ?? D + 1, isl: o.isl, at: o.at,
        draw: (g, t) => { const s = st(t); if (!s || s.sc < 0.01) return; drawExtrude(g, o.text, [o.at[0], o.at[1] + s.dy, o.at[2]], Object.assign({}, o, { h: o.h * s.sc, yaw: (o.yaw || 0) + s.wob * 40, roll: (o.roll || 0) + s.wob * 20 })); } });
    };

    // ================================================================== camera rig
    const CAM0 = { yaw: -8, pitch: 12, d: 8.4, f: 1750, tx: 0, ty: 1.45, tz: 0, roll: 0 };   // frame 0 and the last frame (loop)
    const FIELDS = ['yaw', 'pitch', 'd', 'f', 'tx', 'ty', 'tz', 'roll'];
    const KEYS = [], ORBITS = [], ADDS = [], SHAKES = [], PUNCHES = [];
    let prepped = null;
    const cam = {
      CAM0,
      key(t, v, dur = 0.6, ease = 'inOutCubic', opt = {}) { KEYS.push({ t, v: Object.assign({}, v), dur: Math.max(1e-4, dur), ease, turns: opt.turns || 0, i: KEYS.length, scene: W._scene }); prepped = null; },
      orbit(a, b, rate, ramp = 0.3) { ORBITS.push({ a, b, rate, ramp: Math.min(ramp, (b - a) / 2), scene: W._scene }); prepped = null; },
      add(a, b, fn) { ADDS.push({ a, b, fn, scene: W._scene }); },
      shake(t, amp = 10, dec = 0.1, roll = 0.01) { SHAKES.push({ t, amp, dec, roll }); },
      punch(t, amt = 0.04, dec = 0.12) { PUNCHES.push({ t, amt, dec }); },
      frame(isl, o = {}) { if (typeof isl === 'string') isl = ISL[isl]; const c = W.loc(isl, o.u || 0, o.v || 0, o.h ?? 1.2);
        return { yaw: isl.yaw + (o.dyaw || 0), pitch: o.pitch ?? 28, d: o.d ?? isl.r * 2.15, f: o.f ?? 1750, tx: c[0], ty: c[1], tz: c[2], roll: o.roll || 0 }; },
      at: t => camAt(t),
    };
    W.cam = cam;
    function orbitF(o, t) { if (t <= o.a) return 0; const T = Math.min(t, o.b) - o.a, L = o.b - o.a, rp = o.ramp, r = o.rate;
      if (rp <= 1e-6) return r * T;
      if (T <= rp) return r * T * T / (2 * rp);
      const full = r * (L - rp);
      if (T <= L - rp) return r * (rp / 2 + (T - rp));
      const rem = L - T; return full - r * rem * rem / (2 * rp); }
    const orbitAcc = (t0, t1) => { let s = 0; for (const o of ORBITS) s += orbitF(o, t1) - orbitF(o, t0); return s; };
    function evalBase(t, upto, keys) {
      const st = Object.assign({}, CAM0); let yawFrom = 0;
      for (let k = 0; k < upto; k++) { const K = keys[k]; if (K.t > t) break;
        const u = (E[K.ease] || E.inOutCubic)((t - K.t) / K.dur);
        for (const f in K.v) { if (!(f in st)) continue; const tgt = f === 'yaw' ? K.yawT : K.v[f]; st[f] = lerp(K.start[f], tgt, u); }
        if ('yaw' in K.v) yawFrom = K.t; }
      st.yaw += orbitAcc(yawFrom, t);
      return st;
    }
    function prep() {
      const keys = KEYS.slice().sort((a, b) => a.t - b.t || a.i - b.i);
      for (let k = 0; k < keys.length; k++) { const K = keys[k]; K.start = evalBase(K.t, k, keys);
        if ('yaw' in K.v) K.yawT = K.start.yaw + wrap180(K.v.yaw - K.start.yaw) + 360 * K.turns; }
      prepped = keys;
    }
    function camAt(t) {
      if (!prepped) prep();
      const c = evalBase(t, prepped.length, prepped);
      for (const a of ADDS) if (t >= a.a && t <= a.b) { try { const o = a.fn(t); if (o) for (const f in o) if (f in c) c[f] += o[f]; } catch (e) { reportErr(a, e); } }
      for (const p of PUNCHES) c.d *= 1 - p.amt * pulse(t, p.t, p.dec);
      c.ox = 4 * Math.sin(lp(t, 0.27)); c.oy = 3 * Math.sin(lp(t, 0.21) + 1);       // hand-held drift (loops with D)
      for (const s of SHAKES) { const p = pulse(t, s.t, s.dec); if (p > 0.001) { const u2 = t - s.t; c.ox += s.amp * p * Math.sin(u2 * 95); c.oy += s.amp * p * Math.cos(u2 * 77); c.roll += s.roll / D2R * p * Math.sin(u2 * 60); } }
      c.pitch = clamp(c.pitch, -30, 89.5);
      return c;
    }
    const toRad = c => ({ yaw: c.yaw * D2R, pitch: c.pitch * D2R, roll: c.roll * D2R, d: c.d, f: c.f, tx: c.tx, ty: c.ty, tz: c.tz, ox: c.ox, oy: c.oy });

    // ================================================================== sky
    const skyCycles = [];
    W.sky = { cycle: (a, b, n = 1) => skyCycles.push({ a, b, n }), phase: t => skyPhase(t), night: t => { const p = skyPhase(t); return (1 - Math.cos(TAU * p)) / 2; } };
    const skyPhase = t => { let p = 0; for (const c of skyCycles) p += c.n * E.inOutSine(seg(t, c.a, c.b)); return p; };
    const SUN0 = norm([0.45, 0.21, -0.87]);   // low sun (12° up) toward -z: behind the hero in the plaza shots
    const stars = (() => { const r = S.rng(31); return Array.from({ length: 90 }, () => ({ x: r() * 1080, y: r() * 1500, s: 0.6 + r() * 1.6, ph: r() })); })();
    function projDir(d) { const x1 = d[0] * C.cY - d[2] * C.sY, z1 = d[0] * C.sY + d[2] * C.cY, y2 = d[1] * C.cP - z1 * C.sP, dep = -(d[1] * C.sP + z1 * C.cP);
      if (dep < 0.05) return null; const k = C.f / dep, Xs = x1 * k, Ys = -y2 * k; return [Xs * C.cR - Ys * C.sR + C.cx, Xs * C.sR + Ys * C.cR + C.cy]; }
    function drawSky(g, t, cs) {
      const n = G.night, pitch = cs.pitch * D2R, down = clamp((pitch - 0.9) / 0.6);
      const nG = G.night; G.night = 0;
      const gr = g.createLinearGradient(0, 0, 0, 1920);
      gr.addColorStop(0, rgb(lerpC(lerpC(PAL.skyTop, H('#7FB8FF'), down), PAL.nightTop, n), 1, 1));
      gr.addColorStop(0.55, rgb(lerpC(lerpC(PAL.skyMid, H('#AFC9FF'), down), PAL.nightMid, n), 1, 1));
      gr.addColorStop(1, rgb(lerpC(lerpC(PAL.skyBot, H('#D9C8FF'), down), PAL.nightBot, n), 1, 1));
      G.night = nG;
      g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
      if (n > 0.02) for (const s of stars) { const a = n * (0.55 + 0.45 * Math.sin(t * 9 + s.ph * TAU)); g.fillStyle = `rgba(255,250,220,${a.toFixed(3)})`; g.beginPath(); g.arc(s.x, s.y, s.s, 0, TAU); g.fill(); }
      // sun + moon on a wheel about the view axis (the day/night cycle spins it); both fade below the horizon
      const ph = skyPhase(t), ang = ph * TAU, cyc = skyCycles.find(c => t >= c.a && t <= c.b);
      if (cyc && !cyc.ax) { const m = camAt((cyc.a + cyc.b) / 2); cyc.ax = [-Math.sin(m.yaw * D2R), 0, -Math.cos(m.yaw * D2R)]; }
      const ax = cyc ? cyc.ax : [0, 0, -1];
      const rot = (v, a) => { const c = Math.cos(a), s = Math.sin(a), k = ax, d = k[0] * v[0] + k[1] * v[1] + k[2] * v[2], cr = cross(k, v);
        return [v[0] * c + cr[0] * s + k[0] * d * (1 - c), v[1] * c + cr[1] * s + k[1] * d * (1 - c), v[2] * c + cr[2] * s + k[2] * d * (1 - c)]; };
      const al = SUN0[0] * ax[0] + SUN0[1] * ax[1] + SUN0[2] * ax[2], moon0 = norm([2 * al * ax[0] - SUN0[0], 2 * al * ax[1] - SUN0[1], 2 * al * ax[2] - SUN0[2]]);   // mirrored across the wheel axis
      const sun = rot(SUN0, -ang), moon = rot(moon0, -ang);
      const ps = projDir(sun), pm = projDir(moon);
      if (ps) { const a = clamp(sun[1] / 0.12 + 0.3) * (1 - down);
        const rg = g.createRadialGradient(ps[0], ps[1], 0, ps[0], ps[1], 720); rg.addColorStop(0, `rgba(255,246,210,${0.7 * a})`); rg.addColorStop(1, 'rgba(255,246,210,0)'); g.fillStyle = rg; g.fillRect(0, 0, 1080, 1920);
        if (a > 0.01) { g.beginPath(); g.arc(ps[0], ps[1], 110, 0, TAU); g.fillStyle = `rgba(255,240,180,${0.22 * a})`; g.fill(); g.beginPath(); g.arc(ps[0], ps[1], 74, 0, TAU); g.fillStyle = `rgba(255,236,150,${a})`; g.fill();
          g.beginPath(); g.arc(ps[0] - 8, ps[1] - 8, 60, 0, TAU); g.fillStyle = `rgba(255,250,224,${a})`; g.fill(); } }
      if (pm) { const a = clamp(moon[1] / 0.12 + 0.3) * (1 - down) * (0.35 + 0.65 * n);
        if (a > 0.01) { const rg = g.createRadialGradient(pm[0], pm[1], 0, pm[0], pm[1], 260); rg.addColorStop(0, `rgba(230,225,255,${0.35 * a})`); rg.addColorStop(1, 'rgba(230,225,255,0)'); g.fillStyle = rg; g.fillRect(pm[0] - 260, pm[1] - 260, 520, 520);
          g.save(); g.beginPath(); g.arc(pm[0], pm[1], 62, 0, TAU); g.clip(); g.beginPath(); g.arc(pm[0], pm[1], 62, 0, TAU); g.arc(pm[0] + 30, pm[1] - 18, 54, 0, TAU);
          g.fillStyle = `rgba(255,246,216,${a})`; g.fill('evenodd'); g.restore(); } }
    }
    // clouds (billboards on a far ring) and decorative mini islands
    const clouds = (() => { const r = S.rng(555); return Array.from({ length: 30 }, (_, i) => { const a = r() * TAU, rr = 95 + r() * 40, low = i < 16, n = 4 + ((r() * 3) | 0), w = (low ? 9 : 6) + r() * 4;
      return { x: Math.cos(a) * rr, y: low ? -26 - r() * 10 : 8 + r() * 16, z: -30 + Math.sin(a) * rr, ph: r(), puffs: Array.from({ length: n }, (_, k) => ({ dx: (k / (n - 1) - 0.5) * w * 2, dy: (r() - 0.2) * w * 0.35, r: w * (0.45 + r() * 0.4) * (k === 0 || k === n - 1 ? 0.7 : 1) })) }; }); })();
    const seaClouds = (() => { const r = S.rng(556); return Array.from({ length: 16 }, () => { const a = r() * TAU, rr = r() * 55; const w = 6 + r() * 5;
      return { x: Math.cos(a) * rr, y: -24 - r() * 6, z: -30 + Math.sin(a) * rr, ph: r(), puffs: Array.from({ length: 4 }, (_, k) => ({ dx: (k / 3 - 0.5) * w * 2, dy: (r() - 0.2) * w * 0.3, r: w * (0.5 + r() * 0.35) })) }; }); })();
    function drawCloud(g, c, t) {
      const x = c.x + 1.5 * Math.sin(lp(t, 0.03) + c.ph * TAU), p = P(x, c.y, c.z); if (p[2] < 3) return;
      const k = p[3], rx = C.L2[0], ry = C.L2[1];
      for (const pf of c.puffs) { g.beginPath(); g.arc(p[0] + pf.dx * k, p[1] + pf.dy * k + pf.r * k * 0.12, pf.r * k, 0, TAU); g.fillStyle = rgb(PAL.cloudSh, 1, 1, 0.95); g.fill(); }
      for (const pf of c.puffs) { g.beginPath(); g.arc(p[0] + pf.dx * k + rx * pf.r * k * 0.12, p[1] + pf.dy * k + ry * pf.r * k * 0.12 - pf.r * k * 0.08, pf.r * k * 0.93, 0, TAU); g.fillStyle = rgb(PAL.cloud, 1, 1, 0.97); g.fill(); }
    }
    const minis = [{ x: 12, y: -6, z: -19, s: 1.2, ph: 0.1 }, { x: -13, y: -4, z: -16, s: 1.0, ph: 0.5 }, { x: 15, y: -3, z: -41, s: 1.3, ph: 0.8 }, { x: -14, y: -7, z: -41, s: 1.1, ph: 0.3 },
      { x: -2, y: -2, z: -22, s: 0.9, ph: 0.65 }, { x: -8, y: -9, z: -46, s: 0.9, ph: 0.45 }, { x: 1, y: -10, z: -30, s: 1.8, ph: 0.2 }, { x: -20, y: -5, z: -27, s: 0.8, ph: 0.9 }, { x: 22, y: -6, z: -30, s: 0.9, ph: 0.15 }];
    function drawMini(g, m, t) {
      const y = m.y + 0.35 * Math.sin(lp(t, 0.35) + m.ph * TAU), s = m.s;
      const all = [];
      prismFaces(m.x, m.z, y - 0.35 * s, y, 1.7 * s, 7, m.ph * 3).forEach(f => all.push({ pts: f.pts, n: f.n, c: f.c, col: f.top ? PAL.grass : PAL.coral }));
      const tip = [m.x, y - 2.4 * s, m.z];
      for (let i = 0; i < 7; i++) { const a0 = m.ph * 3 + i / 7 * TAU, a1 = m.ph * 3 + (i + 1) / 7 * TAU; const pts = [[m.x + Math.cos(a0) * 1.7 * s, y - 0.35 * s, m.z + Math.sin(a0) * 1.7 * s], [m.x + Math.cos(a1) * 1.7 * s, y - 0.35 * s, m.z + Math.sin(a1) * 1.7 * s], tip];
        let n = faceNormal(pts); const c = centroid(pts); if (n[0] * (c[0] - m.x) + n[2] * (c[2] - m.z) < 0) n = n.map(v => -v); all.push({ pts, n, c, col: PAL.rock1 }); }
      for (const f of sortFaces(all)) poly(g, f.pts, rgb(f.col, shadeOf(f.n), 1));
      const tc = P(m.x + 0.3 * s, y + 0.9 * s, m.z), tb = P(m.x + 0.3 * s, y, m.z);
      toonCapsule(g, tb, tc, 0.09 * s * tc[3], PAL.trunk, 1);
      toonSphere(g, P(m.x + 0.3 * s, y + 1.25 * s, m.z), 0.62 * s * tc[3], m.ph > 0.5 ? PAL.blossom : PAL.leaf, 1);
    }

    // ================================================================== island terrain
    function islVisible(isl) {
      const c = CS(isl.x, isl.y - 2, isl.z); if (c[2] < -isl.r * 1.5) return false;
      if (c[2] < 1) return true;
      const p = P(isl.x, isl.y - 2, isl.z), rp = (isl.r + 6) * p[3];
      return p[0] > -rp && p[0] < 1080 + rp && p[1] > -rp && p[1] < 1920 + rp;
    }
    function drawIsland(g, isl, t) {
      for (const d of isl.debris) { const yy = d.y + 0.3 * Math.sin(lp(t, 0.4) + d.ph * TAU); const fs = prismFaces(d.x, d.z, yy - 0.6 * d.s, yy, 0.7 * d.s, 5, d.x).filter(f => facing(f.n, f.c)); fs.forEach(f => poly(g, f.pts, rgb(f.top ? PAL.grass : PAL.rock2, shadeOf(f.n), 1))); }
      for (const f of sortFaces(isl.faces)) poly(g, f.pts, rgb(f.col, shadeOf(f.n), 1));
      if (C.pos[1] < isl.y) return;
      const y = isl.y, cx = isl.x, cz = isl.z;
      const N = Math.max(24, Math.round(isl.r * 6));
      poly(g, circlePts(cx, y, cz, isl.r, N), rgb(PAL.grass, 1.0, 1), false);
      if (isl.top === 'grass') { for (const fl of isl.flowers) floret(g, fl); return; }
      poly(g, circlePts(cx, y, cz, isl.inner + 0.5, N), rgb(PAL.stone, 1.0, 1), false);
      const sp = poly(g, circlePts(cx, y, cz, isl.inner, N), rgb(isl.top === 'wood' ? PAL.woodDeep : isl.top === 'check' ? H('#F3C6DC') : isl.top === 'rings' ? PAL.cream : isl.top === 'stone' ? H('#E6DCFF') : PAL.grout, 1.0, 1), false);
      if (sp) {
        g.save(); pathPts(g, sp); g.clip();
        const R2 = isl.R, F2 = isl.F, L = (u, v) => [cx + R2[0] * u + F2[0] * v, y, cz + R2[2] * u + F2[2] * v];
        if (isl.top === 'plaza' || isl.top === 'check') {
          const gs = 1.2, ins = 0.05, h = gs / 2 - ins, A = isl.top === 'plaza' ? [PAL.tileA, PAL.tileB] : [H('#FFF1F7'), H('#FFD7EA')];
          for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const u = i * gs, v = j * gs; if (Math.hypot(u, v) > isl.inner + 0.9) continue;
            poly(g, [L(u - h, v - h), L(u + h, v - h), L(u + h, v + h), L(u - h, v + h)], rgb((i + j) & 1 ? A[0] : A[1], 1, 1), false); }
        } else if (isl.top === 'wood') {
          const pw = 0.62; for (let j = -12; j <= 12; j++) { const v = j * pw; poly(g, [L(-isl.inner, v - pw / 2 + 0.03), L(isl.inner, v - pw / 2 + 0.03), L(isl.inner, v + pw / 2 - 0.03), L(-isl.inner, v + pw / 2 - 0.03)], rgb(j & 1 ? PAL.wood : H('#FADDAE'), 1, 1), false); }
        } else if (isl.top === 'rings') {
          for (let k = 0; k < 6; k++) { const rr = isl.inner * (1 - k / 6) - 0.08; poly(g, circlePts(cx, y + 0.001 * k, cz, rr, N), rgb(k & 1 ? PAL.cream : H('#FFE9A8'), 1, 1), false); }
        } else if (isl.top === 'stone') {
          for (let k = 0; k < 12; k++) { const a0 = k / 12 * TAU, a1 = (k + 1) / 12 * TAU, rr = isl.inner + 0.2;
            poly(g, [[cx, y, cz], [cx + Math.cos(a0) * rr, y, cz + Math.sin(a0) * rr], [cx + Math.cos((a0 + a1) / 2) * rr, y, cz + Math.sin((a0 + a1) / 2) * rr], [cx + Math.cos(a1) * rr, y, cz + Math.sin(a1) * rr]], rgb(k & 1 ? H('#F4EEFF') : H('#E9E0FF'), 1, 1), false); }
        }
        g.restore();
      }
      for (const fl of isl.flowers) floret(g, fl, y);
    }
    function floret(g, fl, y = 0) { const p = P(fl.x, (fl.y ?? y) + 0.02, fl.z); if (p[2] < 1) return; g.beginPath(); g.arc(p[0], p[1], Math.max(1.2, 0.08 * p[3]), 0, TAU); g.fillStyle = rgb(fl.c, 1, 1); g.fill(); }
    ISLIST.forEach(isl => isl.flowers.forEach(f => f.y = isl.y));

    // ================================================================== registry + render
    function reportErr(o, e) { if (o._err) return; o._err = 1; console.error('[' + (o.scene || 'world') + '] ' + (e && e.stack || e)); }
    W.dropScene = name => { for (const arr of [ITEMS, KEYS, ORBITS, ADDS, heroOv]) for (let i = arr.length - 1; i >= 0; i--) if (arr[i].scene === name) arr.splice(i, 1); prepped = null; };
    const FOCUS = [], FLASHES = [];
    W.focus = (a, b, fn) => FOCUS.push({ a, b, fn });
    W.flash = (t, amt = 0.6, dec = 0.08, col = '255,255,255') => FLASHES.push({ t, amt, dec, col });
    let CAMS = null;
    W.camState = () => CAMS;
    function assign(pt, name) {
      if (name) return ISL[name] || null;
      for (const isl of ISLIST) { const dx = pt[0] - isl.x, dz = pt[2] - isl.z; if (dx * dx + dz * dz < (isl.r + 1.0) * (isl.r + 1.0) && pt[1] > isl.y - 0.8 && pt[1] < isl.y + 30) return isl; }
      return null;
    }
    function runFlat(layer, g, t) {
      for (const it of ITEMS) if (it.layer === layer && t >= it.a && t <= it.b) { g.save(); try { it.draw(g, t); } catch (e) { reportErr(it, e); } g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); }
    }
    function render(t) {
      const cs = camAt(t); CAMS = cs; setCam(toRad(cs));
      const nightPh = skyPhase(t); G.night = (1 - Math.cos(TAU * nightPh)) / 2;
      const g = Y; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
      drawSky(g, t, cs);
      runFlat('back', g, t);
      // collect: island groups (terrain + decor + their items) and free items, painter-sorted far -> near
      const groups = [];
      for (const isl of ISLIST) { isl._vis = islVisible(isl); isl._items = []; isl._grounds = []; if (isl._vis) groups.push({ d: CS(isl.x, isl.y - 1.5, isl.z)[2], isl }); }
      const free = [];
      let owner = null;
      const put = (pt, draw, ground, islName) => {
        const c = CS(pt[0], pt[1], pt[2]); const isl = assign(pt, islName || (owner && owner.isl));
        const it = [c[2], draw, owner];
        if (isl) { if (!isl._vis) return; isl._items.push(it); if (ground) isl._grounds.push([ground, owner]); }
        else if (c[2] > 0.6) free.push({ d: c[2], it });
      };
      for (const isl of ISLIST) if (isl._vis) for (const dc of isl.decor) { isl._items.push([CS(...dc.p)[2], gg => dc.draw(gg, t), null]); if (dc.ground) isl._grounds.push([dc.ground, null]); }
      for (const c of clouds) free.push({ d: CS(c.x, c.y, c.z)[2], it: [0, gg => drawCloud(gg, c, t), null] });
      for (const c of seaClouds) free.push({ d: CS(c.x, c.y, c.z)[2], it: [0, gg => drawCloud(gg, c, t), null] });
      for (const m of minis) free.push({ d: CS(m.x, m.y, m.z)[2], it: [0, gg => drawMini(gg, m, t), null] });
      for (const it of ITEMS) {
        if (it.layer !== 'obj' || t < it.a || t > it.b) continue;
        owner = it;
        try { if (it.emit) it.emit(t, put); else { const at = typeof it.at === 'function' ? it.at(t) : it.at; if (at) put(at, gg => it.draw(gg, t), it.ground ? gg => it.ground(gg, t) : null, it.isl); } }
        catch (e) { reportErr(it, e); }
      }
      owner = null;
      const all = groups.map(gp => ({ d: gp.d, isl: gp.isl })).concat(free);
      all.sort((a, b) => b.d - a.d);
      const call = (fn, own) => { if (!own) { fn(g); return; } g.save(); try { fn(g); } catch (e) { reportErr(own, e); } g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); };
      for (const e of all) {
        if (e.isl) {
          const isl = e.isl; drawIsland(g, isl, t);
          for (const [fn, own] of isl._grounds) call(fn, own);
          isl._items.sort((a, b) => b[0] - a[0]);
          for (const it of isl._items) call(it[1], it[2]);
        } else call(e.it[1], e.it[2]);
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      runFlat('front', g, t);

      // ---------------- post: whip blur, tilt-shift, vignette
      X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.filter = 'none';
      X.drawImage(cvScn, 0, 0);
      XB.setTransform(1, 0, 0, 1, 0, 0); XB.clearRect(0, 0, 540, 960); XB.filter = 'blur(6px)'; XB.drawImage(cvScn, 0, 0, 540, 960); XB.filter = 'none';
      // whip: how far the focus point travelled on screen since the previous frame
      let whip = 0, wdx = 0, wdy = 0;
      { const pc = camAt(Math.max(0, t - 1 / 60)); setCam(toRad(pc)); const a = P(cs.tx, cs.ty, cs.tz), b = P(cs.tx + 3, cs.ty, cs.tz); setCam(toRad(cs));
        const a2 = P(cs.tx, cs.ty, cs.tz), b2 = P(cs.tx + 3, cs.ty, cs.tz);
        wdx = (a2[0] - a[0]) + (b2[0] - b[0]) * 0.5; wdy = (a2[1] - a[1]) + (b2[1] - b[1]) * 0.5;
        const sp = Math.hypot(wdx, wdy) + Math.abs(cs.yaw - pc.yaw) * 14 + Math.abs(cs.pitch - pc.pitch) * 14; whip = clamp((sp - 48) / 90); }
      if (whip > 0.01) { X.save(); X.globalAlpha = whip * 0.85; X.drawImage(cvBlur, -6, -6, 1092, 1932);
        const m = Math.hypot(wdx, wdy) || 1, ux = wdx / m, uy = wdy / m; X.globalAlpha = whip * 0.35; for (const k of [-1, 1]) X.drawImage(cvBlur, -6 + ux * k * 26 * whip, -6 + uy * k * 26 * whip, 1092, 1932); X.restore(); }
      XM.globalCompositeOperation = 'source-over'; XM.clearRect(0, 0, 1080, 1920); XM.drawImage(cvBlur, -6, -6, 1092, 1932);
      XM.globalCompositeOperation = 'destination-in';
      let fy = 960 + (cs.oy || 0), half = 400;
      for (const f of FOCUS) if (t >= f.a && t <= f.b) { const v = f.fn(t); if (v != null) { if (typeof v === 'number') fy = v; else { fy = v.y ?? fy; half = v.half ?? half; } } }
      const ramp = 380, s01 = v => clamp(v / 1920, 0, 1), mg = XM.createLinearGradient(0, 0, 0, 1920);
      mg.addColorStop(0, 'rgba(0,0,0,1)'); mg.addColorStop(s01(fy - half - ramp), 'rgba(0,0,0,1)'); mg.addColorStop(s01(fy - half), 'rgba(0,0,0,0)');
      mg.addColorStop(s01(fy + half), 'rgba(0,0,0,0)'); mg.addColorStop(s01(fy + half + ramp), 'rgba(0,0,0,1)'); mg.addColorStop(1, 'rgba(0,0,0,1)');
      XM.fillStyle = mg; XM.fillRect(0, 0, 1080, 1920); XM.globalCompositeOperation = 'source-over';
      X.drawImage(cvMask, 0, 0);
      X.drawImage(cvVig, 0, 0);
      runFlat('hud', X, t);
      let fl = 0, fc = '255,255,255'; for (const f of FLASHES) { const v = f.amt * pulse(t, f.t, f.dec); if (v > fl) { fl = v; fc = f.col; } }
      if (fl > 0.003) { X.fillStyle = `rgba(${fc},${Math.min(0.95, fl)})`; X.fillRect(0, 0, 1080, 1920); }
      const fr = Math.round(t * 60);
      X.save(); X.globalAlpha = 0.045; X.globalCompositeOperation = 'overlay'; X.translate((fr * 73) % 256, (fr * 151) % 256); X.fillStyle = grainPat; X.fillRect(-256, -256, 1080 + 512, 1920 + 512); X.restore();
      updateDOM(t);
    }

    // ================================================================== DOM text: captions, sources, tags
    const NAVY = '#23234A', CORAL = '#FF4F5E';
    // page = rows; row = {t: shown text, src: narration substring it reads (default t), size, hi: [shown substrings in coral]}
    const CAPS = [
      [[{ t: '拾ったお金は', size: 68 }, { t: 'すぐ忘れるのに、', size: 68, hi: ['すぐ忘れる'] }],
        [{ t: '落としたお金は、', size: 84, hi: ['落とした'] }],
        [{ t: '何日も', size: 68, hi: ['何日も'] }, { t: '頭から離れない。', size: 84, hi: ['離れない'] }]],
      [[{ t: 'アメリカの大学で、', size: 70 }],
        [{ t: '半分の学生にだけ、', size: 76, hi: ['半分'] }],
        [{ t: 'マグカップを配った', size: 66, hi: ['マグカップ'] }, { t: '実験があります。', size: 66, hi: ['実験'] }]],
      [[{ t: 'もらった人は、', size: 62 }, { t: '約7ドルでないと売らない。', src: '約七ドルでないと売らない。', size: 66, hi: ['約7ドル'] }],
        [{ t: 'もらっていない人は、', size: 62 }, { t: '約3ドルしか払わない。', src: '約三ドルしか払わない。', size: 66, hi: ['約3ドル'] }]],
      [[{ t: '同じカップなのに、', size: 70 }],
        [{ t: '自分の物に', src: '自分の物になったとたん、', size: 70, hi: ['自分の物'] }, { t: 'なったとたん、', src: null, size: 70 }],
        [{ t: '手放すのが', size: 66 }, { t: '損に感じるのです。', size: 80, hi: ['損'] }]],
      [[{ t: 'たくさんの研究を', src: 'たくさんの研究をまとめると、', size: 66 }, { t: 'まとめると、', src: null, size: 66 }],
        [{ t: '失う痛みは、', size: 72, hi: ['失う'] }, { t: '得る喜びの、', size: 72, hi: ['得る'] }],
        [{ t: 'およそ2倍でした。', src: 'およそ二倍でした。', size: 92, hi: ['2倍'] }]],
      [[{ t: 'ところが、', size: 84 }],
        [{ t: '小さな額では、', size: 76, hi: ['小さな額'] }],
        [{ t: 'この差がほとんど', src: 'この差がほとんど出ないという研究もあります。', size: 64 }, { t: '出ないという研究もあります。', src: null, size: 64, hi: ['出ない'] }]],
      [[{ t: 'つまり答えは、', size: 72 }],
        [{ t: '大きい。', size: 132, hi: ['大きい'] }],
        [{ t: '特に、', size: 62 }, { t: '大事な物や大きなお金ほど、', src: '大事な物や大きなお金ほど、', size: 62, hi: ['大事な物', '大きなお金'] }],
        [{ t: '失う痛みが勝ちます。', size: 78, hi: ['失う痛み'] }]],
      [[{ t: 'だから手放せない時は、', size: 66 }],
        [{ t: '自分に聞く。', size: 76 }],
        [{ t: '今それを', src: '今それを持っていなかったら、', size: 64 }, { t: '持っていなかったら、', src: null, size: 72, hi: ['持っていなかったら'] }],
        [{ t: '買うだろうか。', size: 96, hi: ['買う'] }]],
    ];
    const capCfg = S.L.map(() => ({ y: 232 }));
    W.caption = (i, o) => Object.assign(capCfg[i], o);
    W.CAPS = CAPS;
    const pages = [];
    const PUN = /[、。？！]/;
    function buildCaptions() {
      S.L.forEach((ln, i) => {
        const pgs = CAPS[i] || [[{ t: ln.text, size: 60 }]];
        let prevEnd = ln.t0;
        const built = pgs.map((rows, pi) => {
          const el = document.createElement('div');
          el.style.cssText = `position:absolute;left:50%;top:${capCfg[i].y}px;transform-origin:50% 0%;padding:24px 42px 28px;border-radius:40px;background:rgba(255,255,255,0.95);` +
            'box-shadow:0 14px 0 rgba(70,60,150,0.16),0 24px 46px rgba(50,40,120,0.22);text-align:center;white-space:nowrap;font-family:"Zen Maru Gothic";font-weight:900;opacity:0;color:' + NAVY;
          const chars = [];
          // timing: a row with src reads that substring; src:null continues the previous src (shares its span)
          const spans = [];
          rows.forEach((row, ri) => {
            let a, b;
            if (row.src === null && spans.length) { const prev = spans[spans.length - 1]; const tot = prev.n + [...row.t].filter(c => !PUN.test(c)).length; const mid = prev.a + (prev.b - prev.a) * prev.n / tot;
              b = prev.b; prev.b = mid; a = mid; }
            else { try { const src = row.src || row.t; a = S.kw(i, src); b = S.kwEnd(i, src); } catch (e) { a = prevEnd; b = Math.min(ln.t1, a + 0.8); } }
            spans.push({ a, b, n: [...row.t].filter(c => !PUN.test(c)).length });
            prevEnd = b;
          });
          rows.forEach((row, ri) => {
            const div = document.createElement('div');
            div.style.cssText = `font-size:${row.size || 64}px;line-height:1.2;letter-spacing:0.02em;${ri ? 'margin-top:2px;' : ''}`;
            const txt = [...row.t], hiMask = txt.map(() => false);
            for (const h of row.hi || []) { const idx = row.t.indexOf(h); if (idx >= 0) for (let k = [...row.t.slice(0, idx)].length; k < [...row.t.slice(0, idx)].length + [...h].length; k++) hiMask[k] = true; }
            const sp = spans[ri]; let k = 0;
            txt.forEach((ch, ci) => {
              const s = document.createElement('span'); s.textContent = ch;
              s.style.cssText = `display:inline-block;transform-origin:50% 80%;${hiMask[ci] ? 'color:' + CORAL + ';' : ''}`;
              div.appendChild(s);
              let tt; if (PUN.test(ch)) tt = sp.a + (sp.b - sp.a) * Math.max(0, k - 1) / Math.max(1, sp.n) + 0.05; else { tt = sp.a + (sp.b - sp.a) * k / Math.max(1, sp.n); k++; }
              chars.push({ el: s, t: tt - 0.06, big: (row.size || 64) >= 90, hi: hiMask[ci] });
            });
            el.appendChild(div);
          });
          capLayer.appendChild(el);
          const w = el.offsetWidth || 900, h = el.offsetHeight || 200;
          const fit = Math.min(1, 930 / w, (1500 - capCfg[i].y) / h);
          return { el, chars, tin: chars.length ? chars[0].t - 0.06 : ln.t0, fit, line: i, pi, hidden: true };
        });
        built.forEach((p, k) => { p.tout = k + 1 < built.length ? built[k + 1].tin : Math.min(ln.t1 + 0.4, (S.L[i + 1] ? S.L[i + 1].t0 : D) - 0.08); });
        pages.push(...built);
      });
    }
    function charAnim(el, t, t0, big) {
      const u = (t - t0) / (big ? 0.2 : 0.16);
      if (u <= 0) { el.style.opacity = 0; el.style.transform = 'translateY(-30px) scale(1.5)'; return; }
      if (u >= 1.4) { el.style.opacity = 1; el.style.transform = 'none'; return; }
      const e = E.outBack(u, big ? 2.8 : 2.2), o = clamp(u * 2.5);
      el.style.opacity = o;
      el.style.transform = big ? `translateY(${(1 - e) * -10}px) scale(${lerp(2.3, 1, e)}) rotate(${(1 - E.outCubic(u)) * -14}deg)` : `translateY(${(1 - e) * 24}px) scale(${lerp(1.4, 1, e)})`;
    }
    function updateCaptions(t) {
      for (const p of pages) {
        if (t < p.tin - 0.02 || t > p.tout + 0.12) { if (!p.hidden) { p.el.style.opacity = 0; p.el.style.visibility = 'hidden'; p.hidden = true; } continue; }
        if (p.hidden) { p.el.style.visibility = 'visible'; p.hidden = false; }
        const ui = E.outBack((t - p.tin + 0.02) / 0.22, 1.8), uo = E.inCubic((t - p.tout) / 0.11);
        p.el.style.opacity = clamp((t - p.tin + 0.02) / 0.06) * (1 - clamp((t - p.tout) / 0.11));
        p.el.style.transform = `translate(-50%,0) translateY(${(1 - ui) * 40 - uo * 90}px) scale(${p.fit * lerp(0.7, 1, ui) * lerp(1, 0.8, uo)})`;
        for (const c of p.chars) charAnim(c.el, t, c.t, c.big);
      }
    }
    // sources: small pill at the bottom-left, one at a time
    const SRC = [];
    W.source = (text, a, b) => {
      const el = document.createElement('div');
      el.style.cssText = 'position:absolute;left:60px;top:1452px;padding:10px 22px 12px 18px;border-radius:999px;background:rgba(255,255,255,0.86);box-shadow:0 6px 18px rgba(40,30,110,0.18);' +
        'font-family:"Zen Maru Gothic";font-weight:700;font-size:27px;color:#23234A;white-space:nowrap;opacity:0;visibility:hidden;letter-spacing:0.01em';
      el.innerHTML = '<span style="display:inline-block;background:#FF5A5F;color:#fff;border-radius:999px;padding:1px 12px 3px;margin-right:12px;font-size:23px">出典</span>';
      el.appendChild(document.createTextNode(text));
      capLayer.appendChild(el);
      SRC.push({ el, a, b, fit: 1 });
    };
    function updateSources(t) {
      for (const s of SRC) {
        if (s.fit === 1 && s.el.offsetWidth > 940) s.fit = 940 / s.el.offsetWidth;
        if (t < s.a || t > s.b + 0.2) { s.el.style.visibility = 'hidden'; continue; }
        s.el.style.visibility = 'visible';
        const ui = E.outCubic((t - s.a) / 0.3), uo = E.inCubic((t - s.b) / 0.2);
        s.el.style.opacity = ui * (1 - uo);
        s.el.style.transform = `translateX(${(1 - ui) * -40 - uo * 30}px) scale(${s.fit})`;
        s.el.style.transformOrigin = '0 50%';
      }
    }
    // tags: DOM text anchored to a 3D point. W.tag(text, {a, b, at: pt | t=>pt, style:'pill'|'stamp'|'bubble'|'plain', size, col, bg, rot, dx, dy})
    const TAGS = [];
    W.tag = (text, o = {}) => {
      const style = o.style || 'pill', size = o.size || 52, el = document.createElement('div');
      const base = 'position:absolute;left:0;top:0;white-space:nowrap;font-family:"Zen Maru Gothic";font-weight:900;opacity:0;visibility:hidden;letter-spacing:0.02em;';
      if (style === 'pill') el.style.cssText = base + `padding:14px 32px 18px;border-radius:999px;background:${o.bg || '#FFD23F'};border:6px solid #23234A;box-shadow:0 9px 0 #23234A,0 22px 36px rgba(30,20,80,0.3);font-size:${size}px;color:${o.col || '#23234A'}`;
      else if (style === 'stamp') el.style.cssText = base + `padding:8px 26px 12px;border-radius:18px;border:8px solid ${o.col || '#FF4F5E'};color:${o.col || '#FF4F5E'};background:rgba(255,255,255,0.92);font-size:${size}px;box-shadow:0 10px 24px rgba(30,20,80,0.25)`;
      else if (style === 'bubble') el.style.cssText = base + `padding:20px 38px 24px;border-radius:44px;background:#fff;border:6px solid #23234A;box-shadow:0 10px 0 rgba(35,35,74,0.25),0 24px 40px rgba(30,20,80,0.25);font-size:${size}px;color:${o.col || '#23234A'}`;
      else el.style.cssText = base + `font-size:${size}px;color:${o.col || '#fff'};text-shadow:0 5px 0 #23234A,0 -3px 0 #23234A,4px 0 0 #23234A,-4px 0 0 #23234A,0 12px 24px rgba(20,20,60,0.35)`;
      el.textContent = text;
      if (style === 'bubble' || style === 'pill') { const tail = document.createElement('div');
        tail.style.cssText = `position:absolute;left:50%;bottom:-30px;margin-left:-20px;width:0;height:0;border-left:20px solid transparent;border-right:20px solid transparent;border-top:28px solid #23234A`; el.appendChild(tail); }
      capLayer.appendChild(el);
      const tg = Object.assign({ el, style, w: 0, h: 0 }, o); TAGS.push(tg); return tg;
    };
    function updateTags(t) {
      for (const g of TAGS) {
        if (t < g.a || t > g.b + 0.15) { g.el.style.visibility = 'hidden'; continue; }
        if (!g.w) { g.w = g.el.offsetWidth; g.h = g.el.offsetHeight; }
        const pt = typeof g.at === 'function' ? g.at(t) : g.at; const p = pt ? P(...pt) : [540, 900, 10];
        if (p[2] < 0.5) { g.el.style.visibility = 'hidden'; continue; }
        g.el.style.visibility = 'visible';
        const u = (t - g.a), uo = E.inCubic((t - g.b) / 0.15);
        let sc, rot = g.rot || 0;
        if (g.style === 'stamp') { sc = lerp(2.4, 1, E.outBack(u / 0.13, 1.6)); rot += (1 - E.outCubic(u / 0.13)) * 12; } else sc = lerp(0.3, 1, E.outBack(u / 0.24, 2.2));
        sc *= 1 - 0.4 * uo;
        const w = g.w * sc, h = g.h * sc;
        const x = clamp(p[0] + (g.dx || 0) - g.w / 2, 60 + (w - g.w) / 2, 1000 - g.w - (w - g.w) / 2), y = clamp(p[1] + (g.dy || 0) - g.h, 220 + (h - g.h) / 2, 1490 - g.h - (h - g.h) / 2);
        g.el.style.opacity = clamp(u * 8) * (1 - uo);
        g.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sc.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
      }
    }
    function updateDOM(t) { updateCaptions(t); updateSources(t); updateTags(t); }

    // ================================================================== finish (called by main.js after the scenes)
    W.finish = () => { buildCaptions(); S.frame(render); };
    W.render = render;
    return W;
  }
  window.WORLD = { create };
})();
