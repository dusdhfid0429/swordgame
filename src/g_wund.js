// ================= 병기 이해도 (v248, 사용자 2026-11-11) =================
// 무공 숙련과 따로, 병기 계열(검·도·창·봉·권·궁·암·단·편)마다 쌓이는 이해도 P.wu[계열].
// 중립형 (사용자 선택 "중립형, 특색 없음"): 이해도가 그 경지 상한까지 차야 제 위력이고, 그 위의 덤은 없다.
//  · 위력 = floor + (1-floor) × 이해도/상한.  요대 병기(암·단·편)는 바닥이 더 낮고 더디게 는다
//    (사용자: "최고치의 이득이 크다면 시작점이 그만큼 더 어렵거나 이득보다 더 어려워야 해"). 셋은 따로 쌓인다.
//  · 같은 병기의 새 무공은 이해도만큼 숙련을 안고 시작하고(seed), 숙련이 조금 빨리 는다(mast).
//  · 무리(경지 기둥)에는 넣지 않는다. 윤회하면 난이도별 비율만 이어진다.
const WU=GD.WUND;
const wuBelt=c=>WU.belt.includes(c);
const wuCap=(r=realmIdx())=>WU.cap[Math.min(r,WU.cap.length-1)];
function wuAll(){if(!P.wu){P.wu={};   // 옛 저장: 익힌 무공 숙련에서 되짚어 채운다. 이미 익힌 무공은 덤 숙련을 받지 않는다
    for(const id in P.arts){const a=ARTS[id],s=P.arts[id];if(!a||!s)continue;s.ws=1;P.wu[a.cls]=Math.max(P.wu[a.cls]||0,Math.min(wuCap(),(s.p||0)*WU.old))}}
  return P.wu}
const wuOf=c=>Math.min(wuCap(),wuAll()[c]||0);
const wuFloor=c=>wuBelt(c)?WU.beltFloor:WU.floor;
const wuMul=c=>{if(!WU.cls.includes(c))return 1;const f=wuFloor(c);return f+(1-f)*Math.min(1,wuOf(c)/wuCap())};
const wuMast=id=>{const a=ARTS[id];return a?1+WU.mast*wuOf(a.cls)/100:1};
function wuGain(c,v=1,dummy){if(!WU.cls.includes(c))return;const w=wuAll();let cap=dummy?Math.min(WU.dummyMax,wuCap()):wuCap();const u=w[c]||0;
  const gate=wsGate(c);if(gate!=null&&gate<cap){cap=gate;if(u>=cap){wsAtGate(c);return}}   // v295: 깨치지 못한 단계의 문턱에서 멈춘다
  if(u>=cap)return;
  const nu=Math.min(cap,u+v*(typeof tcWuK==='function'?tcWuK(c):1)*WU.gain*(wuBelt(c)?WU.beltGain:1)*wisMul()*(1-u/125)*wsOtherK(c));w[c]=nu;
  if(gate!=null&&nu>=gate)wsAtGate(c);
  if(Math.floor(u/10)!==Math.floor(nu/10))log(`${c} 이해도 ${Math.floor(nu)}`,'sys');
  if(nu>=cap&&!dummy)log(`${c}의 이치가 지금 경지에서 닿을 수 있는 데까지 닿았습니다.`,'xp')}
// 새로 익힌 무공: 같은 병기 이해도만큼 숙련을 안고 시작한다 (한 번만)
function wuSeed(){if(!P||!P.arts)return;wuAll();for(const id in P.arts){const s=P.arts[id],a=ARTS[id];if(!s||s.ws||!a)continue;s.ws=1;if(a.base)continue;
    const v=Math.min(WU.seedMax,Math.floor(wuOf(a.cls)*WU.seed));if(v>(s.p||0)){s.p=v;log(`${a.cls}을(를) 다뤄 온 이해로 ${a.n}을(를) 숙련 ${v}에서 시작합니다.`,'xp')}}}
