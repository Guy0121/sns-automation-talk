window.SCENES = window.SCENES || [];
window.SCENES.push({name:'s3',lines:[3],build(S,W){
 const {A,Z,pt,photo,Q,B,tag,podium,isl,trail,tick}=W.booth(3,{d:12.5,h:2,pitch:12,dyaw:13,rate:-5});
 const student=Q('学生に'),first=Q('日用品'),clean=Q('きれい'),dirty=Q('茶色'),sticky=Q('ベッタベタ');
 B.crowd({isl,n:5,cols:5,du:1.24,s:.67,v0:2.05,t0:student,
    mood(st,m,t){st.yaw+=Math.PI;st.y+=W.hop(t-sticky-m.k*.085,.31,.3);return st},out:Z+.45});
 for(const x of [-1.55,1.55]){
   const a=x<0?first:first+.375,mark=x<0?clean:dirty;
   podium(x,1.18,x<0?'#28BA9C':'#E55D67',a);
   photo(x,2.1,a+.125,Z+.6,x>0,x<0?'clock':'cup',1.74);
   tag(x<0?'きれい':'ベタベタ',mark,Z-.05,x,3.8,'bubble',52);
   trail(mark+.125,7,x,2.11,1.25,1.52)
 }
 W.cam.key(sticky,{d:11.3},.45);B.hit(sticky,1.45);tick(sticky,'boing',.35);
}});
