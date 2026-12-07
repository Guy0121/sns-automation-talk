/* vox-frozen, desk edition (docs/runbooks/vox-desk-spec.md). Theme: why a photo of a face looks worse than the real face, a video, or a mirror.
   Owner's observation (2026-12-07): reversal does not explain it; motion matters; staring at a mirror makes the face look odd.
   Sources (abstracts and secondary summaries read; originals not): Post, Haberman, Iwaki & Whitney (2012) Frontiers in Psychology
   "The frozen face effect: why static photographs may not do you justice" (videos rated more flattering than stills taken from them;
   scrambled frame order weakens it); Todorov & Porter (2014) Psychological Science "Misleading first impressions: different for different
   facial images of the same person" (within-person variability comparable to or larger than between-person); Amirlak et al. (2022)
   Plastic and Reconstructive Surgery (30 volunteers, 12 in / 18 in / 5 ft; nose 6.4 % longer, chin about 12 % shorter at 12 in vs 5 ft);
   Caputo (2010) Perception 39:1007 "Strange-face-in-the-mirror illusion" (about 10 min in dim light; 66 % reported huge deformations).
   Diagrams are schematic and say so. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;

/* a small schematic face frame: mouth shape and tilt vary; blink = half-closed eyes */
const fr = (cx, cy, mouth, rot = 0, blink = false) => `<g transform="translate(${cx} ${cy}) rotate(${rot})"><circle r="40" fill="#EADBB8" stroke="${H.INK}" stroke-width="3.5"/>
  ${blink ? `<path d="M-22 -8H-8M8 -8H22" stroke="${H.INK}" stroke-width="4" stroke-linecap="round"/>` : `<circle cx="-15" cy="-8" r="4.5" fill="${H.INK}"/><circle cx="15" cy="-8" r="4.5" fill="${H.INK}"/>`}
  <path d="${mouth}" fill="none" stroke="${H.INK}" stroke-width="3.5" stroke-linecap="round"/></g>`;
const M = { smile: 'M-16 14Q0 30 16 14', flat: 'M-14 20H14', open: 'M-10 14Q0 34 10 14Z', tilt: 'M-16 22Q0 12 16 22', grin: 'M-18 12Q0 36 18 12' };
const FR = [[M.smile, -6, false], [M.flat, 4, false], [M.open, -2, false], [M.grin, 7, false], [M.tilt, -5, true], [M.smile, 2, false], [M.flat, -4, false]];
const row = (x0, y, order, step = 118, hi = -1) => order.map((k, i) => fr(x0 + i * step, y, FR[k][0], FR[k][1], FR[k][2])).join('');

