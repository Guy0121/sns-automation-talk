/* 写真風の切り抜き：濃淡で描いた絵 → 45° の網点とコピーのざらつき → 白い縁と影。CUT.cutout(w, h, draw, {seed, pitch, edge, shade, after}) */
(function () {
  const { mk, rng, hash, clamp, mix } = C;
  function halftone(src, o = {}) {                                        // 45° の網点＋粒子。透明部は保つ
    const w = src.width, h = src.height, g = src.getContext('2d'), im = g.getImageData(0, 0, w, h), d = im.data, R = rng(o.seed || 5), p = o.pitch || 7, q = Math.PI * 2 / p;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; if (d[i + 3] < 8) continue; const l = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, u = (x + y) * .7071, v = (x - y) * .7071;
      const s = .5 + .25 * (Math.cos(u * q) + Math.cos(v * q)), k = clamp((l * 1.12 - .06 - s * .78 + .30 + (R() - .5) * .16) * 4.2), dark = 26, lite = 238, vv = mix(mix(dark, l * 255, .30), mix(lite, l * 255, .22), k);
      const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); if (mx - mn > 60) { const f = mix(.66, 1.02, k); d[i] = Math.min(255, d[i] * f); d[i + 1] = Math.min(255, d[i + 1] * f); d[i + 2] *= f; } else { d[i] = vv; d[i + 1] = vv * .995; d[i + 2] = vv * .97; }
    }
    g.putImageData(im, 0, 0); return src;
  }
  function cutout(w, h, draw, o = {}) {                                  // 白い縁と影のある切り抜き
    const pad = 30, art = mk(w + pad * 2, h + pad * 2, g => { g.translate(pad, pad); draw(g); }); 
    const shape = mk(art.width, art.height, g => { g.drawImage(art, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, art.width, art.height); });
    if (o.shade) { const g = art.getContext('2d'); g.globalCompositeOperation = 'source-atop'; const gr = g.createLinearGradient(0, 0, art.width, 0); gr.addColorStop(0, 'rgba(0,0,0,.42)'); gr.addColorStop(.45, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(255,255,255,.30)'); g.fillStyle = gr; g.fillRect(0, 0, art.width, art.height); g.globalCompositeOperation = 'source-over'; }
    halftone(art, o); if (o.after) o.after(art.getContext('2d'), pad);
    const c = mk(art.width, art.height, g => { const r = o.edge || 8; g.save(); g.shadowColor = 'rgba(8,24,24,.45)'; g.shadowBlur = 12; g.shadowOffsetX = 6; g.shadowOffsetY = 9; const ol = mk(art.width, art.height, q => { for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, rr = r * (.86 + .3 * hash(i + (o.seed || 1))); q.drawImage(shape, Math.cos(a) * rr, Math.sin(a) * rr); } }); g.drawImage(ol, 0, 0); g.restore(); g.drawImage(art, 0, 0); });
    c.pad = pad; c.w0 = w; c.h0 = h; return c;
  }
  window.CUT = { halftone, cutout };
})();
