// ================= v294 진행 보강 (동훈님 2026-11-30 "7번 빼고 다 적용해") =================
// 점검 문서 https://claude.ai/artifact/JrHJV1qkCPQw1M1q5PDmQ1 의 보강안 1~6. 숫자·글은 data/prog.json (PROG·PEV·RBK)
// 1 3막: 2차 대전 뒤(또는 55세) 원로 사건 셋(PEV elder)과 금분세수(die('은거'))
// 2 윤회록: 생을 넘어 남는 것을 한 장에 모으고, 조건을 채우면 G.rbk에 해금이 쌓인다(근골 +1·다시 굴리기·오성·시작 기연·소환단·활력 이월)
// 3 세월 넘기기: 벽에 닿으면 그해에 돌아오기(g_madi.js mdGo), 문턱에 찼다는 예고, 문파 잡무 숙련을 쓸 무공에
// 4 결전 적장: 경지 상한 현경, 2막은 한 단계 더, 생명 60%·30%에서 정예를 부르고 잠시 강기를 두른다
// 5 위험한 자리 저장: 강적과 싸우기 시작할 때·빈사에 저장하고 끝나면 표식을 지운다. 표식이 남은 채 불러오면 달아난 것으로 친다.
//   폐관·주화입마 판정은 저장에 담긴 씨앗(P.rs)으로 굴려 되돌려도 결과가 같다
// 6 승자의 시대: 29·32세 작은 사건(PEV act 2)
// 테스트 tests/t207_prog.js
const PG=GD.PROG,PEVS=GD.PEV||[],RBKS=GD.RBK||[];
// ---- 5. 씨앗 판정 ----
function srnd(){if(!P)return Math.random();let a=(P.rs==null?(P.rs=(Math.random()*4294967296)>>>0):P.rs);a=(a+0x6D2B79F5)>>>0;P.rs=a;
  let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
function progPgStart(){if(P&&P.rs==null)srnd();if(typeof saveGame==='function')saveGame(true)}
// ---- 5. 위험한 자리 저장 ----
const progFoe=()=>mobs.find(m=>m.hp>0&&m.aggro&&!(m.d&&m.d.villager)&&dist(m,P)<7&&(m.warChief||(m.d&&(m.d.boss||m.d.elite))||(m.realm!=null&&m.realm>realmIdx())));
let progCalm=0,progFlee=null,progT=0;
hook('tick',dt=>{if(!P||!playing)return;
  if(progFlee){const f=progFlee;progFlee=null;progFled(f);return}
  if(acadOn())return;   // 무관에서는 쓰러져도 관주가 구한다 (g_academy.js)
  if((progT+=dt)<.5)return;progT=0;
  if(G.duel){if(P.fightMark){P.fightMark=null}return}   // 비무는 목숨을 걸지 않는다
  const e=P.binsa?null:progFoe(),m=P.fightMark;
  if(e||P.binsa){progCalm=0;
    if(!m){P.fightMark={n:e?e.name:'', b:P.binsa?1:0};saveGame(true)}
    else if(P.binsa&&!m.b){m.b=1;saveGame(true)}
    return}
  if(m&&!inCombat()&&(progCalm+=.5)>=PG.safe.calm){P.fightMark=null;progCalm=0;saveGame(true)}});
hook('afterLoad',()=>{if(P&&P.fightMark){progFlee=P.fightMark;P.fightMark=null}});
hook('died',()=>{if(P)P.fightMark=null});
function progFled(f){const S=PG.safe,lv=S.lv[Math.min(S.lv.length-1,diffIdx())]||0,who=f.n?`${f.n}와(과)의 `:'';
  if(lv>=2&&f.b){log(`${who}싸움에서 빈사에 빠진 채 자취를 감췄다. 끝내 일어나지 못했다.`,'dmg');P.lastFoe=f.n||P.lastFoe;die('싸움');return}
  P.fame=Math.max(0,P.fame-S.fame);P.inj=Math.max(P.inj||0,DAY_SEC*S.inj);P.injS=Math.max(P.injS||0,1);let s='';
  if(lv>=1){const l=Math.floor(P.silver*S.silver);P.silver-=l;if(l)s=`, 은자 -${l}`}
  log(`${who}싸움에서 등을 보이고 달아났다. 명성 -${S.fame}${s}. 상처가 덧나 보름 동안 힘을 다 쓰지 못한다.`,'dmg');showBanner('달아나다',f.n||'')}
// ---- 4. 결전 적장 ----
const PCH=PG.chief;
function progChiefRealm(){const a2=P.story&&P.story.act===2?PCH.act2:0;return Math.min(PCH.max,Math.max(PCH.min,realmIdx()+1+a2))}
hook('mobTick',e=>{if(!e.warChief||e.hp<=0)return;const r=e.hp/e.maxHp;e.rly=e.rly||0;
  if(e.rly<PCH.rally.length&&r<=PCH.rally[e.rly]){e.rly++;e.guard=time+PCH.guardT;let n=0;const f=e.fac||(e.d&&e.d.fac);
    for(let i=0;i<PCH.rallyN&&f;i++)if(spawnBand(f,1,Math.max(1,e.y-2),e.y+2,o=>{o.raid=e.raid;o.aggro=true;o.tgt=P}))n++;
    fx.push({t:'ring',x:e.x,y:e.y,life:.7,max:.7,col:'230,200,90'});shake=Math.max(shake,.2);
    log(`${e.name}: "물러서지 마라!" 적장이 강기를 두르고${n?` 정예 ${n}명을 불러들였다`:' 버틴다'}.`,'dmg');showBanner('적장의 호령',e.name)}});
hook('hit',c=>{if(c.e&&c.e.warChief&&c.e.guard>time)c.m*=PCH.guard});
// ---- 3. 세월 넘기기 ----
// 문파 잡무 숙련을 넣을 무공: 쥔 무공이 기본 무공이면 숙련이 가장 높은 다른 무공(문파 무공 먼저)
function mdMastTarget(){const a=art();if(a&&a.id!=='base'&&A(a.id))return a.id;
  const ids=learnedArts().filter(id=>id!=='base'&&ARTS[id]&&!ARTS[id].base&&A(id)&&A(id).p<100);if(!ids.length)return null;
  const sect=P.sect&&SECTS[P.sect]?SECTS[P.sect].arts.map(x=>x.id):[];ids.sort((x,y)=>(sect.includes(y)-sect.includes(x))||A(y).p-A(x).p);return ids[0]}
const mdCapped=()=>{const r=realmIdx()+1;return r<RANKS.length&&pillarVal('oe')>=REALM_NEED.oe[r]&&pillarVal('ne')>=REALM_NEED.ne[r]};
function mdWarn(){return atWall()?PG.md.warnWall:mdCapped()?PG.md.warnCap:''}
const mdStopWall=()=>P.mdSW??PG.md.stopWall;
// ---- 6·1. 작은 사건 (승자의 시대·원로의 시대) ----
const pevS=()=>P.pev||(P.pev={seen:{},q:[],log:[]});
const act3On=()=>{const s=P.story;return !!(s&&s.act===2&&s.flag&&s.flag.warDone)||realAge()>=PG.act3.from};
function pevOk(v){const s=P.story||{};if(v.act&&s.act!==v.act)return false;if(v.before&&realAge()>=v.before)return false;if(v.elder&&!act3On())return false;return true}
function pevTick(){if(!P||acadOn())return;const a=realAge();for(const v of PEVS)if(!pevS().seen[v.id]&&a>=v.age&&pevOk(v)){pevS().seen[v.id]=1;pevS().q.push(v.id);log(`강호의 일: [${v.n}] 왼쪽 위 줄을 눌러 어떻게 할지 고르자.`,'xp');showBanner('강호의 일',v.n)}}
hook('newYear',pevTick);
// 세월 넘기기가 멈출 다음 사건 나이 (g_madi.js mdStop)
function pevNext(){if(!P)return null;const a=realAge();const L=PEVS.filter(v=>!pevS().seen[v.id]&&v.age>a&&(!v.act||(P.story||{}).act===v.act)&&(!v.before||v.age<v.before)&&(!v.elder||act3On()||v.age>=PG.act3.from)).map(v=>v.age);return L.length?Math.min(...L)+(P.age-a):null}
const pevPending=()=>!!(P&&P.pev&&P.pev.q.length);
function pevTrackHtml(){if(!pevPending())return'';const v=PEVS.find(x=>x.id===pevS().q[0]);return v?`<h5 data-pev="1">강호의 일 <small>누르면 고른다</small></h5><div class="sq" data-pev="1">${esc(v.n)}</div>`:''}
function pevOpen(){if(!pevPending())return;const v=PEVS.find(x=>x.id===pevS().q[0]);openPanel('npc',{id:'pev',n:v?v.n:'강호의 일'})}
function pevNeedOk(c){return !c.need||!(c.need.silver&&P.silver<c.need.silver)}
function pevCard(){const v=PEVS.find(x=>x.id===pevS().q[0]);if(!v)return'<p class="note">지금은 처리할 강호의 일이 없다.</p>';
  return `<p class="note">${Math.floor(P.age)}세 · ${esc((typeof endPevPre==='function'?endPevPre(v):'')+v.t)}</p><div class="choice">${v.ch.map((c,i)=>`<button type="button" class="opt" data-act="pevgo:${i}"${pevNeedOk(c)?'':' disabled'}><b>${esc(c.n)}</b><span>${esc(c.d||'')}</span></button>`).join('')}</div>`}
function pevFx(f){if(!f)return'';const o=[];
  if(f.fame){P.fame=Math.max(0,P.fame+f.fame);o.push(`명성 ${f.fame>0?'+':''}${f.fame}`)}if(f.good){P.good+=f.good;o.push(`선업 +${f.good}`)}if(f.evil){P.evil+=f.evil;o.push(`악업 +${f.evil}`)}
  if(f.silver){P.silver=Math.max(0,P.silver+f.silver);o.push(`은자 ${f.silver>0?'+':''}${f.silver}`)}if(f.enl){P.enl=Math.round(((P.enl||0)+f.enl)*100)/100;o.push(`깨달음 +${f.enl}`);if(typeof wallCheck==='function')wallCheck()}
  if(f.merit&&P.sect&&SECTS[P.sect]){addMerit(P.sect,f.merit);o.push(`공적 +${f.merit}`)}
  if(f.pow&&typeof powAdd==='function'){const s=P.story||{},rule=s.rule||[],res=['정','사','마'].filter(x=>!rule.includes(x));
    for(const k in f.pow){const fs=k==='rule'?rule:k==='resist'?res:k==='mine'?[myFac()]:[k];for(const x of fs)powAdd(x,f.pow[k]);if(fs.length)o.push(`${fs.map(x=>FAC4N[x]||x).join('·')}의 힘 ${f.pow[k]>0?'+':''}${f.pow[k]}`)}}
  return o.join(', ')}
function pevGo(i){const id=pevS().q[0],v=PEVS.find(x=>x.id===id),c=v&&v.ch[+i];if(!c||!pevNeedOk(c))return;pevS().q.shift();pevS().log.push({age:Math.floor(P.age),id,n:v.n,c:c.n});
  feat(`${v.n}: ${c.n}`);closePanels();
  if(c.retire){progRetire(true);return}
  if(c.duel){pevDuel(v,c);return}
  const g=pevFx(c.fx);log(`[${v.n}] ${c.n}${g?`. ${g}`:''}.`,'xp');showBanner(v.n,c.n)}
function pevDuel(v,c){const d=c.duel,r=realmIdx(),es=eliteStat(r,d.kh,d.ka),cls=curCls(),ranged=rangedCls(cls),nm=d.foe&&P.iny&&P.iny.foe?`백발의 ${P.iny.foe}`:d.nm;
  G.duel=true;G.pvDuel={id:v.id,c:v.ch.indexOf(c)};for(const o of mobs)if(o.aggro){o.aggro=false;o.tgt=null}
  P.path=null;P.target=null;P.leap=null;P.hp=P.maxHp;P.qi=P.maxQi;
  let ex=P.x+2.4,ey=P.y;if(!walkAt(ex,ey)){ex=P.x-2.4;if(!walkAt(ex,ey)){ex=P.x;ey=P.y+2.4}}
  const e=mkMob(nm,ex,ey,{hp:es.hp,atk:es.atk,def:Math.round(2+r*1.5),hm:es.hm,sp:2.2,reach:ranged?5:cls==='창'?1.8:1.4,ranged:ranged?1:0,el:null,pal:'duelist',hostile:1,aggro:9,duelist:1});
  Object.assign(e,{hp:es.hp,maxHp:es.hp,atk:es.atk,hm:es.hm,duel:1,aggro:true,realm:r,wcls:cls});e.name=nm;
  mobs.push(e);P.target=e;showBanner(v.n,nm);log(`${nm}: "자, 겨뤄 보자."`,'info')}
function pevDuelEnd(win,e){const d=G.pvDuel,v=PEVS.find(x=>x.id===d.id),c=v&&v.ch[d.c];G.duel=false;G.pvDuel=null;mobs=mobs.filter(m=>!m.duel);P.target=null;
  if(!win)P.hp=Math.max(1,Math.round(P.maxHp*.3));const g=win&&c?pevFx(c.win):'';
  log(win?`[${v.n}] 이겼다${g?`. ${g}`:''}.`:`[${v.n}] 졌다. 비무라 목숨은 잃지 않았다.`,win?'xp':'info');showBanner(win?'이기다':'지다',v?v.n:'');feat(`${v?v.n:''} 비무에서 ${win?'이겼다':'졌다'}`)}
hook('gLoaded',()=>{if(G.pvDuel){G.pvDuel=null;G.duel=false}});
// ---- 1. 금분세수 ----
function retireWhy(){if(!(act3On()||realAge()>=PG.act3.retire))return`${PG.act3.retire}세가 넘거나 제2차 천하대전이 끝나야 한다`;
  if(G.duel)return'비무 중';if(inCombat())return'싸움 중';if(typeof warOn==='function'&&warOn())return'천하대전 중이다';return''}
function retireHtml(){if(!P||acadOn()||!(act3On()||realAge()>=PG.act3.retire))return'';const why=retireWhy();
  if(P.rtAsk&&!why)return `<div class="card"><p class="note">금분세수: 대야에 손을 씻고 칼을 내려놓는다. 이 생은 여기서 평온하게 마치고 다음 생으로 넘어간다. 되돌릴 수 없다.</p><div class="row2">${B('rtire:0','그만두기')}${B('rtire2','금분세수한다',{pri:1})}</div></div>`;
  return `<div class="card"><div class="row2"><span class="note"><b>금분세수</b> 원로의 시대다. 칼을 내려놓고 스스로 생을 마칠 수 있다.</span><button type="button" class="btn" data-act="rtire:1"${why?' disabled':''}>${why||'강호를 떠난다'}</button></div></div>`}
function progRetire(force){const why=retireWhy();P.rtAsk=false;if(why&&!force){log(`금분세수할 수 없습니다: ${why}.`,'info');return}
  closePanels();feat('금분세수하고 강호를 떠났다');log(`${P.name}은(는) 대야에 손을 씻고 칼을 내려놓았습니다. 남은 날은 조용히 저물었습니다.`,'sys');die('은거')}
// ---- 2. 윤회록 ----
const rbk=()=>G.rbk||(G.rbk={});
const rbOn=id=>!!(G.rbk&&G.rbk[id]);
function rbTest(r,cause){switch(r.k){case'realm':return realmIdx()>=r.v;case'warWin':return(G.wars||[]).some(w=>w.life===P.lifeNo&&w.me==='승');
  case'found':return P.sect==='own'||!!P.own;case'fall':return P.feats.some(f=>/멸문하는 것을 보았다/.test(f));case'calm':return['천수','좌화','은거'].includes(cause)}return false}
hook('died',(e,cause)=>{const got=[];for(const r of RBKS)if(!rbOn(r.id)&&rbTest(r,cause)){rbk()[r.id]=P.lifeNo;got.push(r.n)}e.rbNew=got;G.rbNew=got});
function rbCard(){const kept=[];
  kept.push(`보상 활력: 이번 생에 번 활력의 ${Math.round(((typeof diffOf==='function'?diffOf().carry:.3)+rbVitAdd())*100)}%와 명성·선업·경지·나이 몫`);
  if(G.past&&G.past.arts&&G.past.arts.length)kept.push(`전생의 무공 ${G.past.arts.length}가지 (요결·제자를 찾으면 숙련 선출발)`);
  kept.push('문파 카드: 생을 거듭할수록 다시 뽑기·한 장 더');kept.push('무림록·은원 장부·강호사');
  const L=RBKS.map(r=>`<p class="note">${rbOn(r.id)?`<b class="gold">열림 ${esc(r.n)}</b> ${esc(r.d)}`:`<span class="dim">잠김</span> ${esc(r.n)} · ${esc(r.c)}`}</p>`).join('');
  const nw=(G.rbNew||[]).length?`<p class="good">이번 생으로 열린 것: ${G.rbNew.map(esc).join(', ')}</p>`:'';
  return `<div class="card"><h4>윤회록 <small class="dim">생을 넘어 남는 것</small></h4>${nw}<p class="note">${kept.map(esc).join(' · ')}</p>${L}</div>`}
const rbVitAdd=()=>rbOn('vit')?.05:0;
const rbPick=()=>rbOn('gg')?1:0;
function rbCreateHtml(){const on=RBKS.filter(r=>rbOn(r.id));if(!on.length)return'';
  return `<p class="note">윤회록: ${on.map(r=>esc(r.n)).join(' · ')}${rbOn('rr')&&!CR.rr?` <button type="button" class="btn" data-s="rbroll">근골 다시 굴리기 (한 번)</button>`:''}</p>`}
hook('lifeBegin',()=>{if(rbOn('book')&&typeof inyBook==='function'){const b=inyBook();if(b){giveItem(b);log(`윤회록: 전생의 기억처럼 ${b.name}을(를) 지니고 태어났다.`,'xp')}}
  if(rbOn('pill')){P.mats.소환단=(P.mats.소환단||0)+1;log('윤회록: 소환단 한 알을 지니고 태어났다.','xp')}G.rbNew=[]});
// ---- 창·단추 ----
$('qtrack').addEventListener('click',e=>{const t=/** @type {HTMLElement} */(e.target);if(!playing||!P||!t.closest('[data-pev]'))return;e.stopPropagation();pevOpen()},true);   // 왼쪽 위 '강호의 일' 줄 (임무창보다 먼저)
hook('npcDlg',c=>{if(c.html!=null)return;if(c.n.id==='pev')c.html=pevCard()});
hook('sectAct',c=>{const a=c.a;if(!/^(pev|rtire|mdsw)/.test(a))return;c.done=true;c.r=true;
  if(a==='pevgo'){pevGo(c.x);c.r=false}
  else if(a==='rtire'){P.rtAsk=c.x==='1'}
  else if(a==='rtire2'){progRetire();c.r=false}
  else if(a==='mdsw'){P.mdSW=!mdStopWall()}});
