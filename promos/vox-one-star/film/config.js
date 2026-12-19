// The page breaks keep the key out of the captions until the punch line.
(() => {
const pages = [
  "一生忘れません。|星、ひとつ。|このホテル、/何をやらかしたんでしょう。",
  "支配人が言いました。|お客様の記憶に残る/接客を。|そこで新人が開いたのは、/心理学の論文。",
  "学生に、日用品を持つ/手の写真を見せます。|きれいな手と、|茶色い何かで/ベッタベタの手。",
  "まさか、うんこ？|ご安心ください。|チョコと/ピーナッツバターです。",
  "学生は、誰がどの品物に/触ったかを覚えます。|ところが最後に、/抜き打ちテスト。",
  "写真にあった物を、/書けるだけ書いて。|どっちの手の物を、/多く思い出したでしょう。",
  "答えは、/汚れた手のほう。|これだ。|新人、両手をチョコに/突っ込みます。",
  "お客様、/お部屋の鍵でございます。|先に大浴場へどうぞ。|あなたが。"
];
const emphasis = ['忘れません','ひとつ','何を','支配人','記憶に残る','新人','心理学の論文','写真','きれいな手','ベッタベタ','うんこ','チョコ','誰が','抜き打ち','あった物','どっち','多く','汚れた手','これだ','鍵','大浴場','あなたが'];
const captions = pages.map(line => line.split('|').map(page => page.split('/').map(t => ({
  t, size: Math.min(108,Math.floor(826/t.length)),hi:emphasis.filter(x=>t.includes(x))
}))));
window.FILM = {
 title:'「一生忘れません」なぜ星ひとつ？',
 islands:[
  {name:'plaza',x:0,y:0,z:0,r:8.5,yaw:0,cliff:'coral',top:'plaza',sets:[{kind:'lamps'},{kind:'planters'}]},
  {name:'class',x:26,y:3,z:-15,r:9,yaw:60,cliff:'orange',top:'wood'},
  {name:'market',x:26,y:-1,z:-45,r:8.5,yaw:120,cliff:'pink',top:'check'},
  {name:'stage',x:0,y:2,z:-60,r:8,yaw:180,cliff:'sunny',top:'rings'},
  {name:'scale',x:-25,y:4,z:-47,r:8,yaw:240,cliff:'teal',top:'stone'},
  {name:'tiny',x:-34,y:-1,z:-25,r:6,yaw:276,cliff:'sky',top:'grass'},
  {name:'reveal',x:-20,y:1,z:-9,r:7.5,yaw:310,cliff:'pink',top:'check'}
 ],
 lineIslands:['plaza','class','market','stage','scale','tiny','reveal','plaza'],
 hero:false,
 cam0:{yaw:-6,pitch:10,d:9.9,f:1750,tx:0,ty:1.9,tz:0,roll:0},
 captions,caption:{y:232,ink:'#242347',hi:'#F84054'},
 sources:[{text:'Fernandes ほか（2021）実験3・模式図',from:3,to:6}],
 glyphs:'星宿口コミ接客忘支配人新人全参加者結果品物名前両方誰汚記憶残合算想起客浴場清潔対象品正解時計何個比較実験実験清潔汚物記憶残正体菓子感染症両組合計全体比較優勢有意差不明説明無料忘思出何持抜打問題鍵受付当館宿泊客名前次試験終了正解',
 music:[
  {cue:'build',line:4,at:0},{cue:'stop',line:5,word:'ところが'},
  {cue:'break',line:5,word:'抜き打ち',div:4},{cue:'riser',line:6,edge:'end',at:-1.75},
  {cue:'stop',line:7,at:-0.08},{cue:'drop',line:7,word:'汚れた手'},
  {cue:'answer',line:7,word:'汚れた手'},{cue:'outro',line:8,at:-0.25,div:2}
 ],
 post:{grain:.013,vignette:.19,focusY:974,focusHalf:446}
};
})();
