// ================= 문파 창설 2·3·5마디: 장원 사기 · 현판 · 장원에 사는 제자 (동훈님 2026-11-29) =================
// 동훈님: "문파창설 순서에 장원 구매를 추가하여 제자를 받았을 때 장원에 상주하는 듯 문파를 만드는 과정을 잡아봐. 지금처럼 창설하고 이름 지으면 끝이 아니라"
// 계획 문서 https://claude.ai/artifact/3xh6EKd2qud9wukSvm4vEB , 숫자·배치는 data/estate.json (GD.ESTATE)
// - 1마디(g_found.js 출사·이탈·낭인)를 마치면 문주지만 현판이 없다(P.own.named 0, 이름 '개파 준비 중').
// - 2마디 장원: 성도·고을 관아의 토지 관리인(n.estate)에게서 작은 장원·장원·큰 장원 중 하나를 산다. P.own.est={town,size}.
//   장원 맵 est_<고을>은 그 고을 북쪽 길(ESTATE.gate) 출입구로 드나든다. 맵·전각은 필요할 때 만든다(loadRegion 훅, estBuild).
// - 3마디 현판: 장원 집사(n.estSteward)에게 은자 ESTATE.hyeon을 내고 문파 이름을 정한다. 그래야 제자를 받는다.
// - 5마디 제자: 집사에게 은자 ESTATE.recruit로 받는다. 정원은 장원 크기(cap). 제자 기록 P.own.dis=[{id,name,lv,xp,maxHp,atk,go}].
//   go인 제자(ESTATE.follow명까지)는 동행(따라다니는 동료, a.did). 나머지는 장원에 산다: 장원 맵에 들어오면 동료로 나타나 mode 'res'로
//   낮에는 목인장(dummy) 앞에서 수련하고 밤에는 숙소 앞에서 쉰다(estResTick, g_life updateAlly가 부른다). 장원을 나가면 사라진다.
//   동행이 쓰러지면 죽지 않고 중상을 입고 장원으로 돌아간다. 동행·상주 바꾸기는 장원 집사에게서, 돌려보내기는 어디서든(인물창 제자 칸).
// - 저장: 제자는 P.own.dis에만 적고, 동료 목록(allies) 저장에서는 뺀다(g_life saveGame). 불러오면 동행을 다시 세운다(afterLoad).
//   예전 '내 문파' 저장의 제자(k '제자' 동료)는 동행 제자로 옮긴다. 장원이 없어도 동행은 그대로이고, 새 제자는 장원을 사야 받는다.
// 테스트 tests/t202_estate.js
const ESTATE=GD.ESTATE;
const estId=town=>'est_'+town;
const estOf=()=>P&&P.sect==='own'&&P.own&&P.own.est?P.own.est:null;
const estSize=()=>{const e=estOf();return e?(typeof hsSize==='function'?hsSize(e):ESTATE.size[e.size]):null};   // 하우징 배치가 있으면 그 배치 (g_housing.js)
const estTowns=()=>Object.keys(REGIONS).filter(id=>REGIONS[id].city&&!id.startsWith('in_')&&REGIONS[id].stage);
const estTownName=id=>{const R=REGIONS[id];return R?String(R.name).replace(/ 성도$/,'').replace(/^성도부$/,'성도'):''};
const estDis=()=>P&&P.own?(P.own.dis=P.own.dis||[]):[];
const estNamed=()=>!!(P&&P.sect==='own'&&P.own&&P.own.named);
// 장원 맵과 전각을 만든다 (한 생에 하나)
function estBuild(){const e=estOf();if(!e)return null;const id=estId(e.town);const key=e.town+':'+e.size+(e.ruin&&!e.fixed?':ruin':'')+(e.lay&&e.lay.size===e.size?':'+e.lay.v:'');if(REGIONS[id]&&REGIONS[id].estKey===key)return REGIONS[id];
  for(const k of Object.keys(REGIONS))if(k.startsWith('est_')||k.startsWith('in_est_'))delete REGIONS[k];if(typeof GROUND!=='undefined')delete GROUND[id];/* 같은 id로 다시 지으면 옛 바닥 그림이 남는다 (증축·복구·꾸미기) */
  const T=REGIONS[e.town],S=estSize(),th=T&&T.stage&&T.stage.th||'manor',ru=e.ruin&&!e.fixed,nm=e.ruin&&SECTS[e.ruin]?`${SECTS[e.ruin].n} 옛터`:`${estTownName(e.town)} ${S.n}`;   // 멸문 폐허 인수 (g_estate3.js): 복구 전엔 낡은 건물
  const c={id,name:nm,th,seed:5300+e.town.length*41+Object.keys(ESTATE.size).indexOf(e.size)*7,yard:S.yard,yardG:S.yardG??4,fence:S.fence,deco:S.deco,lamps:S.lamps,builds:S.builds.map(b=>ru&&b.form!=='gatehouse'?{...b,form:'ruin'}:{...b})};
  const R={name:nm,theme:th,size:40,h:40,stage:c,est:e.town,estKey:key,gen:()=>genStage(c),bake:()=>bakeHQ(th),zone:(x,y)=>x>=S.yard[0]&&x<=S.yard[2]&&y>=S.yard[1]&&y<=S.yard[3]?`${estName()} 마당`:`${nm} 앞길`,
    spawns:[],bosses:[],npcs:[{id:'est_steward',estSteward:1,n:'장원 집사',x:S.steward[0],y:S.steward[1],pal:'keeper'}],
    gates:[{x:20.5,y:38.6,to:e.town,tx:ESTATE.gate[0],ty:ESTATE.gate[1]+1.6,label:REGIONS[e.town]?REGIONS[e.town].name:'고을'}]};
  REGIONS[id]=R;c.builds.forEach((b,i)=>{if(b.door)hallAdd(id,i,b,b.n,[],{kit:b.k==='main'?'esthome':b.kit})});return R}
