window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s4',lines:[4],build(S,W){
  const {A,Z,Q,pt,art,folder,paper,tag,bin,sparks,fx,mint,coral}=W.archive(4,{d:12.5,dyaw:-8,rate:4.5});
  const stays=Q('また見られる'),gone=Q('見られなくなる'),test=Q('中身'),low=Q('低かった');
  art(A,Z+.43,pt(-1.6,2.02,.42),1.92,(g,t)=>folder(g,t,'保存',mint,1),-.07);
  art(A,Z+.52,pt(1.56,1.65,.49),1.52,(g,t)=>bin(g,t,false),.08);
  tag('後で見られる',stays,Z-.06,-1.59,.69);
  tag('後で消える',gone,Z-.06,1.56,.64,coral);
  for(let i=0;i<5;i++){
    const left=S.q(stays+.125*i),right=S.q(gone+.125*i);
    fx(left,'paper',.36,-.45);fx(right,'paper',.36,.45);
    art(left,Z+.43,pt(-1.62+(i-2)*.20,2.42+i*.067,-.06+i*.07),.74,
      (g,t)=>paper(g,t,3),-.27+.13*i);
    art(right,right+.86,t=>{
      const u=W.seg(t,right,right+.86);
      return pt(1.55+.42*Math.cos(i+3*u),3.48-2.03*u,1.07);
    },.67,(g,t)=>paper(g,t,3),t=>(t-right)*1.2-.3);
  }
  fx(gone+.75,'bin',.48,.30); sparks(stays,10,-1.58,2.26,.99,1.00);
  sparks(gone+.75,8,1.59,1.86,.98,.53,'paper');
  sparks(test,10,0,2.05,2.63,1.17);
  art(low,Z+.32,pt(-1.64,3.4,1.01),.56,(g,t)=>paper(g,t,0,'#FFF3CE',true),-.29);
  fx(low,'stamp',.48,-.23);W.cam.punch(low,.035,.30);
  sparks(low,7,-1.64,3.24,.81,.46);
}});
