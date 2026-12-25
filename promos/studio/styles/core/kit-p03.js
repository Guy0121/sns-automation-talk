/* P03 深夜の人間観察の部品（本編用）。NIGHT.setup() のあと、osd 監視画面の文字、store 店、street 夜道、man 白い影、gorilla、corridor 廊下、pages/subs 字幕、post 画面の乱れ */
(function () {
  const { W, H, E, seg, clamp, mix, at, fade, text, chars, mk, rng, hash, step } = C;
  const NAVY = '#090D18', RED = '#DE3439', WHITE = '#EEF1F2', VIO = '#5C5480', MF = '"Noto Serif JP"', GF = '"Zen Kaku Gothic New"', DF = '"DotGothic16"', A = {};
  const ghost = (a = 0, tint = 0) => p => p === 'eye' || p === 'line' ? null : ({ topD: '#9aa1b4', legD: '#8d94a8', bagD: '#aab0c0', bag: '#c6cbd6', skinD: '#c2c7d2', ear: '#cfd3dc', hair: '#c9cedb', hat: '#c9cedb', phone: '#fff', arm: '#dfe3ea', skin: '#f6f8f9', leg: '#d5d9e2', shoe: '#aeb4c3' }[p] || WHITE);
  A.setup = () => {
    A.stat = Array.from({ length: 6 }, (_, k) => mk(200, 200, g => { const im = g.createImageData(200, 200), R = rng(100 + k); for (let i = 0; i < 40000; i++) { const v = 20 + R() * 190; im.data.set([v, v, v * 1.06, 255], i * 4); } g.putImageData(im, 0, 0); }));
    // 真上から見た街：道（暗い）と屋根（やや明るい）
    A.path = (() => { const P = [[300, 640], [300, 980], [780, 980], [780, 1220], [240, 1220], [240, 1480], [980, 1480], [980, 820], [700, 820], [700, 560], [1120, 560]], out = []; const r = 60; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < d; s += 4) { let x = mix(a[0], b[0], s / d), y = mix(a[1], b[1], s / d); out.push([x, y]); } } const sm = out.map((_, i) => { let x = 0, y = 0, n = 0; for (let k = -14; k <= 14; k++) { const q = out[clamp(i + k, 0, out.length - 1)]; x += q[0]; y += q[1]; n++; } return [x / n, y / n]; }); return sm; })();
    A.town = mk(1300, 2100, g => { g.fillStyle = '#121a30'; g.fillRect(0, 0, 1300, 2100); const R = rng(8), bl = (x, y, w, h) => { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x + 16, y + 20, w, h); const v = 38 + R() * 16; g.fillStyle = `rgb(${v},${v + 6},${v + 22})`; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(150,160,200,.16)'; g.lineWidth = 3; g.strokeRect(x + 8, y + 8, w - 16, h - 16); for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(150,160,200,.09)'; g.fillRect(x + 20 + R() * (w - 80), y + 20 + R() * (h - 70), 26 + R() * 30, 20 + R() * 26); } };
      [[-60, 560, 290, 340], [390, 560, 230, 330], [780, 560, 130, 180], [-60, 1060, 230, 340], [370, 1060, 330, 80], [870, 900, 30, 480], [330, 1310, 560, 90], [-60, 1560, 1300, 400], [-60, 300, 1300, 190], [1050, 640, 200, 900]].forEach(a => bl(...a)); });
  };
  const osd = (g, t, tc, tag) => { g.save(); g.globalAlpha = .92; const o = { f: DF, w: 400, size: 38, fill: WHITE, k: 'osd' }; if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = RED; g.beginPath(); g.arc(112, 152, 12, 0, 7); g.fill(); } text(g, tag, 138, 152, o); text(g, tc, 930, 152, Object.assign({}, o, { align: 'right' })); g.restore(); };
  function store(g, x, y, lit, t, sign) {                               // 店（左端、足元 y）。窓の光が道に落ちる
    const w = 400, h = 520; g.save(); g.translate(x, y);
    const sp = g.createLinearGradient(0, 0, 760, 200); sp.addColorStop(0, `rgba(238,241,242,${.34 * lit})`); sp.addColorStop(1, 'rgba(238,241,242,0)'); g.fillStyle = sp; g.beginPath(); g.moveTo(120, 0); g.lineTo(350, 0); g.lineTo(900, 270); g.lineTo(60, 270); g.closePath(); g.fill();
    g.fillStyle = '#2a3354'; g.fillRect(-40, -h, w + 40, h); g.fillStyle = '#3d4871'; g.beginPath(); g.moveTo(-60, -h + 60); g.lineTo(-60, -h - 30); g.lineTo(w - 10, -h - 30); g.lineTo(w + 46, -h + 60); g.closePath(); g.fill(); g.fillStyle = '#56628f'; for (let i = 0; i < 15; i++) { g.fillRect(-40 + i * 32, -h - 30, 3, 90); }
    const wl = mix(.09, 1, lit); g.fillStyle = `rgba(238,241,242,${wl * .92})`; g.fillRect(120, -400, 230, 396); g.fillStyle = `rgba(92,84,128,${.25 + .2 * (1 - lit)})`; g.fillRect(120, -400, 230, 396); g.fillStyle = '#10162a'; for (const [a, b, c, d] of [[108, -412, 254, 12], [108, -412, 12, 412], [350, -412, 12, 412], [229, -400, 12, 400], [120, -270, 230, 8], [120, -140, 230, 8]]) g.fillRect(a, b, c, d);
    // 暖簾
    for (let i = 0; i < 4; i++) { const a = Math.sin(t * 1.9 + i * .8) * .05; g.save(); g.translate(108 + i * 64, -416); g.transform(1, 0, a, 1, 0, 0); g.fillStyle = lit > .4 ? '#3a4264' : '#1d2438'; g.fillRect(2, 0, 60, 96); g.fillStyle = '#7c86ad'; g.fillRect(2, 84, 60, 4); g.restore(); }
    // 看板灯
    g.fillStyle = `rgba(238,241,242,${.25 + .7 * lit})`; g.fillRect(20, -360, 62, 190); C.vert(g, 'めし', 51, -334, { f: MF, size: 54, ls: 10, fill: '#10162a', nolog: 1 });
    if (sign > 0) at(g, 235, -250, Math.sin(t * 5) * .05 * Math.exp(-(t - 6.9) * 1.6), [sign, sign], () => { g.strokeStyle = '#aab'; g.lineWidth = 4; g.beginPath(); g.moveTo(-40, -44); g.lineTo(0, -96); g.lineTo(40, -44); g.stroke(); g.fillStyle = WHITE; g.fillRect(-116, -46, 232, 104); g.strokeStyle = RED; g.lineWidth = 7; g.strokeRect(-107, -37, 214, 86); text(g, '準備中', 0, 6, { f: MF, size: 64, fill: RED, align: 'center', k: 'sign' }); });
    g.restore();
  }
  function street(g, t, lit) { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#0a0f1f'); s.addColorStop(.5, '#1a2444'); s.addColorStop(.655, '#33416e'); s.addColorStop(.66, '#131a30'); s.addColorStop(1, '#05070f'); g.fillStyle = s; g.fillRect(-200, -200, W + 400, H + 400); for (let i = 0; i < 9; i++) { const h = 180 + hash(i + 3) * 300; g.fillStyle = 'rgba(20,27,52,.92)'; g.fillRect(380 + i * 92, 1262 - h - 40, 84, h + 40); if (hash(i + 20) > .5) { g.fillStyle = 'rgba(214,206,240,.55)'; g.fillRect(400 + i * 92, 1262 - h + 20, 18, 26); } } }
  const GX = i => 470 + i * 94, GY = 1272;
  function man(g, i, x, y, s, t, o = {}) { // 白い影と、道に伸びる影
    fade(g, .5 * (o.a === undefined ? 1 : o.a), () => { g.save(); g.translate(x, y); g.transform(1, 0, .9, -.38, 0, 0); g.scale(-s, s); FIG.figure(g, FIG.CAST[i % 8], { paint: () => '#02030a', walk: o.walk || 0, amp: o.amp || 0 }); g.restore(); });
    fade(g, o.a === undefined ? 1 : o.a, () => at(g, x, y + Math.sin(t * 1.6 + i * 2) * 1.5, Math.sin(t * .9 + i * 1.7) * .006, [-s, s], () => FIG.figure(g, FIG.CAST[i % 8], { paint: ghost(), walk: o.walk || 0, amp: o.amp || 0, look: o.look, tilt: o.tilt })));
  }

  /* 着ぐるみのゴリラ（架空の描画）。原点＝足元、高さ 1、右向き。o = { walk 位相, amp 歩幅, thump 0..1 胸を叩く（正面）, rim 縁の光, body, face } */
  function gorilla(g, o = {}) {
    const B = o.body || '#0a0d18', F = o.face || '#4b5372', cap = FIG.cap, ph = o.walk || 0, A = o.amp === undefined ? 1 : o.amp, blob = (x, y, rx, ry, r = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fill(); };
    const all = () => { g.lineJoin = 'round';
      if (o.front) {                                                        // 正面：足を開き、胸を交互に叩く
        const k = o.thump || 0, L = Math.max(0, Math.sin(k)), R = Math.max(0, -Math.sin(k)); cap(g, [-.12, -.34], [-.15, -.03], .10, .075); cap(g, [.12, -.34], [.15, -.03], .10, .075); blob(-.17, -.025, .10, .035); blob(.17, -.025, .10, .035);
        g.beginPath(); g.moveTo(-.10, -.86); g.bezierCurveTo(-.34, -.86, -.34, -.52, -.24, -.32); g.quadraticCurveTo(0, -.22, .24, -.32); g.bezierCurveTo(.34, -.52, .34, -.86, .10, -.86); g.closePath(); g.fill();
        for (const s of [-1, 1]) { const q = s < 0 ? L : R, e = [s * .40, -.56 - q * .05], h = [s * (.10 + (1 - q) * .13), -.60 - (1 - q) * .05]; cap(g, [s * .24, -.76], e, .095, .075); cap(g, e, h, .075, .06); blob(h[0], h[1], .075, .062); }
        blob(0, -.90, .125, .135); blob(0, -1.0, .075, .06); return;
      }
      const leg = k => { const a = Math.sin(ph + k) * .46 * A, kx = -.02 + Math.sin(a) * .18, ky = -.36 + Math.cos(a) * .18, b = a - Math.max(0, Math.cos(ph + k)) * .6 * A, fx = kx + Math.sin(b) * .165, fy = ky + Math.cos(b) * .165; cap(g, [-.02, -.37], [kx, ky], .105, .082); cap(g, [kx, ky], [fx, fy], .08, .058); blob(fx + .035, fy + .012, .085, .036); };
      const arm = k => { const a = Math.sin(ph + k) * .5 * A + .12, ex = .05 + Math.sin(a) * .24, ey = -.75 + Math.cos(a) * .24, b = a + .30, hx = ex + Math.sin(b) * .25, hy = ey + Math.cos(b) * .25; cap(g, [.05, -.75], [ex, ey], .098, .080); cap(g, [ex, ey], [hx, hy], .078, .060); blob(hx + .01, hy + .035, .066, .056); };
      leg(Math.PI); arm(0); leg(0);
      g.beginPath(); g.moveTo(.13, -.83); g.bezierCurveTo(.02, -.97, -.20, -.90, -.22, -.66); g.bezierCurveTo(-.24, -.50, -.17, -.34, -.08, -.29); g.quadraticCurveTo(.08, -.26, .14, -.38); g.bezierCurveTo(.20, -.54, .21, -.72, .13, -.83); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(-.04, -.80); g.bezierCurveTo(-.05, -.93, .0, -1.03, .085, -1.03); g.bezierCurveTo(.14, -1.03, .165, -.985, .20, -.965); g.quadraticCurveTo(.225, -.95, .205, -.925); g.bezierCurveTo(.26, -.90, .285, -.86, .27, -.825); g.bezierCurveTo(.25, -.775, .17, -.765, .12, -.77); g.closePath(); g.fill(); arm(Math.PI);
    };
    if (o.rim) { g.save(); g.fillStyle = o.rim; const w = .012; for (let i = 0; i < 12; i++) { g.save(); g.translate(Math.cos(i / 12 * 6.283) * w, Math.sin(i / 12 * 6.283) * w); all(); g.restore(); } g.restore(); }
    g.fillStyle = B; all(); if (o.flat) return; g.fillStyle = F;
    if (o.front) { blob(0, -.875, .085, .085); g.fillStyle = B; blob(0, -.935, .088, .03); g.fillStyle = '#e8ebf2'; blob(-.035, -.905, .012, .010); blob(.035, -.905, .012, .010); g.fillStyle = B; blob(-.016, -.855, .010, .008); blob(.016, -.855, .010, .008); g.fillRect(-.038, -.823, .076, .009); g.fillStyle = 'rgba(75,83,114,.55)'; blob(0, -.62, .15, .11); }
    else {
      g.beginPath(); g.moveTo(.195, -.935); g.bezierCurveTo(.25, -.905, .275, -.86, .26, -.83); g.bezierCurveTo(.24, -.79, .18, -.785, .145, -.80); g.bezierCurveTo(.12, -.84, .13, -.91, .195, -.935); g.closePath(); g.fill(); blob(.075, -.885, .020, .026); g.fillStyle = B; g.beginPath(); g.moveTo(.12, -.965); g.quadraticCurveTo(.18, -.965, .212, -.935); g.lineTo(.20, -.918); g.quadraticCurveTo(.16, -.94, .12, -.935); g.fill(); blob(.252, -.862, .011, .009, .6); g.fillRect(.205, -.818, .05, .007); g.fillStyle = '#e8ebf2'; blob(.188, -.905, .011, .010);
      g.fillStyle = o.silver || 'rgba(140,150,185,.42)'; g.beginPath(); g.moveTo(-.10, -.84); g.bezierCurveTo(-.215, -.78, -.235, -.60, -.185, -.42); g.bezierCurveTo(-.13, -.50, -.10, -.66, -.10, -.84); g.fill();                                          // 背中の銀色
      const a = Math.sin(ph + Math.PI) * .5 * A + .12, ex = .05 + Math.sin(a) * .24, ey = -.75 + Math.cos(a) * .24; g.strokeStyle = 'rgba(140,150,185,.55)'; g.lineWidth = .009; g.lineCap = 'round'; g.beginPath(); g.moveTo(-.035, -.76); g.quadraticCurveTo(-.045, -.68, ex - .078, ey + .01); g.lineTo(ex + Math.sin(a + .30) * .25 - .056, ey + Math.cos(a + .30) * .25); g.stroke(); }
  }
  // 監視カメラから見た廊下：明るい壁と床。人は白い影、ゴリラは黒い影でよく見える
  function corridor(g, t, k = 1) {
    const b = g.createLinearGradient(0, 0, 0, H); b.addColorStop(0, '#0a0f1f'); b.addColorStop(.30, '#27315a'); b.addColorStop(.60, '#6f7ba6'); b.addColorStop(.735, '#8d97bd'); b.addColorStop(.74, '#2a3357'); b.addColorStop(1, '#070a14'); g.fillStyle = b; g.fillRect(-200, -200, W + 400, H + 400);
    g.fillStyle = 'rgba(10,14,28,.35)'; for (const x of [70, 392, 714]) { g.fillRect(x, 760, 250, 660); g.fillStyle = 'rgba(200,208,235,.10)'; g.fillRect(x + 14, 774, 108, 646); g.fillRect(x + 128, 774, 108, 646); g.fillStyle = 'rgba(10,14,28,.35)'; }
    const s = g.createRadialGradient(500, 1470, 20, 500, 1470, 640); s.addColorStop(0, `rgba(238,241,242,${.32 * k})`); s.addColorStop(1, 'rgba(238,241,242,0)'); g.save(); g.scale(1, 1); g.fillStyle = s; g.fillRect(-200, 1420, W + 400, 520); g.restore();
  }
  function pages(split = {}) { return S.phrases.flatMap(p => { const cut = (split[p.id] || []).map(w => p.text.indexOf(w)).filter(i => i > 0), q = [0, ...cut, p.text.length]; return q.slice(0, -1).map((a, i) => ({ s: p.text.slice(a, q[i + 1]), t0: i ? p.ch[a] : p.t0 < .2 ? -.3 : p.t0 - .06, t1: i + 2 < q.length ? p.ch[q[i + 1]] : p.t1 + .2 })); }); }
  const subs = (g, t, P, y = 1590) => P.forEach(({ s, t0, t1 }) => { if (t < t0 || t > t1) return; const k = seg(t, t0, t0 + .14, E.out3), size = Math.min(46, 850 / [...s].length * 1.02); fade(g, k, () => { const w = C.measure(g, s, { f: GF, w: 900, size }); g.fillStyle = 'rgba(4,6,14,.84)'; g.fillRect(510 - (w / 2 + 34) * k, y - 44, (w + 68) * k, 88); g.fillStyle = RED; g.fillRect(510 - (w / 2 + 34) * k, y - 44, 8, 88); text(g, s, 514, y, { f: GF, w: 900, size, fill: WHITE, align: 'center', k: 'sub' }); }); });
  const shade = (g, h = 640, a = .94) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, `rgba(5,7,16,${a})`); d.addColorStop(.72, `rgba(5,7,16,${a * .8})`); d.addColorStop(1, 'rgba(5,7,16,0)'); g.fillStyle = d; g.fillRect(-60, -60, W + 120, h + 60); };
  const bracket = (g, x, y, w, h, col = RED, lw = 8, l = 40) => { g.strokeStyle = col; g.lineWidth = lw; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(x + a * w / 2, y + b * (h / 2 - l)); g.lineTo(x + a * w / 2, y + b * h / 2); g.lineTo(x + a * (w / 2 - l), y + b * h / 2); g.stroke(); } };
  const post = cuts => t => { const c = cuts.reduce((m, x) => Math.max(m, t > x - .07 && t < x + .10 ? 1 : 0), 0); return { tear: c * .9, roll: hash(Math.floor(t * 24)) * .8, chroma: 1.6 + c * 7 }; };
  window.NIGHT = { NAVY, RED, WHITE, VIO, MF, GF, DF, A, setup: A.setup, ghost, osd, store, street, man, gorilla, corridor, pages, subs, shade, bracket, post };
})();
