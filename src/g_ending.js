// ================= 엔딩: 한 생의 결말 (동훈님 2026-12-26 "기능을 더 넣진 않을게 … 완성도 있는 엔딩을 만들고 싶어") =================
// 새 시스템 없이, 생이 끝날 때 이미 있는 값(끝난 길·경지·별호·천하대전 1·2차·2막 갈래·통일·직위·가족·제자·숙적)을 읽어
//  1) 엔딩 칭호 하나(+작은 칭호 둘)  2) 그 뒤의 강호(세상의 결말 한 줄 + 남은 이들 몇 줄)를 고른다.
// 결과는 died 훅에서 강호사 기록(entry)에 실어 저장한다: e.end{id,n,line,subs} e.epi{world,kin[]} e.byh e.war1 e.war2 e.rankN e.endNew.
// 처음 이룬 칭호는 G.ends[id]=생 번호 (엔딩 모음, 강호사 창 맨 위). 표·글은 data/ending.json ENDING. 계획 문서 https://claude.ai/artifact/AhJ7UJsviRvZL1ZBL49Q23
// 윤회 화면(g_screens.js showRebirth)이 lifeSum(g_madi.js)·endEpiHtml·endNextHtml을 쓴다. 테스트 tests/t251_ending.js
const END=GD.ENDING;
const endCalm=c=>c==='천수'||c==='좌화'||c==='은거';
const endFill=(s,o)=>String(s||'').replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?o[k]:m);
// 이번 생의 대전 기록: 첫째가 1차, 2막이면 둘째가 2차
function endWars(){const wl=(G.wars||[]).filter(r=>r.life===P.lifeNo);return{w1:wl[0]||null,w2:actOf()===2?wl[1]||null:null,all:wl}}
const endWarTxt=r=>!r?'-':r.won?`${sideName(r.won)}의 승리${r.me==='승'?' · 이긴 편':r.me==='패'?' · 진 편':''}`:(r.n||'끝남');
// 2차 대전 뒤 세상: keep(지배 편이 지킴) / fall(저항 편이 이김) / none(승부 없음) / null(아직)
function endW2State(){if(actOf()!==2)return null;const s=PS(),{w2}=endWars();if(!w2)return s.br==='peace'&&realAge()>=S2.T.war?'none':null;
  if(!w2.won)return'none';return w2.won.some(f=>(s.rule||[]).includes(f))?'keep':'fall'}
// 칭호 조건 (data ENDING.TITLES[].if)
function endFlags(e,cause){const{w2,all}=endWars(),act2=actOf()===2,role=act2&&typeof myRole==='function'?myRole():'',my=myFac(),k=P.good-P.evil;
  const mt=typeof maraTier==='function'?maraTier():0,B=GD.BYH||{karma:40,mara:2},byh=P.byh||'';
  const e1=((P.pev&&P.pev.log)||[]).find(l=>l.id==='e1'),E1=(GD.PEV||[]).find(v=>v.id==='e1');
  const won2=!!(w2&&w2.me==='승');
  return{
    unifyMine:all.some(r=>r.unified&&r.unified===my),
    lightWin:won2&&role==='resist'&&PS().br==='마',
    resistWin:won2&&role==='resist',
    ruleWin:won2&&role==='rule',
    leader:typeof isLeader==='function'&&isLeader(),
    founder:P.sect==='own',
    jwa8:cause==='좌화'&&realmIdx()>=8,
    jwa7:cause==='좌화',
    elder:!!(e1&&E1&&e1.c===E1.ch[0].n)&&(cause==='천수'||cause==='은거'),
    retire:cause==='은거',
    lastHeir:!!SECTS[P.sect]&&typeof sectPop==='function'&&sectPop(P.sect)<=0,
    warDeath:!endCalm(cause)&&REG==='war_field',
    hero:!!byh&&k>=B.karma&&mt<B.mara,
    fiend:!!byh&&(k<=-B.karma||mt>=B.mara),
    young:!endCalm(cause)&&realAge()<END.young,
    any:true}}
function endJudge(e,cause){const f=endFlags(e,cause),hit=END.TITLES.filter(t=>f[t.if]);const m=hit[0]||END.TITLES[END.TITLES.length-1];
  return{id:m.id,n:m.n,line:josa(endFill(m.line,{n:e.name})),subs:hit.slice(1).filter(t=>t.if!=='any'&&!(t.grp&&t.grp===m.grp)).slice(0,END.subs).map(t=>t.n)}}
