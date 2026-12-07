// ================= v310 경지 사이 카드 (동훈님 2026-12-06·07) =================
// 경지 하나를 초입·소성·대성 세 마디로 나눈다. 가장 늦은 기둥(외공·내공·무리)이 이번 경지 문턱 → 다음 문턱의 1/3(소성)·2/3(대성)에 닿을 때,
// 그리고 벽을 깨고 다음 경지에 오를 때(돌파, 비범 이상) 카드 3장(어려움 이상 2장) 중 1장을 고른다. 한 생에 최대 24번.
//  · 카드는 그 생에만 있다(P.tc). 새 생은 새 P라 저절로 비고, 절세 카드는 두 번째 생부터 나온다(윤회록 해금). 다시 뽑기 = 기본 1 + 윤회 3생마다 1 (최대 3)
//  · 숫자 카드는 합계 상한(TCARD.cap)을 넘지 않는다 → 경지 > 무공 등급 > 숙련 위계는 그대로
//  · 같은 갈래 3장이면 세트 특성과 별호 후보 (TCSET). 별호는 인물 창에서 직접 고른다
//  · 정예·두목·장문인도 경지에 맞춰 적 카드 1~3장을 갖는다 (숫자를 올리는 대신 버릇으로 어렵게)
//  · 옛 저장(P.tc 없음): 지금 경지까지 지나온 마디만큼 고를 카드가 쌓인 채로 시작한다
//  · 카드가 나오면 상태 칸이 반짝이고 '카드' 표가 붙는다. 누르면 아래에서 카드가 올라온다 (싸움 중이면 끝난 뒤에)
// 데이터 data/tcard.json, 테스트 tests/t224_tcard.js
const TC=GD.TCARD,TCL=GD.TCARDS,TCS=GD.TCSET,TCI={};for(const c of TCL)TCI[c.id]=c;
const TCG=['몸','내공','무공','성향','양날'];
function tcAll(){if(!P)return null;if(P.tc)return P.tc;
  const t=P.tc={own:{},got:{},pend:[],opt:null,rr:0,seed:(Math.random()*4294967296)>>>0,wl:[],used:{},hwaR:-1,byh:''};
  const R=typeof realmIdx==='function'?realmIdx():0;   // 옛 저장: 지나온 마디를 쌓아 둔다
  for(let r=0;r<R;r++){t.pend.push({r,s:1},{r,s:2},{r:r+1,s:3});t.got[r]=7}
  return t}
const tcN=id=>{const t=P&&P.tc;return t&&t.own[id]||0};
const tcHas=id=>tcN(id)>0;
// 갈래별 장 수 (겹친 장 포함)
function tcGroupN(g){const t=P&&P.tc;if(!t)return 0;let n=0;for(const id in t.own)if(TCI[id]&&TCI[id].g===g)n+=t.own[id];return n}
const tcSetOn=g=>tcGroupN(g)>=TC.set;
// 양날 카드의 대가 (광인 세트면 절반)
const tcCost=id=>{const c=TCI[id];if(!c||!tcHas(id))return 0;return(c.cost||0)*(tcSetOn('양날')?.5:1)};
// 효과 값: 같은 k 카드 합 (v × 장 수) + 세트 덤, 상한
function tcRaw(k){const t=P&&P.tc;if(!t)return 0;let v=0;for(const id in t.own){const c=TCI[id];if(c&&c.k===k)v+=c.v*t.own[id]}
  if(k==='def'&&tcSetOn('몸'))v+=TCS.몸.def;if(k==='keep'&&tcSetOn('몸'))v+=TCS.몸.keep;if(k==='mast'&&tcSetOn('무공'))v+=TCS.무공.mast;return v}
function tcV(k){const v=tcRaw(k),cap=TC.cap[k];return cap!=null?Math.min(cap,v):v}
// 공격 배율 카드(조건 없는 것)의 합: 광폭 + 동료 없을 때 고독검. 상한 TCARD.cap.atk
function tcAtkFlat(){let v=0;if(tcHas('rage'))v+=TCI.rage.v;if(tcHas('lone')&&!allies.some(a=>a.hp>0))v+=TCI.lone.v;return Math.min(TC.cap.atk,v)}

