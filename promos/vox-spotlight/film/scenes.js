/* vox-spotlight, desk edition, beat style, NEXT-PLAN format + whisper hook. Plan: promos/vox-spotlight/PLAN.md.
   Sources: Gilovich, Medvec & Savitsky (2000) JPSP 78(2): students wearing an embarrassing T-shirt into a room guessed about half of the
   observers would notice; roughly a fifth did. Savitsky, Epley & Gilovich (2001) JPSP 81(1): after public failures people expected harsher
   judgments than observers actually made; actors focus on the blunder, observers weigh more. Bars and the spotlight are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  style: 'beat',
  bpm: 92,
  hook: true,
  subs: ['あの日のあなたの失敗。\nあれ、まだみんな\n覚えてると思ってませんか。',
    '恥ずかしいTシャツを着せて、\n学生を教室に入らせる\n実験があります。',
    '本人は、半分くらいの人が\n気づくと予想しました。\nでも実際に気づいたのは、\nおよそ2割だけ。',
    '人は、自分に当たるスポットライトを、\n実際の倍ほど\n明るく感じているのです。',
    'しかも、人前で問題に失敗した人は、\n周りの評価を、\n実際より厳しく予想しました。',
    'なぜなら、あなたは\n失敗の瞬間だけを見ている。\nでも周りは、\nあなたの他の面も見ているから。',
    'つまり答えは、周りはほとんど覚えていない。\n覚えていても、あなたが思うほど\n厳しくはないのです。',
    'だから、あの失敗を\n覚えているのは、\nたぶん、あなただけです。'],
  foot: '出典：Gilovich, Medvec & Savitsky (2000, JPSP)、Savitsky, Epley & Gilovich (2001, JPSP)<br>棒と光の図は模式図（割合は「およそ」）。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['あなたの失敗、', '周りは<u>覚えて</u>いるのか'], build(s) {
      s.punch('あなたの失敗\n覚えてる？', 0, { style: 'hold', veil: .45, dur: 2.0, y: 1180, size: 140, rot: -2 });
      s.piece(H.print(PR('room.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: -1.5, at: .05, w: 900 });
      s.tape(440, 410, -5, .3, 170);
      s.piece(H.sticky([['みんな', 40, 700], ['覚えてる？', 62]], 440, 260, 'pink'), { x: 320, y: 1090, rot: -4, at: s.line(0, 2.2), mode: 'pop', w: 440 });
    } },
    { line: 1, area: [1, 0], head: ['恥ずかしいTシャツで、', '<u>教室</u>へ'], build(s) {
      s.piece(`<img src="${PR('shirt-sticker.png')}" width="440">`, { x: 80, y: 460, rot: -6, at: s.line(1, .1), w: 440 });
      s.piece(H.sticky([['これを着て', 40, 700], ['教室へ', 84]], 400, 270, 'blue'), { x: 560, y: 900, rot: 5, at: s.line(1, 2.0), mode: 'pop', w: 400 });
    } },
    { line: 2, area: [2, 0], head: ['気づいたのは、', 'およそ<u>2割</u>だけ'], build(s) {
      const W = 920, Hh = 640;
      const inner = `${H.mono(40, 54, 'WHO NOTICED THE SHIRT', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(60, 215, '本人の予想', { size: 40, weight: 900, color: '#999' })}<rect x="300" y="170" width="560" height="64" fill="none" stroke="${H.INK}" stroke-width="3"/><rect id="g1" x="300" y="170" width="280" height="64" fill="#9AA8B0"/>
        <g id="t1" opacity="0">${H.sans(600, 222, '約半分', { size: 40, weight: 900, color: '#777' })}</g>
        ${H.sans(60, 375, '実際', { size: 40, weight: 900 })}<rect x="300" y="330" width="560" height="64" fill="none" stroke="${H.INK}" stroke-width="3"/><rect id="g2" x="300" y="330" width="115" height="64" fill="${H.TEAL}"/>
        <g id="t2" opacity="0">${H.sans(435, 382, 'およそ2割', { size: 40, weight: 900, color: H.TEAL })}</g>
        ${H.sans(W / 2, 540, '「気づかれた」と思った人の半分以下', { size: 36, anchor: 'middle', weight: 700 })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: 1, at: s.line(2, .05), w: W });
      s.grow($('g1'), s.line(2, .8), .6); s.show($('t1'), s.line(2, 1.6));
      s.grow($('g2'), s.line(2, 4.6), .4); s.show($('t2'), s.line(2, 5.2), { sfx: 'hit', gain: .6 });
      s.punch('2割だけ', s.line(2, 5.4), { y: 1340, size: 160 });
    } },
    { line: 3, area: [3, 0], head: ['スポットライトを、', '<u>倍</u>明るく感じる'], build(s) {
      const W = 920, Hh = 700;
      const inner = `${H.mono(40, 54, 'HOW BRIGHT IT FEELS', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        <g id="L1" opacity="0"><path d="M200 120L90 520H310Z" fill="#F3E6B8"/><ellipse cx="200" cy="520" rx="110" ry="30" fill="#EBD88F"/>${H.sans(200, 600, 'あなたの感じ方', { size: 34, anchor: 'middle', weight: 900 })}</g>
        <g id="L2" opacity="0"><path d="M640 300L590 520H690Z" fill="#EEE7D4"/><ellipse cx="640" cy="520" rx="50" ry="16" fill="#E2D9BF"/>${H.sans(640, 600, '実際', { size: 34, anchor: 'middle', weight: 900, color: H.TEAL })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 480, rot: -1, at: s.line(3, .05), w: W });
      s.show($('L1'), s.line(3, 1.0), { sfx: 'swish' }); s.show($('L2'), s.line(3, 2.2), { sfx: 'pop' });
    } },
    { line: 4, area: [3, 1], head: ['周りの評価を、', '<u>厳しく</u>見積もる'], build(s) {
      const W = 920, Hh = 640;
      const inner = `${H.mono(40, 54, 'HOW HARSHLY YOU ARE JUDGED', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(60, 215, '本人の予想', { size: 40, weight: 900 })}<rect id="h1x" x="330" y="170" width="520" height="64" fill="${H.RED}"/>
        ${H.sans(60, 375, '周りの実際', { size: 40, weight: 900, color: H.TEAL })}<rect id="h2x" x="330" y="330" width="240" height="64" fill="${H.TEAL}"/>
        <g id="hl" opacity="0">${H.rule(80, W - 80, 470)}${H.sans(W / 2, 565, '思うほど、厳しくない', { size: 54, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 500, rot: 1, at: s.line(4, .05), w: W });
      s.grow($('h1x'), s.line(4, 2.6), .7); s.grow($('h2x'), s.line(4, 3.6), .5); s.show($('hl'), s.line(4, 4.4), { sfx: 'thud' });
    } },
    { line: 5, area: [2, 1], head: ['あなたは失敗だけ、', '周りは<u>ほかの面</u>も'], build(s) {
      const W = 920, Hh = 720; let grid = '';
      for (let i = 0; i < 20; i++) { const x = 520 + (i % 5) * 70, y = 220 + Math.floor(i / 5) * 80;
        grid += i === 7 ? `<g id="gx" opacity="0">${H.sans(x, y + 18, '✕', { size: 50, anchor: 'middle', weight: 900, color: H.RED })}</g>` : `<circle class="gc" cx="${x}" cy="${y}" r="22" fill="${H.TEAL}" opacity="0"/>`; }
      const inner = `${H.mono(40, 54, 'WHAT EACH SIDE SEES', { size: 17, ls: 4 })}
        ${H.sans(220, 140, 'あなた', { size: 40, anchor: 'middle', weight: 900 })}${H.sans(660, 140, '周り', { size: 40, anchor: 'middle', weight: 900 })}
        <path d="M440 110V600" stroke="${H.INK}" stroke-width="3" stroke-dasharray="10 10"/>
        <g id="bx" opacity="0">${H.sans(220, 420, '✕', { size: 260, anchor: 'middle', weight: 900, color: H.RED })}</g>
        ${grid}
        ${H.sans(220, 660, '失敗の瞬間だけ', { size: 34, anchor: 'middle', weight: 700 })}${H.sans(660, 660, '他の面も一緒に', { size: 34, anchor: 'middle', weight: 700 })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 470, rot: -1, at: s.line(5, .05), w: W });
      s.show($('bx'), s.line(5, 1.4), { sfx: 'hit', gain: .6 });
      [...document.querySelectorAll('.gc')].forEach((el, k) => s.show(el, s.line(5, 3.6) + Math.floor(k / 5) * .163, { sfx: k % 5 ? false : 'pop', d: .06 }));
      s.show($('gx'), s.line(5, 3.6));
    } },
    { line: 6, area: [1, 1], head: ['答えは、周りは', 'ほとんど<u>覚えていない</u>'], build(s) {
      const W = 880, Hh = 620;
      const inner = `${H.mono(40, 54, 'THE ANSWER', { size: 17, ls: 4 })}
        <g id="a1" opacity="0">${H.sans(W / 2, 220, 'ほとんど', { size: 56, anchor: 'middle', weight: 900 })}${H.sans(W / 2, 320, '覚えていない', { size: 84, anchor: 'middle', weight: 900, color: H.RED })}</g>
        <g id="a2" opacity="0">${H.rule(80, W - 80, 400)}${H.sans(W / 2, 500, '覚えていても、思うほど厳しくない', { size: 42, anchor: 'middle', weight: 900 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 500, rot: -1, at: s.line(6, .05), w: W });
      s.show($('a1'), s.line(6, 1.4), { sfx: 'hit', gain: .6 }); s.show($('a2'), s.line(6, 3.4), { sfx: 'thud' });
      s.punch('覚えていない', s.line(6, 2.2), { y: 1340, size: 130, color: H.RED });
    } },
    { line: 7, area: [0, 1], head: ['覚えているのは、', 'たぶん<u>あなただけ</u>'], build(s) {
      s.piece(H.print(PR('room.jpg'), 900, 760, { caption: '写真　AI生成イメージ' }), { x: 90, y: 430, rot: 1.5, at: s.line(7, .05), w: 900 });
      s.piece(H.sticky([['覚えているのは', 36, 700], ['あなただけ', 70]], 480, 280, ''), { x: 300, y: 1090, rot: 4, at: s.line(7, 1.8), mode: 'pop', w: 480 });
    } },
  ],
});
