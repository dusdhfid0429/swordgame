// ================= 무공 창안: 같은 병기·같은 등급의 대성 무공 다섯으로 한 등급 높은 무공을 만든다 =================
// 사용자 요청(2026-10-12): "대성한 무공, 같은 무기 타입, 같은 등급 5개를 이용하여 한 단계 높은 무공을 창안하는 컨텐츠. 소비값은 무협스럽게."
// - 재료: 같은 병기·같은 등급의 무공 다섯이 모두 숙련 100(사용자 2026-10-12: 대성 50 → 100). 기초권각·기연 무공은 재료가 못 된다. 창안한 무공은 다시 재료가 된다.
// - 값: 다섯 무공을 모두 잊고 심득만 남긴다. 폐관수련처럼 문파 본산·내 집·산 정상에서만, 세월(등급+2년)과 활력(100+등급×60)을 쓰고, 끝나면 내공이 바닥난다.
//   경지는 화경 이상(사용자 2026-10-12; 처음엔 등급마다 이류·일류·절정이었다). 성공 85%(호법 +10%, 경지 여유 +5%). 실패하면 세월과 활력만 잃고 기혈이 뒤틀려 보름 동안 힘을 다 쓰지 못한다(무공은 남는다).
// - 결과: 다섯 무공의 초식 가운데 가장 강한 여섯을 골라 새 이름을 붙이고 한 등급 높은 공력(GMUL)으로 올린다. 필살기는 가장 높은 재료의 것을 잇는다.
//   초식 여섯을 모두 아는 채로 시작하고(내가 지은 무공이다) 숙련 30(심득). 오성 가짓수에는 든다. 절정 위(천고)는 기연으로만 얻으므로 절정이 끝이다.
// - 저장: 정의는 G.made(여러 생에 남는다)에, 숙련은 P.arts에. 불러올 때 G.made 순서대로 다시 만든다(gLoaded 훅).
// - 등록(사용자 2026-10-12): 문파 제자가 창안하면 그 문파 무공 목록에 들어가(제자·무인이 쓰고 총관이 비급을 판다), 무소속이면 등급별 확률로 기연에서 만나는 무공이 된다.
//   이름만 다르고 구성(초식 출처·필살기)이 같은 무공이 이미 등록돼 있으면 새것이 그 자리를 갈음한다(옛것은 익힌 사람에게만 남는다).
// 설계: docs/세력_문파_설계.md 23장. 테스트: tests/t46_create.js
const MK_N=5,MK_TOP=3,MK_MAST=100,MK_REALM=5;   // 재료 수, 창안으로 닿는 최고 등급(절정), 재료 숙련(100), 가장 높은 경지 조건(화경)
// 동훈님 2026-11-30 (결정 카드 '등급마다 다르게'): 재료 등급마다 경지 조건이 다르다. 하승→중승 일류, 중승→상승 초절정(사용자 정정), 상승→절정 화경
const MK_REALMS=[2,4,MK_REALM];
const MK_GYW=[0,1,.7,.45];   // 기연에서 만날 확률 = GY_P × 등급 가중(중승 1, 상승 .7, 절정 .45)
const MK_PRE={금:['파천','벽력','금강','섬광'],목:['청풍','유성','송학','춘뢰'],수:['한월','유수','창해','빙백'],화:['열양','적염','화룡','삼매'],토:['태산','반석','후토','황룡']};
const MK_SUF={검:'검법',도:'도법',창:'창법',봉:'봉법',권:'권법',궁:'궁술',암:'암기술',예:'예도법'};
const mkMul=a=>a.sect||a.gy||a.made||a.rc?GMUL[a.grade||0]:(a.forms.length<=3?1.25:1);   // 초식 m에 이미 곱해진 등급 보정
const mkUltMul=a=>a.sect||a.gy||a.made||a.rc?GULT[a.grade||0][1]:1;
// ---- 완본 (v207, 사용자 2026-10-29 "초식까지 모두 모으면 창안에 소모하게") ----
// 다른 병기 무공은 그 병기를 들어야 펼치고 창안 재료도 같은 병기여야 해서, 견식·낱장으로 얻으면 쓸모가 없었다.
// - 익히지 않은 무공의 사본·비급을 첫 초식부터 마지막 초식까지 모두 행낭에 모으면 '완본'(slot wbook)으로 엮는다. 완본은 오성 가짓수에 들지 않는다.
// - 창안할 때 완본, 그리고 초식을 모두 익힌 다른 병기 무공(숙련은 따지지 않는다)이 같은 등급 재료 자리를 MK_SUB까지 대신하고 함께 사라진다.
//   같은 병기 무공은 지금처럼 숙련 100이어야 하고, 새 무공의 초식·필살기는 같은 병기 재료에서만 뽑는다.
const MK_SUB=2;
const wbOk=a=>!!a&&!a.base&&!a.gy&&!!a.forms&&(a.grade||0)<MK_TOP;
// 행낭에서 그 무공의 초식별 비급(사본 포함) 한 권씩. 모자라면 null
function wbBooks(id){const a=ARTS[id];if(!wbOk(a)||P.arts[id])return null;const L=[];
  for(let i=0;i<a.forms.length;i++){const b=P.bag.find(it=>it.slot==='book'&&it.art===id&&it.form===i);if(!b)return null;L.push(b)}return L}
