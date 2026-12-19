window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s8',lines:[8],build(S,W){
 const {A,Z,B,pt,Q,tick,art,palm,tag,trail,end}=W.booth(8,{d:9.8,h:1.63,dyaw:-17,pitch:11,rate:5});
 const ask=Q('最初に'),wrong=Q('うんこ？'),key=Q('鍵です'),free=Q('サービス');
 B.hero(A+.25,wrong,{pose:'think',mouth:'o',eyes:'dot',hops:[ask]});
 B.hero(wrong,key,{pose:'shrug',mouth:'flat',eyes:'wide',hops:[wrong]});
 B.hero(key,end,{pose:'cheer',mouth:'grin',eyes:'happy',hops:[key,free]});
 B.bubble({a:ask,b:wrong,at:pt(.95,2.29),kind:'?',r:.71});
 trail(ask+.125,10,.95,2.29,1.08,1.06,.125,0,'price_tick');
 tag('うんこ？',wrong,key-.04,.94,2.4,'bubble',64);
 B.hit(wrong,1.5);
 art(key-.08,end,t=>pt(.97,1.8+.1*Math.sin(t*6),1.33),1.44,(g,t)=>palm(g,1,'key',t),t=>.12*Math.sin(t*4));
 B.hit(key,2.35);tick(key,'desk_bell',.69);tick(key+.125,'glint',.47);
 W.burst({t:key,at:pt(1,2,1.48),kind:'confetti',n:23,r:1.65,isl:'plaza'});
 trail(key+.25,9,.96,2.01,1.06,1.51);
 tag('無料',free,end-.03,.38,.66,'stamp',89,'#E83256');
 trail(free+.125,8,.38,.64,.85,.42);
 tick(Q('お客様'),'glance',.31); B.home()
}});
