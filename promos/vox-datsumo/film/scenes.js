/* vox-datsumo, desk edition. Plan: promos/vox-datsumo/PLAN.md. Theme: why hair-removal salons advertise so hard and go bust so often.
   Sources: Tokyo Shoko Research (TSR) on esthetic-salon bankruptcies incl. hair removal (2019: 73, 2021: 42, 2023: 88 = record,
   2024 Jan-Oct: 87; prepaid fees not refunded for a cumulative ~300,000 users since FY2022; heavy ad spending and expansion funded by
   prepayments); MHLW notice 医政医発第105号 (2001-11-08: destroying the hair papilla with laser/strong light by non-physicians violates
   the Medical Practitioners Act art. 17); prepaid-fee guarantee scheme started in 2025, participation depends on the business
   (ozmall / DIME). No company is named. The water-tank figure is schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['脱毛サロンに、30万円を前払いした。\nその店が潰れたら、お金は、\nまず戻ってきません。',
    '脱毛サロンなど、エステの倒産は、\n2023年に88件で過去最多。翌年は、\n10月までで87件に達しました。',
    '2022年度以降、前払いのお金が\n返ってこなかった人は、\n延べ約30万人とされます。',
    'なぜ、こんなに潰れるのか。\nそして、なぜ、あんなに広告を出すのか。\n答えは、同じ仕組みにあります。',
    '前払いでは、お金は、契約した日に\n一気に入ります。でも、施術の費用は、\n何年もかけて、少しずつ出ていく。',
    '新しいお客さんの前払いが入り続けるかぎり、\n店は回る。でも契約が止まった瞬間、\n残るのは、まだやっていない施術の約束だけ。\nだから、広告を止めにくいのです。',
    'もう一つ。毛を作る根っこを、\n光で壊していいのは、医師だけ。\n厚生労働省の通知です。',
    '2025年からは、倒産に備える、\n前払いの保証制度も始まりました。\nただし、入るかどうかは、店しだいです。',
    '安い前払いは、あなたのお金が、\n店の明日を支えている、\nということでもあるのです。'],
  foot: '出典：東京商工リサーチ（エステ業の倒産件数、前払金の被害、2024年11月）、厚生労働省 医政医発第105号（2001年）、前払金保証制度（2025年〜）の報道<br>図は模式図。特定の店舗を指すものではありません。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['前払いした店が、', '<u>潰れたら</u>？'], build(s) {
      s.piece(H.print(PR('salon.jpg'), 940, 900, { caption: '閉店後の施術室（イメージ）　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.piece(H.sticky([['前払い', 38, 700], ['30万円', 64]], 380, 280, 'pink'), { x: 600, y: 1090, rot: 5, at: s.line(0, 1.2), mode: 'pop', w: 380 });
    } },
    { line: 1, area: [1, 0], head: ['エステの倒産、', '<u>過去最多</u>'], build(s) {
      s.piece(H.bars({ id: 'tb', title: '脱毛サロンなどエステ業の倒産件数（東京商工リサーチ）', items: [{ label: '2019年', value: 73, text: '73件', color: H.TEAL }, { label: '2021年', value: 42, text: '42件', color: H.TEAL }, { label: '2023年', value: 88, text: '88件 過去最多', color: H.RED }, { label: '2024年(〜10月)', value: 87, text: '87件', color: H.RED }], max: 120, unit: '', w: 900 }), { x: 90, y: 520, rot: -1, at: s.line(1, .05), w: 900 });
      [0, 1, 2, 3].forEach(i => s.grow($('tb-b' + i), s.line(1, 1.0 + i * (i < 2 ? .5 : 1.6)), .5));
    } },
    { line: 2, area: [2, 0], head: ['お金が戻らなかった人、', '<u>約30万人</u>'], build(s) {
      s.piece(H.numeral({ label: '前払金が返らなかった人（延べ・2022年度以降）', value: '00', unit: '万人', note: '東京商工リサーチ', w: 760, h: 440, color: H.RED, id: 'v30' }), { x: 160, y: 540, rot: 2, at: s.line(2, .05), w: 760 });
      s.count($('v30'), { from: 0, to: 30, at: s.line(2, 1.6), dur: 1.4, fmt: v => '約' + Math.round(v) });
    } },
    { line: 3, area: [3, 0], head: ['潰れる理由と、広告の理由は', '<u>同じ</u>'], build(s) {
      s.piece(H.sticky([['なぜ', 34, 700], ['潰れる？', 56]], 380, 280, 'pink'), { x: 90, y: 520, rot: -5, at: s.line(3, .2), mode: 'pop', w: 380 });
      s.piece(H.sticky([['なぜ', 34, 700], ['広告を出す？', 50]], 420, 280), { x: 560, y: 560, rot: 5, at: s.line(3, 2.2), mode: 'pop', w: 420 });
      s.piece(H.stamp('同じ仕組み', H.RED, 110), { x: 210, y: 980, rot: -6, at: s.line(3, 4.0), mode: 'pop', w: 660 });
    } },
    { line: 4, area: [3, 1], head: ['お金は先に入り、', '施術は<u>あとから</u>'], build(s) {
      const W = 940, Hh = 760, tx = 120, tw = 360, ty = 170, th = 440, cx = 600, cw = 200;
      const inner = `${H.mono(40, 54, 'PREPAID MONEY · SCHEMATIC', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M${tx} ${ty}V${ty + th}H${tx + tw}V${ty}" fill="none" stroke="${H.INK}" stroke-width="6"/>
        <rect id="water" x="${tx + 3}" y="${ty + th}" width="${tw - 6}" height="0" fill="${H.TEAL}" opacity=".8"/>
        ${H.sans(tx + tw / 2, ty + th + 50, '店の手元のお金', { size: 30, anchor: 'middle', color: H.TEAL })}
        <g id="inlab" opacity="0"><path d="M${tx + tw / 2} 80V${ty - 10}" stroke="${H.INK}" stroke-width="5"/><path d="M${tx + tw / 2 - 14} ${ty - 30}l14 22l14 -22" fill="none" stroke="${H.INK}" stroke-width="5"/>${H.sans(tx + tw / 2 + 24, 120, '契約の日に、前払いが一気に入る', { size: 26 })}</g>
        <g id="outlab" opacity="0"><path d="M${tx + tw} ${ty + th - 20}h60" stroke="${H.RED}" stroke-width="4" stroke-dasharray="4 8"/>${H.sans(tx + tw + 70, ty + th - 10, '施術の費用', { size: 26, color: H.RED })}${H.sans(tx + tw + 70, ty + th + 22, '何年もかけて少しずつ', { size: 22, color: H.RED })}</g>
        <g id="stop" opacity="0"><path d="M${tx + tw / 2 - 40} 70L${tx + tw / 2 + 40} 150M${tx + tw / 2 + 40} 70L${tx + tw / 2 - 40} 150" stroke="${H.RED}" stroke-width="10" stroke-linecap="round"/>${H.sans(tx + tw / 2 + 60, 160, '新しい契約が止まる', { size: 28, color: H.RED })}</g>
        <g id="prom" opacity="0"><rect x="${cx}" y="${ty + 40}" width="${cw}" height="${th - 40}" fill="none" stroke="${H.RED}" stroke-width="5" stroke-dasharray="12 8"/>${H.sans(cx + cw / 2, ty + 30, 'まだやっていない', { size: 24, anchor: 'middle', color: H.RED })}${H.sans(cx + cw / 2, ty + th / 2 + 20, '施術の', { size: 34, anchor: 'middle', color: H.RED })}${H.sans(cx + cw / 2, ty + th / 2 + 64, '約束', { size: 46, anchor: 'middle', color: H.RED })}</g>
        <g id="ad" opacity="0">${H.sans(W / 2, Hh - 40, 'だから、新しい前払いを呼ぶ広告を止めにくい', { size: 30, anchor: 'middle' })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 70, y: 470, rot: 1, at: s.line(4, .05), w: W });
      s.tape(60, 452, -8, s.line(4, .4)); s.tape(880, 460, 12, s.line(4, .5));
      const j = [s.line(4, 1.6), s.line(5, .6), s.line(5, 1.6), s.line(5, 2.6)], tS = s.line(5, 5.0), drain = 26, fast = 150;
      s.show($('inlab'), j[0] - .3); s.show($('outlab'), s.line(4, 4.2));
      s.show($('stop'), tS, { sfx: 'stamp' }); s.show($('prom'), tS + 1.2, { sfx: 'pin' }); s.show($('ad'), s.line(5, 9.6), { sfx: 'pin' });
      s.anim(t => { let lv = 0, last = j[0];
        for (let i = 0; i < j.length; i++) { if (t < j[i]) break; lv = Math.max(0, lv - drain * (j[i] - last)); lv += Math.min(1, (t - j[i]) / .35) * (i === 0 ? 260 : 90); last = Math.max(last, j[i]); }
        if (t > j[0]) { const tt = Math.min(t, tS); lv = Math.max(0, lv - drain * Math.max(0, tt - last)); if (t > tS) lv = Math.max(0, lv - fast * (t - tS)); }
        lv = Math.min(lv, th - 10); const w = document.getElementById('water'); if (w) { w.setAttribute('y', (ty + th - lv).toFixed(1)); w.setAttribute('height', lv.toFixed(1)); } });
    } },
    { line: 6, area: [2, 1], head: ['毛の根っこを壊せるのは、', '<u>医師だけ</u>'], build(s) {
      s.piece(H.clipping({ id: 'mhlw', kicker: '厚生労働省 · 2001年11月8日 · 医政医発第105号', lines: ['医師免許を有しない者による', '脱毛行為等の取扱いについて'], underline: [50, 560, 0], note: '毛乳頭などを光で壊す行為は、医師法違反', h: 300, size: 34 }), { x: 100, y: 450, rot: 1.2, at: s.line(6, .05), w: 880 });
      s.tape(80, 430, -10, s.line(6, .4));
      const W = 600, Hh = 480;
      const inner = `${H.mono(30, 46, 'HAIR ROOT', { size: 15, ls: 3 })}${H.sans(W - 30, 46, '模式図', { anchor: 'end', size: 18, weight: 500 })}
        <path d="M40 140H${W - 40}" stroke="${H.INK}" stroke-width="3"/>${H.sans(W - 40, 130, '皮膚', { size: 22, anchor: 'end' })}
        <path d="M300 60V360" stroke="${H.INK}" stroke-width="6"/><ellipse cx="300" cy="380" rx="44" ry="34" fill="#E39A86" stroke="${H.INK}" stroke-width="4"/>
        ${H.leader(330, 380, 400, 260, 'PAPILLA', '毛乳頭', { color: H.RED, id: 'pap' })}${H.sans(300, 450, '毛を作る根っこ', { size: 26, anchor: 'middle', color: H.RED })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 400, y: 800, rot: -1.5, at: s.line(6, 1.2), w: W });
      s.show($('pap'), s.line(6, 2.0), { sfx: 'pin' });
      s.piece(`<img src="${PR('device-sticker.png')}" width="300">`, { x: 70, y: 860, rot: -8, at: s.line(6, 1.0), w: 300 });
    } },
    { line: 7, area: [1, 1], head: ['2025年から、', '<u>保証制度</u>'], build(s) {
      s.piece(H.sticky([['2025年〜', 56], ['前払金の', 32, 700], ['保証制度', 46]], 420, 380, 'blue'), { x: 330, y: 520, rot: -4, at: s.line(7, .3), mode: 'pop', w: 420 });
      s.piece(H.hand('ただし、入るかは店しだい', 44), { x: 150, y: 1000, rot: -3, at: s.line(7, 4.4), mode: 'write', dur: .8, shadow: false });
    } },
    { line: 8, area: [0, 1], head: ['結論、', '前払いは<u>店の明日</u>'], build(s) {
      s.piece(H.cover({ kicker: 'PREPAID SALONS', lines: ['前払いが', '店の明日を', '支えている'], note: 'TSR 2024 · MHLW 2001 · GUARANTEE 2025' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
    } },
  ],
});
