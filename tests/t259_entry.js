// 세력 입문 흐름 (동훈님 2026-12-30 "강호인으로 지내다가 군부에 들어간 거잖아? 그런 익혀야 될 게 있지 않을까?"): data/entry.json ENTRY, src/g_entry.js
// 군부: 투신 → 군율(총관 대화) → 순찰 2 → 토벌 5 → 임무 1 → 부대 무공 소성 → 십장, 끝 보상. 마교: 입마곡 동안 줄 감춤. 정·사파도 열린다. 문파를 떠나면 끝.
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:1100,height:760}});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(500);
  const tr=()=>p.evaluate(()=>{questTrack();return $('qtrack').textContent});
  // 1. 금군 투신 → 흐름 열림, 첫 마디 군율
  const r1=await p.evaluate(()=>{const s=SECTS.geumgun;enterRegion(hqId(s),20.5,30.5);P.reg=REG;mobs=[];P.realm=1;P.age=20;P.fame=60;P.evil=0;P.side='정';openNpc(hqNpc(hqId(s)));act('gbjoin:창');
    return{sect:P.sect,f:P.ent&&P.ent.f,i:P.ent&&P.ent.i}});
  const t1=await tr();ok(`투신 → 흐름 '관병이 되는 길' 1/6 군율 (${t1.slice(0,60)})`,r1.sect==='geumgun'&&r1.f==='관'&&r1.i===0&&t1.includes('관병이 되는 길 1/6')&&t1.includes('군율'));
  // 2. 다른 NPC는 안 되고, 금위영 총관 창에 말씀 카드가 뜨면 다음 마디
  const r2=await p.evaluate(()=>{openNpc({id:'inn',n:'객잔 주인'});const a=P.ent.i;enterRegion('hq_geumgun_gate',20.5,30.5);const n=REGION().npcs.find(n=>n.steward==='geumgun');openNpc(n);
    const h=$('wbody').innerHTML;runHooks('tick',1);return{a,card:h.includes('card ent')&&h.includes('사사로운 원한'),i:P.ent.i}});
  ok(`총관 창에 군율 카드, 다른 NPC로는 안 넘어감 → 2마디`,r2.a===0&&r2.card&&r2.i===1);
  // 3. 순찰: 들판 맵 두 곳
  const r3=await p.evaluate(()=>{closePanels();const pv=Object.keys(REGIONS).filter(k=>k.startsWith('pv_')&&!isPvFull(k)).slice(0,2);runHooks('regionLoaded',pv[0]);runHooks('regionLoaded',pv[0]);const a=P.ent.i;runHooks('regionLoaded',pv[1]);return{a,i:P.ent.i}});
  ok(`같은 들판 두 번은 한 곳, 두 곳 돌면 3마디`,r3.a===1&&r3.i===2);
  // 4. 토벌: 정파 무인·짐승은 안 세고, 산적·사파 무인을 센다
  const r4=await p.evaluate(()=>{const k=n=>{const e=mkMob(n,P.x+2,P.y);runHooks('kill',e)};k('정파 무인');k('늑대');k('관군');const a=P.ent.c.kill||0;for(let i=0;i<3;i++)k('산적');k('사파 무인');k('마교도');return{a,i:P.ent.i}});
  ok(`정파·짐승·관군은 안 셈(${r4.a}), 산적·사파·마교 다섯 → 4마디`,r4.a===0&&r4.i===3);
  // 5. 임무 보고(내 문파 의뢰만), 부대 무공 소성, 십장
  const r5=await p.evaluate(()=>{runHooks('questDone',{sect:'shaolin'});const a=P.ent.i;runHooks('questDone',{sect:'geumgun'});const b=P.ent.i;
    const id=SABU.geumgun.find(u=>u.cls==='창').path[0];P.arts[id].p=30;runHooks('tick',1);const c=P.ent.i;const f0=P.fame,s0=P.silver;P.srank.geumgun=1;runHooks('tick',1);
    return{a,b,c,end:P.ent.end,done:P.entDone&&P.entDone['관'],fame:P.fame-f0,silver:P.silver-s0}});
  ok(`남의 문파 의뢰는 안 셈, 군부 임무 → 5마디, 무공 소성 → 6마디, 십장 → 끝 (명성 +${r5.fame}, 은자 +${r5.silver})`,r5.a===3&&r5.b===4&&r5.c===5&&r5.end&&r5.done&&r5.fame>=20&&r5.silver>=100);
  const t5=await tr();ok('끝나면 임무 줄에서 사라짐',!t5.includes('관병이 되는 길'));
  // 6. 마교: 입마곡 동안 줄 감춤, 첫 마디가 입마곡 통과
  const r6=await p.evaluate(()=>{P.sect=null;P.ent=null;P.entDone={};enterRegion('hq_cheonma',20.5,20.5);P.reg=REG;mobs=[];P.realm=2;P.age=25;P.fame=120;P.evil=0;P.side='사';P.st.end=10;openNpc(hqNpc('hq_cheonma'));act('sjoin:cheonma');
    questTrack();const o={f:P.ent&&P.ent.f,imk:imkOn(),hid:!$('qtrack').textContent.includes('천마의 교리')};P.imk.st='done';runHooks('tick',1);questTrack();o.i=P.ent.i;o.show=$('qtrack').textContent.includes('천마의 교리 2/6');return o});
  ok(`마교 입교 → 입마곡 동안 감춤, 통과하면 2/6 오당`,r6.f==='마'&&r6.imk&&r6.hid&&r6.i===1&&r6.show);
  // 7. 문파를 떠나면 끝. 사파 문파에 들면 '강자존'
  const r7=await p.evaluate(()=>{P.sect=null;runHooks('tick',1);const a=!!P.ent.end;P.side='사';P.age=20;P.fame=50;P.evil=0;P.mgLeft=0;P.mgLeaving=0;P.imk=null;closePanels();const hs=SECTS.hyeolrang;enterRegion(hqId(hs),20.5,30.5);P.reg=REG;mobs=[];openNpc(hqNpc(hqId(hs)));act('sjoin:hyeolrang');
    const o={a,sect:P.sect,f:P.ent&&P.ent.f,i:P.ent&&P.ent.i};openNpc(npcAt('sa'));o.card=$('wbody').innerHTML.includes('card ent');runHooks('tick',1);o.i2=P.ent.i;return o});
  ok(`문파를 떠나면 흐름 끝, 사파 가입 → 강자존, 사천맹 연락관 대화로 2마디 (${JSON.stringify(r7)})`,r7.a&&r7.sect==='hyeolrang'&&r7.f==='사'&&r7.card&&r7.i2===1);
  if(errs.length){console.log('ERRORS');console.log(errs.join('\n'))}await b.close()})();
