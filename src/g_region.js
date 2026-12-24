// ================= 지역(맵)과 이동 =================
// 지역마다 40×40 격자 한 장. 지역 사이는 출입구(gate)로 잇는다. 설계는 docs/맵이동_설계.md 참고.
// 지역 정의: name, gen()(map·objs·nodes 등을 채움), bake()(바닥 그림), zone(x,y)(작은 구역 이름), spawns, bosses, gates
// 출입구: {x,y,to,tx,ty,label} — (x,y)에 닿으면 to 지역의 (tx,ty)에 선다.
// 숭산 돌계단 길(아래 끝은 x=20)과 계곡물 줄기
const SS_PATH=y=>20+Math.round(4*Math.sin((39-y)*.22)*Math.min(1,(39-y)/5));
const SS_STREAM=x=>24+Math.round(1.5*Math.sin(x*.3));
const REGIONS={
  gaebong:{name:'개봉',gen:genGaebong,bake:bakeGaebong,zone:null,spawns:null,
    bosses:[],neutral:1,   // 중립지대: 두목도 하남성으로 옮겼다
    gates:[{x:20.5,y:1.2,to:'sungsan',tx:10.5,ty:36.4,label:'숭산 산중'}]},
  sungsan:{name:'숭산',gen:genSungsan,bake:bakeSungsan,
    zone:(x,y)=>y>=31?'숭산 산문':y<=9&&x>=14&&x<=26?'산정 암자':y<=13?'숭산 설봉':'숭산 산중',
    spawns:[['늑대',6,(x,y)=>y<30&&y>12],['곰',2,(x,y)=>y<24&&y>12],['호랑이',2,(x,y)=>y<20],['사슴',4,(x,y)=>y>18],
      ['산적',5,(x,y)=>y>=22&&y<=30&&Math.abs(x-SS_PATH(y))<6],['산적궁수',2,(x,y)=>y>=22&&y<=30&&Math.abs(x-SS_PATH(y))<6],['혈교무인',2,(x,y)=>y<=12&&x>27]],
    bosses:[['산적두목',SS_PATH(26)+2.5,26.5,120]],
    gates:[{x:20.5,y:38.6,to:'gaebong',tx:20.5,ty:3.2,label:'개봉'}]}};
