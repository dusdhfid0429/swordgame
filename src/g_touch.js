// ================= 터치 조작 (모바일) =================
// 왼쪽 아래를 끌면 이동, 오른쪽 아래 공격을 중심으로 한 부채꼴(보법·필살·경공·비기·상황)로 싸운다. 원신·명조식 배치 (사용자 선택 2026-10-13, B안).
// 켜고 끄는 것(질주·강제공격·운기·승마)은 탭바 바로 위 오른쪽 줄의 네모 단추, 약·비도는 같은 줄 왼쪽 퀵슬롯 (v201). 창은 맨 아래 탭바(인물·무공·행낭·임무·더보기)로 연다.
// 터치에서는 늘 자동초식이라 초식은 공격 버튼 하나가 차례로 잇는다.
var TOUCH=false,joy={on:false,gx:0,gy:0,m:0},touchAtk=false,atkAuto=false;
const TUI=document.createElement('div');TUI.id='tui';
// v330 HUD 개편 1단계 (동훈님 2026-12-19, 계획 문서 '양손 영역'·'소지품 줄'): 왼쪽 아래는 조이스틱만, 전투 단추·운기·소지품은 모두 오른쪽 절반.
// 단추마다 그림(g_icon.js) + 짧은 이름. 운기는 늘 보이는 단추(쓸 수 없으면 흐리게), 강제는 공격 단추 오른쪽 위 작은 단추,
// 탭바 위 오른쪽 '소지품 줄'에 승마·금창약·소환단·비도·점혈·독공(익힌 것만). 비기 단추는 신공만 남는다
const tIco=k=>`<i class="ti" aria-hidden="true">${icoSvg(k)}</i>`;
TUI.innerHTML=`<div id="joyz"><div id="joy"><i id="joyk"></i></div></div>
  <div id="lcol"></div>
  <div id="tbtns">
    <button type="button" class="tb big" id="t_atk">${tIco('공격')}<span>공격</span><small class="nm"></small><i class="cd"></i></button>
    <div id="tforms" aria-hidden="true"></div>
    <button type="button" class="tb" id="t_ult">${tIco('필살')}<span>필살</span><i class="cd"></i></button>
    <button type="button" class="tb" id="t_leap">${tIco('경공')}<span>경공</span><i class="cd"></i></button>
    <button type="button" class="tb" id="t_step">${tIco('보법')}<span>보법</span><i class="cd"></i></button>
    <button type="button" class="tb" id="t_spec">${tIco('신공')}<span>신공</span><i class="cd"></i></button>
    <button type="button" class="tb" id="t_med">${tIco('운기')}<span>운기</span></button>
    <button type="button" class="tb tsm" id="t_force" aria-label="강제공격">${tIco('강제')}</button>
    <button type="button" class="tb ctx" id="t_ctx"><span></span></button>
  </div>
  <div id="tquick">
  </div>
  <div id="tslots">
    <button type="button" class="ts" id="t_ride" hidden>${tIco('승마')}<span>승마</span></button>
    <button type="button" class="ts" id="ts_gc">${tIco('약')}<span>금창약</span><em></em></button>
    <button type="button" class="ts" id="ts_sh">${tIco('단')}<span>소환단</span><em></em></button>
    <button type="button" class="ts" id="ts_bd" hidden>${tIco('암')}<span>비도</span><em></em><i class="cd"></i></button>
    <button type="button" class="ts" id="ts_jh" hidden>${tIco('점혈')}<span>점혈</span><i class="cd"></i></button>
    <button type="button" class="ts" id="ts_dk" hidden>${tIco('독공')}<span>독공</span><i class="cd"></i></button>
  </div>`;
$('stage').insertBefore(TUI,$('win'));
// v201 아래 탭바 (사용자 2026-10-29 "세로 게임들 참고해서 대규모 개선"): ☰ 대신 인물·무공·행낭·임무·더보기. 더보기가 예전 ☰(#tmenu) 자리를 잇는다
const TBAR=document.createElement('nav');TBAR.id='tbar';TBAR.setAttribute('aria-label','창 바로가기');
// v205 (사용자 2026-10-29 "더보기보단 배치된 버튼을 다음 목록으로 넘겨"): 탭바는 두 쪽. ▸/◂를 누르거나 탭바를 옆으로 밀면 넘어간다.
// 둘째 쪽 끝의 #tmenu는 설정(개발용 PC 조작에서는 예전 더보기 목록)
const TABS=[['char','人','인물',0],['arts','武','무공',0],['bag','囊','행낭',0],['quest','任','임무',0],['train','修','수련',0],
  ['ally','伴','동료',1],['life','活','생활',1],['story','勢','정세',1],['hist','史','강호사',1],['world','圖','지도',1],['menu','設','설정',1]];
