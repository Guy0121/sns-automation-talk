window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s2',lines:[2],build(S,W){
  const {A,Z,Q,pt,art,searchbox,sock,paper,scope,tag,sparks,fx,ink,coral}=W.archive(2,{dyaw:-16,pitch:18,d:11.1});
  const last=Q('最後'),feet=Q('靴下'),monster=Q('妖怪'),remember=Q('調べた'),what=Q('答え');
  art(A,Z+.48,pt(0,3.3,.28),1.24,(g,t)=>searchbox(g,t,t<feet?'検索履歴':'片方の靴下　妖怪'));
  art(last,Z+.41,pt(-1.37,1.71,.35),1.25,(g,t)=>paper(g,t,4),-.21);
  fx(last,'latch',.46);sparks(last,8,0,3.27,2.1,.33,'key');
  art(feet,Z+.53,t=>pt(.30+.22*Math.sin(4*t),1.84+.13*Math.sin(5*t)+W.hop(t-monster,.54,.58),.81),2.13,sock);
  fx(feet,'paper',.54);sparks(feet,9,.34,2.09,1.27,1.12,'paper',.18);
  fx(monster,'stamp',.56);W.cam.punch(monster,.032,.29);
  tag('架空の妖怪',monster,what,1.16,.91,coral);
  sparks(remember,8,-.94,1.67,.93,1.22);
  art(what,Z+.42,pt(1.43,1.86,1.44),1.45,(g,t)=>scope(g,0,0,1.35,ink),t=>-.21+.20*Math.sin(t*6));
  tag('答えは？',what,Z+.28,1.16,.72);
  sparks(what,8,1.38,1.88,.89,1.03);
}});
