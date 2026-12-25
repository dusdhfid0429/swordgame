// ================= 건물 정문·출입구 상징물이 바라보는 방향 (동훈님 2026-12-24) =================
// "집들이 바라보는 방향을 수정하고 싶어 … 포탈의 오브젝트들은 위치한 곳 기준으로 맵의 안쪽을 바라보게" → 예시를 보고 4방향·뒷모습 다듬기로 정함
// - 건물마다 b._face = 'S'(+y, 화면 왼쪽 아래 면) · 'E'(+x, 오른쪽 아래 면) · 'N'(-y) · 'W'(-x). 바둑판 쿼터뷰라 4방향(대각은 건물을 45도 돌려야 해서 안 씀).
//   앞이 가장 트인 쪽(문 앞 1~3칸의 걸을 수 있는 칸) + 맵 건물들 가운데 쪽 + 화면에서 문이 보이는 남·동에 조금 더. 문 앞·나오는 칸이 막힌 면은 고르지 않는다.
//   씨앗으로 만든 같은 맵이면 늘 같은 답. 화풍(?gfx=old)과 상관없이 같다(문 자리가 화풍 따라 바뀌면 안 된다).
// - 북·서를 보면 뒷모습: 그림 건물은 '<그림>_b'(FACE_BACK: 앞 그림에서 문·계단을 지워 처음 쓸 때 만든다), 코드 건물은 두 면 모두 문 없이.
//   뒷모습 그림이 없는 그림(FACE_SV: 통나무 취의청·천막·포달랍궁·동굴집)은 남·동만. 문이 안 보이거나 사방이 트인 그림(FACE_ANY)은 그림 그대로 네 방향.
//   길쭉한 건물의 그림 건물(paintBase)은 긴 변 방향으로 좌우가 정해져 있어, 문이 그 긴 면(또는 그 뒤)에만 온다.
// - 전각 문(hallAdd가 남긴 출입구, g.hb)은 정한 면 가운데로 옮긴다. 안에서 나오면 새 문 앞에 선다(enteredRegion).
//   장원(R.est)은 하우징이 남쪽 문을 전제로 배치를 검사하므로 그대로 남쪽.
// - 출입구 상징물(g_portal.js): 성문·패방·산문 그림은 담이 x축으로 뻗은 '지나가는 문'이다. 왼쪽·오른쪽 가장자리(맵 안쪽이면 가운데에서 가로로 먼 쪽)는 좌우를 뒤집는다(portalFlip).
// 테스트: tests/t244_facing.js. 문서: docs/tdd/08_렌더링_건물_가구.md
// 그림마다 문(계단)이 그려진 면: L = 왼쪽 아래 면(+y), R = 오른쪽 아래 면(+x)
const FACE_DOOR={house:'R',hall:'R',inn1:'L',tower2:'R',dome:'L',longhall:'R',palace:'R',hut:'L',loghut:'R',loghall:'L',tent:'R',potala:'R',cave:'L'};
const FACE_SV=new Set(['loghall','tent','potala','cave']);   // 뒷모습 그림 없음 → 남·동만
const FACE_ANY=new Set(['inn2','inn3','tower3','pagoda','pavilion','watch','ruin']);   // 문이 안 보이거나 두 면 다 계단이거나 사방이 트임
const FACE_N={S:[0,1],E:[1,0],N:[0,-1],W:[-1,0]};
// 뒷모습 = 앞 그림에서 문·계단을 지운 것. 그림 파일을 따로 싣지 않고(게임 파일 한도) 앞 그림을 처음 쓸 때 화소를 옮겨 만든다.
// 한 줄 = [종류, x0, x1, 위 a, 위 b, 아래 a, 아래 b, dx, dy]: 열 x0..x1에서 위(a+b·x) ≤ y < 아래(a+b·x)인 화소를 (x-dx, y-dy)에서 가져온다(그림 px).
//   shift = 이미 고친 화소에서 차례로(옆 벽 칸·기단을 면을 따라 되풀이), copy = 처음 그림에서, clear = 위 선 아래를 비움(튀어나온 계단). 동훈님이 다듬은 그림을 보고 승인(2026-12-24)
const FACE_BACK={house:[['copy',278,340,357.2,-.34,402,0,57,-20]],
  hall:[['clear',312,466,491.35,-.49],['shift',312,466,491.35,-.49,9999,0,86,-44]],
  inn1:[['clear',62,170,200.6,.535],['shift',62,170,200.6,.535,233.6,.535,-55,-29.425]],
  tower2:[['clear',256,350,461.65,-.535],['shift',256,350,461.65,-.535,491.65,-.535,62,-33.17]],
  dome:[['shift',75,155,240,.45,328.8,.48,42,19.32],['clear',36,140,334.5,.55],['shift',36,140,334.5,.55,367.5,.55,-62,-34.1]],
  longhall:[['clear',183,362,340,-.5],['shift',183,362,340,-.5,367,-.5,44,-22]],
  palace:[['clear',183,362,338,-.5],['shift',183,362,338,-.5,365,-.5,44,-22]],
  hut:[['shift',78,134,172,.5,283.4,.52,-52,-27.04]],
  loghut:[['shift',242,318,332.5,-.53,434.5,-.55,52,-30.16]]};