// ---- 마디 진척 ----
const tcPill=k=>pillarVal(k);
// 가장 늦은 기둥이 이번 경지 문턱 → 다음 경지 문턱 사이 어디쯤인가 (0~1). 오를 경지가 없으면 null
function tcProg(r=realmIdx()){if(r>=RANKS.length-1)return null;let m=1;
  for(const{k}of PILLARS){const a=REALM_NEED[k][r],b=REALM_NEED[k][r+1];if(!(b>a))continue;m=Math.min(m,(tcPill(k)-a)/(b-a))}return clamp(m,0,1)}
const TC_SN=['초입','소성','대성','돌파'];
function tcPush(r,s){const t=tcAll();t.pend.push({r,s});const n=t.pend.length;
  log(`${rk(Math.min(RANKS.length-1,s===3?r:r))} ${TC_SN[s]}: 경지 카드를 고를 수 있습니다. 상태 칸의 '카드'를 누르세요.`,'xp');
  if(!inCombat())showBanner(`${TC_SN[s]} · 경지 카드`,n>1?`고를 카드 ${n}장`:'세 장 중 하나를 고른다');tcBadge(true)}
function tcCheck(){if(!P||!playing)return;const t=tcAll(),r=realmIdx(),p=tcProg(r);
  if(p!=null){const g=t.got[r]||0;TC.steps.forEach((v,i)=>{const bit=1<<i;if(!(g&bit)&&p>=v-1e-9){t.got[r]=(t.got[r]||0)|bit;tcPush(r,i+1)}})}
  // 천하의 그릇: 벽에 닿을 때마다 화두 하나를 푼 것으로
  if(tcHas('vessel2')&&t.hwaR!==r&&atWall()&&typeof hwGet==='function'&&hwGet()){t.hwaR=r;hwFill(1);log('천하의 그릇: 벽 앞에서 화두 하나가 저절로 풀립니다.','xp')}}
hook('pgDone',ok=>{if(!ok||!P)return;const t=tcAll(),r=realmIdx();if((t.got[r]||0)&4)return;t.got[r]=(t.got[r]||0)|4;tcPush(r,3);tcCheck()});
hook('trainTick',()=>{if(P&&time-tcT0>1){tcT0=time;tcCheck();tcBadge()}});
let tcT0=0,tcLX=0,tcLY=0,tcDT=0,tcRT=0;
hook('tick',dt=>{if(!P||!playing)return;if(time-tcT0>1){tcT0=time;tcCheck();tcBadge()}
  // 경신: 달릴 때 발밑 먼지
  const mv=Math.hypot(P.x-tcLX,P.y-tcLY)>.004;tcLX=P.x;tcLY=P.y;
  if(mv&&tcHas('light')&&time-tcDT>TC.fx.dust){tcDT=time;fx.push({t:'dust',x:P.x-.05,y:P.y-.05,life:.35})}
  // 광폭: 싸우는 동안 붉은 김
  if(tcHas('rage')&&time-tcRT>TC.fx.aura&&inCombat()){tcRT=time;fx.push({t:'ring',x:P.x,y:P.y,life:.35,max:.35,col:'220,60,50'})}});

// ---- 뽑기 ----
function tcRnd(){const t=tcAll();let a=t.seed=(t.seed+0x6D2B79F5)>>>0;a=Math.imul(a^a>>>15,a|1);a^=a+Math.imul(a^a>>>7,a|61);return((a^a>>>14)>>>0)/4294967296}
const tcPickN=()=>(typeof diffIdx==='function'&&diffIdx()>=TC.hardFrom)?TC.hardPick:3;
const tcRrMax=()=>Math.min(TC.reroll.max,TC.reroll.base+Math.floor((+(G.lives||0))/TC.reroll.per));
function tcOk(c){const t=tcAll();if((t.own[c.id]||0)>=c.max)return false;
  if(c.r===3&&(+(G.lives||0))<TC.lockTop)return false;
  if(c.no==='gang'&&P.gang)return false;
  const cap=TC.cap[c.k];if(cap!=null&&tcRaw(c.k)+c.v>cap+1e-9)return false;
  if(c.k==='rage'&&tcAtkFlat()+c.v>TC.cap.atk+1e-9)return false;
  if(c.id==='short'&&P.life-realAge()<12)return false;   // 남은 수명이 짧으면 단명은 나오지 않는다
  return true}
