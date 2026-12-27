/* P01-A「B専は、本当にいるのか？」。時刻は S（声）からだけ取る。どの場面も同じ作法：紙が出る／めくれる → 右の枠に縦書きの題字 → 人が歩いて並ぶ → 大きな 2 行が判のように落ちる → 出典が小さく出る。
   同じ顔は最後まで一つも変えない。変わるのは下の星（見る側の点）だけ */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, step } = C, R = RADIO, { SEP, INK, KF, MF, RUST, GY } = R, V = S.ev, X = [...S.cut, S.D], one = k => V[k][0], PAL = PROPS.PAL.P01; let P;
  const F0 = { eye: .45, gap: .58, nose: .64, mouth: .5, wide: .55, hair: 0, mood: .3 }, FY = { eye: .55, gap: .45, nose: .45, mouth: .55, wide: .45, hair: 2, mood: .45 };
  const FACES = [F0, { eye: .9, gap: .8, nose: .25, mouth: .75, wide: .85, hair: 1, mood: .2 }, { eye: .2, gap: .35, nose: .9, mouth: .85, wide: .6, hair: 2, mood: .5 }, { eye: .7, gap: .2, nose: .5, mouth: .3, wide: .3, hair: 3, mood: .6 },
    { eye: .35, gap: .9, nose: .35, mouth: .55, wide: .45, hair: 1, mood: -.1 }, { eye: .6, gap: .5, nose: .8, mouth: .2, wide: .75, hair: 0, mood: .1 }, { eye: .8, gap: .3, nose: .15, mouth: .6, wide: .2, hair: 2, mood: .8 }, { eye: .1, gap: .7, nose: .55, mouth: .4, wide: .95, hair: 3, mood: .4 }];
  const zoom = (t, i) => 1 + .035 * seg(t, X[i], X[i + 1], E.lin), base = g => { g.fillStyle = INK; g.fillRect(-60, GY, W + 200, 6); };
  const tag = (g, s, x, y, k = 1, fill = INK) => fade(g, k, () => { const w = Math.max(150, [...s].length * 46 + 40); g.fillStyle = fill; g.fillRect(x - w / 2, y - 56, w, 60); text(g, s, x, y - 25, { f: KF, w: 400, size: 44, fill: SEP, align: 'center', k: 'lab' }); });
  // 額に入った顔。中身の顔は変えない
  const frame = (g, x, y, s, f, o = {}) => at(g, x, y, o.r || 0, o.k === undefined ? 1 : o.k, () => { g.fillStyle = o.col || '#6b543d'; g.fillRect(-s * .62, -s * .66, s * 1.24, s * 1.32); g.fillStyle = SEP; g.fillRect(-s * .54, -s * .58, s * 1.08, s * 1.16); PROPS.face(g, 0, 0, s, PAL, f); });
  const star = (g, x, y, r, on) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .46 : r; i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = on ? RUST : 'rgba(122,84,58,.16)'; g.fill(); g.lineWidth = Math.max(2, r * .09); g.strokeStyle = on ? RUST : '#8a7a62'; g.stroke(); };
  // 星の列：n 個中 lit 個。times はその順に点いた時刻（新しく点いた星は少し跳ねる）
  const stars = (g, t, x, y, r, lit, times = [], n = 5) => { const done = times.filter(z => z <= t).length; for (let i = 0; i < n; i++) { const k = i - (lit - done), t0 = k >= 0 && k < done ? times[k] : undefined, pop = t0 === undefined ? 1 : 1 + .35 * Math.exp(-(t - t0) * 11); star(g, x + (i - (n - 1) / 2) * r * 2.35, y, r * pop, i < lit); } };
  // 1 起こるはずのない事態：同じ顔の下で、星だけが増える
  function s1(g, t, up) { R.sheet(g, up, zoom(t, 0), () => { const n = 1 + V.stars.filter(z => z <= t).length; R.vtitle(g, '臨時速報', t, -.7); frame(g, 480, 900, 440, F0); stars(g, t, 480, 1270, 44, n, V.stars); tag(g, '整形なし', 480, 1390); R.slam(g, '整形せずに、', '顔が上昇', t, -.2); fade(g, seg(t, V.lock[0], V.lock[0] + .15), () => R.small(g, '※寸劇', 84, 1482, 30)); }); }
  // 2 通報：友人は夢中、周りは首をかしげる
  function s2(g, t, up) { R.sheet(g, up, zoom(t, 1), () => { const bs = one('bsen'), W0 = V.walk; base(g); R.vtitle(g, '通報', t, X[1] + .1); frame(g, 530, 800, 270, F0, { k: seg(t, X[1] + .1, X[1] + .4, E.back) }); R.walkIn(g, 4, 250, GY, 380, t, X[1] + .05, X[1] + .7, { you: 1 });
      for (let i = 0; i < 3; i++) { const t0 = V.walk[i + 1][0], x = 640 + i * 110; R.walkIn(g, i * 2 + 1, x, GY, 300, t, t0, t0 + .5, { tilt: .26 }); fade(g, seg(t, t0 + .55, t0 + .75), () => text(g, '？', x + 20, GY - 340, { f: KF, w: 400, size: 74, fill: '#8a7a62', align: 'center', k: '' })); }
      for (let i = 0; i < 4; i++) { const ph = ((t - X[1]) * .8 + i * .25) % 1; fade(g, t > X[1] + .7 ? Math.sin(ph * Math.PI) : 0, () => PROPS.draw(g, 'heart', 300 + ph * 130 + Math.sin(ph * 8 + i) * 16, 1070 - ph * 200, 52, PAL)); }
      const q = seg(t, bs - .09, bs, E.in3); if (q > 0) at(g, 196, 830, -.1, mix(2, 1, q), () => { g.globalAlpha = q * .96; g.fillStyle = 'rgba(231,219,195,.95)'; g.fillRect(-108, -122, 216, 244); g.strokeStyle = '#a03a28'; g.lineWidth = 11; g.strokeRect(-95, -109, 190, 218); text(g, 'B専', 0, -40, { f: KF, w: 400, size: 86, fill: '#a03a28', align: 'center', nolog: 1 }); text(g, '疑い', 0, 52, { f: KF, w: 400, size: 80, fill: '#a03a28', align: 'center', nolog: 1 }); });
      R.slam(g, '周りは、', '首かしげ', t, S.kw('b', '首を')); }); }
  // 3 調査：二人が選ぶ顔は、4 つのうち 2 つしか重ならない
  const PA = [0, 2, 5, 6], PB = [2, 3, 4, 5], GX = i => 170 + (i % 4) * 205, GYR = i => 882 + Math.floor(i / 4) * 228;
  function s3(g, t, up) { R.sheet(g, up, zoom(t, 2), () => { R.vtitle(g, '顔の好み', t, X[2] + .15); for (let i = 0; i < 8; i++) { const k = seg(t, X[2] + .05 + i * .05, X[2] + .3 + i * .05, E.back); if (k > 0) frame(g, GX(i), GYR(i), 138, FACES[i], { k }); }
      PA.forEach((i, j) => { const k = seg(t, V.pickA[j] - .06, V.pickA[j] + .1, E.back); if (k > 0) PROPS.draw(g, 'heart', GX(i) - 54, GYR(i) - 100, 74 * k, PAL); });
      PB.forEach((i, j) => { const k = seg(t, V.pickB[j] - .06, V.pickB[j] + .1, E.back); if (k > 0) star(g, GX(i) + 54, GYR(i) - 100, 36 * k, 1); });
      const h = one('half'); if (t > h - .1) PA.filter(i => PB.includes(i)).forEach(i => { g.strokeStyle = RUST; g.lineWidth = 9; g.beginPath(); g.ellipse(GX(i), GYR(i), 122, 128, 0, -1.6, -1.6 + 6.4 * seg(t, h - .1, h + .3, E.io2)); g.stroke(); });
      fade(g, seg(t, X[2] + .4, X[2] + .7), () => { PROPS.draw(g, 'heart', 130, 1330, 60, PAL); text(g, 'Aさんの好み', 180, 1330, { f: MF, w: 600, size: 38, fill: INK, k: 'lab' }); star(g, 590, 1330, 30, 1); text(g, 'Bさんの好み', 640, 1330, { f: MF, w: 600, size: 38, fill: INK, k: 'lab' }); });
      R.slam(g, '好みは、', '半分だけ', t, h); R.small(g, 'Germine ほか (2015)　図は模式図', 84, 1420, 30); }); }
  // 4 知り合うほど割れる：同じ所にいた人が、別々の顔へ歩き出す
  const HOME = [0, 1, 2, 0, 2, 0, 2], CL = i => 330 + i * 55;
  function s4(g, t, up) { R.sheet(g, up, zoom(t, 3), () => { const sp = V.split; base(g); R.vtitle(g, '知り合う', t, X[3] + .1); [0, 1, 2].forEach(i => frame(g, 190 + i * 270, 884, 160, FACES[i + 1])); const cnt = [0, 0, 0];
      for (let i = 0; i < 7; i++) { const h = HOME[i], n = cnt[h]++, to = 110 + h * 270 + n * 70, q = seg(step(t, 18), sp[i], sp[i] + .7, E.io2), x = mix(CL(i), to, q), mv = q > 0 && q < 1; R.folk(g, x, GY + 2, 290, { id: i + 2, flip: to < CL(i) && mv, walk: step(t, 18) * 11 + i, amp: mv ? .8 : 0, arm: 'cross' }); }
      fade(g, seg(t, X[3] + .3, X[3] + .6), () => { text(g, '初対面', 84, 1080, { f: KF, w: 400, size: 44, fill: '#8a7a62', k: 'lab' }); }); const w = seg(t, sp[0], sp[6] + .6); fade(g, w, () => { g.strokeStyle = RUST; g.lineWidth = 8; g.beginPath(); g.moveTo(250, 1078); g.lineTo(mix(250, 610, w), 1078); g.moveTo(mix(250, 610, w) - 26, 1056); g.lineTo(mix(250, 610, w), 1078); g.lineTo(mix(250, 610, w) - 26, 1100); g.stroke(); text(g, '知り合い', 640, 1080, { f: KF, w: 400, size: 44, fill: RUST, k: 'lab' }); });
      R.slam(g, '知るほど、', '割れる', t, S.kw('d', '割れて')); R.small(g, 'Eastwick & Hunt (2014)　図は模式図', 84, 1482, 30); }); }
  // 5 卒業アルバム：同級生は好きなぶん高い点、知らない人は据え置き
  function s5(g, t, up) { R.sheet(g, up, zoom(t, 4), () => { const u = V.up, f = one('flat'), nUp = 1 + u.filter(z => z <= t).length; base(g); R.vtitle(g, 'アルバム', t, X[4] + .1); g.fillStyle = '#6b543d'; g.fillRect(266, 590, 468, 320); g.fillStyle = SEP; g.fillRect(282, 604, 214, 292); g.fillRect(504, 604, 214, 292); g.fillStyle = 'rgba(38,35,30,.25)'; g.fillRect(498, 590, 4, 320); frame(g, 389, 752, 134, F0); frame(g, 611, 752, 134, F0); text(g, '卒業アルバム', 500, 940, { f: MF, w: 600, size: 36, fill: INK, align: 'center', k: 'lab' });
      R.walkIn(g, 2, 250, GY, 270, t, X[4] + .1, X[4] + .7); tag(g, '同級生', 250, 1032, seg(t, X[4] + .7, X[4] + .85), RUST); if (t > X[4] + .8) { stars(g, t, 250, 1080, 25, nUp, u); PROPS.draw(g, 'heart', 368, 1002, 62 * seg(t, u[0] - .1, u[0] + .1, E.back), PAL); }
      if (t > f - .2) { R.walkIn(g, 5, 750, GY, 270, t, f - .2, f + .35, { flip: 1 }); tag(g, '知らない人', 750, 1032, seg(t, f + .35, f + .5)); if (t > f + .4) stars(g, t, 750, 1080, 25, 2); }
      t < f ? R.slam(g, '好きなほど、', '高得点', t, u[0]) : R.slam(g, '知らない人は、', '据え置き', t, f); R.small(g, 'Kniffin & Wilson (2004)　小さな研究', 84, 1482, 30); }); }
  // 6 答え：同じ顔が、それぞれ「自分だけの顔」になる
  function s6(g, t, up) { R.sheet(g, up, zoom(t, 5), () => { const a = one('answer'), fr = V.frames, DEC = ['heart', 'star', 'crown', 'ring']; base(g); R.vtitle(g, '答え', t, X[5] + .1); [0, 1, 2, 3].forEach(i => { const x = 150 + i * 235, t0 = X[5] + .05 + i * .1; R.walkIn(g, i + 1, x, GY, 290, t, t0, t0 + .55, { you: i === 1 }); const k = seg(t, fr[i] - .1, fr[i] + .15, E.back); if (k > 0) { const y = 880 + (i % 2) * 24; frame(g, x, y, 130, F0, { k, col: i === 1 ? RUST : '#6b543d', r: (i - 1.5) * .035 }); const d = DEC[i]; d === 'star' ? star(g, x, y - 130, 36 * k, 1) : PROPS.draw(g, d, x, y - 132, 80 * k, PAL); } }); R.slam(g, '知るほど、', '自分だけ', t, a); }); }
  // 7 判定：全員に札が付く
  function s7(g, t, up) { R.sheet(g, up, zoom(t, 6), () => { const v = one('verdict'), XS = [110, 270, 430, 590, 750]; base(g); R.vtitle(g, '判定', t, X[6] + .1); XS.forEach((x, i) => { const t0 = X[6] + .02 + i * .08; R.walkIn(g, i + 1, x, GY, 330, t, t0, t0 + .5, { you: i === 2 }); if (i === 2) tag(g, 'あなた', x, GY - 344, seg(t, t0 + .5, t0 + .65)); const k = seg(t, V.tags[i] - .08, V.tags[i] + .08, E.back); if (k > 0) at(g, x, GY - 460 - (i % 2) * 74, (i - 2) * .05, k, () => { g.fillStyle = SEP; g.fillRect(-70, -40, 140, 80); g.strokeStyle = '#a03a28'; g.lineWidth = 7; g.strokeRect(-70, -40, 140, 80); text(g, 'B専', 0, 2, { f: KF, w: 400, size: 52, fill: '#a03a28', align: 'center', k: 'lab' }); }); }); R.slam(g, '誰もが、', 'B専', t, v); }); }
  // 8 本人へ返す：あなたの顔の星が増える → 最初の絵へ
  function s8(g, t, up) { R.sheet(g, up, zoom(t, 7), () => { const n = 1 + V.again.filter(z => z <= t).length; R.vtitle(g, 'あなた', t, X[7] + .1); frame(g, 480, 900, 440, FY); stars(g, t, 480, 1270, 44, n, V.again); tag(g, 'あなた', 480, 1390, seg(t, X[7] + .25, X[7] + .45), RUST); R.slam(g, 'あなたの顔も、', '上昇中', t, X[7] + .15); }); fade(g, seg(t, S.D - .32, S.D - .03, E.io2), () => s1(g, 0, 1)); }
  const SC = [s1, s2, s3, s4, s5, s6, s7, s8];
  STY.film({ id: 'w-bsen', style: 'P01', topic: 'B専', D: S.D, setup: () => { R.setup(); P = R.pages({ a: ['そんな'], b: ['B専'], c: ['顔の'], e: ['好きだった'], g: ['その顔'], d: ['意見'], f: ['そうは'], h: ['B専'], i: ['どこかで'] }); },
    draw(g, t) {
      g.fillStyle = R.BG; g.fillRect(0, 0, W, H); let i = 0; while (i < SC.length - 1 && t >= X[i + 1]) i++;
      const pg = V.page.findIndex(w => t > w[0] && t < w[1]), cl = V.curl.findIndex(w => t > w[0] && t < w[1]);
      if (pg >= 0) { const n = [1, 3, 5, 7][pg]; SC[n - 1](g, Math.min(t, X[n] - .001), 1); SC[n](g, Math.max(t, X[n]), seg(t, ...V.page[pg], E.io3)); }
      else if (cl >= 0) { const n = [2, 4, 6][cl]; SC[n - 1](g, Math.min(t, X[n] - .001), 1); R.curl(g, seg(t, ...V.curl[cl], E.io3), () => SC[n](g, Math.max(t, X[n]), 1)); }
      else SC[i](g, t, 1);
      R.subs(g, t, P); R.scratches(g, t);
    } });
})();
