// v327 위젯 말풍선 (동훈님 2026-12-18 "팝업창 형태의 처리를 무공창 등 선택을 통해 조작이 가능한 곳에 일괄 적용, 우리 게임의 위젯 시스템"):
// 목록에서 하나(칸·줄)를 누르면 그 바로 아래(아래가 모자라면 위)에 말풍선 창이 뜨고, 설명과 쓸 수 있는 단추가 그 안에 있다. 꼬리는 누른 것을 가리킨다.
// 다시 누르거나 창 안 빈 곳을 누르면 닫힌다. 터치 화면에서만 쓴다 (PC 개발 화면은 예전 목록 그대로).
// 쓰는 법: 고를 것에 wpA(범위,열쇠) 속성을 달고, WPD[범위]=열쇠=>말풍선 html 을 등록한다. 고른 것은 WSEL='범위|열쇠'.
// 2026-12-23 (동훈님 "팝업은 정보를 자세하게 보여주는 창이야 그냥 뷰일뿐 해당 컨텐츠를 진행하는 용도가 아냐"): 말풍선·설명 팝업에는 진행 단추를 두지 않는다.
// 목록 줄은 단추(사기·맡기·완료·수락)를 줄에 바로 달고, 줄 글을 누르면 설명만 뜬다. 칸(행낭)·무공처럼 고른 뒤 쓰는 것은 창 맨 아래 붙박이 '단추 줄'(#wact)에 나온다.
// 말풍선 html 이 빈 글이면(물건이 없어졌거나 다 썼으면) 저절로 닫힌다.
let WSEL=null,WSRC=0;const WPD={};
hook('panelOpen',()=>{WSEL=null});
// 등급 색 (하승·중승·상승·절정·천고) — 아이콘 틀 색
const WP_GC=['#9a8a6a','#d8c9a0','#7cc46a','#e0b050','#f0c040'];
const PAS_ICO={spd:'민첩',hp:'지구력',qi:'진기',atk:'근력',def:'지구력',crit:'민첩',hreg:'약',qreg:'심법'};
const wpOn=(s,k)=>WSEL===s+'|'+k;
const wpA=(s,k)=>`data-act="wp:${s}|${k}" data-wp="${s}|${k}"`;
function wpHtml(){if(!WSEL)return'';const i=WSEL.indexOf('|'),f=WPD[WSEL.slice(0,i)];if(!f)return'';
  try{return f(WSEL.slice(i+1))||''}catch(e){typeof crashErr==='function'&&crashErr('wpop '+WSEL+': '+e.message);return''}}
let WP_MOVED=false;   // 말풍선을 보이려고 스크롤을 옮겼으면 renderOpen이 읽던 자리로 되돌리지 않는다
function wpToggle(k){WSEL=WSEL===k?null:k;renderOpen()}
// 한 줄짜리 목록 줄: 아이콘 · 이름 · 작은 한 줄 · (오른쪽 표시). 누르면 말풍선
function wpRow(s,k,ico,col,name,sub,tag,on,btn,mo){
  return `<div class="arow wrow${on?' on':''}${wpOn(s,k)?' sel':''}" ${wpA(s,k)} role="button">${icoBox(ico,col,'',mo)}<div class="anm"><b style="color:${col}">${name}</b>${sub?`<small>${sub}</small>`:''}</div>${tag?`<span class="tag">${tag}</span>`:''}${btn||''}</div>`}
// 같은 열쇠가 두 군데(행낭 장비 칸과 격자 등) 있으면 누른 쪽에 붙는다
document.addEventListener('pointerdown',e=>{const t=/** @type {any} */(e.target);const c=t&&t.closest&&t.closest('#wbody [data-wp]');if(!c)return;
  WSRC=[...document.querySelectorAll('#wbody [data-wp]')].filter(x=>x.getAttribute('data-wp')===c.getAttribute('data-wp')).indexOf(c)},true);
