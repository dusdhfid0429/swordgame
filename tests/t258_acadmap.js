// 2026-12-30 동훈님 "패천관이랑 청운무관이 맵이 같은데???": 무관마다 본관 배치(data/academy.json ACAD_MAP)를 따로 둔다.
// 두 무관의 지형·건물이 다르고, 패천관에서도 NPC·장소·목인장·출입구·경공 출발점에 걸어서 닿는지 본다.
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:1100,height:760}});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html'));await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  const d=await p.evaluate(()=>{const a=REGIONS.acad_jeong,b=REGIONS.acad_sacheon,key=R=>R.stage.builds.map(o=>[o.x,o.y,o.w,o.h,o.form||''].join()).join('|');
    return{th:[a.theme,b.theme],fth:[REGIONS.acad_jeong_field.theme,REGIONS.acad_sacheon_field.theme],same:key(a)===key(b)}});
  ok(`지형 다름 ${d.th} / 수련곡 ${d.fth}`,d.th[0]!==d.th[1]&&d.fth[0]!==d.fth[1]);ok('건물 배치 다름',!d.same);
  for(const side of['정','사']){
    await p.evaluate(s=>{if(playing){playing=false}showCreate();CR.side=s;beginLife()},side);await p.waitForFunction(()=>playing);await p.waitForTimeout(500);
    const r=await p.evaluate(()=>{const R=REGION(),s=R.arrive,seen=new Set(),q=[[Math.floor(s.x),Math.floor(s.y)]];seen.add(q[0]+'');
      while(q.length){const[x,y]=q.shift();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,c=y+dy,k=a+','+c;if(a<0||c<0||a>=N||c>=NH||seen.has(k)||!walk(a,c))continue;seen.add(k);q.push([a,c])}}
      const near=(x,y)=>[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>seen.has((Math.floor(x)+dx)+','+(Math.floor(y)+dy)));
      const bad=[...R.npcs.filter(n=>!near(n.x,n.y)).map(n=>n.id),...Object.entries(acadSpots()).filter(([k,[x,y]])=>!near(x,y+1.2)).map(([k])=>k),
        ...R.gates.filter(g=>!near(g.x,g.y)).map(g=>g.to),...mobs.filter(m=>m.acadDummy&&!near(m.x,m.y)).map(()=>'목인장')];
      if(!near(...acadMap().rescue))bad.push('rescue');if(!near(...ACAD_GKC.startAt))bad.push('경공');
      return{reg:REG,bad,dummy:mobs.filter(m=>m.acadDummy).length}});
    ok(`${side} ${r.reg}: 목인장 ${r.dummy}, 닿지 않는 곳 ${r.bad.join(',')||'없음'}`,r.dummy===3&&!r.bad.length)}
  if(errs.length){console.log('ERRORS');console.log(errs.join('\n'))}await b.close()})();
