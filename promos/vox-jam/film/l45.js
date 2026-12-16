/* LINE 4 (the dating experiment) + LINE 5 (the TWIST: zoom-out to 50 experiments, Galton board, needle to 0).
   SPEC §8.10-§8.12, §9 LINE 4-5. */
window.SCENES.push({
  name: 'l45', build(S, K, X) {
    const C = K.C, F = K.F, E = K.E;
    const L4 = 3, L5 = 4, t4 = X.on(L4), t5 = X.on(L5), t6 = X.next(L5);
    // the whole L4 scene lives in one layer so it can become tile 1 of the sunflower
    const l4 = X.lay('l4', 26);
    Object.assign(l4.style, { overflow: 'hidden', transformOrigin: '0 0' });
    const l5 = X.lay('l5', 28), l5top = X.lay('l5top', 38);

    // ================================================================== LINE 4
    S.cue('S4', t4);
    const tKoi = t4, t24 = S.kw(L4, '二十四人'), t6n = S.kw(L4, '六人'), tMan = S.kw(L4, '後の満足'), tLow = S.kw(L4, '低かった');
    // ghost numerals
    const ghost = (txt, x) => { const d = K.el('div', { style: { position: 'absolute', left: x + 'px', top: '690px', transform: 'translate(-50%,-50%)', font: `400 150px ${F.display}`, color: 'transparent', WebkitTextStroke: `4px rgba(246,240,228,.24)`, opacity: 0, whiteSpace: 'nowrap' } }, l4, txt); return d; };
    const g24 = ghost('24人', 290), g6 = ghost('6人', 790);
    S.tl.to([g24, g6], { opacity: 1, duration: .4, ease: 'power2.out', stagger: .1 }, t4);
    // twins (A lilac scarf left, B mint scarf right), inside the orbit layers
    const A = K.kimi(S, l4, 290, 1290, { scarf: C.lilac, seed: 11 }), B = K.kimi(S, l4, 790, 1290, { scarf: C.mint, seed: 12 });
    [A, B].forEach((tw, k) => {
      tw.h.style.zIndex = 150;
      S.tl.set(tw.h, { opacity: 0 }, 0).set(tw.h, { opacity: 1 }, t4 - .05);
      S.tl.fromTo(tw.h.inner, { y: -260, scaleY: 1.1 }, { y: 0, scaleY: 1, duration: .34, ease: E.squashLand, immediateRender: false }, t4 - .05 + k * .08);
      S.sfx('tuned_pop', t4 + .25 + k * .08, { note: k ? 'A4' : 'D4', gain: .5, pan: k ? .5 : -.5 });
    });
    // two orbits of NEW cards (24 left, 6 right) bursting out of the twins at the onset
    const mk = (n, base, seed0) => Array.from({ length: n }, (_, i) => { const c = K.card(S, l4, 540, 1100, { seed: seed0 + i * 5, scale: base }); c.base = base; S.tl.set(c, { opacity: 0 }, 0).set(c, { opacity: 1 }, t4); return c; });
    const cl = mk(24, .5, 4000), cr = mk(6, .72, 5000);
    const tFreeze = S.q(t5, 4);
    const sL = [[0, .55], [tMan, .55], [tMan + .6, .27, 'out'], [tFreeze - 1e-3, .27], [tFreeze, 0, 'step']];
    const sR = [[0, .25], [tMan, .25], [tMan + .6, .12, 'out'], [tFreeze - 1e-3, .12], [tFreeze, 0, 'step']];
    const oL = K.orbit(S, { cx: 290, cy: 1170, rx: 210, ry: 70, tilt: -8, items: cl, speed: sL, from: t4, to: t6, seed: 41 });
    const oR = K.orbit(S, { cx: 790, cy: 1170, rx: 135, ry: 56, tilt: -8, items: cr, speed: sR, from: t4, to: t6, seed: 42 });
    S.auto('orbitSpeedL', t => (t >= t4 && t < t5 ? oL.speed(t) : 0)); S.auto('orbitSpeedR', t => (t >= t4 && t < t5 ? oR.speed(t) : 0));
    // burst: radius grows from 0 during 0.4 s (back.out)
    [oL, oR].forEach(o => { const c = o.center, rx = c.rx, ry = c.ry; S.tl.fromTo(c, { rx: 0, ry: 0 }, { rx, ry, duration: .4, ease: 'back.out(1.7)', immediateRender: false }, t4); });
    K.camSet(t4 - .02, { r: 20 }); K.camTo(t4 - .02, { r: 0 }, .55, E.camLand);
    S.sfx('whoosh', t4 - .02, { dur: .45, gain: .7 });
    S.sfx('swirl_bed', t4, { dur: tFreeze - t4, gain: .6, pan: -.6, auto: 'orbitSpeedL' }); S.sfx('swirl_bed', t4, { dur: tFreeze - t4, gain: .5, pan: .6, auto: 'orbitSpeedR' });
    // HUD question shakes once
    S.tl.fromTo(X.hud.texts.q2, { x: -6 }, { x: 6, duration: .04, yoyo: true, repeat: 5, ease: 'sine.inOut', immediateRender: false }, t4 + .1).set(X.hud.texts.q2, { x: 0 }, t4 + .35);
    // reticles
    const reticle = () => { const r = K.svg(10, 10, l4, `<circle r="46" fill="none" stroke="${C.yellow}" stroke-width="5"/><path d="M0 -58v14M0 58v-14M-58 0h14M58 0h-14" stroke="${C.yellow}" stroke-width="5" stroke-linecap="round"/>`, { opacity: 0, zIndex: 400 }); return r; };
    const rL = reticle(), rR = reticle();
    const hunt = (ret, orbit, items, ts, misses, holdT) => {
      // targets: front-most cards at each moment; reticle chases with 0.12 s lag
      const plan = [];
      for (let k = 0; k <= misses; k++) {
        const tk = ts + k * .32;
        let best = 0, bd = -1; items.forEach((c, i) => { const P = orbit.pos(i, tk); if (P.d > bd) { bd = P.d; best = i; } });
        plan.push([tk, best]);
      }
      S.tl.set(ret, { opacity: 1 }, ts);
      S.frame(t => {
        if (t < ts || t > holdT) { if (t > holdT) ret.style.opacity = 0; return; }
        let cur = plan[0]; for (const p of plan) if (t >= p[0]) cur = p;
        const P = orbit.pos(cur[1], Math.max(ts, t - .12));
        const lock = t >= plan[plan.length - 1][0];
        ret.style.left = P.x + 'px'; ret.style.top = P.y + 'px';
        ret.style.transform = `scale(${lock ? (1 + .3 * Math.exp(-(t - plan[plan.length - 1][0]) / .08)).toFixed(3) : (.9 + .1 * Math.sin(t * 30)).toFixed(3)})`;
      });
      plan.forEach((p, k) => S.sfx(k < misses ? 'reticle_miss' : 'lock_click', p[0] + .1, { gain: .5 }));
      S.sfx('reticle', ts, { dur: plan[plan.length - 1][0] - ts, gain: .4 });
      return plan[plan.length - 1];
    };
    const [tLockA, iA] = hunt(rL, oL, cl, S.q(t24, 4), 2, t24 + 1.6);
    const [tLockB, iB] = hunt(rR, oR, cr, S.q(t6n, 4), 0, t6n + 1.1);
    // the picked card flies on an arc into the twin's hands
    const pickFly = (orbit, items, i, tLock, hand, note) => {
      const c = items[i], t0 = tLock + .15;
      c.free = t => t >= t0;
      const P0 = orbit.pos(i, t0);
      S.frame(t => {
        if (t < t0 || t > t6) return;
        const u = Math.min(1, (t - t0) / .45), e = 1 - Math.pow(1 - u, 3);
        const mx = (P0.x + hand[0]) / 2, my = Math.min(P0.y, hand[1]) - 160;
        const x = (1 - e) * (1 - e) * P0.x + 2 * (1 - e) * e * mx + e * e * hand[0], y = (1 - e) * (1 - e) * P0.y + 2 * (1 - e) * e * my + e * e * hand[1];
        K.place(c, x, y, c.base * (1 + .6 * e), 8 * (1 - e), 260);
      });
      S.sfx('whoosh', t0, { dur: .3, gain: .4 }); S.sfx('marimba_hit', t0 + .4, { note, gain: .6 });
    };
    pickFly(oL, cl, iA, tLockA, [290, 1065], 'A5'); pickFly(oR, cr, iB, tLockB, [790, 1065], 'D6');
    // A keeps glancing at passing cards; B only looks at its card
    for (let t = tLockA + .6, k = 0; t < tFreeze - .2; t += .4, k++) A.look(t, k % 2 ? 6 : -6, 2, .12);
    B.look(tLockB + .5, 0, 3);
    S.tl.set([g24, g6], { opacity: 1 }, tMan - .1).to([g24, g6], { opacity: .35, duration: .3 }, tMan);
    // day dial: sun + moon orbit 7 times, 7 dots light
    const dial = K.el('div', { style: { position: 'absolute', left: '540px', top: '470px', width: '0', height: '0', opacity: 0, zIndex: 300 } }, l4);
    const dsv = K.svg(10, 10, dial, `<path d="M-140 0 A140 140 0 0 1 140 0" fill="none" stroke="${C.cream}" stroke-width="4"/>
      ${Array.from({ length: 7 }, (_, k) => `<circle class="dd" cx="${-90 + k * 30}" cy="36" r="7" fill="${C.orbit}"/>`).join('')}
      <g class="sun"><circle r="16" fill="${C.yellow}" stroke="${C.ink}" stroke-width="3"/></g>
      <g class="moon"><path d="M8 -14 A15 15 0 1 0 8 14 A11 11 0 1 1 8 -14Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/></g>`);
    const sun = dsv.querySelector('.sun'), moon = dsv.querySelector('.moon'), dd = [...dsv.querySelectorAll('.dd')];
    const tDial = S.q(tMan, 4), dDial = Math.max(.8, Math.min(1.1, tLow - tDial - .1));
    S.tl.set(dial, { opacity: 1 }, tDial - .1).fromTo(dial, { scale: 0 }, { scale: 1, duration: .25, ease: E.enterSmall, immediateRender: false }, tDial - .1);
    S.frame(t => {
      if (t < tDial - .1 || t > t6) return;
      const u = Math.min(1, Math.max(0, (t - tDial) / dDial)), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, a = Math.PI + e * 7 * 2 * Math.PI;
      sun.setAttribute('transform', `translate(${(140 * Math.cos(a)).toFixed(1)} ${(-140 * Math.abs(Math.sin(a))).toFixed(1)})`);
      moon.setAttribute('transform', `translate(${(140 * Math.cos(a + Math.PI)).toFixed(1)} ${(-140 * Math.abs(Math.sin(a + Math.PI))).toFixed(1)})`);
      const lit = Math.floor(e * 7 + 1e-6); dd.forEach((d, k) => d.setAttribute('fill', k < lit ? C.yellow : C.orbit));
    });
    for (let k = 0; k < 7; k++) S.sfx('dial_bells', tDial + dDial * (k + 1) / 7, { note: ['D5', 'F5', 'G5', 'A5', 'C6', 'D6', 'F6'][k], gain: .45 });
    // orbits dim to 60%
    S.tl.to([...cl, ...cr].map(c => c.inner), { opacity: .6, duration: .4 }, tMan);
    S.tl.set([...cl.filter((_, i) => i === iA), ...cr.filter((_, i) => i === iB)].map(c => c.inner), { opacity: 1 }, tMan + .41);
    // heart gauges with a liquid surface
    const heart = (x, col) => {
      const d = K.el('div', { style: { position: 'absolute', left: x + 'px', top: '880px', width: '0', height: '0', opacity: 0, zIndex: 300 } }, l4);
      const id = 'hc' + x;
      const sv = K.svg(10, 10, d, `<clipPath id="${id}"><path d="M0 46 C-80 -6 -50 -70 0 -32 C50 -70 80 -6 0 46Z"/></clipPath>
        <path d="M0 46 C-80 -6 -50 -70 0 -32 C50 -70 80 -6 0 46Z" fill="${C.ink}"/>
        <g clip-path="url(#${id})"><path class="liq" fill="${col}"/></g>
        <path d="M0 46 C-80 -6 -50 -70 0 -32 C50 -70 80 -6 0 46Z" fill="none" stroke="${C.cream}" stroke-width="5"/>`);
      return { d, liq: sv.querySelector('.liq'), lv: { v: 0, amp: 0 } };
    };
    const hL = heart(290, C.lilac), hR = heart(790, C.mint);
    const tFill = tDial + .1;
    [hL, hR].forEach((h, k) => {
      S.tl.set(h.d, { opacity: 1 }, tFill - .1).fromTo(h.d, { scale: 0 }, { scale: 1, duration: .3, ease: E.enterSmall, immediateRender: false }, tFill - .1);
      S.tl.to(h.lv, { v: k ? .8 : .55, duration: 1, ease: 'power2.out' }, tFill).fromTo(h.lv, { amp: 6 }, { amp: 0, duration: 1.4, ease: 'power1.out', immediateRender: false }, tFill);
      S.frame(t => {
        if (t < tFill - .1 || t > t6) return;
        const top = 46 - h.lv.v * 100, A = h.lv.amp; let p = `M-90 60 L-90 ${top}`;
        for (let x = -90; x <= 90; x += 10) p += ` L${x} ${(top + A * Math.sin(x / 14 + t * 9)).toFixed(1)}`;
        h.liq.setAttribute('d', p + ' L90 60Z');
      });
      S.sfx('heart_fill', tFill, { side: k ? 'R' : 'L', gain: .6, pan: k ? .5 : -.5 });
    });
    const man = K.el('div', { style: { position: 'absolute', left: '540px', top: '880px', transform: 'translate(-50%,-50%)', font: `800 40px ${F.round}`, color: C.ink, background: C.cream, padding: '8px 26px', borderRadius: '30px', border: `4px solid ${C.ink}`, opacity: 0, zIndex: 310 } }, l4, '満足');
    const tLo = S.q(tLow, 4);
    S.tl.set(man, { opacity: 1 }, tFill).fromTo(man, { scale: 0 }, { scale: 1, duration: .3, ease: 'back.out(3)', immediateRender: false }, tFill);
    S.tl.to(hL.lv, { v: .38, duration: .8, ease: 'elastic.out(1,0.35)' }, tLo).fromTo(hL.lv, { amp: 8 }, { amp: 0, duration: 1, immediateRender: false }, tLo);
    const arrow = K.svg(10, 10, l4, `<path d="M0 -40 V30 M-16 14 L0 32 L16 14" fill="none" stroke="${C.lilac}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`, { left: '395px', top: '880px', zIndex: 310 });
    S.tl.fromTo(arrow.querySelector('path'), { drawSVG: '0%' }, { drawSVG: '100%', duration: .25, ease: 'power3.out' }, tLo + .1);
    S.sfx('heart_fill', tLo, { side: 'droop', gain: .5, pan: -.5 });
    A.mouth_(tLo, 'wavy'); S.tl.to(A.h.inner, { scaleY: .94, rotation: -6, transformOrigin: '50% 95%', duration: .4, ease: 'power2.out' }, tLo + .1);
    B.hop(tLo + .1, 22); K.sparkle(S, B.h.inner, 210, 50, tLo + .3, C.yellow);
    K.source(S, "D'Angelo & Toma (2017)／追試では逆の結果も", t4 + .4, tFreeze);
    // end of L4: second ✓, the suspect pill detaches and flies to centre as the verdict
    const tV = Math.max(tLo + .5, X.end(L4) - .25);
    const t2m = X.hud.texts.q2.querySelector('.t2'), sus = X.hud.texts.q2.querySelector('.sus');
    S.tl.set(t2m, { opacity: 1 }, tV - .3).fromTo(t2m, { scale: 1.6 }, { scale: 1, duration: .28, ease: E.slam, immediateRender: false }, tV - .3);
    S.sfx('lock_click', tV - .3, { gain: .7, variant: 'heavy' });
    const verdict = K.el('div', { style: { position: 'absolute', left: '0', top: '0', opacity: 0, transformOrigin: '50% 50%', zIndex: 50 } }, K.screen);
    const vbox = K.el('div', { style: { position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '10px', background: C.lilac, color: C.ink, font: `800 40px ${F.round}`, height: '64px', padding: '0 24px', borderRadius: '32px', border: `4px solid ${C.ink}`, boxShadow: `0 0 40px rgba(155,140,255,.55), 0 10px 0 rgba(7,10,28,.55)`, whiteSpace: 'nowrap' } }, verdict, '多すぎ<span style="color:' + C.ink + '">✓✓</span>');
    const crack = K.svg(10, 10, vbox, `<path d="M-10 -34 L6 -10 L-8 4 L10 20 L-2 34" fill="none" stroke="${C.cream}" stroke-width="3"/>`, { left: '50%', top: '50%' });
    S.tl.set(crack, { opacity: 0 }, 0);
    // start where the HUD pill is (approx. screen 330, 262), end at (540, 600) x2.2
    S.tl.set(sus, { opacity: 0 }, tV).set(verdict, { opacity: 1, x: 260, y: 230, scale: 1 }, tV);
    S.tl.to(verdict, { motionPath: { path: [{ x: 260, y: 230 }, { x: 560, y: 300 }, { x: 410, y: 565 }], curviness: 1.4 }, scale: 2.2, duration: .5, ease: 'power3.inOut' }, tV);
    S.sfx('whoosh', tV, { dur: .5, gain: .6 });
    X.hud.fill(3, tV + .2);
    S.cue('riser', tFreeze, { len: 2 * S.B });

    // ================================================================== LINE 5 — TWIST
    S.cue('S5', t5); S.cue('tape_stop', tFreeze);
    const tSim = S.kw(L5, '似た実験'), tAvg = S.kw(L5, '平均'), tOo = S.kw(L5, '多すぎる'), tZero = S.q(S.kw(L5, 'ほぼゼロ'), 4);
    S.sfx('freeze_shutter', tFreeze, { gain: 1 }); K.shutter(tFreeze);
    S.tl.fromTo(l4, { filter: 'saturate(1)' }, { filter: 'saturate(.35)', duration: 4 / 60, ease: 'none', immediateRender: false }, tFreeze);
    S.tl.set(K.cam, { dx: 6, dy: -4 }, tFreeze).set(K.cam, { dx: -4, dy: 3 }, tFreeze + 1 / 60).set(K.cam, { dx: 0, dy: 0 }, tFreeze + 2 / 60);
    S.tl.set(crack, { opacity: 1 }, tFreeze).fromTo(crack.querySelector('path'), { drawSVG: '0%' }, { drawSVG: '100%', duration: .12, ease: 'power2.out', immediateRender: false }, tFreeze);
    S.sfx('crack', tFreeze + .02, { gain: .8 }); S.sfx('room_tone', tFreeze, { dur: S.B });
    // verdict shrinks to x1.4 near the top while the world zooms out
    const tZ = S.q(tSim - .1, 4);
    S.tl.to(verdict, { x: 450, y: 352, scale: 1.4, duration: .6, ease: E.camSmall }, tZ);
    // sunflower geometry (centre 540, 760), golden angle; tiles are portrait 72x128 like tiny screens
    const SF = { x: 540, y: 760 }, TW = 72, TH = 128;
    const tileXY = (n, rot, k = 1) => { const a = (n * 137.508 + rot) * Math.PI / 180, r = 62 * Math.sqrt(n) * k; return [SF.x + r * Math.cos(a), SF.y + r * Math.sin(a) * 1.1]; };
    // rotation: 20°/s from tZ, spin-up to 360°/s at 平均 (0.8 s), then the tiles collapse into the funnel
    const tSpin = S.q(tAvg, 4), tCol = tSpin + .8;
    const rot = t => { if (t < tZ) return 0; if (t < tSpin) return 20 * (t - tZ); const u = Math.min(1, (t - tSpin) / .8); return 20 * (tSpin - tZ) + 20 * (t - tSpin) + 340 * .8 * u * u * u / 3 * 3 / 3 * (u > 0 ? 1 : 0) + 170 * (t - tSpin) * u; };
    const shrink = t => (t < tSpin ? 1 : Math.max(0, 1 - Math.pow((t - tSpin) / .8, 2)));   // radius factor toward the funnel
    // tile 1 = the frozen L4 scene (the layer itself) — scale with ln interpolation 1 -> TW/1080
    const z = { ls: 0 }, zEnd = Math.log(TW / 1080);
    S.tl.fromTo(z, { ls: 0 }, { ls: zEnd, duration: 1.2, ease: E.camBig, immediateRender: false }, tZ);
    const frameDiv = K.el('div', { style: { position: 'absolute', inset: '0', borderRadius: '0px', boxShadow: `inset 0 0 0 0px ${C.yellow}`, pointerEvents: 'none', zIndex: 999 } }, l4);
    S.frame(t => {
      if (t < tZ) { l4.style.transform = ''; l4.style.borderRadius = '0px'; return; }
      if (t > tCol + .05) { l4.style.opacity = 0; return; }
      l4.style.opacity = 1;
      const s = Math.exp(z.ls), u = (z.ls / zEnd);                         // 0 -> 1
      const [tx, ty] = tileXY(1, rot(t), shrink(t));
      // the layer centre (540, 960) travels from its own place to the tile centre
      const cx = 540 + (tx - 540) * u, cy = 960 + (ty - 960) * u;
      const s2 = s * (t > tSpin ? Math.max(.28, shrink(t)) : 1);
      l4.style.transform = `translate(${(cx - 540 * s2).toFixed(2)}px, ${(cy - 960 * s2).toFixed(2)}px) rotate(${(u * (rot(t) % 360 > 180 ? 0 : 0)).toFixed(2)}deg) scale(${s2.toFixed(5)})`;
      l4.style.borderRadius = (Math.min(1, u * 2.2) * 18 / Math.max(s2, .02)).toFixed(1) + 'px';
      frameDiv.style.boxShadow = `inset 0 0 0 ${(Math.min(1, u * 1.5) * 5 / Math.max(s2, .02)).toFixed(1)}px ${C.yellow}`;
    });
    S.sfx('whoosh', tZ, { dur: 1.2, gain: .9, pitch: -7, sub: 1 });
    // the other 49 tiles: icons of other experiments (tile 2 = a mini turntable with jars)
    const icons = [
      (c) => `<rect x="-14" y="-12" width="28" height="30" rx="7" fill="none" stroke="${c}" stroke-width="4"/><rect x="-16" y="-20" width="32" height="9" rx="3" fill="none" stroke="${c}" stroke-width="4"/>`,
      (c) => `<rect x="-16" y="-16" width="32" height="32" rx="4" fill="none" stroke="${c}" stroke-width="4"/><path d="M-16 0H16M0 -16V16" stroke="${c}" stroke-width="4"/>`,
      (c) => `<path d="M-14 16 L10 -12 L16 -6 L-8 22Z" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`,
      (c) => `<path d="M-14 -14 H10 V14 Q10 20 4 20 H-8 Q-14 20 -14 14Z M10 -6 H16 V6 H10" fill="none" stroke="${c}" stroke-width="4"/>`,
      (c) => `<rect x="-16" y="-6" width="32" height="24" rx="3" fill="none" stroke="${c}" stroke-width="4"/><path d="M-16 -6 H16 M0 -6 V18 M0 -6 C-8 -20 -16 -12 0 -6 C8 -20 16 -12 0 -6" fill="none" stroke="${c}" stroke-width="4"/>`,
      (c) => `<path d="M-18 -10 L-8 -18 H8 L18 -10 L12 -2 L10 -6 V18 H-10 V-6 L-12 -2Z" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`,
      (c) => `<path d="M0 -14 C-8 -18 -16 -16 -18 -14 V16 C-12 14 -6 14 0 18 C6 14 12 14 18 16 V-14 C16 -16 8 -18 0 -14 V18" fill="none" stroke="${c}" stroke-width="4"/>`,
      (c) => `<path d="M-10 -2 L0 22 L10 -2" fill="none" stroke="${c}" stroke-width="4"/><circle cx="0" cy="-8" r="11" fill="none" stroke="${c}" stroke-width="4"/>`,
      (c) => `<rect x="-12" y="-17" width="24" height="34" rx="5" fill="none" stroke="${c}" stroke-width="4"/><circle cx="0" cy="-4" r="6" fill="none" stroke="${c}" stroke-width="4"/>`,
      (c) => `<circle cx="0" cy="-4" r="6" fill="none" stroke="${c}" stroke-width="4"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(Math.cos(a * Math.PI / 180) * 12).toFixed(1)}" cy="${(-4 + Math.sin(a * Math.PI / 180) * 12).toFixed(1)}" r="5" fill="none" stroke="${c}" stroke-width="3"/>`).join('')}<path d="M0 6 V22" stroke="${c}" stroke-width="4"/>`,
    ];
    const tiles = [];
    for (let n = 2; n <= 50; n++) {
      const h = K.holder(l5, 0, 0, TW, TH, 'tile');
      const tint = n === 2 ? C.cream : [C.cream, '#E9E3F7', '#E3F4EE', '#F6EED6'][n % 4];
      const inner = n === 2
        ? `<rect x="2" y="2" width="${TW - 4}" height="${TH - 4}" rx="16" fill="${C.deep}"/><ellipse cx="36" cy="80" rx="28" ry="10" fill="${C.cream}"/><path d="M8 80 A28 10 0 0 1 36 70 V90 A28 10 0 0 1 8 80Z" fill="${C.lilac}" opacity=".5"/>${[0, 1, 2, 3].map(k => `<rect x="${14 + k * 6}" y="${66 + (k % 2) * 4}" width="5" height="8" rx="2" fill="${C.jams[k]}"/>`).join('')}<rect x="44" y="62" width="9" height="13" rx="3" fill="${C.jams[4]}"/><rect x="55" y="64" width="9" height="13" rx="3" fill="${C.jams[1]}"/><rect x="2" y="2" width="${TW - 4}" height="${TH - 4}" rx="16" fill="none" stroke="${C.yellow}" stroke-width="5"/>`
        : `<rect x="2" y="6" width="${TW - 4}" height="${TH - 6}" rx="16" fill="${C.shade}"/><rect x="2" y="2" width="${TW - 4}" height="${TH - 6}" rx="16" fill="${tint}" stroke="${C.ink}" stroke-width="3"/><g transform="translate(36 60)">${icons[n % 10](C.ink)}</g>`;
      K.svg(TW, TH, h.inner, inner);
      S.tl.set(h, { opacity: 0 }, 0);
      tiles.push({ h, n, tp: tZ + .25 + (n - 2) * .02 });
    }
    S.frame(t => {
      if (t < tZ || t > tCol + .1) return;
      const r = rot(t), sh = shrink(t);
      tiles.forEach(o => {
        if (t < o.tp) return;
        const [x, y] = tileXY(o.n, r, sh);
        const pop = Math.min(1, (t - o.tp) / .25), e = pop >= 1 ? 1 : 1 + 2.7 * Math.pow(pop - 1, 3) + 1.7 * Math.pow(pop - 1, 2);
        const sc = e * (t > tSpin ? Math.max(.21, sh) : 1);
        K.place(o.h, x, y, sc, (r + o.n * 7) % 360 * 0 + Math.sin(o.n) * 6, 100);
      });
    });
    tiles.forEach(o => { S.tl.set(o.h, { opacity: 1 }, o.tp).set(o.h, { opacity: 0 }, tCol + .05); if (o.n % 4 === 0) S.sfx('tuned_pop', o.tp, { note: ['D5', 'F5', 'A5', 'C6', 'E6'][o.n % 5], gain: .25 }); });
    S.sfx('swirl_bed', tSpin, { dur: .9, gain: .7, rise: 1 });
    // ---------------- Galton board
    const PEG = { y0: 640, dy: 40, pitch: 77, bx0: 155, lineY: 1250 };
    const board = K.svg(1080, 1920, l5, '', { opacity: 0, zIndex: 120 });
    let pegs = '';
    for (let r = 0; r < 10; r++) for (let k = 0; k <= r; k++) pegs += `<circle cx="${540 + (k - r / 2) * PEG.pitch}" cy="${PEG.y0 + r * PEG.dy}" r="6" fill="${C.orbit}"/>`;
    board.innerHTML = `<g class="pegs">${pegs}</g>
      <path d="M${PEG.bx0 - 40} ${PEG.lineY} H${PEG.bx0 + 77 * 10 + 40}" stroke="${C.cream}" stroke-width="4"/>
      ${Array.from({ length: 11 }, (_, b) => `<path d="M${PEG.bx0 + 77 * b} ${PEG.lineY - 8} v16" stroke="${C.cream}" stroke-width="3"/>`).join('')}
      <text x="80" y="1300" font-family="M PLUS Rounded 1c" font-weight="800" font-size="34" fill="${C.lilac}">多いと悪い</text>
      <text x="540" y="1300" text-anchor="middle" font-family="Dela Gothic One" font-size="40" fill="${C.yellow}">0</text>
      <text x="1000" y="1300" text-anchor="end" font-family="M PLUS Rounded 1c" font-weight="800" font-size="34" fill="${C.mint}">多いと良い</text>`;
    const tBoard = tCol - .3;
    S.tl.to(board, { opacity: 1, duration: .3 }, tBoard);
    // 50 dots: bins [1,2,4,6,8,8,8,6,4,2,1]; dot 0 (jam) -> bin 0, dot 1 (dating) -> bin 1 (yellow outlines)
    const bins = [1, 2, 4, 6, 8, 8, 8, 6, 4, 2, 1], assign = [0, 1];
    const left = bins.slice(); left[0]--; left[1]--;
    const rb = S.rng(50), pool = []; left.forEach((n, b) => { for (let i = 0; i < n; i++) pool.push(b); });
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rb() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    assign.push(...pool);
    const stack = Array(11).fill(0);
    const dots = assign.map((b, i) => {
      const moves = Array(10).fill(0).map((_, k) => (k < b ? 1 : 0));
      for (let k = 9; k > 0; k--) { const j = Math.floor(rb() * (k + 1)); [moves[k], moves[j]] = [moves[j], moves[k]]; }
      const si = stack[b]++;
      const d = K.el('div', { style: { position: 'absolute', left: '0', top: '0', width: '20px', height: '20px', marginLeft: '-10px', marginTop: '-10px', borderRadius: '10px', background: i < 2 ? C.yellow : C.cream, boxShadow: i < 2 ? `0 0 0 3px ${C.ink}, 0 0 0 7px ${C.yellow}` : `0 0 0 3px ${C.ink}`, opacity: 0, zIndex: 130 } }, l5);
      return { d, b, moves, si, t0: tCol - .05 + i * .025, glow: b <= 2 };
    });
    const dotXY = (o, t) => {
      const u = t - o.t0; if (u < 0) return null;
      const x0 = 540, top = 560;
      if (u < .12) return [x0, top + (PEG.y0 - 20 - top) * (u / .12)];
      let x = x0, k = Math.floor((u - .12) / .06), f = ((u - .12) / .06) - k;
      if (k >= 10) {
        const fx = PEG.bx0 + 77 * o.b, fy = PEG.lineY - 14 - o.si * 22, w = Math.min(1, (u - .12 - .6) / .18);
        const sy = PEG.y0 + 9 * PEG.dy;
        return [fx, sy + (fy - sy) * w * w];
      }
      for (let j = 0; j < k; j++) x += o.moves[j] ? 38.5 : -38.5;
      const dir = o.moves[k] ? 38.5 : -38.5;
      return [x + dir * f, PEG.y0 - 20 + k * PEG.dy + PEG.dy * f - 18 * Math.sin(Math.PI * f)];
    };
    S.frame(t => {
      if (t < tCol - .1 || t > t6 + .05) return;
      dots.forEach(o => { const p = dotXY(o, t); if (!p) { o.d.style.opacity = 0; return; } o.d.style.opacity = 1; o.d.style.transform = `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px)`; });
    });
    const scale = ['Eb5', 'F5', 'G5', 'A5', 'Bb5', 'C6', 'D6'];
    dots.forEach((o, i) => { if (i % 2 === 0) S.sfx('plinko_ping', o.t0 + .14, { note: scale[i % 7], gain: .35, pan: 0 }); if (i % 3 === 0) S.sfx('plinko_ping', o.t0 + .8, { note: scale[(i + 3) % 7], gain: .3, pan: ((PEG.bx0 + 77 * o.b) - 540) / 540 * .7 }); });
    // average needle: drops in at the far left, swings to 0
    const needle = K.svg(10, 10, l5, `<path d="M0 0 V-140" stroke="${C.yellow}" stroke-width="6"/><path d="M-20 -140 H20 L0 -104Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="3"/>`, { left: '0px', top: (PEG.lineY - 6) + 'px', opacity: 0, zIndex: 140 });
    const tN = Math.max(S.q(tOo, 4), dots[dots.length - 1].t0 + .2);
    S.tl.set(needle, { opacity: 1, x: PEG.bx0 }, tN).fromTo(needle, { y: -300 }, { y: 0, duration: .2, ease: 'power2.in', immediateRender: false }, tN)
      .to(needle, { x: 540, duration: 1.2, ease: E.spring }, tN + .2);
    S.sfx('thud', tN + .2, { gain: .5 }); S.sfx('swell', tN + .2, { dur: 1, gain: .25 });
    // ほぼ 0
    const hobo = K.word(l5top, 'ほぼ', { x: 400, y: 485, size: 92, font: F.head, weight: 900 });
    const zero = K.word(l5top, '0', { x: 610, y: 470, size: 220, fill: C.yellow });
    K.slam(S, hobo, tZero - .12, { x: 400, y: 485, ring: false });
    K.slam(S, zero, tZero - .09, { x: 610, y: 470, ringColor: C.yellow });
    S.tl.fromTo(K.cs(zero), { rotationY: 0 }, { rotationY: 360, duration: .4, ease: 'back.out(1.5)', immediateRender: false }, tZero + .35);
    K.shake(tZero, 10); S.sfx('impact_boom', tZero, { variant: 'zero', gain: .9 }); S.sfx('coin_spin', tZero + .2, { gain: .6 }); S.sfx('glass_ding', tZero + .1, { note: 'A5', gain: .6 });
    S.tl.to(board.querySelector('.pegs'), { opacity: .4, duration: .3 }, tZero);
    S.cue('drop_small', tZero);
    // verdict shatters into 9 shards
    const shards = [];
    const rs = S.rng(9);
    for (let k = 0; k < 9; k++) {
      const sh = vbox.cloneNode(true); sh.style.position = 'absolute'; sh.style.left = '0'; sh.style.top = '0';
      const x0 = (k % 3) * 33, y0 = Math.floor(k / 3) * 33;
      sh.style.clipPath = `polygon(${x0 + rs() * 8}% ${y0 + rs() * 8}%, ${x0 + 34}% ${y0 + rs() * 8}%, ${x0 + 34 - rs() * 8}% ${y0 + 34}%, ${x0}% ${y0 + 34 - rs() * 8}%)`;
      sh.style.opacity = 0; verdict.appendChild(sh); shards.push(sh);
      S.tl.set(sh, { opacity: 1 }, tZero).to(sh, { x: (rs() - .5) * 600, y: 300 + rs() * 500, rotation: (rs() - .5) * 720, duration: .7, ease: 'power2.in' }, tZero);
    }
    S.tl.set(vbox, { opacity: 0 }, tZero).set(verdict, { opacity: 0 }, tZero + .72);
    S.sfx('shatter', tZero + .02, { gain: .8 });
    // HUD: scribble over the empty slot, flip to じゃあ、なぜ？, segment 5
    S.sfx('scribble', tZero + .3, { dur: .25, gain: .6 });
    X.hud.flip('q2', 'q3', tZero + .45); X.hud.fill(4, Math.min(X.end(L5), tZero + .7));
    // last 0.8 s: the left tail (7 dots) glows and pulses; bubble
    const tail = dots.filter(o => o.glow);
    const tGlow = Math.max(tZero + .6, t6 - 1.0);
    tail.forEach(o => { S.tl.to(o.d, { background: C.yellow, duration: .2 }, tGlow); for (let t = S.qUp(tGlow, 1), k = 0; t < t6 - .1; t += S.B, k++) S.tl.fromTo(o.d, { scale: 1.35 }, { scale: 1, duration: .25, ease: 'power2.out', immediateRender: false }, t); });
    S.sfx('shimmer', tGlow, { chord: 'Gm9', gain: .5 });
    K.bubble(S, '左はしは なぜ？', tGlow, t6 + .2, { icon: `<span style="font:400 30px 'Dela Gothic One';color:${C.ink};margin-left:4px">←</span>` });
    K.source(S, 'Scheibehenne ほか (2010)', tZ + .3, t6);
    // outgoing: camera dives at the left tail, flash, everything hidden, identity at the L6 onset
    S.tl.to([hobo, zero], { opacity: 0, y: -40, duration: .25, ease: E.exit }, t6 - .7);
    K.camTo(t6 - .7, { cx: 240, cy: 1150, s: 2.6, r: -15 }, .62, E.camSmall);
    S.sfx('whoosh', t6 - .7, { dur: .6, gain: .8, sub: 1 });
    const flash = K.el('div', { style: { position: 'absolute', inset: '0', background: C.cream, opacity: 0, zIndex: 900 } }, K.screen);
    S.tl.to(flash, { opacity: .85, duration: .1, ease: 'power2.in' }, t6 - .12).to(flash, { opacity: 0, duration: .35, ease: 'power2.out' }, t6 - .02);
    S.sfx('shimmer', t6 - .1, { chord: 'Bb', gain: .7 });
    S.tl.set([board, ...dots.map(o => o.d), needle, l5top], { opacity: 0 }, t6 - .02);
    K.camSet(t6 - .02, { cx: 540, cy: 860, s: 1, r: 0 });
  },
});
