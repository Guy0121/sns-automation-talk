window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s5',lines:[5],build(S,W){
 const {A,Z,pt,art,palm,box,ink,milk,isl,Q,B,trail,tick,tag}=W.booth(5,{pitch:11,d:13.6,h:2,dyaw:-11,rate:4});
 const freeze=Q('同じ',.25),left=Q('片方の'),ch=Q('チョコ'),right=Q('もう片方'),shock=Q('下痢');
 B.freeze(freeze,freeze+.375,{stop:false});
 for(const side of [-1,1]){
   const x=1.68*side, cue=side<0?left:right, stamp=side<0?ch:shock;
   art(A+.2,Z+.6,t=>pt(x,1.94+.12*Math.cos(t*3)+W.hop(t-stamp,.29,.32)),1.74,(g,t)=>{
    box(g,-94,-126,188,255,14,ink);box(g,-88,-120,176,243,10,milk);
    box(g,-80,-112,160,213,8,'#F9CEDA');g.scale(.55,.55);palm(g,1,'cup',t)
   },t=>side*(.036+.12*W.pulse(t,stamp,.15)));
   trail(cue,9,x,2.25,1.55,2.1,.125,side*.6,'price_tick');
   tag(side<0?'チョコ':'下痢',stamp,Z-.04,x,3.88,'stamp',76,side<0?'#543166':'#EA3950');
   B.crowd({isl,t0:cue,n:3,cols:3,du:.9,u0:x,v0:2.38,s:.61,out:Z+.36,
    mood(st,m,t){st.eyes=t>=stamp?(side>0?'dizzy':'happy'):'dot';st.mouth=side>0?'o':'grin';st.y+=W.hop(t-stamp-.08*m.k,.36,.45);return st}})
 }
 tick(ch+.375,'desk_bell',.36);tick(shock+.25,'impact_small',.4);
}});
