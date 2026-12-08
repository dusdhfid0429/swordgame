// ---- 맵 이동 로딩 화면 (동훈님 2026-12-08 "맵 이동하여 최초 로드시 히치와 저품질 텍스쳐가 보이는게 별로야. 다음 맵이 준비가 완료되면 진행되게 로딩창") ----
// 예전: 암전은 일꾼이 1/5 크기 흐린 미리보기를 보내면 바로 걷혔고, 걷힌 뒤에 진짜 바닥·풀포기·벼랑을 나눠 그려 그동안 흐린 바닥과 작은 멎음이 보였다.
// 이제: 출입구 이동(travel)·출입구 없이 옮기기(regionJump) 모두 새 맵의 바닥 굽기(BAKE_JOB·BAKE_LIVE)·나눠 긋기(HITCH_PEND)·계절 겹이 다 끝날 때까지
// 검은 로딩 화면을 덮어 두고(터치도 막는다), 출입구 이동이면 그동안 주인공은 맞지 않는다(LOAD_SAFE면 hurtP가 그냥 돌아간다. regionJump는 이어서 대본 싸움이 붙는 곳이 많아 빼고; 세상은 예전 암전 때처럼 흐른다). 끝나면 LOADING.after 프레임 더 그린 뒤 걷는다.
// 가려져 있으니 미리보기는 굽지 않고(g_faction pixLater), 나눠 긋기도 프레임당 LOADING.ms로 크게 해 빨리 끝낸다. 데이터 data/loading.json. 시험 t225_loading
const LOADING=GD.LOADING||{show:.35,max:10,ms:26,after:2,sub:[],tips:[]};
let LOAD_SAFE=0,LOAD_ON=0,LOAD_TOK=0,LOAD_Q=[];
const LDV=document.createElement('div');LDV.className='ld';
LDV.innerHTML='<div class="ld-mt"></div><div class="ld-box"><div class="ld-sub"></div><div class="ld-name"></div><div class="ld-bar"><i></i></div></div><div class="ld-tip"></div>';
FADE.appendChild(LDV);
const ldPick=a=>a&&a.length?a[Math.floor(Math.random()*a.length)]:'';
// 아직 할 일이 남았나: 일꾼에 맡긴 일감, 다 구워 붙이기 전인 바닥, 나눠 긋는 중인 일 (풀포기·벼랑·계절 겹)
function loadBusy(){return BAKE_JOB.size>0||BAKE_LIVE.size>0||HITCH_PEND>0}
// 로딩 화면 글자를 채우고 켠다 (암전은 부른 쪽이 켠다). id: 갈 맵
function loadShow(id,safe){const R=REGIONS[id];LOAD_ON=1;LOAD_SAFE=safe?1:0;document.body.classList.add('ld-on');HITCH_MS=LOADING.ms||26;LOAD_TOK++;
  LDV.querySelector('.ld-name').textContent=R?R.name:'';LDV.querySelector('.ld-sub').textContent=ldPick(LOADING.sub);LDV.querySelector('.ld-tip').textContent=ldPick(LOADING.tips);
  LDV.style.setProperty('--ld-delay',(LOADING.show||0)+'s');/** @type {HTMLElement} */(LDV.querySelector('.ld-bar i')).style.width='0%';LDV.dataset.p='0'}
// 암전 없이 바로 옮길 때: 검은 화면을 전환 없이 바로 덮는다 (옮긴 뒤에 서서히 검어지면 새 맵이 먼저 비친다)
function loadSnap(id){FADE.classList.add('snap','on');void FADE.offsetWidth;FADE.classList.remove('snap');loadShow(id)}
// 다 끝나면 실행 (도착 알림 등). 로딩 중이 아니면 바로
function loadAfter(fn){if(LOAD_ON)LOAD_Q.push(fn);else fn()}
// 새 맵이 다 준비될 때까지 기다렸다가 걷는다. 그림은 그려야(첫 프레임에 조각 바닥·건물 그림이 생긴다) 하므로 프레임마다 본다
function loadWait(){if(!LOAD_ON)loadShow(REG);const tok=LOAD_TOK,t0=performance.now(),max=(LOADING.max||10)*1000,bar=/** @type {HTMLElement} */(LDV.querySelector('.ld-bar i'));let fr=0,idle=0,p=+LDV.dataset.p||0;
  const off=()=>{if(tok!==LOAD_TOK||!LOAD_ON)return;LOAD_ON=0;LOAD_SAFE=0;HITCH_MS=4;document.body.classList.remove('ld-on');bar.style.width='100%';FADE.classList.remove('on');
    const q=LOAD_Q;LOAD_Q=[];for(const f of q)try{f()}catch(e){console.error(e)}};
  const step=()=>{if(tok!==LOAD_TOK||!LOAD_ON)return;fr++;const el=performance.now()-t0,busy=fr<3||loadBusy();
    // 막대: 실제 남은 일을 셀 수 없어 걸린 시간으로 90%까지 다가가고, 다 되면 끝까지 찬다
    p+=((busy?Math.min(.9,.25+el/2500):1)-p)*.12;LDV.dataset.p=String(p);bar.style.width=(p*100).toFixed(1)+'%';
    if(busy&&el<max){idle=0;requestAnimationFrame(step);return}
    if(++idle<=(LOADING.after||2)){requestAnimationFrame(step);return}off()};
  requestAnimationFrame(step);setTimeout(off,max+800)}   // 화면이 숨겨져 rAF가 멈춰도 결국 걷힌다
