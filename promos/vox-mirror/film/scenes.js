/* vox-mirror, desk edition (docs/runbooks/vox-desk-spec.md). Theme: why the face in the mirror looks better than the face in a photo.
   Three causes, each with its procedure. Sources (secondary summaries read, originals not): Mita, Dermer & Knight (1977) J. Personality
   and Social Psychology, "Reversed facial images and the mere-exposure hypothesis" (own face: mirror image preferred; friends: true image);
   Epley & Whitchurch (2008) Personality and Social Psychology Bulletin, "Mirror, mirror on the wall: Enhancement in self-recognition"
   (people pick own face morphed to look more attractive as their own; no number used); Amirlak et al. (2022) Plastic and Reconstructive
   Surgery, 30 volunteers photographed at 12 in (30 cm), 18 in, 5 ft (150 cm): nose 6.4 % longer, chin about 12 % shorter at 12 in vs 5 ft.
   Diagrams are schematic and say so. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;

/* a simple schematic face: asymmetric hair and a mole, so that flipping it left-right is visible */
const face = (cx, cy, flip, k = 1) => `<g transform="translate(${cx} ${cy}) scale(${flip ? -k : k} ${k})">
  <ellipse rx="105" ry="132" fill="#EADBB8" stroke="${H.INK}" stroke-width="4"/>
  <path d="M-108 -28C-112 -150 70 -190 108 -48C64 -112 -10 -96 -108 -28Z" fill="${H.INK}"/>
  <circle cx="-40" cy="-6" r="8" fill="${H.INK}"/><circle cx="40" cy="-6" r="8" fill="${H.INK}"/>
  <path d="M-34 58Q0 84 34 58" fill="none" stroke="${H.INK}" stroke-width="5" stroke-linecap="round"/>
  <circle cx="54" cy="34" r="7" fill="${H.RED}"/></g>`;