const tbBtn=([p,g,l,pg])=>`<button type="button" class="tbi" data-p="${p}" data-pg="${pg}" id="${p==='menu'?'tmenu':'tb_'+p}"><i aria-hidden="true">${g}</i><span>${l}</span></button>`;
TBAR.innerHTML=`<button type="button" class="tpg" id="tprev" data-pg="1" aria-label="앞 목록"></button>${TABS.map(tbBtn).join('')}<button type="button" class="tpg" id="tnext" data-pg="0" aria-label="다음 목록"></button>`;
let tbPage=0;
function tbSet(n){n=n?1:0;if(n===tbPage)return;TBAR.classList.toggle('pg1',!!n);TBAR.classList.remove('slide-l','slide-r');void TBAR.offsetWidth;TBAR.classList.add(n?'slide-l':'slide-r');tbPage=n}
// 무관 과제 표시가 가리킬 곳: 그 탭이 지금 쪽에 없으면 넘기는 화살표
function tabMark(p){const b=$(p==='menu'?'tmenu':'tb_'+p);if(!b)return[];return +b.dataset.pg===tbPage?['#'+b.id]:[tbPage?'#tprev':'#tnext']}
// v204 (사용자): 활력은 탭바 윗단의 막대로 (미니맵 아래에는 은자만)
const TVIT=document.createElement('div');TVIT.id='tvit';TVIT.innerHTML='<i></i><b></b>';TBAR.prepend(TVIT);
$('app').appendChild(TBAR);
TBAR.addEventListener('click',e=>{if(TBAR.dataset.swiped)return;const g=e.target.closest('.tpg');if(g){tbSet(g.id==='tnext'?1:0);return}
  const b=e.target.closest('.tbi');if(!b||!playing||b.id==='tmenu')return;
  // v204 (사용자): 수련도 탭바에. 수련 창은 화면 아래 띠라서 따로 열고 닫는다
  if(b.dataset.p==='train'){if(trnOpen)closeTrain();else openTrain();return}
  if(typeof trnOpen!=='undefined'&&trnOpen)closeTrain();openPanel(b.dataset.p)});
{let sx=null,sy=0;   // 탭바를 옆으로 밀어 넘기기
  TBAR.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});
  TBAR.addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5){tbSet(dx<0?1:0);TBAR.dataset.swiped='1';setTimeout(()=>delete TBAR.dataset.swiped,350)}})}
// 기본 정보 줄(오른쪽 위 미니맵 아래): 은자
const TCUR=document.createElement('small');TCUR.id='tcur';$('cal').after(TCUR);
// 탭바가 생기고 없어지면 무대 높이가 바뀌므로 캔버스도 다시 잰다
if(window.ResizeObserver)new ResizeObserver(()=>{if(typeof resize==='function')resize()}).observe($('stage'));
// 사람과 나누는 대화(npc)만은 세계가 보이게 아래 시트로, 나머지 창은 꽉 찬 페이지로
hook('panelOpen',id=>$('win').classList.toggle('sheet',id==='npc'));
const statusEl=document.querySelector('.status'),panelEl=document.querySelector('.panel');
function setTouch(on){
  TOUCH=on;document.body.classList.toggle('touch',on);
  // 터치: 왼쪽 열(상태 상자 아래)에 임무 줄과 기록 줄을 차례로 쌓는다
  if(on){$('lcol').append($('qtrack'),logEl);TUI.prepend(statusEl)}else{document.querySelector('.zone').appendChild($('qtrack'));panelEl.prepend(logEl);panelEl.prepend(statusEl)}
  try{STORE.set('ganghoyunhoe-ctl',on?'t':'k',1)}catch(e){}
  joy.on=false;joy.m=0;touchAtk=false;resize();logTop();
}
// v113 (사용자: 로그 창이 플레이어 정보창을 덮는다): 상태 상자(마성 게이지·두 줄 자원)가 커져도 로그는 늘 그 아래에
function logTop(){if(!TOUCH)return;const b=statusEl.getBoundingClientRect(),st=$('stage').getBoundingClientRect();document.documentElement.style.setProperty('--log-top',Math.round(b.bottom-st.top+($('pexp')?26:5))+'px')}
if(window.ResizeObserver)new ResizeObserver(()=>logTop()).observe(statusEl);
// 화면 방향 (dx,dy) → 격자 방향. 쿼터뷰라 화면 위쪽은 격자 (-1,-1).
function joyDir(dx,dy){const gx=dx/TW+dy/TH,gy=dy/TH-dx/TW,l=Math.hypot(gx,gy)||1;joy.gx=gx/l;joy.gy=gy/l}
{const z=$('joyz'),base=$('joy'),knob=$('joyk'),R=40;let id=null,sx=0,sy=0,t0=0,moved=0;
  const home=()=>{base.style.left='';base.style.top='';base.classList.remove('on');knob.style.transform=''};
  z.addEventListener('pointerdown',e=>{if(!playing||paused||id!==null)return;e.preventDefault();id=e.pointerId;z.setPointerCapture(id);
    const r=z.getBoundingClientRect();sx=e.clientX;sy=e.clientY;t0=performance.now();moved=0;
    base.style.left=(sx-r.left)+'px';base.style.top=(sy-r.top)+'px';base.classList.add('on')});
  z.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;let dx=e.clientX-sx,dy=e.clientY-sy;const l=Math.hypot(dx,dy);moved=Math.max(moved,l);
    if(l>R){dx*=R/l;dy*=R/l}knob.style.transform=`translate(${dx}px,${dy}px)`;
    joy.m=Math.min(1,l/R);if(l>8){joyDir(dx,dy);joy.on=true}});
  const up=e=>{if(e.pointerId!==id)return;id=null;joy.on=false;joy.m=0;home();
    // 짧게 톡 친 것은 그 자리 클릭으로 넘긴다 (사람·채집물·적 고르기)
    if(e.type==='pointerup'&&moved<10&&performance.now()-t0<300)C.dispatchEvent(new PointerEvent('pointerdown',{clientX:e.clientX,clientY:e.clientY,button:0,bubbles:true}))};
  z.addEventListener('pointerup',up);z.addEventListener('pointercancel',up);}
