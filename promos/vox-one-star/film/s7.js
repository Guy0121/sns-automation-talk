window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s7',lines:[7],build(S,W){
 const {A,Z,pt,B,isl,tick,trail,Q,tag,actor,art,palm,jar,box,ink,gold}=W.booth(7,{d:12,h:1.72,pitch:15,dyaw:-12,rate:5,gain:.19});
 const answer=Q('汚れた手'),idea=Q('これだ'),staff=Q('新人'),dip=Q('チョコ'),slam=Q('突っ込み');
 B.word3d({text:'汚れた手',a:answer,b:idea,isl,at:pt(0,3.53),h:1.18,depth:.16,lw:6,k:2.82});
 tag('全体で比較',answer+.25,idea,-1.35,1.43,'bubble',48);
 art(answer+.125,idea,pt(1.03,1.35),1.54,(g,t)=>palm(g,1,'cup',t),.16);
 trail(answer+.25,9,1.13,1.48,1.33,1.26);
 actor('rookie',0,-.63,1.93,idea-.07,Z+.55,(s,t)=>{
   s.y+=W.hop(t-idea,.45,.4)-.35*W.hop(t-slam+.17,.36,1);
   s.eyes=t<slam?'wide':'happy';s.mouth='grin'
 });
 B.bubble({a:idea,b:dip,at:pt(1.11,3.18),kind:'!',r:.42});
 W.cam.key(idea,{d:10.6,pitch:12},.5);
 art(staff-.125,Z+.55,pt(0,.76,1.08),1.66,g=>{
  box(g,-155,-46,310,116,22,ink);box(g,-148,-39,296,102,19,'#9F422F');
  box(g,-153,-56,306,48,21,gold);box(g,-145,-49,290,33,18,'#612F23');
  for(let k=-3;k<4;k++)box(g,k*38-12,-38,25,36+(k%3+2)*9,14,'#632F26')
 });
 tick(staff-.125,'block',.39);
 art(staff,Z+.55,pt(-1.87,.76,.85),1.06,g=>jar(g,false),-.12);
 tick(staff,'mug_place',.39);
 for(let side of [-1,1]){
  art(staff-.125,Z+.56,t=>pt(side*(1.21-.5*W.hop(t-dip,.83,1)),
     1.98-1.04*W.hop(t-slam+.29,.6,1),t<slam+.19?.86:1.28),.97,(g,t)=>{
      g.scale(-side,1);palm(g,W.seg(t,slam-.08,slam+.12),'',t)
   },t=>side*(.31+2.73*W.hop(t-slam+.37,.76,1)));
  tick(dip+.125*side,'swish',.5);
  W.burst({t:slam,at:pt(side*.82,1.13,1.22),kind:'poof',n:16,r:1.24,col:['#673623','#A64D2F','#FFAC58'],isl});
  trail(slam+.125,6,side*1.23,2,.85,.95)
 }
 tick(slam,'boing',.68);B.hit(slam,2.1);trail(staff+.125,6,0,1.71,1.95,1.6)
}});
