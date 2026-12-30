// 2026-12-30 동훈님 "패천관이랑 청운무관에서 진행되는 퀘스트도 완전 같아 … 세력의 특징이 적용되어야되":
// 기본기 과제는 같고, 정파는 닿으면 멈추는 대련·금창약·호법·약초꾼, 사파는 판돈·서열전·비망록·통행세. 새 과제가 실제로 끝까지 되는지 본다
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:1100,height:760}});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html'));await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  const start=async s=>{await p.evaluate(s=>{if(playing)playing=false;G.duel=false;G.acadDuel=null;showCreate();CR.side=s;beginLife()},s);await p.waitForFunction(()=>playing);await p.waitForTimeout(300);
    await p.evaluate(()=>{window.jump=(st,k)=>{const a=P.acad;a.stage=st;for(const g of acadGoals(st)){if(g.k===k)break;a.done[st+':'+g.j]=1}delete a.cur;acadCheck();return acadCurK()};window.foe=()=>mobs.find(m=>m.duel&&m.hp>0)})};
  // 0. 표
  const t=await p.evaluate(()=>{const nm=s=>acadSts(s).map(x=>x.goals.map(g=>g.n)),q=s=>acadSts(s)[3].quests.map(x=>x.n),a=nm('정'),b=nm('사');
    const base=GD.ACAD_STAGES.every((s,i)=>['정','사'].every(d=>s.goals.every((g,j)=>acadSts(d)[i].goals[j].k===g.k&&acadSts(d)[i].goals[j].v===g.v)));
    return{base,diff:a.map((x,i)=>x.filter((n,j)=>n!==b[i][j]).length),q:q('정').filter(n=>q('사').includes(n)).length,add:['정','사'].map(d=>acadSts(d).flatMap(s=>s.goals.filter(g=>g.at!=null).map(g=>g.k)).join('·'))}});
  ok(`기본기 과제는 같은 번호·종류 (${t.base}), 다른 이름의 과제 단계별 ${t.diff}, 같은 의뢰 ${t.q}, 편마다 ${t.add.join(' / ')}`,t.base&&t.diff.every(n=>n>0)&&t.q===0&&t.add[0]==='aid·hob·vic'&&t.add[1]==='rank·steal·toll');
  // 1. 정파: 닿으면 멈추는 대련 → 금창약
  await start('정');
  const j1=await p.evaluate(()=>{const s0=P.silver;acadSpar('mate');const e=foe();e.hp=e.maxHp*.2;update(.016);const o={end:!G.duel,silver:P.silver-s0,k:(acadCheck(),acadCurK())};openNpc(npcsHere().find(n=>n.id==='ac_m1'));o.btn=!!document.querySelector('[data-act="acaid"]');const g0=P.good;act('acaid');o.good=P.good-g0;o.k2=acadCurK();return o});
  ok(`정 대련: 상대 생명 1/4 밑이면 끝 (${j1.end}), 판돈 없음 ${j1.silver} → ${j1.k}, 단추 ${j1.btn}, 선업 +${j1.good} → ${j1.k2}`,j1.end&&j1.silver===0&&j1.k==='aid'&&j1.btn&&j1.good===2&&j1.k2==='equip');
  const j1b=await p.evaluate(()=>{delete P.acad.done['0:0'];P.acad.c.spar_mate=0;acadSpar('mate');P.hp=P.maxHp*.2;update(.016);return{end:!G.duel,hp:P.hp/P.maxHp,win:P.acad.c.mateWin}});
  ok('정 대련: 내 생명이 1/4 밑이면 진 것으로 끝나고 치료',j1b.end&&j1b.hp===1);
  // 2. 호법: 막으면 성공, 가만두면 세 번 닿아 실패
  const h=await p.evaluate(()=>{const o={k:jump(1,'hob')};const n=npcsHere().find(n=>n.id==='ac_m0');openNpc(n);o.btn=!!document.querySelector('[data-act="achob"]');P.x=n.x+1;P.y=n.y+1;act('achob');
    for(let i=0;i<1200&&acHob;i++){update(.05);P.target=null}o.fail=!acHob&&!P.acad.c.hob&&!mobs.some(m=>m.acHob);
    act('achob');let hits=0;for(let i=0;i<1200&&acHob;i++){update(.05);const e=mobs.find(m=>m.acHob&&m.hp>0);if(e&&i%8===0){hitE(mkX('base',1),e,1,0,0);hits++}}o.ok=!!P.acad.c.hob;o.hits=hits;o.k2=acadCurK()||'끝';return o});
  ok(`호법: 단추 ${h.btn}, 가만두면 실패 ${h.fail}, 기초권각 ${h.hits}번으로 막아 성공 ${h.ok} → ${h.k2}`,h.k==='hob'&&h.btn&&h.fail&&h.ok&&h.hits<40);
  // 3. 약초꾼: 말을 걸면 따라오고 어귀에서 끝난다
  await p.evaluate(()=>{jump(3,'vic');travel({to:'acad_jeong_field',tx:20.5,ty:36.2})});await p.waitForFunction(()=>REG==='acad_jeong_field');await p.waitForTimeout(500);
  const v=await p.evaluate(()=>{const o={};const n=acSideNpcs()[0];o.n=n&&n.n;o.mk=acadMarks()[0]&&acadMarks()[0].l;P.x=n.x;P.y=n.y+.8;openNpc(n);o.btn=!!document.querySelector('[data-act="acvic"]');act('acvic');o.chase=mobs.filter(m=>m.kind==='산적'&&m.aggro).length;o.mk2=acadMarks()[0]&&acadMarks()[0].tag;
    // 길 찾기로 어귀까지 걷는다
    mobs=[];const g=REGION().gates.find(g=>g.to===acadReg()),sx=Math.floor(P.x),sy=Math.floor(P.y),pr=new Map([[sx+','+sy,null]]),q=[[sx,sy]];let e=null;
    while(q.length){const[x,y]=q.shift();if(Math.hypot(x+.5-g.x,y+.5-g.y)<2.5){e=[x,y];break}for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+a)+','+(y+b);if(pr.has(k)||!walk(x+a,y+b))continue;pr.set(k,[x,y]);q.push([x+a,y+b])}}
    const path=[];while(e){path.unshift(e);e=pr.get(e+'')}o.len=path.length;let far=0;
    for(const[x,y]of path){P.hp=P.maxHp;P.x=x+.5;P.y=y+.5;for(let i=0;i<8;i++)update(.05);mobs=[];const m=acSideNpcs()[0];if(m)far=Math.max(far,Math.hypot(m.x-P.x,m.y-P.y))}
    for(let i=0;i<60&&!P.acad.c.vic;i++)update(.05);o.far=far;o.done=!!P.acad.c.vic;o.left=acSideNpcs().length;o.k=acadCurK();return o});
  ok(`약초꾼 ${v.n} (표시 ${v.mk}), 뒤쫓는 산적 ${v.chase}, 길 ${v.len}칸을 가장 멀 때 ${v.far.toFixed(1)}칸 떨어져 따라와 끝 ${v.done} → ${v.k}`,v.mk==='약초꾼 노인'&&v.btn&&v.chase>=1&&v.mk2&&v.far<5&&v.done&&v.left===0&&v.k==='panel');
  // 4. 사파: 판돈과 서열전
  await start('사');
  const s=await p.evaluate(()=>{P.silver=50;const o={r0:acRank(),tag:$('qtrack').textContent};acadSpar('mate');let e=foe();e.hp=e.maxHp*.1;update(.016);o.on=G.duel;damage(e,9999,0,0,P);o.s1=P.silver;o.r1=acRank();acadCheck();
    act('eq:'+P.bag.find(i=>i.acad).id);acadCheck();trainStat('str');acadCheck();o.k=acadCurK();openNpc(npcsHere().find(n=>n.id==='ac_m0'));o.btn=!!document.querySelector('[data-act="acspar:rank"]');act('acspar:rank');const h1=foe().maxHp;duelEnd(false);o.s2=P.silver;acadCheck();o.still=acadCurK();acadSpar('rank');o.ease=foe().maxHp<h1;damage(foe(),9999,0,0,P);acadCheck();o.s3=P.silver;o.r2=acRank();o.all=acadAllDone();return o});
  ok(`사 대련: 생명 1할이어도 계속 ${s.on}, 판돈 ${s.s1}, 서열 ${s.r0}→${s.r1}, 하후 진에게 지면 ${s.s2}·다시(${s.still}, 약해짐 ${s.ease}), 이기면 ${s.s3}·서열 ${s.r2}`,s.on&&s.s1===55&&s.r0===12&&s.r1===11&&s.k==='rank'&&s.btn&&s.s2===45&&s.still==='rank'&&s.ease&&s.s3===55&&s.r2===8&&s.all);
  // 5. 비망록: 시야에 들면 쫓겨나고, 등 뒤로 돌아가면 훔친다
  const st=await p.evaluate(()=>{const o={k:jump(1,'steal')};openNpc(npcsHere().find(n=>n.id==='ac_m1'));o.btn=!!document.querySelector('[data-act="acsteal"]');act('acsteal');const g=acGuard(),t=ACTASK.steal;o.mk=acadMarks()[0].l;
    o.walk=walkAt(...t.at)&&walkAt(...t.back);const put=(x,y)=>{P.x=x;P.y=y;P.path=null};
    for(let i=0;i<200;i++){put(g.x-2.5,g.y+1.5);update(.05);if(Math.hypot(P.x-t.back[0],P.y-t.back[1])<.5){o.caught=true;break}}
    // 비망록 자리에 시야가 안 닿는 틈이 잡는 시간보다 긴가
    let run=0,best=0;for(let i=0;i<260;i++){put(...t.at);run=acSeen(g,i*.05*t.spin)?0:run+.05;best=Math.max(best,run)}o.gap=best;
    acSteal.a=Math.atan2(t.at[1]-g.y,t.at[0]-g.x)+t.half+.1;const e0=P.evil;for(let i=0;i<60&&acSteal;i++){put(...t.at);update(.05)}o.done=!!P.acad.c.steal;o.evil=P.evil-e0;return o});
  ok(`비망록: 시야에 들면 쫓겨남 ${st.caught}, 자리 걸을 수 있음 ${st.walk}, 안 보이는 틈 ${st.gap.toFixed(1)}초, 훔침 ${st.done} 악업 +${st.evil}`,st.k==='steal'&&st.btn&&st.mk==='비망록'&&st.caught&&st.walk&&st.gap>2.5&&st.done&&st.evil===1);
  // 6. 통행세: 받기 / 보내기 / 호위와 싸우기
  await p.evaluate(()=>{jump(3,'toll');travel({to:'acad_sacheon_field',tx:20.5,ty:36.2})});await p.waitForFunction(()=>REG==='acad_sacheon_field');await p.waitForTimeout(500);
  const to=await p.evaluate(()=>{const o={n:acSideNpcs().length,mk:acadMarks()[0]&&acadMarks()[0].l,reach:acSideNpcs().every(n=>reachBy(n.x,n.y))};const s0=P.silver,f0=P.fame,e0=P.evil;openNpc(acSideNpcs()[0]);o.btn=document.querySelectorAll('[data-act^="actoll:"],[data-act^="actlet:"]').length;
    act('actoll:0');act('actlet:1');o.s=P.silver-s0;o.f=P.fame-f0;o.e=P.evil-e0;act('actoll:2');const g=mobs.find(m=>m.acToll===2);o.guard=!!g;o.wait=Object.keys(P.acad.c.toll).length;damage(g,9999,0,0,P);acadCheck();o.end=Object.keys(P.acad.c.toll).length;o.k=acadCurK();o.left=acSideNpcs().length;return o});
  ok(`통행세: 상인 ${to.n} (표시 ${to.mk}), 받으면 은자 +${to.s}·악업 +${to.e}, 보내면 명성 +${to.f}, 셋째는 호위 ${to.guard} → ${to.k}`,to.n===3&&to.reach&&to.btn===2&&to.s===15&&to.f===2&&to.e===1&&to.guard&&to.wait===2&&to.end===3&&to.k==='panel'&&to.left===0);
  if(errs.length){console.log('ERRORS');console.log(errs.join('\n'))}await b.close()})();