const REGION=()=>REGIONS[REG];
const GROUND={};let GAE_PLOTS=null;
// 다 쓴 캔버스의 픽셀을 바로 돌려준다 (2026-12-23). 쓰레기 수집은 한참 뒤에야 오므로, 맵을 옮긴 직후 지난 맵 바닥(12MB)이 새 바닥과 겹쳐 메모리 최고치를 올렸다(t145). 0이 아니라 1: 혹시 남은 참조가 그려도 오류가 나지 않게
function freeCv(c){if(c&&c.getContext){c.width=1;c.height=1}}
// 지난 맵 바닥. 아직 굽거나 나눠 붙이는 중이면 건드리지 않는다
function freeGround(e){if(!e||HITCH_PEND||e.baking||e.src||BAKE_LIVE.has(e))return;if(e.chunked){for(const c of e.cache.values())if(!c.baking&&!BAKE_LIVE.has(c))freeCv(c);e.cache.clear();return}if(e.flat)freeCv(e.flat);freeCv(e)}
// 지역을 불러온다: 격자를 만들고, 바닥 그림은 한 번만 굽고, 밭은 개봉에만 있고 계속 자란다
function loadRegion(id){
  {const c={id};runHooks('loadRegion',c);id=c.id}
  REG=id;const R=REGION();R.gen();
  for(const g of R.gates)if(!g.door)for(let j=Math.floor(g.y)-2;j<=Math.floor(g.y)+2;j++)for(let i=Math.floor(g.x)-2;i<=Math.floor(g.x)+2;i++)if(j>=0&&i>=0&&j<NH&&i<N){objs[j][i]=null;if(map[j][i].g===2)map[j][i].g=1}
  runHooks('regionGen',id);   // v155: 지형 개성(TP)·물 칸 목록·봉우리 (g_terrain.js). 바닥을 굽기 전에
  if(id==='gaebong'){if(GAE_PLOTS)plots=GAE_PLOTS;else GAE_PLOTS=plots;if(G.house&&G.house.built)buildHouse()}
  // 바닥 그림은 한 장에 약 13MB라 지금 지역 것만 남긴다 (휴대폰 메모리). v196: 굽기가 일꾼으로 가 다시 굽는 게 싸져서, 바로 전 지역 것도 버린다 (결전장 메모리)
  ground=GROUND[id]||(GROUND[id]=R.bake());for(const k in GROUND)if(k!==id){const e=GROUND[k];delete GROUND[k];if(e!==ground)freeGround(e)}freeCv(miniBase);miniBase=null;
  refreshNPCF();
  runHooks('regionLoaded',id);
  // 불러온 저장이 막힌 칸(담·가구·바위) 위나 갇힌 구석이면 가까운 열린 칸으로 (이미 끼인 저장 구출, 2026-11-13)
  if(P&&P.reg===id&&!P.perch&&!(P.z>0)){const q=safeSpot(P.x,P.y);P.x=q.x;P.y=q.y}
}
// ---- 막힌 칸에 내려놓지 않기 (사용자 2026-11-13 "장백파 객사에 들어갔다 나오면 담에 껴") ----
// 출입구 도착 자리·불러온 자리가 막힌 칸이거나 몇 칸짜리 갇힌 구석이면, 가장 가까운 '넓게 이어진' 열린 칸 가운데로 옮긴다.
// anchor(그 맵에서 되돌아가는 출입구)가 있으면 그 출입구에서 걸어서 닿는 칸만 고른다 (담 너머로 떨어지지 않게).
const SAFE_MIN=8;   // 이만큼 이어진 칸이 있어야 '갇히지 않은' 자리
function safeStep(i,j,a,b){return walk(a,b)&&(typeof hpass!=='function'||hpass(i,j,a,b))}
// (i0,j0)에서 걸어서 닿는 칸 (lim개까지). 시작 칸이 막혔으면 빈 목록
function safeFlood(i0,j0,lim){const out=[];if(!walk(i0,j0))return out;const seen=new Set([j0*N+i0]),q=[[i0,j0]];
  while(q.length&&out.length<lim){const[i,j]=q.shift();out.push([i,j]);
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+dx,b=j+dy,k=b*N+a;if(seen.has(k)||!safeStep(i,j,a,b))continue;seen.add(k);q.push([a,b])}}
  return out}
const safeOk=(i,j)=>safeFlood(i,j,SAFE_MIN).length>=SAFE_MIN;
function safeSpot(x,y,anchor){
  if(!(x>=0&&y>=0&&x<N&&y<NH)){x=clamp(x,.5,N-.5);y=clamp(y,.5,NH-.5)}
  const i0=Math.floor(x),j0=Math.floor(y);if(safeOk(i0,j0))return{x,y};
  const d2=(i,j)=>(i+.5-x)**2+(j+.5-y)**2;let best=null,bd=1e9;
  if(anchor){   // 되돌아가는 출입구 칸과 그 둘레에서 걸어 닿는 칸 가운데 가장 가까운 곳
    const ai=Math.floor(anchor.x),aj=Math.floor(anchor.y),seen=new Set();
    for(let j=aj-1;j<=aj+1;j++)for(let i=ai-1;i<=ai+1;i++){if(seen.has(j*N+i))continue;const f=safeFlood(i,j,600);
      for(const[a,b]of f)seen.add(b*N+a);if(f.length<SAFE_MIN)continue;for(const[a,b]of f){const d=d2(a,b);if(d<bd){bd=d;best=[a,b]}}}}
  if(!best)for(let r=1;r<=14&&!best;r++)for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++){if(Math.max(Math.abs(i-i0),Math.abs(j-j0))!==r||i<0||j<0||i>=N||j>=NH)continue;
    const d=d2(i,j);if(d<bd&&safeOk(i,j)){bd=d;best=[i,j]}}
  return best?{x:best[0]+.5,y:best[1]+.5}:{x,y}}
