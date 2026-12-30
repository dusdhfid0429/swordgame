// ================= 무관마다 다른 규칙과 과제: 청운무관(정파) / 패천관(사파) =================
// 동훈님 2026-12-30 "패천관이랑 청운무관에서 진행되는 퀘스트도 완전 같아. 기본기능일 익히기 위함이긴 한데.. 세력의 특징이 적용되어야되"
// - 정파 = 절제와 돕기. 대련은 닿으면 멈춘다(생명 1/4) · 진 상대에게 금창약 · 운기하는 동기의 호법 · 잡혀간 약초꾼 데려오기.
// - 사파 = 서열과 이권. 대련은 쓰러질 때까지, 진 쪽이 판돈 · 서열전 · 장경각 비망록 훔치기 · 상인 통행세. 이길 때마다 패천관 서열이 오른다.
// 과제 표와 글은 data/academy.json ACAD_SIDE, 수치는 ACAD_TASK. 과제 판정(GOAL)·표시(acadMarks)·창은 g_academy.js가 여기 함수를 부른다. 시험: tests/t260_acadside.js
const ACTASK=GD.ACAD_TASK;
const acS=()=>ACAD_SIDE[P.side]||ACAD_SIDE['정'];
const acK=k=>acadOn()&&acadCurK()===k;

// ---- 대련 규칙: 닿으면 멈춤 / 판돈·서열 ----
const acStake=kind=>{const s=acS().stake;return s&&s[kind]||0};
const acRule=kind=>`<p class="note dim">${acS().rule}${acStake(kind)?` 판돈 은자 ${acStake(kind)}`:''}</p>`;
// 패천관 서열: 이긴 판에서 셈한다 (따로 저장하지 않는다)
function acRank(){const r=acS().ranks,c=P.acad.c;if(!r)return 0;
  return Math.max(1,r.start-(c.mateWin?r.mate:0)-(c.spar_rank?r.rank:0)-(c.spar_inst?r.inst:0)-(c.finalWin||0)*r.final)}
const acRankTag=()=>acS().ranks?`서열 ${acRank()}위 · `:'';
const acRankOk=()=>P.acad.stage===0&&acK('rank');
function acRankFoe(){const t=ACTASK.rank,k=Math.pow(t.ease,P.acad.c.rankLost||0);return{n:acadOf(P.side).mates[t.i][0],...acadSparStat({lv:t.lv,kh:t.kh*k,ka:t.ka*k}),cls:'권'}}
// 정파: 먼저 생명이 1/4로 떨어진 쪽이 진다
hook('tick',()=>{if(!G.acadDuel||!P||!P.acad||!acS().touch)return;const e=mobs.find(m=>m.acadSpar&&m.duel);if(!e||e.hp<=0||P.hp<=0)return;
  const t=acS().touch,win=e.hp<=e.maxHp*t;if(!win&&P.hp>P.maxHp*t)return;
  addText(win?e.x:P.x,(win?e.y:P.y)-.6,'거기까지','#cfe3ff');log(win?`${e.name}이(가) 칼을 거두고 포권한다. "졌소."`:'칼끝이 몸에 닿았다. 포권하고 물러난다.','info');acadDuelEnd(win,e)});
// 판돈: 가진 만큼만 잃는다
function acDuelDone(kind,win){const v=acStake(kind),c=P.acad.c;if(kind==='mate'&&win)c.mateWin=1;if(!v)return;
  if(win){P.silver+=v;log(`판돈 은자 ${v}을(를) 땄습니다.`,'xp')}else{const n=Math.min(P.silver,v);P.silver-=n;log(`판돈 은자 ${n}을(를) 잃었습니다.`,'dmg')}}

