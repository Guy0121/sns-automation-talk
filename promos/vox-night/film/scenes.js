/* vox-night: why the night sky is dark (Olbers' paradox). Facts: H. W. M. Olbers 1823 ("Über die Durchsichtigkeit des Weltraums"),
   E. A. Poe "Eureka: A Prose Poem" (1848) suggested light from the most distant stars has not reached us yet; modern answer: finite age
   (~13.8 billion years) plus expansion (redshift). Portrait: Poe, daguerreotype 1848 (public domain, Wikimedia Commons). */
const IMG = n => `../generated-images/${n}`;
const { H, C, EO, EI, L, $, rnd } = VOX;
const SVG = (w, h, inner) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`;

function olbers(W, Hh) {
  const cx = W / 2, cy = Hh / 2, stars = [], rays = [];
  for (let i = 0; i < 220; i++) { const r = 40 + Math.sqrt(rnd()) * 380, a = rnd() * 6.283; stars.push([cx + r * Math.cos(a), cy + r * Math.sin(a) * .78, 1.5 + rnd() * 2.8]); }
  for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283 + rnd() * .1, r = 150 + rnd() * 240; rays.push([cx + r * Math.cos(a), cy + r * Math.sin(a) * .78]); }
  return `<defs><radialGradient id="sun"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".7" stop-color="#FFD77A"/><stop offset="1" stop-color="#F2A03D"/></radialGradient><clipPath id="oc"><rect width="${W}" height="${Hh}"/></clipPath></defs>
    <g clip-path="url(#oc)"><rect width="${W}" height="${Hh}" fill="#0B1530"/>
    ${stars.map((s, i) => `<circle class="st" data-i="${i}" cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="${s[2].toFixed(1)}" fill="#FFF4D6" opacity="0"/>`).join('')}
    ${rays.map((r, i) => `<path class="ray" d="M${cx} ${cy}L${r[0].toFixed(1)} ${r[1].toFixed(1)}" stroke="#9FD0FF" stroke-width="2" fill="none" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle class="rs" cx="${r[0].toFixed(1)}" cy="${r[1].toFixed(1)}" r="5" fill="#FFF4D6" opacity="0"/>`).join('')}
    <rect id="glare" width="${W}" height="${Hh}" fill="url(#sun)" opacity="0"/>
    <circle cx="${cx}" cy="${cy}" r="12" fill="#E8412C" stroke="#fff" stroke-width="3"/><text x="${cx + 20}" y="${cy + 44}" font-size="26" font-weight="900" fill="#fff" style="paint-order:stroke;stroke:#0B1530;stroke-width:5px">わたしたち</text>
    <g id="brt" opacity="0"><rect x="${W - 330}" y="24" width="300" height="60" fill="#E8412C"/><text x="${W - 314}" y="66" font-size="34" font-weight="900" fill="#fff">まぶしいはず？</text></g></g>
    <rect width="${W}" height="${Hh}" fill="none" stroke="#1A1A1A" stroke-width="2"/>`;
}
function wave(W, Hh) {
  let d = '', ph = 0, x = 70;
  for (; x <= W - 70; x += 2) { const f = (x - 70) / (W - 140), lam = 34 + 120 * f, amp = 70 - 40 * f; ph += 2 * Math.PI * 2 / lam; d += (x === 70 ? 'M' : 'L') + x + ' ' + (Hh / 2 - amp * Math.sin(ph)).toFixed(1); }
  return `<defs><linearGradient id="wg" gradientUnits="userSpaceOnUse" x1="70" x2="${W - 70}"><stop offset="0" stop-color="#3B7BF6"/><stop offset=".5" stop-color="#9B6BD6"/><stop offset="1" stop-color="#E63946"/></linearGradient></defs>
    <rect width="${W}" height="${Hh}" fill="#0B1530"/><circle cx="50" cy="${Hh / 2}" r="22" fill="#FFF4D6"/>
    <path id="wv" d="${d}" fill="none" stroke="url(#wg)" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
    <text x="70" y="70" font-size="30" font-weight="900" fill="#9FC4FF">遠い銀河を出た光</text><text x="${W - 70}" y="${Hh - 40}" text-anchor="end" font-size="30" font-weight="900" fill="#FF8A8A">届くころには 弱く、赤く</text>
    <rect width="${W}" height="${Hh}" fill="none" stroke="#1A1A1A" stroke-width="2"/>`;
}

VOX.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  hook: true,
  subs: ['宇宙に星が無数にあるなら、夜空はなぜ暗いのでしょうか。', 'どの方向を見ても、視線の先にはいつか必ず星があるはず。',
    'それなら夜空は、太陽の表面のようにまぶしく光っていてもおかしくない。', 'この矛盾は「オルバースのパラドックス」と呼ばれ、長く天文学者を悩ませました。',
    '1848年。答えに近づいたのは、作家のエドガー・アラン・ポーでした。', '遠すぎる星の光は、まだここに届いていないのではないか。',
    'いまの答えも、その方向です。宇宙には、およそ138億年前という始まりがある。', 'それより遠くの光はまだ届かない。しかも宇宙が膨らむせいで、遠い光ほど弱く引き伸ばされる。',
    '夜空の暗さは、宇宙に始まりがあったことを、静かに物語っているのです。'],
  foot: '出典：E. A. Poe『Eureka』(1848)、H. W. M. Olbers (1823)<br>ポーの写真：1848年（PD）　その他の写真：AI生成イメージ（Gemini）',
  scenes: [
    { line: 0, head: ['星が無数にあるなら', '夜空はなぜ<span class="hl">暗い</span>？'], build(s) {
      s.card(H.photo(IMG('night-sky.jpg'), 940, 900, { credit: 'AI生成イメージ', halftone: .25 }), { x: 70, y: 450, rot: -1.5, at: .05, from: 'bottom', zoom: .05 });
    } },
    { line: 1, head: ['どこを見ても', '視線は<span class="hl">星に当たる</span>'], build(s) {
      s.card(H.photo(IMG('forest.jpg'), 470, 600, { credit: 'AI生成イメージ' }), { x: 50, y: 440, rot: -3, at: s.line(1, .05), from: 'left', w: 470 });
      s.card(H.tag('森の中では、どこを見ても幹', '#1A1A1A', '#fff', 30), { x: 540, y: 520, rot: 2, at: s.line(1, .8), from: 'pop', kind: 'tag' });
      const W = 880, Hh = 640;
      s.card(H.paper(SVG(W, Hh, olbers(W, Hh)), W, Hh, { tear: 6 }), { x: 100, y: 770, rot: 1, at: s.line(1, 1.3), from: 'bottom', kind: 'paper', w: W, out: s.line(3) - .12 });
      const t0 = s.snap(s.line(1, 1.9)), t1 = s.line(2, .2), tg = s.snap(s.line(2, 1.2));
      document.querySelectorAll('#cam .ray').forEach((r, i) => s.draw(r, t0 + i * .09, .35, { sfx: i % 4 === 0 ? 'tick' : false, gain: .7 }));
      s.sfx('swell', tg - 1.2, { raw: true, dur: 1.4 });
      s.show($('brt'), tg + .3, { sfx: 'pin' });
      s.anim(t => {
        const p = C((t - t0) / (t1 - t0));
        document.querySelectorAll('#cam .st').forEach(e => { e.setAttribute('opacity', +e.dataset.i / 220 < p ? 1 : 0); });
        document.querySelectorAll('#cam .rs').forEach((e, i) => e.setAttribute('opacity', t > t0 + i * .09 + .3 ? 1 : 0));
        $('glare').setAttribute('opacity', EO(C((t - tg) / 1.2)).toFixed(3));
      });
    } },
    { line: 3, head: ['この矛盾の名は', '<span class="hl">オルバースの逆説</span>'], build(s) {
      s.card(H.cutout(IMG('telescope.cutout.png'), 720), { x: 300, y: 400, rot: 4, at: s.line(3, .05), from: 'right', kind: 'cutout', w: 720 });
      s.card(H.paper(`<text x="440" y="64" text-anchor="middle" font-size="24" letter-spacing="6" fill="#555" font-family="Noto Serif JP">H. W. M. OLBERS · 1823</text><path d="M60 84H820" stroke="#333" stroke-width="1.5"/>
        <text x="440" y="150" text-anchor="middle" font-size="40" font-style="italic" font-weight="700" font-family="Noto Serif JP">Über die Durchsichtigkeit</text>
        <text x="440" y="200" text-anchor="middle" font-size="40" font-style="italic" font-weight="700" font-family="Noto Serif JP">des Weltraums</text>
        <text x="440" y="256" text-anchor="middle" font-size="28" font-weight="700" fill="#B3261E">＝「宇宙空間の透明さについて」</text>`, 880, 290), { x: 90, y: 1060, rot: -1.5, at: s.line(3, 1.0), from: 'left', kind: 'paper', w: 880 });
      s.card(H.sticky([['1823年', 56], ['天文学者', 32, 700], ['オルバース', 42]], 320, 240), { x: 70, y: 560, rot: -5, at: s.line(3, 2.2), from: 'top', kind: 'sticky' });
    } },
    { line: 4, head: ['1848年、答えに近づいたのは', '<span class="hl">作家</span>だった'], build(s) {
      s.card(H.cutout('../archival/poe-1848.png', 520, 694, { credit: 'エドガー・アラン・ポー（1848年の写真、PD）' }), { x: 50, y: 450, rot: -3, at: s.line(4, .1), from: 'left', kind: 'cutout', w: 520 });
      s.card(H.paper(`<text x="230" y="70" text-anchor="middle" font-size="22" letter-spacing="5" fill="#555" font-family="Noto Serif JP">EDGAR A. POE · 1848</text><path d="M40 90H420" stroke="#333" stroke-width="1.5"/>
        <text x="230" y="160" text-anchor="middle" font-size="62" font-weight="900" font-family="Noto Serif JP" letter-spacing="4">EUREKA</text>
        <text x="230" y="210" text-anchor="middle" font-size="28" font-style="italic" font-family="Noto Serif JP">A Prose Poem</text>`, 460, 250), { x: 580, y: 560, rot: 3, at: s.line(4, 1.6), from: 'right', kind: 'paper', w: 460 });
      s.card(H.sticky([['遠い星の光は', 40], ['まだ', 36, 700], ['届いていない？', 40]], 380, 260), { x: 600, y: 900, rot: 5, at: s.line(5, .3), from: 'top', kind: 'sticky' });
    } },
    { line: 6, head: ['宇宙には', '<span class="hl">始まり</span>がある'], build(s) {
      s.card(H.photo(IMG('deep-field.jpg'), 940, 560, { credit: 'AI生成イメージ', halftone: .2 }), { x: 70, y: 440, rot: -1.5, at: s.line(6, .05), from: 'bottom', w: 940 });
      const W = 880, Hh = 400, cx = W / 2, cy = Hh / 2;
      let pts = ''; for (let i = 0; i < 160; i++) { const r = Math.sqrt(rnd()) * 420, a = rnd() * 6.283, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a) * .45; if (y < 8 || y > Hh - 8) continue; pts += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r < 170 ? 4 : 2.5}" fill="${r < 170 ? '#FFF4D6' : '#5A6478'}"/>`; }
      const inner = `<rect width="${W}" height="${Hh}" fill="#0B1530"/>${pts}<path id="hz" d="${H.ell(cx, cy, 190, 92)}" fill="none" stroke="#FFD84A" stroke-width="5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <circle cx="${cx}" cy="${cy}" r="10" fill="#E8412C" stroke="#fff" stroke-width="3"/>
        <g id="hzl" opacity="0"><text x="${cx}" y="${cy - 110}" text-anchor="middle" font-size="28" font-weight="900" fill="#FFD84A">光が届く時間：最大 約138億年</text><text x="${W - 30}" y="${Hh - 24}" text-anchor="end" font-size="26" font-weight="700" fill="#AAB3C5">その先の光は、まだ届かない</text></g>
        <rect width="${W}" height="${Hh}" fill="none" stroke="#1A1A1A" stroke-width="2"/>`;
      s.card(H.paper(SVG(W, Hh, inner), W, Hh, { tear: 6 }), { x: 100, y: 1010, rot: 1, at: s.line(6, 1.6), from: 'right', kind: 'paper', w: W });
      s.draw($('hz'), s.line(6, 2.6), .9);
      s.show($('hzl'), s.line(6, 3.2), { sfx: 'pin' });
    } },
    { line: 7, head: ['遠い光ほど', '<span class="hl">弱く、赤く</span>'], build(s) {
      const W = 940, Hh = 560;
      s.card(H.paper(SVG(W, Hh, wave(W, Hh)), W, Hh, { tear: 6 }), { x: 70, y: 470, rot: -1, at: s.line(7, .05), from: 'bottom', kind: 'paper', w: W });
      s.draw($('wv'), s.line(7, 2.4), 2.6, { sfx: 'swell' });
      s.card(H.tag('宇宙が膨らむと、光の波も引き伸ばされる（赤方偏移）', '#1A1A1A', '#fff', 28), { x: 80, y: 1100, rot: -1, at: s.line(7, 3.6), from: 'pop', kind: 'tag' });
    } },
    { line: 8, head: ['夜空の暗さは', '宇宙の<span class="hl">始まり</span>を語る'], build(s) {
      s.card(H.photo(IMG('night-sky.jpg'), 1000, 900, { credit: 'AI生成イメージ', halftone: .25 }), { x: 40, y: 450, rot: 1, at: s.line(8, .05), from: 'bottom', zoom: .06 });
    } },
  ],
});
