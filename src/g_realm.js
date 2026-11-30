// ================= 경지: 세 기둥과 벽, 폐관수련, 주화입마 =================
// 사용자 결정(2026-10-09): 경지는 내공만으로 오르지 않는다. 활력으로 다진 스탯의 합(외공), 내공, 무공 숙련의 합(무리)이
// 함께 다음 경지 문턱에 닿으면 "벽"에 막히고, 안전한 곳에서 폐관수련으로 벽을 깨야 오른다. 실패하면 주화입마.
// 설계: docs/경지_설계.md
const PILLARS=GD.PILLARS;
const REALM_NEED={oe:[0,42,54,68,84,102,122,...GD.BEYOND.oe],ne:REALM_QI,mu:[0,3,7,12,18,26,36,...GD.BEYOND.mu]};   // 현경 위 생사경·자연경 문턱은 data/realm.json BEYOND (g_beyond.js)
// 무공 하나의 깨달음: 입문 1·소성 2·대성 3·극성 4·돈오(숙련 100) 6, 등급(하승~천고)이 높을수록 무겁다. 기본 무공은 절반.
const MU_W=GD.MU_W;
const artMu=id=>{const s=A(id);if(!s)return 0;const t=s.p>=100?6:tierOf(s.p)+1;return t*(id==='base'?.5:MU_W[artGrade(id)]||1)};
// 무리에는 깨달음(P.enl, g_realmfx.js)이 더해진다
const pillarVal=k=>k==='oe'?STATS.reduce((a,{k})=>a+P.st[k],0):k==='ne'?baseQi():Math.round((Object.keys(P.arts).reduce((a,id)=>a+artMu(id),0)+(P.enl||0))*10)/10;
// v164 (사용자 2026-10-21): 벽은 고르게가 아니라 계단처럼 높아진다. 앞 경지 문턱과의 간격에 WALL_K[다음 경지]를 곱한다 (data/wall.json).
// 일류→절정·초절정→화경·화경→현경 ×2, 현경→생사경 ×2.5 로 확 높고, 그 사이(초절정 ×1.1, 자연경 ×1.3)는 완만하다. 내공 기둥은 복사본이라 REALM_QI(옛 내공 경지)는 그대로다
{const K=GD.WALL_K||[];for(const k in REALM_NEED){const a=REALM_NEED[k],o=[a[0]];for(let i=1;i<a.length;i++)o[i]=Math.round(o[i-1]+(a[i]-a[i-1])*(K[i]??K[K.length-1]??1));REALM_NEED[k]=o}}
// 벽: 세 기둥이 모두 다음 경지 문턱에 닿았는데 경지가 아직 그대로인 상태
const atWall=()=>realmIdx()<RANKS.length-1&&PILLARS.every(({k})=>pillarVal(k)>=REALM_NEED[k][realmIdx()+1]);
const lacking=()=>{const r=realmIdx()+1;if(r>=RANKS.length)return[];return PILLARS.filter(({k})=>pillarVal(k)<REALM_NEED[k][r])};
// 수련 뒤마다 부른다: 처음 벽에 닿으면 한 번 알린다
function wallCheck(){if(!P||!atWall()||P.wallN===realmIdx())return;P.wallN=realmIdx();if(typeof hwGet==='function')setTimeout(()=>P&&hwGet(),0);
  const nx=rk(realmIdx()+1);log(`세 기둥이 ${nx}의 문턱에 닿았지만 벽에 막혔습니다. 안전한 곳에서 폐관수련으로 벽을 깨야 합니다.`,'xp');showBanner('벽에 막히다',`${nx}의 문턱`)}

// ---- 폐관수련 ----
// 자기 문파(본산 맵들), 개봉의 내 집 곁, 산 맵 정상에서만 할 수 있다
function sectRegs(sid){const s=SECTS[sid];if(!s)return[];const id=hqId(s),R=REGIONS[id];return R?(R.chain||[id]).concat(id):[]}
const inOwnSect=()=>!!(P.sect&&P.sect!=='own'&&sectRegs(P.sect).includes(REG));
function pgPlace(){
  if(inOwnSect())return SECTS[P.sect].n+' 후산';
  if(inAcad())return acadOf(P.side).n+' 폐관실';   // 무관 (g_academy.js)
  if(REG==='gaebong'&&G.house&&G.house.built&&dist(houseDoor(),P)<6)return'내 집';
  const R=REGIONS[REG];if(R&&R.lm&&R.lm.t==='m'&&P.y<=9.5)return R.name+' 정상';
  return null}
