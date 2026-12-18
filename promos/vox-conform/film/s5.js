// s5.js — line 5 of vox-conform (builder B: lines 5-8 + the loop). Shared E engine (promos/studio/engine/e, API.md); film props: props.js
// (W.barSet, W.draw.bar / blossom / check / sweat, W.nodK / nodSt). Helpers used by s5-s8 only: window.VCB below.
// ところが、正しい答えを言う味方が一人いるだけで、合わせる人は大きく減りました。
//   A (whip, 0.3 s outExpo) -> the scale island = the lab again: the Asch bars on their plinth at the back, a row of 7 stools in front:
//   5 サクラ pegs (blossom badges) with 「A」 paddles held high, the hero (double) hunched with a half-raised 「A」 and a sweat drop, the
//   ally sitting at the end. ところが: everything freezes grey (freeze_hit; the music tape-stops on the same 16th via FILM.music).
//   正しい (music resume): colour floods back, the ally springs up onto his stool with a green 「C」 flag; 味方: the flag is up, a 「味方」
//   pill, the C bar on the plinth turns green and glints. 一人: the hero turns to him; いるだけで: he straightens (hop), the sweat poofs,
//   his paddle flips A -> C. 合わせる: the camera swings right to a big 「合わせる人」 meter that rises, needle trembling in the red;
//   大きく: the needle SLAMS down to green (scale_slam, chord hit, shake); 減りました: it bounces and settles, sparkles.
// Facts on screen: none (letters A/B/C are decoration). Times only from S.L / S.kw, snapped with S.q.

