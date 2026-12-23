scenes.push((C,{A,Z,kw,fx,hit})=>{
 const {K,W,R,G,L,tone,step,pop,at,rect,burst,actor,mic,hammer,label,type,line,path}=C;
 const mine=hit(kw('俺'),'block',.6),fast=hit(kw('早すぎ'),'gavel'),stamp=hit(kw('現行犯'),'stamp'),grab=hit(kw('マイク'),'lift'),seal=hit(kw('押収'),'lock_click');
 fx(kw('盗んだ'),'swish');
 C.court=(t,x,y,s,mood)=>{
  rect(-200,-100,1500,2200,G);
  for(let k=-1;k<6;k++){rect(247*k-35,0,155,1700,W,K,8);rect(247*k-20,0,55,1700,tone)}
  actor('judge',x,y,s,.025*Math.sin(t*2),t,mood);
  rect(-200,1260,1500,750,K);rect(-100,1278,1400,27,R);rect(-100,1322,1400,6,W);
  label('裁判長',567,1378,44,1,0,W,K)
 };
 return (t,p)=>{
  const j=step(t,grab-.18),s=pop(t,stamp);
  C.court(t,564+38*Math.sin(1.3*p)+250*j,905+30*Math.cos(3*p),1.63-.44*j+.04*p,j?'still':'talk');
  if(t<stamp){
   label('わかる',246,621,62,1-step(t,fast),-.07);label('俺',829,624,83,pop(t,mine)*(1-step(t,fast)),.1,R);
   hammer(163,1148,.8,-1.56+.56*step(t,fast-.13,.14));
  }else if(t<grab)label('現行犯',535,1135,149,s,-.16,R);
  if(j>0)at(318,931,j,-.12+.04*Math.sin(8*t),()=>{
   rect(-213,-349,426,755,L,K,12,25);rect(-195,-322,390,67,G,K,6);type('証拠品',0,-289,46,K,null);
   mic(21,-97,.97,.1,false);label('押収',0,221,96,pop(t,seal),-.2,R)
  })
 }
});
