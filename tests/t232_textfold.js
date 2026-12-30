// v319 (첫 외부 플레이 2026-12-17 "글과 설명이 많다"): 무관 알림은 과제 이름만, 교두 창은 할 일(대련)이 맨 위·고른 것은 한 줄·설명은 접기.
// 터치 무공 창은 아이콘·이름·단계 한 줄 목록이고, 줄을 누르면 그 무공 카드가 펼쳐진다 (동훈님: 목록은 간단히, 누르면 설명)
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html'));await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(400);
  // 1. 다음 과제 알림은 이름만 (설명 문장 없음)
  const r1=await p.evaluate(()=>{acadSpar('mate');acadDuelEnd(true,mobs.find(m=>m.acadSpar));const l=logHist.filter(x=>x.t.startsWith('다음 과제')).pop();return l&&l.t});
  ok(`다음 과제 알림: "${r1}"`,r1==='다음 과제: 대련한 석두에게 금창약 건네기');
  // 2. 병기 교두: 대련 단추가 병기고보다 위, 고른 병기·보법·경공은 한 줄
  const r2=await p.evaluate(()=>{const a=P.acad;a.stage=2;a.done={'2:0':1,'2:1':1,'2:2':1,'2:3':1,'2:4':1,'2:5':1,'2:6':1,'2:7':1};acadPick('검');P.vit=999;readBook(P.bag.find(i=>i.slot==='book'));
    bobInit();P.bob={b_basic:1};P.bcur='b_basic';P.gk={g_basic:1};P.gkcur='g_basic';a.cur=null;acadCheck();
    openNpc(npcsHere().find(n=>n.id==='ac_i1'));const w=$('wbody'),h=w.innerHTML;return{k:acadCurK(),spar:h.indexOf('acspar:inst'),wpn:h.indexOf('병기 <b'),pick:!!w.querySelector('[data-act^="acpick:"]'),bob:!!w.querySelector('[data-act^="acbob:"]'),chars:w.innerText.replace(/\s+/g,' ').length}});
  ok(`병기 교두(${r2.k}): 대련 단추 맨 위 (${r2.spar}<${r2.wpn}), 고르기 단추 없음, 글 ${r2.chars}자`,r2.k==='spar'&&r2.spar>=0&&r2.spar<r2.wpn&&!r2.pick&&!r2.bob&&r2.chars<900);
  // 3. 터치 무공 창: 한 줄 목록, 누르면 카드가 펼쳐지고 다시 누르면 접힌다
  await p.evaluate(()=>{closePanels();WTAB.arts=0;WSEL=null;openPanel('arts')});await p.waitForTimeout(200);
  const r3=await p.evaluate(()=>({rows:document.querySelectorAll('#wbody .arow').length,cards:document.querySelectorAll('#wbody .forms').length,n:['base',...learnedArts()].length}));
  await p.locator('#wbody .arow').first().click();await p.waitForTimeout(200);
  const r4=await p.evaluate(()=>({sel:WSEL,cards:document.querySelectorAll('#wbody .card.asel .forms').length}));
  await p.locator('#wbody .arow').first().click();await p.waitForTimeout(200);
  const r5=await p.evaluate(()=>({sel:WSEL,cards:document.querySelectorAll('#wbody .forms').length}));
  ok(`무공 창 줄 ${r3.rows}/${r3.n}, 접힌 카드 ${r3.cards} → 누르면 ${r4.sel} 카드 ${r4.cards} → 다시 누르면 ${r5.sel} ${r5.cards}`,r3.rows===r3.n&&r3.cards===0&&r4.sel==='arts|a:base'&&r4.cards===1&&r5.sel===null&&r5.cards===0);
  // 4. 줄의 '펼치기' 단추는 줄을 펼치지 않고 그 무공을 쓴다
  const r6=await p.evaluate(()=>{P.cur=learnedArts()[0];P.eq.weapon=null;recalc();const id='base';closePanels();openPanel('arts');const bt=document.querySelector(`#wbody .arow [data-act="setart:${id}"]`);if(bt)bt.click();return{id,cur:P.cur,sel:WSEL,bt:!!bt}});
  ok(`줄의 펼치기 단추 → 무공 ${r6.cur} (펼침 ${r6.sel})`,r6.bt&&r6.cur===r6.id&&r6.sel===null);
  if(errs.length){console.log('ERRORS');console.log(errs.join('\n'))}await b.close()})();
