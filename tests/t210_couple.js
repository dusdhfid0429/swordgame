// v295 부부 교감 (동훈님 2026-11-30 "혼인을 했지만 부부 느낌이 안나 부부의 요건은 스킨십인데?")
const {chromium}=require(process.env.PWPATH||'playwright');const C=require('../data/couple.json').COUPLE;
(async()=>{
  const b=await chromium.launch();const errs=[];const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  const url='file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad';
  await p.goto(url);await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(300);
  const shot=async n=>{if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/${n}.png`})};
  // 혼례: 정 40으로 시작, 집이 없어도 개봉 객잔 앞에 서 있다
  let r=await p.evaluate(()=>{if(REG!=='gaebong')enterRegion('gaebong',20,20);P.age=24;lastYear=24;P.silver=500;P.fame=50;window.prompt=()=>'연화';openPanel('npc',{id:'mae'});act('marry');closePanels();
    const c=cpEnsure();return{sp:P.spouse,c:c&&{x:c.x,y:c.y},walk:c&&walkAt(c.x,c.y)}});
  ok(`혼례 뒤 정 ${r.sp&&r.sp.bond}, 개봉에 서 있음 ${JSON.stringify(r.c)} 길 위 ${r.walk}`,r.sp&&r.sp.bond===C.bond0&&r.c&&r.walk);
  // 말 걸면 부부 창: 스킨십 단추들
  r=await p.evaluate(()=>{const c=CP;P.x=c.x-1;P.y=c.y+.2;const t=nearestThing();useNearest();const n=document.querySelectorAll('[data-act^="cpdo:"]').length,dis=document.querySelectorAll('[data-act="cpdo:kiss"][disabled]').length;return{spouse:!!(t&&t.spouse),n,dis,id:panelArg&&panelArg.id}});
  ok(`가까이서 쓰기 → 부부 창 (${r.id}), 단추 ${r.n}`,r.spouse&&r.id==='couple'&&r.n>=7);
  await shot('1_부부창');
  // 안아 주기: 장면이 돌고 정이 오르고 하트가 뜬다
  r=await p.evaluate(()=>new Promise(res=>{const b0=P.spouse.bond;act('cpdo:hug');let fx=0;const t0=Date.now(),w=()=>{fx=Math.max(fx,CPFX.length);if(fx>0&&Date.now()-t0>=900||Date.now()-t0>4000)res({k:CP.sc&&CP.sc.k,b:P.spouse.bond-b0,fx});else setTimeout(w,50)};w()}));   // 느린 CI: 하트가 뜰 때까지 지켜본다 (고정 900ms면 장면 박자가 늦어 0)
  ok(`안아 주기: 장면 ${r.k}, 정 +${r.b}, 하트 ${r.fx}`,r.k==='hug'&&r.b===C.acts.hug.bond&&r.fx>0);
  await shot('2_안아주기');
  await p.waitForTimeout(2200);
  // 같은 해 두 번째는 정이 안 오른다
  r=await p.evaluate(()=>{const b0=P.spouse.bond;cpScene('hug');const d=P.spouse.bond-b0;cpEnd(true);return d});
  ok(`같은 해 다시 안기 정 +${r}`,r===0);
  // 나란히 앉아 쉬기: 주인공 앉음, 끝나면 생명·내공이 찬다
  r=await p.evaluate(()=>new Promise(res=>{P.hp=10;P.qi=1;cpScene('sit');setTimeout(()=>res({sit:P.cpSit,k:CP.sc&&CP.sc.k}),1200)}));
  ok(`앉아 쉬기: 주인공 앉음 ${r.sit}`,r.sit===1&&r.k==='sit');
  await shot('3_어깨에_기대기');
  await p.waitForTimeout(3400);
  r=await p.evaluate(()=>({hp:P.hp===P.maxHp,qi:P.qi===P.maxQi,sit:P.cpSit}));
  ok(`쉬고 나면 생명·내공 가득 ${r.hp} ${r.qi}, 일어섬 ${!r.sit}`,r.hp&&r.qi&&!r.sit);
  // 머리 쓰다듬기, 볼에 입맞춤(정 25 이상)
  await p.evaluate(()=>cpScene('pat'));await p.waitForTimeout(900);await shot('4_머리_쓰다듬기');await p.waitForTimeout(1700);
  await p.evaluate(()=>cpScene('kiss'));await p.waitForTimeout(800);await shot('5_볼에_입맞춤');await p.waitForTimeout(1600);
  // 다쳤으면 상처를 싸매 준다: 독이 풀리고 생명이 찬다
  r=await p.evaluate(()=>new Promise(res=>{P.hp=Math.round(P.maxHp*.3);P.poison=5;cpScene('tend');setTimeout(()=>res(1),1000)}));
  await shot('6_상처_돌보기');await p.waitForTimeout(2700);
  r=await p.evaluate(()=>({hp:P.hp===P.maxHp,po:P.poison}));ok(`상처 싸매기: 생명 가득 ${r.hp}, 독 ${r.po}`,r.hp&&r.po===0);
  // 손잡고 걷기: 따라오며 손을 잡는다
  r=await p.evaluate(()=>new Promise(res=>{cpScene('walk');const x0=P.x;let t=0;const iv=setInterval(()=>{P.path=[{x:P.x+3,y:P.y-3}];t++;if(t>12){clearInterval(iv);res({mode:CP.mode,d:dist(CP,P),moved:P.x-x0})}},100)}));
  ok(`손잡고 걷기: ${r.mode}, 거리 ${r.d.toFixed(2)}`,r.mode==='walk'&&r.d<1.6);
  await p.waitForTimeout(400);await shot('7_손잡고_걷기');
  // 개봉을 떠나면 배웅, 오래 있다 돌아오면 달려와 안긴다
  r=await p.evaluate(()=>new Promise(res=>{const g=REGION().gates.find(q=>q.to!=='gaebong'&&REGIONS[q.to]);enterRegion(g.to,REGIONS[g.to].w?5:5,5);const out=P.spouse.out;P.age+=1;const back=REGION().gates.find(q=>q.to==='gaebong')||{x:20,y:20};
    enterRegion('gaebong',20,20);setTimeout(()=>res({out:out!=null,mode:CP&&CP.mode,k:CP&&CP.sc&&CP.sc.k}),2600)}));
  ok(`배웅 기록 ${r.out}, 돌아오면 맞이: ${r.mode} ${r.k||''}`,r.out&&(r.k==='hug'||r.mode==='walk'||r.mode==='greet'));
  await shot('8_귀가_맞이');
  // 함께 밤 보내기: 집이 있어야, 화면 전환 뒤 그해 자식 운이 오른다
  r=await p.evaluate(()=>{G.house={lot:0,built:true};buildHouse();CP=null;const c0=cpChild();cpScene('night');return{c0,c1:cpChild(),on:$('cpnight').className}});
  await p.waitForTimeout(1300);await shot('9_함께_밤');
  ok(`함께 밤: 화면 전환 ${r.on}, 자식 운 ${r.c0.toFixed(2)}→${r.c1.toFixed(2)}`,/on/.test(r.on)&&r.c1-r.c0>=C.child[2]-.001);
  await p.waitForTimeout(2600);
  // 한 해 넘게 안 보면 정이 식는다, 천생연분은 쓰러질 때 버틴다, 활력 배율
  r=await p.evaluate(()=>{const s=P.spouse,b0=s.bond;s.seen=Math.floor(P.age)-3;P.age+=1;lastYear=Math.floor(P.age);newYear();const d=b0-s.bond;
    s.bond=90;const f=cpFam();P.binsa=true;P.hp=0;runHooks('lethal',{});const hp1=P.hp;P.hp=0;runHooks('lethal',{});const hp2=P.hp;P.hp=P.maxHp;P.binsa=false;return{d,f,hp1,hp2}});
  ok(`정 식음 -${r.d}, 활력 ×${r.f.toFixed(3)}, 천생연분 버팀 ${r.hp1}, 같은 해 두 번째 ${r.hp2}`,r.d===C.decay&&Math.abs(r.f-1.14)<.001&&r.hp1>0&&r.hp2<=0);
  // 저장·불러오기에 정이 남는다
  r=await p.evaluate(()=>{saveGame(true);const sv=loadGame();return sv&&sv.P&&sv.P.spouse&&sv.P.spouse.bond});
  ok(`저장된 정 ${r}`,r===90);
  ok('오류 없음 '+errs.slice(0,3).join(' | '),!errs.length);
  await b.close();
})();
