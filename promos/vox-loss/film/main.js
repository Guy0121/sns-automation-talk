// vox-loss 「失う痛みは、得る喜びより大きいのか」 — style E ミニチュア3D. Contract for scene builders: ../DESIGN.md.
// Loads the extra glyphs, builds the world (world.js), runs every scene in window.SCENES (each in try/catch: a broken scene is
// dropped and logged, the film still renders), idles the camera on lines no scene claims, registers the sources, and emits the
// music skeleton cues (L1..L8 plus default stop/break/riser/drop/outro unless a scene emitted its own). Pure function of t.
(function () {
  const FONTS = ['900 64px "Zen Maru Gothic"', '700 64px "Zen Maru Gothic"', '400 100px "Dela Gothic One"', '900 80px "M PLUS Rounded 1c"'];
  const range = (a, b) => { let s = ''; for (let c = a; c <= b; c++) s += String.fromCharCode(c); return s; };
  // every glyph a page might draw (DOM or canvas) must be loaded before the first frame, or the first frames fall back to another font
  const GLYPHS = range(0x20, 0x7e) + range(0x3041, 0x3096) + range(0x30a1, 0x30fc) + '×÷±＋－＝％＄￥？！「」『』（）、。・…〜ー／＆' +
    '出典実験約売払倍失得大小額差研究自分物損持買反論同手放痛喜答特事勝今聞時拾忘落何日頭離半学生配感' + (window.GLYPHS || []).join('');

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

        // ---------------- idle camera on unclaimed lines: whip to the line's island and orbit slowly
        const winA = i => i === 0 ? 0 : L[i].t0 - 0.25, winB = i => i + 1 < N ? L[i + 1].t0 - 0.25 : D;
        for (let i = 0; i < N; i++) {
          if (claimed.has(i + 1)) continue;
          const a = winA(i), b = winB(i), last = i === N - 1;
          if (i > 0) { W.cam.key(a, W.cam.frame(W.LINE_ISL[i], { dyaw: 16, pitch: 27 }), 0.6, 'inOutCubic'); S.sfx('whoosh', a, { dur: 0.5, pitch: 2, gain: 0.7 }); }
          W.cam.orbit(i ? a + 0.6 : 0.2, last ? D - 1.3 : b - 0.05, 7, 0.4);
        }
        if (!claimed.has(N)) W.cam.key(D - 1.2, W.cam.CAM0, 1.2, 'inOutSine');   // the loop: last frame = first frame

        // ---------------- sources (one at a time, small, bottom-left)
        W.source('Kahneman, Knetsch & Thaler (1990)', L[1].t0 + 0.3, L[4].t0 - 0.2);
        W.source('Brown, Imai, Vieider & Camerer (2024)', L[4].t0 + 0.2, L[5].t0 - 0.2);
        W.source('Gal & Rucker (2018) ほか／反論もあり', L[5].t0 + 0.2, L[6].t0 - 0.2);

        // ---------------- music skeleton (sound.py reads these; scenes may emit their own stop/break/riser/drop/tease/hit)
        const has = (name, a, b) => cueLog.some(c => c.name === name && c.t >= a && c.t < b);
        for (let i = 0; i < N; i++) cue0('L' + (i + 1), L[i].t0);
        if (!has('build', L[3].t0 - 1, L[4].t0)) cue0('build', S.q(L[3].t0, 1));
        let brk = L[5].t0;
        try { brk = S.kw(5, '小さな額'); } catch (e) { }
        if (!has('stop', L[5].t0 - 1, L[5].t0 + 1) && !has('break', L[5].t0 - 1, L[5].t0 + 0.4)) cue0('stop', S.q(L[5].t0 - 0.06, 4));
        if (!has('break', L[5].t0 - 1, L[6].t0)) cue0('break', S.q(brk, 2));
        let ans = L[6].t0 + 0.9;
        try { ans = S.q(S.kw(6, '大きい'), 4); } catch (e) { }
        if (!has('riser', L[5].t1 - 3, ans)) cue0('riser', S.q(Math.max(L[5].t1 - 1.6, brk + 1), 2));
        if (!has('stop', L[6].t0 - 0.7, ans)) cue0('stop', S.q(L[6].t0 - 0.08, 4));
        if (!has('drop', L[6].t0 - 0.5, L[7].t0)) cue0('drop', ans);
        cue0('answer', ans);
        if (!has('outro', L[7].t0 - 1, D)) cue0('outro', S.q(L[7].t0 - 0.25, 2));
        cue0('end', D);
        S.cue = cue0;
        W.finish();
      },
    });
  }
  start();
})();
