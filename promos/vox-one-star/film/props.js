// Art for the hotel and the object-on-hand photo booth.
WORLD.extend((W,S)=>{
 const {P,TAU,E,seg,hop,lp,hex:H}=W;
 const ink='#30223F', gold='#FFD34C', pink='#FF4567', milk='#FFF7E8', blue='#3452A3';
 function path(g,d,c,l=0,edge=ink) {
   const p=new Path2D(d);g.fillStyle=c;g.fill(p);
   if(l){g.strokeStyle=edge;g.lineWidth=l;g.stroke(p)}
 }
 function dot(g,x,y,r,c,ry=r){
   g.beginPath();g.ellipse(x,y,r,ry,0,0,TAU);g.fillStyle=c;g.fill()
 }
 function box(g,x,y,w,h,r,c){
   g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
 }
 function metal(g,shine){
   g.save();g.rotate(-.64);
   const key='M -11 -11 A 32 32 0 1 1 11 -11 L 11 41 L 33 41 L 33 57 L 22 57 L 22 67 L 34 67 L 34 82 L -11 82Z';
   g.translate(0,7);path(g,key,'#BB610C',9);g.translate(0,-7);
   path(g,key,gold,6);dot(g,0,-41,17,ink);dot(g,0,-41,12,'#FFBB81');
   box(g,-6,-8,6,77,3,'#FFF7A7');
   path(g,'M-25 -45 Q-23 -67 2 -66 L3 -61 Q-16 -60 -19 -43Z','#FFF9D6');
   W.draw.sparkle(g,24,-54,12+9*shine,.95,'255,255,240');g.restore()
 }
 function cup(g){
   dot(g,47,-5,33,ink);dot(g,47,-5,28,'#55DEED');dot(g,47,-5,14,ink);dot(g,47,-5,9,'#FFE1BD');
   path(g,'M-49 -33 L-43 22 Q-40 51 0 50 Q41 51 44 24 L49 -33Z','#42C6EC',6);
   dot(g,0,-33,52,ink,19);dot(g,0,-33,46,'#D1F9FF',14);dot(g,0,-30,40,'#7A3850',10);
   box(g,-35,-7,9,32,5,'#B7F5FF');W.draw.star(g,5,10,17,0,milk)
 }
 function clock(g,t){
   dot(g,-37,-39,19,ink);dot(g,37,-39,19,ink);dot(g,0,0,54,ink);dot(g,0,0,49,pink);dot(g,0,0,39,milk);
   for(let j=0;j<12;j++) dot(g,32*Math.sin(j*TAU/12),32*Math.cos(j*TAU/12),2,ink);
   box(g,-3,-23,6,26,3,ink);g.save();g.rotate(t*4);box(g,-3,-3,31,6,3,ink);g.restore()
 }
 function thing(g,kind,t){
   if(kind==='key')metal(g,.5+.5*Math.sin(8*t));
   if(kind==='cup')cup(g);
   if(kind==='clock')clock(g,t);
   if(kind==='heart')path(g,'M0 53 C-122 -30 -26 -69 0 -31 C28 -72 120 -30 0 53Z',pink,7);
   if(kind==='?'){dot(g,0,0,65,ink);dot(g,0,0,58,blue);g.font='900 88px sans-serif';g.fillStyle=milk;g.textAlign='center';g.fillText('?',0,32)}
 }
 function palm(g,dirty,kind,t){
   // Rounded silhouette, thumb on viewer left. Stain is a chocolate-coloured symbol.
   path(g,'M-55 106 Q-97 72 -109 12 L-136 -35 C-151 -66 -117 -78 -97 -55 L-80 -30 L-90 -112 C-94 -145 -55 -150 -50 -117 L-42 -63 L-44 -151 C-43 -185 -1 -185 0 -151 L3 -69 L10 -137 C13 -167 52 -165 52 -134 L48 -54 L62 -103 C71 -131 107 -120 101 -89 L91 24 Q86 77 50 105 L49 142 L-55 142Z','#FFD0A2',7);
   path(g,'M-78 -32 Q-51 -28 -47 15 Q-54 -8 -79 -21Z','#C37561');
   path(g,'M-52 102 Q53 114 85 25 Q80 75 47 103 L47 121 L-51 119Z','#F3A77D');
   for(const [x,y] of [[-72,-123],[-26,-159],[30,-144],[81,-108]])dot(g,x,y,6,'#FFF4D1',10);
   if(dirty){
    g.save();g.scale(dirty,dirty);
    path(g,'M-85 -85 Q-68 -103 -53 -88 Q-30 -63 -9 -93 Q12 -110 31 -79 Q38 -48 13 -38 C-35 -23 -4 30 -55 28 Q-90 25 -80 -18 Q-63 -41 -85 -63Z','#75402C',4,'#53253B');
    path(g,'M18 31 C38 21 29 -15 59 -19 Q99 -20 78 15 Q66 30 65 51 C61 91 -20 88 -3 55Z','#854329',4,'#53253B');
    for(const [x,y,r] of [[69,-45,11],[-29,68,10],[-96,-18,7],[-22,-118,9],[24,11,7]])dot(g,x,y,r,'#673324');
    dot(g,-69,-79,8,'#D59764',4);dot(g,57,-8,7,'#D59764',4);g.restore()
   }
   box(g,-69,103,134,61,15,ink);box(g,-63,109,122,48,11,milk);
   box(g,-76,137,147,50,9,ink);box(g,-70,143,135,38,7,blue);dot(g,36,161,11,gold);
   g.save();g.translate(-5,-3);g.rotate(.07*Math.sin(5*t));thing(g,kind,t);g.restore()
 }
 function jar(g,n){
   box(g,-83,-80,166,195,33,ink);box(g,-76,-73,152,180,28,n?'#D58740':'#6D3326');
   box(g,-82,-109,164,53,12,ink);box(g,-76,-103,152,41,9,n?pink:blue);
   for(let i=-67;i<74;i+=13)box(g,i,-98,4,31,2,'#FFFFFF67');
   box(g,-75,-36,150,103,10,milk);
   if(n){for(let k of [-1,1]){dot(g,k*14,13+k*16,25,'#B36C36');dot(g,k*14,13+k*16,20,'#FFC463');dot(g,k*14-7,8+k*16,5,milk)}}
   else {g.save();g.rotate(.24);for(let j=0;j<6;j++){let x=(j%2)*30-29,y=Math.floor(j/2)*27-28;box(g,x,y,28,25,4,'#733A2C');box(g,x+4,y+4,20,14,3,'#A85935')}g.restore()}
   box(g,-65,-53,10,122,4,'#FFFFFF63')
 }
 W.booth=(n,cam={})=>{
   const w=W.win(n),{A,Z,i,isl}=w, I=W.ISL[isl],B=W.beats;
   const pt=(u,h,v=0)=>W.loc(isl,u,v,h);
   const Q=(word,dt=0)=>S.q(S.kw(i,word)+dt,4);
   const tick=(t,name='glance',gain=.33,pitch=0)=>S.sfx(name,t,{gain,pitch});
   const end=w.last?S.D-1.25:Z-.06;
   if(n===1)W.cam.orbit(0,end,3.3);
   else B.whip(A,isl,{d:12,h:1.9,pitch:15,dyaw:-14,rate:6,until:end,gain:.52,...cam});
   const pop=(t,a,b)=>E.outBack(seg(t,a,a+.26),1.75)*(1-E.inQuad(seg(t,b-.18,b)));
   // Every object is attached to a world point. Card art stays facing the lens.
   function art(a,b,at,size,fn,rot=0){
    const pos=t=>typeof at==='function'?at(t):at;
    W.add({a,b,isl,at:pos,draw(g,t){
      const p=P(...pos(t)),k=pop(t,a,b)*p[3]*size/200;if(k<=.004||p[2]<1)return;
      g.save();g.translate(p[0],p[1]);g.scale(k,k);g.rotate(typeof rot==='function'?rot(t):rot);
      g.lineJoin='round';g.lineCap='round';fn(g,t);g.restore()
    }})
   }
   function tag(txt,t,b,x,y,style='pill',size=58,col='#362553'){
     B.say(txt,{a:t,b,at:pt(x,y,.2),style,size,col,rot:style==='stamp'?-8:0})
   }
   function podium(x,r,col,t0,v=0){
    let at=pt(x,0,v);
    W.add({isl,a:t0,b:Z+.6,at,ground:g=>W.shadow(g,...at,r*1.12,.24),draw(g,t){
      const k=pop(t,t0,Z+.65);if(k<.01)return;
      W.draw.cyl(g,at,{r,h:.52*k,col:H(col),n:32});
      W.draw.cyl(g,pt(x,.5*k,v),{r:r*1.02,h:.115*k,col:W.PAL.cream,n:32})
    }});
    tick(t0,'block',.42)
   }
   // Sequential sparkles tracing the subject, each struck by its own quiet tuned click.
   function trail(t0,n,x,y,rx,ry,step=.125,phase=0,kind='glance'){
     for(let j=0;j<n;j++){
       const a=S.q(t0+j*step,4),theta=phase+TAU*j/n;
       if(a>end-.1)continue;
       const at=pt(x+rx*Math.sin(theta),y+ry*Math.cos(theta),.55);
       tick(a,kind,.24,2*(j%6)-4);
       W.add({isl,a,b:a+.32,at,draw(g,t){
        const p=P(...at),u=seg(t,a,a+.32); if(p[2]<1)return;
        W.draw.star(g,p[0],p[1]-30*u,(.115+.05*(j%2))*p[3]*Math.sin(Math.PI*u),u*1.8,j%2?'#FFF9CF':gold,'#BC653F',2)
       }})
     }
   }

const staff={
     a:{body:'#9167D4',hair:'#402E31',style:1}, b:{body:'#FA823C',hair:'#41264E',style:2},
     rookie:{body:'#F53957',hair:'#40233F',sprout:true,style:1},
     guest:{body:'#019B88',hair:'#282843',style:1},
     boss:{body:'#2D4785',hair:'#61464D',style:1,glasses:true,coat:true}
   };
   function actor(role,x,v,s,a,b,act){
     const look=staff[role],peg=W.peg({...look,s,body:H(look.body),hair:H(look.hair),skin:H('#FFE1C7')});
     W.person(peg,t=>{
       const [px,y,pz]=pt(x,0,v),k=pop(t,a,b);
       if(k<=.015)return null;
       let st={x:px,z:pz,s:s*k,y:y+.028*Math.sin(lp(t,1.1)),yaw:I.yaw*Math.PI/180+.04*Math.sin(lp(t,.6)),
         eyes:'dot',mouth:'smile',floorY:y};
       if(act)act(st,t);
       return st
     },{isl,a,b})
   }
   function label(g,x,y,text,size,color){
     g.font='900 '+size+'px "Zen Maru Gothic",sans-serif';g.fillStyle=color;
     g.textAlign='center';g.textBaseline='middle';g.fillText(text,x,y)
   }
   function photo(x,y,a,b,dirty,kind,size=1.7){
     art(a,b,t=>pt(x,y+.06*Math.sin(3*t)),size,(g,t)=>{
       box(g,-98,-134,196,268,15,ink);box(g,-92,-128,184,256,10,milk);
       box(g,-84,-120,168,223,6,dirty?'#FFD4D2':'#B6F9EB');
       g.scale(.59,.59);palm(g,dirty?1:0,kind,t)
     },t=>.055*Math.sin(t*3+x));
     tick(a,'card_flip_tick',.49)
   }
   // Brass trim and service bell, seen first from the guest's side.
   function desk(a,b,ring){
     W.add({isl,a,b,at:pt(0,.5,1.1),draw(g,t){
       const block=(y,h,w,d,col)=>W.draw.box(g,pt(0,y,1.15),{sx:w,sy:h,sz:d,col:H(col),yaw:I.yaw});
       block(0,.94,5.8,.78,'#342458');block(.12,.045,5.84,.82,'#FFD161');
       block(.8,.075,5.85,.8,'#E89A46');block(.91,.13,6,.99,'#A64239');block(1.04,.07,6,1,'#FFCA5B');
       const s=W.hop(t-ring,.22,.085);
       for(let [h,r,c] of [[1.11,.31,ink],[1.2,.27,'#EAA022'],[1.29,.23,'#FFBF35'],[1.36,.18,'#FFDF79'],[1.43,.056,ink],[1.50-s,.12,pink]]){
         W.draw.cyl(g,pt(-1.78,h,1.24),{r,h:.09,col:H(c)})
       }
     }});
     tick(ring,'desk_bell',.49)
   }
   return {...w,B,pt,Q,tick,art,tag,podium,trail,palm,jar,thing,box,dot,ink,gold,milk,pink,blue,end,I,actor,label,photo,desk}
 }
});