// 그 뒤의 강호: 세상 한 줄
function endWorld(){const{w1,all}=endWars(),uni=all.find(r=>r.unified);
  if(uni&&END.UNI[uni.unified])return END.UNI[uni.unified];
  if(G.unified&&END.UNI[G.unified.by])return END.UNI[G.unified.by];
  const st=endW2State();if(st){const W=END.WORLD[PS().br]||END.WORLD.peace;return W[st]}
  const y=Math.max(1,Math.ceil(warAge()-realAge()));
  if(!w1||actOf()===2&&S2.BR[PS().br]&&S2.BR[PS().br].war){let plan='';try{const p=warPlan();plan=p&&p.sides&&p.sides.length>=2?p.sides.map(sideName).join(' 대 '):''}catch(_){}
    if(plan&&realAge()<warAge())return josa(endFill(END.EARLY[w1?'war2':'war1'],{y,plan:`${plan}의 싸움`}))}
  return END.EARLY.after}
// 남은 이들: 많아야 세 줄
function endKin(e){const K=END.KIN,o=[];
  if(e.children&&e.children.length)o.push(endFill(K.child,{c:e.children[0]}));else if(e.spouse)o.push(endFill(K.spouse,{s:e.spouse}));
  const tch=(G.hugi||[]).filter(h=>h.tch&&h.tch.l===P.lifeNo&&!h.dead).length;if(tch)o.push(endFill(K.pupil,{k:tch}));
  else if((P.sjsMine||[]).length)o.push(K.book);
  const ew=P.ew||[];for(let i=ew.length-1;i>=0;i--){const r=ew[i];if(r.k!=='lost'&&r.k!=='lose'||!r.n)continue;const paid=ew.slice(i+1).some(q=>q.n===r.n&&(q.k==='kill'||q.k==='win'));o.push(endFill(paid?K.foe:K.foeAlive,{f:r.n}));break}
  const s=SECTS[P.sect];if(s&&o.length<3)o.push(endFill(sectPop(s.id)<=0?K.sectGone:K.sect,{s:s.n}));
  return o.slice(0,3).map(t=>josa(t))}
hook('died',(e,cause)=>{if(!P)return;try{
  const{w1,w2}=endWars();e.byh=P.byh||'';e.war1=endWarTxt(w1);e.war2=actOf()===2?endWarTxt(w2):'-';
  e.rankN=SECTS[P.sect]&&typeof rankName==='function'?rankName(P.sect)||'':'';if(typeof isLeader==='function'&&isLeader())e.rankN='교주';
  e.end=endJudge(e,cause);e.epi={world:endWorld(),kin:endKin(e)};
  G.ends=G.ends||{};e.endNew=G.ends[e.end.id]==null;if(e.endNew)G.ends[e.end.id]=P.lifeNo;
}catch(err){console.warn('ending',err)}});
// ---- 윤회 화면 조각 ----
function endEpiHtml(e){const p=e&&e.epi;if(!p)return'';
  return `<div class="card endepi"><h4>그 뒤의 강호</h4><p>${esc(p.world)}</p>${p.kin.map(t=>`<p class="note">${esc(t)}</p>`).join('')}</div>`}
function endNextHtml(e){const ns=STATUS[G.nextStatus],nw=G.rbNew||[],g=G.past,pk=g?((g.yg||[]).length+(g.tch||[]).length+(g.foe||[]).length+(g.fr||[]).length):0;
  const on=typeof RBKS!=='undefined'?RBKS.filter(r=>rbOn(r.id)).length:0,tot=typeof RBKS!=='undefined'?RBKS.length:0;
  return `<div class="card endnext"><h4>다음 생</h4><p class="note"><b class="gold">${esc(ns.n)}</b>(으)로 태어난다 · 보상 활력 <b class="gold">${G.bonusVit}</b>${G.wisCarry?` · 오성 +${G.wisCarry}`:''}${G.heir?' · 자식으로 이어 살 수 있다':''}</p>
    <p class="note">다음 생에 남는 흔적 ${pk?`${pk}가지`:'없음'} · 윤회록 ${on}/${tot} 열림 · 엔딩 모음 ${Object.keys(G.ends||{}).length}/${END.TITLES.length}</p>
    ${e&&e.endNew?`<p class="good">엔딩 모음에 새 칭호: ${esc(e.end.n)}</p>`:''}${nw.length?`<p class="good">이번 생으로 열린 윤회록: ${nw.map(esc).join(', ')}</p>`:''}</div>`}
