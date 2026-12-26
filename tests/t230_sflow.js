// v317 정세 사건 = NPC 퀘스트 흐름 (동훈님 2026-12-17): 서신 → 부른 사람에게서 맡기 → 현장 살피기 → 갈림길 → 현장 임무 → 부른 사람에게 보고.
// 사건 적은 플레이어가 있는 아무 맵(장문인 집무실 등)에서 나오지 않는다. 현장·글은 이번 생의 세상(점령·지난 대전 승자)과 생 번호로 달라진다.
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:760}});const errs=[];
  p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});p.on('dialog',d=>d.accept());
  const ok=(name,v)=>console.log((v?'PASS ':'FAIL ')+name);
  const shot=n=>p.screenshot({path:require('path').resolve(__dirname,'shots/t230_'+n+'.png')});
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="cls:검"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(300);
  // 1. 화산파 제자가 본산 장문인 전각 안에 있을 때 ev1이 열린다: 적은 하나도 안 나오고, 서신과 함께 부른 사람은 본산 사람 (2026-12-26: 혈교 일은 집법 장로)
  const a=await p.evaluate(async()=>{P.sect='hwasan';P.srank={hwasan:1};const l=sflLoc('hq_hwasan',n=>n.hq==='hwasan');enterRegion(l.reg,l.n.x,l.n.y+2);P.reg=REG;
    const m0=mobs.filter(m=>m.hp>0&&m.aggro).length;P.age=20;lastYear=19;update(.1);await new Promise(r=>setTimeout(r,1500));update(.05);
    const e=evOf('ev1'),f=sflOf(e);return{open:P.story.open,st:f.st,caller:f.c.n,creg:f.c.reg,reg:REG,place:f.p,new:mobs.filter(m=>m.hp>0&&m.aggro).length-m0,story:mobs.filter(m=>m.story||m.sfp).length,ban:$('banner').textContent,log:$('log').textContent.includes('사람을 보내왔다')}});
  ok(`장문인 전각(${a.reg})에서 ev1: 덤비는 적 +${a.new}, 사건 적 ${a.story} · 서신 "${a.ban}" · 부른 사람 ${a.caller} (${a.creg}) · 현장 ${a.place}`,
    a.open==='ev1'&&a.st==='call'&&a.new===0&&a.story===0&&/서신/.test(a.ban)&&a.log&&/화산파 집법 장로/.test(a.caller)&&/^in_hq_hwasan/.test(a.creg)&&a.place&&a.place!==a.reg);
  // 2. 장문인 대화: 사건 글·세력의 눈·'맡는다'. 정세 창엔 고르기 단추가 아직 없다
  const t=await p.evaluate(()=>{const f=sflOf(evOf('ev1')),l=sflLoc(f.c.reg,n=>sflIsCaller(f.c,n));openNpc(l.n);const o={card:$('win').innerText.includes('혈교의 그림자'),take:!!document.querySelector('[data-act="sfltake:ev1"]')};
    closePanels();openPanel('story');o.pick=document.querySelectorAll('[data-act^="spick:"]').length;o.wait=$('wbody').innerText.includes('현장을 살핀 뒤');closePanels();
    act('spick:ev1:0');o.early=P.story.pick.ev1==null;openNpc(l.n);act('sfltake:ev1');o.st=f.st;closePanels();return o});
  await shot('caller');
  ok(`장문인 대화 카드 ${t.card} 맡기 ${t.take} · 정세창 고르기 ${t.pick} (기다림 ${t.wait}) · 미리 못 고름 ${t.early} → ${t.st}`,t.card&&t.take&&t.pick===0&&t.wait&&t.early&&t.st==='probe');
  // 3. 길잡이 화살표가 현장 쪽을 가리킨다 (다른 맵이면 출입구·가장자리)
  const m=await p.evaluate(()=>{const L=sflMarks();return{n:L.length,l:L[0]&&L[0].l}});
  ok(`화살표 ${m.n}개 '${m.l}'`,m.n===1&&/^정세 · /.test(m.l));
  // 4. 현장에 들어서면 지키는 적 둘. 꺾으면 갈림길이 열리고 정세 창이 뜬다
  const r=await p.evaluate(async()=>{const e=evOf('ev1'),f=sflOf(e);enterRegion(f.p,20,20);P.reg=REG;P.x=20;P.y=20;runHooks('regionLoaded',REG);
    // 지키는 적은 덤벼 오므로 나타난 바로 그때 거리를 잰다 (오래 기다리면 이미 다가와 있다)
    for(let i=0;i<36&&!mobs.some(x=>x.sfp==='ev1');i++)await new Promise(r=>setTimeout(r,50));
    const pm=mobs.filter(x=>x.sfp==='ev1');const o={reg:REG,n:pm.length,kind:pm[0]&&pm[0].kind,far:pm.every(x=>dist(x,P)>=6)};for(const x of pm){x.hp=1;damage(x,5,0,0,P)}
    await new Promise(r=>setTimeout(r,1200));o.st=f.st;o.panel=panel;o.btn=!!document.querySelector('[data-act="spick:ev1:0"]');o.clue=f.clue||'';o.clueCard=!!document.querySelector('#wbody .sflclue');return o});
  await shot('choose');
  ok(`현장 ${r.reg}: 지키는 ${r.kind} ${r.n}명 (떨어져 나옴 ${r.far}) → ${r.st}, 정세 창 ${r.panel} 고르기 ${r.btn} · 단서 '${r.clue.slice(0,16)}…' 카드 ${r.clueCard}`,r.n===2&&r.kind==='혈교무인'&&r.far&&r.st==='choose'&&r.panel==='story'&&r.btn&&r.clue.length>10&&r.clueCard);
  // 5. 고르면 현장에서 임무 적이 나온다. 다 잡아도 정세 창·임무 창에선 보고 못 하고, 장문인에게 가야 끝난다
  const q=await p.evaluate(async()=>{act('spick:ev1:0');await new Promise(r=>setTimeout(r,700));const e=evOf('ev1'),f=sflOf(e),q=P.quests.find(q=>q.story==='ev1');const o={st:f.st,reg:q.reg===REG,foes:mobs.filter(x=>x.story==='ev1').length};
    q.have=q.cnt;closePanels();openPanel('story');o.noBtn=!document.querySelector('[data-act^="qdone:"]');o.guide=$('wbody').innerText.includes('보고');closePanels();
    const qi=P.quests.indexOf(q);act('qdone:'+qi);o.still=P.quests.includes(q);o.mark=(sflMarks()[0]||{}).l;
    const l=sflLoc(f.c.reg,n=>sflIsCaller(f.c,n));enterRegion(l.reg,l.n.x,l.n.y+2);P.reg=REG;const pw=G.W.pow.정;openNpc(l.n);const btn=document.querySelector('[data-act^="qdone:"]');o.btn=!!btn;if(btn)act(btn.dataset.act);
    o.done=!P.quests.includes(q)&&P.story.done.ev1===true&&f.st==='done';o.pw=G.W.pow.정-pw;return o});
  ok(`고름 → ${q.st}, 현장 임무 ${q.reg} 적 ${q.foes} · 정세창 보고 단추 없음 ${q.noBtn} 안내 ${q.guide} · 임무창 보고 막힘 ${q.still} · 화살표 '${q.mark}' · 장문인에게 보고 ${q.btn} → 끝 ${q.done} (정파 힘 +${q.pw})`,
    q.st==='branch'&&q.reg&&q.foes>=3&&q.noBtn&&q.guide&&q.still&&/보고/.test(q.mark||'')&&q.btn&&q.done&&q.pw>0);
  // 6. 다음 사건의 서신은 지난 일을 이어 말한다. 손대지 않으면 그다음 사건이 올 때 흘러가고 현장 적도 치운다
  const n=await p.evaluate(()=>{P.age=20.5;update(.1);const e=evOf('ev2'),f=sflOf(e);const o={open:P.story.open,prev:f.prev&&f.prev.c,line:$('log').textContent.includes('지난 일(혈교의 그림자')};
    f.st='probe';mobs.push(Object.assign(mkMob('산적',P.x+5,P.y),{sfp:'ev2'}));P.age=21;update(.1);o.auto=P.story.pick.ev2;o.st=f.st;o.left=mobs.filter(x=>x.sfp==='ev2').length;o.next=P.story.open;return o});
  ok(`ev2 서신이 지난 선택(${n.prev})을 잇는다 ${n.line} · 미루면 흘러감(${n.auto}, ${n.st}) 현장 적 ${n.left} · 다음 ${n.next}`,n.open==='ev2'&&n.prev==='토벌에 나선다'&&n.line&&n.auto===4&&n.st==='done'&&n.left===0&&n.next==='ev3');
  // 7. 이번 생의 세상이 현장과 글을 바꾼다: 정파 본산이 점령당해 있으면 ev1 현장은 그 산문, 글은 '점령당한 정파 본산'
  const w=await p.evaluate(()=>{const e=evOf('ev1'),c=sflCaller(),D=SFL.EV.ev1;const base=sflPlace(D.place,e,c);G.occ.hwasan={by:'마',y:1,life:1};const occ=sflPlace(D.place,e,c),vary=sflVary(e);delete G.occ.hwasan;
    const lv=G.lives;const regs=new Set();for(let i=0;i<6;i++){G.lives=i;regs.add(sflPlace(D.place,e,c).reg)}G.lives=lv;
    G.wars.push({life:0,won:['마'],lost:['정']});const vm=sflVary(e);G.wars.pop();return{base:base.reg,occ:occ.reg,vary,vm,regs:[...regs]}});
  ok(`ev1 현장: 평소 ${w.base} · 화산 점령 시 ${w.occ} '${w.vary.slice(0,20)}…' · 마교 승리 뒤 '${w.vm.slice(0,20)}…' · 생마다 현장 ${w.regs.join(',')}`,
    /^lm_henan/.test(w.base)&&w.occ==='hq_hwasan_gate'&&/점령당한/.test(w.vary)&&/마교가 천하를 쥔/.test(w.vm)&&w.regs.length>=2);
  // 8. 문파가 없으면(또는 점령·봉문) 가까운 성도의 세력 연락관이 부른다
  const c=await p.evaluate(()=>{P.sect=null;const a=sflCaller();P.sect='hwasan';G.seal.hwasan={y:1};const b=sflCaller();delete G.seal.hwasan;return{a:a.n,ak:a.k,b:b.n}});
  ok(`문파 없음 → ${c.a} (${c.ak}) · 봉문 중 → ${c.b}`,/정의맹 연락관/.test(c.a)&&c.ak==='fac'&&/정의맹 연락관/.test(c.b));
  // 9. v318: 장문인이 전각 안에 있는 문파(남궁세가 창궁전 내전)라도 2막 사건(기본 규칙 lmR:caller)의 현장은 집무실이 아니라 본산이 있는 성의 명소
  const k=await p.evaluate(()=>{const out=[];for(const sid of['namgung','emei','kunlun']){if(!SECTS[sid])continue;P.sect=sid;const c=sflCaller();const e={id:'b2_정_0'};const pl=sflPlace(SFL.default.place,e,c);out.push({sid,creg:c.reg,p:pl.reg,pv:provOf(pl.reg),hpv:provOf('hq_'+sid)})}P.sect='hwasan';return out});
  ok(`2막 현장: ${k.map(o=>`${o.sid} 부른 곳 ${o.creg} → 현장 ${o.p}`).join(' · ')}`,k.length>0&&k.every(o=>o.p!==o.creg&&/^lm_/.test(o.p)&&o.pv===o.hpv));
  // 10. 2026-12-26 정세 다듬기: 사건마다 부르는 사람이 다르고(맹 일은 맹 대장로, 봉문은 장문인), 현장이 하나뿐이던 사건도 생마다 바뀌고, 현장이 박힌 글은 그 현장 이름을 쓴다. 지난 선택을 잇는 정세 줄
  const v=await p.evaluate(()=>{P.sect='hwasan';const nm=id=>sflCaller(evOf(id)).n,o={ev4:nm('ev4'),ev5:nm('ev5'),ev8:nm('ev8'),ev2:nm('ev2')};const lv=G.lives;
    for(const id of['ev3','ev5','ev7','ev8']){const e=evOf(id),c=sflCaller(e),set=new Set();for(let i=0;i<8;i++){G.lives=i;set.add(sflPlace(SFL.EV[id].place,e,c).reg)}o[id+'n']=set.size}G.lives=lv;
    const e=evOf('ev3'),f=sflOf(e);const keep=f;P.story.fl.ev3={st:'probe',p:'lm_hebei_1',c:{k:'sect',hq:'hwasan',n:'x',reg:'hq_hwasan'}};o.t3=sflEvText(e);o.t3ok=o.t3.includes(REGIONS.lm_hebei_1.name);if(keep)P.story.fl.ev3=keep;else delete P.story.fl.ev3;
    const pk=P.story.pick.ev1;P.story.pick.ev1=2;o.vary2=sflVary(evOf('ev2'));P.story.pick.ev1=pk;return o});
  ok(`부르는 사람: 봉문 ${v.ev4} · 사파 분열 ${v.ev5} · 본산 침공 ${v.ev8} · 마교 사신 ${v.ev2} | 생 8번 현장 수 대회 ${v.ev3n} 분열 ${v.ev5n} 칙령 ${v.ev7n} 침공 ${v.ev8n} | 대회 글 '${v.t3.slice(0,22)}' | 혈교에 길 터 준 뒤 '${v.vary2.slice(0,18)}…'`,
    /장문인/.test(v.ev4)&&/정의맹 대장로/.test(v.ev5)&&/호법/.test(v.ev8)&&/지객/.test(v.ev2)&&v.ev3n>=2&&v.ev5n>=2&&v.ev7n>=2&&v.ev8n>=2&&v.t3ok&&/길을 터 준/.test(v.vary2));
  if(errs.length){console.log('ERRORS');errs.forEach(e=>console.log(' ',e))}else console.log('no console errors');
  await b.close();process.exit(errs.length?1:0)})();
