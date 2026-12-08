/* vox-bsen, desk edition (docs/runbooks/vox-desk-spec.md). Remake of vox-ugly (owner request 2026-12-08: go deeper — what is
   "beauty", what is "B", how many, and why). Sources:
   Langlois & Roggman (1990) Psychological Science "Attractive faces are only average" (composites more attractive than almost all
   component faces); Rhodes (2006) Annual Review of Psychology (averageness, symmetry, sexual dimorphism are attractive across cultures);
   OkCupid / C. Rudder (2011) "The Mathematics of Beauty" (women whose looks drew more divided ratings from men received more messages;
   a blog analysis, not peer-reviewed — said so on screen); Germine et al. (2015) Current Biology (twins; 22 % genes);
   Kniffin & Wilson (2004) Evolution and Human Behavior (liked/respected people rated more physically attractive by those who knew them);
   Nelson & Morrison (2005) Psychological Science (hungry men rated a heavier female body as more attractive; one later study found no effect);
   Little et al. (2001) Proc. R. Soc. B (women who rate themselves attractive prefer more masculine and symmetric faces; later results mixed).
   Not used: parental imprinting (Perrett 2002, not replicated in 2025), "trauma" (no study found), Japanese prevalence surveys (none found).
   Faces and bodies are schematic drawings; the photo is reused from vox-ugly (AI-made). */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const arr = (x0, y0, x1, y1, c = H.INK) => { const a = Math.atan2(y1 - y0, x1 - x0), h = 16;
  return `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M${x1} ${y1}L${(x1 - h * Math.cos(a - .45)).toFixed(1)} ${(y1 - h * Math.sin(a - .45)).toFixed(1)}M${x1} ${y1}L${(x1 - h * Math.cos(a + .45)).toFixed(1)} ${(y1 - h * Math.sin(a + .45)).toFixed(1)}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`; };
/* a schematic face: eye spacing, eye height offset (asymmetry), jaw width */
const face = (cx, cy, r, o = {}) => { const ex = (o.ex ?? 13) * r / 30, asy = (o.asy ?? 0) * r / 30, jw = o.jw ?? 1, op = o.op ?? 1;
  return `<g transform="translate(${cx} ${cy})" opacity="${op}"><ellipse rx="${(28 * jw * r / 30).toFixed(1)}" ry="${(34 * r / 30).toFixed(1)}" fill="#EADBB8" stroke="${H.INK}" stroke-width="${(3 * r / 30).toFixed(1)}"/>
    <circle cx="${-ex}" cy="${(-6 * r / 30 - asy).toFixed(1)}" r="${(3.6 * r / 30).toFixed(1)}" fill="${H.INK}"/><circle cx="${ex}" cy="${(-6 * r / 30 + asy).toFixed(1)}" r="${(3.6 * r / 30).toFixed(1)}" fill="${H.INK}"/>
    <path d="M${-10 * r / 30} ${16 * r / 30 + asy}Q0 ${24 * r / 30} ${10 * r / 30} ${16 * r / 30 - asy}" fill="none" stroke="${H.INK}" stroke-width="${(3 * r / 30).toFixed(1)}" stroke-linecap="round"/></g>`; };
