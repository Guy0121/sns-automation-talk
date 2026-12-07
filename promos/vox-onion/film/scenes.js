/* vox-onion, desk edition (docs/runbooks/vox-desk-spec.md). Theme: why cutting an onion makes you cry.
   Sources (abstracts and secondary summaries read; originals not): Imai et al. (2002) Nature 419:685 "Plant biochemistry: an onion enzyme that
   makes the eyes water" (lachrymatory-factor synthase makes the irritant from the unstable sulfenic acid made by alliinase);
   Eady et al. (2008) Plant Physiology (silencing the LFS gene sharply reduced the irritant in wounded onions).
   Diagrams are schematic and say so. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const arr = (x0, y0, x1, y1, c = H.INK) => { const a = Math.atan2(y1 - y0, x1 - x0), h = 16;
  return `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M${x1} ${y1}L${(x1 - h * Math.cos(a - .45)).toFixed(1)} ${(y1 - h * Math.sin(a - .45)).toFixed(1)}M${x1} ${y1}L${(x1 - h * Math.cos(a + .45)).toFixed(1)} ${(y1 - h * Math.sin(a + .45)).toFixed(1)}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`; };

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['玉ねぎを切ると、なぜ涙が出るのでしょう。\n辛いものを食べても、\n泣かないのに。',
    '実は玉ねぎは、切られた瞬間に、\n目を刺激する気体を\n作り出しています。',
    '2002年、日本の研究チームが、\nその仕組みを科学誌ネイチャーに\n報告しました。',
    '細胞の中で、材料と、\nそれを分解する酵素は、\n別々の場所にしまわれています。',
    '包丁で細胞が壊れると、両者が混ざり、\nまず不安定な物質ができます。',
    'ここまでは知られていました。\n新しかったのは、その先の、\n涙の素だけを作る専用の酵素です。',
    'できた気体が目に届くと、\n刺激を受けた目は、涙を出します。',
    '2008年には、この酵素の働きを\n抑えた玉ねぎで、涙の素が\n大きく減ったと報告されました。',
    '玉ねぎの涙は、切られた瞬間に始まる、\n二段階の化学反応だったのです。'],
  foot: '出典：Imai ら (2002, Nature 419:685)、Eady ら (2008, Plant Physiology)<br>図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['玉ねぎを切ると、', '<u>なぜ</u>涙が出る？'], build(s) {
      s.piece(H.print(PR('onion.jpg'), 940, 900, { caption: '写真　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.piece(H.sticky([['辛いものは', 38, 700], ['泣かない', 62]], 380, 270, 'pink'), { x: 610, y: 1090, rot: 5, at: s.line(0, 3.4), mode: 'pop', w: 380 });
    } },
    { line: 1, area: [1, 0], head: ['切った瞬間、', '<u>気体</u>が出る'], build(s) {
      s.piece(`<img src="${PR('whole-sticker.png')}" width="700">`, { x: 190, y: 470, rot: -4, at: s.line(1, .05), w: 700 });
      s.piece(H.hand('切られた瞬間に', 44), { x: 130, y: 1240, rot: -3, at: s.line(1, 2.2), mode: 'write', dur: .8, shadow: false });
      s.piece(H.sticky([['目を刺激する', 36, 700], ['気体', 70]], 400, 280), { x: 600, y: 1090, rot: 6, at: s.line(1, 4.0), mode: 'pop', w: 400 });
    } },
    { line: 2, area: [2, 0], head: ['2002年の', '<u>報告</u>'], build(s) {
      s.piece(H.clipping({ id: 'imai', kicker: 'IMAI ET AL. · 2002', lines: ['An onion enzyme that', 'makes the eyes water'], underline: [50, 420, 1], note: 'Nature 419: 685', h: 300, size: 40 }), { x: 100, y: 470, rot: -1.2, at: s.line(2, .05), w: 880 });
      s.tape(870, 450, 12, s.line(2, .4));
      s.draw($('imai-u'), s.line(2, 1.6), .55);
      s.piece(H.sticky([['2002年', 64], ['日本の研究チーム', 30, 700]], 400, 290, 'blue'), { x: 330, y: 900, rot: 4, at: s.line(2, 2.6), mode: 'pop', w: 400 });
    } },
    { line: 3, area: [3, 0], head: ['材料と酵素は、', '<u>別の場所</u>に'], build(s) {
      const W = 920, Hh = 760;
      const inner = `${H.mono(40, 54, 'ONION CELL', { size: 18, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <rect x="70" y="100" width="780" height="520" rx="60" fill="none" stroke="${H.INK}" stroke-width="5"/>
        <path d="M460 112V608" stroke="${H.INK}" stroke-width="3" stroke-dasharray="3 9"/>
        <circle cx="260" cy="320" r="56" fill="${H.TEAL}"/>${H.sans(260, 450, '材料', { size: 40, anchor: 'middle', color: H.TEAL })}
        <circle id="oe" cx="660" cy="320" r="56" fill="${H.RED}"/>${H.sans(660, 450, '酵素', { size: 40, anchor: 'middle', color: H.RED })}
        <g id="ox" opacity="0">${arr(350, 320, 560, 320, H.INK)}${arr(570, 320, 360, 320, H.INK)}${H.sans(460, 560, '壊れると、混ざる', { size: 34, anchor: 'middle' })}</g>
        ${H.sans(460, 700, '別々にしまわれている', { size: 30, anchor: 'middle' })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 470, rot: -1, at: s.line(3, .05), w: W });
      s.tape(70, 452, -10, s.line(3, .4)); s.tape(850, 460, 12, s.line(3, .5));
      s.show($('ox'), s.line(4, .8), { sfx: 'pin' });
    } },
    { line: 5, area: [3, 1], head: ['涙の素を作る、', '<u>専用</u>の酵素'], build(s) {
      const W = 940, Hh = 640;
      const inner = `${H.mono(40, 54, 'TWO STEPS', { size: 18, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(120, 190, '材料', { size: 38, anchor: 'middle', color: H.TEAL })}
        ${arr(210, 190, 320, 190)}${H.sans(450, 190, '不安定な物質', { size: 34, anchor: 'middle' })}
        <g id="st2" opacity="0">${arr(580, 190, 700, 190, H.RED)}${H.sans(810, 190, '涙の素', { size: 38, anchor: 'middle', color: H.RED })}
        <rect x="560" y="262" width="340" height="76" fill="${H.RED}"/>${H.sans(730, 312, '専用の酵素（2002年）', { size: 30, anchor: 'middle', color: '#EFE8D8' })}</g>
        ${H.sans(450, 480, 'ここまでは、すでに知られていた', { size: 30, anchor: 'middle' })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 70, y: 520, rot: 1, at: s.line(5, .05), w: W });
      s.tape(60, 502, -8, s.line(5, .4));
      s.show($('st2'), s.line(5, 3.4), { sfx: 'pin' });
      s.piece(H.hand('ここが新発見', 44), { x: 600, y: 1210, rot: -3, at: s.line(5, 5.8), mode: 'write', dur: .8, shadow: false });
    } },
    { line: 6, area: [2, 1], head: ['気体が届くと、', '<u>涙</u>が出る'], build(s) {
      const W = 900, Hh = 620;
      const inner = `${H.mono(40, 54, 'GAS TO EYE', { size: 18, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${[0, 1, 2, 3].map(i => `<circle cx="${100 + i * 80}" cy="${250 + (i % 2) * 40}" r="14" fill="${H.RED}" opacity="${.9 - i * .15}"/>`).join('')}
        ${arr(100, 400, 420, 300, H.RED)}
        <path d="M480 300Q640 160 800 300Q640 440 480 300Z" fill="#F6F1E4" stroke="${H.INK}" stroke-width="5"/><circle cx="640" cy="300" r="52" fill="${H.TEAL}"/><circle cx="640" cy="300" r="22" fill="${H.INK}"/>
        <g id="td" opacity="0">${[0, 1, 2].map(i => `<path d="M${560 + i * 80} ${440 + i * 18}q-18 32 0 48q18 -16 0 -48Z" fill="${H.TEAL}"/>`).join('')}${H.sans(640, 560, '涙', { size: 44, anchor: 'middle', color: H.TEAL })}</g>
        ${H.sans(250, 480, '気体', { size: 34, anchor: 'middle', color: H.RED })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 540, rot: -1, at: s.line(6, .05), w: W });
      s.tape(80, 522, -9, s.line(6, .4));
      s.show($('td'), s.line(6, 2.6), { sfx: 'pin' });
    } },
    { line: 7, area: [1, 1], head: ['酵素を抑えると、', '<u>涙の素</u>が減る'], build(s) {
      s.piece(H.clipping({ id: 'eady', kicker: 'EADY ET AL. · 2008', lines: ['Silencing onion lachrymatory', 'factor synthase'], underline: [50, 330, 1], note: 'Plant Physiology', h: 280, size: 36 }), { x: 100, y: 460, rot: 1.2, at: s.line(7, .05), w: 880 });
      s.tape(80, 440, -10, s.line(7, .4));
      s.draw($('eady-u'), s.line(7, 1.4), .55);
      const W = 880, Hh = 440;
      const inner = `${H.mono(40, 50, 'LACHRYMATORY FACTOR', { size: 17, ls: 4 })}${H.sans(W - 40, 50, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M300 90V390" stroke="${H.INK}" stroke-width="3"/>
        ${H.sans(280, 168, 'ふつう', { size: 32, anchor: 'end' })}<rect id="eb1" x="306" y="120" width="500" height="70" fill="${H.RED}"/>
        ${H.sans(280, 308, '酵素を抑えた', { size: 32, anchor: 'end' })}<rect id="eb2" x="306" y="260" width="110" height="70" fill="${H.TEAL}"/>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 790, rot: -1, at: s.line(7, 2.2), w: W });
      s.grow($('eb1'), s.line(7, 3.8), .5); s.grow($('eb2'), s.line(7, 4.8), .5);
    } },
    { line: 8, area: [0, 1], head: ['結論、', '<u>二段階</u>の反応'], build(s) {
      s.piece(H.cover({ kicker: 'ONION', lines: ['涙は、', '切った瞬間の', '化学反応。'], note: 'CELL · ENZYME · LACHRYMATORY FACTOR' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
    } },
  ],
});
