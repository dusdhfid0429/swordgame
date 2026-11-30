// 화산파 매화 꽃잎 (동훈님 2026-11-30): 화산 무공은 불길 대신 분홍 매화 꽃잎이 검의 궤적을 따라 휘날린다. 다른 문파 무공엔 없다. 그림 tests/shots/t206_maehwa_*.jpg
const {chromium}=require(process.env.PWPATH||'playwright');const fs=require('fs'),path=require('path');
(async()=>{
  const b=await chromium.launch();const errs=[];const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?touch&noacad');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="cls:검"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{paused=true;const out={};
    const learn=id=>{const A=ARTS[id];P.arts[id]=P.arts[id]||{p:100,f:A.forms.map(()=>1)};P.cur=id;return A};
    const foe=()=>{mobs.length=0;const e=mkMob('목인장',P.x+1.6,P.y+.4,{hp:1e6,atk:0,def:0,hm:0,sp:0,pal:'villager'});mobs.push(e);return e};
    const run=(n,dt=.03)=>{for(let i=0;i<n;i++)update(dt)};
    const cnt=t=>fx.filter(f=>f.t===t).reduce((s,f)=>s+f.ps.length,0);
    const crop=()=>{draw();const c=document.createElement('canvas'),k=C.width/W,s=toScreen(P.x,P.y);c.width=c.height=Math.round(300*k);
      c.getContext('2d').drawImage(C,(s.x-150)*k,(s.y-190)*k,300*k,300*k,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.88)};
    const hs=Object.keys(ARTS).find(k=>ARTS[k].sect==='hwasan'&&ARTS[k].cls==='검'&&ARTS[k].forms.length>1);
    const other=Object.keys(ARTS).find(k=>ARTS[k].sect==='mudang'&&ARTS[k].cls==='검');
    out.hs=ARTS[hs]&&ARTS[hs].n;P.sect='hwasan';const sm=simOf('hwasan')[0];P.sims=P.sims||{};P.sims[sm.id]=1;P.sim=sm.id;recalc();
    // 1) 다른 문파 무공: 꽃잎 없음, 재질 입자는 있음
    let A=learn(other);fx=[];projs=[];let e=foe();let X=mkX(other);qsX(X,A.forms[0]);exec({p:'arc',rad:1.5,spread:1.6,m:.01,hits:1},e,X);run(2);out.other={mh:cnt('mh'),el:cnt('el')};
    // 2) 화산 초식: 꽃잎, 불길 없음, 반달은 옅게
    A=learn(hs);run(40);fx=[];projs=[];e=foe();X=mkX(hs);qsX(X,A.forms[0]);exec({p:'arc',rad:1.5,spread:1.8,m:.01,hits:1},e,X);run(1);
    out.form={mh:cnt('mh'),el:cnt('el'),dim:Math.min(...fx.filter(f=>f.t==='arc').map(f=>f.dim||1))};
    run(6);out.img1=crop();run(14);out.img2=crop();
    // 꽃잎은 궤적 방향으로 날아간 뒤 떨어진다: 끝까지 살면 사라짐
    // 3) 필살기: 더 많이
    run(80);fx=[];projs=[];e=foe();ultFire(A,1,e);run(2);out.ult=cnt('mh');run(10);out.img3=crop();
    // 4) 화산 문도 적의 칼질도 꽃잎(간결하게)
    run(80);fx=[];const en=mkMob('목인장',P.x-1.5,P.y,{hp:1e6,atk:0,def:0,hm:0,sp:0});en.sect='hwasan';en.d={...en.d,pal:'npc'};out.foeX=!!foeX(en);if(foeX(en)){foeStrike(en,P);out.foe=cnt('mh')}
    // 5) 상한: 아무리 쏟아도 MH.max 를 넘지 않는다, 절전은 maxSave
    e=foe();fx=[];for(let i=0;i<40;i++){const Y=mkX(hs);qsX(Y,A.forms[0]);exec({p:'arc',rad:1.5,spread:1.6,m:.01,hits:1},e,Y)}run(1);out.cap=cnt('mh');
    fx=[];PWR.save=1;for(let i=0;i<40;i++){const Y=mkX(hs);qsX(Y,A.forms[0]);exec({p:'arc',rad:1.5,spread:1.6,m:.01,hits:1},e,Y)}run(1);out.capSave=cnt('mh');PWR.save=0;
    // 6) 그리는 시간
    fx=[];for(let i=0;i<6;i++){const Y=mkX(hs);qsX(Y,A.forms[i%A.forms.length]);exec({p:'arc',rad:1.5,spread:1.6,m:.01,hits:1},e,Y)}run(8);
    const t0=performance.now();for(let i=0;i<20;i++)draw();out.ms=+((performance.now()-t0)/20).toFixed(2);out.live=cnt('mh');
    run(120);out.left=cnt('mh');out.max=[MH.max,MH.maxSave];return out});
  const dir=path.join(__dirname,'shots');fs.mkdirSync(dir,{recursive:true});for(const k of ['img1','img2','img3'])fs.writeFileSync(path.join(dir,`t206_maehwa_${k}.jpg`),Buffer.from(r[k].split(',')[1],'base64'));
  console.log(JSON.stringify({...r,img1:0,img2:0,img3:0}));
  ok('화산 검 무공을 찾음 '+r.hs,!!r.hs);
  ok('다른 문파 무공엔 꽃잎이 없다',r.other.mh===0&&r.other.el>0);
  ok('화산 초식은 꽃잎, 불길 없음',r.form.mh>=10&&r.form.el===0);
  ok('빛 반달은 옅게',r.form.dim<1);
  ok('필살기는 꽃잎이 더 많다',r.ult>r.form.mh);
  ok('화산 문도 적의 칼질도 꽃잎',!r.foeX||r.foe>0);
  ok(`꽃잎 상한 ${r.cap}/${r.max[0]}, 절전 ${r.capSave}/${r.max[1]}`,r.cap<=r.max[0]&&r.capSave<=r.max[1]&&r.cap>r.capSave);
  ok('시간이 지나면 사라진다',r.left===0);
  ok('오류 없음 '+errs.join(' | ').slice(0,300),!errs.length);
  await b.close()})();
