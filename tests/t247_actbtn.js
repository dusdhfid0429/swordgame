// v331 공격 단추 = 상황별 행동 단추 (동훈님 2026-12-25 "채집 버튼도 공격버튼에 포함해서 상태에 따라 변경… 상황에 따라 인터랙션 시 받는 타임이 다르게").
// 채집터 곁 → 공격 단추가 초록 '채집'(누르고 있는 동안 진행, 떼면 멈춤), 다 캐면 공격으로 돌아감. 사람 곁 → '대화'(톡 떼면 열림, 오래 누르면 취소).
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
  // 사람·다른 채집터에서 먼 빈 칸에 약초 하나를 둔다
  const spot=await p.evaluate(()=>{if(typeof tcCalm!=='undefined'){tcCalm=()=>false;tcClose()}if(panel)closePanels();for(const m of mobs)m.hp=0;mobs=[];P.target=null;forceAtk=false;
    for(let y=4;y<H-4;y++)for(let x=4;x<W-4;x++){if(!walk(x,y)||!walk(x+1,y))continue;const q={x:x+.5,y:y+.5};
      if(npcsHere().some(n=>dist(n,q)<8)||nodes.some(n=>dist(n,q)<4)||plots.some(o=>Math.hypot(o.x+.5-q.x,o.y+.5-q.y)<4))continue;
      const h={t:'herb',x:q.x,y:q.y,cd:0};nodes.push(h);window.HB=h;P.x=q.x+.9;P.y=q.y;P.path=null;return[x,y]}return null});
  ok('약초를 둘 빈 칸',!!spot);
  await p.waitForFunction(()=>atkTalk&&qc($('t_atk'),'span').textContent.trim()==='채집',null,{timeout:2000}).catch(()=>{});
  let r=await p.evaluate(()=>({talk:atkTalk,l:qc($('t_atk'),'span').textContent.trim(),hold:$('t_atk').classList.contains('hold'),ctx:$('t_ctx').hidden}));
  ok(`약초 곁: 공격 단추가 초록 '채집' (${r.l}), 상황 단추 숨음`,r.talk&&r.l==='채집'&&r.hold&&r.ctx);
  const bb=await p.locator('#t_atk').boundingBox(),cx=bb.x+bb.width/2,cy=bb.y+bb.height/2;
  const ev=(t)=>p.dispatchEvent('#t_atk',t,{clientX:cx,clientY:cy,pointerId:9,isPrimary:true,pointerType:'touch'});
  // 잠깐 누르고 떼면 멈춘다
  const h0=await p.evaluate(()=>P.mats.약초||0);
  await ev('pointerdown');await p.waitForTimeout(400);
  r=await p.evaluate(()=>({chan:!!P.chan,hold:P.chan&&P.chan.hold,chg:$('t_atk').classList.contains('chg'),hp:+getComputedStyle($('t_atk')).getPropertyValue('--hp')}));
  ok(`누르고 있으면 채집이 진행되고 둘레가 차오름 (${JSON.stringify(r)})`,r.chan&&r.hold==='t_atk'&&r.chg&&r.hp>0);
  await p.screenshot({path:shot('t247_gather')});
  await ev('pointerup');await p.waitForTimeout(100);
  r=await p.evaluate(()=>({chan:!!P.chan,m:P.mats.약초||0}));
  ok('일찍 떼면 채집이 멈추고 약초는 그대로',!r.chan&&r.m===h0);
  // 끝까지 누르고 있으면 캔다 (약초 1.2초)
  await ev('pointerdown');await p.waitForTimeout(1700);
  r=await p.evaluate(()=>({chan:!!P.chan,m:P.mats.약초||0,cd:HB.cd}));
  await ev('pointerup');
  ok(`끝까지 누르면 약초를 캔다 (${h0}→${r.m})`,r.m>h0&&r.cd>0);
  await p.waitForTimeout(400);
  r=await p.evaluate(()=>({talk:atkTalk,l:qc($('t_atk'),'span').textContent.trim()}));
  ok(`다 캔 자리면 공격 단추가 공격으로 돌아옴 (${r.l})`,!r.talk&&r.l==='공격');
  // 사람 곁: 톡 치면 대화, 오래 누르면 열리지 않는다
  await p.evaluate(()=>{const n=NPCS.find(n=>!n.board);P.x=n.x+.8;P.y=n.y+.3;P.path=null});
  await p.waitForFunction(()=>atkTalk&&qc($('t_atk'),'span').textContent.trim()==='대화',null,{timeout:1500}).catch(()=>{});
  const bb2=await p.locator('#t_atk').boundingBox(),ev2=(t)=>p.dispatchEvent('#t_atk',t,{clientX:bb2.x+bb2.width/2,clientY:bb2.y+bb2.height/2,pointerId:9,isPrimary:true,pointerType:'touch'});
  await ev2('pointerdown');await p.waitForTimeout(150);
  r=await p.evaluate(()=>({panel,hold:$('t_atk').classList.contains('hold')}));
  ok('대화는 누르는 순간에는 열리지 않음 (뗄 때 받는다)',r.panel!=='npc'&&!r.hold);
  await ev2('pointerup');await p.waitForTimeout(200);
  ok('톡 떼면 대화 창이 열림',await p.evaluate(()=>panel==='npc'));
  await p.evaluate(()=>closePanels());await p.waitForTimeout(300);
  await ev2('pointerdown');await p.waitForTimeout(900);await ev2('pointerup');await p.waitForTimeout(200);
  ok('대화 단추를 오래 누르면 취소 (창 안 열림)',await p.evaluate(()=>panel!=='npc'));
  // 강제공격이 켜져 있으면 공격 단추는 공격, 채집은 상황 단추에
  await p.evaluate(()=>{HB.cd=0;P.x=HB.x+.9;P.y=HB.y;P.path=null;toggleForce(true)});await p.waitForTimeout(400);
  r=await p.evaluate(()=>({talk:atkTalk,ctx:$('t_ctx').hidden?'':$('t_ctx').textContent.trim()}));
  ok(`강제공격 켜면 공격 유지, 상황 단추가 채집 (${r.ctx})`,!r.talk&&r.ctx==='채집');
  console.log(errs.length?'ERRORS '+errs.join(' | '):'no console errors');
  await b.close();
})();
