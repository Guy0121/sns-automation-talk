window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s3',lines:[3],build(S,W){
 const {A,Z,pt,art,palm,box,ink,milk,isl,Q,B,trail,tick,tag,podium}=W.booth(3,{pitch:12,d:12.8,h:2.1,dyaw:-13});
 const one=Q('きれいな'),two=Q('茶色く'),swap=Q('いろんな'),snap=Q('写真');
 B.crowd({isl,t0:S.q(A+.38,4),n:6,cols:6,du:1.1,v0:2.2,s:.59,out:Z+.24,
   mood(st,m,t){st.yaw+=Math.PI;st.y+=W.hop(t-snap-.06*m.k,.28,.18);return st}});
 for(const side of [-1,1]){
  const t0=side<0?one:two,x=1.63*side;
  podium(x,1.46,side<0?'#1FBDA7':'#AE72DD',t0-.125);
  art(t0,Z+.61,t=>pt(x,2.03+.06*Math.sin(t*4)),1.54,(g,t)=>{
    box(g,-99,-136,198,272,16,ink);box(g,-94,-131,188,262,11,milk);
    box(g,-86,-123,172,232,8,side<0?'#9FEDD7':'#DAC3FF');
    g.scale(.6,.6);palm(g,side>0?1:0,t<swap?(side<0?'clock':'cup'):(side<0?'cup':'heart'),t)
  },t=>.04*side*Math.sin(t*4)+.18*W.pulse(t,swap,.1));
  tick(t0,'card_flip_tick',.53);
  trail(t0+.125,6,x,2.03,1.36,1.92);
  tag(side<0?'きれい':'汚れ',t0+.125,Z-.03,x,3.96,'bubble',53)
 }
 tick(swap,'swish',.52);tick(snap,'stamp',.45);W.flash(snap,.41,.1);
 W.cam.key(swap,{d:11.9},.6);B.accents(3,{gain:.24})
}});
