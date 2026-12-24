/* P02 紙面が動く心理学 × 行列（8 秒）
   S1 0.0–2.0  上下の二軒。空いた店に入りかけた人が、列のある店へ飛び移る（行動そのものがフック）
   S2 2.0–4.1  写真風 → ピクトへの match cut。味の札は裏返しで読めない → 視線が前の人へ伸びて、判断が伝わる
   S3 4.1–6.1  列が輪になり、並ぶほど目立ち、目立つほど並ぶ。黄色マーカー「社会的証明」
   S4 6.1–8.0  紙をめくる。二つの蓋の中身は同じ一皿。「行列 ≠ おいしさ」 */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, chars, mk, rng, hash, step, poly, slip, blit, paper } = C;
  const TEAL = '#147D79', TEALD = '#0D5B59', CREAM = '#F4EDE1', INK = '#171D1D', YEL = '#F3D84D', HF = '"Noto Sans JP"', SF = '"Zen Kaku Gothic New"';
  const A = {};
  // ---- 写真風の切り抜き：灰色の濃淡で描き、網点とコピーのざらつきで 2 階調に寄せ、白い縁で切り抜く
  const GREY = (v, coat) => part => ({ skin: '#d9d9d9', skinD: '#a8a8a8', ear: '#b4b4b4', hair: '#1c1c1c', eye: '#111', hat: coat[2], top: coat[0], topD: coat[1], arm: coat[0], leg: coat[3], legD: '#2a2a2a', shoe: '#161616', bag: '#8a8a8a', bagD: '#4a4a4a', phone: '#0c0c0c', line: 'rgba(0,0,0,.45)' }[part]);
  const COATS = [['#7b7b7b', '#4c4c4c', '#444', '#3a3a3a'], ['#cfcfcf', '#8f8f8f', '#666', '#4a4a4a'], ['#4d4d4d', '#303030', '#9a9a9a', '#6b6b6b'], ['#b2b2b2', '#777', '#555', '#2e2e2e'], ['#383838', '#262626', '#222', '#333'], ['#9c9c9c', '#666', '#333', '#262626'], ['#e2e2e2', '#a3a3a3', '#3c3c3c', '#555'], ['#666', '#414141', '#333', '#8a8a8a']];
  const { cutout } = CUT;
  function shopArt(g, w, h, busy) {                                       // 架空の食堂（w×h）
    const wood = g.createLinearGradient(0, 0, 0, h); wood.addColorStop(0, '#9a9a9a'); wood.addColorStop(1, '#6e6e6e'); g.fillStyle = wood; g.fillRect(20, 90, w - 40, h - 90);
    g.fillStyle = '#4a4a4a'; for (let x = 34; x < w - 30; x += 22) g.fillRect(x, 96, 2.5, h - 100);
    g.fillStyle = '#2f2f2f'; g.beginPath(); g.moveTo(-6, 104); g.lineTo(30, 30); g.lineTo(w - 30, 30); g.lineTo(w + 6, 104); g.closePath(); g.fill();            // 庇
    g.strokeStyle = '#888'; g.lineWidth = 3; for (let i = 0; i < 17; i++) { const a = i / 16; g.beginPath(); g.moveTo(30 + (w - 60) * a, 32); g.lineTo(-6 + (w + 12) * a, 102); g.stroke(); }
    g.fillStyle = '#efefef'; g.fillRect(w * .5 - 104, -8, 208, 66); g.strokeStyle = '#333'; g.lineWidth = 5; g.strokeRect(w * .5 - 104, -8, 208, 66); text(g, '食　堂', w * .5, 26, { f: HF, size: 46, fill: '#1a1a1a', align: 'center' });
    // 引き戸と窓
    g.fillStyle = '#e9e9e9'; g.fillRect(w * .30, 168, w * .40, h - 176); g.fillStyle = '#c9c9c9'; g.fillRect(w * .30, 168, w * .40, 70); g.strokeStyle = '#2c2c2c'; g.lineWidth = 9; g.strokeRect(w * .30, 168, w * .40, h - 176); g.lineWidth = 6; g.beginPath(); g.moveTo(w * .5, 168); g.lineTo(w * .5, h); for (let k = 1; k < 4; k++) { g.moveTo(w * .30, 168 + (h - 176) * k / 4); g.lineTo(w * .70, 168 + (h - 176) * k / 4); } g.stroke();
    g.fillStyle = '#dcdcdc'; g.fillRect(w * .77, 190, w * .15, 120); g.strokeRect(w * .77, 190, w * .15, 120); g.beginPath(); g.moveTo(w * .845, 190); g.lineTo(w * .845, 310); g.stroke();
    g.fillStyle = '#d2d2d2'; g.beginPath(); g.ellipse(w * .15, 196, 30, 44, 0, 0, 7); g.fill(); g.strokeStyle = '#555'; g.lineWidth = 3; for (let k = -2; k < 3; k++) { g.beginPath(); g.ellipse(w * .15, 196 + k * 15, 30 * Math.sqrt(1 - (k * .32) ** 2), 5, 0, 0, Math.PI); g.stroke(); } g.fillStyle = '#222'; g.fillRect(w * .15 - 17, 148, 34, 9); g.fillRect(w * .15 - 17, 236, 34, 9);
    g.fillStyle = '#383838'; g.fillRect(w * .10, h - 92, 62, 84); g.fillStyle = '#efefef'; g.fillRect(w * .10 + 7, h - 84, 48, 56); g.fillStyle = '#777'; for (let k = 0; k < 4; k++) g.fillRect(w * .10 + 13, h - 76 + k * 12, 34, 4);
  }
  const noren = (g, x, y, w, h, t) => { const n = 5; for (let i = 0; i < n; i++) { const a = Math.sin(t * 2.1 + i * .7) * .05, ww = w / n; g.save(); g.translate(x + ww * i, y); g.transform(1, 0, a, 1, 0, 0); g.fillStyle = i % 2 ? '#f4f0e6' : '#fbf8f0'; g.fillRect(1.5, 0, ww - 3, h); g.fillStyle = INK; g.fillRect(1.5, h - 13, ww - 3, 5); g.restore(); } g.fillStyle = INK; g.fillRect(x - 12, y - 6, w + 24, 9); };
  function ramen(g, s, col) {                                            // 一杯のラーメン（斜め上から）。col=黄身だけ色
    g.save(); g.scale(s, s);
    const b = g.createLinearGradient(-170, 0, 170, 0); b.addColorStop(0, '#2c2c2c'); b.addColorStop(.4, '#8d8d8d'); b.addColorStop(1, '#3c3c3c'); g.fillStyle = b; g.beginPath(); g.moveTo(-178, 0); g.bezierCurveTo(-168, 104, -92, 146, -62, 150); g.lineTo(62, 150); g.bezierCurveTo(92, 146, 168, 104, 178, 0); g.closePath(); g.fill(); g.fillStyle = '#1f1f1f'; g.beginPath(); g.ellipse(0, 152, 64, 13, 0, 0, 7); g.fill();
    g.strokeStyle = '#e8e8e8'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = Math.PI * i / 40, x = -Math.cos(a) * 160, y = 42 + Math.sin(a) * 38 + ((i % 4 < 2) ? -7 : 7); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.fillStyle = '#f2f2f2'; g.beginPath(); g.ellipse(0, 0, 180, 62, 0, 0, 7); g.fill(); g.fillStyle = '#7d7d7d'; g.beginPath(); g.ellipse(0, 4, 164, 53, 0, 0, 7); g.fill();
    g.save(); g.beginPath(); g.ellipse(0, 4, 164, 53, 0, 0, 7); g.clip(); g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 22; i++) { g.strokeStyle = i % 3 ? '#e4e4e4' : '#bdbdbd'; const y = -28 + i * 3.2; g.beginPath(); g.moveTo(-120 + hash(i) * 30, y + 6); g.bezierCurveTo(-50, y - 16 + hash(i + 9) * 24, 40, y + 22 - hash(i + 4) * 26, 124 - hash(i + 2) * 30, y + 2); g.stroke(); } g.restore();
    g.fillStyle = '#1b1b1b'; g.save(); g.translate(104, -34); g.rotate(.2); g.fillRect(-34, -62, 68, 86); g.restore();
    g.fillStyle = '#b9b9b9'; g.beginPath(); g.ellipse(-62, 8, 62, 27, -.1, 0, 7); g.fill(); g.strokeStyle = '#4d4d4d'; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#707070'; g.lineWidth = 4; g.beginPath(); g.ellipse(-62, 8, 38, 14, -.1, .4, 5); g.stroke();
    g.fillStyle = '#fafafa'; g.beginPath(); g.ellipse(34, 16, 44, 27, .1, 0, 7); g.fill(); g.strokeStyle = '#888'; g.lineWidth = 3; g.stroke(); if (!col) { g.fillStyle = '#d0d0d0'; g.beginPath(); g.ellipse(36, 15, 22, 14, .1, 0, 7); g.fill(); }
    g.fillStyle = '#3a3a3a'; for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(-10 + hash(i + 40) * 70 - 20, -30 + hash(i + 70) * 24, 6, 4, hash(i) * 3, 0, 7); g.fill(); }
    g.restore();
  }
  A.setup = () => {
    A.pc = paper(1200, 2040, [244, 237, 225], 11); A.pt = paper(1200, 2040, [20, 125, 121], 12, 1.1); A.py = paper(1100, 420, [243, 216, 77], 13, .9); A.pk = paper(1200, 2040, [23, 29, 29], 14, .8); A.ptd = paper(1200, 1100, [14, 92, 90], 15, 1);
    A.ppl = FIG.CAST.map((sp, i) => [0, 1].map(k => cutout(230, 420, g => { g.save(); g.translate(108, 408); g.scale(400, 400); FIG.figure(g, sp, { paint: GREY(0, COATS[i]), walk: k * .3, amp: k ? .16 : 0 }); g.restore(); }, { shade: 1, seed: i + 3 })));
    const me = { hair: 'short', coat: 'jacket', arm: 'hang', bag: 'none', w: 1.05, h: 1.02, tilt: 0 }; A.meSp = me;
    A.me = Array.from({ length: 8 }, (_, k) => cutout(260, 430, g => { g.save(); g.translate(125, 414); g.scale(400, 400); FIG.figure(g, me, { paint: p => ({ top: '#F3D84D', topD: '#c9ad2c', arm: '#e8cb3c' }[p] || GREY(0, COATS[4])(p)), walk: k / 8 * Math.PI * 2, amp: .95 }); g.restore(); }, { seed: 40 }));
    const pose = (o, seed) => cutout(260, 430, g => { g.save(); g.translate(125, 414); g.scale(400, 400); FIG.figure(g, me, Object.assign({ paint: p => ({ top: '#F3D84D', topD: '#c9ad2c', arm: '#e8cb3c' }[p] || GREY(0, COATS[4])(p)) }, o)); g.restore(); }, { seed });
    A.meStand = pose({}, 41); A.meBack = pose({ look: -1 }, 42);
    A.shop = cutout(470, 440, g => shopArt(g, 470, 440), { shade: 0, seed: 21, pitch: 6, edge: 9 });
    A.bowl = cutout(400, 330, g => { g.translate(200, 130); ramen(g, 1); }, { seed: 30, pitch: 6, edge: 9, after: (g, p) => { g.save(); g.fillStyle = '#f1b51c'; g.beginPath(); g.ellipse(36, 15, 23, 14.5, .1, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(30, 10, 7, 4, .1, 0, 7); g.fill(); g.restore(); } });
    A.cloche = cutout(440, 300, g => { const b = g.createLinearGradient(0, 0, 440, 0); b.addColorStop(0, '#4a4a4a'); b.addColorStop(.28, '#f5f5f5'); b.addColorStop(.42, '#9b9b9b'); b.addColorStop(.8, '#5a5a5a'); b.addColorStop(1, '#b5b5b5'); g.fillStyle = b; g.beginPath(); g.moveTo(14, 270); g.bezierCurveTo(14, 90, 120, 42, 220, 42); g.bezierCurveTo(320, 42, 426, 90, 426, 270); g.closePath(); g.fill(); g.fillStyle = '#333'; g.beginPath(); g.roundRect(2, 262, 436, 24, 12); g.fill(); g.fillStyle = '#777'; g.beginPath(); g.arc(220, 28, 21, 0, 7); g.fill(); }, { seed: 31, pitch: 6, edge: 9 });
    // 見出しの紙片
    const s = (w, h, seed, tex, o) => slip(w, h, seed, tex, o);
    A.h1a = s(556, 112, 3, A.pk, { amp: 6 }); A.h1b = s(806, 200, 5, A.pc, { amp: 8 }); A.h2 = s(770, 132, 7, A.pc, { amp: 7 }); A.h2b = s(700, 170, 8, A.pc, { amp: 7 });
    A.sub = [s(870, 86, 61, A.pk, { amp: 3 }), s(870, 86, 62, A.pk, { amp: 3 }), s(870, 86, 63, A.pk, { amp: 3 }), s(870, 86, 64, A.pk, { amp: 3 })];
    A.cardQ = s(250, 300, 71, A.pc, { amp: 3 }); A.def = s(600, 84, 72, A.pc, { amp: 4 }); A.neq = s(864, 236, 74, A.pc, { amp: 8 }); A.lab1 = s(300, 78, 75, A.pk, { amp: 4 }); A.lab2 = s(300, 78, 76, A.pk, { amp: 4 });
    A.panel = s(1240, 660, 81, A.pc, { amp: 16, step: 17 });
    A.wipe = mk(420, H + 200, g => { const P = C.torn(330, H + 160, 91, 26, 22, [0, 1, 0, 1]); g.translate(45, 20); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 26; g.shadowOffsetX = -10; poly(g, P); g.fillStyle = '#fffdf6'; g.fill(); g.shadowColor = 'transparent'; g.save(); poly(g, P); g.clip(); g.drawImage(A.pc, 0, 0, 330, H + 160, 0, 0, 330, H + 160); g.restore(); });
    A.dots = mk(W, H, g => { g.fillStyle = 'rgba(6,50,50,.42)'; for (let y = 0; y < H; y += 15) for (let x = (y / 15 % 2) * 7.5; x < W; x += 15) { const k = clamp((y / H - .38) * 1.25) * .8 + .0; if (k > .04) { g.beginPath(); g.arc(x, y, k * 6.4, 0, 7); g.fill(); } } });
  };
  const flat = (col) => part => part === 'eye' || part === 'line' ? null : col;                                             // ピクト：同じ骨格を 1 色で
  const person = (g, i, x, y, s, t, o = {}) => { const b = Math.floor(t * 8 + i * 1.7) % 2; at(g, x, y, (hash(i * 3.1 + Math.floor(t * 8 + i)) - .5) * .018, [-s, s], () => g.drawImage(A.ppl[i % 8][b], -138, -438)); };
  const meSpr = (g, c, x, y, s, r = 0, flip = -1) => at(g, x, y, r, [flip * s, s], () => g.drawImage(c, -155, -444));
  // 字幕：黒い細い紙に、その場面の語りだけ
  const SUBS = [[-.3, 1.98, '同じ味でも、つい行列の店を選んでしまう。'], [2.12, 4.02, '知らない店では、先に選んだ人が手がかり。'], [4.22, 6.05, '人が列を見て、並び、また列が長くなる。'], [6.30, 8.0, 'でも、列の長さは味の証明ではない。']];
  function subs(g, t) { SUBS.forEach(([a, b, s], i) => { if (t < a || t > b) return; const k = seg(t, a, a + .22, E.out4), o = seg(t, b - .12, b, E.in3); g.save(); g.beginPath(); g.rect(0, 1500, 60 + 900 * k + 30, 160); g.clip(); at(g, 510, 1575 + o * 90, -.006, 1, () => { blit(g, A.sub[i], 0, 0); text(g, s, 0, 0, { f: SF, w: 700, size: 40, fill: CREAM, align: 'center', k: 'sub' }); }); g.restore(); }); }
  const marker = (g, x, y, w, h, k, seed = 1) => { if (k <= 0) return; g.save(); g.beginPath(); g.rect(x - 30, y - h, (w + 60) * k, h * 2); g.clip(); g.fillStyle = YEL; for (let j = 0; j < 3; j++) { g.beginPath(); const yy = y - h / 2 + j * h / 3; g.moveTo(x - 14 + hash(seed + j) * 14, yy + 4); g.lineTo(x + w + 8 + hash(seed + j + 5) * 16, yy - 3 + hash(j) * 6); g.lineTo(x + w + 12 - hash(seed + j + 8) * 16, yy + h / 3 + 5); g.lineTo(x - 10 - hash(seed + j + 3) * 10, yy + h / 3 + 6); g.closePath(); g.fill(); } g.restore(); };

  // ---------------- S1
  function s1(g, t) {
    const cam = 1 + .035 * seg(t, 0, 2, E.lin), push = seg(t, 1.72, 2.16, E.in4); g.save(); g.translate(W / 2, 1200); g.scale(cam + push * .95, cam + push * .95); g.translate(-W / 2 + push * 60, -1200 - push * 60);
    g.drawImage(A.pt, -60, -60); g.drawImage(A.dots, 0, 0);
    // 上の紙面（生成り）：空いている店
    const p = seg(t, -.3, .32, E.out4); at(g, 540, 720 - (1 - p) * 120, -.012, 1, () => blit(g, A.panel, 0, 0));
    const groundA = 962, groundB = 1452; g.fillStyle = 'rgba(23,29,29,.16)'; g.fillRect(-60, groundA - 4, 1200, 5);
    at(g, 268, groundA - 210, 0, 1, () => { blit(g, A.shop, 0, 0); noren(g, -100, -56, 200, 66, step(t, 12)); });
    at(g, 268, groundB - 210, 0, 1, () => { blit(g, A.shop, 0, 0); noren(g, -100, -56, 200, 66, step(t + 1, 12)); });
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-60, groundB - 2, 1200, 6);
    // 空席の店の前：転がる落ち葉（誰もいない）
    const lx = 900 - t * 210; at(g, lx, groundA - 26 - Math.abs(Math.sin(t * 7)) * 34, -t * 6, 1, () => { g.fillStyle = '#6d6a60'; g.beginPath(); g.ellipse(0, 0, 17, 8, .4, 0, 7); g.fill(); g.strokeStyle = '#3b3a35'; g.lineWidth = 2; g.beginPath(); g.moveTo(-20, -4); g.lineTo(18, 6); g.stroke(); });
    // 行列（下）：最初から 5 人、詰めて動く
    const sh = seg(t, .55, .8, E.io3) * 20; for (let i = 5; i >= 0; i--) { if (i === 5 && t < 1.42) continue; if (i < 5) person(g, i, 446 + i * 97 - sh, groundB + 6, .80, step(t, 12)); }
    // 主役：上の店へ歩く → 止まる → 振り向く → 下の列へ飛び移る
    const tw = step(t, 24), walk = seg(t, -.35, .72, E.out2), x0 = mix(1010, 640, walk), jump = seg(t, 1.12, 1.56, E.lin);
    if (t < 1.12) { const mv = t < .66, sq = seg(t, 1.0, 1.12, E.out2) * .12; at(g, x0, groundA + 4, 0, [1 + sq * .6, 1 - sq], () => meSpr(g, mv ? A.me[Math.floor(tw * 13) % 8] : t < .84 ? A.meStand : A.meBack, 0, 0, .86)); if (t > .84) { const k = seg(t, .84, 1.0, E.back2); at(g, x0 + 20, groundA - 440 + 70, 0, k, () => { g.fillStyle = YEL; g.strokeStyle = INK; g.lineWidth = 7; text(g, '！', 0, 0, { f: HF, size: 96, fill: YEL, stroke: INK, sw: 16, align: 'center', nolog: 1 }); }); } }
    else { const jx = mix(640, 926, E.io2(jump)), jy = mix(groundA, groundB + 6, E.in2(jump)) - Math.sin(jump * Math.PI) * 190 * (1 - jump * .35), land = seg(t, 1.56, 1.82, E.spring), sq = t > 1.56 ? (1 - land) * .22 : -.06; at(g, jx, jy, jump < 1 ? Math.sin(jump * Math.PI) * .16 : 0, [1 + sq * .7, 1 - sq], () => meSpr(g, jump < 1 ? A.me[2] : A.meStand, 0, 0, .84)); 
      if (t > 1.56) { const k = seg(t, 1.56, 1.9, E.out3); g.strokeStyle = `rgba(244,237,225,${1 - k})`; g.lineWidth = 7; for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; g.beginPath(); g.moveTo(926 + Math.cos(a) * (60 + 60 * k), groundB + Math.sin(a) * 26); g.lineTo(926 + Math.cos(a) * (90 + 90 * k), groundB + Math.sin(a) * 40 * (1 + k)); g.stroke(); } } }
    g.restore();
    // 見出し
    const o = seg(t, 1.74, 1.98, E.in3); const a1 = 1, a2 = seg(t, -.22, .12, E.back);
    at(g, 350 - (1 - a1) * 300, 196 - o * 420, -.028, 1, () => { blit(g, A.h1a, 0, 0); text(g, '同じ味なのに、', 0, 0, { f: HF, size: 70, fill: CREAM, align: 'center', k: 'head' }); });
    at(g, 484 - (1 - a2) * 40, 352 - o * 560, .012, .9 + a2 * .1, () => { fade(g, a2 * 2, () => { blit(g, A.h1b, 0, 0); marker(g, -372, 34, 236, 66, seg(t, .16, .46, E.io3), 4); text(g, '列のある店へ', 0, 2, { f: HF, size: 122, fill: INK, align: 'center', ls: -2, k: 'head' }); }); });
  }
  // ---------------- S2：写真 → ピクト、視線
  function s2(g, t) {
    const u = t - 2.0; g.drawImage(A.pc, -60, -60);
    g.save(); g.globalAlpha = .5; g.strokeStyle = 'rgba(20,125,121,.35)'; g.lineWidth = 2; for (let y = 0; y < 22; y++) { g.beginPath(); g.moveTo(0, 60 + y * 90); g.lineTo(W, 60 + y * 90); g.stroke(); } for (let x = 0; x < 13; x++) { g.beginPath(); g.moveTo(45 + x * 90, 0); g.lineTo(45 + x * 90, H); g.stroke(); } g.restore();
    const cam = seg(t, 2, 4.1, E.lin); g.save(); g.translate(540, 1050); g.scale(1.03 + cam * .05, 1.03 + cam * .05); g.translate(-540, -1050);
    const gy = 1360; at(g, 540, gy + 60, 0, 1, () => { g.fillStyle = TEAL; g.beginPath(); C.torn(1300, 480, 33, 14, 18).forEach((p, i) => i ? g.lineTo(p[0] - 650, p[1] - 70) : g.moveTo(p[0] - 650, p[1] - 70)); g.fill(); });
    // 切り替えの境目（写真→ピクト）
    const X = i => 236 + i * 142, meX = 880, wx = mix(-160, 1240, seg(t, 2.18, 2.86, E.io3)), S = .92;
    const reach = i => 3.02 + i * .10;     // 視線が i 番目に届く時刻（主役の側から）
    const draw = photo => { for (let i = 3; i >= 0; i--) { if (photo) person(g, i + 1, X(i) + 12, gy, S, step(t, 12)); else { const lit = seg(t, reach(3 - i), reach(3 - i) + .16, E.out3), hop = Math.sin(clamp((t - reach(3 - i)) / .24) * Math.PI) * 22; at(g, X(i) + 12, gy - hop, 0, [-S * 400, S * 400], () => FIG.figure(g, FIG.CAST[i + 1], { paint: flat(lit > .5 ? INK : '#7d8a87') })); } } if (photo) meSpr(g, A.meStand, meX, gy, S); else at(g, meX, gy, 0, [-S * 400, S * 400], () => FIG.figure(g, A.meSp, { paint: p => ({ top: YEL, topD: '#cfb12f', arm: '#ecd040', line: null, eye: null }[p] !== undefined ? { top: YEL, topD: '#cfb12f', arm: '#ecd040', line: null, eye: null }[p] : INK) })); };
    g.save(); g.beginPath(); g.rect(wx, -200, 3000, 2600); g.clip(); draw(true); g.restore(); g.save(); g.beginPath(); g.rect(-900, -200, wx + 900, 2600); g.clip(); draw(false); g.restore();
    // 味の札：めくろうとしても裏は「？」。視線は折れて落ちる
    const c0 = seg(t, 2.2, 2.5, E.back), fl = seg(t, 2.52, 2.86, E.io3), dr = seg(t, 3.0, 3.35, E.in3);
    at(g, 236, 742 + dr * 40, -.05 - dr * .06, c0 * (1 - dr * .06), () => { const sx = Math.cos(fl * Math.PI), back = fl > .5; g.scale(Math.abs(sx) < .03 ? .03 : Math.abs(sx), 1); blit(g, A.cardQ, 0, 0); if (!back) { text(g, '味', 0, 0, { f: HF, size: 150, fill: INK, align: 'center', k: 'icon' }); } else { text(g, '？', 6, -18, { f: HF, size: 168, fill: '#9aa39f', align: 'center', nolog: 1 }); text(g, 'まだ不明', 0, 106, { f: SF, w: 900, size: 38, fill: INK, align: 'center', k: 'icon' }); } });
    const ex = meX - 26, ey = gy - 362;     // 主役の目
    const l1 = seg(t, 2.38, 2.66, E.out3), l1o = seg(t, 2.92, 3.08, E.in2); if (l1 > 0 && l1o < 1) { g.save(); g.globalAlpha = 1 - l1o; g.setLineDash([22, 16]); g.lineDashOffset = -t * 120; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(ex, ey); g.lineTo(mix(ex, 392, l1), mix(ey, 786, l1) + l1o * 60); g.stroke(); g.restore(); }
    // 前の人への視線：一人ずつ頭上を渡っていく（跳ねる矢印）
    const l2 = seg(t, 3.0, 3.52, E.lin); if (l2 > 0) { g.save(); g.lineWidth = 15; g.lineCap = 'round'; g.lineJoin = 'round'; const pts = []; for (let q = 0; q <= 60; q++) { const v = q / 60 * 4; if (v > l2 * 4) break; const j = Math.min(3, Math.floor(v)), f = v - j, xa = j === 0 ? ex : X(4 - j) + 4, xb = X(3 - j) + 4, ya = gy - 392; pts.push([mix(xa, xb, f), ya - Math.sin(f * Math.PI) * 84]); } for (const [c, w] of [[CREAM, 27], [YEL, 15]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); } const a = pts[pts.length - 1], b = pts[Math.max(0, pts.length - 3)]; if (b !== a) at(g, a[0], a[1], Math.atan2(a[1] - b[1], a[0] - b[0]), 1, () => { g.fillStyle = YEL; g.strokeStyle = CREAM; g.lineWidth = 6; g.beginPath(); g.moveTo(34, 0); g.lineTo(-14, -28); g.lineTo(-14, 28); g.closePath(); g.stroke(); g.fill(); }); g.restore(); }
    // 選んだ印
    for (let i = 0; i < 4; i++) { const k = seg(t, reach(3 - i) + .04, reach(3 - i) + .28, E.back2); if (k > 0) at(g, X(i) + 6, gy - 205, -.12, k, () => { g.fillStyle = YEL; g.beginPath(); g.arc(0, 0, 33, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-14, 1); g.lineTo(-3, 13); g.lineTo(17, -12); g.stroke(); }); }
    g.restore();
    // 見出し
    const h = seg(t, 2.3, 2.56, E.out4), hb = seg(t, 3.02, 3.26, E.back), o = seg(t, 3.98, 4.16, E.in3);
    at(g, 482 - (1 - h) * 900, 214, -.014, 1, () => { text(g, '味がわからない。', 0, 0, { f: HF, size: 92, fill: hb > 0 ? '#8b938f' : INK, align: 'center', ls: -2, k: 'head' }); if (hb > 0) { g.fillStyle = INK; g.fillRect(-372, -4, 744 * seg(t, 2.98, 3.14, E.out3), 9); } });
    if (hb > 0) at(g, 500, 386, .008, .8 + hb * .2, () => { fade(g, hb * 2, () => { const w = C.measure(g, 'だから、人を見る。', { f: HF, size: 99, ls: -3 }); marker(g, w / 2 - 487, 26, 478, 66, seg(t, 3.2, 3.46, E.io3), 9); text(g, 'だから、人を見る。', 0, 0, { f: HF, size: 99, fill: INK, align: 'center', ls: -3, k: 'head' }); }); });
  }
  // ---------------- S3：列が輪になる
  function s3(g, t) {
    const u = t - 4.1; g.drawImage(A.pt, -60, -60); g.drawImage(A.dots, 0, 0);
    const cx = 490, cy = 905, R = 296, form = seg(t, 4.02, 4.72, E.io3), N = 22, spin = -(t - 4.1) * .42 - seg(t, 5.0, 6.1, E.in2) * .35;
    // 放射（列が大きくなるほど強く）
    const grow = clamp((t - 4.35) / 1.35), n = Math.floor(mix(6, N, E.io2(grow)) + .001);
    g.save(); g.translate(cx, cy); g.rotate(t * .06); for (let i = 0; i < 36; i++) { g.rotate(Math.PI * 2 / 36); g.fillStyle = i % 2 ? 'rgba(244,237,225,.055)' : 'rgba(0,0,0,.05)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-110, -1500); g.lineTo(110, -1500); g.fill(); } g.restore();
    const beat = 1 + .012 * Math.max(0, Math.cos((t - 4.25) * Math.PI * 4)) * grow;
    // 輪の道
    g.save(); g.translate(cx, cy); g.scale(beat, beat); g.strokeStyle = 'rgba(8,60,58,.55)'; g.lineWidth = 104; g.beginPath(); g.arc(0, 0, R + 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * form); g.stroke(); g.strokeStyle = 'rgba(244,237,225,.8)'; g.lineWidth = 4; g.setLineDash([16, 14]); g.lineDashOffset = t * 60; g.beginPath(); g.arc(0, 0, R - 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * form); g.stroke(); g.setLineDash([]);
    for (let i = 0; i < n; i++) {
      // 一列（S2 の並び）→ 円周。i 番目は i*2π/N の席に入り、あとから来た人は外から飛び込む
      const a = spin - Math.PI / 2 + i * Math.PI * 2 / N, born = i < 6 ? 0 : 4.35 + 1.35 * (Math.acos(1 - 2 * ((i - 6 + 1) / (N - 6))) / Math.PI), k = i < 6 ? form : seg(t, born, born + .30, E.back2), r = i < 6 ? R : mix(R + 360, R, k), px = Math.cos(a) * r, py = Math.sin(a) * r;
      const lx = -300 + i * 130, ly = 380, x = i < 6 ? mix(lx, px, form) : px, y = i < 6 ? mix(ly, py, form) : py, rot = (i < 6 ? form : 1) * (a + Math.PI / 2), hop = Math.abs(Math.sin(t * 7 + i * .9)) * 7, last = i === n - 1 && i >= 6 && t - born < .3, s = mix(300, 178, i < 6 ? form : 1);
      at(g, x, y, rot, 1, () => { g.translate(0, -hop); g.scale(-s, s); FIG.figure(g, FIG.CAST[i % 8], { paint: p => p === 'eye' || p === 'line' ? null : (i === 0 ? YEL : last ? '#fff' : CREAM), walk: t * 9 + i, amp: .45 }); });
    }
    g.restore();
    // 輪の外の矢羽根（流れの向き）
    for (let j = 0; j < 3; j++) { const a = -Math.PI / 2 + j * Math.PI * 2 / 3 - t * .9, k = seg(t, 4.7, 5.0, E.back); at(g, cx + Math.cos(a) * (R - 48), cy + Math.sin(a) * (R - 48), a - Math.PI / 2, k, () => { g.strokeStyle = YEL; g.lineWidth = 13; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-14, -20); g.lineTo(12, 0); g.lineTo(-14, 20); g.stroke(); }); }
    // 中心の見出し：マーカーが先に走り、字がその上に刷られる
    const m = seg(t, 4.86, 5.16, E.io3); marker(g, cx - 200, cy - 54, 400, 98, m, 21); marker(g, cx - 136, cy + 62, 272, 98, seg(t, 5.0, 5.26, E.io3), 25);
    const kk = (i0) => (i) => { const q = seg(t, 4.94 + (i + i0) * .055, 5.10 + (i + i0) * .055, E.out4); return { a: q, s: mix(1.7, 1, q) }; };
    chars(g, '社会的', cx, cy - 50, { f: HF, size: 122, fill: INK, align: 'center', ls: -2, k: 'head' }, kk(0)); chars(g, '証明', cx, cy + 66, { f: HF, size: 122, fill: INK, align: 'center', ls: -2, k: 'head' }, kk(3));
    // 上の短い見出し（増える人数＝模式図のコマ数）
    const h = seg(t, 4.2, 4.46, E.out4); fade(g, h, () => { text(g, '列が、列をつくる。', 500 - (1 - h) * 200, 236, { f: HF, size: 96, fill: CREAM, align: 'center', ls: -2, k: 'head' }); });
    fade(g, seg(t, 5.3, 5.55), () => text(g, '参考：チャルディーニ『影響力の武器』／図は模式図', 490, 1452, { f: SF, w: 700, size: 28, fill: 'rgba(244,237,225,.88)', align: 'center', k: 'src' }));
  }
  // ---------------- S4：二つの蓋
  function s4(g, t) {
    g.drawImage(A.pt, -60, -60); g.drawImage(A.ptd, 0, 0, 1080, 1000, 0, 0, 1080, 1010); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 990, W, 10); g.save(); g.globalAlpha = .8; g.drawImage(A.dots, 0, 0); g.restore();
    const zoom = 1 + .04 * seg(t, 6.1, 8, E.lin); g.save(); g.translate(500, 960); g.scale(zoom, zoom); g.translate(-500, -960);
    const lift = d => seg(t, 6.74 + d, 7.10 + d, E.back), rows = [[690, 0, '空いている店', A.lab1], [1200, .10, '行列の店', A.lab2]];
    rows.forEach(([y, d, lab, sl], r) => {
      const inn = seg(t, 6.12 + r * .1, 6.46 + r * .1, E.back), L = lift(d), shake = t > 6.55 && L <= 0 ? Math.sin(t * 90) * 3 : 0;
      g.save(); g.fillStyle = 'rgba(0,0,0,.30)'; g.beginPath(); g.ellipse(620, y + 128, 250 * inn, 34 * inn, 0, 0, 7); g.fill(); g.restore();
      at(g, 620 + shake, y, 0, inn, () => {
        g.fillStyle = '#0a3f3e'; g.beginPath(); g.ellipse(0, 122, 236, 30, 0, 0, 7); g.fill(); g.fillStyle = CREAM; g.beginPath(); g.ellipse(0, 112, 236, 30, 0, 0, 7); g.fill(); g.fillStyle = '#d8cfbd'; g.beginPath(); g.ellipse(0, 110, 190, 20, 0, 0, 7); g.fill(); if (L > 0) blit(g, A.bowl, 0, -18, 0, .98);
        if (L > .3) { const st = t - 7.0 - d; for (let i = 0; i < 4; i++) { g.strokeStyle = `rgba(255,255,255,${.5 * clamp(L * 2 - 1)})`; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); for (let q = 0; q <= 14; q++) { const yy = -90 - q * 9 - (st * 40 % 20), xx = -90 + i * 60 + Math.sin(q * .55 + t * 5 + i) * 13; q ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } }
        at(g, L * 262, -24 - L * 128, L * .78, mix(1, .84, clamp(L)), () => blit(g, A.cloche, 0, 0));
      });
      const lb = seg(t, 6.22 + r * .1, 6.48 + r * .1, E.out4); at(g, 226 - (1 - lb) * 420, y + 10, -.03 + r * .05, 1, () => { blit(g, sl, 0, 0); text(g, lab, 0, 0, { f: HF, size: 42, fill: CREAM, align: 'center', k: 'label' }); });
      if (r === 1) for (let i = 0; i < 5; i++) { const q = seg(t, 6.4 + i * .05, 6.6 + i * .05, E.back); at(g, 126 + i * 48, y - 48, 0, [-118 * q, 118 * q], () => FIG.figure(g, FIG.CAST[i], { paint: flat(CREAM) })); }
    });
    // 等号：上下の皿をつなぐ
    const eq = seg(t, 7.12, 7.34, E.back2); if (eq > 0) at(g, 620, 962, 0, eq, () => { g.fillStyle = YEL; g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fill(); g.fillStyle = INK; g.fillRect(-34, -23, 68, 15); g.fillRect(-34, 9, 68, 15); });
    if (eq > 0) fade(g, eq, () => at(g, 232, 962, 0, eq, () => text(g, '中身は同じ', 0, 0, { f: HF, size: 56, fill: YEL, align: 'center', k: 'label' })));
    g.restore();
    const h = seg(t, 7.3, 7.56, E.back); if (h > 0) at(g, 482, 272 - (1 - h) * 60, -.012, mix(1.25, 1, h), () => fade(g, h * 2, () => { blit(g, A.neq, 0, 0); const o = { f: HF, size: 118, fill: INK, k: 'head' }; text(g, '行列', -392, 4, o); text(g, 'おいしさ', -58, 4, Object.assign({}, o, { ls: -8 })); const n = seg(t, 7.46, 7.64, E.back2); at(g, -106, 4, 0, n, () => { g.fillStyle = YEL; g.beginPath(); g.arc(0, 0, 56, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(-28, -12); g.lineTo(28, -12); g.moveTo(-28, 14); g.lineTo(28, 14); g.moveTo(15, -36); g.lineTo(-15, 38); g.stroke(); }); }));
    else { const q = seg(t, 6.3, 6.56, E.out4); fade(g, q, () => text(g, 'では、中身は？', 482, 272 + (1 - q) * 60, { f: HF, size: 108, fill: CREAM, align: 'center', k: 'head' })); }
  }
  function draw(g, t) {
    if (t < 2.16) s1(g, t); else if (t < 4.16) s2(g, t); else if (t < 6.1) s3(g, t); else s4(g, t);
    // 場面のつなぎ：破れた紙が横切る（2.16）／黄色の面が次の背景へ（4.16）／紙をめくる（6.1）
    const w1 = seg(t, 1.92, 2.42, E.io2); if (w1 > 0 && w1 < 1) g.drawImage(A.wipe, mix(-520, 1180, w1) , -60, 420 + Math.sin(w1 * Math.PI) * 1500, H + 160);
    const y1 = seg(t, 3.98, 4.16, E.in3), y2 = seg(t, 4.16, 4.40, E.out4); if (y1 > 0 && y2 < 1) { g.save(); g.fillStyle = YEL; const yy = 412; g.fillRect(0, mix(yy, 0, y1) + (y2 ? H * y2 : 0), W, mix(70, H, y1)); g.restore(); }
    const pg = seg(t, 5.92, 6.42, E.io3); if (pg > 0 && pg < 1) { if (t < 6.1) { /* めくる前半は s3 の上に s4 を開く */ } }
    if (t > 5.86 && t < 6.44) { const k = seg(t, 5.86, 6.44, E.io3), xx = mix(W + 200, -260, k), ang = .16; if (t < 6.1) { g.save(); g.beginPath(); g.moveTo(xx + H * ang, 0); g.lineTo(W + 400, 0); g.lineTo(W + 400, H); g.lineTo(xx, H); g.closePath(); g.clip(); s4(g, 6.1); g.restore(); } else { g.save(); g.beginPath(); g.moveTo(-10, 0); g.lineTo(xx + H * ang, 0); g.lineTo(xx, H); g.lineTo(-10, H); g.closePath(); g.clip(); s3(g, Math.min(t, 6.44)); g.restore(); }
      const wv = 230 * Math.sin(k * Math.PI) + 30; g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 50; g.shadowOffsetX = 22; g.beginPath(); g.moveTo(xx + H * ang, 0); g.quadraticCurveTo(xx + H * ang + wv * .3, H * .5, xx, H); g.lineTo(xx + wv, H); g.quadraticCurveTo(xx + wv + H * ang * .6, H * .5, xx + H * ang + wv * .8, 0); g.closePath(); const lg = g.createLinearGradient(xx, 0, xx + wv + 200, 0); lg.addColorStop(0, '#cfc5b2'); lg.addColorStop(.35, '#fffaf0'); lg.addColorStop(.75, '#e6dcc9'); lg.addColorStop(1, '#a89d88'); g.fillStyle = lg; g.fill(); g.restore(); }
    subs(g, t);
  }
  STY.film({ id: 'P02-queue', style: 'P02', topic: '行列', D: 8, setup: A.setup, draw });
})();
