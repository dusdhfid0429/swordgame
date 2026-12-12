// ================= 맵을 옮겨도 남는 몹: 뒤쫓기(follow)와 머물기(stay) (v243, 동훈님 2026-11-10) =================
// 동훈님: "최후의 결사대가 날 추격하던중 맵을 이동하면 사라져. 따라오거나 맵이동 후 다시 복귀시 유지되어야하는 몹을 설정할수 있을까?"
// 예전에는 맵을 옮기면(enterRegion) 그 맵의 몹을 모두 버렸다. 이제 몹마다 맵을 떠날 때의 행동을 정한다 (data/pursue.json PURSUE).
// - follow: 나를 쫓던(aggro·angry) 몹이 PURSUE.follow.range칸 안에 있으면 출입구를 따라 넘어온다. delay초 뒤 내가 들어온 출입구 곁에 나타난다.
//   멀리 떨어져 따돌렸거나, 가는 곳이 중립지대거나, 출입구가 아닌 길(흑혈옥 압송·입마곡 등 regionJump)로 옮기면 그 맵에 남는다(stay와 같다).
// - stay: 그 맵에 생명·자리·상태를 지닌 채 남는다. 기억하는 맵(아래 맵 기록장, LEDGER.forget초 안)에 다시 오면 그대로 있다.
//   기억하는 맵: 처음(2026-11-10)엔 바로 전 맵과 기연동굴만, 2026-12-12부터 최근 8곳 + 기연동굴(stay.all 접두어 gyc_) — 맵 기록장.
//   기연동굴은 stay 표지가 없는 몹(수호자 등)까지 모두 그대로 남긴다 (쓰러뜨린 수호자는 다시 나오지 않는다).
//   stay·follow 몹은 저장 파일에 넣지 않는다(불러오면 다시 세워진다). 보통 출몰 몹은 맵 기록장(G.led)으로 저장된다.
// 정하는 차례: 몹의 e.pursue → 몹 데이터 d.pursue → PURSUE.kinds[몹 종류] → PURSUE.tags[표지]. 표지: last 최후의 결사대, hunt 추살조,
//   arrest 마교 연행조, remn 멸문 문파 잔당(최후의 전인 포함), boss 지역 두목. 아무것도 없으면 그 맵의 보통 출몰 몹으로 맵 기록장이 맡는다.
// 테스트 tests/t160_pursue.js
const PURSUE=GD.PURSUE||{tags:{},kinds:{},follow:{range:14,max:8,delay:1.2,spread:2.5},stay:{all:['gyc_']}};
const pursueAllMap=id=>(PURSUE.stay.all||[]).some(p=>String(id||'').startsWith(p));   // 모든 몹을 남기는 맵 (기연동굴)
const pursueTag=e=>e.last?'last':e.hunt?'hunt':e.arrest?'arrest':e.remn?'remn':e.d&&e.d.boss?'boss':null;
function pursueMode(e){if(!e)return null;if(e.pursue)return e.pursue;if(e.d&&e.d.pursue)return e.d.pursue;
  const k=PURSUE.kinds&&PURSUE.kinds[e.kind];if(k)return k;const t=pursueTag(e);return t&&PURSUE.tags[t]||null}
let PURSUE_GATE=null;            // 출입구로 옮기는 중이면 그 출입구 (travel 훅이 적고 enterRegion이 쓴다)
const PURSUE_KEEP={};            // 맵 id → {at, list:[몹]} 남겨 둔 몹
let PURSUE_FROM=null;            // 방금 떠난 맵
let PURSUE_Q=[];                 // 뒤따라 넘어오는 중인 몹 {e, reg, from, at}
const pursueAlive=e=>e&&e.hp>0&&!e.dead;
// 출입구 g로 갈 때 e가 따라오나
function pursueFollows(e,g){if(pursueMode(e)!=='follow'||!pursueAlive(e)||!P)return false;const to=g&&REGIONS[g.to];if(to&&to.neutral)return false;
  if(e.duel||e.d&&e.d.villager)return false;return !!(e.aggro||e.angry||e.tgt===P)&&dist(e,P)<=PURSUE.follow.range}
