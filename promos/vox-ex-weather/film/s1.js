window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s1',lines:[1],build(S,W){
  const {Z,Q,cafe,dessert,glints,tag,fx,coral}=W.forecast(1);
  const post=Q('投稿'),pair=Q('二つ'),smile=Q('満面'),wait=Q('ちょっと'),who=Q('誰と');
  // The same café is still on the plaza when the camera returns.
  for(const [a,b,bounce] of [[-1,Z+.55,pair],[W.win(8).A-.1,S.D+.8,S.q(S.kw(7,'二つ'))]]){
    cafe(a,b);
    dessert(-1.43,a,b,'berry',bounce-.125);
    dessert(1.43,a,b,'chocolate',bounce);
  }
  W.add({layer:'hud',a:post,b:wait,draw(g,t){
    const snap=1-W.E.outCubic(W.seg(t,post,post+.29));
    g.save();g.globalAlpha=.91*(1-W.seg(t,wait-.21,wait));
    g.strokeStyle='#FFFFFF';g.lineWidth=13;g.lineJoin='round';
    for(const x of [-1,1])for(const y of [-1,1]){
      g.save();g.translate(540+x*(439+52*snap),989+y*(336+65*snap));
      g.scale(-x,-y);g.beginPath();g.moveTo(0,87);g.lineTo(0,0);g.lineTo(87,0);g.stroke();g.restore()
    }
    g.restore()
  }});
  fx(post,'glass_ding',.43);
  glints(post,10,-1.43,2.23,.79,1.07);
  glints(smile,10,0,2.45,1.02,1.19,'glance',1.74);
  glints(Q('パフェ'),7,1.43,2.25,.78,1.03);
  fx(pair-.125,'bub',.51);fx(pair,'bub',.54,5);
  fx(wait,'freeze_shutter',.38);W.cam.punch(wait,.041,.29);
  tag('誰と？',who,Z+.13,0,3.15,64,'bubble',coral);
  glints(who,7,0,3.15,.92,.41,'drip');
}});
