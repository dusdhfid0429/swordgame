// ================= 위에서 내려다보는 실내 (동훈님 2026-12-30 "건물 내부를 이런식으로 하는건 어때?") =================
// 전각 안을 기와 얹은 마당 담이 아니라, 지붕을 걷어 낸 방으로 그린다.
// - 뒤쪽 두 벽(화면 위)은 높은 회벽·들보·격자창, 앞쪽 두 벽(화면 아래)은 낮은 문턱으로 잘라 안이 보인다. 바깥은 어둡다.
// - 방은 기둥·들보·낮은 칸막이로 나뉘고 방마다 바닥(plank 마루, stone 돌, mat 돗자리)이 다르다. 등롱·촛대·아궁이가 따뜻하게 비춘다.
// - 그림은 모두 코드로 그린다. 움직이지 않는 바닥·뒷벽은 맵에 들어갈 때 한 장(배율 ROOM_K)으로 굽고, 사람을 가릴 수 있는 칸막이·기둥·앞 문턱만 깊이 순서로 매번 그린다.
// - 배치는 data/room.json ROOM.plan. 전각 내부 맵 c.room 에 배치 이름이 있으면 이 방식이고, 없으면 예전 그림(g_hall.js).
// 막힌 칸: 둘레 'wall', 칸막이 'rwall'. 설계: docs/tdd/08_렌더링_건물_가구.md. 테스트: tests/t260_room.js
const ROOM=GD.ROOM,ROOM_K=2,ROOM_PAD=ROOM.H+44;
const roomPlan=()=>{const h=REGION().hall;return h&&h.room?ROOM.plan[h.room]:null};
const roomWood={t:'#7a5232',f:'#5f3c23',s:'#432818',e:'#24140b'};
// 맵 만들기 (genHall 첫머리에서)
function roomGen(c){const Q=ROOM.plan[c.room],r=rng(c.seed||1),mid=Math.floor(c.w/2);N=c.w;NH=c.h;map=[];objs=[];lamps=[];builds=[];rails=[];nodes=[];plots=[];tents=[];
  for(let y=0;y<NH;y++){map[y]=[];objs[y]=[];for(let x=0;x<N;x++){const edge=x===0||y===0||x===N-1||y===NH-1,fl=Q.floors.find(f=>x+.5>=f[1]&&y+.5>=f[2]&&x+.5<f[3]&&y+.5<f[4]);
    map[y][x]={g:fl&&fl[0]==='stone'?4:13,v:r()};objs[y][x]=edge&&!(y===NH-1&&x===mid)?'wall':null}}
  for(const[x,y0,s]of Q.cols)[...s].forEach((k,n)=>{if(k!=='o')objs[y0+n][Math.floor(x)]='rwall'});
  for(const[y,x0,s]of Q.rows)[...s].forEach((k,n)=>{const i=Math.floor(x0)+n;if(k!=='o'||n===0)objs[Math.floor(y)][i]='rwall'});
  for(const[k,x,y]of Q.furn)if(!objs[y][x])objs[y][x]=k;
  for(const[k,x,y,rd,a]of Q.lamps){const st=k==='stand';if(st)objs[y][x]='lamp';lamps.push({x:st?x+.5:x,y:st?y+.5:y,p:r()*6,k,r:rd,a})}}
