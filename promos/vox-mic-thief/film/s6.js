scenes.push((C,{A,Z,kw,fx,hit})=>{
 const {K,W,R,G,step,pop,at,rect,coin,label,type,burst,path}=C;
 const a=kw('金額'),b=kw('少なくて'),c=hit(kw('自分'),'button_press'),d=hit(kw('どれだけ'),'swish'),e=hit(kw('損'),'stamp');
 const cases=[[A,2,4],[a+.5,3,3],[a+1,3,2],[b,4,3]];
 cases.forEach(([v])=>{fx(v,'card_flip_tick');fx(v+.125,'coin_bounce')});
 fx(c+.25,'scribble');fx(c+.75,'coin_slip');fx(d+.25,'spin_up');
 return (t,p)=>{
  C.table(t);let [v,l,r]=cases.findLast(k=>k[0]<=t);
  const s=step(t,d-.125);
  at(540,950-1600*s,1,.015*Math.sin(p*5),()=>{
   C.g.translate(-540,-950);C.choice(t,-1,l,v,1-.15*step(t,c));
   C.choice(t,1,r,v,1+.022*pop(t,c),t>c)
  });
  if(s>0)at(540,980+990*(1-s),1+.035*Math.sin(4*t),-.08,()=>{
   burst(0,0,502,t,K);coin(0,-69,2.4,t*.8);label('損は？',0,166,133,pop(t,e),-.08,R)
  })
 }
});
