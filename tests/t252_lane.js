// 길 내기 (동훈님 2026-12-27 "입구로 가는 길이 나무로 막히거나 해서 못가는 경우도 있어 … 확실할때까지 테스트해")
// 모든 맵(성 전체 설계도만 빼고)을 만들어 보고: 게임 길찾기(findPath)로 모든 출입구에 닿는지, 바깥 맵은 두 칸 너비로 닿는지,
// 이웃 맵으로 실제로 넘어가 갇히지 않는지. 새 인생(기연동굴 자리가 다름) 셋과 모든 문파가 폐허인 판에서도 본다.
const {chromium}=require(process.env.PWPATH||'playwright');
const J=4,errs=[],ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
(async()=>{const b=await chromium.launch(),all=[];
  await Promise.all([0,1,2,3].map(async w=>{const p=await(await b.newContext({viewport:{width:390,height:844}})).newPage();p.setDefaultTimeout(280000);
    p.on('pageerror',e=>errs.push('PE '+e.message));
    await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof laneFix==='function');
    await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="cls:검"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
    all.push(...await p.evaluate(([w,J])=>{playing=false;const out=[];
      const ids=Object.keys(REGIONS).filter(id=>!isPvFull(id)),mine=ids.filter((_,i)=>i%J===w);
      // 바닥은 굽지 않는다: 빈 캔버스를 미리 넣어 둔다
      const load=id=>{GROUND[id]=document.createElement('canvas');mobs.length=0;P.reg=id;loadRegion(id);delete GROUND[id]};
      let went=null;gateHold=()=>true;travel=g=>{went=g};
      const near=(x,y)=>{for(const[a,b]of[[0,0],[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]])if(walk(Math.floor(x)+a,Math.floor(y)+b))return[Math.floor(x)+a,Math.floor(y)+b];return null};
      const sweep=(tag,list,edges)=>{let gates=0,cross=0,tight=0,npcs=0;const off=[];const bad=[],thin=[];
        for(const id of list){try{load(id)}catch(e){bad.push(id+' 오류 '+e.message);continue}const R=REGIONS[id],C=laneComps(),gs=(R.gates||[]).filter(g=>g.x>=0);
          const seat=gs.map(g=>near(g.x,g.y)),s=seat.find(Boolean)||null;
          gs.forEach((g,i)=>{gates++;if(!seat[i]||!(seat[i][0]===s[0]&&seat[i][1]===s[1])&&!findPath(s[0],s[1],seat[i][0],seat[i][1]))bad.push(`${id} ${R.name}→${g.label||g.to}`)});
          // 사람: 말을 걸 만한 거리(1.5칸)까지 걸어서 닿는지
          for(const n of NPCF){if(!(n.x>=0))continue;npcs++;{const x=Math.floor(n.x),y=Math.floor(n.y);if(map[y]&&map[y][x]&&(map[y][x].g===2||NATURAL.has(objs[y][x])))off.push(`${id} ${R.name} ${n.n||n.id} (물·나무 위)`)}let hit=false;for(const k of laneAround(n.x,n.y,2))if(C.id[k]===C.main&&Math.hypot(k%N+.5-n.x,(k/N|0)+.5-n.y)<=1.9)hit=true;if(!hit)off.push(`${id} ${R.name} ${n.n||n.id}`)}
          if(!laneOn(R))continue;
          const M=laneMap(C,2);
          // 걷어낼 수 있던 것(나무·물·깎인 가장자리)을 모두 벽으로 치고도 두 칸 너비로 닿는가
          const sv=objs,so=SHP.out;SHP.out=null;objs=objs.map((r,y)=>r.map((o,x)=>o&&NATURAL.has(o)||map[y][x].g===2?'cliff':o));const M0=laneMap(C,2);objs=sv;SHP.out=so;
          for(const g of gs){if(g.door)continue;const x=Math.floor(g.x),y=Math.floor(g.y);
            // 담문·벼랑 계단처럼 구조물이 좁힌 곳(두 칸 길이 아예 없음)은 셈하지 않는다
            const ks=M?laneAround(x-.5,y-.5,1).filter(k=>M.D[k]<1/0):[];if(!ks.length){tight++;continue}
            if(!M0||!ks.some(k=>M0.D[k]<1/0))thin.push(`${id} ${R.name}→${g.label||g.to}`)}
          if(edges&&R.edges)for(const side of['w','e','n','s']){if(!R.edges[side])continue;load(id);cross++;const t=laneEdgeAt(R,side),e=side==='w'?[0,t]:side==='e'?[N-1,t]:side==='n'?[t,0]:[t,NH-1],C0=laneComps();
            if(C0.id[e[1]*N+e[0]]!==C0.main){bad.push(`${id} ${side} 변이 막힘`);continue}
            P.x=e[0]+.5;P.y=e[1]+.5;P.hp=P.maxHp;P.traveling=false;P.leap=null;G.duel=null;gateSeen=false;went=null;pvEdgeTick(9);
            if(!went){bad.push(`${id} ${side} 변을 못 넘음`);continue}
            load(went.to);const q=safeSpot(went.tx,went.ty),C1=laneComps();if(C1.id[Math.floor(q.y)*N+Math.floor(q.x)]!==C1.main)bad.push(`${id} ${side}→${went.to} 갇힘`)}}
        out.push({tag,n:list.length,gates,cross,tight,npcs,off,bad,thin})};
      sweep('지금 판',mine,1);
      const hosts=()=>[...new Set((G.gyc?G.gyc.list:[]).map(c=>c.host))].filter((_,i)=>i%J===w);
      for(let q=0;q<3;q++){G.gyc=null;if(typeof gycInit==='function')gycInit();sweep('새 인생 기연',hosts())}
      popInit();const pop={...G.pop};for(const k in G.pop)G.pop[k]=0;sweep('모든 문파 폐허',mine.filter(id=>/^(hq|hg|maeng|lm|cv)/.test(id)));G.pop=pop;
      return out},[w,J]))}));
  for(const tag of['지금 판','새 인생 기연','모든 문파 폐허']){const L=all.filter(o=>o.tag===tag),s=k=>L.reduce((a,o)=>a+o[k],0),bad=L.flatMap(o=>o.bad),thin=L.flatMap(o=>o.thin);
    ok(`${tag}: 맵 ${s('n')}장, 출입구 ${s('gates')}곳, 이웃 맵 넘기 ${s('cross')}번 모두 닿음 ${bad.length?bad.length+'곳 막힘: '+bad.slice(0,30).join(' / '):''}`,s('n')>0&&!bad.length);
    ok(`${tag}: 바깥 맵 출입구 길이 두 칸 너비 (담문·계단 ${s('tight')}곳은 한 칸) ${thin.length?thin.length+'곳 좁음: '+thin.slice(0,30).join(' / '):''}`,!thin.length)}
  for(const o of[all.filter(o=>o.tag!=='새 인생 기연')]){const off=[...new Set(o.flatMap(x=>x.off))];ok(`사람 ${o.reduce((a,x)=>a+x.npcs,0)}명 모두 땅에 서 있고 걸어서 닿음 ${off.slice(0,40).join(' / ')}`,!off.length)}
  console.log(errs.length?'ERRORS\n'+errs.slice(0,5).join('\n'):'no console errors');await b.close()})();
