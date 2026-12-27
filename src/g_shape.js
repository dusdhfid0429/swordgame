// ================= 지형 따라 잡는 맵 모양 (동훈님 2026-12-27) =================
// "모든 맵이 꼭 마름모일 필요가 있어? 원경을 적용하였으니 지형에 맞는 모양이여도 될것 같은데"
// 칸 판(N×NH)은 그대로 두고 가장자리 칸을 '바깥'으로 돌려 땅의 테두리를 구불구불하게 깎는다.
// - 바깥 칸은 objs 'cliff'(막힘, 그리지 않음)라 충돌·길찾기·몹은 손대지 않는다. 출입구·길·전각·도착 자리·이웃 맵으로 난 어귀 둘레는 깎지 않는다.
// - 순서(regionGen): 깎기(shapeGen) → 길 내기(g_lane.js, 막히면 바깥 칸을 되돌린다) → 마무리(shapeSeal: 화면 세로줄마다 땅의 위 끝·아래 끝)
// - 뒤쪽(화면 위): 바닥을 다 그린 다음 위 끝 선 밖에 원경을 다시 덮고(shapeBack), 원경 종류마다 다른 테두리(언덕·모래 언덕·눈 등성이·바위·안개)와 먼 나무를 세운다.
//   바닥을 굽는 코드는 하나도 바꾸지 않으므로 높낮이 맵·계절 겹·질감에 똑같이 통한다.
// - 앞쪽(화면 아래): 아래 끝 선을 따라 덤불·앞 숲 그늘을 세운다 (g_edge.js가 shF를 읽는다).
// 줄 번호 c = i-j (화면 가로 TW/2 간격), 깊이 r = i+j (화면 세로 TH/2 간격).
// 값: data/terrain.json VISTAK.shape. 시험: tests/t253_shape.js. 문서: docs/tdd/05_지형_높낮이_계절_화풍.md
const SK=VK.shape;
/** @type {{id:string,cut:boolean,out:Uint8Array|null,B:Float32Array|null,F:Float32Array|null,hB:Float32Array|null,hF:Float32Array|null,cL:number,cR:number,rL:number,rR:number,way:Uint8Array|null,ways:Record<string,number[]>|null,sd:number}} */
const SHP={id:'',cut:false,out:null,B:null,F:null,hB:null,hF:null,cL:0,cR:0,rL:0,rR:0,way:null,ways:null,sd:0};
const shapeCutOn=R=>VISTA.on&&laneOn(R)&&!R.hg;   // 현공사는 벼랑 자체가 맵 모양이다
// 다른 맵의 출입구가 내려놓는 자리 (한 번 모아 둔다)
let SHP_ARR=null;
function shapeArrive(id){if(!SHP_ARR){SHP_ARR={};for(const k in REGIONS)if(!k.startsWith('gyc_'))for(const g of REGIONS[k].gates||[])if(g.to&&g.tx!=null)(SHP_ARR[g.to]=SHP_ARR[g.to]||[]).push([g.tx,g.ty])}return SHP_ARR[id]||[]}
function shapeKeep(R,id){const K=new Uint8Array(N*NH),put=(x,y,r)=>{for(const k of laneAround(x,y,r))K[k]=1};
  for(let j=0;j<NH;j++)for(let i=0;i<N;i++){const k=j*N+i,g=map[j][i].g,o=objs[j][i];
    const rim=R.edges&&(R.edges.w&&i<2||R.edges.n&&j<2||R.edges.e&&i>N-3||R.edges.s&&j>NH-3);   // 이웃 변을 따라 뻗은 길은 지키지 않는다 (어귀는 lim이 연다)
    if((g===1||g===3)&&!rim||g===4||g===13||o&&!NATURAL.has(o)&&o!=='cliff'||HWL&&HWL[k]||HST&&HST[k]||HBR&&HBR[k])put(i,j,1)}
  for(const b of builds||[])for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)put(x,y,2);
  for(const g of R.gates||[])if(g.x>=0&&g.gyc==null)put(g.x,g.y,SK.gate);
  for(const p of plots||[])put(p.x,p.y,1);   // 밭과 상자는 자리가 정해져 있다
  for(const n of nodes)if(n.t==='chest')put(n.x,n.y,1);
  for(const n of R.npcs||[])if(n.x>=0&&!n.gyw)put(n.x,n.y,2);   // 기연 증인(gyw)은 판마다 달라 땅 모양을 바꾸지 않는다
  for(const[x,y]of shapeArrive(id))put(x,y,2);
  return K}
