/* Vox-style collage engine for 1080x1920 shorts. Deterministic: window.__film.seek(t) draws one frame.
   A film page loads this file, then its own scenes.js calls VOX.define({...}).
   Timing comes from ../film/timing.json (measured narration lines). Scenes are anchored to narration lines; each scene gets a
   tempo-fitted bar grid (100 BPM nominal, whole bars per scene) and entrance times snap to its eighth notes (within 0.18 s),
   so cuts land on downbeats and paper/marker hits land on the beat. Every motion that should sound emits an SFX event;
   window.__film.events and .grid feed the audio renderer (promos/vox-shorts/vox.py). */
(function () {
  const C = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const EO = x => 1 - (1 - x) ** 3, EI = x => x < .5 ? 4 * x * x * x : 1 - ((-2 * x + 2) ** 3) / 2;
  const BO = x => { const c = 1.70158; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
  const P = (t, a, d = .5) => EO(C((t - a) / d));
  const L = (a, b, f) => a + (b - a) * f;
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const $ = id => document.getElementById(id);
  const tf = (e, s) => { e.style.transform = s; };
  const BAR = 4 * 60 / 100;
  let uid = 0;

  function torn(w, h, inset, j) {
    const p = [], st = 22;
    for (let x = inset; x <= w - inset; x += st) p.push([x, inset + (rnd() - .5) * j]);
    for (let y = inset; y <= h - inset; y += st) p.push([w - inset + (rnd() - .5) * j, y]);
    for (let x = w - inset; x >= inset; x -= st) p.push([x, h - inset + (rnd() - .5) * j]);
    for (let y = h - inset; y >= inset; y -= st) p.push([inset + (rnd() - .5) * j, y]);
    return 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z';
  }
  const H = {
    torn,
    photo(src, w, h, o = {}) {
      const id = 'vxp' + (uid++), outer = torn(w, h, 0, 14), inner = torn(w, h, 16, 10);
      const credit = o.credit ? `<text x="${w - 30}" y="${h - 30}" text-anchor="end" font-size="20" font-family="Noto Sans JP" font-weight="700" fill="#fff" opacity=".85" style="paint-order:stroke;stroke:rgba(0,0,0,.45);stroke-width:3px">${o.credit}</text>` : '';
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><clipPath id="${id}"><path d="${inner}"/></clipPath>
        <pattern id="${id}h" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.3" fill="#fff" opacity=".35"/></pattern>
        <filter id="${id}s" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="6" dy="10" stdDeviation="7" flood-opacity=".28"/></filter></defs>
        <path d="${outer}" fill="#FBFAF6" filter="url(#${id}s)"/><g clip-path="url(#${id})"><rect width="${w}" height="${h}" fill="#9CB8D0"/>
        <image href="${src}" width="${w}" height="${h}" preserveAspectRatio="${o.fit || 'xMidYMid'} slice"/>
        <rect width="${w}" height="${h}" fill="url(#${id}h)" opacity="${o.halftone ?? .5}"/>${o.extra || ''}${credit}</g></svg>`;
    },
    cutout(src, w, h, o = {}) {
      return `<div style="position:relative;width:${w}px;height:${h || w}px"><img src="${src}" width="${w}" height="${h || w}" style="filter:drop-shadow(10px 16px 14px rgba(0,0,0,.35))">${o.credit ? `<div class="credit" style="position:absolute;right:0;bottom:-34px">${o.credit}</div>` : ''}</div>`;
    },
    paper(inner, w, h, o = {}) {
      const id = 'vxc' + (uid++);
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible"><defs><filter id="${id}" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="5" dy="8" stdDeviation="6" flood-opacity=".3"/></filter>
        <pattern id="${id}g" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#9DB7D6" stroke-width="1.2"/></pattern></defs>
        <path d="${torn(w, h, 0, o.tear ?? 10)}" fill="${o.fill || '#FBFAF6'}" filter="url(#${id})"/>${o.grid ? `<path d="${torn(w, h, 6, 4)}" fill="url(#${id}g)"/>` : ''}${inner}</svg>`;
    },
    sticky(lines, w = 330, h = 250) {
      return `<div class="sticky" style="width:${w}px;height:${h}px">${lines.map(([t, s, wt]) => `<div style="font-size:${s}px;font-weight:${wt || 900}">${t}</div>`).join('')}</div>`;
    },
    marker(text, size = 54, color = '#E8412C', rot = -3) { return `<div class="marker" style="font-size:${size}px;color:${color};transform:rotate(${rot}deg)">${text}</div>`; },
    tag(text, bg = '#1E5BC6', fg = '#fff', size = 44) { return `<div class="marker" style="font-size:${size}px;color:${fg};background:${bg};padding:8px 22px">${text}</div>`; },
    ell(cx, cy, rx, ry) { return `M${cx + rx} ${cy}A${rx} ${ry} 0 1 1 ${cx - rx} ${cy + 3}A${rx} ${ry} 0 1 1 ${cx + rx + 8} ${cy - 6}`; },
  };

  const S = { def: null, T: null, scenes: [], cards: [], anims: [], events: [], draws: [], shows: [] };

  function sceneTimes() {
    const lines = S.T.lines, defs = S.def.scenes;
    const t0s = defs.map((d, i) => i === 0 ? 0 : Math.max(0, lines[d.line][0] - .12));
    return defs.map((d, i) => {
      const t0 = t0s[i], t1 = i < defs.length - 1 ? t0s[i + 1] : S.T.D;
      /* a whole number of beats per scene (the last bar may be short) keeps every scene within a few % of 100 BPM */
      const beats = Math.max(4, Math.round((t1 - t0) / (BAR / 4))), beat = (t1 - t0) / beats;
      return { t0, t1, bars: beats / 4, beats, beat, idx: i };
    });
  }
  function sceneAt(t) { return S.scenes.find(s => t >= s.t0 && t < s.t1) || S.scenes[S.scenes.length - 1]; }
  function snap(t, tol = .18) {
    const s = sceneAt(t), q = s.beat / 2, k = Math.round((t - s.t0) / q), ts = s.t0 + k * q;
    return Math.abs(ts - t) <= tol ? ts : t;
  }
  function ev(type, t, o = {}) { S.events.push({ type, t: +t.toFixed(3), gain: o.gain ?? 1, pan: o.pan ?? 0, dur: o.dur ?? 0 }); }
  const panOf = x => C((x - 540) / 540, -1, 1) * .6;

  function makeScene(sc) {
    const s = {
      t0: sc.t0, t1: sc.t1, idx: sc.idx, beat: sc.beat,
      line: (i, off = 0) => S.T.lines[i][0] + off,
      lineEnd: (i, off = 0) => S.T.lines[i][1] + off,
      at: rel => sc.t0 + rel,
      snap,
      card(html, o = {}) {
        const el = document.createElement('div'); el.className = 'card'; el.style.left = (o.x || 0) + 'px'; el.style.top = (o.y || 0) + 'px'; el.innerHTML = html;
        $('cam').appendChild(el);
        const t = snap(o.at ?? sc.t0 + .15), from = o.from || 'bottom', kind = o.kind || 'photo';
        const dv = { bottom: [0, 1000], top: [0, -1000], left: [-1150, 0], right: [1150, 0], pop: [0, 0] }[from];
        const c = { el, t, rot: o.rot || 0, dx: dv[0], dy: dv[1], pop: from === 'pop', zoom: o.zoom || 0, out: o.out ?? sc.t1, keep: !!o.keep, sc };
        S.cards.push(c);
        if (t > c.out - .3) console.error(`late card at ${t.toFixed(2)} s, scene ends ${c.out.toFixed(2)} s`);
        const pan = panOf((o.x || 0) + (o.w || 400) / 2);
        if (o.sfx !== false) {
          if (kind === 'photo' || kind === 'paper') { ev('slide', t - .05, { pan, gain: .9 }); ev('drop', t + .42, { pan }); }
          else if (kind === 'cutout') { ev('slide', t - .05, { pan, gain: .7 }); ev('drop', t + .42, { pan, gain: .8 }); }
          else if (kind === 'sticky') { ev('slide', t - .05, { pan, gain: .5 }); ev('slap', t + .4, { pan }); }
          else if (kind === 'stamp') ev('stamp', t, { pan });
          else if (kind === 'tag') ev('pin', t, { pan });
        }
        return el;
      },
      draw(el, at, dur, o = {}) { const t = snap(at); if (t > sc.t1 - .15) console.error(`late draw at ${t.toFixed(2)} s, scene ends ${sc.t1.toFixed(2)} s`); S.draws.push({ el, t, dur }); if (o.sfx !== false) ev(o.sfx || 'pen', t, { dur, gain: o.gain ?? 1, pan: o.pan ?? 0 }); return t; },
      show(el, at, o = {}) { const t = snap(at); if (t > sc.t1 - .15 && !o.late) console.error(`late show at ${t.toFixed(2)} s, scene ends ${sc.t1.toFixed(2)} s`); S.shows.push({ el, t, d: o.d ?? .25, until: o.until ?? Infinity, pop: o.pop }); if (o.sfx) ev(o.sfx, t, { gain: o.gain ?? 1, pan: o.pan ?? 0, dur: o.dur ?? 0 }); return t; },
      sfx(type, at, o = {}) { ev(type, o.raw ? at : snap(at), o); },
      anim(fn) { S.anims.push(fn); },
    };
    return s;
  }

  function seek(t) {
    const sc = sceneAt(t), def = S.def.scenes[sc.idx];
    const fr = Math.round(t * 30);
    tf($('grain'), `translate(${(fr * 37) % 64 - 32}px,${(fr * 53) % 64 - 32}px)`);
    tf($('bg'), `scale(${(1 + .02 * Math.sin(t * .2)).toFixed(4)}) translate(${(Math.sin(t * .15) * 8).toFixed(1)}px,0)`);
    tf($('cam'), `scale(${(1 + .03 * C((t - sc.t0) / (sc.t1 - sc.t0))).toFixed(4)})`);
    for (const c of S.cards) {
      const vis = t >= c.t - .001 && (c.keep || t < c.out + .5);
      c.el.style.visibility = vis ? 'visible' : 'hidden';
      if (!vis) continue;
      const o = c.keep ? 0 : EI(C((t - c.out) / .45));
      const z = 1 + c.zoom * C((t - c.t) / (c.out - c.t));
      if (c.pop) { const p = C((t - c.t) / .28); c.el.style.opacity = C(p * 3) * (1 - o); tf(c.el, `scale(${(1.25 - .25 * EO(p)).toFixed(3)}) rotate(${c.rot}deg)`); }
      else { const p = EO(C((t - c.t) / .45)); tf(c.el, `translate(${((1 - p) * c.dx - o * 1300).toFixed(1)}px,${((1 - p) * c.dy).toFixed(1)}px) rotate(${(c.rot + (1 - p) * 4 - o * 6).toFixed(2)}deg) scale(${z.toFixed(4)})`); }
    }
    for (const d of S.draws) { const p = C((t - d.t) / d.dur); d.el.style.strokeDashoffset = (1 - EO(p)).toFixed(4); d.el.style.visibility = p > 0 ? 'inherit' : 'hidden'; }
    for (const s of S.shows) { const p = C((t - s.t) / s.d) * (t < s.until ? 1 : 1 - C((t - s.until) / .25)); s.el.style.opacity = p.toFixed(3); if (s.pop) s.el.style.transform = `scale(${BO(C((t - s.t) / .3)).toFixed(3)})`; }
    for (const fn of S.anims) fn(t);
    /* headline */
    const hd = def.head || ['', ''];
    if ($('h1').dataset.s != sc.idx) { $('h1').dataset.s = sc.idx; $('h1').textContent = hd[0]; $('h2').innerHTML = hd[1]; }
    [$('h1'), $('h2')].forEach((e, i) => { const p = P(t, sc.t0 + .1 + i * .15, .45), o = t > sc.t1 - .25 ? C((sc.t1 - t) / .25) : 1; e.style.opacity = (p * o).toFixed(3); tf(e, `translateX(${((1 - p) * -40).toFixed(1)}px)`); });
    $('h2').style.setProperty('--w', (P(t, sc.hl, .5) * 100).toFixed(1) + '%');
    /* subtitle */
    const ls = S.T.lines, li = ls.findIndex((l, i) => t >= l[0] - .05 && t < (ls[i + 1] ? ls[i + 1][0] - .05 : S.T.D));
    const st = li >= 0 && t < ls[li][1] + .6 ? S.def.subs[li] : '';
    if ($('subt').textContent !== st) $('subt').textContent = st;
    $('sub').style.visibility = st ? 'visible' : 'hidden';
    $('foot').style.opacity = C((t - S.footAt) / .4);
  }

  function grain() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), im = g.createImageData(256, 256);
    for (let i = 0; i < im.data.length; i += 4) { const v = 96 + rnd() * 160; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); $('grain').style.backgroundImage = `url(${c.toDataURL()})`;
  }

  async function boot() {
    const def = S.def;
    $('stage').innerHTML = `<div id="bg"></div><div id="cam"></div><div id="hd"><div id="h1"></div><div id="h2"></div></div>
      <div id="sub"><span id="subt"></span></div><div id="foot" class="note"></div><div id="grain"></div><div id="vig"></div>`;
    S.T = await (await fetch('timing.json', { cache: 'no-store' })).json();
    if (S.T.lines.length !== def.subs.length) throw new Error(`timing has ${S.T.lines.length} lines, subs ${def.subs.length}`);
    $('bg').style.backgroundImage = `url(${def.paper})`;
    S.scenes = sceneTimes();
    if (def.prepare) await def.prepare(H);
    S.scenes.forEach((sc, i) => {
      sc.hl = snap(sc.t0 + .7);
      if (def.scenes[i].head) ev('marker', sc.hl, { dur: .5, gain: .7 });
      if (i > 0) ev('whoosh', sc.t0 - .28, { gain: .8 });
      def.scenes[i].build(makeScene(sc), H);
    });
    if (def.hook != null) ev('boom', def.hook === true ? .2 : def.hook, { gain: 1 });
    $('foot').innerHTML = def.foot || '';
    S.footAt = S.T.lines[S.T.lines.length - 1][0] + .6;
    grain();
    await document.fonts.ready;
    await Promise.all([...document.images].map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
    if (def.ready) await def.ready(H);
    S.events.sort((a, b) => a.t - b.t);
    window.__film = { seek, D: S.T.D, events: S.events, grid: S.scenes.map(s => ({ t0: s.t0, t1: s.t1, bars: s.bars, beats: s.beats, beat: s.beat })),
      missing: [...document.images].filter(i => !i.naturalWidth).map(i => i.src) };
  }

  window.VOX = { define(def) { S.def = def; boot().catch(e => { window.__initError = String(e.stack || e); }); }, H, C, EO, EI, BO, P, L, rnd, $ };
})();
