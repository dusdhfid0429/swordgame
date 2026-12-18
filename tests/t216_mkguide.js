// 무공 창안 길잡이 (동훈님 2026-11-30 "진입점을 아예 모르겠어"): 무공 창 '무공 창안' 칸, 폐관 참오·창안 진척, 수련 창 '창안 가능', 처음 갖춰질 때 알림
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const p=await c.newPage();
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});p.on('dialog',d=>d.dismiss());
  let fail=0;const ok=(name,v)=>{if(!v)fail++;console.log((v?'PASS ':'FAIL ')+name)};
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForTimeout(1500);
  await p.evaluate(()=>localStorage.clear());await p.tap('[data-s="new"]');await p.tap('[data-s="side:정"]');await p.tap('[data-s="cls:검"]');await p.tap('[data-s="start"]');await p.waitForTimeout(500);
  await p.evaluate(()=>{HELP_ON=true});   // v321: 이 시험은 창 내용을 본다 → '설명' 켬 (접기 없이 예전 창)
  // 1. 하승 검 셋은 숙련 100, 하나는 익히는 중 → 무공 창에 칸과 진척, 단추는 없다
  const r1=await p.evaluate(()=>{mobs=[];for(const k of Object.keys(P.arts))if(k!=='base')delete P.arts[k];
    for(let i=0;i<4;i++){const id=ARTS['정검'+i].id;P.arts[id]={p:i<3?100:40,f:ARTS[id].forms.map(()=>true)}}
    WTAB.arts=0;openPanel('arts');const t=$('wbody').innerText,pl=mkPlan()[0];
    return{card:!!document.getElementById('mkguide'),steps:t.includes('참오·창안'),have:pl&&pl.have,done:pl&&pl.done.length,doing:pl&&pl.doing.length,btn:!!document.querySelector('[data-act="mkgo"]'),realm:t.includes('경지')}});
  ok(`무공 창 '무공 창안' 칸 ${r1.card}, 세 걸음 ${r1.steps}, 진척 ${r1.have}/5 (100 ${r1.done}, 익히는 중 ${r1.doing}), 단추 없음 ${!r1.btn}`,r1.card&&r1.steps&&r1.have===3&&r1.done===3&&r1.doing===1&&!r1.btn&&r1.realm);
  // 2. 다섯이 갖춰지면 알림 한 번 (경지가 모자라면 배너는 없고 경지를 알려 준다)
  const r2=await p.evaluate(async()=>{closePanels();const id4=ARTS['정검4'].id;P.arts[id4]={p:100,f:ARTS[id4].forms.map(()=>true)};P.arts[ARTS['정검3'].id].p=100;P.realm=1;
    const n0=logHist.length;await new Promise(f=>setTimeout(f,2600));const L=logHist.slice(n0).map(l=>l.t||l).join('|');const n1=logHist.length;await new Promise(f=>setTimeout(f,2300));
    return{rk:rk(2),L,seen:P.mkSeen&&P.mkSeen['검:0'],again:logHist.slice(n1).some(l=>String(l.t||l).includes('창안 재료가 갖춰졌다'))}});
  ok(`처음 갖춰질 때 알림 "${r2.L.slice(0,80)}" · 다시 알리지 않음 ${!r2.again}`,/창안 재료가 갖춰졌다/.test(r2.L)&&r2.L.includes(r2.rk+'에 오르면')&&r2.seen&&!r2.again);
  // 3. 장소 밖이면 단추 대신 갈 곳 안내, 화산 정상이면 '폐관에서 창안' → 폐관 창 참오·창안이 열리고 창안 단추가 보인다
  const r3o=await p.evaluate(()=>{P.realm=5;P.vit=9999;openPanel('arts');const off={place:pgPlace(),btn:!!document.querySelector('[data-act="mkgo"]'),txt:$('wbody').innerText.includes('산 정상으로 가서'),dbg:(document.getElementById('mkguide')||{}).innerText};
    const m=REGIONS.pv_shaanxi.marks.find(q=>q.n==='화산');P.reg=m.gate;loadRegion(m.gate);P.x=20.5;P.y=7.5;mobs=[];P.quests=[];P.story=null;if(P.iny)P.iny.q=[];return off});
  await p.waitForTimeout(400);
  const r3b=await p.evaluate(()=>{mobs=[];P.x=20.5;P.y=7.5;closePanels();openPanel('arts');const todo=(document.querySelector('#wbody .todo')||{}).innerText||'';const on=!!document.querySelector('[data-act="mkgo"]');act('mkgo');
    return{on,todo,pgw:panel==='npc'&&panelArg.id==='pgw'&&pgwView==='chamo',mk:!!document.querySelector('[data-act^="pgwmk:검:0"],[data-wp^="auto|pgwmk:검:0"]')}});
  const r3=r3b;r3.off=r3o;ok(`장소 밖: 단추 없음 ${!r3.off.btn}·안내 ${r3.off.txt} ${r3.off.txt?'':r3.off.dbg} / 화산 정상: 할 일 "${r3.todo.slice(0,30)}", 단추 ${r3.on} → 참오·창안 ${r3.pgw}, 창안 단추 ${r3.mk}`,!r3.off.place&&!r3.off.btn&&r3.off.txt&&r3.on&&/창안/.test(r3.todo)&&r3.pgw&&r3.mk);
  // 4. 수련 창 폐관 줄에 '창안 가능', 재료가 모자라면 참오·창안에 진척 목록
  const r4=await p.evaluate(()=>{closePanels();openTrain();renderTrain();const t=TRN.innerText;closeTrain();P.arts[ARTS['정검4'].id].p=20;P.arts[ARTS['정검3'].id].p=20;
    pgwOpen('chamo');const h=$('wbody').innerText;return{can:t.includes('창안 가능'),prog:h.includes('지금 진척')&&h.includes('3/5'),chk:h.includes('경지')}});
  ok(`수련 창 '창안 가능' ${r4.can} · 모자랄 때 참오·창안 진척 ${r4.prog}`,r4.can&&r4.prog&&r4.chk);
  ok(`오류 없음 ${errs.slice(0,3).join(' / ')}`,errs.length===0);
  await b.close();process.exit(fail?1:0)})();