// 출입구를 지나 다른 지역으로 간다. 짐승·제자·말은 따라오고, 몹·떨어진 물건은 그 지역에 두고 간다. v243: 쫓던 결사대·추살조는 따라오고 잔당·두목은 그 맵에 남는다 (g_pursue.js)
const FADE=document.createElement('div');FADE.className='fade';$('stage').appendChild(FADE);
// 맵을 옮긴다: 지난 맵의 것을 비우고 플레이어·동료·카메라를 새 자리에 둔다 (출입구 travel과 출입구 없이 옮기는 regionJump가 같이 쓴다)
function enterRegion(id,x,y){if(P)runHooks('leaveRegion',{from:REG,to:id});mobs=[];   // v243: 맵을 떠날 때 따라오거나 남을 몹을 고른다 (g_pursue.js)
  drops=[];eprojs=[];fx=[];G.giyeon=null;
  const from=REG;loadRegion(id);
  {const R=REGIONS[id],bk=(R.gates||[]).filter(g=>g.to===from).sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}))[0];const q=safeSpot(x,y,bk);x=q.x;y=q.y}   // 2026-11-13: 막힌 칸·갇힌 구석에 내리지 않는다
  P.reg=id;P.x=x;P.y=y;P.path=null;P.target=null;P.goal=null;P.talk=null;P.gateLock=1;P.gateT=0;P.gateAt=null;P.perch=null;P.z=0;P.leap=null;P.jump=0;P.sj=0;P.roofGoal=null;   // 경공 도중에 문을 지나면 도약은 거기서 끝난다 (지난 맵의 지붕에 내려앉지 않게)
  allies.forEach((a,i)=>{a.x=P.x+(i%2?.8:-.8);a.y=P.y+.6+i*.3;a.path=null;a.tgt=null});
  const t=iso(P.x,P.y);cam.x=t.x;cam.y=t.y-gH(P.x,P.y)-camDY();runHooks('enteredRegion',id)}
