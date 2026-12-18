// s2.js — line 2 of vox-handsome (class island). 「大学生に顔写真だけを見せて、その人の性格や将来を想像してもらう実験がありました。」
// Whip to the class: 20 students pop in at their desks (大学生); a big photo card (the good-looking face of L1) spins down onto an easel
// board on 顔写真 and gets a sheen; the students turn to look at it; on 性格や将来 they put a hand to the chin; on 想像 every student raises
// a guess sign (heart / ring / briefcase / star / smile / house), one per 1/8 beat; on 実験 the camera pulls back over the whole class.
// Rules: API.md §Scene rules.
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's2', lines: [2],
  build(S, W) {
    const w = W.win(2), { A, Z, i } = w, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W;
    const D2R = Math.PI / 180, isl = W.ISL.class, Y0 = isl.y, at = (u, v, h = 0) => W.loc(isl, u, v, h);

    // ---- times
    const tPop0 = q(W.kwOr(i, '大学生', A + 0.25), 4);
    const tPhoto = Math.max(tPop0 + B, q(W.kwOr(i, '顔写真', tPop0 + 0.5), 4));
    const tLand = tPhoto + 3 * B / 4;                                     // the card lands on the board
    const tLook = tLand + B / 4;                                          // students turn to it
    const tThink = q(W.kwOr(i, '性格', w.t0 + 2.5), 4);                  // hand to the chin
    const tImg = Math.max(tThink + B / 2, q(W.kwOr(i, '想像', tThink + 0.6), 4));   // signs up, one per 1/8 beat
    const tExp = q(W.kwOr(i, '実験', tImg + 0.8), 4);

    // ---- the easel board (front-left of the class, turned toward the camera and the students)
    const BYAW = isl.yaw + 30, bfr = W.frameOf(at(-5.0, 2.9, 0), BYAW), bc = bfr.at(0, 0, 1.95);
    const boardIn = t => E.outBack(seg(t, A - 0.1, A + 0.3), 1.6);
    W.add({ a: A - 0.1, b: Z + 0.6, isl: 'class', at: bfr.at(0, 0, 1.4),
      ground: (g, t) => W.shadow(g, ...bfr.at(0, -0.2, 0), 1.5 * boardIn(t), 0.18),
      draw: (g, t) => { const k = boardIn(t); if (k < 0.01) return;
        for (const u of [-0.95, 0.95]) { const a0 = P(...bfr.at(u * k, 0.05, 0)), a1 = P(...bfr.at(u * k, 0.05, 1.0 * k)); ISO_cap(g, a0, a1, 0.07, W.hex('#8E5733')); }
        W.draw.box(g, bfr.at(0, 0, 0.88 * k), { sx: 2.75 * k, sy: 2.15 * k, sz: 0.14, yaw: BYAW, col: W.hex('#C98B5E') });
        W.draw.box(g, bfr.at(0, 0.02, 1.0 * k), { sx: 2.45 * k, sy: 1.9 * k, sz: 0.14, yaw: BYAW, col: W.hex('#FFE9C9'), light: 1.25 }); } });
    function ISO_cap(g, a0, a1, r, col) { W.ISO.toonCapsule(g, a0, a1, r * a0[3], col, 1); }

    // ---- the photo card: spins down onto the board, a sheen sweeps across it, a pin holds it
    const cardAt = t => { const u = seg(t, tPhoto, tLand); const c = bfr.at(0, 0.14, 1.95); return [c[0], c[1] + 2.6 * (1 - E.outCubic(u)), c[2]]; };
    W.add({ a: tPhoto - 0.05, b: Z + 0.6, isl: 'class', at: t => cardAt(t),
      draw: (g, t) => { if (t < tPhoto) return; const u = seg(t, tPhoto, tLand), sq = 1 + 0.1 * pulse(t, tLand, 0.08);
        W.draw.portrait(g, cardAt(t), { kind: 'good', w: 1.42 * sq, h: 1.72 / sq, yaw: BYAW, flip: 540 * (1 - E.outCubic(u)), roll: 8 * (1 - u) - 3, polaroid: true, frame: '#FFFFFF', t,
          sheen: seg(t, tLand + 0.15, tLand + 0.75) });
        if (t >= tLand) { const pin = P(...W.frameOf(cardAt(t), BYAW).at(0, 0.12, 0.78)); W.ISO.toonSphere(g, pin, 0.09 * pin[3] * E.outBack(seg(t, tLand, tLand + 0.15), 2.5), W.hex('#FF4F5E'), 1); } } });
    W.burst({ t: tLand, at: bfr.at(0, 0.3, 1.95), kind: 'sparkle', n: 12, r: 1.4, isl: 'class' });

    // ---- students at the desks
    const seats = isl.seats, ICONS = ['heart', 'ring', 'case', 'star', 'smile', 'house'], RIMS = ['#FF5A5F', '#5CC8FF', '#2FC79B', '#A68BFF', '#FFB13D', '#FF8CC6'];
    const order = seats.slice().sort((a, b) => (a.col - b.col) || (b.row - a.row));       // signs ripple left -> right, front first
    const studs = seats.map((st, k) => ({ seat: st, k, peg: W.peg({ s: 0.8 }), tPop: tPop0 + st.row * B / 8 + st.col * B / 32, ph: (k * 0.37) % 1, icon: ICONS[(k * 5 + st.row) % ICONS.length], rim: RIMS[(k * 7 + 3) % RIMS.length] }));
    order.forEach((st, n) => { const s = studs[st.i]; s.tSign = tImg + n * B / 8; s.n = n; });
    const lookYaw = s => Math.atan2(bc[0] - s.seat.p[0], bc[2] - s.seat.p[2]);
    function studentState(s, t) {
      const u = t - s.tPop; if (u < 0) return null;
      const seat = s.seat, base = seat.yaw * D2R;
      const st = { x: seat.p[0], y: Y0 + hop(u, 0.28, 0.45) + 0.025 * Math.sin(W.lp(t, 1.2) + s.ph * 6.28), z: seat.p[2], floorY: Y0, yaw: base,
        s: 0.8 * Math.max(0.001, E.outElastic(u / 0.5, 0.4)), q: u < 0.1 ? 1 + 0.4 * (1 - u / 0.1) : 1, eyes: 'dot', mouth: 'smile' };
      const kl = E.outBack(seg(t, tLook + s.seat.col * 0.02, tLook + s.seat.col * 0.02 + 0.22), 1.6);
      if (kl > 0) { st.yaw = lerp(base, base + W.wrap180((lookYaw(s) - base) / D2R) * D2R * 0.75, kl); if (t < tLook + 0.6) st.eyes = 'wide'; st.mouth = t < tLook + 0.6 ? 'o' : 'smile'; }
      if (t >= tThink && t < s.tSign) {   // hand to the chin, thinking
        const kt = E.outCubic(seg(t, tThink + s.k % 4 * 0.03, tThink + s.k % 4 * 0.03 + 0.2)), r = W.restHand(st, s.peg, 1), c = W.local(st, 0.12, 0.95, 0.26);
        st.hands = [null, [lerp(r[0], c[0], kt), lerp(r[1], c[1], kt), lerp(r[2], c[2], kt)]]; st.look = 0.12 * kt; st.mouth = 'flat'; }
      if (t >= s.tSign) {                 // the guess sign goes up
        const ks = E.outBack(seg(t, s.tSign, s.tSign + 0.18), 1.8), r = W.restHand(st, s.peg, 1), c = W.local(st, 0.32, 1.22, 0.12);
        st.hands = [null, [lerp(r[0], c[0], ks), lerp(r[1], c[1], ks), lerp(r[2], c[2], ks)]]; st.y += hop(t - s.tSign, 0.24, 0.22);
        st.eyes = 'happy'; st.mouth = 'grin';
        const hand = st.hands[1], tilt = 0.12 * Math.sin(W.lp(t, 0.9) + s.ph * 6.28) + 0.25 * Math.sin((t - s.tSign) * 18) * Math.exp(-(t - s.tSign) / 0.15);
        st.over = g => W.draw.sign(g, hand, { k: ks, icon: s.icon, col: s.rim, s: 0.66, tilt }); }
      return st;
    }
    for (const s of studs) W.person(s.peg, t => studentState(s, t), { a: A - 0.1, b: Z + 0.6, isl: 'class' });
    // 性格 / 将来: '？' over four front-row students (gone when the signs go up)
    const tFut = Math.max(tThink + B / 4, q(W.kwOr(i, '将来', tThink + 0.25), 4));
    [[0, tThink], [3, tThink + B / 8], [1, tFut], [4, tFut + B / 8]].forEach(([col, ta], j) => { const s = studs.find(x => x.seat.row === 0 && x.seat.col === col);
      W.beats.bubble({ a: ta, b: tImg - 0.02, kind: '？', r: 0.26, at: t => { const st = studentState(s, t) || { x: s.seat.p[0], y: Y0, z: s.seat.p[2] }; return [st.x + 0.15, st.y + 1.55, st.z]; }, sound: j % 2 ? 'bub' : 'question_ping' }); });
    W.burst({ t: tPop0 + B / 2, at: W.loc(isl, 0, -5.7, 5.2), kind: 'stars', n: 7, r: 1.6, col: ['#FFD23F', '#FF8CC6', '#5CC8FF'], isl: 'class' });

    // ---- camera
    W.cam.key(A, W.cam.frame(isl, { dyaw: 22, pitch: 29, d: 19.5, h: 0.6, u: -0.8 }), 0.6, 'inOutCubic');
    W.cam.orbit(A + 0.6, tPhoto - 0.2, 6, 0.3);
    { const c = bfr.at(0, 0.1, 1.75); W.cam.key(tPhoto - 0.12, { tx: c[0], ty: c[1], tz: c[2], d: 8.6, pitch: 11, yaw: BYAW - 8, f: 1750 }, 0.5, 'outCubic'); }
    W.cam.orbit(tPhoto + 0.4, tThink - 0.6, 5, 0.3);
    W.cam.punch(tLand, 0.03, 0.12);
    { const c = at(-1.9, 1.2, 1.2); W.cam.key(tThink - 0.6, { tx: c[0], ty: c[1], tz: c[2], d: 15.5, pitch: 23, yaw: isl.yaw + 14 }, 0.75, 'inOutSine'); }
    W.cam.orbit(tThink + 0.2, Z - 0.05, 7, 0.3);
    for (const s of studs) W.cam.punch(s.tSign, 0.004, 0.06);
    { const c = at(-1.2, 0.6, 1.0); W.cam.key(tExp - 0.1, { tx: c[0], ty: c[1], tz: c[2], d: 19, pitch: 30 }, 0.7, 'inOutSine'); }

    // ---- sound
    S.sfx('whoosh', A, { dur: 0.6, pitch: 1, sub: true, gain: 0.9 });
    const POP = ['G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'A6', 'B6'];
    for (const s of studs) S.sfx('bub', s.tPop, { note: POP[Math.min(7, s.seat.row + (s.seat.col >> 1))], gain: 0.34, pan: (s.seat.col - 2) * 0.18 });
    S.sfx('app_ping', tPop0 + B / 2, { gain: 0.5 });
    S.sfx('freeze_shutter', tPhoto, { gain: 0.8, pan: -0.3 }); S.sfx('lift', tPhoto, { gain: 0.6, pan: -0.3 });
    for (let k = 1; k <= 4; k++) S.sfx('card_flip_tick', tPhoto + k * B / 8, { pitch: k * 2, gain: 0.7, pan: -0.3 });
    S.sfx('stamp', tLand, { gain: 0.75, pan: -0.3 }); W.beats.hit(tLand, 1.4);
    S.sfx('glint', tLand + 0.25, { gain: 0.6, pan: -0.3 }); S.sfx('sparkle', tLand + 0.05, { gain: 0.45, pan: -0.3 });
    S.sfx('glance', tLook, { pitch: 2, gain: 0.5, pan: 0.2 }); S.sfx('glance', tLook + 0.06, { pitch: 5, gain: 0.45, pan: -0.2 });
    const SC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
    for (const s of studs) S.sfx('sel', s.tSign, { pitch: SC[s.n % SC.length], gain: 0.5, pan: clamp(s.seat.u / 5, -0.6, 0.6) });
    const tLast = tImg + (studs.length - 1) * B / 8;
    S.sfx('sparkle', tLast + B / 8, { gain: 0.5 });
    S.sfx('swish', tExp - 0.1, { gain: 0.35, pitch: -1 });
  },
});