// 공격: 누르면 가장 가까운 적을 잡아 자동초식으로 싸운다. 누르고 있으면 쓰러뜨린 뒤 다음 적으로 넘어간다.
function touchTarget(){if(P.target&&P.target.hp>0&&dist(P.target,P)<10)return true;let e=nearest(8,P,reachable);if(!e&&forceAtk){const t=nearestThing(6);if(t&&t.npc&&(typeof npcCanOut==='function'?npcCanOut(t.npc):t.npc.hq))e=typeof npcOut==='function'?npcOut(t.npc):masterOut(t.npc)}if(e){P.target=e;P.repath=0;P.path=null;P.medit=false;return true}return false}
function hold(id,down,upf){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!playing||paused)return;b.classList.add('press');down(e)});
  const u=e=>{b.classList.remove('press');if(upf)upf(e)};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('pointerleave',u)}
hold('t_atk',e=>{if(atkTalk){ctxNow=ctxPick();ctxT=performance.now();atkTalkSet(talkOnAtk())}if(atkTalk){ctxDown($('t_atk'),ctxNow,e);return}touchAtk=true;if(!touchTarget())log('가까이 싸울 상대가 없습니다.','info')},e=>{touchAtk=false;ctxUp($('t_atk'),e)});
// v323 초식 방향 끌기 (동훈님 2026-12-18 "사용하는 무공의 초식도 공격버튼 상하좌우에 표시", "터치는 안 되고 방향 드래그로만", "이름보단 동작·효과를 아이콘으로"):
// 공격 단추 둘레 상·좌·하·우에 익힌 초식 중 높은 것 넷의 모양 아이콘을 보여 주고(누를 수 없음), 공격 단추를 누른 채 그 쪽으로 끌면 그 초식을 쓴다.
// 그냥 누르면 예전처럼 자동초식. 익힌 초식이 없는 쪽으로 끌면 v223처럼 위=강한 초식, 옆=범위 초식
const TF_DIRS=['u','l','d','r'];let TF={},TFK='';
function tfMap(){const a=art(),s=A(a.id),o={};if(!s)return o;const L=a.forms.map((f,i)=>i).filter(i=>s.f[i]).reverse().slice(0,4);L.forEach((i,k)=>o[TF_DIRS[k]]=i);return o}
function tfDraw(){const box=$('tforms');if(!box)return;const a=art(),s=A(a.id),key=a.id+':'+(s?s.f.join(''):'')+':'+(typeof qsCur==='function'?qsCur():'');
  if(key!==TFK){TFK=key;TF=tfMap();box.innerHTML=TF_DIRS.map(d=>{const i=TF[d];if(i==null)return'';let f=a.forms[i];if(typeof bcForm==='function')f=bcForm(a.id,i,f);
    return `<i class="tf tf-${d}" data-i="${i}" style="--ac:rgb(${a.ct})" title="${esc(f.n)} · ${plabel(f)}">${formSvg(f)}</i>`}).join('')}
  for(const el of /** @type {any} */(box.children)){const i=+el.dataset.i;el.classList.toggle('cd',P.fcd[i]>0||P.qi<formQi(a.forms[i]))}}
function tfDir(dx,dy){return Math.abs(dy)>=Math.abs(dx)?(dy<0?'u':'d'):(dx<0?'l':'r')}
// 공격 단추를 d쪽(u·l·d·r)으로 끈 것과 같다. 컴퓨터에서는 1·2·3·4 키 (kbMob)
function tfFire(d){const b=$('t_atk'),i=TF[d];
  if(i!=null){touchTarget();const el=$('tforms').querySelector('.tf-'+d);if(el){el.classList.add('fire');setTimeout(()=>el.classList.remove('fire'),300)}
    P.gcd=0;if(useForm(i))P.fpick=time;return}   // 누르는 순간 자동초식이 한 수 나가 짧은 공용 대기(.2초)가 걸려 있어도 끈 초식은 바로 나간다
  b.classList.add(d==='u'?'swu':'sws');setTimeout(()=>b.classList.remove('swu','sws'),300);formPick(d==='u'?'strong':'wide')}
{const b=$('t_atk');let sx=null,sy=null,used=false;b.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;used=false;try{b.setPointerCapture(e.pointerId)}catch(_){}});
  b.addEventListener('pointermove',e=>{if(sx==null||used||!playing||paused||atkTalk)return;const dx=e.clientX-sx,dy=e.clientY-sy,S=FT.pick.swipe;if(Math.hypot(dx,dy)<S)return;used=true;
    tfFire(tfDir(dx,dy))});
  const end=()=>{sx=null};b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end)}