// ---- 동기 창 ----
function acMateHtml(i){const row=(t,b)=>`<div class="row2"><span class="note">"${t}"</span>${b}</div>`;
  if(i===ACAD_SPAR.mate.i&&acK('aid'))return row('아야야… 괜찮아, 조금 부었을 뿐이야.',B('acaid',(P.mats.금창약||0)>0?'금창약을 건넨다':'교두에게 약을 얻어 건넨다',{pri:1}));
  if(i===0&&acK('hob'))return acHob?'<p class="note">운기 중이다. 들개를 막자.</p>':row('운기에 들 테니 등을 맡아 줄래? 들개가 자꾸 와.',B('achob','호법을 선다',{pri:1}));
  if(i===0&&acRankOk())return row('밑바닥이 어딜 쳐다봐? 은자나 걸어.',B('acspar:rank','서열을 건다',{pri:1}))+acRule('rank');
  if(i===1&&acK('steal'))return acSteal?'<p class="note">"쉿. 음양객이 등을 돌릴 때 가."</p>':row('음양객 비망록, 비싸게 팔려. 붉은 시선만 피하면 돼.',B('acsteal','장경각을 턴다',{pri:1}));
  return''}
function acAid(){if(!acK('aid'))return;if((P.mats.금창약||0)>0)P.mats.금창약--;P.acad.c.aid=1;P.good+=2;const n=REGION().npcs.find(n=>n.id==='ac_m'+ACAD_SPAR.mate.i);
  if(n)fx.push({t:'puff',x:n.x,y:n.y,life:.5});closePanels();log('석두의 부은 뺨에 금창약을 발라 주었습니다. (선업 +2)','xp');acadCheck()}

// ---- 정파 2단계: 호법 ----
/** @type {{x:number,y:number,left:number,t:number,hit:number}|null} */
let acHob=null;
function acHobStart(){if(!acK('hob')||acHob||!inAcad())return;const n=REGION().npcs.find(n=>n.id==='ac_m0');if(!n)return;closePanels();
  acHob={x:n.x,y:n.y,left:ACTASK.hob.n,t:1,hit:0};showBanner('호법','들개가 닿기 전에 막아라')}
function acHobStop(){acHob=null;mobs=mobs.filter(m=>!m.acHob)}
const acClear=(x,y,tx,ty)=>{for(let i=0;i<=16;i++)if(!walkAt(x+(tx-x)*i/16,y+(ty-y)*i/16)&&i<15)return false;return true};
function acDogSpawn(){const h=acHob,t=ACTASK.hob;let a=0,x=0,y=0,ok=false;
  for(let i=0;i<60&&!ok;i++){a=Math.random()*6.283;const r=i<40?t.r:t.r*.65;x=h.x+Math.cos(a)*r;y=h.y+Math.sin(a)*r;ok=acClear(x,y,h.x,h.y)}
  if(!ok)return;const e=mkMob('들개',x,y,{...MOBS.늑대,hp:t.hp,atk:0,def:0,hm:0,sp:t.sp,xp:1,silver:[0,0],meat:0,hide:0,tame:0,size:.7,o:{acHob:1}});e.hp=e.maxHp=t.hp;mobs.push(e);h.left--}
// 들개는 사람을 물지 않고 소휘에게만 달려간다: 제 판단(updateMob)은 기절로 멈춰 두고 여기서 옮긴다
hook('mobTick',(e,dt)=>{if(!e.acHob)return;e.stun=.2;e.aggro=false;e.tgt=null;const h=acHob;if(!h||e.hp<=0)return;
  const dx=h.x-e.x,dy=h.y-e.y,l=Math.hypot(dx,dy)||1;e.fx=dx/l;e.fy=dy/l;if(e.hit>0)return;
  const nx=e.x+dx/l*e.d.sp*dt,ny=e.y+dy/l*e.d.sp*dt;if(walkAt(nx,ny)){e.x=nx;e.y=ny}else{e.x+=dy/l*e.d.sp*dt*.5}e.moving=true;
  if(l<.9){e.gone=1;h.hit++;fx.push({t:'puff',x:e.x,y:e.y,life:.5});addText(h.x,h.y-.8,`기가 흔들렸다 ${h.hit}/${ACTASK.hob.max}`,'#e0675a')}});
