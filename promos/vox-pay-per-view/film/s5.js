window.SCENES.push({name:'s5',lines:[5],build(S,W){
  const {A,Z,Q,B,pt,art,milk,label,box,ink,card,customer,tag,trail,tick}=W.booth(5,{d:10.65,h:1.89,rate:5});
  const turn=Q('ところが'), rank=Q('順位'), free=Q('無料'), reject=Q('押し返します');
  customer('low',-1.62,1.47,rank,Z+.53,1.54,null,false);
  customer('seller',1.56,1.47,rank+.125,Z+.53,1.54);
  card('low',0,2.04,rank+.25,Z+.49,1.7,t=>pt(-.13+2.0*W.E.outCubic(W.seg(t,reject,reject+.44)),1.98+W.hop(t-reject,.48,.28),1.52));
  tick(turn,'freeze_hit',.5);B.freeze(turn,turn+.375,{stop:false});
  tick(free,'photo_register',.48,-5);
  tag('無料',free+.125,reject,-.19,.86,'stamp',76,'#B23260');
  art(reject,Z+.27,pt(0,.84,.62),1.5,g=>{
    box(g,-105,-36,210,72,14,ink);box(g,-101,-32,202,64,12,milk);
    label(g,0,0,'← 返却',45,'#C03961');
  });
  tick(reject,'swish',.57,-4);
  trail(rank+.375,8,0,2.06,.97,.94);
  trail(free+.25,8,0,1.42,1.23,.73,.125,2,'price_tick');
  trail(reject+.125,7,1.27,1.96,.77,.74,.125,0,'glance');
}});
