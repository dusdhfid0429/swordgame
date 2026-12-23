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
// v321 (동훈님 2026-12-18 "모든 창에 글이 너무 많아") → v328 (동훈님 2026-12-19 "개편 방향은 간소화… 글은 원하는 사람이 하나의 뎁스를 더 진행해서
// 볼 수 있어야 돼. 접었다 폈다 방식 말고 팝업창 형태로"): 터치 화면의 모든 창(#wbody)을 그린 뒤 한꺼번에 정리한다.
// 창 안에서 글이 펼쳐지는 일은 없다. 긴 글은 모두 '설명 팝업'(#ipop, 창 위에 뜨는 카드) 한 단계 안으로 옮긴다.
//  1) <details>·fold() 접는 칸 → 한 줄 '›' 줄. 누르면 팝업에 본문.
//  2) 긴 설명 줄(p.note 40자 넘게) → 숨기고, 가까운 제목(h3/h4)에 ⓘ 단추. 제목이 없으면 창 머리 '설명' 단추가 그 글들을 팝업으로 보인다.
//  3) 글 문단이 긴 카드 → 첫 줄만 한 줄로 남기고 '자세히'가 팝업을 연다. 화면 1/4보다 큰 카드는 제목 줄만 남기고 나머지는 팝업으로.
//  4) 제목 아래 긴 목록이 둘 이상인 창(역참 등) → 위쪽 칩으로 목록 하나씩 고른다 (팝업 아님).
//  5) 둘째 줄이 긴 목록 줄(.it) → 한 줄로 자르고, 줄을 누르면 팝업에 전체.
// 2026-12-23 (동훈님 "팝업은… 그냥 뷰일뿐 해당 컨텐츠를 진행하는 용도가 아냐"): 단추가 든 것은 팝업으로 옮기지 않고 창에 남긴다. 팝업 본문에서 단추는 모두 뗀다(ipView).
// 창을 다시 그리면 열린 팝업도 새 내용으로 다시 그린다(IPSEL).
// HELP_ON=true(시험용)이면 예전처럼 다 보인다. PC(DEV)는 그대로.
const NOTE_MIN=40,CF_MIN=70,CF_LINE=50;   // CF_LINE보다 짧은 문단(수치 한 줄)은 접지 않는다
let HELP_ON=false,IP={},IPSEL=null,IPN=0;
const plainP=p=>p.tagName==='P'&&!p.querySelector('button,input,select,.btn,.mbar,.abar,details,.card');
const ipT=t=>String(t||'').replace(/ⓘ/g,'').replace(/\s+/g,' ').replace(/(자세히|접기)\s*[▾▴]?/g,'').trim();
// 팝업 하나 등록: 열쇠·제목·본문 html. 같은 열쇠면 본문을 이어 붙인다
function ipAdd(key,title,html){if(IP[key])IP[key].h+=html;else IP[key]={t:title,h:html};return key}
const ipBtn=(key,cls,txt)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.dataset.ip=key;if(txt)b.textContent=txt;b.setAttribute('aria-haspopup','dialog');return b};
const ipHead=el=>{for(let x=el.previousElementSibling;x;x=x.previousElementSibling){if(/^H[345]$/.test(x.tagName))return x;const h=x.classList.contains('row2')&&x.querySelector('h3,h4,h5');if(h)return h}
  const c=el.parentElement&&el.parentElement.closest('.card');if(c&&c!==el){const h=[...c.children].find(k=>/^H[345]$/.test(k.tagName)||k.classList.contains('row2'));if(h)return h.matches('h3,h4,h5')?h:h.querySelector('h3,h4,h5')}return null};
// 접는 칸(<details>) → 한 줄 줄. 말풍선(#wpop) 안에서도 쓴다
const ipHas=el=>!!el.querySelector('button[data-act],input,select')||el.matches('button[data-act]');
function ipView(html){const t=document.createElement('div');t.innerHTML=html;t.querySelectorAll('.ib,button[data-act],input,select').forEach(x=>x.remove());t.querySelectorAll('[data-act]').forEach(x=>{x.removeAttribute('data-act');x.removeAttribute('role')});return t.innerHTML}
function ipConv(root){if(!TOUCH||HELP_ON||!root)return;
  root.querySelectorAll('details').forEach(d=>{if(d.closest('#ipop'))return;const sm=d.querySelector(':scope>summary');
    const sumH=sm?(sm.querySelector('.bsum')||sm).innerHTML:'자세히',title=ipT(sm?(sm.querySelector('.bsum')||sm).textContent:'');
    const body=d.querySelector(':scope>.bbody');const kids=body?body.innerHTML:[...d.children].filter(k=>k!==sm).map(k=>k.outerHTML).join('');
    const K=document.createElement('div');K.innerHTML=kids;
    if(ipHas(K)){   // 할 일이 든 접는 칸: 단추 줄은 창에 펼쳐 두고, 글만 ⓘ로
      const w=document.createElement('div');w.className='ipin';w.innerHTML=`<h5>${sumH.replace(/<i class="bmore">[^<]*<\/i>/,'')}</h5>`;let tx='';
      for(const k of [...K.children]){if(!ipHas(k)&&k.textContent.trim().length>NOTE_MIN)tx+=k.outerHTML;else w.appendChild(k)}
      if(tx)w.firstElementChild.append(ipBtn(ipAdd('d:'+(d.dataset.bk||title.slice(0,30)||++IPN),title||'자세히',tx),'ipi','ⓘ'));d.replaceWith(w);return}
    const key=ipAdd('d:'+(d.dataset.bk||title.slice(0,30)||++IPN),title||'자세히',kids);
    const b=ipBtn(key,'iprow');b.innerHTML=`<span class="ips">${sumH.replace(/<i class="bmore">[^<]*<\/i>/,'')}</span><i class="ipgo">›</i>`;d.replaceWith(b)})}
