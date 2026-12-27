// ================= 닿는 자리: 채집물·상자·기연동굴·증인·흔적·무덤은 언제나 걸어서 갈 수 있는 곳에 (동훈님 2026-12-27) =================
// "원경이 적용되면서 기존에 동굴이나 기연상자 채집물등이 갈수 없는 위치에 있어 이부분들 조정해줘"
// - 채집물은 맵을 만들 때 놓이는데 그 뒤에 가장자리를 깎고(g_shape.js) 바위·나무를 다시 세워, 깎인 땅이나 바위 속에 남았다.
// - 땅 모양이 다 정해진 뒤(regionGen 맨 끝) 기연동굴 입구(gycPlace)와 증인·흔적(gyclPlace)을 놓는다. 옛 저장에 남은 막힌 자리는 가까운 닿는 자리로 옮긴다.
// - 놓을 것이 다 놓인 뒤(regionLoaded 맨 끝) 채집물·상자·무덤·서 있는 무인을 한 번 훑어, 못 닿는 것만 가까운 닿는 칸으로 옮긴다. 맵이 같으면 옮긴 자리도 같다.
// 그래서 이 파일은 regionGen·regionLoaded를 거는 다른 파일보다 뒤에 있어야 한다 (build.py PARTS). 시험: tests/t256_reach.js. 문서: docs/tdd/04
/** @type {{C:any,ok:Set<number>}|null} */
let REACH=null;
// 출입구에서 걸어 닿는 땅 (이웃 맵과 이어진 맵·출입구가 없는 맵은 가장 넓은 땅도)
function reachScan(){const C=laneComps(),ok=new Set();
  for(const g of REGION().gates||[])if(g.gyc==null&&g.x>=0)for(const k of laneAround(g.x,g.y,1)){const c=C.id[k];if(c>=0&&C.size[c]>=SAFE_MIN)ok.add(c)}
  if((!ok.size||REGION().edges)&&C.size.length)ok.add(C.main);REACH={C,ok}}
const reachAt=(i,j)=>!!REACH&&i>=0&&j>=0&&i<N&&j<NH&&REACH.ok.has(REACH.C.id[j*N+i]);
const reachXY=(x,y)=>reachAt(Math.floor(x),Math.floor(y));
// 손이 닿는 거리(1.25칸) 안에 설 자리가 있나
const reachBy=(x,y)=>reachXY(x,y)||!shapeOut(Math.floor(x),Math.floor(y))&&laneAround(x,y,2).some(k=>reachAt(k%N,k/N|0)&&Math.hypot(k%N+.5-x,(k/N|0)+.5-y)<1.25);
// (x,y)에서 가장 가까운 닿는 빈 칸. good으로 더 거르고, 같은 거리 언저리에서는 자리마다 다르게 흩는다
function reachNear(x,y,good,r=16){let b=null,bs=1/0;const i0=Math.floor(x),j0=Math.floor(y),gs=REGION().gates||[];
  for(let j=Math.max(1,j0-r);j<=Math.min(NH-2,j0+r);j++)for(let i=Math.max(1,i0-r);i<=Math.min(N-2,i0+r);i++){if(!reachAt(i,j)||objs[j][i])continue;
    const s=Math.hypot(i-i0,j-j0)+hash(i*31+i0*7,j*17+j0*5)*3;if(s>=bs)continue;
    if(gs.some(g=>Math.hypot(g.x-i-.5,g.y-j-.5)<2)||good&&!good(i,j))continue;bs=s;b={x:i+.5,y:j+.5}}
  return b}
const reachFree=(i,j)=>!nodes.some(n=>Math.hypot(n.x-i-.5,n.y-j-.5)<1)&&!NPCF.some(n=>Math.hypot(n.x-i-.5,n.y-j-.5)<1.2);
const reachShore=(i,j)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>map[j+b]&&map[j+b][i+a]&&map[j+b][i+a].g===2);
hook('regionGen',id=>{reachScan();gycPlace(id);gyclPlace(id)});
hook('regionLoaded',id=>{if(isPvFull(id))return;reachScan();
  const lost=[];
  for(const n of nodes){if(n.t==='fish'?reachBy(n.x,n.y):reachXY(n.x,n.y))continue;
    const i0=Math.floor(n.x),j0=Math.floor(n.y),g0=map[j0]&&map[j0][i0]?map[j0][i0].g:0,grow=n.t==='herb'||n.t==='wood'||n.t==='ore';
    // 물고기는 물가로, 약초·광석·나무는 되도록 있던 땅과 같은 바닥으로
    const p=n.t==='fish'?reachNear(n.x,n.y,(i,j)=>reachShore(i,j)&&reachFree(i,j),N):
      grow&&reachNear(n.x,n.y,(i,j)=>map[j][i].g===g0&&reachFree(i,j),8)||grow&&reachNear(n.x,n.y,(i,j)=>![1,2,3,4].includes(map[j][i].g)&&reachFree(i,j),12)||reachNear(n.x,n.y,reachFree,N);
    if(p){n.x=p.x;n.y=p.y}else lost.push(n)}
  if(lost.length)nodes=nodes.filter(n=>!lost.includes(n));
  for(const t of G.tombs||[])if(t.reg===id&&!reachBy(t.x,t.y)){const p=reachNear(t.x,t.y,reachFree,N);if(p){t.x=p.x;t.y=p.y}}
  // 무인: 다른 이가 선 칸은 피하고(빈 칸이 없으면 겹쳐서라도 닿는 곳에)
  const cell=(i,j)=>j*N+i,at=new Set(mobs.map(m=>cell(Math.floor(m.x),Math.floor(m.y))));
  for(const m of mobs)if(m.fixed&&!reachBy(m.x,m.y)){const p=reachNear(m.x,m.y,(i,j)=>!at.has(cell(i,j))&&reachFree(i,j),N)||reachNear(m.x,m.y,null,N);
    // 지키는 자리(post)도 같이 옮긴다: 두면 막힌 옛 자리로 되돌아가려 한다
    if(p){m.x=p.x;m.y=p.y;at.add(cell(Math.floor(p.x),Math.floor(p.y)));if(m.post){m.post.x=p.x;m.post.y=p.y}if(m.home){m.home.x=p.x;m.home.y=p.y}}}});
