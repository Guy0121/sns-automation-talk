// C engine v1, 2026-12-18 — main.js: the film runner of style C 紙のジオラマ. Generalized from promos/vox-mere/film/main.js.
// Load it LAST in film/index.html (after config.js, props.js and the scene files). It:
//   1. preloads every glyph the film can draw (ASCII, kana, punctuation, the narration, FILM.captions / sources / glyphs, window.GLYPHS),
//   2. STUDIO.define -> WORLD.create(S) (window.W), runs every scene in window.SCENES in try/catch (a broken scene is dropped and logged,
//      the film still renders, but the logged error fails make.py render),
//   3. idles the camera on lines no scene claims (drift over the base backdrop + one paper accent per phrase, FILM.idle),
//   4. the loop: camera HOME at D and the curtain dip, unless the last line's scene keyed them,
//   5. registers the sources (FILM.sources), emits the music skeleton (L1..LN, FILM.music defaults unless a scene emitted the same cue,
//      end) and calls W.finish(). Pure function of t.
// FILM.music (declarative): [{cue, line (1-based), word (optional keyword of that line), at (s offset, default 0), edge: 'start'|'end',
//   div (S.q grid, default 4), data, unless ([a, b] s offsets around t, default: the whole line window [line start - 1, next line start))}]
//   — a cue without line (e.g. intro) sits at `at` seconds. Default = DEFAULT_MUSIC below (the vox-mere skeleton).
// FILM.music (function, exact control): (S, W, h) => { ... } with h = {cue0(name, t, data), has(name, a, b), kwOr(i, word, dflt)}
// FILM.sources: [{text, from (line, 1-based), to (line, default from), dIn (default 0.2), dOut (default 0.25)}] — shown from
//   L[from-1].t0 + dIn to (L[to].t0 | D) - dOut, one at a time, top-left. Or a function (S, W) => [{text, a, b}].
(function () {
  const FILM = window.FILM || {};
  const FONTS = FILM.fonts || ['700 100px "Kaisei Decol"', '400 100px "Zen Antique Soft"', '600 100px "Klee One"'];
  const range = (a, b) => { let s = ''; for (let c = a; c <= b; c++) s += String.fromCharCode(c); return s; };
  const DEFAULT_MUSIC = [
    { cue: 'intro', at: 0, div: 0 },                       // L1 whisper: felt EP + music box (always at 0)
    { cue: 'groove', line: 2, div: 1 },                     // pizz bass, felt EP comp, shaker
    { cue: 'lift', line: 5, div: 1 },                       // bowed strings + glock arps
    { cue: 'stop', line: 6, at: -0.06, div: 4 },            // dead stop before the twist (ところが)
    { cue: 'break', line: 6, at: 0.6, div: 2 },             // wilting music box (set word: '<twist keyword>')
    { cue: 'riser', line: 7, div: 2 },                      // climbing pizz into the answer
    { cue: 'answer', line: 7, at: 2.5, div: 4 },            // the warm Fmaj9 (set word: '<answer keyword>', at: 0)
    { cue: 'outro', line: 8, at: -0.25, div: 2 },           // light groove + the pickup into frame 0
  ];

  async function start() {
    // every glyph a page might draw must be loaded before the first frame, or the first frames fall back to another font
    const txt = [];
    try { const ph = await (await fetch('phrases.json')).json(); for (const l of ph.lines) txt.push(l.text); } catch (e) { }
    for (const pages of FILM.captions || []) for (const rows of pages || []) for (const row of rows || []) txt.push(row.t || '');
    if (Array.isArray(FILM.sources)) for (const s of FILM.sources) txt.push(s.text || '');
    const GLYPHS = range(0x20, 0x7e) + range(0x3041, 0x3096) + range(0x30a1, 0x30fc) + '×÷±＋－＝％？！「」『』（）、。・…〜ー／＆♡' +
      '出典' + txt.join('') + (FILM.glyphs || '') + (window.GLYPHS || []).join('');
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

        // ---------------- idle camera on unclaimed lines: drift across the (empty) stage, alternating sides, + a paper accent per phrase
        const IDLE = Object.assign({ accents: true }, FILM.idle || {});
        for (let i = 0; i < N; i++) {
          if (claimed.has(i + 1)) continue;
          const { A, Z } = W.win(i + 1), sd = i % 2 ? 1 : -1;
          W.cam.key(A, { x: 60 * sd, y: -20, z: 70, r: -0.8 * sd }, 0.7, 'power2.inOut');
          W.cam.key(A + 0.7, { x: -40 * sd, y: 10, z: 120, r: 0.6 * sd }, Math.max(0.3, Z - A - 0.7), 'sine.inOut');
          S.sfx('rustle', A, { dur: 0.4, gain: 0.5 });
          if (IDLE.accents) (L[i].phrases || []).forEach((p, k) => {
            const t = S.q(p.t0, 4), x = 300 + ((k * 0.618) % 1) * 480, y = 520 + (k % 2) * 160;
            W.burst({ t, x, y, kind: k % 2 ? 'stars' : 'hearts', n: 6, up: 220, spread: 140, dur: 0.9, layer: 'near', seed: 900 + i * 10 + k, size: 0.8 });
            S.sfx('pon', t, { note: ['C5', 'E5', 'G5', 'A5', 'C6'][k % 5], gain: 0.55, pan: (x - 540) / 900 });
            S.sfx('sparkle', t + 0.04, { gain: 0.35 });
          });
        }
        // the loop: the camera must be HOME at D (the last line's scene keys it; if it does not, do it here)
        {
          const c = W.cam.base(D), h = W.cam.HOME;
          if (Math.abs(c.x - h.x) + Math.abs(c.y - h.y) + Math.abs(c.z - h.z) + Math.abs(c.r - h.r) > 0.5) W.cam.key(D - 1.1, h, 1.1, 'power2.inOut');
        }
        // the curtain dips at the end (the last line's scene usually keys it; default: close by D - 0.7)
        if (W.curtain.CUR0 > 0 && !W.curtain.keys.some(k => k.t > L[N - 1].t0 && k.t < D - 0.56)) W.curtain.key(D - 1.3, { c: 1 }, 0.6, 'power2.in');

        // ---------------- sources (one at a time, small, top-left)
        const srcs = typeof FILM.sources === 'function' ? FILM.sources(S, W) : (FILM.sources || []).map(s => {
          const from = s.from || 1, to = s.to || from;
          return { text: s.text, a: L[from - 1].t0 + (s.dIn ?? 0.2), b: (to < N ? L[to].t0 : D) - (s.dOut ?? 0.25) };
        });
        for (const s of srcs) W.source(s.text, s.a, s.b);

        // ---------------- music skeleton (score.py reads these; scenes may emit their own stop/break/riser/answer/hit/letter)
        const has = (name, a, b) => cueLog.some(c => c.name === name && c.t >= a && c.t < b);
        const kwOr = (i, w, dflt) => { try { return S.kw(i, w); } catch (e) { return dflt; } };
        for (let i = 0; i < N; i++) cue0('L' + (i + 1), L[i].t0);
        if (typeof FILM.music === 'function') FILM.music(S, W, { cue0, has, kwOr });
        else for (const m of FILM.music || DEFAULT_MUSIC) {
          if (!m.line) { cue0(m.cue, m.at || 0, m.data || {}); continue; }
          const li = Math.min(m.line, N) - 1, ln = L[li];
          if (!ln) { console.error('[main] FILM.music: no line ' + m.line); continue; }
          let t = m.edge === 'end' ? ln.t1 : ln.t0;
          if (m.word) t = kwOr(li, m.word, t);
          t = m.div === 0 ? t + (m.at || 0) : S.q(t + (m.at || 0), m.div || 4);
          const [ua, ub] = m.unless ? [t + m.unless[0], t + m.unless[1]] : [ln.t0 - 1, li + 1 < N ? L[li + 1].t0 : D + 1];
          if (has(m.cue, ua, ub)) continue;
          cue0(m.cue, t, m.data || {});
        }
        cue0('end', D);
        S.cue = cue0;
        W._scene = 'world';
        W.finish();
      },
    });
  }
  start();
})();
