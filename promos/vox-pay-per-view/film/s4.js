window.SCENES.push({name:'s4',lines:[4],build(S,W){
  const {A,Z,Q,B,pt,card,stage,desk,tag,trail,tick}=W.booth(4,{d:11.4,h:1.84,rate:6});
  const peach=Q('メスのお尻'), sale1=Q('売れました'), boss=Q('偉い'), sale2=Q('これも売れた');
  desk(A-.1,Z+.62);stage(A-.1,Z+.62,'売れた写真');
  for(const [j,type,shown,sale] of [[0,'peach',peach,sale1],[1,'crown',boss,sale2]]){
    const x=-1.5+3*j;
    card(type,x,2.12,shown,Z+.53,1.65,t=>pt(x,2.22+W.hop(t-sale,.43,.31),.5));
    trail(shown+.125,8,x,2.12,1.01,.94,.125,.6*j);
    tick(sale,'photo_register',.57,j*3);
    tag('売約済',sale+.125,Z-.13,x,1.22,'stamp',59,j?'#0A8C83':'#D12867');
    B.hit(sale,1.04);
  }
  trail(sale1+.25,8,-1.47,1.22,.81,.57,.125,1.6);
  trail(sale2+.25,7,1.47,1.22,.81,.57,.125,1.6);
}});