function briefWin(root){if(!TOUCH||!root)return;document.body.classList.add('won');document.body.classList.toggle('helpon',HELP_ON);IP={};IPN=0;
  const wb=$('whelp');if(wb)wb.hidden=true;
  if(HELP_ON){ipDraw();return}
  ipConv(root);
  // 1') 조작법처럼 '<b>이름</b> 설명' 문단만 늘어선 글(.help) → 이름 줄, 누르면 설명
  root.querySelectorAll('.help>p').forEach(p=>{const bs=[...p.querySelectorAll(':scope>b')];if(!bs.length||p.textContent.trim().length<=NOTE_MIN)return;
    const t=bs.map(b=>b.textContent.trim()).join(' · '),key=ipAdd('h:'+t.slice(0,30),t,p.outerHTML),b=ipBtn(key,'iprow');
    b.innerHTML=`<span class="ips"><b class="gold">${esc(t)}</b></span><i class="ipgo">›</i>`;p.replaceWith(b)});
  // 2) 긴 설명 줄
  root.querySelectorAll('p.note').forEach(p=>{if(p.closest('.asel,#forgetask,.todo,.wpop,.iprow')||!plainP(p))return;if(p.textContent.trim().length<=NOTE_MIN)return;
    p.classList.add('bh');const h=ipHead(p);
    if(h){const key='n:'+ipT(h.textContent).slice(0,30);ipAdd(key,ipT(h.textContent),p.outerHTML);if(!h.querySelector(':scope>.ipi'))h.append(ipBtn(key,'ipi','ⓘ'))}
    else ipAdd('win','설명',p.outerHTML)});
  // 3) 긴 문단 카드
  root.querySelectorAll('.card').forEach(c=>{if(c.classList.contains('asel')||c.id==='forgetask'||c.closest('.todo,.wpop'))return;
    const kids=[...c.children],plain=kids.filter(k=>plainP(k)&&!k.classList.contains('bh')&&k.textContent.trim().length>CF_LINE);
    const n=plain.reduce((s,p)=>s+p.textContent.trim().length,0);if(n<=CF_MIN||!plain.length)return;
    const head=kids.find(k=>/^H[34]$/.test(k.tagName)||k.classList.contains('row2')&&k.querySelector('h3,h4'));
    const ttl=ipT((head||plain[0]).textContent),key=ipAdd('cf:'+ttl.slice(0,30),head?ttl:'자세히',plain.map(p=>p.outerHTML).join(''));
    c.classList.add('cf');plain.forEach((p,i)=>p.classList.add(i?'cfx':'cf1'));
    const h=head&&(head.matches('h3,h4')?head:head.querySelector('h3,h4'));const b=ipBtn(key,'cfbtn');if(h)h.append(b);else plain[0].before(b)});
  // 3') 그래도 화면 1/4보다 큰 카드(막대가 보이면 2/5)는 제목 줄만 남기고 나머지를 팝업으로
  root.querySelectorAll(':scope>.card,:scope>div>.card').forEach(c=>{if(c.classList.contains('asel')||c.id==='forgetask'||c.querySelector('.arow'))return;   // 아이콘 줄 목록(고르는 목록)은 이미 짧다
    const bars=[...c.querySelectorAll('.mbar,.abar,progress,i[style*="width:"]')].some(x=>x.offsetParent);
    const head=[...c.children].find(k=>/^H[34]$/.test(k.tagName)||k.classList.contains('row2')&&k.querySelector('h3,h4'));if(!head)return;
    if(c.offsetHeight<(bars?innerHeight*.42:Math.max(200,innerHeight*.24)))return;
    const ttl=ipT(head.textContent),rest=[...c.children].filter(k=>k!==head);
    if(rest.every(ipHas))return;const key='all:'+ttl.slice(0,30);IP[key]={t:ttl,h:rest.map(k=>{const x=/** @type {any} */(k.cloneNode(true));x.classList.remove('cfx','cf1','bh');return x.outerHTML}).join('')};
    c.classList.add('cf','cfall');rest.forEach(k=>{if(!ipHas(k))k.classList.add('cfx')});   // 단추가 든 줄은 카드에 남는다
    const hh=head.matches('h3,h4')?head:head.querySelector('h3,h4');let b=c.querySelector('.cfbtn');if(b)b.dataset.ip=key;else hh.append(ipBtn(key,'cfbtn'));
    hh.querySelectorAll('.ipi').forEach(x=>x.remove())});
  // 4) 제목 아래 긴 목록이 둘 이상
  const LG=[...root.querySelectorAll('h4')].map(h=>[h,h.nextElementSibling]).filter(([h,l])=>l&&l.classList.contains('list')&&l.querySelectorAll(':scope>.it,:scope>.arow').length>4);
  if(LG.length>=2){const sk=segKey(),cur=Math.min(SEG[sk]||0,LG.length-1),w=document.createElement('div');w.className='wseg';w.setAttribute('role','tablist');
    LG.forEach(([h,l],i)=>{const n=l.querySelectorAll(':scope>.it,:scope>.arow').length,b=document.createElement('button');b.type='button';b.className='segb'+(i===cur?' on':'');b.dataset.seg=String(i);b.setAttribute('role','tab');b.setAttribute('aria-selected',String(i===cur));
      const c=/** @type {any} */(h.cloneNode(true));c.querySelectorAll('small,.ipi').forEach(x=>x.remove());b.innerHTML=`${esc(ipT(c.textContent))} <small>${n}</small>`;w.append(b);l.dataset.seg=String(i);h.classList.add('lgh');l.classList.toggle('lgx',i!==cur)});
    LG[0][0].before(w)}
  // 5) 둘째 줄이 긴 목록 줄
  root.querySelectorAll('.it').forEach(r=>{const d=r.querySelector(':scope>div');if(!d||r.closest('.bdet,.lgx'))return;   // v322: 행낭에서 누른 물건 정보는 다 보인다
    const sp=[...d.children].filter(x=>x.tagName==='SPAN'&&!x.classList.contains('chip')&&!x.classList.contains('bad'));
    if(!sp.some(x=>x.textContent.length>26))return;const b=r.querySelector('b'),t=ipT(b?b.textContent:d.textContent).slice(0,30);
    r.classList.add('it1');r.dataset.ip=ipAdd('it:'+t+':'+(++IPN),t,`<div class="list">${r.outerHTML}</div>`)});
  if(IP.win&&wb)wb.hidden=false;
  ipDraw()}
