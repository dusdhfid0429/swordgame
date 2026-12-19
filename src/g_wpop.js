// v327 위젯 말풍선 (동훈님 2026-12-18 "팝업창 형태의 처리를 무공창 등 선택을 통해 조작이 가능한 곳에 일괄 적용, 우리 게임의 위젯 시스템"):
// 목록에서 하나(칸·줄)를 누르면 그 바로 아래(아래가 모자라면 위)에 말풍선 창이 뜨고, 설명과 쓸 수 있는 단추가 그 안에 있다. 꼬리는 누른 것을 가리킨다.
// 다시 누르거나 창 안 빈 곳을 누르면 닫힌다. 터치 화면에서만 쓴다 (PC 개발 화면은 예전 목록 그대로).
// 쓰는 법: 고를 것에 wpA(범위,열쇠) 속성을 달고, WPD[범위]=열쇠=>말풍선 html 을 등록한다. 고른 것은 WSEL='범위|열쇠'.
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
function wpToggle(k){WSEL=WSEL===k?null:k;renderOpen()}
// 한 줄짜리 목록 줄: 아이콘 · 이름 · 작은 한 줄 · (오른쪽 표시). 누르면 말풍선
function wpRow(s,k,ico,col,name,sub,tag,on){
  return `<div class="arow wrow${on?' on':''}${wpOn(s,k)?' sel':''}" ${wpA(s,k)} role="button">${icoBox(ico,col)}<div class="anm"><b style="color:${col}">${name}</b>${sub?`<small>${sub}</small>`:''}</div>${tag?`<span class="tag">${tag}</span>`:''}</div>`}
// 같은 열쇠가 두 군데(행낭 장비 칸과 격자 등) 있으면 누른 쪽에 붙는다
document.addEventListener('pointerdown',e=>{const t=/** @type {any} */(e.target);const c=t&&t.closest&&t.closest('#wbody [data-wp]');if(!c)return;
  WSRC=[...document.querySelectorAll('#wbody [data-wp]')].filter(x=>x.getAttribute('data-wp')===c.getAttribute('data-wp')).indexOf(c)},true);
document.addEventListener('click',e=>{if(!WSEL)return;const t=/** @type {any} */(e.target);if(!t||!t.closest||!t.closest('#wbody'))return;
  if(t.closest('#wpop,[data-wp],[data-act],button,a,input,select,label,summary'))return;WSEL=null;renderOpen()});
function wpPlace(){const wb=$('wbody');if(!TOUCH||!WSEL||!wb||$('win').hidden)return;
  const as=[...wb.querySelectorAll('[data-wp]')].filter(x=>x.getAttribute('data-wp')===WSEL),html=as.length?wpHtml():'';
  if(!html){WSEL=null;return}
  const a=as[WSRC]||as[0];a.classList.add('sel','wpsel');
  const pop=document.createElement('div');pop.className='wpop';pop.id='wpop';pop.setAttribute('role','dialog');
  pop.innerHTML=typeof josa==='function'?josa(html):html;wb.appendChild(pop);if(typeof ipConv==='function')ipConv(pop);   // v328 말풍선 안 접는 칸도 팝업 줄로
  const wr=wb.getBoundingClientRect(),ar=a.getBoundingClientRect(),ph=pop.offsetHeight,st=wb.scrollTop;
  const roomBelow=wr.bottom-ar.bottom,roomAbove=ar.top-wr.top,above=ar.top-wr.top+st-8-ph;
  const up=ph+12>roomBelow&&roomAbove>roomBelow&&above>=0;
  pop.style.top=(up?above:ar.bottom-wr.top+st+8)+'px';pop.classList.toggle('up',up);
  // 꼬리: 누른 것의 아이콘(없으면 가운데)
  const ic=a.querySelector('.ico')||a,ir=ic.getBoundingClientRect(),pr=pop.getBoundingClientRect();
  pop.style.setProperty('--ax',Math.round(Math.max(18,Math.min(pr.width-18,ir.left+ir.width/2-pr.left)))+'px');
  const r=pop.getBoundingClientRect();if(r.bottom>wr.bottom||r.top<wr.top)pop.scrollIntoView({block:'nearest'})}
