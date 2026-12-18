/* C engine v1, 2026-12-18 — util.js of style C 紙のジオラマ (window.U). Byte-identical code to promos/vox-mere/film/util.js (from lab-paper).
   Load it right after studio.js and before engine/c/world.js. Reference: promos/studio/engine/c/API.md §15. */
/* lab-paper utilities: DOM/SVG helpers, procedural paper textures, pure keyframe + spring math.
   Every animated value in this film is a pure function of t (kf / spring / tables), evaluated in S.frame. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const U = {};
  U.el = function (tag, style, parent, html, attrs) {
    const e = document.createElement(tag);
    if (style) Object.assign(e.style, style);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  };
  U.svg = function (w, h, parent, inner, style, vb) {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('width', w); s.setAttribute('height', h);
    s.setAttribute('viewBox', vb || `0 0 ${w} ${h}`);
    Object.assign(s.style, { position: 'absolute', left: '0px', top: '0px', overflow: 'visible' }, style || {});
    s.innerHTML = inner || '';
    if (parent) parent.appendChild(s);
    return s;
  };
  const EC = {};
  U.ease = n => EC[n] || (EC[n] = gsap.parseEase(n));
  U.clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  U.lerp = (a, b, u) => a + (b - a) * u;
  // keyframes [[t, v, ease-into-this-key], ...]
  U.kf = function (t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const k = keys[i];
      if (t <= k[0]) {
        const p = keys[i - 1], d = k[0] - p[0];
        if (d <= 1e-9) return k[1];
        const u = (t - p[0]) / d;
        return p[1] + (k[1] - p[1]) * U.ease(k[2] || 'power2.inOut')(u);
      }
    }
    return keys[keys.length - 1][1];
  };
  // damped oscillation started at t0
  U.spring = (t, t0, amp, f = 3, decay = .25) => (t < t0 ? 0 : amp * Math.exp(-(t - t0) / decay) * Math.sin(2 * Math.PI * f * (t - t0)));
  U.bump = (t, t0, amp, decay = .1) => (t < t0 ? 0 : amp * Math.exp(-(t - t0) / decay) * Math.min(1, (t - t0) / .02));
  // integral table of a rate function: returns F(t) = ∫0..t rate
  U.integral = function (rate, D, dt = 1 / 1000) {
    const n = Math.ceil(D / dt) + 2, tab = new Float64Array(n);
    for (let i = 1; i < n; i++) tab[i] = tab[i - 1] + rate((i - .5) * dt) * dt;
    return t => { const x = Math.max(0, t) / dt, i = Math.min(n - 2, Math.floor(x)), f = x - i; return tab[i] * (1 - f) + tab[i + 1] * f; };
  };

  // ---------------------------------------------------------------- paper texture tiles (periodic, seeded)
  U.tex = function (seed, o = {}) {
    const size = o.size || 256, r = STUDIO.rng(seed);
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    const cx = cv.getContext('2d');
    const im = cx.createImageData(size, size);
    const G = 8, g = [];
    for (let i = 0; i < G * G; i++) g.push(r());
    const G2 = 32, g2 = [];
    for (let i = 0; i < G2 * G2; i++) g2.push(r());
    const at = (arr, N, x, y) => arr[((y % N) + N) % N * N + ((x % N) + N) % N];
    const bil = (arr, N, fx, fy) => {
      const x0 = Math.floor(fx), y0 = Math.floor(fy), ux = fx - x0, uy = fy - y0;
      const sx = ux * ux * (3 - 2 * ux), sy = uy * uy * (3 - 2 * uy);
      return (at(arr, N, x0, y0) * (1 - sx) + at(arr, N, x0 + 1, y0) * sx) * (1 - sy) + (at(arr, N, x0, y0 + 1) * (1 - sx) + at(arr, N, x0 + 1, y0 + 1) * sx) * sy;
    };
    const mean = o.mean ?? 128, amp = o.noise ?? 26, blot = o.blot ?? 30, fine = o.fine ?? 18;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const lf = bil(g, G, x / size * G, y / size * G), mf = bil(g2, G2, x / size * G2, y / size * G2);
      const v = mean + (lf - .5) * blot + (mf - .5) * amp + (r() - .5) * fine;
      const i = (y * size + x) * 4;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = Math.max(0, Math.min(255, v)); im.data[i + 3] = 255;
    }
    cx.putImageData(im, 0, 0);
    // fibers (drawn 9x so the tile wraps without seams)
    const nf = o.fibers ?? 160, fa = o.fiberAlpha ?? .22;
    for (let k = 0; k < nf; k++) {
      const x = r() * size, y = r() * size, a = r() * Math.PI * 2, L = 8 + r() * 34, bend = (r() - .5) * 18;
      const light = r() < .55;
      cx.strokeStyle = light ? `rgba(255,255,255,${fa * (.5 + r())})` : `rgba(0,0,0,${fa * .7 * (.5 + r())})`;
      cx.lineWidth = .5 + r() * 1.1;
      for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
        const X = x + ox * size, Y = y + oy * size;
        cx.beginPath(); cx.moveTo(X, Y);
        cx.quadraticCurveTo(X + Math.cos(a) * L / 2 - Math.sin(a) * bend, Y + Math.sin(a) * L / 2 + Math.cos(a) * bend, X + Math.cos(a) * L, Y + Math.sin(a) * L);
        cx.stroke();
      }
    }
    return cv.toDataURL();
  };

  // ---------------------------------------------------------------- shapes
  // deckled (hand-torn) rectangle
  U.deckle = function (x, y, w, h, amp, step, rnd) {
    const pts = [];
    const edge = (x0, y0, x1, y1) => {
      const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / step));
      const nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
      for (let i = 0; i < n; i++) { const u = i / n, j = (rnd() - .5) * 2 * amp; pts.push([x0 + (x1 - x0) * u + nx * j, y0 + (y1 - y0) * u + ny * j]); }
    };
    edge(x, y, x + w, y); edge(x + w, y, x + w, y + h); edge(x + w, y + h, x, y + h); edge(x, y + h, x, y);
    return 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
  };
  // scalloped edge: row of half-circles from x0 to x1 at y (hanging down if dir=1)
  U.scallops = function (x0, x1, y, r, dir = 1) {
    const n = Math.max(1, Math.round((x1 - x0) / (2 * r))), w = (x1 - x0) / n;
    let d = `M${x0} ${y}`;
    for (let i = 0; i < n; i++) d += `A${w / 2} ${r} 0 0 ${dir > 0 ? 0 : 1} ${x0 + (i + 1) * w} ${y}`;
    return d;
  };
  U.star = function (cx, cy, R, r, n = 5, rot = -90) {
    let d = '';
    for (let i = 0; i < n * 2; i++) {
      const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
  };
  U.heart = (cx, cy, s) => `M${cx} ${cy + 9 * s}C${cx - 14 * s} ${cy - 1 * s} ${cx - 11 * s} ${cy - 12 * s} ${cx - 5 * s} ${cy - 11 * s}C${cx - 2 * s} ${cy - 10.5 * s} ${cx} ${cy - 8 * s} ${cx} ${cy - 6 * s}C${cx} ${cy - 8 * s} ${cx + 2 * s} ${cy - 10.5 * s} ${cx + 5 * s} ${cy - 11 * s}C${cx + 11 * s} ${cy - 12 * s} ${cx + 14 * s} ${cy - 1 * s} ${cx} ${cy + 9 * s}Z`;
  U.spiral = function (turns = 2.3, R = 19) {
    let d = 'M0 0';
    const N = 60;
    for (let i = 1; i <= N; i++) { const u = i / N, a = u * turns * 2 * Math.PI, r = R * u; d += `L${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`; }
    return d;
  };
  // rounded-top opening (arch): x0..x1, y0..y1, corner radius r
  U.archPath = (x0, y0, x1, y1, r) => `M${x0} ${y1}L${x0} ${y0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${y0}L${x1 - r} ${y0}A${r} ${r} 0 0 1 ${x1} ${y0 + r}L${x1} ${y1}Z`;
  window.U = U;
})();
