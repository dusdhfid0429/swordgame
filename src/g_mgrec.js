// ================= 마교 추천서 임무 (동훈님 2026-12-26) =================
// "개봉의 마교 밀사(관찰관) 임무를 수행하고 나면 추천서를 받게 하고, 추천서를 보유한 채 방문하면 공격당하지 않게.
//  임무는 마교답게 암살 등의 스토리가 있게. 정파·사파·낭인·군부는 각각 스토리가 다르게."
// - 개봉 마교 밀사 대화 맨 위에 카드. 출신(맡는 순간의 문파 세력)으로 줄거리 하나를 고른다: 정 배신의 맹세 · 사 피값의 거래 · 낭 이름 없는 칼 · 관 두 얼굴의 첩자.
// - 단계 hunt: 현장(sflAt 문법)으로 화살표가 가리키고, 들어서면 표적(이름 붙은 고수, 생명 tgtHp배)과 호위가 7~10칸 밖에 나타난다. 표적을 베면 다음 단계.
//   back: 개봉 밀사에게 돌아와 보고. opts가 있으면 골라야 한다(추천서 등급 g·우호도·악업·은자). last면 추천서.
// - 추천서 P.mgRec{g,n,line,spy}: 마교 무인(fac 마)이 먼저 덤비지 않는다(mobFoeP, 결전장·천하대전 습격조 빼고). 마교 가입의 명성·악업 조건을 묻지 않고,
//   가입하면 등급만큼 공적을 얹고 추천서는 내놓는다. 지닌 채 마교 무인을 죽이면 추천서는 찢긴다. 윤회하면 P가 새로 만들어지니 사라진다.
// 데이터 data/mgrec.json MGREC, 테스트 tests/t249_mgrec.js, 문서 docs/tdd/31_마교_마성.md
const MGR=GD.MGREC;
const mgrLineOf=()=>{if(!P)return'낭';const s=P.sect&&P.sect!=='own'&&SECTS[P.sect];if(!s)return'낭';const f=alFac(s.al);return f==='정'||f==='사'||f==='관'?f:'낭'};
const mgrL=()=>P&&P.mgr?MGR.lines[P.mgr.line]:null;
const mgrStep=()=>{const L=mgrL();return L?L.steps[P.mgr.i]:null};
const mgrHome=()=>{const n=NPCS.find(n=>n.id==='magyo');return n?{reg:'gaebong',n}:null};   // 개봉 사람들은 REGIONS가 아니라 NPCS에 있다 (g_life.js npcsHere)
const mgrIsWho=n=>!!(n&&n.id==='magyo'&&!n.hq);
const mgrFill=t=>{const m=P.mgr||{};return josa(String(t||'').replace(/\{p\}/g,m.reg?sflRegName(m.reg):'현장').replace(/\{s\}/g,m.sid&&SECTS[m.sid]?SECTS[m.sid].n:'정파'))};
const mgrGrade=()=>{const g=(P.mgr&&P.mgr.g)||0;return MGR.grades.find(o=>g>=o.min)||MGR.grades[MGR.grades.length-1]};
function mgrWhy(){if(!P)return'';if(P.sect==='cheonma')return'이미 천마신교의 교도다.';if(P.mgRec)return'';if(typeof acadOn==='function'&&acadOn())return'무관을 마친 뒤에 오게.';
  if(P.age<MGR.minAge)return`${MGR.minAge}세는 넘어야 일을 맡긴다.`;return''}
// 현장 정하기: 단계 at 목록을 앞에서부터. 생 번호로 씨앗을 섞어 생마다 다른 곳
function mgrPlace(st){const seed=sflHash(`${G.lives}|${P.lifeNo}|mgr|${P.mgr.i}`),c={reg:'gaebong'};
  for(const at of st.at||[]){const p=sflAt(at,{id:'mgrec'},c,seed);if(p&&REGIONS[p.reg]&&sflOut(p.reg))return p}return{reg:sflLm('henan',seed)||'gaebong'}}
function mgrBegin(){const st=mgrStep();if(!st)return;const m=P.mgr;m.here=0;m.reg=null;m.sid=null;
  if(st.t==='hunt'){const p=mgrPlace(st);m.reg=p.reg;m.sid=p.sid||null;log(`[마교 추천서 · ${st.n}] ${mgrFill(st.go)} 붉은 화살표가 현장을 가리킨다.`,'sys');showBanner(st.n,`마교 추천서 · ${sflRegName(m.reg)}`);
    if(REG===m.reg)setTimeout(()=>{if(playing)mgrArrive()},600)}
  else log(`[마교 추천서 · ${st.n}] 개봉의 ${MGR.who}에게 돌아가 알리자.`,'sys')}
