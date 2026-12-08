// 2026-12-08 맵 이동 로딩 화면 (동훈님 "맵 이동하여 최초 로드시 히치와 저품질 텍스쳐가 보이는게 별로야"): src/g_loading.js
// 1) 출입구 이동: 새 맵 바닥·풀포기·벼랑이 다 될 때까지 로딩 화면, 걷힐 때는 흐린 미리보기 없이 다 구운 바닥, 그동안 세상 시간 멈춤, 도착 알림은 걷힌 뒤
// 2) regionJump(역참 말 등)도 같은 로딩 화면
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad&touch');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(500);
  let r=await p.evaluate(async()=>{for(const k in GROUND)if(k!==REG)delete GROUND[k];
    const g=REGION().gates.find(g=>!g.door&&g.gyc==null);P.traveling=0;const o={to:g.to,name:REGIONS[g.to].name};let banner=0;const sb=showBanner;showBanner=function(){if(LOAD_ON)banner=-1;else if(!banner)banner=1;return sb.apply(this,arguments)};
    travel(g);const t=performance.now();while(REG!==g.to&&performance.now()-t<3000)await new Promise(r=>setTimeout(r,5));
    o.loadOn=LOAD_ON;o.name2=document.querySelector('.ld-name').textContent;const t1=time,a1=G.cal;
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));o.busyEarly=loadBusy();
    while(FADE.classList.contains('on')&&performance.now()-t<12000){if(LOAD_ON&&o.safe==null){const h=P.hp,inv=P.inv;P.inv=0;hurtP(10,{});o.safe=P.hp===h;P.inv=inv}await new Promise(r=>setTimeout(r,5))}
    o.ms=performance.now()-t;o.busyOff=loadBusy();const src=ground.src||ground;o.baking=!!src.baking;o.hm=HITCH_MS;await new Promise(r=>setTimeout(r,50));o.banner=banner;showBanner=sb;return o});
  ok(`출입구 이동 중 로딩 화면 켜짐 ${r.loadOn}, 맵 이름 '${r.name2}'=${r.name}, 처음엔 굽는 중 ${r.busyEarly}`,r.loadOn===1&&r.name2===r.name&&r.busyEarly);
  ok(`다 준비된 뒤 걷힘 (${r.ms.toFixed(0)}ms): 남은 일 ${r.busyOff}, 바닥 굽는 중 ${r.baking}, 나눠 긋기 시간 되돌림 ${r.hm}`,!r.busyOff&&!r.baking&&r.hm===4);
  ok(`로딩 중 맞지 않음 ${r.safe}, 도착 알림은 걷힌 뒤 ${r.banner}`,r.safe&&r.banner===1);
  // 2. regionJump
  r=await p.evaluate(async()=>{for(const k in GROUND)if(k!==REG)delete GROUND[k];const to=REG==='gaebong'?Object.keys(REGIONS).find(k=>k.startsWith('hq_')):'gaebong';const R=REGIONS[to],a=arriveAt?arriveAt(to):{x:20.5,y:20.5};
    regionJump(to,a.x,a.y);const o={on:FADE.classList.contains('on'),lo:LOAD_ON};const t=performance.now();
    while(FADE.classList.contains('on')&&performance.now()-t<12000)await new Promise(r=>setTimeout(r,5));o.busyOff=loadBusy();o.reg=REG===to;return o});
  ok(`regionJump도 로딩 화면 ${r.on&&r.lo===1}, 다 된 뒤 걷힘 ${!r.busyOff}, 도착 ${r.reg}`,r.on&&r.lo===1&&!r.busyOff&&r.reg);
  // 3. 로딩 화면 모습 (눈으로 보기용)
  await p.evaluate(()=>{FADE.classList.add('snap','on');loadShow('hq_hwasan');LDV.style.setProperty('--ld-delay','0s');LDV.querySelector('.ld-bar i').style.width='62%'});await p.waitForTimeout(700);
  await p.screenshot({path:require('path').resolve(__dirname,'shots/t225_loading.png')});
  await p.evaluate(()=>{LOAD_ON=0;HITCH_MS=4;document.body.classList.remove('ld-on');FADE.classList.remove('on','snap')});
  if(errs.length){console.log('ERRORS');console.log(errs.join('\n'))}await b.close()})();
