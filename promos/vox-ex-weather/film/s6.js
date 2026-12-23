window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s6',lines:[6],build(S,W){
  const {A,Z,Q,pt,B,art,phone,cloud,fx,glints,tag,ink,person,path}=W.forecast(6,{until:0,dyaw:-8});
  const cut=Q('でも'),reverse=Q('つらいから'),later=Q('では'),sleep=Q('一晩');
  B.freeze(cut,reverse+.25,{resume:'break',sat:.13,sound:false});
  fx(cut,'freeze_hit',.41);
  W.cam.orbit(reverse+.25,Z-.05,6,.25);
  cloud(-1.54,2.44,A,later+.07,.85,reverse+.25);
  art(A,later+.11,pt(1.64,2.04),1.62,(g,t)=>phone(g,t,true),.12);
  art(A,later+.11,pt(.04,2.07,.86),.95,g=>{
    path(g,'M-132 -28 L16 -28 L16 -87 L132 0 L16 87 L16 28 L-132 28 Z',ink)
  },t=>Math.PI*(1-W.E.inOutQuad(W.seg(t,reverse,reverse+.28))));
  fx(reverse,'snap_pluck',.42);tag('逆かも？',reverse,later,0,3.36,56);
  person(0,later,Z+.42,1.48,'host',(st,t)=>{
    st.eyes=t<sleep?'dot':'closed';st.mouth='flat';st.q=1+.065*Math.sin(t*5)
  });
  fx(later,'bub');W.sky.cycle(sleep,sleep+1.75,1);
  S.sfx('daynight',sleep,{night:1,gain:.47});S.sfx('daynight',sleep+.875,{night:0,gain:.48});
  tag('夜',sleep,sleep+1.06,-1.54,2.47);
  glints(sleep,10,.13,1.97,1.62,1.6,'drip',1.2);
  tag('翌朝',sleep+1,Z+.28,1.54,2.47);
}});