const estName=()=>estNamed()?P.sectName:`${P.name} 장원`;
// 고을의 장원 출입구: 내 장원이 있는 고을에만 둔다 (다른 생·다른 저장의 것은 걷어 낸다)
hook('loadRegion',c=>{if(!P)return;const e=estOf();
  if(/^(in_)?est_/.test(c.id)){if(!e||!c.id.includes(estId(e.town))){c.id=e?e.town:nearestCapital(P.reg||'gaebong');P.x=ESTATE.gate[0];P.y=ESTATE.gate[1]+1.6}else estBuild()}
  const R=REGIONS[c.id];if(!R||!R.city)return;R.gates=R.gates.filter(g=>!/^est_/.test(g.to)||e&&g.to===estId(e.town));
  if(e&&e.town===c.id&&!R.gates.some(g=>g.to===estId(e.town))){estBuild();R.gates.push({x:ESTATE.gate[0],y:ESTATE.gate[1],to:estId(e.town),tx:20.5,ty:36.2,label:estName()})}
  const g=e&&R.gates.find(q=>q.to===estId(e.town));if(g)g.label=estName()});
// ---- 2마디: 토지 관리인 (성도·고을 관아 안) ----
for(const t of estTowns()){const H=REGIONS[hallId(t,1)];if(!H)continue;const w=H.hall.w;H.npcs.push({id:'estate',estate:t,n:`${estTownName(t)} 토지 관리인`,x:Math.floor(w/2)+.5,y:4.4,pal:'officer'})}
function estWhy(size){const S=ESTATE.size[size];if(!S)return'없는 매물';if(P.sect!=='own')return'자기 문파를 세운 문주만 장원을 산다';if(estOf())return'이미 장원이 있다';if(P.silver<S.price)return`은자 ${S.price} 필요`;return''}
function estateDlg(n){const e=estOf(),t=n.estate;
  if(e)return `<p class="note">"${e.town===t?`이 고을 북쪽 길 끝의 ${ESTATE.size[e.size].n}이 문주님 것입니다.`:`문주님 장원은 ${estTownName(e.town)}에 있지요.`}"</p>`;
  const rows=Object.entries(ESTATE.size).map(([k,S])=>{const w=estWhy(k);return `<div class="it"><div><b>${S.n}</b><span>은자 ${S.price} · 제자 ${S.cap}명이 살 수 있다 · ${S.builds.filter(b=>b.door).map(b=>b.n).join('·')}</span></div><div class="ib">${B('ebuy:'+t+':'+k,w||'산다',{d:!!w})}</div></div>`}).join('');
  const ru=typeof estRuinRows==='function'?estRuinRows(t):'';
  return `<p class="note">"${P.sect==='own'?`문파를 여실 터를 찾으시는군요. ${estTownName(t)} 북쪽에 담을 두른 장원 터가 있습니다.`:'장원은 문파를 세운 분께만 팝니다. 제자를 들일 곳이 필요한 분들이지요.'}"</p><div class="list">${rows}${ru}</div>`}
