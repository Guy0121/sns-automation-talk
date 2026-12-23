scenes.push((C,{S,A,Z,kw,fx,hit})=>{
 const {K,W,R,G,step,pop,at,rect,burst,heart,mic,hammer,label,type,line,path}=C;
 const bang=hit(kw('閉廷'),'gavel'),reach=hit(kw('ちなみに'),'swish'),mine=hit(kw('私が'),'tug'),caught=hit(kw('裁判長'),'all_stop'),pull=hit(kw('マイク'),'pull_back');
 fx(mine+.125,'boing');fx(caught+.25,'glance');fx(pull+.25,'zip_line');fx(S.q(Z-1.375),'card_flip_tick');
 return (t,p)=>{
  const m=step(t,reach-.125,.33),n=step(t,pull,.4),finish=step(t,Z-1.55,1.27);
  C.court(t,525+114*m,921,1.47+.17*m,t<caught?(m?'joy':'talk'):'shock');
  hammer(173-700*m,1145,.81,-1.51+.6*step(t,bang-.15,.15));
  if(m>0)mic(174+254*m-875*n,1790-691*m+12*Math.sin(t*7),1.14,.44+.09*Math.cos(t*6));
  if(t>=mine&&t<caught)heart(257,706,1.17*pop(t,mine),-.2);
  if(t>=caught)label('！',246,697,118,pop(t,caught),-.17,R);
  if(finish>0)at(1080*(1-finish),0,1,0,()=>{
   C.g.beginPath();C.g.rect(0,0,1080,1920);C.g.clip();C.opening(t-Z);
   if(finish<1)rect(0,0,52*(1-finish),1920,K)
  })
 }
});