const pgCost=()=>0;   // v248: 폐관에 활력은 들지 않는다. 벽은 화두로 채운 깨달음으로 깬다 (g_hwadu.js)
const pgYears=()=>.5+.5*realmIdx();
// v296 나눠 하는 폐관: 쌓은 해 P.pgAcc={r:노리는 경지,y:해}. 경지가 바뀌면 처음부터
const pgAccY=()=>P.pgAcc&&P.pgAcc.r===realmIdx()+1?P.pgAcc.y:0;
const pgLeft=()=>Math.max(0,Math.round((pgYears()-pgAccY())*1000)/1000);
// 이번에 문을 걸어 잠글 해: 남은 해, 그 안에 사건이 닥치면 그 나이까지, 천하대전 중이면 다음 결전의 해까지
function pgSeg(){const left=pgLeft();let y=left,why='',at=null;
  if(typeof storyDueIn==='function'){const a=storyDueIn(left);if(a!=null&&a-realAge()<y){y=a-realAge();why='ev';at=a}}
  if(typeof warOn==='function'&&warOn()){const n=Math.floor(P.age)+1-P.age;if(n<y){y=n;why='war';at=Math.floor(realAge())+1}}
  return{y:Math.max(.001,y),left,why,at}}
const pgYrTxt=y=>{const m=Math.round(y*12);return m<12?`${Math.max(1,m)}달`:m%12?`${Math.floor(m/12)}년 ${m%12}달`:`${m/12}년`};
const hobeop=()=>inOwnSect()||inAcad()||!!P.hob||allies.some(a=>a.kind!=='pet'&&a.kind!=='yasu'&&a.hp>0);
// v153 (사용자): 호법을 은자로 고용한다. 다음 한 번의 폐관을 지킨다 (PG_HOB.cost[다음 경지])
const hobCost=()=>GD.PG_HOB.cost[Math.min(GD.PG_HOB.cost.length-1,realmIdx()+1)];
function hobHire(){if(hobeop()||!pgPlace())return;const c=hobCost();if(P.silver<c){log(`호법을 부를 은자가 모자랍니다 (${c}).`,'info');return}P.silver-=c;P.hob=1;log(`은자 ${c}로 호법을 불렀습니다. 다음 폐관 동안 곁을 지킵니다 (실패해도 가볍게 끝난다).`,'sys');renderTrain()}
// 성공률: 다음 경지가 높을수록 낮다. 호법 +10%, 문턱을 20% 넘긴 기둥마다 +5%, 소환단 +10%. 심법 계열에 따른 가감은 g_realmfx.js. 최대 95%
const PG_BASE=GD.PG_BASE;
// v248 (사용자 2026-11-11): 성공률은 화두로 채운 깨달음이 정한다. 호법·소환단은 실패했을 때 후유증을 덜어 준다 (qiDeviation)
// v266 (사용자 2026-11-13): 깨달음이 다 차도 반드시 성공하지 않는다. 성공 = 상한 top[다음 경지](심법 계열 가감 포함) × 깨달음. 탈마 덤은 그 위에 (g_mara.js)
function pgChance(pill){const r=realmIdx()+1;if(r>=RANKS.length)return 0;const h=hwRate();if(h<=0)return 0;const top=hwTop(r);
  let c=top*h;if(typeof talmaBonus==='function')c+=talmaBonus(r);return clamp(c,.05,Math.max(top,.05))}