function faceBack(nm){const k=nm+'_b';if(PAINT[k])return PAINT[k];const ops=FACE_BACK[nm];if(!ops||!pOk(nm))return null;const im=PAINT[nm],W=im.naturalWidth,H=im.naturalHeight;
  /** @type {any} */const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(im,0,0);const D=g.getImageData(0,0,W,H),q=D.data,src=new Uint8ClampedArray(q);
  for(const[t,x0,x1,ta,tb,ba,bb,dx,dy]of ops){const xs=[];for(let x=x0;x<x1;x++)xs.push(x);if(t==='shift'&&dx<0)xs.reverse();
    for(const x of xs){const y0=Math.max(0,Math.floor(ta+tb*x));
      if(t==='clear'){for(let y=y0;y<H;y++)q[(y*W+x)*4+3]=0;continue}
      const y1=Math.min(H,Math.floor(ba+bb*x)),sx=x-dx,S=t==='copy'?src:q;if(sx<0||sx>=W)continue;
      for(let y=y0;y<y1;y++){const sy=Math.floor(y-dy);if(sy<0||sy>=H)continue;const i=(y*W+x)*4,j=(sy*W+sx)*4;q[i]=S[j];q[i+1]=S[j+1];q[i+2]=S[j+2];q[i+3]=S[j+3]}}}
  g.putImageData(D,0,0);c.naturalWidth=W;c.naturalHeight=H;c.complete=true;c.decode=()=>Promise.resolve();return PAINT[k]=c}
// 그림 건물이 좌우를 강제로 뒤집히는지 (paintBase: 길쭉하면 긴 변 방향으로). null = 마음대로
function faceForced(nm,b){const m=PBASE[nm];if(!m||b.w===b.h)return null;return(b.w>b.h)!==(m[2]>.5)}
// 고를 수 있는 면
function faceAllowed(b){const nm=paintBuildName(b);if(!nm||nm==='gate')return['S'];
  if(FACE_ANY.has(nm))return['S','E','N','W'];const d=FACE_DOOR[nm];if(!d)return['S'];
  const back=!FACE_SV.has(nm),fl=faceForced(nm,b);
  if(fl===null)return back?['S','E','N','W']:['S','E'];
  const vis=(fl?(d==='L'?'R':'L'):d)==='L'?'S':'E';return back?[vis,vis==='S'?'N':'W']:[vis]}
// 그 면의 문 칸(문 앞 바깥 칸)과 나오는 칸
function faceDoor(b,f){const v=FACE_N[f],mx=b.x+Math.floor(b.w/2)+.5,my=b.y+Math.floor(b.h/2)+.5;
  const x=v[0]?(v[0]>0?b.x+b.w+.5:b.x-.5):mx,y=v[1]?(v[1]>0?b.y+b.h+.5:b.y-.5):my;return faceExit({x,y,ex:x+v[0],ey:y+v[1]},v)}
