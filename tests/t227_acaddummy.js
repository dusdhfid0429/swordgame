// 2026-12-09 동훈님 "초기 무관에 목인장들이 없어졌어": 무관에서 '저장소 선택'(toTitle) → 이어하기, 또는 무관에서 쓰러져 새 생을 다시 무관에서 시작하면
// 지금 맵(REG)이 그대로라 startPlay가 맵을 다시 열지 않았고, 비운 몹 목록에 목인장이 다시 서지 않았다. g_screens.js regStale
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:1100,height:760}});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html'));await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(400);
  const n=()=>p.evaluate(()=>({reg:REG,d:mobs.filter(m=>m.acadDummy).length}));
  const r0=await n();ok(`새 생: ${r0.reg} 목인장 ${r0.d}`,r0.reg==='acad_jeong'&&r0.d===3);
  // 1. 저장소 선택 → 이어하기
  await p.evaluate(()=>toTitle());await p.waitForTimeout(300);await p.click('[data-s="cont"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(400);
  const r1=await n();ok(`저장소 선택 → 이어하기: ${r1.reg} 목인장 ${r1.d}`,r1.reg==='acad_jeong'&&r1.d===3);
  // 2. 무관에 있는 채로 새 생을 시작해 다시 무관
  await p.evaluate(()=>{playing=false;showCreate();CR.side="정";beginLife()});await p.waitForTimeout(400);
  const r2=await n();ok(`무관에서 새 생 → 다시 무관: ${r2.reg} 목인장 ${r2.d}`,r2.reg==='acad_jeong'&&r2.d===3);
  // 3. 저장소 선택 → 새 칸에서 처음부터 (같은 무관)
  await p.evaluate(()=>toTitle());await p.waitForTimeout(300);
  await p.evaluate(()=>{showCreate();CR.side="정";beginLife()});await p.waitForTimeout(400);
  const r3=await n();ok(`저장소 선택 → 새로 시작: ${r3.reg} 목인장 ${r3.d}`,r3.reg==='acad_jeong'&&r3.d===3);
  if(errs.length){console.log('ERRORS');console.log(errs.join('\n'))}await b.close()})();
