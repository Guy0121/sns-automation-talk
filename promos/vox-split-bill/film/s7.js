// s7.js — line 7 of vox-split-bill (builder B). L7 ANSWER (scale island again, the same six diners, now in colour): つまり答えは — silence (music stop from
//   FILM.music), the camera creeps in and a spotlight clicks on over the empty floor in front of them; 得は自分 — THE drop (FILM.music 'drop' sits on the
//   same word): four green letter blocks 「得は自分」 slam down one per 1/8 beat (shake + flash + confetti), the six diners jump for joy; 自分のもの —
//   each taps its own chest; 損は六人 — four red blocks 「損は六人」 slam in front; 分けるから — a wave of small coins pops over the six heads, one per
//   1/16; 同じ計算 — all six put a finger on the chin in unison and a little gear turns over every head. Rules (API.md §Scene rules): times from the narration.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's7', lines: [7],
  build(S, W) {
    const N = 7;
    const w = W.win(N), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop } = W;
    const isl = W.ISL[w.isl], H = W.hex;
    const kq = (word, fb, div = 4, n = 0) => q(W.kwOr(i, word, fb, n), div);
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);

    // ---- times (all from the narration; tDrop = FILM.music 'drop' word)
    const tAns = Math.max(A + B, kq('答えは', L[i].t0 + 0.3));              // 答えは: the spotlight clicks on
    const tDrop = Math.max(tAns + B, kq('得は自分', tAns + 0.9));            // THE drop: 「得は自分」
    const tMe = Math.max(tDrop + B, kq('自分のもの', tDrop + 0.3));          // 自分のもの: each taps its chest
    const tLoss = Math.max(tMe + B, kq('損は', tMe + 1.2));                  // 損は: 「損は六人」
    const tShare = Math.max(tLoss + B, kq('分けるから', tLoss + 0.5));       // 分けるから: coins pop over the six heads
    const tCalc = Math.max(tShare + 3 * B / 4, kq('同じ計算', tShare + 1.5)); // 同じ計算: chin + gears, in unison
    const LV1 = 1.9, LV2 = 4.9;                                              // island v of the two letter rows

    // ---- camera: whip in low, creep in, punch on the drop, then a slow orbit
    const fr = o => W.cam.frame(isl, Object.assign({ pitch: 29, d: 14.4, h: 1.7, v: 1.9 }, o));
    W.cam.key(A, fr({ dyaw: -12 }), 0.5, 'inOutCubic'); S.sfx('whoosh', A, { dur: 0.5, pitch: -1, gain: 0.8 });
    W.cam.key(tAns - 0.1, fr({ dyaw: -9, pitch: 28, d: 13.8 }), tDrop - tAns + 0.1, 'inOutSine');
    W.cam.key(tDrop - 0.04, fr({ dyaw: -6, pitch: 28, d: 13.2 }), 0.4, 'outExpo');
    W.cam.orbit(tDrop + 0.5, Z - 0.05, 5, 0.4);

    // ---- the six diners
    const six = W.sb.six({ isl: w.isl, a: A - 0.1, b: Z + 0.6, v: -0.9, s: 1.35, du: 2.6, dv: 3.0,
      mood(st, k, t, c) {
        const f = c.f, hd = c.d.head, ch = 0.71 * st.s;
        let hands = [W.restHand(st, {}, -1), W.restHand(st, {}, 1)], eyes = 'dot', mouth = 'flat', look = 0.05;
        if (t >= tAns && t < tDrop) { eyes = 'wide'; look = -0.15; st.lean = [W.ISL[w.isl].F[0] * 0.05, W.ISL[w.isl].F[2] * 0.05]; }   // eyes on the empty floor
        if (t >= tDrop) { eyes = 'happy'; mouth = 'grin'; look = 0; st.y += hop(t - tDrop, 0.32, 0.3); }
        // 自分のもの: right hand taps the chest ("mine")
        if (t >= tMe) { const km = E.outBack(seg(t, tMe, tMe + 0.2), 2), tap = t - tMe < 0.5 ? 0.04 * Math.abs(Math.sin((t - tMe) * 12)) : 0;
          const p = W.local(st, 0.08 * f, ch + 0.05 * f - tap, 0.3 * st.s);
          hands = [hands[0], [lerp(hands[1][0], p[0], clamp(km, 0, 1.1)), lerp(hands[1][1], p[1], clamp(km, 0, 1.1)), lerp(hands[1][2], p[2], clamp(km, 0, 1.1))]]; }
        // 損は六人: the red blocks hit: a flinch
        if (t >= tLoss) { eyes = 'wide'; mouth = 'o'; const kk = Math.exp(-(t - tLoss) / 0.25) * Math.sin((t - tLoss) * 20); st.lean = [-c.R[0] * 0.06 * kk, -c.R[2] * 0.06 * kk]; }
        // 分けるから: a wave of hops, one per 1/16
        if (t >= tShare) { st.y += hop(t - (tShare + k * B / 4), 0.26, 0.16); eyes = 'dot'; mouth = 'flat'; }
        // 同じ計算: finger on the chin, all six at once
        if (t >= tCalc) {
          const kc = E.outCubic(seg(t, tCalc, tCalc + 0.25)), p = W.local(st, 0.1 * st.s, hd - 0.3 * st.s, 0.32 * st.s);
          hands = [hands[0], [lerp(hands[1][0], p[0], kc), lerp(hands[1][1], p[1], kc), lerp(hands[1][2], p[2], kc)]];
          eyes = 'dot'; mouth = 'flat'; look = 0.3 * kc; const sw = 0.045 * Math.sin((t - tCalc) * 4.4); st.lean = [c.R[0] * sw, c.R[2] * sw];
        }
        st.hands = hands; st.eyes = eyes; st.mouth = mouth; st.look = look;
        return st;
      } });

    // ---- a spotlight on the empty floor where the letters will land (anticipation in silence)
    const SPOT = at(0, (LV1 + LV2) / 2, 0);
    W.add({ a: tAns, b: tDrop + 0.4, isl: w.isl, at: SPOT,
      draw: (g, t) => { const k = E.outCubic(seg(t, tAns, tAns + 0.2)) * (1 - E.inCubic(seg(t, tDrop, tDrop + 0.3))); if (k < 0.02) return; W.draw.spot(g, SPOT, { r: 3.9, a: 0.75 * k, top: at(0, (LV1 + LV2) / 2 - 0.5, 8.5) }); } });
    S.sfx('spot_on', tAns, { gain: 0.6 }); W.cam.punch(tAns, 0.01, 0.1);

    // ---- THE drop: 「得は自分」 (one block per 1/8 beat), green; the biggest hit of the film
    const t1 = [0, 1, 2, 3].map(k => tDrop + k * B / 8);
    W.blocks({ text: '得は自分', at: at(0, LV1, 0), yaw: isl.yaw, size: 1.05, gap: 0.1, times: t1, cols: ['#2FC79B', '#4ADBB1', '#2FC79B', '#4ADBB1'], isl: w.isl });
    const SC = [0, 4, 7, 12];
    t1.forEach((t, k) => { S.sfx('block', t, { pitch: SC[k], gain: 0.85, pan: (k / 3 - 0.5) * 0.6 }); W.cam.punch(t, 0.02, 0.09); });
    S.sfx('impact_boom', tDrop, { gain: 0.9 }); S.sfx('bloom', tDrop + B / 8, { gain: 0.5 });
    W.beats.hit(tDrop, 3);
    W.burst({ t: tDrop + 0.2, at: at(0, LV1, 1.6), kind: 'confetti', n: 26, r: 3.4, col: ['#2FC79B', '#FFD23F', '#5CC8FF', '#FF8CC6'], isl: w.isl });
    W.burst({ t: tDrop + 0.2, at: at(0, LV1, 1.0), kind: 'stars', n: 12, r: 2.6, isl: w.isl });

    // ---- 「損は六人」 in red, one per 1/8 beat, a smaller slam
    const t2 = [0, 1, 2, 3].map(k => tLoss + k * B / 8);
    W.blocks({ text: '損は六人', at: at(0, LV2, 0), yaw: isl.yaw, size: 1.05, gap: 0.1, times: t2, cols: ['#FF5A5F', '#FF8A80', '#FF5A5F', '#FF8A80'], isl: w.isl });
    t2.forEach((t, k) => { S.sfx('block', t, { pitch: -3 + SC[k] * 0.5, gain: 0.8, pan: (k / 3 - 0.5) * 0.6 }); W.cam.punch(t, 0.015, 0.09); });
    S.sfx('impact_small', tLoss, { gain: 0.8 }); W.beats.hit(tLoss, 2);
    W.burst({ t: tLoss + 0.15, at: at(0, LV2, 1.0), kind: 'poof', n: 8, r: 2.0, isl: w.isl });

    // ---- 自分のもの: each diner taps its chest (one soft tick per diner)
    six.forEach((r, k) => S.sfx('sel', tMe + (k + 1) * B / 8, { pitch: k, gain: 0.35, pan: clamp(r.u / 3, -0.6, 0.6) }));
    W.cam.punch(tMe, 0.01, 0.1);

    // ---- 分けるから: a coin pops over each head in a wave (the loss is shared six ways)
    const NOTE = ['G5', 'A5', 'B5', 'D6', 'E6', 'G6'];
    six.forEach((r, k) => {
      const tk = tShare + k * B / 4, top = r.ctx.d.head + 0.34 * r.ctx.s + 0.42;
      W.add({ a: tk, b: Z + 0.6, isl: w.isl, at: at(r.u, r.v, top),
        draw: (g, t) => { const u = t - tk; if (u < 0) return; const pop = E.outBack(clamp(u / 0.2), 2.4), y = top + 0.05 * Math.sin((t - tk) * 4);
          W.draw.coin(g, at(r.u, r.v, y), { r: 0.22 * pop, n: I_N(t - tk) }); } });
      S.sfx('bub', tk, { note: NOTE[k], gain: 0.45, pan: clamp(r.u / 3, -0.6, 0.6) });
    });
    function I_N(a) { const F = isl.F, R = isl.R; return W.ISO.norm([R[0] * Math.sin(a * 2.5) * 0.9 + F[0] * Math.cos(a * 2.5), 0.25, R[2] * Math.sin(a * 2.5) * 0.9 + F[2] * Math.cos(a * 2.5)]); }

    // ---- 同じ計算: a gear turns over every head, all in the same phase (chin gesture is in the diners' state)
    six.forEach((r, k) => {
      const top = r.ctx.d.head + 0.34 * r.ctx.s + 0.38;
      W.add({ a: tCalc - 0.02, b: Z + 0.6, isl: w.isl, at: at(r.u, r.v, top),
        draw: (g, t) => { const u = t - tCalc; if (u < 0) return; const k0 = E.outBack(clamp(u / 0.22), 2.2); if (k0 < 0.02) return;
          W.draw.gear(g, at(r.u, r.v, top), { r: 0.24 * k0, teeth: 8, th: 0.08, rot: u * 2.6, col: W.hex('#FFC23D') }); } });
    });
    S.sfx('gear_turn', tCalc, { dur: 1.4, gain: 0.45 }); S.sfx('glass_plink', tCalc, { gain: 0.5 });
    six.forEach((r, k) => S.sfx('sel', tCalc, { pitch: k - 2, gain: 0.25, pan: clamp(r.u / 3, -0.6, 0.6) }));
    W.cam.punch(tCalc, 0.012, 0.1);
  },
});

/* =====================================================================  RECIPES (copy into build above; each works on its own)
// ---- R11. Camera language: orbit, punch, shake, push-in
//      seen in: vox-obey DESIGN.md 'Camera language'; vox-loss s678.js ~263 (big drop: shake 18 + punch 0.06), s345.js ~197 (shake 9 + punch 0.025)
    W.cam.orbit(A + 0.6, Z - 0.05, 6, 0.3);                     // always moving: 5-9 deg/s while a beat plays (whisper: 3-4)
    const tAns = q(W.kwOr(i, '大きい', w.t0 + 0.9), 4);
    W.cam.key(tAns - 0.1, { d: W.cam.frame(isl).d * 0.78, pitch: 22 }, 0.3, 'outExpo');   // push-in on the slam (partial keys are fine)
    W.beats.hit(tAns, 3);                                        // punch + shake + flash (k: 1 small, 2 medium, 3 huge)
*/
