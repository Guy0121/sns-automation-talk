/* vox-planefood, desk edition, beat style, cold open. Plan: promos/vox-planefood/PLAN.md. Theme: why airline food tastes bad.
   Sources: Fraunhofer IBP for Lufthansa (cabin conditions simulated on the ground: salt perceived 20-30% less intense, sugar 15-20% less,
   organic acids and bitter unchanged; Springer abstract s00003-010-0630-y; Oxford review). Cabin pressurised to at most ~8,000 ft (~2,400 m).
   Yan & Dando (2015) J. Exp. Psychol.: HPP (Cornell, 80-85 dB cabin noise: sweet suppressed, umami enhanced at higher concentrations;
   salty, bitter, sour unaffected). Bar heights use the midpoints of the reported ranges; the noise bars are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [3, 3],
  outro: { after: .25, dur: 1.9, fit: .72 },
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['機内食がまずいのは、\n安い食材のせいではありません。\nまずくなっているのは、\n上空の、あなたの舌です。',
    '飛んでいる旅客機の中は、\n富士山の五合目くらいと同じ気圧。\nしかも空気は、とても乾いています。',
    'ドイツのフラウンホーファー研究所は、\n航空会社の依頼で、機内と同じ環境を\n地上に作り、味を比べました。',
    'すると、塩味は2割から3割、\n甘味は1割5分から2割、\n弱く感じられた。酸っぱさや苦さは、\nほとんど変わりません。',
    '乾いた空気で鼻も利きにくくなり、\n香りが届かない。\nだから、味がぼやけるのです。',
    'そこへ、追い打ちをかけるのが、音。',
    '2015年、アメリカのコーネル大学は、\n機内と同じ85デシベルの騒音の中で、\n味を測りました。\n甘味は、弱くなりました。',
    'ところが、うま味だけは、\n逆に強く感じられた。\n機内でトマトジュースがおいしいのは、\nそのせいかもしれない、と研究者は言います。',
    '機内食がまずいのは、\nあなたの舌が、空の上にいるから。\n空で頼むなら、うま味の濃いものを。'],
  foot: '出典：Fraunhofer IBP（ルフトハンザの依頼による試験）、Springer (2010)、Yan & Dando (2015, J. Exp. Psychol.: HPP / Cornell)<br>塩味・甘味の棒は報告された範囲の中央、騒音の棒は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['機内食は、', 'なぜ<u>まずい</u>のか'], build(s) {
      s.punch('機内食、\nなぜ\nまずい？', 0, { style: 'hold', veil: true, dur: 2.0, y: 900, size: 170, rot: -2 });
      s.piece(H.print(PR('tray.jpg'), 900, 820, { caption: '写真　AI生成イメージ' }), { x: 90, y: 440, rot: -1.5, at: .05, w: 900 });
      s.tape(440, 420, -5, .3, 170);
      s.piece(H.sticky([['安い食材の', 34, 700], ['せい？', 80]], 380, 270, 'blue'), { x: 90, y: 1060, rot: -6, at: s.line(0, 1.0), mode: 'pop', w: 380 });
      s.piece(H.stamp('ちがう'), { x: 140, y: 1150, rot: -14, at: s.line(0, 2.4), mode: 'pop', w: 300 });
      s.piece(H.sticky([['犯人は', 34, 700], ['あなたの舌', 60]], 420, 270, 'pink'), { x: 560, y: 1080, rot: 5, at: s.line(0, 4.6), mode: 'pop', w: 420 });
    } },
    { line: 1, area: [1, 0], head: ['機内は、', '<u>山の上</u>と同じ'], build(s) {
      const W = 920, Hh = 820, Y = m => 700 - m * .055;
      const inner = `${H.mono(40, 54, 'CABIN PRESSURE · ALTITUDE', { size: 17, ls: 4 })}
        <path d="M80 700H${W - 40}" stroke="${H.INK}" stroke-width="3"/>
        <path d="M120 700L330 ${Y(3776)}L360 ${Y(3776) + 6}L390 ${Y(3776)}L600 700Z" fill="#D9D2C3" stroke="${H.INK}" stroke-width="4"/>
        ${H.sans(360, Y(3776) - 20, '富士山 3,776 m', { size: 24, anchor: 'middle' })}
        <g id="pl" opacity="0"><path d="M610 ${Y(10000)}h170l30 -16h20l-14 22 14 22h-20l-30 -16H610Z" fill="${H.INK}"/>${H.sans(620, Y(10000) + 60, '飛ぶ高さ 約1万 m', { size: 26 })}</g>
        <path id="ar" d="M640 ${Y(10000) + 80}V${Y(2400)}" stroke="${H.RED}" stroke-width="8" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
        <g id="eq" opacity="0"><path d="M150 ${Y(2400)}H${W - 40}" stroke="${H.RED}" stroke-width="4" stroke-dasharray="12 8"/><circle cx="${290}" cy="${Y(2400)}" r="14" fill="${H.RED}"/>${H.sans(660, Y(2400) - 62, '機内の気圧', { size: 32, color: H.RED, weight: 900 })}${H.sans(660, Y(2400) - 18, '≒ 約2,400 m', { size: 32, color: H.RED, weight: 900 })}</g>
        <g id="dry" opacity="0">${H.sans(140, 770, '空気はカラカラ', { size: 34, weight: 900, color: H.TEAL })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 450, rot: -1, at: s.line(1, .05), w: W });
      s.show($('pl'), s.line(1, .3)); s.draw($('ar'), s.line(1, .8), .65, { sfx: 'swish' }); s.show($('eq'), s.line(1, 1.6), { sfx: 'hit', gain: .5 });
      s.show($('dry'), s.line(1, 4.4));
    } },
    { line: 2, area: [2, 0], head: ['地上に', '<u>機内</u>を作った'], build(s) {
      s.piece(H.clipping({ id: 'fh', kicker: 'FRAUNHOFER IBP · FOR LUFTHANSA', lines: ['Everything tastes', 'different in the air'], underline: [50, 520, 1], note: 'simulated cabin: low pressure, dry air', h: 330, size: 46 }), { x: 100, y: 470, rot: -1.2, at: s.line(2, .05), w: 880 });
      s.piece(H.sticky([['機内と同じ', 34, 700], ['気圧・乾燥', 60]], 420, 260, ''), { x: 300, y: 880, rot: 4, at: s.line(2, 3.0), mode: 'pop', w: 420 });
    } },
    { line: 3, area: [2, 1], head: ['塩味は3割、甘味は2割', '<u>弱く</u>感じる'], build(s) {
      const W = 920, Hh = 840, base = 600, bw = 70, items = [['塩味', 75, H.RED], ['甘味', 82.5, H.RED], ['酸味', 100, H.INK], ['苦味', 100, H.INK]];
      const inner = `${H.mono(40, 54, 'GROUND = 100 · SAME SCALE', { size: 17, ls: 4 })}
        <path d="M80 ${base}H${W - 40}" stroke="${H.INK}" stroke-width="3"/>
        ${items.map(([n, v, c], i) => { const x = 110 + i * 205; return `<rect x="${x}" y="${base - 400}" width="${bw}" height="400" fill="#D9D2C3"/>
          <rect id="cb${i}" x="${x + bw + 10}" y="${base - 400}" width="${bw}" height="400" fill="${c}" style="transform-box:fill-box;transform-origin:50% 100%"/>
          ${H.sans(x + bw + 5, base + 50, n, { size: 36, anchor: 'middle', weight: 900 })}<g id="cv${i}" opacity="0">${H.sans(x + bw + 10 + bw / 2, base - v * 4 - 16, v === 100 ? '±0' : `−${(100 - v).toFixed(0)}%`, { size: 30, anchor: 'middle', color: c, weight: 900 })}</g>`; }).join('')}
        <g opacity=".9">${H.sans(110, 700, '■ 地上', { size: 26, color: '#999' })}${H.sans(260, 700, '■ 機内', { size: 26, color: H.RED })}</g>
        ${H.sans(W - 40, 760, '塩 20〜30%、甘 15〜20% の中央', { size: 22, anchor: 'end' })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 440, rot: 1, at: s.line(3, .05), w: W });
      const tc = [s.line(3, .6), s.line(3, 2.6)];
      items.forEach(([n, v], i) => { if (v < 100) { const t = tc[i]; s.sfx('swish', t); s.sfx('thud', t + .326);
        s.anim(tt => { const e = document.getElementById('cb' + i); if (e) { const u = C((tt - t) / .326); e.style.transform = `scaleY(${(1 - (1 - v / 100) * (1 + .5 * Math.sin(Math.PI * u)) * EO(u)).toFixed(4)})`; } });
        s.show($('cv' + i), t + .326); } else s.show($('cv' + i), s.line(3, 5.0) + (i - 2) * .326, { sfx: 'pop' }); });
      s.punch('薄っ', s.line(3, 3.4), { y: 1340, size: 160 });
    } },
    { line: 4, area: [1, 1], head: ['乾いた鼻に', '<u>香り</u>が届かない'], build(s) {
      const W = 920, Hh = 700;
      const waves = [0, 1, 2, 3].map(i => `<path id="wv${i}" d="M${180 + i * 50} 560 C${140 + i * 50} 480 ${230 + i * 50} 420 ${190 + i * 50} 340 S${240 + i * 50} 220 ${210 + i * 50} 150" fill="none" stroke="${H.TEAL}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>`).join('');
      const inner = `${H.mono(40, 54, 'AROMA IN DRY AIR', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <ellipse cx="300" cy="610" rx="200" ry="40" fill="#D9D2C3" stroke="${H.INK}" stroke-width="4"/>${waves}
        <path d="M640 160 C700 230 720 330 700 420 L760 470 L700 480" fill="none" stroke="${H.INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
        ${H.sans(620, 560, '鼻', { size: 48, weight: 900 })}
        <g id="xx" opacity="0"><path d="M460 300l90 90M550 300l-90 90" stroke="${H.RED}" stroke-width="12" stroke-linecap="round"/>${H.sans(505, 470, '届かない', { size: 34, anchor: 'middle', color: H.RED, weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 470, rot: -1, at: s.line(4, .05), w: W });
      for (let i = 0; i < 4; i++) s.draw($('wv' + i), s.line(4, .4) + i * .163, .65, { sfx: i ? false : 'swish' });
      s.anim(t => { const f = 1 - C((t - s.line(4, 2.4)) / .65); for (let i = 0; i < 4; i++) { const e = document.getElementById('wv' + i); if (e) e.style.opacity = f.toFixed(3); } });
      s.show($('xx'), s.line(4, 2.4), { sfx: 'hit', gain: .6 });
    } },
    { line: 5, area: [0, 1], head: ['追い打ちは、', '<u>音</u>'], build(s) {
      s.piece(H.sticky([['追い打ち', 44, 700], ['音', 150]], 440, 380, 'blue'), { x: 320, y: 560, rot: -4, at: s.line(5, .1), mode: 'pop', w: 440 });
    } },
    { line: 6, area: [0, 2], head: ['85デシベルで、', '<u>甘味</u>が弱まる'], build(s) {
      s.piece(H.clipping({ id: 'cu', kicker: 'YAN & DANDO · CORNELL · 2015', lines: ['A Crossmodal Role for', 'Audition in Taste'], underline: [50, 470, 1], note: 'J. Exp. Psychol.: Human Perception and Performance', h: 300, size: 42 }), { x: 100, y: 420, rot: 1, at: s.line(6, .05), w: 880 });
      const W = 880, Hh = 440;
      const inner = `${H.mono(40, 50, 'NOISE × SWEET', { size: 17, ls: 4 })}${H.sans(W - 40, 50, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(60, 150, '騒音', { size: 36, weight: 900 })}<rect id="nb" x="220" y="105" width="560" height="60" fill="${H.INK}"/><g id="nl" opacity="0">${H.sans(770, 150, '85 dB', { size: 36, anchor: 'end', color: '#fff', weight: 900 })}</g>
        ${H.sans(60, 290, '甘味', { size: 36, weight: 900, color: H.RED })}<rect x="220" y="245" width="440" height="60" fill="#D9D2C3"/><rect id="sw" x="220" y="245" width="440" height="60" fill="${H.RED}" style="transform-box:fill-box;transform-origin:0% 50%"/>
        <g id="sl" opacity="0">${H.sans(W / 2, 400, '甘さが弱く感じられた', { size: 34, anchor: 'middle', weight: 900, color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 780, rot: -1, at: s.line(6, .9), w: W });
      s.grow($('nb'), s.line(6, 1.5), 1.3); s.show($('nl'), s.line(6, 2.8));
      const t = s.line(6, 4.0); s.sfx('swish', t); s.sfx('thud', t + .652);
      s.anim(tt => { const e = document.getElementById('sw'); if (e) e.style.transform = `scaleX(${(1 - .45 * EO(C((tt - t) / .652))).toFixed(4)})`; });
      s.show($('sl'), t + .652);
    } },
    { line: 7, area: [1, 2], head: ['でも、うま味は', '<u>強く</u>なる'], build(s) {
      const W = 920, Hh = 600;
      const inner = `${H.mono(40, 54, 'NOISE × UMAMI', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(60, 190, '甘味', { size: 36, weight: 900 })}<rect x="240" y="145" width="440" height="60" fill="#D9D2C3"/><rect x="240" y="145" width="242" height="60" fill="${H.INK}"/>${H.sans(500, 190, '弱く', { size: 30 })}
        ${H.sans(60, 330, 'うま味', { size: 36, weight: 900, color: H.RED })}<rect x="240" y="285" width="440" height="60" fill="#D9D2C3"/><rect id="um" x="240" y="285" width="600" height="60" fill="${H.RED}"/>
        <g id="ul" opacity="0">${H.sans(W / 2, 470, 'うま味だけ、逆に強く', { size: 42, anchor: 'middle', weight: 900, color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 440, rot: 1, at: s.line(7, .05), w: W });
      s.grow($('um'), s.line(7, .5), 1.3); s.show($('ul'), s.line(7, 2.0));
      s.piece(`<img src="${PR('tomato-sticker.png')}" width="300">`, { x: 640, y: 950, rot: 8, at: s.line(7, 4.2), w: 300 });
    } },
    { line: 8, area: [2, 2], head: ['まずいのは、', '舌が<u>空の上</u>にいるから'], build(s) {
      s.piece(H.cover({ kicker: 'AIRLINE FOOD', lines: ['まずいのは', '舌が', '空の上に', 'いるから'], note: 'FRAUNHOFER IBP · YAN & DANDO 2015' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
      s.punch('うま味', s.line(8, 4.0), { y: 1250, size: 200, color: H.RED });
    } },
  ],
});
