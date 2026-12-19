window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s8',lines:[8],build(S,W){
 const {A,Z,end,B,pt,Q,art,actor,tick,trail,palm,desk,tag}=W.booth(8,{d:10.4,h:1.65,dyaw:-12,rate:4,pitch:11,until:S.kw(7,'先に')});
 const key=Q('鍵'),guest=Q('先に'),bath=Q('大浴場'),you=Q('あなたが'),out=S.D-1.22;
 desk(A,out,key);
 actor('rookie',-1.29,-.03,1.62,A+.04,out,(s,t)=>{
   s.yaw+=.35;s.eyes=t<you?'happy':'wide';s.mouth=t<you?'grin':'o';s.y+=W.hop(t-key,.37,.21)
 });
 actor('guest',1.31,-.02,1.67,A+.04,out,(s,t)=>{
   s.yaw-=.48;s.mouth=t<guest?'o':'flat';s.eyes=t<guest?'wide':'dot';
   if(t>=you){s.hands=[W.local(s,-1.07,1.54,.65),null];s.y+=W.hop(t-you,.26,.13)}
 });
 tag('新人',S.q(A+.5,4),guest-.05,-1.32,3.13,'pill',51);
 art(key-.31,guest+.16,t=>pt(-.68+W.seg(t,key-.31,key+.17)*.48,1.23,1.55),1.01,
    (g,t)=>palm(g,1,'key',t),t=>.17*Math.sin(4*t));
 tick(key-.25,'swish',.43);tick(key+.125,'glint',.44);
 trail(key+.25,7,0,1.79,.85,1.05);
 W.cam.key(guest,{tx:.5,d:8.5,ty:1.95,yaw:5},.4);
 tick(guest,'whoosh',.42);tag('お客様',guest+.25,you-.02,1.23,3.12,'bubble',51);
 trail(bath,6,1.21,2.31,.92,.96);
 tag('あなたが',you,end-.13,.7,1.02,'stamp',67,'#DA2B45');
 tick(you+.125,'desk_bell',.46,-7);
 B.bubble({a:you+.125,b:out-.18,kind:'!',at:pt(-.67,2.93),r:.32});
 trail(you+.25,9,.64,1.04,1.15,.41);
 B.home();
}});
