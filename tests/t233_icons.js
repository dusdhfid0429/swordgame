// v320 (동훈님 2026-12-17 "아이콘을 적용하는건? 무공이나 무기 등"): 터치 화면의 무공·행낭·수련 줄 앞에 그림 아이콘(SVG)이 붙는다. DEV 화면엔 없다.
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html'));await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(400);
  // 아이콘 그림이 모두 있다
  const r0=await p.evaluate(()=>{const miss=[];for(const k of['검','도','창','봉','권','궁','암','심법','보법','경공','str','end','agi','qi','neigong','weapon','armor','acc','boots','book','금창약'])if(!/<svg/.test(icoBox(k==='금창약'?MAT_ICO[k]:k,'#fff')))miss.push(k);return miss});
  ok(`아이콘 그림 빠짐 없음 ${JSON.stringify(r0)}`,r0.length===0);
  await p.evaluate(()=>{P.mats.금창약=3;closePanels();WTAB.arts=0;ARTSEL=null;openPanel('arts')});await p.waitForTimeout(150);
  const r1=await p.evaluate(()=>{const rows=[...document.querySelectorAll('#wbody .arow')];return{n:rows.length,ico:rows.filter(r=>r.querySelector('.ico svg')).length}});
  ok(`무공 줄 ${r1.n}개 모두 아이콘 (${r1.ico})`,r1.n>0&&r1.ico===r1.n);
  await p.evaluate(()=>{closePanels();openPanel('bag')});await p.waitForTimeout(150);
  const r2=await p.evaluate(()=>({eq:document.querySelectorAll('#wbody button.eq .ico svg').length,mat:document.querySelectorAll('#wbody .mat .ico svg').length,
    wrap:[...document.querySelectorAll('#wbody .mat>span')].some(s=>s.getBoundingClientRect().height>34)}));
  ok(`행낭: 장비 칸 아이콘 ${r2.eq}, 재료 아이콘 ${r2.mat}, 재료 이름 줄바꿈 ${r2.wrap}`,r2.eq>=4&&r2.mat>=1&&!r2.wrap);
  await p.evaluate(()=>{closePanels();openTrain()});await p.waitForTimeout(150);
  const r3=await p.evaluate(()=>document.querySelectorAll('.trow .ico svg').length);
  ok(`수련 줄 아이콘 ${r3}`,r3>=4);
  // DEV 화면(PC)엔 아이콘 없음
  const q=await b.newPage();q.on('pageerror',e=>errs.push('PE '+e.message));
  await q.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await q.waitForFunction(()=>typeof loadRegion==='function');await q.evaluate(()=>localStorage.clear());
  await q.click('[data-s="new"]');await q.click('[data-s="side:정"]');await q.click('[data-s="start"]');await q.waitForFunction(()=>playing);
  const r4=await q.evaluate(()=>{openPanel('bag');return document.querySelectorAll('#wbody .ico').length});
  ok(`DEV 행낭 아이콘 없음 (${r4})`,r4===0);
  if(errs.length){console.log('ERRORS');console.log(errs.join('\n'))}await b.close()})();
