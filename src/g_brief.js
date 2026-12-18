// v230 창 설명 줄이기 (동훈님 2026-11-02 "이런 설명들이 너무 글이 많아"): 개선 계획 3절.
// 설명은 한 줄 요약(칩·숫자) + '자세히'로 접은 본문. 펼친 칸은 창을 다시 그려도 열린 채로 남는다(BRIEF_OPEN).
// 손으로 줄이지 않은 다른 긴 .note는 briefClamp가 두 줄로 자르고, 누르면 다 보인다.
const BRIEF_OPEN=new Set(),BRIEF_LONG=new Set();
function chip(t,c){return `<span class="chip${c?' '+c:''}">${t}</span>`}
function fold(key,sum,body){const o=BRIEF_OPEN.has(key);
  return `<details class="brief"${o?' open':''} data-bk="${key}"><summary><span class="bsum">${sum}</span><i class="bmore">자세히</i></summary><div class="bbody">${body}</div></details>`}
// 여러 줄 본문: [['머리','설명'],...] → 한 줄씩
function briefList(rows){return `<ul class="blist">${rows.filter(Boolean).map(r=>Array.isArray(r)?`<li><b class="gold">${r[0]}</b> ${r[1]}</li>`:`<li>${r}</li>`).join('')}</ul>`}
document.addEventListener('toggle',e=>{const d=e.target;if(!d||!d.dataset||!d.dataset.bk)return;d.open?BRIEF_OPEN.add(d.dataset.bk):BRIEF_OPEN.delete(d.dataset.bk)},true);
const BRIEF_MAX=110;   // 이보다 긴 설명 줄은 두 줄로 자른다
function briefClamp(root){if(!root)return;root.querySelectorAll('p.note').forEach(p=>{
  if(p.closest('.brief,.todo,#forgetask')||p.querySelector('button,input,select,.btn'))return;
  const t=p.textContent.trim();if(t.length<=BRIEF_MAX)return;
  const k=t.slice(0,40);p.classList.add('clamp');p.dataset.ck=k;if(BRIEF_LONG.has(k))p.classList.add('open')})}
document.addEventListener('click',e=>{const p=e.target&&e.target.closest&&e.target.closest('p.note.clamp');if(!p||e.target.closest('.term'))return;
  p.classList.toggle('open');p.classList.contains('open')?BRIEF_LONG.add(p.dataset.ck):BRIEF_LONG.delete(p.dataset.ck)});