hold('t_ult',()=>ultimate());
hold('t_leap',()=>leap());
hold('t_step',()=>bobeop());
hold('t_spec',()=>{if(sgReady()&&inCombat())shingong();else log(P.sg.name?'신공은 싸우는 중에만 쓸 수 있습니다.':specMsg(),'info')});
hold('ts_jh',()=>special('점혈'));hold('ts_dk',()=>special('독공'));
hold('ts_gc',()=>{if(P.mats.금창약>0)useCon('금창약');else log('금창약이 없습니다. 약방에서 사거나 만드세요.','info')});
hold('ts_sh',()=>{if(P.mats.소환단>0)useCon('소환단');else log('소환단이 없습니다. 약방에서 사거나 만드세요.','info')});
hold('ts_bd',()=>special('암기'));
hold('t_ctx',e=>{const c=ctxPick();if(c)ctxDown($('t_ctx'),c,e)},e=>ctxUp($('t_ctx'),e));
// 빠른 버튼 (사용자 요청 2026-10-13 "질주·탈것 등은 HUD 버튼으로"; v329 동훈님 2026-12-19 "질주는 없어도 돼 제거해" → 질주 단추 없앰): 강제공격, 말 타고 내리기(말이 곁에 있거나 탔을 때만), 운기조식(싸움 중이 아닐 때만)
hold('t_force',()=>toggleForce());hold('t_ride',()=>rideToggle());hold('t_med',()=>meditate());
$('tmenu').addEventListener('click',()=>{if(!playing)return;if(typeof trnOpen!=='undefined'&&trnOpen)closeTrain();openPanel('menu')});
// 비기: 지금 쓸 수 있는 특수무공·신공 중 하나를 알아서 고른다
function sgReady(){return P.sg.name&&realmIdx()>=5&&P.fame>=200&&P.scd.신공<=0}
function specPick(){
  if(sgReady()&&inCombat())return'신공';
  const e=P.target&&P.target.hp>0?P.target:nearest(7);
  if(P.sp.점혈&&P.scd.점혈<=0&&P.qi>=SPEC.점혈.qi&&e&&dist(e,P)<2.6)return'점혈';
  if(P.sp.독공&&P.scd.독공<=0&&P.qi>=SPEC.독공.qi&&e)return'독공';
  return null}   // 암기(비도)는 퀵슬롯 칸이 따로 있어 여기서는 고르지 않는다
function specMsg(){return P.sg.name||P.sp.독공||P.sp.점혈?'지금 쓸 수 있는 비기가 없습니다.':'특수무공을 아직 익히지 못했습니다. 잡화상에서 비급을 구하세요.'}
// 상황 버튼: 가까이 있는 것에 맞춰 대화·채집·농사·집·길들이기·말·운기로 바뀐다
const NODEL={herb:'채집',ore:'채광',wood:'벌목',fish:'낚시',chest:'열기',corpse:'뒤지기',rubble:'뒤지기',vault:'금고',lib:'서가',plaque:'현판',mech:'촛대',tnexit:'출구',stele:'비석',spot:'명소'};
function ctxPick(){
  if(P.perch)return{l:'내려가기',fn:()=>perchDrop()};
  const t=nearestThing();
  if(t){if(t.npc)return{l:'대화',npc:t.npc,fn:()=>openNpc(t.npc)};if(t.house)return{l:REG===HOME_ID||typeof estHomeIn==='function'&&estHomeIn()?'집':'들어가기',fn:openHouse};if(t.spouse)return{l:'가족',fn:familyTalk};
    if(t.plot)return{l:'농사',fn:()=>interact(t)};if(!(t.node.cd>0))return{l:NODEL[t.node.t]||'행동',fn:()=>interact(t)}}   // 다 캔 채집터·뒤진 자리는 다시 자랄 때까지 단추에 올리지 않는다 (공격 단추가 공격으로 돌아간다)
  const b=P.target&&P.target.hp>0&&P.target.d.beast&&P.target.d.tame&&dist(P.target,P)<3.2?P.target:null;
  if(b)return{l:'길들이기',fn:()=>tame(b)};
  return null}   // 승마·하마·운기는 빠른 버튼(t_ride·t_med)으로 옮겼다
let ctxT=0,ctxNow=null,atkTalk=false;
// v329 공격 단추 ↔ 대화 (동훈님 2026-12-19 "공격버튼을 대화로 전환… 강제가 켜져 있으면 공격 버튼 유지, 꺼져 있으면 대화"):
// 사람 곁이고 강제공격이 꺼져 있으면 공격 단추가 그 사람 이름을 단 '대화' 단추가 되고 상황 단추는 숨는다.
// 싸우는 중(잡은 적이 있거나 나를 노리는 적이 가까이)에는 강제가 꺼져 있어도 공격으로 남겨 싸우다 대화가 열리지 않게 한다. 멈추면 자동 공격 모드는 공격 단추가 없으니 예전처럼 상황 단추
// 나를 노리는 적만 센다 (inCombat은 서로 싸우는 세력 무인도 세어, 곁에서 다른 무리가 싸우면 대화를 못 하게 됐다). tgt가 비어 있으면 주인공을 노린다 (g_aggro.js)
const foeOnMe=()=>mobs.some(m=>m.hp>0&&m.aggro&&!m.tgt&&!m.d.villager&&!peaceful(m)&&!(m.cvRole&&!m.angry)&&dist(m,P)<7);   // 같은 편 세력·성나지 않은 표국 일행은 빼고
// 누르는 순간 대화 창이 손가락 밑에 열리므로, 뒤따르는 click이 창 안 단추(행낭 열기 등)를 누르지 않게 한 번 삼킨다 (CI t3: 행낭 창이 열림)
// 방금 누른 단추의 딸림 click 하나만 삼킨다 (2026-12-23: 450ms 동안 모두 삼켜서, 대화 창을 연 직후 빠르게 누른 첫 단추가 씹혔다)
function eatClick(){const f=e=>{e.stopPropagation();e.preventDefault();document.removeEventListener('click',f,true)};document.addEventListener('click',f,true);setTimeout(()=>document.removeEventListener('click',f,true),450)}
// v331 공격 단추 = 상황별 행동 단추 (동훈님 2026-12-25 "채집 버튼도 공격버튼에 포함해서 상태에 따라 변경… 공격, 대화, 채집 등 상황에 따라 인터랙션 시 받는 타임이 다르게"):
// 대화뿐 아니라 채집·채광·벌목·낚시·뒤지기·열기·금고·농사·집·명소 등 곁에 있는 일이 모두 공격 단추에 올라온다 (싸우는 중·강제공격·자동 공격 모드는 예전처럼 공격 + 상황 단추).
// 행동마다 단추가 받아들이는 때가 다르다 (data/fight.json act.mode): 공격 = 누르는 순간, 대화·집·농사 같은 열기 = 톡 쳤다 뗄 때(오래 누르거나 끌면 취소),
// 채집·뒤지기 같은 일 = 누르고 있는 동안 진행(일마다 걸리는 시간이 다르고 단추 둘레가 차오른다, 손을 떼면 멈춤). 길들이기·내려가기는 누르는 순간이고 상황 단추에만 남는다.
const ACT=GD.FIGHT.act,ctxMode=c=>c?ACT.mode[c.l]||ACT.def:'';
let ctxHold=null;
function ctxDown(b,c,e){if(!c)return;const m=ctxMode(c);ctxHold=null;
  if(m==='down'){eatClick();c.fn();return}
  if(m==='hold'){c.fn();if(P.chan){P.chan.hold=b.id;ctxHold={b,m,c}}return}   // 이미 캔 자리면 interact가 알림만 남기고 끝
  ctxHold={b,m,c,t0:performance.now(),x:e?e.clientX:0,y:e?e.clientY:0};
  const mv=ev=>{if(ctxHold&&ctxHold.m==='tap'&&Math.hypot(ev.clientX-ctxHold.x,ev.clientY-ctxHold.y)>ACT.drag)ctxHold=null};b.addEventListener('pointermove',mv);setTimeout(()=>b.removeEventListener('pointermove',mv),ACT.tapMax*1000+200)}