// 네모반듯한 돌마당(성읍 광장·대연무장)의 테두리를 닳은 듯 구불구불하게: 가장자리 두어 칸을 둘레 땅으로. 걷는 데는 상관없고 전각·담 둘레는 그대로
function shapeWorn(sd){const D=new Int8Array(N*NH).fill(99),near=new Int8Array(N*NH).fill(-1),q=[],keep=new Uint8Array(N*NH);
  for(let j=0;j<NH;j++)for(let i=0;i<N;i++){const k=j*N+i,g=map[j][i].g,o=objs[j][i];if(o&&!NATURAL.has(o)&&o!=='lamp')for(const a of laneAround(i,j,1))keep[a]=1;if([0,6,7,8,9,10,11,12].includes(g)){D[k]=0;near[k]=g;q.push(k)}}
  for(let h=0;h<q.length;h++){const k=q[h],x=k%N,y=k/N|0;if(D[k]>=3)continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,t=b*N+a;if(a<0||b<0||a>=N||b>=NH||D[t]<99||map[b][a].g!==4)continue;D[t]=D[k]+1;near[t]=near[k];q.push(t)}}
  for(let k=0;k<D.length;k++){const x=k%N,y=k/N|0;if(D[k]<1||D[k]>3||keep[k]||map[y][x].g!==4)continue;if(vn(x*.31+sd,y*.31)*1.15+vn(x*.9,y*.9+sd)*.3-D[k]*.2>.42)map[y][x].g=near[k]}}
function shapeGen(id){const R=REGIONS[id];SHP.id=id;SHP.out=null;SHP.way=SHP.ways=null;SHP.cut=shapeCutOn(R);if(!SHP.cut)return;
  let sd=7;for(const c of id)sd=(sd*31+c.charCodeAt(0))%9973;SHP.sd=sd;const s=sd/13,O=SHP.out=new Uint8Array(N*NH);if(R.lm||/^ar_|^acad_/.test(id)||R.hq)shapeWorn(sd%31);const K=shapeKeep(R,id),wy=SHP.way=new Uint8Array(N*NH);
  const flat=ELV?SK.elev:1,wave=(t,q,m)=>{const v=clamp((vn(t*.15+s,q)*.72+vn(t*.42+s,q+9)*.28-.24)*1.9,0,1);return(m[0]+(m[1]-m[0])*v)*flat};
  // 이웃 맵으로 난 어귀: 그 둘레는 끝까지 열어 둔다. 두 맵이 같은 자리를 연다 (laneEdges)
  /** @type {Record<string,number[]>} */
  const way={};for(const e of['w','e','n','s'])way[e]=laneEdges(R,e);SHP.ways=way;
  const lim=(e,t)=>{let d=99;for(const o of way[e])d=Math.min(d,Math.max(0,Math.abs(t-o-.5)-SK.way));return d};
  // 이웃과 맞닿은 변은 어귀 말고는 적어도 한 칸 깎는다: 한쪽만 열려 넘어간 자리가 막히지 않게
  const dep=(e,t,v)=>{if(!way[e].length)return v;const l=lim(e,t);return l?Math.min(Math.max(1,v),Math.max(1,l)):0};
  const m=Math.min(N,NH)/40,cn=q=>(SK.corner[0]+(SK.corner[1]-SK.corner[0])*hash(sd,q))*m;
  const cb=[cn(1)*1.15,cn(2),cn(3),cn(4)*.7];   // 위·왼쪽·오른쪽·아래 모서리
  for(let j=0;j<NH;j++)for(let i=0;i<N;i++){const k=j*N+i,I=N-1-i,J=NH-1-j;if(K[k])continue;
    const w=dep('w',j,wave(j,1.3,SK.back)),n=dep('n',i,wave(i,5.1,SK.back)),e=dep('e',j,wave(j,9.7,SK.front)),so=dep('s',i,wave(i,13.3,SK.front)),z=(vn(i*.5+s,j*.5)-.5)*1.6;
    const near=(p,a)=>way[p].some(o=>Math.abs(a-o-.5)<=SK.way+1);
    const corner=(i+j+z<cb[0]&&!near('w',j)&&!near('n',i))||(i+J+z<cb[1]&&!near('w',j)&&!near('s',i))||(I+j+z<cb[2]&&!near('e',j)&&!near('n',i))||(I+J+z<cb[3]&&!near('e',j)&&!near('s',i));
    if(i<w||j<n||I<e||J<so||corner)O[k]=1}
  // 어귀 표시 (덤불을 세우지 않고 땅이 이어지게)
  for(const[p,L]of Object.entries(way))for(const o of L)for(let t=Math.ceil(o-SK.way);t<=o+1+SK.way;t++)for(let d=0;d<3;d++){const x=p==='w'?d:p==='e'?N-1-d:t,y=p==='n'?d:p==='s'?NH-1-d:t;if(x>=0&&y>=0&&x<N&&y<NH){wy[y*N+x]=1;if(d<2&&NATURAL.has(objs[y][x]))objs[y][x]=null}}
  // 바깥으로 돌리고, 새 뒤쪽 끝에는 그 맵에 있던 나무·바위를 옮겨 세운다
  const kinds=[];for(let j=0;j<NH;j++)for(let i=0;i<N;i++)if(objs[j][i]&&NATURAL.has(objs[j][i]))kinds.push(objs[j][i]);
  for(let k=0;k<O.length;k++)if(O[k])objs[k/N|0][k%N]='cliff';
  for(let j=0;j<NH;j++)for(let i=0;i<N;i++){const k=j*N+i;if(O[k]||K[k]||wy[k]||objs[j][i]||!kinds.length||map[j][i].g===2)continue;
    const d=i&&!O[k-1]||!i&&wy[k]?1:0,back=(i===0||O[k-1])||(j===0||O[k-N]);if(!back||d&&j&&!O[k-N])continue;
    if(hash(i*13+sd,j*17+9)<SK.rim)objs[j][i]=kinds[Math.floor(hash(i*7+3,j*11+sd)*kinds.length)]}}