function estBuy(t,size){if(estWhy(size)||!REGIONS[t]||!REGIONS[t].city)return false;const S=ESTATE.size[size];P.silver-=S.price;P.own.est={town:t,size,y:Math.floor(realAge())};estBuild();
  log(`${estTownName(t)}에 ${S.n}을(를) 샀습니다. 고을 북쪽 길로 들어갑니다.${estNamed()?'':' 장원 집사에게 현판을 거세요.'}`,'xp');showBanner('장원',`${estTownName(t)} ${S.n}`);feat(`${estTownName(t)}에 장원을 마련했다`);return true}
// ---- 3·5마디: 장원 집사 ----
function estStewardDlg(){const S=estSize(),D=estDis();if(!S)return '<p class="note">"주인 없는 장원입니다."</p>';
  if(typeof estRuinHtml==='function'&&estOf().ruin&&!estOf().fixed)return estRuinHtml();
  if(!estNamed())return `<p class="note">"문주님, 대문에 현판부터 거셔야 사람들이 문파로 압니다. 현판이 걸리면 입문하려는 이들이 찾아옵니다."</p><div class="row2"><span class="note">현판 걸기: 문파 이름을 정한다.</span>${B('ehyeon',P.silver<ESTATE.hyeon?`은자 ${ESTATE.hyeon} 필요`:`현판 걸기 · 은자 ${ESTATE.hyeon}`,{pri:1,d:P.silver<ESTATE.hyeon})}</div>`;
  const go=D.filter(d=>d.go).length,full=D.length>=S.cap;
  const rows=D.map((d,i)=>`<div class="it"><div><b>${esc(d.name)}</b> <small class="dim">${typeof estRank==='function'?estRank(d):'제자 '+d.lv+'단계'} · ${d.go?'동행':'장원에서 수련'}</small><span>생명 ${d.maxHp} · 공격 ${d.atk}</span></div><div class="ib">${d.away?'<small class="dim">파견 중</small>':B('edgo:'+i,d.go?'장원에 남긴다':'데려간다',{d:!d.go&&go>=ESTATE.follow})+(!d.go&&typeof estSendBtn==='function'?estSendBtn(d):'')}</div></div>`).join('');
  return `<p class="note">"${esc(P.sectName)}의 장원입니다. 제자 ${D.length}명이 ${S.n}에 머뭅니다. 낮에는 연무장에서 수련하고 밤에는 숙소에서 쉬지요."</p>
    ${typeof estUpHtml==='function'?estUpHtml():''}${typeof kpHtml==='function'?kpHtml():''}${typeof estArtsHtml==='function'?estArtsHtml():''}${typeof estAppsHtml==='function'?estAppsHtml(full):''}
    <h4 style="margin:0">제자 <small class="dim">${D.length}/${S.cap} · 동행 ${go}/${ESTATE.follow} · 월봉 해마다 은자 ${ESTATE.wage*D.length}</small></h4><div class="list">${rows||'<p class="note">아직 제자가 없습니다.</p>'}</div>`}
