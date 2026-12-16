// lab-swipe: B「スワイプPOV」 — the screen IS the app (first person). 6.0 s, 120 BPM. Design: ../DESIGN.md
STUDIO.define({
  phrases: 'phrases.json', bpm: 120,
  fonts: ['900 80px "Noto Sans JP"', '700 40px "Noto Sans JP"', '500 30px "Noto Sans JP"', '500 40px "Inter"', '700 40px "Inter"', '900 40px "Inter"', '700 60px "Space Grotesk"'],
  build(S) {
    const PT = window.PORTRAITS, PE = PT.people;
    const root = document.getElementById('root');
    const B = S.B;
    const TX = 2.0;                       // stack explodes into the mosaic (bar 2 downbeat)
    const TF = S.q(S.kw(0, 'それ'), 8);    // 3.4375 hard freeze
    const TP = S.q(S.kw(0, 'あなた'), 4);  // 4.25 system modal
    const TT = 5.125;                     // tease notification
    const FR = 1 / 60;

    // ------------------------------------------------------------ utils
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const lerp = (a, b, u) => a + (b - a) * u;
    const seg = (t, t0, d) => clamp((t - t0) / d);
    const eO2 = u => 1 - (1 - u) * (1 - u), eO3 = u => 1 - Math.pow(1 - u, 3), eI2 = u => u * u, eI3 = u => u * u * u;
    const eIO3 = u => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
    const eOB = (u, s = 1.70158) => { const c = s + 1; return 1 + c * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2); };
    const eOX = u => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u));
    const bump = u => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) * (1 - u));
    const hash = (a, b = 0) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul((b | 0) + 1013, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
    function el(tag, css, parent, html) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
    const JP = "'Noto Sans JP', sans-serif", IN = "'Inter', sans-serif", SG = "'Space Grotesk', 'Inter', sans-serif";
    const C = { ink: '#1E1530', sub: '#8A7FA8', like: '#FF4F7B', nope: '#7C8BB0', a: '#FF5C8A', b: '#8C5CFF' };
    const GRAD = `linear-gradient(135deg, ${C.a} 0%, #C35CFF 55%, ${C.b} 100%)`;
    const SPARK = (s, col = '#fff') => `<svg width="${s}" height="${s}" viewBox="-50 -50 100 100"><path d="M0 -38 C4 -12 12 -4 38 0 C12 4 4 12 0 38 C-4 12 -12 4 -38 0 C-12 -4 -4 -12 0 -38 Z" fill="${col}"/><circle cx="24" cy="-24" r="7" fill="${col}" opacity=".85"/></svg>`;
    const LOGO = (s, r) => `<div style="width:${s}px;height:${s}px;border-radius:${r}px;background:${GRAD};display:flex;align-items:center;justify-content:center;box-shadow:inset 0 2px 0 rgba(255,255,255,.35)">${SPARK(s * .62)}</div>`;

    // ------------------------------------------------------------ defs (portraits + glitch filter)
    el('div', 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden', root, `<svg width="0" height="0" style="position:absolute">${PT.defs()}
      <defs><filter id="glitch" x="-3%" y="0%" width="106%" height="100%" color-interpolation-filters="sRGB">
        <feTurbulence id="gTurb" type="fractalNoise" baseFrequency="0.00001 0.021" numOctaves="1" seed="1" result="n"/>
        <feComponentTransfer in="n" result="q"><feFuncR type="discrete" tableValues="0.5 0.5 0.15 0.5 0.85 0.5 0.5 0.3 0.5 0.72 0.5"/><feFuncG type="discrete" tableValues="0.5"/></feComponentTransfer>
        <feDisplacementMap id="gDisp" in="SourceGraphic" in2="q" scale="0" xChannelSelector="R" yChannelSelector="G" result="d"/>
        <feColorMatrix in="d" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>
        <feOffset id="gR" in="r" dx="0" dy="0" result="ro"/>
        <feColorMatrix in="d" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb"/>
        <feOffset id="gB" in="gb" dx="0" dy="0" result="gbo"/>
        <feBlend in="ro" in2="gbo" mode="screen"/>
      </filter>
      <linearGradient id="hl" x1="0" x2="1"><stop offset="0" stop-color="#FFB3C7"/><stop offset="1" stop-color="#C9B5FF"/></linearGradient></defs></svg>`);
    const gTurb = document.getElementById('gTurb'), gDisp = document.getElementById('gDisp'), gR = document.getElementById('gR'), gB = document.getElementById('gB');

    // ------------------------------------------------------------ layers
    root.style.cssText = 'position:absolute;inset:0;overflow:hidden;background:#F6F0FA';
    const stage = el('div', 'position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:540px 380px', root);
    const app = el('div', 'position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:540px 960px;overflow:hidden;background:#FFF3EE', stage);
    const bgL = el('div', 'position:absolute;inset:0;background:linear-gradient(180deg,#FFF3EE 0%,#F6EEFF 52%,#EEF3FF 100%)', app);
    const blobs = [['#FFB3C7', 760, 200, 420], ['#C7B5FF', 300, 1050, 520], ['#A8F0DC', 860, 1500, 440]].map(([c, x, y, r]) => {
      const b = el('div', `position:absolute;left:0;top:0;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:radial-gradient(closest-side, ${c}, rgba(255,255,255,0));opacity:.75`, bgL);
      b.p = [x, y, r]; return b;
    });
    el('div', 'position:absolute;inset:0;background-image:radial-gradient(rgba(140,92,255,.13) 2.2px, rgba(0,0,0,0) 2.8px);background-size:40px 40px', bgL);
    const world = el('div', 'position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0', app);
    const mosaicHost = el('div', 'position:absolute;left:0;top:0;width:0;height:0;visibility:hidden', world);
    const stack = el('div', 'position:absolute;left:0;top:0;width:1080px;height:1920px', world);
    const chrome = el('div', 'position:absolute;inset:0', app);
    const notifL = el('div', 'position:absolute;inset:0', app);
    const fxL = el('div', 'position:absolute;inset:0;pointer-events:none', app);
    const thumbL = el('div', 'position:absolute;inset:0', app);
    const dim = el('div', 'position:absolute;inset:0;background:#0C0818;opacity:0', stage);
    const scan = el('div', 'position:absolute;inset:-12px 0;opacity:0;background:repeating-linear-gradient(0deg, rgba(255,255,255,.06) 0 2px, rgba(0,0,0,0) 2px 6px)', stage);
    const glow = el('div', 'position:absolute;left:-260px;top:100px;width:1600px;height:1600px;border-radius:50%;opacity:0;background:radial-gradient(closest-side, rgba(255,196,168,.95), rgba(255,150,186,.55) 42%, rgba(200,160,255,.18) 70%, rgba(255,150,186,0) 100%)', stage);
    const wash = el('div', 'position:absolute;inset:0;opacity:0;background:linear-gradient(165deg, rgba(255,214,196,.78) 0%, rgba(255,178,206,.62) 46%, rgba(206,184,255,.72) 100%)', stage);
    const rays = el('div', 'position:absolute;left:-460px;top:-95px;width:2000px;height:2000px;opacity:0;border-radius:50%;background:repeating-conic-gradient(from 0deg, rgba(255,255,255,.5) 0deg 5deg, rgba(255,255,255,0) 5deg 15deg);-webkit-mask-image:radial-gradient(closest-side, #000 18%, rgba(0,0,0,.5) 45%, rgba(0,0,0,0) 78%);mask-image:radial-gradient(closest-side, #000 18%, rgba(0,0,0,.5) 45%, rgba(0,0,0,0) 78%)', stage);
    stage.insertBefore(glow, rays);
    const bokehL = el('div', 'position:absolute;inset:0;opacity:0', stage);
    const capL = el('div', 'position:absolute;inset:0', stage);
    const barsL = el('div', 'position:absolute;inset:0;pointer-events:none', stage);
    const heroL = el('div', 'position:absolute;inset:0', stage);
    const teaseL = el('div', 'position:absolute;inset:0', stage);
    const grain = el('div', 'position:absolute;inset:0;mix-blend-mode:overlay;opacity:.06;pointer-events:none', root);
    el('div', 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(85% 60% at 50% 48%, rgba(30,10,50,0) 60%, rgba(30,10,50,.16) 100%)', root);
    const tiles = [];
    for (let k = 0; k < 4; k++) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 384;
      const cx = cv.getContext('2d'), im = cx.createImageData(384, 384), r = S.rng(301 + k);
      for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
      cx.putImageData(im, 0, 0); tiles.push(`url(${cv.toDataURL()})`);
    }

    // ------------------------------------------------------------ swipe schedule (8ths -> 16ths during 多すぎて)
    const SW = [
      { r: .5, d: -1, A: 230, n: 'A4' }, { r: .75, d: 1, A: 170, n: 'C5' }, { r: 1.0, d: -1, A: 160, n: 'D5' }, { r: 1.25, d: -1, A: 150, n: 'C5' },
      { r: 1.375, d: 1, A: 120, n: 'D5' }, { r: 1.5, d: -1, A: 120, n: 'F5' }, { r: 1.625, d: -1, A: 120, n: 'G5' }, { r: 1.75, d: 1, A: 120, n: 'A5' }, { r: 1.875, d: -1, A: 120, n: 'C6' },
    ];
    const NC = 12, CARD = { x: 110, y: 280, w: 860, h: 970 }, PIV = { x: 540, y: 280 + 970 * 1.4 };
    const topAt = k => (k === 0 ? -1 : k <= SW.length ? SW[k - 1].r : 99);
    const grabAt = k => (k === 0 ? -1 : k < SW.length ? topAt(k) + Math.max(.04, .3 * (SW[k].r - topAt(k))) : k === 9 ? 1.93 : 99);
    const VAL = [1291, 1306, 1342, 1417, 1568, 1873, 2480, 3691, 6112];

    function cardTf(k, t) {
      t = Math.min(t, TF);
      let dep = k;
      for (let j = 0; j < Math.min(k, SW.length); j++) dep -= eOB(clamp((t - SW[j].r) / .2), 2.4);
      let x = 0, y = 0, rot = 0, op = 1, drag = 0;
      if (k < SW.length) {
        const sw = SW[k], g = grabAt(k), dd = k === 0 ? sw.r : sw.r - g;
        if (t < sw.r) {
          if (k === 0) x = sw.d * sw.A * (.3 + .7 * eI2(clamp(t / sw.r)));
          else if (t >= g) x = sw.d * sw.A * eI2((t - g) / dd);
          rot = x * .035; y = -Math.abs(x) * .06; drag = Math.abs(x);
        } else {
          const v = 2 * sw.A / dd * (k === 0 ? .7 : 1), u = t - sw.r;
          x = sw.d * (sw.A + v * u + .5 * 38000 * u * u);
          y = -sw.A * .06 - 420 * u - 900 * u * u;
          rot = sw.d * (sw.A * .035 + 150 * u);
          drag = sw.A;
          if (u > .36) op = 0;
        }
      } else if (k === 9) {
        const g = grabAt(9);
        if (t >= g && t < TX) x = -30 * eO2(seg(t, g, TX - g));
        else if (t >= TX) x = -30 * (1 - eO3(seg(t, TX, .22)));
        rot = x * .035; drag = Math.abs(x);
      }
      const sc = 1 - .045 * dep, ty = 6 * dep;
      if (dep > 2.6) op = 0; else if (dep > 2) op *= 1 - (dep - 2) / .6;
      if (k >= 10 && t >= TX) op = 0;
      return { x, y: y + ty, rot, sc, op, dep, drag };
    }
    function cardPoint(k, lp, t) {
      const f = cardTf(k, t), a = f.rot * Math.PI / 180;
      const dx = (CARD.x + lp.x - PIV.x) * f.sc, dy = (CARD.y + lp.y - PIV.y) * f.sc;
      return { x: PIV.x + f.x + dx * Math.cos(a) - dy * Math.sin(a), y: PIV.y + f.y + dx * Math.sin(a) + dy * Math.cos(a) };
    }

    // ------------------------------------------------------------ hero cards (DOM)
    const cards = [];
    for (let k = 0; k < NC; k++) {
      const p = PE[k], ring = 2 * Math.PI * 50;
      const c = el('div', `position:absolute;left:${CARD.x}px;top:${CARD.y}px;width:${CARD.w}px;height:${CARD.h}px;border-radius:54px;overflow:hidden;transform-origin:50% 140%;z-index:${60 - k};box-shadow:0 34px 70px rgba(70,30,110,.24), 0 8px 18px rgba(70,30,110,.14);background:${p.bg[1]}`, stack);
      c.innerHTML = `<svg width="860" height="970" viewBox="0 0 860 970" style="position:absolute;left:0;top:0"><use href="#bg${k}"/><g class="pp"><use href="#ps${k}"/></g></svg>
        <div style="position:absolute;left:0;right:0;bottom:0;height:470px;background:linear-gradient(180deg, rgba(20,10,38,0) 0%, rgba(20,10,38,.5) 48%, rgba(20,10,38,.8) 100%)"></div>
        <div style="position:absolute;left:58px;top:618px;color:#fff">
          <div style="display:flex;align-items:baseline;gap:18px;white-space:nowrap"><span style="font:900 70px ${JP};letter-spacing:.02em;text-shadow:0 3px 14px rgba(0,0,0,.25)">${p.name}</span><span style="font:500 56px ${IN}">${p.age}</span>
            <span style="display:inline-block;width:34px;height:34px;border-radius:50%;background:#4FD18B;box-shadow:0 0 0 6px rgba(79,209,139,.28);transform:translateY(-6px)"></span></div>
          <div style="display:flex;gap:14px;margin-top:20px">${p.tags.map(tg => `<span style="font:700 30px ${JP};padding:10px 24px;border-radius:999px;background:rgba(255,255,255,.2);border:2px solid rgba(255,255,255,.4)">${tg}</span>`).join('')}</div>
        </div>
        <div style="position:absolute;right:34px;top:34px;width:150px;height:150px;border-radius:50%;background:rgba(24,12,44,.34);backdrop-filter:blur(6px)">
          <svg width="150" height="150" viewBox="-75 -75 150 150" style="position:absolute;left:0;top:0"><circle r="50" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="11"/>
          <circle class="rg" r="50" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-dasharray="${ring.toFixed(1)} ${ring.toFixed(1)}" stroke-dashoffset="${ring.toFixed(1)}" transform="rotate(-90)"/></svg>
          <div style="position:absolute;left:0;right:0;top:36px;text-align:center;color:#fff;font:700 22px ${JP};letter-spacing:.1em">相性</div>
          <div class="pc" style="position:absolute;left:0;right:0;top:62px;text-align:center;color:#fff;font:700 44px ${SG}">${p.compat}<span style="font-size:24px">%</span></div>
        </div>
        <div class="tint" style="position:absolute;inset:0;opacity:0"></div>
        <div class="st lk" style="position:absolute;left:70px;top:120px;padding:10px 30px;border:8px solid ${C.like};border-radius:26px;color:${C.like};background:rgba(255,255,255,.88);font:900 76px ${JP};transform:rotate(-14deg);opacity:0;letter-spacing:.04em">いいかも</div>
        <div class="st np" style="position:absolute;right:200px;top:130px;padding:10px 30px;border:8px solid ${C.nope};border-radius:26px;color:${C.nope};background:rgba(255,255,255,.88);font:900 76px ${JP};transform:rotate(12deg);opacity:0;letter-spacing:.04em">また今度</div>`;
      c.pp = c.querySelector('.pp'); c.rg = c.querySelector('.rg'); c.tint = c.querySelector('.tint'); c.lk = c.querySelector('.lk'); c.np = c.querySelector('.np'); c.ring = ring; c.compat = p.compat;
      cards.push(c);
    }

    // ------------------------------------------------------------ mosaic (world space, one SVG of <use> cells)
    const PX = 930, PY = 1040;
    const cells = [];
    let ms = '';
    for (let r = -6; r <= 11; r++) for (let c = -5; c <= 5; c++) {
      if (r === 0 && c === 0) continue;
      const k = Math.floor(hash(c + 40, r + 90) * 16);
      cells.push({ c, r, k, x: CARD.x + c * PX, y: CARD.y + r * PY, d: Math.hypot(c, r * 1.1) });
      ms += `<g><use href="#cell${k}"/></g>`;
    }
    // hearts + tap highlights live in the same SVG so they move with the cells
    const HEART = 'M0 64 C-96 4 -118 -78 -56 -98 C-24 -108 -4 -88 0 -66 C4 -88 24 -108 56 -98 C118 -78 96 4 0 64 Z';
    mosaicHost.innerHTML = `<svg width="1" height="1" style="position:absolute;left:0;top:0;overflow:visible"><g id="mcells">${ms}</g><g id="mfx"></g></svg>`;
    const cellEls = [...mosaicHost.querySelectorAll('#mcells > g')];
    cells.forEach((c, i) => { c.g = cellEls[i]; c.use = c.g.firstChild; c.last = ''; c.lastK = c.k; });
    const mfx = mosaicHost.querySelector('#mfx');
    const cellAt = (c, r) => cells.find(q => q.c === c && q.r === r);

    // world camera (pure function of time; frozen at TF)
    function wcam(t) {
      t = Math.min(t, TF);
      if (t < TX) return { s: 1, cx: 540, cy: 765, rot: 0 };
      const u = t - TX;
      const z = eOX(clamp(u / .55));
      let s = Math.exp(Math.log(.17) * z) * Math.exp(-.14 * clamp((u - .4) / 1.04));
      s *= 1 + .05 * bump(clamp((u - .05) / .5));
      const cy = 765 + 2300 * eI2(clamp((u - .25) / 1.2));
      const cx = 540 + 260 * Math.sin(u * 2.1) * clamp(u / .6);
      const rot = -4 * eO3(clamp(u / .45)) + 1.6 * Math.sin(u * 4.6) * clamp((u - .3) / .5);
      return { s, cx, cy, rot };
    }
    function w2s(x, y, cm) { const dx = (x - cm.cx) * cm.s, dy = (y - cm.cy) * cm.s, a = cm.rot * Math.PI / 180; return { x: 540 + dx * Math.cos(a) - dy * Math.sin(a), y: 765 + dx * Math.sin(a) + dy * Math.cos(a) }; }
    function s2w(X, Y, cm) { const a = -cm.rot * Math.PI / 180, dx = X - 540, dy = Y - 765; return { x: cm.cx + (dx * Math.cos(a) - dy * Math.sin(a)) / cm.s, y: cm.cy + (dx * Math.sin(a) + dy * Math.cos(a)) / cm.s }; }

    // indecisive taps (thumb selects a cell, lets go, selects another)
    const TAPS = [[2.375, 330, 1080], [2.625, 770, 960], [2.875, 450, 1230], [3.0625, 800, 1190], [3.1875, 270, 950], [3.3125, 650, 1110], [3.375, 420, 990]].map(([t, X, Y], j) => {
      const w = s2w(X, Y, wcam(t));
      let c = Math.round((w.x - CARD.x - 430) / PX), r = Math.round((w.y - CARD.y - 485) / PY);
      c = Math.max(-5, Math.min(5, c)); r = Math.max(-6, Math.min(11, r));
      if (c === 0 && r === 0) c = 1;
      const cx = CARD.x + c * PX + 430, cy = CARD.y + r * PY + 485;
      const hi = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      hi.innerHTML = `<rect x="-470" y="-525" width="940" height="1050" rx="84" fill="none" stroke="#FF4F7B" stroke-opacity=".35" stroke-width="110"/><rect x="-460" y="-515" width="920" height="1030" rx="76" fill="none" stroke="#FF4F7B" stroke-width="42"/>
        <g transform="translate(330 -380)"><circle r="96" fill="#FF4F7B"/><path d="M-44 2 L-12 34 L48 -30" stroke="#fff" stroke-width="26" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      hi.setAttribute('opacity', 0); mfx.appendChild(hi);
      return { t, c, r, cx, cy, hi, end: 0 };
    });
    TAPS.forEach((tp, j) => { tp.end = j + 1 < TAPS.length ? TAPS[j + 1].t : 99; });
    const tapCell = tp => cellAt(tp.c, tp.r);

    // hearts popping on random cells (likes keep coming)
    const rH = S.rng(77);
    const HEARTS = [];
    for (let t = 2.25; t < TF - 1e-6; t += B / 4) {
      const n = t < 2.9 ? 1 : 2;
      for (let i = 0; i < n; i++) {
        const cm = wcam(t), w = s2w(120 + rH() * 840, 420 + rH() * 900, cm);
        const c = Math.max(-5, Math.min(5, Math.round((w.x - CARD.x - 430) / PX))), r = Math.max(-6, Math.min(11, Math.round((w.y - CARD.y - 485) / PY)));
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.innerHTML = `<path d="${HEART}" fill="#FF4F7B" stroke="#fff" stroke-width="16"/>`;
        g.setAttribute('opacity', 0); mfx.appendChild(g);
        HEARTS.push({ t: t + i * .03, x: CARD.x + c * PX + 740, y: CARD.y + r * PY + 160, g });
      }
    }
    // cell flips (feed refresh) from 2.5
    const rF = S.rng(91);
    const FLIPS = [];
    for (let t = 2.5; t < TF - 1e-6; t += B / 4) for (let i = 0; i < (t < 3 ? 4 : 9); i++) FLIPS.push({ t, cell: cells[Math.floor(rF() * cells.length)], nk: Math.floor(rF() * 16) });

    // ------------------------------------------------------------ app chrome (status bar, header, counter, buttons, tab bar)
    const top = el('div', 'position:absolute;left:0;top:0;width:1080px;height:214px;background:rgba(255,247,250,.82);backdrop-filter:blur(18px);border-bottom:1.5px solid rgba(140,92,255,.10)', chrome);
    el('div', `position:absolute;left:72px;top:26px;font:700 38px ${IN};color:${C.ink};letter-spacing:.01em`, top, '23:47');
    el('div', 'position:absolute;right:66px;top:30px', top, `<svg width="210" height="40" viewBox="0 0 210 40">
      ${[0, 1, 2, 3].map(i => `<rect x="${i * 13}" y="${26 - i * 7}" width="9" height="${10 + i * 7}" rx="2" fill="${C.ink}"/>`).join('')}
      <path d="M86 16 Q104 2 122 16 M92 22 Q104 13 116 22 M98 28 Q104 24 110 28" stroke="${C.ink}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <rect x="140" y="8" width="56" height="26" rx="7" fill="none" stroke="${C.ink}" stroke-width="3" opacity=".6"/><rect x="144" y="12" width="12" height="18" rx="3" fill="#FF3B5C"/><rect x="198" y="15" width="5" height="12" rx="2" fill="${C.ink}" opacity=".6"/></svg>`);
    el('div', 'position:absolute;left:58px;top:114px', top, LOGO(78, 24));
    el('div', `position:absolute;left:0;right:0;top:122px;display:flex;justify-content:center;gap:54px;font:700 36px ${JP};color:#A79FBF`, top,
      `<span style="color:${C.ink};font-weight:900;position:relative">おすすめ<span style="position:absolute;left:8%;right:8%;bottom:-16px;height:7px;border-radius:4px;background:${GRAD}"></span></span><span>近く</span><span>新着</span>`);
    const bell = el('div', 'position:absolute;right:58px;top:116px;width:74px;height:74px', top, `<svg width="74" height="74" viewBox="0 0 74 74"><path d="M37 12 C24 12 18 22 18 34 L18 46 L12 54 L62 54 L56 46 L56 34 C56 22 50 12 37 12 Z" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M30 60 Q37 68 44 60" stroke="${C.ink}" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`);
    const bellBadge = el('div', `position:absolute;right:-10px;top:-6px;min-width:44px;height:44px;padding:0 8px;box-sizing:border-box;border-radius:22px;background:#FF3B5C;color:#fff;font:700 24px ${IN};display:flex;align-items:center;justify-content:center;opacity:0;border:3px solid #FFF7FA`, bell, '0');
    // counter pill
    const cnt = el('div', `position:absolute;left:290px;top:236px;width:500px;height:84px;border-radius:42px;background:rgba(255,255,255,.92);box-shadow:0 12px 30px rgba(80,40,140,.14), inset 0 0 0 2px rgba(140,92,255,.12);display:flex;align-items:center;justify-content:center;gap:12px;color:${C.ink}`, chrome);
    const cntBg = el('div', `position:absolute;inset:0;border-radius:42px;background:linear-gradient(135deg,#FF3B5C,#FF7A45);opacity:0`, cnt);
    const cntIn = el('div', 'position:relative;display:flex;align-items:center;gap:12px', cnt);
    el('div', '', cntIn, `<svg width="44" height="40" viewBox="0 0 44 40"><circle cx="15" cy="12" r="8" fill="currentColor"/><path d="M1 36 C2 24 28 24 29 36 Z" fill="currentColor"/><circle cx="31" cy="11" r="6.5" fill="currentColor" opacity=".55"/><path d="M27 23 C36 21 43 26 43 34 L32 34 Z" fill="currentColor" opacity=".55"/></svg>`);
    el('div', `font:700 34px ${JP}`, cntIn, '残り');
    const odo = el('div', `display:flex;align-items:center;font:700 52px ${SG};height:60px;overflow:hidden`, cntIn);
    const strips = [];
    for (const ch of ['d', ',', 'd', 'd', 'd']) {
      if (ch === ',') { el('span', 'display:inline-block;width:14px;text-align:center', odo, ','); continue; }
      const col = el('div', 'position:relative;width:31px;height:60px;overflow:hidden', odo);
      const st = el('div', 'position:absolute;left:0;top:0;width:31px;text-align:center;line-height:60px', col, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<div>${n}</div>`).join(''));
      strips.unshift(st);   // strips[0] = ones
    }
    const delta = el('div', `position:absolute;left:712px;top:214px;height:48px;padding:0 18px;border-radius:24px;background:linear-gradient(135deg,#FF5C8A,#FF2D6B);color:#fff;font:700 32px ${SG};line-height:48px;white-space:nowrap;opacity:0;box-shadow:0 8px 18px rgba(255,45,107,.35);border:3px solid #fff;transform-origin:20% 50%`, chrome, '');
    const DEL = VAL.map((v, k) => `▲ ${(v - (k ? VAL[k - 1] : 1284)).toLocaleString('en-US')}`);
    const plus = el('span', `display:inline-block;width:0;overflow:hidden;font:700 50px ${SG};line-height:60px`, odo, '+');
    el('div', `font:700 34px ${JP}`, cntIn, '人');
    // action buttons
    const btn = (x, d, inner) => { const b = el('div', `position:absolute;left:${x - d / 2}px;top:${1252 - d / 2}px;width:${d}px;height:${d}px;border-radius:50%;background:#fff;box-shadow:0 16px 34px rgba(80,40,140,.2), 0 3px 8px rgba(80,40,140,.12);z-index:80`, stack); b.fill = el('div', 'position:absolute;inset:0;border-radius:50%;opacity:0', b); el('div', 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center', b, inner); return b; };
    const bNope = btn(320, 136, `<svg width="60" height="60" viewBox="-30 -30 60 60"><path d="M-19 -19 L19 19 M19 -19 L-19 19" stroke="${C.nope}" stroke-width="10" stroke-linecap="round"/></svg>`);
    const bStar = btn(540, 100, `<svg width="48" height="48" viewBox="-24 -24 48 48"><path d="M0 -20 L6 -6 L21 -6 L9 3 L13 18 L0 9 L-13 18 L-9 3 L-21 -6 L-6 -6 Z" fill="${C.b}"/></svg>`);
    const bLike = btn(760, 136, `<svg width="66" height="60" viewBox="-33 -30 66 60"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF6A8E"/><stop offset="1" stop-color="#FF2D6B"/></linearGradient></defs><path d="M0 24 C-34 2 -40 -24 -20 -30 C-9 -33 -2 -26 0 -18 C2 -26 9 -33 20 -30 C40 -24 34 2 0 24 Z" fill="url(#hg)"/></svg>`);
    bNope.fill.style.background = C.nope; bLike.fill.style.background = 'linear-gradient(135deg,#FF6A8E,#FF2D6B)';
    bNope.ic = bNope.lastChild; bLike.ic = bLike.lastChild;
    const tabbar = el('div', 'position:absolute;left:0;top:1600px;width:1080px;height:320px;background:rgba(255,250,252,.86);backdrop-filter:blur(18px);border-top:1.5px solid rgba(140,92,255,.10)', chrome);
    el('div', 'position:absolute;left:0;right:0;top:38px;display:flex;justify-content:space-around', tabbar, ['M-18 4 L0 -16 L18 4 L18 20 L-18 20 Z', 'M0 18 C-26 2 -30 -16 -16 -20 C-8 -22 -2 -16 0 -10 C2 -16 8 -22 16 -20 C30 -16 26 2 0 18 Z', 'M-20 -14 L20 -14 L20 10 L2 10 L-10 20 L-10 10 L-20 10 Z', 'M0 -4 m-10 0 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M-20 22 C-18 8 18 8 20 22'].map((d, i) =>
      `<svg width="64" height="64" viewBox="-32 -32 64 64"><path d="${d}" fill="${i === 0 ? C.ink : 'none'}" stroke="${i === 0 ? C.ink : '#A79FBF'}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg>`).join(''));

    // ------------------------------------------------------------ notifications (pile up in the overload)
    const NOTI = [
      [2.25, '新しいおすすめ', '+128人が追加されました'], [2.5, 'いいかもが届きました', '3人があなたに興味あり'], [2.75, '今日のピックアップ', '相性98%の人が10人'],
      [2.875, '近くに新着', '+42人'], [3.0, 'ブースト中', 'あなたの表示 ×3'], [3.125, 'まだ見ていない人', '2,480人'], [3.25, 'おすすめを更新', '新しい顔ぶれ'],
      [3.3125, 'いいかもが届きました', '+5人'], [3.375, '急いで！', '人気の人は早い者勝ち'],
    ].map(([t, a, b], i) => {
      const n = el('div', `position:absolute;left:70px;top:0;width:940px;height:138px;border-radius:36px;background:#FFFFFF;box-shadow:0 20px 44px rgba(60,20,100,.2), inset 0 0 0 1.5px rgba(140,92,255,.12);display:flex;align-items:center;gap:24px;padding:0 34px;box-sizing:border-box;transform-origin:50% 0;opacity:0;z-index:${10 + i}`, notifL,
        `${LOGO(76, 22)}<div style="flex:1;min-width:0"><div style="font:900 34px ${JP};color:${C.ink};white-space:nowrap">${a}</div><div style="font:500 29px ${JP};color:#6E6688;margin-top:4px;white-space:nowrap">${b}</div></div><div style="font:500 26px ${JP};color:#A39BBF;align-self:flex-start;margin-top:30px">いま</div>`);
      n.sh = el('div', 'position:absolute;inset:0;border-radius:36px;background:#2A1D4A;opacity:0', n);
      return { t, n };
    });
    const BADGE = ['3', '8', '15', '27', '44', '61', '80', '99', '99+'];

    // ------------------------------------------------------------ thumb (POV) + ripples
    const thumbW = el('div', 'position:absolute;left:0;top:0;width:0;height:0', thumbL);
    const thumbS = el('div', 'position:absolute;left:-121px;top:-22px;width:242px;height:1500px;transform-origin:121px 22px', thumbW, `<svg width="242" height="1500" viewBox="0 0 220 1364" style="display:block;overflow:visible">
      <defs><linearGradient id="thG" x1="0" x2="1"><stop offset="0" stop-color="#D6957A"/><stop offset=".3" stop-color="#F1BFA0"/><stop offset=".55" stop-color="#F7CCAE"/><stop offset="1" stop-color="#D99A7B"/></linearGradient>
      <linearGradient id="nlG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF4EE"/><stop offset=".25" stop-color="#F8D9CC"/><stop offset="1" stop-color="#F0C2B0"/></linearGradient></defs>
      <path d="M22 1364 L20 190 C20 78 62 20 110 20 C158 20 200 78 200 190 L204 1364 Z" fill="url(#thG)"/>
      <path d="M36 1364 L34 200 C34 120 60 60 96 40" stroke="#FFE2CF" stroke-opacity=".55" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M62 124 C62 70 86 46 110 46 C134 46 158 70 158 124 L156 216 Q110 236 64 216 Z" fill="url(#nlG)"/>
      <path d="M64 216 Q110 238 156 216" stroke="#C9846A" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
      <path d="M74 96 C80 64 96 54 110 54" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".8"/>
      <path d="M48 392 Q110 412 172 392 M56 420 Q110 436 164 420" stroke="#C1805F" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/></svg>`);
    const ripples = [0, 1, 2, 3].map(() => el('div', 'position:absolute;left:0;top:0;width:200px;height:200px;margin:-100px 0 0 -100px;border-radius:50%;border:6px solid rgba(255,255,255,.95);box-shadow:0 0 0 4px rgba(255,79,123,.35), inset 0 0 0 3px rgba(255,79,123,.25);opacity:0', thumbL));

    const anchors = [];      // {t0, t1, f(t) -> {x,y}, p0, p1}
    const grabLocal = k => ({ x: 470 + Math.round((hash(k, 3) - .5) * 60), y: 560 + Math.round((hash(k, 5) - .5) * 50) });
    const RIP = [];
    for (let k = 0; k < SW.length; k++) {
      const g = grabAt(k), sw = SW[k], lp = grabLocal(k);
      anchors.push({ t0: g, t1: sw.r, f: t => cardPoint(k, lp, t), p: () => 1 });
      if (k > 0) RIP.push({ t: g, k });
      const ft = k < 4 ? .07 : .025, P0 = cardPoint(k, lp, sw.r);
      anchors.push({ t0: sw.r, t1: sw.r + ft, f: t => { const u = eO2(seg(t, sw.r, ft)); return { x: P0.x + sw.d * (k < 4 ? 90 : 40) * u, y: P0.y - 26 * u }; }, p: t => 1 - seg(t, sw.r, ft) });
    }
    { const lp = grabLocal(9); anchors.push({ t0: grabAt(9), t1: TX, f: t => cardPoint(9, lp, t), p: () => 1 }); RIP.push({ t: grabAt(9), k: 9 }); }
    const P9 = cardPoint(9, grabLocal(9), TX);
    anchors.push({ t0: TX, t1: TX + .14, f: t => { const u = eO3(seg(t, TX, .14)); return { x: P9.x + 190 * u, y: P9.y + 300 * u }; }, p: t => 1 - seg(t, TX, .06) });
    TAPS.forEach((tp, j) => {
      const hold = Math.min(.1, .55 * (tp.end - tp.t));
      anchors.push({ t0: tp.t, t1: j === TAPS.length - 1 ? TF + .01 : tp.t + hold, f: t => w2s(tp.cx, tp.cy + 60, wcam(t)), p: () => 1 });
      RIP.push({ t: tp.t, tap: 1 });
    });
    anchors.sort((a, b) => a.t0 - b.t0);
    function thumbAt(t) {
      const tc = Math.min(t, TF);
      let prev = null, next = null;
      for (const a of anchors) {
        if (tc >= a.t0 && tc <= a.t1) { const q = a.f(tc); return { x: q.x, y: q.y, p: a.p(tc) }; }
        if (a.t1 < tc) prev = a; else if (a.t0 > tc && !next) next = a;
      }
      if (!prev) { const q = next.f(next.t0); return { x: q.x, y: q.y, p: 1 }; }
      const A = prev.f(prev.t1), Bp = next ? next.f(next.t0) : A, G0 = prev.t1, G1 = next ? next.t0 : G0 + 1;
      const u = clamp((tc - G0) / (G1 - G0)), e = eIO3(u), arc = Math.sin(Math.PI * u) * Math.min(60, (G1 - G0) * 200);
      const p = Math.max(1 - (tc - G0) / .035, 1 - (G1 - tc) / .035, 0);
      return { x: lerp(A.x, Bp.x, e) + arc * .3, y: lerp(A.y, Bp.y, e) - arc, p: clamp(p) };
    }
    const THUMB_FROZEN = thumbAt(TF);

    // ------------------------------------------------------------ captions (frosted narrator bar)
    const L0 = S.L[0], PH = L0.phrases;
    const strip = s => s.replace(/[、。？！\s]/g, '');
    function charTimes(ph) {
      const n = strip(ph.text).length; let i = 0;
      return [...ph.text].map(ch => { if (/[、。？！]/.test(ch)) return ph.t0 + (ph.t1 - ph.t0) * Math.max(0, i - 1) / n; const v = ph.t0 + (ph.t1 - ph.t0) * i / n; i++; return v; });
    }
    const capBar = el('div', `position:absolute;left:56px;width:968px;bottom:400px;height:206px;border-radius:42px;background:linear-gradient(180deg, rgba(48,34,80,.88), rgba(24,15,44,.93));backdrop-filter:blur(24px) saturate(1.6);border:2px solid rgba(255,255,255,.2);box-shadow:0 26px 60px rgba(30,10,60,.3), inset 0 2px 0 rgba(255,255,255,.18);overflow:hidden;opacity:0;transform-origin:50% 100%`, capL);
    const vu = el('div', 'position:absolute;left:30px;top:24px;display:flex;gap:5px;align-items:flex-end;height:26px', capBar);
    const vuBars = [0, 1, 2, 3].map(() => el('div', 'width:6px;height:8px;border-radius:3px;background:#FF8FB1', vu));
    function capPage(lines, size, emph, times, gap) {
      const pg = el('div', `position:absolute;left:0;right:0;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${gap}px;padding-top:6px`, capBar);
      const spans = [];
      let gi = 0;
      for (const ln of lines) {
        const row = el('div', `display:flex;font:900 ${size}px ${JP};line-height:1.08;letter-spacing:.02em;color:#fff;white-space:nowrap`, pg);
        for (const ch of ln) {
          const o = el('span', 'display:inline-block;transform-origin:50% 80%;opacity:0', row);
          const isE = emph.includes(gi);
          const inn = el('span', `display:inline-block;opacity:.5;${isE ? 'background:linear-gradient(180deg,#FFC2D4,#FF7FA8 55%,#C9A2FF);-webkit-background-clip:text;background-clip:text;color:transparent;' : ''}`, o, ch);
          spans.push({ o, inn, t: times[gi], ch, e: isE });
          gi++;
        }
      }
      return { pg, spans };
    }
    const rng01 = (a, b) => [...Array(b - a)].map((_, i) => a + i);
    const p1 = capPage(['アプリにいい人が', '多すぎて、'], 72, [...rng01(4, 7), ...rng01(8, 12)], charTimes(PH[0]), 6);
    const p2 = capPage(['だれも選べない。'], 88, rng01(3, 7), charTimes(PH[1]), 0);
    S.tl.fromTo(capBar, { opacity: 0, y: 70, scale: .94 }, { opacity: 1, y: 0, scale: 1, duration: .34, ease: 'back.out(1.8)' }, .2);
    function popChars(P, t0, tOut) {
      P.spans.forEach((s, i) => {
        S.tl.fromTo(s.o, { opacity: 0, y: 46, scale: .5, rotation: (i % 2 ? 8 : -8) }, { opacity: 1, y: 0, scale: 1, rotation: 0, duration: .26, ease: 'back.out(2.6)', immediateRender: false }, t0 + i * .022);
        S.tl.fromTo(s.inn, { opacity: .5 }, { opacity: 1, duration: .07, ease: 'none', immediateRender: false }, Math.max(t0 + i * .022 + .05, s.t - .03));
        S.tl.fromTo(s.o, { scale: 1.2 }, { scale: 1, duration: .2, ease: 'power2.out', immediateRender: false }, Math.max(t0 + i * .022 + .26, s.t - .03));
        if (tOut) S.tl.to(s.o, { opacity: 0, y: -34, duration: .09, ease: 'power2.in' }, tOut + i * .006);
      });
    }
    popChars(p1, .24, TX - .17);
    S.tl.set(p2.pg, { opacity: 0 }, 0).set(p2.pg, { opacity: 1 }, TX - .02);
    popChars(p2, TX + .02, 0);
    S.tl.to(capBar, { height: 150, duration: .16, ease: 'power3.inOut' }, TX - .08);
    // caption glitches out at the freeze
    S.tl.set(capBar, { x: 26, skewX: -8 }, TF).set(capBar, { x: -18, skewX: 6, opacity: .6 }, TF + FR).set(capBar, { opacity: 0 }, TF + 2 * FR);

    // ------------------------------------------------------------ FREEZE: それ、 hero + glitch bars
    const sore = el('div', `position:absolute;left:0;right:0;top:760px;text-align:center;font:900 236px ${JP};color:#fff;letter-spacing:-.02em;line-height:1;opacity:0;transform-origin:50% 50%`, heroL, 'それ、');
    const rB = S.rng(5);
    const bars = [];
    for (let i = 0; i < 14; i++) bars.push(el('div', `position:absolute;left:${Math.round(rB() * 500) - 200}px;top:${(() => { const R = [[230, 700], [1040, 1300], [1540, 1880]][i % 3]; return Math.round(R[0] + rB() * (R[1] - R[0])); })()}px;width:${Math.round(400 + rB() * 900)}px;height:${Math.round(6 + rB() * 46)}px;background:${['#29E0FF', '#FF2B6B', '#FFFFFF', '#0C0818', '#B6FF3B'][i % 5]};opacity:0;mix-blend-mode:${i % 5 === 3 ? 'normal' : 'screen'}`, barsL));
    const BAR_FRAMES = [[TX, 2, 0], [3.0, 1, 1], [3.375, 1, 2], [TF, 5, 3], [3.875, 2, 4]];

    // logo heartbeat (the system wakes up) -> modal
    const logoH = el('div', 'position:absolute;left:480px;top:1110px;width:120px;height:120px;opacity:0;transform-origin:50% 50%', heroL, LOGO(120, 34));
    const logoRing = el('div', 'position:absolute;left:480px;top:1110px;width:120px;height:120px;border-radius:34px;border:5px solid rgba(255,200,220,.9);opacity:0;transform-origin:50% 50%', heroL);
    const MW = 944, MH = 720, MCY = 905;
    const modal = el('div', `position:absolute;left:${540 - MW / 2}px;top:${MCY - MH / 2}px;width:${MW}px;height:${MH}px;border-radius:60px;background:linear-gradient(180deg,#FFFFFF 0%,#FFF5F8 100%);box-shadow:0 50px 120px rgba(255,110,150,.38), 0 10px 30px rgba(60,20,90,.18), inset 0 0 0 2px rgba(255,255,255,.9);opacity:0;transform-origin:50% 50%;overflow:hidden`, heroL);
    const modalCol = el('div', `position:absolute;inset:0;background:${GRAD}`, modal);
    const mDim = el('div', 'position:absolute;inset:0;background:#1E1530;opacity:0;z-index:5', modal);
    const mLogo = el('div', 'position:absolute;left:428px;top:52px;opacity:0', modal, LOGO(88, 26));
    const mLabel = el('div', `position:absolute;left:0;right:0;top:158px;text-align:center;font:700 32px ${JP};color:${C.sub};letter-spacing:.14em;opacity:0`, modal, 'アプリからのお知らせ');
    const hlSvg = el('div', 'position:absolute;left:0;top:0', modal, `<svg width="${MW}" height="${MH}" style="position:absolute;left:0;top:0"><rect class="hlr" x="96" y="444" width="680" height="54" rx="27" fill="url(#hl)"/></svg>`);
    const hlr = hlSvg.querySelector('.hlr');
    const heroRows = [['あ', 'な', 'た', 'の'], ['せ', 'い', 'じ', 'ゃ', 'な', 'い', '。']];
    const heroTimes = charTimes(PH[3]);
    const heroChars = [];
    heroRows.forEach((row, ri) => {
      const r = el('div', `position:absolute;left:${ri ? 30 : 0}px;right:0;top:${232 + ri * 138}px;display:flex;justify-content:center;font:900 116px ${JP};line-height:1.1;color:${C.ink};letter-spacing:.01em`, modal);
      row.forEach(ch => { const s = el('span', 'display:inline-block;opacity:0;transform-origin:50% 90%', r, ch); heroChars.push(s); });
    });
    { const a = heroChars[4], b = heroChars[9], row = a.parentNode; const x0 = row.offsetLeft + a.offsetLeft - 8, x1 = row.offsetLeft + b.offsetLeft + b.offsetWidth + 8;
      hlr.setAttribute('x', x0); hlr.dataset.w = x1 - x0; hlr.setAttribute('y', row.offsetTop + a.offsetTop + a.offsetHeight * .56); }
    const mBtn = el('div', `position:absolute;left:292px;top:582px;width:360px;height:92px;border-radius:46px;background:${GRAD};color:#fff;font:900 38px ${JP};display:flex;align-items:center;justify-content:center;letter-spacing:.12em;box-shadow:0 14px 30px rgba(200,80,200,.35);opacity:0`, modal, 'わかった');

    // bokeh
    const rK = S.rng(33);
    const bokeh = [...Array(18)].map(() => { const s = 30 + rK() * 120; const b = el('div', `position:absolute;left:0;top:0;width:${s}px;height:${s}px;margin:${-s / 2}px 0 0 ${-s / 2}px;border-radius:50%;background:radial-gradient(closest-side, rgba(255,255,255,.95), rgba(255,220,235,.4) 60%, rgba(255,255,255,0))`, bokehL); b.q = [rK() * 1080, 300 + rK() * 1500, 40 + rK() * 110, rK() * 6.28, .4 + rK() * .6]; return b; });

    // tease notification
    const tease = el('div', `position:absolute;left:62px;top:232px;width:956px;height:226px;border-radius:44px;background:linear-gradient(180deg, rgba(40,28,66,.95), rgba(24,16,42,.96));backdrop-filter:blur(20px);box-shadow:0 30px 70px rgba(20,8,40,.45), inset 0 0 0 2px rgba(255,255,255,.12);opacity:0;transform-origin:50% 0`, teaseL,
      `<div style="position:absolute;left:36px;top:30px;width:76px;height:76px;border-radius:22px;background:${GRAD};display:flex;align-items:center;justify-content:center;font:900 50px ${IN};color:#fff">?</div>
       <div style="position:absolute;left:134px;top:36px;font:900 34px ${JP};color:rgba(255,255,255,.92);letter-spacing:.1em">？？？</div>
       <div style="position:absolute;right:40px;top:40px;font:500 28px ${JP};color:rgba(255,255,255,.5)">いま</div>
       <div class="tq" style="position:absolute;left:134px;top:92px;font:900 72px ${JP};color:#fff;white-space:nowrap;letter-spacing:.01em;line-height:1.3">じゃあ、<span style="background:linear-gradient(180deg,#FFE08A,#FF8FB1);-webkit-background-clip:text;background-clip:text;color:transparent">なに</span>のせい<span class="qm" style="display:inline-block;transform-origin:50% 80%;color:#FF8FB1">？</span></div>`);
    const qm = tease.querySelector('.qm');
    const typing = el('div', 'position:absolute;left:196px;top:478px;width:176px;height:80px;border-radius:40px;background:rgba(32,22,54,.92);box-shadow:0 14px 30px rgba(20,8,40,.35);opacity:0;transform-origin:20% 0', teaseL);
    const dots = [0, 1, 2].map(i => el('div', `position:absolute;left:${42 + i * 36}px;top:31px;width:20px;height:20px;border-radius:50%;background:#fff`, typing));

    // speed lines + flash at the explode
    const rS = S.rng(13);
    const SL = [...Array(30)].map((_, i) => ({ a: (i / 30) * Math.PI * 2 + rS() * .15, L: 180 + rS() * 280, w: 5 + rS() * 9, d: rS() * .06 }));
    const slSvg = el('div', 'position:absolute;left:0;top:0', fxL, `<svg width="1080" height="1920" style="position:absolute;left:0;top:0">${SL.map(() => '<line stroke="#fff" stroke-linecap="round"/>').join('')}</svg>`);
    const slEls = [...slSvg.querySelectorAll('line')];
    const flash = el('div', 'position:absolute;inset:0;background:#fff;opacity:0', fxL);
    // heart burst from the like button on right swipes
    const rHB = S.rng(55);
    const HB = [];
    SW.forEach(sw => { if (sw.d > 0) for (let i = 0; i < 6; i++) HB.push({ t: sw.r + i * .012, vx: (rHB() - .5) * 520, vy: -(520 + rHB() * 420), s: .6 + rHB() * .7, r: (rHB() - .5) * 50,
      e: el('div', 'position:absolute;left:0;top:0;width:60px;height:56px;margin:-28px 0 0 -30px;opacity:0;z-index:90', fxL, `<svg width="60" height="56" viewBox="-33 -30 66 60"><path d="M0 24 C-34 2 -40 -24 -20 -30 C-9 -33 -2 -26 0 -18 C2 -26 9 -33 20 -30 C40 -24 34 2 0 24 Z" fill="${['#FF4F7B', '#FF8FB1', '#C35CFF'][i % 3]}" stroke="#fff" stroke-width="4"/></svg>`) }); });

    // ------------------------------------------------------------ counter value + glitch envelope
    function counterV(t) {
      t = Math.min(t, TF);
      let v = 1284;
      for (let k = 0; k < SW.length; k++) { const u = eO3(seg(t, SW[k].r, .11)); v = lerp(v, VAL[k], u); }
      if (t >= TX) v = lerp(v, 9999, eI2(seg(t, TX, .6)));
      return v;
    }
    function glitchAt(t) {   // {d: displacement px, r: rgb split px, seed}
      const f = Math.round(t * 60);
      let d = 0, r = 0;
      const hit = (t0, n, D, Rr) => { const i = Math.round((t - t0) * 60); if (i >= 0 && i < n) { d = Math.max(d, D * (1 - i / n) * (i % 2 ? .6 : 1)); r = Math.max(r, Rr * (1 - i / n)); } };
      hit(TX, 4, 70, 16); hit(3.0, 2, 36, 8); hit(3.25, 2, 30, 7); hit(3.375, 2, 46, 10); hit(3.875, 3, 54, 12);
      hit(TF, 7, 96, 22);
      if (t >= TF + 7 * FR && t < TP) r = Math.max(r, 3.2 + 1.2 * Math.sin(t * 9));
      if (t >= TX + 4 * FR && t < TF) r = Math.max(r, 1.5 * clamp((t - 2.9) / .5));
      return { d, r, seed: 1 + (f % 97) };
    }

    // ------------------------------------------------------------ per-frame
    let lastFilter = '';
    S.frame(t => {
      const tc = Math.min(t, TF);
      // background blobs drift
      blobs.forEach((b, i) => { const [x, y, r] = b.p; b.style.transform = `translate(${(x - r + 60 * Math.sin(t * .9 + i * 2)).toFixed(1)}px, ${(y - r + 50 * Math.cos(t * .7 + i)).toFixed(1)}px) scale(${(1 + .08 * Math.sin(t * 1.3 + i)).toFixed(3)})`; });

      // world camera
      const cm = wcam(t);
      world.style.transform = `translate(540px, 765px) rotate(${cm.rot.toFixed(3)}deg) scale(${cm.s.toFixed(5)}) translate(${(-cm.cx).toFixed(2)}px, ${(-cm.cy).toFixed(2)}px)`;

      // hero cards
      cards.forEach((c, k) => {
        const f = cardTf(k, t);
        if (f.op <= 0) { c.style.visibility = 'hidden'; return; }
        c.style.visibility = 'visible';
        c.style.opacity = f.op.toFixed(3);
        c.style.transform = `translate(${f.x.toFixed(2)}px, ${f.y.toFixed(2)}px) rotate(${f.rot.toFixed(3)}deg) scale(${f.sc.toFixed(4)})`;
        c.pp.setAttribute('transform', `translate(${(f.x * .05 + 4 * Math.sin(t * 2.2 + k)).toFixed(2)} ${(3 * Math.sin(t * 1.7 + k)).toFixed(2)})`);
        const ta = topAt(k), fill = k === 0 ? 1 : eO3(seg(tc, ta + .01, .22));
        c.rg.setAttribute('stroke-dashoffset', (c.ring * (1 - fill * c.compat / 100)).toFixed(1));
        const sw = SW[k], st = clamp((f.drag - 22) / 90);
        const dir = sw ? sw.d : -1;
        c.lk.style.opacity = dir > 0 ? st : 0; c.np.style.opacity = dir < 0 ? st : 0;
        c.lk.style.transform = `rotate(-14deg) scale(${(1.25 - .25 * st).toFixed(3)})`; c.np.style.transform = `rotate(12deg) scale(${(1.25 - .25 * st).toFixed(3)})`;
        c.tint.style.background = dir > 0 ? 'rgba(255,79,123,.28)' : 'rgba(90,104,150,.3)'; c.tint.style.opacity = (st * .8).toFixed(3);
      });
      // buttons pulse on swipes
      let pn = 0, pl = 0;
      SW.forEach(sw => { const u = seg(tc, sw.r - .02, .24); const v = u > 0 && u < 1 ? Math.sin(Math.PI * u) * (1 - u) * 1.6 : 0; if (sw.d < 0) pn = Math.max(pn, v); else pl = Math.max(pl, v); });
      const bt = (b, v) => { b.style.transform = `scale(${(1 + .3 * v).toFixed(3)})`; b.fill.style.opacity = clamp(v * 1.5).toFixed(3); b.ic.style.filter = v > .25 ? 'brightness(0) invert(1)' : 'none'; };
      bt(bNope, pn); bt(bLike, pl);
      const explode = seg(t, TX, .2);
      [bNope, bStar, bLike].forEach(b => { b.style.opacity = (1 - explode).toFixed(3); });

      // mosaic
      mosaicHost.style.visibility = t >= TX ? 'visible' : 'hidden';
      if (t >= TX) {
        for (const c of cells) {
          const u = seg(tc, TX - .01 + .016 * c.d, .26);
          let sc = lerp(.5, 1, eOB(u, 2)), sx = 1, k = c.k;
          for (const fl of FLIPS) if (fl.cell === c && tc >= fl.t) { const fu = seg(tc, fl.t, .12); if (fu < 1) sx = Math.abs(Math.cos(Math.PI * fu)); if (fu >= .5) k = fl.nk; }
          for (const tp of TAPS) if (tp.c === c.c && tp.r === c.r) { const on = tc >= tp.t && tc < tp.end + .06; if (on) sc *= 1 - .05 * (1 - seg(tc, tp.t + .06, .1)); }
          const tr = `translate(${c.x + 430} ${c.y + 485}) scale(${(sx * sc).toFixed(4)} ${sc.toFixed(4)}) translate(-430 -485)`;
          if (tr !== c.last) { c.g.setAttribute('transform', tr); c.last = tr; }
          const op = clamp(u * 3).toFixed(3);
          if (op !== c.lop) { c.g.setAttribute('opacity', op); c.lop = op; }
          if (k !== c.lastK) { c.use.setAttribute('href', `#cell${k}`); c.lastK = k; }
        }
        HEARTS.forEach(h => { const u = seg(tc, h.t, .22); h.g.setAttribute('opacity', u > 0 ? 1 : 0); h.g.setAttribute('transform', `translate(${h.x} ${h.y}) scale(${(u > 0 ? eOB(u, 3) : 0).toFixed(3)})`); });
        TAPS.forEach(tp => {
          const on = seg(tc, tp.t, .05), off = seg(tc, tp.end - .015, .06);
          const v = on * (1 - off);
          tp.hi.setAttribute('opacity', v.toFixed(3));
          tp.hi.setAttribute('transform', `translate(${tp.cx} ${tp.cy}) scale(${(1 + .08 * (1 - eO3(seg(tc, tp.t, .14)))).toFixed(3)})`);
        });
      }

      HB.forEach(h => {
        const u = (tc - h.t) / .55;
        if (u < 0 || u >= 1 || t >= TF) { h.e.style.opacity = 0; return; }
        const tt = tc - h.t;
        h.e.style.opacity = (1 - eI2(u)).toFixed(3);
        h.e.style.transform = `translate(${(760 + h.vx * tt).toFixed(1)}px, ${(1230 + h.vy * tt + 900 * tt * tt).toFixed(1)}px) rotate(${(h.r * u).toFixed(1)}deg) scale(${(h.s * eOB(clamp(u * 4), 3)).toFixed(3)})`;
      });

      // speed lines + flash
      const su = seg(t, TX, .32);
      slEls.forEach((ln, i) => {
        const q = SL[i], u = clamp((t - TX - q.d) / .3);
        if (u <= 0 || u >= 1) { ln.setAttribute('stroke-opacity', 0); return; }
        const r0 = 160 + 1300 * eO3(u), r1 = r0 + q.L * (1 - .4 * u);
        ln.setAttribute('x1', (540 + Math.cos(q.a) * r0).toFixed(1)); ln.setAttribute('y1', (765 + Math.sin(q.a) * r0).toFixed(1));
        ln.setAttribute('x2', (540 + Math.cos(q.a) * r1).toFixed(1)); ln.setAttribute('y2', (765 + Math.sin(q.a) * r1).toFixed(1));
        ln.setAttribute('stroke-width', q.w); ln.setAttribute('stroke-opacity', (.85 * (1 - u)).toFixed(3));
      });
      flash.style.opacity = (t >= TX ? .55 * (1 - eO2(seg(t, TX, .16))) : 0).toFixed(3);

      // counter
      const V = counterV(t);
      const plusOn = tc >= TX + .6;
      const vv = plusOn ? 9999 : V;
      strips.forEach((st, i) => {
        const p10 = Math.pow(10, i);
        let pos = i === 0 ? vv % 10 : (Math.floor(vv / p10) % 10) + clamp((vv % p10) - (p10 - 1));
        st.style.transform = `translateY(${(-pos * 60).toFixed(2)}px)`;
      });
      const dV = Math.abs(counterV(t + 1 / 120) - counterV(t - 1 / 120)) * 60;
      odo.style.filter = dV > 30 && t < TF ? `blur(${Math.min(2.5, dV / 400).toFixed(2)}px)` : 'none';
      plus.style.width = plusOn ? '30px' : '0px';
      const red = plusOn ? 1 : seg(tc, TX + .3, .3);
      cntBg.style.opacity = red.toFixed(3);
      cnt.style.color = red > .5 ? '#fff' : C.ink;
      let cs = 1;
      SW.forEach(sw => { cs += .08 * bump(seg(tc, sw.r, .18)); });
      cs += .14 * bump(seg(tc, TX + .6, .25));
      cnt.style.transform = `scale(${cs.toFixed(3)})`;
      { let kd = -1; SW.forEach((sw, k) => { if (tc >= sw.r + .02) kd = k; });
        if (kd < 0 || tc >= TX + .25) delta.style.opacity = 0;
        else {
          const u = seg(tc, SW[kd].r + .02, .16);
          if (delta.textContent !== DEL[kd]) delta.textContent = DEL[kd];
          delta.style.opacity = (1 - seg(tc, TX, .2)).toFixed(3);
          delta.style.transform = `scale(${lerp(.55, 1, eOB(u, 3)).toFixed(3)}) rotate(${(-6 + 6 * eO3(u)).toFixed(2)}deg)`;
        } }
      // bell badge
      let nb = -1; NOTI.forEach((n, i) => { if (tc >= n.t) nb = i; });
      bellBadge.style.opacity = nb >= 0 ? 1 : 0;
      if (nb >= 0) { bellBadge.textContent = BADGE[nb]; bellBadge.style.transform = `scale(${(1 + .4 * bump(seg(tc, NOTI[nb].t, .16))).toFixed(3)})`; }

      // UI jitter (overload) — frozen at TF
      const fj = Math.round(tc * 60);
      let A = 0;
      if (tc >= 2.3) A = 1.5 + 8 * eI2(seg(tc, 2.3, TF - 2.3));
      [2.0, 3.0, 3.25, 3.375].forEach(h => { A += 14 * (1 - seg(tc, h, .08)) * (tc >= h ? 1 : 0); });
      const jx = (hash(fj, 1) - .5) * 2 * A, jy = (hash(fj, 2) - .5) * 2 * A * .6;
      chrome.style.transform = `translate(${jx.toFixed(1)}px, ${jy.toFixed(1)}px)`;
      notifL.style.transform = `translate(${(-jx * .7).toFixed(1)}px, ${(jy * .8).toFixed(1)}px)`;

      // notifications
      NOTI.forEach((n, i) => {
        if (tc < n.t) { n.n.style.opacity = 0; return; }
        const u = seg(tc, n.t, .22);
        let s = 0;
        for (let j = i + 1; j < NOTI.length; j++) s += eOB(seg(tc, NOTI[j].t, .2), 1.6);
        const y = lerp(-170, 340, eOB(u, 1.5)) + 74 * s;
        const sc = 1 - .04 * s;
        n.n.style.opacity = (clamp(u * 4) * (1 - clamp((s - 4.6) / 1))).toFixed(3);
        n.n.style.transform = `translateY(${y.toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${((hash(i, 9) - .5) * 2.4 * clamp(s)).toFixed(2)}deg)`;
        n.n.sh.style.opacity = Math.min(.42, s * .11).toFixed(3);
      });

      // thumb
      let th;
      if (t < TF) th = thumbAt(t); else th = { ...THUMB_FROZEN };
      let exitU = 0;
      if (t >= TP) { exitU = eI2(seg(t, TP, .5)); th.x += 560 * exitU; th.y += 980 * exitU; th.p = 0; }
      const baseX = 1470, baseY = 1800;
      const ang = Math.atan2(-(baseX - th.x), (baseY - th.y)) * 180 / Math.PI;
      const lift = 1 - th.p;
      thumbW.style.transform = `translate(${th.x.toFixed(1)}px, ${th.y.toFixed(1)}px) rotate(${ang.toFixed(2)}deg) scale(${(1.02 + .05 * lift).toFixed(4)})`;
      thumbS.style.filter = `drop-shadow(${(10 + 30 * lift).toFixed(1)}px ${(14 + 40 * lift).toFixed(1)}px ${(10 + 22 * lift).toFixed(1)}px rgba(60,20,80,${(.34 - .12 * lift).toFixed(3)}))`;
      thumbW.style.opacity = t >= TP ? (1 - seg(t, TP + .3, .2)).toFixed(3) : 1;
      // ripples
      const live = RIP.filter(r => tc >= r.t && tc < r.t + .36).slice(-4);
      ripples.forEach((rp, i) => {
        const r = live[i];
        if (!r || t >= TP) { rp.style.opacity = 0; return; }
        const u = seg(tc, r.t, .36), P = r.tap ? thumbAt(r.t + .001) : thumbAt(r.t + .001);
        rp.style.opacity = (.8 * (1 - u)).toFixed(3);
        rp.style.transform = `translate(${P.x.toFixed(1)}px, ${P.y.toFixed(1)}px) scale(${(.25 + .85 * eO3(u)).toFixed(3)})`;
        rp.style.borderColor = r.tap ? 'rgba(255,120,160,.95)' : 'rgba(255,255,255,.95)';
      });

      // glitch filter + freeze dim + payoff blur
      const G = glitchAt(t);
      gTurb.setAttribute('seed', G.seed);
      gDisp.setAttribute('scale', G.d.toFixed(1));
      gR.setAttribute('dx', (-G.r).toFixed(2)); gB.setAttribute('dx', (G.r).toFixed(2));
      let filt = '';
      if (G.d > .5 || G.r > .3) filt += 'url(#glitch) ';
      const fz = t >= TF ? 1 : 0;
      const pay = seg(t, TP, .3);
      if (fz) filt += `saturate(${lerp(lerp(1, .3, seg(t, TF, 4 * FR)), 1.15, pay).toFixed(3)}) `;
      if (fz && pay <= 0) filt += `blur(${(2.5 * eO2(seg(t, TF + .1, .6))).toFixed(2)}px) `;
      if (pay > 0) filt += `blur(${lerp(2.5, 22, eO2(pay)).toFixed(2)}px) brightness(${(1 + .06 * pay).toFixed(3)})`;
      filt = filt.trim() || 'none';
      if (filt !== lastFilter) { app.style.filter = filt; lastFilter = filt; }
      // push-in during the freeze, then settle
      const push = t >= TF ? 1 + .035 * eIO3(seg(t, TF, TP - TF)) + .03 * eO3(pay) : 1;
      app.style.transform = `scale(${push.toFixed(4)})`;
      dim.style.opacity = (fz ? lerp(.7 * seg(t, TF, 3 * FR), 0, eO2(pay)) : 0).toFixed(3);
      wash.style.opacity = eO2(pay).toFixed(3);
      rays.style.opacity = (t >= TP ? .55 * eO2(seg(t, TP + .05, .5)) * (1 - .3 * eO3(seg(t, TT, .4))) : 0).toFixed(3);
      rays.style.transform = `rotate(${(t * 9).toFixed(2)}deg) scale(${(t >= TP ? lerp(.6, 1, eOX(seg(t, TP, .7))) : .6).toFixed(4)})`;
      scan.style.opacity = (fz ? .9 * (1 - pay) : 0).toFixed(3);
      scan.style.transform = `translateY(${((t * 24) % 6).toFixed(2)}px)`;
      // glitch bars
      let bi = -1, bf = 0;
      BAR_FRAMES.forEach(([t0, n, id]) => { const i = Math.round((t - t0) * 60); if (i >= 0 && i < n) { bi = id; bf = i; } });
      bars.forEach((b, i) => { const on = bi >= 0 && hash(i + bi * 31, bf) > (bi === 3 ? .35 : .6); b.style.opacity = on ? .9 : 0; if (on) b.style.transform = `translateX(${((hash(i, bf + 7) - .5) * 260).toFixed(0)}px)`; });

      // それ、
      if (t >= TF && t < TP) {
        const i = Math.round((t - TF) * 60);
        const vis = !(i === 1 || i === 4);
        const r = i < 8 ? 18 - i * 1.8 : 4 + 2 * Math.sin(t * 7);
        const out = seg(t, TP - .14, .14);
        sore.style.opacity = vis ? (1 - out).toFixed(3) : 0;
        sore.style.transform = `translate(${(40 + (i < 4 ? (i % 2 ? -16 : 12) : 0))}px, ${(-60 * eI2(out)).toFixed(1)}px) scale(${(lerp(1.12, 1, eOB(seg(t, TF, .2), 2)) + .025 * seg(t, TF + .2, TP - TF) - .1 * out).toFixed(4)})`;
        sore.style.textShadow = `${(-r).toFixed(1)}px 0 0 rgba(255,43,107,.9), ${r.toFixed(1)}px 0 0 rgba(41,224,255,.9), 0 0 60px rgba(255,255,255,.28), 0 10px 40px rgba(0,0,0,.35)`;
      } else sore.style.opacity = 0;

      // logo heartbeat 3.94 -> modal bloom 4.25
      const la = seg(t, 3.94, .14);
      if (t >= 3.94 && t < TP + .1) {
        const hb = .2 * bump(seg(t, 4.0, .16)) + .12 * bump(seg(t, 4.17, .14));
        logoH.style.opacity = (eO2(la) * (1 - seg(t, TP, .08))).toFixed(3);
        logoH.style.transform = `scale(${(lerp(.5, 1, eOB(la, 2)) + hb).toFixed(4)})`;
        const ru = seg(t, 4.0, .4);
        logoRing.style.opacity = (ru > 0 && ru < 1 ? .9 * (1 - ru) : 0).toFixed(3);
        logoRing.style.transform = `scale(${(1 + 1.4 * eO3(ru)).toFixed(3)})`;
      } else { logoH.style.opacity = 0; logoRing.style.opacity = 0; }
      if (t >= TP) {
        const m = seg(t, TP, .3);
        const sc = lerp(.13, 1, eOB(m, 1.35)) * (1 - .045 * eO3(seg(t, TT, .3)));
        const cy = lerp(1170, MCY, eO3(m)) + 34 * eO3(seg(t, TT, .3));
        modal.style.opacity = 1;
        modal.style.transform = `translateY(${(cy - MCY).toFixed(1)}px) scale(${sc.toFixed(4)})`;
        modal.style.borderRadius = `${lerp(240, 60, eO2(m)).toFixed(1)}px`;
        modalCol.style.opacity = (1 - eO2(seg(t, TP + .04, .2))).toFixed(3);
        
        const lu = seg(t, TP + .1, .2);
        mLogo.style.opacity = eO2(lu).toFixed(3); mLogo.style.transform = `scale(${lerp(.4, 1, eOB(lu, 2.5)).toFixed(3)})`;
        const bu = seg(t, TP + .14, .2);
        mLabel.style.opacity = eO2(bu).toFixed(3); mLabel.style.transform = `translateY(${(16 * (1 - eO3(bu))).toFixed(1)}px)`;
        heroChars.forEach((s, i) => {
          const t0 = Math.max(TP + .02, heroTimes[i] - .05) + (i === heroChars.length - 1 ? .02 : 0), u = seg(t, t0, .24);
          s.style.opacity = clamp(u * 3).toFixed(3);
          s.style.transform = `translateY(${(60 * (1 - eO3(u))).toFixed(1)}px) scale(${lerp(.4, 1, eOB(u, 2.6)).toFixed(3)}) rotate(${((i % 2 ? 6 : -6) * (1 - eO3(u))).toFixed(2)}deg)`;
        });
        const hu = eIO3(seg(t, 4.6, .36));
        hlr.setAttribute('width', (+hlr.dataset.w * hu).toFixed(1)); hlr.setAttribute('opacity', hu > 0 ? .9 : 0);
        const ou = seg(t, 4.75, .25);
        mBtn.style.opacity = eO2(ou).toFixed(3);
        mBtn.style.transform = `translateY(${(30 * (1 - eO3(ou))).toFixed(1)}px) scale(${(1 + .08 * bump(seg(t, 5.0, .2))).toFixed(3)})`;
      } else modal.style.opacity = 0;
      glow.style.opacity = (t >= TP ? eO2(seg(t, TP, .4)) * (1 - .25 * eO3(seg(t, TT, .4))) : 0).toFixed(3);
      glow.style.transform = `scale(${(t >= TP ? lerp(.3, 1, eOX(seg(t, TP, .7))) * (1 + .03 * Math.sin(t * 3.2)) : .3).toFixed(4)})`;
      bokehL.style.opacity = (t >= TP ? seg(t, TP, .5) : 0).toFixed(3);
      if (t >= TP) bokeh.forEach(b => { const [x, y, v, ph, s] = b.q; const yy = y - v * (t - TP) * 1.4, xx = x + 18 * Math.sin(t * 1.6 + ph); b.style.transform = `translate(${xx.toFixed(1)}px, ${yy.toFixed(1)}px) scale(${s.toFixed(2)})`; b.style.opacity = (.35 + .35 * Math.sin(t * 2 + ph)).toFixed(3); });

      // tease
      if (t >= TT) {
        const u = seg(t, TT, .4);
        const y = lerp(-300, 0, eOB(u, 1.55));
        const sq = 1 + .05 * bump(seg(t, TT + .16, .2));
        tease.style.opacity = clamp(u * 5).toFixed(3);
        tease.style.transform = `translateY(${y.toFixed(1)}px) scale(${(1 / sq).toFixed(4)}, ${sq.toFixed(4)})`;
        const tu = seg(t, 5.3, .16);
        typing.style.opacity = eO2(tu).toFixed(3);
        typing.style.transform = `scale(${lerp(.3, 1, eOB(tu, 2.4)).toFixed(3)})`;
        dots.forEach((d, i) => {
          let h = 0;
          for (let n = 0; n < 4; n++) { const pk = 5.375 + n * .5 + i * .125; h = Math.max(h, bump(seg(t, pk - .06, .2)) * 1.6); }
          d.style.transform = `translateY(${(-16 * h).toFixed(1)}px)`; d.style.opacity = (.45 + .55 * clamp(h * 1.5)).toFixed(3);
        });
        const qp = .35 * bump(seg(t, 5.5, .2)) + .35 * bump(seg(t, 5.75, .2));
        qm.style.transform = `scale(${(1 + qp).toFixed(3)}) rotate(${(qp * 30).toFixed(1)}deg)`;
      } else { tease.style.opacity = 0; typing.style.opacity = 0; }

      // stage camera: tiny beat breathing in the hook, push toward the banner at the end
      let ss = 1 + .006 * Math.exp(-((t % B) / B) * 6) * (t < TX ? 1 : 0);
      ss += .045 * eIO3(seg(t, 5.45, .55));
      stage.style.transform = `scale(${ss.toFixed(4)})`;

      // voice meter in the caption bar
      const speaking = PH.some(p => t >= p.t0 && t <= p.t1);
      vuBars.forEach((v, i) => { const h = speaking ? 8 + 18 * Math.abs(Math.sin(t * (13 + i * 3.7) + i)) : 6; v.style.height = h.toFixed(1) + 'px'; });
      // caption jitter in the overload
      if (t >= TX && t < TF) { const a = A * .25; capBar.style.translate = `${((hash(fj, 4) - .5) * a).toFixed(1)}px ${((hash(fj, 6) - .5) * a).toFixed(1)}px`; }
      else capBar.style.translate = '0px 0px';

      grain.style.backgroundImage = tiles[Math.floor(t * 30) % 4];
    });

    // ------------------------------------------------------------ sound: music cues + SFX on the picture's hits
    S.cue('hook', 0); S.cue('drop', TX); S.cue('freeze', TF); S.cue('payoff', TP); S.cue('tease', TT);
    SW.forEach((sw, k) => {
      S.cue('pluck', sw.r, { note: sw.n, pan: sw.d * .35 });
      S.sfx('swish', sw.r - .03, { dur: k < 4 ? .2 : .13, pan: sw.d * .5, gain: k < 4 ? .85 : .6, pitch: k });
      S.sfx('flick', sw.r, { pan: sw.d * .3, gain: k < 4 ? .8 : .6 });
      if (sw.d > 0) S.sfx('tuned_pop', sw.r + .02, { note: 'A6', gain: .35, pan: .4 });
      for (let i = 0; i < 3; i++) S.sfx('ratchet', sw.r + i * .03, { gain: .6, pan: -.1 });
    });
    S.cue('pluck', TX, { note: 'D6', pan: 0 });
    S.sfx('zoom_drop', TX, { gain: 1 });
    S.sfx('riffle', TX + .02, { gain: .8, dur: .5 });
    const NN = ['D5', 'F5', 'A5', 'G5', 'C6', 'A5', 'D6', 'F6', 'A6'];
    NOTI.forEach((n, i) => S.sfx('notif', n.t, { note: NN[i], gain: .55 + i * .03, pan: (hash(i, 2) - .5) * .6 }));
    TAPS.forEach((tp, j) => S.sfx('tap', tp.t, { gain: .7, pan: ((w2s(tp.cx, tp.cy, wcam(tp.t)).x - 540) / 540) * .5, pitch: j }));
    [3.0, 3.25, 3.375].forEach((t, i) => S.sfx('glitch', t, { gain: .45 + .1 * i, dur: .06 }));
    for (let i = 0; i < 8; i++) S.sfx('ratchet', TX + .05 + i * .07, { gain: .5, pan: .1 });
    S.sfx('freeze_hit', TF, { gain: 1 });
    S.sfx('glitch', 3.875, { gain: .35, dur: .05 });
    S.sfx('heartbeat', 4.0, { gain: .75 });
    S.sfx('bloom', TP, { gain: .9 });
    S.sfx('shimmer', TP + .02, { gain: .45, chord: 'Fmaj9' });
    S.sfx('whoosh', TP + .1, { dur: .45, pan: .5, gain: .3 });
    S.sfx('swish', TT - .08, { dur: .22, gain: .45 });
    S.sfx('chime', TT, { gain: .85 });
    [5.375, 5.5, 5.625, 5.875].forEach((t, i) => S.sfx('blip', t, { note: ['D6', 'F6', 'A6', 'D6'][i], gain: .3 }));
  },
});
