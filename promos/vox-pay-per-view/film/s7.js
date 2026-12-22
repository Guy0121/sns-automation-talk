window.SCENES.push({name:'s7',lines:[7],build(S,W){
  const {A,Z,isl,Q,B,pt,card,glass,tag,trail,tick}=W.booth(7,{d:11.4,h:1.82,rate:6});
  const crown=Q('偉い'), ask=Q('全員'), no=Q('ノー'), split=Q('分かれました');
  card('crown',0,2.12,crown,Z+.46,1.57,
    t=>pt(0,2.15+.9*W.seg(t,no,no+.6),.29));
  B.bubble({a:ask,b:no-.07,kind:'?',at:pt(1.16,2.38),r:.42});
  trail(crown+.125,9,0,2.2,1.2,1.01);
  trail(ask+.125,7,1.12,2.34,.73,.58,.125,.5);
  B.word3d({text:'ノー',a:no,b:split+.18,isl,at:pt(0,2.15,1.94),h:1.0,depth:.15,lw:4,k:2.25});
  for(const [j,x,caption,fill] of [[0,-1.53,'見たい',.32],[1,1.53,'反応に差',.64]]){
    const a=no+.42+j*.25;
    glass(x,1.52,a,Z+.49,t=>.64+(fill-.64)*W.seg(t,split,split+.42),1.47);
    tick(a,'mug_place',.45);
    tag(caption,split+.11+j*.18,Z+.37,x,.47,'pill',49);
    trail(a+.125,8,x,1.64,.83,.86,.125,1.2*j);
  }
}});
