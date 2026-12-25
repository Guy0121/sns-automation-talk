/* 映像スタイル基盤の芯。すべての絵は時刻 t（秒）だけで決まる（Math.random・実時間は使わない）。
   film = { id, style, topic, D, beats, scenes, setup(), draw(g, t), post(t) }  → STY.film(film) で登録 */
(function () {
  const W = 1080, H = 1920;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, k) => a + (b - a) * k;
  const E = {
    lin: x => x,
    in2: x => x * x, out2: x => 1 - (1 - x) ** 2, io2: x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2,
    in3: x => x ** 3, out3: x => 1 - (1 - x) ** 3, io3: x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2,
    in4: x => x ** 4, out4: x => 1 - (1 - x) ** 4, out5: x => 1 - (1 - x) ** 5,
    io5: x => x < .5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2,
    outX: x => x >= 1 ? 1 : 1 - 2 ** (-10 * x), inX: x => x <= 0 ? 0 : 2 ** (10 * x - 10),
    back: x => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2,
    back2: x => 1 + 3.6 * (x - 1) ** 3 + 2.6 * (x - 1) ** 2,
    sine: x => .5 - .5 * Math.cos(Math.PI * x),
    spring: x => x >= 1 ? 1 : 1 - Math.exp(-6.2 * x) * Math.cos(11.5 * x),
    // 長い減速（R10 用）：速く出て、余韻を長く残す
    settle: x => 1 - (1 - x) ** 3 * (1 + 2.2 * x * (1 - x)),
  };
  const seg = (t, a, b, e = E.io3) => e(clamp((t - a) / (b - a)));
  const inout = (t, a, b, i = .2, o = .2) => Math.min(clamp((t - a) / i), clamp((b - t) / o));
  function rng(seed) { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hash = n => { let x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return mix(hash(i + s * 57), hash(i + 1 + s * 57), u) * 2 - 1; };
  const step = (t, fps) => Math.floor(t * fps + 1e-6) / fps;           // コマ落とし（切り絵は 12 fps、映写は 24 fps など）
  function mk(w, h, fn) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); const g = c.getContext('2d', { willReadFrequently: false }); if (fn) fn(g, c.width, c.height); return c; }
  const at = (g, x, y, r, s, fn) => { g.save(); g.translate(x, y); if (r) g.rotate(r); if (s !== undefined && s !== 1) Array.isArray(s) ? g.scale(s[0], s[1]) : g.scale(s, s); fn(g); g.restore(); };
  const fade = (g, a, fn) => { if (a <= .002) return; g.save(); g.globalAlpha *= clamp(a); fn(g); g.restore(); };
  function poly(g, pts, close = true) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close) g.closePath(); }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

  // ---------- 文字。描いた文字の箱を C.log に残す（はみ出し・重なりの自動検査に使う）
  const C = { log: null };
  function logBox(g, s, x0, y0, x1, y1, o) {
    if (!C.log || g !== C.main || o.nolog || g.globalAlpha < .35) return;
    const m = g.getTransform(), P = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
    C.log.push({ s, k: o.k || '', a: +g.globalAlpha.toFixed(2), px: Math.round((o.size || 40) * Math.hypot(m.a, m.b)), box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(Math.round) });
  }
  const font = o => `${o.w || 900} ${o.size || 80}px ${o.f}`;
  function measure(g, s, o) { g.save(); g.font = font(o); g.letterSpacing = (o.ls || 0) + 'px'; const w = g.measureText(s).width - (o.ls || 0); g.restore(); return w; }
  /* text(g, 文字, x, y, {f, w, size, ls, fill, stroke, sw, align, k})　y は文字の中心 */
  function text(g, s, x, y, o) {
    g.save(); g.font = font(o); g.letterSpacing = (o.ls || 0) + 'px'; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    const w = g.measureText(s).width - (o.ls || 0), x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x, by = y + o.size * .37;
    if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.sw || 8; g.lineJoin = 'round'; g.strokeText(s, x0, by); }
    if (o.fill !== null) { g.fillStyle = o.fill || '#000'; g.fillText(s, x0, by); }
    logBox(g, s, x0, y - o.size * .46, x0 + w, y + o.size * .46, o);
    g.restore(); return w;
  }
  /* 一字ずつ：per(i, n, ch) → {dx, dy, s, r, a, fill} を返す */
  function chars(g, s, x, y, o, per) {
    g.save(); g.font = font(o); g.textBaseline = 'alphabetic'; const cs = [...s], ws = cs.map(c => g.measureText(c).width + (o.ls || 0));
    const tot = ws.reduce((a, b) => a + b, 0) - (o.ls || 0); let cx = o.align === 'center' ? x - tot / 2 : o.align === 'right' ? x - tot : x; const x0 = cx; let seen = 0;
    cs.forEach((c, i) => {
      const p = per(i, cs.length, c) || {}, a = p.a === undefined ? 1 : p.a;
      if (a > .01) {
        seen = Math.max(seen, a); const cw = ws[i] - (o.ls || 0);
        g.save(); g.globalAlpha *= clamp(a); g.translate(cx + cw / 2 + (p.dx || 0), y + (p.dy || 0)); if (p.r) g.rotate(p.r); if (p.s !== undefined) Array.isArray(p.s) ? g.scale(p.s[0], p.s[1]) : g.scale(p.s, p.s);
        if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.sw || 8; g.lineJoin = 'round'; g.strokeText(c, -cw / 2, o.size * .37); }
        g.fillStyle = p.fill || o.fill || '#000'; g.fillText(c, -cw / 2, o.size * .37); g.restore();
      }
      cx += ws[i];
    });
    if (seen > .5) logBox(g, s, x0, y - o.size * .46, x0 + tot, y + o.size * .46, o);
    g.restore(); return tot;
  }
  /* 縦書き。x は列の中心、y は 1 字目の上端 */
  const ROT = 'ー〜…―「」（）『』—', TOPR = '、。', SMALL = 'ゃゅょっァィゥェォャュョッぁぃぅぇぉ';
  function vert(g, s, x, y, o, per) {
    g.save(); g.font = font(o); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const st = o.size + (o.ls || 0); const cs = [...s]; let seen = 0;
    cs.forEach((c, i) => {
      const p = per ? per(i, cs.length, c) || {} : {}, a = p.a === undefined ? 1 : p.a; if (a <= .01) return; seen = Math.max(seen, a);
      g.save(); g.globalAlpha *= clamp(a); g.translate(x + (p.dx || 0), y + st * i + o.size / 2 + (p.dy || 0)); if (p.r) g.rotate(p.r); if (p.s !== undefined) Array.isArray(p.s) ? g.scale(p.s[0], p.s[1]) : g.scale(p.s, p.s);
      if (ROT.includes(c)) g.rotate(Math.PI / 2); if (TOPR.includes(c)) g.translate(o.size * .62, -o.size * .6); if (SMALL.includes(c)) g.translate(o.size * .09, -o.size * .08);
      if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.sw || 8; g.lineJoin = 'round'; g.strokeText(c, 0, o.size * .37); }
      g.fillStyle = p.fill || o.fill || '#000'; g.fillText(c, 0, o.size * .37); g.restore();
    });
    if (seen > .5) logBox(g, s, x - o.size / 2, y, x + o.size / 2, y + st * cs.length, o);
    g.restore();
  }

  // ---------- 質感
  function paper(w, h, base, seed, k = 1) {           // 繊維と斑のある紙。base は [r,g,b]
    return mk(w, h, (g, w, h) => {
      const R = rng(seed), im = g.createImageData(w, h), d = im.data, cw = 64, ch = 64, lo = Array.from({ length: (cw + 2) * (ch + 2) }, () => R());
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const fx = x / w * cw, fy = y / h * ch, ix = fx | 0, iy = fy | 0, u = fx - ix, v = fy - iy, a = lo[iy * (cw + 2) + ix], b = lo[iy * (cw + 2) + ix + 1], c = lo[(iy + 1) * (cw + 2) + ix], e = lo[(iy + 1) * (cw + 2) + ix + 1];
        const m = (mix(mix(a, b, u), mix(c, e, u), v) - .5) * 9 * k + (R() - .5) * 13 * k, i = (y * w + x) * 4;
        d[i] = base[0] + m; d[i + 1] = base[1] + m; d[i + 2] = base[2] + m * .9; d[i + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      g.lineWidth = 1; for (let i = 0; i < w * h / 5200; i++) { const x = R() * w, y = R() * h, a = R() * 6.28, l = 6 + R() * 22; g.strokeStyle = R() < .5 ? `rgba(0,0,0,${.05 * k})` : `rgba(255,255,255,${.10 * k})`; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + R() * 5, y + Math.sin(a) * l * .5 + R() * 5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    });
  }
  /* 破れた紙の輪郭。side ごとにギザギザの強さを変えられる */
  function torn(w, h, seed, amp = 9, stepPx = 13, sides = [1, 1, 1, 1]) {
    const R = rng(seed), P = []; let o = 0; const j = a => { o = o * .72 + (R() - .5) * amp * 1.5; return a ? o * a + (R() - .5) * amp * .5 * a : (R() - .5) * 1.2; };
    for (let x = 0; x < w; x += stepPx * (.6 + R() * .8)) P.push([x, j(sides[0])]); o = 0;
    for (let y = 0; y < h; y += stepPx * (.6 + R() * .8)) P.push([w + j(sides[1]), y]); o = 0;
    for (let x = w; x > 0; x -= stepPx * (.6 + R() * .8)) P.push([x, h + j(sides[2])]); o = 0;
    for (let y = h; y > 0; y -= stepPx * (.6 + R() * .8)) P.push([j(sides[3]), y]);
    return P;
  }
  /* 紙片のスプライト（影つき・破れ目の白い断面つき）。c.pad が余白 */
  function slip(w, h, seed, tex, o = {}) {
    const pad = 40, c = mk(w + pad * 2, h + pad * 2, g => {
      const P = torn(w, h, seed, o.amp === undefined ? 7 : o.amp, o.step || 12, o.sides), R = rng(seed + 9);
      g.translate(pad, pad);
      g.save(); g.shadowColor = 'rgba(0,0,0,.42)'; g.shadowBlur = 16; g.shadowOffsetX = 5; g.shadowOffsetY = 10; poly(g, P); g.fillStyle = o.core || '#fffdf6'; g.fill(); g.restore();
      g.save(); poly(g, P.map(p => [p[0] + (p[0] < 5 ? 3 : p[0] > w - 5 ? -3 : 0) + (R() - .5) * 2, p[1] + (p[1] < 5 + (o.amp || 7) ? 2.5 : p[1] > h - 5 - (o.amp || 7) ? -4 : 0)])); g.clip();
      if (typeof tex === 'string') { g.fillStyle = tex; g.fillRect(-20, -20, w + 40, h + 40); } else g.drawImage(tex, (seed * 37) % Math.max(1, tex.width - w - 41), (seed * 53) % Math.max(1, tex.height - h - 41), w + 40, h + 40, -20, -20, w + 40, h + 40);
      if (o.draw) o.draw(g, w, h); g.restore();
    }); c.pad = pad; c.w0 = w; c.h0 = h; return c;
  }
  const blit = (g, c, x, y, r = 0, s = 1, ax = .5, ay = .5) => at(g, x, y, r, s, () => g.drawImage(c, -c.pad - c.w0 * ax, -c.pad - c.h0 * ay));

  window.C = Object.assign(C, { W, H, clamp, mix, E, seg, inout, rng, hash, noise, step, mk, at, fade, poly, rr, text, chars, vert, measure, font, paper, torn, slip, blit });
  const films = {};
  window.STY = {
    films, film: f => { films[f.id] = f; },
    async boot(id) {
      try {
        const f = films[id]; if (!f) throw new Error('film not found: ' + id + ' / ' + Object.keys(films));
        const spec = STYLES[f.style], src = await (await fetch(window.FILM_SRC || 'films/' + id + '.js')).text() + (window.S && S.phrases ? S.phrases.map(p => p.text).join('') : '') + '0123456789:：.！？…';
        const jp = [...new Set([...src])].join(''), missing = [];
        for (const fn of spec.fonts) { await document.fonts.load(fn.replace(/^(\d+) /, '$1 64px '), jp); if (!document.fonts.check(fn.replace(/^(\d+) /, '$1 64px '), 'あ人')) missing.push(fn); }
        const cv = document.getElementById('gl'), c2 = mk(W, H), g = c2.getContext('2d'); C.main = g; C.spec = spec;
        if (f.setup) await f.setup(spec);
        const post = POST(cv, c2);
        window.__film = {
          D: f.D, id, style: f.style, missing, beats: f.beats, sfx: f.sfx || [], scenes: f.scenes || [],
          seek(t) { t = clamp(t, 0, f.D); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.save(); f.draw(g, t); g.restore(); post(Object.assign({}, spec.post, f.post ? f.post(t) : {}), t); },
          shot(t, q = .95) { this.seek(t); return cv.toDataURL('image/jpeg', q); },
          texts(t) { C.log = []; this.seek(t); const l = C.log; C.log = null; return l; },
        };
        window.__film.seek(0);
      } catch (e) { window.__initError = String(e && e.stack || e); console.error(e); }
    },
  };
})();
