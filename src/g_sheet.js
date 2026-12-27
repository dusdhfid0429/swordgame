// 요약·상세 시트 (동훈님 2026-12-26 "간결하지만 자세한 내용을 볼 수 있는 뎁스가 존재하고 둘 모두에서 진행이 가능해야 해")
// 시안: https://claude.ai/artifact/TNNfYcMGvaBLucVCCqGEVn  · TDD docs/tdd/37_UI_창_HUD.md
// 터치 화면의 창(#win)은 '요약'(화면 아래 반 시트, 위로 맵이 보임)으로 열리고, 손잡이·'상세 ▲' 단추·머리줄 위로 끌기·글을 내려 읽기로
// 같은 창이 화면 가득 '상세'로 펼쳐진다. 새 창을 겹쳐 열지 않는다. 진행 단추 줄(#wact)은 창 바닥에 붙어 두 단 모두 같은 자리다.
// 보기만 하는 설명 팝업(#ipop·말풍선)은 그대로 세 번째 단 '풀이'다 (2026-12-23 규칙: 팝업엔 진행 단추를 두지 않는다).
// 창 글 가운데 class="d2" 는 상세에서만 보이고, 요약에서는 그 자리에 '자세히 보기 ›' 한 줄이 남는다.
let SHEET=1;
// 처음부터 가득 여는 창: 지도·기록처럼 한눈 요약이 따로 없는 것
const SHEET_FULL={world:1,logs:1,hist:1,help:1,menu:1};   // 설정(menu)은 목록뿐이라 가득
// 고른 것(WSEL)이 없을 때 바닥 단추 줄에 늘 두는 진행 단추. 요약에서도 상세에서도 같은 자리
const WACT_DEF={
  char:()=>B('trainwin','수련하기',{pri:1}),
};
function sheetOn(){return TOUCH&&!!panel&&!$('win').hidden}
function sheetApply(){const w=$('win');if(!w)return;const t=TOUCH&&!!panel;w.classList.toggle('sh1',t&&SHEET===1);w.classList.toggle('sh2',t&&SHEET===2);
  const d=$('wdeep');if(d){d.hidden=!t||!!SHEET_FULL[panel];d.textContent=SHEET===2?'요약 ▼':'상세 ▲';d.setAttribute('aria-expanded',String(SHEET===2))}
  const g=$('wdepth');if(g){g.hidden=!t;g.innerHTML=`<i class="on"></i><i${SHEET===2?' class="on"':''}></i><i></i>`;g.setAttribute('aria-label',SHEET===2?'상세':'요약')}
  const m=/** @type {HTMLElement|null} */($('wbody')&&$('wbody').querySelector(':scope>.d2more'));if(m)m.hidden=SHEET===2}
function sheetSet(n){if(!TOUCH)return;n=n===2?2:1;if(SHEET_FULL[panel])n=2;if(SHEET===n)return;SHEET=n;sheetApply()}
// 머리줄·손잡이 끌기: 위로 → 상세, 아래로 → 상세면 요약, 요약이면 닫기 (g_touch.js 머리줄 손잡이가 부른다)
function sheetDrag(dy){if(dy<-40)sheetSet(2);else if(dy>60){if(SHEET===2&&!SHEET_FULL[panel])sheetSet(1);else closePanels()}}
hook('panelOpen',id=>{if(!panelSame)SHEET=SHEET_FULL[id]?2:1;sheetApply()});   // 같은 창을 새로 그린 것이면 단을 그대로
// 요약에서 글을 내려 읽으면 그대로 상세로 펼친다 (머티리얼 바텀 시트처럼)
function sheetScroll(){if(!sheetOn()||SHEET!==1)return;const b=$('wbody');if(b&&b.scrollTop>48)sheetSet(2)}
// 바닥 단추 줄: 고른 것이 없으면 창마다 정한 진행 단추를 둔다 (말풍선 자리 잡기 wpPlace 뒤에 돈다)
function sheetBar(){if(!TOUCH||!panel||typeof wpBar!=='function')return;const bar=wpBar();
  if(!bar.hidden&&bar.children.length)return;const f=WACT_DEF[panel];const h=f?f():'';
  if(!h){bar.hidden=true;return}bar.innerHTML=`<div class="ib wdef">${h}</div>`;bar.hidden=false}
// .d2(상세에서만) 가 있으면 요약 끝에 '자세히 보기 ›'
function sheetMore(){const b=$('wbody');if(!TOUCH||!b||!panel)return;
  if(b.querySelector('.d2')&&!b.querySelector(':scope>.d2more')){const m=document.createElement('button');m.type='button';m.className='d2more';m.dataset.sheet='2';
    m.innerHTML='<span>자세히 보기</span><i class="ipgo">›</i>';b.appendChild(m)}sheetApply()}
{const w=$('win'),h=w&&w.querySelector('.whead');
  if(h&&!$('wdeep')){const d=document.createElement('button');d.type='button';d.className='btn wdeep';d.id='wdeep';d.hidden=true;d.dataset.sheet='t';h.prepend(d);
    const g=document.createElement('span');g.id='wdepth';g.className='wdepth';g.hidden=true;$('win').prepend(g)}
  if(w&&!$('wgrip')){const g=document.createElement('button');g.type='button';g.id='wgrip';g.setAttribute('aria-label','창 펼치기·접기');g.dataset.sheet='t';w.prepend(g);
    let y0=null;g.addEventListener('pointerdown',e=>{y0=e.clientY});g.addEventListener('pointerup',e=>{if(y0!=null&&Math.abs(e.clientY-y0)>24){sheetDrag(e.clientY-y0);g.dataset.moved='1'}y0=null});
    g.addEventListener('pointercancel',()=>{y0=null})}
  const b=$('wbody');if(b)b.addEventListener('scroll',sheetScroll,{passive:true})}
document.addEventListener('click',e=>{const t=/** @type {any} */(e.target);const s=t&&t.closest&&t.closest('[data-sheet]');if(!s)return;
  if(s.dataset.moved){delete s.dataset.moved;return}
  const v=s.dataset.sheet;sheetSet(v==='t'?(SHEET===2?1:2):+v)});
addEventListener('load',()=>{hook('panelDrawn',sheetMore);hook('panelDrawn',sheetBar)});