hook('panelDrawn',()=>briefClamp($('wbody')));
// v321 (동훈님 2026-12-18 "인물·무공·임무 등 여전히 모든 창에 글이 너무 많아", "게임에 존재하는 모든 창"): 터치 화면의 모든 창(#wbody)에
// 한꺼번에 걸리는 정리. 창마다 손으로 고치지 않고 그린 뒤에 접는다.
//  1) 긴 설명 줄(p.note 40자 넘게)은 숨긴다. 창 머리의 '설명' 단추를 켜면 전부 예전처럼 보인다(STORE ganghoyunhoe-help).
//  2) 글 문단이 긴 카드는 첫 줄만 한 줄로 남기고 나머지 문단은 접는다. 카드의 '자세히'를 누르면 그 카드만 펼친다(CF_OPEN, 다시 그려도 유지).
//  3) 목록 줄(.it)의 둘째 줄 설명은 한 줄로 자르고, 줄을 누르면 다 보인다.
// 단추·막대·목록·입력은 건드리지 않는다. PC(DEV)는 그대로.
const CF_OPEN=new Set(),NOTE_MIN=40,CF_MIN=70,CF_LINE=50;   // CF_LINE보다 짧은 문단(수치 한 줄)은 접지 않는다
let HELP_ON=false;try{HELP_ON=STORE.get('ganghoyunhoe-help')==='1'}catch(e){}
const plainP=p=>p.tagName==='P'&&!p.querySelector('button,input,select,.btn,.mbar,.abar,details,.card');
function briefWin(root){if(!TOUCH||!root)return;document.body.classList.toggle('helpon',HELP_ON);if(HELP_ON)return;
  root.querySelectorAll('p.note').forEach(p=>{if(p.closest('.bbody,.asel,#forgetask,.todo')||!plainP(p))return;if(p.textContent.trim().length>NOTE_MIN)p.classList.add('bh')});
  root.querySelectorAll('.card').forEach(c=>{if(c.classList.contains('asel')||c.id==='forgetask'||c.closest('.todo,.bbody'))return;
    const kids=[...c.children],plain=kids.filter(k=>plainP(k)&&!k.classList.contains('bh')&&k.textContent.trim().length>CF_LINE);
    const n=plain.reduce((s,p)=>s+p.textContent.trim().length,0);if(n<=CF_MIN||!plain.length)return;
    const head=kids.find(k=>/^H[34]$/.test(k.tagName)||k.classList.contains('row2')&&k.querySelector('h3,h4'));
    const key=((head||plain[0]).textContent||'').trim().slice(0,24);
    c.classList.add('cf');if(CF_OPEN.has(key))c.classList.add('open');
    plain.forEach((p,i)=>p.classList.add(i?'cfx':'cf1'));
    const b=document.createElement('button');b.type='button';b.className='cfbtn';b.dataset.cf=key;b.setAttribute('aria-expanded',String(CF_OPEN.has(key)));
    const h=head&&(head.matches('h3,h4')?head:head.querySelector('h3,h4'));if(h)h.append(b);else plain[0].before(b)});
  // 4) 그래도 화면 1/4보다 큰 카드(막대가 보이면 2/5, 선택한 무공 카드 제외)는 제목 줄만 남기고 통째로 접는다
  root.querySelectorAll(':scope>.card,:scope>div>.card').forEach(c=>{if(c.classList.contains('asel')||c.id==='forgetask')return;
    const bars=[...c.querySelectorAll('.mbar,.abar,progress,i[style*="width:"]')].some(x=>x.offsetParent&&!x.closest('details:not([open])'));   // 막대가 보이는 카드는 아주 길 때만 접는다
    const head=[...c.children].find(k=>/^H[34]$/.test(k.tagName)||k.classList.contains('row2')&&k.querySelector('h3,h4'));if(!head)return;
    if(c.offsetHeight<(bars?innerHeight*.42:Math.max(200,innerHeight*.24)))return;const key='all:'+head.textContent.trim().slice(0,24);
    c.classList.add('cf','cfall');c.classList.toggle('open',CF_OPEN.has(key));let b=c.querySelector(':scope .cfbtn');
    if(!b){b=document.createElement('button');b.type='button';b.className='cfbtn';(head.matches('h3,h4')?head:head.querySelector('h3,h4')).append(b)}b.dataset.cf=key;b.setAttribute('aria-expanded',String(CF_OPEN.has(key)));
    [...c.children].forEach(k=>{if(k!==head)k.classList.add('cfx')})});
  // 5) 제목(h4) 아래 긴 목록(.list 5줄 넘게)이 둘 이상인 창(역참·상점 등)은 목록을 접고 제목에 줄 수를 단다. 제목을 누르면 펼친다
  const LG=[...root.querySelectorAll('h4')].map(h=>[h,h.nextElementSibling]).filter(([h,l])=>l&&l.classList.contains('list')&&l.querySelectorAll(':scope>.it').length>4);
  if(LG.length>=2)LG.forEach(([h,l])=>{const key='ls:'+h.textContent.trim().slice(0,24),n=l.querySelectorAll(':scope>.it').length;
    h.classList.add('lgh');h.dataset.cf=key;h.setAttribute('role','button');h.insertAdjacentHTML('beforeend',` <small class="dim lgn">${n}</small>`);
    const o=CF_OPEN.has(key);h.classList.toggle('open',o);l.classList.toggle('lgx',!o)});
  root.querySelectorAll('.it').forEach(r=>{const d=r.querySelector(':scope>div');if(!d||r.closest('.bdet'))return;   // v322: 행낭에서 누른 물건 정보는 다 보인다
   const sp=[...d.children].filter(x=>x.tagName==='SPAN'&&!x.classList.contains('chip')&&!x.classList.contains('bad'));
    if(sp.some(x=>x.textContent.length>26))r.classList.add('it1')})}
document.addEventListener('click',e=>{const t=/** @type {any} */(e.target);if(!t||!t.closest)return;
  const b=t.closest('.cfbtn');if(b){const c=b.closest('.card'),k=b.dataset.cf,o=!c.classList.contains('open');c.classList.toggle('open',o);b.setAttribute('aria-expanded',String(o));o?CF_OPEN.add(k):CF_OPEN.delete(k);e.stopPropagation();return}
  const g=t.closest('#wbody h4.lgh');if(g&&!t.closest('button,.term')){const k=g.dataset.cf,o=!g.classList.contains('open');g.classList.toggle('open',o);const l=g.nextElementSibling;if(l)l.classList.toggle('lgx',!o);o?CF_OPEN.add(k):CF_OPEN.delete(k);return}
  const r=t.closest('#wbody .it.it1');if(r&&!t.closest('button,.btn,a,.term,input,select'))r.classList.toggle('open')},true);
function helpToggle(){HELP_ON=!HELP_ON;try{STORE.set('ganghoyunhoe-help',HELP_ON?'1':'0',1)}catch(e){}const b=$('whelp');if(b)b.setAttribute('aria-pressed',String(HELP_ON));document.body.classList.toggle('helpon',HELP_ON);if(typeof renderOpen==='function')renderOpen()}
{const wh=document.querySelector('#win .whead');if(wh&&!$('whelp')){const b=document.createElement('button');b.className='btn whelp';b.id='whelp';b.type='button';b.textContent='설명';b.setAttribute('aria-pressed',String(HELP_ON));b.addEventListener('click',helpToggle);wh.prepend(b)}}
hook('panelDrawn',()=>briefWin($('wbody')));