// 할 수 없는 까닭 (없으면 '')
function pgWhy(){if(realmIdx()>=RANKS.length-1)return'더 오를 경지가 없다';if(!atWall())return'아직 벽에 닿지 않았다';
  if(inCombat())return'싸움 중';if(!pgPlace())return'문파·내 집·산 정상에서만';if(P.inj>0)return'경맥이 아직 상해 있다';
  if(hwSolved()<1)return'화두를 하나도 풀지 못했다';
  // v296 (사용자 2026-11-30): 사건·천하대전이 다가와도 폐관은 막지 않는다. 그때까지만 하고 잠시 출관한다 (pgSeg). 이미 열린 사건만 먼저 정하게 한다 (폐관 중 흘러가 버리지 않게)
  if(typeof PS==='function'&&P.story){const s=PS();if(s&&s.open)return'먼저 정세창에서 강호의 사건을 정하라'}if(typeof talmaWhy==='function'){const w=talmaWhy(realmIdx()+1);if(w)return w}return''}
function pgSegTxt(){const g=pgSeg(),acc=pgAccY(),tot=pgYears();let t=acc>0?`남은 ${pgYrTxt(g.left)} (${pgYrTxt(acc)}/${pgYrTxt(tot)} 함)`:pgYrTxt(tot);
  if(g.why)t+=` · ${g.why==='ev'?`${g.at}세 강호의 사건`:'다음 결전'} 전에 ${pgYrTxt(g.y)}만 하고 잠시 출관`;return t}
function pgRow(){if(!atWall())return'';const why=pgWhy(),r=realmIdx()+1,pill=(P.mats.소환단||0)>0,busy=trnBusy&&trnBusy.k.startsWith('pg');
  return `<div class="trow"><div class="tname"><b>폐관수련</b> <span class="num gold">${rk(r)}</span><small>${pgPlace()||'안전한 곳 필요'} · ${pgSegTxt()} · 깨달음 ${Math.round(hwRate()*100)}% · 성공 ${Math.round(pgChance()*100)}%${hobeop()?' · 호법':''}</small></div>
    <button type="button" class="btn tbtn${busy?' busy':''}" data-tr="pg"${why||trnBusy?' disabled':''}>${why||(pgSeg().why?`폐관 ${pgAccY()>0?'이어 가기':'들기'} · ${pgYrTxt(pgSeg().y)}`:hwFull()?`벽 깨기 · ${Math.round(pgChance()*100)}%`:`무릅쓰고 벽 깨기 · ${Math.round(pgChance()*100)}%`)}<i class="tcd"></i></button>
    ${pill&&!why&&pgChance()<1?`<button type="button" class="btn tbtn" data-tr="pg2"${trnBusy?' disabled':''}>소환단 먹고 · 후유증 가볍게<i class="tcd"></i></button>`:''}
    ${!hobeop()&&pgPlace()?`<button type="button" class="btn tbtn" data-tr="hob"${trnBusy||P.silver<hobCost()?' disabled':''}>호법 고용 · 은자 ${hobCost()}</button>`:''}</div>`}
function pgStart(k){
  if(trnBusy||P.hp<=0)return;const why=pgWhy();if(why){log(`폐관수련을 할 수 없습니다: ${why}.`,'info');return}
  P.path=null;P.target=null;P.medit=false;P.chan=null;P.qiTraining=true;
  log(`${pgPlace()}에서 문을 걸어 잠그고 폐관에 들었습니다.`,'sys');trnBusy={k,t:0,dur:TRN_DUR[k]};if(typeof progPgStart==='function')progPgStart();renderTrain()}