hook('tick',dt=>{if(!acHob)return;if(!acK('hob')||!inAcad()){acHobStop();return}const h=acHob,t=ACTASK.hob;mobs=mobs.filter(m=>!m.gone||!m.acHob);
  if(h.hit>=t.max){acHobStop();log('소휘의 운기가 끊겼습니다. 다시 말을 걸어 호법을 서자.','dmg');showBanner('호법 실패','다시 말을 건다');return}
  const n=mobs.filter(m=>m.acHob&&m.hp>0).length;if(h.left>0&&(h.t-=dt)<=0){h.t=t.gap;acDogSpawn()}
  if(h.left<=0&&!n){acHobStop();P.acad.c.hob=1;P.good+=t.good;gainVit(t.vit);log(`남궁 소휘가 눈을 떴다. "네가 지켜 준 덕이야." (선업 +${t.good}, 활력 +${t.vit})`,'xp');acadCheck()}});

// ---- 사파 2단계: 비망록 훔치기 ----
/** @type {{a:number,see:number,grab:number}|null} */
let acSteal=null;
const acStealAt=()=>({x:ACTASK.steal.at[0],y:ACTASK.steal.at[1]});
const acGuard=()=>REGION().npcs.find(n=>n.id==='ac_i2');
function acStealStart(){if(!acK('steal')||acSteal||!inAcad())return;closePanels();acSteal={a:1.6,see:0,grab:0};showBanner('비망록 훔치기','붉은 시선을 피해라')}
function acSeen(g,a){const t=ACTASK.steal,dx=P.x-g.x,dy=P.y-g.y,d=Math.hypot(dx,dy);if(d>t.range||P.perch)return false;if(d<.8)return true;
  let da=Math.atan2(dy,dx)-a;da=Math.atan2(Math.sin(da),Math.cos(da));return Math.abs(da)<t.half&&acClear(g.x,g.y,P.x,P.y)}
hook('tick',dt=>{const s=acSteal;if(!s)return;const g=acK('steal')&&inAcad()&&acGuard();if(!g){acSteal=null;return}
  const t=ACTASK.steal;s.a+=t.spin*dt;const f=NPCF.find(n=>n.n===g.n);if(f){f.fx=Math.cos(s.a);f.fy=Math.sin(s.a)}
  if(acSeen(g,s.a)){s.see+=dt;if(s.see>=t.see){s.see=0;s.grab=0;[P.x,P.y]=t.back;P.path=null;P.target=null;P.leap=null;shake=.1;log('음양객: "눈이 두 개뿐인 줄 아느냐?" 들켜서 쫓겨났습니다.','dmg');showBanner('들켰다','다시 노린다')}return}
  s.see=Math.max(0,s.see-dt);
  if(Math.hypot(P.x-t.at[0],P.y-t.at[1])<1.1){s.grab+=dt;if(s.grab>=t.grab){acSteal=null;P.acad.c.steal=1;P.silver+=t.silver;P.evil+=t.evil;gainVit(t.vit);
    log(`비망록을 빼내 쥐눈이와 나누었습니다. (은자 +${t.silver}, 활력 +${t.vit}, 악업 +${t.evil})`,'xp');acadCheck()}}else s.grab=0});
