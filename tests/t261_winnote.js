// 동훈님 2026-12-31 "이화면에서 참오안의 버튼들이 작동을 안해": 적이 가까이 있으면 참오가 말없이 거절됐고, 까닭(알림)은 창에 가려 안 보였다.
// 참오는 싸움 중에도 되고, 창 단추를 눌러 나온 알림은 터치 창 위에 보인다. 그 밖의 알림은 창이 열린 동안 감춘다
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:416,height:657},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(400);
  const tap=async s=>{const l=p.locator(s).first();await l.evaluate(e=>e.scrollIntoView({block:'center'}));const r=await l.boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await p.waitForTimeout(150)};
  const seen=()=>p.evaluate(()=>[...document.querySelectorAll('.sysmsg p')].filter(e=>e.offsetParent&&getComputedStyle(e).visibility==='visible').map(e=>e.textContent).join(' / '));
  // 행낭 가득 + 적이 바로 옆 + 상세 시트에서 비급 → 참오
  const id=await p.evaluate(()=>{closePanels();const t=Object.values(ARTS).find(a=>a.n==='탈혼검');P.bag=[];for(let i=0;i<24;i++)P.bag.push(i===3?mkBook(t.id,0):mkWeapon('검',1,0));
    const m=mobs.find(x=>x.hp>0)||mobs[0];m.x=P.x+2;m.y=P.y;m.aggro=true;m.d={...m.d,villager:0};mobs=[m];openPanel('bag');sheetSet(2);return P.bag[3].id});
  ok('적이 가까이 있다',await p.evaluate(()=>inCombat()));
  await tap(`.bgrid [data-wp="bag|i:${id}"]`);await tap('#wact [data-act^="chask"]');
  await tap('#wact [data-act="chno"]');
  ok('그만둔다: 참오 칸이 닫힌다',await p.evaluate(()=>!$('chask')&&P.bag.length===24));
  await tap('#wact [data-act^="chask"]');await tap('#wact [data-act$=":pc"]');
  const r=await p.evaluate(()=>({n:P.bag.length,mkp:(P.mkp||{})[0]})),s1=await seen();
  ok(`싸움 중 창안 조각: 책 ${r.n}권 · 조각 ${r.mkp}, 알림 '${s1}'`,r.n===23&&r.mkp===1&&s1.includes('창안 조각 +1'));
  // 읽을 수 없는 비급의 '읽기'는 까닭이 창 위에 보인다. 단추와 무관한 알림은 감춘다
  await p.evaluate(()=>{document.querySelector('.sysmsg').innerHTML='';log('지나가는 소문','info')});
  ok('창과 무관한 알림은 감춘다',await seen()==='');
  const no=await p.evaluate(()=>{P.sp.암기=1;P.bag[0]=mkSBook('암기');renderOpen();const it=P.bag[0];act('read:'+it.id);return readBlock(it)});
  const s2=await seen();ok(`읽기 거절 까닭 '${s2}'`,!!no&&s2.includes(no));
  ok('알림이 터치를 막지 않는다',await p.evaluate(()=>getComputedStyle(document.querySelector('.sysmsg p.act')).pointerEvents==='none'));
  await p.waitForTimeout(300);await p.screenshot({path:require('path').resolve(__dirname,'shots/t261_winnote.png')}).catch(()=>{});
  console.log(errs.length?'ERRORS '+errs.join(' | '):'no console errors');await b.close()})();
