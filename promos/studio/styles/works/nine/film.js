/* P02-A「なぜ、値上げしたら売れたのか」。時刻は全部 S（声）から。
   1 値札が $34→$39 に返り、袋を持った客が 3 人→4 人　2 カタログの値段だけ貼り替える　3 34／39／44 の売れ方（3：4：3）、9 に印　4 目が左から読む → 左端の 3 と 2 → 硬貨 1 枚と 20 枚
   5 頭の中に 9 の札がたまる → 初めての品ほど効く　6 服より先に、大きな 9 が目に入る　7 980円 が 1000円 に返る → 最初の絵へ */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, hash, step, blit } = C, N = PAPER, { TEAL, CREAM, INK, YEL, HF, A, bg, person, me, bagY, tag, flipTag, marker, head, note, label, rays, flat } = N, V = S.ev, X = S.cut, one = k => V[k][0]; let P;
  const setup = () => { N.setup(); P = N.pages({ b: ['三十九'], c: ['効いた'], e: ['一セント', '二十セント'], f: ['見慣れる'], h: ['数字'], i: ['千円'] }); };
  const cam = (g, x, y, z, fn) => { g.save(); g.translate(x, y); g.scale(z, z); g.translate(-x, -y); fn(); g.restore(); };
  const drop = (t, t0, d = .2) => { const k = seg(t, t0 - .16, t0, E.in3), s = t > t0 ? .14 * Math.exp(-(t - t0) * 14) * Math.cos((t - t0) * 30) : 0; return [k, s]; };
  const rail = g => { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(-60, 640, 1200, 16); const b = g.createLinearGradient(0, 618, 0, 642); b.addColorStop(0, '#f2f2f2'); b.addColorStop(1, '#5a5a5a'); g.fillStyle = b; g.fillRect(-60, 618, 1200, 22); };

  // 1・7 服と値札（同じ構図）
  function stage(g, t, z, sway) { bg(g, 't'); cam(g, 500, 1000, z, () => { rail(g); at(g, 330, 612, sway, .98, () => blit(g, A.dress, 0, 0, 0, 1, .5, .02)); }); }
  function s1(g, t) {
    const f = one('flip'), m = one('more'), z = 1.02 + .05 * seg(t, 0, X[1], E.lin), sw = .02 * Math.sin(t * 5) + .10 * Math.exp(-Math.max(0, t - f) * 4) * Math.sin(Math.max(0, t - f) * 13); stage(g, t, z, sw);
    cam(g, 500, 1000, z, () => { const q = seg(t, f - .14, f + .14, E.io3), pop = t > f ? .10 * Math.exp(-(t - f) * 9) : 0; g.strokeStyle = CREAM; g.lineWidth = 5; g.beginPath(); g.moveTo(420, 800); g.quadraticCurveTo(470, 900, 492, 880); g.stroke(); flipTag(g, '$34', '$39', 716, 884, .92 + pop, q, { k: 'c', size: 176, r: -.05 + sw * .6, after: { k: 'y', fillOf: i => INK } });
      const up = seg(t, f + .04, f + .3, E.back2); if (up > 0) at(g, 928, 700, 0, up, () => { g.fillStyle = YEL; g.strokeStyle = INK; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -62); g.lineTo(52, 0); g.lineTo(22, 0); g.lineTo(22, 58); g.lineTo(-22, 58); g.lineTo(-22, 0); g.lineTo(-52, 0); g.closePath(); g.stroke(); g.fill(); }); rays(g, 716, 884, t, f, 250, YEL); });
    // 客：3 人が袋を持って出ていく。値上げのあと、4 人目が飛び込む
    const G = 1476; for (let i = 0; i < 3; i++) { const x = 170 + i * 205 + 10 * Math.sin(t * 3 + i), hop = t > V.sold[i] ? Math.max(0, Math.sin(clamp((t - V.sold[i]) / .26) * Math.PI)) * 34 : 0; person(g, i + 1, x, G - hop, .84, step(t, 12), 1); bagY(g, x + 62, G - 176 - hop, .78, Math.sin(t * 6 + i) * .06); }
    const k = seg(t, m - .22, m, E.in2); if (k > 0) { const s = t > m ? .16 * Math.exp(-(t - m) * 11) : 0; at(g, mix(1240, 822, k), G - Math.sin(k * Math.PI) * 190, (1 - k) * .3, [1 + s * .6, 1 - s], () => { me(g, A.meStand, 0, 0, .9, 0, 1); bagY(g, 66, -190, .84); }); rays(g, 822, G - 190, t, m, 170, YEL); }
    head(g, '値上げしたら、', 76, 208, { size: 92, k: 'k', r: -.022 }, t, -1, X[1] - .02); head(g, '3割多く売れた', 70, 384, { size: 118, r: .010, mk: [0, 2, m] }, t, -.9, X[1] + .02);
  }

  // 2 カタログ：値段だけを貼り替える
  function s2(g, t) {
    const s = one('stick'), z = mix(1.10, 1.0, seg(t, X[1], X[1] + .5, E.out3)) + .05 * seg(t, X[1] + .5, X[2], E.lin); bg(g, 't'); cam(g, 500, 960, z, () => { g.save(); g.translate(500, 990); g.rotate(-.025); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 40; g.shadowOffsetY = 20; g.fillStyle = '#fffdf6'; g.fillRect(-456, -500, 912, 1000); g.shadowColor = 'transparent'; g.drawImage(A.c, 100, 100, 880, 960, -440, -484, 880, 968); const sp = g.createLinearGradient(-70, 0, 70, 0); sp.addColorStop(0, 'rgba(0,0,0,0)'); sp.addColorStop(.5, 'rgba(0,0,0,.30)'); sp.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sp; g.fillRect(-70, -484, 140, 968);
        g.fillStyle = TEAL; g.fillRect(-412, -452, 356, 700); blit(g, A.dress, -234, -96, 0, .92); text(g, 'CATALOG', 58, -408, { f: HF, size: 62, fill: INK, ls: 0, k: 'cat' }); g.fillStyle = 'rgba(23,29,29,.55)'; for (let i = 0; i < 5; i++) g.fillRect(58, -332 + i * 34, 340 - (i === 4 ? 130 : hash(i) * 40), 11); g.fillStyle = 'rgba(23,29,29,.35)'; for (let i = 0; i < 3; i++) g.fillRect(-412, 290 + i * 34, 356 - i * 60, 11); g.fillRect(58, 380, 330, 11); g.fillRect(58, 414, 240, 11);
        tag(g, '$34', 218, 30, .70, { k: 'c', size: 180 }); marker(g, 116, 32, 236, 20, seg(t, s - .5, s - .22, E.io3), 6, INK); const k = seg(t, s - .18, s, E.in3); if (k > 0) { const b = t > s ? .10 * Math.exp(-(t - s) * 12) : 0; at(g, mix(420, 226, k), mix(-300, 176, k), mix(.6, -.07, k), mix(1.7, 1, k) * (1 - b), () => tag(g, '$39', 0, 0, .84, { size: 180 })); rays(g, 226, 176, t, s, 230, INK); } g.restore(); });
    head(g, '同じ服で、', 76, 196, { size: 92, k: 'k', r: -.018 }, t, X[1] + .18, X[2]); head(g, '値段だけ変えた。', 70, 364, { size: 104, mk: [0, 2, s] }, t, S.kw('b', '三十四'), X[2]); fade(g, seg(t, X[1] + .4, X[1] + .7), () => note(g, '米・婦人服カタログの実験（2003）', 92, 1444, { size: 27, fill: 'rgba(23,29,29,.85)' }));
  }

  // 3 三つの値段と、売れた数
  const COL = [202, 500, 798], BASE = 1396, ST = [[0, 1, 2], [3, 4, 5, 6]];
  function s3(g, t) {
    const n = one('nine'), hot = seg(t, n - .05, n + .2, E.out3); bg(g, 'c'); const z = 1 + .03 * seg(t, X[2], X[3], E.lin); cam(g, 500, 1000, z, () => {
      if (hot > 0) { g.fillStyle = YEL; g.fillRect(COL[1] - 146, BASE + 26 - 1010 * hot, 292, 1010 * hot); } g.fillStyle = INK; g.fillRect(48, BASE + 20, 904, 10);
      const pile = (c, ts) => ts.forEach((t0, i) => { const [k, s] = drop(t, t0); if (k <= 0) return; const y = BASE - 72 - i * 150; at(g, COL[c] + (hash(c * 7 + i) - .5) * 18, mix(y - 700, y, k), (hash(c + i * 3) - .5) * .10 + (1 - k) * .3, [1 + s, 1 - s], () => { at(g, 0, 0, Math.PI / 2, .60, () => blit(g, A.mini, 0, 0)); }); }); pile(0, ST[0].map(i => V.stack[i])); pile(1, ST[1].map(i => V.stack[i])); pile(2, V.stack4);
      ['$34', '$39', '$44'].forEach((s, i) => { const t0 = i < 2 ? X[2] + .1 + i * .1 : one('card4'), k = seg(t, t0 - .12, t0 + .12, E.back); if (k > 0) at(g, COL[i], 640, 0, k * (i === 1 ? 1 + .16 * hot : 1), () => tag(g, s, 0, 0, .50, { k: i === 1 && hot > .5 ? 'y' : 'c', size: 190, r: [-.05, .03, .05][i] })); });
      if (hot > 0) { const q = seg(t, n, n + .34, E.io3); g.strokeStyle = TEAL; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.ellipse(COL[1] + 74, 636, 66, 84, .2, -1.8, -1.8 + 6.9 * q); g.stroke(); rays(g, COL[1], 640, t, n, 190, TEAL); } });
    head(g, '44ドルでは？', 76, 196, { size: 96, k: 'k', r: -.018 }, t, S.kw('c', '四十四') - .1, S.kw('c', '効いた')); head(g, '増えない。', 70, 364, { size: 112 }, t, S.kw('c', '増え'), S.kw('c', '効いた') + .1); head(g, '効いたのは、', 76, 196, { size: 92, k: 'k', r: -.018 }, t, S.kw('c', '効いた'), X[3]); head(g, '「9」で終わる値段', 62, 364, { size: 102, mk: [1, 1, n] }, t, n, X[3]);
    note(g, '※売れ方の模式図。小さな実験だが、別の2つでも9の値段が増えた', 60, 1474, { size: 27, fill: 'rgba(23,29,29,.82)' });
  }

  // 4 左から読む → 左端だけが違って見える → 硬貨 1 枚と 20 枚
  function s4(g, t) {
    const [r0, r1] = V.read[0], te = S.t.e - .1, sh = seg(t, te, te + .4, E.io3); bg(g, 'c');
    if (t < te + .4) fade(g, 1 - sh, () => { const q = seg(t, r0, r1, E.io2), Z = mix(1.04, 1, seg(t, X[3], te, E.out2)); cam(g, 500, 1000, Z, () => { at(g, 500, 1010 - sh * 260, -.02, 1, () => tag(g, '$2.99', 0, 0, 1.62, { size: 148, fillOf: i => { const u = clamp(q * 5.4 - i); return u > .5 ? INK : '#c3baa8'; }, scaleOf: i => 1 + .16 * Math.sin(clamp(q * 5.4 - i + .3) * Math.PI) })); if (q > 0) marker(g, 216, 1172, 180, 34, seg(t, one('left'), one('left') + .3, E.io3), 3); at(g, mix(330, 790, q), 700 + Math.sin(t * 5) * 6, 0, [1, seg(t, X[3] + .5, X[3] + .6) * (1 - .92 * Math.max(0, 1 - Math.abs(t - X[3] - .95) * 11)) + .001], () => blit(g, A.eye, 0, 0)); at(g, mix(330, 790, q), 700, 0, 1, () => { g.fillStyle = INK; g.beginPath(); g.arc(mix(-38, 44, q), 8, 50, 0, 7); g.fill(); g.fillStyle = CREAM; g.beginPath(); g.arc(mix(-38, 44, q) - 16, -8, 13, 0, 7); g.fill(); });
        g.strokeStyle = TEAL; g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round'; const ax = mix(230, 800, q); if (q > .02) { g.beginPath(); g.moveTo(230, 1330); g.lineTo(ax, 1330); g.moveTo(ax - 34, 1296); g.lineTo(ax, 1330); g.lineTo(ax - 34, 1364); g.stroke(); } }); });
    if (sh > 0) { const a = one('three'), b = one('two'), c = one('cent'), up = seg(t, c - .25, c + .1, E.io3), left = i => i === 1; fade(g, sh, () => { const kA = seg(t, a - .15, a + .1, E.back), kB = seg(t, b - .15, b + .1, E.back); if (kA > 0) at(g, mix(500, 262, up), mix(720, 560, up), -.03, kA * mix(1.28, .74, up), () => tag(g, '$3.00', 0, 0, 1, { k: 'c', size: 150, fillOf: i => left(i) ? INK : '#8b938f', scaleOf: i => left(i) ? 1.24 : .94 })); if (kB > 0) at(g, mix(500, 720, up), mix(1140, 560, up), .02, kB * mix(1.28, .74, up), () => tag(g, '$2.99', 0, 0, 1, { size: 150, fillOf: i => left(i) ? INK : '#8a7a24', scaleOf: i => left(i) ? 1.24 : .94 })); });
      if (t > c - .1) { label(g, '本当の差', 196, 790, { size: 42 }, t, c); const [k, s] = drop(t, c); fade(g, k, () => at(g, 420, mix(500, 790, k), 0, [1.1 + s, 1.1 - s], () => blit(g, A.coin, 0, 0))); const cn = V.coin, m = cn.filter(q => q <= t + .02).length; label(g, '響いた差', 196, 950, { size: 42, k: 'y' }, t, c + .3); if (t < cn[0]) fade(g, seg(t, c + .3, c + .5), () => text(g, '？', 420, 950, { f: HF, size: 104, fill: INK, align: 'center', nolog: 1 })); if (t > cn[0] - .1) { cn.forEach((t0, i) => { const [k, s] = drop(t, t0); if (k > 0) fade(g, k * 2, () => at(g, 112 + (i % 10) * 86, mix(760, 1100 + Math.floor(i / 10) * 116, k), 0, [.74 + s, .74 - s], () => blit(g, A.coin, 0, 0))); }); at(g, 700, 950, -.02, 1 + .06 * Math.exp(-(t - (cn[m - 1] || t)) * 14), () => text(g, m < 20 ? m + '¢' : '20¢ 以上', 0, 0, { f: HF, size: 118, fill: INK, align: 'center', ls: -3, k: 'num' })); } note(g, '米25チェーン・約3500商品の売上から推定（2023）', 62, 1380, { size: 29, fill: 'rgba(23,29,29,.82)' }); } }
    const c = one('cent'); head(g, '値段は、', 76, 196, { size: 96, k: 'k', r: -.018 }, t, X[3] + .2, te + .2); head(g, '左から読む。', 70, 364, { size: 130, mk: [0, 1, one('left')] }, t, S.kw('d', '左から'), te + .2); if (t > te) { head(g, '左の数字が、', 76, 176, { size: 80, k: 'k', r: -.018 }, t, te + .3, c + .02); head(g, '変わるだけで', 70, 330, { size: 100 }, t, one('two'), c + .02); head(g, 'たった1セントが', 76, 176, { size: 86, k: 'k', r: -.014 }, t, c + .02, X[4]); head(g, '20セント分に響く', 66, 338, { size: 102, mk: [0, 2, one('coin')] }, t, one('coin'), X[4]); }
  }

  // 5 頭の中に、9 の札がたまる → 初めての品ほど効く
  const T9 = ['$9', '$39', '$19', '99¢', '$59', '$29', '$49'], SP = [[470, 960], [640, 900], [540, 800], [690, 1010], [420, 860], [600, 1050], [560, 910]];
  function s5(g, t) {
    const fr = one('fresh'), mn = one('mean'); if (t < fr) { bg(g, 't'); cam(g, 540, 1000, 1.0 + .05 * seg(t, X[4], fr, E.lin), () => { g.save(); g.beginPath(); g.rect(-60, 300, 1200, 1280); g.clip(); at(g, 470, 4690, 0, 4050, () => FIG.figure(g, { hair: 'short', coat: 'suit', arm: 'hang', bag: 'none', w: 1, h: 1, tilt: 0 }, { paint: p => p === 'eye' || p === 'line' ? null : p === 'skin' || p === 'ear' || p === 'skinD' ? CREAM : INK })); g.restore();
        V.learn.forEach((t0, i) => { const k = seg(t, t0 - .42, t0, E.io2), s = t > t0 ? .18 * Math.exp(-(t - t0) * 11) : 0; if (k <= 0) return; const [x, y] = SP[i]; at(g, mix(1180, x - 60, k), mix(700 + i * 60, y - 70, k) - Math.sin(k * Math.PI) * 130, mix(.6, (hash(i) - .5) * .5, k), mix(.66, .46, k) * (1 + s), () => tag(g, T9[i], 0, 0, 1, { size: 186, k: i % 2 ? 'c' : 'y' })); }); });
      head(g, '「9」は、', 76, 196, { size: 100, k: 'k', r: -.018 }, t, one('mark'), fr); head(g, 'お買い得の目印', 66, 364, { size: 116, mk: [0, 4, mn] }, t, mn, fr); note(g, '有力な説明のひとつ（著者らの考え）', 74, 1478, { size: 29 }); return; }
    bg(g, 'y'); const u = one('up'); [[270, 'いつもの品', .55, 0], [740, '初めての品', 1, 1]].forEach(([x, s, a, n]) => { const k = seg(t, fr + .02 + n * .1, fr + .22 + n * .1, E.back); at(g, x, 800, 0, k, () => { g.fillStyle = TEAL; g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 20; g.shadowOffsetY = 10; g.fillRect(-196, -250, 392, 560); g.restore(); blit(g, A.dress, 0, 24, n ? .04 * Math.sin(t * 6) : 0, .70); if (n) at(g, 128, -210, .2, 1, () => { g.fillStyle = INK; g.fillRect(-92, -36, 184, 72); text(g, 'NEW', 0, 0, { f: HF, size: 52, fill: YEL, align: 'center', nolog: 1 }); }); });
      label(g, s, x, 1170, { size: 50, k: n ? 'k' : 'c' }, t, fr + .15 + n * .1); const h = (.22 * seg(t, fr + .35 + n * .1, fr + .6 + n * .1, E.back) + .78 * seg(t, u - .1 + n * .06, u + .24 + n * .06, E.back)) * a; if (h > 0) at(g, x, 1462, 0, 1, () => { const L = 60 + 170 * h, w = n ? 1 : .72; g.fillStyle = n ? INK : 'rgba(23,29,29,.45)'; g.beginPath(); g.moveTo(0, -L); g.lineTo(88 * w, 74 * w - L); g.lineTo(38 * w, 74 * w - L); g.lineTo(38 * w, 0); g.lineTo(-38 * w, 0); g.lineTo(-38 * w, 74 * w - L); g.lineTo(-88 * w, 74 * w - L); g.closePath(); g.fill(); }); });
    head(g, '初めての品ほど、', 66, 196, { size: 104, k: 'k', r: -.014 }, t, fr + .05, X[5]); head(g, 'よく効く。', 70, 364, { size: 130 }, t, u, X[5]); note(g, '※図は効きめの大小だけを示す', 74, 1506 - 8, { size: 27, fill: 'rgba(23,29,29,.8)' });
  }

  // 6 答え：服の前に、大きな 9 が立ちはだかる
  function s6(g, t) {
    const c = one('cover'), a = one('answer'); bg(g, 't'); cam(g, 500, 1000, 1 + .04 * seg(t, X[5], X[6], E.lin), () => { rail(g); at(g, 420, 612, .02 * Math.sin(t * 4), 1.12, () => blit(g, A.dress, 0, 0, 0, 1, .5, .02)); const [k, s] = drop(t, c); if (k > 0) at(g, 420, mix(-500, 1030, k), (1 - k) * .3 - .04, [1 + s, 1 - s], () => { text(g, '9', 14, 24, { f: HF, size: 980, fill: 'rgba(0,0,0,.32)', align: 'center', nolog: 1 }); text(g, '9', 0, 0, { f: HF, size: 980, fill: YEL, stroke: '#fbf8f0', sw: 34, align: 'center', nolog: 1 }); }); rays(g, 420, 1010, t, c, 300, CREAM, 18); const hop = Math.sin(clamp((t - a) / .3) * Math.PI) * 40; me(g, t > c - .1 ? (t > a ? A.mePoint : A.meUp) : A.meUp, 870, 1480 - hop, .98, 0, -1); if (t > a - .1) { const q = seg(t, a - .06, a + .16, E.back2); at(g, 846, 1010 - hop * .4, .04, q, () => { g.fillStyle = CREAM; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 0, 124, 70, 0, 0, 7); g.moveTo(10, 66); g.lineTo(34, 104); g.lineTo(46, 58); g.fill(); g.beginPath(); g.ellipse(0, 0, 124, 70, 0, 0, 7); g.stroke(); text(g, '安い！', 4, 0, { f: HF, size: 66, fill: INK, align: 'center', k: 'say' }); }); } });
    head(g, '中身より先に、', 76, 196, { size: 100, k: 'k', r: -.018 }, t, X[5] + .22, X[6]); head(g, '数字の形を見る。', 66, 364, { size: 108, mk: [0, 4, c] }, t, c, X[6]);
  }

  // 7 980円 → 1000円
  function s7(g, t) {
    const y = one('yen'), q = seg(t, y - .16, y + .16, E.io3), sw = .02 * Math.sin(t * 5) + .10 * Math.exp(-Math.max(0, t - y) * 4) * Math.sin(Math.max(0, t - y) * 13); stage(g, t, 1.07 - .05 * seg(t, X[6], S.D, E.lin), sw); g.strokeStyle = CREAM; g.lineWidth = 5; g.beginPath(); g.moveTo(420, 800); g.quadraticCurveTo(470, 900, 492, 880); g.stroke(); flipTag(g, '980円', '1000円', 706, 884, 1.02 + (t > y ? .10 * Math.exp(-(t - y) * 9) : 0), q, { size: 148, r: -.05 + sw * .6, after: { k: 'c', size: 132 } }); rays(g, 716, 884, t, y, 270, YEL);
    me(g, t > y ? A.mePoint : A.meUp, 810, 1476, 1.0, 0, -1); if (t < y) { const k = seg(t, X[6] + .3, X[6] + .5, E.back); at(g, 906, 1096, .1, k, () => text(g, '？', 0, 0, { f: HF, size: 120, fill: YEL, stroke: INK, sw: 14, align: 'center', nolog: 1 })); }
    head(g, '次の980円は、', 76, 208, { size: 88, k: 'k', r: -.022 }, t, X[6] + .1, 1e9); head(g, '千円と読む。', 70, 384, { size: 130, r: .010, mk: [0, 2, y] }, t, y, 1e9);
  }
  const SC = [s1, s2, s3, s4, s5, s6, s7];
  function draw(g, t) {
    let i = 0; while (i < 6 && t >= X[i + 1]) i++; SC[i](g, t); V.tear.forEach(w => N.tear(g, t, w)); V.turn.forEach((w, j) => { const k = [2, 4, 5][j]; N.turn(g, t, w, X[k], () => SC[k - 1](g, Math.min(t, X[k] - .001 + (t - X[k]) * 0)), () => SC[k](g, Math.max(t, X[k]))); }); N.flash(g, t, one('fresh')); N.subs(g, t, P);
  }
  STY.film({ id: 'w-nine', style: 'P02', topic: '値上げと9', D: S.D, setup, draw });
})();
