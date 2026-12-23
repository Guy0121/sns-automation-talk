// Ink, spot colour and a two-size screentone. Coordinates are in the 1080 x 1920 page.
window.scenes=[];
function comic(S){
 const g=document.querySelector('canvas').getContext('2d',{alpha:false});
 g.lineCap=g.lineJoin='round';
 const K='#191723', W='#fff9ec', R='#f32743', G='#ded7cb', L='#fffefa', P='#ffc2bd';
 const {sin,cos,PI,abs}=Math,cl=x=>Math.max(0,Math.min(1,x)),mix=(a,b,u)=>a+(b-a)*u,
  step=(t,a,d=.28)=>{let u=cl((t-a)/d);return u*u*(3-2*u)},
  pop=(t,a,d=.32)=>{let u=cl((t-a)/d)-1;return 1+2.5*u**3+1.5*u**2},
  kick=(t,a,d=.14)=>t<a?0:Math.exp((a-t)/d);
 function at(x,y,s,r,f){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);f();g.restore()}
 function paint(c,b,w,p){if(c){g.fillStyle=c;p?g.fill(p):g.fill()}if(b&&w){g.lineWidth=w;g.strokeStyle=b;p?g.stroke(p):g.stroke()}}
 function path(d,c=K,b=null,w=6){paint(c,b,w,new Path2D(d))}
 function oval(x,y,a,h,c=K,b=null,l=6){g.beginPath();g.ellipse(x,y,a,h,0,0,PI*2);paint(c,b,l)}
 function rect(x,y,w,h,c=K,b=null,l=6,r=0){g.beginPath();g.roundRect(x,y,w,h,r);paint(c,b,l)}
 function line(x,y,X,Y,c=K,w=7){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);paint(null,c,w)}
 function type(txt,x,y,size,c=K,b=W,l=11,font='Dela Gothic One'){
  g.font='400 '+size+'px "'+font+'"';g.textAlign='center';g.textBaseline='middle';g.lineWidth=l;g.strokeStyle=b||K;
  if(b)g.strokeText(txt,x,y);g.fillStyle=c;g.fillText(txt,x,y);
 }
 function label(txt,x,y,size,s=1,r=0,c=K,fg=W){
  if(s<=.01)return;at(x,y,s,r,()=>{let w=size*(txt.length+.62);rect(7-w/2,-size*.56,w,1.45*size,K);rect(-w/2,-size*.7,w,1.45*size,c,K,6);type(txt,0,-2,size,fg,null)})
 }
 const pattern=document.createElement('canvas');pattern.width=pattern.height=20;
 const ctx=pattern.getContext('2d');ctx.fillStyle='#25223542';for(const x of [5,15]){ctx.beginPath();ctx.arc(x,x,2.9,0,2*PI);ctx.fill()}
 const tone=g.createPattern(pattern,'repeat');
 const rand=S.rng(724),rays=Array.from({length:70},(_,i)=>[i*PI/35+rand()*.065,rand()*.35+.69,rand()*17+3]);
 function burst(x,y,r,t,c=K,n=70){
  at(x,y,1,.04*sin(t*3),()=>{for(let [a,h,l] of rays.slice(0,n)){
   let u=cos(a),v=sin(a),k=r*h*(1+.075*sin(t*10+a*5));
   g.beginPath();g.moveTo(k*u,k*v);g.lineTo(1460*u+l*v*2,1460*v-l*u*2);g.lineTo(1460*u-l*v,1460*v+l*u);paint(c)
  }})
 }
 function panel(d,c,f){let p=new Path2D(d);g.save();g.clip(p);rect(-200,-200,1550,2350,c);f();g.restore();paint(null,K,13,p)}
 function star(x,y,s,r=0,c=R){at(x,y,s,r,()=>path('M0 -60 Q5 -4 43 0 Q4 5 0 60 Q-4 5 -43 0 Q-4 -6 0 -60',c,K,4))}
 function heart(x,y,s,r=0){at(x,y,s,r,()=>{path('M0 70 C-150 -29 -34 -100 0 -35 C41 -106 145 -26 0 70Z',R,K,7);path('M-47 -19 Q-40 -40 -26 -32',null,W,8)})}
 function coin(x,y,s,r=0){
  at(x,y,s,r,()=>{oval(6,11,86,86,K);oval(0,0,86,86,W,K,8);oval(0,0,68,68,G,K,4);oval(0,0,66,66,tone);type('¢',0,-7,96,K,W,4);line(-53,-53,-37,-65,L,6)})
 }
 function mic(x,y,s,r,hand=true){
  at(x,y,s,r,()=>{
   if(hand)path('M0 328 C-15 500 296 421 263 660 S-186 682 0 1160',null,K,25);
   if(hand)path('M0 328 C-15 500 296 421 263 660 S-186 682 0 1160',null,R,12);
   rect(-23,292,46,62,K);path('M-50 36 L-31 317 L30 317 L49 36Z',R,K,9);
   line(-29,80,-17,290,P,8);rect(-12,109,26,50,K,null,0,9);oval(1,122,7,7,L);
   oval(0,0,94,95,R,K,9);oval(0,0,88,88,tone);path('M-69 -25 Q-54 -71 -17 -71',null,W,10);
   rect(-98,-2,196,22,K,null,0,10);line(-79,6,60,6,P,4);rect(-52,69,104,24,K,null,0,8);
   if(hand){
    path('M-28 167 Q-103 145 -117 235 L-396 381 L-310 531 L-55 306 Q7 307 34 258Z',W,K,9);
    path('M-144 230 L-301 303 L-427 520 L-294 546 L-86 338Z',K);
    for(let i=0;i<4;i++)rect(-45+i*4,157+i*34,102-i*6,39,W,K,6,18);
    path('M-99 220 Q-74 123 -17 150 L29 170 Q32 209 -36 197 L-42 229',W,K,7)
   }
  })
 }
 function hammer(x,y,s,r){at(x,y,s,r,()=>{
  rect(-6,-22,447,46,G,K,10,20);rect(335,-29,144,60,R,K,9,20);rect(-95,-97,190,194,K,K,8,16);
  rect(-96,-43,192,86,R,K,6);rect(-75,-42,29,84,P);
  for(let a of [-132,83])rect(-123,a,246,50,W,K,10,12);
  line(-91,-106,-4,-106,G,11)
 })}
 function actor(role,x,y,s,r,t,expression='talk',look=0){
  const judge=role==='judge',girl=role==='girl',sad=expression==='sad',shock=expression==='shock',joy=expression==='joy',still=expression==='still';
  const open=still?0:abs(sin(t*12)),blink=sin(t*3.1)>.993;
  at(x,y+sin(t*5)*7,s,r+.027*sin(t*4),()=>{
   if(girl)path('M-184 172 Q-244 -194 -15 -189 Q247 -194 184 163 Q118 199 48 171 L-124 190Z',K,K,8);
   path('M-220 467 L-203 268 Q-187 169 -60 154 L53 154 Q191 163 201 264 L234 467Z',judge?K:girl?R:W,K,10);
   if(!judge&&!girl)for(let j=0;j<4;j++)rect(-197,245+j*52,393,23,K);
   if(girl){path('M-44 157 L-114 193 L-39 254 L0 203 L44 257 L108 185 L45 149Z',W,K,7);oval(0,257,12,12,W,K)}
   if(judge){path('M-89 152 L-40 330 L0 304 L40 333 L91 142Z',W,K,7);path('M0 177 L-12 296 M-46 194 L-30 271 M40 194 L28 290',null,G,8);oval(135,257,29,29,R,W,5);star(135,257,.34,0,W)}
   for(let i of [-1,1])oval(i*149,41,32,43,W,K,8);
   path('M-150 -50 Q-130 -158 0 -153 Q160 -150 149 -16 L140 66 Q130 144 0 171 Q-125 151 -137 80Z',W,K,9);
   if(girl){
    path('M-170 31 Q-198 -155 -19 -164 Q143 -177 167 -20 L144 42 Q96 -3 52 -94 L59 -31 Q-4 -24 -96 -55 L-132 40Z',K);
    path('M-124 -79 Q-88 -134 -18 -136 M-112 -67 L-94 -83',null,G,7);heart(128,-113,.68,.4)
   }else if(judge){
    for(let i=-2;i<=2;i++)oval(67*i,-135+10*i*i,57,62,G,K,8);
    for(let d of [-1,1])for(let i=0;i<3;i++){oval(d*163,-74+52*i,36,35,W,K,7);oval(d*166,-77+52*i,15,14,G,K,5)}
    path('M-100 -96 Q0 -133 98 -96 M-62 -82 Q0 -101 51 -82',null,K,4)
   }else{
    path('M-146 30 L-202 -69 L-151 -72 L-185 -154 L-111 -132 L-131 -208 L-18 -152 L29 -220 L48 -166 L158 -197 L131 -132 L194 -142 L151 9 L118 -68 L71 -40 L75 -81 L-36 -37 L-28 -77 L-120 -48Z',K,K,8);
    path('M-133 -116 L-75 -97 L-87 -131 L-32 -109',null,W,7)
   }
   for(let d of [-1,1]){
    at(d*65,18,1,0,()=>{
     if(judge)oval(0,0,57,53,L,K,9);
     if(joy||blink)path('M-29 11 Q0 -31 29 11',null,K,10);
     else{
      if(shock)oval(0,0,37,40,L,K,6);
      oval(look*11,0,shock?8:14,shock?11:23,K);
      if(!shock)oval(look*11-3,-10,5,6,L)
     }
     line(-d*33,judge?-53:sad?-49:-34,d*30,judge?-76:sad?-29:-49,K,judge?15:10);
     if(!judge)for(let j=0;j<3;j++)line(d*25+j*10,43,d*19+j*10,56,R,5);
     if(sad)path('M-18 16 L-18 74 Q-15 94 -3 79 L-2 23Z',L,K,4)
    })
   }
   if(judge){line(-10,10,10,10);path('M-4 53 Q-88 34 -104 90 Q-26 102 0 78 Q40 100 101 89 Q70 36 5 53Z',K);oval(0,40,26,19,W,K,6)}
   else path('M0 30 L-9 49 L4 49',null,K,5);
   const my=judge?115:99;
   if(still)line(-25,my,26,my,K,8);
   else {oval(0,my,shock?19:joy?54:33,7+open*(joy?34:23),K,K,6);if(open>.46)oval(0,my+open*12,shock?9:19,open*7,R)}
   if(shock)at(145,-44+39*abs(sin(t*5)),1,0,()=>path('M0 -25 Q-39 27 1 34 Q33 30 0 -25Z',W,K,5))
  })
 }
 return {g,K,W,R,G,L,P,tone,cl,mix,step,pop,kick,at,path,oval,rect,line,type,label,burst,panel,star,heart,coin,mic,hammer,actor}
}
