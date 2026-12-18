/* E engine v1, 2026-12-18 — world.js: the shared toy world of style E (ミニチュア3D). Full reference with examples: API.md (same folder).
   Generalized from promos/vox-obey/film/world.js (itself a superset of promos/vox-loss/film/world.js). Every film-specific setting moved
   into window.FILM (the film's film/config.js; see templates/E/film/config.js): captions, islands + set pieces, which island the hero
   lives on and how he looks, the optional hero console, opening camera CAM0 (= loop end), palette overrides, sun, post knobs.
   Published films keep their own copies of world.js; this file is used by new films only (regression proof: promos/kit-regress-e).

   Load order (film/index.html): gsap -> studio.js -> engine/e/iso3d.js -> engine/e/world.js -> film/config.js -> film/props.js (optional,
   WORLD.extend / WORLD.setPiece) -> film/s*.js (window.SCENES) -> engine/e/main.js (calls WORLD.create(S) -> W, runs the scenes, W.finish()).

   Everything is a pure function of t: no Math.random (W.rng / S.rng), no timers, no CSS transitions. Units: world units
   (the hero is ~2.4 tall), degrees for every camera angle and for `yaw` options, seconds for time.

   W.FILM                  the film config (window.FILM)
   W.ISL.<name>            islands {name,x,y,z,r,inner,yaw,R,F,top,cliff,decor[],...} from FILM.islands (default: the 6-island ring below)
   W.LINE_ISL[i]           island of line i (0-based), FILM.lineIslands; the idle camera whips there
   W.win(n)                time window of line n (1-based): {n, i, A, Z, t0, t1, last, isl}  (A = L[n-1].t0 - 0.25, Z = L[n].t0 - 0.25 | D)
   W.kwOr(i, word, dflt)   S.kw that falls back to dflt (logged with console.log) when the word is not in line i (0-based)
   W.loc(isl, u, v, h)     island-local -> world [x,y,z]; u = right, v = toward the island's front camera, h = up from its floor
   W.add(spec)             drawable {a, b, layer:'obj'|'back'|'front'|'hud', at:[x,y,z]|t=>pt, draw(g,t), ground(g,t), isl, emit(t,put)}
   W.person(peg, st(t), o) a peg person drawable; W.peg(o) makes a peg spec; W.drawPeg(g, peg, st); W.local(st, side, up, fwd)
   W.hero                  the protagonist (FILM.hero; always drawn): .idle(t), .override(a, b, fn(t, base) -> st|null), .info, .home
   W.draw.*                props: coin mug desk box cyl coinStack scale card bag house heart drone block extrude star sparkle shadow college
                           console consoleBody gauge miniConsole wall cable zap bubble megaphone flag calendar mask spot gear lab stopSign glow
   W.blocks(o) / W.text3d(o)   rising letter cubes / extruded 3D text (registered drawables, return their hit times)
   W.burst(o)              particles: sparkle poof confetti dust hearts stars
   W.cam                   key(t, v, dur, ease, {turns}) orbit(a, b, degPerSec, ramp) add(a, b, fn) shake(t, amp, dec) punch(t, amt, dec)
                           at(t) frame(isl, o) CAM0
   W.sky                   cycle(a, b, n): n full day->night->day cycles in [a, b]; night(t)
   W.caption(i, {y})       move line i's caption card (0-based line); W.source(text, a, b); W.tag(text, o)
   W.focus(a, b, fn)       tilt-shift focus row (screen y) override; W.flash(t, amt, dec, rgb); W.withAlpha(g, alpha, fn, tint)
   W.grade(a, b, fn)       whole-picture desaturation t -> sat 0..1 (v1); W.autoPages(line) automatic caption pages (v1; FILM.captions wins)
   W.panel                 OPTIONAL hero console (FILM.panel; null when not configured): .geom .override(a, b, (t, st) -> st) .state(t) .idle()
   Pegs: W.peg({coat, glasses, headset, headsetCol, tie, cap, style 1..3, sprout, s}); peg state extras: wink, finger, armsAt, glow, sat, alpha.

   Extension (film/props.js, loaded after config.js and before the scenes; never edit this file for one film):
     WORLD.extend((W, S, FILM, ISO) => { W.draw.myProp = (g, base, o) => {...}; })   runs at the end of WORLD.create, before the scenes
     WORLD.setPiece('kind', (isl, opts, ctx) => {...})   a custom island set piece; use it in FILM.islands[k].sets: [{kind: 'kind', ...}].
       ctx = {W, S, P, shadow, Y}; push {p:[x,y,z], draw(g, t), ground(g, t)} into isl.decor (W.draw.* exists only at draw time).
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
    const FILM = window.FILM || {};
    const hx = v => typeof v === 'string' ? H(v) : v;
    // palette overrides: FILM.palette {key: '#hex'} (any PAL key), FILM.bodies / skins / hairs (crowd colour lists)
    for (const k in (FILM.palette || {})) PAL[k] = hx(FILM.palette[k]);
    if (FILM.bodies) BODY.splice(0, BODY.length, ...FILM.bodies.map(hx));
    if (FILM.skins) SKIN.splice(0, SKIN.length, ...FILM.skins.map(hx));
    if (FILM.hairs) HAIR.splice(0, HAIR.length, ...FILM.hairs.map(hx));
    const W = { S, ISO: I, PAL, BODY, SKIN, HAIR, D, B, TAU, E, clamp, lerp, seg, pulse, hop, lerpC, lp, wrap180, P, rgb, hex: H, rng: S.rng, _scene: 'world', FILM };
    // line windows and safe keywords (see API.md: scene rules)
    W.win = n => { const L = S.L, N = L.length, i = n - 1;
      return { n, i, A: i === 0 ? 0 : L[i].t0 - 0.25, Z: n < N ? L[n].t0 - 0.25 : D, t0: L[i].t0, t1: L[i].t1, last: n === N, isl: (W.LINE_ISL || [])[i] }; };
    W.kwOr = (i, word, dflt, n) => { try { return S.kw(i, word, n); } catch (e) { console.log('[kwOr] ' + e.message + ' -> ' + dflt); return dflt; } };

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
    const POST = Object.assign({ grain: 0.045, vignette: 0.22, focusY: 960, focusHalf: 400 }, FILM.post || {});
    const cvVig = mk(1080, 1920);
    { const g = cvVig.getContext('2d'), rg = g.createRadialGradient(540, 900, 520, 540, 960, 1250);
      rg.addColorStop(0, 'rgba(40,30,90,0)'); rg.addColorStop(1, `rgba(40,30,90,${POST.vignette})`); g.fillStyle = rg; g.fillRect(0, 0, 1080, 1920); }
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
    Object.assign(CLIFF, FILM.cliffs || {});   // FILM.cliffs {name: ['#light', '#dark']} adds cliff colours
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

    // layout (default = vox-loss / vox-obey): islands sit on a ring (centre 0,0,-30, radius 30); each one's front camera is outside the
    // ring looking in, so the other islands float in the background. Tour: plaza(0°) -> class(60°) -> market(120°) -> stage(180°) -> scale(240°).
    // FILM.islands replaces the whole list: [{name, x, y, z, r, yaw, cliff, top: grass|plaza|wood|check|rings|stone, trees, bushes, sets: [...]}]
    const DEFAULT_ISLANDS = [
      { name: 'plaza', x: 0, y: 0, z: 0, r: 8.5, yaw: 0, cliff: 'coral', top: 'plaza', sets: [{ kind: 'fence', gap: 50 }, { kind: 'planters' }, { kind: 'lamps' }] },
      { name: 'class', x: 26, y: 3, z: -15, r: 9, yaw: 60, cliff: 'orange', top: 'wood', trees: 6, sets: [{ kind: 'desks' }, { kind: 'college' }] },
      { name: 'market', x: 26, y: -1, z: -45, r: 8.5, yaw: 120, cliff: 'pink', top: 'check' },
      { name: 'stage', x: 0, y: 2, z: -60, r: 7.5, yaw: 180, cliff: 'sunny', top: 'rings' },
      { name: 'scale', x: -26, y: 4, z: -45, r: 9.5, yaw: 240, cliff: 'teal', top: 'stone' },
      { name: 'tiny', x: -38, y: 1.5, z: -46.2, r: 3.2, yaw: 240, cliff: 'sky', top: 'grass', trees: 1, bushes: 2 },
    ];
    const ISLANDS = FILM.islands || DEFAULT_ISLANDS;
    for (const o of ISLANDS) { const c = Object.assign({}, o); delete c.sets; island(o.name, c); }
    W.LINE_ISL = (FILM.lineIslands || (FILM.islands ? S.L.map((_, i) => ISLIST[i % ISLIST.length].name) : ['plaza', 'class', 'market', 'stage', 'scale', 'tiny', 'scale', 'plaza'])).slice();
    while (W.LINE_ISL.length < S.L.length) W.LINE_ISL.push(ISLIST[0].name);
    W.LINE_ISL.forEach((n, i) => { if (!ISL[n]) { console.error('[world] FILM.lineIslands[' + i + '] = "' + n + '" is not an island'); W.LINE_ISL[i] = ISLIST[0].name; } });

    // ---- set pieces (static island furniture, drawn with the island). Built-in kinds:
    //   fence {gap: world angle deg of the opening (atan2(z, x)), n: 44, col: [a, b]}  -> isl.gap = {ang, pt, fence}
    //   planters {at: [[angleDeg, radius, colourKey], ...]}   lamps {at: [angleDeg, ...], r: 6.9}   (lamps glow at night)
    //   desks {rows: 4, cols: 5, du: 1.62, dv: 1.55, v0: 2.35}  -> isl.seats[] = {row, col, u, v, p, desk, yaw, i}
    //   college {v: -5.7}  -> isl.building (toy university facade at the back of the island)
    const SETS = {
      // plaza fence (little bollards) with a gap at `gap` degrees: vox-loss rolls a coin out through it
      fence(isl, o) { const gap = (o.gap ?? 50) * D2R, rr = isl.inner + 0.75, n = o.n || 44, cols = (o.col || []).map(hx);
        isl.gap = { ang: gap, pt: [isl.x + Math.cos(gap) * isl.r, isl.y, isl.z + Math.sin(gap) * isl.r], fence: rr };
        for (let i = 0; i < n; i++) { const a = i / n * TAU; if (Math.abs(wrap180((a - gap) / D2R)) < 9) continue;
          const x = isl.x + Math.cos(a) * rr, z = isl.z + Math.sin(a) * rr;
          isl.decor.push({ p: [x, isl.y + 0.3, z], draw: () => { const p0 = P(x, isl.y, z), p1 = P(x, isl.y + 0.42, z); toonCapsule(Y, p0, p1, 0.085 * p0[3], i % 2 ? (cols[0] || PAL.cream) : (cols[1] || PAL.coral), 1); } }); } },
      planters(isl, o) {
        for (const [ad, rr, ck] of o.at || [[132, 5.4, 'lilac'], [158, 6.1, 'coral'], [22, 6.0, 'sky'], [-28, 5.6, 'sunny'], [-148, 5.8, 'pink'], [-105, 6.2, 'mint']]) {
          const col = typeof ck === 'string' && PAL[ck] ? PAL[ck] : hx(ck);
          const a = ad * D2R, x = isl.x + Math.cos(a) * rr, z = isl.z + Math.sin(a) * rr, y = isl.y, bc = col === PAL.mint ? PAL.blossom : PAL.leaf;
          isl.decor.push({ p: [x, y + 0.5, z], ground: g => shadow(g, x, y, z, 0.42, 0.2), draw: () => { drawCyl(Y, [x, y, z], { r: 0.34, h: 0.42, n: 12, col, top: H('#8A5A3C') });
            const b = P(x, y + 0.42, z); toonSphere(Y, P(x, y + 0.82, z), 0.46 * b[3], bc, 1); toonSphere(Y, P(x + 0.22, y + 0.66, z + 0.1), 0.3 * b[3], bc, 1); } });
        } },
      lamps(isl, o) {
        for (const ad of o.at || [142, 30, -62, -160]) {
          const a = ad * D2R, R0 = o.r ?? 6.9, x = isl.x + Math.cos(a) * R0, z = isl.z + Math.sin(a) * R0, y = isl.y;
          isl.decor.push({ p: [x, y + 1.2, z], ground: g => shadow(g, x, y, z, 0.3, 0.18), draw: () => { const a0 = P(x, y, z), a1 = P(x, y + 2.5, z); toonCapsule(Y, a0, a1, 0.07 * a0[3], PAL.navy, 1);
            const n = G.night, lc = P(x, y + 2.62, z); if (n > 0.02) { const rr = 1.6 * lc[3]; const rg = Y.createRadialGradient(lc[0], lc[1], 0, lc[0], lc[1], rr); rg.addColorStop(0, `rgba(255,230,150,${(0.7 * n).toFixed(3)})`); rg.addColorStop(1, 'rgba(255,230,150,0)'); Y.fillStyle = rg; Y.fillRect(lc[0] - rr, lc[1] - rr, rr * 2, rr * 2); }
            const gn = G.night; G.night = gn * 0.2; toonSphere(Y, lc, 0.24 * lc[3], H('#FFF1B8'), 1); G.night = gn; } });
        } },
      // classroom: rows x cols desks (seats exported for scenes)
      desks(isl, o) { isl.seats = [];
        const rows = o.rows || 4, cols = o.cols || 5, du = o.du || 1.62, dv = o.dv || 1.55, v0 = o.v0 ?? 2.35;
        for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
          const u = (col - (cols - 1) / 2) * du, v = v0 - row * dv;
          const seat = { row, col, u, v, p: W.loc(isl, u, v, 0), desk: W.loc(isl, u, v + 0.62, 0), yaw: isl.yaw, i: isl.seats.length };
          isl.seats.push(seat);
          const dk = seat.desk;
          isl.decor.push({ p: [dk[0], dk[1] + 0.3, dk[2]], ground: g => shadow(g, dk[0], dk[1], dk[2], 0.55, 0.16),
            draw: () => drawDesk(Y, dk, { yaw: isl.yaw }) });
        } },
      college(isl, o) { const bc = W.loc(isl, o.u || 0, o.v ?? -5.7, 0);
        isl.building = bc;
        isl.decor.push({ p: [bc[0], bc[1] + 1.5, bc[2]], ground: g => shadow(g, bc[0], bc[1], bc[2], 3.0, 0.14), draw: (g, t) => drawCollege(g, bc, isl.yaw, t) }); },
    };
    const setCtx = { W, S, P, shadow: (...a) => shadow(...a), get Y() { return Y; } };
    for (const o of ISLANDS) for (const sp of o.sets || []) {
      const fn = SETS[sp.kind] || EXT_SETS[sp.kind];
      if (!fn) { console.error('[world] unknown set piece "' + sp.kind + '" on island ' + o.name + ' (built-ins: ' + Object.keys(SETS).join(' ') + ')'); continue; }
      fn(ISL[o.name], sp, setCtx);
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

    // ================================================================== vox-obey props (s1234 builder; documented in the header)
    const LITC = ['#7EE08A', '#C8E86A', '#FFD23F', '#FFB13D', '#FF7A45', '#FF4F5E'].map(H);
    const strengthCol = k => { const x = clamp(k) * (LITC.length - 1), i = Math.min(LITC.length - 2, Math.floor(x)); return lerpC(LITC[i], LITC[i + 1], x - i); };
    W.strengthCol = strengthCol;
    // local frame of a prop: R right, F front (the side it faces), at(u, v, h) -> world
    function frameOf(base, yawDeg) { const y = (yawDeg || 0) * D2R, R = [Math.cos(y), 0, -Math.sin(y)], F = [Math.sin(y), 0, Math.cos(y)];
      return { R, F, at: (u, v, h) => [base[0] + R[0] * u + F[0] * v, base[1] + h, base[2] + R[2] * u + F[2] * v] }; }
    W.frameOf = frameOf;
    // map a wpx x hpx drawing space onto a quad given by three projected corners
    const faceT = (g, tl, tr, bl, wpx, hpx) => g.setTransform((tr[0] - tl[0]) / wpx, (tr[1] - tl[1]) / wpx, (bl[0] - tl[0]) / hpx, (bl[1] - tl[1]) / hpx, tl[0], tl[1]);
    W.faceT = faceT;
    function glowAt(g, p, rr, col, a) { if (a <= 0.01 || rr < 1) return; const rg = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], rr);
      rg.addColorStop(0, `rgba(${col},${Math.min(1, a).toFixed(3)})`); rg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = rg; g.fillRect(p[0] - rr, p[1] - rr, rr * 2, rr * 2); }
    W.glowAt = glowAt;
    // ---- the shock console: a long desk with a row of n buttons from weak (green, u-) to strong (red, u+; the last one big and red),
    //      a strength strip with small ticks on the front, and a gauge tower to the right. The operator stands behind it (at -F).
    function consoleGeom(base, o = {}) {
      const n = o.n || 30, w = o.w || 3.7, d = o.d || 0.62, h = o.h || 0.86, fr = frameOf(base, o.yaw);
      const bigR = o.bigR || 0.12, r = o.r || 0.045, u0 = -w / 2 + 0.2, u1 = w / 2 - 0.34;
      const us = Array.from({ length: n }, (_, i) => i === n - 1 ? u1 : lerp(u0, u1 - bigR - 0.12, i / Math.max(1, n - 2)));
      return { n, w, d, h, r, bigR, us, base, yaw: o.yaw || 0, R: fr.R, F: fr.F, at: fr.at,
        btn: i => fr.at(us[clamp(Math.round(i), 0, n - 1)], 0.02, h + 0.05),
        gauge: o.gauge === false ? null : fr.at(w / 2 + 0.55, -0.05, 0) };
    }
    function drawConsoleBody(g, geo, o = {}) {
      const sat = o.sat ?? 1, dark = o.dark || 0, n = geo.n, lit = dark > 0.5 ? 0 : (o.lit || 0);
      const body = o.body || H('#8C9BFF'), top = o.top || H('#4C56B8');
      drawBox(g, geo.base, { sx: geo.w, sy: geo.h, sz: geo.d, yaw: geo.yaw, col: body, top, sat });
      // front strip: strength bar, ticks, a few small numbers (15 V steps; decorative)
      const F = geo.F, fc = geo.at(0, geo.d / 2, geo.h * 0.6);
      if (facing(F, fc)) {
        const uL = geo.us[0] - 0.12, uR = geo.us[n - 1] + 0.2, fp = (u, hh) => P(...geo.at(u, geo.d / 2 + 0.004, hh));
        const tl = fp(uL, geo.h * 0.9), tr = fp(uR, geo.h * 0.9), bl = fp(uL, geo.h * 0.3);
        g.save(); faceT(g, tl, tr, bl, 1000, 100);
        g.fillStyle = rgb(PAL.cream, 1, sat); g.beginPath(); g.roundRect(-8, 4, 1016, 92, 18); g.fill();
        const gr = g.createLinearGradient(0, 0, 1000, 0); LITC.forEach((c, i) => gr.addColorStop(i / (LITC.length - 1), rgb(c, 1, sat * (1 - 0.6 * dark))));
        g.fillStyle = gr; g.beginPath(); g.roundRect(6, 58, 988, 26, 13); g.fill(); g.lineWidth = 4; g.strokeStyle = rgb(PAL.navy, 1, 1); g.stroke();
        g.fillStyle = rgb(PAL.navy, 1, 1); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '900 25px "M PLUS Rounded 1c"';
        for (let i = 0; i < n; i++) { const x = (geo.us[i] - uL) / (uR - uL) * 1000; g.fillRect(x - 1.6, i % 5 === 4 ? 36 : 44, 3.2, i % 5 === 4 ? 18 : 10);
          if (i % 5 === 4 || i === 0) g.fillText(String(15 * (i + 1)), x, 32); }
        g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
      }
      // buttons (far -> near)
      const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => CS(...geo.btn(b))[2] - CS(...geo.btn(a))[2]);
      const glows = [];
      for (const i of order) {
        const big = i === n - 1, r = big ? geo.bigR : geo.r, b = geo.btn(i), L = clamp(lit - i), k = i / (n - 1);
        const sink = i === o.press ? 0.04 * clamp(o.pressAmt ?? 1) : 0, h0 = geo.h + 0.005;
        if (big) drawCyl(g, [b[0], geo.base[1] + geo.h, b[2]], { r: r * 1.45, h: 0.025, n: 14, col: H('#FFD23F'), top: H('#2B2B55'), sat });
        const col = big ? lerpC(H('#B8323F'), H('#FF3348'), Math.max(L, clamp(o.red || 0))) : lerpC(H('#E9ECFF'), strengthCol(k).map(v => Math.min(255, v * 1.08 + 10)), L);
        const yb = geo.base[1] + geo.h + (big ? 0.025 : 0);
        drawCyl(g, [b[0], yb, b[2]], { r, h: Math.max(0.012, (big ? 0.1 : 0.07) - sink), n: big ? 14 : 9, col: dark > 0 ? lerpC(col, H('#5A5F8F'), dark * 0.7) : col, sat });
        const glowA = (big ? Math.max(L, clamp(o.red || 0)) : L) * (1 - dark);
        if (glowA > 0.02) glows.push([P(b[0], yb + 0.08, b[2]), r * (big ? 5 : 4.2), big ? '255,70,80' : strengthCol(k).map(v => Math.round(v)).join(','), glowA * (big ? 0.85 : 0.6)]);
        if (i === o.hover && (o.hoverAmt ?? 1) > 0.01) { const p = P(b[0], yb + 0.1, b[2]); g.beginPath(); g.ellipse(p[0], p[1], r * 2.2 * p[3], r * 1.1 * p[3], 0, 0, TAU);
          g.lineWidth = Math.max(2, 0.02 * p[3]); g.strokeStyle = `rgba(255,255,255,${(0.9 * (o.hoverAmt ?? 1)).toFixed(3)})`; g.stroke(); }
      }
      for (const [p, rr, c, a] of glows) glowAt(g, p, rr * p[3], c, a);
    }
    function drawGauge(g, geo, o = {}) {
      if (!geo.gauge) return; const sat = o.sat ?? 1, dark = o.dark || 0, base = geo.gauge, fr = frameOf(base, geo.yaw);
      const dial = o.dial ?? clamp((o.lit || 0) / geo.n), Hh = 1.4;
      drawBox(g, base, { sx: 0.66, sy: Hh, sz: 0.44, yaw: geo.yaw, col: o.body || H('#8C9BFF'), top: H('#B7C0FF'), sat });
      const fc = fr.at(0, 0.225, Hh - 0.36);
      if (facing(fr.F, fc)) {
        const tl = P(...fr.at(-0.29, 0.224, Hh - 0.06)), tr = P(...fr.at(0.29, 0.224, Hh - 0.06)), bl = P(...fr.at(-0.29, 0.224, Hh - 0.64));
        g.save(); faceT(g, tl, tr, bl, 100, 100);
        g.fillStyle = rgb(PAL.cream, 1, sat); g.beginPath(); g.roundRect(2, 2, 96, 96, 18); g.fill(); g.lineWidth = 4; g.strokeStyle = rgb(PAL.navy, 1, 1); g.stroke();
        for (let i = 0; i < 24; i++) { const a0 = Math.PI * (1.15 + 0.7 * i / 24), a1 = Math.PI * (1.15 + 0.7 * (i + 1) / 24);
          g.beginPath(); g.arc(50, 66, 38, a0, a1 + 0.01); g.lineWidth = 12; g.strokeStyle = rgb(strengthCol(i / 23), 1, sat * (1 - 0.6 * dark)); g.stroke(); }
        const na = Math.PI * (1.15 + 0.7 * clamp(dial)) + (o.jitter || 0);
        g.lineCap = 'round'; g.lineWidth = 6; g.strokeStyle = rgb(PAL.navy, 1, 1); g.beginPath(); g.moveTo(50, 66); g.lineTo(50 + Math.cos(na) * 34, 66 + Math.sin(na) * 34); g.stroke();
        g.beginPath(); g.arc(50, 66, 7, 0, TAU); g.fillStyle = rgb(PAL.hero, 1, 1); g.fill();
        g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
      }
      const lamp = fr.at(0, 0, Hh + 0.12), lp0 = P(...lamp), z = clamp(o.zap || 0) * (1 - dark);
      toonSphere(g, lp0, 0.12 * lp0[3], z > 0.05 ? H('#FFE45C') : H('#D7D3F0'), sat);
      if (z > 0.02) glowAt(g, lp0, 0.9 * lp0[3], '255,232,90', 0.8 * z);
    }
    W.consoleGeom = consoleGeom;
    // ---- the hero's console on the plaza (world-owned, always drawn; the red button sits in front of the idle hero's right hand)
    // FILM.panel {at: [x,y,z] (centre-bottom, world), n, w, d, h, yaw, island} turns it on (vox-obey: {at: [-1.0, 0, 0.82]}); otherwise W.panel = null
    const panelOv = [];
    const PANEL = FILM.panel ? { n: FILM.panel.n ?? 30, w: FILM.panel.w ?? 3.7, d: FILM.panel.d ?? 0.62, h: FILM.panel.h ?? 0.86, yaw: FILM.panel.yaw ?? 0 } : null;
    const panelGeo = PANEL ? consoleGeom(FILM.panel.at || [-1.0, 0, 0.82], PANEL) : null;
    if (PANEL) {
    const panelIdle = () => ({ lit: 0, press: -1, pressAmt: 0, dial: null, red: 0, zap: 0, hover: -1, dark: 0, show: 1 });
    W.panel = { geom: panelGeo, idle: panelIdle,
      override: (a, b, fn) => panelOv.push({ a, b, fn, scene: W._scene }),
      state: t => { let st = panelIdle(); for (const o of panelOv) if (t >= o.a && t <= o.b && st) { try { st = o.fn(t, st); } catch (e) { reportErr(o, e); } } return st; } };
    W.add({ a: -1, b: D + 1, isl: FILM.panel.island || (FILM.hero && FILM.hero.island) || ISLIST[0].name, emit: (t, put) => {
      const st = W.panel.state(t); if (!st || st.show <= 0) return;
      if (st.dial == null) st.dial = clamp(st.lit / panelGeo.n);
      const c = panelGeo.at(0, 0, panelGeo.h * 0.5);
      put(c, g => drawConsoleBody(g, panelGeo, st), g => { const b = panelGeo.base; shadow(g, b[0], b[1], b[2], 1.6, 0.14); });
      const gb = panelGeo.gauge; put([gb[0], gb[1] + 0.7, gb[2]], g => drawGauge(g, panelGeo, st), g => shadow(g, gb[0], gb[1], gb[2], 0.42, 0.18));
    } });
    } else W.panel = null;
    // ---- small console for crowds: o {yaw, n (lamps), lit (fractional count), sat, red (last lamp glow), w, d, h, body, top}
    function drawMiniConsole(g, base, o = {}) {
      const n = o.n || 8, w = o.w || 0.8, d = o.d || 0.38, h = o.h || 0.55, sat = o.sat ?? 1, fr = frameOf(base, o.yaw), lit = o.lit || 0;
      drawBox(g, base, { sx: w, sy: h, sz: d, yaw: o.yaw || 0, col: o.body || H('#A7B4FF'), top: o.top || H('#5F6BD8'), sat });
      if (C.pos[1] < base[1] + h) return;
      const sp = (w - 0.16) / n;
      for (let i = 0; i < n; i++) {
        const u = -w / 2 + 0.08 + sp * (i + 0.5), big = i === n - 1, s2 = big ? sp * 0.62 : sp * 0.42, L = clamp(lit - i);
        const q = [fr.at(u - s2, -s2 * 0.7, h + 0.004), fr.at(u + s2, -s2 * 0.7, h + 0.004), fr.at(u + s2, s2 * 0.7, h + 0.004), fr.at(u - s2, s2 * 0.7, h + 0.004)];
        const col = big ? lerpC(H('#B8323F'), H('#FF3348'), Math.max(L, clamp(o.red || 0))) : lerpC(H('#DCE0FF'), strengthCol(i / (n - 1)), L);
        poly(g, q, rgb(col, 1.05, sat), false);
        const a = big ? Math.max(L, clamp(o.red || 0)) : L;
        if (a > 0.05 && sat > 0.5) { const p = P(...fr.at(u, 0, h + 0.05)); glowAt(g, p, (big ? 0.5 : 0.3) * p[3], big ? '255,70,80' : strengthCol(i / (n - 1)).map(v => Math.round(v)).join(','), 0.6 * a); }
      }
    }
    // ---- partition wall (dollhouse): o {yaw (its long side runs along R), w, h, th, col, trim, hole: u of a cable hole}
    function drawWall(g, base, o = {}) {
      const w = o.w || 6, h = o.h || 2.2, th = o.th || 0.22, sat = o.sat ?? 1;
      const fs = drawBox(g, base, { sx: w, sy: h, sz: th, yaw: o.yaw || 0, col: o.col || H('#C9B8FF'), top: o.trim || PAL.cream, sat });
      const fr = frameOf(base, o.yaw);
      for (const sd of [-1, 1]) { const c = fr.at(0, sd * (th / 2 + 0.004), 0.14), n = fr.F.map(v => v * sd);   // baseboard stripe on both faces
        if (facing(n, c)) poly(g, [fr.at(-w / 2, sd * (th / 2 + 0.004), 0), fr.at(w / 2, sd * (th / 2 + 0.004), 0), fr.at(w / 2, sd * (th / 2 + 0.004), 0.2), fr.at(-w / 2, sd * (th / 2 + 0.004), 0.2)], rgb(PAL.cream, shadeOf(n), sat), false); }
      return fs;
    }
    // ---- flat floor cable through world points (draw it from a ground() callback); o {lw (world), col, spark: 0..1 position of a travelling spark, sparkA}
    function drawCable(g, pts, o = {}) {
      const pp = pts.map(p => P(...p)); if (pp.some(p => p[2] < 0.5)) return;
      g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = rgb(o.col || PAL.navy, 1, o.sat ?? 1); g.lineWidth = Math.max(2, (o.lw || 0.06) * pp[0][3]);
      g.beginPath(); pp.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
      if (o.spark != null && o.spark >= 0 && o.spark <= 1) {
        const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); L.push(d); tot += d; }
        let s = o.spark * tot, i = 0; while (i < L.length - 1 && s > L[i]) { s -= L[i]; i++; }
        const u = clamp(s / L[i]), sp = lerpC(pts[i], pts[i + 1], u), q = P(sp[0], sp[1] + 0.06, sp[2]);
        glowAt(g, q, 0.7 * q[3], '255,236,110', 0.95 * (o.sparkA ?? 1));
        drawZap(g, q[0], q[1], 0.16 * q[3] * (o.sparkS || 1), o.spark * 9, '#FFE45C', 2.5);
      }
    }
    // ---- cartoon lightning bolt (screen): x, y centre, r radius px, rot rad
    function drawZap(g, x, y, r, rot = 0, fill = '#FFE45C', lw = 3) {
      const pts = [[-0.25, -1], [0.45, -1], [0.1, -0.2], [0.55, -0.2], [-0.35, 1.05], [-0.05, 0.15], [-0.5, 0.15]];
      g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a * r, b * r) : g.moveTo(a * r, b * r)); g.closePath();
      g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = rgb(PAL.navy, 1, 1); g.stroke(); g.fillStyle = fill; g.fill(); g.restore();
    }
    // ---- speech / reaction bubble (screen): text or kind 'x' (red cross), '!' , '?' ; o {r, rot, col, ink, tail: [dx, dy] px, font}
    function drawBubble(g, x, y, r, o = {}) {
      g.save(); g.translate(x, y); g.rotate(o.rot || 0);
      g.fillStyle = o.bg || '#fff'; g.strokeStyle = rgb(PAL.navy, 1, 1); g.lineWidth = Math.max(2, r * 0.09); g.lineJoin = 'round';
      if (o.tail) { g.beginPath(); g.moveTo(-r * 0.28, r * 0.6); g.lineTo(o.tail[0], o.tail[1]); g.lineTo(r * 0.28, r * 0.66); g.closePath(); g.fill(); g.stroke(); }
      g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke();
      if (o.tail) { g.beginPath(); g.moveTo(-r * 0.24, r * 0.62); g.lineTo(r * 0.24, r * 0.66); g.lineWidth = r * 0.12; g.strokeStyle = o.bg || '#fff'; g.stroke(); }
      const k = o.kind || 'x';
      if (k === 'x') { g.strokeStyle = o.col || '#FF4F5E'; g.lineCap = 'round'; g.lineWidth = r * 0.26; g.beginPath(); g.moveTo(-r * 0.42, -r * 0.42); g.lineTo(r * 0.42, r * 0.42); g.moveTo(r * 0.42, -r * 0.42); g.lineTo(-r * 0.42, r * 0.42); g.stroke(); }
      else { g.fillStyle = o.col || rgb(PAL.navy, 1, 1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = o.font || `900 ${Math.round(r * (k.length > 1 ? 0.62 : 1.25))}px "M PLUS Rounded 1c"`; g.fillText(k, 0, r * 0.06); }
      g.restore();
    }
    // ---- megaphone: mouth = where it is held (small end), dir = unit vector toward the bell, o {s, col, band}
    function drawMegaphone(g, mouth, dir, o = {}) {
      const s = o.s || 1, L = 0.75 * s, r0 = 0.09 * s, r1 = 0.34 * s, n = norm(dir), [u, v] = basis(n), N = 14;
      const ring = (off, r) => discPts(mouth, n, u, v, off, r, N), A = ring(0, r0), Bp = ring(L, r1);
      const fs = []; for (let i = 0; i < N; i++) { const j = (i + 1) % N, pts = [A[i], A[j], Bp[j], Bp[i]], c = centroid(pts); let nn = faceNormal(pts); const ax = sub3(c, mouth), dd = ax[0] * n[0] + ax[1] * n[1] + ax[2] * n[2];
        const rad = [ax[0] - n[0] * dd, ax[1] - n[1] * dd, ax[2] - n[2] * dd]; if (nn[0] * rad[0] + nn[1] * rad[1] + nn[2] * rad[2] < 0) nn = nn.map(x => -x); fs.push({ pts, n: nn, c, i }); }
      const bellC = [mouth[0] + n[0] * L, mouth[1] + n[1] * L, mouth[2] + n[2] * L], open = facing(n, bellC);
      const drawRim = () => { const sp = Bp.map(p => P(...p)); g.beginPath(); sp.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
        g.fillStyle = rgb(H('#5A3FD0'), 0.7, 1); g.fill(); g.lineWidth = Math.max(2, 0.03 * sp[0][3]); g.strokeStyle = rgb(o.band || PAL.hero, 1, 1); g.stroke(); };
      for (const f of fs.filter(f => facing(f.n, f.c)).sort((a, b) => CS(...b.c)[2] - CS(...a.c)[2])) poly(g, f.pts, rgb(f.i % 7 < 1 ? (o.band || PAL.hero) : (o.col || H('#FFFFFF')), shadeOf(f.n), 1));
      if (open) drawRim();
      const hd = [mouth[0] + n[0] * L * 0.3, mouth[1] - 0.22 * s, mouth[2] + n[2] * L * 0.3], a = P(mouth[0] + n[0] * L * 0.3, mouth[1] - 0.05 * s, mouth[2] + n[2] * L * 0.3), b = P(...hd);
      toonCapsule(g, a, b, 0.045 * s * a[3], PAL.navy, 1);
      return bellC;
    }
    const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    // ---- flag on a pole: base (pole foot), o {h (pole), w, ch (cloth height), col, text, ink, font, t, yaw (cloth faces F), wave 0..1, rise 0..1 (cloth up the pole)}
    function drawFlag(g, base, o = {}) {
      const h = o.h || 3, w = o.w || 1.8, ch = o.ch || 1.0, t = o.t || 0, fr = frameOf(base, o.yaw), rise = clamp(o.rise ?? 1), wave = o.wave ?? 1, sat = o.sat ?? 1;
      const a = P(...base), b = P(base[0], base[1] + h, base[2]); toonCapsule(g, a, b, 0.05 * a[3], PAL.navy, 1); toonSphere(g, P(base[0], base[1] + h + 0.06, base[2]), 0.1 * b[3], PAL.gold, 1);
      const top = base[1] + lerp(ch + 0.15, h - 0.05, rise), NS = 10, pt = (i, j) => { const u = i / NS, wv = wave * 0.16 * Math.sin(u * 5.5 - t * 7) * u;
        const q = fr.at(u * w, wv, 0); return [q[0], top - j * ch - u * 0.06 * wave + 0.05 * wave * Math.sin(u * 4 - t * 5) * u, q[2]]; };
      const outline = []; for (let i = 0; i <= NS; i++) outline.push(pt(i, 0)); for (let i = NS; i >= 0; i--) outline.push(pt(i, 1));
      const sp = outline.map(p => P(...p)); g.beginPath(); sp.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
      g.fillStyle = rgb(o.col || PAL.sunny, 1, sat); g.fill(); g.lineWidth = Math.max(2, 0.025 * sp[0][3]); g.lineJoin = 'round'; g.strokeStyle = rgb(PAL.navy, 1, 1); g.stroke();
      for (let i = 0; i < NS; i++) { const q0 = pt(i, 0), q1 = pt(i + 1, 0), q2 = pt(i + 1, 1), q3 = pt(i, 1), nn = faceNormal([q0, q1, q2]);   // shading stripes
        const sh = clamp(0.5 + 0.5 * Math.abs(nn[0] * C.L2[0] + nn[2] * 0.6)); poly(g, [q0, q1, q2, q3], `rgba(60,40,140,${(0.16 * (1 - sh)).toFixed(3)})`, false); }
      if (o.text) { const front = facing(fr.F, pt(NS / 2, 0.5)), m = NS / 2, hpx = 300 * ch / w;
        const tl = P(...pt(front ? 0 : NS, 0)), tr = P(...pt(front ? NS : 0, 0)), bl = P(...pt(front ? 0 : NS, 1));
        g.save(); faceT(g, tl, tr, bl, 300, hpx);
        g.fillStyle = o.ink ? (typeof o.ink === 'string' ? o.ink : rgb(o.ink, 1, 1)) : rgb(PAL.navy, 1, 1); g.textAlign = 'center'; g.textBaseline = 'middle';
        let fpx = Math.round(hpx * 0.52); g.font = `900 ${fpx}px "Zen Maru Gothic"`; const tw = g.measureText(o.text).width; if (tw > 270) { fpx = Math.floor(fpx * 270 / tw); g.font = `900 ${fpx}px "Zen Maru Gothic"`; }
        g.fillText(o.text, 150, hpx * 0.52); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); }
    }
    // ---- desk calendar block: base, o {yaw, s, flip (pages turned so far, fractional = a page in flight), page(g, i) draws page i in a 100x100 space, col}
    function drawCalendar(g, base, o = {}) {
      const s = o.s || 1, fr = frameOf(base, o.yaw), w = 1.3 * s, hh = 1.25 * s, d = 0.5 * s, flip = Math.max(0, o.flip || 0), sat = o.sat ?? 1;
      drawBox(g, base, { sx: w, sy: hh * 0.25, sz: d, yaw: o.yaw || 0, col: o.col || PAL.hero, sat });
      // A-frame: pages hinge at the top back edge and rest on the slope down to the front; a turning page swings up and over the top
      const hv = -d / 2 + 0.06 * s, dv = d - 0.06 * s, dh = 0.75 * hh, PL = Math.hypot(dv, dh), th0 = Math.atan2(dv, dh);
      const pagePts = (th, lift) => { const dirU = -Math.cos(th), dirF = Math.sin(th), nU = Math.sin(th), nF = Math.cos(th);
        const f = (u, k) => { const q = fr.at(u, hv + dirF * k * PL + nF * lift, 0); return [q[0], base[1] + hh + dirU * k * PL + nU * lift, q[2]]; };
        const pts = [f(-w / 2 + 0.06 * s, 0), f(w / 2 - 0.06 * s, 0), f(w / 2 - 0.06 * s, 1), f(-w / 2 + 0.06 * s, 1)];
        pts.nrm = [fr.F[0] * nF, nU, fr.F[2] * nF]; return pts; };
      const drawPage = (pts, i) => { const c = centroid(pts), front = facing(pts.nrm, c), nn = front ? pts.nrm : pts.nrm.map(v => -v);
        const sp = poly(g, pts, rgb(PAL.white, shadeOf(nn) * 1.02, sat), false); if (!sp) return;
        if (front) { const tl = P(...pts[0]), tr = P(...pts[1]), bl = P(...pts[3]); g.save(); pathPts(g, sp); g.clip(); faceT(g, tl, tr, bl, 100, 100);
          g.fillStyle = rgb(o.col || PAL.hero, 1, sat); g.fillRect(0, 0, 100, 18);
          if (o.page) o.page(g, i); else { g.strokeStyle = rgb(H('#C9C2E8'), 1, 1); g.lineWidth = 2; for (let r = 0; r < 4; r++) for (let c2 = 0; c2 < 5; c2++) { g.strokeRect(10 + c2 * 16.5, 28 + r * 16, 13, 12); } }
          g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); } };
      // back board, the resting stack (the next page), then the page in flight
      const back = [fr.at(-w / 2, d / 2, 0.25 * hh), fr.at(w / 2, d / 2, 0.25 * hh), fr.at(w / 2, hv, hh), fr.at(-w / 2, hv, hh)];
      poly(g, back.map(p => [p[0] - fr.F[0] * 0.03, p[1] - 0.02, p[2] - fr.F[2] * 0.03]), rgb(PAL.navy, 1, 1), false);
      const iTop = Math.floor(flip), fl = flip - iTop;
      drawPage(pagePts(th0, 0.005), iTop + 1);
      if (fl < 1e-3) drawPage(pagePts(th0, 0.012), iTop); else if (fl < 0.8) drawPage(pagePts(th0 + E.inOutSine(fl / 0.8) * (Math.PI + 0.3 - th0), 0.012), iTop);
      for (const sd of [-1, 1]) { const c = P(...fr.at(sd * w * 0.28, hv, hh + 0.03)); g.beginPath(); g.arc(c[0], c[1], 0.08 * s * c[3], 0, TAU); g.lineWidth = Math.max(2, 0.035 * s * c[3]); g.strokeStyle = rgb(H('#C0C4DD'), 1, 1); g.stroke(); }
    }
    // ---- masquerade mask on a stick (screen-facing): c centre, o {s, face: 'scared'|'smile', col, stick: [x,y,z] bottom of the stick}
    function drawMask(g, c, o = {}) {
      const p = P(...c); if (p[2] < 0.5) return; const s = o.s || 1, r = 0.36 * s * p[3];
      if (o.stick) { const b = P(...o.stick); g.strokeStyle = rgb(H('#C48A64'), 1, 1); g.lineCap = 'round'; g.lineWidth = Math.max(2, 0.05 * s * p[3]); g.beginPath(); g.moveTo(p[0] + r * 0.6, p[1] + r * 0.6); g.lineTo(b[0], b[1]); g.stroke(); }
      g.save(); g.translate(p[0], p[1]); g.rotate(o.rot || 0);
      g.beginPath(); g.ellipse(0, 0, r * 0.95, r * 1.12, 0, 0, TAU); g.fillStyle = rgb(o.col || H('#F3EEFF'), 1, 1); g.fill(); g.lineWidth = Math.max(2, r * 0.08); g.strokeStyle = rgb(PAL.navy, 1, 1); g.stroke();
      g.fillStyle = rgb(PAL.navy, 1, 1); g.strokeStyle = rgb(PAL.navy, 1, 1); g.lineCap = 'round';
      if ((o.face || 'scared') === 'scared') {
        for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * r * 0.34, -r * 0.12, r * 0.15, r * 0.22, 0, 0, TAU); g.fill(); g.lineWidth = r * 0.08; g.beginPath(); g.moveTo(sd * r * 0.18, -r * 0.5); g.lineTo(sd * r * 0.52, -r * 0.62); g.stroke(); }
        g.beginPath(); g.ellipse(0, r * 0.45, r * 0.2, r * 0.26, 0, 0, TAU); g.fill();
        g.fillStyle = '#7FD3FF'; g.beginPath(); g.moveTo(r * 0.72, -r * 0.5); g.quadraticCurveTo(r * 0.86, -r * 0.22, r * 0.72, -r * 0.14); g.quadraticCurveTo(r * 0.58, -r * 0.22, r * 0.72, -r * 0.5); g.fill();
      } else if (o.face === 'plain') { for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * r * 0.34, -r * 0.1, r * 0.11, r * 0.16, 0, 0, TAU); g.fill(); }
        g.lineWidth = r * 0.09; g.beginPath(); g.moveTo(-r * 0.18, r * 0.42); g.lineTo(r * 0.18, r * 0.42); g.stroke();
      } else { for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * r * 0.34, -r * 0.1, r * 0.16, Math.PI * 1.1, Math.PI * 1.9); g.lineWidth = r * 0.09; g.stroke(); }
        g.beginPath(); g.arc(0, r * 0.2, r * 0.32, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
      g.restore();
    }
    // ---- stage spotlight: a soft cone from a screen-top point to a floor ellipse; floor [x,y,z], o {r, a, top (world point), col}
    function drawSpot(g, floor, o = {}) {
      const r = o.r || 1.2, a = o.a ?? 1, col = o.col || '255,246,200'; if (a <= 0.01) return;
      const top = o.top ? P(...o.top) : null, fp = P(...floor); if (fp[2] < 0.5) return;
      const rx = C.cY, rz = -C.sY, L = P(floor[0] - rx * r, floor[1], floor[2] - rz * r), Rr = P(floor[0] + rx * r, floor[1], floor[2] + rz * r);
      if (top) { const gr = g.createLinearGradient(top[0], top[1], fp[0], fp[1]); gr.addColorStop(0, `rgba(${col},${(0.05 * a).toFixed(3)})`); gr.addColorStop(1, `rgba(${col},${(0.42 * a).toFixed(3)})`);
        g.beginPath(); g.moveTo(top[0] - 6, top[1]); g.lineTo(top[0] + 6, top[1]); g.lineTo(Rr[0], Rr[1]); g.lineTo(L[0], L[1]); g.closePath(); g.fillStyle = gr; g.fill(); }
      if (groundCircle(g, floor[0], floor[1] + 0.015, floor[2], r, 28)) { g.fillStyle = `rgba(${col},${(0.55 * a).toFixed(3)})`; g.fill(); }
    }
    // ---- gear (an extruded cog): c centre, o {r, teeth, th, rot (rad), n: axis (default the camera direction), col}
    function drawGear(g, c, o = {}) {
      const r = o.r || 0.6, T = o.teeth || 10, th = o.th ?? r * 0.3, nn = norm(o.n || [C.pos[0] - c[0], C.pos[1] - c[1], C.pos[2] - c[2]]), [u, v] = basis(nn), rot = o.rot || 0;
      const prof = []; for (let i = 0; i < T * 4; i++) { const a = rot + i / (T * 4) * TAU, rr = (i % 4 === 1 || i % 4 === 2) ? r : r * 0.8; prof.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
      const at = (q, off) => [c[0] + u[0] * q[0] + v[0] * q[1] + nn[0] * off, c[1] + u[1] * q[0] + v[1] * q[1] + nn[1] * off, c[2] + u[2] * q[0] + v[2] * q[1] + nn[2] * off];
      const col = o.col || PAL.sunny, fr = facing(nn, c) ? 1 : -1;
      for (let k = 6; k >= 0; k--) { const off = fr * (k / 6 - 1) * th; const sp = prof.map(q => P(...at(q, off))); g.beginPath(); sp.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
        g.fillStyle = rgb(col, k === 6 ? 1.05 : 0.72, 1); g.fill(); if (k === 6 || k === 0) { g.lineWidth = Math.max(1.5, 0.02 * sp[0][3] || 2); g.strokeStyle = rgb(PAL.navy, 1, 1); g.lineJoin = 'round'; g.stroke(); } }
      const hc = P(...c); g.beginPath(); g.arc(hc[0], hc[1], r * 0.28 * hc[3], 0, TAU); g.fillStyle = rgb(PAL.navy, 1, 1); g.fill();
    }
    // ---- the lab building: base, o {yaw, style 0 = old (brick, pitched roof) .. 1 = modern (glass, round roof), sq (squash 0..1), t, s, win (window light 0..1)}
    function drawLab(g, base, o = {}) {
      const s = o.s || 1, yaw = o.yaw || 0, fr = frameOf(base, yaw), sq = o.sq ?? 1, modern = (o.style || 0) >= 0.5, sat = o.sat ?? 1, t = o.t || 0;
      if (sq <= 0.01) return;
      const Hh = 2.6 * s * sq, w = 4.4 * s, d = 2.4 * s;
      drawBox(g, base, { sx: w, sy: Hh, sz: d, yaw, col: modern ? H('#E8F6FF') : H('#E88B6A'), top: modern ? H('#FFFFFF') : H('#C96F55'), sat });
      // windows (front face)
      const fc = fr.at(0, d / 2, Hh / 2);
      if (facing(fr.F, fc)) {
        const tl = P(...fr.at(-w / 2, d / 2 + 0.005, Hh)), tr = P(...fr.at(w / 2, d / 2 + 0.005, Hh)), bl = P(...fr.at(-w / 2, d / 2 + 0.005, 0));
        g.save(); faceT(g, tl, tr, bl, 440, 260);
        if (modern) { for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { g.fillStyle = rgb(lerpC(H('#8FD8FF'), H('#FFF2A8'), clamp(o.win || 0)), 1, sat); g.beginPath(); g.roundRect(30 + i * 100, 30 + j * 95, 82, 70, 12); g.fill(); }
          g.fillStyle = rgb(PAL.navy, 1, 1); g.beginPath(); g.roundRect(190, 205, 60, 55, 8); g.fill(); }
        else { g.fillStyle = 'rgba(120,50,40,0.25)'; for (let r = 0; r < 13; r++) for (let c2 = 0; c2 < 11; c2++) g.fillRect(c2 * 40 + (r % 2) * 20, r * 20, 36, 2.5);
          for (let i = 0; i < 3; i++) { g.fillStyle = rgb(lerpC(H('#6E5A9E'), H('#FFE28A'), clamp(o.win || 0)), 1, sat); g.fillRect(52 + i * 130, 50, 76, 80); g.strokeStyle = rgb(PAL.cream, 1, 1); g.lineWidth = 8; g.strokeRect(52 + i * 130, 50, 76, 80); }
          g.fillStyle = rgb(H('#7A4A34'), 1, sat); g.fillRect(190, 170, 60, 90); }
        g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
      }
      if (modern) {   // rounded roof module + antenna
        drawCyl(g, fr.at(0.6 * s, -0.2 * s, Hh), { r: 0.75 * s * sq, h: 0.55 * s * sq, n: 18, col: H('#BFE8FF'), top: H('#FFFFFF'), sat });
        const a = P(...fr.at(-1.4 * s, 0, Hh)), b = P(...fr.at(-1.4 * s, 0, Hh + 1.1 * s * sq)); toonCapsule(g, a, b, 0.035 * a[3], PAL.navy, 1);
        const bl2 = 0.5 + 0.5 * Math.sin(t * 6); toonSphere(g, b, 0.1 * s * b[3], H('#FF5A5F'), 1); if (bl2 > 0.6) glowAt(g, b, 0.5 * s * b[3], '255,90,95', 0.6 * bl2);
      } else {        // pitched roof + chimney
        const l0 = fr.at(-w / 2 - 0.15, d / 2 + 0.15, Hh), r0 = fr.at(w / 2 + 0.15, d / 2 + 0.15, Hh), l1 = fr.at(-w / 2 - 0.15, -d / 2 - 0.15, Hh), r1 = fr.at(w / 2 + 0.15, -d / 2 - 0.15, Hh);
        const tp0 = fr.at(-w / 2 - 0.15, 0, Hh + 1.2 * s * sq), tp1 = fr.at(w / 2 + 0.15, 0, Hh + 1.2 * s * sq);
        const roof = [{ pts: [l0, r0, tp1, tp0], col: H('#7A5BB8') }, { pts: [r1, l1, tp0, tp1], col: H('#6A4CA8') }, { pts: [l0, tp0, l1], col: H('#F2C7A0') }, { pts: [r0, r1, tp1], col: H('#F2C7A0') }];
        roof.forEach(f => { let n = faceNormal(f.pts); f.c = centroid(f.pts); const ax = [f.c[0] - base[0], 0, f.c[2] - base[2]]; if (n[0] * ax[0] + n[2] * ax[2] + n[1] * 0.01 < 0) n = n.map(x => -x); f.n = n; });
        drawBox(g, fr.at(1.2 * s, -0.4 * s, Hh), { sx: 0.4 * s, sy: 1.0 * s * sq, sz: 0.4 * s, yaw, col: H('#C96F55'), sat });
        for (const f of roof.filter(f => facing(f.n, f.c)).sort((a, b) => CS(...b.c)[2] - CS(...a.c)[2])) poly(g, f.pts, rgb(f.col, shadeOf(f.n), sat));
      }
    }
    // ---- stop sign (octagon on a post, facing F): base, o {yaw, s, text, col}
    function drawStopSign(g, base, o = {}) {
      const s = o.s || 1, fr = frameOf(base, o.yaw), a = P(...base), cH = 2.0 * s, c = fr.at(0, 0, cH), pc = P(...c);
      toonCapsule(g, a, P(base[0], base[1] + cH, base[2]), 0.05 * s * a[3], H('#B9BED8'), 1);
      const oct = []; for (let i = 0; i < 8; i++) { const an = (i + 0.5) / 8 * TAU; oct.push(fr.at(Math.cos(an) * 0.62 * s, 0.06 * s, cH + Math.sin(an) * 0.62 * s)); }
      const sp = poly(g, oct, rgb(o.col || H('#FF4F5E'), 1, 1), false); if (!sp) return;
      g.lineWidth = Math.max(2, 0.05 * s * pc[3]); g.strokeStyle = '#fff'; g.stroke();
      if (o.text && facing(fr.F, c)) { const tl = P(...fr.at(-0.62 * s, 0.07 * s, cH + 0.62 * s)), tr = P(...fr.at(0.62 * s, 0.07 * s, cH + 0.62 * s)), bl = P(...fr.at(-0.62 * s, 0.07 * s, cH - 0.62 * s));
        g.save(); faceT(g, tl, tr, bl, 100, 100); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = o.font || `900 ${o.text.length > 2 ? 24 : 34}px "M PLUS Rounded 1c"`; g.fillText(o.text, 50, 52); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); }
    }
    Object.assign(W.draw, { console: (g, base, o = {}) => { const geo = consoleGeom(base, o); drawConsoleBody(g, geo, o); drawGauge(g, geo, o); return geo; },
      consoleBody: drawConsoleBody, gauge: drawGauge, miniConsole: drawMiniConsole, wall: drawWall, cable: drawCable, zap: drawZap, bubble: drawBubble,
      megaphone: drawMegaphone, flag: drawFlag, calendar: drawCalendar, mask: drawMask, spot: drawSpot, gear: drawGear, lab: drawLab, stopSign: drawStopSign, glow: glowAt });

    // ================================================================== pegs (people)
    let pegN = 0;
    W.peg = (o = {}) => { const r = S.rng(4000 + pegN++); return Object.assign({ body: BODY[(r() * BODY.length) | 0], skin: SKIN[(r() * SKIN.length) | 0], hair: HAIR[(r() * HAIR.length) | 0],
      style: 1 + ((r() * 3) | 0), cap: BODY[(r() * BODY.length) | 0], ph: r(), s: 1 }, o); };
    // the hero: FILM.hero = {island, u, v, yaw (deg, added to the island's front), look: {body, skin, hair, style, s, sprout, coat, glasses, ...},
    //   idle: {bob, sway, mouth, eyes, eyeDrop}} or false (no hero: W.hero = null)
    const HC = FILM.hero === false ? null : Object.assign({ island: ISLIST[0].name, u: 0, v: 0, yaw: 0 }, FILM.hero || {});
    const LOOK = {}; for (const k in ((HC && HC.look) || {})) LOOK[k] = /^(body|skin|hair|cap|tie|headsetCol)$/.test(k) ? hx(HC.look[k]) : HC.look[k];
    const HERO = HC ? W.peg(Object.assign({ body: PAL.hero, skin: H('#FFE0C6'), style: 1, hair: H('#2B2440'), ph: 0.9, hero: true, sprout: true, s: 1.55 }, LOOK)) : null;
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
      if (st.glow > 0.01 && !st.armsOnly) { const cc = P(x, y0 + h * 0.8, z), rr = 1.3 * s * cc[3]; const rg = g.createRadialGradient(cc[0], cc[1], 0, cc[0], cc[1], rr);
        rg.addColorStop(0, `rgba(255,232,120,${0.8 * st.glow})`); rg.addColorStop(1, 'rgba(255,232,120,0)'); g.fillStyle = rg; g.fillRect(cc[0] - rr, cc[1] - rr, rr * 2, rr * 2); }
      // arms
      const arms = [];
      if (st.arms !== false) for (const sd of [-1, 1]) {
        const sh = [x + sv[0] * sd * r * 0.92 + ln[0] * 0.65, y0 + r + h * 0.82, z + sv[2] * sd * r * 0.92 + ln[1] * 0.65];
        const hand = (st.hands && st.hands[sd < 0 ? 0 : 1]) || W.restHand(st, p, sd);
        arms.push({ sh, hand, sd, d: CS(...hand)[2] + CS(...sh)[2] });
      }
      const bodyD = CS(x, y0 + r + h * 0.6, z)[2] * 2;
      const drawArm = A => { const a = P(...A.sh), b = P(...A.hand); toonCapsule(g, a, b, 0.075 * s * a[3], st.body || p.body, sat);
        if (st.finger && st.finger[0] === A.sd) { const tg = st.finger[1], dv = norm([tg[0] - A.hand[0], tg[1] - A.hand[1], tg[2] - A.hand[2]]), tip = P(A.hand[0] + dv[0] * 0.17 * s, A.hand[1] + dv[1] * 0.17 * s, A.hand[2] + dv[2] * 0.17 * s);
          toonCapsule(g, b, tip, 0.036 * s * b[3], p.skin, sat); }
        toonSphere(g, b, 0.095 * s * b[3], p.skin, sat, false); };
      if (st.armsOnly) { arms.sort((a, b) => b.d - a.d).forEach(drawArm); return null; }
      for (const A of arms) if (A.d > bodyD) drawArm(A);
      toonCapsule(g, pa, pb, r * k, st.body || p.body, sat);
      if (p.coat) { const cx0 = x + ln[0] * 0.75, cz0 = z + ln[1] * 0.75, yt = y0 + r + h * 0.98, fwd = r * 0.97;
        const at = (u, yy, f = fwd) => [cx0 + sv[0] * u + fv[0] * f, yy, cz0 + sv[2] * u + fv[2] * f];
        if (facing(fv, at(0, yt - 0.2 * s))) {
          poly(g, [at(-r * 0.42, yt), at(r * 0.42, yt), at(0, yt - r * 0.85)], rgb(H('#8FD3FF'), 1, sat), false);
          poly(g, [at(-r * 0.07, yt - r * 0.1), at(r * 0.07, yt - r * 0.1), at(r * 0.1, yt - r * 0.62), at(0, yt - r * 0.8), at(-r * 0.1, yt - r * 0.62)], rgb(p.tie || PAL.hero, 1, sat), false);
          const l0 = P(...at(-r * 0.42, yt)), l1 = P(...at(0, yt - r * 0.85)), l2 = P(...at(r * 0.42, yt)), l3 = P(...at(0, y0 + r * 0.3, fwd * 1.02));
          g.strokeStyle = rgb(H('#AEB4D6'), 1, sat); g.lineWidth = Math.max(1.5, 0.028 * s * k); g.lineCap = 'round'; g.lineJoin = 'round';
          g.beginPath(); g.moveTo(l0[0], l0[1]); g.lineTo(l1[0], l1[1]); g.lineTo(l2[0], l2[1]); g.moveTo(l1[0], l1[1]); g.lineTo(l3[0], l3[1]); g.stroke();
          const pk = P(...at(-r * 0.48, yt - r * 0.95, fwd * 0.93)); g.fillStyle = rgb(PAL.hero, 1, sat); g.fillRect(pk[0] - 0.012 * s * k, pk[1] - 0.12 * s * k, 0.024 * s * k, 0.12 * s * k);
          g.beginPath(); g.moveTo(pk[0] - 0.09 * s * k, pk[1]); g.lineTo(pk[0] + 0.07 * s * k, pk[1]); g.stroke(); } }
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
      const eyes = st.eyes || 'dot', ang = Math.atan2(uy, ux) + Math.PI / 2, eyeDrop = st.eyeDrop || 0, glassP = [];
      for (const sd of [-1, 1]) {
        const ea = yaw + sd * 0.4, ex = Math.sin(ea), ez = Math.cos(ea), ey = 0.06 - eyeDrop + (st.look || 0);
        const wp = [hx + ex * rh * 0.93, yh + rh * ey, hz + ez * rh * 0.93], n = norm([ex, ey, ez]);
        if (!facing(n, wp)) continue;
        const e = P(...wp), tc = norm([C.pos[0] - wp[0], C.pos[1] - wp[1], C.pos[2] - wp[2]]), fs = clamp(n[0] * tc[0] + n[1] * tc[1] + n[2] * tc[2], 0.25, 1);
        const er = rh * 0.125 * e[3] * (p.hero ? 1.15 : 1);
        const ee = st.wink === sd ? 'happy' : eyes;
        if (p.glasses) { g.beginPath(); g.ellipse(e[0], e[1], er * 2.05 * fs, er * 2.05, ang, 0, TAU); g.fillStyle = 'rgba(230,245,255,0.45)'; g.fill();
          g.lineWidth = Math.max(1.5, er * 0.42); g.strokeStyle = rgb(PAL.navy, 1, 1); g.stroke(); glassP.push([e[0], e[1], er * 2.05 * fs]); }
        g.fillStyle = rgb(PAL.navy, 1, 1); g.strokeStyle = rgb(PAL.navy, 1, 1); g.lineCap = 'round';
        if (ee === 'happy') { g.lineWidth = Math.max(1.5, er * 0.55); g.beginPath(); g.ellipse(e[0] + ux * er * 0.3, e[1] + uy * er * 0.3, er * fs, er * 0.9, ang, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); }
        else if (ee === 'closed') { g.lineWidth = Math.max(1.5, er * 0.5); g.beginPath(); g.moveTo(e[0] - uy * er * fs, e[1] + ux * er * fs); g.lineTo(e[0] + uy * er * fs, e[1] - ux * er * fs); g.stroke(); }
        else if (ee === 'dizzy') { g.lineWidth = Math.max(1.2, er * 0.32); g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU * 1.6 + sd * (st.spinT || 0) * 9, rr = er * 1.25 * i / 24; i ? g.lineTo(e[0] + Math.cos(a) * rr * fs, e[1] + Math.sin(a) * rr) : g.moveTo(e[0], e[1]); } g.stroke(); }
        else if (ee === 'sad') { g.beginPath(); g.ellipse(e[0], e[1], er * 0.75 * fs, er * 1.0, ang, 0, TAU); g.fill();
          const px = -uy, py = ux, ins = Math.sign((ph[0] - e[0]) * px + (ph[1] - e[1]) * py) || 1, cx0 = e[0] + ux * er * 2.0, cy0 = e[1] + uy * er * 2.0;
          g.lineWidth = Math.max(1.4, er * 0.38); g.beginPath(); g.moveTo(cx0 + px * ins * er * 0.9 + ux * er * 0.45, cy0 + py * ins * er * 0.9 + uy * er * 0.45); g.lineTo(cx0 - px * ins * er * 0.9, cy0 - py * ins * er * 0.9); g.stroke(); }
        else { const big = ee === 'wide' ? 1.35 : 1; g.beginPath(); g.ellipse(e[0], e[1], er * 0.8 * big * fs, er * 1.15 * big, ang, 0, TAU); g.fill();
          if (p.hero || ee === 'wide') { g.beginPath(); g.arc(e[0] + ux * er * 0.45 * big - uy * er * 0.2, e[1] + uy * er * 0.45 * big + ux * er * 0.2, er * 0.32 * big, 0, TAU); g.fillStyle = '#fff'; g.fill(); } }
      }
      if (glassP.length === 2) { const [a, b] = glassP, dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; g.beginPath(); g.moveTo(a[0] + dx / m * a[2], a[1] + dy / m * a[2]); g.lineTo(b[0] - dx / m * b[2], b[1] - dy / m * b[2]); g.stroke(); }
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
      if (p.headset || st.headset) { const hs = p.headsetCol || PAL.hero, bandR = rh * 1.1, bp = [];
        for (let i = 0; i <= 10; i++) { const f = i / 10 * Math.PI; bp.push(P(hx + sv[0] * Math.cos(f) * bandR, yh + rh * 0.08 + Math.sin(f) * bandR, hz + sv[2] * Math.cos(f) * bandR)); }
        g.strokeStyle = rgb(PAL.navy, 1, 1); g.lineWidth = Math.max(2, 0.07 * s * ph[3]); g.lineCap = 'round'; g.beginPath(); bp.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke();
        for (const sd of [-1, 1]) { const ec = [hx + sv[0] * sd * rh * 1.02, yh + rh * 0.02, hz + sv[2] * sd * rh * 1.02]; if (!facing([sv[0] * sd, 0, sv[2] * sd], ec) && !facing(fv, ec)) continue;
          if (CS(...ec)[2] > CS(hx, yh, hz)[2] + rh * 0.4) continue;
          toonSphere(g, P(...ec), 0.15 * s * ph[3], hs, sat);
          if (sd === 1) { const m0 = P(...ec), m1 = P(hx + fv[0] * rh * 0.9 + sv[0] * rh * 0.35, yh - rh * 0.42, hz + fv[2] * rh * 0.9 + sv[2] * rh * 0.35);
            g.beginPath(); g.moveTo(m0[0], m0[1]); g.quadraticCurveTo(m0[0], m1[1], m1[0], m1[1]); g.lineWidth = Math.max(1.5, 0.035 * s * ph[3]); g.stroke();
            toonSphere(g, m1, 0.05 * s * ph[3], PAL.navy, 1, false); } } }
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
        if (st.armsAt) { const sa = Object.assign({}, st, { armsOnly: true }); put(st.armsAt, g => W.withAlpha(g, st.alpha ?? 1, gg => drawPeg(gg, peg, sa))); }
        const sb = st.armsAt ? Object.assign({}, st, { arms: false }) : st;
        put([st.x, st.y + d.h * 0.9, st.z], g => { if (st.under) st.under(g); W.withAlpha(g, st.alpha ?? 1, gg => drawPeg(gg, peg, sb)); if (st.over) st.over(g); },
          o.shadow === false ? null : g => shadow(g, st.x, o.floor ?? (st.floorY ?? st.y), st.z, 0.42 * d.s * (1 - 0.35 * clamp((st.y - (st.floorY ?? st.y)) / 0.8)), 0.2 * (st.alpha ?? 1))); } });

    // ================================================================== the hero (FILM.hero; always drawn at his home; scenes override his state)
    const heroOv = [];
    const BLINKS = Math.round(D / 2.9);
    const HISL = HC ? ISL[HC.island] : null, HOME = HC ? W.loc(HISL, HC.u, HC.v, 0) : null, HYAW = HC ? (HISL.yaw + (HC.yaw || 0)) * D2R : 0;
    const IDLE = Object.assign({ bob: 0.03, sway: 0.22, mouth: 'smile', eyes: 'dot', eyeDrop: 0.1 }, (HC && HC.idle) || {});
    function heroIdle(t) {
      const bt = (t * BLINKS / D) % 1;
      return { x: HOME[0], y: HOME[1] + IDLE.bob * Math.sin(lp(t, 1.1)), z: HOME[2], floorY: HOME[1], yaw: HYAW + IDLE.sway * Math.sin(lp(t, 0.18)), s: HERO.s, q: 1, eyes: bt > 0.97 ? 'closed' : IDLE.eyes, eyeDrop: IDLE.eyeDrop, mouth: IDLE.mouth };
    }
    W.hero = HC ? { peg: HERO, idle: heroIdle, info: null, home: HOME, isl: HC.island,
      override: (a, b, fn) => heroOv.push({ a, b, fn, scene: W._scene }),
      state: t => { let st = heroIdle(t); for (const o of heroOv) if (t >= o.a && t <= o.b && st) { try { st = o.fn(t, st); } catch (e) { reportErr(o, e); } } return st; } } : null;
    if (HC) W.add({ a: -1, b: D + 1, isl: HC.island, emit: (t, put) => {
      const st = W.hero.state(t); if (!st) return; st.t = t;
      if (st.armsAt) { const sa = Object.assign({}, st, { armsOnly: true }); put(st.armsAt, g => W.withAlpha(g, st.alpha ?? 1, gg => drawPeg(gg, HERO, sa))); }
      const sb = st.armsAt ? Object.assign({}, st, { arms: false }) : st;
      put([st.x, st.y + 1.2, st.z], g => { if (st.under) st.under(g); let info = null; W.withAlpha(g, st.alpha ?? 1, gg => { info = drawPeg(gg, HERO, sb); }); W.hero.info = info; if (st.over) st.over(g); },
        g => shadow(g, st.x, st.floorY ?? HOME[1], st.z, 0.62 * (1 - 0.35 * clamp((st.y - (st.floorY ?? HOME[1])) / 1.2)), 0.22));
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
    // frame 0 and the last frame (loop). FILM.cam0 (any subset of the fields). Default: vox-loss (close on the hero, low);
    // vox-obey used {yaw: -14, pitch: 21, d: 6.5, tx: -0.5, ty: 1.3, tz: 0.45} (close on the hero at his console)
    const CAM0 = Object.assign({ yaw: -8, pitch: 12, d: 8.4, f: 1750, tx: 0, ty: 1.45, tz: 0, roll: 0 }, FILM.cam0 || {});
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
    const SUN0 = norm(FILM.sun || [0.45, 0.21, -0.87]);   // low sun (12° up) toward -z: behind the hero in the plaza shots (FILM.sun: direction)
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
    const minis = FILM.minis || [{ x: 12, y: -6, z: -19, s: 1.2, ph: 0.1 }, { x: -13, y: -4, z: -16, s: 1.0, ph: 0.5 }, { x: 15, y: -3, z: -41, s: 1.3, ph: 0.8 }, { x: -14, y: -7, z: -41, s: 1.1, ph: 0.3 },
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
    W.dropScene = name => { for (const arr of [ITEMS, KEYS, ORBITS, ADDS, heroOv, panelOv, GRADES]) for (let i = arr.length - 1; i >= 0; i--) if (arr[i].scene === name) arr.splice(i, 1); prepped = null; };
    const FOCUS = [], FLASHES = [];
    W.focus = (a, b, fn) => FOCUS.push({ a, b, fn });
    W.flash = (t, amt = 0.6, dec = 0.08, col = '255,255,255') => FLASHES.push({ t, amt, dec, col });
    // global colour grade (E engine v1): W.grade(a, b, t => sat 0..1 | {sat}) desaturates the whole picture (captions stay in colour).
    // The lowest sat of the active grades wins. Used by W.beats.freeze. No grade = identical pixels to vox-obey.
    const GRADES = [];
    W.grade = (a, b, fn) => GRADES.push({ a, b, fn, scene: W._scene });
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
      let fy = POST.focusY + (cs.oy || 0), half = POST.focusHalf;
      for (const f of FOCUS) if (t >= f.a && t <= f.b) { const v = f.fn(t); if (v != null) { if (typeof v === 'number') fy = v; else { fy = v.y ?? fy; half = v.half ?? half; } } }
      const ramp = 380, s01 = v => clamp(v / 1920, 0, 1), mg = XM.createLinearGradient(0, 0, 0, 1920);
      mg.addColorStop(0, 'rgba(0,0,0,1)'); mg.addColorStop(s01(fy - half - ramp), 'rgba(0,0,0,1)'); mg.addColorStop(s01(fy - half), 'rgba(0,0,0,0)');
      mg.addColorStop(s01(fy + half), 'rgba(0,0,0,0)'); mg.addColorStop(s01(fy + half + ramp), 'rgba(0,0,0,1)'); mg.addColorStop(1, 'rgba(0,0,0,1)');
      XM.fillStyle = mg; XM.fillRect(0, 0, 1080, 1920); XM.globalCompositeOperation = 'source-over';
      X.drawImage(cvMask, 0, 0);
      X.drawImage(cvVig, 0, 0);
      let gs = 1; for (const gr of GRADES) if (t >= gr.a && t <= gr.b) { try { const v = gr.fn(t), s2 = typeof v === 'number' ? v : (v && v.sat); if (s2 != null) gs = Math.min(gs, s2); } catch (e) { reportErr(gr, e); } }
      if (gs < 0.999) { X.save(); X.globalCompositeOperation = 'saturation'; X.globalAlpha = clamp(1 - gs); X.fillStyle = '#808080'; X.fillRect(0, 0, 1080, 1920); X.restore(); }
      runFlat('hud', X, t);
      let fl = 0, fc = '255,255,255'; for (const f of FLASHES) { const v = f.amt * pulse(t, f.t, f.dec); if (v > fl) { fl = v; fc = f.col; } }
      if (fl > 0.003) { X.fillStyle = `rgba(${fc},${Math.min(0.95, fl)})`; X.fillRect(0, 0, 1080, 1920); }
      const fr = Math.round(t * 60);
      X.save(); X.globalAlpha = POST.grain; X.globalCompositeOperation = 'overlay'; X.translate((fr * 73) % 256, (fr * 151) % 256); X.fillStyle = grainPat; X.fillRect(-256, -256, 1080 + 512, 1920 + 512); X.restore();
      updateDOM(t);
    }

    // ================================================================== DOM text: captions, sources, tags
    const CAPC = Object.assign({ y: 232, ink: '#23234A', hi: '#FF4F5E' }, FILM.caption || {});
    const NAVY = CAPC.ink, CORAL = CAPC.hi;
    // FILM.captions[i] = pages of line i; page = rows; row = {t: shown text, src: narration substring it reads (default t; null = shares
    // the previous row's span), size (px, 60-132), hi: [shown substrings in the keyword colour]}. A line without pages shows its narration in one row.
    const CAPS = FILM.captions || [];
    const capCfg = S.L.map(() => ({ y: CAPC.y }));
    W.caption = (i, o) => Object.assign(capCfg[i], o);
    W.CAPS = CAPS;
    const pages = [];
    const PUN = /[、。？！]/;
    // automatic pages for a line without FILM.captions[i] (E engine v1): one row per narration phrase (long phrases split near the middle
    // after a particle), two rows per page, size by length. Good enough for drafts; hand-written pages read better (API.md §Captions).
    function autoPages(ln) {
      const rows = [];
      for (const ph of ln.phrases && ln.phrases.length ? ln.phrases : [{ text: ln.text }]) {
        const tx = [...ph.text], n = tx.filter(c => !PUN.test(c)).length;
        if (n <= 12) { rows.push(ph.text); continue; }
        let best = -1, bd = 99;
        for (let k = 3; k < tx.length - 3; k++) if ('はがをにでともへや、'.includes(tx[k - 1]) && Math.abs(k - tx.length / 2) < bd) { bd = Math.abs(k - tx.length / 2); best = k; }
        if (best < 0) best = Math.ceil(tx.length / 2);
        rows.push(tx.slice(0, best).join(''), tx.slice(best).join(''));
      }
      const pgs = [];
      for (let k = 0; k < rows.length; k += 2) pgs.push(rows.slice(k, k + 2).map(t => { const m = [...t].filter(c => !PUN.test(c)).length; return { t, size: m <= 6 ? 84 : m <= 9 ? 72 : 64 }; }));
      return pgs;
    }
    W.autoPages = autoPages;
    function buildCaptions() {
      S.L.forEach((ln, i) => {
        const pgs = CAPS[i] || autoPages(ln);
        let prevEnd = ln.t0;
        const built = pgs.map((rows, pi) => {
          const el = document.createElement('div');
          el.setAttribute('data-cap', String(i));   // check.py: caption page of line i (0-based) — enables the exact caption/narration comparison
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
    // ---------------- film extensions (film/props.js): run last, so they can use and add to everything above
    for (const fn of EXT) { W._scene = 'props'; fn(W, S, FILM, I); }
    W._scene = 'world';
    return W;
  }
  const EXT = [], EXT_SETS = {};
  window.WORLD = { create, version: 'E engine v1, 2026-12-18',
    extend: fn => { EXT.push(fn); },
    setPiece: (kind, fn) => { EXT_SETS[kind] = fn; } };
})();
