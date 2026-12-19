window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s4',lines:[4],build(S,W){
 const {A,Z,pt,art,jar,isl,Q,B,trail,tick,podium,dot}=W.booth(4,{pitch:19,d:11.4,h:1.62,dyaw:15,rate:-7});
 const ch=Q('チョコ'),pb=Q('ピーナッツ'),mix=Q('ここから'),bad=Q('ひどい');
 const scientist=W.peg({body:W.PAL.mint,s:1.48,coat:true,glasses:true,style:2});
 W.person(scientist,t=>({x:0,y:2+W.hop(t-mix,.56,.6),z:-60.56,s:1.48,yaw:Math.PI+.23*Math.sin(5*t),
   mouth:t>=mix?'grin':'o',eyes:t>=mix?'happy':'dot'}),{a:A,b:Z+.6,isl});
 for(const side of [-1,1]){
   const a=side<0?ch:pb,x=1.56*side;
   podium(x,1.08,side<0?'#873B45':'#ED784C',S.q(A+.38,4)+(side+1)/8,.8);
   art(a-.125,Z+.55,t=>pt(x,1.72+.09*Math.sin(t*5),.8),1.75,
     g=>jar(g,side>0),t=>side*(.05*Math.sin(t*6)-.55*W.hop(t-mix,.84,1)));
   tick(a,'mug_place',.5);trail(a+.125,6,x,1.8,1.08,1.2);
   for(let j=0;j<4;j++){
     const start=mix+.125*j+(side+1)/16;tick(start,'bub',.36,j*2);
     art(start,start+.53,t=>pt(x*(.63-W.seg(t,start,start+.5)*.61),2.44-1.7*W.seg(t,start,start+.5)**2,1.4),.31,
       g=>dot(g,0,0,72,side<0?'#784232':'#D48740',88))
   }
 }
 B.bubble({a:bad-.25,b:Z,at:pt(.97,3.17),kind:'!',r:.4});B.hit(bad,1.6);tick(bad,'impact_small',.4);
 B.accents(4,{gain:.18})
}});