function mgrTake(){if(P.mgr||mgrWhy())return;const line=mgrLineOf(),L=MGR.lines[line];P.mgr={line,i:0,g:0};log(`${MGR.who}의 일을 맡았다: ${L.n}`,'xp');mgrBegin()}
// 현장에 닿았다: 표적과 호위가 나온다
function mgrArrive(){const st=mgrStep(),m=P.mgr;if(!st||st.t!=='hunt'||REG!==m.reg||m.here||G.duel)return;
  const tg=st.tgt,made=mgrSpawn(tg.k,1,tg.n,1,tg.sect?m.sid:null);if(!made){setTimeout(()=>{if(playing)mgrArrive()},800);return}
  m.here=1;const gd=st.guard||{k:[],n:0};if(gd.n&&gd.k.length)mgrSpawn(gd.k,gd.n,null,0,tg.sect?m.sid:null);
  log(`[마교 추천서 · ${st.n}] ${mgrFill(st.arrive)}`,'dmg');showBanner('표적',mgrFill(tg.n))}
function mgrSpawn(kinds,want,name,tgt,sid){if(!P||!REGION())return 0;kinds=[].concat(kinds);let made=0;const[r0,r1]=MGR.probeR;
  for(let t=0;t<80&&made<want;t++){const an=Math.random()*Math.PI*2,r=r0+Math.random()*(r1-r0),x=P.x+Math.cos(an)*r,y=P.y+Math.sin(an)*r;if(!walkAt(x,y))continue;
    const k=kinds[made%kinds.length],fc=kindFac(k);let e;if(fc)e=mkFac(fc,FAC_KIND[fc].indexOf(k)===1?1:0,x,y,sid&&SECTS[sid]&&alFac(SECTS[sid].al)===fc?sid:undefined);else if(MOBS[k])e=mkMob(k,x,y);else continue;
    e.mgr=P.mgr.i+1;e.angry=1;e.aggro=true;e.tgt=null;
    if(tgt){e.mgrT=1;e.name=mgrFill(name);e.maxHp=Math.round(e.maxHp*MGR.tgtHp);e.hp=e.maxHp;if(e.d)e.d={...e.d,elite:1}}else e.name=`${mgrFill(mgrStep().tgt.n)}의 호위`;
    mobs.push(e);made++}
  return made}
hook('regionLoaded',id=>{if(!P||!P.mgr)return;const st=mgrStep();if(!st||st.t!=='hunt'||id!==P.mgr.reg)return;P.mgr.here=0;setTimeout(()=>{if(playing&&REG===id)mgrArrive()},1300)});
hook('kill',e=>{if(!e||!P)return;
  if(e.mgrT&&P.mgr&&e.mgr===P.mgr.i+1){const st=mgrStep();if(!st||st.t!=='hunt')return;log(`[마교 추천서 · ${st.n}] ${mgrFill(st.done)}`,'xp');showBanner('암살 완수',st.n);P.mgr.i++;P.mgr.done=0;mgrBegin();return}
  // 추천서를 지닌 채 마교 무인을 죽이면 추천서는 찢긴다
  if(P.mgRec&&e.d&&e.d.fac==='마'&&!e.mgr&&P.sect!=='cheonma'){log(`천마신교의 교도를 죽였다. 품속의 ${P.mgRec.n}이(가) 피에 젖어 쓸모없게 되었다. 이제 마교는 다시 당신을 벤다.`,'dmg');showBanner('추천서 찢김','마교가 등을 돌렸다');P.mgRec=null}});
// 밀사에게 보고 / 고르기 / 추천서
function mgrPick(i){const st=mgrStep();if(!st||st.t!=='back'||!st.opts)return;const o=st.opts[+i];if(!o)return;const m=P.mgr;
  m.g=(m.g||0)+(o.g||0);if(o.evil)P.evil+=o.evil;if(o.silver){P.silver+=o.silver;log(`은자 +${o.silver}`,'xp')}if(o.spy)m.spy=1;
  if(o.rep&&typeof repAdd==='function')for(const[f,v]of Object.entries(o.rep))repAdd(null,v,0,f);
  (m.picks=m.picks||[]).push(+i);log(`[마교 추천서 · ${st.n}] ${o.after||o.d}`,'info');m.i++;mgrBegin()}
