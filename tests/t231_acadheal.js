// v318 (첫 외부 플레이 2026-12-17 "너무 어렵다"): 무관에서 생명이 거의 안 차 잇단 싸움 끝에 산적두목에게 쓰러지던 문제.
// 대련이 끝나면·무관에 들어오면 생명을 채우고, 생명이 낮으면 금창약 칸을 표시·한 번 알림. 의뢰 중 잡은 산적두목도 과제에 센다. 무관 중엔 깨달음 카드를 저절로 펼치지 않는다
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html'));await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(400);
  // 1. 대련을 이기고 나면 생명이 가득
  const r1=await p.evaluate(()=>{acadSpar('mate');const e=mobs.find(m=>m.acadSpar);P.hp=Math.round(P.maxHp*.3);acadDuelEnd(true,e);return{hp:P.hp,max:P.maxHp,done:!!P.acad.c.spar_mate}});
  ok(`대련 승리 뒤 생명 ${r1.hp}/${r1.max}`,r1.done&&r1.hp===r1.max);
  // 2. 생명이 낮으면 금창약 칸 표시 + 한 번만 알림
  await p.evaluate(()=>{P.mats.금창약=3;P.hp=Math.round(P.maxHp*.2)});await p.waitForTimeout(700);
  const r2=await p.evaluate(()=>({hl:$('ts_gc').classList.contains('achl'),tip:P.acad.c.lowTip,n:[...document.querySelectorAll('#log > *')].filter(e=>e.textContent.includes('금창약 칸')).length}));
  await p.waitForTimeout(500);const n2=await p.evaluate(()=>logHist.filter(l=>l.t.includes('금창약 칸')).length);
  ok(`생명 2할: 금창약 칸 표시 ${r2.hl}, 알림 ${n2}번`,r2.hl&&r2.tip===1&&n2===1);
  // 3. 수련곡에서 다친 채 무관으로 돌아오면 생명이 찬다
  await p.evaluate(()=>{loadRegion(acadField(P.side));P.reg=REG});await p.waitForTimeout(300);
  const f=await p.evaluate(()=>{P.hp=10;return REG});
  await p.evaluate(()=>{loadRegion(acadReg());P.reg=REG});await p.waitForTimeout(300);
  const r3=await p.evaluate(()=>({reg:REG,hp:P.hp,max:P.maxHp}));
  ok(`수련곡(${f}) → 무관(${r3.reg}) 생명 ${r3.hp}/${r3.max}`,r3.hp===r3.max);
  // 4. 의뢰 중에 잡은 산적두목도 '산적두목 처치' 과제에 센다
  const r4=await p.evaluate(()=>{const a=P.acad;a.stage=3;a.done={};a.base={};a.cur=null;acadCheck();const g0=acadCurK();
    loadRegion(acadField(P.side));P.reg=REG;const e=mobs.find(m=>m.kind==='산적두목')||mkMob('산적두목',20,5);runHooks('kill',e);
    a.c.qd={'acad:0':1,'acad:1':1,'acad:3':1};acadCheck();const g1=acadCurK();return{g0,g1,boss:a.c.boss}});
  ok(`의뢰 과제(${r4.g0}) 중 두목 처치 ${r4.boss} → 의뢰 셋 보고 뒤 다음 과제 ${r4.g1} (두목 과제는 이미 끝)`,r4.g0==='quest'&&r4.boss===1&&r4.g1!=='boss'&&!!r4.g1);
  // 5. 무관 중엔 깨달음 카드를 저절로 펼치지 않는다 (졸업하면 펼친다)
  const r5=await p.evaluate(()=>{const on=tcCalm();const sv=P.acad.grad;P.acad.grad=1;const off=tcCalm();P.acad.grad=sv;return{on,off}});
  ok(`깨달음 카드 저절로 펼침: 무관 중 ${r5.on}, 졸업 뒤 ${r5.off}`,r5.on===false&&r5.off===true);
  if(errs.length){console.log('ERRORS');console.log(errs.join('\n'))}await b.close()})();
