// ================= 무공 창안 길잡이 (동훈님 2026-11-30 "무공 창안쪽을 다듬어야할것 같아 진입점을 아예 모르겠어") =================
// 규칙은 그대로 두고(g_create.js), 어디서 어떻게 시작하는지와 무엇이 모자란지를 보여 준다.
// - 무공 창 '무공' 탭 끝에 '무공 창안' 칸: 세 걸음(재료 다섯 → 경지 → 폐관 '참오·창안')과 지금 가장 가까운 재료 묶음·경지·활력·장소를 ●/○로.
//   창안할 수 있으면 '폐관에서 창안' 단추가 바로 폐관 창의 참오·창안으로 데려간다.
// - 폐관 '참오·창안'에서 창안할 묶음이 없으면 같은 진척 목록을 보여 준다 (예전엔 한 줄 설명뿐이었다).
// - 수련 창 폐관 줄에 '창안 가능' 표시, 재료 다섯이 처음 갖춰지면 알림 한 번 (P.mkSeen), 무공 창 맨 위 '지금 할 일'.
// 기본 무공·기연 무공·절정 이상은 재료가 되지 않는다 (g_create.js mkGroups와 같은 거름).
const mkSrcOk=a=>!!a&&!a.base&&!a.gy&&(a.grade||0)<MK_TOP;
// 병기·등급마다 진척: done 숙련 100 무공, doing 익히는 중, subs 대신할 수 있는 것(완본·초식 다 익힌 다른 병기 무공·창안 조각)
function mkPlan(){const by={};
  for(const id of learnedArts()){const a=ARTS[id],s=A(id);if(!mkSrcOk(a)||!s)continue;const k=a.cls+':'+(a.grade||0);
    const o=by[k]=by[k]||{cls:a.cls,g:a.grade||0,done:[],doing:[]};(s.p>=MK_MAST?o.done:o.doing).push(id)}
  const L=Object.values(by);
  for(const o of L){o.subs=Math.min(MK_SUB,mkSubs(o.cls,o.g).filter(x=>{const id=/** @type {any} */(x).art;return !o.done.includes(id)&&!o.doing.includes(id)}).length);
    o.have=Math.min(MK_N,o.done.length+Math.min(o.subs,Math.max(0,MK_N-o.done.length)));
    o.ready=mkGroups().some(q=>q.cls===o.cls&&q.g===o.g)}
  return L.sort((x,y)=>(y.ready-x.ready)||(y.have-x.have)||(y.done.length+y.doing.length-x.done.length-x.doing.length)||(y.g-x.g))}
const mkGrpN=o=>`${CLASS[o.cls].n} ${AGR[o.g]}`;
function mkPlanRow(o){const pct=Math.round(o.have/MK_N*100),need=MK_N-o.have;
  const tail=o.ready?`<b class="good">다섯이 갖춰졌다 → ${AGR[o.g+1]} 무공</b>`
    :`숙련 100 ${o.done.length}/${MK_N}${o.doing.length?` · 익히는 중 ${o.doing.map(i=>`${ARTS[i].n} ${Math.floor(A(i).p)}`).join(', ')}`:''}${o.subs?` · 대신 ${o.subs}`:''}${need>o.doing.length?` · ${need-o.doing.length}개 더 배워야`:''}`;
  return `<div class="it"><div><b>${mkGrpN(o)}</b> <small class="num gold">${o.have}/${MK_N}</small><span>${tail}</span><div class="mbar"><i style="width:${pct}%"></i></div></div><div class="ib"></div></div>`}
function mkPlanHtml(n=3){const L=mkPlan().slice(0,n);
  return L.length?`<div class="list">${L.map(mkPlanRow).join('')}</div>`
    :`<p class="note">아직 재료가 될 무공이 없다. 기본 무공·기연 무공은 재료가 되지 않는다. 문파·은거기인·비급으로 같은 병기 무공을 배워 숙련 100까지 올린다.</p>`}