function mgrReport(){const st=mgrStep();if(!st||st.t!=='back')return;if(st.opts)return;
  if(st.last){const gr=mgrGrade(),L=mgrL();P.mgRec={g:gr.n===MGR.grades[0].n?2:1,n:gr.n,merit:gr.merit,line:P.mgr.line,spy:P.mgr.spy||0,age:Math.floor(P.age)};
    log(`[마교 추천서] ${mgrFill(st.after)}`,'xp');log(`${gr.n}을(를) 받았다. ${gr.d} 지닌 채로는 마교 무인이 먼저 덤비지 않고, 천마신교 가입의 명성·악업 조건을 묻지 않는다.`,'xp');
    showBanner(gr.n,L.n);P.mgr=null;return}
  P.mgr.i++;mgrBegin()}
// 마교 무인이 덤비는지 (g_faction.js mobFoeP가 먼저 묻는다): 추천서가 있으면 아니다. 결전장·천하대전 습격조·추적조는 그대로
function mgrSafe(e){return !!(P&&P.mgRec&&e&&e.d&&e.d.fac==='마'&&!e.angry&&!e.raid&&!e.mgr&&!(typeof FIELD!=='undefined'&&REG===FIELD.id))}
// 가입: 추천서가 있으면 명성·악업 조건을 묻지 않는다 (g_sect.js joinBlock), 가입하면 공적을 얹고 내놓는다
const mgrJoinOk=s=>!!(P&&P.mgRec&&s&&s.id==='cheonma');
hook('sectActDone',c=>{if(c.a!=='sjoin'||c.x!=='cheonma'||P.sect!=='cheonma'||!P.mgRec)return;const r=P.mgRec,v=addMerit('cheonma',r.merit||0);
  log(`${r.n}을(를) 바쳤다. 천마신교 공적 +${v}.${r.spy?' (가짜 배치도의 일은 아직 아무도 묻지 않는다.)':''}`,'xp');P.mgRec=null});
hook('sectAct',c=>{if(c.a==='mgrtake'){c.done=true;c.r=true;mgrTake()}else if(c.a==='mgrpick'){c.done=true;c.r=true;mgrPick(c.x)}else if(c.a==='mgrrep'){c.done=true;c.r=true;mgrReport()}
  else if(c.a==='mgrdrop'){c.done=true;c.r=true;if(P.mgr){mobs=mobs.filter(m=>!m.mgr);P.mgr=null;log('마교 밀사의 일을 그만두었다. 다시 맡으면 처음부터다.','sys')}}});
// ---- 밀사 대화 맨 위 ----
function mgrDlgHtml(){const why=mgrWhy();if(P.sect==='cheonma')return'';
  if(P.mgRec){const r=P.mgRec;return `<div class="card"><div class="row2"><h4>${esc(r.n)}</h4><span class="tag">지님</span></div><p class="note">"그것을 잃지 말게. 십만대산 어귀부터 본교의 칼이 그대를 베지 않을 것이다."</p><p><small>마교 무인이 먼저 덤비지 않는다 · 천마신교 가입 때 명성·악업을 묻지 않고 공적 ${r.merit} · 마교 무인을 죽이면 찢긴다</small></p></div>`}
  const L=MGR.lines[P.mgr?P.mgr.line:mgrLineOf()];
  if(!P.mgr)return `<div class="card"><div class="row2"><h4>마교 추천서 · ${esc(L.n)}</h4><span class="tag">${esc(L.who)}</span></div><p class="note">"${esc(L.hello)}"</p><p>${esc(L.intro)}</p><p><small>현장에 가서 표적을 베고 밀사에게 알린다 · 끝내면 추천서: 마교 무인이 먼저 덤비지 않고, 가입 조건(명성·악업)을 묻지 않는다</small></p><div class="ib">${B('mgrtake','맡는다',{pri:!why,d:!!why})}</div>${why?`<p class="bad">${esc(why)}</p>`:''}</div>`;
  const st=mgrStep(),n=L.steps.length,hd=`<div class="row2"><h4>${esc(L.n)} · ${esc(st.n)}</h4><span class="tag">${P.mgr.i+1}/${n}</span></div>`;
  if(st.t==='hunt')return `<div class="card">${hd}<p class="note">"${esc(mgrFill(st.go))}"</p><p><small>현장 ${esc(sflRegName(P.mgr.reg))} · 표적 ${esc(mgrFill(st.tgt.n))}</small></p></div>`;
  if(st.opts)return `<div class="card">${hd}<p class="note">${esc(st.q)}</p><div class="list">${st.opts.map((o,i)=>`<div class="it"><div>${esc(o.n)}<span>${esc(o.d)}</span></div><div class="ib">${B('mgrpick:'+i,'고르기',{pri:1})}</div></div>`).join('')}</div></div>`;
  return `<div class="card">${hd}<p class="note">${esc(st.q)}</p><div class="ib">${B('mgrrep',st.last?'추천서 받기':'보고하기',{pri:1})}</div></div>`}
