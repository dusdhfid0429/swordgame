// 지형 따라 잡는 맵 모양 (g_shape.js, 동훈님 2026-12-27): 모든 바깥 맵이 실제로 깎이고, 걷는 땅은 충분히 남고, 보이지 않는 벽이 땅 한가운데 없다
const {chromium}=require(process.env.PWPATH||'playwright');
const path=require('path');
(async()=>{
  const b=await chromium.launch(),errs=[],ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n),WN=4;
  const open=async()=>{const p=await b.newPage({viewport:{width:390,height:760}});p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push('PE '+e.message));
    await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
    await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);return p};
  const ps=await Promise.all(Array.from({length:WN},open));
  const all=(await Promise.all(ps.map((p,w)=>p.evaluate(([w,WN])=>{playing=false;const out=[],ids=Object.keys(REGIONS).filter(id=>!isPvFull(id)&&shapeCutOn(REGIONS[id]));
    for(let q=w;q<ids.length;q+=WN){const id=ids[q];GROUND[id]=document.createElement('canvas');mobs.length=0;P.reg=id;loadRegion(id);
      let cut=0,walkN=0,mid=0,gate=0,col=0,lo=0;for(let j=0;j<NH;j++)for(let i=0;i<N;i++){const o=SHP.out[j*N+i];if(o){cut++;if(i>7&&j>7&&i<N-8&&j<NH-8&&(i+j)>14&&(N-1-i+j)>14&&(i+NH-1-j)>14&&(N-1-i+NH-1-j)>12)mid++}else if(walk(i,j))walkN++;
        if(!o){const y=(i+j)*TH/2-(ELV?ELV[j*N+i]*LH:0);if(shB(i-j)>y+TH*.75)lo++;if(shF(i-j)<y+TH*.25)lo++}}
      for(const g of REGIONS[id].gates||[])if(g.x>=0&&shapeOut(Math.floor(g.x),Math.floor(g.y)))gate++;
      for(const[x,y]of shapeArrive(id))if(shapeOut(Math.floor(x),Math.floor(y)))gate++;
      for(let c=SHP.cL;c<=SHP.cR;c++)if(!(SHP.F[c+NH]>SHP.B[c+NH]))col++;
      out.push({id,cut:cut/(N*NH),w:walkN/(N*NH),mid,gate,col,lo});delete GROUND[id]}
    return out},[w,WN])))).flat();
  const av=k=>all.reduce((s,a)=>s+a[k],0)/all.length,bad=f=>all.filter(f).map(a=>a.id).slice(0,20).join(' ');
  ok(`바깥 맵 ${all.length}장 모두 깎임, 평균 ${(av('cut')*100).toFixed(1)}% (3%~35%) ${bad(a=>a.cut<.03||a.cut>.35)}`,all.length>400&&!bad(a=>a.cut<.03||a.cut>.35));
  ok(`출입구·도착 자리는 깎지 않음 ${bad(a=>a.gate)}`,!bad(a=>a.gate));
  ok(`깎인 칸은 가장자리에만 ${bad(a=>a.mid)}`,!bad(a=>a.mid));
  ok(`위 끝이 아래 끝보다 위 ${bad(a=>a.col)}`,!bad(a=>a.col));
  ok(`원경·앞 숲 선이 걷는 땅을 덮지 않음 ${bad(a=>a.lo)}`,!bad(a=>a.lo));
  // 이웃한 두 성 조각의 어귀가 같은 자리다
  const w=await ps[0].evaluate(()=>{let n=0,bad=0,one=0;for(const id in REGIONS){const R=REGIONS[id];if(!R.edges||!R.win||isPvFull(id))continue;for(const[a,z]of[['e','w'],['s','n']])if(R.edges[a]){n++;const x=laneEdges(R,a),y=laneEdges(REGIONS[R.edges[a]],z);if(x.join()!==y.join()||!x.length)bad++;if(x.length>1)one++}}return{n,bad,one}});
  ok(`이웃 맵 어귀가 두 맵에서 같은 자리 ${JSON.stringify(w)}`,w.n>150&&!w.bad);
  // 한 장을 실제로 그린다
  const p=ps[1];await p.evaluate(()=>{playing=true;enterRegion('hq_hwasan',12,9)});await p.waitForTimeout(1800);
  const d=await p.evaluate(()=>{const t0=performance.now();for(let k=0;k<20;k++)draw();const a=performance.now()-t0,f=shapeBack;let t1=performance.now();const o=toScreen0(0,0);for(let k=0;k<20;k++)f(o);return{frame:+(a/20).toFixed(2),back:+((performance.now()-t1)/20).toFixed(2),key:SHR.key}});
  console.log('  그리기 '+JSON.stringify(d));ok('뒤쪽 테두리 그림이 구워짐',!!d.key);
  await p.screenshot({path:path.join(__dirname,'shots/t253_shape.png')});
  // 카메라가 움직여도 뒤쪽 숲·언덕·안개는 맵에 붙어 있다 (동훈님 2026-12-27 "움직일때 마다 지형들이 새로 그러지는데")
  const mv=await Promise.all(['pv_mongol@1,1','pv_jiangsu@0,0','lm_jiangsu_3','hq_hwasan'].map((id,q)=>ps[q].evaluate(async id=>{playing=true;enterRegion(id,9,9);for(let t=0;t<100&&(loadBusy()||!vBaked(vistaKey()));t++)await new Promise(r=>setTimeout(r,100));playing=false;
    const s0=iso(9,9),D=ctx.drawImage,all=[];for(let d=-160;d<=160;d+=8){cam.x=s0.x+d;cam.y=s0.y-160;const o=toScreen0(0,0),L=new Map();
      ctx.drawImage=function(im,x,y,w){if(im!==VPC)L.set([im.width,im.height,Math.round(x-o.x),Math.round(y-o.y)].join(),[x-o.x,w||im.width]);return D.apply(this,arguments)};try{shapeBack(o)}finally{delete ctx.drawImage}all.push([o.x,L])}
    let chg=0,n=0;const miss=(a,b,ox)=>{for(const[k,[x,w]]of a){n++;if(!b.has(k)&&x+ox+w>0&&x+ox<W)chg++}};
    for(let i=1;i<all.length;i++){const[A,a]=all[i-1],[B,b]=all[i];miss(a,b,B);miss(b,a,A)}return{id,chg,n}},id)));
  ok(`걸어도 뒤쪽 숲이 바뀌지 않음 ${JSON.stringify(mv)}`,mv.every(m=>m.n>200&&!m.chg));
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close()})();
