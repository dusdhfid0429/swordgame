// ================= 폐관: 네 갈래 (v296, 동훈님 2026-11-30) =================
// "벽을 깨는 것과 폐관을 별도로 두고 폐관은 그 자체를 컨텐츠로 하자" "폐관을 들어갈 때 위의 것 중 선택" "1,4번만 시간이 흐르게, 세월 넘기기에서 (폐관 수련) 제거"
// - 벽 깨기는 수련 창의 따로 된 줄 (g_realm.js pgRow). 세월이 흐르지 않는다.
// - 폐관(이 파일)은 문파·내 집·산 정상·무관 폐관실(pgPlace)에서 수련 창의 '폐관 들기'로 들어가 네 갈래 가운데 하나를 고른다.
//   1 깊은 수련 : 세월을 쓴다. 다음 정세 사건·수련기 마디·강호의 일 앞까지(mdStop)만 들어간다. 내공·기본기(활력 어림)·깨달음·숙련.
//   2 심마 시련 : 세월이 흐르지 않는다. 내면 세계에서 내 그림자와 겨룬다(비무, 목숨은 잃지 않음). 이기면 깨달음과 화두 진척, 지면 가벼운 주화입마. 한 해 한 번.
//   3 화두 참구 : 세월이 흐르지 않는다. 벽 앞의 화두를 활력을 들여 붙잡고 궁리한다. 화두마다 한 단계에 한 번, 목표의 일부만 (참구만으로 다 풀 수는 없다).
//   4 참오·창안 : 무공서 참오(세월 없음)와 무공 창안(세월을 쓴다, 다음 정세 사건 앞까지만으로 줄어든다, g_create.js mkYrs).
// 열려 있는 정세 사건이 있으면 세월을 쓰는 길은 먼저 고르게 한다 (세월이 흐르며 선택이 저절로 흘러가지 않게). 수치 data/pgw.json PGW
const PGW=GD.PGW;
let pgwView='home',pgwLast=null;
// 세월을 쓰는 길을 막는 까닭 ('' 이면 된다)
function pgwTimeWhy(){if(typeof acadOn==='function'&&acadOn())return'무관을 마쳐야 한다';
  if(typeof warOn==='function'&&warOn())return'천하대전 중이다';
  if(P.story&&typeof PS==='function'){const s=PS();if(s&&s.open)return'먼저 정세창에서 강호의 사건을 정하라'}
  if(typeof pevPending==='function'&&pevPending())return'강호의 일을 먼저 처리하자';return''}
// 다음 일까지 남은 해 (세월 넘기기와 같은 멈춤: 수련기 마디·첫 사건·다음 사건·천하대전·강호의 일)
const pgwGap=()=>Math.max(0,(typeof mdStop==='function'?mdStop():P.age+PGW.deep.yrs[PGW.deep.yrs.length-1])-P.age);
const pgwYrTxt=y=>{const m=Math.round(y*12);return m<12?`${Math.max(1,m)}달`:m%12?`${Math.floor(m/12)}년 ${m%12}달`:`${m/12}년`};
function pgwWhy(){if(!P)return'';if(inCombat())return'싸움 중';if(G.duel)return'비무 중';if(!pgPlace())return pgWhere();return''}
// 수련 창 줄
function pgwRow(){const why=pgwWhy();
  return `<div class="trow"><div class="tname"><b>폐관</b><small>${pgPlace()||pgSpots().join('·')} · 깊은 수련 · 심마 시련 · 화두 참구 · 참오·창안${typeof mkReady==='function'&&mkReady()?' · <b class="gold">창안 가능</b>':''}</small></div>
    <button type="button" class="btn tbtn" data-tr="pgw"${why||trnBusy?' disabled':''}>${why||'폐관 들기'}</button></div>`}
