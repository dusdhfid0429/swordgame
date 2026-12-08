// 2026-12-01 끊김 줄이기 (동훈님 "히치 발생하는 컨텐츠들 최적화, 맵이동·전투 연출"): src/g_hitch.js
// 1) 맵 이동 뒤 바닥 풀포기는 일꾼이 획 목록까지 만들고, 받는 쪽은 프레임마다 나눠 긋는다 (한 번에 긋지 않는다)
// 2) 계절 겹이 막 생길 때는 일꾼에서 굽고, 결과는 바로 구운 것과 같다
// 3) 출입구 이동 암전은 새 맵 첫 프레임을 그린 뒤에 걷히고, 그동안 바닥 미리보기도 일꾼이 굽는다
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:420,height:820}});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad&touch');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(500);
  // 1. 풀포기 획은 일꾼이 계산해 납작한 목록으로 보내고, 받는 쪽은 프레임마다 4ms씩 나눠 긋는다 (받은 그 작업에서 다 긋지 않는다)
  let r=await p.evaluate(async()=>{paused=true;const o={enc:0,hand:0,steps:0,maxStep:0};const pso=pixSlicedOps,pd=pixDone,ps=pixSliced,er=encRun;
    pixSlicedOps=function(c,d,gw,gh,ops,done){if(ops&&ops.code)o.enc=ops.code.length;return pso(c,d,gw,gh,ops,done)};
    pixDone=function(){const t=performance.now();const r=pd.apply(this,arguments);o.hand=Math.max(o.hand,performance.now()-t);return r};
    pixSliced=function(){o.main=1;return ps.apply(this,arguments)};
    encRun=function(g,e,ms){const t=performance.now();const r=er(g,e,ms);o.steps++;o.maxStep=Math.max(o.maxStep,performance.now()-t);return r};
    for(const k in GROUND)delete GROUND[k];loadRegion('hq_hwasan');const src=ground.src||ground;const t=performance.now();while((src.baking||HITCH_PEND)&&performance.now()-t<8000)await new Promise(r=>setTimeout(r,20));
    pixSlicedOps=pso;pixDone=pd;pixSliced=ps;encRun=er;paused=false;o.fresh=decoFresh('bake')&&decoFresh('gae');return o});
  ok(`풀포기 획은 일꾼이 계산 (${r.enc}칸, 층 최신 ${r.fresh}), 받는 작업 ${r.hand.toFixed(1)}ms, ${r.steps}번에 나눠 긋기 (한 번 최대 ${r.maxStep.toFixed(1)}ms), 받은 쪽에서 획 계산 ${!!r.main}`,r.fresh&&r.enc>10000&&!r.main&&r.hand<40&&r.steps>=3&&r.maxStep<40);
  // 2. 계절 겹: 막 생기는 옅은 겹은 일꾼에서, 결과는 바로 구운 것과 같다
  r=await p.evaluate(async()=>{paused=true;const sg=seasonGround;seasonGround=()=>{};const c=ground;
    const sync=mkSeaLayer(c,'fall');const a=sync.getContext('2d').getImageData(0,0,sync.width,sync.height).data;
    c._sl={};const sent=seaLater(c,'fall');const ph=c._sl.fall===1;const t=performance.now();while(c._sl.fall===1&&performance.now()-t<8000)await new Promise(r=>setTimeout(r,20));
    const L=c._sl.fall,d=L.getContext('2d').getImageData(0,0,L.width,L.height).data;let diff=0;for(let i=0;i<a.length;i++)if(a[i]!==d[i])diff++;seasonGround=sg;paused=false;return{sent,ph,diff,n:a.length}});
  ok(`계절 겹 일꾼에 맡김 ${r.sent}, 굽는 동안 자리표 ${r.ph}, 바로 구운 것과 차이 ${r.diff}/${r.n}`,r.sent&&r.ph&&r.diff===0);
  // 3. 출입구 암전: 이동 직후(같은 작업 안)에는 아직 검고, 새 맵이 다 준비된 뒤 걷힌다 (2026-12-08 로딩 화면, t224에서 자세히)
  r=await p.evaluate(async()=>{const g=REGION().gates.find(g=>!g.door&&g.gyc==null);P.traveling=0;let at=null,busyAtOff=null;const er=enterRegion;
    enterRegion=function(){const v=er.apply(this,arguments);queueMicrotask(()=>{at=FADE.classList.contains('on')});return v};travel(g);
    const t=performance.now();while(at===null&&performance.now()-t<3000)await new Promise(r=>setTimeout(r,5));
    while(FADE.classList.contains('on')&&performance.now()-t<12000)await new Promise(r=>setTimeout(r,5));busyAtOff=loadBusy();
    enterRegion=er;return{at,busyAtOff,after:FADE.classList.contains('on'),traveling:P.traveling}});
  ok(`이동 직후 암전 유지 ${r.at}, 걷힐 때 남은 일 없음 ${!r.busyAtOff}, 걷힘 ${!r.after}, 이동 끝 ${!r.traveling}`,r.at===true&&!r.busyAtOff&&!r.after&&!r.traveling);
  if(errs.length){console.log('ERRORS');console.log(errs.join('\n'))}await b.close()})();
