/* vox-concrete v2, desk edition (docs/runbooks/vox-desk-spec.md). Theme: "I want to leave something behind" sounds shallow because
   the talk is low-resolution: nothing appears in the listener's head. Evidence told with its procedure.
   Sources: Stephens, Silbert & Hasson (2010) PNAS, speaker-listener neural coupling (unrehearsed prom story, 11 listeners, coupling
   tracks comprehension); González et al. (2006) NeuroImage, "Reading cinnamon activates olfactory brain regions"; Rozenblit & Keil
   (2002) Cognitive Science, illusion of explanatory depth (zipper, rate - explain - re-rate); Shimada Shinsuke, 『自己プロデュース力』
   (2009) - paraphrased, labelled as such, no direct quote. Diagrams are schematic and say so; example sentence/words say 例. */
const { H, C, EO, EI, L, $, rnd } = DESK;
const PR = n => `../build/print/${n}`;
const PAPER = '#F2EAD3';
const tx = (x, y, lines, size, o = {}) => lines.map((l, i) => H.sans(x, y + i * size * 1.38, l, { size, ...o })).join('');

/* speaker and listener lines: the listener's is the speaker's, a little late (schematic) */
function waves(W) {
  const f = x => Math.sin(x / 38) * 22 + Math.sin(x / 15 + 1) * 12 + Math.sin(x / 83 + 2) * 18;
  const mk = (y, lag) => { let d = ''; for (let x = 70; x <= W - 150; x += 3) d += (x === 70 ? 'M' : 'L') + x + ' ' + (y - f(x - lag)).toFixed(1); return d; };
  return `${H.mono(40, 58, 'SPEAKER AND LISTENER · SCHEMATIC', { size: 17, ls: 3, color: PAPER })}${H.sans(W - 40, 58, '模式図', { anchor: 'end', size: 20, weight: 500, color: PAPER })}
    <path id="wsp" d="${mk(190, 0)}" fill="none" stroke="#F06A55" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
    <path id="wli" d="${mk(360, 60)}" fill="none" stroke="#7FC4D9" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
    <g id="wl" opacity="0">${H.sans(70, 120, '話し手（プロムの話）', { size: 28, color: '#F06A55' })}</g>
    <g id="wl2" opacity="0">${H.sans(70, 292, '聞き手 11人（録音を聞く）', { size: 28, color: '#7FC4D9' })}</g>
    <g id="wc" opacity="0"><path d="M${W - 120} 170V380" stroke="${PAPER}" stroke-width="3" stroke-dasharray="6 6"/>${H.sans(W - 110, 270, '少し', { size: 26, color: PAPER })}${H.sans(W - 110, 306, '遅れて', { size: 26, color: PAPER })}${H.sans(W - 110, 352, '重なる', { size: 30, color: '#FFD84A' })}</g>`;
}
/* comprehension vs coupling: rising dots, schematic only */
function scatter(W, Hh) {
  const pts = [[.12, .2], [.22, .16], [.3, .34], [.42, .3], [.5, .5], [.6, .46], [.7, .64], [.8, .7], [.9, .84]];
  const X = v => 90 + v * (W - 140), Y = v => Hh - 90 - v * (Hh - 200);
  return `${H.mono(36, 54, 'COMPREHENSION × COUPLING', { size: 15, ls: 2 })}${H.sans(W - 36, 54, '模式図', { anchor: 'end', size: 18, weight: 500 })}
    <path d="M90 110V${Hh - 90}H${W - 40}" fill="none" stroke="${H.INK}" stroke-width="3"/>
    ${H.sans(W - 40, Hh - 44, 'よく理解できた →', { anchor: 'end', size: 22 })}${H.sans(100, 134, '↑ 脳の重なり', { size: 22 })}
    ${pts.map(([a, b], i) => `<circle id="sp${i}" cx="${X(a).toFixed(1)}" cy="${Y(b).toFixed(1)}" r="11" fill="${H.RED}" opacity="0"/>`).join('')}
    <path id="sfit" d="M${X(.08)} ${Y(.12)}L${X(.95)} ${Y(.86)}" stroke="${H.INK}" stroke-width="3" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>`;
}
/* a small zipper drawing for the explanatory-depth test */
function zipper(x, y, len) {
  let s = `<rect x="${x - 34}" y="${y}" width="68" height="${len}" fill="#D9CBA8"/>`;
  for (let i = 0; i < len / 14; i++) s += `<rect x="${x - (i % 2 ? 0 : 14)}" y="${y + i * 14}" width="14" height="9" rx="2" fill="${H.INK}"/>`;
  return s + `<rect x="${x - 20}" y="${y + len * .45}" width="40" height="44" rx="6" fill="${H.RED}"/><rect x="${x - 8}" y="${y + len * .45 + 40}" width="16" height="42" rx="5" fill="${H.RED}"/>`;
}

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [3, 3],
  hook: true,
  outro: { after: .25, dur: 1.9, fit: .72 },
  subs: ['「死ぬまでに、何かを残したいんだよね」\nそう言われると、なぜか浅く感じる。\nなぜでしょうか。', '話の解像度が、低いからです。\n「何か」には、何も映っていません。',
    '島田紳助さんも、うまい話は、\n聞き手の頭の中に映像を作る、\nという趣旨のことを語っています。',
    'これは、脳でも確かめられています。\nプリンストン大学で、ある女性が、\n高校のプロムの思い出を台本なしで語り、\nその脳を測りました。',
    'その録音を十一人に聞かせると、\n聞き手の脳は、少し遅れて、\n話し手と同じように動いたのです。',
    'しかも、話をよく理解できた人ほど、\nその重なりは大きかった。\n体験の話は、聞き手の脳を、\n話し手の脳に重ねていきます。',
    '単語ひとつでも、脳は動きます。\nスペインの研究チームの実験では、\n「シナモン」という文字を読むだけで、\nにおいを扱う場所が働きました。',
    '「嫌いなところがある」\n「具体的には？」\n説明させると、わかったつもりは崩れます。',
    'これは、実験でも確かめられています。\nファスナーの仕組みを「わかる」と\n答えた人も、説明を書かせると、\n自信を下げました。',
    'だから、「何かを残したい」ではなく、\n「いつ、どこで、何を見て、そう思ったか」\nを話す。それが、相手の頭に、\n映像を作ります。'],
  foot: '出典：Stephens, Silbert & Hasson (2010, PNAS)、González et al. (2006, NeuroImage)、Rozenblit & Keil (2002, Cognitive Science)、島田紳助『自己プロデュース力』(2009) の趣旨（要約）<br>図は模式図、例文と一部の単語は例　写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    /* 1 — the hook: the sentence, and an empty picture in the listener's head */
    { line: 0, area: [0, 0], head: ['「何かを残したい」は、', 'なぜ<u>浅く</u>聞こえる？'], build(s) {
      s.piece(H.sticky([['死ぬまでに、', 40, 700], ['何かを', 64], ['残したいんだよね', 46]], 560, 360), { x: 70, y: 450, rot: -3, at: .1, mode: 'pop', w: 560 });
      const W = 470, Hh = 440;
      s.piece(H.sheet(`${H.mono(36, 56, "IN THE LISTENER'S HEAD", { size: 15, ls: 2 })}${H.sans(36, 96, '聞き手の頭の中', { size: 26 })}
        <rect x="40" y="130" width="${W - 80}" height="${Hh - 180}" fill="none" stroke="${H.INK}" stroke-width="3" stroke-dasharray="14 10"/>
        <g id="hq" opacity="0">${H.serif(W / 2, 330, '？', { anchor: 'middle', size: 150, color: '#888' })}</g>`, W, Hh), { x: 560, y: 840, rot: 2.5, at: s.line(0, 2.2), w: W });
      s.show($('hq'), s.line(0, 3.4), { sfx: 'pin' });
      s.piece(H.stamp('浅い？', H.RED, 72), { x: 110, y: 960, rot: -8, at: s.line(0, 5.0), mode: 'pop', w: 300 });
    } },
    /* 2 — low resolution: the mosaic photo */
    { line: 1, area: [1, 0], head: ['浅く聞こえるのは、', '<u>解像度</u>が低いから'], build(s) {
      s.piece(H.print(PR('prom-mosaic.jpg'), 940, 529, { caption: 'AI生成イメージ（モザイク加工）' }), { x: 70, y: 450, rot: -1.5, at: s.line(1, .05), w: 940 });
      s.tape(430, 432, -4, s.line(1, .4), 170);
      s.piece(H.tab('LOW RESOLUTION', '解像度：低'), { x: 690, y: 930, rot: 3, at: s.line(1, 1.0), w: 300 });
      s.piece(H.hand('「何か」には、何も映っていない', 42), { x: 90, y: 1110, at: s.line(1, 2.4), mode: 'write', dur: .9, shadow: false });
    } },
    /* 3 — Shimada Shinsuke, paraphrased */
    { line: 2, area: [2, 0], head: ['うまい話は、', '頭の中に<u>映像</u>を作る'], build(s) {
      s.piece(`<img src="${PR('mic-sticker.png')}" width="190">`, { x: 150, y: 430, rot: -3, at: s.line(2, .05), w: 190 });
      s.piece(H.clipping({ id: 'sk', kicker: 'SHIMADA SHINSUKE · 2009', lines: ['うまい話は、', '聞き手の頭の中に', '映像を作る'], underline: [50, 420, 2], note: 'PARAPHRASE · NOT A DIRECT QUOTE', w: 600, h: 430, size: 52 }), { x: 420, y: 520, rot: 2, at: s.line(2, 1.0), w: 600 });
      s.draw($('sk-u'), s.line(2, 3.0), .5);
      s.piece(H.tab('『自己プロデュース力』', '趣旨（要約）', 360), { x: 560, y: 1000, rot: -2, at: s.line(2, 3.6), w: 360 });
    } },
    /* 4 — the experiment, step 1: the sharp photo and the method */
    { line: 3, area: [2, 1], head: ['プリンストン大学の', '<u>実験</u>（2010年）'], build(s) {
      s.piece(H.print(PR('prom.jpg'), 940, 529, { caption: 'AI生成イメージ（プロム会場のイメージ）' }), { x: 70, y: 440, rot: 1.2, at: s.line(3, .05), w: 940 });
      s.tape(440, 422, 5, s.line(3, .4), 170);
      const W = 940, Hh = 330;
      s.piece(H.sheet(`${H.mono(40, 58, 'METHOD · STEP 1', { size: 17, ls: 3 })}${H.rule(40, W - 40, 78, true)}
        <g id="m1" opacity="0">${tx(40, 140, ['話し手：高校のプロムの思い出を、', '台本なしで語る'], 38)}</g>
        <g id="m2" opacity="0">${H.sans(40, 280, '→ 語っているあいだの脳を、fMRI で記録', { size: 30, color: H.RED })}</g>`, W, Hh), { x: 70, y: 1020, rot: -1, at: s.line(3, 2.2), w: W });
      s.show($('m1'), s.line(3, 3.0), { sfx: 'pin' }); s.show($('m2'), s.line(3, 6.2), { sfx: 'pin' });
    } },
    /* 5 — listeners' brains follow the speaker's; more comprehension, more overlap */
    { line: 4, area: [1, 1], head: ['聞き手の脳が、', '話し手と<u>重なる</u>'], build(s) {
      const W = 940, Hh = 440;
      s.piece(H.tab('METHOD · STEP 2', '録音を 11人に聞かせて測る', 400), { x: 600, y: 410, rot: 3, at: s.line(4, .3), w: 400 });
      s.piece(H.plate(waves(W), W, Hh), { x: 70, y: 500, rot: -1, at: s.line(4, .05), w: W });
      s.draw($('wsp'), s.line(4, .9), 1.2); s.show($('wl'), s.line(4, .9));
      s.draw($('wli'), s.line(4, 2.6), 1.2); s.show($('wl2'), s.line(4, 2.6));
      s.show($('wc'), s.line(4, 4.2), { sfx: 'pin' });
      const W2 = 540, H2 = 450;
      s.piece(H.sheet(scatter(W2, H2), W2, H2), { x: 50, y: 990, rot: -1.5, at: s.line(5, .1), w: W2 });
      for (let i = 0; i < 9; i++) s.show($('sp' + i), s.line(5, .6 + i * .22), { sfx: i % 3 ? false : 'tick', d: .15 });
      s.draw($('sfit'), s.line(5, 2.8), .7);
      s.piece(H.clipping({ id: 'pn', kicker: 'PNAS · 2010', lines: ['Speaker–listener', 'neural coupling'], note: 'STEPHENS, SILBERT & HASSON', w: 440, h: 300, size: 38 }), { x: 600, y: 1060, rot: 2, at: s.line(5, 1.8), w: 440 });
    } },
    /* 6 — single words: cinnamon */
    { line: 6, area: [0, 1], head: ['「シナモン」と読むと、', '<u>嗅覚</u>の脳が動く'], build(s) {
      s.piece(`<img src="${PR('cinnamon-sticker.png')}" width="480">`, { x: 50, y: 440, rot: -4, at: s.line(6, .05), w: 480 });
      const W = 460, Hh = 470;
      s.piece(H.sheet(`${H.mono(36, 56, 'WORDS READ IN THE SCANNER', { size: 14, ls: 2 })}${H.sans(36, 104, 'においの言葉', { size: 26, color: H.RED })}
        <g id="w0" opacity="0">${H.serif(36, 170, 'シナモン', { size: 46, color: H.RED })}</g><g id="w1" opacity="0">${H.serif(36, 226, 'ニンニク', { size: 46, color: H.RED })}</g><g id="w2" opacity="0">${H.serif(36, 282, 'ジャスミン', { size: 46, color: H.RED })}</g>
        <g id="w3" opacity="0">${H.sans(36, 350, 'ふつうの言葉（例）', { size: 24 })}${H.serif(36, 414, '机　窓　階段', { size: 40, color: '#666' })}</g>`, W, Hh), { x: 560, y: 470, rot: 2.5, at: s.line(6, 1.6), w: W });
      ['w0', 'w1', 'w2', 'w3'].forEach((id, i) => s.show($(id), s.line(6, 2.2 + i * .5), { sfx: 'tick' }));
      s.piece(H.clipping({ id: 'gz', kicker: 'GONZÁLEZ ET AL. · NEUROIMAGE · 2006', lines: ['Reading cinnamon activates', 'olfactory brain regions'], underline: [262, 450, 0], note: 'READ ONLY · NO SMELL · OLFACTORY AREAS ACTIVE', w: 940, h: 330, size: 40 }), { x: 70, y: 1030, rot: -1.2, at: s.line(6, 4.2), w: 940 });
      s.draw($('gz-u'), s.line(6, 5.4), .5);
    } },
    /* 7 — the zipper test: rate, explain, rate again */
    /* 7 — the empathy example (kept from v1): "I dislike something about her" -> "specifically?" -> stuck */
    { line: 7, area: [0, 2], head: ['「具体的には？」で、', '<u>詰まる</u>'], build(s) {
      const W = 900, Hh = 640;
      const row = (id, y, who, t, c) => `<g id="${id}" opacity="0">${H.mono(44, y - 46, who, { size: 16, ls: 3, color: '#555' })}${t.map((l, i) => H.sans(44, y + i * 46, l, { size: 36, color: c || H.INK })).join('')}</g>`;
      s.piece(H.sheet(`${H.mono(44, 58, 'A TALK · EXAMPLE', { size: 17, ls: 3 })}${H.sans(W - 44, 58, '例（イメージ）', { anchor: 'end', size: 20, weight: 500 })}${H.rule(44, W - 44, 80, true)}
        ${row('d0', 190, 'A', ['「彼女の嫌いなところが', '　あるんだよね」'])}${row('d1', 360, 'B', ['「具体的には？」'], H.TEAL)}${row('d2', 500, 'A', ['「えっと……」'], H.RED)}`, W, Hh), { x: 90, y: 450, rot: -1.5, at: s.line(7, .05), w: W });
      s.show($('d0'), s.line(7, .7), { sfx: 'pin' }); s.show($('d1'), s.line(7, 1.8), { sfx: 'pin' }); s.show($('d2'), s.line(7, 2.8), { sfx: 'pin' });
      s.piece(H.stamp('詰まる', H.RED, 78), { x: 560, y: 1160, rot: -8, at: s.line(7, 3.9), mode: 'pop', w: 330 });
      s.piece(H.hand('わかったつもり、が崩れる', 44, H.RED, -3), { x: 90, y: 1290, at: s.line(7, 4.8), mode: 'write', dur: .9, shadow: false });
    } },
    /* 8 — the zipper test: rate, explain, rate again */
    { line: 8, area: [1, 2], head: ['「わかる」は、', '書かせると<u>崩れる</u>'], build(s) {
      const W = 560, Hh = 600;
      s.piece(H.sheet(`${H.mono(36, 56, 'METHOD', { size: 17, ls: 3 })}${zipper(W - 80, 40, 220)}
        <g id="r1" opacity="0">${H.serif(36, 150, '①', { size: 40, color: H.RED })}${tx(96, 146, ['ファスナーの仕組み、', 'どのくらいわかる？'], 28)}</g>
        <g id="r2" opacity="0">${H.serif(36, 320, '②', { size: 40, color: H.RED })}${tx(96, 316, ['仕組みを、', '手順で書く'], 28)}</g>
        <g id="r3" opacity="0">${H.serif(36, 470, '③', { size: 40, color: H.RED })}${tx(96, 466, ['もう一度、', '点をつける'], 28)}</g>`, W, Hh), { x: 40, y: 450, rot: -1.5, at: s.line(8, .05), w: W });
      s.show($('r1'), s.line(8, 3.2), { sfx: 'pin' }); s.show($('r2'), s.line(8, 5.8), { sfx: 'pin' }); s.show($('r3'), s.line(8, 7.3), { sfx: 'pin' });
      const W2 = 420, H2 = 520, bw = 320;
      s.piece(H.sheet(`${H.mono(36, 56, 'SELF-RATED', { size: 15, ls: 2 })}${H.sans(W2 - 36, 56, '模式図', { anchor: 'end', size: 18, weight: 500 })}
        ${H.sans(40, 120, '説明する前', { size: 24 })}<rect x="40" y="134" width="${bw}" height="64" fill="${H.INK}"/>
        ${H.sans(40, 270, '書いたあと', { size: 24, color: H.RED })}<rect id="ib" x="40" y="284" width="${bw}" height="64" fill="${H.RED}" style="transform-box:fill-box;transform-origin:left center"/>
        ${H.sans(40, 440, '自信が下がった', { size: 30 })}`, W2, H2), { x: 610, y: 480, rot: 2, at: s.line(8, 6.8), w: W2 });
      s.anim(t => { const t0 = s.line(8, 8.3); $('ib').style.transform = `scaleX(${(1 - .5 * EO(C((t - t0) / .8))).toFixed(3)})`; });
      s.piece(H.clipping({ id: 'rk', kicker: 'ROZENBLIT & KEIL · COGNITIVE SCIENCE · 2002', lines: ['Illusion of Explanatory Depth'], note: 'THE ILLUSION OF UNDERSTANDING', w: 900, h: 250, size: 42 }), { x: 90, y: 1110, rot: 1.2, at: s.line(8, 2.0), w: 900 });
    } },
    /* 8 — the tool: when, where, what you saw (example sentence) */
    { line: 9, area: [2, 2], head: ['「何か」ではなく、', '<u>場面</u>を話す'], build(s) {
      const st = (en, ja) => H.sticky([[en, 22, 600], [ja, 54]], 290, 230);
      s.piece(st('WHEN', 'いつ'), { x: 60, y: 450, rot: -5, at: s.line(9, 2.4), mode: 'pop', w: 290 });
      s.piece(st('WHERE', 'どこで'), { x: 390, y: 470, rot: 3, at: s.line(9, 2.9), mode: 'pop', w: 290 });
      s.piece(st('WHAT', '何を見た'), { x: 720, y: 440, rot: -3, at: s.line(9, 3.4), mode: 'pop', w: 290 });
      const W = 940, Hh = 560;
      s.piece(H.sheet(`${H.mono(40, 58, 'EXAMPLE · 例', { size: 17, ls: 3 })}
        <g id="x0">${H.sans(40, 140, '何かを残したい', { size: 40, color: '#777' })}<path d="M36 126H340" stroke="${H.RED}" stroke-width="6"/></g>
        <g id="x1" opacity="0">${tx(40, 250, ['去年の夏、祖父の工房で、', '刃のすり減った鉋（かんな）を見た。', 'ああいう道具を、残したい。'], 40)}</g>`, W, Hh), { x: 70, y: 760, rot: -1, at: s.line(9, .1), w: W });
      s.show($('x1'), s.line(9, 4.4), { sfx: 'pin' });
    } },
  ],
});
