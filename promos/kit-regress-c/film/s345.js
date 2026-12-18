// vox-mere s345 — lines 3-5 (builder B). Every beat comes from S.L / S.kw and is snapped to the 120 BPM grid with S.q.
// L3 (gallery): the mustard wall drops in, a rail with four hanging portrait cards (0・5・10・15, tally plaques) swings down; students
//    in the pit raise a hand and fire paper hearts up into each card's heart meter (the more visits, the fuller); at 「十五回」 the
//    cut-paper 「15回」 stands up on the rail above the most-liked card (halo behind it); at 「魅力的」 the meter fills and bursts;
//    at 「評価」 a rosette is stamped on the card.
// L4 (rainbow meadow): the woman holds a speech balloon that a zipper shuts and a cross stamps out (一言も話していない); then a paper
//    eye counter drops in and ticks a tally 正正正 (見た回数) while a heart balloon is tied to her hand at every tick; the bouquet
//    lifts her and the camera tilts up (好きの気持ちが上がった).
// L5 (inside a paper head): the lid of the head flips up; a paper ball is stuck on a crumpled track (first time), the track relaxes
//    a little each try (見慣れた), then it is a smooth slide and the ball rolls through (楽に処理); the tag 「楽」 pops on the ball, lifts
//    out as a big card and flips to 「好き」 (勘違い: dizzy stars, question marks); the thought cloud closes the line (考えられて).
// Three scene entries (s3, s4, s5) so that a failure in one does not drop the others.
window.SCENES = window.SCENES || [];
(function () {
  'use strict';
  const tri = (t, t0, w) => Math.max(0, 1 - Math.abs(t - t0) / w);
  const bez = (a, c, b, u) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * c + u * u * b;
  const f1 = v => (+v).toFixed(1), f2 = v => (+v).toFixed(2);

  // =================================================================================================== LINE 3
  window.SCENES.push({
    name: 's3', lines: [3],
    build(S, W) {
      const { C, kf, spring, bump, clamp, lerp, E, seg, lp, TAU, P } = W;
      const Dw = W.draw, sh = W.shape;
      const q = S.q, kw = S.kw, B = S.B;
      const { A, Z } = W.win(3);
      const tW = q(A + 0.02, 4);                                   // the wall drops
      const tC0 = q(A + 0.1, 4);
      const XS = [264, 448, 632, 816], NUM = [0, 5, 10, 15];
      const tC = XS.map((_, i) => tC0 + i * 0.125);                // the frame each card hangs upright
      const exitK = k => ({ t: Z + k * 0.04, type: 'fold', dur: 0.3 });
      const tL = q(kw(2, '十五回'), 4), tCharm = q(kw(2, '魅力的'), 4), tEval = q(kw(2, '評価'), 4);
      const DT = B / 8;                                            // tally stroke spacing (32nd)
      const TT = [0, q(9.1, 8), q(9.5, 8), tL];                    // when each card's tally starts
      const ARR = [[], [9.4375, 9.5625, 9.6875], [9.8125, 9.9375, 10.0625, 10.1875], [10.5625, 10.75, 10.9375, 11.125, 11.3125, tCharm]];
      const FIN = [0.1, 0.4, 0.66, 1], F0 = 0.1, FLIGHT = 0.3;
      const FOC = [
        t => E('power2.out')(seg(t, 8.75, 8.95)) * (1 - E('power2.in')(seg(t, 9.6, 9.85))),
        t => E('power2.out')(seg(t, 9.05, 9.2)) * (1 - E('power2.in')(seg(t, 9.5, 9.7))),
        t => E('power2.out')(seg(t, 9.5, 9.65)) * (1 - E('power2.in')(seg(t, 10.0, 10.15))),
        t => E('back.out(1.7)')(seg(t, tL - 0.05, tL + 0.2)),
      ];

      // ---------------- sky: mustard lattice wall + terra wainscot + kraft floor
      let lat = '';
      for (let r = 0; r < 9; r++) for (let c = -1; c < 9; c++) { const x = c * 150 + (r % 2 ? 75 : 0), y = 230 + r * 104; lat += `<path d="M${x} ${y - 40}L${x + 32} ${y}L${x} ${y + 40}L${x - 32} ${y}Z" fill="${C.creamL}" opacity=".3"/>`; }
      W.add({
        layer: 'sky', name: 'L3 wall',
        svg: `${P('M-300 -100H1380V1500H-300Z', '#E2AE55', '', 'gr2')}${lat}
          ${P('M-300 940H1380V1110H-300Z', C.tealD, '', 'gr2')}${P('M-300 926H1380V952H-300Z', C.kraftD)}${[...Array(11)].map((_, i) => `<path d="M${-260 + i * 130} 966V1100" stroke="${C.teal}" stroke-width="4" opacity=".5"/>`).join('')}
          ${P('M-300 1110H1380V1500H-300Z', C.kraft)}<path d="M-300 1114H1380" stroke="${C.kraftD}" stroke-width="9"/>${[...Array(12)].map((_, i) => `<path d="M${-280 + i * 120} 1124L${-330 + i * 130} 1500" stroke="${C.kraftD}" stroke-width="3" opacity=".4"/>`).join('')}`,
        a: tW, enter: { t: tW, type: 'drop', dur: 0.5 }, exit: { t: Z + 0.12, type: 'lift', dur: 0.45 },
      });
      // ---------------- the hanging rail
      W.add({
        layer: 'set', name: 'L3 rail', z: 1, ax: 540, ay: 1200, x: 540, y: 1200,
        svg: `<path d="M150 150V462M930 150V462" stroke="${C.creamL}" stroke-width="4" opacity=".85"/>
          ${P(sh.rr(110, 462, 860, 20, 9), C.kraftD)}${P(sh.rr(110, 457, 860, 9, 4), C.kraft)}
          ${[130, 950].map(x => `<circle cx="${x}" cy="472" r="8" fill="${C.mustard}"/>`).join('')}`,
        a: tW + 0.05, enter: { t: tW + 0.05, type: 'drop', dur: 0.45 }, exit: { t: Z + 0.1, type: 'lift', dur: 0.4 },
      });

      // ---------------- the four portrait cards
      const CW = 150, CH = 196, BGS = ['#F2C3B3', '#BFE0D6', '#F6D9A8', '#E8E0C4'];
      const plaque = i => {
        const n = NUM[i], gc = Math.ceil(n / 5);
        let s = P(sh.rr(0, 0, CW, 88, 12), C.creamL, '', 'gr2') + `<circle cx="${CW / 2 - 40}" cy="8" r="4" fill="${C.terra}"/><circle cx="${CW / 2 + 40}" cy="8" r="4" fill="${C.terra}"/>`;
        if (n > 0) { const w = (gc - 1) * 40 + 34; s += Dw.tally((CW - w) / 2, 12, n, { size: 34, gap: 40, lw: 4.2, color: C.ink }) + Dw.text(CW / 2, 72, String(n), { size: 30, font: 'Klee One', weight: 600, color: C.terraD }); }
        else s += `<path d="M36 36H114" stroke="${C.kraft}" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>` + Dw.text(CW / 2, 60, '0', { size: 40, font: 'Klee One', weight: 600, color: C.terraD });
        return s;
      };
      const rosette = `<g class="ros" transform="translate(189 104)"><g class="rosIn">${P('M-14 22L-28 70L-12 60L-2 74L6 26Z', C.terra)}${P('M14 22L28 70L12 60L2 74L-6 26Z', C.terraD)}
        ${[...Array(12)].map((_, k) => P(sh.circ(31 * Math.cos(k * TAU / 12), 31 * Math.sin(k * TAU / 12), 11), C.mustard)).join('')}${P(sh.circ(0, 0, 30), C.mustard)}${P(sh.circ(0, 0, 20), C.terra)}${Dw.heart(0, 1, 1.1, C.creamL)}</g></g>`;
      const tallyN = (i, t) => { let n = 0; for (let k = 0; k < NUM[i]; k++) n += seg(t, TT[i] + k * DT, TT[i] + k * DT + 0.05); return n; };
      XS.forEach((x, i) => {
        const hero = i === 3, tE = tC[i] - 0.2;
        W.add({
          layer: 'set', name: `L3 card ${NUM[i]}`, z: 5 + i, w: 240, h: 400, ax: 120, ay: 0, x, y: 482,
          svg: `<path d="M120 0L${120 - CW / 2 + 16} 94M120 0L${120 + CW / 2 - 16} 94" stroke="${C.creamL}" stroke-width="3.5" opacity=".95"/><circle cx="120" cy="3" r="7" fill="${C.mustardD}"/>
            <g transform="translate(${120 - CW / 2} 92)">${Dw.card(CW, CH, { hair: '#2B2233', shirt: C.pink, bg: BGS[i], band: C.kraft })}${Dw.heart(CW / 2, CH * 0.84, 0.95, C.pink)}</g>
            <g transform="translate(${120 - CW / 2} ${92 + CH + 12})">${plaque(i)}</g>${hero ? rosette : ''}`,
          a: tE - 0.01, enter: { t: tE, type: 'pop', dur: 0.4 }, exit: exitK(i),
          update(t, it) {
            const k = it._k || (it._k = { tal: it.q('.tally'), ros: it.q('.rosIn') });
            const f = FOC[i](t);
            it.s = 1 + 0.15 * f; it.dy = -4 * f;
            it.r = 2.4 * Math.sin(TAU * 0.55 * t + i * 1.9) * (1 - 0.55 * f) + spring(t, tC[i] + 0.1, i % 2 ? 4 : -4, 2.6, 0.3);
            if (k.tal) W.tally(k.tal, tallyN(i, t));
            if (k.ros) { const u = seg(t, tEval, tEval + 0.22), s = E('back.out(3)')(u); k.ros.setAttribute('transform', `scale(${f2(Math.max(0.001, s))}) rotate(${f1(-14 * (1 - u) + 5 * Math.sin(TAU * 0.9 * t))})`); k.ros.parentNode.style.visibility = u > 0 ? 'visible' : 'hidden'; }
          },
        });
      });
      // ---------------- halo behind the most-liked card
      W.add({
        layer: 'back', name: 'L3 halo', w: 640, h: 640, ax: 320, ay: 320, x: 816, y: 690,
        svg: `<g class="rays">${[...Array(16)].map((_, k) => { const a0 = k * TAU / 16, a1 = a0 + TAU / 32; return `<path d="M320 320L${f1(320 + 310 * Math.cos(a0))} ${f1(320 + 310 * Math.sin(a0))}L${f1(320 + 310 * Math.cos(a1))} ${f1(320 + 310 * Math.sin(a1))}Z" fill="${C.creamL}" opacity=".5"/>`; }).join('')}</g><circle cx="320" cy="320" r="150" fill="${C.creamL}" opacity=".35"/>`,
        a: tL - 0.1, enter: { t: tL - 0.1, type: 'grow', dur: 0.4 }, exit: { t: Z, type: 'fade', dur: 0.25 },
        update(t, it) { it.r = 5 * (t - tL); it.s = 1 + 0.04 * Math.sin(TAU * 0.8 * t); },
      });

      // ---------------- the students in the pit and the hearts they fire at the meters
      const launches = ARR.map(a => a.map(v => v - FLIGHT));
      XS.forEach((x, i) => {
        const tE = tC0 + 0.25 + i * 0.0625;
        W.puppet('student', {
          layer: 'act', name: `L3 student ${i}`, x, y: 1232, seed: 61 + i, a: tE - 0.01, enter: { t: tE, type: 'rise', dur: 0.5 }, exit: { t: Z + i * 0.04, type: 'sink', dur: 0.4 },
          update(t, it) {
            it.s = 0.95;
            const up = launches[i].reduce((m, l) => Math.max(m, E('power2.out')(seg(t, l - 0.14, l)) * (1 - E('power2.in')(seg(t, l + 0.06, l + 0.3)))), 0);
            const droop = i === 0 ? 5 * E('power2.inOut')(seg(t, 9.0, 9.5)) : 0;
            it.pose({ armR: 150 * up, head: 2.5 * Math.sin(lp(t, 0.6) + i) + droop, headY: i === 0 ? 4 * E('power2.inOut')(seg(t, 9.0, 9.5)) : 0, lean: 1.2 * Math.sin(TAU * 0.5 * t + i) });
          },
        });
        const meterS = 3.0;
        W.add({
          layer: 'act', name: `L3 meter ${i}`, z: 4, w: 170, h: 150, ax: 85, ay: 75, x, y: 1005,
          svg: `<g transform="translate(85 75)">${Dw.heartMeter(meterS)}</g>`,
          a: tC[i] - 0.01, enter: { t: tC[i], type: 'grow', dur: 0.32 }, exit: exitK(i),
          update(t, it) {
            const n = ARR[i].length, inc = n ? (FIN[i] - F0) / n : 0;
            const fill = F0 + ARR[i].reduce((a, ar) => a + inc * E('back.out(2)')(seg(t, ar, ar + 0.2)), 0);
            const beat = ARR[i].reduce((a, ar) => a + bump(t, ar, 1, 0.1), 0);
            const glow = i === 3 ? seg(t, tCharm, tCharm + 0.2) * (0.75 + 0.25 * Math.sin(TAU * 2 * t)) : 0;
            W.heart(it.q('.hm'), { fill, grey: 0.75 * (1 - clamp(fill * 1.25)), wilt: i === 0 ? 0.3 : 0, glow, beat });
            it.s = 1 + 0.12 * FOC[i](t) + (i === 3 ? 0.12 * seg(t, tCharm, tCharm + 0.15) : 0);
          },
        });
        if (ARR[i].length) {
          const pc = [x + 78, 1125], cc = [x + 112, 1050], pe = [x, 1010];
          W.add({
            layer: 'act', name: `L3 raters ${i}`, z: 20, svg: ARR[i].map(() => `<g class="h">${Dw.heart(0, 0, 0.95, C.pink)}</g>`).join(''),
            a: launches[i][0] - 0.01, b: ARR[i][ARR[i].length - 1] + 0.05,
            update(t, it) {
              const hs = it._h || (it._h = it.qa('.h'));
              hs.forEach((g, k) => {
                const u = (t - launches[i][k]) / FLIGHT;
                if (u < 0 || u > 1) { g.style.display = 'none'; return; }
                g.style.display = 'inline';
                const e = E('power1.inOut')(u), sc = E('back.out(2)')(clamp(u * 4)) * (1 - 0.3 * u);
                g.setAttribute('transform', `translate(${f1(bez(pc[0], cc[0], pe[0], e))} ${f1(bez(pc[1], cc[1], pe[1], e))}) rotate(${f1(24 * Math.sin(TAU * u))}) scale(${f2(sc)})`);
              });
            },
          });
        }
      });

      // ---------------- 「15回」 stands up on the rail above the most-liked card
      const lt = W.letters({ text: '15回', x: 690, y: 402, size: 128, color: C.terra, layer: 'set', z: 30, times: [tL, tL + 0.125, tL + 0.25], adv: 118, out: Z, outStep: 0.04, seed: 17, gain: 0.9 });

      // ---------------- sparkle + hearts at 「魅力的」, confetti when 「15回」 stands, a rosette stamp at 「評価」
      W.burst({ t: tCharm, x: 816, y: 610, layer: 'near', kind: 'hearts', n: 11, spread: 320, up: 430, dur: 1.3, seed: 71 });
      W.burst({ t: tCharm, x: 816, y: 600, layer: 'near', kind: 'stars', n: 8, up: 200, dur: 0.7, seed: 72, size: 0.85 });
      W.burst({ t: tL + 0.25, x: 690, y: 440, layer: 'near', kind: 'confetti', n: 16, spread: 260, up: 260, dur: 1.1, seed: 73 });

      // ---------------- light: a spotlight follows the card in focus
      W.light.key(A + 0.1, { x: 330, y: 560, night: 0, warm: 0.75, R: 1050 }, 0.4, 'power2.out');
      W.light.key(8.75, { x: 330, y: 700, warm: 0.95, R: 820 }, 0.3, 'power2.out');
      W.light.key(tL - 0.05, { x: 700, y: 640, warm: 0.95, R: 820 }, 0.35, 'power2.inOut');
      W.light.key(tCharm + 0.4, { x: 540, y: 560, warm: 0.7, R: 1150 }, 0.8, 'sine.inOut');
      // ---------------- camera: wide hall, drift to card 0, push to card 15 at 「十五回」, pull back to compare
      W.cam.key(A, W.cam.frame(540, 720, 15), 0.55, 'power3.inOut');
      W.cam.key(8.9, W.cam.frame(500, 730, 40), 1.0, 'sine.inOut');
      W.cam.key(tL - 0.15, W.cam.frame(585, 710, 55), 0.5, 'power2.inOut');
      W.cam.key(tCharm + 0.3, W.cam.frame(545, 720, 30), Z - tCharm - 0.3, 'sine.inOut');
      W.cam.shake(tW + 0.35, 5, 0.12);
      W.cam.shake(tL, 4, 0.1);

      // ---------------- L3 sound
      S.sfx('swish', A, { dur: 0.4, gain: 0.5 });
      S.sfx('rustle', tW, { dur: 0.35, gain: 0.5, rise: 1 });
      S.sfx('thump', tW + 0.35, { gain: 0.8 });
      S.sfx('fold', tW + 0.5, { gain: 0.4, pitch: 2, pan: 0.1 });
      tC.forEach((t, i) => S.sfx('pon', t, { note: ['C5', 'E5', 'G5', 'C6'][i], gain: 0.85, pan: (XS[i] - 540) / 600 }));
      XS.forEach((x, i) => S.sfx('flick', tC0 + 0.25 + i * 0.0625 + 0.4, { gain: 0.3, pan: (x - 540) / 600 }));
      for (let i = 1; i < 4; i++) for (let k = 0; k < NUM[i]; k++) if (i === 1 || k % 2 === 0) S.sfx('chalk', TT[i] + k * DT, { dur: i === 1 ? 0.06 : 0.1, gain: (i === 1 ? 0.36 : 0.42) + 0.02 * (k % 5), pitch: (k % 5) - 2, pan: (XS[i] - 540) / 700 });
      ARR.forEach((arr, i) => arr.forEach((ar, k) => {
        S.sfx('heart_pop', ar, { pitch: k * 2 + (i - 1) * 2, gain: 0.55 + 0.06 * k, pan: (XS[i] - 540) / 600 });
        if (k === 0) S.sfx('flick', ar - FLIGHT, { gain: 0.3, pan: (XS[i] - 540) / 600 });
      }));
      S.sfx('swish', tL - 0.2, { dur: 0.3, gain: 0.5 });
      S.sfx('tiny_bell', tL, { note: 'C7', gain: 0.4, dur: 1.0 });
      S.cue('hit', tL, { note: 'C6' });
      S.sfx('sparkle', tCharm, { gain: 0.8 });
      S.sfx('tiny_bell', tCharm, { note: 'E7', gain: 0.4, dur: 1.2 });
      S.cue('hit', tCharm, { note: 'A5' });
      S.sfx('stamp', tEval + 0.1, { gain: 0.8 });
      S.sfx('sparkle', tEval + 0.1, { gain: 0.5 });
      [0, 1, 2, 3].forEach(k => S.sfx('fold', Z + k * 0.05, { gain: 0.5 - k * 0.07, pitch: 2 - k * 2 }));
      S.sfx('rustle', Z + 0.1, { dur: 0.4, gain: 0.45 });
    },
  });

  // =================================================================================================== LINE 4
  window.SCENES.push({
    name: 's4', lines: [4],
    build(S, W) {
      const { C, kf, spring, bump, clamp, lerp, E, seg, lp, TAU, P } = W;
      const Dw = W.draw, sh = W.shape;
      const q = S.q, kw = S.kw, B = S.B;
      const { A, Z } = W.win(4);
      const tS = q(A + 0.02, 4);                                   // 12.875
      const exitK = k => ({ t: Z + k * 0.04, type: 'fold', dur: 0.3 });
      const tWom = q(A + 0.05, 4) + 0.05;                          // she pops up (upright about 0.2 s later)
      const tBal = q(kw(3, '一言も'), 4) - 0.125;                  // speech balloon grows (peak ~ 一言も)
      const tZip = q(kw(3, '話して'), 4), tZipEnd = tZip + 0.5, tX = tZipEnd;
      const tBalOut = q(kw(3, '見た') - 0.25, 4);                  // balloon shrinks away before the eye comes
      const tEye = q(kw(3, '見た'), 4);                            // the eye hangs in (impact)
      const NB = 15, TK = Array.from({ length: NB }, (_, k) => tEye + 0.125 + k * 0.125);   // 15 ticks, one per 16th
      const tLike = q(kw(3, '好きの'), 4), tUp = TK[NB - 1];
      const WX = 600, WY = 1192, WS = 1.25;

      // ---------------- sky + far (clouds, pop-up rainbow) + back/mid hills + near grass
      let dots = '';
      { const r = S.rng(81); for (let i = 0; i < 30; i++) dots += `<circle cx="${f1(40 + r() * 1000)}" cy="${f1(160 + r() * 800)}" r="${f1(5 + r() * 9)}" fill="${C.creamL}" opacity=".32"/>`; }
      W.add({
        layer: 'sky', name: 'L4 sky', svg: `${P('M-300 -100H1380V1500H-300Z', '#BFE0D6', '', 'gr2')}${dots}`,
        a: tS, enter: { t: tS, type: 'drop', dur: 0.5 }, exit: { t: Z + 0.12, type: 'lift', dur: 0.45 },
      });
      const RBC = ['#E58A73', '#EBC06A', '#9DBB9A', '#F6EBD4'];
      const band = (R, w) => `M${540 - R} 1010A${R} ${R} 0 0 1 ${540 + R} 1010L${540 + R - w} 1010A${R - w} ${R - w} 0 0 0 ${540 - R + w} 1010Z`;
      W.add({
        layer: 'far', name: 'L4 rainbow', ax: 540, ay: 1010, x: 540, y: 1010,
        svg: `${RBC.map((c, i) => P(band(520 - i * 56, 56), c)).join('')}${Dw.cloud(-30, 1060, 1.7, C.creamL)}${Dw.cloud(790, 1066, 1.7, C.creamL)}${Dw.cloud(140, 420, 1.1, '#F8F0DE')}${Dw.cloud(650, 330, 0.95, '#F8F0DE')}`,
        a: tS + 0.05, enter: { t: tS + 0.05, type: 'pop', dur: 0.45 }, exit: exitK(5),
      });
      W.add({
        layer: 'back', name: 'L4 hills', ax: 540, ay: 1200, x: 540, y: 1200,
        svg: `${P('M-200 1060C60 980 300 1000 520 1050C740 1100 960 1010 1280 1040V1300H-200Z', C.sage)}${P('M-200 1120C120 1050 400 1090 640 1120C860 1148 1040 1090 1280 1110V1300H-200Z', '#86A985')}`,
        a: tS + 0.1, enter: { t: tS + 0.1, type: 'rise', dur: 0.5 }, exit: exitK(4),
      });
      W.add({
        layer: 'mid', name: 'L4 front hill', ax: 540, ay: 1200, x: 540, y: 1200,
        svg: `${Dw.tree(120, 1160, 1.0)}${Dw.tree(965, 1160, 0.9, '#3C9A92')}${P('M-200 1170C200 1110 500 1150 800 1130C1000 1118 1160 1140 1280 1150V1300H-200Z', C.teal)}`,
        a: tS + 0.15, enter: { t: tS + 0.15, type: 'rise', dur: 0.5 }, exit: exitK(3),
      });
      W.add({
        layer: 'near', name: 'L4 grass', ax: 540, ay: 1200, x: 540, y: 1200,
        svg: `${Dw.grass(90, 1000, 1240, C.tealD, 44)}${Dw.flower(300, 1214, 1.1, C.rose)}${Dw.flower(520, 1226, 0.85, C.mustard)}${Dw.flower(760, 1222, 0.9, C.creamL)}${Dw.flower(930, 1214, 1.05, C.rose)}`,
        a: tS + 0.2, enter: { t: tS + 0.2, type: 'rise', dur: 0.45 }, exit: exitK(0),
      });

      // ---------------- the woman (mouth zipped), arm up to hold the bouquet
      const armAt = t => 150 * E('back.out(1.6)')(seg(t, TK[0] - 0.15, TK[0] + 0.1));
      const risen = t => 70 * E('power2.out')(seg(t, tUp, tUp + 0.55));
      const handAt = t => { const a = armAt(t) * Math.PI / 180; return [WX + WS * (163 + 96 * Math.sin(a) - 130), WY - risen(t) + WS * (238 + 96 * Math.cos(a) - 508)]; };
      W.puppet('woman', {
        layer: 'act', name: 'L4 woman', x: WX, y: WY, colors: { hair: '#2B2233', body: C.pink, sleeve: C.pink }, a: tWom - 0.01, enter: { t: tWom, type: 'pop', dur: 0.4 }, exit: exitK(1),
        update(t, it) {
          it.s = WS; it.dy = -risen(t);
          const zipped = t >= tZip && t < tBalOut + 0.2, seen = t >= tEye;
          const shake = t > tX ? spring(t, tX, 7, 3.6, 0.2) : 0;
          const lk = t < tEye ? 0.4 : -0.9;
          const happy = t >= tLike - 0.05;
          it.pose({
            eyes: happy ? 'happy' : 'dot', mouth: zipped ? 'zip' : (seen ? 'smile' : 'closed'), blush: happy ? 1 : seen ? 0.45 : 0.15, look: lk, lookY: t < tEye ? -0.5 : 0.1,
            blink: tri(t, 14.2, 0.06) + tri(t, 16.3, 0.06), head: shake + (happy ? -8 : 0) + 2 * Math.sin(lp(t, 0.5)), armR: armAt(t), armL: -6,
            legL: risen(t) > 4 ? 12 * Math.sin(TAU * 1.2 * t) : 0, legR: risen(t) > 4 ? -12 * Math.sin(TAU * 1.2 * t) : 0, lean: 1.2 * Math.sin(lp(t, 0.4)),
          });
        },
      });

      // ---------------- the speech balloon: zipper shuts it, a cross stamps it out (一言も話していない)
      const ZX0 = 52, ZX1 = 258, ZY = 70, NTH = 15;
      const wavy = y => `<path d="M40 ${y}q15 -14 30 0t30 0t30 0t30 0" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" opacity=".38"/>`;
      W.add({
        layer: 'act', name: 'L4 speech', z: 12, w: 300, h: 200, ax: 44, ay: 166, x: WX + 28, y: WY - 430,
        svg: `<g transform="translate(30 10)">${Dw.speech(250, 120, { tail: 0.16 })}</g>${wavy(44)}${wavy(98)}
          <path class="zl" d="" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" fill="none"/>${[...Array(NTH)].map((_, j) => `<path class="zt" d="M${ZX0 + 6 + j * 14} ${ZY - 9}V${ZY + 9}" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>`).join('')}
          <g class="zp"><g transform="translate(-6 0)">${P(sh.rr(0, -13, 20, 26, 5), C.mustard)}<circle cx="10" cy="0" r="4" fill="${C.mustardD}"/></g></g>
          <g class="xx" transform="translate(155 ${ZY})"><g transform="rotate(45)">${P(sh.rr(-88, -12, 176, 24, 7), C.terra)}</g><g transform="rotate(-45)">${P(sh.rr(-88, -12, 176, 24, 7), C.terraD)}</g></g>`,
        a: tBal - 0.01, enter: { t: tBal, type: 'grow', dur: 0.34 }, exit: { t: tBalOut, type: 'shrink', dur: 0.26 },
        update(t, it) {
          it.s = 1.2;
          const k = it._k || (it._k = { zl: it.q('.zl'), zt: it.qa('.zt'), zp: it.q('.zp'), xx: it.q('.xx') });
          const p = E('power1.inOut')(seg(t, tZip, tZipEnd)), px = ZX0 + (ZX1 - ZX0) * p;
          k.zl.setAttribute('d', p > 0 ? `M${ZX0} ${ZY}H${f1(px)}` : '');
          k.zt.forEach((el, j) => el.setAttribute('opacity', ZX0 + 6 + j * 14 < px ? '1' : '0'));
          k.zp.setAttribute('transform', `translate(${f1(px)} ${ZY + 2 * Math.sin(TAU * 12 * t) * (p > 0 && p < 1 ? 1 : 0)})`);
          k.zp.style.visibility = p > 0 ? 'visible' : 'hidden';
          const u = seg(t, tX, tX + 0.14), s = E('back.out(3)')(u) * (1.6 - 0.6 * u);
          k.xx.setAttribute('transform', `translate(155 ${ZY}) scale(${f2(Math.max(0.001, s))})`); k.xx.style.visibility = u > 0 ? 'visible' : 'hidden';
          it.r = 2.5 * Math.sin(TAU * 0.9 * t) + spring(t, tX, -5, 4, 0.18);
        },
      });

      // ---------------- the eye counter: a paper eye hangs in and ticks a tally of 正 strokes
      const ALM = 'M-125 0Q0 -100 125 0Q0 100 -125 0Z', eid = W.uid('eyc');
      const EXC = 330, EYC = 330;
      W.add({
        layer: 'act', name: 'L4 eye', z: 1, w: 300, h: 400, ax: 150, ay: 0, x: EXC, y: EYC,
        svg: `<path d="M150 -300V0M150 0L50 146M150 0L250 146M120 192L84 254M180 192L216 254" stroke="${C.creamL}" stroke-width="3.5" opacity=".95" fill="none"/>
          <g transform="translate(150 150) scale(.88)"><clipPath id="${eid}"><path d="${ALM}"/></clipPath>
            ${P(ALM, C.creamL, '', 'gr2')}
            <g clip-path="url(#${eid})"><g class="iris"><circle r="46" fill="${C.terra}"/><circle r="46" fill="none" stroke="${C.terraD}" stroke-width="6"/><circle r="26" fill="${C.ink}"/><circle cx="9" cy="-11" r="9" fill="#fff"/><circle cx="-10" cy="9" r="4.5" fill="#fff" opacity=".7"/></g>
              <rect class="lid" x="-130" y="-64" width="260" height="110" fill="#E9B48F"/><rect class="lidE" x="-130" y="40" width="260" height="7" fill="${C.ink}"/></g>
            <path d="${ALM}" fill="none" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>
            ${[-84, -42, 0, 42, 84].map(x => { const y = -50 * (1 - (x / 125) * (x / 125)); return `<path d="M${x} ${f1(y - 4)}L${f1(x * 1.12)} ${f1(y - 24)}" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`; }).join('')}</g>
          <g transform="translate(40 252)">${P(sh.rr(0, 0, 220, 120, 14), C.kraftD)}${P(sh.rr(8, 8, 204, 104, 10), C.board, '', 'gr2', 0.95)}${Dw.tally(26, 24, NB, { size: 56, gap: 62, color: C.chalk, lw: 6 })}</g>`,
        a: tEye - 0.45, enter: { t: tEye - 0.4, type: 'drop', dur: 0.55 }, exit: exitK(2),
        update(t, it) {
          const k = it._k || (it._k = { iris: it.q('.iris'), lid: it.q('.lid'), lidE: it.q('.lidE'), tal: it.q('.tally') });
          const open = E('power2.out')(seg(t, tEye, tEye + 0.18)), sq = TK.reduce((a, tk) => a + bump(t, tk, 1, 0.05), 0);
          const lidH = 110 * (1 - open) + 26 * clamp(sq) , ly = -64;
          k.lid.setAttribute('height', f1(lidH)); k.lidE.setAttribute('y', f1(ly + lidH - 4)); k.lidE.style.visibility = lidH > 3 ? 'visible' : 'hidden';
          const look = E('power2.inOut')(seg(t, tEye, tEye + 0.3));
          k.iris.setAttribute('transform', `translate(${f1(26 * look + 3 * Math.sin(TAU * 2.2 * t))} ${f1(8 * look)})`);
          let n = 0; TK.forEach(tk => { n += seg(t, tk, tk + 0.05); }); W.tally(k.tal, n);
          it.r = 1.6 * Math.sin(TAU * 0.5 * t) + TK.reduce((a, tk) => a + bump(t, tk, 0.9, 0.06), 0) * (Math.sin(TAU * 18 * t));
        },
      });
      // the line of sight (dotted, flows toward her while it ticks)
      W.add({
        layer: 'act', name: 'L4 sight', z: 2, svg: `<path class="sl" d="M440 500Q505 535 548 706" fill="none" stroke="${C.creamL}" stroke-width="7" stroke-dasharray="2 17" stroke-linecap="round"/>`,
        a: tEye + 0.1, b: Z + 0.1,
        update(t, it) {
          const p = it._p || (it._p = it.q('.sl'));
          p.setAttribute('stroke-dashoffset', f1(-t * 70)); it.o = 0.95 * E('power2.out')(seg(t, tEye + 0.1, tEye + 0.4)) * (1 - E('power2.in')(seg(t, tUp + 0.2, tUp + 0.7)));
        },
      });

      // ---------------- the bouquet: one heart balloon per tick, strings tied to her raised hand
      const BC = [C.pink, C.rose, C.pinkL, C.terra, C.pink, C.rose];
      const bl = TK.map((tk, k) => ({ tk, a: (((k * 0.618034) % 1) * 88 - 60) * Math.PI / 180, Lg: 300 + 160 * ((k * 0.381966 + 0.25) % 1), s: 2.0 + 0.4 * ((k * 0.7) % 1), ph: k * 1.7 }));
      W.add({
        layer: 'act', name: 'L4 bouquet', z: 10,
        svg: bl.map((b, k) => `<g class="bl"><path class="bs" d="" stroke="${C.ink}" stroke-width="2.2" fill="none" opacity=".6"/><g class="bh">${Dw.heart(0, 0, b.s, BC[k % BC.length])}<path d="M${f1(-0.5 * 14 * b.s)} ${f1(-0.45 * 11 * b.s)}q${f1(-0.3 * 5 * b.s)} ${f1(0.4 * 7 * b.s)} ${f1(0.1 * 4 * b.s)} ${f1(0.7 * 9 * b.s)}" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".55"/></g></g>`).join(''),
        a: TK[0] - 0.01, b: Z + 0.2,
        update(t, it) {
          const gs = it._g || (it._g = it.qa('.bl').map(g => ({ g, s: g.querySelector('.bs'), h: g.querySelector('.bh') })));
          const [hx, hy] = handAt(t), carry = 560 * E('power2.in')(seg(t, tUp + 0.1, tUp + 0.75));
          gs.forEach((o, k) => {
            const b = bl[k], u = t - b.tk;
            if (u < 0) { o.g.style.display = 'none'; return; }
            o.g.style.display = 'inline';
            const e = E('power2.out')(clamp(u / 0.9)), sc = E('back.out(2.5)')(clamp(u / 0.25));
            const px = hx + b.Lg * Math.sin(b.a) * e + 9 * Math.sin(TAU * 0.7 * t + b.ph), py = hy - b.Lg * Math.cos(b.a) * e - carry * (0.7 + 0.3 * ((k * 0.37) % 1)) + 6 * Math.sin(TAU * 0.9 * t + b.ph * 1.3);
            o.h.setAttribute('transform', `translate(${f1(px)} ${f1(py)}) rotate(${f1(8 * Math.sin(TAU * 0.6 * t + b.ph))}) scale(${f2(sc)})`);
            o.s.setAttribute('d', `M${f1(px)} ${f1(py + 9 * b.s * sc)}Q${f1((px + hx) / 2 + 16 * Math.sin(TAU * 0.5 * t + b.ph))} ${f1((py + hy) / 2)} ${f1(hx)} ${f1(hy)}`);
          });
        },
      });
      // hearts pop out of her when the feeling 「好き」 lifts
      W.burst({ t: tLike, x: WX, y: WY - 440, layer: 'near', kind: 'hearts', n: 9, spread: 260, up: 330, dur: 1.2, seed: 83, size: 0.85 });

      // ---------------- camera: close on her and the zipper, wider for the eye, then tilt up with the balloons
      W.cam.key(A, W.cam.frame(600, 780, 40), 0.5, 'power3.inOut');
      W.cam.key(A + 0.55, W.cam.frame(660, 740, 95), tBalOut - A - 0.55, 'sine.inOut');
      W.cam.key(tBalOut, W.cam.frame(470, 760, 35), 0.55, 'power2.inOut');
      W.cam.key(tUp - 0.1, W.cam.frame(660, 600, 75), Z - tUp - 0.05, 'power2.inOut');
      W.cam.shake(tX, 5, 0.12);

      // ---------------- L4 sound
      S.sfx('rustle', tS, { dur: 0.35, gain: 0.5, rise: 1 });
      S.sfx('thump', tS + 0.35, { gain: 0.7 });
      [0.1, 0.15, 0.2].forEach((d, k) => S.sfx('fold', tS + d + 0.3, { gain: 0.45 - k * 0.08, pitch: -k * 2, pan: [-0.3, 0.2, 0][k] }));
      S.sfx('pon', tWom + 0.2, { note: 'E5', gain: 0.85, pan: 0.2 });
      S.sfx('pon', tBal + 0.125, { note: 'A5', gain: 0.7, pan: 0.3 });
      S.sfx('zipper', tZip, { dur: 0.5, gain: 0.9, pan: 0.3 });
      S.sfx('stamp', tX, { gain: 0.8, pan: 0.3 });
      S.sfx('flick', tBalOut + 0.12, { gain: 0.5 });
      S.sfx('swish', tBalOut, { dur: 0.35, gain: 0.45 });
      S.sfx('thump', tEye - 0.02, { gain: 0.5, pan: -0.5 });
      S.sfx('pon', tEye, { note: 'C6', gain: 0.8, pan: -0.5 });
      S.sfx('blink', tEye + 0.18, { gain: 0.5, pan: -0.5 });
      TK.forEach((tk, k) => {
        S.sfx('tick', tk, { gain: 0.5, pitch: [0, 2, 4, 5, 7][k % 5] + (k >= 10 ? 5 : k >= 5 ? 2 : 0), pan: -0.3 });
        if (k % 3 === 0) S.sfx('balloon', tk + 0.02, { gain: 0.55, pitch: k / 3 * 2, pan: 0.35 });
      });
      S.sfx('heart_pop', tLike, { pitch: 7, gain: 0.8 }); S.sfx('sparkle', tLike + 0.05, { gain: 0.6 });
      S.sfx('slide_whistle', tUp, { dir: 'up', dur: 0.7, gain: 0.35 });
      S.sfx('swish', tUp - 0.1, { dur: 0.6, gain: 0.5 });
      [0, 1, 2].forEach(k => S.sfx('fold', Z + k * 0.06, { gain: 0.5 - k * 0.08, pitch: 2 - k * 2 }));
      S.sfx('rustle', Z + 0.1, { dur: 0.4, gain: 0.45 });
    },
  });

  // =================================================================================================== LINE 5
  window.SCENES.push({
    name: 's5', lines: [5],
    build(S, W) {
      const { C, kf, spring, bump, clamp, lerp, E, seg, lp, TAU, P, mix } = W;
      const Dw = W.draw, sh = W.shape;
      const q = S.q, kw = S.kw, B = S.B;
      const { A, Z } = W.win(5);
      const tH = q(A + 0.02, 4);                                   // 17.375: the head pops up
      const tOpen = tH + 0.125;                                    // the lid flips up
      const R1 = tOpen + 0.125, R2 = 18.0, HD = 0.125, ST1 = 0.125, ST2 = 0.25;   // releases of tries 1 and 2, hop-back duration, time to reach each crumple
      const tU1 = 17.875, tU2 = 18.375, tRoll = q(kw(4, '頭が'), 4), tEnd = 19.5;   // path relaxes (1.0 -> .55 -> 0), roll 18.625 -> 19.5
      const tFlip = q(kw(4, '好きだ'), 4), tConf = q(kw(4, '勘違い'), 4), tTh = q(kw(4, '考えられて'), 4);
      const tTag = tEnd + 0.125, tLift = tFlip - 0.26;             // the tag lifts out during 「その楽さを」 and flips on 「好き」
      const exitK = k => ({ t: Z + k * 0.04, type: 'fold', dur: 0.3 });
      const HX = 540, HY = 1200, HANGE = { ax: HX, ay: HY, x: HX, y: HY };   // pop-up hinge on the stage floor

      // ---------------- the geometry of the slide: dense uniform centreline + deterministic crumple offsets
      const base = (() => {
        const raw = [], line = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) raw.push([lerp(x0, x1, i / n), lerp(y0, y1, i / n)]); };
        const arc = (cx, cy, r, a0, a1, n) => { for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / n); raw.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
        line(345, 470, 700, 492, 40); arc(700, 544, 52, -Math.PI / 2, Math.PI / 2, 30); line(700, 596, 380, 612, 40); arc(380, 660, 48, -Math.PI / 2, -3 * Math.PI / 2, 30); line(380, 708, 760, 722, 40); raw.push([760, 722]);
        const cum = [0]; for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
        const M = 100, pts = [];
        for (let m = 0; m < M; m++) { const d = cum[cum.length - 1] * m / (M - 1); let j = 1; while (j < cum.length - 1 && cum[j] < d) j++; const u = (d - cum[j - 1]) / (cum[j] - cum[j - 1] || 1); pts.push([lerp(raw[j - 1][0], raw[j][0], u), lerp(raw[j - 1][1], raw[j][1], u)]); }
        const nrm = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(M - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l, dx / l, dy / l]; });
        const r = S.rng(55), n1 = pts.map(() => r() * 2 - 1), n2 = pts.map(() => r() * 2 - 1);
        return { pts, nrm, n1, n2, M };
      })();
      const ampAt = t => kf(t, [[tU1, 1], [tU1 + 0.25, 0.55, 'back.out(1.4)'], [tU2, 0.55, 'none'], [tU2 + 0.25, 0, 'back.out(1.4)']]);
      const trackAt = amp => {
        const { pts, nrm, n1, n2, M } = base, out = new Array(M);
        for (let i = 0; i < M; i++) {
          const w = ((i % 6) < 3 ? (i % 6) / 3 : 2 - (i % 6) / 3) * 2 - 1, off = amp * (30 * w * (0.65 + 0.35 * n1[i]) + 10 * n1[i]), tg = amp * 13 * n2[i];
          out[i] = [pts[i][0] + nrm[i][0] * off + nrm[i][2] * tg, pts[i][1] + nrm[i][1] * off + nrm[i][3] * tg];
        }
        const cum = [0]; for (let i = 1; i < M; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
        return { p: out, cum };
      };
      const at = (tr, f) => { const d = tr.cum[tr.cum.length - 1] * clamp(f); let j = 1; while (j < tr.cum.length - 1 && tr.cum[j] < d) j++; const u = (d - tr.cum[j - 1]) / (tr.cum[j] - tr.cum[j - 1] || 1); return [lerp(tr.p[j - 1][0], tr.p[j][0], u), lerp(tr.p[j - 1][1], tr.p[j][1], u), tr.cum[tr.cum.length - 1] * clamp(f)]; };
      const dTrack = (p) => 'M' + p.map(a => f1(a[0]) + ' ' + f1(a[1])).join('L');
      // ball progress along the track (fraction of its length): stuck on the crumples twice, then the final roll
      const prog = t => kf(t, [[R1, 0], [R1 + ST1, 0.1, 'power3.out'], [tU1, 0.1, 'none'], [tU1 + HD, 0, 'power2.inOut'], [R2, 0, 'none'], [R2 + ST2, 0.285, 'power3.out'], [tU2, 0.285, 'none'], [tU2 + HD, 0, 'power2.inOut'], [tRoll, 0, 'none'], [tEnd, 1, 'power1.inOut']]);
      const END = at(trackAt(0), 1);
      const stuckJit = t => 3.2 * (Math.sin(TAU * 15 * t) * Math.exp(-Math.max(0, t - (R1 + ST1)) / 0.12) * seg(t, R1 + ST1, R1 + ST1 + 0.02) * (1 - seg(t, tU1, tU1 + 0.01)) + Math.sin(TAU * 15 * t + 1) * Math.exp(-Math.max(0, t - (R2 + ST2)) / 0.12) * seg(t, R2 + ST2, R2 + ST2 + 0.02) * (1 - seg(t, tU2, tU2 + 0.01)));

      // ---------------- sky: night spotlight with soft rings and twinkling paper stars
      const gid = W.uid('l5g');
      const stars5 = (() => { const r = S.rng(91); let s = ''; for (let i = 0; i < 24; i++) { const x = r() * 1080, y = 150 + r() * 1000, R = 6 + r() * 9; s += `<path class="tw" data-x="${x.toFixed(0)}" data-y="${y.toFixed(0)}" d="${sh.star(x, y, R, R * 0.42)}" fill="${i % 3 ? C.mustard : C.creamL}"/>`; } return s; })();
      W.add({
        layer: 'sky', name: 'L5 bg',
        svg: `<defs><radialGradient id="${gid}"><stop offset="0" stop-color="#4A6AA6"/><stop offset="1" stop-color="#26345A"/></radialGradient></defs><rect x="-300" y="-100" width="1680" height="1700" fill="url(#${gid})"/>
          ${[...Array(9)].map((_, i) => `<circle cx="540" cy="640" r="${380 + i * 120}" fill="none" stroke="${C.mustard}" stroke-width="10" opacity="${f2(0.16 - i * 0.012)}"/>`).join('')}
          <rect class="tx" x="-300" y="-100" width="1680" height="1700" fill="url(#gr2)" opacity=".7"/>${stars5}`,
        a: tH - 0.05, enter: { t: tH - 0.05, type: 'fade', dur: 0.3 }, exit: { t: Z + 0.16, type: 'fade', dur: 0.4 },
        update(t, it) { (it._tw || (it._tw = it.qa('.tw'))).forEach((s, i) => { const sc = 1 + 0.3 * Math.sin(TAU * 1.5 * t + i * 1.9); s.setAttribute('transform', `translate(${s.dataset.x} ${s.dataset.y}) scale(${sc.toFixed(3)}) translate(${-s.dataset.x} ${-s.dataset.y})`); }); },
      });

      // ---------------- the paper head (mid): bob hair, shoulders, face with the expression states
      const HAIR = '#4A2B20', DOME = 'M257 760A300 330 0 1 1 823 760Z';
      const eyeAt = (cx, cy, inner) => [-1, 1].map(s => `<g transform="translate(${cx + s * 125} ${cy})">${inner}</g>`).join('');
      const hid = 'display="none"';
      W.add(Object.assign({
        layer: 'mid', name: 'L5 head',
        svg: `${P('M168 650C148 390 330 248 540 248C750 248 932 390 912 650L930 1020C932 1070 884 1082 856 1046L842 940H238L224 1046C196 1082 148 1070 150 1020Z', HAIR)}
          ${P('M240 1270C250 1140 380 1085 470 1072H610C700 1085 830 1140 840 1270Z', C.teal)}${P('M470 1072L540 1150L610 1072Z', C.creamL)}
          ${P(sh.rr(468, 990, 144, 110, 20), C.skinD)}${P(sh.circ(204, 724, 38), C.skinD)}${P(sh.circ(876, 724, 38), C.skinD)}
          ${P(sh.ell(540, 650, 340, 370), C.skin)}${P(sh.rr(742, 300, 76, 28, 10), C.mustard, 'transform="rotate(28 780 314)"')}
          <g class="ck"><circle cx="352" cy="905" r="38" fill="${C.rose}"/><circle cx="728" cy="905" r="38" fill="${C.rose}"/></g>
          <g class="brows"><path class="bL" d="M410 794Q445 776 482 790" stroke="${HAIR}" stroke-width="12" stroke-linecap="round" fill="none"/><path class="bR" d="M598 790Q635 776 670 794" stroke="${HAIR}" stroke-width="12" stroke-linecap="round" fill="none"/></g>
          <g class="e-dot">${eyeAt(540, 836, `<ellipse rx="24" ry="32" fill="${C.ink}"/><circle cx="8" cy="-11" r="9" fill="#fff"/>`)}</g>
          <g class="e-half" ${hid}>${eyeAt(540, 836, `<path d="M-26 -2A26 26 0 0 0 26 -2Z" fill="${C.ink}"/><path d="M-30 -3H30" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`)}</g>
          <g class="e-shut" ${hid}>${eyeAt(540, 838, `<path d="M-28 0Q0 20 28 0" stroke="${C.ink}" stroke-width="9" fill="none" stroke-linecap="round"/>`)}</g>
          <g class="e-happy" ${hid}>${eyeAt(540, 842, `<path d="M-28 6Q0 -26 28 6" stroke="${C.ink}" stroke-width="9" fill="none" stroke-linecap="round"/>`)}</g>
          <g class="e-heart" ${hid}>${eyeAt(540, 836, `<path d="${U.heart(0, 0, 3.2)}" fill="${C.terra}"/>`)}</g>
          <path d="M530 886Q540 898 550 886" stroke="${C.skinD}" stroke-width="6" fill="none" stroke-linecap="round"/>
          <path class="m-smile" d="M486 934Q540 982 594 934" stroke="${C.ink}" stroke-width="9" fill="none" stroke-linecap="round"/>
          <path class="m-frown" ${hid} d="M492 962Q540 922 588 962" stroke="${C.ink}" stroke-width="9" fill="none" stroke-linecap="round"/>
          <path class="m-flat" ${hid} d="M506 944H574" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/>
          <ellipse class="m-o" ${hid} cx="540" cy="950" rx="28" ry="34" fill="${C.terraD}"/>
          <path class="sw" d="M796 772C780 804 770 820 770 834A26 26 0 0 0 822 834C822 820 812 804 796 772Z" fill="#BFE0D6" stroke="#fff" stroke-width="5" opacity="0"/>`,
        a: tH - 0.01, enter: { t: tH, type: 'pop', dur: 0.3 }, exit: exitK(3),
        update(t, it) {
          const k = it._k || (it._k = { ck: it.q('.ck'), bL: it.q('.bL'), bR: it.q('.bR'), sw: it.q('.sw'), e: ['dot', 'half', 'shut', 'happy', 'heart'].map(n => [n, it.q('.e-' + n)]), m: ['smile', 'frown', 'flat', 'o'].map(n => [n, it.q('.m-' + n)]) });
          const strain = 1 - E('power2.inOut')(seg(t, tU2 + 0.1, tU2 + 0.3)), tries = t < tU2 + 0.3 && t >= R1 - 0.05;
          const relaxed = t >= tU2 + 0.2, tagged = t >= tTag, flipped = t >= tFlip, calm = t >= tTh;
          const eye = flipped ? (calm ? 'happy' : 'heart') : tagged ? 'happy' : relaxed ? 'shut' : tries ? 'half' : 'dot';
          const mo = flipped ? (calm ? 'smile' : (t > tConf ? 'o' : 'smile')) : relaxed ? 'smile' : tries ? 'frown' : 'flat';
          k.e.forEach(([n, el]) => el.setAttribute('display', n === eye ? 'inline' : 'none')); k.m.forEach(([n, el]) => el.setAttribute('display', n === mo ? 'inline' : 'none'));
          k.ck.setAttribute('opacity', f2(0.3 + 0.7 * (flipped ? 1 : tagged ? 0.6 : relaxed ? 0.35 : 0)));
          const wr = tries ? strain : 0;
          k.bL.setAttribute('transform', `rotate(${f1(-16 * wr)} 445 786)`); k.bR.setAttribute('transform', `rotate(${f1(16 * wr)} 635 786)`);
          const dropOf = t0 => ({ o: seg(t, t0, t0 + 0.15) * (1 - seg(t, t0 + 0.6, t0 + 0.9)), y: 80 * E('power1.in')(seg(t, t0, t0 + 0.9)) }), d1 = dropOf(R1 + 0.1), d2 = dropOf(R2 + 0.1), dd = d1.o > d2.o ? d1 : d2;
          k.sw.setAttribute('opacity', f2(tries ? 0.95 * dd.o : 0)); k.sw.setAttribute('transform', `translate(0 ${f1(dd.y)})`);
          // the head: shudder while stuck, sigh back at the roll, bounce at the flip, wobble at the mix-up
          const stuck = bump(t, R1 + ST1, 1, 0.12) + bump(t, R2 + ST2, 1, 0.12);
          it.r = 1.4 * Math.sin(TAU * 14 * t) * clamp(stuck) + spring(t, tFlip, -2.4, 2.4, 0.4) + (t >= tConf && t < tTh + 0.3 ? 3.2 * Math.sin(TAU * 1.4 * (t - tConf)) * seg(t, tConf, tConf + 0.1) * (1 - seg(t, tTh, tTh + 0.3)) : 0);
          it.dy = -10 * hopUp(t - tFlip) - 8 * hopUp(t - tTag);
          it.s = 1 + 0.012 * Math.sin(lp(t, 0.4));
        },
      }, HANGE));
      function hopUp(u) { return u > 0 && u < 0.3 ? 4 * (u / 0.3) * (1 - u / 0.3) : 0; }

      // ---------------- the cut-open window: pale interior with a brain cloud, cream cut edge
      W.add(Object.assign({
        layer: 'set', name: 'L5 window', z: 1,
        svg: `<path d="${DOME}" fill="#F6D2C4"/><path class="tx" d="${DOME}" fill="url(#gr2)" opacity=".9"/>
          <g opacity=".65">${P(sh.cloud(320, 700, 3.4), '#F0A99C', '', 'gr', 0.7)}</g>
          <path d="M390 420q40 -26 80 0M560 392q50 -22 96 6M300 560q-24 -50 22 -92M760 470q36 40 8 96" fill="none" stroke="#E58C80" stroke-width="7" stroke-linecap="round" opacity=".5"/>
          <path d="${DOME}" fill="none" stroke="#D88B7C" stroke-width="22" opacity=".3"/>
          <path d="${DOME}" fill="none" stroke="${C.creamL}" stroke-width="16" stroke-linejoin="round"/><path d="${DOME}" fill="none" stroke="${C.kraft}" stroke-width="3" stroke-dasharray="3 9" transform="translate(0 0)" opacity=".8"/>`,
        a: tH - 0.01, enter: { t: tH, type: 'pop', dur: 0.3 }, exit: exitK(2),
      }, HANGE));

      // ---------------- the track (set): ribbon + creases + two paper wads that block the ball; a tiny eye releases the ball
      const wadSvg = `<g class="wad">${P('M-30 8L-22 -22L2 -34L28 -22L34 6L18 28L-12 30Z', '#DDBE92')}${P('M-18 6L-8 -14L14 -10L20 8L2 20Z', '#C9A57A')}<path d="M-22 -22L2 8L28 -22M-12 30L2 8L34 6M-30 8L2 8" stroke="${C.kraftD}" stroke-width="3.5" fill="none" stroke-linejoin="round" opacity=".7"/></g>`;
      const eyeMini = `<g class="mini" transform="translate(405 410)">${P('M-34 0Q0 -32 34 0Q0 32 -34 0Z', C.creamL)}<circle r="13" fill="${C.terra}"/><circle r="7" fill="${C.ink}"/><circle cx="3" cy="-3" r="3" fill="#fff"/><path d="M-34 0Q0 -32 34 0Q0 32 -34 0Z" fill="none" stroke="${C.ink}" stroke-width="4"/></g>
        ${[0, 1, 2].map(i => `<path class="tk" d="M${456 + i * 16} 392V424" stroke="${C.terraD}" stroke-width="6" stroke-linecap="round"/>`).join('')}`;
      const cid = W.uid('l5c');
      W.add(Object.assign({
        layer: 'set', name: 'L5 track', z: 2,
        svg: `<clipPath id="${cid}"><path d="${DOME}"/></clipPath><g clip-path="url(#${cid})"><path class="trS" d="" stroke="${C.ink}" stroke-width="50" fill="none" stroke-linejoin="miter" stroke-miterlimit="2.5" stroke-linecap="round" opacity=".2" transform="translate(0 9)"/>
          <path class="trE" d="" stroke="${C.kraftD}" stroke-width="54" fill="none" stroke-linejoin="miter" stroke-miterlimit="2.5" stroke-linecap="round"/>
          <path class="trB" d="" stroke="${C.kraft}" stroke-width="44" fill="none" stroke-linejoin="miter" stroke-miterlimit="2.5" stroke-linecap="round"/>
          <path class="trH" d="" stroke="${C.creamL}" stroke-width="6" fill="none" stroke-dasharray="12 14" stroke-linecap="round" opacity=".7"/>
          <path class="trC" d="" stroke="#7A5A33" stroke-width="6" fill="none" stroke-linecap="round"/>
          <g class="w1">${wadSvg}</g><g class="w2">${wadSvg}</g>
          ${P('M774 700L836 690L830 752L780 752Z', C.mustardD)}${eyeMini}</g>`,
        a: tH - 0.01, enter: { t: tH, type: 'pop', dur: 0.3 }, exit: exitK(1),
        update(t, it) {
          const k = it._k || (it._k = { s: it.q('.trS'), e: it.q('.trE'), b: it.q('.trB'), h: it.q('.trH'), c: it.q('.trC'), w1: it.q('.w1'), w2: it.q('.w2'), mini: it.q('.mini'), tk: it.qa('.tk') });
          const amp = ampAt(t), tr = trackAt(amp), d = dTrack(tr.p);
          ['s', 'e', 'b', 'h'].forEach(n => k[n].setAttribute('d', d));
          let cr = ''; for (let i = 4; i < base.M - 3; i += 6) { const p = tr.p[i], nn = base.nrm[i], j = base.n2[i]; cr += `M${f1(p[0] - nn[0] * 21 + nn[2] * 5 * j)} ${f1(p[1] - nn[1] * 21 + nn[3] * 5 * j)}L${f1(p[0] + nn[0] * 21 - nn[2] * 5 * j)} ${f1(p[1] + nn[1] * 21 - nn[3] * 5 * j)}`; }
          k.c.setAttribute('d', cr); k.c.setAttribute('opacity', f2(0.75 * clamp(amp * 1.2)));
          const w1 = clamp((amp - 0.55) / 0.45), w2 = clamp(amp / 0.55);
          const a1 = at(tr, 0.145), a2 = at(tr, 0.335);
          k.w1.setAttribute('transform', `translate(${f1(a1[0])} ${f1(a1[1] - 20)}) scale(${f2(Math.max(0.001, 1.35 * w1))}) rotate(${f1(12 * (1 - w1))})`); k.w1.style.visibility = w1 > 0.01 ? 'visible' : 'hidden';
          k.w2.setAttribute('transform', `translate(${f1(a2[0])} ${f1(a2[1] - 20)}) scale(${f2(Math.max(0.001, 1.35 * w2))}) rotate(${f1(-12 * (1 - w2))})`); k.w2.style.visibility = w2 > 0.01 ? 'visible' : 'hidden';
          k.mini.setAttribute('transform', `translate(405 410) scale(1 ${f2(1 - 0.85 * [R1, R2, tRoll].reduce((a, r) => a + tri(t, r, 0.07), 0))})`);
          k.tk.forEach((el, i) => el.setAttribute('opacity', t >= [R1, R2, tRoll][i] ? '1' : '0.15'));
        },
      }, HANGE));
      // ---------------- the lid of the head flips up to open the window
      W.add(Object.assign({
        layer: 'set', name: 'L5 lid', z: 9,
        svg: `<g class="lidG">${P(DOME, C.skin)}<path d="${DOME}" fill="none" stroke="${C.kraftD}" stroke-width="3" stroke-dasharray="3 9" opacity=".7"/>
          ${P('M300 470Q340 380 430 350Q500 330 560 340Q420 380 380 470Z', C.skinD, '', 'gr', 0.5)}</g>`,
        a: tH - 0.01, b: tOpen + 0.5, enter: { t: tH, type: 'pop', dur: 0.3 },
        update(t, it) {
          const g = it._g || (it._g = it.q('.lidG')), u = E('power2.in')(seg(t, tOpen, tOpen + 0.25));
          const k = 1 - 1.25 * u;                                     // 1 -> -0.25: swings up over its top hinge
          g.setAttribute('transform', `translate(0 322) scale(1 ${f2(Math.abs(k) < 0.02 ? 0.02 : k)}) translate(0 -322)`);
          it.o = 1 - seg(t, tOpen + 0.15, tOpen + 0.27);
        },
      }, HANGE));

      // ---------------- the ball (set): sticks, hops back, rolls
      const BALL = W.add({
        layer: 'set', name: 'L5 ball', z: 4, w: 120, h: 120, ax: 60, ay: 60, x: 0, y: 0,
        svg: `<ellipse cx="60" cy="86" rx="28" ry="7" fill="${C.ink}" opacity=".22"/><g class="spin">${P(sh.circ(60, 60, 30), C.mustard)}<path d="M32 60Q60 38 88 60" stroke="${C.terra}" stroke-width="7" fill="none"/><path d="M34 74Q60 92 86 74" stroke="${C.terra}" stroke-width="7" fill="none"/><circle cx="60" cy="60" r="6" fill="${C.terra}"/></g>
          <circle cx="50" cy="47" r="8" fill="#fff" opacity=".5"/>`,
        a: tH - 0.01, enter: { t: R1 - 0.3, type: 'grow', dur: 0.2 }, exit: exitK(0),
        update(t, it) {
          const tr = trackAt(ampAt(t)), f = prog(t), [x, y, d] = at(tr, f);
          const hopY = 44 * (Math.sin(Math.PI * seg(t, tU1, tU1 + HD)) + Math.sin(Math.PI * seg(t, tU2, tU2 + HD)));
          const drop = 70 * (1 - E('power2.in')(seg(t, R1 - 0.25, R1))) * (t < R1 ? 1 : 0);
          it.dx = x + stuckJit(t); it.dy = y - 22 - hopY - drop;
          it.q('.spin').setAttribute('transform', `rotate(${f1(d / 30 * 57.3)} 60 60)`);
          it.s = 1 + 0.05 * bump(t, tEnd, 1, 0.1);
        },
      });

      // ---------------- the tag 「楽」 pops on the ball, lifts out as a big card and flips to 「好き」
      const CARDW = 340, CARDH = 260, BIGX = 545, BIGY = 1214, BIGS = 1.28;
      const front = `<g class="fr">${P(sh.rr(20, 14, 300, 220, 20), C.creamL, '', 'gr2')}<rect x="32" y="26" width="276" height="196" rx="14" fill="none" stroke="${C.kraft}" stroke-width="3" stroke-dasharray="3 8"/>${Dw.text(170, 128, '楽', { size: 168, font: 'Kaisei Decol', weight: 700, color: C.terra })}</g>`;
      const back = `<g class="bk" display="none">${P(sh.rr(20, 14, 300, 220, 20), '#FBE3DC', '', 'gr2')}<rect x="32" y="26" width="276" height="196" rx="14" fill="none" stroke="${C.pink}" stroke-width="3" stroke-dasharray="3 8"/>${Dw.text(170, 126, '好き', { size: 118, font: 'Kaisei Decol', weight: 700, color: '#DA5666' })}${Dw.heart(262, 52, 1.4, C.terra)}</g>`;
      W.add({
        layer: 'near', name: 'L5 card', z: 30, w: CARDW, h: CARDH, ax: CARDW / 2, ay: CARDH - 4, x: 0, y: 0,
        svg: `${P('M150 232L190 232L182 252L158 252Z', C.kraftD)}${front}${back}${P(sh.rr(40, 6, 54, 20, 3), C.mustard, 'transform="rotate(-8 67 16)"')}${P(sh.rr(246, 6, 54, 20, 3), C.teal, 'transform="rotate(8 273 16)"')}`,
        a: tTag - 0.2, enter: { t: tTag - 0.2, type: 'pop', dur: 0.4 }, exit: exitK(0),
        update(t, it) {
          const k = it._k || (it._k = { fr: it.q('.fr'), bk: it.q('.bk') });
          const [X, Y] = W.proj('set', END[0], END[1] - 52), [nx, ny] = W.unproj('near', X, Y);
          const m = E('power2.inOut')(seg(t, tLift, tFlip - 0.02));
          it.dx = lerp(nx, BIGX, m); it.dy = lerp(ny, BIGY, m) - 90 * Math.sin(Math.PI * m);
          const ang = 180 * E('back.out(1.5)')(seg(t, tFlip, tFlip + 0.34)), ang2 = t > tConf ? 22 * Math.sin(TAU * 2.2 * (t - tConf)) * seg(t, tConf, tConf + 0.12) * (1 - seg(t, tTh, tTh + 0.4)) : 0;
          it.ry = ang <= 90 ? ang : ang - 180;
          k.fr.setAttribute('display', ang < 90 ? 'inline' : 'none'); k.bk.setAttribute('display', ang >= 90 ? 'inline' : 'none');
          it.s = lerp(0.5, BIGS, m) * (1 + 0.1 * bump(t, tFlip + 0.2, 1, 0.12)) * (1 + 0.04 * Math.sin(TAU * 1.1 * t) * m);
          it.r = -3 * m + 5 * Math.sin(TAU * 0.9 * t) * (1 - m) + ang2 + spring(t, tFlip - 0.02, 4, 2.4, 0.3);
        },
      });

      // ---------------- the mix-up: dizzy stars + question marks (勘違い), the thought cloud (考えられて)
      W.add({
        layer: 'near', name: 'L5 dizzy', z: 25, svg: [0, 1, 2].map(i => `<g class="dz">${Dw.star(0, 0, 24, C.mustard)}</g>`).join('') + `<g class="q1">${Dw.text(0, 0, '?', { size: 96, font: 'Klee One', weight: 600, color: C.creamL, stroke: C.terraD, sw: 12 })}</g><g class="q2">${Dw.text(0, 0, '?', { size: 80, font: 'Klee One', weight: 600, color: C.creamL, stroke: C.terraD, sw: 12 })}</g>`,
        a: tConf - 0.05, b: tTh + 0.35,
        update(t, it) {
          const k = it._k || (it._k = { dz: it.qa('.dz'), q1: it.q('.q1'), q2: it.q('.q2') });
          const on = seg(t, tConf, tConf + 0.15) * (1 - seg(t, tTh - 0.05, tTh + 0.3));
          it.o = on;
          k.dz.forEach((g, i) => { const a = TAU * 0.9 * (t - tConf) + i * TAU / 3; g.setAttribute('transform', `translate(${f1(540 + 270 * Math.cos(a))} ${f1(262 + 44 * Math.sin(a))}) rotate(${f1(a * 57.3)}) scale(${f2(0.75 + 0.3 * Math.sin(a))})`); });
          const p1 = E('back.out(3)')(seg(t, tConf + 0.05, tConf + 0.2)), p2 = E('back.out(3)')(seg(t, tConf + 0.2, tConf + 0.35));
          k.q1.setAttribute('transform', `translate(238 424) rotate(-16) scale(${f2(Math.max(0.001, p1))})`); k.q2.setAttribute('transform', `translate(846 436) rotate(14) scale(${f2(Math.max(0.001, p2))})`);
        },
      });
      W.add({
        layer: 'near', name: 'L5 thought', z: 26, w: 320, h: 250, ax: 40, ay: 240, x: 640, y: 560,
        svg: `${Dw.thought(300, 220)}<g class="th">${Dw.heart(150, 98, 3.6, C.pink)}${Dw.text(232, 90, '?', { size: 58, font: 'Klee One', weight: 600, color: C.terraD })}</g>`,
        a: tTh - 0.01, enter: { t: tTh, type: 'grow', dur: 0.4 }, exit: { t: Z - 0.05, type: 'shrink', dur: 0.25 },
        update(t, it) { it.r = 3 * Math.sin(TAU * 0.8 * t); it.q('.th').setAttribute('transform', `translate(0 ${f1(4 * Math.sin(TAU * 1.2 * t))})`); },
      });
      W.burst({ t: tFlip, x: BIGX, y: 1010, layer: 'near', kind: 'hearts', n: 10, spread: 330, up: 420, dur: 1.4, seed: 95 });
      W.burst({ t: tFlip, x: BIGX, y: 1000, layer: 'near', kind: 'stars', n: 8, up: 220, dur: 0.7, seed: 96, size: 0.85 });
      W.burst({ t: tTag, x: END[0], y: END[1] - 40, layer: 'set', kind: 'stars', n: 6, up: 130, dur: 0.6, seed: 97, size: 0.6 });

      // ---------------- light + camera
      W.light.key(A + 0.1, { x: 540, y: 560, night: 0, warm: 0.7, R: 1050 }, 0.4, 'power2.out');
      W.light.key(tFlip - 0.05, { x: 545, y: 860, warm: 1, R: 900 }, 0.3, 'power2.out');
      W.light.key(tTh, { x: 540, y: 600, warm: 0.7, R: 1100 }, 0.8, 'sine.inOut');
      W.cam.key(A, W.cam.frame(540, 700, 25), 0.55, 'power3.inOut');
      W.cam.key(tU2, W.cam.frame(550, 610, 95), 0.55, 'power2.inOut');
      W.cam.key(tRoll + 0.6, W.cam.frame(640, 660, 105), tEnd - tRoll - 0.6 + 0.1, 'sine.inOut');
      W.cam.key(tLift - 0.05, W.cam.frame(545, 840, 50), 0.5, 'power2.inOut');
      W.cam.key(tTh - 0.1, W.cam.frame(560, 700, 20), Z - tTh - 0.2, 'sine.inOut');
      W.cam.shake(R1 + ST1, 5, 0.12); W.cam.shake(R2 + ST2, 5, 0.12); W.cam.shake(tTag, 4, 0.1); W.cam.shake(tFlip, 7, 0.14);

      // ---------------- L5 sound
      S.sfx('rustle', tH - 0.05, { dur: 0.3, gain: 0.5, rise: 1 });
      S.sfx('pon', tH + 0.25, { note: 'G5', gain: 0.85 });
      S.sfx('crumple', tOpen + 0.05, { dur: 0.35, gain: 0.8 });
      S.sfx('flick', tOpen + 0.05, { gain: 0.6 }); S.sfx('swish', tOpen, { dur: 0.3, gain: 0.5 });
            [R1, R2, tRoll].forEach((r, i) => S.sfx('blink', r - 0.02, { gain: 0.5, pan: -0.3 }));
      S.sfx('tap', R1, { gain: 0.6 }); S.sfx('thump', R1 + ST1, { gain: 0.6 }); S.sfx('click', R1 + ST1 + 0.07, { gain: 0.4 });
      S.sfx('flick', tU1 + 0.06, { gain: 0.5 }); S.sfx('unwind', tU1, { dur: 0.25, gain: 0.7 });
      S.sfx('tap', R2, { gain: 0.6 }); S.sfx('thump', R2 + ST2, { gain: 0.55, pitch: 2 }); S.sfx('click', R2 + ST2 + 0.07, { gain: 0.4 });
      S.sfx('flick', tU2 + 0.06, { gain: 0.5 }); S.sfx('unwind', tU2, { dur: 0.25, gain: 0.9 }); S.sfx('swish', tU2 + 0.05, { dur: 0.25, gain: 0.5 });
      S.sfx('sparkle', tU2 + 0.3, { gain: 0.5 });
      S.sfx('roll', tRoll, { dur: tEnd - tRoll, gain: 0.8 });
      S.sfx('pon', tTag, { note: 'C6', gain: 0.85 }); S.sfx('tiny_bell', tTag, { note: 'C7', gain: 0.5, dur: 1.2 }); S.sfx('sparkle', tTag + 0.05, { gain: 0.6 });
      S.sfx('swish', tLift, { dur: 0.3, gain: 0.6 });
      S.sfx('card_flip', tFlip, { gain: 1 }); S.sfx('heart_pop', tFlip, { pitch: 5, gain: 0.9 }); S.sfx('sparkle', tFlip + 0.05, { gain: 0.7 });
      S.cue('hit', tFlip, { note: 'A5' });
      S.sfx('slide_whistle', tConf, { dir: 'down', dur: 0.5, gain: 0.35 });
      S.sfx('whirr', tConf + 0.05, { dur: 0.6, gain: 0.3 });
      S.sfx('pon', tConf + 0.1, { note: 'D5', gain: 0.55, pan: -0.4 }); S.sfx('pon', tConf + 0.25, { note: 'F5', gain: 0.55, pan: 0.4 });
      S.sfx('pon', tTh + 0.15, { note: 'A5', gain: 0.7, pan: 0.3 }); S.sfx('tiny_bell', tTh + 0.2, { note: 'E7', gain: 0.3 });
      [0, 1, 2, 3].forEach(k => S.sfx('fold', Z + k * 0.05, { gain: 0.5 - k * 0.07, pitch: 2 - k * 2 }));
      S.sfx('rustle', Z + 0.1, { dur: 0.4, gain: 0.45 });
    },
  });
})();
