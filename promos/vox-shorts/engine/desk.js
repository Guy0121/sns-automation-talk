/* "Desk" collage engine (1080x1920): one large desk of paper pieces, a camera that travels from area to area, and a
   final pull-back over the whole desk. Pieces are placed by hand: lifted (long soft shadow), carried in stepped
   stop-motion (12 fps), set down (shadow tightens, tiny settle). Typography: serif headline with a hand-drawn underline,
   subtitles as ink on paper. Same contract as engine.js: window.__film.seek(t), .events (SFX), .grid (beats). */
(function () {
  const C = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const EO = x => 1 - (1 - x) ** 3, EI = x => x < .5 ? 4 * x * x * x : 1 - ((-2 * x + 2) ** 3) / 2;
  const L = (a, b, f) => a + (b - a) * f;
  let seed = 23; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const $ = id => document.getElementById(id);
  const tf = (e, s) => { e.style.transform = s; };
  const AW = 1080, AH = 1920, BEAT = 60 / 100, STEP = 1 / 12;
  const INK = '#1B1B1B', PAPER = '#EFE8D8', RED = '#C8402A', TEAL = '#2F5D7C';
  let uid = 0;

  function deckle(w, h, j = 6, st = 16) {   /* torn / deckled outline */
    const p = [];
    for (let x = 0; x <= w; x += st) p.push([x, (rnd() - .5) * j]);
    for (let y = 0; y <= h; y += st) p.push([w + (rnd() - .5) * j, y]);
    for (let x = w; x >= 0; x -= st) p.push([x, h + (rnd() - .5) * j]);
    for (let y = h; y >= 0; y -= st) p.push([(rnd() - .5) * j, y]);
    return 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z';
  }
  function wobble(x0, y0, x1, y1, amp = 2.2, n = 9) {   /* hand-drawn stroke */
    let d = `M${x0.toFixed(1)} ${y0.toFixed(1)}`;
    for (let i = 1; i <= n; i++) { const f = i / n; d += `L${L(x0, x1, f).toFixed(1)} ${(L(y0, y1, f) + (rnd() - .5) * amp + Math.sin(f * 3.1) * amp * .6).toFixed(1)}`; }
    return d;
  }
  function loop(cx, cy, rx, ry) {   /* hand-drawn ellipse that overshoots its start */
    let d = '';
    for (let i = 0; i <= 40; i++) { const a = -0.4 + i / 40 * (Math.PI * 2 + .55), w = 1 + (rnd() - .5) * .05; d += (i ? 'L' : 'M') + (cx + rx * w * Math.cos(a)).toFixed(1) + ' ' + (cy + ry * w * Math.sin(a) + i * .18).toFixed(1); }
    return d;
  }
  const H = {
    INK, PAPER, RED, TEAL, deckle, wobble, loop,
    print(src, w, h, o = {}) {   /* a printed photo on paper with a deckled edge */
      const id = 'dk' + (uid++), b = o.border ?? 14;
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible"><defs><clipPath id="${id}"><rect x="${b}" y="${b}" width="${w - 2 * b}" height="${h - 2 * b}"/></clipPath></defs>
        <path d="${deckle(w, h, 5)}" fill="#F6F1E4"/><g clip-path="url(#${id})"><image href="${src}" x="${b}" y="${b}" width="${w - 2 * b}" height="${h - 2 * b}" preserveAspectRatio="${o.fit || 'xMidYMid'} slice"/></g>
        ${o.caption ? `<text x="${b}" y="${h + 30}" font-family="IBM Plex Mono" font-size="19" letter-spacing="1.5" fill="#4A4A4A">${o.caption}</text>` : ''}</svg>`;
    },
    sheet(inner, w, h, o = {}) {   /* a sheet of paper carrying vector content */
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible"><path d="${deckle(w, h, o.j ?? 4)}" fill="${o.fill || '#F6F1E4'}"/>${inner}</svg>`;
    },
    tape(w = 150, h = 44) {
      const id = 'tp' + (uid++);
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible"><defs><filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${uid}"/><feColorMatrix values="0 0 0 0 .93  0 0 0 0 .89  0 0 0 0 .78  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>
        <path d="M6 2 L${w - 4} 0 L${w - 9} ${h * .3} L${w} ${h * .55} L${w - 6} ${h} L4 ${h - 2} L9 ${h * .6} L0 ${h * .35}Z" fill="rgba(236,228,205,.78)"/>
        <path d="M6 2 L${w - 4} 0 L${w - 9} ${h * .3} L${w} ${h * .55} L${w - 6} ${h} L4 ${h - 2} L9 ${h * .6} L0 ${h * .35}Z" fill="#fff" filter="url(#${id})"/></svg>`;
    },
    hand(text, size = 44, color = RED, rot = -3) { return `<div class="hand" style="font-size:${size}px;color:${color};transform:rotate(${rot}deg)">${text}</div>`; },
    /* ocean hatching, land paper, red-brown graticule, double-rule frame with ticks: an engraved atlas look */
    mapDefs(id) {
      return `<pattern id="${id}h" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0 4.5H9" stroke="${TEAL}" stroke-width="1" opacity=".42"/></pattern>
        <pattern id="${id}d" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="4" cy="4" r="1.6" fill="#7A1E10" opacity=".35"/></pattern>
        <pattern id="${id}t" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 3.5H7" stroke="${TEAL}" stroke-width="1.6" opacity=".75"/></pattern>`;
    },
    map(w, h, proj, G, o = {}) {
      const path = d3.geoPath(proj), id = o.id || ('mp' + (uid++)), m = 26;
      let ticks = '';
      for (let x = m; x <= w - m; x += 24) ticks += `<rect x="${x}" y="${m - 10}" width="12" height="6" fill="${(x / 24) % 2 ? INK : 'none'}" stroke="${INK}" stroke-width=".8"/><rect x="${x}" y="${h - m + 4}" width="12" height="6" fill="${(x / 24) % 2 ? INK : 'none'}" stroke="${INK}" stroke-width=".8"/>`;
      return `<defs>${H.mapDefs(id)}<clipPath id="${id}c"><rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}"/></clipPath></defs>
        <path d="${deckle(w, h, 4)}" fill="#F3EDDF"/>
        <g clip-path="url(#${id}c)"><rect width="${w}" height="${h}" fill="#E6E6DA"/><rect width="${w}" height="${h}" fill="url(#${id}h)"/>
        <path d="${path(d3.geoGraticule10())}" fill="none" stroke="#A4543A" stroke-width=".7" stroke-dasharray="2 4" opacity=".8"/>
        <path d="${path(G.noAntarctica())}" fill="#F2EAD3" stroke="#3A3328" stroke-width=".9" stroke-linejoin="round"/>${o.inner || ''}</g>
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="${INK}" stroke-width="2.2"/><rect x="${m - 6}" y="${m - 6}" width="${w - 2 * m + 12}" height="${h - 2 * m + 12}" fill="none" stroke="${INK}" stroke-width=".8"/>${ticks}`;
    },
    leader(x0, y0, x1, y1, title, sub, o = {}) {   /* dot, thin rule, label: no boxes */
      const al = o.align || (x1 >= x0 ? 'start' : 'end'), dx = al === 'start' ? 10 : -10;
      return `<g id="${o.id || ''}" opacity="0"><circle cx="${x0}" cy="${y0}" r="5" fill="${INK}"/><path d="M${x0} ${y0}L${x1} ${y1}" stroke="${INK}" stroke-width="1.4"/>
        <text x="${x1 + dx}" y="${y1 - 6}" text-anchor="${al}" font-family="IBM Plex Mono" font-weight="600" font-size="20" letter-spacing="2" fill="${o.color || INK}" style="paint-order:stroke;stroke:#F2EAD3;stroke-width:5px">${title}</text>
        ${sub ? `<text x="${x1 + dx}" y="${y1 + 26}" text-anchor="${al}" font-family="Noto Sans JP" font-weight="700" font-size="28" fill="${INK}" style="paint-order:stroke;stroke:#F2EAD3;stroke-width:6px">${sub}</text>` : ''}</g>`;
    },

    /* ---------- generic components (any theme). Each returns markup for s.piece(); ids are for s.show/s.draw ---------- */
    mono(x, y, text, o = {}) { return `<text ${o.id ? `id="${o.id}" ` : ''}x="${x}" y="${y}" text-anchor="${o.anchor || 'start'}" font-family="IBM Plex Mono" font-weight="${o.weight || 600}" font-size="${o.size || 19}" letter-spacing="${o.ls ?? 3}" fill="${o.color || INK}">${text}</text>`; },
    serif(x, y, text, o = {}) { return `<text ${o.id ? `id="${o.id}" ` : ''}x="${x}" y="${y}" text-anchor="${o.anchor || 'start'}" font-family="Shippori Mincho B1" font-weight="${o.weight || 800}" font-size="${o.size || 48}" letter-spacing="${o.ls ?? 0}" fill="${o.color || INK}">${text}</text>`; },
    sans(x, y, text, o = {}) { return `<text ${o.id ? `id="${o.id}" ` : ''}x="${x}" y="${y}" text-anchor="${o.anchor || 'start'}" font-family="Noto Sans JP" font-weight="${o.weight || 700}" font-size="${o.size || 26}" fill="${o.color || INK}">${text}</text>`; },
    rule(x0, x1, y, double = false) { return `<path d="M${x0} ${y}H${x1}${double ? `M${x0} ${y + 5}H${x1}` : ''}" stroke="${INK}" stroke-width="1.1"/>`; },
    /* one big number with a label above and a computation note below, e.g. 14 倍 */
    numeral({ label, value, unit = '', note = '', w = 380, h = 320, color = INK, id = '' }) {
      /* value and unit share one <text>: the unit always sits right after the number, whatever its width; s.count targets the value tspan */
      /* fit value + unit into the card: digits ~.6em (tight tracking), unit at .34 of the value size (CJK 1em, Latin .6em) */
      const em = str => [...String(str)].reduce((a, ch) => a + (/[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 1 : .6), 0);
      const fit = (w - 70) / (em(value) + (unit ? .34 * em(unit) + .06 : 0));
      const big = Math.min(210, (w - 60) / Math.max(1, String(value).length) * 1.55, fit);
      return H.sheet(`${H.sans(34, 62, label)}<text x="30" y="${(70 + big * .85).toFixed(1)}" font-family="Shippori Mincho B1" font-weight="800" fill="${color}">
        <tspan ${id ? `id="${id}"` : ''} font-size="${big.toFixed(1)}" letter-spacing="-6">${value}</tspan>${unit ? `<tspan font-size="${(big * .34).toFixed(1)}" dx="10" fill="${INK}">${unit}</tspan>` : ''}</text>
        ${H.rule(30, w - 30, h - 50)}${note ? H.mono(32, h - 22, note, { size: 17, ls: 1, weight: 500 }) : ''}`, w, h);
    },
    /* data column: header, rows (label | value), optional row y positions (to align with a map), foot formula */
    table({ id = 'tb', head = ['', ''], rows, w = 262, h = 720, ys = null, foot = '', valueSize = 48, emph = [] }) {
      const y0 = 130, step = (h - 200) / Math.max(1, rows.length - 1);
      const body = rows.map((r, i) => { const y = ys ? ys[i] : y0 + i * step; return `<g id="${id}-r${i}" opacity="0">${H.mono(26, y + 10, r[0], { size: 22, ls: 1 })}
        ${H.serif(w - 26, y + 16, r[1], { anchor: 'end', size: valueSize, color: emph.includes(i) ? RED : INK })}<path d="M26 ${y + 30}H${w - 26}" stroke="${INK}" stroke-width=".8"/></g>`; }).join('');
      return H.sheet(`${H.mono(26, 58, head[0], { size: 17 })}${H.sans(w - 26, 58, head[1], { anchor: 'end', size: 20 })}${H.rule(26, w - 26, 72, true)}${body}${foot ? H.mono(26, h - 30, foot, { size: 16, ls: 0, weight: 500, color: '#555' }) : ''}`, w, h);
    },
    /* two areas as squares whose sides are in the ratio sqrt(a/b): exact visual of a size ratio */
    squares({ title, a, b, w = 760, h = 330, side = 230 }) {
      const g = side / Math.sqrt(a.value / b.value), base = h - 30;
      return H.sheet(`<defs>${H.mapDefs('sq' + (uid++))}</defs>${H.sans(40, 54, title, { size: 24 })}
        <rect x="40" y="${base - side}" width="${side}" height="${side}" fill="${a.fill || `url(#sq${uid - 1}t)`}" stroke="${a.color || TEAL}" stroke-width="2.5"/>
        <rect x="${80 + side}" y="${base - g}" width="${g}" height="${g}" fill="${b.color || RED}"/>
        ${H.mono(100 + side + g, base - 40, b.label, { size: 18, ls: 2 })}${H.serif(100 + side + g, base - 8, b.ja, { size: 34, color: b.color || RED })}
        ${H.mono(60 + side + 160, base - side + 24, a.label, { size: 18, ls: 2 })}${H.serif(60 + side + 160, base - side + 64, a.ja, { size: 34, color: a.color || TEAL })}`, w, h);
    },
    /* horizontal bars with direct labels; ids <id>-b<i> are scaleX-able rects (use s.grow) */
    bars({ id = 'br', title = '', items, w = 860, h = 460, max = null, unit = '' }) {
      const m = max ?? Math.max(...items.map(i => i.value)), x0 = 230, bw = w - x0 - 150, rh = (h - 110) / items.length;
      return H.sheet(`${title ? H.sans(40, 56, title, { size: 24 }) : ''}${items.map((it, i) => { const y = 90 + i * rh, len = bw * it.value / m;
        return `${H.sans(x0 - 18, y + rh * .5 + 9, it.label, { anchor: 'end', size: 26 })}<rect id="${id}-b${i}" x="${x0}" y="${y + rh * .18}" width="${len.toFixed(1)}" height="${(rh * .64).toFixed(1)}" fill="${it.color || (i === 0 ? RED : INK)}" style="transform-box:fill-box;transform-origin:left center;transform:scaleX(0)"/>
          ${H.serif(x0 + len + 14, y + rh * .5 + 14, it.text || (it.value + unit), { size: 36, color: it.color || (i === 0 ? RED : INK) })}`; }).join('')}`, w, h);
    },
    /* vertical timeline; ids <id>-e<i> */
    timeline({ id = 'tl', title = '', events, w = 560, h = 900 }) {
      const y0 = title ? 120 : 70, step = (h - y0 - 60) / Math.max(1, events.length - 1);
      return H.sheet(`${title ? H.sans(40, 64, title, { size: 24 }) : ''}<path d="M86 ${y0}V${y0 + step * (events.length - 1)}" stroke="${INK}" stroke-width="2"/>
        ${events.map((e, i) => { const y = y0 + i * step; return `<g id="${id}-e${i}" opacity="0"><circle cx="86" cy="${y}" r="${e.key ? 13 : 9}" fill="${e.key ? RED : INK}"/>
          ${H.mono(120, y - 10, e.date, { size: 20, ls: 2, color: e.key ? RED : INK })}${H.sans(120, y + 26, e.label, { size: 28 })}${e.sub ? H.sans(120, y + 60, e.sub, { size: 21, weight: 500, color: '#555' }) : ''}</g>`; }).join('')}`, w, h);
    },
    /* a document clipping: kicker, serif lines, optional note; underline a span with s.draw on '<id>-u' */
    clipping({ id = 'cl', kicker, lines, note = '', w = 880, h = 320, size = 39, underline = null }) {
      const ys = lines.map((_, i) => 160 + i * (size * 1.42));
      const u = underline ? `<path id="${id}-u" class="boil" d="${wobble(underline[0], ys[underline[2] || 0] + 14, underline[1], ys[underline[2] || 0] + 12, 3, 10)}" fill="none" stroke="${RED}" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>` : '';
      return H.sheet(`${H.mono(50, 66, kicker, { size: 19, ls: 5, color: '#555' })}${H.rule(50, w - 50, 86, true)}${lines.map((l, i) => H.serif(50, ys[i], l, { size, weight: 600 })).join('')}${u}${note ? H.mono(50, h - 26, note, { size: 16, ls: 1, weight: 500, color: '#555' }) : ''}`, w, h);
    },
    /* a dark printed plate (night sky, blueprint, X-ray): paper border, deep ink-blue field; draw on it in PAPER / light colours */
    plate(inner, w, h, o = {}) {
      const id = 'pl' + (uid++), b = o.border ?? 14;
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible"><defs><clipPath id="${id}"><rect x="${b}" y="${b}" width="${w - 2 * b}" height="${h - 2 * b}"/></clipPath>
        <pattern id="${id}n" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3" cy="3" r=".9" fill="#fff" opacity=".05"/></pattern></defs>
        <path d="${deckle(w, h, 5)}" fill="#F6F1E4"/><g clip-path="url(#${id})"><rect width="${w}" height="${h}" fill="${o.fill || '#15233A'}"/><rect width="${w}" height="${h}" fill="url(#${id}n)"/>${inner}</g></svg>`;
    },
    /* a map pin with a dot-and-rule label; id for s.show */
    pin(x, y, { id = '', title = '', sub = '', side = 'right', len = 60 } = {}) {
      const dx = side === 'right' ? len : -len;
      return `<g id="${id}" opacity="0"><path d="M${x} ${y}L${x - 11} ${y - 22}A13 13 0 1 1 ${x + 11} ${y - 22}Z" fill="${RED}" stroke="#F6F1E4" stroke-width="2.5"/><circle cx="${x}" cy="${y - 29}" r="4.5" fill="#F6F1E4"/>
        <path d="M${x + (side === 'right' ? 14 : -14)} ${y - 29}H${x + dx}" stroke="${INK}" stroke-width="1.4"/>
        <text x="${x + dx + (side === 'right' ? 10 : -10)}" y="${y - 34}" text-anchor="${side === 'right' ? 'start' : 'end'}" font-family="IBM Plex Mono" font-weight="600" font-size="19" letter-spacing="2" fill="${RED}" style="paint-order:stroke;stroke:#F2EAD3;stroke-width:5px">${title}</text>
        ${sub ? `<text x="${x + dx + (side === 'right' ? 10 : -10)}" y="${y - 4}" text-anchor="${side === 'right' ? 'start' : 'end'}" font-family="Noto Sans JP" font-weight="700" font-size="26" fill="${INK}" style="paint-order:stroke;stroke:#F2EAD3;stroke-width:6px">${sub}</text>` : ''}</g>`;
    },
    tab(en, ja, w = 300) { return H.sheet(`${H.mono(22, 34, en, { size: 17 })}${H.sans(22, 66, ja, { size: 24 })}`, w, 84); },
    sticky(lines, w = 330, h = 250, color = '') { return `<div class="sticky ${color}" style="width:${w}px;height:${h}px"><i></i>${lines.map(([t, s, wt]) => `<div style="font-size:${s}px;font-weight:${wt || 900}">${t}</div>`).join('')}</div>`; },
    stamp(text, color = RED, size = 54) { return `<div class="stamp" style="color:${color};border-color:${color};font-size:${size}px">${text}</div>`; },
    arrow(x0, y0, x1, y1, color = RED) {
      const a = Math.atan2(y1 - y0, x1 - x0), hx = (d) => [x1 - 18 * Math.cos(a + d), y1 - 18 * Math.sin(a + d)];
      const mx = (x0 + x1) / 2 - (y1 - y0) * .18, my = (y0 + y1) / 2 + (x1 - x0) * .18, [ax, ay] = hx(.5), [bx, by] = hx(-.5);
      return `<svg width="1" height="1" style="overflow:visible;position:absolute;left:0;top:0"><path class="boil" d="M${x0} ${y0}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x1} ${y1}M${ax.toFixed(1)} ${ay.toFixed(1)}L${x1} ${y1}L${bx.toFixed(1)} ${by.toFixed(1)}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    },
    ring(w, h, color = RED) { return `<svg width="${w}" height="${h}" style="overflow:visible"><path class="boil" d="${loop(w / 2, h / 2, w / 2 - 6, h / 2 - 6)}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"/></svg>`; },
    cover({ kicker, lines, note = '', w = 860, h = 980 }) {   /* h 980 at y 420 keeps the note above the subtitle band */
      const ys = lines.map((_, i) => 330 + i * 170);
      return H.sheet(`${H.mono(70, 110, kicker, { size: 22, ls: 5 })}${H.rule(70, w - 70, 132)}${lines.map((l, i) => H.serif(64, ys[i], l, { size: 150 })).join('')}
        <path d="${wobble(70, ys[ys.length - 1] + 30, 520, ys[ys.length - 1] + 26, 4, 12)}" fill="none" stroke="#FFD84A" stroke-width="40" opacity=".9" style="mix-blend-mode:multiply"/>
        ${note ? H.mono(70, h - 60, note, { size: 20, ls: 1, weight: 500, color: '#555' }) : ''}`, w, h);
    },
  };

  const S = { def: null, T: null, scenes: [], pieces: [], anims: [], events: [], draws: [], shows: [], boil: [], puns: [] };
  const BT = () => S.def.style === 'beat';
  const MO = () => S.def.motion || 1;   /* camera energy: 1 = standard beat style, 2 = "グワングワン" */
  const backOut = u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
  function sceneTimes() {
    const lines = S.T.lines, defs = S.def.scenes;
    if (BT()) {   /* beat style: one global grid from t = 0; every cut lands on a beat (floor, so the picture leads the voice) */
      const B = 60 / (S.def.bpm || 92), t0b = [];
      defs.forEach((d, i) => { const raw = i === 0 ? 0 : Math.floor((lines[d.line][0] - .12) / B) * B; t0b.push(i === 0 ? 0 : Math.max(raw, t0b[i - 1] + 2 * B)); });
      return defs.map((d, i) => { const t0 = t0b[i], t1 = i < defs.length - 1 ? t0b[i + 1] : S.T.D;
        return { t0, t1, bars: (t1 - t0) / B / 4, beats: Math.max(1, Math.round((t1 - t0) / B)), beat: B, idx: i, area: d.area }; });
    }
    const t0s = defs.map((d, i) => i === 0 ? 0 : Math.max(0, lines[d.line][0] - .12));
    return defs.map((d, i) => {
      const t0 = t0s[i], t1 = i < defs.length - 1 ? t0s[i + 1] : S.T.D;
      const B0 = S.def.bpm ? 60 / S.def.bpm : BEAT, beats = Math.max(4, Math.round((t1 - t0) / B0)), beat = (t1 - t0) / beats;
      return { t0, t1, bars: beats / 4, beats, beat, idx: i, area: d.area };
    });
  }
  const sceneAt = t => S.scenes.find(s => t >= s.t0 && t < s.t1) || S.scenes[S.scenes.length - 1];
  const GB = () => 60 / (S.def.bpm || 92);
  /* beat style: everything is forced onto the global eighth-note grid (div 2) or the beat (div 1) */
  function snapG(t, div = 2) { const q = GB() / div; return Math.round(t / q) * q; }
  function snap(t, tol = .16) { if (BT()) return snapG(t, 2); const s = sceneAt(t), q = s.beat / 2, k = Math.round((t - s.t0) / q), ts = s.t0 + k * q; return Math.abs(ts - t) <= tol ? ts : t; }
  function ev(type, t, o = {}) {
    /* beat style: one sound per type per instant (ten bars popping together = one pop, not ten stacked) */
    if (BT() && S.events.some(e => e.type === type && Math.abs(e.t - t) < .02)) return;
    S.events.push({ type, t: +t.toFixed(3), gain: o.gain ?? 1, pan: o.pan ?? 0, dur: o.dur ?? 0 }); }
  const panOf = x => C((x - 540) / 540, -1, 1) * .55;

  function makeScene(sc) {
    const ox = sc.area[0] * AW, oy = sc.area[1] * AH;
    return {
      t0: sc.t0, t1: sc.t1, beat: sc.beat, ox, oy, snap,
      line: (i, off = 0) => S.T.lines[i][0] + off,
      lineEnd: (i, off = 0) => S.T.lines[i][1] + off,
      piece(html, o = {}) {
        const el = document.createElement('div'); el.className = 'piece'; el.innerHTML = html;
        const bx = o.area ? o.area[0] * AW : ox, by = o.area ? o.area[1] * AH : oy;
        el.style.left = (bx + (o.x || 0)) + 'px'; el.style.top = (by + (o.y || 0)) + 'px';
        $('desk').appendChild(el);
        const t = snap(o.at ?? sc.t0 + .2);
        const p = { el, t, rot: o.rot || 0, mode: o.mode || 'place', from: o.from || [70, -110], z: o.z || 0, shadow: o.shadow !== false };
        if (o.z) el.style.zIndex = o.z;
        S.pieces.push(p);
        if (t > sc.t1 - .3) console.error(`late piece at ${t.toFixed(2)} s, scene ends ${sc.t1.toFixed(2)} s`);
        const pan = panOf((o.x || 0) + (o.w || 400) / 2);
        if (o.sfx !== false) {
          if (p.mode === 'place' && BT()) { ev('swish', t + GB() / 2 - .2, { pan, gain: o.light ? .5 : .8 }); ev('thud', t + GB() / 2, { pan, gain: o.light ? .5 : .85 }); }
          else if (p.mode === 'place') { ev('slide', t - .04, { pan, gain: o.light ? .5 : .85 }); ev('drop', t + .46, { pan, gain: o.light ? .45 : .9 }); }
          else if (BT() && p.mode !== 'write') ev('pop', t, { pan, gain: .7 });
          else if (p.mode === 'tape') ev('slap', t, { pan, gain: .55 });
          else if (p.mode === 'write') ev('pen', t, { pan, dur: o.dur || .6, gain: .8 });
          else ev('pin', t, { pan, gain: .7 });
        }
        return el;
      },
      tape(x, y, rot, at, w = 150) { return this.piece(H.tape(w), { x, y, rot, at, mode: 'tape', shadow: false, z: 5 }); },
      draw(el, at, dur, o = {}) { const t = snap(at); if (t > sc.t1 - .15) console.error(`late draw at ${t.toFixed(2)}`); if (BT()) dur = Math.max(.5, Math.round(dur / (GB() / 2))) * GB() / 2; S.draws.push({ el, t, dur }); if (o.sfx !== false) ev(o.sfx || 'pen', t, { dur, gain: o.gain ?? .9 }); return t; },
      show(el, at, o = {}) { const t = snap(at); if (t > sc.t1 - .15) console.error(`late show at ${t.toFixed(2)}`); S.shows.push({ el, t, d: o.d ?? .3 }); if (o.sfx || (BT() && o.sfx !== false)) ev(o.sfx || 'pop', t, { gain: o.gain ?? (o.sfx ? .8 : .45) }); return t; },
      sfx(type, at, o = {}) { ev(type, o.raw ? at : snap(at), o); },
      anim(fn) { S.anims.push(fn); },
      /* beat style: a big word slammed onto the screen (screen coordinates, not the desk) */
      punch(text, at, o = {}) {
        const t = o.style === 'hold' ? at : snapG(at, 1), el = document.createElement('div'); el.className = 'pun' + (o.cls ? ' ' + o.cls : '');
        const sz = o.size || 150, col = o.color || INK;   /* ink by default; red only when asked (owner 2026-12-11: too much red text) */
        el.innerHTML = `<span class="o" style="font-size:${sz}px">${text}</span><span class="f" style="font-size:${sz}px;color:${col}">${text}</span>`;
        $('pun').appendChild(el);
        const p = { el, t, dur: o.dur || 1.2, x: o.x ?? 540, y: o.y ?? 900, rot: o.rot ?? (S.puns.length % 2 ? 4 : -4), style: o.style || 'slam', veil: o.veil === true ? .88 : (+o.veil || 0) };   /* veil: true = .88, or a number (e.g. .5 keeps the photo visible behind the question) */
        S.puns.push(p);
        if (p.style === 'hold') { p.dur = Math.max(1, Math.round((o.dur || 1.6) / GB())) * GB(); if (o.sfx !== false) { ev('hit', t, { gain: .8 }); ev('swish', t + p.dur - .2, { gain: .9 }); } }   /* cold open: on screen from frame 0, flies off on a beat */
        else if (o.sfx !== false) ev(o.sfx || (p.style === 'pop' ? 'pop' : 'hit'), t, { gain: o.gain ?? .9 });
        return t;
      },
      /* animated number: from -> to with ease-out, formatted (default thousands separator + suffix), soft ticks while it runs */
      count(el, { from = 0, to, at, dur = 2.5, suffix = '', fmt = null, ticks = 12 }) {
        const t = snap(at); if (t > sc.t1 - .3) console.error(`late count at ${t.toFixed(2)}`);
        if (BT()) { const q = GB() / 4; dur = Math.max(2, Math.round(dur / GB())) * GB(); for (let k = 0; k < Math.round(dur / q); k++) ev('tick', t + k * q, { gain: .5 + .4 * k * q / dur }); ev('thud', t + dur, { gain: .7 }); }   /* ticks on sixteenths, lands on a beat */
        else for (let k = 0; k < ticks; k++) ev('tick', t + dur * (1 - (1 - k / ticks) ** 1.6), { gain: .8 });
        S.anims.push(tt => { const p = C((tt - t) / dur), v = L(from, to, 1 - (1 - p) ** 1.6), txt = fmt ? fmt(v) : Math.round(v).toLocaleString('en-US') + suffix; if (el.textContent !== txt) el.textContent = txt; });
        return t;
      },
      grow(el, at, dur = .6, o = {}) { const t = snap(at); if (el instanceof SVGElement) { el.style.transformBox = 'fill-box'; el.style.transformOrigin = '0% 50%'; }   /* grow from the bar's own left end, not the sheet's */ if (BT()) dur = Math.max(1, Math.round(dur / GB())) * GB(); if (o.sfx !== false) ev(o.sfx || (BT() ? 'swish' : 'slide'), BT() ? Math.max(0, t + dur - .2) : t, { gain: o.gain ?? .5 }); if (BT()) ev('thud', t + dur, { gain: .5 });
        S.anims.push(tt => { const u = C((tt - t) / dur); el.style.transform = `scaleX(${(BT() ? backOut(u) : EO(u)).toFixed(4)})`; }); return t; },
    };
  }

  function camAt(t) {
    const i = S.scenes.indexOf(sceneAt(t)), sc = S.scenes[i];
    const pos = s => [s.area[0] * AW, s.area[1] * AH];
    let [x, y] = pos(sc), s = 1, r = 0;
    const wa = BT() ? .22 : .45, wb = BT() ? .16 : .3;
    if (i > 0) {   /* travel from the previous area: starts .45 s before the cut, lands .3 s after (beat: .22 / .16) */
      const a = sc.t0 - wa, b = sc.t0 + wb;
      if (t < b) { const f = EI(C((t - a) / (b - a))), [px, py] = pos(S.scenes[i - 1]); x = L(px, x, f); y = L(py, y, f); s = 1 - .07 * MO() * Math.sin(Math.PI * f); r = .8 * MO() * Math.sin(Math.PI * f) * (x > px ? 1 : -1); }
    }
    if (i < S.scenes.length - 1) {
      const nx = S.scenes[i + 1], a = nx.t0 - wa;
      if (t >= a) { const f = EI(C((t - a) / (wa + wb))), [qx, qy] = pos(nx); x = L(x, qx, f); y = L(y, qy, f); s = 1 - .07 * MO() * Math.sin(Math.PI * f); r = .8 * MO() * Math.sin(Math.PI * f) * (qx > x ? 1 : -1); }
    }
    if (BT()) {   /* bump on the kicks the music actually plays (eighths 0 and 3 of each bar), a small tilt on the snares (2 and 6) */
      const q = GB() / 2, e = Math.floor(t / q);
      for (let k = 0; k < 8; k++) { const ek = e - k, m = ((ek % 8) + 8) % 8; if (m === 0 || m === 3) { s *= 1 + .03 * MO() * Math.exp(-(t - ek * q) / .09); break; } }
      for (let k = 0; k < 8; k++) { const ek = e - k, m = ((ek % 8) + 8) % 8; if (m === 2 || m === 6) { r += (m === 2 ? .5 : -.5) * MO() * Math.exp(-(t - ek * q) / .07); break; } }
      if (MO() > 1) for (const p of S.puns) { const u = t - p.t; if (p.style !== 'hold' && u >= 0 && u < .6) { s *= 1 + .045 * (MO() - 1) * Math.exp(-u / .12); r += 1.1 * (MO() - 1) * Math.sin(u * 42) * Math.exp(-u / .1); } }   /* motion > 1: the camera punches in when a word slams */
    }
    const o = S.def.outro;
    if (o) {   /* pull back over the whole desk */
      const f = EI(C((t - S.outroAt) / o.dur));
      const cols = S.def.desk[0], rows = S.def.desk[1], fs = Math.min(1080 / (cols * AW), 1920 / (rows * AH)) * (o.fit || .94);
      const cx = cols * AW / 2 - AW / 2, cy = rows * AH / 2 - AH / 2;
      x = L(x, cx, f); y = L(y, cy, f); s = L(s, fs, f); r = L(r, 0, f);
    }
    return { x, y, s, r };
  }

  function seek(t) {
    const sc = sceneAt(t), def = S.def.scenes[S.scenes.indexOf(sc)];
    const cam = camAt(t);
    tf($('desk'), `translate(540px,960px) rotate(${cam.r.toFixed(3)}deg) scale(${cam.s.toFixed(4)}) translate(${(-cam.x - 540).toFixed(1)}px,${(-cam.y - 960).toFixed(1)}px)`);
    const fr = Math.round(t * 30);
    tf($('grain'), `translate(${(fr * 37) % 64 - 32}px,${(fr * 53) % 64 - 32}px)`);
    const ts = BT() ? t : Math.floor(t / STEP) * STEP;   /* stop-motion clock for hand-placed paper (beat: smooth) */
    for (const p of S.pieces) {
      const vis = t >= p.t - .001; p.el.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) continue;
      if (p.mode === 'place' && BT()) {
        const q = GB() / 2, u = C((t - p.t) / q), f = backOut(u), lift = 1 - EO(C((t - p.t - q * .55) / (q * .6)));
        tf(p.el, `translate(${((1 - f) * p.from[0] * 1.6).toFixed(1)}px,${((1 - f) * p.from[1] * 1.6).toFixed(1)}px) rotate(${(p.rot + (1 - f) * 9).toFixed(2)}deg) scale(${(1 + .06 * lift).toFixed(4)})`);
        if (p.shadow) p.el.style.filter = `drop-shadow(${(3 + 16 * lift).toFixed(1)}px ${(5 + 26 * lift).toFixed(1)}px ${(3 + 14 * lift).toFixed(1)}px rgba(40,30,15,${(.34 - .12 * lift).toFixed(2)})) drop-shadow(0 1px 1px rgba(40,30,15,.25))`;
      } else if (p.mode === 'place') {
        const u = C((ts - p.t) / .5), f = EO(u), lift = 1 - EO(C((ts - p.t - .3) / .25));
        const settle = u >= 1 ? 0 : Math.sin(u * Math.PI * 2) * (1 - u) * .8;
        tf(p.el, `translate(${((1 - f) * p.from[0]).toFixed(1)}px,${((1 - f) * p.from[1]).toFixed(1)}px) rotate(${(p.rot + (1 - f) * 5 + settle).toFixed(2)}deg) scale(${(1 + .035 * lift).toFixed(4)})`);
        if (p.shadow) p.el.style.filter = `drop-shadow(${(3 + 16 * lift).toFixed(1)}px ${(5 + 26 * lift).toFixed(1)}px ${(3 + 14 * lift).toFixed(1)}px rgba(40,30,15,${(.34 - .12 * lift).toFixed(2)})) drop-shadow(0 1px 1px rgba(40,30,15,.25))`;
      } else {
        const u = C((t - p.t) / (BT() ? .16 : .22));
        p.el.style.opacity = u.toFixed(3);
        tf(p.el, BT() && p.mode !== 'tape' ? `rotate(${p.rot}deg) scale(${(1.35 - .35 * backOut(u)).toFixed(4)})` : `rotate(${p.rot}deg) scale(${(1.06 - .06 * EO(u)).toFixed(4)})`);
        if (p.shadow && p.mode !== 'tape') p.el.style.filter = 'drop-shadow(2px 3px 3px rgba(40,30,15,.25))';
      }
    }
    for (const d of S.draws) { const p = C((t - d.t) / d.dur); d.el.style.strokeDashoffset = (1 - EO(p)).toFixed(4); d.el.style.visibility = p > 0 ? 'inherit' : 'hidden'; }
    for (const s of S.shows) {
      const u = C((t - s.t) / (BT() ? Math.min(s.d, .12) : s.d)); s.el.style.opacity = u.toFixed(3);
      if (BT() && !s.el.hasAttribute('transform')) { const v = C((t - s.t) / .22); s.el.style.transformBox = 'fill-box'; s.el.style.transformOrigin = '50% 50%'; s.el.style.transform = v >= 1 ? '' : `scale(${(.55 + .45 * backOut(v)).toFixed(4)})`; }
    }
    const bf = Math.floor(t * 8);   /* line boil on hand-drawn marks */
    S.boil.forEach((e, i) => { const a = Math.sin(bf * 12.9898 + i * 78.233) * 43758.5453; const j = (a - Math.floor(a)) - .5; e.setAttribute('transform', `translate(${(j * 1.6).toFixed(2)} ${(j * -1.2).toFixed(2)})`); });
    for (const fn of S.anims) fn(t, ts);
    let veil = 0;
    for (const p of S.puns) {   /* slam: 2.4x -> .92 -> 1 with a shake, out with a quick scale-up fade */
      const u = t - p.t, on = u >= 0 && u < p.dur; p.el.style.visibility = on ? 'visible' : 'hidden'; if (!on) continue;
      if (p.style === 'hold') {   /* cold open: full size from frame 0 (the feed decides in the first second), a beat bump, then off */
        const out = C((u - (p.dur - .2)) / .2), q = GB(), b = 1 + .04 * Math.exp(-((u % q)) / .09);
        tf(p.el, `translate(${p.x}px,${(p.y - 260 * EI(out)).toFixed(1)}px) translate(-50%,-50%) rotate(${p.rot}deg) scale(${(b * (1 + .5 * out)).toFixed(4)})`);
        p.el.style.opacity = (1 - out).toFixed(3); if (p.veil) veil = Math.max(veil, p.veil * (1 - out)); continue;
      }
      const ina = p.style === 'pop' ? 1.6 : 2.4, k = C(u / .14), sIn = u < .14 ? L(ina, .92, EO(k)) : L(.92, 1, EO(C((u - .14) / .1)));
      const out = C((u - (p.dur - .16)) / .16), sh = u < .22 ? Math.sin(u * 95) * 9 * (1 - u / .22) : 0;
      tf(p.el, `translate(${(p.x + sh).toFixed(1)}px,${p.y}px) translate(-50%,-50%) rotate(${p.rot}deg) scale(${(sIn * (1 + .3 * out)).toFixed(4)})`);
      p.el.style.opacity = (C(u / .05) * (1 - out)).toFixed(3);
    }
    $('veil').style.opacity = veil.toFixed(3);
    if (BT()) { const cut = S.scenes.find(s2 => s2.idx > 0 && t >= s2.t0 - .02 && t < s2.t0 + .12); $('flash').style.opacity = cut ? (.55 * (1 - C((t - cut.t0 + .02) / .14))).toFixed(3) : 0; }
    /* headline */
    const hd = def.head || ['', ''], key = S.scenes.indexOf(sc) + (t >= S.outroAt && S.def.outroHead ? 'o' : '');
    const H2 = t >= S.outroAt && S.def.outroHead ? S.def.outroHead : hd;
    if ($('h1').dataset.k !== key) {
      $('h1').dataset.k = key; $('h1').textContent = H2[0]; $('h2').innerHTML = H2[1];
      const u = $('h2').querySelector('u'), svg = $('ul');
      if (u) {   /* highlighter on the lower half of the keyword, laid under the ink (multiply) */
        const r = u.getBoundingClientRect(), b = $('hd').getBoundingClientRect(), hh = r.height, y = r.bottom - b.top - hh * .3;
        svg.innerHTML = `<path id="ulp" d="${wobble(r.left - b.left - 4, y + 2, r.right - b.left + 6, y - 2, 2.5, 14)}" fill="none" stroke="#FFD84A" stroke-width="${(hh * .42).toFixed(1)}" stroke-linecap="butt" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" opacity=".95"/>`;
      }
      else svg.innerHTML = '';
      $('hd').dataset.t0 = t >= S.outroAt && S.def.outroHead ? S.outroAt : sc.t0;
    }
    const h0 = +$('hd').dataset.t0, hend = t >= S.outroAt && S.def.outroHead ? S.T.D + 1 : sc.t1;
    if (BT()) [$('h1'), $('h2')].forEach((e, i) => { const u = C((t - h0 - .04 - i * .1) / .2), o = t > hend - .2 ? C((hend - t) / .2) : 1; e.style.opacity = (C(u * 3) * o).toFixed(3); tf(e, i ? `scale(${(1.7 - .7 * backOut(u)).toFixed(4)})` : `translateX(${((1 - EO(u)) * -80).toFixed(1)}px)`); });
    else [$('h1'), $('h2')].forEach((e, i) => { const p = EO(C((t - h0 - .12 - i * .14) / .45)), o = t > hend - .3 ? C((hend - t) / .3) : 1; e.style.opacity = (p * o).toFixed(3); tf(e, `translateY(${((1 - p) * 18).toFixed(1)}px)`); });
    const up = $('ulp'); if (up) { up.style.strokeDashoffset = (1 - EO(C((t - h0 - (BT() ? .25 : .65)) / (BT() ? .2 : .45)))).toFixed(3); up.style.opacity = (t > hend - .3 ? C((hend - t) / .3) : 1).toFixed(3); }
    /* subtitle */
    const ls = S.T.lines, li = ls.findIndex((l, i) => t >= l[0] - .05 && t < (ls[i + 1] ? ls[i + 1][0] - .05 : S.T.D));
    const st = li >= 0 && t < ls[li][1] + .5 ? S.def.subs[li] : '';
    if (BT()) {   /* each hand-broken line of the subtitle pops in when the voice reaches it; the newest one is marked */
      if ($('subt').dataset.k !== String(li) + st) {
        $('subt').dataset.k = String(li) + st;
        const parts = st ? st.split('\n') : [];
        $('subt').innerHTML = parts.map(x => `<span class="ck">${x}</span>`).join('');
        const n = parts.map(x => x.replace(/[、。「」？！\s]/g, '').length || 1), tot = n.reduce((a, b) => a + b, 0);
        let cum = 0; S.ck = parts.map((_, i) => { const at = ls[li][0] - .05 + (ls[li][1] - ls[li][0]) * cum / tot; cum += n[i]; return at; });
      }
      const cks = $('subt').querySelectorAll('.ck'), last = S.ck ? S.ck.filter(a => t >= a).length - 1 : -1;
      cks.forEach((c, i) => { const u = C((t - S.ck[i]) / .12); c.style.display = (u <= 0 || i < last - 1) ? 'none' : '';   /* only spoken lines, at most the last 2 on screen (no empty box waiting for later lines) */ c.style.transform = u >= 1 ? 'none' : `scale(${(1.25 - .25 * backOut(u)).toFixed(4)})`; c.classList.toggle('now', i === last); });
    } else if ($('subt').textContent !== st) $('subt').textContent = st;
    $('sub').style.opacity = st ? 1 : 0;
    $('foot').style.opacity = C((t - S.footAt) / .4);
  }

  function grain() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), im = g.createImageData(256, 256);
    for (let i = 0; i < im.data.length; i += 4) { const v = 96 + rnd() * 160; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); $('grain').style.backgroundImage = `url(${c.toDataURL()})`;
  }

  async function boot() {
    const def = S.def;
    $('stage').innerHTML = `<div id="desk" style="width:${def.desk[0] * AW}px;height:${def.desk[1] * AH}px"></div>
      <div id="hd"><div id="h1"></div><div id="h2"></div><svg id="ul" width="960" height="320" viewBox="0 0 960 320"></svg></div>
      <div id="sub"><span id="subt"></span></div><div id="foot"></div><div id="veil"></div><div id="pun"></div><div id="flash"></div><div id="grain"></div><div id="vig"></div>`;
    if (def.style === 'beat') $('stage').classList.add('beat');
    if (def.theme) $('stage').classList.add('th-' + def.theme);   /* format variations: kinetic / board / telop */
    if (def.deskColor) { $('desk').style.backgroundColor = def.deskColor; $('stage').style.background = def.deskColor; }
    if (def.paper) $('desk').style.backgroundImage = `radial-gradient(60% 40% at 30% 30%,rgba(255,255,255,.18),transparent 70%),radial-gradient(70% 50% at 80% 70%,rgba(120,90,50,.10),transparent 70%),url(${def.paper})`;
    $('desk').style.backgroundSize = `100% 100%,100% 100%,${AW}px ${AH}px`;
    S.T = await (await fetch(def.timing || 'timing.json', { cache: 'no-store' })).json();
    if (S.T.lines.length !== def.subs.length) throw new Error('timing/subs mismatch');
    S.scenes = sceneTimes();
    if (def.prepare) await def.prepare(H);
    S.outroAt = def.outro ? S.T.lines[S.T.lines.length - 1][1] + def.outro.after : 1e9;
    S.scenes.forEach((sc, i) => {
      if (i > 0 && BT()) { ev('swish', sc.t0 - .2, { gain: .9 }); ev('hit', sc.t0, { gain: .55 });   /* cuts sit on the global beat grid */ }
      else if (i > 0) { ev('whoosh', sc.t0 - .42, { gain: .75 }); }
      if (def.scenes[i].head && def.scenes[i].head[1].includes('<u>')) ev('marker', snap(sc.t0 + (BT() ? .25 : .65)), { dur: BT() ? .2 : .45, gain: .55 });
      def.scenes[i].build(makeScene(sc), H);
    });
    /* ids the engine looks up with $(): a scene element with the same id steals it (2026-12-13: hatch ids h1/h2 hid the headline) */
    for (const id of ['stage', 'desk', 'hd', 'h1', 'h2', 'ul', 'ulp', 'sub', 'subt', 'foot', 'veil', 'pun', 'flash', 'grain', 'vig'])
      if ($('desk').querySelector('#' + id)) console.error(`scene uses reserved id "${id}" (the engine's own element); rename it`);
    if (def.outro) ev('swell', S.outroAt - .6, { dur: 1.2, gain: .8 });
    if (def.hook != null) ev('boom', .2, { gain: .9 });
    if (BT()) ev('scratch', 0, { gain: .9 });
    $('foot').innerHTML = def.foot || '';
    S.footAt = def.outro ? S.outroAt + .3 : S.T.lines[S.T.lines.length - 1][0] + .6;
    S.boil = [...document.querySelectorAll('#desk .boil')];
    grain();
    await document.fonts.ready;
    await Promise.all([...document.images, ...document.querySelectorAll('image')].map(im => (im.complete || im.tagName === 'image') ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
    if (def.ready) await def.ready(H);
    S.events.sort((a, b) => a.t - b.t);
    window.__film = { seek, D: S.T.D, events: S.events, grid: S.scenes.map(s => ({ t0: s.t0, t1: s.t1, bars: s.bars, beats: s.beats, beat: s.beat, ...(def.style ? { style: def.style, bpm: def.bpm || 92 } : {}) })), missing: [...document.images].filter(i => !i.naturalWidth).map(i => i.src) };
  }
  window.DESK = { define(def) { S.def = def; boot().catch(e => { window.__initError = String(e.stack || e); }); }, H, C, EO, EI, L, rnd, $ };
})();