// 암전 걷기: 새 맵이 다 준비될 때까지(바닥 굽기·풀포기·벼랑·계절 겹) 로딩 화면으로 가리고, 그 뒤 첫 무거운 프레임까지 그린 다음 걷는다 (g_loading.js loadWait)
function fadeOff(){loadWait()}
function travel(g){
  {const c={g};runHooks('travel',c);g=c.g}
  if(P.traveling)return;P.traveling=1;FADE.classList.add('on');loadShow(g.to,1);
  setTimeout(()=>{
    try{
      PIX_ASYNC=1;try{enterRegion(g.to,g.tx,g.ty)}finally{PIX_ASYNC=0}spawnTick();spawnTick();
      {const R=REGION(),at=regionAt(Math.floor(P.x),Math.floor(P.y));loadAfter(()=>{if(REGION()!==R)return;showBanner(R.name,at);log(`${R.name}(으)로 왔습니다.${R.neutral?' 이곳은 중립지대라 싸움이 없습니다.':''}`,'sys')})}   // 도착 알림은 로딩 화면이 걷힌 뒤
    }finally{
      // 이동 중 표시를 먼저 내리고 저장한다 (표시가 저장에 남으면 불러온 뒤 다시는 이동하지 못한다)
      fadeOff();P.traveling=0;saveGame(true)}
  },320);
}
// 출입구·가장자리에는 GATE_HOLD초 머물러야 넘어간다 (사용자 요청 2026-10-13: 지나가는 길에, 또는 경공으로 날다가 저절로 넘어가지 않게).
// gateHold(dt,key)는 같은 자리(key)에 머문 시간을 P.gateT에 쌓고 다 찼으면 true. 그 틱에 아무도 부르지 않으면 gateTick 끝에서 0으로 돌아간다.
const GATE_HOLD=1;   // 2초는 길다고 해서 1초 (사용자 2026-10-13)
let gateSeen=false;
// 공격 중 상태: 휘두르는 동안과 마지막 공격 뒤 ATK_HOLD초. 이때는 출입구·가장자리에 서 있어도 이동을 세지 않는다 (사용자 2026-10-20)
const ATK_HOLD=1;
function attacking(){return !!P&&(P.swing>0||P.satk>0||(P.lastAtk>0&&time-P.lastAtk<ATK_HOLD))}
function gateHold(dt,key){gateSeen=true;if(P.gateAt!==key||attacking()){P.gateAt=key;P.gateT=0}if(attacking())return false;P.gateT=(P.gateT||0)+(dt||0);return P.gateT>=GATE_HOLD}
function gateTick(dt=0){gateSeen=false;const c={stop:false};runHooks('gate',c);if(!c.stop)gateBase(dt);runHooks('gateDone',dt);if(!gateSeen&&P){P.gateT=0;P.gateAt=null}}
function gateBase(dt){
  if(!P||P.hp<=0||G.duel)return;
  if((P.reg||'gaebong')!==REG){loadRegion(P.reg||'gaebong');return}
  const gs=REGION().gates;
  // 도착한 출입구에서 한 번 벗어나야 다시 쓸 수 있다 (오자마자 되돌아가지 않게)
  if(P.gateLock){if(gs.every(g=>dist(g,P)>1.8))P.gateLock=0;return}
  if(P.leap||P.traveling)return;   // 경공으로 지나는 중에는 세지 않는다
  for(const g of gs)if(dist(g,P)<.8){if(gateHold(dt,'g:'+g.to))travel(g);return}
}
// 머무는 동안 발밑에 차오르는 고리와 남은 시간
function drawGateHold(){
  if(!P||!P.gateAt||!(P.gateT>0)||P.traveling)return;const p=toScreen(P.x,P.y),r=clamp(P.gateT/GATE_HOLD,0,1);
  ctx.save();ctx.translate(p.x,p.y);ctx.lineWidth=3;ctx.strokeStyle='rgba(255,220,140,.35)';ctx.beginPath();ctx.ellipse(0,0,22,11,0,0,7);ctx.stroke();
  ctx.strokeStyle='#ffe2a0';ctx.beginPath();ctx.ellipse(0,0,22,11,0,-Math.PI/2,-Math.PI/2+r*Math.PI*2);ctx.stroke();ctx.restore();
  ctx.font='12px "Gowun Dodum",sans-serif';ctx.textAlign='center';const s=`이동 ${Math.max(0,GATE_HOLD-P.gateT).toFixed(1)}초`;
  ctx.fillStyle='#000';ctx.fillText(s,p.x+1,p.y+25);ctx.fillStyle='#ffe2a0';ctx.fillText(s,p.x,p.y+24);
}
function drawGate(g){
  if(g.gyc!=null){drawGycMouth(g);return}   // 기연동굴 입구 (g_gyc.js)
  const p=toScreen(g.x,g.y);ctx.save();ctx.translate(p.x,p.y);
  // 땅에 빛나는 길표시
  const a=.45+.25*Math.sin(time*3);ctx.strokeStyle=`rgba(255,220,140,${a})`;ctx.lineWidth=2;
  for(let k=0;k<3;k++){const s=1-k*.25;ctx.beginPath();ctx.ellipse(0,0,26*s,13*s,0,0,7);ctx.stroke()}
  // 건물 문은 빛나는 자리와 이름만 (이정표 없이)
  if(g.door){ctx.restore();const ty=portalTagY(g);ctx.font='11px "Gowun Dodum",sans-serif';ctx.textAlign='center';const tw=ctx.measureText(g.label).width;ctx.fillStyle='rgba(10,8,6,.55)';ctx.fillRect(p.x-tw/2-4,ty-11,tw+8,15);ctx.fillStyle='#ffe2a0';ctx.fillText(g.label,p.x,ty);return}
  // v218: 이정표 대신 목적지를 상징하는 건물·봉우리 (g_portal.js)
  ctx.restore();drawPortal(g);
}

