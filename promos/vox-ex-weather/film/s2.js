window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s2',lines:[2],build(S,W){
  const {A,Z,Q,person,cloud,glints,fx,art,pt,tag,sun,phone}=W.forecast(2);
  const jingle=Q('未練'),post=Q('写真'),me=Q('私の心'),rain=Q('局地的'),flood=Q('土砂降り');
  fx(jingle,'news',.57);
  art(A,Z+.5,t=>pt(-1.58,2.83+.09*Math.sin(t*4)),1.86,sun);
  person(.77,A,Z+.54,1.43,'host',(st,t)=>{
    st.eyes=t<me?'happy':t<flood?'wide':'sad';
    st.mouth=t<me?'smile':t<flood?'o':'wavy';
    st.y+=W.hop(t-me,.35,.26);
    st.hands=[W.local(st,-.87,1.6+.25*Math.sin(t*5),.4),null]
  });
  tag('未練予報',jingle,post,-1.48,1.11);
  glints(jingle+.25,9,-1.55,2.83,.94,.98);
  art(post,Z+.46,pt(-1.49,1.21,.83),1.28,(g,t)=>phone(g,t,true),-.13);
  fx(post,'lock_click');glints(post,5,-1.49,1.21,.65,.93);
  fx(me,'thud',.32);cloud(.8,3.38,me,Z+.5,1.18,me+.125);
  fx(rain,'swish',.35);fx(flood,'impact_small',.45);W.cam.punch(flood,.048,.24);
  glints(flood,4,.78,1.09,1.19,.76,'drip')
}});
