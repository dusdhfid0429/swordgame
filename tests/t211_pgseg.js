// v296 (사용자 2026-11-30): 강호의 사건·천하대전이 다가와도 폐관을 막지 않는다. 사건 나이까지만 하고 잠시 출관, 쌓은 해는 남아 이어 간다.
// 이미 열린 사건만 먼저 정하게 한다 (폐관 중 저절로 흘러가 선택을 잃지 않게)
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const p=await c.newPage();
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});p.on('dialog',d=>d.accept());
  let fail=0;const ok=(name,v)=>{if(!v)fail++;console.log((v?'PASS ':'FAIL ')+name)};
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForTimeout(1500);
  await p.evaluate(()=>localStorage.clear());await p.tap('[data-s="new"]');await p.tap('[data-s="side:정"]');await p.tap('[data-s="cls:검"]');await p.tap('[data-s="start"]');await p.waitForTimeout(500);
  await p.evaluate(()=>{mobs=[];P.qiN=50;P.qiAcc=50*SIDES[P.side].gain;recalc();for(const k of['str','end','agi','qi'])P.st[k]+=3;P.arts.base.p=60;P.arts[Object.keys(ARTS)[0]]={p:30,f:[true,false,false]};P.vit=999;wallCheck();
    const m=REGIONS.pv_shaanxi.marks.find(q=>q.n==='화산');P.reg=m.gate;loadRegion(m.gate);P.x=20.5;P.y=7.5;mobs=[];hwFill();
    P.quests=[];P.story=null;P.age=SEV[0].age-.2;lastYear=Math.floor(P.age);openTrain()});
  await p.waitForTimeout(300);
  // 1. 사건이 두 달여 앞이어도 폐관할 수 있고, 줄에 '잠시 출관'이 보인다
  const r1=await p.evaluate(()=>({row:pgRow(),wall:atWall(),why:pgWhy(),seg:pgSeg(),yrs:pgYears(),txt:pgRow(),btn:!!TRN.querySelector('[data-tr="pg"]:not([disabled])')}));
  ok(`사건 ${r1.seg.at}세 앞에서도 폐관 가능: 벽 ${r1.wall}, 막힘 '${r1.why}', 이번 ${r1.seg.y.toFixed(2)}/${r1.yrs}년, 단추 ${r1.btn}`,r1.wall&&r1.why===''&&r1.btn&&r1.seg.why==='ev'&&Math.abs(r1.seg.y-.2)<1e-2&&r1.txt.includes('잠시 출관'));
  // 2. 폐관을 마치면 사건 나이에서 출관, 경지는 그대로, 쌓은 해 남음, 사건이 열린다 (흘러가지 않음)
  const r2=await p.evaluate(async()=>{const R=Math.random,r0=realmIdx();Math.random=()=>0;pgFinish();Math.random=R;await new Promise(f=>setTimeout(f,300));
    const s=PS();return{ev0:SEV[0].id,r0,r:realmIdx(),acc:pgAccY(),age:realAge(),open:s.open,pick:s.pick[SEV[0].id],why:pgWhy()}});
  ok(`잠시 출관: 나이 ${r2.age.toFixed(3)}, 경지 ${r2.r0}→${r2.r}, 쌓은 해 ${r2.acc}, 열린 사건 ${r2.open}, 저절로 고름 ${r2.pick}, 지금 막힘 '${r2.why}'`,
    r2.r===r2.r0&&Math.abs(r2.acc-.2)<1e-3&&r2.open===r2.ev0&&r2.pick==null&&r2.why.includes('사건을 정하라'));
  // 3. 사건을 고르면 남은 해만큼 이어 가서 벽을 깬다
  const r3=await p.evaluate(()=>{const e=SEV[0];pickChoice(e,e.ch.length-1);const left=pgLeft(),why=pgWhy(),r0=realmIdx(),a0=realAge(),R=Math.random;Math.random=()=>0;pgFinish();Math.random=R;
    return{left,why,r0,r:realmIdx(),dy:realAge()-a0,acc:P.pgAcc}});
  ok(`이어 가기: 남은 ${r3.left}년, 막힘 '${r3.why}', 흐른 해 ${r3.dy.toFixed(3)}, 경지 ${r3.r0}→${r3.r}, 쌓은 해 지움 ${r3.acc==null}`,r3.why===''&&Math.abs(r3.left-.3)<1e-3&&Math.abs(r3.dy-.3)<1e-3&&r3.r===r3.r0+1&&r3.acc==null);
  // 4. 천하대전 중에도 막지 않는다: 다음 결전의 해(새해)까지만
  const r4=await p.evaluate(()=>{P.realm=0;P.pgAcc=null;P.age=26.8;wallCheck();hwFill();G.war={life:P.lifeNo,plan:warPlan(),round:1,rounds:[],cur:{}};const why=pgWhy(),g=pgSeg();G.war=null;return{why,g}});
  ok(`천하대전 중: 막힘 '${r4.why}', 이번 ${r4.g.y.toFixed(2)}년 (${r4.g.why})`,!r4.why.includes('천하대전')&&r4.why===''&&r4.g.why==='war'&&Math.abs(r4.g.y-.2)<1e-6);
  ok('오류 없음 '+errs.join(' | '),!errs.length);
  await b.close();process.exit(fail?1:0)})();
