const {chromium}=require(process.env.PWPATH||'playwright');
const assert=require('assert/strict');
const path=require('path');
const {pathToFileURL}=require('url');
(async()=>{
  const browser=await chromium.launch();
  try{
    const p=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL(path.resolve(__dirname,'../docs/phase3/index.html')).href);
    await p.waitForSelector('#steps button',{timeout:6000});
    const result=await p.evaluate(()=>{
      const ok=(v,k)=>{if(!v)throw Error(k)};
      const B=unarmedBook;
      ok(Object.keys(B.motions).length===40,'count');
      const counts=[];
      for(const [k,s] of Object.entries(B.sources)){
        ok(s.ids.length===s.ms.length&&s.ms.every(t=>t>0),k);
        for(const id of s.ids){
          const f=B.frames[id], [x,y,w,h]=f.rect;
          ok(x>=0&&y>=0&&x+w<=sheet.width&&y+h<=sheet.height,k);
          ok(f.head.length===2&&f.hip.length===2&&f.soles.length===2,k);
        }
      }
      const distinct=new Set();
      for(const single of [true,false]){
        showList(single);play(false);
        for(let i=0;i<pick.length;i++){
          pick.selectedIndex=i;choose();
          let t=0;
          for(const [j,f] of clip.frames.entries()){
            pauseAt(t);ok(idx===j&&motionAt(clip,t+f.hold-.001)===j,'time '+f.key);
            distinct.add(f.id);t+=f.hold;
            if(j)ok(f.id!==clip.frames[j-1].id,'duplicate '+f.key);
          }
          ok(t===clip.duration,'duration');
          if(!single){
            counts.push([options[i].label,t,clip.contacts]);
            if(i<12)ok(t===600,'example '+i);
            if([2,5,10].includes(i))ok(clip.contacts[1]-clip.contacts[0]===(i===10?180:100),'contact '+i);
            if(options[i].continuous){
              const intervals=clip.contacts.slice(1).map((t,i)=>t-clip.contacts[i]);
              ok(intervals.includes(100),'multi');
              if(i===13)ok(intervals.at(-1)===180,'ultimate');
              const neutral=new Set(['punch','palm','chain'].map(k=>B.sources[k].ids[0]));
              ok(!clip.frames.slice(1,-1).some(f=>neutral.has(f.id)),'neutral inside');
            }
          }
        }
      }
      showList(true);el('whole').click();
      for(let i=0;i<pick.length;i++){
        pick.selectedIndex=i;choose();
        for(const f of clip.frames){pauseAt(f.start);distinct.add(f.id)}
      }
      ok(distinct.size===B.frames.length,'missing preview');
      let invalid=false;
      try{assembleMotion(B,['jab','front'],true)}catch{invalid=true}
      ok(invalid,'incompatible join');
      return {count:distinct.size,counts};
    });
    console.log(result);
    for(const width of [390,1024]){
      await p.setViewportSize({width,height:844});
      for(const id of ['flip','joints','next','prev','slow'])await p.click('#'+id);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    assert.deepEqual(errors,[]);
    console.log('PASS 40개 동작과 14개 연결, 접촉 시각 및 양방향 재생');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