function tcRoll(p){const n=tcPickN(),W=TC.rar[TC.band[Math.min(p.r,TC.band.length-1)]],min=p.s===3?TC.brkMin:0,out=[];
  for(let k=0;k<n;k++){let w=W.map((v,i)=>i<min?0:v),sum=w.reduce((a,b)=>a+b,0),x=tcRnd()*sum,r=0;while(r<3&&x>=w[r]){x-=w[r];r++}
    let pool=[];for(let d=0;d<4&&!pool.length;d++)for(const rr of[r-d,r+d])if(!pool.length&&rr>=min&&rr<=3)pool=TCL.filter(c=>c.r===rr&&tcOk(c)&&!out.includes(c.id));
    if(!pool.length)pool=TCL.filter(c=>tcOk(c)&&!out.includes(c.id));if(!pool.length)break;
    out.push(pool[Math.floor(tcRnd()*pool.length)].id)}
  return out}
function tcCur(){const t=tcAll();if(!t.pend.length){t.opt=null;return null}if(!t.opt||!t.opt.length)t.opt=tcRoll(t.pend[0]);return t.pend[0]}
function tcPick(id){const t=tcAll(),p=t.pend[0],c=TCI[id];if(!p||!c||!t.opt||!t.opt.includes(id))return false;
  const setB=TCG.filter(tcSetOn);t.own[id]=(t.own[id]||0)+1;
  if(c.k==='wu')t.wl.push(curCls());
  if(id==='short')P.life-=Math.round(tcCost('short'));
  t.pend.shift();t.opt=null;recalc();
  log(`경지 카드 [${c.n}${t.own[id]>1?' '+'ⅠⅡⅢ'[t.own[id]-1]:''}] · ${c.d}`,'xp');feat(`경지 카드 [${c.n}]을(를) 골랐다`);
  fx.push({t:'ring',x:P.x,y:P.y,z:P.z||0,life:.8,max:.8,col:TC.rc[c.r]});
  const setN=TCG.filter(g=>tcSetOn(g)&&!setB.includes(g));
  for(const g of setN){const s=TCS[g];log(`세트 특성 [${s.n}] · ${s.d}. 인물 창에서 별호로 삼을 수 있습니다.`,'xp');showBanner(`세트 특성 · ${s.n}`,s.d)}
  if(!setN.length&&!inCombat())showBanner(`${c.n}`,`${TC.rn[c.r]} · ${c.d}`);
  tcBadge(true);return true}
function tcReroll(){const t=tcAll();if(!t.pend.length||t.rr>=tcRrMax())return false;t.rr++;t.opt=tcRoll(t.pend[0]);return true}

// ---- 별호 ----
function tcByhOf(g){const s=TCS[g];if(!s)return'';const b=s.byh;if(typeof b==='string')return b;
  if(g==='성향'){let j=0,sa=0;for(const id in P.tc.own){const c=TCI[id];if(c&&c.g==='성향'){if(c.al==='정')j+=P.tc.own[id];else sa+=P.tc.own[id]}}return b[j>=sa?'정':'사']}
  return b[curCls()]||b._}
// 성향 세트: 많이 고른 쪽 세력
function tcLean(){if(!tcSetOn('성향'))return null;let j=0,sa=0;for(const id in P.tc.own){const c=TCI[id];if(c&&c.g==='성향'){if(c.al==='정')j+=P.tc.own[id];else sa+=P.tc.own[id]}}return j>=sa?'정':'사'}