// 긴 목록 여럿인 창의 칩: 고른 칸은 창(대화 상대)마다 기억한다
const SEG={};const segKey=()=>panel+(panel==='npc'&&panelArg?':'+(panelArg.id||panelArg.n):'');
function segPick(l){SEG[segKey()]=+l.dataset.seg;WSEL=null;renderOpen()}
// 팝업
function ipEl(){let e=$('ipop');if(e)return e;e=document.createElement('div');e.id='ipop';e.hidden=true;e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');
  e.innerHTML='<div class="ipbg"></div><div class="ipcard"><div class="iphead"><b id="ipt"></b><button class="btn" id="ipx" type="button">닫기</button></div><div id="ipbody"></div></div>';
  $('win').appendChild(e);
  e.addEventListener('click',ev=>{const t=/** @type {any} */(ev.target);if(t.closest('.term'))return;
    if(t.closest('#ipx')||t.classList.contains('ipbg')){ipClose();return}
    const ip=t.closest('[data-ip]');if(ip&&IP[ip.dataset.ip]){IPSEL=ip.dataset.ip;ipDraw();return}});
  return e}
function ipDraw(){const e=$('ipop')||(IPSEL?ipEl():null);if(!e)return;const it=IPSEL&&IP[IPSEL];
  if(!it||$('win').hidden){IPSEL=null;e.hidden=true;return}
  $('ipt').innerHTML=esc(it.t);const b=$('ipbody');b.innerHTML=ipView(typeof josa==='function'?josa(it.h):it.h);
  b.querySelectorAll('.bh,.cfx,.cf1,.lgx').forEach(x=>x.classList.remove('bh','cfx','cf1','lgx'));b.querySelectorAll('details').forEach(d=>{d.open=true});
  e.hidden=false}
function ipOpen(key){if(!IP[key])return false;IPSEL=key;ipEl();ipDraw();return true}
function ipClose(){IPSEL=null;const e=$('ipop');if(e)e.hidden=true}
hook('panelOpen',()=>{IPSEL=null;document.body.classList.toggle('won',TOUCH);const e=$('ipop');if(e)e.hidden=true});
document.addEventListener('click',e=>{const t=/** @type {any} */(e.target);if(!t||!t.closest||!t.closest('#wbody,#win .whead'))return;
  if(t.closest('.term'))return;
  const sg=t.closest('.segb');if(sg){segPick(sg);e.stopPropagation();e.preventDefault();return}
  const ip=t.closest('[data-ip]');if(!ip)return;if(ip.classList.contains('it')&&t.closest('button,.btn,a,input,select'))return;
  if(ipOpen(ip.dataset.ip)){e.stopPropagation();e.preventDefault()}},true);
{const wh=document.querySelector('#win .whead');if(wh&&!$('whelp')){const b=document.createElement('button');b.className='btn whelp';b.id='whelp';b.type='button';b.textContent='설명';b.hidden=true;b.dataset.ip='win';b.setAttribute('aria-haspopup','dialog');wh.prepend(b)}}
hook('panelDrawn',()=>briefWin($('wbody')));
