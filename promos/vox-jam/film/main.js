/* vox-jam — studio format, first film. Spec: promos/studio/SPEC-vox-jam.md.
   main.js builds the shared frame (stage, HUD, captions, きみ, phone, frame-0 orbit) and runs the scene files in order.
   Scene files push {name, build(S, K, X)} into window.SCENES. X is the shared context below. */
STUDIO.define({
  phrases: 'phrases.json',
  bpm: 120,
  fonts: ['400 100px "Dela Gothic One"', '700 54px "Zen Kaku Gothic New"', '900 92px "Zen Kaku Gothic New"', '800 44px "M PLUS Rounded 1c"',
    '700 24px "M PLUS Rounded 1c"', '500 52px "Shippori Mincho B1"'],
  build(S) {
    const K = window.K, C = K.C;
    K.stage(S, document.getElementById('root'));
    const X = { K, C };
    X.on = i => S.L[i].t0;                       // voice onset of line i (0-based)
    X.end = i => S.L[i].t1;                      // voice end
    X.next = i => (i + 1 < S.L.length ? S.L[i + 1].t0 : S.D);
    const layers = {};
    X.lay = (name, z = 10, parent) => layers[name] || (layers[name] = K.el('div', { class: 'layer ' + name, style: { position: 'absolute', left: 0, top: 0, width: '1080px', height: '1920px', zIndex: z } }, parent || K.world));

    // ---------------- HUD (SPEC §8.2): texts per act
    const hud = X.hud = K.hud(S);
    hud.text('q1', 'なぜ選べない？');
    hud.text('q2', `犯人は<span class="sus" style="display:inline-flex;align-items:center;gap:6px;background:${C.lilac};color:${C.ink};font-size:36px;height:56px;padding:0 18px;border-radius:28px;border:3px solid ${C.ink}">多すぎ<span class="tick t1" style="width:26px;text-align:center;opacity:0">✓</span><span class="tick t2" style="width:26px;text-align:center;opacity:0">✓</span></span>？`);
    hud.text('q3', 'じゃあ、なぜ？');
    hud.text('q4', '答え！');
    hud.show('q1', 0);

    // ---------------- captions (SPEC §5 exact pages)
    const P = [
      { li: 0, text: 'アプリにいい人が多すぎて、／だれも選べない。', whisper: true },
      { li: 1, text: '試食のジャムを、／24種類にした日と、' }, { li: 1, text: '6種類にした日を／比べた実験があります。' },
      { li: 2, text: '足を止めた人は、／24種類の日が多かった。' }, { li: 2, text: 'でも、そこから／買った人の割合は、' }, { li: 2, text: '10分の1でした。' },
      { li: 3, text: '恋人選びでも、／24人から選んだ人は、' }, { li: 3, text: '6人から選んだ人より、／後の満足が低かった。' },
      { li: 4, text: 'ところが、似た実験を／たくさん集めて平均すると、' }, { li: 4, text: '多すぎる悪さは、／ほぼゼロでした。' },
      { li: 5, text: '選べなくなるのは、／比べにくい時や、' }, { li: 5, text: '自分の好みが／はっきりしない時です。' },
      { li: 6, text: 'つまり答えは、／数が多いからではなく、' }, { li: 6, text: '何で選ぶかが／決まっていないから、' }, { li: 6, text: '選べないのです。' },
      { li: 7, text: 'だから選ぶ前に、／一つだけ決める。' }, { li: 7, text: '顔か、優しさか。' }, { li: 7, text: 'それだけで、／選びやすくなります。' },
    ];
    K.captions(S, P, [['24', C.lilac], ['6', C.mint], ['多すぎて', C.yellow], ['10分の1', C.yellow], ['ほぼゼロ', C.yellow], ['比べにくい', C.yellow],
      ['好み', C.yellow], ['一つだけ', C.yellow], ['何で選ぶか', C.red]]);

    // ---------------- actors shared by several scenes
    const cardsLay = X.lay('cards', 20), phoneLay = X.lay('phone', 30), actors = X.lay('actors', 60);
    X.kimi = K.kimi(S, actors, 540, 1290, { seed: 5 });
    X.kimi.look(0, 0, -4, .01);
    X.phone = K.phone(S, cardsLay, 540, 720);
    X.phone.style.zIndex = 150;            // between the back (z<150) and front (z>150) halves of the orbit
    S.tl.set(X.phone.inner, { rotation: -8 }, 0);
    const PP = S.D / Math.max(1, Math.round(S.D / 3));
    S.frame(t => { if (!X.phone._hold) X.phone.inner.style.translate = `0px ${(6 * Math.sin(2 * Math.PI * t / PP)).toFixed(2)}px`; });
    // hero cards: #A (wavy hair, yellow tint) and #B (bun + glasses, mint tint)
    X.heroSpec = { A: { hair: 5, tint: C.tints[2], glasses: false, seed: 901 }, B: { hair: 1, tint: C.tints[1], glasses: true, seed: 902 } };
    // the 24 orbit cards (index 0 = #B, 1 = #A); 12 faint ones (even index) are visible at frame 0
    X.cards = [];
    for (let i = 0; i < 24; i++) {
      const spec = i === 0 ? X.heroSpec.B : i === 1 ? X.heroSpec.A : { seed: 300 + i * 7 };
      const c = K.card(S, cardsLay, 540, 720, Object.assign({ scale: .9 }, spec));
      c.base = .9; X.cards.push(c);
    }
    // phone screen card #B (static in the slot, x2)
    X.screenCards = [];
    for (let k = 0; k < 11; k++) {      // 10 reel faces + #B
      const spec = k === 10 ? X.heroSpec.B : { seed: 700 + k * 13 };
      const c = K.card(S, X.phone.screenSlot, 120, 170, Object.assign({ scale: 2 }, spec));
      S.tl.set(c, { opacity: k === 10 ? 1 : 0 }, 0);
      X.screenCards.push(c);
    }

    // ---------------- run scenes
    for (const sc of window.SCENES) {
      try { sc.build(S, K, X); } catch (e) { console.error(`scene ${sc.name} failed: ${e.message}\n${e.stack}`); }   // one broken scene must not hide the others
    }
  },
});
