// E engine v1, 2026-12-18 — main.js: the film runner of style E (ミニチュア3D). Generalized from promos/vox-obey/film/main.js.
// Load it LAST in film/index.html (after config.js, props.js and the scene files). It:
//   1. preloads every glyph the film can draw (ASCII, kana, punctuation, the captions/sources/glyphs of FILM, window.GLYPHS of the scenes),
//   2. STUDIO.define -> WORLD.create(S) (window.W), runs every scene in window.SCENES in try/catch (a broken scene is dropped and logged,
//      the film still renders, but the logged error fails make.py render),
//   3. idles the camera on lines no scene claims (whip to W.LINE_ISL[i] + slow orbit; FILM.idle tunes it) and, unless the last line is
//      claimed, settles on W.cam.CAM0 at D (the loop),
//   4. registers the sources (FILM.sources), emits the music skeleton (L1..LN, FILM.music defaults unless a scene emitted the same cue
//      nearby, answer, end) and calls W.finish(). Pure function of t.
// FILM.music (declarative):  [{cue, line (1-based), word (optional), at (s offset, default 0), edge: 'start'|'end' (line edge when no word),
//   div (S.q grid, default 4), data ({vel} for hit), unless (s: skip if a scene emitted the same cue within ± this, default 0.75)}]
// FILM.music (function, exact control): (S, W, h) => { ... } with h = {cue0(name, t, data), has(name, a, b), kwOr(i, word, dflt)}
// FILM.sources: [{text, from (line, 1-based), to (line, default from), dIn (default 0.2), dOut (default 0.2)}] — shown from
//   L[from-1].t0 + dIn to (L[to].t0 | D) - dOut, one at a time, bottom-left. Or a function (S, W) => [{text, a, b}].
(function () {
  const FILM = window.FILM || {};
  const FONTS = FILM.fonts || ['900 64px "Zen Maru Gothic"', '700 64px "Zen Maru Gothic"', '400 100px "Dela Gothic One"', '900 80px "M PLUS Rounded 1c"'];
  const range = (a, b) => { let s = ''; for (let c = a; c <= b; c++) s += String.fromCharCode(c); return s; };
  // every glyph a page might draw (DOM or canvas) must be loaded before the first frame, or the first frames fall back to another font
  const capText = [];
  for (const pages of FILM.captions || []) for (const rows of pages || []) for (const row of rows || []) capText.push(row.t || '');
  if (Array.isArray(FILM.sources)) for (const s of FILM.sources) capText.push(s.text || '');
  const GLYPHS = range(0x20, 0x7e) + range(0x3041, 0x3096) + range(0x30a1, 0x30fc) + '×÷±＋－＝％＄￥？！「」『』（）、。・…〜ー／＆' +
    '出典' + capText.join('') + (FILM.glyphs || '') + (window.GLYPHS || []).join('');

  async function start() {
    try { await Promise.all(FONTS.map(f => document.fonts.load(f, GLYPHS))); } catch (e) { }
    STUDIO.define({
      phrases: 'phrases.json', bpm: FILM.bpm || 120, fonts: FONTS,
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
        const IDLE = Object.assign({ dyaw: 16, pitch: 27, whip: 0.6, rate: 7, ramp: 0.4, whoosh: { dur: 0.5, pitch: 2, gain: 0.7 }, accents: true }, FILM.idle || {});
        const winA = i => i === 0 ? 0 : L[i].t0 - 0.25, winB = i => i + 1 < N ? L[i + 1].t0 - 0.25 : D;
        for (let i = 0; i < N; i++) {
          if (claimed.has(i + 1)) continue;
          const a = winA(i), b = winB(i), last = i === N - 1;
          if (i > 0) { W.cam.key(a, W.cam.frame(W.LINE_ISL[i], { dyaw: IDLE.dyaw, pitch: IDLE.pitch }), IDLE.whip, 'inOutCubic'); if (IDLE.whoosh) S.sfx('whoosh', a, IDLE.whoosh); }
          W.cam.orbit(i ? a + IDLE.whip : 0.2, last ? D - 1.3 : b - 0.05, IDLE.rate, IDLE.ramp);
          if (W.beats && IDLE.accents !== false) W.beats.accents(i + 1);   // a soft pop per narration phrase (no silent speech)
        }
        if (!claimed.has(N)) W.cam.key(D - 1.2, W.cam.CAM0, 1.2, 'inOutSine');   // the loop: last frame = first frame

        // ---------------- sources (one at a time, small, bottom-left)
        const srcs = typeof FILM.sources === 'function' ? FILM.sources(S, W) : (FILM.sources || []).map(s => {
          const from = s.from || 1, to = s.to || from;
          return { text: s.text, a: L[from - 1].t0 + (s.dIn ?? 0.2), b: (to < N ? L[to].t0 : D) - (s.dOut ?? 0.2) };
        });
        for (const s of srcs) W.source(s.text, s.a, s.b);

        // ---------------- music skeleton (score.py reads these; scenes may emit their own build/stop/break/resume/riser/drop/hit/tease/outro)
        const has = (name, a, b) => cueLog.some(c => c.name === name && c.t >= a && c.t < b);
        const kwOr = (i, w, dflt) => { try { return S.kw(i, w); } catch (e) { return dflt; } };
        for (let i = 0; i < N; i++) cue0('L' + (i + 1), L[i].t0);
        if (typeof FILM.music === 'function') FILM.music(S, W, { cue0, has, kwOr });
        else for (const m of FILM.music || []) {
          const ln = L[(m.line || 1) - 1]; if (!ln) { console.error('[main] FILM.music: no line ' + m.line); continue; }
          let t = m.edge === 'end' ? ln.t1 : ln.t0;
          if (m.word) t = kwOr(m.line - 1, m.word, t);
          t = S.q(t + (m.at || 0), m.div || 4);
          const w = m.unless ?? 0.75;
          if (m.cue !== 'answer' && has(m.cue, t - w, t + w)) continue;
          cue0(m.cue, t, m.data || {});
        }
        cue0('end', D);
        S.cue = cue0;
        W.finish();
      },
    });
  }
  start();
})();
