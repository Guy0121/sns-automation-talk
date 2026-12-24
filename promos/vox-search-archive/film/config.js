(() => {
  const pages = [
  "遺品整理です。|検索履歴だけは、/ご親族が来る前に|燃やしときますね。",
  "最後の検索は、/「靴下を片方だけ/盗む妖怪」。|調べたのは覚えてる。/答え、何だっけ。",
  "ある研究では、/雑学をパソコンに|打ち込んで、/後で思い出して/もらいました。",
  "また見られると/思った人は、|見られなくなると/思った人より、|中身を思い出す割合が/低かったんです。",
  "でも、記憶が空っぽ？　|別の実験では、/保存した場所も|聞いてみました。",
  "すると、雑学の中身は/出てこなくても、|どこに保存したかは/覚えていることが/ありました。",
  "答えは、/また見られると思うと、|中身より、/見に行く場所を|覚えることがある、です。",
  "さて、履歴の消し方は、/何だっけ。|ちょっと検索しますね。|……ええと、/履歴の消し方。"
];
  const accents = ['検索履歴','燃やし','靴下','妖怪','答え','雑学','打ち込んで','また見られる','見られなくなる',
                   '中身','低かった','空っぽ','保存した場所','どこに保存','見に行く場所','検索しますね','履歴の消し方'];
  const captions = pages.map(line => line.split('|').map(page => page.split('/').map(t => ({
    t, size: Math.min(98, Math.floor(810 / Array.from(t).length)), hi: accents.filter(word => t.includes(word))
  }))));
  window.FILM = {
    title: '検索した答え、なぜ忘れる？',
    lineIslands: ['plaza','class','market','stage','scale','tiny','reveal','plaza'],
    islands: [
      {name:'plaza', x:0, y:0, z:0, r:7.7, yaw:0, cliff:'teal', top:'wood', trees:1, bushes:2},
      {name:'class', x:26, y:2, z:-15, r:7.5, yaw:60, cliff:'pink', top:'check', trees:2},
      {name:'market', x:25, y:0, z:-44, r:7.6, yaw:123, cliff:'sky', top:'stone'},
      {name:'stage', x:0, y:1, z:-59, r:7.7, yaw:180, cliff:'sunny', top:'check'},
      {name:'scale', x:-25, y:2, z:-43, r:7.3, yaw:232, cliff:'sky', top:'plaza'},
      {name:'tiny', x:-33, y:-.5, z:-24, r:6, yaw:276, cliff:'pink', top:'wood'},
      {name:'reveal', x:-20, y:1, z:-7, r:7.4, yaw:316, cliff:'teal', top:'rings'}
    ],
    hero: false,
    cam0: {yaw:-6,pitch:14,d:11.05,f:1750,tx:0,ty:1.83,tz:0,roll:0},
    palette: {skyTop:'#6C9BEF',skyMid:'#B6D9FF',skyBot:'#FFE7CB'},
    captions, caption: {y:279,ink:'#282345',hi:'#E2366A'},
    sources: [
      {text:'検索履歴の遺品整理　創作',from:1,to:2},
      {text:'Sparrow・Liu・Wegner（2011）　模式図',from:3,to:7},
      {text:'検索履歴の遺品整理　創作',from:8,to:8}
    ],
    glyphs: '所蔵係受付機廃棄保留書庫検索履歴保存削除済未回答答えのありか消去実験入力先名札黄青資料分類記録焼却靴下妖怪箱中身場所',
    music: [
      {cue:'build',line:4,word:'見られなくなる'},
      {cue:'stop',line:5,at:-.125},{cue:'break',line:5,word:'別の実験'},
      {cue:'riser',line:6,word:'どこに'},
      {cue:'drop',line:7,word:'見に行く場所'},{cue:'answer',line:7,word:'見に行く場所'},
      {cue:'outro',line:8,at:-.125}
    ],
    post: {grain:.01,vignette:.15,focusY:980,focusHalf:480}
  };
})();
