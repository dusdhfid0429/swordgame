// ================= 문파 창설 3마디 이어서: 개파 무공 · 지원자와 자질 · 제자 성장 · 월봉 · 장원 습격 (동훈님 2026-11-29) =================
// 계획 문서 https://claude.ai/artifact/3xh6EKd2qud9wukSvm4vEB . 숫자는 data/estate.json (ESTATE.arts·leak·apps·q·grow·ranks·wage·raid)
// - 개파 무공 P.own.arts: 끝 초식까지 익힌 무공 ESTATE.arts개까지. 출사한 문주는 사문 고급 무공·사부 무공을 전하지 못한다(방계의 도리).
//   이탈한 문주는 사문 무공을 고를 수 있지만 고를 때마다 사문 원한 ESTATE.leak (사문 무공 유출). 개파 무공이 많을수록 제자가 빨리 큰다.
// - 지원자 P.own.apps: 현판을 걸면 ESTATE.apps.first명, 해마다 apps.base + 명성/apps.perFame명이 대문에 온다(apps.max까지 기다린다). 자질 하·중·상(ESTATE.q).
// - 성장: 해마다 grow.year × 자질 배율 × (1 + 개파 무공 수 × grow.artK/10) (+ 장경각 있으면 grow.lib). 문주가 장원에 있는 낮에는 grow.teach초마다 grow.teachXp.
//   단계 lv*6 경험마다 한 단계(생명 +30, 공격 +3, discipleXp와 같은 셈). 단계 이름 ESTATE.ranks (삼류·이류·일류·절정).
// - 월봉: 해마다 제자 한 명에 은자 ESTATE.wage. 모자라면 장원 제자 한 명이 떠난다.
// - 습격: 해마다 ESTATE.raid.p 확률로 다음에 장원에 올 때 산적 떼(raid.n + 두목)가 쳐들어와 있다. 상주 제자가 맞서 싸운다(estDefend). 물리치면 명성 raid.fame.
// 테스트 tests/t203_estate2.js
const estArts=()=>P&&P.own?(P.own.arts=P.own.arts||[]):[];
function estRank(d){let n=ESTATE.ranks[0][1];for(const[l,r]of ESTATE.ranks)if(d.lv>=l)n=r;return `${n} 제자 · ${d.lv}단계${d.q!=null?` · 자질 ${ESTATE.q[d.q][0]}`:''}`}
// 경험을 더하고 단계를 올린다. 오른 단계 수를 돌려준다
function estXp(d,v){d.xp=(d.xp||0)+v;let up=0;while(d.xp>=d.lv*6){d.xp-=d.lv*6;d.lv++;d.maxHp+=30;d.atk+=3;up++}
  const a=allies.find(q=>q.did===d.id);if(a&&up){a.lv=d.lv;a.xp=d.xp;a.maxHp=d.maxHp;a.hp=a.maxHp;a.atk=d.atk}else if(a)a.xp=d.xp;return up}
const estQMul=d=>ESTATE.q[d.q!=null?d.q:1][1];
// ---- 지원자 ----
function estApps(n){if(!P||!P.own)return;const A=P.own.apps=P.own.apps||[],used=new Set([...estDis(),...A].map(d=>d.name)),W=ESTATE.q.reduce((s,q)=>s+q[2],0);
  for(let i=0;i<n&&A.length<ESTATE.apps.max;i++){const pool=ESTATE.names.filter(x=>!used.has(x)),name=pool.length?pick(pool):pick(ESTATE.names)+(A.length+2);used.add(name);
    let r=Math.random()*W,q=0;for(;q<ESTATE.q.length-1;q++){r-=ESTATE.q[q][2];if(r<0)break}A.push({name,q})}}
function estAppsHtml(full){const A=P.own.apps||[];if(!A.length)return `<p class="note">대문 앞에 기다리는 지원자가 없다. 해가 바뀌면 명성을 듣고 찾아온다.</p>`;
  return `<h4 style="margin:0">입문 지원자 <small class="dim">입문비 은자 ${ESTATE.recruit}</small></h4><div class="list">${A.map((a,k)=>`<div class="it"><div><b>${esc(a.name)}</b> <small class="dim">자질 ${ESTATE.q[a.q][0]}</small><span>${['몸이 굳었지만 성실하다','쓸 만한 재목이다','뼈대가 남다르다. 크게 될 아이다'][a.q]||''}</span></div><div class="ib">${B('erecruit:'+k,full?'정원이 찼다':P.silver<ESTATE.recruit?`은자 ${ESTATE.recruit} 필요`:'받는다',{pri:1,d:full||P.silver<ESTATE.recruit})}${B('eappx:'+k,'돌려보낸다')}</div></div>`).join('')}</div>`}