function ctxUp(b,e){const h=ctxHold;if(!h||h.b!==b)return;ctxHold=null;
  if(h.m==='tap'){if(performance.now()-h.t0<=ACT.tapMax*1000&&(b.id!=='t_atk'||atkTalk)){eatClick();h.c.fn()}return}
  if(h.m==='hold'&&P.chan&&P.chan.hold===b.id){P.chan=null;log('손을 떼어 그만두었습니다.','info')}}
function talkOnAtk(){return !!(ctxNow&&ctxMode(ctxNow)!=='down'&&!forceAtk&&!atkAuto&&!(P.target&&P.target.hp>0)&&!foeOnMe()&&!G.duel&&!document.body.classList.contains('clash-on'))}
function atkTalkSet(on){const b=$('t_atk'),c=on?ctxNow:null,m=ctxMode(c);txt(qc(b,'.nm'),c&&c.npc?c.npc.n||'':'');b.classList.toggle('hold',m==='hold');b.dataset.ctx=c?c.l:'';if(b.dataset.lbl==null)txt(qc(b,'span'),c?c.l:'공격');
  if(on===atkTalk)return;atkTalk=on;b.classList.toggle('talk',on);document.body.classList.toggle('atk-talk',on);if(on)touchAtk=false}   // 상황 버튼은 프레임 수가 아니라 실제 시간 0.15초마다 고른다 (느린 기기에서 늦게 뜨던 것)
