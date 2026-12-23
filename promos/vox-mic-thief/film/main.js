(async()=>{
 const sample='二択のはへ／被害話再犯¢失恋相談話泥棒現行犯押収証拠品法廷寸劇実験模式図報酬質問例雑学好み自分選択満額平均研究裁判長答俺早閉廷木槌話好き損誰何再犯第号被告席彼氏昨日振退屈猿口金額側少マイクわかるまでセントあなたならどっちを選ぶ気持ちお金いくら上限自分の話ために？！！ドンガシッスッバンピタダッシンパッポンカチズバンガン¢％0123456789×＝＋−…・（）Tamir & Mitchell';
 for(const f of FILM.fonts) await document.fonts.load(f,sample);
 STUDIO.define({bpm:120,fonts:FILM.fonts,build(S){
  const C=comic(S),{g,K,R,W,G,rect,type,at,step,kick}=C,D=S.D;
  const pages=[],sounds=[],shots=[],accents=[];
  const starts=S.L.map((l,i)=>i?S.q(l.t0-.18):0);
  S.L.forEach((l,i)=>{
   S.cue('L'+(i+1),l.t0);
   const A=starts[i],Z=starts[i+1]||D;
   const kw=w=>S.q(S.kw(i,w));
   const fx=(a,type,gain=.38,pitch=0)=>{sounds.push({type,t:a,gain,pitch});return a};
   const hit=(a,name='stamp',amp=1)=>{fx(a,name,.53);accents.push([a,amp]);return a};
   const caps=FILM.captions[i];if(caps.join('').replaceAll('/','')!==l.text)throw Error('caption '+i);
   let pos=0;
   for(const [j,str] of caps.entries()){
    let a=A,offset=0;
    for(const p of l.phrases){if(pos===offset){a=j?S.q(p.t0-.07):A;break}offset+=p.text.length}
    pos+=str.replaceAll('/','').length;
    const block=document.createElement('div'),rows=str.split('/');
    block.className='caption';block.dataset.cap=i;
    block.style.fontSize=Math.min(95,Math.floor(826/Math.max(...rows.map(s=>s.length))))+'px';
    block.innerHTML='<div class="sheet">'+rows.map(s=>s.replace(FILM.emphasis,'<em>$&</em>')).join('<br>')+'</div>';
    document.body.appendChild(block);pages.push({a,block});
    fx(a,'card_flip_tick',.27,j*2);
   }
   // The dots running down the two outer rails mark each beat subdivision in the drawing.
   const ticks=[];
   for(let a=S.qUp(A);a<Z-.06;a+=S.B/4){
    if(i===6 && a<kw('十七') || i===4 && a>=kw('どっち'))continue;
    if((a*8)%2===0 || (a*8)%4===1){
     ticks.push(a);fx(a,(a*8)%4===0?'sel':'glance',.14,((a*8)%8)-4);
    }
   }
   shots.push({A,Z,ticks,draw:scenes[i](C,{S,A,Z,kw,fx,hit,q:S.q})});
  });
  FILM.music.forEach(([name,i,w])=>S.cue(name,S.q(S.kw(i,w))));
  S.cue('end',D);
  // Keep the two strongest accents if a panel, prop and edge tick coincide.
  const hits=new Map();
  for(const ev of sounds){
   if(!hits.has(ev.t))hits.set(ev.t,[]);
   hits.get(ev.t).push(ev);
  }
  for(const batch of hits.values())for(const e of batch.sort((a,b)=>b.gain-a.gain).slice(0,2))S.sfx(e.type,e.t,{gain:e.gain,pitch:e.pitch});
  S.frame(t=>{
   const i=starts.findLastIndex(a=>a<=t),shot=shots[i];
   const active=t>D-1.4?0:pages.findLastIndex(p=>p.a<=t);
   pages.forEach(({a,block},j)=>{
    block.style.display=active===j?'block':'none';
    if(active===j){let k=j===0?0:kick(t,a,.085);block.style.transform='translateY('+(-14*k)+'px) scale('+(1-.05*k)+')'}
   });
   const force=accents.reduce((s,[a,w])=>s+w*kick(t,a,.085),0);
   rect(0,0,1080,1920,K);
   g.save();g.beginPath();g.rect(24,27,1032,1866);g.clip();
   rect(0,0,1080,1920,W);
   const p=t-shot.A,shift=i?80*kick(t,shot.A,.058):0;
   at(540+shift+Math.sin(t*109)*force*17,968+Math.sin(t*77)*force*12,1+.04*force,.012*Math.sin(t*51)*force,()=>{
    g.translate(-540,-968);shot.draw(t,p);
   });
   g.restore();
   let a=shot.ticks.findLast(x=>x<=t);
   for(let j=0;j<11;j++){
    let size=j===(Math.round(a*8)%11)?13:4;
    for(let x of [12,1068])rect(x-4,706+j*45,8,size*2,j%3?W:R);
   }
   const caption=i>=3&&i<=5?'二択の例　'+FILM.source:i===6?FILM.source:i===2?'実験へ　／　法廷は寸劇':'失恋相談　／　寸劇';
   rect(121,1437,838,66,K);type(caption,540,1467,31,W,null);
  });
 }})
})().catch(e=>{window.__initError=e.stack})
