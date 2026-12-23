// v327 위젯 말풍선 (동훈님 2026-12-18 "무공창 심법·경공도 아이콘으로", "팝업창 형태를 선택으로 조작하는 곳에 일괄 적용"):
// 무공 창 둘째 탭(심법·경공·보법·패시브)은 아이콘 한 줄, 누르면 말풍선에 설명·단추. 상점 같은 NPC 창의 단추 달린 줄도 같은 말풍선. 역참 '가기'는 그대로
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(400);
  // 무공 창 둘째 탭
  const r1=await p.evaluate(()=>{bobInit();ggInit();const bo=Object.keys(BOBS).filter(k=>!BOBS[k].sect).slice(0,2);bo.forEach(k=>P.bob[k]=1);P.bcur=bo[0];
    const gg=Object.keys(GGS).filter(k=>!GGS[k].sect).slice(0,2);gg.forEach(k=>P.gk[k]=1);P.gkcur=gg[0];
    closePanels();WTAB.arts=1;openPanel('arts');const rows=[...document.querySelectorAll('#wbody .wrow')];
    return{n:rows.length,ico:rows.filter(r=>r.querySelector('.ico.pi,.ico svg')).length,kinds:[...new Set(rows.map(r=>r.dataset.wp.split('|')[1][0]))].join(''),bo:bo[1],gg:gg[1],long:!!document.querySelector('#wbody .it [data-act^="bsel:"]'),use:!!document.querySelector(`#wbody .wrow [data-act="bsel:${bo[1]}"]`)}});
  ok(`심법·경공·보법 아이콘 줄 ${r1.n}개 (아이콘 ${r1.ico}, 종류 ${r1.kinds}), 쓰지 않는 줄에 '쓰기' 단추`,r1.n>=3&&r1.ico===r1.n&&/s/.test(r1.kinds)&&/g/.test(r1.kinds)&&/b/.test(r1.kinds)&&!r1.long&&r1.use);
  await p.locator(`#wbody [data-wp="arts|b:${r1.bo}"]`).click();await p.waitForTimeout(150);
  const r2=await p.evaluate(id=>{const pop=$('wpop'),row=document.querySelector(`#wbody [data-wp="arts|b:${id}"]`);const pr=pop&&pop.getBoundingClientRect(),rr=row.getBoundingClientRect();
    return{pop:!!pop,btn:!!document.querySelector(`#wact [data-act="bsel:${id}"]`)&&!pop.querySelector('button[data-act]'),gap:pr?Math.round(Math.min(Math.abs(pr.top-rr.bottom),Math.abs(rr.top-pr.bottom))):-1}},r1.bo);
  ok(`보법 줄 누르면 그 아래 말풍선(보기만), '쓰기'는 아래 단추 줄 (간격 ${r2.gap}px)`,r2.pop&&r2.btn&&r2.gap<=20);
  await p.locator(`#wact [data-act="bsel:${r1.bo}"]`).click();await p.waitForTimeout(150);
  ok('단추 줄이 듣는다 (보법 바꿈)',await p.evaluate(id=>P.bcur===id,r1.bo));
  await p.evaluate(()=>{WSEL=null;renderOpen()});await p.locator(`#wbody [data-wp="arts|g:${r1.gg}"]`).click();await p.waitForTimeout(150);
  ok('경공 줄 → 단추 줄에 쓰기',await p.evaluate(id=>!!document.querySelector(`#wact [data-act="gsel:${id}"]`),r1.gg));
  await p.locator('#wbody .card h4').first().click();await p.waitForTimeout(150);
  ok('빈 곳을 누르면 닫힘',await p.evaluate(()=>!WSEL&&!$('wpop')));
  // NPC 상점: 줄은 이름·값, 누르면 말풍선에 사기
  const r3=await p.evaluate(()=>{loadRegion('gaebong');P.reg='gaebong';P.silver=9999;closePanels();const n=npcsHere().find(n=>/대장장이/.test(n.n));openNpc(n);
    const rows=[...document.querySelectorAll('#wbody .wauto')];return{n:rows.length,btn:document.querySelectorAll('#wbody .wauto [data-act^="buy"]').length,txt:rows[0]&&rows[0].textContent,ow:$('wbody').scrollWidth>$('wbody').clientWidth+1}});
  ok(`대장장이 줄 ${r3.n}개 "${r3.txt}" — 줄마다 사기 단추, 옆으로 안 넘침`,r3.n>3&&r3.btn===r3.n&&!r3.ow&&/은자/.test(r3.txt||''));
  await p.locator('#wbody .wauto .wi').first().click();await p.waitForTimeout(150);ok('설명은 말풍선, 그 안에 단추 없음',await p.evaluate(()=>!!$('wpop')&&!$('wpop').querySelector('button[data-act]')));
  const bag0=await p.evaluate(()=>P.bag.length);const bt=p.locator('#wbody .wauto .ib [data-act]').first();const ba=await bt.getAttribute('data-act');await bt.click();await p.waitForTimeout(150);
  ok(`줄의 '${ba}' 누르면 산다`,await p.evaluate(n=>P.bag.length===n+1,bag0));
  // 역참은 '가기' 줄 그대로
  const r4=await p.evaluate(()=>{closePanels();const n=npcsHere().find(n=>/역참/.test(n.n));if(!n)return{skip:1};openNpc(n);return{auto:document.querySelectorAll('#wbody .wauto').length,go:document.querySelectorAll('#wbody [data-act^="goto:"]').length}});
  ok(`역참 '가기'는 줄에 그대로 ${JSON.stringify(r4)}`,r4.skip||r4.auto===0&&r4.go>0);
  if(errs.length){console.log('ERRORS');console.log(errs.join('\n'))}await b.close()})();
