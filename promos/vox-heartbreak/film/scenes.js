/* TEMPLATE — desk-style explainer short (see docs/runbooks/vox-desk-spec.md). Copied by `make.py new <slug>`.
   Replace every 「…」 text and every TODO. Keep: one idea per scene, one hero piece per screen, headline <= 9 chars on line 2.
   Narration: 9 lines (n01..n09) -> scenes below use s.line(i, seconds-after-line-start) so everything follows the voice.
   Desk: 4 x 2 screens. Camera path: top row left->right, bottom row right->left, ends on the cover at [0,1], then pulls back. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;   // print_fx outputs (duotone prints, stickers); see print.json

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',   // shared desk paper; replace only if the theme needs another surface
  desk: [4, 2],
  hook: true,                                            // one low boom under the first piece
  outro: { after: .25, dur: 1.9 },                       // pull back over the whole desk after the last line
  /* Subtitles: hand-set line breaks at phrase boundaries, <= 18 full-width chars per line, 2 lines (3 only if unavoidable).
     Use digits (1569年, 14倍) even when the narration text spells them in kanji for the voice. */
  subs: ['「問いの1行目、\n問いの2行目」', '「意外な事実」', '「出典」', '「仕組み1」', '「仕組み2」', '「証拠」', '「結果」', '「原理」', '「結論」'],
  foot: '出典：TODO（一次資料）<br>写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  async prepare() { /* load data here, e.g. G = await VOXGEO.load(); compute projections, values, ratios */ },
  scenes: [
    /* 1 HOOK (line n01) — the most surprising picture within the first seconds */
    { line: 0, area: [0, 0], head: ['見出しの小さい行、', '<u>キーワード</u>？'], build(s) {
      s.piece(H.print(PR('hero.jpg'), 940, 900, { caption: 'TODO キャプション　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.piece(H.ring(420, 300), { x: 330, y: 700, at: s.line(0, 1.2), mode: 'write', dur: .6, shadow: false });
      s.piece(H.hand('TODO 手書きメモ', 40) + H.arrow(10, 60, -60, 140), { x: 640, y: 1240, at: s.line(0, 1.9), mode: 'write', dur: .6, shadow: false });
    } },
    /* 2 TWIST (n02) — one big number */
    { line: 1, area: [1, 0], head: ['でも実際は、', '<u>数字</u>が違う'], build(s) {
      s.piece(H.print(PR('context.jpg'), 900, 520, { caption: 'TODO　AI生成イメージ' }), { x: 90, y: 460, rot: 1.5, at: s.line(1, .05), w: 900 });
      s.tape(440, 440, -5, s.line(1, .4));
      s.piece(H.numeral({ label: 'TODO ラベル', value: '14', unit: '倍', note: 'TODO 計算式 a ÷ b' }), { x: 600, y: 1040, rot: 3, at: s.line(1, 1.6), w: 380 });
    } },
    /* 3 SOURCE (n03) — the document / person / event, as a clipping + a sticky date */
    { line: 2, area: [2, 0], head: ['始まりは、', '<u>一枚の記録</u>'], build(s) {
      s.piece(H.clipping({ id: 'src', kicker: 'TODO AUTHOR · PLACE · YEAR', lines: ['TODO title line 1', 'TODO title line 2'], underline: [46, 380, 0], note: 'TODO 出典の書誌' }), { x: 100, y: 520, rot: -1.5, at: s.line(2, .1), w: 880 });
      s.draw($('src-u'), s.line(2, 1.4), .55);
      s.piece(H.sticky([['1569年', 58], ['TODO', 32, 700], ['TODO', 44]]), { x: 640, y: 900, rot: 6, at: s.line(2, 2.0), mode: 'pop', w: 330 });
    } },
    /* 4 MECHANISM (n04, n05) — one diagram sheet (custom SVG) next to a detail print */
    { line: 3, area: [3, 0], head: ['仕組みは、', '<u>ここ</u>にある'], build(s) {
      s.piece(H.print(PR('detail.jpg'), 480, 620, { caption: 'AI生成イメージ' }), { x: 50, y: 450, rot: -3, at: s.line(3, .05), w: 480 });
      const W = 560, Hh = 640;
      const diagram = `${H.sans(40, 70, 'TODO 図のタイトル')}${H.rule(40, W - 40, 90)}
        <path id="mech" d="M80 520 C 200 200, 360 600, 480 220" fill="none" stroke="${H.RED}" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        ${H.leader(480, 220, 380, 150, 'TODO', 'TODO 注記', { id: 'mech-l' })}`;
      s.piece(H.sheet(diagram, W, Hh), { x: 470, y: 700, rot: 2, at: s.line(3, .8), w: W });
      s.draw($('mech'), s.line(4, .3), 1.2);
      s.show($('mech-l'), s.line(4, 1.6), { sfx: 'pin' });
    } },
    /* 5 EVIDENCE (n06) — bars or a table with computed values */
    { line: 5, area: [3, 1], head: ['数字で見ると、', '<u>差は歴然</u>'], build(s) {
      s.piece(H.bars({ id: 'ev', title: 'TODO 比較の題', items: [{ label: 'A', value: 14, text: '14' }, { label: 'B', value: 1, text: '1' }] }), { x: 110, y: 520, rot: -1, at: s.line(5, .1), w: 860 });
      s.grow($('ev-b0'), s.line(5, 1.0)); s.grow($('ev-b1'), s.line(5, 1.4));
    } },
    /* 6 CONSEQUENCE (n07) — a timeline */
    { line: 6, area: [2, 1], head: ['その結果、', '<u>こう変わった</u>'], build(s) {
      const ev = [{ date: '1954', label: 'TODO 出来事', key: true }, { date: '1955', label: 'TODO' }, { date: '1958', label: 'TODO', sub: 'TODO 補足' }];
      s.piece(H.timeline({ id: 'tl', title: 'TODO 年表の題', events: ev, w: 620, h: 860 }), { x: 230, y: 470, rot: 1.2, at: s.line(6, .05), w: 620 });
      ev.forEach((e, i) => s.show($('tl-e' + i), s.line(6, .8 + i * .7), { sfx: 'pin' }));
    } },
    /* 7 PRINCIPLE (n08) — one tactile object (sticker) and a handwritten rule */
    { line: 7, area: [1, 1], head: ['つまり、', '<u>原理</u>はひとつ'], build(s) {
      s.piece(`<img src="${PR('object-sticker.png')}" width="760">`, { x: 160, y: 470, rot: -5, at: s.line(7, .05), w: 760 });
      s.piece(H.hand('TODO 原理を一言で', 42), { x: 110, y: 1300, at: s.line(7, 1.4), mode: 'write', dur: .8, shadow: false });
      s.piece(H.stamp('TODO'), { x: 700, y: 560, rot: -8, at: s.line(7, 2.2), mode: 'pop' });
    } },
    /* 8 TAKEAWAY (n09) — the cover sheet; then the camera pulls back over the whole desk */
    { line: 8, area: [0, 1], head: ['結論の小さい行、', '<u>結論のキーワード</u>'], build(s) {
      s.piece(H.cover({ kicker: 'TODO SUBJECT · YEAR', lines: ['TODO', 'TODO', 'TODO。'], note: 'TODO data line' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
    } },
  ],
});
