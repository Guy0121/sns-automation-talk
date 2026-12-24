window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s7',lines:[7],build(S,W){
  const {A,Z,Q,isl,pt,B,art,cabinet,paper,arrow,tag,sparks,fx,mint,cream,coral}=W.archive(7,{d:12.3,h:1.96,dyaw:-9,pitch:12,rate:4.2});
  const answer=Q('答え'),again=Q('また'),body=Q('中身'),target=Q('見に行く場所'),remember=Q('覚える');
  art(A,Z+.52,pt(1.47,1.77,.72),1.73,(g,t)=>cabinet(g,t,t>=target?1:-1),.075);
  art(A,Z+.52,t=>pt(-1.55,1.83+.11*Math.sin(5*t),.6),1.45,
    (g,t)=>paper(g,t,3,cream,t>=body),t=>-.14+.075*Math.sin(t*4));
  fx(answer,'latch',.32);sparks(answer,8,-1.52,1.92,.86,1.2);
  tag('中身',body,target+.16,-1.55,.75,coral);
  sparks(again,8,1.45,1.95,1.03,1.17,'paper');
  B.word3d({text:'答えのありか',a:target,b:Z+.35,at:pt(0,3.46,.7),isl,h:.69,depth:.16,k:2.6,sound:false});
  art(target,Z+.50,t=>pt(-.11+.16*Math.sin(t*5),1.70,.97),.82,(g,t)=>arrow(g,t,mint),.07);
  fx(target,'stamp',.66);fx(target,'latch',.48);
  sparks(target,11,1.46,2.10,1.20,1.31,'latch',.24);
  sparks(remember,10,0,3.28,1.99,.47,'key');
}});
