// 장원을 사면 배우자가 장원으로 거처를 옮긴다 (동훈님 2026-11-30 "장원을 사면 아내는 장원으로 이동하게 되는걸로 하자")
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const p=await b.newPage({viewport:{width:420,height:820}});
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
  p.on('dialog',d=>d.type()==='prompt'?d.accept('청운문'):d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  // 1) 개봉에 집, 혼례 → 아내는 개봉 집 앞
  const r1=await p.evaluate(()=>{paused=true;enterRegion('gaebong',20,30);P.age=24;lastYear=24;P.silver=30000;P.fame=200;P.mats.목재=20;P.mats.광석=10;act('lot:0');act('build');
    window.prompt=()=>'연화';openPanel('npc',{id:'mae'});act('marry');closePanels();const c=cpEnsure();return{sp:!!P.spouse,c:!!c,here:cpHere('gaebong')}});
  ok(`혼례·집: 아내가 개봉에 ${r1.c}`,r1.sp&&r1.c&&r1.here);
  // 2) 개파하고 장원을 사면 거처를 옮긴다: 개봉에는 없고 장원 본채 앞에서 기다린다
  const r2=await p.evaluate(()=>{P.sect=null;P.realm=3;act('fask:nang');act('fgo:nang');const t=estTowns().find(id=>provOf(id)==='henan');act(`ebuy:${t}:small`);runHooks('tick',.1);
    const msg=P.spouse.est,inG=!!cpEnsure();enterRegion(estId(t),20.5,24);const c=cpEnsure(),S=estSize(),m=S.builds.find(q=>q.k==='main');
    return{msg,inG,c:!!c,walk:c&&walkAt(c.x,c.y),nearMain:c&&c.y>m.y+m.h&&c.y<m.y+m.h+2.5&&c.x>=m.x&&c.x<=m.x+m.w,card:document.body.innerHTML.length>0,fam:pAlly().includes('장원에서 기다린다')}});
  ok(`장원 구매 → 거처 옮김 ${r2.msg} · 개봉엔 없음 · 장원 본채 앞 ${r2.nearMain} · 인물창 '장원에서 기다린다'`,r2.msg===1&&!r2.inG&&r2.c&&r2.walk&&r2.nearMain&&r2.fam);
  // 3) 장원에서도 부부 교감·함께 밤(집이나 장원)이 된다
  const r3=await p.evaluate(()=>{const h=cpCard();const b0=P.spouse.bond;cpScene('hug');const d=P.spouse.bond-b0;cpEnd(true);return{night:!h.includes('집이나 장원이 있어야'),d}});
  ok(`장원에서 안기 정 +${r3.d} · 함께 밤 가능 ${r3.night}`,r3.d>0&&r3.night);
  // 4) 장원을 떠나면 배웅, 오래 있다 돌아오면 맞이
  const r4=await p.evaluate(()=>{const t=estOf().town;enterRegion(t,ESTATE.gate[0],ESTATE.gate[1]+1.6);const out=P.spouse.out;P.age+=1;enterRegion(estId(t),20.5,24);return{out:out!=null,greet:CP_GREET>0}});
  ok(`장원을 나서면 떠남 기록 ${r4.out} · 돌아오면 맞이 ${r4.greet}`,r4.out&&r4.greet);
  // 5) 넓은 본채 앞 왼쪽에 선 배우자가 본채 지붕에 묻히지 않는다 (동훈님 2026-11-30 "케릭터가 건물앞에 있지만 묻혀"): 본채보다 나중에 그린다
  const r5=await p.evaluate(()=>{const e=estOf();e.size='mid';delete e.lay;estBuild();enterRegion(estId(e.town),20.5,24);const S=estSize(),m=S.builds.find(q=>q.k==='main'),c=cpEnsure();
    c.x=m.x+1.3;c.y=m.y+m.h+.9;c.mode='home';P.x=m.x+3;P.y=m.y+m.h+4;const ord=[],db=drawBuild,cd=cpDraw;
    drawBuild=function(b,a){if(b.x===m.x&&b.y===m.y)ord.push('main');return db.apply(this,arguments)};cpDraw=function(q){ord.push('wife');return cd.apply(this,arguments)};draw();drawBuild=db;cpDraw=cd;return{ord:ord.join(','),dep:c.x+c.y<m.x+m.w+m.y+m.h-1}});
  ok(`본채 앞 왼쪽 배우자는 본채 다음에 그림 (${r5.ord})`,r5.dep&&r5.ord==='main,wife');
  // 6) 장원에서도 배우자에게 '가족'으로 말을 건다: 가까이 서면 나오는 단추, 배우자를 눌러도 가족 창 (동훈님 2026-11-30 "배우자 케릭터랑 인터렉션이 안되")
  const r6=await p.evaluate(()=>{closePanels();const c=cpEnsure();P.x=c.x+.8;P.y=c.y+.3;const t=nearestThing();useNearest();const o1=panel==='npc'&&panelArg&&panelArg.id==='couple';closePanels();
    const s=toScreen(c.x,c.y),r=C.getBoundingClientRect(),h=pickAt({clientX:r.left+s.x*S,clientY:r.top+(s.y-30)*S});return{sp:!!(t&&t.spouse),o1,pk:h.kind}});
  ok(`장원 배우자 가까이: 단추 ${r6.sp} · 가족 창 ${r6.o1} · 눌러 고르기 ${r6.pk}`,r6.sp&&r6.o1&&r6.pk==='sp');
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close();
})();
