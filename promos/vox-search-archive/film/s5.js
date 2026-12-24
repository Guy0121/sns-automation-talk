window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s5',lines:[5],build(S,W){
  const {A,Z,Q,B,pt,art,paper,folder,tag,sparks,fx,gray,cream,yellow}=W.archive(5,{dyaw:-13,rate:5.1});
  const turn=Q('でも'),empty=Q('空っぽ'),exp=Q('別の実験'),where=Q('場所'),ask=Q('聞いて');
  B.freeze(turn,exp-.125,{resume:'break',sat:.17,sound:false});
  fx(turn,'stamp',.45);sparks(turn,7,-.97,2.11,.9,1.21);
  art(A,Z+.51,t=>pt(-1.00,2.05+.095*Math.sin(t*6),.48),1.88,
    (g,t)=>paper(g,t,3,cream,t>=empty),-.18);
  fx(empty,'paper',.52);tag('中身？',empty,Z+.15,-1.02,.85,gray);
  art(exp,Z+.52,t=>pt(1.15,2.03+W.hop(t-where,.45,.29),.6),1.82,
    (g,t)=>folder(g,t,t<where?'':'保存先',yellow,1),.10);
  fx(exp,'swipe',.43);sparks(exp,8,1.18,2.24,1.14,.95,'paper');
  fx(where,'latch',.62);tag('どこ？',where,Z+.23,1.16,.88);
  sparks(ask,7,1.14,2.04,.99,.73,'key');
}});
