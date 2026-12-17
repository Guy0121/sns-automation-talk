// vox-mere s12 — lines 1-2 (framework builder). Every beat comes from S.L / S.kw and is snapped to the 120 BPM grid with S.q.
// L1 (whisper, bus stop): a paper boy walks past the girl three times; between passes the sun/moon wheel turns over the skyline
//    (days pass) and the night sheet falls; her cut-paper heart fills grey -> pink a little more each pass; on 「好き」 it is full,
//    she blushes and little hearts float up. Slow dolly in. The set also replays its pre-roll during the loop tail [D - 0.62, D].
// L2 (lecture hall): the L1 set folds flat, the classroom wall flies in, three tiers of students (seen from behind) pop up;
//    a woman tiptoes in along the back row and sits (話しかけない), turns her head to us with a closed mouth and a small 「…」
//    (女性を, spotlight); chalk tally marks 正 fill the board on 16ths while she pops out and back in after every 正 and the window
//    flips day/night (来る回数を変えて); a chalk flask is drawn at 「実験」; everything folds away at the window end.
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's12', lines: [1, 2],
  build(S, W) {
    const { C, kf, spring, bump, clamp, lerp, E, seg, pulse, hop, lp, TAU, P, mix } = W;
    const Dw = W.draw, sh = W.shape;
    const L = S.L, D = S.D, B = S.B, q = S.q, kw = S.kw;
    const { Z: Z1 } = W.win(1), { A: A2, Z: Z2 } = W.win(2);
    const TAIL = [[D - 0.62, D]];
    const lt = t => (t >= D - 0.7 ? t - D : t);                 // L1 local time: the loop tail replays the pre-roll (t < 0)
    const tri = (t, t0, w) => Math.max(0, 1 - Math.abs(t - t0) / w);

    // =========================================================== LINE 1 beats
    let c1 = q(kw(0, 'なんとも'), 4), c2 = q(kw(0, '人を'), 4), c3 = q(kw(0, '好き'), 4);
    c2 = Math.max(c2, c1 + 0.875); c3 = Math.max(c3, c2 + 0.875);
    const CROSS = [c1, c2, c3], XC = 380, V = 1250, XG = 650;
    const FILL = [0.3, 0.64, 1];
    const fillAt = t => { let f = 0; CROSS.forEach((c, k) => { f = lerp(f, FILL[k], E('back.out(2)')(seg(t, c, c + 0.28))); }); return f; };
    const spin = t => 360 * (E('power2.inOut')(seg(t, c1 + 0.2, c2 - 0.22)) + E('power2.inOut')(seg(t, c2 + 0.2, c3 - 0.22)));
    const nightAt = t => { const th = spin(t) * Math.PI / 180; return Math.pow(Math.sin(th / 2), 2); };
    const exitL1 = (k) => ({ t: A2 - 0.05 + k * 0.05, type: 'fold', dur: 0.3 });

    // ---------------- sky: night sheet (stars) + the sun/moon wheel turning over the skyline
    const starsMk = (() => { const r = S.rng(21); let s = ''; for (let i = 0; i < 26; i++) { const x = 60 + r() * 960, y = 200 + r() * 560, R = 6 + r() * 9; s += `<path class="tw" data-x="${x.toFixed(0)}" data-y="${y.toFixed(0)}" d="${sh.star(x, y, R, R * 0.42)}" fill="${i % 4 ? C.mustard : C.creamL}"/>`; } return s; })();
    W.add({
      layer: 'sky', name: 'L1 night', svg: `<rect x="-300" y="-100" width="1680" height="1700" fill="${C.night}"/><rect class="tx" x="-300" y="-100" width="1680" height="1700" fill="url(#gr2)" opacity=".8"/>${starsMk}`,
      a: 0, b: A2 + 0.6, also: TAIL,
      update(t, it) {
        const n = nightAt(lt(t)); it.o = n * (t < A2 ? 1 : 1 - seg(t, A2, A2 + 0.35));
        if (n > 0.02) (it._tw || (it._tw = it.qa('.tw'))).forEach((s, i) => { const sc = 1 + 0.3 * Math.sin(TAU * 1.6 * t + i * 1.9); s.setAttribute('transform', `translate(${s.dataset.x} ${s.dataset.y}) scale(${sc.toFixed(3)}) translate(${-s.dataset.x} ${-s.dataset.y})`); });
      },
    });
    W.add({
      layer: 'sky', name: 'L1 wheel', svg: `<g>${Dw.sun(540, 560, 74)}</g><g transform="rotate(180 540 1160)">${Dw.moon(540, 560, 66)}${Dw.star(470, 520, 14)}${Dw.star(612, 610, 10, C.creamL)}</g>`,
      ax: 540, ay: 1160, x: 540, y: 1160, a: 0, b: A2 + 0.6, also: TAIL,
      update(t, it) { const tt = lt(t); it.r = spin(tt) + 3 * Math.sin(lp(t, 0.3)); if (t > A2) it.dy = 700 * E('power2.in')(seg(t, A2 + 0.1, A2 + 0.5)); },
    });
    // ---------------- far: hill + skyline (windows light up at night)
    W.add({
      layer: 'far', name: 'L1 skyline', svg: `${P('M-200 910C120 740 380 820 600 770C820 720 1000 800 1280 750V910Z', C.sage)}${P('M-200 910C200 820 500 870 700 840C900 810 1100 860 1280 830V910Z', '#86A985')}
        ${Dw.house(40, 912, 170, 250, { roof: C.terra })}${Dw.house(232, 912, 120, 340, { roof: C.teal, wall: '#F1DDBA' })}${Dw.house(372, 912, 190, 200, { flat: true, roof: C.mustardD })}
        ${Dw.house(590, 912, 150, 290, { roof: C.terraD, wall: '#EFD2B0' })}${Dw.house(764, 912, 220, 220, { roof: C.teal })}${Dw.house(1000, 912, 150, 300, { roof: C.mustard })}`,
      a: 0, exit: exitL1(5), also: TAIL,
      update(t, it) { const n = nightAt(lt(t)), col = mix(C.ink, '#F6D27A', n * 1.15); (it._w || (it._w = it.qa('.win'))).forEach((w, i) => w.setAttribute('fill', (i * 7) % 5 < 3 ? col : mix(C.ink, '#E9B65C', n * 0.6))); },
    });
    // ---------------- back: street + sidewalk, trees, lamp
    W.add({
      layer: 'back', name: 'L1 street', svg: `${P('M-300 906H1380V1010H-300Z', '#B39A78')}<path d="M-300 958H1380" stroke="${C.creamL}" stroke-width="7" stroke-dasharray="40 34" opacity=".8"/>
        ${P('M-300 1006H1380V1500H-300Z', '#E7D4AF', '', 'gr2')}<path d="M-300 1010H1380" stroke="${C.kraftD}" stroke-width="8"/>${[...Array(14)].map((_, i) => `<path d="M${-260 + i * 110} 1016L${-300 + i * 120} 1500" stroke="${C.kraft}" stroke-width="3" opacity=".5"/>`).join('')}
        ${Dw.tree(150, 1012, 1.05)}${Dw.tree(966, 1012, 0.95, '#3C9A92')}${Dw.lamp(316, 1012, 400)}`,
      a: 0, exit: exitL1(4), also: TAIL,
      update(t, it) { const n = nightAt(lt(t)); const g = it._g || (it._g = it.q('.lampGlass')); g.setAttribute('fill', mix('#E9D7A8', '#FFE48A', n)); },
    });
    // ---------------- mid: the bus stop shelter
    W.add({ layer: 'mid', name: 'L1 bus stop', svg: Dw.busStop(600, 1150), a: 0, exit: exitL1(3), also: TAIL });
    // ---------------- near: grass + flowers along the front
    W.add({
      layer: 'near', name: 'L1 flowers', svg: `${Dw.grass(90, 1000, 1238, C.teal, 44)}${Dw.flower(392, 1214, 1.1, C.rose)}${Dw.flower(452, 1226, 0.85, C.mustard)}${Dw.flower(612, 1222, 0.9, C.creamL)}${Dw.flower(880, 1214, 1.05, C.rose)}`,
      a: 0, exit: exitL1(0), also: TAIL,
    });
    // ---------------- the boy (set layer): three passes, one item
    const boyX = t => { for (let k = 2; k >= 0; k--) { const x = XC + V * (t - CROSS[k]); if (x > -260 && x < 1320) return [x, k]; } return [-400, -1]; };
    W.puppet('boy', {
      layer: 'set', name: 'L1 boy', x: 0, y: 1150, s: 0.9, a: 0, b: Z1 + 0.3, also: TAIL,
      update(t, it) {
        const tt = lt(t), [x, k] = boyX(tt);
        it.dx = x; if (k < 0) { it.o = 0; }
        const ph = TAU * 2.1 * (tt - (k >= 0 ? CROSS[k] : 0));
        const glance = k === 2 ? tri(tt, c3 + 0.05, 0.4) : k === 1 ? 0.6 * tri(tt, c2, 0.25) : 0;
        it.pose({ walk: ph, look: 1.2 * glance, eyes: k === 2 && tt > c3 - 0.05 && tt < c3 + 0.3 ? 'happy' : 'dot', mouth: 'smile', armR: k === 2 ? 150 * E('back.out(2)')(seg(tt, c3 + 0.05, c3 + 0.2)) * (1 - seg(tt, c3 + 0.5, c3 + 0.7)) + 12 * Math.sin(TAU * 4 * tt) * tri(tt, c3 + 0.35, 0.3) : 0, blush: glance * 0.6, head: -4 * glance });
      },
    });
    // ---------------- the girl (act layer) with the chest heart
    const girlPose = tt => {
      const [bx, k] = boyX(tt), f = fillAt(tt);
      const follow = k >= 1 ? clamp((bx - XG) / 340, -1, 1) : 0;
      const after3 = seg(tt, c3, c3 + 0.18);
      const beat = CROSS.reduce((a, c) => a + bump(tt, c, 1, 0.12), 0);
      const blinkT = [0.95, 2.62, 3.4].reduce((a, b) => Math.max(a, tri(tt, b, 0.06)), 0);
      return {
        heart: { fill: f, glow: 0.8 * after3 * (0.75 + 0.25 * Math.sin(TAU * 2 * tt)) + 0.4 * beat * (f > 0.5 ? 1 : 0), beat },
        look: k === 1 ? 0.7 * follow : k === 2 ? follow : 0, lookY: -0.2 * after3,
        eyes: tt > c3 + 0.12 && tt < c3 + 0.75 ? 'happy' : 'dot', blink: blinkT,
        mouth: tt < c2 - 0.2 ? 'closed' : 'smile', blush: lerp(0.05, 1, f * f),
        head: 3 * Math.sin(lp(tt + 2, 0.5)) + 8 * after3 + (k === 1 ? -3 * tri(tt, c2, 0.3) : 0),
        armL: -12 * after3, armR: -12 * after3, bob: -10 * hop(tt - c3, 0.3, 1),
        lean: 1.2 * Math.sin(lp(tt + 2, 0.4)),
      };
    };
    const girl = W.puppet('girl', { layer: 'act', name: 'L1 girl', x: XG, y: 1192, a: 0, exit: exitL1(1), also: TAIL, update(t, it) { it.pose(girlPose(lt(t))); } });
    // heart sparkles + floating hearts on 「好き」
    W.burst({ t: c3 + 0.08, x: XG, y: 960, kind: 'hearts', n: 9, spread: 260, up: 380, dur: 1.3, layer: 'near', seed: 31 });
    W.burst({ t: c3, x: XG, y: 975, kind: 'stars', n: 7, up: 160, dur: 0.6, layer: 'near', seed: 32, size: 0.8 });

    // ---------------- light: day/night with the wheel, moon light at night
    W.light.set(0, A2 + 0.2, (t) => { const tt = lt(t), n = nightAt(tt); return { night: 0.74 * n, x: lerp(250, 820, n), y: lerp(300, 380, n), warm: 0.62 * (1 - n), R: lerp(1150, 900, n) }; });
    W.light.set(D - 0.7, D, (t) => ({ night: 0, x: 250, y: 300, warm: 0.62, R: 1150 }));
    // ---------------- camera: slow dolly in toward the girl
    W.cam.key(0.05, W.cam.frame(640, 890, 95, { d: 160 }), Z1 - 0.3, 'sine.inOut');

    // ---------------- L1 sound
    S.sfx('rustle', 0.02, { dur: 0.7, gain: 0.35 });
    CROSS.forEach((c, k) => {
      for (let s = -2; s <= 2; s++) S.sfx('step', c + s * 0.25, { gain: 0.28 - 0.04 * Math.abs(s), pitch: s % 2 ? 2 : 0, pan: Math.max(-0.7, Math.min(0.7, (XC + V * s * 0.25 - 540) / 700)) });
      S.sfx('heart_pop', c, { pitch: [0, 3, 7][k], gain: [0.6, 0.8, 1][k], pan: 0.3 });
    });
    S.sfx('tiny_bell', c3, { note: 'E7', gain: 0.45, dur: 1.2 });
    S.sfx('sparkle', c3 + 0.06, { gain: 0.7 });
    [[c1 + 0.2, c2 - 0.22], [c2 + 0.2, c3 - 0.22]].forEach(([a, b]) => { S.sfx('whirr', a, { dur: +(b - a).toFixed(3), gain: 0.35 }); S.sfx('tiny_bell', (a + b) / 2, { note: 'G6', gain: 0.25 }); });

    // =========================================================== LINE 2 beats
    const tWall = q(A2, 4), tLand = tWall + 0.375;
    const tRows = [Math.max(tLand, q(kw(1, '大学'), 4)), 0, 0];
    tRows[1] = tRows[0] + 0.125; tRows[2] = tRows[0] + 0.25;
    const tSit = Math.max(tRows[2] + 0.5, q(kw(1, '話しかけない'), 4)), tWalk = Math.max(tRows[2] + 0.1, tSit - 0.75);
    const tFlip = Math.max(tSit + 0.25, q(kw(1, 'かけない'), 4)), tDots = tFlip + 0.25;
    const tSpot = Math.max(tDots + 0.125, q(kw(1, '女性'), 4));
    const tT0 = Math.max(tSpot + 0.375, q(kw(1, '来る'), 4)), NT = 15, dT = B / 4;
    const tStroke = i => tT0 + i * dT;
    const tPops = [4, 9, 14].map(i => tStroke(i) + 0.1);
    const tFlask = Math.max(q(kw(1, '実験'), 4), tStroke(10));
    const tOut = Z2;
    const exitL2 = k => ({ t: tOut + k * 0.04, type: 'fold', dur: 0.3 });
    const flips = t => tPops.reduce((a, p) => a + E('power2.inOut')(seg(t, p - 0.1, p + 0.1)), 0);   // window day/night flips

    // ---------------- sky: classroom back wall (flies in), window, clock
    W.add({
      layer: 'sky', name: 'L2 wall', svg: `${P('M-300 -100H1380V1500H-300Z', C.wall, '', 'gr2')}${[...Array(20)].map((_, i) => `<rect x="${-280 + i * 84}" y="-100" width="26" height="1600" fill="${C.wallD}" opacity=".45"/>`).join('')}
        ${P('M-300 880H1380V1500H-300Z', C.kraft)}<path d="M-300 886H1380" stroke="${C.kraftD}" stroke-width="10"/>${[...Array(16)].map((_, i) => `<path d="M${-280 + i * 100} 900V1500" stroke="${C.kraftD}" stroke-width="3" opacity=".5"/>`).join('')}
        <g class="win">${Dw.window(118, 300, 150, 230, { sky: '#BFE0D6', inner: `<g class="wsun">${Dw.sun(193, 400, 30)}</g><g class="wmoon" opacity="0">${Dw.moon(193, 400, 30)}</g>` })}</g>
        ${P('M100 290H286V318H100Z', C.terra)}${P(sh.scallops(100, 286, 318, 12, 1) + 'L286 312L100 312Z', C.terraD)}
        <g class="clk">${Dw.clock(916, 352, 54)}</g>`,
      a: tWall - 0.01, enter: { t: tWall, type: 'drop', dur: 0.5 }, exit: { t: tOut + 0.16, type: 'lift', dur: 0.45 },
      update(t, it) {
        const k = it._k || (it._k = { sky: it.q('.wsky'), sun: it.q('.wsun'), moon: it.q('.wmoon'), hh: it.q('.hh'), mh: it.q('.mh') });
        const f = flips(t), n = (1 - Math.cos(Math.PI * f)) / 2;
        k.sky.setAttribute('fill', mix('#BFE0D6', C.night, n)); k.sun.setAttribute('opacity', (1 - n).toFixed(2)); k.moon.setAttribute('opacity', n.toFixed(2));
        const spinH = 360 * 3 * E('power1.inOut')(seg(t, tT0, tStroke(NT - 1) + 0.1)) + 20 * t;
        k.hh.setAttribute('transform', `rotate(${spinH.toFixed(1)} 916 352)`); k.mh.setAttribute('transform', `rotate(${(spinH * 12 + 90).toFixed(1)} 916 352)`);
      },
    });
    // ---------------- far: the blackboard with the tally + the flask doodle
    const FLASK = 'M410 330V392L366 470Q358 486 376 486H468Q486 486 478 470L434 392V330M402 330H442M380 452H464';
    W.add({
      layer: 'far', name: 'L2 blackboard', svg: `${Dw.blackboard(330, 280, 470, 250)}${Dw.tally(540, 310, NT, { size: 72, gap: 86 })}
        <path class="flask" d="${FLASK}" pathLength="1" fill="none" stroke="${C.chalk}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>
        <g class="bub">${[0, 1, 2].map(i => `<circle class="b${i}" cx="${404 + i * 20}" cy="${300 - i * 22}" r="${6 + i * 2}" fill="none" stroke="${C.chalk}" stroke-width="4" opacity="0"/>`).join('')}</g>`,
      a: tWall - 0.01, enter: { t: tWall + 0.04, type: 'drop', dur: 0.5 }, exit: { t: tOut + 0.1, type: 'lift', dur: 0.45 },
      update(t, it) {
        const k = it._k || (it._k = { ta: it.q('.tally'), fl: it.q('.flask'), b: it.qa('.bub circle') });
        let n = 0; for (let i = 0; i < NT; i++) n += seg(t, tStroke(i), tStroke(i) + 0.1);
        W.tally(k.ta, n);
        const fp = E('power1.inOut')(seg(t, tFlask, tFlask + 0.4));
        k.fl.style.strokeDasharray = '1 1'; k.fl.style.strokeDashoffset = (1 - fp).toFixed(3); k.fl.style.visibility = fp > 0 ? 'visible' : 'hidden';
        k.b.forEach((c, i) => { const u = seg(t, tFlask + 0.4 + i * 0.08, tFlask + 0.5 + i * 0.08); c.setAttribute('opacity', (0.9 * u).toFixed(2)); c.setAttribute('transform', `translate(0 ${(-6 * Math.sin(TAU * 1.5 * t + i)).toFixed(1)})`); });
      },
    });
    // ---------------- three tiers of students (backs to us) with seat backs
    const ROWS = [
      { layer: 'back', y: 902, s: 0.62, xs: [300, 418, 536, 654, 772], seat: [230, 850, 886] },
      { layer: 'mid', y: 1046, s: 0.8, xs: [214, 366, 518, 670, 822], seat: [130, 950, 1018] },
      { layer: 'set', y: 1186, s: 0.96, xs: [184, 346, 508], seat: [86, 994, 1130] },
    ];
    ROWS.forEach((row, ri) => {
      const t0 = tRows[ri], ex = exitL2(3 - ri);
      row.xs.forEach((x, j) => {
        const seed = 40 + ri * 10 + j, ph = (ri * 5 + j) * 1.3;
        W.puppet('student', {
          layer: row.layer, name: `L2 student ${ri}.${j}`, x, y: row.y, s: row.s, seed, a: t0 - 0.01, enter: { t: t0 + j * 0.03, type: 'pop', dur: 0.36 }, exit: ex,
          update(t, it) {
            const writing = Math.sin(TAU * 1.1 * t + ph);
            const turn = ri === 2 && j === 2 ? 0.28 * tri(t, tSit + 0.1, 0.5) : 0;
            it.pose({ head: 3 * writing + (j % 2 ? 2 : -2), headY: 2 * Math.abs(writing), headFlip: turn, lean: 1.2 * Math.sin(TAU * 0.6 * t + ph) });
          },
        });
      });
      // seat back strip in front of the row
      const [sx0, sx1, sy] = row.seat;
      W.add({
        layer: row.layer, name: `L2 seats ${ri}`, z: 5, svg: `${P(sh.rr(sx0, sy - 30 * row.s, sx1 - sx0, 40 * row.s, 10), C.terra)}${P(`M${sx0 + 6} ${sy}H${sx1 - 6}V${sy + 260}H${sx0 + 6}Z`, C.kraftD)}<path d="M${sx0 + 6} ${sy + 20 * row.s}H${sx1 - 6}" stroke="${C.kraft}" stroke-width="4" stroke-dasharray="4 10" opacity=".7"/>${row.xs.map(x => `<circle cx="${x}" cy="${sy + 40 * row.s}" r="${5 * row.s}" fill="${C.mustardD}"/>`).join('')}`,
        a: t0 - 0.01, enter: { t: t0 - 0.02, type: 'pop', dur: 0.34 }, exit: ex,
      });
    });
    // ---------------- the woman: tiptoes in along the back row, sits, turns her head (closed mouth), pops out/in after every 正
    const WX0 = 1180, WX1 = 690, WY = 1206;
    const womanX = t => lerp(WX0, WX1, E('sine.out')(seg(t, tWalk, tSit)));
    W.puppet('woman', {
      layer: 'set', name: 'L2 woman', x: 0, y: WY, s: 0.94, back: true, z: 3, colors: { hair: '#2B2233', body: C.pink, sleeve: C.pink }, a: tWalk - 0.01, exit: exitL2(1),
      update(t, it) {
        it.dx = womanX(t);
        const walking = t < tSit, sit = E('back.out(1.6)')(seg(t, tSit, tSit + 0.22));
        it.dy = 104 * sit - 10 * hop(t - tSit, 0.12, 1);
        it.sy = 1 - 0.04 * pulse(t, tSit + 0.18, 0.08);
        tPops.forEach(p => { it.dy += kf(t, [[p - 0.1, 0], [p - 0.02, 150, 'power2.in'], [p + 0.16, 0, 'back.out(2.2)']]); });   // ducks behind the seat and comes back
        const hf = E('back.out(1.4)')(seg(t, tFlip, tFlip + 0.2));
        it.pose({ walk: walking ? TAU * 2 * (t - tWalk) : null, headFlip: hf, eyes: 'dot', mouth: 'closed', look: -0.6, lookY: 0.3, blink: tri(t, tFlip + 0.9, 0.06), head: -5 * hf + 2 * Math.sin(lp(t, 0.6)), lean: walking ? 4 : 0, armL: walking ? -8 : 0, armR: walking ? -8 : 0, blush: 0.2 });
      },
    });
    // her small 「…」 balloon (no words)
    W.add({
      layer: 'act', name: 'L2 dots', svg: `${Dw.speech(150, 92, { tail: 0.8 })}${[0, 1, 2].map(i => `<circle class="d${i}" cx="${43 + i * 32}" cy="46" r="8.5" fill="${C.ink}"/>`).join('')}`,
      w: 150, h: 130, ax: 120, ay: 130, x: WX1 - 30, y: WY - 312, a: tDots - 0.01, enter: { t: tDots, type: 'grow', dur: 0.3 }, exit: { t: tT0 - 0.05, type: 'shrink', dur: 0.22 },
      update(t, it) { (it._d || (it._d = it.qa('circle'))).forEach((c, i) => { const u = seg(t, tDots + 0.08 + i * 0.09, tDots + 0.16 + i * 0.09); c.setAttribute('opacity', u.toFixed(2)); c.setAttribute('transform', `translate(0 ${(-3 * Math.sin(TAU * 2 * t + i)).toFixed(1)})`); }); it.r = 2 * Math.sin(TAU * 0.9 * t); },
    });
    // ---------------- light: window light, a spotlight on her at 「女性」, flicker with the window days
    W.light.key(A2 + 0.1, { x: 200, y: 360, night: 0, warm: 0.5, R: 1200 }, 0.4, 'power2.out');
    W.light.key(tSpot, { x: 730, y: 960, warm: 0.9, R: 700 }, 0.3, 'power2.out');
    W.light.key(tT0 + 0.2, { x: 700, y: 760, warm: 0.7, R: 1000 }, 0.4, 'power2.inOut');
    W.light.set(tT0, tOut + 0.4, (t, st) => { const f = flips(t); return { night: 0.32 * (1 - Math.cos(Math.PI * f)) / 2 }; });
    // ---------------- camera: pull back to the hall, drift, push toward the board + her while the tally fills
    W.cam.key(A2, W.cam.frame(545, 770, 18), 0.55, 'power3.inOut');
    W.cam.key(A2 + 0.6, W.cam.frame(600, 790, 60), tSpot - A2 - 0.6, 'sine.inOut');
    W.cam.key(tSpot, W.cam.frame(640, 820, 100), 0.5, 'power2.inOut');
    W.cam.key(tT0, W.cam.frame(590, 760, 115), tOut - tT0, 'sine.inOut');
    W.cam.shake(tLand, 5, 0.12);

    // ---------------- L2 sound
    S.sfx('page_flip', A2 + 0.3, { dur: 0.3, gain: 0.8 });
    [0, 1, 2].forEach(k => S.sfx('fold', A2 - 0.05 + k * 0.1, { gain: 0.55 - k * 0.1, pitch: -k * 2, pan: [-0.3, 0.2, 0][k] }));
    S.sfx('thump', tLand, { gain: 0.9 });
    S.sfx('rustle', tWall, { dur: 0.35, gain: 0.5, rise: 1 });
    tRows.forEach((t, k) => S.sfx('pon', t, { note: ['C5', 'E5', 'G5'][k], gain: 0.9, pan: [0.1, -0.2, 0.2][k] }));
    for (let s = tWalk + 0.125; s < tSit - 0.05; s += 0.25) S.sfx('step', s, { gain: 0.22, pitch: 4, pan: 0.5 });
    S.sfx('fold', tSit, { gain: 0.45, pitch: -3, pan: 0.4 });
    S.sfx('card_flip', tFlip, { gain: 0.8, pan: 0.4 });
    S.sfx('pon', tDots, { note: 'A5', gain: 0.55, pan: 0.45 });
    [0, 1, 2].forEach(i => S.sfx('blink', tDots + 0.08 + i * 0.09, { gain: 0.5, pan: 0.45 }));
    S.sfx('click', tSpot, { gain: 0.7 }); S.sfx('tiny_bell', tSpot, { note: 'D7', gain: 0.3 });
    for (let i = 0; i < NT; i++) S.sfx('chalk', tStroke(i), { gain: 0.5 + 0.03 * (i % 5), pitch: (i % 5) - 2, pan: 0.15 });
    tPops.forEach((p, k) => { S.sfx('pon', p + 0.04, { note: ['F5', 'A5', 'C6'][k], gain: 0.75, pan: 0.4 }); S.sfx('flick', p, { gain: 0.4 }); });
    S.sfx('chalk', tFlask, { dur: 0.4, gain: 0.6, pitch: -2 });
    S.sfx('tiny_bell', tFlask + 0.45, { note: 'C7', gain: 0.3 });
    [0, 1, 2].forEach(k => S.sfx('fold', tOut + k * 0.06, { gain: 0.5 - k * 0.08, pitch: 2 - k * 2 }));
    S.sfx('rustle', tOut + 0.1, { dur: 0.45, gain: 0.5 });
  },
});
