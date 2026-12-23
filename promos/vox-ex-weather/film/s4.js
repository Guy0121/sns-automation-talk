window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s4',lines:[4],build(S,W){
  const {A,Z,Q,pt,art,page,phone,fx,glints,tag}=W.forecast(4,{dyaw:-11,rate:4});
  const study=Q('研究'),sns=Q('SNS'),tap=Q('自分から'),daily=Q('毎日');
  art(A,Z+.53,pt(-1.47,1.94),1.65,(g,t)=>phone(g,t,t>=tap),t=>-.17+.074*Math.sin(t*4));
  fx(study,'bub');glints(study,8,-1.46,1.92,1.08,1.49);
  art(sns,Z+.51,pt(1.03,1.99),1.76,(g,t)=>page(g,t,'日記',['見に行った','つらさ'],t>=daily?1:0),.052);
  fx(sns,'flip_tag');glints(sns,5,1.01,2,1.43,1.3);
  tag('自分から',tap,Z,-1.31,.35,48);
  fx(tap,'lock_click',.54);W.cam.punch(tap,.027,.23);
  glints(tap,8,-1.47,1.99,.93,1.17,'drip');
  fx(daily,'scribble',.51);glints(daily,8,.21,2.13,.43,.41)
}});
