// 문파 창설 4마디 개파대전 (동훈님 2026-11-29): 조건 → 하객 → 시비꾼 셋 비무(이탈하면 마지막은 사문 장로) → 강호 공인·무림록 / 지면 명성 깎이고 그해엔 다시 못 연다
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const p=await b.newPage({viewport:{width:420,height:820}});
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  p.on('dialog',d=>d.type()==='prompt'?d.accept('청운문'):d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  const sleep=ms=>p.waitForTimeout(ms);
  // 1) 화산파 이탈 → 장원·현판 → 제자 둘이면 아직 못 연다 → 셋이면 연다
  const r1=await p.evaluate(()=>{paused=true;loadRegion('pv_henan');P.sect='hwasan';P.srank={hwasan:2};P.merit={hwasan:0};P.realm=3;P.fame=150;P.silver=30000;
    act('fask:ital');act('fgo:ital');const T=estTowns();window.TT=T.find(id=>REGIONS[id].city==='town')||T[0];act(`ebuy:${TT}:small`);enterRegion(estId(TT),20.5,20);act('ehyeon');
    estApps(4);act('erecruit:0');act('erecruit:0');const w2=kpWhy();act('erecruit:0');return{w2,w3:kpWhy(),html:estStewardDlg().includes('ekpfest')}});
  ok(`제자 둘이면 '${r1.w2}' → 셋이면 열 수 있다`,/제자 3명/.test(r1.w2)&&r1.w3===''&&r1.html);
  // 2) 연다: 하객, 첫 시비꾼
  await p.evaluate(()=>{window.S0=P.silver;act('ekpfest')});await sleep(2200);
  const r2=await p.evaluate(()=>({paid:S0-P.silver,guests:REGION().npcs.filter(n=>n.kpGuest).length,duel:!!G.kpDuel,foe:(mobs.find(m=>m.kpFoe)||{}).name,res:allies.filter(a=>a.res).every(a=>!a.tgt)}));
  ok(`개파대전 은자 ${r2.paid} · 하객 ${r2.guests} · 첫 상대 ${r2.foe}`,r2.paid===500&&r2.guests>=2&&r2.duel&&!!r2.foe);
  // 3) 둘을 이기면 마지막은 사문(화산파) 장로
  const kill=()=>p.evaluate(()=>{const e=mobs.find(m=>m.kpFoe);damage(e,e.hp+99999,0,0,P)});
  await kill();await sleep(2600);await kill();await sleep(2600);
  const r3=await p.evaluate(()=>{const e=mobs.find(m=>m.kpFoe);return{n:e&&e.name,i:P.own.fest&&P.own.fest.i}});
  ok(`마지막 상대: ${r3.n}`,r3.i===2&&/화산파 장로/.test(r3.n||''));
  // 4) 이기면 강호 공인 · 무림록 · 하객 돌아감
  const r4=await p.evaluate(()=>{const f0=P.fame,e=mobs.find(m=>m.kpFoe);damage(e,e.hp+99999,0,0,P);return{recog:P.own.recog,fame:P.fame-f0,lore:(loreD().own||[]).map(o=>o.n),html:loreHtml().includes('새로 선 문파'),guests:REGION().npcs.filter(n=>n.kpGuest).length,duel:G.duel,why:kpWhy(),step:estOwnHtml().replace(/<[^>]+>/g,'').includes('● 5 개파대전')}});
  ok(`강호 공인 · 명성 +${r4.fame} · 무림록 ${r4.lore} · 하객 ${r4.guests} · 단계 표시 ${r4.step}`,r4.recog===1&&r4.fame>=50&&r4.lore.includes('청운문')&&r4.html&&r4.guests===0&&!r4.duel&&/이미/.test(r4.why)&&r4.step);
  // 5) 지는 경우: 명성 -10, 그해엔 다시 못 연다
  const r5=await p.evaluate(()=>{P.own.recog=0;P.own.festY=null;P.fame=200;act('ekpfest');return 1});await sleep(2200);
  const r5b=await p.evaluate(()=>{P.hp=1;hurtP(99999,mobs.find(m=>m.kpFoe),1);return{fame:P.fame,recog:P.own.recog,why:kpWhy(),alive:P.hp>0,duel:G.duel}});
  ok(`패배: 명성 ${r5b.fame} · 다시 열기 '${r5b.why}' · 살아 있음 ${r5b.alive}`,r5b.fame===190&&!r5b.recog&&/올해는/.test(r5b.why)&&r5b.alive&&!r5b.duel);
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close();
})();
