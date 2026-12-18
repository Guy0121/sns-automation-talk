// E engine v1, 2026-12-18 — iso3d.js: a tiny 3D toolkit for canvas (camera, projection, flat/toon shading, painter's sort, toy primitives).
// Byte-identical code to promos/vox-obey/film/iso3d.js and promos/vox-loss/film/iso3d.js (born in lab-iso). Exposes window.ISO (see API.md §ISO).
// Everything is a pure function of the camera state set by ISO.setCam(); nothing keeps time.
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, u) => a + (b - a) * u;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const E = {
    lin: u => clamp(u),
    outCubic: u => 1 - Math.pow(1 - clamp(u), 3),
    inCubic: u => Math.pow(clamp(u), 3),
    inQuad: u => Math.pow(clamp(u), 2),
    outQuad: u => 1 - Math.pow(1 - clamp(u), 2),
    inOutCubic: u => (u = clamp(u), u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
    inOutQuad: u => (u = clamp(u), u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2),
    inOutSine: u => -(Math.cos(Math.PI * clamp(u)) - 1) / 2,
    outQuint: u => 1 - Math.pow(1 - clamp(u), 5),
    outExpo: u => (u = clamp(u), u === 1 ? 1 : 1 - Math.pow(2, -10 * u)),
    inExpo: u => (u = clamp(u), u === 0 ? 0 : Math.pow(2, 10 * u - 10)),
    outBack: (u, s = 1.9) => (u = clamp(u), 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2)),
    inOutExpo: u => (u = clamp(u), u === 0 ? 0 : u === 1 ? 1 : u < .5 ? Math.pow(2, 20 * u - 10) / 2 : (2 - Math.pow(2, -20 * u + 10)) / 2),
    outSine: u => Math.sin(Math.PI / 2 * clamp(u)),
    inSine: u => 1 - Math.cos(Math.PI / 2 * clamp(u)),
    inBack: (u, s = 1.7) => (u = clamp(u), (s + 1) * u * u * u - s * u * u),
    outElastic: (u, p = 0.34) => (u = clamp(u), u === 0 ? 0 : u === 1 ? 1 : Math.pow(2, -10 * u) * Math.sin((u - p / 4) * (2 * Math.PI) / p) + 1),
  };
  const D2R = Math.PI / 180;

  // ------------------------------------------------------------------ camera
  const C = { cY: 1, sY: 0, cP: 1, sP: 0, cR: 1, sR: 0, d: 30, f: 1800, tx: 0, ty: 0, tz: 0, cx: 540, cy: 960, pos: [0, 0, 30], L2: [-.5, -.8] };
  const L = (() => { const v = [-0.55, 1.0, 0.62], m = Math.hypot(...v); return v.map(x => x / m); })();

  function setCam(c) {
    C.cY = Math.cos(c.yaw); C.sY = Math.sin(c.yaw);
    C.cP = Math.cos(c.pitch); C.sP = Math.sin(c.pitch);
    C.cR = Math.cos(c.roll || 0); C.sR = Math.sin(c.roll || 0);
    C.d = c.d; C.f = c.f; C.tx = c.tx; C.ty = c.ty; C.tz = c.tz;
    C.cx = 540 + (c.ox || 0); C.cy = 960 + (c.oy || 0);
    C.pos = [c.tx + c.d * C.sY * C.cP, c.ty + c.d * C.sP, c.tz + c.d * C.cY * C.cP];
    const l = dirToScreen(L);
    const m = Math.hypot(l[0], l[1]);
    C.L2 = m > 0.08 ? [l[0] / m, l[1] / m] : [-0.55, -0.83];
  }
  // world point -> camera space [x, y, depth]
  function CS(x, y, z) {
    const vx = x - C.tx, vy = y - C.ty, vz = z - C.tz;
    const x1 = vx * C.cY - vz * C.sY, z1 = vx * C.sY + vz * C.cY;
    return [x1, vy * C.cP - z1 * C.sP, C.d - (vy * C.sP + z1 * C.cP)];
  }
  function SP(c) {   // camera space -> [sx, sy, depth, px-per-unit]
    const depth = Math.max(0.05, c[2]), k = C.f / depth;
    const X = c[0] * k, Y = -c[1] * k;
    return [X * C.cR - Y * C.sR + C.cx, X * C.sR + Y * C.cR + C.cy, depth, k];
  }
  // world point -> [sx, sy, depth, px-per-unit]
  const P = (x, y, z) => SP(CS(x, y, z));
  const NEAR = 0.35;
  // project a world polygon with near-plane clipping -> screen points (may be empty)
  function projPoly(pts) {
    const cs = pts.map(p => CS(p[0], p[1], p[2]));
    let behind = false;
    for (const c of cs) if (c[2] < NEAR) { behind = true; break; }
    if (!behind) return cs.map(SP);
    const out = [];
    for (let i = 0; i < cs.length; i++) {
      const a = cs[i], b = cs[(i + 1) % cs.length], ia = a[2] >= NEAR, ib = b[2] >= NEAR;
      if (ia) out.push(a);
      if (ia !== ib) { const u = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, NEAR]); }
    }
    return out.length >= 3 ? out.map(SP) : [];
  }
  function dirToScreen(v) {
    const x1 = v[0] * C.cY - v[2] * C.sY, z1 = v[0] * C.sY + v[2] * C.cY;
    const y2 = v[1] * C.cP - z1 * C.sP;
    const X = x1, Y = -y2;
    return [X * C.cR - Y * C.sR, X * C.sR + Y * C.cR];
  }
  const facing = (n, p) => n[0] * (C.pos[0] - p[0]) + n[1] * (C.pos[1] - p[1]) + n[2] * (C.pos[2] - p[2]) > 0;
  const lambert = n => Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);

  // ------------------------------------------------------------------ colour
  const G = { sat: 1, tint: 0, night: 0 };   // global grade; per-call sat overrides. night 0..1 darkens toward indigo (sky cycle)
  function rgb(c, light = 1, sat = 1, a = 1) {
    let r = c[0] * light, g = c[1] * light, b = c[2] * light;
    const sh = clamp(1 - light, 0, 0.5) * 0.5;               // cool lilac shadows
    r = r * (1 - sh) + 118 * sh; g = g * (1 - sh) + 96 * sh; b = b * (1 - sh) + 196 * sh;
    if (sat < 0.999) {
      const y = 0.3 * r + 0.59 * g + 0.11 * b, k = 1 - sat;
      r = y + (r - y) * sat - 6 * k; g = y + (g - y) * sat + 1 * k; b = y + (b - y) * sat + 14 * k;
    }
    if (G.night > 0.001) { const n = G.night; r = r * (1 - 0.62 * n) + 34 * n; g = g * (1 - 0.6 * n) + 30 * n; b = b * (1 - 0.36 * n) + 92 * n; }
    r = clamp(r, 0, 255) | 0; g = clamp(g, 0, 255) | 0; b = clamp(b, 0, 255) | 0;
    return a >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${a.toFixed(3)})`;
  }
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const shadeOf = n => 0.62 + 0.5 * lambert(n);

  // ------------------------------------------------------------------ geometry helpers
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = v => { const m = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / m, v[1] / m, v[2] / m]; };
  const faceNormal = pts => norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
  const centroid = pts => { let x = 0, y = 0, z = 0; for (const p of pts) { x += p[0]; y += p[1]; z += p[2]; } const n = pts.length; return [x / n, y / n, z / n]; };

  // clip a polygon to y >= y0 (Sutherland-Hodgman, one plane)
  function clipY(pts, y0 = 0) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], ia = a[1] >= y0, ib = b[1] >= y0;
      if (ia) out.push(a);
      if (ia !== ib) { const u = (y0 - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * u, y0, a[2] + (b[2] - a[2]) * u]); }
    }
    return out;
  }
  function pathPts(ctx, sp) {
    ctx.beginPath();
    ctx.moveTo(sp[0][0], sp[0][1]);
    for (let i = 1; i < sp.length; i++) ctx.lineTo(sp[i][0], sp[i][1]);
    ctx.closePath();
  }
  // filled polygon (world points), seam-free (stroke in the fill colour)
  function poly(ctx, pts, fill, seam = true) {
    if (pts.length < 3) return null;
    const sp = projPoly(pts);
    if (sp.length < 3) return null;
    pathPts(ctx, sp);
    ctx.fillStyle = fill; ctx.fill();
    if (seam) { ctx.strokeStyle = fill; ctx.lineWidth = 1.2; ctx.lineJoin = 'round'; ctx.stroke(); }
    return sp;
  }
  // ground ellipse (circle radius r on plane y)
  function circlePts(x, y, z, r, n = 18) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; out.push([x + Math.cos(a) * r, y, z + Math.sin(a) * r]); }
    return out;
  }
  function groundCircle(ctx, x, y, z, r, n = 18) {
    const sp = projPoly(circlePts(x, y, z, r, n));
    ctx.beginPath();
    if (sp.length < 3) return false;
    pathPts(ctx, sp);
    return true;
  }
  // capsule silhouette between two screen points
  function capsulePath(ctx, ax, ay, bx, by, r) {
    const ang = Math.atan2(by - ay, bx - ax);
    ctx.beginPath();
    ctx.arc(bx, by, r, ang - Math.PI / 2, ang + Math.PI / 2);
    ctx.arc(ax, ay, r, ang + Math.PI / 2, ang + Math.PI * 1.5);
    ctx.closePath();
  }
  // toon capsule: shadow colour, lit colour offset toward the light, small spec
  function toonCapsule(ctx, a, b, r, col, sat, lightK = 1) {
    const lx = C.L2[0], ly = C.L2[1];
    capsulePath(ctx, a[0], a[1], b[0], b[1], r);
    ctx.fillStyle = rgb(col, 0.74, sat); ctx.fill();
    ctx.save(); ctx.clip();
    const o = r * 0.42;
    capsulePath(ctx, a[0] + lx * o, a[1] + ly * o, b[0] + lx * o, b[1] + ly * o, r * 0.98);
    ctx.fillStyle = rgb(col, 1.04 * lightK, sat); ctx.fill();
    ctx.beginPath(); ctx.ellipse(b[0] + lx * r * 0.45, b[1] + ly * r * 0.45, r * 0.22, r * 0.14, Math.atan2(ly, lx) + Math.PI / 2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${0.32 * sat + 0.12})`; ctx.fill();
    ctx.restore();
  }
  function toonSphere(ctx, c, r, col, sat, spec = true) {
    const lx = C.L2[0], ly = C.L2[1];
    ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, Math.PI * 2);
    ctx.fillStyle = rgb(col, 0.76, sat); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.beginPath(); ctx.arc(c[0] + lx * r * 0.36, c[1] + ly * r * 0.36, r * 0.98, 0, Math.PI * 2);
    ctx.fillStyle = rgb(col, 1.04, sat); ctx.fill();
    if (spec) {
      ctx.beginPath(); ctx.ellipse(c[0] + lx * r * 0.5, c[1] + ly * r * 0.5, r * 0.2, r * 0.13, Math.atan2(ly, lx) + Math.PI / 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${0.45 * sat + 0.15})`; ctx.fill();
    }
    ctx.restore();
  }
  // box faces (centre-bottom at (x, y, z), size sx, sy, sz, yaw about its centre) -> [{pts, n}]
  function boxFaces(x, y, z, sx, sy, sz, yaw = 0, tilt = 0, hinge = null) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const hx = sx / 2, hz = sz / 2;
    const V = [];
    for (const [dx, dy, dz] of [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1], [-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]]) {
      let lx = dx * hx, ly = dy * sy, lz = dz * hz;
      if (hinge) {   // rotate about local x axis through (hinge.z, 0): trapdoor
        const cz = lz - hinge.z, cy = ly, ct = Math.cos(tilt), st = Math.sin(tilt);
        lz = hinge.z + cz * ct - cy * st; ly = cz * st + cy * ct;
      }
      V.push([x + lx * c + lz * s, y + ly, z - lx * s + lz * c]);
    }
    const F = [[0, 1, 2, 3], [4, 7, 6, 5], [3, 2, 6, 7], [1, 0, 4, 5], [2, 1, 5, 6], [0, 3, 7, 4]];   // bottom, top, front(+z), back, right(+x), left
    return F.map(ix => { const pts = ix.map(i => V[i]); return { pts, n: faceNormal(pts), c: centroid(pts) }; });
  }
  // n-gon prism
  function prismFaces(x, z, y0, y1, r, n, rot = 0) {
    const bot = [], top = [];
    for (let i = 0; i < n; i++) { const a = rot + i / n * Math.PI * 2; bot.push([x + Math.cos(a) * r, y0, z + Math.sin(a) * r]); top.push([x + Math.cos(a) * r, y1, z + Math.sin(a) * r]); }
    const out = [];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, pts = [bot[i], bot[j], top[j], top[i]]; out.push({ pts, n: norm([Math.cos(rot + (i + .5) / n * Math.PI * 2), 0, Math.sin(rot + (i + .5) / n * Math.PI * 2)]), c: centroid(pts), side: true }); }
    out.push({ pts: top.slice().reverse(), n: [0, 1, 0], c: [x, y1, z], top: true });
    return out;
  }
  // affine map of a face onto a 100x100 box: TL, TR, BL screen points
  function faceTransform(ctx, tl, tr, bl) {
    ctx.setTransform((tr[0] - tl[0]) / 100, (tr[1] - tl[1]) / 100, (bl[0] - tl[0]) / 100, (bl[1] - tl[1]) / 100, tl[0], tl[1]);
  }
  function heartPath(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.35);
    ctx.bezierCurveTo(x - s * 0.05, y + s * 0.25, x - s * 0.55, y, x - s * 0.5, y - s * 0.28);
    ctx.bezierCurveTo(x - s * 0.45, y - s * 0.55, x - s * 0.08, y - s * 0.58, x, y - s * 0.3);
    ctx.bezierCurveTo(x + s * 0.08, y - s * 0.58, x + s * 0.45, y - s * 0.55, x + s * 0.5, y - s * 0.28);
    ctx.bezierCurveTo(x + s * 0.55, y, x + s * 0.05, y + s * 0.25, x, y + s * 0.35);
    ctx.closePath();
  }

  window.ISO = { clamp, lerp, seg, E, D2R, C, L, G, setCam, P, CS, SP, projPoly, circlePts, dirToScreen, facing, lambert, rgb, hex, shadeOf, sub, cross, norm, faceNormal, centroid, clipY, pathPts, poly,
    groundCircle, capsulePath, toonCapsule, toonSphere, boxFaces, prismFaces, faceTransform, heartPath };
})();