// 다른 맵에 남겨 둔 몹과 넘어오는 중인 몹까지 (같은 무리가 다 쓰러졌는지 셀 때)
function pursueAll(){const a=PURSUE_Q.map(q=>q.e);for(const k in PURSUE_KEEP)a.push(...PURSUE_KEEP[k].list);return a.filter(pursueAlive)}
hook('travel',c=>{PURSUE_GATE=c.g});
// 남겨 둔 몹이 다시 나와도 되나 (잔당은 숨은 곳이 바뀌었으면 거기 없다, 결사대·잔당은 그 문파가 아직 있어야)
function pursueValid(e,reg){if(!pursueAlive(e))return false;
  if(e.remn){const r=G.remn&&G.remn[e.remn];if(!r||r.reg!==reg||!(r.left>0))return false}
  if(e.last&&G.gone&&G.gone[e.last])return false;return true}
// ---- 맵 기록장 (동훈님 2026-12-11: "맵에 몹정보를 다른맵으로 이동하더라도 유지", 12-12 '최근 8개 맵 + 기연동굴') ----
// 화면 밖 맵의 몹을 움직이게 두면 폰에서 프레임이 넘치고(맵 1,347곳 약 9,200마리, 마리당 약 14µs) 통째 저장은 8MB라 기각.
// 대신 떠날 때 그 맵의 몹을 멈춰 두고(살아 있는 몹 그대로 + 저장용 짧은 기록 [종류,x,y,생명 비율]), 돌아오면 비운 시간만큼 계산한다:
//  - 남은 몹은 그 자리에, 다친 몹은 LEDGER.heal초에 다 차도록 회복
//  - 그때 비어 있던 자리(쓰러뜨린 몫, debt)는 바로 채우지 않는다. 비운 시간 동안 regen초마다 한 자리씩 풀려 돌아오자마자 gap초 간격으로,
//    남은 자리는 머무는 동안 regen초마다 하나씩 '출입구로 걸어 들어온다' (문파 무인은 원래대로 충원조가 출입구로 온다)
//  - LEDGER.forget초 넘게 비운 맵은 기록을 버리고 예전처럼 새로 채운다
// 기억하는 맵: 지금 맵 말고 가장 최근 LEDGER.maps(8)곳 + 기연동굴. 시계 G.led.t는 놀이 시간(초)이고 저장 파일에 들어간다.
// 기록장이 다루는 몹은 그 맵의 출몰 몹(REGION().spawns·bosses 종류)뿐. 고정 몹(fixed)·결사대·잔당 등은 원래 규칙(위 follow/stay)대로.
const LEDGER=Object.assign({maps:8,forget:900,heal:120,gap:2.5,regen:{_:40},quiet:3},PURSUE.ledger||{});
function ledG(){if(!G.led||typeof G.led!=='object')G.led={t:0,order:[],maps:{}};const L=G.led;L.order=L.order||[];L.maps=L.maps||{};L.t=+L.t||0;return L}
const ledNow=()=>ledG().t;
const ledMapOk=id=>{const R=REGIONS[id];return !!R&&!R.neutral&&!pursueAllMap(id)};
function ledRegen(id){const r=LEDGER.regen||{};let best='_',bl=0;for(const k in r)if(k!=='_'&&String(id).startsWith(k)&&k.length>bl){best=k;bl=k.length}return r[best]||40}
function ledKinds(R){const s=new Map();for(const x of R.spawns||SPAWNS)s.set(x[0],x);for(const x of R.bosses||[])if(!s.has(x[0]))s.set(x[0],null);return s}
const ledFac=k=>{try{return typeof FAC_KIND!=='undefined'&&Object.values(FAC_KIND).some(a=>a.includes(k))}catch(e){return false}};
// 기록장이 맡는 몹인가 (출몰 몹, 특별한 표지 없음)
function ledMob(e,kinds){return pursueAlive(e)&&!e.ally&&!e.fixed&&!e.duel&&!e.master&&!e.tomb&&!e.tombGuard&&!pursueMode(e)&&!pursueTag(e)&&kinds.has(e.kind)}
function ledCap(R,k,cap0){let c=cap0;try{if(typeof facCap==='function')c=facCap(k,cap0)}catch(e){}if(ledFac(k)&&typeof POP!=='undefined'&&POP.initFill)c=Math.max(1,Math.round(c*POP.initFill));return c}
// 떠날 때: 짧은 기록과 비어 있던 자리
function ledWrite(id,list){const L=ledG(),R=REGIONS[id];if(!R)return;const kinds=ledKinds(R),debt={};
  const cap={};for(const x of R.spawns||SPAWNS){const[k,cap0]=x;if(k!=='양민')cap[k]=Math.max(cap[k]||0,ledCap(R,k,cap0))}   // 같은 종류가 여러 줄이면 spawnTick처럼 가장 큰 수
  for(const k in cap){const d=cap[k]-list.filter(e=>e.kind===k).length;if(d>0)debt[k]=d}
  L.maps[id]={at:L.t,debt,list:list.filter(e=>kinds.has(e.kind)).map(e=>[e.kind,Math.round(e.x*10)/10,Math.round(e.y*10)/10,Math.round(clamp(e.hp/Math.max(1,e.maxHp),0,1)*100)/100])};
  L.order=[id,...L.order.filter(q=>q!==id)];for(const q of L.order.slice(LEDGER.maps))delete L.maps[q];L.order=L.order.slice(0,LEDGER.maps)}
