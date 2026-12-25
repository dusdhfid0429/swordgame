// ================= 맵 앞쪽(화면 아래) 끝의 마감: 앞 숲 그늘 (동훈님 2026-12-26) =================
// "아래쪽에 이어지는 느낌도 나쁘진 않는데 마감이 너무 좋지않아" → 시안 셋(숲 그늘·어둠·안개) 가운데 '앞 숲 그늘'로 정함.
// 화면 구성: 위 = 원경(맵 뒤쪽 끝에서만), 가운데 = 걸어다니는 땅, 아래 = 단추를 받치는 어둡고 흐린 앞 풍경.
// - 땅은 g_vista.js vistaExt가 거울로 조금 이어 깐다. 거울 나무는 그리지 않는다(맵 끝이 어딘지 모르고 주인공이 묻혔다).
// - 맵 끝 두 줄의 나무·바위는 낮은 덤불로 그린다(막힌 칸은 그대로). 바로 바깥에도 덤불 한 줄. 출입구 앞은 비운다.
// - 그 앞에 크고 흐린 나무(사막·협곡은 바위) 띠를 세우고 아래를 그늘로 채운다.
// - 주인공이 앞 끝에 가까우면 카메라를 올려 빈 땅이 덜 보이게 한다(edgeCam, camDY가 더한다).
// - 걸어서 이웃 맵으로 넘어가는 변(REGION().edges)은 덤불을 세우지 않는다. 길이 막혀 보이면 안 된다.
// 값: data/terrain.json VISTAK.edge. 테스트: tests/t247_edge.js. 문서: docs/tdd/05_지형_높낮이_계절_화풍.md
const EK=VK.edge;
const edgeOn=()=>!!P&&vistaOpen()&&!!ground&&!ground.chunked;
// 이 칸(맵 바깥이면 바로 바깥 줄)의 변이 이웃 맵으로 열려 있나
function edgeWay(i,j){const e=REGION().edges;return!!e&&(!!e.e&&i>=N-2||!!e.s&&j>=NH-2)}
function edgeLow(i,j){return(i>=N-2||j>=NH-2)&&edgeOn()&&!edgeWay(i,j)}
const edgeRock=()=>EK.rock.includes(VISTA.vk);
// 구워 둔 그림: low 낮은 덤불, far 흐린 앞 숲. 원경 종류·계절 눈·그림이 바뀌면 다시 굽는다
/** @type {{key:string,low:HTMLCanvasElement[],far:HTMLCanvasElement[]}} */
const EDGE={key:'',low:[],far:[]};
function edgeBake(){const rock=edgeRock(),src=rock?SPRITES.rock:PINES,snow=!rock&&(/snow/.test(VISTA.vk||'')||!!SM&&SM.snow>.5),key=[VISTA.vk,snow,src[0].width,src[0].height,VISTA.pn||0].join();if(EDGE.key===key)return EDGE;
  for(const c of[...EDGE.low,...EDGE.far])freeCv(c);EDGE.key=key;EDGE.low=[];EDGE.far=[];
  // 어둡게는 덧칠로(filter가 없는 브라우저에서도 밝은 나무가 뜨지 않게), 흐리게만 filter
  const mk=(s,w,h,dk,bl,pad,crop)=>{const c=document.createElement('canvas');c.width=Math.ceil(w+pad*2);c.height=Math.ceil(h*crop+pad);const g=c.getContext('2d');g.imageSmoothingQuality='high';if(bl)g.filter=`blur(${bl}px)`;g.drawImage(s,pad,pad,w,h);g.filter='none';g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(${rock?'26,17,10':'9,14,8'},${dk})`;g.fillRect(0,0,c.width,c.height);return c};
  for(let q=0;q<3;q++){const b=src[q%src.length],s=snow?snowSpr(b,'pine'):null,L=s?[b,s]:[b];
    const one=(k,dk,bl,pad,crop)=>{const c=mk(L[0],b.width*k,b.height*k,dk,bl,pad,crop);if(L[1]){const d=mk(L[1],b.width*k,b.height*k,dk,bl,pad,crop);c.getContext('2d').drawImage(d,0,0);freeCv(d)}return c};
    EDGE.low.push(one((rock?.62:.42)+q*.06,.16,0,0,1));
    // 앞 숲은 흐리므로 반 크기로 굽는다. 아래쪽은 그늘에 묻히니 위 8할만
    EDGE.far.push(one(EK.k*(rock?PINES[0].height/b.height*.8:1)/2,.68,1.6,8,rock?.85:.8))}
  return EDGE}
// 맵 안 끝 두 줄의 나무·바위 자리에 덤불. 그렸으면 true
function edgeBush(list,i,j){if(gateLow(i,j))return true;const h=hash(i*3+1,j*5+2);if(h<.3)return true;edgePut(list,i,j,h);return true}
function edgePut(list,i,j,h){const p=toScreen(Math.min(i,N-1)+.5,Math.min(j,NH-1)+.5),x=p.x+((i-Math.min(i,N-1))-(j-Math.min(j,NH-1)))*TW/2,y=p.y+((i-Math.min(i,N-1))+(j-Math.min(j,NH-1)))*TH/2;
  if(x<-70||x>W+70||y<-10||y>H+70)return;const s=edgeBake().low[Math.floor(h*97)%3];list.push({d:i+j+1,edge:1,f:()=>ctx.drawImage(s,x-s.width/2,y-s.height+8)})}
hook('drawList',list=>{if(!edgeOn())return;const o=toScreen0(0,0),V=vExtView(o);if(!V.on)return;
  for(let k=Math.max(0,Math.floor(V.i0));k<Math.min(N,V.i1+3);k++){const h=hash(k*3+1,NH*5+2);if(h>.12&&!edgeWay(k,NH)&&!gateLow(k,NH)&&!gateLow(k-1,NH-1))edgePut(list,k,NH,h)}
  for(let k=Math.max(0,Math.floor(V.j0));k<Math.min(NH,V.j1+3);k++){const h=hash(N*3+1,k*5+2);if(h>.12&&!edgeWay(N,k)&&!gateLow(N,k)&&!gateLow(N-1,k-1))edgePut(list,N,k,h)}
  list.push({L:LY.ENT,d:1e6,edge:2,f:()=>edgeFront(o)})});
// 앞 숲 띠와 그 아래 그늘
function edgeFront(o){const A=edgeBake().far,T=EK.at,at=(x,y)=>[o.x+(x-y)*TW/2,o.y+(x+y)*TH/2],L=[];
  const put=(x,y,h)=>{const q=at(x,y),c=A[Math.floor(h*97)%3];if(q[0]>-c.width&&q[0]<W+c.width&&q[1]>-10&&q[1]<H+c.height)L.push([q[1],q[0],c])};
  for(let k=-4;k<Math.max(N,NH)+T;k+=EK.step){const h=hash(Math.round(k*20),7),g=hash(Math.round(k*20),11);if(k<N+T)put(k,NH+T+h*1.1,h);if(k<NH+T)put(N+T+g*1.1,k,g)}
  put(N+T+.4,NH+T+.4,.2);put(N+T+1.8,NH+T+1.8,.6);   // 맨 앞 모서리의 틈
  L.sort((a,b)=>a[0]-b[0]);for(const[y,x,c]of L)ctx.drawImage(c,x-c.width,y-c.height*1.1,c.width*2,c.height*2);
  // 그늘: 두 변을 따라 비튼 네모 둘 (모서리에서는 겹쳐 더 어둡다)
  const c=(VK.dim[VISTA.vk]||VK.dim._).split(',').map(v=>Math.round(+v*.55)).join();
  for(const s of[1,-1]){const x=o.x+(s>0?-NH*TW/2:N*TW/2),y=o.y+(s>0?NH:N)*TH/2+(T+.3)*TH;ctx.save();ctx.transform(1,s*TH/TW,0,1,x,y);
    const g=ctx.createLinearGradient(0,0,0,TH*EK.fill);g.addColorStop(0,`rgba(${c},0)`);g.addColorStop(.4,`rgba(${c},.72)`);g.addColorStop(1,`rgba(${c},.97)`);ctx.fillStyle=g;ctx.fillRect(-x,0,W,H*2);ctx.restore()}}
// 앞 끝에 가까울수록 카메라를 올리는 px
function edgeCam(){if(!P||typeof EDGE==='undefined'||!edgeOn())return 0;const e=Math.min(N-P.x,NH-P.y),k=clamp((EK.camN-e)/(EK.camN-1),0,1);return H*EK.cam*k*k*(3-2*k)}