function touchHud(){
  if(P.mode!=='auto')P.mode='auto';
  for(const b of TBAR.querySelectorAll('.tbi'))b.classList.toggle('on',b.dataset.p==='train'?!!trnOpen:panel===b.dataset.p);
  txt(TCUR,`은자 ${P.silver}`);
  {const m=maxVit();sty(qc(TVIT,'i'),'width',clamp(m?P.vit/m:0,0,1)*100+'%');txt(qc(TVIT,'b'),`활력 ${P.vit} / ${m}`)}
  if(P.run)P.run=false;   // v329: 터치에는 질주 단추가 없다 (예전 저장에 켜진 채 남은 질주가 내공을 갉지 않게)
  if(touchAtk&&!paused&&!joy.on)touchTarget();
  else if(atkAuto&&!paused&&!joy.on)autoEngage();
  const a=art(),cd=(id,v)=>sty(qc($(id),'.cd'),'height',clamp(v,0,1)*100+'%');
  const u=$('t_ult');u.classList.toggle('off',!allLearned(a.id));txt(qc(u,'span'),allLearned(a.id)?a.ult.n.slice(0,4):'필살');cd('t_ult',P.ucd/8);
  $('t_leap').hidden=!P.gkcur;$('t_step').hidden=!P.bcur;
  $('t_leap').classList.toggle('off',P.qi<ggQi(ggNext()));cd('t_leap',P.leap&&ggNext()===1?1:0);
  {const b=bobOf();$('t_step').classList.toggle('off',P.qi<BG.qi[b.g]);txt(qc($('t_step'),'span'),b.n.length<=3?b.n:'보법');cd('t_step',0)}
  {const has=!!P.sg.name,on=has&&sgReady()&&inCombat();$('t_spec').hidden=!has;$('t_spec').classList.toggle('off',!on)}
  for(const[id,k]of[['ts_jh','점혈'],['ts_dk','독공']]){const b=$(id);b.hidden=!P.sp[k];if(P.sp[k]){b.classList.toggle('off',P.scd[k]>0||P.qi<SPEC[k].qi);cd(id,P.scd[k]/SPEC[k].cd)}}
  // 퀵슬롯: 금창약·소환단은 수량, 비도는 암기를 익혔을 때만 (수량·식는 시간)
  for(const[id,k]of[['ts_gc','금창약'],['ts_sh','소환단']]){const b=$(id);txt(qc(b,'em'),P.mats[k]||0);b.classList.toggle('off',!(P.mats[k]>0))}
  {const b=$('ts_bd');b.hidden=!P.sp.암기;if(P.sp.암기){txt(qc(b,'em'),P.mats.비도||0);b.classList.toggle('off',!(P.mats.비도>0)||P.scd.암기>0||P.qi<SPEC.암기.qi);cd('ts_bd',P.scd.암기/SPEC.암기.cd)}}
  $('t_atk').classList.toggle('on',!!(P.target&&P.target.hp>0));
  for(const id of['t_atk','t_ctx']){const b=$(id),on=!!(P.chan&&P.chan.hold===id);b.classList.toggle('chg',on);if(on)b.style.setProperty('--hp',clamp(P.chan.t/P.chan.dur,0,1).toFixed(3))}   // v331 누르고 있는 일의 진행 고리
  tfDraw();
  {const now=performance.now();if(now-ctxT>=150){ctxT=now;ctxNow=ctxPick();atkTalkSet(talkOnAtk());const c=$('t_ctx');c.hidden=!ctxNow||atkTalk;if(ctxNow)txt(qc(c,'span'),ctxNow.l);
    $('t_force').classList.toggle('on',forceAtk);
    const horse=P.ride||allies.some(a=>a.d&&a.d.ride&&a.hp>0&&dist(a,P)<3);$('t_ride').hidden=!horse;txt(qc($('t_ride'),'span'),P.ride?'하마':'승마');$('t_ride').classList.toggle('on',!!P.ride);
    const med=P.medit||(!inCombat()&&!P.ride&&!simCur().none&&(P.qi<P.maxQi||P.hp<P.maxHp||(typeof isMa==='function'&&isMa()&&P.mara>0)||(typeof acadCurK==='function'&&acadCurK()==='medit')));   /* v136: 무관 운기 과제 중이면 내공이 가득해도 보인다 */   /* v130 (사용자): 마성이 쌓여 있어도 운기 단추를 보인다 (운기조식이 마성을 내린다) */$('t_med').hidden=simCur().none&&!P.medit;$('t_med').classList.toggle('off',!med);$('t_med').classList.toggle('on',!!P.medit)   /* v330: 운기는 늘 보이고(심법이 없을 때만 숨김) 지금 쓸 일이 없으면 흐리게 (동훈님 2026-12-19 "운기버튼은 자주써") */}}
}
// v202 공격 방식 (사용자 2026-10-29): '단추'는 공격 단추를 누를 때만, '자동'은 조이스틱을 놓고 멈춰 서면 가까운 적을 알아서 친다 (아처 식).
// 자동일 때 공격 단추는 숨기고 그 자리에 필살을 둔다. 걷는 동안은 조이스틱이 P.target을 지우므로 언제든 빠져나갈 수 있다.
function setAtkMode(a){atkAuto=!!a;touchAtk=false;document.body.classList.toggle('atkauto',atkAuto)}
function autoEngage(){
  if(P.target&&P.target.hp>0)return;
  if(P.medit||P.chan||P.leap||P.ride||P.path&&P.path.length||P.goal||P.talk||panel)return;
  const e=nearest(6,P,reachable);if(e){P.target=e;P.repath=0}}
{let m=null;try{m=STORE.get('ganghoyunhoe-atk')}catch(e){}setAtkMode(m==='auto')}
function pMenu(){
  const M=(a,l,s)=>`<button type="button" class="btn mbtn" data-act="${a}"><b>${l}</b><small>${s}</small></button>`;
  // 창 목록만 (사용자 요청 2026-10-13: 중복 빼고, 질주·말·운기 같은 동작은 HUD 빠른 버튼으로). 설정은 아래 한 줄.
  // v205: 터치 화면은 모든 창이 두 쪽짜리 탭바에 있으므로 여기는 설정만 (개발용 PC 조작에서는 예전 목록 그대로)
  // v201: 인물·무공·행낭·임무(v204 수련도)는 아래 탭바에 있으므로 더보기에서는 뺀다 (개발용 PC 조작에서는 그대로)
  const tab=!DEV;
  return `${tab?'':`<div class="mgrid">${tab?'':M('open:char','인물','능력치 · 문파 · 업보')+M('open:arts','무공','무공 · 초식 · 심법')+M('open:bag','행낭','장비 · 비급 읽기')}
    ${M('open:ally','동료','짐승 · 제자 · 가족')}${M('open:life','생활','직업 · 제작 · 농사')}${tab?'':M('open:quest','임무','맡은 임무 상세')}
    ${M('open:story','정세','천하대전 · 사건')}${M('open:hist','강호사','지난 생들')}${M('open:world','천하 지도','성과 문파 본산')}${M('trainwin','수련','기본기 · 내공 심법')}</div>`}
    <h4 class="mh">설정 <small>30초마다 저절로 기록된다</small></h4><div class="mset">${B('save','기록')}${B('open:help','조작법')}${DEV?B('ctl:k','PC 조작으로'):''}${B('quit','종료',{pri:quitAsk})}</div><h4 class="mh">조작 · 소리 · 화면</h4><div class="sndrow" id="atkrow">${B('atkm:btn','공격 단추',{pri:!atkAuto})}${B('atkm:auto','멈추면 자동 공격',{pri:atkAuto})}</div>${quitCard()}`;
}
// v200 모바일 전용 (사용자 2026-10-28, 세로 고정): 늘 터치 조작. 키보드·PC 하단 HUD는 개발용(?dev)으로만 남는다.
// 자동 테스트(navigator.webdriver)는 ?touch가 없으면 예전처럼 PC 조작으로 돈다.
const DEV=/[?#&]dev\b/.test(location.href)||(!!navigator.webdriver&&!/[?#&]touch/.test(location.href));
document.body.classList.toggle('mob',!DEV);
if(!DEV)TITLES.menu='설정';
if(DEV){const m=$('tmenu');m.dataset.pg='all';m.querySelector('i').textContent='⋯';m.querySelector('span').textContent='더보기'}
let pref=null;try{pref=STORE.get('ganghoyunhoe-ctl')}catch(e){}
setTouch(DEV?(pref?pref==='t':/[?#&]touch/.test(location.href)||matchMedia('(pointer:coarse)').matches):true);
// v204 임무 줄 접기 (사용자 2026-10-29): 오른쪽 끝 ◂를 누르거나 임무 줄을 오른쪽에서 왼쪽으로 밀면 왼쪽 가장자리로 접히고, 남은 '任 ▸' 손잡이로 다시 편다
{const q=$('qtrack'),b=document.createElement('button');b.type='button';b.id='qfold';b.className='qfold';$('lcol').appendChild(b);
  const set=on=>{document.body.classList.toggle('qfolded',on);b.innerHTML=on?'<i>任</i>▸':'◂';b.setAttribute('aria-label',on?'임무 펼치기':'임무 접기');b.setAttribute('aria-expanded',!on)};
  const save=on=>{set(on);try{STORE.set('ganghoyunhoe-qfold',on?'1':'0',1)}catch(e){}};
  let o=false;try{o=STORE.get('ganghoyunhoe-qfold')==='1'}catch(e){}set(o);
  b.addEventListener('click',e=>{e.stopPropagation();save(!document.body.classList.contains('qfolded'))});
  let sx=null,sy=0;
  q.addEventListener('pointerdown',e=>{if(TOUCH){sx=e.clientX;sy=e.clientY}});
  q.addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;
    if(dx<-40&&Math.abs(dx)>Math.abs(dy)*1.5){save(true);q.dataset.swiped='1';setTimeout(()=>delete q.dataset.swiped,350)}});
  q.addEventListener('click',e=>{if(q.dataset.swiped){e.stopImmediatePropagation();e.preventDefault()}},true)}
// 상태 상자: 평소엔 이름·생명·내공만, ▾를 누르면 숙련·활력·은자까지 펼친다 (상자 다른 곳을 누르면 그대로 인물 창)
{const b=document.createElement('button');b.type='button';b.id='pexp';b.className='pexp';b.setAttribute('aria-label','상태 펼치기');b.textContent='▾';statusEl.appendChild(b);
  const set=on=>{statusEl.classList.toggle('open',on);b.textContent=on?'▴':'▾';b.setAttribute('aria-expanded',on);logTop()};
  let o=false;try{o=STORE.get('ganghoyunhoe-pexp')==='1'}catch(e){}set(o);
  b.addEventListener('click',e=>{e.stopPropagation();const on=!statusEl.classList.contains('open');set(on);try{STORE.set('ganghoyunhoe-pexp',on?'1':'0',1)}catch(err){}})}
// 휴대폰을 가로로 돌리면 세로로 돌려 달라는 막을 띄우고 멈춘다 (토스·설치판은 세로로 잠겨 있다). 화면 크기가 아니라 기기 방향을 본다: 글자판이 올라와 화면이 낮아져도 뜨지 않게
const ROT=document.createElement('div');ROT.id='rot';ROT.hidden=true;ROT.innerHTML='<div><b>⟳</b><p>휴대폰을 세로로 세워 주세요</p><small>강호윤회록은 세로 화면 전용입니다</small></div>';document.body.appendChild(ROT);
let rotPaused=false;
function rotCheck(){if(DEV)return;const t=screen.orientation&&screen.orientation.type,land=t?t.startsWith('landscape'):innerWidth>innerHeight&&!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName));
  const on=land&&matchMedia('(pointer:coarse)').matches;ROT.hidden=!on;
  if(on&&typeof playing!=='undefined'&&playing&&!paused){paused=true;rotPaused=true}
  else if(!on&&rotPaused){rotPaused=false;if($('win').hidden&&!(typeof trnOpen!=='undefined'&&trnOpen))paused=false}}
