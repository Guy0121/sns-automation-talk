/* vox-vomit, desk edition (docs/runbooks/vox-desk-spec.md). Theme: why drinking makes you throw up. NOT medical advice.
   Sources: e-ヘルスネット（厚生労働省）「アルコールの吸収と分解」と用語集（ADH → acetaldehyde → ALDH → acetate; acetaldehyde causes
   flushing and hangover; ALDH2 weak/absent types are common in East Asians; flushing with nausea after about one glass of beer;
   drinking strong liquor on an empty stomach gives a much higher blood alcohol concentration); NIH StatPearls / LiverTox on
   disulfiram (blocks aldehyde dehydrogenase, acetaldehyde rises, flushing, nausea, vomiting). Japanese percentages were not
   verified and are not used. Diagrams are schematic and say so. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const arr = (x0, y0, x1, y1, c = H.INK) => { const a = Math.atan2(y1 - y0, x1 - x0), h = 16;
  return `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M${x1} ${y1}L${(x1 - h * Math.cos(a - .45)).toFixed(1)} ${(y1 - h * Math.sin(a - .45)).toFixed(1)}M${x1} ${y1}L${(x1 - h * Math.cos(a + .45)).toFixed(1)} ${(y1 - h * Math.sin(a + .45)).toFixed(1)}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`; };
const pill = (x, y, w, text, fill, color = '#EFE8D8') => `<rect x="${x}" y="${y}" width="${w}" height="78" rx="6" fill="${fill}"/>${H.sans(x + w / 2, y + 52, text, { size: 34, anchor: 'middle', color })}`;
const face = (cx, cy, red) => `<g transform="translate(${cx} ${cy})"><circle r="70" fill="${red ? '#E39A86' : '#EADBB8'}" stroke="${H.INK}" stroke-width="4"/><circle cx="-24" cy="-12" r="6" fill="${H.INK}"/><circle cx="24" cy="-12" r="6" fill="${H.INK}"/>${red ? `<path d="M-26 34Q0 20 26 34" fill="none" stroke="${H.INK}" stroke-width="4"/><ellipse cx="-38" cy="14" rx="14" ry="8" fill="${H.RED}" opacity=".7"/><ellipse cx="38" cy="14" rx="14" ry="8" fill="${H.RED}" opacity=".7"/>` : `<path d="M-26 24Q0 42 26 24" fill="none" stroke="${H.INK}" stroke-width="4"/>`}</g>`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['お酒を飲みすぎると、吐く。\nでも、主な犯人とされるのは、\nお酒そのものではありません。',
    '体の中で、アルコールは、\n二段階で分解されます。',
    'まず肝臓で、アセトアルデヒドという\n有害な物質に変わり、次に別の酵素で、\n無害な酢酸に変わります。',
    'この途中の物質、アセトアルデヒドが、\n顔の赤みや吐き気、\n二日酔いの原因とされています。',
    '二段目の酵素、ALDH2の働きが、\n弱い人やない人は、\n東アジアに多いことが知られています。',
    'こうした人は、ビールをコップ1杯ほど\n飲んだだけで、顔が赤くなったり、\n吐き気が出たりします。',
    'お酒をやめる治療に使われてきた薬は、\nこの二段目を止めます。服用中に飲むと、\n吐き気や嘔吐が起きます。',
    'もう一つは、飲み方です。\n空腹で強いお酒を飲むと、血液中の\nアルコールの濃さが、ぐっと高くなります。',
    '吐き気は、分解が追いついていないことを\n知らせる、体の反応だと\n考えられています。'],
  foot: '出典：e-ヘルスネット（厚生労働省）「アルコールの吸収と分解」ほか、NIH（ジスルフィラム）<br>医療の助言ではありません。20歳未満の飲酒は法律で禁止されています。図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['お酒で吐くのは、', '<u>なぜ</u>？'], build(s) {
      s.piece(H.print(PR('beer.jpg'), 940, 900, { caption: '写真　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.piece(H.sticky([['犯人は', 38, 700], ['お酒じゃない？', 48]], 420, 270, 'pink'), { x: 560, y: 1110, rot: 5, at: s.line(0, 2.4), mode: 'pop', w: 420 });
    } },
    { line: 1, area: [1, 0], head: ['アルコールは、', '<u>二段階</u>で分解'], build(s) {
      const W = 940, Hh = 700;
      const inner = `${H.mono(40, 54, 'IN THE LIVER', { size: 18, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${pill(270, 100, 400, 'アルコール', H.INK)}
        <g id="st1" opacity="0">${arr(470, 190, 470, 290)}${H.sans(500, 250, '1段目の酵素', { size: 26 })}${pill(220, 300, 500, 'アセトアルデヒド', H.RED)}${H.sans(470, 420, '有害', { size: 30, anchor: 'middle', color: H.RED })}</g>
        <g id="st2" opacity="0">${arr(470, 440, 470, 530)}${H.sans(500, 495, '2段目の酵素（ALDH2）', { size: 26 })}${pill(320, 540, 300, '酢酸', H.TEAL)}${H.sans(470, 660, '無害', { size: 30, anchor: 'middle', color: H.TEAL })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 70, y: 470, rot: -1, at: s.line(1, .05), w: W });
      s.tape(60, 452, -8, s.line(1, .4)); s.tape(880, 460, 12, s.line(1, .5));
      s.show($('st1'), s.line(2, .4), { sfx: 'pin' }); s.show($('st2'), s.line(2, 3.4), { sfx: 'pin' });
    } },
    { line: 3, area: [2, 0], head: ['途中の物質が、', '<u>吐き気</u>の元'], build(s) {
      const W = 900, Hh = 560;
      const inner = `${H.mono(40, 54, 'ACETALDEHYDE', { size: 18, ls: 4 })}
        ${pill(200, 110, 500, 'アセトアルデヒド', H.RED)}
        ${['顔の赤み', '吐き気', '二日酔い'].map((t, i) => `<g id="sy${i}" opacity="0">${arr(450, 200, 170 + i * 280, 330, H.RED)}${H.sans(170 + i * 280, 400, t, { size: 40, anchor: 'middle' })}</g>`).join('')}
        ${H.sans(W / 2, 510, 'の原因とされる', { size: 30, anchor: 'middle' })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 560, rot: 1, at: s.line(3, .05), w: W });
      s.tape(80, 542, -8, s.line(3, .4));
      [0, 1, 2].forEach(i => s.show($('sy' + i), s.line(3, 2.2 + i * .9), { sfx: 'pin' }));
    } },
    { line: 4, area: [3, 0], head: ['分解が弱い人は、', '<u>東アジア</u>に多い'], build(s) {
      s.piece(H.clipping({ id: 'ehn', kicker: 'E-HEALTHNET · 厚生労働省', lines: ['アルコールの吸収と分解'], underline: [50, 560, 0], note: 'ALDH2 の働きが弱い・ない人は、東アジア人に多い', h: 250, size: 44 }), { x: 100, y: 470, rot: -1.2, at: s.line(4, .05), w: 880 });
      s.tape(870, 450, 12, s.line(4, .4));
      s.draw($('ehn-u'), s.line(4, 1.6), .55);
      s.piece(`<img src="${PR('bottle-sticker.png')}" width="230">`, { x: 120, y: 800, rot: -5, at: s.line(4, 2.4), w: 230 });
      s.piece(H.sticky([['2段目の酵素が', 32, 700], ['弱い・ない', 52]], 420, 280, 'blue'), { x: 480, y: 880, rot: 5, at: s.line(4, 3.6), mode: 'pop', w: 420 });
    } },
    { line: 5, area: [3, 1], head: ['コップ1杯で、', '<u>顔が赤く</u>なる'], build(s) {
      const W = 900, Hh = 520;
      const inner = `${H.mono(40, 54, 'FLUSHING', { size: 18, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${face(220, 260, false)}${arr(340, 260, 540, 260)}${H.sans(440, 230, 'コップ1杯', { size: 30, anchor: 'middle' })}<g id="rf" opacity="0">${face(680, 260, true)}</g>
        <g id="rft" opacity="0">${H.sans(680, 420, '赤くなる・吐き気', { size: 34, anchor: 'middle', color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 560, rot: -1, at: s.line(5, .05), w: W });
      s.tape(80, 542, -8, s.line(5, .4));
      s.show($('rf'), s.line(5, 2.6), { sfx: 'pin' }); s.show($('rft'), s.line(5, 3.6));
    } },
    { line: 6, area: [2, 1], head: ['二段目を止めると、', '<u>吐き気</u>が出る'], build(s) {
      const W = 920, Hh = 640;
      const inner = `${H.mono(40, 54, 'BLOCK THE 2ND STEP', { size: 18, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${pill(230, 100, 460, 'アセトアルデヒド', H.RED)}${arr(460, 190, 460, 300)}${pill(310, 310, 300, '酢酸', H.TEAL)}
        <g id="bx" opacity="0"><path d="M380 215L540 285M540 215L380 285" stroke="${H.RED}" stroke-width="10" stroke-linecap="round"/>${H.sans(600, 262, '薬が止める', { size: 32, color: H.RED })}</g>
        <g id="pile" opacity="0">${Array.from({ length: 12 }, (_, i) => `<circle cx="${250 + (i % 6) * 84}" cy="${470 + Math.floor(i / 6) * 60}" r="24" fill="${H.RED}" opacity=".85"/>`).join('')}${H.sans(W / 2, 610, 'たまる → 吐き気・嘔吐', { size: 34, anchor: 'middle', color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: 1, at: s.line(6, .05), w: W });
      s.tape(70, 482, -8, s.line(6, .4));
      s.show($('bx'), s.line(6, 2.6), { sfx: 'stamp' }); s.show($('pile'), s.line(6, 5.0), { sfx: 'pin' });
      s.piece(H.sticky([['お酒をやめる', 30, 700], ['治療の薬', 46]], 360, 260), { x: 600, y: 1160, rot: 5, at: s.line(6, 1.2), mode: 'pop', w: 360 });
    } },
    { line: 7, area: [1, 1], head: ['空腹で強い酒は、', '<u>濃さ</u>が上がる'], build(s) {
      const W = 920, Hh = 580;
      const curve = (pk, c, id) => `<path id="${id}" d="M80 480 C 200 ${480 - pk} 300 ${480 - pk} 420 ${480 - pk * .7} S 700 440 860 460" fill="none" stroke="${c}" stroke-width="6" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
      const inner = `${H.mono(40, 54, 'BLOOD ALCOHOL', { size: 18, ls: 4 })}${H.sans(W - 40, 54, '模式図（数値なし）', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M80 100V480H860" fill="none" stroke="${H.INK}" stroke-width="3"/>${H.sans(860, 520, '時間', { size: 24, anchor: 'end' })}
        ${curve(330, H.RED, 'c1')}${curve(150, H.TEAL, 'c2')}
        <g id="c1t" opacity="0">${H.sans(440, 130, '空腹で、強いお酒', { size: 32, color: H.RED })}</g><g id="c2t" opacity="0">${H.sans(520, 330, '食べながら、薄めて', { size: 30, color: H.TEAL })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 520, rot: -1, at: s.line(7, .05), w: W });
      s.tape(70, 502, -8, s.line(7, .4));
      s.draw($('c2'), s.line(7, 1.4), 1); s.show($('c2t'), s.line(7, 2.2));
      s.draw($('c1'), s.line(7, 3.0), 1); s.show($('c1t'), s.line(7, 3.8));
    } },
    { line: 8, area: [0, 1], head: ['結論、', '吐き気は<u>合図</u>'], build(s) {
      s.piece(H.cover({ kicker: 'ACETALDEHYDE', lines: ['分解が', '遅れている', 'しるし。'], note: 'ALCOHOL → ACETALDEHYDE → ACETATE' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
    } },
  ],
});
