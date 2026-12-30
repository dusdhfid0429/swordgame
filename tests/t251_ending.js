// 엔딩: 한 생의 결말 (동훈님 2026-12-26) — 칭호 판정·그 뒤의 강호·결산 화면·자세히 보기·엔딩 모음·원로 사건 앞 줄·알림 치우기
const {chromium}=require(process.env.PWPATH||'playwright');
const GD={ENDING:require('../data/ending.json').ENDING};   // 노드 쪽 비교용 (페이지 안 GD와 같은 글)
(async()=>{
  const b=await chromium.launch();const errs=[];let fails=0;const ok=(name,v)=>{if(!v)fails++;console.log((v?'PASS ':'FAIL ')+name)};
  const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(300);
  await p.evaluate(()=>{P.side='정';openPanel('npc',{hq:'hwasan'});act('sjoin:hwasan');closePanels()});
  // 다시 살려 같은 인물로 또 끝내기 (판정만 보는 시험)
  // 앞 죽음의 결산은 0.4~0.9초 뒤에 뜬다. 그 화면이 뜬 다음에 되살려야 늦게 뜬 결산이 다음 시험에 끼어들지 않는다
  // 되살린 뒤 게임은 멈춰 둔다(paused). 흐르게 두면 다음 줄이 오기 전 한 프레임만 돌아도 해가 넘어간 것으로 쳐 66세가 천수(P.life 62~70)로 먼저 죽고, 시험의 die()가 무시된다 (2026-12-30)
  const again=async()=>{await p.waitForFunction(()=>playing||!scrEl.hidden);await p.evaluate(()=>{scrEl.hidden=true;playing=true;paused=true;P.hp=P.maxHp})};
  // 1. 젊어서 쓰러짐 → 요절한 기재, 알림 치움, 세 장 + 단추 둘
  let r=await p.evaluate(()=>{P.age=18;sysMsg('입문 알림이 결산을 덮으면 안 된다');die('싸움');return 1});
  await p.waitForTimeout(1300);
  r=await p.evaluate(()=>{const e=G.history[G.history.length-1];return{id:e.end&&e.end.id,endt:!!box.querySelector('.endt'),epi:!!box.querySelector('.endepi'),next:!!box.querySelector('.endnext'),
    world:e.epi&&e.epi.world,sys:SYS.children.length,more:!!box.querySelector('[data-s="rbmore"]'),cells:box.querySelectorAll('.lsgrid div').length,ends:G.ends&&G.ends.young}});
  ok(`요절: 칭호 ${r.id}, 칭호·후일담·다음 생 ${r.endt}/${r.epi}/${r.next}, 칸 ${r.cells}, 알림 ${r.sys}, 엔딩 모음 ${r.ends}`,r.id==='young'&&r.endt&&r.epi&&r.next&&r.cells===6&&r.sys===0&&r.more&&r.ends===1);
  ok(`대전 전에 끝남: '${r.world}'`,/첫 천하대전을 맞았다|흘러갔다/.test(r.world||''));
  // 2. 자세히 보기 ↔ 돌아가기
  await p.click('[data-s="rbmore"]');
  r=await p.evaluate(()=>({rb:/윤회록/.test(box.textContent),past:/다음 생에 남는 흔적/.test(box.textContent),wheel:/윤회의 수레바퀴/.test(box.textContent),back:!!box.querySelector('[data-s="rbless"]')}));
  ok(`자세히 보기: 윤회록 ${r.rb}, 흔적 ${r.past}, 수레바퀴 ${r.wheel}`,r.rb&&r.past&&r.wheel&&r.back);
  await p.click('[data-s="rbless"]');r=await p.evaluate(()=>!!box.querySelector('.lifesum'));ok(`돌아가기: 결산 ${r}`,r);
  // 3. 금분세수 + 원로 자리 → 무림의 원로 (작은 칭호 은거기인)
  await again();
  r=await p.evaluate(()=>{P.age=66;P.pev={seen:{},q:[],log:[{age:55,id:'e1',n:'원로회의 부름',c:GD.PEV.find(v=>v.id==='e1').ch[0].n}]};die('은거');const e=G.history[G.history.length-1];return{id:e.end.id,subs:e.end.subs}});
  ok(`원로: ${r.id}, 또한 ${r.subs}`,r.id==='elder'&&r.subs.includes('은거기인'));
  // 4. 2막 '어둠의 천하'에서 저항 편으로 2차 대전 승리 → 광명을 되찾은 자 + 마 갈래 fall 결말
  await again();
  r=await p.evaluate(()=>{P.age=50;P.pev={seen:{},q:[],log:[]};const s=PS();s.act=2;s.br='마';s.rule=['마'];
    G.wars.push({life:P.lifeNo,y:1,n:'1차',won:['마'],lost:['정','사'],me:'패'},{life:P.lifeNo,y:2,n:'광명의 전쟁',won:['정','사'],lost:['마'],me:'승'});
    die('싸움');const e=G.history[G.history.length-1];return{id:e.end.id,w:e.epi.world,w1:e.war1,w2:e.war2,txt:box.textContent}});
  ok(`광명: ${r.id}, 1차 '${r.w1}', 2차 '${r.w2}'`,r.id==='light'&&/진 편/.test(r.w1)&&/이긴 편/.test(r.w2));
  ok(`어둠의 천하가 무너진 결말: '${r.w}'`,r.w===GD.ENDING.WORLD['마'].fall);
  // 5. 이번 생에 내 세력이 천하통일 → 천하를 연 자 + 통일 결말
  await again();
  r=await p.evaluate(()=>{const s=PS();s.act=2;s.br='정';s.rule=['정'];G.wars.length=0;G.wars.push({life:P.lifeNo,y:1,n:'1차',won:['정'],lost:['사','마'],me:'승',unified:'정'});
    die('싸움');const e=G.history[G.history.length-1];return{id:e.end.id,w:e.epi.world}});
  ok(`통일: ${r.id}, '${r.w}'`,r.id==='unify'&&r.w===GD.ENDING.UNI['정']);
  // 6. 강호사: 엔딩 모음 4칸 밝음, 생마다 칭호
  r=await p.evaluate(()=>{const h=pHist(),d=document.createElement('div');d.innerHTML=h;return{on:d.querySelectorAll('.endgrid .on').length,all:d.querySelectorAll('.endgrid span').length,tag:/광명을 되찾은 자/.test(d.textContent)}});
  ok(`엔딩 모음 ${r.on}/${r.all}, 강호사 칭호 ${r.tag}`,r.on===4&&r.all===GD.ENDING.TITLES.length&&r.tag);
  // 7. 원로 사건 앞 줄: 2막 갈래 글, 지배 편이 무너졌으면 없음
  await again();
  r=await p.evaluate(()=>{const s=PS();s.act=2;s.br='사';s.rule=['사'];G.wars.length=0;const v=GD.PEV.find(x=>x.id==='e1');const a=endPevPre(v);
    G.wars.push({life:P.lifeNo,n:'1',won:['사'],me:'-'},{life:P.lifeNo,n:'2',won:['정'],me:'-'});const c=endPevPre(v);return{a,c}});
  ok(`원로 사건 앞 줄 '${r.a}' / 무너진 뒤 '${r.c}'`,r.a===GD.ENDING.PEV.e1['사']+' '&&r.c==='');
  // 8. 마지막 장면: 장면 글 → 칭호 카드 → 누르면 윤회 화면 (시험에선 END_FORCE로 켠다)
  await again();
  await p.evaluate(()=>{END_FORCE=true;GD.ENDING.SCENE.t1=.8;P.age=70;die('천수')});await p.waitForTimeout(700);
  r=await p.evaluate(()=>({s1:!!document.querySelector('#endsc .es1'),age:document.body.classList.contains('end-age'),scr:!scrEl.hidden}));
  await p.waitForTimeout(900);
  r={...r,...await p.evaluate(()=>({s2:document.querySelector('#endsc .es2 .endt')&&document.querySelector('#endsc .es2 .endt').textContent}))};
  await p.click('#endsc');await p.waitForTimeout(200);
  r={...r,...await p.evaluate(()=>({after:!scrEl.hidden&&!!box.querySelector('.lifesum'),off:!document.body.classList.contains('end-on')}))};
  ok(`마지막 장면: 장면 글 ${r.s1}·저녁빛 ${r.age}·윤회 화면 아직 ${!r.scr} → 칭호 '${r.s2}' → 누르면 결산 ${r.after}`,r.s1&&r.age&&!r.scr&&!!r.s2&&r.after&&r.off);
  ok(`오류 없음 ${errs.join(' | ')}`,!errs.length);
  await b.close();process.exit(fails?1:0);
})();