hook('hit',c=>{const k=c.X&&c.X.art&&c.X.art.cls;if(k)c.m*=wuMul(k)});
hook('hitDone',c=>{const k=c.X&&c.X.art&&c.X.art.cls;if(k&&c.from===P)wuGain(k,1,c.e&&c.e.acadDummy)});
hook('recalc',wuSeed);
// 윤회: 난이도가 높을수록 덜 이어진다
hook('died',()=>{const r=WU.carry[typeof diffIdx==='function'?diffIdx():1]??WU.carry[1],w=wuAll(),o={};for(const k in w){const v=Math.floor(w[k]*r);if(v>0)o[k]=v}G.wuCarry=o});
function wuBorn(){const o={...(G.wuCarry||{})};G.wuCarry=null;return o}
// ================= v295 병기 이해 단계 (사용자 2026-11-30 "병장기를 이해한다잖아, 그 의미가 느껴져야 한다고. 검심합일") =================
// 숫자가 상한까지 차고 끝나던 것에 이름 붙은 깨침을 얹는다: 생소 → 손에 익다 → 신X합일 → X의 → 심X합일 → 망X → 무X (X = 병기 글자)
//  · 2단계부터는 문턱에서 이해도가 멈추고, 그 병기로 하는 시련(정예 격파·고수 견식·병기와 마주 앉은 운기·같은 경지 이상 격파·다른 병기 깨침)을 넘어야 깨친다
//  · 위력 배율(wuMul)은 그대로 중립형이다. 단계는 싸움의 '결'을 바꾼다: 받아넘김, 같은 병기의 수 읽기, 오의가 끊기지 않음, 다른 병기로 통함, 되받아침
//  · 단계는 한 생의 깨침이라 윤회하면 처음부터 (이해도 숫자만 난이도별로 이어진다). 수치는 data/wund.json WSTAGE
const WS=GD.WSTAGE,WSL=WS.list;
const wsHan=c=>WS.HAN[c]||[c,c];
const wsTxt=(t,c)=>josa(t.replace(/X/g,wsHan(c)[0]).replace(/Y/g,wsHan(c)[1]));
const wsName=(c,i)=>wsTxt(WSL[i].n,c);
function wsAll(){if(!P.wuS)P.wuS={};if(!P.wuT)P.wuT={};return P.wuS}
// 지금 단계: 깨친 단계(2 이상) 또는 손에 익다(이해도 10, 시련 없음)
function wsStage(c){const s=wsAll()[c]||0;if(s>=2)return s;return(wuAll()[c]||0)>=WSL[1].at?1:0}
// 다음 시련 단계(깨치지 못한 것): 그 문턱 값. 없으면 null
const wsNextI=c=>{const s=wsStage(c);return s+1<WSL.length?s+1:null};
const wsGate=c=>{const i=wsNextI(c);return i!=null&&WSL[i].trial?WSL[i].at:null};
// 시련 중인가: 다음 단계의 문턱에 닿아 있다
const wsTrialOn=c=>{const i=wsNextI(c);return i!=null&&!!WSL[i].trial&&(wuAll()[c]||0)>=WSL[i].at};
function wsAtGate(c){if(!P)return;const i=wsNextI(c);if(i==null||!WSL[i].trial)return;const k=c+i;if((P.wuG||(P.wuG={}))[k])return;P.wuG[k]=1;
  log(`${c}의 이해가 문턱에 닿았습니다. [${wsName(c,i)}] 시련: ${wsTxt(WSL[i].trial.t,c)}`,'xp')}
function wsProg(c,k,v){if(!P||!WU.cls.includes(c)||!wsTrialOn(c))return;const i=wsNextI(c),t=WSL[i].trial;if(t.k!==k)return;
  const T=(wsAll(),P.wuT),b=T[c]||0;T[c]=Math.min(t.need,b+v);
  if(t.k!=='medit'&&Math.floor(T[c])>Math.floor(b)&&T[c]<t.need)addText(P.x,P.y-.9,`${wsName(c,i)} ${Math.floor(T[c])}/${t.need}`,'#e8d49a');
  if(T[c]>=t.need-1e-6)wsAwaken(c,i)}