function pgwOpen(v='home'){if(!P||!playing)return;const why=pgwWhy();if(why){log(`폐관에 들 수 없습니다: ${why}.`,'info');return}pgwView=v;pgwLast=null;openPanel('npc',{id:'pgw',n:'폐관'})}
// ---- 1. 깊은 수련 ----
// 고를 해: 정해진 길이 가운데 다음 일 앞까지 드는 것 + '다음 일까지 꽉' (한 달 이상 남았으면)
function deepYears(){const gap=pgwGap(),L=PGW.deep.yrs.filter(y=>y<=gap+1e-6);if(gap>=1/12&&gap<=PGW.deep.yrs[PGW.deep.yrs.length-1]&&!L.some(y=>Math.abs(y-gap)<1/24))L.push(gap);return L}
function deepGainTxt(y){const D=PGW.deep,o=[`수련 활력 ${Math.round(mdVit()*y*D.vit)}`,`깨달음 +${+(D.enl*y).toFixed(2)}`];const mid=deepMast();if(mid)o.push(`[${ARTS[mid].n}] 숙련 +${D.mast*y}`);return o.join(' · ')}
const deepMast=()=>{const id=typeof mdMastTarget==='function'?mdMastTarget():(art()&&art().id!=='base'?art().id:null);return id&&ARTS[id]&&A(id)?id:null};
function deepGo(y){const D=PGW.deep;if(pgwWhy()||pgwTimeWhy())return;{const L=deepYears(),m=L.find(v=>Math.abs(v-y)<1/48);if(m==null)return;y=m}
  const snap=mdSnap(),h0=logHist.length,age0=P.age,mid=deepMast(),gap=pgwGap();let done=0,alive=true,why='';
  log(`${pgPlace()}에서 문을 걸어 잠그고 깊은 수련에 들었습니다.`,'sys');
  while(done<y-1e-9){const s=Math.min(1,y-done),w0=atWall();alive=passYears(s+(done+s>=gap-1e-6?1e-9:0));done+=s;   // 1e-9: 다음 일의 나이를 확실히 넘겨 그 일이 열리게 (부동소수 오차)

    P.enl=Math.round(((P.enl||0)+D.enl*s)*100)/100;
    if(mid&&A(mid))A(mid).p=typeof kyulAdd==='function'?kyulAdd(mid,A(mid).p,D.mast*s):Math.min(100,A(mid).p+D.mast*s);
    mdTrain(Math.round(mdVit()*s*D.vit));
    if(alive===false||!playing||P.hp<=0)break;
    if(!w0&&atWall()&&done<y-1e-9){why='벽에 닿아';break}}
  recalc();if(typeof wallCheck==='function')wallCheck();feat(`${pgwYrTxt(done)} 동안 깊은 수련으로 폐관했다`);runHooks('pgwDone','deep');
  const news=logHist.slice(h0).filter(l=>l.c!=='info').map(l=>l.t).slice(-(typeof MADI!=='undefined'?MADI.news:8));
  pgwLast={k:'deep',y:done,age0:Math.floor(age0),snap,now:mdSnap(),news,back:why?`${why} ${pgwYrTxt(done)} 만에 출관했다.`:''};
  if(alive!==false&&P.hp>0&&playing){pgwView='result';openPanel('npc',{id:'pgw',n:'폐관'})}}
function deepHtml(){const tw=pgwTimeWhy(),L=deepYears(),D=PGW.deep,gap=pgwGap();
  if(tw)return `<p class="note bad">지금은 세월을 쓰는 폐관에 들 수 없다: ${esc(tw)}.</p>`;
  if(!L.length)return `<p class="note">다음 일이 코앞이라 깊은 수련에 들 틈이 없다. 일을 치른 뒤에 들자.</p>`;
  const nx=typeof mdNextTxt==='function'?mdNextTxt(P.age+gap):'';
  return `<p class="note">${esc(D.d)} 다음 일${nx?`(${esc(nx)})`:''}까지 <b class="gold">${pgwYrTxt(gap)}</b>. 그 앞까지만 들어간다. 벽에 닿으면 그해에 나온다.</p>
    <div class="choice">${L.map(y=>`<button type="button" class="opt" data-act="pgwdeep:${y}"><b>${PGW.deep.yrs.includes(y)?pgwYrTxt(y):`다음 일까지 · ${pgwYrTxt(y)}`}</b><span class="dim">${deepGainTxt(y)}</span></button>`).join('')}</div>`}
