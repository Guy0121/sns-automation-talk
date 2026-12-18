/* C engine v1, 2026-12-18 — world.js: the shared paper stage of style C 紙のジオラマ. Generalized from promos/vox-mere/film/world.js
   (vox-mere keeps its own copy). Load order (film/index.html): gsap -> studio.js -> engine/c/util.js -> engine/c/world.js -> engine/c/beats.js
   -> film/config.js (window.FILM) -> film/props.js (WORLD.extend) -> film/s1.js ... s8.js -> engine/c/main.js LAST.
   main.js: W = WORLD.create(S) (also window.W) -> every window.SCENES[i].build(S, W) in try/catch -> W.finish() (captions, curtain
   loop tail, the S.frame render loop). Full reference: promos/studio/engine/c/API.md. Every film-specific value comes from window.FILM
   (film/config.js); with no FILM at all the stage looks exactly like vox-mere's.

   Coordinates: "stage px" = the 1080x1920 page when the camera is HOME (z = 0). Every layer uses stage px; the camera moves
   layers with parallax by depth. Time in seconds, angles in degrees. Everything is a pure function of t (no Math.random, no timers).

   FILM keys read here (all optional; API.md §3): palette, stage, fore, backdrop, opening, captions, caption, hi, sourceTag, puppets, compat
   W.C / W.TX / W.P(d, fill, extra, tx)   palette, paper textures, a paper piece (svg string: colour + soft-light texture)
   W.shape.*        path builders: circ ell rr heart star deckle scallops arch cloud crescent
   W.draw.*         svg-string props (see the list at W.draw below); W.draw.text / W.draw.label for hand-written labels
   layers           inside the arch, back -> front: sky 900, far 760, back 600, mid 440, set 300, act 160, near 40, front -80;
                    outside the arch clip: fore -330 (in front of the proscenium), hud (screen space, no camera, under captions)
   W.add(spec)      a paper item {layer, a, b, x, y, w, h, ax, ay, s, svg|el|html, enter, exit, update(t, it), z, also, name}
   W.puppet(kind, spec)   'girl' | 'boy' | 'woman' | 'student' | FILM.puppets kinds -> item; call it.pose({...}) inside update
   W.letters(spec)  cut-paper letters standing up on hinges -> {items, times}
   W.heart(g, o)    drive a W.draw.heartMeter group: {fill, grey, wilt, glow}
   W.tally(g, n)    reveal n (float) chalk strokes of a W.draw.tally group
   W.burst(spec)    hearts | confetti | scraps | stars (one registered item)
   W.cam            key(t, v, dur, ease) add(a, b, fn) shake(t, amp, dec) frame(x, y, z, o) at(t) HOME     v: {x, y, z, r}
   W.light          key(t, v, dur, ease) set(a, b, fn) at(t)                                                v: {x, y, night, warm, R}
   W.curtain        key(t, c, dur, ease) set(a, b, fn) at(t)       c: 0 open ... 1 closed (drop curtain inside the arch)
   W.caption(i, o)  per-line caption options {hide: [a, b], y}; W.source(text, a, b)
   W.win(n)         scene window of line n (1-based): {A, Z};  W.kwOr(i, word, dflt) / W.kwq(i, word, dflt, div) safe keyword times
   W.TAIL / W.lt(t) the loop tail window [[D - 0.62, D]] and line-1 local time (the tail replays line 1's pre-roll)
   W.lp(t, hz) loop-safe phase; W.sw(t) swing; W.seg W.pulse W.hop W.kf W.spring W.bump W.clamp W.lerp W.E(ease)(u) W.mix(hexA, hexB, u)
   WORLD.extend(fn) film-only additions: fn(W, S, FILM, U) runs at the end of WORLD.create (film/props.js; engine/c/beats.js uses it too)
*/
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const EXT = [];
  function create(S) {
    const FILM = window.FILM || {}, CMP = FILM.compat || {}, OPEN0 = FILM.opening || {};
    const { el, svg, kf, spring, bump, clamp, lerp } = U;
    const E = n => U.ease(n);
    const D = S.D, B = S.B, L = S.L, N = L.length;
    const root = document.getElementById('root');
    const OX = 540, OY = 760, PERS = 1300, FLOOR = 1190;
    const OPEN = { x0: 84, y0: 186, x1: 996, y1: 1236, r: 196 };
    const TAU = Math.PI * 2;
    const seg = (t, a, b) => clamp((t - a) / (b - a));
    const pulse = (t, t0, d) => (t >= t0 ? Math.exp(-(t - t0) / d) : 0);
    const hop = (u, dur, h) => (u > 0 && u < dur ? h * 4 * (u / dur) * (1 - u / dur) : 0);
    const lp = (t, hz) => TAU * Math.max(1, Math.round(hz * D)) / D * t;
    const sw = t => { const k = Math.round(t / (B / 4)); return Math.abs(t - k * B / 4) < 1e-6 && k % 2 === 1 ? t + 0.025 : t; };
    const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
    const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const mix = (a, b, u) => { const p = hx(a), q = hx(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * clamp(u)).toString(16).padStart(2, '0')).join(''); };
    const f1 = v => (+v).toFixed(1), f2 = v => (+v).toFixed(2), f3 = v => (+v).toFixed(3);
    let uidN = 0;
    const uid = p => (p || 'u') + (++uidN);

    const C = {
      cream: '#F4E7CF', creamL: '#FBF4E6', kraft: '#C99E6B', kraftD: '#9E7646', terra: '#C65F3C', terraD: '#9A3F25',
      mustard: '#E2A63B', mustardD: '#B07A1E', teal: '#2F857F', tealD: '#1C5551', ink: '#1F2A44', night: '#26345A', nightD: '#131A2E',
      rose: '#E2806C', pink: '#E8707A', pinkL: '#F4B3AE', grey: '#B5AEA4', greyD: '#857E75', hair: '#4A2B20', skin: '#F6DCC0', skinD: '#E3B997',
      pant: '#2B3658', sky: '#F6E8C9', sage: '#9DBB9A', board: '#2D4A43', boardD: '#1F3631', chalk: '#F1EEDF', peach: '#EFC29A', peachD: '#D59C72',
      wall: '#EBD9B6', wallD: '#D9C29A', stage: '#1F4C4A',
    };
    Object.assign(C, FILM.palette || {});                   // FILM.palette: override any key (API.md §Palette)
    const W = { S, U, C, D, B, N, OX, OY, PERS, FLOOR, OPEN, el, svg, kf, spring, bump, clamp, lerp, E, seg, pulse, hop, lp, sw, mix, TAU, uid, rng: S.rng, hash };
    W._scene = 'world';
    W.FILM = FILM;
    W.win = n => ({ A: n <= 1 ? 0 : L[n - 1].t0 - 0.25, Z: n >= N ? D : L[n].t0 - 0.25 });
    // keyword time that never throws: S.kw(i, word) (i 0-based) or dflt (a number, or a 0..1 fraction of line i when frac is set)
    W.kwOr = (i, word, dflt, n) => { try { return S.kw(i, word, n); } catch (e) { return dflt; } };
    W.kwq = (i, word, dflt, div = 4) => S.q(W.kwOr(i, word, dflt), div);
    W.at = (i, u) => L[i].t0 + (L[i].t1 - L[i].t0) * u;     // a fraction u of line i (0-based) — the fallback when a keyword is missing
    W.TAIL = [[D - 0.62, D]];                                 // the loop tail: line 1's set shows again behind the rising curtain
    W.lt = t => (t >= D - 0.7 ? t - D : t);                   // line-1 local time: during the tail t - D (< 0) replays the pre-roll

    // ================================================================ paper textures + svg defs
    const TX = { p: U.tex(11), q: U.tex(23, { noise: 34, fibers: 220, fiberAlpha: 0.26 }), g1: U.tex(41, { blot: 10, noise: 20, fine: 40, fibers: 60 }), g2: U.tex(43, { blot: 10, noise: 20, fine: 40, fibers: 60 }), g3: U.tex(47, { blot: 10, noise: 20, fine: 40, fibers: 60 }) };
    W.TX = TX;
    const paper = (color, tx = 'p') => ({ background: `url(${TX[tx]}) 0 0/256px 256px, ${color}`, backgroundBlendMode: 'soft-light' });
    W.paper = paper;
    el('style', null, document.head, `.tx{mix-blend-mode:soft-light}#root *{box-sizing:border-box}`);
    svg(0, 0, root, `<defs>
      <pattern id="gr" patternUnits="userSpaceOnUse" width="256" height="256"><image href="${TX.p}" width="256" height="256"/></pattern>
      <pattern id="gr2" patternUnits="userSpaceOnUse" width="256" height="256"><image href="${TX.q}" width="256" height="256"/></pattern>
      <radialGradient id="hmGlow"><stop offset="0" stop-color="#FFE3D6" stop-opacity=".95"/><stop offset="1" stop-color="#FFB7A8" stop-opacity="0"/></radialGradient>
    </defs>`, { width: '0px', height: '0px' });
    const P = (d, fill, ex = '', tx = 'gr', op = 0.85) => `<g ${ex}><path d="${d}" fill="${fill}"/><path class="tx" d="${d}" fill="url(#${tx})" opacity="${op}"/></g>`;
    W.P = P;
    const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
    const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
    const rr = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`; };
    const cloud = (x, y, s) => `M${x} ${y}h${150 * s}a${28 * s} ${28 * s} 0 0 0 -${20 * s} -${40 * s}a${36 * s} ${36 * s} 0 0 0 -${58 * s} -${22 * s}a${42 * s} ${42 * s} 0 0 0 -${66 * s} ${16 * s}a${30 * s} ${30 * s} 0 0 0 -${6 * s} ${46 * s}Z`;
    // crescent: outer circle minus an offset circle (dx > 0 bites the right side)
    const crescent = (cx, cy, r, dx = 0.42, dy = -0.18) => { const R2 = r * 0.86, bx = cx + r * dx, by = cy + r * dy; return `${circ(cx, cy, r)}${circ(bx, by, R2)}`; };
    W.shape = { circ, ell, rr, heart: U.heart, star: U.star, deckle: U.deckle, scallops: U.scallops, arch: U.archPath, cloud, crescent };

    // ================================================================ stage structure + layers
    const layers = {}, layerList = [];
    // FILM.stage: the proscenium's colours and emblems (defaults = vox-mere)
    const ST = Object.assign({ bg: C.stage, drape: '#A9472A', fold: '#7E3019', valance: '#B5512F', frames: ['#F1DFC0', C.mustard, C.terra], trim: C.mustard,
      emblem: 'heart', crest: 'heart', emblemCol: C.terra, apron: C.kraft, apronD: C.kraftD, footlight: '#FFE7A6' }, FILM.stage || {});
    W.ST = ST;
    // emblem markup centred at (cx, cy), s = vox-mere heart scale: 'heart' | 'star' | 'moon' | 'sun' | 'note' | 'none' | (cx, cy, s) => svg
    const emblem = (kind, cx, cy, s, col = ST.emblemCol) => typeof kind === 'function' ? kind(cx, cy, s) : kind === 'heart' ? P(U.heart(cx, cy, s), col)
      : kind === 'star' ? P(U.star(cx, cy - s, 12 * s, 5.2 * s), col) : kind === 'moon' ? P(crescent(cx, cy - s, 10 * s), col).replace(/<path /g, '<path fill-rule="evenodd" ')
        : kind === 'sun' ? P(circ(cx, cy - s, 8 * s), col) + [...Array(8)].map((_, i) => { const a = i * TAU / 8; return P(circ(cx + 12 * s * Math.cos(a), cy - s + 12 * s * Math.sin(a), 2 * s), col); }).join('')
          : kind === 'note' ? P(`M${cx - 6 * s} ${cy + 6 * s}a${4 * s} ${3.2 * s} 0 1 0 ${8 * s} 0V${cy - 10 * s}l${8 * s} ${3 * s}v${-5 * s}l${-10 * s} ${-4 * s}V${cy + 6 * s}Z`, col) : '';
    const stageEl = el('div', { position: 'absolute', inset: '0px', overflow: 'hidden', ...paper(ST.bg, 'q') }, root);
    const inside = el('div', { position: 'absolute', inset: '0px', overflow: 'hidden' }, stageEl);
    function mkLayer(name, d, parent, lift) {
      const Lr = el('div', { position: 'absolute', left: '0px', top: '0px', width: '1080px', height: '1920px', transformOrigin: `${OX}px ${OY}px` }, parent);
      const inner = el('div', { position: 'absolute', inset: '0px' }, Lr);
      const o = { name, el: Lr, inner, d, lift, s: 1, tx: 0, ty: 0, r: 0, idx: layerList.length, nvis: 0, shown: true };
      layers[name] = o; layerList.push(o);
      return o;
    }
    [['sky', 900, 0], ['far', 760, 6], ['back', 600, 9], ['mid', 440, 11], ['set', 300, 13], ['act', 160, 15], ['near', 40, 17], ['front', -80, 20]]
      .forEach(([n, d, lift]) => mkLayer(n, d, inside, lift));
    const shadeEl = el('div', { position: 'absolute', inset: '0px', mixBlendMode: 'multiply', pointerEvents: 'none' }, inside);
    const warmEl = el('div', { position: 'absolute', inset: '0px', mixBlendMode: 'soft-light', pointerEvents: 'none' }, inside);
    const archL = mkLayer('arch', -220, stageEl, 0);
    const foreL = mkLayer('fore', -330, stageEl, 0);
    const nightEl = el('div', { position: 'absolute', inset: '0px', mixBlendMode: 'multiply', pointerEvents: 'none', background: '#5D6798', opacity: 0 }, stageEl);
    const hudEl = el('div', { position: 'absolute', inset: '0px' }, root);
    layers.hud = { name: 'hud', el: hudEl, inner: hudEl, d: null, lift: 0, s: 1, tx: 0, ty: 0, r: 0, hud: true, nvis: 0 };
    const capLayer = el('div', { position: 'absolute', inset: '0px' }, root);
    const grainEl = el('div', { position: 'absolute', inset: '0px', mixBlendMode: 'soft-light', opacity: 0.36, pointerEvents: 'none' }, root);
    el('div', { position: 'absolute', inset: '0px', pointerEvents: 'none', background: 'radial-gradient(120% 80% at 50% 42%, rgba(0,0,0,0) 55%, rgba(8,6,16,.40) 100%)' }, root);
    W.layers = layers;
    W.LAYER = Object.fromEntries(layerList.map(l => [l.name, l.d]));
    const proj = (Ly, x, y) => { if (Ly.hud) return [x, y]; const c = Math.cos(Ly.r), sn = Math.sin(Ly.r), ax = Ly.s * (x - OX), ay = Ly.s * (y - OY); return [OX + Ly.tx + c * ax - sn * ay, OY + Ly.ty + sn * ax + c * ay]; };
    const unproj = (Ly, X, Y) => { if (Ly.hud) return [X, Y]; const c = Math.cos(Ly.r), sn = Math.sin(Ly.r), bx = X - OX - Ly.tx, by = Y - OY - Ly.ty; return [OX + (c * bx + sn * by) / Ly.s, OY + (-sn * bx + c * by) / Ly.s]; };
    W.proj = (name, x, y) => proj(layers[name], x, y);         // layer point -> screen (valid inside S.frame after the camera update)
    W.unproj = (name, X, Y) => unproj(layers[name], X, Y);

    // ================================================================ keyed tracks (camera, light, curtain)
    function track(def) {
      const keys = [], adds = [], sets = [];
      let dirty = true;
      function prep() {
        keys.sort((p, q) => p.t - q.t || p.i - q.i);
        for (let i = 0; i < keys.length; i++) { const k = keys[i]; k.from = evalK(k.t, i); k.to = Object.assign({}, k.from); for (const f in k.v) if (f in def) k.to[f] = k.v[f]; }
        dirty = false;
      }
      function evalK(t, n) {
        let last = -1;
        for (let i = 0; i < n; i++) { if (keys[i].t <= t) last = i; else break; }
        if (last < 0) return Object.assign({}, def);
        const k = keys[last], e = E(k.ease)(clamp((t - k.t) / k.dur)), o = {};
        for (const f in def) o[f] = k.from[f] + (k.to[f] - k.from[f]) * e;
        return o;
      }
      const T = {
        keys, adds, sets, def,
        key(t, v, dur = 0.6, ease = 'power2.inOut') { keys.push({ t, v: typeof v === 'number' ? { c: v } : v, dur: Math.max(1e-3, dur), ease, scene: W._scene, i: keys.length }); dirty = true; return T; },
        add(a, b, fn) { adds.push({ a, b, fn, scene: W._scene }); return T; },
        set(a, b, fn) { sets.push({ a, b, fn, scene: W._scene }); return T; },
        base(t) { if (dirty) prep(); return evalK(t, keys.length); },
        at(t) {
          const st = T.base(t);
          for (const a of adds) if (t >= a.a && t <= a.b) { const o = a.fn(t) || {}; for (const f in o) if (f in st) st[f] += o[f]; }
          for (const s of sets) if (t >= s.a && t <= s.b) { let o = s.fn(t, st); if (typeof o === 'number') o = { c: o }; if (o) for (const f in o) if (f in st) st[f] = o[f]; }
          return st;
        },
        drop(scene) { for (const arr of [keys, adds, sets]) for (let i = arr.length - 1; i >= 0; i--) if (arr[i].scene === scene) arr.splice(i, 1); dirty = true; },
      };
      return T;
    }
    // ---------------- camera: x/y pan (stage px at depth 0), z dolly (+ = in), r roll (deg)
    const HOME = Object.assign({ x: 0, y: 0, z: 0, r: 0 }, OPEN0.cam || {});   // FILM.opening.cam: frame 0 = the last frame (the loop)
    const cam = track(HOME), shakes = [];
    cam.HOME = HOME;
    cam.shake = (t, amp = 8, dec = 0.25) => { shakes.push({ t, amp, dec, scene: W._scene }); return cam; };
    // camera that puts layer point (px, py) of depth d at screen (sx, sy) with dolly z
    cam.frame = (px, py, z = 0, o = {}) => {
      const d = o.d ?? 160, sx = o.sx ?? OX, sy = o.sy ?? OY;
      return { x: ((PERS + d) * (px - OX) - (PERS + d - z) * (sx - OX)) / PERS, y: ((PERS + d) * (py - OY) - (PERS + d - z) * (sy - OY)) / PERS, z, r: o.r ?? 0 };
    };
    const camAt = t => {
      const st = cam.at(t);
      let sh = 0;
      for (const k of shakes) if (t >= k.t && t < k.t + k.dec * 5) sh += k.amp * Math.exp(-(t - k.t) / k.dec);
      st.x += 7 * Math.sin(lp(t, 0.16) + 0.4) + sh * (Math.sin(TAU * 13 * t) + 0.6 * Math.sin(TAU * 21 * t + 1));
      st.y += 5 * Math.sin(lp(t, 0.27)) + sh * (Math.sin(TAU * 17 * t + 2) + 0.6 * Math.sin(TAU * 29 * t));
      st.r += 0.35 * Math.sin(lp(t, 0.12) + 1) + sh * 0.06 * Math.sin(TAU * 11 * t);
      return st;
    };
    cam.full = camAt;
    W.cam = cam;
    // ---------------- light: screen position of the key light, night 0..1, warm 0..1, R pool radius
    const light = track(Object.assign({ x: 250, y: 300, night: 0, warm: 0.55, R: 1150 }, OPEN0.light || {}));   // FILM.opening.light
    W.light = light;
    // ---------------- curtain (drop curtain inside the arch): 0 open, 1 closed. Frame 0 = CUR0 rising (loop: D arrives at CUR0 rising)
    const CUR0 = OPEN0.curtain ?? 0.42;                       // FILM.opening.curtain: how far closed frame 0 is (0 = open)
    const curtain = track({ c: CUR0 });
    curtain.CUR0 = CUR0;
    W.curtain = curtain;
    curtain.key(0, { c: 0 }, OPEN0.curtainRise ?? 0.8, 'power1.out');

    // ================================================================ the proscenium (arch layer) + drop curtain + apron
    {
      const { x0, y0, x1, y1, r } = OPEN;
      // drop curtain (slides down from behind the valance)
      const cw = x1 - x0 + 40, chh = y1 - y0 + 70;
      const scR = (xa, xb, y, rr0) => { const n = Math.max(1, Math.round((xa - xb) / (2 * rr0))), w = (xa - xb) / n; let d = ''; for (let i = 0; i < n; i++) d += `A${w / 2} ${rr0} 0 0 1 ${xa - (i + 1) * w} ${y}`; return d; };
      let folds = '';
      for (let i = 1; i < 12; i++) { const x = 20 + i * cw / 12; folds += `<path d="M${x} 0V${chh - 30}" stroke="${ST.fold}" stroke-width="${i % 2 ? 7 : 3}" opacity="${i % 2 ? 0.28 : 0.4}"/>`; }
      const curSvg = svg(cw, chh + 60, archL.inner, `
        ${P(`M0 0H${cw}V${chh - 24}${scR(cw, 0, chh - 24, 22)}Z`, ST.drape)}
        ${folds}
        <path d="${U.scallops(0, cw, chh - 24, 22, 1)}" fill="none" stroke="${ST.trim}" stroke-width="10" transform="translate(0 6)"/>
        <path d="M0 ${chh - 70}H${cw}" stroke="${ST.trim}" stroke-width="6" stroke-dasharray="2 14" stroke-linecap="round"/>
        <g transform="translate(${cw / 2} ${chh * 0.62})">${ST.emblem === 'none' ? '' : P(circ(0, 0, 74), C.mustard) + emblem(ST.emblem, 0, 4, 4.2)}${ST.emblem === 'none' ? '' : `<circle r="74" fill="none" stroke="${C.mustardD}" stroke-width="5" stroke-dasharray="2 10" stroke-linecap="round"/>`}</g>`,
        { left: (x0 - 20) + 'px', top: (y0 - 40) + 'px', filter: 'drop-shadow(0 14px 14px rgba(20,8,4,.5))' });
      archL.cur = curSvg; archL.curH = chh;
      const outer = 'M-200 -200H1280V1500H-200Z';
      const op = dx => U.archPath(x0 + dx, y0 + dx, x1 - dx, y1 + 40, r - dx);
      const drape = side => {
        const m = side < 0 ? (x => x) : (x => 1080 - x);
        return `M${m(x0 - 4)} ${y0}C${m(150)} ${y0} ${m(196)} ${y0 + 14} ${m(210)} ${y0 + 40}C${m(186)} ${y0 + 230} ${m(162)} ${y0 + 410} ${m(132)} ${y0 + 560}C${m(166)} ${y0 + 700} ${m(190)} ${y0 + 880} ${m(178)} ${y1}H${m(x0 - 4)}Z`;
      };
      const folds2 = side => [112, 146, 176].map((x, i) => { const m = side < 0 ? x : 1080 - x, s = side < 0 ? 1 : -1; return `<path d="M${m} ${y0 + 14 + i * 6}Q${m + s * (26 - i * 12)} ${y0 + 290} ${m - s * (18 - i * 4)} ${y0 + 560}Q${m + s * 8} ${y0 + 800} ${m} ${y1 - 4}" stroke="${ST.fold}" stroke-width="3" fill="none" opacity=".45"/>`; }).join('');
      const archSvg = svg(1080, 1920, archL.inner, `
        <g class="curL">${P(drape(-1), ST.drape)}${folds2(-1)}${P(`M${x0 + 34} ${y0 + 552}C${x0 + 54} ${y0 + 530} ${x0 + 100} ${y0 + 530} ${x0 + 110} ${y0 + 560}C${x0 + 100} ${y0 + 590} ${x0 + 54} ${y0 + 592} ${x0 + 34} ${y0 + 570}Z`, C.mustard)}</g>
        <g class="curR">${P(drape(1), ST.drape)}${folds2(1)}${P(`M${1080 - x0 - 34} ${y0 + 552}C${1080 - x0 - 54} ${y0 + 530} ${1080 - x0 - 100} ${y0 + 530} ${1080 - x0 - 110} ${y0 + 560}C${1080 - x0 - 100} ${y0 + 590} ${1080 - x0 - 54} ${y0 + 592} ${1080 - x0 - 34} ${y0 + 570}Z`, C.mustard)}</g>
        ${P(U.scallops(196, 884, y0 + 70, 22, 1) + `L884 ${y0 - 10}L196 ${y0 - 10}Z`, ST.valance)}
        <path d="${U.scallops(196, 884, y0 + 58, 22, 1)}" fill="none" stroke="${C.mustard}" stroke-width="4" stroke-dasharray="1 11" stroke-linecap="round" transform="translate(0 2)"/>
        <g style="filter:drop-shadow(0 10px 10px rgba(20,8,4,.5))">${P(outer + op(24), ST.frames[0]).replace(/<path /g, '<path fill-rule="evenodd" ')}</g>
        <g style="filter:drop-shadow(0 9px 9px rgba(20,8,4,.45))">${P(outer + op(12), ST.frames[1]).replace(/<path /g, '<path fill-rule="evenodd" ')}</g>
        <g style="filter:drop-shadow(0 12px 14px rgba(20,8,4,.5))">${P(outer + op(0), ST.frames[2]).replace(/<path /g, '<path fill-rule="evenodd" ')}</g>
        <path d="${U.archPath(x0 - 30, y0 - 30, x1 + 30, y1 + 64, r + 18)}" fill="none" stroke="${C.mustard}" stroke-width="9" stroke-dasharray="0 24" stroke-linecap="round"/>
        <g style="filter:drop-shadow(0 8px 8px rgba(20,8,4,.45))">
          ${P(`M30 ${y1 - 18}H1050V${y1 + 58}H30Z`, ST.apron)}<path d="M30 ${y1 + 8}H1050M30 ${y1 + 34}H1050" stroke="${ST.apronD}" stroke-width="2.5" opacity=".7"/>
          ${P(U.scallops(30, 1050, y1 + 56, 18, 1) + `L1050 ${y1 + 48}L30 ${y1 + 48}Z`, C.mustard)}
        </g>
        <g class="foot">${[...Array(9)].map((_, i) => `<path d="M${150 + i * 97 - 16} ${y1 - 18}a16 13 0 0 1 32 0Z" fill="${ST.footlight}"/>`).join('')}</g>`);
      archL.curL = archSvg.querySelector('.curL'); archL.curR = archSvg.querySelector('.curR');
      // crest: heart medallion on the arch top
      const crest = svg(200, 200, archL.inner, ST.crest === 'none' ? '<g class="cr"></g>' : `<g class="cr" style="transform-origin:100px 100px">
          ${P(circ(100, 100, 64), C.mustard)}${[...Array(16)].map((_, i) => `<path d="M100 100L${100 + 60 * Math.cos(i * Math.PI / 8 - 0.09)} ${100 + 60 * Math.sin(i * Math.PI / 8 - 0.09)}L${100 + 60 * Math.cos(i * Math.PI / 8 + 0.09)} ${100 + 60 * Math.sin(i * Math.PI / 8 + 0.09)}Z" fill="#F4C766"/>`).join('')}
          ${P(circ(100, 100, 40), C.creamL)}${emblem(ST.crest, 100, 104, 2.3)}
          <circle cx="100" cy="100" r="64" fill="none" stroke="${C.mustardD}" stroke-width="6"/></g>`, { left: '440px', top: (y0 - 176) + 'px', filter: 'drop-shadow(0 8px 8px rgba(20,8,4,.45))' });
      archL.crest = crest.querySelector('.cr');
    }
    // ---------------- fore layer: bushes on the apron corners, hanging stars, a row of paper audience heads
    const foreStars = [];
    const FO = Object.assign({ bushes: true, stars: true, audience: true }, FILM.fore || {});     // FILM.fore: switch the decorations off
    foreL.aud = [];
    {
      if (FO.bushes) svg(1080, 1920, foreL.inner, `<g transform="translate(0 1300) scale(.84) translate(0 -1300)">
        ${P('M30 1300C20 1200 70 1140 130 1160C150 1100 230 1096 256 1150C296 1130 340 1170 330 1220C370 1230 382 1280 362 1300Z', C.tealD)}
        ${P('M50 1300C54 1230 100 1200 150 1216C180 1170 240 1180 252 1224C290 1220 310 1260 296 1300Z', C.teal)}
        ${P(U.star(186, 1188, 15, 6), C.mustard)}</g><g transform="translate(1080 1300) scale(.84) translate(-1080 -1300)">
        ${P('M1050 1300C1060 1200 1010 1130 950 1152C926 1100 850 1100 828 1150C790 1140 750 1180 762 1224C726 1236 714 1280 734 1300Z', C.tealD)}
        ${P('M1030 1300C1026 1234 980 1206 932 1222C906 1180 846 1186 834 1230C798 1226 780 1262 794 1300Z', C.teal)}
        ${P(U.star(880, 1176, 13, 5), C.creamL)}</g>`, { filter: 'drop-shadow(0 -6px 10px rgba(8,10,20,.45))' });
      if (FO.stars) [[150, 250, 20], [944, 300, 17]].forEach(([x, y, R], i) => {
        const g = svg(1080, 1920, foreL.inner, `<g><line x1="${x}" y1="${y - 320}" x2="${x}" y2="${y - R}" stroke="${C.creamL}" stroke-width="2"/>${P(U.star(x, y, R, R * 0.45), C.mustard)}</g>`, { filter: 'blur(1.2px) drop-shadow(0 8px 8px rgba(8,10,20,.45))' });
        foreStars.push({ g: g.firstChild, x, y: y - 320, ph: i * 2.1 });
      });
      let heads = '';
      const r = S.rng(808);
      if (FO.audience)
        for (let i = 0; i < 11; i++) {
        const x = -20 + i * 112 + (r() - 0.5) * 30, y = 1790 + (i % 2) * 26 + r() * 14, s = 0.9 + r() * 0.25;
        heads += `<g class="aud" data-p="${(r() * 6.28).toFixed(2)}" data-x="${x.toFixed(0)}" data-y="${y.toFixed(0)}">${P(`M${x - 70 * s} ${y + 140}C${x - 70 * s} ${y + 60 * s} ${x - 40 * s} ${y + 44 * s} ${x} ${y + 44 * s}C${x + 40 * s} ${y + 44 * s} ${x + 70 * s} ${y + 60 * s} ${x + 70 * s} ${y + 140}Z`, '#17233A')}${P(circ(x, y, 40 * s), '#1B2A44')}</g>`;
      }
      if (FO.audience) foreL.aud = [...svg(1080, 1920, foreL.inner, heads).querySelectorAll('.aud')];
    }
    // ---------------- base backdrop (always behind every scene; idle lines show it). FILM.backdrop: {kind: 'sunburst' (default, vox-mere:
    //   warm paper with a slow sunburst + 3 paper clouds) | 'plain' (flat paper) | 'none', sky, rays: [a, b], n, cx, cy, spin (Hz, loop-safe),
    //   clouds: true | false | [[x, y, s, fill], ...]} or {svg: W => markup (1080x1920, sky layer)}
    {
      const BD = Object.assign({ kind: 'sunburst', sky: C.sky, rays: ['#F7E7C4', '#F1D9A6'], n: 28, cx: 540, cy: 640, spin: 0.02, clouds: true }, FILM.backdrop || {});
      const cl = BD.clouds === true ? [[140, 520, 1.3, '#EFC9A4'], [700, 360, 1.05, '#EFC9A4'], [660, 880, 0.9, '#F2D3B3']] : (BD.clouds || []);
      let rays = '';
      const Nr = BD.n, cx = BD.cx, cy = BD.cy;
      if (BD.kind === 'sunburst') for (let i = 0; i < Nr; i++) { const a0 = i / Nr * TAU, a1 = (i + 1) / Nr * TAU, R = 1500; rays += `<path d="M${cx} ${cy}L${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)}L${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)}Z" fill="${i % 2 ? BD.rays[0] : BD.rays[1]}"/>`; }
      const mk = typeof BD.svg === 'function' ? BD.svg(W) : BD.kind === 'none' ? '' : `<rect x="-400" y="-200" width="1880" height="1800" fill="${BD.sky}"/>
        ${BD.kind === 'sunburst' ? `<g class="rays" style="transform-origin:${cx}px ${cy}px">${rays}</g>` : ''}
        <rect class="tx" x="-400" y="-200" width="1880" height="1800" fill="url(#gr2)" opacity=".9"/>
        ${cl.map(([x, y, sc, f]) => P(cloud(x, y, sc), f || '#EFC9A4')).join('')}`;
      const g = svg(1080, 1920, layers.sky.inner, mk);
      layers.sky.base = g; layers.sky.rays = g.querySelector('.rays'); layers.sky.spin = BD.spin;
    }

    // ================================================================ items
    const items = [];
    const EN_DUR = { pop: 0.36, drop: 0.55, slideL: 0.5, slideR: 0.5, rise: 0.5, grow: 0.32, flip: 0.3, fade: 0.25, none: 0 };
    const EX_DUR = { fold: 0.3, lift: 0.45, slideL: 0.45, slideR: 0.45, sink: 0.4, shrink: 0.25, flip: 0.25, fade: 0.25, none: 0 };
    W.add = spec => {
      const Ld = layers[spec.layer || 'act'];
      if (!Ld) throw new Error('unknown layer ' + spec.layer);
      const w = spec.w ?? 1080, h = spec.h ?? 1920, ax = spec.ax ?? w / 2, ay = spec.ay ?? h, x = spec.x ?? ax, y = spec.y ?? ay;
      const wrap = el('div', { position: 'absolute', left: (x - ax) + 'px', top: (y - ay) + 'px', width: w + 'px', height: h + 'px', transformOrigin: `${ax}px ${ay}px`, display: 'none' }, Ld.inner);
      if (spec.z != null) wrap.style.zIndex = spec.z;
      let g = null;
      if (typeof spec.svg === 'string') g = svg(w, h, wrap, spec.svg);
      else if (spec.el) { wrap.appendChild(spec.el); g = spec.el; }
      else if (spec.html != null) { wrap.innerHTML = spec.html; g = wrap; }
      const en = spec.enter ? Object.assign({ type: 'pop' }, spec.enter) : null, ex = spec.exit ? Object.assign({ type: 'fold' }, spec.exit) : null;
      if (en && en.dur == null) en.dur = EN_DUR[en.type] ?? 0.4;
      if (ex && ex.dur == null) ex.dur = EX_DUR[ex.type] ?? 0.3;
      const it = {
        spec, wrap, g, layer: Ld, scene: W._scene, name: spec.name || '', x, y, w, h, ax, ay, en, ex, s0: CMP.ignoreS ? 1 : (spec.s ?? 1),
        a: spec.a ?? (en ? en.t : 0), b: spec.b ?? (ex ? ex.t + ex.dur : D + 1), also: spec.also || [],
        q: s => (g || wrap).querySelector(s), qa: s => [...(g || wrap).querySelectorAll(s)], shown: false, err: false, _tf: '', _op: '',
      };
      items.push(it);
      return it;
    };
    W.items = items;
    W.dropScene = name => {
      for (let i = items.length - 1; i >= 0; i--) if (items[i].scene === name) { items[i].wrap.remove(); items.splice(i, 1); }
      cam.drop(name); light.drop(name); curtain.drop(name);
      for (let i = shakes.length - 1; i >= 0; i--) if (shakes[i].scene === name) shakes.splice(i, 1);
    };
    function runItem(it, t) {
      const inMain = t >= it.a && t <= it.b;
      let vis = inMain || it.also.some(w => t >= w[0] && t <= w[1]);
      if (vis && inMain && it.en && it.en.type !== 'none' && t < it.en.t) vis = it.also.some(w => t >= w[0] && t <= w[1]);
      if (vis && inMain && it.ex && t > it.ex.t + it.ex.dur) vis = it.also.some(w => t >= w[0] && t <= w[1]);
      if (!vis) { if (it.shown) { it.wrap.style.display = 'none'; it.shown = false; } return false; }
      if (!it.shown) { it.wrap.style.display = 'block'; it.shown = true; }
      it.dx = 0; it.dy = 0; it.r = 0; it.rx = 0; it.ry = 0; it.s = it.s0; it.sx = 1; it.sy = 1; it.o = 1; it._posed = false;
      if (it.spec.update && !it.err) {
        try { it.spec.update(t, it); } catch (e) { it.err = true; console.error(`[${it.scene}] item "${it.name}" update failed: ` + (e && e.stack || e)); }
      }
      if (it.pose && !it._posed) it.pose({});
      const en = it.en, ex = it.ex;
      if (inMain && en && en.type !== 'none' && t < en.t + en.dur + 0.4) {
        const u = clamp((t - en.t) / en.dur);
        switch (en.type) {
          case 'pop': it.rx += kf(t, [[en.t, 88], [en.t + en.dur * 0.56, -7, 'power2.in'], [en.t + en.dur, 0, 'power2.out']]); break;
          case 'drop': it.dy += -1100 * (1 - E('back.out(1.3)')(u)); break;
          case 'slideL': it.dx += -1300 * (1 - E('power3.out')(u)); break;
          case 'slideR': it.dx += 1300 * (1 - E('power3.out')(u)); break;
          case 'rise': it.dy += 900 * (1 - E('power3.out')(u)); break;
          case 'grow': it.s *= Math.max(0.001, E('back.out(2.2)')(u)); break;
          case 'flip': it.ry += 90 * (1 - E('back.out(1.6)')(u)); break;
          case 'fade': it.o *= u; break;
        }
      }
      if (inMain && ex && ex.type !== 'none' && t > ex.t) {
        const u = clamp((t - ex.t) / ex.dur);
        switch (ex.type) {
          case 'fold': it.rx += 90 * E('power2.in')(u); break;
          case 'lift': it.dy += -1200 * E('power2.in')(u); break;
          case 'slideL': it.dx += -1300 * E('power2.in')(u); break;
          case 'slideR': it.dx += 1300 * E('power2.in')(u); break;
          case 'sink': it.dy += 900 * E('power2.in')(u); break;
          case 'shrink': it.s *= Math.max(0.001, 1 - E('back.in(1.8)')(u)); break;
          case 'flip': it.ry += 90 * E('power2.in')(u); break;
          case 'fade': it.o *= 1 - u; break;
        }
      }
      let tf = '';
      if (it.dx || it.dy) tf += `translate(${f1(it.dx)}px,${f1(it.dy)}px) `;
      if (it.rx || it.ry) tf += `perspective(1500px) ${it.rx ? `rotateX(${f2(it.rx)}deg) ` : ''}${it.ry ? `rotateY(${f2(it.ry)}deg) ` : ''}`;
      if (it.r) tf += `rotate(${f2(it.r)}deg) `;
      if (it.s !== 1 || it.sx !== 1 || it.sy !== 1) tf += `scale(${f3(it.s * it.sx)},${f3(it.s * it.sy)})`;
      if (tf !== it._tf) { it.wrap.style.transform = tf; it._tf = tf; }
      const op = it.o >= 0.999 ? '' : f3(Math.max(0, it.o));
      if (op !== it._op) { it.wrap.style.opacity = op; it._op = op; }
      return true;
    }

    // ================================================================ draw library (svg strings)
    const heartMeter = (s = 2.4, o = {}) => {
      const id = uid('hm'), d = U.heart(0, 0, s);
      return `<g class="hm" data-s="${s}">
        <circle class="hmGlow" r="${22 * s}" fill="url(#hmGlow)" opacity="0"/>
        <g class="hmBody">
          <clipPath id="${id}"><path d="${d}"/></clipPath>
          <path class="hmBase" d="${d}" fill="${o.base || C.grey}"/>
          <g clip-path="url(#${id})"><rect class="hmFill" x="${-16 * s}" y="${9 * s}" width="${32 * s}" height="${22 * s}" fill="${C.pink}"/>
            <path class="hmEdge" d="M${-16 * s} 0H${16 * s}" stroke="${C.creamL}" stroke-width="${0.8 * s}" stroke-dasharray="${1.2 * s} ${1.4 * s}" opacity="0"/></g>
          <path class="tx" d="${d}" fill="url(#gr)" opacity=".85"/>
          <path d="${U.heart(0, 0.4 * s, s * 0.82)}" fill="none" stroke="${C.creamL}" stroke-width="${0.45 * s}" stroke-dasharray="${0.9 * s} ${1.1 * s}" stroke-linecap="round" opacity=".8"/>
          <path d="M${-8 * s} ${-7.5 * s}Q${-10.5 * s} ${-4 * s} ${-9 * s} ${-1.5 * s}" stroke="#fff" stroke-width="${0.9 * s}" fill="none" stroke-linecap="round" opacity=".55"/>
        </g></g>`;
    };
    // W.heart(g, {fill 0..1, grey 0..1 (desaturate the pink), wilt 0..1 (droop), glow 0..1, beat 0..1 (scale pulse)})
    W.heart = (g, o = {}) => {
      if (!g) return;
      const hm = g.classList && g.classList.contains('hm') ? g : g.querySelector('.hm');
      if (!hm) return;
      const s = +hm.dataset.s, fill = clamp(o.fill ?? 0), grey = clamp(o.grey ?? 0), wilt = clamp(o.wilt ?? 0), glow = clamp(o.glow ?? 0), beat = o.beat || 0;
      const top = 9 * s - 21.5 * s * fill;
      const k = hm._k || (hm._k = { f: hm.querySelector('.hmFill'), e: hm.querySelector('.hmEdge'), b: hm.querySelector('.hmBody'), g: hm.querySelector('.hmGlow'), base: hm.querySelector('.hmBase') });
      k.f.setAttribute('y', f1(top)); k.f.setAttribute('fill', mix(C.pink, '#9C958B', grey));
      k.e.setAttribute('transform', `translate(0 ${f1(top)})`); k.e.setAttribute('opacity', fill > 0.02 && fill < 0.98 ? 0.9 : 0);
      k.base.setAttribute('fill', mix(C.grey, '#9F988E', wilt));
      const sc = 1 + 0.12 * beat;
      k.b.setAttribute('transform', `translate(0 ${f1(4 * s * wilt)}) rotate(${f1(16 * wilt)}) scale(${f3(sc * (1 - 0.06 * wilt))},${f3(sc * (1 - 0.2 * wilt))})`);
      k.g.setAttribute('opacity', f2(glow));
    };
    const tallyMarkup = (x, y, n, o = {}) => {
      const s = o.size || 60, col = o.color || C.chalk, gap = o.gap ?? s * 1.25, lw = o.lw || s * 0.1;
      const strokes = [[0.08, 0.12, 0.92, 0.12], [0.5, 0.12, 0.5, 0.92], [0.5, 0.5, 0.84, 0.5], [0.2, 0.48, 0.2, 0.92], [0.02, 0.92, 0.98, 0.92]];
      let out = `<g class="tally" transform="translate(${x} ${y})">`;
      for (let i = 0; i < n; i++) {
        const gi = Math.floor(i / 5), [a, b, c, d] = strokes[i % 5], ox = gi * gap, j = (hash(i, 7) - 0.5) * s * 0.05;
        const p = `M${f1(ox + a * s)} ${f1(b * s + j)}L${f1(ox + c * s)} ${f1(d * s - j)}`;
        out += `<g class="ts"><path d="${p}" pathLength="1" stroke="${col}" stroke-width="${lw}" stroke-linecap="round" fill="none" opacity=".92"/><path d="${p}" pathLength="1" stroke="${col}" stroke-width="${lw * 0.45}" stroke-linecap="round" fill="none" opacity=".5" transform="translate(${f1(lw * 0.35)} ${f1(-lw * 0.3)})"/></g>`;
      }
      return out + '</g>';
    };
    // reveal n (float) strokes of a tally group: whole strokes are drawn, the next one is drawn partway
    W.tally = (g, n) => {
      const ts = g._ts || (g._ts = [...g.querySelectorAll('.ts')].map(s => [...s.querySelectorAll('path')]));
      ts.forEach((ps, i) => { const p = clamp(n - i); const v = p <= 0 ? 'hidden' : 'visible'; ps.forEach(q => { q.style.visibility = v; q.style.strokeDasharray = '1 1'; q.style.strokeDashoffset = f3(1 - p); }); });
    };
    const D_ = {};
    D_.heartMeter = heartMeter;
    D_.tally = tallyMarkup;
    D_.heart = (cx, cy, s, fill = C.terra, ex = '') => P(U.heart(cx, cy, s), fill, ex);
    D_.star = (cx, cy, R, fill = C.mustard, ex = '') => P(U.star(cx, cy, R, R * 0.45), fill, ex);
    D_.cloud = (x, y, s, fill = '#F2D3B3', ex = '') => P(cloud(x, y, s), fill, ex);
    D_.sun = (cx, cy, r = 70) => `${[...Array(14)].map((_, i) => { const a = i * TAU / 14; return `<path d="M${cx} ${cy}L${f1(cx + r * 1.55 * Math.cos(a - 0.09))} ${f1(cy + r * 1.55 * Math.sin(a - 0.09))}L${f1(cx + r * 1.55 * Math.cos(a + 0.09))} ${f1(cy + r * 1.55 * Math.sin(a + 0.09))}Z" fill="${C.mustard}"/>`; }).join('')}${P(circ(cx, cy, r), '#F4C24E')}${P(circ(cx, cy, r * 0.6), C.terra)}`;
    D_.moon = (cx, cy, r = 60) => `<g>${P(crescent(cx, cy, r), C.creamL, 'fill-rule="evenodd"').replace(/<path /g, '<path fill-rule="evenodd" ')}</g>`;
    D_.tree = (x, y, s = 1, col = C.teal, colD = C.tealD) => `${P(rr(x - 9 * s, y - 120 * s, 18 * s, 120 * s, 6 * s), C.kraftD)}${P(circ(x, y - 170 * s, 70 * s), colD)}${P(circ(x - 26 * s, y - 150 * s, 46 * s), col)}${P(circ(x + 30 * s, y - 186 * s, 40 * s), col)}`;
    D_.house = (x, y, w, h, o = {}) => {   // x,y = bottom-left
      const wall = o.wall || C.cream, roof = o.roof || C.terra, win = o.win || C.ink;
      let ws = '';
      const cols = Math.max(1, Math.round(w / 70)), rows = Math.max(1, Math.round((h - 40) / 80));
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const wx = x + (c + 0.5) * w / cols - 15, wy = y - h + 26 + r * 80; ws += `<rect class="win" x="${f1(wx)}" y="${f1(wy)}" width="30" height="38" rx="4" fill="${win}"/>`; }
      const rf = o.flat ? P(rr(x - 8, y - h - 18, w + 16, 22, 4), roof) : P(`M${x - 14} ${y - h + 4}L${x + w / 2} ${y - h - w * 0.42}L${x + w + 14} ${y - h + 4}Z`, roof);
      return `${P(`M${x} ${y}V${y - h}H${x + w}V${y}Z`, wall)}${rf}${ws}`;
    };
    D_.flower = (x, y, s = 1, col = C.rose) => `<path d="M${x} ${y}Q${x - 4 * s} ${y - 30 * s} ${x} ${y - 56 * s}" stroke="${C.tealD}" stroke-width="${5 * s}" fill="none"/>${P(`M${x} ${y - 30 * s}C${x + 20 * s} ${y - 44 * s} ${x + 30 * s} ${y - 30 * s} ${x} ${y - 24 * s}Z`, C.teal)}${[0, 1, 2, 3, 4].map(i => P(circ(x + 11 * s * Math.cos(i * TAU / 5), y - 60 * s + 11 * s * Math.sin(i * TAU / 5), 9 * s), col)).join('')}${P(circ(x, y - 60 * s, 7 * s), C.mustard)}`;
    D_.grass = (x0, x1, y, col = C.teal, h = 40) => { let d = `M${x0} ${y}`; for (let x = x0; x < x1; x += 26) d += `L${x + 8} ${y - h * (0.6 + 0.4 * hash(x, 3))}L${x + 13} ${y - 6}L${x + 19} ${y - h * (0.5 + 0.5 * hash(x, 5))}L${x + 26} ${y}`; return P(d + `V${y + 30}H${x0}Z`, col); };
    D_.lamp = (x, y, h = 420) => `${P(rr(x - 7, y - h, 14, h, 5), C.ink)}${P(`M${x - 34} ${y - h + 6}L${x - 22} ${y - h - 50}H${x + 22}L${x + 34} ${y - h + 6}Z`, C.ink)}<path class="lampGlass" d="M${x - 24} ${y - h}L${x - 16} ${y - h - 40}H${x + 16}L${x + 24} ${y - h}Z" fill="#F6D27A"/>${P(rr(x - 26, y - 14, 52, 14, 4), C.ink)}`;
    D_.window = (x, y, w, h, o = {}) => `<rect class="wsky" x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.sky || '#BFE0D6'}"/>${o.inner || ''}<path d="M${x} ${y}h${w}v${h}h${-w}Z M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}" fill="none" stroke="${C.kraft}" stroke-width="14"/><path d="M${x - 10} ${y + h + 4}h${w + 20}" stroke="${C.kraftD}" stroke-width="12" stroke-linecap="round"/>`;
    D_.clock = (cx, cy, r = 56) => `${P(circ(cx, cy, r + 10), C.kraft)}${P(circ(cx, cy, r), C.creamL)}${[...Array(12)].map((_, i) => `<circle cx="${f1(cx + r * 0.78 * Math.cos(i * TAU / 12))}" cy="${f1(cy + r * 0.78 * Math.sin(i * TAU / 12))}" r="${i % 3 ? 2.5 : 4.5}" fill="${C.ink}"/>`).join('')}<path class="hh" d="M${cx} ${cy}V${cy - r * 0.45}" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/><path class="mh" d="M${cx} ${cy}V${cy - r * 0.72}" stroke="${C.terra}" stroke-width="5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="6" fill="${C.mustardD}"/>`;
    D_.blackboard = (x, y, w, h) => `${P(rr(x - 22, y - 22, w + 44, h + 44, 10), C.kraftD)}${P(rr(x - 12, y - 12, w + 24, h + 24, 6), C.kraft)}${P(`M${x} ${y}h${w}v${h}h${-w}Z`, C.board, '', 'gr2', 0.95)}<path d="M${x + 30} ${y + h - 40}q${w * 0.2} -18 ${w * 0.42} 4" stroke="${C.chalk}" stroke-width="8" opacity=".12" fill="none" stroke-linecap="round"/>${P(rr(x - 30, y + h + 16, w + 60, 18, 6), C.kraftD)}${P(rr(x + w * 0.72, y + h + 2, 70, 20, 4), C.mustard)}<rect x="${x + 70}" y="${y + h + 8}" width="34" height="9" rx="4" fill="${C.chalk}"/>`;
    D_.desk = (x, y, w, o = {}) => `${P(rr(x, y, w, 26, 6), o.top || C.kraft)}${P(`M${x + 8} ${y + 22}H${x + w - 8}V${y + (o.h || 110)}H${x + 8}Z`, o.front || C.kraftD)}<path d="M${x + 8} ${y + 40}H${x + w - 8}" stroke="${C.kraft}" stroke-width="3" stroke-dasharray="3 9" opacity=".6"/>`;
    D_.bench = (x, y, w) => `${P(rr(x, y - 70, w, 16, 5), C.kraft)}${P(rr(x, y - 40, w, 18, 5), C.kraft)}${P(rr(x + 16, y - 40, 12, 40, 3), C.kraftD)}${P(rr(x + w - 28, y - 40, 12, 40, 3), C.kraftD)}`;
    D_.busStop = (x, y) => {   // x,y = bottom-left of the shelter; sign post to the left
      return `${P(rr(x - 60, y - 360, 12, 360, 5), C.ink)}${P(circ(x - 54, y - 360, 46), C.teal)}${P(circ(x - 54, y - 360, 34), C.creamL)}
        ${P(rr(x - 76, y - 378, 44, 28, 7), C.terra)}<circle cx="${x - 66}" cy="${y - 346}" r="5" fill="${C.ink}"/><circle cx="${x - 42}" cy="${y - 346}" r="5" fill="${C.ink}"/><rect x="${x - 70}" y="${y - 374}" width="32" height="10" rx="2" fill="${C.creamL}" opacity=".9"/>
        ${P(rr(x, y - 300, 14, 300, 4), C.kraftD)}${P(rr(x + 296, y - 300, 14, 300, 4), C.kraftD)}
        ${P(`M${x + 14} ${y - 286}H${x + 296}V${y - 120}H${x + 14}Z`, '#CFE4DA')}<path d="M${x + 40} ${y - 270}L${x + 110} ${y - 140}M${x + 70} ${y - 270}L${x + 130} ${y - 160}" stroke="#fff" stroke-width="8" opacity=".5"/>
        ${P(`M${x - 24} ${y - 300}H${x + 334}V${y - 330}H${x - 24}Z`, C.teal)}${P(U.scallops(x - 24, x + 334, y - 300, 15, 1) + `L${x + 334} ${y - 306}L${x - 24} ${y - 306}Z`, C.tealD)}
        ${D_.bench(x + 40, y - 10, 230)}`;
    };
    D_.card = (w = 200, h = 260, o = {}) => {   // portrait card at 0,0 (top-left): face bust + label strip
      const r = S.rng(o.seed || 5), id = uid('cd');
      const hairs = ['#4A2B20', '#2E2A3A', '#6B3F2A', '#3A2E2A'], bgs = ['#F6D9A8', '#BFE0D6', '#F2C3B3', '#E8E0C4'];
      const hc = o.hair || hairs[Math.floor(r() * hairs.length)], bg = o.bg || bgs[Math.floor(r() * bgs.length)];
      const cx = w / 2, cy = h * 0.4, R = w * 0.3;
      return `${P(rr(0, 0, w, h, 14), C.creamL, '', 'gr2')}<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${R + 6}"/></clipPath>
        <circle cx="${cx}" cy="${cy}" r="${R + 10}" fill="#fff"/>
        <g clip-path="url(#${id})"><rect x="0" y="0" width="${w}" height="${h}" fill="${bg}"/>
          ${P(`M${cx - R} ${cy - R * 0.1}C${cx - R * 1.1} ${cy - R * 1.2} ${cx + R * 1.1} ${cy - R * 1.2} ${cx + R} ${cy - R * 0.1}L${cx + R * 1.05} ${cy + R * 1.1}H${cx - R * 1.05}Z`, hc)}
          ${P(ell(cx, cy + R * 1.25, R * 0.95, R * 0.6), o.shirt || C.mustard)}${P(circ(cx, cy, R * 0.55), C.skin)}
          ${P(`M${cx - R * 0.58} ${cy - R * 0.05}C${cx - R * 0.6} ${cy - R * 0.62} ${cx + R * 0.6} ${cy - R * 0.62} ${cx + R * 0.58} ${cy - R * 0.05}C${cx + R * 0.3} ${cy - R * 0.32} ${cx - R * 0.3} ${cy - R * 0.32} ${cx - R * 0.58} ${cy - R * 0.05}Z`, hc)}
          <circle cx="${cx - R * 0.2}" cy="${cy + R * 0.05}" r="${R * 0.06}" fill="${C.ink}"/><circle cx="${cx + R * 0.2}" cy="${cy + R * 0.05}" r="${R * 0.06}" fill="${C.ink}"/>
          <path d="M${cx - R * 0.14} ${cy + R * 0.26}Q${cx} ${cy + R * 0.36} ${cx + R * 0.14} ${cy + R * 0.26}" stroke="${C.ink}" stroke-width="${R * 0.05}" fill="none" stroke-linecap="round"/>
          <circle cx="${cx - R * 0.33}" cy="${cy + R * 0.2}" r="${R * 0.09}" fill="${C.rose}" opacity=".5"/><circle cx="${cx + R * 0.33}" cy="${cy + R * 0.2}" r="${R * 0.09}" fill="${C.rose}" opacity=".5"/></g>
        <rect x="8" y="8" width="${w - 16}" height="${h - 16}" rx="10" fill="none" stroke="${C.kraft}" stroke-width="2" stroke-dasharray="3 5" opacity=".7"/>
        ${P(rr(w * 0.12, h * 0.76, w * 0.76, h * 0.16, 8), o.band || C.kraft)}`;
    };
    D_.balloon = (cx, cy, s = 1, col = C.pink) => `<path class="str" d="M${cx} ${cy + 10 * s}Q${cx - 8 * s} ${cy + 40 * s} ${cx} ${cy + 80 * s}" stroke="${C.ink}" stroke-width="${1.6 * s}" fill="none" opacity=".7"/>${P(U.heart(cx, cy, s * 2), col)}<path d="M${cx - 2 * s} ${cy + 9 * s}l${2 * s} ${4 * s}l${2 * s} ${-4 * s}Z" fill="${col}"/><path d="M${cx - 15 * s} ${cy - 15 * s}q${-5 * s} ${7 * s} ${-2 * s} ${13 * s}" stroke="#fff" stroke-width="${2.2 * s}" fill="none" opacity=".6" stroke-linecap="round"/>`;
    D_.thought = (w, h, fill = C.creamL) => {   // cloud balloon in a w x h box at 0,0, tail bubbles toward bottom-left
      let bumps = '';
      const n = Math.max(6, Math.round((w + h) / 70));
      for (let i = 0; i < n; i++) { const a = i / n * TAU, rx = w * 0.42, ry = h * 0.36; bumps += circ(w / 2 + rx * Math.cos(a), h * 0.44 + ry * Math.sin(a), Math.min(w, h) * 0.2); }
      return `<g style="filter:drop-shadow(0 6px 6px rgba(30,20,10,.3))">${P(bumps + ell(w / 2, h * 0.44, w * 0.42, h * 0.36), fill)}${P(circ(w * 0.2, h * 0.9, h * 0.07), fill)}${P(circ(w * 0.1, h * 1.02, h * 0.045), fill)}</g>`;
    };
    D_.speech = (w, h, o = {}) => `<g style="filter:drop-shadow(0 6px 6px rgba(30,20,10,.3))">${P(rr(0, 0, w, h, Math.min(h / 2, 40)) + `M${w * (o.tail ?? 0.3) - 18} ${h - 2}L${w * (o.tail ?? 0.3) - 26} ${h + 36}L${w * (o.tail ?? 0.3) + 16} ${h - 2}Z`, o.fill || C.creamL)}</g>`;
    D_.zipper = (x, y, w) => { let s = `<path d="M${x} ${y}H${x + w}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`; for (let k = x + 10; k < x + w - 4; k += 14) s += `<path d="M${k} ${y - 9}V${y + 9}" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>`; return s + P(rr(x + w - 6, y - 12, 18, 24, 5), C.mustard); };
    D_.calendar = (w, h, o = {}) => {   // pad of pages at 0,0; pages have class 'pg' (top page last)
      let pages = '';
      const n = o.pages || 4;
      for (let i = 0; i < n; i++) pages += `<g class="pg" style="transform-origin:${w / 2}px 34px">${P(rr(8, 34, w - 16, h - 40, 8), C.creamL, '', 'gr2')}${P(rr(8, 34, w - 16, h * 0.2, 8), C.terra)}${[...Array(12)].map((_, k) => `<rect x="${24 + (k % 4) * (w - 48) / 4 + 6}" y="${34 + h * 0.28 + Math.floor(k / 4) * (h * 0.17)}" width="${(w - 48) / 4 - 12}" height="${h * 0.12}" rx="4" fill="${C.cream}"/>`).join('')}</g>`;
      return `${P(rr(0, 20, w, h - 14, 12), C.kraftD)}${pages}${[...Array(5)].map((_, k) => `<rect x="${w * (0.18 + k * 0.16) - 5}" y="18" width="10" height="34" rx="5" fill="${C.ink}"/>`).join('')}`;
    };
    D_.sparkle = (cx, cy, r = 14, fill = C.mustard) => `<path d="M${cx} ${cy - r}Q${cx + r * 0.18} ${cy - r * 0.18} ${cx + r} ${cy}Q${cx + r * 0.18} ${cy + r * 0.18} ${cx} ${cy + r}Q${cx - r * 0.18} ${cy + r * 0.18} ${cx - r} ${cy}Q${cx - r * 0.18} ${cy - r * 0.18} ${cx} ${cy - r}Z" fill="${fill}"/>`;
    // svg text (fonts are preloaded by main.js; push extra glyphs to window.GLYPHS)
    const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    D_.text = (x, y, text, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" dominant-baseline="central" font-family="${o.font || 'Klee One'}" font-weight="${o.weight || 600}" font-size="${o.size || 48}" fill="${o.color || C.ink}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 8}" stroke-linejoin="round" paint-order="stroke"` : ''}${o.ex ? ' ' + o.ex : ''}>${esc(text)}</text>`;
    // a small paper tag with hand-written text centred at (x, y); width from the text length unless o.w
    D_.label = (x, y, text, o = {}) => {
      const size = o.size || 44, w = o.w || Math.max(size * 1.6, [...String(text)].reduce((a, ch) => a + (/[ -~]/.test(ch) ? 0.58 : 1), 0) * size + size * 0.9), h = o.h || size * 1.5, r = S.rng(o.seed || 9);
      return `<g style="filter:drop-shadow(0 5px 5px rgba(30,16,8,.35))">${P(U.deckle(x - w / 2, y - h / 2, w, h, 2, 9, r), o.bg || C.creamL, '', 'gr2')}</g>${o.pin === false ? '' : `<circle cx="${x}" cy="${y - h / 2 + 6}" r="6" fill="${o.pinCol || C.terra}"/>`}${D_.text(x, y + size * 0.04, text, { size, color: o.color || C.ink, font: o.font })}`;
    };
    W.draw = D_;

    // ================================================================ puppets
    // pose: {walk: phase (rad) | null, legL, legR, armL, armR (deg, + = outward/up), head (tilt deg), headY, bob, lean (deg), look (-1..1),
    //        lookY, eyes: 'dot'|'happy'|'shut'|'half'|'wide'|'heart', blink 0..1, mouth: 'smile'|'closed'|'o'|'yawn'|'frown'|'zip'|'open',
    //        blush 0..1, heart: {fill, grey, wilt, glow, beat} (kinds with a chest heart), headFlip 0 (back of head) .. 1 (face)}
    const EYES = ['dot', 'happy', 'shut', 'half', 'wide', 'heart'], MOUTHS = ['smile', 'closed', 'o', 'yawn', 'frown', 'zip', 'open'];
    function faceMarkup(cx, cy, k = 1) {
      const ex = 22 * k, ey = cy + 6 * k, my = cy + 33 * k, ck = 34 * k, cyk = cy + 24 * k, sw2 = 4.5 * k;
      const eye = (inner) => [-1, 1].map(sd => `<g transform="translate(${f1(cx + sd * ex)} ${f1(ey)}) scale(${k})">${inner}</g>`).join('');
      return `<g class="face">
        <g class="ck"><circle cx="${f1(cx - ck)}" cy="${f1(cyk)}" r="${f1(12 * k)}" fill="${C.rose}"/><circle cx="${f1(cx + ck)}" cy="${f1(cyk)}" r="${f1(12 * k)}" fill="${C.rose}"/></g>
        <g class="e-dot">${eye(`<g class="lid"><ellipse rx="7.5" ry="10" fill="${C.ink}"/><circle cx="2.6" cy="-3.8" r="2.8" fill="#fff"/></g>`)}</g>
        <g class="e-happy" display="none">${eye(`<path d="M-9 3Q0 -9 9 3" stroke="${C.ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`)}</g>
        <g class="e-shut" display="none">${eye(`<path d="M-9 0Q0 6 9 0" stroke="${C.ink}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`)}</g>
        <g class="e-half" display="none">${eye(`<path d="M-8 -1A8 8 0 0 0 8 -1Z" fill="${C.ink}"/><path d="M-10 -2H10" stroke="${C.ink}" stroke-width="3.5" stroke-linecap="round"/>`)}</g>
        <g class="e-wide" display="none">${eye(`<ellipse rx="9.5" ry="12.5" fill="${C.ink}"/><circle cx="3" cy="-4.5" r="3.6" fill="#fff"/>`)}</g>
        <g class="e-heart" display="none">${eye(`<path d="${U.heart(0, 0, 0.85)}" fill="${C.terra}"/>`)}</g>
        <path class="m-smile" d="M${f1(cx - 11 * k)} ${f1(my - 3 * k)}Q${f1(cx)} ${f1(my + 8 * k)} ${f1(cx + 11 * k)} ${f1(my - 3 * k)}" fill="none" stroke="${C.ink}" stroke-width="${f1(sw2)}" stroke-linecap="round"/>
        <path class="m-closed" display="none" d="M${f1(cx - 7 * k)} ${f1(my)}H${f1(cx + 7 * k)}" stroke="${C.ink}" stroke-width="${f1(sw2)}" stroke-linecap="round"/>
        <ellipse class="m-o" display="none" cx="${f1(cx)}" cy="${f1(my + 2 * k)}" rx="${f1(6 * k)}" ry="${f1(8 * k)}" fill="${C.terraD}"/>
        <g class="m-yawn" display="none"><ellipse cx="${f1(cx)}" cy="${f1(my + 4 * k)}" rx="${f1(12 * k)}" ry="${f1(17 * k)}" fill="${C.terraD}"/><ellipse cx="${f1(cx)}" cy="${f1(my + 14 * k)}" rx="${f1(7 * k)}" ry="${f1(5 * k)}" fill="${C.pinkL}"/></g>
        <path class="m-frown" display="none" d="M${f1(cx - 10 * k)} ${f1(my + 4 * k)}Q${f1(cx)} ${f1(my - 6 * k)} ${f1(cx + 10 * k)} ${f1(my + 4 * k)}" fill="none" stroke="${C.ink}" stroke-width="${f1(sw2)}" stroke-linecap="round"/>
        <g class="m-zip" display="none"><path d="M${f1(cx - 12 * k)} ${f1(my)}H${f1(cx + 12 * k)}" stroke="${C.ink}" stroke-width="${f1(3.5 * k)}" stroke-linecap="round"/>${[-8, -2.7, 2.7, 8].map(dx => `<path d="M${f1(cx + dx * k)} ${f1(my - 5 * k)}V${f1(my + 5 * k)}" stroke="${C.ink}" stroke-width="${f1(2.6 * k)}" stroke-linecap="round"/>`).join('')}</g>
        <path class="m-open" display="none" d="M${f1(cx - 12 * k)} ${f1(my - 4 * k)}Q${f1(cx)} ${f1(my + 16 * k)} ${f1(cx + 12 * k)} ${f1(my - 4 * k)}Z" fill="${C.terraD}"/>
      </g>`;
    }
    const KIND = {
      girl: { hair: '#4A2B20', body: C.teal, legs: C.skin, shoe: C.terraD, sleeve: C.teal, heart: true },
      boy: { hair: '#2E2A3A', body: C.terra, legs: C.pant, shoe: C.ink, sleeve: C.terra, heart: false },
      woman: { hair: '#5A3A2A', body: C.mustard, legs: C.skin, shoe: C.ink, sleeve: C.mustard, heart: false },
    };
    // FILM.puppets: {name: {base: 'girl'|'boy'|'woman', hair, body, legs, shoe, sleeve, heart}} — new kinds (or recoloured built-ins)
    for (const nm in FILM.puppets || {}) { const o = FILM.puppets[nm], b = o.base || (KIND[nm] ? nm : 'girl'); KIND[nm] = Object.assign({}, KIND[b] || KIND.girl, o, { base: b }); }
    W.KIND = KIND;
    function fullPuppet(kind0, o) {
      const k = Object.assign({}, KIND[kind0], o.colors || {});
      const kind = KIND[kind0].base || kind0;                 // body shape of the built-in kind it is based on
      const back = !!o.back;
      const pin = (x, y) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#C79A3A"/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="1.8" fill="#F3D58C"/>`;
      let body, legs, headF, headB;
      const legY = kind === 'boy' ? 384 : kind === 'woman' ? 394 : 382;
      legs = [[-1, 110], [1, 132]].map(([sd, lx]) => `<g class="leg${sd < 0 ? 'L' : 'R'}">${P(rr(lx, legY, 18, 488 - legY, 8), k.legs)}${kind === 'girl' ? `<rect x="${lx}" y="458" width="18" height="12" fill="${C.creamL}"/>` : ''}${P(ell(lx + 9 + sd * 3, 494, 20, 10), k.shoe)}</g>`).join('');
      if (kind === 'girl') {
        body = P('M98 222C112 214 148 214 162 222L192 388C162 402 98 402 68 388Z', k.body) + `<path d="M76 372Q130 388 184 372" stroke="${C.creamL}" stroke-width="4" stroke-dasharray="7 7" fill="none" opacity=".8"/>` +
          (back ? '' : P('M106 220Q130 250 154 220Q130 234 106 220Z', C.creamL));
      } else if (kind === 'boy') {
        body = P('M94 224C110 214 150 214 166 224L178 356C150 366 110 366 82 356Z', k.body) + P('M86 296H174L176 314H84Z', C.mustard) + P('M86 352H174L172 392H88Z', C.pant) + (back ? '' : P('M112 220Q130 236 148 220Q130 228 112 220Z', C.mustardD));
      } else {
        body = P('M100 222C114 214 146 214 160 222L170 350H90Z', back ? k.body : C.creamL) + P('M86 344H174L190 404H70Z', C.tealD) +
          (back ? '' : P('M96 224C104 218 112 216 118 218L112 352H86Z', k.body) + P('M164 224C156 218 148 216 142 218L148 352H174Z', k.body) + `<circle cx="113" cy="300" r="3.5" fill="${C.mustardD}"/><circle cx="113" cy="326" r="3.5" fill="${C.mustardD}"/>`);
        body = P('M100 222C114 214 146 214 160 222L176 352H84Z', k.body) + body;
      }
      const arms = [[-1, 84, 97], [1, 150, 163]].map(([sd, ax, hx2]) => `<g class="arm${sd < 0 ? 'L' : 'R'}">${P(rr(ax, 226, 26, 102, 13), k.sleeve)}${P(circ(hx2, 334, 13), C.skin)}</g>`).join('');
      const face = faceMarkup(130, 152, 1);
      if (kind === 'girl') {
        headB = P('M62 160C60 92 98 80 130 80C162 80 200 92 198 160L200 218C200 230 188 234 180 226L174 204H86L80 226C72 234 60 230 60 218Z', k.hair);
        headF = headB + P(circ(130, 152, 60), C.skin) + face + P('M72 142C74 100 102 88 130 88C160 88 186 100 188 144C172 124 152 118 136 128C120 116 96 122 72 142Z', k.hair) + P(rr(158, 104, 28, 12, 5), C.mustard, 'transform="rotate(24 172 110)"');
        headB = headB + P(circ(130, 146, 66), k.hair) + P(rr(158, 104, 28, 12, 5), C.mustard, 'transform="rotate(-24 172 110)"');
      } else if (kind === 'boy') {
        headF = P(circ(72, 160, 12), C.skin) + P(circ(188, 160, 12), C.skin) + P(circ(130, 154, 58), C.skin) + face +
          P('M70 146C70 98 100 86 130 86C160 86 190 98 190 146L178 128L166 138L154 120L140 134L126 118L112 134L100 120L88 136Z', k.hair);
        headB = P(circ(72, 160, 12), C.skin) + P(circ(188, 160, 12), C.skin) + P(circ(130, 150, 62), k.hair) + P('M86 192Q130 212 174 192L170 206Q130 222 90 206Z', k.hair);
      } else {
        const long = 'M56 156C54 90 96 76 130 76C164 76 206 90 204 156L208 266C208 278 196 282 188 274L180 232H80L72 274C64 282 52 278 52 266Z';
        headF = P(long, k.hair) + P(circ(130, 152, 58), C.skin) + face + P('M72 150C70 100 104 84 134 86C166 88 190 108 188 152C176 120 150 106 120 118C104 124 86 136 72 150Z', k.hair);
        headB = P(long, k.hair) + P(circ(130, 146, 64), k.hair) + `<path d="M110 100Q120 190 112 262M150 100Q140 190 148 262" stroke="#43291D" stroke-width="3" fill="none" opacity=".5"/>`;
      }
      const heart = k.heart && !back ? `<g class="chest" transform="translate(130 292)">${heartMeter(o.heartS || 2.7)}</g>` : '';
      return `<g class="pup"><g class="bodyG">${legs}${body}${heart}${arms}${pin(97, 238)}${pin(163, 238)}
        <rect x="120" y="190" width="20" height="36" rx="6" fill="${C.skinD}"/>
        <g class="head"><g class="hflip"><g class="hb">${headB}</g><g class="hf" display="none">${headF}</g></g></g></g></g>`;
    }
    const STU_HAIR = ['#4A2B20', '#2E2A3A', '#6B3F2A', '#3A2E2A', C.mustardD, '#7A4A2A', C.terraD];
    const STU_SHIRT = [C.teal, C.terra, C.mustard, C.ink, '#8A6FB0', C.rose, C.sage, C.tealD];
    function studentPuppet(o) {
      const r = S.rng(o.seed || 1);
      const hc = o.hair || STU_HAIR[Math.floor(r() * STU_HAIR.length)], sc = o.shirt || STU_SHIRT[Math.floor(r() * STU_SHIRT.length)], style = o.style ?? Math.floor(r() * 5);
      const back = o.back !== false;
      const bodyD = 'M28 232C28 178 56 160 100 160C144 160 172 178 172 232Z';
      const HF = [
        ['M54 98C54 62 76 50 100 50C124 50 146 62 146 98C134 82 116 76 100 80C84 76 66 82 54 98Z'],
        ['M50 132C46 72 70 48 100 48C130 48 154 72 150 132L140 120C138 86 120 74 100 76C80 74 62 86 60 120Z'],
        [circ(100, 44, 17), 'M54 98C54 64 76 52 100 52C124 52 146 64 146 98C134 82 116 76 100 80C84 76 66 82 54 98Z'],
        ['M48 172C40 82 66 48 100 48C134 48 160 82 152 172L138 172C142 112 128 82 100 82C72 82 58 112 62 172Z'],
        ['M52 104a14 14 0 1 1 12 -26a16 16 0 1 1 24 -14a16 16 0 1 1 24 0a16 16 0 1 1 24 14a14 14 0 1 1 12 26C134 84 66 84 52 104Z'],
      ];
      const HB = [
        [circ(100, 98, 49)], ['M50 98H150L152 136H48Z', circ(100, 98, 50)], [circ(100, 98, 49), circ(100, 44, 18)],
        ['M50 98H150L156 176H44Z', circ(100, 98, 50)], [circ(100, 96, 54), circ(64, 80, 20), circ(136, 80, 20), circ(100, 56, 22)],
      ];
      const headF = P(circ(100, 100, 46), C.skin) + faceMarkup(100, 100, 0.74) + HF[style].map(d => P(d, hc)).join('');
      const headB = P(circ(51, 110, 10), C.skinD) + P(circ(149, 110, 10), C.skinD) + HB[style].map(d => P(d, hc)).join('');
      return { hc, sc, markup: `<g class="pup"><g class="bodyG"><g class="armR">${P(rr(138, 176, 22, 76, 11), sc)}${P(circ(149, 252, 11), C.skin)}</g>
        ${P(bodyD, sc)}${back ? '' : P('M80 160Q100 182 120 160Q100 170 80 160Z', C.creamL)}
        <rect x="90" y="132" width="20" height="34" rx="6" fill="${C.skinD}"/>
        <g class="head"><g class="hflip"><g class="hb">${headB}</g><g class="hf" display="none">${headF}</g></g></g></g></g>` };
    }
    W.puppet = (kind, spec = {}) => {
      let markup, w, h, ax, ay, piv;
      if (kind === 'student') {
        const st = studentPuppet(spec); markup = st.markup; w = 200; h = 236; ax = 100; ay = 232;
        piv = { head: [100, 150], armR: [149, 182], legL: [0, 0], legR: [0, 0], armL: [0, 0] };
      } else {
        if (!KIND[kind]) throw new Error('unknown puppet kind ' + kind);
        markup = fullPuppet(kind, spec); w = 260; h = 520; ax = 130; ay = 508;   // feet at the anchor; s (spec) scales about the feet
        piv = { head: [130, 214], armL: [97, 238], armR: [163, 238], legL: [119, 384], legR: [141, 384] };
      }
      const it = W.add(Object.assign({ layer: 'act', name: kind }, spec, { svg: markup, w, h, ax, ay, x: spec.x ?? 540, y: spec.y ?? FLOOR }));
      const q = c => it.g.querySelector(c);
      const parts = { pup: q('.pup'), bodyG: q('.bodyG'), head: q('.head'), hflip: q('.hflip'), hb: q('.hb'), hf: q('.hf'), face: q('.face'), legL: q('.legL'), legR: q('.legR'), armL: q('.armL'), armR: q('.armR'), chest: q('.chest'), ck: q('.ck') };
      parts.eyes = Object.fromEntries(EYES.map(e => [e, it.g.querySelector('.e-' + e)]));
      parts.mouths = Object.fromEntries(MOUTHS.map(m => [m, it.g.querySelector('.m-' + m)]));
      parts.lids = [...it.g.querySelectorAll('.lid')];
      it.parts = parts; it.kind = kind; it.piv = piv;
      const cache = {};
      const setA = (node, key, attr, val) => { if (!node) return; if (cache[key] !== val) { node.setAttribute(attr, val); cache[key] = val; } };
      const back0 = kind === 'student' ? spec.back !== false : !!spec.back;
      it.pose = (o = {}) => {
        it._posed = true;
        const ph = o.walk;
        const wl = ph == null ? 0 : Math.sin(ph), wb = ph == null ? 0 : Math.abs(Math.sin(ph));
        const legL = (o.legL || 0) + 24 * wl, legR = (o.legR || 0) + 24 * wl;
        const armL = (o.armL || 0) - 16 * wl, armR = (o.armR || 0) - 16 * wl;
        const bob = (o.bob || 0) - 7 * wb;
        setA(parts.pup, 'pup', 'transform', `translate(0 ${f1(bob)}) rotate(${f2(o.lean || 0)} ${it.ax} ${it.ay})`);
        if (parts.legL) setA(parts.legL, 'lL', 'transform', `rotate(${f2(legL)} ${piv.legL[0]} ${piv.legL[1]})`);
        if (parts.legR) setA(parts.legR, 'lR', 'transform', `rotate(${f2(-legR)} ${piv.legR[0]} ${piv.legR[1]})`);
        if (parts.armL) setA(parts.armL, 'aL', 'transform', `rotate(${f2(armL)} ${piv.armL[0]} ${piv.armL[1]})`);
        if (parts.armR) setA(parts.armR, 'aR', 'transform', `rotate(${f2(-armR)} ${piv.armR[0]} ${piv.armR[1]})`);
        setA(parts.head, 'hd', 'transform', `translate(0 ${f1(o.headY || 0)}) rotate(${f2(o.head || 0)} ${piv.head[0]} ${piv.head[1]})`);
        const hfv = o.headFlip ?? (back0 ? 0 : 1);
        const fr = Math.abs(Math.cos(Math.PI * clamp(hfv))), showF = hfv >= 0.5;
        setA(parts.hflip, 'hfl', 'transform', fr > 0.999 ? '' : `translate(${piv.head[0]} 0) scale(${f3(Math.max(0.03, fr))} 1) translate(${-piv.head[0]} 0)`);
        setA(parts.hb, 'hbd', 'display', showF ? 'none' : 'inline'); setA(parts.hf, 'hfd', 'display', showF ? 'inline' : 'none');
        if (showF && parts.face) {
          setA(parts.face, 'fc', 'transform', `translate(${f1(9 * (o.look || 0))} ${f1(5 * (o.lookY || 0))})`);
          const ey = o.eyes || 'dot', mo = o.mouth || 'smile';
          for (const e of EYES) setA(parts.eyes[e], 'e' + e, 'display', e === ey ? 'inline' : 'none');
          for (const m of MOUTHS) setA(parts.mouths[m], 'm' + m, 'display', m === mo ? 'inline' : 'none');
          const bl = clamp(o.blink || 0);
          parts.lids.forEach((l, i) => setA(l, 'lid' + i, 'transform', bl > 0.01 ? `scale(1 ${f3(1 - 0.9 * bl)})` : ''));
          setA(parts.ck, 'ck', 'opacity', f2(0.35 + 0.6 * clamp(o.blush || 0)));
        }
        if (parts.chest) W.heart(parts.chest, o.heart || { fill: 0 });
      };
      return it;
    };

    // ================================================================ cut-paper letters standing up on hinges
    // W.letters({text, x (centre), y (baseline-ish centre), size, color, layer, t | times[], step, out, outStep, font, adv, seed, sfx, gain})
    W.letters = o => {
      const text = [...o.text], size = o.size || 120, adv = o.adv || size * 1.08, font = o.font || 'Kaisei Decol', col = o.color || C.terra;
      const r = S.rng(o.seed || 13), times = text.map((_, i) => (o.times ? o.times[i] : (o.t ?? 0) + i * (o.step ?? B / 4)));
      const ws = text.map(ch => (/[ゃゅょっャュョッ]/.test(ch) ? 0.74 : /[。、]/.test(ch) ? 0.56 : 1));
      const tot = ws.reduce((a, b) => a + b, 0) * adv;
      let x = (o.x ?? 540) - tot / 2;
      const res = { items: [], times };
      text.forEach((ch, i) => {
        const w = ws[i] * adv, cx = x + w / 2; x += w;
        const box = size * 1.3, ti = times[i], rot = (r() - 0.5) * (o.jitter ?? 9), dyj = (r() - 0.5) * (o.jitter ?? 9) * 1.3;
        const outT = o.out != null ? o.out + i * (o.outStep ?? 0.03) : null;
        const wrapEl = el('div', { position: 'absolute', inset: '0px' });
        const tab = el('div', { position: 'absolute', left: (box / 2 - 26) + 'px', top: (box * 0.86) + 'px', width: '52px', height: '16px', clipPath: 'polygon(14% 0,86% 0,100% 100%,0 100%)', ...paper(C.kraftD) }, wrapEl);
        const inner = el('div', { position: 'absolute', inset: '0px', transformOrigin: '50% 86%' }, wrapEl);
        const sz = /[ゃゅょっ]/.test(ch) ? size * 0.86 : size;
        const glyph = extra => el('div', Object.assign({ position: 'absolute', inset: '0px', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `700 ${sz}px "${font}"`, lineHeight: '1' }, extra), inner, ch);
        glyph({ color: C.kraftD, WebkitTextStroke: `${size * 0.25}px ${C.kraftD}`, transform: 'translate(0px,3px)' });
        glyph({ color: C.creamL, WebkitTextStroke: `${size * 0.21}px ${C.creamL}` });
        glyph({ background: `url(${TX.p}) 0 0/256px 256px, ${o.colors ? o.colors[i % o.colors.length] : col}`, backgroundBlendMode: 'soft-light', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' });
        const it = W.add({
          layer: o.layer || 'near', name: 'letter ' + ch, el: wrapEl, w: box, h: box, ax: box / 2, ay: box * 0.86, x: cx, y: (o.y ?? 600) + box * 0.36, z: o.z,
          a: ti - 0.09, b: outT != null ? outT + 0.3 : (o.b ?? D + 1),
          update(t, it2) {
            const rx = kf(t, [[ti - 0.09, 88], [ti, 0, 'power2.in']]) + spring(t, ti, -22, 3.4, 0.1) + (outT != null ? kf(t, [[outT, 0], [outT + 0.26, 90, 'power2.in']]) : 0);
            const idle = t > ti + 0.4 ? 2 * Math.sin(TAU * 0.8 * t + i) : 0;
            inner.style.transform = `translateY(${f1(dyj)}px) rotate(${f2(rot * clamp((t - ti + 0.09) / 0.25) + idle)}deg) perspective(700px) rotateX(${f2(rx)}deg)`;
            tab.style.opacity = f2(clamp((t - ti + 0.09) / 0.05));
            if (o.update) o.update(t, it2, i);
          },
        });
        res.items.push(it);
        if (o.sfx !== false) S.sfx('stand', ti, { pitch: i, gain: o.gain ?? 0.85, pan: clamp((cx - 540) / 600, -0.5, 0.5) });
      });
      return res;
    };

    // ================================================================ particles: one item, pure function of t
    // W.burst({t, x, y, layer, kind: 'hearts'|'confetti'|'scraps'|'stars', n, spread, up, dur, seed, colors, size, wind})
    W.burst = o => {
      const kind = o.kind || 'hearts', n = o.n || 8, t0 = o.t, dur = o.dur || (kind === 'hearts' ? 1.6 : 1.2), r = S.rng(o.seed || Math.round(t0 * 1000) + 7);
      const cols = o.colors || (kind === 'hearts' ? [C.pink, C.terra, C.rose, C.pinkL] : [C.mustard, C.teal, C.terra, C.creamL, C.rose]);
      const sz = o.size || 1, spread = o.spread ?? 160, up = o.up ?? 420;
      const pcs = [];
      let markup = '';
      for (let i = 0; i < n; i++) {
        const c = cols[i % cols.length], s = sz * (0.7 + 0.6 * r());
        const shape = kind === 'hearts' ? P(U.heart(0, 0, 1.6 * s), c) : kind === 'stars' ? P(U.star(0, 0, 16 * s, 7 * s), c) : kind === 'scraps' ? P(U.deckle(-16 * s, -11 * s, 32 * s, 22 * s, 2, 6, r), c) : `<rect x="${-9 * s}" y="${-5 * s}" width="${18 * s}" height="${10 * s}" fill="${c}"/>`;
        markup += `<g class="bp" style="display:none">${shape}</g>`;
        const a = (kind === 'confetti' || kind === 'stars') ? -Math.PI / 2 + (r() - 0.5) * 2.4 : (r() - 0.5);
        pcs.push({ a, v: 0.6 + 0.6 * r(), ph: r() * 6.28, rs: (r() - 0.5) * 720, delay: (o.stagger ?? 0.03) * i * (0.6 + 0.8 * r()), dx: (r() - 0.5) * 2 });
      }
      const it = W.add({
        layer: o.layer || 'near', name: 'burst ' + kind, svg: markup, w: 10, h: 10, ax: 0, ay: 0, x: o.x ?? 540, y: o.y ?? 800, z: o.z ?? 50,
        a: t0 - 0.01, b: t0 + dur + n * (o.stagger ?? 0.03) * 1.4 + 0.1,
        update(t) {
          const els = it._els || (it._els = [...it.g.querySelectorAll('.bp')]);
          pcs.forEach((p, i) => {
            const u = (t - t0 - p.delay) / dur;
            if (u < 0 || u > 1) { els[i].style.display = 'none'; return; }
            els[i].style.display = 'inline';
            let x, y, rot = 0, sc = 1, sy = 1, op = 1;
            if (kind === 'hearts') { x = p.dx * spread * E('power2.out')(u) + 14 * Math.sin(TAU * 1.3 * u + p.ph); y = -up * p.v * E('power1.out')(u); sc = E('back.out(3)')(clamp(u * 5)); rot = 12 * Math.sin(TAU * u + p.ph); op = 1 - clamp((u - 0.7) / 0.3); }
            else if (kind === 'scraps') { const wd = o.wind ?? 900; x = p.dx * spread * u + wd * u * u * p.v; y = -up * p.v * u + 160 * Math.sin(TAU * 0.8 * u + p.ph); rot = p.rs * u; sy = Math.cos(TAU * 2 * u + p.ph); op = 1 - clamp((u - 0.8) / 0.2); }
            else { const v = up * 1.6 * p.v; x = Math.cos(p.a) * v * u + p.dx * spread * u; y = Math.sin(p.a) * v * u + 1400 * u * u; rot = p.rs * u; sy = kind === 'confetti' ? Math.cos(TAU * 3 * u + p.ph) : 1; sc = kind === 'stars' ? E('back.out(3)')(clamp(u * 6)) * (1 - u * 0.5) : 1; op = 1 - clamp((u - 0.75) / 0.25); }
            els[i].setAttribute('transform', `translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${f3(sc)} ${f3(sc * sy)})`);
            els[i].setAttribute('opacity', f2(op));
          });
        },
      });
      return it;
    };

    // ================================================================ captions on paper strips (every narrated word visible while spoken)
    // page = rows; row = {t: shown text, src: narration substring it reads (default t; null = continues the previous row's src), size, hi: [...]}
    // FILM.captions[i] = pages of line i (0-based), as above. A line without pages gets automatic pages from its phrases (autoPages).
    // FILM.caption = {y (bottom of the strip, 1512), whisper (line index drawn as a whisper, 0; -1 none), font, ink, hi, whisperInk,
    //   paper, whisperPaper, min (smallest px, 54), maxW (940), tape: [colours]};  FILM.hi = ['keyword', ...] (auto pages highlight these)
    const CAP = Object.assign({ y: 1512, whisper: 0, font: 'Zen Antique Soft', ink: C.ink, hi: C.terraD, whisperInk: '#34405E', paper: '#FBF3E2', whisperPaper: '#F7EEDD',
      min: 54, maxW: 940, tape: [C.mustard, C.teal, C.terra, C.rose] }, FILM.caption || {});
    const CAPS = FILM.captions || [];
    W.CAPS = CAPS; W.CAP = CAP;
    // automatic pages: one page per phrase; a phrase longer than 11 characters is split into two rows at the best break near the middle
    const autoPages = i => {
      const out = [], his = FILM.hi || [];
      for (const ph of L[i].phrases) {
        const tx = ph.text.replace(/\s+/g, ''), ch = [...tx];
        if (!ch.length) continue;
        const sizeOf = n => (n <= 7 ? 84 : n <= 9 ? 78 : n <= 11 ? 72 : 64), hiOf = r => his.filter(h => r.includes(h));
        if (ch.length <= 11) { out.push([{ t: tx, size: sizeOf(ch.length), hi: hiOf(tx) }]); continue; }
        let best = Math.round(ch.length / 2), bs = -1e9;
        for (let k = Math.ceil(ch.length * 0.3); k <= Math.floor(ch.length * 0.7); k++) {
          const a = ch[k - 1], b = ch[k], kanaA = /[ぁ-ん]/.test(a), strongB = /[一-龯ァ-ヶー]/.test(b);
          const sc = (/[、，。]/.test(a) ? 6 : 0) + (/[をにはがでともへ]/.test(a) ? 3 : 0) + (kanaA && strongB ? 2 : 0) - Math.abs(k - ch.length / 2) * 0.5 - (/[、。ゃゅょっャュョッー]/.test(b) ? 9 : 0);
          if (sc > bs) { bs = sc; best = k; }
        }
        const r1 = ch.slice(0, best).join(''), r2 = ch.slice(best).join(''), sz = Math.min(sizeOf(Math.max(best, ch.length - best)), 74);
        out.push([{ t: r1, src: tx, size: sz, hi: hiOf(r1) }, { t: r2, src: null, size: sz, hi: hiOf(r2) }]);
      }
      return out.length ? out : [[{ t: L[i].text, size: 60 }]];
    };
    // a row with src: tx and the next row with src: null share the phrase's span (split by character count, like vox-mere's null rows)
    const capCfg = L.map(() => ({ y: CAP.y }));
    W.caption = (i, o) => Object.assign(capCfg[i], o);
    const pages = [], PUN = /[、。？！]/, TAPE = CAP.tape;
    function buildCaptions() {
      L.forEach((ln, i) => {
        const pgs = CAPS[i] || autoPages(i);
        const whisper = i === CAP.whisper;
        let prevEnd = ln.t0;
        const built = pgs.map((rows, pi) => {
          const pg = el('div', { position: 'absolute', left: '0px', top: '0px', visibility: 'hidden', perspective: '900px' }, capLayer, null, { 'data-cap': String(i) });   // data-cap: check.py compares it with the narration
          const card = el('div', { position: 'relative', transformOrigin: '50% 0%' }, pg);
          const bg = el('div', { position: 'absolute', inset: '0px' }, card);
          const txt = el('div', { position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '22px 46px 26px' }, card);
          const spans = [];
          rows.forEach(row => {
            let a, b;
            if (row.src === null && spans.length) { const prev = spans[spans.length - 1], tot = prev.n + [...row.t].filter(c => !PUN.test(c)).length, mid = prev.a + (prev.b - prev.a) * prev.n / tot; b = prev.b; prev.b = mid; a = mid; }
            else { try { const src = row.src || row.t; a = S.kw(i, src); b = S.kwEnd(i, src); } catch (e) { a = prevEnd; b = Math.min(ln.t1, a + 0.8); } }
            spans.push({ a, b, n: [...row.t].filter(c => !PUN.test(c)).length });
            prevEnd = b;
          });
          const chars = [];
          const rr2 = S.rng(300 + i * 10 + pi);
          rows.forEach((row, ri) => {
            const size = Math.max(CAP.min, row.size || 70);
            const div = el('div', { display: 'flex', font: `400 ${size}px "${CAP.font}"`, lineHeight: '1.16', color: whisper ? CAP.whisperInk : CAP.ink, letterSpacing: '.02em', whiteSpace: 'nowrap' }, txt);
            const t = [...row.t], hiMask = t.map(() => false);
            for (const h of row.hi || []) { const idx = row.t.indexOf(h); if (idx >= 0) { const s0 = [...row.t.slice(0, idx)].length; for (let k = s0; k < s0 + [...h].length; k++) hiMask[k] = true; } }
            const sp = spans[ri]; let k = 0;
            t.forEach((ch, ci) => {
              const s = el('span', { display: 'inline-block', transformOrigin: '50% 75%', color: hiMask[ci] ? CAP.hi : '', opacity: 0 }, div, ch);
              let tt; if (PUN.test(ch)) tt = sp.a + (sp.b - sp.a) * Math.max(0, k - 1) / Math.max(1, sp.n) + 0.05; else { tt = sp.a + (sp.b - sp.a) * k / Math.max(1, sp.n); k++; }
              chars.push({ s, t: tt - 0.06, hi: hiMask[ci], rot: (rr2() - 0.5) * 6, rin: (rr2() - 0.5) * 26, big: size >= 90 });
            });
          });
          const w = Math.max(360, txt.offsetWidth || 600), h = txt.offsetHeight || 140;
          const fit = Math.min(1, CAP.maxW / w);
          const r = S.rng(500 + i * 10 + pi), tape = TAPE[(i + pi) % TAPE.length];
          card.style.width = w + 'px'; card.style.height = h + 'px';
          svg(w, h, bg, `<g style="filter:drop-shadow(0 10px 10px rgba(5,20,20,.45))">${P(U.deckle(6, 6, w - 12, h - 12, 3.2, 14, r), whisper ? CAP.whisperPaper : CAP.paper, '', 'gr2')}</g>
            <path d="${U.deckle(22, 18, w - 44, h - 36, 1.2, 20, r)}" fill="none" stroke="${C.kraft}" stroke-width="2" stroke-dasharray="2 8" opacity=".7"/>
            ${P(U.deckle(-26, -12, 116, 36, 2.4, 10, r), mix(tape, '#FFFFFF', 0.12), `opacity=".78" transform="rotate(-30 30 6)"`)}
            ${P(U.deckle(w - 90, -12, 116, 36, 2.4, 10, r), mix(tape, '#FFFFFF', 0.12), `opacity=".78" transform="rotate(26 ${w - 32} 6)"`)}`);
          return { pg, card, chars, w, h, fit, tin: chars.length ? chars[0].t - 0.08 : ln.t0, line: i, pi, hidden: true, tilt: ((i + pi) % 2 ? 1 : -1) * (0.5 + r() * 0.7), whisper };
        });
        built.forEach((p, k) => { p.tout = k + 1 < built.length ? built[k + 1].tin : Math.min(ln.t1 + 0.4, (L[i + 1] ? L[i + 1].t0 : D) - 0.1); });
        pages.push(...built);
      });
    }
    function updateCaptions(t) {
      for (const p of pages) {
        const hide = capCfg[p.line].hide;
        if (t < p.tin - 0.02 || t > p.tout + 0.12 || (hide && t >= hide[0] && t <= hide[1])) { if (!p.hidden) { p.pg.style.visibility = 'hidden'; p.hidden = true; } continue; }
        if (p.hidden) { p.pg.style.visibility = 'visible'; p.hidden = false; }
        const yb = capCfg[p.line].y;
        const sc = p.fit;
        p.pg.style.transform = `translate(${f1(540 - p.w * sc / 2)}px,${f1(yb - p.h * sc)}px) scale(${f3(sc)})`;
        p.pg.style.transformOrigin = '0 0';
        const rin = kf(t, [[p.tin - 0.02, -88], [p.tin + 0.16, 8, 'power2.out'], [p.tin + 0.3, 0, 'sine.inOut']]), rout = kf(t, [[p.tout, 0], [p.tout + 0.12, 88, 'power2.in']]);
        p.card.style.transform = `rotate(${f2(p.tilt + 0.35 * Math.sin(TAU * 0.5 * t + p.pi))}deg) rotateX(${f2(rin + rout)}deg)`;
        for (const c of p.chars) {
          const u = (t - c.t) / (p.whisper ? 0.3 : c.big ? 0.22 : 0.18);
          if (u <= 0) { c.s.style.opacity = 0; continue; }
          if (u >= 1.5) { c.s.style.opacity = 1; c.s.style.transform = c.hi ? `rotate(${f2(c.rot * 0.4)}deg)` : 'none'; continue; }
          if (p.whisper) { const e = E('power2.out')(clamp(u)); c.s.style.opacity = f3(e); c.s.style.transform = `translateY(${f1((1 - e) * 10)}px)`; continue; }
          const e = E(c.big ? 'back.out(2.8)' : 'back.out(2.4)')(clamp(u));
          c.s.style.opacity = f3(clamp(u * 3));
          c.s.style.transform = `translateY(${f1((1 - e) * -24)}px) rotate(${f2(c.rin * (1 - e) + (c.hi ? c.rot * 0.4 : 0))}deg) scale(${f3((c.big ? 2 : 1.55) - ((c.big ? 1 : 0.55) * e))})`;
        }
      }
    }
    // ---------------- sources: a small kraft tag at the top-left, one at a time
    const SRC = [], STAG = Object.assign({ x: 60, y: 228, label: '出典', bg: '#F3E4C6' }, FILM.sourceTag || {});   // FILM.sourceTag
    W.source = (text, a, b) => {
      const tag = el('div', { position: 'absolute', left: STAG.x + 'px', top: STAG.y + 'px', padding: '9px 20px 11px 16px', borderRadius: '6px', ...paper(STAG.bg, 'q'), boxShadow: '0 6px 12px rgba(20,10,4,.35)', font: '600 26px "Klee One"', color: C.ink, whiteSpace: 'nowrap', visibility: 'hidden', transformOrigin: '20px 0px', display: 'flex', alignItems: 'center' }, capLayer);
      el('span', { display: 'inline-block', background: C.terra, color: C.creamL, borderRadius: '4px', padding: '1px 10px 3px', marginRight: '12px', fontSize: '22px' }, tag, STAG.label);
      el('span', null, tag, text.replace(/&/g, '&amp;'));
      el('div', { position: 'absolute', left: '10px', top: '-8px', width: '16px', height: '16px', borderRadius: '8px', background: C.terra, boxShadow: '0 2px 3px rgba(0,0,0,.35)' }, tag);
      SRC.push({ el: tag, a, b, fit: 0 });
    };
    function updateSources(t) {
      for (const s of SRC) {
        if (t < s.a || t > s.b + 0.25) { s.el.style.visibility = 'hidden'; continue; }
        if (!s.fit) s.fit = Math.min(1, 900 / (s.el.offsetWidth || 400));
        s.el.style.visibility = 'visible';
        const ui = E('back.out(1.8)')(clamp((t - s.a) / 0.3)), uo = E('power2.in')(clamp((t - s.b) / 0.25));
        s.el.style.opacity = f3(clamp((t - s.a) / 0.1) * (1 - uo));
        s.el.style.transform = `rotate(${f2(-14 * (1 - ui) - 1.2 + 0.6 * Math.sin(TAU * 0.4 * t) + uo * 20)}deg) scale(${f3(s.fit)})`;
      }
    }

    // ================================================================ the frame
    function render(t) {
      // ---- camera -> layers (+ a 12 fps stop-motion boil of half a pixel)
      const cs = camAt(t), z = cs.z, rot = cs.r, boil = Math.floor(t * 12);
      for (const Ly of layerList) {
        Ly.s = (PERS + Ly.d) / (PERS + Ly.d - z);
        const k = PERS / (PERS + Ly.d - z), jx = (hash(boil, Ly.idx) - 0.5) * 1.1, jy = (hash(boil, Ly.idx + 40) - 0.5) * 1.1;
        Ly.tx = -cs.x * k + jx; Ly.ty = -cs.y * k + jy; Ly.r = rot * Math.PI / 180;
        Ly.el.style.transform = `translate(${f2(Ly.tx)}px,${f2(Ly.ty)}px) rotate(${f3(rot)}deg) scale(${(Ly.s).toFixed(5)})`;
      }
      {
        const [ax0, ay0] = proj(archL, OPEN.x0 - 14, OPEN.y0 - 14), [ax1, ay1] = proj(archL, OPEN.x1 + 14, OPEN.y1 + 6);
        inside.style.clipPath = `inset(${f1(ay0)}px ${f1(1080 - ax1)}px ${f1(1920 - ay1)}px ${f1(ax0)}px round ${(210 * archL.s).toFixed(0)}px ${(210 * archL.s).toFixed(0)}px 0 0)`;
      }
      // ---- items
      for (const Ly of layerList) Ly.nvis = 0;
      layers.hud.nvis = 0;
      for (const it of items) if (runItem(it, t)) it.layer.nvis++;
      // ---- light: pool (multiply), warm glow (soft-light), per-layer drop shadows away from the light
      const li = light.at(t), nt = clamp(li.night);
      const c0 = mix('#FFFFFF', '#C8CFEA', nt), c1 = mix('#F5E9D6', '#7F88B8', nt), c2 = mix('#C7A587', '#2F3762', nt);
      shadeEl.style.background = `radial-gradient(circle ${f1(li.R)}px at ${f1(li.x)}px ${f1(li.y)}px, ${c0} 0%, ${c1} 52%, ${c2} 100%)`;
      warmEl.style.background = `radial-gradient(circle ${f1(li.R * 0.8)}px at ${f1(li.x)}px ${f1(li.y)}px, rgba(255,214,140,.95), rgba(255,170,90,0))`;
      warmEl.style.opacity = f3(clamp(li.warm) * (1 - 0.7 * nt));
      nightEl.style.opacity = f3(nt * 0.38);
      for (const Ly of layerList) {
        const vis = Ly.name === 'sky' || Ly.name === 'arch' || Ly.name === 'fore' || Ly.nvis > 0;
        if (vis !== Ly.shown) { Ly.el.style.display = vis ? 'block' : 'none'; Ly.shown = vis; }
        if (!vis || !Ly.lift) continue;
        const [cx, cy] = proj(Ly, 540, 900), vx = cx - li.x, vy = cy - li.y, dd = Math.hypot(vx, vy) || 1, g = Ly.lift * Ly.s;
        const ox = vx / dd * g * 0.9 + g * 0.15, oy = vy / dd * g * 0.9 + g * 0.45;
        Ly.inner.style.filter = `drop-shadow(${f1(ox)}px ${f1(oy)}px ${f1(3 + g * 0.5)}px rgba(${nt > 0.5 ? '6,8,24' : '30,16,8'},${f2(0.36 + 0.16 * nt)}))`;
      }
      // ---- world decor
      if (layers.sky.rays) layers.sky.rays.style.transform = `rotate(${f2(lp(t, layers.sky.spin) / TAU * 360 / 14)}deg)`;
      const cv = clamp(curtain.at(t).c);
      archL.cur.style.transform = `translateY(${f1(-(1 - cv) * (archL.curH + 60))}px)`;
      archL.cur.style.visibility = cv < 0.005 ? 'hidden' : 'visible';
      archL.curL.setAttribute('transform', `rotate(${f2(0.8 * Math.sin(lp(t, 0.21)))} ${OPEN.x0} ${OPEN.y0})`);
      archL.curR.setAttribute('transform', `rotate(${f2(-0.8 * Math.sin(lp(t, 0.21) + 1))} ${1080 - OPEN.x0} ${OPEN.y0})`);
      archL.crest.style.transform = `rotate(${f2(3 * Math.sin(lp(t, 0.18)))}deg)`;
      foreStars.forEach(s => s.g.setAttribute('transform', `rotate(${f2(4 * Math.sin(lp(t, 0.37) + s.ph))} ${s.x} ${s.y})`));
      foreL.aud.forEach((a, i) => a.setAttribute('transform', `translate(0 ${f1(4 * Math.sin(lp(t, 0.5) + +a.dataset.p))})`));
      // ---- text + grain
      updateCaptions(t);
      updateSources(t);
      grainEl.style.background = `url(${[TX.g1, TX.g2, TX.g3][boil % 3]}) ${(boil * 37) % 256}px ${(boil * 91) % 256}px/256px 256px`;
    }

    // ================================================================ finish (main.js calls it after the scenes)
    W.finish = () => {
      curtain.key(D - 0.55, { c: CUR0 }, 0.55, 'none');            // loop tail: D arrives at frame 0's curtain, moving up
      buildCaptions();
      S.frame(render);
    };
    W.render = render;
    for (const fn of EXT) fn(W, S, FILM, U);                  // engine/c/beats.js, then film/props.js (WORLD.extend)
    return W;
  }
  window.WORLD = { create, extend: fn => EXT.push(fn), VERSION: 'C engine v1, 2026-12-18' };
})();
