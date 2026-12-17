// ================= v314 경지 카드 등장 연출 (동훈님 2026-12-09) =================
// 마디 조건을 채우면 게임이 멈추고 화면 가운데에서 카드가 펼쳐진다. 시안 https://claude.ai/artifact/LTbz4CPsRmpXLg955dzpRQ
//  · 기본 = 깨달음의 빛(A): 어둡게·검은 띠·붓글씨 마디 이름 → 주인공 발밑 빛 고리 → 빛 구슬이 가운데로 떠올라 터지며 카드 뒷면이 부채꼴로 흩어짐
//    → 낮은 등급부터 한 장씩 뒤집힘. 기묘 이상은 뒤집히기 전 떨리며 빛을 모으고, 절세는 한 박자 멈춘 뒤 금빛 햇살·화면 번쩍임·흔들림
//  · 설정 '카드 연출 짧게' = 명패 던지기(C): 나무 명패가 돌며 날아와 박히고 앞면이 드러남, 등급 빛이 한 번 쓸고 지나감 (1.1초 안팎)
//  · 저절로 나오는 때: 싸움이 끝나고 TCARD.show.calm초 조용할 때. 돌파 연출·돌파 결과 카드·로딩 화면·창·내공 대결·심마 시련·수련 동작 중에는 기다린다
//    수련 창이 열려 있으면 닫고 펼친 뒤 다시 연다. 마디 하나에 한 번만 저절로 (pend[].a). 옛 저장의 쌓인 마디는 표만 남긴다
//  · 연출 중 화면을 누르면 끝 장면으로. 카드를 눌러 고르고 '고르기'로 확정. 고른 카드는 상태 칸으로 날아가 박힌다
//  · 상태 칸 '카드' 표·인물 창 '카드 고르기'는 연출 없이 바로 펼친다 (tcOpen)
// 테스트 tests/t226_tcshow.js (t224 9번도 이 화면을 쓴다)
const TCSH=TC.show||{calm:1,sub:[]};
const TCFX_KEY='ganghoyunhoe-tcfx';
const TCFX=(()=>{let o={short:0};try{Object.assign(o,JSON.parse(STORE.get(TCFX_KEY)||'{}'))}catch(e){}return o})();
const tcfxSave=()=>{try{STORE.set(TCFX_KEY,JSON.stringify(TCFX),1)}catch(e){}};
const TC_SEAL=['凡','秀','奇','絶'];
// 연출 상태: gen = 지금 연출 번호(바뀌면 하던 연출은 멈춘다), K = 시간 배율(누르면 .01), ready = 고를 수 있음
// 시험 주소(?noacad)에서는 저절로 펼치지 않는다 (다른 시험 화면을 가린다). t226이 TCX.auto=1로 켠다
let TCX={auto:/[?&]noacad/.test(location.search)?0:1,gen:0,K:1,live:[],waits:[],ready:false,sel:null,trn:false,busy:false,el:null},tcCalmT=0;
const tcRM=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function tcAn(el,k,d,o={}){if(!el.animate)return null;const a=el.animate(k,Object.assign({duration:Math.max(1,d*TCX.K),fill:'forwards',easing:'ease-out'},o,{delay:(o.delay||0)*TCX.K}));TCX.live.push(a);return a}
const tcWait=ms=>new Promise(r=>{const w={r,t:setTimeout(()=>r(),ms*TCX.K)};TCX.waits.push(w)});
function tcStop(){TCX.live.forEach(a=>{try{a.cancel()}catch(e){}});TCX.live=[];TCX.waits.forEach(w=>clearTimeout(w.t));TCX.waits=[]}
function tcSkip(){if(TCX.ready||TCX.K<1||TCX.busy)return;TCX.K=.01;TCX.live.forEach(a=>{try{a.finish()}catch(e){}});TCX.waits.forEach(w=>{clearTimeout(w.t);w.r()});TCX.waits=[]}
const tcOpenNow=()=>{const el=document.getElementById('tcs');return!!(el&&!el.hidden)};
function tcEl(){let el=document.getElementById('tcs');if(el)return el;
  el=document.createElement('div');el.id='tcs';el.className='tcs';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  ($('stage')||document.body).appendChild(el);
  el.addEventListener('click',ev=>{ev.stopPropagation();const t=/** @type {HTMLElement} */(ev.target),b=/** @type {HTMLButtonElement} */(t.closest('[data-tc]'));
    if(!TCX.ready){tcSkip();return}if(!b||b.disabled)return;const[a,x]=b.dataset.tc.split(':');
    if(a==='pick'){TCX.sel=x;el.querySelectorAll('.tcc').forEach(c=>c.classList.toggle('on',/** @type {HTMLElement} */(c).dataset.tc==='pick:'+x));const ok=/** @type {HTMLButtonElement} */(el.querySelector('[data-tc="ok"]'));if(ok)ok.disabled=false}
    else if(a==='ok')tcChoose();else if(a==='rr'){if(tcReroll()){if(typeof sfx==='function')sfx('ui');tcPlay(true,true)}}else if(a==='later')tcClose()});
  return el}
