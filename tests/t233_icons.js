// v320 (동훈님 2026-12-17 "아이콘을 적용하는건? 무공이나 무기 등"): 터치 화면의 무공·행낭·수련 줄 앞에 그림 아이콘(SVG)이 붙는다. DEV 화면엔 없다.
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html'));await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(400);
  // 아이콘 그림이 모두 있다
  const r0=await p.evaluate(()=>{const miss=[];for(const k of['검','도','창','봉','권','궁','암','심법','보법','경공','str','end','agi','qi','neigong','weapon','armor','acc','boots','book','금창약'])if(!/<svg|--p[fi]:/.test(icoBox(k==='금창약'?MAT_ICO[k]:k,'#fff')))miss.push(k);return miss});
  ok(`아이콘 그림 빠짐 없음 ${JSON.stringify(r0)}`,r0.length===0);
  await p.evaluate(()=>{P.mats.금창약=3;closePanels();WTAB.arts=0;WSEL=null;openPanel('arts')});await p.waitForTimeout(150);
  const r1=await p.evaluate(()=>{const rows=[...document.querySelectorAll('#wbody .arow')];return{n:rows.length,ico:rows.filter(r=>r.querySelector('.ico:is(.pi,:has(svg))')).length}});
  ok(`무공 줄 ${r1.n}개 모두 아이콘 (${r1.ico})`,r1.n>0&&r1.ico===r1.n);
  // v322 행낭은 칸(슬롯) 격자: 장비 4칸·행낭 칸·재료 칸 모두 아이콘, 칸을 누르면 아래에 이름·단추, 탭으로 나눔, 가로 넘침 없음
  await p.evaluate(()=>{P.eq.weapon=mkWeapon('검',1,0);recalc();closePanels();openPanel('bag')});await p.waitForTimeout(150);
  const r2=await p.evaluate(()=>{const w=$('wbody');return{eq:w.querySelectorAll('.beqs .ico:is(.pi,:has(svg))').length,cells:w.querySelectorAll('.bgrid .bslot').length,ico:w.querySelectorAll('.bgrid button.bslot .ico:is(.pi,:has(svg))').length,
    E:w.querySelectorAll('.beqs button.bslot').length,cnt:[...w.querySelectorAll('.bgrid .bn')].map(b=>b.textContent),wide:w.scrollWidth>w.clientWidth+1}});
  ok(`행낭 칸 ${r2.cells}개(아이콘 ${r2.ico}), 장비칸 아이콘 ${r2.eq}, 착용 E ${r2.E}, 개수 ${r2.cnt}, 가로 넘침 ${r2.wide}`,r2.eq>=4&&r2.cells>=25&&r2.cells%5===0&&r2.ico>=2&&r2.E>=1&&r2.cnt.includes('3')&&!r2.wide);
  // 2026-12-23 (동훈님 "장착 슬롯을 케릭터 형태의 음영…선으로 연결"): 음영 그림(성별대로), 몸 점 넷이 음영 안에, 선 끝이 제 칸 옆에, 칸 안 그림 크기가 모두 같다
  const r2d=await p.evaluate(()=>{const o={};for(const sx of['m','f']){P.sex=sx;renderOpen();const R=e=>e.getBoundingClientRect(),f=document.querySelector('#wbody .bfig'),F=R(f),q=[...document.querySelectorAll('#wbody .beq')],bx=q.map(e=>R(e.querySelector('.bslot')));
      const ps=[...document.querySelectorAll('#wbody .bl path')].map(e=>{const m=e.getScreenCTM(),t=e.getPointAtLength(e.getTotalLength());return{x:t.x*m.a+m.e,y:t.y*m.d+m.f}});
      o[sx]={img:getComputedStyle(f).backgroundImage.includes('url('),pos:getComputedStyle(f).backgroundPositionX,dot:[...document.querySelectorAll('#wbody .bp circle')].every(c=>{const r=R(c),x=r.x+r.width/2,y=r.y+r.height/2;return x>F.left&&x<F.right&&y>F.top&&y<F.bottom}),
        near:ps.every((t,i)=>t.y>bx[i].top&&t.y<bx[i].bottom&&Math.min(Math.abs(t.x-bx[i].left),Math.abs(t.x-bx[i].right))<14),hit:bx.some(b=>b.left<F.right&&b.right>F.left),min:Math.min(...bx.map(b=>b.width))}}
    P.sex='m';renderOpen();const z=new Set([...document.querySelectorAll('#wbody .bgrid button.bslot .ico')].map(e=>Math.round(e.getBoundingClientRect().width)));return{...o,z:z.size,names:[...document.querySelectorAll('#wbody .beq>b')].map(b=>b.textContent)}});
  ok(`장착 음영 ${JSON.stringify(r2d)}`,['m','f'].every(k=>r2d[k].img&&r2d[k].dot&&r2d[k].near&&!r2d[k].hit&&r2d[k].min>=44)&&r2d.m.pos!==r2d.f.pos&&r2d.z===1&&r2d.names.length===4);
  await p.locator('.bgrid button.bslot').first().tap();await p.waitForTimeout(150);
  const r2b=await p.evaluate(()=>({sel:WSEL,det:!!document.querySelector('#wbody .bdet'),btn:[...document.querySelectorAll('#wact button')].map(b=>b.textContent)}));
  ok(`칸 누르면 정보·단추 ${r2b.sel} ${JSON.stringify(r2b.btn)}`,r2b.det&&r2b.btn.length>0);
  // 누른 물건 정보 줄이 길어도 창이 옆으로 넓어지지 않는다 (v321 한 줄 자르기 nowrap이 창 칸을 넓혔다)
  const r2w=await p.evaluate(()=>{const o=[];for(const it of P.bag){WSEL='bag|i:'+it.id;renderOpen();const w=$('wbody');if(w.scrollWidth>w.clientWidth+1)o.push(it.name)}WSEL=null;renderOpen();return o});
  ok(`물건을 눌러도 가로 넘침 없음 ${JSON.stringify(r2w)}`,r2w.length===0);
  // v324 참오 확인 칸을 열어도 물건 정보 글이 찌그러지지 않는다 (동훈님 2026-12-18 스크린샷: 글이 한 글자씩 세로로)
  const r2k=await p.evaluate(()=>{const o=Object.values(ARTS).find(x=>x.side&&x.side!==P.side&&x.forms&&!x.base);const bk=mkBook(o.id,0);P.bag.push(bk);act('bgs:i:'+bk.id);const b=document.querySelector('#wact [data-act^="chask"]');if(b)b.click();
    const d=document.querySelector('#wbody .bdet .it>div:not(.ib)'),c=document.getElementById('chask');const r={btn:!!b,c:!!c,dw:d?Math.round(d.getBoundingClientRect().width):0};P.bag.splice(P.bag.indexOf(bk),1);WSEL=null;renderOpen();return r});
  ok(`참오 칸 열어도 정보 글 너비 ${r2k.dw}px`,r2k.btn&&r2k.c&&r2k.dw>200);
  // v325 누른 칸 바로 아래(또는 위)에 말풍선 창, 바깥을 누르면 닫힘
  const r2p=await p.evaluate(()=>{const it=P.bag[0];WSEL=null;renderOpen();document.querySelector(`#wbody .bgrid [data-wp="bag|i:${it.id}"]`).click();const pop=$('wpop'),c=document.querySelector('#wbody .bgrid .bslot.sel');
    if(!pop||!c)return{pop:!!pop};const pr=pop.getBoundingClientRect(),cr=c.getBoundingClientRect();return{pop:true,gap:Math.round(pop.classList.contains('up')?cr.top-pr.bottom:pr.top-cr.bottom),btn:pop.querySelectorAll('button[data-act]').length}});
  ok(`말풍선 창이 누른 칸 옆에 (간격 ${r2p.gap}px), 말풍선은 보기만 (단추 ${r2p.btn})`,r2p.pop&&r2p.gap>=0&&r2p.gap<=20&&r2p.btn===0);
  await p.tap('#wbody .btabs',{position:{x:330,y:10}}).catch(()=>{});await p.evaluate(()=>document.querySelector('#wbody .bhint, #wbody .beqs small')?.click());await p.waitForTimeout(100);
  ok('바깥을 누르면 닫힘',await p.evaluate(()=>!WSEL&&!$('wpop')));
  const r2c=await p.evaluate(()=>{act('btab:2');const a=document.querySelectorAll('#wbody .bgrid button.bslot').length;act('btab:1');const b=[...document.querySelectorAll('#wbody .bgrid button.bslot')].every(x=>!x.dataset.act.startsWith('bgs:m:'));act('btab:0');return{a,b}});
  ok(`탭: 소모품 ${r2c.a}칸, 장비 탭엔 재료 없음 ${r2c.b}`,r2c.a>=1&&r2c.b);
  await p.evaluate(()=>{closePanels();openTrain()});await p.waitForTimeout(150);
  const r3=await p.evaluate(()=>document.querySelectorAll('.trow .ico:is(.pi,:has(svg))').length);
  ok(`수련 줄 아이콘 ${r3}`,r3>=4);
  // DEV 화면(PC)엔 아이콘 없음
  const q=await b.newPage();q.on('pageerror',e=>errs.push('PE '+e.message));
  await q.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await q.waitForFunction(()=>typeof loadRegion==='function');await q.evaluate(()=>localStorage.clear());
  await q.click('[data-s="new"]');await q.click('[data-s="side:정"]');await q.click('[data-s="start"]');await q.waitForFunction(()=>playing);
  const r4=await q.evaluate(()=>{openPanel('bag');return document.querySelectorAll('#wbody .ico').length});
  ok(`DEV 행낭 아이콘 없음 (${r4})`,r4===0);
  if(errs.length){console.log('ERRORS');console.log(errs.join('\n'))}await b.close()})();
