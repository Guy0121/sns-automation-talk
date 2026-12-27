/* R03-A ★ひな形（ダミーの題材）。時刻は S（声）からだけ取る。1 本に比喩は 1 つだけ（ここでは 灯りの球＝つながり、輪郭＝自分）。同じ物を最後まで追わせ、意味は大きさ・色・輪郭の変化で言う。
   cold 0（紙の明るさ）〜1（夜）が全部の色を決める。場面の差し替えは、溶かしてつなぐ */
(function () {
  const { W, H, E, seg, clamp, mix, fade, text, hash } = C, L = LAMPS, { WI, PK, CR, IN, GY, rgb, mc, man, self, ball } = L, V = S.ev, X = S.cut, kw = S.kw, one = k => V[k][0]; let P;
  const CA = FIG.CAST[1], CB = FIG.CAST[2], PX = [250, 600, 860], HY = 860, pos = i => [PX[i] + (i ? -34 : 44), HY + (i ? 40 : 0)];
  const cold = t => t < X[1] ? 1 - seg(t, X[1] - .5, X[1] + .1, E.io2) : t < X[2] ? 0 : t < X[5] ? seg(t, ...V.cold[0], E.io2) : 1 - .97 * seg(t, one('arrive') - .1, one('arrive') + 1.3, E.io2);      // ← 気持ちの明暗をここだけで決める
  const halo = (g, x, y, r, k, col = PK) => { if (k <= .01) return; const b = g.createRadialGradient(x, y, 10, x, y, r); b.addColorStop(0, rgb(col, .75 * k)); b.addColorStop(.6, rgb(col, .28 * k)); b.addColorStop(1, rgb(col, 0)); g.fillStyle = b; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const floor = (g, x, w, k, col) => fade(g, k, () => { g.fillStyle = col; g.beginPath(); g.ellipse(x, GY + 10, w, w * .085, 0, 0, 7); g.fill(); });
  const night = (g, t, k) => { for (let i = 0; i < 30; i++) { g.fillStyle = rgb(CR, .26 * k); g.fillRect(hash(i + 30) * 1080 + Math.sin(t * .7 + i) * 26, ((hash(i) * 1500 + t * (24 + hash(i + 9) * 30)) % 1500) + 260, 7, 7); } };
  // 球の飛び方：T[k] の瞬間に hold(k) の手へ届く（音の鈴と同じ時刻）
  const fly = (t, T, hold, first) => { let k = 0; while (k < T.length && t >= T[k]) k++; const from = pos(k ? hold(k - 1) : first); if (k >= T.length) return from; const d = S.beat * .66, q = clamp((t - (T[k] - d)) / d), to = pos(hold(k)), e = E.io2(q); return [mix(from[0], to[0], e), mix(from[1], to[1], e) - Math.sin(q * Math.PI) * 210]; };
  const lit = (t, T, hold, who) => T.reduce((v, q, k) => hold(k) === who && t >= q - .05 ? Math.max(v, Math.exp(-(t - q) * .9)) : v, 0);

  // 1 本音を一枚の絵で：となりに人がいるのに、自分だけ輪郭
  function s1(g, t) { const k = seg(t, one('alone') - .1, one('alone') + .5, E.io2); [1, 2].forEach(i => { floor(g, PX[i], 170, .5, rgb([10, 8, 10])); man(g, i === 1 ? CA : CB, PX[i], GY, 590, i === 1 ? 1 : -1, rgb([120, 48, 66]), { arm: 'point' }); }); const y = HY + 40 + Math.sin(t * 2) * 10; halo(g, 730, y, 520, .55); ball(g, 730, y, 44, 1); self(g, 215, GY + 6, 660, 1, { line: CR, fill: IN, w: 5, t, gap: .5 * k, edge: 1 - .3 * k, q: { tilt: .08 + .12 * k } }); }
  function trio(g, t, T, hold, first, q) { const c = cold(t), [bx, by] = fly(t, T, hold, first), body = rgb(mc(WI, [120, 48, 66], c)); [0, 1, 2].forEach(i => halo(g, PX[i], 1000, 330, .62 * lit(t, T, hold, i))); [1, 2].forEach(i => { floor(g, PX[i], 170, .22, rgb(WI)); man(g, i === 1 ? CA : CB, PX[i], GY, 590, i === 1 ? 1 : -1, body, { arm: 'point' }); }); floor(g, PX[0], 180, .22 * (1 - c), rgb(WI)); self(g, PX[0], GY + 6, 650, 1, { line: mc(IN, CR, c), fill: mc(mc(CR, PK, .5 * lit(t, T, hold, 0)), IN, c), w: 5, t, q }); ball(g, bx, by, 44, c); }
  // 2 満ちている時：明るい紙、球が三人を回る
  function s2(g, t) { trio(g, t, V.ring, k => [1, 2, 0][k % 3], 0, {}); }
  // 3 失う時：球が自分だけを飛ばし、紙が夜に変わる
  const T3 = [one('last_in'), ...V.skip];
  function s3(g, t) { trio(g, t, T3, k => k === 0 ? 0 : k % 2 ? 1 : 2, 2, { arm: 'hang', tilt: .02 + .16 * seg(t, kw('c', '来なく') - .2, X[3], E.io2) }); }
  // 4 薄れる：足場 → 色 → 輪郭。言葉が出て、散って消える
  function s4(g, t) { const [f1, f2, f3] = V.fade3, a = seg(t, f1 + .15, f1 + 1.2, E.sine), b = seg(t, f2 + .15, f2 + 1.2, E.sine), c = seg(t, f3 + .1, X[4] + .2, E.sine), x = 300; halo(g, x, 1010, 460, .34 * (1 - b)); floor(g, x, 250, 1 - a, rgb(PK, .55)); self(g, x, GY + 6 + 26 * a + Math.sin(t * 1.4) * 9 * a, 780, 1, { line: CR, fill: mc([158, 78, 92], IN, b), solid: 1 - .75 * b, edge: 1 - .55 * c, gap: .72 * c, t, w: 5, q: { tilt: .16 + .06 * c } });
    ['足場', '色', '輪郭'].forEach((s, i) => { const u = V.fade3[i], k = seg(t, u - .12, u + .25, E.sine), o = 1 - .8 * seg(t, u + .45, u + 1.5, E.sine); [...s].forEach((ch, j) => fade(g, k * o, () => text(g, ch, 620 + j * 118 + (1 - o) * (hash(i * 5 + j) - .3) * 50, 760 + i * 190 - (1 - o) * 40, { f: L.F, w: 600, size: 104, fill: rgb(CR), k: j ? '' : 'word' }))); }); }
  // 5 意味が変わる：胸の灯が鳴り、遠くに灯りがともり、輪郭が戻る
  function s5(g, t) { const w = seg(t, ...V.whole[0], E.io2), x = 330, cx = x + 22, cy = 838, sg = one('sign'); for (let i = 0; i < 16; i++) { const a = sg - .6 + i * .09, k = seg(t, a, a + .6, E.sine); halo(g, 500 + hash(i * 3.1) * 480, 640 + hash(i * 7.7) * 560, 74, .6 * k); } V.bell.forEach(q => { const k = clamp((t - q) / 1.25); if (k > 0 && k < 1) { g.strokeStyle = rgb(mc([226, 104, 116], CR, w), (1 - k) * .8); g.lineWidth = 7 * (1 - k) + 1.5; g.beginPath(); g.arc(cx, cy, 40 + 520 * E.out2(k), 0, 7); g.stroke(); } }); self(g, x, GY + 6, 780, 1, { line: CR, fill: mc(IN, [158, 78, 92], w), solid: mix(.6, 1, w), gap: .6 * (1 - w), edge: mix(.7, 1, w), w: 5, t, q: { tilt: mix(.16, -.05, w) } }); floor(g, x, 250, w * .8, rgb(PK, .5)); const pu = Math.exp(-(t - (V.bell.filter(q => q <= t).pop() || -9)) * 3.2); halo(g, cx, cy, 130 + 60 * pu, .75, mc([226, 84, 100], PK, w)); ball(g, cx, cy, 22 + 8 * pu, 1); }
  // 6 渡す：もらう側だった自分が、となりへ渡す。届いた瞬間に紙が明るく開く
  function s6(g, t) { const [a, z] = V.give[0], q = seg(t, a, z, E.io2), ar = one('arrive'), k = seg(t, ar - .05, ar + .5, E.io2), R = 1500 * seg(t, ar, ar + 1.3, E.io2); if (R > 0) { g.fillStyle = rgb(mc(CR, PK, .16)); g.beginPath(); g.arc(790, 880, R, 0, 7); g.fill(); } const bx = mix(340, 752, q), by = 890 - Math.sin(q * Math.PI) * 230; halo(g, bx, by, 460, .5); self(g, 290, GY + 6, 680, 1, { line: mc(CR, IN, k), fill: mc([158, 78, 92], WI, k), w: 5, t, q: { arm: q < .9 ? 'point' : 'hang', tilt: -.04 } }); self(g, 830, GY + 6, 610, -1, { sp: FIG.CAST[3], line: mc(CR, IN, k), fill: mc(IN, [150, 76, 88], k), solid: mix(.5, 1, k), edge: mix(.55, 1, k), gap: .5 * (1 - k), w: 5, t, q: { arm: k > .5 ? 'point' : 'hang', tilt: mix(.2, -.06, k) } }); ball(g, bx, by, 46, 1 - k); }
  const SC = [s1, s2, s3, s4, s5, s6];
  STY.film({ id: 'w-__SLUG__', style: 'R03', topic: 'ひな形', D: S.D, setup: () => { L.setup(); P = RADIO.pages({ c: ['ふいに'], d: ['輪郭'], e: ['合図'], f: ['弱い'] }); },   // 長い行を 2 枚に分ける語
    draw(g, t) {
      const c = cold(t), ink = rgb(mc(IN, CR, c)), ac = rgb(mc(WI, [238, 176, 172], c)); g.fillStyle = rgb(mc(CR, IN, c * .97)); g.fillRect(0, 0, W, H); let i = 0; while (i < SC.length - 1 && t >= X[i + 1]) i++; night(g, t, c);
      const f = i ? seg(t, X[i], X[i] + .35, E.sine) : 1, keep = i === 2; if (f < 1 && !keep) fade(g, 1 - f, () => SC[i - 1](g, X[i] - .001)); fade(g, keep ? 1 : f, () => SC[i](g, t));
      const h = (rows, z) => L.head(g, t, rows, z, ink, ac);      // 見出し 2 行：[文, 出る時刻, 大きさ]
      h([['となりにいても、', -1], ['心は、ひとり。', -.9, 118]], X[1]); h([['三人で、', kw('b', '三人') - .1], ['灯りを回す。', kw('b', '灯り') - .1]], X[2]); h([['ふいに、', kw('c', 'ふいに') - .1], ['来なくなる。', kw('c', '来なく') - .1]], X[3]); h([['ひとつずつ、', S.t.d - .05], ['薄れていく。', one('fade3') - .1]], X[4]); h([['その寒さは、', S.t.e - .05], ['合図。', one('sign') - .05, 150]], S.t.f - .05); h([['弱いからでは、', kw('f', '弱い') - .1], ['ない。', kw('f', 'ありません') - .1, 150]], X[5]); h([['次の灯りは、', S.t.g - .05], ['となりへ。', kw('g', 'となり') - .1, 130]], S.D + 9);
      L.src(g, t, '出典（著者 年）／図は心の動きのたとえ', X[1] + .3, X[5], ink); L.subs(g, t, P, ink); L.grain(g);
    } });
})();
