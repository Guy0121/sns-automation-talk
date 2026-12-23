// s5.js — line 5 of vox-split-bill (style E ミニチュア3D, shared engine). Builder B: lines 5-8 + the loop (s5.js-s8.js).
// L5 TWIST (scale island = the same six diners, now on the stone floor): ところが — the picture freezes grey (music stop, freeze_hit), the six pegs
//   hold their heads; 先に聞かれると — the grey relaxes (tense break), a survey card drops in; 多くの人は — six thought bubbles pop one per 1/16;
//   自分の分だけ — all six raise a paddle 「自分の分だけ」 at once (colour comes back, a quiet beat); 答えました — a big '？' over the table.
// Also defines the film-local helpers every scene of this builder shares (W.sb.*, registered through WORLD.extend, so no engine edit):
//   W.sb.LOOKS  six fixed peg looks (same six diners in s5 and s7)       W.sb.paddle(g, c, o)  a held board with text
//   W.sb.six(o) six pegs in two rows of three (back row k = 0..2, front row k = 3..5) -> [{k, u, v, peg, base, ctx}]
// Rules (API.md §Scene rules): times only from S.L / S.kw / W.kwOr, snapped with S.q; camera keys only inside [A, Z]; every hit has an S.sfx on the same frame.
window.GLYPHS = (window.GLYPHS || []).concat([]);

WORLD.extend((W, S, FILM, ISO) => {
  const { E, clamp, lerp, seg, hop } = W, H = W.hex, D2R = Math.PI / 180, I = ISO;
  const sb = W.sb = {};
  // fallback looks if W.diners (props.js) is missing: the same people on every island of this film (explicit colours)
  sb.LOOKS = [
    { body: '#5CC8FF', skin: '#FFE2C8', hair: '#2B2440', style: 1 },
    { body: '#FFC83D', skin: '#F7C9A3', hair: '#5A3A2A', style: 2 },
    { body: '#2FC79B', skin: '#FFE2C8', hair: '#F2C35B', style: 3 },
    { body: '#A68BFF', skin: '#E0A577', hair: '#2B2440', style: 1 },
    { body: '#FF8CC6', skin: '#FFE2C8', hair: '#E36B5A', style: 2 },
    { body: '#FF9F45', skin: '#B57A52', hair: '#3A3A5E', style: 3 },
  ].map((o, k) => ({ body: H(o.body), cap: H(o.body), skin: H(o.skin), hair: H(o.hair), style: o.style, ph: 0.2 + 0.12 * k }));

  // a held board (placard) with up to three rows of text. c: centre; o {w, h, yaw (deg, the island's), roll (deg), k (0..1 scale), col, band, rows, ink, sat}
  // the six diners as peg specs: W.diners (props.js, the same six as the restaurant crowd) when present, else a W.peg built from LOOKS
  sb.diner = k => W.diners ? W.diners[k] : W.peg(Object.assign({ s: 0.8 }, sb.LOOKS[k]));

  sb.paddle = (g, c, o = {}) => {
    const k = o.k ?? 1; if (k < 0.03) return;
    const w = (o.w || 1.25) * k, h = (o.h || 0.9) * k, roll = (o.roll || 0) * D2R, sat = o.sat ?? 1, fr = W.frameOf(c, o.yaw || 0);
    const cr = Math.cos(roll), sr = Math.sin(roll), hw = w / 2, hh = h / 2, bd = 0.06 * k;
    const pt = (x, y, d = 0) => fr.at(x * cr - y * sr, d, x * sr + y * cr);
    const quad = (x0, y0, x1, y1, d) => [pt(x0, y0, d), pt(x1, y0, d), pt(x1, y1, d), pt(x0, y1, d)];
    const front = I.facing(fr.F, c);
    I.poly(g, quad(-hw - bd, -hh - bd, hw + bd, hh + bd, -0.02), W.rgb(W.PAL.navy, 1, 1), true);
    const face = quad(-hw, -hh, hw, hh, front ? 0.012 : -0.05);
    const sp = I.poly(g, face, W.rgb(front ? W.PAL.cream : H('#E9E2FF'), 1, sat), true);
    if (!sp || !front) return;
    // colour band along the top, then the text rows
    I.poly(g, quad(-hw, hh - 0.2 * k, hw, hh, 0.014), W.rgb(o.band || W.PAL.hero, 1, sat), true);
    const rows = o.rows || [], tl = W.P(...pt(-hw, hh, 0.014)), tr = W.P(...pt(hw, hh, 0.014)), bl = W.P(...pt(-hw, -hh, 0.014));
    const wpx = 300, hpx = 300 * h / w;
    g.save(); W.faceT(g, tl, tr, bl, wpx, hpx);
    g.fillStyle = typeof (o.ink) === 'string' ? o.ink : W.rgb(W.PAL.navy, 1, 1); g.textAlign = 'center'; g.textBaseline = 'middle';
    const top = hpx * 0.24, rh = (hpx - top) / Math.max(1, rows.length);
    rows.forEach((tx, j) => { let fpx = Math.min(rh * 0.9, 96); g.font = `900 ${Math.round(fpx)}px "Zen Maru Gothic"`; const tw = g.measureText(tx).width; if (tw > 270) { fpx = Math.floor(fpx * 270 / tw); g.font = `900 ${fpx}px "Zen Maru Gothic"`; }
      g.fillText(tx, 150, top + rh * (j + 0.52)); });
    g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
  };

  // six diners in two rows of three (island-local cells; the back row is seen above the front row, so boards held at chest height never hide a face).
  // o: {isl, a, b, s (peg scale 1.0), du (1.95 column spacing), dv (3.0 row spacing), v (centre line, 0), mood(st, k, t, ctx) -> st}
  // returns [{k, u, v, peg, base (floor point), ctx}]; ctx = {f (size factor s/0.8), R (island right), d (pegDims for y 0), k, s}
  sb.six = (o) => {
    const isl = W.ISL[o.isl], s = o.s ?? 1.0, f = s / 0.8, du = o.du ?? 1.95, dv = o.dv ?? 3.0, v0 = o.v ?? 0, a = o.a, b = o.b, out = [];
    for (let k = 0; k < 6; k++) {
      const col = k % 3, row = k / 3 | 0, u = (col - 1) * du, v = v0 + (row - 0.5) * dv, base = W.loc(isl, u, v, 0);
      const peg = sb.diner(k), dm = W.pegDims({ y: 0, s }, peg), ctx = { f, R: isl.R, d: dm, k, s };
      W.person(peg, t => {
        let st = { x: base[0], y: isl.y + 0.018 * Math.sin(W.lp(t, 1.3) + k), z: base[2], floorY: isl.y, yaw: isl.yaw * D2R, s, eyes: 'dot', mouth: 'smile', look: -0.05 };
        if (o.mood) st = o.mood(st, k, t, ctx) || st;
        return st;
      }, { a, b, isl: o.isl });
      out.push({ k, u, v, peg, base, ctx });
    }
    return out;
  };
});

