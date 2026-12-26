// ================= 임시 원경: 그림이 아직 없는 지역 (동훈님 2026-12-27 "원경은 예시를 임시로 너가 그리고") =================
// 초원·바다·수향·천축은 맞는 원경 그림이 없어 논밭·회색 도시가 깔렸다. 코드로 그린 임시 원경을 같은 자리에 끼운다.
// 같은 이름의 그림(assets/paint/v_<이름>.webp)이 생기면 그 그림이 이긴다(VSRC). 고르기: data/terrain.json VISTAK.plain·town·lm. 문서: docs/tdd/05
// 그림 원경과 같은 비율(720×1290), 위 7분의 1이 하늘이고 그 아래는 높은 데서 내려다본 땅. 한 번 그려 화면 크기로 구운 뒤 놓는다.
const VTW=720,VTH=1290;
const vtRgb=(c,f=1,a=1)=>`rgba(${c.map(v=>Math.max(0,Math.min(255,v*f))|0).join(',')},${a})`;
const vtMix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function vtSky(g,a,b,h){const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,vtRgb(a));s.addColorStop(1,vtRgb(b));g.fillStyle=s;g.fillRect(0,0,VTW,h+4)}
// 물결치는 등성이 한 겹: 위는 밝고 아래로 다음 겹 색
function vtHill(g,y,amp,col,r,wl=170,shade=.8){const p=r()*9,q=r()*9,f=x=>y-amp*(.6*Math.sin(x/wl+p)+.4*Math.sin(x/(wl*.43)+q));
  g.beginPath();g.moveTo(0,VTH);for(let x=0;x<=VTW;x+=6)g.lineTo(x,f(x));g.lineTo(VTW,VTH);g.closePath();const s=g.createLinearGradient(0,y-amp,0,y+amp*3+60);s.addColorStop(0,vtRgb(col,1.1));s.addColorStop(1,vtRgb(col,shade));g.fillStyle=s;g.fill();
  g.strokeStyle=vtRgb(col,1.28,.5);g.lineWidth=2;g.beginPath();for(let x=0;x<=VTW;x+=6)x?g.lineTo(x,f(x)):g.moveTo(x,f(x));g.stroke();return f}
// 붓 자국: 납작한 점을 흩어 결을 만든다
function vtDabs(g,n,y0,y1,cols,r,w=26,h=3,a=.22){for(let i=0;i<n;i++){const y=y0+r()*(y1-y0),k=.5+(y/VTH)*1.1;g.fillStyle=vtRgb(cols[r()*cols.length|0],1,a*(.5+r()));g.beginPath();g.ellipse(r()*VTW,y,w*k*(.4+r()),h*k*(.5+r()),(r()-.5)*.25,0,7);g.fill()}}
function vtTree(g,x,y,s,col,r){g.fillStyle='rgba(20,30,20,.25)';g.beginPath();g.ellipse(x+s*.3,y+1,s*.9,s*.28,0,0,7);g.fill();for(let k=0;k<7;k++){const a=r()*7,d=r()*s*.5;g.fillStyle=vtRgb(col,.72+k*.08);g.beginPath();g.arc(x+Math.cos(a)*d-k*.12*s*.3,y-s*.7+Math.sin(a)*d*.7-k*s*.05,s*(.5-k*.035),0,7);g.fill()}}
// 쿼터뷰 집 한 채 (맵 건물과 같은 방향)
function vtHouse(g,x,y,s,wall,roof){const w=s,d=s*.7,h=s*.42,P=(a,b,z)=>[x+(a-b)*.86,y+(a+b)*.43-z],q=(L,c)=>{g.fillStyle=c;g.beginPath();L.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()};
  q([P(-2,d+4,-3),P(w+6,d+4,-3),P(w+6,0,-3),P(w,0,0),P(w,d,0)],'rgba(20,20,24,.28)');q([P(0,d,0),P(w,d,0),P(w,d,h),P(0,d,h)],vtRgb(wall,1));q([P(w,d,0),P(w,0,0),P(w,0,h),P(w,d/2,h*1.7),P(w,d,h)],vtRgb(wall,.8));
  const o=s*.1;q([P(-o,d+o,h*.95),P(w+o,d+o,h*.95),P(w+o,d/2,h*1.9),P(-o,d/2,h*1.9)],vtRgb(roof,1));q([P(-o,-o,h*.95),P(w+o,-o,h*.95),P(w+o,d/2,h*1.9),P(-o,d/2,h*1.9)],vtRgb(roof,1.25));
  g.strokeStyle=vtRgb(roof,.55);g.lineWidth=Math.max(1,s*.05);g.beginPath();g.moveTo(...P(-o,d/2,h*1.9));g.lineTo(...P(w+o,d/2,h*1.9));g.stroke()}
