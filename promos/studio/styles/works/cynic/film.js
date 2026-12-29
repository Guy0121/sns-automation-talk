/* P01-A「冷笑するほど、失うもの」。時刻は S（声）からだけ取る。どの場面も同じ作法：紙が出る／めくれる → 右の枠に縦書きの題字 → 人が歩いて並ぶ → 大きな 2 行が判のように落ちる → 出典が小さく出る。
   追わせる物は「財布と硬貨」。鼻で笑うたびに縮み、組んだ二人の箱では増える */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, step, hash } = C, R = RADIO, { SEP, INK, KF, MF, RUST, GY } = R, V = S.ev, X = [...S.cut, S.D], one = k => V[k][0]; let P;
  const zoom = (t, i) => 1 + .035 * seg(t, X[i], X[i + 1], E.lin), base = g => { g.fillStyle = INK; g.fillRect(-60, GY, W + 200, 6); };
  const tag = (g, s, x, y, k = 1, fill = INK) => fade(g, k, () => { const w = Math.max(150, [...s].length * 46 + 40); g.fillStyle = fill; g.fillRect(x - w / 2, y - 56, w, 60); text(g, s, x, y - 25, { f: KF, w: 400, size: 44, fill: SEP, align: 'center', k: 'lab' }); });
  const pop = (t, a, d = .16) => seg(t, a - d / 2, a + d / 2, E.back);
  const coin = (g, x, y, r, s) => { g.fillStyle = '#b48a3c'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = Math.max(3, r * .14); g.strokeStyle = INK; g.stroke(); g.lineWidth = Math.max(2, r * .08); g.beginPath(); g.arc(x, y, r * .68, 0, 7); g.stroke(); if (s) text(g, s, x, y + r * .03, { f: KF, w: 400, size: r * 1.05, fill: INK, align: 'center', nolog: 1 }); };
  // 硬貨の山：n 枚。下から積む
  const pile = (g, x, y, n, w = 120) => { for (let i = 0; i < n; i++) { const k = Math.min(1, n - i), yy = y - 14 - i * 26, xx = x + (hash(i * 7 + 3) - .5) * 10; g.fillStyle = '#b48a3c'; g.beginPath(); g.ellipse(xx, yy, w / 2 * k, 19, 0, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); } };
  // がま口の財布：fat 1 でぱんぱん、0 でぺたんこ
  const purse = (g, x, y, fat) => at(g, x, y, 0, 1, () => { const w = mix(120, 190, fat), h = mix(52, 250, fat); g.fillStyle = RUST; g.beginPath(); g.moveTo(-70, -h); g.bezierCurveTo(-w * 1.25, -h * .72, -w * 1.2, 0, 0, 0); g.bezierCurveTo(w * 1.2, 0, w * 1.25, -h * .72, 70, -h); g.closePath(); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#a3947a'; C.rr(g, -88, -h - 26, 176, 30, 10); g.fill(); g.stroke(); [-20, 20].forEach(q => { g.beginPath(); g.arc(q, -h - 40, 17, 0, 7); g.fill(); g.stroke(); }); });
  const bubble = (g, s, x, y, k, size = 56, tail = -1) => { if (k <= 0) return; at(g, x, y, 0, k, () => { const n = Math.max(...s.split('\n').map(q => [...q].length)), L = s.split('\n'), w = n * size + 70, h = L.length * size * 1.25 + 46; g.fillStyle = SEP; g.lineWidth = 6; g.strokeStyle = INK; C.rr(g, -w / 2, -h / 2, w, h, 30); g.fill(); g.stroke(); g.beginPath(); g.moveTo(tail * w * .16, h / 2 - 3); g.lineTo(tail * w * .38, h / 2 + 54); g.lineTo(tail * w * .34, h / 2 - 3); g.fill(); g.stroke(); g.fillRect(tail < 0 ? -w * .34 : w * .16, h / 2 - 9, w * .18, 8); L.forEach((q, i) => text(g, q, 0, (i - (L.length - 1) / 2) * size * 1.25, { f: KF, w: 400, size, fill: INK, align: 'center', k: 'lab' })); }); };
  const crate = (g, x, y, w, k = 1) => at(g, x, y, 0, k, () => { g.fillStyle = '#6b543d'; g.fillRect(-w / 2, -86, w, 86); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-w / 2, -86, w, 86); g.beginPath(); g.moveTo(-w / 2, -43); g.lineTo(w / 2, -43); g.stroke(); });
  const SRC = 'Stavrova & Ehlebracht ';
  // 1 起こるはずのない事態：鼻で笑うたびに、財布がやせる
  function s1(g, t, up) { R.sheet(g, up, zoom(t, 0), () => { const p = V.puffs, n = p.filter(z => z <= t).length, fat = 1 - p.reduce((a, z) => a + seg(t, z, z + .22, E.out3), 0) * .25; base(g); R.vtitle(g, '珍事件', t, -.7);
      purse(g, 640, GY, fat); const jolt = p.reduce((a, z) => a + (t > z ? Math.exp(-(t - z) * 9) : 0), 0);
      R.folk(g, 270, GY, 560, { id: 0, you: 0, tilt: -.14 - .1 * jolt, arm: 'cross' });
      p.forEach((z, i) => { const q = t - z; if (q > -.05 && q < .62) bubble(g, 'フッ', 420 + (i % 2) * 70, 760 - q * 90, seg(t, z - .05, z + .09, E.back) * (1 - seg(t, z + .4, z + .62)), 66); if (q > 0 && q < .9) for (let j = 0; j < 3; j++) fade(g, 1 - seg(q, .55, .9), () => coin(g, 660 + (j - 1) * 150 * q + j * 14, 1090 - 520 * q + 760 * q * q + j * 20, 30)); });
      tag(g, '財布', 640, 1478 - 8, 1, RUST); R.slam(g, '笑うたび、', '財布やせ', t, -.2); fade(g, seg(t, p[0], p[0] + .15), () => R.small(g, '※寸劇', 84, 1482, 30)); }); }
  // 2 被害者の目には、誰の胸にも硬貨が透けて見える
  function s2(g, t, up) { R.sheet(g, up, zoom(t, 1), () => { const co = V.coins, W0 = V.walk; base(g); R.vtitle(g, '被害者', t, X[1] + .1);
      R.folk(g, 190, GY, 470, { id: 0, tilt: -.14 }); tag(g, '被害者', 190, 1474, seg(t, X[1] + .2, X[1] + .4));
      for (let i = 0; i < 4; i++) { const x = 440 + i * 152, t0 = W0[i][0]; R.walkIn(g, i + 1, x, GY, 390, t, t0, t0 + .5, { flip: 1 }); const k = pop(t, co[i]); if (k > 0) coin(g, x, 1148, 52 * k, '得'); }
      bubble(g, 'どうせ\n自分の得', 340, 780, pop(t, one('motto') + .05, .24), 68);
      R.slam(g, '口ぐせは、', 'どうせ得', t, one('coins' )); }); }
  // 3 世間の採点は「賢い」。ところが答案は、丸が少ない
  const MK = [[1, 1], [1, 0], [1, 1], [1, 0], [0, 0], [1, 1]];
  function s3(g, t, up) { R.sheet(g, up, zoom(t, 2), () => { const j = V.judges, sh = one('sheets'), mk = V.marks, lo = one('low'), qk = seg(t, sh - .3, sh, E.io3); R.vtitle(g, '答案', t, X[2] + .12);
      if (qk < 1) fade(g, 1 - qk, () => { base(g); g.fillStyle = '#6b543d'; g.fillRect(380, 1190, 240, GY - 1190); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(380, 1190, 240, GY - 1190); R.folk(g, 500, 1192, 400, { id: 0, tilt: -.14, arm: 'cross' }); tag(g, '被害者', 500, 1330); [0, 1].forEach(i => { const x = 190 + i * 640; R.walkIn(g, i + 3, x, GY, 330, t, X[2] + .02, X[2] + .4 + i * .06, { flip: i === 1 }); const k = pop(t, j[i]); if (k > 0) at(g, x, 960 - 30 * i, (i - .5) * .12, k, () => { g.fillStyle = SEP; g.fillRect(-82, -66, 164, 132); g.lineWidth = 7; g.strokeStyle = RUST; g.strokeRect(-82, -66, 164, 132); text(g, '賢い', 0, 4, { f: KF, w: 400, size: 66, fill: RUST, align: 'center', k: 'lab' }); }); }); });
      if (qk > 0) { [[275, '人を信じる人', 0], [725, '疑う人', 1]].forEach(([x, s, c]) => at(g, x, 1030 + (1 - qk) * 900, c ? .02 : -.02, 1, () => { g.fillStyle = '#f2e9d2'; g.fillRect(-200, -340, 400, 690); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-200, -340, 400, 690); tag(g, s, 0, -262, 1, c ? RUST : INK);
            MK.forEach((m, i) => { const y = -168 + i * 92; g.fillStyle = 'rgba(38,35,30,.25)'; g.fillRect(-166, y - 6, 210, 12); g.fillRect(-166, y + 18, 140, 12); const k = pop(t, mk[i] + (c ? .06 : 0)); if (k <= 0) return; at(g, 118, y + 6, 0, k, () => { g.lineWidth = 11; g.strokeStyle = m[c] ? '#a03a28' : '#4b4032'; g.lineCap = 'round'; g.beginPath(); if (m[c]) g.arc(0, 0, 33, 0, 7); else { g.moveTo(-28, -28); g.lineTo(28, 28); g.moveTo(28, -28); g.lineTo(-28, 28); } g.stroke(); }); }); }));
        fade(g, seg(t, sh, sh + .3), () => R.small(g, SRC + '(2019)　約20万人・30か国', 84, 1424, 30)); fade(g, seg(t, sh, sh + .3), () => R.small(g, '調べたのは「人は自分の得で動く」と疑う考え。図は模式図', 84, 1478, 28)); }
      t < lo ? R.slam(g, '見た目は、', '賢そう', t, j[0]) : R.slam(g, 'テストは、', '低め', t, lo); }); }
  // 4 追跡：年が進むと、信じる人の硬貨は積み上がり、疑う人の山は伸びない
  function s4(g, t, up) { R.sheet(g, up, zoom(t, 3), () => { const y = V.years, n = y.filter(z => z <= t).length, f = one('flat'); base(g); R.vtitle(g, '追跡', t, X[3] + .1);
      const hi = 4 + y.reduce((a, z) => a + seg(t, z, z + .2, E.out3), 0) * 3.4, lw = 4 + y.reduce((a, z) => a + seg(t, z, z + .2, E.out3), 0) * .7;
      pile(g, 390, GY, hi); pile(g, 790, GY, lw); R.walkIn(g, 3, 210, GY, 330, t, X[3] + .05, X[3] + .5); R.walkIn(g, 0, 610, GY, 330, t, X[3] + .12, X[3] + .6);
      const tg = seg(t, X[3] + .28, X[3] + .4); tag(g, '信じる人', 290, 1478, tg); tag(g, '疑う人', 700, 1478, tg, RUST);
      at(g, 480, 660, 0, pop(t, X[3] + .25), () => { g.fillStyle = SEP; g.fillRect(-140, -74, 280, 148); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-140, -74, 280, 148); g.fillStyle = RUST; g.fillRect(-140, -74, 280, 30); text(g, n > 2 ? '9年後' : n ? '2年後' : 'はじめ', 0, 20, { f: KF, w: 400, size: 66, fill: INK, align: 'center', k: 'lab' }); });
      fade(g, seg(t, f, f + .2), () => { g.strokeStyle = RUST; g.lineWidth = 8; g.setLineDash([16, 12]); g.beginPath(); g.moveTo(320, GY - 26 * hi); g.lineTo(880, GY - 26 * hi); g.stroke(); g.setLineDash([]); R.up(g, 790, GY - 26 * lw - 20, 26 * (hi - lw) - 30, seg(t, f, f + .3), 'rgba(125,53,39,.35)', 24); });
      R.slam(g, '何年後も、', '伸び悩み', t, f, 400, 420); fade(g, seg(t, X[3] + .5, X[3] + .7), () => R.small(g, SRC + '(2016)　図は模式図', 84, 1510, 24)); }); }
  // 5 はて：柵を立てれば、だましは跳ね返る
  const fence = (g, x, h, k) => { for (let i = 0; i < 3; i++) { const q = clamp(k[i]); if (q <= 0) continue; g.fillStyle = '#6b543d'; g.fillRect(x + i * 46, GY - h * q, 36, h * q); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(x + i * 46, GY - h * q, 36, h * q); } if (k[2] > 0) { g.fillStyle = INK; g.fillRect(x - 8, GY - h * .72, 148, 14); g.fillRect(x - 8, GY - h * .34, 148, 14); } };
  function s5(g, t, up) { R.sheet(g, up, zoom(t, 4), () => { const w = V.wall.map(z => pop(t, z, .2)), bo = one('bounce'), qu = one('quest'); base(g); R.vtitle(g, 'はて', t, X[4] + .1);
      R.folk(g, 340, GY, 430, { id: 0, tilt: -.14 }); purse(g, 185, GY, .25); fence(g, 440, 420, w);
      const inn = seg(t, bo - .5, bo, E.in2), out = seg(t, bo, bo + .5, E.out3), lx = mix(mix(1010, 650, inn), 830, out), ly = 1110 - 250 * Math.sin(out * Math.PI * .5); if (t > bo - .5) at(g, lx, ly, out * 2.4, 1, () => { g.fillStyle = INK; g.fillRect(-10, -22, 190, 44); g.beginPath(); g.moveTo(-70, 0); g.lineTo(0, -56); g.lineTo(0, 56); g.fill(); text(g, 'だまし', 84, 2, { f: KF, w: 400, size: 36, fill: SEP, align: 'center', nolog: 1 }); });
      if (t > bo) fade(g, 1 - seg(t, bo + .15, bo + .45), () => { g.strokeStyle = RUST; g.lineWidth = 9; for (let i = 0; i < 6; i++) { const a = -1.3 + i * .52; g.beginPath(); g.moveTo(590 + Math.cos(a) * 30, 1110 + Math.sin(a) * 30); g.lineTo(590 + Math.cos(a) * 90, 1110 + Math.sin(a) * 100); g.stroke(); } });
      const k = pop(t, qu, .3); if (k > 0) text(g, '？', 700, 820, { f: KF, w: 400, size: 250 * k, fill: RUST, align: 'center', nolog: 1 });
      R.slam(g, '疑えば、', '損なし？', t, bo); }); }
  // 6 理由：柵は、手を貸す人も止めてしまう
  function s6(g, t, up) { R.sheet(g, up, zoom(t, 5), () => { const co = one('come'), tu = one('turn'), bu = one('busy'); base(g); R.vtitle(g, '理由', t, X[5] + .1);
      R.folk(g, 150, GY, 410, { id: 0, tilt: .1 + .18 * seg(t, bu, bu + .3) }); crate(g, 190, 1160 + 24 * seg(t, bu, bu + .3), 190); if (t > tu) for (let i = 0; i < 3; i++) { const ph = ((t - tu) * 1.3 + i * .33) % 1; fade(g, Math.sin(ph * Math.PI), () => { g.fillStyle = '#5a7a8a'; g.beginPath(); g.ellipse(110 + i * 62, 880 + ph * 70, 9, 15, 0, 0, 7); g.fill(); }); }
      fence(g, 310, 420, [1, 1, 1]);
      const walkA = seg(step(t, 18), co - .5, co + .2, E.out2), back = seg(step(t, 18), tu + .1, tu + 1.0, E.in2), dx = mix(mix(1180, 640, walkA), 1180, back), mv = (walkA < 1 && walkA > 0) || (back > 0 && back < 1), fl = back <= 0 ? 1 : 0;
      if (walkA > 0) { [0, 1].forEach(i => R.folk(g, dx + i * 190, GY, 340, { id: 3 + i * 2, flip: fl, walk: step(t, 18) * 11 + i, amp: mv ? .8 : 0, arm: 'point' })); crate(g, dx + 95, 1190, 200); }
      bubble(g, '手を貸そうか', 650, 790, pop(t, co, .24) * (1 - seg(t, tu - .05, tu + .15)), 46, -1); bubble(g, '結構です', 290, 790, pop(t, tu, .24), 50, -1);
      R.slam(g, '守るだけで、', '手一杯', t, bu); fade(g, seg(t, X[5] + .28, X[5] + .4), () => R.small(g, '※理由は研究者の見立て。図はたとえ', 84, 1482, 30)); }); }
  // 7 ただし：周りが本当に油断ならない国では、二つの山の差が縮む
  function s7(g, t, up) { R.sheet(g, up, zoom(t, 6), () => { const ha = one('hands'), sh = one('shrink'), q = seg(t, sh - .25, sh + .35, E.io3); base(g); R.vtitle(g, 'ただし', t, X[6] + .1);
      const hi = mix(15, 7, q), lw = mix(5, 6, q); pile(g, 390, GY, hi); pile(g, 790, GY, lw); R.folk(g, 210, GY, 330, { id: 3 }); R.folk(g, 610, GY, 330, { id: 0 }); tag(g, '信じる人', 290, 1478); tag(g, '疑う人', 700, 1478, 1, RUST);
      for (let i = 0; i < 5; i++) { const k = pop(t, ha + i * .08, .2), x = 130 + i * 170; if (k > 0) at(g, x, mix(600, 830 + (i % 2) * 60, k) + Math.sin(t * 5 + i) * 14, (i - 2) * .12, 1, () => { g.fillStyle = INK; g.fillRect(-34, -240, 68, 160); g.fillStyle = '#cdbfa4'; g.lineWidth = 5; g.strokeStyle = INK; [-27, -9, 9, 27].forEach(u => { C.rr(g, u - 9, -40, 18, 70, 9); g.fill(); g.stroke(); }); C.rr(g, -40, -94, 80, 70, 28); g.fill(); g.stroke(); at(g, i < 2 ? 40 : -40, -44, i < 2 ? -.6 : .6, 1, () => { C.rr(g, -10, -14, 20, 56, 10); g.fill(); g.stroke(); }); }); }
      const k = seg(t, sh - .1, sh + .2); fade(g, k, () => { const y0 = GY - 26 * hi, y1 = GY - 26 * lw; g.strokeStyle = RUST; g.lineWidth = 8; g.beginPath(); g.moveTo(520, y0); g.lineTo(520, y1); g.moveTo(494, y0); g.lineTo(546, y0); g.moveTo(494, y1); g.lineTo(546, y1); g.stroke(); tag(g, '差', 520, Math.min(y0, y1) - 12, 1, RUST); });
      R.slam(g, '危ない国では、', '差が縮む', t, sh); R.small(g, SRC + '(2016)　41か国の比較。図は模式図', 84, 1510, 24); }); }
  // 8 答え：二人で運ぶと、硬貨の箱。ひとりの側には点線だけ
  function s8(g, t, up) { R.sheet(g, up, zoom(t, 7), () => { const pa = one('pair'), lo = one('lost'), an = one('answer'); base(g); R.vtitle(g, '答え', t, X[7] + .1);
      R.folk(g, 160, GY, 390, { id: 0, tilt: .14 }); tag(g, 'ひとり', 160, 1478, seg(t, X[7] + .28, X[7] + .4), RUST);
      const w = seg(step(t, 18), X[7] + .05, pa, E.out2), mv = w > 0 && w < 1; [[3, 520, 0], [5, 800, 1]].forEach(([id, x, f]) => R.folk(g, mix(x + 640, x, w), GY, 390, { id, flip: mv ? 1 : f, walk: step(t, 18) * 11 + id, amp: mv ? .8 : 0, arm: 'point' }));
      const k = pop(t, pa + .1, .24); if (k > 0) { crate(g, 660, 1262, 250, k); const n = 3 + Math.floor(seg(t, lo - .2, lo + .6) * 4); for (let i = 0; i < n; i++) coin(g, 570 + (i % 4) * 60 + (i > 3 ? 30 : 0), 1162 - Math.floor(i / 4) * 50, 34 * k); }
      tag(g, '組んだ二人', 660, 1478, seg(t, pa + .2, pa + .4));
      fade(g, seg(t, lo, lo + .25), () => { g.setLineDash([14, 12]); g.lineWidth = 7; g.strokeStyle = RUST; [[0, 0], [1, 0], [2, 0], [.5, 1], [1.5, 1]].forEach(([a, b]) => { g.beginPath(); g.arc(180 + a * 66, 830 - b * 56, 30, 0, 7); g.stroke(); }); g.setLineDash([]); g.beginPath(); g.moveTo(560, 920); g.quadraticCurveTo(440, 760, 362, 800); g.stroke(); g.beginPath(); g.moveTo(362, 800); g.lineTo(398, 770); g.moveTo(362, 800); g.lineTo(404, 820); g.stroke(); });
      R.slam(g, '失うのは、', '組んだ分', t, an); }); }
  // 9 本人へ返す：鼻で笑った相手が、点線の相棒として隣に立つ → 最初の絵へ
  function s9(g, t, up) { R.sheet(g, up, zoom(t, 8), () => { const pu = one('puff'), pt = one('partner'), q = seg(step(t, 18), pu + .3, pt, E.io2); base(g); R.vtitle(g, 'あなた', t, X[8] + .1);
      R.folk(g, 260, GY, 440, { id: 1, you: 1, tilt: -.14 + .2 * q }); tag(g, 'あなた', 260, 1478, seg(t, X[8] + .2, X[8] + .4), RUST);
      const x = mix(640, 800, seg(step(t, 18), pu + .15, pt, E.io2)); R.folk(g, x, GY, 420, { id: 2, flip: q < .05, walk: step(t, 18) * 11, amp: q > 0 && q < 1 ? .8 : 0, arm: 'case' }); bubble(g, 'フッ', 390, 800, pop(t, pu, .2) * (1 - seg(t, pt - .2, pt)), 72, -1);
      const k = seg(t, pt - .1, pt + .2); if (k > 0) { fade(g, k * .9, () => { g.setLineDash([16, 12]); g.lineWidth = 7; g.strokeStyle = RUST; C.rr(g, 370, 960, 210, 445, 90); g.stroke(); g.beginPath(); g.arc(475, 900, 52, 0, 7); g.stroke(); g.setLineDash([]); }); tag(g, '相棒？', 475, 820, k, RUST); }
      R.slam(g, 'あの人、', '相棒かも', t, pt); }); fade(g, seg(t, S.D - .32, S.D - .03, E.io2), () => s1(g, 0, 1)); }
  const SC = [s1, s2, s3, s4, s5, s6, s7, s8, s9];
  STY.film({ id: 'w-cynic', style: 'P01', topic: '冷笑', D: S.D, setup: () => { R.setup(); P = R.pages({ a: ['そんな'], b: ['どうせ'], c: ['能力'], d: ['何年後'], f: ['人に'], g: ['収入の'], i: ['相棒'] }); },
    draw(g, t) {
      g.fillStyle = R.BG; g.fillRect(0, 0, W, H); let i = 0; while (i < SC.length - 1 && t >= X[i + 1]) i++;
      const pg = V.page.findIndex(w => t > w[0] && t < w[1]), cl = V.curl.findIndex(w => t > w[0] && t < w[1]);
      if (pg >= 0) { const n = [1, 3, 5, 7][pg]; SC[n - 1](g, Math.min(t, X[n] - .001), 1); SC[n](g, Math.max(t, X[n]), seg(t, ...V.page[pg], E.io3)); }
      else if (cl >= 0) { const n = [2, 4, 6, 8][cl]; SC[n - 1](g, Math.min(t, X[n] - .001), 1); R.curl(g, seg(t, ...V.curl[cl], E.io3), () => SC[n](g, Math.max(t, X[n]), 1)); }
      else SC[i](g, t, 1);
      R.subs(g, t, P); R.scratches(g, t);
    } });
})();
