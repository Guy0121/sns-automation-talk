// vox-split-bill — film-only props and set pieces (optional). Loaded after config.js, before the scenes. Never edit the shared engine for one film:
// add what you need here through the two hooks of world.js (API.md §Extending). Everything below is an inactive example.
//
// 1. A new prop, usable from every scene as W.draw.<name> (runs at the end of WORLD.create):
//
// WORLD.extend((W, S, FILM, ISO) => {
//   const { P, rgb, hex: H } = W;
//   // a toy traffic cone: base = floor point, o {s, col, sat}
//   W.draw.cone = (g, base, o = {}) => {
//     const s = o.s || 1, col = o.col || H('#FF9F45');
//     W.draw.cyl(g, base, { r: 0.42 * s, h: 0.08 * s, n: 12, col: H('#FFF8EA'), sat: o.sat });            // foot
//     const a = P(base[0], base[1] + 0.08 * s, base[2]), b = P(base[0], base[1] + 0.9 * s, base[2]);
//     g.beginPath(); g.moveTo(a[0] - 0.3 * s * a[3], a[1]); g.lineTo(b[0], b[1]); g.lineTo(a[0] + 0.3 * s * a[3], a[1]); g.closePath();
//     g.fillStyle = rgb(col, 1, o.sat ?? 1); g.fill();
//   };
// });
//
// 2. A new island set piece (static furniture drawn with the island), used in config.js: sets: [{ kind: 'cones', n: 6 }]
//
// WORLD.setPiece('cones', (isl, o, ctx) => {
//   for (let k = 0; k < (o.n || 6); k++) {
//     const a = k / (o.n || 6) * Math.PI * 2, p = [isl.x + Math.cos(a) * (isl.r - 1.2), isl.y, isl.z + Math.sin(a) * (isl.r - 1.2)];
//     isl.decor.push({ p: [p[0], p[1] + 0.4, p[2]], ground: g => ctx.shadow(g, p[0], p[1], p[2], 0.4, 0.2),
//       draw: g => ctx.W.draw.cone(g, p, { s: 0.8 }) });      // W.draw.* exists at draw time
//   }
// });
