// 휴대폰 화면에서 터치 조작을 자동으로 확인한다: 조이스틱 이동, 공격 버튼, 상황 버튼, 메뉴, 가로 화면.
const {chromium}=require(process.env.PWPATH||'playwright');
require('fs').mkdirSync(__dirname+'/shots',{recursive:true});
const shot=n=>__dirname+'/shots/'+n+'.png';
(async()=>{
  const b=await chromium.launch();
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const p=await c.newPage();
  const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  p.on('dialog',d=>d.accept('테스트'));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForTimeout(2500);
  await p.evaluate(()=>localStorage.clear());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  ok('touch mode on by default',await p.evaluate(()=>TOUCH&&document.body.classList.contains('touch')));
  await p.screenshot({path:shot('m_title')});
  await p.tap('[data-s="new"]');await p.waitForTimeout(200);await p.screenshot({path:shot('m_create')});
  await p.tap('[data-s="side:정"]');await p.tap('[data-s="cls:검"]');await p.tap('[data-s="start"]');await p.waitForTimeout(800);
  ok('bottom panel hidden',await p.evaluate(()=>getComputedStyle(document.querySelector('.panel')).display==='none'));
  await p.evaluate(()=>{readBook(P.bag.find(i=>i.slot==='book'));P.vit+=3000});
  await p.screenshot({path:shot('m_town')});
  // 조이스틱: 왼쪽 아래를 눌러 오른쪽 위로 끈다
  const before=await p.evaluate(()=>({x:P.x,y:P.y}));
  await p.mouse.move(90,700);await p.mouse.down();await p.mouse.move(130,660,{steps:5});await p.waitForTimeout(250);
  await p.screenshot({path:shot('m_joy')});
  await p.waitForTimeout(700);await p.mouse.up();
  const after=await p.evaluate(()=>({x:P.x,y:P.y,joy:joy.on}));
  const dx=after.x-before.x,dy=after.y-before.y;
  // 화면 오른쪽 위로 45도 = 격자 (-0.32, -0.95) 방향
  ok(`joystick moves up-right (dx ${dx.toFixed(2)}, dy ${dy.toFixed(2)}) and stops`,dy<-1&&Math.abs(dx/dy-1/3)<.15&&!after.joy);
  // 상황 버튼: 사람 곁에서는 '대화'
  const npc=await p.evaluate(()=>{tcCalm=()=>false;tcClose();if(panel)closePanels();for(const m of mobs)m.hp=0;mobs=[];P.target=null;const n=NPCS.find(n=>!n.board);P.x=n.x+.8;P.y=n.y+.3;P.path=null;return n.n});
  await p.waitForFunction(()=>atkTalk&&$('t_ctx').hidden,null,{timeout:1500}).catch(()=>{});
  const ctx=await p.evaluate(()=>atkTalk&&$('t_ctx').hidden&&qc($('t_atk'),'span').textContent.trim());
  if(ctx!=='대화')console.log('(대화 버튼 실패 때 상태: '+JSON.stringify(await p.evaluate(()=>{const n=NPCS.find(n=>!n.board),t=nearestThing();return{P:[P.x,P.y],n:[n.x,n.y],t:t&&Object.keys(t),perch:!!P.perch,joy:joy.on,paused,panel,reg:REG,trav:P.traveling}}))+')');
  ok(`v329 공격 단추가 '대화'로 바뀜 near ${npc} (${ctx}), 상황 단추 숨음`,ctx==='대화');
  await p.tap('#t_atk');await p.waitForTimeout(200);
  {const o=await p.evaluate(()=>({panel,talk:atkTalk,t:P.target&&P.target.hp>0,foe:foeOnMe(),ctx:(ctxPick()||{}).l,paused,lg:[...document.querySelectorAll('#log > *')].slice(-3).map(e=>e.textContent).join(' | ')}));ok('대화로 바뀐 공격 단추가 NPC 창을 연다'+(o.panel==='npc'?'':' '+JSON.stringify(o)),o.panel==='npc')}
  await p.screenshot({path:shot('m_npc')});
  await p.tap('#wx');
  // 공격: 버튼을 누르고 있으면 가까운 상대를 잡아 계속 싸운다.
  // 개봉은 2026-10-08부터 중립지대라 옛 산채 터에 산적이 없어 상대를 직접 둔다.
  // 늑대는 첫 초식 한 번에 쓰러져 1.2초 뒤엔 잡은 상대가 없곤 했다(가끔 실패하던 원인). 오래 버티는 늑대로 둔다.
  await p.evaluate(()=>{P.x=29.5;P.y=21.5;P.path=null;P.target=null;P.hp=P.maxHp=5000;P.qi=P.maxQi;
    for(const[dx,dy]of[[2.5,.5],[-2.5,1]]){const w=mkMob('늑대',P.x+dx,P.y+dy);w.hp=w.maxHp=5000;mobs.push(w)}});
  await p.waitForTimeout(300);
  const box=await p.locator('#t_atk').boundingBox();
  const kills0=await p.evaluate(()=>mobs.filter(m=>m.hp<=0).length+(P.kills||0));
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();
  await p.waitForTimeout(1200);await p.screenshot({path:shot('m_fight')});
  const tgt=await p.evaluate(()=>P.target&&P.target.name);
  await p.waitForTimeout(5000);await p.mouse.up();
  const r=await p.evaluate(()=>({mode:P.mode,chain:P.chain.n,hp:P.hp}));
  ok(`attack button acquires target (${tgt}) in auto mode`,!!tgt&&r.mode==='auto');
  // 메뉴
  await p.tap('#tmenu');await p.waitForTimeout(200);
  ok('menu opens',await p.evaluate(()=>panel==='menu'));
  await p.screenshot({path:shot('m_menu')});
  await p.tap('[data-act="open:char"]');await p.waitForTimeout(200);
  ok('menu → 인물',await p.evaluate(()=>panel==='char'));
  await p.screenshot({path:shot('m_char')});
  await p.tap('#wx');
  // 행낭에서 비급 읽기: 못 읽는 비급은 이유가 행낭 안에 보이고, 읽을 수 있는 비급은 탭 한 번에 익힌다
  await p.evaluate(()=>{const a=art();P.bag.push(mkBook(a.id,a.forms.length-1));const o=Object.values(ARTS).find(x=>x.side!==P.side);P.bag.push(mkBook(o.id,0));
    const b=Object.values(ARTS).find(x=>x.side===P.side&&x.id!==a.id&&!A(x.id));if(b)P.bag.push(mkBook(b.id,0))});
  await p.tap('#tmenu');await p.tap('[data-act="open:bag"]');await p.waitForTimeout(200);
  // v322 칸 행낭: 못 읽는 비급 칸엔 ✕ 표시, 누르면 이유가 나온다
  const reasons=await p.evaluate(()=>{const o=[];for(const b of [...document.querySelectorAll('#wbody .bslot:has(.bx)')].map(x=>x.dataset.act)){act(b);const r=document.querySelector('#wbody .bdet .bad');if(r)o.push(r.textContent)}return o});
  ok(`unreadable books show why (${reasons.length}: ${reasons.join(' / ')})`,reasons.length>=2);
  const ids=await p.evaluate(()=>P.bag.filter(i=>i.slot==='book').map(i=>({id:i.id,no:readBlock(i)})));
  const bad=ids.find(i=>i.no),good=ids.find(i=>!i.no);
  await p.evaluate(id=>{WSEL=null;act('bgs:i:'+id)},bad.id);await p.locator(`[data-act="read:${bad.id}"]`).tap();await p.waitForTimeout(150);
  const note=await p.evaluate(()=>{const q=document.querySelector('.sysmsg p:last-child');return q&&q.textContent});
  ok(`tapping an unreadable book shows the reason as a system message (${note})`,!!note);
  await p.screenshot({path:shot('m_bag')});
  if(good){const n0=await p.evaluate(()=>learnedArts().length);await p.evaluate(id=>{WSEL=null;act('bgs:i:'+id)},good.id);await p.locator(`[data-act="read:${good.id}"]`).tap();await p.waitForTimeout(150);
    ok('tapping a readable book learns it',await p.evaluate(n0=>learnedArts().length>n0&&!!document.querySelector('.sysmsg p'),n0))}
  await p.tap('#wx');
  // 짧게 톡: 땅을 치면 그리로 걷는다 (조이스틱 영역 안에서도)
  // 톡 친 자리에 무인이 서 있으면 걷기 대신 공격 대상이 된다(가끔 실패하던 까닭): 무인을 치우고, 길이 잡히거나 움직이기 시작하기를 기다린다
  await p.evaluate(()=>{mobs=[];P.x=20.5;P.y=20.5;P.target=null;P.path=null});await p.waitForTimeout(200);
  await p.tap('#joyz',{position:{x:120,y:150}});
  ok('short tap in joystick area walks there',await p.waitForFunction(()=>!P.target&&(!!(P.path&&P.path.length)||Math.hypot(P.x-20.5,P.y-20.5)>.05),null,{timeout:1500}).then(()=>true,()=>false));
  // 가로 화면
  await p.setViewportSize({width:844,height:390});await p.waitForTimeout(500);
  await p.screenshot({path:shot('m_land')});
  // PC 조작으로 되돌리기
  await p.evaluate(()=>setTouch(false));await p.waitForTimeout(200);
  ok('switch back to PC layout',await p.evaluate(()=>getComputedStyle(document.querySelector('.panel')).display!=='none'&&document.querySelector('.panel').contains(logEl)));
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');
  await b.close();
})();
