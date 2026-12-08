// ---- 끊김 줄이기 (동훈님 2026-12-01 "히치 발생하는 컨텐츠들 최적화, 맵이동·전투 연출") ----
// 맵을 옮기면 일꾼이 바닥 픽셀을 구워 보내고, 받은 뒤 그 위에 풀포기·자갈·물가 돌을 수만 획 긋는다(bakeDeco·gaeDeco).
// 이 획 긋기가 한 번에 돌면 PC에서 50~70ms, 휴대폰에서 0.2~0.3초 화면이 멎었다 (페이드가 걷힌 뒤 걸어가는 중에).
// 고침: 그을 획을 먼저 '적어 두기만' 하는 가짜 붓(ctxRec)으로 받아 적고, 프레임마다 HITCH_MS 안에서만 진짜 캔버스에 옮겨 긋는다.
// 순서·값이 그대로라 다 그은 그림은 한 번에 그린 것과 픽셀까지 같다. 다 그을 때까지는 흐린 미리보기가 그대로 깔려 있다.
let HITCH_MS=4;   // 한 프레임에 옮겨 긋는 시간 (ms). 로딩 화면이 떠 있는 동안은 더 크게 (g_loading.js)
let HITCH_PEND=0;   // 나눠 그리거나 일꾼이 굽는 중인 일 수 (시험이 다 끝나기를 기다릴 때 본다)
const BAKE_LIVE=new Set;   // 다 구워 붙이기 전인 바닥 캔버스 (pixLater에서 넣고 pixDone2에서 뺀다; 로딩 화면이 끝을 기다린다)
let PIX_ASYNC=0;   // 출입구 이동 중(암전)이라 바닥 미리보기도 일꾼에 맡겨도 된다 (g_region travel)
const REC_NOW={createLinearGradient:1,createRadialGradient:1,createConicGradient:1,createPattern:1,createImageData:1,measureText:1,getImageData:1,getLineDash:1,isPointInPath:1,isPointInStroke:1,getTransform:1,getContextAttributes:1};
// 가짜 붓: 값 넣기와 그리기 부르기를 ops에 적는다. 무언가 돌려받는 부르기(그라디언트 만들기 등)는 진짜 붓에 바로 묻는다 (그리지 않는 것들).
// Proxy는 부를 때마다 함수를 새로 만들어 느려서(풀포기 수만 획에 PC 20~37ms), 2D 붓의 메서드·속성을 한 번 훑어 만든 보통 클래스를 쓴다
let REC_CLS=null;
function recCls(){if(REC_CLS)return REC_CLS;
  class Rec{constructor(real,ops){this._r=real;this._o=ops;this._s={}}}
  const pr=CanvasRenderingContext2D.prototype;
  for(const k of Object.getOwnPropertyNames(pr)){if(k==='constructor')continue;const d=Object.getOwnPropertyDescriptor(pr,k);
    if(typeof d.value==='function')Object.defineProperty(Rec.prototype,k,{value:REC_NOW[k]?function(...a){return this._r[k](...a)}:function(...a){this._o.push(k,a)}});
    else if(d.get)Object.defineProperty(Rec.prototype,k,{get(){return k in this._s?this._s[k]:this._r[k]},set(v){this._s[k]=v;this._o.push('=',[k,v])}})}
  return REC_CLS=Rec}
function ctxRec(real,ops){const R=recCls();return new R(real,ops)}
// 적어 둔 ops를 g에 옮겨 긋는다. putImageData는 큰 그림이라 256줄씩 나눠 붙인다. 다 하면 true
function opsRun(g,job,ms){const t0=performance.now(),ops=job.ops;
  while(job.i<ops.length){const k=ops[job.i],a=ops[job.i+1];
    if(k==='putImageData'&&a.length===3){const img=a[0],h=img.height,y=job.band||0,n=Math.min(256,h-y);g.putImageData(img,a[1],a[2],0,y,img.width,n);
      if(y+n<h){job.band=y+n;if(performance.now()-t0>ms)return false;continue}job.band=0}
    else if(k==='=')g[a[0]]=a[1];else g[k](...a);
    job.i+=2;if((job.i&63)===0&&performance.now()-t0>ms)return false}
  return true}
