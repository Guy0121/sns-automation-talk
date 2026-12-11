/* vox-voice, desk edition, beat style, cold open. Plan: promos/vox-voice/PLAN.md. Theme: why your recorded voice sounds awful to you.
   Sources: bone conduction carries low frequencies better, so your own voice sounds lower and fuller to you; a recording (air only) is
   close to what others hear (The Conversation 2021; Lifehacker Japan 2016). Holzman & Rousey (1966) J. Personality and Social Psychology
   4, 79-86 (discomfort on hearing own recorded voice). Hughes & Harrison (2013) Perception 42(9) 941-949: 80 people rated recorded voices,
   own voice included without being told; they rated their own voice more attractive than others rated it. Spectra and bars are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
/* a head in profile (facing right): skull outline, ear, mouth */
const head = (ox, oy, s = 1) => `<g transform="translate(${ox} ${oy}) scale(${s})">
  <path d="M60 330 C10 260 0 140 70 70 C140 0 280 10 330 90 C360 140 360 190 380 230 L410 290 L375 300 C380 330 380 350 360 360 C370 380 360 400 330 400 C320 440 290 450 240 440 L230 520 L90 520 L100 420 C80 390 70 360 60 330 Z" fill="#E9E1D0" stroke="${H.INK}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M150 230 C125 205 125 270 150 260" fill="none" stroke="${H.INK}" stroke-width="6" stroke-linecap="round"/><circle cx="160" cy="245" r="9" fill="${H.INK}"/>
  <path d="M352 352 L385 352" stroke="${H.INK}" stroke-width="6" stroke-linecap="round"/></g>`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [3, 3],
  outro: { after: .25, dur: 1.9, fit: .72 },
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['録音した自分の声、気持ち悪い。\nでも残念ながら、周りの人が\n毎日聞いているのは、そっちの声です。',
    '話すとき、あなたは自分の声を、\n二つの道で聞いています。\n空気を伝わる音と、\n頭の骨を伝わる音。',
    '骨は、低い音をよく伝えます。\nだから自分にだけ、\n声が低く、太く聞こえる。',
    '録音には、骨の道がありません。\n高くて細い、空気だけの声。\nそれが、他人の耳に届く声です。',
    '1966年の心理学の実験では、\n自分の録音を聞かされた人の多くが、\n強い居心地の悪さを見せました。',
    'でも、話には続きがあります。',
    '2013年、アメリカの研究で、\n80人に、いろいろな人の声を聞かせ、\n魅力を点数にしてもらいました。\n自分の声が混ざっていることは、\n知らせずに。',
    'すると、自分の声だと気づかないとき、\n人は自分の声に、\n他人がつけるより高い点を\nつけたのです。',
    '嫌いなのは、声そのものではなく、\n思っていた声との差。\n周りの人にとっては、それが、\nいつものあなたの声です。'],
  foot: '出典：The Conversation (2021)、ライフハッカー日本版 (2016)、Holzman & Rousey (1966, J. Personality and Social Psychology)、Hughes & Harrison (2013, Perception)<br>周波数と点数の図は模式図（80人は数）。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['録音した自分の声は、', 'なぜ<u>気持ち悪い</u>のか'], build(s) {
      s.punch('録音した\n自分の声、\nなぜキモい？', 0, { style: 'hold', veil: true, dur: 2.0, y: 900, size: 150, rot: -2 });
      s.piece(H.print(PR('phone.jpg'), 900, 820, { caption: '写真　AI生成イメージ' }), { x: 90, y: 440, rot: -1.5, at: .05, w: 900 });
      s.tape(440, 420, -5, .3, 170);
      s.piece(H.sticky([['周りが聞いてるのは', 30, 700], ['こっち', 84]], 380, 260, 'pink'), { x: 600, y: 1100, rot: 6, at: s.line(0, 4.4), mode: 'pop', w: 380 });
    } },
    { line: 1, area: [1, 0], head: ['自分の声は、', '<u>二つの道</u>で聞く'], build(s) {
      const W = 920, Hh = 760;
      const inner = `${H.mono(40, 54, 'TWO PATHS TO YOUR EAR', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${head(170, 140, 1.05)}
        <path id="air" d="M585 510 C680 560 700 250 560 230 C470 215 390 300 345 395" fill="none" stroke="${H.TEAL}" stroke-width="10" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
        <path id="bone" d="M560 505 C500 480 420 440 345 405" fill="none" stroke="${H.RED}" stroke-width="16" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
        <g id="la" opacity="0">${H.sans(700, 220, '空気の道', { size: 40, color: H.TEAL, weight: 900 })}</g>
        <g id="lb" opacity="0">${H.sans(600, 640, '骨の道', { size: 40, color: H.RED, weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 470, rot: -1, at: s.line(1, .05), w: W });
      s.draw($('air'), s.line(1, 2.6), 1.0, { sfx: 'swish' }); s.show($('la'), s.line(1, 2.9));
      s.draw($('bone'), s.line(1, 4.4), 1.0, { sfx: 'swish' }); s.show($('lb'), s.line(1, 4.7));
    } },
    { line: 2, area: [2, 0], head: ['骨は', '<u>低い音</u>をよく運ぶ'], build(s) {
      const W = 920, Hh = 800, n = 10, bw = 56, gx = 72, x0 = 140, base = 600;
      const air = [150, 170, 190, 200, 210, 205, 195, 180, 160, 140], bone = [190, 170, 140, 110, 80, 55, 35, 20, 12, 6];
      const inner = `${H.mono(40, 54, 'WHAT YOU HEAR · LOW → HIGH', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M120 ${base}H${W - 60}" stroke="${H.INK}" stroke-width="3"/>
        ${air.map((h, i) => `<rect id="fa${i}" x="${x0 + i * gx}" y="${base - h}" width="${bw}" height="${h}" fill="${H.TEAL}" style="transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0)"/>`).join('')}
        ${bone.map((h, i) => `<rect id="fb${i}" x="${x0 + i * gx}" y="${base - air[i] - h}" width="${bw}" height="${h}" fill="${H.RED}" style="transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0)"/>`).join('')}
        ${H.sans(x0, base + 50, '低い音', { size: 30 })}${H.sans(x0 + 9 * gx + bw, base + 50, '高い音', { size: 30, anchor: 'end' })}
        <g id="lg" opacity="0"><rect x="140" y="680" width="36" height="36" fill="${H.TEAL}"/>${H.sans(190, 710, '空気', { size: 30 })}<rect x="330" y="680" width="36" height="36" fill="${H.RED}"/>${H.sans(380, 710, '骨（低い音ほど多い）', { size: 30 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 450, rot: 1, at: s.line(2, .05), w: W });
      const q = .326, bo = u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
      const ta = s.line(2, .5), tb = s.line(2, 2.4);
      s.sfx('swish', ta); s.sfx('thud', ta + 2 * q); s.sfx('swish', tb); s.sfx('thud', tb + 2 * q); s.show($('lg'), tb + 3 * q);
      s.anim(t => { for (let i = 0; i < n; i++) {
        const a = document.getElementById('fa' + i), b = document.getElementById('fb' + i);
        if (a) a.style.transform = `scaleY(${bo(C((t - ta - i * .04) / (2 * q))).toFixed(4)})`;
        if (b) b.style.transform = `scaleY(${bo(C((t - tb - i * .04) / (2 * q))).toFixed(4)})`; } });
      s.punch('低く、太く', s.line(2, 3.6), { y: 1330, size: 130 });
    } },
    { line: 3, area: [2, 1], head: ['録音＝', '<u>他人の耳</u>の声'], build(s) {
      const W = 920, Hh = 800, n = 10, bw = 56, gx = 72, x0 = 140, base = 600;
      const air = [150, 170, 190, 200, 210, 205, 195, 180, 160, 140], bone = [190, 170, 140, 110, 80, 55, 35, 20, 12, 6];
      const inner = `${H.mono(40, 54, 'RECORDING = AIR ONLY', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M120 ${base}H${W - 60}" stroke="${H.INK}" stroke-width="3"/>
        ${air.map((h, i) => `<rect x="${x0 + i * gx}" y="${base - h}" width="${bw}" height="${h}" fill="${H.TEAL}"/>`).join('')}
        ${bone.map((h, i) => `<rect id="gb${i}" x="${x0 + i * gx}" y="${base - air[i] - h}" width="${bw}" height="${h}" fill="${H.RED}" style="transform-box:fill-box;transform-origin:50% 100%"/>`).join('')}
        <path id="cutl" d="M110 ${base - 215}H${W - 50}" stroke="${H.INK}" stroke-width="5" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
        ${H.sans(x0, base + 50, '低い音', { size: 30 })}${H.sans(x0 + 9 * gx + bw, base + 50, '高い音', { size: 30, anchor: 'end' })}
        <g id="lx" opacity="0">${H.sans(W / 2, 720, '骨の分が消える → 高くて細い声', { size: 38, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 450, rot: -1, at: s.line(3, .05), w: W });
      const tc = s.line(3, .9);
      s.draw($('cutl'), tc, .33, { sfx: 'swish' });
      for (let i = 0; i < n; i++) s.sfx('hit', tc + .33 + i * .0815, { gain: .25, raw: true });
      s.anim(t => { for (let i = 0; i < n; i++) { const b = document.getElementById('gb' + i); if (b) { const u = C((t - tc - .33 - i * .0815) / .16); b.style.transform = `translateY(${(-60 * EO(u)).toFixed(1)}px) scaleY(${(1 - u).toFixed(3)})`; b.style.opacity = (1 - u).toFixed(3); } } });
      s.show($('lx'), s.line(3, 2.6));
    } },
    { line: 4, area: [1, 1], head: ['1966年、', '自分の録音に<u>ぞっと</u>'], build(s) {
      s.piece(H.clipping({ id: 'hr', kicker: 'HOLZMAN & ROUSEY · 1966', lines: ['The Voice as a Percept'], underline: [50, 560, 0], note: 'J. Personality and Social Psychology 4, 79–86', h: 260, size: 50 }), { x: 100, y: 470, rot: -1.2, at: s.line(4, .05), w: 880 });
      s.draw($('hr-u'), s.line(4, .9), .4);
      s.piece(H.sticky([['自分の録音を', 34, 700], ['聞かされると', 34, 700], ['居心地が悪い', 54]], 520, 330, ''), { x: 280, y: 820, rot: 3, at: s.line(4, 2.6), mode: 'pop', w: 520 });
    } },
    { line: 5, area: [0, 1], head: ['でも、', '話には<u>続き</u>がある'], build(s) {
      s.piece(H.sticky([['でも', 140]], 480, 380, 'blue'), { x: 420, y: 560, rot: -4, at: s.line(5, .1), mode: 'pop', w: 480 });
      s.piece(`<img src="${PR('mic-sticker.png')}" width="240">`, { x: 130, y: 640, rot: -8, at: s.line(5, .1), w: 240 });
    } },
    { line: 6, area: [0, 2], head: ['80人に', '<u>知らせずに</u>採点'], build(s) {
      s.piece(H.clipping({ id: 'hh', kicker: 'HUGHES & HARRISON · 2013', lines: ['I Like My Voice Better'], underline: [50, 600, 0], note: 'Perception 42(9), 941–949', h: 240, size: 50 }), { x: 100, y: 420, rot: 1, at: s.line(6, .05), w: 880 });
      const W = 880, Hh = 610, cols = 10, rows = 8, gx = 78, gy = 58;
      let dots = '';
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) dots += `<circle id="d${r}_${c}" cx="${90 + c * gx}" cy="${100 + r * gy}" r="20" fill="${H.INK}" opacity="0"/>`;
      const inner = `${H.mono(40, 50, '80 LISTENERS', { size: 17, ls: 4 })}${dots}
        <g id="me" opacity="0"><circle cx="${90 + 6 * gx}" cy="${100 + 3 * gy}" r="30" fill="none" stroke="${H.RED}" stroke-width="6"/>${H.sans(W / 2, 580, '自分の声も混ぜてある（本人は知らない）', { size: 30, anchor: 'middle', color: H.RED, weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 690, rot: -1, at: s.line(6, 1.4), w: W });
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s.show($(`d${r}_${c}`), s.line(6, 2.0) + r * .163, { sfx: c ? false : 'pop', d: .08 });
      s.show($('me'), s.line(6, 6.6), { sfx: 'hit', gain: .6 });
    } },
    { line: 7, area: [1, 2], head: ['自分の声に、', '<u>高い点</u>をつけた'], build(s) {
      const W = 920, Hh = 640;
      const inner = `${H.mono(40, 54, 'ATTRACTIVENESS OF YOUR OWN VOICE', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M300 110V470" stroke="${H.INK}" stroke-width="3"/>
        ${H.sans(280, 200, '他人がつけた点', { size: 32, anchor: 'end' })}<rect id="so" x="306" y="150" width="330" height="80" fill="${H.TEAL}"/>
        ${H.sans(280, 360, '自分がつけた点', { size: 32, anchor: 'end', color: H.RED })}<rect id="sm" x="306" y="310" width="520" height="80" fill="${H.RED}"/>
        <g id="sn" opacity="0">${H.sans(W / 2, 560, '自分の声だと気づかないとき', { size: 36, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 520, rot: 1, at: s.line(7, .05), w: W });
      s.show($('sn'), s.line(7, .4));
      s.grow($('so'), s.line(7, 2.4), .65); s.grow($('sm'), s.line(7, 3.4), 1.3);
    } },
    { line: 8, area: [2, 2], head: ['嫌いなのは', '声ではなく<u>差</u>'], build(s) {
      s.piece(H.cover({ kicker: 'YOUR RECORDED VOICE', lines: ['嫌いなのは', '声じゃない', '思っていた', '声との差'], note: 'HOLZMAN & ROUSEY 1966 · HUGHES & HARRISON 2013' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
      s.punch('差', s.line(8, 2.6), { y: 1250, size: 260, color: H.RED });
    } },
  ],
});
