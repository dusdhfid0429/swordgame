// ================= 세력 입문 흐름: 정파·사파·마교·군부에 처음 들면 그 세력의 몸가짐을 익힌다 =================
// 동훈님 2026-12-30: "각 세력의 특징을 알 수 있는 퀘스트까지는 아니고 흐름이 있으면 좋겠어. 강호인으로 지내다가 군부에 들어간 거잖아? 그런 익혀야 될 게 있지 않을까?"
// - 문파에 처음 들면(sectActDone sjoin) 그 문파 세력(pfac)의 흐름 ENTRY[세력]이 P.ent로 열린다. 내 문파(own)·세외는 없다.
// - 마디는 하나씩 열리고 왼쪽 위 임무 줄(questTrack → entTrackHtml)에 보인다. 문파를 떠나면 흐름도 끝난다.
// - 마디 종류(k)와 판정은 ENT_K 표. 세는 것(순찰·처치·의뢰)은 그 마디가 열린 뒤부터 센다(P.ent.c, 마디가 바뀌면 비운다).
// - 대화 마디(talk)는 그 NPC 창을 열면 맨 위에 세력의 말씀 카드가 뜨고 끝난다 (g_ui.js pNpc가 entTalkHtml을 부른다).
// - 마교는 입마곡 시험(g_imagok.js) 동안 흐름 줄을 감추고, 첫 마디가 '입마곡 통과'다.
// 데이터 data/entry.json ENTRY. 테스트 tests/t259_entry.js. 문서 docs/tdd/26_세력_문파.md
const ENTRY=GD.ENTRY;
const entOn=()=>!!(P&&P.ent&&!P.ent.end&&P.sect===P.ent.sid&&ENTRY[P.ent.f]);
const entDef=()=>ENTRY[P.ent.f];
const entStep=()=>entOn()?entDef().steps[P.ent.i]:null;
const entUnitArt=()=>{const u=P.gbu&&SABU.geumgun&&SABU.geumgun.find(u=>u.cls===P.gbu);return u&&u.path&&u.path[0]};
const entNpcOk=(spec,n)=>{const[k,v]=spec.split(':');return n&&String(n[k])===v};
// 처치 대상: bandit 도적·혈교 무리, foe 내 세력의 적 무인, fac:정 그 세력 무인
function entKillOk(who,e){if(!e||e.acadDummy||e.duel||e.acadSpar||!e.d)return false;const f=e.d.fac;
  return who.split('|').some(w=>w==='bandit'?!f&&!e.d.beast&&/산적|채주|혈교/.test(e.kind||''):w==='foe'?!!f&&facFoe(f,pfac()):w.startsWith('fac:')?f===w.slice(4):false)}
// 마디마다 [지금, 목표]
const ENT_K={
  talk:s=>[P.ent.c.talk?1:0,1],
  patrol:s=>[Object.keys(P.ent.c.pv||{}).length,s.v],
  kill:s=>[P.ent.c.kill||0,s.v],
  quest:s=>[P.ent.c.q||0,s.v],
  pyo:s=>[Math.max(0,(P.pyoN||0)-(P.ent.c.pyo0||0)),s.v],
  pyorob:s=>[Math.max(0,(P.pyoN||0)+(P.cvRob||0)-(P.ent.c.pr0||0)),s.v],
  mast:s=>{const id=entUnitArt(),a=id&&P.arts[id];return[Math.floor(a?a.p:0),s.v]},
  imk:s=>[P.imk&&P.imk.st==='done'?1:0,1],
  dang:s=>[P.dang?1:0,1],
  rank:s=>[rankIdx(P.ent.sid),s.v]};
const entProg=(s=entStep())=>s?(ENT_K[s.k]||(()=>[0,1]))(s):[0,1];
function entBegin(){const s=SECTS[P.sect];if(!s||P.sect==='own')return;const f=pfac();if(!ENTRY[f]||(P.entDone||{})[f])return;
  P.ent={f,sid:P.sect,i:0,c:{}};const D=ENTRY[f];entArm();log(`[${D.n}] ${D.intro} 첫 할 일: ${D.steps[0].n} (${D.steps[0].h}).`,'info');showBanner(D.n,`${s.n} 입문 · ${D.steps.length}마디`)}
