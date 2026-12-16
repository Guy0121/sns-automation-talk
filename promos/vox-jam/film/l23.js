/* LINE 2 (the jam experiment) + LINE 3 (who stopped, who bought). SPEC §8.7-§8.9, §9 LINE 2-3. */
window.SCENES.push({
  name: 'l23', build(S, K, X) {
    const C = K.C, F = K.F, E = K.E;
    const L2 = 1, L3 = 2, t2 = X.on(L2), t3 = X.on(L3), tEnd = X.next(L3);
    const lay = X.lay('l23', 25), top = X.lay('l23top', 35);
    const TT = { x: 540, y: 930, rx: 400, ry: 140 };
    const pent = ['D5', 'F5', 'G5', 'A5', 'C6', 'D6', 'F6'];

    // ------------------------------------------------------------------ turntable (3/4-view disc, rotation φ in degrees)
    const disc = K.svg(1080, 1920, lay, '', { opacity: 0 });
    const g = K.el('g', {}, disc);
    K.el('ellipse', { cx: TT.x, cy: TT.y + 44, rx: TT.rx + 10, ry: TT.ry + 14, fill: 'rgba(7,10,28,.5)' }, g);
    K.el('path', { d: `M${TT.x - TT.rx} ${TT.y} v28 A${TT.rx} ${TT.ry} 0 0 0 ${TT.x + TT.rx} ${TT.y + 28} v-28 Z`, fill: C.shade, stroke: C.ink, 'stroke-width': 4 }, g);
    K.el('ellipse', { cx: TT.x, cy: TT.y, rx: TT.rx, ry: TT.ry, fill: C.cream, stroke: C.ink, 'stroke-width': 4 }, g);
    const halfL = K.el('path', { fill: C.lilac, 'fill-opacity': .22 }, g), halfR = K.el('path', { fill: C.mint, 'fill-opacity': .22 }, g);
    const stripes = K.el('g', { stroke: C.shade, 'stroke-opacity': .6, 'stroke-width': 2 }, g);
    const strokes = Array.from({ length: 24 }, () => K.el('line', {}, stripes));
    K.el('ellipse', { cx: TT.x, cy: TT.y, rx: TT.rx, ry: TT.ry, fill: 'none', stroke: C.ink, 'stroke-width': 4 }, g);
    const rimL = K.el('path', { fill: 'none', stroke: C.lilac, 'stroke-width': 6 }, g), rimR = K.el('path', { fill: 'none', stroke: C.mint, 'stroke-width': 6 }, g);
    const tt = { phi: 0 };
    const P = (a, r = 1) => [TT.x + r * TT.rx * Math.cos(a), TT.y + r * TT.ry * Math.sin(a)];
    const half = (a0, a1, r = 1) => { let d = ''; for (let k = 0; k <= 24; k++) { const a = a0 + (a1 - a0) * k / 24, [x, y] = P(a, r); d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return d; };
    S.frame(t => {
      if (t < t2 - .3 || t > tEnd + .1) return;
      const f = tt.phi * Math.PI / 180;
      halfL.setAttribute('d', half(Math.PI / 2 + f, 3 * Math.PI / 2 + f) + `L${TT.x} ${TT.y}Z`);
      halfR.setAttribute('d', half(-Math.PI / 2 + f, Math.PI / 2 + f) + `L${TT.x} ${TT.y}Z`);
      rimL.setAttribute('d', half(Math.PI / 2 + f, 3 * Math.PI / 2 + f, .97)); rimR.setAttribute('d', half(-Math.PI / 2 + f, Math.PI / 2 + f, .97));
      strokes.forEach((l, k) => { const a = k * Math.PI / 12 + f, [x1, y1] = P(a, .18), [x2, y2] = P(a, .92); l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2); });
    });
    // enters like the phone flipped into it, lands ON the L2 onset
    S.tl.set(disc, { opacity: 1 }, t2 - .22).fromTo(disc, { scaleX: 0, transformOrigin: '540px 930px' }, { scaleX: 1, duration: .22, ease: 'power2.out', immediateRender: false }, t2 - .22);
    S.tl.fromTo(disc, { scaleY: .82 }, { scaleY: 1, duration: .3, ease: E.squashLand, transformOrigin: '540px 960px', immediateRender: false }, t2);
    S.sfx('thud', t2, { gain: .6 }); S.cue('S2', t2);

    // sign 試食 hanging from two strings
    const sign = K.el('div', { style: { position: 'absolute', left: '430px', top: '520px', width: '220px', height: '90px', opacity: 0, transformOrigin: '110px -60px' } }, lay);
    K.svg(220, 90, sign, `<path d="M40 -70 V6 M180 -70 V6" stroke="${C.cream}" stroke-width="3"/>
      <rect x="2" y="2" width="216" height="86" rx="18" fill="${C.cream}" stroke="${C.ink}" stroke-width="4"/>
      <g clip-path="inset(0 round 18px)">${[0, 1, 2, 3, 4, 5].map(k => `<rect x="${8 + k * 36}" y="6" width="18" height="78" fill="${C.mint}" opacity=".35"/>`).join('')}</g>
      <text x="110" y="60" text-anchor="middle" font-family="M PLUS Rounded 1c" font-weight="800" font-size="44" fill="${C.ink}">試食</text>`);
    S.tl.set(sign, { opacity: 1 }, t2).fromTo(sign, { rotation: -30, y: -120 }, { rotation: 0, y: 0, duration: .9, ease: 'elastic.out(1,0.4)', immediateRender: false }, t2);
    S.sfx('whoosh', t2, { dur: .3, gain: .4 });

    // ------------------------------------------------------------------ jars on the disc (polar positions rotate with φ)
    const jarSvg = (w, col, lid) => {
      const h = w * 1.25;
      return `<ellipse cx="${w / 2}" cy="${h + 2}" rx="${w * .42}" ry="${w * .1}" fill="rgba(7,10,28,.4)"/>
        <rect x="${w * .1}" y="${h * .22}" width="${w * .8}" height="${h * .76}" rx="${w * .22}" fill="${C.cream}" fill-opacity=".35" stroke="${C.cream}" stroke-width="${Math.max(2.5, w / 16)}"/>
        <rect x="${w * .16}" y="${h * .38}" width="${w * .68}" height="${h * .56}" rx="${w * .16}" fill="${col}"/>
        <circle cx="${w / 2}" cy="${h * .64}" r="${w * .17}" fill="${C.cream}" stroke="${C.ink}" stroke-width="2"/><circle cx="${w / 2}" cy="${h * .64}" r="${w * .06}" fill="${col}"/>
        <rect x="${w * .12}" y="${h * .1}" width="${w * .76}" height="${h * .16}" rx="${w * .06}" fill="${lid}" stroke="${C.ink}" stroke-width="${Math.max(2.5, w / 18)}"/>
        <path d="M${w * .24} ${h * .32} v${h * .5}" stroke="#fff" stroke-opacity=".35" stroke-width="${w / 10}" stroke-linecap="round"/>
        <rect x="${w * .1}" y="${h * .22}" width="${w * .8}" height="${h * .76}" rx="${w * .22}" fill="none" stroke="${C.ink}" stroke-width="${Math.max(2, w / 22)}"/>`;
    };
    const jars = [];
    const rj = S.rng(24);
    const tK24 = S.q(S.kw(L2, '二十四'), 8), tK6 = S.q(S.kw(L2, '六'), 2), tCmp = S.kw(L2, '比べた');
    // 24 small jars on 3 arcs of the LEFT half; 6 big jars on 2 arcs of the RIGHT half
    for (let i = 0; i < 24; i++) {
      const ring = i % 3, rr = [.36, .6, .84][ring], ang = (110 + (i / 23) * 140 + (rj() - .5) * 6) * Math.PI / 180;
      const w = 60, h = holder(lay, w, w * 1.25 + 8, jarSvg(w, C.jams[i % 6], C.lilac));
      jars.push({ h, r: rr, a: ang, s: 1, t: S.q(tK24 + i * S.B / 8, 8), side: 'L' });
    }
    for (let i = 0; i < 6; i++) {
      const rr = i < 3 ? .5 : .78, ang = ((i % 3) - 1) * 38 * Math.PI / 180 + (i < 3 ? 0 : .3);
      const w = 100, h = holder(lay, w, w * 1.25 + 8, jarSvg(w, C.jams[(i * 2 + 1) % 6], C.mint));
      jars.push({ h, r: rr, a: ang, s: 1, t: S.q(tK6 + .25 + i * S.B / 2, 2), side: 'R' });
    }
    function holder(parent, w, hh, inner) { const d = K.holder(parent, 0, 0, w, hh, 'jar'); K.svg(w, hh, d.inner, inner); S.tl.set(d, { opacity: 0 }, 0); return d; }
    const jarXY = (j, t) => { const a = j.a + tt.phi * Math.PI / 180; return [TT.x + j.r * TT.rx * Math.cos(a), TT.y + j.r * TT.ry * Math.sin(a) - j.h.h * .42, (Math.sin(a) + 1) / 2]; };
    S.frame(t => {
      if (t < t2 || t > tEnd + .1) return;
      jars.forEach(j => { const [x, y, d] = jarXY(j, t); K.place(j.h, x, y, .85 + .15 * d, 0, 100 + Math.round(d * 100)); });
    });
    const plinkOrder = (() => { const o = Array.from({ length: 24 }, (_, i) => i); const r = S.rng(5); for (let i = 23; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [o[i], o[k]] = [o[k], o[i]]; } return o; })();
    jars.forEach((j, k) => {
      S.tl.set(j.h, { opacity: 1 }, j.t).fromTo(j.h.inner, { y: -60, scale: 0, rotation: (rj() - .5) * 60 }, { y: 0, scale: 1, rotation: (rj() - .5) * 8, duration: .3, ease: 'back.out(2.5)', immediateRender: false }, j.t);
      S.tl.fromTo(j.h.inner, { scaleY: .85, scaleX: 1.12 }, { scaleY: 1, scaleX: 1, duration: .3, ease: 'elastic.out(1,0.45)', immediateRender: false }, j.t + .3);
      const x = jarXY(j, j.t)[0];
      if (j.side === 'L') S.sfx('glass_plink', j.t, { note: pent[plinkOrder[k] % 7], gain: .6, pan: (x - 540) / 540 });
      else S.sfx('glass_plink', j.t, { note: ['A4', 'C5', 'D5', 'F5', 'G5', 'A5'][k - 24], variant: 'heavy', gain: .8, pan: (x - 540) / 540 });
    });

    // ------------------------------------------------------------------ odometers 24 / 6 + 種類 pills (world)
    const odo = (val, x, y, col) => {
      const wrap = K.el('div', { style: { position: 'absolute', left: x + 'px', top: y + 'px', transform: 'translate(-50%,-50%)', display: 'flex', alignItems: 'center', gap: '16px', opacity: 0 } }, top);
      const reels = [];
      for (const ch of String(val)) {
        const win = K.el('div', { style: { height: '158px', overflow: 'hidden', position: 'relative', padding: '0 4px' } }, wrap);
        const col_ = K.el('div', { style: { font: `400 150px/158px ${F.display}`, color: col, WebkitTextStroke: `8px ${C.ink}`, paintOrder: 'stroke fill', textShadow: `0 8px 0 ${C.abyss}`, textAlign: 'center' } }, win);
        for (let k = 0; k <= 9; k++) K.el('div', {}, col_, String(k));
        reels.push([col_, +ch]);
      }
      const pill = K.el('div', { style: { font: `800 44px ${F.round}`, color: C.ink, background: col, padding: '10px 22px', borderRadius: '40px', border: `4px solid ${C.ink}`, boxShadow: '0 8px 0 rgba(7,10,28,.55)', opacity: 0 } }, wrap, '種類');
      return { wrap, reels, pill };
    };
    const o24 = odo(24, 330, 655, C.lilac), o6 = odo(6, 780, 655, C.mint);
    const roll = (o, t) => {
      S.tl.set(o.wrap, { opacity: 1 }, t - .8);
      o.reels.forEach(([c, dg], k) => {
        const cyc = k === o.reels.length - 1 ? 2 : 0, steps = dg + 10 * cyc;
        S.tl.fromTo(c, { y: 0 }, { y: -(dg) * 158, duration: .8, ease: 'power3.out', immediateRender: false }, t - .8);
        for (let s = 0; s < Math.min(steps, 18); s++) S.sfx('tick', t - .8 + .8 * (1 - Math.pow(1 - s / Math.min(steps, 18), 1 / 3)), { gain: .4, pitch: s % 5 });
        S.tl.fromTo(c, { scaleY: .82 }, { scaleY: 1, duration: .35, ease: 'elastic.out(1,0.4)', immediateRender: false }, t);
      });
      S.sfx('thud', t, { gain: .5 }); S.sfx('lock_click', t + .2, { gain: .5 });
      S.tl.set(o.pill, { opacity: 1 }, t + .2).fromTo(o.pill, { scale: 1.6 }, { scale: 1, duration: .3, ease: 'back.out(3)', immediateRender: false }, t + .2);
    };
    roll(o24, S.q(tK24 + 1.0, 1)); roll(o6, S.q(tK6 + 1.1, 2));
    // after 比べた: counters shrink into labels above their halves
    const tSpin = S.q(tCmp, 2);
    const lbl = (txt, x, col) => K.el('div', { style: { position: 'absolute', left: x + 'px', top: '700px', transform: 'translate(-50%,-50%)', font: `800 40px ${F.round}`, color: C.ink, background: col, padding: '10px 24px', borderRadius: '36px', border: `4px solid ${C.ink}`, boxShadow: '0 8px 0 rgba(7,10,28,.55)', opacity: 0, whiteSpace: 'nowrap' } }, top, txt);
    const lb24 = lbl('24種類の日', 300, C.lilac), lb6 = lbl('6種類の日', 790, C.mint);
    S.tl.to([o24.wrap, o6.wrap], { scale: .35, y: 140, opacity: 0, duration: .3, ease: E.exit }, tSpin);
    [lb24, lb6].forEach((l, k) => S.tl.set(l, { opacity: 1 }, tSpin + .22).fromTo(l, { scale: 0 }, { scale: 1, duration: .3, ease: E.enterSmall, immediateRender: false }, tSpin + .22 + k * .06));
    S.sfx('flip_tag', tSpin + .2, { gain: .6 });
    // the disc spins a full turn (ends with 24 on the LEFT again), camera: left-half close-up -> pan right -> back to identity
    S.tl.fromTo(tt, { phi: 0 }, { phi: 360, duration: .9, ease: 'power3.inOut', immediateRender: false }, tSpin);
    S.sfx('whoosh', tSpin, { dur: .9, gain: .8, pan: -.4 });
    K.camTo(t2 + .05, { cx: 400, cy: 860, s: 1.3 }, .6, E.camSmall);
    K.camTo(tK6 - .1, { cx: 690, cy: 860, s: 1.22 }, .5, E.camSmall);
    K.camTo(tSpin, { cx: 540, cy: 860, s: 1 }, .8, E.camSmall);
    const tHop = S.qUp(tSpin + .95, 1 / 2);
    jars.forEach((j, k) => S.tl.fromTo(j.h.inner, { y: 0 }, { keyframes: [{ y: -22, duration: .12, ease: 'power2.out' }, { y: 0, duration: .2, ease: E.squashLand }] , immediateRender: false }, tHop + (k % 3) * .01));
    S.sfx('marimba_hit', tHop + .2, { note: 'A3', gain: .5 });
    K.source(S, 'Iyengar & Lepper (2000)', t2 + .5, tEnd - .2);
    X.hud.fill(1, X.end(L2));
    K.bubble(S, 'どっちが売れた？', tSpin + .35, S.kw(L3, '足を止めた') + .45, { icon: `<span style="display:inline-flex;gap:6px;margin-left:4px"><span style="width:18px;height:22px;border-radius:6px;background:${C.lilac};border:3px solid ${C.ink}"></span><span style="width:18px;height:22px;border-radius:6px;background:${C.mint};border:3px solid ${C.ink}"></span></span>` });

    // ================================================================== LINE 3
    S.cue('S3', t3);
    K.camTo(t3 - .45, { cy: 1120 }, .5, E.camSmall);      // tilt down to the walkway
    S.tl.to(sign, { opacity: 0, y: -80, duration: .3, ease: E.exit }, t3 - .45);
    // walkway pawns (world y 1150-1250), two lanes per side, walking along S-curves
    const pawnSvg = (col, ring) => `<ellipse cx="18" cy="56" rx="16" ry="4" fill="rgba(7,10,28,.35)"/>
      ${ring ? `<ellipse cx="18" cy="54" rx="13" ry="4.5" fill="none" stroke="${ring}" stroke-width="3"/>` : ''}
      <rect x="6" y="20" width="24" height="34" rx="12" fill="${col}" stroke="${C.ink}" stroke-width="2.5"/><circle cx="18" cy="13" r="11" fill="${col}" stroke="${C.ink}" stroke-width="2.5"/>`;
    const tStop = S.kw(L3, '足を止めた'), tOoi = S.q(S.kw(L3, '多かった'), 4), tDemo = S.q(S.kw(L3, 'でも'), 4), tKatta = S.kw(L3, '買った'), tTenth = S.q(S.kw(L3, '十分の一'), 4);
    const pw = [];
    const rp = S.rng(303);
    for (let side = 0; side < 2; side++) {
      for (let k = 0; k < 10; k++) {
        const stopper = side === 0 ? k < 6 : k < 4;
        const lane = k % 2, y = 1200 + lane * 70 + (rp() - .5) * 10;
        const x0 = side === 0 ? -80 - k * 70 : 1160 + k * 70, dir = side === 0 ? 1 : -1;
        const stopX = side === 0 ? 130 + k * 66 + (rp() - .5) * 16 : 900 - k * 66 + (rp() - .5) * 16;
        const h = K.holder(lay, x0, y, 36, 60, 'pawn');
        K.svg(36, 60, h.inner, pawnSvg(stopper ? C.cream : C.mist, stopper ? (side ? C.mint : C.lilac) : null));
        if (!stopper) h.inner.style.opacity = .5;
        S.tl.set(h, { opacity: 0 }, 0).set(h, { opacity: 1 }, t3 - .5);
        pw.push({ h, x0, y, dir, stopper, stopX, side, k, speed: 300 + rp() * 60, ph: rp() * 6.28 });
      }
    }
    const walkStart = t3 - .5;
    const tStopAt = p => tStop + (p.side ? .1 : 0) + p.k * S.B / 4;
    S.frame(t => {
      if (t < walkStart || t > tKatta + .2) return;
      pw.forEach(p => {
        let tw = t - walkStart;
        if (p.stopper) tw = Math.min(tw, Math.max(0, tStopAt(p) - walkStart));
        const freeze = t >= tDemo && t < tDemo + S.B;            // でも: stop-time for one beat
        if (freeze) tw = Math.min(tw, tDemo - walkStart);
        let x = p.x0 + p.dir * p.speed * tw;
        if (p.stopper) { const ts = tStopAt(p), te = freeze ? Math.min(t, tDemo) : t; x = p.stopX - p.dir * p.speed * Math.max(0, ts - te); }   // arrive exactly at stopX on the stop time
        const y = p.y + 8 * Math.sin(x / 90 + p.ph) - Math.abs(Math.sin(tw * 9 + p.ph)) * (p.stopper && x === p.stopX ? 0 : 3);
        K.place(p.h, x, y, 1.75, 0, 300 + Math.round(y));
      });
    });
    for (let t = S.qUp(walkStart, 2), k = 0; t < tKatta; t += S.B / 2, k++) if (!(t >= tDemo && t < tDemo + S.B)) S.sfx('step', t, { gain: .5, pan: k % 2 ? .3 : -.3 });
    // stoppers hop + 「！」
    pw.filter(p => p.stopper).forEach(p => {
      const ts = tStopAt(p);
      S.tl.fromTo(p.h.inner, { y: 0 }, { keyframes: [{ y: -18, duration: .12, ease: 'power2.out' }, { y: 0, duration: .18, ease: E.squashLand }], immediateRender: false }, ts);
      const ex = K.el('div', { style: { position: 'absolute', left: '18px', top: '-30px', transform: 'translate(-50%,-50%)', font: `400 30px ${F.display}`, color: C.yellow, WebkitTextStroke: `5px ${C.ink}`, paintOrder: 'stroke fill', opacity: 0 } }, p.h.inner, '！');
      S.tl.set(ex, { opacity: 1 }, ts + .05).fromTo(ex, { scale: 0 }, { scale: 1, duration: .25, ease: 'back.out(3)', immediateRender: false }, ts + .05).to(ex, { opacity: 0, duration: .2 }, tKatta);
      S.sfx('ping_stop', ts + .05, { note: p.side ? 'B6' : 'G6', gain: .55, pan: p.side ? .5 : -.5 });
    });
    // 「多い」 slams above the left cluster
    const ooi = K.word(top, '多い', { x: 330, y: 1080, size: 120, font: F.head, weight: 900 });
    K.slam(S, ooi, tOoi - .09, { x: 330, y: 1080, ring: false });
    K.marker(S, top, 330, 1150, 250, tOoi + .2);
    S.sfx('impact_small', tOoi, { gain: .8 });
    pw.filter(p => p.stopper && !p.side).forEach((p, k) => S.tl.fromTo(p.h.inner, { rotation: -6 }, { rotation: 6, duration: .06, yoyo: true, repeat: 3, ease: 'sine.inOut', immediateRender: false }, tOoi + .1 + k * .02).set(p.h.inner, { rotation: 0 }, tOoi + .4));
    // でも: stop-time, 「多い」 tilts and slides off, camera dips then pans down to the grids
    S.cue('stop', tDemo, { beats: 1 }); S.sfx('tick', tDemo, { gain: .7, reverse: 1 });
    S.tl.to(ooi, { rotation: 12, x: -260, opacity: 0, duration: .3, ease: E.exit }, tDemo + .05);
    S.tl.to(top.querySelectorAll('svg path[stroke="' + C.yellow + '"]'), { opacity: 0, duration: .2 }, tDemo + .05);
    K.camTo(tDemo, { dy: 30 }, .12, 'power4.out'); K.camTo(tDemo + .12, { dy: 0 }, .13, 'power2.out');
    K.camTo(tDemo + S.B, { cy: 1680 }, .55, E.camSmall);
    // the turntable stage leaves as the camera pans down to the grids
    S.tl.to([lb24, lb6, disc, sign, ...jars.map(j => j.h)], { opacity: 0, duration: .3, ease: 'power2.in' }, tDemo + S.B + .15);
    S.tl.to(pw.map(p => p.h), { opacity: 0, duration: .3 }, tDemo + S.B + .35);

    // ------------------------------------------------------------------ 100-dot grids (world y 1700)
    const G = [{ x: 300, y: 1720, col: C.lilac, label: '24種類の日' }, { x: 780, y: 1720, col: C.mint, label: '6種類の日' }];
    const grids = G.map((gg, side) => {
      const box = K.svg(10, 10, lay, '', { left: gg.x + 'px', top: gg.y + 'px', zIndex: 5 });
      const dots = [];
      for (let k = 0; k < 100; k++) {
        const cx = -135 + (k % 10) * 30, cy = -135 + Math.floor(k / 10) * 30;
        const d = K.el('g', { transform: `translate(${cx} ${cy})`, opacity: 0 }, box);
        const dot = K.el('circle', { r: 11, fill: C.cream, stroke: C.ink, 'stroke-width': 2 }, d);
        const bag = K.el('g', { opacity: 0 }, d, `<path d="M-6 -6 a6 6 0 0 1 12 0" fill="none" stroke="${C.ink}" stroke-width="2.5"/><rect x="-11" y="-5" width="22" height="17" rx="4" fill="${C.yellow}" stroke="${C.ink}" stroke-width="2.5"/>`);
        dots.push({ d, dot, bag, cx, cy });
      }
      const head = K.el('div', { style: { position: 'absolute', left: gg.x + 'px', top: (gg.y - 205) + 'px', transform: 'translate(-50%,-50%)', font: `800 36px ${F.round}`, color: C.ink, background: gg.col, padding: '8px 22px', borderRadius: '32px', border: `4px solid ${C.ink}`, whiteSpace: 'nowrap', opacity: 0 } }, top, gg.label);
      const sub = K.el('div', { style: { position: 'absolute', left: gg.x + 'px', top: (gg.y + 185) + 'px', transform: 'translate(-50%,-50%)', font: `800 30px ${F.round}`, color: C.mist, whiteSpace: 'nowrap', opacity: 0 } }, top, '足を止めた人を100人とすると');
      return { box, dots, head, sub, ...gg };
    });
    const tPour = S.q(tKatta - .45, 4);
    grids.forEach((gr, side) => {
      S.tl.set(gr.head, { opacity: 1 }, tPour).fromTo(gr.head, { scale: 0 }, { scale: 1, duration: .3, ease: E.enterSmall, immediateRender: false }, tPour);
      if (side === 0) S.tl.to(gr.sub, { opacity: .9, duration: .3 }, tPour + .2);
      gr.dots.forEach((o, k) => {
        const rr = Math.hypot(o.cx, o.cy), t = tPour + .05 + rr * .0022 + (Math.atan2(o.cy, o.cx) + Math.PI) * .01;
        S.tl.set(o.d, { opacity: 1 }, t).fromTo(o.dot, { scale: 0 }, { scale: 1, duration: .18, ease: 'back.out(2)', transformOrigin: '0 0', immediateRender: false }, t);
      });
      S.sfx('plinko_ping', tPour + .1, { note: side ? 'A5' : 'D5', gain: .35, pan: side ? .5 : -.5 });
    });
    // call and response on 8ths: left dot 1 / right row 1 / left dot 2 / right row 2 / left dot 3 / right row 3
    const tCR = S.qUp(tKatta + .25, 2);
    const flipToBag = (o, t) => { S.tl.to(o.dot, { scaleX: 0, duration: .11, ease: 'power2.in', transformOrigin: '0 0' }, t).set(o.dot, { opacity: 0 }, t + .11).set(o.bag, { opacity: 1 }, t + .11).fromTo(o.bag, { scaleX: 0 }, { scaleX: 1, duration: .11, ease: 'power2.out', immediateRender: false }, t + .11); };
    const leftPick = [44, 47, 52];
    leftPick.forEach((ix, k) => { const o = grids[0].dots[ix]; const ring = K.el('circle', { r: 18, fill: 'none', stroke: C.yellow, 'stroke-width': 4, opacity: 0 }, o.d); S.tl.set(ring, { opacity: 1 }, tCR + k * S.B + .2).fromTo(ring, { attr: { r: 30 } }, { attr: { r: 17 }, duration: .3, ease: 'back.out(2)', immediateRender: false }, tCR + k * S.B + .2); });
    for (let k = 0; k < 3; k++) {
      const tl_ = tCR + k * S.B, tr_ = tl_ + S.B / 2;
      flipToBag(grids[0].dots[leftPick[k]], tl_);
      S.sfx('marimba_hit', tl_ + .1, { note: ['A4', 'F4', 'D4'][k], gain: .7, pan: -.5 });
      for (let c = 0; c < 10; c++) flipToBag(grids[1].dots[k * 10 + c], tr_ + c * .012);
      S.sfx('glock_gliss', tr_ + .1, { root: ['D5', 'F5', 'A5'][k], gain: .55 + k * .1, pan: .5 });
    }
    // riser into the stamp, then the 10分の1 STAMP slams onto the left grid
    S.cue('riser', tTenth, { len: 4 * S.B });
    const stamp = K.el('div', { style: { position: 'absolute', left: '300px', top: '1905px', transform: 'translate(-50%,-50%) rotate(-8deg)', opacity: 0, zIndex: 20 } }, top);
    const sbox = K.el('div', { style: { padding: '6px 26px', border: `8px solid ${C.ink}`, borderRadius: '30px', background: 'rgba(13,19,48,.82)', boxShadow: `0 0 0 5px ${C.yellow}`, display: 'flex', alignItems: 'baseline', gap: '6px', whiteSpace: 'nowrap' } }, stamp);
    K.el('span', { style: { font: `400 120px/1 ${F.display}`, color: C.yellow, WebkitTextStroke: `8px ${C.ink}`, paintOrder: 'stroke fill', textShadow: `0 7px 0 ${C.yellowDeep}` } }, sbox, '10');
    K.el('span', { style: { font: `900 54px/1 ${F.head}`, color: C.cream, WebkitTextStroke: `6px ${C.ink}`, paintOrder: 'stroke fill' } }, sbox, '分の');
    K.el('span', { style: { font: `400 120px/1 ${F.display}`, color: C.yellow, WebkitTextStroke: `8px ${C.ink}`, paintOrder: 'stroke fill', textShadow: `0 7px 0 ${C.yellowDeep}` } }, sbox, '1');
    S.tl.set(stamp, { opacity: 1 }, tTenth - .22)
      .fromTo(stamp, { scale: 1.6, y: -60 }, { scale: 1.3, y: -40, duration: .1, ease: 'power2.out', immediateRender: false }, tTenth - .22)
      .to(stamp, { scale: 1, y: 0, duration: .12, ease: 'power4.in' }, tTenth - .12);
    K.ring(S, top, 300, 1905, tTenth, C.yellow); K.shake(tTenth, 10);
    S.tl.to(grids[0].sub, { opacity: 0, duration: .1 }, tTenth - .12);
    S.sfx('impact_boom', tTenth, { variant: 'stamp', gain: 1 }); S.sfx('glass_ding', tTenth + .08, { note: 'A5', gain: .6 });
    grids[0].dots.forEach(o => { const rr = Math.hypot(o.cx, o.cy); S.tl.fromTo(o.d, { scale: 1.25 }, { scale: 1, duration: .25, ease: 'power2.out', immediateRender: false }, tTenth + .02 + rr * .0008); });
    // HUD: q1 -> q2 with the first ✓; ring segment 3; bubble 恋でも同じ？
    const tQ2 = Math.max(tTenth + .5, X.end(L3) - .5);
    X.hud.flip('q1', 'q2', tQ2);
    const t1 = X.hud.texts.q2.querySelector('.t1');
    S.tl.set(t1, { opacity: 1 }, tQ2 + .35).fromTo(t1, { scale: 1.6 }, { scale: 1, duration: .28, ease: E.slam, immediateRender: false }, tQ2 + .35);
    S.sfx('lock_click', tQ2 + .35, { gain: .7, variant: 'heavy' });
    X.hud.fill(2, X.end(L3));
    K.bubble(S, '恋でも同じ？', Math.max(tQ2 + .2, X.end(L3) - .6), tEnd + .25, { icon: `<svg width="26" height="24" viewBox="-13 -12 26 24" style="margin-left:2px"><path d="M0 10 C-14 0 -8 -12 0 -4 C8 -12 14 0 0 10Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.5"/></svg>` });

    // ------------------------------------------------------------------ outgoing: grids spin, dots spiral to their centres; stamp scatters
    const tOut = tEnd - .5;
    grids.forEach(gr => {
      S.tl.to(gr.box, { rotation: 360, duration: .45, ease: 'power3.in' }, tOut);
      gr.dots.forEach(o => S.tl.to(o.d, { attr: { transform: 'translate(0 0)' }, scale: .3, duration: .45, ease: 'power3.in' }, tOut));
      S.tl.set(gr.box, { opacity: 0 }, tEnd - .04);
      S.tl.to([gr.head, gr.sub], { opacity: 0, duration: .2 }, tOut);
      S.tl.to(gr.box, { opacity: 0, duration: .15 }, tEnd - .32);
    });
    S.tl.to(stamp, { scale: .2, rotation: 40, opacity: 0, duration: .3, ease: E.exit }, tOut);
    S.sfx('whoosh', tOut, { dur: .45, gain: .7, reverse: 1 });
    // hide the stage of L2-L3
    S.tl.set([disc, sign, ...jars.map(j => j.h), ...pw.map(p => p.h)], { opacity: 0 }, tEnd);
    // hand-over: the L4 scene bursts cards from the grid centres; camera to identity at the L4 onset
    X.gridCentresWorld = G.map(gg => [gg.x, gg.y]);
    K.camTo(tEnd - .3, { cx: 540, cy: 860, s: 1, dy: 0 }, .3, E.camSmall);
  },
});
