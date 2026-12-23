window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s8',lines:[8],build(S,W){
  const {Q,pt,B,art,camera,glints,fx,tag,coral}=W.forecast(8,{d:11.8,dyaw:16,rate:-4.9});
  const alert=Q('続報'),ex=Q('元カレ'),two=Q('二つ'),ate=Q('俺が'),photo=Q('写真'),who=Q('誰が');
  fx(alert,'news',.61);tag('続報',alert,two,0,3.24,68,'stamp',coral);
  glints(alert,8,0,3.24,1.04,.48);
  glints(ex,7,0,2.47,.97,1.03);
  fx(two-.125,'bub',.52);fx(two,'bub',.56,4);
  tag('両方！',ate,photo,0,3.2,63,'bubble');
  glints(ate,9,0,2.31,2.22,1.26);
  fx(photo,'swish',.44);
  art(who,S.D-1.26,t=>pt(0,1.82,2.57+.24*Math.sin(t*6)),2.77,camera,t=>.14*Math.sin(6*t));
  fx(who,'question_ping',.55);glints(who+.125,8,0,2.02,2.07,1.44,'drip');
  const snap=S.q(S.D-1.55);
  W.flash(snap,.74,.11);fx(snap,'freeze_shutter',.47);
  B.home();
}});
