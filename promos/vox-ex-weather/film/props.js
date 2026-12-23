// Forecast studio. Local coordinates: horizontal, height, depth towards lens.
WORLD.extend((W,S)=>{
 const {P,TAU,seg,E,hex:H}=W, {sin,cos,PI}=Math;
 const ink='#352855',white='#FFF9EB',coral='#EF4668',gold='#FFCF53',blue='#586AC4',aqua='#30CBB8';
 function box(g,x,y,w,h,r,c){
   g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
 }
 function dot(g,x,y,r,c,ry=r){
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,0,0,TAU);g.fill();
 }
 function label(g,s,x,y,r,c=ink){
   g.font='900 '+r+'px "Zen Maru Gothic"';g.textBaseline='middle';g.textAlign='center';g.fillStyle=c;g.fillText(s,x,y)
 }
 function path(g,d,c){g.fillStyle=c;g.fill(new Path2D(d))}
 function ball(g,p,r,c){const q=P(...p);if(q[2]>1)W.ISO.toonSphere(g,q,r*q[3],H(c),1)}
 function sun(g,t){
   for(let i=0;i<10;i++){g.save();g.rotate(i*PI/5+t*.45);box(g,-6,-89,12,24,6,'#FF9825');g.restore()}
   dot(g,0,0,56,'#FF9825');dot(g,0,-6,51,gold);dot(g,-16,-26,16,'#FFF2A1',8);
   for(let x of [-19,19])dot(g,x,0,5,ink,7);
   path(g,'M-13 12 Q0 18 13 12 Q0 41 -13 12',ink)
 }
 function camera(g,t){
   box(g,-65,-84,94,66,13,ink);box(g,-48,-78,64,35,10,blue);
   box(g,46,-73,47,23,8,coral);box(g,-117,-58,234,148,22,ink);
   box(g,-109,-50,218,130,17,'#7360AC');box(g,-108,-48,216,46,11,white);
   for(let [r,c] of [[73,ink],[64,'#FFBF60'],[57,white],[47,ink],[36,'#5575BF'],[27,'#211D46']])dot(g,-7,17,r,c);
   dot(g,-20+5*sin(t*6),-2,10,white);dot(g,11,24,6,'#64F1FD');dot(g,83,-26,9,coral)
 }
 function page(g,t,head,rows,n){
   box(g,-157,-124,314,259,22,ink);box(g,-149,-120,298,246,18,'#FFCA66');
   box(g,-145,-119,290,229,17,white);box(g,-145,-119,290,56,15,blue);box(g,-145,-87,290,24,0,blue);
   for(let x=-108;x<130;x+=54)box(g,x-5,-135,10,30,5,ink);
   label(g,head,0,-89,30,white);
   rows.forEach((s,j)=>{
     const y=-18+j*75;box(g,-120,y-24,48,48,12,'#CCDBED');box(g,-114,y-18,36,36,9,white);
     if(n>j){g.save();g.translate(-97,y);path(g,'M-23 1 L-13 -7 L-2 6 L20 -25 L29 -17 L0 23Z',j?coral:aqua);g.restore()}
     label(g,s,30,y,30);box(g,-123,y+33,246,2,1,'#E7DFDA')
   })
 }
 function phone(g,t,on){
   box(g,-86,-149,172,305,28,ink);box(g,-77,-141,154,282,23,'#F9F8FF');
   box(g,-26,-131,52,7,4,ink);dot(g,-51,-100,13,coral);box(g,-28,-107,83,11,5,blue);
   box(g,-68,-77,136,137,9,on?'#99DEF3':'#C6C9DF');
   if(on){
     dot(g,0,38,39,aqua,22);dot(g,0,-11,41,'#FFC693');dot(g,0,-33,42,ink,28);dot(g,0,-15,37,'#FFCD9E',28);
     for(let x of [-14,14])dot(g,x,-12,3.5,ink,5);
     path(g,'M-11 2 Q0 6 11 2 Q0 22 -11 2Z',ink);
     for(let x of [-41,41]){box(g,x-15,23,30,31,7,white);dot(g,x,23,16,x<0?'#FB708D':'#916054');dot(g,x,10,6,coral)}
   }else label(g,'？',0,-12,66,white);
   box(g,-59,79,118,12,6,coral);box(g,-59,103,63,8,4,'#BFBBD9')
 }
 W.forecast=(n,cam={})=>{
   const w=W.win(n),{A,Z,i,isl}=w,I=W.ISL[isl],B=W.beats;
   const pt=(x,h,v=0)=>W.loc(isl,x,v,h),Q=(word,dt=0)=>S.q(S.kw(i,word)+dt);
   const fx=(a,name='glance',gain=.36,pitch=0)=>S.sfx(name,a,{gain,pitch});
   const end=w.last?S.D-1.25:Z-.05;
   if(n===1)W.cam.orbit(0,end,3.4);
   else B.whip(A,isl,{d:11.7,h:1.94,dyaw:-14,pitch:15,rate:6,until:end,gain:.48,...cam});
   const pop=(t,a,b)=>E.outBack(seg(t,a,a+.29),1.6)*(1-E.inQuad(seg(t,b-.19,b)));
   function art(a,b,pos,size,fn,rot=0){
     const at=t=>typeof pos==='function'?pos(t):pos;
     W.add({a,b,isl,at,draw(g,t){
       const p=P(...at(t)),k=pop(t,a,b)*size*p[3]/200;if(k<.001||p[2]<1)return;
       g.save();g.translate(p[0],p[1]);g.scale(k,k);g.rotate(typeof rot==='function'?rot(t):rot);
       g.lineJoin='round';g.lineCap='round';fn(g,t);g.restore()
     }})
   }
   function tag(text,a,b,x,y,size=53,style='pill',col=ink){
     B.say(text,{a,b,at:pt(x,y,.35),style,size,col,rot:style==='stamp'?-6:0,sound:false});
     fx(a,style==='stamp'?'stamp':'bub',.42)
   }
   function glints(a,n,x,h,rx,ry,kind='glance',phase=0){
     for(let j=0;j<n;j++){
       const t0=S.q(a+j*.125),r=phase+TAU*j/n;
       if(t0>end)break;
       const pos=pt(x+rx*sin(r),h+ry*cos(r),.93);
       fx(t0,kind,.21,j%7-3);
       W.add({a:t0,b:t0+.31,isl,at:pos,draw(g,t){
         const p=P(...pos),u=seg(t,t0,t0+.31);if(p[2]<1)return;
         W.draw.star(g,p[0],p[1]-24*u,(.105+.045*(j%2))*p[3]*sin(PI*u),u*1.6,j%2?white:gold,'#D47D42',2)
       }})
     }
   }
   function person(x,a,b,size,who,mood,z=0){
     const ex=who==='ex',peg=W.peg({style:ex?1:2,s:size,skin:H('#FFDAAF'),hair:H(ex?'#44325C':'#773951'),body:H(ex?aqua:coral),headset:!ex,headsetCol:H(ink)});
     const origin=pt(x,0,z);
     W.person(peg,t=>{
       const s=size*pop(t,a,b);if(s<.001)return null;
       const st={x:origin[0],y:I.y+.035*sin(W.lp(t,.9)),z:origin[2],s,yaw:I.yaw*PI/180+.13*sin(W.lp(t,.42)),eyes:ex?'happy':'dot',mouth:ex?'grin':'smile',blush:.55};
       mood(st,t);return st;
     },{isl,a,b});
   }
   function cloud(x,y,a,b,size,wet,light=false){
     const centre=t=>pt(x+.14*sin(t*4),y+.06*cos(t*4),0);
     W.add({isl,a,b,at:centre,draw(g,t){
       let k=pop(t,a,b)*size;if(k<.001)return;
       const c=light?'#FFFDF2':'#7678B5';
       for(const [dx,dh,r] of [[-.7,0,.42],[.7,0,.4],[-.3,.22,.55],[.23,.24,.6],[0,-.015,.54]]){
         ball(g,pt(x+.14*sin(t*4)+dx*k,y+.06*cos(t*4)+dh*k,-.12),r*k,c)
       }
     }});
     if(wet===null)return;
     for(let j=0;wet+j*.125<Math.min(b-.32,Z-.05);j++){
       const a0=wet+j*.125,dx=x+size*(((j*7)%11)-5)*.183;
       fx(a0,'drip',.32,(j*5)%12-6);
       for(let m=0;m<2;m++){
         const from=a0+m*.055;
         art(from,Math.min(from+.62,b),t=>pt(dx-.16*(t-from)+m*.11,y-.23-4.6*(t-from),.74+m*.07),.28,
          g=>{path(g,'M0 -84 Q-89 47 0 52 Q89 47 0 -84','#3384F8');dot(g,-10,15,10,'#CFFAFF',17)},.12)
       }
     }
   }
   function dessert(x,a,b,flavour,bounce){
     const berry=flavour==='berry',cream='#FFF5DB',sauce=berry?'#ED4970':'#643653',scoop=berry?'#FF8EA9':'#BA7654';
     W.add({isl,a,b,at:pt(x,1.35,2.29),draw(g,t){
       const k=pop(t,a,b);if(k<.01)return;
       const base=1.03+(bounce?W.hop(t-bounce,.38,.34):0);
       const pos=(dx,y,dz=0)=>pt(x+dx*k,base+y*k,1.25+dz*k);
       function ring(y,r,h,c){W.draw.cyl(g,pos(0,y),{r:r*k,h:h*k,n:28,col:H(c)})}
       ring(0,.37,.095,'#9CDBF2');ring(.08,.12,.32,'#CDEFFF');
       ring(.36,.37,.22,sauce);ring(.56,.43,.25,cream);ring(.79,.49,.23,scoop);ring(1,.52,.105,sauce);ring(1.1,.55,.08,cream);
       ball(g,pos(-.23,1.33),.325*k,scoop);ball(g,pos(.21,1.32,.05),.316*k,cream);
       ball(g,pos(.04,1.6),.26*k,cream);ball(g,pos(.05,1.86),.155*k,'#F33959');
       for(let m=0;m<5;m++)ball(g,pos(-.39+m*.195,1.13,.405-.05*(m-2)**2),.105*k,berry?'#FD4774':'#854842');
       const q=P(...pos(-.28,.68,.45));if(q[2]>1)dot(g,q[0],q[1],q[3]*k*.032,'#FFFFFFC0',q[3]*k*.2)
     }})
   }
   function cafe(a,b){
     W.add({isl,a,b,at:pt(0,.46,1.3),draw(g,t){
       for(let [y,h,width,c] of [[0,.94,5.12,'#5C457F'],[.11,.065,5.15,gold],[.72,.1,5.19,coral],[.89,.15,5.48,'#FFC575']])
         W.draw.box(g,pt(0,y,1.28),{sx:width,sy:h,sz:1.5,col:H(c),yaw:I.yaw})
     }});
     person(0,a,b,1.57,'ex',(st,t)=>{
       st.hands=[-1,1].map(d=>W.local(st,d*.78,1.78+.14*sin(W.lp(t,.94)+d),.39))
     },-.12)
   }
   return {...w,pt,Q,B,fx,art,tag,glints,cloud,person,cafe,dessert,sun,camera,page,phone,box,label,dot,path,ink,coral,blue,white,gold,aqua};
 };
});
