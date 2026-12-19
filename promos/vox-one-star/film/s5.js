window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s5',lines:[5],build(S,W){
 const {A,Z,B,pt,isl,art,actor,photo,Q,tick,tag,trail,thing,box,milk,ink}=W.booth(5,{d:13.1,h:1.89,pitch:14,dyaw:-10,rate:5});
 const who=Q('誰が'),what=Q('品物'),touch=Q('触った'),remember=Q('覚え'),stop=Q('ところが'),quiz=Q('抜き打ち');
 for(let j=0;j<2;j++){
  const x=j?1.67:-1.67,a=S.q(A+.375+j*.25,4);
  actor(j?'b':'a',x,-.2,1.67,a,stop+.17,(s,t)=>{
    s.eyes=t>remember?'happy':'dot';s.y+=W.hop(t-touch-j*.125,.26,.28)
  });
  tick(a,'bub',.33);
  photo(x,.58,what+.25*j,stop+.17,j===1,j?'cup':'clock',1.04);
  tag(j?'Bさん':'Aさん',who+j*.25,stop,x,3.13,'pill',54);
  trail(touch+.25*j,6,x,1.15,1.03,.97)
 }
 tick(remember+.5,'desk_bell',.4);B.freeze(stop,stop+.375,{stop:false});
 art(stop+.125,Z+.62,pt(0,1.78),2.32,(g,t)=>{
   box(g,-116,-125,232,250,15,ink);box(g,-110,-119,220,238,10,milk);
   for(let i=0;i<5;i++)box(g,-90,-92+44*i,162+18*(i%2),8,4,'#CEC9D6');
   thing(g,'?',t)
 },-.12);
 tag('抜き打ち',quiz,Z-.03,0,1.02,'stamp',78,'#E63253');
 trail(quiz,8,0,1.74,1.68,1.71,.125,0,'price_tick')
}});
