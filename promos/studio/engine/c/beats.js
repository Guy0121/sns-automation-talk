// C engine v1, 2026-12-18 — beats.js: W.beats.*, ready-made recipes for the common beats of style C 紙のジオラマ. Each recipe registers
// ordinary W.add items (so W.dropScene still removes them), emits its own sounds on the same frame as each impact (snapped to the 120 BPM
// grid), and returns handles. The art and the timing habits come from promos/vox-mere's scene files. Reference: API.md §12.
// Load after engine/c/world.js and before film/config.js. Every recipe is a pure function of t (no Math.random, no timers).
//
//   W.beats.set(kind, o)        a pop-up set (several layers) that lands at o.a and folds flat at o.z  — kinds: street classroom meadow room
//                               rosette night grey  + FILM.sets / WORLD.set(name, fn)
//   W.beats.pageTurn(t, o)      the sounds of a page change (page flip, folds, rustle)
//   W.beats.actor(kind, o)      a paper puppet with declarative moves: path (walk / hop / slide), hops, look, eyes, mouth, arms, heart
//   W.beats.letters(text, t, o) cut-paper letters standing up one per 16th (+ the music's 'letter' ladder)
//   W.beats.card(o)             a big card that flips between faces (label swap) on given times
//   W.beats.tally(o)            chalk tally marks 正 drawn on 16ths (optionally on a blackboard)
//   W.beats.heartMeter(o)       a standalone heart that fills / greys / wilts on given times
//   W.beats.hearts(t, o)        a burst of paper hearts (+ heart_pop, sparkle);  W.beats.confetti(t, o);  W.beats.blowAway(t, o)
//   W.beats.balloons(o)         heart balloons tied to a hand, one per time
//   W.beats.say(o)              a speech / thought balloon with hand-written text (or any markup)
//   W.beats.tag(o)              a small paper label that stands up on a hinge
//   W.beats.dayCycle(o)         the sun/moon wheel + night sheet + light: days pass (returns nightAt(t) for the sets)
//   W.beats.curtainCut(t, o)    the drop curtain closes at t, holds, reopens (a scene change behind it)
//   W.beats.camTo(t, [x, y], z, o) / W.beats.push(a, b, [x, y], z0, z1)   camera moves with their swish
//   W.beats.loopOut(o)          the last line's ending: curtain dip + camera HOME exactly at D (the loop)
//   W.beats.accents(line, o)    one small paper pop per narration phrase (fills a line that has little else)
(function () {
  'use strict';
  const SETS = {};
  WORLD.set = (name, fn) => { SETS[name] = fn; };        // register a set kind: fn(W, o, S) -> [{layer, svg, update, name, z, w, h, ax, ay, x, y}]

  WORLD.extend((W, S, FILM, U) => {
    const { C, P, kf, seg, E, clamp, lerp, hop, pulse, lp, TAU, spring, bump, mix } = W;
    const Dw = W.draw, sh = W.shape, q = S.q, D = S.D, B = S.B;
    const f1 = v => (+v).toFixed(1), f2 = v => (+v).toFixed(2), f3 = v => (+v).toFixed(3);
    const tri = (t, t0, w) => Math.max(0, 1 - Math.abs(t - t0) / w);
    const pan = x => clamp((x - 540) / 700, -0.7, 0.7);
    const NOTES = ['C5', 'E5', 'G5', 'A5', 'C6', 'E6', 'G6'];
    const BT = {};
    W.beats = BT;
    for (const nm in FILM.sets || {}) SETS[nm] = FILM.sets[nm];

    // =========================================================================================== sets (pop-up book pages)
    const winCol = (n, i) => ((i * 7) % 5 < 3 ? mix(C.ink, '#F6D27A', n * 1.15) : mix(C.ink, '#E9B65C', n * 0.6));
    const skyline = (grey) => {
      const r = grey ? ['#9F988E', '#857E75', '#B5AEA4'] : [C.terra, C.teal, C.mustardD, C.terraD, C.teal, C.mustard];
      const wl = grey ? ['#C9C2B8', '#BDB6AC', '#D2CBC1'] : ['#F1DDBA', '#EFD2B0', C.cream];
      return `${P('M-200 910C120 740 380 820 600 770C820 720 1000 800 1280 750V910Z', grey ? '#A8A299' : C.sage)}${P('M-200 910C200 820 500 870 700 840C900 810 1100 860 1280 830V910Z', grey ? '#968F86' : '#86A985')}
        ${Dw.house(40, 912, 170, 250, { roof: r[0 % r.length], wall: grey ? wl[0] : C.cream })}${Dw.house(232, 912, 120, 340, { roof: r[1 % r.length], wall: wl[0] })}${Dw.house(372, 912, 190, 200, { flat: true, roof: r[2 % r.length], wall: grey ? wl[2] : C.cream })}
        ${Dw.house(590, 912, 150, 290, { roof: r[3 % r.length], wall: wl[1] })}${Dw.house(764, 912, 220, 220, { roof: r[4 % r.length], wall: grey ? wl[2] : C.cream })}${Dw.house(1000, 912, 150, 300, { roof: r[5 % r.length], wall: grey ? wl[0] : C.cream })}`;
    };
    SETS.street = (W2, o) => {
      const night = o.night || (() => 0), grey = !!o.grey;
      const pieces = [
        { layer: 'far', name: 'skyline', svg: skyline(grey), update(t, it) { const n = night(t); (it._w || (it._w = it.qa('.win'))).forEach((w, i) => w.setAttribute('fill', winCol(n, i))); } },
        { layer: 'back', name: 'street', svg: `${P('M-300 906H1380V1010H-300Z', grey ? '#A39C92' : '#B39A78')}<path d="M-300 958H1380" stroke="${C.creamL}" stroke-width="7" stroke-dasharray="40 34" opacity=".8"/>
          ${P('M-300 1006H1380V1500H-300Z', grey ? '#CFC8BD' : '#E7D4AF', '', 'gr2')}<path d="M-300 1010H1380" stroke="${C.kraftD}" stroke-width="8"/>${[...Array(14)].map((_, i) => `<path d="M${-260 + i * 110} 1016L${-300 + i * 120} 1500" stroke="${C.kraft}" stroke-width="3" opacity=".5"/>`).join('')}
          ${Dw.tree(150, 1012, 1.05, grey ? '#9AA39C' : C.teal, grey ? '#7E8780' : C.tealD)}${Dw.tree(966, 1012, 0.95, grey ? '#9AA39C' : '#3C9A92', grey ? '#7E8780' : C.tealD)}${Dw.lamp(316, 1012, 400)}`,
          update(t, it) { const g = it._g || (it._g = it.q('.lampGlass')); if (g) g.setAttribute('fill', mix('#E9D7A8', '#FFE48A', night(t))); } },
      ];
      if (o.busStop) pieces.push({ layer: 'mid', name: 'bus stop', svg: Dw.busStop(600, 1150) });
      if (o.flowers !== false) pieces.push({ layer: 'near', name: 'flowers', svg: `${Dw.grass(90, 1000, 1238, grey ? '#8E968F' : C.teal, 44)}${grey ? '' : `${Dw.flower(392, 1214, 1.1, C.rose)}${Dw.flower(452, 1226, 0.85, C.mustard)}${Dw.flower(612, 1222, 0.9, C.creamL)}${Dw.flower(880, 1214, 1.05, C.rose)}`}` });
      return pieces;
    };
    SETS.grey = (W2, o) => SETS.street(W2, Object.assign({}, o, { grey: true }));
    SETS.classroom = (W2, o) => {
      const night = o.night || (() => 0);
      return [
        { layer: 'sky', name: 'wall', svg: `${P('M-300 -100H1380V1500H-300Z', C.wall, '', 'gr2')}${[...Array(20)].map((_, i) => `<rect x="${-280 + i * 84}" y="-100" width="26" height="1600" fill="${C.wallD}" opacity=".45"/>`).join('')}
          ${P('M-300 880H1380V1500H-300Z', C.kraft)}<path d="M-300 886H1380" stroke="${C.kraftD}" stroke-width="10"/>${[...Array(16)].map((_, i) => `<path d="M${-280 + i * 100} 900V1500" stroke="${C.kraftD}" stroke-width="3" opacity=".5"/>`).join('')}
          ${Dw.window(118, 300, 150, 230, { sky: '#BFE0D6', inner: `<g class="wsun">${Dw.sun(193, 400, 30)}</g><g class="wmoon" opacity="0">${Dw.moon(193, 400, 30)}</g>` })}
          ${P('M100 290H286V318H100Z', C.terra)}${P(sh.scallops(100, 286, 318, 12, 1) + 'L286 312L100 312Z', C.terraD)}${Dw.clock(916, 352, 54)}`,
          update(t, it) {
            const k = it._k || (it._k = { sky: it.q('.wsky'), sun: it.q('.wsun'), moon: it.q('.wmoon'), hh: it.q('.hh'), mh: it.q('.mh') });
            const n = night(t), sp = (o.clock ? o.clock(t) : 0) + 20 * t;
            k.sky.setAttribute('fill', mix('#BFE0D6', C.night, n)); k.sun.setAttribute('opacity', f2(1 - n)); k.moon.setAttribute('opacity', f2(n));
            k.hh.setAttribute('transform', `rotate(${f1(sp)} 916 352)`); k.mh.setAttribute('transform', `rotate(${f1(sp * 12 + 90)} 916 352)`);
          } },
        { layer: 'far', name: 'blackboard', svg: Dw.blackboard(330, 280, 470, 250) },
        { layer: 'set', name: 'desks', svg: `${Dw.desk(120, 1120, 260)}${Dw.desk(700, 1120, 260)}` },
      ];
    };
    SETS.meadow = (W2, o) => {
      const bands = [C.terra, C.mustard, C.creamL, C.teal, '#8A6FB0'];
      return [
        { layer: 'far', name: 'rainbow', svg: o.rainbow === false ? '' : bands.map((c, i) => P(`M${120 + i * 34} 900A${420 - i * 34} ${420 - i * 34} 0 0 1 ${960 - i * 34} 900H${926 - i * 34}A${386 - i * 34} ${386 - i * 34} 0 0 0 ${154 + i * 34} 900Z`, c)).join('') },
        { layer: 'back', name: 'hills', svg: `${P('M-300 960C40 800 300 880 540 830C780 780 1040 860 1380 800V1500H-300Z', C.sage)}${P('M-300 1040C100 940 420 1000 640 960C860 920 1100 990 1380 950V1500H-300Z', '#86A985')}${Dw.tree(180, 980, 0.85)}${Dw.tree(900, 960, 0.75, '#3C9A92')}` },
        { layer: 'near', name: 'flowers', svg: `${Dw.grass(60, 1020, 1238, C.teal, 50)}${Dw.flower(150, 1220, 1.1, C.rose)}${Dw.flower(300, 1230, 0.9, C.mustard)}${Dw.flower(800, 1226, 1, C.creamL)}${Dw.flower(940, 1216, 1.15, C.pink)}` },
      ];
    };
    SETS.room = (W2, o) => [
      { layer: 'sky', name: 'wallpaper', svg: `${P('M-300 -100H1380V1500H-300Z', o.wall || '#F2D9C4', '', 'gr2')}${[...Array(18)].map((_, i) => `<path d="M${-260 + i * 90} -100V1500" stroke="${C.creamL}" stroke-width="18" opacity=".5"/>`).join('')}
        ${Dw.window(640, 300, 220, 280, { sky: '#BFE0D6', inner: `<g class="wsun">${Dw.sun(750, 420, 34)}</g>` })}${P(sh.rr(180, 330, 200, 150, 10), C.kraft)}${P(sh.rr(196, 346, 168, 118, 6), C.teal)}${Dw.heart(280, 408, 2.2, C.creamL)}` },
      { layer: 'back', name: 'floor', svg: `${P('M-300 960H1380V1500H-300Z', C.kraft, '', 'gr2')}<path d="M-300 966H1380" stroke="${C.kraftD}" stroke-width="10"/>${[...Array(12)].map((_, i) => `<path d="M${-260 + i * 140} 972L${-420 + i * 170} 1500" stroke="${C.kraftD}" stroke-width="3" opacity=".5"/>`).join('')}` },
      { layer: 'mid', name: 'lamp', svg: Dw.lamp(880, 1150, 380) },
      { layer: 'near', name: 'rug', svg: P(sh.ell(540, 1226, 380, 40), C.terra) + `<ellipse cx="540" cy="1226" rx="340" ry="30" fill="none" stroke="${C.mustard}" stroke-width="5" stroke-dasharray="4 12"/>` },
    ];
    SETS.rosette = (W2, o) => {
      let rays = '';
      for (let i = 0; i < 24; i++) { const a0 = i / 24 * TAU, a1 = (i + 1) / 24 * TAU; rays += `<path d="M540 740L${f1(540 + 1500 * Math.cos(a0))} ${f1(740 + 1500 * Math.sin(a0))}L${f1(540 + 1500 * Math.cos(a1))} ${f1(740 + 1500 * Math.sin(a1))}Z" fill="${i % 2 ? '#F8E3B0' : '#F2C766'}"/>`; }
      const spin = o.spin || (t => (t - (o.a || 0)) * 2.2);
      const out = [
        { layer: 'sky', name: 'rosette', svg: `<rect x="-400" y="-200" width="1880" height="1800" fill="#F8E3B0"/><g class="rays">${rays}</g><rect class="tx" x="-400" y="-200" width="1880" height="1800" fill="url(#gr2)" opacity=".9"/>
          <g class="ring">${P(sh.circ(540, 740, 420), C.terra)}${P(sh.circ(540, 740, 390), C.mustard)}${P(sh.circ(540, 740, 360), '#F8E3B0')}<circle cx="540" cy="740" r="405" fill="none" stroke="${C.creamL}" stroke-width="6" stroke-dasharray="2 16" stroke-linecap="round"/></g>`,
          update(t, it) { (it._r || (it._r = it.q('.rays'))).setAttribute('transform', `rotate(${f1(spin(t))} 540 740)`); if (o.pulse) { const pu = 1 + o.pulse(t); (it._g || (it._g = it.q('.ring'))).setAttribute('transform', `translate(540 740) scale(${f3(pu)}) translate(-540 -740)`); } } },
        { layer: 'mid', name: 'floor', svg: `${P('M-200 1110H1280V1500H-200Z', C.kraft, '', 'gr2')}<path d="M-200 1114H1280" stroke="${C.kraftD}" stroke-width="8"/>${[...Array(12)].map((_, i) => `<path d="M${-180 + i * 120} 1120L${-340 + i * 150} 1500" stroke="${C.kraftD}" stroke-width="3" opacity=".5"/>`).join('')}` },
      ];
      if (o.plinth !== false) out.push({ layer: 'set', name: 'plinth', z: 1, svg: `${P(sh.rr(236, 1040, 608, 46, 12), C.mustard)}${P('M268 1084H812V1256H268Z', C.terra)}${P(sh.rr(252, 1070, 576, 22, 8), C.mustardD)}
          <path d="M300 1122H780M300 1160H780" stroke="${C.creamL}" stroke-width="5" stroke-dasharray="3 14" stroke-linecap="round" opacity=".7"/>${Dw.heart(540, 1198, 2.4, C.creamL)}` });
      return out;
    };
    SETS.night = (W2, o) => {
      const r = S.rng(o.seed || 21);
      let st = '';
      for (let i = 0; i < 26; i++) { const x = 60 + r() * 960, y = 200 + r() * 560, R = 6 + r() * 9; st += `<path class="tw" data-x="${x.toFixed(0)}" data-y="${y.toFixed(0)}" d="${sh.star(x, y, R, R * 0.42)}" fill="${i % 4 ? C.mustard : C.creamL}"/>`; }
      return [
        { layer: 'sky', name: 'night sky', svg: `<rect x="-300" y="-100" width="1680" height="1700" fill="${C.night}"/><rect class="tx" x="-300" y="-100" width="1680" height="1700" fill="url(#gr2)" opacity=".8"/>${st}${Dw.moon(800, 380, 70)}`,
          update(t, it) { (it._tw || (it._tw = it.qa('.tw'))).forEach((s, i) => { const sc = 1 + 0.3 * Math.sin(TAU * 1.6 * t + i * 1.9); s.setAttribute('transform', `translate(${s.dataset.x} ${s.dataset.y}) scale(${f3(sc)}) translate(${-s.dataset.x} ${-s.dataset.y})`); }); } },
        { layer: 'back', name: 'night hills', svg: `${P('M-300 980C60 860 360 930 600 880C840 830 1060 900 1380 860V1500H-300Z', C.nightD)}${P('M-300 1060C120 980 420 1030 660 1000C900 970 1120 1020 1380 990V1500H-300Z', '#1B2440')}` },
      ];
    };

    // o: {a (lands; snapped to the 16th grid), z (folds; D = never), enter: 'pop' | 'drop' | 'rise' (default: sky drops, the rest pop),
    //     exit: 'fold' | 'lift' (default: sky lifts, the rest fold), stagger (0.04), loop (true: also shown during W.TAIL — line 1's set),
    //     sfx (true: page turn + one pon per landing layer), name, + the kind's own options (night: t => 0..1, busStop, grey, plinth, ...)}
    // returns {items, by: {name: item}, a, z}
    BT.set = (kind, o = {}) => {
      const fn = typeof kind === 'function' ? kind : SETS[kind];
      if (!fn) throw new Error('unknown set ' + kind + ' (built-ins: ' + Object.keys(SETS).join(' ') + ')');
      const a = o.snap === false ? (o.a ?? 0) : (o.a > 0.05 ? q(o.a, 4) : (o.a ?? 0)), z = o.z ?? D + 1, st = o.stagger ?? 0.04;
      const pieces = fn(W, Object.assign({}, o, { a }), S).filter(p => p && p.svg !== '');
      const ORDER = ['sky', 'far', 'back', 'mid', 'set', 'act', 'near', 'front'];
      const res = { items: [], by: {}, a, z };
      pieces.forEach((p, k) => {
        const depth = ORDER.indexOf(p.layer || 'mid'), isSky = p.layer === 'sky';
        const enT = o.enter || p.enter || (isSky ? 'drop' : 'pop'), exT = o.exit || p.exit || (isSky ? 'lift' : 'fold');
        const ta = a + Math.max(0, depth) * st, tz = z + (ORDER.length - depth) * st * 0.5;
        const spec = Object.assign({ layer: 'mid' }, p, {
          name: (o.name || (typeof kind === 'string' ? kind : 'set')) + ' ' + (p.name || k),
          a: a <= 0.05 ? 0 : ta - 0.01,
          enter: a <= 0.05 ? undefined : { t: ta, type: enT, dur: enT === 'drop' ? 0.5 : enT === 'rise' ? 0.45 : 0.36 },
          exit: z > D ? undefined : { t: tz, type: exT, dur: exT === 'lift' ? 0.45 : 0.3 },
          also: o.loop ? W.TAIL : p.also,
        });
        if (a <= 0.05) delete spec.enter;
        if (z > D) { delete spec.exit; spec.b = p.b ?? D + 1; }
        if (p.update) spec.update = (t, it) => p.update(o.loop ? W.lt(t) : t, it);
        const it = W.add(spec);
        res.items.push(it); res.by[p.name || k] = it;
        if (o.sfx !== false && a > 0.05 && k < 4) S.sfx('pon', ta, { note: NOTES[k], gain: 0.55, pan: [0.1, -0.2, 0.2, 0][k] });
      });
      if (o.sfx !== false && a > 0.05) BT.pageTurn(a, { thump: pieces.some(p => p.layer === 'sky') });
      return res;
    };
    // the sounds of a page change at t (a set landing): folds just before, the flip's slap, a rustle; o.thump adds a flat landing
    BT.pageTurn = (t, o = {}) => {
      S.sfx('page_flip', t + 0.3, { dur: 0.3, gain: o.gain ?? 0.8 });
      [0, 1, 2].forEach(k => S.sfx('fold', t - 0.05 + k * 0.1, { gain: 0.55 - k * 0.1, pitch: -k * 2, pan: [-0.3, 0.2, 0][k] }));
      S.sfx('rustle', t, { dur: 0.35, gain: 0.5, rise: 1 });
      if (o.thump) S.sfx('thump', t + 0.375, { gain: 0.8 });
    };

    // =========================================================================================== actors (puppets with declarative moves)
    // kind: 'girl' | 'boy' | 'woman' | 'student' | a FILM.puppets kind.  o: {layer ('act'), x, y (feet; W.FLOOR), s, a, b, enter, exit, also,
    //   z, back, colors, seed, name,
    //   path: [[t, x], [t, x, 'walk' | 'hop' | 'slide' | 'jump'], ...]  x keyframes; the move INTO a key uses that key's type (walk = legs +
    //         footsteps every 1/8 note; hop = one arc of height o.hopH (70) + thump; jump = a big arc (180); slide = glide; default walk)
    //   hops: [t, ...]   little jumps in place (bounce + tap) — e.g. on a keyword
    //   look: [[t, -1..1], ...]  eyes left/right (kf);  head: [[t, deg], ...];  lean: [[t, deg], ...];  armL / armR: [[t, deg], ...] (kf)
    //   eyes: [[t, 'happy'], ...]  mouth: [[t, 'o'], ...]  (step: the latest key at or before t);  blush: [[t, 0..1], ...]
    //   heart: [[t, fill 0..1], ...] (girl / heart kinds: the chest heart fills — W.beats.heartMeter has the same keys)
    //   blink: true (auto blink every ~2.6 s), breathe: true (a slow bob), steps: true (footstep SFX), pose: t => ({...}) extra pose on top,
    //   update(t, it): runs after the pose (it.dx etc. may be adjusted)}
    BT.actor = (kind, o = {}) => {
      const path = (o.path || [[0, o.x ?? 540]]).map(k => ({ t: k[0], x: k[1], type: k[2] || 'walk' }));
      const x0 = path[0].x, hopH = o.hopH ?? 70, step = (o.stepEvery ?? 0.25);
      const segs = [];
      for (let i = 1; i < path.length; i++) if (path[i].x !== path[i - 1].x || path[i].type === 'hop' || path[i].type === 'jump') segs.push({ t0: path[i - 1].t, t1: path[i].t, x0: path[i - 1].x, x1: path[i].x, type: path[i].type });
      const xAt = t => {
        if (t <= path[0].t) return path[0].x;
        for (const sg of segs) if (t < sg.t1) { if (t < sg.t0) return sg.x0; const u = seg(t, sg.t0, sg.t1); return lerp(sg.x0, sg.x1, sg.type === 'slide' ? E('power2.inOut')(u) : sg.type === 'walk' ? E('sine.inOut')(u) : u); }
        return path[path.length - 1].x;
      };
      const stepK = (keys, t, dflt) => { let v = dflt; for (const k of keys || []) if (t >= k[0]) v = k[1]; return v; };
      const kfK = (keys, t, dflt) => (keys && keys.length ? kf(t, keys.map(k => [k[0], k[1], k[2] || 'power2.inOut'])) : dflt);
      const blinkAt = t => (o.blink === false ? 0 : tri(((t + (o.seed || 1) * 0.37) % 2.6), 1.3, 0.06));
      const it = W.puppet(kind, Object.assign({ layer: 'act' }, o, {
        x: 0, y: o.y ?? W.FLOOR,
        update(t, it2) {
          it2.dx = xAt(t);
          let walk = null, dy = 0, lean = kfK(o.lean, t, 0);
          for (const sg of segs) if (t >= sg.t0 && t < sg.t1) {
            if (sg.type === 'walk') { walk = TAU * 2 * (t - sg.t0); lean += 3 * Math.sign(sg.x1 - sg.x0); }
            if (sg.type === 'hop' || sg.type === 'jump') dy -= hop(t - sg.t0, sg.t1 - sg.t0, sg.type === 'jump' ? 180 : hopH);
          }
          for (const h of o.hops || []) dy -= hop(t - h, 0.3, 46);
          if (o.breathe !== false) dy += 2 * Math.sin(lp(t, 0.5) + (o.seed || 0));
          it2.dy += dy;
          it2.sy *= 1 - 0.05 * (o.hops || []).reduce((s2, h) => s2 + pulse(t, h + 0.3, 0.06), 0);
          const p = {
            walk, lean, look: kfK(o.look, t, 0), head: kfK(o.head, t, 0) + 1.5 * Math.sin(lp(t, 0.4) + (o.seed || 0)), armL: kfK(o.armL, t, 0), armR: kfK(o.armR, t, 0),
            eyes: stepK(o.eyes, t, 'dot'), mouth: stepK(o.mouth, t, 'smile'), blush: kfK(o.blush, t, 0.2), blink: blinkAt(t),
          };
          if (o.heart) p.heart = { fill: kfK(o.heart.map(k => [k[0], k[1], 'back.out(2)']), t, 0), glow: 0, beat: (o.heart || []).reduce((s2, k) => s2 + bump(t, k[0], 1, 0.12), 0) };
          if (o.back) p.headFlip = 0;
          it2.pose(Object.assign(p, o.pose ? o.pose(t, it2) : {}));
          if (o.update) o.update(t, it2);
        },
      }));
      if (o.steps !== false) for (const sg of segs) {
        if (sg.type === 'walk') { let k = 0; for (let t = S.qUp(sg.t0 + 0.06, 8); t < sg.t1 - 0.05; t += step) S.sfx('step', t, { gain: 0.26, pitch: (k++ % 2) * 2, pan: pan(xAt(t)) }); }
        else if (sg.type === 'hop' || sg.type === 'jump') { S.sfx('flick', sg.t0, { gain: 0.4, pan: pan(sg.x0) }); S.sfx('thump', sg.t1, { gain: sg.type === 'jump' ? 0.7 : 0.45, pan: pan(sg.x1) }); }
        else if (sg.type === 'slide') S.sfx('swish', sg.t1, { dur: Math.min(0.5, sg.t1 - sg.t0), gain: 0.4, pan: pan(sg.x1) });
      }
      for (const h of o.hops || []) { S.sfx('pon', h, { note: 'G5', gain: 0.5, pan: pan(xAt(h)) }); S.sfx('tap', h + 0.3, { gain: 0.4, pan: pan(xAt(h)) }); }
      it.xAt = xAt;
      return it;
    };

    // =========================================================================================== text pieces
    // cut-paper letters from t, one per 16th (o.step), with the music's felt 'letter' ladder (o.cue: false to skip).
    // o: {x (540), y (400), size (130), adv, colors ([terra, teal, mustardD, pink]), color, layer ('near'), out (fold time), z, seed, jitter, gain, step}
    BT.letters = (text, t, o = {}) => {
      const n = [...text].length, t0 = q(t, 4), stp = o.step ?? B / 4, times = [...Array(n)].map((_, i) => t0 + i * stp);
      const res = W.letters(Object.assign({ x: 540, y: 400, size: 130, colors: o.color ? undefined : [C.terra, C.teal, C.mustardD, C.pink], layer: 'near', seed: 13 + n }, o, { text, times }));
      if (o.cue !== false) times.forEach(tt => S.cue('letter', tt));
      return res;
    };
    // a paper tag with hand-written text that stands up on its hinge at t (pon) and folds at out. o: {x, y, text, size (44), t, out, layer ('near'),
    //   bg, color, pin, z, rock (sway deg, 2)}
    BT.tag = (o) => {
      const size = o.size || 44, w = Math.max(size * 1.6, [...String(o.text)].reduce((a, ch) => a + (/[ -~]/.test(ch) ? 0.58 : 1), 0) * size + size * 0.9) + 20, h = size * 1.5 + 30;
      const t = q(o.t, 4);
      const it = W.add({ layer: o.layer || 'near', name: 'tag ' + o.text, z: o.z, w, h, ax: w / 2, ay: h, x: o.x, y: o.y + size * 0.75 + 15,
        svg: Dw.label(w / 2, h / 2, o.text, { size, bg: o.bg, color: o.color, pin: o.pin, seed: o.seed }), a: t - 0.01, enter: { t, type: 'pop', dur: 0.3 },
        exit: o.out != null ? { t: o.out, type: 'fold', dur: 0.25 } : undefined, b: o.out != null ? undefined : D + 1,
        update(tt, it2) { it2.r = (o.rock ?? 2) * Math.sin(TAU * 0.6 * tt + o.x * 0.01); } });
      S.sfx('pon', t, { note: o.note || 'A5', gain: 0.6, pan: pan(o.x) }); S.sfx('stand', t + 0.02, { pitch: 3, gain: 0.5, pan: pan(o.x) });
      return it;
    };
    // a big card that flips between faces (label swap). o: {x (540), y (bottom, 1150), w (420), h (540), layer ('set'), z, a (appears; pop),
    //   exit ({t, type}), faces: [{bg, rim, text, color, shadow, size, ty (0..1 of h, .5), font ('Kaisei Decol'), svg (extra markup in w x h)}],
    //   flips: [t, ...] (face k shows after the k-th flip), dur (0.35), jump (110: the card hops on a flip), sway (deg, 0.6), sfx (true)}
    BT.card = (o) => {
      const w = o.w || 420, h = o.h || 540, x = o.x ?? 540, y = o.y ?? 1150, flips = (o.flips || []).map(t => q(t, 4)), dur = o.dur ?? 0.35;
      const face = (f, k) => {
        const big = (tx, ty, s) => `${Dw.text(tx + 4, ty + 7, s, { font: f.font || 'Kaisei Decol', weight: 700, size: f.size || Math.min(340, w * 0.8 / Math.max(1, [...s].length)), color: f.shadow || C.terraD })}${Dw.text(tx, ty, s, { font: f.font || 'Kaisei Decol', weight: 700, size: f.size || Math.min(340, w * 0.8 / Math.max(1, [...s].length)), color: f.color || C.terra })}`;
        const inner = `${P(sh.rr(0, 0, w, h, 28), f.bg || C.creamL, '', 'gr2')}<rect x="18" y="18" width="${w - 36}" height="${h - 36}" rx="18" fill="none" stroke="${f.rim || C.kraft}" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round" opacity=".95"/>${f.svg || ''}${f.text ? big(w / 2, h * (f.ty ?? 0.5), f.text) : ''}`;
        return `<g class="cf" ${k % 2 ? `transform="translate(${w} 0) scale(-1 1)"` : ''}>${inner}</g>`;
      };
      const faces = o.faces || [{ text: '？' }];
      const ang = t => flips.reduce((a, f) => a + 180 * E('back.out(1.4)')(seg(t, f, f + dur)), 0);
      const a0 = q(o.a ?? (flips[0] ?? 0) - 1, 4);
      const it = W.add({
        layer: o.layer || 'set', name: o.name || 'card', z: o.z ?? 3, w, h, ax: w / 2, ay: h, x, y, svg: faces.map(face).join(''),
        a: a0 - 0.01, enter: { t: a0, type: 'pop', dur: 0.4 }, exit: o.exit, b: o.exit ? undefined : D + 1,
        update(t, it2) {
          const fs = it2._f || (it2._f = it2.qa('.cf'));
          const th = ang(t), n = clamp(Math.floor((th + 90) / 180), 0, faces.length - 1);
          fs.forEach((g, k) => g.setAttribute('display', k === n ? 'inline' : 'none'));
          it2.ry = th - 360 * Math.round(th / 360);
          it2.dy = -flips.reduce((a, f) => a + hop(t - f, dur + 0.1, o.jump ?? 110), 0);
          it2.r = (o.sway ?? 0.6) * Math.sin(TAU * 0.5 * t);
          it2.sy = 1 - flips.reduce((a, f) => a + 0.06 * pulse(t, f + dur + 0.1, 0.08), 0);
        },
      });
      if (o.sfx !== false) {
        S.sfx('pon', a0, { note: 'C5', gain: 0.6, pan: pan(x) });
        flips.forEach((f, k) => { S.sfx('card_flip', f, { gain: 0.9, pan: pan(x) }); S.sfx('tap', f + dur + 0.1, { gain: 0.5, pan: pan(x) }); S.sfx('tiny_bell', f + 0.05, { note: ['A6', 'C7', 'E7', 'G7'][k % 4], gain: 0.3 }); });
      }
      it.flips = flips;
      return it;
    };
    // chalk tally marks (正, 5 strokes each) drawn one per o.step (a 16th) from t0. o: {x, y (top-left of the marks), n, t0, step, size (72),
    //   gap, color (chalk), layer ('far'), z, a, exit, board (true: a blackboard behind the marks, sized to fit), sfx (true)}
    // returns {it, times}
    BT.tally = (o) => {
      const n = o.n || 5, t0 = q(o.t0, 4), stp = o.step ?? B / 4, size = o.size || 72, gap = o.gap ?? size * 1.2;
      const times = [...Array(n)].map((_, i) => t0 + i * stp);
      const groups = Math.ceil(n / 5), bw = groups * gap + size * 0.5, bh = size * 1.6;
      const board = o.board === false ? '' : Dw.blackboard(o.x - size * 0.6, o.y - size * 0.3, bw + size * 0.4, bh);
      const a = q(o.a ?? t0 - 0.5, 4);
      const it = W.add({
        layer: o.layer || 'far', name: o.name || 'tally', z: o.z ?? 4, svg: `${board}${Dw.tally(o.x, o.y, n, { size, gap, color: o.color })}`,
        a: a - 0.01, enter: { t: a, type: o.board === false ? 'fade' : 'drop', dur: o.board === false ? 0.2 : 0.5 }, exit: o.exit, b: o.exit ? undefined : D + 1,
        update(t, it2) { let k = 0; for (let i = 0; i < n; i++) k += seg(t, times[i], times[i] + Math.min(0.1, stp * 0.8)); W.tally(it2._t || (it2._t = it2.q('.tally')), k); },
      });
      if (o.sfx !== false) times.forEach((t, i) => S.sfx('chalk', t, { gain: 0.5 + 0.03 * (i % 5), pitch: (i % 5) - 2, pan: pan(o.x + Math.floor(i / 5) * gap) }));
      return { it, times };
    };

    // =========================================================================================== hearts, bursts, balloons
    // a standalone heart meter. o: {x, y (centre), s (scale, 6), layer ('near'), z, a, exit, fills: [[t, 0..1], ...], grey: [[t, 0..1]], wilt: [[t, 0..1]],
    //   glow: [[t, 0..1]], sfx (true: heart_pop climbing on every fill key, wilt on wilt keys)}
    BT.heartMeter = (o) => {
      const s = o.s || 6, R = 34 * s;
      const kfK = (keys, t) => (keys && keys.length ? kf(t, [[keys[0][0] - 0.001, 0]].concat(keys.map(k => [k[0] + 0.28, k[1], 'back.out(2)']))) : 0);
      const a = q(o.a ?? ((o.fills && o.fills[0] && o.fills[0][0]) || 0) - 0.5, 4);
      const it = W.add({
        layer: o.layer || 'near', name: o.name || 'heart', z: o.z ?? 8, w: 2 * R, h: 2 * R, ax: R, ay: R, x: o.x ?? 540, y: o.y ?? 640,
        svg: `<g transform="translate(${R} ${R})">${Dw.heartMeter(s)}</g>`, a: a - 0.01, enter: { t: a, type: 'grow', dur: 0.32 }, exit: o.exit, b: o.exit ? undefined : D + 1,
        update(t, it2) {
          const beat = (o.fills || []).reduce((s2, k) => s2 + bump(t, k[0], 1, 0.12), 0);
          W.heart(it2.g, { fill: kfK(o.fills, t), grey: kfK(o.grey, t), wilt: kfK(o.wilt, t), glow: kfK(o.glow, t), beat });
          it2.r = 3 * Math.sin(lp(t, 0.5));
        },
      });
      if (o.sfx !== false) {
        S.sfx('pon', a, { note: 'E5', gain: 0.5, pan: pan(o.x ?? 540) });
        (o.fills || []).forEach((k, i) => S.sfx('heart_pop', k[0], { pitch: [0, 3, 7, 12, 15][i % 5], gain: 0.6 + 0.1 * Math.min(4, i), pan: pan(o.x ?? 540) }));
        (o.wilt || []).forEach(k => { if (k[1] > 0) S.sfx('wilt', k[0], { dur: 0.5, gain: 0.6 }); });
      }
      return it;
    };
    BT.hearts = (t, o = {}) => {
      const t0 = q(t, 4);
      const it = W.burst(Object.assign({ t: t0 + 0.04, x: 540, y: 760, kind: 'hearts', n: 9, spread: 260, up: 380, dur: 1.3, layer: 'near', seed: Math.round(t0 * 100) + 31 }, o, { t: t0 + 0.04 }));
      if (o.sfx !== false) { S.sfx('heart_pop', t0, { pitch: o.pitch ?? 7, gain: 0.8, pan: pan(o.x ?? 540) }); S.sfx('sparkle', t0 + 0.06, { gain: 0.6 }); }
      return it;
    };
    BT.confetti = (t, o = {}) => {
      const t0 = q(t, 4);
      const it = W.burst(Object.assign({ x: 540, y: 700, kind: 'confetti', n: 22, up: 520, spread: 200, dur: 1.4, layer: 'near', seed: Math.round(t0 * 100) + 7 }, o, { t: t0 }));
      if (o.sfx !== false) { S.sfx('flutter', t0, { dur: 0.8, gain: 0.5 }); S.sfx('sparkle', t0, { gain: 0.7 }); }
      return it;
    };
    BT.blowAway = (t, o = {}) => {
      const t0 = q(t, 4);
      const it = W.burst(Object.assign({ x: 540, y: 900, kind: 'scraps', n: 18, up: 200, spread: 300, dur: 1.4, wind: 1200, layer: 'near', seed: Math.round(t0 * 100) + 3 }, o, { t: t0 }));
      if (o.sfx !== false) { S.sfx('flutter', t0, { dur: 1.0, gain: 0.7 }); S.sfx('swish', t0 + 0.2, { dur: 0.5, gain: 0.5 }); }
      return it;
    };
    // heart balloons tied to a hand: one balloon per time. o: {hand: [x, y] (stage px of the hand), times: [...], layer ('near'), colors, z, exit,
    //   lift: [t0, t1, dy] (the bouquet lifts dy px between t0 and t1, e.g. the holder floats up), sfx (true)}
    BT.balloons = (o) => {
      const times = o.times.map(t => q(t, 4)), cols = o.colors || [C.pink, C.terra, C.rose, C.pinkL, C.mustard];
      const [hx, hy] = o.hand;
      const bl = times.map((tk, k) => ({ tk, a: (((k * 0.618034) % 1) * 88 - 44) * Math.PI / 180, Lg: 260 + 140 * ((k * 0.381966 + 0.25) % 1), s: 2.0 + 0.4 * ((k * 0.7) % 1), ph: k * 1.7 }));
      const it = W.add({
        layer: o.layer || 'near', name: o.name || 'balloons', z: o.z ?? 12,
        svg: bl.map((b, k) => `<g class="bl"><path class="str" d="M0 0L0 0" stroke="${C.ink}" stroke-width="2" fill="none" opacity=".7"/><g class="bh">${P(U.heart(0, 0, b.s * 2), cols[k % cols.length])}<path d="M${-15 * b.s} ${-15 * b.s}q${-5 * b.s} ${7 * b.s} ${-2 * b.s} ${13 * b.s}" stroke="#fff" stroke-width="${2.2 * b.s}" fill="none" opacity=".6" stroke-linecap="round"/></g></g>`).join(''),
        a: times[0] - 0.01, exit: o.exit, b: o.exit ? undefined : D + 1,
        update(t, it2) {
          const gs = it2._g || (it2._g = it2.qa('.bl').map(g => ({ s: g.querySelector('.str'), h: g.querySelector('.bh'), g })));
          const lift = o.lift ? -o.lift[2] * E('power2.inOut')(seg(t, o.lift[0], o.lift[1])) : 0;
          bl.forEach((b, k) => {
            const u = E('back.out(1.8)')(seg(t, b.tk, b.tk + 0.35));
            if (u <= 0) { gs[k].g.setAttribute('display', 'none'); return; }
            gs[k].g.setAttribute('display', 'inline');
            const an = b.a + 0.12 * Math.sin(TAU * 0.7 * t + b.ph);
            const ex = hx + Math.sin(an) * b.Lg * u, ey = hy + lift - Math.cos(an) * b.Lg * u;
            gs[k].s.setAttribute('d', `M${f1(hx)} ${f1(hy + lift)}Q${f1((hx + ex) / 2 + 14 * Math.sin(TAU * 0.5 * t + b.ph))} ${f1((hy + lift + ey) / 2)} ${f1(ex)} ${f1(ey + 18 * b.s)}`);
            gs[k].h.setAttribute('transform', `translate(${f1(ex)} ${f1(ey)}) rotate(${f1(8 * Math.sin(TAU * 0.6 * t + b.ph))}) scale(${f3(u)})`);
          });
        },
      });
      if (o.sfx !== false) times.forEach((t, k) => { S.sfx('balloon', t + 0.02, { gain: 0.55, pitch: (k % 4) * 2, pan: pan(hx) }); S.sfx('pon', t, { note: NOTES[k % NOTES.length], gain: 0.4, pan: pan(hx) }); });
      return it;
    };

    // =========================================================================================== balloons with words
    // o: {kind: 'speech' | 'thought', x, y (the tip of the tail / the thinker's head, stage px), w (300), h (170), t, out, layer ('near'), z,
    //   text | lines: [[text, {size, color, font}], ...] | svg (markup inside w x h), tail (0..1 along the bottom, speech), side (1: the balloon
    //   sits up-right of the tip; -1 up-left), sfx (true)}. Words inside are drawn with W.draw.text (Klee One) — keep them short (≤ 6 chars/row).
    BT.say = (o) => {
      const w = o.w || 300, h = o.h || 170, t = q(o.t, 4), side = o.side ?? 1, kind = o.kind || 'speech';
      const tail = o.tail ?? (side > 0 ? 0.18 : 0.82);
      const rows = o.lines || (o.text != null ? [[o.text, {}]] : []);
      const body = o.svg || rows.map((r, i) => { const op = r[1] || {}, sz = op.size || Math.min(64, (w - 50) / Math.max(1, [...r[0]].length)); return Dw.text(w / 2, h * (kind === 'thought' ? 0.44 : 0.5) + (i - (rows.length - 1) / 2) * sz * 1.15, r[0], { size: sz, color: op.color || C.ink, font: op.font || 'Klee One' }); }).join('');
      const bal = kind === 'thought' ? Dw.thought(w, h) : Dw.speech(w, h, { tail });
      const ax = kind === 'thought' ? w * 0.1 : w * tail, ay = kind === 'thought' ? h * 1.07 : h + 36;
      const it = W.add({
        layer: o.layer || 'near', name: o.name || kind, z: o.z ?? 20, w, h: h + 40, ax, ay, x: o.x, y: o.y, svg: `${bal}<g class="sayIn">${body}</g>`,
        a: t - 0.01, enter: { t, type: 'grow', dur: 0.3 }, exit: o.out != null ? { t: o.out, type: 'shrink', dur: 0.22 } : undefined, b: o.out != null ? undefined : D + 1,
        update(tt, it2) { it2.r = 2 * Math.sin(TAU * 0.9 * tt); const g = it2._i || (it2._i = it2.q('.sayIn')); g.setAttribute('opacity', f2(seg(tt, t + 0.12, t + 0.24))); },
      });
      if (o.sfx !== false) { S.sfx('pon', t, { note: o.note || 'E6', gain: 0.55, pan: pan(o.x) }); if (kind === 'thought') S.sfx('blink', t + 0.12, { gain: 0.4 }); if (o.out != null) S.sfx('blink', o.out, { gain: 0.35, pan: pan(o.x) }); }
      return it;
    };

    // =========================================================================================== the sun/moon wheel (days pass)
    // o: {a (appears; 0 = from frame 0), z (lifts away), spins: [[t0, t1], ...] (each spin = one full day: the sun sets, the moon passes,
    //   the sun comes back), x (540), y (pivot 1160), r (600: the sun's distance from the pivot), layer ('sky'), night: true (the starry night
    //   sheet fades in at night), light: true (W.light follows: moonlight at night), loop (true: line 1's set, shown during W.TAIL), sfx (true)}
    // returns {nightAt(t) 0..1, spinAt(t) deg, items}
    BT.dayCycle = (o = {}) => {
      const spins = (o.spins || []).map(([a, b]) => [q(a, 4), q(b, 4)]), px = o.x ?? 540, py = o.y ?? 1160, R = o.r ?? 600;
      const lt = o.loop ? W.lt : (t => t);
      const spinAt = t => 360 * spins.reduce((s2, [a, b]) => s2 + E('power2.inOut')(seg(t, a, b)), 0);
      const nightAt = t => Math.pow(Math.sin(spinAt(lt(t)) * Math.PI / 360), 2);
      const a = o.a ?? 0, z = o.z ?? D + 1, also = o.loop ? W.TAIL : undefined, items = [];
      if (o.night !== false) {
        const r = S.rng(o.seed || 21); let st = '';
        for (let i = 0; i < 26; i++) { const x = 60 + r() * 960, y = 200 + r() * 560, Rr = 6 + r() * 9; st += `<path class="tw" data-x="${x.toFixed(0)}" data-y="${y.toFixed(0)}" d="${sh.star(x, y, Rr, Rr * 0.42)}" fill="${i % 4 ? C.mustard : C.creamL}"/>`; }
        items.push(W.add({
          layer: o.layer || 'sky', name: 'day night sheet', svg: `<rect x="-300" y="-100" width="1680" height="1700" fill="${C.night}"/><rect class="tx" x="-300" y="-100" width="1680" height="1700" fill="url(#gr2)" opacity=".8"/>${st}`,
          a, b: z + 0.6, also,
          update(t, it) {
            const n = nightAt(t); it.o = n * (t < z ? 1 : 1 - seg(t, z, z + 0.35));
            if (n > 0.02) (it._tw || (it._tw = it.qa('.tw'))).forEach((s, i) => { const sc = 1 + 0.3 * Math.sin(TAU * 1.6 * t + i * 1.9); s.setAttribute('transform', `translate(${s.dataset.x} ${s.dataset.y}) scale(${f3(sc)}) translate(${-s.dataset.x} ${-s.dataset.y})`); });
          },
        }));
      }
      items.push(W.add({
        layer: o.layer || 'sky', name: 'day wheel', svg: `<g>${Dw.sun(px, py - R, 74)}</g><g transform="rotate(180 ${px} ${py})">${Dw.moon(px, py - R, 66)}${Dw.star(px - 70, py - R - 40, 14)}${Dw.star(px + 72, py - R + 50, 10, C.creamL)}</g>`,
        ax: px, ay: py, x: px, y: py, a, b: z + 0.6, also,
        update(t, it) { it.r = spinAt(lt(t)) + 3 * Math.sin(lp(t, 0.3)); if (t > z) it.dy = 700 * E('power2.in')(seg(t, z + 0.1, z + 0.5)); },
      }));
      if (o.light !== false) W.light.set(Math.max(0, a), Math.min(D, z + 0.2), t => { const n = nightAt(t); return { night: 0.74 * n, x: lerp(250, 820, n), y: lerp(300, 380, n), warm: 0.62 * (1 - n), R: lerp(1150, 900, n) }; });
      if (o.sfx !== false) spins.forEach(([a1, b1]) => { S.sfx('whirr', a1, { dur: +(b1 - a1).toFixed(3), gain: 0.35 }); S.sfx('tiny_bell', q((a1 + b1) / 2, 4), { note: 'G6', gain: 0.25 }); });
      return { nightAt, spinAt, items };
    };

    // =========================================================================================== curtain, camera, loop
    // the drop curtain closes so that it is shut at t, holds `hold` s, then reopens (change the set behind it). o: {hold (0.3), close (0.4), open (0.45), sfx}
    BT.curtainCut = (t, o = {}) => {
      const t0 = q(t, 4), cl = o.close ?? 0.4, hold = o.hold ?? 0.3, op = o.open ?? 0.45;
      W.curtain.key(t0 - cl, { c: 1 }, cl, 'power2.in');
      W.curtain.key(t0 + hold, { c: 0 }, op, 'power2.out');
      if (o.sfx !== false) { S.sfx('curtain', t0 - cl, { dur: cl, gain: 0.8 }); S.sfx('thump', t0, { gain: 0.5 }); S.sfx('curtain', t0 + hold, { dur: op, gain: 0.6 }); }
      return { closed: [t0, t0 + hold], open: t0 + hold + op };
    };
    // camera: whip to frame [x, y] (a point on the 'act' layer, depth 160) with dolly z at t, over dur (0.55) — with a paper swish
    BT.camTo = (t, pt, z = 40, o = {}) => {
      W.cam.key(t, W.cam.frame(pt[0], pt[1], z, { d: o.d ?? 160, r: o.r }), o.dur ?? 0.55, o.ease || 'power3.inOut');
      if (o.sfx !== false) S.sfx('swish', t, { dur: Math.min(0.5, o.dur ?? 0.55), gain: o.gain ?? 0.45 });
    };
    // camera: a slow push from a to b toward [x, y] (dolly z0 -> z1). Use it after a whip so the frame never stands still.
    BT.push = (a, b, pt, z0, z1, o = {}) => {
      if (z0 != null) W.cam.key(a, W.cam.frame(pt[0], pt[1], z0, { d: o.d ?? 160 }), Math.min(0.5, (b - a) / 3), 'power2.out');
      W.cam.key(a + (z0 != null ? Math.min(0.5, (b - a) / 3) : 0), W.cam.frame(pt[0] + (o.dx || 0), pt[1] + (o.dy || 0), z1, { d: o.d ?? 160, r: o.r }), Math.max(0.2, b - a - (z0 != null ? Math.min(0.5, (b - a) / 3) : 0)), 'sine.inOut');
    };
    // the last line's ending (the loop): the curtain is shut by D - 0.6, the camera glides to HOME so it arrives exactly at D. Returns
    // {tOut}: give the last set exit {t: tOut, type: 'lift'} so it lifts away under the curtain; nothing of yours may show after D - 0.62.
    BT.loopOut = (o = {}) => {
      const tCur = D - 1.2, tOut = D - 1.12;
      W.cam.key(D - 1.2, W.cam.HOME, 1.2, 'sine.inOut');
      if (W.curtain.CUR0 > 0) { W.curtain.key(tCur, 1, 0.6, 'power2.in'); if (o.sfx !== false) S.sfx('curtain', tCur, { dur: 0.6, gain: 0.8 }); }
      if (o.sfx !== false) { S.sfx('swish', tOut - 0.02, { dur: 0.42, gain: 0.5 }); S.sfx('rustle', tOut + 0.1, { dur: 0.4, gain: 0.35 }); }
      return { tOut, tCur };
    };
    // one small paper pop per narration phrase of line n (1-based): stars / hearts in the upper stage + a pon on the 16th grid
    BT.accents = (n, o = {}) => {
      const L = S.L[n - 1];
      (L.phrases || []).forEach((p, k) => {
        const t = q(p.t0, 4), x = (o.x ?? 300) + ((k * 0.618) % 1) * (o.w ?? 480), y = (o.y ?? 520) + (k % 2) * 160;
        W.burst({ t, x, y, kind: k % 2 ? 'stars' : 'hearts', n: 6, up: 220, spread: 140, dur: 0.9, layer: o.layer || 'near', seed: 700 + n * 10 + k, size: 0.8 });
        S.sfx('pon', t, { note: NOTES[k % 5], gain: 0.5, pan: pan(x) }); S.sfx('sparkle', t + 0.04, { gain: 0.3 });
      });
    };
  });
})();
