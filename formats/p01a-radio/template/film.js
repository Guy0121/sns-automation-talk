/* P01-A ★ひな形（ダミーの題材）。時刻は S（声）からだけ取る。どの場面も同じ作法：紙が出る／めくれる → 右の枠に縦書きの題字 → 人が左から歩いて並ぶ → 大きな 2 行が判のように落ちる → 出典が小さく出る */
(function () {
  const { W, H, E, seg, mix, at, fade, text, hash, step } = C, R = RADIO, { SEP, INK, KF, RUST, GY } = R, V = S.ev, X = [...S.cut, S.D], one = k => V[k][0]; let P;
  const zoom = (t, i) => 1 + .035 * seg(t, X[i], X[i + 1], E.lin), base = g => { g.fillStyle = INK; g.fillRect(-60, GY, W + 200, 6); };
  const tag = (g, s, x, y, k = 1) => fade(g, k, () => { g.fillStyle = INK; g.fillRect(x - 92, y - 60, 184, 62); text(g, s, x, y - 28, { f: KF, w: 400, size: 48, fill: SEP, align: 'center', k: 'lab' }); });
  const stand = (g, x, y, w = 150) => { if (y >= GY) return; g.fillStyle = '#6b543d'; g.fillRect(x - w / 2, y, w, GY - y); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(x - w / 2, y, w, GY - y); };
  const slot = i => i === 0 ? 300 : 560 + (i - 1) * 32;                       // 真ん中の線より右に集まる並び

  // 1 結論を絵で言い切る：基準の線より上に、あなただけが立つ（0 コマ目から見出しと主役をそろえる）
  function s1(g, t, up) { R.sheet(g, up, zoom(t, 0), () => { const k = seg(t, one('lock') - .3, one('lock'), E.back), y = mix(GY, 1060, k); base(g); R.vtitle(g, '題字は縦', t, -.9); [[110, 1], [230, 3], [640, 2], [760, 5], [880, 6]].forEach(([x, id]) => R.walkIn(g, id, x, GY, 300, t, -1.2, -.4)); R.level(g, 1090, '基準', 1); stand(g, 430, y); R.folk(g, 430, y, 340, { id: 4, you: 1 }); tag(g, 'あなた', 430, y - 352); R.up(g, 580, 1064, 190, k); R.slam(g, '結論の前半、', '言い切る', t, -.2); }); }
  // 2 調査：山が盛り上がり、人が歩いて並ぶ → 数字の瞬間に判
  function s2(g, t, up) { R.sheet(g, up, zoom(t, 1), () => { const k = seg(t, X[1] + .1, X[1] + .7, E.io3); R.hill(g, t, k, 1 - k); R.mid(g, seg(t, X[1] + .5, X[1] + .85, E.out3)); for (let i = 13; i >= 0; i--) R.walkIn(g, i * 3 + 4, slot(i), GY + 2, 232, t, ...V.walk[i]); R.vtitle(g, '調査の題', t, X[1] + .22); R.slam(g, '九割が', '同じ答え', t, one('big')); fade(g, seg(t, one('big') + .4, one('big') + .7), () => R.small(g, '著者 (年)　図は模式図', 84, 640, 34)); }); }
  // 3 矛盾：ますの数と人の数が合わない
  function s3(g, t, up) { R.sheet(g, up, zoom(t, 2), () => { const M = one('short'), a = X[2] + .1, B = R.seats(g, 84, 730, 5, 108, 5, seg(t, a, a + .4)); R.small(g, '席は 5 つ', 84, 690, 44); base(g); R.vtitle(g, '数えると', t, a); for (let i = 0; i < 9; i++) { const z = a + i * Math.max(.6, M - a - .4) / 9; i < 5 ? R.walkIn(g, i, B[i][0], 888, 154, t, z, z + .5) : R.walkIn(g, i, 330 + (i - 5) * 150, GY, 330, t, z, z + .5); } fade(g, seg(t, M, M + .2), () => { g.strokeStyle = RUST; g.lineWidth = 8; g.strokeRect(250, 1040, 610, 372); text(g, '席がない 4 人', 555, 990, { f: KF, w: 400, size: 62, fill: RUST, align: 'center', k: 'lab' }); }); R.slam(g, 'これでは、', '足りない', t, M); }); }
  // 4 理由：自分だけが見えていて、他人は点線。言葉に合わせて一人ずつ現れる
  function s4(g, t, up) { R.sheet(g, up, zoom(t, 3), () => { const B = V.others; base(g); R.vtitle(g, '理由の題', t, X[3] + .2); R.walkIn(g, 4, 130, GY, 380, t, X[3] + .05, X[3] + .6, { you: 1 }); tag(g, 'あなた', 140, GY - 396, seg(t, X[3] + .6, X[3] + .75)); g.fillStyle = INK; g.fillRect(240, 1010, 560, 5); for (let i = 0; i < 8; i++) { const x = 310 + (i % 4) * 140, y = i < 4 ? 1010 : GY; g.save(); g.setLineDash([12, 10]); g.strokeStyle = '#8a7a62'; g.lineWidth = 5; g.strokeRect(x - 56, y - 312, 112, 306); g.restore(); const k = seg(t, B[i], B[i] + .15); fade(g, .3 * k, () => R.folk(g, x, y, 300, { id: i + 5, arm: 'cross' })); fade(g, 1 - .5 * k, () => text(g, '？', x, y - 160, { f: KF, w: 400, size: 80, fill: '#8a7a62', align: 'center', k: '' })); } R.slam(g, '見えるのは、', '自分だけ', t, S.kw('d', 'ご自分')); }); }
  // 5 逆の証拠：同じ人たちが反対側へ動く
  function s5(g, t, up) { R.sheet(g, up, zoom(t, 4), () => { const [a, b] = V.slide[0]; R.hill(g, t, 1); R.mid(g, 1); for (let i = 13; i >= 0; i--) { const d = hash(i + 4) * .25, q = seg(step(t, 18), a + d, b + d, E.io2), mv = q > 0 && q < 1; R.folk(g, mix(slot(i), 1000 - slot(i), q), GY + 2 - (mv ? Math.abs(Math.sin(q * 9)) * 12 : 0), 232, { id: i * 3 + 4, flip: 1, walk: step(t, 18) * 11 + i, amp: mv ? .8 : 0, arm: 'cross' }); } R.vtitle(g, '逆の証拠', t, X[4] + .2); R.slam(g, '今度は、', '反対側', t, one('low')); fade(g, seg(t, X[4] + .6, X[4] + .9), () => R.small(g, '別の研究 (年)　図は模式図', 84, 640, 34)); }); }
  // 6 答え：全員が同じ高さへ上がる。画面でいちばん大きい文字
  function s6(g, t, up) { R.sheet(g, up, zoom(t, 5), () => { base(g); R.vtitle(g, '答え', t, X[5] + .1); [150, 340, 530, 720].forEach((x, i) => { const k = seg(t, V.lift[i] - .1, V.lift[i] + .2, E.back), y = mix(GY, 1100, k); stand(g, x, y); R.folk(g, x, y, 300, { id: i + 2, you: i === 1 }); R.up(g, x + 80, 1360, 120, k, RUST, 18); }); R.level(g, 1130, '基準', 1); R.slam(g, '答えは、', '一文で', t, one('answer')); }); }
  // 7 視聴者に返す：みんなも同じ台に上がる。最後の 0.3 秒で 1 の最初の絵へ溶けて戻る（ループ）
  function s7(g, t, up) { R.sheet(g, up, zoom(t, 6), () => { const l = one('you'), XS = [110, 270, 430, 590, 750]; base(g); R.vtitle(g, 'お聴きの方', t, X[6] + .1); XS.forEach((x, i) => { const u = l + (i === 2 ? 0 : .3 + i * .08), y = mix(GY, 1060, seg(t, u - .1, u + .2, E.back)), a = X[6] + .05 + i * .1; stand(g, x, y, 140); R.walkIn(g, i + 2, x, y, 320, t, a, a + .55, { you: i === 2 }); if (i === 2) tag(g, 'あなた', x, y - 332, seg(t, a + .55, a + .7)); }); R.level(g, 1090, '基準', 1); R.slam(g, 'もちろん、', 'あなたも', t, l); }); fade(g, seg(t, S.D - .3, S.D - .03, E.io2), () => s1(g, 0, 1)); }
  const SC = [s1, s2, s3, s4, s5, s6, s7];
  STY.film({ id: 'w-__SLUG__', style: 'P01', topic: 'ひな形', D: S.D, setup: () => { R.setup(); P = R.pages({ b: ['九割'], d: ['他人'], e: ['今度は'], g: ['もちろん'] }); },   // 長い行を 2 枚に分ける語
    draw(g, t) {
      g.fillStyle = R.BG; g.fillRect(0, 0, W, H); let i = 0; while (i < SC.length - 1 && t >= X[i + 1]) i++;
      const pg = V.page.findIndex(w => t > w[0] && t < w[1]), cl = V.curl.findIndex(w => t > w[0] && t < w[1]);
      if (pg >= 0) { const n = [1, 3, 5][pg]; SC[n - 1](g, Math.min(t, X[n] - .001), 1); SC[n](g, Math.max(t, X[n]), seg(t, ...V.page[pg], E.io3)); }              // 次の紙が下から出る
      else if (cl >= 0) { const n = [2, 4, 6][cl]; SC[n - 1](g, Math.min(t, X[n] - .001), 1); R.curl(g, seg(t, ...V.curl[cl], E.io3), () => SC[n](g, Math.max(t, X[n]), 1)); }   // めくれる
      else SC[i](g, t, 1);
      R.subs(g, t, P); R.scratches(g, t);
    } });
})();