// 이 방의 사람 자리
function roomSeat(R){const Q=ROOM.plan[R.hall.room],n={};for(const p of R.npcs||[]){const L=Q.npc[p.id],k=n[p.id]=(n[p.id]||0)+1;if(L&&L[k-1]){p.x=L[k-1][0];p.y=L[k-1][1]}}}
// ---------- 한 번 굽는 그림: 바닥·뒷벽 ----------
function roomBake(){const Q=roomPlan(),K=ROOM_K,cv=/** @type {any} */(document.createElement('canvas'));cv.width=(N+NH)*TW/2*K;cv.height=((N+NH)*TH/2+ROOM_PAD)*K;cv.room=1;cv.padW=ROOM_PAD;
  const g=cv.getContext('2d'),r=rng(911),x1=N-1,y1=NH-1,mid=Math.floor(N/2),ox=NH*TW/2,oy=ROOM_PAD;
  const grid=()=>g.setTransform(32*K,16*K,-32*K,16*K,ox*K,oy*K),pr=(x,y,h=0)=>[(x-y)*32+ox,(x+y)*16+oy-h],flat=()=>g.setTransform(K,0,0,K,0,0);
  // 바닥 (칸 좌표로 그린다)
  for(const[k,a,b,c,d]of Q.floors){grid();g.save();g.beginPath();g.rect(a,b,c-a,d-b);g.clip();roomFloor(g,r,k,a,b,c,d);g.restore()}
  grid();g.fillStyle='#4a4038';g.fillRect(mid,y1,1,.95);g.fillStyle='#6d6154';g.fillRect(mid+.04,y1+.06,.92,.5);g.fillStyle='#574b40';g.fillRect(mid+.04,y1+.6,.92,.3);   // 문 앞 디딤돌
  for(const q of Q.rugs)roomRug(g,r,...q);
  for(const[i,q]of Q.cush.entries())roomCush(g,q[0],q[1],i);
  // 칸막이 아래 문지방
  grid();g.fillStyle=roomWood.f;for(const[x,y0,s]of Q.cols)g.fillRect(x-.11,y0,.22,s.length);for(const[y,x0,s]of Q.rows)g.fillRect(x0,y-.11,x1-x0,.22);
  g.fillStyle='rgba(255,210,150,.16)';for(const[x,y0,s]of Q.cols)g.fillRect(x-.11,y0,.05,s.length);for(const[y,x0]of Q.rows)g.fillRect(x0,y-.11,x1-x0,.05);
  // 벽 밑·칸막이 밑 그늘
  const sh=(X0,Y0,X1,Y1,w,h,a)=>{const G=g.createLinearGradient(X0,Y0,X1,Y1);G.addColorStop(0,`rgba(14,7,3,${a})`);G.addColorStop(1,'rgba(14,7,3,0)');g.fillStyle=G;g.fillRect(X0,Y0,w,h)};
  sh(1,1,1,2.6,x1-1,1.6,.62);sh(1,1,2.4,1,1.4,y1-1,.55);
  for(const[x,y0,s]of Q.cols)sh(x+.1,y0,x+.8,y0,.7,s.length,.4);for(const[y,x0]of Q.rows)sh(x0,y+.1,x0,y+.8,x1-x0,.7,.4);
  // 창으로 든 빛이 바닥에 비스듬히 눕는다
  g.globalCompositeOperation='soft-light';
  const beam=(P)=>{for(const[e,a]of[[.12,.28],[0,.5]]){g.fillStyle=`rgba(255,226,160,${a})`;g.beginPath();P(e).forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()}};
  for(const[k,t,w]of Q.wallR)if(k==='window')beam(e=>[[t-e,1.5],[t+w+e,1.5],[t+w+.7+e,4+e],[t+.7-e,4+e]]);
  for(const[k,t,w]of Q.wallL)if(k==='window')beam(e=>[[1.5,t-e],[1.5,t+w+e],[4.3+e,t+w+.8+e],[4.3+e,t+.8-e]]);
  g.globalCompositeOperation='source-over';
  // 뒷벽 두 장: 앞에서 본 그림으로 그리고 바닥 방향으로 눕힌다 (한 칸 = 32px)
  const wall=(L,items,split)=>roomWall(g,r,L,items,split);
  {const o=pr(1,y1);g.setTransform(K,-.5*K,0,K,o[0]*K,o[1]*K);wall(y1-1,Q.wallL.map(([k,t,w])=>[k,(y1-t-w)*32,w*32]),1e9);g.fillStyle='rgba(20,10,4,.2)';g.fillRect(0,-ROOM.H,(y1-1)*32,ROOM.H)}
  {const o=pr(1,1),st=Q.floors.find(f=>f[0]==='stone'&&f[2]===1);g.setTransform(K,.5*K,0,K,o[0]*K,o[1]*K);wall(x1-1,Q.wallR.map(([k,t,w])=>[k,(t-1)*32,w*32]),st?(st[1]-1)*32:1e9)}
  flat();return cv}
