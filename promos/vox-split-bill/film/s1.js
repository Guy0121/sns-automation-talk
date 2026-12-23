// s1.js — line 1 of vox-split-bill: hook (whisper). 「割り勘と言われた瞬間、メニューの一番高い所を探していませんか。」
// Plaza, close on the hero. A tall menu board (price-tag cards, no readable numbers) pops up beside him on 言われた; he turns to it, his finger slides
// up the list on メニュー…一番高い and stops on the dearest card; coins in his eyes on 探して; a guilty sweat drop on いませんか.
// Frame 0 = the last frame of the film (hero idle, no board): the board only exists from 言われた to the hand-off.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's1', lines: [1],
  build(S, W) {
    const N = 1;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const isl = W.ISL[w.isl];
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);
    W.beats.arrive(1, { accents: false });                      // slow orbit (4 deg/s); accents are replaced by the beats below

    const HERO = W.hero.peg, hs = HERO.s, dm = W.pegDims({ y: 0, s: hs }, HERO), CH = dm.chest;
    const bo = { yaw: -6, s: 0.95 }, bBase = at(1.45, -0.3, 0);       // the menu board, to the hero's right
    const tBoard = q(W.kwOr(i, '言われた', L[0].t0 + 0.45), 4), tTurn = tBoard + 0.2;
    const tMenu = q(W.kwOr(i, 'メニュー', L[0].t1 - 2.0), 4);        // finger starts at the bottom of the list
    const tHigh = q(W.kwOr(i, '一番高い', tMenu + 0.6), 4);           // (word start) the finger is on the top card here
    const tSearch = q(W.kwOr(i, '探して', tHigh + 0.7), 4);            // coins in the eyes
    const tGuilty = q(W.kwOr(i, 'ませんか', Z - 0.5), 4);              // sweat drop
    const tOut = Z + 0.1;

    // ---- camera: a gentle push to take in the board, then ease back toward the hero (the orbit runs on top)
    W.cam.key(tBoard + 0.1, { tx: 0.8, d: 8.5, yaw: -12, pitch: 12, ty: 3.3 }, 1.4, 'inOutSine');
    W.cam.key(tSearch - 0.2, { tx: 0.8, d: 8.1, ty: 3.4, pitch: 11 }, 1.0, 'inOutSine');

    // ---- the board: rises out of the floor with a bounce, leaves with the hand-off (never on frame 0 / the last frame)
    const rise = t => E.outBack(seg(t, tBoard, tBoard + 0.4), 2.2) * (1 - E.inBack(seg(t, tOut, tOut + 0.45), 1.5));
    const rowAt = t => {                                         // art-space y of the finger: bottom row -> top row
      const e = E.inOutCubic(seg(t, tMenu, tHigh)); return lerp(W.menuRowY(5), W.menuRowY(0), e); };
    const selRow = t => { if (t < tMenu) return -1; if (t >= tHigh) return 0; const y = rowAt(t); return clamp(Math.round((y - W.menuRowY(0)) / 55), 0, 5); };
    W.add({ a: tBoard - 0.1, b: tOut + 0.6, isl: isl.name, at: at(1.45, -0.3, 1.5),
      ground: (g, t) => { const k = rise(t); if (k > 0.02) W.shadow(g, bBase[0] + 0.2, bBase[1], bBase[2], 1.7 * k, 0.2); },
      draw: (g, t) => { const k = rise(t); if (k < 0.01) return;
        W.draw.menuBoard(g, bBase, { yaw: bo.yaw, s: bo.s * k, sel: selRow(t), selK: pulse(t, tHigh, 0.35) }); } });
    S.sfx('wall_rise', tBoard, { gain: 0.3 });
    S.sfx('bub', tBoard + 0.2, { note: 'D6', gain: 0.3 });
    W.cam.punch(tBoard + 0.25, 0.01, 0.1);

    // ---- the hero: turns to the board, finger up the list, coin eyes, guilty
    const tgt = t => W.menuArt(bBase, { yaw: bo.yaw, s: bo.s }, 70, rowAt(t));
    const hA = tBoard + 0.05, hB = Z + 0.45;
    W.hero.override(hA, hB, (t, base) => {
      const st = Object.assign({}, base);
      const k = E.inOutCubic(seg(t, hA, hA + 0.25)) * (1 - E.inOutCubic(seg(t, Z + 0.1, hB)));
      st.yaw = base.yaw + 0.62 * E.inOutCubic(seg(t, tTurn, tTurn + 0.35)) * k;
      st.look = lerp(base.look || 0, 0.12, k);
      const reach = E.inOutCubic(seg(t, tMenu - 0.35, tMenu)) * k;
      if (reach > 0.01) {
        const sh = W.local(st, 0.28 * hs, CH + 0.05, 0), T = tgt(t), d = [T[0] - sh[0], T[1] - sh[1], T[2] - sh[2]], m = Math.hypot(...d) || 1;
        const hand = [sh[0] + d[0] / m * Math.min(m - 0.3, 1.05 * hs), sh[1] + d[1] / m * Math.min(m - 0.3, 1.05 * hs), sh[2] + d[2] / m * Math.min(m - 0.3, 1.05 * hs)];
        const r = W.restHand(st, HERO, 1);
        st.hands = [null, [lerp(r[0], hand[0], reach), lerp(r[1], hand[1], reach), lerp(r[2], hand[2], reach)]];
        if (reach > 0.6) st.finger = [1, T];
      }
      if (k > 0.5) {
        st.eyes = t >= tGuilty ? 'sad' : 'dot'; st.mouth = t >= tGuilty ? 'wavy' : (t >= tHigh ? 'o' : 'flat');
        if (t >= tGuilty) st.look = 0.05;
      }
      const coinK = E.outBack(seg(t, tSearch, tSearch + 0.2), 2.4) * (1 - E.inCubic(seg(t, tGuilty - 0.02, tGuilty + 0.08)));
      const sw = seg(t, tGuilty, tGuilty + 0.5);
      st.over = g => {
        const info = W.hero.info; if (!info) return;
        if (coinK > 0.02) W.draw.eyeCoins(g, info, st, { k: coinK, t });
        if (sw > 0) { const h = info.head, rh = info.rh, p = P(h[0] + rh * 0.95, h[1] + rh * (0.75 - 0.9 * E.inQuad(clamp(sw * 1.2 - 0.15))), h[2] + 0.1);
          if (p[2] > 0.5) W.draw.sweat(g, p[0], p[1], rh * 0.28 * p[3] * E.outBack(clamp(sw * 3), 2) * (1 - E.inCubic(seg(t, Z - 0.1, Z + 0.3))), { rot: 0.2 }); }
      };
      return st;
    });

    // ---- beats on the finger and the keywords (every hit has its sound on the same frame)
    S.sfx('lamp_run', tMenu, { dur: Math.max(0.3, tHigh - tMenu), gain: 0.28 });
    S.sfx('tuned_pop', tHigh, { gain: 0.45 });
    S.sfx('glint', tHigh, { gain: 0.5 });
    W.burst({ t: tHigh, at: W.menuArt(bBase, { yaw: bo.yaw, s: bo.s }, 232, W.menuRowY(0)), kind: 'sparkle', n: 10, r: 1.0, isl: isl.name });
    W.cam.punch(tHigh, 0.018, 0.12);
    S.sfx('coin_catch', tSearch, { gain: 0.4 });
    W.burst({ t: tSearch, at: [W.hero.home[0], W.hero.home[1] + 2.5, W.hero.home[2]], kind: 'sparkle', n: 8, r: 0.9, isl: isl.name });
    W.cam.punch(tSearch, 0.014, 0.1);
    S.sfx('bub', tGuilty, { note: 'E5', gain: 0.35 });
    S.sfx('glance', tGuilty + 0.12, { pitch: -4, gain: 0.3 });
    S.sfx('question_ping', tTurn, { gain: 0.18 });
    // a soft tick for every card the finger passes (pitch climbs), the glance at the board, small poofs, the board's exit
    let prevRow = -1, nTick = 0;
    for (let tt = tMenu; tt <= tHigh + 1e-6; tt += 0.01) { const r = selRow(tt); if (r !== prevRow) { S.sfx('sel', q(tt, 8), { pitch: 2 * nTick, gain: 0.3 }); nTick++; prevRow = r; } }
    S.sfx('glance', tTurn + 0.05, { pitch: 3, gain: 0.25 });
    W.burst({ t: tBoard + 0.3, at: [bBase[0], bBase[1] + 0.1, bBase[2] + 0.5], kind: 'dust', n: 6, r: 1.4, isl: isl.name });
    S.sfx('glance', tHigh + 0.35, { pitch: 5, gain: 0.25 });
    S.sfx('bub', q(L[0].t0 + 0.05, 4), { note: 'G5', gain: 0.22 });
    S.sfx('glint', tSearch + 0.18, { gain: 0.25 });
    S.sfx('swish', tOut, { gain: 0.4, pitch: -2 });
    W.cam.punch(tOut, 0.008, 0.1);
  },
});