// 일꾼이 보낸 픽셀 d로 fin(d,붓)을 돌리되, 진짜 그리기는 c와 같은 크기의 새 캔버스에 프레임마다 나눠 하고, 다 되면 c에 한 번에 옮긴 뒤 done()
function pixSliced(c,d,fin,done){const t=document.createElement('canvas');t.width=c.width;t.height=c.height;const tg=t.getContext('2d'),job={ops:[],i:0};
  fin(d,ctxRec(tg,job.ops));
  const step=()=>{if(!opsRun(tg,job,HITCH_MS)){if(document.hidden)setTimeout(step,30);else requestAnimationFrame(step);return}
    const cg=c.getContext('2d');cg.save();cg.setTransform(1,0,0,1,0,0);cg.globalAlpha=1;cg.filter='none';cg.globalCompositeOperation='copy';cg.drawImage(t,0,0);cg.restore();
    t.width=t.height=0;job.ops=null;done()};
  requestAnimationFrame(step)}
// ---- 풀포기 획 계산도 일꾼에서 (2026-12-01) ----
// 획을 적는 일 자체(난수·색 글자 만들기 수만 번)도 PC 15~35ms라, 바닥 픽셀을 굽는 일꾼이 같은 풀포기 함수를 돌려 획 목록(ops)까지 만들어 보낸다.
// (일꾼 OffscreenCanvas로 다 그려 그림으로 받는 길도 해 봤으나 결전장 렌더러 메모리가 한도 400MB를 넘어 CI t145가 떨어져 뺐다)
// 일꾼에 넣는 함수 소스: [이름, 함수]. 바닥 장식을 덮어쓰는 곳(g_lintone.js)은 자기 층을 여기에 올린다. 지금 bakeDeco가 목록 끝과 다르면(누가 또 덮었으면) 일꾼에 맡기지 않는다
const DECO_W={bake:null,gae:null},DECO_ORIG={bake:bakeDeco,gae:gaeDeco};
const decoList=k=>DECO_W[k]||[[k==='bake'?'bakeDeco':'gaeDeco',DECO_ORIG[k]]];
const decoFresh=k=>{const l=decoList(k);return l[l.length-1][1]===(k==='bake'?bakeDeco:gaeDeco)};
function decoWSrc(){return `const rng=${rng},pixTile=${pixTile},ramp=${ramp},LMIX=${typeof LMIX!=='undefined'&&LMIX},LOTS=${JSON.stringify(LOTS)},ARENA=${JSON.stringify(ARENA)};
${[...decoList('bake'),...decoList('gae')].map(([n,f])=>`const ${n}=${f};`).join('\n')}
// 획 목록은 작은 배열 수십만 개로 넘기면 받는 쪽 풀기(구조화 복제)만 휴대폰 80ms가 들어, 숫자·글자·종류를 따로 모은 납작한 배열로 보낸다 (숫자 배열은 옮기기만)
const OPN=[],OPI={};const opNo=k=>{let i=OPI[k];if(i==null){i=OPI[k]=OPN.length;OPN.push(k)}return i};
function decoOps(o,dk){const code=[],num=[],str=[];
  const arg=v=>{if(typeof v==='number'){code.push(0);num.push(v)}else if(typeof v==='string'){code.push(1);str.push(v)}else{code.push(2);str.push(JSON.stringify(v))}};
  const g=new Proxy({},{get:(t,k)=>(...a)=>{code.push(opNo(k),a.length);for(const v of a)arg(v)},set:(t,k,v)=>{code.push(opNo('='+String(k)),1);arg(v);return true}});
  RIV=o.RIV;if(dk.k==='bake')bakeDeco(g,o,dk.TR);else gaeDeco(g,o);
  return{code:Uint16Array.from(code),num:Float64Array.from(num),str:str.join('\u0001'),names:OPN.slice()}}`}
