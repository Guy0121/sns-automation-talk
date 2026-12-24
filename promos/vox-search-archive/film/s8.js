window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s8',lines:[8],build(S,W){
  const {A,Z,Q,pt,B,art,reception,paper,searchbox,tag,sparks,fx,coral}=W.archive(8,{d:12.0,dyaw:12,pitch:15,rate:-5.1});
  const erase=Q('消し方'),blank=Q('何だっけ'),query=Q('検索しますね'),again=Q('ええと');
  const returnAt=S.D-1.25;
  reception(A-.18,S.D+.8,(st,t)=>{
    if(t>=returnAt)return;
    st.eyes=t<blank?'dot':t<query?'wide':'happy';
    st.mouth=t<blank?'smile':t<query?'o':'grin';
    st.hands=[null,W.local(st,.66,1.34+W.hop(t-query,.4,.52),1.02)];
  });
  tag('消し方？',erase,blank+.26,-.82,2.86,coral);
  sparks(erase,8,-.68,2.29,1.08,.86,'paper');
  fx(blank,'latch',.40);sparks(blank,7,-.60,2.4,.85,.56);
  art(query,returnAt-.15,pt(0,3.2,1.42),1.32,(g,t)=>searchbox(g,t,t<again?'':'履歴の消し方'));
  fx(query,'key',.67);sparks(query,10,.40,3.06,1.98,.52,'key');
  art(again,returnAt-.17,t=>{
    const u=W.seg(t,again,returnAt-.17);
    return pt(1.05+.70*u,2.67-1.99*u,.98+.29*u);
  },.85,(g,t)=>paper(g,t,3),t=>.2+1.8*W.seg(t,again,returnAt-.17));
  fx(again,'paper',.51);sparks(again+.125,9,.84,2.22,1.02,.83,'paper');
  fx(returnAt,'swipe',.32);B.home({sound:false});
}});