// 바닥 한 방
function roomFloor(g,r,k,a,b,c,d){
  if(k==='plank'){g.fillStyle='#3a2213';g.fillRect(a,b,c-a,d-b);const w=.3;let n=0;
    for(let y=b;y<d;y+=w,n++){let x=a-r()*2.4;while(x<c){const L=2+r()*1.8,v=r(),l=27+v*9;g.fillStyle=`hsl(${23+r()*6},${42+r()*8}%,${l}%)`;g.fillRect(x+.012,y+.012,L-.024,w-.03);
        g.fillStyle='rgba(255,214,160,.10)';g.fillRect(x+.012,y+.012,L-.024,.03);
        for(let q=0;q<4;q++){g.fillStyle=`rgba(30,14,6,${.1+r()*.16})`;g.fillRect(x+r()*L*.6,y+.04+r()*(w-.1),L*(.15+r()*.35),.012)}
        g.fillStyle='rgba(20,10,5,.6)';for(const e of[.07,L-.07]){g.fillRect(x+e-.012,y+.07,.024,.024);g.fillRect(x+e-.012,y+w-.1,.024,.024)}x+=L}}}
  else if(k==='stone'){g.fillStyle='#2c2823';g.fillRect(a,b,c-a,d-b);
    for(let y=b;y<d;){const h=.55+r()*.3;let x=a-r()*.5;while(x<c){const w=.6+r()*.65,l=33+r()*10,j=()=>(r()-.5)*.07;g.fillStyle=`hsl(${32+r()*10},${8+r()*7}%,${l}%)`;g.beginPath();
        const m=.045,p=.1;g.moveTo(x+m+p,y+m+j()*.4);g.lineTo(x+w-m-p,y+m+j()*.4);g.lineTo(x+w-m,y+m+p);g.lineTo(x+w-m+j()*.4,y+h-m-p);g.lineTo(x+w-m-p,y+h-m);g.lineTo(x+m+p,y+h-m+j()*.4);g.lineTo(x+m,y+h-m-p);g.lineTo(x+m,y+m+p);g.closePath();g.fill();
        g.strokeStyle='rgba(255,235,205,.14)';g.lineWidth=.025;g.beginPath();g.moveTo(x+m,y+h-m-p);g.lineTo(x+m,y+m+p);g.lineTo(x+m+p,y+m);g.lineTo(x+w-m-p,y+m);g.stroke();
        for(let q=0;q<5;q++){g.fillStyle=r()<.5?'rgba(20,16,12,.22)':'rgba(255,240,215,.09)';g.fillRect(x+m+p+r()*(w-.4),y+m+.05+r()*(h-.25),.03+r()*.06,.03)}x+=w}y+=h}}
  else{g.fillStyle='#8f7443';g.fillRect(a,b,c-a,d-b);
    for(let y=b;y<d;y+=.045){g.fillStyle=`hsla(${39+r()*6},${36+r()*10}%,${38+r()*10}%,.8)`;g.fillRect(a,y,c-a,.032)}
    for(let x=a;x<c;x+=.16){g.fillStyle='rgba(50,34,12,.10)';g.fillRect(x,b,.03,d-b)}
    for(let i=0;i<26;i++){const x=a+r()*(c-a),y=b+r()*(d-b),q=.3+r()*.8,G=g.createRadialGradient(x,y,0,x,y,q);G.addColorStop(0,`rgba(${r()<.5?'60,38,14':'220,190,120'},.13)`);G.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=G;g.fillRect(x-q,y-q,q*2,q*2)}
    g.fillStyle='rgba(44,26,10,.75)';for(let x=a+1.83;x<c-.3;x+=1.83)g.fillRect(x-.02,b,.04,d-b)}}
// 돗자리: 검은 테를 두른 왕골 자리
function roomRug(g,r,a,b,c,d){g.fillStyle='rgba(12,6,2,.35)';g.fillRect(a+.05,b+.05,c-a,d-b);g.fillStyle='#2a1a10';g.fillRect(a,b,c-a,d-b);g.fillStyle='#a98a55';g.fillRect(a+.06,b+.06,c-a-.12,d-b-.12);
  for(let y=b+.06;y<d-.09;y+=.06){g.fillStyle=`hsla(${36+r()*7},${36+r()*10}%,${46+r()*10}%,.75)`;g.fillRect(a+.06,y,c-a-.12,.04)}
  g.strokeStyle='rgba(122,40,26,.75)';g.lineWidth=.05;g.strokeRect(a+.22,b+.22,c-a-.44,d-b-.44);g.strokeStyle='rgba(70,36,18,.55)';g.lineWidth=.025;g.strokeRect(a+.31,b+.31,c-a-.62,d-b-.62);
  g.fillStyle='rgba(50,30,14,.16)';for(let x=a+.4;x<c-.3;x+=.42)g.fillRect(x,b+.06,.03,d-b-.12)}
