/* Studio format engine (owner 2026-12-16: 「一旦今までの作り方を忘れて超ハイクオリティな解説動画」).
   Spec of the first film: promos/studio/SPEC-vox-jam.md. A film is promos/<slug>/film/index.html that loads GSAP, this file,
   kit.js and its scene files, then calls STUDIO.define({...}).

   Determinism: ONE paused GSAP timeline holds every tween; the renderer seeks it frame by frame. Things that are easier as a
   pure function of time (orbits, camera drift, grain, liquid surfaces) register S.frame(fn) callbacks that run after every seek.
   Never Math.random (use S.rng), never CSS transitions/animations, never repeat:-1.

   STUDIO.define({ phrases: 'phrases.json', bpm: 120, fonts: [...], build(S) {...} })

   S.tl                 master timeline (paused)
   S.L[i]               line i: {t0, t1, text, phrases:[{t0,t1,text}]}
   S.kw(i, word, n=0)   onset of the n-th occurrence of `word` in line i (inside its phrase, by character share)
   S.kwEnd(i, word)     end of that word
   S.B                  one beat (s). S.q(t, div=4) nearest 1/div beat; S.qUp(t, div) next grid point >= t
   S.sfx(type, t, {gain, pan, pitch, dur, ...params})   sound effect (names: SPEC §11)
   S.cue(name, t, data) music arrangement cue (SPEC §10.3 sections)
   S.auto(name, fn)     per-frame automation exported to the audio renderer (fn(t) -> number), sampled at 60 Hz
   S.frame(fn)          callback(t) after every seek (pure function of t)
   S.rng(seed)          deterministic random in [0,1)
*/
(function () {
  function rng(seed) {   // mulberry32
    let a = (seed >>> 0) || 1;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const strip = s => s.replace(/[、。？！\s]/g, '');

  async function define(def) {
    try {
      gsap.ticker.lagSmoothing(0);
      gsap.ticker.sleep();
      if (window.CustomEase) gsap.registerPlugin(CustomEase);
      ['DrawSVGPlugin', 'MorphSVGPlugin', 'MotionPathPlugin'].forEach(p => window[p] && gsap.registerPlugin(window[p]));
      const T = await (await fetch(def.phrases || 'phrases.json')).json();
      const missing = [];
      const sample = T.lines.map(l => l.text).join('') + '0123456789？！％分の1/顔優しさ答え何で選ぶか多い種類人試食満足足を止めた犯人はじゃあなぜ';
      for (const f of def.fonts || []) {
        try { await document.fonts.load(f, sample); } catch (e) { }
        if (!document.fonts.check(f, 'あ')) missing.push('font ' + f);
      }
      await document.fonts.ready;
      const bpm = def.bpm || 120, B = 60 / bpm, events = [], cues = [], frames = [], autos = {};
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
      const kwCache = {};
      function kwPos(i, word, n = 0) {
        const key = i + '|' + word + '|' + n;
        if (kwCache[key]) return kwCache[key];
        const ln = T.lines[i];
        let seen = 0;
        for (const p of ln.phrases) {
          let from = 0, idx;
          while ((idx = p.text.indexOf(word, from)) >= 0) {
            if (seen === n) {
              const before = strip(p.text.slice(0, idx)).length, len = strip(word).length || 1, tot = strip(p.text).length || 1;
              const d = p.t1 - p.t0, r = [p.t0 + d * before / tot, p.t0 + d * Math.min(1, (before + len) / tot)];
              return (kwCache[key] = r);
            }
            seen++; from = idx + word.length;
          }
        }
        throw new Error(`keyword "${word}" #${n} not found in line ${i + 1}: ${ln.text}`);
      }
      const S = {
        tl, T, L: T.lines, D: T.D, B, bpm, rng, gsap, provisional: !!T.provisional,
        kw: (i, w, n) => kwPos(i, w, n)[0], kwEnd: (i, w, n) => kwPos(i, w, n)[1],
        q: (t, div = 4) => Math.round(t / (B / div)) * (B / div),
        qUp: (t, div = 4) => Math.ceil(t / (B / div) - 1e-6) * (B / div),
        sfx: (type, t, o = {}) => { if (t >= -0.5 && t <= T.D + 0.5) events.push(Object.assign({ type, t: +t.toFixed(4), gain: 1, pan: 0, pitch: 0, dur: 0 }, o, { t: +t.toFixed(4) })); },
        cue: (name, t, data = {}) => cues.push(Object.assign({ name, t: +t.toFixed(4) }, data)),
        auto: (name, fn) => { autos[name] = fn; },
        frame: fn => frames.push(fn),
      };
      def.build(S);
      tl.set({}, {}, T.D);
      events.sort((a, b) => a.t - b.t); cues.sort((a, b) => a.t - b.t);
      const automation = {};
      for (const k in autos) { const arr = []; for (let f = 0; f <= Math.ceil(T.D * 60); f++) arr.push(+(+autos[k](f / 60) || 0).toFixed(4)); automation[k] = arr; }
      window.__film = {
        D: T.D, events, missing, provisional: !!T.provisional,
        music: { bpm, cues, D: T.D, lines: T.lines.map(l => [l.t0, l.t1]), automation },
        seek: t => { t = Math.min(Math.max(t, 0), T.D); tl.time(Math.max(t, 1e-4), false); for (const f of frames) f(t); },   // 1e-4: zero-length sets at 0 must render on frame 0   // returns nothing (Playwright serializes return values)
      };
      window.__film.seek(0);
    } catch (e) { window.__initError = String(e && e.stack || e); console.error(e); }
  }
  window.STUDIO = { define, rng };
})();
