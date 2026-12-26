// 성읍 안쪽 배치 (g_cityplan.js): 지역마다 다른 틀, 건물 문·의뢰판·연락관·포털까지 걸어서 닿는지, 자리가 겹치지 않는지
const {chromium}=require('playwright');const path=require('path');
const URL='file://'+path.resolve(__dirname,'../dist/gangho.html')+'?noacad';let fail=0;const ok=(n,c,x='')=>{console.log(`${c?'PASS':'FAIL'} ${n} ${c?'':x}`);if(!c)fail++};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});const p=await b.newPage({viewport:{width:390,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);await p.waitForFunction(()=>typeof loadRegion==='function');
  const r=await p.evaluate(()=>{const bad=[],plans=new Set,byProv={};let n=0,doors=0,ppl=0;
    for(const[id,R]of Object.entries(REGIONS)){if(!R.city||!R.stage)continue;n++;const c=R.stage;plans.add(c.plan);(byProv[R.prov]=byProv[R.prov]||[]).push(c.plan+(c.flip?'↔':''));
      // 자리 겹침
      const occ=new Map;c.builds.forEach((q,i)=>{for(let y=q.y;y<q.y+q.h;y++)for(let x=q.x;x<q.x+q.w;x++){const k=x+','+y;if(occ.has(k))bad.push(`${R.name} 건물 ${occ.get(k)}·${i} 겹침`);occ.set(k,i);if(x<2||y<2||x>37||y>37)bad.push(`${R.name} 건물 ${i} 맵 끝`);if(y>8&&y<14&&x>12&&x<28)bad.push(`${R.name} 건물 ${i}가 포털 자리`)}});
      GROUND[id]=document.createElement('canvas');REG=id;loadRegion(id);
      const D=new Uint8Array(N*NH),q=[],g0=REGION().gates.find(g=>!g.door&&g.y>35);const s=[Math.floor(g0.x),Math.floor(g0.y)-2];D[s[1]*N+s[0]]=1;q.push(s);
      for(let h=0;h<q.length;h++){const[x,y]=q[h];for(const[a,e]of[[1,0],[-1,0],[0,1],[0,-1]]){const i=x+a,j=y+e;if(i<0||j<0||i>=N||j>=NH||D[j*N+i]||!walk(i,j))continue;D[j*N+i]=1;q.push([i,j])}}
      const near=(x,y,d=1)=>{for(let j=Math.floor(y)-d;j<=Math.floor(y)+d;j++)for(let i=Math.floor(x)-d;i<=Math.floor(x)+d;i++)if(i>=0&&j>=0&&i<N&&j<NH&&D[j*N+i])return true;return false};
      for(const g of REGION().gates){if(g.door)doors++;if(!near(g.x,g.y))bad.push(`${R.name} ${g.label} 문까지 길 없음`)}
      for(const m of R.npcs){ppl++;if(!near(m.x,m.y))bad.push(`${R.name} ${m.n}까지 길 없음`);if(!m.board&&!walk(Math.floor(m.x),Math.floor(m.y)))bad.push(`${R.name} ${m.n}이 막힌 칸에 섬`)}
      const[bx,by]=c.board;if(objs[by][bx]!=='board')bad.push(R.name+' 의뢰판 없음');
      if(R.city==='cap'){const k=c.stallAt.filter(([x,y])=>objs[y][x]==='stall').length;if(k<4)bad.push(`${R.name} 좌판 ${k}`)}}
    return{n,doors,ppl,plans:[...plans],byProv,bad}});
  ok(`성읍 ${r.n}곳 틀 ${r.plans.length}가지: ${r.plans.join(' ')}`,r.n>=40&&r.plans.length>=11);
  ok('같은 성 안 성읍끼리 배치가 다르다',Object.values(r.byProv).every(L=>new Set(L).size>=Math.min(2,L.length)),JSON.stringify(r.byProv));
  ok(`건물 문 ${r.doors}곳·사람 ${r.ppl}명 모두 성문에서 걸어서 닿고 겹치지 않는다`,!r.bad.length,r.bad.slice(0,12).join(' | '));
  ok('콘솔 오류 없음',!errs.length,errs.slice(0,3).join(' | '));await b.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