function wbBind(id){const a=ARTS[id],L=wbBooks(id);if(!L)return;for(const b of L)P.bag.splice(P.bag.indexOf(b),1);
  P.bag.push({id:++itemId,slot:'wbook',art:id,name:`${a.n} 완본`,price:L.reduce((s,b)=>s+(b.price||0),0)});
  log(`[${a.n}]의 초식 ${a.forms.length}개를 한 권으로 엮어 완본을 만들었다. 다른 병기의 같은 등급 무공을 창안할 때 재료 한 자리를 대신한다.`,'xp')}
const wbDesc=it=>{const a=ARTS[it.art];return a?`${AGR[a.grade||0]} · ${CLASS[a.cls].n} · 초식 ${a.forms.length}개를 모두 갖춘 완본 · 익히지 않아도 다른 병기 ${AGR[a.grade||0]} 무공 창안 재료 한 자리를 대신한다 (다섯 중 ${MK_SUB}자리까지)`:'지금 강호에 전하지 않는 무공의 완본'};
// 묶음 cls·등급 g를 대신할 재료: 완본(행낭) 먼저, 다음은 초식을 다 익힌 다른 병기 무공(숙련 낮은 것부터). 같은 무공은 한 번만
function mkSubs(cls,g){const out=[],seen=new Set();
  for(const it of P.bag){const a=ARTS[it.art];if(it.slot!=='wbook'||!wbOk(a)||a.cls===cls||(a.grade||0)!==g||seen.has(a.id))continue;seen.add(a.id);out.push({it:it.id,art:a.id})}
  for(const id of learnedArts().slice().sort((x,y)=>A(x).p-A(y).p)){const a=ARTS[id];if(!wbOk(a)||a.cls===cls||(a.grade||0)!==g||seen.has(id)||!allLearned(id))continue;seen.add(id);out.push({art:id})}
  if(typeof pcSlots==='function')out.push(...pcSlots(g,MK_SUB));   // v247 참오 창안 조각 (g_chamo.js): 같은 등급(모자라면 높은 등급) 조각 묶음 한 자리씩
  return out}
// 재료가 될 수 있는 무공 묶음: {cls,g,ids,subs} (같은 병기 대성 무공 + 완본·다른 병기 무공 MK_SUB까지로 다섯)
function mkGroups(){const by={};
  for(const id of learnedArts()){const a=ARTS[id],s=A(id);if(!a||a.base||a.gy||(a.grade||0)>=MK_TOP||s.p<MK_MAST)continue;
    const k=a.cls+':'+(a.grade||0);(by[k]=by[k]||[]).push(id)}
  const out=[];
  for(const[k,L]of Object.entries(by)){const[cls,gs]=k.split(':'),g=+gs,ids=L.sort((x,y)=>A(y).p-A(x).p).slice(0,MK_N),need=MK_N-ids.length;
    if(need>MK_SUB)continue;const subs=need>0?mkSubs(cls,g).filter(x=>!ids.includes(x.art)).slice(0,need):[];if(subs.length<need)continue;out.push({cls,g,ids,subs})}
  return out}
