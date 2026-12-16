// lab-manga: ink drawings as SVG markup (pure strings; no randomness except STUDIO.rng seeds).
window.ART = (function () {
  const C = { paper: '#F4F0E6', ink: '#161414', red: '#FF2D3F', back: '#E6DFCE', night: '#121010', tone: '#161414' };
  const f1 = v => (+v).toFixed(1);

  // ------------------------------------------------------------------ defs (patterns, gradients, face symbols)
  function hairPath(k) {
    return [
      'M-37,10 C-41,-28 -21,-42 0,-42 C21,-42 41,-28 37,10 L30,10 C30,-2 27,-8 22,-12 L-22,-12 C-27,-8 -30,-2 -30,10 Z',
      'M-35,2 L-39,-22 L-27,-18 L-25,-41 L-11,-27 L0,-47 L11,-27 L25,-41 L27,-18 L39,-22 L35,2 C30,-12 18,-15 0,-13 C-18,-15 -30,-12 -35,2 Z',
      'M-35,4 C-38,-24 -20,-33 0,-33 C20,-33 38,-24 35,4 C28,-10 10,-14 0,-11 C-10,-14 -28,-10 -35,4 Z M0,-52 a13,13 0 1,0 0.1,0 Z',
      'M-36,8 C-40,-26 -16,-37 6,-35 C28,-33 41,-16 36,6 C31,-6 26,-10 20,-12 C8,-2 -10,-7 -24,-15 C-30,-8 -33,0 -36,8 Z',
      'M-37,42 C-46,0 -37,-36 0,-37 C37,-36 46,0 37,42 L28,42 C30,10 26,-5 20,-10 C6,-4 -12,-8 -22,-13 C-28,-4 -31,14 -28,42 Z',
      'M-34,2 C-36,-26 -18,-31 0,-31 C18,-31 36,-26 34,2 C26,-10 12,-13 0,-13 C-12,-13 -26,-10 -34,2 Z',
    ][k % 6];
  }
  function faceInner(k, inv) {
    const ink = inv ? '#F4F0E6' : C.ink, skin = inv ? 'none' : C.paper;
    const hairFill = inv ? 'rgba(244,240,230,.85)' : (k % 6 === 5 ? 'url(#dotL)' : C.ink);
    const eyes = k % 3 === 1 ? `<circle cx="-11" cy="5" r="4" fill="${ink}"/><circle cx="11" cy="5" r="4" fill="${ink}"/>`
      : `<path d="M-18,7 q6,-9 12,0 M6,7 q6,-9 12,0" fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>`;
    const blush = !inv && k % 2 === 0 ? `<ellipse cx="-21" cy="16" rx="6" ry="3.4" fill="${C.red}" opacity=".85"/><ellipse cx="21" cy="16" rx="6" ry="3.4" fill="${C.red}" opacity=".85"/>` : '';
    return `<circle cx="0" cy="6" r="34" fill="${skin}" stroke="${ink}" stroke-width="5"/>${blush}${eyes}` +
      `<path d="M-9,21 q9,8 18,0" fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>` +
      `<path d="${hairPath(k)}" fill="${hairFill}" stroke="${ink}" stroke-width="${inv ? 3 : 4}" stroke-linejoin="round"/>`;
  }
  function defs() {
    let sym = '';
    for (let k = 0; k < 6; k++) {
      sym += `<symbol id="fa${k}" viewBox="-50 -50 100 100" overflow="visible">${faceInner(k, false)}</symbol>`;
      sym += `<symbol id="fi${k}" viewBox="-50 -50 100 100" overflow="visible">${faceInner(k, true)}</symbol>`;
    }
    return `<svg width="1" height="1" style="position:absolute;left:0;top:0;overflow:hidden;opacity:0;pointer-events:none"><defs>
      <pattern id="dot" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="5.5" cy="5.5" r="2.4" fill="${C.ink}"/></pattern>
      <pattern id="dotS" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="4.5" cy="4.5" r="1.4" fill="${C.ink}"/></pattern>
      <pattern id="dotL" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="4.5" cy="4.5" r="3.1" fill="${C.ink}"/></pattern>
      <pattern id="dotW" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="5" cy="5" r="1.7" fill="#F4F0E6"/></pattern>
      <pattern id="dotR" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="5.5" cy="5.5" r="2.6" fill="${C.red}"/></pattern>
      <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="9" height="2.6" fill="${C.ink}"/></pattern>
      <pattern id="vline" width="13" height="10" patternUnits="userSpaceOnUse"><rect width="3.2" height="10" fill="${C.ink}"/></pattern>
      <linearGradient id="gDown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
      <mask id="mDown" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#gDown)"/></mask>
      <filter id="blurY" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur id="blurYf" stdDeviation="0 0"/></filter>
      <radialGradient id="gHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      ${sym}
    </defs></svg>`;
  }

  // ------------------------------------------------------------------ generators
  // gradation screentone: real dots that grow (fn(x, y) -> radius in px), 45° lattice
  function toneGrad(w, h, sp, fn) {
    let d = '';
    const s2 = sp / Math.SQRT2, n = Math.ceil((w + h) / s2) + 2;
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
      const x = (i - j) * s2, y = (i + j) * s2;
      if (x < -sp || y < -sp || x > w + sp || y > h + sp) continue;
      const r = fn(x, y);
      if (r < 0.35) continue;
      d += `M${f1(x - r)},${f1(y)}a${f1(r)},${f1(r)} 0 1,0 ${f1(2 * r)},0a${f1(r)},${f1(r)} 0 1,0 ${f1(-2 * r)},0`;
    }
    return d;
  }
  // focus lines (集中線): wedges from rOut to a jittered inner radius around (cx, cy)
  function focus(cx, cy, rIn, rOut, n, seed, wMax = 0.022, ell = 1) {
    const r = STUDIO.rng(seed);
    let d = '';
    for (let k = 0; k < n; k++) {
      const a = (k + r() * 0.8) / n * Math.PI * 2, w = (0.25 + r()) * wMax, r0 = rIn * (0.85 + r() * 0.6);
      const p = (aa, rr) => `${f1(cx + Math.cos(aa) * rr)},${f1(cy + Math.sin(aa) * rr * ell)}`;
      d += `M${p(a, r0)}L${p(a - w, rOut)}L${p(a + w, rOut)}Z`;
    }
    return d;
  }
  // tapered brush stroke along a cubic bezier
  function brush(p0, p1, p2, p3, W, n = 28, pow = 0.7, skew = 0) {
    const L = [], R = [];
    const B = (u, a, b, c, d) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * d;
    const dB = (u, a, b, c, d) => 3 * (1 - u) ** 2 * (b - a) + 6 * (1 - u) * u * (c - b) + 3 * u * u * (d - c);
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = B(u, p0[0], p1[0], p2[0], p3[0]), y = B(u, p0[1], p1[1], p2[1], p3[1]);
      let tx = dB(u, p0[0], p1[0], p2[0], p3[0]), ty = dB(u, p0[1], p1[1], p2[1], p3[1]);
      const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const w = W * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u + skew * u * (1 - u)))), pow) / 2 + 0.6;
      L.push(`${f1(x - ty * w)},${f1(y + tx * w)}`); R.push(`${f1(x + ty * w)},${f1(y - tx * w)}`);
    }
    return 'M' + L.join('L') + 'L' + R.reverse().join('L') + 'Z';
  }
  // hair strand: wide at the top, tapering to a tip
  function strand(x0, x1, tipY, bend, W, n = 18) {
    const L = [], R = [], cx = (x0 + x1) / 2 + bend, cy = tipY * 0.45, y0 = -30;
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x1, y = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * tipY;
      let tx = 2 * (1 - u) * (cx - x0) + 2 * u * (x1 - cx), ty = 2 * (1 - u) * (cy - y0) + 2 * u * (tipY - cy);
      const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const w = W * Math.pow(1 - u, 0.8) / 2 + 0.4;
      L.push(`${f1(x - ty * w)},${f1(y + tx * w)}`); R.push(`${f1(x + ty * w)},${f1(y - tx * w)}`);
    }
    return 'M' + L.join('L') + 'L' + R.reverse().join('L') + 'Z';
  }
  // jagged shout balloon around an ellipse
  function jagged(cx, cy, rx, ry, n, seed, depth = 0.2) {
    const r = STUDIO.rng(seed);
    let d = '';
    for (let k = 0; k < n * 2; k++) {
      const a = (k + (r() - 0.5) * 0.35) / (n * 2) * Math.PI * 2, out = k % 2 === 0;
      const m = out ? 1 + depth * (0.55 + r() * 0.9) : 1 - depth * 0.15 * r();
      d += (k ? 'L' : 'M') + f1(cx + Math.cos(a) * rx * m) + ',' + f1(cy + Math.sin(a) * ry * m);
    }
    return d + 'Z';
  }
  function spiral(cx, cy, turns, r, k = 64) {
    let d = '';
    for (let i = 0; i <= k; i++) { const u = i / k, a = u * turns * Math.PI * 2, rr = r * u; d += (i ? 'L' : 'M') + f1(cx + Math.cos(a) * rr) + ',' + f1(cy + Math.sin(a) * rr); }
    return d;
  }
  function polyStr(p) { return p.map(q => q.map(f1).join(',')).join(' '); }

  // ------------------------------------------------------------------ P1: the eye (local 1000 x H; eye drawn at +dy)
  function eye(H = 780, dy = 170) {
    const tone = toneGrad(1000, H, 11, (x, y) => 4.5 * Math.max(0, Math.min(1, 1 - (y - 60) / (dy + 330))) ** 1.2);
    const cheek = toneGrad(1000, H, 11, (x, y) => 3 * Math.max(0, Math.min(1, (y - dy - 420) / (H - dy - 420))) * Math.max(0, 1 - Math.abs(x - 500) / 560));
    const lid = brush([150, 318], [300, 150], [700, 120], [860, 250], 34, 32, 0.55, 0.3);
    const lidLow = brush([250, 372], [400, 448], [650, 440], [800, 345], 9, 24, 0.9);
    const brow = brush([210, 120], [380, 60], [640, 48], [800, 96], 30, 28, 0.6, 0.4);
    const lash = [brush([830, 238], [870, 220], [900, 205], [930, 172], 14, 10, 0.8), brush([845, 262], [885, 258], [915, 250], [950, 228], 12, 10, 0.8), brush([170, 312], [150, 300], [130, 292], [110, 282], 10, 10, 0.8)].join('');
    const almond = 'M168,316 C280,170 680,140 842,258 C740,410 360,450 168,316 Z';
    const rs = STUDIO.rng(808);
    let bangs = 'M-30,-30 L1030,-30 L1030,70 L-30,70 Z', sheen = '';
    for (let i = 0; i < 9; i++) {
      const x0 = -120 + i * 140 + rs() * 30, lean = 80 + rs() * 60, tip = 150 + rs() * 130 + (i % 2 ? 50 : 0);
      bangs += strand(x0, x0 + lean, tip, 60 + rs() * 50, 210 + rs() * 70);
      if (i % 2 === 0) sheen += strand(x0 + 30, x0 + 30 + lean * 0.6, tip * 0.5, 40, 9);
    }
    return `<svg width="1000" height="${H}" viewBox="0 0 1000 ${H}" style="position:absolute;left:0;top:0;overflow:visible">
      <rect width="1000" height="${H}" fill="${C.paper}"/>
      <path d="${tone}" fill="${C.ink}"/>
      <path d="${cheek}" fill="${C.ink}" opacity=".75"/>
      <g class="fl"></g>
      <g class="gloom" opacity="0"><rect x="0" y="0" width="1000" height="${dy + 260}" fill="url(#vline)" mask="url(#mDown)"/></g>
      <g transform="translate(0 ${dy})">
      <path d="${almond}" fill="#fff"/>
      <clipPath id="clipAlmond"><path d="${almond}"/></clipPath>
      <clipPath id="clipIris"><circle cx="505" cy="298" r="150"/></clipPath>
      <g clip-path="url(#clipAlmond)">
        <g class="iris">
          <circle cx="505" cy="298" r="150" fill="${C.ink}"/>
          <g clip-path="url(#clipIris)" opacity=".8"><g class="refl"></g></g>
          <circle cx="505" cy="298" r="150" fill="none" stroke="${C.ink}" stroke-width="10"/>
          <circle class="pupil" cx="505" cy="298" r="64" fill="${C.ink}" stroke="#F4F0E6" stroke-width="3" stroke-opacity=".35"/>
          <ellipse class="hl1" cx="448" cy="236" rx="40" ry="30" fill="#fff"/>
          <circle class="hl2" cx="575" cy="360" r="15" fill="#fff"/>
        </g>
        <rect x="0" y="0" width="1000" height="250" fill="url(#hatch)" opacity=".55" transform="rotate(4 500 250)"/>
      </g>
      <path d="${lid}" fill="${C.ink}"/>${lash}
      <path d="${lidLow}" fill="${C.ink}"/>
      <path d="${brow}" fill="${C.ink}"/>
      <path d="M120,430 l40,-30 M150,450 l40,-30 M180,470 l40,-30 M780,450 l40,-30 M810,470 l40,-30" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" opacity=".8"/>
      </g>
      <g class="bangs"><path d="${bangs}" fill="${C.ink}"/>
      <path d="${sheen}" fill="#F4F0E6" opacity=".7" transform="translate(0 26)"/></g>
      <g class="shock" opacity="0">${[0, 1, 2, 3, 4].map(k => `<path d="M${860 + k * 22},${dy + 70 + k * 6} l-8,${80 - k * 9}" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/>`).join('')}</g>
    </svg>`;
  }

  // ------------------------------------------------------------------ P2: hand + phone (local 1000 x 548)
  function phoneScene(H = 696, dy = 140) {
    const bg = toneGrad(1000, H, 11, (x, y) => 1.8 + 1.6 * Math.max(0, (y - 200) / (H - 200)));
    return `<svg width="1000" height="${H}" viewBox="0 0 1000 ${H}" style="position:absolute;left:0;top:0;overflow:visible">
      <rect width="1000" height="${H}" fill="${C.paper}"/>
      <path class="bgtone" d="${bg}" fill="${C.ink}" opacity=".55"/>
      <g transform="translate(0 ${dy})">
      <g class="flines" opacity="0"></g>
      <g class="phone" transform="translate(330 318) rotate(-12)">
        <path d="M-150,250 C-170,170 -160,110 -128,70 L-118,-10 C-112,-36 -86,-36 -84,-8 L-84,60 L120,60 C150,80 160,150 140,250 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/>
        <rect x="-118" y="-222" width="236" height="440" rx="34" fill="${C.ink}"/>
        <rect x="-104" y="-204" width="208" height="404" rx="22" fill="#fff"/>
        <clipPath id="clipScreen"><rect x="-104" y="-204" width="208" height="404" rx="22"/></clipPath>
        <g clip-path="url(#clipScreen)"><g class="feed"></g><rect class="scrflash" x="-104" y="-204" width="208" height="404" fill="#fff" opacity="0"/></g>
        <rect x="-30" y="-214" width="60" height="9" rx="4.5" fill="#333"/>
        <path d="M-150,250 C-150,190 -126,150 -96,140 C-60,128 -20,150 -26,182 C-30,204 -70,206 -96,214 L-80,250 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/>
        <path d="M-60,150 C-30,128 -4,110 12,124 C26,138 4,160 -26,182" fill="${C.paper}" stroke="${C.ink}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M2,121 q8,6 4,16" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>
        <path d="M118,0 C140,4 146,30 128,40 M118,40 C142,44 148,72 126,80 M118,80 C140,84 144,110 124,118" fill="${C.paper}" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>
      </g>
    </g>
    </svg>`;
  }
  // phone feed: 3 columns of cards with a face + two name bars; height of one tile = 118
  function feed(rows) {
    let s = '';
    for (let r = 0; r < rows; r++) for (let c = 0; c < 3; c++) {
      const x = -98 + c * 66, y = -200 + r * 118, k = (r * 3 + c * 2 + (r % 2)) % 6;
      s += `<rect x="${x}" y="${y}" width="60" height="108" rx="8" fill="#fff" stroke="${C.ink}" stroke-width="3"/>` +
        `<use href="#fa${k}" x="${x + 3}" y="${y + 6}" width="54" height="54"/>` +
        `<rect x="${x + 8}" y="${y + 70}" width="44" height="7" rx="3.5" fill="${C.ink}"/><rect x="${x + 8}" y="${y + 84}" width="30" height="6" rx="3" fill="#999"/>` +
        (k % 2 ? `<path d="M${x + 46},${y + 92} m0,4 c-6,-5 -10,-8 -6,-12 c2,-2 5,-1 6,1 c1,-2 4,-3 6,-1 c4,4 0,7 -6,12z" fill="${C.red}"/>` : '');
    }
    return s;
  }

  // ------------------------------------------------------------------ P3: protagonist with spiral eyes (local 610 x 498)
  function hero(H = 656, dy = 100) {
    const bg = toneGrad(610, H, 10, (x, y) => 3.9 * Math.min(1, Math.hypot(x - 330, y - 250 - dy) / 330) ** 0.8);
    let swirl = '';
    for (let k = 0; k < 7; k++) swirl += `<path d="${spiral(330, 250, 1.4, 160 + k * 46, 80)}" fill="none" stroke="#F4F0E6" stroke-width="${3 + (k % 3)}" opacity=".55" transform="rotate(${k * 51} 330 250)"/>`;
    return `<svg width="610" height="${H}" viewBox="0 0 610 ${H}" style="position:absolute;left:0;top:0;overflow:visible">
      <rect width="610" height="${H}" fill="${C.paper}"/>
      <path d="${bg}" fill="${C.ink}"/>
      <g transform="translate(0 ${dy})">
      <g class="swirl">${swirl}</g>
      <g class="head" transform="translate(330 270)">
        <path d="M-136,420 C-136,190 -60,165 0,165 C60,165 136,190 136,420 Z" fill="${C.ink}" stroke="#F4F0E6" stroke-width="4"/>
        <path d="M-36,170 L-30,128 L30,128 L36,170 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="7"/>
        <path d="M-128,-30 C-136,60 -86,150 0,156 C86,150 136,60 128,-30 C120,-120 -120,-120 -128,-30 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="8"/>
        <path d="M-132,10 q-26,0 -22,30 q6,24 26,18 M132,10 q26,0 22,30 q-6,24 -26,18" fill="${C.paper}" stroke="${C.ink}" stroke-width="7"/>
        <g class="gloom2"><rect x="-110" y="-70" width="220" height="70" fill="url(#vline)" opacity=".75"/></g>
        <g class="sp1" transform="translate(-50 26)"><circle r="40" fill="#fff" stroke="${C.ink}" stroke-width="6"/><path d="${spiral(0, 0, 3, 34)}" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/></g>
        <g class="sp2" transform="translate(50 26)"><circle r="40" fill="#fff" stroke="${C.ink}" stroke-width="6"/><path d="${spiral(0, 0, 3, 34)}" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/></g>
        <path d="M-40,102 q10,-12 20,0 t20,0 t20,0 t20,0" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M-150,-40 C-160,-130 -90,-178 -10,-176 C80,-178 150,-126 150,-40 L136,-28 L126,-70 L104,-40 L92,-86 L66,-50 L52,-96 L24,-58 L4,-104 L-20,-58 L-40,-98 L-60,-52 L-86,-92 L-100,-44 L-122,-78 L-134,-26 Z" fill="${C.ink}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M-10,-176 C0,-220 40,-226 56,-206" fill="none" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/>
        <path d="M-90,-150 C-40,-168 40,-170 90,-146" fill="none" stroke="#F4F0E6" stroke-width="6" stroke-linecap="round" opacity=".7"/>
        <g class="drop0" transform="translate(132 -60)"><path d="M0,-34 C10,-12 22,2 22,16 C22,30 10,38 0,38 C-10,38 -22,30 -22,16 C-22,2 -10,-12 0,-34 Z" fill="#fff" stroke="${C.ink}" stroke-width="6"/><path d="M-8,12 q-2,10 6,16" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/></g>
      </g>
      <g class="drops"></g></g>
    </svg>`;
  }
  function drop(s = 1) {
    return `<path transform="scale(${s})" d="M0,-30 C9,-10 19,2 19,14 C19,27 9,34 0,34 C-9,34 -19,27 -19,14 C-19,2 -9,-10 0,-30 Z" fill="#fff" stroke="${C.ink}" stroke-width="5"/>`;
  }

  // ------------------------------------------------------------------ P4: hesitating thumb (local 458 x 498)
  function thumb(H = 656, dy = 120) {
    const bg = toneGrad(458, H, 10, (x, y) => 2.2 + 1.6 * (y / H));
    const th = (dx, op, sw) => `<g transform="translate(${dx} 0)" opacity="${op}"><path d="M150,580 C140,420 150,330 190,250 C214,200 270,196 286,240 C300,280 288,340 282,420 L276,580 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M206,250 C214,222 262,220 270,250 C274,272 250,288 236,286 C216,284 202,270 206,250 Z" fill="#fff" stroke="${C.ink}" stroke-width="${sw * 0.7}"/></g>`;
    return `<svg width="458" height="${H}" viewBox="0 0 458 ${H}" style="position:absolute;left:0;top:0;overflow:visible">
      <rect width="458" height="${H}" fill="${C.paper}"/>
      <path d="${bg}" fill="${C.ink}" opacity=".5"/>
      <g transform="translate(0 ${dy})">
      <rect x="40" y="380" width="380" height="160" rx="24" fill="${C.ink}"/><rect x="56" y="392" width="348" height="140" rx="14" fill="#fff"/>
      <path d="M90,420 h120 M90,446 h80 M250,420 h120 M250,446 h90" stroke="${C.ink}" stroke-width="10" stroke-linecap="round" opacity=".25"/>
      <g class="thumbs">${th(-70, .22, 6)}${th(70, .22, 6)}<g class="thumbMain">${th(0, 1, 8)}</g></g>
      <path d="M60,200 q-30,40 0,80 M398,200 q30,40 0,80 M86,170 q-40,70 0,140 M372,170 q40,70 0,140" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>
    </g>
    </svg>`;
  }

  // ------------------------------------------------------------------ mini panel content: a big face with a heart (local w x h)
  function mini(w, h, k, seed) {
    const bg = focus(w / 2, h / 2 + 10, Math.min(w, h) * 0.38, Math.max(w, h), 70, seed, 0.03);
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0;overflow:visible">
      <rect width="${w}" height="${h}" fill="#fff"/><path d="${bg}" fill="${C.ink}"/>
      <use href="#fa${k}" x="${w / 2 - 110}" y="${h / 2 - 104}" width="220" height="220"/>
      <path transform="translate(${w - 60} 50) scale(2.2)" d="M0,8 c-10,-8 -16,-13 -10,-19 c3,-3 8,-2 10,2 c2,-4 7,-5 10,-2 c6,6 0,11 -10,19z" fill="${C.red}" stroke="${C.ink}" stroke-width="2"/>
    </svg>`;
  }

  // ------------------------------------------------------------------ the monkey (origin = head centre)
  function monkey() {
    const mask = 'M0,-24 C-36,-100 -138,-78 -124,6 C-114,80 -62,128 0,128 C62,128 114,80 124,6 C138,-78 36,-100 0,-24 Z';
    const furTone = toneGrad(420, 420, 9, (x, y) => 1.6 * (1 - Math.min(1, Math.hypot(x - 150, y - 120) / 260)));
    return `<g class="mk">
      <path class="mkArms" d="M-150,250 C-230,200 -260,130 -250,64 M150,250 C230,200 260,130 250,64" fill="none" stroke="${C.ink}" stroke-width="62" stroke-linecap="round"/>
      <g class="mkBody"><path d="M-190,330 C-170,220 -110,170 0,168 C110,170 170,220 190,330 Z" fill="${C.ink}"/>
        </g>
      <g class="mkEarL"><circle cx="-160" cy="-4" r="56" fill="${C.ink}"/><circle cx="-160" cy="-4" r="32" fill="${C.paper}" stroke="${C.ink}" stroke-width="5"/><circle cx="-156" cy="0" r="16" fill="url(#dot)"/></g>
      <g class="mkEarR"><circle cx="160" cy="-4" r="56" fill="${C.ink}"/><circle cx="160" cy="-4" r="32" fill="${C.paper}" stroke="${C.ink}" stroke-width="5"/><circle cx="156" cy="0" r="16" fill="url(#dot)"/></g>
      <circle r="162" fill="${C.ink}"/>
      <path transform="translate(-210 -210)" d="${furTone}" fill="#F4F0E6" opacity=".18"/>
      <path d="M-40,-150 L-20,-198 L0,-156 L26,-204 L36,-150" fill="${C.ink}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M-110,-120 C-70,-160 30,-170 100,-128" fill="none" stroke="#F4F0E6" stroke-width="7" stroke-linecap="round" opacity=".5"/>
      <path d="${mask}" fill="${C.paper}" stroke="${C.ink}" stroke-width="6"/>
      <path d="${brush([-92, -40], [-74, -52], [-50, -50], [-26, -34], 22, 14, 0.6)}${brush([92, -40], [74, -52], [50, -50], [26, -34], 22, 14, 0.6)}" fill="${C.ink}"/>
      <g class="mkEyes">
        <ellipse cx="-58" cy="-2" rx="24" ry="30" fill="${C.ink}"/><ellipse cx="58" cy="-2" rx="24" ry="30" fill="${C.ink}"/>
        <circle cx="-64" cy="-12" r="9" fill="#fff"/><circle cx="52" cy="-12" r="9" fill="#fff"/>
        <circle cx="-50" cy="10" r="4" fill="#fff"/><circle cx="66" cy="10" r="4" fill="#fff"/>
      </g>
      <circle cx="-12" cy="40" r="6" fill="${C.ink}"/><circle cx="12" cy="40" r="6" fill="${C.ink}"/>
      <path class="mkMouth" d="M-62,66 C-40,62 40,62 62,66 C54,118 -54,118 -62,66 Z" fill="${C.ink}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M-30,96 C-18,82 18,82 30,96 C22,108 -22,108 -30,96 Z" fill="${C.red}"/>
      <path d="M-50,70 L50,70 L46,78 L-46,78 Z" fill="#fff"/>
    </g>`;
  }
  function hand(flip) {
    const s = flip ? -1 : 1;
    return `<g transform="scale(${s} 1)">
      <path d="M-70,90 C-80,40 -66,0 -40,-14 L40,-14 C64,0 76,40 66,90 Z" fill="${C.ink}"/>
      <path d="M-58,-10 C-60,-46 -40,-60 -20,-56 L44,-50 C64,-46 66,-20 52,-6 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>
      ${[-36, -10, 16, 40].map((x, i) => `<path d="M${x - 13},-40 C${x - 14},-74 ${x + 14},-76 ${x + 13},-42 L${x + 12},-6 L${x - 12},-6 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>`).join('')}
      <path d="M-58,-14 C-86,-20 -96,-48 -78,-62 C-66,-70 -52,-58 -46,-40" fill="${C.paper}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>
    </g>`;
  }

  // ------------------------------------------------------------------ next page: silhouette with eyes (local 900 x 640)
  function culprit() {
    const tone = toneGrad(900, 640, 10, (x, y) => 4.2 * Math.min(1, 0.25 + Math.hypot(x - 450, y - 380) / 420));
    return `<svg width="900" height="640" viewBox="0 0 900 640" style="position:absolute;left:0;top:0;overflow:visible">
      <rect width="900" height="640" fill="#3a3633"/>
      <path d="${tone}" fill="${C.night}"/>
      <path class="shadowMass" d="M120,660 C130,470 220,350 330,300 C300,240 320,150 400,110 C470,76 560,96 600,160 C640,220 630,280 600,310 C700,350 780,460 790,660 Z" fill="#050404"/>
      <g class="cEyes">
        <path d="M402,232 C420,214 452,212 470,228 C452,244 420,246 402,232 Z" fill="#fff"/>
        <path d="M520,228 C538,212 570,214 588,232 C570,246 538,244 520,228 Z" fill="#fff"/>
      </g>
      <g class="glint" opacity="0"><path d="M495,190 l8,-40 l8,40 l40,8 l-40,8 l-8,40 l-8,-40 l-40,-8 Z" fill="${C.red}"/></g>
    </svg>`;
  }

  return { C, defs, toneGrad, focus, brush, jagged, spiral, polyStr, eye, phoneScene, feed, hero, drop, thumb, mini, monkey, hand, culprit };
})();