addEventListener('resize',rotCheck);if(screen.orientation)screen.orientation.addEventListener('change',rotCheck);rotCheck();
// 창: 아래에서 올라오는 시트. 머리줄을 위로 끌면 상세로 펼치고, 아래로 끌면 요약으로 접거나 닫는다 (g_sheet.js sheetDrag)
{let y0=null;const h=document.querySelector('#win .whead');
  h.addEventListener('pointerdown',e=>{if(TOUCH&&!e.target.closest('button'))y0=e.clientY});
  h.addEventListener('pointerup',e=>{if(y0!=null){const d=e.clientY-y0;if(typeof sheetDrag==='function')sheetDrag(d);else if(d>60)closePanels()}y0=null});h.addEventListener('pointercancel',()=>{y0=null})}
// 뒤로 가기(안드로이드·토스): 열린 것부터 닫는다. 닫은 게 있으면 true
function gameBack(){if(typeof IPSEL!=='undefined'&&IPSEL&&$('ipop')&&!$('ipop').hidden){ipClose();return true}
  if(typeof qsOpen==='function'&&$('qsr')&&!$('qsr').hidden){qsOpen(false);return true}
  if(typeof trnOpen!=='undefined'&&trnOpen){closeTrain();return true}
  if(!$('win').hidden){closePanels();return true}
  return false}
