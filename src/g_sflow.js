// ================= v317 정세 사건 = NPC 퀘스트 흐름 (동훈님 2026-12-17) =================
// "정세 임무가 내가 있던 지역에서 시작되는 게 이상해. 시작 퀘를 NPC를 통해 받고, 진행하다 보면 선택지를 나눠 주고, 그 선택지에 따라
//  퀘스트를 진행하면서 천하대전으로 이어지게. 매 생마다 같은 게 아니라 이전 생들로 바뀐 구도·문파·세력에 영향을 받게."
// 사건 하나 = 다섯 마디 (P.story.fl[evId].st):
//   call   서신이 온다. 부른 사람(내 문파 장문인, 문파가 없거나 점령·봉문·절멸이면 가까운 성도의 세력 연락관)에게 가서 '맡는다'
//   probe  현장(place)으로 간다. 도착하면 마당 장면이나 '현장' 알림, 살필 적(probe.kinds)이 있으면 그들을 꺾는다
//   choose 갈림길: 그 자리에서 선택지가 뜬다(정세 창·부른 사람 대화에서도 고른다)
//   branch 갈래 임무. 사건 전용 적은 그 현장(branch가 있으면 그곳)에 들어설 때만 나온다 (g_story2.js evFoes)
//   report 부른 사람에게 돌아가 보고 (임무가 없는 선택은 고르면 끝)
// 현장·사건 글은 이번 생의 세상(지난 대전 승자, 점령·봉문된 문파, 세력의 힘과 관계)과 생 번호로 달라진다. 데이터 data/sflow.json SFLOW.
// 다음 사건의 때가 오면 고르지 못한 사건은 전처럼 기본 선택으로 흘러간다(g_story.js tick). 테스트 tests/t230_sflow.js
const SFL=GD.SFLOW;
const sflEv=id=>SFL.EV[id]||SFL.default;
const sflOf=e=>{if(!e||!P||!P.story)return null;const s=PS();return s.fl&&s.fl[e.id]||null};
const sflHash=str=>{let h=7;for(const c of String(str))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)};
const sflSeed=e=>sflHash(`${G.lives}|${P.lifeNo}|${e.id}`);
const sflOut=id=>!!REGIONS[id]&&!/^in_/.test(id);
// 한 지역(전각 안·위층까지)에서 사람 찾기: {reg,n}
function sflLoc(reg,pred){const R=REGIONS[reg];if(!R)return null;const ids=[reg,...(R.halls||[]).flatMap(h=>[h.id,...((REGIONS[h.id]||{}).floorIds||[])])];
  for(const id of ids){const n=((REGIONS[id]||{}).npcs||[]).find(pred);if(n)return{reg:id,n}}return null}
