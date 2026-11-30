// 역참에서 장원으로 바로 (동훈님 2026-11-30): 장원이 있으면 마부 창 맨 위 '내 문파'에 장원 줄, 누르면 장원 대문 앞으로
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const p=await b.newPage({viewport:{width:420,height:820}});
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  p.on('dialog',d=>d.type()==='prompt'?d.accept('청운문'):d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  const r1=await p.evaluate(()=>{enterRegion('gaebong',20,30);P.sect=null;P.realm=3;P.fame=200;P.silver=30000;act('fask:nang');act('fgo:nang');const before=postDlg().includes('est_');
    const t=estTowns().find(id=>provOf(id)==='henan');window.TT=t;act(`ebuy:${t}:small`);const h=postDlg();return{before,row:h.includes('goto:'+estId(t)),top:h.indexOf('goto:'+estId(t))<h.indexOf('성내 역참')}});
  ok(`장원 전엔 없음 · 산 뒤 마부 창 '내 문파'에 장원 줄 ${r1.row} · 개봉보다 위 ${r1.top}`,!r1.before&&r1.row&&r1.top);
  await p.evaluate(()=>{window.S0=P.silver;act('goto:'+estId(TT))});
  await p.waitForFunction(()=>REG===estId(TT),null,{timeout:8000}).catch(()=>{});
  const r2=await p.evaluate(()=>({reg:REG,paid:S0-P.silver,walk:walkAt(P.x,P.y),here:postDlg().includes('여기')}));
  ok(`역참 말로 장원 도착 ${r2.reg} · 삯 ${r2.paid} · 설 자리 ${r2.walk} · 창에 '여기'`,r2.reg.startsWith('est_')&&r2.paid>0&&r2.walk&&r2.here);
  // 불러온 뒤(장원 맵이 아직 안 만들어졌어도) 바로 간다
  const r3=await p.evaluate(async()=>{enterRegion('gaebong',20,30);delete REGIONS[estId(TT)];act('goto:'+estId(TT));for(let i=0;i<80&&REG!==estId(TT);i++)await new Promise(r=>setTimeout(r,100));return REG});
  ok(`장원 맵이 없던 상태에서도 도착 ${r3}`,r3.startsWith('est_'));
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close();
})();
