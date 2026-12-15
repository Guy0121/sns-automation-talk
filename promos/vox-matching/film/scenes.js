/* vox-matching, desk edition, beat style, NEXT-PLAN format + whisper hook. Plan: promos/vox-matching/PLAN.md.
   Sources: Walster, Aronson, Abrahams & Rottman (1966) JPSP 4(5): 752 Minnesota freshmen randomly paired at a dance; wanting to see the
   date again depended on the date's looks, not on one's own. Feingold (1988) Psychological Bulletin 104(2): real couples are similar in
   looks. Taylor, Fiore, Mendelsohn & Cheshire (2011) PSPB 37(7): online daters contact more attractive people; popular people reply less.
   Horwitz, Balbona, Paulich & Keller (2023) Nature Human Behaviour 7: 199 studies, 22 traits; political values r = .58 the highest,
   personality the lowest (extraversion r = .08). Feingold (1988): couples' attractiveness r = .39. Answer-card bars use these; the rest is schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['あなたの恋人、正直、釣り合ってますか。\nそこには、\n残酷な仕組みがあります。',
    '新入生およそ750人を、くじで組ませて\nダンスパーティーをした\n実験があります。',
    'また会いたいかを決めたのは、\n相手の見た目だけ。\n自分の見た目は、関係なかった。',
    'なのに現実のカップルは、\n見た目が似ている。\nなぜでしょう。',
    'ネットの出会いでは、\n誰もが少し上の相手に声をかける。\nでも、上すぎると返事が来ない。',
    'だから釣り合いは、望んだ結果ではなく、\n返事をくれる相手と\n結ばれた結果なのです。',
    'つまり答えは、選ばれる範囲で釣り合う。\n一番そろうのは、\n見た目より価値観です。',
    'だから、性格まで同じ人を探さなくていい。\n夫婦でも、性格は\nほとんど似ていません。'],
  foot: '出典：Walster ら (1966, JPSP, 752人)、Feingold (1988, Psychological Bulletin)、Taylor ら (2011, PSPB)、Horwitz ら (2023, Nature Human Behaviour, 199研究)<br>答えの棒はカップルの似かたの相関（価値観・性格は Horwitz ら、見た目は Feingold）。そのほかの図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['人は、自分と', '<u>釣り合う</u>人を選ぶのか'], build(s) {
      s.punch('釣り合う人を\n選ぶのか？', 0, { style: 'hold', veil: .45, dur: 2.0, y: 1180, size: 140, rot: -2 });
      s.piece(H.print(PR('shoes.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: -1.5, at: .05, w: 900 });
      s.tape(440, 410, -5, .3, 170);
      s.piece(H.sticky([['正直', 40, 700], ['釣り合ってる？', 54]], 480, 260, 'pink'), { x: 300, y: 1090, rot: -4, at: s.line(0, 2.1), mode: 'pop', w: 480 });
    } },
    { line: 1, area: [1, 0], head: ['およそ750人を、', '<u>くじ</u>で組ませた'], build(s) {
      const W = 920, Hh = 700; let dots = '', ln = '';
      for (let i = 0; i < 32; i++) { const cx = 120 + (i % 8) * 97, cy = 150 + Math.floor(i / 8) * 90;
        dots += `<circle id="d${i}" cx="${cx}" cy="${cy}" r="26" fill="${i % 2 ? H.RED : H.TEAL}" opacity="0"/>`;
        if (i % 2 === 0) ln += `<path d="M${cx + 26} ${cy}H${cx + 71}" stroke="${H.INK}" stroke-width="5"/>`; }
      const inner = `${H.mono(40, 54, '752 FRESHMEN · RANDOM PAIRS · ONE DANCE', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${dots}<g id="ln" opacity="0">${ln}</g>
        <g id="nl" opacity="0">${H.sans(W / 2, 600, 'また会いたい？', { size: 56, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: -1, at: s.line(1, .05), w: W });
      for (let i = 0; i < 32; i++) s.show($('d' + i), s.line(1, .6) + Math.floor(i / 8) * .163, { sfx: i % 8 ? false : 'pop', d: .06 });
      s.show($('ln'), s.line(1, 2.0), { sfx: 'swish' }); s.show($('nl'), s.line(1, 3.0), { sfx: 'thud' });
    } },
    { line: 2, area: [2, 0], head: ['決めたのは、', '<u>相手</u>の見た目だけ'], build(s) {
      const W = 920, Hh = 640;
      const inner = `${H.mono(40, 54, 'WHAT DECIDED "SEE YOU AGAIN"', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(60, 215, '相手の見た目', { size: 40, weight: 900 })}<rect id="g1" x="350" y="170" width="500" height="64" fill="${H.TEAL}"/>
        ${H.sans(60, 375, '自分の見た目', { size: 40, weight: 900, color: '#999' })}<rect id="g2" x="350" y="330" width="24" height="64" fill="#D9D2C3"/>
        <g id="gl" opacity="0">${H.rule(80, W - 80, 470)}${H.sans(W / 2, 570, '釣り合いは、気にしない', { size: 54, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: 1, at: s.line(2, .05), w: W });
      s.grow($('g1'), s.line(2, 1.8), .8); s.grow($('g2'), s.line(2, 3.2), .3, { sfx: false });
      s.show($('gl'), s.line(2, 3.8), { sfx: 'thud' });
    } },
    { line: 3, area: [3, 0], head: ['なのに現実のカップルは、', '見た目が<u>似ている</u>'], build(s) {
      s.piece(`<img src="${PR('scale-sticker.png')}" width="460">`, { x: 300, y: 470, rot: -3, at: s.line(3, .1), w: 460 });
      s.piece(H.sticky([['なぜ？', 90]], 360, 240, 'pink'), { x: 340, y: 1000, rot: 4, at: s.line(3, 2.4), mode: 'pop', w: 360 });
    } },
    { line: 4, area: [3, 1], head: ['少し上には声をかけ、', '上すぎると<u>返事がない</u>'], build(s) {
      const W = 920, Hh = 760;
      const inner = `${H.mono(40, 54, 'ONLINE DATING · WHO YOU MESSAGE', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M150 680V120" stroke="${H.INK}" stroke-width="3"/>${H.sans(130, 130, '見た目', { size: 26, anchor: 'end' })}
        <circle cx="260" cy="560" r="40" fill="${H.TEAL}"/>${H.sans(260, 640, 'あなた', { size: 32, anchor: 'middle', weight: 900 })}
        <circle cx="560" cy="420" r="40" fill="${H.RED}"/>${H.sans(640, 430, '少し上', { size: 34, weight: 900 })}
        <circle cx="560" cy="180" r="40" fill="${H.RED}"/>${H.sans(640, 190, 'ずっと上', { size: 34, weight: 900 })}
        <path id="m1" d="M300 540L520 430" fill="none" stroke="${H.INK}" stroke-width="7" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
        <path id="m2" d="M290 520L525 200" fill="none" stroke="${H.INK}" stroke-width="7" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
        <g id="ok" opacity="0">${H.sans(790, 430, '◯ 返事', { size: 40, weight: 900, color: H.TEAL })}</g>
        <g id="ng" opacity="0">${H.sans(790, 190, '✕ 無視', { size: 40, weight: 900, color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 460, rot: 1, at: s.line(4, .05), w: W });
      s.draw($('m1'), s.line(4, 2.2), .5, { sfx: 'swish' }); s.draw($('m2'), s.line(4, 2.6), .5, { sfx: 'swish' });
      s.show($('ng'), s.line(4, 4.4), { sfx: 'hit', gain: .6 }); s.show($('ok'), s.line(4, 4.8), { sfx: 'pop' });
    } },
    { line: 5, area: [2, 1], head: ['釣り合いは、', '<u>返事</u>の結果'], build(s) {
      const W = 920, Hh = 700, step = (i, t) => `<g id="s${i}" opacity="0"><rect x="${110 + i * 0}" y="${110 + i * 140}" width="700" height="100" rx="50" fill="${['#D7E3EA', '#F3E6B8', '#F6D5D0', '#DDE8D5'][i]}"/>${H.sans(W / 2, 178 + i * 140, t, { size: 46, anchor: 'middle', weight: 900 })}</g>`;
      const inner = `${H.mono(40, 54, 'HOW COUPLES END UP MATCHED', { size: 17, ls: 4 })}
        ${step(0, '少し上に声をかける')}${step(1, '返事が来た人とだけ')}${step(2, '付き合う')}${step(3, '結果、釣り合っている')}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: -1, at: s.line(5, .05), w: W });
      [0, 1, 2, 3].forEach(i => s.show($('s' + i), s.line(5, 1.0 + i * .65), { sfx: 'pop' }));
      s.punch('返事の結果', s.line(5, 3.8), { y: 1340, size: 150 });
    } },
    { line: 6, area: [1, 1], head: ['答えは、選ばれる範囲で', '<u>釣り合う</u>'], build(s) {
      const W = 880, Hh = 700, row = (y, lab, r, id, col) => `${H.sans(60, y + 44, lab, { size: 38, weight: 900, color: col })}<rect id="${id}" x="300" y="${y}" width="${r * 900}" height="56" fill="${col}"/>${H.sans(300 + r * 900 + 14, y + 42, r.toFixed(2).slice(1), { size: 30, weight: 700, color: col })}`;
      const inner = `${H.mono(40, 54, 'HOW ALIKE COUPLES ARE · CORRELATION', { size: 17, ls: 4 })}
        <g id="a0" opacity="0">${H.sans(W / 2, 140, '選ばれる範囲で、釣り合う', { size: 50, anchor: 'middle', weight: 900 })}</g>
        ${row(230, '価値観', .58, 'r1', H.RED)}${row(350, '見た目', .39, 'r3', H.TEAL)}${row(470, '性格', .08, 'r4', '#999')}
        ${H.sans(W / 2, 650, '価値観＝政治や社会の考え方', { size: 26, anchor: 'middle' })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 480, rot: -1, at: s.line(6, .05), w: W });
      s.show($('a0'), s.line(6, 1.0), { sfx: 'hit', gain: .6 });
      s.grow($('r3'), s.line(6, 3.8), .5); s.grow($('r1'), s.line(6, 4.4), .6); s.grow($('r4'), s.line(6, 4.9), .3, { sfx: false });
      s.punch('価値観', s.line(6, 4.6), { y: 1350, size: 160, color: H.RED });
    } },
    { line: 7, area: [0, 1], head: ['性格は、', '<u>似てなくていい</u>'], build(s) {
      s.piece(H.print(PR('shoes.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: 1.5, at: s.line(7, .05), w: 900 });
      s.piece(H.sticky([['性格は', 40, 700], ['似てなくていい', 54]], 500, 280, ''), { x: 280, y: 1090, rot: 4, at: s.line(7, 1.6), mode: 'pop', w: 500 });
    } },
  ],
});
