// 새벽 점검(2026-12-25) 고친 것: 화풍 바닥 질감이 모든 굽기 함수에 붙는다(앵커 빗나감 없음), v11 저장도 예도를 받는다, gateLow는 지역이 바뀌면 다시 셈
const {chromium}=require(process.env.PWPATH||'playwright');
const path=require('path');
(async()=>{
  const b=await chromium.launch();const errs=[],warns=[];const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const p=await b.newPage({viewport:{width:900,height:700}});p.on('pageerror',e=>errs.push('PE '+e.message));
  p.on('console',m=>{if(m.type()==='warning'&&/^lin/.test(m.text()))warns.push(m.text())});
  await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  const lin=await p.evaluate(()=>({miss:window.LIN_MISS||[],gae:gaePix.toString().includes('dirtC'),bake:bakePix.toString().includes('dirtC')}));
  ok(`화풍 질감 앵커 모두 찾음 ${lin.miss} ${warns.join(' | ')}`,!lin.miss.length&&!warns.length);
  ok('개봉 바닥(gaePix)·지역 바닥(bakePix)에 질감 겹이 붙음',lin.gae&&lin.bake);
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  const y=await p.evaluate(()=>{playing=false;saveGame(true);const d=JSON.parse(localStorage.getItem(SAVE_KEY));d.v=11;d.notes=[];
    const id=Object.keys(ARTS).find(k=>/^S_jangbaek_\d+$/.test(k)&&ARTS[k].cls==='예');d.P.arts[id]={p:0,f:[true]};d.P.bag=(d.P.bag||[]).filter(w=>w.cls!=='예');if(d.P.eq.weapon&&d.P.eq.weapon.cls==='예')d.P.eq.weapon=null;
    const m=migrateSave(JSON.parse(JSON.stringify(d))),again=migrateSave(JSON.parse(JSON.stringify(m)));
    const n=o=>o.P.bag.filter(w=>w.slot==='weapon'&&w.cls==='예').length;return{id,v:m.v,SV:SAVE_VER,got:n(m),again:n(again)}});
  ok(`v11 저장이 v${y.SV}로 옮겨지며 예도 한 자루 (${y.id}, ${y.got}자루, 다시 옮겨도 ${y.again})`,!!y.id&&y.v===y.SV&&y.got===1&&y.again===1);
  const g=await p.evaluate(()=>{const cv=document.createElement('canvas');cv.width=cv.height=8;const out=[];
    for(const id of['gaebong',...Object.keys(REGIONS).filter(k=>/^hq_/.test(k)).slice(0,3)]){REGIONS[id].bake=()=>cv;loadRegion(id);
      const q=(REGION().gates||[]).find(x=>x.gyc==null);if(!q)continue;const i=Math.floor(q.x)+1,j=Math.floor(q.y)+1;out.push(gateLow(i,j)&&!gateLow(1,1))}
    return out});
  ok(`지역을 옮겨도 출입구 앞 칸만 낮게 (${g})`,g.length>=3&&g.every(Boolean));
  ok('오류 없음 '+errs.join(' | ').slice(0,300),!errs.length);
  await b.close()})();