// 폐관을 마친다: 세월이 흐르고, 벽을 깨거나 주화입마에 빠진다
// v241: 폐관이 끝나는 동안(세월이 흐르며 뜨는 정세 배너 포함) 알림을 붙잡는다. 벽을 깼으면 돌파 연출이 끝난 뒤 한 장으로, 아니면 바로 내보낸다
function pgFinish(pill){if(typeof brkHoldBegin==='function')brkHoldBegin();try{pgFinish0(pill)}finally{if(typeof BRKS!=='undefined'&&!BRKS)brkHoldFlush(false)}}
function pgFinish0(pill){P.qiTraining=false;const why=pgWhy();if(why){log(`폐관수련이 끊겼습니다: ${why}.`,'info');return}
  const r=realmIdx()+1,g=pgSeg(),acc=pgAccY(),yrs=pgYears();
  if(g.why&&g.y<g.left-1e-6){   // v296: 사건·결전 앞에서 잠시 출관한다. 쌓은 해는 남는다
    if(!passYears(g.y+1e-9))return;const done=Math.round((acc+g.y)*1000)/1000;P.pgAcc={r,y:done};
    log(`${g.why==='ev'?`${g.at}세, 강호에 일이 생겨`:'천하대전의 결전이 바뀌어'} 잠시 출관했습니다. 폐관 ${pgYrTxt(done)}/${pgYrTxt(yrs)}. 남은 ${pgYrTxt(yrs-done)}은 수련 창에서 이어 갑니다.`,'sys');
    if(typeof showBanner==='function')showBanner('잠시 출관',`폐관 ${pgYrTxt(done)}/${pgYrTxt(yrs)} · 이어서 할 수 있다`);return}
  const ch=pgChance(pill),soft=!!pill||hobeop();if(pill)P.mats.소환단--;P.hob=0;
  if(!passYears(g.y))return;P.pgAcc=null;
  if((typeof srnd==='function'?srnd():Math.random())<ch){P.realm=r;P.wallN=null;recalc();P.qi=P.maxQi;P.hp=P.maxHp;const bf=brkFx(r);if(!bf)fx.push({t:'lvl',x:P.x,y:P.y,z:P.z||0,life:2});shake=Math.max(shake,.25);   // 경지마다 다른 돌파 연출 (r_fx.js, v163)
    log(`${yrs}년의 폐관 끝에 벽을 깨고 ${rk(r)}의 경지에 올랐습니다.`,'xp');if(bf)log(bf.d,'xp');showBanner('벽을 깨다',`${rk(r)}의 경지${bf?' · '+bf.n:''}`);
    feat(`폐관수련으로 ${rk(r)}의 경지에 올랐다`);P.hw=null;wallCheck();realmGain(r);if(typeof talmaGain==='function')talmaGain(r);runHooks('pgDone',true);return}
  qiDeviation(r,soft);if(typeof talmaFail==='function')talmaFail(r);runHooks('pgDone',false)}   // pgDone: 폐관을 마친 뒤 (붙든 떨어지든, g_suryeon.js)
// 주화입마: 가벼우면 내공 일부를 잃고 경맥이 상한다. 무거우면 기본기도 깎인다. 초절정 이상의 벽에서는 목숨을 잃을 수도 있다.
function qiDeviation(r,soft){const roll=typeof srnd==='function'?srnd():Math.random(),death=r>=4&&!soft?.05:0;   // v248: 호법이 지키거나 소환단을 먹었으면 죽지 않고 가볍게 끝난다
 fx.push({t:'ring',x:P.x,y:P.y,life:.6,max:.6,col:'220,60,60'});shake=Math.max(shake,.3);
  if(roll<death){log('기혈이 역류하여 주화입마에 빠졌습니다. 심맥이 끊어졌습니다.','dmg');feat(`${rk(r)}의 벽 앞에서 주화입마로 쓰러졌다`);die('주화입마');return}
  // 무거운 주화입마의 몫: 기본 30%(죽음 몫 포함), 마공 45%·사공 35%·도가 20% (죽음을 뺀 나머지 중)
  const f=DEV_HEAVY[school()]??(.3-death)/(1-death),heavy=(roll-death)/(1-death)<f&&!inAcad()&&!soft,lost=Math.max(1,Math.ceil(P.qiN*(heavy?.2:.1)));P.qiN=Math.max(0,P.qiN-lost);qiAccAdd(-lost*qiGain());P.qiAcc=Math.max(0,P.qiAcc);
  if(P.qiX)P.qiX=Math.round(P.qiX*.85*10)/10;   // 심법이 덧쌓은 내공도 흩어진다
  P.inj=DAY_SEC*(heavy?1.5:.5);P.injS=heavy?2:1;   // 후유증은 실제 시간으로 예전 길이 그대로 (하루 = 한 달)
  let st='';if(heavy){const ks=STATS.filter(({k})=>P.st[k]>1),s=ks.length?pick(ks):null;if(s){P.st[s.k]--;st=`, ${s.n} -1`}}
  recalc();P.hp=Math.max(1,Math.round(P.hp*.5));P.qi=0;
  const m=`${heavy?'크게 ':''}주화입마에 빠졌습니다. 내공 -${Math.round(lost*qiGain())}${st}. 경맥이 상해 ${heavy?'한 달 반':'보름'} 동안 힘을 다 쓰지 못합니다.`;
  log(m,'dmg');showBanner('주화입마',heavy?'경맥이 크게 상했다':'기혈이 뒤틀렸다');feat(`${rk(r)}의 벽 앞에서 주화입마에 빠졌다`)}
