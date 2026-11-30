// 개봉에 집이 있어도 개파 뒤 장원을 산다 (동훈님 2026-11-30 "개봉에 집을 산경우에 개파를 해도 장원을 살수가 없어"): 개봉 토지 관리인이 하남 고을 장원·옛터를 거간
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const p=await b.newPage({viewport:{width:420,height:820}});
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  p.on('dialog',d=>d.type()==='prompt'?d.accept('청운문'):d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  // 1) 개봉에 집을 짓는다 → 개파 전엔 관리인이 집 이야기만
  const r1=await p.evaluate(()=>{paused=true;enterRegion('gaebong',20,30);P.silver=30000;P.mats.목재=20;P.mats.광석=10;act('lot:0');act('build');window.LAND={id:'land',n:'개봉 토지 관리인'};
    return{built:homeBuilt(),html:pNpc(LAND)}});
  ok(`개봉 집 ${r1.built} · 개파 전엔 장원 매물 없음`,r1.built&&/좋은 집/.test(r1.html)&&!r1.html.includes('ebuy:'));
  // 2) 낭인 개파 → 같은 관리인이 하남 고을 장원 터를 판다 (집 이야기도 그대로)
  const r2=await p.evaluate(()=>{P.sect=null;P.realm=3;P.fame=200;act('fask:nang');act('fgo:nang');const h=pNpc(LAND),t=(/ebuy:([^:"]+):small/.exec(h)||[])[1];
    return{h:/좋은 집/.test(h),n:(h.match(/ebuy:[^"]*:small/g)||[]).length,t,henan:t&&provOf(t)}});
  ok(`개파 뒤 개봉 관리인: 하남 장원 터 ${r2.n}곳 (${r2.t}) · 집 이야기 ${r2.h}`,r2.h&&r2.n>=2&&r2.henan==='henan');
  // 3) 사면 그 고을 장원이 내 것, 집은 그대로, 관리인은 장원 자리를 알려 준다
  const r3=await p.evaluate(()=>{const h=pNpc(LAND),t=/ebuy:([^:"]+):small/.exec(h)[1],s0=P.silver;act(`ebuy:${t}:small`);
    return{paid:s0-P.silver,town:P.own.est&&P.own.est.town===t,house:homeBuilt(),after:pNpc(LAND),own:estOwnHtml()}});
  ok(`장원 은자 ${r3.paid} · 집 그대로 ${r3.house} · 관리인 '장원은 … 북쪽'`,r3.paid===1500&&r3.town&&r3.house&&/북쪽 길 끝/.test(r3.after)&&!r3.after.includes('ebuy:'));
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close();
})();