// 나오는 칸이 막혔으면(못·돌) 그 옆 칸, 그다음 문 옆 칸
function faceExit(d,v){for(const[a,e]of[[d.ex,d.ey],[d.ex+v[1],d.ey+v[0]],[d.ex-v[1],d.ey-v[0]],[d.x+v[1],d.y+v[0]],[d.x-v[1],d.y-v[0]]])if(faceWalk(Math.floor(a),Math.floor(e))){d.ex=a;d.ey=e;break}return d}
const faceInB=(x,y)=>builds.some(o=>x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h);
const faceWalk=(x,y)=>walk(x,y)&&!faceInB(x,y);
// 바닥 자리(x,y)를 화면 아래쪽(앞)의 다른 건물이 덮는가. 한 칸씩 (1,1)로 내려가면 화면에서 바로 아래 TH px
const buildTall=b=>b.fl>1?towerDims(b).RH+20:130;
function gateBehind(x,y,own){return builds.some(o=>{if(o===own)return false;for(let k=1;k*TH<buildTall(o);k++)for(const e of[-.6,0,.6]){const a=x+k+e,c=y+k-e;if(a>=o.x&&a<o.x+o.w&&c>=o.y&&c<o.y+o.h)return true}return false})}
// ---- 출입구가 가려지지 않게 (2026-12-24) ----
// 1) 그리는 차례: 전각 문의 고리·이름은 제 건물(과 그 문을 덮는 앞 건물) 다음에, 전각 안·동굴의 문은 앞쪽 담·바위 다음에 그린다. g_draw.js가 정렬 직전에 부른다
function gateLift(list){const R=REGION(),B=list.filter(o=>o.b);for(const o of list){const g=o.gate;if(!g||!g.door)continue;
  if(R.cave||R.tn){o.d+=9;continue}o.d+=R.hall||R.in?2:6;
  for(const q of B){const b=q.b;if(q.d<=o.d)continue;const own=g.hb?g.hb.x===b.x&&g.hb.y===b.y:g.x>b.x-1&&g.x<b.x+b.w+1&&g.y>b.y-1&&g.y<b.y+b.h+1;if(own||gateUnder(g,b))o.d=q.d+.005}}}
function gateUnder(g,b){for(let k=1;k*TH<buildTall(b);k++)if(g.x+k>=b.x-.6&&g.x+k<b.x+b.w+.6&&g.y+k>=b.y-.6&&g.y+k<b.y+b.h+.6)return true;return false}
// 2) 출입구 그림 앞의 키 큰 나무·봉우리: 맵 안쪽 칸은 낮은 바위로 그린다(막힌 칸 그대로). 맵 앞 끝의 덤불(g_edge.js)도 이 자리는 비운다
//    칸마다 불리므로(g_draw·g_vista) 열쇠 글을 만들지 않고 지역·출입구 배열·수·첫 자리만 견준다 (새벽 점검 2026-12-25)
let GLOW_R=null,GLOW_A=null,GLOW_N=-1,GLOW_X=NaN,GLOW=new Set();
const glowKey=(i,j)=>(j+NH)*3*N+i+N;
function gateLow(i,j){const G=REGION().gates||[],x0=G.length?G[0].x:0;
  if(REG!==GLOW_R||G!==GLOW_A||G.length!==GLOW_N||x0!==GLOW_X){GLOW_R=REG;GLOW_A=G;GLOW_N=G.length;GLOW_X=x0;GLOW=new Set();for(const g of G){if(g.gyc!=null)continue;const w=g.door?1.8:3,x=Math.floor(g.x),y=Math.floor(g.y);
    for(let b=-6;b<=9;b++)for(let a=-6;a<=9;a++){const s=x+a+.5-g.x+y+b+.5-g.y,t=x+a-y-b-(g.x-g.y);if(s>.2&&s<8&&Math.abs(t)<w)GLOW.add(glowKey(x+a,y+b))}}}
  return GLOW.has(glowKey(i,j))}
