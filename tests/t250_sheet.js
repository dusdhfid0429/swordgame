// 요약·상세 시트 (동훈님 2026-12-26 "간결하지만 자세한 내용을 볼 수 있는 뎁스… 둘 모두에서 진행이 가능해야 해")
// 터치 창은 반 시트(요약, 맵 보임)로 열리고, 손잡이·'상세 ▲'·위로 끌기로 같은 창이 상세로 펼친다. 바닥 단추 줄은 두 단 모두 같은 자리
const {chromium}=require(process.env.PWPATH||'playwright');
require('fs').mkdirSync(__dirname+'/shots',{recursive:true});
const shot=n=>__dirname+'/shots/'+n+'.png';
(async()=>{
  const b=await chromium.launch();
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const p=await c.newPage();
  const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForTimeout(2500);
  await p.evaluate(()=>localStorage.clear());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.tap('[data-s="new"]');await p.waitForTimeout(200);
  await p.tap('[data-s="side:정"]');await p.tap('[data-s="cls:검"]');await p.tap('[data-s="start"]');await p.waitForTimeout(800);
  await p.evaluate(()=>{if(typeof tcCalm!=='undefined'){tcCalm=()=>false;tcClose()}closePanels();openPanel('char')});await p.waitForTimeout(400);
  const st=()=>p.evaluate(()=>{const w=$('win'),r=w.getBoundingClientRect(),a=$('wact'),d2=document.querySelector('#wbody .d2');
    return{sh1:w.classList.contains('sh1'),sh2:w.classList.contains('sh2'),top:r.top,deep:$('wdeep').textContent,act:!a.hidden&&!!a.querySelector('[data-act="trainwin"]'),
      seal:a.querySelector('.btn.pri')?getComputedStyle(a.querySelector('.btn.pri')).backgroundImage:'',d2:d2?getComputedStyle(d2).display:'none',
      dep:[...document.querySelectorAll('#wdepth i.on')].length,more:!!document.querySelector('#wbody .d2more:not([hidden])')}});
  let s=await st();
  ok(`인물 창은 요약 반 시트로 열린다 (top ${Math.round(s.top)})`,s.sh1&&!s.sh2&&s.top>250&&s.top<450);
  ok('요약: 상세 칸(.d2)은 숨고 "자세히 보기 ›" 줄이 있다',s.d2==='none'&&s.more);
  ok(`요약: 바닥 줄에 주홍 인장 '수련하기' (${s.seal.slice(0,40)})`,s.act&&/gradient/.test(s.seal));
  ok(`머리줄 '상세 ▲', 자리 표시 ◆◇◇ (${s.deep}, ${s.dep})`,/상세/.test(s.deep)&&s.dep===1);
  await p.screenshot({path:shot('t250_sum')});
  await p.tap('#wdeep');await p.waitForTimeout(350);s=await st();
  ok(`'상세 ▲' → 같은 창이 상세로 펼친다 (top ${Math.round(s.top)})`,s.sh2&&s.top<60&&s.d2!=='none'&&!s.more);
  ok('상세: 바닥 줄 단추가 그대로 (진행 가능)',s.act);
  ok(`상세: '요약 ▼', ◆◆◇ (${s.deep}, ${s.dep})`,/요약/.test(s.deep)&&s.dep===2);
  await p.screenshot({path:shot('t250_det')});
  // 상세에서 진행: 바닥 단추가 수련 창을 연다
  await p.tap('#wact [data-act="trainwin"]');await p.waitForTimeout(400);
  ok('상세 바닥 단추로 진행 (수련 창)',await p.evaluate(()=>!!document.querySelector('#trn:not([hidden])')||panel==='train'||!!(typeof trnOn!=='undefined'&&trnOn)));
  // 끌기: 다시 열고 위로 끌면 상세, 아래로 끌면 요약, 한 번 더 아래로 끌면 닫힘
  await p.evaluate(()=>{if(typeof trnClose==='function')trnClose();closePanels();openPanel('char')});await p.waitForTimeout(300);
  await p.evaluate(()=>sheetDrag(-80));s=await st();ok('위로 끌기 → 상세',s.sh2);
  await p.evaluate(()=>sheetDrag(90));s=await st();ok('아래로 끌기 → 요약',s.sh1);
  await p.evaluate(()=>sheetDrag(90));ok('요약에서 아래로 끌기 → 닫힘',await p.evaluate(()=>!panel));
  // 요약에서 '자세히 보기 ›'
  await p.evaluate(()=>openPanel('char'));await p.waitForTimeout(300);
  await p.evaluate(()=>document.querySelector('#wbody .d2more').click());await p.waitForTimeout(300);
  ok("'자세히 보기 ›' → 상세",(await st()).sh2);
  // 요약에서 글을 내려 읽으면 그대로 상세로
  await p.evaluate(()=>{closePanels();openPanel('char')});await p.waitForTimeout(300);
  await p.evaluate(()=>{$('wbody').scrollTop=120;$('wbody').dispatchEvent(new Event('scroll'))});await p.waitForTimeout(200);
  ok('요약에서 내려 읽기 → 상세',(await st()).sh2);
  // 다시 열면 요약부터
  await p.evaluate(()=>{closePanels();openPanel('arts')});await p.waitForTimeout(300);s=await st();
  ok('다른 창은 다시 요약부터',s.sh1);
  // 전체 화면 창(세계 지도 등)은 시트 없이 그대로
  await p.evaluate(()=>{closePanels();openPanel('logs')});await p.waitForTimeout(300);
  ok('기록 창은 펼침 단추 없음',await p.evaluate(()=>$('wdeep').hidden&&!$('win').classList.contains('sh1')));
  ok('오류 없음 '+errs.slice(0,3).join(' | '),errs.length===0);
  await b.close();
})();
