/* vox-sixty, desk edition (docs/runbooks/vox-desk-spec.md). Theme: why an hour has 60 minutes.
   Facts: why 60 was chosen is not known for certain; ease of division is the usual explanation ("理由の一つとされる").
   Sexagesimal counting from Mesopotamia (Sumerians, then Babylonians; around 2000 BC or earlier, "四千年ほど前").
   Greek astronomy took it over; Ptolemy (2nd century, Almagest) divided degrees into 60 and again 60; the Latin
   partes minutae primae / secundae gave "minute" and "second". Clocks showing minutes appeared near the end of the
   16th century. Sources: NIST, Scientific American, Live Science (secondary). Divisor counts are computed below. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const divs = n => Array.from({ length: n }, (_, i) => i + 1).filter(d => n % d === 0);

function divisorSheet(W) {
  const row = (y, n, color, id) => { const d = divs(n), w = 62;
    return `<g id="${id}" opacity="0">${H.serif(40, y + 46, String(n), { size: 64, color })}${H.sans(150, y + 40, 'を割り切れる数', { size: 22 })}
      ${d.map((v, i) => `<rect x="${150 + i * (w + 4)}" y="${y + 60}" width="${w}" height="54" fill="${color}" opacity=".9"/>${H.sans(150 + i * (w + 4) + w / 2, y + 98, String(v), { size: 26, anchor: 'middle', color: '#EFE8D8' })}`).join('')}
      ${H.sans(W - 40, y + 40, d.length + '個', { size: 34, anchor: 'end', color })}</g>`; };
  return `${H.mono(40, 50, 'DIVISORS · COMPUTED', { size: 17, ls: 4 })}${row(80, 10, H.TEAL, 'd10')}${row(250, 60, H.RED, 'd60')}`;
}

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['1日は24時間、1時間は60分。\nなぜ、10や100では\nないのでしょう。',
    '理由の一つとされるのが、割り切りやすさ。\n60は、2でも、3でも、4でも、\n5でも、6でも割り切れます。',
    '60をひとまとまりに数えたのは、\n古代メソポタミア。\n4000年ほど前の、60進法です。',
    'この数え方は、\n古代ギリシャの天文学に\n受け継がれました。',
    '2世紀の天文学者プトレマイオスは、\n角度の1度を60に分け、\nそれをさらに60に分けました。',
    'のちのラテン語訳で、\n最初の小さな部分はミヌタ・プリマ、\n二番目はセクンダと呼ばれます。',
    'これが、ミニットとセカンド。\n英語で分と秒を表す言葉の語源です。',
    'ただ、時計が分を刻むようになったのは、\nずっと後。\n16世紀の終わりごろです。',
    '毎日見る時計の目盛りは、\n4000年前から続く、\n割り算の工夫なのです。'],
  foot: '出典：NIST（時間の単位の歴史）、Scientific American、Live Science。60が選ばれた理由は確定していない（割り切りやすさは有力な説明）<br>約数は計算。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['1時間は、', '<u>なぜ</u>60分？'], build(s) {
      s.piece(`<img src="${PR('watch-sticker.png')}" width="760">`, { x: 160, y: 440, rot: -4, at: .1, w: 760 });
      s.piece(H.sticky([['10や100では', 36, 700], ['ないの？', 60]], 400, 280, 'pink'), { x: 590, y: 1110, rot: 5, at: s.line(0, 3.0), mode: 'pop', w: 400 });
    } },
    { line: 1, area: [1, 0], head: ['60は、', '<u>割り切れる</u>数'], build(s) {
      const W = 940, Hh = 460;
      s.piece(H.sheet(divisorSheet(W), W, Hh), { x: 70, y: 500, rot: -1, at: s.line(1, .05), w: W });
      s.tape(60, 482, -8, s.line(1, .4));
      s.show($('d10'), s.line(1, 1.2), { sfx: 'pin' }); s.show($('d60'), s.line(1, 3.0), { sfx: 'pin' });
      s.piece(H.hand('2・3・4・5・6、全部OK', 42), { x: 140, y: 1100, rot: -3, at: s.line(1, 5.0), mode: 'write', dur: .8, shadow: false });
    } },
    { line: 2, area: [2, 0], head: ['古代メソポタミアの', '<u>60進法</u>'], build(s) {
      const W = 900, Hh = 440;
      const inner = `${H.mono(40, 54, 'BASE 60 · EXAMPLE', { size: 18, ls: 4 })}${H.sans(W - 40, 54, '例（イメージ）', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(W / 2, 170, '60 ごとに、次の位へ上がる', { size: 38, anchor: 'middle' })}
        ${H.serif(W / 2, 320, '1×60 + 30 = 90', { size: 80, anchor: 'middle', color: H.RED })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 520, rot: 1.2, at: s.line(2, .05), w: W });
      s.tape(80, 502, -8, s.line(2, .4));
      s.piece(H.sticky([['約4000年前', 52], ['メソポタミア', 34, 700]], 420, 290, 'blue'), { x: 120, y: 1050, rot: -5, at: s.line(2, 2.0), mode: 'pop', w: 420 });
    } },
    { line: 3, area: [3, 0], head: ['ギリシャの天文学へ、', '1度を<u>60</u>に'], build(s) {
      s.piece(H.print(PR('astrolabe.jpg'), 480, 620, { caption: '天文の道具　AI生成イメージ' }), { x: 50, y: 450, rot: -3, at: s.line(3, .05), w: 480 });
      s.tape(240, 432, -5, s.line(3, .4));
      const W = 520, Hh = 640;
      const seg = (y, n, c, id) => `<g id="${id}" opacity="0"><path d="M40 ${y}H${W - 40}" stroke="${c}" stroke-width="4"/>${Array.from({ length: n + 1 }, (_, i) => `<path d="M${(40 + i * (W - 80) / n).toFixed(1)} ${y - (i % 10 ? 10 : 22)}V${y}" stroke="${c}" stroke-width="2"/>`).join('')}</g>`;
      const inner = `${H.mono(30, 50, '1 DEGREE', { size: 16, ls: 3 })}${H.sans(W - 30, 50, '模式図', { anchor: 'end', size: 18, weight: 500 })}
        <path d="M40 150H${W - 40}" stroke="${H.INK}" stroke-width="6"/>${H.sans(W / 2, 120, '1度', { size: 34, anchor: 'middle' })}
        ${seg(300, 60, H.RED, 'm60')}<g id="m60t" opacity="0">${H.sans(W / 2, 360, '60に分ける ＝ 1つ目', { size: 28, anchor: 'middle', color: H.RED })}</g>
        ${seg(480, 60, H.TEAL, 's60')}<g id="s60t" opacity="0">${H.sans(W / 2, 540, 'さらに60に ＝ 2つ目', { size: 28, anchor: 'middle', color: H.TEAL })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 500, y: 700, rot: 2, at: s.line(4, .05), w: W });
      s.show($('m60'), s.line(4, 2.4), { sfx: 'pin' }); s.show($('m60t'), s.line(4, 2.6));
      s.show($('s60'), s.line(4, 4.2), { sfx: 'pin' }); s.show($('s60t'), s.line(4, 4.4));
      s.piece(H.sticky([['2世紀', 56], ['プトレマイオス', 30, 700]], 380, 270), { x: 70, y: 1130, rot: -5, at: s.line(4, .8), mode: 'pop', w: 380 });
    } },
    { line: 5, area: [3, 1], head: ['ラテン語で、', '<u>1つ目と2つ目</u>'], build(s) {
      s.piece(H.clipping({ id: 'lat', kicker: 'LATIN TRANSLATION', lines: ['partes minutae primae', 'partes minutae secundae'], underline: [50, 470, 1], note: '最初の小さな部分 / 二番目の小さな部分', h: 320, size: 40 }), { x: 100, y: 520, rot: -1.2, at: s.line(5, .05), w: 880 });
      s.tape(870, 500, 12, s.line(5, .4));
      s.draw($('lat-u'), s.line(5, 3.4), .55);
    } },
    { line: 6, area: [2, 1], head: ['分と秒の', '<u>語源</u>'], build(s) {
      const W = 900, Hh = 560;
      const inner = `${H.mono(40, 54, 'ETYMOLOGY', { size: 18, ls: 4 })}
        ${H.serif(80, 210, 'minutae', { size: 54 })}${H.sans(470, 205, '→', { size: 50 })}${H.serif(560, 210, 'minute', { size: 64, color: H.RED })}${H.sans(560, 270, '分', { size: 36, color: H.RED })}
        <g id="sec" opacity="0">${H.serif(80, 420, 'secundae', { size: 54 })}${H.sans(470, 415, '→', { size: 50 })}${H.serif(560, 420, 'second', { size: 64, color: H.TEAL })}${H.sans(560, 480, '秒', { size: 36, color: H.TEAL })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 520, rot: 1, at: s.line(6, .05), w: W });
      s.tape(80, 502, -8, s.line(6, .4));
      s.show($('sec'), s.line(6, 1.4), { sfx: 'pin' });
      s.piece(H.stamp('語源', H.RED, 100), { x: 620, y: 1120, rot: -7, at: s.line(6, 2.6), mode: 'pop', w: 320 });
    } },
    { line: 7, area: [1, 1], head: ['時計が分を刻むのは、', '<u>ずっと後</u>'], build(s) {
      s.piece(H.timeline({ id: 'tl', title: 'TIMELINE', events: [{ date: '約4000年前', label: '60進法', sub: '古代メソポタミア' }, { date: '2世紀', label: '1度を60に、さらに60に', sub: 'プトレマイオス' }, { date: '16世紀末', label: '分を刻む時計', sub: '時間の「分」が日常に', key: true }], w: 800, h: 880 }), { x: 140, y: 480, rot: -1, at: s.line(7, .05), w: 800 });
      s.tape(500, 462, 4, s.line(7, .4));
      [0, 1, 2].forEach(i => s.show($('tl-e' + i), s.line(7, .5 + i * 1.1), { sfx: 'pin' }));
    } },
    { line: 8, area: [0, 1], head: ['結論、', '<u>割り算</u>の工夫'], build(s) {
      s.piece(H.cover({ kicker: 'SIXTY', lines: ['目盛りは、', '4000年前の', '割り算。'], note: 'BASE 60 · PTOLEMY · MINUTE · SECOND' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
    } },
  ],
});
