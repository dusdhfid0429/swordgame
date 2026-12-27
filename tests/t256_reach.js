// 닿는 자리 (g_reach.js, 동훈님 2026-12-27 "동굴이나 기연상자 채집물등이 갈수 없는 위치에 있어"):
// 모든 맵에서 채집물·상자·밭·무덤이 출입구에서 걸어 닿고 깎인 땅에 없다. 기연동굴 입구·흔적·증인은 새 판에서도, 막힌 자리가 적힌 옛 저장에서도 닿는다.
const {chromium}=require(process.env.PWPATH||'playwright');
const J=4,errs=[],ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
(async()=>{const b=await chromium.launch(),all=[];
  await Promise.all(Array.from({length:J},async(_,w)=>{const p=await b.newPage({viewport:{width:390,height:760}});p.setDefaultTimeout(280000);p.on('pageerror',e=>errs.push('PE '+e.message));
    await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof reachScan==='function');
    await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="cls:검"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
    all.push(await p.evaluate(([w,J])=>{playing=false;const o={maps:0,fix:0,nodes:{},bad:[],twice:[],gyc:0,old:0,gbad:[],tomb:0};
      const load=id=>{GROUND[id]=document.createElement('canvas');mobs.length=0;P.reg=id;loadRegion(id);delete GROUND[id]};
      // 게임 코드(g_reach.js)와 따로 센다: 출입구 곁에서 물결처럼 번져 닿는 칸
      const flood=()=>{const S=new Set(),q=[];for(const g of REGION().gates||[])if(g.gyc==null&&g.x>=0)for(const k of laneAround(g.x,g.y,1)){const i=k%N,j=k/N|0;if(!S.has(k)&&safeOk(i,j)){S.add(k);q.push(k)}}
        for(const e of['w','e','n','s']){const t=laneEdgeAt(REGION(),e);if(t<0)continue;const k=e==='w'?t*N:e==='e'?t*N+N-1:e==='n'?t:(NH-1)*N+t;if(!S.has(k)){S.add(k);q.push(k)}}   // 이웃 맵에서 걸어 들어오는 자리
        for(let h=0;h<q.length;h++){const i=q[h]%N,j=q[h]/N|0;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+c,k=y*N+x;if(x<0||y<0||x>=N||y>=NH||S.has(k)||!safeStep(i,j,x,y))continue;S.add(k);q.push(k)}}return S};
      const on=(S,x,y)=>S.has(Math.floor(y)*N+Math.floor(x))&&!shapeOut(Math.floor(x),Math.floor(y));
      const by=(S,x,y)=>!shapeOut(Math.floor(x),Math.floor(y))&&laneAround(x,y,2).some(k=>S.has(k)&&Math.hypot(k%N+.5-x,(k/N|0)+.5-y)<1.25);
      const ids=Object.keys(REGIONS).filter(id=>!isPvFull(id)).filter((_,i)=>i%J===w);
      for(const id of ids){load(id);const at=nodes.map(n=>n.t+n.x+','+n.y).join();
        if(REGIONS[id].edges||(REGIONS[id].gates||[]).some(g=>g.x>=0)){const S=flood();o.maps++;for(const n of nodes){o.nodes[n.t]=(o.nodes[n.t]||0)+1;if(!(n.t==='fish'?by:on)(S,n.x,n.y))o.bad.push(`${id} ${n.t} ${n.x},${n.y}`)}
          for(const m of mobs)if(m.fixed&&m.post&&m.route==null){o.fix++;if(!by(S,m.x,m.y)||!by(S,m.post.x,m.post.y))o.bad.push(`${id} 무인 ${m.name}`)}   // 지키는 자리(post)까지
          for(const q of plots)if(!by(S,q.x+.5,q.y+.5))o.bad.push(`${id} 밭 ${q.x},${q.y}`)}
        if(ids.indexOf(id)%9===0){load(id);if(nodes.map(n=>n.t+n.x+','+n.y).join()!==at)o.twice.push(id)}}
      // 기연동굴: 가능한 모든 맵에 한 번씩. 새 판(자리 없음) / 옛 저장(깎인 땅에 적힌 자리·증인·흔적) / 옛 저장의 무덤
      const c=G.gyc.list[0],wit0=c.wit;for(const o2 of G.gyc.list)if(o2!==c)o2.host='-';
      for(const h of gycHosts().map(h=>h.id).filter((_,i)=>i%J===w))for(const old of[0,1]){const S0=REGIONS[h].size||40,H0=REGIONS[h].h||S0;for(const R of Object.values(REGIONS))if(R.gates)R.gates=R.gates.filter(g=>g.gyc==null);
        Object.assign(c,{host:h,ax:3+Math.floor(Math.random()*(S0-6)),ay:4+Math.floor(Math.random()*(H0-8)),x:null,y:null,tx:null,ty:null,found:old,seen:old,mark:old,done:0});c.wit=wit0.map(q=>({...q,r:h,x:null,y:null}));G.tombs=[];
        if(old){load(h);const out=[];for(let k=0;k<N*NH;k++){const i=k%N,j=k/N|0;if(shapeOut(i,j)&&i>1&&j>1&&i<N-3&&j<NH-3)out.push([i,j])}if(!out.length)continue;const pk=()=>out[Math.floor(Math.random()*out.length)],[x,y]=pk(),[tx,ty]=pk();
          Object.assign(c,{x,y,tx:tx+.5,ty:ty+.5});c.wit.forEach(q=>{const[a,d]=pk();q.x=a+.5;q.y=d+.5});const[a,d]=pk();G.tombs=[{id:1,reg:h,x:a+.5,y:d+.5,items:[]}];o.old++}else o.gyc++;
        gycDefine(c);if(old)gycGate(c);gyclNpcSync();load(h);const S=flood(),B=[];
        if(!on(S,c.x+.5,c.y+.5)||!S.has((c.y+1)*N+c.x))B.push('입구');if(!on(S,c.tx,c.ty))B.push('흔적');if(Math.hypot(c.tx-c.x,c.ty-c.y)>12)B.push('흔적이 멂');
        if(c.wit.some(q=>!by(S,q.x,q.y)))B.push('증인');if(G.tombs.some(t=>!by(S,t.x,t.y)))B.push('무덤');o.tomb+=G.tombs.length;
        const cg=REGIONS[gycId(c.i)].gates[0],q=safeSpot(cg.tx,cg.ty);if(!on(S,q.x,q.y)||Math.hypot(q.x-c.x,q.y-c.y)>4)B.push('나온 자리');
        if(old){const g=REGIONS[h].gates.find(g=>g.gyc===c.i);if(!g||g.x!==c.x+.5||g.y!==c.y+.5)B.push('출입구 자리')}
        if(B.length)o.gbad.push(`${h}${old?' 옛 저장':''}: ${B.join('·')}`)}
      return o},[w,J]))}));
  const s=k=>all.reduce((a,o)=>a+o[k],0),f=k=>all.flatMap(o=>o[k]),kinds={};for(const o of all)for(const k in o.nodes)kinds[k]=(kinds[k]||0)+o.nodes[k];
  ok(`맵 ${s('maps')}장의 채집물·상자·밭·서 있는 무인 ${s('fix')}명이 모두 걸어서 닿는다 ${JSON.stringify(kinds)} ${f('bad').length?f('bad').length+'개: '+f('bad').slice(0,20).join(' / '):''}`,s('maps')>1000&&s('fix')>300&&!f('bad').length);
  ok(`채집물이 줄지 않았다`,kinds.herb>2000&&kinds.ore>1000&&kinds.wood>1000&&kinds.fish>50);
  ok(`같은 맵을 다시 열어도 같은 자리 ${f('twice').join(' ')}`,!f('twice').length);
  ok(`기연동굴 새 판 ${s('gyc')}곳·막힌 자리가 적힌 옛 저장 ${s('old')}곳: 입구·흔적·증인·무덤·나온 자리가 닿는다 ${f('gbad').slice(0,20).join(' / ')}`,s('gyc')>150&&s('old')>150&&!f('gbad').length);
  console.log(errs.length?'ERRORS\n'+errs.slice(0,5).join('\n'):'no console errors');await b.close()})();