const sflRegName=id=>{const R=REGIONS[id];if(!R)return id;const pv=typeof provOf==='function'?provOf(id):null,pn=pv&&typeof pvName==='function'?pvName(pv):'';return R.name+(pn&&!R.name.startsWith(pn)&&id!=='gaebong'?` (${pn})`:'')};
// ---- 부른 사람 ----
function sflSectOk(id){return id&&id!=='own'&&SECTS[id]&&!(G.occ&&G.occ[id])&&!(G.seal&&G.seal[id])&&!(G.gone&&G.gone[id])&&!(P.leader&&P.leader===id)}
// 2026-12-26 (동훈님 '정세 다듬기'): 사건마다 부르는 사람이 다르다. sflow.json EV[ev].who = 차례대로 찾을 자리, 첫째로 있는 사람이 부른다.
//   hq 장문인 · law 집법 장로 · elder 전공 장로 · elder2 대장로 · jigak 지객 · hobeop 호법 · aide 장문 집사 · maeng 내 맹 총단 대장로(맹 소속일 때)
//   다 없으면 장문인, 문파를 못 쓰면 가까운 성도의 세력 연락관 (전과 같다)
const SFL_ROLE={hq:s=>n=>n.hq===s,elder:s=>n=>n.elder===s&&n.id==='elder',elder2:s=>n=>n.elder===s&&n.id==='elder2'};
const sflRolePred=(r,s)=>SFL_ROLE[r]?SFL_ROLE[r](s):n=>n.ssid===s&&n.srole===r;
function sflCaller(e){const who=(e&&sflEv(e.id).who)||[];
  for(const r of who){
    if(r==='maeng'){const al=typeof maengOf==='function'&&maengOf(),mid=al&&'maeng_'+al;if(!mid||!REGIONS[mid]||P.leader)continue;const l=sflLoc(mid,n=>n.id==='melder0');if(l)return{k:'npc',mg:1,reg:l.reg,nid:l.n.id,n:l.n.n};continue}
    if(r==='hq'||!sflSectOk(P.sect))continue;const l=sflLoc('hq_'+P.sect,sflRolePred(r,P.sect));if(l)return{k:'npc',sect:P.sect,reg:l.reg,nid:l.n.id,n:l.n.n}}
  if(sflSectOk(P.sect)){const l=sflLoc('hq_'+P.sect,n=>n.hq===P.sect);if(l)return{k:'sect',reg:l.reg,hq:P.sect,n:l.n.n}}
  const f=myFac(),id={정:'jeong',사:'sa',관:'gunbu'}[f]||(P.side==='사'?'sa':'jeong');
  const L=Object.keys(REGIONS).filter(k=>REGIONS[k].city==='cap'||k==='gaebong').map(k=>sflLoc(k,n=>n.id===id)).filter(Boolean);
  let best=L.find(l=>l.reg==='gaebong')||L[0];
  if(REG&&L.length>1&&typeof regHops==='function'){const d=regHops(REG);for(const l of L)if(d[l.reg]!=null&&(d[best.reg]==null||d[l.reg]<d[best.reg]))best=l}
  return best?{k:'fac',reg:best.reg,id,n:best.n.n}:{k:'fac',reg:'gaebong',id,n:'정의맹 연락관'}}
const sflIsCaller=(c,n)=>!!(c&&n&&(c.k==='npc'?n.id===c.nid&&n.n===c.n:c.hq?n.hq===c.hq:n.id===c.id));
const sflInSect=c=>!!(c&&(c.k==='sect'||c.sect));
// ---- 현장 고르기 (생마다 다르다) ----
function sflSect(sel,fac,tier,seed){const pop=s=>typeof sectPop==='function'?sectPop(s.id):0;
  const L=Object.values(SECTS).filter(s=>alFac(s.al)===fac&&(!tier||s.tier===tier)&&s.id!=='own'&&!(G.gone&&G.gone[s.id])&&REGIONS['hq_'+s.id]);if(!L.length)return null;
  if(sel==='mine'){const m=L.find(s=>s.id===P.sect);if(m)return m;sel='weak'}
  if(sel==='occ'||sel==='seal'){const o=sel==='occ'?G.occ:G.seal,m=L.filter(s=>o&&o[s.id]);if(m.length)return m[seed%m.length];sel='weak'}
  if(sel==='rand')return L[seed%L.length];
  L.sort((a,b)=>sel==='strong'?pop(b)-pop(a):pop(a)-pop(b));return L[0]}
