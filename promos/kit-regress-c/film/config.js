// kit-regress-c — FILM config that makes the shared C engine (promos/studio/engine/c) reproduce promos/vox-mere exactly.
// Every value here was hard-coded in vox-mere/film/world.js or main.js. Scene files s12/s345/s678.js are UNCHANGED copies of vox-mere's.
window.FILM = {
  title: '何度も見ると、なぜ好きになるのか',
  compat: { ignoreS: true },          // vox-mere's world ignored `s` in W.add / W.puppet specs (its s12 passes dead s values): keep that
  idle: { accents: false },           // (every line is claimed by a scene anyway)
  // the caption pages of vox-mere (world.js CAPS), verbatim
  captions: [
    [[{ t: '最初はなんとも', size: 64 }, { t: '思わなかった人を、', size: 64 }], [{ t: 'いつの間にか', size: 64 }, { t: '好きになっていた。', size: 64, hi: ['好き'] }]],
    [[{ t: '大学の授業に、', size: 74 }], [{ t: '話しかけない', size: 74, hi: ['話しかけない'] }, { t: '女性を、', size: 74 }], [{ t: '来る回数を変えて', size: 68, hi: ['回数'] }, { t: '座らせた実験があります。', size: 68 }]],
    [[{ t: '一度も来なかった人より、', size: 68 }], [{ t: '15回来た人のほうが、', src: '十五回来た人のほうが、', size: 74, hi: ['15回'] }], [{ t: '魅力的だと', size: 74, hi: ['魅力的'] }, { t: '評価されました。', size: 74 }]],
    [[{ t: '一言も', size: 74 }, { t: '話していないのに、', size: 74, hi: ['話していない'] }], [{ t: '見た回数だけで、', size: 80, hi: ['見た回数'] }], [{ t: '好きの気持ちが', size: 72, hi: ['好き'] }, { t: '上がったのです。', size: 72 }]],
    [[{ t: '見慣れた物は、', size: 80, hi: ['見慣れた'] }], [{ t: '頭が楽に', size: 74, hi: ['楽'] }, { t: '処理できる。', size: 74 }], [{ t: 'その楽さを、', size: 70, hi: ['楽'] }, { t: '好きだと勘違いすると', size: 70, hi: ['勘違い'] }], [{ t: '考えられています。', size: 72 }]],
    [[{ t: 'ところが、', size: 96 }], [{ t: '見せすぎると飽きて、', size: 74, hi: ['見せすぎ', '飽きて'] }], [{ t: 'この効果が止まるという', size: 68, hi: ['止まる'] }, { t: '研究もあります。', size: 68 }]],
    [[{ t: 'つまり答えは、', size: 86 }], [{ t: '見慣れて楽になった', size: 72, hi: ['楽'] }, { t: '気持ちを、', size: 72 }], [{ t: '好きと', size: 80, hi: ['好き'] }, { t: '取り違えるからです。', size: 80, hi: ['取り違える'] }]],
    [[{ t: 'だから好きな人には、', size: 72 }], [{ t: '少しずつ', size: 76 }, { t: '何度も会う。', size: 76, hi: ['何度も'] }], [{ t: '長く居すぎず、', size: 80, hi: ['居すぎず'] }], [{ t: 'また会いたいで', size: 76, hi: ['また会いたい'] }, { t: '終わること。', size: 76 }]],
  ],
  // kanji that vox-mere's main.js preloaded (its scenes draw some of them on cards and labels)
  glyphs: '出典回正楽好取違気持見慣頭処理勘答何度会話女性大学授業実験来座数魅力的評価一言上物考研究効果止飽最初思人間授変十五少長居終',
  sources: [
    { text: 'Moreland & Beach (1992)', from: 2, to: 4, dIn: 0.3, dOut: 0.25 },
    { text: "Bornstein & D'Agostino (1992)", from: 5, to: 5, dIn: 0.15, dOut: 0.25 },
    { text: 'Bornstein, Kale & Cornell (1990)', from: 6, to: 6, dIn: 0.15, dOut: 0.25 },
  ],
  // vox-mere's music skeleton, same code (function form): intro, groove, lift, stop, break, riser, answer, outro
  music(S, W, h) {
    const L = S.L, D = S.D, { cue0, has } = h;
    cue0('intro', 0);
    if (!has('groove', L[1].t0 - 1, L[2].t0)) cue0('groove', S.q(L[1].t0, 1));
    if (!has('lift', L[4].t0 - 1, L[5].t0)) cue0('lift', S.q(L[4].t0, 1));
    if (!has('stop', L[5].t0 - 1, L[5].t0 + 1)) cue0('stop', S.q(L[5].t0 - 0.06, 4));
    let brk = L[5].t0 + 0.6;
    try { brk = S.kw(5, '見せすぎ'); } catch (e) { }
    if (!has('break', L[5].t0 - 0.5, L[6].t0)) cue0('break', S.q(brk, 2));
    let ans = L[6].t0 + 2.5;
    try { ans = S.q(S.kw(6, '取り違え'), 4); } catch (e) { }
    if (!has('riser', L[6].t0 - 1, ans)) cue0('riser', S.q(L[6].t0, 2));
    if (!has('answer', L[6].t0, L[7].t0)) cue0('answer', ans);
    if (!has('outro', L[7].t0 - 1, D)) cue0('outro', S.q(L[7].t0 - 0.25, 2));
  },
};