hook('tick',dt=>{if(P&&!P.traveling&&dt>0)ledG().t+=dt});
hook('leaveRegion',c=>{const g=PURSUE_GATE;PURSUE_GATE=null;if(!P||!c.from)return;
  const now=ledNow(),fol=[],keep=[],R=REGIONS[c.from],kinds=R?ledKinds(R):new Map(),led=ledMapOk(c.from)&&c.to!==c.from;   // 같은 맵으로 다시 들어가면(regionJump) 예전처럼 새로 채운다
  // 넘어오는 중이던 몹: 출입구로 다시 옮기면 또 따라오고, 아니면 버린다
  for(const q of PURSUE_Q)if(g&&pursueAlive(q.e)&&!(REGIONS[g.to]&&REGIONS[g.to].neutral))fol.push(q.e);PURSUE_Q=[];
  for(const e of mobs){if(!pursueAlive(e)||e.ally)continue;const m=pursueMode(e);if(!m)continue;
    if(m==='follow'&&g&&fol.length<PURSUE.follow.max&&pursueFollows(e,g))fol.push(e);else keep.push(e)}
  if(pursueAllMap(c.from))for(const e of mobs)if(pursueAlive(e)&&!e.ally&&!fol.includes(e)&&!keep.includes(e)&&!(e.d&&e.d.villager))keep.push(e);
  const plain=led?mobs.filter(e=>!fol.includes(e)&&!keep.includes(e)&&ledMob(e,kinds)):[];
  PURSUE_FROM=c.from;
  for(const e of keep){e.kept=1;e.path=null;e.goal=null;e.tgt=null}
  for(const e of plain){e.path=null;e.goal=null;e.tgt=null;e.aggro=false;e.angry=0}
  if(keep.length||plain.length||pursueAllMap(c.from))PURSUE_KEEP[c.from]={at:now,list:[...keep,...plain]};else delete PURSUE_KEEP[c.from];
  if(led)ledWrite(c.from,plain);
  for(const e of fol){e.kept=0;PURSUE_Q.push({e,from:c.from,reg:g.to,at:time+PURSUE.follow.delay})}
  if(fol.length)c.pursued=fol.length});