hook('npcDlg',c=>{if(!P||!mgrIsWho(c.n))return;const h=mgrDlgHtml();if(!h)return;c.html=h+(c.html??pNpcBase(c.n))});
// ---- 임무창 카드·임무 줄 ----
function mgrNow(){const st=mgrStep();if(!st)return'';return st.t==='hunt'?`${sflRegName(P.mgr.reg)}에서 ${mgrFill(st.tgt.n)} 암살`:st.opts?`개봉 ${MGR.who}에게 · 고르기`:`개봉 ${MGR.who}에게 ${st.last?'추천서 받기':'보고'}`}
function mgrCard(){if(!P)return'';if(P.mgRec&&P.sect!=='cheonma')return `<div class="card"><div class="row2"><h4>${esc(P.mgRec.n)}</h4><span class="tag">지님</span></div><p class="note">십만대산(천마신교)으로 가면 마교 무인이 덤비지 않는다. 가입하면 공적 ${P.mgRec.merit}.</p></div>`;
  if(!P.mgr)return'';const L=mgrL(),st=mgrStep();
  return `<div class="card"><div class="row2"><h4>마교 추천서 · ${esc(L.n)}</h4><span class="tag">${P.mgr.i+1}/${L.steps.length}</span></div><p><b>${esc(st.n)}</b> · ${esc(mgrNow())}</p>${st.t==='hunt'?`<p class="note">${esc(mgrFill(st.go))}</p>`:''}<div class="row2"><span></span>${B('mgrdrop','그만두기')}</div></div>`}
function mgrTrackHtml(){if(!P||!P.mgr)return'';const st=mgrStep();return st?`<h5>마교 추천서</h5><div>${esc(st.n)} · ${esc(mgrNow())}</div>`:''}
// ---- 화살표 (정세 길잡이와 같은 그림, 붉은빛) ----
const MGR_C={};
function mgrMarks(){if(!playing||!P||!P.mgr||!REG||typeof gytRoute!=='function'||(typeof acadOn==='function'&&acadOn()))return[];const st=mgrStep();if(!st)return[];
  const home=mgrHome(),reg=st.t==='hunt'?P.mgr.reg:home&&home.reg,lb=st.t==='hunt'?mgrFill(st.tgt.n):MGR.who,tag='마교 · ';if(!reg)return[];
  if(reg===REG){if(st.t==='hunt'){const t=mobs.find(m=>m.mgrT&&m.hp>0);return t?[{x:t.x,y:t.y,l:tag+lb,h:84,rgb:MGR.rgb,hex:MGR.hex}]:[]}const n=home.n;return[{x:n.x,y:n.y,l:tag+lb,h:84,rgb:MGR.rgb,hex:MGR.hex}]}
  const k=REG+'|'+reg;let r=MGR_C[k];if(!r||time-r.t>2)r=MGR_C[k]={t:time,r:gytRoute(REG,id=>id===reg)};r=r.r;if(!r||!r.h)return[];const nm=tag+lb+' · '+(REGIONS[reg]?REGIONS[reg].name:'');
  if(r.g){const g=r.g,ty=typeof portalTagY==='function'?portalTagY(g):toScreen(g.x,g.y).y-60;return[{x:g.x,y:g.y,l:nm,h:toScreen(g.x,g.y).y-ty+38,tag:1,dx:portalTagDx(g),rgb:MGR.rgb,hex:MGR.hex}]}
  const S=N,H2=NH,m=1.2,x=r.side==='w'?m:r.side==='e'?S-m:clamp(P.x,3,S-3),y=r.side==='n'?m:r.side==='s'?H2-m:clamp(P.y,3,H2-3);return[{x,y,l:nm,h:40,rgb:MGR.rgb,hex:MGR.hex,edge:1}]}
hook('drawList',list=>{if(!P||!P.mgr||typeof acadMarkDraw!=='function')return;for(const m of mgrMarks())list.push({L:LY.TOP,d:99991,f:()=>acadMarkDraw(m)})});
