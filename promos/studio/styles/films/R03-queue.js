/* R03 比喩の変形 × 行列（8 秒）　丸い灯り＝みんなの中の温かさ、輪郭＝自分
   0.0 灯りの外に一人、中へ歩む → 2.1 溶けて輪郭が消える → 4.2 離れると、輪郭は戻るが影が伸びて寒い（配色が反転）→ 6.1 灯りの縁に、半分ずつ立つ */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, chars, paper, hash, noise } = C, WI = [106, 36, 54], PK = [214, 173, 170], CR = [242, 233, 219], IN = [33, 29, 32], F = '"Shippori Mincho B1"', A = {}, rgb = (a, o = 1) => `rgba(${a.map(v => Math.round(v)).join(',')},${o})`, mc = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
  A.setup = () => { A.p = paper(1200, 2040, [128, 128, 128], 71, 1.9); };
  const HERO = { hair: 'short', coat: 'long', arm: 'pocket', bag: 'none', w: 1, h: 1, tilt: .02 }, CX = 560, CY = 1010, GY = 1330;
  const crowd = [[0, 330, 610, 1], [1, 420, 600, -1], [5, 520, 640, 1], [2, 610, 620, -1], [3, 705, 590, 1], [6, 790, 612, -1], [7, 880, 560, -1], [4, 250, 600, 1]];
  const man = (g, sp, x, y, s, f, paint, q = {}) => at(g, x, y, 0, [f * s, s], () => FIG.figure(g, sp, Object.assign({ paint: p => p === 'eye' || p === 'line' ? null : paint }, q)));
  function outline(g, sp, x, y, s, f, col, w, q) { for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; man(g, sp, x + Math.cos(a) * w, y + Math.sin(a) * w, s, f, col, q); } }
  STY.film({ id: 'R03-queue', style: 'R03', topic: '行列', D: 8, setup: A.setup,
    draw(g, t) {
      const inv = seg(t, 4.1, 4.5, E.io3) * (1 - seg(t, 6.0, 6.5, E.io3)), bg = mc(CR, IN, inv * .96), lamp = mc(PK, WI, inv * .55), body = mc(WI, [58, 20, 32], inv), R = 430 + Math.sin(t * 1.6) * 8 + seg(t, 2.0, 3.4, E.sine) * 60 - inv * 70;
      g.fillStyle = rgb(bg); g.fillRect(0, 0, W, H); const z = 1 + .07 * seg(t, 0, 4.1, E.sine) - .07 * seg(t, 4.1, 6.4, E.sine), px = Math.sin(t * .5) * 10; g.save(); g.translate(500, 1000); g.scale(z, z); g.translate(-500 + px, -1000);
      const lx = CX + 60 * seg(t, 0, 2, E.sine) - 60 + seg(t, 6.0, 6.8, E.io3) * 110; // 灯り
      for (let i = 4; i >= 0; i--) { g.fillStyle = rgb(lamp, i ? .10 : 1); g.beginPath(); g.arc(lx, CY, R + i * 46, 0, 7); g.fill(); }
      const gd = g.createRadialGradient(lx, CY - 80, 30, lx, CY, R); gd.addColorStop(0, rgb(mc(CR, PK, inv), .75)); gd.addColorStop(1, rgb(lamp, 0)); g.fillStyle = gd; g.beginPath(); g.arc(lx, CY, R, 0, 7); g.fill();
      // 主人公の位置：外 → 中へ → また外へ → 縁に
      const walkIn = seg(t, .25, 2.2, E.io2), out = seg(t, 4.25, 5.5, E.io2), edge = seg(t, 6.05, 7.0, E.io3); let x = mix(120, 470, walkIn); x = mix(x, 95, out); x = mix(x, lx - R + 58, edge); const v = walkIn > 0 && walkIn < 1 ? 1 : out > 0 && out < 1 ? 1 : edge > 0 && edge < 1 ? .7 : 0, f = out > 0 && edge === 0 ? -1 : 1, q = { walk: x * .045 * f, amp: v * .62 }, melt = seg(t, 1.7, 3.0, E.sine) * (1 - seg(t, 4.2, 4.6));
      // 群れ：少しずつ寄り合う
      const near = seg(t, 1.6, 3.2, E.sine); fade(g, .28, () => { g.fillStyle = rgb(body); g.beginPath(); g.ellipse(lx + 10, GY + 8, 400, 26, 0, 0, 7); g.fill(); });
      crowd.forEach(([i, cx, s, d], k) => { const xx = mix(cx, mix(cx, 540, .22), near) + (lx - CX) + 30, br = 1 + Math.sin(t * 1.5 + k) * .005; man(g, FIG.CAST[i], xx, GY, s * br, d, rgb(mc(body, lamp, .10 * (k % 3)))); });
      // 影（寒い側で伸びる）
      const cold = Math.max(inv, 0); if (cold > .02) { g.save(); g.translate(x, GY); g.transform(1 + cold * .4, 0, -1.5 * cold, -.30, 0, 0); g.globalAlpha = .55 * cold; man(g, HERO, 0, 0, 640, f, rgb([10, 8, 10]), q); g.restore(); }
      // 主人公：中では群れと同じ色、外では紙色＋輪郭。縁では灯りの境で半分に分かれる
      const drawOut = () => { outline(g, HERO, x, GY + 6, 640, f, rgb(mc(IN, CR, inv)), 5, q); man(g, HERO, x, GY + 6, 640, f, rgb(mc(CR, IN, inv * .9)), q); }, drawIn = a => man(g, HERO, x, GY + 6, 640, f, rgb(body, a), q);
      g.save(); g.beginPath(); g.rect(-900, -900, 3000, 3800); g.arc(lx, CY, R, 0, 7); g.clip('evenodd'); drawOut(); g.restore(); g.save(); g.beginPath(); g.arc(lx, CY, R, 0, 7); g.clip(); fade(g, 1 - melt, () => outline(g, HERO, x, GY + 6, 640, f, rgb(CR), 5, q)); drawIn(1); g.restore();
      // 群れの中で一瞬だけ戻る輪郭（自分を探す）
      const fl = Math.sin(clamp((t - 3.15) / .8) * Math.PI) * .75; if (fl > 0) { g.save(); g.globalAlpha = fl; outline(g, HERO, x, GY + 6, 640, f, rgb(CR), 4, q); drawIn(1); g.restore(); }
      // 寒い側の雪のような紙片
      if (inv > 0) for (let i = 0; i < 26; i++) { const yy = ((hash(i) * 1500 + t * (60 + hash(i + 9) * 60)) % 1500) + 250, xx = hash(i + 30) * 1080 + Math.sin(t + i) * 30; if (Math.hypot(xx - lx, yy - CY) < R + 20) continue; g.fillStyle = rgb(CR, .5 * inv); at(g, xx, yy, t + i, 1, () => g.fillRect(-5, -5, 10, 10)); }
      g.restore();
      const ink = rgb(mc(IN, CR, inv)); [[-.5, 2.0, 'みんなと同じは、', 'あたたかい。'], [2.2, 4.1, 'でも、少しずつ', '輪郭が消える。'], [4.4, 6.0, '離れると、', 'すこし寒い。'], [6.3, 8.2, 'だから人は、', 'その境目で迷う。']].forEach(([a, b, s1, s2], j) => { if (t < a || t > b) return; const k = seg(t, a, a + .45, E.sine), k2 = seg(t, a + .18, a + .7, E.sine), o = 1 - seg(t, b - .2, b, E.sine), c = { f: F, w: 600, size: 92, fill: ink, ls: 4, k: 'head' }; fade(g, k * o, () => text(g, s1, 96 - (1 - k) * 14, 214, c)); fade(g, k2 * o, () => text(g, s2, 96 - (1 - k2) * 14, 344, Object.assign({}, c, { size: 104, fill: j === 2 ? ink : rgb(WI) }))); });
      fade(g, .9, () => text(g, '行列に惹かれる、こころの話', 500, 1580, { f: F, w: 500, size: 42, ls: 3, fill: ink, align: 'center', k: 'sub' }));
      g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .55; g.drawImage(A.p, 0, 0); g.restore();
    } });
})();
