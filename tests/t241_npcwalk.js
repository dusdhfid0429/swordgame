// NPC 걸음 (2026-12-23 동훈님): 주인공 걸음 8장에 NPC 외형, 발은 시간이 아니라 옮겨 간 거리로 넘어간다
const {chromium}=require(process.env.PWPATH||'playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:500,height:600}});p.on('pageerror',e=>errs.push('PE '+e.message));await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?noacad');
  await p.waitForFunction(()=>typeof loadRegion==='function');await p.click('[data-s="new"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing&&sheetOk('npc'));
  const r=await p.evaluate(()=>{const s=SHEETS.npc,out={};let last=-1;const nf=npcFrameImg;npcFrameImg=function(c,fi){last=fi;return nf(c,fi)};const t0=time;
    // v칸/초로 sec초 걷는 동안 넘어간 장 수와 쓴 장
    const go=(v,sec,sp,extra)=>{const e=mkMob('산적',10,10);Object.assign(e,{moving:true,bob:0,sp:sp??v},extra||{});let n=0,pr=-1;const used=new Set(),cl=s.clips[npcArch(PAL[e.d.pal])+'_run'].f;
      for(let t=0;t<sec;t+=1/30){time+=1/30;e.x+=v/30;ctx.save();drawFighter(e,false);ctx.restore();const i=cl.indexOf(last);if(t>1){if(i!==pr&&pr>=0)n++;used.add(i)}pr=i}return{n,perTile:+(n/(v*(sec-1))).toFixed(2),used:[...used].sort()}};
    out.clips=['warrior','short','monk','elder','woman'].map(a=>s.clips[a+'_run'].f.length);
    out.chase=go(1.9,4);out.wander=go(.8,6,1.8);out.fast=go(2.8,4);out.stuck=go(0,2,1.9);
    // 짐승 다리도 거리로
    const w=mkMob('늑대',10,10);w.moving=true;const a0=wkDist(w);w.x+=.5;drawBeast(w);out.beast=wkDist(w)-a0;w.x+=5;out.jump=wkDist(w)-a0;
    const base={x:3,y:3};wkDist({wk:base,x:3,y:3});out.fresh=wkDist({wk:base,x:3.4,y:3});
    npcFrameImg=nf;time=t0;return out});
  ok('다섯 생김새 모두 걸음 8장 '+r.clips,r.clips.every(n=>n===8));
  ok(`쫓을 때와 빨리 달릴 때 한 칸에 넘기는 장 수가 같다 ${r.chase.perTile}·${r.fast.perTile}`,Math.abs(r.chase.perTile-r.fast.perTile)<.5&&r.chase.perTile>4.8&&r.chase.perTile<6);
  ok(`어슬렁거릴 때는 느린 만큼 발도 느리다 (초당 ${(r.wander.n/5).toFixed(1)}장)`,r.wander.n/5<5&&r.wander.n>10);
  ok('천천히 걸을 때는 내달리는 장을 쓰지 않는다 '+r.wander.used,r.wander.used.every(i=>i<5));ok('달릴 때는 8장을 다 쓴다',r.chase.used.length===8);
  ok('제자리에 막히면 발이 구르지 않는다',r.stuck.n===0);
  ok('짐승도 거리로, 순간이동은 세지 않는다',Math.abs(r.beast-.5)<1e-6&&Math.abs(r.jump-.5)<1e-6);ok('그릴 때마다 새로 만드는 개체도 이어진다',Math.abs(r.fresh-.4)<1e-6);
  ok('오류 없음 '+errs.join(' | ').slice(0,300),!errs.length);console.log(errs.length?'ERRORS':'no console errors');await b.close()})();
