// v310 경지 카드 밸런스 시뮬: sim_balance.js 표준 플레이어(정파 검객, 벽 앞 외공) + 카드 빌드 셋(없음·아무렇게나·가장 센 조합)이 같은 경지 보스·윗경지 정예·윗경지 보스와 싸운다.
// 카드 수 = 그 경지 벽 앞까지 고른 장 수 (경지 r이면 3r+2). 적 카드 켬/끔도 비교한다.
// 쓰는 법: PWPATH=$(npm root -g)/playwright node tests/sim_tcard.js [-n 8] [-r 1,2,3,4,5,6] [--json 파일]
const {chromium}=require(process.env.PWPATH||'playwright');
const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf(k);return i<0?d:args[i+1]};
const RUNS=+opt('-n',8),REALMS=opt('-r','1,2,3,4,5,6').split(',').map(Number),JSON_OUT=opt('--json',null),D=+opt('-d',1);
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:760}});const errs=[];
  p.on('dialog',d=>d.accept());p.on('pageerror',e=>errs.push('PE '+e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');await p.waitForFunction(()=>typeof loadRegion==='function');
  await p.evaluate(()=>localStorage.clear());await p.click('[data-s="new"]');await p.click('[data-s="side:정"]');await p.click('[data-s="cls:검"]');await p.click('[data-s="start"]');await p.waitForFunction(()=>playing);await p.waitForTimeout(400);
  await p.evaluate(()=>{regionJump('war_field',20.5,24.5);mobs=[];allies=[];paused=true;P.mats={};P.eq.armor=P.eq.acc=P.eq.boots=null;
    window.SIM={dead:false,lost:0};const h0=hurtP;hurtP=function(dm,src){const hp=P.hp;P.hp=hp+1e6;h0(dm,src);const lost=hp+1e6-P.hp;SIM.lost+=lost;P.hp=hp-lost;if(P.hp<=0){SIM.dead=true;P.hp=1}};
    saveGame=()=>{};showBanner=()=>{};log=()=>{};
    window.simArt=Object.keys(ARTS).find(k=>ARTS[k].side==='정'&&ARTS[k].cls==='검'&&(ARTS[k].grade||0)===0&&k!=='base');
    // 싸움에 센 순서 (가장 센 조합 빌드가 이 순서로 고른다)
    const BEST=['rage','horde','undying','chain','blood','dense','iron','strike','pierce','vigor','lone','swift','vessel','thrift','gale','ghost','master','innate','cornered','slayer','heal','light'];
    window.simCards=function(r,mode){P.tc=null;delete P.tc;const t=tcAll();t.pend=[];t.got={};t.own={};t.wl=[];if(mode==='none')return t;
      for(let rr=0;rr<=r;rr++){if(rr>0)t.pend.push({r:rr,s:3});t.pend.push({r:rr,s:1},{r:rr,s:2})}
      t.seed=(Math.random()*4294967296)>>>0;
      while(t.pend.length){const o=tcRoll(t.pend[0]);t.opt=o;let id;
        if(mode==='rand')id=o[Math.floor(Math.random()*o.length)];else{id=o.slice().sort((a,b)=>{const ia=BEST.indexOf(a),ib=BEST.indexOf(b);return(ia<0?99:ia)-(ib<0?99:ib)})[0];
          if(BEST.indexOf(id)<0&&t.rr<tcRrMax()){t.rr++;t.opt=null;continue}}
        tcPick(id)}
      return t};
    window.simPlayer=function(r,mode){const thr=[32,42,54,68,84,102,122][r],base=P.base,sum=base.str+base.end+base.agi+base.qi,add=(thr-sum)/4;
      for(const k of['str','end','agi','qi'])P.st[k]=base[k]+add;P.realm=r;P.qiBonus=Math.max(0,REALM_QI[r]-80);P.enl=0;P.inj=0;P.buff={atk:0,hm:0,crit:0,ult:0};P.pas={};P.life=999;
      const a=ARTS[simArt],n=[2,3,4,5,5,5,5][r],pm=[10,30,50,70,90,100,100][r];P.arts={base:{p:pm,f:[true,true,true]}};P.arts[simArt]={p:pm,f:a.forms.map((f,i)=>i<n)};P.cur=simArt;P.mode='auto';
      simCards(r,mode);
      if(P.eq.weapon)P.eq.weapon.dur=P.eq.weapon.maxDur;recalc();P.hp=P.maxHp;P.qi=P.maxQi;P.fcd=[0,0,0,0,0,0];P.gcd=P.bcd=P.ucd=0;P.chain={last:-1,t:-9,sum:0,n:0};P.poison=0;P.inv=0;P.perch=null;P.leap=null;P.medit=false;P.chan=null;P.path=null;P.ride=null;P.run=false};
    window.simFight=function(r,tier,mode,foe){G.diff=window.SIMD;simPlayer(r,mode);SIM.lost=0;P.x=20.5;P.y=24.5;P.age=20;lastYear=20;G.cal=20;G.war=null;SIM.dead=false;mobs=[];eprojs=[];projs=[];sched=[];fx=[];texts=[];drops=[];
      const e=mkMob('산적',21.7,24.5),up=tier.endsWith('1')?1:0;e.d={...e.d,elite:tier[0]==='e'?1:0,boss:tier[0]==='b'||tier[0]==='c'?1:0};e.realm=Math.min(6,r+up);if(tier[0]==='c')e.chief=1;scaleMob(e);
      delete e.tc;if(foe)tcFoeGive(e);else e.tc=null;e.aggro=true;e.tgt=null;e.home={x:21.7,y:24.5};mobs.push(e);P.target=e;
      const hp0=P.hp,ehp=e.maxHp;let t=0,dt=.05;while(t<90&&e.hp>0&&!SIM.dead){update(dt);t+=dt;if(mobs.indexOf(e)<0&&e.hp>0)mobs.push(e)}
      return{win:e.hp<=0&&!SIM.dead,t,loss:Math.max(0,hp0-P.hp)/hp0,n:Object.values(P.tc.own).reduce((a,b)=>a+b,0)}};
    // 힘 재기: 적 생명을 끝없이 두고 20초 동안 내 초당 피해와 받는 초당 피해(내 최대 생명 대비)를 잰다
    window.simProbe=function(r,mode,foe,chief){G.diff=window.SIMD;simPlayer(r,mode);SIM.lost=0;P.x=20.5;P.y=24.5;P.age=20;lastYear=20;G.cal=20;G.war=null;SIM.dead=false;mobs=[];eprojs=[];projs=[];sched=[];fx=[];texts=[];drops=[];
      const e=mkMob('산적',21.7,24.5);e.d={...e.d,elite:0,boss:1};e.realm=r;if(chief)e.chief=1;scaleMob(e);delete e.tc;if(foe)tcFoeGive(e);else e.tc=null;e.aggro=true;e.home={x:21.7,y:24.5};e.hp=e.maxHp=1e9;mobs.push(e);P.target=e;
      const mh=P.maxHp;let t=0,dt=.05;while(t<20){update(dt);t+=dt;if(P.hp<P.maxHp*.3)P.hp=P.maxHp;if(mobs.indexOf(e)<0)mobs.push(e)}
      return{dps:(1e9-e.hp)/20,tk:SIM.lost/20/mh}};
  });
  await p.evaluate(d=>{window.SIMD=d},D);
  if(args.includes('--foe')){for(const r of REALMS)for(const ch of[0,1]){const m={};for(const foe of[0,1]){const a=await p.evaluate(({r,foe,ch,n})=>{const L=[];for(let i=0;i<n;i++)L.push(simProbe(r,'rand',foe,ch));return L},{r,foe,ch,n:RUNS});
        m[foe]={dps:a.reduce((s,x)=>s+x.dps,0)/a.length,tk:a.reduce((s,x)=>s+x.tk,0)/a.length}}
      const d=m[1].dps/m[0].dps,h=m[0].tk/m[1].tk;console.log(`경지 ${r} ${ch?'장문인급':'두목'} 적 카드: 내 피해 ×${d.toFixed(2)} 내 버팀 ×${h.toFixed(2)} → 내 전투력 ×${Math.sqrt(d*h).toFixed(2)}`)}
    await b.close();process.exit(0)}
  if(args.includes('--probe')){const out=[];for(const r of REALMS){const res={};for(const mode of['none','rand','best']){const a=await p.evaluate(({r,mode,n})=>{const L=[];for(let i=0;i<n;i++)L.push(simProbe(r,mode,0));return L},{r,mode,n:RUNS});
        res[mode]={dps:a.reduce((s,x)=>s+x.dps,0)/a.length,tk:a.reduce((s,x)=>s+x.tk,0)/a.length}}
      const f=m=>{const d=res[m].dps/res.none.dps,h=res.none.tk/res[m].tk;return{d,h,pw:Math.sqrt(d*h)}};const R={r,rand:f('rand'),best:f('best')};out.push(R);
      console.log(`경지 ${r}: 아무렇게나 피해 ×${R.rand.d.toFixed(2)} 버팀 ×${R.rand.h.toFixed(2)} → 전투력 ×${R.rand.pw.toFixed(2)} | 가장 센 조합 피해 ×${R.best.d.toFixed(2)} 버팀 ×${R.best.h.toFixed(2)} → ×${R.best.pw.toFixed(2)}`)}
    if(JSON_OUT)require('fs').writeFileSync(JSON_OUT,JSON.stringify(out,null,1));await b.close();process.exit(0)}
  const out=[];const TIERS=[['b','같은 경지 보스'],['e1','윗경지 정예'],['b1','윗경지 보스'],['c','같은 경지 장문인급']];
  for(const r of REALMS)for(const[tier,tn]of TIERS)for(const foe of[0,1])for(const mode of['none','rand','best']){
    if(!foe&&mode!=='none'&&tier!=='b')continue;
    const rows=await p.evaluate(({r,tier,mode,foe,n})=>{const a=[];for(let i=0;i<n;i++)a.push(simFight(r,tier,mode,foe));return a},{r,tier,mode,foe,n:RUNS});
    const win=rows.filter(x=>x.win).length/rows.length,loss=rows.reduce((s,x)=>s+x.loss,0)/rows.length,t=rows.reduce((s,x)=>s+x.t,0)/rows.length,cn=rows[0].n;
    const row={r,tier,foe,mode,win:+win.toFixed(2),loss:+loss.toFixed(2),t:+t.toFixed(1),cards:cn};out.push(row);
    console.log(`경지 ${r} ${tn} 적카드 ${foe?'켬':'끔'} ${mode}(${cn}장): 승 ${Math.round(win*100)}% 손실 ${Math.round(loss*100)}% ${row.t}s`)}
  if(JSON_OUT)require('fs').writeFileSync(JSON_OUT,JSON.stringify(out,null,1));
  if(errs.length){console.log('ERRORS');errs.slice(0,10).forEach(e=>console.log(' ',e))}
  await b.close();process.exit(0)})();
