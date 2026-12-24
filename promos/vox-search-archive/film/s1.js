window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s1',lines:[1],build(S,W){
  const {A,Z,Q,pt,art,reception,paper,bin,tag,sparks,fx,coral}=W.archive(1);
  const job=Q('遺品'),hist=Q('検索履歴'),family=Q('ご親族'),burn=Q('燃やし');
  reception(-1,Z+.55,(st,t)=>{
    st.eyes=t<family?'dot':'wide'; st.mouth=t<burn?'smile':'o';
    st.hands=[W.local(st,-.59,1.58,.43),W.local(st,.64,1.34+.19*Math.sin(t*7),.55)];
  });
  fx(job,'latch',.57); sparks(job,8,.55,2.28,1.4,1.1);
  art(hist,burn+.61,t=>{
    const u=W.seg(t,burn,burn+.5);
    return pt(-.1+2.02*u,2.52+.1*Math.sin(t*5)+1.12*Math.sin(u*Math.PI)-1.91*u,1.42);
  },.86,(g,t)=>paper(g,t,3),t=>.1+.89*W.seg(t,burn,burn+.5));
  tag('検索履歴',hist,burn-.02,-.63,3.29);
  sparks(hist,9,.52,2.89,1.42,.63,'paper');sparks(family,6,-.83,2.55,.83,.44,'key',-.25);
  art(burn,Z+.25,pt(1.9,.67,1.63),.90,(g,t)=>bin(g,t,true),-.055);
  fx(burn,'bin',.62,.32);W.cam.punch(burn,.043,.26);
  sparks(burn,8,1.8,1.19,.62,1.29,'paper',.32);
  tag('焼却',burn,Z+.06,1.57,.38,coral);
}});
