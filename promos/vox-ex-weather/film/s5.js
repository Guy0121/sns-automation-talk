window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s5',lines:[5],build(S,W){
  const {A,Z,Q,pt,art,page,person,cloud,fx,glints,tag}=W.forecast(5,{dyaw:11,rate:-5});
  const pain=Q('つらい'),read=Q('見に行った'),bad=Q('強い');
  art(A,Z+.48,pt(-1.04,1.87),1.9,(g,t)=>page(g,t,'日記',['見に行った','つらさ'],t<pain?1:2),-.073);
  glints(Q('別れ'),6,-1.02,1.86,1.48,1.3);
  fx(pain,'scribble',.51);glints(pain,7,-1.93,1.22,.43,.36);
  person(1.29,A,Z+.47,1.33,'host',(st,t)=>{
    st.eyes=t<read?'dot':'sad';st.mouth=t<read?'flat':'frown';
    st.q=1-.16*W.seg(t,bad,bad+.25);
  });
  cloud(1.28,3.31,read,Z+.52,1.05,read+.125);
  fx(read,'swish',.45);tag('当日',read,Z,-1,.33,53);
  fx(bad,'thud');W.cam.punch(bad,.025,.32);
}});