// 길 내기가 끝난 뒤: 세로줄마다 땅의 위 끝(B)·아래 끝(F). 땅 한가운데 남은 바깥 칸은 보이는 바위로
function shapeSeal(id){const R=REGIONS[id];if(!laneOn(R)||SHP.id!==id)return;const n=N+NH+1,B=SHP.B=new Float32Array(n).fill(NaN),F=SHP.F=new Float32Array(n).fill(NaN),hB=SHP.hB=new Float32Array(n),hF=SHP.hF=new Float32Array(n),O=SHP.out,rock=TP&&TP.sand?'spire':'rock';
  let cL=1e9,cR=-1e9;
  for(let c=1-NH;c<N;c++){let a=-1,b=-1;for(let r=Math.abs(c);;r+=2){const i=(r+c)/2,j=(r-c)/2;if(i>=N||j>=NH)break;if(O&&O[j*N+i])continue;if(a<0)a=r;b=r}
    if(a<0)continue;cL=Math.min(cL,c);cR=Math.max(cR,c);B[c+NH]=a;F[c+NH]=b+2;const lv=r=>{const k=((r-c)/2)*N+(r+c)/2;return ELV?ELV[k]*LH:0};hB[c+NH]=lv(a);hF[c+NH]=lv(b);
    for(let r=Math.abs(c);O;r+=2){const i=(r+c)/2,j=(r-c)/2;if(i>=N||j>=NH)break;const k=j*N+i;if(!O[k])continue;
      if(r>a&&r<b){O[k]=0;objs[j][i]=rock;continue}
      if(ELV){const q=(((r<a?a:b)-c)/2)*N+((r<a?a:b)+c)/2;ELV[k]=ELV[q];if(HKN)HKN[k]=0;if(HST)HST[k]=0}}}
  for(let c=cL;c<=cR;c++)if(isNaN(B[c+NH])){const p=c+NH-1;B[p+1]=B[p]+1;F[p+1]=Math.max(B[p]+1.5,F[p]-1);hB[p+1]=hB[p];hF[p+1]=hF[p]}
  // 톱니를 펴되 걷는 땅은 덮지 않는다
  const sm=(A,f)=>{const s=A.slice();for(let c=cL+1;c<cR;c++){const p=c+NH;A[p]=f((s[p-1]+2*s[p]+s[p+1])/4,s[p])}};sm(B,Math.min);sm(F,Math.max);sm(hB,Math.max);
  SHP.cL=cL;SHP.cR=cR;SHP.rL=(B[cL+NH]+F[cL+NH])/2;SHP.rR=(B[cR+NH]+F[cR+NH])/2}
