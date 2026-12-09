/* vox-crash2 (diagram remake of vox-crash, owner feedback 2026-12-09: show HOW the value drops). Plan: promos/vox-crash2/PLAN.md. Theme: when the market crashes, whose pocket does the money go into? NOT investment advice.
   Sources: 日経平均プロフィル（日経）2024 年 8 月の解説 and SBI 証券 (2024-08-05: -4,451.28 yen, -12.40 %, largest point drop on record;
   2024-08-06 morning session +2,957.90 yen); CNN Money / NASDAQ / Motley Fool on market cap = shares × last traded price (a fall is a
   repricing, not cash moving); short sellers profit from falls; margin investors may be forced to sell (allabout, excite).
   The 1,000-share case is a worked example, computed. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
/* Nikkei 225 closes: 2024-08-02 35,909.70 / 2024-08-05 31,458.42 / 2024-08-06 morning session 34,416.32 (+2,957.90) */
const NK = [['8/2', 35909.70], ['8/5', 31458.42], ['8/6 午前', 34416.32]];
function nikkei(W, Hh, n, idp) {
  const x = i => 170 + i * 250, y = v => 520 - (v - 30000) / 7000 * 400;
  const grid = [30000, 32000, 34000, 36000].map(v => `<path d="M120 ${y(v)}H${W - 40}" stroke="${H.INK}" stroke-width="1" opacity=".25"/>${H.mono(112, y(v) + 6, v.toLocaleString(), { size: 15, anchor: 'end' })}`).join('');
  const segs = [];
  for (let i = 0; i < n - 1; i++) segs.push(`<path id="${idp}s${i}" d="M${x(i)} ${y(NK[i][1])}L${x(i + 1)} ${y(NK[i + 1][1])}" stroke="${i === 0 ? H.RED : H.TEAL}" stroke-width="7" fill="none" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`);
  const dots = NK.slice(0, n).map((p, i) => `<g id="${idp}d${i}" opacity="${i ? 0 : 1}"><circle cx="${x(i)}" cy="${y(p[1])}" r="11" fill="${H.INK}"/>${H.sans(x(i), 575, p[0], { size: 26, anchor: 'middle' })}${H.mono(x(i) + (i === 1 ? 0 : 0), y(p[1]) + (i === 1 ? 40 : -22), Math.round(p[1]).toLocaleString() + '円', { size: 18, anchor: 'middle' })}</g>`).join('');
  const br = (i, j, c, label, id) => { const xx = x(j) + 40, y0 = y(NK[i][1]), y1 = y(NK[j][1]);
    return `<g id="${id}" opacity="0"><path d="M${x(i)} ${y0}H${xx + 10}" stroke="${c}" stroke-width="2" stroke-dasharray="6 6"/><path d="M${xx} ${y0}V${y1}" stroke="${c}" stroke-width="5"/><path d="M${xx - 12} ${y0}h24M${xx - 12} ${y1}h24" stroke="${c}" stroke-width="5"/>${H.sans(xx + 22, (y0 + y1) / 2 + 14, label, { size: 40, color: c })}</g>`; };
  return `${H.mono(40, 50, 'NIKKEI 225 · 2024', { size: 17, ls: 4 })}${H.sans(W - 40, 50, '終値（8/6は前引け）', { anchor: 'end', size: 20, weight: 500 })}${grid}${segs.join('')}${dots}
    ${br(0, 1, H.RED, '−4,451円', idp + 'b0')}${n > 2 ? br(1, 2, H.TEAL, '+2,958円', idp + 'b1') : ''}`;
}
/* ten bars of 100 shares at 1,000 yen = 100,000 yen each; one trade at 900 yen re-prices all of them to 90,000 yen */
function tenBars(W) {
  const bx = i => 110 + i * 78, bw = 54, base = 560, top10 = 160, top9 = 360;
  let out = `${H.mono(40, 50, '1,000 SHARES = 10 × 100 SHARES', { size: 17, ls: 4 })}${H.sans(W - 40, 50, '計算例', { anchor: 'end', size: 20, weight: 500 })}
    ${H.mono(96, top10 + 6, '10万円', { size: 17, anchor: 'end' })}${H.mono(96, top9 + 6, '9万円', { size: 17, anchor: 'end', color: H.RED })}
    ${H.mono(96, base + 6, '8万円', { size: 17, anchor: 'end' })}<path d="M100 ${base}H${W - 40}" stroke="${H.INK}" stroke-width="3"/>
    <path d="M100 ${base + 40}l12 -8l12 8l12 -8l12 8" fill="none" stroke="${H.INK}" stroke-width="2"/>${H.mono(160, base + 46, '縦軸は8万円から（途中を省略）', { size: 15 })}`;
  for (let i = 0; i < 10; i++) {
    const c = i === 0 ? H.RED : H.TEAL;
    out += `<rect x="${bx(i)}" y="${top9}" width="${bw}" height="${base - top9}" fill="${c}" opacity=".9"/>
      <rect id="cap${i}" x="${bx(i)}" y="${top10}" width="${bw}" height="${top9 - top10}" fill="${c}" opacity=".9"/>
      <rect id="gh${i}" x="${bx(i)}" y="${top10}" width="${bw}" height="${top9 - top10}" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="5 4" opacity="0"/>
      <path id="cut${i}" d="M${bx(i) - 8} ${top9 + 6}L${bx(i) + bw + 8} ${top9 - 6}" stroke="${H.INK}" stroke-width="4" opacity="0"/>
      ${H.mono(bx(i) + bw / 2, base + 24, '100株', { size: 15, anchor: 'middle' })}`;
  }
  out += `<g id="tr0" opacity="0">${H.sans(bx(0) + bw / 2, 115, '売買あり', { size: 26, anchor: 'middle', color: H.RED })}${H.sans(bx(0) + bw / 2, 140, '1株だけ900円', { size: 18, anchor: 'middle', color: H.RED })}</g>
    <g id="tr1" opacity="0">${H.sans(bx(5) + bw / 2, 120, '売買していない9本も、9万円に', { size: 28, anchor: 'middle', color: H.TEAL })}</g>
    <path id="l9" d="M${bx(0)} ${top9}H${bx(9) + bw + 20}" stroke="${H.RED}" stroke-width="3" stroke-dasharray="10 7" opacity="0"/>
    <g id="sum" opacity="0">${H.sans(W / 2, 660, '合計 100万円 → 90万円（−10万円）', { size: 36, anchor: 'middle', color: H.RED })}</g>`;
  return out;
}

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
      const W = 940, Hh = 620;
      s.piece(H.sheet(nikkei(W, Hh, 2, 'a'), W, Hh), { x: 70, y: 480, rot: -1, at: s.line(1, .05), w: W });
      s.tape(60, 462, -8, s.line(1, .4));
      s.draw($('as0'), s.line(1, 3.0), 1.0); s.show($('ad1'), s.line(1, 3.9));
      s.show($('ab0'), s.line(1, 4.6), { sfx: 'stamp' });
      s.piece(H.hand('巨額の資産が消えた', 42), { x: 120, y: 1150, rot: -3, at: s.line(2, 1.0), mode: 'write', dur: .7, shadow: false });
      s.piece(H.sticky([['じゃあ、', 34, 700], ['どこへ消えた？', 46]], 430, 280), { x: 540, y: 1120, rot: 5, at: s.line(2, 3.4), mode: 'pop', w: 430 });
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
      const W = 940, Hh = 680;
      s.piece(H.sheet(tenBars(W), W, 700), { x: 70, y: 480, rot: -1, at: s.line(4, .05), w: W });
      s.tape(60, 462, -8, s.line(4, .4)); s.tape(880, 470, 12, s.line(4, .5));
      const tA = s.line(4, 3.4), tB = s.line(5, 1.6), step = .28;
      s.show($('tr0'), s.line(4, 1.6), { sfx: 'pin' });
      s.show($('cut0'), tA, { d: .08, sfx: 'slap' }); s.show($('l9'), tA + .5, { d: .3 });
      for (let i = 1; i < 10; i++) s.show($('cut' + i), tB + (i - 1) * step, { d: .06, sfx: i % 3 === 1 ? 'slap' : undefined });
      s.show($('tr1'), tB + 9 * step + .2, { sfx: 'pin' });
      s.show($('sum'), s.line(5, 6.6), { sfx: 'stamp' });
      s.anim(t => { for (let i = 0; i < 10; i++) { const tc = i === 0 ? tA : tB + (i - 1) * step, k = Math.max(0, Math.min(1, (t - tc - .08) / .35));
        const cap = document.getElementById('cap' + i), gh = document.getElementById('gh' + i), cut = document.getElementById('cut' + i);
        if (cap) { cap.setAttribute('opacity', (.9 * (1 - k)).toFixed(3)); cap.setAttribute('transform', `translate(${(k * 14).toFixed(1)} ${(-k * 26).toFixed(1)}) rotate(${(k * 12).toFixed(1)} ${cap.getAttribute('x')} ${cap.getAttribute('y')})`); }
        if (gh) gh.setAttribute('opacity', (k * .8).toFixed(3));
        if (cut && t > tc + .6) cut.setAttribute('opacity', '0'); } });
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
      const W = 940, Hh = 620;
      s.piece(H.sheet(nikkei(W, Hh, 3, 'r'), W, Hh), { x: 70, y: 480, rot: 1, at: s.line(8, .05), w: W });
      s.tape(60, 462, -8, s.line(8, .4));
      s.draw($('rs0'), s.line(8, .3), .5); s.show($('rd1'), s.line(8, .6));
      s.draw($('rs1'), s.line(8, 2.4), 1.0); s.show($('rd2'), s.line(8, 3.3)); s.show($('rb1'), s.line(8, 3.9), { sfx: 'stamp' });
      s.piece(H.sticky([['投資の助言では', 30, 700], ['ありません', 40]], 360, 230, 'pink'), { x: 560, y: 1140, rot: 4, at: s.line(8, 4.6), mode: 'pop', w: 360 });
    } },
    { line: 9, area: [0, 1], head: ['結論、', '<u>売った瞬間</u>に損になる'], build(s) {
      s.piece(H.cover({ kicker: 'MARKET CRASH', lines: ['盗まれた', 'のではない', '目盛りだ'], note: 'PRICE = LAST TRADE · 2024-08-05 · −4,451 YEN' }), { x: 110, y: 420, rot: -2, at: s.line(9, .05), w: 860 });
      s.tape(450, 395, 4, s.line(9, .45), 170);
    } },
  ],
});
