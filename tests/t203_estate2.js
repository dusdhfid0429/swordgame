// 문파 창설 3마디 이어서 (동훈님 2026-11-29): 현판 때 지원자·자질, 개파 무공(방계 비전 불가·이탈 유출 원한), 해마다 월봉·성장·지원자, 월봉 모자라면 떠남, 장원 습격과 상주 제자 방어, 문주 지도
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const p=await b.newPage({viewport:{width:420,height:820}});
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  p.on('dialog',d=>d.type()==='prompt'?d.accept('청운문'):d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  // 1) 화산파에서 이탈해 개파 → 장원 → 현판: 지원자 둘
  const r1=await p.evaluate(()=>{paused=true;loadRegion('pv_henan');P.sect='hwasan';P.srank={hwasan:2};P.merit={hwasan:0};P.realm=3;P.fame=150;P.silver=30000;
    const S=SECTS.hwasan,hi=S.arts.find(a=>a.hi).id,lo=S.arts.find(a=>!a.hi).id;window.XHI=hi;window.XLO=lo;for(const id of[hi,lo])P.arts[id]={p:999,f:ARTS[id].forms.map(()=>true)};
    act('fask:ital');act('fgo:ital');const T=estTowns();window.TT=T.find(id=>REGIONS[id].city==='town')||T[0];act(`ebuy:${TT}:small`);enterRegion(estId(TT),20.5,36.2);act('ehyeon');
    return{named:P.own.named,apps:(P.own.apps||[]).map(a=>a.name+':'+ESTATE.q[a.q][0]),html:estStewardDlg()}});
  ok(`현판 → 지원자 ${r1.apps.join(', ')} · 집사 창에 지원자·개파 무공`,r1.named===1&&r1.apps.length===2&&r1.html.includes('erecruit:0')&&r1.html.includes('개파 무공'));
  // 2) 개파 무공: 출사였다면 사문 고급 무공은 못 전한다 / 이탈은 사문 무공을 전하면 원한
  const r2=await p.evaluate(()=>{P.own.mode='chul';const chulHi=estArtWhy(XHI),chulLo=estArtWhy(XLO);P.own.mode='ital';const g0=repOwn('hwasan');act('eart:'+XHI);
    return{chulHi,chulLo,arts:P.own.arts.slice(),d:repOwn('hwasan')-g0,notAll:estArtWhy(Object.keys(ARTS).find(id=>!P.arts[id]&&!ARTS[id].base))}});
  ok(`출사라면 고급 무공 '${r2.chulHi}' · 일반 무공 가능 · 이탈은 유출 원한 ${r2.d} · 안 익힌 무공 '${r2.notAll}'`,/비전/.test(r2.chulHi)&&r2.chulLo===''&&r2.arts.length===1&&r2.d===-20&&/끝 초식/.test(r2.notAll));
  // 3) 둘을 받고 한 해: 월봉, 성장, 새 지원자
  const r3=await p.evaluate(()=>{act('erecruit:0');act('erecruit:0');const D=estDis(),x0=D.map(d=>d.lv*100+d.xp),s0=P.silver;Math.random=(r=>()=>.99)(Math.random);runHooks('newYear');
    return{n:D.length,paid:s0-P.silver,grew:D.every((d,i)=>d.lv*100+d.xp>x0[i]),apps:P.own.apps.length,rank:estRank(D[0]),raid:P.own.raid}});
  ok(`제자 ${r3.n} · 월봉 ${r3.paid} · 모두 성장 ${r3.grew} · 새 지원자 ${r3.apps} · '${r3.rank}'`,r3.n===2&&r3.paid===40&&r3.grew&&r3.apps===2&&/삼류 제자/.test(r3.rank)&&!r3.raid);
  // 4) 문주 지도: 낮에 장원에 있으면 경험이 오른다
  const r4=await p.evaluate(()=>{tod=.5;const D=estDis(),x0=D.map(d=>d.lv*100+d.xp);runHooks('tick',ESTATE.grow.teach+1);return D.every((d,i)=>d.lv*100+d.xp>x0[i])});
  ok(`문주 지도로 성장 ${r4}`,r4);
  // 5) 습격: 산적 떼 + 두목 → 상주 제자가 맞서 싸운다 → 물리치면 명성
  const r5=await p.evaluate(async()=>{P.own.raid=1;enterRegion(TT,ESTATE.gate[0],ESTATE.gate[1]+1.6);enterRegion(estId(TT),20.5,20);await new Promise(r=>setTimeout(r,600));
    const R=mobs.filter(m=>m.estRaid),res=allies.filter(a=>a.res),d0=res.map(a=>Math.min(...R.map(m=>dist(a,m))));
    for(const m of R){m.hp=m.maxHp=99999;m.atk=0}for(let t=0;t<30*10;t++)for(const a of allies)updateAlly(a,1/30);
    const d1=res.map(a=>Math.min(...R.map(m=>dist(a,m)))),hit=R.some(m=>m.hp<99999);const f0=P.fame;for(const m of R)m.hp=0;runHooks('tick',.1);
    return{dbg:JSON.stringify({res:res.length,modes:res.map(a=>a.mode),d0,d1,ally:allies.length}),n:R.length,boss:R.some(m=>m.kind==='산적두목'),closer:d1.every((d,i)=>d<d0[i]||d<1.5),hit,fame:P.fame-f0,on:P.own.raidOn}});
  ok(`습격 산적 ${r5.n}명(두목 ${r5.boss}) · 제자들이 다가가 싸움 ${r5.closer}/${r5.hit} · 격퇴 명성 +${r5.fame} ${r5.dbg}`,r5.n>=3&&r5.boss&&r5.closer&&r5.hit&&r5.fame===15&&!r5.on);
  // 6) 월봉이 모자라면 장원 제자 한 명이 떠난다
  const r6=await p.evaluate(()=>{P.silver=0;const n0=estDis().length;runHooks('newYear');return{n0,n1:estDis().length,al:allies.filter(a=>a.did).length}});
  ok(`월봉 모자람: 제자 ${r6.n0} → ${r6.n1}`,r6.n1===r6.n0-1&&r6.al===r6.n1);
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close();
})();