hook('npcDlg',c=>{if(c.html!=null)return;if(c.n.estate)c.html=estateDlg(c.n);else if(c.n.estSteward)c.html=estStewardDlg()});
// 개봉 토지 관리인 (동훈님 2026-11-30 "개봉에 집을 산 경우에 개파를 해도 장원을 살수가 없어"): 개봉은 고을 맵이 아니라 장원 터가 없고,
// 개봉 토지 관리인(id 'land')은 집터만 팔아 집을 지은 뒤엔 할 말이 없었다. 문파를 세웠으면 집과 상관없이 하남 고을(정주·낙양·여남) 장원과 옛터를 이어서 판다
function estGaebongHtml(){if(!P||P.sect!=='own')return'';const e=estOf();
  if(e)return `<h4 style="margin:8px 0 0">장원</h4><p class="note">"문주님 장원은 ${estTownName(e.town)} 북쪽 길 끝에 있지요."</p>`;
  const T=estTowns().filter(t=>provOf(t)==='henan');if(!T.length)return'';
  const rows=T.map(t=>`<div class="it"><div><b>${estTownName(t)} 북쪽 장원 터</b><span>${Object.values(ESTATE.size).map(S=>`${S.n} ${S.price}`).join(' · ')} · 그 고을 관아에서도 판다</span></div><div class="ib">${Object.keys(ESTATE.size).map(k=>{const w=estWhy(k);return B('ebuy:'+t+':'+k,w?ESTATE.size[k].n+' · '+w:ESTATE.size[k].n,{d:!!w})}).join('')}</div></div>`+(typeof estRuinRows==='function'?estRuinRows(t):'')).join('');
  return `<h4 style="margin:8px 0 0">문파를 열 장원</h4><p class="note">"개봉 성안엔 장원을 들일 땅이 없소. 하남 고을의 장원 터를 대신 거간해 드리지. 집은 집대로 두셔도 되오."</p><div class="list">${rows}</div>`}
hook('npcDlg',c=>{if(c.html!=null||c.n.id!=='land'||!P||P.sect!=='own')return;c.html=pNpcBase(c.n)+estGaebongHtml()});
function estHyeon(){if(!estOf()||estNamed()||P.silver<ESTATE.hyeon||(estOf().ruin&&!estOf().fixed))return false;const v=prompt('현판에 새길 문파 이름',P.name[0]+'가장');if(!v||!v.trim())return false;
  P.silver-=ESTATE.hyeon;P.sectName=v.trim().slice(0,10);P.own.named=1;const R=REGIONS[estId(P.own.est.town)];
  if(typeof estApps==='function')estApps(ESTATE.apps.first);log(`장원 대문에 '${P.sectName}' 현판을 걸었습니다. 입문하려는 이들이 벌써 대문 앞에 왔습니다.`,'xp');showBanner('개파',P.sectName);feat(`${P.sectName}의 현판을 걸었다`);return true}
// 지원자 k를 받는다 (지원자는 g_estate2.js estApps가 해마다 세운다)
function estRecruit(k){const S=estSize(),D=estDis(),A=P.own&&P.own.apps||[],ap=A[k|0];if(!S||!estNamed()||!ap||D.length>=S.cap||P.silver<ESTATE.recruit)return false;P.silver-=ESTATE.recruit;A.splice(k|0,1);
  const d={id:(P.own.did=(P.own.did||0)+1),name:ap.name,q:ap.q,lv:1,xp:0,maxHp:120,atk:9,go:false};D.push(d);
  log(`${ap.name}(자질 ${ESTATE.q[ap.q][0]})이(가) ${P.sectName}에 입문했습니다. 장원에서 수련합니다.`,'xp');if(REG===estId(P.own.est.town))estSync();return true}
// 동행 ↔ 상주
function estGo(i,on){const D=estDis(),d=D[i];if(!d)return false;if(on&&!d.go&&D.filter(q=>q.go).length>=ESTATE.follow)return false;d.go=!!on;estSync();
  log(on?`${d.name}이(가) 문주를 따라나섭니다.`:`${d.name}이(가) 장원으로 돌아갑니다.`,'info');return true}
