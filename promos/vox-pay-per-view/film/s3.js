window.SCENES.push({name:'s3',lines:[3],build(S,W){
  const {A,Z,Q,B,pt,glass,card,tag,trail,tick}=W.booth(3,{d:10.2,h:1.83,dyaw:-12});
  const less=Q('少なめ'), want=Q('見たい'), ask=Q('あるのか');
  const a=S.q(A+.5,4);
  glass(-1.45,1.63,a,Z+.48,.73,1.68);
  glass(1.45,1.63,a+.125,Z+.48,t=>.73-.31*W.E.outQuad(W.seg(t,less,less+.48)),1.68);
  card('back',1.5,2.73,a+.375,Z+.44,.88);
  tag('ジュースだけ',a+.25,Z-.13,-1.55,.42,'pill',45);
  tag('写真つき',a+.5,Z-.13,1.48,.42,'pill',45);
  tick(a,'mug_place',.47);tick(a+.125,'mug_place',.47);
  tick(less,'freeze_hit',.43);B.hit(less,1.35);
  trail(a+.625,8,-1.38,1.55,.83,.89,.125,1.4,'scale_tick');
  trail(less+.125,8,1.46,1.63,.88,.96,.125,1.9,'price_tick');
  trail(want,8,1.43,2.55,.89,.73);
  tick(ask,'question_ping',.36);
}});