/* top view: camera at 30 cm and at 150 cm (schematic, not to scale) */
function topView(W) {
  const head = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="62" fill="#EADBB8" stroke="${H.INK}" stroke-width="4"/><path d="M${cx - 60} ${cy - 16}L${cx - 98} ${cy}L${cx - 60} ${cy + 16}Z" fill="${H.RED}" stroke="${H.INK}" stroke-width="3" stroke-linejoin="round"/>`;
  const cam = (x, y) => `<rect x="${x - 26}" y="${y - 20}" width="40" height="40" rx="6" fill="${H.INK}"/><circle cx="${x + 14}" cy="${y}" r="9" fill="#EFE8D8"/>`;
  const rays = (x, y, hx, hy) => { const t = Math.asin(62 / Math.hypot(hx - x, hy - y)), a = Math.atan2(hy - y, hx - x), L2 = Math.hypot(hx - x, hy - y) * Math.cos(t);
    return [a - t, a + t].map(b => `<path d="M${x + 14} ${y}L${(x + 14 + L2 * Math.cos(b)).toFixed(1)} ${(y + L2 * Math.sin(b)).toFixed(1)}" stroke="${H.INK}" stroke-width="2.2" stroke-dasharray="7 6" opacity=".75"/>`).join(''); };
  return `${H.mono(36, 52, 'CAMERA DISTANCE · TOP VIEW', { size: 16, ls: 3 })}${H.sans(W - 36, 52, '模式図（縮尺なし）', { anchor: 'end', size: 19, weight: 500 })}
    ${rays(120, 170, 430, 170)}${cam(120, 170)}${head(430, 170)}${H.sans(120, 250, '30cm', { size: 30, anchor: 'middle' })}
    <path d="M60 310H${W - 60}" stroke="${H.INK}" stroke-width="1.2" stroke-dasharray="3 7"/>
    ${rays(60, 400, 470, 400)}${cam(60, 400)}${head(470, 400)}${H.sans(60, 480, '150cm', { size: 30, anchor: 'middle' })}
    ${H.leader(372, 170, 330, 96, 'NOSE', '鼻が手前に出る', { id: 'fz-nose', color: H.RED })}`;
}

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['実物は普通なのに、写真だと、\nなぜか残念に見える。\n気のせいではありません。',
    '2012年の実験で、人は、動画のほうを、\n切り出した静止画より、\n好印象だと評価しました。',
    'コマを並べ替えて動きを壊すと、\n効果は弱まりました。',
    '写真は、動くあなたの、\nたまたま半目になった一コマ\nかもしれません。',
    'しかも、同じ人の写真どうしでも、\n印象のばらつきは、別の人との差と、\n同じくらい大きいことがあります。',
    '自撮りは近すぎます。30cmで撮ると、\n150cmより、鼻は平均6.4％長く、\nあごは約12％短く写りました。',
    'では、鏡を長く見つめて\n歪んで見えるのは、真実でしょうか。',
    '薄暗い部屋で10分間見つめると、\n66％が、顔が大きく変わって\n見えたと答えました。',
    '写真も、見つめた鏡も、\nあなたのすべてではありません。\n動くあなたが、実物です。'],
  foot: '出典：Post ら (2012, Frontiers in Psychology)、Todorov & Porter (2014, Psychological Science)、Amirlak ら (2022, Plastic and Reconstructive Surgery：30人を約30cm・約46cm・約150cmで撮影し比較)、Caputo (2010, Perception)<br>図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    /* 1 — hook */
    { line: 0, area: [0, 0], head: ['実物はふつう、', '写真は<u>なぜ</u>残念？'], build(s) {
      s.piece(H.print(PR('camera.jpg'), 940, 900, { caption: '写真　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.piece(H.sticky([['実物は', 40, 700], ['ふつう', 66]], 360, 270), { x: 600, y: 1010, rot: 5, at: s.line(0, 1.2), mode: 'pop', w: 360 });
      s.piece(H.sticky([['写真だと', 40, 700], ['…残念', 66]], 360, 270, 'pink'), { x: 90, y: 1090, rot: -5, at: s.line(0, 2.6), mode: 'pop', w: 360 });
    } },
    /* 2 — Post et al. 2012 */
    { line: 1, area: [1, 0], head: ['動画は写真より、', '<u>好印象</u>に見える'], build(s) {
      s.piece(H.clipping({ id: 'pst', kicker: 'POST · HABERMAN · IWAKI · WHITNEY · 2012', lines: ['The Frozen Face Effect:', 'Why Static Photographs May', 'Not Do You Justice'], underline: [50, 330, 0], note: 'Frontiers in Psychology', h: 330, size: 36 }), { x: 100, y: 450, rot: 1.2, at: s.line(1, .05), w: 880 });
      s.tape(80, 430, -10, s.line(1, .4));
      s.draw($('pst-u'), s.line(1, 1.0), .55);
      const W = 880, Hh = 400;
      const inner = `${H.mono(40, 50, 'HOW FLATTERING? · RATED BY VIEWERS', { size: 17, ls: 4 })}${H.sans(W - 40, 50, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M120 330H780" stroke="${H.INK}" stroke-width="3"/>
        <rect id="pb1" x="190" y="110" width="150" height="220" fill="${H.TEAL}" opacity="0"/><rect id="pb2" x="540" y="190" width="150" height="140" fill="${H.RED}" opacity="0"/>
        ${H.sans(265, 372, '動画', { size: 32, anchor: 'middle' })}${H.sans(615, 372, '静止画（その1コマ）', { size: 28, anchor: 'middle' })}
        <g id="pbt" opacity="0">${H.sans(265, 98, '好印象', { size: 30, anchor: 'middle', color: H.TEAL })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 810, rot: -1, at: s.line(1, 2.4), w: W });
      s.grow($('pb1'), s.line(1, 3.6), .5); s.grow($('pb2'), s.line(1, 4.6), .5); s.show($('pbt'), s.line(1, 4.2));
    } },
    /* 3 — scrambling the frames weakens it */
    { line: 2, area: [2, 0], head: ['順番を壊すと、', '<u>効果</u>が弱まる'], build(s) {
      const W = 900, Hh = 640;
      const inner = `${H.mono(40, 56, 'FRAME ORDER', { size: 18, ls: 4 })}${H.sans(W - 40, 56, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <g id="so" opacity="0">${row(90, 190, [0, 1, 2, 3, 4, 5, 6], 120)}${H.sans(60, 100, '自然につながった動き', { size: 30, color: H.TEAL })}${H.sans(W - 60, 285, '→ 好印象', { size: 30, anchor: 'end', color: H.TEAL })}</g>
        <path d="M60 330H${W - 60}" stroke="${H.INK}" stroke-width="1.2" stroke-dasharray="3 7"/>
        <g id="ss" opacity="0">${row(90, 490, [4, 2, 6, 0, 3, 1, 5], 120)}${H.sans(60, 400, 'コマをばらばらに並べ替える', { size: 30, color: H.RED })}${H.sans(W - 60, 585, '→ 効果は弱まる', { size: 30, anchor: 'end', color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 500, rot: -1, at: s.line(2, .05), w: W });
      s.tape(60, 482, -12, s.line(2, .4)); s.tape(830, 490, 14, s.line(2, .5));
      s.show($('so'), s.line(2, .8), { sfx: 'pin' }); s.show($('ss'), s.line(2, 2.2), { sfx: 'pin' });
    } },
    /* 4 — a photo is one frame */
    { line: 3, area: [3, 0], head: ['写真は、', '<u>1コマ</u>だけ'], build(s) {
      s.piece(H.print(PR('strip.jpg'), 940, 520, { caption: 'フィルム　AI生成イメージ' }), { x: 70, y: 450, rot: 1.2, at: s.line(3, .05), w: 940 });
      s.tape(420, 430, 5, s.line(3, .4));
      const W = 900, Hh = 330;
      const inner = `${H.mono(40, 50, 'ONE FRAME', { size: 17, ls: 4 })}${H.sans(W - 40, 50, '模式図', { anchor: 'end', size: 20, weight: 500 })}${row(90, 180, [0, 1, 2, 3, 4, 5, 6], 120)}
        <ellipse id="pf" cx="570" cy="180" rx="56" ry="56" fill="none" stroke="${H.RED}" stroke-width="5" opacity="0"/>${H.sans(450, 290, '写真になる1コマ（半目）', { size: 30, anchor: 'middle', color: H.RED })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 1010, rot: -1, at: s.line(3, 1.2), w: W });
      s.show($('pf'), s.line(3, 3.0), { sfx: 'stamp' });
    } },
    /* 5 — Todorov & Porter 2014 */
    { line: 4, area: [3, 1], head: ['同じ人でも、', '写真で<u>別人</u>に'], build(s) {
      s.piece(H.clipping({ id: 'tp14', kicker: 'TODOROV · PORTER · 2014', lines: ['Misleading First Impressions:', 'Different for Different Facial Images', 'of the Same Person'], underline: [50, 320, 2], note: 'Psychological Science', h: 330, size: 32 }), { x: 100, y: 450, rot: -1.2, at: s.line(4, .05), w: 880 });
      s.tape(870, 430, 14, s.line(4, .4));
      s.draw($('tp14-u'), s.line(4, 1.0), .55);
      const W = 900, Hh = 430;
      const inner = `${H.mono(40, 54, 'IMPRESSION OF EACH PHOTO', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M60 340H${W - 60}" stroke="${H.INK}" stroke-width="3"/>${H.sans(60, 385, '低い', { size: 24 })}${H.sans(W - 60, 385, '高い', { size: 24, anchor: 'end' })}
        <g id="ta" opacity="0">${[170, 240, 380, 470, 600].map(x => `<circle cx="${x}" cy="150" r="13" fill="${H.TEAL}"/>`).join('')}<path d="M157 190H613" stroke="${H.TEAL}" stroke-width="4"/>${H.sans(650, 160, 'Aさんの写真', { size: 28, color: H.TEAL })}</g>
        <g id="tb" opacity="0">${[260, 330, 450, 570, 700].map(x => `<circle cx="${x}" cy="262" r="13" fill="${H.RED}"/>`).join('')}<path d="M247 300H713" stroke="${H.RED}" stroke-width="4"/>${H.sans(730, 272, 'Bさんの写真', { size: 28, color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 830, rot: 1, at: s.line(4, 1.8), w: W });
      s.show($('ta'), s.line(4, 3.2), { sfx: 'pin' }); s.show($('tb'), s.line(4, 4.6), { sfx: 'pin' });
    } },
    /* 6 — selfie distance */
    { line: 5, area: [2, 1], head: ['自撮りは、', '<u>近すぎる</u>'], build(s) {
      s.piece(`<img src="${PR('phone-sticker.png')}" width="330">`, { x: 50, y: 470, rot: -6, at: s.line(5, .05), w: 330 });
      const W = 640, Hh = 540;
      s.piece(H.sheet(topView(W), W, Hh), { x: 400, y: 470, rot: 1.5, at: s.line(5, .9), w: W });
      s.tape(380, 450, -8, s.line(5, 1.3));
      s.show($('fz-nose'), s.line(5, 3.4), { sfx: 'pin' });
      s.piece(H.numeral({ label: '鼻の長さ（長く写る）', value: '0.0', unit: '％', note: '30cm・30人の平均 / 150cm比', w: 440, h: 330, color: H.RED, id: 'fz64' }), { x: 50, y: 1040, rot: -2, at: s.line(5, 5.5), w: 440 });
      s.piece(H.numeral({ label: 'あごの長さ（短く写る）', value: '0', unit: '％', note: '同じ実験の測定', w: 400, h: 330, color: H.TEAL, id: 'fz12' }), { x: 580, y: 1060, rot: 2.5, at: s.line(5, 7.8), w: 400 });
      s.count($('fz64'), { from: 0, to: 6.4, at: s.line(5, 5.7), dur: 1.4, fmt: v => v.toFixed(1) });
      s.count($('fz12'), { from: 0, to: 12, at: s.line(5, 8.0), dur: 1.4 });
    } },
    /* 7 — staring at a mirror (n07 and n08) */
    { line: 6, area: [1, 1], head: ['鏡を見つめると、', '<u>歪んで</u>見える'], build(s) {
      s.piece(H.clipping({ id: 'cap', kicker: 'CAPUTO · 2010', lines: ['Strange-face-in-the-mirror', 'illusion'], underline: [50, 640, 0], note: 'Perception', h: 270, size: 40 }), { x: 100, y: 450, rot: 1.2, at: s.line(6, .05), w: 880 });
      s.tape(80, 430, -10, s.line(6, .4));
      s.draw($('cap-u'), s.line(6, 1.6), .55);
      s.piece(`<img src="${PR('handmirror-sticker.png')}" width="420">`, { x: 90, y: 790, rot: -4, at: s.line(6, 2.2), w: 420 });
      s.piece(H.numeral({ label: '10分見つめた人のうち', value: '0', unit: '％', note: '顔が大きく変形と回答', w: 440, h: 340, color: H.RED, id: 'cp66' }), { x: 560, y: 840, rot: 3, at: s.line(7, 1.6), w: 440 });
      s.count($('cp66'), { from: 0, to: 66, at: s.line(7, 1.8), dur: 1.6 });
      s.piece(H.hand('見つめると、誰でも', 40), { x: 150, y: 1330, rot: -3, at: s.line(7, 4.4), mode: 'write', dur: .8, shadow: false });
    } },
    /* 8 — takeaway */
    { line: 8, area: [0, 1], head: ['結論、', '<u>写真は</u>1コマ'], build(s) {
      s.piece(H.cover({ kicker: 'FROZEN FACE', lines: ['写真は', '動く顔の', '一コマ。'], note: 'MOTION · VARIATION · DISTANCE · STARING' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
    } },
  ],
});
