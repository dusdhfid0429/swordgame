// v328: 접기 대신 설명 팝업. v321 (동훈님 2026-12-18 "모든 창에 글이 너무 많아", "게임에 존재하는 모든 창"): 터치 화면 모든 창에서 긴 설명은 숨기고('설명' 단추로 보기),
// 글이 긴 카드·큰 카드는 접고(자세히), 긴 목록이 여럿인 창(역참)은 목록을 접는다. 산적궁수 등 원거리 졸개 공격력 RANGED_K배.
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(400);
  const txt=()=>p.evaluate(()=>$('wbody').innerText.replace(/\s+/g,' ').length);
  // v328 (동훈님 2026-12-19 "글은 원하는 사람이 하나의 뎁스를 더 진행해서 볼 수 있어야… 접었다 폈다 말고 팝업창"): 창 안에서 글이 펼쳐지지 않는다
  // 1. 정세 창: 긴 설명 숨김, '설명' 단추 → 팝업
  await p.evaluate(()=>{HELP_ON=false;closePanels();openPanel('story')});await p.waitForTimeout(200);
  const a=await txt(),hid=await p.evaluate(()=>document.querySelectorAll('#wbody p.note.bh').length);
  await p.tap('#whelp');await p.waitForTimeout(200);const b2=await txt();
  const pop=await p.evaluate(()=>({vis:!$('ipop').hidden,n:$('ipbody').innerText.length}));
  ok(`정세 창 글 ${a}자 (숨긴 설명 ${hid}) → 설명 단추는 팝업(${pop.n}자), 창 글은 그대로 ${b2}자`,hid>0&&pop.vis&&pop.n>40&&b2===a);
  await p.evaluate(()=>gameBack());ok('뒤로 → 팝업만 닫힘',await p.evaluate(()=>$('ipop').hidden&&!$('win').hidden));
  // 2. 글이 긴 카드의 '자세히' → 팝업 (카드는 그대로 한 줄), 다시 그려도 팝업 유지
  const r2=await p.evaluate(()=>{for(const id of['story','char','quest','world','ally','life']){closePanels();openPanel(id);const c=document.querySelector('#wbody .card.cf');if(!c)continue;
      const h0=c.offsetHeight,bt=c.querySelector('.cfbtn');bt.click();const h1=c.offsetHeight,k=IPSEL;renderOpen();return{id,h0,h1,k,keep:IPSEL===k&&!$('ipop').hidden}}return null});
  ok(`카드 자세히 → 팝업, 카드 높이 그대로 ${JSON.stringify(r2)}`,r2&&r2.h0===r2.h1&&r2.keep);
  // 3. 역참: 세력별 목록은 제목만, 누르면 그 목록이 팝업. 팝업 안 '가기'가 듣는다
  const r3=await p.evaluate(()=>{closePanels();openNpc(npcsHere().find(n=>n.id==='post'));const hs=[...document.querySelectorAll('#wbody h4.lgh')];const vis=document.querySelectorAll('#wbody .list.lgx').length;
    hs[0].click();return{n:hs.length,vis,pop:!$('ipop').hidden&&$('ipbody').querySelectorAll('[data-act^="goto"]').length,h:$('wbody').scrollHeight/$('wbody').clientHeight}});
  ok(`역참 목록 ${r3.n}개는 제목만(${r3.vis}) → 누르면 팝업에 길 ${r3.pop}개, 높이 ${r3.h.toFixed(1)}화면`,r3.n>=2&&r3.vis===r3.n&&r3.pop>0&&r3.h<2.5);
  const r3b=await p.evaluate(()=>{const r0=P.reg;window.__acts=[];const A=act;window.act=x=>{__acts.push(x)};$('ipbody').querySelector('[data-act^="goto"]').click();window.act=A;return __acts});
  ok(`팝업 안 단추 → act ${r3b}`,r3b.length===1&&/^goto/.test(r3b[0]));
  // 3'. 팝업 안에서 단추를 눌러도 팝업은 새 내용으로 남는다 (요대 '암기 빼기')
  const r3c=await p.evaluate(()=>{closePanels();P.mats={};P.eq.weapon=mkWeapon('암',1,0);recalc();addMat('매화침',3);addMat('회선표',3);addMat('독사침',3);openPanel('bag');
    const row=[...document.querySelectorAll('#wbody .iprow')].find(r=>/암기 빼기/.test(r.textContent));if(!row)return null;row.click();
    const n0=$('ipbody').querySelectorAll('[data-act^="amr:"]').length;$('ipbody').querySelector('[data-act^="amr:"]').click();
    return{n0,n1:$('ipbody').querySelectorAll('[data-act^="amr:"]').length,vis:!$('ipop').hidden}});
  ok(`암기 빼기 팝업에서 하나 빼도 팝업 유지 ${JSON.stringify(r3c)}`,r3c&&r3c.vis&&r3c.n1===r3c.n0-1);
  // 4'. 주요 창에 접는 칸(details)이 남지 않는다
  const r4b=await p.evaluate(()=>{const o={};for(const id of['char','arts','bag','quest','ally','life','story','world','help','menu']){closePanels();openPanel(id);
    const n=document.querySelectorAll('#wbody details').length;if(n)o[id]=n}closePanels();return o});
  ok(`창 안 접는 칸 없음 ${JSON.stringify(r4b)}`,!Object.keys(r4b).length);
  // 4. 원거리 졸개 공격력
  const r4=await p.evaluate(()=>({a:mkMob('산적궁수',0,0).atk,m:mkMob('산적',0,0).atk}));
  ok(`산적궁수 공격 ${r4.a} < 산적 ${r4.m}`,r4.a<r4.m*.7);
  if(errs.length){console.log('ERRORS');console.log(errs.join('\n'))}await b.close()})();
