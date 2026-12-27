// ================= 길 내기: 어느 맵이든 출입구·이웃 맵·외딴 빈터까지 두 칸 너비 길이 있다 (동훈님 2026-12-27) =================
// "지형에 따라 입구로 가는 길이 나무로 막히거나 해서 못가는 경우도 있어 이런 부분들 잘 체크하고"
// - 바깥 맵(실내·동굴 빼고)을 만든 뒤, 바닥을 굽기 전에 한 번 돈다(regionGen 맨 뒤). 맵은 씨앗으로 늘 같으니 낸 길도 늘 같다.
// - 2×2칸 묶음으로 길을 찾아(LANE) 막은 나무·바위만 걷고, 물을 꼭 건너야 하면 다리(g 3)를 놓는다. 전각·담·벼랑·높낮이는 건드리지 않는다.
// - 이웃 맵으로 걸어 나가는 변(edges)은 양쪽 맵이 같은 자리(laneEdgeAt, 성 전체 좌표로 정함)에 길을 낸다.
// 시험: tests/t252_lane.js (모든 맵을 훑는다). 문서: docs/tdd/04_월드_지역_이동.md
const LANE_TREE=6,LANE_WET=14,LANE_POCKET=5;   // 나무·바위 한 칸, 물 한 칸을 걷는 셈(빈칸은 1), 이만큼 넓은 외딴 빈터는 잇는다
const laneOn=R=>!!R&&!R.in&&!R.hall&&!R.cave;
const laneCost=(x,y)=>x<0||y<0||x>=N||y>=NH?1/0:shapeOut(x,y)?LANE_TREE*2:objs[y][x]&&!NATURAL.has(objs[y][x])?1/0:map[y][x].g===2?LANE_WET:objs[y][x]?LANE_TREE:1;
// 이어진 칸 묶음 번호 (높낮이까지 본다)
function laneComps(){const id=new Int32Array(N*NH).fill(-1),size=[];
  for(let k=0;k<id.length;k++){if(id[k]>=0||!walk(k%N,k/N|0))continue;const c=size.length,q=[k];id[k]=c;
    for(let h=0;h<q.length;h++){const x=q[h]%N,y=q[h]/N|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,t=b*N+a;if(a<0||b<0||a>=N||b>=NH||id[t]>=0||!safeStep(x,y,a,b))continue;id[t]=c;q.push(t)}}
    size.push(q.length)}
  let main=0;size.forEach((v,k)=>{if(v>size[main])main=k});return{id,size,main}}
// from 묶음에서 w칸 너비로 모든 자리까지의 가장 싼 길. 너비 w 네모의 왼쪽 위 칸으로 자리를 센다
function laneMap(C,w){const n=N*NH,D=new Float64Array(n).fill(1/0),prev=new Int32Array(n).fill(-1),cost=new Float64Array(n),B=[];
  for(let y=0;y<NH;y++)for(let x=0;x<N;x++){let c=0;for(let j=0;j<w;j++)for(let i=0;i<w;i++){c+=laneCost(x+i,y+j);if(i&&c<1/0&&!hpass(x+i-1,y+j,x+i,y+j)||j&&c<1/0&&!hpass(x+i,y+j-1,x+i,y+j))c=1/0}cost[y*N+x]=c/w/w}
  const push=(k,d)=>{const b=Math.round(d*4);(B[b]=B[b]||[]).push(k)};
  let s=-1,sd=1/0;   // 시작: 가운데에 가장 가까운, 본디 트인 자리
  for(let k=0;k<n;k++)if(cost[k]===1&&C.id[k]===C.main){const d=Math.hypot(k%N-N/2,(k/N|0)-NH/2);if(d<sd){sd=d;s=k}}
  if(s<0)return null;D[s]=0;push(s,0);
  for(let b=0;b<B.length;b++)for(const k of B[b]||[]){if(Math.round(D[k]*4)!==b)continue;const x=k%N,y=k/N|0;
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,c=y+dy,t=c*N+a;if(a<0||c<0||a+w>N||c+w>NH||cost[t]===1/0)continue;const d=D[k]+Math.max(.25,Math.round(cost[t]*4)/4);if(d>=D[t]-1e-9)continue;
      let ok=true;for(let q=0;q<w&&ok;q++)ok=dx?hpass(dx>0?x+w-1:x,y+q,dx>0?x+w:x-1,y+q):hpass(x+q,dy>0?y+w-1:y,x+q,dy>0?y+w:y-1);
      if(ok){D[t]=d;prev[t]=k;push(t,d)}}}
  return{D,prev,w}}
// ends(후보 칸) 가운데 가장 싸게 닿는 곳까지 길을 낸다. 못 닿으면 false
function laneCut(M,ends){if(!M)return false;let e=-1;for(const k of ends)if(k>=0&&(e<0||M.D[k]<M.D[e]))e=k;if(e<0||M.D[e]===1/0)return false;
  for(let k=e;k>=0;k=M.prev[k])for(let j=0;j<M.w;j++)for(let i=0;i<M.w;i++){const x=k%N+i,y=(k/N|0)+j;if(shapeOut(x,y)){SHP.out[y*N+x]=0;objs[y][x]=null}if(NATURAL.has(objs[y][x]))objs[y][x]=null;if(map[y][x].g===2)map[y][x].g=3}
  return true}
