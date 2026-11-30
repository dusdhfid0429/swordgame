// 장원 본채 = 부부 거처 (동훈님 2026-11-30 "배우자가 장원으로 이전하고 나서 집처럼 같이 지낼곳이 필요")
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const p=await b.newPage({viewport:{width:420,height:820}});
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  p.on('dialog',d=>d.type()==='prompt'?d.accept('청운문'):d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  // 혼례 뒤 개파·장원 구매
  await p.evaluate(()=>{paused=true;enterRegion('gaebong',20,30);P.age=24;lastYear=24;P.silver=30000;P.fame=200;window.prompt=()=>'연화';openPanel('npc',{id:'mae'});act('marry');closePanels();
    P.sect=null;P.realm=3;act('fask:nang');act('fgo:nang');const t=estTowns().find(id=>provOf(id)==='henan');act(`ebuy:${t}:mid`);runHooks('tick',.1)});
  // 1) 본채 앞문으로 들어가면 거처: 침상·궤짝이 있고 배우자가 안에서 기다린다
  const r1=await p.evaluate(()=>{const e=estOf(),id=estId(e.town);enterRegion(id,20.5,24);const g=REGIONS[id].gates.find(q=>q.label==='본채');enterRegion(g.to,g.tx,g.ty);
    const H=estHomeId(),fur=[];for(const row of objs)for(const o of row)if(o)fur.push(o);const c=cpEnsure();
    return{reg:REG===H,inH:estHomeIn(),bed:fur.includes('bed'),chest:fur.includes('chest'),c:!!c,cx:c&&c.x,cy:c&&c.y,walk:c&&walkAt(c.x,c.y)}});
  ok(`본채 안 ${r1.reg} · 침상 ${r1.bed} · 궤짝 ${r1.chest} · 배우자 안에 ${r1.c} (${r1.cx},${r1.cy})`,r1.reg&&r1.inH&&r1.c&&r1.walk);
  // 2) 침상 곁에서 '집' 단추 → 쉬기·창고
  const r2=await p.evaluate(()=>{const u=ESTATE.home.use[0];P.x=u[0]-.6;P.y=u[1]+.6;const t=nearestThing();P.hp=1;P.qi=1;useNearest();const open=panel==='house';
    const it=P.bag[0];if(it)act('put:'+it.id);const stored=it?G.storage.bag.includes(it):true;act('rest');return{house:!!(t&&t.house),open,stored,hp:P.hp===P.maxHp,qi:P.qi===P.maxQi}});
  ok(`침상 곁 '집' ${r2.house} · 집 창 ${r2.open} · 창고 맡기기 ${r2.stored} · 쉬면 생명·내공 다 참 ${r2.hp&&r2.qi}`,r2.house&&r2.open&&r2.stored&&r2.hp&&r2.qi);
  // 3) 본채 안에서도 가족 창, 마당에 나가도 배웅 없이 함께
  const r3=await p.evaluate(()=>{const c=cpEnsure();P.x=c.x+.8;P.y=c.y+.3;const t=nearestThing();const out0=P.spouse.out;
    const g=REGIONS[REG].gates[0];enterRegion(g.to,g.tx,g.ty);return{sp:!!(t&&t.spouse),yard:REG===estId(estOf().town),noBye:P.spouse.out==null&&out0==null,c:!!cpEnsure()}});
  ok(`본채 안 가족 ${r3.sp} · 마당으로 나와도 배웅 없음 ${r3.noBye} · 마당에도 배우자 ${r3.c}`,r3.sp&&r3.yard&&r3.noBye&&r3.c);
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close();
})();
