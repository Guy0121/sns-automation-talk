/* vox-ugly, desk edition (docs/runbooks/vox-desk-spec.md). Theme: are people with "unusual" taste in faces real? Taste is about half personal.
   Sources: J. Hönekopp (2006) J. Exp. Psychol.: Human Perception and Performance 32(2):199-209 (31 raters, 77 faces, 7-point scale,
   re-rated one week later; private and shared taste contributed about equally); L. Germine et al. (2015) Current Biology
   "Individual aesthetic preferences for faces are shaped mostly by environments, not genes" (547 MZ + 214 DZ same-sex twin pairs;
   two random people agreed 48 %; variance 22 % genes, 0 % shared environment, 78 % unshared environment and measurement error).
   No real face is shown or judged; the faces are schematic. The word is quoted as a colloquial term only. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const face = (cx, cy, r, k) => { const m = ['M-12 12Q0 22 12 12', 'M-11 15H11', 'M-10 10Q0 24 10 10Z', 'M-12 16Q0 8 12 16'][k % 4];
  return `<g transform="translate(${cx} ${cy}) scale(${r / 30})"><circle r="30" fill="#EADBB8" stroke="${H.INK}" stroke-width="3"/><circle cx="-11" cy="-6" r="3.5" fill="${H.INK}"/><circle cx="11" cy="-6" r="3.5" fill="${H.INK}"/><path d="${m}" fill="none" stroke="${H.INK}" stroke-width="3" stroke-linecap="round"/></g>`; };

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['世間でいう美人に、ぴんとこない。\nいわゆる「B専」は、\n本当にいるのでしょうか。',
    '研究によると、顔の好みの、\nおよそ半分は、\nその人だけのものです。',
    '2006年の実験では、31人が、\n77枚の顔写真を7段階で採点し、\n1週間後に、もう一度採点しました。',
    '自分自身との一致と、他人との一致を\n比べると、みんなに共通する好みと、\nその人だけの好みは、ほぼ同じ重さでした。',
    '2015年、アメリカの研究チームは、\n1500人ほどの双子に、\n顔の好みを答えてもらいました。',
    'でたらめに選んだ2人の好みが\n一致したのは、48％。\n一卵性の双子でさえ、かなり違いました。',
    '好みの違いのうち、遺伝で説明できたのは\n約2割。家族で共有する環境は、ほぼゼロ。\n残りは、その人だけの経験や、\n測定の誤差でした。',
    'みんなに共通する好みも、\n確かにあります。\nでも、それは半分だけです。',
    '「B専」は、変わり者ではありません。\n好みの半分は、もともと、\n一人ひとり違うのです。'],
  foot: '出典：Hönekopp (2006, J. Exp. Psychol.: Human Perception and Performance)、Germine ら (2015, Current Biology：一卵性547組・二卵性214組の双子)<br>顔の絵と図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['「B専」は、', '<u>本当に</u>いる？'], build(s) {
      s.piece(H.print(PR('prints.jpg'), 940, 900, { caption: '写真　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.piece(H.sticky([['世間の美人に', 34, 700], ['ぴんとこない', 50]], 420, 270, 'pink'), { x: 560, y: 1110, rot: 5, at: s.line(0, 1.4), mode: 'pop', w: 420 });
    } },
    { line: 1, area: [1, 0], head: ['顔の好みの', '<u>半分</u>は、自分だけ'], build(s) {
      s.piece(H.numeral({ label: '「その人だけ」の好み', value: '0', unit: '％', note: 'およそ半分（Hönekopp 2006 ほか）', w: 620, h: 420, color: H.RED, id: 'ug50' }), { x: 230, y: 540, rot: -2, at: s.line(1, .05), w: 620 });
      s.count($('ug50'), { from: 0, to: 50, at: s.line(1, 1.6), dur: 1.4 });
      s.piece(H.hand('約', 60), { x: 170, y: 640, rot: -6, at: s.line(1, 2.4), mode: 'write', dur: .4, shadow: false });
    } },
    { line: 2, area: [2, 0], head: ['77枚の顔を、', '<u>2回</u>採点'], build(s) {
      s.piece(H.clipping({ id: 'hon', kicker: 'J. HÖNEKOPP · 2006', lines: ['Once more: is beauty in', 'the eye of the beholder?'], underline: [50, 520, 1], note: 'J. Exp. Psychol.: Human Perception and Performance', h: 280, size: 36 }), { x: 100, y: 450, rot: 1.2, at: s.line(2, .05), w: 880 });
      s.tape(80, 430, -10, s.line(2, .4));
      const W = 900, Hh = 500;
      const grid = Array.from({ length: 21 }, (_, i) => face(80 + (i % 7) * 118, 130 + Math.floor(i / 7) * 92, 30, i)).join('');
      const inner = `${H.mono(40, 54, '77 FACES · 7-POINT SCALE', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}${grid}
        <g id="hw" opacity="0">${H.sans(W / 2, 450, '31人が採点 → 1週間後に、もう一度', { size: 32, anchor: 'middle', color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 790, rot: -1, at: s.line(2, 1.4), w: W });
      s.show($('hw'), s.line(2, 4.4), { sfx: 'pin' });
    } },
    { line: 3, area: [3, 0], head: ['共通の好みと、', '<u>同じ重さ</u>'], build(s) {
      const W = 920, Hh = 560;
      const inner = `${H.mono(40, 54, 'SHARED TASTE vs PRIVATE TASTE', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(300, 190, 'みんなに共通', { size: 34, anchor: 'end', color: H.TEAL })}<rect id="sh1" x="320" y="150" width="440" height="66" fill="${H.TEAL}"/>
        ${H.sans(300, 330, 'その人だけ', { size: 34, anchor: 'end', color: H.RED })}<rect id="sh2" x="320" y="290" width="440" height="66" fill="${H.RED}"/>
        <g id="eq" opacity="0">${H.sans(W / 2, 470, 'ほぼ同じ重さ', { size: 44, anchor: 'middle' })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 560, rot: 1, at: s.line(3, .05), w: W });
      s.tape(70, 542, -8, s.line(3, .4));
      s.grow($('sh1'), s.line(3, 2.4), .5); s.grow($('sh2'), s.line(3, 3.6), .5);
      s.show($('eq'), s.line(3, 5.2), { sfx: 'pin' });
    } },
    { line: 4, area: [3, 1], head: ['2015年、', '<u>双子</u>で確かめる'], build(s) {
      s.piece(H.clipping({ id: 'grm', kicker: 'GERMINE ET AL. · 2015', lines: ['Individual Aesthetic Preferences', 'for Faces Are Shaped Mostly by', 'Environments, Not Genes'], underline: [50, 520, 2], note: 'Current Biology', h: 330, size: 32 }), { x: 100, y: 450, rot: -1.2, at: s.line(4, .05), w: 880 });
      s.tape(870, 430, 12, s.line(4, .4));
      s.piece(`<img src="${PR('pears-sticker.png')}" width="460">`, { x: 90, y: 860, rot: -4, at: s.line(4, 1.6), w: 460 });
      s.piece(H.sticky([['双子', 60], ['一卵性547組', 28, 700], ['二卵性214組', 28, 700]], 380, 330, 'blue'), { x: 590, y: 880, rot: 5, at: s.line(4, 2.8), mode: 'pop', w: 380 });
    } },
    { line: 5, area: [2, 1], head: ['好みの一致は、', '<u>半分</u>ほど'], build(s) {
      s.piece(H.numeral({ label: 'でたらめに選んだ2人の好みの一致', value: '0', unit: '％', note: 'Germine ら 2015', w: 640, h: 420, color: H.TEAL, id: 'ug48' }), { x: 220, y: 520, rot: 2, at: s.line(5, .05), w: 640 });
      s.count($('ug48'), { from: 0, to: 48, at: s.line(5, 1.8), dur: 1.4 });
      s.piece(H.hand('一卵性の双子でも、かなり違う', 40), { x: 120, y: 1100, rot: -3, at: s.line(5, 4.2), mode: 'write', dur: .8, shadow: false });
    } },
    { line: 6, area: [1, 1], head: ['好みを作るのは、', '<u>経験</u>'], build(s) {
      s.piece(H.bars({ id: 'gv', title: '好みの違いを説明する割合（％）', items: [{ label: '遺伝', value: 22, text: '22', color: H.TEAL }, { label: '家族で共有する環境', value: 0, text: '0', color: H.INK }, { label: '本人だけの経験・誤差', value: 78, text: '78', color: H.RED }], max: 100, unit: '', w: 900 }), { x: 90, y: 520, rot: -1, at: s.line(6, .05), w: 900 });
      s.grow($('gv-b0'), s.line(6, 1.6), .5); s.grow($('gv-b2'), s.line(6, 6.0), .5);
    } },
    { line: 7, area: [0, 1], head: ['結論、', '好みは<u>人の数だけ</u>'], build(s) {
      s.piece(H.cover({ kicker: 'BEAUTY & THE BEHOLDER', lines: ['好みの', '半分は、', '人による。'], note: 'HÖNEKOPP 2006 · GERMINE 2015' }), { x: 110, y: 420, rot: -2, at: s.line(7, .05), w: 860 });
      s.tape(450, 395, 4, s.line(7, .45), 170);
    } },
  ],
});
