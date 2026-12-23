// 2026-12-23 (동훈님 "케릭터가 바위 앞에 있지만 레이어가 뒤로 나와서 덮히고 있어"): 전각 앞 인물을 나중에 그리는 규칙(g_draw.js)이
// 나무·바위·봉우리까지 끌어올려, 화산 외원 패루 옆 봉우리가 그 앞에 선 주인공을 덮었다. 맵 물건 깊이는 제자리, 주인공이 봉우리보다 나중
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const p=await c.newPage();
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForTimeout(1500);
  await p.evaluate(()=>localStorage.clear());await p.tap('[data-s="new"]');await p.tap('[data-s="side:정"]');await p.tap('[data-s="cls:검"]');await p.tap('[data-s="start"]');await p.waitForTimeout(500);
  const r=await p.evaluate(()=>{enterRegion('hq_hwasan_outer',N/2,NH/2);mobs.length=0;let L;hook('drawList',l=>{L=l});
    // 전각 바로 옆(앞 줄) 봉우리를 찾아 그 앞 칸에 주인공을 세운다
    let s=null;for(let j=1;j<NH-2&&!s;j++)for(let i=1;i<N-2&&!s;i++)if(objs[j][i]==='spire'&&!objs[j+1][i+1]&&builds.some(b=>i+.5>=b.x-.5&&j+.5>=b.y+b.h&&j<b.y+b.h+2&&i<b.x+b.w))s={i,j};
    if(!s)return{none:1};enterRegion('hq_hwasan_outer',s.i+1.3,s.j+1.3);mobs.length=0;draw();
    const moved=L.filter(o=>o.ht!=null&&Math.abs(o.d-o.x-o.y)>.01).length,sp=L.findIndex(o=>o.x===s.i+.5&&o.y===s.j+.5),hero=L.findIndex(o=>o.x===P.x&&o.y===P.y);
    return{s,moved,sp,hero}});
  ok(`전각 옆 봉우리 찾음 ${JSON.stringify(r.s)}`,!r.none);
  ok(`맵 물건 깊이 끌어올림 없음 (${r.moved})`,r.moved===0);
  ok(`앞에 선 주인공이 봉우리보다 나중에 그려짐 (봉우리 ${r.sp}, 주인공 ${r.hero})`,r.sp>=0&&r.hero>r.sp);
  ok(`오류 없음 ${errs.join(' | ')}`,errs.length===0);
  await b.close()})();