// 강호사 창 맨 위: 엔딩 모음 (이룬 칭호만 밝게, 처음 이룬 생)
function endBookHtml(){const got=G.ends||{},n=Object.keys(got).length;
  return `<div class="card endbook"><div class="row2"><h4>엔딩 모음</h4><span class="tag">${n}/${END.TITLES.length}</span></div><div class="endgrid">${END.TITLES.map(t=>got[t.id]!=null?`<span class="on"><b>${esc(t.n)}</b><small>제${got[t.id]}생</small></span>`:`<span class="off"><b>？</b><small>${esc(t.n.length>2?t.n[0]+'…':'')}</small></span>`).join('')}</div></div>`}
// 원로 사건(prog.json PEV) 앞에 2막 갈래별 한 줄. 2차 대전에서 지배 편이 무너졌으면 붙이지 않는다
function endPevPre(v){if(!v||!END.PEV[v.id]||actOf()!==2)return'';const st=endW2State();if(st==='fall')return'';const t=END.PEV[v.id][PS().br];return t?t+' ':''}
// 생이 끝나 윤회 화면이 열리면 게임 위 알림을 치운다 (2026-12-26 점검: 입문 알림이 결산 글을 덮었다)
function endQuiet(){if(typeof SYS!=='undefined')SYS.innerHTML='';document.body.classList.remove('sys-on');for(const id of['banner','sban']){const b=$(id);if(b)b.classList.remove('on')}}
// ---- 마지막 장면 (엔딩 2단계): 죽음과 윤회 화면 사이 ①끝난 길별 장면 ②칭호 카드 ③그 뒤의 강호 한 줄씩. 화면을 누르면 건너뛴다 ----
// 새 그림 없이 멈춘 게임 화면에 색 걸름(쓰러짐 잿빛·천수 저녁빛·좌화 빛·은거 따뜻함)과 글만 얹는다. 시간은 ENDING.SCENE(초).
// 자동 시험(navigator.webdriver)에서는 바로 윤회 화면으로 간다 (시험 수십 개가 죽은 뒤 결산을 바로 읽는다). t251은 END_FORCE=true로 장면을 본다.
let END_FORCE=false,endScT=[];
function endSceneKind(e,cause){return cause==='좌화'?'jwa':cause==='은거'?'retire':cause==='천수'?'age':e&&e.end&&e.end.id==='warfall'?'war':'fall'}
function endScene(e,cause,done){const S=END.SCENE;if((navigator.webdriver&&!END_FORCE)||!S||!e||!e.end){done();return}
  const k=endSceneKind(e,cause),st=$('stage');let el=$('endsc');if(!el){el=document.createElement('div');el.id='endsc';st.appendChild(el)}
  const fin=()=>{endScT.forEach(clearTimeout);endScT=[];el.className='';el.innerHTML='';document.body.classList.remove('end-on','end-'+k);done()};
  document.body.classList.add('end-on','end-'+k);endQuiet();
  const at=(t,f)=>endScT.push(setTimeout(f,t*1000));
  el.className='on';el.innerHTML=`<div class="es1">${esc(josa(endFill(S.line[k],{n:e.name})))}</div>`;
  at(S.t1,()=>{el.innerHTML=`<div class="es2">${e.byh?`<small>「${esc(e.byh)}」</small>`:''}<b>${esc(e.name)}</b><div class="endt">${esc(e.end.n)}</div><p>${esc(e.end.line)}</p></div>`});
  const lines=[e.epi&&e.epi.world,...(e.epi?e.epi.kin:[])].filter(Boolean);
  at(S.t1+S.t2,()=>{el.innerHTML=`<div class="es3"><h4>그 뒤의 강호</h4></div>`;const box3=el.querySelector('.es3');
    lines.forEach((t,i)=>at(i*S.per,()=>{const p=document.createElement('p');p.textContent=t;box3.appendChild(p)}));
    at(lines.length*S.per+S.hold,fin)});
  el.onclick=fin}
