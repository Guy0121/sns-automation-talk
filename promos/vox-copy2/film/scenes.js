/* vox-copy2 = beat-style remake of vox-copy (owner request 2026-12-10: rap / hip-hop tempo, sound-synced motion, kinetic text). Plan: promos/vox-copy/PLAN.md. Theme: why an ad line plays in your head for decades.
   Sources: Takemoto Piano press release (@Press 2024 / AdverTimes: the Zaitsu Ichiro CM started in Kansai in 1997 and aired 20+ years
   until Aug 2023); earworms experienced by over 90 % (nazology / karapaia summaries), D. Levitin on simple melodies and a short fragment
   looping (Lifehacker); McGlone & Tofighbakhsh (2000) Psychological Science "Birds of a feather flock conjointly (?)" (rhyming versions
   judged more accurate; "woes unite foes" vs "woes unite enemies"); Harvard Health (suppressing can backfire); University of Reading
   chewing-gum study (fewer thoughts of the song). Figures are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const arr = (x0, y0, x1, y1, c = H.INK) => { const a = Math.atan2(y1 - y0, x1 - x0), h = 16;
  return `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M${x1} ${y1}L${(x1 - h * Math.cos(a - .45)).toFixed(1)} ${(y1 - h * Math.sin(a - .45)).toFixed(1)}M${x1} ${y1}L${(x1 - h * Math.cos(a + .45)).toFixed(1)} ${(y1 - h * Math.sin(a + .45)).toFixed(1)}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`; };
const person = (x, y, c, note, id) => `<g ${id ? `id="${id}" opacity="0"` : ''}><circle cx="${x}" cy="${y}" r="22" fill="${c}"/><path d="M${x - 30} ${y + 90}Q${x - 30} ${y + 30} ${x} ${y + 30}Q${x + 30} ${y + 30} ${x + 30} ${y + 90}Z" fill="${c}"/>${note ? `<path d="M${x + 8} ${y - 70}v-28l18 -6v28" fill="none" stroke="${H.RED}" stroke-width="4"/><circle cx="${x + 3}" cy="${y - 70}" r="7" fill="${H.RED}"/><circle cx="${x + 21}" cy="${y - 76}" r="7" fill="${H.RED}"/>` : ''}</g>`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  style: 'beat',
  bpm: 92,
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['「ピアノ売ってちょーだい」。\n聞きたくもないのに、\n頭の中で、勝手に流れる。\nそれは、脳の故障ではありません。',
    'このCMは、1997年に関西で始まり、\n2023年まで、\n20年以上流れ続けました。',
    '頭から離れない曲は、\nイヤーワームと呼ばれ、\n9割以上の人が経験するとされます。',
    '残りやすいのは、単純で短いフレーズ。\n脳は、そのほんの一部分を、\nループ再生してしまうと考えられています。',
    'しかも、言葉は、韻を踏むだけで、\n正しく聞こえる。2000年の実験では、\n同じ意味でも、韻を踏んだほうが、\n正確だと判断されました。',
    'だから、残るコピーは、\n短く、リズムがあって、声に出したくなる。\n覚えやすさは、信じやすさにもなるのです。',
    'では、止めたいときは。\n無理に忘れようとすると、\nかえって逆効果だと言われます。',
    'イギリスの大学の実験では、ガムをかむと、\nその曲を思い出す回数が減りました。\n口を動かすと、頭の中で\n歌いにくくなるからだと考えられています。',
    'あなたの頭に住みついた言葉は、\nあなたが弱いからではない。作り手が、\n脳の仕組みを、よく知っていたからなのです。'],
  foot: '出典：タケモトピアノ（@Press・AdverTimes 2024）、McGlone & Tofighbakhsh (2000, Psychological Science)、英レディング大学（ガムの実験）、Harvard Health、D. Levitin の解説<br>図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['あの言葉は、なぜ', '<u>頭から消えない</u>？'], build(s) {
      s.punch('勝手に\n流れる', s.line(0, 2.0), { y: 1180, size: 130 }); s.punch('故障じゃない', s.line(0, 4.6), { y: 1180, size: 120, cls: 'ink' });
      s.piece(H.print(PR('piano.jpg'), 940, 900, { caption: '写真　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.piece(H.sticky([['ピアノ', 46, 700], ['売ってちょーだい', 40]], 460, 280, 'pink'), { x: 520, y: 1100, rot: 5, at: s.line(0, .3), mode: 'pop', w: 460 });
    } },
    { line: 1, area: [1, 0], head: ['同じ言葉を、', '<u>20年以上</u>'], build(s) {
      s.punch('20年以上', s.line(1, 4.2), { y: 1180, size: 170 });
      const W = 920, Hh = 440, x0 = 90, x1 = 830, yr = y => x0 + (y - 1995) / 30 * (x1 - x0);
      const ticks = [1995, 2000, 2005, 2010, 2015, 2020, 2025].map(y => `<path d="M${yr(y)} 300v14" stroke="${H.INK}" stroke-width="2"/>${H.mono(yr(y), 340, String(y), { size: 16, anchor: 'middle' })}`).join('');
      const inner = `${H.mono(40, 54, 'ON AIR', { size: 17, ls: 4 })}
        <path d="M${x0} 300H${x1}" stroke="${H.INK}" stroke-width="3"/>${ticks}
        <rect id="band" x="${yr(1997)}" y="200" width="0" height="80" fill="${H.RED}" opacity=".85"/>
        ${H.sans(yr(1997), 180, '1997 関西で開始', { size: 26 })}<g id="end" opacity="0">${H.sans(yr(2023.7), 180, '2023 終了', { size: 26, anchor: 'end' })}</g>
        <g id="yrs" opacity="0">${H.sans((yr(1997) + yr(2023.7)) / 2, 255, '20年以上、同じ言葉', { size: 36, anchor: 'middle', color: '#EFE8D8' })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 600, rot: -1, at: s.line(1, .05), w: W });
      s.tape(70, 582, -8, s.line(1, .4));
      const t0 = s.line(1, 1.0), wmax = yr(2023.7) - yr(1997);
      s.anim(t => { const k = Math.max(0, Math.min(1, (t - t0) / 2.6)); const b = document.getElementById('band'); if (b) b.setAttribute('width', (wmax * k).toFixed(1)); });
      s.show($('end'), t0 + 2.6, { sfx: 'pin' }); s.show($('yrs'), t0 + 3.0);
    } },
    { line: 2, area: [2, 0], head: ['頭の中のループは、', '<u>9割以上</u>が経験'], build(s) {
      s.punch('9割以上', s.line(2, 3.0), { y: 1240, size: 170 });
      const W = 920, Hh = 520;
      const ps = Array.from({ length: 10 }, (_, i) => person(90 + i * 82, 250, i < 9 ? H.RED : '#B9B2A2', i < 9, 'p' + i)).join('');
      const inner = `${H.mono(40, 54, 'EARWORMS', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '10人に置き換えた図', { anchor: 'end', size: 20, weight: 500 })}${ps}
        <g id="p9t" opacity="0">${H.sans(W / 2, 440, '10人のうち9人以上（とされる）', { size: 36, anchor: 'middle', color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 560, rot: 1, at: s.line(2, .05), w: W });
      s.tape(70, 542, -8, s.line(2, .4));
      for (let i = 0; i < 10; i++) s.show($('p' + i), s.line(2, 1.2 + i * .22), { sfx: i === 9 ? 'pin' : undefined });
      s.show($('p9t'), s.line(2, 3.8));
    } },
    { line: 3, area: [3, 0], head: ['短いひとかけらが、', '<u>ループ</u>する'], build(s) {
      s.punch('ループ', s.line(3, 4.4), { y: 1250, size: 170 });
      const W = 920, Hh = 620;
      let d = ''; for (let i = 0; i <= 240; i++) { const x = 60 + i * 3.3; d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (180 + 40 * Math.sin(i / 7) * Math.sin(i / 31)).toFixed(1); }
      const inner = `${H.mono(40, 54, 'ONE FRAGMENT ON LOOP', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="${d}" fill="none" stroke="#9B9384" stroke-width="4"/>
        <rect id="frag" x="380" y="120" width="130" height="120" fill="${H.RED}" opacity="0"/>
        <g id="loop" opacity="0"><ellipse cx="460" cy="430" rx="230" ry="110" fill="none" stroke="${H.RED}" stroke-width="6" stroke-dasharray="18 10"/><path d="M690 430l-14 -26l-14 26z" fill="${H.RED}"/>
          ${H.sans(440, 444, 'ほんの一部分だけが、くり返す', { size: 28, anchor: 'middle', color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 540, rot: -1, at: s.line(3, .05), w: W });
      s.tape(70, 522, -8, s.line(3, .4));
      s.show($('frag'), s.line(3, 1.8), { d: .4, sfx: 'pin' }); s.show($('loop'), s.line(3, 3.6));
      s.anim(t => { const f = document.getElementById('frag'); if (f && t > s.line(3, 1.8)) f.setAttribute('opacity', (.25 + .2 * Math.sin(t * 6)).toFixed(3)); });
    } },
    { line: 4, area: [3, 1], head: ['韻を踏むだけで、', '<u>正しく</u>聞こえる'], build(s) {
      s.punch('韻を踏む\n＝正しい', s.line(4, 1.4), { y: 1220, size: 120 });
      s.piece(H.clipping({ id: 'mcg', kicker: 'McGLONE & TOFIGHBAKHSH · 2000', lines: ['Birds of a feather', 'flock conjointly (?)'], underline: [50, 380, 0], note: 'Psychological Science', h: 280, size: 38 }), { x: 100, y: 450, rot: -1.2, at: s.line(4, .05), w: 880 });
      const W = 880, Hh = 440;
      const inner = `${H.mono(40, 50, 'SAME MEANING · JUDGED ACCURACY', { size: 17, ls: 4 })}${H.sans(W - 40, 50, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.serif(60, 150, 'Woes unite foes.', { size: 40, color: H.RED })}${H.sans(60, 190, '韻あり（苦難は敵どうしを結ぶ）', { size: 22, color: H.RED })}<rect id="ac1" x="560" y="115" width="260" height="50" fill="${H.RED}"/>
        ${H.serif(60, 290, 'Woes unite enemies.', { size: 40 })}${H.sans(60, 330, '韻なし（意味は同じ）', { size: 22 })}<rect id="ac2" x="560" y="255" width="150" height="50" fill="#9B9384"/>
        ${H.sans(560, 380, '「正確だ」と判断された度合い', { size: 22 })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 800, rot: 1, at: s.line(4, 2.6), w: W });
      s.grow($('ac1'), s.line(4, 5.0), .5); s.grow($('ac2'), s.line(4, 5.8), .5);
    } },
    { line: 5, area: [2, 1], head: ['覚えやすいと、', '<u>信じやすい</u>'], build(s) {
      s.punch('覚える\n＝信じる', s.line(5, 4.6), { y: 1230, size: 130, cls: 'ink' });
      const W = 920, Hh = 460;
      const box = (x, t, c, id) => `<g id="${id}" opacity="0"><rect x="${x}" y="170" width="220" height="110" rx="6" fill="${c}"/>${H.sans(x + 110, 240, t, { size: 40, anchor: 'middle', color: '#EFE8D8' })}</g>`;
      const inner = `${H.mono(40, 54, 'SHORT · RHYTHM · RHYME', { size: 17, ls: 4 })}
        ${box(50, '短い', H.TEAL, 'c1')}${box(350, '覚える', H.INK, 'c2')}${box(650, '信じる', H.RED, 'c3')}
        <g id="a1" opacity="0">${arr(275, 225, 340, 225)}</g><g id="a2" opacity="0">${arr(575, 225, 640, 225)}</g>
        ${H.sans(W / 2, 380, '声に出したくなる言葉ほど、残って、正しく感じる', { size: 28, anchor: 'middle' })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 600, rot: -1, at: s.line(5, .05), w: W });
      s.tape(70, 582, -8, s.line(5, .4));
      s.show($('c1'), s.line(5, .8), { sfx: 'pin' }); s.show($('a1'), s.line(5, 3.2)); s.show($('c2'), s.line(5, 3.6), { sfx: 'pin' }); s.show($('a2'), s.line(5, 5.0)); s.show($('c3'), s.line(5, 5.4), { sfx: 'pin' });
    } },
    { line: 6, area: [1, 1], head: ['忘れようとすると逆効果、', '<u>ガム</u>なら減る'], build(s) {
      s.punch('逆効果', s.line(6, 2.8), { y: 1250, size: 170 });
      s.piece(H.sheet(`${H.mono(40, 50, 'TRYING NOT TO THINK', { size: 17, ls: 4 })}${H.sans(60, 130, '忘れようとする', { size: 34 })}<path d="M380 118C560 60 640 200 520 220" fill="none" stroke="${H.RED}" stroke-width="5"/><path d="M520 220l26 -4l-12 -22z" fill="${H.RED}"/>${H.sans(560, 210, 'かえって浮かぶ', { size: 34, color: H.RED })}`, 880, 260), { x: 100, y: 470, rot: 1, at: s.line(6, .8), w: 880 });
      s.piece(`<img src="${PR('gum-sticker.png')}" width="300">`, { x: 80, y: 800, rot: -6, at: s.line(7, .3), w: 300 });
      s.punch('ガム！', s.line(7, 1.2), { y: 1300, size: 160, style: 'pop' });
      const W = 560, Hh = 360;
      const inner = `${H.mono(30, 46, 'TIMES THE SONG CAME BACK', { size: 14, ls: 2 })}${H.sans(W - 30, 46, '模式図', { anchor: 'end', size: 18, weight: 500 })}
        <path d="M40 290H${W - 40}" stroke="${H.INK}" stroke-width="3"/>
        <rect id="g1" x="90" y="110" width="140" height="180" fill="#9B9384" transform-origin="160 290"/>${H.sans(160, 330, 'ガムなし', { size: 24, anchor: 'middle' })}
        <rect id="g2" x="330" y="190" width="140" height="100" fill="${H.TEAL}" transform-origin="400 290"/>${H.sans(400, 330, 'ガムをかむ', { size: 24, anchor: 'middle', color: H.TEAL })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 430, y: 820, rot: -1.5, at: s.line(7, 1.2), w: W });
    } },
    { line: 8, area: [0, 1], head: ['結論、', '<u>作り手</u>は知っていた'], build(s) {
      s.punch('弱いのは\nあなたじゃない', s.line(8, 2.6), { y: 1180, size: 110 });
      s.piece(H.cover({ kicker: 'EARWORM', lines: ['弱いのは', 'あなたでは', 'ない。'], note: 'SHORT · LOOP · RHYME · (GUM)' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
    } },
  ],
});
