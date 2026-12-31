const { chromium } = require(process.env.PWPATH || 'playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const fs = require('fs');
const assert = require('assert/strict');
function verifyImages(){
  const root=path.resolve(__dirname,'..');
  const html=fs.readFileSync(path.join(root,'dist/gangho.html'),'utf8');
  const source=fs.readFileSync(path.join(root,'src/r_sheet.js'),'utf8');
  const unpack=require('vm').runInNewContext('('+source.match(/function unpackImage[^]*?\n}/)[0]+')',{btoa});
  let count=0;
  for(const [,type,key,data] of html.matchAll(/<script class="(sh|pt)" data-k="([^"]+)" type="text\/plain">([^<]+)<\/script>/g)){
    const folder=type==='pt'?'paint':key.replace(/_f$/,'');
    const uri=unpack(data),ext=uri.slice(11,uri.indexOf(';'));
    const original=fs.readFileSync(path.join(root,'assets',folder,key+'.'+ext));
    assert.ok(original.equals(Buffer.from(uri.split(',')[1],'base64')),key);
    count++;
  }
  assert.ok(count>0);
  console.log('PASS 이미지 원본과 일치',count);
}
(async()=>{
  verifyImages();
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage({viewport:{width:900,height:700}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/gangho.html')).href+'?noacad');
    for(const action of ['new','side:정','cls:권','start'])await page.click('[data-s="'+action+'"]');
    await page.waitForFunction(()=>playing&&['motion','hand','legacy'].every(sheetOk));
    console.log(await page.evaluate(()=>{
      playing=false;mobs=[];
      Object.assign(P,{sex:'m',target:null,satk:0,sj:0,bA:null,dA:0,hit:0,runT:0,runPh:0,moving:false,run:false});
      const S=SHEETS.motion,seen=new Set();
      const ok=(v,k)=>{if(!v)throw Error(k)};
      const frame=()=>heroMotionFrame(heroFrame(),heroCls());
      function check(k,index){
        const f=frame(),c=S.clips[k];
        ok(f[4]==='motion'&&c.f.includes(f[0])&&(index==null||f[0]===c.f[index]),k+' '+f);
        drawFighter(P,true);seen.add(k);
      }
      for(const [key,c] of Object.entries(S.clips)){
        ok(c.f.length===c.ms.length&&c.ms.every(t=>t>0),key);
        for(const i of c.f){
          const [x,y,w,h]=S.frames[i].r;
          ok(x>=0&&y>=0&&x+w<=S.img.width&&y+h<=S.img.height,'bounds '+i);
        }
      }
      check('idle');P.runT=.14;P.runPh=.1;check('walk');
      P.run=true;ok(frame()[4]==='hand','run');P.run=false;P.runT=0;
      P.target={x:P.x+1,y:P.y,hp:1};check('guard');P.target=null;
      for(const [i,d] of [.6,.7,.5].entries()){
        P.sjSt=i+1;P.sj=P.sjMax=d;
        const k=i?'leap'+(i+1):'leap';
        check(k,0);P.sj=.001;check(k,7);
      }
      P.sj=0;P.leap={dur:.35};
      for(const [k,b,d] of [['dash','line',{}],['flank','flank',{T:1,back:1}],['spin','flank',{T:1,back:0}]]){
        bobAnim({t:b},d);check(k,0);P.bA.t0-=.649;check(k,S.clips[k].f.length-1);
      }
      P.bA=P.leap=null;P.hit=.2;check('hurt',0);P.hit=.001;check('hurt',3);P.hit=0;
      for(const k of ['herb','wood','ore','fish']){
        const node={t:k,x:P.x,y:P.y,cd:0};
        interact({node});check(k,0);P.chan.t=P.chan.dur-.001;check(k,k==='fish'?6:8);
        P.chan=null;check('idle');ok(!node.cd,'cancel');
        for(const roll of k==='fish'?[.99,.01]:[.01]){
          interact({node});const c=P.chan;P.chan=null;
          const rand=Math.random;try{Math.random=()=>roll;c.fn()}finally{Math.random=rand}
          ok(node.cd>0,'completed');node.cd=0;
          if(k==='fish'&&roll<.55){check(k,7);time+=.3;check(k,8);time+=.3}
          check('idle');
        }
      }
      interact({node:{t:'wood',cd:0}});
      keys.arrowright=true;update(.016);keys.arrowright=false;
      ok(!P.chan,'move cancelled wood');
      P.runT=0;P.moving=false;P.inv=0;
      interact({node:{t:'ore',cd:0}});
      hurtP(1,{},true);ok(!P.chan,'damage cancelled ore');check('hurt');
      P.hit=0;
      const recipe=RECIPES.find(r=>r.job==='약재');
      P.jobs[recipe.job].on=true;P.jobs[recipe.job].lv=100;P.vit=100;
      for(const k in recipe.need)P.mats[k]=999;
      craft(recipe);check('craft',0);P.moving=true;check('idle');P.moving=false;
      P.sex='f';ok(frame()[4]!=='motion','female');P.sex='m';
      ok(heroMotionFrame(heroFrame(),'창')[4]!=='motion','weapon');
      const m=SHEETS.motion;delete SHEETS.motion;ok(frame()[4]==='hand','fallback');SHEETS.motion=m;
      P.sect=Object.keys(SECTS)[0];ok(heroGarb().sh.motion,'garb');P.sect=null;
      const start=performance.now();
      for(let i=0;i<500;i++)drawFighter(P,true);
      const elapsed=performance.now()-start;
      lifeFinish('craft');playing=true;saveGame(true);playing=false;
      const data=loadGame();ok(data.alive&&!data.P.chan,'save');applySave(data);ok(!lifeResult&&!P.chan,'restore');
      ok(seen.size===15,'coverage');
      return {clips:[...seen],draw500ms:elapsed,decodedBytes:S.img.width*S.img.height*4};
    }));
    if(errors.length)throw Error(errors.join('\n'));
    console.log('PASS 남성 맨손 15개 동작과 저장 복귀');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
