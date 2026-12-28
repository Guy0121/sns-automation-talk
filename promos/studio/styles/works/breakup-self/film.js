/* 落とし物係の紙面。二人の写真と、一人に返る映画の切符を軸にする。 */
(() => {
  const N = PAPER;
  const { W, H, E, seg, mix, clamp, at, fade, blit, text, slip, rr } = C;
  const { A, INK, TEAL, YEL, CREAM } = N;
  const white = '#fff8e6';
  const shadow = '#133433';
  const names = ['missing', 'grow', 'stall', 'loss', 'distress', 'reveal', 'search', 'ticket'];
  const titles = [
    ['別れたら、', '自分が迷子。', '迷子'],
    ['あの人と、', '広がる世界。', '世界'],
    ['映画館の前で、', '私、何が好き？', '好き'],
    ['広がったぶん、', '欠けた「私」。', '欠けた'],
    ['私がぼやけると、', '別れがつらい。', 'つらい'],
    ['いなくなる、', 'あの頃の私。', '私'],
    ['思い出す夜に、', '私を探してる？', '私'],
    ['落とし物係', '持ち主　あなた', 'あなた'],
  ];
  let captions, cards, photo;

  function setup() {
    N.setup();
    captions = N.pages({
      b: ['映画を観る'],
      c: ['あれ、'],
      d: ['恋で自分の世界が', '別れた後に、'],
      e: ['分からないほど'],
      f: ['恋と一緒に'],
      g: ['あの頃の私'],
      h: ['あなたの'],
    });
    cards = {
      profile: slip(450, 585, 14, A.c, { amp: 10 }),
      ticket: slip(615, 225, 29, A.y, { amp: 7 }),
      photo: slip(470, 510, 25, A.c, { amp: 9 }),
      window: slip(807, 168, 35, A.k, { amp: 8 }),
    };
    photo = PROPS.sprite('photo', 430, PROPS.PAL.P02);
  }

  function caption(g, value, x, y, size, options = {}) {
    text(g, value, x, y, {
      f: N.HF, size, w: 800, fill: INK, k: 'label', align: 'center', ...options,
    });
  }

  function rectangle(g, x, y, w, h, color, radius = 0) {
    g.fillStyle = color;
    rr(g, x, y, w, h, radius);
    g.fill();
  }

  function line(g, x, y, x2, y2, color, width = 7) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x2, y2);
    g.stroke();
  }

  function chip(g, value, x, y, w, color = INK, size = 37) {
    rectangle(g, x - w / 2, y - 33, w, 66, color, 7);
    caption(g, value, x, y, size, { fill: color === YEL || color === CREAM ? INK : white });
  }

  function ticket(g, x, y, scale, angle, value, detail) {
    at(g, x, y, angle, scale, () => {
      blit(g, cards.ticket, 0, 0);
      g.save();
      g.setLineDash([8, 14]);
      line(g, 184, -79, 184, 79, shadow, 5);
      g.restore();
      caption(g, value, -49, -33, 55);
      caption(g, detail, -48, 49, 33);
      for (let i = 0; i < 6; i++) line(g, 210 + 10 * i, -29, 210 + 10 * i, 29, INK, i % 2 ? 6 : 3);
    });
  }

  function identity(g, x, y, scale, angle, completeness, title) {
    at(g, x, y, angle, scale, () => {
      blit(g, cards.profile, 0, 0);
      rectangle(g, -162, -226, 324, 352, '#d7d8c9', 6);
      g.save();
      g.setLineDash([13, 12]);
      g.strokeStyle = TEAL;
      g.lineWidth = 6;
      g.beginPath();
      g.ellipse(0, -123, 63, 76, 0, 0, 7);
      g.stroke();
      g.beginPath();
      g.moveTo(-105, 90);
      g.quadraticCurveTo(-78, -49, 0, -42);
      g.quadraticCurveTo(78, -49, 105, 90);
      g.closePath();
      g.stroke();
      g.restore();
      if (completeness > 0) fade(g, completeness, () => {
        g.save();
        g.beginPath();
        g.rect(-163, -227, 326, 355);
        g.clip();
        N.me(g, A.meStand, -27, 227, .99, 0, 1);
        g.restore();
      });
      caption(g, title, 0, 204, 46);
    });
  }

  function photograph(g, x, y, scale, angle, alone, t) {
    at(g, x, y, angle, scale, () => {
      blit(g, cards.photo, 0, 0);
      rectangle(g, -190, -201, 380, 352, '#8db8ac', 6);
      g.save();
      g.beginPath();
      g.rect(-190, -201, 380, 352);
      g.clip();
      N.me(g, A.meStand, alone ? -9 : -87, 190, .79, 0, 1);
      if (!alone) N.person(g, 5, 76, 194, .81, t, -1);
      g.restore();
      caption(g, alone ? 'あの頃の私' : '二人でいた頃', 0, 203, 43);
    });
  }

  function theater(g, x, y, time, bend) {
    at(g, x, y, bend, 1, () => {
      rectangle(g, -304, -252, 608, 502, shadow, 14);
      rectangle(g, -279, -150, 558, 376, '#f3eada', 8);
      rectangle(g, -280, -223, 560, 79, INK, 8);
      caption(g, '映画館', 0, -182, 51, { fill: white });
      for (let i = 0; i < 3; i++) {
        const xx = (i - 1) * 166;
        const yy = 36 + 8 * Math.sin(time * 4 + i);
        rectangle(g, xx - 70, yy - 116, 140, 236, i === 1 ? TEAL : '#63777a', 5);
        caption(g, ['恋', '旅', '謎'][i], xx, yy - 40, 52, { fill: white });
        line(g, xx - 36, yy + 58, xx + 36, yy + 58, white, 6);
      }
    });
  }

  function movement(g, elapsed, index, draw) {
    const theta = elapsed * 3.7 + index * .62;
    g.save();
    g.translate(22 * Math.sin(theta), 19 * Math.cos(theta));
    draw();
    g.restore();
  }

  function heading(g, index, t, hit) {
    const [upper, lower, marker] = titles[index];
    const enter = index ? S.cut[index] - .105 : -1;
    N.head(g, upper, 83, 210, { size: Math.min(94, 790 / [...upper].length), k: 'k', r: -.025 }, t, enter);
    N.head(g, lower, 80, 383, {
      size: Math.min(122, 790 / [...lower].length),
      r: .01, mk: [lower.indexOf(marker), marker.length, hit],
    }, t, enter);
  }

  function scene(g, index, t) {
    const hit = S.ev[names[index]][0];
    const elapsed = t - S.cut[index];
    const progress = seg(t, hit - .10, hit + .48, E.out3);
    N.bg(g, ['t', 'c', 't', 'c', 'c', 't', 'c', 't'][index]);
    movement(g, elapsed, index, () => {
      if (index === 0) {
        blit(g, cards.window, 534, 665);
        caption(g, '落とし物台帳', 533, 665, 62, { fill: white });
        identity(g, mix(468, 486, progress), 1050, .94, -.085, 1 - progress, 'あの頃の私');
        ticket(g, mix(668, 704, progress), 1391, .66, .15, '行方不明', '持ち主　？');
        N.rays(g, 544, 1076, t, hit, 260, YEL);
      } else if (index === 1) {
        photograph(g, 406, 924, 1.04, -.095, false, t);
        ticket(g, mix(662, 725, progress), mix(1281, 1300, progress), .66, .13, '映画好き', '広がった自分');
        fade(g, progress, () => chip(g, '夜に出かける私', 560, 1436, 382, TEAL));
      } else if (index === 2) {
        theater(g, 554, 900, elapsed, -.035);
        N.me(g, A.meUp, mix(317, 447, progress), 1379, .93, -.055, 1);
        chip(g, 'いつも何を観てた？', 710, 1245, 405, CREAM, 35);
        fade(g, progress, () => caption(g, '？', 333, 1035, 139, { fill: YEL, k: 'num' }));
      } else if (index === 3) {
        photograph(g, 301, 932, .79, -.078, false, t);
        identity(g, 771, 932, .76, .065, 1 - progress, '別れた後の私');
        line(g, 515, 955, 568, 955, TEAL, 10);
        line(g, 552, 934, 573, 955, TEAL, 9);
        line(g, 552, 976, 573, 955, TEAL, 9);
        chip(g, '広がった世界', 297, 1300, 297, TEAL);
        chip(g, '自分の一部が欠ける', 765, 1300, 383, progress > .5 ? YEL : INK, 35);
      } else if (index === 4) {
        fade(g, .33 + .19 * Math.sin(elapsed * 3.9), () => identity(g, 322, 971, .95, -.11, 0, 'ぼやけた私'));
        identity(g, 343, 977, .86, -.07, .23, '自分の輪郭');
        const distance = mix(0, 340, progress);
        rectangle(g, 681, 689, 108, 566, '#b7c9bd', 39);
        rectangle(g, 711, 716, 48, 497, white, 24);
        rectangle(g, 692, 1128 - distance, 90, 76, YEL, 27);
        if (progress > .12) {
          const end = mix(1020, 773, progress);
          line(g, 856, 1083, 856, end, TEAL, 10);
          line(g, 835, end + 22, 856, end, TEAL, 9);
          line(g, 877, end + 22, 856, end, TEAL, 9);
        }
        chip(g, '心のつらさ', 736, 1336, 263, TEAL);
        for (let i = 0; i < 6; i++) line(g, 649, 738 + 78 * i, 676, 738 + 78 * i, TEAL, 5);
      } else if (index === 5) {
        blit(g, photo, mix(520, 251, progress), 1000, -.12 - progress * .26, 1.1);
        identity(g, mix(552, 741, progress), 1008, .96, .08 + .09 * progress, 1 - progress * .85, 'あの頃の私');
        N.rays(g, 744, 1029, t, hit, 250, YEL);
      } else if (index === 6) {
        photograph(g, mix(480, 314, progress), 994, .91, -.12 - progress * .12, false, t);
        identity(g, mix(631, 754, progress), 996, .89, .12 - progress * .06, .37 + .63 * progress, '見つけた「私」');
        fade(g, progress, () => chip(g, '探していたのは誰？', 547, 1398, 459, YEL, 42));
      } else {
        blit(g, cards.window, 534, 665);
        caption(g, '落とし物台帳', 533, 665, 62, { fill: white });
        identity(g, 444, 1050, .91, -.09, .26 + .74 * progress, '今の私');
        ticket(g, mix(923, 667, progress), mix(1065, 1322, progress), .67, .13 * (1 - progress), '映画好き', '持ち主　あなた');
        N.rays(g, 702, 1320, t, hit, 230, YEL);
      }
    });
    heading(g, index, t, hit);
    if (index === 3 || index === 4) {
      N.note(g, index === 3 ? 'Lewandowski ほか（2006）／図は模式図' : 'Slotter ほか（2010）／図は模式図',
        89, 1450, { size: 34, fill: INK });
    }
  }

  function draw(g, t) {
    const index = Math.max(0, S.cut.findLastIndex(start => t >= start));
    scene(g, index, t);
    for (let i = 1; i < S.cut.length; i++) {
      const cut = S.cut[i];
      const span = [cut - .13, cut + .24];
      if (t < span[0] || t > span[1]) continue;
      if (i % 2) N.tear(g, t, span);
      else N.turn(g, t, span, cut,
        () => scene(g, i - 1, Math.min(t, cut - .002)),
        () => scene(g, i, Math.max(t, cut)));
    }
    N.subs(g, t, captions);
    const loop = seg(t, S.D - .36, S.D - .021, E.io3);
    if (loop > 0 && loop < .5) fade(g, loop * 2, () => N.bg(g, 't'));
    if (loop >= .5) {
      N.bg(g, 't');
      fade(g, (loop - .5) * 2, () => {
        scene(g, 0, 0);
        N.subs(g, 0, captions);
      });
    }
  }

  STY.film({ id: 'w-breakup-self', style: 'P02', topic: '失恋と自分の輪郭', D: S.D, setup, draw });
})();
