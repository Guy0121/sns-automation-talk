window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s2',lines:[2],build(S,W){
 const {A,Z,actor,art,pt,B,tick,tag,Q,trail,label,box,ink,milk,blue,gold}=W.booth(2,{d:11.4,h:1.86,pitch:13,dyaw:-16,rate:5});
 const order=Q('お客様'),aim=Q('記憶'),go=Q('接客'),rook=Q('新人'),paper=Q('心理学');
 actor('boss',-1.31,0,1.76,A+.18,Z+.56,(s,t)=>{
   s.yaw+=.54;s.mouth=t<rook?'o':'smile';s.y+=W.hop(t-go,.4,.23);
   if(t>order)s.hands=[null,W.local(s,1.11,1.89+.21*Math.sin(t*7),.33)]
 });
 actor('rookie',1.31,0,1.54,A+.43,Z+.55,(s,t)=>{
   s.yaw-=.45*(1-W.seg(t,rook,rook+.32));s.mouth=t>rook?'grin':'o';
   s.y+=W.hop(t-rook,.4,.32);s.eyes=t>paper?'happy':'dot'
 });
 tag('支配人',S.q(A+.5,4),go+.45,-1.4,3.33,'pill',52);
 tag('新人',rook-.25,Z-.22,1.29,3.28,'bubble',58);
 trail(aim,8,-1.34,1.72,1.16,1.33);
 tick(go,'stamp',.5);B.hit(go,1.7);
 art(rook+.125,Z+.49,t=>pt(1.23,1.04+.06*Math.sin(3*t),1.1),1.76,(g,t)=>{
   g.scale(.1+.9*W.E.outBack(W.seg(t,rook+.125,paper)),1);
   box(g,-109,-74,218,154,10,ink);box(g,-103,-68,206,140,7,milk);
   box(g,-4,-68,8,140,1,'#E4D1AE');label(g,-52,-31,'心理学',25,ink);
   for(let j=0;j<5;j++)box(g,-91,1+11*j,72-8*(j%3),5,2,'#9889A1');
   for(let j=0;j<3;j++)box(g,15+j*27,42-j*27,19,19+j*27,5,[gold,blue,'#EC3F5B'][j])
 },-.09);
 tick(rook+.125,'card_flip_tick',.6);trail(paper-.25,7,1.25,1.12,1.03,.86);
 B.accents(2,{gain:.2});
}});