// 카드 한 장: 뒷면(悟/명패)·앞면(등급·갈래·이름·설명)·빛·낙관
function tcFace(id){const c=TCI[id],n=tcN(id),half=tcGroupN(c.g)===TC.set-1;
  return `<button type="button" class="tcc r${c.r}" data-tc="pick:${id}" style="--rc:${TC.rc[c.r]}"><i class="tcg"></i><span class="tcf"><span class="tcbk"><b>悟</b></span>`+
    `<span class="tcfc"><small>${TC.rn[c.r]} · ${c.g}</small><b>${esc(c.n)}${n?` <i>${'ⅠⅡⅢ'[n]||''}</i>`:''}</b><span>${esc(c.d)}</span>${half?`<em>세트 [${TCS[c.g].n}]까지 한 장</em>`:''}</span></span><i class="tcsw"></i></button>`}
// quick = 연출 없이 바로 펼침 (표·인물 창), again = 다시 뽑기·다음 마디 (어둡게·제목은 그대로 두고 카드만 다시)
async function tcPlay(quick,again){const t=tcAll(),p=tcCur();if(!p){tcClose();return}
  const g=++TCX.gen;tcStop();TCX.K=quick||tcRM()?.01:1;TCX.ready=false;TCX.sel=null;TCX.busy=false;
  const el=tcEl(),v=TCFX.short?'C':'A',rl=tcRrMax()-t.rr,sub=TCSH.sub&&TCSH.sub[p.s]||'';
  el.hidden=false;el.className='tcs v'+v;paused=true;
  el.innerHTML=`<i class="tcdim"></i><i class="tclb t"></i><i class="tclb b"></i><i class="tcfl"></i><i class="tcring"></i><i class="tcorb"></i><i class="tcrays"></i>`+
    `<div class="tch"><b>${rk(p.r)} ${TC_SN[p.s]}</b><small>${sub}${sub?' · ':''}${t.opt.length}장 중 하나${t.pend.length>1?` · 남은 ${t.pend.length}번`:''}</small></div>`+
    `<div class="tcrow">${t.opt.map(tcFace).join('')}</div>`+
    `<div class="tcb2"><button type="button" class="btn" data-tc="later">나중에</button><button type="button" class="btn" data-tc="rr"${rl>0?'':' disabled'}>다시 뽑기 ${rl}</button><button type="button" class="btn pri" data-tc="ok" disabled>고르기</button></div>`+
    `<small class="tcskip">누르면 바로 펼친다</small>`;
  const q=s=>/** @type {HTMLElement} */(el.querySelector(s)),cards=/** @type {HTMLElement[]} */([...el.querySelectorAll('.tcc')]);
  const ord=cards.map((c,i)=>i).sort((a,b)=>TCI[t.opt[a]].r-TCI[t.opt[b]].r);   // 낮은 등급부터 뒤집는다
  const live=()=>g===TCX.gen&&tcOpenNow();
  if(!again){tcAn(q('.tcdim'),[{opacity:0},{opacity:1}],300);for(const s of['.tclb.t','.tclb.b'])tcAn(q(s),[{transform:'scaleY(0)'},{transform:'scaleY(1)'}],300);
    tcAn(q('.tch'),[{opacity:0,transform:'translateY(10px) scale(1.15)',filter:'blur(6px)'},{opacity:1,transform:'none',filter:'blur(0)'}],500,{delay:250});
    if(!quick&&typeof sfx==='function')sfx('open')}
  else for(const s of['.tcdim','.tclb.t','.tclb.b','.tch'])tcAn(q(s),[{opacity:1,transform:'none'},{opacity:1,transform:'none'}],1);
  if(!quick)tcAn(q('.tcskip'),[{opacity:0},{opacity:.7}],300,{delay:600});
  const rowR=q('.tcrow').getBoundingClientRect();
  const dxOf=c=>{const r=c.getBoundingClientRect();return rowR.left+rowR.width/2-(r.left+r.width/2)};
  const fan=cards.map((c,i)=>(i-(cards.length-1)/2)*5);
  const rest=i=>`translateY(${Math.abs(fan[i])*1.4}px) rotate(${fan[i]}deg)`;
  const flip=c=>tcAn(/** @type {HTMLElement} */(c.querySelector('.tcf')),[{transform:'rotateY(0) scale(1)'},{transform:'rotateY(90deg) scale(1.08)'},{transform:'rotateY(180deg) scale(1)'}],320,{easing:'ease-in-out'});
  const shake=(px,d)=>tcAn(el,[{transform:'none'},{transform:`translate(${px}px,${-px/2}px)`},{transform:`translate(${-px}px,${px/2}px)`},{transform:'none'}],d,{fill:'none'});
  const flash=a=>tcAn(q('.tcfl'),[{opacity:0},{opacity:a},{opacity:0}],400,{fill:'none'});
  if(v==='A'){
    cards.forEach(c=>c.style.opacity='0');
    if(!again){tcAn(q('.tcring'),[{opacity:1,transform:'scale(.3)'},{opacity:0,transform:'scale(2.6)'}],650,{delay:100});
      const up=-el.clientHeight*.22;
      tcAn(q('.tcorb'),[{opacity:0,transform:'translateY(0) scale(.4)'},{opacity:1,transform:'translateY(0) scale(.7)',offset:.25},{opacity:1,transform:`translateY(${up}px) scale(1.3)`}],650,{delay:200,easing:'cubic-bezier(.4,0,.2,1)'});
      await tcWait(850);if(!live())return;
      tcAn(q('.tcorb'),[{opacity:1,transform:`translateY(${up}px) scale(1.3)`},{opacity:0,transform:`translateY(${up}px) scale(4)`}],260)}
    cards.forEach((c,i)=>{c.style.opacity='';tcAn(c,[{opacity:0,transform:`translate(${dxOf(c)}px,-30px) scale(.2)`},{opacity:1,transform:rest(i)}],380,{easing:'cubic-bezier(.2,1.3,.4,1)',delay:i*40})});
    await tcWait(520);if(!live())return;
    for(const i of ord){const c=cards[i],r=TCI[t.opt[i]].r,gl=/** @type {HTMLElement} */(c.querySelector('.tcg'));
      if(r>=2){tcAn(gl,[{opacity:0},{opacity:1}],250);if(typeof sfx==='function'&&TCX.K>=1)sfx('tier');
        tcAn(/** @type {HTMLElement} */(c.querySelector('.tcf')),[{transform:'rotate(0)'},{transform:'rotate(-2deg) translateY(-2px)'},{transform:'rotate(2deg)'},{transform:'rotate(-1deg)'},{transform:'rotate(0)'}],r===3?520:300,{fill:'none'});
        await tcWait(r===3?560:300);if(!live())return}
      flip(c);if(typeof sfx==='function'&&TCX.K>=1)sfx('book');
      if(r===3){const ry=q('.tcrays'),cr=c.getBoundingClientRect(),er=el.getBoundingClientRect();ry.style.left=(cr.left+cr.width/2-er.left)+'px';ry.style.top=(cr.top+cr.height/2-er.top)+'px';
        flash(.7);tcAn(ry,[{opacity:0,transform:'rotate(0) scale(.4)'},{opacity:1,transform:'rotate(40deg) scale(1)'},{opacity:.45,transform:'rotate(90deg) scale(1.1)'}],1400,{delay:150});shake(4,260)}
      else if(r===1)tcAn(gl,[{opacity:0},{opacity:.8},{opacity:0}],600,{delay:150,fill:'none'});
      await tcWait(r===3?380:190);if(!live())return}
  }else{
    cards.forEach(c=>c.style.opacity='0');await tcWait(again?1:180);if(!live())return;
    for(let k=0;k<ord.length;k++){const i=ord[k],c=cards[i],r=TCI[t.opt[i]].r,from=(i-(cards.length-1)/2)*60;c.style.opacity='';
      tcAn(c,[{transform:`translate(${from}px,${el.clientHeight*.6}px) rotate(${from/2}deg) scale(.7)`},{transform:`translate(0,0) rotate(${fan[i]}deg) scale(1.06)`,offset:.85},{transform:rest(i)}],440,{easing:'cubic-bezier(.15,.8,.3,1)'});
      tcAn(/** @type {HTMLElement} */(c.querySelector('.tcf')),[{transform:'rotateY(-900deg)'},{transform:'rotateY(180deg)'}],440,{easing:'cubic-bezier(.15,.8,.3,1)'});
      setTimeout(()=>{if(!live())return;shake(r===3?6:2.5,140);c.querySelector('.tcsw').classList.add('go');if(r===3)flash(.55);if(typeof sfx==='function'&&TCX.K>=1)sfx(r>=2?'tier':'land')},400*TCX.K);
      await tcWait(k===ord.length-1?440:150);if(!live())return}}
  if(!live())return;
  // 끝 장면: 뒤집힌 앞면으로 고정(누른 경우 포함), 단추·고르기
  cards.forEach((c,i)=>{c.style.opacity='';const f=/** @type {HTMLElement} */(c.querySelector('.tcf'));f.getAnimations().forEach(a=>a.cancel());f.style.transform='rotateY(180deg)';
    c.getAnimations().forEach(a=>a.cancel());c.style.transform=rest(i)});
  TCX.K=1;tcAn(q('.tcb2'),[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],250);
  const sk=el.querySelector('.tcskip');if(sk)sk.remove();el.classList.add('ready');TCX.ready=true}
