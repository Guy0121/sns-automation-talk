// lab-paper — pattern C「紙のジオラマ」: a 2.5D paper-cut theater (6.0 s). Narration: vox-jam line 1 (film/phrases.json).
// Everything moving is a pure function of t, evaluated in S.frame (U.kf keyframes, springs, integrated rate tables).
STUDIO.define({
  phrases: 'phrases.json', bpm: 120,
  fonts: ['700 100px "Kaisei Decol"', '400 100px "Zen Antique Soft"', '600 100px "Klee One"'],
  build(S) {
    const { el, svg, kf, spring, bump, clamp, lerp } = U;
    const root = document.getElementById('root');
    const OX = 540, OY = 760, PERS = 1300, W = 1080, H = 1920;
    const C = {
      cream: '#F4E7CF', creamL: '#FBF4E6', kraft: '#C99E6B', kraftD: '#9E7646', terra: '#C65F3C', terraD: '#9A3F25',
      mustard: '#E2A63B', mustardD: '#B07A1E', teal: '#2F857F', tealD: '#1C5551', ink: '#1F2A44', night: '#26345A', nightD: '#131A2E',
      rose: '#E2806C', hair: '#4A2B20', skin: '#F6DCC0', pant: '#2B3658', sky: '#0F1630', peach: '#EFC29A', peachD: '#D59C72', glow: '#CFF2E8',
    };
    const TX = { p: U.tex(11), q: U.tex(23, { noise: 34, fibers: 220, fiberAlpha: .26 }), g1: U.tex(41, { blot: 10, noise: 20, fine: 40, fibers: 60 }), g2: U.tex(43, { blot: 10, noise: 20, fine: 40, fibers: 60 }), g3: U.tex(47, { blot: 10, noise: 20, fine: 40, fibers: 60 }) };
    const paper = (color, tx = 'p') => ({ background: `url(${TX[tx]}) 0 0/256px 256px, ${color}`, backgroundBlendMode: 'soft-light' });
    el('style', null, document.head, `.tx{mix-blend-mode:soft-light}#root *{box-sizing:border-box}`);
    svg(0, 0, root, `<defs>
      <pattern id="gr" patternUnits="userSpaceOnUse" width="256" height="256"><image href="${TX.p}" width="256" height="256"/></pattern>
      <pattern id="gr2" patternUnits="userSpaceOnUse" width="256" height="256"><image href="${TX.q}" width="256" height="256"/></pattern>
      <radialGradient id="faceGlow" cx=".5" cy="1.05" r=".9"><stop offset="0" stop-color="#DFFCF4" stop-opacity=".95"/><stop offset="1" stop-color="#DFFCF4" stop-opacity="0"/></radialGradient>
      <linearGradient id="flapG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B99363"/><stop offset=".55" stop-color="#E9D6B3"/><stop offset="1" stop-color="#F7EBD3"/></linearGradient>
    </defs>`, { width: '0px', height: '0px' });
    // paper piece: colour fill + texture overlay (soft-light) sharing one path
    const P = (d, fill, ex = '', tx = 'gr') => `<g ${ex}><path d="${d}" fill="${fill}"/><path class="tx" d="${d}" fill="url(#${tx})" opacity=".85"/></g>`;
    const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
    const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
    const rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
    const E = n => U.ease(n);

    // ================================================================ timing (snapped to the 120 BPM grid)
    const ph = S.L[0].phrases;
    const T = {
      phoneOn: .375, first: S.q(S.kw(0, 'いい人')), many: S.q(S.kw(0, '多すぎ')), over: S.q(ph[1].t0, 2), erab: S.q(S.kw(0, '選べない')),
      sore: S.q(S.kw(0, 'それ'), 8), lift: 3.9375, ana: S.q(S.kw(0, 'あなた'), 8), end: ph[3].t1,
    };
    T.tease = S.qUp(T.end + .03, 8); T.curl = T.tease + .3125; T.maru = 5.0;
    const SW = .025;   // swing of odd 16ths (bar 1 and the comfort section); sound.py uses the same rule
    const sw = t => { const k = Math.round(t / .125); return (Math.abs(t - k * .125) < 1e-6 && k % 2 === 1 && (t < T.over || t >= T.ana)) ? t + SW : t; };
    const births = [T.first, T.first + .25];
    for (let k = 0; k < 6; k++) births.push(sw(1.25 + k * .125));
    for (let k = 0; k < 13; k++) births.push(T.over + k * .0625);
    const FL = .42;
    const LT = [0, 1, 2, 3].map(i => T.ana + i * .0625).concat([0, 1, 2, 3, 4, 5].map(i => 4.5625 + i * .0625), [T.maru]);

    // ================================================================ rate tables
    const omega = t => (t < .95 ? 0 : t < T.over ? kf(t, [[.95, 0], [T.over, 1.5, 'power1.in']]) : t < T.sore ? kf(t, [[T.over, 1.5], [T.over + .2, 3.2, 'power2.out'], [T.erab, 3.6], [2.75, 6.0], [T.sore, 10.5, 'power2.in']]) : 0);
    const PHI = U.integral(omega, S.D);
    const spinRate = t => (t < T.over || t >= T.sore ? 0 : kf(t, [[T.over, 0], [T.erab, 5, 'power2.in'], [T.sore, 15, 'power1.in']]));
    const PSI = U.integral(spinRate, S.D);
    const moteRate = t => (t < T.over ? 1 : t < T.sore ? 2.4 : t < 3.9 ? 0 : t < T.ana ? kf(t, [[3.9, 0], [T.ana, .6]]) : .6);
    const MCLK = U.integral(moteRate, S.D);
    const overAmt = t => kf(t, [[T.over, 0], [T.sore - .02, 1, 'power1.in']]) * (t < T.sore ? 1 : 0);

    // ================================================================ camera + layers
    const camZ = t => kf(t, [[0, -24], [.5, 18, 'power2.out'], [T.first, 46, 'sine.inOut'], [T.first + .2, 104, 'power3.out'], [T.over, 196, 'sine.inOut'], [T.over + .22, 252, 'power3.out'], [T.erab, 256], [T.erab + .2, 300, 'power3.out'], [T.sore, 330, 'power1.in'], [T.sore + .18, 356, 'expo.out'], [3.9, 362, 'none'], [T.ana + .06, 64, 'power2.inOut'], [T.tease, 96, 'sine.out'], [T.tease + .25, 110, 'power2.out'], [6, 126, 'sine.inOut']]);
    const camDX = t => 10 * Math.sin(2 * Math.PI * t / 6 + .4) + kf(t, [[T.sore - .3, 0], [T.sore + .2, 34, 'power2.out'], [3.9, 34], [T.ana + .1, 0]]);
    const camDY = t => kf(t, [[0, 0], [.5, 0], [T.over, 14], [T.sore, 26], [3.9, 26], [T.ana + .1, -34, 'power2.inOut'], [T.tease, -34], [T.tease + .3, -18, 'power2.out']]) + 5 * Math.sin(2 * Math.PI * t / 3);
    const camR = t => .5 * Math.sin(2 * Math.PI * t / 6) + kf(t, [[T.erab - .01, 0], [T.erab + .2, -1.2, 'power2.out'], [T.sore, -1.6], [T.sore + .3, 0, 'power2.out']]);
    const shakeAmt = t => (t >= 2.7 && t < T.sore ? kf(t, [[2.7, 0], [T.sore, 7, 'power2.in']]) : 0);
    const cam = { s: 1 };
    const layers = {};
    const stageEl = el('div', { position: 'absolute', inset: '0px', overflow: 'hidden', ...paper('#1F4C4A', 'q') }, root);
    const inside = el('div', { position: 'absolute', inset: '0px', overflow: 'hidden' }, stageEl);
    function layer(name, d, parent = inside, persp = 0) {
      const L = el('div', { position: 'absolute', left: '0px', top: '0px', width: W + 'px', height: H + 'px', transformOrigin: `${OX}px ${OY}px` }, parent);
      if (persp) { L.style.perspective = persp + 'px'; L.style.perspectiveOrigin = `${OX}px 720px`; }
      const inner = el('div', { position: 'absolute', inset: '0px', transformOrigin: '540px 1185px' }, L);
      L.inner = inner; L.d = d; L.s = 1; L.tx = 0; L.ty = 0; L.r = 0;
      layers[name] = L;
      return L;
    }
    const proj = (L, x, y) => { const c = Math.cos(L.r), sn = Math.sin(L.r), ax = L.s * (x - OX), ay = L.s * (y - OY); return [OX + L.tx + c * ax - sn * ay, OY + L.ty + sn * ax + c * ay]; };
    const unproj = (L, X, Y) => { const c = Math.cos(L.r), sn = Math.sin(L.r), bx = X - OX - L.tx, by = Y - OY - L.ty; return [OX + (c * bx + sn * by) / L.s, OY + (-sn * bx + c * by) / L.s]; };

    // ---------------------------------------------------------------- L: box back + pages (night page turns away at 3.94 s, morning page underneath)
    const Lbox = layer('box', 760);
    svg(W, H, Lbox.inner, `<rect x="-200" y="0" width="1480" height="1500" fill="${C.nightD}"/>`);
    const Lpage = layer('page', 570, inside, 2600);
    Lpage.inner.style.transformStyle = 'preserve-3d';
    const pageBox = { x: 60, y: 168, w: 960, h: 1092 };
    const morning = el('div', { position: 'absolute', left: pageBox.x + 'px', top: pageBox.y + 'px', width: pageBox.w + 'px', height: pageBox.h + 'px' }, Lpage.inner);
    {
      let rays = '';
      const N = 28, cx = 480, cy = 330;
      for (let i = 0; i < N; i++) {
        const a0 = i / N * 2 * Math.PI, a1 = (i + 1) / N * 2 * Math.PI, R = 1400;
        rays += `<path d="M${cx} ${cy}L${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)}L${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)}Z" fill="${i % 2 ? '#F7E7C4' : '#F2D597'}"/>`;
      }
      const cloud = (x, y, s, c) => P(`M${x} ${y}h${150 * s}a${28 * s} ${28 * s} 0 0 0 -${20 * s} -${40 * s}a${36 * s} ${36 * s} 0 0 0 -${58 * s} -${22 * s}a${42 * s} ${42 * s} 0 0 0 -${66 * s} ${16 * s}a${30 * s} ${30 * s} 0 0 0 -${6 * s} ${46 * s}Z`, c);
      const ms = svg(pageBox.w, pageBox.h, morning, `
        <rect width="${pageBox.w}" height="${pageBox.h}" fill="#F6E8C9"/>
        <g class="rays" style="transform-origin:${cx}px ${cy}px">${rays}</g>
        <rect class="tx" width="${pageBox.w}" height="${pageBox.h}" fill="url(#gr2)" opacity=".9"/>
        ${P(circ(cx, cy, 128), C.mustard)}
        <circle cx="${cx}" cy="${cy}" r="104" fill="none" stroke="${C.terra}" stroke-width="7" stroke-dasharray="2 17" stroke-linecap="round"/>
        ${cloud(70, 640, 1.25, '#DE7F58')} ${cloud(700, 170, 1.05, '#DE7F58')} ${cloud(760, 720, .8, '#E9A27F')}
        <rect class="pshade" width="${pageBox.w}" height="${pageBox.h}" fill="#0B0F20" opacity="0"/>`);
      morning.rays = ms.querySelector('.rays'); morning.shade = ms.querySelector('.pshade');
    }
    const night = el('div', { position: 'absolute', left: pageBox.x + 'px', top: pageBox.y + 'px', width: pageBox.w + 'px', height: pageBox.h + 'px', transformOrigin: '0px 50%', transformStyle: 'preserve-3d' }, Lpage.inner);
    const nightFront = el('div', { position: 'absolute', inset: '0px', backfaceVisibility: 'hidden' }, night);
    const nightBack = el('div', { position: 'absolute', inset: '0px', backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', ...paper(C.kraft, 'q') }, night);
    {
      const r = S.rng(5);
      let wall = '';
      for (let y = 30, row = 0; y < pageBox.h; y += 86, row++) for (let x = (row % 2 ? 43 : 0) + 20; x < pageBox.w; x += 86) wall += `<path d="${U.star(x, y, 9, 3.2, 4, -90)}" fill="#35467A"/>`;
      let stars = '';
      for (let k = 0; k < 9; k++) { const x = 330 + r() * 300, y = 130 + r() * 300; stars += `<path class="twk" data-x="${x}" data-y="${y}" d="${U.star(x, y, 9 + r() * 6, 4, 5)}" fill="${C.mustard}"/>`; }
      const win = U.archPath(300, 92, 660, 470, 180);
      const ns = svg(pageBox.w, pageBox.h, nightFront, `
        <rect width="${pageBox.w}" height="${pageBox.h}" fill="${C.night}"/>${wall}
        <rect class="tx" width="${pageBox.w}" height="${pageBox.h}" fill="url(#gr2)" opacity=".9"/>
        <path d="${win}" fill="${C.sky}"/>
        <g><path d="${circ(560, 200, 56)}" fill="${C.creamL}"/><path d="${circ(538, 186, 50)}" fill="${C.sky}"/></g>
        ${stars}
        <path d="${win}" fill="none" stroke="${C.kraft}" stroke-width="20"/>
        <path d="M480 92V470M300 300H660" stroke="${C.kraft}" stroke-width="12"/>
        <path d="${win}" fill="none" stroke="${C.kraftD}" stroke-width="3" transform="translate(0 4)" opacity=".6"/>
        ${P(`M262 70 Q300 260 282 486 L342 486 Q330 300 352 70Z`, C.teal)}${P(`M698 70 Q660 260 678 486 L618 486 Q630 300 608 70Z`, C.teal)}
        ${P(U.scallops(250, 710, 62, 14, 1) + 'L710 40L250 40Z', C.tealD)}
        <path d="M244 52H716" stroke="${C.kraftD}" stroke-width="10" stroke-linecap="round"/>
        ${P(rr(110, 560, 120, 150, 8), C.kraft)}${P(rr(124, 574, 92, 122, 4), '#E9D9B8')}${P(U.heart(170, 632, 2.2), C.terra)}
        ${P(rr(752, 590, 108, 108, 54), C.kraft)}${P(circ(806, 644, 42), C.creamL)}<path d="M806 644V614M806 644L826 656" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" class="clock"/>
        <rect class="nshade" width="${pageBox.w}" height="${pageBox.h}" fill="#000" opacity="0"/>`);
      night.twk = [...ns.querySelectorAll('.twk')]; night.shade = ns.querySelector('.nshade'); night.clock = ns.querySelector('.clock');
      svg(pageBox.w, pageBox.h, nightBack, `<path d="${U.star(480, 540, 60, 26, 5)}" fill="${C.mustard}" opacity=".5"/>`);
    }

    // ---------------------------------------------------------------- L: big wall shadow of the puppet (cast by the phone, later by the morning light)
    const Lshadow = layer('shadow', 520);

    // ---------------------------------------------------------------- L: letters (pop-up hero type)
    const Lletters = layer('letters', 380);

    // ---------------------------------------------------------------- L: props (nightstand + lamp, plant, hanging stars)
    const Lprops = layer('props', 330, inside, 1600);
    const props = svg(W, H, Lprops.inner, `
      <g class="lampG">
        ${P(rr(112, 985, 170, 170, 10), C.terra)}<path d="M120 1050H274" stroke="${C.terraD}" stroke-width="4"/>${P(circ(197, 1020, 8), C.mustard)}${P(circ(197, 1090, 8), C.mustard)}
        ${P('M178 985L186 920H208L216 985Z', C.teal)}<rect x="193" y="880" width="8" height="45" fill="${C.kraftD}"/>
        <path class="shade" d="M140 900L168 820H226L254 900Z" fill="${C.mustard}"/><path class="tx" d="M140 900L168 820H226L254 900Z" fill="url(#gr)"/>
        <path d="M146 896H248" stroke="${C.mustardD}" stroke-width="5" stroke-dasharray="3 9" stroke-linecap="round"/>
      </g>
      <g class="plant">
        <g class="leaves">
          ${P('M872 1040C820 990 810 930 842 880C870 930 880 990 872 1040Z', C.teal)}
          ${P('M878 1040C900 970 940 940 980 936C966 990 930 1030 878 1040Z', C.tealD)}
          ${P('M866 1040C830 1010 790 1000 760 1010C780 1046 820 1056 866 1040Z', C.tealD)}
          ${P('M876 1040C880 960 900 900 930 862C944 920 920 990 876 1040Z', '#3C9A92')}
        </g>
        ${P('M812 1030H944L928 1150H828Z', C.terra)}${P('M804 1022H952V1048H804Z', C.terraD)}
      </g>`);
    props.shade = props.querySelector('.shade'); props.leaves = props.querySelector('.leaves');
    const hangStars = [[236, 214, 330, 26], [846, 214, 300, 22], [700, 214, 244, 16]].map(([x, y0, y1, R], i) => {
      const g = svg(W, H, Lprops.inner, `<g><line x1="${x}" y1="${y0 - 200}" x2="${x}" y2="${y1 - R}" stroke="${C.creamL}" stroke-width="1.6" opacity=".7"/>${P(U.star(x, y1, R, R * .45), i === 2 ? C.creamL : C.mustard)}</g>`);
      return { g: g.firstChild, x, y: y0 - 200, ph: i * 1.7 };
    });

    // ---------------------------------------------------------------- L: bed
    const Lbed = layer('bed', 160, inside, 1600);
    svg(W, H, Lbed.inner, `
      ${P('M322 1040V930C322 880 360 860 400 860H680C720 860 758 880 758 930V1040Z', C.kraft)}
      <path d="M352 1040V915M728 1040V915" stroke="${C.kraftD}" stroke-width="6"/>
      ${P(circ(337, 902, 16), C.kraftD)}${P(circ(743, 902, 16), C.kraftD)}
      ${P(rr(346, 960, 150, 64, 26), C.creamL, 'transform="rotate(-6 420 990)"')}
      ${P('M298 1032C298 1012 312 1004 340 1004H740C768 1004 782 1012 782 1032V1172C782 1184 774 1190 760 1190H320C306 1190 298 1184 298 1172Z', C.terra)}
      <path d="M298 1062H782M298 1118H782M394 1004V1190M490 1004V1190M586 1004V1190M682 1004V1190" stroke="${C.creamL}" stroke-width="2.5" stroke-dasharray="7 8" opacity=".75"/>
      ${P('M298 1032C298 1012 312 1004 340 1004H740C768 1004 782 1012 782 1032V1048H298Z', '#D9774F')}`);

    // ---------------------------------------------------------------- L: puppet (+ its wall-shadow clone)
    const Lpup = layer('pup', 0, inside, 1600);
    const SPI = U.spiral(2.4, 17);
    function puppet(parent, shadow) {
      const f = c => (shadow ? '#060914' : c);
      const Q = (d, c, ex = '') => (shadow ? `<path d="${d}" fill="#060914" ${ex}/>` : P(d, c, ex));
      const s = svg(600, 700, parent, `<g class="pup">
        <g class="legL">${Q('M266 468H294L292 572H264Z', C.pant)}${Q(ell(274, 578, 23, 12), C.terra)}</g>
        <g class="legR">${Q('M306 468H334L336 572H308Z', C.pant)}${Q(ell(326, 578, 23, 12), C.terra)}</g>
        <g class="body">
          ${Q('M228 322C228 306 250 298 300 298C350 298 372 306 372 322L384 470C386 486 372 492 356 492H244C228 492 214 486 216 470Z', C.mustard)}
          ${shadow ? '' : `<path d="M223 396H377L379 418H221Z" fill="${C.terra}" opacity=".9"/><path d="M222 440H378" stroke="${C.mustardD}" stroke-width="3" stroke-dasharray="6 7"/>`}
          ${Q('M258 300Q300 336 342 300Q300 318 258 300Z', C.teal)}
        </g>
        <g class="phone">
          <rect x="260" y="337" width="80" height="126" rx="12" fill="${f('#263046')}"/>
          ${shadow ? '' : `<g class="screen"><rect x="266" y="345" width="68" height="108" rx="7" fill="${C.glow}"/>
            <rect class="scard" x="276" y="355" width="48" height="62" rx="5" fill="#FFFFFF"/><circle cx="300" cy="378" r="12" fill="${C.peach}"/><path d="${U.heart(300, 438, 1.05)}" fill="${C.terra}"/></g>
            <rect class="screenOff" x="266" y="345" width="68" height="108" rx="7" fill="#151B2C" opacity="0"/>`}
        </g>
        <g class="armL"><line class="a0" stroke="${f(C.mustardD)}" stroke-width="34" stroke-linecap="round"/><line class="a1" stroke="${f(C.mustard)}" stroke-width="27" stroke-linecap="round"/><circle class="hand" r="15" fill="${f(C.skin)}"/></g>
        <g class="armR"><line class="a0" stroke="${f(C.mustardD)}" stroke-width="34" stroke-linecap="round"/><line class="a1" stroke="${f(C.mustard)}" stroke-width="27" stroke-linecap="round"/><circle class="hand" r="15" fill="${f(C.skin)}"/></g>
        ${shadow ? '' : `<circle cx="232" cy="330" r="6" fill="#C79A3A"/><circle cx="368" cy="330" r="6" fill="#C79A3A"/>`}
        <g class="head">
          ${Q('M206 236C204 160 250 128 300 128C350 128 396 160 394 236L392 282C392 292 380 296 372 290L360 270H240L228 290C220 296 208 292 208 282Z', C.hair)}
          ${Q(circ(300, 222, 80), C.skin)}
          ${shadow ? '' : `<circle class="faceGlow" cx="300" cy="222" r="80" fill="url(#faceGlow)" style="mix-blend-mode:screen" opacity="0"/>`}
          ${Q('M220 202C224 150 262 136 300 138C342 138 378 156 382 206C362 186 340 178 318 194C300 172 270 176 254 198C244 188 232 190 220 202Z', C.hair)}
          ${shadow ? '' : `<path d="M246 160Q290 140 340 156" stroke="#8A5A40" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>`}
          ${shadow ? '' : `
          <circle cx="257" cy="252" r="12" fill="${C.rose}" opacity=".55" class="cheek"/><circle cx="343" cy="252" r="12" fill="${C.rose}" opacity=".55" class="cheek"/>
          <g class="eDot">${[272, 328].map(x => `<g transform="translate(${x} 228)"><g class="lid"><ellipse rx="8" ry="11" fill="${C.ink}"/><circle cx="2.5" cy="-4" r="3" fill="#fff"/></g></g>`).join('')}</g>
          <g class="eSpi" opacity="0">${[272, 328].map(x => `<g transform="translate(${x} 228)"><path class="spi" d="${SPI}" fill="none" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round"/></g>`).join('')}</g>
          <g class="eHap" opacity="0">${[272, 328].map(x => `<path d="M${x - 13} 232Q${x} 216 ${x + 13} 232" fill="none" stroke="${C.ink}" stroke-width="5.5" stroke-linecap="round"/>`).join('')}</g>
          <path class="mS" d="M288 262Q300 272 312 262" fill="none" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round"/>
          <path class="mW" opacity="0" d="M282 266q4.5 -7 9 0t9 0t9 0t9 0" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
          <ellipse class="mO" opacity="0" cx="300" cy="266" rx="6" ry="8" fill="${C.terraD}"/>
          <path class="mB" opacity="0" d="M284 260Q300 284 316 260Z" fill="${C.terraD}"/>
          <circle cx="300" cy="300" r="6.5" fill="#C79A3A"/><circle cx="298" cy="298" r="2" fill="#F3D58C"/>`}
        </g></g>`, { left: '240px', top: '585px' });
      const q = c => s.querySelector('.' + c);
      const o = { s, pup: q('pup'), legL: q('legL'), legR: q('legR'), head: q('head'), phone: q('phone'), armL: q('armL'), armR: q('armR') };
      if (!shadow) Object.assign(o, { eDot: q('eDot'), eSpi: q('eSpi'), eHap: q('eHap'), spis: [...s.querySelectorAll('.spi')], lids: [...s.querySelectorAll('.lid')], mS: q('mS'), mW: q('mW'), mO: q('mO'), mB: q('mB'), screenOff: q('screenOff'), faceGlow: q('faceGlow'), scard: q('scard') });
      return o;
    }
    const pupShadow = puppet(Lshadow.inner, true);
    pupShadow.s.style.filter = 'blur(3px)';
    pupShadow.s.style.transformOrigin = '0 0';
    const pupA = puppet(Lpup.inner, false);

    // ---------------------------------------------------------------- L: mobile (hoops, threads, 21 profile cards) + paper motes
    const darkEl = el('div', { position: 'absolute', inset: '0px', pointerEvents: 'none', mixBlendMode: 'multiply' }, inside);
    const glowEl = el('div', { position: 'absolute', inset: '0px', mixBlendMode: 'overlay' }, inside);
    const Lmob = layer('mob', -40);
    const hoopBack = svg(W, H, Lmob.inner, '');
    const cardBox = el('div', { position: 'absolute', inset: '0px' }, Lmob.inner);
    const hoopFront = svg(W, H, Lmob.inner, '', { zIndex: 1200 });
    const TILT = .17;
    const TIERS = [
      { y: 232, R: 410, n: 8, dir: 1, mul: 1, L: [40, 84] },
      { y: 346, R: 330, n: 7, dir: -1, mul: 1.25, L: [28, 56] },
      { y: 452, R: 250, n: 6, dir: 1, mul: 1.6, L: [12, 26] },
    ];
    const hoopLand = [.625, .6875, .75];
    const hoopDrop = (k, t) => kf(t, [[hoopLand[k] - .2, -760], [hoopLand[k], 0, 'power2.in']]) + spring(t, hoopLand[k], -16, 3.2, .14);
    const mobLift = t => kf(t, [[T.lift, 0], [T.lift + .36, 1000, 'power2.in']]);
    const hoopEls = TIERS.map(() => ({
      back: (() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); hoopBack.appendChild(g); return g; })(),
      front: (() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); hoopFront.appendChild(g); return g; })(),
    }));
    const hub = document.createElementNS('http://www.w3.org/2000/svg', 'g'); hoopBack.insertBefore(hub, hoopBack.firstChild);
    const threadG = document.createElementNS('http://www.w3.org/2000/svg', 'g'); hoopBack.appendChild(threadG);

    const CW = 134, CH = 175;
    const cards = [];
    {
      const r = S.rng(77);
      const skins = ['#F6DCC0', '#E9B790', '#C98E64', '#F3CFA9'], hairs = ['#2E2A3A', '#5A3A2A', C.terraD, '#3A2E2A', C.mustardD, '#7A4A2A'];
      const bands = [C.terra, C.teal, C.mustard, C.rose, C.tealD], bgs = ['#F6D9A8', '#BFE0D6', '#F2C3B3', '#D8D3EE', '#E8E0C4'], shirts = [C.teal, C.terra, C.mustard, C.ink, '#8A6FB0', C.rose];
      const HAIR = [
        'M40 66C38 44 46 34 56 34C66 34 74 44 72 66L70 58C66 48 46 48 42 58Z',                   // short
        'M38 80C34 46 44 32 56 32C68 32 78 46 74 80L70 66C68 50 44 50 42 66Z',                    // bob
        'M40 62C40 44 48 36 56 36C64 36 72 44 72 62C66 50 46 50 40 62ZM48 30a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z',   // bun
        'M36 96C30 52 42 32 56 32C70 32 82 52 76 96L70 96C72 70 66 50 56 50C46 50 40 70 42 96Z',  // long
        'M40 60a7 7 0 1 1 6 -14a8 8 0 1 1 12 -6a8 8 0 1 1 12 6a7 7 0 1 1 4 14C66 50 46 50 40 60Z',  // curly
      ];
      const pick = a => a[Math.floor(r() * a.length)];
      const face = (id, back) => {
        const sk = pick(skins), hc = pick(hairs);
        return `<svg width="${CW}" height="${CH}" viewBox="0 0 112 146" style="position:absolute;left:0;top:0">
            <rect width="112" height="22" fill="${back ? C.kraftD : pick(bands)}"/>
            <clipPath id="cp${id}"><circle cx="56" cy="64" r="31"/></clipPath>
            <circle cx="56" cy="64" r="33.5" fill="${back ? C.creamL : '#fff'}" opacity=".95"/>
            <g clip-path="url(#cp${id})"><rect x="20" y="30" width="72" height="70" fill="${pick(bgs)}"/>
              <ellipse cx="56" cy="100" rx="27" ry="19" fill="${pick(shirts)}"/><rect x="51" y="72" width="10" height="12" fill="${sk}"/>
              <circle cx="56" cy="62" r="14" fill="${sk}"/><path d="${pick(HAIR)}" fill="${hc}"/>
              <circle cx="51" cy="63" r="1.7" fill="${C.ink}"/><circle cx="61" cy="63" r="1.7" fill="${C.ink}"/><path d="M52 69Q56 72.5 60 69" stroke="${C.ink}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
              <circle cx="47" cy="67" r="2.6" fill="${C.rose}" opacity=".5"/><circle cx="65" cy="67" r="2.6" fill="${C.rose}" opacity=".5"/></g>
            <path d="${U.heart(30, 116, 1.1)}" fill="${C.terra}"/>
            <rect x="46" y="106" width="48" height="7" rx="3.5" fill="${back ? C.kraftD : C.kraft}"/><rect x="46" y="119" width="32" height="7" rx="3.5" fill="${C.kraft}" opacity=".55"/>
            <rect x="4" y="4" width="104" height="138" rx="7" fill="none" stroke="${back ? C.kraftD : C.kraft}" stroke-width="1.5" stroke-dasharray="3 4" opacity=".6"/>
          </svg>`;
      };
      let id = 0;
      TIERS.forEach((tier, ti) => {
        for (let i = 0; i < tier.n; i++) {
          const c = { tier: ti, a0: i / tier.n * 2 * Math.PI + ti * .7 + (r() - .5) * .3, L: lerp(tier.L[0], tier.L[1], r()), ph: r() * 6.28, yaw0: (r() - .5) * .4, flip: r() < .5 ? 1 : -1, spinDir: r() < .5 ? 1 : -1, id: id++ };
          const d = el('div', { position: 'absolute', left: '0px', top: '0px', width: CW + 'px', height: CH + 'px', transformOrigin: `${CW / 2}px 0px`, borderRadius: '12px', overflow: 'hidden' }, cardBox);
          const fc = el('div', { position: 'absolute', inset: '0px', ...paper(C.creamL) }, d, face('f' + c.id, false));
          const bk = el('div', { position: 'absolute', inset: '0px', ...paper('#E8D3AC', 'q'), display: 'none' }, d, face('b' + c.id, true));
          const sh = el('div', { position: 'absolute', inset: '0px', background: '#0D1228', opacity: 0 }, d);
          Object.assign(c, { d, fc, bk, sh });
          cards.push(c);
        }
      });
    }
    // geometry helpers
    function ringPt(c, t) {
      const tier = TIERS[c.tier], ang = c.a0 + tier.dir * tier.mul * PHI(Math.min(t, T.sore));
      const cz = Math.cos(ang), sx = Math.sin(ang);
      return { x: OX + tier.R * sx, y: tier.y + TILT * tier.R * cz - mobLift(t) + hoopDrop(c.tier, t), cz, ang, vx: tier.R * cz * tier.dir * tier.mul * omega(t) };
    }
    const preRoll = (c, t, rp) => 5 * Math.sin(2 * Math.PI * .7 * t + c.ph) - TIERS[c.tier].dir * Math.min(omega(t), 11) * 1.5 * rp.cz + overAmt(t) * 6 * Math.sin(2 * Math.PI * 7 * t + c.ph);
    const preYaw = (c, t) => c.yaw0 + .42 * Math.sin(1.3 * t + c.ph) + c.spinDir * PSI(t);
    function hangPose(c, t) {
      const rp = ringPt(c, t), tier = TIERS[c.tier];
      const k = 1 + .25 * rp.cz * tier.R / 410;
      let roll, yaw;
      if (t < T.sore) { roll = preRoll(c, t, rp); yaw = preYaw(c, t); }
      else {
        const u = t - T.sore, rp0 = ringPt(c, T.sore - 1e-4), r0 = preRoll(c, T.sore - 1e-4, rp0), y0 = preYaw(c, T.sore - 1e-4);
        const tgt = Math.round(y0 / (2 * Math.PI)) * 2 * Math.PI;
        roll = c === touched ? r0 * Math.exp(-u / .06) : r0 * Math.exp(-u / .32) * Math.cos(2 * Math.PI * 1.7 * u) + 3 * Math.sin(2 * Math.PI * .7 * t + c.ph) * clamp((u - .3) / .5);
        yaw = tgt + (y0 - tgt) * Math.exp(-u / .2) * Math.cos(2 * Math.PI * 1.3 * u);
      }
      const L = c.L * k, rad = roll * Math.PI / 180;
      return { x: rp.x + L * Math.sin(rad), y: rp.y + L * Math.cos(rad), rx: rp.x, ry: rp.y, k, roll, yaw, cz: rp.cz, vx: rp.vx };
    }
    // pick births: each new card goes to the slot that will be front-most when it arrives
    {
      const free = cards.slice(), r = S.rng(91);
      births.forEach(b => {
        let best = null, bv = -9;
        for (const c of free) { const v = Math.cos(c.a0 + TIERS[c.tier].dir * TIERS[c.tier].mul * PHI(b + FL)) + (r() - .5) * .5 + (c.tier === 2 ? .15 : 0); if (v > bv) { bv = v; best = c; } }
        best.birth = b; free.splice(free.indexOf(best), 1);
      });
    }
    let touched = null;
    {
      let bd = 1e9;
      for (const c of cards) { const p = hangPose(c, T.sore - 1e-3); const dd = Math.hypot(p.x - 640, p.y + 88 * p.k - 560) - p.cz * 60; if (p.cz > .3 && dd < bd) { bd = dd; touched = c; } }
    }
    const motes = [];
    {
      const r = S.rng(31);
      for (let i = 0; i < 22; i++) {
        const kind = i % 3, col = [C.mustard, C.creamL, C.rose, C.teal][i % 4], s = 7 + r() * 9;
        const d = svg(40, 40, Lmob.inner, kind === 0 ? `<path d="${U.star(20, 20, s, s * .45)}" fill="${col}"/>` : kind === 1 ? `<rect x="${20 - s / 2}" y="${20 - s / 2}" width="${s}" height="${s}" fill="${col}"/>` : `<circle cx="20" cy="20" r="${s / 2}" fill="${col}"/>`, { transformOrigin: '20px 20px' });
        d.style.zIndex = 1100;
        motes.push({ d, x0: 140 + r() * 800, y0: 240 + r() * 880, sp: 30 + r() * 50, amp: 20 + r() * 40, ph: r() * 6.28, rs: (r() - .5) * 200 });
      }
    }

    // ---------------------------------------------------------------- inside light overlays (screen coords)
    const warmEl = el('div', { position: 'absolute', inset: '0px', mixBlendMode: 'soft-light', background: 'radial-gradient(circle 1100px at 160px 260px, rgba(255,214,140,.95), rgba(255,170,90,0))', opacity: 0 }, inside);
    const lampEl = el('div', { position: 'absolute', inset: '0px', mixBlendMode: 'screen', opacity: 0 }, inside);

    // ---------------------------------------------------------------- L: foreground (proscenium arch, curtains, apron, bushes) — outside the clip
    const Larch = layer('arch', -220, stageEl);
    {
      const o = U.archPath(92, 196, 988, 1226, 180);
      const outer = 'M-120 -120H1200V1460H-120Z';
      const op = (dx) => U.archPath(92 + dx, 196 + dx, 988 - dx, 1226 + 40, 180 - dx);
      const cur = (side) => {
        const m = side < 0 ? (x => x) : (x => 1080 - x);
        return `M${m(80)} 196C${m(170)} 196 ${m(232)} 210 ${m(250)} 236C${m(222)} 420 ${m(188)} 600 ${m(158)} 760C${m(196)} 900 ${m(226)} 1080 ${m(214)} 1226H${m(80)}Z`;
      };
      const folds = side => [120, 160, 196].map((x, i) => { const m = side < 0 ? x : 1080 - x; return `<path d="M${m} ${210 + i * 6}Q${side < 0 ? m + 30 - i * 14 : m - 30 + i * 14} 480 ${side < 0 ? m - 20 + i * 4 : m + 20 - i * 4} 760Q${side < 0 ? m + 10 : m - 10} 1000 ${m} 1222" stroke="#7E3019" stroke-width="3" fill="none" opacity=".45"/>`; }).join('');
      let dots = '';
      const archSvg = svg(W, H, Larch.inner, `
        <g class="curL">${P(cur(-1), '#A9472A')}${folds(-1)}${P('M130 752C150 730 196 730 206 760C196 790 150 792 130 770Z', C.mustard)}</g>
        <g class="curR">${P(cur(1), '#A9472A')}${folds(1)}${P('M950 752C930 730 884 730 874 760C884 790 930 792 950 770Z', C.mustard)}</g>
        ${P(U.scallops(200, 880, 262, 22, 1) + 'L880 180L200 180Z', '#B5512F')}
        <path d="${U.scallops(200, 880, 250, 22, 1)}" fill="none" stroke="${C.mustard}" stroke-width="4" stroke-dasharray="1 11" stroke-linecap="round" transform="translate(0 2)"/>
        <g style="filter:drop-shadow(0 10px 10px rgba(20,8,4,.5))">${P(outer + op(24), '#F1DFC0', 'fill-rule="evenodd"').replace(/<path /g, '<path fill-rule="evenodd" ')}</g>
        <g style="filter:drop-shadow(0 9px 9px rgba(20,8,4,.45))">${P(outer + op(12), C.mustard).replace(/<path /g, '<path fill-rule="evenodd" ')}</g>
        <g style="filter:drop-shadow(0 12px 14px rgba(20,8,4,.5))">${P(outer + op(0), C.terra).replace(/<path /g, '<path fill-rule="evenodd" ')}</g>
        <path d="${U.archPath(62, 166, 1018, 1300, 210)}" fill="none" stroke="${C.mustard}" stroke-width="9" stroke-dasharray="0 24" stroke-linecap="round"/>
        <g style="filter:drop-shadow(0 8px 8px rgba(20,8,4,.45))">
          ${P('M40 1214H1040V1290H40Z', C.kraft)}<path d="M40 1240H1040M40 1266H1040" stroke="${C.kraftD}" stroke-width="2.5" opacity=".7"/>
          ${P(U.scallops(40, 1040, 1288, 18, 1) + 'L1040 1280L40 1280Z', C.mustard)}
        </g>`);
      Larch.curL = archSvg.querySelector('.curL'); Larch.curR = archSvg.querySelector('.curR');
      // crest: moon / sun disc that flips at the comfort beat
      const crest = svg(200, 200, Larch.inner, `<g class="cr" style="transform-origin:100px 100px">
          <g class="moon">${P(circ(100, 100, 62), C.ink)}<path d="${circ(112, 92, 36)}" fill="${C.creamL}"/><path d="${circ(98, 82, 32)}" fill="${C.ink}"/><path d="${U.star(66, 120, 10, 4)}" fill="${C.mustard}"/></g>
          <g class="sun" opacity="0">${P(circ(100, 100, 62), C.mustard)}${[...Array(12)].map((_, i) => `<path d="M100 100L${100 + 58 * Math.cos(i * Math.PI / 6 - .1)} ${100 + 58 * Math.sin(i * Math.PI / 6 - .1)}L${100 + 58 * Math.cos(i * Math.PI / 6 + .1)} ${100 + 58 * Math.sin(i * Math.PI / 6 + .1)}Z" fill="#F4C766"/>`).join('')}${P(circ(100, 100, 30), C.terra)}</g>
          <circle cx="100" cy="100" r="62" fill="none" stroke="${C.mustard}" stroke-width="8"/></g>`, { left: '440px', top: '20px', filter: 'drop-shadow(0 8px 8px rgba(20,8,4,.45))' });
      Larch.crest = crest.querySelector('.cr'); Larch.moon = crest.querySelector('.moon'); Larch.sun = crest.querySelector('.sun');
    }
    const Lfore = layer('fore', -330, stageEl);
    const bushL = svg(W, H, Lfore.inner, `
      ${P('M40 1290C30 1190 80 1130 140 1150C160 1090 240 1086 266 1140C306 1120 350 1160 340 1210C380 1220 392 1270 372 1290Z', C.tealD)}
      ${P('M60 1290C64 1220 110 1190 160 1206C190 1160 250 1170 262 1214C300 1210 320 1250 306 1290Z', C.teal)}
      ${P('M1040 1290C1050 1190 1000 1120 940 1142C916 1090 840 1090 818 1140C780 1130 740 1170 752 1214C716 1226 704 1270 724 1290Z', C.tealD)}
      ${P('M1020 1290C1016 1224 970 1196 922 1212C896 1170 836 1176 824 1220C788 1216 770 1252 784 1290Z', C.teal)}
      ${P(U.star(196, 1178, 15, 6), C.mustard)}${P(U.star(890, 1166, 13, 5), C.creamL)}`, { filter: 'drop-shadow(0 -6px 10px rgba(8,10,20,.45))' });
    const foreStars = [[150, 248, 20], [944, 300, 17]].map(([x, y, R], i) => {
      const g = svg(W, H, Lfore.inner, `<g><line x1="${x}" y1="${y - 300}" x2="${x}" y2="${y - R}" stroke="${C.creamL}" stroke-width="2"/>${P(U.star(x, y, R, R * .45), C.mustard)}</g>`, { filter: 'blur(1.2px) drop-shadow(0 8px 8px rgba(8,10,20,.45))' });
      return { g: g.firstChild, x, y: y - 300, ph: i * 2.1 };
    });
    // frame-wide night dim (over the arch; the hand and the type stay out of it)
    const dimEl = el('div', { position: 'absolute', inset: '0px', background: '#0A0E20', pointerEvents: 'none' }, stageEl);

    // ---------------------------------------------------------------- hero letters 「あなたの／せいじゃない。」 (pop-up pieces on hinges)
    const letters = [];
    {
      const r = S.rng(13);
      const rows = [{ text: 'あなたの', y: 372, size: 120, col: C.ink, adv: 140 }, { text: 'せいじゃない。', y: 542, size: 126, col: C.terra, adv: 128 }];
      let li = 0;
      rows.forEach(row => {
        const ws = [...row.text].map(ch => (ch === 'ゃ' ? .74 : ch === '。' ? .56 : 1));
        const tot = ws.reduce((a, b) => a + b, 0) * row.adv;
        let x = OX - tot / 2;
        [...row.text].forEach((ch, i) => {
          const w = ws[i] * row.adv, cx = x + w / 2; x += w;
          const sz = ch === 'ゃ' ? row.size * .86 : row.size, box = row.size * 1.3;
          const outer = el('div', { position: 'absolute', left: (cx - box / 2) + 'px', top: (row.y - box / 2) + 'px', width: box + 'px', height: box + 'px' }, Lletters.inner);
          const tab = el('div', { position: 'absolute', left: (box / 2 - 26) + 'px', top: (box * .86) + 'px', width: '52px', height: '16px', clipPath: 'polygon(14% 0,86% 0,100% 100%,0 100%)', ...paper(C.kraftD) }, outer);
          const inner = el('div', { position: 'absolute', inset: '0px', transformOrigin: `50% 86%` }, outer);
          const glyph = (extra) => el('div', Object.assign({ position: 'absolute', inset: '0px', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `700 ${sz}px "Kaisei Decol"`, lineHeight: '1', paddingBottom: ch === '。' ? '0px' : (sz * .02) + 'px' }, extra), inner, ch);
          glyph({ color: C.kraftD, WebkitTextStroke: `30px ${C.kraftD}`, transform: 'translate(0px,3px)' });
          glyph({ color: C.creamL, WebkitTextStroke: `25px ${C.creamL}` });
          glyph({ background: `url(${TX.p}) 0 0/256px 256px, ${ch === '。' ? C.ink : row.col}`, backgroundBlendMode: 'soft-light', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' });
          letters.push({ outer, inner, tab, t: LT[li], rot: (r() - .5) * 9, dy: (r() - .5) * 12, cx, cy: row.y, i: li });
          li++;
        });
      });
    }

    // ---------------------------------------------------------------- the reader's paper hand (screen space, in front of the arch)
    const handSvg = svg(W, H, root, `<g class="hand">
        <g transform="translate(6 8)" opacity=".35">${'<path d="M0 -18H150C170 -18 180 -30 200 -32L330 -40V60L200 60C170 60 160 40 150 18H0C-10 18 -18 10 -18 0C-18 -10 -10 -18 0 -18Z" fill="#0A0E20"/>'}</g>
        ${P('M280 -62H560V92H280Z', C.teal)}<path d="M300 -62V92M330 -62V92" stroke="${C.tealD}" stroke-width="3" opacity=".5"/>
        ${P('M262 -70H300V100H262Z', C.creamL)}
        ${P('M150 -40C190 -64 250 -66 270 -50V86C240 100 180 98 150 70Z', C.peachD, 'transform="translate(5 6)"')}
        ${P('M150 -40C190 -64 250 -66 270 -50V86C240 100 180 98 150 70Z', C.peach)}
        ${P('M0 -17H160V17H0C-10 17 -17 10 -17 0C-17 -10 -10 -17 0 -17Z', C.peach)}
        <path d="M60 -6Q66 0 60 6" stroke="${C.peachD}" stroke-width="3" fill="none"/>
        ${P(rr(126, 14, 70, 30, 15), C.peach)}${P(rr(132, 40, 66, 30, 15), C.peach)}${P(rr(140, 64, 60, 28, 14), C.peach)}
        <path d="M150 28H190M156 54H192M162 78H196" stroke="${C.peachD}" stroke-width="3" opacity=".8"/>
        ${P('M170 -30C190 -60 236 -70 262 -58C262 -40 230 -34 200 -26Z', C.peachD)}
        <path d="M-6 -6Q-2 -12 6 -10" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>
      </g>`, { filter: 'drop-shadow(0 14px 16px rgba(10,8,20,.45))' });
    const handG = handSvg.querySelector('.hand');
    const tapRing = svg(W, H, root, `<circle class="rg" r="10" fill="none" stroke="${C.creamL}" stroke-width="5" opacity="0"/><circle class="rg2" r="10" fill="none" stroke="${C.mustard}" stroke-width="3" opacity="0"/>`);
    const rg = tapRing.querySelector('.rg'), rg2 = tapRing.querySelector('.rg2');

    // ---------------------------------------------------------------- caption strip (storybook text label) + tease tag
    const capY = 1410, capH = 204, capW = 920;
    const capWrap = el('div', { position: 'absolute', left: (OX - capW / 2) + 'px', top: (capY - capH / 2) + 'px', width: capW + 'px', height: capH + 'px', perspective: '900px' }, root);
    const cap = el('div', { position: 'absolute', inset: '0px', transformOrigin: '50% 100%' }, capWrap);
    {
      const r = S.rng(3);
      const dk = U.deckle(6, 6, capW - 12, capH - 12, 3.2, 14, r);
      svg(capW, capH, cap, `<g style="filter:drop-shadow(0 10px 10px rgba(5,20,20,.45))">${P(dk, '#FBF3E2', '', 'gr2')}</g>
        <path d="${U.deckle(26, 22, capW - 52, capH - 44, 1.2, 20, r)}" fill="none" stroke="${C.kraft}" stroke-width="2" stroke-dasharray="2 8" opacity=".7"/>
        ${P(U.deckle(-30, -14, 130, 40, 2.4, 10, r), 'rgba(226,166,59,.72)', 'transform="rotate(-32 35 6)"')}
        ${P(U.deckle(capW - 100, -14, 130, 40, 2.4, 10, r), 'rgba(226,166,59,.72)', `transform="rotate(28 ${capW - 35} 6)"`)}`);
    }
    const capText = el('div', { position: 'absolute', inset: '0px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }, cap);
    const CAP = [
      { lines: ['アプリにいい人が', '多すぎて、'], t: [.35, T.many - .03], end: T.over - .08, hi: '多すぎて', size: 74 },
      { lines: ['だれも選べない。'], t: [T.over], end: T.sore - .1, hi: '選べない', size: 82, shake: true },
      { lines: ['それ、'], t: [T.sore], end: 4.12, size: 112 },
    ];
    const capChars = [];
    CAP.forEach((pg, pi) => {
      const box = el('div', { position: 'absolute', inset: '0px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px' }, capText);
      const r = S.rng(100 + pi);
      pg.lines.forEach((ln, li) => {
        const row = el('div', { display: 'flex', font: `400 ${pg.size}px "Zen Antique Soft"`, lineHeight: '1.18', color: C.ink, letterSpacing: '.02em' }, box);
        const hiAt = pg.hi ? ln.indexOf(pg.hi) : -1;
        [...ln].forEach((ch, i) => {
          const hi = hiAt >= 0 && i >= hiAt && i < hiAt + pg.hi.length;
          const sp = el('span', { display: 'inline-block', color: hi ? C.terraD : C.ink, transformOrigin: '50% 70%', opacity: 0 }, row, ch);
          capChars.push({ sp, t0: pg.t[li] + i * .024, t1: pg.end + i * .004, rot: (r() - .5) * 7, rin: (r() - .5) * 30, hi, shake: pg.shake && hi, ph: r() * 6.28 });
        });
      });
    });
    // tag
    const tagW = 900, tagH = 196;
    const tagWrap = el('div', { position: 'absolute', left: (OX - tagW / 2) + 'px', top: (capY - tagH / 2) + 'px', width: tagW + 'px', height: tagH + 'px', transformOrigin: '60px 50%', opacity: 0 }, root);
    {
      const r = S.rng(19);
      svg(tagW, tagH, tagWrap, `
        <path class="string" fill="none" stroke="${C.terraD}" stroke-width="5" stroke-linecap="round"/>
        <g style="filter:drop-shadow(0 12px 12px rgba(5,20,20,.5))">${P(`M70 6H${tagW - 8}V${tagH - 6}H70L8 ${tagH / 2}Z`, '#E9B65C', '', 'gr2')}</g>
        <path d="M84 20H${tagW - 22}V${tagH - 20}H84L28 ${tagH / 2}Z" fill="none" stroke="${C.creamL}" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>
        <circle cx="44" cy="${tagH / 2}" r="13" fill="${C.creamL}"/><circle cx="44" cy="${tagH / 2}" r="7.5" fill="#1F4C4A"/>`);
    }
    const tagString = tagWrap.querySelector('.string');
    const tagText = el('div', { position: 'absolute', left: '128px', right: '20px', top: '0px', bottom: '0px', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `600 76px "Klee One"`, color: C.ink, lineHeight: '1', letterSpacing: '-.03em' }, tagWrap);
    const tagChars = [...'じゃあ、なにのせい？'].map((ch, i) => {
      const q = ch === '？';
      const sp = el('span', { display: 'inline-block', color: q ? C.terraD : C.ink, fontSize: q ? '94px' : '76px', transformOrigin: '50% 80%', WebkitTextStroke: q ? '1.5px ' + C.terraD : '1px ' + C.ink }, tagText, ch);
      return { sp, t0: T.tease + .06 + i * .028, q };
    });

    // ---------------------------------------------------------------- page curl (top-right corner of the whole page) + grain/vignette
    const curl = svg(W, H, root, `
      <path class="under" fill="${C.nightD}"/>
      <g class="peek"><path d="${U.star(1010, 70, 22, 9)}" fill="${C.mustard}"/><text x="960" y="120" font-family="Kaisei Decol" font-weight="700" font-size="86" fill="${C.mustard}">？</text></g>
      <path class="cshadow" fill="#0A0E20" opacity=".4" style="filter:blur(10px)"/>
      <path class="flap" fill="url(#flapG)"/><path class="flapTx tx" fill="url(#gr)"/>`);
    const cUnder = curl.querySelector('.under'), cPeek = curl.querySelector('.peek'), cShadow = curl.querySelector('.cshadow'), cFlap = curl.querySelector('.flap'), cFlapTx = curl.querySelector('.flapTx');
    const peekClip = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath'); peekClip.id = 'peekClip';
    const peekPath = document.createElementNS('http://www.w3.org/2000/svg', 'path'); peekClip.appendChild(peekPath); curl.insertBefore(peekClip, curl.firstChild);
    cPeek.setAttribute('clip-path', 'url(#peekClip)');
    const grainEl = el('div', { position: 'absolute', inset: '0px', mixBlendMode: 'soft-light', opacity: .38, pointerEvents: 'none' }, root);
    el('div', { position: 'absolute', inset: '0px', pointerEvents: 'none', background: 'radial-gradient(120% 80% at 50% 42%, rgba(0,0,0,0) 55%, rgba(8,6,16,.42) 100%)' }, root);

    // ================================================================ per-frame state
    const phoneOn = t => (t < T.phoneOn ? 0 : t < T.sore ? clamp(kf(t, [[T.phoneOn, .4], [T.phoneOn + .12, 1, 'power2.out']]) + .22 * overAmt(t) * Math.sin(2 * Math.PI * 12 * t)) : kf(t, [[T.sore, .1], [T.sore + .12, 0]]));
    const morn = t => kf(t, [[T.lift, 0], [T.ana + .04, 1, 'power1.inOut']]);
    const lampOn = t => (t < T.ana ? 0 : 1 - .5 * Math.exp(-(t - T.ana) / .05));
    const popUp = (t, t0) => kf(t, [[t0, 86], [t0 + .2, -7, 'power2.in'], [t0 + .36, 0, 'power2.out']]);
    const kick = t => births.reduce((a, b) => a + bump(t, b, 1, .07), 0);   // phone recoil per card

    function poseAt(t) {
      const ov = overAmt(t), mo = morn(t);
      const o = {};
      o.wob = 1.8 * Math.sin(2 * Math.PI * .9 * t) + ov * 4 * Math.sin(2 * Math.PI * 6.5 * t) + (t >= T.sore ? spring(t, T.sore, 3, 2.2, .25) : 0) + kf(t, [[T.ana, 0], [T.ana + .3, -2]]) + (t > T.tease ? spring(t, T.tease + .05, 3, 2, .3) : 0);
      const sw2 = t < T.sore ? 1.1 + 2 * ov : t < T.ana ? .5 : 1.7;
      const amp = t < T.sore ? 9 + 6 * ov : t < T.ana ? 3 : 13;
      o.legL = amp * Math.sin(2 * Math.PI * sw2 * t); o.legR = amp * Math.sin(2 * Math.PI * sw2 * t + 1.4);
      // head
      let hr = 0;
      if (t >= T.erab && t < T.sore) {
        const u = t - T.erab;
        hr = u < .34 ? 360 * E('power2.inOut')(u / .34) : 360 + 15 * Math.sin(2 * Math.PI * 8 * (u - .34)) * clamp((u - .34) / .15);
        hr -= u >= .34 ? 360 : 0;
      } else if (t >= T.sore && t < T.ana) {
        const u0 = T.sore - T.erab - .34, h0 = 15 * Math.sin(2 * Math.PI * 8 * u0);
        hr = h0 * Math.exp(-(t - T.sore) / .5) * (t < 3.6 ? 1 : Math.cos(2 * Math.PI * 1.6 * (t - 3.6))) + kf(t, [[T.sore + .05, 0], [T.sore + .3, 9, 'back.out(2)'], [3.9, 9], [T.ana, 0]]);
      } else if (t >= T.ana) hr = kf(t, [[T.ana, 0], [T.ana + .3, -7, 'back.out(2)'], [T.tease, -7], [T.tease + .3, 9, 'back.out(2.5)']]);
      else hr = 3 * Math.sin(2 * Math.PI * .8 * t) + spring(t, T.first, 6, 3, .2);
      o.head = hr;
      o.headY = (t >= T.ana ? kf(t, [[T.ana, 0], [T.ana + .3, -6]]) : 0) - 10 * Math.max(0, spring(t, T.maru, 1, 2.2, .12)) - 2 * Math.abs(Math.sin(2 * Math.PI * 1 * t)) * (t < T.over ? 1 : 0);
      // phone
      o.px = ov * 3 * Math.sin(2 * Math.PI * 11 * t);
      o.py = 3 * Math.sin(2 * Math.PI * 1.2 * t) + 7 * kick(t) + kf(t, [[T.ana - .05, 0], [T.ana + .25, 44, 'power2.inOut']]);
      o.pr = 2 * Math.sin(2 * Math.PI * .7 * t) + kf(t, [[T.ana - .05, 0], [T.ana + .25, -8, 'power2.inOut']]);
      // eyes / mouth
      o.eyes = t < T.erab + .12 ? 'dot' : t < 3.82 ? 'spi' : t < T.ana + .08 ? 'dot' : t < T.tease + .08 ? 'hap' : 'dot';
      o.spiRot = (t < T.sore ? t : T.sore) * 900 - (t > 3.6 ? (t - 3.6) * 1400 : 0);
      o.spiDraw = t < 3.62 ? 1 : kf(t, [[3.62, 1], [3.82, 0, 'power2.in']]);
      o.blink = Math.max(t > 3.8 && t < 3.96 ? 1 - Math.abs((t - 3.88) / .08) : 0, t > 1.62 && t < 1.74 ? 1 - Math.abs((t - 1.68) / .06) : 0, t > 5.6 && t < 5.72 ? 1 - Math.abs((t - 5.66) / .06) : 0);
      o.mouth = t < T.erab ? 'S' : t < T.sore ? 'W' : t < T.ana ? 'O' : t < T.tease + .08 ? 'B' : 'O';
      o.phoneOn = phoneOn(t); o.mo = mo;
      return o;
    }
    function applyPup(p, o, full) {
      p.pup.setAttribute('transform', `rotate(${o.wob.toFixed(2)} 300 492)`);
      p.legL.setAttribute('transform', `rotate(${o.legL.toFixed(2)} 280 476)`);
      p.legR.setAttribute('transform', `rotate(${o.legR.toFixed(2)} 320 476)`);
      p.head.setAttribute('transform', `translate(0 ${o.headY.toFixed(2)}) rotate(${o.head.toFixed(2)} 300 300)`);
      p.phone.setAttribute('transform', `translate(${o.px.toFixed(2)} ${o.py.toFixed(2)}) rotate(${o.pr.toFixed(2)} 300 400)`);
      const a = o.pr * Math.PI / 180, cx = 300 + o.px, cy = 400 + o.py;
      const hp = (dx, dy) => [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
      [[p.armL, 232, 330, hp(-40, 14)], [p.armR, 368, 330, hp(40, 14)]].forEach(([g, sx, sy, [hx, hy]]) => {
        for (const ln of g.querySelectorAll('line')) { ln.setAttribute('x1', sx); ln.setAttribute('y1', sy); ln.setAttribute('x2', hx.toFixed(1)); ln.setAttribute('y2', hy.toFixed(1)); }
        const h = g.querySelector('.hand'); h.setAttribute('cx', hx.toFixed(1)); h.setAttribute('cy', hy.toFixed(1));
      });
      if (!full) return;
      p.eDot.setAttribute('opacity', o.eyes === 'dot' ? 1 : 0);
      p.eSpi.setAttribute('opacity', o.eyes === 'spi' ? 1 : 0);
      p.eHap.setAttribute('opacity', o.eyes === 'hap' ? 1 : 0);
      p.spis.forEach((s, i) => { s.setAttribute('transform', `rotate(${(o.spiRot * (i ? 1 : 1)).toFixed(1)})`); s.style.strokeDasharray = '200'; s.style.strokeDashoffset = (200 * (1 - o.spiDraw)).toFixed(1); });
      p.lids.forEach(l => l.setAttribute('transform', `scale(1 ${(1 - .9 * o.blink).toFixed(3)})`));
      ['S', 'W', 'O', 'B'].forEach(m => p['m' + m].setAttribute('opacity', o.mouth === m ? 1 : 0));
      p.screenOff.setAttribute('opacity', (1 - o.phoneOn).toFixed(3));
      p.faceGlow.setAttribute('opacity', (o.phoneOn * .22 * (1 - o.mo)).toFixed(3));
    }

    // ---------------------------------------------------------------- sounds + music cues (picture and sound share these times)
    S.cue('open', 0); S.cue('over', T.over); S.cue('erab', T.erab); S.cue('sore', T.sore); S.cue('lift', T.lift); S.cue('ana', T.ana);
    LT.forEach((t, i) => S.cue('letter', t, { i })); S.cue('tease', T.tease); S.cue('curl', T.curl);
    [.125, .25, .375].forEach((t, i) => S.sfx('fold', t, { gain: 1 - i * .1, pitch: i * 2, pan: [-.4, .1, 0][i] }));
    hoopLand.forEach((t, i) => S.sfx('bead', t, { pitch: i * 3, gain: .7, pan: .1 * (i - 1) }));
    S.sfx('tiny_bell', T.phoneOn, { note: 'C7', gain: .55 });
    const PON = ['C5', 'F5', 'F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'F4', 'A4', 'G4', 'C5', 'A4', 'D5', 'C5', 'F5', 'D5', 'G5', 'F5', 'A5'];
    births.forEach((b, i) => { const c = cards.find(k => k.birth === b); S.sfx('pon', b, { note: PON[i], gain: i < 2 ? 1.15 : i < 9 ? .95 : .75, pan: clamp((hangPose(c, b + FL).x - 540) / 600, -.6, .6) }); });
    S.sfx('whirr', 1.0, { dur: +(T.sore - 1.0).toFixed(4), gain: 1 });
    S.sfx('flick', T.many - .03, { gain: .45 }); S.sfx('flick', T.over, { gain: .55 });
    S.sfx('zip', T.erab, { dur: .34, gain: .9 });
    S.sfx('tap', T.sore, { gain: 1 }); S.sfx('tiny_bell', T.sore, { note: 'A6', gain: .5, dur: 1.2 });
    S.sfx('rustle', T.sore + .05, { dur: .4, gain: .45 });
    S.sfx('unwind', 3.62, { dur: .2, gain: .5 }); S.sfx('blink', 3.88, { gain: .5 });
    S.sfx('rustle', T.lift, { dur: .36, gain: .7, rise: 1 });
    S.sfx('page_flip', T.ana, { dur: .32, gain: 1 });
    S.sfx('fold', 4.1875, { gain: .5, pitch: -3 });
    S.sfx('click', T.ana + .02, { gain: .6 });
    LT.forEach((t, i) => S.sfx('stand', t, { pitch: i, gain: i === 10 ? 1.1 : .8, pan: clamp((letters[i].cx - 540) / 600, -.5, .5) }));
    S.sfx('pon', T.tease, { note: 'F4', gain: 1.2 }); S.sfx('fold', T.tease + .02, { gain: .6, pitch: 3 });
    S.sfx('rustle', T.curl - .14, { dur: .72, gain: .75, rise: 1 });

    // ================================================================ the frame
    const curlA = t => kf(t, [[T.curl - .16, 0], [T.curl - .04, 34, 'power2.out'], [T.curl + .08, 26, 'sine.inOut'], [6, 330, 'power2.in']]);
    S.frame(t => {
      // ---- camera → every layer
      const z = camZ(t), sh = shakeAmt(t);
      const dx = camDX(t) + sh * (Math.sin(2 * Math.PI * 13 * t) + .6 * Math.sin(2 * Math.PI * 21 * t + 1)), dy = camDY(t) + sh * (Math.sin(2 * Math.PI * 17 * t + 2) + .6 * Math.sin(2 * Math.PI * 29 * t));
      const rot = camR(t) + sh * .08 * Math.sin(2 * Math.PI * 11 * t);
      for (const name in layers) {
        const L = layers[name];
        L.s = (PERS + L.d) / (PERS + L.d - z);
        const k = PERS / (PERS + L.d - z);
        L.tx = -dx * k; L.ty = -dy * k; L.r = rot * Math.PI / 180;
        L.style.transform = `translate(${L.tx.toFixed(2)}px,${L.ty.toFixed(2)}px) rotate(${rot.toFixed(3)}deg) scale(${L.s.toFixed(5)})`;
      }
      // interior clip = arch opening in screen space (+ a margin under the arch frame)
      {
        const A = layers.arch, [x0, y0] = proj(A, 92 - 20, 196 - 20), [x1, y1] = proj(A, 988 + 20, 1226 + 10);
        inside.style.clipPath = `inset(${y0.toFixed(1)}px ${(W - x1).toFixed(1)}px ${(H - y1).toFixed(1)}px ${x0.toFixed(1)}px round ${(200 * A.s).toFixed(0)}px ${(200 * A.s).toFixed(0)}px 0 0)`;
      }
      // ---- pop-up opening
      Lprops.inner.style.transform = `rotateX(${popUp(t, -.075).toFixed(2)}deg)`;
      Lbed.inner.style.transform = `rotateX(${popUp(t, .05).toFixed(2)}deg)`;
      const hop = Math.max(0, spring(t, T.maru - .03, 1, 2.1, .14));
      Lpup.inner.style.transform = `translateY(${(-22 * hop).toFixed(1)}px) rotateX(${popUp(t, .175).toFixed(2)}deg)`;
      // ---- light
      const o = poseAt(t), on = o.phoneOn, mo = o.mo;
      const [phX, phY] = proj(Lpup, 540 + o.px, 985 + o.py);
      const [wiX, wiY] = proj(Lpage, 540, 440), [hdX, hdY] = proj(Lpup, 540, 720);
      const lx = lerp(wiX, lerp(phX, hdX, .55), clamp(on * 1.4)), ly = lerp(wiY, lerp(phY, hdY, .55), clamp(on * 1.4));
      const cIn = on > .3 ? '#F2FAF7' : '#C9D0EA';
      darkEl.style.background = `radial-gradient(circle ${(760 + 160 * on).toFixed(0)}px at ${lx.toFixed(1)}px ${ly.toFixed(1)}px, ${cIn} 0%, #8E97C4 45%, #3E4675 100%)`;
      darkEl.style.opacity = (1 - mo).toFixed(3);
      glowEl.style.background = `radial-gradient(circle ${(340 + 60 * on).toFixed(0)}px at ${phX.toFixed(1)}px ${(phY - 60).toFixed(1)}px, rgba(205,240,255,.6), rgba(205,240,255,0))`;
      glowEl.style.opacity = (on * .7 * (1 - mo)).toFixed(3);
      warmEl.style.opacity = (mo * .85).toFixed(3);
      const lo = lampOn(t), [lpX, lpY] = proj(Lprops, 197, 880);
      lampEl.style.background = `radial-gradient(circle 300px at ${lpX.toFixed(1)}px ${lpY.toFixed(1)}px, rgba(255,205,120,.55), rgba(255,190,100,0))`;
      lampEl.style.opacity = lo.toFixed(3);
      props.shade.setAttribute('fill', lo > .5 ? '#FFD37A' : C.mustard);
      dimEl.style.opacity = ((1 - mo) * .2).toFixed(3);
      const shadowF = (x, y, g, a = .45) => {
        let ox, oy;
        if (mo < 1) { const vx = x - lx, vy = y - ly, d = Math.hypot(vx, vy) || 1; ox = vx / d * g * .07 * (.4 + on); oy = vy / d * g * .07 * (.4 + on); } else { ox = 0; oy = 0; }
        ox = lerp(ox, g * .045, mo); oy = lerp(oy, g * .07, mo);
        return `drop-shadow(${ox.toFixed(1)}px ${oy.toFixed(1)}px ${(4 + g * .035).toFixed(1)}px rgba(8,8,22,${a}))`;
      };
      Lprops.inner.style.filter = shadowF(540, 980, 200, .5);
      Lbed.inner.style.filter = shadowF(540, 1000, 150, .45);
      Lpup.inner.style.filter = shadowF(540, 900, 120, .4);
      // ---- pages: night page turns away; morning rays drift
      const flip = kf(t, [[T.lift - .1, 0], [T.lift + .02, 14, 'power2.out'], [T.ana, 180, 'power2.in']]);
      night.style.transform = `rotateY(${(-flip).toFixed(2)}deg)`;
      night.style.visibility = flip >= 179.9 ? 'hidden' : 'visible';
      night.shade.setAttribute('opacity', (clamp(flip / 90) * .5).toFixed(3));
      morning.shade.setAttribute('opacity', (flip < 179.9 ? .55 * (1 - E('power1.in')(flip / 180)) : 0).toFixed(3));
      morning.rays.style.transform = `rotate(${(t * 3).toFixed(2)}deg)`;
      night.twk.forEach((s, i) => { const sc = 1 + .25 * Math.sin(2 * Math.PI * 1.3 * t + i * 1.9); s.setAttribute('transform', `translate(${s.dataset.x} ${s.dataset.y}) scale(${sc.toFixed(3)}) translate(${-s.dataset.x} ${-s.dataset.y})`); });
      night.clock.setAttribute('transform', `rotate(${(Math.floor(t * 2) * 30).toFixed(0)} 806 644)`);
      // ---- puppet + its wall shadow
      applyPup(pupA, o, true);
      applyPup(pupShadow, o, false);
      {
        // night: projected from the phone onto the far wall (big, looming); morning: small offset down-right
        const lxB = 540 + o.px, lyB = 985 + o.py, m = 1 + .75 * clamp(on * 1.2);
        const tx = lerp(lxB * (1 - m), 30, mo), ty = lerp(lyB * (1 - m), 24, mo), mm = lerp(m, 1.03, mo);
        pupShadow.s.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${mm.toFixed(4)})`;
        pupShadow.s.style.left = '240px'; pupShadow.s.style.top = '585px';
        pupShadow.s.style.transformOrigin = '-240px -585px';
        pupShadow.s.style.opacity = (Math.max(on * .6, mo * .2) * (flip > 1 && flip < 179 ? .3 : 1)).toFixed(3);
        Lshadow.inner.style.transform = Lpup.inner.style.transform;
      }
      pupA.scard.setAttribute('fill', ['#FFFFFF', '#FFF2DA', '#E8FFF7'][Math.floor(kick(t) > .4 ? births.filter(b => b <= t).length % 3 : 0)]);
      // ---- props secondary motion
      props.leaves.setAttribute('transform', `rotate(${(2 * Math.sin(2 * Math.PI * .6 * t) + overAmt(t) * 4 * Math.sin(2 * Math.PI * 5 * t)).toFixed(2)} 878 1040)`);
      hangStars.forEach(s => s.g.setAttribute('transform', `rotate(${(5 * Math.sin(2 * Math.PI * .5 * t + s.ph) + overAmt(t) * 8 * Math.sin(2 * Math.PI * 4 * t + s.ph)).toFixed(2)} ${s.x} ${s.y})`));
      foreStars.forEach(s => s.g.setAttribute('transform', `rotate(${(4 * Math.sin(2 * Math.PI * .4 * t + s.ph)).toFixed(2)} ${s.x} ${s.y})`));
      // ---- curtains part for the comfort page (more room for the pop-up letters)
      {
        const cu = kf(t, [[T.lift - .05, 0], [T.ana + .05, 1, 'power3.inOut']]);
        Larch.curL.setAttribute('transform', `translate(${(-150 * cu).toFixed(1)} 0) scale(${(1 - .18 * cu).toFixed(3)} 1)`);
        Larch.curR.setAttribute('transform', `translate(${(1080 + 150 * cu).toFixed(1)} 0) scale(${(1 - .18 * cu).toFixed(3)} 1) translate(-1080 0)`);
      }
      // ---- crest flip moon -> sun
      const cf = kf(t, [[T.ana - .14, 0], [T.ana + .06, 180, 'power2.inOut']]);
      Larch.crest.style.transform = `scale(${Math.max(.02, Math.abs(Math.cos(cf * Math.PI / 180))).toFixed(3)},1)`;
      Larch.moon.setAttribute('opacity', cf < 90 ? 1 : 0); Larch.sun.setAttribute('opacity', cf < 90 ? 0 : 1);
      // ---- mobile: hub strings, hoops, threads, cards
      {
        const PH = PHI(Math.min(t, T.sore));
        let hb = '', thr = '';
        const lift = mobLift(t);
        TIERS.forEach((tier, k) => {
          const yy = tier.y - lift + hoopDrop(k, t), ry = TILT * tier.R, hy = yy - 70 - k * 4;
          const ang0 = tier.dir * tier.mul * PH;
          hb += `<line x1="540" y1="${(hy - 400).toFixed(1)}" x2="540" y2="${hy.toFixed(1)}" stroke="${C.creamL}" stroke-width="1.8" opacity=".75"/>`;
          for (let j = 0; j < 3; j++) { const a = ang0 + j * 2.094 + k; hb += `<line x1="540" y1="${hy.toFixed(1)}" x2="${(540 + tier.R * Math.sin(a)).toFixed(1)}" y2="${(yy + ry * Math.cos(a)).toFixed(1)}" stroke="${C.creamL}" stroke-width="1.4" opacity="${(.45 + .3 * Math.cos(a)).toFixed(2)}"/>`; }
          hb += `<circle cx="540" cy="${hy.toFixed(1)}" r="7" fill="${C.kraftD}"/>`;
          const arc = (sweep) => `M${540 - tier.R} ${yy.toFixed(1)}A${tier.R} ${ry} 0 0 ${sweep} ${540 + tier.R} ${yy.toFixed(1)}`;
          hoopEls[k].back.innerHTML = `<path d="${arc(1)}" fill="none" stroke="${C.kraftD}" stroke-width="9"/><path d="${arc(1)}" fill="none" stroke="${C.kraft}" stroke-width="5"/>`;
          hoopEls[k].front.innerHTML = `<path d="${arc(0)}" fill="none" stroke="${C.kraftD}" stroke-width="10"/><path d="${arc(0)}" fill="none" stroke="#D9B27C" stroke-width="6"/>`;
        });
        hub.innerHTML = hb;
        const [pX, pY] = unproj(Lmob, ...proj(Lpup, 540 + o.px, 937 + o.py));
        for (const c of cards) {
          const d = c.d;
          if (t < c.birth || t > T.lift + .4) { d.style.display = 'none'; continue; }
          d.style.display = 'block';
          let x, y, k, yaw, roll, rxd = 0, skew = 0, z, shade, origin = `${CW / 2}px 0px`;
          const hp = hangPose(c, t);
          const u = t - c.birth;
          if (u < .09) {
            x = pX; y = pY - CH * .5; k = .5; yaw = 0; roll = 0; rxd = 90 * (1 - E('back.out(1.6)')(u / .09)); z = 3000; origin = `${CW / 2}px ${CH}px`; shade = 0;
          } else if (u < FL) {
            const v = E('power2.inOut')((u - .09) / (FL - .09));
            const x0 = pX, y0 = pY - CH * .5, x1 = hp.x, y1 = hp.y, cxp = (x0 + x1) / 2 + (x1 > 540 ? -60 : 60), cyp = Math.min(y0, y1) - 140;
            x = (1 - v) * (1 - v) * x0 + 2 * v * (1 - v) * cxp + v * v * x1; y = (1 - v) * (1 - v) * y0 + 2 * v * (1 - v) * cyp + v * v * y1;
            k = lerp(.5, hp.k, v); yaw = hp.yaw + (1 - v) * 2 * Math.PI * c.flip; roll = (1 - v) * 20 * c.flip; z = 2000 + v * 100; shade = 0;
          } else {
            const b = spring(t, c.birth + FL, 12, 2.6, .16);
            x = hp.x; y = hp.y + b; k = hp.k; yaw = hp.yaw; roll = hp.roll; z = Math.round(1000 + hp.cz * 400 + c.tier * 3);
            skew = clamp(-hp.vx * .006, -20, 20);
            thr += `<line x1="${hp.rx.toFixed(1)}" y1="${hp.ry.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${C.creamL}" stroke-width="1.7" opacity="${(.55 + .3 * hp.cz).toFixed(2)}"/>`;
            shade = clamp(.06 + (1 - k) * 1.5, 0, .55) + .16 * (1 - mo) * (1 - on);
          }
          const cy = Math.cos(yaw), face = cy >= 0;
          const sx = Math.max(.03, Math.abs(cy));
          if (c === touched && t >= T.sore) { const pr = bump(t, T.sore, 1, .12); k *= 1 - .04 * pr; roll -= 6 * pr; }
          d.style.transformOrigin = origin;
          d.style.transform = `translate(${(x - CW / 2).toFixed(1)}px,${y.toFixed(1)}px) ${rxd ? `perspective(420px) rotateX(${rxd.toFixed(1)}deg) ` : ''}rotate(${roll.toFixed(2)}deg) skewX(${skew.toFixed(1)}deg) scale(${(k * sx).toFixed(4)},${k.toFixed(4)})`;
          if (origin !== `${CW / 2}px 0px`) d.style.transform = `translate(${(x - CW / 2).toFixed(1)}px,${(y - CH * .5).toFixed(1)}px) perspective(420px) rotateX(${rxd.toFixed(1)}deg) scale(${k.toFixed(3)})`;
          d.style.zIndex = z;
          c.fc.style.display = face ? 'block' : 'none'; c.bk.style.display = face ? 'none' : 'block';
          c.sh.style.opacity = (shade + (1 - sx) * .35).toFixed(3);
          const so = shadowF(x, y + 70, 90, .4).match(/-?[\d.]+px/g);
          d.style.boxShadow = `${so[0]} ${so[1]} ${so[2]} rgba(8,8,22,.38)`;
        }
        threadG.innerHTML = thr;
      }
      // ---- motes
      const mc = MCLK(t), swirl = overAmt(t);
      motes.forEach((m, i) => {
        let x = m.x0 + m.amp * Math.sin(.9 * mc + m.ph), y = m.y0 - ((m.sp * mc) % 900);
        if (y < 240) y += 900;
        const a = PHI(Math.min(t, T.sore)) * (i % 2 ? 1 : -1) * .6 + m.ph, rr2 = 200 + (i % 5) * 70;
        x = lerp(x, 540 + rr2 * Math.sin(a), swirl * .7); y = lerp(y, 620 + rr2 * .45 * Math.cos(a), swirl * .7);
        m.d.style.transform = `translate(${(x - 20).toFixed(1)}px,${(y - 20).toFixed(1)}px) rotate(${(m.rs * mc).toFixed(1)}deg)`;
        m.d.style.opacity = (t < .5 ? 0 : clamp((t - .5) / .4) * (t > T.lift && t < T.ana + .1 ? .4 : .9)).toFixed(2);
      });
      // ---- hand (reader's finger stops the mobile)
      {
        const hp = hangPose(touched, Math.max(t, T.sore));
        const [sx0, sy0] = proj(Lmob, hp.x + CW * .3 * hp.k, hp.y + CH * .3 * hp.k);
        const xo = kf(t, [[3.12, 560], [T.sore, 0, 'power3.out'], [T.lift, 0], [T.lift + .3, 620, 'power2.in']]) - 12 * bump(t, T.sore, 1, .1);
        const yo = kf(t, [[3.12, -300], [T.sore, 0, 'power3.out'], [T.lift, 0], [T.lift + .3, -340, 'power2.in']]) - 6 * bump(t, T.sore, 1, .1);
        const rr3 = 28 + kf(t, [[3.12, 10], [T.sore, 0, 'power3.out'], [T.lift, 0], [T.lift + .3, -6, 'power2.in']]);
        handG.setAttribute('transform', `translate(${(sx0 + xo).toFixed(1)} ${(sy0 + yo).toFixed(1)}) rotate(${rr3.toFixed(2)}) scale(1.5)`);
        handSvg.style.display = t > 3.1 && t < T.lift + .32 ? 'block' : 'none';
        const ru = t - T.sore;
        [rg, rg2].forEach((c, i) => {
          const u = ru - i * .06;
          c.setAttribute('cx', sx0.toFixed(1)); c.setAttribute('cy', sy0.toFixed(1));
          c.setAttribute('r', (14 + Math.max(0, u) * 260).toFixed(1));
          c.setAttribute('opacity', (u > 0 && u < .4 ? .8 * (1 - u / .4) : 0).toFixed(3));
        });
      }
      // ---- hero letters
      letters.forEach((L, i) => {
        const ti = L.t;
        if (t < ti - .09) { L.outer.style.visibility = 'hidden'; return; }
        L.outer.style.visibility = 'visible';
        const rx = kf(t, [[ti - .09, 88], [ti, 0, 'power2.in']]) + spring(t, ti, -22, 3.4, .1);
        const wave = t >= T.maru ? -10 * spring(t, T.maru + .02 + i * .03, 1, 2.4, .14) : 0;
        const idle = t > ti + .4 ? 2 * Math.sin(2 * Math.PI * .8 * t + i) : 0;
        const rz = L.rot * clamp((t - ti + .09) / .25) + idle;
        L.inner.style.transform = `translateY(${(L.dy + wave).toFixed(1)}px) rotate(${rz.toFixed(2)}deg) perspective(700px) rotateX(${rx.toFixed(2)}deg)`;
        const st = clamp(1 - Math.abs(rx) / 88);
        L.outer.style.filter = shadowF(L.cx, L.cy, 160 * st + 20, (.5 * st).toFixed(2));
        L.tab.style.opacity = clamp((t - ti + .09) / .05).toFixed(2);
      });
      // ---- caption strip
      {
        const fold = t < 2 ? kf(t, [[.12, 92], [.3, -8, 'power2.in'], [.42, 0, 'power2.out']]) : kf(t, [[4.12, 0], [4.3, 92, 'power2.in']]);
        cap.style.transform = `rotate(${(-.8 + .4 * Math.sin(2 * Math.PI * .5 * t)).toFixed(2)}deg) rotateX(${fold.toFixed(2)}deg)`;
        capWrap.style.visibility = fold > 89 ? 'hidden' : 'visible';
        capChars.forEach(ch => {
          if (t < ch.t0 || t > ch.t1 + .08) { ch.sp.style.opacity = 0; return; }
          const u = (t - ch.t0) / .2, e = E('back.out(2.6)')(clamp(u)), out = clamp((t - ch.t1) / .08);
          const shk = ch.shake ? overAmt(t) * 3 * Math.sin(2 * Math.PI * 9 * t + ch.ph) : 0;
          ch.sp.style.opacity = (clamp(u * 3) * (1 - out)).toFixed(3);
          ch.sp.style.transform = `translateY(${((1 - e) * -26 - out * 20 + shk).toFixed(1)}px) rotate(${(ch.rin * (1 - e) + ch.rot * .5 + shk * 1.5).toFixed(2)}deg) scale(${(1.6 - .6 * e).toFixed(3)})`;
        });
      }
      // ---- tag
      {
        const tu = t - T.tease;
        tagWrap.style.opacity = tu < 0 ? 0 : 1;
        const ty = kf(t, [[T.tease, 340], [T.tease + .26, 0, 'back.out(1.5)']]), rz = kf(t, [[T.tease, -16], [T.tease + .5, -2.5, 'elastic.out(1,0.45)']]) + (tu > .5 ? 1.2 * Math.sin(2 * Math.PI * .9 * (tu - .5)) : 0);
        const sc = kf(t, [[T.tease, .6], [T.tease + .22, 1, 'back.out(2)']]);
        tagWrap.style.transform = `translateY(${ty.toFixed(1)}px) rotate(${rz.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        const sway = 14 * Math.sin(2 * Math.PI * .9 * t);
        tagString.setAttribute('d', `M44 ${tagH / 2}C${20 + sway} ${tagH / 2 - 60} ${-80 + sway} ${-60} ${-160 + sway} ${-150}`);
        tagChars.forEach((c, i) => {
          const u = clamp((t - c.t0) / .22), e = E('back.out(3)')(u);
          c.sp.style.opacity = clamp(u * 4).toFixed(2);
          const wob = c.q && t > c.t0 + .2 ? 9 * Math.sin(2 * Math.PI * 2.2 * (t - c.t0)) * Math.exp(-(t - c.t0 - .2) / 1.2) + 4 * Math.sin(2 * Math.PI * 1.1 * t) : 0;
          c.sp.style.transform = `translateY(${((1 - e) * 30).toFixed(1)}px) scale(${(.4 + .6 * e).toFixed(3)}) rotate(${((1 - e) * (i % 2 ? 14 : -14) + wob).toFixed(2)}deg)`;
        });
      }
      // ---- page curl (top-right corner of the page turns: the next page is coming)
      {
        const a = curlA(t);
        if (a < .5) { curl.style.display = 'none'; } else {
          curl.style.display = 'block';
          const Ax = W - a, Ay = 0, Bx = W, By = a * 1.12;
          // reflect corner (W,0) across line A-B
          const dx2 = Bx - Ax, dy2 = By - Ay, L2 = dx2 * dx2 + dy2 * dy2, tt = ((W - Ax) * dx2 + (0 - Ay) * dy2) / L2;
          const fx = Ax + tt * dx2, fy = Ay + tt * dy2, Cx = 2 * fx - W, Cy = 2 * fy;
          const bend = a * .08;
          const flap = `M${Ax} ${Ay}Q${(Ax + Cx) / 2 - bend} ${(Ay + Cy) / 2 + bend * .3} ${Cx} ${Cy}Q${(Bx + Cx) / 2 - bend * .3} ${(By + Cy) / 2 + bend} ${Bx} ${By}Z`;
          cUnder.setAttribute('d', `M${Ax - 2} ${Ay - 2}L${W + 2} -2L${Bx + 2} ${By + 2}Z`);
          peekPath.setAttribute('d', `M${Ax} ${Ay}L${W} 0L${Bx} ${By}Z`);
          cShadow.setAttribute('d', flap); cShadow.setAttribute('transform', `translate(${-a * .06} ${a * .1})`);
          cFlap.setAttribute('d', flap); cFlapTx.setAttribute('d', flap);
          const ang = Math.atan2(Cy - fy, Cx - fx) * 180 / Math.PI;
          document.getElementById('flapG').setAttribute('gradientTransform', `rotate(${(ang + 0).toFixed(1)} .5 .5)`);
        }
      }
      // ---- stop-motion grain (12 fps)
      grainEl.style.background = `url(${[TX.g1, TX.g2, TX.g3][Math.floor(t * 12) % 3]}) ${(Math.floor(t * 12) * 37) % 256}px ${(Math.floor(t * 12) * 91) % 256}px/256px 256px`;
    });
  },
});
