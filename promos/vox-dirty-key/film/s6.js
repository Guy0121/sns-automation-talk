window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s6',lines:[6],build(S,W){
 const {A,Z,pt,art,thing,isl,Q,B,trail,tick,podium}=W.booth(6,{d:12.7,h:1.8,pitch:26,dyaw:15,rate:-8});
 const quiz=Q('抜き打ち'),pic=Q('さっき'),ask=Q('いくつ');
 B.letters({text:'抜き打ち',t0:quiz,step:.125,at:pt(0,.08,2.24),size:.84,isl,out:Z+.24});
 ['clock','cup','heart'].forEach((obj,j)=>{
   const x=(j-1)*2.26,start=S.q(A+.375+j*.25,4),flip=pic+j*.375;
   podium(x,1.02,['#FB6980','#3E9AC9','#905FD3'][j],start);
   art(start,Z+.55,t=>pt(x,1.85+.28*Math.sin(t*5+j)+W.hop(t-flip,.4,.51)),2.48,(g,t)=>{
    g.scale(Math.abs(Math.cos(Math.PI*W.seg(t,flip,flip+.24))),1);thing(g,t<flip+.12?obj:'?',t)
   },t=>.14*Math.sin(t*4+j));
   tick(flip,'card_flip_tick',.46);tick(flip+.125,'question_ping',.32,j);
   trail(quiz+.5+j*.25,3,x,2.32,.95,.94,.125,j)
 });
 W.cam.key(ask,{d:10.9,pitch:11},.55);tick(ask,'whoosh',.4);B.accents(6,{gain:.2})
}});
