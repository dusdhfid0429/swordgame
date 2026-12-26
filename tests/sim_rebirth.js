// 윤회 반복 시뮬 (2026-12-17, 동훈님 "윤회를 반복하는 동안 정세의 변화와 퀘스트의 변화 시뮬레이션"):
// 실제 게임 코드(dist/gangho.html)를 띄워 한 세계(G)에서 여러 생을 잇달아 산다. 해는 clockAdvance('skip')로 넘기고(세월 넘기기와 같은 길),
// 정세 사건은 g_story.js tick 훅이 열고 g_sflow.js가 부른 사람·현장·이번 생의 정세 글을 정한다. 전투는 돌리지 않고, 임무 성공은 확률로 친다.
// 쓰는 법: PWPATH=$(npm root -g)/playwright node tests/sim_rebirth.js [--seed 1] [--lives 8] [--sc jeong,magyo,sapa,idle,mix] [--json out.json]
// 정책(scenario):
//   jeong  정파 정통: 매 생 정 성향, 정파 대문파 입문, 사건마다 정파 선택, 임무 성공 85%, 결전 임무 80%
//   magyo  마교 충성: 매 생 천마신교 입문, 마교 선택
//   sapa   사파 일로: 매 생 사파 문파, 사파 선택
//   idle   방관자: 문파는 들지만 사건에 손대지 않는다(전부 기본 선택으로 흘러감)
//   mix    갈아타기: 생마다 정→사→마→관→… 세력을 바꾼다
// 가정: 마교 생은 14세에 악업 80, 관군 생은 16세에 명성 30을 채워 입교 조건을 맞춘다(입마곡 대신). 문파는 12세부터 들 수 있을 때까지 해마다 다시 본다(20세까지).
// 가정: 경지는 나이로 정한다(8세 삼류 … 45세 현경, P.realm), 결전 공로 = warMerit(). 죽는 나이는 --ages 목록을 생마다 돌려 쓴다.
const {chromium}=require(process.env.PWPATH||'playwright');
const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf(k);return i<0?d:args[i+1]};
const SEED=+opt('--seed',1),LIVES=+opt('--lives',8),SCS=opt('--sc','jeong,magyo,sapa,idle,mix').split(','),JSON_OUT=opt('--json',null);
const AGES=opt('--ages','52,30,52,24,52,72,30,52').split(',').map(Number);
(async()=>{
  const b=await chromium.launch();const all={};
  for(const sc of SCS){
    const p=await b.newPage({viewport:{width:1100,height:760}});const errs=[];
    p.on('dialog',d=>d.accept());p.on('pageerror',e=>errs.push('PE '+e.message));
    await p.addInitScript(seed=>{let a=seed>>>0;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},SEED*1000+SCS.indexOf(sc)*7+1);
    await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
    await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="cls:검"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(300);
    await p.evaluate(()=>{
      saveGame=()=>{};showBanner=()=>{};storyBanner=()=>{};showRebirth=()=>{};openPanel=()=>{};
      window.SIMQ=[];
      const facOf=id=>SECTS[id]?alFac(SECTS[id].al):'-';
      window.simSnap=function(){const w=wld(),pop={};for(const s of Object.values(SECTS)){const f=alFac(s.al);pop[f]=pop[f]||{n:0,alive:0,pop:0};pop[f].n++;const v=typeof sectPop==='function'?sectPop(s.id):0;if(v>0)pop[f].alive++;pop[f].pop+=Math.max(0,v)}
        for(const f in pop)pop[f].pop=Math.round(pop[f].pop);
        return{pow:{...w.pow},rel:{...w.rel},seal:Object.keys(G.seal||{}).filter(id=>SECTS[id]).map(id=>`${SECTS[id].n}(${facOf(id)})`),occ:Object.keys(G.occ||{}).filter(id=>SECTS[id]).map(id=>`${SECTS[id].n}(${facOf(id)}←${G.occ[id].by})`),
          gone:Object.keys(G.gone||{}).filter(id=>SECTS[id]).map(id=>SECTS[id].n),mdead:Object.keys(G.mdead||{}).filter(id=>SECTS[id]).map(id=>SECTS[id].n),unified:G.unified?{...G.unified}:null,pop,plan:warPlan().n}};
      const realmByAge=a=>a<15?0:a<20?1:a<26?2:a<35?3:a<45?4:5;
      function qDoneSim(q){const i=P.quests.indexOf(q);if(i<0)return;q.have=q.cnt;P.silver+=q.silver||0;gainVit(q.vit||0);P.fame+=q.fame||0;P.good+=q.good||0;runHooks('questDone',q);P.quests.splice(P.quests.indexOf(q),1)}
      function pickFor(e,fac,engage){if(!engage)return -1;let i=e.ch.findIndex(c=>c.fac===fac);if(e.ch.some(c=>c.role)){const r=myRole();i=e.ch.findIndex(c=>c.role===r)}
        if(e.id==='ev10'){i=e.ch.findIndex(c=>c.fac===fac)}return i}
      window.simLife=function(pol){const L={life:G.lives+1,pol:pol.n,fac:pol.fac,start:simSnap(),ev:[],pev:[],sq:[],log:[]};
        const st=G.nextStatus??1;CR={name:rname(),side:pol.side,cls:'검',status:st,wis:5,heir:null,amode:'skip'};CR.opts=rollGG(pol.side);CR.gg=CR.opts[0];
        beginLife(false);L.name=P.name;
        const R=Math.random;let joined=false;
        while(playing&&P.age<pol.die){
          P.realm=realmByAge(P.age);
          if(!joined&&P.age>=12){if(pol.fac==='마'&&P.age>=14)P.evil=Math.max(P.evil,80);if(pol.fac==='관'&&P.age>=16)P.fame=Math.max(P.fame,30);const cands=Object.values(SECTS).filter(s=>s.id!=='own'&&alFac(s.al)===pol.fac&&(pol.fac!=='마'||s.id==='cheonma')&&(pol.fac!=='관'||s.id==='geumgun'));
            const blocked=[],ok=[];for(const s of cands){const why=joinBlock(s);(why?blocked:ok).push(why?`${s.n}: ${why}`:s)}
            const big=ok.filter(s=>s.tier==='big'),pick_=(big.length&&R()<.7?big:ok);const s=pick_.length?pick_[Math.floor(R()*pick_.length)]:null;
            L.blocked=blocked;if(s||P.age>=20)joined=true;if(s){P.sect=s.id;P.srank={[s.id]:1};P.sectName=null;L.sect=s.n+(s.tier==='big'?' (대문파)':'')}else if(joined)L.sect='(들 곳 없음 → 무소속)'}
          if(!clockAdvance(.25*YEAR_SEC,'skip'))break;runHooks('tick',.05);
          const s=PS();
          if(s.open){const e=evOf(s.open),f=sflOf(e);if(f&&!f._sim){f._sim=1;const i=pickFor(e,myFac(),pol.engage);if(i>=0){f.st='choose';pickChoice(e,i,false)}}}
          for(const q of P.quests.slice()){if(q._sim)continue;q._sim=1;
            if(q.story){const ok=pol.engage&&R()<pol.qp;q._ok=ok;if(ok)qDoneSim(q)}
            else if(q.war){if(pol.engage&&R()<pol.wp)qDoneSim(q)}
            else if(q.sq){if(R()<pol.qp){L.sq.push(`${Math.floor(P.age)}세 ${q.n} 성공`);qDoneSim(q)}else L.sq.push(`${Math.floor(P.age)}세 ${q.n} 실패`)}}
          // 내 문파가 점령·봉문이면 탈환·개문 임무를 맡는다
          if(pol.engage&&P.sect&&SECTS[P.sect]&&(G.occ[P.sect]||G.seal[P.sect])){const recl=!!G.occ[P.sect],key=(recl?'recl:':'open:')+P.sect;if(!P.quests.some(q=>q.key===key)&&!(L._sqTry||{})[key]){(L._sqTry=L._sqTry||{})[key]=1;runHooks('sectAct',{a:recl?'srecl':'sopen',x:P.sect})}}
          while(typeof pevPending==='function'&&pevPending()){const id=P.pev.q[0],v=PEVS.find(x=>x.id===id);const ok=v.ch.map((c,i)=>i).filter(i=>pevNeedOk(v.ch[i]));const i=pol.engage?ok[0]:ok[ok.length-1];pevGo(i);const lg=P.pev.log[P.pev.log.length-1];L.pev.push(`${lg.age}세 ${lg.n} → ${lg.c}`);if(P.pev.q[0]===id)P.pev.q.shift()}
          if(P.age>=25.9&&!L.mid1){L.mid1=simSnap()}
          if(Math.abs(P.age-Math.round(P.age))<.01){const w=wld();(L.yr=L.yr||[]).push([Math.round(P.age),{...w.pow},{...w.rel},Object.keys(G.seal).length,Object.keys(G.occ).length])}
          if(P.story&&P.story.act===2&&!L.act2){L.act2={br:P.story.br,n:(GD.STORY2.BR[P.story.br]||{}).n,rule:P.story.rule.slice(),my:myRole()}}
        }
        // 이번 생에 열린 사건 정리
        const s=PS(),evs=SEV.concat(s.act===2?act2Ev(s.br):[]);
        for(const e of evs){const pk=s.pick[e.id],f=s.fl&&s.fl[e.id];if(pk==null&&!f)continue;
          L.ev.push({id:e.id,age:e.age,n:e.n,caller:f?`${f.c.n}${f.c.reg?' @'+sflRegName(f.c.reg):''}`:'-',place:f?sflRegName(f.p):'-',branch:f&&f.br!==f.p?sflRegName(f.br):'',vary:f?f.vary:'',prev:f&&f.prev?`${f.prev.e}: ${f.prev.c}`:'',
            pick:pk==null?'(열린 채 죽음)':pk<0?'지나감':e.ch[pk].n,by:pk==null?'':f&&f.auto?'흘러감':'직접',quest:pk!=null&&pk>=0&&e.ch[pk].quest?e.ch[pk].quest.n:'',qdone:!!s.done[e.id]})}
        L.wars=G.wars.filter(w=>w.life===P.lifeNo).map(w=>({n:w.n,won:w.won,me:w.me,rounds:w.rounds,occ:w.occ}));
        L.end=simSnap();L.age=Math.floor(P.age);L.realm=rk(realmIdx());L.fame=P.fame;
        if(playing)die(P.age>=60?'천수':'전사');L.after=simSnap();{const h=G.history[G.history.length-1];L.ending=h&&h.end?h.end.id:null;L.endSubs=h&&h.end?h.end.subs:[]}
        delete L._sqTry;return L};
    });
    const lives=[];
    for(let i=0;i<LIVES;i++){
      const fac=sc==='jeong'?'정':sc==='magyo'?'마':sc==='sapa'?'사':sc==='idle'?'정':['정','사','마','관'][i%4];
      const side=fac==='정'||fac==='관'?'정':'사';
      const pol={n:sc,fac,side,engage:sc!=='idle',qp:.85,wp:.8,die:AGES[i%AGES.length]};
      const L=await p.evaluate(pol=>simLife(pol),pol);lives.push(L);
      const w=L.wars.map(w=>`${w.n} → ${w.won?w.won.join(''):'무승부/중재'} (${w.me})`).join(' / ');
      console.log(`[${sc}] 제${L.life}생 ${L.name} ${L.fac} ${L.sect} ~${L.age}세 | 시작 힘 ${JSON.stringify(L.start.pow)} → 끝 ${JSON.stringify(L.after.pow)} | ${w}`);
    }
    all[sc]={lives,errs:errs.slice(0,20)};
    if(errs.length){console.log('ERRORS',sc);errs.slice(0,8).forEach(e=>console.log(' ',e))}
    await p.close();
  }
  // 엔딩 칭호 분포 (2026-12-26 엔딩 작업): 생마다 고른 주 칭호, 2막 갈래, 통일 횟수
  {const cnt={},br={};let uni=0,n=0;for(const sc in all)for(const L of all[sc].lives){n++;cnt[L.ending]=(cnt[L.ending]||0)+1;if(L.act2)br[L.act2.br]=(br[L.act2.br]||0)+1;if((L.wars||[]).some(w=>w.won&&w.won.length===1)&&L.after.unified&&L.after.unified.life===L.life)uni++}
    console.log(`엔딩 분포 (${n}생): ${Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v).join(' · ')}`);console.log(`2막 갈래: ${JSON.stringify(br)} · 이번 생 통일 ${uni}`)}
  if(JSON_OUT)require('fs').writeFileSync(JSON_OUT,JSON.stringify(all,null,1));
  await b.close();process.exit(0)})();