function vtHaze(g,y,h,col,a){const s=g.createLinearGradient(0,y-h,0,y+h);s.addColorStop(0,vtRgb(col,1,0));s.addColorStop(.5,vtRgb(col,1,a));s.addColorStop(1,vtRgb(col,1,0));g.fillStyle=s;g.fillRect(0,y-h,VTW,h*2)}
// 굽이 흐르는 물줄기: 멀리 가늘고 가까이 넓다
function vtRiver(g,x0,y0,y1,w0,w1,sw,col,r){const p=r()*6,X=t=>x0+Math.sin(t*5.2+p)*sw*(.3+t),L=[],R=[];for(let i=0;i<=60;i++){const t=i/60,y=y0+(y1-y0)*t,w=w0+(w1-w0)*t*t;L.push([X(t)-w,y]);R.unshift([X(t)+w,y])}
  const path=()=>{g.beginPath();[...L,...R].forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath()};path();g.strokeStyle='rgba(232,226,190,.6)';g.lineWidth=5;g.stroke();g.fillStyle=vtRgb(col);g.fill();g.save();path();g.clip();for(let i=0;i<150;i++){g.fillStyle=vtRgb(col,1.2,.35);g.fillRect(r()*VTW,y0+r()*(y1-y0),10+r()*46,1.4)}g.restore()}
