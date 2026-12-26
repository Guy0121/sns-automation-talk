/* R03-A「無視されると、なぜあんなに痛いのか」。灯りの球＝つながり、輪郭＝自分。時刻は全部 S（声）から。
   1 機械どうしが球を回し、自分は闇に　2 三人で回る（明るい）　3 自分にだけ来なくなり、紙が夜に変わる　4 足場・色・輪郭が順に消える　5 相手は機械だった → とげの人でも　6 胸の灯が鳴る、遠くに灯り　7 球を、隣のひとりへ */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, hash } = C, L = LAMPS, { WI, PK, CR, IN, GY, rgb, mc, man, self, ball, bot, thorn } = L, V = S.ev, X = S.cut, one = k => V[k][0], kw = S.kw; let P;
  const setup = () => { L.setup(); P = RADIO.pages({ c: ['ふいに'], d: ['ここに'], e: ['聞かされて'], g: ['警報'], h: ['弱い'] }); };
  const CA = FIG.CAST[1], CB = FIG.CAST[2], PX = [250, 600, 860], HY = 860;                 // 自分・A・B の立ち位置、球の高さ
  // 夜の深さ
  const cold = t => t < X[1] ? 1 - seg(t, X[1] - .5, X[1] + .1, E.io2) : t < X[2] ? 0 : t < X[6] ? seg(t, V.cold[0][0], V.cold[0][1], E.io2) : 1 - .97 * seg(t, one('arrive') - .1, one('arrive') + 1.3, E.io2);
  // 球：times[k] に hold[k] へ届く。飛ぶのは届く前の .62 拍
  const fly = (t, T, hold, pos, first) => { let k = 0; while (k < T.length && t >= T[k]) k++; const d = S.beat * .66, from = pos(k ? hold(k - 1) : first), n = k < T.length ? hold(k) : null; if (n === null) return from.concat(1); const q = clamp((t - (T[k] - d)) / d), to = pos(n), e = E.io2(q); return [mix(from[0], to[0], e), mix(from[1], to[1], e) - Math.sin(q * Math.PI) * 210, 1]; };
  const lit = (t, T, hold, who) => { let v = 0; T.forEach((q, k) => { if (hold(k) === who && t >= q - .05) v = Math.max(v, Math.exp(-(t - q) * .9)); }); return v; };
  const night = (g, t, k) => { for (let i = 0; i < 30; i++) { const yy = ((hash(i) * 1500 + t * (24 + hash(i + 9) * 30)) % 1500) + 260, xx = hash(i + 30) * 1080 + Math.sin(t * .7 + i) * 26; g.fillStyle = rgb(CR, .26 * k); at(g, xx, yy, t * .5 + i, 1, () => g.fillRect(-3.5, -3.5, 7, 7)); } };
  const floor = (g, x, w, k, col) => { if (k <= 0) return; g.save(); g.globalAlpha *= k; g.fillStyle = col; g.beginPath(); g.ellipse(x, GY + 10, w, w * .085, 0, 0, 7); g.fill(); g.restore(); };
  const halo = (g, x, y, r, k, col = PK) => { if (k <= .01) return; const b = g.createRadialGradient(x, y, 10, x, y, r); b.addColorStop(0, rgb(col, .75 * k)); b.addColorStop(.6, rgb(col, .28 * k)); b.addColorStop(1, rgb(col, 0)); g.fillStyle = b; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const pos = i => [PX[i] + (i ? -34 : 44), HY + (i ? 40 : 0)];

  function s1(g, t) { // 機械どうし
    const c = cold(t), hold = k => k % 2 ? 1 : 2, b = fly(t, V.toss, hold, pos, 1); halo(g, b[0], b[1], 520, .55); [1, 2].forEach(i => { floor(g, PX[i], 170, .5, rgb([10, 8, 10])); bot(g, PX[i], GY, 560, i === 1 ? 1 : -1, rgb(mc(WI, [150, 62, 80], lit(t, V.toss, hold, i))), rgb(CR)); }); ball(g, b[0], b[1], 44, 1);
    const h = seg(t, kw('a', '痛む') - .05, kw('a', '痛む') + .3, E.out3) * (1 - .6 * seg(t, kw('a', '痛む') + .4, X[1])); self(g, 215 + Math.sin(t * 1.1) * 3, GY + 6, 660, 1, { line: CR, fill: IN, w: 5, t, q: { tilt: .10 + .12 * h } }); crack(g, 232, 850, 1, h);
  }
  const crack = (g, x, y, s, k) => { if (k <= .02) return; g.save(); g.globalAlpha *= k; halo(g, x, y, 150 * s, .8, [190, 60, 80]); g.strokeStyle = rgb([232, 120, 128]); g.lineWidth = 7 * s; g.lineJoin = 'miter'; g.lineCap = 'round'; g.beginPath(); [[-6, -62], [12, -26], [-14, -2], [14, 26], [-8, 64]].forEach(([a, b], i) => i ? g.lineTo(x + a * s, y + b * s) : g.moveTo(x + a * s, y + b * s)); g.stroke(); g.restore(); };
  function trio(g, t, T, hold, first, me) { // 三人。me: 自分の状態
    const c = cold(t), b = fly(t, T, hold, pos, first), body = rgb(mc(WI, [120, 48, 66], c)); [0, 1, 2].forEach(i => halo(g, PX[i], 1000, 330, .62 * lit(t, T, hold, i) + (c > .1 && i ? .12 : 0))); [1, 2].forEach(i => { floor(g, PX[i], 170, .22, rgb(WI)); man(g, i === 1 ? CA : CB, PX[i], GY, 590, i === 1 ? 1 : -1, body, { arm: 'point', tilt: 0 }); }); floor(g, PX[0], 180, .22 * (1 - c), rgb(WI)); self(g, PX[0], GY + 6, 650, 1, Object.assign({ line: mc(IN, CR, c), fill: mc(mc(CR, PK, .5 * lit(t, T, hold, 0)), IN, c), w: 5, t }, me)); ball(g, b[0], b[1], 44, c);
  }
  function s2(g, t) { const hold = k => [1, 2, 0][k % 3], z = seg(t, X[1], X[1] + .7, E.out3); g.save(); g.globalAlpha *= z; g.strokeStyle = rgb(WI, .8); g.lineWidth = 6; C.rr(g, 60, 560, 900, 860, 44); g.stroke(); g.fillStyle = rgb(WI, .8); C.rr(g, 440, 1424, 140, 10, 5); g.fill(); g.restore(); trio(g, t, V.ring, hold, 0, { q: { arm: lit(t, V.ring, hold, 0) > .75 ? 'point' : 'hang' } }); }
  const T3 = [one('last_in'), ...V.skip], h3 = k => k === 0 ? 0 : k % 2 ? 1 : 2;
  function s3(g, t) { const c = cold(t), n = seg(t, V.cold[0][0], V.cold[0][0] + .8), dr = seg(t, kw('c', '来なく') - .2, X[3], E.io2); trio(g, t, T3, h3, 2, { q: { arm: dr < .3 ? 'point' : 'hang', tilt: .02 + .16 * dr }, solid: 1 }); }
  // 4 足場 → 色 → 輪郭
  const WD = ['居場所', '自信', '意味'];
  function s4(g, t) {
    const [f1, f2, f3] = V.fade3, g1 = seg(t, f1 + .15, f1 + 1.2, E.sine), g2 = seg(t, f2 + .15, f2 + 1.2, E.sine), g3 = seg(t, f3 + .1, X[4] + .2, E.sine), x = 300, z = 1 + .05 * seg(t, X[3], X[4], E.lin); g.save(); g.translate(300, 1100); g.scale(z, z); g.translate(-300, -1100);
    halo(g, x, 1010, 460, .34 * (1 - g2)); floor(g, x, 250 * (1 - .5 * g1), 1 - g1, rgb(PK, .55)); const sink = 26 * g1 + Math.sin(t * 1.4) * 9 * g1; self(g, x, GY + 6 + sink, 780, 1, { line: CR, fill: mc([158, 78, 92], IN, g2), solid: 1 - .75 * g2, edge: 1 - .55 * g3, gap: .72 * g3, t, w: 5, q: { tilt: .16 + .06 * g3 } }); g.restore();
    WD.forEach((s, i) => { const a = V.fade3[i], k = seg(t, a - .12, a + .25, E.sine), o = 1 - .82 * seg(t, a + .45, a + 1.5, E.sine); [...s].forEach((ch, j) => fade(g, k * o, () => text(g, ch, 590 + j * 118 + (1 - o) * (hash(i * 5 + j) - .3) * 50, 760 + i * 190 - (1 - o) * (18 + 40 * hash(i + j * 3)), { f: L.F, w: 600, size: 104, fill: rgb(CR), k: j ? '' : 'word' }))); });
  }
  // 5 機械だった／とげの人
  function s5(g, t) {
    const th = one('thorn'), m = seg(t, one('machine') - .1, one('machine') + .5, E.io2), q = seg(t, th - .1, th + .5, E.io2), hu = one('hurt'), T = [], b0 = X[4]; for (let k = 0; b0 + .3 + k * S.beat < X[5] + 1; k++) T.push(S.q(b0) + (k + 1) * S.beat); const hold = k => k % 2 ? 1 : 2, b = fly(t, T, hold, pos, 1); halo(g, b[0], b[1], 420, .45 * (1 - .3 * q));
    [1, 2].forEach(i => { const f = i === 1 ? 1 : -1; fade(g, Math.max(1 - m, q), () => { thorn(g, PX[i], GY, 590, q, rgb([84, 24, 40]), t); man(g, i === 1 ? FIG.CAST[4] : FIG.CAST[2], PX[i], GY, 590, f, rgb([120, 48, 66]), { arm: 'point' }); }); fade(g, m * (1 - q), () => bot(g, PX[i], GY, 570, f, rgb([134, 54, 72]), rgb(CR))); }); ball(g, b[0], b[1], 44, 1);
    const s = seg(t, one('same'), one('same') + .3, E.out3) * (1 - seg(t, th - .3, th)), h = Math.max(s * .8, seg(t, hu - .05, hu + .25, E.out3)); self(g, 215, GY + 6, 660, 1, { line: CR, fill: IN, solid: .8, gap: .35, edge: .85, w: 5, t, q: { tilt: .16 + .06 * h } }); crack(g, 236, 850, 1.05, h);
  }
  // 6 胸の灯＝警報。遠くの灯りが応える。やがて輪郭が戻る
  function s6(g, t) {
    const al = one('alarm'), [l0, l1] = V.lights[0], [w0, w1] = V.whole[0], w = seg(t, w0, w1, E.io2), cm = one('calm'), x = mix(500, 330, 0), cx = x + 22, cy = 838; for (let i = 0; i < 16; i++) { const a = l0 + (l1 - l0) * i / 16, k = seg(t, a, a + .6, E.sine), px = 470 + hash(i * 3.1) * 520, py = 640 + hash(i * 7.7) * 560, d = 1 + .2 * Math.sin(t * 2 + i); halo(g, px, py, 74 * d, .55 * k); g.fillStyle = rgb([255, 240, 222], .85 * k); g.beginPath(); g.arc(px, py, 7, 0, 7); g.fill(); }
    V.bell.forEach((q, i) => { [0, .16].forEach(o => { const k = clamp((t - q - o) / 1.25); if (k > 0 && k < 1) { g.strokeStyle = rgb(mc([226, 104, 116], CR, w), (1 - k) * .8 * (1 - .6 * w)); g.lineWidth = 7 * (1 - k) + 1.5; g.beginPath(); g.arc(cx, cy, 40 + 520 * E.out2(k), 0, 7); g.stroke(); } }); });
    self(g, x, GY + 6, 780, 1, { line: CR, fill: mc(IN, [158, 78, 92], w), solid: mix(.6, 1, w), gap: .6 * (1 - w), edge: mix(.7, 1, w), w: 5, t, q: { tilt: mix(.16, -.05, w) } }); floor(g, x, 250, w * .8, rgb(PK, .5)); const last = V.bell.filter(q => q <= t).pop() || -9, pu = Math.exp(-(t - last) * 3.2); halo(g, cx, cy, 130 + 60 * pu, .75, mc([226, 84, 100], PK, w)); ball(g, cx, cy, 22 + 8 * pu, 1);
  }
  // 7 隣へ
  function s7(g, t) {
    const [a, z] = V.give[0], q = seg(t, a, z, E.io2), ar = one('arrive'), k = seg(t, ar - .05, ar + .5, E.io2), c = cold(t), R = 1500 * seg(t, ar, ar + 1.3, E.io2); if (R > 0) { g.fillStyle = rgb(mc(CR, PK, .16)); g.beginPath(); g.arc(790, 880, R, 0, 7); g.fill(); }
    const bx = mix(340, 752, q), by = mix(880, 900, q) - Math.sin(q * Math.PI) * 230, warm = mc(IN, CR, 1 - k); halo(g, bx, by, 460, .5); floor(g, 290, 210, .5, rgb(PK, .5)); floor(g, 820, 210, .5 * k, rgb(PK, .6));
    self(g, 290, GY + 6, 680, 1, { line: mc(CR, IN, k), fill: mc([158, 78, 92], WI, k), w: 5, t, q: { arm: q < .9 ? 'point' : 'hang', tilt: -.04 } }); self(g, 830, GY + 6, 610, -1, { sp: FIG.CAST[3], line: mc(CR, IN, k), fill: mc(IN, [150, 76, 88], k), solid: mix(.5, 1, k), edge: mix(.55, 1, k), gap: .5 * (1 - k), w: 5, t, q: { arm: k > .5 ? 'point' : 'hang', tilt: mix(.2, -.06, k) } }); ball(g, bx, by, 46, 1 - k);
  }
  const SC = [s1, s2, s3, s4, s5, s6, s7];
  function draw(g, t) {
    const c = cold(t), bg = mc(CR, IN, c * .97), ink = rgb(mc(IN, CR, c)), ac = rgb(mc(WI, [238, 176, 172], c)); g.fillStyle = rgb(bg); g.fillRect(0, 0, W, H); let i = 0; while (i < 6 && t >= X[i + 1]) i++; night(g, t, c); const f = (i ? seg(t, X[i], X[i] + .35, E.sine) : 1); if (f < 1 && i && i !== 2) { fade(g, 1 - f, () => SC[i - 1](g, X[i] - .001)); } fade(g, i === 2 ? 1 : f, () => SC[i](g, t));
    const h = (r, z) => L.head(g, t, r, z, ink, ac); h([['相手が機械でも、', -1], ['無視は、痛い。', -.9, 118]], X[1]); h([['三人で、', kw('b', '三人') - .1], ['球を回す。', kw('b', '球を') - .1]], X[2]); h([['ふいに、', kw('c', 'ふいに') - .1], ['来なくなる。', kw('c', '来なく') - .1]], X[3]); h([['それだけで、', S.t.d - .05], ['薄れていく。', one('fade3') - .1]], X[4]);
    h([['機械だと、', kw('e', '人では') - .1], ['知っていても。', kw('e', '聞かされて') - .1]], one('thorn')); h([['嫌いな人でも、', S.t.f - .1], ['やはり、痛い。', kw('f', 'やはり') - .1]], X[5]); h([['ひとりになる前の、', kw('g', 'ひとりに') - .1], ['警報。', one('alarm') - .05, 150]], S.t.h - .05); h([['弱いからでは、', kw('h', '弱い') - .1], ['ない。', kw('h', 'ありません') - .1, 150]], X[6]); h([['次の球は、', S.t.i - .05], ['となりの、だれかへ。', kw('i', 'となり') - .1, 88]], S.D + 9);
    L.src(g, t, '球を回す課題：120 の研究のまとめ（Hartgerink ほか 2015）', X[1] + .3, X[3], ink); L.src(g, t, 'Zadro ほか 2004', X[4] + .3, one('thorn') - .1, ink); L.src(g, t, 'Gonsalkorale & Williams 2007', one('thorn'), X[5], ink); L.src(g, t, '有力な説（Williams）／図は心の動きのたとえ', X[5] + .3, X[6], ink); L.subs(g, t, P, ink); L.grain(g);
  }
  STY.film({ id: 'w-ball', style: 'R03', topic: '無視の痛み', D: S.D, setup, draw });
})();