// 고르기: 고른 카드는 가운데로 커졌다가 상태 칸으로 날아가 박히고, 나머지는 빛가루(A)·떨어짐(C)
async function tcChoose(){const id=TCX.sel,el=tcEl();if(!id||!TCX.ready)return;const t=tcAll();if(!t.opt||!t.opt.includes(id))return;
  const g=++TCX.gen;TCX.ready=false;TCX.busy=true;el.classList.remove('ready');TCX.K=tcRM()?.01:1;
  const c=/** @type {HTMLElement} */(el.querySelector(`.tcc[data-tc="pick:${id}"]`)),others=[...el.querySelectorAll('.tcc')].filter(x=>x!==c),C=el.classList.contains('vC');
  const b2=/** @type {HTMLElement} */(el.querySelector('.tcb2'));if(b2)b2.style.visibility='hidden';
  others.forEach((o,i)=>{const h=/** @type {HTMLElement} */(o),tr=h.style.transform||'none';
    if(C)tcAn(h,[{opacity:1,transform:tr},{opacity:0,transform:`translateY(${el.clientHeight*.5}px) rotate(${i?35:-35}deg)`}],420,{easing:'cubic-bezier(.5,0,.9,.6)'});
    else tcAn(h,[{opacity:1,filter:'blur(0) brightness(1)',transform:tr},{opacity:0,filter:'blur(6px) brightness(2.4)',transform:tr+' translateY(-24px) scale(.9)'}],420)});
  const cr=c.getBoundingClientRect(),er=el.getBoundingClientRect(),st=document.getElementById('tcb')||document.getElementById('pstat'),sr=st?st.getBoundingClientRect():{left:er.left+20,top:er.top+20,width:0,height:0};
  const mx=er.left+er.width/2-(cr.left+cr.width/2),my=er.top+er.height*.45-(cr.top+cr.height/2),tr0=c.style.transform||'none';
  tcAn(c,[{transform:tr0},{transform:`translate(${mx}px,${my}px) scale(1.15)`}],300,{easing:'cubic-bezier(.2,1.2,.4,1)'});
  if(typeof sfx==='function')sfx('learn');
  await tcWait(520);if(g!==TCX.gen)return;
  const bx=sr.left+sr.width/2-(cr.left+cr.width/2),by=sr.top+sr.height/2-(cr.top+cr.height/2);
  tcAn(c,[{transform:`translate(${mx}px,${my}px) scale(1.15)`,opacity:1},{transform:`translate(${bx}px,${by}px) scale(.12) rotate(-20deg)`,opacity:.3}],420,{easing:'cubic-bezier(.6,0,.4,1)'});
  const more=t.pend.length>1;
  if(!more)for(const s of['.tcdim','.tclb.t','.tclb.b','.tch'])tcAn(/** @type {HTMLElement} */(el.querySelector(s)),[{opacity:1},{opacity:0}],380,{delay:150});
  await tcWait(420);if(g!==TCX.gen)return;
  TCX.busy=false;tcPick(id);
  if(st&&st.animate)st.animate([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:380});
  if(P.tc.pend.length&&tcOpenNow())tcPlay(false,true);else tcClose()}
