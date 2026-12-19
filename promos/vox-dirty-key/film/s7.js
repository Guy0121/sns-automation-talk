window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s7',lines:[7],build(S,W){
 const {A,Z,pt,art,palm,isl,Q,B,trail,tick,tag}=W.booth(7,{d:13.6,h:2.03,pitch:13,dyaw:-10,rate:5,gain:.23});
 const hit=Q('汚れた手'),remember=Q('記憶'),but=Q('下痢'),unknown=Q('不明');
 B.word3d({text:'汚れた手',a:hit,b:but-.08,isl,at:pt(0,4.18,-.6),h:1.28,depth:.19,lw:6,k:2.8});
 B.hit(remember,1.5);tick(remember,'sparkle',.42);
 for(const side of [-1,1]){
  const dirty=side>0,a=hit+.125+(dirty?.125:0);
  tick(a,'block',.46);
  art(a,Z+.46,t=>pt(side*1.72,1.24+.09*Math.sin(t*5)+
    (dirty?W.hop(t-remember,.54,.25):0)),dirty?1.85:1.31,(g,t)=>palm(g,dirty?1:0,'cup',t),t=>side*(.11+.05*Math.sin(t*5)));
  trail(a+.125,6,side*1.8,1.6,1.25,1.42,.125,0,'price_tick')
 }
 tag('全体で比較',remember+.25,but-.05,0,-.71,'pill',54);
 trail(remember+.125,9,1.8,1.72,1.62,1.83);
 B.bubble({a:but,b:Z,kind:'?',at:pt(0,3.65),r:.69});
 W.cam.key(but,{d:12.1},.8);tick(but,'swish',.4);tick(unknown,'question_ping',.44);
 trail(but+.25,7,0,3.68,1.11,.92,.125,0,'glance')
}});