// 돌아왔을 때: 몹을 되살리고, 비어 있던 자리를 언제 출입구로 들일지 정한다
function ledRestore(id){const R=REGIONS[id];if(!R)return;R._led=null;const L=ledG(),rec=L.maps[id],k=PURSUE_KEEP[id];
  L.order=L.order.filter(q=>q!==id);delete L.maps[id];
  // 지금 맵과 기억 목록(최근 maps곳)·기연동굴 말고는 잊는다
  for(const q in PURSUE_KEEP)if(q!==id&&!L.order.includes(q)&&!pursueAllMap(q))delete PURSUE_KEEP[q];
  if(k)delete PURSUE_KEEP[id];
  const gone=x=>!x||L.t-x.at>LEDGER.forget;
  if(k&&!gone(k)){
    // 기연동굴은 맵을 열며 새로 세운 몹(수호자)을 버리고 남겨 둔 몹으로 바꾼다
    if(pursueAllMap(id))mobs=mobs.filter(m=>m.ally);
    const el=L.t-k.at;
    for(const e of k.list)if(pursueValid(e,id)&&!mobs.includes(e)){const st=!!(pursueMode(e)||pursueAllMap(id));e.kept=st?1:0;e.path=null;e.goal=null;e.tgt=null;
      if(!st&&e.hp<e.maxHp)e.hp=Math.min(e.maxHp,e.hp+e.maxHp*el/Math.max(1,LEDGER.heal));mobs.push(e)}}
  else if(rec&&!gone(rec)){   // 불러온 뒤라 살아 있는 몹이 없으면 짧은 기록으로 다시 세운다
    const kinds=ledKinds(R),el=L.t-rec.at;
    for(const[kd,x,y,hr]of rec.list||[]){if(!kinds.has(kd))continue;const sp=kinds.get(kd);let e=null;
      try{e=sp&&sp[3]?sp[3](x,y):MOBS[kd]?mkMob(kd,x,y):null}catch(err){e=null}if(!e)continue;
      e.hp=Math.max(1,Math.round(e.maxHp*Math.min(1,(+hr||1)+el/Math.max(1,LEDGER.heal))));mobs.push(e)}}
  if(!rec||gone(rec))return;
  const hold={};let left=0;for(const q in rec.debt||{}){const n=rec.debt[q]|0;if(n>0){hold[q]=n;left+=n}}
  if(!left)return;
  const rg=ledRegen(id),fast=Math.min(left,Math.floor((L.t-rec.at)/rg));
  R._led={hold,walk:{},left,fast,rg,next:time+(fast?LEDGER.gap:rg)};
  if(left>=LEDGER.quiet&&fast<left/2)R._ledQuiet=1}
let LED_IN=false;   // enterRegion 안에서 맵을 여는 중 (되살리기는 enteredRegion에서)
hook('leaveRegion',()=>{LED_IN=true});
hook('regionLoaded',id=>{const R=REGIONS[id];if(R){R._led=null;R._ledQuiet=0}if(!LED_IN&&P&&ledMapOk(id))ledRestore(id)});   // 불러오기·처음 열기
hook('enteredRegion',id=>{LED_IN=false;
  for(const q of PURSUE_Q)q.reg=id;   // 출입구 훅(g_split)이 맵 id를 바꿨을 수 있다
  ledRestore(id);const R=REGION();
  if(R&&R._ledQuiet){R._ledQuiet=0;const f=()=>{if(REGION()===R)log('지난번에 휩쓸고 간 뒤라 아직 조용하다. 시간이 지나면 출입구로 하나둘 다시 몰려든다.','info')};if(typeof loadAfter==='function')loadAfter(f);else f()}});
