// 맵 기록장 (동훈님 2026-12-11 "맵에 몹정보를 다른맵으로 이동하더라도 유지 ... 리젠 또는 맵의 입구를 통해서 나오는 등", 12-12 '최근 8개 맵 + 기연동굴')
// 1) 떠났다 돌아오면 같은 몹이 그 자리에, 다친 몹은 비운 시간만큼 회복 2) 쓰러뜨린 자리는 바로 안 차고 regen초마다 출입구로 걸어 들어온다
// 3) 오래 비웠으면 돌아오자마자 gap초 간격으로 들어온다 4) 저장 파일(G.led)에 짧은 기록이 남아 불러온 뒤에도 되살린다
// 5) forget초 넘게 비우면 새로 채운다 6) 기억은 최근 8곳 7) 죽으면 기록장을 지운다
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text());if(m.text().startsWith('DBG'))console.log(m.text())});
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(400);
  const pair=await p.evaluate(()=>{paused=true;P.hp=P.maxHp=1e9;
    const plain=R=>(R.spawns||SPAWNS).filter(x=>x[0]!=='양민'&&!ledFac(x[0])&&x[1]>=3);
    for(const[k,R]of Object.entries(REGIONS))if(k.startsWith('pv_')&&!R.neutral&&R.edges&&R.edges.e&&ledMapOk(R.edges.e)){loadRegion(k);if(plain(REGION()).length)return{a:k,b:R.edges.e}}
    return null});
  ok(`시험할 맵 ${pair&&pair.a} → ${pair&&pair.b}`,!!pair);
  await p.evaluate(({a,b})=>{
    CVS.length=0;cvSpawn=()=>null;   // 우연히 지나가는 표국·상단 행렬이 습격받으면 같은 종류의 산적이 더 나와 숫자가 어긋난다 (약 1/6)
    window.fixP=()=>{if(!walkAt(P.x,P.y)){const q=pvNearWalk(P.x,P.y);P.x=q.x;P.y=q.y}};
    window.go=id=>{regionJump(id,20.5,20.5);paused=true;fixP()};
    window.run=sec=>{for(let t=0;t<sec;t+=1/30)update(1/30)};
    window.lcnt=()=>mobs.filter(m=>m.kind===LKIND&&m.hp>0).length;
    window.lfill=()=>{for(let i=0;i<40;i++)spawnTick()};
    window.LCAP=()=>Math.max(...(REGION().spawns||SPAWNS).filter(x=>x[0]===LKIND).map(x=>x[1]));
    go(a);mobs=[];lfill();   // 이 맵에서 실제로 다 차는 보통 몹 종류를 고른다
    window.LKIND=[...new Set((REGION().spawns||SPAWNS).map(x=>x[0]))].find(k=>k!=='양민'&&!ledFac(k)&&(window.LKIND=k,LCAP()>=3&&lcnt()===LCAP()))},pair);
  ok(`시험할 몹 ${await p.evaluate(()=>LKIND)}`,await p.evaluate(()=>!!LKIND));
  // 1. 같은 몹·자리·회복, 쓰러뜨린 자리는 비어 있다
  let r=await p.evaluate(({a,b})=>{go(a);mobs=[];lfill();const L=mobs.filter(m=>m.kind===LKIND);window.n0=L.length;
    for(const m of L.slice(0,3)){m.hp=0}mobs=mobs.filter(m=>m.hp>0);window.T228H=L[3];T228H.hp=Math.round(T228H.maxHp*.5);window.T228P={x:T228H.x,y:T228H.y};
    go(b);const rec=G.led.maps[a];return{n0,cap:LCAP(),debt:rec&&rec.debt[LKIND],list:rec&&rec.list.length,keep:Object.keys(PURSUE_KEEP).includes(a)}},pair);
  ok(`떠날 때 기록 (처음 ${r.n0}/${r.cap}, 빈 자리 ${r.debt}, 기록 ${r.list}마리, 살아 있는 채 보관 ${r.keep})`,r.n0===r.cap&&r.debt===3&&r.list>0&&r.keep);
  r=await p.evaluate(({a})=>{G.led.t+=12;go(a);lfill();const L=REGION()._led;return{same:mobs.includes(T228H),moved:Math.hypot(T228H.x-T228P.x,T228H.y-T228P.y),hp:T228H.hp/T228H.maxHp,n:lcnt(),n0,hold:L&&L.hold[LKIND],fast:L&&L.fast}},pair);
  ok(`돌아오면 같은 몹이 그 자리에, 비운 12초만큼 회복 (같은 몹 ${r.same}, 자리 ${r.moved.toFixed(2)}, 생명 ${r.hp.toFixed(2)})`,r.same&&r.moved<.01&&r.hp>.5&&r.hp<.7);
  ok(`쓰러뜨린 3자리는 아직 비어 있다 (지금 ${r.n}/${r.n0}, 묶인 자리 ${r.hold}, 바로 풀림 ${r.fast})`,r.n===r.n0-3&&r.hold===3&&r.fast===0);
  r=await p.evaluate(()=>{const L=REGION()._led;const before=lcnt();let e=null,gd=99;
    for(let t=0;t<L.rg+6&&!e;t+=1/30){update(1/30);e=mobs.find(m=>m.ledIn&&m.kind===LKIND)}
    if(e)gd=Math.min(...REGION().gates.filter(g=>g.to&&!g.door).map(g=>Math.hypot(g.x-e.x,g.y-e.y)));
    return{before,after:lcnt(),inn:mobs.filter(m=>m.ledIn&&m.kind===LKIND).length,gd,goal:e&&Math.hypot(e.home.x-e.x,e.home.y-e.y),rg:L.rg}});
  ok(`${r.rg}초 뒤 한 자리가 풀려 출입구에서 걸어 들어온다 (${r.before} → ${r.after}, 출입구로 온 몹 ${r.inn}, 출입구와 거리 ${r.gd.toFixed(1)}, 갈 곳까지 ${r.goal&&r.goal.toFixed(1)})`,r.after===r.before+1&&r.inn===1&&r.gd<2.5&&r.goal>0);
  // 3. 오래 비우면 돌아오자마자 gap초 간격으로
  r=await p.evaluate(({a,b})=>{mobs=mobs.filter(m=>m.kind!==LKIND);go(b);G.led.t+=LEDGER.forget-10;go(a);lfill();const L=REGION()._led;const n1=lcnt(),f0=L.fast,l0=L.left;run(LEDGER.gap*l0+10);return{f0,l0,n1,fast:L&&L.fast0,left:L&&L.left,n2:lcnt(),cap:LCAP()}},pair);
  ok(`오래 비운 맵: 돌아온 순간 ${r.n1}, 비운 동안 풀린 자리 ${r.f0}/${r.l0}가 gap 간격으로 들어와 ${r.n2}/${r.cap}`,r.n1===0&&r.f0===r.l0&&r.n2===r.cap);
  // 4. 저장 → 불러오기(살아 있는 몹 없이 짧은 기록으로)
  r=await p.evaluate(({a,b})=>{lfill();const L=mobs.filter(m=>m.kind===LKIND);L[0].hp=Math.round(L[0].maxHp*.3);window.n4=lcnt();go(b);saveGame(true);
    const s=JSON.parse(localStorage.getItem(SAVE_KEY)||STORE.get(SAVE_KEY));const rec=s.G.led&&s.G.led.maps[a];
    pursueClear();G.led=s.G.led;go(a);lfill();const lo=mobs.filter(m=>m.kind===LKIND&&m.hp<m.maxHp*.5).length;return{saved:!!rec,bytes:JSON.stringify(s.G.led).length,n:lcnt(),n4,lo}},pair);
  ok(`저장 파일에 기록장이 남고(${r.bytes}바이트) 불러온 뒤 짧은 기록으로 되살린다 (${r.n}/${r.n4}, 다친 몹 ${r.lo})`,r.saved&&r.n===r.n4&&r.lo===1);
  // 5. forget초 넘게 비우면 새로 채운다
  r=await p.evaluate(({a,b})=>{for(const m of mobs.filter(m=>m.kind===LKIND).slice(0,3))m.hp=0;mobs=mobs.filter(m=>m.hp>0);go(b);G.led.t+=LEDGER.forget+1;go(a);lfill();return{led:!!REGION()._led,n:lcnt(),cap:LCAP()}},pair);
  ok(`${'forget'}초 넘게 비우면 잊고 새로 채운다 (묶음 ${r.led}, ${r.n}/${r.cap})`,!r.led&&r.n===r.cap);
  // 6. 기억은 최근 8곳
  r=await p.evaluate(()=>{const ids=Object.keys(REGIONS).filter(k=>k.startsWith('pv_')&&ledMapOk(k)).slice(0,11);for(const id of ids){go(id);lfill()}return{n:G.led.order.length,keys:Object.keys(G.led.maps).length,keep:Object.keys(PURSUE_KEEP).filter(k=>!pursueAllMap(k)).length,first:G.led.order.includes(ids[0])}});
  ok(`최근 8곳만 기억 (순서 ${r.n}, 기록 ${r.keys}, 살아 있는 보관 ${r.keep}, 맨 처음 맵 ${r.first})`,r.n===8&&r.keys===8&&r.keep<=8&&!r.first);
  // 7. 죽으면 지운다
  r=await p.evaluate(()=>{runHooks('died',{},'시험');return G.led});
  ok(`죽으면 기록장을 지운다 (${r})`,!r);
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no errors');await b.close();
})();
