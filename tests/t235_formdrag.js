// v323 (동훈님 2026-12-18 "초식도 공격버튼 상하좌우에 표시", "터치는 안 되고 방향 드래그로만", "이름보단 동작·효과를 아이콘으로"):
// 공격 단추 둘레 상·좌·하·우에 익힌 높은 초식 넷의 모양 아이콘, 공격 단추를 누른 채 그 방향으로 끌면 그 초식을 쓴다. 아이콘 자체는 눌리지 않는다
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(400);
  const r1=await p.evaluate(()=>{const id=Object.keys(ARTS).find(k=>ARTS[k].cls==='검'&&!ARTS[k].base&&ARTS[k].forms.length>=5);P.arts[id]={p:50,f:ARTS[id].forms.map(()=>true)};P.eq.weapon=mkWeapon('검',1,0);setArt(id);recalc();P.qi=P.maxQi=999;TFK='';tfDraw();
    const box=$('tforms');return{n:box.querySelectorAll('.tf svg').length,TF,last:ARTS[id].forms.length-1,pe:getComputedStyle(box).pointerEvents}});
  ok(`초식 아이콘 ${r1.n}개, 위=끝 초식 ${r1.TF.u}===${r1.last}, 아이콘은 누르지 않음(${r1.pe})`,r1.n===4&&r1.TF.u===r1.last&&r1.pe==='none');
  // 왼쪽으로 끌면 TF.l 초식
  await p.evaluate(()=>{loadRegion('acad_jeong_field');P.reg='acad_jeong_field';mobs=[];const e=mkMob('산적',P.x+1.2,P.y);e.hp=e.maxHp=9999;mobs.push(e);P.target=e;P.fcd=P.fcd.map(()=>0);P.gcd=0;window.UL=[];const U=useForm;window.useForm=function(i,s){const r=U(i,s);UL.push([i,r]);return r}});
  await p.waitForTimeout(300);const bb=await p.locator('#t_atk').boundingBox(),cx=bb.x+bb.width/2,cy=bb.y+bb.height/2;
  await p.dispatchEvent('#t_atk','pointerdown',{clientX:cx,clientY:cy,pointerId:7,isPrimary:true,pointerType:'touch'});
  await p.dispatchEvent('#t_atk','pointermove',{clientX:cx-60,clientY:cy+5,pointerId:7,pointerType:'touch'});
  await p.dispatchEvent('#t_atk','pointerup',{clientX:cx-60,clientY:cy+5,pointerId:7,pointerType:'touch'});
  const r2=await p.evaluate(()=>({UL,l:TF.l,cd:P.fcd[TF.l]}));
  ok(`왼쪽으로 끌기 → 초식 ${r2.l} 사용 ${JSON.stringify(r2.UL)}`,r2.UL.some(([i,r])=>i===r2.l&&r)&&r2.cd>0);
  // 모양 아이콘은 초식 판정 모양마다 있다
  const r3=await p.evaluate(()=>{const miss=new Set();for(const a of Object.values(ARTS))for(const f of a.forms||[]){const k=formIcoKey(f);if(!FORM_ICO[k])miss.add(f.p)}return[...miss]});
  ok(`모든 초식 모양에 아이콘 (빠짐 ${r3})`,r3.length===0);
  if(errs.length){console.log('ERRORS');console.log(errs.join('\n'))}await b.close()})();
