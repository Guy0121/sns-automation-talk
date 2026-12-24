/* 独自の人物（横向き）。同じ骨格を、写真風の切り抜き・白い影・版画・ピクトグラムに塗り分ける。
   figure(g, spec, o)  原点＝足元、高さ 1、右向き（左向きは scale(-1,1)）
   spec = {hair, top, legs, arm, bag, w, h, hem, tilt}   o = {walk: 位相, amp: 歩幅, paint(part) → 塗り, look: 頭の向き} */
(function () {
  const CAST = [
    { hair: 'short', coat: 'parka', arm: 'phone', bag: 'none', w: 1.02, h: 1.0, tilt: .16 },
    { hair: 'bob', coat: 'long', arm: 'pocket', bag: 'tote', w: .92, h: .93, tilt: 0 },
    { hair: 'cap', coat: 'jacket', arm: 'pocket', bag: 'pack', w: 1.06, h: 1.03, tilt: .03 },
    { hair: 'bun', coat: 'skirt', arm: 'phone', bag: 'none', w: .9, h: .91, tilt: .2 },
    { hair: 'part', coat: 'suit', arm: 'case', bag: 'none', w: 1.0, h: 1.02, tilt: -.04 },
    { hair: 'long', coat: 'long', arm: 'cross', bag: 'none', w: .93, h: .95, tilt: .02 },
    { hair: 'beanie', coat: 'parka', arm: 'pocket', bag: 'none', w: 1.12, h: .98, tilt: .06 },
    { hair: 'grey', coat: 'jacket', arm: 'cross', bag: 'none', w: 1.1, h: .92, tilt: .1 },
  ];
  const cap = (g, a, b, w0, w1) => { const an = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, c = Math.cos(an), s = Math.sin(an); g.beginPath(); g.moveTo(a[0] + c * w0, a[1] + s * w0); g.lineTo(b[0] + c * w1, b[1] + s * w1); g.arc(b[0], b[1], w1, an, an + Math.PI, true); g.lineTo(a[0] - c * w0, a[1] - s * w0); g.arc(a[0], a[1], w0, an + Math.PI, an + Math.PI * 2, true); g.closePath(); g.fill(); };
  function figure(g, sp, o = {}) {
    const P = o.paint, w = sp.w, ph = o.walk || 0, A = o.amp === undefined ? 0 : o.amp;
    g.save(); g.scale(sp.h, sp.h); g.translate(0, -Math.abs(Math.sin(ph)) * .012 * A);
    const hipY = -.475, leg = (k, off, part) => {                       // 腿とすね
      const a = Math.sin(ph + k) * .42 * A + (A ? 0 : off * 1.2), bend = Math.max(0, Math.cos(ph + k)) * .75 * A, kx = Math.sin(a) * .235 + off, ky = hipY + Math.cos(a) * .235, b = a - bend, fx = kx + Math.sin(b) * .215, fy = ky + Math.cos(b) * .215;
      g.fillStyle = P(part); cap(g, [off * .5, hipY], [kx, ky], .058 * w, .043 * w); cap(g, [kx, ky], [fx, fy], .043 * w, .032 * w);
      g.fillStyle = P('shoe'); g.save(); g.translate(fx, fy); g.rotate(-b * .55); g.beginPath(); g.moveTo(-.036, -.012); g.quadraticCurveTo(-.044, .036, -.03, .038); g.lineTo(.088, .038); g.quadraticCurveTo(.094, .014, .05, .002); g.lineTo(.03, -.018); g.closePath(); g.fill(); g.restore();
    };
    const armSw = Math.sin(ph) * .5 * A;
    const arm = (far) => {
      const s = [far ? .012 : -.004, -.765], sw = far ? -armSw : armSw; let e, h; const m = o.arm || sp.arm;
      if (m === 'phone' && !far) { e = [.012, -.615]; h = [.135, -.668]; } else if (m === 'cross') { e = far ? [.05, -.62] : [-.02, -.60]; h = far ? [.12, -.655] : [.115, -.632]; }
      else if (m === 'pocket') { e = [-.062, -.625]; h = [.026, -.515]; } else if (m === 'point' && !far) { e = [.115, -.735]; h = [.27, -.765]; }
      else { e = [Math.sin(sw) * .15 + .004, -.765 + Math.cos(sw) * .16]; h = [e[0] + Math.sin(sw + .25) * .15, e[1] + Math.cos(sw + .25) * .15]; }
      g.fillStyle = P(far ? 'topD' : 'arm'); cap(g, s, e, .044 * w, .036 * w); cap(g, e, h, .036 * w, .026 * w); g.fillStyle = P('skin'); g.beginPath(); g.ellipse(h[0] + .012, h[1] + .004, .025, .021, .3, 0, 7); g.fill();
      if (m === 'phone' && !far) { g.save(); g.translate(h[0] + .03, h[1] - .022); g.rotate(.35); g.fillStyle = P('phone'); g.beginPath(); g.roundRect(-.011, -.042, .02, .082, .006); g.fill(); g.restore(); }
      if (m === 'case' && !far) { g.fillStyle = P('bag'); g.beginPath(); g.roundRect(h[0] - .085, h[1] + .035, .19, .13, .012); g.fill(); g.strokeStyle = P('bag'); g.lineWidth = .013; g.beginPath(); g.arc(h[0] + .01, h[1] + .036, .028, Math.PI, 0); g.stroke(); }
    };
    arm(true); leg(Math.PI, .02, 'legD'); leg(0, -.014, 'leg');
    // 上着：背中の丸み、腹、裾の広がり
    const hem = { parka: -.40, long: -.25, jacket: -.435, skirt: -.44, suit: -.405 }[sp.coat], fl = { parka: .108, long: .125, jacket: .098, skirt: .088, suit: .094 }[sp.coat] * w, sway = Math.sin(ph) * .02 * A;
    if (sp.coat === 'skirt') { g.fillStyle = P('leg'); g.beginPath(); g.moveTo(-.075, -.50); g.lineTo(.078, -.50); g.quadraticCurveTo(.11, -.38, .125 + sway, -.27); g.quadraticCurveTo(0, -.25, -.125 + sway, -.27); g.quadraticCurveTo(-.10, -.38, -.075, -.50); g.fill(); }
    g.fillStyle = P('top'); g.beginPath(); g.moveTo(-.018, -.832); g.bezierCurveTo(-.075 * w, -.822, -.098 * w, -.765, -.10 * w, -.69); g.bezierCurveTo(-.102 * w, -.60, -.088 * w, -.53, -fl + sway * .6, hem); g.quadraticCurveTo(0, hem + .022, fl + sway, hem - .004); g.bezierCurveTo(.092 * w, -.53, .094 * w, -.62, .086 * w, -.70); g.bezierCurveTo(.08 * w, -.77, .06, -.818, .032, -.832); g.closePath(); g.fill();
    if (sp.coat === 'parka') { g.fillStyle = P('topD'); g.beginPath(); g.ellipse(-.062, -.80, .062, .046, .5, 0, 7); g.fill(); }
    if (P('line')) { g.strokeStyle = P('line'); g.lineWidth = .006; g.beginPath(); g.moveTo(.052, -.80); g.bezierCurveTo(.075 * w, -.70, .06 * w, -.55, .062 * w, hem); g.stroke(); }
    if (sp.bag === 'pack') { g.fillStyle = P('bag'); g.beginPath(); g.roundRect(-.205, -.80, .125, .235, .042); g.fill(); g.fillStyle = P('bagD'); g.beginPath(); g.roundRect(-.198, -.68, .085, .095, .02); g.fill(); g.strokeStyle = P('bagD'); g.lineWidth = .018; g.beginPath(); g.moveTo(-.075, -.80); g.quadraticCurveTo(.05, -.78, .015, -.62); g.stroke(); }
    if (sp.bag === 'tote') { g.strokeStyle = P('bagD'); g.lineWidth = .012; g.beginPath(); g.moveTo(-.022, -.80); g.lineTo(-.055, -.52); g.moveTo(-.006, -.80); g.lineTo(.045, -.52); g.stroke(); g.fillStyle = P('bag'); g.beginPath(); g.moveTo(-.10, -.53); g.lineTo(.082, -.53); g.lineTo(.066, -.37); g.lineTo(-.088, -.37); g.closePath(); g.fill(); }
    arm(false);
    // 首と頭（あご・鼻のある横顔）
    g.save(); g.translate(.006, -.83); g.fillStyle = P('skinD'); g.beginPath(); g.moveTo(-.03, .02); g.lineTo(-.028, -.05); g.lineTo(.03, -.05); g.lineTo(.034, .018); g.closePath(); g.fill();
    g.translate(0, -.022); g.rotate((o.tilt === undefined ? sp.tilt : o.tilt)); const lk = o.look === undefined ? 1 : o.look; g.scale(lk, 1);
    g.fillStyle = P('skin'); g.beginPath(); g.moveTo(-.052, -.03); g.bezierCurveTo(-.078, -.10, -.05, -.158, .008, -.158); g.bezierCurveTo(.05, -.158, .062, -.128, .064, -.10); g.lineTo(.066, -.088); g.lineTo(.084, -.062); g.quadraticCurveTo(.085, -.054, .070, -.052); g.lineTo(.071, -.036); g.quadraticCurveTo(.070, -.012, .052, .0); g.quadraticCurveTo(.03, .008, .004, -.012); g.quadraticCurveTo(-.03, -.012, -.052, -.03); g.closePath(); g.fill();
    if (P('eye')) { g.fillStyle = P('eye'); g.beginPath(); g.ellipse(.046, -.083, .0062, .0095, 0, 0, 7); g.fill(); g.strokeStyle = P('eye'); g.lineWidth = .006; g.lineCap = 'round'; g.beginPath(); g.moveTo(.033, -.106); g.lineTo(.058, -.107); g.stroke(); g.lineWidth = .005; g.beginPath(); g.moveTo(.052, -.028); g.lineTo(.068, -.030); g.stroke(); }
    g.fillStyle = P('ear'); g.beginPath(); g.ellipse(-.004, -.072, .012, .019, -.1, 0, 7); g.fill();
    g.fillStyle = P('hair'); const hr = sp.hair; g.beginPath();
    if (hr === 'short' || hr === 'part' || hr === 'grey') { g.moveTo(.062, -.112); g.bezierCurveTo(.075, -.16, .03, -.186, -.012, -.178); g.bezierCurveTo(-.075, -.172, -.09, -.11, -.066, -.038); g.lineTo(-.04, -.03); g.lineTo(-.028, -.085); g.lineTo(.008, -.10); g.bezierCurveTo(.02, -.13, .04, -.128, .062, -.112); g.closePath(); g.fill(); }
    else if (hr === 'cap' || hr === 'beanie') { g.moveTo(-.066, -.10); g.lineTo(-.062, -.034); g.lineTo(-.036, -.03); g.lineTo(-.022, -.10); g.closePath(); g.fill(); g.fillStyle = P('hat'); g.beginPath(); if (hr === 'cap') { g.moveTo(-.072, -.105); g.bezierCurveTo(-.08, -.175, -.02, -.188, .01, -.184); g.bezierCurveTo(.05, -.18, .066, -.145, .066, -.12); g.lineTo(.13, -.108); g.quadraticCurveTo(.134, -.098, .12, -.097); g.lineTo(.03, -.108); g.closePath(); } else { g.moveTo(-.076, -.098); g.bezierCurveTo(-.09, -.19, -.02, -.212, .01, -.204); g.bezierCurveTo(.06, -.19, .072, -.15, .068, -.112); g.quadraticCurveTo(0, -.128, -.076, -.098); g.closePath(); } g.fill(); }
    else { const L = { bob: .028, bun: -.03, long: .15 }[hr]; g.moveTo(.064, -.10); g.bezierCurveTo(.08, -.165, .03, -.188, -.012, -.182); g.bezierCurveTo(-.09, -.176, -.10, -.10, -.088, -.03); g.quadraticCurveTo(-.086, L * .7, -.07, L); g.quadraticCurveTo(-.03, L + .014, -.006, L - .01); g.quadraticCurveTo(.012, -.06, .012, -.108); g.quadraticCurveTo(.04, -.122, .064, -.10); g.closePath(); g.fill(); if (hr === 'bun') { g.beginPath(); g.arc(-.078, -.158, .036, 0, 7); g.fill(); } }
    g.restore(); g.restore();
  }
  window.FIG = { figure, CAST, cap };
})();
/* 正面のピクト。pic(g, x 中心, y 足元, 高さ, 色, {lean, sq, hollow}) */
FIG.pic = (g, x, y, h, col, o = {}) => { g.save(); g.translate(x, y); if (o.lean) g.rotate(o.lean); const q = o.sq || 0; g.scale(h * (1 + q * .6), h * (1 - q)); g.fillStyle = col; const body = () => { g.beginPath(); g.moveTo(-.15, 0); g.lineTo(-.235, -.40); g.bezierCurveTo(-.25, -.60, -.14, -.655, 0, -.655); g.bezierCurveTo(.14, -.655, .25, -.60, .235, -.40); g.lineTo(.15, 0); g.quadraticCurveTo(0, .03, -.15, 0); g.closePath(); }; const head = () => { g.beginPath(); g.arc(0, -.835, .152, 0, 7); }; if (o.hollow) { g.strokeStyle = col; g.lineWidth = .05; body(); g.stroke(); head(); g.stroke(); } else { body(); g.fill(); head(); g.fill(); } g.restore(); };
