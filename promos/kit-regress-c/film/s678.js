// vox-mere s678 — lines 6-8 + the loop tail (builder C). Every beat comes from S.L / S.kw and is snapped to the 120 BPM grid with S.q.
// L6 「ところが、見せすぎると飽きて、この効果が止まる」: a dull grey street. The boy walks in during the dead stop of the music (footsteps are the only
//    sound), then on 「見せすぎ」 he multiplies 1 -> 2 -> 4 -> 8 -> 14 across three depth rows (pon on every copy). The girl's chest heart
//    greys and droops in three steps that sit on the wilting music box notes, she yawns on 「飽きて」, and on 「止まる」 a gust blows the whole
//    crowd away like paper (scraps, flutter). She is left alone, slumped; the camera creeps in on her wilted heart.
// L7 「つまり答えは…」: a warm paper rosette stage. A big card on a plinth: 「？」 -> (flip) 「楽」 on 「楽になった」 -> (huge flip) 「好き」
//    landing exactly on the answer chord; the cut-paper letters 「取り違え」 stand up above it with confetti and hearts, then the card flips
//    楽 -> 好き once more (the mix-up). The riser's pizzicato beats shake the card harder every beat while paper sparkles orbit faster.
// L8 「だから好きな人には…」: the opening bus stop again (same art as s12) with a calendar easel. Three short pop-up meetings (the boy pops up
//    beside the girl for half a second, waves, folds away) each fly a small heart onto the easel's clothes line and fill her heart a bit more,
//    the calendar page flips and the sun/moon wheel spins (days pass). On 「長く居すぎず」 he walks in, glances at a tiny clock and waves goodbye
//    early; on 「また会いたい」 her thought balloon pops. The outro holds at dusk (the sun sinks behind the easel), then the curtain dips over the
//    lifting set and the camera glides to HOME exactly at D (loop; s12 shows line 1's set behind the curtain).
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's678', lines: [6, 7, 8],
  build(S, W) {
    const { C, kf, spring, bump, clamp, lerp, E, seg, pulse, hop, lp, TAU, P, mix } = W;
    const Dw = W.draw, sh = W.shape;
    const L = S.L, D = S.D, B = S.B, q = S.q, kw = S.kw;
    const tri = (t, t0, w) => Math.max(0, 1 - Math.abs(t - t0) / w);
    const stepUp = (t, t0, d = 0.25, ease = 'power2.out') => E(ease)(seg(t, t0, t0 + d));       // 0 -> 1 starting at t0
    const f1 = v => (+v).toFixed(1);
    const w6 = W.win(6), w7 = W.win(7), w8 = W.win(8);

    // ------------------------------------------------------------------ shared scenery (the opening street, bright or muted)
    const hills = pal => `${P('M-200 910C120 740 380 820 600 770C820 720 1000 800 1280 750V910Z', pal.hillA)}${P('M-200 910C200 820 500 870 700 840C900 810 1100 860 1280 830V910Z', pal.hillB)}`;
    const skyline = pal => `${hills(pal)}
        ${Dw.house(40, 912, 170, 250, { roof: pal.r[0], wall: pal.w[0] })}${Dw.house(232, 912, 120, 340, { roof: pal.r[1], wall: pal.w[1] })}${Dw.house(372, 912, 190, 200, { flat: true, roof: pal.r[2], wall: pal.w[0] })}
        ${Dw.house(590, 912, 150, 290, { roof: pal.r[3], wall: pal.w[2] })}${Dw.house(764, 912, 220, 220, { roof: pal.r[4], wall: pal.w[0] })}${Dw.house(1000, 912, 150, 300, { roof: pal.r[5], wall: pal.w[0] })}`;
    const street = pal => `${P('M-300 906H1380V1010H-300Z', pal.road)}<path d="M-300 958H1380" stroke="${C.creamL}" stroke-width="7" stroke-dasharray="40 34" opacity=".8"/>
        ${P('M-300 1006H1380V1500H-300Z', pal.walk, '', 'gr2')}<path d="M-300 1010H1380" stroke="${pal.edge}" stroke-width="8"/>${[...Array(14)].map((_, i) => `<path d="M${-260 + i * 110} 1016L${-300 + i * 120} 1500" stroke="${pal.line}" stroke-width="3" opacity=".5"/>`).join('')}
        ${Dw.tree(150, 1012, 1.05, pal.tree, pal.treeD)}${Dw.tree(966, 1012, 0.95, pal.tree2, pal.treeD)}${Dw.lamp(316, 1012, 400)}`;
    const BRIGHT = {
      hillA: C.sage, hillB: '#86A985', r: [C.terra, C.teal, C.mustardD, C.terraD, C.teal, C.mustard], w: [C.cream, '#F1DDBA', '#EFD2B0'],
      road: '#B39A78', walk: '#E7D4AF', edge: C.kraftD, line: C.kraft, tree: C.teal, tree2: '#3C9A92', treeD: C.tealD,
    };
    const MUTED = {
      hillA: '#B6B9A6', hillB: '#A3AA97', r: ['#A98672', '#8C9A94', '#B09B6C', '#957868', '#7F9590', '#B7A57F'], w: ['#E3D8C4', '#DCCFB6', '#E0D0B6'],
      road: '#A39B8E', walk: '#D8CDB6', edge: '#8F8573', line: '#B7A98C', tree: '#7D9A8E', tree2: '#8CA698', treeD: '#5F7A70',
    };
    // exit helper: fold flat on the hinge, staggered
    const foldOut = (t, k) => ({ t: t + k * 0.04, type: 'fold', dur: 0.3 });

    buildL6();
    buildL7();
    buildL8();

    // ====================================================================================================================================
    // LINE 6
    // ====================================================================================================================================
    function buildL6() {
      const { A, Z } = w6;
      const tp = S.qUp(A, 4);                                           // the page lands (23.125)
      const tSee = q(kw(5, '見せすぎ'), 4), tYawn = q(kw(5, '飽きて'), 4), tGust = Math.max(q(kw(5, '止まる'), 4), tSee + 1.5);
      const tWalk = A + 0.1, tArr = tSee - 0.05, XB0 = 430, GX = 705;
      const tW = [tSee + 0.5, tSee + 1.0, tSee + 1.5];                  // the wilting music-box notes: the heart droops on each
      const gy = t => 0.35 * stepUp(t, tW[0], 0.22) + 0.35 * stepUp(t, tW[1], 0.22) + 0.3 * stepUp(t, tW[2], 0.22);
      const wl = t => 0.34 * stepUp(t, tW[0], 0.3, 'back.out(2.2)') + 0.33 * stepUp(t, tW[1], 0.3, 'back.out(2.2)') + 0.33 * stepUp(t, tW[2], 0.3, 'back.out(2.2)');
      const exit6 = k => foldOut(Z, k);

      // ---------------- sky: overcast sheet, a pale sun, clouds that the gust pushes away
      W.add({
        layer: 'sky', name: 'L6 sky', a: tp - 0.01, enter: { t: tp, type: 'drop', dur: 0.5 }, exit: { t: Z + 0.05, type: 'lift', dur: 0.45 },
        svg: `<rect x="-300" y="-100" width="1680" height="1700" fill="#D8CEBC"/><rect class="tx" x="-300" y="-100" width="1680" height="1700" fill="url(#gr2)" opacity=".85"/>
          <g class="cl"><g class="c0">${Dw.cloud(120, 470, 1.35, '#C5BCAB')}</g><g class="c1">${Dw.cloud(640, 380, 1.1, '#CBC2B1')}</g><g class="c2">${Dw.cloud(760, 700, 0.85, '#C9C0AF')}</g></g>
          <g class="pale">${P(sh.circ(300, 640, 70), '#E7DDBF')}${P(sh.circ(300, 640, 44), '#D7CBA6')}</g>`,
        update(t, it) {
          const k = it._k || (it._k = { c: it.qa('.cl > g'), pale: it.q('.pale') });
          const u = E('power2.in')(seg(t, tGust, tGust + 1.0));
          k.c.forEach((c, i) => c.setAttribute('transform', `translate(${f1(-(380 + 120 * i) * u + 14 * Math.sin(TAU * 0.07 * (t - A) + i * 2))} 0)`));
          k.pale.setAttribute('transform', `translate(0 ${f1(40 * seg(t, tW[0], tW[2] + 0.6))})`);   // the sun sags with the heart
        },
      });
      W.add({ layer: 'far', name: 'L6 skyline', svg: skyline(MUTED), ax: 540, ay: 912, x: 540, y: 912, a: tp, enter: { t: tp + 0.04, type: 'pop', dur: 0.4 }, exit: exit6(4) });
      W.add({ layer: 'back', name: 'L6 street', svg: street(MUTED).replace('#F6D27A', '#CBC3AA'), ax: 540, ay: 1006, x: 540, y: 1006, a: tp, enter: { t: tp + 0.08, type: 'pop', dur: 0.4 }, exit: exit6(3) });
      // wilted flowers along the front (grey petals, bent)
      W.add({
        layer: 'near', name: 'L6 flowers', svg: `${Dw.grass(90, 1000, 1238, '#6F8F84', 44)}${Dw.flower(392, 1214, 1.1, C.grey)}${Dw.flower(452, 1226, 0.85, '#A99F8F')}${Dw.flower(612, 1222, 0.9, C.grey)}${Dw.flower(880, 1214, 1.05, '#A99F8F')}`,
        ax: 540, ay: 1238, x: 540, y: 1238, a: tp, enter: { t: tp + 0.12, type: 'pop', dur: 0.36 }, exit: exit6(0),
      });

      // ---------------- the girl: smiling and full of pink -> greys and droops in three steps, yawns, gets blown at, is left alone
      const gp = t => {
        const g = gy(t), w = wl(t), yaw = seg(t, tYawn, tYawn + 0.12) * (1 - seg(t, tYawn + 0.62, tYawn + 0.85)), gst = tri(t, tGust + 0.12, 0.14);
        const late = seg(t, tGust + 0.5, tGust + 0.9);
        let eyes = 'dot', mouth = 'smile';
        if (t > tSee + 0.2) { eyes = 'half'; mouth = 'closed'; }
        if (t > tYawn && t < tYawn + 0.8) { eyes = 'shut'; mouth = 'yawn'; }
        if (t >= tYawn + 0.8 && t < tGust) { eyes = 'half'; mouth = 'frown'; }
        if (t >= tGust && t < tGust + 0.35) { eyes = 'wide'; mouth = 'o'; }
        if (t >= tGust + 0.35) { eyes = 'half'; mouth = 'frown'; }
        const look = t < tSee ? -0.6 * seg(t, tArr - 0.4, tArr) : t < tGust ? -0.9 + 1.4 * seg(Math.sin(TAU * 0.5 * (t - tSee)), -1, 1) : -0.4 + 0.6 * late;
        return {
          heart: { fill: 1, grey: g, wilt: w, glow: 0.7 * (1 - g) * (t < tSee ? 1 : 0), beat: t < tSee ? 0.6 * Math.max(0, Math.sin(TAU * 1.6 * t)) : 0 },
          eyes, mouth, look, lookY: 0.4 * yaw - 0.3 * late, blink: tri(t, tSee - 0.5, 0.06), blush: lerp(0.5, 0, g),
          head: -10 * yaw + 5 * w + 4 * Math.sin(TAU * 0.4 * t) * late - 7 * gst, headY: 4 * w, lean: -3 * w - 6 * gst + 1.2 * Math.sin(lp(t, 0.3)),
          armL: 4 * w, armR: 162 * yaw + (t < tArr + 0.7 && t > tArr ? 140 * tri(t, tArr + 0.35, 0.3) : 0), bob: -6 * yaw + 3 * w,
        };
      };
      W.puppet('girl', { layer: 'act', name: 'L6 girl', x: GX, y: 1192, a: tp - 0.01, enter: { t: tp + 0.06, type: 'pop', dur: 0.36 }, exit: exit6(1), update(t, it) { it.pose(gp(t)); } });

      // ---------------- the boy walks in during the silence, then 13 copies pop up on 「見せすぎると」
      const CROWD = [   // [layer, x, y, scale, popTime]; index 0 is the boy who walks in
        ['act', XB0, 1192, 1.0, 0],
        ['set', 270, 1150, 0.86, tSee],
        ['mid', 520, 1100, 0.72, tSee + 0.25], ['back', 360, 1046, 0.6, tSee + 0.375],
        ['set', 560, 1150, 0.86, tSee + 0.5], ['back', 640, 1042, 0.58, tSee + 0.5625], ['mid', 330, 1104, 0.72, tSee + 0.625], ['back', 180, 1048, 0.6, tSee + 0.6875],
        ['mid', 850, 1100, 0.72, tSee + 0.75], ['back', 820, 1040, 0.58, tSee + 0.8125], ['back', 480, 1046, 0.6, tSee + 0.875], ['mid', 200, 1104, 0.72, tSee + 0.9375],
        ['set', 420, 1150, 0.86, tSee + 1.0], ['back', 930, 1040, 0.56, tSee + 1.0625],
      ];
      CROWD.forEach(([layer, x, y, s, t0], i) => {
        const dep = i === 0 ? 0 : t0 - tSee, tOut = tGust + 0.025 * ((i * 5) % 7), b = tOut + 0.95;
        const side = Math.sign(GX - x) || 1, ph = i * 1.37;
        W.puppet('boy', {
          layer, name: 'L6 boy ' + i, x: i === 0 ? 0 : x, y, s, a: i === 0 ? tWalk - 0.01 : t0 - 0.01, b,
          enter: i === 0 ? null : { t: t0, type: 'pop', dur: 0.3 },
          update(t, it) {
            let px = x, walk = null;
            if (i === 0) {
              const u = seg(t, tWalk, tArr);
              px = lerp(70, XB0, E('sine.out')(u)); walk = u < 1 ? TAU * 2.5 * (t - tWalk) : null;
            }
            it.dx = i === 0 ? px : 0;
            const crowd = t > t0 ? 1 : 0, wave = Math.sin(TAU * (1.6 + 0.2 * (i % 3)) * (t - t0) + ph);
            const arr = i === 0 ? seg(t, tArr, tArr + 0.2) : 1;
            it.pose({
              walk, look: side * 1.1 * arr, eyes: i === 0 && t > tArr && t < tSee + 0.4 ? 'happy' : 'dot', mouth: i % 3 === 1 ? 'open' : 'smile',
              armR: arr * crowd * (110 + 50 * wave) * (i % 2 ? 1 : 0.7) * (t > tSee + 0.15 || i > 0 ? 1 : 0.2), armL: i % 4 === 2 ? 70 + 40 * Math.sin(TAU * 1.7 * t + ph) : 0,
              lean: side * (3 + 2.5 * Math.sin(TAU * 1.2 * t + ph)), bob: -5 * Math.abs(Math.sin(TAU * 1.2 * t + ph)) * crowd, blush: 0.4, head: 3 * Math.sin(TAU * 0.9 * t + ph),
            });
            // the gust: each paper boy flaps, spins on its vertical axis and is blown to the left
            const u = seg(t, tOut, tOut + 0.8);
            if (u > 0) {
              const e = E('power2.in')(u);
              it.dx += -1500 * e - 40 * u; it.dy = -420 * E('power1.out')(u) + 150 * Math.sin(TAU * 0.9 * u + ph); it.r = -400 * u * (1 + 0.1 * (i % 3)); it.ry = 540 * u; it.o = 1 - 0.6 * seg(u, 0.7, 1);
            }
          },
        });
      });

      // ---------------- the gust: scraps of paper race across the stage; light and camera
      W.burst({ t: tGust, x: 1000, y: 880, layer: 'near', kind: 'scraps', n: 28, spread: 520, up: 260, wind: -1650, dur: 1.25, seed: 61, size: 1.2, stagger: 0.012, colors: [C.mustard, C.teal, C.terra, C.creamL, C.rose, '#CBBFA6'] });
      W.burst({ t: tGust + 0.12, x: 980, y: 1000, layer: 'front', kind: 'scraps', n: 14, spread: 360, up: 120, wind: -1900, dur: 1.0, seed: 62, size: 1.7, stagger: 0.02, colors: ['#D8CEBC', C.creamL, '#CBBFA6'] });
      W.light.key(A + 0.05, { x: 560, y: 380, night: 0.14, warm: 0.1, R: 1050 }, 0.4, 'power2.out');
      W.light.key(tYawn, { x: 640, y: 520, night: 0.24, warm: 0.04, R: 900 }, 0.6, 'sine.inOut');
      W.light.key(tGust, { x: 700, y: 640, night: 0.3, warm: 0.02, R: 780 }, 0.5, 'sine.inOut');
      // ---------------- camera: wide on the street, creeps in as the crowd grows, shakes on the gust, ends on her wilted heart
      W.cam.key(A, W.cam.frame(560, 880, 18), 0.55, 'power3.inOut');
      W.cam.key(tSee - 0.2, W.cam.frame(600, 900, 70), tGust - tSee - 0.1, 'sine.inOut');
      W.cam.shake(tGust, 7, 0.22);
      W.cam.key(tGust + 0.25, W.cam.frame(GX - 80, 960, 40), 0.8, 'sine.inOut');
      W.cam.key(tGust + 1.1, W.cam.frame(GX - 20, 930, 118), Z - tGust - 1.1, 'sine.inOut');

      // ---------------- L6 sound (the music is dead from 23.45 to 24.0: foley alone)
      S.sfx('swish', A, { dur: 0.3, gain: 0.5 });
      S.sfx('page_flip', A + 0.22, { dur: 0.22, gain: 0.55 });
      [tp, tp + 0.04, tp + 0.08, tp + 0.12].forEach((t, k) => S.sfx('fold', t, { gain: 0.55 - k * 0.08, pitch: -k * 2, pan: [0, -0.3, 0.3, 0][k] }));
      S.sfx('pon', tp + 0.06, { note: 'G5', gain: 0.55, pan: 0.3 });
      for (let t = tWalk + 0.1; t < tArr; t += 0.2) S.sfx('step', S.q(t, 8), { gain: 0.5, pitch: Math.round((t - tWalk) * 5) % 2 ? 2 : 0, pan: lerp(-0.6, -0.1, (t - tWalk) / (tArr - tWalk)) });
      S.sfx('flick', tArr, { gain: 0.4, pan: -0.2 });
      const NOTES = ['F5', 'G5', 'A5', 'C6', 'D6', 'E6', 'F6', 'G6', 'A6', 'C7'];
      CROWD.forEach(([, x, , , t0], i) => {
        if (!i) return;
        S.sfx('pon', t0, { note: NOTES[(i - 1) % NOTES.length], gain: Math.max(0.4, 0.85 - i * 0.03), pan: clamp((x - 540) / 450, -0.8, 0.8) });
      });
      S.sfx('rustle', tSee + 0.25, { dur: 0.9, gain: 0.35, rise: 1 });
      tW.forEach((t, k) => { S.sfx('wilt', t, { dur: 0.5, gain: 0.55 + 0.1 * k, pan: 0.3 }); S.sfx('tiny_bell', t, { note: ['D6', 'A5', 'F5'][k], gain: 0.14, dur: 0.6 }); });
      S.sfx('yawn', tYawn, { gain: 0.85, pan: 0.3 });
      S.sfx('slide_whistle', tYawn + 0.05, { dir: 'down', dur: 0.7, gain: 0.32, pan: 0.3 });
      S.sfx('flutter', tGust - 0.04, { dur: 1.1, gain: 0.8 });
      S.sfx('swish', tGust - 0.18, { dur: 0.45, gain: 0.7 });
      S.sfx('thump', tGust, { gain: 0.35 });
      S.sfx('rustle', tGust + 0.5, { dur: 0.6, gain: 0.3 });
      [0, 1, 2].forEach(k => S.sfx('fold', Z + k * 0.06, { gain: 0.45 - k * 0.08, pitch: 2 - k * 2 }));
    }

    // ====================================================================================================================================
    // LINE 7
    // ====================================================================================================================================
    function buildL7() {
      const { A, Z } = w7;
      const tp = S.qUp(A, 4), tCard = tp + 0.125;
      const tAns = q(kw(6, '取り違え'), 2), tF2 = tAns, tF2s = tAns - 0.28;           // the huge flip lands on the answer chord
      const tF1 = Math.max(tCard + 0.9, q(kw(6, '楽'), 4)), tF1s = tF1 - 0.3;
      const tF3 = tAns + 0.5, tF3s = tF3 - 0.22, tF4 = tAns + 0.875, tF4s = tF4 - 0.25;       // the mix-up: 好き -> 楽 -> 好き again
      const tRis = q(L[6].t0, 2);
      const CW = 420, CH = 540, CX = 540, CB = 1040;                                   // the card: centre x, bottom (hinge) y
      const FLIPS = [[tF1s, tF1, 1.6, 70], [tF2s, tF2, 1.5, 120], [tF3s, tF3, 1.3, 60], [tF4s, tF4, 1.3, 80]];
      const ang = t => FLIPS.reduce((a, [s0, s1, ov]) => a + 180 * E(`back.out(${ov})`)(seg(t, s0, s1)), 0);
      const beat = t => (t >= tRis && t < tAns ? ((t - tRis) % 0.5) : 9);                // time since the last riser beat
      const amp = t => lerp(0.4, 1.6, seg(t, tRis, tAns));

      // ---------------- sky: a warm rosette of rays behind the card
      let rays = '';
      for (let i = 0; i < 24; i++) { const a0 = i / 24 * TAU, a1 = (i + 1) / 24 * TAU; rays += `<path d="M540 740L${f1(540 + 1500 * Math.cos(a0))} ${f1(740 + 1500 * Math.sin(a0))}L${f1(540 + 1500 * Math.cos(a1))} ${f1(740 + 1500 * Math.sin(a1))}Z" fill="${i % 2 ? '#F8E3B0' : '#F2C766'}"/>`; }
      W.add({
        layer: 'sky', name: 'L7 rosette', a: tp - 0.01, enter: { t: tp, type: 'drop', dur: 0.5 }, exit: { t: Z + 0.05, type: 'lift', dur: 0.45 },
        svg: `<rect x="-400" y="-200" width="1880" height="1800" fill="#F8E3B0"/><g class="rays">${rays}</g><rect class="tx" x="-400" y="-200" width="1880" height="1800" fill="url(#gr2)" opacity=".9"/>
          <g class="ring">${P(sh.circ(540, 740, 420), C.terra)}${P(sh.circ(540, 740, 390), C.mustard)}${P(sh.circ(540, 740, 360), '#F8E3B0')}<circle cx="540" cy="740" r="405" fill="none" stroke="${C.creamL}" stroke-width="6" stroke-dasharray="2 16" stroke-linecap="round"/></g>`,
        update(t, it) {
          const k = it._k || (it._k = { r: it.q('.rays'), ring: it.q('.ring') });
          const spd = 1 + 5 * E('power2.in')(seg(t, tRis, tAns)) + 12 * pulse(t, tAns, 0.5);
          k.r.setAttribute('transform', `rotate(${f1((t - tp) * 2.2 * spd)} 540 740)`);
          const pu = 1 + 0.07 * bump(t, tAns, 1, 0.22) + 0.012 * Math.max(0, Math.exp(-beat(t) * 9)) * amp(t);
          k.ring.setAttribute('transform', `translate(540 740) scale(${pu.toFixed(3)}) translate(-540 -740)`);
        },
      });
      // ---------------- the stage floor and the plinth
      W.add({
        layer: 'mid', name: 'L7 floor', svg: `${P('M-200 1110H1280V1500H-200Z', C.kraft, '', 'gr2')}<path d="M-200 1114H1280" stroke="${C.kraftD}" stroke-width="8"/>${[...Array(12)].map((_, i) => `<path d="M${-180 + i * 120} 1120L${-340 + i * 150} 1500" stroke="${C.kraftD}" stroke-width="3" opacity=".5"/>`).join('')}`,
        ax: 540, ay: 1110, x: 540, y: 1110, a: tp - 0.01, enter: { t: tp, type: 'pop', dur: 0.4 }, exit: foldOut(Z, 2),
      });
      W.add({
        layer: 'set', name: 'L7 plinth', z: 1,
        svg: `${P(sh.rr(236, 1040, 608, 46, 12), C.mustard)}${P('M268 1084H812V1256H268Z', C.terra)}${P(sh.rr(252, 1070, 576, 22, 8), C.mustardD)}
          <path d="M300 1122H780M300 1160H780" stroke="${C.creamL}" stroke-width="5" stroke-dasharray="3 14" stroke-linecap="round" opacity=".7"/>${Dw.heart(540, 1198, 2.4, C.creamL)}`,
        ax: 540, ay: 1256, x: 540, y: 1256, a: tp - 0.01, enter: { t: tp + 0.03, type: 'pop', dur: 0.4 }, exit: foldOut(Z, 1),
      });

      // ---------------- the card: 「？」 -> 「楽」 -> 「好き」 (rotateY; the second face is pre-mirrored so it reads right after the half turn)
      const face = (fill, rim) => `${P(sh.rr(0, 0, CW, CH, 28), fill, '', 'gr2')}<rect x="18" y="18" width="${CW - 36}" height="${CH - 36}" rx="18" fill="none" stroke="${rim}" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round" opacity=".95"/>`;
      const big = (x, y, t, size, col, sh1) => `${Dw.text(x + 4, y + 7, t, { font: 'Kaisei Decol', weight: 700, size, color: sh1 })}${Dw.text(x, y, t, { font: 'Kaisei Decol', weight: 700, size, color: col })}`;
      const fQ = `${face(C.creamL, C.kraft)}${big(CW / 2, CH * 0.48, '？', 360, C.terra, C.terraD)}`;
      const fB = `${face(C.teal, C.creamL)}${big(CW / 2, CH * 0.45, '楽', 340, C.creamL, C.tealD)}
        <path d="M60 470Q120 434 180 470T300 470T360 470" fill="none" stroke="${C.creamL}" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 16" opacity=".9"/>${Dw.cloud(60, 104, 0.85, '#8FC4BC')}${Dw.cloud(226, 86, 0.65, '#8FC4BC')}`;
      const fC = `${face(C.pink, C.creamL)}${Dw.heart(CW / 2, 140, 5.6, C.terra)}${big(CW / 2, CH * 0.6, '好き', 186, C.creamL, C.terraD)}${Dw.sparkle(74, 76, 20, C.creamL)}${Dw.sparkle(CW - 70, 112, 15, C.creamL)}${Dw.sparkle(CW - 90, CH - 84, 18, C.mustard)}`;
      W.add({
        layer: 'set', name: 'L7 card', z: 3, w: CW, h: CH, ax: CW / 2, ay: CH, x: CX, y: CB,
        svg: `<g class="fQ">${fQ}</g><g class="fB" transform="translate(${CW} 0) scale(-1 1)">${fB}</g><g class="fC">${fC}</g>`,   // 楽 is pre-mirrored: it shows on the odd (back) halves
        a: tCard - 0.01, enter: { t: tCard, type: 'pop', dur: 0.4 }, exit: foldOut(Z, 0),
        update(t, it) {
          const k = it._k || (it._k = { q: it.q('.fQ'), b: it.q('.fB'), c: it.q('.fC') });
          const th = ang(t);
          const n = clamp(Math.floor((th + 90) / 180), 0, 4), which = n === 0 ? 0 : n % 2 ? 1 : 2;      // resting face n: Q, 楽(mirrored), 好き, 楽, 好き
          k.q.setAttribute('display', which === 0 ? 'inline' : 'none'); k.b.setAttribute('display', which === 1 ? 'inline' : 'none'); k.c.setAttribute('display', which === 2 ? 'inline' : 'none');
          it.ry = th - 360 * Math.round(th / 360);
          it.dy = -FLIPS.reduce((a, [s0, s1, , h]) => a + hop(t - s0, s1 - s0, h), 0);
          const bt = beat(t), a = amp(t);
          it.dy += -9 * a * Math.exp(-bt * 10) * (bt < 9 ? 1 : 0);
          it.r = (t > tF2 ? 1.3 * Math.sin(TAU * 0.7 * t) : 0.6 * Math.sin(TAU * 0.5 * t)) + (bt < 9 ? 1.5 * a * Math.exp(-bt * 8) * (Math.floor((t - tRis) / 0.5) % 2 ? 1 : -1) : 0);
          it.sy = 1 - 0.05 * pulse(t, tF1, 0.08) - 0.07 * pulse(t, tF2, 0.1) - 0.04 * pulse(t, tF3, 0.08) - 0.04 * pulse(t, tF4, 0.08) + 0.03 * a * Math.exp(-bt * 12) * (bt < 9 ? 1 : 0);
          it.sx = 1 + 0.05 * pulse(t, tF2, 0.1);
        },
      });
      // ---------------- anticipation: paper sparkles orbit the card faster and faster during the riser and are gone on the answer
      const NSP = 8;
      W.add({
        layer: 'near', name: 'L7 orbit', z: 10, svg: [...Array(NSP)].map((_, i) => `<g class="o">${Dw.sparkle(0, 0, 30 + (i % 3) * 9, [C.terra, C.teal, C.pink, C.creamL][i % 4])}</g>`).join(''),
        a: tRis - 0.01, b: tAns + 0.04, enter: { t: tRis, type: 'fade', dur: 0.35 },
        update(t, it) {
          const u = seg(t, tRis, tAns), a = 50 * (t - tRis) + 420 * E('power2.in')(u);
          (it._o || (it._o = it.qa('.o'))).forEach((g, i) => {
            const th = (a + i * 360 / NSP) * Math.PI / 180, x = 540 + (400 - 30 * u) * Math.cos(th), y = 770 + (250 - 20 * u) * Math.sin(th);
            g.setAttribute('transform', `translate(${f1(x)} ${f1(y)}) rotate(${f1(a * 0.8 + i * 40)}) scale(${((0.7 + 0.35 * Math.sin(TAU * 1.5 * t + i * 1.7)) * (0.7 + 0.5 * u)).toFixed(2)})`);
          });
        },
      });
      // ---------------- the letters 「取り違え」 stand up on the answer chord (one per 16th)
      const lt = [0, 1, 2, 3].map(i => tAns + i * 0.125);
      W.letters({ text: '取り違え', x: 540, y: 394, size: 150, adv: 160, colors: [C.terra, C.teal, C.mustardD, C.pink], times: lt, out: Z, outStep: 0.04, layer: 'near', seed: 77, jitter: 8, gain: 0.95 });
      lt.forEach(t => S.cue('letter', t));
      S.cue('answer', tAns);
      // small stars on the 「楽」 flip, a big confetti + hearts on the answer
      W.burst({ t: tF1, x: CX, y: 770, layer: 'near', kind: 'stars', n: 9, up: 300, dur: 0.8, seed: 71, size: 0.9, colors: [C.creamL, C.mustard, '#8FC4BC'] });
      W.burst({ t: tF3, x: CX, y: 770, layer: 'near', kind: 'stars', n: 6, up: 240, dur: 0.7, seed: 74, size: 0.8, colors: [C.creamL, '#8FC4BC'] });
      W.burst({ t: tF4, x: CX, y: 770, layer: 'near', kind: 'stars', n: 6, up: 280, dur: 0.55, seed: 75, size: 0.9, stagger: 0.012, colors: [C.creamL, C.pinkL, C.mustard] });
      W.burst({ t: tAns, x: CX, y: 640, layer: 'near', kind: 'confetti', n: 46, up: 520, spread: 380, dur: 1.05, seed: 72, size: 1.1, stagger: 0.006, colors: [C.mustard, C.teal, C.terra, C.creamL, C.rose, C.pink] });
      W.burst({ t: tAns + 0.06, x: CX, y: 860, layer: 'front', kind: 'hearts', n: 14, up: 560, spread: 420, dur: 1.0, seed: 73, size: 1.2, stagger: 0.02 });
      // ---------------- light + camera
      W.light.key(A + 0.05, { x: 540, y: 560, night: 0, warm: 0.85, R: 1000 }, 0.4, 'power2.out');
      W.light.key(tAns - 0.06, { x: 540, y: 520, warm: 1, R: 620 }, 0.1, 'power2.in');
      W.light.key(tAns + 0.08, { x: 540, y: 600, warm: 1, R: 1250 }, 0.5, 'power2.out');
      W.cam.key(A, W.cam.frame(540, 790, 26), 0.55, 'power3.inOut');
      W.cam.key(A + 0.6, W.cam.frame(540, 780, 72), tF2s - A - 0.6, 'sine.inOut');
      W.cam.key(tF2s, W.cam.frame(540, 760, 105), 0.28, 'power2.in');
      W.cam.key(tAns + 0.02, W.cam.frame(540, 700, 14), 0.9, 'back.out(1.2)');
      W.cam.shake(tAns, 6, 0.2);
      W.cam.key(tAns + 0.5, W.cam.frame(540, 740, 40), Z - tAns - 0.5, 'sine.inOut');
      // ---------------- L7 sound
      S.sfx('swish', A, { dur: 0.3, gain: 0.5 });
      S.sfx('page_flip', tp + 0.05, { dur: 0.25, gain: 0.7 });
      [tp, tp + 0.03, tp + 0.06].forEach((t, k) => S.sfx('fold', t, { gain: 0.55 - k * 0.1, pitch: -k * 2, pan: [-0.3, 0.3, 0][k] }));
      S.sfx('pon', tCard, { note: 'D5', gain: 0.8 });
      S.sfx('sparkle', tCard + 0.1, { gain: 0.35 });
      for (let t = tRis, k = 0; t < tAns - 0.01; t += 0.5, k++) S.sfx('tick', t, { pitch: k * 2, gain: 0.5 + 0.06 * k });
      S.sfx('rustle', tRis, { dur: tAns - tRis - 0.35, gain: 0.3, rise: 1 });
      S.sfx('card_flip', tF1, { gain: 0.8, pan: 0.1 }); S.sfx('tiny_bell', tF1, { note: 'A6', gain: 0.35, dur: 0.9 });
      S.cue('hit', tF1, { note: 'A4' });
      S.sfx('whirr', tF2s, { dur: 0.22, gain: 0.35 });
      S.sfx('card_flip', tF2, { gain: 1, pan: 0 }); S.sfx('thump', tF2, { gain: 0.6 });
      S.sfx('card_flip', tF3, { gain: 0.65, pan: -0.15, pitch: 2 }); S.sfx('card_flip', tF4, { gain: 0.8, pan: 0.15 });
      S.sfx('whirr', tF3s, { dur: 0.18, gain: 0.25 }); S.sfx('whirr', tF4s, { dur: 0.2, gain: 0.25 });
      S.sfx('sparkle', tF4 + 0.02, { gain: 0.5 });
      S.sfx('sparkle', tAns + 0.04, { gain: 0.8 }); S.sfx('tiny_bell', tAns + 0.5, { note: 'F7', gain: 0.35, dur: 1.2 });
      S.sfx('heart_pop', tAns + 0.06, { pitch: 7, gain: 0.7 }); S.sfx('flick', tAns + 0.02, { gain: 0.5 });
      [0, 1, 2].forEach(k => S.sfx('fold', Z + k * 0.06, { gain: 0.5 - k * 0.08, pitch: 2 - k * 2 }));
      S.sfx('rustle', Z + 0.05, { dur: 0.4, gain: 0.45 });
    }

    // ====================================================================================================================================
    // LINE 8 (+ the loop)
    // ====================================================================================================================================
    function buildL8() {
      const { A } = w8;
      const tp = S.qUp(A, 4), XG = 650, XM = 490;                                      // the set lands; girl x; where the boy meets her
      const tM = [q(kw(7, '少しずつ'), 4), q(kw(7, '何度も'), 4), q(kw(7, '会う'), 4)].map((t, i, a) => (i ? Math.max(t, a[i - 1] + 0.375) : t));
      const tLong = q(kw(7, '長く'), 4), tClock = q(kw(7, '居すぎ'), 4), tBye = q(kw(7, 'ず', 1), 4);       // 'ず' of 「居すぎず」 (2nd 'ず' of the line)
      const tBal = q(kw(7, 'また会いたい'), 4), tLikes = q(kw(7, '好きな人'), 4);
      const tOut = D - 1.12, tCur = D - 1.2;                                            // everything lifts away under the dropping curtain
      const tWalk4 = tLong - 0.6, tArr4 = tLong - 0.05, tLeave = Math.max(tBye + 0.2, tClock + 0.45);
      const mEnd = tM.map(t => t + 0.3), tDay = tM.map(t => t + 0.5);
      const FILL = [0.3, 0.52, 0.74, 0.9, 1];
      const meetFill = t => { let f = 0.06; [tM[0] + 0.1, tM[1] + 0.1, tM[2] + 0.1, tArr4 + 0.4, tBal + 0.1].forEach((c, k) => { f = lerp(f, FILL[k], E('back.out(2)')(seg(t, c, c + 0.28))); }); return f; };
      const tDusk = tBal + 1.15;
      const spin = t => 696 * E('sine.inOut')(seg(t, tM[0] - 0.1, tM[2] + 0.55)) - 46 * E('sine.inOut')(seg(t, tDusk, tOut - 0.05));   // two days flicker by (the sun ends a little left of the top, clear of the balloon), then it sinks behind the easel
      const nightAt = t => Math.pow(Math.sin(spin(t) * Math.PI / 360), 2);
      const exitAll = k => ({ t: tOut + k * 0.015, type: 'lift', dur: 0.4 });

      // ---------------- the opening street again (same art as s12), sun/moon wheel behind
      W.add({
        layer: 'sky', name: 'L8 wheel', svg: `<g>${Dw.sun(540, 560, 74)}</g><g transform="rotate(180 540 1160)">${Dw.moon(540, 560, 66)}${Dw.star(470, 520, 14)}${Dw.star(612, 610, 10, C.creamL)}</g>`,
        ax: 540, ay: 1160, x: 540, y: 1160, a: tp - 0.01, enter: { t: tp, type: 'drop', dur: 0.5 }, exit: { t: tOut, type: 'lift', dur: 0.45 },
        update(t, it) { it.r = spin(t) + 3 * Math.sin(lp(t, 0.3)); },
      });
      W.add({
        layer: 'far', name: 'L8 skyline', svg: skyline(BRIGHT), ax: 540, ay: 912, x: 540, y: 912, a: tp - 0.01, enter: { t: tp + 0.04, type: 'pop', dur: 0.4 }, exit: exitAll(5),
        update(t, it) { const n = nightAt(t), col = mix(C.ink, '#F6D27A', n * 1.15); (it._w || (it._w = it.qa('.win'))).forEach((w, i) => w.setAttribute('fill', (i * 7) % 5 < 3 ? col : mix(C.ink, '#E9B65C', n * 0.6))); },
      });
      W.add({
        layer: 'back', name: 'L8 street', svg: street(BRIGHT), ax: 540, ay: 1006, x: 540, y: 1006, a: tp - 0.01, enter: { t: tp + 0.08, type: 'pop', dur: 0.4 }, exit: exitAll(4),
        update(t, it) { (it._g || (it._g = it.q('.lampGlass'))).setAttribute('fill', mix('#E9D7A8', '#FFE48A', nightAt(t))); },
      });
      W.add({ layer: 'mid', name: 'L8 bus stop', svg: Dw.busStop(600, 1150), ax: 600, ay: 1150, x: 600, y: 1150, a: tp - 0.01, enter: { t: tp + 0.12, type: 'pop', dur: 0.4 }, exit: exitAll(3) });
      W.add({
        layer: 'near', name: 'L8 flowers', svg: `${Dw.grass(90, 1000, 1238, C.teal, 44)}${Dw.flower(392, 1214, 1.1, C.rose)}${Dw.flower(452, 1226, 0.85, C.mustard)}${Dw.flower(612, 1222, 0.9, C.creamL)}${Dw.flower(880, 1214, 1.05, C.rose)}`,
        ax: 540, ay: 1238, x: 540, y: 1238, a: tp - 0.01, enter: { t: tp + 0.16, type: 'pop', dur: 0.36 }, exit: exitAll(0),
      });

      // ---------------- two paper birds cross the sky while the street waits for him
      [[0, 400, tp + 0.3], [1, 470, tp + 0.45]].forEach(([i, y0, t0]) => {
        W.add({
          layer: 'far', name: 'L8 bird ' + i, w: 90, h: 50, ax: 45, ay: 25, x: 0, y: 0, a: t0, b: t0 + 1.2, svg: P('M4 26Q24 -4 45 18Q66 -4 86 26Q66 12 45 34Q24 12 4 26Z', C.ink),
          update(t, it) { const u = seg(t, t0, t0 + 1.2); it.dx = lerp(-60, 1140, u); it.dy = y0 + 34 * Math.sin(TAU * 0.8 * u + i * 2); it.sy = 0.3 + 0.7 * Math.abs(Math.cos(TAU * 3.4 * (t - t0))); it.r = 6 * Math.sin(TAU * 0.8 * u + i * 2); },
        });
      });
      S.sfx('flutter', tp + 0.3, { dur: 0.9, gain: 0.16, pan: -0.3 });

      // ---------------- the calendar easel with a clothes line for the little hearts
      const EW = 300, EH = 560, EXC = 318, EB = 1170, ES = 0.92;                       // easel box, centre x, bottom y, scale
      const slotX = [62, 112, 162, 212], slotY = [356, 366, 366, 356];
      const PGW = 236, PGH = 250, NP = 5;                                             // 4 pages flip away, the 5th is the fresh one
      let pages = '';
      for (let i = 0; i < NP; i++) {
        pages += `<g class="pg">${P(sh.rr(0, 30, PGW, PGH - 30, 8), C.creamL, '', 'gr2')}${P(sh.rr(0, 30, PGW, 62, 8), C.terra)}<path d="M0 84H${PGW}" stroke="${C.terraD}" stroke-width="3" opacity=".5"/>
          ${[...Array(15)].map((_, k) => `<rect x="${14 + (k % 5) * 41}" y="${108 + Math.floor(k / 5) * 44}" width="32" height="34" rx="5" fill="${C.cream}"/>`).join('')}
          ${P(sh.rr(PGW / 2 - 30, 40, 60, 14, 6), C.creamL)}</g>`;
      }
      let slots = '';
      slotX.forEach((x, k) => { slots += `<g class="hg" data-k="${k}"><path d="M${x} ${slotY[k] - 22}V${slotY[k] - 4}" stroke="${C.ink}" stroke-width="3"/>${Dw.heart(x, slotY[k] + 16, 1.9, [C.pink, C.terra, C.rose, C.pink][k])}${P(sh.rr(x - 6, slotY[k] - 8, 12, 14, 3), C.mustard)}</g>`; });
      W.add({
        layer: 'set', name: 'L8 easel', w: EW, h: EH, ax: EW / 2, ay: EH, x: EXC, y: EB,
        svg: `${P(sh.rr(54, 380, 18, 180, 5), C.kraftD)}${P(sh.rr(228, 380, 18, 180, 5), C.kraftD)}${P(sh.rr(8, 0, 284, 412, 18), C.kraft)}${P(sh.rr(20, 12, 260, 388, 12), C.creamL, '', 'gr2')}
          <g transform="translate(32 28)">${pages}<path d="M26 20V40M60 20V40M94 20V40M128 20V40M162 20V40M196 20V40" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/></g>
          <path d="M30 ${slotY[0] - 20}Q150 ${slotY[1] - 6} 270 ${slotY[0] - 20}" fill="none" stroke="${C.ink}" stroke-width="3" opacity=".8"/>${slots}`,
        a: tp - 0.01, enter: { t: tp + 0.05, type: 'pop', dur: 0.4 }, exit: exitAll(2),
        update(t, it) {
          const k = it._k || (it._k = { pg: it.qa('.pg'), hg: it.qa('.hg') });
          // page flips: the top page (last in the DOM) peels up over its binding on each meeting, the last one at the end
          const flips = [tDay[0], tDay[1], tDay[2], tOut - 0.7];
          for (let i = 0; i < flips.length; i++) {
            const pg = k.pg[NP - 1 - i], u = seg(t, flips[i], flips[i] + 0.26);
            const sy = Math.cos(Math.PI * E('power1.in')(u)), g = pg;
            g.setAttribute('transform', `translate(0 ${f1(-34 * Math.sin(Math.PI * u))}) translate(0 30) scale(1 ${Math.abs(sy) < 0.04 ? 0.04 : sy.toFixed(3)}) translate(0 -30)`);
            g.setAttribute('display', u >= 1 ? 'none' : 'inline'); g.setAttribute('opacity', (1 - 0.5 * seg(u, 0.5, 1)).toFixed(2));
          }
          k.hg.forEach((h, i) => {
            const lt = tM[i] + 0.5, u = E('back.out(2.4)')(seg(t, lt, lt + 0.3));
            h.setAttribute('display', u > 0 ? 'inline' : 'none');
            h.setAttribute('transform', `translate(${slotX[i]} ${slotY[i] - 20}) scale(${f1(Math.max(0.01, u) * 1)}) rotate(${f1(6 * Math.sin(TAU * 0.9 * t + i * 2))}) translate(${-slotX[i]} ${-(slotY[i] - 20)})`);
          });
          it.s = ES; it.r = 0.6 * Math.sin(lp(t, 0.5));
        },
      });

      // ---------------- the girl at the bus stop: her heart fills a bit more after every short meeting
      const gp = t => {
        const f = meetFill(t), after = seg(t, tBal, tBal + 0.2);
        const meeting = tM.some(m => t > m && t < m + 0.55) || (t > tWalk4 + 0.3 && t < tLeave + 0.6);
        const lookB = (t < tM[0] ? -0.7 * tri(t, tp + 0.9, 0.3) : -0.8 * (meeting ? 1 : 0.3)) * (1 - after);        // she glances along the empty street, then at him
        const hapT = [...tM, tArr4 + 0.4].some(c => t > c && t < c + 0.4) || (t > tBal && t < tBal + 1.6) || t > tBye;
        return {
          heart: { fill: f, glow: 0.9 * after * (0.75 + 0.25 * Math.sin(TAU * 2 * t)) + 0.5 * [...tM, tArr4 + 0.4].reduce((a, c) => a + bump(t, c + 0.1, 1, 0.14), 0), beat: [...tM, tArr4 + 0.4, tBal].reduce((a, c) => a + bump(t, c + 0.1, 1, 0.13), 0) + 0.6 * bump(t, tLikes, 1, 0.16) },
          look: lookB, lookY: -0.2 * after, eyes: hapT ? 'happy' : 'dot', mouth: 'smile', blink: tri(t, tM[0] - 0.4, 0.06),
          blush: lerp(0.1, 1, f * f), head: 3 * Math.sin(lp(t + 2, 0.5)) + 6 * after, bob: -9 * hop(t - tBal, 0.3, 1) - 5 * [...tM].reduce((a, c) => a + hop(t - c - 0.1, 0.25, 1), 0),
          armR: t > tBye + 0.25 && t < tBal + 1.5 ? (120 + 22 * Math.sin(TAU * 2.4 * t)) * (1 - seg(t, tBal + 1.15, tBal + 1.5)) : -8 * after, armL: -10 * after, lean: 1.2 * Math.sin(lp(t + 2, 0.4)),
        };
      };
      W.puppet('girl', { layer: 'act', name: 'L8 girl', x: XG, y: 1192, a: tp - 0.01, enter: { t: tp + 0.1, type: 'pop', dur: 0.36 }, exit: exitAll(1), update(t, it) { it.pose(gp(t)); } });

      // ---------------- three short pop-up meetings: the boy pops up beside her, waves, folds away; a small heart flies to the clothes line
      tM.forEach((t0, k) => {
        const t1 = mEnd[k];
        W.puppet('boy', {
          layer: 'set', name: 'L8 meet ' + k, x: XM, y: 1160, s: 0.92, a: t0 - 0.01, enter: { t: t0, type: 'pop', dur: 0.2 }, exit: { t: t1, type: 'fold', dur: 0.1 },
          update(t, it) { const w = Math.sin(TAU * 3.2 * (t - t0)); it.pose({ look: 1.1, eyes: 'happy', mouth: 'open', armR: 140 + 25 * w, lean: 3, blush: 0.6, head: -4 + 3 * w, bob: -4 * Math.abs(w) }); },
        });
        // the heart: boy -> clothes line on the easel
        const hx0 = XM, hy0 = 800, hx1 = EXC + (slotX[k] - EW / 2) * ES, hy1 = EB - (EH - slotY[k] - 16) * ES, ta = t0 + 0.12, tb = t0 + 0.5;
        W.add({
          layer: 'near', name: 'L8 heart ' + k, w: 80, h: 80, ax: 40, ay: 40, x: 0, y: 0, z: 40,
          svg: `${P(sh.heart(40, 40, 2.1), [C.pink, C.terra, C.rose][k])}${Dw.sparkle(58, 20, 7, C.creamL)}`,
          a: ta - 0.01, b: tb + 0.02,
          update(t, it) {
            const u = seg(t, ta, tb), e = E('power2.inOut')(u);
            it.dx = lerp(hx0, hx1, e); it.dy = lerp(hy0, hy1, e) - 140 * Math.sin(Math.PI * u); it.r = 18 * Math.sin(TAU * u * 1.5); it.s = 0.2 + 0.8 * E('back.out(2)')(seg(u, 0, 0.3)) * (1 - 0.3 * u);
          },
        });
      });

      // ---------------- the long-stay boy: walks in, glances at a tiny clock on 「居すぎず」, waves goodbye early and walks off
      const bx = t => t < tLeave ? lerp(-60, XM, E('sine.out')(seg(t, tWalk4, tArr4))) : lerp(XM, -90, E('sine.in')(seg(t, tLeave, tLeave + 0.7)));
      W.puppet('boy', {
        layer: 'set', name: 'L8 boy long', x: 0, y: 1160, s: 0.92, a: tWalk4 - 0.01, b: tLeave + 0.72,
        update(t, it) {
          const x = bx(t), moving = (t > tWalk4 && t < tArr4) || t > tLeave;
          it.dx = x;
          const clk = seg(t, tClock, tClock + 0.2) * (1 - seg(t, tClock + 0.45, tClock + 0.6));
          const bye = t > tBye - 0.1 && t < tLeave ? 1 : 0;
          it.pose({
            walk: moving ? TAU * 2.6 * (t - tWalk4) : null, look: t > tLeave ? -0.8 : 1.1, eyes: bye ? 'happy' : 'dot', mouth: t > tArr4 && t < tClock ? 'open' : 'smile', blush: 0.4,
            armR: bye ? 150 + 28 * Math.sin(TAU * 3.4 * t) : 0, armL: clk * 130, lean: t < tLeave ? 3 : -3, head: -3 * clk + 3 * Math.sin(TAU * 1.1 * t),
            bob: 0,
          });
        },
      });
      // the tiny clock above him: the hands race a quarter turn and stop (short stay)
      W.add({
        layer: 'near', name: 'L8 clock', w: 200, h: 176, ax: 20, ay: 176, x: XM + 16, y: 792, z: 30,
        svg: `${Dw.thought(200, 142)}<g transform="translate(100 62)">${Dw.clock(0, 0, 40)}</g>`, a: tClock - 0.01, enter: { t: tClock, type: 'grow', dur: 0.3 }, exit: { t: tClock + 0.5, type: 'shrink', dur: 0.22 },
        update(t, it) {
          const u = E('power2.out')(seg(t, tClock + 0.1, tClock + 0.42));
          it.q('.hh').setAttribute('transform', `rotate(${f1(90 * u)} 0 0)`); it.q('.mh').setAttribute('transform', `rotate(${f1(360 * u)} 0 0)`);
          it.r = 5 * Math.sin(TAU * 3 * t);
        },
      });

      // ---------------- the thought balloon 「また会いたい」 + floating hearts
      const BW = 380, BH = 270, BX0 = 566, BY0 = 440;
      W.add({
        layer: 'near', name: 'L8 thought', w: BW, h: BH + 30, ax: BW * 0.12, ay: BH + 30, x: BX0 + BW * 0.12, y: BY0 + BH + 30, z: 20,
        svg: `${Dw.thought(BW, BH)}${Dw.text(BW / 2, BH * 0.33, 'また', { font: 'Klee One', size: 54, color: C.ink, weight: 600 })}${Dw.text(BW / 2, BH * 0.6, '会いたい', { font: 'Klee One', size: 68, color: C.terraD, weight: 600 })}`,
        a: tBal - 0.01, enter: { t: tBal, type: 'grow', dur: 0.36 }, exit: { t: tOut - 0.12, type: 'shrink', dur: 0.25 },
        update(t, it) { it.dy = -5 * Math.sin(TAU * 0.9 * t); it.r = 2 * Math.sin(TAU * 0.6 * t); },
      });
      W.burst({ t: tBal + 0.1, x: XG, y: 950, layer: 'near', kind: 'hearts', n: 9, spread: 320, up: 560, dur: 1.4, seed: 81, z: 25 });
      W.burst({ t: tBal, x: XG, y: 940, layer: 'near', kind: 'stars', n: 7, up: 180, dur: 0.6, seed: 82, size: 0.8 });
      W.burst({ t: tBye + 0.7, x: XG, y: 940, layer: 'near', kind: 'hearts', n: 5, spread: 200, up: 300, dur: 1.2, seed: 83, size: 0.8, z: 25 });

      // ---------------- light: the wheel's day/night, warm evening glow at the end
      W.light.key(A + 0.05, { x: 250, y: 300, night: 0, warm: 0.62, R: 1150 }, 0.4, 'power2.out');
      W.light.set(tM[0] - 0.2, tM[2] + 0.8, t => { const n = nightAt(t); return { night: 0.7 * n, x: lerp(250, 820, n), y: lerp(300, 380, n), warm: 0.62 * (1 - n), R: lerp(1150, 900, n) }; });
      W.light.key(tBal, { x: 560, y: 560, night: 0, warm: 0.9, R: 1000 }, 0.5, 'power2.out');
      W.light.key(tDusk, { x: 640, y: 620, night: 0.2, warm: 0.95, R: 950 }, 1.1, 'sine.inOut');      // dusk: the evening the curtain closes on
      // ---------------- camera: wide on the stop + easel, in on the meetings, in on the balloon, back to HOME exactly at D (loop)
      W.cam.key(A, W.cam.frame(520, 860, 28), 0.55, 'power3.inOut');
      W.cam.key(A + 0.7, W.cam.frame(510, 880, 60), tM[0] - A - 0.7, 'sine.inOut');
      W.cam.key(tM[2] + 0.6, W.cam.frame(530, 880, 44), 0.9, 'sine.inOut');
      W.cam.key(tBal - 0.15, W.cam.frame(596, 850, 88), 0.7, 'power2.inOut');
      W.cam.key(tBal + 1.3, W.cam.frame(600, 880, 50), tOut - tBal - 1.3 - 0.1, 'sine.inOut');
      W.cam.key(D - 1.2, W.cam.HOME, 1.2, 'sine.inOut');
      // ---------------- the curtain dips over the lifting set; world.js raises it again into frame 0 while s12 shows line 1's set
      W.curtain.key(tCur, 1, 0.6, 'power2.in');

      // ---------------- L8 sound
      S.sfx('page_flip', tp + 0.05, { dur: 0.3, gain: 0.7 });
      [0, 1, 2].forEach(k => S.sfx('fold', tp - 0.05 + k * 0.08, { gain: 0.5 - k * 0.08, pitch: -k * 2, pan: [-0.3, 0.3, 0][k] }));
      S.sfx('pon', tp + 0.1, { note: 'F5', gain: 0.6, pan: 0.2 });
      S.sfx('rustle', tp, { dur: 0.4, gain: 0.45, rise: 1 });
      tM.forEach((t0, k) => {
        S.sfx('pon', t0, { note: ['F5', 'A5', 'C6'][k], gain: 0.85, pan: -0.2 });
        S.sfx('flick', t0 + 0.12, { gain: 0.4, pan: -0.3 });
        S.sfx('fold', mEnd[k], { gain: 0.4, pitch: 2 + k, pan: -0.2 });
        S.sfx('heart_pop', t0 + 0.5, { pitch: [0, 3, 7][k], gain: [0.6, 0.8, 1][k], pan: -0.4 });
        S.sfx('page_flip', tDay[k], { dur: 0.2, gain: 0.55, pan: -0.5 });
      });
      S.sfx('whirr', tM[0] - 0.1, { dur: tM[2] + 0.55 - tM[0] + 0.1, gain: 0.3 });
      for (let t = tWalk4 + 0.1; t < tArr4; t += 0.2) S.sfx('step', S.q(t, 8), { gain: 0.35, pitch: Math.round(t * 5) % 2 ? 2 : 0, pan: lerp(-0.6, -0.1, (t - tWalk4) / (tArr4 - tWalk4)) });
      S.sfx('heart_pop', tLikes, { pitch: -5, gain: 0.45, pan: 0.3 });                  // 「好きな人」: her heart gives a first small beat
      S.sfx('heart_pop', tArr4 + 0.4, { pitch: 9, gain: 0.7, pan: 0.1 });
      S.sfx('pon', tClock, { note: 'A6', gain: 0.5, pan: 0.1 });
      for (let i = 0; i < 4; i++) S.sfx('tick', tClock + 0.12 + i * 0.075, { pitch: i * 2, gain: 0.35 });
      S.sfx('tiny_bell', tClock + 0.45, { note: 'C7', gain: 0.3, dur: 0.6 });
      S.sfx('flick', tBye, { gain: 0.4, pan: -0.2 });
      for (let t = tLeave + 0.08; t < tLeave + 0.6; t += 0.2) S.sfx('step', S.q(t, 8), { gain: 0.28, pitch: 2, pan: lerp(-0.2, -0.7, (t - tLeave) / 0.6) });
      S.sfx('pon', tBal, { note: 'E6', gain: 0.55, pan: 0.3 }); S.sfx('balloon', tBal + 0.02, { gain: 0.5, pan: 0.3 });
      S.sfx('heart_pop', tBal + 0.1, { pitch: 12, gain: 0.9, pan: 0.3 }); S.sfx('sparkle', tBal + 0.1, { gain: 0.7 }); S.sfx('tiny_bell', tBal + 0.1, { note: 'A6', gain: 0.4, dur: 1.2 });
      S.sfx('page_flip', tOut - 0.7, { dur: 0.22, gain: 0.5, pan: -0.5 });
      S.sfx('curtain', tCur, { dur: 0.6, gain: 0.8 });
      S.sfx('swish', tOut - 0.02, { dur: 0.42, gain: 0.5 });            // the set lifts away under the dropping curtain
      S.sfx('rustle', tOut + 0.1, { dur: 0.4, gain: 0.35 });
    }
  },
});
