// lab-manga: D「マンガのコマ割り」 (6.0 s). Narration: vox-jam line 1 (film/phrases.json). Design: ../DESIGN.md
const FONTS = ['900 72px "Noto Serif JP"', '400 100px "Dela Gothic One"', '400 100px "Reggae One"', '400 100px "Potta One"', '600 100px "Klee One"'];
const ALLTXT = 'アプリにいい人が多すぎて、だれも選べない。それ、あなたのせいじゃない。じゃあ、なにのせい？つづくズラァッぐるぐるミシッシーン…';

(async () => {
  try { await Promise.all(FONTS.map(f => document.fonts.load(f, ALLTXT))); } catch (e) { }
  STUDIO.define({ phrases: 'phrases.json', bpm: 120, fonts: FONTS, build });
})();

function build(S) {
  const { C } = ART;
  const tl = S.tl;
  const root = document.getElementById('root');
  root.style.background = C.night;
  const el = (tag, css, parent, html) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html !== undefined) e.innerHTML = html; (parent || root).appendChild(e); return e; };
  const svgEl = (parent, w, h, inner, css = '') => el('div', `position:absolute;left:0;top:0;width:${w}px;height:${h}px;${css}`, parent, `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0;overflow:visible">${inner}</svg>`).firstChild;
  const exp = Math.exp, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  // ---------------------------------------------------------------- key times (picture and music share them)
  const T = {
    zura: S.q(S.kw(0, '多すぎ')),            // 1.375
    p2: 1.0, p3: 2.0,
    dare: S.L[0].phrases[1].t0,              // 2.07
    erabe: S.q(S.kw(0, '選べ')),             // 2.375
    minis: [2.5, 2.625, 2.75], crack: 2.875, fall: 3.0,
    cut: S.q(S.kw(0, 'それ'), 8),            // 3.4375
    dots: [3.625, 3.75, 3.875], mishi: 4.0,
    brk: S.q(S.kw(0, 'あなた')),             // 4.25
    sei: S.kw(0, 'せい'),
    flip: S.L[0].t1, flipEnd: S.L[0].t1 + 0.26, tease: 5.25, tsu: 5.5, jam: 5.352,
  };

  // ---------------------------------------------------------------- layers
  el('div', '', root, ART.defs());
  const all = el('div', 'position:absolute;inset:0', root);                         // inverted on negative flashes
  const nextPage = el('div', `position:absolute;inset:0;background:${C.night};transform-origin:50% 45%`, all);
  const pageWrap = el('div', `position:absolute;inset:0;background:${C.paper};overflow:hidden`, all);
  const tex = document.createElement('canvas'); tex.width = tex.height = 256;
  { const cx = tex.getContext('2d'), im = cx.createImageData(256, 256), r = S.rng(7);
    for (let i = 0; i < im.data.length; i += 4) { const v = 236 + r() * 14 - (r() < 0.012 ? 30 : 0); im.data[i] = v; im.data[i + 1] = v - 3; im.data[i + 2] = v - 10; im.data[i + 3] = 60; }
    cx.putImageData(im, 0, 0); }
  el('div', `position:absolute;inset:0;background-image:url(${tex.toDataURL()});opacity:.55`, pageWrap);
  const world = el('div', 'position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0', pageWrap);
  const flapSvg = svgEl(all, 1080, 1920, `<defs><linearGradient id="gFlap" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9b09c"/><stop offset=".18" stop-color="#efe9dc"/><stop offset="1" stop-color="#ddd4c1"/></linearGradient></defs><polygon class="flap" points="" fill="url(#gFlap)" stroke="${C.ink}" stroke-width="2"/>`, 'filter:drop-shadow(-8px 10px 18px rgba(0,0,0,.45))');
  const flapPoly = flapSvg.querySelector('.flap');
  const cap = el('div', 'position:absolute;inset:0', all);
  const grainTiles = [];
  for (let k = 0; k < 3; k++) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 384;
    const cx = cv.getContext('2d'), im = cx.createImageData(384, 384), r = S.rng(300 + k);
    for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    cx.putImageData(im, 0, 0); grainTiles.push(`url(${cv.toDataURL()})`);
  }
  const grain = el('div', 'position:absolute;inset:0;mix-blend-mode:overlay;opacity:.07;pointer-events:none', root);

  // ---------------------------------------------------------------- camera + shake + flashes
  const cam = { cx: 540, cy: 530, ls: Math.log(1.25), r: -1.2 };
  const camTo = (t, o, dur, ease = 'power3.inOut') => {
    const to = { duration: dur, ease };
    for (const k in o) if (k === 's') to.ls = Math.log(o.s); else to[k] = o[k];
    tl.to(cam, to, t);
  };
  const camSet = (t, o) => { const to = {}; for (const k in o) if (k === 's') to.ls = Math.log(o.s); else to[k] = o[k]; tl.set(cam, to, t); };
  const shakes = [], flashes = [];
  const shake = (t, A) => shakes.push([t, A, (t * 7.31) % 6.28]);
  const flash = (t, n = 3) => flashes.push([t, n / 60 - 0.001]);
  function shakeAt(t, list) {
    let x = 0, y = 0, r = 0;
    for (const [t0, A, sd] of list) {
      const u = t - t0; if (u < 0 || u > 0.6) continue;
      const e = A * exp(-u / 0.09);
      x += e * (sin(2 * PI * 21 * u + sd) + .5 * sin(2 * PI * 37 * u + 2 * sd));
      y += e * (sin(2 * PI * 27 * u + 3 * sd) + .5 * sin(2 * PI * 43 * u + sd));
      r += .05 * e * sin(2 * PI * 17 * u + sd);
    }
    return [x, y, r];
  }

  // ---------------------------------------------------------------- panels
  function panel(parent, bx, by, w, h, poly, o = {}) {
    const fall = el('div', `position:absolute;left:${bx}px;top:${by}px;width:${w}px;height:${h}px;transform-origin:50% 50%`, parent);
    const hold = el('div', `position:absolute;inset:0;transform-origin:50% 50%;visibility:${o.visible ? 'visible' : 'hidden'}`, fall);
    const pts = ART.polyStr(poly);
    if (o.shadow) svgEl(hold, w, h, `<polygon points="${pts}" fill="${C.ink}" transform="translate(16 18)"/>`);
    svgEl(hold, w, h, `<polygon points="${pts}" fill="${C.paper}" stroke="${C.paper}" stroke-width="${o.halo || 26}" stroke-linejoin="miter"/>`);
    const inner = el('div', `position:absolute;left:0;top:0;width:${w}px;height:${h}px;overflow:hidden;clip-path:polygon(${poly.map(p => p[0] + 'px ' + p[1] + 'px').join(',')})`, hold);
    const border = svgEl(hold, w, h, `<polygon points="${pts}" fill="none" stroke="${C.ink}" stroke-width="${o.bw || 9}" stroke-linejoin="miter"/>`);
    const over = el('div', `position:absolute;left:0;top:0;width:${w}px;height:${h}px`, hold);
    return { fall, hold, inner, border, over, w, h };
  }
  function slam(p, t, from, dur = 0.13) {
    tl.set(p.hold, { visibility: 'visible' }, t - dur);
    tl.fromTo(p.hold, { x: from.x, y: from.y, rotation: from.r || 0, scale: from.s || 1.18 }, { x: 0, y: 0, rotation: 0, scale: 1, duration: dur, ease: 'power2.in', immediateRender: false }, t - dur);
    tl.fromTo(p.hold, { scaleX: 1.06, scaleY: 0.94 }, { scaleX: 1, scaleY: 1, duration: 0.45, ease: 'elastic.out(1.1,0.35)', immediateRender: false }, t);
  }
  const page1 = el('div', 'position:absolute;left:0;top:0;width:1080px;height:1920px', world);

  // P1: the eye (top band)
  const P1 = panel(page1, 40, 140, 1000, 780, [[0, 0], [1000, 0], [1000, 700], [0, 780]], { visible: true });
  P1.inner.innerHTML = ART.eye();
  const eyeSvg = P1.inner.querySelector('svg');
  const refl = eyeSvg.querySelector('.refl'), iris = eyeSvg.querySelector('.iris'), pupil = eyeSvg.querySelector('.pupil');
  const hl1 = eyeSvg.querySelector('.hl1'), hl2 = eyeSvg.querySelector('.hl2');
  {
    let g = '';
    const sp = 46, n = 17;
    for (let i = 0; i < n; i++) for (let j = 0; j < n + 3; j++) g += `<use href="#fi${(i * 5 + j * 3 + (i * j) % 4) % 6}" x="${i * sp - n * sp / 2}" y="${j * sp - n * sp / 2}" width="${sp * 0.92}" height="${sp * 0.92}"/>`;
    refl.innerHTML = `<g class="rg">${g}</g>`;
  }
  const rg = refl.querySelector('.rg');
  const reflS = { s: 1.6 };
  [[0.25, 1.15], [0.5, 0.8], [0.75, 0.55]].forEach(([t, s]) => tl.to(reflS, { s, duration: 0.16, ease: 'back.out(2.2)' }, t));
  const p1Focus = [0, 1, 2].map(k => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'path'); g.setAttribute('d', ART.focus(505, 468, 330, 1000, 130, 11 + k, 0.016, 0.8)); g.setAttribute('fill', C.ink); eyeSvg.querySelector('.fl').appendChild(g); return g; });
  tl.fromTo(P1.hold, { scale: 1.12 }, { scale: 1, duration: 0.45, ease: 'elastic.out(1.1,0.35)' }, 0);
  // shock at 0.875
  const scan = { x: 0, y: 0 };
  [[0.25, -46, -8], [0.375, 40, 6], [0.5, -30, 10], [0.625, 48, -6], [0.75, 0, 0]].forEach(([t, x, y]) => tl.to(scan, { x, y, duration: 0.05, ease: 'power3.out' }, t));
  const bangsG = eyeSvg.querySelector('.bangs');
  const tShock = 0.875;
  tl.to(pupil, { attr: { r: 22 }, duration: 0.1, ease: 'back.out(3)' }, tShock);
  tl.to(hl1, { attr: { rx: 16, ry: 12, cx: 470, cy: 262 }, duration: 0.1 }, tShock);
  tl.to(hl2, { attr: { r: 6 }, duration: 0.1 }, tShock);
  tl.fromTo(eyeSvg.querySelector('.gloom'), { opacity: 0, y: -120 }, { opacity: 1, y: 0, duration: 0.14, ease: 'power2.out', immediateRender: false }, tShock);
  tl.fromTo(eyeSvg.querySelector('.shock'), { opacity: 0, scale: 0.6, svgOrigin: '900 100' }, { opacity: 1, scale: 1, duration: 0.1, ease: 'back.out(3)', immediateRender: false }, tShock);

  // P2: hand + phone, the feed explodes
  const P2 = panel(page1, 40, 864, 1000, 696, [[0, 80], [1000, 0], [1000, 696], [0, 696]]);
  P2.inner.innerHTML = ART.phoneScene();
  const p2Svg = P2.inner.querySelector('svg');
  const feedG = p2Svg.querySelector('.feed');
  feedG.innerHTML = ART.feed(10);
  feedG.setAttribute('filter', 'url(#blurY)');
  const blurF = document.getElementById('blurYf');
  const scrFlash = p2Svg.querySelector('.scrflash');
  const p2Lines = p2Svg.querySelector('.flines');
  const p2Focus = [0, 1, 2].map(k => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'path'); g.setAttribute('d', ART.focus(330, 300, 250, 1100, 140, 21 + k, 0.02, 0.8)); g.setAttribute('fill', C.ink); p2Lines.appendChild(g); return g; });
  slam(P2, T.p2, { x: -520, y: 260, r: -9 });
  tl.set(p2Lines, { opacity: 1 }, T.zura);
  tl.set(p2Svg.querySelector('.bgtone'), { opacity: 0 }, T.zura);
  tl.fromTo(scrFlash, { opacity: 1 }, { opacity: 0, duration: 0.25, ease: 'power2.out', immediateRender: false }, T.zura);
  const phoneG = p2Svg.querySelector('.phone');
  // explosion faces (world layer, over the panels)
  const boom = svgEl(page1, 1080, 1920, '');
  const boomFaces = [];
  {
    const r = S.rng(77), O = [372, 1312];
    for (let k = 0; k < 34; k++) {
      const a = -PI / 2 + (r() - 0.5) * PI * 1.9, d = 300 + r() * 620, s1 = 1.0 + r() * 1.6;
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.innerHTML = `<use href="#fa${k % 6}" x="-50" y="-50" width="100" height="100"/>`;
      boom.appendChild(g);
      boomFaces.push({ g, a, d, s1, rot: (r() - 0.5) * 80, spin: (r() - 0.5) * 120, O, delay: r() * 0.05 });
    }
  }
  // ズラァッ
  const zuraSvg = svgEl(page1, 1080, 1920, '');
  const zuraChars = [['ズ', 520, 1000, 200, -12], ['ラ', 662, 1108, 186, -4], ['ァ', 755, 1192, 120, 8], ['ッ', 812, 1282, 150, 14]].map(([ch, x, y, fs, rot], i) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = `<g class="zi"><text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="Reggae One" font-size="${fs}" fill="#fff" stroke="#fff" stroke-width="34" stroke-linejoin="round">${ch}</text>` +
      `<text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="Reggae One" font-size="${fs}" fill="${C.red}" stroke="${C.ink}" stroke-width="13" stroke-linejoin="round" paint-order="stroke">${ch}</text></g>`;
    zuraSvg.appendChild(g);
    g.setAttribute('transform', `translate(${x} ${y}) rotate(${rot})`);
    const zi = g.querySelector('.zi');
    tl.set(g, { visibility: 'hidden' }, 0);
    tl.set(g, { visibility: 'visible' }, T.zura + i * 0.035 - 0.06);
    tl.fromTo(zi, { scale: 2.6, opacity: 0, svgOrigin: '0 0' }, { scale: 1, opacity: 1, duration: 0.06, ease: 'power2.in', immediateRender: false }, T.zura + i * 0.035 - 0.06);
    return { g, zi, x, y, rot, i };
  });

  // P3: protagonist with spiral eyes
  const P3 = panel(page1, 430, 1584, 610, 656, [[90, 0], [610, 0], [610, 656], [0, 656]]);
  P3.inner.innerHTML = ART.hero();
  const p3Svg = P3.inner.querySelector('svg');
  const sp1 = p3Svg.querySelector('.sp1'), sp2 = p3Svg.querySelector('.sp2'), headG = p3Svg.querySelector('.head'), swirlG = p3Svg.querySelector('.swirl'), drop0 = p3Svg.querySelector('.drop0');
  const dropsG = p3Svg.querySelector('.drops');
  const drops = [T.p3 + 0.125, T.erabe, T.p3 + 0.625].map((t0, k) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = ART.drop(0.9 - k * 0.12); dropsG.appendChild(g); return { g, t0, vx: [260, -240, 300][k], vy: [-520, -480, -420][k], x0: [470, 200, 480][k], y0: [190, 180, 250][k] }; });
  slam(P3, T.p3, { x: 520, y: 380, r: 9 });
  // ぐるぐる orbiting lettering (over the border)
  const guruSvg = svgEl(P3.over, 610, 656, '');
  const guru = [...'ぐるぐる'].map((ch, i) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = `<g class="gi"><text text-anchor="middle" dominant-baseline="central" font-family="Potta One" font-size="96" fill="#fff" stroke="${C.ink}" stroke-width="16" stroke-linejoin="round" paint-order="stroke">${ch}</text></g>`;
    guruSvg.appendChild(g);
    const gi = g.querySelector('.gi');
    tl.fromTo(gi, { scale: 0, svgOrigin: '0 0' }, { scale: 1, duration: 0.18, ease: 'back.out(3)', immediateRender: true }, T.p3 + 0.25 + i * 0.03);
    return { g, i };
  });

  // P4: hesitating thumb
  const P4 = panel(page1, 40, 1584, 458, 656, [[0, 0], [458, 0], [368, 656], [0, 656]]);
  P4.inner.innerHTML = ART.thumb();
  const thumbMain = P4.inner.querySelector('.thumbMain'), thumbs = P4.inner.querySelector('.thumbs');
  slam(P4, T.erabe, { x: -460, y: -160, r: -8 });

  // mini panels: the page overloads
  const minis = [[600, 560, 380, 300, 4, 6], [70, 1010, 380, 300, 1, -5], [110, 1700, 400, 320, 3, 4]].map(([x, y, w, h, k, rot], i) => {
    const p = panel(page1, x, y, w, h, [[0, 0], [w, 0], [w, h], [0, h]], { shadow: true, halo: 22 });
    p.inner.innerHTML = ART.mini(w, h, k, 50 + i);
    p.fall.style.transform = `rotate(${rot}deg)`;
    slam(p, T.minis[i], { x: [520, -520, 420][i], y: [-300, 200, 380][i], r: [14, -14, 10][i], s: 1.4 }, 0.11);
    return p;
  });

  // cracks
  const crackSvg = svgEl(page1, 1080, 1920, '');
  {
    const r = S.rng(5), O = [560, 1350];
    let paths = '';
    for (let k = 0; k < 7; k++) {
      let a = k / 7 * PI * 2 + r() * 0.5, x = O[0], y = O[1], d = `M${x},${y}`;
      for (let s = 0; s < 9; s++) { a += (r() - 0.5) * 0.9; const L = 60 + r() * 90; x += cos(a) * L; y += sin(a) * L; d += `L${x.toFixed(1)},${y.toFixed(1)}`; }
      paths += `<path class="ck" d="${d}" fill="none" stroke="${C.ink}" stroke-width="${9 - k % 3 * 2}" stroke-linejoin="miter" stroke-linecap="square"/>`;
    }
    crackSvg.innerHTML = `<g class="ckg">${paths.replace(/class="ck"/g, 'class="ck" ')}</g>` + `<g>${paths.replace(new RegExp(C.ink, 'g'), '#fff').replace(/stroke-width="(\d+)"/g, (m, w) => `stroke-width="${Math.max(2, w / 3)}"`)}</g>`;
    crackSvg.querySelectorAll('path').forEach((p, i) => tl.fromTo(p, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.09, ease: 'power2.out', immediateRender: true }, T.crack + (i % 7) * 0.008));
  }
  // collapse: everything on page 1 falls
  [[P1, -16, -140, 0.05], [P2, 11, 160, 0], [P3, 14, 120, 0.03], [P4, -12, -80, 0.0], [minis[0], 22, 260, 0.02], [minis[1], -24, -200, 0.01], [minis[2], 18, 140, 0.04]].forEach(([p, r, x, d]) => {
    tl.to(p.fall, { y: 2100, x, rotation: '+=' + r, duration: 0.46, ease: 'power2.in' }, T.fall + d);
  });
  tl.to([zuraSvg, crackSvg], { y: 2100, rotation: 6, duration: 0.42, ease: 'power2.in' }, T.fall);
  // debris shards
  const debSvg = svgEl(world, 1080, 1920, '');
  const debris = [];
  {
    const r = S.rng(91);
    for (let k = 0; k < 36; k++) {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const s = 14 + r() * 34, ink = k % 3 === 0;
      g.setAttribute('d', `M0,${-s} L${s * 0.8},${s * 0.5} L${-s * 0.7},${s * 0.6} Z`);
      g.setAttribute('fill', ink ? C.ink : (k % 7 === 1 ? C.red : '#fff'));
      g.setAttribute('stroke', C.ink); g.setAttribute('stroke-width', '4');
      debSvg.appendChild(g);
      const a = r() * PI * 2;
      debris.push({ g, vx: cos(a) * (300 + r() * 900), vy: sin(a) * (300 + r() * 800) - 600, spin: (r() - 0.5) * 1400 });
    }
  }
  tl.set(page1, { opacity: 0 }, T.cut);   // containers toggle by opacity: a reversed child visibility set records 'visible' and would override a hidden parent

  // ---------------------------------------------------------------- act 2: the empty white panel
  const act2 = el('div', 'position:absolute;left:0;top:0;width:1080px;height:1920px;opacity:0', world);
  tl.set(act2, { opacity: 1 }, T.cut);
  const WP = { x: 150, y: 470, w: 780, h: 780 };
  const wpBox = el('div', `position:absolute;left:${WP.x}px;top:${WP.y}px;width:${WP.w}px;height:${WP.h}px`, act2);
  const wpInner = el('div', `position:absolute;inset:0;background:#fff;overflow:hidden`, wpBox);
  const redBg = el('div', `position:absolute;inset:0;background:${C.red};visibility:hidden`, wpInner);
  const burstSvg = svgEl(wpInner, WP.w, WP.h, [0, 1, 2].map(k => `<path class="bl" d="${ART.focus(405, -40, 200, 1300, 110, 61 + k, 0.03)}" fill="${C.ink}" visibility="hidden"/>`).join('') +
    `<path d="${ART.toneGrad(780, 780, 12, (x, y) => 3.2 * Math.max(0, (y - 380) / 400))}" fill="${C.ink}" opacity=".35" class="rtone" visibility="hidden"/>`);
  const bursts = [...burstSvg.querySelectorAll('.bl')];
  tl.set([redBg, burstSvg.querySelector('.rtone')], { visibility: 'visible' }, T.brk);
  const gapA = 250, gapB = 560;   // top border gap (local x) where the monkey breaks through
  const wpBorder = svgEl(wpBox, WP.w, WP.h,
    `<rect class="full" x="0" y="0" width="${WP.w}" height="${WP.h}" fill="none" stroke="${C.ink}" stroke-width="8"/>` +
    `<path class="broken" d="M${gapA},0 L0,0 L0,${WP.h} L${WP.w},${WP.h} L${WP.w},0 L${gapB},0" fill="none" stroke="${C.ink}" stroke-width="10" visibility="hidden"/>` +
    `<path class="smallck" d="M640,0 l12,22 l-10,16 l14,20" fill="none" stroke="${C.ink}" stroke-width="5" visibility="hidden"/>`, 'overflow:visible');
  tl.set(wpBorder.querySelector('.full'), { visibility: 'hidden' }, T.brk);
  tl.set(wpBorder.querySelector('.broken'), { visibility: 'visible' }, T.brk);
  tl.set(wpBorder.querySelector('.smallck'), { visibility: 'visible' }, T.mishi);
  tl.set(wpBorder.querySelector('.smallck'), { visibility: 'hidden' }, T.brk);
  // 「それ、」 caption box (narration) on the panel's top-left corner
  const soreBox = el('div', `position:absolute;left:96px;top:392px;background:#fff;border:6px solid ${C.ink};padding:6px 26px 12px;font:900 92px/1.2 "Noto Serif JP";color:${C.ink};box-shadow:10px 10px 0 ${C.ink};transform:rotate(-2deg)`, act2, 'それ、');
  tl.set(soreBox, { visibility: 'hidden' }, T.brk);
  // 「……」 balloon
  const dotsSvg = svgEl(act2, 1080, 1920,
    `<g class="db"><path d="M600,940 L540,1090 L690,958 Z" fill="#fff" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>` +
    `<ellipse cx="660" cy="860" rx="190" ry="118" fill="#fff" stroke="${C.ink}" stroke-width="7"/>` +
    `<path d="M604,936 L548,1072 L684,952 Z" fill="#fff"/>` +
    [0, 1, 2].map(k => `<circle class="dt" cx="${586 + k * 74}" cy="862" r="16" fill="${C.ink}"/>`).join('') + '</g>');
  const dbG = dotsSvg.querySelector('.db');
  tl.set(dbG, { visibility: 'hidden' }, T.brk);
  tl.fromTo(dbG, { scale: 0.85, svgOrigin: '660 860' }, { scale: 1, duration: 0.3, ease: 'back.out(2)', immediateRender: false }, T.cut + 0.06);
  [...dotsSvg.querySelectorAll('.dt')].forEach((d, k) => tl.fromTo(d, { attr: { r: 0 } }, { attr: { r: 16 }, duration: 0.12, ease: 'back.out(5)', immediateRender: true }, T.dots[k]));
  // 「シーン…」: the manga sound of silence
  const shiin = el('div', `position:absolute;left:236px;top:1090px;font:600 112px/1 "Klee One";color:${C.ink};letter-spacing:.12em;opacity:0;transform-origin:0 50%`, act2, 'シーン…');
  tl.fromTo(shiin, { opacity: 0, x: -24 }, { opacity: 0.85, x: 0, duration: 0.3, ease: 'power2.out', immediateRender: false }, T.dots[0] + 0.05);
  tl.to(shiin, { x: 26, duration: T.brk - T.dots[0] - 0.4, ease: 'none' }, T.dots[0] + 0.36);
  tl.set(shiin, { opacity: 0 }, T.brk);
  // 「ミシッ」
  const mishiSvg = svgEl(act2, 1080, 1920, '');
  const mishi = [...'ミシッ'].map((ch, i) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = `<g class="mi"><text text-anchor="middle" dominant-baseline="central" font-family="Potta One" font-size="${i === 2 ? 80 : 104}" fill="${C.ink}" stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${ch}</text></g>`;
    g.setAttribute('transform', `translate(${700 + i * 98} ${372 + i * 18}) rotate(${10 + i * 4})`);
    mishiSvg.appendChild(g);
    tl.fromTo(g.querySelector('.mi'), { scale: 0, svgOrigin: '0 0' }, { scale: 1, duration: 0.1, ease: 'back.out(4)', immediateRender: true }, T.mishi + i * 0.03);
    return g;
  });
  tl.set(mishiSvg, { visibility: 'hidden' }, T.brk);

  // ---------------------------------------------------------------- act 3: frame break
  const mkSvg = svgEl(act2, 1080, 1920, `<g class="shards"></g><g class="mkPos" transform="translate(555 430)"><g class="mkIn">${ART.monkey()}</g></g>` +
    `<g class="hL" transform="translate(300 480) rotate(-8) scale(1.35)"><g class="hIn">${ART.hand(false)}</g></g>` +
    `<g class="hR" transform="translate(810 480) rotate(8) scale(1.35)"><g class="hIn">${ART.hand(true)}</g></g>` +
    `<g class="splat">${[[WP.x + 150, WP.y - 70, 30], [WP.x + 690, WP.y - 40, 22], [WP.x + 80, WP.y + 60, 16], [WP.x + 740, WP.y + 90, 14]].map(([x, y, r], i) => `<path d="${ART.jagged(x, y, r, r, 7, 400 + i, 0.6)}" fill="${C.ink}"/>`).join('')}</g>` +
    `<g class="spark" transform="translate(742 296)"><path class="spi" d="M0,-46 C6,-8 8,-6 46,0 C8,6 6,8 0,46 C-6,8 -8,6 -46,0 C-8,-6 -6,-8 0,-46 Z" fill="#fff" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/></g>`);
  const mkPos = mkSvg.querySelector('.mkPos'), mkIn = mkSvg.querySelector('.mkIn');
  const spi = mkSvg.querySelector('.spi');
  tl.fromTo(spi, { scale: 0, rotation: -90, svgOrigin: '0 0' }, { scale: 1.15, rotation: 0, duration: 0.12, ease: 'back.out(3)', immediateRender: true }, 4.75);
  tl.to(spi, { scale: 0, rotation: 60, duration: 0.18, ease: 'power2.in' }, 4.95);
  const hands = [...mkSvg.querySelectorAll('.hIn')], splat = mkSvg.querySelector('.splat');
  const shardsG = mkSvg.querySelector('.shards');
  const shards = [];
  { const r = S.rng(33);
    for (let k = 0; k < 12; k++) {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      const L = 30 + r() * 60; p.setAttribute('x', -L / 2); p.setAttribute('y', -5); p.setAttribute('width', L); p.setAttribute('height', 10); p.setAttribute('fill', C.ink);
      shardsG.appendChild(p);
      shards.push({ p, x0: WP.x + gapA + r() * (gapB - gapA), vx: (r() - 0.5) * 1600, vy: -500 - r() * 900, spin: (r() - 0.5) * 1800 });
    } }
  tl.set([mkSvg.querySelector('.mkPos'), mkSvg.querySelector('.hL'), mkSvg.querySelector('.hR'), splat], { visibility: 'hidden' }, 0);
  tl.set([mkSvg.querySelector('.mkPos'), mkSvg.querySelector('.hL'), mkSvg.querySelector('.hR'), splat], { visibility: 'visible' }, T.brk);
  tl.fromTo(mkIn, { y: 300, scale: 0.55, rotation: -8, svgOrigin: '0 0' }, { y: 0, scale: 1, rotation: 0, duration: 0.14, ease: 'back.out(2.2)', immediateRender: false }, T.brk - 0.02);
  hands.forEach((h, i) => tl.fromTo(h, { y: 160, scale: 0.6, svgOrigin: '0 0' }, { y: 0, scale: 1, duration: 0.12, ease: 'back.out(2.6)', immediateRender: false }, T.brk + 0.02 + i * 0.02));
  tl.fromTo(splat, { scale: 0.2, svgOrigin: `${WP.x + 400} ${WP.y}` }, { scale: 1, duration: 0.1, ease: 'expo.out', immediateRender: false }, T.brk);
  // jagged balloon 「あなたの／せいじゃない。」
  const balloonSvg = svgEl(act2, 1080, 1920, `<g class="bal"><path d="${ART.jagged(540, 1130, 488, 236, 15, 9, 0.2)}" fill="${C.ink}" transform="translate(14 16)"/>` +
    `<path d="${ART.jagged(540, 1130, 488, 236, 15, 9, 0.2)}" fill="#fff" stroke="${C.ink}" stroke-width="9" stroke-linejoin="miter"/></g>`);
  const balG = balloonSvg.querySelector('.bal');
  tl.set(balG, { visibility: 'hidden' }, 0);
  tl.set(balG, { visibility: 'visible' }, T.brk);
  tl.fromTo(balG, { scale: 0.3, rotation: -6, svgOrigin: '540 1130' }, { scale: 1, rotation: 0, duration: 0.2, ease: 'back.out(2.4)', immediateRender: false }, T.brk);
  const balText = el('div', `position:absolute;left:0;top:1018px;width:1080px;text-align:center;font:400 118px/1.0 "Dela Gothic One";color:${C.ink};visibility:hidden`, act2);
  const bl1 = el('div', 'position:relative;letter-spacing:.02em', balText), bl2 = el('div', 'position:relative;margin-top:14px;font-size:112px;letter-spacing:-.01em', balText);
  const mkChars = (row, txt) => [...txt].map(ch => { const s = el('span', 'display:inline-block;transform-origin:50% 60%', row); s.textContent = ch; return s; });
  const bc1 = mkChars(bl1, 'あなたの'), bc2 = mkChars(bl2, 'せいじゃない。');
  tl.set(balText, { visibility: 'visible' }, T.brk);
  tl.fromTo(bc1, { scale: 2.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.08, ease: 'power2.in', stagger: 0.025, immediateRender: false }, T.brk + 0.02);
  tl.fromTo(bc2, { scale: 2.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.08, ease: 'power2.in', stagger: 0.02, immediateRender: false }, T.sei - 0.1);
  bc1.concat(bc2).forEach(s => tl.set(s, { opacity: 0 }, 0));
  // emphasis bumps as each word lands
  tl.fromTo(bc1, { y: -14 }, { y: 0, duration: 0.25, ease: 'elastic.out(1,.4)', immediateRender: false }, T.brk + 0.2);
  tl.fromTo(bc2, { y: -12 }, { y: 0, duration: 0.25, ease: 'elastic.out(1,.4)', stagger: 0.015, immediateRender: false }, T.sei + 0.1);
  bc2.slice(0, 2).forEach(s => tl.to(s, { color: C.red, duration: 0.01 }, T.sei + 0.08));

  // ---------------------------------------------------------------- captions (screen space)
  function capBox(lines, o) {
    const box = el('div', `position:absolute;left:${o.x}px;top:${o.y}px;background:${o.bg || '#fff'};border:${o.bw || 6}px solid ${o.border || C.ink};box-shadow:${o.sh || `12px 12px 0 ${C.ink}`};padding:${o.pad || '12px 30px 18px'};transform:rotate(${o.rot || 0}deg);font:${o.weight || 900} ${o.size}px/${o.lh || 1.24} ${o.font || '"Noto Serif JP"'};color:${o.color || C.ink};white-space:nowrap;visibility:hidden`, o.parent || cap);
    const chars = lines.map(ln => { const row = el('div', 'position:relative', box); return [...ln].map(ch => { const s = el('span', 'display:inline-block;transform-origin:50% 75%', row); s.textContent = ch; return s; }); });
    return { box, chars };
  }
  // C1 (narration box, top right)
  const c1 = capBox(['アプリにいい人が', '多すぎて、'], { x: 352, y: 248, size: 74, rot: -1.5 });
  tl.set(c1.box, { visibility: 'visible' }, 0);
  tl.fromTo(c1.box, { scale: 0.6, rotation: -8 }, { scale: 1, rotation: -1.5, duration: 0.22, ease: 'back.out(2.4)' }, 0);
  tl.fromTo(c1.chars.flat(), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.1, ease: 'back.out(3)', stagger: 0.018, immediateRender: false }, 0.02);
  c1.chars.flat().forEach(s => tl.set(s, { opacity: 0 }, 0));
  const ooi = c1.chars[1].slice(0, 4);
  tl.to(ooi, { color: C.red, duration: 0.01 }, T.zura);
  tl.fromTo(ooi, { scale: 1.45 }, { scale: 1, duration: 0.3, ease: 'elastic.out(1,.35)', stagger: 0.02, immediateRender: false }, T.zura);
  tl.to(c1.box, { x: 700, rotation: 8, duration: 0.14, ease: 'power3.in' }, T.p3 - 0.1);
  tl.set(c1.box, { visibility: 'hidden' }, T.p3 + 0.05);
  // C2 hero slab 「だれも選べない。」
  const c2 = capBox(['だれも選べない。'], { x: 120, y: 258, size: 100, font: '"Dela Gothic One"', weight: 400, bg: C.ink, color: '#fff', border: C.ink, sh: `14px 14px 0 ${C.red}`, pad: '18px 34px 26px', rot: 1.5, lh: 1.1 });
  const dare = c2.chars[0].slice(0, 3), erabe = c2.chars[0].slice(3);
  c2.chars[0].forEach(s => tl.set(s, { opacity: 0 }, 0));
  tl.set(c2.box, { visibility: 'visible' }, T.dare - 0.03);
  tl.fromTo(c2.box, { scaleX: 0.2, rotation: -6 }, { scaleX: 1, rotation: 1.5, duration: 0.14, ease: 'back.out(2)', immediateRender: false }, T.dare - 0.03);
  tl.fromTo(dare, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.1, ease: 'back.out(3)', stagger: 0.03, immediateRender: false }, T.dare);
  tl.fromTo(erabe, { scale: 2.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.07, ease: 'power3.in', stagger: 0.012, immediateRender: false }, T.erabe - 0.07);
  erabe.forEach(s2 => { s2.style.color = C.red; });
  // collapse: the slab cracks, letters fall
  c2.chars[0].forEach((s, i) => tl.to(s, { y: 1500, rotation: (i % 2 ? 1 : -1) * (30 + i * 9), x: (i - 4) * 40, duration: 0.42, ease: 'power2.in' }, T.fall + 0.04 + i * 0.012));
  tl.to(c2.box, { backgroundColor: 'rgba(22,20,20,0)', boxShadow: '0 0 0 rgba(0,0,0,0)', borderColor: 'rgba(0,0,0,0)', duration: 0.05 }, T.fall + 0.02);
  tl.set(c2.box, { visibility: 'hidden' }, T.cut);

  // ---------------------------------------------------------------- next page (under the curl)
  const npTone = svgEl(nextPage, 1080, 1920, `<path d="${ART.toneGrad(1080, 640, 12, (x, y) => 3.4 * Math.max(0, 1 - y / 600))}" fill="#F4F0E6" opacity=".22"/>`);
  const npPanel = el('div', `position:absolute;left:90px;top:610px;width:900px;height:640px;overflow:hidden;outline:8px solid #F4F0E6`, nextPage, ART.culprit());
  const cEyes = npPanel.querySelector('.cEyes'), glint = npPanel.querySelector('.glint');
  const tq = capBox(['じゃあ、', 'なにのせい？'], { parent: nextPage, x: 118, y: 262, size: 124, rot: -2, sh: `16px 16px 0 ${C.red}`, pad: '10px 40px 22px' });
  tq.chars[0].forEach(s => { s.style.fontSize = '80px'; });
  tq.chars[1][5].style.color = C.red;
  tl.set(tq.box, { visibility: 'visible' }, T.tease);
  tl.fromTo(tq.box, { scale: 0.5, rotation: -10 }, { scale: 1, rotation: -2, duration: 0.2, ease: 'back.out(2.6)', immediateRender: false }, T.tease);
  const qMark = tq.chars[1][5];
  const tsu = el('div', 'position:absolute;left:620px;top:1296px;width:360px;height:130px;visibility:hidden', nextPage,
    `<svg width="360" height="130" viewBox="0 0 360 130" style="overflow:visible"><text x="0" y="86" font-family="Reggae One" font-size="84" fill="${C.red}" stroke="#F4F0E6" stroke-width="11" stroke-linejoin="round" paint-order="stroke">つづく</text>` +
    `<path d="M264,54 L314,54 L314,32 L352,62 L314,92 L314,70 L264,70 Z" fill="${C.red}" stroke="#F4F0E6" stroke-width="6" stroke-linejoin="round"/></svg>`);
  tl.set(tsu, { visibility: 'visible' }, T.tsu - 0.06);
  tl.fromTo(tsu, { scale: 2.2, rotation: -8, opacity: 0 }, { scale: 1, rotation: -4, opacity: 1, duration: 0.06, ease: 'power2.in', immediateRender: false }, T.tsu - 0.06);
  tl.fromTo(glint, { opacity: 0, scale: 0.2, rotation: -90, svgOrigin: '503 198' }, { opacity: 1, scale: 1.3, rotation: 0, duration: 0.16, ease: 'back.out(3)', immediateRender: false }, T.tsu);
  tl.to(glint, { opacity: 0, scale: 0.6, duration: 0.25, ease: 'power2.in' }, T.tsu + 0.22);
  tl.fromTo(cEyes, { scaleY: 0.1, svgOrigin: '495 230' }, { scaleY: 1, duration: 0.1, ease: 'back.out(3)', immediateRender: true }, T.tease + 0.12);
  tl.to(cEyes, { scaleY: 0.12, duration: 0.05, ease: 'power2.in', yoyo: true, repeat: 1 }, 5.78);
  const mass = npPanel.querySelector('.shadowMass');
  tl.fromTo(mass, { y: 30, scale: 0.96, svgOrigin: '455 640' }, { y: 0, scale: 1.03, duration: 6 - T.tease, ease: 'sine.out', immediateRender: true }, T.tease);
  const npShakes = [[T.tsu, 14, 1.3]];
  // ---------------------------------------------------------------- camera script
  camTo(0.02, { s: 1.36, r: 0.6 }, 0.8, 'sine.inOut');
  camTo(T.p2 - 0.16, { cx: 540, cy: 1212, s: 1.3, r: 1.2 }, 0.24, 'power4.inOut');
  camTo(T.p2 + 0.1, { s: 1.36 }, 0.26, 'sine.out');
  camTo(T.zura, { s: 1.24, r: -1 }, 0.2, 'expo.out');
  camTo(T.zura + 0.22, { s: 1.3, cy: 1222 }, 0.22, 'sine.inOut');
  camTo(T.p3 - 0.16, { cx: 735, cy: 1912, s: 1.4, r: -1.6 }, 0.24, 'power4.inOut');
  camTo(T.p3 + 0.1, { s: 1.48 }, 0.2, 'sine.out');
  camTo(T.erabe - 0.06, { cx: 540, cy: 1190, s: 0.8, r: 0 }, 0.24, 'power3.inOut');
  camTo(T.erabe + 0.2, { s: 0.83, r: 1 }, 0.42, 'sine.inOut');
  camTo(T.fall, { s: 0.87, r: -2.5, cy: 1240 }, 0.42, 'power2.out');
  camSet(T.cut, { cx: 540, cy: 870, s: 1.0, r: 0 });
  camTo(T.cut + 0.01, { s: 1.13, r: 2.4, cy: 890 }, T.brk - T.cut - 0.06, 'sine.inOut');
  camSet(T.brk, { s: 0.94, cy: 840, r: -1 });
  camTo(T.brk, { s: 1.12 }, 0.24, 'back.out(2)');
  camTo(T.brk + 0.26, { s: 1.16 }, 0.6, 'sine.inOut');
  [[0, 16], [T.p2, 11], [T.zura, 24], [T.p3, 12], [T.erabe, 10], [T.minis[0], 7], [T.minis[1], 8], [T.minis[2], 9], [T.crack, 6], [T.fall, 34], [T.brk, 30]].forEach(([t, A]) => shake(t, A));
  [T.zura, T.fall, T.brk].forEach(t => flash(t, 3));

  // ---------------------------------------------------------------- sounds + music cues
  S.sfx('panel_slam', 0, { variant: 'big', open: 1, gain: 1 });
  [0.25, 0.5, 0.75].forEach((t, k) => S.sfx('tuned_pop', t, { note: ['B5', 'E6', 'G6'][k], gain: 0.8, pan: (k - 1) * 0.3 }));
  S.sfx('gaan', tShock, { gain: 1 });
  [0.375, 0.625].forEach((t, k) => S.sfx('card_flip_tick', t, { gain: 0.8, pitch: 3 + k * 2, pan: k ? 0.3 : -0.3 }));
  S.sfx('panel_slam', T.p2, { gain: 0.85, pan: -0.2 });
  for (let k = 1; k < 6; k++) S.sfx('tick', T.p2 + k * 0.0625, { gain: 0.5 + k * 0.12, pitch: k });
  S.sfx('pop_cascade', T.zura, { gain: 1 });
  S.sfx('zura', T.zura, { gain: 1 });
  S.sfx('panel_slam', T.p3, { gain: 0.85, pan: 0.25 });
  S.sfx('swish', T.dare - 0.04, { gain: 0.6, dur: 0.16 });
  S.sfx('slide_whistle', T.p3 + 0.25, { gain: 0.9 });
  drops.forEach((d, k) => S.sfx('tuned_pop', d.t0, { note: ['A6', 'F6', 'D6'][k], gain: 0.55, pan: 0.4 }));
  S.sfx('stamp', T.erabe, { gain: 1 });
  S.sfx('panel_slam', T.erabe + 0.01, { gain: 0.45, pan: -0.4, pitch: 3 });
  T.minis.forEach((t, k) => S.sfx('panel_slam', t, { gain: 0.6, pitch: 2 + k * 2, pan: [0.5, -0.5, 0.2][k] }));
  S.sfx('crack', T.crack, { gain: 1.4 });
  S.sfx('page_rip', T.fall, { gain: 1 });
  S.sfx('debris', T.fall + 0.05, { gain: 0.8 });
  T.dots.forEach((t, k) => S.sfx('pen_tap', t, { gain: 0.5, pitch: k }));
  S.sfx('creak', T.mishi, { gain: 0.9 });
  S.sfx('frame_break', T.brk, { gain: 1 });
  S.sfx('page_flip', T.flip, { gain: 1 });
  S.sfx('swish', T.tease - 0.03, { gain: 0.5, dur: 0.18 });
  S.sfx('stamp', T.tsu, { gain: 0.8, variant: 'hi' });
  S.sfx('glint', T.tsu + 0.02, { gain: 0.8 });
  S.cue('hit', 0, { chord: 'Em', big: 1 });
  S.cue('hit', T.p2, { chord: 'C' });
  S.cue('hit', T.zura, { chord: 'Chi', big: 1 });
  S.cue('hit', T.p3, { chord: 'A' });
  S.cue('stamp', T.erabe);
  T.minis.forEach((t, k) => S.cue('stab', t, { n: k }));
  S.cue('crack', T.crack);
  S.cue('collapse', T.fall);
  S.cue('stop', T.cut);
  S.cue('break', T.brk);
  S.cue('flip', T.flip);
  S.cue('tsuzuku', T.tsu);

  // ---------------------------------------------------------------- per-frame (pure functions of t)
  const clipPoly = (poly, nx, ny, c) => {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], da = nx * a[0] + ny * a[1] - c, db = nx * b[0] + ny * b[1] - c;
      if (da >= 0) out.push(a);
      if ((da >= 0) !== (db >= 0)) { const u = da / (da - db); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); }
    }
    return out;
  };
  const curlE = gsap.parseEase('power1.in');
  S.frame(t => {
    // camera
    const [sx, sy, sr] = shakeAt(t, shakes);
    const s = exp(cam.ls);
    world.style.transform = `translate(${(540 + sx).toFixed(2)}px, ${(960 + sy).toFixed(2)}px) rotate(${(cam.r + sr).toFixed(3)}deg) scale(${s.toFixed(5)}) translate(${-cam.cx}px, ${-cam.cy}px)`;
    // negative flash
    const inv = flashes.some(([a, d]) => t >= a && t < a + d);
    all.style.filter = inv ? 'invert(1) grayscale(1) contrast(1.3)' : 'none';
    grain.style.backgroundImage = grainTiles[Math.floor(t * 24) % 3];

    // P1: focus lines flicker on the opening impact, reflection grid scrolls, tremble after the shock
    const fl = Math.floor(t * 30) % 3;
    p1Focus.forEach((p, k) => p.setAttribute('visibility', t < 0.32 && k === fl ? 'visible' : 'hidden'));
    const scroll = (t * 70) % 46;
    rg.setAttribute('transform', `translate(505 ${298 - scroll * reflS.s}) scale(${reflS.s.toFixed(4)})`);
    const tr = t > tShock ? 3.2 : 0.6;
    iris.setAttribute('transform', `translate(${(scan.x + tr * sin(t * 97)).toFixed(2)} ${(scan.y + tr * sin(t * 83 + 1)).toFixed(2)})`);
    bangsG.setAttribute('transform', `rotate(${(1.2 * sin(t * 2 * PI * 0.9)).toFixed(3)} 500 -40) translate(${(6 * sin(t * 2 * PI * 0.7)).toFixed(2)} 0)`);

    // P2: feed scroll accelerating, then the burst
    const u2 = Math.max(0, Math.min(t, T.zura) - T.p2);
    const y2 = 260 * u2 + 5200 * u2 * u2 * u2 + t * 40;
    feedG.setAttribute('transform', `translate(0 ${(-(y2 % 708)).toFixed(1)})`);
    blurF.setAttribute('stdDeviation', `0 ${Math.min(9, (260 + 15600 * u2 * u2) / 400).toFixed(2)}`);
    p2Focus.forEach((p, k) => p.setAttribute('visibility', k === fl ? 'visible' : 'hidden'));
    const pk = t > T.zura ? exp(-(t - T.zura) / 0.08) : 0;
    phoneG.setAttribute('transform', `translate(${330 + 8 * pk * sin(t * 120)} ${318 + 6 * pk * sin(t * 140)}) rotate(${-12 + 4 * pk}) scale(${1 + 0.08 * pk})`);
    for (const f of boomFaces) {
      const u = t - T.zura - f.delay;
      if (u < 0 || t > T.p3 + 0.2) { f.g.setAttribute('visibility', 'hidden'); continue; }
      f.g.setAttribute('visibility', 'visible');
      const k = 1 - exp(-u * 7), late = Math.max(0, t - (T.p3 - 0.14));
      const dist = f.d * k + 4200 * late * late;
      const x = f.O[0] + cos(f.a) * dist, y = f.O[1] + sin(f.a) * dist * 0.9 + 140 * u * u;
      const sc = 0.25 + (f.s1 - 0.25) * k, st = 0.9 * exp(-u / 0.05);
      const ang = f.a * 180 / PI;
      f.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${(1 + st).toFixed(3)} ${(1 - st * 0.45).toFixed(3)}) rotate(${(-ang + f.rot * k + f.spin * u).toFixed(1)}) scale(${sc.toFixed(3)})`);
    }
    for (const z of zuraChars) {
      const u = t - T.zura;
      const A = u < 0 ? 0 : 3 + 12 * exp(-u / 0.12);
      z.g.setAttribute('transform', `translate(${(z.x + A * sin(t * 71 + z.i * 2)).toFixed(1)} ${(z.y + A * sin(t * 89 + z.i)).toFixed(1)}) rotate(${(z.rot + A * 0.25 * sin(t * 53 + z.i)).toFixed(2)})`);
    }

    // P3: spirals spin, head wobbles, drops fly, ぐるぐる orbits
    sp1.setAttribute('transform', `translate(-50 26) rotate(${(t * 760) % 360})`);
    sp2.setAttribute('transform', `translate(50 26) rotate(${(-t * 760) % 360})`);
    headG.setAttribute('transform', `translate(330 270) rotate(${(5 * sin(t * 2 * PI * 2)).toFixed(2)})`);
    swirlG.setAttribute('transform', `rotate(${(-t * 140) % 360} 330 250)`);
    drop0.setAttribute('transform', `translate(132 ${-60 + 6 * sin(t * 9)})`);
    for (const d of drops) {
      const u = t - d.t0;
      if (u < 0 || u > 0.7) { d.g.setAttribute('visibility', 'hidden'); continue; }
      d.g.setAttribute('visibility', 'visible');
      const x = d.x0 + d.vx * u, y = d.y0 + d.vy * u + 1600 * u * u, ang = Math.atan2(d.vy + 3200 * u, d.vx) * 180 / PI + 90;
      d.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${(1 - u * 0.6).toFixed(3)})`);
    }
    for (const g of guru) {
      const a = -PI * 0.84 + g.i * 0.56 + 0.14 * sin((t - T.p3) * 2 * PI * 1.6 + g.i * 0.7);
      g.g.setAttribute('transform', `translate(${(330 + cos(a) * 262).toFixed(1)} ${(340 + sin(a) * 250).toFixed(1)}) rotate(${(10 * sin(t * 2 * PI * 2 + g.i * 1.3)).toFixed(1)})`);
    }
    // P4 thumb hesitates
    thumbMain.setAttribute('transform', `translate(${(70 * sin(2 * PI * 4 * t)).toFixed(1)} 0)`);
    // debris
    for (const d of debris) {
      const u = t - T.fall;
      if (u < 0 || t >= T.cut) { d.g.setAttribute('visibility', 'hidden'); continue; }
      d.g.setAttribute('visibility', 'visible');
      d.g.setAttribute('transform', `translate(${(560 + d.vx * u).toFixed(1)} ${(1350 + d.vy * u + 2600 * u * u).toFixed(1)}) rotate(${(d.spin * u).toFixed(1)})`);
    }

    // act 2: border trembles before the break
    const pre = t > T.mishi && t < T.brk ? 1.5 + 9 * (t - T.mishi) / (T.brk - T.mishi) : 0;
    wpBox.style.transform = `translate(${(pre * sin(t * 131)).toFixed(2)}px, ${(pre * 0.6 * sin(t * 113)).toFixed(2)}px)`;
    // act 3: burst lines flicker on 1/16, monkey bobs on the beat, balloon pulses on 8ths, shards fly
    const f16 = Math.floor(t / (S.B / 4)) % 3;
    bursts.forEach((b, k) => b.setAttribute('visibility', t >= T.brk && k === f16 ? 'visible' : 'hidden'));
    const ub = t - T.brk;
    const bob = ub > 0.2 ? 11 * sin(2 * PI * (t - T.brk) / S.B) : 0;
    mkPos.setAttribute('transform', `translate(555 ${(430 + bob).toFixed(2)}) rotate(${(ub > 0.2 ? 2 * sin(2 * PI * (t - T.brk) / (2 * S.B)) : 0).toFixed(2)})`);
    const e8 = ub > 0.25 ? exp(-(((t - T.brk) / (S.B / 2)) % 1) * 5) : 0;
    balloonSvg.parentNode.style.transform = `translate(${(ub > 0 && t < T.flip ? 2.2 * sin(t * 2 * PI * 31) : 0).toFixed(2)}px, 0) scale(${(1 + 0.018 * e8).toFixed(4)})`;
    balloonSvg.parentNode.style.transformOrigin = '540px 1130px';
    const jx = ub > 0 && t < T.flip ? 2.2 * sin(t * 2 * PI * 31) : 0, jy = ub > 0 && t < T.flip ? 1.6 * sin(t * 2 * PI * 23) : 0;
    balText.style.transform = `translate(${jx.toFixed(2)}px, ${jy.toFixed(2)}px) scale(${(1 + 0.018 * e8).toFixed(4)})`;
    balText.style.transformOrigin = '540px 112px';
    for (const sh of shards) {
      const u = t - T.brk;
      if (u < 0 || u > 0.5) { sh.p.setAttribute('visibility', 'hidden'); continue; }
      sh.p.setAttribute('visibility', 'visible');
      sh.p.setAttribute('transform', `translate(${(sh.x0 + sh.vx * u).toFixed(1)} ${(WP.y + sh.vy * u + 2400 * u * u).toFixed(1)}) rotate(${(sh.spin * u).toFixed(1)})`);
    }

    // page curl (Japanese book: the left edge lifts and turns to the right)
    const pc = t <= T.flip ? 0 : t >= T.flipEnd ? 1 : curlE((t - T.flip) / (T.flipEnd - T.flip));
    if (pc <= 0) { pageWrap.style.clipPath = 'none'; pageWrap.style.opacity = '1'; flapPoly.setAttribute('points', ''); }
    else if (pc >= 1) { pageWrap.style.opacity = '0'; flapPoly.setAttribute('points', ''); }
    else {
      pageWrap.style.opacity = '1';
      const P = [0, 1920], V = [2376, -2304], Cc = [P[0] + V[0] * pc, P[1] + V[1] * pc], M = [(P[0] + Cc[0]) / 2, (P[1] + Cc[1]) / 2];
      const L = Math.hypot(V[0], V[1]) * pc, nx = V[0] * pc / L, ny = V[1] * pc / L, c = M[0] * nx + M[1] * ny;
      const rect = [[0, 0], [1080, 0], [1080, 1920], [0, 1920]];
      const keep = clipPoly(rect, nx, ny, c), fold = clipPoly(rect, -nx, -ny, -c);
      pageWrap.style.clipPath = keep.length ? `polygon(${keep.map(q => q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px').join(',')})` : 'polygon(0 0,0 0,0 0)';
      const refl2 = fold.map(([x, y]) => { const d = (x * nx + y * ny - c) * 2; return [x - d * nx, y - d * ny]; });
      flapPoly.setAttribute('points', refl2.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' '));
      const g = flapSvg.querySelector('#gFlap');
      g.setAttribute('x1', M[0].toFixed(1)); g.setAttribute('y1', M[1].toFixed(1));
      g.setAttribute('x2', (M[0] + nx * L / 2).toFixed(1)); g.setAttribute('y2', (M[1] + ny * L / 2).toFixed(1));
    }
    // next page: slow push, shake on つづく, ？ wobble
    const [nx2, ny2] = shakeAt(t, npShakes);
    nextPage.style.transform = `translate(${nx2.toFixed(2)}px, ${ny2.toFixed(2)}px) scale(${(1 + 0.07 * Math.max(0, t - T.flip)).toFixed(4)}) rotate(${(-0.8 * Math.max(0, t - T.flip)).toFixed(3)}deg)`;
    qMark.style.transform = t > T.tease ? `rotate(${(10 * sin((t - T.tease) * 2 * PI * 2.2)).toFixed(2)}deg)` : 'none';
  });
}
