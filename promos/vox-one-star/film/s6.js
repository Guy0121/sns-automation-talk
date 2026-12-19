window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s6',lines:[6],build(S,W){
 const {A,Z,pt,isl,B,Q,trail,art,tag,tick,thing,palm,box,label,milk,ink}=W.booth(6,{d:12,h:1.98,pitch:12,dyaw:12,rate:-5});
 const write=Q('書ける'),ask=Q('どっち'),more=Q('多く');
 art(A+.12,ask,pt(0,1.91),2.85,(g,t)=>{
   box(g,-118,-117,236,234,16,ink);box(g,-112,-111,224,222,11,milk);
   label(g,0,-76,'物の名前',29,ink);
   for(let k=0;k<3;k++){
     box(g,-86,-10+k*48,172,4,2,'#BAACC3');
     const u=W.seg(t,write+k*.25,write+k*.25+.23);
     if(u>0){g.save();g.beginPath();g.rect(-89,-52+k*48,165*u,44);g.clip();
       label(g,-16,-32+k*48,['時計','カップ','…'][k],28,'#3158A3');g.restore()}
   }
 },t=>.075*Math.sin(3*t));
 for(let k=0;k<3;k++)tick(write+.25*k,'card_flip_tick',.4,k);
 trail(S.q(A+.5,4),9,0,1.9,1.95,1.86);
 for(const side of [-1,1]){
  const x=1.52*side,a=ask+(side+1)*.125;
  art(a,Z+.57,t=>pt(x,1.71+.11*Math.sin(4*t)),1.68,
    (g,t)=>palm(g,side>0?1:0,'?',t),t=>.1*side*Math.sin(t*3));
  tag(side>0?'汚れた手':'きれいな手',a+.125,Z-.03,x,3.76,'bubble',51);
  tick(a,'question_ping',.4);trail(more+.125*side,8,x,1.78,1.22,1.48)
 }
 B.hit(ask,1.23);
}});