// 스폰 자리 수: 아직 풀리지 않은 자리는 차 있는 것으로 센다 (spawnTick, g_core.js)
function ledHold(k){const L=REGION()&&REGION()._led;return L&&L.hold[k]||0}
// 풀린 자리로 새로 선 몹은 가까운 출입구에서 걸어 들어온다
function ledWalk(e,k){const R=REGION(),L=R&&R._led;if(!L||!(L.walk[k]>0)||!P)return;L.walk[k]--;
  const gs=(R.gates||[]).filter(g=>g.to&&!g.door&&g.gyc==null);if(!gs.length)return;
  const far=gs.filter(g=>Math.hypot(g.x-P.x,g.y-P.y)>=6),pool=far.length?far:gs;let g=pool[0],bd=1e9;
  for(const q of pool){const d=Math.hypot(q.x-e.x,q.y-e.y);if(d<bd){bd=d;g=q}}
  let gx=g.x,gy=g.y;for(let t=0;t<10&&!walkAt(gx,gy);t++){gx=g.x+(Math.random()*2-1);gy=g.y+(Math.random()*2-1)}if(!walkAt(gx,gy))return;
  const s={x:e.x,y:e.y};e.x=gx;e.y=gy;e.home=s;e.goal={x:s.x,y:s.y};e.rein=1;e.ledIn=1}
hook('tick',()=>{const R=REGION(),L=R&&R._led;if(!L||!(L.left>0)||time<L.next||!P||P.traveling)return;
  let k=null;for(const q in L.hold)if(L.hold[q]>0&&(!k||L.hold[q]>L.hold[k]))k=q;if(!k){L.left=0;return}
  L.hold[k]--;L.left--;if(!ledFac(k))L.walk[k]=(L.walk[k]||0)+1;
  L.next=time+(L.fast>0?(L.fast--,LEDGER.gap):L.rg);if(!L.left)L.hold={}});
// 뒤쫓는 몹이 내가 들어온 출입구(지난 맵으로 가는 문) 곁에 나타난다
function pursueSpot(from){let g0=null,bd=1e9;for(const g of(REGION()&&REGION().gates)||[]){if(g.to!==from&&!String(g.to).startsWith(from))continue;const d=Math.hypot(g.x-P.x,g.y-P.y);if(d<bd){bd=d;g0=g}}
  const c=g0&&bd<8?g0:P,s=PURSUE.follow.spread;
  for(let t=0;t<40;t++){const a=Math.random()*6.28,d=1+Math.random()*s,x=c.x+Math.cos(a)*d,y=c.y+Math.sin(a)*d;if(x>1&&y>1&&x<N-1&&y<NH-1&&walkAt(x,y)&&Math.hypot(x-P.x,y-P.y)>1)return{x,y}}
  return{x:P.x,y:P.y}}
hook('tick',()=>{if(!PURSUE_Q.length||!P||P.traveling)return;const due=PURSUE_Q.filter(q=>q.at<=time&&q.reg===REG);if(!due.length)return;
  PURSUE_Q=PURSUE_Q.filter(q=>!due.includes(q));let n=0,lead=null;
  for(const q of due){const e=q.e;if(!pursueAlive(e)||mobs.includes(e))continue;const p=pursueSpot(q.from);
    e.x=p.x;e.y=p.y;e.home={x:p.x,y:p.y};e.post&&(e.post={x:p.x,y:p.y});e.path=null;e.goal=null;e.tgt=null;e.aggro=true;e.angry=e.angry||1;e.flee=0;e.kept=0;e.lost=0;e.giveUp=0;
    e.z=0;mobs.push(e);fx.push({t:'puff',x:p.x,y:p.y,life:.5});n++;lead=lead||e}
  if(n){addText(lead.x,lead.y-1,'뒤쫓아 왔다!','#ff7a5a');log(`${lead.name||lead.kind}${n>1?` 등 ${n}명`:''}이(가) 출입구를 지나 뒤쫓아 왔다!`,'dmg')}});
// 처음부터 다시·윤회·불러오기로 판이 바뀌면 남겨 둔 몹을 잊는다
function pursueClear(){PURSUE_Q=[];PURSUE_GATE=null;LED_IN=false;for(const k in PURSUE_KEEP)delete PURSUE_KEEP[k]}
// 맵 기록장은 저장 파일(G.led)에 남는다: 불러오기는 살아 있는 몹만 잊고, 새 생·죽음은 기록장도 지운다
function ledClear(){if(G)G.led=null}
hook('gLoaded',pursueClear);hook('died',()=>{pursueClear();ledClear()});
