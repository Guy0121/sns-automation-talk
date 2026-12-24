// Filing cabinet illustrations in the archive's local world coordinates.
WORLD.extend((W,S)=>{
  const {P,E,seg,TAU,hex:H}=W;
  const {sin,cos,PI}=Math;
  const ink='#30254D', purple='#675FAE', plum='#A08ECC', coral='#F24C76';
  const mint='#35CEAC', yellow='#FFD269', cream='#FFF7E1', blue='#6EAAED', gray='#9B97AF';
  function rect(g,x,y,w,h,r,c){
    g.fillStyle=c; g.beginPath(); g.roundRect(x,y,w,h,r); g.fill();
  }
  function oval(g,x,y,rx,ry,c){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill();
  }
  function shape(g,d,c){g.fillStyle=c;g.fill(new Path2D(d))}
  function text(g,value,x,y,size,c=ink){
    g.fillStyle=c;g.font='900 '+size+'px "Zen Maru Gothic"';
    g.textAlign='center';g.textBaseline='middle';g.fillText(value,x,y);
  }
  function scope(g,x,y,s,c){
    g.save();g.translate(x,y);g.scale(s,s);
    g.strokeStyle=c;g.lineWidth=12;g.lineCap='round';g.beginPath();
    g.arc(-10,-10,33,0,TAU);g.moveTo(12,13);g.lineTo(44,47);g.stroke();g.restore();
  }
  function folder(g,t,name='',col=yellow,open=0){
    rect(g,-131,-69,108,60,15,ink);rect(g,-126,-75,113,55,15,col);
    rect(g,-134,-43,268,132,19,ink);rect(g,-128,-48,256,124,16,col);
    rect(g,-119,-34,238,99,13,open?cream:col);
    rect(g,-104,-34,209,9,4,'#FFFFFF78');
    if(name)text(g,name,0,21,42);
  }
  function paper(g,t,rows=4,col=cream,empty=false){
    rect(g,-77,-111,160,226,15,ink);rect(g,-76,-120,152,226,13,col);
    shape(g,'M40 -120 L76 -80 L40 -80 Z','#CBC5DC');
    if(!empty){
      for(let j=0;j<rows;j++)rect(g,-52,-49+33*j,j===rows-1?74:104,11,5,j===0?purple:'#BCB5CD');
    }
  }
  function bin(g,t,hot=false){
    shape(g,'M-124 -28 L-95 108 Q0 127 95 108 L124 -28Z',ink);
    shape(g,'M-113 -25 L-85 100 Q0 115 85 100 L113 -25Z',purple);
    oval(g,0,-22,124,30,ink);oval(g,0,-21,110,20,hot?'#4D263D':'#221D3D');
    if(hot){
      g.save();g.translate(0,-20);g.scale(1,.91+.12*sin(18*t));
      shape(g,'M-62 -7 Q-78 -46 -40 -79 Q-35 -49 -17 -45 Q11 -110 17 -122 Q64 -74 67 -39 Q66 -14 45 -5Z','#FF743B');
      shape(g,'M-35 -5 Q-31 -37 -10 -58 Q0 -39 7 -30 L24 -65 Q43 -24 30 -7Z',yellow);g.restore();
    }
    rect(g,-53,26,106,51,13,cream);text(g,'消去',0,53,32);
  }
  function searchbox(g,t,content,focus=true){
    rect(g,-223,-43,446,94,35,ink);
    rect(g,-216,-47,432,86,33,cream);
    rect(g,153,-47,63,86,30,focus?mint:plum);
    scope(g,182,-3,.31,ink);
    if(content)text(g,content,-18,-2,content.length>9?27:38);
    else if(focus&&sin(11*t)>.05)rect(g,-168,-22,6,45,2,coral);
  }
  function monitor(g,t,query,count=0){
    rect(g,-69,81,138,37,13,ink);rect(g,-28,45,56,61,10,purple);
    rect(g,-170,-122,340,198,21,ink);rect(g,-158,-111,316,176,16,'#BDE6FC');
    rect(g,-157,-110,316,41,11,purple);
    for(let i=0;i<3;i++)oval(g,-132+i*23,-91,6,6,i===0?coral:yellow);
    if(query){g.save();g.translate(0,-28);g.scale(.63,.63);searchbox(g,t,query);g.restore()}
    for(let j=0;j<count;j++)rect(g,-115,-10+j*19,139+(j%2)*54,6,3,purple);
    for(let j=0;j<10;j++)rect(g,-111+j*23,90,16,10,3,'#D5CBF4');
  }
  function sock(g,t){
    g.save();g.translate(0,8);g.rotate(-.30+.08*sin(5*t));
    shape(g,'M-67 -121 Q-30 -137 54 -122 L57 -23 L108 22 Q145 61 110 91 Q82 110 38 98 L-41 55 Q-70 38 -68 13 Z',ink);
    shape(g,'M-59 -114 Q-27 -127 45 -114 L48 -17 L103 27 Q132 61 106 82 Q78 100 46 89 L-37 48 Q-61 36 -60 10Z',plum);
    shape(g,'M53 28 Q74 16 102 26 Q131 62 106 82 Q87 96 65 93 Q46 69 53 28Z','#BDEFDF');
    for(let j=0;j<3;j++)rect(g,-51,-112+j*13,92,7,3,cream);
    for(const x of [-32,16])oval(g,x,-25,7,10,ink);
    oval(g,-8,0,10,12,ink);
    oval(g,-43,-4,10,4,coral);oval(g,30,-5,10,4,coral);
    g.restore();
  }
  function arrow(g,t,col=mint){
    rect(g,-115,-25,155,50,18,ink);
    shape(g,'M-113 -18 H37 V-66 L126 0 L37 66 V18 H-113 Z',col);
  }
  function cabinet(g,t,active=-1){
    rect(g,-139,-141,278,293,20,ink);rect(g,-131,-134,262,280,16,purple);
    rect(g,-108,145,36,22,5,ink);rect(g,72,145,36,22,5,ink);
    for(let j=0;j<3;j++){
      const y=-118+j*86;
      rect(g,-114,y,228,73,13,ink);rect(g,-110,y+1,220,65,11,j===active?yellow:'#D5C9F2');
      rect(g,-65,y+20,130,30,8,cream);text(g,['青い棚','黄色い棚','資料棚'][j],0,y+37,22);
      rect(g,76,y+25,20,15,5,purple);
    }
  }

  W.archive=(n,camera={})=>{
    const win=W.win(n),{A,Z,i,isl}=win,I=W.ISL[isl],B=W.beats;
    const pt=(x,h,v=0)=>W.loc(isl,x,v,h), Q=(word,offset=0)=>S.q(S.kw(i,word)+offset);
    const fx=(time,name='key',gain=.46,pan=0)=>S.sfx(name,S.q(time),{gain,pan});
    const limit=win.last?S.D-1.28:Z-.05;
    if(n===1)W.cam.orbit(0,limit,3.9);
    else {
      B.whip(A,isl,{d:11.8,h:1.93,dyaw:-10,pitch:16,rate:5.7,until:limit,sound:false,...camera});
      fx(A,'swipe',.43);
    }
    const pop=(t,a,b)=>E.outBack(seg(t,a,a+.27),1.24)*(1-E.inQuad(seg(t,b-.18,b)));
    function art(a,b,position,size,draw,rot=0){
      const at=t=>typeof position==='function'?position(t):position;
      W.add({a,b,isl,at,draw(g,t){
        const p=P(...at(t)),k=pop(t,a,b)*size*p[3]/200;
        if(k<.001||p[2]<1)return;
        g.save();g.translate(p[0],p[1]);g.scale(k,k);
        g.rotate(typeof rot==='function'?rot(t):rot);draw(g,t);g.restore();
      }});
    }
    function tag(value,a,b,x,y,col=ink){
      B.say(value,{a,b,at:pt(x,y,.72),style:'pill',size:48,col,sound:false});
      fx(a,'latch',.33);
    }
    function sparks(a,count,x,y,spreadX,spreadY,kind='key',pan=0){
      for(let j=0;j<count;j++){
        const t0=S.q(a+j*.125), angle=.7+j*TAU/count;
        if(t0>=limit)break;
        const where=pt(x+spreadX*sin(angle),y+spreadY*cos(angle),1.45);
        fx(t0,kind,.20+(j%3)*.04,pan);
        W.add({a:t0,b:t0+.28,isl,at:where,draw(g,t){
          const p=P(...where),u=seg(t,t0,t0+.28);
          if(p[2]>1)W.draw.star(g,p[0],p[1]-30*u,p[3]*.13*sin(PI*u),u*.8,
            j%2?yellow:cream,plum,2);
        }});
      }
    }
    function clerk(x,a,b,look=()=>{},v=-.13,col=coral){
      const peg=W.peg({style:2,s:1.53,skin:H('#FFE3BE'),hair:H(ink),body:H(col),coat:true,glasses:true});
      const origin=pt(x,0,v);
      W.person(peg,t=>{
        const s=1.53*pop(t,a,b); if(s<.001)return null;
        const st={x:origin[0],y:I.y+.044*sin(W.lp(t,1.05)),z:origin[2],s,
          yaw:I.yaw*PI/180+.13*sin(W.lp(t,.45)),eyes:'dot',mouth:'smile',blush:.28};
        look(st,t);
        return st;
      },{isl,a,b});
    }
    function desk(x,w,a,b){
      const pos=pt(x,.51,.52);
      W.add({a,b,isl,at:pos,draw(g,t){
        const f=Math.min(1,pop(t,a,b));
        if(f<.001)return;
        for(const [dx,height,sx,sy,sz,col] of [
          [-w*.39,0,.19,.97,1.09,ink],[w*.39,0,.19,.97,1.09,ink],
          [0,.77,w,.16,1.24,purple],[0,.89,w+.12,.14,1.34,plum],[0,.62,w-.18,.15,.16,cream]]){
          W.draw.box(g,pt(x+dx,height,.52),{sx,sy:sy*f,sz,col:H(col),yaw:I.yaw});
        }
      }});
    }
    function reception(a,b,pose=()=>{}){
      desk(-.21,4.25,a,b);clerk(-1.65,a,b,pose,.12);
      art(a,b,pt(.72,1.84,.78),1.37,(g,t)=>monitor(g,t,'',3),.075);
      art(a,b,pt(1.9,.67,1.6),.87,(g,t)=>bin(g,t,false),-.06);
    }
    return {...win,pt,Q,B,fx,art,tag,sparks,clerk,desk,reception,folder,paper,bin,searchbox,monitor,
      sock,arrow,cabinet,scope,rect,oval,shape,text,ink,purple,plum,mint,yellow,cream,blue,coral,gray};
  };
});