hook('regionGen',shapeSeal);
// 바닥 굽기에 넘기는 값: 2 = 네 변 모두 바래지 않는다(뒤쪽 끝은 shapeBack이 마감), 1 = 앞쪽만
const shapeOpen=()=>vistaOpen()?(SHP.cut&&SHP.id===REG?2:1):0;
const shapeOut=(i,j)=>!!SHP.out&&SHP.id===REG&&i>=0&&j>=0&&i<N&&j<NH&&!!SHP.out[j*N+i];
const shapeWay=(i,j)=>!!SHP.way&&SHP.id===REG&&i>=0&&j>=0&&i<N&&j<NH&&!!SHP.way[j*N+i];
// 화면 세로 자리(px, 맵 꼭대기에서). 양 모서리 밖은 앞 변이 뻗던 기울기로 이어진다
function shapeY(A,H1,c){const{cL,cR,rL,rR}=SHP;if(c<cL)return(rL+c-cL)*TH/2-H1[cL+NH];if(c>cR)return(rR-c+cR)*TH/2-H1[cR+NH];
  const q=c+NH,a=Math.floor(q),f=q-a,b=Math.min(cR+NH,a+1);return(A[a]+(A[b]-A[a])*f)*TH/2-(H1[a]+(H1[b]-H1[a])*f)}
const shB=c=>shapeY(SHP.B,SHP.hB,c),shF=c=>shapeY(SHP.F,SHP.hF,c);
// 이 칸에서 앞 끝까지 몇 줄 (0 = 맨 앞)
const shapeFr=(i,j)=>SHP.F&&SHP.id===REG?SHP.F[i-j+NH]-(i+j+2):Math.min((N-1-i)*2,(NH-1-j)*2);