// 마디가 열릴 때: 세는 것의 기준을 잡고 할 일을 알린다
function entArm(){P.ent.c={pyo0:P.pyoN||0,pr0:(P.pyoN||0)+(P.cvRob||0)};const s=entStep();if(!s)return;
  if(P.ent.i>0)log(`${entDef().n} ${P.ent.i+1}/${entDef().steps.length}: ${s.n}${s.k!=='talk'&&s.say?` · ${s.say.join(' ')}`:''}`,'info')}
function entCheck(){if(!P||!P.ent||P.ent.end)return;if(P.sect!==P.ent.sid){P.ent.end=1;return}
  for(let g=0;g<8;g++){const s=entStep();if(!s)return;const[h,v]=entProg(s);if(h<v)return;
    const D=entDef();if(D.step)addMerit(P.ent.sid,D.step);P.ent.i++;
    if(P.ent.i>=D.steps.length){entFinish();return}log(`${D.n}: [${s.n}] 마침.`,'xp');entArm()}}
function entFinish(){const D=entDef(),r=D.done||{},sid=P.ent.sid;P.ent.end=1;(P.entDone=P.entDone||{})[P.ent.f]=1;
  if(r.merit)addMerit(sid,r.merit);P.fame+=r.fame||0;P.silver+=r.silver||0;P.good+=r.good||0;if(r.feat)feat(r.feat);
  log(`[${D.n}]을(를) 마쳤습니다.${r.merit?` ${SECTS[sid].n} 공적 +${r.merit}`:''}${r.fame?`, 명성 +${r.fame}`:''}${r.silver?`, 은자 ${r.silver}`:''}`,'xp');showBanner(r.ban||D.n,SECTS[sid].n)}
// 왼쪽 위 임무 줄
function entTrackHtml(){if(!entOn()||(typeof imkOn==='function'&&imkOn()))return'';const D=entDef(),s=entStep();if(!s)return'';const[h,v]=entProg(s);
  return `<h5>${esc(D.n)} ${P.ent.i+1}/${D.steps.length}</h5><div>${esc(s.n)}${v>1?` <b>${Math.min(h,v)}/${v}</b>`:''} <small class="dim">${esc(s.h||'')}</small></div>`}
// 대화 마디: 그 NPC 창 맨 위에 말씀 카드
function entTalkHtml(n){const s=entStep();if(!s||s.k!=='talk'||!entNpcOk(s.npc,n))return'';P.ent.c.talk=1;const D=entDef();setTimeout(entCheck,0);
  return `<div class="card ent"><h4>${esc(D.n)} <small class="dim">${esc(s.n)}</small></h4>${s.say.map(t=>`<p>${esc(t)}</p>`).join('')}</div>`}
hook('sectActDone',c=>{if(c.a==='sjoin'&&P.sect===c.x&&(!P.ent||P.ent.sid!==c.x||P.ent.end))entBegin()});
hook('kill',e=>{const s=entStep();if(s&&s.k==='kill'&&entKillOk(s.who,e)){P.ent.c.kill=(P.ent.c.kill||0)+1;entCheck()}});
hook('regionLoaded',id=>{const s=entStep();if(s&&s.k==='patrol'&&String(id).startsWith('pv_')){(P.ent.c.pv=P.ent.c.pv||{})[id]=1;entCheck()}});
hook('questDone',q=>{const s=entStep();if(s&&s.k==='quest'&&q&&q.sect===P.sect){P.ent.c.q=(P.ent.c.q||0)+1;entCheck()}});
let entT=0;hook('tick',dt=>{if((entT-=dt)>0)return;entT=.5;if(P&&P.ent&&!P.ent.end)entCheck()});
