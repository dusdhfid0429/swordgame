// 마기 공간 일그러짐 (동훈님 2026-11-29): 마기 심법 초식·필살기는 화면을 휘고, 다른 심법·평타는 휘지 않는다. 그림 tests/shots/t200_warp_*.png
const {chromium}=require(process.env.PWPATH||'playwright');const fs=require('fs'),path=require('path');
(async()=>{
  const b=await chromium.launch();const errs=[];const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?touch&noacad');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="cls:검"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{paused=true;const out={};
    const setSim=sid=>{const sm=simOf(sid)[0];P.sims=P.sims||{};P.sims[sm.id]=1;P.sim=sm.id;return sm.el};
    const id=Object.keys(ARTS).find(k=>ARTS[k].cls==='검'&&!ARTS[k].base&&!ARTS[k].sect),A=ARTS[id];P.arts[id]=P.arts[id]||{p:100,f:A.forms.map(()=>1)};P.cur=id;
    const foe=()=>{mobs.length=0;const e=mkMob('목인장',P.x+1.6,P.y+.4,{hp:1e6,atk:0,def:0,hm:0,sp:0,pal:'villager'});mobs.push(e);return e};
    const run=(n,dt=.03)=>{for(let i=0;i<n;i++)update(dt)};
    const snap=()=>{draw();return C.toDataURL('image/jpeg',.85)};
    // 1) 다른 심법(무당) 초식: 일그러짐 없음
    setSim('mudang');warps.length=0;fx=[];projs=[];let e=foe();const X0=mkX(id);qsX(X0,A.forms[0]);exec({p:'arc',rad:1.5,spread:1.6,m:.01,hits:1},e,X0);run(3);out.other=warps.length;
    // 2) 평타: 없음
    out.el=setSim('cheonma');warps.length=0;fx=[];basicStrike(foe());run(3);out.basic=warps.length;
    // 3) 마기 초식: 약한 일그러짐
    warps.length=0;fx=[];projs=[];e=foe();const X1=mkX(id);qsX(X1,A.forms[0]);exec({p:'circle',rad:1.6,m:.01,hits:1},e,X1);run(3);
    out.form=warps.map(w=>({k:w.kind,R:Math.round(w.R),s:+w.s.toFixed(2)}));run(6);out.formImg=snap();const keep=warps.slice();warps.length=0;out.formBefore=snap();warps.push(...keep);
    // 4) 마기 필살기: 크게
    run(40);warps.length=0;fx=[];projs=[];e=foe();ultFire(A,1,e);run(3);
    out.ult=warps.map(w=>({k:w.kind,R:Math.round(w.R),s:+w.s.toFixed(2)}));run(14);
    // 프레임 시간: 일그러짐 있는 장 vs 없는 장
    const t0=performance.now();for(let i=0;i<20;i++)draw();const tw=(performance.now()-t0)/20;out.ultImg=snap();
    const keep2=warps.slice();warps.length=0;const t1=performance.now();for(let i=0;i<20;i++)draw();out.ms={warp:+tw.toFixed(2),none:+((performance.now()-t1)/20).toFixed(2)};out.ultBefore=snap();warps.push(...keep2);
    // 5) 절전: 개수 상한
    PWR.save=1;for(let i=0;i<6;i++)warpAdd(P.x,P.y,'form',1);out.saveMax=warps.length;PWR.save=0;
    // 6) 다 끝나면 사라진다
    run(80);draw();out.left=warps.length;return out});
  const dir=path.join(__dirname,'shots');fs.mkdirSync(dir,{recursive:true});for(const k of ['formImg','formBefore','ultImg','ultBefore'])fs.writeFileSync(path.join(dir,`t200_warp_${k}.jpg`),Buffer.from(r[k].split(',')[1],'base64'));
  console.log(JSON.stringify({...r,formImg:0,formBefore:0,ultImg:0,ultBefore:0}));
  ok('천마신교 심법은 마기',r.el==='마');
  ok('다른 심법 초식은 휘지 않는다',r.other===0);
  ok('평타는 휘지 않는다',r.basic===0);
  ok('마기 초식은 약하게 휜다',r.form.length===1&&r.form[0].k==='form'&&r.form[0].s<=.45);
  ok('마기 필살기는 크게 휜다',r.ult.length>=1&&r.ult.every(w=>w.k==='ult')&&r.ult[0].R>r.form[0].R&&r.ult[0].s>r.form[0].s);
  ok('일그러진 장과 아닌 장의 그림이 다르다',r.ultImg!==r.ultBefore&&r.formImg!==r.formBefore);
  ok(`절전은 동시 ${r.saveMax}개까지`,r.saveMax<=2);
  ok('시간이 지나면 사라진다',r.left===0);
  ok('오류 없음 '+errs.join(' | ').slice(0,300),!errs.length);
  await b.close()})();
