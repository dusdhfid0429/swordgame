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
  // 3. 역참: 세력별 목록은 칩으로 하나씩, '가기' 단추는 팝업이 아니라 창에 (동훈님 2026-12-23 "팝업은 그냥 뷰일뿐 해당 컨텐츠를 진행하는 용도가 아냐")
  const r3=await p.evaluate(()=>{closePanels();openNpc(npcsHere().find(n=>n.id==='post'));const vis=()=>[...document.querySelectorAll('#wbody .list[data-seg]')].filter(l=>l.offsetParent).map(l=>l.dataset.seg+':'+l.querySelectorAll('[data-act^="goto"]').length);
    const a=vis(),n=document.querySelectorAll('#wbody .segb').length;document.querySelectorAll('#wbody .segb')[1].click();return{n,a,b:vis(),pop:!$('ipop')||$('ipop').hidden}});
  ok(`역참 칩 ${r3.n}개, 한 목록씩 ${r3.a} → ${r3.b}, 팝업 없음`,r3.n>=2&&r3.a.length===1&&r3.b.length===1&&/^1:/.test(r3.b[0])&&!/:0$/.test(r3.b[0])&&r3.pop);
  // 3'. 할 일이 든 접는 칸(요대 '암기 빼기')은 창에 펼쳐 있고 듣는다
  const r3c=await p.evaluate(()=>{closePanels();P.mats={};P.eq.weapon=mkWeapon('암',1,0);recalc();addMat('매화침',3);addMat('회선표',3);addMat('독사침',3);openPanel('bag');
    const q=()=>[...document.querySelectorAll('#wbody [data-act^="amr:"]')].filter(b=>b.offsetParent);const n0=q().length;if(n0)q()[0].click();return{n0,n1:q().length}});
  ok(`암기 빼기 단추가 창에 ${JSON.stringify(r3c)}`,r3c.n0>0&&r3c.n1===r3c.n0-1);
  // 3''. 모든 창·개봉 사람: 팝업·말풍선으로 옮긴 단추 가운데 창에서 안 보이는 것이 없고, 팝업 본문엔 단추가 없다
  const r3d=await p.evaluate(()=>{const bad=[];P.silver=9999;const chk=n=>{const see=new Set([...document.querySelectorAll('#wbody [data-act],#wact [data-act]')].filter(b=>b.offsetParent).map(b=>b.dataset.act));
      for(const src of[Object.fromEntries(Object.entries(IP).map(([k,v])=>[k,v.h])),WPAUTO])for(const k in src){const t=document.createElement('div');t.innerHTML=src[k];
        for(const b of t.querySelectorAll('button[data-act]'))if(!see.has(b.dataset.act))bad.push(n+' '+k+' '+b.dataset.act);
        if(ipView(src[k]).includes('data-act'))bad.push(n+' '+k+' 팝업에 단추')}};
    for(const id of['char','quest','ally','life','story','hist','world','menu']){closePanels();openPanel(id);chk(id)}
    for(const n of npcsHere()){closePanels();openNpc(n);chk(n.n)}closePanels();return bad});
  ok(`숨은 진행 단추 없음 ${JSON.stringify(r3d.slice(0,4))}`,!r3d.length);
  // 4'. 주요 창에 접는 칸(details)이 남지 않는다
  const r4b=await p.evaluate(()=>{const o={};for(const id of['char','arts','bag','quest','ally','life','story','world','help','menu']){closePanels();openPanel(id);
    const n=document.querySelectorAll('#wbody details').length;if(n)o[id]=n}closePanels();return o});
  ok(`창 안 접는 칸 없음 ${JSON.stringify(r4b)}`,!Object.keys(r4b).length);
  // 4. 원거리 졸개 공격력
  const r4=await p.evaluate(()=>({a:mkMob('산적궁수',0,0).atk,m:mkMob('산적',0,0).atk}));
  ok(`산적궁수 공격 ${r4.a} < 산적 ${r4.m}`,r4.a<r4.m*.7);
  if(errs.length){console.log('ERRORS');console.log(errs.join('\n'))}await b.close()})();
