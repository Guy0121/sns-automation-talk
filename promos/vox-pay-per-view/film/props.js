// Photo shop props on the shared E world.
WORLD.extend((W,S)=>{
 const {P,TAU,E,seg,hop,lp,hex:H}=W;
 const ink='#30223F', gold='#FFC849', pink='#F54477', milk='#FFF5D9', blue='#484A9B';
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

 function face(g, type, blink=0, smile=true) {
   const fur=type==='seller'?'#723D69':type==='low'?'#92725C':'#8C4B39';
   const skin=type==='seller'?'#FFBF8C':'#FFD0A4';
   dot(g,-65,-9,30,ink);dot(g,65,-9,30,ink);
   dot(g,-65,-9,24,fur);dot(g,65,-9,24,fur);
   dot(g,-68,-8,12,'#E08589');dot(g,68,-8,12,'#E08589');
   dot(g,0,-10,72,ink,77);dot(g,0,-12,67,fur,72);
   dot(g,-24,-20,30,skin,41);dot(g,24,-20,30,skin,41);
   dot(g,0,20,53,skin,42);dot(g,-37,18,9,'#EAA292',5);dot(g,37,18,9,'#EAA292',5);
   for(let x of [-23,23]) {
     dot(g,x,-19,5.7,ink,Math.max(1.4,9*(1-blink)));
     if(blink<.25)dot(g,x+1,-22,1.9,'#FFF');
   }
   dot(g,0,2,13,'#8C4C55',7);
   if(smile)path(g,'M-17 23 Q0 37 17 23 Q15 45 0 45 Q-15 45 -17 23Z',ink);
   else box(g,-14,30,28,3,2,ink);
   if(type==='crown') {
     path(g,'M-47 -64 L-53 -113 L-25 -99 L0 -126 L25 -99 L53 -113 L47 -64Z',gold,5);
     for(let x of [-28,0,28])dot(g,x,-79,5,milk);
   }
   if(type==='seller') {
     path(g,'M-59 -68 Q-74 -120 4 -112 Q45 -108 57 -76 Q74 -74 75 -63 Q37 -53 -59 -68Z','#16A88E',5);
     dot(g,-23,-88,9,gold);
   }
 }
 function peach(g) {
   g.save();g.rotate(-.18);
   path(g,'M-4 75 C-119 37 -114 -80 -41 -63 Q-12 -60 0 -44 Q54 -86 86 -33 Q114 26 -4 75Z','#FF967A',6);
   path(g,'M-58 37 Q-98 -37 -62 -52 Q-81 7 -32 57Z','#FFC294');
   path(g,'M4 -41 Q-16 14 -5 44','#EC7C76',4,'#D45261');
   path(g,'M0 -46 Q-1 -94 64 -97 Q43 -48 0 -46Z','#37B99B',5);
   g.restore();
 }
 function photoArt(g,type) {
   const bg={peach:'#FDDCA3',crown:'#C8BAF9',low:'#B7E8DD',back:'#4D458C'};
   box(g,-106,-131,212,262,18,ink);box(g,-101,-125,202,250,14,milk);
   box(g,-88,-110,176,179,12,bg[type]);
   for(let j=0;j<3;j++)box(g,-78,-100+j*42,155,2,1,'#FFFFFF39');
   g.save();g.translate(0,-18);g.scale(.78,.78);
   if(type==='peach')peach(g);
   else if(type==='back') { W.draw.star(g,0,0,56,0,gold);dot(g,0,0,9,milk); }
   else face(g,type,0,type==='crown');
   g.restore();
   box(g,-45,89,90,5,3,'#D0AF98');box(g,-25,101,50,4,2,'#E6BEAC');
 }
 function glassArt(g,fill,wave=0) {
   const top=-102, bottom=101, y=bottom-190*W.clamp(fill,0,1);
   const mask=new Path2D('M-88 -101 L-65 83 Q-61 103 0 105 Q61 103 65 83 L88 -101Z');
   g.save();g.clip(mask);
   box(g,-90,top,180,225,0,'#C5FCF8');
   path(g,`M-90 ${y} Q-37 ${y-14*wave} 0 ${y} T90 ${y} L90 115 L-90 115Z`,'#F79B32');
   box(g,-87,y+14,182,99,0,'#F38031');
   for(let j=0;j<5;j++)dot(g,-43+j*19,95-(j*21)%Math.max(12,100-y),3+(j%2),'#FFDE66');
   path(g,'M-67 -92 L-51 75 Q-47 84 -40 76 L-48 -92Z','#FFFFFF95');
   g.restore();g.strokeStyle=ink;g.lineWidth=5;g.stroke(mask);
   dot(g,0,top,89,ink,22);dot(g,0,top,83,'#DAFFFF',17);
   dot(g,0,top,75,'#A9E7EB',11);
   for(let j=0;j<3;j++)box(g,41,34-j*33,26,3,1,'#744467');
 }
 function monkey(g,type,t,blink,smile) {
   g.save();
   g.beginPath();g.moveTo(31,43);g.bezierCurveTo(162,70,129,-69,95,-32);
   g.lineWidth=17;g.strokeStyle=ink;g.stroke();g.lineWidth=11;g.strokeStyle='#AE6549';g.stroke();
   dot(g,0,45,67,ink,53);dot(g,0,44,62,type==='seller'?'#16A88E':'#BA634E',50);
   if(type==='seller')box(g,-16,28,42,22,6,milk);
   dot(g,-47,80,21,ink,12);dot(g,47,80,21,ink,12);
   g.translate(0,-28);g.rotate(.038*Math.sin(t*5));
   face(g,type,blink,smile);
   g.restore();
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

   function label(g,x,y,text,size,color){
     g.font='900 '+size+'px "Zen Maru Gothic",sans-serif';g.fillStyle=color;
     g.textAlign='center';g.textBaseline='middle';g.fillText(text,x,y)
   }

   function card(type,x,y,a,b,size=1.7,move) {
     art(a,b,t=>move ? move(t) : pt(x,y+.05*Math.sin(4*t+x),.5),size,
       g=>photoArt(g,type),t=>.07*Math.sin(t*3+x));
     tick(a,'card_flip_tick',.41);
   }
   function glass(x,y,a,b,fill,size=1.3,v=.62){
     art(a,b,t=>pt(x,y+.025*Math.sin(4*t+x),v),size,
       (g,t)=>glassArt(g,typeof fill==='function'?fill(t):fill,Math.sin(8*t)));
   }
   function customer(type,x,y,a,b,size=1.7,move,smile=true) {
     art(a,b,t=>move ? move(t) : pt(x,y+.045*Math.sin(t*6+x),-.2),size,
       (g,t)=>monkey(g,type,t,W.pulse((t+x)%2.7,1.45,.11),smile));
   }
   function desk(a,b) {
     W.add({isl,a,b,at:pt(0,.48,1.05),draw(g,t){
       const k=pop(t,a,b); if(k<.01)return;
       const part=(y,h,w,d,c)=>W.draw.box(g,pt(0,y*k,1.22),{
         sx:w,sy:h*k,sz:d,col:H(c),yaw:I.yaw});
       part(0,.92,5.7,.92,'#543674');part(.12,.07,5.77,1.03,'#FFC068');
       part(.68,.10,5.78,1,'#B962AC');part(.89,.13,5.96,1.14,'#FAAB81');
       part(1,.08,6.02,1.14,'#FFE39F');
       const bell=pt(-1.65,1.08*k,1.4);
       W.draw.cyl(g,bell,{r:.29,h:.15,col:H(ink),n:24});
       W.draw.cyl(g,pt(-1.65,1.21*k,1.4),{r:.23,h:.27,col:H(gold),n:24});
     }});
   }
   function stage(a,b,text) {
     art(a,b,pt(0,3.94,-1.5),2.45,g=>{
       box(g,-163,-34,326,68,18,ink);box(g,-157,-28,314,56,13,'#8A418C');
       label(g,0,1,text,33,milk);
       for(const x of [-134,134])W.draw.star(g,x,0,12,0,gold);
     });
   }
   function receipt(x,a,b,hand=1) {
     art(a,b,t=>pt(x*seg(t,a,a+.33),(hand>0?1.45:2.65)+.4*seg(t,a,a+.5),seg(t,a,a+.6)),
       1.92,(g,t)=>{
         const h=85+70*seg(t,a,a+.5);
         path(g,`M-113 -76 L113 -76 L113 ${h} L98 ${h-12} L84 ${h} L69 ${h-12} L55 ${h} L40 ${h-12} L24 ${h} L9 ${h-12} L-7 ${h} L-22 ${h-12} L-39 ${h} L-54 ${h-12} L-70 ${h} L-85 ${h-12} L-101 ${h} L-113 ${h-12}Z`,milk,5);
         label(g,0,-42,'領収書',35,ink);
         for(let j=0;j<12;j++)box(g,-85+j*15,-14,6,3,1,'#B79CB4');
         label(g,0,hand>0?30:37,hand>0?'あなたの時間':'店からお支払い',28,blue);
         for(let j=0;j<17;j++)box(g,-76+j*9,64,3+(j%3),19,1,ink);
       },hand<0?-.24:.07);
   }
   return {...w,B,pt,Q,tick,art,tag,trail,end,card,glass,customer,desk,stage,receipt,label,box,photoArt,ink,gold,milk};
 };
});
