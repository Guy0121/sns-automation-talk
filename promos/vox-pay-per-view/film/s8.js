window.SCENES.push({name:'s8',lines:[8],build(S,W){
  const {A,Z,Q,B,pt,desk,stage,customer,receipt,tag,trail,tick}=W.booth(8,{d:10.15,h:1.86,dyaw:-10,rate:5,until:S.D-1.27});
  const hello=Q('お客様'), pay=Q('お会計'), time=Q('あなたの時間'), end=S.D-1.22;
  desk(A-.07,end);
  stage(A-.07,end,'サルの写真屋');
  customer('seller',0,1.44,A-.07,end,1.92,t=>pt(-.77,1.44+W.hop(t-hello,.34,.14),-.15));
  tick(hello,'glance',.44);
  tick(pay,'photo_register',.52);receipt(.95,pay,end,1);
  trail(hello+.125,8,0,2.04,1.29,.93);
  trail(pay+.25,8,.42,1.84,1.19,.95,.125,1.3);
  tag('お支払い済み',time+.125,end,1.42,.05,'stamp',55,'#C83D64');
  tick(time,'stamp',.47);
  trail(time+.125,9,.51,1.98,1.19,.93);
  tick(S.q(end+.25,4),'photo_register',.41);
  B.home();
}});