// ---------- 뒤쪽 끝 그리기 ----------
/** @type {{key:string,far:HTMLCanvasElement[],bump:HTMLCanvasElement[],mist:HTMLCanvasElement|null}} */
const SHR={key:'',far:[],bump:[],mist:null};
function shapeRimBake(){const R=SK.look[VISTA.vk]||SK.look._,snow=!!SM&&SM.snow>.5,dry=!!R.rock,src=dry?SPRITES.rock:PINES,key=[VISTA.vk,snow,src[0].width,src[0].height,VISTA.pn||0].join();if(SHR.key===key)return SHR;
  for(const c of[...SHR.far,...SHR.bump,SHR.mist])if(c)freeCv(c);SHR.key=key;SHR.far=[];SHR.bump=[];
  const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  // 먼 나무(메마른 곳은 바위): 작고 옅게
  for(let q=0;q<3;q++){const b=src[q%src.length],k=(dry?.75:.5)+q*.07,c=cv(Math.ceil(b.width*k),Math.ceil(b.height*k)),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(b,0,0,c.width,c.height);if((snow||R.snow)&&!dry)g.drawImage(snowSpr(b,'pine'),0,0,c.width,c.height);
    g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(${R.haze},${R.hz})`;g.fillRect(0,0,c.width,c.height);SHR.far.push(c)}
  // 언덕·모래 언덕·눈 등성이 (반 크기로 굽는다)
  if(R.bump)for(let q=0;q<3;q++){const w=170,h=64,c=cv(w,h),g=c.getContext('2d'),r=rng(900+q*37+(VISTA.vk||'').length),p1=.3+r()*.3,top=x=>{const t=x/w,e=Math.sin(Math.PI*t);return h-4-(h-10)*Math.pow(Math.max(0,e),.75)*(.62+.38*Math.exp(-Math.pow((t-p1)/.22,2)))-(R.rough||0)*(vn(x*.16+q*9,3)-.5)*e*14};
    const col=snow&&!dry?['236,240,245','196,206,218']:R.bump;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=2)g.lineTo(x,top(x));g.lineTo(w,h);g.closePath();const gr=g.createLinearGradient(0,4,0,h);gr.addColorStop(0,`rgb(${col[0]})`);gr.addColorStop(1,`rgb(${col[1]})`);g.fillStyle=gr;g.fill();g.save();g.clip();
    const lg=g.createLinearGradient(0,0,w,0);lg.addColorStop(0,'rgba(255,246,220,.16)');lg.addColorStop(.5,'rgba(0,0,0,0)');lg.addColorStop(1,'rgba(10,14,20,.2)');g.fillStyle=lg;g.fillRect(0,0,w,h);
    for(let n=0;n<240;n++){const x=r()*w,y=top(x)+2+r()*h*.8;g.fillStyle=r()<.5?'rgba(255,250,225,.12)':'rgba(16,22,12,.14)';if(R.lay)g.fillRect(x,y,9+r()*16,1);else{g.beginPath();g.arc(x,y,.8+r()*1.6,0,7);g.fill()}}
    // 밑동을 풀어 땅 끝선이 낮아진 곳에서 반듯하게 잘린 밑면이 보이지 않게
    g.restore();const ft=g.createLinearGradient(0,h*.45,0,h-2);ft.addColorStop(0,'rgba(0,0,0,0)');ft.addColorStop(1,'#000');g.globalCompositeOperation='destination-out';g.fillStyle=ft;g.fillRect(0,0,w,h);SHR.bump.push(c)}
  {const c=SHR.mist=cv(160,60),g=c.getContext('2d'),gr=g.createRadialGradient(80,30,0,80,30,80);gr.addColorStop(0,`rgba(${R.mist||R.haze},.9)`);gr.addColorStop(.45,`rgba(${R.mist||R.haze},.42)`);gr.addColorStop(1,`rgba(${R.mist||R.haze},0)`);g.setTransform(1,0,0,.375,0,18.75);g.fillStyle=gr;g.fillRect(0,-60,160,220)}
  return SHR}
// g_draw.js draw가 바닥·물을 다 그린 뒤, 지물을 그리기 전에 부른다
function shapeBack(o){if(!P||SHP.id!==REG||!SHP.B||!SHP.cut||!vistaOpen())return;
  const c0=Math.floor(-o.x/(TW/2))-1,c1=Math.ceil((W-o.x)/(TW/2))+1,n=(c1-c0)*2+1,ys=new Float32Array(n);let hi=-1e9;
  for(let q=0;q<n;q++){const c=c0+q/2;ys[q]=o.y+shB(c)+2+(vn(c*.9+SHP.sd,3.3)-.5)*9;if(ys[q]>hi)hi=ys[q]}
  if(hi<-4)return;const R=SK.look[VISTA.vk]||SK.look._,A=shapeRimBake(),X=q=>o.x+(c0+q/2)*TW/2;
  const line=()=>{for(let q=0;q<n;q++)ctx.lineTo(X(q),ys[q])};
  ctx.save();ctx.beginPath();ctx.moveTo(X(0),-60);line();ctx.lineTo(X(n-1),-60);ctx.closePath();ctx.clip();
  if(!vistaBg()){ctx.fillStyle=terrBg();ctx.fillRect(-30,-30,W+60,H+60)}
  // 멀리서 가까이: 안개 → 언덕 → 먼 나무 → 끝선 안개. 놓는 자리는 화면이 아니라 맵 칸에 묶는다(간격의 배수에서 시작): 아니면 걸을 때마다 숲이 새로 그려진다. 여유 10칸 = 가장 넓은 언덕 반 폭
  const at=c=>o.y+shB(c),k0=c0-10,k1=c1+10,open=c=>{const r=shB(c),t=Math.abs(c);return SHP.B&&c>SHP.cL&&c<SHP.cR&&SHP.way&&(()=>{const p=Math.round(c),q=SHP.B[p+NH],i=Math.round((q+p)/2),j=Math.round((q-p)/2);return shapeWay(i,j)})()};
  ctx.globalAlpha=R.mistA||.5;for(let c=k0-k0%5;c<k1;c+=5){const h=hash(c+900,SHP.sd);ctx.drawImage(A.mist,o.x+c*TW/2-150,at(c)-(R.lift||34)-h*18-36,300,92)}ctx.globalAlpha=1;
  if(A.bump.length)for(let lay=1;lay>=0;lay--)for(let c=k0-((k0%4)+4)%4+lay*2;c<k1;c+=4){const h=hash(c*3+lay,SHP.sd+5),w=(250+h*110)*(lay?1.15:1),b=A.bump[Math.floor(h*97)%3],hh=(R.high||60)*(lay?1.25:.8)*(.75+h*.5);ctx.globalAlpha=lay?.72:1;ctx.drawImage(b,o.x+c*TW/2-w/2,at(c)-hh+(lay?0:10),w,hh+16)}
  ctx.globalAlpha=1;
  if(R.tree)for(let c=Math.ceil(k0/.75)*.75;c<k1;c+=.75){const u=Math.round(c*4),h=hash(u,SHP.sd+11);if(h>R.tree*(.35+1.1*vn(c*.22+SHP.sd,8))||open(c))continue;const s=A.far[Math.floor(h*991)%3],y=at(c)+8-hash(u,3)*(R.deep||16);ctx.drawImage(s,o.x+c*TW/2-s.width/2,y-s.height)}
  ctx.globalAlpha=(R.mistA||.5)*.8;for(let c=k0-k0%4;c<k1;c+=4){const h=hash(c+300,SHP.sd);ctx.drawImage(A.mist,o.x+c*TW/2-120,at(c)-26-h*10,240,56)}
  ctx.restore();
  // 땅 끝: 볕 받은 턱과 그늘 한 줄
  ctx.save();ctx.lineJoin='round';ctx.strokeStyle=`rgba(${R.lip},.5)`;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(X(0),ys[0]);line();ctx.stroke();ctx.strokeStyle='rgba(20,18,12,.32)';ctx.lineWidth=1.5;ctx.stroke();ctx.restore()}
