// 맵 앞쪽 끝 마감 '앞 숲 그늘' (g_edge.js, 동훈님 2026-12-26 카드에서 고름)
const {chromium}=require(process.env.PWPATH||'playwright');
const path=require('path');
(async()=>{
  const b=await chromium.launch();const errs=[];const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  await p.evaluate(()=>{window.DL=null;hook('drawList',l=>{window.DL=l})});
  const at=(id,x,y)=>p.evaluate(([id,x,y])=>{enterRegion(id,x,y);mobs.length=0;const t=iso(P.x,P.y);cam.x=t.x;cam.y=t.y-gH(P.x,P.y)-camDY();draw();
    const o=DL.filter(e=>e.edge===1).length,f=DL.filter(e=>e.edge===2).length,q=toScreen(P.x,P.y);
    const tall=DL.filter(e=>e.ht!=null&&e.x!=null&&edgeLow(Math.floor(e.x),Math.floor(e.y))&&NATURAL.has(objs[Math.floor(e.y)][Math.floor(e.x)])).length;
    return{o,f,tall,y:q.y/H,cam:edgeCam(),vk:VISTA.vk,rock:edgeRock()}},[id,x,y]);
  const a=await at('lm_sichuan_0',36,36),m=await at('lm_sichuan_0',20,20);
  ok('앞 끝: 덤불과 앞 숲을 그리고 끝 두 줄에 키 큰 나무 없음 '+JSON.stringify(a),a.o>4&&a.f===1&&a.tall===0);
  ok('앞 끝에서는 주인공이 아래로(카메라 올림), 가운데는 그대로 '+a.y.toFixed(3)+' / '+m.y.toFixed(3),a.y>m.y+.08&&a.y<.75&&m.cam===0);
  const d=await at('pv_xinjiang',36,37),dw=await p.evaluate(()=>({s:!!REGION().edges.s,e:!!REGION().edges.e,ls:edgeLow(20,NH-1),le:edgeLow(N-1,20)}));
  ok('사막은 바위 언덕 '+d.vk,d.rock&&d.f===1);
  ok('걸어서 이웃 맵으로 가는 변은 덤불 없이 열림 '+JSON.stringify(dw),(dw.s||dw.e)&&dw.ls===!dw.s&&dw.le===!dw.e);
  const h=await p.evaluate(()=>{const R=REGIONS.lm_sichuan_0.halls[0];enterRegion(R.id,5,7);draw();return{f:DL.some(e=>e.edge),c:edgeCam()}});
  ok('전각 안에는 없다',!h.f&&h.c===0);
  // 덤불로 그린 나무 위로는 뛰어오르지 않는다. 맵 안쪽 나무는 그대로
  const t=await p.evaluate(()=>{enterRegion('hq_hwasan',22,30);let e=0,i=0;for(let y=0;y<NH;y++)for(let x=0;x<N;x++){if(!PERCH_TREE[objs[y][x]])continue;const q=!!perchAt(x+.5,y+.5);if(edgeLow(x,y)){if(q)e++}else if(q)i++}return{e,i}});
  ok('덤불에는 못 오르고 안쪽 나무는 오른다 '+JSON.stringify(t),t.e===0&&t.i>20);
  await p.evaluate(()=>{enterRegion('lm_sichuan_0',36,36);mobs.length=0});await p.waitForTimeout(1200);await p.screenshot({path:path.join(__dirname,'shots/t247_edge.png')});
  ok('오류 없음 '+errs.join(' | ').slice(0,300),!errs.length);
  await b.close()})();
