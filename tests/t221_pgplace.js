// 벽 깨기 장소 (동훈님 2026-12-01 "장원과 집에서 활성화가 안되, 산정상과 내문파에서만 되고 실내에서도 안되")
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const p=await b.newPage({viewport:{width:420,height:820}});
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  p.on('dialog',d=>d.type()==='prompt'?d.accept('청운문'):d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  // 1) 정파 문파: 본산 전각 안에서도 된다
  const r1=await p.evaluate(()=>{paused=true;const sid=Object.keys(SECTS).find(k=>{const s=SECTS[k],R=REGIONS[hqId(s)];return R&&R.halls&&R.halls.length});P.sect=sid;
    const hq=hqId(SECTS[sid]);loadRegion(hq);const h=REGIONS[hq].halls[0];enterRegion(h.id,8,6);const a=pgPlace();enterRegion('gaebong',20,30);const out=pgPlace(),why=pgWhy0();
    return{sid,a,out,spots:pgSpots().join('·')}
    function pgWhy0(){return pgPlace()?'':pgWhere()}});
  ok(`문파 전각 안: ${r1.a} · 개봉 길가 ${r1.out} · 할 곳 ${r1.spots}`,!!r1.a&&!r1.out&&r1.spots.includes('본산'));
  // 2) 개봉 내 집 안·앞
  const r2=await p.evaluate(()=>{P.sect=null;P.silver=1000;P.mats.목재=20;P.mats.광석=20;act('lot:0');act('build');closePanels();const d=houseDoor();P.x=d.x;P.y=d.y+1;const a=pgPlace();
    enterRegion(HOME_ID,6,6);const b=pgPlace();return{a,b,spots:pgSpots().join('·')}});
  ok(`내 집 앞 ${r2.a} · 집 안 ${r2.b} · 할 곳 ${r2.spots}`,r2.a==='내 집'&&r2.b==='내 집'&&r2.spots.includes('개봉 내 집'));
  // 3) 세운 문파: 장원 마당·본채 안·다른 전각 안
  const r3=await p.evaluate(()=>{enterRegion('gaebong',20,30);P.age=24;lastYear=24;P.silver=30000;P.fame=200;P.realm=3;act('fask:nang');act('fgo:nang');
    const t=estTowns().find(id=>provOf(id)==='henan');act(`ebuy:${t}:mid`);runHooks('tick',.1);const e=estOf(),id=estId(e.town);enterRegion(id,20.5,30);const yard=pgPlace();
    const H=estHomeId();enterRegion(H,6,6);const home=pgPlace();const other=(REGIONS[id].halls||[]).find(h=>h.id!==H);let o2='없음';if(other){enterRegion(other.id,6,6);o2=pgPlace()}
    enterRegion(e.town,20,30);return{own:P.sect,yard,home,o2,town:pgPlace(),spots:pgSpots().join('·')}});
  ok(`장원 마당 ${r3.yard} · 본채 안 ${r3.home} · 다른 전각 ${r3.o2} · 성 안 길가 ${r3.town} · 할 곳 ${r3.spots}`,r3.own==='own'&&!!r3.yard&&!!r3.home&&!!r3.o2&&r3.town===null&&r3.spots.includes('장원'));
  // 4) 벽에 막혔을 때 수련 창 벽 깨기 줄: 장소가 안 맞으면 갈 곳이 단추에 보이고, 장원에선 단추가 그 이유로 막히지 않는다
  const r4=await p.evaluate(()=>{const why=pgWhy();return{why,where:pgWhere()}});
  ok(`장원 밖 까닭: ${r4.where}`,r4.where.includes('장원')&&r4.where.endsWith('에서만'));
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close();
})();