function tcClose(){TCX.gen++;tcStop();TCX.ready=false;TCX.busy=false;TCX.sel=null;const el=document.getElementById('tcs');if(el){el.hidden=true;el.innerHTML=''}
  if(playing&&!panel)paused=false;tcBadge();
  if(TCX.trn){TCX.trn=false;if(playing&&P&&typeof openTrain==='function'&&!panel)openTrain()}}
// 표·인물 창: 연출 없이 바로
function tcOpen(){if(!P||!playing)return;const t=tcAll();if(!t.pend.length)return;if(inCombat()){log('싸움이 끝난 뒤에 카드를 고를 수 있습니다.','info');return}
  if(typeof closePanels==='function'&&panel)closePanels();for(const p of t.pend)p.a=1;tcPlay(true)}
// 저절로 펼칠 수 있는 조용한 때인가
function tcCalm(){if(!P||!playing||P.hp<=0||paused||panel||tcOpenNow())return false;
  if(typeof BRKS!=='undefined'&&BRKS)return false;if(typeof brkCardEl==='function'&&brkCardEl())return false;
  if(typeof LOAD_ON!=='undefined'&&LOAD_ON)return false;if(typeof fClash!=='undefined'&&fClash)return false;if(G.pgDuel)return false;
  if(typeof trnBusy!=='undefined'&&trnBusy)return false;if(P.medit)return false;
  if(typeof acadOn==='function'&&acadOn())return false;   // v318 (첫 외부 플레이 2026-12-17): 무관 과제 중에는 저절로 펼치지 않는다. 쌓아 두고 졸업 뒤에 연다 (머리 위 '카드' 단추로는 언제든 열 수 있다)
  return true}
