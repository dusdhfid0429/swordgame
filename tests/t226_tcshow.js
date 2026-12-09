// v314 경지 카드 등장 연출 (g_tcshow.js): 조용할 때 저절로 가운데 연출 · 싸움 중엔 미룸 · 누르면 끝 장면 · 고르기 → 상태 칸 · 남은 마디 이어서 · 짧게(명패) · 수련 창 닫고 다시 열기
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const p=await c.newPage();
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});p.on('dialog',d=>d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const shot=n=>p.screenshot({path:require('path').resolve(__dirname,'shots/t226_'+n+'.png')});
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForTimeout(1500);
  await p.evaluate(()=>localStorage.clear());await p.tap('[data-s="new"]');await p.tap('[data-s="side:정"]');await p.tap('[data-s="cls:검"]');await p.tap('[data-s="start"]');await p.waitForTimeout(500);
  const setup=()=>p.evaluate(()=>{TCX.auto=1;closePanels();if(trnOpen)closeTrain();mobs=[];delete P.tc;P.realm=0;const t=tcAll();for(let i=0;i<9;i++)t.got[i]=7;G.lives=1;paused=false});
  const st=()=>p.evaluate(()=>{const el=document.getElementById('tcs');return{open:tcOpenNow(),ready:TCX.ready,paused,n:el?el.querySelectorAll('.tcc').length:0,v:el?el.className:'',pend:P.tc.pend.length,own:Object.values(P.tc.own).reduce((a,b)=>a+b,0),
    flip:el?[...el.querySelectorAll('.tcf')].map(f=>getComputedStyle(f).transform!=='none').every(Boolean):false}});
  // 1) 싸움 중엔 안 나오고, 끝나고 조용해지면 저절로
  await setup();
  await p.evaluate(()=>{const k=Object.keys(MOBS).find(k=>!MOBS[k].boss&&!MOBS[k].elite&&!MOBS[k].villager&&!MOBS[k].passive);const m=mkMob(k,P.x+2,P.y);mobs.push(m);m.aggro=true;m.atk=0;m.dmg=0;m.hp=m.maxHp=1e9;window.TMI=setInterval(()=>{m.aggro=true;m.x=P.x+2;m.y=P.y},50);tcPush(2,1)});
  await p.waitForTimeout(1800);const a0=await st();
  await p.evaluate(()=>{clearInterval(window.TMI);mobs=[]});await p.waitForTimeout(1300);const a1=await st();
  ok(`싸움 중 연출 없음 (열림 ${a0.open}), 싸움 끝나고 ${a1.open?'펼쳐짐':'아직'} · 멈춤 ${a1.paused} · 카드 ${a1.n}장 · ${a1.v}`,!a0.open&&a1.open&&a1.paused&&a1.n===3&&/vA/.test(a1.v));
  await p.waitForTimeout(250);await shot('intro');
  // 2) 연출 중 누르면 끝 장면 (모두 뒤집힘, 고르기 가능)
  await p.tap('#tcs',{position:{x:30,y:700}});await p.waitForTimeout(250);const a2=await st();
  ok(`누르면 끝 장면: 고를 수 있음 ${a2.ready}, 모두 뒤집힘 ${a2.flip}`,a2.ready&&a2.flip);
  await shot('ready');
  // 3) 다시 뽑기·고르기 → 상태 칸으로, 닫히고 풀림
  const rr0=await p.evaluate(()=>P.tc.opt.join());await p.tap('#tcs [data-tc="rr"]');await p.waitForTimeout(2600);const rr1=await p.evaluate(()=>({o:P.tc.opt.join(),rr:P.tc.rr,ready:TCX.ready}));
  ok(`다시 뽑기: ${rr0} → ${rr1.o} (쓴 횟수 ${rr1.rr}), 다시 고를 수 있음 ${rr1.ready}`,rr1.rr===1&&rr1.ready);
  await p.tap('#tcs .tcc');await p.tap('#tcs [data-tc="ok"]');await p.waitForTimeout(250);await shot('pick');await p.waitForTimeout(1200);const a3=await st();
  ok(`고르기 → 닫힘 ${!a3.open}, 고른 카드 ${a3.own}장, 남은 마디 ${a3.pend}, 멈춤 풀림 ${!a3.paused}`,!a3.open&&a3.own===1&&a3.pend===0&&!a3.paused);
  // 4) 한 번 저절로 나온 마디는 '나중에' 뒤 다시 저절로 나오지 않는다 (표만)
  await p.evaluate(()=>tcPush(2,2));await p.waitForTimeout(1400);await p.evaluate(()=>tcSkip());await p.waitForTimeout(200);
  await p.tap('#tcs [data-tc="later"]');await p.waitForTimeout(1600);const a4=await st();const badge=await p.evaluate(()=>{const b=document.getElementById('tcb');return!!b&&!b.hidden});
  ok(`나중에 → 다시 안 나옴 (열림 ${a4.open}), 상태 칸 표 ${badge}`,!a4.open&&badge&&a4.pend===1);
  // 5) 마디 둘이 쌓이면 고른 뒤 다음 카드가 이어서
  await p.evaluate(()=>{P.tc.pend.forEach(x=>x.a=0);tcPush(2,3)});await p.waitForTimeout(1400);await p.evaluate(()=>tcSkip());await p.waitForTimeout(200);
  await p.tap('#tcs .tcc');await p.tap('#tcs [data-tc="ok"]');await p.waitForTimeout(1300);const a5=await st();await p.evaluate(()=>tcSkip());await p.waitForTimeout(200);const a5b=await st();
  ok(`쌓인 마디: 고른 뒤 이어서 펼침 ${a5.open} (남은 ${a5.pend}), 고를 수 있음 ${a5b.ready}`,a5.open&&a5.pend===1&&a5b.ready);
  await p.tap('#tcs .tcc');await p.tap('#tcs [data-tc="ok"]');await p.waitForTimeout(1300);
  // 6) 설정 '카드 연출 짧게' = 명패 던지기, 1.1초 안팎에 끝
  await setup();await p.evaluate(()=>{openPanel('menu')});const btn=await p.evaluate(()=>!!document.querySelector('[data-act="snd:tcfx"]'));
  await p.evaluate(()=>{act('snd:tcfx');closePanels();tcPush(2,1)});await p.waitForTimeout(1100);await shot('short');await p.waitForTimeout(1200);const a6=await st();
  ok(`설정 단추 ${btn} → 짧게 ${a6.v}, 1초 남짓에 고를 수 있음 ${a6.ready}`,btn&&/vC/.test(a6.v)&&a6.ready);
  await p.tap('#tcs [data-tc="later"]');await p.evaluate(()=>{act('snd:tcfx')});
  // 7) 수련 창이 열려 있으면 닫고 펼친 뒤 다시 연다
  await setup();await p.evaluate(()=>{openTrain();paused=false;tcPush(2,1)});await p.waitForTimeout(1500);const a7=await p.evaluate(()=>({open:tcOpenNow(),trn:trnOpen}));
  await p.evaluate(()=>tcSkip());await p.waitForTimeout(200);await p.tap('#tcs [data-tc="later"]');await p.waitForTimeout(300);const a7b=await p.evaluate(()=>trnOpen);
  ok(`수련 창: 닫고 펼침 ${a7.open && !a7.trn}, 닫으면 다시 열림 ${a7b}`,a7.open&&!a7.trn&&a7b);
  ok('오류 없음',errs.length===0);if(errs.length){console.log('ERRORS');errs.slice(0,8).forEach(e=>console.log(' ',e))}
  await b.close();process.exit(0)})();
