/* vox-bridge, desk edition, beat style, NEXT-PLAN format + whisper hook. Plan: promos/vox-bridge/PLAN.md.
   Sources: Dutton & Aron (1974) JPSP 30(4): Capilano suspension bridge vs a solid low bridge; a female interviewer gave her number;
   9 of 18 men called after the high bridge, 2 of 16 after the low one (bridges were self-selected; no effect with a male interviewer).
   White, Fishbein & Rutstein (1981) JPSP 41(1): aroused men liked an attractive woman more and an unattractive woman less.
   Bars and circles in scenes 4-5 are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['好きな人をお化け屋敷に誘えば、\n恋が生まれる。\nそう思っていませんか。',
    '揺れる高い吊り橋と、頑丈な低い橋。\n渡り終えた男性に、\n女性が電話番号を渡しました。',
    '後で電話してきたのは、揺れる橋で半分。\n頑丈な橋では、\n8人に1人だけでした。',
    '恐怖のドキドキを、\n恋のドキドキと\n取り違えたのです。',
    'でも別の実験では、ドキドキさせると、\n魅力的な相手はもっと好かれ、\nそうでない相手はもっと嫌われました。',
    'ドキドキは恋を作らない。\nもともとの印象を、\n大きくするだけなのです。',
    'つまり答えは、生まれることはある。\nでもそれは、相手がもともと\n魅力的に見えている時だけ。',
    'だから、お化け屋敷の前に、\nまず普通に好かれること。\n順番を間違えると、逆効果です。'],
  foot: '出典：Dutton & Aron (1974, JPSP：電話は18人中9人 対 16人中2人、橋は本人が選んだ)、White, Fishbein & Rutstein (1981, JPSP)<br>好き・嫌いの棒と円の図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['吊り橋で、', '恋は<u>生まれる</u>のか'], build(s) {
      s.punch('吊り橋で\n恋は\n生まれる？', 0, { style: 'hold', veil: .45, dur: 2.0, y: 1180, size: 145, rot: -2 });
      s.piece(H.print(PR('bridge.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: -1.5, at: .05, w: 900 });
      s.tape(440, 410, -5, .3, 170);
      s.piece(H.sticky([['お化け屋敷で', 40, 700], ['落とせる？', 64]], 460, 270, 'pink'), { x: 310, y: 1090, rot: -4, at: s.line(0, 2.2), mode: 'pop', w: 460 });
    } },
    { line: 1, area: [1, 0], head: ['揺れる吊り橋と、', '<u>頑丈な</u>橋'], build(s) {
      const W = 920, Hh = 720;
      const inner = `${H.mono(40, 54, 'TWO BRIDGES', { size: 17, ls: 4 })}
        <path d="M80 130V320M840 130V320" stroke="${H.INK}" stroke-width="6"/>
        <path id="b1" d="M80 140Q460 300 840 140" fill="none" stroke="${H.RED}" stroke-width="8" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
        ${H.sans(W / 2, 300, '揺れる・高い', { size: 44, anchor: 'middle', weight: 900, color: H.RED })}
        <path d="M80 540V600M840 540V600" stroke="${H.INK}" stroke-width="10"/>
        <path id="b2" d="M80 540H840" fill="none" stroke="${H.TEAL}" stroke-width="14" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
        ${H.sans(W / 2, 510, '頑丈・低い', { size: 44, anchor: 'middle', weight: 900, color: H.TEAL })}
        <g id="nm" opacity="0">${H.sans(W / 2, 670, '渡り終えたら、女性が電話番号を', { size: 38, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: -1, at: s.line(1, .05), w: W });
      s.draw($('b1'), s.line(1, .4), .8, { sfx: 'swish' }); s.draw($('b2'), s.line(1, 1.6), .6, { sfx: 'swish' });
      s.show($('nm'), s.line(1, 4.2), { sfx: 'thud' });
    } },
    { line: 2, area: [2, 0], head: ['電話してきたのは、', '揺れる橋で<u>半分</u>'], build(s) {
      const W = 920, Hh = 720; let p1 = '', p2 = '';
      for (let i = 0; i < 18; i++) p1 += `<circle class="c1" cx="${110 + (i % 9) * 80}" cy="${170 + Math.floor(i / 9) * 70}" r="26" fill="${i < 9 ? H.RED : '#D9D2C3'}" opacity="0"/>`;
      for (let i = 0; i < 16; i++) p2 += `<circle class="c2" cx="${110 + (i % 8) * 80}" cy="${450 + Math.floor(i / 8) * 70}" r="26" fill="${i < 2 ? H.TEAL : '#D9D2C3'}" opacity="0"/>`;
      const inner = `${H.mono(40, 54, 'WHO CALLED HER BACK', { size: 17, ls: 4 })}
        ${H.sans(60, 115, '揺れる橋　18人中9人', { size: 36, weight: 900, color: H.RED })}${p1}
        ${H.sans(60, 395, '頑丈な橋　16人中2人', { size: 36, weight: 900, color: H.TEAL })}${p2}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: 1, at: s.line(2, .05), w: W });
      [...document.querySelectorAll('.c1')].forEach((el, k) => s.show(el, s.line(2, 1.4) + Math.floor(k / 9) * .163, { sfx: k % 9 ? false : 'pop', d: .06 }));
      [...document.querySelectorAll('.c2')].forEach((el, k) => s.show(el, s.line(2, 3.4) + Math.floor(k / 8) * .163, { sfx: k % 8 ? false : 'pop', d: .06 }));
      s.punch('半分が電話', s.line(2, 2.6), { y: 1340, size: 150 });
    } },
    { line: 3, area: [3, 0], head: ['恐怖のドキドキを、', '恋と<u>取り違えた</u>'], build(s) {
      s.piece(`<img src="${PR('phone-sticker.png')}" width="360">`, { x: 340, y: 450, rot: -5, at: s.line(3, .1), w: 360 });
      s.piece(H.sticky([['恐怖の', 40, 700], ['ドキドキ', 70]], 380, 270, 'blue'), { x: 80, y: 900, rot: -5, at: s.line(3, .6), mode: 'pop', w: 380 });
      s.piece(H.sticky([['恋の', 40, 700], ['ドキドキ', 70]], 380, 270, 'pink'), { x: 560, y: 920, rot: 5, at: s.line(3, 1.6), mode: 'pop', w: 380 });
    } },
    { line: 4, area: [3, 1], head: ['ドキドキすると、', '好きも嫌いも<u>強くなる</u>'], build(s) {
      const W = 920, Hh = 760;
      const inner = `${H.mono(40, 54, 'AFTER AROUSAL', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M80 380H${W - 60}" stroke="${H.INK}" stroke-width="3"/>${H.sans(70, 200, '好き', { size: 30, anchor: 'end' })}${H.sans(70, 580, '嫌い', { size: 30, anchor: 'end' })}
        <rect id="u0" x="180" y="300" width="120" height="80" fill="#9AA8B0"/><rect id="u1" x="320" y="150" width="120" height="230" fill="${H.RED}"/>
        <rect id="d0" x="540" y="380" width="120" height="80" fill="#9AA8B0"/><rect id="d1" x="680" y="380" width="120" height="230" fill="${H.TEAL}"/>
        ${H.sans(310, 680, '魅力的な相手', { size: 36, anchor: 'middle', weight: 900 })}${H.sans(670, 680, 'そうでない相手', { size: 36, anchor: 'middle', weight: 900 })}
        ${H.sans(240, 290, 'ふつう', { size: 24, anchor: 'middle' })}${H.sans(380, 140, 'ドキドキ', { size: 24, anchor: 'middle', color: H.RED })}
        ${H.sans(600, 490, 'ふつう', { size: 24, anchor: 'middle' })}${H.sans(740, 640, 'ドキドキ', { size: 24, anchor: 'middle', color: H.TEAL })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 460, rot: 1, at: s.line(4, .05), w: W });
      const grow = (id, at, org) => { const el = $(id); el.style.transformBox = 'fill-box'; el.style.transformOrigin = org; s.sfx('swish', at, { gain: .5 }); s.anim(tt => { el.style.transform = `scaleY(${EO(C((tt - at) / .5)).toFixed(4)})`; }); };
      grow('u0', s.line(4, 2.0), '50% 100%'); grow('d0', s.line(4, 2.0), '50% 0%');
      grow('u1', s.line(4, 3.2), '50% 100%'); grow('d1', s.line(4, 5.0), '50% 0%');
    } },
    { line: 5, area: [2, 1], head: ['ドキドキは、', '印象を<u>大きくする</u>だけ'], build(s) {
      const W = 920, Hh = 640;
      const inner = `${H.mono(40, 54, 'AROUSAL = AMPLIFIER', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <circle cx="200" cy="300" r="50" fill="#F6D5D0"/>${H.sans(200, 315, '印象', { size: 30, anchor: 'middle', weight: 900 })}
        <path id="ar" d="M280 300H560" fill="none" stroke="${H.INK}" stroke-width="8" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
        ${H.sans(420, 270, 'ドキドキ', { size: 32, anchor: 'middle', weight: 900, color: H.RED })}
        <circle id="big" cx="720" cy="300" r="150" fill="#F6D5D0"/>${H.sans(720, 315, '印象', { size: 50, anchor: 'middle', weight: 900 })}
        ${H.sans(W / 2, 580, '恋を作るのではない', { size: 46, anchor: 'middle', weight: 900 })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: -1, at: s.line(5, .05), w: W });
      s.draw($('ar'), s.line(5, 1.6), .5, { sfx: 'swish' });
      const el = $('big'); el.style.transformBox = 'fill-box'; el.style.transformOrigin = '50% 50%';
      s.sfx('hit', s.line(5, 2.6), { gain: .6 }); s.anim(tt => { el.style.transform = `scale(${(.33 + .67 * EO(C((tt - s.line(5, 2.6)) / .5))).toFixed(4)})`; });
    } },
    { line: 6, area: [1, 1], head: ['答えは、生まれる。', 'でも<u>魅力的</u>な時だけ'], build(s) {
      const W = 880, Hh = 620;
      const inner = `${H.mono(40, 54, 'THE ANSWER', { size: 17, ls: 4 })}
        <g id="a1" opacity="0">${H.sans(W / 2, 200, '生まれることはある', { size: 62, anchor: 'middle', weight: 900 })}</g>
        <g id="a2" opacity="0">${H.rule(80, W - 80, 290)}${H.sans(W / 2, 390, '相手がもともと', { size: 44, anchor: 'middle' })}${H.sans(W / 2, 500, '魅力的に見える時だけ', { size: 64, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 500, rot: -1, at: s.line(6, .05), w: W });
      s.show($('a1'), s.line(6, 1.0), { sfx: 'hit', gain: .6 }); s.show($('a2'), s.line(6, 3.0), { sfx: 'thud' });
      s.punch('魅力的なら', s.line(6, 3.8), { y: 1340, size: 150, color: H.RED });
    } },
    { line: 7, area: [0, 1], head: ['お化け屋敷の前に、', 'まず<u>好かれる</u>'], build(s) {
      s.piece(H.print(PR('bridge.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: 1.5, at: s.line(7, .05), w: 900 });
      s.piece(H.sticky([['順番を', 40, 700], ['間違えない', 66]], 460, 280, ''), { x: 300, y: 1090, rot: 4, at: s.line(7, 3.4), mode: 'pop', w: 460 });
    } },
  ],
});
