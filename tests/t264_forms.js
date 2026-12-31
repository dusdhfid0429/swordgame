const {chromium}=require(process.env.PWPATH||'playwright');
const {pathToFileURL}=require('url'),path=require('path');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const url=file=>pathToFileURL(path.resolve(__dirname,'../dist/'+file+'.html')).href;
  await page.goto(url('gangho')+'?noacad');
  for(const action of ['new','side:정','cls:권','start'])await page.click('[data-s="'+action+'"]');
  await page.waitForFunction(()=>playing&&['technique','hand','motion'].every(sheetOk));
  console.log(await page.evaluate(()=>{
    playing=false;mobs=[];
    function reset(id,p=0){
      Object.assign(P,{cur:id,sex:'m',hp:5000,qi:5000,gcd:0,satk:0,sj:0,bA:null,hit:0,ultCast:null,target:null});
      P.arts[id]={p,f:ARTS[id].forms.map(()=>1)};P.fcd.fill(0);P.eq.weapon=null;
      sched=[];projs=[];fx=[];
    }
    function tick(dt){
      time+=dt;P.satk-=dt;
      for(const q of sched)q.t-=dt;
      const due=sched.filter(q=>q.t<=0);sched=sched.filter(q=>q.t>0);due.forEach(q=>q.f());
    }
    function check(key,i){
      const f=heroMotionFrame(heroFrame(),heroCls());
      if(key?f[4]!=='technique'||f[0]!==sheetClip('technique',key).f[i]:f[4]==='technique')
        throw Error(JSON.stringify({key,i,f,cur:P.cur,satk:P.satk,idx:formMotion?.index}));
      drawFighter(P,true);
    }
    for(const [id,rows] of Object.entries({base:[['punch',3],['chain',2,5],['sweep',5]],사권0:[['palm',2,4],['scatter',4],['arc',4],['press',5],['draw',4]]})){
      for(const [i,[key,j,k]] of rows.entries()){
        reset(id);
        if(!useForm(i))throw Error(key);
        tick(.001);check(key,j);
        if(k){tick(.06);check(key,j+1);tick(.04);check(key,k)}
        tick(1);check();
      }
      reset(id);const a=art(),key=id==='base'?'tornado':'ult',j=id==='base'?6:3;
      ultCastStart(a,1,null);check(key,0);P.ultCast.t=P.ultCast.dur-.001;check(key,j-1);
      ultBreak('test');check();
      ultCastStart(a,1,null);ultCastEnd();tick(.001);check(key,j);
      if(id!=='base'){tick(.15);check(key,6);tick(.03);check(key,7);if(!projs.length)throw Error('발사 누락')}
    }
    reset('사권0',100);useForm(0);tick(.001);check('palm',2);tick(.1);check('palm',4);tick(.1);check('palm',2);
    reset('base');useForm(1);tick(.001);heroAtk();tick(.1);check();
    reset('base');P.sex='f';useForm(0);check();
    reset('base');const f=art().forms[0];
    beginForm(art(),0,{...f,p:'arc'},mkX());check();
    useForm(0);check('punch',3);P.hit=.2;check();P.hit=0;check();
    reset('base');const sheet=SHEETS.technique;
    delete SHEETS.technique;useForm(0);check();SHEETS.technique=sheet;
    reset('사권0');useForm(0);tick(.001);check('palm',2);
    P.cur='base';tick(.1);check();
    reset('base');useForm(0);P.sj=.2;P.sjMax=.4;check();P.sj=0;check();
    return 'PASS 10개 초식, 극성 추가타, 시전 중단, 이전 예약타, 여성 및 피격';
  }));
  await page.goto(url('fxview'));
  await page.waitForFunction(()=>window.FXV&&sheetOk('technique')&&P);
  await page.evaluate(()=>{
    P.sex='m';FXV.useArtFx('base',0);
    if(heroMotionFrame(heroFrame(),heroCls())[4]!=='technique')throw Error('fxview');
  });
  if(errors.length)throw Error(errors.join('\n'));
  console.log('PASS fxview');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