// 바닥 장식 일감 표시: 부른 쪽(bakeHQ·bakeGaebong)이 pixLater에 넘긴다. TR(지형)은 함수가 섞여 있어 쓰는 값만 뽑는다
const decoJob=(k,TR)=>decoFresh(k)?{k,TR:TR?{rock:TR.rock,sand:TR.sand}:null}:null;
// 일꾼이 보낸 픽셀 d와 획 목록 ops를 c 크기의 새 캔버스에 프레임마다 나눠 옮기고, 다 되면 c에 한 번에 붙인 뒤 done()
function pixSlicedOps(c,d,gw,gh,ops,done){const t=document.createElement('canvas');t.width=c.width;t.height=c.height;const tg=t.getContext('2d');
  const img=pixImg(d,gw,gh,tg),enc=ops&&ops.code?{...ops,strs:ops.str?ops.str.split('\u0001'):[],i:0,ni:0,si:0}:null;
  const job={ops:['putImageData',[img,0,0]],i:0};if(!enc)for(let i=0;i<ops.length;i++)job.ops.push(ops[i]);   // concat 대신 (수십만 개 펼치기)
  const step=()=>{const t0=performance.now();if(!opsRun(tg,job,HITCH_MS)||enc&&!encRun(tg,enc,HITCH_MS-(performance.now()-t0))){if(document.hidden)setTimeout(step,30);else requestAnimationFrame(step);return}
    const cg=c.getContext('2d');cg.save();cg.setTransform(1,0,0,1,0,0);cg.globalAlpha=1;cg.filter='none';cg.globalCompositeOperation='copy';cg.drawImage(t,0,0);cg.restore();
    t.width=t.height=0;job.ops=null;done()};
  requestAnimationFrame(step)}
// 납작한 획 목록(일꾼 decoOps)을 g에 옮겨 긋는다. ms를 넘기면 멈추고 false, 다 하면 true
function encRun(g,e,ms){const t0=performance.now(),C=e.code,N=e.num,S=e.strs,A=[];let n=0;
  while(e.i<C.length){const k=e.names[C[e.i]],argc=C[e.i+1];e.i+=2;A.length=argc;
    for(let a=0;a<argc;a++){const tg=C[e.i++];A[a]=tg===0?N[e.ni++]:tg===1?S[e.si++]:JSON.parse(S[e.si++])}
    if(k.charCodeAt(0)===61)g[k.slice(1)]=A[0];else g[k](...A);   // '=' 값 넣기
    if((++n&63)===0&&performance.now()-t0>ms)return false}
  return true}
// ---- 높낮이 맵: 다 구운 바닥으로 벼랑 그림을 다시 짓기 (2026-12-01) ----
// pixDone2가 elevBuild를 한 번에 부르면 PC 15~20ms(휴대폰 약 4배) 걷는 중에 멎었다. elevBuild가 여는 2D 붓을 잠깐 가짜 붓으로 바꿔 획만 적고,
// 그동안 화면에는 미리보기로 지은 벼랑 그림을 그대로 둔 채 프레임마다 나눠 옮겨 그린 뒤 새 그림으로 바꾼다 (순서가 같아 결과도 같다)
function elevBuildSliced(old){const ops=[],gc=HTMLCanvasElement.prototype.getContext,R=recCls(),ctxs=new Map;
  HTMLCanvasElement.prototype.getContext=function(t,o){const real=gc.call(this,t,o);if(t!=='2d'||!real)return real;
    if(!ctxs.has(real)){const r=new R(real,[]);r._o={push:(k,a)=>ops.push(real,k,a)};ctxs.set(real,r)}return ctxs.get(real)};
  let nu;try{elevBuild();nu=ground}finally{HTMLCanvasElement.prototype.getContext=gc}
  if(!nu||nu===old||!ops.length)return;
  GROUND[REG]=ground=old;const sil=ESIL;let i=0;HITCH_PEND++;
  const step=()=>{if(GROUND[REG]!==old){HITCH_PEND--;return}   // 그새 맵을 떠났다
    const t0=performance.now();
    while(i<ops.length){const g=ops[i],k=ops[i+1],a=ops[i+2];if(k==='=')g[a[0]]=a[1];else g[k](...a);i+=3;if(i%192===0&&performance.now()-t0>HITCH_MS)break}
    if(i<ops.length){if(document.hidden)setTimeout(step,30);else requestAnimationFrame(step);return}
    GROUND[REG]=ground=nu;ESIL=sil;HITCH_PEND--};
  requestAnimationFrame(step)}
