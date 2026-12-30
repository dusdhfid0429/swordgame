// 위에서 내려다보는 실내 (동훈님 2026-12-30 "건물 내부를 이런식으로 하는건 어때?"): 개봉 객잔 1층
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
    const g0=ground;o.room=!!g0.room;const up=REGIONS[id+'_2f'].hall;o.up=[up.w,up.h,up.room];o.old=Object.keys(REGIONS).filter(k=>REGIONS[k].hall&&REGIONS[k].hall.room).length;return o});
  ok(`개봉 객잔은 새 실내 ${r.w}×${r.h}`,r.plan&&r.room&&r.w===18&&r.h===14);
  ok(`방 ${r.rooms}칸이 모두 걸어서 이어진다`,r.rooms===3);
  ok(`문·계단·사람·가구 자리 ${r.bad.join(', ')}`,r.bad&&!r.bad.length);
  ok(`위층은 예전 크기·그림 ${r.up}, 새 실내는 아직 ${r.old}곳`,r.up[0]===14&&r.up[1]===12&&!r.up[2]&&r.old===1);
  // 방 안 곳곳에서 그려도 오류가 없고, 한낮과 한밤의 밝기가 같다
  const lum=async t=>{await p.evaluate(t=>{playing=false;tod=t;time=5;P.x=8.5;P.y=9.5;const q=iso(P.x,P.y);cam.x=q.x;cam.y=q.y;draw()},t);return p.evaluate(()=>{const d=ctx.getImageData(C.width/2-150|0,C.height/2-150|0,300,300).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];return s/(d.length/4)/3})};
  const day=await lum(.5),night=await lum(0);ok(`낮 ${day.toFixed(0)} · 밤 ${night.toFixed(0)} 밝기`,day>25&&Math.abs(day-night)<4);
  const ms=await p.evaluate(()=>{for(let y=1;y<NH-1;y++)for(let x=1;x<N-1;x++)if(walk(x,y)){P.x=x+.5;P.y=y+.5;const q=iso(P.x,P.y);cam.x=q.x;cam.y=q.y;draw()}const t=performance.now();for(let i=0;i<30;i++)draw();return(performance.now()-t)/30});
  ok(`모든 칸에서 그림 (한 장 ${ms.toFixed(1)}ms)`,ms<60);
  await p.screenshot({path:__dirname+'/shots/room_inn.png'}).catch(()=>{});
  ok('오류 없음 '+errs.slice(0,3).join(' | '),!errs.length);await b.close()})();