const mkSrcN=grp=>[...grp.ids.map(i=>ARTS[i].n),...(grp.subs||[]).map(x=>x.pc?pcName(x):ARTS[x.art].n+(x.it?' 완본':''))];
const mkCost=g=>100+60*g,mkYears=g=>2+g,mkRealm=g=>MK_REALMS[Math.min(g,MK_REALMS.length-1)];
// v296 (사용자 2026-11-30): 창안은 폐관의 '참오·창안'에서 한다. 세월을 쓰되 다음 정세 사건·마디 앞까지만 (모자라면 그만큼 줄인다, g_pgw.js pgwGap)
const mkYrs=g=>{const f=mkYears(g);return typeof pgwGap==='function'?Math.min(f,pgwGap()):f};
function mkChance(g){let c=.85;if(hobeop())c+=.1;if(realmIdx()>mkRealm(g))c+=.05;return Math.min(.95,c)}
function mkWhy(g){if(inCombat())return'싸움 중';if(!pgPlace())return'문파·내 집·산 정상에서만';if(P.inj>0)return'경맥이 아직 상해 있다';
  if(realmIdx()<mkRealm(g))return`${rk(mkRealm(g))}의 경지 필요`;if(P.vit<mkCost(g))return`활력 ${mkCost(g)} 필요`;
  if(typeof pgwTimeWhy==='function'){const w=pgwTimeWhy();if(w)return w;if(mkYrs(g)<1/12)return'다음 일이 코앞이다'}return''}
function mkRows(){return mkGroups().map(({cls,g,ids,subs})=>{const k=`mk:${cls}:${g}`,why=mkWhy(g),busy=trnBusy&&trnBusy.k===k;
  return `<div class="trow"><div class="tname"><b>무공 창안</b> <span class="num gold">${AGR[g]} → ${AGR[g+1]}</span><small>숙련 100인 ${CLASS[cls].n} ${ids.length===MK_N?'다섯':ids.length+'개'}${subs.some(x=>!x.pc)?`와 다른 병기 ${subs.filter(x=>!x.pc).length}개`:''}${subs.some(x=>x.pc)?`${subs.some(x=>!x.pc)?',':'와'} 창안 조각 ${subs.filter(x=>x.pc).length}자리`:''}를 잊고 심득을 모은다 · ${mkSrcN({ids,subs}).join('·')} · ${mkYears(g)}년 · 성공 ${Math.round(mkChance(g)*100)}%${hobeop()?' · 호법':''}</small></div>
    <button type="button" class="btn tbtn${busy?' busy':''}" data-tr="${k}"${why||trnBusy?' disabled':''}>${why||`창안 · 활력 ${mkCost(g)}`}<i class="tcd"></i></button></div>`}).join('')}
function mkStart(k){const[,cls,g]=k.split(':'),grp=mkGroups().find(q=>q.cls===cls&&q.g===+g);
  if(trnBusy||P.hp<=0||!grp)return;const why=mkWhy(+g);if(why){log(`무공을 창안할 수 없습니다: ${why}.`,'info');return}
  P.path=null;P.target=null;P.medit=false;P.chan=null;P.qiTraining=true;
  log(`${pgPlace()}에서 ${mkSrcN(grp).join('·')}의 심득을 모아 새 무공을 궁리합니다.`,'sys');trnBusy={k,t:0,dur:TRN_DUR.mk||3};renderTrain()}
function mkFinish(k){P.qiTraining=false;const[,cls,gs]=k.split(':'),g=+gs,grp=mkGroups().find(q=>q.cls===cls&&q.g===g);
  const why=grp?mkWhy(g):'재료가 모자라다';if(why){log(`무공 창안이 끊겼습니다: ${why}.`,'info');return}
  const yrs=mkYrs(g),yt=typeof pgwYrTxt==='function'?pgwYrTxt(yrs):yrs+'년',ch=mkChance(g);P.vit-=mkCost(g);if(!passYears(yrs+(typeof pgwGap==='function'&&yrs>=pgwGap()-1e-6?1e-9:0)))return;
  P.qi=0;
  if(Math.random()>=ch){P.inj=DAY_SEC*.5;P.injS=1;P.hp=Math.max(1,Math.round(P.hp*.5));fx.push({t:'ring',x:P.x,y:P.y,life:.6,max:.6,col:'220,60,60'});shake=Math.max(shake,.3);
    log(`${yt}을 궁리했지만 다섯 무공의 심득이 하나로 모이지 않았습니다. 기혈이 뒤틀려 보름 동안 힘을 다 쓰지 못합니다.`,'dmg');showBanner('창안 실패','심득이 모이지 않았다');
    feat(`${AGR[g+1]} ${CLASS[cls].n} 창안에 실패했다`);return}
  const srcN=mkSrcN(grp),a=mkCreate(grp);
  for(const id of grp.ids)delete P.arts[id];
  for(const x of grp.subs||[]){if(x.pc)pcSpend(x);else if(x.it){const i=P.bag.findIndex(it=>it.id===x.it);if(i>=0)P.bag.splice(i,1)}else delete P.arts[x.art]}
  P.arts[a.id]={p:30,f:a.forms.map(()=>true)};if(!P.arts[P.cur])setArt(a.id);
  fx.push({t:'lvl',x:P.x,y:P.y,z:P.z||0,life:2});shake=Math.max(shake,.25);recalc();
  log(`${yt}의 폐관 끝에 ${srcN.join('·')}의 심득을 하나로 모아 ${AGR[g+1]} 무공 [${a.n}]을(를) 창안했습니다. 다섯 무공은 잊었습니다.`,'xp');
  showBanner('무공 창안',a.n);feat(`${AGR[g+1]} 무공 ${a.n}을(를) 창안했다`);wallCheck()}
