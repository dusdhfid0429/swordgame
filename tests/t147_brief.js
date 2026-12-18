// v230 창 설명 줄이기 (동훈님 2026-11-02 "이런 설명들이 너무 글이 많아"): 무공창·심법·경공·보법·패시브 설명은 칩 한 줄 + 접은 '자세히',
// 다른 긴 설명 줄은 두 줄로 자르고 누르면 펼친다. 펼친 칸은 창을 다시 그려도 열려 있다.
const {chromium}=require(process.env.PWPATH||'playwright');const path=require('path');
(async()=>{
  const b=await chromium.launch();const errs=[];const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(500);
  await p.evaluate(()=>{P.opened=Object.assign(P.opened||{},{mu:1});WTAB.arts=0;openPanel('arts')});await p.waitForTimeout(300);
  // v328 (동훈님 "접었다 폈다 말고 팝업"): 터치에서는 접는 칸 대신 한 줄 '›' 줄, 누르면 설명 팝업
  let r=await p.evaluate(()=>{const w=$('wbody');const f=w.querySelector('.iprow[data-ip="d:artsHow"]');
    return{row:!!f,det:w.querySelectorAll('details').length,chips:f?f.querySelectorAll('.chip').length:0,vis:w.innerText.includes('1.7초'),gy:!!w.querySelector('.iprow[data-ip="d:gy"]')}});
  await p.screenshot({path:path.resolve(__dirname,'shots/t147_arts.png')});
  ok(`무공창 요령: 한 줄 줄 ${r.row}·칩 ${r.chips}개, 접는 칸 ${r.det}, 본문 안 보임 ${!r.vis}, 기연 줄 ${r.gy}`,r.row&&r.det===0&&r.chips>=3&&!r.vis&&r.gy);
  await p.tap('.iprow[data-ip="d:artsHow"]');await p.waitForTimeout(150);
  r=await p.evaluate(()=>{const a=!$('ipop').hidden&&$('ipbody').innerText.includes('1.7초');renderOpen();return{a,b:!$('ipop').hidden&&IPSEL==='d:artsHow'}});
  ok(`누르면 팝업에 본문, 다시 그려도 팝업 유지 ${JSON.stringify(r)}`,r.a&&r.b);
  await p.tap('#ipx');r=await p.evaluate(()=>$('ipop').hidden);ok(`닫기 → 팝업 닫힘 ${r}`,r);
  await p.evaluate(()=>{WTAB.arts=1;renderOpen()});await p.waitForTimeout(300);
  r=await p.evaluate(()=>{const w=$('wbody');const ks=[...w.querySelectorAll('.iprow')].map(d=>d.dataset.ip);
    const long=[...w.querySelectorAll('p.note')].filter(n=>n.offsetParent&&n.textContent.length>110).length;return{ks,long}});
  await p.screenshot({path:path.resolve(__dirname,'shots/t147_suryeon.png')});
  ok(`심법·보법 탭 팝업 줄 ${r.ks.join(',')}, 보이는 긴 설명 ${r.long}`,['d:sim','d:gg','d:bob','d:pas'].every(k=>r.ks.includes(k))&&r.long===0);
  // 다른 창의 긴 설명은 두 줄로 잘리고 누르면 펼친다
  await p.evaluate(()=>{HELP_ON=true;closePanels();openPanel('world')});   // v321: 터치는 긴 설명을 숨기고 '설명' 단추를 켜면 예전처럼 두 줄로 자른다
  await p.waitForTimeout(300);
  r=await p.evaluate(()=>{const n=$('wbody').querySelector('p.note.clamp');if(!n)return null;const h0=n.clientHeight;n.click();const h1=n.clientHeight;return{h0,h1,open:n.classList.contains('open')}});
  ok(`정세 창 긴 설명 두 줄로 자름·누르면 펼침 ${JSON.stringify(r)}`,r&&r.open&&r.h1>r.h0&&r.h0<=40);
  ok('오류 없음 '+errs.join(' | '),!errs.length);
  await b.close();
})();
