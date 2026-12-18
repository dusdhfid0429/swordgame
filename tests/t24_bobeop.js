// 보법: 경공과 따로인 회피기. 직선·간파 두 타입, 등급별 범위, 배후 잡기, 성능
const {chromium}=require(process.env.PWPATH||'playwright');
const shot=n=>__dirname+'/shots/'+n+'.png';
(async()=>{
  const b=await chromium.launch();const errs=[];
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await c.newPage();
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});p.on('dialog',d=>d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForTimeout(1500);
  await p.evaluate(()=>localStorage.clear());await p.tap('[data-s="new"]');await p.tap('[data-s="side:정"]');await p.tap('[data-s="cls:검"]');await p.tap('[data-s="start"]');await p.waitForTimeout(500);
  ok('처음부터 기초보법(하승·직선)을 안다, 터치 보법 버튼',await p.evaluate(()=>P.bob.b_basic&&bobOf().t==='line'&&!!$('t_step')));
  await p.evaluate(()=>{travel({to:'pv_henan',tx:24.5,ty:24.5})});await p.waitForTimeout(1500);
  // 탁 트인 자리 찾기
  const open=await p.evaluate(()=>{for(let j=6;j<N-6;j++)for(let i=6;i<N-6;i++){let f=true;for(let y=j-5;y<=j+5&&f;y++)for(let x=i-5;x<=i+5;x++)if(!walk(x,y)){f=false;break}if(f)return{x:i+.5,y:j+.5}}
    // 40칸 맵에 트인 곳이 없으면 가운데를 비운다 (시험용)
    for(let y=14;y<=26;y++)for(let x=14;x<=26;x++){objs[y][x]=null;map[y][x].g=0}return{x:20.5,y:20.5}});
  const setup=o=>p.evaluate(o=>{mobs=[];P.x=o.x;P.y=o.y;P.leap=null;P.perch=null;P.z=0;P.qi=P.maxQi;P.bcd2=0;P.target=null;P.fx=1;P.fy=0;P.buff.crit=0;joy.on=false},o);
  await setup(open);
  // 직선: 바라보는 쪽으로, 늑대 사이를 빠져나간다
  const s1=await p.evaluate(()=>{const w1=mkMob('늑대',P.x+1.2,P.y-.4),w2=mkMob('늑대',P.x+1.2,P.y+.4);mobs.push(w1,w2);const x0=P.x,q0=P.qi;const r=bobeop();return{r,x0,q0,qi:P.qi,inv:P.inv}});
  await p.waitForTimeout(500);
  const s1b=await p.evaluate(()=>{P.leap=null;const q=P.qi;return{x:P.x,again:bobeop(),cd:P.bcd2||0,q:q-P.qi}});
  ok(`직선 보법: 늑대 둘 사이를 빠져 ${(s1b.x-s1.x0).toFixed(1)}칸, 무적 ${s1.inv}초, 내공 ${s1.q0-s1.qi}`,s1.r&&s1b.x-s1.x0>2&&s1.inv>0&&s1.q0-s1.qi===6);
  ok(`쿨타임 없이 바로 또 쓰고 내공 ${s1b.q}이 든다 (대기 ${s1b.cd})`,s1b.again&&s1b.cd===0&&s1b.q===6);
  // 조이스틱 방향
  await setup(open);
  const s2=await p.evaluate(()=>{joy.on=true;joy.gx=0;joy.gy=1;const y0=P.y;bobeop();return y0});await p.waitForTimeout(500);
  ok('조이스틱을 기울이면 그쪽으로',await p.evaluate(y0=>{joy.on=false;return P.y-y0>2},s2));
  // 무적
  await setup(open);
  ok('보법 중에는 맞지 않는다',await p.evaluate(()=>{bobeop();const h=P.hp;hurtP(50,{hm:0});return P.hp===h}));
  await p.waitForTimeout(500);
  // 간파: 상대 등 뒤로
  await setup(open);
  const s3=await p.evaluate(()=>{P.bob.b_gugung=1;P.bcur='b_gugung';const T=mkMob('늑대',P.x+1.6,P.y);T.fx=-1;T.fy=0;mobs.push(T);P.target=T;const r0=Math.random;Math.random=()=>.999;bobeop();Math.random=r0;window._T=T;const L=P.leap,dx=L.ex-T.x,dy=L.ey-T.y,d=Math.hypot(dx,dy);window._bk={back:-(dx*T.fx+dy*T.fy)/d,d};return 1});
  await p.waitForTimeout(500);
  const s3b=await p.evaluate(()=>{const T=window._T,dx=P.x-T.x,dy=P.y-T.y,d=Math.hypot(dx,dy);return{back:window._bk.back,d:window._bk.d,crit:P.buff.crit>0,face:P.fx*(T.x-P.x)+P.fy*(T.y-P.y)>0}});
  ok(`간파 보법(구궁팔괘보): 상대 등 뒤(방향 일치 ${s3b.back.toFixed(2)})로 ${s3b.d.toFixed(1)}칸, 다음 일격 치명타, 상대를 바라본다`,s3b.back>.5&&s3b.d<2.6&&s3b.crit&&s3b.face);
  await p.screenshot({path:shot('bobeop_flank')});
  // 둘러싸이면 덜 둘러싸인 자리로
  await setup(open);
  const s4=await p.evaluate(()=>{for(const[a,bb]of[[1,0],[-1,0],[0,1],[0,-1],[.7,.7]])mobs.push(mkMob('늑대',P.x+a*1.1,P.y+bb*1.1));
    const cnt=()=>mobs.filter(e=>dist(e,P)<1.7).length;const c0=cnt();const r0=Math.random;Math.random=()=>.999;bobeop();Math.random=r0;window._c0=c0;return c0});
  await p.waitForFunction(()=>mobs.filter(e=>dist(e,P)<1.7).length<window._c0,null,{timeout:4000}).catch(()=>{});   // 시간 대신 결과를 기다린다 (바쁜 기계)
  const c1=await p.evaluate(()=>mobs.filter(e=>dist(e,P)<1.7).length);
  ok(`둘러싸였을 때 (붙은 적 ${s4} → ${c1})`,c1<s4);
  // v142 (사용자): 간파는 실패할 수 있다(등급별 확률, 내공만 쓰고 무적 없음). 직선은 적을 뚫고, 막혀도 무조건 나간다
  await setup(open);
  const s8=await p.evaluate(()=>{P.bob.b_gugung=1;P.bcur='b_gugung';const T=mkMob('늑대',P.x+1.6,P.y);mobs.push(T);P.target=T;P.inv=0;const q=P.qi,r0=Math.random;Math.random=()=>0;const r=bobeop();Math.random=r0;
    return{r,leap:!!P.leap,inv:P.inv,q:q-P.qi,need:BG.qi[2],dec:BG.fail.every((v,i)=>!i||v<BG.fail[i-1]),fail:BG.fail.join('>')}});
  ok(`간파 실패: 안 나가고(${s8.leap}) 무적 없음, 내공 ${s8.q} 씀, 확률 ${s8.fail}%`,!s8.r&&!s8.leap&&s8.inv===0&&s8.q===s8.need&&s8.dec);
  await setup(open);
  const s9=await p.evaluate(()=>{P.bcur='b_basic';for(let d=.3;d<=3;d+=.3)for(const o of[-.3,0,.3])mobs.push(mkMob('늑대',P.x+d,P.y+o));const r1=bobeop();const L=P.leap;P.leap=null;
    mobs=[];P.x=Math.floor(P.x)+.5;P.y=Math.floor(P.y)+.5;const tx=Math.floor(P.x),ty=Math.floor(P.y),old=[];for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(i||j){old.push([i,j,map[ty+j][tx+i].g]);map[ty+j][tx+i].g=2}
    P.inv=0;const r2=bobeop();for(const[i,j,g]of old)map[ty+j][tx+i].g=g;return{r1,ex:L&&L.ex-L.sx,r2,inv:P.inv}});
  ok(`직선: 앞이 적으로 꽉 차도 뚫고 ${s9.ex&&s9.ex.toFixed(1)}칸, 사방이 물이어도 그 자리에서 회피(무적 ${s9.inv})`,s9.r1&&s9.ex>1&&s9.r2&&s9.inv>0);
  // 등급이 높을수록 범위가 넓다
  const s5=await p.evaluate(()=>BG.rad.map((r,i)=>r).join('<')+' · '+BG.len.join('<'));
  ok(`등급별 범위 ${s5}`,await p.evaluate(()=>BG.rad.every((r,i)=>!i||r>BG.rad[i-1])&&BG.len.every((r,i)=>!i||r>BG.len[i-1])));
  // 성능: 절정 간파, 적 40명
  await setup(open);
  const perf=await p.evaluate(()=>{P.bob.b_neungpa=1;P.bcur='b_neungpa';mobs=[];for(let i=0;i<40;i++){const a=i*2.4,r=1+i%7;mobs.push(mkMob('늑대',P.x+Math.cos(a)*r,P.y+Math.sin(a)*r))}
    const b=BOBS.b_neungpa,t0=performance.now();for(let i=0;i<300;i++)bobFlank(b,0,0);return{ms:(performance.now()-t0)/300,tried:BOB_STAT.tried,foes:BOB_STAT.foes}});
  ok(`절정 능파미보, 적 40명: 한 번 살피는 데 ${perf.ms.toFixed(3)}ms (자리 ${perf.tried}곳, 적 ${perf.foes}명만 견줌)`,perf.ms<2&&perf.tried<=96&&perf.foes<=24);
  // 잡화점 비급과 문파 보법
  const s6=await p.evaluate(()=>{P.silver=999;const i=SHOP.gen.findIndex(q=>q[0]==='bbook:b_seom');buy('gen',i);const it=P.bag.find(q=>q.slot==='bbook');readBook(it);return{has:!!P.bob.b_seom,cur:P.bcur}});
  ok('잡화점에서 섬전보(중승) 비급을 사서 읽으면 익히고 바로 쓴다',s6.has&&s6.cur==='b_seom');
  // v187: 상승·절정은 문파마다 고유한 보법 (g_sectmove.js, 자세한 시험은 t123_sectmove). 옛 공용 유운보는 더 이상 가르치지 않는다
  const s7=await p.evaluate(()=>{P.sect=null;const a=bobBlock('B_hwasan_2',1);P.sect='hwasan';P.srank={hwasan:0};P.merit={hwasan:500};P.bob.B_hwasan_1=1;const r0=bobBlock('B_hwasan_2',1);
    P.srank.hwasan=1;learnBob('B_hwasan_2',1);const r1=bobBlock('B_hwasan_3',1);return{a,r0,learned:!!P.bob.B_hwasan_2,merit:P.merit.hwasan,r1,shop:bobBlock('B_hwasan_3'),old:bobBlock('b_yuun',1)}});
  ok(`문파 보법은 본산에서: "${s7.a}", "${s7.r0}" → 익힘(공적 500→${s7.merit}), 절정 "${s7.r1}", 상점으로는 "${s7.shop}", 옛 유운보 "${s7.old}"`,s7.a==='화산파 제자만'&&/이상/.test(s7.r0)&&s7.learned&&s7.merit===400&&/이상/.test(s7.r1)&&s7.shop==='문파에서'&&s7.old==='문파에서 익히지 않는다');
  await p.evaluate(()=>{WTAB.arts=1;openPanel('arts')});   // v200: 심법·보법은 무공 창 둘째 탭
 await p.waitForTimeout(200);
  // v327 터치: 보법 줄을 누르면 말풍선에 '쓰기'
  ok('무공 창에 보법 목록과 바꾸기',await p.evaluate(()=>{const id=Object.keys(P.bob).find(k=>k!==P.bcur);if(TOUCH)act('wp:arts|b:'+id);return $('wbody').textContent.includes('보법')&&!!document.querySelector('#wbody [data-act^="bsel:"]')}));
  await p.evaluate(()=>act('bsel:b_basic'));ok('바꾸면 그 보법을 쓴다',await p.evaluate(()=>P.bcur==='b_basic'));
  await p.evaluate(()=>closePanels());
  // 경공은 따로
  await setup(open);
  ok('경공은 따로: 보법 대기와 상관없이 뛴다',await p.evaluate(()=>{P.bcd2=2;const q=P.qi;leap();return P.qi===q-12&&!!P.leap}));
  console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no console errors');await b.close();
})();
