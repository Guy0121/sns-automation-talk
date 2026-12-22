window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s1',lines:[1],build(S,W){
  const {A,Z,Q,B,pt,stage,desk,card,customer,tag,trail,tick}=W.booth(1);
  const peach=Q('お尻'), buy=Q('売れました'), reveal=Q('サルです');
  const back=S.D-1.25;
  for(const [a,b] of [[-1,Z+.52],[back,S.D+.9]]){
    desk(a,b);
    stage(a,b,'サルの写真屋');
    customer('seller',0,1.45,a,b,1.92);
  }
  tick(S.q(A+.125,4),'photo_register',.48);
  card('peach',-.91,1.18,peach,Z+.46,1.37,
    t=>pt(-1.38+1.91*W.E.inOutQuad(W.seg(t,buy,buy+.48)),1.29+W.hop(t-buy,.47,.36),1.58));
  tick(buy,'photo_register',.51);
  tag('売約済',buy+.25,reveal-.08,-.84,.55,'stamp',55,'#D43466');
  trail(peach+.125,7,-1.53,1.38,.84,.79);
  trail(buy+.25,7,0,1.38,1.21,.68,.125,1.7);
  customer('buyer',1.66,1.32,reveal,Z+.48,1.55,t=>pt(1.66,1.32+W.hop(t-reveal,.48,.34),.75));
  if(reveal<Z-.12) W.cam.key(reveal,{tx:.43,d:8.9},.38);
  tick(reveal,'bub',.63);
  trail(reveal+.125,8,1.54,1.55,1,.79,.125,.8);
}});
