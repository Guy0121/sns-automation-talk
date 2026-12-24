window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s3',lines:[3],build(S,W){
  const {A,Z,Q,pt,desk,clerk,art,monitor,paper,tag,sparks,fx,mint}=W.archive(3,{d:11.0,dyaw:9,rate:-5.5});
  const study=Q('研究'),trivia=Q('雑学'),type=Q('打ち込んで'),recall=Q('思い出して');
  desk(.10,4.82,A,Z+.45);
  clerk(-1.70,A,Z+.51,(st,t)=>{
    st.hands=[W.local(st,-.53,1.15+.09*Math.sin(31*t),1.01),
      W.local(st,.53,1.16+.14*Math.sin(28*t),.91)];
    st.eyes=t<recall?'dot':'wide';
  },.12,mint);
  art(A,Z+.51,pt(.87,2.14,.83),1.67,(g,t)=>{
    monitor(g,t,t<trivia?'':'雑学を入力',t<type?0:Math.min(4,1+Math.floor((t-type)*5)));
  },.07);
  fx(study,'latch',.49); sparks(study,8,-1.20,2.0,.70,1.03);
  art(trivia,Z+.46,pt(1.98,1.63,1.25),.79,(g,t)=>paper(g,t,3),.17);
  sparks(trivia,9,1.62,2.13,.92,1.03,'paper');
  fx(type,'key',.62);sparks(type,12,.64,2.1,1.16,.81);
  tag('思い出すテスト',recall,Z+.2,.18,.55);
  sparks(recall,9,.2,1.14,1.22,.49,'latch');
}});
