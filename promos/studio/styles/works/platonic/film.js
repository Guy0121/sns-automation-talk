/* R03-A「プラトニックラブとは、なにか？」。たとえは一つ：はしご＝愛の向かう先が広がっていく順（プラトン『饗宴』）。灯り＝美しさ。
   一続きの世界を、カメラが上り下りする。時刻は S（声）からだけ取る。cold 0（紙の明るさ）〜1（夜） */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, hash } = C, L = LAMPS, { WI, PK, CR, IN, rgb, mc, man, self, ball } = L, V = S.ev, X = [...S.cut, S.D], kw = S.kw, one = k => V[k][0]; let P;
  const WALK = { hair: 'short', coat: 'long', arm: 'hang', bag: 'none', w: 1, h: 1, tilt: -.05 }, LOVE = { hair: 'bun', coat: 'skirt', arm: 'hang', bag: 'none', w: .92, h: 1, tilt: .02 };
  const RY = [1200, 870, 540, 210, -120, -450], FLOOR = 1440, NAME = ['ひとりの体', 'どの体も', '心', '営み', '学び', '美しさ'];
  const UP = V.up, cross = one('cross');
  // カメラ：[時刻, 見る高さ, 倍率, 画面の高さ]。時刻の順に移る
  const K = [[0, 1190, 1.12, 1150], [X[1] - .1, 375, .52, 990], [X[2] - .2, 1190, 1.06, 1180], [UP[1] - .15, 870, 1.06, 1150], [UP[2] - .15, 540, 1.06, 1150],
    [UP[3] - .15, 210, 1.06, 1150], [UP[4] - .15, -120, 1.06, 1150], [UP[5] - .15, -450, 1.06, 1150], [X[5] - .1, 375, .52, 990], [X[7] - .15, 540, .8, 1100]];
  const cam = t => { let c = K[0].slice(1); for (let i = 1; i < K.length; i++) { const q = seg(t, K[i][0], K[i][0] + (i === 1 || i === 8 ? .9 : .5), E.io3); if (q <= 0) break; c = c.map((v, j) => mix(v, K[i][j + 1], q)); } return c; };
  const cold = t => t < X[4] ? 1 : t < X[5] ? 1 - seg(t, UP[3] - .2, UP[5] + .5, E.io2) : 0;
  const halo = (g, x, y, r, k, col = PK) => { if (k <= .01 || r <= 7) return; const b = g.createRadialGradient(x, y, 6, x, y, r); b.addColorStop(0, rgb(col, .85 * k)); b.addColorStop(.6, rgb(col, .28 * k)); b.addColorStop(1, rgb(col, 0)); g.fillStyle = b; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const night = (g, t, k) => { for (let i = 0; i < 30; i++) { g.fillStyle = rgb(CR, .24 * k); g.fillRect(hash(i + 30) * 1080 + Math.sin(t * .7 + i) * 26, ((hash(i) * 1500 - t * (18 + hash(i + 9) * 22)) % 1500 + 1500) % 1500 + 260, 7, 7); } };
  const lit = (t, i) => i === 0 ? .55 + .45 * seg(t, UP[0] - .1, UP[0] + .2, E.out3) : seg(t, UP[i] - .1, UP[i] + .2, E.out3);   // 一段目の相手は最初から見えている                              // i 段目が灯った量
  const climbY = t => { let y = FLOOR; UP.forEach((u, i) => { y = mix(y, RY[i], seg(t, u - .12, u + .34, E.io3)); }); return mix(y, RY[2], seg(t, X[7] - .15, X[7] + .4, E.io3)); };
  // 段のそばの見せ物：その段で恋をしているもの
  function exhibit(g, t, i, P_, s, c, k) {
    if (k <= .01) return; const sh = seg(t, one('small') - .1, one('small') + .7, E.io2) * (1 - seg(t, X[7] - .2, X[7] + .2)); if (i === 0) s *= 1 - .6 * sh; else if (i === 5) s *= 1 + .3 * sh;      // 最初の熱は小さく、その先は大きく
    const [x, y] = P_(232, RY[i]), col = rgb(mc(WI, PK, c * .9)), sp = (dx, h, o) => man(g, o || LOVE, x + dx * s, y, h * s, 1, col, {});
    fade(g, k, () => {
      halo(g, x, y - 120 * s, (150 + 14 * Math.sin(t * 2.4 + i)) * s * (i === 5 ? 1.7 : 1), i === 5 ? 1 : .6 + .3 * c);
      if (i === 0) sp(0, 250);
      else if (i === 1) { sp(-64, 190, WALK); sp(64, 196); sp(0, 232, { hair: 'long', coat: 'long', arm: 'hang', bag: 'none', w: 1, h: 1, tilt: 0 }); }
      else if (i === 2) { sp(0, 250); ball(g, x + 4 * s, y - 150 * s, (17 + 3 * Math.sin(t * 5)) * s, c, 1); }
      else if (i === 3) { man(g, WALK, x - 72 * s, y, 215 * s, 1, col, { arm: 'point' }); man(g, LOVE, x + 72 * s, y, 215 * s, -1, col, { arm: 'point' }); ball(g, x, y - 165 * s, 15 * s, c, 1); }
      else if (i === 4) { PROPS.draw(g, 'book', x, y - 110 * s, 210 * s, PROPS.PAL.R03); ball(g, x, y - 200 * s, 16 * s, c, 1); }
      else { ball(g, x, y - 140 * s, (62 + 6 * Math.sin(t * 2.6)) * s, c, 1); for (let j = 0; j < 14; j++) { const a = j / 14 * 6.283 + t * .12; g.strokeStyle = rgb(mc(WI, PK, c), .55); g.lineWidth = 4 * s; g.beginPath(); g.moveTo(x + Math.cos(a) * 92 * s, y - 140 * s + Math.sin(a) * 92 * s); g.lineTo(x + Math.cos(a) * 138 * s, y - 140 * s + Math.sin(a) * 138 * s); g.stroke(); } }
    });
  }
  function world(g, t, c) {
    const [fy, s, ay] = cam(t), P_ = (wx, wy) => [500 + (wx - 540) * s, ay + (wy - fy) * s], ink = mc(IN, CR, c), back = mc(mc(WI, PK, c), mc(CR, IN, c), .55);
    // はしご：縦の 2 本と段。まだの段は薄い
    const top = -620, grow = seg(t, X[1] - .2, X[1] + .9, E.io2), yTop = mix(RY[1] - 140, top, grow);
    [-140, 140].forEach(dx => { const [x0, fy0] = P_(540 + dx, FLOOR), y0 = Math.min(fy0, 1496), [x1, y1] = P_(540 + dx, yTop); g.strokeStyle = rgb(back); g.lineWidth = 14 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); });
    RY.forEach((ry, i) => { const app = i === 0 ? 1 : seg(t, V.rails[i] - X[0] + X[1] - .15, V.rails[i] - X[0] + X[1] + .15, E.out3); if (app <= 0) return; const [x0, y] = P_(400, ry), [x1] = P_(680, ry), on = lit(t, i); if (on > .01) halo(g, (x0 + x1) / 2, y, 230 * s, .55 * on); g.strokeStyle = rgb(mc(back, mc(WI, CR, c), on), app); g.lineWidth = (16 + 6 * on) * s; g.beginPath(); g.moveTo(x0, y); g.lineTo(mix(x0, x1, app), y); g.stroke(); });
    RY.forEach((ry, i) => exhibit(g, t, i, P_, s, c, lit(t, i)));
    // 段の名前（画面の見える範囲にあるときだけ）
    RY.forEach((ry, i) => { const [x, y] = P_(850, ry - 34), k = lit(t, i) * (i === 0 ? seg(t, UP[0] - .1, UP[0] + .2) : 1) * (1 - seg(t, one('ask') - .15, one('ask') + .1)) * clamp((y - 440) / 60) * clamp((1500 - y) / 60); if (k <= .02) return; fade(g, k, () => text(g, NAME[i], x, y, { f: L.F, w: 600, size: Math.max(38, 60 * s), ls: 1, fill: rgb(ink), align: 'center', k: 'lab' })); });
    // 上る人
    const [hx, hy] = P_(540, climbY(t)), moving = UP.reduce((a, u) => a + (t > u - .12 && t < u + .34 ? 1 : 0), 0) > 0;
    self(g, hx, hy + 4, 330 * s, -1, { sp: WALK, line: ink, fill: c > .5 ? [120, 48, 66] : WI, w: 4, t, q: { arm: moving ? 'point' : 'hang', walk: moving ? t * 12 : 0, amp: moving ? .7 : 0, tilt: -.06 } });
    return { P_, s };
  }
  const SC_HEAD = [['もとは、', '美しい体から。'], ['一段ずつ上る、', 'はしご。'], ['一段目は、', 'ひとりの体。'], ['体から、', '心へ。'], ['その先の、', '美しさ。'], ['最初の熱は、', '小さく。'], ['体で止まらず、', 'その先へ。'], ['あなたは、', 'いま何段目？']];
  const HEAD_AT = [[-1, -.9], [S.t.b - .05, kw('b', 'はしご') - .1], [S.t.c - .05, kw('c', '美しい') - .2], [S.t.d - .05, kw('d', '心') - .05], [S.t.e - .05, UP[5] - .05], [S.t.f - .05, one('small') - .05], [one('stop') - .1, one('go') - .05], [S.t.h - .05, one('ask') - .05]];
  // いまの意味の札が、返って「元の話」になる（いまの意味を間違いとは言わない）
  function assume(g, t) { const o = 1 - seg(t, X[1] - .35, X[1] - .1); if (o <= 0) return; const k = seg(t, cross - .14, cross + .14, E.io2), back = k >= .5, sx = Math.max(.02, Math.abs(1 - 2 * k)); fade(g, o, () => { const y = 590; g.save(); g.translate(500, y); g.scale(sx, 1); g.fillStyle = back ? rgb([236, 190, 188]) : rgb(CR, .96); C.rr(g, -310, -82, 620, 164, 22); g.fill(); text(g, back ? '元の話' : 'いまの意味', 0, -40, { f: L.F, w: 600, size: 34, fill: rgb(mc(WI, IN, .2)), align: 'center', k: 'lab' }); text(g, back ? '美しい体への恋から' : '体の関係がない仲', 0, 28, { f: L.F, w: 600, size: back ? 58 : 62, fill: rgb(IN), align: 'center', k: 'lab' }); g.restore(); }); }
  function frame(g, t) {
    const c = cold(t), ink = rgb(mc(IN, CR, c)), ac = rgb(mc(WI, [238, 176, 172], c)), bg = mc(CR, IN, c * .97); g.fillStyle = rgb(bg); g.fillRect(0, 0, W, H); night(g, t, c);
    const { P_, s } = world(g, t, c);
    // 体で止まる線は消えて、灯りが上へ抜ける
    const st = one('stop'), go = one('go'); if (t > X[6] - .05 && t < X[7]) { const [x0, y] = P_(360, RY[0] - 175), [x1] = P_(720, RY[0] - 175), open = seg(t, go - .1, go + .3, E.io2), k = seg(t, st - .15, st + .1, E.out3); if (k > 0) { g.strokeStyle = 'rgb(176,52,62)'; g.lineWidth = 10; g.lineCap = 'round'; const mid = (x0 + x1) / 2, gapw = 190 * open; g.globalAlpha = 1 - .35 * open; g.beginPath(); g.moveTo(x0, y); g.lineTo(mix(x0, mid - gapw / 2, k), y); g.stroke(); g.beginPath(); g.moveTo(x1, y); g.lineTo(mix(x1, mid + gapw / 2, k), y); g.stroke(); g.globalAlpha = 1; }
      if (k > 0) fade(g, k * (1 - seg(t, go - .1, go + .15)), () => { const cx = (x0 + x1) / 2; g.fillStyle = 'rgb(176,52,62)'; C.rr(g, cx - 130, y - 34, 260, 68, 14); g.fill(); text(g, 'ここで終わり', cx, y + 2, { f: L.F, w: 600, size: 36, fill: rgb(CR), align: 'center', k: 'lab' }); });
      if (t > go - .1) { const q = seg(t, go - .1, go + 1.2, E.io2), [bx, by] = P_(540, mix(RY[0], -600, q)); halo(g, bx, by, 150, 1, [236, 150, 150]); ball(g, bx, by, 22, c, 1); } }
    // 何段目？：段ごとに小さな「？」
    const as = one('ask'); if (t > as - .2) RY.forEach((ry, i) => { const [x, y] = P_(830, ry), q = seg(t, as + i * .09 - .1, as + i * .09 + .15, E.back); if (q > 0 && y > 440 && y < 1500) at(g, x, y - 20, 0, q, () => text(g, '？', 0, 0, { f: L.F, w: 600, size: 74, fill: rgb(mc(WI, PK, c)), align: 'center', nolog: 1 })); });
    // 上と下は地の色でならす（見出しと字幕を読めるように）
    const gt = g.createLinearGradient(0, 0, 0, 500); gt.addColorStop(0, rgb(bg, 1)); gt.addColorStop(.72, rgb(bg, .94)); gt.addColorStop(1, rgb(bg, 0)); g.fillStyle = gt; g.fillRect(0, 0, W, 500); const gb = g.createLinearGradient(0, 1455, 0, 1525); gb.addColorStop(0, rgb(bg, 0)); gb.addColorStop(1, rgb(bg, 1)); g.fillStyle = gb; g.fillRect(0, 1455, W, 70); g.fillStyle = rgb(bg); g.fillRect(0, 1524, W, 396);
    let i = 0; while (i < 7 && t >= X[i + 1]) i++; const [a, b] = HEAD_AT[i], [h1, h2] = SC_HEAD[i]; L.head(g, t, [[h1, a], [h2, b, h2.length > 5 ? 108 : 140]], i === 7 ? S.D + 9 : X[i + 1], ink, ac);
    assume(g, t);
    L.src(g, t, 'プラトン『饗宴』（ディオティマの話）／図はたとえ', X[1] + .1, X[5] - .1, ink); L.src(g, t, '「プラトンの愛」という呼び名は、15世紀から', X[6] + .1, X[7] - .1, ink);
  }
  STY.film({ id: 'w-platonic', style: 'R03', topic: 'プラトニック', D: S.D, setup: () => { L.setup(); P = RADIO.pages({ a: ['美しい'], c: ['美しい'], d: ['次は'], e: ['そして'], f: ['小さく'], g: ['体から'] }); },
    draw(g, t) {
      frame(g, t); const c = cold(t); L.subs(g, t, P, rgb(mc(IN, CR, c))); L.grain(g);
      const lp = seg(t, S.D - .32, S.D - .03, E.io2); if (lp > 0) fade(g, lp, () => { frame(g, 0); L.grain(g); });
    } });
})();
