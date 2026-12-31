const {chromium}=require(process.env.PWPATH||'playwright');
const {pathToFileURL}=require('url'),path=require('path');
// 렌더러의 첫 접촉 장을 3단계 원화의 기준과 별도로 대조한다.
const read=file=>require('fs').readFileSync(path.resolve(__dirname,'..',file),'utf8');
const book=JSON.parse(read('docs/phase3/motions.js').split('=').slice(1).join('=').trim().replace(/;$/,''));
for(const [key,[clip,frames]] of Object.entries(JSON.parse(read('data/anim.json')).ANIM.strikes)){
  const motion=book.motions[({punch:'cross',pair:'jab',kick:'front',arc:'sweep'})[key]||key];
  if(motion.source!==clip||frames[0]!==motion.contact)throw Error('접촉 기준 불일치 '+key);
}
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await b.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(path.resolve(__dirname,'../dist/gangho.html')).href+'?noacad');
  for(const a of ['new','side:정','cls:권','start'])await p.click('[data-s="'+a+'"]');
  await p.waitForFunction(()=>playing&&sheetOk('technique')&&sheetOk('hand'));
  console.log(await p.evaluate(()=>{
    playing=false;
    const arts=Object.values(ARTS).filter(a=>a.cls==='권'&&a.forms),x=P.x,y=P.y;
    let cases=0,events=0,where='';
    function ok(v,msg){if(!v)throw Error(where+' '+msg)}
    ok(arts.length===173,'무공 수');
    const contact=formContact;
    formContact=(X,k)=>{
      const m=formMotion,prev=m?.index;
      contact(X,k);
      ok(m&&m.index===prev+1,k+' 접촉 누락');
      const pose=heroMotionFrame(heroFrame(),heroCls());
      ok(pose[4]==='technique'&&pose[0]===m.c.f[(m.frames||m.beats[m.index])[0]],k+' 표시 누락');
      events++;
    };
    for(const a of arts)for(const i of [...a.forms.keys(),'ult'])for(const mast of [0,100]){
      where=[a.id,i,mast].join('/');
      Object.assign(P,{x,y,cur:a.id,sex:'m',hp:1e6,qi:1e6,gcd:0,satk:0,sj:0,hit:0,ultCast:null,bA:null,moving:false});
      P.arts[a.id]={p:mast,f:a.forms.map(()=>1)};P.fcd.fill(0);P.eq.weapon=null;
      fx=[];texts=[];projs=[];sched=[];
      mobs=Array.from({length:9},(_,j)=>Object.assign(mkMob('산적',x+.6+j*.15,y),{hp:1e7,maxHp:1e7,duel:1}));
      P.target=mobs[0];
      const before=events,ult=i==='ult',f=ult?a.ult:a.forms[i];
      const steps=ult?f.steps:[f];
      if(ult)ultFire(a,1,P.target);else ok(useForm(i),'실행 실패');
      const dt=1/60;
      for(let j=0;j<110&&sched.length;j++){
        time+=dt;P.satk-=dt;
        for(const q of sched)q.t-=dt;
        const due=sched.filter(q=>q.t<=0);sched=sched.filter(q=>q.t>0);due.forEach(q=>q.f());
        heroMotionFrame(heroFrame(),heroCls());
      }
      const count=steps.reduce((n,s)=>n+(s.p==='blinkMulti'?s.cnt+(mast?1:0):
         (s.hits||1)+(s.p==='multi'&&mast?1:0)),0);
      ok(events-before===count,'판정 수 '+(events-before)+'/'+count);
      ok(!formBinding(a,i,{...f,n:f.n+'?'},0),'이름 변경');
      if(!ult)ok(!formBinding(a,i,{...f,p:'unknown'},0),'판정 변경');
      else ok(!formBinding(a,i,{...f,steps:[...steps,steps[0]]},0),'필살기 변경');
      cases++;time+=3;
    }
    ok(cases===2014,'초식 수');
    formContact=contact;
    const a=arts.find(a=>a.forms.some(f=>f.p==='blinkMulti'));
    const i=a.forms.findIndex(f=>f.p==='blinkMulti');
    P.cur=a.id;P.gcd=0;P.fcd.fill(0);P.qi=1e6;sched=[];
    mobs=[0,1,2].map(j=>Object.assign(mkMob('산적',P.x+.4+j,P.y),{hp:1e6,duel:1}));
    P.target=mobs[0];ok(useForm(i),'축지 시작');
    mobs[1].hp=0;
    for(const q of sched.slice())q.f();
    ok(formMotion.index===1,'사라진 대상에 축지');
    heroAtk();for(const q of sched.slice())q.f();
    ok(!formMotion,'이전 축지 콜백이 새 공격 덮음');
    return 'PASS 맨손 173종 '+cases+'회 실행, 접촉 '+events+'회';
  }));
  if(errors.length)throw Error(errors.join('\n'));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
