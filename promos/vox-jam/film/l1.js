/* LINE 1 — whisper hook (SPEC §9 LINE 1) + the frame-0 orbit that the loop tail returns to. */
window.SCENES.push({
  name: 'l1', build(S, K, X) {
    const C = K.C, L = 0, t0 = X.on(L), tN = X.next(L);
    const tIi = S.q(S.kw(L, 'いい人'), 4), tDare = S.kw(L, 'だれも'), tErab = S.kw(L, '選べない'), tSore = S.q(S.kw(L, 'それ'), 4), tAna = S.kw(L, 'あなたの');
    const PH = { x: 540, y: 720 };

    // ---- frame-0 orbit: 24 cards, odd ones hidden inside the phone until the burst
    const burstAt = X.cards.map((c, i) => (i % 2 === 1 ? tIi + Math.floor(i / 2) * (Math.floor(i / 2) < 4 ? S.B / 4 : S.B / 8) - (Math.floor(i / 2) >= 4 ? 3 * S.B / 8 : 0) : -1));
    const speed = [[0, .15], [tIi, .15], [tIi + 1.6, 1.1, 'in'], [tSore - 1e-3, 1.1], [tSore, 0, 'step']];
    const ring = X.ring0 = K.orbit(S, { cx: PH.x, cy: PH.y, rx: 430, ry: 170, tilt: -12, items: X.cards, speed, from: 0, to: tN - .45, seed: 21, phase0: 0 });
    S.auto('orbitSpeed', t => (t < tN ? ring.speed(t) : 0));
    S.auto('orbitPhase', t => ring.phase(Math.min(t, tN)));
    // faint at frame 0 (even cards), hidden odd cards; all to full opacity during the burst
    X.cards.forEach((c, i) => {
      if (i % 2 === 0) { S.tl.set(c.inner, { opacity: .55 }, 0); S.tl.to(c.inner, { opacity: 1, duration: .6, ease: 'power2.out' }, tIi); }
      else S.tl.set(c.inner, { opacity: 0 }, 0);
    });
    // burst: odd cards fly from the phone screen along a 1.25-turn spiral into their slot
    S.frame(t => {
      if (t >= tN - .45) return;
      X.cards.forEach((c, i) => {
        if (i % 2 === 0) return;
        const tb = burstAt[i];
        if (t < tb) { K.place(c, PH.x, PH.y, .3, 0, 150); c.inner.style.opacity = 0; return; }
        const u = Math.min(1, (t - tb) / .5);
        if (u >= 1) { c.inner.style.opacity = 1; return; }
        const e = 1 - Math.pow(1 - u, 2), P = ring.pos(i, t);
        const a0 = Math.atan2(P.y - PH.y, P.x - PH.x), spin = (1 - e) * 1.25 * 2 * Math.PI;
        const rad = Math.hypot(P.x - PH.x, P.y - PH.y) * e;
        const x = PH.x + rad * Math.cos(a0 - spin), y = PH.y + rad * Math.sin(a0 - spin) * .7;
        K.place(c, x, y, (.3 + (c.base * (.62 + .45 * P.d) - .3) * e), P.rot * e, 200);
        c.inner.style.opacity = Math.min(1, u * 3);
      });
    });
    // tuned pop ladder: D minor pentatonic D4 -> D6, panned by destination x
    const lad = ['D4', 'F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5', 'C6', 'D6', 'F6'];
    X.cards.forEach((c, i) => { if (i % 2) { const k = Math.floor(i / 2); S.sfx('tuned_pop', burstAt[i], { note: lad[k], gain: .8, pan: ((ring.pos(i, burstAt[i] + .5).x - 540) / 540) * .7 }); K.glint(S, c, burstAt[i] + .3); } });

    // ---- phone slot reel (0.08-0.80): 10 flips, accelerating, then #B again
    const reel = X.screenCards;
    let t = .08, dt = .09;
    for (let k = 0; k <= 10; k++) {
      const prev = k === 0 ? reel[10] : reel[k - 1], cur = reel[k];
      S.tl.to(prev.inner, { scaleY: .06, duration: dt * .45, ease: 'power2.in' }, t).set(prev, { opacity: 0 }, t + dt * .45);
      S.tl.set(cur, { opacity: 1 }, t + dt * .45).fromTo(cur.inner, { scaleY: .06 }, { scaleY: 1, duration: dt * .55, ease: 'power2.out', immediateRender: false }, t + dt * .45);
      S.sfx('card_flip_tick', t + dt * .45, { gain: .8, pitch: k });
      t += dt; dt = Math.max(.035, dt * .9);
    }

    // ---- camera: spin-up pull-out + roll, then slow dolly in after the freeze
    K.camTo(tIi, { s: .92, r: 4 }, 1.6, 'sine.inOut');
    K.camTo(tAna, { s: .97, r: 0 }, Math.max(.8, tN - tAna - .5), 'sine.inOut');

    // ---- きみ: dizzy at 選べない, relief at あなたの
    X.kimi.dizzy(tErab, tAna + .1);
    X.kimi.mouth_(tErab, 'wavy');
    X.kimi.relief(tAna + .1);
    X.kimi.mouth_(tAna + .3, 'smile');
    X.kimi.look(tAna + .2, 0, 0);
    // phone spinner on 選べない
    const spin = K.svg(10, 10, X.phone.inner, `<circle cx="0" cy="0" r="30" fill="none" stroke="${C.yellow}" stroke-width="6" stroke-dasharray="60 130" stroke-linecap="round"/>`, { left: '150px', top: '300px', opacity: 0 });
    S.tl.set(spin, { opacity: 1 }, tErab).fromTo(spin, { rotation: 0 }, { rotation: 720 * (tSore - tErab), duration: tSore - tErab, ease: 'none' }, tErab).set(spin, { opacity: 0 }, tSore + .5);

    // ---- FREEZE at それ
    const cardsLay = X.lay('cards'), phoneLay = X.lay('phone');
    S.tl.fromTo([cardsLay, phoneLay], { filter: 'saturate(1) brightness(1)' }, { filter: 'saturate(.45) brightness(.8)', duration: 4 / 60, ease: 'none' }, tSore);
    S.tl.to([cardsLay, phoneLay], { filter: 'saturate(1) brightness(1)', duration: .3, ease: 'power2.out' }, tN - .45);
    S.tl.set(K.cam, { dx: 6, dy: -4 }, tSore).set(K.cam, { dx: -5, dy: 3 }, tSore + 1 / 60).set(K.cam, { dx: 0, dy: 0 }, tSore + 2 / 60);
    K.shutter(tSore);
    S.sfx('freeze_shutter', tSore, { gain: 1 });
    S.cue('freeze', tSore);
    const sore = K.word(K.screen, 'それ、', { x: 540, y: 392, size: 70, font: K.F.head, weight: 900 });
    K.popFlip(S, sore, tSore, { x: 540 });
    const ana = K.word(K.screen, 'あなたの\nせいじゃない', { x: 540, y: 575, size: 92, font: K.F.head, weight: 900 });
    K.popFlip(S, ana, tAna, { note: 'D5' });
    // spotlight bloom on きみ
    const spot = K.el('div', { style: { position: 'absolute', left: '240px', top: '880px', width: '600px', height: '600px', borderRadius: '300px', background: `radial-gradient(closest-side, rgba(246,240,228,.14), rgba(246,240,228,0))`, opacity: 0 } }, X.lay('spot', 55));
    S.tl.to(spot, { opacity: 1, duration: .5, ease: 'power2.out' }, tAna).to(spot, { opacity: 0, duration: .4 }, tN - .2);
    S.sfx('shimmer', tAna, { gain: .7, chord: 'Dm9' });
    // HUD up to 100% with the question pop
    X.hud.opacity(1, tAna, .3);
    S.tl.fromTo(X.hud.texts.q1, { scale: 1.12 }, { scale: 1, duration: .3, ease: 'back.out(3)', immediateRender: false }, tAna);
    S.sfx('lock_click', tAna, { gain: .6 });
    // tease bubble + ring segment 1
    const tBub = Math.max(tAna + .6, X.end(L) - .9);
    K.bubble(S, 'じゃあ、なにのせい？', tBub, tN - .1);
    // きみ steps aside for the bubble, then drops out of frame during the transition (returns in L6)
    S.tl.to(X.kimi.h.inner, { x: -170, duration: .45, ease: K.E.camSmall }, tBub - .1);
    S.sfx('whoosh', tBub - .1, { dur: .3, gain: .4, pan: -.3 });
    S.tl.to(X.kimi.h.inner, { y: 700, duration: .4, ease: 'power2.in' }, tN - .45);
    S.tl.set(X.kimi.h, { opacity: 0 }, tN);
    X.hud.fill(0, X.end(L));

    // ---- transition out (0.45 s before L2): cards sucked back into the phone, phone flips away
    const tx = tN - .45;
    S.tl.to([sore, ana], { opacity: 0, y: -30, duration: .25, ease: 'power2.in' }, tx);
    S.frame(t => {
      if (t < tx || t >= tN + .1) return;
      const u = Math.min(1, (t - tx) / .42);
      X.cards.forEach((c, i) => {
        const e = Math.pow(Math.min(1, Math.max(0, u * 1.25 - (23 - i) * .012)), 3);
        const P = ring.pos(i, tx);
        const a0 = Math.atan2(P.y - PH.y, P.x - PH.x), spin2 = e * 1.25 * 2 * Math.PI;
        const rad = Math.hypot(P.x - PH.x, P.y - PH.y) * (1 - e);
        K.place(c, PH.x + rad * Math.cos(a0 + spin2), PH.y + rad * Math.sin(a0 + spin2) * .7, c.base * (.62 + .45 * P.d) * (1 - .7 * e), P.rot * (1 - e), 150);
        c.inner.style.opacity = (1 - Math.max(0, e - .8) * 5).toFixed(3);
      });
    });
    S.sfx('whoosh', tx, { dur: .45, reverse: 1, pan: .5, gain: .9 });
    S.tl.to(X.phone.inner, { scaleX: 0, duration: .18, ease: 'power2.in' }, tN - .22).set(X.phone, { opacity: 0 }, tN - .04);
    S.tl.set(X.cards.map(c => c.inner), { opacity: 0 }, tN);
    K.camSet(tx, { r: -30 }); K.camTo(tx, { r: 0, s: 1 }, .6, K.E.camLand);
    S.cue('reverse_swell', tN, { chord: 'Dm9', len: S.B });

    // ---- SFX + music cues for the section
    for (let tb = 0; tb < tSore; tb += 2 * S.B) S.sfx('heartbeat', tb, { gain: .9 });
    S.cue('S1', 0); S.cue('ostinato', tIi); S.cue('question_motif', S.q(tDare, 4)); S.cue('pad_open', tAna, { from: 800, to: 3000, beats: 2 });
    S.sfx('swirl_bed', 0, { dur: tSore, gain: .8 });
    S.sfx('room_tone', tSore, { dur: tN - tSore });
  },
});
