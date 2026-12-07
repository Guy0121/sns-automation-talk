/* vox-moonface, desk edition (docs/runbooks/vox-desk-spec.md). Theme: why the Moon always shows the same face.
   Facts: sidereal rotation and orbital period both about 27.3 days (synchronous rotation, tidal locking); most of the far side
   is never seen from Earth (libration shows about 59 % in total, so "大部分"). Apollo 11 placed the first laser ranging
   retroreflector in 1969; lunar laser ranging shows the Moon receding about 3.8 cm per year (NASA GSFC / JPL releases).
   Diagrams are schematic and say so; the reflector photo is an AI-made recreation and says so. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const P = '#F2EAD3', Y = '#FFD84A', B = '#9FC4DC';

/* orbit seen from above: Earth in the middle, the Moon at four places, the same side (red) always toward Earth */
function orbit(W, Hh) {
  const cx = W / 2, cy = Hh / 2 + 20, R = 200;
  const moons = [0, 90, 180, 270].map((d, i) => { const a = d * Math.PI / 180, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
    const fx = x - 30 * Math.cos(a), fy = y - 30 * Math.sin(a);
    return `<g id="om${i}" opacity="0"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="38" fill="${P}"/><circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="11" fill="${H.RED}"/></g>`; }).join('');
  return `${H.mono(36, 50, 'ORBIT · TOP VIEW', { size: 16, ls: 3, color: P })}${H.sans(W - 36, 50, '模式図（縮尺なし）', { anchor: 'end', size: 19, weight: 500, color: P })}
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${B}" stroke-width="2.5" stroke-dasharray="6 8"/>
    <circle cx="${cx}" cy="${cy}" r="62" fill="${B}"/>${H.sans(cx, cy + 12, '地球', { size: 32, anchor: 'middle', color: '#15233A' })}
    ${moons}<g id="oml" opacity="0">${H.sans(cx, Hh - 24, '赤い面が、いつも地球を向く', { size: 30, anchor: 'middle', color: Y })}</g>`;
}

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['月は、いつも同じ顔を地球に向けています。\n裏側の大部分は、\n地上からは見えません。',
    'でも月は、回っていないわけでは\nありません。約27日で一回、\n自転しています。',
    '地球の周りを回る公転も、同じ約27日。\n二つの周期が、\nぴったりそろっているのです。',
    '原因は、地球の引力です。\n月は、地球側と反対側に、\nわずかに引き伸ばされています。',
    'その膨らみに引力がブレーキをかけ、\n月の自転は、長い時間をかけて\n遅くなりました。',
    '自転と公転がそろったところで、\n落ち着きます。\nこれを、潮汐固定と呼びます。',
    '1969年、アポロ11号は\n月面に反射板を置きました。\n地球からレーザーを当て、\n往復の時間で距離を測ります。',
    'わかったのは、月が1年に約3.8cmずつ、\n地球から遠ざかっていることでした。',
    '月がいつも同じ顔なのは、\n偶然ではありません。引力が、\n長い時間をかけて作った形なのです。'],
  foot: '出典：NASA Goddard / JPL（月レーザー測距、アポロ11号の反射板 1969年、後退は年約3.8cm）。自転・公転の周期は約27.3日<br>図は模式図。写真：AI生成イメージ（Gemini、反射板は再現）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['月はいつも、', '<u>同じ顔</u>？'], build(s) {
      s.piece(H.print(PR('moon.jpg'), 940, 900, { caption: '満月　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.piece(H.sticky([['裏側は', 40, 700], ['見えない', 64]], 380, 270, 'pink'), { x: 600, y: 1100, rot: 5, at: s.line(0, 3.6), mode: 'pop', w: 380 });
    } },
    { line: 1, area: [1, 0], head: ['でも月は、', '<u>自転</u>している'], build(s) {
      s.piece(H.numeral({ label: '月の自転（1回）', value: '0', unit: '日', note: '約27.3日', w: 560, h: 400, color: H.RED, id: 'rot27' }), { x: 260, y: 540, rot: -2, at: s.line(1, 2.4), w: 560 });
      s.count($('rot27'), { from: 0, to: 27, at: s.line(1, 2.6), dur: 1.4 });
      s.piece(H.hand('回っていないわけではない', 42), { x: 120, y: 1080, rot: -3, at: s.line(1, .6), mode: 'write', dur: .8, shadow: false });
    } },
    { line: 2, area: [2, 0], head: ['公転も、', '<u>約27日</u>'], build(s) {
      const W = 900, Hh = 640;
      s.piece(H.plate(orbit(W, Hh), W, Hh), { x: 90, y: 470, rot: 1, at: s.line(2, .05), w: W });
      s.tape(80, 452, -8, s.line(2, .4));
      [0, 1, 2, 3].forEach(i => s.show($('om' + i), s.line(2, .8 + i * .7), { sfx: 'pin' }));
      s.show($('oml'), s.line(2, 4.0));
      s.piece(H.sticky([['自転 ＝ 公転', 40, 700], ['約27日', 58]], 400, 280), { x: 560, y: 1140, rot: 5, at: s.line(2, 4.6), mode: 'pop', w: 400 });
    } },
    { line: 3, area: [3, 0], head: ['地球の引力が、', '月を<u>伸ばす</u>'], build(s) {
      const W = 920, Hh = 620;
      const inner = `${H.mono(40, 54, 'TIDAL BULGE', { size: 18, ls: 4 })}${H.sans(W - 40, 54, '模式図（誇張）', { anchor: 'end', size: 20, weight: 500 })}
        <circle cx="170" cy="320" r="110" fill="${H.TEAL}"/>${H.sans(170, 332, '地球', { size: 34, anchor: 'middle', color: '#EFE8D8' })}
        ${H.rule ? '' : ''}<path d="M300 320H520" stroke="${H.INK}" stroke-width="3" stroke-dasharray="6 8"/>
        <ellipse cx="660" cy="320" rx="150" ry="100" fill="#E6E0CF" stroke="${H.INK}" stroke-width="5"/>
        ${H.sans(660, 334, '月', { size: 40, anchor: 'middle' })}
        <g id="bl" opacity="0">${H.sans(520, 470, '地球側', { size: 28, anchor: 'middle', color: H.RED })}${H.sans(800, 470, '反対側', { size: 28, anchor: 'middle', color: H.RED })}
        <path d="M512 320l-24 -14v28z M808 320l24 -14v28z" fill="${H.RED}"/></g>
        <g id="brk" opacity="0"><path d="M610 170A150 150 0 0 1 790 210" fill="none" stroke="${H.RED}" stroke-width="6" stroke-linecap="round"/><path d="M790 210l-28 -2 12 -22z" fill="${H.RED}"/>
        ${H.sans(700, 140, 'ブレーキ → 自転が遅くなる', { size: 30, anchor: 'middle', color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 520, rot: -1, at: s.line(3, .05), w: W });
      s.tape(70, 502, -10, s.line(3, .4)); s.tape(850, 510, 12, s.line(3, .5));
      s.show($('bl'), s.line(3, 3.4), { sfx: 'pin' });
      s.show($('brk'), s.line(4, .9), { sfx: 'pin' });
    } },
    { line: 5, area: [3, 1], head: ['そろって落ち着く、', '<u>潮汐固定</u>'], build(s) {
      const W = 900, Hh = 420;
      const inner = `${H.mono(40, 54, 'TIDAL LOCKING', { size: 18, ls: 4 })}
        ${H.sans(W / 2, 200, '自転の周期 ＝ 公転の周期', { size: 46, anchor: 'middle' })}
        ${H.sans(W / 2, 300, '約27.3日　　　約27.3日', { size: 40, anchor: 'middle', color: H.RED })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 520, rot: 1, at: s.line(5, .05), w: W });
      s.tape(80, 502, -8, s.line(5, .4));
      s.piece(H.stamp('潮汐固定', H.RED, 110), { x: 280, y: 1010, rot: -6, at: s.line(5, 3.2), mode: 'pop', w: 520 });
    } },
    { line: 6, area: [2, 1], head: ['1969年、', '<u>反射板</u>を置いた'], build(s) {
      s.piece(H.print(PR('reflector.jpg'), 940, 540, { caption: '月面の反射板　再現イメージ（AI生成）' }), { x: 70, y: 450, rot: 1.2, at: s.line(6, .05), w: 940 });
      s.tape(420, 430, 5, s.line(6, .4));
      s.piece(H.sticky([['1969年', 62], ['アポロ11号', 34, 700]], 380, 280, 'blue'), { x: 80, y: 1060, rot: -5, at: s.line(6, 1.6), mode: 'pop', w: 380 });
      const W = 520, Hh = 320;
      const inner = `${H.mono(30, 44, 'LASER RANGING', { size: 15, ls: 3 })}${H.sans(W - 30, 44, '模式図', { anchor: 'end', size: 18, weight: 500 })}
        <circle cx="70" cy="190" r="40" fill="${H.TEAL}"/><circle cx="450" cy="190" r="26" fill="#BDB6A4"/>
        <path id="lz" d="M110 170L424 170M424 210L110 210" stroke="${H.RED}" stroke-width="4" fill="none" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        ${H.sans(W / 2, 280, '往復の時間 → 距離', { size: 26, anchor: 'middle' })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 500, y: 1050, rot: 2, at: s.line(6, 3.6), w: W });
      s.draw($('lz'), s.line(6, 4.6), 1.2);
    } },
    { line: 7, area: [1, 1], head: ['月は、', '<u>遠ざかって</u>いる'], build(s) {
      s.piece(H.numeral({ label: '1年に遠ざかる距離', value: '0.0', unit: 'cm', note: '月レーザー測距（NASA）', w: 620, h: 420, color: H.RED, id: 'rc38' }), { x: 230, y: 520, rot: 2, at: s.line(7, .05), w: 620 });
      s.count($('rc38'), { from: 0, to: 3.8, at: s.line(7, 1.2), dur: 1.6, fmt: v => v.toFixed(1) });
      s.piece(H.hand('今も、少しずつ', 44), { x: 150, y: 1100, rot: -3, at: s.line(7, 3.0), mode: 'write', dur: .8, shadow: false });
    } },
    { line: 8, area: [0, 1], head: ['結論、', '<u>引力</u>が作った顔'], build(s) {
      s.piece(H.cover({ kicker: 'TIDAL LOCKING', lines: ['同じ顔は、', '引力が', '作った形。'], note: 'ROTATION · ORBIT · 27.3 DAYS · 3.8 CM / YEAR' }), { x: 110, y: 420, rot: -2, at: s.line(8, .05), w: 860 });
      s.tape(450, 395, 4, s.line(8, .45), 170);
    } },
  ],
});
