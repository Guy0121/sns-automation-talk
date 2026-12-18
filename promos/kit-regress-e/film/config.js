// kit-regress-e — window.FILM for the shared E engine that reproduces promos/vox-obey exactly (regression proof, 2026-12-18).
// Every value here was a hard-coded constant in promos/vox-obey/film/world.js or main.js. Scene files s1234.js / s5678.js are unchanged copies.
window.FILM = {
  title: '人は、命令されたらどこまでやるのか',
  // islands: the default ring (same as vox-loss / vox-obey), spelled out so the regression does not depend on engine defaults
  islands: [
    { name: 'plaza', x: 0, y: 0, z: 0, r: 8.5, yaw: 0, cliff: 'coral', top: 'plaza', sets: [{ kind: 'fence', gap: 50 }, { kind: 'planters' }, { kind: 'lamps' }] },
    { name: 'class', x: 26, y: 3, z: -15, r: 9, yaw: 60, cliff: 'orange', top: 'wood', trees: 6, sets: [{ kind: 'desks' }, { kind: 'college' }] },
    { name: 'market', x: 26, y: -1, z: -45, r: 8.5, yaw: 120, cliff: 'pink', top: 'check' },
    { name: 'stage', x: 0, y: 2, z: -60, r: 7.5, yaw: 180, cliff: 'sunny', top: 'rings' },
    { name: 'scale', x: -26, y: 4, z: -45, r: 9.5, yaw: 240, cliff: 'teal', top: 'stone' },
    { name: 'tiny', x: -38, y: 1.5, z: -46.2, r: 3.2, yaw: 240, cliff: 'sky', top: 'grass', trees: 1, bushes: 2 },
  ],
  lineIslands: ['plaza', 'class', 'market', 'stage', 'scale', 'tiny', 'scale', 'plaza'],
  hero: { island: 'plaza', u: 0, v: 0, look: { body: '#FF5A5F', skin: '#FFE0C6', style: 1, hair: '#2B2440', sprout: true, s: 1.55 } },
  panel: { at: [-1.0, 0, 0.82], n: 30, w: 3.7, d: 0.62, h: 0.86, yaw: 0 },     // the shock console (W.panel)
  cam0: { yaw: -14, pitch: 21, d: 6.5, f: 1750, tx: -0.5, ty: 1.3, tz: 0.45, roll: 0 },
  glyphs: '出典実験研究白衣人頼最後押隣部屋答間違電気強相手役者知三二一番四十年以上叫七割続選権利命令全員動必要言葉先良信時聞止自分流直何度言時停止全員中断続行目盛',
  captions: [
    [[{ t: 'あなたも、', size: 66 }, { t: '白衣の人に頼まれたら、', size: 66, hi: ['白衣の人'] }],
      [{ t: 'たぶん', size: 62 }, { t: '最後のボタンまで押す。', size: 82, hi: ['最後のボタン'] }]],
    [[{ t: '隣の部屋の人が', size: 66 }, { t: '答えを間違えるたび、', size: 66, hi: ['間違える'] }],
      [{ t: '電気ショックを', size: 80, hi: ['電気ショック'] }, { t: '強くしていく実験がありました。', size: 60, hi: ['強く'] }]],
    [[{ t: '相手は役者で、', size: 76, hi: ['役者'] }, { t: '押す人は知りません。', size: 64 }],
      [{ t: 'それでも', size: 62 }, { t: '3人に2人が、', src: '三人に二人が、', size: 100, hi: ['3人に2人'] }],
      [{ t: '一番強いボタンまで', size: 72, hi: ['一番強いボタン'] }, { t: '押しました。', size: 72 }]],
    [[{ t: '40年以上あとに', src: '四十年以上あとに', size: 78, hi: ['40年以上'] }, { t: 'やり直しても、', size: 64 }],
      [{ t: '相手が叫んだあと、', size: 72, hi: ['叫んだ'] }],
      [{ t: '7割の人が', src: '七割の人が', size: 100, hi: ['7割'] }, { t: '続けようとしました。', size: 66, hi: ['続けよう'] }]],
    [[{ t: 'ところが、', size: 84 }],
      [{ t: '「選ぶ権利はない、', src: '選ぶ権利はない、', size: 72 }, { t: '続けなさい」と', src: '続けなさい、', size: 80, hi: ['続けなさい'] }],
      [{ t: 'はっきり命令された人は、', size: 64, hi: ['命令'] }],
      [{ t: '全員がやめました。', size: 96, hi: ['全員'] }]],
    [[{ t: '人を動かしたのは', size: 64 }, { t: '命令ではなく、', size: 76, hi: ['命令'] }],
      [{ t: '「研究のために必要です」', src: '研究のために必要です、', size: 70, hi: ['研究のため'] }, { t: 'という言葉でした。', size: 64, hi: ['言葉'] }]],
    [[{ t: 'つまり答えは、', size: 72 }],
      [{ t: 'ずっと先まで。', size: 120, hi: ['ずっと先まで'] }],
      [{ t: 'ただし命令ではなく、', size: 64 }, { t: '良いことのためだと', size: 74, hi: ['良いこと'] }, { t: '信じた時です。', size: 74, hi: ['信じた'] }]],
    [[{ t: 'だから、', size: 62 }, { t: '「みんなのため」と', src: 'みんなのため、', size: 80, hi: ['みんなのため'] }, { t: '言われた時ほど、', size: 64 }],
      [{ t: '一度止まって、', size: 92, hi: ['一度止まって'] }, { t: '自分に聞いてみて。', size: 76, hi: ['自分に聞いて'] }]],
  ],
  sources: [
    { text: 'Milgram (1963)　相手は役者、電気は流れていない', from: 2, to: 3, dIn: 0.3 },
    { text: 'Burger (2009)　150ボルトまでのやり直し', from: 4 },
    { text: 'Burger, Girgis & Manning (2011)', from: 5 },
    { text: 'Haslam, Reicher & Birney (2014)', from: 6 },
  ],
  // music skeleton: the exact defaults of vox-obey/film/main.js (function form = full control)
  music(S, W, h) {
    const L = S.L, { cue0, has, kwOr } = h;
    const t7 = kwOr(3, '七割', L[3].t0 + 3), tSel = kwOr(4, '選ぶ', L[4].t0 + 0.8), tCont = kwOr(4, '続けなさい', tSel + 1.2), tAll = kwOr(4, '全員', L[4].t1 - 0.9);
    if (!has('build', L[3].t0 - 1, L[4].t0 + 1)) cue0('build', S.q(t7, 1));
    if (!has('stop', L[4].t0 - 0.5, tSel + 0.5)) cue0('stop', S.q(tSel, 4));
    if (!has('break', tSel + 0.2, tAll - 0.2)) cue0('break', S.q(tCont, 2));
    if (!has('stop', tAll - 0.6, L[5].t0 - 0.2)) cue0('stop', S.q(tAll, 4));
    if (!has('resume', L[5].t0 - 1, L[6].t0)) cue0('resume', S.q(L[5].t0 - 0.06, 2));
    if (!has('riser', L[5].t1 - 3, L[6].t0 + 1)) cue0('riser', S.q(L[5].t1 - 1.6, 2));
    const ans = S.q(kwOr(6, 'ずっと', L[6].t0 + 1.1), 4);
    if (!has('stop', L[6].t0 - 0.7, ans)) cue0('stop', S.q(L[6].t0 - 0.08, 4));
    if (!has('drop', L[6].t0 - 0.5, L[7].t0)) cue0('drop', ans);
    cue0('answer', ans);
    if (!has('outro', L[7].t0 - 1, S.D)) cue0('outro', S.q(L[7].t0 - 0.25, 2));
  },
};