const sflGate=s=>{for(const k of['_gate','_outer','_1',''])if(REGIONS['hq_'+s.id+k])return 'hq_'+s.id+k;return null};
function sflLm(prov,seed){const L=Object.keys(REGIONS).filter(k=>k.startsWith('lm_'+prov+'_')&&!REGIONS[k].city&&!/성도/.test(REGIONS[k].name));return L.length?L[seed%L.length]:REGIONS['pv_'+prov]?'pv_'+prov:null}
function sflAt(at,e,c,seed){
  // 2026-12-26: any:<at>|<at>|… = 생마다(seed) 다른 하나부터 차례로 시도한다
  if(String(at).startsWith('any:')){const L=String(at).slice(4).split('|');for(let i=0;i<L.length;i++){const p=sflAt(L[(seed+i)%L.length],e,c,seed);if(p&&REGIONS[p.reg])return p}return null}
  const a=String(at).split(':');
  switch(a[0]){
    case'reg':return REGIONS[a[1]]?{reg:a[1]}:null;
    case'caller':return{reg:c.reg};
    case'own':{const f=myFac();return{reg:{정:'maeng_jeong',사:'maeng_sacheon',마:'hq_cheonma'}[f]||(f==='관'?'gaebong':c.reg)}}
    case'maeng':return REGIONS['maeng_'+a[1]]?{reg:'maeng_'+a[1]}:null;
    case'lm':{const r=sflLm(a[1],seed);return r?{reg:r}:null}
    case'lmR':{const id=a[1]==='caller'?(c.hq&&REGIONS['hq_'+c.hq]?'hq_'+c.hq:c.reg):a[1],   // v318 (윤회 시뮬): 장문인이 전각 안(내전)에 있으면 그 방이 아니라 본산이 있는 성에서 찾는다. 전엔 2막 사건 현장이 장문인 집무실이 됐다
      pv=typeof provOf==='function'&&provOf(id),r=pv&&sflLm(pv,seed);return r?{reg:r}:null}
    case'gate':case'lmS':{const s=sflSect(a[1],a[2],a[3],seed);if(!s)return null;if(a[0]==='gate'){const r=sflGate(s);return r?{reg:r,sid:s.id}:null}
      const pv=typeof provOf==='function'&&provOf('hq_'+s.id),r=pv&&sflLm(pv,seed);return r?{reg:r,sid:s.id}:null}}
  return null}
function sflPlace(rules,e,c){const seed=sflSeed(e);for(const r of rules||[])if(condOk(r.cond)){const p=sflAt(r.at,e,c,seed);if(p&&REGIONS[p.reg])return p}
  return sflAt('lmR:caller',e,c,seed)||{reg:c.reg}}
const sflVary=e=>{const v=(sflEv(e.id).vary||[]).find(o=>condOk(o.cond));return v?v.t:''};
const sflFill=(t,o)=>josa(String(t).replace(/\{(\w+)\}/g,(_,k)=>o[k]!=null?o[k]:''));
// 2026-12-26: 현장 이름이 박힌 사건 글(개봉 근교·개봉에서)은 이번 생의 현장으로 (sflow.json EV[ev].t)
const sflEvText=e=>{const t=SFL.EV[e.id]&&SFL.EV[e.id].t,f=sflOf(e);return t&&f?sflFill(t,{p:sflRegName(f.p)}):e.t};
// ---- 사건이 열린다: 서신 ----
function sflStart(e){const s=PS();s.fl=s.fl||{};if(s.fl[e.id])return s.fl[e.id];const c=sflCaller(e),D=sflEv(e.id),p=sflPlace(D.place,e,c),b=D.branch?sflPlace(D.branch,e,c):p;
  const ev=curEv(),i=ev.indexOf(e),pe=i>0?ev[i-1]:null,pk=pe&&s.pick[pe.id],prev=pe&&pk!=null&&pk>=0&&pe.ch[pk]?{e:pe.n,c:pe.ch[pk].n}:null;
  const f=s.fl[e.id]={st:'call',c,p:p.reg,sid:p.sid||null,br:b.reg,vary:sflVary(e),prev};
  const r=c.reg==='gaebong'?'개봉':sflRegName(c.reg);
  log(sflFill(SFL.letter[sflInSect(c)?'sect':c.mg?'maeng':'fac'],{c:c.n,e:e.n,r}),'sys');if(prev)log(sflFill(SFL.letter.prev,{pe:prev.e,pc:prev.c}),'info');
  showBanner('서신',`${c.n} · ${e.n}`);return f}
