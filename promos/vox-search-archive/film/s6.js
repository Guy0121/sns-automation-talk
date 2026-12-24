window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s6',lines:[6],build(S,W){
  const {A,Z,Q,pt,art,paper,cabinet,folder,tag,sparks,fx,cream,yellow,mint,coral}=W.archive(6,{d:11.35,dyaw:13,rate:-5.9,pitch:17});
  const contents=Q('中身'),blank=Q('出て'),loc=Q('どこに'),remember=Q('覚えて');
  art(A,Z+.53,pt(1.11,2.03,.49),1.93,(g,t)=>cabinet(g,t,t<loc?-1:1),.08);
  art(A,loc+.78,t=>{
    let u=W.seg(t,loc,loc+.72);
    return pt(-1.47+.42*u,2.12-.89*u+.092*Math.sin(t*5),.72);
  },1.51,(g,t)=>paper(g,t,4,cream,t>=blank),t=>-.18-.42*W.seg(t,loc,loc+.75));
  tag('中身',contents,loc,-1.5,.91,coral);fx(blank,'paper',.50);
  sparks(contents,10,-1.48,2.14,.98,1.09,'paper',-.3);
  art(loc,Z+.52,t=>pt(-1.33+.44*W.seg(t,loc,loc+.36),1.99+W.hop(t-loc,.40,.32),1.13),1.17,
    (g,t)=>folder(g,t,'黄色い棚',yellow,1),-.1);
  tag('保存先',loc,Z+.28,1.1,.52,mint);
  fx(loc,'latch',.67,.36);W.cam.punch(loc,.034,.31);
  sparks(loc,12,1.15,2.07,1.02,1.31,'latch',.30);
  sparks(remember,10,-1.00,1.97,.96,.67,'key',-.2);
}});