// 방석
function roomCush(g,x,y,i){const s=.3,[c0,c1]=[['#5b2230','#c9a468'],['#26405a','#c4b48a'],['#4a4a24','#cbb27a']][i%3],rr=(q,e)=>{g.beginPath();const a=x-q,b=y-q,w=q*2;g.moveTo(a+e,b);g.arcTo(a+w,b,a+w,b+w,e);g.arcTo(a+w,b+w,a,b+w,e);g.arcTo(a,b+w,a,b,e);g.arcTo(a,b,a+w,b,e);g.closePath();g.fill()};
  g.fillStyle='rgba(10,5,2,.45)';g.save();g.translate(.07,.07);rr(s,.08);g.restore();g.fillStyle=c0;rr(s,.08);g.fillStyle='rgba(255,230,200,.14)';g.fillRect(x-s+.05,y-s+.02,s*2-.1,.04);g.fillStyle=c1;rr(s*.62,.05);
  g.strokeStyle='rgba(60,30,14,.45)';g.lineWidth=.02;g.strokeRect(x-s*.42,y-s*.42,s*.84,s*.84)}
// 뒷벽 한 장 (앞에서 본 그림, 바닥선 y=0, 위로 -H). split: 여기서부터 부엌 (그을린 벽·돌 굽도리)
function roomWall(g,r,L,items,split){const H=ROOM.H,W=L*32,S=Math.min(split,W);
  // 회벽
  const pl=(a,b,c0,c1)=>{const G=g.createLinearGradient(0,-H,0,0);G.addColorStop(0,c1);G.addColorStop(.35,c0);G.addColorStop(1,c1);g.fillStyle=G;g.fillRect(a,-H,b-a,H)};
  pl(0,S,'#cbbb9b','#9c8966');if(S<W)pl(S,W,'#a99878','#6f5e47');
  for(let i=0;i<L*11;i++){const x=r()*W,y=-r()*H,q=5+r()*20,G=g.createRadialGradient(x,y,0,x,y,q);G.addColorStop(0,r()<.6?'rgba(82,58,34,.13)':'rgba(255,244,216,.12)');G.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=G;g.fillRect(Math.max(0,x-q),Math.max(-H,y-q),Math.min(W,x+q)-Math.max(0,x-q),Math.min(0,y+q)-Math.max(-H,y-q))}
  g.strokeStyle='rgba(60,40,24,.35)';g.lineWidth=.7;for(let i=0;i<L*.8;i++){let x=r()*W,y=-24-r()*(H-40);g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){x+=(r()-.5)*9;y+=2+r()*5;g.lineTo(x,y)}g.stroke()}
  // 굽도리: 홀은 널판, 부엌은 막돌
  for(let x=0;x<S;x+=8){g.fillStyle=`hsl(${22+r()*6},${38+r()*8}%,${20+r()*6}%)`;g.fillRect(x,-23,7.3,23);g.fillStyle='rgba(255,210,150,.08)';g.fillRect(x,-23,1,23)}
  g.fillStyle='#24140b';g.fillRect(0,-25,S,2.5);
  if(S<W){g.fillStyle='#2b2621';g.fillRect(S,-26,W-S,26);for(let y=-26;y<0;y+=8.6)for(let x=S-r()*8;x<W;){const w=10+r()*12;g.fillStyle=`hsl(${30+r()*10},${7+r()*6}%,${28+r()*11}%)`;g.beginPath();g.ellipse(Math.min(W-w/2,Math.max(S+w/2,x+w/2)),y+4.2,w/2-.6,3.9,0,0,7);g.fill();x+=w}}
  const beam=(x,y,w,h)=>{g.fillStyle=roomWood.f;g.fillRect(x,y,w,h);g.fillStyle='rgba(255,214,160,.2)';if(w>h)g.fillRect(x,y,w,1.2);else g.fillRect(x,y,1.2,h);g.fillStyle='rgba(12,5,2,.5)';if(w>h)g.fillRect(x,y+h-1.6,w,1.6);else g.fillRect(x+w-1.6,y,1.6,h);
    g.fillStyle='rgba(22,10,4,.28)';for(let i=0;i<Math.max(w,h)/16;i++)if(w>h)g.fillRect(x+r()*w*.9,y+1+r()*(h-3),Math.min(6+r()*14,w*.1),.7);else g.fillRect(x+1+r()*(w-3),y+r()*h*.8,.7,5+r()*10)};
  for(let x=0;x<=W;x+=96)beam(Math.min(W-6,Math.max(0,x-3)),-H,6,H);   // 벽기둥
  beam(0,-H+16,W,5);beam(0,-H,W,9);
  // 걸이
  for(const[k,x,w]of items){g.save();g.translate(x,0);roomHang(g,r,k,w,H);g.restore()}
  // 걷어 낸 지붕의 끝: 서까래와 기와 단면이 위로 사라진다
  const RH=34;for(let x=0;x<W;x+=16){g.fillStyle='#3b2415';g.fillRect(x+5,-H-9,6,10);g.fillStyle='#1c0f08';g.beginPath();g.ellipse(x+8,-H-4,3,4,0,0,7);g.fill()}
  g.fillStyle='#241810';g.fillRect(0,-H-RH,W,RH-8);for(let x=0;x<W;x+=8){g.fillStyle=`hsl(26,12%,${15+r()*5}%)`;g.fillRect(x+.6,-H-RH,6.6,RH-9);g.fillStyle='rgba(255,220,170,.07)';g.fillRect(x+1.6,-H-RH,1.4,RH-9)}
  g.fillStyle='#17100b';g.fillRect(0,-H-10,W,2);
  {g.globalCompositeOperation='destination-out';const G=g.createLinearGradient(0,-H-RH,0,-H-6);G.addColorStop(0,'#000');G.addColorStop(1,'rgba(0,0,0,.12)');g.fillStyle=G;g.fillRect(-1,-H-RH-1,W+2,RH-4);g.globalCompositeOperation='source-over'}
  // 위는 어둡고 등불이 닿는 가운데가 밝다
  {const G=g.createLinearGradient(0,-H,0,0);G.addColorStop(0,'rgba(10,5,2,.5)');G.addColorStop(.35,'rgba(10,5,2,0)');G.addColorStop(.8,'rgba(10,5,2,0)');G.addColorStop(1,'rgba(10,5,2,.35)');g.fillStyle=G;g.fillRect(0,-H,W,H)}}
