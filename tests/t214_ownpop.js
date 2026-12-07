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
    const T=estTowns();window.TT=T.find(id=>REGIONS[id].city==='town')||T[0];act(`ebuy:${TT}:small`);wld();popSync();window.POW0=G.W.pow[P.own.fac];
    return{fac:P.own.fac,pop:ownPop(),str:ownStr(),card:popCard().includes('내 문파')}});
  ok(`현판 전: 인원 ${r1.pop} · 몫 ${r1.str} · 인원표에 없음`,r1.fac==='정'&&r1.pop===0&&r1.str===0&&!r1.card);
  // 2) 현판 + 제자 셋 → 인원표에 '청운문' 줄, 세력 힘이 오른다
  const r2=await p.evaluate(()=>{enterRegion(estId(TT),20.5,36.2);act('ehyeon');estApps(4);for(let i=0;i<3;i++)act('erecruit:0');const h=popCard();
    return{pop:ownPop(),row:/청운문[\s\S]*내 문파[\s\S]*>9<\/b>/.test(h),title:h.includes('상위 12 + 내 문파'),pow:G.W.pow['정'],add:ownPowAdd()}});
  const P0OUT=await p.evaluate(()=>P.own.out===ESTATE.outer.start);
  ok(`현판·제자 3 + 외문 5 → 인원 ${r2.pop} · 인원표 줄 · 정파 힘 ${r2.pow} (+${r2.add})`,r2.pop===9&&P0OUT&&r2.row&&r2.title&&r2.add>0);
  // 3) 제자 단계가 오르고 강호 공인을 받으면 몫이 커진다
  const r3=await p.evaluate(()=>{const a0=ownStr();for(const d of estDis())d.lv=7;const a1=ownStr();P.own.recog=1;const a2=ownStr();popSync();return{a0,a1,a2,rk:ESTATE.pow.recog,add:ownPowAdd()}});
  ok(`몫 ${r3.a0} → 일류 제자 ${r3.a1} → 공인 ${r3.a2} · 정파 힘 +${r3.add}`,r3.a1>r3.a0&&Math.abs(r3.a2-r3.a1*r3.rk)<1e-6&&r3.add>0);
  // 4) 정세 창 세력의 힘 줄에 '청운문 +n'
  const r4=await p.evaluate(()=>{const h=pStory();return{has:new RegExp('정파 <b[^>]*>\\d+</b>[^]*?청운문 \\+').test(h),pc:h.includes('내 문파')}});
  ok(`정세 창: 정파 줄에 청운문 몫 ${r4.has} · 인원표 ${r4.pc}`,r4.has&&r4.pc);
  // 5) 월봉이 모자라 제자가 떠나면 해가 바뀔 때 다시 셈한다
  const r5=await p.evaluate(()=>{const p0=ownPop(),s0=ownStr(),og=ownGrow;ownGrow=()=>0;P.silver=0;runHooks('newYear');ownGrow=og;const s1=ownStr(),b=facStrength('정',true),exp=Math.round(clamp(STORY.INIT.pow['정']*facStrength('정')/b*10)/10,0,100)/1;return{p0,p1:ownPop(),s0,s1,synced:Math.abs(G.W.pow['정']-clamp(Math.round(STORY.INIT.pow['정']*facStrength('정')/b*10)/10,0,100))<1e-9}});
  ok(`제자가 떠남: 인원 ${r5.p0} → ${r5.p1} · 몫 ${r5.s0} → ${r5.s1} · 다시 셈 ${r5.synced}`,r5.p1===r5.p0-1&&r5.s1<r5.s0&&r5.synced);
  // 6) 외문 제자 (동훈님 2026-12-01 "다른 문파들에 비해 세력이 너무 밀리잖아"): 해마다 늘고 장원 크기별 상한(작은 60)에서 멈춘다
  const r6=await p.evaluate(()=>{P.silver=1e6;const o0=P.own.out;runHooks('newYear');const o1=P.own.out;for(let i=0;i<40;i++)runHooks('newYear');return{o0,o1,pop:ownPop(),cap:ownCap()}});
  ok(`외문 제자 ${r6.o0} → 한 해 ${r6.o1} → 상한 인원 ${r6.pop}/${r6.cap}`,r6.o1>r6.o0&&r6.pop===60&&r6.cap===60);
  // 7) 큰 장원을 다 키우면 인원 300, 세력 힘 몫이 대문파 하나쯤 (다른 문파 힘 = 인원×(1+자질))
  const r7=await p.evaluate(()=>{const e=estOf();e.size='big';delete e.lay;estBuild();for(let i=0;i<40;i++)runHooks('newYear');const big=Object.values(SECTS).filter(s=>s.tier==='big'&&alFac(s.al)==='정').map(s=>popBase(s)*(1+sectQ(s)));
    return{pop:ownPop(),str:Math.round(ownStr()),bmin:Math.round(Math.min(...big)),bmax:Math.round(Math.max(...big))}});
  ok(`큰 장원: 인원 ${r7.pop} · 몫 ${r7.str} (정파 대문파 처음 힘 ${r7.bmin}~${r7.bmax}, 개파 무공 없음)`,r7.pop===300&&r7.str>r7.bmin*.5&&r7.str<r7.bmax*2);
  // 8) 습격을 내버려 두고 떠나면 외문 제자가 흩어진다
  const r8=await p.evaluate(()=>{const o0=P.own.out;P.own.raidOn=2;enterRegion(estId(TT),20.5,36.2);enterRegion(TT,ESTATE.gate[0],ESTATE.gate[1]+1.6);return{o0,o1:P.own.out}});
  ok(`습격 두고 떠남: 외문 ${r8.o0} → ${r8.o1}`,r8.o1<r8.o0);
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close();
})();
