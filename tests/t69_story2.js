// 스토리 2단계 (v108) → v317: 사건 카드는 부른 사람(문파가 없으면 세력 연락관)의 대화에만 붙고, 사건 전용 적은 임무의 현장(q.reg)에서만 나온다
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:760}});const errs=[];
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});p.on('dialog',d=>d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="cls:검"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(300);
  // 1. ev1이 열리면 정의맹 연락관(부른 사람)의 대화에만 사건 카드. 의뢰판·객잔엔 없다. 적은 아직 하나도 없다
  const c=await p.evaluate(()=>{P.age=20;lastYear=19;update(.1);closePanels();const o={open:P.story.open,mobs:mobs.filter(m=>m.story||m.sfp).length};const f=sflOf(evOf('ev1'));o.caller=f.c.n;
    if(REG!=='gaebong'){enterRegion('gaebong',20,20);P.reg=REG}
    openNpc(npcsHere().find(n=>n.id==='board'));o.board=!document.querySelector('[data-act^="sfltake:"],[data-act^="spick:"]');closePanels();
    openNpc(npcsHere().find(n=>n.id==='inn'));o.inn=!document.querySelector('[data-act^="sfltake:"],[data-act^="spick:"]');closePanels();
    openNpc(npcsHere().find(n=>n.id==='jeong'));o.card=$('win').innerText.includes('혈교의 그림자')&&!!document.querySelector('[data-act="sfltake:ev1"]');closePanels();return o});
  ok(`ev1(${c.open}) 부른 사람 ${c.caller} 대화에 카드 ${c.card} · 의뢰판 없음 ${c.board} · 객잔 없음 ${c.inn} · 그 자리 적 ${c.mobs}`,c.open==='ev1'&&/정의맹 연락관/.test(c.caller)&&c.card&&c.board&&c.inn&&c.mobs===0);
  // 2. 임무를 고르면 현장이 정해진다. 현장이 아닌 곳에선 적이 안 나오고, 현장에 들어서면 남은 수 +1 만큼(최대 6)
  const r=await p.evaluate(async()=>{const o={};const e=evOf('ev1'),f=sflOf(e);f.st='choose';pickChoice(e,0,false);const q=P.quests.find(q=>q.story==='ev1');o.reg=q.reg;o.st=f.st;
    await new Promise(r=>setTimeout(r,600));o.here=mobs.filter(x=>x.story==='ev1').length;
    enterRegion(q.reg,20,20);P.reg=REG;P.x=20;P.y=20;runHooks('regionLoaded',REG);await new Promise(r=>setTimeout(r,1500));const m=mobs.filter(x=>x.story==='ev1');o.at=m.length;o.kind=m[0]&&m[0].kind;o.name=m[0]&&m[0].name;
    for(const x of m.slice(0,2)){x.hp=1;damage(x,5,0,0,P)}o.have=q.have;
    q.have=q.cnt;mobs=[];runHooks('regionLoaded',REG);await new Promise(r=>setTimeout(r,1500));o.none=mobs.filter(x=>x.story==='ev1').length;return o});
  ok(`현장 ${r.reg} (${r.st}) · 개봉엔 적 ${r.here} · 현장에선 ${r.at}명 ${r.kind} "${r.name}" · 둘 처치 ${r.have}/3 · 끝나면 ${r.none}`,
    /^(lm_|hq_|pv_)/.test(r.reg)&&r.st==='branch'&&r.here===0&&r.at===4&&r.kind==='혈교무인'&&/혈교 사자/.test(r.name)&&r.have===2&&r.none===0);
  // 3. 세력 무인 종류: ev2 정파의 길 '사신을 벤다' → 마교도·마교 고수. 규칙 hqFac·role 매칭
  const s=await p.evaluate(()=>{const o={};P.quests=[];P.story.pick.ev1=0;P.age=20.5;update(.1);closePanels();o.open=P.story.open;const e=evOf('ev2');sflOf(e).st='choose';pickChoice(e,0,false);
    const q=P.quests.find(q=>q.story==='ev2');q.reg=REG;evFoes(e,q);const m=mobs.filter(x=>x.story==='ev2');o.n=m.length;o.kinds=[...new Set(m.map(x=>x.kind))].join('·');o.fac=m.every(x=>x.d.fac==='마'&&x.angry);
    o.hq=evNpcOk({hqFac:'정'},{hq:'hwasan'})&&!evNpcOk({hqFac:'정'},{hq:'cheonma'});o.role=evNpcOk({maeng:'sacheon',role:'leader'},{maeng:'sacheon',role:'leader'})&&!evNpcOk({maeng:'sacheon',role:'leader'},{maeng:'jeong',role:'leader'});return o});
  ok(`ev2(${s.open}) 사신을 벤다 → 마교 ${s.n}명 (${s.kinds}) 적대 ${s.fac} · 규칙 본산 ${s.hq} 맹 ${s.role}`,s.open==='ev2'&&s.n===4&&/마교도/.test(s.kinds)&&s.fac&&s.hq&&s.role);
  if(errs.length){console.log('ERRORS');errs.forEach(e=>console.log(' ',e))}
  await b.close();process.exit(errs.length?1:0)})();