// ---- 효과 ----
const tcSpdK=()=>P&&P.tc?1+tcV('spd')+(P._tcGale>time?TCI.gale.v:0):1;
const tcQregK=()=>P&&P.tc?Math.max(.1,1+tcV('qreg')-(tcHas('blood')&&P.hp<P.maxHp*.5?tcCost('blood'):0)):1;
const tcHregK=()=>P&&P.tc?1+tcV('hreg'):1;
const tcMastK=()=>P&&P.tc?1+tcV('mast'):1;
const tcQgainK=()=>P&&P.tc?1+tcV('qgain'):1;
const tcFqK=()=>P&&P.tc?1-tcV('fq'):1;
const tcCdK=()=>P&&P.tc?1-tcV('swift'):1;
const tcCrit=()=>P&&P.tc?tcV('crit'):0;
const tcEnlK=()=>P&&P.tc?1+tcV('enl'):1;
const tcGan=()=>P&&P.tc?tcV('gan'):0;
const tcClashK=()=>P&&P.tc?1+tcV('clash'):1;
const tcSabu=()=>P&&P.tc?tcV('sabu'):0;
const tcSilverK=()=>P&&P.tc?1+tcV('silver'):1;
const tcSoft=()=>tcHas('sea');
function tcWuK(c){if(!P||!P.tc)return 1;return 1+TCI.wlove.v*P.tc.wl.filter(x=>x===c).length}
// 역천: 벽 깨기 실패 확률이 커진다
function tcPgK(ch){if(!tcHas('defy'))return ch;return clamp(1-(1-ch)*(1+tcCost('defy')),.05,1)}
// 우호도: 의협(정)·사도(사) + 성향 세트
function tcRepK(f){if(!P||!P.tc)return 1;let k=1;if(f==='정')k+=tcV('repJ');if(f==='사')k+=tcV('repS');if(tcLean()===f)k+=TCS.성향.rep;return k}
// 선천진기: 모자란 내공의 두 배를 생명으로 치르고 펼칠 수 있는가 / 치른다
function tcSunCan(q){if(!tcHas('innate')||P.qi>=q)return false;return P.hp-(q-P.qi)*TCI.innate.v>P.maxHp*.1}
function tcSunPay(q){if(!tcSunCan(q))return false;const h=Math.ceil((q-P.qi)*TCI.innate.v);P.hp-=h;P.qi=q;addText(P.x,P.y,`생명 -${h}`,'#d03040','in');
  fx.push({t:'ring',x:P.x,y:P.y,life:.5,max:.5,col:'200,30,45'});return true}
// 무공 통달: 지금 무공의 초식을 모두 써 보았으면 필살기 내공 절반
function tcUltK(a){if(!tcHas('master')||!a)return 1;const u=P.tc.used[a.id]||0,n=a.forms.length;return u===(1<<n)-1?1-TCI.master.v:1}
function tcUltDone(){if(P&&P.tc)P.tc.used={}}
// 초식을 쓸 때 (exec 전): 연환·잔영·무공 통달 기록
function tcForm(i,X){if(!P||!P.tc)return;const t=P.tc,a=art();
  if(tcHas('master')&&a)t.used[a.id]=(t.used[a.id]||0)|(1<<i);
  if(tcHas('chain')){if(time-(P._tcCt||-9)>2.5)P._tcCn=0;P._tcCt=time;P._tcCn=(P._tcCn||0)+1;
    if(P._tcCn>=4){P._tcCn=0;P._tcCh=time+.9;addText(P.x,P.y-.5,'연환!','#ffd36a','crit');fx.push({t:'ring',x:P.x,y:P.y,life:.5,max:.5,col:'255,210,110'})}}
  if(P._tcGhost){P._tcGhost=0;P._tcGhX=X}}
hook('stepDone',()=>{if(!P||!P.tc)return;if(tcHas('gale'))P._tcGale=time+1.5,P._tcGaleHit=1;if(tcHas('ghost')){P._tcGhost=1;fx.push({t:'puff',x:P.x,y:P.y,life:.6})}});
const tcHorde=()=>mobs.filter(m=>m.hp>0&&m.aggro&&!m.d.villager&&dist(m,P)<4).length>=3;
hook('hit',c=>{if(!P||!P.tc)return;let k=1+tcAtkFlat();
  if(tcHas('lone')&&allies.some(a=>a.hp>0))k-=tcCost('lone');
  if(tcHas('blood')&&P.hp<P.maxHp*.5)k+=TCI.blood.v;
  if(tcHas('horde')&&tcHorde())k+=TCI.horde.v;
  if(c.X&&c.X.qs>=9&&c.X.qm)k+=tcV('qs9');
  if(P._tcCh>time)k+=TCI.chain.v;
  if(P._tcGaleHit&&P._tcGale>time){k+=.1;P._tcGaleHit=0}
  c.m*=Math.min(1+TC.cap.hit,k);   // 한 방의 카드 덤은 모두 합쳐 cap.hit까지 (시뮬: 가장 센 조합 화경·현경 ×1.3 → 상한)
  if(tcHas('pierce'))c.def=(c.def||0)*(1-tcV('pierce'));
  // 역천: 윗경지 상대에게 치는 불리함 절반 (g_balance.js rMul과 곱해져서 순서와 상관없다)
  if(tcHas('defy')){const dd=rDiff(realmIdx(),mobRealm(c.e));if(dd<0){const h=tcCost('defy')?1-TCI.defy.v:1;c.m*=rMul(dd*h)/rMul(dd)}}});
