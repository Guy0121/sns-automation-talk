window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s1',lines:[1],build(S,W){
 const {B,pt,Q,tick,art,palm,trail,Z,isl}=W.booth(1);
 const welcome=Q('ようこそ'),sorry=Q('すみません'),hand=Q('この手'),dirt=Q('うんこ');
 // Reception desk stays in place for the entire loop, including the bell's plunger.
 const bellTimes=[welcome,S.q(S.kw(7,'鍵です'),4)];
 W.add({isl,at:pt(0,.5,.9),draw(g,t){
   const block=(y,h,w,d,col)=>W.draw.box(g,pt(0,y,1.06),{sx:w,sy:h,sz:d,col:W.hex(col)});
   block(0,.84,5.7,.74,'#264471');block(.72,.055,5.75,.76,'#E9B34B');block(.84,.13,5.9,.97,'#B54E42');
   block(.97,.07,5.9,.97,'#FFCA5B');
   const s=bellTimes.reduce((v,a)=>v+W.hop(t-a,.22,.09),0);
   for(let [h,r,c] of [[1.04,.38,'#302340'],[1.13,.34,'#EAA022'],[1.22,.29,'#FFBF35'],[1.29,.22,'#FFDF79'],[1.37,.056,'#4C3051'],[1.44-s,.12,'#F35A50']]){
    W.draw.cyl(g,pt(-1.23,h,1.16),{r,h:.09,col:W.hex(c)})
   }
 }});
 tick(welcome,'desk_bell',.65);tick(sorry,'question_ping',.48);tick(hand,'swish',.44);
 B.hero(.1,sorry,{pose:'wave',eyes:'happy',mouth:'grin',hops:[welcome]});
 B.hero(sorry,Z+.45,{pose:'shrug',eyes:'wide',mouth:'o',hops:[dirt]});
 art(.125,Z+.55,t=>pt(1-.26*W.seg(t,hand,dirt),1.85+.09*Math.sin(t*4),1.37),
   1.37,(g,t)=>palm(g,1,'key',t),t=>.10*Math.sin(t*3));
 B.bubble({a:sorry,b:hand,at:pt(-1.63,2.95),kind:'…',r:.32});
 B.bubble({a:dirt,b:Z-.12,at:pt(-1.52,3.02),kind:'!',r:.37});
 W.cam.key(hand,{d:8,tx:.16},.4); B.hit(dirt,2);
 trail(.125,5,-1.2,1.34,.57,.58);
 trail(welcome+.125,7,1,1.92,.95,1.21,.125,0,'price_tick');
 trail(dirt+.125,9,.82,1.92,1,1.3);

}});
