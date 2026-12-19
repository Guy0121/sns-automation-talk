window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s1',lines:[1],build(S,W){
 const {B,pt,Q,tick,art,trail,Z,isl,actor,tag,label,desk,box,ink,milk,gold}=W.booth(1);
 const star=Q('星'),one=Q('ひとつ'),why=Q('このホテル'),mystery=Q('何を');
 // Review plaque and backdrop return as the last camera move settles.
 const back=S.D-1.18;
 for(const [a,b] of [[-1,Z+.58],[back,S.D+.9]]){
   W.add({isl,a,b,at:pt(0,1,-2),draw(g,t){
     const k=W.E.outBack(W.seg(t,a,a+.35));
     if(k<.01)return;
     for(const x of [-2.2,2.2]){
       W.draw.box(g,pt(x,0,-2.15),{sx:.26,sy:4*k,sz:.32,col:W.PAL.gold});
     }
     W.draw.box(g,pt(0,3.45*k,-2.05),{sx:5.3,sy:.95*k,sz:.52,col:W.hex('#493259')});
   }});
   art(a,b,pt(0,3.94,-1.72),2.85,g=>{
     box(g,-150,-25,300,50,16,ink);box(g,-146,-21,292,42,13,'#B22953');
     label(g,0,0,'H O T E L',34,milk);
     for(const x of [-127,-108,108,127]){g.fillStyle=gold;g.beginPath();g.arc(x,0,6,0,7);g.fill()}
   });
   desk(a,b,a<0?.25:back+.25);
   actor('rookie',0,0,1.85,a,b,(st,t)=>{
     if(t>=one && t<Z+.5){st.eyes='wide';st.mouth='o';st.y+=W.hop(t-one,.34,.34)}
     else {st.eyes='happy';st.mouth='grin';st.hands=[null,W.local(st,1.0,2+.18*Math.cos(W.lp(t,1.8)),.12)]}
   });
 }
 tag('お客様の口コミ',.25,why-.04,0,-.24,'bubble',50);
 art(back+.12,S.D-.12,pt(0,.66,1.72),2.45,g=>{
   box(g,-145,-34,290,74,18,ink);box(g,-140,-30,280,64,15,milk);
   for(let j=0;j<5;j++)W.draw.star(g,(j-2)*53,1,22,0,j===0?gold:'#CED0E0',j===0?'#AC531C':'#A19DB6',2.6)
 });
 const start=.125;
 art(start,Z+.6,pt(0,.58,1.72),2.45,(g,t)=>{
   box(g,-145,-34,290,74,18,ink);box(g,-140,-30,280,64,15,milk);
   for(let j=0;j<5;j++){
    const on=t<one || j===0, k=W.E.outBack(W.seg(t,start+.125*j,start+.125*j+.23));
    if(k>0)W.draw.star(g,(j-2)*53,1,22*k*(1+.26*W.pulse(t,one,.18)),0,on?gold:'#CED0E0',on?'#AC531C':'#A19DB6',2.6)
   }
 });
 for(let j=0;j<5;j++)if(j!==1)tick(start+j*.125,'price_tick',.34,2*j);
 trail(.625,7,0,2.06,1.5,1.22);
 tick(star,'glance');tick(one,'freeze_hit',.41);B.hit(one,1.9);
 B.bubble({a:why,b:Z-.12,kind:'?',at:pt(1.36,2.66),r:.46});
 W.cam.key(mystery,{d:9.23,ty:1.88},.64);
 trail(mystery,9,0,1.96,1.63,1.05,.125,1.25);
}});