document.addEventListener('click',e=>{if(!WSEL)return;const t=/** @type {any} */(e.target);if(!t||!t.closest||!t.closest('#wbody'))return;
  if(t.closest('#wpop,#wact,[data-wp],[data-act],button,a,input,select,label,summary'))return;WSEL=null;renderOpen()});
// 붙박이 단추 줄: 말풍선 html에서 단추가 든 묶음을 떼어 창 맨 아래에 둔다
function wpBar(){let e=$('wact');if(!e){e=document.createElement('div');e.id='wact';e.hidden=true;$('win').appendChild(e);
  e.addEventListener('click',ev=>{const b=/** @type {any} */(ev.target).closest('[data-act]');if(b&&!b.disabled)act(b.dataset.act)})}return e}
function wpAct(pop){const bar=wpBar(),L=new Set();bar.innerHTML='';
  for(const b of pop.querySelectorAll('button[data-act]')){const it=b.closest('.it'),ls=it&&it.closest('.list');
    L.add(b.closest('#chask,#forgetask')||(ls&&pop.contains(ls)?ls:null)||b.closest('.ib,.row2')||b)}
  for(const x of L)if(![...L].some(y=>y!==x&&y.contains(x)))bar.appendChild(x);
  bar.hidden=!L.size}
function wpPlace(){const wb=$('wbody');{const e=$('wact');if(e){e.hidden=true;e.innerHTML=''}}if(!TOUCH||!WSEL||!wb||$('win').hidden)return;
  const as=[...wb.querySelectorAll('[data-wp]')].filter(x=>x.getAttribute('data-wp')===WSEL),html=as.length?wpHtml():'';
  if(!html){WSEL=null;return}
  const a=as[WSRC]||as[0];a.classList.add('sel','wpsel');
  const pop=document.createElement('div');pop.className='wpop';pop.id='wpop';pop.setAttribute('role','dialog');
  pop.innerHTML=typeof josa==='function'?josa(html):html;wb.appendChild(pop);if(typeof ipConv==='function')ipConv(pop);wpAct(pop);   // v328 말풍선 안 접는 칸도 팝업 줄로
  const wr=wb.getBoundingClientRect(),ar=a.getBoundingClientRect(),ph=pop.offsetHeight,st=wb.scrollTop;
  const roomBelow=wr.bottom-ar.bottom,roomAbove=ar.top-wr.top,above=ar.top-wr.top+st-8-ph;
  const up=ph+12>roomBelow&&roomAbove>roomBelow&&above>=0;
  pop.style.top=(up?above:ar.bottom-wr.top+st+8)+'px';pop.classList.toggle('up',up);
  // 꼬리: 누른 것의 아이콘(없으면 가운데)
  const ic=a.querySelector('.ico')||a,ir=ic.getBoundingClientRect(),pr=pop.getBoundingClientRect();
  pop.style.setProperty('--ax',Math.round(Math.max(18,Math.min(pr.width-18,ir.left+ir.width/2-pr.left)))+'px');
  const r=pop.getBoundingClientRect();if(r.bottom>wr.bottom||r.top<wr.top){WP_MOVED=true;pop.scrollIntoView({block:'nearest'})}}