/* top view of a camera and a head: rays from the lens to the two sides of the head; the nose sticks out toward the lens */
function topView(W, Hh) {
  const head = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="62" fill="#EADBB8" stroke="${H.INK}" stroke-width="4"/><path d="M${cx - 60} ${cy - 16}L${cx - 98} ${cy}L${cx - 60} ${cy + 16}Z" fill="${H.RED}" stroke="${H.INK}" stroke-width="3" stroke-linejoin="round"/>`;
  const cam = (x, y) => `<rect x="${x - 26}" y="${y - 20}" width="40" height="40" rx="6" fill="${H.INK}"/><circle cx="${x + 14}" cy="${y}" r="9" fill="#EFE8D8"/>`;
  const rays = (x, y, hx, hy) => { const t = Math.asin(62 / Math.hypot(hx - x, hy - y)), a = Math.atan2(hy - y, hx - x), L2 = Math.hypot(hx - x, hy - y) * Math.cos(t);
    return [a - t, a + t].map(b => `<path d="M${x + 14} ${y}L${(x + 14 + L2 * Math.cos(b)).toFixed(1)} ${(y + L2 * Math.sin(b)).toFixed(1)}" stroke="${H.INK}" stroke-width="2.2" stroke-dasharray="7 6" opacity=".75"/>`).join(''); };
  return `${H.mono(36, 52, 'CAMERA DISTANCE · TOP VIEW', { size: 16, ls: 3 })}${H.sans(W - 36, 52, '模式図（縮尺なし）', { anchor: 'end', size: 19, weight: 500 })}
    ${rays(120, 170, 430, 170)}${cam(120, 170)}${head(430, 170)}${H.sans(120, 250, '30cm', { size: 30, anchor: 'middle' })}
    <path d="M60 310H${W - 60}" stroke="${H.INK}" stroke-width="1.2" stroke-dasharray="3 7"/>
    ${rays(60, 400, 470, 400)}${cam(60, 400)}${head(470, 400)}${H.sans(60, 480, '150cm', { size: 30, anchor: 'middle' })}
    <g id="tv-l" opacity="0">${H.leader(372, 170, 330, 96, 'NOSE', '鼻が手前に出る', { id: 'tv-ll', color: H.RED })}</g>`;
}

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['鏡の中の自分は、イケている。\nなのに写真だと、なぜか残念です。',
    '原因は、目のせいではありません。\n犯人は、3つあります。',
    '一つ目は、向き。鏡の顔は左右が逆で、\nほかの人が見るのは、\n写真と同じ向きです。',
    '1977年、ミタらは、\n自分の顔写真を2枚見せました。\n正しい向きと、反転です。',
    '好んだのは、本人が反転、\n親しい人は正しい向き。\n人は、見慣れた顔が好きなのです。',
    '二つ目は、盛り。2008年の実験で、\n人は、少し魅力的に加工した\n自分の顔を、自分だと選びがちでした。',
    '三つ目は、距離。30cmで撮ると、\n150cmより、鼻が平均6.4％長く、\nあごが約12％短く写りました。',
    'つまり鏡は、見慣れた向きで、\n少し盛った顔を見せています。\n写真は、そのどちらもしません。',
    '写真が残念なのではありません。\n鏡の中のあなたに、\n慣れすぎているだけです。'],
  foot: '出典：Mita, Dermer & Knight (1977, J. Personality and Social Psychology)、Epley & Whitchurch (2008, Personality and Social Psychology Bulletin)、Amirlak ら (2022, Plastic and Reconstructive Surgery：30人を約30cm・約46cm・約150cmで撮影し比較)<br>図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    /* 1 — hook: the bathroom mirror and two sticky notes */
    { line: 0, area: [0, 0], head: ['鏡と写真、', '<u>なぜ</u>違う？'], build(s) {
      s.piece(H.print(PR('hero.jpg'), 940, 900, { caption: '鏡　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.piece(H.sticky([['鏡の中は', 40, 700], ['イケてる', 66]], 360, 270), { x: 600, y: 1010, rot: 5, at: s.line(0, 1.4), mode: 'pop', w: 360 });
      s.piece(H.sticky([['写真だと', 40, 700], ['…残念', 66]], 360, 270, 'pink'), { x: 90, y: 1090, rot: -5, at: s.line(0, 3.0), mode: 'pop', w: 360 });
    } },
    /* 2 — three culprits */
    { line: 1, area: [1, 0], head: ['原因は目じゃない、', '<u>犯人は3つ</u>'], build(s) {
      const W = 880, Hh = 700;
      const row = (i, n, en, ja) => `<g id="cu${i}" opacity="0">${H.serif(60, 250 + i * 130, n, { size: 90, color: H.RED })}${H.mono(170, 226 + i * 130, en, { size: 20, ls: 4 })}${H.sans(170, 276 + i * 130, ja, { size: 46 })}</g>`;
      const inner = `${H.mono(40, 62, 'THREE SUSPECTS', { size: 20, ls: 5 })}${H.rule(40, W - 40, 82, true)}${row(0, '1', 'MIRROR IMAGE', '向き：左右が逆')}${row(1, '2', 'SELF-ENHANCEMENT', '盛り：少し盛って見る')}${row(2, '3', 'CAMERA DISTANCE', '距離：近すぎて、ゆがむ')}`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 500, rot: 1, at: s.line(1, .05), w: W });
      s.tape(60, 480, -14, s.line(1, .4)); s.tape(800, 486, 16, s.line(1, .5));
      s.show($('cu0'), s.line(1, 2.6), { sfx: 'pin' }); s.show($('cu1'), s.line(1, 3.2), { sfx: 'pin' }); s.show($('cu2'), s.line(1, 3.8), { sfx: 'pin' });
    } },
    /* 3 — mirror image: left-right flip */
    { line: 2, area: [2, 0], head: ['一つ目は、鏡の', '<u>左右が逆</u>'], build(s) {
      const W = 900, Hh = 760;
      const inner = `${H.mono(40, 58, 'LEFT-RIGHT REVERSAL', { size: 18, ls: 4 })}${H.sans(W - 40, 58, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <g id="fp" opacity="0">${face(250, 340, false)}${H.mono(250, 560, 'PHOTO', { size: 22, anchor: 'middle' })}${H.sans(250, 610, 'ほかの人が見る向き', { size: 30, anchor: 'middle' })}</g>
        <g id="fm" opacity="0">${face(650, 340, true)}${H.mono(650, 560, 'MIRROR', { size: 22, anchor: 'middle' })}${H.sans(650, 610, '鏡の中の向き', { size: 30, anchor: 'middle' })}</g>
        <path id="fa" d="M400 340C440 290 460 290 500 340M486 322L500 340L478 346" fill="none" stroke="${H.RED}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 480, rot: -1, at: s.line(2, .05), w: W });
      s.tape(60, 462, -12, s.line(2, .4)); s.tape(830, 470, 14, s.line(2, .5));
      s.show($('fp'), s.line(2, 2.4), { sfx: 'pin' }); s.show($('fm'), s.line(2, 1.2), { sfx: 'pin' });
      s.draw($('fa'), s.line(2, 3.4), .6);
      s.piece(H.hand('ほくろの位置が逆', 40) , { x: 330, y: 1290, rot: -3, at: s.line(2, 4.6), mode: 'write', dur: .8, shadow: false });
    } },
    /* 4 — the 1977 experiment and its result (lines n04 and n05) */
    { line: 3, area: [3, 0], head: ['1977年の実験、', '<u>見慣れ</u>の力'], build(s) {
      s.piece(H.clipping({ id: 'm77', kicker: 'MITA · DERMER · KNIGHT · 1977', lines: ['Reversed facial images and', 'the mere-exposure hypothesis'], underline: [250, 650, 1], note: 'J. Personality and Social Psychology', h: 290 }), { x: 100, y: 450, rot: 1.2, at: s.line(3, .05), w: 880 });
      s.tape(80, 430, -10, s.line(3, .4));
      s.draw($('m77-u'), s.line(3, 2.6), .55);
      const W = 880, Hh = 340;
      const inner = `${H.mono(40, 50, 'TWO PRINTS OF YOUR OWN FACE', { size: 17, ls: 4 })}${H.sans(W - 40, 50, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <g id="t1" opacity="0">${face(250, 160, false, .66)}${H.sans(250, 290, '正しい向き', { size: 30, anchor: 'middle' })}</g>
        <g id="t2" opacity="0">${face(630, 160, true, .66)}${H.sans(630, 290, '左右反転', { size: 30, anchor: 'middle' })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 790, rot: -1, at: s.line(3, 1.6), w: W });
      s.show($('t1'), s.line(3, 2.6), { sfx: 'pin' }); s.show($('t2'), s.line(3, 3.4), { sfx: 'pin' });
      s.piece(H.sticky([['本人は', 38, 700], ['反転が好き', 50]], 400, 250, 'pink'), { x: 80, y: 1020, rot: -4, at: s.line(4, .5), mode: 'pop', w: 400 });
      s.piece(H.sticky([['親しい人は', 38, 700], ['正しい向き', 50]], 420, 250, 'blue'), { x: 560, y: 1060, rot: 5, at: s.line(4, 1.8), mode: 'pop', w: 420 });
      s.piece(H.hand('見慣れた顔ほど、好き', 42), { x: 200, y: 1320, rot: -3, at: s.line(4, 3.4), mode: 'write', dur: .9, shadow: false });
    } },
    /* 5 — self-enhancement (n06) */
    { line: 5, area: [3, 1], head: ['二つ目は、', '少し<u>盛れて</u>見える'], build(s) {
      const W = 900, Hh = 500;
      const x0 = 120, x1 = 780, mx = x0 + (x1 - x0) * .3;
      const inner = `${H.mono(40, 56, 'PICK YOUR OWN FACE', { size: 18, ls: 4 })}${H.sans(W - 40, 56, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M${x0} 260H${x1}" stroke="${H.INK}" stroke-width="4"/>${[0, .2, .4, .6, .8, 1].map(t => `<path d="M${x0 + (x1 - x0) * t} 248V272" stroke="${H.INK}" stroke-width="3"/>`).join('')}
        ${H.mono(x0, 320, 'ACTUAL', { size: 20, anchor: 'middle' })}${H.sans(x0, 366, '実際の顔', { size: 30, anchor: 'middle' })}
        ${H.mono(x1, 320, 'ENHANCED', { size: 20, anchor: 'middle' })}${H.sans(x1, 366, '魅力的に加工', { size: 30, anchor: 'middle' })}
        <circle id="ep-d" cx="${mx}" cy="260" r="16" fill="${H.RED}" opacity="0"/><g id="ep-l" opacity="0">${H.leader(mx, 260, mx + 60, 130, 'PICKED AS "ME"', '自分だと選びがち', { id: 'ep-ll', color: H.RED })}</g>`;
      s.piece(H.clipping({ id: 'ew8', kicker: 'EPLEY · WHITCHURCH · 2008', lines: ['Mirror, Mirror on the Wall:', 'Enhancement in Self-Recognition'], note: 'Personality and Social Psychology Bulletin', h: 290, size: 36 }), { x: 100, y: 470, rot: -1.2, at: s.line(5, .05), w: 880 });
      s.tape(870, 450, 14, s.line(5, .4));
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 860, rot: 1, at: s.line(5, 1.6), w: W });
      s.show($('ep-d'), s.line(5, 4.6), { sfx: 'pin' }); s.show($('ep-l'), s.line(5, 5.0));
    } },
    /* 6 — camera distance (n07) */
    { line: 6, area: [2, 1], head: ['三つ目は、', '<u>近すぎる</u>距離'], build(s) {
      s.piece(`<img src="${PR('phone-sticker.png')}" width="330">`, { x: 50, y: 470, rot: -6, at: s.line(6, .05), w: 330 });
      const W = 640, Hh = 540;
      s.piece(H.sheet(topView(W, Hh), W, Hh), { x: 400, y: 470, rot: 1.5, at: s.line(6, .9), w: W });
      s.tape(380, 450, -8, s.line(6, 1.3));
      s.show($('tv-l'), s.line(6, 3.4), { sfx: 'pin' });
      s.piece(H.numeral({ label: '鼻の長さ（長く写る）', value: '0.0', unit: '％', note: '30cm・30人の平均 / 150cm比', w: 440, h: 330, color: H.RED, id: 'n64' }), { x: 50, y: 1040, rot: -2, at: s.line(6, 5.0), w: 440 });
      s.piece(H.numeral({ label: 'あごの長さ（短く写る）', value: '0', unit: '％', note: '同じ実験の測定', w: 400, h: 330, color: H.TEAL, id: 'n12' }), { x: 580, y: 1060, rot: 2.5, at: s.line(6, 7.0), w: 400 });
      s.count($('n64'), { from: 0, to: 6.4, at: s.line(6, 5.1), dur: 1.4, fmt: v => v.toFixed(1) });
      s.count($('n12'), { from: 0, to: 12, at: s.line(6, 7.1), dur: 1.4 });
    } },
    /* 7 — principle (n08): the hand mirror */
    { line: 7, area: [1, 1], head: ['鏡は、', '<u>慣れ</u>と盛り'], build(s) {
      s.piece(`<img src="${PR('handmirror-sticker.png')}" width="500">`, { x: 140, y: 470, rot: -4, at: s.line(7, .05), w: 500 });
      s.piece(H.hand('見慣れた向き ＋ 少し盛る', 44), { x: 130, y: 1280, rot: -3, at: s.line(7, 1.6), mode: 'write', dur: .9, shadow: false });
      s.piece(H.stamp('写真は素のまま', H.TEAL, 50), { x: 600, y: 700, rot: -7, at: s.line(7, 3.4), mode: 'pop' });
    } },
    /* 8 — takeaway (n09): the cover; then the camera pulls back over the whole desk */
    { line: 8, area: [0, 1], head: ['結論、', '<u>残念なのは</u>慣れ'], build(s) {
      s.piece(H.cover({ kicker: 'MIRROR × PHOTO', lines: ['残念なのは', '写真でなく', '慣れ。'], note: 'MIRROR IMAGE · SELF-ENHANCEMENT · LENS DISTANCE' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
    } },
  ],
});
