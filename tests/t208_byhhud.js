// v295 별호 이름표 (동훈님 2026-11-30 "메인 Hud에서 호칭을 얻고 나면 네임플레이트가 깨져"): 별호를 이름 줄에 붙이면 166px 상태 칸 밖으로
// 경지·세력이 밀려났다. 별호는 이름 아래 한 줄(#byhl)에 쓰고, 넘치면 말줄임. 이름 줄은 칸 너비를 넘지 않는다.
const {chromium}=require(process.env.PWPATH||'playwright');const path=require('path');
(async()=>{
  const b=await chromium.launch();const errs=[];const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+path.resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(500);
  const m=()=>p.evaluate(()=>{hud();const s=$('pstat').getBoundingClientRect(),w=document.querySelector('#pstat .who'),r=$('rank').getBoundingClientRect(),y=$('byhl');
    return{sw:s.width,sr:s.right,rr:r.right,wover:w.scrollWidth>w.clientWidth+1,nm:$('nm').textContent,byh:y.textContent,byhShown:y.offsetHeight>0,byhIn:y.getBoundingClientRect().right<=s.right+.5}});
  let r=await m();
  ok(`별호 없을 때 별호 줄 숨김 ${JSON.stringify(r)}`,!r.byhShown&&!r.wover&&r.rr<=r.sr);
  await p.evaluate(()=>{P.name='남궁천하';P.byh='천하제일 혈수검마 대마두'});
  r=await m();await p.screenshot({path:path.resolve(__dirname,'shots/t208_byhhud.png'),clip:{x:0,y:0,width:390,height:220}});
  ok(`긴 별호: 이름 줄에 안 붙음·별호 줄 보임·칸 안 ${JSON.stringify(r)}`,r.nm==='남궁천하'&&r.byh.includes('혈수검마')&&r.byhShown&&r.byhIn&&!r.wover&&r.rr<=r.sr);
  await p.evaluate(()=>{P.dname='현허자무량수불도인'});r=await m();
  ok(`긴 법명도 경지·세력이 칸 안 ${JSON.stringify(r)}`,r.rr<=r.sr&&!r.wover);
  ok('오류 없음 '+errs.join(' | '),!errs.length);
  await b.close();
})();
