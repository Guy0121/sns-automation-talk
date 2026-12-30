/* A parcel travels between two relationships. The chart uses the reported percentages. */
(() => {
  const P = PAPER, { A, INK, YEL, CREAM } = P;
  const { W, H, at, blit, E, fade, mix, seg, slip, text } = C;
  const TEAL = '#217d73', RUST = '#9d3d2b', KRAFT = '#c99455';
  const X = S.cut, V = S.ev;
  const cue = name => V[name][0];
  let subs, parts;

  function box(g, x, y, w, h, fill) {
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
  }
  function path(g, vertices, fill) {
    g.beginPath();
    g.moveTo(...vertices[0]);
    for (const v of vertices.slice(1)) g.lineTo(...v);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  }
  function note(g, words, x, y, size, options = {}) {
    text(g, words, x, y, { f: P.SF, w: 900, size, align: 'center', fill: INK, k: 'lab', ...options });
  }
  function heads(g, upper, lower, t, start, accent, size = 107) {
    P.head(g, upper, 88, 268, { size: 81, k: 'k', r: -.018 }, t, start);
    P.head(g, lower, 91, 423, { size, k: 'c', r: .018, mk: accent }, t, start + .12);
  }
  function woodGrain(g) {
    for (let i = 0; i < 14; i++) {
      box(g, -240 + i * 36, -160, 3, 360, '#75432922');
    }
  }
  function carton(g, x, y, z, turn, word, lid = 0) {
    at(g, x, y, turn, z, () => {
      box(g, -251, -178, 503, 367, '#0b21182e');
      path(g, [[-246,-199],[201,-199],[258,-143],[-194,-143]], '#e5b577');
      box(g, -242, -145, 452, 314, KRAFT);
      path(g, [[210,-145],[258,-143],[258,131],[210,169]], '#936435');
      woodGrain(g);
      box(g, -45, -194, 86, 61, '#f2ce91');
      box(g, -45, -145, 86, 76, '#efc98b');
      if (lid > 0) {
        path(g, [[-241,-146],[-130,-156-lid*123],[145,-156-lid*123],[211,-145]], '#513427');
        path(g, [[-242,-145],[-283,-195-lid*85],[172,-195-lid*85],[211,-145]], '#e7ae69');
      }
      at(g, -19, 23, -.064, 1, () => {
        blit(g, parts.tag, 0, 0);
        note(g, word, 0, 0, 61);
        for (let i = 0; i < 23; i++) box(g, -118 + 10 * i, 48, i % 3 === 0 ? 5 : 2, 36, '#242725');
      });
    });
  }
  function conveyor(g, t, y, dark) {
    const ink = dark ? '#0d5051' : '#b1aa98';
    box(g, 77, y - 22, 846, 6, ink);
    box(g, 77, y + 58, 846, 6, ink);
    for (let i = 0; i < 17; i++) {
      const x = 96 + (i * 51 + (t * 158 % 51));
      at(g, x, y + 14, -.45, 1, () => box(g, -5, -29, 12, 57, ink));
    }
  }
  function door(g, x, y, dark, words) {
    at(g, x, y, dark ? -.045 : .045, 1, () => {
      blit(g, parts.place, 0, 0);
      box(g, -85, -132, 170, 212, dark ? '#c18b3e' : TEAL);
      box(g, -67, -109, 131, 113, dark ? '#f4d190' : '#9dc6b7');
      box(g, 40, 28, 18, 12, INK);
      note(g, words, 0, 138, 43);
    });
  }
  function open(g, t) {
    P.bg(g, 't');
    heads(g, '浮気は、', '次も起きやすい', t, -.65, true, 102);
    conveyor(g, t, 1301, true);
    const impact = cue('land');
    const drop = seg(t, impact - .42, impact, E.in3);
    const bounce = t < impact ? 0 : Math.sin((t - impact) * 26) * Math.exp(-8 * (t - impact));
    carton(g, 496 + 19 * Math.sin(t * 2), 1071 - (1 - drop) * 158 - bounce * 45, 1.25, -.09 + bounce * .08, '前の恋');
    P.rays(g, 500, 1220, t, impact, 132, YEL);
    note(g, '引っ越し便（寸劇）', 501, 1440, 43, { fill: CREAM });
  }
  function delivery(g, t) {
    P.bg(g, 'c');
    heads(g, '恋の', '引っ越し便', t, X[1] + .05, false, 119);
    const move = seg(t, X[1] + .20, cue('label') + .36, E.io3);
    door(g, 253, 1016, true, '前の部屋');
    door(g, 748, 994, false, '次の部屋');
    conveyor(g, t, 1310, false);
    carton(g, mix(230, 744, move), 1160 - Math.sin(move * Math.PI) * 190,
      .74 + .11 * Math.sin(move * Math.PI), mix(-.19,.09,move), '前の恋');
    P.rays(g, 749, 1107, t, cue('label'), 86, RUST);
  }
  function form(g, x, y, turn, word, k) {
    at(g, x, y, turn, 1, () => {
      blit(g, parts.form, 0, 0);
      note(g, word, 0, -143, 57);
      for (let i = 0; i < 3; i++) {
        box(g, -124, -54 + i * 55, 235 - 25 * i, 5, '#756e5e65');
        box(g, 108, -65 + i * 55, 24, 24, i === 0 && k > .2 ? TEAL : '#ded6c4');
      }
      if (k > 0) fade(g, k, () => P.tag(g, '回答', -29, 131, .42, { r: -.18, k: 'y' }));
    });
  }
  function method(g, t) {
    P.bg(g, 't');
    heads(g, '研究では、', '二つの交際を追う', t, X[2] + .08, false, 91);
    const p = seg(t, X[2] + .15, X[2] + .95, E.out3);
    const k = seg(t, cue('survey') - .09, cue('survey') + .23, E.out3);
    form(g, 267, 950 + 111 * (1 - p) + 13 * Math.sin(t * 2), -.11, '前の恋', k);
    form(g, 718, 1039 - 145 * (1 - p) + 12 * Math.sin(t * 2 + 2), .08, '次の恋', k);
    conveyor(g, t, 1281, true);
    note(g, '本人の回答を追跡', 500, 1433, 49, { fill: CREAM });
  }
  function bars(g, t) {
    P.bg(g, 'c');
    heads(g, '次の交際でも', '「した」と答えた割合', t, X[3] + .05, false, 82);
    const marks = [cue('high'), cue('low')];
    const fig = [45, 18];
    for (let i = 0; i < 2; i++) {
      const k = seg(t, marks[i] - .06, marks[i] + .45, E.out3);
      const y = 859 + 335 * i;
      const pop = seg(t, (i ? S.t.e : X[3]) + .10, (i ? S.t.e : X[3]) + .46, E.out3);
      if (pop <= 0) continue;
      fade(g, pop, () => at(g, 0, (1 - pop) * 46, 0, 1, () => {
        note(g, i ? '前にしなかった人' : '前にした人', 125, y - 121, 52, { align: 'left' });
        box(g, 129, y - 17, 710, 91, '#d8d0be');
        box(g, 129, y - 17, 710 * fig[i] / 100 * k, 91, i ? TEAL : RUST);
        if (k > .42) fade(g, k, () => note(g, fig[i] + '%', 926, y - 13, 87, { align: 'right', fill: i ? TEAL : RUST, k: 'num' }));
      }));
    }
    const scan = 103 + (t * 190 % 795);
    box(g, scan, 1365, 37, 8, '#786b50');
    conveyor(g, t, 1330, false);
    P.note(g, 'Knopp ほか（2017年オンライン）／本人の回答', 99, 1450, { fill: INK, size: 37 });
  }
  function otherSide(g, t) {
    P.bg(g, 't');
    heads(g, '前にした人でも、', '半分以上は', t, X[4] + .06, true, 111);
    const k = seg(t, cue('reverse') - .1, cue('reverse') + .45, E.io3);
    carton(g, 498 + 15 * Math.sin(t * 2.3), 979, 1.28, -.07 + .07 * k, '前の恋', k);
    conveyor(g, t, 1197, true);
    at(g, 506, 1341, .025, 1, () => {
      blit(g, parts.banner, 0, 0);
      note(g, '次ではしなかった', 0, 0, 59);
    });
  }
  function clue(g, t) {
    P.bg(g, 'c');
    heads(g, '前の行動は、', '手がかり。', t, X[5] + .05, true, 123);
    const k = seg(t, cue('clue') - .08, cue('clue') + .40, E.io3);
    door(g, 294, 1000, true, '前の恋');
    door(g, 734, 1000, false, '次の恋');
    conveyor(g, t, 1283, false);
    at(g, 517, 1349 + 13 * Math.sin(t * 2.7), -.065, [.75 + .25 * Math.abs(Math.cos(Math.PI * k)), .88], () => {
      blit(g, parts.banner, 0, 0);
      note(g, k < .5 ? '前の記録' : '手がかり', 0, 0, 66);
    });
  }
  function ending(g, t) {
    P.bg(g, 't');
    heads(g, '引っ越し便', '返却窓口', t, X[6] + .06, false, 115);
    const k = seg(t, cue('stamp') - .08, cue('stamp') + .21, E.out3);
    carton(g, 498 - 12 * Math.sin(t * 2.2), 1053 - k * 20, 1.27, -.09, '前の恋');
    conveyor(g, t, 1293, true);
    if (k > 0) at(g, 537, 1102, -.19, mix(1.18, 1, k), () => fade(g, k, () => {
      box(g, -294, -78, 588, 156, '#f9e7c8ec');
      g.strokeStyle = RUST;
      g.lineWidth = 12;
      g.strokeRect(-281, -64, 562, 128);
      note(g, '受取拒否', 0, 0, 103, { fill: RUST });
    }));
  }

  const shots = [open, delivery, method, bars, otherSide, clue, ending];
  const draw = (g, index, t) => shots[index](g, t);
  STY.film({
    id: 'w-relationship-baggage', style: 'P02', topic: '浮気と次の恋', D: S.D,
    setup() {
      P.setup();
      parts = {
        tag: slip(280, 162, 42, A.y, { amp: 7 }),
        place: slip(307, 371, 24, A.c, { amp: 8 }),
        form: slip(348, 469, 34, A.c, { amp: 9 }),
        banner: slip(768, 116, 56, A.y, { amp: 7 }),
      };
      subs = P.pages({
        b: ['新居に届いた', '前の恋と'],
        c: ['二つの交際', 'パートナー以外', '本人に'],
        d: ['次もした', '四十五'], e: ['次にした', '十八'],
        f: ['半分以上', '次では'], g: ['次の恋の'], h: ['受取拒否'],
      });
    },
    draw(g, t) {
      let i = 0;
      while (i < shots.length - 1 && t >= X[i + 1]) i++;
      draw(g, i, t);
      if (i > 0) P.tear(g, t, [X[i] - .09, X[i] + .31]);
      const seam = S.D - .40;
      if (t < seam) P.subs(g, t, subs);
      else fade(g, seg(t, seam, S.D - 1 / 60, E.io3), () => {
        open(g, 0);
        P.subs(g, 0, subs);
      });
    },
  });
})();