// 나머지 창 일괄 적용: 단추가 달린 목록 줄(.it)을 그린 뒤 '아이콘·이름·한 줄'로 줄이고, 원래 줄 전체(설명·단추)는 말풍선으로 옮긴다.
// 상점·창고·동료·생활·임무·의뢰판·맹/문파 구매·전수 등 모두 이 길을 탄다. 행낭·무공 창은 위에서 직접 그린다.
// 빠지는 것: 길 고르기(역참 '가기'), 설정·지도·기록 같은 고르는 목록이 아닌 창, 말풍선 안의 줄
const WP_AUTO_OFF={bag:1,arts:1,menu:1,world:1,hist:1,logs:1,help:1};
const WP_SKIP=/^(goto|wtab|wp|fold|brief|qfold)/;
let WPAUTO={};WPD.auto=k=>WPAUTO[k]||'';
function wpAuto(){WPAUTO={};const wb=$('wbody');if(!TOUCH||!wb||WP_AUTO_OFF[panel])return;
  for(const r of /** @type {any[]} */([...wb.querySelectorAll('.it')])){
    if(r.closest('.wpop,.bdet,.wdet,.arow,#forgetask'))continue;
    const bs=[...r.querySelectorAll(':scope>.ib [data-act]')];if(!bs.length)continue;
    const a0=bs[0].getAttribute('data-act')||'';if(WP_SKIP.test(a0))continue;
    let k=a0;for(let n=2;WPAUTO[k];n++)k=a0+'#'+n;
    WPAUTO[k]=`<div class="wdet">${r.outerHTML}</div>`;
    const body=r.querySelector(':scope>div:not(.ib)')||r,nb=body.querySelector('b');
    let name=nb?nb.textContent:'';if(!name.trim()){const c=/** @type {any} */(body.cloneNode(true));c.querySelectorAll('small,span,br,i,svg,img,.mbar').forEach(x=>x.remove());name=c.textContent}
    name=name.trim().replace(/\s+/g,' ').slice(0,24)||'…';
    const sm=body.querySelector('small'),sub=sm?sm.textContent.trim():'';
    const ic=r.querySelector('.ico')||body.querySelector(':scope>i,:scope>svg,:scope>img'),col=nb&&nb.style.color||'';
    const cls=!ic&&/^(.)법/.exec(sub);   // 상점 병기: '검법' → 검 그림
    const pr=bs.length===1&&!bs[0].disabled&&(bs[0].textContent||'').match(/(은자|공적|활력) ?\d+/);
    const d=document.createElement('div');d.className='arow wrow wauto'+(wpOn('auto',k)?' sel':'');d.setAttribute('role','button');
    d.setAttribute('data-act','wp:auto|'+k);d.setAttribute('data-wp','auto|'+k);
    d.innerHTML=`${ic?ic.outerHTML:cls&&ICO_P[cls[1]]?icoBox(cls[1],'#b9a57a'):''}<div class="anm"><b${col?` style="color:${col}"`:''}>${esc(name)}</b>${sub?`<small>${esc(sub)}</small>`:''}</div>${bs.every(b=>b.disabled)?'<span class="tag dim">못 함</span>':pr?`<span class="tag">${pr[0]}</span>`:''}`;
    r.replaceWith(d)}}
// 말풍선 자리는 다른 panelDrawn 훅(용어 풀이·글 접기)이 끝난 뒤 잡도록 모든 스크립트가 읽힌 다음 건다
hook('panelDrawn',wpAuto);   // 글 접기(g_brief)보다 먼저: 줄을 줄인 뒤 길이를 잰다
addEventListener('load',()=>hook('panelDrawn',wpPlace));
// 시험용·바로가기: 선택자에 맞는 단추가 말풍선 속에 숨어 있으면 그 말풍선을 연다 (이미 보이면 그대로)
function wpReveal(sel){if(!TOUCH||document.querySelector('#wbody '+sel))return true;const t=document.createElement('template');
  for(const k in WPAUTO){t.innerHTML=WPAUTO[k];if(t.content.querySelector(sel)){WSEL='auto|'+k;renderOpen();return true}}return false}
