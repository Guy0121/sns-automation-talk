/* 給与明細の救急室。P01-A の原稿用紙をベースに、八つの診察場面を描く。 */
(() => {
  const R = RADIO;
  const { W, H, E, seg, mix, fade, at, rr, text } = C;
  const colors = {
    cream: '#f1e5cc',
    white: '#faf1db',
    brown: '#382921',
    ink: '#29221c',
    rust: '#a2392e',
    darkRust: '#70281f',
    teal: '#206861',
    paleTeal: '#c9d6bc',
    grid: '#c3a783',
    gold: '#e4b367',
  };
  const events = S.ev;
  const chapter = S.cut;
  let captions;

  function setup() {
    R.setup();
    captions = R.pages({
      c: ['給与を'],
      d: ['知らせなかった'],
      e: ['仕事の'],
      f: ['満足度が'],
      g: ['変わった'],
      h: ['検索ボタンに'],
    });
  }

  function box(g, x, y, w, h, r, color) {
    g.fillStyle = color;
    rr(g, x, y, w, h, r);
    g.fill();
  }

  function copy(g, value, x, y, size, options = {}) {
    text(g, value, x, y, {
      f: R.KF, w: 400, size, fill: colors.ink, k: 'label', align: 'center', ...options,
    });
  }

  function badge(g, value, x, y, w, color = colors.rust, size = 37) {
    box(g, x - w / 2, y - 35, w, 70, 11, color);
    copy(g, value, x, y, size, { fill: colors.white });
  }

  function heading(g, top, emphasis, color = colors.darkRust) {
    copy(g, top, 92, 254, 77, { align: 'left', k: 'head' });
    copy(g, emphasis, 88, 405, 111, { align: 'left', fill: color, k: 'head' });
  }

  function rule(g, x, y, x2, y2, color, width = 8) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x2, y2);
    g.stroke();
  }

  function arrow(g, x, y, end, color) {
    rule(g, x, y, x, end, color, 15);
    const sign = Math.sign(end - y);
    rule(g, x - 28, end - 30 * sign, x, end, color, 13);
    rule(g, x + 28, end - 30 * sign, x, end, color, 13);
  }

  function paper(g, x, y, sx, sy, angle, worried = false) {
    at(g, x, y, angle, [sx, sy], () => {
      g.shadowBlur = 30;
      g.shadowColor = '#3d2d2450';
      g.shadowOffsetY = 14;
      box(g, -214, -290, 428, 580, 24, colors.white);
      g.shadowBlur = 0;
      g.shadowOffsetY = 0;
      box(g, -194, -270, 388, 92, 8, colors.teal);
      copy(g, '給与明細', 0, -225, 60, { fill: colors.white });
      box(g, -150, 104, 300, 100, 9, colors.paleTeal);
      copy(g, '入金額　＝', 0, 154, 44);
      [-143, -105, 238].forEach(line => rule(g, -151, line, 151, line, '#aa9276', 6));
      for (const eye of [-55, 55]) {
        g.fillStyle = colors.ink;
        g.beginPath();
        g.ellipse(eye, -23, 15, 27, -.05, 0, Math.PI * 2);
        g.fill();
      }
      g.strokeStyle = colors.ink;
      g.lineWidth = 7;
      g.beginPath();
      g.arc(0, worried ? 62 : 29, 28, worried ? 3.42 : .2, worried ? 5.98 : Math.PI - .2);
      g.stroke();
    });
  }

  function ECG(g, t, x, y, scale = 1) {
    at(g, x, y, 0, scale, () => {
      box(g, -189, -99, 378, 198, 20, colors.brown);
      box(g, -169, -79, 338, 158, 10, '#174c49');
      const phase = t * 140;
      g.beginPath();
      for (let i = -159; i <= 160; i += 3) {
        const beat = ((i + phase + 5000) % 105) / 105;
        const v = beat < .13 ? -19 * Math.sin(beat * 24) : beat < .22 ? 35 * Math.sin((beat - .13) * 31) : 0;
        g.lineTo(i, v + Math.sin(i * .035 - t * 4) * 6);
      }
      g.strokeStyle = '#e7ce89';
      g.lineWidth = 6;
      g.stroke();
    });
  }

  function stretcher(g, t) {
    const roll = -34 * Math.sin(4.1 * t);
    const deflation = seg(t, events.deflate[0] - .07, events.deflate[0] + .42, E.out3);
    const trolley = 1008 + 26 * Math.cos(t * 4.1);
    R.room(g);
    g.fillStyle = '#315b53';
    g.fillRect(0, 640, W, 809);
    for (let i = 0; i < 8; i++) rule(g, 75 + i * 144, 655, 75 + i * 144, 1435, '#b2b19a42', 3);
    const beam = g.createRadialGradient(470, 900, 70, 470, 900, 810);
    beam.addColorStop(0, '#eccb8840');
    beam.addColorStop(1, '#10261f20');
    g.fillStyle = beam;
    g.fillRect(0, 640, W, 810);

    fade(g, .16 + .17 * (.5 + .5 * Math.cos(8 * t)), () => {
      g.fillStyle = '#bd5b3d';
      g.fillRect(0, 0, W, 640);
    });
    badge(g, '救急受付', 540, 182, 230);
    copy(g, '患者は、', 540, 335, 90, { fill: colors.white, k: 'head' });
    copy(g, '給与明細。', 540, 481, 126, { fill: colors.gold, k: 'head' });
    ECG(g, t, 797, 771, .8);
    at(g, 469 + roll, trolley, -.065, 1, () => {
      box(g, -331, 49, 679, 104, 28, '#d5c2a4');
      box(g, -335, 120, 680, 43, 15, colors.rust);
      rule(g, -214, 164, -42, 345, '#c3aa8e', 28);
      rule(g, 202, 164, 27, 345, '#c3aa8e', 28);
      rule(g, -231, 348, 240, 348, '#c3aa8e', 23);
      for (const x of [-215, 218]) {
        box(g, x - 30, 333, 60, 60, 30, colors.ink);
        rule(g, x, 347, x + Math.sin(t * 7) * 17, 374, colors.gold, 6);
      }
      paper(g, -43, -18 + deflation * 53, 1.16, mix(.68, .29, deflation), -.28, true);
      if (deflation > 0 && deflation < .98) {
        for (let n = 0; n < 3; n++) {
          fade(g, (1 - deflation) * .9, () => {
            rule(g, 216 + deflation * 150, -64 + n * 24, 271 + deflation * 167, -80 + n * 30, colors.white, 9);
          });
        }
      }
    });
  }

  function onSheet(g, t, start, draw) {
    const elapsed = t - start;
    const scale = 1.005 + .012 * Math.sin(elapsed * 2.1);
    R.sheet(g, 1, scale, () => {
      g.save();
      g.translate(19 * Math.sin(elapsed * 3.7), 18 * Math.cos(elapsed * 3.7));
      draw(elapsed);
      g.restore();
    });
  }

  function phone(g, x, y, progress, bandage = 0, scale = 1) {
    at(g, x, y, -.075, scale, () => {
      g.shadowBlur = 24;
      g.shadowColor = '#2e211a70';
      g.shadowOffsetY = 12;
      box(g, -245, -320, 490, 640, 42, colors.brown);
      g.shadowBlur = 0;
      g.shadowOffsetY = 0;
      box(g, -222, -287, 444, 562, 20, colors.white);
      box(g, -45, -311, 90, 13, 6, colors.grid);
      copy(g, '職員の給与', 0, -212, 54);
      [-120, -33, 54].forEach((row, i) => {
        box(g, -183, row, 366, 65, 9, i === 1 ? colors.paleTeal : '#e7d9bd');
        rule(g, -151, row + 33, 135 - i * 33 + 17 * Math.sin(progress * 6 + i), row + 33, colors.teal, 10);
      });
      box(g, -130, 150, 260, 77, 16, colors.teal);
      copy(g, '検索', 0, 190, 49, { fill: colors.white });
      if (bandage > 0) {
        at(g, mix(205, 0, bandage), mix(-180, 189, bandage), mix(.5, -.19, bandage), 1, () => {
          box(g, -173, -49, 346, 98, 41, '#d69b68');
          box(g, -51, -42, 102, 84, 21, '#f3c898');
          for (const dx of [-130, -100, -70, 70, 100, 130]) {
            for (const dy of [-19, 19]) box(g, dx - 3, dy - 3, 6, 6, 3, '#986640');
          }
        });
      }
    });
  }

  function chart(g, t, high) {
    const pulse = 7 * Math.sin(t * 4.6);
    const p = seg(t, (high ? events.flat : events.drop)[0] - .05, (high ? events.flat : events.drop)[0] + .49, E.out3);
    const mark = high ? 900 : mix(905, 1190, p);
    rule(g, 573, 663, 573, 1302, colors.grid, 4);
    paper(g, 329, 1015 + pulse, .75, .75, -.08, !high);
    badge(g, '給与の位置', 329, 1350, 273, colors.brown);
    box(g, 643, 625, 181, 656, 44, '#e3caa9');
    box(g, 709, 668, 47, 558, 23, colors.white);
    for (let i = 0; i < 10; i++) rule(g, 668, 704 + i * 50, 698, 704 + i * 50, colors.brown, 4);
    box(g, 685, mark - 39, 95, 78, 33, high ? colors.teal : colors.rust);
    if (high && p > 0) rule(g, 837, 901, 908 + p * 26, 901, colors.teal, 11);
    if (!high && p > .08) arrow(g, 882, 907, mix(935, 1167, p), colors.rust);
    badge(g, '満足度', 738, 1350, 230, high ? colors.teal : colors.rust);
    R.small(g, '比較の模式図　Card, Mas, Moretti & Saez（2012）', 93, 1450, 33);
  }

  function scene(g, index, t) {
    if (index === 0) {
      stretcher(g, t);
      return;
    }
    onSheet(g, t, chapter[index], elapsed => {
      if (index === 1) {
        heading(g, '金額は、', '変わってない。');
        const same = seg(t, events.unchanged[0] - .1, events.unchanged[0] + .2, E.out3);
        paper(g, 318, 910 + 20 * Math.sin(elapsed * 3), .85, .85, -.13, true);
        phone(g, 775, 973 - 16 * Math.sin(elapsed * 2.8), elapsed, 0, .67);
        badge(g, '自分の明細', 320, 1312, 298, colors.teal);
        badge(g, '同僚の給料', 775, 1351, 282);
        fade(g, same, () => badge(g, '入金額は同じ', 538, 565, 298, colors.teal, 42));
      } else if (index === 2) {
        heading(g, '大学職員に、', '給与サイト。');
        const found = seg(t, events.notice[0] - .2, events.notice[0] + .55, E.out3);
        for (let i = 0; i < 4; i++) {
          R.folk(g, 151 + i * 124, 1327, 321 + i * 9, {
            id: i, walk: elapsed * 11, amp: .4 + .3 * Math.sin(elapsed * 3 + i), you: i === 1,
          });
        }
        phone(g, mix(827, 736, found), 933 + 13 * Math.sin(elapsed * 5), elapsed, 0, mix(.66, .92, found));
        R.small(g, 'カリフォルニア大学の職員を対象とした調査', 94, 1465, 36);
      } else if (index === 3) {
        heading(g, '知らせる相手は、', 'くじ引き。');
        const draw = seg(t, events.draw[0] - .12, events.draw[0] + .36, E.out3);
        for (let i = 0; i < 4; i++) {
          const x = 188 + i * 227;
          const y = 789 + Math.sin(elapsed * 3.1 + i * 1.7) * 17;
          R.folk(g, x, y + 320, 362, { id: i + 1, arm: 'cross', you: i === 0 || i === 2 });
          const reveal = seg(t, events.draw[0] + i * .1, events.draw[0] + .25 + i * .1, E.out3);
          fade(g, reveal, () => {
            const height = mix(y - 65, y + 18, reveal);
            box(g, x + 29, height, 67, 43, 6, i % 2 === 0 ? colors.rust : colors.teal);
            rule(g, x + 41, height + 14, x + 84, height + 14, colors.white, 4);
          });
          fade(g, draw, () => badge(g, i % 2 === 0 ? '通知あり' : '通知なし', x, y + 398, 190,
            i % 2 === 0 ? colors.rust : colors.teal, 34));
        }
        badge(g, '仕事の満足度を比較', 540, 1390, 482, colors.brown, 42);
      } else if (index === 4 || index === 5) {
        const high = index === 5;
        heading(g, '給与が真ん中より', high ? '上の人。' : '下の人。', high ? colors.teal : colors.darkRust);
        chart(g, t, high);
        if (high && t >= events.flat[0]) badge(g, '明瞭な変化なし', 548, 539, 380, colors.teal, 44);
        if (!high && t >= events.drop[0]) badge(g, '満足度が下がる', 548, 539, 380, colors.rust, 44);
      } else if (index === 6) {
        heading(g, '変わったのは、', 'ものさし。');
        const ruler = seg(t, events.ruler[0] - .21, events.ruler[0] + .45, E.out3);
        paper(g, 521, 942 + Math.sin(elapsed * 2.9) * 16, .99, .99, -.10, false);
        at(g, mix(925, 534, ruler), mix(1340, 1127, ruler), mix(.47, -.08, ruler), 1, () => {
          box(g, -391, -43, 782, 86, 13, colors.gold);
          for (let i = 0; i < 29; i++) rule(g, -361 + i * 26, -41, -361 + i * 26, i % 5 === 0 ? 3 : -20, colors.brown, 4);
        });
        badge(g, '額はそのまま', 540, 1372, 320, colors.teal, 41);
      } else {
        heading(g, '診断。', '明細は正常。', colors.teal);
        const plaster = seg(t, events.bandage[0] - .12, events.bandage[0] + .56, E.out3);
        paper(g, 270, 926 + 13 * Math.sin(elapsed * 4), .68, .68, -.14, false);
        phone(g, 716, 936 + 15 * Math.sin(elapsed * 3.8), elapsed, plaster, .87);
        badge(g, '処置先　検索ボタン', 541, 1360, 484, colors.rust, 42);
      }
    });
  }

  function draw(g, t) {
    const index = chapter.findLastIndex(start => t >= start);
    const loop = seg(t, S.D - .34, S.D - .019, E.io3);
    scene(g, Math.max(index, 0), t);
    R.subs(g, t, captions, 1541);
    if (loop > 0) fade(g, loop, () => {
      stretcher(g, 0);
      R.subs(g, 0, captions, 1541);
    });
  }

  STY.film({ id: 'w-pay-slip', style: 'P01', topic: '同僚の給与と仕事の満足度', D: S.D, setup, draw });
})();