// ---- 2. 심마 시련 ----
function shimWhy(){if(P.inj>0)return'경맥이 아직 상해 있다';if(P.shimY===Math.floor(realAge()))return'올해는 이미 심마와 겨뤘다';return''}
function shimGo(){if(pgwWhy()||shimWhy())return;const S=PGW.shim,r=realmIdx(),es=eliteStat(r,S.kh,S.ka),cls=curCls(),ranged=rangedCls(cls);
  P.shimY=Math.floor(realAge());closePanels();
  G.duel=true;G.pgDuel={x:P.x,y:P.y};for(const o of mobs)if(o.aggro){o.aggro=false;o.tgt=null}
  P.path=null;P.target=null;P.leap=null;P.hp=P.maxHp;P.qi=P.maxQi;
  let ex=P.x+2.4,ey=P.y;if(!walkAt(ex,ey)){ex=P.x-2.4;if(!walkAt(ex,ey)){ex=P.x;ey=P.y+2.4}}
  const nm=`심마 · ${P.name}의 그림자`;
  const e=mkMob(nm,ex,ey,{hp:es.hp,atk:es.atk,def:Math.round(2+r*1.5),hm:es.hm,sp:2.2,reach:ranged?5:cls==='창'?1.8:1.4,ranged:ranged?1:0,el:null,pal:'duelist',hostile:1,aggro:9,duelist:1});
  Object.assign(e,{hp:es.hp,maxHp:es.hp,atk:es.atk,hm:es.hm,duel:1,aggro:true,realm:r,wcls:cls,shim:1});e.name=nm;
  mobs.push(e);P.target=e;shimFx(true);fx.push({t:'ring',x:P.x,y:P.y,life:.8,max:.8,col:'120,90,200'});
  showBanner('심마 시련','내 안의 그림자가 일어선다');log('눈을 감자 내 안의 그림자가 일어섰다. 이기면 깨달음을 얻고, 지면 심마에 휘둘린다.','info')}
// 내면 세계: 화면을 잿빛으로 가라앉힌다
function shimFx(on){const c=document.getElementById('game');if(c)c.style.filter=on?PGW.shim.filter:'';document.body.classList.toggle('shim-on',!!on)}
function shimEnd(win){const S=PGW.shim;G.duel=false;G.pgDuel=null;mobs=mobs.filter(m=>!m.duel);P.target=null;shimFx(false);
  if(win){gainEnl(S.enl,'심마를 꺾었다.');let hw='';const h=typeof hwGet==='function'?hwGet():null;
    if(h){const x=h.l.filter(hwOpenX).sort((a,b)=>b.c/b.g-a.c/a.g)[0];if(x){const d=Math.max(1,Math.ceil(x.g*S.hw));hw=` 화두 [${hwDef(x.id).n}] +${d}`;hwAdd(x.id,d)}}
    log(`내 안의 그림자를 꺾었습니다. 깨달음 +${S.enl}.${hw}`,'xp');showBanner('심마를 꺾다','마음이 맑아졌다');feat('폐관 중 심마를 꺾었다')}
  else{P.hp=Math.max(1,Math.round(P.maxHp*.3));P.inj=DAY_SEC*S.inj;P.injS=1;recalc();
    log(`그림자에게 졌습니다. 심마에 휘둘려 가볍게 주화입마에 빠졌습니다. 경맥이 상해 한동안 힘을 다 쓰지 못합니다.`,'dmg');showBanner('심마에 지다','가벼운 주화입마')}
  runHooks('pgwDone','shim')}
