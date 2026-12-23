window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s7',lines:[7],build(S,W){
  const {A,Z,Q,pt,B,isl,person,cloud,fx,glints,art,sun}=W.forecast(7,{d:12,h:2.04,dyaw:10,rate:-5,pitch:12});
  const drop=Q('翌日'),next=Q('次の日'),hard=Q('強め');
  person(.67,A,Z+.5,1.25,'host',(st,t)=>{
    st.eyes=t<drop?'closed':t<next?'wide':'sad';st.mouth=t<drop?'flat':t<next?'o':'wavy';
    st.y+=W.hop(t-drop,.46,.31)+W.hop(t-hard,.37,.14);
    st.hands=[-1,1].map(d=>W.local(st,d*.76,1+.23*Math.sin(t*6),.42))
  });
  art(A,Z+.55,t=>pt(-1.56,1.99+.14*Math.sin(4*t)),1.78,sun);
  fx(Q('答え'),'ping_stop',.26);
  B.word3d({text:'翌日も雨',a:drop,b:Z+.45,at:pt(0,3.89,.49),isl,h:.85,depth:.13,k:2.65,sound:false});
  fx(drop,'stamp',.54);fx(drop,'impact_small',.41);
  cloud(.73,2.75,drop,Z+.53,1.08,drop+.125);
  glints(next,8,-1.56,2,.96,.92);
  W.cam.punch(hard,.037,.24);fx(hard,'thud',.37)
}});
