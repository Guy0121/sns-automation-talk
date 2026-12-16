// lab-iso: E「ミニチュア3D」. A rotating toy diorama drawn with a small 3D engine (iso3d.js) inside S.frame, captions in DOM.
// Narration: vox-jam line 1 (film/phrases.json). Everything is a pure function of t.
STUDIO.define({
  phrases: 'phrases.json', bpm: 120,
  fonts: ['900 64px "Zen Maru Gothic"', '400 100px "Dela Gothic One"', '900 80px "M PLUS Rounded 1c"'],
  build(S) {
    const { clamp, lerp, seg, E, D2R, C, setCam, P, CS, projPoly, circlePts, rgb, hex, shadeOf, facing, norm, clipY, pathPts, poly,
      groundCircle, toonCapsule, toonSphere, boxFaces, prismFaces, faceTransform, heartPath } = ISO;
    const TAU = Math.PI * 2;
    const B = S.B, D = S.D;
    const T_FREEZE = 3.4375, T_PAY = 4.25, T_TEASE = 5.0625, T_FLIP = 5.125, T_Q = 5.1875, T_LABEL = 5.3125;
    const tw = t => t < T_FREEZE ? t : t < T_PAY ? T_FREEZE : T_FREEZE + (t - T_PAY);   // world time (frozen in the freeze)
    const pulse = (t, t0, d) => t >= t0 ? Math.exp(-(t - t0) / d) : 0;
    const hop = (u, dur, h) => u > 0 && u < dur ? h * 4 * (u / dur) * (1 - u / dur) : 0;
    const H = hex;
    const PAL = {
      skyTop: H('#5DBEFF'), skyMid: H('#B4E6FF'), skyBot: H('#FFD9EE'), sun: H('#FFF4C8'),
      grass: H('#7EE0B5'), grassSide: H('#57C996'), tileA: H('#F2FDF7'), tileB: H('#DDF6EA'), grout: H('#B3E3CC'), stone: H('#FFF0D6'),
      coral: H('#FF8B73'), coralDeep: H('#F06F5C'), rock1: H('#B9A2F7'), rock2: H('#A48BEE'), rock3: H('#8F75E0'),
      sunny: H('#FFD23F'), lilac: H('#A68BFF'), hero: H('#FF5A5F'), navy: H('#23234A'), white: H('#FFFFFF'), cream: H('#FFF8EA'),
      leaf: H('#3FCB8E'), blossom: H('#FF9CCB'), trunk: H('#C48A64'), cloud: H('#FFFFFF'), cloudSh: H('#E4DDFF'),
    };
    const BODY = ['#5CC8FF', '#A68BFF', '#FFC83D', '#2FC79B', '#FF8CC6', '#FF9F45', '#5B78FF', '#29B6C6', '#F3EFFF', '#B6E35A'].map(H);
    const SKIN = ['#FFE2C8', '#F7C9A3', '#E0A577', '#B57A52', '#86573A'].map(H);
    const HAIR = ['#2B2440', '#5A3A2A', '#F2C35B', '#E36B5A', '#3A3A5E'].map(H);

    // ------------------------------------------------------------------ canvases
    const root = document.getElementById('root');
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const cvMain = mk(1080, 1920); cvMain.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1920px';
    root.appendChild(cvMain);
    const cvScn = mk(1080, 1920), cvBlur = mk(540, 960), cvMask = mk(1080, 1920);
    const X = cvMain.getContext('2d'), Y = cvScn.getContext('2d'), XB = cvBlur.getContext('2d'), XM = cvMask.getContext('2d');
    // grain + vignette (static, seeded)
    const cvGrain = mk(256, 256);
    { const g = cvGrain.getContext('2d'), im = g.createImageData(256, 256), r = S.rng(77);
      for (let i = 0; i < 256 * 256; i++) { const v = 128 + (r() - 0.5) * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
      g.putImageData(im, 0, 0); }
    const grainPat = X.createPattern(cvGrain, 'repeat');
    const cvVig = mk(1080, 1920);
    { const g = cvVig.getContext('2d'), rg = g.createRadialGradient(540, 900, 520, 540, 960, 1250);
      rg.addColorStop(0, 'rgba(40,30,90,0)'); rg.addColorStop(1, 'rgba(40,30,90,0.22)'); g.fillStyle = rg; g.fillRect(0, 0, 1080, 1920); }

    // ------------------------------------------------------------------ world layout (seeded)
    const rnd = S.rng(20261216);
    const R_PLAZA = 7.25, R_STONE = 7.75, R_ISLAND = 9;
    const QTILE = { x: -2.4, z: 1.2 };   // trapdoor tile centre (grid cell)
    const people = [];
    { let tries = 0;
      while (people.length < 84 && tries < 20000) {
        tries++;
        const a = rnd() * TAU, r = Math.sqrt(lerp(2.05 * 2.05, 6.85 * 6.85, rnd()));
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (Math.hypot(x - QTILE.x, z - QTILE.z) < 1.05) continue;
        if (people.some(p => Math.hypot(p.x - x, p.z - z) < 1.04)) continue;
        people.push({ x, z, r, a });
      } }
    // waves: inner first (with jitter), each wave sweeps around by angle
    { const order = people.map((p, i) => ({ i, k: p.r + rnd() * 2.2 })).sort((a, b) => a.k - b.k).map(o => people[o.i]);
      const WAVES = [{ t: 0.5, n: 4, steps: 2 }, { t: 1.0, n: 8, steps: 4 }, { t: 1.25, n: 12, steps: 4 }, { t: 1.5, n: 16, steps: 4 }, { t: 1.75, n: 20, steps: 4 }, { t: 2.0, n: 99, steps: 4 }];
      let k = 0;
      WAVES.forEach((w, wi) => {
        const grp = order.slice(k, k + w.n).sort((a, b) => a.a - b.a);
        const rot = rnd() * grp.length | 0;
        grp.forEach((p, j) => { const jj = (j + rot) % grp.length; p.wave = wi; p.step = Math.min(w.steps - 1, Math.floor(jj * w.steps / grp.length)); p.tPop = w.t + p.step * B / 8; });
        k += w.n;
      });
      S.__waves = WAVES; }
    people.forEach((p, i) => {
      p.body = BODY[(rnd() * BODY.length) | 0]; p.skin = SKIN[(rnd() * SKIN.length) | 0];
      p.style = [0, 1, 1, 2, 3][(rnd() * 5) | 0]; p.hair = HAIR[(rnd() * HAIR.length) | 0]; p.cap = BODY[(rnd() * BODY.length) | 0];
      p.ph = rnd(); p.heart = rnd() < 0.55; p.yaw = Math.atan2(-p.x, -p.z) + (rnd() - 0.5) * 0.5;
      p.s = 0.94 + rnd() * 0.12;
      p.clear = p.z > 1.3 && Math.abs(p.x) < 5.6;   // cleared from the hero shot (camera + letter blocks)
      p.nearQ = Math.hypot(p.x - QTILE.x, p.z - QTILE.z) < 2.4;
      p.hops = [];
    });
    // roulette: jumps between far candidates, always spinning forward
    const JUMPS = [];
    { const times = [2.25, 2.375, 2.5, 2.625, 2.75, 2.875, 3.0, 3.0625, 3.125, 3.1875, 3.25, 3.3125, 3.375];
      let ang = 0.6, prev = null, unwrapped = 0.6;
      times.forEach((t, i) => {
        ang += (110 + rnd() * 90) * D2R;
        let best = null, bd = 1e9;
        for (const p of people) {
          if (p.r < 2.4 || p.r > 4.7 || p === prev || p.tPop > t - 0.1) continue;
          let da = Math.abs(((Math.atan2(p.z, p.x) - ang) % TAU + TAU * 1.5) % TAU - Math.PI);
          if (da < bd) { bd = da; best = p; }
        }
        let a = Math.atan2(best.z, best.x), d = ((a - unwrapped) % TAU + TAU) % TAU;
        if (d < 1.0) d += TAU;
        unwrapped += d; ang = a; prev = best;
        JUMPS.push({ t, p: best, ang: unwrapped });
        best.hops.push(t);
      }); }
    // extra ambient hops + hearts in the overload (on beats), so the freeze has hearts in mid air
    const AMB = [];
    { for (const bt of [2.5, 2.75, 3.0, 3.125, 3.25, 3.375]) for (let k = 0; k < 5; k++) { const p = people[(rnd() * people.length) | 0]; if (!p.clear) { p.hops.push(bt + k * 0.02); AMB.push({ p, t: bt + k * 0.02 }); } } }
    // the hero is near the centre; make sure some hearts float close to him at the freeze
    const nearHero = people.filter(p => !p.clear && p.r < 3.6).slice(0, 4);
    nearHero.forEach((p, k) => { p.hops.push(3.0 + k * 0.09); AMB.push({ p, t: 3.0 + k * 0.09 }); });

    // clouds (billboards) and sparkles
    const clouds = [];
    for (let i = 0; i < 20; i++) {
      const a = rnd() * TAU, r = 20 + rnd() * 20, low = i < 9;
      const puffs = [];
      const n = 4 + (rnd() * 3 | 0), w = (low ? 3.4 : 2.2) + rnd() * 1.6;
      for (let k = 0; k < n; k++) puffs.push({ dx: (k / (n - 1) - 0.5) * w * 2, dy: (rnd() - 0.2) * w * 0.35, r: w * (0.45 + rnd() * 0.4) * (k === 0 || k === n - 1 ? 0.7 : 1) });
      clouds.push({ a, r, y: low ? -13 - rnd() * 6 : -3 + rnd() * 11, puffs, sp: 0.02 + rnd() * 0.03 });
    }
    const confetti = [];
    { const cols = ['#FF5A5F', '#FFC83D', '#5CC8FF', '#A68BFF', '#2FC79B', '#FF8CC6', '#FFFFFF'].map(H);
      for (let i = 0; i < 52; i++) { const a = Math.PI + rnd() * Math.PI, sp = 1.8 + rnd() * 3.2; confetti.push({ a, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: 3.2 + rnd() * 3.6, spin: (rnd() - 0.5) * 22, flip: 6 + rnd() * 14, c: cols[i % cols.length], w: 0.09 + rnd() * 0.07, ph: rnd() * TAU, d: rnd() * 0.06 }); } }
    const introClouds = [];
    { const spots = [[-80, 300, -1, -0.5, 1.25], [1150, 520, 1, -0.3, 1.1], [-120, 1350, -1, 0.4, 1.35], [1180, 1580, 1, 0.5, 1.2], [520, 1900, 0.1, 1, 1.15], [560, -60, -0.1, -1, 1.0]];
      for (const [x, y, dx, dy, s0] of spots) { const puffs = []; for (let k = 0; k < 6; k++) puffs.push({ dx: (rnd() - 0.5) * 420, dy: (rnd() - 0.5) * 160, r: 120 + rnd() * 120 }); introClouds.push({ x, y, dx, dy, s0, puffs }); } }
    const motes = [];
    for (let i = 0; i < 46; i++) { const a = rnd() * TAU, r = 1.5 + rnd() * 9; motes.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, y: 0.6 + rnd() * 4.5, ph: rnd(), s: 0.5 + rnd() }); }
    const flowers = [];
    for (let i = 0; i < 90; i++) { const a = rnd() * TAU, r = R_STONE + 0.15 + rnd() * (R_ISLAND - R_STONE - 0.35); flowers.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, c: [H('#FFFFFF'), H('#FFE066'), H('#FF9CCB'), H('#C7B5FF')][i % 4] }); }
    // trees (back half) + bushes (front half)
    const trees = [], bushes = [];
    for (let i = 0; i < 9; i++) { const a = (195 + i * 19 + (rnd() - 0.5) * 8) * D2R, r = 8.25 + rnd() * 0.35; trees.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, h: 0.9 + rnd() * 0.5, cr: 0.62 + rnd() * 0.3, c: i % 3 === 1 ? PAL.blossom : PAL.leaf }); }
    for (let i = 0; i < 11; i++) { const a = (12 + i * 14.5 + (rnd() - 0.5) * 6) * D2R, r = 8.4 + rnd() * 0.3; bushes.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, cr: 0.34 + rnd() * 0.16, c: i % 4 === 2 ? PAL.blossom : PAL.leaf }); }
    // mini islands
    const minis = [{ x: -15, y: -1.5, z: -13, s: 1.3, ph: 0.1 }, { x: 17, y: 2.5, z: -9, s: 1.0, ph: 0.5 }, { x: -12, y: 3.5, z: 14, s: 0.8, ph: 0.8 }, { x: 13, y: -4, z: 13, s: 1.1, ph: 0.3 }];

    // island mesh (static faces)
    const islandFaces = [];
    { const N = 28, rings = [[R_ISLAND, 0, 0, PAL.grassSide], [R_ISLAND, -0.45, 0, PAL.coral], [8.75, -1.5, 0.05, PAL.rock1], [6.9, -3.3, 0.6, PAL.rock2], [3.8, -5.3, 0.55, PAL.rock3], [1.0, -6.9, 0.25, PAL.rock3]];
      const V = rings.map(([r, y, j]) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU, rr = r * (1 + (rnd() - 0.5) * j * 0.18); return [Math.cos(a) * rr, y + (j ? (rnd() - 0.5) * j * 0.6 : 0), Math.sin(a) * rr]; }));
      const tip = [0.3, -7.9, -0.2];
      for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < N; i++) {
        const j = (i + 1) % N, col = rings[k][3];
        const tris = k < 2 ? [[V[k][i], V[k][j], V[k + 1][j], V[k + 1][i]]] : [[V[k][i], V[k][j], V[k + 1][j]], [V[k][i], V[k + 1][j], V[k + 1][i]]];
        tris.forEach(pts => { let n = ISO.faceNormal(pts); const c = ISO.centroid(pts); if (n[0] * c[0] + n[2] * c[2] < 0) n = n.map(v => -v); islandFaces.push({ pts, n, c, col: k === 1 && i % 2 ? PAL.coralDeep : col }); });
      }
      for (let i = 0; i < N; i++) { const pts = [V[5][i], V[5][(i + 1) % N], tip]; let n = ISO.faceNormal(pts); const c = ISO.centroid(pts); if (n[0] * c[0] + n[2] * c[2] < 0) n = n.map(v => -v); islandFaces.push({ pts, n, c, col: PAL.rock3 }); }
      // floating rocks under the island
    }
    const debris = [{ x: -5.5, y: -8.5, z: 2, s: 0.9 }, { x: 4.8, y: -9.5, z: -3, s: 0.7 }, { x: 1.5, y: -11, z: 5, s: 0.55 }, { x: -2.5, y: -10.5, z: -5.5, s: 0.65 }];

    // letter blocks
    const ROW1 = 'あなたの'.split(''), ROW2 = 'せいじゃない'.split('');
    const kwT = [];
    { const ph = S.L[0].phrases[3], chars = 'あなたのせいじゃない'.split(''), n = chars.length;
      for (let i = 0; i < n; i++) kwT.push(ph.t0 + (ph.t1 - ph.t0) * i / n); }
    const blocks = [];
    { const g = B / 8, ROWCOL1 = ['#A68BFF', '#5CC8FF', '#2FC79B', '#FFB23F'], ROWCOL2 = ['#FF5A5F', '#FF9F45', '#FFC23D', '#FF8CC6', '#5CC8FF', '#A68BFF'];
      const b1 = 0.7, b2 = 0.5, gap = 0.1;
      const w1 = ROW1.length * b1 + (ROW1.length - 1) * gap * b1;
      ROW1.forEach((ch, i) => blocks.push({ ch, row: 1, b: b1, u: -w1 / 2 + b1 / 2 + i * b1 * (1 + gap), v: 1.95, col: H(ROWCOL1[i]), t: Math.floor((kwT[i] + 0.02) / g) * g }));
      const sizes = ROW2.map(ch => ch === 'ゃ' ? 0.72 : 1), dotW = 0.5;
      const w2 = sizes.reduce((a, s) => a + s * b2, 0) + (ROW2.length) * gap * b2 + dotW * b2;
      let u = -w2 / 2;
      ROW2.forEach((ch, i) => { const bb = b2 * sizes[i]; blocks.push({ ch, row: 2, b: bb, u: u + bb / 2, v: 3.6, col: H(ROWCOL2[i]), t: Math.floor((kwT[4 + i] + 0.02) / g) * g }); u += bb + gap * b2; });
      blocks.push({ ch: '。', row: 2, b: b2 * 0.42, u: u + b2 * 0.24, v: 3.6, col: H('#FF5A5F'), t: 5.0625, ball: true });
    }
    const BLOCK_YAW = 9 * D2R;
    blocks.forEach(b => { const c = Math.cos(BLOCK_YAW), s = Math.sin(BLOCK_YAW); b.x = b.u * c + b.v * s; b.z = -b.u * s + b.v * c; });

    // ------------------------------------------------------------------ camera
    const KEYS = [
      { t: 0, yaw: -130, pitch: 76, d: 36, tx: 0, ty: 0.6, tz: 0, f: 1850, roll: -16 },
      { t: 0.62, yaw: -88, pitch: 38, d: 23.5, roll: 0, e: 'outCubic' },
      { t: 2.07, yaw: -88, pitch: 44, d: 22, e: 'inOutSine' },
      { t: 2.95, yaw: -88, pitch: 85, d: 21, ty: 1.0, e: 'inOutCubic' },
      { t: T_FREEZE, yaw: -88, pitch: 89, d: 12.5, ty: 2.4, e: 'inQuad' },
      { t: T_FREEZE + 1e-4, yaw: -4, pitch: 3, d: 4.8, tx: 0, ty: 2.78, tz: 0, f: 1800, roll: 0, cut: true },
      { t: T_PAY, yaw: 3, pitch: 4, d: 7.4, f: 2775, e: 'inOutSine' },
      { t: 4.75, yaw: 6, pitch: 15, d: 7.2, ty: 1.5, tz: 2.1, f: 1500, e: 'outCubic' },
      { t: T_TEASE, yaw: 7, pitch: 16, d: 7.4, e: 'lin' },
      { t: 5.4, yaw: 12, pitch: 24, d: 10, tx: -0.6, ty: 1.6, tz: 1.0, f: 1500, e: 'inOutCubic' },
      { t: 6.0, yaw: 14, pitch: 25, d: 10.5, e: 'lin' },
    ];
    { let prev = KEYS[0]; for (const k of KEYS) { for (const f of ['yaw', 'pitch', 'd', 'tx', 'ty', 'tz', 'f', 'roll']) if (k[f] === undefined) k[f] = prev[f]; prev = k; } }
    const SHAKES = [{ t: T_FREEZE, a: 22, d: 0.09, r: 0.012 }, { t: T_PAY, a: 8, d: 0.08, r: 0.006 }, { t: T_Q, a: 9, d: 0.08, r: 0.006 }];
    function camAt(t) {
      let i = 0; while (i < KEYS.length - 1 && KEYS[i + 1].t <= t) i++;
      const a = KEYS[i], b = KEYS[Math.min(i + 1, KEYS.length - 1)];
      const u = b === a ? 0 : (E[b.e || 'lin'] || E.lin)((t - a.t) / (b.t - a.t));
      const c = {};
      for (const f of ['yaw', 'pitch', 'd', 'tx', 'ty', 'tz', 'f', 'roll']) c[f] = b.cut ? a[f] : lerp(a[f], b[f], u);
      if (t < T_FREEZE) {
        c.yaw += 34 * t + 240 * Math.pow(seg(t, 2.07, T_FREEZE), 2.3);
        for (const w of S.__waves) c.d *= 1 - 0.03 * pulse(t, w.t, 0.12);
        for (const j of JUMPS) c.roll += 0.6 * pulse(t, j.t, 0.05) * (j.t > 2.95 ? 1.6 : 1);
      }
      c.yaw *= D2R; c.pitch *= D2R; c.roll *= D2R;
      c.ox = 0; c.oy = 0;
      for (const s of SHAKES) { const p = pulse(t, s.t, s.d); if (p > 0.001) { const u2 = t - s.t; c.ox += s.a * p * Math.sin(u2 * 95); c.oy += s.a * p * Math.cos(u2 * 77); c.roll += s.r * p * Math.sin(u2 * 60); } }
      // continuous hand-held drift
      c.ox += 4 * Math.sin(t * 1.7) ; c.oy += 3 * Math.sin(t * 1.3 + 1);
      return c;
    }

    // ------------------------------------------------------------------ saturation (freeze + colour wave)
    const satAt = (t, x, z) => {
      if (t < T_FREEZE) return 1;
      if (t < T_PAY) return 0.06;
      const R = (t - T_PAY) * 30, d = Math.hypot(x, z);
      return clamp(0.06 + (R - d) / 1.6);
    };
    const skySat = t => t < T_FREEZE ? 1 : t < T_PAY ? 0.06 : clamp(0.06 + ((t - T_PAY) * 30 - 9) / 5);

    // ------------------------------------------------------------------ people
    function personState(p, t) {
      const w = tw(t);
      if (w < p.tPop) return null;
      if (p.clear && t >= T_FREEZE) return null;
      const u = w - p.tPop;
      const sc = u < 0.55 ? Math.max(0.001, E.outElastic(u / 0.55, 0.4)) : 1;
      let y = hop(u, 0.32, 0.6), q = 1;
      if (u < 0.1) q = 1 + 0.4 * (1 - u / 0.1);
      else if (u > 0.32 && u < 0.7) q = 1 - 0.26 * Math.exp(-(u - 0.32) / 0.06) * Math.cos((u - 0.32) * 40);
      y += 0.035 * (0.5 + 0.5 * Math.sin(TAU * (w * 1.3 + p.ph)));
      if (w > 2.0 && w < T_FREEZE + 0.001) {   // overload: everybody bounces on the beat
        const en = lerp(0.07, 0.2, seg(w, 2.0, 3.4)), bt = (w - 2.0 - p.ph * 0.07 + 10) % B;
        y += hop(bt, 0.24, en);
        if (bt > 0.24 && bt < 0.4) q *= 1 - 0.18 * Math.exp(-(bt - 0.24) / 0.05);
      }
      if (w > T_FREEZE + 0.01) {   // after the freeze: calm sway
        y += hop(((w - T_FREEZE) * 1.0 + p.ph) % 1, 0.4, 0.05);
      }
      for (const h of p.hops) { const u2 = w - h; if (u2 > 0 && u2 < 0.3) { y += hop(u2, 0.3, 0.5); q *= 1 + 0.15 * Math.sin(u2 / 0.3 * Math.PI); } }
      let x = p.x, z = p.z, yaw = p.yaw + 0.25 * Math.sin(TAU * (w * 0.6 + p.ph));
      if (p.nearQ && t > T_FLIP) {   // recoil from the trapdoor
        const u3 = t - T_FLIP, dx = p.x - QTILE.x, dz = p.z - QTILE.z, m = Math.hypot(dx, dz) || 1, k = E.outCubic(u3 / 0.3) * 1.5;
        x += dx / m * k; z += dz / m * k; y += hop(u3, 0.3, 0.55); yaw = Math.atan2(-dx, -dz);
      }
      return { x, z, y0: y, s: sc * p.s, q, yaw, eyes: 'dot', sat: satAt(t, p.x, p.z) };
    }
    function drawPerson(g, p, st, opt = {}) {
      const s = st.s, q = st.q, r = 0.3 * s / Math.sqrt(q), h = 0.55 * s * q, rh = 0.34 * s;
      const x = st.x, z = st.z, y0 = st.y0 + (opt.base || 0), sat = st.sat;
      const yh = y0 + r + h + r * 0.55 + rh * 0.78;
      const pa = P(x, y0 + r, z), pb = P(x, y0 + r + h, z), ph = P(x, yh, z);
      if (ph[2] < 1.0) return;
      const k = (pa[3] + pb[3]) / 2;
      toonCapsule(g, pa, pb, r * k, p.body, sat);
      const R = rh * ph[3];
      const fx = Math.sin(st.yaw), fz = Math.cos(st.yaw);
      // bun behind the head
      if (p.style === 2) { const bc = P(x - fx * rh * 0.55, yh + rh * 0.55, z - fz * rh * 0.55); if (bc[2] > ph[2]) toonSphere(g, bc, rh * 0.42 * bc[3], p.hair, sat, false); }
      toonSphere(g, ph, R, p.skin, sat);
      // hair: bowl / cap, clipped to the head
      if (p.style === 1 || p.style === 3 || opt.hero) {
        const hc = P(x - fx * rh * 0.42, yh + rh * 0.98, z - fz * rh * 0.42);
        g.save(); g.beginPath(); g.arc(ph[0], ph[1], R * 1.03, 0, TAU); g.clip();
        g.beginPath(); g.arc(hc[0], hc[1], R * (p.style === 3 ? 0.84 : 0.9), 0, TAU);
        const hcol = p.style === 3 ? p.cap : p.hair;
        g.fillStyle = rgb(hcol, 0.86, sat); g.fill();
        g.beginPath(); g.arc(hc[0] + C.L2[0] * R * 0.22, hc[1] + C.L2[1] * R * 0.22, R * 0.8, 0, TAU);
        g.fillStyle = rgb(hcol, 1.06, sat); g.fill();
        g.restore();
      }
      if (p.style === 2) { const bc = P(x - fx * rh * 0.55, yh + rh * 0.55, z - fz * rh * 0.55); if (bc[2] <= ph[2]) toonSphere(g, bc, rh * 0.42 * bc[3], p.hair, sat, false); }
      // face
      const up = P(x, yh + rh, z); let ux = up[0] - ph[0], uy = up[1] - ph[1]; const um = Math.hypot(ux, uy) || 1; ux /= um; uy /= um;
      const eyeStyle = st.eyes || 'dot';
      const eyeDrop = opt.eyeDrop || 0;
      for (const sd of [-1, 1]) {
        const ea = st.yaw + sd * 0.4, ex = Math.sin(ea), ez = Math.cos(ea);
        const ey = 0.06 - eyeDrop;
        const wp = [x + ex * rh * 0.93, yh + rh * ey, z + ez * rh * 0.93];
        const n = norm([ex, ey, ez]);
        if (!facing(n, wp)) continue;
        const e = P(wp[0], wp[1], wp[2]);
        const tc = norm([C.pos[0] - wp[0], C.pos[1] - wp[1], C.pos[2] - wp[2]]);
        const fs = clamp(n[0] * tc[0] + n[1] * tc[1] + n[2] * tc[2], 0.25, 1);
        const er = rh * 0.125 * e[3] * (opt.hero ? 1.15 : 1);
        const ang = Math.atan2(uy, ux) + Math.PI / 2;
        g.fillStyle = rgb(PAL.navy, 1, 1); g.strokeStyle = rgb(PAL.navy, 1, 1);
        if (eyeStyle === 'happy') {
          g.lineWidth = Math.max(1.5, er * 0.55); g.lineCap = 'round';
          g.beginPath(); g.ellipse(e[0] + ux * er * 0.3, e[1] + uy * er * 0.3, er * 1.0 * fs, er * 0.9, ang, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
        } else if (eyeStyle === 'closed') {
          g.lineWidth = Math.max(1.5, er * 0.5); g.lineCap = 'round';
          g.beginPath(); g.moveTo(e[0] - uy * er * fs, e[1] + ux * er * fs); g.lineTo(e[0] + uy * er * fs, e[1] - ux * er * fs); g.stroke();
        } else {
          const big = eyeStyle === 'wide' ? 1.35 : 1;
          g.beginPath(); g.ellipse(e[0], e[1], er * 0.8 * big * fs, er * 1.15 * big, ang, 0, TAU); g.fill();
          if (opt.hero || eyeStyle === 'wide') { g.beginPath(); g.arc(e[0] + ux * er * 0.45 * big - uy * er * 0.2, e[1] + uy * er * 0.45 * big + ux * er * 0.2, er * 0.32 * big, 0, TAU); g.fillStyle = '#fff'; g.fill(); }
        }
      }
      // blush
      if (opt.hero || p.ph > 0.5) for (const sd of [-1, 1]) {
        const ea = st.yaw + sd * 0.72, ex = Math.sin(ea), ez = Math.cos(ea);
        const wp = [x + ex * rh * 0.92, yh - rh * 0.16, z + ez * rh * 0.92], n = norm([ex, -0.16, ez]);
        if (!facing(n, wp)) continue;
        const e = P(wp[0], wp[1], wp[2]);
        g.beginPath(); g.ellipse(e[0], e[1], rh * 0.17 * e[3], rh * 0.1 * e[3], Math.atan2(uy, ux) + Math.PI / 2, 0, TAU);
        g.fillStyle = rgb(H('#FF7FA8'), 1, Math.max(sat, opt.hero ? 1 : 0), 0.55); g.fill();
      }
      return { ph, R, ux, uy, yh, rh };
    }

    // ------------------------------------------------------------------ hero (protagonist on the podium)
    const HERO = { body: PAL.hero, skin: H('#FFE0C6'), style: 1, hair: H('#2B2440'), ph: 0.9 };
    const PODIUM_TOP = 1.2, HERO_S = 1.45;
    function heroState(t) {
      let yaw = 0, eyes = 'dot', eyeDrop = 0.1;
      if (t < 0.5) { yaw = 0; eyeDrop = 0.28; }
      else if (t < 2.07) yaw = 0.75 * Math.sin(TAU * (t - 0.5) * 0.55) ;
      else if (t < T_FREEZE) { const a = arrowAng(t), dx = Math.cos(a), dz = Math.sin(a); yaw = Math.atan2(dx, dz); eyes = t > 2.6 ? 'wide' : 'dot'; }
      else if (t < T_PAY) {
        eyes = 'wide';
        const g1 = E.inOutCubic(seg(t, 3.72, 3.8)), g2 = E.inOutCubic(seg(t, 3.9, 3.98)), g3 = E.inOutCubic(seg(t, 4.04, 4.12));
        yaw = -0.6 * g1 + 1.2 * g2 - 0.6 * g3;
        if (t > 4.15 && t < 4.21) eyes = 'closed';
      } else if (t < T_FLIP) { eyes = 'happy'; yaw = 0.15 * Math.sin((t - T_PAY) * 5); }
      else { eyes = 'wide'; yaw = -0.85 * E.outBack(seg(t, T_FLIP, T_FLIP + 0.18)); }
      let y = 0.03 * Math.sin(TAU * tw(t) * 1.1);
      if (t >= T_PAY && t < T_TEASE) y += hop(t - T_PAY, 0.3, 0.35);
      let q = 1 + (t >= T_PAY ? 0.12 * Math.sin(clamp((t - T_PAY) / 0.3) * Math.PI) : 0);
      if (t >= T_FREEZE && t < T_FREEZE + 0.25) q *= 1 - 0.12 * Math.exp(-(t - T_FREEZE) / 0.05);
      return { x: 0, z: 0, y0: y, s: HERO_S, q, yaw, eyes, eyeDrop, sat: 1 };
    }
    function arrowAng(t) {
      if (t < JUMPS[0].t) return JUMPS[0].ang - 4.2 + 4.2 * E.outCubic(seg(t, 2.07, JUMPS[0].t));
      let i = 0; while (i < JUMPS.length - 1 && JUMPS[i + 1].t <= t) i++;
      const a0 = i ? JUMPS[i - 1].ang : JUMPS[0].ang - 0.4, a1 = JUMPS[i].ang;
      return lerp(a0, a1, E.outBack(seg(t, JUMPS[i].t, JUMPS[i].t + 0.06), 2.4));
    }
    function drawPodium(g, sat) {
      const tiers = [[0, 0.42, 1.38, PAL.lilac], [0.42, PODIUM_TOP, 1.04, PAL.sunny]];
      for (const [y0, y1, r, col] of tiers) {
        const fs = prismFaces(0, 0, y0, y1, r, 10, 0.1).filter(f => facing(f.n, f.c));
        fs.sort((a, b) => P(...b.c)[2] - P(...a.c)[2]);
        for (const f of fs) poly(g, f.pts, rgb(f.top ? (col === PAL.sunny ? PAL.cream : H('#E6DCFF')) : col, shadeOf(f.n), sat));
        // rim stripe on top tier
      }
    }
    function drawPhone(g, st, sat) {
      const s = st.s, fx = Math.sin(st.yaw * 0.3), fz = Math.cos(st.yaw * 0.3), rx = fz, rz = -fx;
      const c = [fx * 0.46 * s, PODIUM_TOP + st.y0 + 0.72 * s, fz * 0.46 * s];
      const tilt = 0.55, w = 0.17 * s, hh = 0.28 * s;
      const upv = [-fx * Math.sin(tilt), Math.cos(tilt), -fz * Math.sin(tilt)], nrm = [fx * Math.cos(tilt), Math.sin(tilt), fz * Math.cos(tilt)];
      const corner = (a, b, sc = 1) => [c[0] + (rx * a * w + upv[0] * b * hh) * sc, c[1] + upv[1] * b * hh * sc, c[2] + (rz * a * w + upv[2] * b * hh) * sc];
      const quad = sc => [corner(-1, -1, sc), corner(1, -1, sc), corner(1, 1, sc), corner(-1, 1, sc)];
      poly(g, quad(1), rgb(PAL.navy, 1, sat));
      if (facing(nrm, c)) {
        const sp = poly(g, quad(0.84), rgb(H('#8FE3FF'), 1.05, sat));
        const glow = 0.5 + 0.5 * pulse(t_now, 0.375, 0.25) + 0.3 * Math.max(0, Math.sin(TAU * tw(t_now) * 2));
        if (sp) { const cc = P(...c); g.save(); g.globalCompositeOperation = 'lighter'; const rg = g.createRadialGradient(cc[0], cc[1], 0, cc[0], cc[1], 0.9 * cc[3]); rg.addColorStop(0, `rgba(160,230,255,${0.55 * glow})`); rg.addColorStop(1, 'rgba(160,230,255,0)'); g.fillStyle = rg; g.fillRect(cc[0] - cc[3], cc[1] - cc[3], cc[3] * 2, cc[3] * 2); g.restore();
          heartPath(g, cc[0], cc[1], 0.16 * s * cc[3]); g.fillStyle = rgb(H('#FF5A8A'), 1, sat); g.fill(); }
      }
      // hand nubs
      for (const sd of [-1, 1]) { const hp = corner(sd * 1.15, -0.35); const q = P(...hp); toonSphere(g, q, 0.075 * s * q[3], HERO.skin, sat, false); }
    }
    let t_now = 0;
    function drawHeroGroup(g, t) {
      const sat = 1, st = heroState(t);
      drawPodium(g, satAt(t, 0, 0) * 0 + Math.max(0.06, satAt(t, 0.5, 0.5)));
      const phoneFront = Math.sin(st.yaw * 0.3) * (C.pos[0]) + Math.cos(st.yaw * 0.3) * (C.pos[2]) > 0;
      const visPhone = t < T_FREEZE;
      if (!phoneFront && visPhone) drawPhone(g, st, sat);
      const info = drawPerson(g, HERO, st, { base: PODIUM_TOP, hero: true, eyeDrop: st.eyeDrop });
      if (phoneFront && visPhone) drawPhone(g, st, sat);
      if (!info) return;
      // sprout on top (wiggles)
      const w = tw(t), wig = 0.35 * Math.sin(TAU * w * 2.2) + (t > T_PAY ? 0.5 * Math.exp(-(t - T_PAY) / 0.2) * Math.sin((t - T_PAY) * 40) : 0);
      const base = [0, info.yh + info.rh * 0.98, 0], p0 = P(...base);
      const tipW = [Math.sin(wig) * 0.32, info.yh + info.rh * 1.42, 0.05], p1 = P(...tipW);
      g.strokeStyle = rgb(H('#2FA872'), 0.9, 1); g.lineWidth = Math.max(2, 0.05 * p0[3]); g.lineCap = 'round';
      g.beginPath(); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(p0[0], (p0[1] + p1[1]) / 2, p1[0], p1[1]); g.stroke();
      for (const sd of [-1, 1]) {
        const lw = [tipW[0] + sd * 0.2, tipW[1] + 0.06, tipW[2]], pl = P(...lw);
        g.beginPath(); g.ellipse((p1[0] + pl[0]) / 2, (p1[1] + pl[1]) / 2, 0.13 * p1[3], 0.065 * p1[3], Math.atan2(pl[1] - p1[1], pl[0] - p1[0]), 0, TAU);
        g.fillStyle = rgb(H('#4FD68F'), 1.05, 1); g.fill();
      }
      // sweat drop during the roulette / freeze
      if (t > 2.45 && t < T_PAY - 0.05) {
        const sw = P(info.rh * 1.05 * Math.cos(st.yaw), info.yh + info.rh * 0.35 - 0.12 * ((tw(t) * 2) % 1), -info.rh * 1.05 * Math.sin(st.yaw));
        const rr = 0.09 * sw[3];
        g.beginPath(); g.moveTo(sw[0], sw[1] - rr * 2.1); g.quadraticCurveTo(sw[0] + rr * 1.1, sw[1] - rr * 0.3, sw[0], sw[1] + rr); g.quadraticCurveTo(sw[0] - rr * 1.1, sw[1] - rr * 0.3, sw[0], sw[1] - rr * 2.1);
        g.fillStyle = 'rgba(120,205,255,0.95)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = Math.max(1, rr * 0.25); g.stroke();
      }
      // smile when relieved
      if (t >= T_PAY - 0.02) {
        const m = [Math.sin(st.yaw) * info.rh * 0.92, info.yh - info.rh * 0.3, Math.cos(st.yaw) * info.rh * 0.92];
        if (facing(norm([Math.sin(st.yaw), -0.3, Math.cos(st.yaw)]), m)) {
          const pm = P(...m), rr = 0.1 * pm[3];
          g.beginPath(); g.arc(pm[0], pm[1] - rr * 0.4, rr, 0.15 * Math.PI, 0.85 * Math.PI); g.strokeStyle = rgb(PAL.navy, 1, 1); g.lineWidth = Math.max(1.5, rr * 0.35); g.lineCap = 'round'; g.stroke();
        }
      } else if (t >= T_FREEZE) {
        const m = [Math.sin(st.yaw) * info.rh * 0.93, info.yh - info.rh * 0.32, Math.cos(st.yaw) * info.rh * 0.93];
        if (facing(norm([Math.sin(st.yaw), -0.3, Math.cos(st.yaw)]), m)) { const pm = P(...m), rr = 0.055 * pm[3]; g.beginPath(); g.ellipse(pm[0], pm[1], rr * 0.8, rr, 0, 0, TAU); g.fillStyle = rgb(PAL.navy, 1, 1); g.fill(); }
      }
      HERO_INFO = info;
      // roulette arrow above the head
      if (t >= 2.07 && t < T_FREEZE) drawArrow(g, t, info.yh + info.rh + 0.75);
    }
    let HERO_INFO = null;
    function drawArrow(g, t, yA) {
      const sc = 1.45 * E.outBack(seg(t, 2.07, 2.3), 2.6), a = arrowAng(t);
      if (sc < 0.01) return;
      // dial ring
      const ring = circlePts(0, yA - 0.12, 0, 1.75 * sc, 36);
      const sp = projPoly(ring);
      if (sp.length > 2) { pathPts(g, sp); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 3; g.stroke(); }
      for (let i = 0; i < 16; i++) { const aa = i / 16 * TAU, p0 = P(Math.cos(aa) * 1.5 * sc, yA - 0.12, Math.sin(aa) * 1.5 * sc), p1 = P(Math.cos(aa) * 1.72 * sc, yA - 0.12, Math.sin(aa) * 1.72 * sc); g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.strokeStyle = i % 4 ? 'rgba(255,255,255,0.7)' : 'rgba(255,210,63,1)'; g.lineWidth = i % 4 ? 2 : 4; g.stroke(); }
      const shape = [[1.55, 0], [0.75, 0.46], [0.75, 0.18], [-0.65, 0.18], [-0.65, -0.18], [0.75, -0.18], [0.75, -0.46]];
      const ca = Math.cos(a), sa = Math.sin(a), th = 0.09;
      const W = (u, v, y) => [(u * ca - v * sa) * sc, y, (u * sa + v * ca) * sc];
      const top = shape.map(([u, v]) => W(u, v, yA + th)), bot = shape.map(([u, v]) => W(u, v, yA - th)).reverse();
      const faces = [];
      for (let i = 0; i < shape.length; i++) {
        const j = (i + 1) % shape.length, du = shape[j][0] - shape[i][0], dv = shape[j][1] - shape[i][1], m = Math.hypot(du, dv);
        const nu = dv / m, nv = -du / m, n = [nu * ca - nv * sa, 0, nu * sa + nv * ca];
        const pts = [top[i], top[j], W(shape[j][0], shape[j][1], yA - th), W(shape[i][0], shape[i][1], yA - th)];
        faces.push({ pts, n, c: ISO.centroid(pts) });
      }
      faces.push({ pts: top, n: [0, 1, 0], c: [0, yA + th, 0], top: true });
      faces.push({ pts: bot, n: [0, -1, 0], c: [0, yA - th, 0] });
      const vis = faces.filter(f => facing(f.n, f.c));
      vis.sort((p, q) => P(...q.c)[2] - P(...p.c)[2]);
      for (const f of vis) poly(g, f.pts, rgb(f.top ? PAL.sunny : H('#FF8F3F'), f.top ? 1.04 : shadeOf(f.n), 1));
      // pivot cap
      const pc = P(0, yA + th + 0.05, 0); toonSphere(g, pc, 0.2 * sc * pc[3], PAL.hero, 1);
    }

    // ------------------------------------------------------------------ blocks + "？" + trapdoor
    function blockState(b, t) {
      if (t < b.t) return null;
      const u = t - b.t;
      const y = -b.b * 1.08 + b.b * 1.08 * E.outBack(u / 0.2, 2.6);
      const wob = 0.22 * Math.exp(-u / 0.12) * Math.sin(u * 38);
      let yy = y;
      if (t > T_TEASE + 0.02 && b.row) yy += hop(t - T_TEASE - 0.02 - (b.u + 3) * 0.02, 0.22, 0.18);   // little hop when the tease starts
      return { y: yy, yaw: BLOCK_YAW + wob, u };
    }
    function drawBlock(g, b, st, t) {
      const sat = 1;   // the message is always in full colour
      if (b.ball) {
        const r = b.b / 2, c = P(b.x, st.y + r, b.z);
        if (st.y + 2 * r <= 0) return;
        g.save();
        const gl = P(b.x, 0, b.z); g.beginPath(); g.rect(0, 0, 1080, gl[1] + 0.02 * gl[3]); g.clip();
        toonSphere(g, c, r * c[3], b.col, sat); g.restore();
        return;
      }
      const faces = boxFaces(b.x, st.y, b.z, b.b, b.b, b.b, st.yaw);
      const vis = faces.filter(f => facing(f.n, f.c));
      vis.sort((p, q) => P(...q.c)[2] - P(...p.c)[2]);
      for (const f of vis) {
        const pts = clipY(f.pts, 0);
        if (pts.length < 3) continue;
        const isFront = f.n[0] * Math.sin(st.yaw) + f.n[2] * Math.cos(st.yaw) > 0.9, isTop = f.n[1] > 0.9;
        const col = isFront ? PAL.cream : isTop ? b.col.map(v => Math.min(255, v * 1.08 + 18)) : b.col;
        const sp = poly(g, pts, rgb(col, isFront ? 1.0 : shadeOf(f.n), sat));
        if (isFront && sp) {
          const V = f.pts;   // [BL, BR, TR, TL] of front (+z local)
          const tl = P(...V[3]), tr = P(...V[2]), bl = P(...V[0]);
          g.save(); pathPts(g, sp); g.clip();
          faceTransform(g, tl, tr, bl);
          g.lineWidth = 7; g.strokeStyle = rgb(b.col, 0.95, sat);
          g.beginPath(); g.roundRect(7, 7, 86, 86, 14); g.stroke();
          g.fillStyle = rgb(PAL.navy, 1, Math.max(sat, 0.4));
          g.textAlign = 'center'; g.textBaseline = 'middle';
          if (b.row === 1) { g.font = '900 64px "M PLUS Rounded 1c"'; g.fillText(b.ch, 50, 53); }
          else { g.font = (b.ch === 'ゃ' ? '400 70px' : '400 66px') + ' "Dela Gothic One"'; g.fillText(b.ch, 50, b.ch === 'ゃ' ? 50 : 54); }
          // glint on landing
          const gl = Math.exp(-Math.max(0, st.u - 0.14) / 0.09) * (st.u > 0.1 ? 1 : 0);
          if (gl > 0.02) { g.fillStyle = `rgba(255,255,255,${0.75 * gl})`; g.fillRect(0, 0, 100, 100); }
          g.restore();
          g.setTransform(1, 0, 0, 1, 0, 0);
        }
      }
    }
    // extruded 3D "？"
    function drawQuestion(g, t) {
      if (t < T_Q) return;
      const u = t - T_Q, hgt = 3.1;
      const rise = -hgt * 1.1 + hgt * 1.1 * E.outElastic(u / 0.6, 0.42);
      const yaw = 14 * D2R + 0.25 * Math.exp(-u / 0.35) * Math.sin(u * 16), roll = 0.18 * Math.exp(-u / 0.4) * Math.sin(u * 13);
      const cx = QTILE.x, cz = QTILE.z, y0 = rise + 0.05;
      const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = fz, rz = -fx;
      const up = [Math.sin(roll) * rx, Math.cos(roll), Math.sin(roll) * rz];
      const ctr = [cx, y0 + hgt / 2, cz];
      const pt = (a, b2) => P(ctr[0] + rx * a + up[0] * b2, ctr[1] + up[1] * b2, ctr[2] + rz * a + up[2] * b2);
      const tl = pt(-hgt / 2, hgt / 2), tr = pt(hgt / 2, hgt / 2), bl = pt(-hgt / 2, -hgt / 2);
      const pc = P(...ctr), pbk = P(ctr[0] - fx * 0.55, ctr[1], ctr[2] - fz * 0.55);
      const ex = pbk[0] - pc[0], ey = pbk[1] - pc[1];
      const gl = P(cx, 0, cz);
      g.save(); g.beginPath(); g.rect(0, 0, 1080, gl[1] + 0.25 * gl[3]); g.clip();
      const N = 14;
      const glyph = (dx, dy, fill, stroke, lw) => { g.setTransform((tr[0] - tl[0]) / 100, (tr[1] - tl[1]) / 100, (bl[0] - tl[0]) / 100, (bl[1] - tl[1]) / 100, tl[0] + dx, tl[1] + dy); g.font = '400 104px "Dela Gothic One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; if (stroke) { g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = stroke; g.strokeText('？', 50, 56); } if (fill) { g.fillStyle = fill; g.fillText('？', 50, 56); } };
      glyph(ex, ey, null, rgb(PAL.navy, 1, 1), 12);
      for (let i = N; i >= 1; i--) glyph(ex * i / N, ey * i / N, rgb(lerpC(H('#5B3FD0'), H('#8C6CF0'), 1 - i / N), 1, 1), null, 0);
      glyph(0, 0, null, rgb(PAL.navy, 1, 1), 9);
      glyph(0, 0, '#FFFFFF', null, 0);
      // face shading band
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.restore();
    }
    const lerpC = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    function trapdoor(t) { return t < T_FLIP ? 0 : E.outBack(seg(t, T_FLIP, T_FLIP + 0.2), 1.4) * 112 * D2R; }

    // ------------------------------------------------------------------ backgrounds
    function drawSky(g, t) {
      const sat = skySat(t);
      const pitch = camState.pitch;
      const gr = g.createLinearGradient(0, 0, 0, 1920);
      const down = clamp((pitch - 0.9) / 0.6);   // looking straight down: deeper blue-violet "below"
      gr.addColorStop(0, rgb(lerpC(PAL.skyTop, H('#7FB8FF'), down), 1, sat));
      gr.addColorStop(0.55, rgb(lerpC(PAL.skyMid, H('#AFC9FF'), down), 1, sat));
      gr.addColorStop(1, rgb(lerpC(PAL.skyBot, H('#D9C8FF'), down), 1, sat));
      g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
      // sun glow (moves a little with yaw)
      const sx = 260 + Math.sin(camState.yaw + 0.8) * 260, sy = 360 + (pitch - 0.6) * 300;
      const rg = g.createRadialGradient(sx, sy, 0, sx, sy, 700);
      rg.addColorStop(0, `rgba(255,246,210,${0.75 * (1 - down) * (0.2 + 0.8 * sat)})`); rg.addColorStop(1, 'rgba(255,246,210,0)');
      g.fillStyle = rg; g.fillRect(0, 0, 1080, 1920);
    }
    function drawCloud(g, c, t, sat) {
      const a = c.a + tw(t) * c.sp, x = Math.cos(a) * c.r, z = Math.sin(a) * c.r;
      const p = P(x, c.y, z);
      if (p[2] < 2) return;
      const k = p[3], rx = C.L2[0], ry = C.L2[1];
      for (const pf of c.puffs) { g.beginPath(); g.arc(p[0] + pf.dx * k, p[1] + pf.dy * k + pf.r * k * 0.12, pf.r * k, 0, TAU); g.fillStyle = rgb(PAL.cloudSh, 1, sat, 0.95); g.fill(); }
      for (const pf of c.puffs) { g.beginPath(); g.arc(p[0] + pf.dx * k + rx * pf.r * k * 0.12, p[1] + pf.dy * k + ry * pf.r * k * 0.12 - pf.r * k * 0.08, pf.r * k * 0.93, 0, TAU); g.fillStyle = rgb(PAL.cloud, 1, sat, 0.97); g.fill(); }
    }
    function drawMini(g, m, t, sat) {
      const y = m.y + 0.35 * Math.sin(TAU * (tw(t) * 0.35 + m.ph)), s = m.s;
      const faces = prismFaces(m.x, m.z, y - 0.35 * s, y, 1.7 * s, 7, m.ph * 3);
      const ring = circlePts(m.x, y - 0.35 * s, m.z, 1.7 * s, 7).map((p, i, arr) => p);
      const tip = [m.x, y - 2.4 * s, m.z];
      const all = [];
      faces.forEach(f => all.push({ pts: f.pts, n: f.n, c: f.c, col: f.top ? PAL.grass : PAL.coral }));
      for (let i = 0; i < 7; i++) { const a0 = m.ph * 3 + i / 7 * TAU, a1 = m.ph * 3 + (i + 1) / 7 * TAU; const pts = [[m.x + Math.cos(a0) * 1.7 * s, y - 0.35 * s, m.z + Math.sin(a0) * 1.7 * s], [m.x + Math.cos(a1) * 1.7 * s, y - 0.35 * s, m.z + Math.sin(a1) * 1.7 * s], tip]; let n = ISO.faceNormal(pts); const c = ISO.centroid(pts); if (n[0] * (c[0] - m.x) + n[2] * (c[2] - m.z) < 0) n = n.map(v => -v); all.push({ pts, n, c, col: PAL.rock1 }); }
      const vis = all.filter(f => facing(f.n, f.c)); vis.sort((p, q) => P(...q.c)[2] - P(...p.c)[2]);
      for (const f of vis) poly(g, f.pts, rgb(f.col, shadeOf(f.n), sat));
      const tc = P(m.x + 0.3 * s, y + 0.9 * s, m.z), tb = P(m.x + 0.3 * s, y, m.z);
      toonCapsule(g, tb, tc, 0.09 * s * tc[3], PAL.trunk, sat);
      toonSphere(g, P(m.x + 0.3 * s, y + 1.25 * s, m.z), 0.62 * s * tc[3], m.ph > 0.5 ? PAL.blossom : PAL.leaf, sat);
    }

    // ------------------------------------------------------------------ captions (DOM)
    const NAVY = '#23234A', CORAL = '#FF4F5E';
    const capLayer = document.createElement('div'); capLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none'; root.appendChild(capLayer);
    function card(lines, y) {
      const el = document.createElement('div');
      el.style.cssText = `position:absolute;left:50%;top:${y}px;transform-origin:50% 50%;padding:26px 44px 30px;border-radius:40px;background:rgba(255,255,255,0.95);` +
        'box-shadow:0 14px 0 rgba(70,60,150,0.16),0 24px 46px rgba(50,40,120,0.22);text-align:center;white-space:nowrap;font-family:"Zen Maru Gothic";font-weight:900;color:' + NAVY;
      const chars = [];
      lines.forEach((ln, li) => {
        const row = document.createElement('div');
        row.style.cssText = `font-size:${ln.size}px;line-height:1.18;letter-spacing:0.02em;${li ? 'margin-top:4px;' : ''}`;
        [...ln.text].forEach((ch, ci) => {
          const sp = document.createElement('span'); sp.textContent = ch;
          const hi = ln.hi && ln.hi.some(([a, b]) => ci >= a && ci < b);
          sp.style.cssText = `display:inline-block;transform-origin:50% 80%;${hi || ln.color ? 'color:' + (ln.color || CORAL) + ';' : ''}`;
          row.appendChild(sp); chars.push({ el: sp, ch, line: li, hi: hi || !!ln.color });
        });
        el.appendChild(row);
      });
      capLayer.appendChild(el);
      return { el, chars };
    }
    // char reveal times from the phrase timing (punctuation rides with the previous char)
    function charTimes(chars, phraseIdx, lead = 0.07) {
      const ph = S.L[0].phrases[phraseIdx], n = [...ph.text].filter(c => !/[、。？！\s]/.test(c)).length;
      let i = 0;
      return chars.map(c => { if (/[、。？！]/.test(c.ch)) return ph.t0 + (ph.t1 - ph.t0) * Math.max(0, i - 1) / n - lead; const tt = ph.t0 + (ph.t1 - ph.t0) * i / n - lead; i++; return tt; });
    }
    const cap1 = card([{ text: 'アプリにいい人が', size: 62, hi: [[4, 7]] }, { text: '多すぎて、', size: 112, color: CORAL }], 262);
    const cap1T = cap1.chars.map((c, i) => c.line === 0 ? 0.26 + i * 0.03 : 1.29 + (i - 8) * 0.022);   // line 2 slams in on 多 (1.34)
    const cap2 = card([{ text: 'だれも選べない。', size: 96, hi: [[3, 7]] }], 300);
    const cap2T = cap2.chars.map((c, i) => i < 3 ? 2.04 + i * 0.035 : 2.31 + (i - 3) * 0.022);        // 選べない slams in on 選 (2.36)
    const sore = document.createElement('div');
    sore.style.cssText = 'position:absolute;left:0;right:0;top:250px;text-align:center;font-family:"Zen Maru Gothic";font-weight:900;font-size:172px;color:#fff;letter-spacing:0.04em;' +
      'text-shadow:0 6px 0 #23234A,0 -3px 0 #23234A,5px 0 0 #23234A,-5px 0 0 #23234A,4px 4px 0 #23234A,-4px 4px 0 #23234A,4px -3px 0 #23234A,-4px -3px 0 #23234A,0 14px 0 rgba(35,35,74,0.35),0 24px 40px rgba(20,20,60,0.35)';
    const soreChars = ['そ', 'れ', '、'].map(ch => { const s = document.createElement('span'); s.textContent = ch; s.style.cssText = 'display:inline-block;transform-origin:50% 90%'; sore.appendChild(s); return s; });
    capLayer.appendChild(sore);
    const soreT = [3.4375, S.L[0].phrases[2].t0 + (S.L[0].phrases[2].t1 - S.L[0].phrases[2].t0) / 2 - 0.03, 3.6];
    const label = document.createElement('div');
    label.style.cssText = 'position:absolute;left:0;top:0;transform-origin:20% 100%;padding:20px 40px 24px;border-radius:999px;background:#FFD23F;border:6px solid #23234A;' +
      'box-shadow:0 10px 0 #23234A,0 26px 40px rgba(30,20,80,0.3);font-family:"Zen Maru Gothic";font-weight:900;font-size:70px;color:#23234A;white-space:nowrap;letter-spacing:0.02em';
    const labelChars = [...'じゃあ、なにのせい？'].map((ch, i) => { const s = document.createElement('span'); s.textContent = ch; s.style.cssText = 'display:inline-block;transform-origin:50% 100%'; label.appendChild(s); return s; });
    const tail = document.createElement('div');
    tail.style.cssText = 'position:absolute;left:84px;bottom:-34px;width:0;height:0;border-left:22px solid transparent;border-right:22px solid transparent;border-top:30px solid #23234A';
    label.appendChild(tail);
    capLayer.appendChild(label);
    const labelW = label.offsetWidth || 780;

    function charAnim(el, t, t0, opt = {}) {
      const u = (t - t0) / (opt.dur || 0.17);
      if (u <= 0) { el.style.opacity = 0; el.style.transform = 'translateY(-30px) scale(1.5)'; return; }
      const e = E.outBack(u, opt.back || 2.2), o = clamp(u * 2.5);
      const rot = (1 - E.outCubic(u)) * (opt.rot || -10);
      el.style.opacity = o;
      el.style.transform = `translateY(${(1 - e) * (opt.dy || -34)}px) scale(${lerp(opt.s0 || 1.55, 1, e) * (opt.extra || 1)}) rotate(${rot}deg)`;
    }
    function cardAnim(c, t, tin, tout, extra = '') {
      if (t < tin - 0.02 || t > tout + 0.12) { c.el.style.opacity = 0; return false; }
      const ui = E.outBack((t - tin + 0.02) / 0.22, 1.8), uo = E.inCubic((t - tout) / 0.11);
      c.el.style.opacity = clamp((t - tin + 0.02) / 0.06) * (1 - clamp((t - tout) / 0.11));
      c.el.style.transform = `translate(-50%,0) translateY(${(1 - ui) * 40 - uo * 90}px) scale(${lerp(0.7, 1, ui) * lerp(1, 0.8, uo)}) ${extra}`;
      return true;
    }
    function updateDOM(t) {
      // page 1
      if (cardAnim(cap1, t, 0.25, 1.92)) {
        cap1.chars.forEach((c, i) => {
          let ex = 1;
          if (c.line === 1) for (const w of S.__waves) ex += 0.07 * pulse(t, w.t, 0.09) * (t > cap1T[i] + 0.15 ? 1 : 0);
          charAnim(c.el, t, cap1T[i], c.line ? { extra: ex, s0: 2.3, dy: -10, rot: -14, dur: 0.2, back: 2.8 } : { extra: ex, s0: 1.4, dy: 24, rot: 0, dur: 0.16 });
        });
      }
      // page 2 (jitters with each roulette jump)
      let jit = 0; for (const j of JUMPS) jit += pulse(t, j.t, 0.04);
      if (cardAnim(cap2, t, 2.05, 3.27, `rotate(${Math.sin(t * 61) * jit * 1.6}deg)`)) cap2.chars.forEach((c, i) => charAnim(c.el, t, cap2T[i], i >= 3 ? { extra: 1 + 0.08 * jit, s0: 2.2, dy: -10, rot: 12, dur: 0.2, back: 2.8 } : { s0: 1.4, dy: 24, rot: 0, dur: 0.16 }));
      // それ、
      if (t >= T_FREEZE - 0.01 && t < 5.2) {
        sore.style.opacity = 1 - clamp((t - 5.05) / 0.12);
        const shrink = E.inOutCubic(seg(t, T_PAY - 0.05, T_PAY + 0.25));
        sore.style.transform = `translateY(${shrink * -6}px) scale(${lerp(1, 0.62, shrink)})`;
        soreChars.forEach((s, i) => charAnim(s, t, soreT[i], { dur: 0.16, s0: 2.1, dy: -10, rot: i === 1 ? 8 : -8, back: 2.6 }));
      } else sore.style.opacity = 0;
      // tease label (anchored to the "？")
      if (t >= T_LABEL - 0.01) {
        const q = P(QTILE.x, 2.6, QTILE.z);
        const lx = clamp(q[0] - 110, 60, 1020 - labelW), ly = clamp(q[1] - 330, 240, 900);
        const u = (t - T_LABEL) / 0.24, e = E.outBack(u, 2.2);
        label.style.opacity = clamp(u * 3);
        label.style.transform = `translate(${lx}px,${ly + 6 * Math.sin((t - T_LABEL) * 7)}px) scale(${lerp(0.3, 1, e)}) rotate(${(1 - E.outCubic(u)) * -9 - 1.5}deg)`;
        labelChars.forEach((s, i) => charAnim(s, t, T_LABEL - 0.01 + i * 0.016, { dur: 0.14, s0: 1.8, dy: -20, rot: -6 }));
      } else label.style.opacity = 0;
    }

    // ------------------------------------------------------------------ frame
    let camState = null;
    function render(t) {
      t_now = t;
      const c = camAt(t); camState = c; setCam(c);
      const g = Y, w = tw(t);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      drawSky(g, t);
      const ssat = skySat(t);
      // far clouds + minis, island depth reference
      const pIsl = P(0, -2, 0);
      const farClouds = [], nearClouds = [];
      for (const cl of clouds) { const a = cl.a + w * cl.sp, pp = P(Math.cos(a) * cl.r, cl.y, Math.sin(a) * cl.r); (pp[2] > pIsl[2] ? farClouds : nearClouds).push([pp[2], cl]); }
      farClouds.sort((a, b) => b[0] - a[0]).forEach(([, cl]) => drawCloud(g, cl, t, ssat));
      minis.map(m => [P(m.x, m.y, m.z)[2], m]).sort((a, b) => b[0] - a[0]).forEach(([dd, m]) => { if (dd > pIsl[2]) drawMini(g, m, t, ssat); });
      // debris rocks under the island
      for (const d of debris) { const yy = d.y + 0.3 * Math.sin(TAU * (w * 0.4 + d.x)); const fs = prismFaces(d.x, d.z, yy - 0.6 * d.s, yy, 0.7 * d.s, 5, d.x).filter(f => facing(f.n, f.c)); fs.forEach(f => poly(g, f.pts, rgb(f.top ? PAL.grass : PAL.rock2, shadeOf(f.n), ssat))); }
      // island
      const isat = Math.max(0.06, satAt(t, 8, 0));
      const isl = islandFaces.filter(f => facing(f.n, f.c));
      isl.sort((a, b) => P(...b.c)[2] - P(...a.c)[2]);
      for (const f of isl) poly(g, f.pts, rgb(f.col, shadeOf(f.n), isat));
      // floor
      const fsat = r => Math.max(0.06, satAt(t, r, 0));
      poly(g, circlePts(0, 0, 0, R_ISLAND, 56), rgb(PAL.grass, 1.0, fsat(8.4)), false);
      poly(g, circlePts(0, 0, 0, R_STONE, 56), rgb(PAL.stone, 1.0, fsat(7.5)), false);
      { const sp = poly(g, circlePts(0, 0, 0, R_PLAZA, 56), rgb(PAL.grout, 1.0, fsat(6)), false);
        if (sp) {
          g.save(); pathPts(g, sp); g.clip();
          const gs = 1.2, ins = 0.05;
          for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
            const cx = i * gs, cz = j * gs; if (Math.hypot(cx, cz) > R_PLAZA + 0.9) continue;
            const isQ = Math.abs(cx - QTILE.x) < 0.01 && Math.abs(cz - QTILE.z) < 0.01;
            if (isQ && t >= T_FLIP) continue;
            const h = gs / 2 - ins;
            const tsat = Math.max(0.06, satAt(t, cx, cz));
            poly(g, [[cx - h, 0, cz - h], [cx + h, 0, cz - h], [cx + h, 0, cz + h], [cx - h, 0, cz + h]], rgb((i + j) & 1 ? PAL.tileA : PAL.tileB, 1, tsat), false);
          }
          g.restore();
        } }
      // flowers on the grass
      for (const fl of flowers) { const p = P(fl.x, 0.02, fl.z); if (p[2] < 1) continue; g.beginPath(); g.arc(p[0], p[1], Math.max(1.2, 0.08 * p[3]), 0, TAU); g.fillStyle = rgb(fl.c, 1, fsat(8.4)); g.fill(); }
      // trapdoor hole + light
      if (t >= T_FLIP) {
        const h = 0.55, cx = QTILE.x, cz = QTILE.z;
        const sp = poly(g, [[cx - h, 0.005, cz - h], [cx + h, 0.005, cz - h], [cx + h, 0.005, cz + h], [cx - h, 0.005, cz + h]], rgb(H('#2A2160'), 1, 1), false);
        if (sp) { const pc = P(cx, 0, cz); const rg = g.createRadialGradient(pc[0], pc[1], 0, pc[0], pc[1], 0.8 * pc[3]); rg.addColorStop(0, 'rgba(255,226,120,0.95)'); rg.addColorStop(1, 'rgba(255,226,120,0)'); g.save(); pathPts(g, sp); g.clip(); g.fillStyle = rg; g.fillRect(pc[0] - pc[3], pc[1] - pc[3], 2 * pc[3], 2 * pc[3]); g.restore(); }
      }
      // ---------------- ground decals: shadows, rings, reticle
      const pst = people.map(p => personState(p, t));
      g.fillStyle = 'rgba(70,50,150,0.2)';
      const shOff = [0.22, 0, -0.18];
      pst.forEach((st, i) => { if (!st) return; const r = 0.42 * st.s * (1 - 0.35 * clamp(st.y0 / 0.8)); if (groundCircle(g, st.x + shOff[0], 0.01, st.z + shOff[2], r, 14)) g.fill(); });
      for (const tr of trees) { if (groundCircle(g, tr.x + 0.35, 0.01, tr.z - 0.25, tr.cr * 0.95, 14)) g.fill(); }
      if (groundCircle(g, 0.25, 0.006, -0.2, 1.55, 30)) { g.fillStyle = 'rgba(70,50,150,0.22)'; g.fill(); }
      // phone ping ring (app wakes up)
      if (t > 0.375 && t < 1.2) { const u = seg(t, 0.375, 1.15); if (groundCircle(g, 0, 0.02, 0, lerp(1.4, 9.5, E.outCubic(u)), 56)) { g.strokeStyle = `rgba(90,200,255,${0.9 * (1 - u)})`; g.lineWidth = 10 * (1 - u) + 2; g.stroke(); } }
      // pop dust rings
      for (const p of people) { const u = w - p.tPop; if (u < 0 || u > 0.32) continue; if (groundCircle(g, p.x, 0.02, p.z, lerp(0.25, 0.85, E.outCubic(u / 0.32)), 16)) { g.strokeStyle = `rgba(255,255,255,${0.9 * (1 - u / 0.32)})`; g.lineWidth = 4; g.stroke(); } }
      // roulette reticle + beam
      if (t >= JUMPS[0].t && t < T_FREEZE) {
        let i = 0; while (i < JUMPS.length - 1 && JUMPS[i + 1].t <= t) i++;
        const J = JUMPS[i], st = pst[people.indexOf(J.p)];
        if (st) {
          const u = t - J.t, sc = lerp(1.7, 1, E.outBack(u / 0.07, 2.5));
          const tx = st.x, tz = st.z, ang = Math.atan2(tz, tx);
          // beam (dotted) from the podium
          g.setLineDash([10, 12]); g.lineDashOffset = -t * 220;
          const b0 = P(Math.cos(ang) * 1.5, 0.03, Math.sin(ang) * 1.5), b1 = P(tx - Math.cos(ang) * 0.7, 0.03, tz - Math.sin(ang) * 0.7);
          g.beginPath(); g.moveTo(b0[0], b0[1]); g.lineTo(b1[0], b1[1]); g.strokeStyle = 'rgba(255,210,63,0.95)'; g.lineWidth = 6; g.stroke();
          g.setLineDash([]);
          if (groundCircle(g, tx, 0.03, tz, 0.85 * sc, 28)) { g.fillStyle = 'rgba(255,210,63,0.42)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 16; g.stroke(); g.setLineDash([16, 10]); g.lineDashOffset = t * 160; g.strokeStyle = '#FFC21A'; g.lineWidth = 9; g.stroke(); g.setLineDash([]); }
          for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + t * 3; const p0 = P(tx + Math.cos(a) * 1.1 * sc, 0.03, tz + Math.sin(a) * 1.1 * sc), p1 = P(tx + Math.cos(a + 0.26) * 1.45 * sc, 0.03, tz + Math.sin(a + 0.26) * 1.45 * sc), p2 = P(tx + Math.cos(a - 0.26) * 1.45 * sc, 0.03, tz + Math.sin(a - 0.26) * 1.45 * sc); g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.closePath(); g.fillStyle = '#FFD23F'; g.fill(); }
        }
      }
      // colour wave ring
      if (t > T_PAY && t < T_PAY + 0.45) { const R = (t - T_PAY) * 30; if (groundCircle(g, 0, 0.03, 0, R, 64)) { g.strokeStyle = `rgba(255,236,150,${0.9 * (1 - seg(t, T_PAY, T_PAY + 0.45))})`; g.lineWidth = 22; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 5; g.stroke(); } }
      // block shadows + dust
      for (const b of blocks) {
        const st = blockState(b, t); if (!st) continue;
        const sz = b.b * 0.62 * clamp((st.y + b.b) / b.b);
        if (groundCircle(g, b.x + 0.14, 0.012, b.z - 0.1, sz, 12)) { g.fillStyle = 'rgba(70,50,150,0.25)'; g.fill(); }
        const u = st.u; if (u < 0.35) { if (groundCircle(g, b.x, 0.02, b.z, lerp(b.b * 0.5, b.b * 1.3, E.outCubic(u / 0.35)), 16)) { g.strokeStyle = `rgba(255,255,255,${0.95 * (1 - u / 0.35)})`; g.lineWidth = 5; g.stroke(); } }
      }

      // ---------------- sorted objects
      const items = [];
      const add = (pt, fn) => { const p = P(pt[0], pt[1], pt[2]); if (p[2] > 0.9) items.push([p[2], fn]); };
      pst.forEach((st, i) => { if (st) add([st.x, 0.8, st.z], () => drawPerson(g, people[i], st)); });
      add([0, 1.2, 0], () => drawHeroGroup(g, t));
      for (const tr of trees) add([tr.x, 1, tr.z], () => { const sat = Math.max(0.06, satAt(t, tr.x, tr.z)); const a = P(tr.x, 0, tr.z), b = P(tr.x, tr.h, tr.z); toonCapsule(g, a, b, 0.12 * a[3], PAL.trunk, sat); const sw = 0.06 * Math.sin(TAU * (w * 0.5 + tr.x)); toonSphere(g, P(tr.x + sw, tr.h + tr.cr * 0.8, tr.z), tr.cr * b[3], tr.c, sat); });
      for (const bu of bushes) add([bu.x, 0.3, bu.z], () => { const sat = Math.max(0.06, satAt(t, bu.x, bu.z)); toonSphere(g, P(bu.x, bu.cr * 0.7, bu.z), bu.cr * P(bu.x, 0, bu.z)[3], bu.c, sat); toonSphere(g, P(bu.x + 0.3, bu.cr * 0.5, bu.z + 0.2), bu.cr * 0.7 * P(bu.x, 0, bu.z)[3], bu.c, sat); });
      for (const b of blocks) { const st = blockState(b, t); if (st) add([b.x, 0.3, b.z], () => drawBlock(g, b, st, t)); }
      // trapdoor tile (object once it opens)
      if (t >= T_FLIP) add([QTILE.x, 0.5, QTILE.z - 0.4], () => {
        const tilt = trapdoor(t), yaw = 0;
        const fs = boxFaces(QTILE.x, -0.1, QTILE.z, 1.1, 0.1, 1.1, yaw, tilt, { z: -0.55 }).filter(f => facing(f.n, f.c));
        fs.sort((a, b) => P(...b.c)[2] - P(...a.c)[2]);
        for (const f of fs) poly(g, f.pts, rgb(f.n[1] > 0.5 && tilt < 1.5 ? PAL.tileA : H('#9F86F2'), shadeOf(f.n), 1));
      });
      if (t >= T_Q) add([QTILE.x, 1.0, QTILE.z], () => drawQuestion(g, t));
      // hearts
      const hearts = [];
      for (const p of people) {
        if (p.clear && t >= T_FREEZE) continue;
        if (p.heart) hearts.push([p, p.tPop + 0.05]);
        for (const h of p.hops) hearts.push([p, h + 0.02]);
      }
      for (const [p, h0] of hearts) {
        const u = w - h0; if (u < 0 || u > 1.1) continue;
        const st = pst[people.indexOf(p)]; if (!st) continue;
        const hy = 1.85 * p.s + 0.25 + 1.0 * E.outCubic(u / 1.1), hx = p.x + 0.25 * Math.sin(u * 5 + p.ph * 6);
        add([hx, hy, p.z], () => { const q = P(hx, hy, p.z), sc = E.outBack(u / 0.18, 3) * (1 - E.inCubic(seg(u, 0.75, 1.1))); if (sc <= 0.01) return; const sat = satAt(t, p.x, p.z); heartPath(g, q[0], q[1], 0.42 * sc * q[3]); g.fillStyle = rgb(H('#FF5F8F'), 1, sat); g.fill(); g.lineWidth = Math.max(1.5, 0.05 * q[3]); g.strokeStyle = rgb(H('#FFFFFF'), 1, 1, 0.9); g.stroke(); });
      }
      // sparkle motes (frozen in the freeze, bokeh when close)
      for (const m of motes) {
        const my = m.y + 0.4 * Math.sin(TAU * (w * 0.3 + m.ph)), mx = m.x + 0.3 * Math.sin(TAU * (w * 0.2 + m.ph * 2));
        add([mx, my, m.z], () => {
          const q = P(mx, my, m.z), tw2 = 0.5 + 0.5 * Math.sin(TAU * (w * 1.5 + m.ph));
          const sat = satAt(t, mx, m.z);
          if (q[2] < 4.5) { const r = 0.09 * q[3] * m.s; const rg = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); rg.addColorStop(0, rgb(H('#FFF6C8'), 1, sat, 0.5)); rg.addColorStop(1, rgb(H('#FFF6C8'), 1, sat, 0)); g.fillStyle = rg; g.beginPath(); g.arc(q[0], q[1], r, 0, TAU); g.fill(); return; }
          const r = Math.max(2, 0.07 * q[3] * m.s) * (0.6 + 0.6 * tw2);
          g.fillStyle = rgb(H('#FFFBE0'), 1, sat, 0.9);
          g.beginPath(); g.moveTo(q[0], q[1] - r * 2); g.quadraticCurveTo(q[0], q[1], q[0] + r * 2, q[1]); g.quadraticCurveTo(q[0], q[1], q[0], q[1] + r * 2); g.quadraticCurveTo(q[0], q[1], q[0] - r * 2, q[1]); g.quadraticCurveTo(q[0], q[1], q[0], q[1] - r * 2); g.fill();
        });
      }
      if (t >= T_PAY) for (const cf of confetti) {
        const u = t - T_PAY - cf.d; if (u < 0 || u > 1.6) continue;
        const k = 2.2, hx = (1 - Math.exp(-k * u)) / k;
        let y = 2.2 + cf.vy * hx * 1.3 - 4.2 * u * u; if (y < 0.02) y = 0.02;
        const x = Math.cos(cf.a) * 0.9 + cf.vx * hx * 1.6, z = Math.sin(cf.a) * 0.9 + cf.vz * hx * 1.6;   // burst from a ring behind the hero
        add([x, y, z], () => {
          const q = P(x, y, z), s = cf.w * q[3], fl = Math.cos(cf.ph + cf.flip * u), fade = 1 - clamp((u - 1.25) / 0.35);
          g.save(); g.translate(q[0], q[1]); g.rotate(cf.ph + cf.spin * u * (y > 0.03 ? 1 : 0)); g.scale(1, Math.max(0.15, Math.abs(fl)));
          g.globalAlpha = fade; g.fillStyle = rgb(cf.c, fl > 0 ? 1.05 : 0.8, 1); g.fillRect(-s, -s * 0.6, s * 2, s * 1.2); g.restore();
        });
      }
      items.sort((a, b) => b[0] - a[0]);
      for (const it of items) it[1]();
      g.setTransform(1, 0, 0, 1, 0, 0);
      // near clouds + minis in front
      minis.map(m => [P(m.x, m.y, m.z)[2], m]).sort((a, b) => b[0] - a[0]).forEach(([dd, m]) => { if (dd <= pIsl[2]) drawMini(g, m, t, ssat); });
      nearClouds.sort((a, b) => b[0] - a[0]).forEach(([, cl]) => drawCloud(g, cl, t, ssat));
      // intro: the camera punches down through a ring of clouds
      if (t < 0.5) {
        const u = E.inQuad(t / 0.5), fade = 1 - clamp((t - 0.28) / 0.2);
        g.save(); g.filter = 'blur(10px)'; g.globalAlpha = fade;
        for (const ic of introClouds) {
          const sc = ic.s0 * (1 + 1.4 * u), ox = ic.x + ic.dx * 900 * u, oy = ic.y + ic.dy * 900 * u;
          for (const pf of ic.puffs) { g.beginPath(); g.arc(ox + pf.dx * sc, oy + pf.dy * sc + pf.r * sc * 0.12, pf.r * sc, 0, TAU); g.fillStyle = 'rgb(222,214,255)'; g.fill(); }
          for (const pf of ic.puffs) { g.beginPath(); g.arc(ox + pf.dx * sc - 10, oy + pf.dy * sc - 14, pf.r * sc * 0.94, 0, TAU); g.fillStyle = '#FFFFFF'; g.fill(); }
        }
        g.restore();
      }

      // ---------------- post: tilt-shift
      X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
      X.drawImage(cvScn, 0, 0);
      XB.setTransform(1, 0, 0, 1, 0, 0); XB.clearRect(0, 0, 540, 960); XB.filter = 'blur(6px)'; XB.drawImage(cvScn, 0, 0, 540, 960); XB.filter = 'none';
      XM.globalCompositeOperation = 'source-over'; XM.clearRect(0, 0, 1080, 1920); XM.drawImage(cvBlur, -6, -6, 1092, 1932);
      XM.globalCompositeOperation = 'destination-in';
      const fy = focusY(t), half = t >= T_FREEZE ? 470 : 360, ramp = 380;
      const mg = XM.createLinearGradient(0, 0, 0, 1920);
      const s01 = v => clamp(v / 1920, 0, 1);
      mg.addColorStop(0, 'rgba(0,0,0,1)');
      mg.addColorStop(s01(fy - half - ramp), 'rgba(0,0,0,1)'); mg.addColorStop(s01(fy - half), 'rgba(0,0,0,0)');
      mg.addColorStop(s01(fy + half), 'rgba(0,0,0,0)'); mg.addColorStop(s01(fy + half + ramp), 'rgba(0,0,0,1)');
      mg.addColorStop(1, 'rgba(0,0,0,1)');
      XM.fillStyle = mg; XM.fillRect(0, 0, 1080, 1920); XM.globalCompositeOperation = 'source-over';
      X.drawImage(cvMask, 0, 0);
      X.drawImage(cvVig, 0, 0);
      // HUD: AF brackets locking on the hero (freeze)
      if (t >= T_FREEZE && t < T_PAY + 0.12 && HERO_INFO) {
        const hi = HERO_INFO, cx = hi.ph[0], cy = hi.ph[1] + hi.R * 0.15, u = t - T_FREEZE;
        const lock = E.outBack(u / 0.16, 2.2), lock2 = pulse(t, 3.6875, 0.07);
        const sz = hi.R * lerp(3.2, 1.55, lock) * (1 + 0.08 * lock2), arm = sz * 0.36;
        const fade = 1 - clamp((t - T_PAY) / 0.12);
        X.save(); X.globalAlpha = fade; X.lineCap = 'round'; X.lineJoin = 'round';
        for (const pass of [0, 1]) {
          X.strokeStyle = pass ? '#FFD23F' : 'rgba(35,35,74,0.55)'; X.lineWidth = pass ? 9 : 15;
          for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
            const ox = cx + sx * sz, oy = cy + sy * sz + (pass ? 0 : 4);
            X.beginPath(); X.moveTo(ox - sx * arm, oy); X.lineTo(ox, oy); X.lineTo(ox, oy - sy * arm); X.stroke();
          }
        }
        X.restore();
      }
      // flashes
      const fl = 0.9 * pulse(t, T_FREEZE, 0.07) + 0.45 * pulse(t, T_PAY, 0.1) + 0.25 * pulse(t, T_Q, 0.06);
      if (fl > 0.003) { X.fillStyle = `rgba(255,255,255,${Math.min(0.95, fl)})`; X.fillRect(0, 0, 1080, 1920); }
      // grain
      const fr = Math.round(t * 60);
      X.save(); X.globalAlpha = 0.045; X.globalCompositeOperation = 'overlay'; X.translate((fr * 73) % 256, (fr * 151) % 256); X.fillStyle = grainPat; X.fillRect(-256, -256, 1080 + 512, 1920 + 512); X.restore();
      updateDOM(t);
    }
    function focusY(t) {
      if (t < T_FREEZE) { const p = P(0, 1.5, 0); return lerp(p[1], 960, seg(t, 2.07, 2.9)); }
      if (t < T_PAY) return HERO_INFO ? HERO_INFO.ph[1] + 200 : 900;
      if (t < T_TEASE) return 1000;
      return 900;
    }
    S.frame(render);

    // ------------------------------------------------------------------ sound + music cues
    S.cue('intro', 0);
    S.sfx('whoosh', -0.12, { dur: 0.6, pitch: -4, sub: true, gain: 1.1 });
    S.sfx('app_ping', 0.375, { gain: 1 });
    const POPN = ['G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'A6', 'B6', 'D7'];
    S.__waves.forEach((wv, wi) => {
      S.cue('wave', wv.t, { i: wi });
      for (let s = 0; s < wv.steps; s++) {
        const base = [0, 0, 1, 2, 3, 4][wi];
        S.sfx('bub', wv.t + s * B / 8, { note: POPN[Math.min(POPN.length - 1, base + s)], gain: 0.8 + 0.06 * wi, pan: Math.sin(wi * 1.7 + s) * 0.5 });
      }
    });
    S.cue('spiral', 2.0);
    S.sfx('whoosh', 2.0, { dur: 1.1, pitch: 2, gain: 0.8 });
    S.sfx('glock_gliss', 2.07, { root: 'A5', gain: 0.9 });
    S.sfx('spin_up', 2.07, { gain: 1 });
    JUMPS.forEach((j, i) => { S.sfx('sel', j.t, { pitch: i * 0.9, gain: 0.85 + i * 0.02, pan: Math.cos(j.ang) * 0.6 }); S.cue('jump', j.t, { i }); });
    S.cue('freeze', T_FREEZE);
    S.sfx('freeze_hit', T_FREEZE, { gain: 1 });
    S.sfx('af_lock', 3.6875, { gain: 1 });
    S.sfx('glance', 3.72, { pitch: 0, pan: -0.4 }); S.sfx('glance', 3.9, { pitch: 3, pan: 0.4 }); S.sfx('glance', 4.04, { pitch: 7, pan: 0 });
    S.cue('drop', T_PAY);
    S.sfx('bloom', T_PAY, { gain: 1 });
    blocks.forEach((b, i) => { S.sfx(b.ball ? 'bub' : 'block', b.t, b.ball ? { note: 'D7', gain: 0.9 } : { pitch: i, gain: 1, pan: clamp(b.u / 3, -0.8, 0.8) }); S.cue('block', b.t, { i, row: b.row }); });
    S.cue('tease', T_TEASE);
    S.sfx('whoosh', T_TEASE, { dur: 0.38, pitch: 4, gain: 0.9 });
    S.sfx('trapdoor', T_FLIP, { gain: 1 });
    S.sfx('boing', T_Q, { gain: 1 });
    S.sfx('question_ping', T_LABEL, { gain: 1.1 });
    S.cue('label', T_LABEL);
    S.cue('end', D);
  },
});
