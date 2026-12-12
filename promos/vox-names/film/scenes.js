/* vox-names, desk edition, beat style, cold open. Plan: promos/vox-names/PLAN.md. Theme: why only people's names won't come back.
   Sources: McWeeny, Young, Hay & Ellis (1987) Br. J. Psychol. 78 (the same word, e.g. Baker, recalled better as an occupation than as
   a surname); Young, Hay & Ellis (1985) Br. J. Psychol. 76 (diary of 900+ everyday person-recognition failures: occupation without name was
   common, name without occupation almost never); A. S. Brown (1991) Psychol. Bull. 109 (tip-of-the-tongue about weekly, most often proper
   names); Brenner (1973) J. Verbal Learning and Verbal Behavior 12 (next-in-line effect). Bars and network are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const person = (x, y, c, id, s = 1) => `<g ${id ? `id="${id}"` : ''}><circle cx="${x}" cy="${y}" r="${22 * s}" fill="${c}"/><path d="M${x - 30 * s} ${y + 86 * s}Q${x - 30 * s} ${y + 30 * s} ${x} ${y + 30 * s}Q${x + 30 * s} ${y + 30 * s} ${x + 30 * s} ${y + 86 * s}Z" fill="${c}"/></g>`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [3, 3],
  outro: { after: .25, dur: 1.9, fit: .72 },
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['顔も、仕事も、話した内容も覚えている。\nなのに、名前だけ出てこない。\nそれ、あなたの記憶力が\n悪いわけではありません。',
    '1987年、イギリスの研究。\n同じ「ベイカー」という言葉でも、\n名字として覚えるより、\nパン屋という職業として覚えるほうが、\n思い出しやすかった。',
    'パン屋には、パンの匂い、早起き、\n白い帽子と、つながる記憶が\nたくさんある。名字のベイカーには、\n何もつながっていない。',
    '日常のど忘れ、900回以上を\n記録した研究では、職業は分かるのに\n名前が出ない失敗はたくさんあった。\nでも、名前だけ分かって職業が\n分からない失敗は、ほとんど無かったのです。',
    '喉まで出かかっているのに\n出てこない、舌先現象。\n週に一度ほど起き、\n一番多いのが、人の名前です。',
    'しかも、覚える瞬間から、\n邪魔が入っています。',
    '1973年の実験。輪になって\n順番に言葉を読み上げると、\n自分の番の直前に読まれた言葉ほど、\n覚えていなかった。',
    '自己紹介で、隣の人の名前が\n残らないのは、自分の番の準備で、\n頭がいっぱいだから、\nと考えられています。',
    '名前を忘れるのは、\n相手を軽く見ているからではない。\n名前は、意味のないラベルだから。\n覚えるなら、名前に意味を一つ、\nくっつけて。'],
  foot: '出典：McWeeny ら (1987)・Young, Hay & Ellis (1985)（British Journal of Psychology）、A. S. Brown (1991, Psychological Bulletin)、Brenner (1973)<br>棒とつながりの図は模式図（900回は数）。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['人の名前だけ、', 'なぜ<u>思い出せない</u>のか'], build(s) {
      s.punch('名前だけ、\nなぜ\n出てこない？', 0, { style: 'hold', veil: true, dur: 2.0, y: 900, size: 150, rot: -2 });
      const W = 880, Hh = 620, rows = [['顔', '○', H.TEAL], ['仕事', '○', H.TEAL], ['話した内容', '○', H.TEAL], ['名前', '×', H.RED]];
      const inner = `${H.mono(40, 54, 'WHAT YOU REMEMBER', { size: 17, ls: 4 })}
        ${rows.map(([a, b, c], i) => `<g id="r${i}" opacity="0">${H.sans(80, 170 + i * 120, a, { size: 54, weight: 900, color: i === 3 ? H.RED : H.INK })}${H.sans(W - 100, 175 + i * 120, b, { size: 80, anchor: 'middle', weight: 900, color: c })}</g>`).join('')}`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 470, rot: -1, at: .05, w: W });
      rows.forEach((_, i) => s.show($('r' + i), s.line(0, .6) + i * .652, { sfx: i === 3 ? 'hit' : 'pop', gain: i === 3 ? .6 : .45 }));
      s.piece(`<img src="${PR('tag-sticker.png')}" width="300">`, { x: 650, y: 1060, rot: 8, at: s.line(0, 4.4), w: 300 });
    } },
    { line: 1, area: [1, 0], head: ['名字の「ベイカー」より、', '<u>パン屋</u>のほうが残る'], build(s) {
      s.piece(H.clipping({ id: 'mc', kicker: 'McWEENY ET AL. · 1987', lines: ['Putting names to faces'], underline: [50, 560, 0], note: 'British Journal of Psychology 78', h: 240, size: 50 }), { x: 100, y: 430, rot: -1.2, at: s.line(1, .05), w: 880 });
      const W = 880, Hh = 520;
      const inner = `${H.mono(40, 50, 'SAME WORD · RECALLED AS', { size: 17, ls: 4 })}${H.sans(W - 40, 50, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(60, 120, '名字の Baker さん', { size: 32, weight: 900 })}<rect id="b1" x="60" y="140" width="300" height="60" fill="${H.INK}"/>
        ${H.sans(60, 270, '職業の baker（パン屋）', { size: 32, weight: 900, color: H.RED })}<rect id="b2" x="60" y="290" width="660" height="60" fill="${H.RED}"/>
        <g id="bl" opacity="0">${H.sans(W / 2, 440, '職業のほうが、思い出しやすい', { size: 36, anchor: 'middle', weight: 900, color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 720, rot: 1, at: s.line(1, 2.0), w: W });
      s.grow($('b1'), s.line(1, 3.0), .65); s.grow($('b2'), s.line(1, 4.4), 1.3); s.show($('bl'), s.line(1, 6.0));
      s.piece(`<img src="${PR('bread-sticker.png')}" width="300">`, { x: 680, y: 560, rot: 10, at: s.line(1, 4.4), w: 300 });
    } },
    { line: 2, area: [2, 0], head: ['職業は、記憶と', '<u>つながっている</u>'], build(s) {
      const W = 920, Hh = 860, cx = 300, cy = 360;
      const nodes = [['パンの匂い', 120, 170], ['早起き', 470, 150], ['白い帽子', 520, 380], ['小麦粉', 110, 560], ['朝の店', 420, 590]];
      const inner = `${H.mono(40, 54, 'ASSOCIATIONS', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${nodes.map(([t, x, y], i) => `<path id="ln${i}" d="M${cx} ${cy}L${x + 60} ${y - 12}" stroke="${H.RED}" stroke-width="5" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/><g id="nd${i}" opacity="0">${H.sans(x, y, t, { size: 34, weight: 700 })}</g>`).join('')}
        <circle cx="${cx}" cy="${cy}" r="76" fill="${H.RED}"/>${H.sans(cx, cy + 14, 'パン屋', { size: 40, anchor: 'middle', color: '#fff', weight: 900 })}
        <g id="lone" opacity="0"><circle cx="720" cy="720" r="76" fill="#D9D2C3" stroke="${H.INK}" stroke-width="4"/>${H.sans(720, 712, 'ベイカー', { size: 30, anchor: 'middle', weight: 900 })}${H.sans(720, 748, 'さん', { size: 26, anchor: 'middle' })}${H.sans(560, 830, '…つながりゼロ', { size: 34, weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 430, rot: -1, at: s.line(2, .05), w: W });
      nodes.forEach((_, i) => { s.draw($('ln' + i), s.line(2, .4) + i * .326, .33, { sfx: false }); s.show($('nd' + i), s.line(2, .4) + i * .326 + .326, { sfx: 'pop', gain: .4 }); });
      s.show($('lone'), s.line(2, 4.2), { sfx: 'thud' });
    } },
    { line: 3, area: [2, 1], head: ['名前は、', '<u>最後</u>に出てくる'], build(s) {
      const W = 920, Hh = 820;
      const inner = `${H.mono(40, 54, 'DIARY OF 900+ EVERYDAY FAILURES', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <g id="k1" opacity="0"><rect x="60" y="100" width="230" height="110" rx="12" fill="${H.TEAL}"/>${H.sans(175, 172, '顔', { size: 48, anchor: 'middle', color: '#fff', weight: 900 })}</g>
        <g id="k2" opacity="0"><path d="M300 155h50" stroke="${H.INK}" stroke-width="6"/><rect x="360" y="100" width="230" height="110" rx="12" fill="${H.TEAL}"/>${H.sans(475, 172, '職業', { size: 48, anchor: 'middle', color: '#fff', weight: 900 })}</g>
        <g id="k3" opacity="0"><path d="M600 155h50" stroke="${H.INK}" stroke-width="6"/><rect x="660" y="100" width="210" height="110" rx="12" fill="none" stroke="${H.RED}" stroke-width="6" stroke-dasharray="14 10"/>${H.sans(765, 172, '名前', { size: 48, anchor: 'middle', color: H.RED, weight: 900 })}</g>
        ${H.sans(60, 360, '職業は分かる、名前が出ない', { size: 34, weight: 900 })}<rect id="f1" x="60" y="390" width="780" height="80" fill="${H.RED}"/>
        ${H.sans(60, 570, '名前は分かる、職業が出ない', { size: 34, weight: 900 })}<rect id="f2" x="60" y="600" width="22" height="80" fill="${H.INK}"/>
        <g id="f2l" opacity="0">${H.sans(110, 655, 'ほぼ無い', { size: 40, weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 450, rot: 1, at: s.line(3, .05), w: W });
      s.show($('k1'), s.line(3, .4)); s.show($('k2'), s.line(3, .73)); s.show($('k3'), s.line(3, 1.06), { sfx: 'hit', gain: .5 });
      s.grow($('f1'), s.line(3, 3.0), 1.3); s.grow($('f2'), s.line(3, 6.6), .33); s.show($('f2l'), s.line(3, 7.0), { sfx: 'thud' });
    } },
    { line: 4, area: [1, 1], head: ['喉まで出かかる', '<u>舌先現象</u>'], build(s) {
      const W = 920, Hh = 640, days = ['月', '火', '水', '木', '金', '土', '日'];
      const inner = `${H.mono(40, 54, 'TIP OF THE TONGUE · ABOUT ONCE A WEEK', { size: 17, ls: 4 })}
        ${days.map((d, i) => `<g id="dy${i}" opacity="0"><rect x="${60 + i * 118}" y="120" width="106" height="150" rx="8" fill="#fff" stroke="${H.INK}" stroke-width="3"/>${H.sans(113 + i * 118, 170, d, { size: 34, anchor: 'middle' })}</g>`).join('')}
        <g id="mk" opacity="0"><circle cx="${113 + 3 * 118}" cy="225" r="34" fill="${H.RED}"/>${H.sans(113 + 3 * 118, 238, '!', { size: 40, anchor: 'middle', color: '#fff', weight: 900 })}</g>
        <g id="top" opacity="0">${H.sans(W / 2, 400, '一番多いのは', { size: 40, anchor: 'middle' })}${H.sans(W / 2, 520, '人の名前', { size: 96, anchor: 'middle', weight: 900, color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: -1, at: s.line(4, .05), w: W });
      days.forEach((_, i) => s.show($('dy' + i), s.line(4, 2.0) + i * .163, { sfx: i ? false : 'pop' }));
      s.show($('mk'), s.line(4, 3.3), { sfx: 'hit', gain: .5 }); s.show($('top'), s.line(4, 4.2));
    } },
    { line: 5, area: [0, 1], head: ['覚える瞬間から、', '<u>邪魔</u>が入る'], build(s) {
      s.piece(H.sticky([['覚える瞬間に', 36, 700], ['邪魔', 140]], 480, 380, 'blue'), { x: 300, y: 600, rot: -4, at: s.line(5, .1), mode: 'pop', w: 480 });
    } },
    { line: 6, area: [0, 2], head: ['自分の番の直前は、', '<u>覚えていない</u>'], build(s) {
      const W = 880, Hh = 860, cx = 440, cy = 440, R = 290, N = 8, me = 6;
      const pos = i => { const a = -Math.PI / 2 + i * 2 * Math.PI / N; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
      const inner = `${H.mono(40, 54, 'NEXT-IN-LINE · BRENNER 1973', { size: 17, ls: 4 })}
        ${[...Array(N)].map((_, i) => { const [x, y] = pos(i); return `${person(x, y - 50, i === me ? H.RED : H.INK)}<g id="hl${i}" opacity="0"><circle cx="${x}" cy="${y - 10}" r="70" fill="none" stroke="${H.TEAL}" stroke-width="6"/></g>`; }).join('')}
        ${(() => { const [x, y] = pos(me); return H.sans(x - 90, y + 20, 'あなた', { size: 34, anchor: 'end', color: H.RED, weight: 900 }); })()}
        <g id="bx" opacity="0">${(() => { const [x, y] = pos(me - 1); return `<path d="M${x - 50} ${y - 60}l100 100M${x + 50} ${y - 60}l-100 100" stroke="${H.RED}" stroke-width="12" stroke-linecap="round"/>${H.sans(x, y + 120, '覚えていない', { size: 34, anchor: 'middle', color: H.RED, weight: 900 })}`; })()}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 430, rot: 1, at: s.line(6, .05), w: W });
      for (let i = 0; i < N; i++) { const t = s.line(6, 1.0) + i * .326; s.show($('hl' + i), t, { sfx: 'pop', gain: .35 }); s.anim(tt => { const e = document.getElementById('hl' + i); if (e && tt > t + .326 && i !== me - 1) e.style.opacity = 0; }); }
      s.show($('bx'), s.line(6, 4.4), { sfx: 'hit', gain: .7 });
    } },
    { line: 7, area: [1, 2], head: ['自己紹介の名前は、', '<u>準備</u>でかき消える'], build(s) {
      s.piece(H.sticky([['隣の人', 34, 700], ['「田中です」', 56]], 440, 280, ''), { x: 90, y: 500, rot: -5, at: s.line(7, .1), mode: 'pop', w: 440 });
      s.piece(H.sticky([['あなたの頭の中', 30, 700], ['次、何言おう…', 48]], 460, 300, 'pink'), { x: 520, y: 760, rot: 5, at: s.line(7, 2.0), mode: 'pop', w: 460 });
      s.punch('頭いっぱい', s.line(7, 3.6), { y: 1250, size: 150 });
    } },
    { line: 8, area: [2, 2], head: ['名前は、', '<u>意味のない</u>ラベル'], build(s) {
      s.piece(H.cover({ kicker: 'NAMES', lines: ['名前は', '意味のない', 'ラベル'], note: 'McWEENY 1987 · YOUNG 1985 · BRENNER 1973' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
      s.piece(`<img src="${PR('tag-sticker.png')}" width="280">`, { x: 680, y: 1060, rot: -8, at: s.line(8, 3.0), w: 280 });
      s.punch('意味を\nくっつける', s.line(8, 5.6), { y: 1240, size: 130, color: H.RED });
    } },
  ],
});