function wsAwaken(c,i){wsAll()[c]=i;P.wuT[c]=0;const st=WSL[i],nm=wsName(c,i);
  showBanner(nm,`${wsTxt(st.h,c)} · ${wsTxt(st.say,c)}`);log(`[${nm}] ${wsTxt(st.say,c)}.`,'xp');feat(`${nm}을(를) 깨쳤다`);
  const col=typeof ultAuraCol==='function'?ultAuraCol(pEl()):'255,220,140';fx.push({t:'ring',x:P.x,y:P.y,life:.8,max:.8,um:1,col});
  fParts(null,{x:P.x,y:P.y},col,14,2.2,(EL[pEl()]||EL.금).pt,1.1);if(typeof sfx==='function')sfx('tier');
  for(const k of WU.cls)if(k!==c)wsProg(k,'other',0)}   // 다른 병기의 '무X' 시련이 이 깨침을 기다리고 있을 수 있다
// 망X: 한 병기를 잊을 만큼 꿰뚫으면 다른 병기의 이해가 빨라진다 (자기 병기는 그대로)
const wsOtherK=c=>{if(!P||!P.wuS)return 1;for(const k in P.wuS)if(k!==c&&P.wuS[k]>=5)return WS.other;return 1};
const wsCur=()=>{const a=ARTS[P.cur];return a&&WU.cls.includes(a.cls)?a.cls:null};
// ---- 시련 셈 ----
const wsElite=e=>!!(e&&e.d&&(e.d.elite||e.d.boss||e.duel||MOB_TIER[e.kind]==='e'));
const wsPeer=e=>!!(e&&e.d&&(e.d.boss||e.duel)&&mobRealm(e)>=realmIdx());
function wsKill(e){const c=wsCur();if(!c||!e||e.d&&(e.d.beast||e.d.villager))return;if(wsElite(e))wsProg(c,'elite',1);if(wsPeer(e))wsProg(c,'peer',1)}
hook('kill',wsKill);hook('duelWon',e=>wsKill(e?Object.assign(Object.create(e),{duel:1,d:e.d||{}}):{d:{},duel:1,realm:realmIdx()}));
hook('formCall',e=>{const c=wsCur();if(!c||!P||dist(e,P)>9)return;const a=ARTS[e.art];wsProg(c,'watch',a&&a.cls===c?1:1/3)});
// 무X 시련: 다른 병기 하나가 X의(3단계) 이상이면 바로 채운다
const wsOtherBest=c=>{let b=0;for(const k of WU.cls)if(k!==c)b=Math.max(b,wsStage(k));return b};
let wsHumT=0,wsChk=0;
hook('tick',dt=>{if(!P||P.hp<=0)return;const c=wsCur();if(!c)return;
  if(P.medit)wsProg(c,'medit',dt);
  if((wsChk-=dt)<=0){wsChk=1;for(const k of WU.cls)if(wsTrialOn(k)&&WSL[wsNextI(k)].trial.k==='other'&&wsOtherBest(k)>=3)wsProg(k,'other',99)}
  // 심X합일 이상: 서 있으면 병기에 심법 빛 기운이 고인다 (병기 공명)
  if(wsStage(c)>=4&&!P.moving&&!P.ultCast&&(wsHumT-=dt)<=0){wsHumT=WS.hum;fParts(null,{x:P.x,y:P.y-.25},ultAuraCol(pEl()),3,.7,(EL[pEl()]||EL.금).pt,.9)}});
