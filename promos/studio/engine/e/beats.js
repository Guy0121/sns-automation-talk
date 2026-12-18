/* E engine v1, 2026-12-18 — beats.js: ready-made recipes for the common beats of style E (W.beats.*). Load after world.js.
   Each recipe only combines the W API (world.js) the way vox-loss / vox-obey did it by hand, adds the matching sound on the same frame,
   and returns its hit times so the scene can hang more on them. Times you pass should already be on the grid (S.q(t, 4)).
   Reference with examples: API.md §Beats. Copy-paste usage: templates/E/film/s1.js … s8.js.

   W.beats.arrive(n, o)            line n's default: whip to W.LINE_ISL[n-1] at A (+ whoosh), orbit until Z, phrase accents (= main.js idle)
   W.beats.accents(n, o)           a soft pop on every narration phrase of line n (+ ticks inside long phrases) and a tiny punch -> times
   W.beats.whip(t, isl, o)         camera whip to an island framing + whoosh; optional orbit until o.until            -> t + dur
   W.beats.hit(t, k)               punch + shake (+ flash from k >= 2.5) for a visual impact of size k (1 small, 2 medium, 3 huge)
   W.beats.crowd(o)                pegs pop in on a grid, one per step, each with a 'bub' up a pentatonic      -> [{peg, base, tPop, k, u, v}]
   W.beats.tower(o)                coin stack counting up (one coin per step, ticks rising, number on top)    -> {times, top(t), count(t)}
   W.beats.letters(o)              3D letter blocks rising one per step (default 1/8 beat) with 'block' + punch     -> times[]
   W.beats.word3d(o)               one chunky extruded word (W.text3d) + stamp/impact + confetti                -> t
   W.beats.scale(o)                balance scale that slams between tilt keys (scale_slam / scale_tick)        -> {tilt(t), geom(t)}
   W.beats.say(text, o)            DOM tag (pill / stamp / bubble / plain) anchored to a 3D point, with its sound -> o.a
   W.beats.bubble(o)               canvas reaction bubble ('!', '?', '…', 'x', short text) over a point          -> o.a
   W.beats.hero(a, b, o)           hero pose (cheer shrug point think hold wave), held item, hops, face, spin
   W.beats.freeze(a, b, o)         time-stop: whole picture greys out, freeze_hit, music stop cue, held camera
   W.beats.ghost(peg, st, o)       see-through copy of a peg (memory / other self / what-if), tinted
   W.beats.home(o)                 loop ending: camera back on W.cam.CAM0 exactly at D (call in the last line's scene)
*/
(function () {
  'use strict';
  WORLD.extend((W, S) => {
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const B = S.B, D = S.D, D2R = Math.PI / 180;
    const PENTA = ['G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'A6', 'B6'];
    const ISL = n => typeof n === 'string' ? W.ISL[n] : n;
    const beats = {};

    // ---------------------------------------------------------------- camera
    // whip: vox-obey s1234.js ~417 (W.cam.key(tMkt, W.cam.frame('market', {...}), 0.5, 'inOutCubic') + S.sfx('whoosh', tMkt, ...) ~462)
    beats.whip = (t, isl, o = {}) => {
      const dur = o.dur ?? 0.5, I0 = ISL(isl);
      const f = W.cam.frame(I0, { dyaw: o.dyaw ?? 16, pitch: o.pitch ?? 27, d: o.d ?? I0.r * 2.15 * (o.zoom ?? 1), h: o.h, u: o.u, v: o.v, f: o.f });
      W.cam.key(t, f, dur, o.ease || 'inOutCubic', { turns: o.turns || 0 });
      if (o.sound !== false) S.sfx('whoosh', t, { dur: Math.max(0.3, dur), pitch: o.sfxPitch ?? 1, sub: o.sub ?? dur > 0.45, gain: o.gain ?? 0.9 });
      if (o.until) W.cam.orbit(t + dur, o.until, o.rate ?? 6, 0.3);
      return t + dur;
    };
    beats.arrive = (n, o = {}) => {
      const w = W.win(n), isl = o.isl || w.isl;
      if (n > 1) beats.whip(w.A, isl, Object.assign({ dur: 0.6, until: w.last ? D - 1.3 : w.Z - 0.05, rate: 7 }, o));
      else W.cam.orbit(0.2, w.last ? D - 1.3 : w.Z - 0.05, o.rate ?? 4, 0.4);
      if (o.accents !== false) beats.accents(n);
      return w;
    };
    // phrase accents: a placeholder line still has sound on its speech (check.py fails a speech stretch > 3.5 s without SFX, warns > 2 s).
    // o: {notes, gain (0.32), split (1.8 s: longer phrases get ticks inside), punch (true)}
    beats.accents = (n, o = {}) => {
      const ln = S.L[n - 1]; if (!ln) return [];
      const out = [], notes = o.notes || PENTA, phs = ln.phrases && ln.phrases.length ? ln.phrases : [{ t0: ln.t0, t1: ln.t1 }];
      phs.forEach((ph, k) => {
        const d = ph.t1 - ph.t0, m = d > (o.split ?? 1.8) ? Math.ceil(d / 1.4) : 1;
        for (let j = 0; j < m; j++) {
          const t = S.q(ph.t0 + d * j / m, 4); out.push(t);
          if (j === 0) S.sfx('bub', t, { note: notes[(k * 2 + n) % notes.length], gain: o.gain ?? 0.32, pan: (k % 2 ? 0.25 : -0.25) });
          else S.sfx('glance', t, { pitch: 2 * j + k, gain: 0.3, pan: (j % 2 ? 0.3 : -0.3) });
          if (o.punch !== false) W.cam.punch(t, 0.006, 0.08);
        }
      });
      return out;
    };
    // hit: vox-loss s345.js ~555 (shake 22 + punch 0.06 + flash on ×2), ~197 (shake 9 + punch 0.025 on 売らない)
    beats.hit = (t, k = 1) => {
      W.cam.punch(t, 0.012 * k + 0.008, 0.08 + 0.025 * k);
      if (k >= 1.5) W.cam.shake(t, 5 * k, 0.06 + 0.025 * k, 0.006 * k);
      if (k >= 2.5) W.flash(t, 0.1 * k, 0.07);
      return t;
    };

    // ---------------------------------------------------------------- crowd
    // vox-obey s1234.js ~262-330 (30 pegs in trios pop in, one per B/8, elastic scale + hop), vox-loss s12.js ~290 (students, 'bub' per pop)
    // o: {isl, t0, n, cols, du (1.1), dv (1.2), u0, v0 (grid centre), stagger (0.25 of du on odd rows), cells: [[u, v], ...] (exact spots
    //     instead of the grid, e.g. W.ISL.class.seats.map(s => [s.u, s.v])), step (B/4), s (0.75), order: 'rows'|'centre'|'shuffle', notes,
    //     gain, look(k) -> peg options, out (time they pop out; default none), poof (true), seed, mood(st, m, t) -> st (eyes/hands/sat), a, b}
    beats.crowd = (o) => {
      const isl = ISL(o.isl), n = o.cells ? o.cells.length : (o.n || 12), cols = o.cols || Math.ceil(Math.sqrt(n * 1.6)), rows = Math.ceil(n / cols);
      const du = o.du || 1.1, dv = o.dv || 1.2, step = o.step ?? B / 4, s = o.s || 0.75, notes = o.notes || PENTA, r = S.rng(o.seed || 7 + n);
      const cells = [];
      for (let k = 0; k < n; k++) { const row = Math.floor(k / cols), col = k % cols, inRow = Math.min(cols, n - row * cols);
        if (o.cells) { cells.push({ k, row, col, u: o.cells[k][0], v: o.cells[k][1] }); continue; }
        cells.push({ k, row, col, u: (o.u0 || 0) + (col - (inRow - 1) / 2) * du + (row % 2 ? du * (o.stagger ?? 0.25) : 0), v: (o.v0 || 0) + ((rows - 1) / 2 - row) * dv }); }
      let order = cells.map((c, i) => i);
      if (o.order === 'centre') order.sort((a, b) => Math.hypot(cells[a].u, cells[a].v) - Math.hypot(cells[b].u, cells[b].v));
      if (o.order === 'shuffle') order = order.map(i => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      const out = [];
      order.forEach((ci, idx) => {
        const c = cells[ci], tPop = o.t0 + idx * step, base = W.loc(isl, c.u, c.v, 0), peg = W.peg(Object.assign({ s }, o.look ? o.look(c.k) : {}));
        const m = { peg, base, tPop, k: c.k, u: c.u, v: c.v, row: c.row, col: c.col };
        out.push(m);
        const tOut = o.out;
        W.person(peg, t => {
          const u = t - tPop; if (u < 0) return null;
          const ko = tOut !== undefined ? E.inBack(seg(t, tOut + idx * 0.02, tOut + idx * 0.02 + 0.3), 1.5) : 0; if (ko >= 0.999) return null;
          let st = { x: base[0], y: isl.y + hop(u, 0.28, 0.4) + 0.025 * Math.sin(W.lp(t, 1.3) + c.k), z: base[2], floorY: isl.y, yaw: isl.yaw * D2R,
            s: s * Math.max(0.001, E.outElastic(u / 0.5, 0.4)) * (1 - ko), eyes: 'dot', mouth: 'smile', look: -0.1 };
          if (o.mood) st = o.mood(st, m, t) || st;
          return st;
        }, { a: (o.a ?? o.t0) - 0.1, b: tOut !== undefined ? tOut + 0.4 + n * 0.02 : (o.b ?? D + 1), isl: isl.name });
        if (o.sound !== false) S.sfx('bub', tPop, { note: notes[idx % notes.length], gain: o.gain ?? 0.45, pan: clamp(c.u / 6, -0.6, 0.6) });
        if (o.poof !== false) W.burst({ t: tPop, at: base, kind: 'dust', n: 1, r: 0.6, isl: isl.name });
      });
      return out;
    };

    // ---------------------------------------------------------------- number tower (coin stack counting up)
    // vox-loss s345.js ~195-212 (約7ドル / 約3ドル counted up: price_tick per step with rising pitch, punch per tick, coin_catch + sparkle on
    // the total), drawn with W.draw.coinStack + W.draw.coin (props of world.js)
    // o: {at: [x,y,z] floor point | isl + u, v, t0, n (coins), step (B/4), coin (0.11 height per coin), r (0.42), col, label: n => text
    //     (drawn on top, e.g. n => '¥' + n * 100), labelSize (64), out, isl, pitch0 (0), final: 'coin_catch'}
    beats.tower = (o) => {
      const isl = o.isl ? ISL(o.isl) : null, base = o.at || W.loc(isl, o.u || 0, o.v || 0, 0), n = o.n || 8, step = o.step ?? B / 4, ch = o.coin || 0.11, r = o.r || 0.42;
      const times = Array.from({ length: n }, (_, i) => o.t0 + i * step), tEnd = times[n - 1];
      const count = t => { let c = 0; for (const tt of times) if (t >= tt) c++; return c; };
      const out = t => o.out !== undefined ? E.inBack(seg(t, o.out, o.out + 0.3), 1.6) : 0;
      const topY = t => { const c = count(t); if (!c) return 0; const u = t - times[c - 1]; return (c - 1) * ch + ch * E.outBack(clamp(u / 0.12), 2); };
      W.add({ a: o.t0 - 0.3, b: o.out !== undefined ? o.out + 0.4 : D + 1, isl: isl && isl.name, at: [base[0], base[1] + 0.5, base[2]],
        ground: (g, t) => { if (count(t) || t > o.t0 - 0.25) W.shadow(g, base[0], base[1], base[2], r * 1.2 * (1 - out(t)), 0.22); },
        draw: (g, t) => {
          const k = 1 - out(t); if (k < 0.01) return;
          const h = topY(t) * k; if (h > 0.01) W.draw.coinStack(g, base, { h, r: r * k, col: o.col ? W.hex(o.col) : undefined });
          const c = count(t);                                             // the next coin falls in from above
          if (c < n) { const tn = times[c], u = (t - (tn - 0.25)) / 0.25; if (u > 0) W.draw.coin(g, [base[0], base[1] + c * ch + 3.2 * (1 - E.inQuad(u)) + 0.05, base[2]], { r: r * 0.95, n: [0, 1, 0.25] }); }
        } });
      if (o.label) W.add({ a: o.t0, b: o.out !== undefined ? o.out + 0.3 : D + 1, layer: 'front', draw: (g, t) => {
        const c = count(t); if (!c) return; const k = 1 - out(t); if (k < 0.01) return;
        const p = P(base[0], base[1] + topY(t) + 0.55, base[2]); if (p[2] < 0.5) return;
        const pop = 1 + 0.25 * pulse(t, times[c - 1], 0.08) + (t >= tEnd ? 0.25 * pulse(t, tEnd, 0.15) : 0), sz = (o.labelSize || 64) * pop * k;
        g.font = `900 ${sz.toFixed(1)}px "M PLUS Rounded 1c"`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
        const txt = String(o.label(c)); g.lineWidth = sz * 0.2; g.strokeStyle = '#23234A'; g.strokeText(txt, p[0], p[1]); g.fillStyle = c >= n ? '#FFD23F' : '#FFFFFF'; g.fillText(txt, p[0], p[1]); } });
      times.forEach((tt, i) => S.sfx('price_tick', tt, { pitch: (o.pitch0 || 0) + i, gain: 0.7, pan: clamp(base[0] / 20, -0.5, 0.5) }));
      if (o.final !== false) { S.sfx(o.final || 'coin_catch', tEnd + step, { gain: 0.8 }); beats.hit(tEnd + step, 1.5);
        W.burst({ t: tEnd + step, at: [base[0], base[1] + n * ch + 0.3, base[2]], kind: 'sparkle', n: 10, r: 1.2, isl: isl && isl.name }); }
      return { times, count, top: t => [base[0], base[1] + topY(t), base[2]] };
    };

    // ---------------------------------------------------------------- 3D letters
    // vox-obey s5678.js ~48 + ~303 (「全員ストップ」: one block per B/8), vox-loss s678.js ~42 + ~241 (「大きい」: one per B/4, punch per letter ~264)
    // o: {text, at: floor centre of the row, yaw (deg; default the island's front), t0, step (B/8 = 1/8 beat, the films' ripple; B/4 = 16ths;
    //     B/2 = 8th notes, heavy), size (1.2), gap, cols, font, ink, out, isl, pitch0 (0), punch (0.02), sound}
    beats.letters = (o) => {
      const chars = [...o.text], step = o.step ?? B / 8, times = chars.map((_, i) => o.t0 + i * step), isl = o.isl ? ISL(o.isl) : null;
      W.blocks({ text: o.text, at: o.at, yaw: o.yaw ?? (isl ? isl.yaw : 0), size: o.size || 1.2, gap: o.gap, cols: o.cols, font: o.font, ink: o.ink, times, out: o.out, isl: isl && isl.name, jitter: o.jitter });
      const SC = [0, 2, 4, 7, 9, 12, 14, 16];
      times.forEach((t, i) => { if (o.sound !== false) S.sfx('block', t, { pitch: (o.pitch0 || 0) + SC[i % SC.length], gain: 0.85, pan: (i / Math.max(1, chars.length - 1) - 0.5) * 0.6 }); W.cam.punch(t, o.punch ?? 0.02, 0.09); });
      if (o.out !== undefined && o.sound !== false) S.sfx('swish', o.out, { gain: 0.5 });
      return times;
    };
    // vox-obey s1234.js ~324 (3人に2人: W.text3d rise 'up' + confetti burst), vox-loss s345.js ~546 (×2)
    // o: {text, at, h (1.3), yaw, a, b, rise ('up'|'pop'), side, side2, face, lw, depth, layers, isl, confetti (true), sound ('stamp')}
    beats.word3d = (o) => {
      const isl = o.isl ? ISL(o.isl) : null;
      W.text3d(Object.assign({ h: 1.3, yaw: isl ? isl.yaw : 0, rise: 'up' }, o, { isl: isl && isl.name }));
      if (o.sound !== false) { S.sfx(o.sound || 'stamp', o.a, { gain: 0.9 }); S.sfx('impact_small', o.a, { gain: 0.6 }); }
      if (o.confetti !== false) W.burst({ t: o.a + 0.05, at: o.at, kind: 'confetti', n: 22, r: 2.6, col: ['#FF5A5F', '#FFD23F', '#5CC8FF', '#2FC79B'], isl: isl && isl.name });
      beats.hit(o.a, o.k ?? 2);
      return o.a;
    };

    // ---------------------------------------------------------------- balance scale
    // vox-loss s345.js ~490-570 (scale slams on 2倍: W.draw.scale with panDraw, tilt keys with overshoot, scale_slam + shake)
    // o: {at: floor point, yaw (deg), s (1), a, b, keys: [[t, tilt], ...] (tilt rad, + = pan 0 (left) goes down; ±0.45 is a full slam),
    //     col, sat(t), pans(g, i, panPt, t) draws what sits on pan i, isl, sound}
    beats.scale = (o) => {
      const isl = o.isl ? ISL(o.isl) : null, s = o.s || 1, keys = (o.keys || []).slice().sort((x, y) => x[0] - y[0]), yaw = o.yaw ?? (isl ? isl.yaw : 0);
      const tilt = t => { let v = 0, from = 0, tk = -1;
        for (const [kt, kv] of keys) { if (t < kt) break; from = v; v = kv; tk = kt; }
        if (tk < 0) return 0; const u = t - tk, big = Math.abs(v - from) > 0.2;
        return lerp(from, v, E.outBack(clamp(u / (big ? 0.22 : 0.35)), big ? 2.2 : 1.4)) + (big ? 0.05 * Math.sin(u * 22) * Math.exp(-u / 0.25) : 0); };
      W.add({ a: o.a, b: o.b ?? D + 1, isl: isl && isl.name, at: [o.at[0], o.at[1] + 1.3 * s, o.at[2]],
        ground: g => W.shadow(g, o.at[0], o.at[1], o.at[2], 1.0 * s, 0.22),
        draw: (g, t) => { const ui = E.outBack(seg(t, o.a, o.a + 0.3), 1.8); if (ui < 0.01) return;
          W.draw.scale(g, o.at, { s: s * ui, tilt: tilt(t), yaw, col: o.col ? W.hex(o.col) : undefined, sat: o.sat ? o.sat(t) : 1, panDraw: o.pans ? (g2, i, pc) => o.pans(g2, i, pc, t) : undefined }); } });
      if (o.sound !== false) { let prev = 0; for (const [kt, kv] of keys) { const big = Math.abs(kv - prev) > 0.2;
        S.sfx(big ? 'scale_slam' : 'scale_tick', kt, big ? { gain: 0.9 } : { pitch: kv > prev ? 3 : -3, gain: 0.8 }); beats.hit(kt, big ? 2.2 : 0.8); prev = kv; } }
      return { tilt, geom: t => W.scaleGeom(o.at, { s, tilt: tilt(t), yaw }) };
    };

    // ---------------------------------------------------------------- text tags and bubbles
    // vox-loss s345.js ~161 (売らない stamp tags), s678.js ~379 (bubble with a question), vox-obey s1234.js ~250 (役者 stamp)
    // o: {a, b, at: [x,y,z] | t => pt, style: 'pill'|'stamp'|'bubble'|'plain', size, col, bg, rot, dx, dy, sound (auto by style), k (hit size)}
    beats.say = (text, o) => {
      W.tag(text, o);
      const snd = o.sound ?? ({ stamp: 'stamp', pill: 'tuned_pop', bubble: 'bub', plain: 'swish' })[o.style || 'pill'];
      if (snd) S.sfx(snd, o.a, snd === 'bub' ? { note: 'B5', gain: 0.6 } : { gain: 0.8 });
      if ((o.style || 'pill') === 'stamp') beats.hit(o.a, o.k ?? 1.6); else W.cam.punch(o.a, 0.012, 0.1);
      return o.a;
    };
    // vox-obey s1234.js ~197 ('…' bubble at the hero's ear), ~241 ('x' on a wrong answer), ~255 ('？' over the hero)
    // o: {a, b, at: [x,y,z] | t => pt, kind: '!'|'?'|'？'|'…'|'x'| short text, r (0.32 world units), col, bg, rot, sound}
    beats.bubble = (o) => {
      W.add({ a: o.a, b: o.b, layer: 'front', draw: (g, t) => {
        const pt = typeof o.at === 'function' ? o.at(t) : o.at, p = P(...pt); if (p[2] < 0.5) return;
        const sc = E.outBack(seg(t, o.a, o.a + 0.22), 2.6) * (1 - E.inBack(seg(t, o.b - 0.15, o.b), 1.5)); if (sc < 0.02) return;
        W.draw.bubble(g, p[0], p[1], (o.r || 0.32) * p[3] * sc, { kind: o.kind || '!', col: o.col, bg: o.bg, rot: (o.rot || 0) + 0.06 * Math.sin((t - o.a) * 9) * Math.exp(-(t - o.a) / 0.4), tail: o.tail }); } });
      const snd = o.sound ?? ({ '!': 'boing', '！': 'boing', 'x': 'buzzer_wrong', '?': 'question_ping', '？': 'question_ping', '…': 'bub' })[o.kind || '!'] ?? 'bub';
      if (snd) S.sfx(snd, o.a, snd === 'bub' ? { note: 'D6', gain: 0.5 } : { gain: 0.7 });
      return o.a;
    };

    // ---------------------------------------------------------------- hero override
    // vox-loss s12.js ~52-100 (catch / hold / reach: hands lerped from W.restHand to targets, hop, eyes+mouth per beat),
    // vox-obey s5678.js ~390 (blend back into idle with lerp(..., back)). Blends in/out over o.ease s, so a/b need no care.
    // o: {pose: 'cheer'|'shrug'|'point'|'think'|'hold'|'wave'|null, target: [x,y,z] (point / face toward), hold(g, handPt, t) draws an
    //     item in his right hand, hops: [t, ...], hopH (0.3), eyes, mouth, look, face: radians | 'camera' | 'target', spin: [t, turns],
    //     glow (0..1), ease (0.18)}
    beats.hero = (a, b, o = {}) => {
      if (!W.hero) throw new Error('W.beats.hero: FILM.hero is false');
      const HERO = W.hero.peg, ease = o.ease ?? 0.18, dm = W.pegDims({ y: 0, s: HERO.s }, HERO), CH = dm.chest, HD = dm.head, s = HERO.s;
      W.hero.override(a, b, (t, base) => {
        const st = Object.assign({}, base), k = E.inOutCubic(seg(t, a, a + ease)) * (1 - E.inOutCubic(seg(t, b - ease, b)));
        if (k <= 0.001) return st;
        if (o.face !== undefined) {   // a peg with yaw y faces [sin y, cos y]; the camera sits at yaw W.cam.at(t).yaw (deg) from its target
          const fy = o.face === 'camera' ? W.cam.at(t).yaw * D2R : o.face === 'target' && o.target ? Math.atan2(o.target[0] - st.x, o.target[2] - st.z) : o.face;
          st.yaw = lerp(base.yaw, base.yaw + W.wrap180((fy - base.yaw) / D2R) * D2R, k); }
        if (o.spin) { const u = seg(t, o.spin[0], o.spin[0] + 0.45 * (o.spin[1] || 1)); st.yaw += E.inOutCubic(u) * Math.PI * 2 * (o.spin[1] || 1); if (u > 0 && u < 1) st.spinT = u; }
        const pose = o.pose || (o.hold ? 'hold' : null), wav = Math.sin((t - a) * 16);
        const tgt = { cheer: [[-0.45 * s, HD + 0.3, 0.1], [0.45 * s, HD + 0.3, 0.1]], shrug: [[-0.62 * s, CH - 0.02, 0.2], [0.62 * s, CH - 0.02, 0.2]],
          think: [null, [0.1 * s, HD - 0.3 * s, 0.32 * s]], hold: [null, [0.28 * s, CH - 0.05, 0.42 * s]], wave: [null, [(0.5 + 0.08 * wav) * s, HD + 0.15, 0.05]] }[pose];
        if (pose === 'point' && o.target) { const sh = W.local(st, 0.28 * s, CH + 0.05, 0), d = [o.target[0] - sh[0], o.target[1] - sh[1], o.target[2] - sh[2]], m = Math.hypot(...d) || 1;
          const hand = [sh[0] + d[0] / m * 0.62 * s, sh[1] + d[1] / m * 0.62 * s, sh[2] + d[2] / m * 0.62 * s], r = W.restHand(st, HERO, 1);
          st.hands = [null, [lerp(r[0], hand[0], k), lerp(r[1], hand[1], k), lerp(r[2], hand[2], k)]]; if (k > 0.6) st.finger = [1, o.target]; }
        else if (tgt) st.hands = tgt.map((v, i) => { if (!v) return null; const r = W.restHand(st, HERO, i ? 1 : -1), c = W.local(st, v[0], v[1], v[2]); return [lerp(r[0], c[0], k), lerp(r[1], c[1], k), lerp(r[2], c[2], k)]; });
        for (const th of o.hops || []) st.y += hop(t - th, 0.3, o.hopH ?? 0.3);
        if (k > 0.5) { if (o.eyes) st.eyes = o.eyes; if (o.mouth) st.mouth = o.mouth; if (o.look !== undefined) st.look = o.look; }
        if (o.glow) st.glow = o.glow * k;
        if (o.hold) { const hp = st.hands && st.hands[1]; if (hp) { const prev = st.over; st.over = g => { if (prev) prev(g); o.hold(g, hp, t, k); }; } }
        return st;
      });
      for (const th of o.hops || []) S.sfx('boing', th, { gain: 0.5 });
      return b;
    };

    // ---------------------------------------------------------------- freeze (time stop, grey)
    // vox-obey s5678.js L5 (全員: everything halts, music stop, all_stop) and lab-iso (freeze_hit + grey), here as one global grade.
    // o: {sat (0.15 target saturation), fade (0.12 s in), outFade (0.25 s), sound ('freeze_hit'), stop (true: music 'stop' cue at a),
    //     resume: cue name at b ('resume' | 'drop' | null), hold (true: a snap zoom-in on a that relaxes over the freeze)}
    // The camera is NOT stopped: end your W.cam.orbit at a (and key no move inside [a, b]) so the world really stands still.
    beats.freeze = (a, b, o = {}) => {
      const sat = o.sat ?? 0.15, fi = o.fade ?? 0.12, fo = o.outFade ?? 0.25;
      W.grade(a - 0.01, b + fo, t => lerp(1, sat, E.outCubic(seg(t, a, a + fi)) * (1 - E.inOutSine(seg(t, b, b + fo)))));
      W.flash(a, 0.35, 0.06);
      if (o.sound !== false) S.sfx(o.sound || 'freeze_hit', a, { gain: 0.9 });
      S.cue('freeze_ok', a, { dur: b - a + fo });          // check.py: this stillness is intended (no motion FAIL inside)
      if (o.stop !== false) S.cue('stop', a);
      if (o.resume) S.cue(o.resume, b);
      if (o.hold !== false) W.cam.punch(a, 0.035, Math.max(0.2, (b - a) * 0.8));
      return b;
    };

    // ---------------------------------------------------------------- ghost
    // vox-loss s678.js ~374 (the hero's ghost: W.withAlpha(g, alpha, gg => W.drawPeg(...), 'rgba(206,194,255,0.55)')), s12.js ~146 (ghost coins)
    // st(t) -> peg state (as W.person) ; o: {a, b, alpha (0.55), tint ('rgba(206,194,255,0.55)'), isl, sound ('ghost' at a)}
    beats.ghost = (peg, stFn, o = {}) => {
      const tint = o.tint === undefined ? 'rgba(206,194,255,0.55)' : o.tint, alpha = o.alpha ?? 0.55;
      W.add({ a: o.a ?? -1, b: o.b ?? D + 1, isl: o.isl, emit: (t, put) => {
        const st = stFn(t); if (!st) return; st.t = t; const d = W.pegDims(st, peg);
        const al = alpha * E.outCubic(seg(t, o.a ?? -1, (o.a ?? -1) + 0.3)) * (1 - E.inCubic(seg(t, (o.b ?? D + 1) - 0.3, o.b ?? D + 1)));
        put([st.x, st.y + d.h * 0.9, st.z], g => W.withAlpha(g, al, gg => W.drawPeg(gg, peg, st), tint || undefined));
      } });
      if (o.sound !== false && o.a !== undefined) S.sfx(o.sound || 'ghost', o.a, { gain: 0.7 });
    };

    // ---------------------------------------------------------------- loop ending
    // vox-loss s678.js ~391 (W.cam.key(tCam, W.cam.CAM0, D - tCam, 'inOutSine')), vox-obey s5678.js L8 (hero blends back into idle before D)
    // o: {dur (1.25 s; the move ends exactly at D), ease ('inOutSine'), sound (a soft 'swish' at the start)}
    beats.home = (o = {}) => {
      const dur = o.dur ?? 1.25, t = D - dur;
      W.cam.key(t, W.cam.CAM0, dur, o.ease || 'inOutSine');
      if (o.sound !== false) S.sfx('swish', t, { gain: 0.35, pitch: -2 });
      return t;
    };

    W.beats = beats;
  });
})();
