/* vox-index, desk edition (docs/runbooks/vox-desk-spec.md). Theme: why "doing nothing" (an index fund) beats most professionals.
   NOT investment advice; says so on screen and in the description. Sources: S&P Dow Jones Indices, SPIVA U.S. Year-End 2024
   (65 % of active large-cap U.S. equity funds underperformed the S&P 500 in 2024; over 15 years no category had a majority of
   active managers outperforming); W. F. Sharpe (1991) "The Arithmetic of Active Management", Financial Analysts Journal;
   P. A. Samuelson (1974) "Challenge to Judgment", Journal of Portfolio Management; Morningstar (2026) on Bogle's First Index
   Investment Trust (Aug 1976, raised $11.3 million against a $150 million goal, "Bogle's Folly"). Diagrams are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['プロが選んだ株より、何も選ばず、\n市場を丸ごと買うほうが、成績が良い。\n本当でしょうか。',
    '2024年、アメリカの大型株の\n投資信託の65％が、\n指数のS&P500に負けました。',
    '15年で見ても、どの分類でも、\n指数に勝てたのは半分未満です。',
    '理由は、算数です。\n参加者全員の成績を平均すると、\n市場の平均そのものになります。',
    '選んで売り買いする人も、\n平均すれば市場と同じ。そこから手数料を\n引かれる分、平均では負けるのです。',
    '1974年、経済学者のサミュエルソンは、\n指数をなぞる運用を作るべきだと\n書きました。',
    '2年後、ボーグルが、個人向けの最初の\nインデックスファンドを始めます。\n集まったのは目標の1割にも届かず、\n「ボーグルの愚行」と笑われました。',
    'ただし、必勝法ではありません。\n市場が下がれば、一緒に下がります。\n勝つのではなく、平均に負けないだけです。',
    'プロに勝とうとしないことが、\n多くのプロに勝つ方法だったのです。'],
  foot: '出典：S&P Dow Jones Indices「SPIVA U.S. Year-End 2024」、Sharpe (1991, Financial Analysts Journal)、Samuelson (1974, Journal of Portfolio Management)、Morningstar (2026)<br>投資の助言ではありません。元本割れのおそれがあります。図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['プロより、', '<u>何もしない</u>が勝つ？'], build(s) {
      s.piece(H.print(PR('city.jpg'), 940, 900, { caption: '金融街　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.piece(H.sticky([['プロが', 36, 700], ['選ぶ', 64]], 330, 250, 'pink'), { x: 90, y: 1120, rot: -5, at: s.line(0, 1.2), mode: 'pop', w: 330 });
      s.piece(H.sticky([['何も選ばず', 34, 700], ['丸ごと', 62]], 360, 260), { x: 620, y: 1100, rot: 5, at: s.line(0, 2.8), mode: 'pop', w: 360 });
    } },
    { line: 1, area: [1, 0], head: ['2024年、', 'プロの<u>65％</u>が負けた'], build(s) {
      s.piece(H.numeral({ label: '指数に負けた割合（2024年）', value: '0', unit: '％', note: '米国大型株のアクティブ投信 / S&P 500 と比較', w: 620, h: 420, color: H.RED, id: 'ix65' }), { x: 230, y: 520, rot: -2, at: s.line(1, .05), w: 620 });
      s.count($('ix65'), { from: 0, to: 65, at: s.line(1, 2.4), dur: 1.6 });
      s.piece(H.clipping({ id: 'spv', kicker: 'S&P DOW JONES INDICES · 2025', lines: ['SPIVA U.S. Scorecard', 'Year-End 2024'], underline: [50, 470, 0], note: '指数と、選んで運用する投資信託の成績比較', h: 270, size: 38 }), { x: 100, y: 1040, rot: 1.2, at: s.line(1, 1.0), w: 880 });
    } },
    { line: 2, area: [2, 0], head: ['15年で見ても、', '<u>半分未満</u>'], build(s) {
      const W = 920, Hh = 600, x0 = 260, x1 = 840, half = x0 + (x1 - x0) * .5;
      const rows = ['大型株', '中型株', '小型株', 'その他'];
      const inner = `${H.mono(40, 54, '15 YEARS · BEAT THE INDEX', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${rows.map((r, i) => `${H.sans(230, 150 + i * 100, r, { size: 32, anchor: 'end' })}<rect id="hb${i}" x="${x0}" y="${112 + i * 100}" width="${(x1 - x0) * (.12 + .07 * (i % 3))}" height="56" fill="${H.TEAL}"/>`).join('')}
        <path d="M${half} 90V520" stroke="${H.RED}" stroke-width="4" stroke-dasharray="10 8"/>${H.sans(half + 12, 560, '半分', { size: 30, color: H.RED })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 520, rot: 1, at: s.line(2, .05), w: W });
      s.tape(70, 502, -8, s.line(2, .4));
      [0, 1, 2, 3].forEach(i => s.grow($('hb' + i), s.line(2, .7 + i * .35), .4));
      s.piece(H.hand('どの分類も、届かない', 42), { x: 160, y: 1180, rot: -3, at: s.line(2, 2.6), mode: 'write', dur: .8, shadow: false });
    } },
    { line: 3, area: [3, 0], head: ['理由は、', '<u>算数</u>'], build(s) {
      s.piece(H.clipping({ id: 'shp', kicker: 'WILLIAM F. SHARPE · 1991', lines: ['The Arithmetic of', 'Active Management'], underline: [50, 420, 1], note: 'Financial Analysts Journal', h: 280, size: 38 }), { x: 100, y: 450, rot: -1.2, at: s.line(3, .05), w: 880 });
      s.draw($('shp-u'), s.line(3, 1.2), .55);
      const W = 900, Hh = 520;
      const inner = `${H.mono(40, 54, 'ALL INVESTORS = THE MARKET', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M60 210H${W - 60}" stroke="${H.INK}" stroke-width="5"/>${H.sans(70, 190, '市場の平均', { size: 30 })}
        <g id="ac1" opacity="0">${[150, 260, 380, 500, 620, 740].map((x, i) => `<circle cx="${x}" cy="${210 + [-70, 50, -30, 80, -60, 30][i]}" r="16" fill="${H.TEAL}"/>`).join('')}${H.sans(W - 70, 340, '選ぶ人の平均も、同じ', { size: 28, anchor: 'end', color: H.TEAL })}</g>
        <g id="ac2" opacity="0"><path d="M450 380V460" stroke="${H.RED}" stroke-width="6"/><path d="M450 476l-16 -26h32z" fill="${H.RED}"/>${H.sans(490, 440, '手数料の分、下がる', { size: 32, color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 790, rot: 1, at: s.line(3, 1.6), w: W });
      s.show($('ac1'), s.line(3, 3.0), { sfx: 'pin' });
      s.show($('ac2'), s.line(4, 2.6), { sfx: 'pin' });
    } },
    { line: 5, area: [3, 1], head: ['1974年、', '<u>経済学者</u>の提案'], build(s) {
      s.piece(H.clipping({ id: 'sam', kicker: 'PAUL A. SAMUELSON · 1974', lines: ['Challenge to Judgment'], underline: [50, 560, 0], note: 'Journal of Portfolio Management（創刊号）', h: 240, size: 46 }), { x: 100, y: 520, rot: 1.2, at: s.line(5, .05), w: 880 });
      s.tape(80, 500, -10, s.line(5, .4));
      s.draw($('sam-u'), s.line(5, 1.6), .55);
      s.piece(H.sticky([['指数を', 38, 700], ['なぞる運用を', 44]], 420, 290), { x: 520, y: 880, rot: 5, at: s.line(5, 3.2), mode: 'pop', w: 420 });
    } },
    { line: 6, area: [2, 1], head: ['1976年、', '<u>愚行</u>と笑われた'], build(s) {
      s.piece(H.bars({ id: 'bg', title: 'FIRST INDEX INVESTMENT TRUST · 1976（百万ドル）', items: [{ label: '目標', value: 150, text: '150', color: H.TEAL }, { label: '集まった額', value: 11.3, text: '11.3', color: H.RED }], max: 150, unit: '', w: 900 }), { x: 90, y: 500, rot: -1, at: s.line(6, .05), w: 900 });
      s.grow($('bg-b0'), s.line(6, 3.4), .5); s.grow($('bg-b1'), s.line(6, 4.6), .5);
      s.piece(H.sticky([['1976年', 60], ['ボーグル', 36, 700]], 360, 270, 'blue'), { x: 90, y: 1060, rot: -5, at: s.line(6, .8), mode: 'pop', w: 360 });
      s.piece(H.stamp('ボーグルの愚行', H.RED, 70), { x: 470, y: 1110, rot: -6, at: s.line(6, 6.4), mode: 'pop', w: 520 });
    } },
    { line: 7, area: [1, 1], head: ['ただし、', '<u>必勝法</u>ではない'], build(s) {
      const W = 900, Hh = 520;
      const pts = [[60, 300], [180, 250], [300, 320], [420, 200], [540, 380], [660, 330], [780, 260], [840, 290]];
      const inner = `${H.mono(40, 54, 'THE INDEX GOES DOWN TOO', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path id="mk" d="M${pts.map(p => p.join(' ')).join('L')}" fill="none" stroke="${H.INK}" stroke-width="5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <g id="dn" opacity="0"><circle cx="540" cy="380" r="20" fill="none" stroke="${H.RED}" stroke-width="5"/>${H.sans(540, 450, '一緒に下がる', { size: 32, anchor: 'middle', color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 480, rot: -1, at: s.line(7, .05), w: W });
      s.draw($('mk'), s.line(7, .6), 1.4);
      s.show($('dn'), s.line(7, 2.6), { sfx: 'pin' });
      s.piece(`<img src="${PR('coins-sticker.png')}" width="300">`, { x: 90, y: 1060, rot: -6, at: s.line(7, 1.2), w: 300 });
      s.piece(H.hand('勝つ、ではなく　負けない', 42), { x: 430, y: 1110, rot: -3, at: s.line(7, 4.6), mode: 'write', dur: .8, shadow: false });
      s.piece(H.sticky([['投資の助言では', 30, 700], ['ありません', 40]], 360, 230, 'pink'), { x: 560, y: 1200, rot: 4, at: s.line(7, 5.8), mode: 'pop', w: 360 });
    } },
    { line: 8, area: [0, 1], head: ['結論、', '<u>勝とうとしない</u>'], build(s) {
      s.piece(H.cover({ kicker: 'INDEX FUND', lines: ['勝とうと', 'しないのが', '勝ち方。'], note: 'SPIVA 2024 · SHARPE 1991 · BOGLE 1976' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
    } },
  ],
});