// 나머지 창 일괄 적용: 단추가 달린 목록 줄(.it)을 그린 뒤 '아이콘·이름·한 줄·단추'로 줄인다. 긴 설명은 말풍선으로 옮기고(줄에 ⓘ), 단추는 줄에 그대로 남는다 (2026-12-23).
// 상점·창고·동료·생활·임무·의뢰판·맹/문파 구매·전수 등 모두 이 길을 탄다. 행낭·무공 창은 위에서 직접 그린다.
// 빠지는 것: 길 고르기(역참 '가기'), 설정·지도·기록 같은 고르는 목록이 아닌 창, 말풍선 안의 줄
const WP_AUTO_OFF={bag:1,arts:1,menu:1,world:1,hist:1,logs:1,help:1};
const WP_SKIP=/^(goto|wtab|wp|fold|brief|qfold)/;
let WPAUTO={};WPD.auto=k=>WPAUTO[k]||'';
function wpAuto(){WPAUTO={};const used=new Set();const wb=$('wbody');if(!TOUCH||!wb||WP_AUTO_OFF[panel])return;
  for(const r of /** @type {any[]} */([...wb.querySelectorAll('.it')])){
    if(r.closest('.wpop,.bdet,.wdet,.arow,#forgetask'))continue;
    const bs=[...r.querySelectorAll(':scope>.ib [data-act]')];if(!bs.length)continue;
    const a0=bs[0].getAttribute('data-act')||'';if(WP_SKIP.test(a0))continue;
    let k=a0;for(let n=2;used.has(k);n++)k=a0+'#'+n;used.add(k);
    const body=r.querySelector(':scope>div:not(.ib)')||r,nb=body.querySelector('b');
    let name=nb?nb.textContent:'';if(!name.trim()){const c=/** @type {any} */(body.cloneNode(true));c.querySelectorAll('small,span,br,i,svg,img,.mbar').forEach(x=>x.remove());name=c.textContent}
    name=name.trim().replace(/\s+/g,' ').slice(0,24)||'…';
    const sm=body.querySelector('small')||body.querySelector(':scope>span'),sub=sm?sm.textContent.trim().replace(/\s+/g,' '):'';   // 의뢰·제작 줄은 진행 수치·재료가 span에 있다
    const ic=r.querySelector('.ico')||body.querySelector(':scope>i,:scope>svg,:scope>img'),col=nb&&nb.style.color||'';
    const cls=!ic&&/^(.)법/.exec(sub);   // 상점 병기: '검법' → 검 그림
    const pic=!ic&&icPaint()&&((x=>x?icoBox(x,col||'#8a7a5a'):'')(icFind(name)));   // 상점 소모품·재료: 이름 그대로 그림
    const T=t=>String(t||'').replace(/\s+/g,'').length,ibs=[...r.querySelectorAll(':scope>.ib')],more=T(r.textContent)-ibs.reduce((n,x)=>n+T(x.textContent),0)-T(name)-T(sub)>3||sub.length>22;
    if(more){const c=/** @type {any} */(r.cloneNode(true));c.querySelectorAll(':scope>.ib').forEach(x=>x.remove());WPAUTO[k]=`<div class="wdet">${c.outerHTML}</div>`}
    const d=document.createElement('div');d.className='arow wrow wauto'+(bs.length>1?' many':'')+(wpOn('auto',k)?' sel':'');
    if(more){d.setAttribute('role','button');d.setAttribute('data-act','wp:auto|'+k);d.setAttribute('data-wp','auto|'+k)}
    d.innerHTML=`${ic?ic.outerHTML:pic||(cls&&ICO_P[cls[1]]?icoBox(cls[1],'#b9a57a'):'')}<div class="anm"><b${col?` style="color:${col}"`:''}>${esc(name)}</b>${sub?`<small>${esc(sub)}</small>`:''}</div>${more?'<i class="wi" aria-label="설명">ⓘ</i>':''}`;
    ibs.forEach(x=>d.appendChild(x));
    r.replaceWith(d)}}
// 말풍선 자리는 다른 panelDrawn 훅(용어 풀이·글 접기)이 끝난 뒤 잡도록 모든 스크립트가 읽힌 다음 건다
hook('panelDrawn',wpAuto);   // 글 접기(g_brief)보다 먼저: 줄을 줄인 뒤 길이를 잰다
addEventListener('load',()=>hook('panelDrawn',wpPlace));
// 시험용·바로가기: 선택자에 맞는 단추가 고르지 않은 목록(칩으로 나눈 창) 안에 있으면 그 목록을 고른다
function wpReveal(sel){const b=document.querySelector('#wbody '+sel+',#wact '+sel);if(!b)return false;const l=b.closest('.lgx');if(l&&typeof segPick==='function')segPick(l);return true}
