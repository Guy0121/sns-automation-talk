scenes.push((C,{A,Z,kw,fx,hit})=>{
 const {K,W,R,P,G,tone,step,kick,pop,at,rect,burst,coin,mic,label,type,star,oval,path}=C;
 const drop=hit(kw('十七'),'impact_boom',1.8),gift=hit(kw('話す'),'bloom'),prize=hit(kw('ご褒美'),'sparkle');
 fx(drop+.125,'stamp');fx(drop+.375,'confetti_pop');fx(gift+.125,'lift');
 const sparkles=Array.from({length:10},(_,i)=>{let a=gift+i*.125;fx(a,'lamp_tick',.23,i);return a});
 return (t,p)=>{
  const r=step(t,drop,.22),s=pop(t,gift,.45);
  rect(-200,-80,1480,2200,t<drop?W:R);burst(540,971,t<drop?590:460,t,t<drop?G:W);
  if(t<drop)coin(536+47*Math.cos(t*4),831+61*Math.sin(t*5),1.94+.09*Math.sin(t*6),.21*Math.cos(t*3));
  if(t>=drop)at(533,915-188*s,(pop(t,drop,.26)-.44*s)*(1+.029*Math.sin(t*6)),-.09,()=>{
   type('17％',12,17,262,K,K,35);type('17％',0,0,262,W,K,24);
   label('実験の平均',0,-197,53,1,.04,K)
  });
  if(t<gift+.4)at(532,1217+990*step(t,gift),1+.03*Math.sin(t*4),0,()=>{
   if(t<drop)label('満額',-297,-102,45);
   rect(-414,-50,828,110,K,K,8);
   rect(-414,-50,687.24,110,G,K,8);
   rect(273.24,-50+111*r,140.76,110,R,K,8);
   if(r>0)type('−',343,111,58,W,null);
  });
  if(s>0)at(540,1105,s,.11*Math.sin(t*5),()=>{
   path('M-116 40 L-184 311 L-69 272 L-20 350 L0 139 L51 331 L119 284 L191 310 L114 38Z',K,W,7);
   oval(0,0,224,224,W,K,14);oval(0,0,194,194,G,K,7);
   mic(11,-85,.78,.17,false);
   sparkles.forEach((a,i)=>{let angle=2*Math.PI*i/10+t*.45;star(321*Math.sin(angle),294*Math.cos(angle),pop(t,a)*(.55+.4*Math.sin(8*t+i)),angle,W)});
  })
 }
});