hook('tick',()=>{const t=G.pgDuel;if(!t||!P||!playing)return;if(Math.hypot(P.x-t.x,P.y-t.y)>9){log('폐관 자리를 벗어나 심마에 졌습니다.','dmg');duelEnd(false)}});
hook('gLoaded',()=>{if(G.pgDuel){G.pgDuel=null;G.duel=false;mobs=mobs.filter(m=>!m.shim)}shimFx(false)});
function shimHtml(){const S=PGW.shim,w=shimWhy();
  return `<p class="note">${esc(S.d)}</p><p class="note dim">세월은 흐르지 않는다 · 한 해에 한 번 · 이기면 깨달음 +${S.enl}${atWall()?`, 화두 하나가 목표의 ${Math.round(S.hw*100)}%만큼 나아간다`:''} · 지면 가벼운 주화입마</p>
    <div class="center">${B('pgwshim',w||'그림자와 마주한다',{d:!!w,pri:!w})}</div>`}
// ---- 3. 화두 참구 ----
const hwaCost=()=>Math.round(mdVit()*PGW.hwa.vitK);
function hwaWhyX(x){if(x.g<PGW.hwa.minG)return'몸으로 겪어야 하는 화두다';if(x.ck===(x.k||0))return'이 화두는 이미 참구했다';if(P.vit<hwaCost())return`활력 ${hwaCost()} 필요`;return''}
function hwaGo(id){const h=typeof hwGet==='function'?hwGet():null;if(!h||pgwWhy())return;const x=h.l.find(q=>q.id===id);if(!x||!hwOpenX(x)||hwaWhyX(x))return;
  const d=Math.max(1,Math.ceil(x.g*PGW.hwa.k));P.vit-=hwaCost();x.ck=x.k||0;log(`폐관에 들어 화두 [${hwDef(id).n}]을(를) 붙잡고 궁리했다. +${d}`,'xp');hwAdd(id,d);runHooks('pgwDone','hwa')}
function hwaHtml(){const h=atWall()&&typeof hwGet==='function'?hwGet():null,H=PGW.hwa;
  if(!h)return `<p class="note">벽에 닿아야 화두가 열린다. 지금은 참구할 화두가 없다.</p>`;
  const L=h.l.filter(hwOpenX);
  return `<p class="note">${esc(H.d)} 활력 ${hwaCost()}을 들여 화두 하나를 목표의 ${Math.round(H.k*100)}%만큼 나아가게 한다. 화두마다 한 단계에 한 번, 세월은 흐르지 않는다.</p>
    <div class="list">${L.map(x=>{const w=hwaWhyX(x);return `<div class="it"><div><b>${hwDef(x.id).n}</b> <small class="num gold">${x.c}/${x.g}</small><span>${hwDef(x.id).d}</span></div><div class="ib">${B('pgwhwa:'+x.id,w||'참구',{d:!!w,pri:!w})}</div></div>`}).join('')||'<p class="note">풀 화두가 남아 있지 않다.</p>'}</div>`}
// ---- 4. 참오·창안 ----
function chamoHtml(){const g=typeof mkGroups==='function'?mkGroups():[],books=P.bag.filter(it=>typeof chOk==='function'&&chOk(it));
  const mk=g.map(({cls,g:gr,ids,subs})=>{const why=mkWhy(gr),y=mkYrs(gr);
    return `<div class="it"><div><b>무공 창안</b> <small class="num gold">${AGR[gr]} → ${AGR[gr+1]}</small><span>${CLASS[cls].n} · ${mkSrcN({ids,subs}).join('·')}를 잊고 심득을 모은다 · ${pgwYrTxt(y)}${y<mkYears(gr)-1e-6?` (다음 일 앞까지라 ${pgwYrTxt(mkYears(gr))}에서 줄었다)`:''} · 성공 ${Math.round(mkChance(gr)*100)}%</span></div><div class="ib">${B(`pgwmk:${cls}:${gr}`,why||`창안 · 활력 ${mkCost(gr)}`,{d:!!why||!!trnBusy,pri:!why})}</div></div>`}).join('');
  const bk=books.map(it=>{const a=ARTS[it.art];return `<div class="it"><div><b>${esc(it.name||a.n)}</b><span>${AGR[Math.min(3,a.grade||0)]} · ${chOpts(it).map(o=>o.n).join('·')}</span></div><div class="ib">${chOpts(it).map(o=>B(`chdo:${it.id}:${o.k}`,o.n,{d:!!o.why,t:o.why||o.d})).join(' ')}</div></div>`}).join('');
  return `<p class="note">${esc(PGW.chamo.d)}</p>
    <div class="card"><h4>무공 창안 <small class="dim">세월이 흐른다</small></h4>${mk?`<div class="list">${mk}</div>`:`<p class="note">같은 병기·같은 등급의 숙련 100 무공 다섯(또는 완본·창안 조각으로 둘까지 대신)을 모으면 창안할 수 있다. 지금 진척:</p>${typeof mkPlanHtml==='function'?mkPlanHtml(3):''}${typeof mkChecks==='function'?mkChecks():''}`}</div>
    <div class="card"><h4>참오 <small class="dim">세월이 흐르지 않는다</small></h4>${bk?`<div class="list">${bk}</div>`:'<p class="note">행낭에 참오할 무공서가 없다.</p>'}</div>`}