const sflProbe=e=>sflEv(e.id).probe||SFL.default.probe;
// 부른 사람에게서 '맡는다'
function sflTake(e){const f=sflOf(e);if(!f||f.st!=='call')return;f.st='probe';
  log(`[${e.n}] ${sflFill(sflProbe(e).t,{p:sflRegName(f.p)})}. 주황 화살표가 현장을 가리킨다.`,'sys');
  if(REG===f.p)setTimeout(()=>{if(playing)sflArrive(e)},300)}
// 현장에 닿았다
function sflArrive(e){const f=sflOf(e);if(!f||f.st!=='probe'||REG!==f.p||f.here)return;f.here=1;const pr=sflProbe(e);
  showBanner('현장',`${e.n} · ${REGIONS[REG].name}`);if(f.vary)log(`[${e.n}] ${f.vary}`,'info');
  if(pr.kinds&&pr.kinds.length&&sflOut(REG)){const n=sflSpawn(e,pr.kinds,pr.n||2,'sfp');if(n){log(`[${e.n}] ${n}명이 현장을 지키고 있다. 꺾고 단서를 찾자.`,'dmg');return}}
  setTimeout(()=>{if(playing)sflClue(e)},900)}
function sflSpawn(e,kinds,want,tag){if(!P||!REGION()||G.duel)return 0;let made=0;const[r0,r1]=SFL.probeR;
  for(let t=0;t<80&&made<want;t++){const an=Math.random()*Math.PI*2,r=r0+Math.random()*(r1-r0),x=P.x+Math.cos(an)*r,y=P.y+Math.sin(an)*r;if(!walkAt(x,y))continue;
    const k=kinds[made%kinds.length],fc=kindFac(k);let m;if(fc)m=mkFac(fc,FAC_KIND[fc].indexOf(k)===1?1:0,x,y);else if(MOBS[k])m=mkMob(k,x,y);else continue;
    m[tag]=e.id;m.angry=1;m.aggro=true;m.tgt=null;m.name=`${e.n} · ${m.name}`;mobs.push(m);made++}
  return made}
// 단서를 얻고 갈림길
// 2026-12-26: 현장에서 무엇을 알아냈는지 한 줄 (sflow.json EV[ev].clue, cond가 맞는 첫 줄). 갈림길 카드에도 남는다
const sflClueTxt=(e,f)=>{const o=(sflEv(e.id).clue||SFL.default.clue||[]).find(o=>condOk(o.cond));return o?sflFill(o.t,{p:sflRegName(f.p),c:f.c.n}):''};
function sflClue(e){const f=sflOf(e);if(!f||f.st!=='probe')return;f.st='choose';mobs=mobs.filter(m=>m.sfp!==e.id||m.hp>0);f.clue=sflClueTxt(e,f);
  if(f.clue)log(`[${e.n}] 단서 · ${f.clue}`,'info');
  log(`[${e.n}] 현장을 살폈다. 이제 어느 편에 설지 정할 때다.`,'xp');
  if(typeof MADANG!=='undefined'&&MADANG.ev[e.id]){P.mdgQ=e.id;return}   // 마당 장면이 끝나면 정세 창이 열린다 (g_scene.js mdgEnd)
  if(playing&&$('win').hidden)openPanel('story')}
hook('kill',m=>{if(!m||!m.sfp||!P||!P.story)return;const e=evOf(m.sfp);if(e&&!mobs.some(o=>o!==m&&o.sfp===e.id&&o.hp>0))setTimeout(()=>{if(playing)sflClue(e)},700)});
hook('regionLoaded',id=>{if(!P||!P.story||!PS().open)return;const e=evOf(PS().open),f=sflOf(e);if(!f||f.st!=='probe'||id!==f.p)return;f.here=0;setTimeout(()=>{if(playing&&REG===id)sflArrive(e)},1300)});
// 갈래 임무에 현장을 적어 둔다 (g_story2.js evFoes는 q.reg 맵에서만 적을 낸다)
function sflPicked(e,i,auto){const f=sflOf(e);if(!f)return;const q=P.quests.find(q=>q.story===e.id);
  if(auto){f.st='done';f.auto=1;if(q)q.reg=q.reg||f.br;mobs=mobs.filter(m=>m.sfp!==e.id);return}
  if(q){q.reg=f.br;f.st='branch';if(REG!==f.br)log(`[${e.n}] 임무의 적은 ${sflRegName(f.br)}에 있다. 끝내면 ${f.c.n}에게 보고하자.`,'sys')}else f.st='done'}
