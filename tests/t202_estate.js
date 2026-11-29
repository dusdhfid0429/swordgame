// 문파 창설 2·3·5마디 (동훈님 2026-11-29): 토지 관리인 장원 사기 → 고을 북쪽 출입구 → 장원 맵·전각 → 집사 현판 → 제자 받기·상주 일과 → 동행 바꾸기 → 저장·예전 저장 옮기기 → 동행 중상
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const p=await b.newPage({viewport:{width:420,height:820}});
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  p.on('dialog',d=>d.type()==='prompt'?d.accept('청운문'):d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  // 1) 낭인 개파 → 현판 없음. 관아의 토지 관리인이 세 가지 장원을 판다
  const r1=await p.evaluate(()=>{paused=true;P.sect=null;P.realm=3;P.fame=200;P.silver=20000;act('fask:nang');act('fgo:nang');
    const T=estTowns(),t=T.find(id=>REGIONS[id].city==='town')||T[0];window.TT=t;const H=REGIONS[hallId(t,1)],n=H.npcs.find(q=>q.estate===t),html=n?estateDlg(n):'';
    return{own:P.sect,named:P.own.named,name:P.sectName,n:T.length,keeper:!!n,buy:(html.match(/ebuy:/g)||[]).length,ownHtml:estOwnHtml()}});
  ok(`개파 결심 뒤 '${r1.name}' · 고을 ${r1.n}곳 관아에 토지 관리인 · 매물 ${r1.buy}가지 · 안내 '${r1.ownHtml.replace(/<[^>]+>/g,'').slice(0,40)}'`,r1.own==='own'&&r1.named===0&&r1.n>10&&r1.keeper&&r1.buy===3&&/토지 관리인/.test(r1.ownHtml));
  // 2) 작은 장원을 산다 → 고을 북쪽에 장원 출입구, 장원 맵·본채·숙소 전각
  const r2=await p.evaluate(()=>{const s0=P.silver;act(`ebuy:${TT}:small`);loadRegion(TT);const g=REGION().gates.find(q=>q.to===estId(TT));
    const gw=g&&walkAt(g.x,g.y+1);enterRegion(estId(TT),20.5,36.2);const R=REGION();
    return{paid:s0-P.silver,est:P.own.est,gate:!!g,gw,label:g&&g.label,reg:REG,name:R.name,halls:(R.halls||[]).map(h=>h.n),stew:R.npcs.some(n=>n.estSteward),walkIn:walkAt(20.5,30)}});
  ok(`장원 구매 은자 ${r2.paid} → 출입구 '${r2.label}' · ${r2.name} · 전각 ${r2.halls.join('·')} · 집사`,r2.paid===1500&&r2.est.size==='small'&&r2.gate&&r2.gw&&r2.reg==='est_'+r2.est.town&&r2.halls.join()==='본채,숙소'&&r2.stew&&r2.walkIn);
  // 3) 현판 전엔 제자를 못 받는다 → 현판 걸기
  const r3=await p.evaluate(()=>{const before=estRecruit(),d0=estStewardDlg();act('ehyeon');return{before,d0:d0.includes('ehyeon'),named:P.own.named,name:P.sectName,d1:estStewardDlg().includes('erecruit')}});
  ok(`현판 전 제자 못 받음 → 현판 '${r3.name}'`,!r3.before&&r3.d0&&r3.named===1&&r3.name==='청운문'&&r3.d1);
  // 4) 제자 셋: 장원에 나타나 낮에는 목인장 앞에서 수련
  const r4=await p.evaluate(()=>{tod=.5;const ap0=(P.own.apps||[]).length;estApps(4);for(let i=0;i<3;i++)act('erecruit:0');const res=allies.filter(a=>a.res);
    for(let t=0;t<30*12;t++)for(const a of allies)updateAlly(a,1/30);
    const dm=estSize().deco.filter(q=>q[2]==='dummy');return{n:estDis().length,res:res.length,mode:res.every(a=>a.mode==='res'),near:res.every(a=>dm.some(q=>Math.hypot(a.x-q[0]-.5,a.y-q[1]-1.5)<1.2)),face:res.every(a=>a.fy<0),swing:res.some(a=>a.swing>0||a.cd>0)}});
  ok(`제자 ${r4.n}명 입문 · 장원 상주 ${r4.res} · 목인장 앞 ${r4.near} · 수련 동작`,r4.n===3&&r4.res===3&&r4.mode&&r4.near&&r4.face&&r4.swing);
  // 5) 밤에는 숙소 앞으로
  const r5=await p.evaluate(()=>{const night=()=>darkLvl()>ESTATE.night;let t0=0;for(tod=0;tod<1&&!night();tod+=.01)t0++;const rs=estSize().rest;
    for(let t=0;t<30*15;t++)for(const a of allies)updateAlly(a,1/30);return{night:night(),near:allies.filter(a=>a.res).every(a=>rs.some(r=>Math.hypot(a.x-r[0],a.y-r[1])<2.2))}});
  ok(`밤(${r5.night})엔 숙소 앞에서 쉰다 ${r5.near}`,r5.night&&r5.near);
  // 6) 한 명 데려가기 → 고을로 나가면 동행만 따라온다 → 다시 오면 상주 둘 + 동행 하나
  const r6=await p.evaluate(()=>{tod=.5;act('edgo:0');const a0=allies.find(a=>a.did===estDis()[0].id);const fol=a0&&a0.mode==='follow';
    enterRegion(TT,ESTATE.gate[0],ESTATE.gate[1]+1.6);const out=allies.filter(a=>a.did).length;enterRegion(estId(TT),20.5,36.2);
    return{fol,out,back:allies.filter(a=>a.res).length,go:allies.filter(a=>a.did&&!a.res).length,full:(()=>{for(let i=0;i<9;i++){estApps(1);act('erecruit:0')}return estDis().length})()}});
  ok(`데려가기 → 고을에선 동행 ${r6.out} · 장원에선 상주 ${r6.back}+동행 ${r6.go} · 정원 ${r6.full}/6`,r6.fol&&r6.out===1&&r6.back===2&&r6.go===1&&r6.full===6);
  // 7) 저장: 제자는 P.own.dis에만, 동료 목록에는 없다. 불러오면 동행을 다시 세운다
  const r7=await p.evaluate(()=>{saveGame(true);const d=loadSlot(SLOT);allies=[];runHooks('afterLoad',{});return{saved:(d.allies||[]).filter(a=>a.kind==='disciple').length,dis:d.P.own.dis.length,est:d.P.own.est.size,back:allies.filter(a=>a.did).length}});
  ok(`저장: 동료 목록 제자 ${r7.saved} · 제자 기록 ${r7.dis} · 장원 ${r7.est} · 불러온 뒤 ${r7.back}명`,r7.saved===0&&r7.dis===6&&r7.est==='small'&&r7.back>=1);
  // 8) 동행이 쓰러지면 죽지 않고 장원으로
  const r8=await p.evaluate(()=>{enterRegion(TT,ESTATE.gate[0],ESTATE.gate[1]+1.6);const a=allies.find(q=>q.did&&!q.res),d=estDis().find(q=>q.id===a.did);hurtAlly(a,99999,null);return{go:d.go,n:estDis().length,left:allies.filter(q=>q.did).length}});
  ok(`동행 중상 → 장원으로 (동행 ${r8.go}) · 제자 ${r8.n}명 그대로`,r8.go===false&&r8.n===6&&r8.left===0);
  // 9) 예전 '내 문파' 저장: 따라다니던 제자는 동행 제자로, 장원은 없음
  const r9=await p.evaluate(()=>{P.own=null;P.sectName='옛문파';allies=[mkAlly('disciple','옛제자',P.x,P.y)];runHooks('afterLoad',{});return{dis:P.own.dis.map(d=>d.name+(d.go?'+':'')),named:P.own.named,tag:foundTag(),al:allies.filter(a=>a.did).length,html:estOwnHtml()}});
  ok(`예전 저장: 제자 ${r9.dis} · 현판 ${r9.named} · 꼬리표 '${r9.tag}' · 동행 ${r9.al}`,r9.dis.join()==='옛제자+'&&r9.named===1&&r9.tag===''&&r9.al===1&&/토지 관리인/.test(r9.html));
  // 장원 그림 (낮, 제자 수련)
  await p.evaluate(()=>{P.own.est={town:TT,size:'mid'};P.own.dis=[...Array(10)].map((_,i)=>({id:100+i,name:ESTATE.names[i],lv:1,xp:0,maxHp:120,atk:9,go:false}));allies=[];tod=.45;enterRegion(estId(TT),20.5,24);
    for(let t=0;t<30*10;t++)for(const a of allies)updateAlly(a,1/30);paused=false});
  await p.waitForTimeout(1500);await p.screenshot({path:require('path').resolve(__dirname,'shots/t202_estate.png')});
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close();
})();
