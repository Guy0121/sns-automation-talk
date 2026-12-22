window.SCENES.push({name:'s6',lines:[6],build(S,W){
  const {A,Z,Q,B,pt,art,glass,card,box,tag,receipt,trail,tick}=W.booth(6,{d:10.5,h:1.78,rate:6});
  const pour=Q('増やして'), balance=Q('釣り合った'), fee=Q('ギャラ');
  const a=S.q(A+.5,4);
  card('low',1.52,1.96,a,Z+.47,1.3);
  glass(-1.48,1.64,a,Z+.48,.59,1.53);
  glass(.13,1.64,a+.125,Z+.48,t=>.59+.28*W.E.outQuad(W.seg(t,pour,pour+.77)),1.53);
  tag('いつもの量',a+.25,Z-.13,-1.46,.49,'pill',46);
  tag('上乗せ',balance,Z-.13,.2,.49,'pill',53);
  tick(a,'mug_place',.46);tick(a+.125,'mug_place',.46);
  for(let i=0;i<7;i++){
    const t=pour+i*.125;
    art(t,t+.42,u=>pt(.13+.04*Math.sin(i),3.5-1.5*W.seg(u,t,t+.35),.3),.7,g=>box(g,-9,-22,18,44,9,'#FFA148'));
    tick(t,'scale_tick',.34,i);
  }
  tick(balance,'glint',.42);
  trail(a+.25,7,-1.46,1.63,.86,.8);
  trail(balance+.125,8,.22,1.7,.88,.93,.125,.9);
  receipt(.9,fee,Z+.24,-1);tick(fee,'photo_register',.54,-2);
  trail(fee+.125,7,1.34,1.44,.83,.56);
}});