// ---------------------------------------------------------------------------------------------- helpers shared by s5-s8 (builder B)
window.VCB = function (W) {
  const { E, clamp, lerp, seg, P, TAU, PAL } = W, H = W.hex, I = W.ISO;
  const V = {};
  V.add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  V.mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  V.kick = (u, tau = 0.25, w = 15) => u <= 0 ? 0 : Math.exp(-u / tau) * Math.sin(w * u);
  V.spring = (u, tau = 0.13, w = 21) => u <= 0 ? 0 : 1 - Math.exp(-u / tau) * Math.cos(w * u);
  V.BAR = H('#5B6CFF'); V.REF = H('#3B3F8F'); V.GOOD = H('#2FC79B');   // props.js barSet colours (bars / reference) + the "correct" green
  V.navy = () => W.rgb(PAL.navy, 1, 1);
  // a hand held overhead (paddle / flag / raised hand): blend k from the resting hand; sd 1 = right, -1 = left
  V.handUp = (st, peg, sd, k, hi = 0.16, out = 0.4) => { const dm = W.pegDims(st, peg), s = dm.s;
    return V.mix3(W.restHand(st, peg, sd), W.local(st, sd * out * s, dm.head - st.y + hi * s, 0.12 * s), clamp(k)); };
  // a hand at an explicit spot in the peg's frame (side, up from the feet, forward), blended from rest
  V.handAt = (st, peg, sd, k, side, up, fwd) => V.mix3(W.restHand(st, peg, sd), W.local(st, side, up, fwd), clamp(k));
  // screen point of a peg's head top (+ extra world height), following lean
  V.headTop = (st, peg, extra = 0) => { const dm = W.pegDims(st, peg), ln = st.lean || [0, 0]; return [st.x + ln[0], dm.head + dm.rh + extra, st.z + ln[1]]; };
  // round answer paddle on a stick: hand = world point; o {s, text, text2, flip (0..1 turns it over to text2), k (scale), wrong/right colours}
  V.paddle = (g, hand, o = {}) => {
    const s = o.s || 1, k = o.k ?? 1; if (k < 0.02) return;
    const top = [hand[0], hand[1] + 0.48 * s * k, hand[2]], a = P(...hand), b = P(...top); if (a[2] < 0.5 || b[2] < 0.5) return;
    I.toonCapsule(g, a, b, 0.032 * s * a[3], H('#C48A64'), 1);
    const fl = clamp(o.flip || 0), sx = Math.max(0.06, Math.abs(Math.cos(fl * Math.PI))), back = fl >= 0.5, r = 0.3 * s * k * b[3]; if (r < 1) return;
    g.save(); g.translate(b[0], b[1] - r * 0.78); g.scale(sx, 1);
    g.beginPath(); g.arc(0, r * 0.1, r * 1.08, 0, TAU); g.fillStyle = 'rgba(35,35,74,0.25)'; g.fill();
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = back ? '#E6FFF4' : '#FFFFFF'; g.fill();
    g.lineWidth = r * 0.22; g.strokeStyle = back ? '#2FC79B' : '#FF5A5F'; g.stroke();
    g.beginPath(); g.arc(0, 0, r * 1.11, 0, TAU); g.lineWidth = Math.max(1.5, r * 0.08); g.strokeStyle = V.navy(); g.stroke();
    g.fillStyle = V.navy(); g.font = `900 ${Math.round(r * 1.2)}px "M PLUS Rounded 1c"`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(back ? (o.text2 || 'C') : (o.text || 'A'), 0, r * 0.07);
    g.restore();
  };
  // blossom badge on a peg's chest (screen-facing; only when the chest faces the camera)
  V.badge = (g, st, peg, k = 1) => {
    if (k < 0.02 || !W.draw.blossom) return;
    const dm = W.pegDims(st, peg), y = st.yaw || 0, fv = [Math.sin(y), 0, Math.cos(y)], pt = W.local(st, -0.14 * dm.s, dm.chest - st.y + 0.02 * dm.s, dm.r * 0.97);
    if (!I.facing(fv, pt)) return; const p = P(...pt); if (p[2] < 0.5) return;
    W.draw.blossom(g, p[0], p[1], 0.13 * dm.s * p[3] * k, { rot: 0.3 });
  };
  // big "going along" meter: a cream dial in a white housing on a lilac pedestal. base = floor point, yaw (deg) = the side the dial faces.
  // o {s, val (0..1, 1 = full red), rise (0..1 pop), label, lamp: '#hex' | null}
  V.meter = (g, base, yaw, o = {}) => {
    const s = (o.s || 1), k = clamp(o.rise ?? 1); if (k < 0.01) return;
    const fr = W.frameOf(base, yaw), sk = s * E.outBack(k, 1.6), PH = 0.75 * sk, HW = 3.0 * sk, HH = 2.05 * sk, HD = 0.5 * sk;
    W.draw.box(g, base, { sx: 1.2 * sk, sy: PH, sz: 0.8 * sk, yaw, col: H('#A68BFF'), top: H('#C9B8FF') });
    const hb = fr.at(0, 0, PH);
    W.draw.box(g, hb, { sx: HW, sy: HH, sz: HD, yaw, col: H('#FFFFFF'), top: H('#FFFFFF'), side: H('#E4E0FF') });
    const fc = fr.at(0, HD / 2, PH + HH / 2);
    if (I.facing(fr.F, fc)) {
      const tl = P(...fr.at(-HW / 2, HD / 2 + 0.004, PH + HH)), tr = P(...fr.at(HW / 2, HD / 2 + 0.004, PH + HH)), bl = P(...fr.at(-HW / 2, HD / 2 + 0.004, PH));
      g.save(); W.faceT(g, tl, tr, bl, 300, 205);
      g.fillStyle = W.rgb(PAL.cream, 1, 1); g.beginPath(); g.roundRect(12, 12, 276, 181, 26); g.fill(); g.lineWidth = 6; g.strokeStyle = V.navy(); g.stroke();
      const cx = 150, cy = 130, R0 = 98, N = 30;
      for (let i = 0; i < N; i++) { const a0 = Math.PI * (1 + i / N), a1 = Math.PI * (1 + (i + 1) / N);
        g.beginPath(); g.arc(cx, cy, R0, a0, a1 + 0.012); g.lineWidth = 30; g.strokeStyle = W.rgb(W.strengthCol(i / (N - 1)), 1, 1); g.stroke(); }
      g.lineWidth = 3; g.strokeStyle = V.navy();
      g.beginPath(); g.arc(cx, cy, R0 + 16, Math.PI, TAU); g.stroke(); g.beginPath(); g.arc(cx, cy, R0 - 16, Math.PI, TAU); g.stroke();
      for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 + i / 10); g.beginPath(); g.moveTo(cx + Math.cos(a) * (R0 - 16), cy + Math.sin(a) * (R0 - 16)); g.lineTo(cx + Math.cos(a) * (R0 - (i % 5 ? 26 : 34)), cy + Math.sin(a) * (R0 - (i % 5 ? 26 : 34))); g.stroke(); }
      const na = Math.PI * (1 + clamp(o.val ?? 0.5, -0.04, 1.04));
      g.lineCap = 'round'; g.lineWidth = 13; g.strokeStyle = 'rgba(35,35,74,0.25)'; g.beginPath(); g.moveTo(cx + 3, cy + 5); g.lineTo(cx + 3 + Math.cos(na) * 96, cy + 5 + Math.sin(na) * 96); g.stroke();
      g.lineWidth = 11; g.strokeStyle = V.navy(); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(na) * 96, cy + Math.sin(na) * 96); g.stroke();
      g.beginPath(); g.arc(cx, cy, 17, 0, TAU); g.fillStyle = '#FF5A5F'; g.fill(); g.lineWidth = 4; g.strokeStyle = V.navy(); g.stroke();
      if (o.label) { g.font = '900 30px "Zen Maru Gothic"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = V.navy(); g.fillText(o.label, cx, 176); }
      g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
    }
    if (o.lamp) { const lp = fr.at(0, 0, PH + HH + 0.2 * sk), pl = P(...lp); I.toonSphere(g, pl, 0.24 * sk * pl[3], H(o.lamp), 1); if (o.glow > 0.02) W.glowAt(g, pl, 1.1 * sk * pl[3], o.glowCol || '255,90,95', o.glow); }
  };
  // darkness over the frame with a soft hole (theatre spotlight): screen point c, radii in px, alpha a
  V.dark = (g, c, r0, r1, a, col = '24,20,62') => {
    if (a < 0.01) return;
    const rg = g.createRadialGradient(c[0], c[1], Math.max(1, r0), c[0], c[1], Math.max(r0 + 2, r1));
    rg.addColorStop(0, `rgba(${col},0)`); rg.addColorStop(1, `rgba(${col},${Math.min(0.92, a).toFixed(3)})`);
    g.fillStyle = rg; g.fillRect(0, 0, 1080, 1920);
  };
  // extruded word like W.text3d, plus a per-frame modifier mod(t) -> {sc, dy, sat, roll, yaw, face}
  V.word = (o) => W.add({ a: o.a - 0.02, b: o.b, isl: o.isl, at: o.at, draw: (g, t) => {
    const u = t - o.a; if (u < 0) return; let sc = 1, dy = 0;
    if ((o.rise || 'up') === 'up') dy = -o.h * 1.2 * (1 - E.outElastic(u / 0.6, 0.42)); else sc = E.outBack(u / 0.28, 2.4);
    if (t > o.b - 0.22) sc *= 1 - E.inBack(clamp((t - (o.b - 0.22)) / 0.2), 1.4);
    const wob = 0.25 * Math.exp(-u / 0.35) * Math.sin(u * 16), m = o.mod ? o.mod(t) : {}; sc *= m.sc ?? 1; if (sc < 0.01) return;
    W.draw.extrude(g, o.text, [o.at[0], o.at[1] + dy + (m.dy || 0), o.at[2]], Object.assign({}, o, { h: o.h * sc, yaw: (o.yaw || 0) + wob * 40 + (m.yaw || 0),
      roll: (o.roll || 0) + wob * 20 + (m.roll || 0), sat: m.sat ?? 1, face: m.face || o.face })); } });
  return V;
};

