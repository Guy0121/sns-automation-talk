scenes.push((C,{A,Z,kw,fx,hit})=>{
 const {K,W,R,G,step,pop,at,rect,coin,label,type,kick,oval}=C;
 const a=hit(kw('四'),'block',.6),b=hit(kw('三'),'block',.6),u=hit(kw('あなた'),'question_ping'),f=hit(kw('どっち'),'freeze_hit');
 for(let j=0;j<4;j++)fx(a+j*.125,'price_tick',.5,j*2);
 for(let j=0;j<3;j++)fx(b+j*.125,'price_tick',.5,6-j);
 C.choice=(t,d,n,begin,z,marked=false,active=true)=>{
  const x=531+d*231;
  C.card(x,836+8*Math.sin(t*5+d),d>0,.8*z,.04*d,t,active);
  const k=pop(t,begin,.18);
  if(t>=begin)at(x,1195,k*z,.035*Math.sin(t*3),()=>{
   for(let i=0;i<n;i++)coin((i-(n-1)/2)*78,-28,.53*pop(t,begin+.125*i,.14),.09*Math.sin(t*5+i))
   label(n+'セント',0,98,64,1,0,d>0&&active?R:K);
   if(marked)oval(0,-178,220,396,null,R,14)
  })
 };
 return t=>{
  C.table(t);
  for(let d of [-1,1])C.choice(t,d,d>0?3:4,d>0?b:a,1+.075*kick(t,d>0?b:a,.27),false,t<f);
  if(t>=u)label('？',535,1000,74,pop(t,u),.13*Math.sin(6*t),t<f?R:K)
 }
});