const VTEMP={
  // 초원: 낮은 능선, 물결치는 풀 언덕, 실개천, 흰 천막과 말 떼
  v_steppe(g,r){vtSky(g,[150,186,214],[232,234,216],190);for(let i=0;i<6;i++)vCloud(g,r()*VTW,30+r()*90,170+r()*160,.7,[250,250,246]);
    vtHill(g,176,16,[150,166,170],r,120);vtHill(g,204,14,[146,166,140],r,150);const G=[[168,178,104],[156,172,92],[146,166,84],[134,158,76],[122,148,68],[110,138,62]];
    G.forEach((c,i)=>{vtHill(g,236+i*i*22+i*52,14+i*7,c,r,150+i*46,.86);vtDabs(g,130,240+i*90,360+i*150,[[206,200,124],[104,136,60],[182,190,108]],r,30,3,.2)});
    vtRiver(g,430,300,VTH,3,46,150,[128,170,190],r);
    const ger=(x,y,s)=>{g.fillStyle='rgba(30,40,20,.3)';g.beginPath();g.ellipse(x+s*.35,y,s*1.1,s*.36,0,0,7);g.fill();g.fillStyle='#e6e0d0';g.fillRect(x-s*.8,y-s*.55,s*1.6,s*.5);g.beginPath();g.ellipse(x,y-s*.05,s*.8,s*.2,0,0,7);g.fill();g.fillStyle='#f6f2e6';g.beginPath();g.moveTo(x-s*.9,y-s*.5);g.quadraticCurveTo(x,y-s*1.35,x+s*.9,y-s*.5);g.closePath();g.fill();g.fillStyle='#a8462e';g.fillRect(x-s*.14,y-s*.42,s*.28,s*.4);g.fillRect(x-s*.82,y-s*.56,s*1.64,s*.07)};
    for(const[x,y,s]of[[120,330,9],[146,338,10],[104,346,10],[590,384,12],[624,398,13],[566,404,12],[230,520,19],[278,540,20],[640,640,24],[90,760,28],[160,790,28],[600,900,32]])ger(x,y,s);
    for(const[cx,cy,n]of[[330,370,14],[470,470,12],[160,620,12],[480,760,10]])for(let i=0;i<n;i++){const x=cx+(r()-.5)*120,y=cy+(r()-.5)*40,s=2+cy/190;g.fillStyle=['#5a3a24','#7a5230','#3a2a20','#d8ccb4'][r()*4|0];g.beginPath();g.ellipse(x,y,s*1.3,s*.6,0,0,7);g.fill();g.fillRect(x+s*.9,y-s*1.1,s*.5,s);g.fillRect(x-s,y,s*.3,s);g.fillRect(x+s*.7,y,s*.3,s)}
    vtHaze(g,200,46,[232,234,214],.6)},
  // 바다: 수평선, 섬, 돛배, 모래톱과 솔숲 물가
  v_sea(g,r){vtSky(g,[142,184,212],[230,236,230],170);for(let i=0;i<6;i++)vCloud(g,r()*VTW,30+r()*80,180+r()*160,.7,[250,250,248]);
    const s=g.createLinearGradient(0,166,0,VTH);s.addColorStop(0,'#a8cbd2');s.addColorStop(.12,'#7fb2c2');s.addColorStop(.45,'#4f8fa8');s.addColorStop(1,'#3a7490');g.fillStyle=s;g.fillRect(0,168,VTW,VTH);
    for(let i=0;i<900;i++){const y=174+Math.pow(r(),1.4)*(VTH-174),k=y/VTH;g.fillStyle=r()<.6?`rgba(214,236,238,${.1+r()*.22})`:`rgba(30,84,110,${.1+r()*.16})`;g.beginPath();g.ellipse(r()*VTW,y,(8+r()*34)*(.3+k*1.4),(.8+r()*1.4)*(.4+k*1.3),0,0,7);g.fill()}
    const isle=(x,y,w,h,f)=>{g.fillStyle='rgba(240,250,248,.5)';g.beginPath();g.ellipse(x,y+2,w*.62,w*.085,0,0,7);g.fill();g.fillStyle=vtRgb([214,196,150],1,f);g.beginPath();g.ellipse(x,y,w*.56,w*.07,0,0,7);g.fill();for(const[dx,k]of[[-.2,.7],[.22,.55],[0,1]]){g.fillStyle=vtRgb(vtMix([84,122,86],[176,200,200],1-f),1);g.beginPath();g.moveTo(x+w*(dx-.26),y);g.bezierCurveTo(x+w*(dx-.2),y-h*k*.8,x+w*(dx-.08),y-h*k,x+w*dx,y-h*k);g.bezierCurveTo(x+w*(dx+.1),y-h*k,x+w*(dx+.18),y-h*k*.6,x+w*(dx+.28),y);g.closePath();g.fill()}
      for(let i=0;i<w/5;i++){const a=(r()-.5)*.8;vtTree(g,x+w*a*.9,y-r()*h*.5*(1-Math.abs(a)),2+w/50,vtMix([70,110,64],[170,196,190],1-f),r)}};
    isle(110,196,150,34,.45);isle(610,204,190,46,.5);isle(380,232,90,22,.6);isle(210,330,190,60,.85);isle(640,420,220,74,1);isle(60,560,200,66,1);
    const sail=(x,y,s)=>{g.fillStyle='rgba(20,50,64,.3)';g.beginPath();g.ellipse(x,y+s*.18,s*.9,s*.16,0,0,7);g.fill();g.fillStyle='#5a3a24';g.beginPath();g.moveTo(x-s*.8,y-s*.16);g.lineTo(x+s*.8,y-s*.22);g.lineTo(x+s*.55,y+s*.16);g.lineTo(x-s*.55,y+s*.16);g.closePath();g.fill();for(const[dx,h]of[[-.3,1.1],[.22,1.5]]){g.fillStyle='#b8643c';g.beginPath();g.moveTo(x+s*(dx-.26),y-s*.25);g.quadraticCurveTo(x+s*(dx-.36),y-s*h*.7,x+s*dx,y-s*h);g.lineTo(x+s*(dx+.28),y-s*h*.9);g.lineTo(x+s*(dx+.26),y-s*.25);g.closePath();g.fill();g.strokeStyle='rgba(60,26,16,.5)';g.lineWidth=1;for(let k=1;k<5;k++){const yy=y-s*(.25+(h-.35)*k/5);g.beginPath();g.moveTo(x+s*(dx-.3),yy);g.lineTo(x+s*(dx+.27),yy);g.stroke()}}};
    for(const[x,y,q]of[[300,216,9],[490,222,10],[470,300,16],[90,410,22],[400,450,28],[560,600,36],[250,720,40]])sail(x,y,q);
    vtHaze(g,172,34,[230,238,234],.75)},
  // 수향: 안개 낀 물길 사이 흰 벽 검은 기와, 무지개다리, 버드나무
  v_canal(g,r){vtSky(g,[170,194,200],[226,232,222],180);g.fillStyle='#d8e0d6';g.fillRect(0,180,VTW,VTH);vtHill(g,178,20,[160,182,180],r,130);vtHill(g,208,14,[146,172,150],r,110);
    g.fillStyle='#86b0b2';g.fillRect(0,214,VTW,VTH);for(let i=0;i<500;i++){const y=220+r()*(VTH-220),k=y/VTH;g.fillStyle=r()<.6?'rgba(220,236,230,.2)':'rgba(60,104,110,.16)';g.beginPath();g.ellipse(r()*VTW,y,(10+r()*30)*(.4+k),1+k*1.6,0,0,7);g.fill()}
    for(let row=0;row<9;row++){const y=236+row*row*8.4+row*44,s=13+row*4.6,off=r()*80;   // 물 위로 뻗은 땅과 집 줄
      for(let x=-60+off;x<VTW+60;){const len=(3+(r()*4|0))*s*1.5;g.fillStyle='rgba(40,70,70,.35)';g.beginPath();g.ellipse(x+len/2,y+s*.75,len*.6,s*.82,0,0,7);g.fill();g.fillStyle=vtRgb([140,164,104],1-.02*row);g.beginPath();g.ellipse(x+len/2,y+s*.5,len*.58,s*.8,0,0,7);g.fill();
        for(let k=0;k<len/(s*1.5);k++){const hx=x+k*s*1.5,hy=y+(r()-.5)*s*.6;if(r()<.24)vtTree(g,hx+s*.5,hy+s*.6,s*.62,[110,150,78],r);else vtHouse(g,hx,hy,s,[236,232,220],[70,76,84])}
        x+=len+s*(1.8+r()*1.8)}
      if(row>1&&row<8){const x=80+r()*560,w=s*2;g.strokeStyle='#cfcabb';g.lineWidth=s*.26;g.beginPath();g.ellipse(x,y+s*2.2,w,s*.95,0,Math.PI,0);g.stroke();g.strokeStyle='rgba(80,80,76,.6)';g.lineWidth=1.4;g.beginPath();g.ellipse(x,y+s*2.2,w-s*.16,s*.8,0,Math.PI,0);g.stroke()}
      for(let k=0;k<2;k++){const x=r()*VTW,by=y+s*1.9;g.fillStyle='#4a3626';g.beginPath();g.ellipse(x,by,s*.8,s*.17,0,0,7);g.fill();g.fillStyle='#8a7a56';g.fillRect(x-s*.3,by-s*.32,s*.6,s*.3)}}
    vtHaze(g,226,60,[230,236,228],.75);vtHaze(g,420,70,[226,234,226],.28)},
  // 천축: 먼 설산, 붉은 들, 흰 불탑과 둥근 지붕, 야자
  v_india(g,r){vtSky(g,[214,190,150],[246,228,190],200);{const P=[];for(let x=-20;x<=VTW+40;x+=46)P.push([x,186-26-r()*78]);g.fillStyle='#c3c6ce';g.beginPath();g.moveTo(0,230);P.forEach(p=>g.lineTo(...p));g.lineTo(VTW,230);g.closePath();g.fill();g.fillStyle='#f6f3ec';for(const[x,y]of P){g.beginPath();g.moveTo(x,y);g.lineTo(x+17,y+24);g.lineTo(x+6,y+19);g.lineTo(x-3,y+28);g.lineTo(x-15,y+20);g.closePath();g.fill()}}
    vtHaze(g,196,36,[248,230,196],.9);vtHill(g,214,12,[172,168,116],r,120);
    [[196,176,104],[186,164,92],[176,160,88],[168,150,80],[156,142,74]].forEach((c,i)=>{vtHill(g,250+i*i*26+i*56,12+i*6,c,r,170+i*40,.88);vtDabs(g,130,250+i*90,380+i*170,[[212,176,106],[128,146,70],[196,142,84]],r,32,3.4,.24)});
    vtRiver(g,250,290,VTH,3,40,120,[142,176,170],r);
    const palm=(x,y,s)=>{g.strokeStyle='#6a4c30';g.lineWidth=s*.12;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*.16,y-s*.7,x+s*.05,y-s*1.4);g.stroke();for(let k=0;k<8;k++){const a=k/8*6.28;g.strokeStyle=vtRgb([88,122,58],.8+k*.06);g.lineWidth=s*.13;g.beginPath();g.moveTo(x+s*.05,y-s*1.4);g.quadraticCurveTo(x+Math.cos(a)*s*.5,y-s*1.65+Math.sin(a)*s*.2,x+Math.cos(a)*s*.85,y-s*1.3+Math.sin(a)*s*.32);g.stroke()}};
    const stupa=(x,y,s)=>{g.fillStyle='rgba(60,40,20,.28)';g.beginPath();g.ellipse(x+s*.4,y,s*1.4,s*.34,0,0,7);g.fill();g.fillStyle='#d8c6a2';g.fillRect(x-s,y-s*.3,s*2,s*.3);g.fillStyle='#e8dabc';g.fillRect(x-s*.84,y-s*.5,s*1.68,s*.22);const q=g.createLinearGradient(x-s*.8,0,x+s*.8,0);q.addColorStop(0,'#fffaf0');q.addColorStop(1,'#cdbb98');g.fillStyle=q;g.beginPath();g.ellipse(x,y-s*.48,s*.76,s*.86,0,Math.PI,0);g.fill();g.fillStyle='#d2a03c';g.fillRect(x-s*.2,y-s*1.5,s*.4,s*.2);g.beginPath();g.moveTo(x-s*.16,y-s*1.5);g.lineTo(x,y-s*2.3);g.lineTo(x+s*.16,y-s*1.5);g.closePath();g.fill()};
    for(const[x,y,s]of[[120,262,10],[560,270,13],[610,276,8],[360,330,17],[90,410,22],[620,440,28],[170,600,30],[560,720,38],[90,860,42]])stupa(x,y,s);
    for(let i=0;i<46;i++){const y=262+Math.pow(r(),1.3)*860;palm(r()*VTW,y,8+y/42)}
    for(let i=0;i<16;i++){const y=290+r()*700;vtHouse(g,r()*VTW,y,9+y/42,[224,190,140],[176,96,58])}
    vtHaze(g,250,50,[248,230,196],.45)}};
// vOpen(g_vista.js)이 부른다: 그림이 없는 이름이면 코드로 그린 캔버스를 그림처럼 넘긴다
function vtOpen(k){if(PAINT[k]||VSRC[k]||!VTEMP[k])return;const c=document.createElement('canvas');c.width=VTW;c.height=VTH;const g=c.getContext('2d');VTEMP[k](g,rng(4100+k.length*37+k.charCodeAt(2)));
  PAINT[k]=/** @type {any} */(Object.assign(c,{complete:true,naturalWidth:VTW,naturalHeight:VTH}))}
