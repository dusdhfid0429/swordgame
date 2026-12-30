// 위에서 내려다보는 실내 (동훈님 2026-12-30 "건물 내부를 이런식으로 하는건 어때?"): 객잔은 여러 칸짜리 방, 나머지 전각은 자동 배치
// 방 셋이 이어지고, 문·계단·사람·가구 앞까지 걸어서 닿고, 위층 크기는 그대로, 밤낮 같은 밝기, 그리기 오류 없음
const {chromium}=require(process.env.PWPATH||'playwright');
const path=require('path');
(async()=>{
  const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:1000,height:800}});p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  const r=await p.evaluate(()=>{const id=hallId('gaebong',0);enterRegion(id,9.5,11.5);const Q=roomPlan(),o={plan:!!Q,w:N,h:NH,bad:[],rooms:0};if(!Q)return o;
    const seen=new Set(['9,11']),q=[[9,11]];while(q.length){const[x,y]=q.pop();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&walk(a,b)){seen.add(k);q.push([a,b])}}}
    const near=(x,y,r)=>[...seen].some(k=>{const[a,b]=k.split(',').map(Number);return Math.hypot(a+.5-x,b+.5-y)<=r});
    o.rooms=Q.floors.filter(f=>[...seen].filter(k=>{const[a,b]=k.split(',').map(Number);return a+.5>f[1]&&a+.5<f[3]&&b+.5>f[2]&&b+.5<f[4]}).length>=5).length;
    for(const g of REGION().gates){if(!seen.has(Math.floor(g.x)+','+Math.floor(g.y)))o.bad.push(g.label);const T=REGIONS[g.to];for(const h of T.gates)if(h.to===id&&!walkAt(h.tx,h.ty))o.bad.push('도착 '+h.label)}
    for(const n of REGION().npcs){if(!walkAt(n.x,n.y))o.bad.push('막힌 자리 '+n.n);if(!near(n.x,n.y,1))o.bad.push('못 닿음 '+n.n)}
    for(const f of Q.furn)if(objs[f[2]][f[1]]!==f[0])o.bad.push('가구 겹침 '+f);
    const g0=ground;o.room=!!g0.room;const up=REGIONS[id+'_2f'].hall;o.up=[up.w,up.h,up.room];o.inns=Object.values(REGIONS).filter(R=>R.hall&&R.name==='객잔').length;o.big=Object.values(REGIONS).filter(R=>R.hall&&R.hall.room).length;return o});
  ok(`개봉 객잔은 새 실내 ${r.w}×${r.h}`,r.plan&&r.room&&r.w===18&&r.h===14);
  ok(`방 ${r.rooms}칸이 모두 걸어서 이어진다`,r.rooms===3);
  ok(`문·계단·사람·가구 자리 ${r.bad.join(', ')}`,r.bad&&!r.bad.length);
  ok(`위층은 예전 크기 ${r.up}, 객잔 ${r.inns}곳 모두 여러 칸 방 (${r.big})`,r.up[0]===14&&r.up[1]===12&&!r.up[2]&&r.inns>=46&&r.big>=r.inns);
  // 다른 성읍 객잔: 사람 자리가 겹치지 않고, 모두 문에서 걸어서 닿는다. 자동 배치 전각은 용도마다 하나씩 들어가 그려 본다
  const v=await p.evaluate(()=>{playing=false;const bad=[],kits={};let inns=0;
    const reach=(x,y)=>{const seen=new Set([x+','+y]),q=[[x,y]];while(q.length){const[a,b]=q.pop();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(a+dx)+','+(b+dy);if(!seen.has(k)&&walk(a+dx,b+dy)){seen.add(k);q.push([a+dx,b+dy])}}}return seen};
    for(const id of Object.keys(REGIONS)){const R=REGIONS[id];if(!R.hall||!R.hall.out)continue;const inn=R.hall.room==='inn',kk=R.hall.room||`${R.hall.kit}${R.hall.mg?' 마교':''} ${R.hall.w}×${R.hall.h}${R.tower?' '+R.tower.k+'/'+R.tower.n:''}`;
      if(inn?++inns%6!==1:kits[kk])continue;kits[kk]=1;const f=R.gates[0];loadRegion(id);P.x=Math.floor(R.hall.w/2)+.5;P.y=R.hall.h-2.5;const q=iso(P.x,P.y);cam.x=q.x;cam.y=q.y;
      try{draw()}catch(e){bad.push(kk+' 그리기 '+e.message)}
      if(!roomPlan()||!ground.room)bad.push(kk+' 새 그림 아님');
      const seen=reach(Math.floor(P.x),Math.floor(P.y)),at=[];
      for(const n of R.npcs){if(![...seen].some(k=>{const[a,b]=k.split(',').map(Number);return Math.hypot(a+.5-n.x,b+.5-n.y)<=1.2}))bad.push(`${id} 못 닿음 ${n.n}`);if(inn){if(at.some(m=>Math.hypot(m[0]-n.x,m[1]-n.y)<.9))bad.push(`${id} 자리 겹침 ${n.n}`);at.push([n.x,n.y])}}
      for(const g of R.gates)if(!seen.has(Math.floor(g.x)+','+Math.floor(g.y)))bad.push(`${id} 막힌 문 ${g.label}`)}
    return{bad,n:Object.keys(kits).length,inns}});
  ok(`객잔 ${v.inns}곳, 전각 갈래 ${v.n}가지: ${v.bad.slice(0,6).join(' / ')}`,!v.bad.length&&v.n>=20);
  // 멸문한 문파의 전각은 천장 등롱이 꺼져 있다
  const dd=await p.evaluate(()=>{const id='in_hq_hwasan_0';loadRegion(id);const a=lamps.filter(l=>roomLit(l)).length;REGION().dead=true;const b=lamps.filter(l=>roomLit(l)).length;draw();REGION().dead=false;enterRegion(hallId('gaebong',0),9.5,11.5);return{a,b}});
  ok(`폐허 등불 ${dd.a} → ${dd.b}`,dd.b<dd.a&&dd.b>0);
  // 방 안 곳곳에서 그려도 오류가 없고, 한낮과 한밤의 밝기가 같다
  const lum=async t=>{await p.evaluate(t=>{playing=false;tod=t;time=5;P.x=8.5;P.y=9.5;const q=iso(P.x,P.y);cam.x=q.x;cam.y=q.y;draw()},t);return p.evaluate(()=>{const d=ctx.getImageData(C.width/2-150|0,C.height/2-150|0,300,300).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];return s/(d.length/4)/3})};
  const day=await lum(.5),night=await lum(0);ok(`낮 ${day.toFixed(0)} · 밤 ${night.toFixed(0)} 밝기`,day>25&&Math.abs(day-night)<4);
  const ms=await p.evaluate(()=>{for(let y=1;y<NH-1;y++)for(let x=1;x<N-1;x++)if(walk(x,y)){P.x=x+.5;P.y=y+.5;const q=iso(P.x,P.y);cam.x=q.x;cam.y=q.y;draw()}const t=performance.now();for(let i=0;i<30;i++)draw();return(performance.now()-t)/30});
  ok(`모든 칸에서 그림 (한 장 ${ms.toFixed(1)}ms)`,ms<60);
  await p.screenshot({path:__dirname+'/shots/room_inn.png'}).catch(()=>{});
  ok('오류 없음 '+errs.slice(0,3).join(' | '),!errs.length);await b.close()})();