hook('hitDone',c=>{if(!P||!P._tcGhX||c.X!==P._tcGhX)return;P._tcGhX=null;const e=c.e,d=Math.max(1,Math.round((c.hp0-e.hp)*TCI.ghost.v));
  later(.18,()=>{if(e.hp>0){damage(e,d,.1,0);fx.push({t:'puff',x:e.x,y:e.y,life:.5})}})});
hook('hurt',c=>{if(!P)return;c._p0=P.poison||0;c._ch=P.chan;c._md=P.medit;if(!P.tc)return;let k=1-tcV('def');
  if(tcHas('rage'))k*=1+tcCost('rage');
  if(tcHas('undying')&&P.hp<P.maxHp*.25)k*=1-TCI.undying.v;
  if(tcSetOn('내공')&&P.medit)k*=1-TCS.내공.medDef;
  if(tcHas('defy')&&c.src&&c.src.d){const dd=rDiff(mobRealm(c.src),realmIdx());if(dd>0)c.dm*=rMul(dd*(1-TCI.defy.v))/rMul(dd)}
  c.dm*=k});
hook('hurtDone',c=>{if(!P||!P.tc)return;
  if(tcHas('poison')&&P.poison>0&&P.poison>c._p0)P.poison=c._p0+(P.poison-c._p0)*(1-TCI.poison.v);
  const kp=tcV('keep');if(kp>0&&Math.random()<kp){if(c._ch&&!P.chan)P.chan=c._ch;if(c._md&&!P.medit)P.medit=c._md}
  if(tcHas('iron'))fx.push({t:'ring',x:P.x,y:P.y,life:.25,max:.25,col:'205,210,225'})});
hook('kill',e=>{if(!P||!P.tc||e.acadDummy)return;
  if(tcHas('slayer')){P.hp=Math.min(P.maxHp,P.hp+P.maxHp*TCI.slayer.v);if(typeof maraAdd==='function')maraAdd(.3,'살성');fx.push({t:'ring',x:e.x,y:e.y,life:.7,max:.7,col:'110,15,25'})}
  if(tcHas('cornered'))P.qi=Math.min(P.maxQi,P.qi+P.maxQi*TCI.cornered.v);
  if(e.d&&e.d.fame&&tcV('fame'))P.fame+=Math.round(e.d.fame*tcV('fame'));
  if(tcHas('luck')&&!e.tomb&&Math.random()<tcV('luck')){addText(e.x,e.y-.5,'천운','#ffd36a');later(.05,()=>mobLoot(e))}});
hook('recalc',()=>{if(!P||!P.tc)return;const h=1+tcV('hp')-tcCost('cornered'),q=1+tcV('qi');
  if(h!==1)P.maxHp=Math.max(1,Math.round(P.maxHp*h));if(q!==1)P.maxQi=Math.max(1,Math.round(P.maxQi*q));P.hp=Math.min(P.hp,P.maxHp);P.qi=Math.min(P.qi,P.maxQi)});
// 별호: 고른 세트 별호가 있으면 그것 (g_scene.js byhOf)
const tcByh=()=>P&&P.tc&&P.tc.byh||'';

