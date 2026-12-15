/* vox-jealous, desk edition, beat style, NEXT-PLAN format + whisper hook. Plan: promos/vox-jealous/PLAN.md.
   Sources: Frederick & Fales (2016) Archives of Sexual Behavior 45: 63,894 adults; forced choice, 54% of heterosexual men and 35% of
   heterosexual women picked sexual infidelity as more upsetting. Buss, Larsen, Westen & Semmelroth (1992) Psychological Science 3(4):
   the original forced-choice studies and the evolutionary account (paternity uncertainty vs losing the partner's commitment).
   DeSteno et al. (2002) JPSP 83(5) and Harris (2003) PSPR 7(2): with separate ratings instead of a forced choice, both sexes are
   strongly upset by both and the sex difference is small or absent. Rating bars are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['恋人の浮気。\n体だけなら、許せますか。\n心だけなら、許せますか。',
    'アメリカで、6万人以上に、\nどちらの浮気がつらいかを\n選んでもらいました。',
    '体の浮気がつらいと選んだのは、\n男性の54%、\n女性の35%。',
    '女性は、心が離れるほうが\nつらい人が多い。\n男女で、許せない所がずれているのです。',
    '根っこには、男は自分の子か分からなくなる不安、\n女は相手を失う不安が\nあると言われます。',
    'ところが、一つを選ばせず、\nそれぞれのつらさを点数にすると、\n男女とも両方に深く傷つく。',
    'つまり答えは、男は体、女は心に傾く。\nでもそれは傾きで、\nどちらも許せないのが本音です。',
    'だから、体だけ、心だけという言い訳は、\nどちらにも通じません。'],
  foot: '出典：Frederick & Fales (2016, Archives of Sexual Behavior, 63,894人・2択)、Buss ら (1992, Psychological Science)、DeSteno ら (2002, JPSP)、Harris (2003, PSPR)<br>帯の内訳と点数の棒は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['浮気で許せないのは、', '男女で<u>違う</u>のか'], build(s) {
      s.punch('浮気で\n許せないのは\n男女で違う？', 0, { style: 'hold', veil: .45, dur: 2.0, y: 1180, size: 135, rot: -2 });
      s.piece(H.print(PR('phone.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: -1.5, at: .05, w: 900 });
      s.tape(440, 410, -5, .3, 170);
      s.piece(H.sticky([['体だけ', 70]], 380, 210, 'blue'), { x: 110, y: 1110, rot: -5, at: s.line(0, 2.0), mode: 'pop', w: 380 });
      s.piece(H.sticky([['心だけ', 70]], 380, 210, 'pink'), { x: 580, y: 1130, rot: 5, at: s.line(0, 3.6), mode: 'pop', w: 380 });
    } },
    { line: 1, area: [1, 0], head: ['6万人以上に、', 'どっちが<u>つらい</u>？'], build(s) {
      const W = 920, Hh = 700;
      const inner = `${H.mono(40, 54, '63,894 PEOPLE · PICK ONE', { size: 17, ls: 4 })}
        <g id="nn" opacity="0">${H.sans(W / 2, 220, '6万人以上', { size: 120, anchor: 'middle', weight: 900, color: H.TEAL })}</g>
        <g id="o1" opacity="0"><rect x="70" y="330" width="360" height="200" rx="18" fill="#D7E3EA"/>${H.sans(250, 450, '体の浮気', { size: 56, anchor: 'middle', weight: 900 })}</g>
        ${H.sans(W / 2, 450, 'or', { size: 40, anchor: 'middle', weight: 500 })}
        <g id="o2" opacity="0"><rect x="490" y="330" width="360" height="200" rx="18" fill="#F6D5D0"/>${H.sans(670, 450, '心の浮気', { size: 56, anchor: 'middle', weight: 900 })}</g>
        <g id="q" opacity="0">${H.sans(W / 2, 640, 'どちらか一つを選んで', { size: 44, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: -1, at: s.line(1, .05), w: W });
      s.show($('nn'), s.line(1, .8), { sfx: 'hit', gain: .6 }); s.show($('o1'), s.line(1, 2.2), { sfx: 'pop' }); s.show($('o2'), s.line(1, 2.6), { sfx: 'pop' });
      s.show($('q'), s.line(1, 3.4));
    } },
    { line: 2, area: [2, 0], head: ['体の浮気がつらい、', '男性<u>54%</u>'], build(s) {
      const W = 920, Hh = 640;
      const inner = `${H.mono(40, 54, 'MORE UPSET BY SEXUAL INFIDELITY', { size: 17, ls: 4 })}
        ${H.sans(60, 225, '男性', { size: 48, weight: 900, color: H.TEAL })}<rect x="200" y="175" width="640" height="76" fill="none" stroke="${H.INK}" stroke-width="3"/><rect id="m" x="200" y="175" width="${640 * .54}" height="76" fill="${H.TEAL}"/>
        <text id="mt" x="${200 + 640 * .54 + 20}" y="232" font-family="Noto Sans JP" font-weight="900" font-size="54" fill="${H.TEAL}">0%</text>
        ${H.sans(60, 425, '女性', { size: 48, weight: 900, color: H.RED })}<rect x="200" y="375" width="640" height="76" fill="none" stroke="${H.INK}" stroke-width="3"/><rect id="f" x="200" y="375" width="${640 * .35}" height="76" fill="${H.RED}"/>
        <text id="ft" x="${200 + 640 * .35 + 20}" y="432" font-family="Noto Sans JP" font-weight="900" font-size="54" fill="${H.RED}">0%</text>
        ${H.sans(W / 2, 570, '2択で「体の浮気のほうがつらい」', { size: 36, anchor: 'middle', weight: 700 })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: 1, at: s.line(2, .05), w: W });
      s.grow($('m'), s.line(2, 1.6), .8); s.count($('mt'), { to: 54, at: s.line(2, 1.6), dur: 1.3, suffix: '%' });
      s.grow($('f'), s.line(2, 3.0), .8); s.count($('ft'), { to: 35, at: s.line(2, 3.0), dur: 1.3, suffix: '%' });
    } },
    { line: 3, area: [3, 0], head: ['女性は、', '<u>心</u>が離れるほうがつらい'], build(s) {
      const W = 920, Hh = 660;
      const seg = (y, who, body, col) => `${H.sans(60, y + 60, who, { size: 44, weight: 900, color: col })}
        <rect id="${who === '男性' ? 'sb1' : 'sb2'}" x="200" y="${y}" width="${640 * body}" height="90" fill="#D7E3EA"/>${H.sans(200 + 640 * body / 2, y + 60, '体', { size: 40, anchor: 'middle', weight: 900 })}
        <rect id="${who === '男性' ? 'sh1' : 'sh2'}" x="${200 + 640 * body}" y="${y}" width="${640 * (1 - body)}" height="90" fill="#F6D5D0"/>${H.sans(200 + 640 * body + 640 * (1 - body) / 2, y + 60, '心', { size: 40, anchor: 'middle', weight: 900 })}`;
      const inner = `${H.mono(40, 54, 'WHICH HURTS MORE', { size: 17, ls: 4 })}
        ${seg(140, '男性', .54, H.TEAL)}${seg(320, '女性', .35, H.RED)}
        <g id="zl" opacity="0">${H.sans(W / 2, 560, '許せない所が、ずれている', { size: 48, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: -1, at: s.line(3, .05), w: W });
      s.show($('zl'), s.line(3, 3.0), { sfx: 'thud' });
    } },
    { line: 4, area: [3, 1], head: ['研究者の説明では、', '根っこに<u>不安</u>'], build(s) {
      s.piece(`<img src="${PR('heart-sticker.png')}" width="360">`, { x: 340, y: 460, rot: -4, at: s.line(4, .1), w: 360 });
      s.piece(H.sticky([['男は', 40, 700], ['自分の子か', 52], ['分からない', 52]], 420, 330, 'blue'), { x: 90, y: 860, rot: -5, at: s.line(4, 1.2), mode: 'pop', w: 420 });
      s.piece(H.sticky([['女は', 40, 700], ['相手を', 52], ['失う', 70]], 400, 330, 'pink'), { x: 560, y: 880, rot: 5, at: s.line(4, 3.2), mode: 'pop', w: 400 });
    } },
    { line: 5, area: [2, 1], head: ['点数にすると、', '男女とも<u>両方</u>に傷つく'], build(s) {
      const W = 920, Hh = 740, Y = v => 600 - v * 46;
      const bar = (x, v, col, id) => `<rect id="${id}" x="${x}" y="${Y(v)}" width="120" height="${600 - Y(v)}" fill="${col}"/>`;
      const inner = `${H.mono(40, 54, 'HOW MUCH IT HURTS · RATED SEPARATELY', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M80 600H${W - 60}" stroke="${H.INK}" stroke-width="3"/>
        ${bar(120, 9.2, '#7FA3B8', 'p1')}${bar(260, 8.6, '#E3A79F', 'p2')}${bar(520, 9.0, '#7FA3B8', 'p3')}${bar(660, 8.9, '#E3A79F', 'p4')}
        ${H.sans(250, 660, '男性', { size: 40, anchor: 'middle', weight: 900, color: H.TEAL })}${H.sans(650, 660, '女性', { size: 40, anchor: 'middle', weight: 900, color: H.RED })}
        ${H.sans(180, 710, '体', { size: 28, anchor: 'middle' })}${H.sans(320, 710, '心', { size: 28, anchor: 'middle' })}${H.sans(580, 710, '体', { size: 28, anchor: 'middle' })}${H.sans(720, 710, '心', { size: 28, anchor: 'middle' })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 470, rot: 1, at: s.line(5, .05), w: W });
      ['p1', 'p2', 'p3', 'p4'].forEach((id, k) => { const el = $(id); el.style.transformBox = 'fill-box'; el.style.transformOrigin = '50% 100%'; const t0 = s.line(5, 2.4) + k * .163;
        s.anim(tt => { el.style.transform = `scaleY(${EO(C((tt - t0) / .5)).toFixed(4)})`; }); });
      s.sfx('swish', s.line(5, 2.4));
      s.punch('両方つらい', s.line(5, 4.0), { y: 1340, size: 150 });
    } },
    { line: 6, area: [1, 1], head: ['答えは、傾きはある。', 'でも<u>どちらも</u>許せない'], build(s) {
      const W = 880, Hh = 660;
      const inner = `${H.mono(40, 54, 'THE ANSWER', { size: 17, ls: 4 })}
        <g id="a1" opacity="0">${H.sans(W / 2, 190, '男は 体　女は 心', { size: 64, anchor: 'middle', weight: 900 })}${H.sans(W / 2, 260, 'に、少し傾く', { size: 40, anchor: 'middle' })}</g>
        <g id="a2" opacity="0">${H.rule(80, W - 80, 340)}${H.sans(W / 2, 470, 'どちらも許せない', { size: 80, anchor: 'middle', weight: 900 })}${H.sans(W / 2, 560, 'それが本音', { size: 44, anchor: 'middle' })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 500, rot: -1, at: s.line(6, .05), w: W });
      s.show($('a1'), s.line(6, 1.0), { sfx: 'hit', gain: .6 }); s.show($('a2'), s.line(6, 3.6), { sfx: 'thud' });
      s.punch('どちらも', s.line(6, 3.9), { y: 1340, size: 160, color: H.RED });
    } },
    { line: 7, area: [0, 1], head: ['体だけ、心だけ、は', '<u>言い訳</u>にならない'], build(s) {
      s.piece(H.print(PR('phone.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: 1.5, at: s.line(7, .05), w: 900 });
      s.piece(H.sticky([['言い訳は', 40, 700], ['通じない', 76]], 460, 280, ''), { x: 300, y: 1090, rot: 4, at: s.line(7, 2.4), mode: 'pop', w: 460 });
    } },
  ],
});
