// v295 병기 이해 단계 (g_wund.js WSTAGE): 문턱에서 멈춤, 시련(정예·견식·운기·같은 경지·다른 병기), 깨침 연출, 받아넘김·수 읽기·오의 안 끊김·망X·무X 되받아침, 창
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const p=await c.newPage();
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});p.on('dialog',d=>d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForTimeout(1500);
  await p.evaluate(()=>localStorage.clear());await p.tap('[data-s="new"]');await p.tap('[data-s="side:정"]');await p.tap('[data-s="cls:검"]');await p.tap('[data-s="start"]');await p.waitForTimeout(500);
  await p.evaluate(()=>{mobs=[];paused=true;const id=Object.keys(ARTS).find(k=>ARTS[k].cls==='검'&&!ARTS[k].base);P.arts[id]={p:50,f:ARTS[id].forms.map(()=>true)};P.cur=id;P.eq.weapon=mkWeapon('검',1,0);recalc()});
  // 문턱: 절정(상한 65)에서도 신검합일(25) 문턱에서 멈춘다
  const g=await p.evaluate(()=>{P.realm=3;P.wu={검:0};P.wuS={};P.wuT={};for(let i=0;i<20000;i++)wuGain('검');return{u:P.wu.검,st:wsStage('검'),on:wsTrialOn('검'),name:wsName('검',2)}});
  ok(`절정에서 이해도 ${g.u}에 멈춤 (손에 익다=${g.st}), 시련 ${g.on} [${g.name}]`,g.u===25&&g.st===1&&g.on&&g.name==='신검합일');
  // 시련 1: 정예 셋
  const e1=await p.evaluate(()=>{const mk=t=>({x:P.x+1,y:P.y,d:t,kind:'x',hp:0});runHooks('kill',mk({}));const a=P.wuT.검||0;runHooks('kill',mk({elite:1}));runHooks('kill',mk({boss:1}));runHooks('duelWon',mk({}));
    return{a,st:wsStage('검'),ban:document.getElementById('banner').textContent}});
  ok(`졸개는 셈하지 않고(${e1.a}), 정예·두목·비무 셋 → ${e1.st}단계, 알림 "${e1.ban.slice(0,30)}"`,e1.a===0&&e1.st===2&&e1.ban.includes('신검합일'));
  // 문턱이 풀려 다음 문턱(45)까지
  const g2=await p.evaluate(()=>{for(let i=0;i<20000;i++)wuGain('검');return P.wu.검});
  ok(`신검합일 뒤 검의 문턱 ${g2}까지`,g2===45);
  // 시련 2: 견식 (같은 병기 1, 다른 병기 1/3)
  const w=await p.evaluate(()=>{const sw=Object.keys(ARTS).find(k=>ARTS[k].cls==='검'),dw=Object.keys(ARTS).find(k=>ARTS[k].cls==='도');
    const e=a=>({x:P.x+2,y:P.y,art:a,d:{}});runHooks('formCall',e(dw),{});const a=P.wuT.검;runHooks('formCall',{...e(sw),x:P.x+30},{});const far=P.wuT.검;runHooks('formCall',e(sw),{});runHooks('formCall',e(sw),{});const b=wsStage('검');
    runHooks('formCall',e(dw),{});runHooks('formCall',e(dw),{});return{a,far,b,st:wsStage('검')}});
  ok(`도법 견식 ${w.a.toFixed(2)}, 멀면 안 셈, 검 둘 더 ${w.b}단계, 도법 둘 더 → ${w.st}단계(검의)`,Math.abs(w.a-1/3)<1e-9&&w.far===w.a&&w.b===2&&w.st===3);
  // 시련 3: 운기 90초 (검을 든 채)
  const m=await p.evaluate(()=>{for(let i=0;i<20000;i++)wuGain('검');const u=P.wu.검;P.medit=true;paused=false;for(let i=0;i<95;i++)runHooks('tick',1);P.medit=false;paused=true;return{u,st:wsStage('검')}});
  ok(`검의 문턱 ${m.u}, 운기 95초 → ${m.st}단계(심검합일)`,m.u===65&&m.st===4);
  // 효과: 받아넘김 / 수 읽기 / 오의 안 끊김
  const ef=await p.evaluate(()=>{const R=Math.random;const sw=Object.keys(ARTS).find(k=>ARTS[k].cls==='검'),dw=Object.keys(ARTS).find(k=>ARTS[k].cls==='도');
    const src=a=>({x:P.x+1,y:P.y,hp:10,d:{},art:a});const run=(s,r)=>{Math.random=()=>r;const c={src:s,dm:100,raw:100,hm:0,hp0:P.hp};runHooks('hurt',c);Math.random=R;return c.dm};
    const o={parry:run(src(dw),.01),none:run(src(dw),.5),read:run(src(sw),.5),readD:run(src(sw),.01),far:run({...src(dw),x:P.x+5},.01),rng:run({...src(dw),d:{ranged:1}},.01)};
    P.ultCast={a:P.cur,combo:1,e:null,t:0,dur:9,el:'금',au:9};P.hp=P.maxHp;const c={src:{atk:100,d:{}},dm:999,raw:999,hm:0,hp0:P.maxHp};P.hp=P.maxHp*.5;runHooks('hurtDone',c);o.steady=!!P.ultCast;P.ultCast=null;P.hp=P.maxHp;return o});
  const q=v=>+(v/ef.none).toFixed(3),WSR=await p.evaluate(()=>GD.WSTAGE);
  ok(`평소 대비: 흘림 ${q(ef.parry)}·같은 병기 ${q(ef.read)}·수 읽음 ${q(ef.readD)}·먼 적/원거리 ${q(ef.far)}/${q(ef.rng)}, 심검합일은 오의 안 끊김 ${ef.steady}`,
    q(ef.parry)===WSR.parryCut&&q(ef.read)===1-WSR.read&&Math.abs(q(ef.readD)-(1-WSR.read)*.2)<.002&&q(ef.far)===1&&q(ef.rng)===1&&ef.steady);
  // 망X / 무X
  const x=await p.evaluate(()=>{P.realm=6;P.wu={검:85,도:0};P.wuS={검:4};P.wuT={};const k0=wsOtherK('도');
    const mk=r=>({x:P.x+1,y:P.y,d:{boss:1},kind:'x',hp:0,realm:r});runHooks('kill',mk(2));const low=P.wuT.검||0;runHooks('kill',mk(6));runHooks('kill',mk(7));const st=wsStage('검');
    const k1=wsOtherK('도'),k2=wsOtherK('검');P.wu.검=100;P.wu.도=45;P.wuS.도=3;paused=false;runHooks('tick',1.1);paused=true;const st2=wsStage('검');
    const R=Math.random;Math.random=()=>.99;const c0={src:{x:P.x+1,y:P.y,hp:1,d:{}},dm:100,raw:100,hm:0,hp0:P.hp};runHooks('hurt',c0);Math.random=()=>.1;const s={x:P.x+1,y:P.y,hp:1e6,maxHp:1e6,def:0,d:{},art:null,kb:{x:0,y:0}};const c={src:s,dm:100,raw:100,hm:0,hp0:P.hp};runHooks('hurt',c);Math.random=R;
    return{k0,low,st,k1,k2,st2,dm:+(c.dm/c0.dm).toFixed(3),cut:1e6-s.hp}});
  ok(`망검: 낮은 경지 두목 ${x.low}, 같거나 높은 둘 → ${x.st}단계, 다른 병기 ×${x.k1} (자기 ×${x.k2}, 전 ×${x.k0}); 도의 깨치면 → ${x.st2}단계 무검, 흘림 두 배·되받아침 ${x.dm}/${x.cut}`,
    x.low===0&&x.st===5&&x.k1===1.5&&x.k2===1&&x.k0===1&&x.st2===6&&x.dm===.5&&x.cut>0);
  // 창
  const u=await p.evaluate(()=>{P.realm=3;P.wu={검:25,도:30};P.wuS={};P.wuT={};wuGain('검');openPanel('char');const t=document.getElementById('wucard');return (t?t.textContent:'')+Object.values(typeof IP!=='undefined'?IP:{}).map(v=>v.h).join('')});   // v328: 단계표는 팝업 안
  ok(`인물 창: 단계 칩·시련 줄·접은 단계표 (${u.slice(0,80)})`,u.includes('손에 익다')&&u.includes('시련 0/3')&&u.includes('신○합일'));
  if(errs.length){console.log('ERRORS');errs.slice(0,8).forEach(e=>console.log(' ',e))}
  await b.close();process.exit(0)})();
