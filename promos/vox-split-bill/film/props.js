// vox-split-bill — film-only props (loaded after config.js, before the scenes). Everything here is a pure function of its arguments (determinism).
// Shared with the other builder (lines 5-8): W.diners (the same six pegs as the restaurant crowd), W.draw.eyeCoins, W.draw.tagBubble, W.draw.table, W.draw.plateStack.
//   W.diners[k]               the six diners (peg specs, fixed colours): use W.person(W.diners[k], t => ({ ..., s: 0.8 }))
//   W.draw.menuBoard(g, base, o)   tall wooden sign with 6 price-tag cards (no readable text): o {yaw, s, sel (row 0 = most expensive), selK 0..1, sat}
//   W.menuPt(base, o, row, side)   world point on the board front: row centre ('card'), its price tag ('tag')
//   W.draw.table(g, base, o)       cloth-covered table: o {len, d, h, yaw, col, hem, sat, onTop(g) (draw the plates here)}
//   W.draw.plateStack(g, base, o)  stack of plates: o {n (fractional: the top plate grows in), r, seed, sat}
//   W.draw.billSign(g, base, o)    post + hanging board that flips between two faces: o {flip 0..1 (0 = textA, 1 = textB), textA, textB, colA, colB, yaw, s}
//   W.draw.receipt(g, base, o)     paper strip falling off a table front and running toward the camera: o {len, w, hT, yaw, sat, hot 0..1}
//   W.draw.tagBubble(g, x, y, r, o)  screen-space thought bubble holding a price tag with an up arrow: o {k 0..1 (how far up), col}
//   W.draw.eyeCoins(g, info, st, o)  gold coins over a peg's eyes (info = W.hero.info inside st.over): o {k, t}
//   W.draw.sweat(g, x, y, r, o)      a sweat drop (screen)
WORLD.extend((W, S, FILM, ISO) => {
  const { P, rgb, hex: H, E, clamp, lerp, seg } = W;
  const { poly, facing, shadeOf } = ISO;
  const TAU = Math.PI * 2, D2R = Math.PI / 180;
  const NAVY = '#23234A';

  // ------------------------------------------------------------------ the six diners (fixed order: created once, before every scene)
  const BODIES = ['#5CC8FF', '#A68BFF', '#FFB13D', '#2FC79B', '#FF8FB8', '#FFD23F'];
  const SKINS = ['#FFE0C6', '#F7C9A2', '#E8B48A', '#FFE0C6', '#F2C4A0', '#FFD9B8'];
  const HAIRS = ['#2B2440', '#6B3F2A', '#E6B422', '#2B2440', '#8A4B2D', '#3A2F6B'];
  const STY = [2, 1, 3, 1, 2, 3];
  W.diners = BODIES.map((b, k) => W.peg({ s: 0.8, body: H(b), skin: H(SKINS[k]), hair: H(HAIRS[k]), style: STY[k], cap: H(BODIES[(k + 3) % 6]) }));

  // ------------------------------------------------------------------ menu board
  const MB = { w: 2.5, h: 3.3, y0: 0.5, th: 0.16 };
  const ROW_Y = i => 66 + i * 55;            // art space 300 x 400, rows 0 (top, most expensive) .. 5
  const art = (base, o, x, y) => W.frameOf(base, o.yaw || 0).at((x / 300 - 0.5) * MB.w * (o.s || 1), MB.th / 2 * (o.s || 1) + 0.012, (MB.y0 + MB.h * (1 - y / 400)) * (o.s || 1));
  W.menuArt = (base, o, x, y) => art(base, o, x, y);               // world point for board art coords (300 x 400)
  W.menuPt = (base, o, row, side = 'card') => art(base, o, side === 'tag' ? 232 : side === 'dish' ? 60 : 150, ROW_Y(row) + 23);
  W.menuRowY = row => ROW_Y(row) + 23;
  W.draw.menuBoard = (g, base, o = {}) => {
    const s = o.s || 1, yaw = o.yaw || 0, sat = o.sat ?? 1, fr = W.frameOf(base, yaw);
    for (const sd of [-1, 1]) W.draw.box(g, fr.at(sd * (MB.w / 2 - 0.1) * s, 0, 0), { sx: 0.2 * s, sy: (MB.y0 + MB.h + 0.2) * s, sz: 0.2 * s, yaw, col: W.PAL.woodDeep, sat });
    const c = fr.at(0, 0, MB.y0 * s);
    W.draw.box(g, c, { sx: MB.w * s, sy: MB.h * s, sz: MB.th * s, yaw, col: W.PAL.wood, sat });
    if (!facing(fr.F, fr.at(0, 0, (MB.y0 + MB.h / 2) * s))) return;
    const tl = P(...art(base, o, 0, 0)), tr = P(...art(base, o, 300, 0)), bl = P(...art(base, o, 0, 400));
    g.save(); W.faceT(g, tl, tr, bl, 300, 400);
    g.fillStyle = sat < 1 ? '#EEE8DA' : '#FFF4DC'; g.fillRect(10, 10, 280, 380);
    g.fillStyle = '#FF5A5F'; g.fillRect(10, 10, 280, 48);
    g.fillStyle = '#fff'; g.font = '900 34px "M PLUS Rounded 1c"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MENU', 150, 35);
    const DISH = ['#FF8A5C', '#7ED6A5', '#FFD23F', '#8FCBFF', '#C9A8FF', '#FF8FB8'];
    for (let i = 5; i >= 0; i--) {
      const y = ROW_Y(i), top = i === 0, sel = o.sel === i, pop = sel ? 1 + 0.05 * (o.selK || 0) : 1;
      g.save(); g.translate(150, y + 23); g.scale(pop, pop); g.translate(-150, -(y + 23));
      g.fillStyle = top ? '#FFE27A' : (i % 2 ? '#FFFFFF' : '#F4EEFF'); g.fillRect(22, y, 256, 46);
      g.lineWidth = sel ? 7 : 3; g.strokeStyle = sel ? '#FF4F5E' : NAVY; g.strokeRect(22, y, 256, 46);
      g.fillStyle = DISH[i]; g.beginPath(); g.arc(48, y + 23, 14, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(43, y + 18, 4, 0, TAU); g.fill();
      g.fillStyle = '#B9B2DA'; g.fillRect(72, y + 12, 96 - i * 5, 9); g.fillRect(72, y + 28, 58, 7);
      const tw = 38 + (5 - i) * 8, tx = 270 - tw;
      g.fillStyle = top ? '#FF5A5F' : '#CFC8F2'; g.beginPath(); g.moveTo(tx, y + 6); g.lineTo(270, y + 6); g.lineTo(270, y + 40); g.lineTo(tx, y + 40); g.lineTo(tx - 10, y + 23); g.closePath(); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(tx + 2, y + 23, 4, 0, TAU); g.fill();
      g.fillStyle = top ? '#fff' : '#6E66A8'; g.fillRect(tx + 12, y + 15, tw - 24, 7); g.fillRect(tx + 12, y + 26, (tw - 24) * 0.6, 7);
      g.restore();
    }
    g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
  };

  // ------------------------------------------------------------------ tables and plates
  W.draw.table = (g, base, o = {}) => {
    const len = o.len || 9, d = o.d || 1.6, h = o.h || 0.8, yaw = o.yaw || 0, sat = o.sat ?? 1, col = o.col || H('#FFF8EA');
    W.draw.box(g, base, { sx: len, sy: h, sz: d, yaw, col, top: o.top || col.map(v => Math.min(255, v * 1.02 + 6)), sat });
    W.draw.box(g, [base[0], base[1] + h * 0.18, base[2]], { sx: len + 0.05, sy: 0.16, sz: d + 0.05, yaw, col: o.hem || H('#FF8A6B'), sat });
    if (o.onTop) o.onTop(g);                         // things standing ON the table (plates): drawn right after it so the painter order can never hide them
  };
  const PLC = ['#FFF8EA', '#FFD6E0', '#CFEFFF', '#FFF0B8', '#D9F5E3'];
  W.draw.plateStack = (g, base, o = {}) => {
    const n = o.n ?? 1, r = o.r || 0.4, ph = o.ph || 0.085, sat = o.sat ?? 1, sd = o.seed || 0, cnt = Math.ceil(n - 1e-6);
    for (let i = 0; i < cnt; i++) {
      const k = i < Math.floor(n + 1e-6) ? 1 : n - Math.floor(n + 1e-6);
      W.draw.cyl(g, [base[0] + Math.sin(i * 2.1 + sd) * 0.04, base[1] + i * ph, base[2] + Math.cos(i * 1.7 + sd) * 0.04],
        { r: r * (0.55 + 0.45 * Math.sqrt(k)), h: ph * 0.9 * Math.max(0.2, k), n: 14, col: H(PLC[(i + sd) % PLC.length]), top: H('#FFFFFF'), sat });
    }
  };

  // ------------------------------------------------------------------ the hanging bill sign (flips about its horizontal axis)
  W.draw.billSign = (g, base, o = {}) => {
    const s = o.s || 1, yaw = o.yaw || 0, sat = o.sat ?? 1, fr = W.frameOf(base, yaw), HH = (o.h || 2.6) * s, w = 2.8 * s, hh = 1.15 * s;
    W.draw.cyl(g, base, { r: 0.09 * s, h: HH + 0.8 * s, n: 10, col: W.PAL.woodDeep, sat });
    const phi = (o.flip || 0) * Math.PI, c0 = fr.at(0, 0.0, HH);
    const U = [fr.F[0] * Math.sin(phi), Math.cos(phi), fr.F[2] * Math.sin(phi)], N = [fr.F[0] * Math.cos(phi), -Math.sin(phi), fr.F[2] * Math.cos(phi)];
    const cor = (a, b) => [c0[0] + fr.R[0] * a * w / 2 + U[0] * b * hh / 2, c0[1] + U[1] * b * hh / 2, c0[2] + fr.R[2] * a * w / 2 + U[2] * b * hh / 2];
    const frontA = facing(N, c0), faceB = !frontA && facing(N.map(x => -x), c0);
    const faces = [[1, frontA], [-1, faceB]];
    for (const [sg, vis] of faces) {
      if (!vis) continue;
      const quad = [cor(-1, 1), cor(1, 1), cor(1, -1), cor(-1, -1)];
      poly(g, quad, rgb(W.PAL.woodDeep, 1, sat), true);
      const ins = (a, b) => cor(a * 0.93, b * 0.84);
      const tl = P(...(sg > 0 ? ins(-1, 1) : ins(-1, -1))), tr = P(...(sg > 0 ? ins(1, 1) : ins(1, -1))), bl = P(...(sg > 0 ? ins(-1, -1) : ins(-1, 1)));
      g.save(); W.faceT(g, tl, tr, bl, 300, 120);
      g.fillStyle = sg > 0 ? (o.colA || '#9FE8C6') : (o.colB || '#FF8A8A'); g.fillRect(0, 0, 300, 120);
      g.fillStyle = NAVY; g.textAlign = 'center'; g.textBaseline = 'middle';
      const txt = sg > 0 ? (o.textA || '自分で払う') : (o.textB || 'みんなで割る'); let px = 62; g.font = `900 ${px}px "Zen Maru Gothic"`;
      const tw = g.measureText(txt).width; if (tw > 270) { px = Math.floor(px * 270 / tw); g.font = `900 ${px}px "Zen Maru Gothic"`; }
      g.fillText(txt, 150, 64); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
    }
  };

  // ------------------------------------------------------------------ receipt strip
  // starts at the table front edge (top at base + hT), falls down the front, curves and runs along the floor toward the camera. o.len = unrolled length.
  W.draw.receipt = (g, base, o = {}) => {
    const len = o.len || 0, w = o.w || 1.9, hT = o.hT || 0.8, yaw = o.yaw || 0, sat = o.sat ?? 1, fr = W.frameOf(base, yaw), rad = 0.45;
    if (len < 0.05) return;
    const drop = Math.max(0.01, hT - rad);
    const at = (s) => {                                   // [v (toward camera), h (up)] at arc length s along the strip centre line
      if (s <= drop) return [0.035, hT - s];
      const a = Math.min((s - drop) / rad, Math.PI / 2);
      if (a < Math.PI / 2) return [0.035 + rad * (1 - Math.cos(a)), rad - rad * Math.sin(a) + 0.02];
      return [0.035 + rad + (s - drop - rad * Math.PI / 2), 0.02];
    };
    const N = Math.max(2, Math.ceil(len / 0.22)), segs = [];
    for (let j = 0; j < N; j++) segs.push([len * j / N, len * (j + 1) / N]);
    const PXL = 100, W_ = w * PXL, rowPx = 26;
    const paint = (g2, y0, y1) => {                       // paper art along s*PXL
      g2.fillStyle = sat < 1 ? '#EDEAF5' : '#FFFFFF'; g2.fillRect(0, y0, W_, y1 - y0);
      for (let k = Math.floor(y0 / rowPx); k * rowPx < y1; k++) {
        const yy = k * rowPx + 8; if (yy < 14) continue;
        g2.fillStyle = '#C9C2E8'; g2.fillRect(14, yy, 62 + (k * 37 % 50), 8);
        g2.fillStyle = '#8F88C8'; g2.fillRect(W_ - 54, yy, 40, 8);
      }
      const tEnd = len * PXL;                              // total bar at the free end
      if (y1 > tEnd - 34 && y0 < tEnd) { g2.fillStyle = o.hot ? '#FF4F5E' : '#8F88C8'; g2.fillRect(10, tEnd - 30, W_ - 20, 18); }
    };
    for (let j = 0; j < segs.length; j++) {                // near the table (far from the camera) first
      const [s0, s1] = segs[j], a0 = at(s0), a1 = at(s1), hgt = a => a[1];
      const qq = [fr.at(-w / 2, a0[0], hgt(a0)), fr.at(w / 2, a0[0], hgt(a0)), fr.at(w / 2, a1[0], hgt(a1)), fr.at(-w / 2, a1[0], hgt(a1))];
      const sp = poly(g, qq, rgb(H('#FFFFFF'), 1, sat), false);
      if (!sp) continue;
      g.save(); g.beginPath(); sp.forEach((pt, i) => i ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1])); g.closePath(); g.clip();
      const A = P(...qq[0]), Bq = P(...qq[1]), Cq = P(...qq[3]);
      W.faceT(g, A, Bq, Cq, W_, (s1 - s0) * PXL);
      g.translate(0, -s0 * PXL); paint(g, s0 * PXL - 1, s1 * PXL + 1);
      g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
      const nrm = ISO.faceNormal(qq.slice(0, 3)), sh = 0.14 * (1 - clamp(shadeOf(nrm) - 0.55));
      poly(g, qq, `rgba(90,70,170,${sh.toFixed(3)})`, false);
    }
  };

  // ------------------------------------------------------------------ screen-space bits
  W.draw.tagBubble = (g, x, y, r, o = {}) => {
    const k = clamp(o.k ?? 0);
    g.save(); g.translate(x, y); g.lineJoin = 'round';
    g.fillStyle = '#fff'; g.strokeStyle = NAVY; g.lineWidth = Math.max(2, r * 0.09);
    for (const [dx, dy, rr] of [[-0.45, 1.05, 0.12], [-0.3, 1.45, 0.07]]) { g.beginPath(); g.arc(dx * r, dy * r, rr * r, 0, TAU); g.fill(); g.stroke(); }
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke();
    g.save(); g.rotate(-0.25); g.translate(-r * 0.12, r * 0.12);
    const tw = r * (0.7 + 0.35 * k), th = r * 0.5;
    g.fillStyle = o.col || (k > 0.5 ? '#FF5A5F' : '#FFB13D'); g.strokeStyle = NAVY; g.lineWidth = Math.max(2, r * 0.07);
    g.beginPath(); g.moveTo(-tw / 2, -th / 2); g.lineTo(tw / 2, -th / 2); g.lineTo(tw / 2, th / 2); g.lineTo(-tw / 2, th / 2); g.lineTo(-tw / 2 - r * 0.2, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(-tw / 2 + r * 0.06, 0, r * 0.06, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.fillRect(-tw / 2 + r * 0.2, -th * 0.22, tw * 0.55, r * 0.09); g.fillRect(-tw / 2 + r * 0.2, th * 0.08, tw * 0.38, r * 0.09);
    g.restore();
    const ah = r * (0.28 + 0.34 * k);                      // up arrow at the right
    g.fillStyle = '#2FC79B'; g.strokeStyle = NAVY; g.lineWidth = Math.max(2, r * 0.06);
    g.beginPath(); g.moveTo(r * 0.55, -r * 0.5 - ah * 0.2); g.lineTo(r * 0.78, -r * 0.18 - ah * 0.2); g.lineTo(r * 0.64, -r * 0.18 - ah * 0.2); g.lineTo(r * 0.64, r * 0.22);
    g.lineTo(r * 0.46, r * 0.22); g.lineTo(r * 0.46, -r * 0.18 - ah * 0.2); g.lineTo(r * 0.32, -r * 0.18 - ah * 0.2); g.closePath(); g.fill(); g.stroke();
    g.restore();
  };
  W.draw.sweat = (g, x, y, r, o = {}) => {
    g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.fillStyle = '#8FD3FF'; g.strokeStyle = NAVY; g.lineWidth = Math.max(2, r * 0.12); g.lineJoin = 'round';
    g.beginPath(); g.moveTo(0, -r * 1.2); g.quadraticCurveTo(r * 0.9, r * 0.1, 0, r * 0.8); g.quadraticCurveTo(-r * 0.9, r * 0.1, 0, -r * 1.2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(-r * 0.25, r * 0.15, r * 0.18, 0, TAU); g.fill(); g.restore();
  };
  // gold coins in a peg's eyes (call inside st.over with info = W.hero.info for the hero)
  W.draw.eyeCoins = (g, info, st, o = {}) => {
    if (!info || !info.head) return; const k = clamp(o.k ?? 1); if (k < 0.02) return;
    const [hx, yh, hz] = info.head, rh = info.rh, t = o.t || 0;
    for (const sd of [-1, 1]) {
      const ea = st.yaw + sd * 0.4, ex = Math.sin(ea), ez = Math.cos(ea), ey = 0.06 - (st.eyeDrop || 0) + (st.look || 0);
      const wp = [hx + ex * rh * 0.93, yh + rh * ey, hz + ez * rh * 0.93];
      if (!facing(ISO.norm([ex, ey, ez]), wp)) continue;
      const e = P(...wp), rr = rh * 0.3 * e[3] * k;
      g.save(); g.translate(e[0], e[1]); g.fillStyle = '#FFD23F'; g.strokeStyle = '#D79B14'; g.lineWidth = Math.max(2, rr * 0.18);
      g.beginPath(); g.arc(0, 0, rr, 0, TAU); g.fill(); g.stroke();
      g.strokeStyle = '#FFF3B0'; g.beginPath(); g.arc(0, 0, rr * 0.62, Math.PI * 0.9, Math.PI * 1.7); g.stroke();
      const sp = 0.5 + 0.5 * Math.sin(t * 18 + sd); g.fillStyle = `rgba(255,255,255,${(0.6 + 0.4 * sp).toFixed(2)})`; g.beginPath(); g.arc(-rr * 0.35, -rr * 0.4, rr * 0.2, 0, TAU); g.fill();
      g.restore();
    }
  };

  // ------------------------------------------------------------------ the diners popping into a row (fixed pegs, so the same six people appear on every island)
  // o: {isl, u0 (row centre), du, v, s, t0 (first pop; or tPops: [..]), step (B/4), idx (which diners, default 0..5), a, b, out, mood(st, m, t) -> st, notes, gain, sound, pop (false: already there)}
  const PENTA = ['G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'A6', 'B6'];
  W.dinerRow = (o) => {
    const isl = W.ISL[o.isl], idx = o.idx || [0, 1, 2, 3, 4, 5], n = idx.length, step = o.step ?? S.B / 4, s = o.s || 0.8, out = [];
    idx.forEach((k, j) => {
      const u = o.u0 + (j - (n - 1) / 2) * o.du, base = W.loc(isl, u, o.v, 0), peg = W.diners[k];
      const tPop = o.pop === false ? (o.a ?? -1) : (o.tPops ? o.tPops[j] : o.t0 + j * step);
      const m = { k, j, peg, base, tPop, u, isl };
      out.push(m);
      W.person(peg, t => {
        const uu = t - tPop; if (uu < 0) return null;
        const ko = o.out !== undefined ? E.inBack(seg(t, o.out + j * 0.02, o.out + j * 0.02 + 0.3), 1.5) : 0; if (ko >= 0.999) return null;
        const grow = o.pop === false ? 1 : Math.max(0.001, E.outElastic(uu / 0.5, 0.4));
        let st = { x: base[0], y: isl.y + (o.pop === false ? 0 : W.hop(uu, 0.28, 0.4)) + 0.02 * Math.sin(W.lp(t, 1.3) + k), z: base[2], floorY: isl.y, yaw: isl.yaw * D2R,
          s: s * grow * (1 - ko), eyes: 'dot', mouth: 'smile', look: -0.05 };
        if (o.mood) st = o.mood(st, m, t) || st;
        return st;
      }, { a: (o.a ?? tPop) - 0.1, b: o.out !== undefined ? o.out + 0.5 : (o.b ?? S.D + 1), isl: o.isl });
      if (o.pop !== false && o.sound !== false) S.sfx('bub', tPop, { note: (o.notes || PENTA)[j % 8], gain: o.gain ?? 0.45, pan: clamp(u / 6, -0.6, 0.6) });
    });
    return out;
  };

  // a chunky 3D up arrow (the 'increase' sign), flat polygon extruded toward the back: centre, o {s, yaw (deg), col, side, depth}
  W.draw.bigArrow = (g, c, o = {}) => {
    const s = o.s || 1, yw = (o.yaw || 0) * D2R, R = [Math.cos(yw), 0, -Math.sin(yw)], F = [Math.sin(yw), 0, Math.cos(yw)], dep = (o.depth || 0.4) * s, L = 7;
    const shape = [[0, 1], [0.95, 0.05], [0.4, 0.05], [0.4, -1], [-0.4, -1], [-0.4, 0.05], [-0.95, 0.05]];
    const pts = off => shape.map(([a, b]) => [c[0] + R[0] * a * s - F[0] * off, c[1] + b * s, c[2] + R[2] * a * s - F[2] * off]);
    for (let i = L; i >= 1; i--) poly(g, pts(dep * i / L), rgb(o.side || H('#C23A45'), 0.9 - 0.02 * i, o.sat ?? 1), true);
    poly(g, pts(0), rgb(o.col || H('#FF5A5F'), 1.02, o.sat ?? 1), true);
  };
});
