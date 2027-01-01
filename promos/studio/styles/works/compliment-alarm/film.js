/* A paper newsroom about a compliment and the alarm that only its giver hears. */
(() => {
  const P = PAPER, { A, INK, YEL } = P;
  const { W, H, E, at, blit, fade, mix, mk, seg, slip, text } = C;
  const X = S.cut, ev = S.ev, cue = name => ev[name][0];
  const RED = '#b74a31', GREEN = '#246e65';
  let art, subs;

  function rect(g, x, y, w, h, fill) {
    g.fillStyle = fill; g.fillRect(x, y, w, h);
  }
  function oval(g, x, y, a, b, fill) {
    g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 2 * Math.PI); g.fillStyle = fill; g.fill();
  }
  function stroke(g, x, y, ex, ey, color, width) {
    g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.strokeStyle = color; g.lineWidth = width; g.stroke();
  }
  function label(g, words, x, y, size = 48, fill = INK, options = {}) {
    text(g, words, x, y, { f: P.SF, w: 900, size, fill, align: 'center', k: 'lab', ...options });
  }
  function heads(g, a, b, t, start, hit, size = 97) {
    P.head(g, a, 93, 270, { size: 80, k: 'k', r: -.018 }, t, start);
    P.head(g, b, 89, 419, { size, k: 'c', r: .016, mk: [0, 4, hit] }, t, start + .10);
  }
  function background(g, dark, t) {
    g.drawImage(dark ? art.teal : art.cream, 0, 0);
    const color = dark ? '#b1d3bf6c' : '#394e4c62';
    const x = 102 + (t * 161 % 784);
    rect(g, 102, 1390, 811, 4, color);
    for (let i = 0; i < 18; i++) rect(g, 107 + (i * 45 + t * 161) % 801, 1403, 13, 14, color);
    rect(g, x, 1382, 26, 29, dark ? '#c2dbc9' : '#4b685e');
  }
  function hat(g, x, y, z, angle) {
    at(g, x, y, angle, z, () => {
      oval(g, 0, 111, 255, 62, '#15362e39');
      oval(g, 0, 70, 260, 91, '#d7ae59');
      oval(g, 0, 54, 252, 74, '#ecc66c');
      g.beginPath();
      g.moveTo(-166, 50); g.bezierCurveTo(-177, -97, -141, -151, -36, -162);
      g.bezierCurveTo(106, -180, 153, -115, 167, 42); g.closePath();
      g.fillStyle = '#f0ce7c'; g.fill();
      oval(g, -3, 41, 166, 36, '#dba951');
      rect(g, -165, 14, 332, 34, '#345950');
      for (let i = 0; i < 19; i++) stroke(g, -150 + i * 16, 22, -145 + i * 16, 43, '#779279', 2);
      rect(g, 72, 10, 57, 40, '#f8db92');
      rect(g, 81, 19, 39, 22, '#584e34');
    });
  }
  function lamp(g, x, y, angle, k, z = 1) {
    at(g, x, y, angle, z, () => {
      oval(g, 8, 123, 160, 42, '#10332841');
      rect(g, -136, 61, 272, 73, '#17292a');
      rect(g, -113, 20, 226, 46, '#d79e59');
      g.beginPath();
      g.moveTo(-105, 18); g.lineTo(-89, -84);
      g.quadraticCurveTo(0, -166, 90, -84);
      g.lineTo(105, 18); g.closePath();
      g.fillStyle = k > .12 ? '#dc7752' : '#a66352'; g.fill();
      oval(g, -28, -67, 25, 43, '#ffd1a76d');
      for (let i = 0; i < 6; i++) rect(g, -75 + i * 27, 87, 11, 23, '#4a6863');
    });
  }
  function memo(g, x, y, words, angle) {
    at(g, x, y, angle, 1, () => {
      blit(g, art.strip, 0, 0);
      label(g, words, 0, 0, Math.min(58, 740 / [...words].length));
    });
  }
  function opening(g, t) {
    background(g, true, t);
    heads(g, '褒めると迷惑？', '思いすぎです', t, -.69, cue('alarm'), 116);
    const impact = cue('alarm'), k = seg(t, impact - .39, impact, E.in3);
    hat(g, 565 + 24 * Math.sin(t * 2.1), 1129 - (1 - k) * 119, 1.27, -.085);
    lamp(g, 231, 822, .10 * Math.sin(t * 19) * (1 - seg(t, impact, impact + .75)), k, 1.03);
    P.rays(g, 229, 755, t, impact, 125, YEL);
    memo(g, 489, 1310, '気まずさ警報（寸劇）', -.046);
  }
  function scene(g, t) {
    background(g, false, t);
    heads(g, 'その帽子、', 'いいですね。', t, X[1] + .06, cue('hat'), 116);
    P.me(g, A.meStand, 247, 1215, 1.05, -.06, 1);
    P.person(g, 3, 716, 1220, .98, t, -1);
    const k = seg(t, cue('hat') - .14, cue('hat') + .45, E.out3);
    hat(g, 724 + 10 * Math.sin(t * 2.2), 795 + 56 * (1 - k), .62, .08);
    const hit = cue('siren');
    const ring = seg(t, hit - .06, hit + .03, E.out3) * (1 - seg(t, hit + .08, hit + .53, E.out3));
    lamp(g, 324, 771 + 16 * Math.sin(t * 3) - 43 * ring, -.15 + .05 * Math.sin(t * 7) + .22 * ring, 1, .72);
    P.rays(g, 324, 701, t, hit, 98, RED);
    memo(g, 499, 1296, '脳内だけ、大騒ぎ。', -.032);
  }
  function card(g, x, y, title, body, c, angle) {
    at(g, x, y, angle, 1, () => {
      blit(g, art.reply, 0, 0);
      label(g, title, 0, -111, 51, INK);
      stroke(g, -134, -41, 134, -41, '#786d5165', 5);
      label(g, body, 0, 47, 52, c);
    });
  }
  function research(g, t) {
    background(g, true, t);
    heads(g, '実験で聞いた', '言う前の予想', t, X[2] + .06, cue('dial'), 105);
    const move = seg(t, X[2] + .2, X[2] + .84, E.out3);
    card(g, 303, 1003 + (1 - move) * 155 + 17 * Math.sin(t * 2), '言う前', '相手は？', GREEN, -.09);
    lamp(g, 755, 999 - (1 - move) * 88, .08 + .022 * Math.sin(t * 6), move, 1.13);
    memo(g, 500, 1303, '褒める側に質問', .01);
  }
  function compare(g, t) {
    background(g, false, t);
    heads(g, '言ったあと', '相手の答えは？', t, X[3] + .07, cue('answer'), 102);
    const k = seg(t, cue('split') - .10, cue('split') + .40, E.out3);
    card(g, 277, 1008 + 19 * Math.sin(t * 2), '言う側の予想', '気まずい？', RED, -.056);
    card(g, 734, 1008 + 19 * Math.sin(t * 2 + 2.1), '相手の回答', 'うれしい', GREEN, .053);
    fade(g, k, () => memo(g, 501, 1311, '予想よりうれしく、気まずくない', -.015));
    P.note(g, 'Boothby・Bohns（2021）／模式図', 102, 1462, { fill: INK, size: 35 });
  }
  function third(g, t) {
    background(g, true, t);
    heads(g, '褒める人以外', '第三者の予想', t, X[4] + .07, cue('third'), 100);
    const k = seg(t, cue('third') - .19, cue('third') + .36, E.io3);
    P.person(g, 2, 296, 1197, 1.30, t, 1);
    card(g, mix(847, 691, k), 1022 + 16 * Math.sin(t * 2.7), '第三者', '比較的正確', GREEN, -.073);
    memo(g, 502, 1317, '言う本人の不安と関連', .017);
  }
  function reveal(g, t) {
    background(g, false, t);
    heads(g, '警報の場所は、', '言う側の頭の中', t, X[5] + .06, cue('quiet'), 99);
    const k = seg(t, cue('quiet') - .43, cue('quiet'), E.io3);
    lamp(g, mix(578, 295, k) + 20 * Math.sin(t * 2), 1033, (1 - k) * .18, 1, 1.22);
    hat(g, 725, 1086 + 14 * Math.sin(t * 2 + 1.2), .89, -.064);
    memo(g, 485, 1317, 'ふたりの感じ方は別々', -.028);
  }
  function finish(g, t) {
    background(g, true, t);
    heads(g, '速報です。', '帽子は無事', t, X[6] + .08, cue('end'), 117);
    const k = seg(t, cue('end') - .10, cue('end') + .24, E.out3);
    hat(g, 522 + 16 * Math.sin(t * 3), 1062, 1.38, mix(-.14, .04, k));
    lamp(g, 219, 837, -.1, 0, .8);
    fade(g, k, () => memo(g, 501, 1303, '帽子、異常なし。', -.04));
  }

  const list = [opening, scene, research, compare, third, reveal, finish];
  STY.film({
    id: 'w-compliment-alarm', style: 'P02', topic: '褒め言葉', D: S.D,
    setup() {
      P.setup();
      art = {
        teal: mk(W, H, g => P.bg(g, 't')),
        cream: mk(W, H, g => P.bg(g, 'c')),
        strip: slip(839, 118, 52, A.y, { amp: 7 }),
        reply: slip(375, 370, 89, A.c, { amp: 9 }),
      };
      subs = P.pages({
        b: ['そう言うだけで', '気まずさ警報'],
        c: ['褒め言葉を', '相手がどう'], d: ['実際に'],
        e: ['相手のうれしさ', '気まずさを'],
        f: ['言う本人', '第三者の予想は'], g: ['言おうとする'], h: ['帽子は'],
      });
    },
    draw(g, t) {
      let i = 0;
      while (i + 1 < list.length && t >= X[i + 1]) i++;
      list[i](g, t);
      if (i > 0) P.tear(g, t, [X[i] - .08, X[i] + .28]);
      if (t < S.D - .40) P.subs(g, t, subs);
      else fade(g, seg(t, S.D - .40, S.D - 1 / 60, E.io3), () => {
        opening(g, 0); P.subs(g, 0, subs);
      });
    },
  });
})();
