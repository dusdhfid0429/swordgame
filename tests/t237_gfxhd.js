// 고화질 그림 (v330, 동훈님 2026-12-22): assets/paint 그림이 실리고 열리며, 원경·바닥 질감·건물·나무·석등이 그림으로 그려진다. ?gfx=old면 옛 그림.
const {chromium}=require(process.env.PWPATH||'playwright');
const path=require('path');
(async()=>{
  const b=await chromium.launch();const errs=[];const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const boot=async q=>{const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));
    await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?touch&noacad'+q);await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
    await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);return p};
  const p=await boot('');
  const r=await p.evaluate(async()=>{const names=['stone','grass','hall','house','pavilion','gate','hut','cherry','pine','tree','rock','bamboo','stupa','lamp'];
    await Promise.all([...Object.keys(PAINTSRC),...Object.keys(PAINT)].map(k=>pOpen(k).decode().catch(()=>0)));
    const R=REGIONS.hq_shaolin,g=R.gates[0];enterRegion('hq_shaolin',g.x,g.y+3);tod=.45;await new Promise(r=>setTimeout(r,800));
    const calls={b:0,l:0},pb=paintBuild,_lamp=PAINT.lamp;paintBuild=function(...a){calls.b++;return pb.apply(this,a)};
    const bg=vistaBg(),hall=builds.find(b=>b.kind==='temple'&&!b.fl);await new Promise(r=>setTimeout(r,500));paintBuild=pb;
    return{on:VISTA.on,missing:names.filter(n=>!pOk(n)),bg,calls:calls.b,hallName:hall&&paintBuildName(hall),
      gate:paintBuildName({kind:null,form:'gatehouse',w:4,h:1}),fl:paintBuildName({kind:'inn',fl:2,w:3,h:3}),ruin:paintBuildName({kind:null,form:'log',w:2,h:2}),dk:paintBuildName({kind:'inn',fl:2,w:3,h:3,_dk:2}),
      pineSwapped:PINES.every(c=>c.width<=130&&c.width>=90),lamp:paintLampTry({x:P.x,y:P.y})}});
  ok('기본으로 켜져 있다',r.on);
  ok('그림이 모두 실리고 열린다 '+r.missing.join(','),!r.missing.length);
  ok('바깥 맵은 원경 그림을 깐다',r.bg===true);
  ok('소림사 전각은 그림 건물로 그린다 ('+r.calls+'번)',r.hallName==='hall'&&r.calls>0);
  ok('문루=gate, 2층 객잔=inn2, 통나무집=loghut 그림 (구조물 그림 2), 무너져 가는 객잔도 그림',r.gate==='gate'&&r.fl==='inn2'&&r.ruin==='loghut'&&r.dk==='inn2');
  ok('소나무 칸 그림이 그림 캔버스로 바뀐다',r.pineSwapped);
  ok('석등은 그림 석등',r.lamp===true);
  // 지역별 원경 (동훈님 2026-12-24): 지난 맵 원경은 풀리고 다시 오면 열린다
  const v=await p.evaluate(async()=>{const f=t=>Object.keys(REGIONS).find(id=>{const R=REGIONS[id];return!R.in&&!R.hall&&!R.cave&&t(R)}),o=[];
    const L=[['gaebong','v_city'],['hq_shaolin','vista'],[f(R=>R.theme==='plain'),'v_field'],[f(R=>R.theme==='gobi'),'v_sandp'],[f(R=>R.theme==='plateau'),'v_snowp'],[f(R=>R.theme==='karst'),'v_karst'],
      [f(R=>R.lm&&R.lm.t==='m'&&R.theme==='snow'),'v_snowm'],[f(R=>R.lm&&R.lm.t==='m'&&R.theme==='canyon'),'v_canyon'],[f(R=>R.lm&&R.theme==='dark'),'v_dark'],[f(R=>R.lm&&R.lm.t==='m'&&R.theme==='sand'),'v_sandm'],
      ['pv_mongol@1,1','v_steppe'],['pv_hainan@0,0','v_sea'],['pv_jiangsu@0,0','v_canal'],['pv_tianzhu@1,1','v_india'],['gaebong','v_city']];
    for(const[id,k]of L){regionJump(id,20,20);for(let t=0;t<60&&!vBaked(vistaKey());t++)await new Promise(r=>setTimeout(r,50));if(vistaKey()!==k||!vBaked(k))o.push(id+':'+vistaKey())}
    for(const m of[VK.town,VK.lm,VK.plain,VK.mount])for(const k in m)if(!VSRC[m[k]])o.push('그림 없음 '+m[k]);
    return{bad:o,open:Object.keys(PAINT).filter(k=>VSRC[k]),src:Object.keys(VSRC).length}});
  ok('맵마다 맞는 원경 '+v.bad.join(','),!v.bad.length);
  ok('원경 그림 '+v.src+'장, 한 번 구우면 닫는다 ('+v.open+')',v.src===14&&!v.open.length);
  // 맵 앞쪽으로 땅·나무가 이어진다 (동훈님 "맵이 공중에 있는 것 같잖아"): 앞 모서리에 서면 바닥을 뒤집어 깔고, 가운데서는 그리지 않는다. 굽힌 바닥의 앞 변이 검게 바래지 않는다
  const x=await p.evaluate(async()=>{const o=[];for(const id of['gaebong','hq_shaolin']){regionJump(id,20,20);const t0=Date.now();while((ground.baking||ground.src)&&Date.now()-t0<9000)await new Promise(r=>setTimeout(r,100));
      const cnt=()=>{const d=ctx.drawImage;let n=0;ctx.drawImage=function(...a){n++;return d.apply(this,a)};try{vistaExt(toScreen0(0,0))}finally{delete ctx.drawImage}return n};
      const at=(x,y)=>{P.x=x;P.y=y;P.path=null;const t=iso(x,y);cam.x=t.x;cam.y=t.y};at(3,3);const mid=cnt();at(N-1,NH-1);const n=cnt(),ls=[];runHooks('drawList',ls);
      const im=ground.flat||ground,g=im.getContext('2d'),q=g.getImageData(im.width*(N/2+.3)/(N+NH)|0,im.height*(N/2+NH-.3)/(N+NH)|0,1,1).data;o.push([id,mid,n,ls.filter(e=>e.d>=N&&e.d<1e5).length,q[0]+q[1]+q[2]])}
    const g=REGIONS.hq_shaolin.gates[0];enterRegion('hq_shaolin',g.x,g.y+3);return o});
  ok('맵 앞쪽으로 땅과 나무가 이어진다 '+JSON.stringify(x),x.every(e=>e[1]===0&&e[2]>=3&&e[3]>5&&e[4]>60));
  // NPC 그림 (g_npcpaint.js): 생김새 고르기, 그림으로 그린 NPC 수
  const n=await p.evaluate(async()=>{let c=0;const f=npcPaintTry;npcPaintTry=function(...a){const r=f.apply(this,a);if(r)c++;return r};for(let t=0;t<50&&!c;t++)await new Promise(r=>setTimeout(r,100));npcPaintTry=f;   /* CI가 느려 시트가 늦게 열릴 수 있어 그려질 때까지 5초 기다림 */
    return{c,ok:sheetOk('npc'),monk:npcArch({...PAL['garb_shaolin_1_검_0_0']}),short:npcArch({...PAL.bandit}),elder:npcArch({...PAL.elder,hair:'#d8d4cc'}),woman:npcArch({...PAL.matron}),bow:npcPaintTry(mobs[0]||{d:{}},PAL.archer,1,1,false,false)}});
  ok(`NPC 그림 시트로 그린다 (${n.c}번) · 승려 ${n.monk} · 산적 ${n.short} · 노고수 ${n.elder} · 여협 ${n.woman}`,n.ok&&n.c>0&&n.monk==='monk'&&n.short==='short'&&n.elder==='elder'&&n.woman==='woman');
  ok('활 든 NPC는 코드 그림',n.bow===false);
  await p.screenshot({path:path.join(__dirname,'shots/t237_gfxhd.png')});
  // 무너져 가는 전각·잔해·마교 담 (2026-12-22)
  const d=await p.evaluate(async()=>{for(const k of['hole','rub1','rub2','mgwall'])await(PAINT[k]||pOpen(k)).decode();popInit();G.pop.shaolin=Math.max(1,popBase(SECTS.shaolin)*.003);regionJump('hq_shaolin',10,10);const lum=c=>{const v=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0,t=0;for(let i=0;i<v.length;i+=4)if(v[i+3]>200){n++;t+=v[i]+v[i+1]+v[i+2]}return t/n/3};
    const L=[0,1,2,3,4,5].map(s=>lum(s?pScorch('hall',200,s,1):pScaled('hall',200)));let rub=0;const pr=paintRubble;paintRubble=function(...a){rub++;return pr.apply(this,a)};const rb=builds.filter(b=>b._rb);for(const b of rb)paintBuildTry(b,1);paintRubble=pr;
    const id=Object.keys(REGIONS).find(k=>REGIONS[k].hall&&REGIONS[k].hall.mg);regionJump(id,5,5);let w=0;for(let y=0;y<NH;y++)for(let x=0;x<N;x++)if(objs[y][x]==='wall'&&paintWallTry(x,y,1))w++;return{L:L.map(x=>Math.round(x)),rb:rb.length,rub,w}});
  ok(`단계가 오를수록 더 그을린다 ${d.L}`,d.L[0]>d.L[1]&&d.L[1]>d.L[2]&&d.L[2]>d.L[4]);
  ok(`잔해 더미 ${d.rub}/${d.rb}채, 마교 담 ${d.w}칸이 그림`,d.rb>0&&d.rub===d.rb&&d.w>20);
  const q=await boot('&gfx=old');
  const o=await q.evaluate(async()=>{const R=REGIONS.hq_shaolin,g=R.gates[0];enterRegion('hq_shaolin',g.x,g.y+3);await new Promise(r=>setTimeout(r,300));
    return{on:VISTA.on,bg:vistaBg(),b:paintBuildTry(builds.find(b=>b.kind==='temple')||builds[0],1)}});
  ok('?gfx=old면 옛 그림',!o.on&&o.bg===false&&o.b===false);
  ok('오류 없음 '+errs.join(' | ').slice(0,300),!errs.length);
  console.log(errs.length?'ERRORS':'no console errors');
  await b.close()})();
