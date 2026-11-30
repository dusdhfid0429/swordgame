// v294 진행 보강 (동훈님 2026-11-30 "7번 빼고 다 적용해"): 세월 넘기기·위험한 자리 저장·씨앗 판정·결전 적장·강호의 일·금분세수·윤회록
const {chromium}=require(process.env.PWPATH||'playwright');const PR=require('../data/prog.json').PROG;
(async()=>{
  const b=await chromium.launch();const errs=[];const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  const url='file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad';
  await p.goto(url);await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(300);
  // 3. 문파 잡무 숙련: 맨손(기본 무공)이면 숙련 높은 문파 무공에 들어간다
  let r=await p.evaluate(()=>{P.side='정';openPanel('npc',{hq:'hwasan'});act('sjoin:hwasan');closePanels();storyDueIn=()=>null;const id=mdMastTarget(),p0=A(id).p;act('mdgo:sect');act('mdok');return{cur:art().id,id,p0,p1:A(id).p}});
  ok(`문파 잡무 숙련: 쥔 무공 ${r.cur} → ${r.id} ${r.p0}→${r.p1}`,r.cur==='base'&&/^S_hwasan/.test(r.id)&&r.p1>r.p0);
  // 3. 벽에 닿으면 그해에 돌아온다 + 예고 글
  r=await p.evaluate(()=>{P.realm=0;P.wallN=null;const need=REALM_NEED.mu[1];P.enl=need-.1-pillarVal('mu')+(P.enl||0);const a0=P.age;act('mdgo:roam');const back=mdLast&&mdLast.back,y=mdLast&&mdLast.y;act('mdok');
    openPanel('npc',{id:'madi',n:'세월 넘기기'});const txt=$('wbody').textContent;closePanels();return{y,back,wall:atWall(),txt:txt.includes(GD.PROG.md.warnWall),age:P.age-a0}});
  ok(`벽에 닿아 일찍 돌아옴: ${r.y}년 '${r.back}', 벽 ${r.wall}, 예고 ${r.txt}`,r.y<4&&/벽에 닿아/.test(r.back||'')&&r.wall&&r.txt);
  // 5. 씨앗 판정: 같은 씨앗이면 폐관 결과가 같다
  r=await p.evaluate(()=>{P.rs=12345;const a=[srnd(),srnd()];P.rs=12345;const c=[srnd(),srnd()];return{a,c}});
  ok(`씨앗 판정 되풀이 ${r.a[0].toFixed(3)}=${r.c[0].toFixed(3)}`,r.a[0]===r.c[0]&&r.a[1]===r.c[1]&&r.a[0]!==r.a[1]);
  // 5. 강적과 싸우기 시작하면 표식+저장, 끝나면 지움
  r=await p.evaluate(()=>new Promise(res=>{const m=mkMob('산적',P.x+1.5,P.y);m.d={...m.d,boss:1};m.aggro=true;m.hp=m.maxHp=1e6;mobs.push(m);const iv=setInterval(()=>{m.aggro=true},50);   // 개봉 성내라 몹이 곧 물러서므로 붙잡아 둔다
    const t0=Date.now(),poll=()=>{const sv=loadGame();const marked=!!(P.fightMark&&sv&&sv.P&&sv.P.fightMark);if(!marked&&Date.now()-t0<4000){setTimeout(poll,200);return}clearInterval(iv);
      m.hp=0;mobs=mobs.filter(o=>o!==m);const t1=Date.now(),wait=()=>{if(P.fightMark&&Date.now()-t1<GD.PROG.safe.calm*1000+4000){setTimeout(wait,200);return}res({marked,after:P.fightMark,inC:inCombat()})};setTimeout(wait,200)};setTimeout(poll,300)}));
  ok(`강적과 싸움: 표식·저장 ${r.marked}, 끝나면 지움 ${!r.after}`,r.marked&&!r.after);
  // 5. 표식이 남은 채 불러오면 달아난 것으로 친다 (보통: 가벼움)
  await p.evaluate(()=>{P.fame=50;P.fightMark={n:'흑풍채 두목',b:0};saveGame(true)});
  await p.reload();await p.waitForTimeout(1500);await p.click('[data-s="cont"]');await p.waitForTimeout(900);
  r=await p.evaluate(()=>({playing,fame:P&&P.fame,inj:P&&P.inj,mark:P&&P.fightMark}));
  ok(`싸우다 껐다 불러옴: 명성 ${r.fame}, 경맥 상함 ${r.inj>0}, 표식 지움 ${!r.mark}`,r.playing&&r.fame===50-PR.safe.fame&&r.inj>0&&!r.mark);
  // 4. 결전 적장: 현경이면 현경, 2막이면 한 단계 더(상한 현경)
  r=await p.evaluate(()=>{P.realm=6;const a=progChiefRealm();P.realm=2;PS().act=2;const c=progChiefRealm();PS().act=1;P.realm=0;const d=progChiefRealm();return{a,c,d}});
  ok(`적장 경지: 현경 나 → ${r.a}, 2막 일류 나 → ${r.c}, 삼류 나 → ${r.d}`,r.a===6&&r.c===4&&r.d===3);
  r=await p.evaluate(()=>{const e=mkFac('사',1,P.x+3,P.y);e.warChief=1;e.raid=9;e.aggro=true;mobs.push(e);const n0=mobs.length;e.hp=Math.round(e.maxHp*.55);runHooks('mobTick',e,.016);const n1=mobs.length,g=e.guard>time;
    const c={e,m:1};runHooks('hit',c);e.guard=0;const c2={e,m:1};runHooks('hit',c2);const m=Math.round(c.m/c2.m*100)/100;mobs=mobs.filter(o=>o.raid!==9);return{add:n1-n0,g,m,rly:e.rly}});
  ok(`적장 호령: 정예 +${r.add}, 강기 ${r.g}, 받는 배율 ${r.m}`,r.add>=1&&r.g&&r.m===PR.chief.guard&&r.rly===1);
  // 6. 승자의 시대 사건: 2막 29세, 세월 넘기기 멈춤·고르기 전엔 못 넘김
  r=await p.evaluate(()=>{closePanels();if(P.sry)P.sry.end=1;P.iny&&(P.iny.q=[]);PS().act=2;PS().rule=['정'];P.age=27.2;lastYear=27;const st=mdStop();P.age=29.01;newYear();lastYear=29;const q=P.pev.q.slice(),y=mdYears();
    qtrackKey='';questTrack();const row=!!document.querySelector('#qtrack [data-pev]');return{st,q,why:y.why,row}});
  ok(`승자의 시대: 넘기기 ${r.st}세에 멈춤, 줄 ${r.row}, 대기 ${r.q}, '${r.why}'`,Math.round(r.st)===29&&r.row&&r.q[0]==='w1'&&r.why==='강호의 일을 먼저 처리하자');
  r=await p.evaluate(()=>{pevOpen();const n=document.querySelectorAll('[data-act^="pevgo:"]').length;const g0=P.good;act('pevgo:1');return{n,good:P.good-g0,q:P.pev.q.length}});
  ok(`강호의 일 카드 ${r.n}갈래, 피신 고름 선업 +${r.good}`,r.n===3&&r.good===6&&r.q===0);
  r=await p.evaluate(()=>{P.pev.q=['w2'];act('pevgo:0');const e=mobs.find(m=>m.duel);const duel=G.duel;damage(e,1e8,0,0,P);return new Promise(res=>setTimeout(()=>res({duel,end:!G.duel,name:e&&e.name}),600))});
  ok(`비무 갈래: ${r.name} 겨룸 ${r.duel}, 끝 ${r.end}`,r.duel&&r.end&&/후손/.test(r.name||''));
  // 1. 원로의 시대: 55세 원로 사건, 금분세수 단추 → die('은거') → 강호를 떠나다 (앞선 새해에 천하대전이 열리면 금분세수가 막히므로 G.war를 비운다)
  r=await p.evaluate(()=>{PS().act=1;P.age=55.01;lastYear=55;newYear();return P.pev.q.includes('e1')});
  ok(`55세 원로회의 부름`,r);
  r=await p.evaluate(()=>{mobs=mobs.filter(m=>!m.aggro);G.war=null;P.pev.q=[];P.age=61;lastYear=61;P.realm=3;mdLast=null;openPanel('npc',{id:'madi',n:'세월 넘기기'});const has=!!document.querySelector('[data-act="rtire:1"]');act('rtire:1');const ask=!!document.querySelector('[data-act="rtire2"]');act('rtire2');return{has,ask}});
  await p.waitForTimeout(1200);
  r={...r,...await p.evaluate(()=>({t:document.querySelector('#scr h2')&&document.querySelector('#scr h2').textContent,rb:!!document.querySelector('#scr')&&/윤회록/.test(document.querySelector('#scr').textContent),gg:rbOn('gg'),vit:rbOn('vit'),sum:/금분세수/.test(document.querySelector('#scr').textContent)}))};
  ok(`금분세수 단추 ${r.has}·확인 ${r.ask} → '${r.t}', 결산 ${r.sum}, 윤회록 ${r.rb}, 해금 근골 ${r.gg}·활력 ${r.vit}`,r.has&&r.ask&&r.t==='강호를 떠나다'&&r.sum&&r.rb&&r.gg&&r.vit);
  // 2. 윤회록 적용: 근골 하나 더, 다시 굴리기 단추(열렸으면), 활력 이월 +5%p
  r=await p.evaluate(()=>{G.rbk.rr=1;showCreate();const n=CR.opts.length,base=STATUS[G.nextStatus??1].pick,btn=!!document.querySelector('[data-s="rbroll"]');document.querySelector('[data-s="rbroll"]').click();return{n,base,btn,rr:CR.rr,gone:!document.querySelector('[data-s="rbroll"]')}});
  ok(`탄생 화면: 근골 ${r.n}개 (기본 ${r.base}), 다시 굴리기 ${r.btn} → 한 번 쓰면 사라짐 ${r.gone}`,r.n===r.base+1&&r.btn&&r.rr===1&&r.gone);
  await p.screenshot({path:__dirname+'/shots/t207_prog.png'});
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close();
})();