window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's5', lines: [5],
  build(S, W) {
    const w = W.win(5), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W, H = W.hex, V = window.VCB(W);
    const isl = W.ISL[w.isl], YR = isl.yaw * Math.PI / 180, Y = isl.y;
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);
    const kq = (word, fb, d = 4) => q(W.kwOr(i, word, fb), d);

    // ---------------------------------------------------------------- beats
    const t5 = q(L[i].t0, 4);                                         // ところが: freeze (grey)
    const tRes = Math.max(t5 + B, kq('正しい', t5 + 0.8, 2));          // colour back (= music resume, FILM.music: word 正しい, div 2)
    const tUp = Math.max(tRes, kq('正しい', tRes + 0.1));              // the ally springs up with his flag
    const tMik = Math.max(tUp + B, kq('味方', tUp + 0.9));             // 味方: the flag is up, pill, C turns green
    const tOne = Math.max(tMik + B / 4, kq('一人', tMik + 0.4));       // 一人: the hero looks at him
    const tStr = Math.max(tOne + B / 4, kq('いる', tOne + 0.25));      // いるだけで: he straightens, paddle flips to C
    const tAw = Math.max(tStr + B, kq('合わせる', tStr + 1.0));        // 合わせる: the meter rises, needle in the red
    const tBig = Math.max(tAw + B, kq('大きく', tAw + 0.6));           // 大きく: the needle slams down
    const tHer = Math.max(tBig + B / 4, kq('減り', tBig + 0.25));      // 減りました: bounce + sparkles
    const OUT = Z + 0.6;
    const tw = t => (t > t5 && t < tRes ? t5 : t);                    // frozen time for idle motion

    // ---------------------------------------------------------------- the bars at the back (props.js W.barSet: C matches the reference)
    const goodK = t => E.outCubic(seg(t, tMik, tMik + 0.25));
    const bars = W.barSet({ at: at(-0.9, -3.6, 0), yaw: isl.yaw, a: A - 0.1, b: OUT, isl: w.isl, s: 1.3, rise: [A - 0.06, A - 0.04, A - 0.02, A],
      col: (k, t) => (k === 3 && t > tMik ? W.lerpC(V.BAR, V.GOOD, goodK(t)) : null) });
    W.add({ a: tMik - 0.02, b: OUT, layer: 'front', draw: (g, t) => {
      const p = P(...bars.top(3, t)); if (p[2] < 0.5) return;
      W.glowAt(g, [p[0], p[1] + 0.5 * p[3]], 1.4 * p[3], '120,255,200', 0.55 * goodK(t) + 0.3 * pulse(t, tMik, 0.3));
      if (t < tMik + 0.6) W.draw.sparkle(g, p[0], p[1] - 0.15 * p[3], 0.45 * p[3] * E.outBack(seg(t, tMik, tMik + 0.15), 2) * (1 - seg(t, tMik + 0.3, tMik + 0.6)), 1, '255,255,255');
    } });

    // ---------------------------------------------------------------- the row: 5 サクラ + the hero (double) + the ally, on stools
    const ROWV = 0.9, STH = 0.42, SY = Y + STH;
    const SAK_U = [-4.35, -3.2, -2.05, -0.9, 0.25], HU = 1.55, AU = 2.85;
    const SAK_COL = ['#5CC8FF', '#A68BFF', '#7FD6C2', '#8FA8FF', '#B79CFF'].map(H);
    const sak = SAK_U.map((u, k) => ({ k, u, base: at(u, ROWV, 0), peg: W.peg({ s: 0.92, body: SAK_COL[k] }) }));
    const HP = W.hero.peg, HS = 1.3;
    const ALLY = W.peg({ s: 0.95, body: H('#FFC93C'), skin: H('#F7C9A3'), hair: H('#5A3E2B'), style: 2, ph: 0.7 });
    const hBase = at(HU, ROWV, 0), aBase = at(AU, ROWV, 0);
    for (const u of SAK_U.concat([HU, AU])) { const p = at(u, ROWV, 0);
      W.add({ a: A - 0.1, b: OUT, isl: w.isl, at: [p[0], p[1] + 0.25, p[2]], ground: g => W.shadow(g, p[0], p[1], p[2], 0.4, 0.18),
        draw: g => W.draw.stool(g, p, { r: 0.34, h: STH, col: u === AU ? H('#FFD978') : H('#FFB47A') }) }); }
    const pump = t => { if (t < tRes || t > tAw) return 0; const ph = ((t - tRes) / B) % 1; return Math.pow(1 - ph, 3); };   // paddles pumped on the beat
    sak.forEach(m => {
      W.person(m.peg, t => {
        const tt = tw(t), st = { x: m.base[0], y: SY + 0.02 * Math.sin(W.lp(tt, 1.3) + m.k), z: m.base[2], floorY: SY, yaw: YR, s: 0.92, q: 0.95,
          eyes: 'dot', mouth: 'grin', look: 0.04 };
        if (t > tMik && t < tBig) { const kk = E.inOutSine(seg(t, tMik + m.k * 0.03, tMik + 0.25 + m.k * 0.03)); st.yaw = YR + 0.5 * kk; st.eyes = 'wide'; st.mouth = 'o'; }
        if (t >= tBig) { st.eyes = 'dot'; st.mouth = 'flat'; st.yaw = YR + 0.5 * (1 - E.inOutSine(seg(t, tBig, tBig + 0.3))); }
        const hand = V.handUp(st, m.peg, 1, 1, 0.12 + 0.12 * pump(t));
        st.hands = [null, hand];
        st.over = g => { V.badge(g, st, m.peg); V.paddle(g, hand, { s: 0.92, text: 'A' }); };
        return st;
      }, { a: A - 0.1, b: OUT, isl: w.isl });
    });
    // the hero's double: hunched with a half-raised A -> turns to the ally -> straightens, paddle flips to C
    W.person(HP, t => {
      const tt = tw(t), st = { x: hBase[0], y: SY + 0.02 * Math.sin(W.lp(tt, 1.1)), z: hBase[2], floorY: SY, yaw: YR, s: HS, eyes: 'sad', mouth: 'wavy', eyeDrop: 0.1 };
      const up = E.outCubic(seg(t, tStr, tStr + 0.18)), turn = E.inOutSine(seg(t, tOne, tOne + 0.22)) * (1 - E.inOutSine(seg(t, tStr + 0.35, tStr + 0.7)));
      st.q = lerp(0.9, 1, up) + 0.07 * V.kick(t - tStr, 0.18, 18); st.look = lerp(-0.14, 0.05, up);
      st.lean = [Math.sin(YR) * 0.08 * (1 - up), Math.cos(YR) * 0.08 * (1 - up)];
      st.y += hop(t - tStr, 0.32, 0.32);
      st.yaw = YR + 0.6 * turn;
      if (t >= tOne) { st.eyes = 'wide'; st.mouth = 'o'; }
      if (t >= tStr + 0.1) { st.eyes = 'happy'; st.mouth = 'grin'; }
      const hand = V.mix3(V.handAt(st, HP, 1, 1, 0.5 * HS, 0.95 * HS, 0.25 * HS), V.handUp(st, HP, 1, 1, 0.14), up);
      st.hands = [null, hand];
      const flip = seg(t, tStr + 0.04, tStr + 0.3);
      st.over = g => {
        V.paddle(g, hand, { s: 0.95, text: 'A', text2: 'C', flip });
        const sw = 1 - seg(t, tStr, tStr + 0.1);
        if (sw > 0.02) { const dm = W.pegDims(st, HP), slide = 0.22 * E.inQuad(((tw(t) - A) % 1.3) / 1.3);
          const p = P(...W.local(st, -dm.rh * 1.02, dm.head - st.y + dm.rh * 0.25 - slide, dm.rh * 0.35)); if (p[2] > 0.5) W.draw.sweat(g, p[0], p[1], 0.07 * HS * p[3], { a: sw }); }
      };
      return st;
    }, { a: A - 0.1, b: OUT, isl: w.isl });
    W.burst({ t: tStr + 0.02, at: at(HU - 0.45, ROWV, 2.0), kind: 'poof', n: 6, r: 0.4, isl: w.isl });
    // the ally: sits -> springs up onto his stool with the C flag -> glows
    const FL = { h: 2.1, w: 1.15, ch: 0.78 };
    const flagRise = t => E.outCubic(seg(t, tUp + 0.12, tMik + 0.05));
    W.person(ALLY, t => {
      const tt = tw(t), st = { x: aBase[0], y: SY + 0.02 * Math.sin(W.lp(tt, 1.2) + 1), z: aBase[2], floorY: SY, yaw: YR, s: 0.95, eyes: 'dot', mouth: 'flat', look: -0.08, eyeDrop: 0.05 };
      const up = E.outCubic(seg(t, tUp, tUp + 0.16));
      st.q = lerp(0.9, 1.04, up) + 0.09 * V.kick(t - tUp, 0.16, 20); st.y += hop(t - tUp, 0.34, 0.55) + 0.08 * up;
      if (t >= tUp) { st.eyes = 'dot'; st.mouth = 'o'; st.look = 0.06; }
      if (t >= tMik) { st.eyes = 'happy'; st.mouth = 'grin'; st.glow = 0.45 * E.outCubic(seg(t, tMik, tMik + 0.3)) + 0.3 * pulse(t, tMik, 0.35); }
      const hand = V.handUp(st, ALLY, 1, up, 0.05, 0.36);
      st.hands = [null, hand];
      st.over = g => { if (up > 0.01) W.draw.flag(g, [hand[0], hand[1] - 0.55 * up, hand[2]], { h: FL.h * up, w: FL.w, ch: FL.ch, col: H('#9AF0C8'), text: 'C', t, yaw: isl.yaw, wave: 1, rise: flagRise(t) }); };
      return st;
    }, { a: A - 0.1, b: OUT, isl: w.isl });
    W.burst({ t: tUp + 0.02, at: aBase, kind: 'dust', n: 1, r: 0.9, isl: w.isl });
    W.burst({ t: tMik + 0.02, at: at(AU + 0.6, ROWV, 3.1), kind: 'sparkle', n: 14, r: 1.4, isl: w.isl });
    W.beats.say('味方', { a: tMik, b: Z - 0.05, at: t => at(AU + 1.05, ROWV, 1.75 + 0.04 * Math.sin(t * 4)), style: 'pill', size: 58, dx: 40, sound: 'tuned_pop' });

    // ---------------------------------------------------------------- the 「合わせる人」 meter: rises on 合わせる, slams to green on 大きく
    const MB = at(5.75, -1.2, 0), MYAW = isl.yaw + 6;
    const mVal = t => {
      if (t < tBig) return 0.88 + 0.025 * Math.sin(t * 41) * seg(t, tAw + 0.2, tAw + 0.3) + 0.03 * Math.sin(t * 23) * seg(t, tAw + 0.3, tBig);
      return lerp(0.88, 0.14, E.outBack(seg(t, tBig, tBig + 0.2), 1.25)) + 0.06 * V.kick(t - tHer, 0.18, 22);
    };
    W.add({ a: tAw - 0.05, b: OUT, isl: w.isl, at: [MB[0], MB[1] + 1.6, MB[2]], ground: (g, t) => W.shadow(g, MB[0], MB[1], MB[2], 1.3 * seg(t, tAw, tAw + 0.2), 0.2),
      draw: (g, t) => { const big = t >= tBig;
        V.meter(g, MB, MYAW, { s: 1.0, rise: seg(t, tAw, tAw + 0.32), val: mVal(t), label: '合わせる人', lamp: big ? '#2FD9A0' : '#FF5A5F',
          glow: big ? 0.5 * pulse(t, tBig, 0.4) + 0.25 : 0.3 + 0.25 * Math.sin(t * 14), glowCol: big ? '90,240,180' : '255,90,95' }); } });
    W.burst({ t: tAw, at: MB, kind: 'dust', n: 1, r: 1.6, isl: w.isl });
    W.burst({ t: tBig + 0.03, at: V.add3(MB, [0, 1, 0], 2.0), kind: 'stars', n: 12, r: 2.0, col: ['#2FD9A0', '#FFD23F', '#FFFFFF'], isl: w.isl });
    W.burst({ t: tHer + 0.05, at: V.add3(MB, [0, 1, 0], 2.4), kind: 'sparkle', n: 14, r: 2.2, isl: w.isl });

    // ---------------------------------------------------------------- camera
    W.cam.key(A, W.cam.frame(isl, { u: -0.8, v: -1.3, h: 1.5, dyaw: -5, pitch: 23, d: 15.5 }), 0.3, 'outExpo');
    W.beats.freeze(t5, tRes, { sat: 0.14, stop: false, fade: 0.08, outFade: 0.28 });          // FILM.music emits the stop on the same 16th
    W.cam.key(tRes, W.cam.frame(isl, { u: 2.0, v: 0.5, h: 1.75, dyaw: -17, pitch: 12, d: 9.6 }), 0.7, 'inOutCubic');
    W.cam.orbit(tRes + 0.7, tAw - 0.05, 4, 0.3);
    W.cam.punch(tMik, 0.02, 0.1); W.cam.punch(tStr, 0.015, 0.1);
    W.cam.key(tAw, W.cam.frame(isl, { u: 4.1, v: -0.2, h: 1.9, dyaw: 9, pitch: 12, d: 11.6 }), 0.5, 'inOutCubic');
    W.cam.orbit(tAw + 0.5, Z - 0.05, 5, 0.3);
    W.beats.hit(tBig, 2.6);

    // ---------------------------------------------------------------- sound (every hit on its frame)
    S.sfx('whoosh', A, { dur: 0.32, pitch: 1, sub: true, gain: 1.0 });
    S.sfx('glow', tRes, { gain: 0.45 });                                                     // colour comes back
    S.sfx('boing', tUp, { gain: 0.5 }); S.sfx('flag_rise', tUp + 0.1, { gain: 0.85 });
    S.sfx('sparkle', tMik, { gain: 0.55, pan: -0.2 }); S.sfx('glint', tMik + B / 4, { gain: 0.5, pan: -0.3 });
    S.sfx('glance', tOne, { pitch: 3, gain: 0.5, pan: 0.2 });
    S.sfx('boing', tStr, { gain: 0.35 }); S.sfx('flip_tag', tStr + 0.04, { gain: 0.75 }); S.sfx('coin_poof', tStr + 0.02, { gain: 0.3 });
    S.sfx('wall_rise', tAw - 0.02, { gain: 0.6, pan: 0.35 });
    S.sfx('spin_up', tAw + 0.25, { gain: 0.5, pan: 0.35 });
    S.sfx('scale_slam', tBig, { gain: 0.23, pan: 0.3 }); S.sfx('impact_boom', tBig, { gain: 0.13 }); S.cue('hit', tBig, { vel: 0.9 });
    S.sfx('coin_bounce', tHer, { pitch: -3, gain: 0.22, pan: 0.3 }); S.sfx('sparkle', tHer + 0.05, { gain: 0.5, pan: 0.3 });
  },
});
