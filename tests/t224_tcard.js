// v310 경지 사이 카드 (g_tcard.js, data/tcard.json): 세 마디 판정·옛 저장 소급·뽑기 등급·고르기·효과·상한·세트 별호·적 카드·화면
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const errs=[];
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const p=await c.newPage();
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});p.on('dialog',d=>d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForTimeout(1500);
  await p.evaluate(()=>localStorage.clear());await p.tap('[data-s="new"]');await p.tap('[data-s="side:정"]');await p.tap('[data-s="cls:검"]');await p.tap('[data-s="start"]');await p.waitForTimeout(500);
  await p.evaluate(()=>{mobs=[];paused=true});
  // 1) 마디 판정: 가장 늦은 기둥 기준
  const m=await p.evaluate(()=>{P.realm=0;delete P.tc;const t=tcAll();const p0=tcProg();
    const need=k=>REALM_NEED[k][1];P.enl=need('mu')*2;P.st.str+=need('oe');P.qiAcc=Math.round(need('ne')*.2)-80-(P.qiBonus||0)-(P.qiX||0);recalc();const p1=tcProg();tcCheck();const n1=t.pend.length;
    P.qiAcc=need('ne')*2;recalc();const p2=tcProg();tcCheck();tcCheck();return{p0,p1,n1,p2,n2:t.pend.length,s:t.pend.map(x=>x.s).join(),got:t.got[0]}});
  ok(`마디: 처음 ${m.p0.toFixed(2)}, 내공만 늦으면 그 기둥 기준 ${m.p1.toFixed(2)} (카드 ${m.n1}), 다 넘으면 ${m.p2} → 소성·대성 ${m.s} (한 번씩, got ${m.got})`,m.p0<.34&&m.p1<.34&&m.n1===0&&m.p2===1&&m.n2===2&&m.s==='1,2'&&m.got===3);
  // 2) 옛 저장 소급
  const o=await p.evaluate(()=>{delete P.tc;P.realm=3;const t=tcAll();return{n:t.pend.length,last:t.pend[t.pend.length-1]}});
  ok(`옛 저장 일류(3): 고를 카드 ${o.n}번 쌓임, 마지막은 ${o.last.r}경지 돌파`,o.n===9&&o.last.r===3&&o.last.s===3);
  // 3) 뽑기 등급: 삼류는 절세 없음(첫 생), 돌파는 범상 없음, 어려움은 두 장
  const r=await p.evaluate(()=>{delete P.tc;P.realm=0;const t=tcAll();const cnt=[0,0,0,0],cb=[0,0,0,0];
    for(let i=0;i<600;i++){for(const id of tcRoll({r:0,s:1}))cnt[TCI[id].r]++;for(const id of tcRoll({r:6,s:3}))cb[TCI[id].r]++}
    const n3=tcRoll({r:1,s:1}).length;G.diff=2;const n2=tcRoll({r:1,s:1}).length;G.diff=1;G.lives=3;const top=Array.from({length:200},()=>tcRoll({r:7,s:3})).flat().filter(id=>TCI[id].r===3).length;G.lives=0;
    const uniq=Array.from({length:50},()=>tcRoll({r:3,s:1})).every(a=>new Set(a).size===a.length);return{cnt,cb,n3,n2,top,uniq}});
  ok(`삼류 소성 등급 ${r.cnt.join('/')} (절세 0), 현경 돌파 ${r.cb.join('/')} (범상 0), 장 수 보통 ${r.n3}·어려움 ${r.n2}, 둘째 생 절세 ${r.top}, 겹침 없음 ${r.uniq}`,r.cnt[3]===0&&r.cnt[0]>r.cnt[1]&&r.cb[0]===0&&r.n3===3&&r.n2===2&&r.top>0&&r.uniq);
  // 4) 고르기·효과·상한
  const k=await p.evaluate(()=>{delete P.tc;P.realm=1;const t=tcAll();t.pend=[{r:1,s:1}];t.opt=['vigor','iron','light'];recalc();const h0=P.maxHp,s0=moveSpd();
    const okp=tcPick('vigor');const h1=P.maxHp;const left=t.pend.length;const bad=tcPick('iron');
    t.own.iron=3;t.own.bone=1;t.own.undying=1;const set=tcSetOn('몸'),def=tcV('def');const ok3=tcOk(TCI.iron);
    t.own.light=1;const s1=moveSpd();return{okp,h0,h1,left,bad,set,def,ok3,s:s1/s0}});
  ok(`장력 고름 ${k.okp}: 최대 생명 ${k.h0}→${k.h1}, 남은 ${k.left}, 없는 카드는 못 고름 ${!k.bad}; 몸 세트 ${k.set}, 받는 피해 감소 ${k.def} (상한 .15), 철골 더 안 나옴 ${!k.ok3}, 경신 이동 ×${k.s.toFixed(3)}`,k.okp&&Math.abs(k.h1/k.h0-1.05)<.01&&k.left===0&&!k.bad&&k.set&&Math.abs(k.def-.12)<1e-9&&!k.ok3&&Math.abs(k.s-1.04)<.002);
  // 5) 싸움 효과: 광폭은 주는 피해 +12%·받는 피해 +10%, 칠살불사는 생명 25% 밑에서 −30%
  const f=await p.evaluate(()=>{delete P.tc;P.realm=2;const t=tcAll();P.eq.weapon=mkWeapon('검',1,0);P.st.qi+=200;recalc();
    const e={x:P.x+1,y:P.y,hp:1e9,maxHp:1e9,def:0,hm:0,d:{},burn:0,realm:2};const R=Math.random;Math.random=()=>.5;
    const hit=()=>{const h=e.hp;hitE(mkX(),e,1);return h-e.hp};const d0=hit();t.own.rage=1;const d1=hit();
    const src={d:{},atk:50,hm:0,realm:2,x:P.x,y:P.y};const hurt=()=>{P.inv=0;P.hp=P.maxHp;const h=P.hp;hurtP(100,src);return h-P.hp};
    Math.random=()=>.99;const g0=(t.own.rage=0,hurt());t.own.rage=1;const g1=hurt();t.own.rage=0;const low=()=>{P.hp=Math.round(P.maxHp*.2);P.inv=0;const h=P.hp;hurtP(100,src);return h-P.hp};const gl=low();t.own.undying=1;const g2=low()/gl*g0;Math.random=R;P.st.qi-=200;recalc();P.hp=P.maxHp;return{d0,d1,g0,g1,g2}});
  ok(`광폭: 한 방 ${f.d0}→${f.d1} (×${(f.d1/f.d0).toFixed(2)}), 받는 ${f.g0}→${f.g1}; 칠살불사 빈사 받는 ${f.g2}`,Math.abs(f.d1/f.d0-1.12)<.02&&Math.abs(f.g1/f.g0-1.1)<.03&&Math.abs(f.g2/f.g0-.7)<.03);
  // 6) 선천진기·무공 통달·절기
  const s=await p.evaluate(()=>{delete P.tc;const t=tcAll();const a=ARTS[P.cur]||art();const f0=a.forms[0];const q=formQi(f0);P.qi=0;const can0=tcSunCan(q);t.own.innate=1;P.hp=P.maxHp;const can1=tcSunCan(q);
    t.own.master=1;const u0=tcUltK(a);a.forms.forEach((f,i)=>tcForm(i,{}));const u1=tcUltK(a);tcUltDone();const u2=tcUltK(a);t.own.thrift=2;return{can0,can1,u0,u1,u2,fq:tcFqK()}});
  ok(`선천진기: 없으면 ${s.can0}, 있으면 ${s.can1}; 무공 통달 필살기 ×${s.u0}→${s.u1}→${s.u2}; 절기 2장 초식 내공 ×${s.fq}`,!s.can0&&s.can1&&s.u0===1&&s.u1===.5&&s.u2===1&&Math.abs(s.fq-.9)<1e-9);
  // 7) 세트 별호
  const y=await p.evaluate(()=>{delete P.tc;const t=tcAll();t.own={iron:1,vigor:1,light:1};P.fame=0;act('tc:byh:몸');const a=P.byh;act('tc:byh:몸');return{a,b:P.byh}});
  ok(`몸 세트 별호 「${y.a}」 → 내리면 '${y.b}'`,y.a==='철인'&&y.b==='');
  // 8) 적 카드: 두목은 경지만큼, 졸개는 없음
  const e=await p.evaluate(()=>{const B=mkMob('흑풍채주',P.x+3,P.y);const n=mkMob(Object.keys(MOBS).find(k=>!MOBS[k].boss&&!MOBS[k].elite&&!MOBS[k].villager&&!MOBS[k].passive),P.x+3,P.y+1);
    const r=mobRealm(B);return{bn:(B.tc||[]).length,want:GD.TCARD.foe.boss[r],nn:(n.tc||[]).length,names:tcFoeNames(B).join('·')}});
  ok(`두목 적 카드 ${e.bn}장 (${e.names}, 표 ${e.want}), 졸개 ${e.nn}장`,e.bn===e.want&&e.bn>0&&e.nn===0);
  // 9) 화면: 상태 칸 '카드' 표 → 가운데 카드 (연출 없이, v314) → 고르기 → 인물 창 칸
  await p.evaluate(()=>{delete P.tc;P.realm=0;const t=tcAll();for(let i=0;i<9;i++)t.got[i]=7;t.own={iron:1,rage:1,genius:1};t.pend=[{r:2,s:1,a:1}];mobs=[];paused=false;tcBadge(true)});await p.waitForTimeout(300);
  const ui0=await p.evaluate(()=>{const b=document.getElementById('tcb');return{vis:!!b&&!b.hidden,txt:b&&b.textContent,glow:document.getElementById('pstat').classList.contains('tc-on')}});
  await p.tap('#tcb',{force:true});await p.waitForTimeout(400);
  const ui1=await p.evaluate(()=>({n:document.querySelectorAll('#tcs .tcc').length,open:tcOpenNow(),paused}));
  await p.screenshot({path:require('path').resolve(__dirname,'shots/t224_tcard.png')});
  await p.tap('#tcs .tcc');await p.tap('#tcs [data-tc="ok"]');await p.waitForTimeout(1400);
  const ui2=await p.evaluate(()=>({own:Object.values(P.tc.own).reduce((a,b)=>a+b,0),open:tcOpenNow(),pend:P.tc.pend.length,paused}));
  await p.evaluate(()=>{openPanel('char')});const ui3=await p.evaluate(()=>{const t=document.getElementById('tccard');return t?t.textContent.slice(0,80):''});
  ok(`상태 칸 표 '${ui0.txt}' 반짝 ${ui0.glow} → 카드 창 ${ui1.n}장 (멈춤 ${ui1.paused}) → 고르고 닫힘 ${!ui2.open}, 고른 카드 ${ui2.own}장 · 인물 창 '${ui3}'`,ui0.vis&&ui0.glow&&ui1.n===3&&ui1.open&&ui1.paused&&!ui2.open&&ui2.own===4&&ui2.pend===0&&!ui2.paused&&ui3.includes('경지 카드'));
  // 10) 그림: 고리 점·세트 표시가 오류 없이 그려진다
  await p.evaluate(()=>{closePanels();P.tc.own={iron:1,vigor:1,light:1,rage:1,lone:1,blood:1,undying:1};P.hp=P.maxHp*.2;paused=false});await p.waitForTimeout(600);
  await p.screenshot({path:require('path').resolve(__dirname,'shots/t224_tcard_fx.png')});
  ok('세트·빈사 기운 그림 오류 없음',errs.length===0);
  if(errs.length){console.log('ERRORS');errs.slice(0,8).forEach(e=>console.log(' ',e))}
  await b.close();process.exit(0)})();