// 보고는 부른 사람에게서만
function sflReportOk(q){if(!q||!q.story)return true;const e=evOf(q.story),f=sflOf(e);if(!f||f.st==='done'||f.auto)return true;return !!(sflTalk&&sflIsCaller(f.c,sflTalk))}
let sflTalk=null;
hook('questDone',q=>{if(!q.story)return;const f=sflOf(evOf(q.story));if(f)f.st='done'});
// 지금 할 일 (화살표·임무 줄): 열린 사건이 먼저, 그다음 보고할 갈래 임무
function sflStep(e){const f=sflOf(e);if(!f)return null;const q=P.quests.find(q=>q.story===e.id);
  if(f.st==='call')return{reg:f.c.reg,who:f.c,t:`${f.c.n}에게 가서 듣는다`,l:f.c.n};
  if(f.st==='probe')return{reg:f.p,t:`${sflRegName(f.p)} 현장`,l:'현장'};
  if(f.st==='choose')return{t:'갈림길 · 고르기',choose:1};
  if(f.st==='branch'&&q){const d=q.have>=q.cnt;return d?{reg:f.c.reg,who:f.c,t:`${f.c.n}에게 보고`,l:'보고 · '+f.c.n}:{reg:f.br,t:`${sflRegName(f.br)}에서 ${q.n}`,l:q.n}}
  return null}
function sflCur(){if(!P||!P.story)return null;const s=PS();if(s.open){const e=evOf(s.open),st=sflStep(e);if(st)return{e,st}}
  for(const e of curEv()){const f=sflOf(e);if(f&&f.st==='branch'){const st=sflStep(e);if(st)return{e,st}}}return null}
// ---- 화살표 (기연 길잡이와 같은 그림, 주황) ----
const SFL_C={};
function sflMarks(){if(!playing||!P||!REG||(typeof acadOn==='function'&&acadOn())||typeof gytRoute!=='function')return[];const c=sflCur();if(!c||!c.st.reg)return[];const t=c.st,tag='정세 · ';
  if(t.reg===REG){if(!t.who)return[];const l=sflLoc(REG,n=>sflIsCaller(t.who,n));if(!l||l.reg!==REG)return[];const n=l.n;return[{x:n.x,y:n.y,l:tag+t.l,h:84,rgb:SFL.rgb,hex:SFL.hex}]}
  const k=REG+'|'+t.reg;let r=SFL_C[k];if(!r||time-r.t>2)r=SFL_C[k]={t:time,r:gytRoute(REG,id=>id===t.reg)};r=r.r;if(!r||!r.h)return[];
  const rn=REGIONS[t.reg]?REGIONS[t.reg].name:'',nm=tag+t.l+(rn&&rn!==t.l?' · '+rn:'');
  if(r.g){const g=r.g,ty=typeof portalTagY==='function'?portalTagY(g):toScreen(g.x,g.y).y-60;return[{x:g.x,y:g.y,l:nm,h:toScreen(g.x,g.y).y-ty+38,tag:1,dx:portalTagDx(g),rgb:SFL.rgb,hex:SFL.hex}]}
  const S=N,H2=NH,m=1.2,x=r.side==='w'?m:r.side==='e'?S-m:clamp(P.x,3,S-3),y=r.side==='n'?m:r.side==='s'?H2-m:clamp(P.y,3,H2-3);return[{x,y,l:nm,h:40,rgb:SFL.rgb,hex:SFL.hex,edge:1}]}
