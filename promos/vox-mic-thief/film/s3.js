scenes.push((C,{A,Z,kw,fx,hit})=>{
 const {K,W,R,G,tone,mix,step,pop,at,rect,burst,coin,mic,oval,label,type,line,path}=C;
 const money=kw('お金'),me=hit(kw('自分'),'scale_slam',1.1),ev=hit(kw('これを'),'swish'),show=hit(kw('実験'),'card_flip_tick');
 for(let i=0;i<4;i++)fx(money+.125*i,'coin_bounce',.4,i);
 fx(me+.375,'scale_tick');fx(me+.75,'question_ping');fx(ev+.25,'lift');
 return (t,p)=>{
  rect(-160,-60,1440,2200,W);rect(-160,-60,1440,2200,tone);burst(540,1020,709,t,'#b8ada5');
  const e=step(t,ev-.2,.32);
  at(540,994+1360*e,1+.023*p,.04*Math.sin(2*t),()=>{
   path('M-89 398 L0 -31 L89 398Z',R,K,8);rect(-129,378,258,44,K);
   const tilt=-.25*step(t,money)+.55*step(t,me)+.05*Math.sin(p*7);
   let h=Math.sin(tilt)*298;
   line(-298,-h,298,h,K,30);oval(0,0,33,33,W,K,9);
   for(let d of [-1,1])at(d*298,d*h,1,0,()=>{
    path('M-154 0 Q0 199 154 0Z',K);line(-158,1,158,1,R,13);
    if(d===-1){for(let k=0;k<4;k++)coin((k%2-.5)*116,-75-105*(k>>1),.71*pop(t,money+k*.125),-.14+.17*Math.sin(t*6+k))}
    else mic(48,-258,.76,.38,false)
   })
  });
  label('お金',251,569,57,(1-e)*pop(t,money),-.08);label('自分の話',784,569,56,(1-e)*pop(t,me),.08,R);
  if(e)at(541,1050,e,-.085,()=>{
   rect(-399,-215,798,467,G,K,14);path('M-399 -215 L0 -524 L399 -215Z',W,K,12);
   at(0,-202*pop(t,show),1,0,()=>{rect(-339,-185,678,416,W,K,10);type('実験',0,-72,120,R,null)});
   path('M-399 -215 L0 35 L399 -215 L399 252 L-399 252Z',W,K,11);oval(0,38,54,54,R,K,7)
  })
 }
});
