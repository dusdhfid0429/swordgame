// 맨손 걷기·달리기·공격 (동훈님 그림 2026-12-30, assets/hand): 움직이기 시작하면 걷고, 이어 가면 달린다. 질주·싸움·쫓기는 바로 달린다. 남녀 두 벌, 다른 병기는 예전 장
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="cls:권"]');await p.click('[data-s="start"]');
  await p.waitForFunction(()=>playing&&sheetOk('hand')&&sheetOk('legacy'));
  const r=await p.evaluate(()=>{playing=false;mobs=[];P.sex='m';P.target=null;P.run=false;P.satk=0;P.sj=0;P.bA=null;P.dA=0;P.medit=false;P.ride=null;P.runT=.14;const bare=[P.cur,P.eq.weapon];window.useBare=()=>{P.cur=bare[0];P.eq.weapon=bare[1];recalc()};
    const C=SHEETS.hand.clips,F=SHEETS.hand.frames,of=()=>{const f=heroFrame();return f[4]==='hand'?(P.runT<=0?(P.sj>0?'도약':'서기'):C.walk.f.includes(f[0])?'걷기':'달리기'):'옛 장'},o={};
    o.n=[C.walk.f.length,C.run.f.length];o.feet=[...C.walk.f,...C.run.f].map(i=>F[i]).every(f=>Math.abs(f.o[1]+f.r[3]-Math.round(f.s[1]*f.pv[1]))<=14)&&!!SHEETS.hand.srcF;
    P.runPh=.1;o.start=of();P.run=true;o.dash=of();P.run=false;const e=mkMob('산적',P.x+3,P.y);e.aggro=true;mobs=[e];o.fight=of();mobs=[];
    const seen=new Set();for(let t=0;t<3;t+=.02){P.runPh=t;seen.add(heroFrame()[0])}o.seen=seen.size;P.runPh=2;o.long=of();
    P.runPh=ANIM.walk.sec-1e-6;const a=heroFrame()[0]-C.walk.f[0];P.runPh=ANIM.walk.sec;const z=heroFrame()[0]-C.run.f[0];o.jump=(z-a+8)%8;
    P.runT=0;o.atk={};for(const[k,f]of[['flat',{n:'권'}],['vert',null],['diag',{n:'권'}],['ult',null],['palm',null]]){heroAtk(k,f);const n=P.ssh,c=Object.keys(SHEETS[n].clips).find(q=>SHEETS[n].clips[q].f===P.sset);const hit=P.sset[atkIdx(.7,P.sset.length)];o.atk[k]=n+':'+c+':'+P.sset.length+':'+(P.sset.indexOf(hit)>0);draw()}
    heroAtk('diag',{n:'선풍각'});o.spin=P.sset===C.round.f;P.satk=0;P.runT=.14;P.runPh=.1;
    P.sect=Object.keys(SECTS)[0];const g=heroGarb();o.garb=!!(g&&g.sh.hand);draw();P.sect=null;
    P.runT=0;o.idle=of();P.sj=.3;P.sjMax=.6;P.sjSt=1;o.leap=of();P.sj=0;P.runT=.14;draw();
    const id=Object.keys(ARTS).find(k=>ARTS[k].cls==='창');P.arts[id]={p:0,f:[true,false,false]};P.cur=id;P.eq.weapon=mkWeapon('창',1,0);recalc();o.spear=of();return o});
  ok(`장 ${r.n.join('+')}, 발이 모두 바닥선에 닿는다 ${r.feet}`,r.n[0]===8&&r.n[1]===8&&r.feet);
  ok(`출발 ${r.start} · 계속 ${r.long} · 질주 ${r.dash} · 싸움 ${r.fight}`,r.start==='걷기'&&r.long==='달리기'&&r.dash==='달리기'&&r.fight==='달리기');
  ok(`16장이 다 나온다 (${r.seen}), 걷기→달리기에서 발 순서가 이어진다 (${r.jump})`,r.seen===16&&r.jump<=1);
  ok(`공격 ${JSON.stringify(r.atk)} · 발차기 휩쓸기=돌려차기 ${r.spin}`,r.atk.flat==='hand:jab:6:true'&&r.atk.vert==='hand:kick:6:true'&&r.atk.diag==='hand:combo:6:true'&&r.atk.ult==='hand:round:6:true'&&r.atk.palm.startsWith('actfx:palm')&&r.spin);
  ok(`문파 옷 색 ${r.garb} · 서기 ${r.idle} · 경공 ${r.leap} · 창 ${r.spear}`,r.garb&&r.idle==='서기'&&r.leap==='도약'&&r.spear==='옛 장');
  await p.evaluate(()=>{P.sex='f';useBare();P.runT=.14;P.runPh=.1;draw()});await p.waitForFunction(()=>{heroSexSync();return SHEETS.hand.sex==='f'});
  const f=await p.evaluate(()=>{P.sect=Object.keys(SECTS)[0];const g=heroGarb();const r={img:SHEETS.hand.img===SHEETS.hand.imgF,garb:!!(g&&g.sh.hand),fr:heroFrame()[4]};draw();
    // 앞에 나온 다리의 밝기: 반 바퀴마다 가까운(밝은) 다리와 먼(어두운) 다리가 바뀌어야 한다
    const S=SHEETS.hand,front=i=>{const[x,y,w,h]=S.frames[i].r,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(S.imgF,x,y,w,h,0,0,w,h);const d=g.getImageData(0,0,w,h).data,q=[];
      for(let Y=h*.62|0;Y<h*.9;Y++)for(let X=0;X<w;X++){const k=(Y*w+X)*4,l=(d[k]+d[k+1]+d[k+2])/3;if(d[k+3]>200&&l>110&&Math.max(d[k],d[k+1],d[k+2])-Math.min(d[k],d[k+1],d[k+2])<40)q.push([X,l])}
      q.sort((a,b)=>b[0]-a[0]);const n=q.length*.35|0;return Math.round(q.slice(0,n).reduce((a,b)=>a+b[1],0)/n)};
    r.legs=['walk','run'].map(k=>[front(S.clips[k].f[0]),front(S.clips[k].f[4])]);return r});
  ok(`여자 걷기·달리기도 두 발이 번갈아 나온다 ${JSON.stringify(f.legs)}`,f.legs.every(([a,b])=>a-b>25));
  ok(`여자 주인공도 새 그림 ${f.fr} · 여자 시트 ${f.img} · 옷 색 ${f.garb}`,f.fr==='hand'&&f.img&&f.garb);
  ok('오류 없음 '+errs.slice(0,3).join(' | '),errs.length===0);
  await b.close();
})();