hook('drawList',list=>{if(!P||!P.story||typeof acadMarkDraw!=='function')return;for(const m of sflMarks())list.push({L:LY.TOP,d:99992,f:()=>acadMarkDraw(m)})});
// ---- 정세 창 사건 카드에 붙는 줄 ----
function sflCardHtml(e){const f=sflOf(e);if(!f)return'';const st=sflStep(e),L=[];
  if(f.prev)L.push(`<p class="note">${esc(sflFill(SFL.letter.prev,{pe:f.prev.e,pc:f.prev.c}))}</p>`);
  if(f.vary&&f.st!=='call')L.push(`<p><b class="gold">이번 생의 정세</b> <small>${esc(f.vary)}</small></p>`);
  // 고르는 때엔 단서가 요약 화면에서도 보이게 문단(p)이 아닌 칸으로 (터치 창은 긴 문단을 팝업으로 옮긴다, g_brief.js)
  if(f.clue)L.push(f.st==='choose'?`<div class="sflclue"><b class="gold">단서</b> <small>${esc(f.clue)}</small></div>`:`<p><b class="gold">현장에서 알아낸 것</b> <small>${esc(f.clue)}</small></p>`);
  L.push(`<p class="note">부른 사람 <b>${esc(f.c.n)}</b> · 현장 <b>${esc(sflRegName(f.p))}</b>${f.br!==f.p?` · 임무 <b>${esc(sflRegName(f.br))}</b>`:''}</p>`);
  if(st&&!st.choose)L.push(`<p class="good">다음: ${esc(st.t)}</p>`);
  return L.join('')}
// 부른 사람 대화 맨 위
function sflDlg(n){if(!P||!P.story)return'';const out=[];
  for(const e of curEv()){const f=sflOf(e);if(!f||!sflIsCaller(f.c,n))continue;const q=P.quests.find(q=>q.story===e.id),qi=P.quests.indexOf(q);
    if(f.st==='call'){const my=myFac(),pov=e.pov&&e.pov[my];
      out.push(`<div class="card"><div class="row2"><h4>${esc(e.n)}</h4><span class="tag">부름</span></div><p class="note">"${esc(sflInSect(f.c)?'왔느냐. 강호가 심상치 않다.':'오셨구려. 들어 보시오.')}"</p><p>${esc(sflEvText(e))}</p>${f.vary?`<p><b class="gold">이번 생의 정세</b> <small>${esc(f.vary)}</small></p>`:''}${pov?`<p><small>${esc(pov)}</small></p>`:''}
        <p class="note">${esc(sflFill(sflProbe(e).t,{p:sflRegName(f.p)}))}.</p><div class="ib">${B('sfltake:'+e.id,'맡는다',{pri:1})}</div></div>`)}
    else if(f.st==='choose')out.push(evCard(e));
    else if(f.st==='branch'&&q)out.push(`<div class="card"><div class="row2"><h4>${esc(e.n)}</h4><span class="tag">${esc(e.ch[PS().pick[e.id]].n)}</span></div><p>임무 [${esc(q.n)}] <b class="num">${q.have}/${q.cnt}</b> · ${esc(sflRegName(f.br))}</p><div class="ib">${B('qdone:'+qi,q.have>=q.cnt?'보고하기':'진행 중',{pri:q.have>=q.cnt,d:q.have<q.cnt})}</div></div>`);
    else if(f.st==='probe')out.push(`<p class="note">"${esc(sflRegName(f.p))}에 다녀오너라. ${esc(e.n)}의 진상을 알아야 한다."</p>`)}
  return out.join('')}
hook('npcDlg',c=>{if(!P||!P.story||!c.n)return;sflTalk=c.n;const h=sflDlg(c.n);if(!h)return;c.html=h+(c.html??pNpcBase(c.n))});
hook('sectAct',c=>{if(c.a!=='sfltake')return;c.done=true;c.r=true;const e=evOf(c.x);if(e)sflTake(e)});
hook('panelDrawn',()=>{if(panel!=='npc')sflTalk=null});
