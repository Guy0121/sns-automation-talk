/* LINE 6 (when it happens), LINE 7 (THE ANSWER), LINE 8 (payoff) + the loop tail back to frame 0.
   SPEC §8.13-§8.15, §9 LINE 6-8, §13. */
window.SCENES.push({
  name: 'l678', build(S, K, X) {
    const C = K.C, F = K.F, E = K.E;
    const L6 = 5, L7 = 6, L8 = 7, D = S.D;
    const lay = X.lay('l678', 40), txt = X.lay('l7txt', 70), blkLay = X.lay('blk', 58);
    const kimi = X.kimi;

    // ------------------------------------------------------------------ compass needle angle (deg) as a pure function of t
    const t6 = X.on(L6), tKura = S.kw(L6, '比べにくい'), tKonomi = S.kw(L6, '自分の好み'), tHakk = S.kw(L6, 'はっきり');
    const t7 = X.on(L7), tKazu = S.kw(L7, '数が'), tDeha = S.kw(L7, 'ではなく'), tNani = S.q(S.kw(L7, '何で選ぶか'), 4), tKime = S.kw(L7, '決まって'), tErab7 = S.kw(L7, '選べない');
    const t8 = X.on(L8), tHito = S.q(S.kw(L8, '一つだけ'), 4), tKao = S.q(S.kw(L8, '顔か'), 4), tYasa = S.q(S.kw(L8, '優しさか'), 4), tSore = S.kw(L8, 'それだけで'), e8 = X.end(L8);
    const tw1 = tKonomi + .1, tw2 = tw1 + .3, spin0 = tw2 + .3;
    const rate = t => {   // rev/s after the twitches
      if (t < spin0) return 0;
      if (t < spin0 + .8) { const u = (t - spin0) / .8; return 3 * u * u; }
      if (t < tKime) return 3;
      if (t < tKime + .4) return 3 + .5 * (t - tKime) / .4;
      if (t < tHito) return 3.5;
      return 0;
    };
    const FS = 240, N = Math.ceil(D * FS) + 2, acc = new Float64Array(N);
    for (let i = 1; i < N; i++) acc[i] = acc[i - 1] + rate((i - .5) / FS) * 360 / FS;
    const integ = t => { const x = Math.min(Math.max(t, 0) * FS, N - 1.001), i = Math.floor(x), f = x - i; return acc[i] * (1 - f) + acc[i + 1] * f; };
    const stopAng = Math.ceil(integ(tHito) / 360) * 360;     // stops dead pointing up (next full turn)
    const needleAng = t => {
      if (t < tw1) return 0;
      if (t < tw2) { const u = (t - tw1) / .3; return 40 * Math.sin(Math.PI * u); }
      if (t < spin0) { const u = (t - tw2) / .3; return -40 * Math.sin(Math.PI * u); }
      if (t < tHito) return integ(t);
      const u = Math.min(1, (t - tHito) / .12);                 // power4.out onto stopAng, 4° recoil
      const a0 = integ(tHito), e = 1 - Math.pow(1 - u, 4);
      return a0 + (stopAng - a0) * e + (t - tHito < .3 ? 4 * Math.sin(Math.PI * Math.min(1, (t - tHito - .12) / .18)) * (t > tHito + .12 ? 1 : 0) : 0);
    };
    S.frame(t => { if (t >= t6 - .5) kimi.needle.setAttribute('transform', `rotate(${(needleAng(t) % 360).toFixed(2)})`); });
    S.auto('compassRate', t => rate(t));
    for (let t = spin0, a = 0; t < tHito; t += 1 / 60) { const na = needleAng(t); while (na - a >= 15) { a += 15; S.sfx('ratchet', t, { gain: .5, rate: rate(t) }); } }

    // ================================================================== LINE 6
    // きみ returns (hop-land) with the chest compass
    S.tl.set(kimi.h, { opacity: 1 }, t6 - .3).set(kimi.h.inner, { x: 0 }, t6 - .3);
    S.tl.fromTo(kimi.h.inner, { y: -620 }, { y: 0, duration: .42, ease: E.squashLand, immediateRender: false }, t6 - .3);
    S.sfx('whoosh', t6 - .3, { dur: .35, gain: .5, pitch: -3 }); S.sfx('tuned_pop', t6 + .12, { note: 'D5', gain: .6 });
    S.tl.fromTo(kimi.compass, { opacity: 0, scale: 0, svgOrigin: '0 0' }, { opacity: 1, scale: 1, svgOrigin: '0 0', duration: .35, ease: E.enterSmall, immediateRender: false }, t6 + .2);
    S.sfx('lock_click', t6 + .25, { gain: .5 });
    K.source(S, 'Chernev ほか (2015)', t6 + .2, X.end(L6) + .2);

    // hexagon of 6 mini cards with attribute icons (yellow/mint), rotating 40°/s
    const HX = { x: 540, y: 720, r: 200 };
    const icons = [
      `<path d="M0 -13 L4 -4 L13 -4 L6 2 L9 12 L0 6 L-9 12 L-6 2 L-13 -4 L-4 -4Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="2"/>`,
      `<g fill="${C.mint}" stroke="${C.ink}" stroke-width="2"><circle cx="-4" cy="8" r="6"/><path d="M2 8 V-12 L12 -8 V-2 L2 -6" fill="none"/></g>`,
      `<rect x="-12" y="-10" width="24" height="20" rx="3" fill="${C.yellow}" stroke="${C.ink}" stroke-width="2"/><path d="M0 -10 V10" stroke="${C.ink}" stroke-width="2"/>`,
      `<path d="M-13 -2 H13 C12 10 -12 10 -13 -2Z" fill="${C.mint}" stroke="${C.ink}" stroke-width="2"/><path d="M-4 -6 C-2 -10 -6 -12 -4 -15 M4 -6 C6 -10 2 -12 4 -15" fill="none" stroke="${C.ink}" stroke-width="2"/>`,
      `<path d="M-13 2 L13 -8 L4 12 L1 4Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>`,
      `<g fill="${C.mint}" stroke="${C.ink}" stroke-width="2"><ellipse cx="0" cy="6" rx="8" ry="6"/><circle cx="-9" cy="-4" r="3.5"/><circle cx="-3" cy="-9" r="3.5"/><circle cx="3" cy="-9" r="3.5"/><circle cx="9" cy="-4" r="3.5"/></g>`,
    ];
    const hexCards = icons.map((ic, j) => {
      const c = K.card(S, lay, HX.x, HX.y, { seed: 520 + j * 11, scale: .72 });
      K.svg(10, 10, c.inner, `<circle cx="0" cy="0" r="22" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>${ic}`, { left: '96px', top: '28px' });
      S.tl.set(c, { opacity: 0 }, 0);
      return c;
    });
    const hexAng = t => (t - t6) * 40;
    const hexPos = (j, t) => { const a = (hexAng(t) + j * 60 - 90) * Math.PI / 180; return [HX.x + HX.r * Math.cos(a), HX.y + HX.r * Math.sin(a) * .92]; };
    hexCards.forEach((c, j) => {
      const tp = S.q(t6 + .15 + j * S.B / 4, 4);
      S.tl.set(c, { opacity: 1 }, tp).fromTo(c.inner, { scale: 0, rotation: -40 }, { scale: 1, rotation: 0, duration: .3, ease: E.enterSmall, immediateRender: false }, tp);
      S.sfx('tuned_pop', tp, { note: ['F5', 'G5', 'A5', 'C6', 'D6', 'F6'][j], gain: .55, pan: (hexPos(j, tp)[0] - 540) / 540 });
      K.glint(S, c, tp + .15);
    });
    const tHexOut = X.next(L6) - .7;
    S.frame(t => { if (t < t6 || t > X.next(L6) + .1) return; hexCards.forEach((c, j) => { const [x, y] = hexPos(j, t); K.place(c, x, y, .72, Math.sin((t - t6) * 2 + j) * 6, 30); }); });
    // 15 comparison lines (pairs), drawn one per 32nd, bowing with seeded sines into a knot
    const lines = K.svg(1080, 1920, lay, '', { zIndex: 20 });
    const pairs = []; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) pairs.push([a, b]);
    const rr = S.rng(66), wob = pairs.map(() => [rr() * 6.28, rr() * 6.28, .7 + rr() * .8]);
    const paths = pairs.map(() => { const p = K.el('path', { fill: 'none', stroke: C.cream, 'stroke-opacity': '.6', 'stroke-width': 3, 'stroke-linecap': 'round' }, lines); return p; });
    const tLine0 = S.q(tKura - .05, 8);
    pairs.forEach((_, j) => S.sfx('zip_line', tLine0 + j * S.B / 8, { n: j, gain: .5, pan: (j / 14 - .5) * .8 }));
    S.sfx('rubber_twang', tLine0 + 15 * S.B / 8 + .05, { gain: .7 });
    S.frame(t => {
      if (t < tLine0 || t > X.next(L6) + .1) { lines.style.opacity = 0; return; }
      lines.style.opacity = t > tHexOut ? Math.max(0, 1 - (t - tHexOut) / .3) : (t > tKonomi ? .5 : 1);
      pairs.forEach(([a, b], j) => {
        const p = Math.min(1, Math.max(0, (t - (tLine0 + j * S.B / 8)) / .08));
        const [x1, y1] = hexPos(a, t), [x2, y2] = hexPos(b, t);
        const w = wob[j], cx = HX.x + 40 * Math.sin(t * w[2] * 2 + w[0]), cy = HX.y + 40 * Math.sin(t * w[2] * 1.6 + w[1]);
        const len = (Math.hypot(cx - x1, cy - y1) + Math.hypot(x2 - cx, y2 - cy)) * 1.05;
        paths[j].setAttribute('d', `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
        paths[j].setAttribute('stroke-dasharray', `${(len * p).toFixed(1)} ${len.toFixed(1)}`);
      });
    });
    // 「？」 pin in the knot
    const qpin = K.word(lay, '？', { x: HX.x, y: HX.y, size: 72, fill: C.yellow });
    qpin.style.zIndex = 40;
    const tQ = tLine0 + 15 * S.B / 8 + .05;
    S.tl.set(qpin, { opacity: 1 }, tQ).fromTo(qpin, { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: .3, ease: 'back.out(2.4)', immediateRender: false }, tQ);
    S.sfx('tuned_pop', tQ, { note: 'E6', gain: .6 });
    // tag 比べにくい (slam, shake 4)
    const mkTag = (text, x, y, size) => {
      const d = K.el('div', { style: { position: 'absolute', left: x + 'px', top: y + 'px', transform: 'translate(-50%,-50%)', zIndex: 45, opacity: 0, textAlign: 'center',
        font: `800 ${size}px/1.2 ${F.round}`, color: C.ink, background: C.cream, padding: '14px 34px', borderRadius: '42px', border: `4px solid ${C.yellow}`, boxShadow: `0 0 0 4px ${C.ink}, 0 10px 0 rgba(7,10,28,.55)`, whiteSpace: 'nowrap' } }, lay, text.replace('／', '<br>'));
      return d;
    };
    const tag1 = mkTag('比べにくい', 540, 420, 52), tTag1 = S.q(S.kwEnd(L6, '比べにくい') - .15, 4);
    S.tl.set(tag1, { opacity: 1 }, tTag1).fromTo(tag1, { scale: 1.8, rotation: -6 }, { scale: 1, rotation: -3, duration: .28, ease: E.slam, immediateRender: false }, tTag1);
    K.shake(tTag1 + .08, 4); S.sfx('impact_small', tTag1 + .08, { gain: .8 });
    // 自分の好み: hexagon dims, spotlight on きみ, needle twitch then spin, spiral eyes, sweat drop
    S.tl.to([...hexCards, qpin, tag1], { opacity: .5, duration: .3, ease: 'power2.out' }, tKonomi);
    const spot = K.el('div', { style: { position: 'absolute', left: '280px', top: '880px', width: '520px', height: '520px', borderRadius: '260px', background: 'radial-gradient(closest-side, rgba(246,240,228,.16), rgba(246,240,228,0))', opacity: 0, zIndex: 50 } }, lay);
    S.tl.to(spot, { opacity: 1, duration: .35 }, tKonomi);
    kimi.dizzy(spin0, tNani);
    kimi.mouth_(spin0, 'wavy');
    const sweat = K.svg(10, 10, kimi.h.inner, `<path d="M0 -12 C6 -2 8 4 0 9 C-8 4 -6 -2 0 -12Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.5"/>`, { left: '198px', top: '84px', opacity: 0 });
    S.tl.set(sweat, { opacity: 1 }, spin0 + .2).fromTo(sweat, { y: -10, scale: 0 }, { y: 0, scale: 1, duration: .3, ease: E.enterSmall, immediateRender: false }, spin0 + .2);
    S.tl.to(sweat, { y: 26, opacity: 0, duration: .5, ease: 'power2.in' }, spin0 + 1.3);
    const tag2 = mkTag('好みが／はっきりしない', 280, 1060, 40), tTag2 = S.q(tHakk + .1, 4);
    S.tl.set(tag2, { opacity: 1 }, tTag2).fromTo(tag2, { scale: 1.8, rotation: 6 }, { scale: 1, rotation: 3, duration: .28, ease: E.slam, immediateRender: false }, tTag2);
    K.shake(tTag2 + .08, 4); S.sfx('impact_small', tTag2 + .08, { gain: .8 });
    // last 0.7 s: tags fly into the HUD as clue icons; ring segment 6; blackout pre-drop
    const clue = (html, x) => { const d = K.el('div', { style: { position: 'absolute', left: x + 'px', top: '334px', width: '46px', height: '46px', borderRadius: '23px', background: C.cream, border: `3px solid ${C.yellow}`, transform: 'translate(-50%,-50%)', opacity: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' } }, X.hud.el); K.svg(10, 10, d, html, { left: '23px', top: '23px' }); return d; };
    const c1 = clue(`<g fill="none" stroke="${C.ink}" stroke-width="2.6"><path d="M-12 -8 Q0 14 12 -8"/><path d="M-12 8 Q0 -14 12 8"/></g>`, 210);
    const c2 = clue(`<circle r="11" fill="none" stroke="${C.ink}" stroke-width="2.6"/><path d="M0 -9 L3 0 L0 2 L-3 0Z" fill="${C.ink}"/>`, 266);
    const tFly = X.next(L6) - .7;
    [[tag1, c1], [tag2, c2]].forEach(([tg, cl], k) => {
      const t = tFly + k * .12;
      S.tl.to(tg, { scale: .2, opacity: 0, x: k ? -120 : -300, y: k ? -760 : -120, duration: .32, ease: 'power3.in' }, t);
      S.tl.set(cl, { opacity: 1 }, t + .3).fromTo(cl, { scale: 1.6 }, { scale: 1, duration: .25, ease: 'back.out(3)', immediateRender: false }, t + .3);
      S.sfx('whoosh', t, { dur: .3, gain: .5, pan: -.5 }); S.sfx('lock_click', t + .3, { gain: .7 });
    });
    X.hud.fill(5, tFly + .45);
    S.tl.to([...hexCards, qpin, spot], { opacity: 0, duration: .25, ease: 'power2.in' }, tHexOut);
    const blk = K.el('div', { style: { position: 'absolute', left: '-2000px', top: '-2000px', width: '5080px', height: '5920px', background: C.abyss, opacity: 0 } }, blkLay);
    S.tl.to(blk, { opacity: .85, duration: .25, ease: 'power2.in' }, X.next(L6) - .3);
    S.cue('S6', t6);

    // ================================================================== LINE 7 — THE ANSWER
    S.cue('S7a', t7); S.cue('S7b', tNani); S.cue('drop', tNani);
    S.sfx('heartbeat', t7, { gain: 1 }); S.sfx('heartbeat', t7 + 2 * S.B, { gain: .8 }); S.sfx('room_tone', t7, { dur: tNani - t7 });
    // 答え chip
    const chip = K.el('div', { style: { position: 'absolute', left: '540px', top: '420px', transform: 'translate(-50%,-50%)', font: `900 64px ${F.head}`, color: C.ink, background: C.cream, padding: '6px 40px 10px', borderRadius: '44px', border: `4px solid ${C.ink}`, boxShadow: '0 10px 0 rgba(7,10,28,.55)', opacity: 0, zIndex: 5 } }, txt, '答え');
    S.tl.set(chip, { opacity: 1 }, t7 + .05).fromTo(chip, { y: -160, scale: .6 }, { y: 0, scale: 1, duration: .4, ease: 'back.out(1.7)', immediateRender: false }, t7 + .05);
    S.sfx('tuned_pop', t7 + .3, { note: 'C6', gain: .8 });
    // 数が多いから + ghost swirl of lilac card silhouettes
    const ghosts = K.svg(1080, 1920, txt, '', { opacity: 0 });
    const gs = Array.from({ length: 24 }, () => K.el('rect', { width: 34, height: 46, rx: 7, fill: C.lilac, opacity: .2 }, ghosts));
    S.frame(t => {
      if (t < tKazu || t > tDeha + .8) return;
      gs.forEach((g, i) => { const a = 2 * Math.PI * ((t - tKazu) * .8 + i / 24); const x = 540 + 380 * Math.cos(a), y = 600 + 90 * Math.sin(a); g.setAttribute('x', (x - 17).toFixed(1)); g.setAttribute('y', (y - 23).toFixed(1)); g.setAttribute('opacity', (.12 + .14 * (Math.sin(a) + 1) / 2).toFixed(3)); });
    });
    S.tl.set(ghosts, { opacity: 1 }, tKazu);
    const kazu = K.word(txt, '数が多いから', { x: 540, y: 600, size: 96, font: F.head, weight: 900 });
    K.popFlip(S, kazu, tKazu, { note: 'A4' });
    const strike = K.svg(10, 10, txt, `<path d="M-310 0 H310" stroke="${C.cream}" stroke-width="14" stroke-linecap="round"/>`, { left: '540px', top: '606px' });
    S.tl.fromTo(strike.querySelector('path'), { drawSVG: '0%' }, { drawSVG: '100%', duration: .22, ease: 'power3.out' }, tDeha);
    S.sfx('scribble', tDeha, { dur: .22, gain: .8 });
    S.tl.to([kazu, strike, ghosts], { y: 500, rotation: 14, opacity: 0, duration: .4, ease: 'power2.in' }, tDeha + .3);
    S.sfx('whoosh', tDeha + .3, { dur: .4, gain: .5, pitch: -5 });
    S.cue('reverse_swell', tNani, { chord: 'Fmaj9', len: S.B });
    // 何で選ぶか — DROP
    const ans = K.word(txt, '何で選ぶか', { x: 540, y: 790, size: 150, fill: C.red, answer: true });
    const tAnsLand = K.slam(S, ans, tNani - .09, { x: 540, y: 790, stagger: .05 });
    S.sfx('impact_boom', tNani, { variant: 'answer', gain: 1 }); S.sfx('glass_ding', tNani + .05, { note: 'C6', gain: .7 });
    K.shake(tNani, 12);
    const rays = K.svg(10, 10, txt, Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6; return `<path d="M${(Math.cos(a) * 420).toFixed(1)} ${(Math.sin(a) * 170).toFixed(1)} L${(Math.cos(a) * 540).toFixed(1)} ${(Math.sin(a) * 230).toFixed(1)}" stroke="${C.cream}" stroke-width="8" stroke-linecap="round"/>`; }).join(''), { left: '540px', top: '790px' });
    S.tl.fromTo(rays.querySelectorAll('path'), { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: .15, ease: 'power3.out' }, tNani)
      .to(rays.querySelectorAll('path'), { drawSVG: '100% 100%', duration: .15, ease: 'power2.in' }, tNani + .15).set(rays, { opacity: 0 }, tNani + .31);
    S.tl.to(blk, { opacity: 0, duration: .25, ease: 'power2.out' }, tNani);
    S.tl.to(K.gridState, { breath: 1, duration: .2 }, tNani).to(K.bg, { filter: 'brightness(1.3)', duration: .25 }, tNani).to(K.bg, { filter: 'brightness(1)', duration: .8 }, X.next(L7) - .2);
    K.camTo(tNani, { s: 1.06 }, .28, E.slam); K.camTo(tNani + .3, { s: 1.03 }, .3, 'sine.inOut');
    X.hud.answer(tNani + .05); X.hud.flip('q3', 'q4', tNani + .05); X.hud.fill(6, tNani + .1);
    S.sfx('lock_click', tNani + .1, { gain: .7, variant: 'unlock' }); S.sfx('shimmer', tNani + .15, { chord: 'F', gain: .6 });
    // red word pulses on downbeats while on screen
    for (let t = S.qUp(tAnsLand + .3, 1 / 4); t < X.next(L7) - .4; t += 4 * S.B) S.tl.fromTo(ans, { scale: 1.04 }, { scale: 1, duration: .18, ease: 'sine.inOut', immediateRender: false }, t);
    // が決まっていない
    const kime = K.word(txt, 'が決まっていない', { x: 540, y: 950, size: 72, font: F.head, weight: 900 });
    K.popFlip(S, kime, tKime, { note: 'A5' });
    S.tl.set(kimi.trail, { opacity: 1 }, tKime).fromTo(kimi.trail, { rotation: 0, svgOrigin: '0 0' }, { rotation: -720 * (tHito - tKime), svgOrigin: '0 0', duration: tHito - tKime, ease: 'none' }, tKime).set(kimi.trail, { opacity: 0 }, tHito);
    // きみ shakes on 選べない
    S.tl.fromTo(kimi.h.inner, { x: -5 }, { x: 5, duration: 1 / 12, ease: 'sine.inOut', yoyo: true, repeat: 7, immediateRender: false }, tErab7).set(kimi.h.inner, { x: 0 }, tErab7 + 8 / 12);
    K.scatter(S, kime, X.next(L7) - .5, { seed: 7 });

    // ================================================================== LINE 8 — payoff
    S.cue('S8', t8);
    // red word -> cream label docked at (540, 240) in screen space
    const label = K.word(K.screen, '何で選ぶか', { x: 540, y: 240, size: 51 });
    S.tl.to(chip, { scale: 0, opacity: 0, duration: .22, ease: 'power2.in' }, t8 - .1);
    S.tl.to(ans, { scale: .34, y: -550, duration: .6, ease: 'power3.inOut' }, t8).set(ans, { opacity: 0 }, t8 + .6).set(label, { opacity: 1 }, t8 + .58);
    S.tl.to(ans, { color: C.cream, duration: .6, ease: 'none' }, t8);
    S.sfx('whoosh', t8, { dur: .6, gain: .6, pan: 0 });
    X.hud.opacity(0, t8, .3);
    // criterion tag (split-flap): ？ -> 顔 -> 優しさ
    const tag = K.el('div', { style: { position: 'absolute', left: '540px', top: '330px', width: '240px', height: '110px', transform: 'translate(-50%,-50%)', background: C.ink, borderRadius: '20px', boxShadow: `0 0 0 4px ${C.cream}, 0 10px 0 rgba(7,10,28,.55)`, opacity: 0, perspective: '300px' } }, K.screen);
    const flap = (s) => K.el('div', { style: { position: 'absolute', left: '10px', top: '10px', width: '220px', height: '90px', borderRadius: '12px', background: C.cream, color: C.ink, font: `900 64px/90px ${F.head}`, textAlign: 'center', opacity: 0, transformOrigin: '50% 50%' } }, tag, s);
    const fQ = flap('？'), fK = flap('顔'), fY = flap('優しさ');
    fY.style.fontSize = '56px';
    S.tl.set(tag, { opacity: 1 }, t8 + .5).fromTo(tag, { scale: 0 }, { scale: 1, duration: .3, ease: E.enterSmall, immediateRender: false }, t8 + .5).set(fQ, { opacity: 1 }, t8 + .5);
    const flipTo = (from, to, t) => {
      S.tl.to(from, { rotationX: 90, duration: .06, ease: 'power2.in' }, t).set(from, { opacity: 0 }, t + .06);
      S.tl.fromTo(to, { rotationX: -90, opacity: 1 }, { rotationX: 0, duration: .12, ease: 'power2.out', immediateRender: false }, t + .06);
      S.sfx('flip_tag', t, { gain: .9 });
    };
    flipTo(fQ, fK, tKao - .1); flipTo(fK, fY, tYasa - .1);

    // ---- the vortex is back: X.cards spiral in, orbit (540, 820), then rank
    const cardsLay = X.lay('cards');
    S.tl.set(cardsLay, { filter: 'none' }, t8 - .5);
    const V = { cx: 540, cy: 820, rx: 430, ry: 170, tilt: -12 };
    const vor = K.orbit(S, { cx: V.cx, cy: V.cy, rx: V.rx, ry: V.ry, tilt: V.tilt, items: X.cards, speed: [[0, 1.1], [tHito, 1.1], [tHito + .8, .3, 'out']], from: 1e9, seed: 77 });
    // scores: 顔 rank (A first, B 9th) and 優しさ rank (B first, A 14th)
    const rs = S.rng(808), idx = X.cards.map((_, i) => i);
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rs() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const orderK = shuffle(idx.filter(i => i > 1)); orderK.splice(0, 0, 1); orderK.splice(9, 0, 0);
    const orderY = shuffle(idx.filter(i => i > 1)); orderY.splice(0, 0, 0); orderY.splice(14, 0, 1);
    const rankK = [], rankY = []; orderK.forEach((c, r) => rankK[c] = r); orderY.forEach((c, r) => rankY[c] = r);
    const slot = r => { if (r === 0) return { x: 540, y: 520, s: 1.0, z: 400 }; const m = Math.ceil(r / 2); return { x: 540 + (r % 2 ? -1 : 1) * (78 + 27 * m), y: 560 + 47 * m, s: .78 - .03 * m, z: 300 - r }; };   // chevron: rank 0 on top, two arms widening downward
    const tEnter = t8 + .05, tK0 = tKao, tY0 = tYasa, tLift = S.q(tSore, 4);
    const tTail = Math.max(e8 + .15, tLift + 1.0);
    // loop target: the frame-0 ring (X.ring0) at T
    const ring0 = X.ring0;
    const ease3 = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    const out3 = u => 1 - Math.pow(1 - u, 3);
    // frame-0 orbit continued to T: same geometry, same speed (0.15 rev/s), phase chosen so φ(T) ≡ φ(0) (mod 1)
    const w0 = .15, phT = t => (t - D) * w0;   // φ(D) = 0 = φ(0) exactly
    const ringPosT = (i, t) => ring0.posAt(i, phT(t), t);   // frame-0 ring continued: φ(D) = 0 = φ(0)
    S.frame(t => {
      if (t < tEnter - .01) return;
      X.cards.forEach((c, i) => {
        const P = vor.pos(i, t);
        const vs = c.base * (.62 + .45 * P.d);
        let x = P.x, y = P.y, s = vs, r = P.rot, z = 100 + Math.round(P.d * 100), op = 1;
        // entrance: spiral in from off-screen
        if (t < tEnter + .6) {
          const u = out3(Math.min(1, (t - tEnter) / .6)), a0 = Math.atan2(P.y - V.cy, P.x - V.cx), spin = (1 - u) * 1.3;
          const rad = Math.hypot(P.x - V.cx, P.y - V.cy) + (1 - u) * 900;
          x = V.cx + rad * Math.cos(a0 - spin); y = V.cy + rad * Math.sin(a0 - spin) * .6; op = Math.min(1, u * 3);
        }
        // 顔 ranking: arc from live orbit to the 顔 slot
        const sK = slot(rankK[i]), sY = slot(rankY[i]);
        const tk = tK0 + rankK[i] * .018;
        if (t >= tk) {
          const u = Math.min(1, (t - tk) / .36), e = 1 - Math.pow(1 - u, 2.2), Pk = vor.pos(i, tk);
          const mx = (Pk.x + sK.x) / 2 + (Pk.y - sK.y) * .25, my = (Pk.y + sK.y) / 2 - 80;
          x = (1 - e) * (1 - e) * Pk.x + 2 * (1 - e) * e * mx + e * e * sK.x; y = (1 - e) * (1 - e) * Pk.y + 2 * (1 - e) * e * my + e * e * sK.y;
          s = vs + (sK.s - vs) * e; r = Pk.rot * (1 - e); z = u > .5 ? sK.z : z;
          if (u >= 1) { x = sK.x; y = sK.y; s = sK.s; r = 0; z = sK.z; }
        }
        // 優しさ shuffle: semicircular arcs, bulge alternating by rank parity
        if (t >= tY0) {
          const u = ease3(Math.min(1, (t - tY0) / .6)), side = rankY[i] % 2 ? 1 : -1;
          const ax = sK.x + (sY.x - sK.x) * u, ay = sK.y + (sY.y - sK.y) * u;
          const bul = Math.sin(Math.PI * u) * Math.max(60, Math.hypot(sY.x - sK.x, sY.y - sK.y) * .5) * side;
          x = ax + bul; y = ay; s = sK.s + (sY.s - sK.s) * u; r = 0; z = u > .5 ? sY.z : sK.z;
        }
        // それだけで: B lifts forward, others dim
        if (t >= tLift && t < tTail + 1.2) {
          const u = out3(Math.min(1, (t - tLift) / .4));
          if (i === 0) { x = sY.x; y = sY.y + (600 - sY.y) * u; s = sY.s + (1.35 - sY.s) * u; z = 500; }
          else op = 1 - .6 * u;
        }
        // loop tail: B into the phone, odd cards into the phone screen, even cards drift to the frame-0 orbit
        if (t >= tTail) {
          const u = ease3(Math.min(1, (t - tTail) / Math.max(.6, (D - .5) - tTail)));
          const from = { x, y, s, r };
          if (i === 0) { const v = Math.min(1, (t - tTail) / .5); const e2 = ease3(v); x = from.x + (540 - from.x) * e2; y = from.y + (720 - from.y) * e2; s = from.s + (2.0 - from.s) * e2; z = 140; op = v < 1 ? 1 : Math.max(0, 1 - (t - tTail - .5) / .15); }
          else if (i % 2 === 1) { const v = out3(Math.min(1, (t - tTail - .2 - (23 - i) * .01) / .45)); x = from.x + (540 - from.x) * v; y = from.y + (720 - from.y) * v; s = from.s * (1 - .8 * v); op = (1 - .4 * (t >= tLift ? 1 : 0)) * (1 - v); z = 140; }
          else { const P2 = ringPosT(i, t); x = from.x + (P2.x - from.x) * u; y = from.y + (P2.y - from.y) * u; s = from.s + (c.base * (.62 + .45 * P2.d) - from.s) * u; r = P2.rot * u; z = 100 + Math.round(P2.d * 100); op = .4 + (.55 - .4) * u; }
        }
        K.place(c, x, y, s, r, z);
        c.inner.style.opacity = op.toFixed(3);
        if (c.dark) c.dark.setAttribute('opacity', t < tK0 ? (.45 * (1 - P.d)).toFixed(3) : t >= tTail && i % 2 === 0 ? (.45 * (1 - ringPosT(i, t).d) * Math.min(1, (t - tTail) / .8)).toFixed(3) : '0');
      });
    });
    S.tl.set(X.cards.map(c => c), { opacity: 1 }, tEnter);
    S.sfx('swirl_bed', tEnter, { dur: tKao - tEnter, gain: .7 });
    S.auto('orbitSpeed8', t => (t >= tEnter && t < tKao ? vor.speed(t) : 0));
    // meters light per criterion (5 dots): 顔 yellow, 優しさ mint
    X.cards.forEach((c, i) => {
      const nK = Math.max(1, 5 - Math.floor(rankK[i] / 5)), nY = Math.max(1, 5 - Math.floor(rankY[i] / 5));
      S.tl.set(c.meter, { opacity: 1 }, tKao).set(c.meter, { opacity: 0 }, tTail);
      c.md.forEach((d, k) => { S.tl.set(d, { attr: { fill: k < nK ? C.yellow : C.shade } }, tKao); S.tl.set(d, { attr: { fill: k < nY ? C.mint : C.shade } }, tYasa); });
    });
    const notesK = ['F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5', 'C6', 'D6', 'F6', 'G6'];
    notesK.forEach((n, k) => S.sfx('snap_pluck', tK0 + .36 + k * S.B / 8, { note: n, gain: .7, pan: (k % 2 ? -1 : 1) * .4 }));
    S.sfx('whoosh', tY0, { dur: .6, gain: .6 });
    ['C6', 'A5', 'G5', 'F5', 'F5', 'G5', 'A5', 'C6'].forEach((n, k) => S.sfx('snap_pluck', tY0 + .1 + k * S.B / 8, { note: n, gain: .6 }));
    S.sfx('glass_ding', tY0 + .6, { note: 'C6', gain: .7 });
    // rank-0 ring + crown: on A after 顔, hops to B after 優しさ
    const crownLay = X.lay('crown', 45);
    const halo = K.el('div', { style: { position: 'absolute', left: '470px', top: '430px', width: '140px', height: '180px', borderRadius: '24px', boxShadow: `0 0 0 6px ${C.yellow}`, opacity: 0 } }, crownLay);
    const crown = K.svg(10, 10, crownLay, `<path d="M-22 10 L-22 -8 L-11 2 L0 -14 L11 2 L22 -8 L22 10Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>`, { left: '600px', top: '432px', opacity: 0 });
    const tCrown = tK0 + .36;
    S.tl.set([halo, crown], { opacity: 1 }, tCrown).fromTo(crown, { scale: 0, rotation: -30 }, { scale: 1, rotation: 12, duration: .3, ease: E.enterSmall, immediateRender: false }, tCrown);
    S.tl.to(crown, { keyframes: [{ y: -60, rotation: -10, duration: .2, ease: 'power2.out' }, { y: 0, rotation: 12, duration: .2, ease: 'power2.in' }] }, tY0 + .3);
    S.sfx('tuned_pop', tCrown, { note: 'A5', gain: .6 }); S.sfx('tuned_pop', tY0 + .7, { note: 'C6', gain: .6 });
    S.tl.to([halo, crown], { opacity: 0, duration: .2 }, tLift);
    // B's halo + heart pin, きみ relief + hop
    const glow = K.el('div', { style: { position: 'absolute', left: '400px', top: '460px', width: '280px', height: '280px', borderRadius: '140px', background: 'radial-gradient(closest-side, rgba(255,210,63,.3), rgba(255,210,63,0))', opacity: 0 } }, X.lay('glow', 15));
    S.tl.to(glow, { opacity: 1, duration: .4 }, tLift).to(glow, { opacity: 0, duration: .3 }, tTail);
    const heart = K.svg(10, 10, crownLay, `<path d="M0 12 C-26 -6 -14 -26 0 -12 C14 -26 26 -6 0 12Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`, { left: '540px', top: '470px', opacity: 0 });
    S.tl.set(heart, { opacity: 1 }, tLift + .3).fromTo(heart, { scale: 0, y: 20 }, { scale: 1, y: 0, duration: .3, ease: 'back.out(2.4)', immediateRender: false }, tLift + .3).to(heart, { opacity: 0, scale: .5, duration: .2 }, tTail);
    S.sfx('tuned_pop', tLift + .3, { note: 'A5', gain: .7 }); S.sfx('shimmer', tLift + .35, { chord: 'F', gain: .6 });
    kimi.relief(tLift + .2); kimi.mouth_(tLift + .3, 'smile'); kimi.hop(tLift + .5, 26);

    // ---- needle -> ruler at 一つだけ
    S.sfx('needle_lock', tHito, { gain: 1 });
    const ruler = K.el('div', { style: { position: 'absolute', left: '522px', top: '400px', width: '36px', height: '660px', zIndex: 150, opacity: 0, transformOrigin: '50% 100%' } }, cardsLay);
    let ticks = ''; for (let k = 0; k <= 21; k++) { const y = 15 + k * 30, long = k % 5 === 0; ticks += `<path d="M${k % 2 ? 36 : 0} ${y} h${(k % 2 ? -1 : 1) * (long ? 24 : 14)}" stroke="${C.ink}" stroke-width="3"/>`; }
    K.svg(36, 660, ruler, `<rect x="0" y="0" width="36" height="660" rx="18" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>${ticks}<path d="M18 -26 L30 0 H6Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="3"/>`);
    const tGrow = tHito + .3;
    S.tl.set(kimi.needle, { opacity: 0 }, tGrow);
    const fly = K.svg(10, 10, cardsLay, `<path d="M0 -26 L6 0 L0 4 L-6 0Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="2"/><path d="M0 26 L6 0 L0 -4 L-6 0Z" fill="${C.ink}"/>`, { left: '540px', top: '1228px', opacity: 0, zIndex: 151 });
    S.tl.set(fly, { opacity: 1 }, tHito + .14).to(fly, { y: -498, rotation: 360, scale: 2.2, duration: .3, ease: 'power3.out' }, tHito + .14).set(fly, { opacity: 0 }, tGrow + .05);
    S.tl.set(ruler, { opacity: 1 }, tGrow).fromTo(ruler, { scaleY: .1 }, { scaleY: 1, duration: .35, ease: 'power4.out', immediateRender: false }, tGrow);
    S.sfx('axis_zing', tGrow, { gain: .9 });
    S.tl.to(kimi.compass, { scale: .001, svgOrigin: '0 0', duration: .25, ease: 'power2.in' }, tGrow + .1);
    kimi.look(tHito, 0, -6);

    // ---- loop tail: label + tag scatter, ruler retracts, phone redraws around B, HUD back to frame 0
    K.scatter(S, label, tTail, { seed: 3 });
    S.tl.to(tag, { scale: 0, opacity: 0, duration: .25, ease: 'power2.in' }, tTail);
    S.tl.to(ruler, { scaleY: 0, duration: .3, ease: 'power3.in' }, tTail + .05).set(ruler, { opacity: 0 }, tTail + .36);
    S.sfx('whoosh', tTail + .05, { dur: .3, reverse: 1, gain: .5 });
    // phone back (rim draws around B), screen #B visible again
    const ph = X.phone;
    const tPh = tTail + .25;
    S.tl.set(ph, { opacity: 1 }, tPh).set(ph.inner, { scaleX: 1, rotation: -8 }, tPh);
    const rim = ph.svg.querySelector('.rim'), body = ph.svg.querySelector('.body'), scr = ph.svg.querySelector('.screen');
    S.tl.fromTo(rim, { drawSVG: '0%' }, { drawSVG: '100%', duration: .35, ease: 'power3.out', immediateRender: false }, tPh);
    S.tl.fromTo([body, scr], { opacity: 0 }, { opacity: 1, duration: .35, ease: 'power2.out', immediateRender: false }, tPh + .1);
    S.tl.set(rim, { drawSVG: '100%' }, D - .02);
    X.screenCards.forEach((c, k) => S.tl.set(c, { opacity: k === 10 ? 1 : 0 }, tPh + .4));
    S.tl.set(X.screenCards[10].inner, { scaleY: 1 }, tPh + .4);
    for (let k = 0; k < 11; k++) S.sfx('tuned_pop', tTail + .25 + k * .035, { note: ['F6', 'D6', 'C6', 'A5', 'G5', 'F5', 'D5', 'C5', 'A4', 'G4', 'F4'][k], gain: .35 });
    // card 0 (B) re-appears at its frame-0 orbit slot (faint) in the last 0.4 s
    S.frame(t => { if (t < D - .45) return; const c = X.cards[0], P2 = ringPosT(0, t); K.place(c, P2.x, P2.y, c.base * (.62 + .45 * P2.d), P2.rot, 100 + Math.round(P2.d * 100)); c.inner.style.opacity = (.55 * Math.min(1, (t - (D - .45)) / .4)).toFixed(3); });
    // きみ: compass hidden, eyes up, mouth back to smile
    kimi.look(tTail + .4, 0, -4, .3);
    S.tl.set(kimi.compass, { opacity: 0 }, tTail + .4);
    // HUD back: 60%, q1, ? glyph, ring drained
    const tH = tTail + .3;
    S.tl.set(X.hud.texts.q4, { opacity: 0 }, tH).set(X.hud.texts.q1, { opacity: 1, rotationX: 0 }, tH);
    S.tl.set(X.hud.glyph2, { opacity: 0 }, tH).set(X.hud.glyph, { scale: 1, rotation: 0, opacity: 1 }, tH);
    S.tl.set(X.hud.el.querySelector('.ring'), { rotation: 0 }, tH);
    X.hud.drain(tH);
    S.tl.to([c1, c2], { scale: 0, opacity: 0, duration: .2, ease: 'power2.in' }, tH);
    X.hud.opacity(.6, tH, .4);
    // camera back to identity (+ grid/bg)
    K.camTo(tTail, { cx: 540, cy: 860, s: 1, r: 0 }, Math.max(.5, D - .2 - tTail), 'sine.inOut');
    S.tl.to(K.gridState, { breath: 0, duration: .5 }, tTail);
    S.cue('tail', e8 + .05); S.cue('reverse_swell', D, { chord: 'Dm(add9)', len: Math.min(1.5, D - e8) });
    S.sfx('heartbeat', D - .02, { gain: .3 });
  },
});