// ---------- 숭산: 개봉 북쪽 산. 굽이진 돌계단 길, 계곡물, 바위 벼랑, 꼭대기는 눈과 암자 ----------
// ground: 0 산풀, 1 돌계단, 2 계곡물, 3 다리, 4 암자 마당, 6 바위땅, 8 눈
function genSungsan(){
  const r=rng(4242);map=[];objs=[];lamps=[];builds=[];rails=[];nodes=[];plots=[];tents=[];
  for(let y=0;y<NH;y++){map[y]=[];objs[y]=[];for(let x=0;x<N;x++){
    const px=SS_PATH(y),onPath=x===px||x===px+1,sy=SS_STREAM(x),stream=y===sy||y===sy+1;
    let g=0,o=null;const hi=fbm(x*.18+3,y*.18);
    if(y<=13)g=8;else if(hi>.62)g=6;
    if(stream)g=2;if(onPath)g=stream?3:1;
    const temple=x>=15&&x<=25&&y>=3&&y<=9;if(temple)g=4;
    const edge=x<=1||y<=1||x>=N-2||y>=NH-2;
    if(x===0||y===0||x===N-1||y===NH-1)o=r()<.5?'pine':'rock';
    else if(edge&&!stream)o=r()<.75?(r()<.6?'pine':'rock'):null;
    else if(!onPath&&!stream&&!temple&&Math.abs(x-px)>1){const v=r(),cliff=fbm(x*.3+11,y*.3+5);
      if(cliff>.66)o='rock';else if(v<(g===8?.12:.17))o='pine';else if(v<.2&&g!==8)o='tree';else if(v<.23)o='rock'}
    map[y][x]={g,v:r()};objs[y][x]=o;
  }}
  // 산정 암자와 등롱
  const b={x:19,y:4,w:3,h:2,kind:'temple'};for(let j=b.y;j<b.y+b.h;j++)for(let i=b.x;i<b.x+b.w;i++)objs[j][i]='B';builds.push(b);
  for(const[x,y]of[[17,7],[23,7],[SS_PATH(30)-2,31],[SS_PATH(30)+2,31]]){if(map[y][x].g!==4)map[y][x].g=1;objs[y][x]='lamp';lamps.push({x:x+.5,y:y+.5,p:r()*6})}
  placeFlags('shaolin',[[16,9],[24,9]]);
  for(let x=0;x<N;x++){const y=SS_STREAM(x);for(const yy of[y,y+1])if(map[yy][x].g===3)rails.push({x,y:yy})}
  const put=(t,x,y)=>{if(walk(x,y)&&!nodes.some(n=>n.x===x+.5&&n.y===y+.5))nodes.push({t,x:x+.5,y:y+.5,cd:0})};
  for(let i=0;i<300&&nodes.filter(n=>n.t==='herb').length<14;i++){const x=2+Math.floor(r()*(N-4)),y=10+Math.floor(r()*(NH-12));if(map[y][x].g===0)put('herb',x,y)}
  for(let i=0;i<300&&nodes.filter(n=>n.t==='ore').length<12;i++){const x=2+Math.floor(r()*(N-4)),y=2+Math.floor(r()*(NH-4));if(map[y][x].g===6||map[y][x].g===8)put('ore',x,y)}
  for(let i=0;i<300&&nodes.filter(n=>n.t==='wood').length<9;i++){const x=2+Math.floor(r()*(N-4)),y=12+Math.floor(r()*(NH-14));if(map[y][x].g===0)put('wood',x,y)}
  for(const x of[6,12,30,34])put('fish',x,SS_STREAM(x)+2);
}
function bakeSungsan(){
  const gw=(N+NH)*TW/2,gh=(N+NH)*TH/2,c=document.createElement('canvas');c.width=gw;c.height=gh;c.sm={k:1,X0:-gw/2,Y0:0,x0:0,y0:0,C:N,CH:NH};
  const g=c.getContext('2d'),img=g.createImageData(gw,gh),d=img.data;
  for(let py=0;py<gh;py++)for(let px=0;px<gw;px++){
    const a=(px-gw/2)/(TW/2),b=py/(TH/2),gx=(a+b)/2,gy=(b-a)/2;
    if(gx<0||gy<0||gx>=N||gy>=NH)continue;
    const hard=tileG(gx,gy),soft=hard===1||hard===3||hard===4;
    const jx=soft?gx:gx+(vn(gx*2.3,gy*2.3)-.5)*.6,jy=soft?gy:gy+(vn(gx*2.3+9,gy*2.3+4)-.5)*.6;
    const t=soft?hard:tileG(jx,jy),n=fbm(gx*1.3,gy*1.3),grain=.92+hash(px,py)*.16;
    let R,G,B;
    if(t===2){const w=fbm(gx*2.5,gy*4);R=70+w*30;G=104+w*30;B=118+w*26;if(vn(gx*7,gy*7)>.78){R=196;G=214;B=220}}
    else if(t===3){R=136;G=96;B=60;const gr=vn(gx*40,gy*4);R*=.8+gr*.35;G*=.8+gr*.35;B*=.8+gr*.3;if(frac(gx*4)<.1){R*=.45;G*=.45;B*=.45}}
    else if(t===1){const st=frac(gy*2),h=hash(Math.floor(gx*2),Math.floor(gy*2));R=(126+n*22)*(.88+h*.2);G=(120+n*20)*(.88+h*.2);B=(110+n*18)*(.88+h*.2);if(st<.08){R*=.6;G*=.6;B*=.6}}
    else if(t===4){const sx=gx*2+(Math.floor(gy*2)%2)*.5,sy=gy*2,f1=frac(sx),f2=frac(sy),h=hash(Math.floor(sx)*7,Math.floor(sy)*13),tone=.84+h*.22,m=Math.min(f1,1-f1,f2,1-f2);
      R=168*tone;G=162*tone;B=152*tone;if(m<.05){R=96;G=92;B=86}}
    else if(t===6){const k=vn(gx*3,gy*3);R=96+n*30+k*14;G=94+n*28+k*12;B=90+n*26+k*12;if(vn(gx*9,gy*9)>.72){R*=.7;G*=.7;B*=.72}}
    else if(t===8){const k=fbm(gx*.6,gy*.6);R=212+n*26-k*18;G=220+n*24-k*14;B=232+n*18-k*6;if(vn(gx*5+3,gy*5)>.8){R-=60;G-=56;B-=46}}
    else{const big=vn(gx*.2,gy*.2);R=44+n*34+big*16;G=80+n*40+big*14;B=46+n*20;const dirt=fbm(gx*.5+20,gy*.5);if(dirt>.62){const k=Math.min(1,(dirt-.62)*5);R+=(100-R)*k;G+=(94-G)*k;B+=(80-B)*k}}
    const fade=Math.min(1,Math.min(gx,gy,N-gx,NH-gy)/1.6);
    const i=(py*gw+px)*4;d[i]=R*grain*fade;d[i+1]=G*grain*fade;d[i+2]=B*grain*fade;d[i+3]=255;
  }
  g.putImageData(img,0,0);
  const r=rng(91),sp=(gx,gy)=>[(gx-gy)*TW/2+gw/2,(gx+gy)*TH/2];g.lineCap='round';
  for(let k=0;k<18000;k++){const gx=1+r()*(N-2),gy=1+r()*(NH-2);if(tileG(gx,gy)!==0)continue;const[x,y]=sp(gx,gy),l=r();
    g.strokeStyle=`hsla(${95+r()*30},${25+r()*20}%,${l<.5?16+r()*10:34+r()*14}%,.7)`;g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*3,y-2-r()*4);g.stroke()}
  for(let k=0;k<900;k++){const gx=r()*N,gy=r()*NH,t=tileG(gx,gy);if(t!==6&&t!==8&&!(t===0&&r()<.15))continue;const[x,y]=sp(gx,gy),s=1.5+r()*3.5;
    g.fillStyle=`hsl(210,6%,${t===8?62+r()*20:36+r()*22}%)`;g.beginPath();g.ellipse(x,y,s*1.4,s*.8,0,0,7);g.fill()}
  return c;
}
