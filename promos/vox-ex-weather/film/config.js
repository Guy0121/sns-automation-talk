(() => {
  const pages = [
    '元カレの投稿。|満面の笑みと、/パフェが二つ。|ちょっと待って。/誰と食べたの？',
    '未練の天気予報です。|写真を見に行った/私の心は、|局地的に/土砂降りです。',
    'この雨、/明日にはやむんでしょうか。|別れた人たちの/日記を見てみましょう。',
    'ある研究で、/元恋人のSNSを|自分から/見に行ったか、|毎日記録して/もらいました。',
    '別れがどれくらい/つらいかも記録。|見に行った日は、/つらさが強い傾向に。',
    'でも、/つらいから見たのかも。|では、一晩寝たら、/どうだったんでしょう。',
    '答えは、/翌日も雨。|見に行った次の日も、|別れのつらさは/強めでした。',
    'あ、続報です。/元カレが一言。|「二つとも俺が食った」。|じゃあ、写真、/誰が撮ったの？'
  ];
  const accents = ['元カレ','二つ','誰と','未練','私の心','土砂降り','明日','日記','SNS','自分から','毎日','つらい','強い','一晩','翌日も雨','次の日','強め','続報','俺が','誰が'];
  const captions = pages.map(line => line.split('|').map(page => page.split('/').map(t => ({
    t, size: Math.min(106, Math.floor(799 / t.length)), hi: accents.filter(word => t.includes(word))
  }))));
  window.FILM = {
    title: '元カレのSNS、見た翌日もつらい？',
    lineIslands: ['plaza','class','market','stage','scale','tiny','reveal','plaza'],
    islands: [
      {name:'plaza', x:0, y:0, z:0, r:8, yaw:0, cliff:'pink', top:'wood', sets:[{kind:'planters'}]},
      {name:'class', x:26, y:2, z:-15, r:8, yaw:60, cliff:'teal', top:'check'},
      {name:'market', x:25, y:0, z:-44, r:7.8, yaw:123, cliff:'sky', top:'wood'},
      {name:'stage', x:0, y:1, z:-59, r:8, yaw:180, cliff:'pink', top:'rings'},
      {name:'scale', x:-25, y:2, z:-43, r:7.8, yaw:232, cliff:'sky', top:'check'},
      {name:'tiny', x:-33, y:-.5, z:-24, r:6, yaw:276, cliff:'teal', top:'grass'},
      {name:'reveal', x:-20, y:1, z:-7, r:7.4, yaw:316, cliff:'sunny', top:'check'}
    ],
    hero: false,
    cam0: {yaw:-8,pitch:11,d:10.8,f:1750,tx:0,ty:1.9,tz:0,roll:0},
    captions, caption: {y:292,ink:'#252347',hi:'#E73568'},
    sources: [
      {text:'未練予報　創作',from:1,to:2},
      {text:'Marshall（2026）日記研究 3・4　模式図',from:3,to:5},
      {text:'Marshall（2012）因果の向きは未確定',from:6,to:6},
      {text:'Marshall（2026）日記研究 3・4　模式図',from:7,to:7},
      {text:'投稿とコメントは創作',from:8,to:8}
    ],
    glyphs: '未練予報今日明日翌朝記録心空模様投稿自分見行別辛度日誌月火水木金土曇雨晴写真撮影者局地的続報誰俺両方現場声本人中継速報元逆観測夜気分時確認関係調査当強原因結果',
    music: [
      {cue:'build',line:4,word:'自分から'},
      {cue:'riser',line:6,word:'どうだった'},
      {cue:'stop',line:7,at:-.125},
      {cue:'drop',line:7,word:'翌日'},
      {cue:'answer',line:7,word:'翌日'},
      {cue:'outro',line:8,at:-.25,div:2},
      {cue:'tease',line:8,word:'誰が'}
    ],
    post: {grain:.007,vignette:.14,focusY:970,focusHalf:480}
  };
})();
