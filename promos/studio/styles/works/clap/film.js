/* R10-B「拍手は、なぜうつるのか」。点 107 個＝実験の学生 107 人。番号は最後まで変わらない。時刻は全部 S（声）から。
   1 円に集まって拍手、一本の線（長さ）　2 六つの組　3 客席、ひとりが打つ　4 ばらばらの順にうつる、曲線が立ち上がる、席の近さは関係ない　5 つられてやめる　6 六本の長さ　7 円へ、うつる波　8 ひとりだけ止まる → 最初へ */
(function () {
  const { W, H, E, seg, clamp, mix, text, hash } = C, D = DOTS, { INK, GR, TL, BG, CX, CY } = D, V = S.ev, X = S.cut, N = 107, one = k => V[k][0], LEAD = 57;
  const PK = D.pack(N, 31), ST = D.seats(N), GP = D.groups(N), ORD = [LEAD, ...D.shuffle(N, 12).filter(i => i !== LEAD)], rank = []; ORD.forEach((v, k) => rank[v] = k); const OFF = D.shuffle(N, 77), off = []; OFF.forEach((v, k) => off[v] = k);
  const start = i => rank[i] === 0 ? one('first') : V.follow[rank[i] - 1], stop = i => V.stop[off[i]], R0 = 15.5;
  // 6 本の帯：i 番の点は帯 i%6 の何番目か。帯の右端が伸びるのに合わせて置かれる
  const LN = V.bar.map(([a, z]) => (z - a) / 1.5), rowOf = i => i % 6, colOf = i => Math.floor(i / 6), cnt = r => Math.floor(N / 6) + (r < N % 6 ? 1 : 0), RY = r => 540 + r * 118, bx = (r, u) => 110 + u * 780 * LN[r], BP = i => [bx(rowOf(i), colOf(i) / (cnt(rowOf(i)) - 1)), RY(rowOf(i))];
  const lp = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)], dly = i => hash(i * 1.7) * .28, go = (t, t0, i, d = .95) => seg(t, t0 + dly(i), t0 + dly(i) + d, E.io3);
  function pos(i, t) {
    if (t < X[1] - .1) return PK[i];
    let p = lp(PK[i], GP[i], go(t, X[1] - .1, i, 1.0)); if (t > X[2] - .15) p = lp(p, ST[i], go(t, X[2] - .15, i, .9));
    if (t > X[5] - .1) p = lp(p, BP(i), go(t, X[5] - .1, i, .7)); if (t > X[6] - .1) p = lp(p, PK[i], go(t, X[6] - .1, i, .9)); return p;
  }
  const FQ = 2 / S.beat, wave = (i, t) => { const ph = hash(i * 7.31) * .8, u = (t * FQ * (1 + (hash(i * 3.3) - .5) * .12) + ph) % 1; return Math.pow(Math.sin(u * Math.PI), .8); };
  function open(i, t) {                                                   // いま、どれだけ手が開いているか
    let a = 0; if (t < X[1] + .3) a = 1 - seg(t, X[1] - .35 + dly(i), X[1] + dly(i), E.io2); else if (t < X[5]) { const s = start(i); a = seg(t, s, s + .12, E.lin) * (1 - seg(t, stop(i), stop(i) + .12, E.lin)); if (rank[i] === 0 && t >= s && t < S.t.d) return Math.max(0, Math.sin((t - s) * FQ * Math.PI)) ** .8 * a; }
    else if (t >= X[6]) { const s = one('pass_') - .55 + Math.hypot(PK[i][0] - PK[LEAD][0], PK[i][1] - PK[LEAD][1]) / 640; a = seg(t, s, s + .15, E.lin); if (i === LEAD) a *= 1 - seg(t, one('last') - .05, one('last') + .1, E.lin) * (1 - seg(t, S.D - .5, S.D - .1, E.lin)); }
    return a * wave(i, t);
  }
  function draw(g, t) {
    g.fillStyle = BG; g.fillRect(0, 0, W, H);
    // 1 長さの線
    const z1 = 1 - seg(t, X[1] - .3, X[1], E.io2); if (z1 > 0) { g.save(); g.globalAlpha = z1; const e = D.line(g, [[150, 1250], [850, 1250]], seg(t, .15, X[1] - .5, E.io2), GR, 3); if (e) D.disc(g, e[0], e[1], 8, INK); D.disc(g, 150, 1250, 5, GR); g.restore(); }
    // 4・5 曲線：打っている人の数（ゆっくり → 一気 → ゆっくり → 落ちる）
    if (t > X[3] && t < X[5] + .4) { const [c0, c1] = V.curve[0], [f0, f1] = V.stopcurve[0], sg = u => 1 / (1 + Math.exp(-(u - .5) * 10)), up = Array.from({ length: 61 }, (_, k) => [130 + k / 60 * 420, 1296 - 130 * sg(k / 60)]), dn = Array.from({ length: 61 }, (_, k) => [600 + k / 60 * 270, 1166 + 130 * sg(k / 60)]); g.save(); g.globalAlpha = seg(t, X[3], X[3] + .3) * (1 - seg(t, X[5] - .1, X[5] + .25)); g.strokeStyle = 'rgba(150,155,155,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(130, 1312); g.lineTo(870, 1312); g.stroke(); let e = D.line(g, up, (t - c0) / (c1 - c0), INK, 4); const m = seg(t, c1, f0, E.lin); if (m > 0) e = D.line(g, [up[60], dn[0]], m, INK, 4); if (t > f0) e = D.line(g, dn, (t - f0) / (f1 - f0), INK, 4); if (e) D.disc(g, e[0], e[1], 11, TL); g.restore(); }
    // 席の近さは関係ない：最初のひとりの周りに、ひと筆の円
    const nr = one('near'), ne = X[4]; if (t > nr && t < ne) { const [x, y] = ST[LEAD], k = seg(t, nr, nr + .8, E.io2); g.save(); g.globalAlpha = 1 - seg(t, ne - .35, ne); g.strokeStyle = TL; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, 122, -Math.PI / 2, -Math.PI / 2 + 6.4 * k); g.stroke(); g.restore(); }
    // 6 帯の線
    if (t > X[5] && t < X[6] + .3) V.bar.forEach(([a, z], r) => { g.save(); g.globalAlpha = 1 - seg(t, X[6] - .1, X[6] + .2); D.line(g, [[bx(r, 0), RY(r)], [bx(r, 1), RY(r)]], seg(t, a, z, E.io2), INK, 3); g.restore(); });
    for (let i = 0; i < N; i++) {
      let [x, y] = pos(i, t), r = R0, col = INK; const o = open(i, t);
      if (t > X[2] && t < X[5] + .3) { const on = seg(t, start(i), start(i) + .15) * (1 - seg(t, stop(i), stop(i) + .4)), still = seg(t, X[2] + .2, X[2] + .8) * (1 - seg(t, X[5] - .1, X[5] + .3)); const k = still * (1 - on), c = Math.round(mix(23, 178, k)); col = `rgb(${c},${Math.round(mix(26, 183, k))},${Math.round(mix(26, 181, k))})`; r = mix(R0, 12.5, k); }
      if (t > X[5]) { const u = go(t, X[5] - .1, i, .7) * (1 - go(t, X[6] - .1, i, .9)); r = mix(r, 10.5, u); }
      if (i === LEAD) { const a = Math.max(seg(t, one('first') - .5, one('first') - .1) * (1 - seg(t, X[5] - .3, X[5])), seg(t, X[6] + .2, X[6] + .6) * (1 - seg(t, S.D - .5, S.D - .06))); if (a > 0) { col = `rgb(${Math.round(mix(23, 48, a))},${Math.round(mix(26, 127, a))},${Math.round(mix(26, 125, a))})`; r = mix(r, 21, a * (t > X[6] ? .35 + .65 * seg(t, one('last'), one('last') + .4, E.back) * (1 - seg(t, S.D - .5, S.D - .06)) : 1)); } }
      D.clap(g, x, y, r, o * .92, col);
      if (t > one('first') && t < X[4] && rank[i] % 4 === 0) D.ring(g, x, y, t, start(i), rank[i] ? 58 : 190, rank[i] ? .5 : 1.3, rank[i] ? GR : TL);
    }
    { const [x, y] = PK[LEAD]; D.ring(g, x, y, t, one('pass_'), 420, 1.2, TL, 3); D.ring(g, x, y, t, one('last'), 150, 1.1); }
    const s = (rows, z, o) => D.say(g, t, rows, z, o), k = S.kw;
    s([['拍手の長さは、', -1], ['出来ばえだけでは決まらない。', -.9]], X[1]); s([['107人の学生に、', S.t.b - .1], ['発表を聞かせた。', k('b', '発表') - .1]], X[2]); s([['ひとりが、', k('c', 'ひとりが') - .1], ['手を打つ。', k('c', '手を打つ') - .1]], X[3]);
    s([['打つ人が増えるほど、', S.t.d - .1], ['次のひとりも、打ちはじめる。', k('d', '次の') - .1]], S.t.e - .05); s([['席の近さは、', S.t.e - .02], ['関係なかった。', k('e', '関係') - .1]], X[4]); s([['やめるときも、', S.t.f - .1], ['つられてやめる。', k('f', 'つられて') - .1]], X[5]);
    s([['同じくらい良い発表でも、', k('g', '同じ') - .1], ['長さはばらばら。', k('g', '長さ') - .1]], X[6]); s([['拍手は、感想である前に、', S.t.h - .1], ['うつるもの。', one('pass_') - .1]], X[7]); s([['次の拍手で、最初に', S.t.i - .1], ['やめるのは、だれだろう。', k('i', 'やめる') - .1]], S.D + 9);
    const src = (str, a, z) => { const q = Math.min(seg(t, a, a + .4), 1 - seg(t, z - .2, z)); if (q > 0) { g.save(); g.globalAlpha = q; text(g, str, 500, 1590, { f: D.F, w: 500, size: 28, fill: '#6b7070', align: 'center', k: 'src' }); g.restore(); } }; src('Mann ほか 2013 の実験（図は模式図）', X[1] + .2, X[3]); src('打っている人の数', X[3] + .4, X[5]); src('ひとり 9〜15 回が多いが、30 回を超えることも', X[5] + .3, X[6]);
  }
  STY.film({ id: 'w-clap', style: 'R10', topic: '拍手', D: S.D, draw });
})();
