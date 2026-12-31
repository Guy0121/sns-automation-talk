/* P01-A「自虐風自慢は、なぜ嫌われるのか？」。時刻は S（声）からだけ取る。どの場面も同じ作法：紙が出る／めくれる → 右の枠に縦書きの題字 → 人が歩いて並ぶ → 大きな 2 行が判のように落ちる → 出典が小さく出る。
   追わせる物は「優勝杯（自慢）」と、聞き手の「好意の印」。布で隠すほど、好意が落ちる */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, step } = C, R = RADIO, { SEP, INK, KF, MF, RUST, GY } = R, V = S.ev, X = [...S.cut, S.D], one = k => V[k][0], PAL = PROPS.PAL.P01; let P;
  const zoom = (t, i) => 1 + .035 * seg(t, X[i], X[i + 1], E.lin), base = g => { g.fillStyle = INK; g.fillRect(-60, GY, W + 200, 6); };
  const tag = (g, s, x, y, k = 1, fill = INK) => fade(g, k, () => { const w = Math.max(150, [...s].length * 46 + 40); g.fillStyle = fill; g.fillRect(x - w / 2, y - 56, w, 60); text(g, s, x, y - 25, { f: KF, w: 400, size: 44, fill: SEP, align: 'center', k: 'lab' }); });
  const pop = (t, a, d = .16) => seg(t, a - d / 2, a + d / 2, E.back);
  const trophy = (g, x, y, s, k = 1) => { if (k > 0) PROPS.draw(g, 'trophy', x, y, s * k, PAL); };
  const heart = (g, x, y, s, o = 1) => fade(g, o, () => PROPS.draw(g, 'heart', x, y, s, PAL));
  // 優勝杯にかぶせる布。k 0→1 で上から下りる
  const cloth = (g, x, y, s, k, label) => { if (k <= 0) return; at(g, x, y - (1 - k) * 260, 0, 1, () => { fade(g, Math.min(1, k * 2), () => { g.fillStyle = '#8a7a62'; g.beginPath(); g.moveTo(-s * .5, -s * .5); g.quadraticCurveTo(0, -s * .72, s * .5, -s * .5); g.lineTo(s * .66, s * .5); for (let i = 4; i >= -4; i--) g.quadraticCurveTo(i * s * .15 + s * .07, s * (i % 2 ? .62 : .46), i * s * .15, s * .52); g.closePath(); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); if (label) text(g, label, 0, 0, { f: KF, w: 400, size: s * .25, fill: SEP, align: 'center', k: 'lab' }); }); }); };
  const bubble = (g, s, x, y, k, size = 56, tail = -1) => { if (k <= 0) return; at(g, x, y, 0, k, () => { const L = s.split('\n'), n = Math.max(...L.map(q => [...q].length)), w = n * size + 70, h = L.length * size * 1.3 + 46; g.fillStyle = SEP; g.lineWidth = 6; g.strokeStyle = INK; C.rr(g, -w / 2, -h / 2, w, h, 30); g.fill(); g.stroke(); g.beginPath(); g.moveTo(tail * w * .16, h / 2 - 3); g.lineTo(tail * w * .36, h / 2 + 54); g.lineTo(tail * w * .34, h / 2 - 3); g.fill(); g.stroke(); g.fillRect(tail < 0 ? -w * .34 : w * .16, h / 2 - 9, w * .18, 8); L.forEach((q, i) => text(g, q, 0, (i - (L.length - 1) / 2) * size * 1.3, { f: KF, w: 400, size, fill: INK, align: 'center', k: 'lab' })); }); };
  const SRC = 'Sezer・Gino・Norton (2018)';
  // 1 珍事件：堂々と持つ人と、布で隠した人。隠したほうの好意が落ちる
  function s1(g, t, up) { R.sheet(g, up, zoom(t, 0), () => { const hd = one('hide'), ht = one('hate'), k = seg(t, hd - .25, hd + .15, E.out3); base(g); R.vtitle(g, '珍事件', t, -.7);
      R.folk(g, 260, GY, 430, { id: 1, arm: 'point' }); R.folk(g, 720, GY, 430, { id: 0, you: 0, flip: 1, arm: 'point' });
      trophy(g, 270, 835, 190); trophy(g, 710, 835, 190); cloth(g, 710, 835, 200, k, 'つらい');
      [0, 1, 2].forEach(i => heart(g, 190 + i * 80, 660, 66)); [0, 1, 2].forEach(i => { const f = i === 0 ? 0 : seg(t, V.falls[i] - .05, V.falls[i] + .5, E.in2); heart(g, 610 + i * 80 + f * 40, 660 + f * 700, 66, 1 - f); });
      tag(g, '堂々と', 260, 1478); tag(g, '隠した', 720, 1478, 1, RUST); R.slam(g, '隠したら、', '逆効果', t, -.2); fade(g, seg(t, ht, ht + .2), () => R.small(g, '※寸劇', 84, 1532 - 16, 26)); }); }
  // 2 手口：愚痴の吹き出しの中に、優勝杯が入っている
  function s2(g, t, up) { R.sheet(g, up, zoom(t, 1), () => { const sy = one('say'), pr = one('prize'), hr = one('hard'); base(g); R.vtitle(g, '手口', t, X[1] + .1);
      R.folk(g, 210, GY, 420, { id: 0, tilt: .2 + .1 * seg(t, hr, hr + .2) }); R.walkIn(g, 3, 780, GY, 390, t, X[1] + .1, X[1] + .7, { flip: 1 });
      bubble(g, '寝てないのに、\nまた表彰されて、\nつらい', 440, 780, pop(t, sy, .26), 54);
      const k = pop(t, pr, .3); if (k > 0) { g.save(); g.fillStyle = 'rgba(231,219,195,.0)'; g.restore(); at(g, 500, 1060, .06, k, () => { g.lineWidth = 8; g.strokeStyle = RUST; g.beginPath(); g.ellipse(0, 0, 130, 130, 0, 0, 7); g.fillStyle = SEP; g.fill(); g.stroke(); trophy(g, 0, 0, 180); }); g.strokeStyle = RUST; g.lineWidth = 7; g.setLineDash([14, 12]); g.beginPath(); g.moveTo(500, 930); g.lineTo(500, 900); g.stroke(); g.setLineDash([]); }
      R.slam(g, '中身は、', '自慢', t, pr); fade(g, seg(t, X[1] + .28, X[1] + .4), () => R.small(g, '※せりふは例', 84, 1516, 26)); }); }
  // 3 本人の作戦：自慢の得と同情の得を、両方もらうつもり
  function s3(g, t, up) { R.sheet(g, up, zoom(t, 2), () => { const a = one('want1'), b = one('want2'), bo = one('both'); base(g); R.vtitle(g, '作戦', t, X[2] + .12);
      R.folk(g, 480, GY, 430, { id: 0, tilt: -.1 });
      const card = (x, s, fn, k) => { if (k > 0) at(g, x, 800, 0, k, () => { g.fillStyle = SEP; g.lineWidth = 7; g.strokeStyle = INK; C.rr(g, -140, -150, 280, 300, 26); g.fill(); g.stroke(); fn(); text(g, s, 0, 100, { f: KF, w: 400, size: 54, fill: INK, align: 'center', k: 'lab' }); }); };
      card(215, 'すごい', () => trophy(g, 0, -40, 160), pop(t, a)); card(745, 'かわいそう', () => heart(g, 0, -40, 130), pop(t, b));
      const k = seg(t, bo - .2, bo + .2, E.io2); if (k > 0) { g.strokeStyle = RUST; g.lineWidth = 10; g.lineCap = 'round'; [[215, 1], [745, -1]].forEach(([x, d]) => { g.beginPath(); g.moveTo(x, 965); g.quadraticCurveTo(x + d * 30, 1130, mix(x, 480 - d * 90, k), mix(965, 1100, k)); g.stroke(); }); }
      R.slam(g, '本人は、', '両取り', t, bo); fade(g, seg(t, bo + .1, bo + .3), () => R.small(g, '※本人のつもり', 84, 1516, 26)); }); }
  // 4 実験：好かれやすさも、有能そうな度合いも、堂々と自慢より低い
  function s4(g, t, up) { R.sheet(g, up, zoom(t, 3), () => { const li = one('like'), ab = one('able'); base(g); R.vtitle(g, '実験', t, X[3] + .1);
      const group = (x, name, a, h1, h2) => { const k = seg(t, a - .15, a + .35, E.out3); [[0, h1, '#6b543d'], [1, h2, RUST]].forEach(([i, h, col]) => { const bx = x + i * 120 - 60, hh = h * k; g.fillStyle = col; g.fillRect(bx - 48, GY - hh, 96, hh); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(bx - 48, GY - hh, 96, hh); }); tag(g, name, x, 1478, seg(t, X[3] + .3, X[3] + .5)); };
      group(280, '好かれる', li, 560, 340); group(690, '有能そう', ab, 520, 320);
      fade(g, seg(t, X[3] + .4, X[3] + .6), () => { g.fillStyle = '#6b543d'; g.fillRect(100, 650, 44, 44); text(g, '堂々と自慢', 162, 674, { f: MF, w: 600, size: 38, fill: INK, k: 'lab' }); g.fillStyle = RUST; g.fillRect(100, 714, 44, 44); text(g, '自虐風自慢', 162, 738, { f: MF, w: 600, size: 38, fill: INK, k: 'lab' }); });
      R.slam(g, 'どちらも、', '低め', t, ab); fade(g, seg(t, X[3] + .5, X[3] + .7), () => R.small(g, SRC + '　図は模式図', 84, 1516, 26)); }); }
  // 5 比較：ただの愚痴の人には寄っていき、愚痴風の自慢からは離れていく
  function s5(g, t, up) { R.sheet(g, up, zoom(t, 4), () => { const pl = one('plain'), ba = one('bad'), q = seg(step(t, 18), pl, pl + .9, E.io2), r = seg(step(t, 18), ba - .2, ba + .7, E.io2); base(g); R.vtitle(g, '比較', t, X[4] + .1);
      R.folk(g, 150, GY, 380, { id: 4, tilt: .18 }); R.folk(g, 870, GY, 380, { id: 0, flip: 1, tilt: .1 });
      R.folk(g, mix(440, 290, q), GY, 360, { id: 3, flip: 1, walk: step(t, 18) * 11, amp: q > 0 && q < 1 ? .8 : 0 }); R.folk(g, mix(640, 540, r), GY, 360, { id: 5, flip: 1, walk: step(t, 18) * 11 + 2, amp: r > 0 && r < 1 ? .8 : 0 });
      const k = pop(t, pl + .8, .24); if (k > 0) heart(g, 220, 900, 100 * k); bubble(g, 'はあ…', 240, 760, pop(t, pl - .1, .2) * (1 - seg(t, ba - .3, ba - .1)), 54); bubble(g, '表彰が\nつらくて', 730, 780, pop(t, X[4] + .35, .2), 50, 1);
      tag(g, 'ただの愚痴', 220, 1478, seg(t, pl - .15, pl)); tag(g, '愚痴風の自慢', 710, 1478, seg(t, X[4] + .3, X[4] + .45), RUST);
      R.slam(g, '愚痴より、', '不評', t, ba); }); }
  // 6 はて：本人は遠慮したつもり
  function s6(g, t, up) { R.sheet(g, up, zoom(t, 5), () => { const sh = one('shy'), wh = one('why'); base(g); R.vtitle(g, 'はて', t, X[5] + .1);
      R.folk(g, 380, GY, 520, { id: 0, arm: 'point', tilt: .1 - .22 * seg(t, wh - .2, wh) }); trophy(g, 570, 1090, 170); cloth(g, 570, 1030, 160, 1, 'つらい');
      bubble(g, 'ひかえめに\n言ったのに', 340, 760, pop(t, sh, .24), 58);
      const k = pop(t, wh, .3); if (k > 0) text(g, '？', 770, 880, { f: KF, w: 400, size: 240 * k, fill: RUST, align: 'center', nolog: 1 });
      R.slam(g, '遠慮した、', 'つもり', t, sh); }); }
  // 7 答え：聞き手の虫めがねには、布の下の優勝杯が透けて見える
  function s7(g, t, up) { R.sheet(g, up, zoom(t, 6), () => { const le = one('lens'), se = one('seen'), k = seg(t, le - .45, le + .1, E.io3); base(g); R.vtitle(g, '答え', t, X[6] + .1);
      trophy(g, 340, 1030, 330); cloth(g, 340, 1030, 350, 1, 'つらい'); R.folk(g, 800, GY, 430, { id: 3, flip: 1, arm: 'point' });
      const lx = mix(760, 340, k), ly = mix(860, 1030, k); g.save(); g.beginPath(); g.arc(lx, ly, 165, 0, 7); g.clip(); g.fillStyle = SEP; g.fillRect(lx - 170, ly - 170, 340, 340); trophy(g, 340, 1030, 330); g.restore(); g.lineWidth = 20; g.strokeStyle = INK; g.beginPath(); g.arc(lx, ly, 165, 0, 7); g.stroke(); g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(lx + 122, ly + 122); g.lineTo(lx + 230, ly + 230); g.stroke();
      const s = seg(t, se - .08, se, E.in3); if (s > 0) at(g, 340, 1300, -.09, mix(2, 1, s), () => { g.globalAlpha = s; g.fillStyle = 'rgba(231,219,195,.95)'; g.fillRect(-200, -66, 400, 132); g.strokeStyle = '#a03a28'; g.lineWidth = 10; g.strokeRect(-188, -54, 376, 108); text(g, '本音じゃない', 0, 2, { f: KF, w: 400, size: 58, fill: '#a03a28', align: 'center', nolog: 1 }); });
      R.slam(g, '聞き手には、', 'バレてる', t, se); }); }
  // 8 対策：布を外して、そのまま言う
  function s8(g, t, up) { R.sheet(g, up, zoom(t, 7), () => { const st = one('straight'), be = one('better'), off = seg(t, st - .1, st + .4, E.in2); base(g); R.vtitle(g, '手当て', t, X[7] + .1);
      R.folk(g, 290, GY, 440, { id: 0, arm: 'point', tilt: -.06 }); trophy(g, 440, 930, 230); if (off < 1) at(g, -off * 620, off * 90, 0, 1, () => fade(g, 1 - off, () => cloth(g, 440, 930, 240, 1)));
      [0, 1].forEach(i => R.walkIn(g, 3 + i * 2, 690 + i * 160, GY, 360, t, X[7] + .1 + i * .1, X[7] + .7 + i * .1, { flip: 1 }));
      bubble(g, '表彰された！', 400, 700, pop(t, st, .24), 58); const k = pop(t, be, .24); if (k > 0) heart(g, 770, 900, 100 * k);
      R.slam(g, '言うなら、', 'まっすぐ', t, st); fade(g, seg(t, X[7] + .5, X[7] + .7), () => R.small(g, '自虐風より、堂々の自慢のほうが評価は上。図はたとえ', 84, 1516, 26)); }); }
  // 9 本人へ返す：背中の後ろに、優勝杯がのぞいている → 最初の絵へ
  function s9(g, t, up) { R.sheet(g, up, zoom(t, 8), () => { const iy = one('iya'), he = one('heard'); base(g); R.vtitle(g, 'あなた', t, X[8] + .1);
      trophy(g, 165, 1110 - 30 * seg(t, he - .1, he + .2, E.back), 180); R.folk(g, 290, GY, 470, { id: 1, you: 1, tilt: -.06 }); tag(g, 'あなた', 290, 1478, seg(t, X[8] + .2, X[8] + .4), RUST);
      [0, 1].forEach(i => R.walkIn(g, 3 + i * 2, 680 + i * 170, GY, 390, t, X[8] + .05 + i * .1, X[8] + .6 + i * .1, { flip: 1 }));
      bubble(g, 'いやあ、全然', 370, 760, pop(t, iy, .24), 58);
      [0, 1].forEach(i => { const k = pop(t, he + i * .12, .2); if (k > 0) at(g, 680 + i * 170, 920, 0, k, () => { g.fillStyle = SEP; g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.ellipse(0, 0, 66, 40, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(-18, 2, 22, 0, 7); g.fill(); }); });
      R.slam(g, '聞かれて', 'おります', t, he); }); fade(g, seg(t, S.D - .32, S.D - .03, E.io2), () => s1(g, 0, 1)); }
  const SC = [s1, s2, s3, s4, s5, s6, s7, s8, s9];
  STY.film({ id: 'w-jiman', style: 'P01', topic: '自虐風自慢', D: S.D, setup: () => { R.setup(); P = R.pages({ a: ['堂々'], b: ['寝て'], c: ['両取り'], d: ['好かれ'], e: ['ただの'], f: ['遠慮'], g: ['本音'], h: ['そのまま'], i: ['聞かれて'] }); },
    draw(g, t) {
      g.fillStyle = R.BG; g.fillRect(0, 0, W, H); let i = 0; while (i < SC.length - 1 && t >= X[i + 1]) i++;
      const pg = V.page.findIndex(w => t > w[0] && t < w[1]), cl = V.curl.findIndex(w => t > w[0] && t < w[1]);
      if (pg >= 0) { const n = [1, 3, 5, 7][pg]; SC[n - 1](g, Math.min(t, X[n] - .001), 1); SC[n](g, Math.max(t, X[n]), seg(t, ...V.page[pg], E.io3)); }
      else if (cl >= 0) { const n = [2, 4, 6, 8][cl]; SC[n - 1](g, Math.min(t, X[n] - .001), 1); R.curl(g, seg(t, ...V.curl[cl], E.io3), () => SC[n](g, Math.max(t, X[n]), 1)); }
      else SC[i](g, t, 1);
      R.subs(g, t, P); R.scratches(g, t);
    } });
})();