hook('drawList',list=>{if(!playing)return;
  if(acHob){const h=acHob;list.push({L:LY.BACK,d:1,f:()=>{const p=toScreen(h.x,h.y),k=.6+.3*Math.sin(time*3);ctx.save();ctx.strokeStyle=`rgba(207,227,255,${k})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y,TW*.62,TH*.62,0,0,7);ctx.stroke();ctx.restore()}})}
  const g=acSteal&&acGuard();if(!g)return;const s=acSteal,t=ACTASK.steal;
  list.push({L:LY.BACK,d:1,f:()=>{ctx.save();const o=toScreen(g.x,g.y);ctx.beginPath();ctx.moveTo(o.x,o.y);
    for(let i=0;i<=14;i++){const a=s.a-t.half+t.half*2*i/14;let r=.3;while(r<t.range&&walkAt(g.x+Math.cos(a)*r,g.y+Math.sin(a)*r))r+=.3;const p=toScreen(g.x+Math.cos(a)*r,g.y+Math.sin(a)*r);ctx.lineTo(p.x,p.y)}
    ctx.closePath();ctx.fillStyle=`rgba(230,70,50,${.28+s.see*.8})`;ctx.fill();ctx.strokeStyle='rgba(255,130,100,.7)';ctx.lineWidth=1.5;ctx.stroke();
    const b=toScreen(t.at[0],t.at[1]);ctx.fillStyle='#e8d8a8';ctx.strokeStyle='#4a3010';ctx.lineWidth=1.5;ctx.fillRect(b.x-7,b.y-6,14,9);ctx.strokeRect(b.x-7,b.y-6,14,9);
    if(s.grab>0){ctx.fillStyle='#120c04';ctx.fillRect(b.x-16,b.y-20,32,5);ctx.fillStyle='#ffd36a';ctx.fillRect(b.x-16,b.y-20,32*Math.min(1,s.grab/t.grab),5)}ctx.restore()}})});

// ---- 4단계 북문 밖: 약초꾼(정) / 상인(사) ----
// 그 과제가 열려 있는 동안만 실습장에 선다. 맵을 떠나면 거두고, 다시 오면 처음 자리에 선다
let acTrail=[],acFollow=false;
const acSideNpcs=()=>(REGION().npcs||[]).filter(n=>n.role==='side');
function acSideClear(){for(const s of['정','사']){const R=REGIONS[acadField(s)];if(R&&R.npcs)R.npcs=R.npcs.filter(n=>n.role!=='side')}acTrail=[];acFollow=false}
hook('regionLoaded',()=>{acSideClear();acHobStop();acSteal=null;refreshNPCF()});
const acSpot=([x,y])=>reachNear(x+.5,y+.5,reachFree,N)||{x:x+.5,y:y+.5};
hook('tick',dt=>{if(!acadOn()||REG!==acadField(P.side))return;const k=acadCurK(),R=REGION(),ns=acSideNpcs();
  if(k!=='vic'&&k!=='toll'){if(ns.length){acSideClear();refreshNPCF()}return}
  if(!ns.length){R.npcs=R.npcs||[];
    if(k==='vic'){const t=ACTASK.vic,p=acSpot(t.at);R.npcs.push({id:'ac_vic',acad:P.side,role:'side',n:t.n,...p,pal:'keeper'});for(let i=0;i<t.guards;i++){const q=reachNear(p.x+(i?2:-2),p.y+2,null,6)||p;mobs.push(mkMob('산적',q.x,q.y))}}
    else ACTASK.toll.at.forEach((at,i)=>{if(!(P.acad.c.toll||{})[i])R.npcs.push({id:'ac_tr'+i,acad:P.side,role:'side',i,n:ACTASK.toll.n[i],...acSpot(at),pal:'keeper'})});
    refreshNPCF()}
  if(k==='vic'&&acFollow)acVicTick(dt)});
function acSideTalk(n){if(n.id==='ac_vic')return acFollow?'<p class="note">"뒤따를 테니 앞장서 주시오."</p>':`<div class="row2"><span class="note">"산적에게 잡혀 약초를 빼앗겼소. 무관까지만…"</span>${B('acvic','데리고 간다',{pri:1})}</div>`;
  if(mobs.some(m=>m.acToll===n.i&&m.hp>0))return'<p class="note">"호위부터 이기고 말해!"</p>';
  return `<p class="note">"${n.i===2?'통행세? 여기가 네놈 땅이냐?':'패천관 분이십니까? 조금만 봐주십시오…'}"</p><div class="row2">${B('actoll:'+n.i,`통행세를 받는다 (은자 ${ACTASK.toll.silver})`,{pri:1})}${B('actlet:'+n.i,'이름만 대고 보낸다')}</div>`}
function acVicStart(){if(!acK('vic')||acFollow)return;const n=acSideNpcs()[0];if(!n)return;closePanels();acFollow=true;acTrail=[];
  for(let i=0;i<ACTASK.vic.chase;i++){const q=reachNear(n.x+(i?7:-7),n.y-3,null,8);if(q){const e=mkMob('산적',q.x,q.y);e.aggro=true;mobs.push(e)}}
  log('산적이 뒤쫓는다. 약초꾼을 지키며 남쪽 어귀로 가자.','dmg');showBanner('약초꾼 구출','남쪽 어귀로')}
function acVicTick(dt){const n=acSideNpcs()[0],f=n&&NPCF.find(o=>o.n===n.n);if(!n||!f)return;const t=ACTASK.vic,l=acTrail[acTrail.length-1];
  if(!P.perch&&!P.leap&&(!l||Math.hypot(l.x-P.x,l.y-P.y)>.7))acTrail.push({x:P.x,y:P.y});
  const d=Math.hypot(P.x-n.x,P.y-n.y);f.moving=false;
  if(d>1.6&&acTrail.length&&(d<t.wait||acTrail.length<12)){const q=acTrail[0],dx=q.x-n.x,dy=q.y-n.y,s=Math.hypot(dx,dy),v=2.9*dt;
    if(s<=v||s<.2){n.x=q.x;n.y=q.y;acTrail.shift()}else{n.x+=dx/s*v;n.y+=dy/s*v}if(s>0){f.fx=dx/s;f.fy=dy/s}f.moving=true;f.x=n.x;f.y=n.y}
  const g=REGION().gates.find(g=>g.to===acadReg());if(g&&Math.hypot(g.x-n.x,g.y-n.y)<4){P.acad.c.vic=1;P.good+=t.good;P.fame+=t.fame;gainVit(t.vit);fx.push({t:'puff',x:n.x,y:n.y,life:.6});acSideClear();refreshNPCF();
    log(`약초꾼이 큰절을 한다. "이 은혜 잊지 않겠소." (선업 +${t.good}, 명성 +${t.fame}, 활력 +${t.vit})`,'xp');acadCheck()}}
function acToll(i,take){if(!acK('toll'))return;const n=acSideNpcs().find(n=>n.i===i),t=ACTASK.toll;if(!n||(P.acad.c.toll||{})[i]||mobs.some(m=>m.acToll===i&&m.hp>0))return;closePanels();
  if(i===2){const q=reachNear(n.x+1.5,n.y+1,null,5)||n,e=mkMob('상인 호위',q.x,q.y,{...MOBS.산적,hp:t.hp,pal:'sangho',hostile:1,o:{acToll:i,acTake:take}});e.hp=e.maxHp=t.hp;e.aggro=true;mobs.push(e);P.target=e;log('말린 고기 장수: "호위! 저놈을 쫓아내!"','dmg');return}
  acTollDone(i,take)}
function acTollDone(i,take){const t=ACTASK.toll,c=P.acad.c,n=acSideNpcs().find(n=>n.i===i);c.toll=c.toll||{};c.toll[i]=take?1:2;gainVit(t.vit);
  if(take){P.silver+=t.silver;P.evil+=t.evil;log(`통행세 은자 ${t.silver}을(를) 받았습니다. (악업 +${t.evil})`,'sys')}else{P.fame+=t.fame;log(`"패천관을 기억해라." 상인이 허리를 굽힌다. (명성 +${t.fame})`,'sys')}
  if(n){fx.push({t:'puff',x:n.x,y:n.y,life:.6});REGION().npcs=REGION().npcs.filter(o=>o!==n);refreshNPCF()}acadCheck()}
hook('kill',e=>{if(e.acToll!=null&&acK('toll'))acTollDone(e.acToll,e.acTake)});
// 실습장 표시: 약초꾼(데려오는 중이면 어귀)·가까운 상인. 다른 과제면 null
function acFieldMark(k){if(k!=='vic'&&k!=='toll')return null;
  if(k==='vic'&&acFollow)return[];   // 비어 있으면 무관 쪽 출입구를 가리킨다
  let b=null,bd=1e9;for(const n of acSideNpcs()){const d=Math.hypot(n.x-P.x,n.y-P.y);if(d<bd){bd=d;b=n}}
  return b?[{x:b.x,y:b.y,l:b.n,h:84,npc:1}]:[]}
