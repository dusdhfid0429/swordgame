// 마교 추천서 임무 (동훈님 2026-12-26): 개봉 마교 밀사 → 출신별 줄거리(정·사·낭·관) 암살 표적 → 밀사 보고·갈림길 → 추천서.
// 추천서를 지니면 마교 무인이 먼저 덤비지 않고, 천마신교 가입의 명성·악업 조건을 묻지 않으며 공적을 얹는다. 지닌 채 마교 무인을 죽이면 찢긴다.
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:760}});const errs=[];
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});p.on('dialog',d=>d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const shot=n=>p.screenshot({path:require('path').resolve(__dirname,'shots/t249_'+n+'.png')});
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="cls:검"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(300);
  // 1. 출신별 줄거리와 현장: 네 갈래 모두 사냥 단계마다 갈 수 있는 바깥 맵이 정해진다
  const L=await p.evaluate(()=>{P.age=20;const o={};const sets={낭:null,정:'hwasan',사:Object.values(SECTS).find(s=>alFac(s.al)==='사').id,관:'geumgun'};
    for(const[k,sid]of Object.entries(sets)){P.sect=sid;const line=mgrLineOf();P.mgr={line,i:0,g:0};const bad=[];
      MGR.lines[line].steps.forEach((st,i)=>{if(st.t!=='hunt')return;P.mgr.i=i;const pl=mgrPlace(st);if(!REGIONS[pl.reg]||!sflOut(pl.reg))bad.push(i)});o[k]={line,n:MGR.lines[line].n,bad:bad.length}}
    P.mgr=null;P.sect=null;return o});
  ok(`갈래: ${Object.entries(L).map(([k,v])=>`${k}→${v.line} ${v.n} (현장 없음 ${v.bad})`).join(' · ')}`,Object.entries(L).every(([k,v])=>k===v.line&&!v.bad));
  // 2. 화산파 제자가 개봉 마교 밀사에게: '배신의 맹세' 카드와 '맡는다'
  const t=await p.evaluate(()=>{P.sect='hwasan';P.srank={hwasan:1};P.fame=0;P.evil=0;enterRegion('gaebong',20,20);P.reg=REG;const h=mgrHome();openNpc(h.n);
    const o={card:$('win').innerText.includes('배신의 맹세'),btn:!!document.querySelector('[data-act="mgrtake"]')};act('mgrtake');o.i=P.mgr&&P.mgr.i;o.reg=P.mgr&&P.mgr.reg;o.mark=(mgrMarks()[0]||{}).l;
    closePanels();questTrack();o.track=$('qtrack').innerText.includes('마교 추천서');openPanel('quest');o.qcard=$('wbody').innerText.includes('배신의 맹세');closePanels();return o});
  await shot('take');
  ok(`밀사 카드 ${t.card} 맡기 ${t.btn} → 단계 ${t.i} 현장 ${t.reg} · 화살표 '${t.mark}' · 임무 줄 ${t.track} · 임무창 ${t.qcard}`,t.card&&t.btn&&t.i===0&&t.reg&&/^마교 · /.test(t.mark||'')&&t.track&&t.qcard);
  // 3. 다섯 마디를 끝까지: 사냥은 현장에 들어서면 표적·호위가 나오고 표적을 베면 다음, 보고는 밀사에게
  const log=[];
  for(let k=0;k<6;k++){
    const r=await p.evaluate(async()=>{if(!P.mgr)return{end:1};const st=mgrStep();
      if(st.t==='hunt'){enterRegion(P.mgr.reg,20,20);P.reg=REG;P.x=20;P.y=20;runHooks('regionLoaded',REG);
        for(let i=0;i<50&&!mobs.some(m=>m.mgrT);i++)await new Promise(r=>setTimeout(r,60));
        const T=mobs.find(m=>m.mgrT),G2=mobs.filter(m=>m.mgr&&!m.mgrT),o={t:'hunt',n:st.n,reg:REG,tgt:T&&T.name,guard:G2.length,far:T&&dist(T,P)>=6,foe:T&&mobFoeP(T),i0:P.mgr.i};
        if(T){T.hp=1;damage(T,5,0,0,P)}await new Promise(r=>setTimeout(r,500));o.i1=P.mgr?P.mgr.i:'end';return o}
      enterRegion('gaebong',20,20);P.reg=REG;const h=mgrHome();openNpc(h.n);const o={t:'back',n:st.n,i0:P.mgr.i,opts:document.querySelectorAll('[data-act^="mgrpick:"]').length,rep:!!document.querySelector('[data-act="mgrrep"]')};
      act(o.opts?'mgrpick:0':'mgrrep');closePanels();o.i1=P.mgr?P.mgr.i:'end';return o});
    if(r.end)break;log.push(r);
  }
  for(const r of log)ok(r.t==='hunt'?`사냥 [${r.n}] ${r.reg}: 표적 '${r.tgt}' 호위 ${r.guard} (멀리 ${r.far}, 덤빔 ${r.foe}) → ${r.i0}→${r.i1}`:`보고 [${r.n}] 고르기 ${r.opts} 보고 ${r.rep} → ${r.i0}→${r.i1}`,
    r.t==='hunt'?r.tgt&&r.far&&r.foe&&r.i1!==r.i0:(r.opts||r.rep)&&r.i1!==r.i0);
  const g=await p.evaluate(()=>({rec:P.mgRec,mgr:P.mgr,n:P.mgRec&&P.mgRec.n}));
  ok(`마디 ${log.length}개 끝 → 추천서 '${g.n}' (임무 남음 ${!!g.mgr})`,log.length===5&&g.rec&&!g.mgr&&g.rec.g===2);
  // 4. 추천서를 지니면 십만대산의 마교 무인이 덤비지 않는다 (없으면 덤빈다). 결전장 습격조는 그대로
  const s=await p.evaluate(async()=>{P.sect=null;P.srank={};enterRegion('hq_cheonma',20,20);P.reg=REG;P.x=20;P.y=20;const e=mkFac('마',0,22,20);mobs.push(e);
    const o={reg:REG,safe:!mobFoeP(e)};const raid=mkFac('마',0,23,20);raid.raid=1;o.raid=mobFoeP(raid);
    const ms=mobs.filter(m=>m.hp>0&&m.d&&m.d.fac==='마');for(let i=0;i<40;i++)update(.05);o.n=ms.length;o.aggro=ms.filter(m=>m.aggro&&m.tgt===P||mobFoeP(m)).length;
    const r=P.mgRec;P.mgRec=null;o.noRec=mobFoeP(e);P.mgRec=r;return o});
  ok(`${s.reg}: 추천서 있으면 안 덤빔 ${s.safe} (마교 무인 ${s.n}명 중 덤빔 ${s.aggro}) · 습격조는 덤빔 ${s.raid} · 추천서 없으면 덤빔 ${s.noRec}`,s.safe&&s.aggro===0&&s.raid&&s.noRec);
  // 5. 가입: 명성 0·악업 낮아도 받아 주고, 공적을 얹고 추천서는 내놓는다
  const j=await p.evaluate(()=>{P.fame=0;P.evil=0;const r=P.mgRec,b0=joinBlock(SECTS.cheonma);P.mgRec=null;const b1=joinBlock(SECTS.cheonma);P.mgRec=r;
    const l=sflLoc('hq_cheonma',n=>n.hq==='cheonma');enterRegion(l.reg,l.n.x,l.n.y+2);P.reg=REG;openNpc(l.n);sectAct('sjoin','cheonma');closePanels();return{b0,b1,sect:P.sect,rec:P.mgRec,merit:P.merit.cheonma||0}});
  ok(`가입 조건: 추천서 있음 '${j.b0}' / 없음 '${j.b1}' → 가입 ${j.sect} 공적 ${j.merit} 추천서 남음 ${!!j.rec}`,j.b0===null&&/명성/.test(j.b1||'')&&j.sect==='cheonma'&&j.merit>=60&&!j.rec);
  // 6. 추천서를 지닌 채 마교 무인을 죽이면 찢긴다
  const k=await p.evaluate(async()=>{P.sect=null;P.mgRec={g:1,n:'천리당 추천서',merit:30,line:'정'};const e=mkFac('마',0,P.x+1.5,P.y);mobs.push(e);e.hp=1;damage(e,5,0,0,P);await new Promise(r=>setTimeout(r,300));return{rec:P.mgRec}});
  ok(`마교 무인을 죽이면 추천서 찢김 ${!k.rec}`,!k.rec);
  await shot('end');
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close()})();