// ---- 적 카드: 정예·두목·장문인 ----
const TCF=TC.foe,TCFI={};for(const f of TCF.list)TCFI[f.id]=f;
function tcFoeGive(e){if(!e||e.tc!==undefined||!e.d||e.d.villager||e.d.passive||e.acadDummy||e.acadSpar||e.scene)return;
  if(typeof acadOn==='function'&&acadOn()){e.tc=null;return}
  const r=clamp(typeof mobRealm==='function'?mobRealm(e):0,0,8),L=e.chief||e.d.leader||e.leader?TCF.chief:e.d.boss?TCF.boss:(e.d.elite||MOB_TIER[e.kind]==='e')?TCF.elite:null;
  const n=L?L[r]||0:0;if(!n){e.tc=null;return}const pool=TCF.list.map(f=>f.id),out=[];
  while(out.length<n&&pool.length)out.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);e.tc=out;
  if(out.includes('f_wind')&&e.sp)e.sp*=TCFI.f_wind.sp}
hook('mobMade',m=>tcFoeGive(m));hook('facMade',e=>{if(e.tc===null)delete e.tc;tcFoeGive(e)});
const tcFoeHas=(e,id)=>!!(e&&e.tc&&e.tc.includes(id));
hook('hit',c=>{const e=c.e;if(!e||!e.tc)return;let k=1;if(tcFoeHas(e,'f_iron'))k*=TCFI.f_iron.taken;if(tcFoeHas(e,'f_rage'))k*=TCFI.f_rage.taken;
  if(tcFoeHas(e,'f_last')&&e.hp<e.maxHp*TCFI.f_last.low)k*=TCFI.f_last.lowTaken;c.m*=k});
hook('hurt',c=>{const e=c.src;if(!e||!e.tc)return;let k=1;if(tcFoeHas(e,'f_rage'))k*=TCFI.f_rage.dealt;
  if(tcFoeHas(e,'f_crit')&&Math.random()<TCFI.f_crit.crit){k*=TCFI.f_crit.critK;addText(e.x,e.y-.5,'일격','#ff9a7a')}
  if(tcFoeHas(e,'f_pierce')){const g=guard();if(g>0&&g<1)k*=(1-g*TCFI.f_pierce.guard)/(1-g)}c.dm*=k});
hook('mobTick',e=>{if(e.tc&&e.tc.length&&e.aggro&&!e.tcS&&P&&dist(e,P)<9){e.tcS=1;addText(e.x,e.y-.8,e.tc.map(id=>TCFI[id].n).join('·'),'#d9a0ff')}});
const tcFoeNames=e=>e&&e.tc?e.tc.map(id=>TCFI[id].n):[];

// ---- 상태 칸 표 + 카드 고르기 창 ----
function tcBadge(force){const st=document.getElementById('pstat');if(!st)return;let b=document.getElementById('tcb');
  if(!b){b=document.createElement('button');b.setAttribute('type','button');b.id='tcb';b.className='tcb';b.hidden=true;b.addEventListener('click',ev=>{ev.stopPropagation();tcOpen()});st.appendChild(b)}
  const n=P&&P.tc?P.tc.pend.length:0;b.hidden=!n||!playing;if(n)b.textContent=`카드 ${n}`;st.classList.toggle('tc-on',!!n&&playing)}
let tcSel=null;
function tcOpen(){if(!P||!playing)return;const t=tcAll();if(!t.pend.length)return;if(inCombat()){log('싸움이 끝난 뒤에 카드를 고를 수 있습니다.','info');return}
  if(typeof closePanels==='function'&&panel)closePanels();tcSel=null;paused=true;tcPaint()}
function tcClose(){const el=document.getElementById('tcs');if(el)el.hidden=true;tcSel=null;if(playing&&!panel)paused=false;tcBadge()}
const tcOpenNow=()=>{const el=document.getElementById('tcs');return!!(el&&!el.hidden)};
function tcCardHtml(id,sel){const c=TCI[id],n=tcN(id);
  return `<button type="button" class="tcc r${c.r}${sel?' on':''}" data-tc="pick:${id}" style="--rc:${TC.rc[c.r]}"><small>${TC.rn[c.r]} · ${c.g}</small><b>${esc(c.n)}${n?` <i>${'ⅠⅡⅢ'[n]||''}</i>`:''}</b><span>${esc(c.d)}</span>${tcGroupN(c.g)===TC.set-1?`<em>세트 [${TCS[c.g].n}]까지 한 장</em>`:''}</button>`}
