/* Studio kit — components shared by studio films (spec: promos/studio/SPEC-vox-jam.md §3-§8).
   Coordinates are px on the 1080x1920 frame. "World" objects live in K.world (moved by the camera rig);
   "screen" objects live in K.screen (HUD, captions, bubbles, source tags) and never move with the camera.

   Conventions for scene builders
   - Every object returned by a factory is an absolutely positioned <div> "holder" centred on (x, y) with an inner
     wrapper `.inner`. Orbit/automation code writes the holder's transform every frame; GSAP tweens target `.inner`
     (scale, rotation, opacity, y-offsets) so the two never fight.
   - Use only the ease names in K.E (SPEC §7.1). Red (K.C.red) only on the answer word (data-answer).
   - Emit sounds with S.sfx(name, t, {...}) using SPEC §11 names; everything a viewer sees land should make a sound.
*/
(function () {
  const C = {
    ink: '#0D1330', deep: '#1B2456', abyss: '#070A1C', orbit: '#34407A', mist: '#8F98C9', cream: '#F6F0E4', shade: '#D9D0BF',
    yellow: '#FFD23F', yellowDeep: '#5C4300', lilac: '#9B8CFF', lilacDeep: '#3E338F', mint: '#3DDBB5', mintDeep: '#0F6B55',
    tints: ['#C9C1FF', '#A9EBD9', '#FFE7A0', '#C4C9E6'], jams: ['#B07CFF', '#FFA94D', '#FFC04D', '#5FD39A', '#3BB8C9', '#E58BFF'],
    red: '#FF2D3D', redDeep: '#7A0E1E',
  };
  const F = {
    display: "'Dela Gothic One', 'Zen Kaku Gothic New', sans-serif",
    head: "'Zen Kaku Gothic New', sans-serif",
    round: "'M PLUS Rounded 1c', 'Zen Maru Gothic', sans-serif",
    whisper: "'Shippori Mincho B1', serif",
  };
  const NS = 'http://www.w3.org/2000/svg';
  const SVGTAGS = /^(svg|g|path|rect|circle|ellipse|line|polyline|polygon|text|tspan|defs|clipPath|linearGradient|radialGradient|stop|filter|feGaussianBlur|mask|use|symbol)$/;

  function el(tag, attrs = {}, parent, html) {
    const e = SVGTAGS.test(tag) ? document.createElementNS(NS, tag) : document.createElement(tag);
    for (const k in attrs) {
      if (k === 'style' && typeof attrs[k] === 'object') Object.assign(e.style, attrs[k]);
      else if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
    }
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  function svg(w, h, parent, inner = '', style = {}) {
    const s = el('svg', { width: w, height: h, viewBox: `0 0 ${w} ${h}`, style: Object.assign({ position: 'absolute', left: 0, top: 0, overflow: 'visible' }, style) }, parent);
    s.innerHTML = inner;
    return s;
  }
  // holder centred at (x, y) with an inner wrapper; returns holder (holder.inner, holder.w, holder.h)
  function holder(parent, x, y, w, h, cls = '') {
    const d = el('div', { class: 'hold ' + cls, style: { position: 'absolute', left: '0px', top: '0px', width: w + 'px', height: h + 'px', transformOrigin: '50% 50%' } }, parent);
    const inner = el('div', { class: 'inner', style: { position: 'absolute', inset: '0', transformOrigin: '50% 50%' } }, d);
    d.inner = inner; d.w = w; d.h = h; d.px = x; d.py = y;
    place(d, x, y);
    return d;
  }
  function place(d, x, y, s = 1, r = 0, z) {
    d.px = x; d.py = y;
    d.style.transform = `translate(${(x - d.w / 2).toFixed(2)}px, ${(y - d.h / 2).toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${s.toFixed(4)})`;
    if (z !== undefined) d.style.zIndex = z;
  }

  // ---------------------------------------------------------------- eases (SPEC §7.1)
  const E = {};
  function eases() {
    CustomEase.create('slam', 'M0,0 C0.08,0.72 0.16,1.12 0.3,1.06 0.46,0.99 0.62,1 1,1');
    CustomEase.create('squashLand', 'M0,0 C0.14,0 0.27,0.6 0.4,1.06 0.52,1.12 0.62,0.96 0.74,1.01 0.86,1 0.93,1 1,1');
    CustomEase.create('camLand', 'M0,0 C0.3,0 0.2,1.018 0.58,1.006 0.75,1 0.9,1 1,1');
    Object.assign(E, {
      enter: 'back.out(1.7)', enterSmall: 'back.out(2.4)', slam: 'slam', squashLand: 'squashLand', exit: 'power2.in',
      camBig: 'expo.inOut', camSmall: 'power3.inOut', camLand: 'camLand', spring: 'elastic.out(1,0.35)', spinUp: 'power2.in',
      spinDown: 'expo.out', float: 'sine.inOut', flipIn: 'power2.in', flipOut: 'power2.out',
    });
  }

  // ---------------------------------------------------------------- stage + camera rig (SPEC §6, §7.4, §8.1)
  const K = { C, F, E, el, svg, holder, place };
  function stage(S, root) {
    eases();
    Object.assign(root.style, { position: 'absolute', inset: '0', overflow: 'hidden', background: C.ink });
    const bg = el('div', { style: { position: 'absolute', inset: '0', background: `radial-gradient(70% 52% at 50% 44.8%, ${C.deep} 0%, ${C.ink} 70%, ${C.abyss} 100%)` } }, root);
    // polar grid: circles every 120 px + 24 spokes, rotating -6 deg/s (beat breathing)
    const gh = el('div', { style: { position: 'absolute', left: '540px', top: '860px', width: '0', height: '0' } }, root);
    let g = '';
    for (let r = 120; r <= 1320; r += 120) g += `<circle cx="0" cy="0" r="${r}" fill="none" stroke="${C.orbit}" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`;
    for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12; g += `<line x1="${Math.cos(a) * 120}" y1="${Math.sin(a) * 120}" x2="${Math.cos(a) * 1400}" y2="${Math.sin(a) * 1400}" stroke="${C.orbit}" stroke-width="1.5"/>`; }
    const grid = svg(10, 10, gh, `<g class="grid">${g}</g>`, { opacity: .25 });
    const gridG = grid.querySelector('.grid');
    const world = el('div', { id: 'world', style: { position: 'absolute', left: '0', top: '0', width: '1080px', height: '1920px', transformOrigin: '0 0' } }, root);
    const vig = el('div', { style: { position: 'absolute', inset: '0', pointerEvents: 'none', background: `radial-gradient(78% 62% at 50% 46%, rgba(7,10,28,0) 52%, rgba(7,10,28,.55) 100%)` } }, root);
    const screen = el('div', { id: 'screen', style: { position: 'absolute', inset: '0' } }, root);
    const flash = el('div', { style: { position: 'absolute', inset: '24px', border: `3px solid ${C.cream}`, borderRadius: '28px', opacity: 0, pointerEvents: 'none' } }, root);
    // grain: 4 seeded 512 px tiles, index floor(frame/2) mod 4, 5% overlay
    const tiles = [];
    for (let k = 0; k < 4; k++) {
      const cv = el('canvas', { width: 512, height: 512 }), cx = cv.getContext('2d'), im = cx.createImageData(512, 512), r = STUDIO.rng(101 + k);
      for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
      cx.putImageData(im, 0, 0); tiles.push(`url(${cv.toDataURL()})`);
    }
    const grain = el('div', { style: { position: 'absolute', inset: '0', mixBlendMode: 'overlay', opacity: '.07', pointerEvents: 'none' } }, root);
    // camera state (tweened by scenes): cx, cy = world point at frame centre (540, 860); ls = ln(scale); r = roll (deg)
    const cam = { cx: 540, cy: 860, ls: 0, r: 0, dx: 0, dy: 0 };
    const shakes = [];      // [t0, A]
    const D = S.D;
    const P1 = D / Math.max(1, Math.round(D / 8)), P2 = D / Math.max(1, Math.round(D / 4));
    const gridState = { rot: 0, breath: 0 };
    S.tl.fromTo(gridState, { rot: 0 }, { rot: -15 * Math.max(1, Math.round(6 * D / 15)), duration: D, ease: 'none' }, 0);   // ≈ -6°/s, total a multiple of 15° (24 spokes) so the loop seam is invisible
    S.frame(t => {
      let x = 0, y = 0, rr = 0;
      for (const [t0, A, sd] of shakes) {
        const u = t - t0; if (u < 0 || u > .7) continue;
        const e = A * Math.exp(-u / .12);
        x += e * (Math.sin(2 * Math.PI * 23 * u + sd) + .6 * Math.sin(2 * Math.PI * 37 * u + 2 * sd));
        y += e * (Math.sin(2 * Math.PI * 29 * u + 3 * sd) + .6 * Math.sin(2 * Math.PI * 41 * u + sd));
        rr += .4 * Math.exp(-u / .12) * Math.sin(2 * Math.PI * 19 * u + sd) * (A / 10);
      }
      const s = Math.exp(cam.ls) * (1 + .010 * Math.sin(2 * Math.PI * t / P2));
      const rot = cam.r + .8 * Math.sin(2 * Math.PI * t / P1) + rr;
      world.style.transform = `translate(${540 + x + cam.dx}px, ${860 + y + cam.dy}px) rotate(${rot.toFixed(3)}deg) scale(${s.toFixed(5)}) translate(${-cam.cx}px, ${-cam.cy}px)`;
      const bt = (t % S.B) / S.B, br = Math.exp(-bt * 6);
      gridG.setAttribute('transform', `rotate(${gridState.rot.toFixed(2)}) scale(${(1 + .012 * br).toFixed(4)})`);
      grid.style.opacity = (.25 + .08 * br * (gridState.breath)).toFixed(3);
      grain.style.backgroundImage = tiles[Math.floor(t * 30) % 4];
    });
    Object.assign(K, { root, bg, world, screen, vig, flashEl: flash, grain, cam, shakes, gridState });
    K.shake = (t, A) => shakes.push([t, A, (t * 7.31) % 6.28]);
    // camera helpers: move(t, {cx, cy, s, r}, dur, ease)
    K.camTo = (t, o, dur = .6, ease = E.camSmall) => {
      const to = {};
      if (o.cx !== undefined) to.cx = o.cx; if (o.cy !== undefined) to.cy = o.cy; if (o.r !== undefined) to.r = o.r;
      if (o.s !== undefined) to.ls = Math.log(o.s);
      if (o.dx !== undefined) to.dx = o.dx; if (o.dy !== undefined) to.dy = o.dy;
      S.tl.to(cam, Object.assign({ duration: dur, ease }, to), t);
    };
    K.camSet = (t, o) => { const to = {}; for (const k in o) to[k === 's' ? 'ls' : k] = k === 's' ? Math.log(o[k]) : o[k]; S.tl.set(cam, to, t); };
    K.shutter = t => { S.tl.fromTo(flash, { opacity: 1 }, { opacity: 0, duration: .2, ease: 'power2.out', immediateRender: false }, t); };
    return K;
  }

  // ---------------------------------------------------------------- display type (SPEC §4 "sticker slab")
  let styled = false;
  function css() {
    if (styled) return; styled = true;
    el('style', {}, document.head, `
      .stk{position:absolute;white-space:pre;text-align:center;font-feature-settings:"palt" 1;line-height:1.08;letter-spacing:-0.01em}
      .stk .c{position:relative;display:inline-block;isolation:isolate;transform-origin:50% 100%}
      .stk .c::before{content:attr(data-ch);position:absolute;left:0;top:0;z-index:-1;color:transparent;-webkit-text-stroke:var(--sw) var(--ink);text-shadow:var(--ext)}
      .cap{position:absolute;left:80px;width:860px;top:1336px;text-align:center;font:700 54px/1.36 ${F.head};letter-spacing:.02em;font-feature-settings:"palt" 1;color:${C.cream}}
      .cap .c{position:relative;display:inline-block;isolation:isolate}
      .cap .c::before{content:attr(data-ch);position:absolute;left:0;top:0;z-index:-1;color:transparent;-webkit-text-stroke:10px ${C.ink};text-shadow:0 4px 0 ${C.abyss},0 0 22px rgba(7,10,28,.85)}
      .pill{position:absolute;white-space:nowrap;font-feature-settings:"palt" 1}
    `);
  }
  // word(parent, text, {x, y, size, font, fill, ink, ext ('yellow'|'red'|color), sw}) ; '\n' = row break
  function word(parent, text, o = {}) {
    css();
    const size = o.size || 120, ink = o.ink || C.ink;
    const sw = o.sw ?? (size >= 90 ? 12 : 8);
    const extCol = o.extCol || (o.fill === C.yellow ? C.yellowDeep : o.fill === C.red ? C.redDeep : C.abyss);
    const steps = o.steps ?? (o.fill === C.red ? 10 : Math.max(4, Math.round(size / 14)));
    const ext = Array.from({ length: steps }, (_, k) => `0 ${k + 1}px 0 ${extCol}`).concat([`0 ${steps + 8}px 22px rgba(7,10,28,.5)`]).join(',');
    const d = el('div', {
      class: 'stk', 'data-answer': o.answer ? '1' : null, style: {
        left: (o.x ?? 540) + 'px', top: (o.y ?? 900) + 'px', transform: 'translate(-50%,-50%)',
        font: `${o.weight || 400} ${size}px ${o.font || F.display}`, color: o.fill || C.cream, opacity: o.opacity ?? 0,
        '--sw': sw + 'px', '--ink': ink, '--ext': ext,
      }
    }, parent);
    d.style.setProperty('--sw', sw + 'px'); d.style.setProperty('--ink', ink); d.style.setProperty('--ext', ext);
    String(text).split('\n').forEach((row, i, arr) => {
      for (const ch of row) el('span', { class: 'c', 'data-ch': ch }, d, ch === ' ' ? '&nbsp;' : ch);
      if (i < arr.length - 1) el('br', {}, d);
    });
    return d;
  }
  const cs = d => Array.from(d.querySelectorAll('.c'));
  // pop-flip (default in): per char from yPercent 80, rotationX -80
  function popFlip(S, d, t, o = {}) {
    const c = cs(d);
    S.tl.set(d, { opacity: 1 }, t);
    S.tl.fromTo(c, { yPercent: 80, rotationX: -80, opacity: 0, transformOrigin: '50% 100%' },
      { yPercent: 0, rotationX: 0, opacity: 1, duration: .42, ease: 'back.out(2.2)', stagger: o.stagger ?? .028 }, t);
    if (o.sfx !== false) S.sfx('tuned_pop', t + .04, { gain: .7, note: o.note || 'A5', pan: ((o.x ?? 540) - 540) / 540 * .6 });
    return t + .42 + c.length * (o.stagger ?? .028);
  }
  // slam (numbers, answer): from scale 2.4; landing of each char quantized by caller; flash ring on land
  function slam(S, d, t, o = {}) {
    const c = cs(d), st = o.stagger ?? .05;
    S.tl.set(d, { opacity: 1 }, t);
    S.tl.fromTo(c, { scale: 2.4, opacity: 0 }, { scale: 1, opacity: 1, duration: .28, ease: E.slam, stagger: st }, t);
    const land = t + .28 * .3 + (c.length - 1) * st;
    if (o.ring !== false) ring(S, d.parentNode, o.x ?? 540, o.y ?? 900, t + .09, o.ringColor);
    return land;
  }
  function scatter(S, d, t, o = {}) {
    const c = cs(d), r = STUDIO.rng(o.seed || 11);
    S.tl.to(c, { y: -40, rotation: () => (r() - .5) * 36, opacity: 0, duration: .25, ease: 'power2.in', stagger: { each: .012, from: 'end' } }, t);
    S.tl.set(d, { opacity: 0 }, t + .25 + c.length * .012);
  }
  function ring(S, parent, x, y, t, color) {      // 1-frame cream flash ring r 80 -> 420
    const s = svg(10, 10, parent, `<circle cx="0" cy="0" r="80" fill="none" stroke="${color || C.cream}" stroke-width="6"/>`, { left: x + 'px', top: y + 'px', opacity: 0 });
    const c = s.querySelector('circle');
    S.tl.set(s, { opacity: 1 }, t);
    S.tl.fromTo(c, { attr: { r: 80 }, opacity: 1 }, { attr: { r: 420 }, opacity: 0, duration: .35, ease: 'power2.out', immediateRender: false }, t);
    return s;
  }
  // marker underline behind a word: rough yellow path drawn 0->100%
  function marker(S, parent, x, y, w, t, color) {
    const s = svg(w, 30, parent, `<path d="M4 18 C ${w * .3} 10, ${w * .6} 24, ${w - 4} 14" fill="none" stroke="${color || C.yellow}" stroke-opacity=".85" stroke-width="14" stroke-linecap="round"/>`, { left: (x - w / 2) + 'px', top: (y - 15) + 'px' });
    S.tl.fromTo(s.querySelector('path'), { drawSVG: '0%' }, { drawSVG: '100%', duration: .3, ease: 'power3.out' }, t);
    return s;
  }

  // pill label (M PLUS 800)
  function pill(parent, text, o = {}) {
    css();
    const size = o.size || 40;
    const d = el('div', {
      class: 'pill', style: {
        left: (o.x ?? 540) + 'px', top: (o.y ?? 900) + 'px', transform: 'translate(-50%,-50%)', font: `800 ${size}px ${F.round}`,
        color: o.fg || C.ink, background: o.bg || C.cream, padding: `${Math.round(size * .32)}px ${Math.round(size * .62)}px`, borderRadius: '999px',
        border: o.border || `4px solid ${C.ink}`, boxShadow: `0 ${Math.round(size / 5)}px 0 rgba(7,10,28,.55)`, opacity: o.opacity ?? 0,
      }
    }, parent, text);
    return d;
  }

  // ---------------------------------------------------------------- captions (SPEC §5): exact pages, '／' = row break
  // pages: [{li, text, whisper?}] in order; colours: [[word, color], ...]
  function captions(S, pages, colours = []) {
    css();
    const lineIdx = {};    // running char offset per line
    const out = [];
    pages.forEach((pg, k) => {
      const flat = pg.text.replace(/／/g, '');
      const line = S.L[pg.li], lt = line.text;
      const norm = s => s.replace(/24/g, '二十四').replace(/10分の1/g, '十分の一').replace(/6/g, '六');
      const start = lt.indexOf(norm(flat), lineIdx[pg.li] || 0);
      if (start < 0) throw new Error('caption page not in line ' + (pg.li + 1) + ': ' + flat);
      lineIdx[pg.li] = start + norm(flat).length;
      const t0 = charTime(S, pg.li, start), t1 = charTime(S, pg.li, start + norm(flat).length - 1, true);
      out.push({ pg, t0, t1 });
    });
    out.forEach((o, k) => {
      const nxt = out[k + 1];
      const end = Math.max(o.t0 + .9, nxt ? Math.min(nxt.t0 - .06, Math.max(o.t1 + .35, o.t0 + .9)) : o.t1 + .5);
      const d = el('div', { class: 'cap', style: { opacity: 0 } }, K.screen);
      if (o.pg.whisper) Object.assign(d.style, { font: `500 52px/1.4 ${F.whisper}`, letterSpacing: '.08em', fontFeatureSettings: '"palt" 0' });
      const colors = [];
      const txt = o.pg.text;
      const marks = Array(txt.length).fill(null);
      for (const [w, col] of colours) { let i = -1; while ((i = txt.indexOf(w, i + 1)) >= 0) for (let j = i; j < i + w.length; j++) marks[j] = col; }
      const chars = [];
      [...txt].forEach((ch, i) => {
        if (ch === '／') { el('br', {}, d); return; }
        const sp = el('span', { class: 'c', 'data-ch': ch, style: { color: marks[i] || C.cream } }, d, ch);
        chars.push(sp);
      });
      const t0 = o.t0 - .06;
      S.tl.set(d, { opacity: 1 }, t0);
      if (o.pg.whisper) {
        S.tl.fromTo(chars, { opacity: 0, filter: 'blur(10px)' }, { opacity: .88, filter: 'blur(0px)', duration: .7, ease: 'sine.out', stagger: .045 }, t0);
        const ul = svg(860, 10, d, `<path d="M40 4 H820" stroke="${C.cream}" stroke-opacity=".6" stroke-width="1.5"/>`, { top: '128px' });
        S.tl.fromTo(ul.querySelector('path'), { drawSVG: '0%' }, { drawSVG: '100%', duration: Math.max(.5, o.t1 - o.t0), ease: 'none' }, o.t0);
      } else {
        S.tl.fromTo(chars, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .26, ease: 'power3.out', stagger: .014 }, t0);
      }
      S.tl.to(d, { y: -12, opacity: 0, duration: .15, ease: 'power2.in' }, Math.min(end, S.D - .9));
    });
    return out;
  }
  // time at which character k of line li is spoken (start, or end if `end`)
  function charTime(S, li, k, end) {
    const line = S.L[li];
    let pos = 0;
    for (const p of line.phrases) {
      const n = p.text.length;
      if (k < pos + n) {
        const raw = p.text.replace(/[、。？！]/g, '').length || 1;
        const before = p.text.slice(0, k - pos + (end ? 1 : 0)).replace(/[、。？！]/g, '').length;
        return p.t0 + (p.t1 - p.t0) * Math.min(1, before / raw);
      }
      pos += n;
    }
    return line.t1;
  }

  // ---------------------------------------------------------------- HUD (SPEC §8.2)
  function hud(S, o = {}) {
    css();
    const h = el('div', { style: { position: 'absolute', left: '0', top: '0', width: '1080px', height: '400px', opacity: .6 } }, K.screen);
    const R = 48, segs = [];
    let paths = '';
    for (let k = 0; k < 7; k++) {
      const a0 = -90 + k * (360 / 7) + 3, a1 = -90 + (k + 1) * (360 / 7) - 3;
      const p = (a) => [112 + R * Math.cos(a * Math.PI / 180), 262 + R * Math.sin(a * Math.PI / 180)];
      const [x0, y0] = p(a0), [x1, y1] = p(a1);
      const d = `M${x0.toFixed(2)} ${y0.toFixed(2)} A${R} ${R} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
      paths += `<path d="${d}" fill="none" stroke="${C.orbit}" stroke-width="10" stroke-linecap="butt"/><path class="seg" d="${d}" fill="none" stroke="${C.yellow}" stroke-width="10"/>`;
    }
    const sv = svg(1080, 400, h, `<g class="ring">${paths}</g><circle class="burst" cx="112" cy="262" r="48" fill="none" stroke="${C.yellow}" stroke-width="5" opacity="0"/>`);
    sv.querySelectorAll('.seg').forEach(s => { segs.push(s); S.tl.set(s, { drawSVG: '0%' }, 0); });
    const glyph = el('div', { style: { position: 'absolute', left: '112px', top: '262px', transform: 'translate(-50%,-52%)', font: `400 60px ${F.display}`, color: C.yellow, textShadow: `0 4px 0 ${C.yellowDeep}` } }, h, '？');
    const glyph2 = el('div', { style: { position: 'absolute', left: '112px', top: '262px', transform: 'translate(-50%,-52%)', font: `400 60px ${F.display}`, color: C.yellow, textShadow: `0 4px 0 ${C.yellowDeep}`, opacity: 0 } }, h, '！');
    const qbox = el('div', { style: { position: 'absolute', left: '186px', top: '232px', height: '64px', perspective: '400px' } }, h);
    const texts = {};
    function text(key, html) {
      const d = el('div', { style: { position: 'absolute', left: '0', top: '0', whiteSpace: 'nowrap', font: `800 44px ${F.round}`, color: C.cream, textShadow: `0 3px 0 ${C.abyss}`, transformOrigin: '0 50%', opacity: 0, display: 'flex', alignItems: 'center', gap: '10px' } }, qbox, html);
      texts[key] = d; return d;
    }
    const api = {
      el: h, segs, glyph, glyph2, texts, text,
      show: (key, t) => S.tl.set(texts[key], { opacity: 1, rotationX: 0 }, t),
      flip: (from, to, t) => {
        S.tl.to(texts[from], { rotationX: 90, duration: .14, ease: 'power2.in' }, t).set(texts[from], { opacity: 0 }, t + .14);
        S.tl.fromTo(texts[to], { rotationX: -90, opacity: 1 }, { rotationX: 0, duration: .2, ease: 'power3.out', immediateRender: false }, t + .14);
        S.sfx('flip_tag', t, { gain: .6 });
      },
      fill: (k, t) => {
        S.tl.to(segs[k], { drawSVG: '100%', duration: .3, ease: 'power3.out' }, t);
        S.tl.fromTo(sv.querySelector('.ring'), { scale: 1.15, svgOrigin: '112 262' }, { scale: 1, svgOrigin: '112 262', duration: .3, ease: 'back.out(3)', immediateRender: false }, t);
        S.sfx('lock_click', t, { gain: .8 });
      },
      drain: (t) => { segs.slice().reverse().forEach((s, i) => { S.tl.to(s, { drawSVG: '0%', duration: .06, ease: 'none' }, t + i * .055); S.sfx('tick', t + i * .055, { gain: .6, pitch: -i }); }); },
      answer: (t) => {
        S.tl.to(sv.querySelector('.ring'), { rotation: 360, svgOrigin: '112 262', duration: .5, ease: 'power3.inOut' }, t);
        S.tl.to(glyph, { scale: 0, rotation: 90, duration: .18, ease: 'power2.in' }, t).fromTo(glyph2, { scale: 0, opacity: 1, rotation: -90 }, { scale: 1, rotation: 0, duration: .35, ease: 'back.out(3)', immediateRender: false }, t + .18);
        S.tl.fromTo(sv.querySelector('.burst'), { attr: { r: 48 }, opacity: 1 }, { attr: { r: 120 }, opacity: 0, duration: .4, ease: 'power2.out', immediateRender: false }, t + .2);
      },
      opacity: (v, t, d = .3) => S.tl.to(h, { opacity: v, duration: d, ease: 'power2.out' }, t),
    };
    return api;
  }

  // ---------------------------------------------------------------- tease bubble (SPEC §8.3)
  function bubble(S, text, tIn, tOut, o = {}) {
    css();
    const b = el('div', { style: { position: 'absolute', left: '0', top: '0', opacity: 0 } }, K.screen);
    const box = el('div', {
      style: {
        position: 'absolute', right: (1080 - (o.right ?? 930)) + 'px', top: ((o.y ?? 1262) - 38) + 'px', height: '76px', display: 'flex', alignItems: 'center', gap: '14px', padding: '0 30px 0 16px',
        background: C.yellow, borderRadius: '38px', boxShadow: '0 10px 20px rgba(7,10,28,.5)', font: `800 40px ${F.round}`, color: C.ink, whiteSpace: 'nowrap', transformOrigin: '20% 100%',
      }
    }, document.body);
    box.innerHTML = `<span style="display:inline-flex;width:44px;height:44px;border-radius:22px;background:${C.ink};color:${C.yellow};font:400 30px ${F.display};align-items:center;justify-content:center">？</span><span>${text}</span>${o.icon || ''}<span style="position:absolute;left:28px;bottom:-14px;width:0;height:0;border-left:10px solid transparent;border-right:14px solid transparent;border-top:16px solid ${C.yellow}"></span>`;
    // move box into a positioned wrapper so right-anchoring works inside screen
    const wrap = el('div', { style: { position: 'absolute', left: '0', top: '0', width: '1080px', height: '1920px' } }, b);
    wrap.appendChild(box);
    S.tl.set(b, { opacity: 1 }, tIn);
    S.tl.fromTo(box, { x: 250, y: -80, rotation: 18, scale: .4, opacity: 0 }, { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: .45, ease: 'back.out(1.7)' }, tIn);
    for (let t = S.qUp(tIn + .45, 2), k = 0; t < tOut - .1; t += S.B / 2, k++) S.tl.to(box, { rotation: k % 2 ? 3 : -3, y: k % 2 ? -4 : 0, duration: S.B / 2, ease: E.float }, t);
    S.tl.to(box, { scale: 1.15, duration: .08, ease: 'power2.out' }, tOut).to(box, { scale: 0, opacity: 0, duration: .14, ease: 'power2.in' }, tOut + .08);
    // confetti
    const r = STUDIO.rng(text.length * 13);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + r(), dist = 60 + 60 * r();
      const dot = el('div', { style: { position: 'absolute', left: ((o.right ?? 930) - 150) + 'px', top: (o.y ?? 1262) + 'px', width: '10px', height: '10px', borderRadius: '5px', background: C.yellow, opacity: 0 } }, wrap);
      S.tl.fromTo(dot, { x: 0, y: 0, opacity: 1 }, { x: Math.cos(a) * dist, y: Math.sin(a) * dist, opacity: 0, duration: .35, ease: 'power2.out', immediateRender: false }, tOut + .1);
    }
    S.sfx('question_ping', tIn + .2, { gain: .8 });
    S.sfx('confetti_pop', tOut + .08, { gain: .7 });
    return box;
  }

  // ---------------------------------------------------------------- source tag (SPEC §8.16)
  function source(S, text, t0, t1) {
    const d = el('div', { style: { position: 'absolute', right: '70px', top: '214px', textAlign: 'right', font: `700 24px/1.35 ${F.round}`, color: C.mist, opacity: 0 } }, K.screen, text.replace(/／/g, '<br>'));
    S.tl.to(d, { opacity: .85, duration: .3 }, t0).to(d, { opacity: 0, duration: .3 }, t1);
    return d;
  }

  // ---------------------------------------------------------------- きみ (SPEC §8.4); origin = feet centre
  function spiralPath(cx, cy, turns = 2.5, r = 17) {
    let d = `M${cx} ${cy}`;
    for (let a = 0; a <= turns * 2 * Math.PI; a += .25) { const rr = r * a / (turns * 2 * Math.PI); d += ` L${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`; }
    return d;
  }
  function kimi(S, parent, x, y, o = {}) {
    const W = 260, Hh = 320;              // feet at (130, 300) inside the box
    const h = holder(parent, x, y - 150, W, Hh, 'kimi');
    const scarf = o.scarf || C.yellow;
    const s = svg(W, Hh, h.inner, `
      <ellipse cx="130" cy="302" rx="60" ry="11" fill="rgba(7,10,28,.4)"/>
      <g class="body">
        <path d="M78 300 L88 190 Q90 178 102 178 L158 178 Q170 178 172 190 L182 300 Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>
        <path class="armL" d="M90 200 Q66 236 70 262" fill="none" stroke="${C.ink}" stroke-width="20" stroke-linecap="round"/><path d="M90 200 Q66 236 70 262" fill="none" stroke="${C.cream}" stroke-width="13" stroke-linecap="round"/>
        <path class="armR" d="M170 200 Q194 236 190 262" fill="none" stroke="${C.ink}" stroke-width="20" stroke-linecap="round"/><path d="M170 200 Q194 236 190 262" fill="none" stroke="${C.cream}" stroke-width="13" stroke-linecap="round"/>
        <rect x="86" y="178" width="88" height="22" rx="8" fill="${scarf}" stroke="${C.ink}" stroke-width="3"/>
        <g transform="translate(130 238)"><g class="compass" opacity="0">
          <circle r="34" fill="${C.cream}" stroke="${C.ink}" stroke-width="4"/>
          <path d="M0 -26v7M0 26v-7M-26 0h7M26 0h-7" stroke="${C.ink}" stroke-width="3"/>
          <circle class="trail" r="44" fill="none" stroke="${C.yellow}" stroke-width="3" stroke-dasharray="6 10" opacity="0"/>
          <g class="needle"><path d="M0 -26 L6 0 L0 4 L-6 0Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="2"/><path d="M0 26 L6 0 L0 -4 L-6 0Z" fill="${C.ink}"/></g>
          <circle r="4" fill="${C.ink}"/>
        </g></g>
        <g class="head">
          <circle cx="130" cy="122" r="55" fill="${C.cream}" stroke="${C.ink}" stroke-width="4"/>
          <path d="M96 92 Q108 74 128 72" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>
          <g class="eyes"><g class="dots"><circle class="e1" cx="111" cy="120" r="8" fill="${C.ink}"/><circle class="e2" cx="149" cy="120" r="8" fill="${C.ink}"/></g>
            <g class="spirals" opacity="0" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"><path class="s1" d="${spiralPath(111, 120)}"/><path class="s2" d="${spiralPath(149, 120)}"/></g></g>
          <circle cx="96" cy="140" r="8" fill="#FFB8A6" opacity=".7"/><circle cx="164" cy="140" r="8" fill="#FFB8A6" opacity=".7"/>
          <path class="mouth" d="M120 146 Q130 154 140 146" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
        </g>
      </g>`);
    const q = sel => s.querySelector(sel);
    const k = { h, s, body: q('.body'), head: q('.head'), dots: q('.dots'), spirals: q('.spirals'), s1: q('.s1'), s2: q('.s2'), mouth: q('.mouth'), compass: q('.compass'), needle: q('.needle'), trail: q('.trail'), eyesG: q('.eyes') };
    // idle float (period divides D), blinks
    const D = S.D, P = D / (2 * Math.max(1, Math.round(D / 4.4))), seed = o.seed || 5;   // P and 2P both divide D (loop)
    S.frame(t => { k.body.setAttribute('transform', `translate(0 ${(5 * Math.sin(2 * Math.PI * t / P + seed)).toFixed(2)}) rotate(${(1.5 * Math.sin(2 * Math.PI * t / (P * 2) + seed)).toFixed(2)} 130 300)`); });
    const r = STUDIO.rng(seed * 31);
    for (let t = .9 + r() * 1.5; t < D - .5; t += 2.5 + r()) S.tl.to([q('.e1'), q('.e2')], { scaleY: .1, transformOrigin: '50% 50%', duration: .06, ease: 'power1.in', yoyo: true, repeat: 1 }, t);
    k.dizzy = (t0, t1) => {
      S.tl.set(k.dots, { opacity: 0 }, t0).set(k.spirals, { opacity: 1 }, t0);
      const beats = Math.max(1, (t1 - t0) / S.B);
      S.tl.fromTo(k.s1, { rotation: 0, svgOrigin: '111 120' }, { rotation: 360 * beats, svgOrigin: '111 120', duration: t1 - t0, ease: 'none' }, t0);
      S.tl.fromTo(k.s2, { rotation: 0, svgOrigin: '149 120' }, { rotation: -360 * beats, svgOrigin: '149 120', duration: t1 - t0, ease: 'none' }, t0);
      S.tl.fromTo(h.inner, { rotation: 0 }, { rotation: 4, duration: 1 / 16, ease: 'sine.inOut', yoyo: true, repeat: 9, transformOrigin: '50% 95%' }, t0);
      S.tl.set(h.inner, { rotation: 0 }, t0 + .63);
    };
    k.relief = (t) => {
      S.tl.to([k.s1, k.s2], { rotation: '-=540', duration: .5, ease: 'expo.out' }, t);
      S.tl.set(k.spirals, { opacity: 0 }, t + .45).set(k.dots, { opacity: 1 }, t + .45);
      sparkle(S, h.inner, 200, 60, t + .4);
    };
    k.hop = (t, hgt = 24) => {
      S.tl.to(h.inner, { scaleY: .9, transformOrigin: '50% 95%', duration: .08, ease: 'power2.out' }, t)
        .to(h.inner, { y: -hgt, scaleY: 1.04, duration: .16, ease: 'power2.out' }, t + .08)
        .to(h.inner, { y: 0, scaleY: 1, duration: .3, ease: E.squashLand }, t + .24);
      S.sfx('tuned_pop', t + .5, { gain: .35, note: 'D5' });
    };
    k.look = (t, dx, dy, d = .2) => S.tl.to(k.eyesG, { x: dx, y: dy, duration: d, ease: 'power2.out' }, t);
    k.mouth_ = (t, shape) => {
      const M = { smile: 'M120 146 Q130 154 140 146', flat: 'M120 149 Q130 149 140 149', wavy: 'M118 149 Q124 144 130 149 Q136 154 142 149', o: 'M126 148 Q130 140 134 148 Q130 156 126 148' };
      S.tl.to(k.mouth, { attr: { d: M[shape] }, duration: .2, ease: 'power2.out' }, t);
    };
    return k;
  }
  function sparkle(S, parent, x, y, t, col) {
    const s = svg(10, 10, parent, `<path d="M0 -26 L6 -6 L26 0 L6 6 L0 26 L-6 6 L-26 0 L-6 -6Z" fill="${col || C.yellow}"/>`, { left: x + 'px', top: y + 'px', opacity: 0 });
    S.tl.fromTo(s, { opacity: 1, scale: 0, rotation: -45 }, { scale: 1, rotation: 0, duration: .25, ease: 'back.out(3)', immediateRender: false }, t)
      .to(s, { opacity: 0, scale: .3, duration: .25, ease: 'power2.in' }, t + .35);
    S.sfx('shimmer', t, { gain: .5 });
    return s;
  }

  // ---------------------------------------------------------------- phone (SPEC §8.5)
  function phone(S, parent, x, y, o = {}) {
    const W = 300, Hh = 600;
    const h = holder(parent, x, y, W, Hh, 'phone');
    const s = svg(W, Hh, h.inner, `
      <rect x="6" y="22" width="${W - 12}" height="${Hh - 12}" rx="48" fill="rgba(7,10,28,.55)"/>
      <rect class="body" x="6" y="6" width="${W - 12}" height="${Hh - 12}" rx="48" fill="${C.cream}" stroke="${C.ink}" stroke-width="4"/>
      <rect class="screen" x="20" y="20" width="${W - 40}" height="${Hh - 40}" rx="32" fill="${C.deep}"/>
      <rect x="${W / 2 - 40}" y="32" width="80" height="14" rx="7" fill="${C.ink}"/>
      <g opacity=".2" stroke="${C.cream}" stroke-width="4" stroke-linecap="round"><path d="M50 70h40M200 70h50"/></g>
      <rect class="rim" x="6" y="6" width="${W - 12}" height="${Hh - 12}" rx="48" fill="none" stroke="${C.ink}" stroke-width="4"/>`);
    const slot = el('div', { style: { position: 'absolute', left: '30px', top: '140px', width: '240px', height: '320px' } }, h.inner);
    h.screenSlot = slot; h.svg = s;
    const P = S.D / Math.max(1, Math.round(S.D / 3));
    h._float = 0;
    return h;
  }

  // ---------------------------------------------------------------- profile card (SPEC §8.6); base 120x160 drawn at `scale`
  const HAIR = [
    'M-24 -4 C-26 -28 26 -28 24 -4 L24 6 C18 -8 -18 -8 -24 6Z',                                       // 0 bob
    'M-21 -6 C-21 -26 21 -26 21 -6 C14 -12 -14 -12 -21 -6Z M-8 -30 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0',     // 1 bun
    'M-23 -2 L-19 -20 L-11 -13 L-5 -26 L1 -15 L8 -27 L12 -14 L20 -21 L23 -2 C14 -10 -14 -10 -23 -2Z',       // 2 spiky
    'M-26 16 C-29 -16 -14 -28 0 -26 C14 -28 29 -16 26 16 C23 0 21 -9 14 -12 C5 -5 -10 -5 -19 -10 C-23 -2 -24 6 -26 16Z', // 3 long
    'M-24 -4 C-24 -26 24 -26 24 -4 L30 -4 C30 1 -30 1 -30 -4Z',                                         // 4 cap
    'M-24 -2 C-30 -14 -20 -30 -6 -26 C0 -32 14 -30 18 -22 C30 -20 30 -6 24 0 C18 -12 -18 -12 -24 -2Z',      // 5 wavy
  ];
  function card(S, parent, x, y, o = {}) {
    const W = 120, Hh = 160, r = STUDIO.rng(o.seed ?? 1);
    const tint = o.tint || C.tints[Math.floor(r() * 4)], hair = HAIR[o.hair ?? Math.floor(r() * HAIR.length)];
    const glasses = o.glasses ?? (r() < .25);
    const h = holder(parent, x, y, W, Hh + 24, 'card');
    const id = 'cc' + Math.floor(r() * 1e9);
    h.svg = svg(W, Hh + 24, h.inner, `
      <ellipse cx="60" cy="${Hh + 14}" rx="50" ry="10" fill="rgba(7,10,28,.38)"/>
      <clipPath id="${id}"><rect x="0" y="0" width="${W}" height="${Hh}" rx="18"/></clipPath>
      <g clip-path="url(#${id})">
        <rect x="0" y="0" width="${W}" height="${Hh}" fill="${C.cream}"/>
        <rect x="0" y="0" width="${W}" height="${Hh * .58}" fill="${tint}"/>
        <g transform="translate(60 ${Hh * .36})">
          <path d="M-30 ${Hh * .22} C-30 8 -16 2 0 2 C16 2 30 8 30 ${Hh * .22}Z" fill="${C.ink}"/>
          <circle cx="0" cy="-8" r="${o.big ? 23 : 22}" fill="${C.ink}"/>
          <path d="${hair}" transform="translate(0 -8)" fill="${C.ink}" stroke="${C.ink}" stroke-width="2"/>
          ${glasses ? `<g fill="none" stroke="${tint}" stroke-width="2.4"><circle cx="-8" cy="-7" r="6"/><circle cx="8" cy="-7" r="6"/><path d="M-2 -7h4"/></g>` : ''}
        </g>
        <rect x="14" y="${Hh * .66}" width="64" height="8" rx="4" fill="${C.shade}"/>
        <rect x="14" y="${Hh * .66 + 16}" width="44" height="8" rx="4" fill="${C.shade}"/>
        <path d="M96 ${Hh * .84} c-4-5-11-2-9 3 c1 3 6 6 9 8 c3-2 8-5 9-8 c2-5-5-8-9-3z" fill="none" stroke="${C.ink}" stroke-width="2.2"/>
        <g class="meter" opacity="0">${[0, 1, 2, 3, 4].map(i => `<circle class="md" cx="${18 + i * 14}" cy="${Hh * .9}" r="4.5" fill="${C.shade}"/>`).join('')}</g>
        <rect class="dark" x="0" y="0" width="${W}" height="${Hh}" fill="${C.abyss}" opacity="0"/>
        <rect class="glint" x="-60" y="-20" width="40" height="${Hh + 40}" fill="#fff" opacity="0" transform="rotate(30 60 80)"/>
      </g>
      <rect x="1.5" y="1.5" width="${W - 3}" height="${Hh - 3}" rx="17" fill="none" stroke="${C.ink}" stroke-width="3"/>
      <path d="M18 3 H102" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>`);
    h.dark = h.svg.querySelector('.dark'); h.meter = h.svg.querySelector('.meter'); h.md = [...h.svg.querySelectorAll('.md')]; h.glint = h.svg.querySelector('.glint');
    h.base = o.scale ?? 1;
    place(h, x, y, h.base);
    return h;
  }
  function glint(S, item, t) {
    if (!item.glint) return;
    S.tl.fromTo(item.glint, { x: -40, opacity: .14 }, { x: 200, opacity: .14, duration: .35, ease: 'power2.out', immediateRender: false }, t).set(item.glint, { opacity: 0 }, t + .36);
  }

  // ---------------------------------------------------------------- orbit engine (SPEC §7.3)
  // ring = orbit(S, {cx, cy, rx, ry, tilt, items, phase0, speed: [[t, revPerSec, ease?], ...], from, to, depth: true,
  //                  trails: false, breathe: .06, jitter: .04, scaleBase: 1})
  // Phase is integrated from the speed keyframes (piecewise; ease between keyframes: 'none' | 'in' | 'out' | 'step').
  // Items are positioned only while from <= t < to (before `from` they are left where scenes put them).
  function orbit(S, cfg) {
    const N = cfg.items.length, D = S.D, FS = 240;
    const kf = cfg.speed || [[0, .15]];
    const spd = t => {
      if (t <= kf[0][0]) return kf[0][1];
      for (let i = 0; i < kf.length - 1; i++) {
        const [a, va] = kf[i], [b, vb, e] = kf[i + 1];
        if (t < b) { const u = (t - a) / Math.max(1e-6, b - a); const w = e === 'step' ? 0 : e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) * (1 - u) : e === 'smooth' ? u * u * (3 - 2 * u) : u; return va + (vb - va) * w; }
      }
      return kf[kf.length - 1][1];
    };
    const ph = new Float64Array(Math.ceil(D * FS) + 2);
    ph[0] = cfg.phase0 || 0;
    for (let i = 1; i < ph.length; i++) ph[i] = ph[i - 1] + spd((i - .5) / FS) / FS;
    const phase = t => { const x = Math.min(Math.max(t, 0) * FS, ph.length - 1.001), i = Math.floor(x), f = x - i; return ph[i] * (1 - f) + ph[i + 1] * f; };
    const r = STUDIO.rng(cfg.seed || 17);
    const jit = cfg.items.map(() => (r() - .5) * 2 * (cfg.jitter ?? .04));
    const bseed = cfg.items.map(() => r() * 6.28);
    const fb = Math.max(1, Math.round(.7 * D)) / D;
    const c = cfg.center || { cx: cfg.cx, cy: cfg.cy, rx: cfg.rx, ry: cfg.ry, tilt: cfg.tilt || 0, k: 1 };
    const api = { phase, speed: spd, center: c, items: cfg.items, pos: null };
    const state = new Array(N);
    function pos(i, t, pOverride) {
      const p = pOverride === undefined ? phase(t) : pOverride;
      const a = 2 * Math.PI * (p + i / N) + jit[i];
      const br = 1 + (cfg.breathe ?? .06) * Math.sin(2 * Math.PI * fb * t + bseed[i]);
      const lx = c.rx * br * Math.cos(a), ly = c.ry * br * Math.sin(a);
      const tr = (c.tilt || 0) * Math.PI / 180;
      const x = c.cx + lx * Math.cos(tr) - ly * Math.sin(tr), y = c.cy + lx * Math.sin(tr) + ly * Math.cos(tr);
      const d = (Math.sin(a) + 1) / 2;
      return { x, y, d, a, rot: 8 * Math.cos(a) };
    }
    api.pos = pos;
    api.posAt = (i, p, t) => pos(i, t, p);   // same ring/jitter/breathing with an arbitrary phase (loop tails)
    S.frame(t => {
      const from = cfg.from ?? 0, to = cfg.to ?? 1e9;
      if (t < from || t >= to) return;
      cfg.items.forEach((it, i) => {
        if (it.free && it.free(t)) return;
        const P = pos(i, t);
        const sc = (it.base ?? 1) * (cfg.depth === false ? 1 : (.62 + .45 * P.d)) * (c.k ?? 1);
        place(it, P.x, P.y, sc, P.rot, 100 + Math.round(P.d * 100) + (cfg.z || 0));
        if (it.dark && cfg.depth !== false) it.dark.setAttribute('opacity', (.45 * (1 - P.d)).toFixed(3));
      });
    });
    return api;
  }

  Object.assign(K, { stage, word, cs, popFlip, slam, scatter, ring, marker, pill, captions, charTime, hud, bubble, source, kimi, sparkle, phone, card, glint, orbit, spiralPath });
  window.K = K;
})();
