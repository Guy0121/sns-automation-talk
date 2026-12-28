/* R03-A「色気とは、なにか？」。たとえは一つ：指先のすき間の灯り＝色気（緊張）。重なれば灯りは消える。時刻は S（声）からだけ取る。
   cold 0（紙の明るさ）〜1（夜）が色を決める。場面は溶かしてつなぐ */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, hash } = C, L = LAMPS, { WI, PK, CR, IN, GY, rgb, mc, self, ball } = L, V = S.ev, X = [...S.cut, S.D], kw = S.kw, one = k => V[k][0]; let P;
  const A0 = { hair: 'short', coat: 'long', arm: 'hang', bag: 'none', w: 1, h: 1, tilt: .02 }, B0 = { hair: 'bun', coat: 'skirt', arm: 'hang', bag: 'none', w: .92, h: 1, tilt: .02 };
  const HY = GY + 6 - .765 * 760, REACH = 233;                                       // 指先の高さと、足元から指先までの横幅（背丈 760）
  const cold = t => t < X[2] ? 1 : t < X[3] ? 1 - .65 * seg(t, one('out') - .2, one('out') + .5, E.io2) : t < X[4] ? mix(.35, 0, seg(t, X[3], X[3] + .5, E.io2)) : t < X[5] ? seg(t, one('turn') - .1, one('turn') + .6, E.io2) : t < X[6] ? 1 : t < X[7] ? 1 - seg(t, one('arrive') - .05, one('arrive') + 1.1, E.io2) : 0;
  const halo = (g, x, y, r, k, col = PK) => { if (k <= .01) return; const b = g.createRadialGradient(x, y, 6, x, y, r); b.addColorStop(0, rgb(col, .85 * k)); b.addColorStop(.6, rgb(col, .28 * k)); b.addColorStop(1, rgb(col, 0)); g.fillStyle = b; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const night = (g, t, k) => { for (let i = 0; i < 30; i++) { g.fillStyle = rgb(CR, .24 * k); g.fillRect(hash(i + 30) * 1080 + Math.sin(t * .7 + i) * 26, ((hash(i) * 1500 + t * (24 + hash(i + 9) * 30)) % 1500) + 260, 7, 7); } };
  const figure = (g, t, x, f, sp, c, o = {}) => self(g, x, GY + 6, o.s || 760, f, Object.assign({ sp, line: mc(IN, CR, c), fill: c > .5 ? (sp === A0 ? [120, 48, 66] : [158, 78, 92]) : (sp === A0 ? WI : [150, 66, 86]), w: 5, t }, o));
  // 二人と、指先のすき間の灯り。gap＝指先の間（負なら重なる）。lit 灯りの強さ
  function pair(g, t, gap, lit, c, o = {}) {
    const x0 = 500 - REACH - gap / 2, x1 = 500 + REACH + gap / 2, br = 3 * Math.sin(t * 1.7), arm = gap > -120 ? 'point' : 'hang';
    halo(g, 500, HY, 160 + 360 * lit, lit * (.35 + .65 * (c > .5 ? 1 : .7)));
    figure(g, t, x0 + br, 1, A0, c, Object.assign({ q: { arm, tilt: .05 } }, o)); figure(g, t, x1 - br, -1, B0, c, Object.assign({ q: { arm, tilt: .05 } }, o));
    if (lit > .02 && gap > 0) { ball(g, 500, HY, 4 + 8 * lit, 1, lit); for (let i = 0; i < 3; i++) { const k = (t * .55 + i / 3) % 1; g.strokeStyle = rgb(mc(WI, CR, c), .55 * (1 - k) * lit); g.lineWidth = 3; g.beginPath(); g.arc(500, HY, 18 + 200 * k * lit, 0, 7); g.stroke(); } }
  }
  // 1 結論を先に：すき間が狭まって灯る
  function s1(g, t) { const l = one('light'), q = seg(t, 0, l, E.io2), gap = mix(280, 104, q), lit = .28 + .72 * seg(t, l - .25, l + .15, E.out3); pair(g, t, gap, lit, 1); }
  // 2 ぎりぎりまで近づく：半分、また半分。重ならない
  function s2(g, t) { const H_ = V.half; let gap = 320; H_.forEach(h => { gap = mix(gap, gap * .5, seg(t, h - .08, h + .16, E.out3)); }); const n = H_.filter(q => q <= t).length; pair(g, t, Math.max(80, gap), .4 + .14 * n, 1); }
  // 3 重なりきると消える：二つの影が一つになり、灯りが落ちる
  function s3(g, t) { const [a, b] = V.merge[0], q = seg(t, a, b, E.io2), gap = mix(80, -430, q), o = one('out'), off = seg(t, o - .15, o + .45, E.io2), c = cold(t); pair(g, t, gap, .95 * (1 - off), c, off > 0 ? { fill: mc(c > .5 ? [120, 48, 66] : [150, 66, 86], [96, 86, 88], off), line: mc(mc(IN, CR, c), [120, 110, 112], off) } : {}); }
  // 4・5 実験：好きだと分かる人と、分からない人
  const card = (g, x, y, mark, c, k = 1, lit = 0) => at(g, x, y, 0, k, () => { halo(g, 0, 0, 330, lit); g.fillStyle = rgb(mc(CR, [60, 44, 52], c)); g.strokeStyle = rgb(mc(WI, PK, c)); g.lineWidth = 6; C.rr(g, -150, -190, 300, 380, 26); g.fill(); g.stroke(); FIG.pic(g, 0, 140, 270, rgb(mc([150, 66, 86], [190, 130, 140], c))); if (mark === 'heart') PROPS.draw(g, 'heart', 96, -128, 96, PROPS.PAL.R03); else { g.fillStyle = rgb(mc(WI, PK, c)); g.beginPath(); g.arc(96, -128, 48, 0, 7); g.fill(); text(g, '？', 96, -126, { f: L.F, w: 600, size: 68, fill: rgb(mc(CR, IN, c)), align: 'center', nolog: 1 }); } });
  const labels = (g, c, a) => fade(g, a, () => { [['とても好き', 270], ['分からない', 730]].forEach(([s, x]) => text(g, s, x, 530, { f: L.F, w: 600, size: 52, fill: rgb(mc(IN, CR, c)), align: 'center', k: 'lab' })); });
  function s4(g, t) { const c = cold(t), [a, b] = V.cards, k0 = seg(t, a - .1, a + .25, E.back), k1 = seg(t, b - .1, b + .25, E.back); if (k0 > 0) card(g, 270, 780, 'heart', c, k0); if (k1 > 0) card(g, 730, 780, 'q', c, k1); labels(g, c, seg(t, b, b + .3)); figure(g, t, 500, -1, B0, c, { s: 500, q: { arm: 'hang', tilt: .06 } }); }
  function s5(g, t) { const c = cold(t), u = one('turn'), q = seg(t, u - .1, u + .45, E.io2); fade(g, 1 - .68 * q, () => card(g, 270, 780, 'heart', c)); card(g, 730, 780, 'q', c, 1 + .07 * q, .8 * q); labels(g, c, 1); figure(g, t, mix(500, 590, q), q > .5 ? 1 : -1, B0, c, { s: 500, q: { arm: q > .8 ? 'point' : 'hang', tilt: -.04 * q, walk: t * 7, amp: q > 0 && q < 1 ? .6 : 0 } }); }
  // 6 何度も考える：小さな「？」が頭のまわりに増える
  function s6(g, t) { const n = V.think.filter(q => q <= t).length; halo(g, 500, 800, 430, .2 + .05 * n); for (let i = 0; i < Math.min(9, n); i++) { const a = -Math.PI / 2 + i * .75 + (t - X[5]) * .35, r = 300 + (i % 2) * 70, x = 500 + Math.cos(a) * r * 1.05, y = 760 + Math.sin(a) * r * .8, q = seg(t, V.think[i] - .05, V.think[i] + .18, E.back); at(g, x, y, Math.sin(a) * .1, q * (.55 + .02 * i), () => { g.fillStyle = rgb([70, 46, 58]); g.strokeStyle = rgb(PK); g.lineWidth = 6; C.rr(g, -82, -104, 164, 208, 20); g.fill(); g.stroke(); text(g, '？', 0, 4, { f: L.F, w: 600, size: 130, fill: rgb(CR), align: 'center', nolog: 1 }); }); } figure(g, t, 500, 1, B0, 1, { s: 620, q: { arm: 'hang', tilt: .12 } }); }
  // 7 答え：すき間を残したまま、紙が開く
  function s7(g, t) { const ar = one('arrive'), R = 1700 * seg(t, ar, ar + 1.1, E.io2), c = cold(t); if (R > 0) { g.fillStyle = rgb(mc(CR, PK, .14)); g.beginPath(); g.arc(500, HY, R, 0, 7); g.fill(); } pair(g, t, 96, 1, c); }
  // 8 あなたの中の一歩：足あとは続き、最後の一歩だけ、まだ
  function s8(g, t) { const c = 0, STEP = V.step, n = STEP.filter(q => q <= t).length, la = one('last'); halo(g, 700, GY, 180, seg(t, la - .1, la + .2) * .8); for (let i = 0; i < 6; i++) { if (i < n) { const x = 335 + i * 55, y = GY + 34 + (i % 2) * 24; g.fillStyle = rgb(WI, .78); g.beginPath(); g.ellipse(x, y, 24, 11, 0, 0, 7); g.fill(); } } g.save(); g.setLineDash([9, 8]); g.strokeStyle = rgb(WI, .9); g.lineWidth = 5 + 2 * Math.sin(t * 7) * seg(t, la, la + .2); g.beginPath(); g.ellipse(690, GY + 46, 34, 16, 0, 0, 7); g.stroke(); g.restore(); figure(g, t, 225, 1, A0, c, { s: 640, q: { arm: 'point', tilt: -.03 } }); const hy = GY + 6 - .765 * 640, hx = 225 + 205; halo(g, hx, hy, 120 + 20 * Math.sin(t * 3), .9, [236, 150, 150]); ball(g, hx, hy, 17, 1); figure(g, t, 860, -1, B0, c, { s: 560, q: { arm: 'hang', tilt: .04 } }); }
  const SC = [s1, s2, s3, s4, s5, s6, s7, s8];
  STY.film({ id: 'w-iroke', style: 'R03', topic: '色気', D: S.D, setup: () => { L.setup(); P = RADIO.pages({ b: ['ぎりぎり'], c: ['色気も'], e: ['分からない'], g: ['見せる'] }); },
    draw(g, t) {
      const c = cold(t), ink = rgb(mc(IN, CR, c)), ac = rgb(mc(WI, [238, 176, 172], c)); g.fillStyle = rgb(mc(CR, IN, c * .97)); g.fillRect(0, 0, W, H); let i = 0; while (i < SC.length - 1 && t >= X[i + 1]) i++; night(g, t, c);
      const f = i && i !== 4 ? seg(t, X[i], X[i] + .35, E.sine) : 1; if (f < 1) fade(g, 1 - f, () => SC[i - 1](g, X[i] - .001)); fade(g, f, () => SC[i](g, t));
      const h = (rows, z) => L.head(g, t, rows, z, ink, ac);
      h([['色気の正体は、', -1], ['距離。', -.9, 150]], X[1]); h([['ぎりぎりまで、', kw('b', 'ぎりぎり') - .1], ['重ならない。', kw('b', '重ならない') - .1, 116]], X[2]); h([['重なると、', kw('c', '重な') - .1], ['消える。', one('out') - .05, 150]], X[3]); h([['実験でも、', S.t.d - .05], ['似ていた。', kw('d', '似た') - .1, 130]], X[4]); h([['分からない人に、', S.t.e - .05], ['惹かれる。', one('turn') - .05, 130]], X[5]); h([['何度も、', S.t.f - .05], ['考える。', kw('f', '何度も') - .05, 130]], X[6]); h([['色気は、', S.t.g - .05], ['残した距離。', one('answer') - .05, 124]], X[7]); h([['最後の一歩は、', S.t.h - .05], ['あなたの中に。', one('last') - .1, 108]], S.D + 9);
      L.src(g, t, '九鬼周造『「いき」の構造』（1930）／灯りはたとえ', kw('b', '哲学') , X[3], ink); L.src(g, t, 'Whitchurch ほか (2011)／女子学生の実験', X[3] + .4, X[5], ink);
      L.subs(g, t, P, ink); L.grain(g);
      const lp = seg(t, S.D - .32, S.D - .03, E.io2); if (lp > 0) fade(g, lp, () => { g.fillStyle = rgb(mc(CR, IN, .97)); g.fillRect(0, 0, W, H); s1(g, 0); L.head(g, t - S.D, [['色気の正体は、', -1], ['距離。', -.9, 150]], 9, rgb(CR), rgb([238, 176, 172])); L.grain(g); });
    } });
})();
