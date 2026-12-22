// 그림풍 UI (g_uipaint.js, 2026-12-22): 단추·탭·얼굴이 그림이고, 누르는 크기는 38px 이상 그대로, 성별 얼굴, ?gfx=old면 옛 UI
const {chromium}=require(process.env.PWPATH||'playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const boot=async(q,f)=>{const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?touch&noacad'+q);
    await p.waitForFunction(()=>typeof loadRegion==='function');await p.click('[data-s="new"]');if(f)await p.click('[data-s="sex:f"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(500);return p};
  const look=()=>{const bg=e=>getComputedStyle(e).backgroundImage.startsWith('url'),R=e=>e.getBoundingClientRect();return{on:document.body.classList.contains('uip'),face:!!$('pface')&&$('pface').style.getPropertyValue('--up'),btn:['t_atk','t_leap','t_step','t_med'].every(i=>bg($(i))&&R($(i)).width>=38),
    tab:['tb_char','tb_arts','tb_bag'].every(i=>bg($(i).querySelector('i'))),stat:R($('pstat')).width,gap:R($('mini')).left-R($('pstat')).right}};
  const p=await boot('',true),r=await p.evaluate(look);
  ok('그림풍 UI가 켜져 있다',r.on);ok('전투 단추가 그림이고 38px 이상',r.btn);ok('탭바 그림',r.tab);ok('여자 주인공 얼굴',r.face==='25% 0%');
  ok(`상태 칸 ${Math.round(r.stat)}px, 미니맵과 안 겹침 (틈 ${Math.round(r.gap)}px)`,r.stat<=200&&r.gap>20);
  await p.screenshot({path:path.join(__dirname,'shots/t240_uipaint.png')});
  const m=await(await boot('',false)).evaluate(look);ok('남자 주인공 얼굴',m.face==='0% 0%');
  const o=await(await boot('&gfx=old',false)).evaluate(look);ok('?gfx=old면 옛 UI',!o.on&&!o.btn);
  ok('오류 없음 '+errs.join(' | ').slice(0,300),!errs.length);console.log(errs.length?'ERRORS':'no console errors');await b.close()})();