hook('sectAct',c=>{if(!/^(ebuy|ehyeon|erecruit|edgo|edback)$/.test(c.a))return;c.done=true;c.r=true;
  if(c.a==='ebuy')estBuy(c.x,c.y);else if(c.a==='ehyeon')estHyeon();else if(c.a==='erecruit')estRecruit(+c.x||0);
  else if(c.a==='edgo'){const d=estDis()[+c.x];if(d&&REG===(estOf()?estId(estOf().town):''))estGo(+c.x,!d.go)}
  else if(c.a==='edback'){const i=estDis().findIndex(d=>d.id===+c.x);if(i>=0)estGo(i,false)}});
// ---- 동료로 세우기 ----
const estAlly=(d,x,y)=>{const a=mkAlly('disciple',d.name,x,y);Object.assign(a,{did:d.id,lv:d.lv,xp:d.xp,maxHp:d.maxHp,hp:d.maxHp,atk:d.atk});return a};
// 지금 맵에 맞게 동행·상주 동료를 맞춘다
function estSync(){if(!P)return;const D=estDis(),here=estOf()&&REG===estId(estOf().town),S=estSize();
  allies=allies.filter(a=>!a.did||D.some(d=>d.id===a.did&&!d.away&&(d.go||here)));
  for(const a of allies)if(a.did){const d=D.find(q=>q.id===a.did);if(d.go&&a.mode==='res'){a.mode='follow';a.res=0}else if(!d.go&&here&&a.mode!=='res'){a.mode='res';a.res=1;a.goal=null}}
  D.forEach((d,i)=>{if(d.away||allies.some(a=>a.did===d.id))return;if(d.go){allies.push(estAlly(d,P.x+(i%2?.8:-.8),P.y+.6));return}
    if(!here||allies.filter(q=>q.res).length>=ESTATE.show)return;const sp=estSpot(i,S),a=estAlly(d,sp.x,sp.y);a.mode='res';a.res=1;allies.push(a)});
  if(typeof recalc==='function')recalc()}
// 상주 제자 i의 자리: 낮에는 목인장 앞, 밤에는 숙소 앞
function estSpot(i,S,night){S=S||estSize();if(!S)return{x:P.x,y:P.y};if(night){const r=S.rest[i%S.rest.length];return{x:r[0]+(Math.floor(i/S.rest.length)%3-1)*.7,y:r[1]+Math.floor(i/S.rest.length/3)*.6}}
  const dm=S.deco.filter(q=>q[2]==='dummy'),q=dm[i%dm.length],k=Math.floor(i/dm.length);return{x:q[0]+.5+(k%2?.7:-.7)*Math.min(1,k),y:q[1]+1.5+Math.floor(k/2)*.6}}
const estNight=()=>typeof darkLvl==='function'&&darkLvl()>ESTATE.night;
// 상주 제자의 일과 (g_life.js updateAlly가 a.mode==='res'면 이것만 부른다)
function estResTick(a,dt){const S=estSize(),D=estDis(),i=D.findIndex(d=>d.id===a.did);if(!S||i<0){a.moving=false;return}
  if(typeof estDefend==='function'&&estDefend(a,dt))return;   // 장원에 쳐들어온 적과 싸운다 (g_estate2.js)
  const night=estNight(),t=estSpot(i,S,night),d=Math.hypot(t.x-a.x,t.y-a.y);a.hp=Math.min(a.maxHp,a.hp+a.maxHp*.05*dt);
  if(d>.25){const sp=1.6;a.moving=true;a.fx=(t.x-a.x)/d;a.fy=(t.y-a.y)/d;const nx=a.x+a.fx*Math.min(d,sp*dt),ny=a.y+a.fy*Math.min(d,sp*dt);if(walkAt(nx,ny)){a.x=nx;a.y=ny}else{a.x=t.x;a.y=t.y}return}
  a.moving=false;if(night){a.fx=0;a.fy=1;return}
  a.fx=0;a.fy=-1;a.cd=(a.cd||0)-dt;if(a.cd<=0){a.cd=1.1+Math.random()*.8;a.swing=.24}}
