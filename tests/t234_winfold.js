// v321 (동훈님 2026-12-18 "모든 창에 글이 너무 많아", "게임에 존재하는 모든 창"): 터치 화면 모든 창에서 긴 설명은 숨기고('설명' 단추로 보기),
// 글이 긴 카드·큰 카드는 접고(자세히), 긴 목록이 여럿인 창(역참)은 목록을 접는다. 산적궁수 등 원거리 졸개 공격력 RANGED_K배.
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(400);
  const txt=()=>p.evaluate(()=>$('wbody').innerText.replace(/\s+/g,' ').length);
  // 1. 정세 창: 긴 설명 숨김, 설명 켜면 다 보임
  await p.evaluate(()=>{HELP_ON=false;closePanels();openPanel('story')});await p.waitForTimeout(200);
  const a=await txt(),hid=await p.evaluate(()=>document.querySelectorAll('#wbody p.note.bh').length);
  await p.tap('#whelp');await p.waitForTimeout(200);const b2=await txt();
  ok(`정세 창 글 ${a}자 (숨긴 설명 ${hid}) → 설명 켜면 ${b2}자`,hid>0&&b2>a*1.3);
  await p.tap('#whelp');await p.waitForTimeout(150);
  // 2. 접힌 카드의 '자세히'를 누르면 그 카드만 펼치고, 다시 그려도 열림
  const r2=await p.evaluate(()=>{const c=document.querySelector('#wbody .card.cf');if(!c)return null;const k=c.querySelector('.cfbtn').dataset.cf;c.querySelector('.cfbtn').click();renderOpen();
    const c2=[...document.querySelectorAll('#wbody .card.cf')].find(x=>x.querySelector('.cfbtn').dataset.cf===k);return{open:c2&&c2.classList.contains('open')}});
  ok(`카드 자세히 → 펼침 유지 ${JSON.stringify(r2)}`,r2&&r2.open);
  // 3. 역참: 세력별 목록이 접히고 제목을 누르면 펼침
  const r3=await p.evaluate(()=>{closePanels();openNpc(npcsHere().find(n=>n.id==='post'));const hs=[...document.querySelectorAll('#wbody h4.lgh')];const vis=document.querySelectorAll('#wbody .list.lgx').length;
    hs[0].click();return{n:hs.length,vis,after:document.querySelectorAll('#wbody .list.lgx').length,h:$('wbody').scrollHeight/$('wbody').clientHeight}});
  ok(`역참 목록 ${r3.n}개 접힘(${r3.vis}) → 하나 펼침 ${r3.after}, 높이 ${r3.h.toFixed(1)}화면`,r3.n>=2&&r3.vis===r3.n&&r3.after===r3.n-1);
  // 4. 원거리 졸개 공격력
  const r4=await p.evaluate(()=>({a:mkMob('산적궁수',0,0).atk,m:mkMob('산적',0,0).atk}));
  ok(`산적궁수 공격 ${r4.a} < 산적 ${r4.m}`,r4.a<r4.m*.7);
  if(errs.length){console.log('ERRORS');console.log(errs.join('\n'))}await b.close()})();
