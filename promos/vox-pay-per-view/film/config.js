(() => {
  const pages = [
    'サルのお尻の写真が/売れました。|お買い上げいただいたのも、/サルです。',
    '実験で、|オスのアカゲザルが/選びます。|ジュースだけか、|ジュースと写真か。',
    '写真つきのほうは、/ジュースが少なめ。|それでも見たい写真は、/あるのか。',
    'まず、/メスのお尻。|売れました。|続いて、/群れで偉いサルの顔。|これも売れた。',
    'ところが、|順位の低い/サルの顔。|お値段、/無料。|客、/無言で押し返します。',
    'ジュースを増やして、/やっと釣り合った。|見る側に、|ギャラが出ます。',
    '偉いサルの顔なら/全員に売れる？|　別の実験の答えは、/ノー。|好みは分かれました。',
    'あ、/お客様。|こちらのお会計は/済んでます。|あなたの時間から/引いときました。'
  ];
  const accents = ['お尻','サルです','アカゲザル','ジュース','写真','少なめ','売れました','偉い','ところが','無料','押し返します','ギャラ','ノー','好み','あなたの時間'];
  const captions = pages.map(line => line.split('|').map(page => page.split('/').map(t => ({
    t, size: Math.min(106, Math.floor(835 / t.length)), hi: accents.filter(word => t.includes(word))
  }))));
  window.FILM = {
    title: 'サルはどんな写真に課金する？',
    lineIslands: ['plaza','class','market','stage','scale','tiny','reveal','plaza'],
    islands: [
      {name:'plaza', x:0, y:0, z:0, r:8, yaw:0, cliff:'pink', top:'plaza', sets:[{kind:'planters'}]},
      {name:'class', x:26, y:2, z:-15, r:8, yaw:60, cliff:'teal', top:'check'},
      {name:'market', x:25, y:0, z:-44, r:7.8, yaw:123, cliff:'sky', top:'wood'},
      {name:'stage', x:0, y:1, z:-59, r:8, yaw:180, cliff:'pink', top:'rings'},
      {name:'scale', x:-25, y:2, z:-43, r:7.8, yaw:232, cliff:'sky', top:'stone'},
      {name:'tiny', x:-33, y:-.5, z:-24, r:6, yaw:276, cliff:'teal', top:'grass'},
      {name:'reveal', x:-20, y:1, z:-7, r:7.4, yaw:316, cliff:'sunny', top:'check'}
    ],
    hero: false,
    cam0: {yaw:-8,pitch:11,d:9.7,f:1750,tx:0,ty:1.85,tz:0,roll:0},
    captions, caption: {y:232,ink:'#252347',hi:'#E73568'},
    sources: [
      {text:'Deaner ほか（2005）実験・模式図',from:2,to:6},
      {text:'Watson ほか（2009）図2・模式図',from:7,to:7}
    ],
    glyphs: '写真屋開店飲物減少通常追加上乗無料売約済低順位高順位比較群皆客選択同量時間代金請求伝票枚例創作模式図甲乙受取喫茶自分領収書店払済返却反応売上乗',
    music: [
      {cue:'build',line:4,at:.5},
      {cue:'stop',line:5,word:'ところが'},
      {cue:'break',line:5,word:'無料',at:.5},
      {cue:'riser',line:6,edge:'end',at:-1.35},
      {cue:'stop',line:7,at:-.125},
      {cue:'drop',line:7,word:'ノー'},
      {cue:'answer',line:7,word:'ノー'},
      {cue:'outro',line:8,at:-.25,div:2}
    ],
    post: {grain:.009, vignette:.17, focusY:970, focusHalf:450}
  };
})();
