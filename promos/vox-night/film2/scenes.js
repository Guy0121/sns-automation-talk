/* vox-night, desk edition (docs/runbooks/vox-desk-spec.md). Facts: H. W. M. Olbers, "Ueber die Durchsichtigkeit des Weltraums" (1823);
   E. A. Poe, "Eureka: A Prose Poem" (1848) — light from the most distant stars has not reached us yet; modern answer: finite age
   (Planck 2018: 13.787 Gyr) plus expansion (redshift). Portrait: Poe, daguerreotype 1848, public domain (archival/SOURCES.json). */
const { H, C, EO, EI, L, $, rnd } = DESK;
const PR = n => `../build/print/${n}`;
const PAPER = '#F2EAD3';

function olbers(W, Hh) {
  const cx = W / 2, cy = Hh / 2, st = [], rays = [];
  for (let i = 0; i < 220; i++) { const r = 40 + Math.sqrt(rnd()) * 400, a = rnd() * 6.283; st.push([cx + r * Math.cos(a), cy + r * Math.sin(a) * .74, 1.4 + rnd() * 2.6]); }
  for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283 + rnd() * .1, r = 150 + rnd() * 230; rays.push([cx + r * Math.cos(a), cy + r * Math.sin(a) * .74]); }
  return `<defs><radialGradient id="sun"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".7" stop-color="#FFD77A"/><stop offset="1" stop-color="#E7963A"/></radialGradient></defs>
    ${st.map((s, i) => `<circle class="st" data-i="${i}" cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="${s[2].toFixed(1)}" fill="${PAPER}" opacity="0"/>`).join('')}
    ${rays.map(r => `<path class="ray" d="M${cx} ${cy}L${r[0].toFixed(1)} ${r[1].toFixed(1)}" stroke="#9FC4DC" stroke-width="1.8" fill="none" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle class="rs" cx="${r[0].toFixed(1)}" cy="${r[1].toFixed(1)}" r="5" fill="${PAPER}" opacity="0"/>`).join('')}
    <rect id="glare" width="${W}" height="${Hh}" fill="url(#sun)" opacity="0"/>
    <circle cx="${cx}" cy="${cy}" r="11" fill="${H.RED}" stroke="${PAPER}" stroke-width="3"/>
    ${H.mono(cx + 22, cy + 40, 'OBSERVER', { size: 17, ls: 3, color: PAPER })}${H.mono(40, 54, 'EVERY LINE OF SIGHT ENDS ON A STAR', { size: 17, ls: 3, color: PAPER })}`;
}
function wave(W, Hh) {
  let d = '', ph = 0;
  for (let x = 90; x <= W - 70; x += 2) { const f = (x - 90) / (W - 160), lam = 34 + 120 * f, amp = 70 - 42 * f; ph += 2 * Math.PI * 2 / lam; d += (x === 90 ? 'M' : 'L') + x + ' ' + (Hh / 2 + 10 - amp * Math.sin(ph)).toFixed(1); }
  return `<defs><linearGradient id="wg" gradientUnits="userSpaceOnUse" x1="90" x2="${W - 70}"><stop offset="0" stop-color="#8FB8E8"/><stop offset=".55" stop-color="#C9A6D8"/><stop offset="1" stop-color="#E0664A"/></linearGradient></defs>
    <circle cx="58" cy="${Hh / 2 + 10}" r="20" fill="${PAPER}"/><path id="wv" d="${d}" fill="none" stroke="url(#wg)" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
    ${H.mono(40, 54, 'LIGHT FROM A DISTANT GALAXY', { size: 17, ls: 3, color: PAPER })}${H.mono(W - 40, Hh - 34, 'STRETCHED · FAINTER · REDDER', { anchor: 'end', size: 17, ls: 3, color: '#E0664A' })}`;
}

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: '../film/timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['宇宙に星が無数にあるなら、\n夜空はなぜ暗いのでしょうか。', 'どの方向を見ても、\n視線の先にはいつか必ず星があるはず。',
    'それなら夜空は、太陽の表面のように\nまぶしく光っていてもおかしくない。', 'この矛盾は\n「オルバースのパラドックス」と呼ばれ、\n長く天文学者を悩ませました。',
    '1848年。答えに近づいたのは、\n作家のエドガー・アラン・ポーでした。', '遠すぎる星の光は、\nまだここに届いていないのではないか。',
    'いまの答えも、その方向です。\n宇宙には、およそ138億年前という\n始まりがある。', 'それより遠くの光はまだ届かない。\nしかも宇宙が膨らむせいで、\n遠い光ほど弱く引き伸ばされる。',
    '夜空の暗さは、宇宙に始まりがあったことを、\n静かに物語っているのです。'],
  foot: '出典：E. A. Poe『Eureka』(1848)、H. W. M. Olbers (1823)、Planck 2018<br>ポーの写真：1848年（PD）　その他の写真：AI生成イメージ（Gemini）を網点加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['星が無数にあるなら、', '夜空はなぜ<u>暗い</u>？'], build(s) {
      s.piece(H.print(PR('night.jpg'), 900, 780, { caption: 'AI生成イメージ' }), { x: 90, y: 440, rot: -1.5, at: .1, w: 900 });
      s.tape(440, 420, -5, .45, 170);
      s.piece(H.hand('こんなに星があるのに', 44), { x: 470, y: 1275, at: s.line(0, 2.6), mode: 'write', dur: .7, shadow: false });
    } },
    { line: 1, area: [1, 0], head: ['どこを見ても、', '視線は<u>星に当たる</u>'], build(s) {
      s.piece(H.print(PR('forest.jpg'), 450, 560, { caption: 'AI生成イメージ' }), { x: 50, y: 440, rot: -3, at: s.line(1, .05), w: 450 });
      s.piece(H.hand('森ではどこを見ても幹', 36), { x: 520, y: 560, at: s.line(1, .8), mode: 'write', dur: .6, shadow: false });
      const W = 900, Hh = 620;
      s.piece(H.plate(olbers(W, Hh), W, Hh), { x: 90, y: 780, rot: 1, at: s.line(1, 1.2), w: W });
      const t0 = s.snap(s.line(1, 1.8)), t1 = s.line(2, .2), tg = s.snap(s.line(2, 1.6));
      document.querySelectorAll('#desk .ray').forEach((r, i) => s.draw(r, t0 + i * .08, .3, { sfx: i % 4 === 0 ? 'tick' : false, gain: .7 }));
      s.sfx('swell', tg - 1.2, { raw: true, dur: 1.4 });
      s.piece(H.hand('まぶしいはず？', 44, '#B3261E', -4), { x: 560, y: 820, at: tg + .5, mode: 'write', dur: .5, shadow: false });
      s.anim(t => {
        const p = C((t - t0) / (t1 - t0));
        document.querySelectorAll('#desk .st').forEach(e => e.setAttribute('opacity', +e.dataset.i / 220 < p ? 1 : 0));
        document.querySelectorAll('#desk .rs').forEach((e, i) => e.setAttribute('opacity', t > t0 + i * .08 + .25 ? 1 : 0));
        $('glare').setAttribute('opacity', EO(C((t - tg) / 1.2)).toFixed(3));
      });
    } },
    { line: 3, area: [2, 0], head: ['この矛盾の名は、', '<u>オルバースの逆説</u>'], build(s) {
      s.piece(`<img src="${PR('telescope-sticker.png')}" width="600">`, { x: 400, y: 430, rot: 4, at: s.line(3, .05), w: 600 });
      s.piece(H.sticky([['1823年', 56], ['天文学者', 30, 700], ['オルバース', 42]], 330, 240), { x: 70, y: 560, rot: -5, at: s.line(3, .6), mode: 'pop', w: 330 });
      s.piece(H.clipping({ id: 'ob', kicker: 'H. W. M. OLBERS · BREMEN · 1823', lines: ['Ueber die Durchsichtigkeit', 'des Weltraums'], underline: [46, 520, 0], note: '＝「宇宙空間の透明さについて」', h: 300 }), { x: 100, y: 1080, rot: -1.5, at: s.line(3, 1.3), w: 880 });
      s.draw($('ob-u'), s.line(3, 2.4), .55);
    } },
    { line: 4, area: [3, 0], head: ['1848年、答えに近づいたのは', '<u>作家</u>だった'], build(s) {
      s.piece(H.print(PR('poe.jpg'), 520, 690, { caption: 'エドガー・アラン・ポー　1848年撮影（PD）' }), { x: 50, y: 450, rot: -3, at: s.line(4, .1), w: 520 });
      s.tape(230, 430, 5, s.line(4, .5));
      s.piece(H.clipping({ kicker: 'EDGAR ALLAN POE · NEW YORK · 1848', lines: ['EUREKA', 'A Prose Poem'], size: 46, w: 460, h: 280 }), { x: 580, y: 560, rot: 3, at: s.line(4, 1.6), w: 460 });
      s.piece(H.sticky([['遠い星の光は', 38], ['まだ', 32, 700], ['届いていない？', 38]], 380, 260), { x: 600, y: 920, rot: 5, at: s.line(5, .3), mode: 'pop', w: 380 });
    } },
    { line: 6, area: [3, 1], head: ['宇宙には、', '<u>始まり</u>がある'], build(s) {
      s.piece(H.print(PR('deep.jpg'), 940, 520, { caption: '遠い銀河（イメージ）　AI生成イメージ' }), { x: 70, y: 440, rot: -1.5, at: s.line(6, .05), w: 940 });
      s.tape(80, 425, -16, s.line(6, .4));
      const W = 600, Hh = 420, cx = W / 2, cy = Hh / 2 + 10;
      let pts = ''; for (let i = 0; i < 150; i++) { const r = Math.sqrt(rnd()) * 330, a = rnd() * 6.283, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a) * .5; if (y < 20 || y > Hh - 20) continue; pts += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r < 150 ? 3.6 : 2.2}" fill="${r < 150 ? PAPER : '#4F5D78'}"/>`; }
      const inner = `${pts}<path id="hz" d="${H.loop(cx, cy, 170, 84)}" fill="none" stroke="#FFD84A" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <circle cx="${cx}" cy="${cy}" r="9" fill="${H.RED}" stroke="${PAPER}" stroke-width="3"/>
        <g id="hzl" opacity="0">${H.mono(cx, cy - 106, 'LIGHT THAT HAS ARRIVED', { anchor: 'middle', size: 16, ls: 3, color: '#FFD84A' })}${H.mono(W - 30, Hh - 28, 'NOT YET ARRIVED', { anchor: 'end', size: 16, ls: 3, color: '#8D9AB4' })}</g>`;
      s.piece(H.plate(inner, W, Hh), { x: 60, y: 1010, rot: 1, at: s.line(6, 1.2), w: W });
      s.draw($('hz'), s.line(6, 2.2), .8);
      s.show($('hzl'), s.line(6, 2.9), { sfx: 'pin' });
      s.piece(H.numeral({ label: '宇宙の年齢', value: '138', unit: '億年', note: 'Planck 2018: 13.787 Gyr', w: 420, h: 300 }), { x: 640, y: 1010, rot: 3, at: s.line(6, 3.6), w: 420 });
    } },
    { line: 7, area: [2, 1], head: ['遠い光ほど、', '<u>弱く、赤く</u>'], build(s) {
      const W = 960, Hh = 560;
      s.piece(H.plate(wave(W, Hh), W, Hh), { x: 60, y: 470, rot: -1, at: s.line(7, .05), w: W });
      s.draw($('wv'), s.line(7, 2.6), 2.6, { sfx: 'swell' });
      s.piece(H.tab('REDSHIFT', '赤方偏移'), { x: 680, y: 1060, rot: 2.5, at: s.line(7, 3.4), w: 300 });
      s.piece(H.hand('宇宙が膨らむと、光の波も伸びる', 38), { x: 80, y: 1200, at: s.line(7, 4.4), mode: 'write', dur: .8, shadow: false });
    } },
    { line: 8, area: [1, 1], head: ['夜空の暗さは、', '宇宙の<u>始まり</u>を語る'], build(s) {
      s.piece(H.print(PR('night.jpg'), 900, 820, { caption: 'AI生成イメージ' }), { x: 90, y: 450, rot: 1.5, at: s.line(8, .05), w: 900 });
      s.tape(430, 432, 6, s.line(8, .45), 170);
      s.piece(H.hand('暗いのは、始まりがあったから', 40), { x: 120, y: 1300, at: s.line(8, 2.0), mode: 'write', dur: .8, shadow: false });
      s.piece(H.cover({ kicker: "OLBERS' PARADOX · 1823–1848", lines: ['夜空は、', '始まりの', '証拠。'], note: 'AGE OF THE UNIVERSE 13.8 Gyr' }), { area: [0, 1], x: 110, y: 420, rot: -2, at: s.line(8, .4), sfx: false });
      s.piece(H.tape(170), { area: [0, 1], x: 450, y: 395, rot: 4, at: s.line(8, .5), mode: 'tape', sfx: false });
    } },
  ],
});
