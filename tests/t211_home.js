// 내 집 안: 개봉에 지은 집을 쓰면(집 단추·집 누르기) 실내 맵으로 들어가고, 안에서 쉬기·창고 창이 열리고, 앞문으로 나오면 집 앞. 저장·불러오기도 집 안에서.
const {chromium}=require(process.env.PWPATH||'playwright');
const path=require('path');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const p=await (await b.newContext({viewport:{width:420,height:860},hasTouch:true,isMobile:true})).newPage();
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});p.on('dialog',d=>d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const shot=n=>path.join(__dirname,'shots',n+'.png');
  await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="cls:검"]');await p.click('[data-s="start"]');
  await p.waitForFunction(()=>playing);await p.waitForTimeout(1200);
  // 1) 집이 없으면 개봉에 집 출입구가 없다
  const r0=await p.evaluate(()=>{mobs=[];P.reg='gaebong';loadRegion('gaebong');return REGION().gates.filter(g=>g.home).length});
  ok(`집 없을 때 집 출입구 ${r0}`,r0===0);
  // 2) 집터를 사고 지으면 앞문에 출입구가 생긴다
  const r1=await p.evaluate(()=>{P.silver=1000;P.mats.목재=20;P.mats.광석=20;act('lot:0');act('build');const g=REGION().gates.find(g=>g.home),d=houseDoor();
    return{built:G.house.built,g:!!g,at:g&&dist(g,d)<.01,walk:walk(Math.floor(d.x),Math.floor(d.y))}});
  ok(`집 지음 · 앞문 출입구 ${r1.g} 자리 ${r1.at} 걸을 수 있음 ${r1.walk}`,r1.built&&r1.g&&r1.at&&r1.walk);
  // 3) 집 앞에서 '집'을 쓰면 집 안으로
  await p.evaluate(()=>{closePanels();P.spouse={name:'설화',bond:50};const d=houseDoor();P.x=d.x;P.y=d.y+.9;P.path=null;P.gateLock=1});
  const lab=await p.evaluate(()=>{const t=nearestThing();return t&&t.house?(typeof useLabel==='function'?'':'house'):(t?Object.keys(t)[0]:'none')});
  await p.evaluate(()=>useNearest());await p.waitForFunction(()=>REG===HOME_ID&&!P.traveling,null,{timeout:6000}).catch(()=>{});await p.waitForTimeout(500);
  const r2=await p.evaluate(()=>({reg:REG,name:REGION().name,walk:walkAt(P.x,P.y),floor:map[Math.floor(P.y)][Math.floor(P.x)].g,furn:objs.flat().filter(o=>o&&o!=='wall'&&o!=='pillar'&&o!=='screen').length,beds:objs.flat().filter(o=>o==='bed').length,mobs:mobs.length,zone:$('zone').textContent}));
  ok(`집 쓰기 → ${r2.reg} (${r2.name}, ${r2.zone}) 가구 ${r2.furn} 침상 ${r2.beds} 몹 ${r2.mobs} (가까운 것 ${lab})`,r2.reg==='home_gaebong'&&r2.walk&&r2.floor===13&&r2.beds===2&&r2.furn>=8&&r2.mobs===0);
  await p.screenshot({path:shot('t211_home_inside')});
  // 3b) 배우자도 집 안에서 기다리고, 곁에 가면 '가족'
  await p.waitForTimeout(300);
  const rs=await p.evaluate(()=>{const c=cpEnsure();if(!c)return{c:false};const at=Math.hypot(c.x-HOME.spouse[0],c.y-HOME.spouse[1]);P.x=c.x-.6;P.y=c.y+.4;const t=nearestThing();return{c:true,at,t:t&&Object.keys(t)[0],walk:walkAt(c.x,c.y)}});
  ok(`배우자 집 안에 ${rs.c} (자리에서 ${rs.at&&rs.at.toFixed(1)}칸) 곁에서 쓰면 ${rs.t}`,rs.c&&rs.at<1&&rs.walk&&rs.t==='spouse');
  // 4) 집 안 침상 곁에서 쓰면 쉬기·창고 창
  const r3=await p.evaluate(()=>{P.x=8.5;P.y=6.5;P.hp=1;const t=nearestThing();useNearest();return{t:!!(t&&t.house),panel,rest:!!document.querySelector('[data-act="rest"]'),place:pgPlace()}});
  ok(`침상 곁 → 창 ${r3.panel} 쉬기 단추 ${r3.rest} · 폐관 자리 ${r3.place}`,r3.t&&r3.panel==='house'&&r3.rest&&r3.place==='내 집');
  await p.screenshot({path:shot('t211_home_panel')});
  await p.evaluate(()=>act('rest'));
  const r4=await p.evaluate(()=>({hp:P.hp===P.maxHp,reg:REG}));
  ok(`집 안에서 쉬기: 생명 가득 ${r4.hp}, 그대로 집 안 ${r4.reg}`,r4.hp&&r4.reg==='home_gaebong');
  // 5) 저장 뒤 불러와도 집 안
  const r5=await p.evaluate(()=>{saveGame(true);const d=loadGame();return{reg:d.P.reg}});
  ok(`저장된 자리 ${r5.reg}`,r5.reg==='home_gaebong');
  // 6) 앞문으로 걸어 나오면 개봉 집 앞
  await p.evaluate(()=>{closePanels();cpScene('walk');P.gateLock=0;const g=REGION().gates[0];P.x=g.x;P.y=g.y-1.2;P.path=[{x:g.x,y:g.y}]});
  await p.waitForFunction(()=>REG==='gaebong'&&!P.traveling,null,{timeout:8000}).catch(()=>{});await p.waitForTimeout(400);
  const r6=await p.evaluate(()=>({reg:REG,d:dist(houseDoor(),P),walk:walkAt(P.x,P.y),cp:CP&&CP.mode,cd:CP?dist(CP,P):99}));
  ok(`앞문으로 나옴 ${r6.reg} 집 앞까지 ${r6.d.toFixed(1)}칸 · 손잡은 배우자 ${r6.cp} ${r6.cd.toFixed(1)}칸`,r6.reg==='gaebong'&&r6.d<2.5&&r6.walk&&r6.cp==='walk'&&r6.cd<2);
  // 7) 집이 없어진 뒤(새 생) 집 안 저장 자리는 개봉으로
  const r7=await p.evaluate(()=>{G.house=null;loadRegion(HOME_ID);const a=REG;loadRegion('gaebong');return{a,g:REGION().gates.filter(g=>g.home).length}});
  ok(`집 없으면 집 안 대신 ${r7.a}, 집 출입구 ${r7.g}`,r7.a==='gaebong'&&r7.g===0);
  ok('오류 없음 '+errs.slice(0,3).join(' | '),errs.length===0);
  await b.close();
})();
