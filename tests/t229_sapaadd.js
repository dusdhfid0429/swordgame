// v316 사파 소문파 9곳 (동훈님 2026-12-17 "정파와 사파의 비율이 안맞는데?" → 사파 소문파 늘리기)
// 사파 20곳, 새 문파마다 본산 맵·무공 셋(하승 입문공)·사부 길·보법·경공·심법, 옛 저장(인원 칸 없음)은 기본 인원으로 채움, 길이 다 닿음
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const p=await b.newPage({viewport:{width:1100,height:760}});p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:사"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(400);
  const NEW=['cheolsa','yeomra','baekgol','haeryong','eumpung','yacha','dokryong','bicheon','geumjeon'];
  // 1. 세력 비율
  const r1=await p.evaluate(()=>{const c={};for(const s of Object.values(SECTS))c[s.al]=(c[s.al]||0)+1;return c});
  ok(`정파 ${r1.jeong} · 사파 ${r1.sacheon} · 세외 ${r1.seoe}`,r1.sacheon===20&&r1.jeong===33);
  // 2. 문파마다: 사파 소문파, 본산 맵, 성에 걸림, 무공 셋(입문공 하승), 사부 길, 보법·경공, 심법
  const r2=await p.evaluate(N=>N.map(sid=>{const s=SECTS[sid],st=startSet(s),pv=Object.entries(PROV).find(([k,v])=>v.sects.includes(sid));
    return{sid,al:s.al,tier:s.tier,fac:alFac(s.al),reg:!!REGIONS[hqId(s)],pv:pv&&pv[0],arts:s.arts.map(a=>!!ARTS[a.id]),g0:artGrade(s.arts[0].id),start:!!st.art&&st.art.n===s.arts[0].n,st:st.w,
      sabu:(SABU[sid]||[]).length,sims:Object.values(SIM).filter(x=>x.sect===sid).length,join:sideOk(s.al)}}),NEW);
  for(const x of r2)ok(`${x.sid}: ${JSON.stringify(x)}`,x.al==='sacheon'&&x.tier==='small'&&x.fac==='사'&&x.reg&&x.pv&&x.arts.every(Boolean)&&x.g0===0&&x.start&&x.sabu>=2&&x.sims>=1&&x.join);
  // 3. 옛 저장: G.pop 에 새 문파 칸이 없으면 기본 인원(멸문 아님)
  const r3=await p.evaluate(N=>{const g=JSON.parse(JSON.stringify(G));for(const id of N){delete g.pop[id];if(g.popPrev)delete g.popPrev[id]}G=g;return N.map(id=>sectPop(id))},NEW);
  ok(`옛 저장 인원 채움: ${r3.join(',')}`,r3.every(v=>v===60));
  // 4. 본산 길: 아래 출입구에서 문·사람에 닿는다
  const r4=await p.evaluate(N=>{const bad={};for(const sid of N){loadRegion(hqId(SECTS[sid]));const R=REGION(),g0=R.gates.find(g=>g.y>37)||R.gates[0],seen=new Set(),q=[[Math.floor(g0.x),Math.min(NH-1,Math.floor(g0.y))]],K=(x,y)=>x+','+y;
      while(q.length){const[x,y]=q.pop();if(seen.has(K(x,y)))continue;seen.add(K(x,y));for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(walk(nx,ny)&&!seen.has(K(nx,ny)))q.push([nx,ny])}}
      const near=(fx,fy)=>{const x=Math.floor(fx),y=Math.floor(fy);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(seen.has(K(x+dx,y+dy)))return true;return false};
      const b=[];for(const g of R.gates)if(!near(g.x,g.y))b.push('문 '+g.label);for(const n of R.npcs||[])if(!near(n.x,n.y))b.push('사람 '+n.n);if(b.length)bad[sid]=b}return bad},NEW);
  ok(`본산 길이 다 닿음: ${JSON.stringify(r4)}`,!Object.keys(r4).length);
  for(const sid of['yacha','haeryong']){await p.evaluate(id=>{enterRegion(hqId(SECTS[id]),20.5,13);mobs.length=0},sid);await p.waitForTimeout(1500);await p.screenshot({path:__dirname+`/shots/t229_${sid}.png`})}
  // 5. 입문해서 입문공을 받는다
  const r5=await p.evaluate(()=>{P.side='사';P.sect='yacha';const got=giveStartSet(SECTS.yacha);return{sect:P.sect,got,art:Object.keys(P.arts).filter(k=>k.startsWith('S_yacha'))}});
  ok(`야차방 입문: ${JSON.stringify(r5)}`,r5.sect==='yacha'&&r5.art.length>=1&&r5.got.includes('야차보')&&r5.got.includes('운하답수'));
  console.log(errs.length?'ERRORS\n'+errs.slice(0,6).join('\n'):'no errors');await b.close()})();
