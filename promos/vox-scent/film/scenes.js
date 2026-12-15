/* vox-scent, desk edition, beat style, NEXT-PLAN format + whisper hook. Plan: promos/vox-scent/PLAN.md.
   Sources: Wedekind, Seebeck, Bettens & Paepke (1995) Proc. R. Soc. B 260: men wore T-shirts for two nights, women rated the odours;
   MHC-dissimilar men smelled more pleasant and reminded women more often of their own current or former partners.
   Havlicek, Winternitz & Roberts (2020) Phil. Trans. R. Soc. B 375: meta-analysis with newer, larger studies, no significant link between
   MHC dissimilarity and odour preference. Hofer, Collins, Whillans & Chen (2018) JPSP 114(1): partner's shirt and stress; the cortisol
   difference appeared in women who correctly identified the scent as their partner's (Spengler et al. 2026 found the same pattern).
   All bars are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const rise = (s, el, at, dur, o = {}) => {   /* vertical bar grows up from its own bottom */
  el.style.transformBox = 'fill-box'; el.style.transformOrigin = '50% 100%';
  if (o.sfx) s.sfx(o.sfx, at, { gain: .6 });
  s.anim(tt => { const u = C((tt - at) / dur); el.style.transform = `scaleY(${EO(u).toFixed(4)})`; });
};

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['好きな人の服の匂い、\nこっそり嗅いだこと、ありますよね。\n理由があるんです。',
    '男性が2晩着たTシャツを、\n女性が嗅いで点をつける\n実験があります。',
    'すると女性は、自分と免疫の遺伝子が\n違う男性の匂いほど、\nいい匂いだと答えた。',
    'しかもその匂いは、\n今の恋人や昔の恋人を\n思い出させることが多かったのです。',
    'ところが、もっと大きな調べ直しでは、\n遺伝子と匂いの好みは、\nつながらなかった。',
    '別の実験では、恋人のシャツで\n体が落ち着いたのは、それが恋人の匂いだと\n気づいた女性でした。',
    'つまり答えは、遺伝子より、\nそれが好きな人の匂いだと分かっているから、\nいい匂いなのです。',
    '嗅いでいたあなたは、変じゃない。\n鼻は、相手が誰かを\n覚えているのです。'],
  foot: '出典：Wedekind ら (1995, Proc. R. Soc. B)、Havlíček, Winternitz & Roberts (2020, Phil. Trans. R. Soc. B)、Hofer ら (2018, JPSP)、Spengler ら (2026)<br>棒はすべて模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['好きな人の匂いは、', 'なぜ<u>いい匂い</u>なのか'], build(s) {
      s.punch('好きな人の\n匂いは\nなぜいい？', 0, { style: 'hold', veil: .45, dur: 2.0, y: 1180, size: 140, rot: -2 });
      s.piece(H.print(PR('shirt.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: -1.5, at: .05, w: 900 });
      s.tape(440, 410, -5, .3, 170);
      s.piece(H.sticky([['こっそり', 40, 700], ['嗅いだ', 80]], 400, 270, 'pink'), { x: 340, y: 1090, rot: -4, at: s.line(0, 2.2), mode: 'pop', w: 400 });
    } },
    { line: 1, area: [1, 0], head: ['2晩着たTシャツを、', '女性が<u>嗅ぐ</u>'], build(s) {
      s.piece(`<img src="${PR('jar-sticker.png')}" width="400">`, { x: 80, y: 470, rot: -6, at: s.line(1, .1), w: 400 });
      s.piece(H.sticky([['男性が', 40, 700], ['2晩着た', 74]], 400, 270, 'blue'), { x: 520, y: 500, rot: 5, at: s.line(1, .9), mode: 'pop', w: 400 });
      s.piece(H.sticky([['女性が', 40, 700], ['点をつける', 60]], 420, 270, ''), { x: 460, y: 860, rot: -4, at: s.line(1, 2.0), mode: 'pop', w: 420 });
    } },
    { line: 2, area: [2, 0], head: ['遺伝子が違うほど、', '<u>いい匂い</u>'], build(s) {
      const W = 920, Hh = 760;
      const inner = `${H.mono(40, 54, 'HOW GOOD IT SMELLS · 1995', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M120 600H${W - 60}" stroke="${H.INK}" stroke-width="3"/>
        <rect id="b1" x="190" y="440" width="220" height="160" fill="#9AA8B0"/>
        <rect id="b2" x="520" y="170" width="220" height="430" fill="${H.TEAL}"/>
        ${H.sans(300, 660, '免疫の遺伝子', { size: 30, anchor: 'middle', weight: 900 })}${H.sans(300, 705, '似ている', { size: 30, anchor: 'middle', weight: 900 })}
        ${H.sans(630, 660, '免疫の遺伝子', { size: 30, anchor: 'middle', weight: 900, color: H.TEAL })}${H.sans(630, 705, '違う', { size: 30, anchor: 'middle', weight: 900, color: H.TEAL })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 460, rot: 1, at: s.line(2, .05), w: W });
      rise(s, $('b1'), s.line(2, 1.2), .5, { sfx: 'pop' });
      rise(s, $('b2'), s.line(2, 2.0), .8, { sfx: 'swish' });
    } },
    { line: 3, area: [3, 0], head: ['その匂いは、', '<u>恋人</u>を思い出させた'], build(s) {
      const W = 920, Hh = 660;
      const inner = `${H.mono(40, 54, 'IT REMINDED ME OF…', { size: 17, ls: 4 })}
        <g id="r1" opacity="0"><rect x="80" y="130" width="760" height="130" rx="65" fill="#F3E6B8"/>${H.sans(W / 2, 220, '今の恋人', { size: 64, anchor: 'middle', weight: 900 })}</g>
        <g id="r2" opacity="0"><rect x="80" y="310" width="760" height="130" rx="65" fill="#F6D5D0"/>${H.sans(W / 2, 400, '昔の恋人', { size: 64, anchor: 'middle', weight: 900 })}</g>
        <g id="r3" opacity="0">${H.sans(W / 2, 560, '遺伝子が違う人の匂いほど', { size: 42, anchor: 'middle', weight: 900, color: H.TEAL })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: -1, at: s.line(3, .05), w: W });
      s.show($('r1'), s.line(3, 1.2), { sfx: 'pop' }); s.show($('r2'), s.line(3, 1.8), { sfx: 'pop' }); s.show($('r3'), s.line(3, 3.0));
    } },
    { line: 4, area: [3, 1], head: ['大きく調べ直すと、', '<u>つながらない</u>'], build(s) {
      const W = 920, Hh = 760;
      const inner = `${H.mono(40, 54, 'LATER, BIGGER STUDIES', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M120 600H${W - 60}" stroke="${H.INK}" stroke-width="3"/>
        <rect id="c1" x="190" y="320" width="220" height="280" fill="#9AA8B0"/>
        <rect id="c2" x="520" y="320" width="220" height="280" fill="${H.TEAL}"/>
        ${H.sans(300, 660, '似ている', { size: 32, anchor: 'middle', weight: 900 })}${H.sans(630, 660, '違う', { size: 32, anchor: 'middle', weight: 900, color: H.TEAL })}
        <g id="eq" opacity="0">${H.sans(465, 470, '＝', { size: 110, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 460, rot: 1, at: s.line(4, .05), w: W });
      rise(s, $('c1'), s.line(4, 1.4), .6, { sfx: 'pop' }); rise(s, $('c2'), s.line(4, 1.9), .6, { sfx: 'pop' });
      s.show($('eq'), s.line(4, 3.2), { sfx: 'hit', gain: .6 });
      s.punch('つながらない', s.line(4, 3.2), { y: 1340, size: 130 });
    } },
    { line: 5, area: [2, 1], head: ['恋人の匂いだと気づくと、', '体が<u>落ち着いた</u>'], build(s) {
      const W = 920, Hh = 700;
      const inner = `${H.mono(40, 54, "PARTNER'S SHIRT · HOW CALM THE BODY WAS", { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(60, 215, '気づかなかった', { size: 36, weight: 900, color: '#999' })}<rect id="k1" x="380" y="170" width="200" height="64" fill="#9AA8B0"/>
        ${H.sans(60, 375, '恋人だと気づいた', { size: 36, weight: 900 })}<rect id="k2" x="380" y="330" width="470" height="64" fill="${H.TEAL}"/>
        <g id="kl" opacity="0">${H.rule(80, W - 80, 480)}${H.sans(W / 2, 590, '効いたのは「あの人だ」', { size: 54, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: -1, at: s.line(5, .05), w: W });
      s.grow($('k1'), s.line(5, 1.6), .5); s.grow($('k2'), s.line(5, 3.6), .8);
      s.show($('kl'), s.line(5, 4.6), { sfx: 'thud' });
    } },
    { line: 6, area: [1, 1], head: ['答えは、好きな人だと', '<u>分かる</u>から'], build(s) {
      const W = 880, Hh = 660;
      const inner = `${H.mono(40, 54, 'THE ANSWER', { size: 17, ls: 4 })}
        <g id="a1" opacity="0">${H.sans(W / 2, 190, '遺伝子', { size: 70, anchor: 'middle', weight: 900, color: '#999' })}<path d="M300 165H580" stroke="${H.INK}" stroke-width="8"/></g>
        <g id="a2" opacity="0">${H.rule(80, W - 80, 290)}${H.sans(W / 2, 400, '好きな人の匂いだと', { size: 60, anchor: 'middle', weight: 900 })}${H.sans(W / 2, 520, '分かっているから', { size: 72, anchor: 'middle', weight: 900, color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 500, rot: -1, at: s.line(6, .05), w: W });
      s.show($('a1'), s.line(6, 1.0), { sfx: 'hit', gain: .6 }); s.show($('a2'), s.line(6, 2.6), { sfx: 'thud' });
      s.punch('分かるから', s.line(6, 3.6), { y: 1340, size: 150, color: H.RED });
    } },
    { line: 7, area: [0, 1], head: ['嗅いでいたあなたは、', '<u>変</u>じゃない'], build(s) {
      s.piece(H.print(PR('shirt.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: 1.5, at: s.line(7, .05), w: 900 });
      s.piece(H.sticky([['鼻は', 40, 700], ['覚えている', 64]], 460, 270, ''), { x: 300, y: 1090, rot: 4, at: s.line(7, 2.2), mode: 'pop', w: 460 });
    } },
  ],
});