// 다섯 무공에서 새 무공의 정의를 뽑아 G.made에 적고 ARTS에 만든다
function mkCreate(grp){const srcs=grp.ids.map(i=>ARTS[i]),g=grp.g+1,n0=(G.madeN=(G.madeN||0)+1),id=`mk_${n0}`,r=rng(5000+n0*97+P.name.length);
  const cnt={};for(const a of srcs)cnt[a.el]=(cnt[a.el]||0)+1;const el=Object.keys(cnt).sort((x,y)=>cnt[y]-cnt[x])[0]||'금';
  const used=new Set(Object.values(ARTS).map(a=>a.n));let n=MK_PRE[el][Math.floor(r()*4)]+MK_SUF[grp.cls];for(let t=0;used.has(n)&&t<12;t++)n=MK_PRE[el][Math.floor(r()*4)]+NA[Math.floor(r()*NA.length)][0]+MK_SUF[grp.cls];
  if(typeof prompt==='function'&&!window.__noPrompt){const v=prompt(`창안한 ${AGR[g]} ${CLASS[grp.cls].n}의 이름 (2~8자)`,n);if(v&&/^\S{2,8}$/.test(v.trim())&&!used.has(v.trim()))n=v.trim()}
  // 초식: 다섯 무공의 초식을 등급 보정을 벗긴 공력으로 늘어놓고, 빠른 단타 하나 + 가장 강한 다섯(겹치는 무늬는 하나만)
  const all=[];srcs.forEach(a=>a.forms.forEach((f,i)=>all.push({a:a.id,i,f,base:f.m/((1+.06*i)*mkMul(a)),key:`${f.p}|${f.hits||0}|${f.rad||0}|${f.cnt||0}|${f.cd}`})));
  const seen=new Set(),uniq=all.filter(x=>!seen.has(x.key)&&seen.add(x.key));
  const fi=uniq.findIndex(x=>['melee','multi','line'].includes(x.f.p)||(x.f.p==='proj'&&!x.f.full&&x.f.cnt<=2)),first=uniq.splice(Math.max(0,fi),1)[0];
  const rest=uniq.sort((x,y)=>y.base-x.base).slice(0,5).sort((x,y)=>x.f.cd-y.f.cd),picks=[first,...rest];
  const names=new Set();const nm=()=>{let s;do{s=NA[Math.floor(r()*NA.length)]+NB[Math.floor(r()*NB.length)]}while(names.has(s));names.add(s);return s};
  const ua=srcs.slice().sort((x,y)=>(y.grade||0)-(x.grade||0)||(y.hi?1:0)-(x.hi?1:0))[0];
  const def={id,n,cls:grp.cls,el,grade:g,src:grp.ids.slice(),srcN:srcs.map(a=>a.n),forms:picks.map(x=>({a:x.a,i:x.i,n:nm()})),ult:{a:ua.id,n:UA[Math.floor(r()*UA.length)]+UB[Math.floor(r()*UB.length)]},by:P.name,life:P.lifeNo};
  // v157 (사용자 2026-10-20): 문파 제자라도 창안한 순간에는 등록하지 않는다. 문파 창에서 제자들에게 전수해야 그 문파 무공이 된다 (gycSectHtml, g_gyc.js). 무소속이면 예전처럼 기연에서 만나는 무공
  const member=P.sect&&P.sect!=='own'&&SECTS[P.sect];def.sect=null;def.key=mkKey(def);def.reg=member?0:1;
  G.made=G.made||{};for(const o of Object.values(G.made))if(o.reg&&o.key===def.key){o.reg=0;mkUnregister(o);log(`${o.n}은(는) 구성이 같아 ${n}(으)로 갈음합니다.`,'sys')}
  if(grp.subs&&grp.subs.length){def.srcN=mkSrcN(grp);def.sub=grp.subs.filter(x=>x.art).map(x=>x.art)}
  G.made[id]=def;const a=mkBuild(def);mkRegister(def);return a}