// ---- 단계 효과 ----
const wsSrcCls=s=>{const a=s&&ARTS[s.art];return a?a.cls:null};
hook('hurt',c=>{const s=c.src;if(!P||!s||!s.d||s.hp<=0)return;const k=wsCur();if(!k)return;const st=wsStage(k);if(st<2)return;
  // X의: 같은 병기를 쓰는 적의 수가 읽힌다
  if(st>=3&&wsSrcCls(s)===k){c.dm*=1-WS.read;if(Math.random()<WS.readDodge){c.dm*=.2;addText(P.x,P.y-.5,'수를 읽었다','#cfe3ff');return}}
  // 신X합일: 근접 공격을 병기가 먼저 흘린다 (무X는 두 배, 흘리면 되받아친다)
  if(s.d.ranged||dist(s,P)>2.6)return;const pr=(wuBelt(k)?WS.beltParry:WS.parry)*(st>=6?WS.noX:1);
  if(Math.random()<pr){c.dm*=WS.parryCut;addText(P.x,P.y-.5,'흘림','#e8e2c8');fParts(null,{x:(P.x+s.x)/2,y:(P.y+s.y)/2},'255,240,200',6,1.6,'spark',.3);
    if(typeof sfx==='function')sfx('dodge');if(st>=6){procHit(s,WS.counter);addText(s.x,s.y-.6,'되받아침','#ffd27a')}}});
// 심X합일: 오의 발동이 강타에 끊기지 않는다 (g_ult.js 가 묻는다)
const wsSteady=()=>{const c=P&&wsCur();return!!c&&wsStage(c)>=4};
function wuCard(){const cap=wuCap(),w=wuAll(),cur=ARTS[P.cur]&&ARTS[P.cur].cls;wsAll();
  const rows=WU.cls.filter(c=>(w[c]||0)>0||c===cur).map(c=>{const u=wuOf(c),st=wsStage(c),ni=wsNextI(c),tr=wsTrialOn(c)?WSL[ni].trial:null;
    const nx=ni!=null?`<small class="dim">다음 ${wsName(c,ni)} ${WSL[ni].at}</small>`:'';
    return `<div class="it"><div class="grow"><b>${c}${wuBelt(c)?' <small class="dim">요대</small>':''}</b> ${Math.floor(u)}/${cap} ${chip(wsName(c,st),st>=2?'gold':'')} ${tr?'':nx}<div class="mbar"><i style="width:${Math.round(u/cap*100)}%"></i></div>${tr?`<div class="wstrial">${chip(`시련 ${tr.k==='medit'?Math.floor(P.wuT[c]||0)+'초':Math.floor(P.wuT[c]||0)}/${tr.need}${tr.k==='medit'?'초':''}`,'gold')} ${wsTxt(tr.t,c)}</div>`:''}</div><span class="${u>=cap?'gold':'dim'}">위력 ${Math.round(wuMul(c)*100)}%</span></div>`}).join('');
  const steps=WSL.map((s,i)=>`<li><b>${s.n.replace(/X/g,'○')}</b> ${s.at?s.at+' ':''}— ${s.say.replace(/X/g,'병기')}${s.trial?` <small class="dim">(시련: ${s.trial.t.replace(/X/g,'그 병기')})</small>`:''}</li>`).join('');
  return `<div class="card" id="wucard"><h4>병기 이해도 <small class="dim">상한 ${cap} (경지를 넘으면 오른다)</small></h4><div class="list">${rows||'<p class="note dim">아직 병기를 휘둘러 보지 않았다.</p>'}</div>
    ${fold('wund','깨침 단계 · 시련',`<p class="note">그 병기로 적을 칠수록 이해가 깊어지고, 경지 상한까지 차야 무공이 제 위력을 낸다. 문턱마다 그 병기로 시련을 넘어야 다음 깨침에 이른다. 깨침은 위력을 더하지 않고 싸움의 결을 바꾼다. 요대 병기(암기·단도·절편)는 따로 쌓이고 더디다. 깨침은 한 생의 것이라 윤회하면 이해도 일부만 이어진다.</p><ol class="note wsteps">${steps}</ol>`)}</div>`}
const wuChip=id=>{const a=ARTS[id];if(!a||!WU.cls.includes(a.cls))return'';const m=wuMul(a.cls),st=wsStage(a.cls);return chip(`${a.cls} 이해도 ${Math.floor(wuOf(a.cls))}/${wuCap()} · ${wsName(a.cls,st)}${m<1?` · 위력 ${Math.round(m*100)}%`:''}`,m<1?'':'gold')};
