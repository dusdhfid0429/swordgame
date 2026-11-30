// 도문 바닥 문양 (사용자 2026-11-30 "무당파를 제외한 도문 계열 문파의 맵에 태극 문양이 있는게 어색해"): 태극은 무당 맵에만, 다른 도문은 문파 특색 문양
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const p=await b.newPage({viewport:{width:900,height:640}});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(300);
  const r=await p.evaluate(async()=>{const taiji=[],marks={},bad=[];
    for(const id of Object.keys(REGIONS)){if(!/^hq_/.test(id))continue;loadRegion(id);const R=REGION(),D=(R.stage&&R.stage.decal)||R.decal||[];
      for(const d of D){if(d[2]==='taiji')taiji.push(id);else{const sid=id.replace(/^hq_/,'').replace(/_(outer|back|gate)$/,'');marks[sid]=d[2]}if(!DECAL_DRAW[d[2]])bad.push(id+':'+d[2])}}
    const draw=[];for(const k of Object.keys(DECAL_DRAW)){enterRegion('hq_hwasan',20.5,17);REGION().stage.decal=[[20.5,14.5,k,3]];try{drawDecals()}catch(e){draw.push(k+' '+e.message)}}
    return{taiji:[...new Set(taiji)],marks,bad,draw}});
  ok(`태극은 무당 맵에만: ${r.taiji.join(',')}`,r.taiji.length>=1&&r.taiji.every(id=>/^hq_mudang/.test(id)));
  const want={hwasan:'plum',jongnam:'sword',kunlun:'cloud',kongtong:'bagua',jeomchang:'sun',cheongseong:'pine',jeonjin:'stars',gomyo:'moon',cheonsan:'snow',nabu:'lotus',haenam:'wave'};
  ok(`도문 문양: ${JSON.stringify(r.marks)}`,Object.entries(want).every(([k,v])=>r.marks[k]===v));
  ok(`모르는 문양 ${r.bad.join(',')||'없음'} · 그리기 오류 ${r.draw.join(',')||'없음'}`,!r.bad.length&&!r.draw.length);
  ok('페이지 오류 없음 '+errs.join(' | '),!errs.length);
  await b.close();
})();
