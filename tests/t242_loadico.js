// 2026-12-23 (동훈님 "장착한 무공 심법 보법 경공에 따라 hud 오른쪽 하단의 조작 관련 ui의 아이콘이 변경되어야해", "아이템 및 무공 아이콘"):
// 조작 단추 그림이 장착을 따라 바뀌고, 물건·재료마다 제 그림이 있고, 무공 이름에 맞는 기운 바탕이 붙는다
const {chromium}=require(process.env.PWPATH||'playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?touch&noacad');await p.waitForFunction(()=>typeof loadRegion==='function');await p.click('[data-s="new"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);
  await p.waitForFunction(()=>$('t_atk').dataset.pic);
  const pic=()=>p.evaluate(()=>Object.fromEntries(['t_atk','t_ult','t_med','t_leap','t_step'].map(i=>[i,$(i).dataset.pic])));
  const a=await pic();
  await p.evaluate(()=>{bobInit();ggInit();const f=(T,n)=>Object.keys(T).find(k=>T[k].n===n);const m=Object.values(ARTS).find(x=>x.n==='매화검법').id;P.arts[m]={p:10,f:[1]};P.eq.weapon=mkWeapon('검',1,0);setArt(m);
    P.sim=Object.values(SIM).find(s=>s.n==='천마심법').id;P.simk=P.simk||{};const g=f(GGS,'운룡대팔식'),bb=f(BOBS,'빙백보');P.gk[g]=1;P.gkcur=g;P.bob[bb]=1;P.bcur=bb;window.simCur0=simCur;simCur=()=>SIM[P.sim]});
  await p.waitForFunction(o=>$('t_atk').dataset.pic!==o,a.t_atk);const c=await pic();
  ok(`공격·필살 = 무공 ${a.t_atk} → ${c.t_atk}`,c.t_atk==='매화·검'&&c.t_ult==='매화·검');ok(`운기 = 심법 ${a.t_med} → ${c.t_med}`,c.t_med==='마기·심법'&&a.t_med!==c.t_med);
  ok(`경공 ${a.t_leap} → ${c.t_leap}`,c.t_leap==='용·경공');ok(`보법 ${a.t_step} → ${c.t_step}`,/^얼음·보법/.test(c.t_step));
  await p.waitForTimeout(500);const s=await p.evaluate(()=>['t_atk','t_leap','t_step','t_med'].map(i=>{const e=$(i),q=getComputedStyle(e);return q.backgroundImage.includes('url(')&&e.style.getPropertyValue('--pic').length>800&&e.getBoundingClientRect().width>=38}));
  ok('단추에 구운 그림, 크기 38px 이상',s.every(Boolean));
  const m=await p.evaluate(()=>({mat:Object.keys(MAT_PRICE).concat(Object.keys(CONSUME)).filter(k=>!icVars(matIco(k))||matIco(k)==='재료'),
    art:Object.values(ARTS).filter(x=>ICF[artFig(x)]==null||ICM[motifOf(x.n,x.el)]==null).length,
    nm:[['항룡십팔장','용·장'],['파랑도법','파도'],['혈랑참','늑대'],['청성권','소나무·권'],['칠성보','별'],['태극권','태극·권'],['검각운룡검','용']].filter(([n,w])=>{const t=Object.values(ARTS).find(x=>x.n===n);const g=motifOf(n);return w.includes('·')?g+'·'+artFig(t||{cls:'권',n})!==w:g!==w}).map(x=>x[0]+':'+motifOf(x[0]))}));
  ok(`재료·소모품마다 제 그림 ${JSON.stringify(m.mat)}`,!m.mat.length);ok(`무공 모두 그림이 있다 (빠짐 ${m.art})`,!m.art);ok(`이름에 맞는 기운 ${JSON.stringify(m.nm)}`,!m.nm.length);
  await p.evaluate(()=>{closePanels();openPanel('arts')});ok('무공 창 장착 줄 4칸',await p.evaluate(()=>document.querySelectorAll('#wbody .ldc .ico.pi').length===4));await p.screenshot({path:path.join(__dirname,'shots/t242_loadico.png')});
  if(errs.length){console.log('ERRORS');console.log(errs.join('\n'))}await b.close()})();