const body = (cx, base, w, h, c) => `<g transform="translate(${cx} ${base})"><circle cy="${-h - 26}" r="24" fill="${c}"/><path d="M${-w / 2} 0Q${-w / 2 - 10} ${-h / 2} ${-w / 3} ${-h}H${w / 3}Q${w / 2 + 10} ${-h / 2} ${w / 2} 0Z" fill="${c}"/></g>`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['世間の美人より、なぜか崩れた顔に惹かれる。\nいわゆる「B専」。そもそも、\n美人とBは、何が違うのでしょう。',
    '1990年の研究では、たくさんの顔を重ねた\n平均顔が、元のほとんどの顔より、\n美しいと評価されました。',
    '美人の条件は、平均に近いこと、\n左右対称なこと、男らしさや\n女らしさがはっきりしていること。\nBとは、そこから外れた顔です。',
    'では、外れた顔を好む人は、\nどれくらいいるのか。出会い系サイトの\n分析では、男性の評価が割れる女性ほど、\n多くのメッセージを受け取っていました。',
    '全員がそこそこと思う顔より、\n「好き」と「無理」に割れる顔のほうが、\n選ばれていたのです。',
    'なぜ、外れた顔を好きになるのか。\n双子の研究では、好みの違いのうち、\n遺伝で説明できたのは、約2割でした。',
    '効いていたのは、経験です。\n好かれ、尊敬されている人ほど、\n知り合いには、顔まで\n美しく見えていました。',
    '状態でも変わります。空腹の男性は、\n満腹の男性より、太めの女性の体を、\n魅力的だと評価しました。',
    '自分を魅力的だと思う女性ほど、\n男らしく左右対称な顔を好む、\nという報告もあります。',
    '好みを決めるのは、遺伝より、経験と、\nその時の状態と、自分の立ち位置。\nあなたが惹かれる顔は、\nあなたが生きてきた跡なのです。'],
  foot: '出典：Langlois & Roggman (1990)、Rhodes (2006, Annu. Rev. Psychol.)、OkCupid「The Mathematics of Beauty」(2011, 査読なしの分析)、Germine ら (2015)、Kniffin & Wilson (2004)、Nelson & Morrison (2005)、Little ら (2001)<br>顔と体の絵は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['「B専」は、なぜ', '<u>崩れた顔</u>に惹かれる？'], build(s) {
      s.piece(H.print(PR('prints.jpg'), 940, 900, { caption: '写真　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.piece(H.sticky([['美人', 64], ['と', 34, 700], ['B', 64]], 300, 300, 'pink'), { x: 650, y: 1090, rot: 6, at: s.line(0, 4.4), mode: 'pop', w: 300 });
    } },
    { line: 1, area: [1, 0], head: ['美人とは、', '<u>平均</u>の顔'], build(s) {
      s.piece(H.clipping({ id: 'lr', kicker: 'LANGLOIS & ROGGMAN · 1990', lines: ['Attractive Faces', 'Are Only Average'], underline: [50, 420, 1], note: 'Psychological Science', h: 280, size: 40 }), { x: 100, y: 450, rot: 1.2, at: s.line(1, .05), w: 880 });
      s.tape(80, 430, -10, s.line(1, .4));
      const W = 900, Hh = 500;
      const vars = [{ ex: 10, asy: 3, jw: 1.15 }, { ex: 16, asy: -2, jw: .9 }, { ex: 12, asy: -4, jw: 1.05 }, { ex: 15, asy: 2, jw: .95 }];
      const inner = `${H.mono(40, 54, 'COMPOSITE FACE', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${vars.map((v, i) => face(110 + (i % 2) * 150, 170 + Math.floor(i / 2) * 180, 52, v)).join('')}
        <g id="cmp" opacity="0">${arr(400, 260, 540, 260)}${H.sans(470, 235, '重ねる', { size: 26, anchor: 'middle' })}${face(690, 260, 110, { ex: 13, asy: 0, jw: 1 })}${H.sans(690, 440, '平均顔 → 美しい', { size: 32, anchor: 'middle', color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 790, rot: -1, at: s.line(1, 1.2), w: W });
      s.show($('cmp'), s.line(1, 3.0), { sfx: 'pin' });
    } },
    { line: 2, area: [2, 0], head: ['美人の条件は、', '<u>3つ</u>'], build(s) {
      const W = 940, Hh = 760;
      const row = (y, id, t, sub, f1, f2) => `<g id="${id}" opacity="0">${H.sans(60, y, t, { size: 40 })}${H.sans(60, y + 44, sub, { size: 24, color: '#6B6258' })}${face(620, y - 6, 46, f1)}${H.sans(705, y + 4, '⇔', { size: 34, anchor: 'middle' })}${face(800, y - 6, 46, f2)}</g>`;
      const inner = `${H.mono(40, 54, 'AVERAGENESS · SYMMETRY · DIMORPHISM', { size: 16, ls: 3 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(620, 110, '美人', { size: 26, anchor: 'middle', color: H.TEAL })}${H.sans(800, 110, 'B', { size: 26, anchor: 'middle', color: H.RED })}
        ${row(200, 'c1', '① 平均に近い', '目や輪郭の配置が真ん中', {}, { ex: 18, jw: 1.25 })}
        ${row(380, 'c2', '② 左右対称', '左右の目の高さがそろう', {}, { asy: 6 })}
        ${row(560, 'c3', '③ 性差がはっきり', '男らしさ・女らしさ', { jw: .9 }, { jw: 1.05 })}
        <g id="cb" opacity="0">${H.sans(W / 2, 700, 'B ＝ ここから外れた顔', { size: 40, anchor: 'middle', color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 70, y: 470, rot: 1, at: s.line(2, .05), w: W });
      s.tape(60, 452, -8, s.line(2, .4));
      ['c1', 'c2', 'c3'].forEach((id, i) => s.show($(id), s.line(2, 1.0 + i * 1.6), { sfx: 'pin' }));
      s.show($('cb'), s.line(2, 6.4), { sfx: 'stamp' });
    } },
    { line: 3, area: [3, 0], head: ['評価が割れる顔ほど、', '<u>選ばれる</u>'], build(s) {
      s.piece(H.clipping({ id: 'okc', kicker: 'OKCUPID · 2011', lines: ['The Mathematics of Beauty'], underline: [50, 600, 0], note: '出会い系サイトの分析（査読なし）', h: 230, size: 42 }), { x: 100, y: 450, rot: -1.2, at: s.line(3, .05), w: 880 });
      s.draw($('okc-u'), s.line(3, 3.0), .55);
      const W = 920, Hh = 560;
      const hist = (x0, vals, c) => vals.map((v, i) => `<rect x="${x0 + i * 52}" y="${430 - v * 26}" width="44" height="${v * 26}" fill="${c}"/>`).join('');
      const inner = `${H.mono(40, 54, 'RATINGS OF HER LOOKS', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <g id="ha" opacity="0">${hist(60, [1, 3, 9, 3, 1], H.TEAL)}${H.sans(190, 480, '全員そこそこ', { size: 30, anchor: 'middle', color: H.TEAL })}${H.sans(190, 520, 'メッセージ 少', { size: 26, anchor: 'middle' })}</g>
        <g id="hb" opacity="0">${hist(520, [5, 2, 1, 2, 7], H.RED)}${H.sans(650, 480, '「好き」と「無理」に割れる', { size: 30, anchor: 'middle', color: H.RED })}${H.sans(650, 520, 'メッセージ 多', { size: 26, anchor: 'middle' })}</g>
        ${H.sans(60, 120, '低い ← 評価 → 高い', { size: 22 })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 720, rot: 1, at: s.line(3, 4.4), w: W });
      s.show($('ha'), s.line(4, .4), { sfx: 'pin' }); s.show($('hb'), s.line(4, 2.0), { sfx: 'pin' });
    } },
    { line: 5, area: [3, 1], head: ['遺伝で決まるのは、', '<u>約2割</u>'], build(s) {
      s.piece(H.bars({ id: 'gv', title: '顔の好みの違いを説明する割合（％）· 双子研究', items: [{ label: '遺伝', value: 22, text: '22', color: H.TEAL }, { label: '家族の環境', value: 0, text: '0', color: H.INK }, { label: '本人だけの経験・誤差', value: 78, text: '78', color: H.RED }], max: 100, unit: '', w: 900 }), { x: 90, y: 520, rot: -1, at: s.line(5, .05), w: 900 });
      s.grow($('gv-b0'), s.line(5, 3.6), .5); s.grow($('gv-b2'), s.line(5, 4.6), .5);
      s.piece(H.sticky([['Germine ら', 32, 700], ['2015', 56]], 330, 250, 'blue'), { x: 620, y: 1060, rot: 5, at: s.line(5, 1.4), mode: 'pop', w: 330 });
    } },
    { line: 6, area: [2, 1], head: ['知るほど、', '<u>美しく</u>見える'], build(s) {
      s.piece(H.clipping({ id: 'kw', kicker: 'KNIFFIN & WILSON · 2004', lines: ['The effect of nonphysical traits', 'on the perception of', 'physical attractiveness'], underline: [50, 470, 0], note: 'Evolution and Human Behavior', h: 330, size: 32 }), { x: 100, y: 450, rot: 1.2, at: s.line(6, .05), w: 880 });
      s.tape(80, 430, -10, s.line(6, .4));
      const W = 880, Hh = 400;
      const inner = `${H.mono(40, 50, 'STRANGERS vs FRIENDS', { size: 17, ls: 4 })}${H.sans(W - 40, 50, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${face(170, 220, 70, { asy: 4, jw: 1.15 })}
        <path d="M290 160H${W - 60}" stroke="${H.INK}" stroke-width="2" stroke-dasharray="4 6"/>${H.sans(300, 200, '初対面の人の採点', { size: 28 })}<rect id="kw1" x="300" y="215" width="180" height="40" fill="${H.TEAL}"/>
        ${H.sans(300, 300, '好き・尊敬する知り合いの採点', { size: 28, color: H.RED })}<rect id="kw2" x="300" y="315" width="430" height="40" fill="${H.RED}"/>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 840, rot: -1, at: s.line(6, 1.6), w: W });
      s.grow($('kw1'), s.line(6, 2.8), .4); s.grow($('kw2'), s.line(6, 4.2), .5);
    } },
    { line: 7, area: [1, 1], head: ['空腹なら、', '<u>太め</u>が好き'], build(s) {
      const W = 900, Hh = 560;
      const inner = `${H.mono(40, 54, 'HUNGRY vs FULL · NELSON & MORRISON 2005', { size: 16, ls: 3 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${body(220, 430, 110, 220, '#8A8F98')}${body(640, 430, 190, 220, H.RED)}
        ${H.sans(220, 490, '満腹の男性の好み', { size: 30, anchor: 'middle' })}<g id="hg" opacity="0">${H.sans(640, 490, '空腹の男性の好み', { size: 30, anchor: 'middle', color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 480, rot: -1, at: s.line(7, .05), w: W });
      s.tape(80, 462, -8, s.line(7, .4));
      s.show($('hg'), s.line(7, 3.0), { sfx: 'pin' });
      s.piece(H.sticky([['自分の評価でも', 30, 700], ['好みが動く', 46]], 400, 280, 'blue'), { x: 110, y: 1080, rot: -5, at: s.line(8, .2), mode: 'pop', w: 400 });
      s.piece(H.hand('Little ら 2001', 40), { x: 560, y: 1160, rot: -3, at: s.line(8, 1.6), mode: 'write', dur: .6, shadow: false });
    } },
    { line: 9, area: [0, 1], head: ['結論、', '好みは<u>生きた跡</u>'], build(s) {
      s.piece(H.cover({ kicker: 'WHO LIKES "B"', lines: ['好みは、', '生きてきた', '跡。'], note: 'EXPERIENCE · STATE · SELF-IMAGE > GENES' }), { x: 110, y: 420, rot: -2, at: s.line(9, .05), w: 860 });
      s.tape(450, 395, 4, s.line(9, .45), 170);
    } },
  ],
});
