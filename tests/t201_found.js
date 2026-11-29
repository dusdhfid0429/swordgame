// 문파 창설 1마디 (동훈님 2026-11-29, 출사·이탈 두 길): 출사 조건·방계 우호·세력, 이탈 파문·마교→사파·임무 정리·회수조·원한 풀림, 낭인 개파
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const p=await b.newPage({viewport:{width:420,height:820}});
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  let sectName='청운문';p.on('dialog',d=>d.type()==='prompt'?d.accept(sectName):d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  const setup=sid=>p.evaluate(sid=>{paused=true;loadRegion('pv_henan');mobs=[];P.sect=sid;P.sectName=null;P.own=null;P.rep=null;P.realm=3;P.fame=150;P.merit={};P.mtot={};P.srank={};if(sid){P.merit[sid]=400;P.srank[sid]=0}P.quests=[];
    for(let y=4;y<36;y++)for(let x=4;x<36;x++)if(walk(x,y)&&walk(x+1,y)&&walk(x,y+1)){P.x=x+.5;P.y=y+.5;return}},sid);
  // 1) 출사: 직위가 모자라면 막힌다 → 직위 2면 장문인 창에 '출사를 청한다' → 확인 → 개파
  await setup('hwasan');
  const r1=await p.evaluate(()=>{const lo=sectDetail(SECTS.hwasan,true),why=foundWhy('chul');P.srank.hwasan=2;const hi=sectDetail(SECTS.hwasan,true);
    act('fask:chul');const ask=sectDetail(SECTS.hwasan,true);act('fgo:chul');
    return{lo:lo.includes('fask:chul')&&/disabled/.test(lo.split('fask:chul')[1].slice(0,40)),why,hi:hi.includes('출사를 청한다'),ask:ask.includes('fgo:chul'),sect:P.sect,name:P.sectName,own:P.own,merit:P.merit.hwasan,rep:repSect('hwasan'),pf:pfac(),tag:foundTag(),arts:Object.keys(P.arts).length}});
  ok(`출사 막힘(${r1.why}) → 직위 2면 청할 수 있다 · 확인 칸`,r1.lo&&/이상이어야/.test(r1.why)&&r1.hi&&r1.ask);
  ok(`출사 개파: ${r1.name} · ${r1.tag} · 공적 400→${r1.merit} · 화산파 우호 ${r1.rep} · 세력 ${r1.pf}`,r1.sect==='own'&&r1.name==='개파 준비 중'&&r1.own.named===0&&r1.own.mode==='chul'&&r1.merit===100&&r1.rep===40&&r1.pf==='정'&&r1.tag==='화산파 방계');
  // 2) 천마신교는 출사를 허락하지 않는다. 이탈: 파문, 세력은 사파, 마교 임무 사라짐, 원한
  await setup('cheonma');sectName='흑풍문';
  const r2=await p.evaluate(()=>{const why=foundWhy('chul');P.quests.push({n:'[마교] 시험',kind:'kill',mob:['x'],cnt:1,have:0,sect:'cheonma',merit:10,key:'cheonma:t'},{n:'객잔 의뢰',kind:'kill',mob:['x'],cnt:1,have:0,key:'b:t'});
    const ui=foundHtml();act('fask:ital');const ask=foundHtml();act('fgo:ital');
    return{why,ui:ui.includes('fask:ital'),ask:ask.includes('파문'),own:P.own,pf:pfac(),q:P.quests.map(q=>q.n),grudge:repOwn('cheonma'),tag:foundTag()}});
  ok(`천마신교 출사 불가: ${r2.why}`,/허락하지 않는다/.test(r2.why));
  ok(`이탈 개파: ${r2.tag} · 세력 ${r2.pf} · 남은 임무 ${r2.q.join(',')} · 원한 ${r2.grudge}`,r2.ui&&r2.ask&&r2.own.mode==='ital'&&r2.own.pamun===1&&r2.pf==='사'&&r2.q.length===1&&r2.q[0]==='객잔 의뢰'&&r2.grudge<=-20&&/파문/.test(r2.tag));
  // 3) 해가 바뀌면 회수조가 온다 (마교 무인, 쫓아오는 추살 표지)
  const r3=await p.evaluate(async()=>{FOUND.ital.delay=0;mobs=[];playing=true;runHooks('newYear');await new Promise(r=>setTimeout(r,80));
    const sq=mobs.filter(m=>m.samun==='cheonma');return{n:sq.length,hunt:sq.every(m=>m.hunt&&m.angry&&m.sect==='cheonma'),foe:sq.every(m=>mobFoeP(m)),follow:sq.length&&pursueMode(sq[0])}});
  ok(`회수조 ${r3.n}명 · 추살 표지 ${r3.hunt} · 적 ${r3.foe} · 맵 이동 ${r3.follow}`,r3.n>=2&&r3.hunt&&r3.foe&&r3.follow==='follow');
  // 4) 원한이 옅어지면 파문이 거두어지고 회수조가 그친다
  const r4=await p.evaluate(async()=>{mobs=[];P.rep.sect.cheonma=-5;P.rep.fac['마']=0;runHooks('newYear');await new Promise(r=>setTimeout(r,80));return{pamun:P.own.pamun,n:mobs.filter(m=>m.samun).length,tag:foundTag()}});
  ok(`원한이 풀리면 파문 거둠 (${r4.tag}), 회수조 ${r4.n}`,r4.pamun===0&&r4.n===0&&r4.tag==='천마신교에서 이탈');
  // 5) 낭인: 명성 200 필요 → 개파, 세력은 타고난 성향
  await setup(null);sectName='무명검문';
  const r5=await p.evaluate(()=>{const why=foundWhy('nang');P.fame=200;act('fask:nang');act('fgo:nang');return{why,sect:P.sect,name:P.sectName,own:P.own,pf:pfac(),tag:foundTag()}});
  ok(`낭인 개파: 명성 모자람(${r5.why}) → ${r5.name} · ${r5.tag} · 세력 ${r5.pf}`,/명성 200/.test(r5.why)&&r5.sect==='own'&&r5.own.mode==='nang'&&r5.pf==='정'&&r5.tag==='자수성가');
  // 6) 예전 저장의 'own'(P.own 없음)은 타고난 성향 그대로, 저장·불러오기에 P.own이 남는다
  const r6=await p.evaluate(()=>{const o=P.own;P.own=null;const pf=pfac(),tag=foundTag();P.own=o;saveGame(true);const raw=loadSlot(SLOT)||{};return{pf,tag,saved:!!(raw.P&&raw.P.own&&raw.P.own.mode==='nang')}});
  ok(`예전 저장 'own': 세력 ${r6.pf}, 꼬리표 없음 · 저장에 P.own ${r6.saved}`,r6.pf==='정'&&r6.tag===''&&r6.saved);
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close();
})();
