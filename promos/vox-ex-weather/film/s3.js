window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s3',lines:[3],build(S,W){
  const {A,Z,Q,cloud,pt,art,page,tag,fx,glints,sun,coral}=W.forecast(3,{dyaw:14,rate:-6});
  const tomorrow=Q('明日'),study=Q('別れた'),book=Q('日記');
  cloud(-1.32,2.84,A,study+.24,.92,Q('雨'));
  tag('今日',Q('この'),study,-1.37,1.03);
  art(tomorrow,study+.18,pt(1.32,2.69),2.05,sun,t=>.14*Math.sin(t*4));
  tag('明日？',tomorrow,study,1.35,1.03,52,'pill',coral);
  glints(tomorrow,8,1.32,2.69,1.12,1.17);
  art(study,Z+.46,pt(0,2),2.44,(g,t)=>page(g,t,'日記',['見に行った','つらさ'],0),
    t=>-.35*(1-W.seg(t,study,study+.44))+.04*Math.sin(5*t));
  fx(study,'card_flip_tick',.54);fx(book,'scribble',.45);
  glints(book,5,0,2,2.14,1.62);
}});
