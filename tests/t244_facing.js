// 건물 정문·출입구 상징물 방향 (동훈님 2026-12-24 "집들의 정문위치가 현재는 너무 부자연스러워", 4방향·뒷모습 다듬기)
// 정문은 앞이 트인 마당 쪽 4방향, 북·서를 보면 뒷모습 그림, 전각 문은 그 면으로 옮기고 안에서 나오면 새 문 앞, 화풍과 상관없이 같은 문 자리,
// 왼쪽·오른쪽 가장자리 출입구 그림은 좌우를 뒤집는다. 그림: tests/shots/t244_facing.png
const {chromium}=require(process.env.PWPATH||'playwright');
const path=require('path');
(async()=>{
  const b=await chromium.launch();const errs=[];const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const open=async q=>{const p=await b.newPage({viewport:{width:1100,height:760}});p.on('pageerror',e=>errs.push('PE '+e.message));
    await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?noacad'+(q||''));await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
    await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);return p};
  const p=await open();
  // 1) 개봉: 광장 북쪽 대장간·사천맹 연락관은 남(광장)쪽, 광장 남쪽 두 채는 북쪽(뒷모습)
  const g=await p.evaluate(()=>{enterRegion('gaebong',20,18.3);const f=(x,y)=>builds.find(o=>o.x===x&&o.y===y);
    return{smith:f(22,15)._face,ally:f(25,15)._face,cloth:f(22,22)._face,just:f(25,22)._face,
      fp:facePic('house',f(22,15),false),fpb:facePic('hall',f(25,22),false).nm}});
  ok('개봉 광장 북쪽 집은 남, 남쪽 집은 북을 본다 '+JSON.stringify(g),g.smith==='S'&&g.ally==='S'&&g.cloth==='N'&&g.just==='N'&&g.fp.fl===true);
  await p.waitForFunction(()=>pOk('hall')&&pOk('house'),null,{timeout:8000}).catch(()=>{});
  const bk=await p.evaluate(()=>{const f=(x,y)=>builds.find(o=>o.x===x&&o.y===y);return[facePic('hall',f(25,22),false).nm,facePic('house',f(22,22),false).nm]});
  ok('북쪽을 보면 뒷모습 그림 '+bk,bk[0]==='hall_b'&&bk[1]==='house_b');
  // 뒷모습은 앞 그림에서 문 자리 화소만 바뀐다 (문짝 자리가 벽 칸 색으로, 문 밖은 그대로)
  const px=await p.evaluate(()=>{const A=document.createElement('canvas');A.width=420;A.height=402;const a=A.getContext('2d');a.drawImage(PAINT.house,0,0);const B=faceBack('house');
    const d=(x,y)=>{const u=a.getImageData(x,y,1,1).data,v=B.getContext('2d').getImageData(x,y,1,1).data;return Math.abs(u[0]-v[0])+Math.abs(u[1]-v[1])+Math.abs(u[2]-v[2])};
    return{door:d(308,300),wall:d(60,250),keys:Object.keys(FACE_BACK).length}});
  ok('뒷모습 9종, 문짝 자리만 바뀜 '+JSON.stringify(px),px.keys===9&&px.door>60&&px.wall===0);
  // 2) 성도·고을·본산·맹 맵: 옮긴 전각 문과 그 앞 칸은 걸을 수 있고, 안에서 나오는 자리도 새 문 앞
  const r=await p.evaluate(()=>{const bad=[],cnt={S:0,E:0,N:0,W:0};let n=0;
    const ids=Object.keys(REGIONS).filter(k=>REGIONS[k].city||/^hq_/.test(k)&&REGIONS[k].halls).slice(0,60);
    for(const id of ids){loadRegion(id);const R=REGION();for(const g of R.gates){if(!g.hb||g.stair)continue;n++;cnt[g._face||'S']++;
      if(!walk(Math.floor(g.x),Math.floor(g.y))||!walk(Math.floor(g._ex),Math.floor(g._ey)))bad.push(id+' '+g.label+' 막힘');
      const o=REGIONS[g.to].gates.find(q=>q.to===id&&q.door);if(o&&(o.tx!==g._ex||o.ty!==g._ey))bad.push(id+' '+g.label+' 나오는 자리');
      if(faceInB(Math.floor(g.x),Math.floor(g.y)))bad.push(id+' '+g.label+' 건물 안')}}
    return{n,cnt,bad:bad.slice(0,6)}});
  ok(`전각 문 ${r.n}개 ${JSON.stringify(r.cnt)} 모두 열린 칸 ${r.bad.join(' / ')}`,r.n>100&&!r.bad.length&&r.cnt.E+r.cnt.W+r.cnt.N>20);
  // 3) 성도 약방(서쪽을 봄): 들어갔다 나오면 새 문 앞
  const t=await p.evaluate(()=>{const id=Object.keys(REGIONS).find(k=>REGIONS[k].city==='cap');enterRegion(id,20,20);const g=REGION().gates.find(q=>q.hb&&(q._face==='W'||q._face==='E'||q._face==='N'));
    if(!g)return{none:1};const out=id,f=g._face;enterRegion(g.to,5,5);const o=REGION().gates.find(q=>q.to===out);FACE_FROM=REG;enterRegion(out,o.tx,o.ty);return{f,d:Math.hypot(P.x-g._ex,P.y-g._ey),reg:REG===out}});
  ok('옆·뒤를 보는 전각에서 나오면 그 문 앞 '+JSON.stringify(t),!t.none&&t.reg&&t.d<1.2);
  // 4) 출입구 그림: 개봉 왼쪽·오른쪽 끝은 뒤집고 위쪽은 그대로, 이름표도 같이 비킨다
  const pf=await p.evaluate(()=>{enterRegion('gaebong',20,18);const G=REGION().gates,f=l=>portalFlip(G.find(q=>q.label===l));
    const L=G.find(q=>q.label==='하남성'),s=portalSprite(portalKind(L));return{l:f('하남성'),r:f('결전장'),t:f('숭산 산중'),dx:portalTagDx(L),lx:s.lx}});
  ok('가장자리 출입구 뒤집기 '+JSON.stringify(pf),pf.l&&pf.r&&!pf.t&&(pf.lx===0||Math.sign(pf.dx)===-Math.sign(pf.lx)));
  // 5) 옛 화풍(?gfx=old)도 문 자리가 같다
  const fa=await p.evaluate(()=>{const id=Object.keys(REGIONS).find(k=>REGIONS[k].city==='cap');loadRegion(id);return REGION().gates.filter(q=>q.hb).map(q=>q.x+','+q.y).join(' ')});
  const p2=await open('&gfx=old');
  const fb=await p2.evaluate(()=>{const id=Object.keys(REGIONS).find(k=>REGIONS[k].city==='cap');loadRegion(id);return REGION().gates.filter(q=>q.hb).map(q=>q.x+','+q.y).join(' ')});
  ok('화풍과 상관없이 같은 문 자리',fa===fb&&fa.length>0);
  await p2.evaluate(()=>{enterRegion('gaebong',20,18.3);tod=.3});await p2.waitForTimeout(500);
  await p.evaluate(()=>{enterRegion('gaebong',20,18.3);tod=.3});await p.waitForTimeout(1500);await p.screenshot({path:path.join(__dirname,'shots/t244_facing.png')});
  ok('오류 없음 '+errs.join(' | ').slice(0,300),!errs.length);
  await b.close()})();
