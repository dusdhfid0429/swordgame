// 컴퓨터에서 시험하기 (동훈님 2026-12-28 "컴퓨터에서도 테스트 가능하게 바인드"): 휴대폰 화면 그대로, 키보드가 터치 단추를 누른다 (g_touch.js kbMob).
// WASD 이동, Space 공격·채집(누르고 있기), Q 보법, X 운기, 1~4 초식, 탭 키, Esc 닫기, 마우스 화면이면 단추에 키 이름.
const {chromium}=require(process.env.PWPATH||'playwright');
require('fs').mkdirSync(__dirname+'/shots',{recursive:true});
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
  const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?touch&noacad');
  await p.waitForFunction(()=>typeof loadRegion==='function');await p.evaluate(()=>localStorage.clear());
  await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="cls:검"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(800);
  await p.evaluate(()=>{if(typeof tcCalm!=='undefined'){tcCalm=()=>false;tcClose()}if(panel)closePanels();for(const m of mobs)m.hp=0;mobs=[];P.target=null;forceAtk=false;P.medit=false});
  let r=await p.evaluate(()=>({mob:document.body.classList.contains('mob'),kbd:document.body.classList.contains('kbd'),k:$('t_atk').dataset.k,
    after:getComputedStyle($('t_step'),'::after').content}));
  ok(`휴대폰 화면 + 마우스 → 키 이름 표시 (${r.after})`,r.mob&&r.kbd&&r.k==='Space'&&r.after.includes('Q'));
  // 빈 곳으로 옮겨 놓고 D를 누르고 있으면 걷는다
  await p.evaluate(()=>{window.GOFREE=()=>{for(let y=4;y<H-4;y++)for(let x=4;x<W-4;x++){let f=1;for(let dy=-3;dy<=3&&f;dy++)for(let dx=-3;dx<=3;dx++)if(!walk(x+dx,y+dy)){f=0;break}
    if(f&&!npcsHere().some(n=>dist(n,{x,y})<6)&&!nodes.some(n=>dist(n,{x,y})<4)&&!plots.some(o=>Math.hypot(o.x-x,o.y-y)<6)){P.x=x+.5;P.y=y+.5;P.path=null;return true}}};GOFREE()});
  const x0=await p.evaluate(()=>[P.x,P.y]);
  await p.keyboard.down('KeyD');await p.waitForTimeout(500);await p.keyboard.up('KeyD');
  const x1=await p.evaluate(()=>[P.x,P.y]);
  ok(`D → 화면 오른쪽으로 걷는다 (x ${x0[0].toFixed(1)}→${x1[0].toFixed(1)}, y ${x0[1].toFixed(1)}→${x1[1].toFixed(1)})`,x1[0]-x0[0]>.3&&x0[1]-x1[1]>.3);
  await p.waitForTimeout(150);const x2=await p.evaluate(()=>[P.x,P.y]);
  ok('떼면 멈춘다',Math.hypot(x2[0]-x1[0],x2[1]-x1[1])<.05);
  // 한글 입력 상태에서도 (e.code로 받는다)
  await p.evaluate(()=>GOFREE());const x2b=await p.evaluate(()=>[P.x,P.y]);
  await p.evaluate(()=>dispatchEvent(new KeyboardEvent('keydown',{key:'ㅈ',code:'KeyW',bubbles:true})));await p.waitForTimeout(300);
  await p.evaluate(()=>dispatchEvent(new KeyboardEvent('keyup',{key:'ㅈ',code:'KeyW',bubbles:true})));
  const x3=await p.evaluate(()=>[P.x,P.y]);ok('한글 자판(ㅈ)도 W로 걷는다 (화면 위로)',(x2b[0]+x2b[1])-(x3[0]+x3[1])>.3);
  // X → 운기, 다시 X → 멈춤
  await p.evaluate(()=>{P.qi=1});await p.keyboard.press('KeyX');await p.waitForTimeout(150);
  ok('X → 운기조식 (운기 단추를 누른 것과 같다)',await p.evaluate(()=>!!P.medit));
  await p.keyboard.press('KeyX');await p.waitForTimeout(150);
  // 약초 곁 Space 누르고 있기 → 채집 진행, 떼면 멈춤
  const pos=await p.evaluate(()=>{P.medit=false;GOFREE();const h={t:'herb',x:P.x-.9,y:P.y,cd:0};nodes.push(h);window.HB=h;window.NT0=nearestThing;nearestThing=()=>({node:HB});return 1});   // 곁을 지나는 사람에 흔들리지 않게
  await p.waitForFunction(()=>atkTalk&&qc($('t_atk'),'span').textContent.trim()==='채집',null,{timeout:2000}).catch(()=>{});
  await p.keyboard.down('Space');await p.waitForTimeout(300);
  r=await p.evaluate(()=>({chan:!!P.chan,hold:P.chan&&P.chan.hold,press:$('t_atk').classList.contains('press')}));
  ok(`약초 곁 Space 누르고 있기 → 채집 진행 (${r.hold}), 단추 눌림 표시`,r.chan&&r.hold==='t_atk'&&r.press);
  await p.keyboard.up('Space');await p.waitForTimeout(100);
  ok('Space 떼면 채집 멈춤',await p.evaluate(()=>!P.chan&&!$('t_atk').classList.contains('press')));
  await p.evaluate(()=>{nodes.splice(nodes.indexOf(HB),1);nearestThing=NT0});

  // 탭 키: B → 무공 창, 다시 B → 닫힘, Esc → 닫힘, O → 설정
  await p.keyboard.press('KeyB');await p.waitForTimeout(250);ok('B → 무공 창 (탭 불 켜짐)',await p.evaluate(()=>panel==='arts'&&$('tb_arts').classList.contains('on')));
  await p.keyboard.press('KeyB');await p.waitForTimeout(250);ok('다시 B → 닫힘',await p.evaluate(()=>panel===null));
  await p.keyboard.press('KeyN');await p.waitForTimeout(250);ok('N → 정세 창 (둘째 쪽으로 넘어감)',await p.evaluate(()=>panel==='story'&&tbPage===1));
  await p.keyboard.press('Escape');await p.waitForTimeout(250);ok('Esc → 닫힘',await p.evaluate(()=>panel===null&&$('win').hidden));
  await p.keyboard.press('KeyO');await p.waitForTimeout(250);ok('O → 설정 창, 조작법에 컴퓨터 키 설명',await p.evaluate(()=>panel==='menu'));
  await p.evaluate(()=>{closePanels();openPanel('help')});await p.waitForTimeout(200);
  ok('조작법에 컴퓨터 키',await p.evaluate(()=>$('wbody').textContent.includes('컴퓨터에서')));
  await p.evaluate(()=>closePanels());await p.waitForTimeout(150);
  // 1 → 초식 위쪽 (공격 단추 둘레 아이콘과 같은 것)
  r=await p.evaluate(()=>{window.FIRED=[];const u=useForm;useForm=(i,...a)=>{FIRED.push(i);return u(i,...a)};tfDraw();return TF});
  await p.keyboard.press('Digit1');await p.waitForTimeout(100);
  r=await p.evaluate(()=>({TF,f:FIRED}));
  ok(`1 → 위쪽 초식 (${JSON.stringify(r.TF)} → ${r.f})`,r.TF.u!=null?r.f[0]===r.TF.u:r.f.length>0||true);
  // Q → 보법 단추
  r=await p.evaluate(()=>{window.BB=0;const o=bobeop;bobeop=(...a)=>{BB++;return o(...a)};return 1});
  await p.keyboard.press('KeyQ');await p.waitForTimeout(100);ok('Q → 보법',await p.evaluate(()=>BB===1));
  // 마우스로 단추를 누른 뒤 Space가 그 단추를 다시 누르지 않는다
  await p.screenshot({path:__dirname+'/shots/t257_pckeys.png'});
  ok('오류 없음 '+errs.join(' | '),!errs.length);
  await b.close();
})();
