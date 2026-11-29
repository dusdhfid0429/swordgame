// 문파 창설 5마디 끝 (동훈님 2026-11-29): 장원 증축(공사 한 해), 제자 파견(은자·명성·경험, 다치면 빈손), 멸문 폐허 인수(복구 재료 → 현판, 비급 한 권)
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const p=await b.newPage({viewport:{width:420,height:820}});
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  p.on('dialog',d=>d.type()==='prompt'?d.accept('청운문'):d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  // 1) 작은 장원 → 증축 값을 치르면 공사 중, 해가 바뀌면 장원(mid)이 되고 맵도 바뀐다
  const r1=await p.evaluate(()=>{paused=true;loadRegion('pv_henan');P.sect=null;P.realm=3;P.fame=200;P.silver=30000;act('fask:nang');act('fgo:nang');
    const T=estTowns();window.TT=T.find(id=>REGIONS[id].city==='town')||T[0];act(`ebuy:${TT}:small`);enterRegion(estId(TT),20.5,36.2);act('ehyeon');
    const s0=P.silver,h0=estStewardDlg().includes('eup');act('eup');const busy=estOf().build&&estOf().build.to,paid=s0-P.silver,h1=estStewardDlg().includes('공사 중');
    runHooks('newYear');return{h0,busy,paid,h1,size:estOf().size,build:!!estOf().build,reg:REG,halls:(REGION().halls||[]).map(h=>h.n).join('·'),cap:estSize().cap}});
  ok(`증축 은자 ${r1.paid} → 공사 '${r1.busy}' → 해가 바뀌어 ${r1.size} · 전각 ${r1.halls} · 정원 ${r1.cap}`,r1.h0&&r1.busy==='mid'&&r1.paid===2500&&r1.h1&&r1.size==='mid'&&!r1.build&&r1.reg.startsWith('est_')&&/동숙소/.test(r1.halls)&&r1.cap===12);
  // 2) 파견: 장원에서 사라졌다가 석 달 뒤 은자·명성·경험을 들고 돌아온다
  const r2=await p.evaluate(()=>{estApps(2);act('erecruit:0');act('erecruit:0');const D=estDis(),d=D[0];d.lv=3;
    act('esend:'+d.id);const gone=!allies.some(a=>a.did===d.id),html=estStewardDlg().includes('파견 중');
    const s0=P.silver,f0=P.fame,x0=d.xp;Math.random=()=>.99;P.age+=ESTATE.send.t+.01;estBack();
    return{gone,html,away:d.away,silver:P.silver-s0,fame:P.fame-f0,xp:d.xp-x0,back:allies.some(a=>a.did===d.id)}});
  ok(`파견 → 장원에서 빠짐 ${r2.gone} → 돌아와 은자 +${r2.silver} 명성 +${r2.fame} 경험 +${r2.xp}`,r2.gone&&r2.html&&r2.away==null&&r2.silver===90&&r2.fame===3&&r2.xp===3&&r2.back);
  // 3) 다치면 빈손
  const r3=await p.evaluate(()=>{const d=estDis()[1];act('esend:'+d.id);const s0=P.silver;Math.random=()=>0;P.age+=1;estBack();return{silver:P.silver-s0,away:d.away}});
  ok(`파견 중 다침 → 빈손 ${r3.silver}`,r3.silver===0&&r3.away==null);
  // 4) 멸문한 문파의 옛터: 토지 관리인이 판다 → 폐허 맵 → 복구 전엔 현판 불가 → 재료로 고치면 비급 한 권
  const r4=await p.evaluate(()=>{P.own.est=null;P.own.named=0;P.own.dis=[];allies=allies.filter(a=>!a.did);
    let t=null,sid=null;for(const id of estTowns()){const k=provOf(id),pv=k&&PROV[k];const c=pv&&pv.sects.find(s=>SECTS[s]&&s!=='cheonma');if(c){t=id;sid=c;break}}
    popInit();G.pop[sid]=0;const html=estateDlg({estate:t});const s0=P.silver;act(`eruin:${t}:${sid}`);const paid=s0-P.silver;enterRegion(estId(t),20.5,36.2);const R=REGION();
    const dlg0=estStewardDlg(),h0=estHyeon();P.mats.목재=0;const cant=/필요/.test(estRuinHtml());P.mats.목재=30;P.mats.광석=10;const bag0=P.bag.length;act('efix');
    const it=P.bag[P.bag.length-1];return{sid,row:html.includes('eruin:'),paid,name:R.name,ruinForm:R.estKey.endsWith(':ruin'),dlg0:/무너진/.test(dlg0)&&!dlg0.includes('ehyeon'),h0,cant,
      fixed:estOf().fixed,key:REGION().estKey,book:P.bag.length===bag0+1&&it.slot==='book'&&SECTS[sid].arts.some(a=>a.id===it.art&&!a.hi),mats:P.mats.광석,hy:estStewardDlg().includes('ehyeon')}});
  ok(`${r4.sid} 옛터 매물 ${r4.row} · 은자 ${r4.paid} · '${r4.name}' · 복구 전 현판 불가 · 고치면 비급 ${r4.book} · 현판 가능 ${r4.hy}`,r4.row&&r4.paid===800&&/옛터/.test(r4.name)&&r4.ruinForm&&r4.dlg0&&!r4.h0&&r4.cant&&r4.fixed===1&&!r4.key.endsWith(':ruin')&&r4.book&&r4.mats===0&&r4.hy);
  // 5) 저장·불러오기 뒤에도 파견·공사 기록이 남는다
  const r5=await p.evaluate(()=>{act('ehyeon');estApps(1);act('erecruit:0');const d=estDis()[0];act('esend:'+d.id);saveGame(true);const s=loadSlot(SLOT);return{away:s.P.own.dis[0].away>0,fixed:s.P.own.est.fixed}});
  ok(`저장: 파견 ${r5.away} · 복구 ${r5.fixed}`,r5.away&&r5.fixed===1);
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close();
})();