// 벽에 걸린 것
function roomHang(g,r,k,w,H){const wd='#4a2c18',sh=(x,y,a,b)=>{g.fillStyle='rgba(20,10,4,.32)';g.fillRect(x+2,y+2.5,a,b)};
  if(k==='window'){const y=-H+28,h=36;sh(0,y,w,h);g.fillStyle='#3d2413';g.fillRect(-2.5,y-2.5,w+5,h+5);const G=g.createLinearGradient(0,y,0,y+h);G.addColorStop(0,'#ffe9b4');G.addColorStop(1,'#e2b870');g.fillStyle=G;g.fillRect(0,y,w,h);
    g.fillStyle=wd;for(let x=0;x<=w;x+=w/8)g.fillRect(x-.6,y,1.2,h);for(let q=0;q<=6;q++)g.fillRect(0,y+h*q/6-.6,w,1.2);g.fillRect(w/2-1.5,y,3,h);g.fillStyle='rgba(255,220,170,.25)';g.fillRect(-2.5,y-2.5,w+5,1);g.fillStyle='#5f3c23';g.fillRect(-4,y+h+2,w+8,3.5)}
  else if(k==='scroll'){const y=-H+25,h=46;sh(0,y,w,h);g.fillStyle='#2f4a4c';g.fillRect(0,y,w,h);g.fillStyle='#e6dabb';g.fillRect(2.5,y+6,w-5,h-13);g.fillStyle='#5a3420';g.fillRect(-1.5,y-1.5,w+3,3);g.fillRect(-1.5,y+h-1.5,w+3,3);
    g.strokeStyle='#3b4038';g.lineWidth=.9;for(let i=0;i<3;i++){const x=5+i*(w-10)/2;g.beginPath();g.moveTo(x-4,y+h-14-i*3);g.quadraticCurveTo(x,y+14+i*4,x+4,y+h-15-i*2);g.stroke()}g.fillStyle='#a3271c';g.fillRect(w-7,y+h-13,3,3)}
  else if(k==='shelf'){for(const[q,y]of[[0,-H+42],[1,-H+64]]){sh(0,y,w,3);g.fillStyle='#5f3c23';g.fillRect(0,y,w,3);g.fillStyle='rgba(255,214,160,.25)';g.fillRect(0,y,w,.9);g.fillStyle='#38200f';g.fillRect(4,y+3,2.4,5);g.fillRect(w-7,y+3,2.4,5);
      for(let x=3;x<w-7;){const v=r(),b=6+r()*3;if(v<.45){const c=['#3f6a66','#7a3a24','#c7b48c','#54442c','#2f4c6a'][Math.floor(r()*5)];g.fillStyle=c;g.beginPath();g.ellipse(x+b/2,y-4.4,b/2,4.4,0,0,7);g.fill();g.fillRect(x+b/2-1.7,y-11,3.4,4);g.fillStyle='#b23a26';g.fillRect(x+b/2-2.2,y-12,4.4,2);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x+b/2-2,y-7,1,3)}
        else if(v<.75){for(let n=0;n<3;n++){g.fillStyle=n%2?'#d9cfb4':'#b9ab86';g.fillRect(x+n*.4,y-2.2*(n+1),b-n*.8,1.9)}}
        else{g.fillStyle='#6a4426';g.fillRect(x,y-7,b,7);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x,y-4,b,.8)}x+=b+2+r()*3}}}
  else if(k==='menu'){const y=-H+24,n=Math.floor(w/11);g.strokeStyle='#38200f';g.lineWidth=1.6;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();const T=['酒','麵','飯','肉','茶','湯','餠'];
    for(let i=0;i<n;i++){const x=i*11+2;sh(x,y+3,8,26);g.fillStyle=i%3?'#b98d55':'#a3271c';g.fillRect(x,y+3,8,26);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x+7,y+3,1,26);g.fillStyle=i%3?'#2a160a':'#f1dfae';g.font='7px "Song Myung",serif';g.textAlign='center';g.fillText(T[i%7],x+4,y+13);g.fillRect(x+3.6,y+17,.9,8)}}
  else if(k==='rack'){const y=-H+27;g.fillStyle='#38200f';g.fillRect(0,y,w,2.6);for(let x=5,i=0;x<w-3;x+=10,i++){g.strokeStyle='#8a6a44';g.lineWidth=1.4;g.beginPath();g.moveTo(x,y+2);g.lineTo(x,y+14+i%2*4);g.stroke();g.fillStyle=['#33302c','#7a5230','#4a4640'][i%3];g.beginPath();g.ellipse(x,y+19+i%2*4,4.4,5,0,0,7);g.fill();g.fillStyle='rgba(255,235,205,.2)';g.beginPath();g.ellipse(x-1.4,y+17+i%2*4,1.2,2,0,0,7);g.fill()}}
  else if(k==='herbs'){const y=-H+25;g.fillStyle='#38200f';g.fillRect(0,y,w,2);for(let x=4,i=0;x<w;x+=9,i++){const c=['#7d8a3e','#b2452a','#d8cba4'][i%3];g.strokeStyle='#8a6a44';g.lineWidth=.8;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+30);g.stroke();for(let q=0;q<8;q++){g.fillStyle=c;g.beginPath();g.ellipse(x+(q%2?2:-2),y+6+q*3.2,2.4,1.9,q%2?.5:-.5,0,7);g.fill()}}}
  else if(k==='hats'){for(const[x,y,q]of[[w*.28,-H+38,11],[w*.74,-H+50,9]]){g.fillStyle='rgba(20,10,4,.35)';g.beginPath();g.arc(x+2,y+2.5,q,0,7);g.fill();g.fillStyle='#a5803f';g.beginPath();g.arc(x,y,q,0,7);g.fill();g.strokeStyle='rgba(70,44,14,.55)';g.lineWidth=.7;for(let s=q;s>1;s-=2.2){g.beginPath();g.arc(x,y,s,0,7);g.stroke()}for(let a=0;a<6.3;a+=.52){g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);g.stroke()}}}}