// ---- 계절 바닥 겹 (2026-12-01) ----
// 눈·단풍·봄풀 겹(mkSeaLayer)은 바닥 반 해상도의 칸마다 잡음을 계산해 PC 90ms(휴대폰 0.3초 넘게) 걸렸고, 계절이 바뀌는 순간 놀이 중에 한 번 멎었다.
// 겹이 막 생기는 때(알파 SEA_ASYNC 밑, 계절이 서서히 바뀌는 첫머리)는 일꾼에 맡기고 다 올 때까지 그 겹만 건너뛴다(거의 보이지 않는 옅기).
// 맵에 막 들어와 이미 진한 겹은 예전처럼 바로 굽는다 (첫 프레임은 암전 뒤라 보이지 않는다)
const SEA_ASYNC=.12;
function seaLater(c,k){if(!playing||/** @type {any} */(window).BAKE_SYNC)return false;const w=bakeWorker();if(!w)return false;
  const sl=c._sl||(c._sl={}),o=seaOpts(c,k),id=++BAKE_N;sl[k]=1;HITCH_PEND++;
  BAKE_JOB.set(id,{f:'sea',o,cb:d=>{HITCH_PEND--;if(c._sl!==sl||sl[k]!==1)return;sl[k]=mkSeaLayer(c,k,d)}});w.postMessage({id,f:'sea',o});return true}
// 출입구로 옮길 때 일꾼이 아직 지난 맵 바닥을 굽고 있으면(휴대폰에서 2~3초) 새 맵 미리보기가 그 뒤에 줄을 서서 암전이 길어진다.
// 그때 남은 일감은 모두 지난 맵 것이라 일꾼을 내리고 새로 띄운다 (지난 맵 바닥은 어차피 버린다: loadRegion이 지금 맵 것만 남긴다)
function bakeDropStale(){if(!BAKE_W||!BAKE_JOB.size)return;   // 출입구 이동(PIX_ASYNC) 중 새 맵을 굽기 직전에만 부른다: 남은 일감은 모두 지난 맵 것
  try{BAKE_W.terminate()}catch(e){}for(const j of BAKE_JOB.values()){if(j.c){j.c.baking=0;BAKE_LIVE.delete(j.c)}if(j.cb)HITCH_PEND--}BAKE_JOB.clear();BAKE_W=undefined}
// 일감이 다 끝나면 곧바로 일꾼을 내린다: 일꾼 안의 그림판(OffscreenCanvas)·큰 배열이 렌더러 메모리에 남아 결전장에서 40~70MB 더 들었다 (t145).
// 다음 맵 이동 때 bakeWorker()가 새로 띄운다 (띄우기는 일꾼 쪽 컴파일이라 화면은 멎지 않는다)
const BAKE_IDLE=0;let BAKE_IDLE_T=0;
function bakeIdle(){clearTimeout(BAKE_IDLE_T);BAKE_IDLE_T=setTimeout(()=>{if(BAKE_JOB.size||!BAKE_W)return;try{BAKE_W.terminate()}catch(e){}BAKE_W=undefined},BAKE_IDLE*1000)}