function tcAuto(){const t=P&&P.tc;if(!TCX.auto||!t||!t.pend.some(p=>!p.a))return;
  if(inCombat()){tcCalmT=time;return}if(time-tcCalmT<(TCSH.calm||1)||!tcCalm())return;
  for(const p of t.pend)p.a=1;
  if(typeof trnOpen!=='undefined'&&trnOpen){closeTrain();TCX.trn=true}
  tcPlay(false)}
hook('tick',()=>{if(P&&playing)tcAuto()});
hook('trainTick',()=>{if(P&&playing&&typeof trnOpen!=='undefined'&&trnOpen)tcAuto()});
hook('panelOpen',()=>{if(tcOpenNow())tcClose()});
hook('gLoaded',()=>{if(tcOpenNow()){TCX.trn=false;tcClose()}tcCalmT=time});
// 설정: 카드 연출 짧게 (☰ 메뉴·조작법 창)
const tcfxBtns=()=>`<div class="sndrow">${B('snd:tcfx',TCFX.short?'카드 연출 짧게 (명패 던지기)':'카드 연출 기본 (깨달음의 빛)',{pri:!!TCFX.short})}</div>`;
{const st=sndToggle;sndToggle=function(k){if(k==='tcfx'){TCFX.short=TCFX.short?0:1;tcfxSave();return}return st(k)}}
{const pm=pMenu;pMenu=function(){return pm()+tcfxBtns()}}