function tcPaint(){let el=document.getElementById('tcs');
  if(!el){el=document.createElement('div');el.id='tcs';el.className='tcs';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
    ((document.getElementById('win')||{}).parentNode||document.body).appendChild(el);
    el.addEventListener('click',ev=>{const b=/** @type {HTMLButtonElement} */(/** @type {HTMLElement} */(ev.target).closest('[data-tc]'));if(!b||b.disabled)return;const[a,x]=b.dataset.tc.split(':');
      if(a==='pick'){tcSel=x;tcPaint()}else if(a==='ok'){if(tcSel&&tcPick(tcSel)){tcSel=null;if(P.tc.pend.length)tcPaint();else tcClose()}}
      else if(a==='rr'){if(tcReroll()){tcSel=null;tcPaint()}}else if(a==='later')tcClose()})}
  const t=tcAll(),p=tcCur();if(!p){tcClose();return}
  const rl=tcRrMax()-t.rr;
  el.innerHTML=`<div class="tch"><b>${rk(p.r)} ${TC_SN[p.s]}</b><small>경지 카드 · ${t.opt.length}장 중 하나${t.pend.length>1?` · 남은 ${t.pend.length}번`:''}</small></div>
    <div class="tcrow">${t.opt.map(id=>tcCardHtml(id,id===tcSel)).join('')}</div>
    <div class="tcb2"><button type="button" class="btn" data-tc="later">나중에</button><button type="button" class="btn" data-tc="rr"${rl>0?'':' disabled'}>다시 뽑기 ${rl}</button><button type="button" class="btn pri" data-tc="ok"${tcSel?'':' disabled'}>고르기</button></div>`;
  el.hidden=false}
// 인물 창 칸
function tcCard(){if(!P)return'';const t=tcAll(),ids=Object.keys(t.own).filter(id=>TCI[id]).sort((a,b)=>TCI[b].r-TCI[a].r||TCG.indexOf(TCI[a].g)-TCG.indexOf(TCI[b].g));
  const total=ids.reduce((a,id)=>a+t.own[id],0),p=tcProg();
  const chips=ids.map(id=>{const c=TCI[id],n=t.own[id];return `<span class="tcchip" style="--rc:${TC.rc[c.r]}" title="${esc(c.d)}">${esc(c.n)}${n>1?' '+'ⅠⅡⅢ'[n-1]:''}</span>`}).join('');
  const sets=TCG.filter(tcSetOn).map(g=>{const s=TCS[g],b=tcByhOf(g),on=t.byh===b;return `<div class="it"><div><b class="gold">${esc(s.n)}</b> <small class="dim">${g} ${tcGroupN(g)}장</small><span>${esc(s.d)}</span></div><div class="ib">${B('tc:byh:'+g,on?`별호 「${esc(b)}」 내리기`:`별호 「${esc(b)}」`)}</div></div>`}).join('');
  const nx=p==null?'':`<small class="dim">다음 마디 ${p<TC.steps[0]?'소성':p<TC.steps[1]?'대성':'돌파(벽 깨기)'} · 진척 ${Math.round(p*100)}%</small>`;
  return `<div class="card" id="tccard"><h4>경지 카드 <small class="dim">${total}장 · 다시 뽑기 ${tcRrMax()-t.rr}</small></h4>
    ${t.pend.length?`<div class="row2"><span class="gold">고를 카드 ${t.pend.length}번</span>${B('tc:open','카드 고르기',{pri:1})}</div>`:''}
    <div class="tcchips">${chips||'<span class="dim">아직 고른 카드가 없다. 경지마다 소성·대성·돌파에서 한 장씩 고른다.</span>'}</div>${nx}
    ${sets?`<div class="list">${sets}</div>`:''}${typeof fold==='function'&&ids.length?fold('tcall','카드 효과 모두 보기',`<div class="list">${ids.map(id=>`<div class="it"><div>${esc(TCI[id].n)} <small class="dim">${TC.rn[TCI[id].r]} · ${TCI[id].g}</small><span>${esc(TCI[id].d)}</span></div><div class="ib"></div></div>`).join('')}</div>`):''}</div>`}
