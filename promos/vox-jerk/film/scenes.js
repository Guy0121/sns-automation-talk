/* vox-jerk, desk edition, beat style, cold open. Plan: promos/vox-jerk/PLAN.md. Theme: why your body jerks as you fall asleep.
   Sources: hypnic jerk lasts about 0.075-0.25 s and 60-70% of people experience it (All About; Sleep Medicine 2016 as cited);
   Coolidge & Wynn (2006) Before Farming: hypothesis that it is a relic of sleeping in trees, great ape nests 10-20 m above ground;
   PLOS Mental Health survey of 194 adults in Austria and Germany (more sleep starts with higher anxiety and during stressful periods,
   cross-sectional; Neuroscience News). Muscle-tone line and anxiety bars are schematic. No medical advice. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const person = (x, y, c, id, s = 1) => `<g ${id ? `id="${id}"` : ''} ${id ? 'opacity="0"' : ''}><circle cx="${x}" cy="${y}" r="${22 * s}" fill="${c}"/><path d="M${x - 30 * s} ${y + 86 * s}Q${x - 30 * s} ${y + 30 * s} ${x} ${y + 30 * s}Q${x + 30 * s} ${y + 30 * s} ${x + 30 * s} ${y + 86 * s}Z" fill="${c}"/></g>`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [3, 3],
  outro: { after: .25, dur: 1.9, fit: .72 },
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['電車でうとうと、ビクッ。\n周りに見られて恥ずかしい。\nでもあの一瞬、あなたの脳は、\n木から落ちかけたと\n勘違いしているのかもしれません。',
    '名前は、入眠時ぴくつき。\n眠りに落ちる瞬間、体が勝手に動く。\n長さは、0.075秒から0.25秒ほど。',
    '人の6割から7割が経験するとされる、\nありふれた現象です。',
    '起きているモードから、眠るモードへ。\n脳が切り替わる途中で、\n筋肉の力が、すっと抜けます。',
    'その力の抜け方を、脳が\n「落ちている」と読み違える、\nという説があります。\n落ちる夢と一緒に来ることが多いのは、\nそのためかもしれません。',
    'では、なぜ「落ちる」なのか。',
    'アメリカの心理学者、クーリッジとウィンは、\n木の上で眠っていた祖先の名残だ、\nという仮説を出しました。\n類人猿の寝床は、\n地上10メートルから20メートルの高さです。',
    'ドイツとオーストリアの194人の調査では、\n不安が強い人ほど、そして\nストレスの多い時期ほど、\nビクッが多いと答えていました。',
    'ビクッは、恥ずかしい失敗じゃない。\n疲れた夜に脳が鳴らす、\n木の上の時代の、落下警報です。'],
  foot: '出典：All About（入眠時ぴくつき）、Sleep Medicine (2016) の記載、Coolidge & Wynn (2006, Before Farming)、PLOS Mental Health の194人調査（Neuroscience News）<br>木の上の説は仮説。筋肉の線と不安の棒は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['寝る瞬間、なぜ体が', '<u>ビクッ</u>となるのか'], build(s) {
      s.punch('寝る瞬間、\nなぜ\nビクッ？', 0, { style: 'hold', veil: true, dur: 2.0, y: 900, size: 160, rot: -2 });
      s.piece(H.print(PR('train.jpg'), 900, 820, { caption: '写真　AI生成イメージ' }), { x: 90, y: 440, rot: -1.5, at: .05, w: 900 });
      s.tape(440, 420, -5, .3, 170);
      s.piece(H.sticky([['うとうと…', 64]], 400, 230, 'blue'), { x: 90, y: 1060, rot: -6, at: s.line(0, .4), mode: 'pop', w: 400 });
      s.piece(H.stamp('ビクッ', H.RED, 80), { x: 560, y: 1080, rot: 10, at: s.line(0, 1.0), mode: 'pop', w: 400 });
    } },
    { line: 1, area: [1, 0], head: ['名前は', '<u>入眠時ぴくつき</u>'], build(s) {
      const W = 920, Hh = 600, x0 = 80, x1 = 840, X = t => x0 + (x1 - x0) * t;
      const inner = `${H.mono(40, 54, 'ONE SECOND', { size: 17, ls: 4 })}
        <path d="M${x0} 300H${x1}" stroke="${H.INK}" stroke-width="4"/>
        ${[0, .25, .5, .75, 1].map(t => `<path d="M${X(t)} 285v30" stroke="${H.INK}" stroke-width="3"/>${H.mono(X(t), 350, t + ' s', { size: 22, anchor: 'middle', ls: 0 })}`).join('')}
         <rect id="jz" x="${X(.075)}" y="250" width="${X(.25) - X(.075)}" height="80" fill="${H.RED}" opacity=".85"/>
        <g id="jl" opacity="0">${H.sans(X(.16), 210, '0.075〜0.25 秒', { size: 40, anchor: 'start', color: H.RED, weight: 900 })}</g>
        <g id="jn" opacity="0">${H.sans(W / 2, 500, 'まばたき1回くらいの一瞬', { size: 34, anchor: 'middle' })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 520, rot: -1, at: s.line(1, .05), w: W });
      s.grow($('jz'), s.line(1, 3.6), .33); s.show($('jl'), s.line(1, 4.0));
    } },
    { line: 2, area: [2, 0], head: ['経験するのは、', '<u>6〜7割</u>の人'], build(s) {
      const W = 920, Hh = 540;
      const inner = `${H.mono(40, 54, '10 PEOPLE', { size: 17, ls: 4 })}
        ${[...Array(10)].map((_, i) => person(110 + i * 78, 150, '#D9D2C3') + person(110 + i * 78, 150, i < 6 ? H.RED : (i === 6 ? '#E07A62' : '#D9D2C3'), 'pp' + i)).join('')}
        <g id="pl" opacity="0">${H.sans(W / 2, 420, '10人に6〜7人', { size: 64, anchor: 'middle', weight: 900, color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 560, rot: 1, at: s.line(2, .05), w: W });
      for (let i = 0; i < 7; i++) s.show($('pp' + i), s.line(2, .4) + i * .163, { sfx: i % 2 ? false : 'pop', d: .08 });
      s.show($('pl'), s.line(2, 1.8), { sfx: 'hit', gain: .5 });
    } },
    { line: 3, area: [2, 1], head: ['眠りへの切り替えで、', '力が<u>すっと抜ける</u>'], build(s) {
      const W = 920, Hh = 700;
      const inner = `${H.mono(40, 54, 'MUSCLE TONE · AWAKE → ASLEEP', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <rect x="80" y="110" width="330" height="70" rx="10" fill="${H.TEAL}"/>${H.sans(245, 158, '起きている', { size: 34, anchor: 'middle', color: '#fff', weight: 900 })}
        <rect x="510" y="110" width="330" height="70" rx="10" fill="${H.INK}"/>${H.sans(675, 158, '眠る', { size: 34, anchor: 'middle', color: '#fff', weight: 900 })}
        <path d="M420 145h80" stroke="${H.INK}" stroke-width="6"/>
        <path d="M80 580H${W - 60}" stroke="${H.INK}" stroke-width="3"/>${H.sans(80, 630, '筋肉の力', { size: 28 })}
        <path id="mt" d="M80 260H360C440 260 450 500 540 520H${W - 60}" fill="none" stroke="${H.RED}" stroke-width="10" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: 1, at: s.line(3, .05), w: W });
      s.draw($('mt'), s.line(3, 2.6), 1.3, { sfx: 'swish' });
    } },
    { line: 4, area: [1, 1], head: ['脳が「落ちてる」と', '<u>読み違える</u>'], build(s) {
      const W = 920, Hh = 700;
      const inner = `${H.mono(40, 54, 'A THEORY', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M80 580H${W - 60}" stroke="${H.INK}" stroke-width="3"/>
        <path d="M80 260H360C440 260 450 500 540 520H${W - 60}" fill="none" stroke="#D9D2C3" stroke-width="10" stroke-linecap="round"/>
        <path id="sp" d="M560 520L600 520L620 160L640 520H${W - 60}" fill="none" stroke="${H.RED}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
        <g id="al" opacity="0"><rect x="660" y="120" width="210" height="90" rx="12" fill="${H.RED}"/>${H.sans(765, 180, '落ちてる!?', { size: 36, anchor: 'middle', color: '#fff', weight: 900 })}</g>
        <g id="ab" opacity="0">${H.sans(620, 120, 'ビクッ', { size: 44, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: -1, at: s.line(4, .05), w: W });
      s.show($('al'), s.line(4, 1.6), { sfx: 'hit', gain: .6 });
      s.draw($('sp'), s.line(4, 2.3), .33, { sfx: 'swish' }); s.show($('ab'), s.line(4, 2.6), { sfx: 'thud' });
      s.punch('落ちてる!?', s.line(4, 2.9), { y: 1300, size: 150 });
    } },
    { line: 5, area: [0, 1], head: ['では、なぜ', '<u>「落ちる」</u>なのか'], build(s) {
      s.piece(H.sticky([['なぜ', 50, 700], ['落ちる？', 100]], 520, 360, 'blue'), { x: 280, y: 600, rot: -4, at: s.line(5, .1), mode: 'pop', w: 520 });
    } },
    { line: 6, area: [0, 2], head: ['祖先は', '<u>木の上</u>で寝ていた'], build(s) {
      s.piece(H.clipping({ id: 'cw', kicker: 'COOLIDGE & WYNN · 2006', lines: ['仮説：木の上の名残'], underline: [50, 470, 0], note: 'Before Farming', h: 240, size: 50 }), { x: 100, y: 420, rot: 1, at: s.line(6, .05), w: 880 });
      const W = 880, Hh = 680, Y = m => 600 - m * 24;
      const inner = `${H.mono(40, 50, 'SAME SCALE · METERS', { size: 17, ls: 4 })}
        <path d="M60 600H${W - 40}" stroke="${H.INK}" stroke-width="4"/>
        ${[0, 5, 10, 15, 20].map(m => `${H.mono(W - 50, Y(m) + 8, m + ' m', { size: 20, anchor: 'end', ls: 0 })}<path d="M${W - 120} ${Y(m)}h20" stroke="${H.INK}" stroke-width="2"/>`).join('')}
        <rect id="band" x="280" y="${Y(20)}" width="400" height="${Y(10) - Y(20)}" fill="${H.RED}" opacity=".22"/>
        <g id="bl" opacity="0">${H.sans(480, Y(15) + 12, '寝床 10〜20 m', { size: 40, anchor: 'middle', color: H.RED, weight: 900 })}</g>
        ${person(160, Y(1.7) + 4, H.INK, 'hm', .5)}<g id="hl" opacity="0">${H.sans(160, 640, '人 1.7 m', { size: 26, anchor: 'middle' })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 690, rot: -1, at: s.line(6, 1.4), w: W });
      s.show($('hm'), s.line(6, 2.0)); s.show($('hl'), s.line(6, 2.0));
      s.anim(t => { const e = document.getElementById('band'); if (e) { const u = C((t - s.line(6, 6.4)) / .652); e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 100%'; e.style.transform = `scaleY(${EO(u).toFixed(4)})`; } });
      s.sfx('swish', s.line(6, 6.4)); s.show($('bl'), s.line(6, 7.0), { sfx: 'thud' });
      s.piece(`<img src="${PR('branch-sticker.png')}" width="300">`, { x: 680, y: 560, rot: -6, at: s.line(6, 4.0), w: 300 });
    } },
    { line: 7, area: [1, 2], head: ['不安とストレスで、', '<u>ビクッが増える</u>'], build(s) {
      const W = 920, Hh = 640;
      const inner = `${H.mono(40, 54, '194 ADULTS · AUSTRIA & GERMANY', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M280 110V470" stroke="${H.INK}" stroke-width="3"/>
        ${H.sans(260, 190, '不安が弱い', { size: 32, anchor: 'end' })}<rect id="a1" x="286" y="145" width="240" height="70" fill="${H.INK}"/>
        ${H.sans(260, 330, '不安が強い', { size: 32, anchor: 'end', color: H.RED, weight: 900 })}<rect id="a2" x="286" y="285" width="540" height="70" fill="${H.RED}"/>
        ${H.sans(560, 450, 'ビクッの多さ →', { size: 28 })}
        <g id="a3" opacity="0">${H.sans(W / 2, 560, 'ストレスの多い時期にも、多い', { size: 36, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: 1, at: s.line(7, .05), w: W });
      s.grow($('a1'), s.line(7, 1.6), .65); s.grow($('a2'), s.line(7, 2.6), 1.3); s.show($('a3'), s.line(7, 4.6));
    } },
    { line: 8, area: [2, 2], head: ['ビクッは、', '木の上の<u>落下警報</u>'], build(s) {
      s.piece(H.cover({ kicker: 'HYPNIC JERK', lines: ['恥ずかしい', '失敗でなく', '木の上の', '落下警報'], note: 'COOLIDGE & WYNN 2006（仮説）' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
      s.punch('落下警報', s.line(8, 4.2), { y: 1250, size: 170, color: H.RED });
    } },
  ],
});