function faceSet(){if(!builds||!builds.length||REGION().hall)return;const est=!!REGION().est;
  const doorB=b=>(REGION().gates||[]).some(g=>g.hb&&g.hb.x===b.x&&g.hb.y===b.y);
  let cx=0,cy=0;for(const o of builds){cx+=o.x+o.w/2;cy+=o.y+o.h/2}cx/=builds.length;cy/=builds.length;
  for(const b of builds){if(est){b._face='S';continue}const bx=b.x+b.w/2,by=b.y+b.h/2,dl=Math.hypot(cx-bx,cy-by)||1;let best=null;
    const dr=doorB(b);   // 드나드는 전각은 문이 화면에 보이는 남·동만 (동훈님 2026-12-24 "포털도 위치 조정해 지금 건물에 덮혀서 안보여")
    for(const f of faceAllowed(b)){if(dr&&f!=='S'&&f!=='E')continue;const v=FACE_N[f],d=faceDoor(b,f);let open=0,n=0;
      if(!faceWalk(Math.floor(d.x),Math.floor(d.y))||!faceWalk(Math.floor(d.ex),Math.floor(d.ey)))continue;
      for(let k=1;k<=3;k++){if(v[1])for(let x=b.x;x<b.x+b.w;x++){n++;if(faceWalk(x,v[1]>0?b.y+b.h-1+k:b.y-k))open++}
        else for(let y=b.y;y<b.y+b.h;y++){n++;if(faceWalk(v[0]>0?b.x+b.w-1+k:b.x-k,y))open++}}
      const sc=open/n+(f==='S'||f==='E'?.6:0)+(builds.length>1?2*((cx-bx)*v[0]+(cy-by)*v[1])/dl:0)+(f==='S'?.01:0)-(dr&&gateBehind(d.x,d.y,b)?4:0);
      if(!best||sc>best.sc)best={f,sc}}
    b._face=best?best.f:'S'}}
// 전각 문을 정한 면으로 옮긴다. 처음 자리(_ox·_oy)를 기억해 다시 불러도 같은 답
function faceGates(){const R=REGION();if(R.est||R.hall)return;
  for(const g of R.gates||[]){if(!g.hb||g.stair||g.home)continue;if(g._ox==null){g._ox=g.x;g._oy=g.y}
    const b=builds.find(o=>o.x===g.hb.x&&o.y===g.hb.y&&o.w===g.hb.w&&o.h===g.hb.h);const f=b&&b._face||'S';
    const d=f==='S'||!b?faceExit({x:g._ox,y:g._oy,ex:g._ox,ey:g._oy+1},FACE_N.S):faceDoor(b,f);g.x=d.x;g.y=d.y;g._ex=d.ex;g._ey=d.ey;g._face=f;
    const H=(R.halls||[]).find(h=>h.id===g.to);if(H){H.x=d.x;H.y=d.y}
    const I=REGIONS[g.to];if(I&&I.gates){const o=I.gates.find(q=>q.to===REG&&q.door);if(o){o.tx=d.ex;o.ty=d.ey}}}}
let FACE_FROM=null;
hook('leaveRegion',c=>{FACE_FROM=c.from});
hook('regionLoaded',()=>{faceSet();faceGates()});
// 전각 안에서 나왔는데 옛 남쪽 문 앞에 섰으면 새 문 앞으로 (안쪽 출입구의 tx·ty는 바깥 맵을 처음 불러야 고쳐지므로)
hook('enteredRegion',id=>{const g=(REGIONS[id].gates||[]).find(q=>q.to===FACE_FROM&&q.hb&&q._ex!=null);if(!g||!P)return;
  if(Math.hypot(P.x-g._ox,P.y-(g._oy+1))<2.5||Math.hypot(P.x-g._ex,P.y-g._ey)<2.5){const q=safeSpot(g._ex,g._ey);P.x=q.x;P.y=q.y;const t=iso(P.x,P.y);cam.x=t.x;cam.y=t.y-gH(P.x,P.y)-camDY()}});
// 그림 건물을 그릴 때: 쓸 그림(뒷모습이면 '_b')과 좌우 뒤집기. paintBase/paintBuild가 부른다
function facePic(nm,b,fl0){const f=b._face||'S',d=FACE_DOOR[nm];if(!d||FACE_ANY.has(nm))return{nm,fl:fl0};
  const forced=faceForced(nm,b);
  if(f==='N'||f==='W'){const bk=faceBack(nm);return{nm:bk?nm+'_b':nm,fl:forced===null?f==='W':forced}}
  if(forced!==null)return{nm,fl:forced};return{nm,fl:(f==='S'?'L':'R')!==d}}
// 출입구 상징물 좌우 뒤집기: 왼쪽·오른쪽 가장자리, 맵 안쪽이면 가운데에서 가로로 더 먼 것
function portalFlip(g){if(g._pf!=null&&g._pfR===REG)return g._pf;const w=N,h=NH;
  const d=[['t',g.y],['l',g.x],['b',h-g.y],['r',w-g.x]].sort((a,b)=>a[1]-b[1])[0];
  const side=d[1]<4?d[0]:Math.abs(g.x-w/2)/w>Math.abs(g.y-h/2)/h?'l':'t';
  g._pfR=REG;return g._pf=side==='l'||side==='r'}
