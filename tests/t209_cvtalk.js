// 표행이 노숙·휴식할 때 '!'가 뜬 표사에게 다가가면 터치 상황 단추가 '대화'로 바뀌고, 누르면 대화 창이 열린다.
// (동훈님 2026-11-30 "표행 중 밤이나 그늘에서 쉴 때 표사들에게 느낌표가 뜨지만, 가까이 다가가도 대화 버튼이 나오지 않아")
const {chromium}=require(process.env.PWPATH||'playwright');
require('fs').mkdirSync(__dirname+'/shots',{recursive:true});
const shot=n=>__dirname+'/shots/'+n+'.png';
(async()=>{
  const b=await chromium.launch();
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const p=await c.newPage();
  const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  p.on('dialog',d=>d.accept('테스트'));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForTimeout(2500);
  await p.evaluate(()=>localStorage.clear());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.tap('[data-s="new"]');await p.waitForTimeout(200);
  await p.tap('[data-s="side:정"]');await p.tap('[data-s="cls:검"]');await p.tap('[data-s="start"]');await p.waitForTimeout(800);
  const r=await p.evaluate(()=>{const id=Object.keys(REGIONS).find(k=>/^pv_henan/.test(k));enterRegion(id,arriveAt(id).x,arriveAt(id).y);
    mobs=mobs.filter(m=>m.cv);tod=.9;let cv=null;for(let t=0;t<10&&!cv;t++)cv=cvSpawn('pyo');if(!cv)return{none:1};
    cv.amb=0;cv.ambDone=1;cv.waves=[];
    const reg0=REG;for(let i=0;i<200;i++){update(.05);tod=.9}if(REG!==reg0)return{moved:1};   // 짐을 풀고 모닥불가에 자리 잡을 때까지
    // 표사 곁 빈 칸 중, 근처 마을 사람(증인 등)보다 표사가 가장 가까운 자리
    let sp=null,m=null;for(const t of cvTalkers(cv)){for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]])if(walkAt(t.x+dx,t.y+dy)){P.x=t.x+dx*.9;P.y=t.y+dy*.9;const n=nearestThing();if(n&&n.npc&&n.npc.cvm===t){sp=1;m=t;break}}if(sp)break}
    if(!sp)return{nospot:1};window.CVM=m;P.path=null;P.target=null;return{rest:cv.rest,told:cv.told.has(m)}});
  // v329: 나를 노리는 산적이 곁에 있으면 공격 단추는 공격으로 남는다(맞는 동작). 여기서는 대화만 보려고 표국 일행이 아닌 몹을 치운다
  const clr=()=>p.evaluate(()=>{for(const m of mobs)if(!m.cvRole&&!m.cvRaid&&m!==CVM)m.hp=0;mobs=mobs.filter(m=>m.hp>0);P.target=null});
  await clr();await p.waitForTimeout(500);
  const lbl=await p.evaluate(()=>{const b=document.getElementById('t_atk');return{hidden:!atkTalk,t:b.textContent+(atkTalk?'':' '+JSON.stringify({ctx:ctxNow&&ctxNow.l,npc:!!(ctxNow&&ctxNow.npc),tg:!!(P.target&&P.target.hp>0),foe:mobs.filter(m=>m.hp>0&&m.aggro&&!m.tgt&&dist(m,P)<7).map(m=>(m.name||m.k)+(m.cvRole||'')+(m.angry?'!':'')),du:!!G.duel,d:+dist(CVM,P).toFixed(2)}))}});
  ok(`노숙 중(${r.rest}) 표사 곁에서 상황 단추 "${lbl.t}" 보임 ${!lbl.hidden}`,!r.none&&!r.nospot&&!r.moved&&r.rest==='camp'&&!lbl.hidden&&/대화/.test(lbl.t));
await p.screenshot({path:shot('t209_cvtalk_btn')});
  const pop=await p.evaluate(()=>{const t=panel?panel+':'+($('whead')||{}).textContent:'';if(panel)closePanels();return t});if(pop)console.log('닫은 창',pop);
  await clr();await p.evaluate(()=>{ctxT=0;touchHud()});
  const pre=await p.evaluate(()=>JSON.stringify({talk:atkTalk,now:talkOnAtk(),ctx:(ctxPick()||{}).l,tg:P.target&&P.target.hp>0?(P.target.name||P.target.k):0,foe:foeOnMe(),d:+dist(CVM,P).toFixed(2),pz:paused}));
  await p.tap('#t_atk');await p.waitForFunction(()=>panel==='npc',null,{timeout:5000}).catch(()=>{});
  const d=await p.evaluate(()=>({why:JSON.stringify({rest:CVM.cv.rest,raid:CVM.cv.raiding,hp:CVM.hp,d:+dist(CVM,P).toFixed(2),cvs:CVS.includes(CVM.cv),pnl:panel,ctx:(ctxPick()||{}).l,tg:P.target&&P.target.hp>0?(P.target.name||P.target.k):0,lg:[...logEl.children].slice(-3).map(e=>e.textContent).join('|')}),open:panel==='npc',html:$('wbody').textContent.slice(0,80),told:CVM.cv.told.has(CVM)}));
  ok(`단추를 누르면 대화 창 "${d.html}" · 들음 ${d.told}${d.open?'':' '+d.why+' 누르기 전 '+pre}`,d.open&&d.html.includes('노숙')&&d.told);
  await p.screenshot({path:shot('t209_cvtalk_dlg')});
  // 다시 열어도 같은 이야기, 쉬지 않을 땐 단추가 '대화'가 아니다
  const again=await p.evaluate(()=>{const a=$('wbody').textContent;closePanels();ctxPick().fn();const b2=$('wbody').textContent;closePanels();
    tod=.3;update(.05);const c=ctxPick();return{same:a===b2,moving:!CVM.cv.rest,lbl:c&&c.l}});
  ok(`다시 열어도 같은 이야기 ${again.same} · 길 떠나면 단추 "${again.lbl}"`,again.same&&again.moving&&again.lbl!=='대화');
  ok('no page errors '+errs.slice(0,3).join(' | '),!errs.length);
  await b.close();
})();
