// v296 (사용자 2026-11-30): 벽 깨기와 폐관을 떼어 놓았다. 벽 깨기는 세월이 흐르지 않아 정세 사건 중에도 된다.
// 폐관은 네 갈래(깊은 수련·심마 시련·화두 참구·참오·창안). 깊은 수련과 창안만 세월이 흐르고, 다음 정세 사건 앞까지만 들어간다. 세월 넘기기의 '폐관 수련'은 없앴다.
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const p=await c.newPage();
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});p.on('dialog',d=>d.accept());
  let fail=0;const ok=(name,v)=>{if(!v)fail++;console.log((v?'PASS ':'FAIL ')+name)};
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForTimeout(1500);
  await p.evaluate(()=>localStorage.clear());await p.tap('[data-s="new"]');await p.tap('[data-s="side:정"]');await p.tap('[data-s="cls:검"]');await p.tap('[data-s="start"]');await p.waitForTimeout(500);
  // 화산 정상, 벽 앞, 첫 사건 두 달여 전
  await p.evaluate(()=>{mobs=[];P.qiN=50;P.qiAcc=50*SIDES[P.side].gain;recalc();for(const k of['str','end','agi','qi'])P.st[k]+=3;P.arts.base.p=60;P.arts[Object.keys(ARTS)[0]]={p:30,f:[true,false,false]};wallCheck();
    const m=REGIONS.pv_shaanxi.marks.find(q=>q.n==='화산');P.reg=m.gate;loadRegion(m.gate);P.x=20.5;P.y=7.5;mobs=[];
    P.quests=[];P.story=null;P.age=SEV[0].age-.25;lastYear=Math.floor(P.age);if(P.iny)P.iny.q=[];openTrain()});
  await p.waitForTimeout(300);
  // 1. 수련 창: 벽 깨기 줄(세월 없음, 사건에 안 막힘)과 폐관 줄
  const r1=await p.evaluate(()=>{hwFill(1);renderTrain();const t=TRN.innerText;return{wall:atWall(),pgw:t.includes('폐관 들기'),brk:t.includes('벽 깨기'),why:pgWhy(),yrs:pgYears(),mk:t.includes('무공 창안'),
    ways:Object.keys(MADI.ways).join(',')}});
  ok(`수련 창: 벽 ${r1.wall}, 벽 깨기 줄 ${r1.brk}(막힘 '${r1.why}', 세월 ${r1.yrs}), 폐관 들기 ${r1.pgw}, 창안 줄은 폐관으로 ${!r1.mk} · 세월 넘기기 길 ${r1.ways}`,
    r1.wall&&r1.brk&&r1.why===''&&r1.yrs===0&&r1.pgw&&!r1.mk&&!r1.ways.includes('pg'));
  // 2. 폐관 창: 네 갈래
  await p.evaluate(()=>{startTrain('pgw')});await p.waitForTimeout(200);
  const r2=await p.evaluate(()=>{const t=$('wbody').innerText;return{open:panel==='npc'&&panelArg.id==='pgw',n:['깊은 수련','심마 시련','화두 참구','참오·창안'].filter(s=>t.includes(s)).length}});
  ok(`폐관 창 열림 ${r2.open}, 갈래 ${r2.n}/4`,r2.open&&r2.n===4);
  // 3. 깊은 수련: 다음 사건 앞까지만 (반년은 못 고름), 고르면 그 나이에서 나오고 사건이 열린다
  const r3=await p.evaluate(async()=>{act('pgwv:deep');const L=deepYears(),gap=pgwGap(),txt=$('wbody').innerText,a0=realAge(),q0=baseQi(),e0=P.enl||0;
    act('pgwdeep:'+L[L.length-1]);const res=$('wbody').innerText.includes('깊은 수련');act('pgwno');await new Promise(f=>setTimeout(f,400));const s=PS();
    return{L,gap,txt:txt.includes('그 앞까지만'),dy:realAge()-a0,res,open:s.open,ev0:SEV[0].id,pick:s.pick[SEV[0].id],enl:(P.enl||0)-e0,tw:pgwTimeWhy()}});
  ok(`깊은 수련: 남은 ${r3.gap.toFixed(2)}년, 고를 해 ${r3.L.map(y=>y.toFixed(2))}, 흐른 해 ${r3.dy.toFixed(2)}, 결과 창 ${r3.res}, 깨달음 +${r3.enl.toFixed(2)}, 사건 열림 ${r3.open}(저절로 고름 ${r3.pick}), 이제 막힘 '${r3.tw}'`,
    r3.L.length===1&&Math.abs(r3.L[0]-r3.gap)<.01&&Math.abs(r3.dy-r3.L[0])<.01&&r3.res&&r3.enl>0&&r3.open===r3.ev0&&r3.pick==null&&/사건을 정하라/.test(r3.tw));
  // 4. 벽 깨기는 사건이 열려 있어도 된다
  const r4=await p.evaluate(()=>{closePanels();return{why:pgWhy()}});
  ok(`사건이 열려 있어도 벽 깨기 막힘 없음 '${r4.why}'`,r4.why==='');
  // 5. 화두 참구: 활력을 들여 화두 목표의 30%, 같은 단계에 한 번
  const r5=await p.evaluate(()=>{const e=SEV[0];pickChoice(e,e.ch.length-1);P.vit=9999;pgwOpen('hwa');const h=hwGet(),x=h.l.find(q=>hwOpenX(q))||{};if(!x.id)return{none:1};if(x.g<PGW.hwa.minG)x.g=10;x.c=0;const c0=x.c,v0=P.vit;
    act('pgwhwa:'+x.id);const c1=x.c,v1=P.vit;act('pgwhwa:'+x.id);return{c0,c1,g:x.g,cost:v0-v1,again:x.c===c1,why:hwaWhyX(x)}});
  ok(`화두 참구: ${r5.c0}→${r5.c1}/${r5.g}, 활력 -${r5.cost}, 두 번째는 막힘 ${r5.again} '${r5.why}'`,!r5.none&&r5.c1-r5.c0===Math.ceil(r5.g*.3)&&r5.cost>0&&r5.again);
  // 6. 심마 시련: 그림자와 비무, 이기면 깨달음, 한 해 한 번. 지면 가벼운 주화입마
  const r6=await p.evaluate(async()=>{closePanels();P.inj=0;pgwOpen('shim');const w0=pgwWhy()+'|'+shimWhy()+'|'+P.inj;const e0=P.enl||0,a0=realAge();act('pgwshim');await new Promise(f=>setTimeout(f,200));
    const sh=mobs.find(m=>m.shim),duel=!!G.pgDuel,fil=document.getElementById('game').style.filter;duelEnd(true,sh);
    const after={enl:(P.enl||0)-e0,duel:!!G.duel,mob:mobs.some(m=>m.shim),fil:document.getElementById('game').style.filter,dy:realAge()-a0,again:shimWhy()};
    P.shimY=-1;P.inj=0;act('pgwshim');await new Promise(f=>setTimeout(f,100));duelEnd(false,mobs.find(m=>m.shim));
    return{w0,sh:!!sh,duel,fil,after,inj:P.inj>0,hp:P.hp<P.maxHp}});
  ok(`심마(${r6.w0}): 그림자 ${r6.sh}, 비무 ${r6.duel}, 잿빛 '${r6.fil}' → 이기면 깨달음 +${r6.after.enl}, 끝남 ${!r6.after.duel&&!r6.after.mob&&!r6.after.fil}, 세월 ${r6.after.dy.toFixed(3)}, 다시 '${r6.after.again}' · 지면 주화입마 ${r6.inj}`,
    r6.sh&&r6.duel&&r6.fil.includes('grayscale')&&r6.after.enl>0&&!r6.after.duel&&!r6.after.mob&&!r6.after.fil&&r6.after.dy<.01&&/이미/.test(r6.after.again)&&r6.inj&&r6.hp);
  // 7. 참오·창안: 행낭 무공서 참오 단추, 창안은 다음 일 앞까지로 줄어든다
  const r7=await p.evaluate(()=>{P.inj=0;const id=Object.keys(ARTS).find(k=>!ARTS[k].base&&ARTS[k].forms&&ARTS[k].forms.length>1&&!ARTS[k].gy);const bk=mkBook(id,1);giveItem(bk);pgwOpen('chamo');
    const t=$('wbody').innerHTML,has=t.includes('chdo:'+bk.id+':');act('chdo:'+bk.id+':ms');const gone=!P.bag.includes(bk);
    P.age=SEV[1].age-.3;return{has,gone,y:mkYrs(0),full:mkYears(0)}});
  ok(`참오 단추 ${r7.has} → 참오하면 책 사라짐 ${r7.gone} · 창안 ${r7.full}년 → 다음 사건 앞까지 ${r7.y.toFixed(2)}년`,r7.has&&r7.gone&&Math.abs(r7.y-.3)<.01);
  // 8. 세월 넘기기도 열린 사건이 있으면 먼저 고르게 한다
  const r8=await p.evaluate(()=>{closePanels();P.age=SEV[1].age+.01;runHooks('tick',0);if(P.iny)P.iny.q=[];const s=PS();return{open:s.open,why:mdYears().why}});
  ok(`세월 넘기기: 열린 사건 ${r8.open} → '${r8.why}'`,!!r8.open&&/사건/.test(r8.why));
  // 9. 사용자 신고 2026-12-01: 주화입마 보름 남기고 깊은 수련 1년 → 경맥이 그대로. 세월을 건너뛰면 몸의 시계(경맥·내상·독·버프·대기)도 흐른다
  const r9=await p.evaluate(()=>{const s=PS();if(s.open){const e=SEV.find(q=>q.id===s.open);pickChoice(e,e.ch.length-1)}closePanels();
    const nx=SEV.find(q=>q.age>realAge()+1.3)||SEV[SEV.length-1];P.age=nx.age-1.2;lastYear=Math.floor(P.age);if(P.iny)P.iny.q=[];
    const ms=mdStop;mdStop=()=>P.age+2;   // 다른 마디(수련기 등)에 막히지 않게
    P.inj=DAY_SEC*.5;P.injS=1;P.injK=null;P.poison=20;P.buff.atk=90;P.fcd[0]=30;const tw=pgwTimeWhy(),L=deepYears(),y=L.find(v=>Math.abs(v-1)<.01);
    if(y!=null)deepGo(y);mdStop=ms;const a={tw,y,L:L.map(v=>+v.toFixed(2)),gap:+pgwGap().toFixed(2),inj:P.inj,injS:P.injS,poison:P.poison,buff:P.buff.atk,fcd:P.fcd[0],mul:injMul(),log:logHist.slice(-40).some(l=>/경맥이 아물었/.test(l.t))};
    closePanels();P.inj=DAY_SEC*1.5;P.injS=2;P.injK='fight';passYears(1/24);const b={inj:P.inj,left:Math.ceil(P.inj/DAY_SEC)};passYears(1/12);return{a,b,inj2:P.inj,k:P.injK}});
  ok(`깊은 수련 1년(막힘 '${r9.a.tw}', 해 ${r9.a.y}, 고를 해 ${r9.a.L}, 남은 ${r9.a.gap}) 뒤 경맥 ${r9.a.inj}(배율 ${r9.a.mul}, 알림 ${r9.a.log}) · 독 ${r9.a.poison} · 버프 ${r9.a.buff} · 대기 ${r9.a.fcd} / 한 달 반 내상에 보름 → ${r9.b.left}달 남음, 한 달 더 → ${r9.inj2}`,
    r9.a.y!=null&&r9.a.inj===0&&r9.a.injS===0&&r9.a.mul===1&&r9.a.log&&r9.a.poison===0&&r9.a.buff===0&&r9.a.fcd===0&&r9.b.left===1&&r9.inj2===0&&r9.k===null);
  ok('오류 없음 '+errs.join(' | '),!errs.length);
  await b.close();process.exit(fail?1:0)})();
