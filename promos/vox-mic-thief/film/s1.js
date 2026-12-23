scenes.push((C,{S,A,Z,kw,fx,hit})=>{
 const {K,W,R,P,G,tone,mix,step,pop,at,rect,burst,actor,heart,mic,panel,hammer,label,type,line,path}=C;
 const heartBreak=hit(kw('振られて'),'crack',.55),enter=hit(kw('わかる'),'swish'),take=hit(kw('俺'),'tug'),stop=hit(kw('はい'),'gavel',1.6);
 fx(kw('昨日'),'heartbeat');fx(take+.125,'boing');fx(stop+.25,'block');
 C.opening=(t)=>{
  const a=step(t,enter-.125,.26),b=step(t,take-.125,.25),c=step(t,stop-.125,.14);
  rect(-180,-80,1500,2240,W);rect(-180,-80,1500,2240,tone);
  const x=mix(550,810,a);
  panel('M-40 70 L1150 20 L1150 1590 L-40 1780Z',W,()=>{
   burst(x,953,560,t,'#b4a8a5');
   actor('girl',x,935,1.78-.44*a+.06*Math.sin(t*2),-.08+.16*a,t,a>.3?'shock':'sad',-1);
   const v=step(t,heartBreak);
   at(210+25*Math.sin(t*4),691+60*v,1.32+.15*Math.sin(t*7),-.2,()=>{
    heart(0,0,1);if(v)path('M0 -43 L-16 -5 L12 3 L-6 24 L3 70',null,W,v*10)
   });
  });
  if(a>0)at(-730*(1-a),0,1,0,()=>{
   panel('M-150 472 L619 373 L438 1640 L-150 1720Z',R,()=>{
    burst(280,873,450,t,W);actor('friend',247,941,1.29+.15*b,.18,t,c?'shock':'joy',1)
   });label(b>.5?'俺':'わかる',256,632,73,a,-.13)
  });
  mic(mix(362,413,b),1170-65*b+13*Math.sin(t*6),1.18+.12*Math.sin(t*3),mix(.32,-.42,b));
  if(c>0)at(0,-770*(1-c),1,0,()=>{
   path('M-40 1050 L1140 890 L1150 1360 L-50 1540Z',K,W,10);
   hammer(650,1130,1.3,-.36);type('ドン',316,1230,149,R,W,14,'Reggae One')
  })
 };
 return t=>C.opening(t)
});