// ---- 개파 무공 ----
function estArtWhy(id){const a=ARTS[id];if(!a)return'없는 무공';if(!allLearned(id))return'끝 초식까지 익혀야 전한다';const s=typeof artSect==='function'&&artSect(id),o=P.own;
  if(o&&o.mode==='chul'&&s&&s.id===o.samun){const m=s.arts.find(q=>q.id===id);if(m&&m.hi||a.sabu)return`${s.n}의 비전이라 방계가 전할 수 없다`}return''}
const estArtLeak=id=>{const s=typeof artSect==='function'&&artSect(id),o=P.own;return!!(o&&o.mode==='ital'&&s&&s.id===o.samun)};
function estArtsHtml(){const L=estArts(),cand=Object.keys(P.arts).filter(id=>!L.includes(id)&&ARTS[id]&&allLearned(id)&&!ARTS[id].base);
  const mine=L.map(id=>`<div class="it"><div style="color:rgb(${ARTS[id].ct})">${esc(ARTS[id].n)} ${typeof gradeTag==='function'?gradeTag(ARTS[id].grade):''}<span>제자들이 장원에서 익힌다</span></div><div class="ib">${B('eartx:'+id,'빼기')}</div></div>`).join('');
  const add=L.length>=ESTATE.arts?'':cand.map(id=>{const w=estArtWhy(id),lk=!w&&estArtLeak(id);return `<div class="it"><div style="color:rgb(${ARTS[id].ct})">${esc(ARTS[id].n)}<span>${w||(lk?`<b class="bad">사문 무공 유출: ${esc(SECTS[P.own.samun].n)} 원한이 깊어진다</b>`:'전할 수 있다')}</span></div><div class="ib">${B('eart:'+id,w?'못 전함':'개파 무공으로',{d:!!w})}</div></div>`}).join('');
  return `<h4 style="margin:0">개파 무공 <small class="dim">${L.length}/${ESTATE.arts} · 많을수록 제자가 빨리 큰다</small></h4><div class="list">${mine||'<p class="note">아직 정한 개파 무공이 없다. 끝 초식까지 익힌 무공을 제자에게 전할 수 있다.</p>'}${add}</div>`}
function estArtAdd(id){const L=estArts();if(L.length>=ESTATE.arts||L.includes(id)||estArtWhy(id))return false;L.push(id);
  if(estArtLeak(id)&&typeof repAdd==='function'){repAdd(P.own.samun,0,ESTATE.leak);P.own.pamun=1;log(`사문의 [${ARTS[id].n}]을(를) 제자들에게 전합니다. ${SECTS[P.own.samun].n}의 원한이 깊어졌습니다.`,'dmg')}
  else log(`[${ARTS[id].n}]을(를) ${P.sectName}의 개파 무공으로 정했습니다.`,'xp');return true}
hook('sectAct',c=>{if(!/^(eart|eartx|eappx)$/.test(c.a))return;c.done=true;c.r=true;
  if(c.a==='eart')estArtAdd(c.x);else if(c.a==='eartx'){const L=estArts(),i=L.indexOf(c.x);if(i>=0)L.splice(i,1)}else{const A=P.own&&P.own.apps;if(A&&A[+c.x]){log(`${A[+c.x].name}을(를) 돌려보냈습니다.`,'info');A.splice(+c.x,1)}}});
