// 짐승 그림 (2026-12-24 동훈님 "동물들도 새로 그리자"): 8종 모두 그림으로 그려지고, 상태마다 알맞은 장을 쓰고, 발은 간 거리로 넘어가며, 말을 타면 안장에 앉는다
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));
  const url='file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?touch&noacad';
  const start=async q=>{await p.goto(url+q);await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing)};
  await start('');
  const kinds=await p.evaluate(()=>[...new Set(Object.values(MOBS).map(d=>d.beast).filter(Boolean))]);
  await p.waitForFunction(k=>k.map(beastOk).every(Boolean),kinds,{timeout:15000});
  const r=await p.evaluate(kinds=>{const bad=[];
    for(const k of kinds){const[w,h,ax,ay]=BPT[k],im=PAINT['an_'+k];if(im.naturalWidth!==w*8||im.naturalHeight!==h||ax>w||ay>h)bad.push(k+' 크기');
      const c=document.createElement('canvas');c.width=w*8;c.height=h;const g=c.getContext('2d');g.drawImage(im,0,0);
      for(let i=0;i<8;i++){const d=g.getImageData(i*w,0,w,h).data;let n=0,gr=0;for(let q=0;q<d.length;q+=4){if(d[q+3]>200)n++;if(d[q+3]>120&&d[q+1]>d[q]+60&&d[q+1]>d[q+2]+60)gr++}if(n<w*h*.12||gr>8)bad.push(k+i+' '+n+'/'+gr)}}
    const F=(k,o)=>beastFrame({x:5,y:5,bob:0,d:{beast:k},...o},k,50),t0=time;time=0;
    const o={wolf:[F('wolf',{}),F('wolf',{wind:.2}),F('wolf',{swing:.1})],deer:[F('deer',{}),F('deer',{swing:.1})]};time=7;o.graze=F('deer',{});o.noGraze=F('tiger',{});
    // 달리기: 한 칸씩 가면 장이 바뀌고, 제자리에서 시간만 가면 안 바뀐다
    const e={x:5,y:5,bob:0,moving:true,d:{beast:'horse'}},S=new Set();wkOf(e).slow=false;for(let i=0;i<20;i++){e.x+=.2;S.add(beastFrame(e,'horse',82))}o.run=[...S].sort();
    const f0=beastFrame(e,'horse',82);time+=.05;o.still=beastFrame(e,'horse',82)===f0;const w={...e,bob:0},W=new Set();wkOf(w).slow=true;for(let i=0;i<20;i++){w.x+=.1;W.add(beastFrame(w,'horse',82))}o.walk=[...W].sort();time=t0;
    return{bad,o}},kinds);
  ok(`짐승 ${kinds.length}종 그림 여덟 장씩 `+r.bad.join(', '),kinds.length===8&&!r.bad.length);
  ok('상태마다 장이 맞다 '+JSON.stringify(r.o),r.o.wolf.join()==='0,6,7'&&r.o.deer.join()==='0,5'&&r.o.graze===6&&r.o.noGraze===0&&r.o.run.join()==='3,4,5'&&r.o.walk.join()==='0,1,2'&&r.o.still);
  // 말 타기: 주인공이 말 등 높이에 앉는다 (그림 말 + 안장), 내리면 그대로 선다
  const q=await p.evaluate(()=>{const a=mkAlly('pet','말',P.x,P.y);allies.push(a);P.ride=a;let up=null;const o=drawFighter;drawFighter=(e,h)=>{if(e===P&&up==null)up=ctx.getTransform().f;return o(e,h)};const f0=ctx.getTransform().f;const done=rideDraw(),k=ctx.getTransform().a;drawFighter=o;P.ride=null;return{done,up:(f0-up)/k,off:rideDraw()}});
  ok('말 등에 앉는다 '+JSON.stringify(q),q.done&&q.up>15&&q.up<45&&!q.off);
  await p.evaluate(()=>{mobs.length=0;Object.keys(MOBS).filter(k=>MOBS[k].beast&&!MOBS[k].cart).forEach((k,i)=>{const m=mkMob(k,P.x+(i%2?2:-2)+(i>>1)*2-3,P.y-(i%2?2:-2)+(i>>1)*2-3);mobs.push(m)})});await p.waitForTimeout(500);
  await p.screenshot({path:require('path').join(__dirname,'shots/t244_beast.png')});
  const p2=await (await b.newContext()).newPage();p2.on('pageerror',e=>errs.push('PE2 '+e.message));await p2.goto(url+'&gfx=old');await p2.waitForFunction(()=>typeof loadRegion==='function');ok('?gfx=old면 예전 코드 그림',await p2.evaluate(()=>!beastOk('wolf')));
  ok('오류 없음 '+errs.join(' | ').slice(0,300),!errs.length);
  await b.close()})();