window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's5', lines: [5],
  build(S, W) {
    const N = 5;
    const w = W.win(N), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, hop } = W;
    const isl = W.ISL[w.isl];
    const kq = (word, fb, div = 4, n = 0) => q(W.kwOr(i, word, fb, n), div);
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);

    // ---- times (all from the narration)
    const tF = kq('ところが', L[i].t0);                       // the picture freezes
    const tAsk = Math.max(tF + B, kq('先に', tF + 0.5));      // 先に聞かれると: the survey card drops, the grey relaxes
    const tMany = Math.max(tAsk + B, kq('多くの人', tAsk + 0.9));   // 多くの人は: six thought bubbles
    const tPad = Math.max(tMany + B, kq('自分の分だけ', tMany + 1)); // all six raise the board
    const tAns = Math.max(tPad + B, kq('答えました', tPad + 1.4));   // the question mark

    // ---- camera: whip in (lands just after the freeze hits), held still while grey, then a slow orbit and a push-in on the boards
    const fr5 = o => W.cam.frame(isl, Object.assign({ pitch: 27, d: 11.4, h: 1.1, v: 0 }, o));
    W.cam.key(A, fr5({ dyaw: -10 }), 0.4, 'inOutCubic');
    S.sfx('whoosh', A, { dur: 0.5, pitch: 1, gain: 0.9 });
    W.cam.orbit(tAsk, Z - 0.05, 4, 0.5);
    W.cam.key(tPad - 0.2, { d: 11.3, pitch: 24 }, 0.7, 'outCubic');

    // ---- the freeze: grey at ところが, relaxes at 先に聞かれると (tense break), colour back with the boards
    W.grade(tF - 0.01, tPad + 0.45, t => {
      let s = lerp(1, 0.12, E.outCubic(seg(t, tF, tF + 0.1)));
      s = lerp(s, 0.45, E.inOutSine(seg(t, tAsk, tAsk + 0.5)));
      return lerp(s, 1, E.outCubic(seg(t, tPad, tPad + 0.35)));
    });
    W.flash(tF, 0.35, 0.06); W.cam.punch(tF, 0.035, 0.3);
    S.sfx('freeze_hit', tF, { gain: 0.9 });
    S.cue('freeze_ok', tF, { dur: tAsk - tF });

    // ---- the six diners
    const NOTE = ['G5', 'A5', 'B5', 'D6', 'E6', 'G6'];
    const six = W.sb.six({ isl: w.isl, a: A - 0.1, b: Z + 0.6,
      mood(st, k, t, c) {
        const f = c.f, rh = 0.34 * st.s, hd = c.d.head;
        let hands = [W.restHand(st, {}, -1), W.restHand(st, {}, 1)], eyes = 'dot', mouth = 'flat', look = st.look;
        // held heads (frozen surprise) until the survey card arrives
        const hk = 1 - E.inOutCubic(seg(t, tAsk, tAsk + 0.3));
        if (hk > 0.001) {
          const hh = [W.local(st, -rh * 1.15, hd - 0.02, 0.02), W.local(st, rh * 1.15, hd - 0.02, 0.02)];
          hands = hands.map((r, j) => [lerp(r[0], hh[j][0], hk), lerp(r[1], hh[j][1], hk), lerp(r[2], hh[j][2], hk)]);
          eyes = 'wide'; mouth = 'o';
        }
        // thinking between 多くの人 and the boards
        if (t >= tMany && t < tPad) look = 0.28;
        // boards up (both hands on the board sides, held in front of the chest)
        const kP = E.outBack(seg(t, tPad, tPad + 0.26), 2.0);
        if (kP > 0.001) {
          const hy = lerp(0.05, 0.4, clamp(kP, 0, 1.2)) * f, fw = 0.4 * f;
          const up = [W.local(st, -0.68 * f, hy, fw), W.local(st, 0.68 * f, hy, fw)];
          hands = hands.map((r, j) => [lerp(r[0], up[j][0], clamp(kP, 0, 1.1)), lerp(r[1], up[j][1], clamp(kP, 0, 1.1)), lerp(r[2], up[j][2], clamp(kP, 0, 1.1))]);
          eyes = t > tAns ? 'wide' : 'dot'; mouth = t > tAns ? 'o' : 'smile'; look = t > tAns ? 0.12 : -0.02;
          const bc = W.local(st, 0, hy + 0.04 * f, fw + 0.04), roll = (k % 2 ? 3 : -3) * kP + 4 * Math.sin((t - tPad) * 15) * Math.exp(-(t - tPad) / 0.3);
          st.over = g => W.sb.paddle(g, bc, { w: 1.4 * st.s, h: 0.74 * st.s, yaw: isl.yaw, roll, k: clamp(kP), rows: ['自分の', '分だけ'], band: k % 2 ? W.PAL.sunny : W.PAL.coral });
        }
        // after the question mark the heads tilt (why did we order so much?)
        if (t > tAns) { const kk = E.outCubic(seg(t, tAns, tAns + 0.3)), sw = (k % 2 ? 1 : -1) * 0.07 * kk * (1 + 0.3 * Math.sin((t - tAns) * 6 + k)); st.lean = [c.R[0] * sw, c.R[2] * sw]; }
        st.hands = hands; st.eyes = eyes; st.mouth = mouth; st.look = look;
        st.y += hop(t - tF, 0.22, 0.12);                     // a small jolt on the freeze
        return st;
      } });

    // survey card (先に聞かれると): drops in over the group, floats, leaves with the boards
    W.add({ a: tAsk - 0.05, b: tPad + 0.4, isl: w.isl, at: at(0, -0.5, 3.0),
      draw: (g, t) => { const u = t - tAsk, kin = E.outBack(seg(t, tAsk, tAsk + 0.3), 1.6), kout = E.inBack(seg(t, tPad - 0.1, tPad + 0.2), 1.5), k = kin * (1 - kout); if (k < 0.02) return;
        const c = at(0, -0.5, 3.1 + 1.6 * (1 - kin) + 0.07 * Math.sin(u * 3));
        W.draw.card(g, c, { w: 1.5 * k, h: 1.9 * k, yaw: isl.yaw, pitch: -8, roll: -6 + 3 * Math.sin(u * 2.4), col: W.PAL.white }); } });
    S.sfx('card_flip_tick', tAsk, { gain: 0.8 }); S.sfx('lift', tAsk, { gain: 0.5 });
    W.cam.punch(tAsk, 0.012, 0.1);
    S.sfx('swish', tPad - 0.125, { gain: 0.3, pitch: 2 });

    // six thought bubbles beside the heads, one per 1/16 (多くの人)
    six.forEach((r, k) => {
      const tk = tMany + k * B / 4, topY = r.ctx.d.head + 0.34 * r.ctx.s;
      W.beats.bubble({ a: tk, b: tPad - 0.02, kind: '…', r: 0.36, sound: false, at: () => at(r.u + (r.u < 0 ? 0.95 : -0.95), r.v, topY + 0.25) });
      S.sfx('bub', tk, { note: NOTE[k], gain: 0.4, pan: clamp(r.u / 5, -0.6, 0.6) });
    });

    // the boards go up all at once: one soft chord + sparkle (the quiet beat of honesty)
    S.sfx('lift', tPad, { gain: 0.8 }); S.sfx('glass_ding', tPad, { gain: 0.7 }); S.sfx('glow', tPad, { gain: 0.45 });
    W.cam.punch(tPad, 0.014, 0.14);
    W.burst({ t: tPad + 0.1, at: at(0, 0, 1.6), kind: 'sparkle', n: 14, r: 3.8, isl: w.isl });

    // the question: why did they order so much then?
    W.beats.bubble({ a: tAns, b: Z + 0.5, kind: '？', r: 0.6, at: t => at(0, -1.5, 2.3 + 0.06 * Math.sin((t - tAns) * 5)) });
    W.cam.punch(tAns, 0.02, 0.12);
  },
});