function mkGoPg(cls,g){if(pgwWhy())return;closePanels();if(typeof startTrain==='function')startTrain(`mk:${cls}:${g}`)}
// ---- 창 ----
const PGW_WAYS=[['deep','깊은 수련','세월이 흐른다'],['shim','심마 시련','세월 없음'],['hwa','화두 참구','세월 없음'],['chamo','참오·창안','창안만 세월']];
function pgwHome(){return `<p class="note">${esc(pgPlace()||'')}에서 문을 걸어 잠근다. 무엇을 하며 폐관할까?</p>
  <div class="choice">${PGW_WAYS.map(([k,n,t])=>`<button type="button" class="opt" data-act="pgwv:${k}"><b>${n}</b><span>${esc(PGW[k].d)}</span><span class="dim">${t}</span></button>`).join('')}</div>
  <div class="center">${B('pgwno','그만둔다')}</div>`}
function pgwResult(r){const a=r.snap,b=r.now,row=(n,x,y)=>x===y?'':`<p>${n} ${x} → <b class="gold">${y}</b></p>`;
  return `<div class="card"><h4>${r.age0}세부터 ${pgwYrTxt(r.y)} · 깊은 수련</h4>${r.back?`<p class="note gold">${esc(r.back)}</p>`:''}${row('나이',a.age,b.age)}${row('경지',a.realm,b.realm)}${row('외공',a.oe,b.oe)}${row('내공',a.ne,b.ne)}${row('무리',a.mu,b.mu)}</div>
    <div class="card"><h4>그사이 강호에서는</h4>${r.news.length?r.news.map(t=>`<p class="note">${esc(t)}</p>`).join(''):'<p class="note">별다른 소식 없이 세월이 흘렀다.</p>'}</div>
    <div class="center">${B('pgwno','출관한다',{pri:1})}</div>`}
function pgwCard(){if(pgwView==='result'&&pgwLast)return pgwResult(pgwLast);if(pgwView==='home'||!PGW[pgwView])return pgwHome();
  const body=pgwView==='deep'?deepHtml():pgwView==='shim'?shimHtml():pgwView==='hwa'?hwaHtml():chamoHtml();
  return `<div class="row2"><h4>${PGW[pgwView].n}</h4>${B('pgwv:home','다른 길')}</div>${body}`}
hook('npcDlg',c=>{if(c.html==null&&c.n.id==='pgw')c.html=pgwCard()});
hook('sectAct',c=>{const a=c.a;if(!/^pgw/.test(a))return;c.done=true;c.r=true;
  if(a==='pgwv'){pgwView=c.x;pgwLast=null}
  else if(a==='pgwno'){pgwLast=null;pgwView='home';closePanels();c.r=false}
  else if(a==='pgwdeep'){deepGo(+c.x);c.r=false}
  else if(a==='pgwshim'){shimGo();c.r=false}
  else if(a==='pgwhwa')hwaGo(c.x);
  else if(a==='pgwmk'){mkGoPg(c.x,+c.y);c.r=false}});
