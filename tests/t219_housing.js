// 장원 하우징 (동훈님 2026-11-30, 카드: 전각 자리까지 자유 배치): 집사 '꾸미기' → 전각 옮기기·양식·지붕·벽, 장식 놓기·옮기기·치우기, 마당 바닥, 길 막힘 검사, 저장
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const p=await b.newPage({viewport:{width:420,height:820}});
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  p.on('dialog',d=>d.type()==='prompt'?d.accept('청운문'):d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const shot=async n=>{if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/${n}.png`})};
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  // 1) 장원 사고 현판 → 집사 창에 '꾸미기' → 꾸미기 모드 띠
  const r1=await p.evaluate(()=>{P.sect=null;P.realm=3;P.fame=200;P.silver=30000;act('fask:nang');act('fgo:nang');const t=estTowns().find(id=>provOf(id)==='henan');window.TT=t;act(`ebuy:${t}:mid`);
    enterRegion(estId(t),20.5,24);act('ehyeon');const h=pNpc(REGION().npcs.find(n=>n.estSteward));act('hsgo');return{btn:h.includes('hsgo'),on:!!HS,bar:!!$('hsbar')}});
  ok(`집사 '꾸미기' ${r1.btn} → 꾸미기 모드 ${r1.on} · 띠 ${r1.bar}`,r1.btn&&r1.on&&r1.bar);
  // 2) 본채를 눌러 골라 옮긴다 (문 앞이 될 칸) → 맵·전각 문·집사 자리가 따라간다
  const r2=await p.evaluate(()=>{const L=hsLayOf(estOf()),m=L.builds.find(b=>b.k==='main'),i=L.builds.indexOf(m);hsTap(m.x+1,m.y+1);const sel=HS.sel&&HS.sel.t==='b'&&HS.sel.i===i;
    hsAct('move');const s0=P.silver;hsTap(24,13);const M=hsLayOf(estOf()).builds[i],R=REGION(),door=R.gates.find(g=>g.to===hallId(estId(TT),i)),st=R.npcs.find(n=>n.estSteward);
    return{msg:HS.msg,sel,paid:s0-P.silver,x:M.x,y:M.y,w:M.w,h:M.h,door:door&&[door.x,door.y],st:st&&[st.x,st.y],blocked:objs[M.y][M.x],walkDoor:walkAt(24.5,13.5),v:estOf().lay.v}});
  ok(`${r2.msg} 본채 고름 ${r2.sel} → 옮김 (${r2.x},${r2.y}) 은자 ${r2.paid} · 문 ${r2.door} · 집사 ${r2.st}`,r2.sel&&r2.paid===50&&r2.x===24-Math.floor(r2.w/2)&&r2.y===13-r2.h&&r2.door&&Math.floor(r2.door[0])===24&&Math.floor(r2.door[1])===13&&r2.blocked==='B'&&r2.walkDoor&&r2.st);
  await shot('t219_moved');
  // 3) 막는 자리는 안 된다: 대문 바로 앞을 막으면 길이 끊긴다 / 다른 전각과 겹침
  const r3=await p.evaluate(()=>{const L=hsLayOf(estOf()),i=L.builds.findIndex(b=>b.k==='dorm');hsTap(L.builds[i].x,L.builds[i].y);hsAct('move');const s0=P.silver,v0=estOf().lay.v;
    const m=L.builds.find(b=>b.k==='main');hsTap(m.x+1,m.y+m.h);const a=HS.msg,v1=estOf().lay.v;hsTap(21,30);const b2=HS.msg;return{a,b:b2,same:v1===v0&&estOf().lay.v===v0,paid:s0-P.silver}});
  ok(`겹침 막음 '${r3.a.replace(/<[^>]+>/g,'')}' · 대문 앞 막음 '${r3.b.replace(/<[^>]+>/g,'')}' · 은자 그대로`,/겹친다|장식/.test(r3.a)&&/길|담|겹/.test(r3.b)&&r3.same&&r3.paid===0);
  // 3-2) 대문 안쪽 두 칸을 다 막는 장식은 못 놓는다
  const r32=await p.evaluate(()=>{hsAct('back');hsTap(20,27);hsAct('deco','stone');const a=objs[27][20];hsTap(21,27);hsAct('deco','stone');const m=HS.msg;const b2=objs[27][21];hsTap(20,27);hsAct('del');return{a,m,b:b2,clear:objs[27][20]==null}});
  ok(`대문 안 한 칸 정원석 ${r32.a} · 둘째 칸 '${r32.m.replace(/<[^>]+>/g,'')}' · 치움 ${r32.clear}`,r32.a==='stone'&&/길/.test(r32.m)&&r32.b!=='stone'&&r32.clear);
  // 4) 양식·지붕·벽: 본채를 기와집·청기와·붉은 벽으로
  const r4=await p.evaluate(()=>{hsAct('back');const L=hsLayOf(estOf()),i=L.builds.findIndex(b=>b.k==='main'),m=L.builds[i];hsTap(m.x,m.y);
    hsAct('form',HOUSING_FI('기와집'));hsAct('roof','green');hsAct('wall','2');const b2=builds.find(q=>q.x===m.x&&q.y===m.y);return{form:b2&&b2.form,rc:b2&&b2.rc,wc:b2&&b2.wc&&b2.wc[0]}});
  ok(`본채 양식 ${r4.form} · 지붕 ${r4.rc} · 벽 ${r4.wc}`,r4.form==='giwa'&&r4.rc==='green'&&r4.wc==='#a8483a');
  // 5) 장식: 빈 마당에 석등 놓기 → 옮기기 → 치우기, 목인장을 옮기면 제자 수련 자리도 따라간다
  const r5=await p.evaluate(()=>{hsTap(25,25);const g=HS.sel&&HS.sel.t==='g';hsAct('deco','lantern');const put=objs[25][25];hsAct('move');hsTap(26,26);const mv=objs[26][26]==='lantern'&&objs[25][25]!=='lantern';
    hsAct('del');const gone=objs[26][26]!=='lantern';const L=hsLayOf(estOf()),di=L.deco.findIndex(d=>d[2]==='dummy');hsTap(L.deco[di][0],L.deco[di][1]);hsAct('move');hsTap(12,26);
    const dm=estSize().deco.filter(d=>d[2]==='dummy').some(d=>d[0]===12&&d[1]===26),sp=estSpot(0);return{g,put,mv,gone,dm,obj:objs[26][12]}});
  ok(`빈 마당 → 석등 ${r5.put} · 옮김 ${r5.mv} · 치움 ${r5.gone} · 목인장 옮김 → 수련 자리 ${r5.dm}`,r5.g&&r5.put==='lantern'&&r5.mv&&r5.gone&&r5.dm&&r5.obj==='dummy');
  // 6) 마당 바닥 → 흙 마당
  const r6=await p.evaluate(()=>{hsAct('ground');hsAct('ground','7');return{g:hsLayOf(estOf()).g,tile:map[22][22].g}});
  ok(`마당 바닥 흙 ${r6.g} · 칸 ${r6.tile}`,r6.g===7&&r6.tile===7);
  // 7) 다 했다 → 띠 닫힘. 저장·불러오기 뒤에도 배치가 남는다
  const r7=await p.evaluate(()=>{hsAct('done');const off=!HS&&!$('hsbar');saveGame(true);const d=loadSlot(SLOT);return{off,lay:d.P.own.est.lay&&d.P.own.est.lay.builds.find(b=>b.k==='main').rc}});
  ok(`다 했다 → 닫힘 ${r7.off} · 저장된 본채 지붕 ${r7.lay}`,r7.off&&r7.lay==='green');
  await p.evaluate(()=>{tod=.45;paused=false});await p.waitForTimeout(2500);await shot('t219_after');
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close();
})();
