// 지역·전투 음악 선택과 병기·초식 소리 재료를 확인한다.
const {chromium}=require(process.env.PWPATH||'playwright');
(async()=>{
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
  try{
    await p.goto('file://'+require('path').resolve(__dirname,'../dist/gangho.html')+'?noacad');
    await p.tap('[data-s="new"]');await p.tap('[data-s="side:정"]');await p.tap('[data-s="cls:검"]');await p.tap('[data-s="start"]');
    const r=await p.evaluate(()=>{
      const out={},reg=REG,duel=G.duel,med=P.medit,ct=MUS.combatT,bt=MUS.bossT,oldM=mobs,px=P.x,py=P.y;
      try{
        mobs=[];MUS.combatT=MUS.bossT=-Infinity;G.duel=false;P.medit=false;
        REG='gaebong';P.x=20;P.y=20;out.town=musWant()==='town';
        P.x=5;P.y=33;out.forest=musWant()==='forest';
        REG='sungsan';out.mountain=musWant()==='mountain';
        REGIONS.audioTest={name:'시험 동굴',cave:{},theme:'dark'};REG='audioTest';out.cave=musWant()==='cave';
        REGIONS.audioTest={name:'시험 사막',theme:'desert'};out.desert=musWant()==='desert';
        const e=mkMob('늑대',P.x+2,P.y);e.aggro=true;mobs=[e];out.battle=musWant()==='battle';
        e.d={...e.d,boss:1};out.boss=musWant()==='boss';
        G.duel=true;out.duel=musWant()==='duel';REG=FIELD_ID;out.war=musWant()==='war';
        G.duel=false;mobs=[];REG='sungsan';MUS.combatT=MUS.bossT=-Infinity;P.medit=true;
        out.cultivate=musWant()==='cultivate';
        out.profiles=Object.values(MODES).every(m=>m.mel.length&&m.rhythm.every(n=>n>=0&&n<32)&&m.sc.length===5);
        out.weapons=Object.keys(SFX_WEAP).every(k=>SFX_WEAP[k].air>0)&&Object.keys(SFX_WEAP).length===11;
        return out;
      }finally{REG=reg;G.duel=duel;P.medit=med;P.x=px;P.y=py;mobs=oldM;MUS.combatT=ct;MUS.bossT=bt;delete REGIONS.audioTest}
    });
    for(const [n,v] of Object.entries(r))ok(n,v);
    const sounds=await p.evaluate(()=>{
      const oldTone=tone,oldNoise=noise,oldFlute=flute,oldPluck=pluck,oldDrum=drum,oldAllow=sndFxAllow;
      let calls=0;try{
        sndFxAllow=()=>true;tone=noise=flute=pluck=drum=()=>calls++;
        for(const k of Object.keys(SFX_WEAP)){sndWeapon(k,'air');sndWeapon(k,'impact');sndWeapon(k,'crit')}
        for(const p of ['melee','multi','arc','circle','proj','rain','chain','drop','pull'])sndCast({p},'검','화');
        for(const k of ['암기','독공','점혈'])sndSpecial(k);
        return calls>70;
      }finally{tone=oldTone;noise=oldNoise;flute=oldFlute;pluck=oldPluck;drum=oldDrum;sndFxAllow=oldAllow}
    });
    ok('병기·초식·특수 효과음 합성',sounds);
    const cast=await p.evaluate(()=>{
      const original=sndCast,weapon=P.eq.weapon,seen=[];try{
        sndCast=(f,c,el)=>{seen.push({p:f.p,c,el});return original(f,c,el)};
        P.eq.weapon=null;
        const a=art();A(a.id).f[0]=true;P.fcd[0]=0;P.gcd=0;P.qi=P.maxQi;
        const used=useForm(0,true);
        return {ok:used&&seen.length===1&&seen[0].c===a.cls,used,seen,cls:a.cls,has:hasWeaponFor(a.cls),qi:P.qi};
      }finally{sndCast=original;P.eq.weapon=weapon}
    });
    ok('실제 초식 발동에서 병기와 속성을 전달 '+(!cast.ok?JSON.stringify(cast):''),cast.ok);
  }catch(e){console.log('FAIL '+e.stack)}
  console.log(errors.length?'ERRORS\n'+errors.join('\n'):'no console errors');await b.close();
})();
