// 시간 타이머 표 (사용자 2026-12-01, B안): 시간이 지나면 줄거나 자라는 상태는 g_timers.js 표 하나를 지난다.
// 1) 표 밖에서 P.xxx를 dt로 깎는 줄이 새로 생기면 실패 (평소 흐름만 흐르고 세월 건너뛰기에서 빠지는 일을 막는다)
// 2) 평소 흐름: 독은 피를 깎고, 싸움의 내상은 운기요상하면 빨리 낫는다
// 3) 세월 건너뛰기(passYears): 경맥·내상·독·당가독·혈마단·버프·대기·별미·폭주·동원·작물이 모두 그만큼 흐른다
const fs=require('fs'),path=require('path');const {chromium}=require(process.env.PWPATH||'playwright');
let fail=0;const ok=(name,v)=>{if(!v)fail++;console.log((v?'PASS ':'FAIL ')+name)};
// 1. 정적 검사
{const SRC=path.resolve(__dirname,'../src'),bad=[];
  // 표에 넣지 않아도 되는 것: 저장되지 않는 연출·길찾기 간격 (세월 건너뛰기와 상관없음)
  const ALLOW=[/P\.repath-=dt/,/P\.brkA\.t-=dt/];
  const RX=[/\bP\.[\w.]+(\[[^\]]*\])?\s*-=\s*dt\b/,/\bP\.[\w.]+(\[[^\]]*\])?\s*=\s*Math\.max\(0,\s*\(?P\.[\w.]+[^,;]*-\s*dt/];
  for(const f of fs.readdirSync(SRC).filter(f=>/\.js$/.test(f)&&f!=='g_timers.js'))fs.readFileSync(path.join(SRC,f),'utf8').split('\n').forEach((l,i)=>{
    if(RX.some(r=>r.test(l))&&!ALLOW.some(r=>r.test(l)))bad.push(`${f}:${i+1} ${l.trim().slice(0,90)}`)});
  ok(`표 밖에서 dt로 깎는 P 상태 없음${bad.length?': '+bad.join(' | '):''}`,!bad.length)
  // 게임 시계는 하나: 달력·나이를 더하는 곳은 clockAdvance(g_timers.js)뿐
  const clk=[];for(const f of fs.readdirSync(SRC).filter(f=>/^g_.*\.js$/.test(f)&&f!=='g_timers.js'))fs.readFileSync(path.join(SRC,f),'utf8').split('\n').forEach((l,i)=>{
    if(/G\.cal\s*\+=|P\.age\s*\+=/.test(l))clk.push(`${f}:${i+1}`)});
  ok(`달력·나이는 게임 시계 하나로만 흐름${clk.length?': '+clk.join(' '):''}`,!clk.length)}
(async()=>{
  const b=await chromium.launch();const errs=[];
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const p=await c.newPage();
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});p.on('dialog',d=>d.accept());
  await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForTimeout(1500);
  await p.evaluate(()=>localStorage.clear());await p.tap('[data-s="new"]');await p.tap('[data-s="side:정"]');await p.tap('[data-s="cls:검"]');await p.tap('[data-s="start"]');await p.waitForTimeout(500);
  const ids=await p.evaluate(()=>TIMERS.map(t=>t.id));
  const need=['cd','buff','poison','inj','tdok','hyeolT','weakT','meal','burst','mobil','crop','node'];
  ok(`표에 든 타이머 ${ids.join(',')}`,need.every(k=>ids.includes(k))&&new Set(ids).size===ids.length);
  // 2. 평소 흐름
  const r2=await p.evaluate(()=>{mobs=[];P.hp=P.maxHp;P.poison=1;const h0=P.hp;timersTick(.5);const drain=h0-P.hp,left=P.poison;P.poison=0;
    P.inj=100;P.injS=1;P.injK='fight';P.medit=false;timersTick(1);const a=100-P.inj;P.medit=true;timersTick(1);const m=100-a-P.inj;P.medit=false;
    P.inj=.5;P.injK=null;timersTick(1);return{drain,left,a,m,inj:P.inj,injS:P.injS}});
  ok(`평소 흐름: 독 0.5초에 생명 -${r2.drain.toFixed(1)}(남은 ${r2.left}) · 내상 1초 ${r2.a} / 운기요상 1초 ${r2.m} · 경맥 다 아묾 ${r2.inj}`,
    r2.drain>0&&Math.abs(r2.left-.5)<1e-9&&r2.a===1&&r2.m>1&&r2.inj===0&&r2.injS===0);
  // 3. 세월 건너뛰기
  const r3=await p.evaluate(()=>{const h0=P.hp=P.maxHp;
    P.inj=DAY_SEC*.5;P.injS=1;P.injK=null;P.poison=20;P.tdok=30;P.hyeolT=10;P.weakT=5;P.buff.atk=90;P.buff.atkV=.2;P.fcd[0]=30;P.gcd=3;
    P.meal={n:'시험 별미',t:'atk',v:.1,left:100};P.burst={t:4,force:false,mode:P.mode};
    const pl=(GAE_PLOTS||plots)[0];if(pl){pl.crop=Object.keys(CROPS)[0];pl.g=0;pl.dead=0}
    allies.push({kind:'sect',hp:10,left:120,x:P.x,y:P.y});const ok0=allies.some(a=>a.kind==='sect');
    passYears(1/12);   // 한 달 = DAY_SEC초
    return{inj:P.inj,injS:P.injS,poison:P.poison,tdok:P.tdok,hy:P.hyeolT,weak:P.weakT,buff:P.buff.atk,fcd:P.fcd[0],gcd:P.gcd,meal:P.meal,burst:P.burst,mob:ok0&&!allies.some(a=>a.kind==='sect'),crop:pl?pl.g:1,hp:P.hp>=h0-1e-6,
      log:logHist.slice(-30).some(l=>/세월이 흐르는 사이 상했던 경맥이 아물었/.test(l.t))}});
  ok(`한 달 건너뛰기: 경맥 ${r3.inj}(알림 ${r3.log}) 독 ${r3.poison} 당가독 ${r3.tdok} 혈마단 ${r3.hy}/${r3.weak} 버프 ${r3.buff} 대기 ${r3.fcd}/${r3.gcd} 별미 ${!!r3.meal} 폭주 ${!!r3.burst} 동원 돌아감 ${r3.mob} 작물 ${r3.crop} 생명 그대로 ${r3.hp}`,
    r3.inj===0&&r3.injS===0&&r3.log&&r3.poison===0&&r3.tdok===0&&r3.hy===0&&r3.weak===0&&r3.buff===0&&r3.fcd===0&&r3.gcd===0&&!r3.meal&&!r3.burst&&r3.mob&&r3.crop===1&&r3.hp);
  // 짧게 건너뛰면 남은 만큼만 준다
  const r4=await p.evaluate(()=>{P.inj=DAY_SEC*1.5;P.injS=2;P.injK=null;passYears(1/24);return{left:P.inj/DAY_SEC,injS:P.injS}});
  ok(`한 달 반 부상에 보름 → ${r4.left}달 남음, 무거운 정도 ${r4.injS}`,Math.abs(r4.left-1)<1e-9&&r4.injS===2);
  ok('오류 없음 '+errs.join(' | '),!errs.length);
  await b.close();process.exit(fail?1:0)})();