// ---------- 깊이 순서로 그리는 것: 칸막이·기둥·앞 문턱 ----------
// ln: 'x'·'y'로 뻗는 긴 토막이면 이음매 없이 긴 모서리만 긋는다
const roomBox=(x0,y0,x1,y1,h0,h1,c=roomWood,ln='')=>{const e=ln?null:c.e;quad([scr(x0,y1,h0),scr(x1,y1,h0),scr(x1,y1,h1),scr(x0,y1,h1)],c.f,e);quad([scr(x1,y1,h0),scr(x1,y0,h0),scr(x1,y0,h1),scr(x1,y1,h1)],c.s,e);quad([scr(x0,y0,h1),scr(x1,y0,h1),scr(x1,y1,h1),scr(x0,y1,h1)],c.t,e);
  if(ln){const L=ln==='x'?[[x0,y1,h0,x1,y1],[x0,y1,h1,x1,y1],[x0,y0,h1,x1,y0]]:[[x1,y0,h0,x1,y1],[x1,y0,h1,x1,y1],[x0,y0,h1,x0,y1]];ctx.strokeStyle=c.e;ctx.lineWidth=1;ctx.beginPath();for(const q of L){ctx.moveTo(...scr(q[0],q[1],q[2]));ctx.lineTo(...scr(q[3],q[4],q[2]))}ctx.stroke()}};