// 이웃 맵과 맞닿은 변에서 넘어가는 자리(칸 번호): 두 맵이 같은 답을 얻게 성 전체 그림으로 고른다. 길 > 빈 땅 > 나무 > 물, 같으면 가운데
function laneEdgeAt(R,side){const w=R.win;if(!w||!R.edges||!R.edges[side])return-1;
  const F=pvFull(w.k),ns=side==='n'||side==='s',L=(ns?w.r+(side==='s'?1:0):w.c+(side==='e'?1:0))*PV_W,o=(ns?w.c:w.r)*PV_W;
  const v=(a,b)=>{const g=F.map[b][a].g,ob=F.objs[b][a];return g===1||g===3?0:ob&&!NATURAL.has(ob)?99:g===2?9:ob?3:1};
  let best=20,bs=1/0;for(let t=3;t<PV_W-4;t++){let s=Math.abs(t-20)*.05;for(let i=0;i<2;i++)for(const d of[-1,0])s+=ns?v(o+t+i,L+d):v(L+d,o+t+i);if(s<bs){bs=s;best=t}}
  return best}
// 그 변의 어귀들: 넘어가는 자리 하나 + 성 전체 자리로 정한 둘째 어귀 (두 맵이 같다)
function laneEdges(R,side){const a=laneEdgeAt(R,side);if(a<0)return[];const w=R.win,ns=side==='n'||side==='s',L=(ns?w.r+(side==='s'?1:0):w.c+(side==='e'?1:0)),h=hash(L*7+(ns?3:0),(ns?w.c:w.r)*5+w.k.length*11);
  const b=a>19?Math.round(5+h*(a-19)):Math.round(a+14+h*(33-a-14)),out=[a];
  // 변을 가로지르는 길은 모두 어귀 (변을 따라 길게 뻗은 길은 빼고)
  const F=pvFull(w.k),o=(ns?w.c:w.r)*PV_W,rd=t=>[0,-1].every(d=>{const g=ns?F.map[L*PV_W+d][o+t].g:F.map[o+t][L*PV_W+d].g;return g===1||g===3});
  for(let t=3;t<PV_W-3;t++){if(!rd(t))continue;let e=t;while(e+1<PV_W-3&&rd(e+1))e++;const c=(t+e)>>1;if(e-t<7&&out.every(q=>Math.abs(q-c)>=6))out.push(c);t=e}
  if(b>3&&b<35&&out.every(q=>Math.abs(q-b)>=11))out.push(b);
  return out}
const laneAround=(x,y,r)=>{const o=[];x=Math.floor(x);y=Math.floor(y);for(let j=y-r;j<=y+r;j++)for(let i=x-r;i<=x+r;i++)if(i>=0&&j>=0&&i<N&&j<NH)o.push(j*N+i);return o};
// 경공으로만 오르는 언덕(HKN) 위에 동굴 입구가 놓이면 그 언덕을 둘레 땅 높이로 내린다 (태산·태항산·나부산 석굴이 걸어서 못 들어가는 곳이었다)
function laneKnoll(g){if(!HKN||!g.caveIn||!(g.x>=0))return;const q=laneAround(g.x,g.y,1).filter(k=>HKN[k]);if(!q.length)return;
  const seen=new Set(q);let lv=99;for(let h=0;h<q.length;h++){const x=q[h]%N,y=q[h]/N|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k=b*N+a;if(a<0||b<0||a>=N||b>=NH||seen.has(k))continue;if(HKN[k]){seen.add(k);q.push(k)}else if(!HST[k])lv=Math.min(lv,ELV[k])}}
  if(lv<99)for(const k of q){ELV[k]=lv;HKN[k]=0}}
function laneFix(id){const R=REGIONS[id];if(!laneOn(R))return;shapeGen(id);
  /** @type {[string,number][]} */
  const edges=[];for(const s of['w','e','n','s'])for(const t of laneEdges(R,s))edges.push([s,t]);
  for(const g of R.gates||[])laneKnoll(g);
  const C=laneComps();if(!C.size.length)return;const M2=laneMap(C,2),M1=laneMap(C,1);
  for(const g of R.gates||[]){if(g.gyc!=null||!(g.x>=0))continue;   // 기연동굴은 길을 다 낸 땅에서 자리를 고른다 (g_reach.js)
    const x=Math.floor(g.x),y=Math.floor(g.y);
    const wide=laneCut(M2,laneAround(x-.5,y-.5,1));   // 넓은 길은 둘레까지, 마지막 한 칸은 출입구 칸까지 꼭 (굴 어귀는 바위에 둘려 있다)
    laneCut(M1,[y*N+x])||wide||laneCut(M1,laneAround(x,y,1))}
  for(const[s,t]of edges){const k=s==='w'?t*N:s==='e'?t*N+N-2:s==='n'?t:(NH-2)*N+t;laneCut(M2,[k])||laneCut(M1,[k])}
  for(const[x,y]of shapeArrive(id))if(x>=0&&y>=0&&x<N&&y<NH&&C.id[Math.floor(y)*N+Math.floor(x)]!==C.main)laneCut(M1,[Math.floor(y)*N+Math.floor(x)]);   // 다른 맵에서 넘어와 내려서는 자리
  // 외딴 빈터: 가장 싼 문을 하나 낸다 (담·벼랑에 둘린 곳은 그대로)
  const E=laneComps();E.size.forEach((v,c)=>{if(c===E.main||v<LANE_POCKET)return;const ks=[];for(let k=0;k<E.id.length;k++)if(E.id[k]===c)ks.push(k);laneCut(M1,ks)})}
hook('regionGen',laneFix);
// 사람이 나무·바위와 한 칸에 겹쳐 서지 않게
hook('regionLoaded',id=>{if(!laneOn(REGIONS[id]))return;for(const n of NPCF){const x=Math.floor(n.x),y=Math.floor(n.y);if(objs[y]&&NATURAL.has(objs[y][x]))objs[y][x]=null}});
