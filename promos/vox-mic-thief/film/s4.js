scenes.push((C,{kw,fx,hit})=>{
 const {K,W,R,P,L,G,tone,step,pop,at,rect,heart,coin,oval,label,type,line,path}=C;
 const left=hit(kw('雑学'),'block'),right=hit(kw('自分'),'heart_pop'),choose=hit(kw('選んで'),'button_press'),pay=hit(kw('報酬'),'coin_catch');
 C.card=(x,y,self,s,r,t,active=true)=>{
  if(s<=.01)return;
  at(x,y,s,r,()=>{
   rect(-196,-259,419,557,K,null,0,22);rect(-210,-275,420,556,L,K,11,22);
   rect(-182,-244,364,327,active?self?P:G:G);rect(-182,-244,364,327,tone);
   if(self)heart(0,-68,1.68+.09*Math.sin(6*t),.08*Math.sin(t*4));
   else at(0,-62,1,.08*Math.sin(t*4),()=>{
    path('M-146 -99 L-146 80 Q-57 64 0 113 Q63 65 146 80 L146 -99 Q70 -124 0 -69 Q-55 -122 -146 -99Z',W,K,10);
    line(0,-70,0,103);for(let d of [-1,1])for(let i=0;i<4;i++)line(d*32,-37+i*29,d*114,-56+i*29,K,7)
   });
   type(self?'自分の好み':'雑学',0,168,self?61:78,self&&active?R:K,null);
  })
 };
 C.table=t=>{rect(-160,-50,1500,2160,G);rect(-160,-50,1500,2160,tone);
  path('M-140 426 L1270 297 L1280 1450 L-130 1690Z',W,K,10);
  }
 return (t,p)=>{
  C.table(t);
  for(let d of [-1,1]){
   const a=d===1?right:left,b=step(t,choose);
   C.card(537+d*232,975+15*Math.sin(3*t+d)-62*b,d===1,pop(t,a)*(.97+.04*Math.sin(4*t+d)),d*.045,t);
   coin(538+d*230,1291,1.02*pop(t,pay),Math.sin(t*9)*.24)
  }
  if(t<left)at(520,947+50*Math.sin(9*t),1+.26*Math.sin(7*t),.24*Math.cos(9*t),()=>type('？',0,0,247,K,W))
 }
});