const ROOM_ST={t:'#8b857a',f:'#6d675d',s:'#4d4841',e:'#27231f'},ROOM_PL={t:'#5f3c23',f:'#b7a581',s:'#94825f',e:'#3a2616'};
// 기둥. cut: 앞쪽이라 짧게 잘린 기둥
// 주인공이 뒤에 서면 옅어진다
function roomPost(x,y,cut){const H=cut?22:ROOM.H+4,o=scr(x,y),h=scr(P.x,P.y),hid=!cut&&P.x+P.y<x+y&&Math.abs(o[0]-h[0])<20&&o[1]-h[1]<ROOM.H;ctx.save();if(hid)ctx.globalAlpha=.45;roomBox(x-.27,y-.27,x+.27,y+.27,-8,8,ROOM_ST);roomBox(x-.13,y-.13,x+.13,y+.13,8,H);
  const p=scr(x-.13,y+.13,H),q=scr(x-.13,y+.13,8);ctx.strokeStyle='rgba(255,214,160,.22)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p[0]+1,p[1]+1);ctx.lineTo(q[0]+1,q[1]);ctx.stroke();ctx.restore()}
// 낮은 칸막이 한 칸 (alongX: x축으로 뻗는다). a→b 는 뻗는 쪽 자리
function roomHalf(alongX,c,a,b){const t=.07,h=27;if(alongX)roomBox(a,c-t,b,c+t,0,h,ROOM_PL);else roomBox(c-t,a,c+t,b,0,h,ROOM_PL);
  // 보이는 면의 나무 띠와 살, 위 두겁대
  const q=(u,z)=>alongX?scr(u,c+t,z):scr(c+t,u,z);ctx.strokeStyle='#4a2c18';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(...q(a,4));ctx.lineTo(...q(b,4));ctx.stroke();ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(...q(b,0));ctx.lineTo(...q(b,h));ctx.stroke();
  if(alongX)roomBox(a,c-.13,b,c+.13,h,h+4,roomWood,'x');else roomBox(c-.13,a,c+.13,b,h,h+4,roomWood,'y')}
// 앞쪽 문턱 한 칸: 안쪽보다 조금 높고 바깥 면이 어둠으로 떨어진다
function roomSill(alongX,c,a,b){const h=9;if(alongX)roomBox(a,c,b+.02,c+.3,-15,h,roomWood,'x');else roomBox(c,a,c+.3,b+.02,-15,h,roomWood,'y');
  const q=(u,z)=>alongX?scr(u,c+.3,z):scr(c+.3,u,z),n=6;for(let k=0;k<n;k++){const z0=h-24*(k+1)/n,z1=h-24*k/n;quad([q(a,z0),q(b+.02,z0),q(b+.02,z1),q(a,z1)],`rgba(6,3,1,${(k+.5)/n*.9})`,null)}}
function roomDraw(list){const Q=roomPlan();if(!Q)return;const x1=N-1,y1=NH-1,mid=Math.floor(N/2),RH=ROOM.H,on=(x,y)=>{const p=toScreen(x,y);return p.x>-60&&p.x<W+60&&p.y>-40&&p.y<H+130};
  const add=(x,y,d,f)=>{if(on(x,y))list.push({d,f})};
  for(const[x,y0,s,hb]of Q.cols){[...s].forEach((k,n)=>{const j=y0+n;if(k==='h')add(x,j,x+j+.5,()=>roomHalf(false,x,j,Math.min(j+1,y1)));if(j<hb)add(x,j,x+j+.51,()=>roomBox(x-.09,j,x+.09,Math.min(j+1,hb),RH-11,RH-2,roomWood,'y'))})}
  for(const[y,x0,s,hb]of Q.rows){[...s].forEach((k,n)=>{const a=Math.max(x0,Math.floor(x0)+n),b=Math.min(Math.floor(x0)+n+1,x1);if(k==='h')add(a,y,Math.floor(x0)+n+y+.5,()=>roomHalf(true,y,a,b));if(a<hb)add(a,y,Math.floor(x0)+n+y+.51,()=>roomBox(a,y-.09,b,y+.09,RH-11,RH-2,roomWood,'x'))})}
  for(const[x,y]of Q.posts)add(x,y,x+y+.2,()=>roomPost(x,y,0));for(const[x,y]of Q.stubs)add(x,y,x+y+.75,()=>roomPost(x,y+.12,1));
  for(let i=1;i<x1;i++)if(i!==mid)add(i,y1,i+y1+.7,()=>roomSill(true,y1,i,i+1));for(let j=1;j<y1;j++)add(x1,j,x1+j+.7,()=>roomSill(false,x1,j,j+1))}
hook('drawList',roomDraw);
// ---------- 등: 천장에서 내려온 등롱, 촛대, 아궁이 ----------
function roomLamp(l){const p=toScreen(l.x,l.y),f=.86+Math.sin(time*9+l.p)*.07+Math.sin(time*23+l.p)*.05;
  if(l.k==='hang'){const y=p.y-74,sw=Math.sin(time*.9+l.p)*1.4;const G=ctx.createLinearGradient(0,y-52,0,y-10);G.addColorStop(0,'rgba(30,16,8,0)');G.addColorStop(1,'#2a170b');ctx.strokeStyle=G;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(p.x,y-52);ctx.lineTo(p.x+sw,y-10);ctx.stroke();
    ctx.save();ctx.translate(p.x+sw,y);const c=ctx.createRadialGradient(0,1,1,0,0,13);c.addColorStop(0,`rgba(255,${226+f*20|0},160,1)`);c.addColorStop(.55,'#ee8a3a');c.addColorStop(1,'#a8351c');ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(0,0,10,9,0,0,7);ctx.fill();
    ctx.strokeStyle='rgba(90,24,10,.55)';ctx.lineWidth=.8;for(const q of[3,7]){ctx.beginPath();ctx.ellipse(0,0,q,9,0,0,7);ctx.stroke()}ctx.fillStyle='#3a1f0e';ctx.fillRect(-5,-11,10,3);ctx.fillRect(-5,8,10,2.6);ctx.strokeStyle='#c9a14a';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(0,10);ctx.lineTo(-sw*.4,18);ctx.stroke();ctx.restore();return}
  if(l.k==='fire'){ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<3;i++){ctx.fillStyle=`rgba(255,${120+i*50},40,${.3*f})`;ctx.beginPath();ctx.ellipse(p.x+Math.sin(time*7+i*2)*1.5,p.y-5-i*2.5,6-i*1.6,5-i,0,0,7);ctx.fill()}ctx.restore();return}
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(p.x,p.y,9,4.5,0,0,7);ctx.fill();ctx.strokeStyle='#3a2010';ctx.lineWidth=2.4;for(const a of[-6,0,6]){ctx.beginPath();ctx.moveTo(p.x,p.y-10);ctx.lineTo(p.x+a,p.y+(a?0:2));ctx.stroke()}
  ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(p.x,p.y-8);ctx.lineTo(p.x,p.y-34);ctx.stroke();ctx.fillStyle='#8a6a2e';ctx.beginPath();ctx.ellipse(p.x,p.y-34,6.5,3,0,0,7);ctx.fill();ctx.fillStyle='#efe2bd';ctx.fillRect(p.x-2,p.y-44,4,10);
  ctx.fillStyle=`rgba(255,196,90,${f})`;ctx.beginPath();ctx.ellipse(p.x,p.y-48,2.3,4.6*f,0,0,7);ctx.fill();ctx.fillStyle='#fff4cf';ctx.beginPath();ctx.ellipse(p.x,p.y-46.6,1.1,2.4,0,0,7);ctx.fill()}
const roomLampH=l=>l.k==='hang'?46:l.k==='fire'?8:34;   // 빛 가운데 높이 (등롱은 바닥까지 비추도록 조금 낮게)
hook('afterDark',()=>{if(!roomPlan())return;ctx.save();ctx.globalCompositeOperation='lighter';
  for(const l of lamps){const p=toScreen(l.x,l.y),r=l.r*.62,y=p.y-(l.k==='hang'?74:l.k==='fire'?8:46);if(p.x<-r||p.x>W+r)continue;const f=.9+Math.sin(time*9+l.p)*.06,g=ctx.createRadialGradient(p.x,y,0,p.x,y,r);g.addColorStop(0,`rgba(255,168,80,${.34*f*l.a})`);g.addColorStop(.25,`rgba(255,140,60,${.12*l.a})`);g.addColorStop(1,'rgba(255,120,40,0)');ctx.fillStyle=g;ctx.fillRect(p.x-r,y-r,r*2,r*2)}
  ctx.restore()});
