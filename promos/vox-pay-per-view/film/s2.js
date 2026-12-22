window.SCENES.push({name:'s2',lines:[2],build(S,W){
  const {A,Z,Q,B,pt,glass,card,customer,tag,trail,tick}=W.booth(2,{d:11.9,h:1.8,dyaw:-9});
  const pick=Q('選びます'), left=Q('ジュースだけ'), right=Q('ジュースと写真');
  customer('low',0,.89,A+.38,Z+.45,1.37,t=>pt(0,.94+W.hop(t-pick,.4,.32),-.95));
  tick(S.q(A+.38,4),'bub',.45);
  glass(-1.54,1.42,left,Z+.47,.73,1.48);
  glass(1.46,1.42,right,Z+.47,.73,1.48);
  card('back',1.93,2.83,right+.125,Z+.45,.92);
  tag('ジュースだけ',left+.125,Z-.13,-1.6,.46,'pill',47);
  tag('写真つき',right+.25,Z-.13,1.49,.46,'pill',47);
  tick(left,'mug_place',.49);tick(right,'mug_place',.49);
  B.bubble({a:pick,b:left,kind:'?',at:pt(.91,2.16),r:.39});
  trail(pick+.125,7,0,1.39,.91,.81);
  trail(left+.125,8,-1.54,1.4,.86,.72);
  trail(right+.25,8,1.49,1.48,.91,.85,.125,1.1);
}});