// ---- 해마다: 월봉 · 성장 · 지원자 · 습격 ----
hook('newYear',()=>{if(!estOf()||!estNamed())return;const D=estDis(),S=estSize(),G2=ESTATE.grow;
  if(D.length){const cost=ESTATE.wage*D.length;if(P.silver>=cost){P.silver-=cost;log(`제자 ${D.length}명의 월봉 은자 ${cost}을(를) 치렀습니다.`,'info')}
    else{const home=D.filter(d=>!d.go),q=home.length?pick(home):null;if(q){D.splice(D.indexOf(q),1);allies=allies.filter(a=>a.did!==q.id);log(`월봉이 모자라 ${q.name}이(가) ${P.sectName}을(를) 떠났습니다.`,'dmg')}}}
  const lib=S&&S.builds.some(b=>b.kit==='library')?G2.lib:0,ups=[];
  for(const d of D){const v=G2.year*estQMul(d)*(1+estArts().length*G2.artK/10)+lib;if(estXp(d,v))ups.push(`${d.name} ${d.lv}단계`)}
  if(ups.length)log(`한 해 수련으로 단계가 오른 제자: ${ups.join(' · ')}`,'xp');
  estApps(ESTATE.apps.base+Math.floor(P.fame/ESTATE.apps.perFame));
  if(D.length&&Math.random()<ESTATE.raid.p)P.own.raid=1});
// 문주가 장원에 있는 낮: 지도
let EST_T=0;
hook('tick',dt=>{if(!P||!estOf()||REG!==estId(estOf().town))return;EST_T+=dt;if(EST_T<ESTATE.grow.teach)return;EST_T=0;if(estNight())return;
  const ups=estDis().filter(d=>!d.go&&estXp(d,ESTATE.grow.teachXp*estQMul(d)));if(ups.length)log(`문주의 지도로 ${ups.map(d=>d.name).join(' · ')}의 단계가 올랐습니다.`,'xp')});
// ---- 습격 ----
function estRaid(){if(!P.own||!P.own.raid)return 0;P.own.raid=0;let made=0;const n=(typeof diffSquad==='function'?diffSquad(ESTATE.raid.n):ESTATE.raid.n)+1;
  for(let i=0;i<80&&made<n;i++){const x=16+Math.random()*9,y=31+Math.random()*5;if(!walkAt(x,y))continue;const e=mkMob(made===n-1?'산적두목':'산적',x,y);if(!e)continue;e.aggro=true;e.angry=1;e.estRaid=1;mobs.push(e);made++}
  if(made){P.own.raidOn=made;showBanner('장원 습격',`산적 ${made}명이 ${estName()}에 쳐들어왔다`);log(`산적 떼가 ${estName()} 대문을 부수고 들어왔습니다! 제자들이 칼을 뽑습니다.`,'dmg')}return made}
hook('enteredRegion',id=>{if(estOf()&&id===estId(estOf().town))setTimeout(()=>{if(playing&&REG===id)estRaid()},400)});
hook('tick',()=>{if(!P||!P.own||!P.own.raidOn||!estOf()||REG!==estId(estOf().town))return;if(mobs.some(m=>m.estRaid&&m.hp>0))return;P.own.raidOn=0;P.fame+=ESTATE.raid.fame;
  log(`산적 떼를 물리쳤습니다. ${estName()}의 이름이 고을에 퍼집니다. 명성 +${ESTATE.raid.fame}`,'xp');showBanner('격퇴',estName())});
hook('leaveRegion',c=>{if(P&&P.own&&P.own.raidOn&&estOf()&&c.from===estId(estOf().town)){P.own.raidOn=0;P.own.raid=1;if(typeof ownRaidLoss==='function')ownRaidLoss()}});   // 물리치지 않고 나가면 다음에 또 와 있다
// 상주 제자: 가까운 적에게 맞선다 (updateAlly 싸움과 같은 셈)
function estDefend(a,dt){let tg=null,bd=1e9;if(G.duel)return false;for(const m of mobs)if(m.hp>0&&!m.duel&&(m.estRaid||m.aggro&&mobFoeP(m))){const d=dist(a,m);if(d<bd&&(m.estRaid||d<8)){bd=d;tg=m}}if(!tg)return false;   // 습격한 산적은 장원 어디에 있든 맞선다
  a.cd=(a.cd||0)-dt;a.hp=Math.min(a.maxHp,a.hp+a.maxHp*.004*dt);
  if(bd<(a.reach||1.3)+.4){a.moving=false;a.fx=(tg.x-a.x)/bd;a.fy=(tg.y-a.y)/bd;if(a.cd<=0){a.cd=a.acd||1.1;a.swing=.24;damage(tg,Math.max(1,Math.round(a.atk*(.9+Math.random()*.2)-(tg.def||0))),.2,0,a)}}
  else if(a.swing>0)a.moving=false;else chase(a,tg,dt,a.sp);return true}