// 조건 한 줄씩 (●된다 ○아직)
function mkChecks(){const L=mkPlan(),best=L[0],g=best?best.g:0,place=pgPlace(),ok=(on,n,d)=>`<li>${on?'<b class="good">●</b>':'<span class="dim">○</span>'} <b>${n}</b> ${d}</li>`;
  return `<ul class="blist">${[
    ok(best&&best.ready,'재료',best?`${mkGrpN(best)} ${best.have}/${MK_N}`:`같은 병기·같은 등급 무공 ${MK_N}개를 숙련 ${MK_MAST}까지`),
    ok(realmIdx()>=mkRealm(g),'경지',`${rk(mkRealm(g))} 이상 (지금 ${rk(realmIdx())})`),
    ok(P.vit>=mkCost(g),'활력',`${mkCost(g)} (지금 ${P.vit})`),
    ok(!!place,'장소',place?`${place}에 있다`:pgSpots().join('·'))].join('')}</ul>`}
const mkReady=()=>mkGroups().length>0;
// 무공 창 칸
function mkGuideHtml(){if(!P||!mkPlan().length&&!(typeof openOf==='function'&&openOf('mk')))return'';
  const rdy=mkReady(),place=pgPlace(),why=rdy?mkWhy(mkGroups()[0].g):'';
  const btn=rdy&&place?B('mkgo','폐관에서 창안',{pri:!why}):'';
  return `<div class="card" id="mkguide"><h4>무공 창안 <small class="dim">무공 다섯으로 한 단계 높은 무공을 만든다</small></h4>
    ${chip('① 같은 병기·등급 다섯 숙련 100')} ${chip('② 경지 '+MK_REALMS.map((r,g)=>AGR[g]+' '+rk(r)).join('·'))} ${chip('③ 폐관 → 참오·창안')}
    ${mkChecks()}
    ${rdy?(place?`<div class="row2"><span class="note">${why?`<span class="bad">${why}</span>`:'수련 창 → 폐관 들기 → 참오·창안에서 시작한다.'}</span>${btn}</div>`
      :`<p class="note gold">재료가 갖춰졌다. ${esc(pgSpots().join('·'))}으로 가서 수련 창의 '폐관 들기' → '참오·창안'을 고른다.</p>`):''}
    ${fold('mkplan','재료 진척 · 대신할 수 있는 것',`${mkPlanHtml(4)}${briefList([['대신','다섯 가운데 '+MK_SUB+'자리까지는 다른 병기 같은 등급의 완본, 초식을 다 익힌 다른 병기 무공, 창안 조각으로 채울 수 있다.'],['잃는 것','재료 무공 다섯은 잊는다. 세월 '+mkYears(0)+'~'+mkYears(2)+'년이 흐르고(다음 정세 사건 앞까지만), 실패하면 재료는 남고 경맥을 다친다.']])}`)}</div>`}
hook('sectAct',c=>{if(c.a!=='mkgo')return;c.done=true;c.r=true;pgwOpen('chamo')});
// 재료 다섯이 처음 갖춰질 때 한 번 알린다
let mkSeenT=0;
hook('tick',dt=>{if(!P||!playing||(mkSeenT-=dt)>0)return;mkSeenT=2;P.mkSeen=P.mkSeen||{};
  for(const q of mkGroups()){const k=q.cls+':'+q.g;if(P.mkSeen[k])continue;P.mkSeen[k]=1;
    const ok=realmIdx()>=mkRealm(q.g);
    log(`무공 창안 재료가 갖춰졌다: ${CLASS[q.cls].n} ${AGR[q.g]} 다섯. ${ok?pgSpots().join('·')+'에서 수련 창 → 폐관 들기 → 참오·창안.':`${rk(mkRealm(q.g))}에 오르면 폐관에서 창안할 수 있다.`} (무공 창 '무공 창안' 칸)`,'xp');
    if(ok)showBanner('무공 창안 가능',`${CLASS[q.cls].n} ${AGR[q.g]} 다섯 → ${AGR[q.g+1]} 무공`)}});
// 무공 창 맨 위 '지금 할 일'
{const t0=todoOf;todoOf=p=>{if(p==='arts'&&P&&mkReady()&&realmIdx()>=mkRealm(mkGroups()[0].g)&&!(typeof acadOn==='function'&&acadOn())){const pl=pgPlace();
  return pl?{t:'무공 창안 재료가 갖춰졌다. 폐관에 들어 새 무공을 만든다.',b:['mkgo','폐관에서 창안']}:{t:`무공 창안 재료가 갖춰졌다. ${pgSpots().join('·')}에서 폐관에 든다.`}}return t0(p)}}
