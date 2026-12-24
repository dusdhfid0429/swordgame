// 출입구가 건물·담·나무에 가려지지 않는다 (동훈님 2026-12-24 "건물이나 건물 내부에서 이동하는 포털도 위치 조정해 지금 건물에 덮혀서 안보여")
// 드나드는 전각의 문은 화면에 보이는 남·동쪽, 문 고리·이름은 제 건물 다음에 그림, 대문파 후산 길은 장문전 뒤가 아닌 곳, 앞의 나무는 낮은 바위.
const {chromium}=require(process.env.PWPATH||'playwright');
const path=require('path');
(async()=>{
  const b=await chromium.launch();const errs=[];const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const p=await b.newPage({viewport:{width:900,height:900}});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  const r=await p.evaluate(()=>{playing=false;const cv=document.createElement('canvas');cv.width=cv.height=8;const o={doors:0,back:[],hq:0,hid:[],draw:[],n:0,trees:[]};let cap=null;hook('drawList',l=>{cap=l});
    const ids=Object.keys(REGIONS).filter(k=>/^hq_/.test(k)||REGIONS[k].city),inn=ids.flatMap(k=>(REGIONS[k].halls||[]).slice(0,1).map(h=>h.id)).slice(0,8);
    for(const k of[...ids,...inn])REGIONS[k].bake=()=>cv;
    ids.forEach((id,i)=>{loadRegion(id);for(const g of REGION().gates){if(g.hb&&!g.stair){o.doors++;if(g._face==='N'||g._face==='W')o.back.push(id+' '+g.label)}
        if(!g.door&&g.gyc==null&&/_back$/.test(g.to)){o.hq++;if(id!=='hq_mudang'&&gateBehind(g.x,g.y))o.hid.push(id+' '+g.label)}}});
    // 그리는 차례: 문을 덮는 건물·담보다 뒤에 그린다
    for(const id of[...ids.filter((x,i)=>i%9===0),...inn]){loadRegion(id);for(const g of REGION().gates){if(g.gyc!=null)continue;P.x=g.x+.01;P.y=g.y;const t=iso(P.x,P.y);cam.x=t.x;cam.y=t.y-gH(P.x,P.y);cap=null;draw();const q=cap&&cap.find(e=>e.gate===g);if(!q)continue;o.n++;
      if(g.door){for(const e of cap)if(e.b&&e.d>q.d&&gateUnder(g,e.b))o.draw.push(id+' '+g.label);if(REGION().hall&&q.d<g.x+g.y+1)o.draw.push(id+' 안쪽 '+g.label)}
      for(let k=1;k<4;k++){const i=Math.floor(g.x)+k,j=Math.floor(g.y)+k;if(i<N&&j<NH&&!gateLow(i,j))o.trees.push(id+' '+g.label)}}}
    return o});
  ok(`드나드는 전각 문 ${r.doors}개가 모두 남·동쪽 ${r.back.slice(0,4)}`,r.doors>100&&!r.back.length);
  ok(`후산 길 ${r.hq}곳이 건물 뒤가 아님 ${r.hid.slice(0,4)}`,r.hq>15&&!r.hid.length);
  ok(`문은 건물·담 다음에 그림 (${r.n}곳) ${r.draw.slice(0,4)}`,r.n>20&&!r.draw.length);
  ok(`출입구 바로 앞 나무는 낮게 ${r.trees.slice(0,4)}`,!r.trees.length);
  // (무당은 앞 전각이 낮은 한 층이라 화면에서 다 보인다: 어림 계산에서만 뺀다)
  // 후산 길은 걸어서 닿는다
  const w=await p.evaluate(()=>Object.keys(REGIONS).filter(k=>/^hq_[a-z]+$/.test(k)&&REGIONS[k].gates.some(g=>g.to===k+'_back')).filter(id=>{loadRegion(id);const g=REGION().gates.find(q=>q.to===id+'_back');const c=new Set(safeFlood(Math.floor(20),36,4000).map(q=>q.join()));return!c.has(Math.floor(g.x)+','+Math.floor(g.y))}));
  ok('산 아래에서 후산 길까지 걸어간다 '+w.slice(0,5),!w.length);
  ok('오류 없음 '+errs.join(' | ').slice(0,300),!errs.length);
  await b.close()})();
