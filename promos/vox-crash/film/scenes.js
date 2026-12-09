/* vox-crash, desk edition. Plan: promos/vox-crash/PLAN.md. Theme: when the market crashes, whose pocket does the money go into? NOT investment advice.
   Sources: 日経平均プロフィル（日経）2024 年 8 月の解説 and SBI 証券 (2024-08-05: -4,451.28 yen, -12.40 %, largest point drop on record;
   2024-08-06 morning session +2,957.90 yen); CNN Money / NASDAQ / Motley Fool on market cap = shares × last traded price (a fall is a
   repricing, not cash moving); short sellers profit from falls; margin investors may be forced to sell (allabout, excite).
   The 1,000-share case is a worked example, computed. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['株が暴落して、あなたの資産が減った。\nでも、その消えたお金は、実は、\n誰のポケットにも入っていません。',
    '2024年8月5日。日経平均は\n1日で4,451円下がり、\n下げ幅は、過去最大になりました。',
    '画面は真っ赤。巨額の資産が消えた、\nと報じられる。じゃあ、そのお金は、\nどこへ行ったのか。',
    '鍵は、株の値段の決まり方です。\n値段は、最後に売り買いが成立した、\nその1回で決まります。',
    '例えば、1,000株ある会社で、\n1株だけが、1,000円から\n900円で売買されたとします。',
    'すると、残りの999株も、全部900円で\n数え直される。動いたお金は900円なのに、\n評価額は10万円減るのです。',
    '消えたのは、お金ではなく、\n値段という目盛りでした。',
    'ただし、得をする人もいます。\n株を借りて先に売る、空売りをした人は、\n下がるほど儲かる。逆に、借金で\n買っていた人は、底値で売らされることも。',
    '目盛りは、戻ることもあります。\n翌日の日経平均は、午前だけで、\n約3,000円戻しました。',
    'あなたの損は、誰かに奪われたわけではない。\n売った瞬間に、初めて、\n本物の損になるのです。'],
  foot: '出典：日経平均プロフィル、SBI証券（2024年8月5日・6日の値動き）、CNN Money・NASDAQ・Motley Fool（時価総額の仕組み）<br>投資の助言ではありません。元本割れのおそれがあります。1,000株の話は計算例。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['暴落で消えたお金、', '<u>誰のポケット</u>に？'], build(s) {
      s.piece(H.print(PR('floor.jpg'), 940, 900, { caption: '暴落の翌朝（イメージ）　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.piece(H.sticky([['誰のポケットにも', 32, 700], ['入っていない', 48]], 430, 280, 'pink'), { x: 550, y: 1100, rot: 5, at: s.line(0, 4.2), mode: 'pop', w: 430 });
    } },
    { line: 1, area: [1, 0], head: ['2024年8月5日、', '<u>過去最大</u>の下げ'], build(s) {
      s.piece(H.numeral({ label: '日経平均　1日の下げ幅', value: '−0,000', unit: '円', note: '終値31,458円 / 12.40％安 / 過去最大の下げ幅', w: 700, h: 440, color: H.RED, id: 'nk' }), { x: 190, y: 520, rot: -2, at: s.line(1, .05), w: 700 });
      s.count($('nk'), { from: 0, to: 4451, at: s.line(1, 2.4), dur: 1.8, fmt: v => '−' + Math.round(v).toLocaleString() });
      s.piece(H.sticky([['じゃあ、', 34, 700], ['どこへ消えた？', 46]], 430, 280), { x: 330, y: 1060, rot: -4, at: s.line(2, 3.4), mode: 'pop', w: 430 });
      s.piece(H.hand('巨額の資産が消えた', 42), { x: 120, y: 1000, rot: -3, at: s.line(2, 1.0), mode: 'write', dur: .7, shadow: false });
    } },
    { line: 3, area: [2, 0], head: ['値段は、', '<u>最後の1回</u>で決まる'], build(s) {
      const W = 940, Hh = 620;
      const ticks = [1000, 1000, 990, 1000, 980, 960, 950, 930, 900];
      const pts = ticks.map((v, i) => [90 + i * 95, 520 - (v - 880) * 3]);
      const inner = `${H.mono(40, 54, 'TRADES IN ONE DAY', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M70 540H${W - 50}" stroke="${H.INK}" stroke-width="3"/>
        ${pts.map((p, i) => `<g id="tk${i}" opacity="0"><circle cx="${p[0]}" cy="${p[1]}" r="${i === pts.length - 1 ? 18 : 10}" fill="${i === pts.length - 1 ? H.RED : H.TEAL}"/></g>`).join('')}
        <g id="tkl" opacity="0">${H.sans(pts[8][0] - 20, pts[8][1] + 60, '最後の1回 → これが「値段」', { size: 32, anchor: 'end', color: H.RED })}</g>
        ${H.sans(90, 590, '売り買いが成立した順', { size: 24 })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 70, y: 520, rot: 1, at: s.line(3, .05), w: W });
      s.tape(60, 502, -8, s.line(3, .4));
      ticks.forEach((_, i) => s.show($('tk' + i), s.line(3, .8 + i * .3)));
      s.show($('tkl'), s.line(3, 4.0), { sfx: 'pin' });
    } },
    { line: 4, area: [3, 0], head: ['1株の売買で、', '<u>全部</u>が数え直される'], build(s) {
      const W = 940, Hh = 700, cols = 40, cw = 20, ch = 20;
      const grid = Array.from({ length: 1000 }, (_, i) => `<rect x="${70 + (i % cols) * cw}" y="${110 + Math.floor(i / cols) * ch}" width="${cw - 3}" height="${ch - 3}" fill="${i === 0 ? H.RED : H.TEAL}" ${i === 0 ? 'id="one"' : ''} opacity="${i === 0 ? 1 : .55}"/>`).join('');
      const inner = `${H.mono(40, 54, '1,000 SHARES · WORKED EXAMPLE', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '計算例', { anchor: 'end', size: 20, weight: 500 })}
        <g id="grd">${grid}</g><g id="grdR" opacity="0">${Array.from({ length: 1000 }, (_, i) => `<rect x="${70 + (i % cols) * cw}" y="${110 + Math.floor(i / cols) * ch}" width="${cw - 3}" height="${ch - 3}" fill="${H.RED}" opacity=".8"/>`).join('')}</g>
        <g id="rv" opacity="0">${H.sans(70, 640, '動いたお金：900円', { size: 34, color: H.RED })}${H.sans(W - 60, 640, '評価額：100万円 → 90万円', { size: 34, anchor: 'end' })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 70, y: 470, rot: -1, at: s.line(4, .05), w: W });
      s.tape(60, 452, -8, s.line(4, .4)); s.tape(880, 460, 12, s.line(4, .5));
      s.show($('grdR'), s.line(5, 1.2), { d: 1.0, sfx: 'pin' });
      s.show($('rv'), s.line(5, 3.6), { sfx: 'stamp' });
      s.piece(H.numeral({ label: '消えた評価額', value: '0', unit: '万円', note: '1,000株 × 100円', w: 400, h: 300, color: H.RED, id: 'ten' }), { x: 600, y: 1170, rot: 3, at: s.line(5, 4.4), w: 400 });
      s.count($('ten'), { from: 0, to: 10, at: s.line(5, 4.6), dur: 1.0 });
    } },
    { line: 6, area: [3, 1], head: ['消えたのは、', '<u>目盛り</u>'], build(s) {
      const W = 900, Hh = 520;
      const inner = `${H.mono(40, 54, 'MONEY vs PRICE', { size: 17, ls: 4 })}
        <rect x="120" y="140" width="40" height="300" fill="none" stroke="${H.INK}" stroke-width="4"/>${Array.from({ length: 11 }, (_, i) => `<path d="M160 ${140 + i * 30}h${i % 5 ? 20 : 40}" stroke="${H.INK}" stroke-width="3"/>`).join('')}
        <path id="mk" d="M110 200H240" stroke="${H.RED}" stroke-width="8"/>${H.sans(300, 230, '値段 ＝ 目盛り', { size: 44 })}${H.sans(300, 320, 'お金そのものは', { size: 36, color: H.TEAL })}${H.sans(300, 380, 'ほとんど動いていない', { size: 36, color: H.TEAL })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 560, rot: 1, at: s.line(6, .05), w: W });
      s.anim(t => { const t0 = s.line(6, .4), k = Math.max(0, Math.min(1, (t - t0) / 1.0)); const m = document.getElementById('mk'); if (m) m.setAttribute('transform', `translate(0 ${(k * 180).toFixed(1)})`); });
    } },
    { line: 7, area: [2, 1], head: ['得する人、', '<u>売らされる</u>人'], build(s) {
      const card = (title, sub, c) => `${H.sans(40, 90, title, { size: 46, color: c })}${H.sans(40, 160, sub, { size: 30 })}`;
      s.piece(H.sheet(card('空売り', '株を借りて先に売る → 下がるほど儲かる', H.TEAL), 880, 220), { x: 100, y: 520, rot: -1.2, at: s.line(7, 1.0), w: 880 });
      s.piece(H.sheet(card('借金で買った人', '追加のお金を求められ、底値で売らされることも', H.RED), 880, 220), { x: 100, y: 800, rot: 1, at: s.line(7, 5.4), w: 880 });
      s.tape(80, 500, -10, s.line(7, 1.4)); s.tape(880, 780, 12, s.line(7, 5.8));
    } },
    { line: 8, area: [1, 1], head: ['目盛りは、', '<u>戻る</u>こともある'], build(s) {
      s.piece(H.numeral({ label: '翌日（8月6日）午前だけで', value: '+0,000', unit: '円', note: '前引け +2,957円（上昇）', w: 700, h: 440, color: H.TEAL, id: 'up' }), { x: 190, y: 540, rot: 2, at: s.line(8, .05), w: 700 });
      s.count($('up'), { from: 0, to: 2957, at: s.line(8, 2.0), dur: 1.6, fmt: v => '+' + Math.round(v).toLocaleString() });
      s.piece(H.sticky([['投資の助言では', 30, 700], ['ありません', 40]], 360, 230, 'pink'), { x: 560, y: 1080, rot: 4, at: s.line(8, 3.6), mode: 'pop', w: 360 });
    } },
    { line: 9, area: [0, 1], head: ['結論、', '<u>売った瞬間</u>に損になる'], build(s) {
      s.piece(H.cover({ kicker: 'MARKET CRASH', lines: ['盗まれた', 'のではない', '目盛りだ'], note: 'PRICE = LAST TRADE · 2024-08-05 · −4,451 YEN' }), { x: 110, y: 420, rot: -2, at: s.line(9, .05), w: 860 });
      s.tape(450, 395, 4, s.line(9, .45), 170);
    } },
  ],
});
