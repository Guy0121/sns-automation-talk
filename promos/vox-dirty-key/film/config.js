// The page breaks keep the key out of the captions until the punch line.
(() => {
const pages = [
  "当ホテルへ/ようこそ。|あ、すみません。|この手、/うんこついてます。",
  "今、ちょっと/手を引っ込めた人。|大学で、/こんな実験がありました。",
  "学生に、/きれいな手や、|茶色く汚れた手が、|いろんな物を持ってる/写真を見せます。",
  "汚れの正体は、/チョコと|ピーナッツバター。|ここから、/研究者がひどい。",
  "同じ写真なのに、|片方のグループには、/チョコです。|もう片方には、/感染症の人の下痢です。",
  "そして/抜き打ちテスト。|さっき写真に写ってた物、|いくつ/思い出せますか。",
  "答えは、/汚れた手の物のほうが、|記憶に残りました。|下痢の説明が/効いたかは、不明です。",
  "では、お客様。/最初にお渡しした物は？|うんこ？|鍵です。|うんこは/当館のサービスです。"
];
const emphasis = ['ようこそ','うんこ','手を引っ込めた','実験','きれいな手','汚れた手','写真','チョコ','ピーナッツバター','ひどい','下痢','抜き打ちテスト','いくつ','記憶','不明','最初に','鍵です','サービス'];
const captions = pages.map(line => line.split('|').map(page => page.split('/').map(t => ({
  t, size: Math.min(108,Math.floor(826/t.length)),hi:emphasis.filter(x=>t.includes(x))
}))));
window.FILM = {
 title:'うんこがついた手、何持ってた？',
 islands:[
  {name:'plaza',x:0,y:0,z:0,r:8.5,yaw:0,cliff:'coral',top:'plaza',sets:[{kind:'lamps'},{kind:'planters'}]},
  {name:'class',x:26,y:3,z:-15,r:9,yaw:60,cliff:'orange',top:'wood',sets:[{kind:'college'}]},
  {name:'market',x:26,y:-1,z:-45,r:8.5,yaw:120,cliff:'pink',top:'check'},
  {name:'stage',x:0,y:2,z:-60,r:8,yaw:180,cliff:'sunny',top:'rings'},
  {name:'scale',x:-25,y:4,z:-47,r:8,yaw:240,cliff:'teal',top:'stone'},
  {name:'tiny',x:-34,y:-1,z:-25,r:6,yaw:276,cliff:'sky',top:'grass'},
  {name:'reveal',x:-20,y:1,z:-9,r:7.5,yaw:310,cliff:'pink',top:'check'}
 ],
 lineIslands:['plaza','class','market','stage','scale','tiny','reveal','plaza'],
 hero:{island:'plaza',u:-0.72,v:-0.1,yaw:8,look:{body:'#E63D52',hair:'#281F42',skin:'#FFE3C3',style:1,s:1.77,sprout:true}},
 cam0:{yaw:-6,pitch:9,d:8.8,f:1750,tx:0,ty:1.55,tz:0,roll:0},
 captions,caption:{y:232,ink:'#242347',hi:'#F84054'},
 sources:[{text:'Fernandes ほか（2021）実験3・模式図',from:2,to:7}],
 glyphs:'実験清潔汚物記憶残正体菓子感染症両組合計全体比較優勢有意差不明説明無料忘思出何持抜打問題鍵受付当館宿泊客名前次試験終了正解',
 music:[
  {cue:'build',line:4,at:0},{cue:'stop',line:5,at:-0.03},
  {cue:'break',line:5,word:'片方の',div:4},{cue:'riser',line:6,edge:'end',at:-1.75},
  {cue:'stop',line:7,at:-0.08},{cue:'drop',line:7,word:'汚れた手'},
  {cue:'answer',line:7,word:'汚れた手'},{cue:'outro',line:8,at:-0.25,div:2}
 ],
 post:{grain:.035,vignette:.19,focusY:974,focusHalf:446}
};
})();
