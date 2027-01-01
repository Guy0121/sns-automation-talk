/* R03-A「嫉妬は、愛の証拠なのか？」。たとえは一つ：影絵。灯り＝相手を見張る目、壁の影＝嫉妬に見える物。
   何かが起きた嫉妬は、本当の人影。何もないのに疑う嫉妬は、自分の手の影（怪物）。時刻は S（声）からだけ取る。cold 0（紙の明るさ）〜1（夜） */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, hash } = C, L = LAMPS, { WI, PK, CR, IN, GY, rgb, mc, man, self, ball } = L, V = S.ev, X = [...S.cut, S.D], one = k => V[k][0]; let P;
  const ME = { hair: 'short', coat: 'long', arm: 'hang', bag: 'none', w: 1, h: 1, tilt: .02 }, YOU = { hair: 'bun', coat: 'skirt', arm: 'hang', bag: 'none', w: .92, h: 1, tilt: .02 }, OTHER = { hair: 'cap', coat: 'jacket', arm: 'hang', bag: 'none', w: 1.04, h: 1.03, tilt: .02 };
  // 手影絵：怪物（耳・口を開けた犬の形）と、開いた手。同じ点の数で、形が移る
  const WOLF = [[-60, 210], [-70, 100], [-100, 40], [-96, -30], [-70, -80], [-92, -190], [-40, -110], [-18, -196], [8, -100], [60, -78], [118, -40], [170, -30], [176, 2], [120, 8], [62, 6], [50, 18], [118, 40], [150, 66], [136, 88], [80, 78], [34, 64], [40, 110], [56, 160], [60, 210]];
  const HAND = [[-60, 210], [-70, 100], [-132, 44], [-164, -6], [-140, -30], [-84, 14], [-78, -150], [-50, -168], [-34, -62], [-26, -196], [2, -206], [10, -66], [28, -186], [56, -184], [48, -56], [80, -142], [106, -128], [82, -30], [92, 24], [84, 66], [70, 96], [62, 130], [60, 170], [60, 210]];
  const shape = (g, x, y, s, q, col, a = 1, rot = 0) => { if (a <= .01) return; const P_ = WOLF.map((p, i) => [mix(p[0], HAND[i][0], q), mix(p[1], HAND[i][1], q)]); at(g, x, y, rot, s, () => { g.globalAlpha *= a; g.fillStyle = col; g.beginPath(); P_.forEach((p, i) => { const n = P_[(i + 1) % P_.length], mx = (p[0] + n[0]) / 2, my = (p[1] + n[1]) / 2; i ? g.quadraticCurveTo(p[0], p[1], mx, my) : g.moveTo(mx, my); }); const p = P_[0], n = P_[1]; g.quadraticCurveTo(p[0], p[1], (p[0] + n[0]) / 2, (p[1] + n[1]) / 2); g.closePath(); g.fill(); if (q < .5) { g.globalAlpha *= 1 - q * 2; g.fillStyle = 'rgba(242,233,219,.9)'; g.beginPath(); g.ellipse(26, -44, 13, 9, -.3, 0, 7); g.fill(); } }); };
  const halo = (g, x, y, r, k, col = PK) => { if (k <= .01 || r <= 7) return; const b = g.createRadialGradient(x, y, 6, x, y, r); b.addColorStop(0, rgb(col, .85 * k)); b.addColorStop(.6, rgb(col, .28 * k)); b.addColorStop(1, rgb(col, 0)); g.fillStyle = b; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const night = (g, t, k) => { for (let i = 0; i < 30; i++) { g.fillStyle = rgb(CR, .22 * k); g.fillRect(hash(i + 30) * 1080 + Math.sin(t * .7 + i) * 26, ((hash(i) * 1500 + t * (16 + hash(i + 9) * 20)) % 1500) + 260, 7, 7); } };
  const cold = t => t < X[7] ? 1 : 1 - seg(t, one('turn') - .1, one('turn') + .9, E.io2);
  const LX = 190, LY = GY - 70, WX = 560, WY = 800;     // 灯り、壁の影の中心
  // 灯りと、壁に広がる光
  function lamp(g, t, x, y, k, c, tx = WX, ty = WY, wr = 430) { if (k <= .01) return; const fl = 1 + .03 * Math.sin(t * 9) + .02 * Math.sin(t * 23); g.save(); g.globalAlpha = k; const a = Math.atan2(ty - y, tx - x), d = Math.hypot(tx - x, ty - y), w = wr * .92; const gr = g.createLinearGradient(x, y, tx, ty); gr.addColorStop(0, rgb([236, 190, 180], .34 * fl)); gr.addColorStop(1, rgb([236, 190, 180], .10)); g.fillStyle = gr; g.beginPath(); g.moveTo(x, y); g.lineTo(tx - Math.sin(a) * w, ty + Math.cos(a) * w); g.lineTo(tx + Math.sin(a) * w, ty - Math.cos(a) * w); g.closePath(); g.fill(); halo(g, tx, ty, wr * 1.12 * fl, .62); halo(g, x, y, 130 * fl, .9); ball(g, x, y, 24, c, 1); g.restore(); }
  const floor = (g, c) => { g.fillStyle = rgb(mc(WI, PK, c), .3); g.fillRect(-40, GY + 6, W + 80, 4); };
  const me = (g, t, x, f, c, o = {}) => self(g, x, GY + 6, o.s || 520, f, Object.assign({ sp: ME, line: mc(IN, CR, c), fill: c > .5 ? [120, 48, 66] : WI, w: 4, t }, o));
  const you = (g, t, x, f, c, o = {}) => self(g, x, GY + 6, o.s || 500, f, Object.assign({ sp: YOU, line: mc(IN, CR, c), fill: c > .5 ? [168, 96, 112] : [150, 66, 86], w: 4, t }, o));
  const tag = (g, s, x, y, c, k = 1) => fade(g, k, () => { const w = [...s].length * 44 + 44; g.fillStyle = rgb(c > .5 ? [236, 190, 188] : WI); C.rr(g, x - w / 2, y - 34, w, 68, 14); g.fill(); text(g, s, x, y + 2, { f: L.F, w: 600, size: 40, fill: rgb(c > .5 ? IN : CR), align: 'center', k: 'lab' }); });
  const SH = rgb([24, 14, 22]);
  // 1 壁の怪物
  function s1(g, t) { const w = one('wolf'), c = 1, grow = .9 + .1 * seg(t, 0, X[1]) + .12 * seg(t, w - .1, w + .3, E.out3); floor(g, c); lamp(g, t, LX, LY, 1, c); shape(g, WX, WY, 2.0 * grow, 0, SH, .92, .02 * Math.sin(t * 1.4)); shape(g, LX + 130, LY - 30, .34, 0, rgb(mc(CR, PK, .6)), 1); me(g, t, 880, -1, c, { q: { arm: 'hang', tilt: -.08 } }); }
  // 2 二つに分ける：怪物と、本当の人影
  function s2(g, t) { const sp = one('split'), q = seg(t, sp - .25, sp + .35, E.io3), c = 1; floor(g, c); lamp(g, t, 540, LY, 1, c, 540, WY, 470); shape(g, mix(WX, 770, q), mix(WY, 820, q), mix(2.2, 1.15, q), 0, SH, .92); fade(g, q, () => { man(g, YOU, 250, 1010, 420, 1, SH, {}); man(g, OTHER, 370, 1010, 440, -1, SH, {}); }); tag(g, '起きた嫉妬', 300, 1120, c, seg(t, sp, sp + .3)); tag(g, '疑う嫉妬', 780, 1120, c, seg(t, sp + .2, sp + .5)); }
  // 3 何かが起きた：相手のそばに、本当に誰かが来る
  function s3(g, t) { const a = one('come'), r = one('real'), q = seg(t, a, r + .1, E.io2), c = 1; floor(g, c); lamp(g, t, LX, LY, 1, c, 700, 820, 390); man(g, YOU, 610, 1090, 620, 1, SH, {}); const ox = mix(1180, 800, q); man(g, OTHER, ox, 1090, 650, -1, SH, { walk: t * 6, amp: q > 0 && q < 1 ? .7 : 0 }); me(g, t, 380, 1, c, { s: 430, q: { arm: 'hang', tilt: .04 } }); tag(g, '起きた嫉妬', 300, 520, c); }
  // 4 信頼と結びつく：二人の間に、灯る糸
  function s4(g, t) { const tr = one('trust'), q = seg(t, tr - .15, tr + .7, E.io2), c = 1; floor(g, c); halo(g, 540, 1060, 330, .45 * q); me(g, t, 320, 1, c, { s: 640, q: { arm: 'point', tilt: -.02 } }); you(g, t, 760, -1, c, { s: 610, q: { arm: 'point', tilt: .02 } }); const y = GY + 6 - .765 * 625, x0 = 320 + 172, x1 = 760 - 164; if (q > 0) { g.strokeStyle = rgb([236, 170, 170]); g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(540, y + 46 + 6 * Math.sin(t * 2), mix(x0, x1, q), y + (q < 1 ? 20 : 0)); g.stroke(); ball(g, mix(x0, x1, q), y + (q < 1 ? 20 : 0), 12, 1, 1); } tag(g, '信頼', 540, 760, c, seg(t, tr, tr + .3)); }
  // 5 何もないのに疑う：部屋には誰もいないのに、影だけが大きくなる
  function s5(g, t) { const em = one('empty'), d = one('doubt'), q = seg(t, d - .35, d + .45, E.out3), c = 1; floor(g, c); lamp(g, t, LX, LY, 1, c); g.save(); g.setLineDash([14, 12]); g.strokeStyle = rgb(PK, .55 * (1 - q)); g.lineWidth = 5; C.rr(g, 520, 640, 190, 560, 90); g.stroke(); g.beginPath(); g.arc(615, 570, 52, 0, 7); g.stroke(); g.restore(); shape(g, WX, mix(1000, WY, q), 2.15 * mix(.25, 1, q), 0, SH, .92 * seg(t, d - .35, d), .02 * Math.sin(t * 1.4)); shape(g, LX + 130, LY - 30, .34, 0, rgb(mc(CR, PK, .6)), 1); me(g, t, 880, -1, c, { q: { arm: 'hang', tilt: -.1 * q } }); tag(g, '疑う嫉妬', 780, 480, c); }
  // 6 映るのは、自信のなさと、置いていかれる不安
  function s6(g, t) { const a = one('low'), b = one('left'), c = 1, g1 = seg(t, a - .1, a + .35, E.out3), g2 = seg(t, b - .1, b + .35, E.out3); floor(g, c); lamp(g, t, LX, LY, 1, c); shape(g, WX, WY, 2.0 + .28 * g1 + .3 * g2, 0, SH, .94, .03 * Math.sin(t * 1.7)); shape(g, LX + 130, LY - 30, .34, 0, rgb(mc(CR, PK, .6)), 1); me(g, t, 900, -1, c, { s: 440, q: { arm: 'hang', tilt: -.06 } }); tag(g, '自信のなさ', 300, 1150, c, g1); tag(g, '置いていかれる不安', 640, 1236, c, g2); }
  // 7 手を開くと、怪物は手の影
  function s7(g, t) { const o = one('opened'), q = seg(t, o - .3, o + .4, E.io2), c = 1; floor(g, c); lamp(g, t, LX, LY, 1, c); shape(g, WX, WY, 2.25, q, SH, .94); const hs = mix(.34, .62, seg(t, X[6] + .2, X[6] + .9, E.io2)); shape(g, mix(LX + 130, 430, seg(t, X[6] + .2, X[6] + .9, E.io2)), LY - 60, hs, q, rgb(mc(CR, PK, .6)), 1); g.fillStyle = rgb([120, 48, 66]); g.fillRect(330, LY + 50, 200 * seg(t, X[6] + .2, X[6] + .9), 0); me(g, t, 880, -1, c, { q: { arm: 'hang', tilt: .04 * q } }); }
  // 8 灯りを自分に：胸に灯りが移り、壁は明るい紙になる
  function s8(g, t) { const tu = one('turn'), q = seg(t, tu - .35, tu + .45, E.io2), c = cold(t), chx = 540, chy = GY + 6 - .66 * 700; floor(g, c); lamp(g, t, mix(LX, chx, q), mix(LY, chy, q), 1 - q, c); shape(g, WX, WY, 2.25 * mix(1, .15, q), 1, rgb(mc(PK, [24, 14, 22], c)), .9 * (1 - q)); halo(g, chx, chy, 260 + 180 * q, q * .9, [236, 150, 150]); me(g, t, 540, 1, c, { s: 700, q: { arm: 'hang', tilt: -.04 } }); if (q > 0) ball(g, mix(LX, chx, q), mix(LY, chy, q), 22 + 3 * Math.sin(t * 3), 1, q); }
  const SC = [s1, s2, s3, s4, s5, s6, s7, s8];
  const SC_HEAD = [['その嫉妬、', '正体は不安？'], ['嫉妬は、', '二つある。'], ['何かが、', '起きた嫉妬。'], ['信じる心と、', 'つながる。'], ['何もないのに、', '疑う嫉妬。'], ['映るのは、', '自分の不安。'], ['怪物は、', '手の影。'], ['灯りを、', '自分へ。']];
  const HEAD_AT = [[-1, -.9], [S.t.b - .05, one('split') - .1], [S.t.c - .05, one('real') - .1], [S.t.d - .05, one('trust') + .2], [S.t.e - .05, one('doubt') - .1], [S.t.f - .05, one('low') - .05], [S.t.g - .05, one('opened') - .05], [S.t.h - .05, one('turn') - .05]];
  function frame(g, t) {
    const c = cold(t), ink = rgb(mc(IN, CR, c)), ac = rgb(mc(WI, [238, 176, 172], c)); g.fillStyle = rgb(mc(CR, IN, c * .97)); g.fillRect(0, 0, W, H); night(g, t, c);
    let i = 0; while (i < 7 && t >= X[i + 1]) i++; const f = i ? seg(t, X[i], X[i] + .35, E.sine) : 1; if (f < 1) fade(g, 1 - f, () => SC[i - 1](g, X[i] - .001)); fade(g, f, () => SC[i](g, t));
    const [a, b] = HEAD_AT[i], [h1, h2] = SC_HEAD[i]; L.head(g, t, [[h1, a], [h2, b, h2.length > 5 ? 108 : 140]], i === 7 ? S.D + 9 : X[i + 1], ink, ac);
    L.src(g, t, 'Rydell & Bringle (2007)／影はたとえ', X[1] + .2, X[6] - .1, ink);
  }
  STY.film({ id: 'w-shitto', style: 'R03', topic: '嫉妬', D: S.D, setup: () => { L.setup(); P = RADIO.pages({ a: ['愛より'], d: ['結びついて'], e: ['何も'], f: ['置いて'], g: ['自分の'], h: ['自分に'] }); },
    draw(g, t) {
      frame(g, t); const c = cold(t); L.subs(g, t, P, rgb(mc(IN, CR, c))); L.grain(g);
      const lp = seg(t, S.D - .32, S.D - .03, E.io2); if (lp > 0) fade(g, lp, () => { frame(g, 0); L.grain(g); });
    } });
})();
