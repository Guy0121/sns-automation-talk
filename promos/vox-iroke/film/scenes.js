/* vox-iroke, desk edition. Plan: promos/vox-iroke/PLAN.md. Theme: what "sex appeal" really is.
   Sources: E. H. Hess (1965) Scientific American "Attitude and pupil size" (men rated the photo with enlarged pupils as more attractive;
   pupils dilate with interest); Kellerman, Lewis & Laird (1989) J. Research in Personality "Looking and loving" (72 strangers, 2 min mutual
   gaze vs looking at hands / counting blinks -> more passionate love); Elliot & Niesta (2008) JPSP "Romantic red"; Lehmann, Elliot &
   Calin-Jageman (2018) meta-analysis (upward bias); Peperkoorn, Roberts & Pollet (2023) failed replications (N = 830); voice pitch
   reviews (Puts; Feinberg) — results not uniform. All figures are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const eye = (cx, cy, s, pr, id = '') => `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-110 0Q0 -78 110 0Q0 78 -110 0Z" fill="#FBF7EE" stroke="${H.INK}" stroke-width="5"/><circle r="46" fill="${H.TEAL}"/><circle ${id ? `id="${id}"` : ''} r="${pr}" fill="${H.INK}"/><circle cx="14" cy="-16" r="8" fill="#FBF7EE"/></g>`;
const head = (cx, cy, flip) => `<g transform="translate(${cx} ${cy}) scale(${flip ? -1 : 1} 1)"><circle r="70" fill="#EADBB8" stroke="${H.INK}" stroke-width="5"/><circle cx="34" cy="-10" r="7" fill="${H.INK}"/><path d="M60 20q14 6 0 14" fill="none" stroke="${H.INK}" stroke-width="4"/></g>`;
const wave = (y, cyc, c, id) => { let d = ''; for (let i = 0; i <= 200; i++) { const x = 80 + i * 3.8; d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (y + 46 * Math.sin(i / 200 * cyc * 2 * Math.PI)).toFixed(1); } return `<path id="${id}" d="${d}" fill="none" stroke="${c}" stroke-width="5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`; };

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['あの人には色気があって、自分にはない。\nでも、色気の正体は、\n顔でも体でもないかもしれません。',
    '1965年、心理学者のヘスは、\n同じ女性の写真を2枚用意し、\n片方だけ、瞳を大きく修正しました。',
    '男性たちは、瞳の大きいほうを、\nより魅力的だと評価しました。',
    '瞳は、興味のあるものを見ると、\n大きく開きます。つまり人は、\n相手の興味のサインに、惹かれていたのです。',
    '1989年の実験では、初対面の男女に、\n2分間、黙って見つめ合ってもらいました。',
    '相手の手を見ていた組に比べ、\n見つめ合った組は、相手への\n恋愛感情が高まったと答えました。',
    'では、赤い服は。赤を着ると魅力的に見える、\nという有名な研究は、まとめて調べ直すと、\n効果が水増しされていて、\n追試でも、うまく再現されませんでした。',
    '声はどうか。女性は低い男性の声を、\n男性は高い女性の声を、魅力的と\n評価しやすい、という研究が多くあります。',
    '色気とは、生まれつきの顔ではなく、\n相手に向けた興味が、目や声から、\n漏れ出したものなのかもしれません。'],
  foot: '出典：Hess (1965, Scientific American)、Kellerman ら (1989, J. Research in Personality)、Elliot & Niesta (2008, JPSP)、Lehmann ら (2018, メタ分析)、Peperkoorn ら (2023, 追試)、声の高さの研究（Puts、Feinberg ほか。結果は一様でない）<br>図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['色気の正体は、', '<u>顔</u>じゃない？'], build(s) {
      s.piece(H.print(PR('glass.jpg'), 940, 900, { caption: '写真　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.piece(H.sticky([['あの人にはあって', 30, 700], ['自分にはない', 46]], 430, 270, 'pink'), { x: 560, y: 1110, rot: 5, at: s.line(0, .8), mode: 'pop', w: 430 });
    } },
    { line: 1, area: [1, 0], head: ['瞳を大きくしただけで、', '<u>魅力的</u>に'], build(s) {
      s.piece(H.clipping({ id: 'hess', kicker: 'ECKHARD H. HESS · 1965', lines: ['Attitude and Pupil Size'], underline: [50, 520, 0], note: 'Scientific American', h: 230, size: 44 }), { x: 100, y: 450, rot: 1.2, at: s.line(1, .05), w: 880 });
      s.tape(80, 430, -10, s.line(1, .4));
      const W = 900, Hh = 500;
      const inner = `${H.mono(40, 54, 'SAME PHOTO · ONLY THE PUPILS', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${eye(240, 230, 1.3, 16)}${eye(660, 230, 1.3, 36)}${H.sans(240, 380, 'そのまま', { size: 32, anchor: 'middle' })}${H.sans(660, 380, '瞳だけ大きく', { size: 32, anchor: 'middle', color: H.RED })}
        <g id="pick" opacity="0"><ellipse cx="660" cy="230" rx="190" ry="120" fill="none" stroke="${H.RED}" stroke-width="6"/>${H.sans(660, 450, 'より魅力的', { size: 40, anchor: 'middle', color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 760, rot: -1, at: s.line(1, 2.6), w: W });
      s.show($('pick'), s.line(2, 1.0), { sfx: 'stamp' });
    } },
    { line: 3, area: [2, 0], head: ['瞳は、', '<u>興味</u>で開く'], build(s) {
      const W = 920, Hh = 640;
      const inner = `${H.mono(40, 54, 'PUPIL & INTEREST', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${eye(300, 320, 1.8, 14, 'pp')}
        <g id="obj" opacity="0"><path d="M700 260c-40-60-130-20-90 50l90 90l90-90c40-70-50-110-90-50z" fill="${H.RED}"/>${H.sans(700, 470, '興味のあるもの', { size: 32, anchor: 'middle', color: H.RED })}</g>
        <g id="ppl" opacity="0">${H.sans(300, 540, '瞳が、大きく開く', { size: 38, anchor: 'middle' })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 540, rot: 1, at: s.line(3, .05), w: W });
      s.tape(70, 522, -8, s.line(3, .4));
      const t0 = s.line(3, 1.6);
      s.show($('obj'), t0, { sfx: 'pin' }); s.show($('ppl'), t0 + 1.0);
      s.anim(t => { const k = Math.max(0, Math.min(1, (t - t0 - .3) / 1.0)), e = k * k * (3 - 2 * k); const p = document.getElementById('pp'); if (p) p.setAttribute('r', (14 + 26 * e).toFixed(1)); });
    } },
    { line: 4, area: [3, 0], head: ['初対面で、', '<u>2分</u>見つめ合う'], build(s) {
      s.piece(H.clipping({ id: 'kel', kicker: 'KELLERMAN · LEWIS · LAIRD · 1989', lines: ['Looking and Loving'], underline: [50, 440, 0], note: 'J. Research in Personality · 初対面の大学生72人', h: 230, size: 44 }), { x: 100, y: 450, rot: -1.2, at: s.line(4, .05), w: 880 });
      s.tape(870, 430, 12, s.line(4, .4));
      const W = 880, Hh = 440;
      const inner = `${H.mono(40, 50, 'MUTUAL GAZE', { size: 17, ls: 4 })}${H.sans(W - 40, 50, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${head(220, 230, false)}${head(660, 230, true)}<path id="gz" d="M300 220H580" stroke="${H.RED}" stroke-width="4" stroke-dasharray="10 8" opacity="0"/>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 760, rot: 1, at: s.line(4, 1.2), w: W });
      s.show($('gz'), s.line(4, 2.4), { sfx: 'pin' });
      s.piece(H.numeral({ label: '黙って見つめ合う', value: '0', unit: '分', note: '手を見る組などと比較', w: 420, h: 280, color: H.RED, id: 'g2' }), { x: 580, y: 1120, rot: 3, at: s.line(4, 3.2), w: 420 });
      s.count($('g2'), { from: 0, to: 2, at: s.line(4, 3.4), dur: .8 });
    } },
    { line: 5, area: [3, 1], head: ['見つめ合うと、', '<u>恋愛感情</u>が上がる'], build(s) {
      const W = 900, Hh = 440;
      const inner = `${H.mono(40, 54, 'FEELINGS OF PASSIONATE LOVE', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M300 100V360" stroke="${H.INK}" stroke-width="3"/>
        ${H.sans(280, 178, '手を見ていた組', { size: 30, anchor: 'end' })}<rect id="lv1" x="306" y="140" width="250" height="60" fill="${H.TEAL}"/>
        ${H.sans(280, 298, '見つめ合った組', { size: 30, anchor: 'end', color: H.RED })}<rect id="lv2" x="306" y="260" width="460" height="60" fill="${H.RED}"/>`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 600, rot: -1, at: s.line(5, .05), w: W });
      s.tape(80, 582, -8, s.line(5, .4));
      s.grow($('lv1'), s.line(5, 1.2), .5); s.grow($('lv2'), s.line(5, 3.2), .7);
    } },
    { line: 6, area: [2, 1], head: ['赤い服の効果は、', '<u>再現されず</u>'], build(s) {
      s.piece(H.clipping({ id: 'red', kicker: 'ELLIOT & NIESTA · 2008', lines: ['Romantic Red'], underline: [50, 380, 0], note: 'J. Personality and Social Psychology', h: 230, size: 46 }), { x: 100, y: 450, rot: 1.2, at: s.line(6, .05), w: 880 });
      s.piece(`<img src="${PR('scarf-sticker.png')}" width="300">`, { x: 80, y: 740, rot: -6, at: s.line(6, .8), w: 300 });
      const W = 600, Hh = 400;
      const inner = `${H.mono(30, 46, 'RED EFFECT', { size: 15, ls: 3 })}${H.sans(W - 30, 46, '模式図', { anchor: 'end', size: 18, weight: 500 })}
        <path d="M40 320H${W - 40}" stroke="${H.INK}" stroke-width="3"/>
        <rect id="r1" x="90" y="120" width="140" height="200" fill="${H.RED}" transform-origin="160 320"/>${H.sans(160, 360, '最初の研究', { size: 24, anchor: 'middle' })}
        <rect id="r2" x="370" y="290" width="140" height="30" fill="${H.TEAL}"/>${H.sans(440, 360, '事前登録の追試', { size: 24, anchor: 'middle' })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 400, y: 760, rot: -1.5, at: s.line(6, 2.4), w: W });
      s.piece(H.stamp('再現されず', H.RED, 80), { x: 470, y: 1180, rot: -6, at: s.line(6, 8.4), mode: 'pop', w: 460 });
    } },
    { line: 7, area: [1, 1], head: ['声は、低い男と', '<u>高い女</u>'], build(s) {
      const W = 920, Hh = 560;
      const inner = `${H.mono(40, 54, 'VOICE PITCH', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${wave(180, 4, H.TEAL, 'wl')}${H.sans(80, 270, '低い男性の声 → 女性が好みやすい', { size: 30, color: H.TEAL })}
        ${wave(380, 11, H.RED, 'wh')}${H.sans(80, 470, '高い女性の声 → 男性が好みやすい', { size: 30, color: H.RED })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 520, rot: 1, at: s.line(7, .05), w: W });
      s.tape(70, 502, -8, s.line(7, .4));
      s.draw($('wl'), s.line(7, 1.0), 1.0); s.draw($('wh'), s.line(7, 3.0), 1.0);
      s.piece(H.hand('ただし、結果は一様ではない', 40), { x: 150, y: 1140, rot: -3, at: s.line(7, 5.6), mode: 'write', dur: .7, shadow: false });
    } },
    { line: 8, area: [0, 1], head: ['結論、色気は', '<u>漏れ出す興味</u>'], build(s) {
      s.piece(H.cover({ kicker: 'SEX APPEAL', lines: ['色気は、', '漏れ出た', '興味。'], note: 'PUPILS · GAZE · VOICE · (NOT RED)' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
    } },
  ],
});
