/* FORMAT D "variety telop" (variation test, 2026-12-13). Same narration/timing as vox-lottery (copied locally, not committed).
   Look: Japanese variety-TV grammar on a dark set: big framed photos, yellow/red caption bands (telop) that slam in with a
   "ドン", camera punch-ins on every caption (motion 2.0), TV-graphic diagrams (donut, counter, bars) on white rounded panels. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../../vox-lottery/build/print/${n}`;
const svg = (w, h, inner) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible">${inner}</svg>`;
const G = (txt, x, y, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" font-family="Zen Kaku Gothic New" font-weight="900" font-size="${o.size || 64}" fill="${o.color || H.INK}">${txt}</text>`;
const panel = (w, h, inner) => `<div style="width:${w}px;height:${h}px;background:#fff;border-radius:36px;box-shadow:0 18px 0 rgba(0,0,0,.35)">${svg(w, h, inner)}</div>`;
const frame = (src, w, h) => `<div style="width:${w}px;height:${h}px;background:#fff;padding:18px;box-sizing:border-box;box-shadow:0 18px 0 rgba(0,0,0,.35)"><img src="${src}" style="width:100%;height:100%;object-fit:cover;display:block"></div>`;
const T = (s, txt, at, o = {}) => s.punch(txt, at, Object.assign({ cls: 'telop' + (o.red ? ' red' : ''), size: 96, style: 'slam', dur: o.dur || 1.6 }, o));

DESK.define({
  timing: 'timing.json',
  desk: [4, 2],
  deskColor: '#202024',
  theme: 'telop',
  motion: 2.0,
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['あなたが払った300円。\n戻ってくるのは、平均で150円以下。\n宝くじは、買った瞬間に\n半分を失う仕組みです。',
    'これは法律で決まっています。\n当たりに回せるのは、売り上げの半分まで。\n残りは、自治体の事業や経費に回ります。',
    'しかも、年末ジャンボの1等は、\n2000万枚に1枚。',
    '毎日1枚ずつ買っても、\n当たるまでに何万年もかかる確率です。',
    'では、なぜ買うのか。人の脳は、\nとても小さな確率を、\n実際より大きく感じるからです。',
    '2000万分の1も、頭の中では\n「もしかしたら」に変わるのです。',
    'つまり答えは、お金としては損。\nでも人は、「もしかしたら」を\n買っている。',
    '当たらないのに買うのは、\nバカだからではない。脳が、\n小さな夢を大きく見せるからです。'],
  foot: 'フォーマット試作 D「バラエティ・テロップ」（宝くじの回の音声を流用）',
  scenes: [
    { line: 0, area: [0, 0], head: ['宝くじ、当たらないのに', 'なぜ<u>買う</u>のか'], build(s) {
      s.punch('当たらない\nのに、\nなぜ買う？', 0, { style: 'hold', veil: .3, dur: 2.0, y: 1180, size: 140, rot: -2 });
      s.piece(frame(PR('tickets.jpg'), 940, 760), { x: 70, y: 440, rot: -2, at: .05, w: 940 });
      T(s, '払った 300円', s.line(0, 2.2), { y: 1120, rot: -3, size: 88 });
      T(s, '戻るのは150円以下!?', s.line(0, 3.6), { y: 1250, rot: 2, size: 72, red: true });
    } },
    { line: 1, area: [1, 0], head: ['法律で、当たりは', '<u>半分まで</u>'], build(s) {
      const R = 200, cx = 470, cy = 300, half = `M${cx} ${cy - R}A${R} ${R} 0 0 1 ${cx} ${cy + R}`;
      s.piece(panel(940, 740, `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#E4E0D6" stroke-width="110"/>
        <path id="dn" d="${half}" fill="none" stroke="#E5332A" stroke-width="110" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <g id="d1" opacity="0">${G('当たり 半分まで', 640, 600, { size: 54, color: '#E5332A' })}</g>
        <g id="d2" opacity="0">${G('残り', 220, 600, { size: 54 })}</g>
        ${G('売上', cx, cy + 20, { size: 64 })}${G('当せん金付証票法 第5条', 470, 690, { size: 34, color: '#777' })}`), { x: 70, y: 470, rot: 1, at: s.line(1, .05), mode: 'pop', w: 940 });
      s.draw($('dn'), s.line(1, 2.4), 1.0, { sfx: 'swish' }); s.show($('d1'), s.line(1, 3.4), { sfx: 'hit', gain: .6 }); s.show($('d2'), s.line(1, 5.0));
      T(s, '法律で決まってる', s.line(1, 4.0), { y: 1290, rot: -2, size: 80 });
    } },
    { line: 2, area: [2, 0], head: ['1等は', '<u>2000万枚</u>に1枚'], build(s) {
      s.piece(panel(960, 520, `${G('年末ジャンボ 1等', 480, 120, { size: 52, color: '#777' })}<text x="480" y="300" text-anchor="middle" font-family="Zen Kaku Gothic New" font-weight="900" font-size="150" fill="#E5332A"><tspan id="cnt">20,000,000</tspan></text>${G('枚に 1 枚', 480, 440, { size: 90 })}`), { x: 60, y: 600, rot: -1, at: s.line(2, .05), mode: 'pop', w: 960 });
      s.count($('cnt'), { from: 0, to: 20000000, at: s.line(2, .3), dur: 2.6 });
    } },
    { line: 3, area: [3, 0], head: ['毎日買っても', '<u>何万年</u>'], build(s) {
      let cal = ''; for (let i = 0; i < 48; i++) cal += `<rect id="k${i}" x="${60 + (i % 8) * 104}" y="${60 + Math.floor(i / 8) * 90}" width="88" height="74" rx="10" fill="#E4E0D6" opacity="0"/>`;
      s.piece(panel(940, 640, cal), { x: 70, y: 520, rot: 1, at: s.line(3, .05), mode: 'pop', w: 940 });
      for (let i = 0; i < 48; i++) s.show($('k' + i), s.line(3, .3) + Math.floor(i / 8) * .163, { sfx: i % 8 ? false : 'pop', d: .05 });
      T(s, '何万年!?', s.line(3, 2.2), { y: 1250, size: 150, red: true, rot: -3 });
    } },
    { line: 4, area: [3, 1], head: ['小さな確率を、脳は', '<u>大きく</u>感じる'], build(s) {
      s.piece(panel(940, 600, `${G('本当の確率', 210, 170, { size: 48 })}<rect x="380" y="115" width="500" height="80" rx="40" fill="#E4E0D6"/><rect x="380" y="115" width="14" height="80" rx="7" fill="${H.INK}"/>
        ${G('感じる確率', 210, 370, { size: 48, color: '#E5332A' })}<rect x="380" y="315" width="500" height="80" rx="40" fill="#E4E0D6"/><rect id="fb" x="380" y="315" width="330" height="80" rx="40" fill="#E5332A"/>
        <g id="nt" opacity="0">${G('小さいほど、大きく感じる', 470, 520, { size: 48 })}</g>`), { x: 70, y: 520, rot: -1, at: s.line(4, .05), mode: 'pop', w: 940 });
      s.grow($('fb'), s.line(4, 2.4), 1.3); s.show($('nt'), s.line(4, 3.8));
      T(s, '脳のクセ', s.line(4, 4.6), { y: 1290, rot: 2 });
    } },
    { line: 5, area: [2, 1], head: ['2000万分の1が、', '<u>もしかしたら</u>に'], build(s) {
      s.piece(`<img src="${PR('jar-sticker.png')}" width="440">`, { x: 320, y: 470, rot: -6, at: s.line(5, .1), w: 440 });
      T(s, 'もしかしたら…', s.line(5, 1.4), { y: 1200, size: 110, rot: -3, dur: 2.2 });
    } },
    { line: 6, area: [1, 1], head: ['答えは、', 'お金としては<u>損</u>'], build(s) {
      T(s, '答え：お金としては損', s.line(6, .5), { y: 800, size: 74, red: true, rot: -2, dur: 3.6 });
      T(s, '「もしかしたら」を買ってる', s.line(6, 2.6), { y: 1080, size: 62, rot: 2, dur: 1.7 });
    } },
    { line: 7, area: [0, 1], head: ['当たらないのに', '買うのは<u>脳のクセ</u>'], build(s) {
      s.piece(frame(PR('tickets.jpg'), 940, 760), { x: 70, y: 440, rot: 2, at: s.line(7, .05), w: 940 });
      T(s, 'バカじゃない', s.line(7, .9), { y: 1150, rot: -3 });
      T(s, '脳が夢を大きく見せる', s.line(7, 2.9), { y: 1280, size: 72, red: true, rot: 2, dur: 2.4 });
    } },
  ],
});
