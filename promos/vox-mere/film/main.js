// vox-mere 「何度も見ると、なぜ好きになるのか」 — style C 紙のジオラマ. Contract for scene builders: ../DESIGN.md.
// Loads the extra glyphs, builds the paper stage (world.js), runs every scene in window.SCENES (each in try/catch: a broken scene
// is dropped and logged, the film still renders), idles the camera on lines no scene claims, registers the sources, and emits the
// music cues (L1..L8 + intro/groove/lift/stop/break/riser/answer/outro/end unless a scene emitted its own). Pure function of t.
(function () {
  const FONTS = ['700 100px "Kaisei Decol"', '400 100px "Zen Antique Soft"', '600 100px "Klee One"'];
  const range = (a, b) => { let s = ''; for (let c = a; c <= b; c++) s += String.fromCharCode(c); return s; };
  // every glyph a page might draw must be loaded before the first frame, or the first frames fall back to another font
  const GLYPHS = range(0x20, 0x7e) + range(0x3041, 0x3096) + range(0x30a1, 0x30fc) + '×÷±＋－＝％？！「」『』（）、。・…〜ー／＆♡' +
    '出典回正楽好取違気持見慣頭処理勘答何度会話女性大学授業実験来座数魅力的評価一言上物考研究効果止飽最初思人間授変十五少長居終' + (window.GLYPHS || []).join('');

  async function start() {
    try { await Promise.all(FONTS.map(f => document.fonts.load(f, GLYPHS))); } catch (e) { }
    STUDIO.define({
      phrases: 'phrases.json', bpm: 120, fonts: FONTS,
      build(S) {
        const W = WORLD.create(S); window.W = W;
        const L = S.L, D = S.D, N = L.length;
        // remember which cues the scenes emit, so the defaults below only fill gaps
        const cueLog = [], cue0 = S.cue;
        S.cue = (name, t, data) => { cueLog.push({ name, t }); return cue0(name, t, data); };
        const claimed = new Set();
        for (const sc of window.SCENES || []) {
          W._scene = sc.name || 'scene';
          try { sc.build(S, W); (sc.lines || []).forEach(l => claimed.add(l)); }
          catch (e) { console.error('[scene ' + W._scene + '] build failed, dropped: ' + (e && e.stack || e)); W.dropScene(W._scene); }
        }
        W._scene = 'main';

        // ---------------- idle camera on unclaimed lines: drift across the (empty) stage, alternating sides
        for (let i = 0; i < N; i++) {
          if (claimed.has(i + 1)) continue;
          const { A, Z } = W.win(i + 1), sd = i % 2 ? 1 : -1;
          W.cam.key(A, { x: 60 * sd, y: -20, z: 70, r: -0.8 * sd }, 0.7, 'power2.inOut');
          W.cam.key(A + 0.7, { x: -40 * sd, y: 10, z: 120, r: 0.6 * sd }, Math.max(0.3, Z - A - 0.7), 'sine.inOut');
          S.sfx('rustle', A, { dur: 0.4, gain: 0.5 });
        }
        // the loop: the camera must be HOME at D (L8's scene keys it; if it does not, do it here)
        {
          const c = W.cam.base(D), h = W.cam.HOME;
          if (Math.abs(c.x - h.x) + Math.abs(c.y - h.y) + Math.abs(c.z - h.z) + Math.abs(c.r - h.r) > 0.5) W.cam.key(D - 1.1, h, 1.1, 'power2.inOut');
        }
        // the curtain dips at the end (L8's scene usually keys it; default: close by D - 0.7)
        if (!W.curtain.keys.some(k => k.t > L[N - 1].t0 && k.t < D - 0.56)) W.curtain.key(D - 1.3, { c: 1 }, 0.6, 'power2.in');

        // ---------------- sources (one at a time, small, top-left)
        W.source('Moreland & Beach (1992)', L[1].t0 + 0.3, L[4].t0 - 0.25);
        W.source('Bornstein & D\'Agostino (1992)', L[4].t0 + 0.15, L[5].t0 - 0.25);
        W.source('Bornstein, Kale & Cornell (1990)', L[5].t0 + 0.15, L[6].t0 - 0.25);

        // ---------------- music skeleton (sound.py reads these; scenes may emit their own stop/break/riser/answer/hit)
        const has = (name, a, b) => cueLog.some(c => c.name === name && c.t >= a && c.t < b);
        for (let i = 0; i < N; i++) cue0('L' + (i + 1), L[i].t0);
        cue0('intro', 0);
        if (!has('groove', L[1].t0 - 1, L[2].t0)) cue0('groove', S.q(L[1].t0, 1));
        if (!has('lift', L[4].t0 - 1, L[5].t0)) cue0('lift', S.q(L[4].t0, 1));
        if (!has('stop', L[5].t0 - 1, L[5].t0 + 1)) cue0('stop', S.q(L[5].t0 - 0.06, 4));
        let brk = L[5].t0 + 0.6;
        try { brk = S.kw(5, '見せすぎ'); } catch (e) { }
        if (!has('break', L[5].t0 - 0.5, L[6].t0)) cue0('break', S.q(brk, 2));
        let ans = L[6].t0 + 2.5;
        try { ans = S.q(S.kw(6, '取り違え'), 4); } catch (e) { }
        if (!has('riser', L[6].t0 - 1, ans)) cue0('riser', S.q(L[6].t0, 2));
        if (!has('answer', L[6].t0, L[7].t0)) cue0('answer', ans);
        if (!has('outro', L[7].t0 - 1, D)) cue0('outro', S.q(L[7].t0 - 0.25, 2));
        cue0('end', D);
        S.cue = cue0;
        W._scene = 'world';
        W.finish();
      },
    });
  }
  start();
})();
