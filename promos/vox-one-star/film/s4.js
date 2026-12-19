window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s4',lines:[4],build(S,W){
 const {A,Z,pt,art,palm,jar,B,Q,tick,podium,trail,tag}=W.booth(4,{d:11.4,h:1.68,pitch:15,dyaw:-16,rate:6});
 const oh=Q('うんこ'),safe=Q('ご安心'),choc=Q('チョコ'),nut=Q('ピーナッツ');
 art(A+.12,safe+.22,pt(0,1.67),2.31,(g,t)=>palm(g,1,'cup',t),t=>.11*Math.sin(t*6));
 B.bubble({a:oh,b:safe+.08,at:pt(1.48,2.84),kind:'?',r:.54});B.hit(oh,1.9);
 trail(oh,6,0,1.88,1.85,1.54);
 tick(safe,'swish',.5);tag('ご安心ください',safe+.125,choc-.01,0,2.38,'bubble',62);
 for(const side of [-1,1]){
   const x=1.34*side,a=side<0?choc:nut;
   podium(x,1.15,side<0?'#A5444C':'#F18D54',safe+.125*(1+side));
   art(a-.25,Z+.6,t=>pt(x,1.84+.09*Math.cos(t*4)),2.1,g=>jar(g,side>0),t=>side*.09*Math.sin(4*t));
   tick(a-.25,'mug_place',.4);trail(a+.125,7,x,1.86,1.2,1.5);
 }
 tick(choc,'desk_bell',.45);
}});
