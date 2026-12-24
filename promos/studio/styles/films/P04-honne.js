/* P04 本音翻訳機 × 気にしてないと言いながら気にする（8 秒）
   S1 0.0–1.6  平気な顔で「全然、気にしてないよ。」 眉がぴくっ、汗ひとつ
   S2 1.6–3.2  翻訳機のガラスが上から下へ。通った所だけ吹き出しと表情が入れ替わる → 候補がドン
   S3 3.2–5.0  あの一言が頭のまわりを回り続ける。回るたびに再生回数が増える
   S4 5.0–6.5  理由の候補を三つ並べて動きで見せる（見栄・不安・自分を守る）。断定しない
   S5 6.5–8.0  日常へ。吹き出しがしぼみ、苦笑い。「決めつけず、聞いてみる。」 */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, chars, mk, rng, hash, noise, rr } = C;
  const CR = '#FFF5DF', PK = '#F4A3BB', INK = '#202024', DR = '#B91F4E', YL = '#F9DD69', WH = '#FFFFFF', DF = '"Dela Gothic One"', RF = '"M PLUS Rounded 1c"', PX = '"DotGothic16"', LW = 11, A = {};
  const st = (g, f, lw = LW, s = INK) => { g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = s; if (f) { g.fillStyle = f; g.fill(); } g.stroke(); };
  // 表情：数値の組を補間する（差し替えでなく変形）
  const F = {
    calm: { eo: .42, pu: 13, by: -92, ba: 0, m: [[-52, 82], [-26, 104], [26, 104], [52, 82]], mo: 0, ck: .5, sw: 0, lx: 0, ew: 25 },
    twitch: { eo: .5, pu: 12, by: -96, ba: .10, m: [[-50, 86], [-24, 100], [24, 104], [54, 78]], mo: 0, ck: .6, sw: .8, lx: .3, ew: 26 },
    panic: { eo: 1.55, pu: 8, by: -138, ba: -.34, m: [[-62, 118], [-30, 70], [30, 70], [62, 118]], mo: 1, ck: 1, sw: 1, lx: 0, ew: 34 },
    wry: { eo: .62, pu: 13, by: -100, ba: -.18, m: [[-44, 92], [-14, 98], [30, 108], [60, 74]], mo: 0, ck: 1, sw: .55, lx: .8, ew: 26 },
  };
  const lerpF = (a, b, k) => { const o = {}; for (const q in a) o[q] = q === 'm' ? a.m.map((p, i) => [mix(p[0], b.m[i][0], k), mix(p[1], b.m[i][1], k)]) : mix(a[q], b[q], k); return o; };
  function face(g, f, t, o = {}) {
    const jit = f.mo > .5 ? noise(t * 22, 2) * 4 : 0; g.save(); g.translate(jit, 0);
    if (!o.mask) { // 体と後ろ髪
      g.beginPath(); g.moveTo(-330, 560); g.bezierCurveTo(-326, 372, -236, 316, -96, 292); g.lineTo(96, 292); g.bezierCurveTo(236, 316, 326, 372, 330, 560); g.lineTo(330, 1100); g.lineTo(-330, 1100); g.closePath(); st(g, o.top || YL); g.beginPath(); g.moveTo(-104, 292); g.quadraticCurveTo(0, 392, 104, 292); st(g, null); g.beginPath(); g.moveTo(-50, 356); g.lineTo(-58, 470); g.moveTo(50, 356); g.lineTo(60, 456); st(g, null, 9);
      g.beginPath(); g.moveTo(-62, 180); g.lineTo(-66, 300); g.quadraticCurveTo(0, 356, 66, 300); g.lineTo(62, 180); g.closePath(); st(g, '#FFD9C2');
      g.beginPath(); g.moveTo(-226, 40); g.bezierCurveTo(-268, -260, -90, -300, 10, -292); g.bezierCurveTo(160, -290, 262, -200, 228, 60); g.bezierCurveTo(222, 130, 190, 150, 170, 110); g.lineTo(-170, 110); g.bezierCurveTo(-190, 150, -220, 120, -226, 40); g.closePath(); g.fillStyle = INK; g.fill();
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 198, 34, 34, 46, s * .1, 0, 7); st(g, '#FFE4D0'); }
    }
    g.beginPath(); g.moveTo(-196, -40); g.bezierCurveTo(-206, 120, -128, 226, 0, 228); g.bezierCurveTo(128, 226, 206, 120, 196, -40); g.bezierCurveTo(196, -190, 110, -236, 0, -236); g.bezierCurveTo(-110, -236, -196, -190, -196, -40); g.closePath(); st(g, o.mask ? '#FFF1E4' : '#FFE4D0');
    if (f.mo > .3) { g.save(); g.clip(); g.globalAlpha = clamp(f.mo) * .9; g.fillStyle = PK; for (let i = 0; i < 6; i++) { g.beginPath(); g.roundRect(-150 + i * 26, -230, 9, 120 - i * 9, 5); g.fill(); g.beginPath(); g.roundRect(142 - i * 26, -230, 9, 120 - i * 9, 5); g.fill(); } g.restore(); }
    // 頬
    g.fillStyle = PK; g.globalAlpha = f.ck; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 122, 58, 36, 21, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
    // 目
    const blink = !o.mask && ((t % 2.6) > 2.45) ? .1 : 1; for (const s of [-1, 1]) { g.save(); g.translate(s * 78, -6); const eh = Math.max(3, f.ew * f.eo * blink); if (f.eo > 1) { g.beginPath(); g.ellipse(0, 0, f.ew * 1.05, eh, 0, 0, 7); st(g, WH, 8); g.fillStyle = INK; g.beginPath(); g.arc(noise(t * 13, 4) * 7, noise(t * 13, 5) * 5, f.pu, 0, 7); g.fill(); } else { g.fillStyle = INK; g.beginPath(); g.ellipse(f.lx * 13, 0, f.pu * 1.05, Math.max(3, f.pu * 1.35 * Math.min(1, f.eo * 1.6) * blink), 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-33, -14 * f.eo * 1.6 + 2); g.quadraticCurveTo(0, -24 * f.eo * 1.6 - 1, 33, -14 * f.eo * 1.6 + 2); g.stroke(); } g.restore();
      g.save(); g.translate(s * 80, f.by * .72 + (o.brow && s > 0 ? -o.brow * 26 : 0)); g.rotate(s * -f.ba); g.strokeStyle = INK; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(-34, 5); g.quadraticCurveTo(0, -9, 34, 5); g.stroke(); g.restore(); }
    g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-4, 26); g.quadraticCurveTo(8, 38, -3, 44); g.stroke();
    // 口
    const m = f.m; g.beginPath(); g.moveTo(...m[0]); g.bezierCurveTo(...m[1], ...m[2], ...m[3]); if (f.mo > .02) { g.bezierCurveTo(m[3][0] + 10, m[3][1] + 40 * f.mo, m[0][0] - 10, m[0][1] + 40 * f.mo, ...m[0]); g.closePath(); st(g, DR, 9); g.save(); g.clip(); g.fillStyle = WH; g.fillRect(-80, 76, 160, 26 * f.mo); g.restore(); } else st(g, null, 11);
    // 前髪
    if (!o.mask) { g.beginPath(); g.moveTo(-206, 14); g.bezierCurveTo(-216, -120, -150, -170, -96, -150); g.quadraticCurveTo(-126, -112, -122, -86); g.quadraticCurveTo(-64, -150, 18, -150); g.quadraticCurveTo(-8, -124, -6, -100); g.quadraticCurveTo(80, -160, 130, -138); g.bezierCurveTo(176, -120, 206, -60, 206, 14); g.bezierCurveTo(250, -180, 160, -286, 6, -286); g.bezierCurveTo(-160, -286, -250, -180, -206, 14); g.closePath(); g.fillStyle = INK; g.fill(); g.strokeStyle = '#4b4b55'; g.lineWidth = 9; g.beginPath(); g.arc(-10, -60, 188, -2.35, -1.75); g.stroke(); g.beginPath(); g.moveTo(8, -282); g.quadraticCurveTo(30, -330, 66, -322); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); }
    // 汗
    if (f.sw > .02 && !o.mask) { const n = f.sw > .95 ? 3 : 1; for (let i = 0; i < n; i++) { const sp = (t * .9 + i * .37) % 1, x = [166, -172, 204][i], y = -90 + sp * 100 + [0, 20, -60][i]; g.save(); g.globalAlpha = f.sw * clamp(3 - sp * 3); g.translate(x, y); g.scale(1.1, 1.1); g.beginPath(); g.moveTo(0, -30); g.bezierCurveTo(22, 0, 18, 22, 0, 22); g.bezierCurveTo(-18, 22, -22, 0, 0, -30); g.closePath(); st(g, '#CFEAF5', 7); g.restore(); } }
    g.restore();
  }
  function bubble(g, x, y, w, h, tx, ty, fill = WH) { g.beginPath(); const r = Math.min(h / 2, 92); g.moveTo(x - w / 2 + r, y - h / 2); g.lineTo(x + w / 2 - r, y - h / 2); g.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2, y - h / 2 + r); g.lineTo(x + w / 2, y + h / 2 - r); g.quadraticCurveTo(x + w / 2, y + h / 2, x + w / 2 - r, y + h / 2); g.lineTo(x + 70, y + h / 2); g.quadraticCurveTo(x + 40, y + h / 2 + 40, tx, ty); g.quadraticCurveTo(x - 10, y + h / 2 + 40, x - 14, y + h / 2); g.lineTo(x - w / 2 + r, y + h / 2); g.quadraticCurveTo(x - w / 2, y + h / 2, x - w / 2, y + h / 2 - r); g.lineTo(x - w / 2, y - h / 2 + r); g.quadraticCurveTo(x - w / 2, y - h / 2, x - w / 2 + r, y - h / 2); g.closePath(); st(g, fill, 12); }
  function burst(g, x, y, w, h, t, fill) { g.beginPath(); const n = 26; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, k = i % 2 ? .86 : 1.06 + hash(i + Math.floor(t * 8)) * .07, px = x + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .62 * w / 2 * k, py = y + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .62 * h / 2 * k; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); st(g, fill, 13); }
  A.setup = () => { const dots = (c, r, s) => mk(W, H, g => { g.fillStyle = c; for (let y = 0; y < H + s; y += s) for (let x = (y / s % 2) * s / 2; x < W + s; x += s) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }); A.dw = dots('rgba(255,255,255,.55)', 9, 44); A.dp = dots('rgba(244,163,187,.30)', 7, 44); A.rays = mk(1800, 1800, g => { g.translate(900, 900); g.fillStyle = 'rgba(255,255,255,.42)'; for (let i = 0; i < 18; i++) { g.rotate(Math.PI / 9); g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -1300); g.lineTo(90, -1300); g.fill(); } }); };
  const tag = (g, s, x, y, bg, fg, size = 40) => { const w = C.measure(g, s, { f: RF, size }); rr(g, x, y - size * .85, w + size * 1.3, size * 1.7, size * .85); st(g, bg, 8); text(g, s, x + size * .65, y, { f: RF, size, fill: fg, k: 'label' }); return w + size * 1.3; };
  const SUBS = [[-.3, 1.75, '平気なふり、したことありませんか？'], [2.0, 3.15, '翻訳してみると、こうかもしれません。'], [3.35, 4.95, '気にしないほど、くり返してしまう。'], [5.1, 6.45, '平気なふりの理由は、人それぞれ。'], [6.6, 8.1, '本当に、気にしていない人もいます。']];
  SUBS[2][2] = '何度も思い返すこと、ありませんか？';
  const subs = (g, t) => SUBS.forEach(([a, b, s]) => { if (t < a || t > b) return; const k = seg(t, a, a + .2, E.back) * (1 - seg(t, b - .1, b, E.in2)); at(g, 495, 1584, 0, [k, k], () => { const w = C.measure(g, s, { f: RF, w: 800, size: 44 }); rr(g, -w / 2 - 38, -45, w + 76, 90, 45); st(g, INK, 0.01, INK); text(g, s, 0, 0, { f: RF, w: 800, size: 44, fill: WH, align: 'center', k: 'sub' }); }); });
  // 表の世界（クリーム）と、翻訳後の世界（ピンク）を同じ構図で描く
  const FX = 500, FY = 1040;
  function outer(g, t) {
    g.fillStyle = CR; g.fillRect(0, 0, W, H); g.drawImage(A.dp, 0, 0); const tw = t > .92 && t < 1.5 ? Math.max(0, Math.sin((t - .92) * 34)) : 0, f = lerpF(F.calm, F.twitch, seg(t, .85, 1.0));
    const br = Math.sin(t * 3) * 5; at(g, FX, FY + br, 0, [1.1, 1.1], () => face(g, f, t, { brow: tw }));
    const b = mix(.94, 1, seg(t, -.1, .3, E.spring)); at(g, 500, 640, -.015, b, () => { g.translate(-500, -640); bubble(g, 492, 430, 850, 440, 560, 742); text(g, '全然、', 130, 334, { f: DF, w: 400, size: 122, fill: INK, k: 'head' }); text(g, '気にしてないよ。', 124, 500, { f: DF, w: 400, size: 96, fill: INK, ls: -3, k: 'head' }); }); tag(g, '発言', 100, 186, INK, WH, 44);
  }
  function inner(g, t) {
    g.fillStyle = PK; g.fillRect(0, 0, W, H); at(g, FX, FY, t * .12, 1, () => g.drawImage(A.rays, -900, -900)); g.drawImage(A.dw, 0, 0);
    const pop = t > 2.78 ? 1 + .10 * (1 - seg(t, 2.78, 3.1, E.spring)) : 1; at(g, FX, FY + 40, 0, [1.1 * pop, 1.1 * (2 - pop)], () => { g.translate(0, -36); face(g, F.panic, t, {}); });
    const k = seg(t, 2.70, 2.90, E.back2); if (t < 2.70) { bubble(g, 492, 430, 850, 440, 560, 742); text(g, '…まだ、', 130, 334, { f: DF, w: 400, size: 122, fill: DR, k: 'head' }); text(g, '気にしてる。', 124, 500, { f: DF, w: 400, size: 112, fill: DR, ls: -3, k: 'head' }); }
    else at(g, 496, 440, -.03 + (1 - k) * .1, mix(.72, 1, k), () => { burst(g, 0, 0, 890, 500, t, YL); text(g, '３日前の一言、', 0, -88, { f: DF, w: 400, size: 88, fill: INK, align: 'center', ls: -4, k: 'head' }); text(g, 'まだ再生中。', 0, 62, { f: DF, w: 400, size: 122, fill: DR, align: 'center', ls: -6, k: 'head' }); });
    tag(g, t < 2.7 ? '翻訳中' : '翻訳候補 １', 100, 186, DR, WH, 44);
  }
  const PH = 400, py = t => mix(-PH - 170, H + 80, seg(t, 1.62, 2.66, x => mix(x, E.io2(x), .7)));   // ガラスの上端
  function device(g, t) { const y = py(t); if (y > H + 60) return;
    g.save(); g.beginPath(); g.rect(34, y, 1012, PH); g.clip(); inner(g, t); const gl = g.createLinearGradient(0, y, W, y + PH); gl.addColorStop(.1, 'rgba(255,255,255,0)'); gl.addColorStop(.22, 'rgba(255,255,255,.42)'); gl.addColorStop(.3, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(0, y, W, PH); g.fillStyle = 'rgba(255,255,255,.95)'; const sy = y + PH - 10; g.fillRect(0, sy - 3, W, 6); g.fillStyle = 'rgba(249,221,105,.5)'; g.fillRect(0, sy - 34, W, 34); g.restore();
    rr(g, 24, y - 6, 1032, PH + 12, 46); st(g, null, 34, INK); rr(g, 24, y - 6, 1032, PH + 12, 46); st(g, null, 17, DR);
    rr(g, 236, y + PH - 2, 528, 96, 30); st(g, DR, 10); rr(g, 258, y + PH + 16, 484, 60, 12); g.fillStyle = INK; g.fill(); text(g, '翻訳中', 278, y + PH + 46, { f: PX, w: 400, size: 44, fill: YL, nolog: 1 }); const n = Math.floor(seg(t, 1.62, 2.66, E.lin) * 11); for (let i = 0; i < 11; i++) { g.fillStyle = i < n ? YL : '#4a4a52'; g.fillRect(430 + i * 27, y + PH + 28, 20, 36); } }
  // S3：一言が頭を回る
  function s3(g, t) {
    const u = t - 3.2; g.fillStyle = DR; g.fillRect(0, 0, W, H); at(g, 500, 1010, -t * .10, 1, () => { g.globalAlpha = .16; g.drawImage(A.rays, -900, -900, 1800, 1800); }); const sp = mix(1.9, 5.2, seg(t, 3.2, 5, E.in2)), ang = 1.9 * u + (5.2 - 1.9) * u * u / 3.6 * .9, n = Math.min(6, 1 + Math.floor(Math.max(0, (t - 3.35)) / .26)), z = mix(1.12, .92, seg(t, 3.2, 3.6, E.out4));
    const its = Array.from({ length: n }, (_, i) => { const a = ang - i * Math.PI * 2 / 6 + 1.2, d = Math.sin(a); return { a, d, x: 500 + Math.cos(a) * 372, y: 1092 + d * 140 + Math.cos(a) * -40, s: mix(.60, 1.02, d * .5 + .5), i, b: i ? seg(t, 3.35 + (i) * .26, 3.55 + i * .26, E.back) : 1 }; }).sort((p, q) => p.d - q.d);
    const item = o => at(g, o.x, o.y, Math.sin(o.a) * .06, o.s * o.b, () => { rr(g, -170, -62, 340, 112, 56); st(g, o.d > 0 ? WH : '#f3c3d0', 10); g.beginPath(); g.moveTo(-34, 44); g.lineTo(-52, 86); g.lineTo(4, 48); st(g, o.d > 0 ? WH : '#f3c3d0', 10); g.fillStyle = o.d > 0 ? WH : '#f3c3d0'; g.fillRect(-32, 34, 34, 14); text(g, 'それ、必要？', 0, -5, { f: RF, size: 50, fill: INK, align: 'center', nolog: 1 }); });
    g.strokeStyle = 'rgba(249,221,105,.55)'; g.lineWidth = 7; g.setLineDash([2, 22]); g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283, x = 500 + Math.cos(a) * 372, y = 1092 + Math.sin(a) * 140 - Math.cos(a) * 40; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]);
    its.filter(o => o.d <= 0).forEach(item); at(g, 500, 985, Math.sin(u * 5) * .03, z * .92, () => face(g, Object.assign({}, F.panic, { eo: 1.35 }), t, {})); its.filter(o => o.d > 0).forEach(item);
    const c = Math.floor(3 + 24 * seg(t, 3.3, 4.85, E.in2)), bump = 1 + .10 * (1 - clamp(((3 + 24 * seg(t, 3.3, 4.85, E.in2)) % 1) * 2)); const h = seg(t, 3.2, 3.42, E.back);
    text(g, 'あの一言が、', 90, 254 - (1 - h) * 60, { f: DF, w: 400, size: 104, fill: WH, ls: -3, k: 'head' }); fade(g, seg(t, 3.4, 3.55), () => { text(g, '本日', 90, 430, { f: DF, w: 400, size: 74, fill: YL, k: 'head' }); at(g, 370, 420, 0, bump, () => text(g, String(c), 0, 0, { f: DF, w: 400, size: 176, fill: YL, align: 'center', nolog: 1 })); text(g, '回目。', 500, 430, { f: DF, w: 400, size: 104, fill: YL, k: 'head' }); });
  }
  // S4：理由の候補
  const ICON = [
    (g, t) => { g.beginPath(); g.ellipse(0, -12, 78, 92, 0, 0, 7); st(g, '#CFEAF5', 12); g.beginPath(); g.moveTo(0, 82); g.lineTo(0, 128); st(g, null, 20); g.save(); g.beginPath(); g.ellipse(0, -12, 72, 86, 0, 0, 7); g.clip(); at(g, 0, 26, 0, .42, () => face(g, Object.assign({}, F.calm, { eo: .5 }), 0, {})); const sx = ((t * 1.2) % 1.4) * 260 - 160; g.fillStyle = 'rgba(255,255,255,.75)'; g.save(); g.rotate(.5); g.fillRect(sx, -200, 24, 400); g.restore(); g.restore(); const k = .7 + .3 * Math.sin(t * 9); for (const [x, y, s] of [[92, -88, 1], [-94, -64, .7]]) at(g, x, y, t, s * k, () => { g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 12 : 36, a = i * Math.PI / 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); st(g, YL, 7); }); },
    (g, t) => { const s = 1 + .07 * Math.sin(t * 16); at(g, Math.sin(t * 38) * 3, -12, 0, s, () => { g.beginPath(); g.moveTo(0, 84); g.bezierCurveTo(-150, -10, -92, -112, 0, -46); g.bezierCurveTo(92, -112, 150, -10, 0, 84); g.closePath(); st(g, PK, 12); g.beginPath(); g.moveTo(-6, -40); g.lineTo(18, -8); g.lineTo(-16, 16); g.lineTo(10, 52); st(g, null, 9); }); for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; g.beginPath(); g.arc(Math.cos(a) * 124, -10 + Math.sin(a) * 78, 11, 0, 7); g.fillStyle = INK; g.fill(); } },
    (g, t) => { g.beginPath(); g.moveTo(0, -108); g.quadraticCurveTo(52, -76, 92, -78); g.quadraticCurveTo(104, 52, 0, 104); g.quadraticCurveTo(-104, 52, -92, -78); g.quadraticCurveTo(-52, -76, 0, -108); g.closePath(); st(g, YL, 13); at(g, 0, 0, 0, .3, () => face(g, F.wry, 0, { mask: 1 })); const u = (t * 1.6) % 1, hit = u > .5; const x = hit ? -106 - (u - .5) * 130 : -230 + u * 250, y = hit ? -20 - (u - .5) * 190 + (u - .5) ** 2 * 420 : -20; at(g, x, y, hit ? -(u - .5) * 7 : 0, 1, () => { g.beginPath(); g.moveTo(-46, 0); g.lineTo(20, 0); st(g, null, 11); g.beginPath(); g.moveTo(30, 0); g.lineTo(4, -17); g.lineTo(4, 17); g.closePath(); g.fillStyle = INK; g.fill(); }); }];
  function s4(g, t) {
    g.fillStyle = YL; g.fillRect(0, 0, W, H); g.save(); g.globalAlpha = .5; g.drawImage(A.dw, 0, 0); g.restore(); const h = seg(t, 5.0, 5.2, E.back);
    text(g, '理由は、', 90, 238 - (1 - h) * 50, { f: DF, w: 400, size: 104, fill: INK, ls: -3, k: 'head' }); fade(g, seg(t, 5.12, 5.24), () => text(g, 'ひとつじゃない。', 84, 386, { f: DF, w: 400, size: 106, fill: DR, ls: -5, k: 'head' }));
    ['見栄', '不安', '自分を守る'].forEach((s, i) => { const t0 = 5.12 + i * .24, k = seg(t, t0, t0 + .32, E.back), y = 640 + i * 306, d = i % 2 ? 1 : -1; if (k <= 0) return; at(g, 495 + d * (1 - k) * 900, y, d * .012 * k, 1, () => { rr(g, -410, -132, 820, 264, 44); st(g, WH, 12); g.save(); rr(g, -410, -132, 300, 264, 44); g.clip(); g.fillStyle = [PK, CR, PK][i]; g.fillRect(-410, -140, 292, 280); g.restore(); g.beginPath(); g.moveTo(-118, -132); g.lineTo(-118, 132); st(g, null, 10); g.save(); g.beginPath(); g.rect(-404, -126, 282, 252); g.clip(); at(g, -262, 4, 0, .92, () => ICON[i](g, t)); g.restore(); text(g, s, 146, -14, { f: DF, w: 400, size: i === 2 ? 84 : 124, fill: INK, align: 'center', ls: i === 2 ? -4 : 6, k: 'label' }); text(g, 'かもしれない', 146, 82, { f: RF, w: 800, size: 38, fill: DR, align: 'center', k: 'note' }); }); });
  }
  function s5(g, t) {
    g.fillStyle = CR; g.fillRect(0, 0, W, H); g.drawImage(A.dp, 0, 0); const f = lerpF(F.panic, F.wry, seg(t, 6.5, 6.78, E.out3)); f.mo = clamp(f.mo * 2 - 1); const br = Math.sin(t * 3) * 5, nod = seg(t, 7.1, 7.5, E.lin); at(g, FX, FY + 90 + br + Math.sin(nod * Math.PI * 2) * 12, Math.sin(nod * Math.PI) * .04, 1.04, () => face(g, f, t, {}));
    // 吹き出しがしぼむ
    const k = seg(t, 6.52, 6.95, E.spring), s = mix(1.5, 1, k); at(g, 736, 690, .04 + Math.sin(t * 4) * .012, s, () => { rr(g, -190, -66, 380, 128, 62); st(g, WH, 11); g.beginPath(); g.moveTo(-70, 56); g.lineTo(-104, 104); g.lineTo(-24, 60); st(g, WH, 11); g.fillStyle = WH; g.fillRect(-68, 44, 42, 16); text(g, '…少しだけ。', 0, -3, { f: RF, size: 58, fill: INK, align: 'center', k: 'label' }); });
    const w = '決めつけず、', o = { f: DF, w: 400, size: 122, fill: INK, ls: -4, k: 'head' }; chars(g, w, 90, 250, o, i => { const q = seg(t, 6.54 + i * .035, 6.74 + i * .035, E.back2); return { a: q * 2, s: q }; }); chars(g, '聞いてみる。', 90, 420, Object.assign({}, o, { fill: DR, size: 142 }), i => { const q = seg(t, 6.86 + i * .035, 7.06 + i * .035, E.back2); return { a: q * 2, s: q }; });
  }
  function draw(g, t) {
    if (t < 3.2) { const y = py(t), done = t >= 2.66; const sh = t > 2.72 && t < 3.0 ? 1 - seg(t, 2.72, 3.0, E.out2) : 0; g.save(); g.translate(Math.sin(t * 130) * 16 * sh, Math.cos(t * 110) * 12 * sh); if (done) inner(g, t); else { outer(g, t); const L = C.log; C.log = null; /* 走査中は半分隠れた文字なので検査に数えない */ if (y > 0) { g.save(); g.beginPath(); g.rect(0, 0, W, y); g.clip(); inner(g, t); g.restore(); } device(g, t); C.log = L; } g.restore(); }
    else if (t < 5.0) s3(g, t); else if (t < 6.5) s4(g, t); else s5(g, t);
    // つなぎ：丸いアイリス（3.2）、横の帯（5.0）、しぼむ円（6.5）
    const a = seg(t, 3.04, 3.2, E.in3); if (a > 0 && t < 3.2) { g.fillStyle = DR; g.beginPath(); g.arc(500, 1010, a * 1250, 0, 7); g.fill(); }
    for (let i = 0; i < 6; i++) { const k = seg(t, 4.84 + i * .02, 5.0 + i * .008, E.in2), o = seg(t, 5.0 + i * .02, 5.2 + i * .02, E.out3); if (k > 0 && o < 1) { g.fillStyle = i % 2 ? YL : WH; g.fillRect(i % 2 ? W * o : W * (1 - k), i * H / 6 - 1, i % 2 ? W * k * (1 - o) : W * k * (o > 0 ? 1 - o : 1), H / 6 + 2); } }
    const c = seg(t, 6.36, 6.5, E.in3), c2 = seg(t, 6.5, 6.7, E.out3); if (c > 0 && c2 < 1) { g.fillStyle = CR; g.beginPath(); if (t < 6.5) g.arc(500, 1080, c * 1300, 0, 7); g.fill(); }
    subs(g, t);
  }
  STY.film({ id: 'P04-honne', style: 'P04', topic: '気にしてない', D: 8, setup: A.setup, draw });
})();
