window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s2',lines:[2],build(S,W){
 const {A,Z,B,Q,pt,isl,trail,tick,art,palm}=W.booth(2,{d:10.8,pitch:16,h:1.55,dyaw:16,rate:-7});
 const pull=Q('引っ込めた'),uni=Q('大学で'),exp=Q('実験');
 B.crowd({isl,n:3,cols:3,du:2.1,s:1.18,t0:S.q(A+.375,4),v0:0,out:Z+.32,
   mood(st,m,t){st.eyes=t<pull?'dot':'wide';st.mouth='o';st.y+=W.hop(t-pull-.08*m.k,.33,.65);return st}});
 for(let side of [-1,1]){
  art(A+.32,pull+.38,t=>pt(side*(1.5+1.6*W.seg(t,pull,pull+.32)),1.12,2.55),.94,
    (g,t)=>{g.scale(side,1);palm(g,0,'',t)},-.32*side);
 }
 tick(pull,'swish',.56);B.hit(pull,1.6);
 W.cam.key(uni,{d:15.3,ty:5.03,pitch:21},.58);
 tick(uni,'whoosh',.5);
 B.letters({text:'実験',t0:exp,size:1.25,at:pt(0,0,2.1),isl,out:Z+.51});
 for(let k=0;k<3;k++)B.bubble({a:pull+.125*k,b:uni+.4,at:pt((k-1)*2.1,2.67),r:.38,kind:'!'});
 trail(uni+.125,10,0,2.2,3.4,1.25);B.accents(2,{gain:.24});
}});
