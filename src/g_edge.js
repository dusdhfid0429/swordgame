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
function edgeWay(i,j){const e=REGION().edges;return!!e&&(!!e.e&&i>=N-2||!!e.s&&j>=NH-2)&&(!SHP.way||shapeWay(Math.min(i,N-1),Math.min(j,NH-1)))}
function edgeLow(i,j){return shapeFr(i,j)<=2&&edgeOn()&&!edgeWay(i,j)}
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
  // 깎인 앞쪽 바깥 칸: 끝선 가까이는 촘촘한 덤불, 멀수록 드물게 (g_shape.js)
  if(SHP.cut&&SHP.out&&SHP.id===REG){const c0=Math.floor(-o.x/(TW/2))-1,c1=Math.ceil((W-o.x)/(TW/2))+1;for(let c=Math.max(1-NH,c0);c<Math.min(N,c1);c++){const m=isNaN(SHP.F[c+NH])?2*Math.max(0,-c)+c:Math.round(SHP.F[c+NH])-1;
    for(let r=m+((m+c)&1);r<m+12;r+=2){const i=(r+c)/2,j=(r-c)/2;if(i<0||j<0||i>=N||j>=NH||!SHP.out[j*N+i]||map[j][i].g===2||gateLow(i,j))continue;const h=hash(i*3+1,j*5+2);if(h>(r<m+4?.18:.5))edgePut(list,i,j,h)}}}
  list.push({L:LY.ENT,d:1e6,edge:2,f:()=>edgeFront(o)})});
// 앞 숲 띠와 그 아래 그늘: 땅의 앞 끝 선(shF, g_shape.js)을 따라간다
let EDGE_RAMP=null;
function edgeRamp(c){if(EDGE_RAMP&&EDGE_RAMP._k===c)return EDGE_RAMP;if(!EDGE_RAMP){EDGE_RAMP=document.createElement('canvas');EDGE_RAMP.width=4;EDGE_RAMP.height=128}const g=EDGE_RAMP.getContext('2d');g.clearRect(0,0,4,128);EDGE_RAMP._k=c;
  const q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,`rgba(${c},0)`);q.addColorStop(.4,`rgba(${c},.72)`);q.addColorStop(1,`rgba(${c},.97)`);g.fillStyle=q;g.fillRect(0,0,4,128);return EDGE_RAMP}
function edgeFront(o){if(!SHP.F||SHP.id!==REG)return;const A=edgeBake().far,T=EK.at*TH,L=[],c0=-o.x/(TW/2)-4,c1=(W-o.x)/(TW/2)+4;
  const put=(c,h,d)=>{const x=o.x+c*TW/2,y=o.y+shF(c)+T+d*TH,s=A[Math.floor(h*97)%3];if(y>-10&&y<H+s.height*2)L.push([y,x,s])};
  for(let k=Math.floor(c0/EK.step);k*EK.step<c1;k++){const h=hash(k*30,7);put(k*EK.step,h,h*1.1)}
  L.sort((a,b)=>a[0]-b[0]);for(const[y,x,c]of L)ctx.drawImage(c,x-c.width,y-c.height*1.1,c.width*2,c.height*2);
  // 그늘: 기기 화소에 맞춘 좁은 세로 띠마다 앞 끝 선에 맞춰 내린다 (이음매가 보이지 않게)
  const c=(VK.dim[VISTA.vk]||VK.dim._).split(',').map(v=>Math.round(+v*.55)).join(),rp=edgeRamp(c),M=ctx.getTransform(),w=8,cw=ctx.canvas.width,fh=EK.fill*TH;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=`rgba(${c},.97)`;
  for(let x=0;x<cw;x+=w){const g=((x+w/2-M.e)/M.a-o.x)/(TW/2),y=Math.round((o.y+(shF(g-1.5)+shF(g)*2+shF(g+1.5))/4+T+.3*TH)*M.d+M.f),e=Math.round(fh*M.d);if(y>=ctx.canvas.height)continue;ctx.drawImage(rp,x,y,w,e);if(y+e<ctx.canvas.height)ctx.fillRect(x,y+e,w,ctx.canvas.height-y-e)}
  ctx.restore()}
// 앞 끝에 가까울수록 카메라를 올리는 px
function edgeCam(){if(!P||typeof EDGE==='undefined'||!edgeOn())return 0;const e=SHP.F&&SHP.id===REG?((shF(P.x-P.y)+(ELV?gH(P.x,P.y):0))/(TH/2)-P.x-P.y)/2:Math.min(N-P.x,NH-P.y),k=clamp((EK.camN-e)/(EK.camN-1),0,1);return H*EK.cam*k*k*(3-2*k)}