hook('trainTick',dt=>{
  if(P&&P.inj>0){P.inj=Math.max(0,P.inj-dt);if(P.inj===0){P.injS=0;P.injK=null;log('상했던 경맥이 아물었습니다.','sys')}}
  const b=trnBusy;if(b&&b.k.startsWith('pg')){b.t+=dt;const el=TRN.querySelector(`[data-tr="${b.k}"] .tcd`);if(el)el.style.width=Math.min(100,b.t/b.dur*100)+'%';
    if(b.t>=b.dur){trnBusy=null;pgFinish(b.k==='pg2');renderTrain()}}});
hook('mastDone',({s,before})=>{const t=p=>p>=100?4:tierOf(p);if(t(s.p)!==t(before))wallCheck()});
// 인물창의 경지 카드
function realmCard(c){const ri=realmIdx(),r=ri+1,top=r>=RANKS.length,wall=atWall();
  const bars=PILLARS.map(({k,n,d})=>{const v=pillarVal(k),need=top?REALM_NEED[k][ri]:REALM_NEED[k][r],lo=REALM_NEED[k][ri],ok=v>=need;
    const w=top?100:clamp((v-lo)/Math.max(1,need-lo),0,1)*100;
    return `<div class="it"><div>${n} <b class="num ${ok?'good':'gold'}">${v}</b>${top?'':` <small class="dim">/ ${need}</small>`}<span>${d}</span><div class="mbar"><i style="width:${w}%"></i></div></div><div class="ib"></div></div>`}).join('');
  const lk=lacking();
  const msg=top?'무학의 끝에 닿았다.':wall?`<b class="gold">벽에 막혔다.</b> 기본기와 내공은 더 오르지 않는다. 화두를 풀어 깨달음을 채운 뒤 문파·내 집·산 정상에서 폐관수련으로 ${rk(r)}의 벽을 깬다. 깨달음 ${Math.round(hwRate()*100)}% · 성공 ${Math.round(pgChance()*100)}%`
    :`${rk(r)}에 오르려면: ${lk.map(p=>`<span class="bad">${p.lack}</span>`).join(' · ')}`;
  return `<div class="card"><div class="row2"><h4>경지 ${realmName()}</h4><span class="num tag">${top?'최고 경지':`다음 ${rk(r)}`}</span></div>
    <p class="note">경지는 외공·내공·무리 세 기둥이 함께 차야 오른다. 외공과 내공은 다음 경지 문턱까지만 오르고, 벽을 깨야 다시 오른다.</p>
    ${realmCardExtra()}<div class="list">${bars}</div><p>${msg}</p>${wall?hwListHtml():''}
    ${P.inj>0?`<p class="bad">${P.injK==='fight'?'싸움의 내상':'주화입마의 후유증'}: 경맥이 상해 공격력과 운기조식 회복 -${P.injS>=2?30:15}% (${Math.ceil(P.inj/DAY_SEC)}달 남음)</p>`:''}
    <p>내공 심법 <b class="gold">${simCur().n}</b> ${gradeTag(simCur().g)} · 수련 ${P.qiN}회 · 1회 +${simGain()} · 다음 수련에 활력 ${c}${simCur().tr&&simCur().tr.length?` · 특색 ${simTraitHtml(simCur())}`:''}</p>
    <div class="row2"><span class="note">기본기·내공·폐관수련은 수련 창에서 한다.</span>${B('trainwin',wall?'폐관수련하러 (U)':'수련 창에서 수련')}</div>${jwaHtml()}</div>`}