// 컴퓨터에서 시험하기 (동훈님 2026-12-28 "컴퓨터에서도 테스트 가능하게 바인드"): 휴대폰 화면 그대로 두고, 키보드가 터치 단추를 대신 누른다.
// 단추에 pointerdown/pointerup을 보내므로 누르고 있기(채집)·톡(대화)·쿨타임 표시가 손가락과 똑같다. 키 이름은 e.code라 한글 입력 상태여도 된다.
// 마우스는 원래대로: 땅·사람·적 클릭 = 톡, 왼쪽 아래를 끌면 조이스틱, 짐승 오른쪽 클릭 = 길들이기. 개발용 PC 조작(?dev)은 g_screens.js 옛 키 그대로
var KMV={};   // 누르고 있는 이동 키 (g_life.js updateP가 읽는다)
const KB_MOVE={KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'};
const KB_BTN={Space:'t_atk',KeyQ:'t_step',ShiftLeft:'t_step',ShiftRight:'t_step',KeyE:'t_leap',KeyR:'t_ult',KeyV:'t_spec',KeyX:'t_med',KeyT:'t_force',KeyM:'t_ride',
  Digit5:'ts_gc',Digit6:'ts_sh',Digit7:'ts_bd',Digit8:'ts_jh',Digit9:'ts_dk'};
const KB_FORM={Digit1:'u',Digit2:'l',Digit3:'d',Digit4:'r'};
const KB_TAB={KeyK:'char',KeyB:'arts',KeyI:'bag',KeyP:'ally',KeyL:'life',KeyN:'story',KeyH:'hist',KeyG:'world'};   // J 임무·U 수련은 g_quest.js·g_train.js가 받는다
let kbDown={};   // e.code → 누른 단추 id (떼면 pointerup)
function kbPress(id,on){const b=$(id);if(!b)return;const o={bubbles:true,cancelable:true,pointerId:91,pointerType:'mouse',button:0,clientX:0,clientY:0};
  b.dispatchEvent(new PointerEvent(on?'pointerdown':'pointerup',o))}
// 처리했으면 true (g_screens.js 키 처리가 여기서 멈춘다)
function kbMob(e){if(DEV)return false;const c=e.code;
  if(c in KB_MOVE){KMV[c]=1;e.preventDefault();return true}
  if(c==='Escape'){gameBack();return true}   // 설정 창은 O
  if(!playing)return false;
  if(c==='Tab'){e.preventDefault();tbSet(tbPage?0:1);return true}
  if(c in KB_TAB||c==='KeyO'){if(!e.repeat){const p=KB_TAB[c]||'menu';const b=$(p==='menu'?'tmenu':'tb_'+p);if(b){tbSet(+b.dataset.pg);b.click()}}return true}
  if(c==='Space'||c in KB_BTN||c in KB_FORM||c==='KeyF')e.preventDefault();
  if(e.repeat||paused||typeof fClash!=='undefined'&&fClash)return c in KB_BTN||c in KB_FORM||c==='KeyF';
  if(c in KB_FORM){tfFire(KB_FORM[c]);return true}
  let id=KB_BTN[c];
  if(c==='KeyF'){const x=$('t_ctx');id=x&&x.offsetParent&&!x.hidden?'t_ctx':atkTalk?'t_atk':null;if(!id){useNearest();return true}}
  if(!id)return false;
  {const a=/** @type {any} */(document.activeElement);if(a&&a.blur)a.blur()}   // 마우스로 누른 단추에 초점이 남아 Space가 그 단추를 또 누르지 않게
  kbDown[c]=id;kbPress(id,true);return true}
function kbUp(e){delete KMV[e.code];const id=kbDown[e.code];if(id){delete kbDown[e.code];kbPress(id,false)}}
function kbAll(){KMV={};for(const c in kbDown)kbPress(kbDown[c],false);kbDown={}}
addEventListener('keyup',kbUp);addEventListener('blur',kbAll);
// 마우스가 있는 화면이면 단추·탭에 키 이름을 작게 단다
{const K={t_atk:'Space',t_step:'Q',t_leap:'E',t_ult:'R',t_spec:'V',t_med:'X',t_force:'T',t_ride:'M',t_ctx:'F',ts_gc:'5',ts_sh:'6',ts_bd:'7',ts_jh:'8',ts_dk:'9',
    tb_char:'K',tb_arts:'B',tb_bag:'I',tb_quest:'J',tb_train:'U',tb_ally:'P',tb_life:'L',tb_story:'N',tb_hist:'H',tb_world:'G',tmenu:'O'};
  for(const id in K){const b=$(id);if(b)b.dataset.k=K[id]}
  const kbd=()=>document.body.classList.toggle('kbd',!DEV&&matchMedia('(pointer:fine)').matches);kbd();
  addEventListener('keydown',e=>{if(!DEV&&e.code in KB_MOVE)document.body.classList.add('kbd')},{passive:true});}
