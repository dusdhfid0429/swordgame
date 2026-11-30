// 내 문파를 강호 인원표·세력 힘에 넣기 (동훈님 2026-11-30): 현판 전엔 안 잡힘 → 현판·제자 → 인원표 줄 · 세력 힘 오름 → 단계·공인으로 더 오름 → 정세 창 표시
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const p=await b.newPage({viewport:{width:420,height:820}});
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  p.on('dialog',d=>d.type()==='prompt'?d.accept('청운문'):d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  // 1) 낭인 개파 + 장원: 현판 전에는 잡히지 않는다
  const r1=await p.evaluate(()=>{paused=true;P.sect=null;P.realm=3;P.fame=200;P.silver=30000;act('fask:nang');act('fgo:nang');
    const T=estTowns();window.TT=T.find(id=>REGIONS[id].city==='town')||T[0];act(`ebuy:${TT}:small`);popSync();window.POW0=G.W.pow[P.own.fac];
    return{fac:P.own.fac,pop:ownPop(),str:ownStr(),card:popCard().includes('내 문파')}});
  ok(`현판 전: 인원 ${r1.pop} · 몫 ${r1.str} · 인원표에 없음`,r1.fac==='정'&&r1.pop===0&&r1.str===0&&!r1.card);
  // 2) 현판 + 제자 셋 → 인원표에 '청운문' 줄, 세력 힘이 오른다
  const r2=await p.evaluate(()=>{enterRegion(estId(TT),20.5,36.2);act('ehyeon');estApps(4);for(let i=0;i<3;i++)act('erecruit:0');const h=popCard();
    return{pop:ownPop(),row:/청운문[\s\S]*내 문파[\s\S]*>4<\/b>/.test(h),title:h.includes('상위 12 + 내 문파'),pow:G.W.pow['정'],add:ownPowAdd()}});
  ok(`현판·제자 3 → 인원 ${r2.pop} · 인원표 줄 · 정파 힘 ${r2.pow} (+${r2.add})`,r2.pop===4&&r2.row&&r2.title&&r2.add>0);
  // 3) 제자 단계가 오르고 강호 공인을 받으면 몫이 커진다
  const r3=await p.evaluate(()=>{const a0=ownStr();for(const d of estDis())d.lv=7;const a1=ownStr();P.own.recog=1;const a2=ownStr();popSync();return{a0,a1,a2,add:ownPowAdd()}});
  ok(`몫 ${r3.a0} → 일류 제자 ${r3.a1} → 공인 ${r3.a2} · 정파 힘 +${r3.add}`,r3.a1>r3.a0&&Math.abs(r3.a2-r3.a1*1.5)<1e-6&&r3.add>0);
  // 4) 정세 창 세력의 힘 줄에 '청운문 +n'
  const r4=await p.evaluate(()=>{const h=pStory();return{has:new RegExp('정파 <b[^>]*>\\d+</b>[^]*?청운문 \\+').test(h),pc:h.includes('내 문파')}});
  ok(`정세 창: 정파 줄에 청운문 몫 ${r4.has} · 인원표 ${r4.pc}`,r4.has&&r4.pc);
  // 5) 월봉이 모자라 제자가 떠나면 해가 바뀔 때 다시 셈한다
  const r5=await p.evaluate(()=>{const p0=ownPop(),s0=ownStr();P.silver=0;runHooks('newYear');const s1=ownStr(),b=facStrength('정',true),exp=Math.round(clamp(STORY.INIT.pow['정']*facStrength('정')/b*10)/10,0,100)/1;return{p0,p1:ownPop(),s0,s1,synced:Math.abs(G.W.pow['정']-clamp(Math.round(STORY.INIT.pow['정']*facStrength('정')/b*10)/10,0,100))<1e-9}});
  ok(`제자가 떠남: 인원 ${r5.p0} → ${r5.p1} · 몫 ${r5.s0} → ${r5.s1} · 다시 셈 ${r5.synced}`,r5.p1===r5.p0-1&&r5.s1<r5.s0&&r5.synced);
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close();
})();