// 동행 제자의 성장(discipleXp)을 기록에 옮긴다
hook('allyTick',a=>{if(!a.did||!P||!P.own)return;const d=estDis().find(q=>q.id===a.did);if(d){d.lv=a.lv;d.xp=a.xp;d.maxHp=a.maxHp;d.atk=a.atk}});
// 동행이 쓰러지면 중상을 입고 장원으로 (장원이 없으면 쉬다가 다시 따라온다)
hook('allyDown',a=>{if(!a.did)return;const d=estDis().find(q=>q.id===a.did);if(!d)return;if(estOf()){d.go=false;log(`${d.name}이(가) 중상을 입고 장원으로 실려 갔습니다.`,'dmg')}else setTimeout(()=>{if(playing&&d.go&&!allies.some(q=>q.did===d.id))allies.push(estAlly(d,P.x+.6,P.y+.4))},30000)});
hook('regionLoaded',()=>{if(P&&P.own)estSync()});
hook('enteredRegion',()=>{if(!P||!P.own)return;const S=estSize(),here=estOf()&&REG===estId(estOf().town),D=estDis();
  if(here)for(const a of allies)if(a.res){const i=D.findIndex(d=>d.id===a.did),sp=estSpot(i,S,estNight());a.x=sp.x;a.y=sp.y}});
// 불러오기: 동행 다시 세우기, 예전 저장의 제자 옮기기
hook('afterLoad',()=>{if(!P||P.sect!=='own')return;if(!P.own)P.own={legacy:1,named:1,fac:null,y:Math.floor(realAge())};if(P.own.named==null)P.own.named=1;
  const D=estDis();for(const a of allies.filter(a=>a.kind==='disciple'&&!a.did&&a.k==='제자')){const d={id:(P.own.did=(P.own.did||0)+1),name:a.name,lv:a.lv||1,xp:a.xp||0,maxHp:a.maxHp||120,atk:a.atk||9,go:true};D.push(d);a.did=d.id}
  allies=allies.filter(a=>!(a.kind==='disciple'&&a.k==='제자'&&!a.did));estSync()});
// ---- 창 ----
// 맹 창 아래 내 문파 칸 (g_sect ownSectHtml)
function estOwnHtml(){const e=estOf(),S=estSize(),D=estDis(),tag=typeof foundTag==='function'?foundTag():'';
  const head=`${estNamed()?`<b>${esc(P.sectName)}</b>의 문주`:'개파 준비 중'}${tag?` <small class="dim">${tag}</small>`:''}`;
  const steps=[['사문 정리',true],['장원 마련',!!e],['현판',estNamed()],['제자',D.length>0],['개파대전',!!P.own.recog]].map(([n,o],i)=>`${o?'<b class="good">●</b>':'<span class="dim">○</span>'} ${i+1} ${n}`).join(' · ');
  const now=!e?'성도·고을 관아나 개봉의 토지 관리인에게서 장원을 산다.':!estNamed()?`${estTownName(e.town)} 장원의 집사에게 현판을 건다.`:`${estTownName(e.town)} ${S.n} · 제자 ${D.length}/${S.cap}${typeof ownOut==='function'&&estNamed()?` · 외문 제자 ${ownOut()}`:''} · 동행 ${D.filter(d=>d.go).length}/${ESTATE.follow}. 제자는 장원 집사에게서 받는다.`;
  return `<div class="row2"><span class="note">${head}<br>${steps}<br>${now}</span>${e&&REG!==estId(e.town)?B('goto:'+e.town,`${estTownName(e.town)} 가기 · 은자 ${CITY_FEE}`,{d:P.silver<CITY_FEE||REG===e.town}):''}</div>`}
// 인물창 제자 칸 (g_ui.js)
function estDisCard(){const D=estDis();if(!D.length)return '';const S=estSize();
  return D.map(d=>`<div class="it"><div><b>${esc(d.name)}</b> <small class="dim">${typeof estRank==='function'?estRank(d):'제자 '+d.lv+'단계'} · ${d.go?'동행':'장원'}</small><span>생명 ${d.maxHp} · 공격 ${d.atk}</span></div><div class="ib">${d.go&&S?B('edback:'+d.id,'장원으로'):''}</div></div>`).join('')}
