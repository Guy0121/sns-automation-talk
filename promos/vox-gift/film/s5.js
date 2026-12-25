// s5.js — line 5 of vox-gift (style E ミニチュア3D): 「婚約指輪でも同じ。高いほど喜ばれると思っていたのは、贈った男性のほうだけ。」
// Stage island. 婚約指輪: a toy ring box flips open and a ring with a comically giant gem springs out. 同じ: poof, the gem is small again and two thought
// bubbles pop up: his (one small heart) and hers (two hearts). 高いほど…: the gem grows in three thunks and HIS hearts multiply with it; HERS stay
// exactly the same, because she looks at him, not at the gem. 贈った男性: a spotlight on him alone. だけ: he looks from bubble to bubble (！), she hops over,
// a heart rises between the two. Warm, no mocking. The giver = the hero himself (a stand-in with the same peg spec; the real one is hidden).
// Shared helpers of s5-s8 live on window.GIFTB (this file loads first of the four).
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.GIFTB = window.GIFTB || (() => {
  const K = {}, TAU = Math.PI * 2;
  K.kick = (u, tau = 0.25, w = 15) => u <= 0 ? 0 : Math.exp(-u / tau) * Math.sin(w * u);                // decaying wiggle
  K.mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  K.face = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);                                   // peg yaw (rad) from -> to
  K.aim = (a, b, u) => { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * u; };                   // angle mix the short way round
  // value stepping through keys [[t, v], ...] with a toy overshoot
  K.steps = (W, t, keys, dur = 0.24, s = 2.2) => { let v = keys[0][1]; for (let k = 1; k < keys.length; k++) if (t >= keys[k][0]) { const u = W.E.outBack(W.seg(t, keys[k][0], keys[k][0] + dur), s); v = keys[k - 1][1] + (keys[k][1] - keys[k - 1][1]) * u; } return v; };
  // the receiver (same person as in s1: blue, brown bun; hero: true only adds the fringe of the hair)
  K.recv = (W, s) => W.peg({ s, body: W.hex('#5CC8FF'), skin: W.hex('#FFE0C6'), hair: W.hex('#7A4A2A'), style: 2, hero: true, ph: 0.35 });
  // free box: centre-bottom c, unit axes r / u / f, sizes
  K.obox = (W, g, c, r, u, f, sx, sy, sz, col, o = {}) => { const I = W.ISO, fs = W.oboxFaces(c, r, u, f, sx, sy, sz).filter(q => I.facing(q.n, q.c)).sort((a, b) => I.CS(...b.c)[2] - I.CS(...a.c)[2]);
    for (const q of fs) I.poly(g, q.pts, W.rgb(q.k === 1 ? (o.top || col.map(v => Math.min(255, v * 1.06 + 14))) : col, I.shadeOf(q.n) * (o.light || 1), o.sat ?? 1), true); };
  // ring + brilliant-cut gem. c = ring centre, fr = {R, F} (the plane faces F), o {r, gem (radius of the girdle), rot, sat}
  K.ring = (W, g, c, fr, o = {}) => {
    const I = W.ISO, H = W.hex, r = o.r || 0.5, tk = r * 0.2, sat = o.sat ?? 1, N = 34;
    const circ = (rad, off) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU; return W.P(c[0] + fr.R[0] * Math.cos(a) * rad + fr.F[0] * off, c[1] + Math.sin(a) * rad, c[2] + fr.R[2] * Math.cos(a) * rad + fr.F[2] * off); });
    const path = ps => ps.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])), pc = W.P(...c), lw = Math.max(2, 0.03 * pc[3]);
    const band = (off, col) => { g.beginPath(); path(circ(r + tk, off)); g.closePath(); path(circ(r - tk * 0.55, off)); g.closePath(); g.fillStyle = col; g.fill('evenodd'); };
    g.lineJoin = 'round'; g.save();
    for (let k = 0; k <= 5; k++) band(-0.16 * r + 0.32 * r * k / 6, W.rgb(W.PAL.goldDeep, 0.92, sat));
    band(0.16 * r, W.rgb(W.PAL.gold, 1.04, sat));
    g.beginPath(); path(circ(r + tk * 0.35, 0.16 * r).slice(9, 16)); g.lineWidth = lw * 1.5; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,0.85)'; g.stroke(); g.restore();
    const q = o.gem || 0.3, by = c[1] + r + tk + q * 0.5, n = 8, rot = o.rot || 0;
    const V = (rad, y, k) => { const a = rot + (k + 0) / n * TAU; return [c[0] + Math.sin(a) * rad * q, by + y * q, c[2] + Math.cos(a) * rad * q]; };
    // claw collar
    W.draw.cyl(g, [c[0], c[1] + r * 0.98, c[2]], { r: Math.min(0.26, 0.1 + q * 0.2), h: tk * 1.4, n: 10, col: W.PAL.gold, sat });
    const faces = [];
    for (let k = 0; k < n; k++) { faces.push({ p: [V(1, 0, k), V(1, 0, k + 1), V(0.58, 0.42, k + 1), V(0.58, 0.42, k)], c: k % 2 ? '#CFF7FF' : '#F6FEFF', b: 1.05 }); faces.push({ p: [V(0, -0.86, k), V(1, 0, k + 1), V(1, 0, k)], c: ['#7FE0FF', '#A9EDFF', '#62CBF5', '#D8C9FF'][k % 4], b: 1.0 }); }
    faces.push({ p: Array.from({ length: n }, (_, k) => V(0.58, 0.42, k)), c: '#FFFFFF', b: 1.05 });
    const cen = [c[0], by - 0.1 * q, c[2]], pts = [];
    const vis = faces.map(f => { const cc = I.centroid(f.p); let nn = I.norm(I.cross(I.sub(f.p[1], f.p[0]), I.sub(f.p[2], f.p[0]))); if ((cc[0] - cen[0]) * nn[0] + (cc[1] - cen[1]) * nn[1] + (cc[2] - cen[2]) * nn[2] < 0) nn = nn.map(v => -v); return { f, cc, nn }; }).filter(x => I.facing(x.nn, x.cc));
    for (const x of vis) x.f.p.forEach(p => pts.push(W.P(...p)));
    const hull = ps => { const s = ps.map(p => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o1, a, b) => (a[0] - o1[0]) * (b[1] - o1[1]) - (a[1] - o1[1]) * (b[0] - o1[0]); const half = arr => { const h = []; for (const p of arr) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return half(s).concat(half(s.slice().reverse())); };
    if (pts.length > 2) { const h = hull(pts); g.beginPath(); path(h); g.closePath(); g.lineWidth = Math.max(4, 0.05 * pc[3]); g.lineJoin = 'round'; g.strokeStyle = W.rgb(W.PAL.navy, 1, 1); g.stroke(); }
    for (const x of vis) I.poly(g, x.f.p, W.rgb(H(x.f.c), Math.min(1.08, 0.8 + 0.3 * I.shadeOf(x.nn)) * x.f.b, sat), true);
    return [c[0], by, c[2]];
  };
  // white thought bubble (screen space): centre x, y, half sizes rx, ry (px), tail = [dx, dy] px to the head (two dots)
  K.cloud = (W, g, x, y, rx, ry, tail, o = {}) => { const nv = W.rgb(W.PAL.navy, 1, 1), lw = Math.max(4, ry * 0.075); g.save(); g.lineWidth = lw; g.strokeStyle = nv; g.fillStyle = o.bg || '#fff'; g.lineJoin = 'round';
    if (tail) for (const [u, r] of [[0.98, 0.1], [0.74, 0.17]]) { g.beginPath(); g.arc(x + tail[0] * u, y + tail[1] * u, ry * r * 1.2, 0, TAU); g.fill(); g.stroke(); }
    const blobs = [[-0.62, 0.12, 0.62], [-0.3, -0.32, 0.72], [0.22, -0.36, 0.74], [0.64, 0.02, 0.64], [0.3, 0.36, 0.64], [-0.3, 0.38, 0.62]];
    const each = f => { for (const [a, b, c] of blobs) { g.beginPath(); g.ellipse(x + a * rx, y + b * ry, c * Math.min(rx * 0.62, ry * 1.1), c * ry * 0.92, 0, 0, TAU); f(); } g.beginPath(); g.roundRect(x - rx * 0.8, y - ry * 0.72, rx * 1.6, ry * 1.44, ry * 0.6); f(); };
    each(() => { g.lineWidth = lw * 2; g.stroke(); }); each(() => g.fill()); g.restore(); };
  K.heart2 = (W, g, x, y, s, col = '#FF4F7A', rot = 0) => { if (s < 1) return; g.save(); g.translate(x, y); g.rotate(rot); W.ISO.heartPath(g, 0, 0, s); g.lineWidth = Math.max(3, s * 0.09); g.lineJoin = 'round'; g.strokeStyle = W.rgb(W.PAL.navy, 1, 1); g.stroke(); g.fillStyle = col; g.fill();
    g.beginPath(); g.ellipse(-s * 0.23, -s * 0.23, s * 0.11, s * 0.065, -0.6, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill(); g.restore(); };
  // THE everyday object of L6-L8: the humble mug (same colours everywhere)
  K.mug = (W, g, b, o = {}) => W.draw.mug(g, b, Object.assign({ s: 1.5, col: W.hex('#FFF4E0'), band: W.hex('#2FC79B') }, o));
  K.DAYS = ['月', '火', '水', '木', '金', '土', '日'];
  // a day tile (standing board): c = bottom centre, fr {R, F}, o {w, h, lean (rad, back), day, lit 0..1, mark 0..1 (mug stamp), sat}
  K.tile = (W, g, c, fr, o = {}) => { const H = W.hex, w = o.w || 0.9, h = o.h || 1.05, a = o.lean || 0, lit = o.lit || 0, mk = o.mark || 0, sat = o.sat ?? 1;
    const u = [-fr.F[0] * Math.sin(a), Math.cos(a), -fr.F[2] * Math.sin(a)], f = [fr.F[0] * Math.cos(a), Math.sin(a), fr.F[2] * Math.cos(a)], we = o.day >= 5;
    const base = W.lerpC(H('#E9E4FB'), H('#FFF3B8'), lit), hd = o.day === 6 ? H('#FF6B78') : we ? H('#4FB4F2') : H('#8C7BE8');
    K.obox(W, g, c, fr.R, u, f, w, h, 0.14, base, { sat });
    const p = (x, y) => [c[0] + fr.R[0] * x * w + u[0] * y * h + f[0] * 0.073, c[1] + u[1] * y * h + f[1] * 0.073, c[2] + fr.R[2] * x * w + u[2] * y * h + f[2] * 0.073];
    if (!W.ISO.facing(f, p(0, 0.5))) return;
    const tl = W.P(...p(-0.5, 1)), tr = W.P(...p(0.5, 1)), bl = W.P(...p(-0.5, 0)); if (tl[2] < 0.5) return;
    g.save(); W.faceT(g, tl, tr, bl, 100, 116); g.fillStyle = W.rgb(W.lerpC(H('#F8F6FF'), H('#FFFBE2'), lit), 1, sat); g.beginPath(); g.roundRect(5, 5, 90, 106, 10); g.fill(); g.fillStyle = W.rgb(hd, 1, sat); g.beginPath(); g.roundRect(5, 5, 90, 46, 10); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 40px "Zen Maru Gothic"'; g.fillText(K.DAYS[o.day], 50, 30);
    if (mk > 0.01) K.mugIcon(g, 48, 81, 23 * mk); else { g.strokeStyle = '#C9C2E8'; g.lineWidth = 4; g.setLineDash([7, 7]); g.beginPath(); g.arc(50, 81, 17, 0, TAU); g.stroke(); g.setLineDash([]); }
    g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); };
  // flat mug pictogram, centre x, y, half height s
  K.mugIcon = (g, x, y, s, nv = '#23234A') => { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 0.2; g.lineJoin = 'round'; g.strokeStyle = nv; g.beginPath(); g.arc(0.78, 0, 0.42, -1.5, 1.5); g.lineWidth = 0.34; g.stroke(); g.beginPath(); g.roundRect(-0.85, -0.85, 1.6, 1.75, 0.3); g.fillStyle = '#FFF4E0'; g.fill(); g.save(); g.clip(); g.fillStyle = '#2FC79B'; g.fillRect(-1, -0.25, 2, 0.6); g.restore(); g.lineWidth = 0.2; g.stroke(); g.restore(); };
  return K;
})();
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's5', lines: [5],
  build(S, W) {
    const N = 5, K = window.GIFTB;
    const w = W.win(N), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W, H = W.hex, PAL = W.PAL, D2R = Math.PI / 180, TAU = W.TAU;
    const isl = W.ISL[w.isl], YAW = isl.yaw * D2R, FR = { R: isl.R, F: isl.F };
    const at = (u, v, h = 0) => W.loc(isl, u, v, h), kw = (word, d) => W.kwOr(i, word, d);

    // ------------------------------------------------------------------ beats (all from the voice)
    const tRing = Math.max(q(A + 0.5, 4), q(kw('指輪', L[i].t0 + 0.4), 4));      // the ring box springs open: giant gem
    const tSame = Math.max(tRing + B, q(kw('同じ', tRing + 0.7), 4));            // poof: the gem is small; both bubbles
    const g1 = Math.max(tSame + B, q(kw('高いほど', tSame + 0.8), 4));           // three thunks: medium, large, giant
    const g2 = Math.max(g1 + B / 2, q(kw('喜ばれる', g1 + 0.5), 4)), g3 = Math.max(g2 + B / 2, q(kw('思って', g2 + 0.6), 4));
    const tMan = Math.max(g3 + B / 2, q(kw('贈った', g3 + 0.8), 4));             // spotlight on him alone
    const tOnly = Math.max(tMan + B, q(kw('ほうだけ', tMan + 0.8), 4) - B / 2);   // a beat half early: her hop and the hearts must play before the whip          // he notices her bubble; she hops over
    const steps = [g1, g2, g3];

    // ------------------------------------------------------------------ gem size and hearts
    const G0 = 0.24, G3 = 1.08, gem = t => K.steps(W, t, [[0, 0.02], [tRing, G3], [tSame, G0], [g1, 0.48], [g2, 0.76], [g3, G3]], 0.22, 2.4);
    const BOX = at(0, 0.5), PT = 0.55, wob = t => 0.1 * K.kick(t - tRing, 0.4, 16) + 0.05 * K.kick(t - g1, 0.2, 24) + 0.06 * K.kick(t - g2, 0.2, 24) + 0.09 * K.kick(t - g3, 0.35, 20);
    const ringUp = t => t < tRing ? 0 : E.outElastic(seg(t, tRing, tRing + 0.7), 0.42);
    const gemPt = { c: at(0, 0.5, 3) };
    W.add({ a: A - 0.1, b: Z + 0.6, isl: w.isl, at: [BOX[0], BOX[1] + 1.2, BOX[2]],
      ground: g => W.shadow(g, BOX[0], BOX[1], BOX[2], 1.2, 0.22),
      draw: (g, t) => {
        W.draw.cyl(g, BOX, { r: 1.0, h: PT - 0.1, n: 22, col: H('#FFE0EC'), top: H('#FFDCE9') }); W.draw.cyl(g, [BOX[0], BOX[1] + PT - 0.1, BOX[2]], { r: 1.12, h: 0.1, n: 22, col: H('#FFF4FA'), top: H('#FFFFFF') });
        const b = [BOX[0], BOX[1] + PT, BOX[2]], op = E.outBack(seg(t, tRing - 0.08, tRing + 0.12), 1.8), th = lerp(0, 1.95, op), bs = 1.1, bh = 0.42, jolt = 1 + 0.12 * K.kick(t - tRing, 0.15, 24);
        // lid (hinged at the back edge) first, then the box, then the ring in its cushion slot
        const hg = [b[0] - isl.F[0] * bs * 0.42, b[1] + bh * jolt, b[2] - isl.F[2] * bs * 0.42], up = [-isl.F[0] * Math.sin(th), Math.cos(th), -isl.F[2] * Math.sin(th)], fw = [isl.F[0] * Math.cos(th), Math.sin(th), isl.F[2] * Math.cos(th)];
        const lc = [hg[0] + fw[0] * bs * 0.42, hg[1] + fw[1] * bs * 0.42, hg[2] + fw[2] * bs * 0.42], lid = () => K.obox(W, g, lc, isl.R, up, fw, bs, 0.3, bs * 0.84, H('#FF5A6E'), { light: 1.35 });
        if (op > 0.3) lid();
        W.draw.box(g, b, { sx: bs, sy: bh * jolt, sz: bs * 0.84, yaw: isl.yaw, col: H('#FF5A6E'), top: H('#FFF6EC'), light: 1.35 });
        if (op > 0.02) { const u = ringUp(t), rr = 0.46, a = wob(t), R2 = [isl.R[0] * Math.cos(a), 0, isl.R[2] * Math.cos(a)], c = [b[0] + isl.R[0] * a * 0.6, b[1] + bh + rr * (1.05 * u - 0.55), b[2] + isl.R[2] * a * 0.6], q2 = gem(t);
          if (u > 0.05) { const gp = P(c[0], c[1] + rr + q2 * 0.6, c[2]); W.glowAt(g, gp, (1.1 + 1.5 * q2) * gp[3], '190,245,255', 0.45 * clamp(q2)); gemPt.c = K.ring(W, g, c, { R: R2, F: isl.F }, { r: rr, gem: Math.max(0.03, q2), rot: 0.2 + 0.5 * Math.sin((t - tRing) * 1.1) });
            W.draw.box(g, [b[0] + isl.F[0] * bs * 0.24, b[1] + bh * jolt - 0.02, b[2] + isl.F[2] * bs * 0.24], { sx: bs * 0.9, sy: 0.09, sz: bs * 0.3, yaw: isl.yaw, col: H('#FFE7D6'), top: H('#FFF6EC') });
            const tw = [[0.55, 0.35, 0], [-0.5, 0.15, 1.7], [0.1, 0.62, 3.4]]; for (const [x, y, ph] of tw) { const k = Math.max(0, Math.sin((t - tRing) * 5.5 + ph)), s = P(c[0] + isl.R[0] * x * q2 * 1.5, gemPt.c[1] + y * q2 * 1.2, c[2] + isl.R[2] * x * q2 * 1.5); W.draw.sparkle(g, s[0], s[1], 0.36 * Math.sqrt(q2) * s[3] * k, k, '255,255,255'); } } }
        if (op <= 0.3) lid(); } });
    S.sfx('mask_pop', tRing, { gain: 0.7 }); S.sfx('boing', tRing, { gain: 0.8 }); S.sfx('sparkle', tRing + 0.125, { gain: 0.6 });
    W.beats.hit(tRing, 1.6); W.burst({ t: tRing, at: at(0, 0.5, 3.2), kind: 'stars', n: 12, r: 2.6, isl: w.isl });
    S.sfx('coin_poof', tSame, { gain: 0.6 }); W.burst({ t: tSame, at: at(0, 0.6, 2.8), kind: 'poof', n: 9, r: 1.3, isl: w.isl });
    steps.forEach((t, k) => { S.sfx('block', t, { pitch: [0, 4, 9][k], gain: 0.9 }); S.sfx('glint', t + 0.0625, { gain: 0.45 }); W.cam.punch(t, 0.012 + 0.008 * k, 0.1); W.burst({ t, at: at(0, 0.6, 2.6 + 0.4 * k), kind: 'sparkle', n: 6 + 2 * k, r: 1.2 + 0.4 * k, isl: w.isl }); });
    S.sfx('impact_small', g3, { gain: 0.7 }); W.cam.shake(g3, 7, 0.1, 0.006);

    // ------------------------------------------------------------------ him (the hero's stand-in) and her
    const HERO = W.hero.peg, PS = 1.42, M0 = at(-2.3, 0.1), F0 = at(2.3, 0.1), HER = K.recv(W, PS), dm = W.pegDims({ y: 0, s: PS }, HERO);
    W.hero.override(A - 0.12, Z + 0.3, () => null);
    const herAt = t => { const u = E.inOutSine(seg(t, tOnly + 0.06, tOnly + 0.3)); return K.mix(F0, at(1.72, 0.55), u); };
    const reach = (st, peg, sd, tg, k) => { const r = W.restHand(st, peg, sd); return K.mix(r, tg, clamp(k, 0, 1.2)); };
    W.person(HERO, t => {
      const st = { x: M0[0], y: M0[1], z: M0[2], floorY: M0[1], s: PS, yaw: K.aim(YAW, K.face(M0, BOX), 0.42), eyes: 'happy', mouth: 'grin', q: 1 + 0.015 * Math.sin(t * 5), eyeDrop: 0.1 };
      st.y += hop(t - tRing - 0.05, 0.36, 0.4); steps.forEach((ts, k) => { st.y += hop(t - ts, 0.26, 0.16 + 0.1 * k); });
      const present = E.outBack(seg(t, tRing, tRing + 0.25), 1.6), look = E.inOutCubic(seg(t, tOnly - 0.05, tOnly + 0.2));
      if (t < tRing) { st.eyes = 'dot'; st.mouth = 'smile'; }
      if (t >= tSame && t < g1) { st.eyes = 'wide'; st.mouth = 'o'; }
      if (t >= tMan && t < tOnly) { st.eyes = 'dot'; st.mouth = 'smile'; }
      if (t >= tOnly) { const melt = t > tOnly + 0.3; st.eyes = melt ? 'happy' : 'wide'; st.mouth = melt ? 'smile' : 'o'; st.blush = true; }
      st.yaw = K.aim(st.yaw, K.aim(YAW, K.face(M0, herAt(t)), 0.6), look);
      const pk = present * (1 - look);
      st.hands = [reach(st, HERO, -1, W.local(st, -0.75, dm.chest + 0.62, 0.25), pk * (t < tSame || t >= g1 ? 1 : 0.4)), reach(st, HERO, 1, W.local(st, 0.8, dm.chest + 0.35, 0.4), pk)];
      return st; }, { a: A - 0.1, b: Z + 0.6, isl: w.isl });
    W.person(HER, t => {
      const p = herAt(t), st = { x: p[0], y: p[1] + hop(t - tOnly - 0.06, 0.24, 0.34), z: p[2], floorY: p[1], s: PS, yaw: K.aim(YAW, K.face(p, M0), 0.55), eyes: 'happy', mouth: 'smile', q: 1 + 0.015 * Math.sin(t * 5 + 2), blush: true, eyeDrop: 0.06 };
      if (t < tRing + 0.1) st.eyes = 'dot';
      if (t > tOnly + 0.4) st.mouth = 'grin';
      const c = E.outBack(seg(t, tSame, tSame + 0.3), 1.5); st.hands = [reach(st, HER, -1, W.local(st, -0.12, dm.chest - 0.02, 0.5), c), reach(st, HER, 1, W.local(st, 0.12, dm.chest - 0.02, 0.5), c)];
      return st; }, { a: A - 0.1, b: Z + 0.6, isl: w.isl });

    // ------------------------------------------------------------------ the two bubbles: his hearts follow the gem, hers do not
    const nHis = t => t < g1 ? 1 : t < g2 ? 2 : t < g3 ? 3 : 4;
    const popT = [tSame, g1, g2, g3];
    const bubble = (o) => W.add({ a: tSame - 0.05, b: Z + 0.5, layer: 'front', draw: (g, t) => {
      const u = E.outBack(seg(t, tSame, tSame + 0.26), 2); if (u < 0.02) return; const pt = o.at(t), p = P(...pt); if (p[2] < 0.5) return;
      o.paint(g, p, p[3] * u, t); } });
    bubble({ at: () => at(-2.15, 0.1, 3.75), paint: (g, p, k, t) => { const big = K.steps(W, t, [[0, 0.72], [g1, 0.82], [g2, 0.94], [g3, 1.08]], 0.22, 2.2), x = p[0], y = p[1] + 4 * Math.sin(t * 2.3), n = nHis(t);
      K.cloud(W, g, x, y, 1.5 * k * big, 0.62 * k * big, [-0.1 * k, 1.12 * k]);
const XS = [[], [0], [-0.38, 0.38], [-0.68, 0, 0.68], [-0.94, -0.32, 0.32, 0.94]], SZ = [0, 0.5, 0.62, 0.62, 0.6], m = E.outBack(seg(t, popT[n - 1], popT[n - 1] + 0.18), 1.6);   // the old hearts slide aside, only the new one pops
      XS[n].forEach((x1, j) => { const old = j < n - 1, dx = old ? lerp(XS[n - 1][j], x1, m) : x1, s = old ? lerp(SZ[n - 1], SZ[n], m) : SZ[n] * E.outBack(seg(t, popT[n - 1], popT[n - 1] + 0.18), 2.6); K.heart2(W, g, x + dx * k * big, y + 0.05 * k + 3 * Math.sin(t * 6 + j), s * k * big, '#FF4F7A', 0.08 * Math.sin(t * 5 + j)); }); } });
    bubble({ at: t => { const h = herAt(t), f = at(2.3, 0.1); return [h[0] + (f[0] - h[0]) * 0.75, h[1] + 3.75, h[2]]; }, paint: (g, p, k, t) => { const x = p[0], y = p[1] + 4 * Math.sin(t * 2.3 + 1.4);
      K.cloud(W, g, x, y, 1.18 * k, 0.66 * k, [0.1 * k, 1.12 * k]); [-0.4, 0.4].forEach((dx, j) => K.heart2(W, g, x + dx * k, y + 0.05 * k + 3 * Math.sin(t * 4 + j), 0.72 * k, '#FF7FA8', 0.05 * Math.sin(t * 3 + j))); } });
    S.sfx('heart_pop', tSame + 0.0625, { gain: 0.7, pan: -0.3 }); S.sfx('heart_pop', tSame + 0.125, { gain: 0.6, pan: 0.3 });
    steps.forEach((t, k) => S.sfx('heart_pop', t + 0.0625, { gain: 0.55 + 0.1 * k, pan: -0.35 }));
    W.tag('※図はイメージ', { a: tSame + 0.125, b: Z - 0.05, at: at(0, 3.3, 0), style: 'plain', size: 34 });

    // ------------------------------------------------------------------ 贈った男性のほうだけ: a spotlight on him; then warm hearts between them
    W.add({ a: tMan - 0.05, b: Z + 0.6, isl: w.isl, at: [M0[0] - isl.F[0] * 1.2, M0[1] + 1, M0[2] - isl.F[2] * 1.2], draw: (g, t) => { const k = E.outCubic(seg(t, tMan, tMan + 0.12)) * (1 - 0.65 * seg(t, tOnly + 0.3, tOnly + 0.6)); W.draw.spot(g, [M0[0], M0[1] + 0.02, M0[2]], { r: 1.35, a: 0.75 * k, top: [M0[0], M0[1] + 7.5, M0[2]] }); } });
    S.sfx('spot_on', tMan, { gain: 0.8, pan: -0.3 }); W.cam.punch(tMan, 0.015, 0.1);
    W.beats.bubble({ a: tOnly, b: tOnly + 0.55, kind: '！', at: at(-1.35, 0.3, 2.75), r: 0.34 });
    S.sfx('step', tOnly + 0.0625, { gain: 0.4 }); S.sfx('bub', tOnly + 0.25, { note: 'D6', gain: 0.5 });
    W.burst({ t: tOnly + 0.25, at: at(0, 1.4, 3.0), kind: 'hearts', n: 9, r: 1.5, isl: w.isl }); S.sfx('glow', tOnly + 0.25, { gain: 0.45 });

    // ------------------------------------------------------------------ camera
    W.beats.whip(A, w.isl, { dur: 0.5, dyaw: -10, pitch: 13, d: 10.8, h: 2.0, u: 0, v: 0.4 });
    W.cam.key(tSame - 0.15, { d: 13.2, ty: at(0, 0, 2.15)[1], pitch: 14 }, 0.45, 'inOutCubic');
    W.cam.orbit(A + 0.5, Z - 0.05, 5, 0.3);
    W.cam.key(tMan - 0.1, W.cam.frame(isl, { dyaw: 4, pitch: 12, d: 13.0, h: 2.2, u: -0.1, v: 0.3 }), 0.4, 'inOutCubic');
    W.cam.key(tOnly + 0.05, W.cam.frame(isl, { dyaw: 6, pitch: 13, d: 12.9, h: 2.2, u: 0, v: 0.3 }), 0.5, 'inOutCubic');
  },
});