hook('sectAct',c=>{if(c.a!=='tc')return;c.done=true;c.r=true;
  if(c.x==='open'){closePanels();tcOpen();c.r=false;return}
  if(c.x==='byh'){const b=tcByhOf(c.y);if(!b)return;P.tc.byh=P.tc.byh===b?'':b;if(typeof byhCheck==='function'){if(!P.tc.byh)P.byh='';byhCheck(true)}
    log(P.tc.byh?`이제부터 「${b}」(이)라는 별호를 씁니다.`:'세트 별호를 내려놓았습니다.','sys')}});
hook('panelOpen',()=>{if(tcOpenNow())tcClose()});

// ---- 그림: 발밑 고리의 등급 점·세트 표시·몸 둘레 기운 (r_fighter.js가 heroRing 바로 뒤에 부른다) ----
function tcDrawFoot(sh){if(!P||!P.tc)return;const t=P.tc,R=READ.ring,rx=R.rx,ry=R.ry;ctx.save();
  // 몸 둘레 기운: 칠살불사·혈투 = 생명이 낮을 때 붉게, 운기 중 = 내공 카드 수만큼 짙게
  const low=(tcHas('undying')&&P.hp<P.maxHp*.25)||(tcHas('blood')&&P.hp<P.maxHp*.5);
  const qn=tcGroupN('내공');
  const aura=(col,a)=>{const g=ctx.createRadialGradient(0,-26,2,0,-26,30);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,-26,26,36,0,0,7);ctx.fill()};
  if(low)aura('210,30,40',.22+.12*Math.sin(time*8));
  if(P.medit&&qn)aura('140,190,255',Math.min(.3,.07*qn));
  // 세트: 몸 = 청동 테두리, 성향 = 정 흰빛 / 사 검붉은 빛, 내공 = 운기 중 물결, 양날 = 머리 쪽 붉은 빛, 무공 = 손끝 검광
  const ring=(col,a,k,w)=>{ctx.strokeStyle=`rgba(${col},${a})`;ctx.lineWidth=w||1.5;ctx.beginPath();ctx.ellipse(0,0,rx*k,ry*k,0,0,7);ctx.stroke()};
  if(tcSetOn('몸'))ring('190,140,80',.7*(sh||1),1.22,2);
  const ln=tcLean();if(ln)ring(ln==='정'?'240,240,230':'120,20,30',.65*(sh||1),1.38,1.5);
  if(tcSetOn('내공')&&P.medit){const u=(time*.8)%1;ring('140,200,255',.6*(1-u),1+u*1.4,1.5)}
  if(tcSetOn('양날')){const g=ctx.createRadialGradient(0,-52,1,0,-52,9);g.addColorStop(0,'rgba(255,40,30,.55)');g.addColorStop(1,'rgba(255,40,30,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-52,9,0,7);ctx.fill()}
  if(tcSetOn('무공')&&Math.sin(time*2.2)>.93){ctx.fillStyle='rgba(255,250,220,.9)';const x=P.fx>=0?14:-14;ctx.beginPath();ctx.moveTo(x,-40);ctx.lineTo(x+2,-34);ctx.lineTo(x,-28);ctx.lineTo(x-2,-34);ctx.fill()}
  if(tcHas('horde')&&tcHorde())ring('255,210,110',.5+.3*Math.sin(time*6),1.1,2);
  // 등급 점: 고리 앞쪽 호를 따라 (높은 등급부터, 최대 12개)
  const dots=[];for(const id in t.own){const c=TCI[id];if(c)for(let i=0;i<t.own[id];i++)dots.push(c.r)}dots.sort((a,b)=>b-a);
  const n=Math.min(12,dots.length);for(let i=0;i<n;i++){const a=Math.PI*(.15+.7*(n===1?.5:i/(n-1))),x=Math.cos(a)*rx,y=Math.sin(a)*ry;
    ctx.fillStyle=`rgba(${TC.rc[dots[i]]},${.9*(sh||1)})`;ctx.beginPath();ctx.arc(x,y,dots[i]>=2?2.2:1.7,0,7);ctx.fill()}
  ctx.restore()}