const mkKey=def=>def.forms.map(x=>x.a+':'+x.i).sort().join(',')+'|'+def.ult.a;
// 문파 무공 목록에 넣거나(문파 제자) 기연 무공으로 둔다(무소속)
function mkRegister(def){const a=ARTS[def.id];if(!a||!def.reg||a.reg)return;a.reg=1;
  if(def.sect&&SECTS[def.sect]){a.sect=def.sect;const L=SECTS[def.sect].arts;if(!L.some(q=>q.id===def.id))L.push({id:def.id,n:def.n,cls:def.cls,el:def.el,hi:false,made:1});a.d+=` ${SECTS[def.sect].n}에 전해진다.`}
  else{a.gyPool=1;a.d+=' 강호에 흘러 기연으로 만난다.'}}
function mkUnregister(def){const a=ARTS[def.id];if(a){a.gyPool=0;a.reg=0}if(def.sect&&SECTS[def.sect]){const L=SECTS[def.sect].arts,i=L.findIndex(q=>q.id===def.id);if(i>=0)L.splice(i,1)}}
// 기연: 무소속 창안 무공 가운데 아직 모르는 것 하나를 등급 가중 확률로
function mkGyRoll(src){const pool=Object.values(G.made||{}).filter(d=>d.reg&&!d.sect&&ARTS[d.id]&&!P.arts[d.id]);if(!pool.length)return null;
  const d=pick(pool);return Math.random()<(GY_P[src]||0)*(MK_GYW[d.grade]||0)?d.id:null}
function mkGyLearn(id){const a=ARTS[id];P.arts[id]={p:0,f:a.forms.map((f,i)=>i===0)};
  log(`기연: ${a.by}이(가) 창안한 ${AGR[a.grade]} 무공 [${a.n}]의 비급을 얻어 첫 초식 [${a.forms[0].n}]을(를) 깨쳤습니다. 나머지는 숙련이 차면 열립니다.`,'xp');if(hasWeaponFor(a.cls))setArt(id);return a}
{const r0=gyRoll,l0=gyLearn;gyRoll=src=>r0(src)||mkGyRoll(src);gyLearn=id=>ARTS[id]&&ARTS[id].made?mkGyLearn(id):l0(id)}
// 정의로 무공을 만든다 (창안할 때와 불러올 때). 재료 무공이 ARTS에 있어야 한다
function mkBuild(def){const g=def.grade;
  const forms=def.forms.map((x,i)=>{const a=ARTS[x.a],f=a&&a.forms[x.i];if(!f)return{...F(x.n,'melee',{m:1,cd:.4}),req:REQ[i],cost:0,bonus:BONUS[i],qp:GD.QSTAR.pct[i],m:1*(1+.06*i)*GMUL[g]};
    return{...f,n:x.n,req:REQ[i],cost:0,bonus:BONUS[i],qp:GD.QSTAR.pct[i],m:f.m/((1+.06*x.i)*mkMul(a))*(1+.06*i)*GMUL[g]}});
  const ua=ARTS[def.ult.a],steps=ua?ua.ult.steps.slice(1).map(x=>({...x,m:(x.m||1)/mkUltMul(ua)*GULT[g][1]})):[];
  // v215: 무공 특성(def.tr, 예전 저장에 남아 있을 수 있음)은 쓰지 않는다. 이펙트 색·연출은 펼치는 사람의 심법 (g_fxcol.js)
  ARTS[def.id]=artFx({id:def.id,side:null,cls:def.cls,el:def.el,n:def.n,forms,made:1,grade:g,
    ult:{n:def.ult.n,steps:[F('','circle',{rad:2.8,m:GULT[g][0],stun:.3}),...steps]},
    d:`${def.by}이(가) ${def.srcN.join('·')}의 심득을 모아 창안한 ${AGR[g]} 무공 · ${CLASS[def.cls].n}. 초식 ${forms.length}개와 필살기.`});
  return ARTS[def.id]}
function mkRebuild(){for(const def of Object.values(G.made||{})){if(!ARTS[def.id])mkBuild(def);mkRegister(def)}}
hook('gLoaded',()=>mkRebuild());
hook('trainTick',dt=>{const b=trnBusy;if(b&&b.k.startsWith('mk:')){b.t+=dt;const el=TRN.querySelector(`[data-tr="${b.k}"] .tcd`);if(el)el.style.width=Math.min(100,b.t/b.dur*100)+'%';
  if(b.t>=b.dur){trnBusy=null;mkFinish(b.k);renderTrain()}}});
