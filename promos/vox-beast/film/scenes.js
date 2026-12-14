/* vox-beast, desk edition, beat style, NEXT-PLAN format + whisper hook. Plan: promos/vox-beast/PLAN.md.
   Sources: Walter et al. (2020) Psychological Science 31(4): 45 countries, 14,399 people; men weigh attractiveness and youth more,
   women weigh financial prospects more, robust across countries. Hunt, Eastwick & Finkel (2015) via Scientific American: the longer
   people know each other, the more attraction rests on the person rather than looks. Preference bars and the time chart are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const bo = u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['美女の隣に、冴えない男。\nでも逆は、なかなか見ない。\n気づいてましたよね。',
    '45の国の1万4千人に、\n恋人に求めるものを聞いた\n調査があります。',
    '男性は見た目と若さを重く見て、\n女性は稼ぐ力を重く見る。\nこの差は、どの国でも消えませんでした。',
    'だから、見た目で負けた男にも、\nお金や地位、性格という\n別の武器がある。',
    'でも、見た目で負けた女性の別の武器は、\n男性の採点に入りにくい。',
    'ところが研究では、長く知り合うほど、\n魅力は見た目より\n中身で決まっていきます。',
    'つまり答えは、男は見た目を、\n女は見た目以外を重く見るから。\nその差が、美女と野獣を生むのです。',
    'そして見た目で負けても、\n時間は味方になる。\nそれは、男も女も同じです。'],
  foot: '出典：Walter ら (2020, Psychological Science, 45か国・14,399人)、Buss (1989)、Hunt, Eastwick & Finkel (2015, Scientific American の紹介)<br>好みの棒と時間の図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['「美女と野獣」は', 'なぜ<u>逆</u>がいない？'], build(s) {
      s.punch('美女と野獣、\n逆は\nなぜいない？', 0, { style: 'hold', veil: .45, dur: 2.0, y: 1180, size: 135, rot: -2 });
      s.piece(H.print(PR('cups.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: -1.5, at: .05, w: 900 });
      s.tape(440, 410, -5, .3, 170);
      s.piece(H.sticky([['美女 ＋ 野獣', 54]], 420, 200, 'pink'), { x: 90, y: 1110, rot: -5, at: s.line(0, .8), mode: 'pop', w: 420 });
      s.piece(H.sticky([['美男 ＋ ？', 54]], 420, 200, 'blue'), { x: 560, y: 1130, rot: 5, at: s.line(0, 2.4), mode: 'pop', w: 420 });
    } },
    { line: 1, area: [1, 0], head: ['45か国、', '<u>1万4千人</u>に聞いた'], build(s) {
      const W = 920, Hh = 640; let dots = '';
      for (let i = 0; i < 45; i++) dots += `<circle id="d${i}" cx="${110 + (i % 9) * 88}" cy="${140 + Math.floor(i / 9) * 80}" r="26" fill="${H.TEAL}" opacity="0"/>`;
      const inner = `${H.mono(40, 54, '45 COUNTRIES · 14,399 PEOPLE', { size: 17, ls: 4 })}${dots}
        <g id="nl" opacity="0">${H.sans(W / 2, 580, '恋人に、何を求める？', { size: 48, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: -1, at: s.line(1, .05), w: W });
      for (let i = 0; i < 45; i++) s.show($('d' + i), s.line(1, .4) + Math.floor(i / 9) * .163, { sfx: i % 9 ? false : 'pop', d: .06 });
      s.show($('nl'), s.line(1, 2.4), { sfx: 'thud' });
    } },
    { line: 2, area: [2, 0], head: ['男は見た目、', '女は<u>稼ぐ力</u>'], build(s) {
      const W = 920, Hh = 760;
      const row = (y, lab, mw, fw, id) => `${H.sans(60, y + 45, lab, { size: 38, weight: 900 })}
        <rect id="${id}m" x="300" y="${y}" width="${mw}" height="50" fill="${H.TEAL}"/>${H.sans(310 + mw, y + 38, '男性', { size: 26, color: H.TEAL })}
        <rect id="${id}f" x="300" y="${y + 62}" width="${fw}" height="50" fill="${H.RED}"/>${H.sans(310 + fw, y + 100, '女性', { size: 26, color: H.RED })}`;
      const inner = `${H.mono(40, 54, 'WHAT MATTERS MORE', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M296 110V650" stroke="${H.INK}" stroke-width="3"/>
        ${row(140, '見た目・若さ', 480, 260, 'a')}${row(400, '稼ぐ力', 230, 480, 'b')}
        <g id="al" opacity="0">${H.sans(W / 2, 710, 'どの国でも、この差は消えなかった', { size: 36, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 460, rot: 1, at: s.line(2, .05), w: W });
      s.grow($('am'), s.line(2, .5), .65); s.grow($('af'), s.line(2, .8), .65);
      s.grow($('bf'), s.line(2, 2.4), .65); s.grow($('bm'), s.line(2, 2.7), .65);
      s.show($('al'), s.line(2, 4.6), { sfx: 'hit', gain: .5 });
      s.punch('どの国でも', s.line(2, 5.0), { y: 1340, size: 140 });
    } },
    { line: 3, area: [3, 0], head: ['見た目で負けた男の、', '<u>別の武器</u>'], build(s) {
      s.piece(`<img src="${PR('watch-sticker.png')}" width="360">`, { x: 90, y: 480, rot: -8, at: s.line(3, .1), w: 360 });
      [['お金', ''], ['地位', 'blue'], ['性格', 'pink']].forEach(([t, c], i) => s.piece(H.sticky([[t, 90]], 300, 220, c), { x: 480 + (i % 2) * 220 - (i === 2 ? 180 : 0), y: 520 + i * 250, rot: [-6, 5, -3][i], at: s.line(3, 1.6) + i * .326, mode: 'pop', w: 300 }));
    } },
    { line: 4, area: [3, 1], head: ['女性の別の武器は、', '<u>採点に入りにくい</u>'], build(s) {
      const W = 920, Hh = 640;
      const inner = `${H.mono(40, 54, "MEN'S SCORE CARD", { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(60, 190, '見た目', { size: 40, weight: 900 })}<rect id="m1" x="260" y="145" width="600" height="64" fill="${H.TEAL}"/>
        ${H.sans(60, 330, '稼ぐ力', { size: 40, weight: 900, color: '#999' })}<rect id="m2" x="260" y="285" width="200" height="64" fill="#D9D2C3"/>
        ${H.sans(60, 470, '性格', { size: 40, weight: 900, color: '#999' })}<rect id="m3" x="260" y="425" width="240" height="64" fill="#D9D2C3"/>
        <g id="ml" opacity="0">${H.sans(W / 2, 590, '見た目の点が、大きく効く', { size: 38, anchor: 'middle', weight: 900, color: H.TEAL })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: -1, at: s.line(4, .05), w: W });
      s.grow($('m1'), s.line(4, .5), 1.3); s.grow($('m2'), s.line(4, 1.9), .33); s.grow($('m3'), s.line(4, 2.2), .33); s.show($('ml'), s.line(4, 3.0));
    } },
    { line: 5, area: [2, 1], head: ['長く知り合うほど、', '<u>中身</u>で決まる'], build(s) {
      const W = 920, Hh = 700, X = t => 140 + t * 7.2, Y = v => 560 - v * 4.2;
      const inner = `${H.mono(40, 54, 'WHAT ATTRACTION RESTS ON · OVER TIME', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M140 560H${W - 60}M140 560V110" stroke="${H.INK}" stroke-width="3"/>${H.sans(140, 610, '出会い', { size: 28 })}${H.sans(W - 60, 610, '長い付き合い', { size: 28, anchor: 'end' })}
        <path id="lk" d="M${X(0)} ${Y(90)}C${X(40)} ${Y(80)} ${X(70)} ${Y(30)} ${X(100)} ${Y(20)}" fill="none" stroke="${H.TEAL}" stroke-width="10" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
        <path id="in" d="M${X(0)} ${Y(15)}C${X(30)} ${Y(25)} ${X(60)} ${Y(75)} ${X(100)} ${Y(92)}" fill="none" stroke="${H.RED}" stroke-width="10" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
        <g id="l1" opacity="0">${H.sans(X(4), Y(90) - 20, '見た目', { size: 34, weight: 900, color: H.TEAL })}</g><g id="l2" opacity="0">${H.sans(X(100), Y(92) - 20, '中身', { size: 34, weight: 900, color: H.RED, anchor: 'end' })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: 1, at: s.line(5, .05), w: W });
      s.show($('l1'), s.line(5, .5)); s.draw($('lk'), s.line(5, 1.6), 1.3, { sfx: 'swish' }); s.draw($('in'), s.line(5, 2.0), 1.3); s.show($('l2'), s.line(5, 3.3), { sfx: 'thud' });
    } },
    { line: 6, area: [1, 1], head: ['答えは、', '見る所が<u>違う</u>から'], build(s) {
      const W = 880, Hh = 640;
      const inner = `${H.mono(40, 54, 'THE ANSWER', { size: 17, ls: 4 })}
        <g id="a1" opacity="0">${H.sans(W / 2, 200, '男は 見た目', { size: 64, anchor: 'middle', weight: 900, color: H.TEAL })}${H.sans(W / 2, 300, '女は 見た目以外', { size: 64, anchor: 'middle', weight: 900, color: H.RED })}</g>
        <g id="a2" opacity="0">${H.rule(80, W - 80, 380)}${H.sans(W / 2, 470, 'その差が生む', { size: 40, anchor: 'middle' })}${H.sans(W / 2, 560, '美女と野獣', { size: 72, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 500, rot: -1, at: s.line(6, .05), w: W });
      s.show($('a1'), s.line(6, .6), { sfx: 'hit', gain: .7 }); s.show($('a2'), s.line(6, 3.2));
      s.punch('見る所が違う', s.line(6, 1.8), { y: 1330, size: 130, color: H.RED });
    } },
    { line: 7, area: [0, 1], head: ['見た目で負けても、', '<u>時間</u>は味方'], build(s) {
      s.piece(H.print(PR('cups.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: 1.5, at: s.line(7, .05), w: 900 });
      s.piece(H.sticky([['時間は', 36, 700], ['味方', 90]], 400, 270, ''), { x: 560, y: 1100, rot: 5, at: s.line(7, 1.4), mode: 'pop', w: 400 });
    } },
  ],
});
