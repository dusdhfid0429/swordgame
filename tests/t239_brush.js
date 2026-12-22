// 붓 질감 이펙트 (r_brush.js, 2026-12-22): 색은 심법에서 오고, ?fx=old면 예전 그림, 담·목책·깃발 그림도 확인
const {chromium}=require(process.env.PWPATH||'playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const boot=async q=>{const p=await b.newPage({viewport:{width:600,height:700}});p.on('pageerror',e=>errs.push('PE '+e.message));await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?noacad'+q);
    await p.waitForFunction(()=>typeof loadRegion==='function');await p.click('[data-s="new"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);return p};
  // 이펙트 하나를 빈 캔버스에 그려 평균 색을 잰다
  const draw=()=>{const L=[{t:'arc',wc:'검',ang:.3,spread:2.6,r:1.5,w:4},{t:'arc',wc:'도',ang:.3,spread:2.6,r:1.5,w:5},{t:'thrust',mo:'thrust',ang:.2,r:2,w:4},{t:'thrust',mo:'punch',ang:.2,r:1.5,w:4},{t:'thrust',mo:'gust',ang:.2,r:2,w:4},{t:'spin',r:2,w:4},{t:'ring2',r:1.8},{t:'star',s:1.2},{t:'bolt',s:.6},{t:'vortex',r:1.6,w:3},{t:'line',w:5,ex:P.x+2,ey:P.y}];
    const og=ctx,out={};for(const col of['60,140,255','255,90,30','30,10,36'])for(const f of L){const c=document.createElement('canvas');c.width=c.height=300;const g=c.getContext('2d'),q=toScreen(P.x,P.y);g.translate(150-q.x,190-q.y);ctx=g;HI=isDark(col)?HI_DARK:WH;
      try{drawGlow2({...f,x:P.x,y:P.y,col,life:.66,max:1})}finally{ctx=og;HI=WH}const d=g.getImageData(0,0,300,300).data;let n=0,r=0,bl=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>40){n++;r+=d[i];bl+=d[i+2]}out[f.t+(f.wc||f.mo||'')+'|'+col]=[n,r/n|0,bl/n|0]}return{out,on:brushOk(),tex:BRT.size}};
  const p=await boot('');await p.waitForFunction(()=>pOk('brush')&&pOk('walls'));const r=await p.evaluate(draw),E=Object.entries(r.out);
  ok('붓 질감이 켜져 있다',r.on&&r.tex>5&&r.tex<=48);
  ok('모든 이펙트가 그려진다 '+E.filter(e=>e[1][0]<60).map(e=>e[0]),E.every(e=>e[1][0]>=60));
  ok('푸른 심법은 푸르게, 붉은 심법은 붉게',E.every(([k,v])=>k.endsWith('60,140,255')?v[2]>v[1]:k.endsWith('255,90,30')?v[1]>v[2]:true));
  ok('마기는 어둡다',E.filter(e=>e[0].endsWith('30,10,36')).every(e=>e[1][1]<120));
  const w=await p.evaluate(()=>{const n={wall:0};const s=wallStrip;wallStrip=function(...a){n.wall++;return s.apply(this,a)};loadRegion('hq_sama');ctx.save();let c=0;for(let y=0;y<NH;y++)for(let x=0;x<N;x++)if(objs[y][x]==='jwall'){if(paintFenceTry('jwall',x,y))c++}ctx.restore();wallStrip=s;return{c,strips:n.wall,flag:paintFlagTry({accent:'#a02040',trim:'#fff'},0)}});
  ok(`세가 담장은 그림 띠로 그린다 (${w.c}칸)`,w.c>20&&w.strips>=w.c*2&&w.flag===true);
  const o=await boot('&fx=old'),q=await o.evaluate(draw);ok('?fx=old면 예전 선 그림',!q.on&&q.tex===0);
  ok('오류 없음 '+errs.join(' | ').slice(0,300),!errs.length);console.log(errs.length?'ERRORS':'no console errors');await b.close()})();
