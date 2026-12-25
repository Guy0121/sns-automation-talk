// s6.js — line 6 of vox-gift (style E ミニチュア3D): 「あげる人は、箱を開ける瞬間を。もらう人は、そのあとの毎日を見ていると考えられています。」
// Scale island, two halves. LEFT (あげる人): the hero watches a gold gift; on 開ける瞬間 the lid flies up, a flash, and everything stops inside a giant
// instant-photo frame (lid, confetti and hero hang in the air; a tiny stopwatch on the frame stops too). RIGHT (もらう人): the receiver behind a
// conveyor of day tiles 月…日; a sun / moon wheel turns behind her; every day she lifts the same humble mug and the tile gets a mug stamp, while the
// golden trophy on the shelf collects dust. 見ていると: the camera pulls back so both halves are seen at once (still photo | rolling days).
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's6', lines: [6],
  build(S, W) {
    const N = 6, K = window.GIFTB;
    const w = W.win(N), { A, Z, i } = w, L = S.L, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop, P } = W, H = W.hex, PAL = W.PAL, D2R = Math.PI / 180, TAU = W.TAU;
    const isl = W.ISL[w.isl], YAW = isl.yaw * D2R, FR = { R: isl.R, F: isl.F };
    const at = (u, v, h = 0) => W.loc(isl, u, v, h), kw = (word, d) => W.kwOr(i, word, d);

    // ------------------------------------------------------------------ beats
    const tOpen = Math.max(q(A + 0.75, 4), q(kw('開ける', L[i].t0 + 1), 4));       // the lid pops
    const tSnap = tOpen + 0.25;                                                     // flash: the photo; everything on the left stops here
    const tRecv = Math.max(tSnap + B, q(kw('もらう', tSnap + 0.9), 4) - 0.125);       // camera slides to the right half
    const tDay0 = Math.max(tRecv + B, q(kw('そのあと', tRecv + 0.8), 4));            // the days start rolling
    const stepD = [B, 0.375, B / 2].find(d => tDay0 + 7 * d < Z - 0.35) || B / 2;     // one day per step (all 7 fit into the line)
    const tWide = Math.max(tDay0 + B, q(kw('見ている', tDay0 + 1.4), 4) - 0.125);      // both halves
    const tDays = []; for (let t = tDay0; t < Z + 0.3; t += stepD) tDays.push(t);
    const frz = t => Math.min(t, tSnap);                                             // the left half lives on this clock

    // ================================================================== LEFT: the instant photo
    const GB = at(-2.0, 0.35), HP = at(-3.35, 0.1), HERO = W.hero.peg, HS = 1.3, FC = at(-2.65, 1.25), FW = 3.75, FH = 3.85;
    W.hero.override(A - 0.12, Z + 0.3, () => null);
    // gift on a stand; the lid's flight stops at the flash
    W.add({ a: A - 0.1, b: Z + 0.6, isl: w.isl, at: [GB[0], GB[1] + 1, GB[2]], ground: g => W.shadow(g, GB[0], GB[1], GB[2], 0.95, 0.22),
      draw: (g, t0) => { const t = frz(t0), u = clamp((t - tOpen) / 0.25), sh = t < tOpen ? 0.05 * Math.sin(t * 40) * seg(t, tOpen - 0.5, tOpen) : 0, b = [GB[0] + isl.R[0] * sh, GB[1] + 0.5, GB[2] + isl.R[2] * sh];
        W.draw.cyl(g, GB, { r: 0.8, h: 0.5, n: 18, col: H('#E7E2FF'), top: H('#FFFFFF') });
        const bt = b[1] + 0.72;
        if (u > 0) { const gp = P(b[0], bt + 0.2, b[2]); W.glowAt(g, gp, 2.4 * gp[3] * u, '255,240,150', 0.95 * u);
          for (let k = 0; k < 7; k++) { const a = (-0.9 + k * 0.3), p0 = P(b[0] + isl.R[0] * a * 0.35, bt, b[2] + isl.R[2] * a * 0.35), p1 = P(b[0] + isl.R[0] * a * 1.9 * u, bt + (2.0 - Math.abs(a) * 0.5) * u, b[2] + isl.R[2] * a * 1.9 * u); g.beginPath(); g.moveTo(p0[0] - 3, p0[1]); g.lineTo(p1[0] - 13, p1[1]); g.lineTo(p1[0] + 13, p1[1]); g.lineTo(p0[0] + 3, p0[1]); g.closePath(); g.fillStyle = `rgba(255,246,190,${0.6 * u})`; g.fill(); } }
        W.draw.gift(g, b, { s: 1.22, h: 0.8, yaw: isl.yaw + 14, col: H('#FFC838'), rib: H('#FF4F5E'), open: 0.999 * u, glint: t < tOpen ? seg(t, A + 0.3, A + 0.8) : -1 }); } });
    // confetti: frozen in mid-air from tSnap on (deterministic positions)
    const cr = S.rng(616), CONF = Array.from({ length: 34 }, (_, k) => ({ u: (cr() - 0.5) * 3.2, h: 0.5 + cr() * 2.2, v: (cr() - 0.5) * 1.2, r: cr() * TAU, s: 0.6 + cr() * 0.7, c: ['#FF5A5F', '#FFD23F', '#5CC8FF', '#2FC79B', '#A68BFF', '#FF8FC0'][k % 6], f: 0.3 + cr() * 0.7 }));
    W.add({ a: tOpen - 0.02, b: Z + 0.6, isl: w.isl, at: at(-2.4, 0.95, 2.2), draw: (g, t0) => { const u = E.outCubic(clamp((frz(t0) - tOpen) / 0.25)); if (u < 0.02) return;
      for (const c of CONF) { const p = P(...at(-2.0 + (c.u - 0.35) * u, 0.35 + c.v * u, 1.45 + c.h * u)); if (p[2] < 0.5) continue; const s = 0.1 * c.s * p[3]; g.save(); g.translate(p[0], p[1]); g.rotate(c.r); g.fillStyle = c.c; g.fillRect(-s, -s * 0.6 * c.f, 2 * s, 1.2 * s * c.f); g.restore(); } } });
    // the giver: leans in, jumps with both arms up, hangs in the air
    W.person(HERO, t0 => { const t = frz(t0), u = E.outCubic(clamp((t - tOpen) / 0.25)), st = { x: HP[0], y: HP[1] + 0.42 * u + (t < tOpen ? hop(t - (tOpen - 0.3), 0.2, 0.06) : 0), z: HP[2], floorY: HP[1], s: HS, yaw: K.aim(YAW, K.face(HP, GB), 0.5), q: t < tOpen ? 1 - 0.1 * seg(t, tOpen - 0.35, tOpen) : 1.06, eyes: t < tOpen ? 'wide' : 'happy', mouth: t < tOpen ? 'smile' : 'grin', eyeDrop: 0.08 };
      const dm = W.pegDims({ y: 0, s: HS }, HERO), mk = (sd, side, up) => K.mix(W.restHand(st, HERO, sd), W.local(st, side, up, 0.3), u); st.hands = [mk(-1, -0.72, dm.head + 0.35), mk(1, 0.72, dm.head + 0.35)];
      if (t < tOpen) { const c = seg(t, A + 0.4, A + 0.7); st.hands = [K.mix(W.restHand(st, HERO, -1), W.local(st, -0.14, dm.chest + 0.1, 0.5), c), K.mix(W.restHand(st, HERO, 1), W.local(st, 0.14, dm.chest + 0.1, 0.5), c)]; }
      return st; }, { a: A - 0.1, b: Z + 0.6, isl: w.isl });
    // the photo frame slams down around them on the flash; the title strip; the stopped stopwatch on its corner
    const fdy = t => 3.2 * (1 - E.outBack(seg(t, tSnap - 0.09, tSnap + 0.1), 1.2)), FT = 0.26, FB = 0.86;
    W.add({ a: tSnap - 0.1, b: Z + 0.6, isl: w.isl, at: [FC[0], FC[1] + 2, FC[2]], ground: (g, t) => { if (t > tSnap) W.shadow(g, FC[0], FC[1], FC[2], 1.9, 0.18); },
      draw: (g, t) => { const y = FC[1] + 0.02 + fdy(t), c = [FC[0], y, FC[2]], bx = (du, dh, sx, sy) => W.draw.box(g, [c[0] + isl.R[0] * du, c[1] + dh, c[2] + isl.R[2] * du], { sx, sy, sz: 0.16, yaw: isl.yaw, col: H('#FFFFFF'), top: H('#FFFFFF'), light: 1.25 });
        // the photo surface: a faint veil + sheen, so the inside reads as a print
        const pt = (du, dh) => P(c[0] + isl.R[0] * du, c[1] + dh, c[2] + isl.R[2] * du), quad = [pt(-FW / 2, FB), pt(FW / 2, FB), pt(FW / 2, FH), pt(-FW / 2, FH)]; if (quad.some(p => p[2] < 0.5)) return;
        g.beginPath(); quad.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = 'rgba(255,240,205,0.16)'; g.fill(); g.save(); g.clip(); const w0 = quad[1][0] - quad[0][0]; g.fillStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.moveTo(quad[3][0] + w0 * 0.62, quad[3][1]); g.lineTo(quad[3][0] + w0 * 0.86, quad[3][1]); g.lineTo(quad[0][0] + w0 * 0.42, quad[0][1]); g.lineTo(quad[0][0] + w0 * 0.18, quad[0][1]); g.fill(); g.restore();
        bx(-FW / 2, FB - 0.02, FT, FH - FB + 0.04); bx(FW / 2, FB - 0.02, FT, FH - FB + 0.04); bx(0, FH, FW + FT, FT); bx(0, 0, FW + FT, FB);
        const f = 0.082, tp = (x, h) => P(c[0] + isl.R[0] * x + isl.F[0] * f, c[1] + h, c[2] + isl.R[2] * x + isl.F[2] * f), tl = tp(-FW / 2, FB), tr = tp(FW / 2, FB), bl = tp(-FW / 2, 0);
        g.save(); W.faceT(g, tl, tr, bl, 436, 100); g.fillStyle = '#23234A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 60px "Zen Maru Gothic"'; g.fillText('開ける瞬間', 168, 54); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
        // stopwatch: hand frozen, a little ✕-free "stopped" wiggle right after the flash
        const sw = tp(FW / 2 - 0.36, 0.46), r = 0.32 * sw[3], wg = 0.18 * K.kick(t - tSnap, 0.25, 34); g.save(); g.translate(sw[0], sw[1]); g.rotate(wg); const nv = '#23234A'; g.lineWidth = r * 0.17; g.strokeStyle = nv; g.fillStyle = '#FF5A5F'; g.beginPath(); g.roundRect(-r * 0.2, -r * 1.42, r * 0.4, r * 0.42, r * 0.08); g.fill(); g.stroke();
        g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.lineWidth = r * 0.22; g.strokeStyle = '#FF5A5F'; g.stroke(); g.lineWidth = r * 0.07; g.strokeStyle = nv; g.beginPath(); g.arc(0, 0, r * 1.12, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 0.8, -Math.PI / 2, -Math.PI / 2 + 0.55); g.closePath(); g.fillStyle = '#FFC23D'; g.fill(); g.lineCap = 'round'; g.lineWidth = r * 0.16; g.strokeStyle = nv; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(0.55) * r * 0.72, -Math.cos(0.55) * r * 0.72); g.stroke(); g.restore(); } });
    for (let t = tOpen - 0.5; t < tOpen - 0.01; t += 0.125) S.sfx('tick', t, { gain: 0.3 + 0.4 * (t - tOpen + 0.5), pan: -0.2 });
    S.sfx('mask_pop', tOpen, { gain: 0.8 }); S.sfx('confetti_pop', tOpen, { gain: 0.6 });
    S.sfx('freeze_shutter', tSnap, { gain: 0.95 }); S.sfx('stamp', tSnap + 0.0625, { gain: 0.5 }); W.flash(tSnap, 0.85, 0.11); W.cam.punch(tSnap, 0.035, 0.13); W.cam.shake(tSnap, 8, 0.1, 0.006);
    S.sfx('lock_click', tSnap + 0.125, { gain: 0.5 });

    // ================================================================== RIGHT: the days after
    const CX = 1.95, STEP = 0.62, RP = at(CX, -0.35, STEP), RS = 1.5, HER = K.recv(W, RS), BV = 1.15, BLEN = 4.7, TW = 0.92;
    const dayPos = t => { let n = 0; for (const td of tDays) if (t >= td) n += E.inOutCubic(clamp((t - td) / Math.min(0.2, stepD * 0.7))); return n; };   // conveyor in whole tiles
    const sip = t => { let k = 0; for (const td of tDays) { const u = (t - td) / stepD; if (u >= 0 && u < 1) k = Math.max(k, E.outCubic(clamp(u / 0.3)) * (1 - E.inOutSine(clamp((u - 0.42) / 0.38)))); } return k; };
    // conveyor
    W.add({ a: A - 0.1, b: Z + 0.6, isl: w.isl, at: at(CX, BV, 0.6), ground: g => { for (const du of [-1.6, 0, 1.6]) { const p = at(CX + du, BV); W.shadow(g, p[0], p[1], p[2], 1.0, 0.18); } },
      draw: (g, t) => { const c = at(CX, BV), pos = dayPos(t), fr = W.frameOf(c, isl.yaw);
        W.draw.box(g, c, { sx: BLEN + 0.3, sy: 0.3, sz: 0.95, yaw: isl.yaw, col: H('#7C6BE0'), top: H('#4A4386'), light: 1.25 });
        for (let k = 0; k < 9; k++) { let x = ((k / 9 * BLEN - pos * TW * 1.0) % BLEN + BLEN) % BLEN - BLEN / 2; const p = [fr.at(x - 0.05, -0.42, 0.345), fr.at(x + 0.05, -0.42, 0.345), fr.at(x + 0.05, 0.42, 0.345), fr.at(x - 0.05, 0.42, 0.345)]; W.ISO.poly(g, p, 'rgba(255,255,255,0.22)', false); }
        for (let k = 0; k < 6; k++) { const x = -BLEN / 2 + (k + 0.5) * BLEN / 6, p = P(...fr.at(x, 0.48, 0.17)), r = 0.12 * p[3]; g.save(); g.translate(p[0], p[1]); g.rotate(-pos * TW / 0.12); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = '#FFD76A'; g.fill(); g.lineWidth = r * 0.3; g.strokeStyle = '#23234A'; g.stroke(); g.beginPath(); g.moveTo(-r * 0.6, 0); g.lineTo(r * 0.6, 0); g.stroke(); g.restore(); }
        // tiles: tile n sits at the centre when pos = n + 1; it is stamped when it arrives. Far -> near does not matter (one row)
        for (let n = -3; n < tDays.length + 5; n++) { const x = (n + 1 - pos) * TW; if (Math.abs(x) > BLEN / 2 - 0.1) continue; const ed = 1 - seg(Math.abs(x), BLEN / 2 - 0.55, BLEN / 2 - 0.1), day = ((n % 7) + 7) % 7;
          const past = n < 0 ? 0 : t >= tDays[n] ? E.outBack(seg(t, tDays[n] + 0.1, tDays[n] + 0.24), 2.6) : 0, near = Math.max(0, 1 - Math.abs(x) / TW);
          K.tile(W, g, fr.at(x, 0, 0.34 + 0.1 * near * (t >= tDay0 ? 1 : 0)), FR, { w: 0.82 * (0.4 + 0.6 * ed), h: 0.92 * (0.3 + 0.7 * ed), lean: 0.42, day, lit: Math.max(past * 0.85, 0), mark: past }); } } });
    // sun / moon wheel behind her: one full turn per day
    const WC = at(CX, -1.7, 2.85);
    W.add({ a: A - 0.1, b: Z + 0.6, isl: w.isl, at: at(CX, -1.7, 1.2), ground: g => W.shadow(g, ...at(CX, -1.7), 0.7, 0.18), draw: (g, t) => { const c = P(...WC), k = c[3], rot = -dayPos(t) * TAU, R0 = 1.55 * k;
      W.draw.box(g, at(CX, -1.7), { sx: 0.22, sy: 2.8, sz: 0.2, yaw: isl.yaw, col: H('#C9BEFF'), light: 1.2 });
      g.save(); g.translate(c[0], c[1]); g.beginPath(); g.arc(0, 0, R0, 0, TAU); g.lineWidth = 0.2 * k; g.strokeStyle = '#23234A'; g.stroke(); g.lineWidth = 0.12 * k; g.strokeStyle = '#EDE8FF'; g.stroke(); g.rotate(rot);
      g.beginPath(); g.moveTo(0, -R0); g.lineTo(0, R0); g.lineWidth = 0.1 * k; g.stroke();
      g.save(); g.translate(0, -R0); g.rotate(-rot); W.glowAt(g, [0, 0], 0.95 * k, '255,226,110', 0.7); for (let j = 0; j < 10; j++) { g.save(); g.rotate(j * TAU / 10 + t * 0.8); g.beginPath(); g.moveTo(-0.1 * k, -0.46 * k); g.lineTo(0, -0.68 * k); g.lineTo(0.1 * k, -0.46 * k); g.closePath(); g.fillStyle = '#FFB52E'; g.fill(); g.restore(); } g.beginPath(); g.arc(0, 0, 0.42 * k, 0, TAU); g.fillStyle = '#FFD23F'; g.fill(); g.lineWidth = 0.055 * k; g.strokeStyle = '#23234A'; g.stroke(); g.restore();
      g.save(); g.translate(0, R0); g.rotate(-rot - 0.35); g.beginPath(); g.arc(0, 0, 0.44 * k, 0.5, TAU - 0.5); g.arc(0.24 * k, 0, 0.31 * k, TAU - 0.85, 0.85, true); g.closePath(); g.fillStyle = '#B9C6FF'; g.fill(); g.lineWidth = 0.055 * k; g.lineJoin = 'round'; g.strokeStyle = '#23234A'; g.stroke(); g.restore();
      g.beginPath(); g.arc(0, 0, 0.16 * k, 0, TAU); g.fillStyle = '#FFC23D'; g.fill(); g.lineWidth = 0.05 * k; g.strokeStyle = '#23234A'; g.stroke(); g.restore(); } });
    W.add({ a: A - 0.1, b: Z + 0.6, isl: w.isl, at: at(CX, -0.7, 0.2), ground: g => W.shadow(g, ...at(CX, -0.35), 1.1, 0.2), draw: g => { W.draw.cyl(g, at(CX, -0.35), { r: 1.0, h: STEP - 0.1, n: 22, col: H('#FFE7A6') }); W.draw.cyl(g, at(CX, -0.35, STEP - 0.1), { r: 1.1, h: 0.1, n: 22, col: H('#FFF6DC'), top: H('#FFFDF4') }); } });
    // the receiver and her mug: one sip per day
    const mugAt = (st, t) => { const dm = W.pegDims({ y: 0, s: RS }, HER), k = t < tDay0 ? 0 : sip(t); return { p: W.local(st, lerp(0.3, 0.1, k), lerp(dm.chest - 0.16, dm.head - 0.74, k), lerp(0.62, 0.62, k)), k }; };
    W.person(HER, t => { const st = { x: RP[0], y: RP[1], z: RP[2], s: RS, yaw: YAW + 0.12 * Math.sin(t * 2.2), q: 1 + 0.02 * Math.sin(t * 6), eyes: 'dot', mouth: 'smile', eyeDrop: 0.06, blush: true };
      const m = mugAt(st, t); if (t >= tDay0) { st.eyes = m.k > 0.5 ? 'closed' : 'happy'; for (const td of tDays) st.y += hop(t - td, stepD * 0.7, 0.07); }
      const m2 = mugAt(st, t).p; st.hands = [W.local(st, m2 ? -0.02 : 0, m2[1] - st.y + 0.12, 0.52), W.local(st, lerp(0.56, 0.36, m.k), m2[1] - st.y + 0.2, 0.55)];
      st.over = g => { K.mug(W, g, m2, { s: 1.35, yaw: isl.yaw + 70, glow: 0.35 + 0.3 * m.k }); if (m.k < 0.25) for (let j = 0; j < 2; j++) { const p = P(m2[0], m2[1] + 0.8 + 0.07 * j, m2[2]), u = ((t * 1.1 + j * 0.5) % 1), k = p[3]; g.beginPath(); g.moveTo(p[0] + (j - 0.5) * 0.2 * k, p[1] - u * 0.2 * k); g.quadraticCurveTo(p[0] + (j - 0.5) * 0.2 * k + 0.1 * k, p[1] - (u * 0.2 + 0.12) * k, p[0] + (j - 0.5) * 0.2 * k, p[1] - (u * 0.2 + 0.26) * k); g.lineWidth = 0.05 * k; g.lineCap = 'round'; g.strokeStyle = `rgba(255,255,255,${(0.9 * Math.sin(u * Math.PI)).toFixed(3)})`; g.stroke(); } };
      return st; }, { a: A - 0.1, b: Z + 0.6, isl: w.isl });
    // the shelf: the golden trophy greys under a growing cap of dust, with a cobweb
    const SH = at(4.75, -0.3), dust = t => E.inOutSine(seg(t, tDay0, tDay0 + 6 * stepD));
    W.add({ a: A - 0.1, b: Z + 0.6, isl: w.isl, at: [SH[0], SH[1] + 1.2, SH[2]], ground: g => W.shadow(g, SH[0], SH[1], SH[2], 0.8, 0.2), draw: (g, t) => { const d = dust(t), y = SH[1] + 1.15, sat = 1 - 0.72 * d, cc = (x, h) => P(SH[0] + isl.R[0] * x, y + h, SH[2] + isl.R[2] * x);
      W.draw.box(g, SH, { sx: 0.95, sy: 1.05, sz: 0.8, yaw: isl.yaw, col: H('#D9A06C'), light: 1.2 }); W.draw.box(g, [SH[0], SH[1] + 1.05, SH[2]], { sx: 1.25, sy: 0.1, sz: 1.0, yaw: isl.yaw, col: H('#F0C08E'), light: 1.2 });
      W.draw.cyl(g, [SH[0], y, SH[2]], { r: 0.36, h: 0.2, n: 14, col: H('#6A4A8C'), sat }); W.draw.cyl(g, [SH[0], y + 0.2, SH[2]], { r: 0.1, h: 0.3, n: 10, col: PAL.gold, sat });
      const p = cc(0, 0.5), k = p[3], gold = W.rgb(W.lerpC(PAL.gold, H('#B9B3A6'), d * 0.75), 1, 1), deep = W.rgb(W.lerpC(PAL.goldDeep, H('#8E897E'), d * 0.75), 1, 1), nv = W.rgb(PAL.navy, 1, 1);
      g.save(); g.translate(p[0], p[1]); g.lineJoin = 'round'; g.lineCap = 'round';
      for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 0.52 * k, -0.48 * k, 0.2 * k, 0.24 * k, 0, 0, TAU); g.lineWidth = 0.17 * k; g.strokeStyle = nv; g.stroke(); g.lineWidth = 0.09 * k; g.strokeStyle = deep; g.stroke(); }
      g.beginPath(); g.moveTo(-0.52 * k, -0.86 * k); g.lineTo(0.52 * k, -0.86 * k); g.bezierCurveTo(0.5 * k, -0.3 * k, 0.3 * k, -0.02 * k, 0, 0); g.bezierCurveTo(-0.3 * k, -0.02 * k, -0.5 * k, -0.3 * k, -0.52 * k, -0.86 * k); g.closePath(); g.fillStyle = gold; g.fill(); g.lineWidth = 0.06 * k; g.strokeStyle = nv; g.stroke();
      if (d < 0.9) { g.globalAlpha = 0.8 * (1 - d); g.beginPath(); g.ellipse(-0.26 * k, -0.52 * k, 0.06 * k, 0.2 * k, 0.15, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.globalAlpha = 1; }
      W.draw.star(g, 0.04 * k, -0.48 * k, 0.17 * k, 0, deep);
      // dust cap + drips on the rim, a fluff on the shelf, a cobweb from the handle to the shelf
      if (d > 0.03) { g.fillStyle = '#D8D3CF'; g.strokeStyle = '#8F8A94'; g.lineWidth = 0.03 * k; const hh = 0.26 * k * d; g.beginPath(); g.moveTo(-0.58 * k, -0.84 * k); g.quadraticCurveTo(-0.52 * k, -0.86 * k - hh, -0.28 * k, -0.88 * k - hh * 0.8); g.quadraticCurveTo(0, -0.9 * k - hh * 1.7, 0.26 * k, -0.88 * k - hh * 0.8); g.quadraticCurveTo(0.54 * k, -0.86 * k - hh, 0.58 * k, -0.84 * k); g.quadraticCurveTo(0.42 * k, -0.76 * k, 0.3 * k, -0.84 * k); g.quadraticCurveTo(0.12 * k, (-0.84 + 0.14 * d) * k, -0.05 * k, -0.84 * k); g.quadraticCurveTo(-0.24 * k, (-0.84 + 0.1 * d) * k, -0.36 * k, -0.84 * k); g.closePath(); g.fill(); g.stroke();
        g.globalAlpha = d; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 0.022 * k; g.beginPath(); for (const [x, y2] of [[0.98, -0.2], [1.0, 0.18], [0.72, 0.32]]) { g.moveTo(0.56 * k, -0.62 * k); g.lineTo(x * 0.92 * k, y2 * k); } for (const m of [0.4, 0.7, 0.95]) { g.moveTo((0.56 + (0.9 - 0.56) * m) * k, (-0.62 + 0.42 * m) * k); g.quadraticCurveTo((0.56 + 0.22 * m) * k, (-0.62 + 0.62 * m) * k, (0.56 + (0.66 - 0.56) * m) * k, (-0.62 + 0.94 * m) * k); } g.stroke(); g.globalAlpha = 1; }
      g.restore();
      for (let j = 0; j < 5; j++) { const u = ((t * 0.35 + j * 0.2) % 1), s = cc(-0.5 + j * 0.25 + 0.1 * Math.sin(t + j), 1.75 - u * 0.6); g.beginPath(); g.arc(s[0], s[1], 0.045 * s[3], 0, TAU); g.fillStyle = `rgba(200,194,205,${(d * Math.sin(u * Math.PI) * 0.9).toFixed(3)})`; g.fill(); } } });

    S.sfx('timelapse', tDay0, { dur: 1.6, gain: 0.5 });
    const SC = ['G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'A6'];
    tDays.filter(t => t < Z - 0.1).forEach((t, k) => { S.sfx('mug_place', t + 0.125, { note: SC[k % 7], gain: 0.5, pan: 0.2 }); S.sfx('daynight', t, { night: k % 2, pitch: 1, gain: 0.4, pan: 0.2 }); W.cam.punch(t + 0.125, 0.006, 0.07); });
    S.sfx('coin_poof', tDay0 + 4 * stepD, { gain: 0.25, pan: 0.5 });
    S.sfx('glance', tRecv + 0.25, { pitch: 3, gain: 0.35 }); S.sfx('bub', tRecv + 0.375, { note: 'E6', gain: 0.4 });

    // ------------------------------------------------------------------ camera: photo half -> days half -> both
    W.beats.whip(A, w.isl, { dur: 0.5, dyaw: -8, pitch: 11, d: 10.8, h: 2.0, u: -2.65, v: 0.4 });
    W.cam.orbit(A + 0.5, tRecv - 0.05, 5, 0.25);
    W.cam.key(tOpen - 0.1, { d: 10.0 }, 0.35, 'outCubic');
    W.cam.key(tRecv, W.cam.frame(isl, { dyaw: 0, pitch: 16, d: 11.9, h: 2.1, u: 2.4, v: 0.2 }), 0.5, 'inOutCubic'); S.sfx('whoosh', tRecv, { dur: 0.5, pitch: 2, gain: 0.7 });
    W.cam.orbit(tRecv + 0.5, Z - 0.05, 4, 0.3);
    W.cam.key(tWide, W.cam.frame(isl, { dyaw: -7, pitch: 18, d: 17.3, h: 1.9, u: 0.02, v: 0.4 }), 0.6, 'inOutCubic'); S.sfx('swish', tWide, { dur: 0.5, pitch: -2, gain: 0.45 });
  },
});
