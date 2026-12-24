// ================= 고화질 화풍 시안 (동훈님 2026-12-22 "첨부한 이미지 수준으로 너가 올려") =================
// 밝은 낮 톤 쿼터뷰 무협 참고 그림에 다가가는 묶음. 기본으로 켜져 있고 ?gfx=old(또는 localStorage gfx=old)면 옛 그림.
// 동훈님 2026-12-22 "게임에 놓고": Gemini 그림(assets/paint)이 있으면 그것을, 없으면 코드 그림(원경·벚나무)을 쓴다.
// - 원경: 맵 밖 검은 바탕 대신 하늘·겹겹 봉우리·탑·폭포·구름바다를 한 장으로 미리 그려 두고 시차를 두어 깐다 (프레임마다 drawImage 한 번 + 폭포 줄기 몇 획)
// - 벚나무: 봄에 바깥 맵의 활엽수 일부·매화를 큰 벚나무 그림으로 (자리·막힌 칸은 그대로)
// - 꽃잎: 봄 바깥 맵에서 화면 위로 꽃잎이 날린다
// - 낮 색보정: 낮에는 따뜻한 빛·가장자리 어둡게
// 그림은 모두 코드로 그린다 (상용 게임 그림 금지).
const VISTA={on:!/[?&]gfx=old/.test(location.search)&&(()=>{try{return localStorage.getItem('gfx')!=='old'}catch(e){return true}})(),pan:null,key:'',petals:[]};
// 원경 팔레트: 지형 테마(TP)로 고른다
function vistaPal(){const T=TP||{};
  if(T.sand)return{sky:['#c9b99a','#e8dcc4','#f2e8d6'],far:[176,160,138],mid:[124,104,84],mist:[240,230,212],pine:'#5b5a3a'};
  if(T.snow)return{sky:['#9fb2c8','#dfe7ee','#f1f3f4'],far:[170,184,200],mid:[96,108,122],mist:[236,240,246],pine:'#33443c',leaf:[70,88,80]};
  return{sky:['#8ea6bf','#d4dee2','#eee9dd'],far:[146,166,184],mid:[84,104,86],mist:[238,240,236],pine:'#2c4a30',leaf:[58,92,56]}}
// 깎아지른 봉우리 하나: 둥근 머리 + 세로 결 + 왼쪽 빛
function vPeak(g,x,base,w,h,col,r,mist,leaf){const c=`rgb(${col.join(',')})`,dk=`rgb(${col.map(v=>v*.62|0).join(',')})`,lt=`rgb(${col.map(v=>Math.min(255,v*1.22)|0).join(',')})`;
  const sk=(r()-.5)*w*.35,top=base-h;
  g.beginPath();g.moveTo(x-w/2,base);g.bezierCurveTo(x-w*.42,base-h*.55,x-w*.3+sk,top+h*.08,x+sk-w*.06,top);g.quadraticCurveTo(x+sk+w*.1,top-h*.02,x+sk+w*.2,top+h*.1);
  const sh=r()*.25;g.bezierCurveTo(x+w*.28,top+h*(.25+sh),x+w*.26,top+h*(.3+sh),x+w*.34,top+h*(.36+sh));g.bezierCurveTo(x+w*.42,base-h*.35,x+w*.46,base-h*.2,x+w/2,base);g.closePath();
  const gr=g.createLinearGradient(x-w/2,0,x+w/2,0);gr.addColorStop(0,lt);gr.addColorStop(.45,c);gr.addColorStop(1,dk);g.fillStyle=gr;g.fill();
  g.save();g.clip();g.lineCap='round';
  for(let i=0;i<w/4;i++){const sx=x-w/2+r()*w,sy=top+r()*h*.4,len=h*(.15+r()*.4);g.strokeStyle=`rgba(${col.map(v=>v*.45|0).join(',')},${.05+r()*.1})`;g.lineWidth=.6+r()*1.4;g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo(sx+(r()-.5)*6,sy+len/2,sx+(r()-.5)*4,sy+len);g.stroke()}
  if(mist){const mg=g.createLinearGradient(0,base-h*.32,0,base);mg.addColorStop(0,'rgba(0,0,0,0)');mg.addColorStop(1,`rgba(${mist.join(',')},.95)`);g.fillStyle=mg;g.fillRect(x-w,base-h*.32,w*2,h*.33)}
  if(leaf){for(let i=0;i<w/7;i++){const ly=top+h*(.1+r()*.75),cx=x+(r()-.5)*w*(.2+.6*(ly-top)/h),n=6+r()*10|0;   // 벼랑 턱의 나무 무리: 먹점
      for(let k=0;k<n;k++){const px=cx+(r()-.5)*14,py=ly+(r()-.5)*4-Math.abs(px-cx)*-.15,sz=1+r()*2.2;const f=.55+r()*.6;g.fillStyle=`rgba(${leaf.map(v=>v*f|0).join(',')},${.55+r()*.35})`;g.beginPath();g.arc(px,py,sz,0,7);g.fill()}}}
  g.restore();return{x:x+sk-w*.02,top}}
// 능선 한 줄: 뾰족한(ridged) 1차원 잡음으로 산줄기, 아래는 안개로 사라진다
function vRidge(g,base,amp,col,mist,r,leaf){const n=[];for(let i=0;i<40;i++)n.push(r());const nz=x=>{const i=Math.floor(x),f=x-i,t=f*f*(3-2*f);return n[i%40]*(1-t)+n[(i+1)%40]*t};
  const y=x=>base-amp*(.55*(1-Math.abs(nz(x/140)*2-1))+.3*(1-Math.abs(nz(x/55+7)*2-1))+.15*nz(x/18+3));
  g.beginPath();g.moveTo(0,VPH);for(let x=0;x<=VPW;x+=4)g.lineTo(x,y(x));g.lineTo(VPW,VPH);g.closePath();
  const gr=g.createLinearGradient(0,base-amp,0,base+amp*.5);gr.addColorStop(0,`rgb(${col.join(',')})`);gr.addColorStop(1,`rgb(${mist.join(',')})`);g.fillStyle=gr;g.fill();
  g.save();g.clip();g.strokeStyle=`rgba(${col.map(v=>v*.55|0).join(',')},.18)`;g.lineWidth=1;for(let i=0;i<VPW/5;i++){const x=r()*VPW,t=y(x);g.beginPath();g.moveTo(x,t+2);g.lineTo(x+(r()-.5)*8,t+20+r()*amp*.5);g.stroke()}
  if(leaf)for(let i=0;i<VPW/3;i++){const x=r()*VPW,t=y(x)+2+r()*amp*.35,f=.55+r()*.6;g.fillStyle=`rgba(${leaf.map(v=>v*f|0).join(',')},${.35+r()*.35})`;g.beginPath();g.arc(x,t,1+r()*2,0,7);g.fill()}
  g.restore()}
// 봉우리 위 소나무 무리
function vPines(g,x,y,n,col,r,s=1){g.fillStyle=col;for(let i=0;i<n;i++){const px=x+(r()-.5)*22*s,py=y+r()*10*s,h=(6+r()*7)*s;g.beginPath();g.moveTo(px,py-h);g.lineTo(px+h*.45,py);g.lineTo(px-h*.45,py);g.closePath();g.fill()}}
// 봉우리 위 누각 그림자
function vPagoda(g,x,y,s,col){g.fillStyle=col;for(let k=0;k<3;k++){const w=(16-k*4)*s,yy=y-k*7*s;g.fillRect(x-w*.3,yy-5*s,w*.6,5*s);g.beginPath();g.moveTo(x-w*.75,yy-4*s);g.quadraticCurveTo(x,yy-9*s,x+w*.75,yy-4*s);g.lineTo(x+w*.5,yy-6*s);g.lineTo(x-w*.5,yy-6*s);g.closePath();g.fill()}
  g.fillRect(x-.6*s,y-26*s,1.2*s,5*s)}
// 구름 덩이
function vCloud(g,x,y,w,a,col){for(let i=0;i<6;i++){const cx=x+(i/5-.5)*w,cy=y+Math.sin(i*1.7)*w*.04,rr=w*(.16+.06*Math.sin(i*2.3));const gr=g.createRadialGradient(cx,cy,0,cx,cy,rr);gr.addColorStop(0,`rgba(${col.join(',')},${a})`);gr.addColorStop(1,`rgba(${col.join(',')},0)`);g.fillStyle=gr;g.fillRect(cx-rr,cy-rr,rr*2,rr*2)}}
const VPW=900,VPH=1300;
function vistaBake(){const pal=vistaPal(),key=JSON.stringify(pal)+REG;if(VISTA.pan&&VISTA.key===key)return VISTA.pan;
  const c=document.createElement('canvas');c.width=VPW;c.height=VPH;const g=c.getContext('2d'),r=rng(7100+(REG||'').length*31+(REG||' ').charCodeAt(0));
  const sk=g.createLinearGradient(0,0,0,VPH*.55);sk.addColorStop(0,pal.sky[0]);sk.addColorStop(.55,pal.sky[1]);sk.addColorStop(1,pal.sky[2]);g.fillStyle=sk;g.fillRect(0,0,VPW,VPH);
  // 해 번짐
  {const sx=VPW*.72,sy=VPH*.12,gr=g.createRadialGradient(sx,sy,0,sx,sy,260);gr.addColorStop(0,'rgba(255,246,222,.55)');gr.addColorStop(1,'rgba(255,246,222,0)');g.fillStyle=gr;g.fillRect(0,0,VPW,VPH*.4)}
  const far=pal.far,mid=pal.mid,mist=pal.mist,mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t|0);
  // 가장 먼 능선 → 옅은 봉우리 몇 → 가운데 능선 → 가운데 봉우리
  vRidge(g,VPH*.3,150,mix(far,mist,.35),mist,r);
  for(let i=0;i<6;i++){const x=r()*VPW,h=180+r()*160,w=70+r()*60;const p=vPeak(g,x,VPH*.36,w,h,mix(far,mist,.4),r,mist);if(r()<.35)vPagoda(g,p.x,p.top+4,.8,`rgba(${mix(far,[40,40,50],.4).join(',')},.55)`)}
  vCloud(g,VPW*.3,VPH*.36,420,.7,mist);vCloud(g,VPW*.8,VPH*.35,380,.65,mist);
  vRidge(g,VPH*.44,130,mix(far,mid,.35),mist,r,pal.leaf&&mix(pal.leaf,far,.5));
  const tops=[];for(let i=0;i<5;i++){const x=(i+.5)/5*VPW+(r()-.5)*80,h=170+r()*150,w=110+r()*70;const p=vPeak(g,x,VPH*.5,w,h,mix(far,mid,.55),r,mist,pal.leaf&&mix(pal.leaf,far,.4));tops.push(p);vPines(g,p.x,p.top+4,4+r()*4|0,`rgba(${mix(mid,[20,40,25],.5).join(',')},.8)`,r,.8)}
  {const t=tops[1+(r()*3|0)];vPagoda(g,t.x,t.top+6,1.3,`rgba(${mix(mid,[30,25,30],.6).join(',')},.9)`)}
  vCloud(g,VPW*.15,VPH*.49,360,.75,mist);vCloud(g,VPW*.6,VPH*.5,460,.8,mist);
  // 앞줄: 짙은 벼랑 + 폭포
  const fall={};for(let i=0;i<5;i++){const x=i/4*VPW+(r()-.5)*80,h=200+r()*180,w=170+r()*90;const p=vPeak(g,x,VPH*.6,w,h,mid,r,mist,pal.leaf);vPines(g,p.x,p.top+6,6+r()*5|0,pal.pine,r,1.2);
    if(i===3){fall.x=p.x+w*.08;fall.y=p.top+h*.18;fall.h=h*.7}}
  if(fall.x!=null){const fw=14,gr=g.createLinearGradient(0,fall.y,0,fall.y+fall.h);gr.addColorStop(0,'rgba(230,240,245,.75)');gr.addColorStop(1,'rgba(250,252,255,.95)');g.fillStyle=gr;
    g.beginPath();g.moveTo(fall.x-fw*.4,fall.y);g.lineTo(fall.x+fw*.4,fall.y);g.lineTo(fall.x+fw*.8,fall.y+fall.h);g.lineTo(fall.x-fw*.8,fall.y+fall.h);g.closePath();g.fill();
    vCloud(g,fall.x,fall.y+fall.h,120,.9,[250,252,255])}
  VISTA.fall=fall.x!=null?fall:null;
  // 구름바다: 화면 아래쪽 맵 밖은 산 위 구름
  for(let y=VPH*.58;y<VPH;y+=46)for(let k=0;k<4;k++)vCloud(g,r()*VPW,y+r()*30,300+r()*200,.55+r()*.3,mist);
  const bg=g.createLinearGradient(0,VPH*.62,0,VPH);bg.addColorStop(0,`rgba(${mist.join(',')},0)`);bg.addColorStop(.3,`rgba(${mist.join(',')},.85)`);bg.addColorStop(1,`rgba(${mix(mist,[150,165,180],.35).join(',')},1)`);g.fillStyle=bg;g.fillRect(0,VPH*.62,VPW,VPH*.38);
  VISTA.pan=c;VISTA.key=key;return c}
// 맵 밖 바탕. 그렸으면 true (g_draw.js draw 첫머리)
function vistaBg(){if(!VISTA.on||!P||REGION().in||REGION().hall||REGION().cave)return false;
  const vk=vistaKey();if(vBaked(vk)||vOpen(vk)){vistaPaint(vk);return true}
  if(PAINT[vk]&&!PAINT[vk].complete){if(VPC&&VISTA.pk===vk)vistaPaint(vk);else{ctx.fillStyle='#b4c6d0';ctx.fillRect(-30,-30,W+60,H+60)}return true}   // 여는 몇 프레임은 하늘빛, 화면 크기가 바뀐 때는 앞서 구운 것 (코드 원경을 굽느라 멈추지 않게)
  const c=vistaBake(),k=Math.max(W/VPW*1.15,H/(VPH*.92)),ox=-((cam.x*.035)%(VPW*k*.05))-(VPW*k-W)/2,oy=-VPH*k*.04-Math.max(-40,Math.min(40,cam.y*.02));
  ctx.drawImage(c,ox,oy,VPW*k,VPH*k);
  const f=VISTA.fall;if(f){ctx.save();ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.2*k;ctx.beginPath();
    for(let i=0;i<7;i++){const t=((time*.9+i/7)%1),x=ox+(f.x+(i/6-.5)*10)*k,y=oy+(f.y+t*f.h*.9)*k;ctx.moveTo(x,y);ctx.lineTo(x+.6*k,y+f.h*.12*k)}ctx.stroke();ctx.restore()}
  return true}
// ---------- 벚나무 ----------
function mkCherry(seed){const c=document.createElement('canvas');c.width=170;c.height=190;const g=c.getContext('2d'),r=rng(seed),bx=85,by=176;
  g.fillStyle='rgba(30,20,30,.32)';g.beginPath();g.ellipse(bx,by,56,16,0,0,7);g.fill();
  // 줄기와 가지
  const br=(x,y,a,l,w,d)=>{const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;g.strokeStyle=d>1?'#3b2a26':'#2e211e';g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+x2)/2+(r()-.5)*10,(y+y2)/2,x2,y2);g.stroke();
    if(d<3){br(x2,y2,a-.45-r()*.3,l*.7,w*.62,d+1);br(x2,y2,a+.4+r()*.3,l*.68,w*.6,d+1)}};
  g.strokeStyle='#2e211e';g.lineWidth=9;g.beginPath();g.moveTo(bx-3,by);g.quadraticCurveTo(bx+6,by-40,bx,by-70);g.stroke();
  g.strokeStyle='rgba(140,110,100,.5)';g.lineWidth=2;g.beginPath();g.moveTo(bx-5,by-4);g.quadraticCurveTo(bx+2,by-40,bx-3,by-66);g.stroke();
  br(bx,by-68,-Math.PI/2-.5,34,6,1);br(bx,by-68,-Math.PI/2+.5,32,6,1);br(bx,by-74,-Math.PI/2,26,5,2);
  // 꽃 덩이: 잎 덩이(lobe) 몇 개 안에 작은 꽃점 수천 개. 왼쪽 위가 밝고 아래가 그늘, 밝은 점을 나중에 찍는다
  const lobes=[];for(let i=0;i<6;i++){const a=-Math.PI/2+(i/5-.5)*2.4+(r()-.5)*.3;lobes.push([bx+Math.cos(a)*30*(.6+r()*.5),by-104+Math.sin(a)*16+r()*8,20+r()*12,13+r()*8])}
  lobes.push([bx,by-112,30,20]);
  const dots=[];for(let i=0;i<1500;i++){const L=lobes[r()*lobes.length|0],a=r()*7,d=Math.sqrt(r()),dx=Math.cos(a)*d,dy=Math.sin(a)*d,x=L[0]+dx*L[2],y=L[1]+dy*L[3];
    if(r()<.08&&d>.7)continue;const lt=(-dx*.45-dy*.8)*.5+.5+(by-110-y)*.006+(r()-.5)*.35;dots.push([x,y,lt])}
  dots.sort((a,b)=>a[2]-b[2]);const PC=['#7e4560','#a45d7d','#c97f9e','#e2a3bb','#f2c3d3','#fbe2ea','#fff4f7'];
  for(const[x,y,lt]of dots){g.fillStyle=PC[Math.max(0,Math.min(6,lt*6.2|0))];g.beginPath();g.arc(x,y,1.4+r()*1.5,0,7);g.fill()}
  g.strokeStyle='rgba(52,36,34,.8)';g.lineWidth=1.3;for(let i=0;i<6;i++){const L=lobes[r()*lobes.length|0];g.beginPath();g.moveTo(L[0]-L[2]*.3,L[1]+L[3]*.6);g.lineTo(L[0]+L[2]*.05,L[1]+L[3]*.25);g.stroke()}
  // 나무 밑 떨어진 꽃잎
  for(let i=0;i<46;i++){const a=r()*7,d=Math.sqrt(r());g.fillStyle=r()<.5?'rgba(244,180,200,.85)':'rgba(255,225,235,.85)';g.fillRect(bx+Math.cos(a)*d*60,by+Math.sin(a)*d*15,2,1.4)}
  return c}
let CHERRY=null;
// 봄 바깥 맵(본산·성읍·명소·개봉)의 활엽수 일부와 매화를 벚나무로 (g_season.js seaSpr 첫머리)
function vistaTree(ob,i,j){if(VISTA.on&&(ob==='tree'||ob==='maple'))VISTA.lfN=(VISTA.lfN||0)+1;if(!VISTA.on||(ob!=='tree'&&ob!=='plum')||REGION().in||REGION().hall)return null;
  if(typeof season==='function'&&season()!=='봄')return null;const R=REGION();if(!(R.hq||R.city||R.lm||REG==='gaebong'))return null;
  if(hash(i*17+3,j*29+7)>(ob==='plum'?.5:.28))return null;
  VISTA.chN=(VISTA.chN||0)+1;const pc=paintCherry();if(pc)return{spr:pc[0],L:[[pc[0],1]]};if(!CHERRY)CHERRY=[mkCherry(301),mkCherry(317),mkCherry(331)];const s=CHERRY[(i*7+j*3)%3];return{spr:s,L:[[s,1]]}}
// ---------- 꽃잎·낮 색보정 ----------
// 색보정(낮 빛·위쪽 안개; 가장자리 어둡게는 g_draw vignette가 이미 한다)은 화면 크기·낮 세기(5단계)별로 한 장 그려 두고 drawImage 한 번. soft-light 합성은 휴대폰에서 무거워 쓰지 않는다
const GRC={};
function gradeCv(a){const q=Math.round(a*4),key=W+'x'+H+'|'+q;if(GRC[key])return GRC[key];for(const k in GRC)if(!k.startsWith(W+'x'+H))delete GRC[k];
  const c=document.createElement('canvas'),s=.5;c.width=Math.ceil(W*s);c.height=Math.ceil(H*s);const g=c.getContext('2d');g.scale(s,s);const A=q/4;
  if(A>0){g.fillStyle=`rgba(255,214,150,${.07*A})`;g.fillRect(0,0,W,H);const tg=g.createLinearGradient(0,0,0,H*.35);tg.addColorStop(0,`rgba(235,240,245,${.2*A})`);tg.addColorStop(1,'rgba(235,240,245,0)');g.fillStyle=tg;g.fillRect(0,0,W,H*.35)}
  return GRC[key]=c}
hook('afterDark',()=>{if(!VISTA.on||!P||REGION().in||REGION().hall||REGION().cave)return;
  const dk=darkLvl();if(dk<.35)ctx.drawImage(gradeCv(1-dk/.35),0,0,W,H);
  // 꽃잎은 화면에 벚나무가 보일 때만, 그 수만큼(나무 하나에 3장, 34장까지). 비·눈·바람 없는 날만 (동훈님 2026-12-22 "지역과 날씨에 맞게")
  const chN=VISTA.chN||0;VISTA.chLast=chN;VISTA.chN=0;VISTA.lfLast=VISTA.lfN||0;VISTA.lfN=0;const want=G.weather==='비'||G.weather==='눈'?0:Math.min(34,chN*3);
  if(VISTA.petals.length>want)VISTA.petals.length=want;
  if(want>0){const ps=VISTA.petals;while(ps.length<want)ps.push({x:Math.random()*W,y:Math.random()*H,v:14+Math.random()*16,s:2.2+Math.random()*2.4,a:Math.random()*7,w:1+Math.random()*2});
    const dt=Math.min(.05,time-(VISTA.t||time));VISTA.t=time;
    for(const q of ps){q.y+=q.v*dt;q.x+=(Math.sin(time*q.w+q.a)*18+10)*dt;q.a+=dt*q.w;if(q.y>H+8||q.x>W+8){q.y=-8;q.x=Math.random()*W*1.1-W*.1}
      ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.a);ctx.scale(1,.55+.45*Math.sin(q.a*1.7));ctx.fillStyle=q.s>3.6?'rgba(255,226,236,.92)':'rgba(242,166,194,.9)';ctx.beginPath();ctx.ellipse(0,0,q.s,q.s*.6,0,0,7);ctx.fill();ctx.restore()}}});
// ---------- Gemini 그림 소스 (assets/paint, build.py가 #paint에 싣는다) ----------
// 동훈님 2026-12-22: 코드 그림으로는 참고 그림 수준이 안 나와 Gemini 그림 모델로 원경·바닥 질감·전각·벚나무를 만들어 끼운다
// 메모리(2026-12-22, t145): 그림은 처음 쓸 때 연다. pOk가 아직 안 연 그림을 만나면 열기 시작하고 그동안은 코드 그림을 그린다. 맵에 들어올 때 그 맵의 건물 그림을 미리 연다(paintWarm)
/** @type {Record<string,HTMLImageElement>} */
const PAINT={};
const PAINTSRC=(()=>{const o={};document.querySelectorAll('script.pt').forEach(e=>{o[/** @type {HTMLElement} */(e).dataset.k]=e.textContent;e.remove()});return o})();   // 큰 base64 글을 문서에 남기지 않는다
function pOpen(k){let im=PAINT[k];if(!im&&PAINTSRC[k]){im=PAINT[k]=blobImg(new Image(),PAINTSRC[k]);delete PAINTSRC[k]}return im}
const pOk=k=>{const im=PAINT[k]||pOpen(k);return!!im&&im.complete&&im.naturalWidth>0};
// 원경 그림: 화면을 덮게 키우고, 카메라를 따라 조금만 움직인다
let VPC=null;   // 원경을 기기 화소 크기로 한 번 줄여 둔 캔버스. 매 프레임은 배율 없이 정수 자리에 그대로 찍는다(배율 그리기는 휴대폰에서 무겁다)
// 맵마다 원경 고르기 (2026-12-24 동훈님 "성도에 있는데 원경이 위는 산, 아래는 구름인 것 자체가 어색" + "산 테마별 그림도 같이"): data/terrain.json VISTAK
// 원경은 맵 뒤쪽(화면 위)에만 보인다. 앞쪽은 vistaExt가 땅을 잇는다. 그림이 없으면 vista(초록 봉우리)
const VK=GD.VISTAK,VSRC={};
for(const k in PAINTSRC)if(k==='vista'||k.startsWith('v_')){VSRC[k]=blobUrl(PAINTSRC[k])||PAINTSRC[k];delete PAINTSRC[k]}   // base64 글을 쥐고 있지 않게 blob으로 (메모리)
// 원경 그림은 화면 크기로 한 번 구우면(VPC) 바로 닫는다: 풀린 그림을 두 벌 쥐지 않는다. 맵·화면 크기가 바뀌면 blob 주소로 다시 연다
function vClose(k){if(PAINT[k]){PAINT[k].src='';delete PAINT[k]}}
function vOpen(k){if(!PAINT[k]&&VSRC[k]){const im=new Image();im.src=VSRC[k];PAINT[k]=im}return pOk(k)}
const vBaked=vk=>!!VPC&&VISTA.pk===vk&&VISTA.psz===W+','+H+','+ctx.canvas.width;
function vistaKey(){if(VISTA.rk===REG)return VISTA.vk;const R=REGION(),th=R.theme,m=R.lm,sp=TP&&TP.spire;
  let k=sp==='k'&&th!=='dark'||m&&VK.karstLm.includes(m.n)?VK.spireK:(R.hq||R.hg||m&&(m.t==='m'||m.t==='s'))&&VK.mount[th]?VK.mount[th]:REG==='gaebong'||m&&(m.t==='c'||m.town)?VK.city:VK.plain[th]||VK.field;
  if(!VSRC[k])k='vista';
  if(VISTA.vk&&VISTA.vk!==k)vClose(VISTA.vk);
  VISTA.rk=REG;VISTA.vk=k;return k}
function vistaPaint(vk){const im=!vBaked(vk)&&pOk(vk)&&PAINT[vk];if(im)VISTA.pd=[im.naturalWidth,im.naturalHeight];
  const[iw,ih]=VISTA.pd,k=Math.max(W/iw,H/ih)*1.12,kd=Math.min(ctx.canvas.width/Math.max(1,W),1/k),cw=Math.round(iw*k*kd),ch=Math.round(ih*k*kd);   // 원본보다 크게 굽지 않는다(메모리)
  if(im){freeCv(VPC);VPC=document.createElement('canvas');VPC.width=cw;VPC.height=ch;const g=VPC.getContext('2d');VISTA.pk=vk;VISTA.psz=W+','+H+','+ctx.canvas.width;g.imageSmoothingQuality='high';g.drawImage(im,0,0,cw,ch);
    vClose(vk)}
  const ox=(W-iw*k)/2-Math.max(-W*.05,Math.min(W*.05,cam.x*.02)),oy=(H-ih*k)/2-Math.max(-H*.04,Math.min(H*.04,cam.y*.015));
  const dk=ctx.canvas.width/Math.max(1,W);if(Math.abs(kd-dk)<.01&&VPC.width===cw&&VPC.height===ch){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(VPC,Math.round(ox*kd),Math.round(oy*kd));ctx.restore()}
  else ctx.drawImage(VPC,ox,oy,iw*k,ih*k)}
// 바닥 질감: 정사각 질감을 쿼터뷰 마름모 칸 그림으로 미리 잘라 둔다(질감 한 장 = 2×2칸, 칸 자리 홀짝으로 넷 중 하나 → 이음매 없이 이어진다).
// 매 프레임은 보이는 돌바닥(4)·풀밭(0) 칸마다 drawImage 한 번 (2026-12-22 동훈님 "렉이 게임을 못할 수준": 전에는 매 프레임 오려 내기+무늬 채우기라 휴대폰에서 무거웠다)
const TEXA={stone:.92,grass:.85},TQ=2;let TEXT={};
function texTiles(nm){if(TEXT[nm])return TEXT[nm];const im=PAINT[nm],t=im.naturalWidth/2,out=[];
  for(let v=0;v<2;v++)for(let u=0;u<2;u++){const c=document.createElement('canvas');c.width=TW*TQ+2;c.height=TH*TQ+2;const g=c.getContext('2d');g.scale(TQ,TQ);g.translate(TW/2+.5/TQ,.5/TQ);
    g.beginPath();g.moveTo(0,-.3);g.lineTo(TW/2+.3,TH/2);g.lineTo(0,TH+.3);g.lineTo(-TW/2-.3,TH/2);g.closePath();g.clip();
    g.transform(TW/2/t,TH/2/t,-TW/2/t,TH/2/t,0,0);g.globalAlpha=TEXA[nm];g.drawImage(im,-u*t,-v*t);if(u||v){}
    out.push(c)}
  return TEXT[nm]=out}
function vistaGround(o){if(!VISTA.on||!P||REGION().in||REGION().hall||REGION().cave||ground.elev)return;
  if(ground.chunked){for(const c of ground.cache.values())texOnto(c)}else texOnto(ground)}
// 바닥 그림(지역 한 장이든 큰 지역 조각이든)에 질감을 한 번만 입힌다. 매 프레임 칸마다 그리던 것(2026-12-22 CI·휴대폰에서 한 화면 그리기가 두 배로 느려짐)을 굽기로
// c.sm(bakeHQ): 칸 (i,j) 위 꼭짓점 = ((i-j)·TW/2 - X0, (i+j)·TH/2 - Y0)·k. 일꾼이 굽는 중(c.baking)이면 기다렸다가 다 구운 뒤에 입힌다
function texOnto(c){if(!c||!c.sm)return;if(c.baking){c._tex=0;return}if(c._tex)return;c._tex=1;
  const T={0:pOk('grass')&&texTiles('grass'),4:pOk('stone')&&texTiles('stone')};if(!T[0]&&!T[4])return;
  const{k,X0,Y0,x0,y0,C,CH}=c.sm,g=c.getContext('2d'),w=(TW+2/TQ)*k,h=(TH+2/TQ)*k;
  for(let j=y0;j<Math.min(NH,y0+CH);j++){const row=map[j];if(!row)continue;for(let i=x0;i<Math.min(N,x0+C);i++){const tt=T[row[i].g];if(!tt)continue;
    g.drawImage(tt[(j&1)*2+(i&1)],((i-j)*TW/2-TW/2-.5/TQ-X0)*k,((i+j)*TH/2-.5/TQ-Y0)*k,w,h)}}}
// ---------- 맵 앞쪽으로 이어지는 땅 (동훈님 2026-12-24 "하단이 너무 어색", "맵이 공중에 있는 것 같잖아, 하늘정원이야?") ----------
// 바깥 맵의 앞 두 변(j=NH 왼쪽 아래, i=N 오른쪽 아래) 너머에 그 맵의 바닥 그림을 변을 거울 삼아 뒤집어 깐다: 길·풀·물이 변에서 그대로 이어진다.
// 나무·바위도 거울 자리에 그리고, 멀수록 어둡게 덮어 못 가는 곳임을 알린다. 바닥 굽기는 앞 두 변을 어둡게 바래지 않는다(vistaOpen → o.open)
const vistaOpen=()=>{const R=REGION();return VISTA.on&&!!R&&!R.in&&!R.hall&&!R.cave};
function vistaFlat(src){const c=document.createElement('canvas');c.width=src.width>>1;c.height=src.height>>1;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,c.width,c.height);return c}   // 높낮이 맵은 턱을 세우기 전 바닥을 반 크기로 쥔다
// 거울 다섯: 왼쪽 앞, 오른쪽 앞, 맨 앞 모서리, 왼쪽·오른쪽 모서리. [칸 범위 i0,i1,j0,j1, 변환 a,b,c,d,e,f] (맵 (0,0)이 원점)
const vExtM=()=>[[0,N,NH,2*NH,0,.5,2,0,-NH*TW,NH*TH],[N,2*N,0,NH,0,-.5,-2,0,N*TW,N*TH],[N,2*N,NH,2*NH,-1,0,0,-1,(N-NH)*TW,(N+NH)*TH],[-N,0,NH,2*NH,-1,0,0,-1,-NH*TW,NH*TH],[N,2*N,-NH,0,-1,0,0,-1,N*TW,N*TH]];
// 화면 네 귀퉁이가 걸치는 칸 범위
function vExtView(o){const f=(x,y)=>{const a=(x-o.x)/(TW/2),b=(y-o.y)/(TH/2);return[(a+b)/2,(b-a)/2]},a=f(0,0),b=f(W,0),c=f(0,H),d=f(W,H);return{i0:a[0],i1:d[0],j0:b[1],j1:c[1],on:d[0]>N||c[1]>NH}}
function vistaExt(o){if(!P||!vistaOpen()||ground.chunked)return;const V=vExtView(o);if(!V.on)return;
  const gx=o.x-NH*TW/2,gw=(N+NH)*TW/2,gh=(N+NH)*TH/2,im=ground.elev?ground.flat:ground;if(!im)return;
  for(const m of vExtM()){if(m[0]>V.i1||m[1]<V.i0||m[2]>V.j1||m[3]<V.j0)continue;
    if(o.x+(m[1]-m[2])*TW/2<0||o.x+(m[0]-m[3])*TW/2>W||o.y+(m[0]+m[2])*TH/2>H||o.y+(m[1]+m[3])*TH/2<0)continue;
    ctx.save();ctx.translate(o.x,o.y);ctx.transform(m[4],m[5],m[6],m[7],m[8],m[9]);ctx.translate(-o.x,-o.y);ctx.drawImage(im,gx,o.y,gw,gh);if(!ground.elev)seasonGround(ground,gx,o.y,gw,gh);ctx.restore()}}
hook('drawList',list=>{if(!P||!vistaOpen()||ground.chunked)return;const o=toScreen0(0,0),V=vExtView(o);if(!V.on)return;const pp=toScreen(P.x,P.y);
  for(let j=Math.max(-NH,Math.floor(V.j0)-1);j<Math.min(2*NH,V.j1+6);j++)for(let i=Math.max(-N,Math.floor(V.i0)-1);i<Math.min(2*N,V.i1+6);i++){
    if(i<N&&j<NH||i<0&&j<NH||j<0&&i<N)continue;const si=i<0?-1-i:i>=N?2*N-1-i:i,sj=j<0?-1-j:j>=NH?2*NH-1-j:j,ob=objs[sj][si];if(!ob||!NATURAL.has(ob)||gateLow(i,j))continue;
    const x0=o.x+(i-j)*TW/2,y0=o.y+(i+j+1)*TH/2;if(x0<-90||x0>W+90||y0<-20||y0>H+190)continue;
    const{spr,L,snow,sa}=seaSpr(ob,si,sj),tall=ob!=='rock',fade=tall&&Math.abs(x0-pp.x)<58&&y0-pp.y<spr.height-10&&y0>pp.y,a=fade?.4:1,x=x0-spr.width/2,y=y0-spr.height+(tall?12:10);
    list.push({d:i+j+1,f:()=>{for(const[s,al]of L){ctx.globalAlpha=a*al;ctx.drawImage(s,x,y)}if(snow){ctx.globalAlpha=a*Math.min(1,sa);ctx.drawImage(snow,x,y)}ctx.globalAlpha=1}})}
  const c=VK.dim[VISTA.vk]||VK.dim._;   // 멀수록 어둡게: 변을 따라 비튼 네모 둘
  list.push({L:LY.ENT,d:1e6,f:()=>{for(const s of[1,-1]){const x=o.x+(s>0?-NH*TW/2:N*TW/2),y=o.y+(s>0?NH:N)*TH/2;ctx.save();ctx.transform(1,s*TH/TW,0,1,x,y);
    const g=ctx.createLinearGradient(0,0,0,TH*VK.dimN);g.addColorStop(0,`rgba(${c},0)`);g.addColorStop(1,`rgba(${c},${VK.dimA})`);ctx.fillStyle=g;ctx.fillRect(-x,0,W,H*2);ctx.restore()}}})});
// 벚나무 그림을 나무 칸 그림 틀(아래 12px가 뿌리 자리)에 맞춘 캔버스로
let PCHERRY=null;
function paintCherry(){if(PCHERRY||!pOk('cherry'))return PCHERRY;const im=PAINT.cherry,w=168,h=Math.round(im.naturalHeight*w/im.naturalWidth),c=document.createElement('canvas');c.width=w;c.height=h+14;const g=c.getContext('2d');
  g.fillStyle='rgba(30,20,30,.24)';g.beginPath();g.ellipse(w*.52,h,w*.36,10,0,0,7);g.fill();footShade(g,w*.5,h-2,w*.13);g.drawImage(im,0,0,w,h);return PCHERRY=[c]}
// 건물 그림: 종류·형태 → 그림 이름. 여러 층(fl)·폐허·특수 형태는 코드 그림 그대로
function paintBuildName(b){
  const f=b.form||'',long=Math.max(b.w,b.h)/Math.min(b.w,b.h)>2;
  if(PFORM[f])return PFORM[f];
  if(b.kind==='inn')return b.fl>=3?'inn3':b.fl===2?'inn2':'inn1';
  if((!f||f==='giwa')&&(b.fl>=2||long))return long?'longhall':b.fl>=3?'tower3':'tower2';
  if(b.fl>1)return null;
  if(f==='gatehouse'||f==='paifang')return'gate';
  if(f==='hut'||f==='shack')return'hut';
  if(b.kind==='pavilion')return'pavilion';
  if(f&&f!=='giwa')return null;
  if(b.kind==='temple'||b.kind==='hall'||f==='giwa')return Math.max(b.w,b.h)/Math.min(b.w,b.h)<=2?'hall':null;
  if(b.kind==='house'||b.kind==='smith'||!b.kind)return'house';
  return null}
// 구조물 그림 2 (2026-12-22 동훈님 "맵에 구조물들 먼저 다 하고"): 형태 → 그림, 그림마다 밑변 자리 [왼쪽 꼭짓점 x, 오른쪽 꼭짓점 x, 아래 꼭짓점이 밑변에서 차지하는 자리, 아래 y] (그림 너비·높이 비율)
const PFORM={watch:'watch',log:'loghut',loghall:'loghall',tentB:'tent',pagoda:'pagoda',cave:'cave',potala:'potala',dome:'dome',ruin:'ruin',palace:'palace'};
const PBASE={tower2:[0.053,0.95,0.47,0.993], tower3:[0.041,0.952,0.5,0.993], inn1:[0.075,0.939,0.56,0.994], inn2:[0.119,0.888,0.59,0.992],
  inn3:[0.055,0.942,0.58,0.995], watch:[0.143,0.87,0.49,0.993], loghut:[0.048,0.962,0.43,0.993], loghall:[0.015,0.988,0.55,0.996],
  tent:[0.008,0.983,0.53,0.994], pagoda:[0.012,0.962,0.52,0.994], cave:[0.002,0.998,0.59,0.993], potala:[0.002,1.003,0.54,0.994],
  dome:[0.003,0.997,0.5,0.994], ruin:[0.049,0.962,0.42,0.995], palace:[0.002,1.001,0.33,0.992], longhall:[-0.001,0.999,0.33,1],
  rub1:[0,1,.51,.995], rub2:[0,1,.51,.995]};
// 밑변을 바닥 마름모 왼쪽·오른쪽 꼭짓점에 맞춘다. 긴 변 방향이 그림과 다르면 좌우를 뒤집는다
function paintBase(nm0,b,alpha){const m=PBASE[nm0],L=scr(b.x,b.y+b.h),R=scr(b.x+b.w,b.y),B=scr(b.x+b.w,b.y+b.h),fp=facePic(nm0,b,b.w!==b.h&&(b.w>b.h)!==(m[2]>.5)),nm=fp.nm,fl=fp.fl,im=PAINT[nm],w=(R[0]-L[0])*1.04/(m[1]-m[0]),h=im.naturalHeight*w/im.naturalWidth,mid=(m[0]+m[1])/2;   // 정문 방향·뒷모습 (g_facing.js)
  const t=ctx.getTransform(),c=paintPic(nm,w*t.a,b),cx=(L[0]+R[0])/2,dx=t.a*(cx-w*(fl?1-mid:mid))+t.e,dy=t.d*(B[1]+3-h*m[3])+t.f;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);brkTilt(b,t.d*B[1]+t.f);ctx.globalAlpha=alpha;if(fl){ctx.translate(Math.round(dx+c.width),0);ctx.scale(-1,1);ctx.drawImage(c,0,Math.round(dy))}else ctx.drawImage(c,Math.round(dx),Math.round(dy));ctx.restore();
  if(b.kind==='inn'&&!(b._dk>=2)&&!REGION().dead)drawInnFlag(b,alpha)}
// 소품·가구 그림 (2026-12-22): assets/paint/props.webp 한 장에서 [x, y, 너비, 높이, 가운데 x, 바닥 y, 그릴 너비]. 불꽃이 움직이는 torch·brazier와 어두운 전각(mg)·폐허는 코드 그림
const PPROP={hide:[0,0,80,166,-0.2,7.3,33.2],cabinet:[82,0,108,154,-2.0,11.8,45.0],stall:[192,0,144,151,-1.8,12.3,60.0],rack:[338,0,72,145,0.0,8.6,30],tent:[412,0,138,145,-0.2,14.5,57.7],altar:[0,168,107,133,-1.8,11.8,44.6],furnace:[109,168,69,132,-0.2,3.6,28.7],cage:[180,168,112,127,-0.2,10.9,46.8],dummy:[294,168,60,113,-0.2,4.1,25.0],forge:[356,168,123,109,-0.2,12.7,51.4],bed:[481,168,131,107,0.0,13.6,54.6],counter:[0,303,111,104,-0.9,11.8,46.4],censer:[113,303,81,95,-0.2,3.6,33.9],chest:[196,303,96,94,-0.9,10.5,40.0],onggi:[294,303,128,94,-0.7,13.2,53.2],well:[424,303,78,91,-0.2,6.8,32.3],kettle:[504,303,108,91,-0.2,10.9,45.0],herbbed:[0,409,123,88,-0.2,12.7,51.4],pot:[125,409,69,86,0.2,7.7,28.6],table:[196,409,99,86,-0.2,10.5,41.4],board:[297,409,49,84,-0.2,5.9,20.5],logs:[348,409,96,80,1.4,7.7,40.0],desk:[446,409,93,80,-0.2,9.5,38.6],gpot:[541,409,80,76,-0.2,0,33.2],anvil:[0,499,76,68,0.0,7.7,31.8],seat:[78,499,65,65,-0.9,6.8,27.2],jar:[145,499,51,62,-0.2,0,21.4],junk:[198,499,75,53,-3.4,6.8,31.4]};
function paintPropTry(k,i,j,mg){const m=PPROP[k];if(!m||mg||!VISTA.on||!pOk('props')||REGION().dead)return false;const c=scr(i+.5,j+.5),w=m[6],h=m[3]*w/m[2];
  ctx.fillStyle='rgba(20,18,24,.26)';ctx.beginPath();ctx.ellipse(c[0]+m[4],c[1]+m[5]-w*.16,w*.52,w*.24,0,0,7);ctx.fill();ctx.drawImage(PAINT.props,m[0],m[1],m[2],m[3],c[0]+m[4]-w/2,c[1]+m[5]-h,w,h);return true}
// 담·목책·깃발·횃불·화로 (2026-12-22): assets/paint/walls.webp 512² 한 장. 앞에서 본 띠 [y, 높이, 칸 하나가 쓰는 너비]를 담 앞면에 비틀어 붙인다. 띠는 가로로 이어지고 칸 번호로 자리를 정해 이웃 칸과 이어진다
const PWALL={wall:[1,79,64],pal:[97,84,512*3/22],mud:[200,70,512/6],mg:[0,156,96]},PWTILE=[290,50];
const wallsOk=()=>VISTA.on&&pOk('walls');
// 바닥 선 A→B(격자 좌표) 위에 높이 H로 띠 nm을 세운다. t0·t1 = 줄을 따라 잰 자리(칸), sh = 그늘(꽉 찬 띠만)
function wallStrip(nm,a,b,t0,t1,H,sh){const m=PWALL[nm],A=scr(a[0],a[1]),B=scr(b[0],b[1]),sw=(t1-t0)*m[2],im=nm==='mg'?PAINT.mgwall:PAINT.walls,pw=im.naturalWidth,u=((t0*m[2])%pw+pw)%pw;if(sw<=0)return;
  ctx.save();ctx.transform((B[0]-A[0])/sw,(B[1]-A[1])/sw,0,H/m[1],A[0],A[1]-H);
  const n=Math.min(sw,pw-u);ctx.drawImage(im,u,m[0],n,m[1],0,0,n+.4,m[1]);if(n<sw)ctx.drawImage(im,0,m[0],sw-n,m[1],n,0,sw-n,m[1]);
  if(sh){ctx.fillStyle='rgba(20,16,30,'+sh+')';ctx.fillRect(0,0,sw,m[1])}ctx.restore()}
// 담 위 기와: 격자 네모 (x0,y0)-(x1,y1)를 높이 H에. alongX = 담이 x축으로 뻗는다(기왓골은 담을 가로지른다)
function wallCap(x0,y0,x1,y1,H,alongX,dk=0){const o=scr(x0,y0,H),u=alongX?scr(x1,y0,H):scr(x0,y1,H),v=alongX?scr(x0,y1,H):scr(x1,y0,H),w=((alongX?x1-x0:y1-y0)*75),h=PWTILE[1];
  ctx.save();ctx.transform((u[0]-o[0])/w,(u[1]-o[1])/w,(v[0]-o[0])/h,(v[1]-o[1])/h,o[0],o[1]);ctx.drawImage(PAINT.walls,0,PWTILE[0],w,h,0,0,w+.4,h+.4);if(dk){ctx.fillStyle=`rgba(16,12,16,${dk})`;ctx.fillRect(0,0,w+.4,h+.4)}ctx.restore()}
// r_build.js drawWall 첫머리 (한 칸을 꽉 채우는 담)
function paintWallTry(i,j,mg){if(!wallsOk()||mg&&!pOk('mgwall'))return false;const nm=mg?'mg':'wall',W2=(x,y)=>!!objs[y]&&objs[y][x]==='wall',H=mg?38:33;   // 마교 담(mg): mgwall.webp 검은 기와·핏빛 기둥
  wallCap(i,j,i+1,j+1,H,W2(i-1,j)||W2(i+1,j)||!(W2(i,j-1)||W2(i,j+1)),mg?.5:0);
  if(!W2(i,j+1))wallStrip(nm,[i,j+1],[i+1,j+1],i,i+1,H,0);if(!W2(i+1,j))wallStrip(nm,[i+1,j+1],[i+1,j],-j-1,-j,H,.16);return true}
// r_bform.js drawProp 첫머리: 목책(pal)·흙담(mudw)·기와 담(jwall)·횃불(torch)·화로(brazier). 불꽃은 코드가 움직인다
function paintFenceTry(k,i,j){if(!(k==='pal'||k==='mudw'||k==='jwall'||k==='brazier')||!wallsOk())return false;
  if(k==='brazier'){const p=scr(i+.5,j+.5);ctx.fillStyle='rgba(20,18,24,.28)';ctx.beginPath();ctx.ellipse(p[0],p[1],13,5.5,0,0,7);ctx.fill();ctx.drawImage(PAINT.walls,209,397,93,110,p[0]-14,p[1]-31,28,33);brazierFire([p[0],p[1]-3]);return true}
  for(const[a,b]of propLine(i,j,k)){const ax=a[1]===b[1],A=ax?a:b,B=ax?b:a,t0=ax?A[0]:-A[1],t1=ax?B[0]:-B[1];   // 화면 왼쪽에서 오른쪽으로
    if(k==='pal'){wallStrip('pal',A,B,t0,t1,42,0);continue}
    if(k==='mudw'){for(const o of[-.045,.045])wallStrip('mud',ax?[A[0],A[1]+o]:[A[0]+o,A[1]],ax?[B[0],B[1]+o]:[B[0]+o,B[1]],t0,t1,24,0);continue}
    const th=.16,H=30,x0=ax?A[0]:A[0]-th,x1=ax?B[0]:A[0]+th,y0=ax?A[1]-th:B[1],y1=ax?A[1]+th:A[1];
    if(ax){wallStrip('wall',[x0,y1],[x1,y1],x0,x1,H,0);wallStrip('wall',[x1,y1],[x1,y0],.3,.3+2*th,H,.16)}else{wallStrip('wall',[x1,y1],[x1,y0],-y1,-y0,H,.16);wallStrip('wall',[x0,y1],[x1,y1],.3,.3+2*th,H,0)}
    wallCap(x0-.06,y0-(ax?.06:0),x1+(ax?0:.06),y1+(ax?.06:0),H,ax)}
  return true}
// r_bform.js bfTorch: 횃불 기둥 그림. 그렸으면 true
function paintTorchTry(p){if(!wallsOk())return false;ctx.drawImage(PAINT.walls,63,365,47,138,p[0]-5.6,p[1]-32,11.2,33);return true}
// g_garb.js drawFlag: 흰 천을 문파 색으로 물들인 깃발. 색마다 한 번 굽는다
const PFLAG={};
function paintFlagTry(L,wv){if(!wallsOk())return false;let c=PFLAG[L.accent];
  if(!c){c=PFLAG[L.accent]=document.createElement('canvas');c.width=122;c.height=138;const g=c.getContext('2d');g.drawImage(PAINT.walls,374,363,122,138,0,0,122,138);
    g.globalCompositeOperation='multiply';g.fillStyle=L.accent;g.fillRect(0,9,122,129);g.globalCompositeOperation='soft-light';g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,9,122,129);
    g.globalCompositeOperation='destination-in';g.drawImage(PAINT.walls,374,363,122,138,0,0,122,138)}
  ctx.save();ctx.transform(1,wv*.03,wv*.035,1,-3,-76);ctx.drawImage(c,0,0,38,43);ctx.restore();return true}
// 바닥 마름모(왼쪽·오른쪽 꼭짓점, 아래 꼭짓점)에 맞춰 너비를 정하고 아래를 맞춘다. 문루는 긴 변이 x축이면 좌우를 뒤집는다
function paintBuild(nm0,b,alpha){const fp=nm0==='gate'?{nm:nm0,fl:b.w>b.h}:facePic(nm0,b,false),nm=fp.nm,im=PAINT[nm],L=scr(b.x,b.y+b.h),R=scr(b.x+b.w,b.y),B=scr(b.x+b.w,b.y+b.h),w=(R[0]-L[0])*(nm==='gate'?1.05:1.12),h=im.naturalHeight*w/im.naturalWidth,cx=(L[0]+R[0])/2;
  // 지금 변환(배율·흔들림)으로 화면 자리를 구한 뒤, 기기 화소 크기로 줄여 둔 그림을 배율 없이 찍는다
  const m=ctx.getTransform(),c=paintPic(nm,w*m.a,b),dx=m.a*(cx-w/2)+m.e,dy=m.d*(B[1]-h+h*.04)+m.f;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);brkTilt(b,m.d*B[1]+m.f);ctx.globalAlpha=alpha;if(fp.fl){ctx.translate(Math.round(dx+c.width),0);ctx.scale(-1,1);ctx.drawImage(c,0,Math.round(dy))}else ctx.drawImage(c,Math.round(dx),Math.round(dy));ctx.restore()}
// 무너져 가는 전각 (2026-12-22 동훈님 "무너저 가는 건물과 마교 담도"): 온전한 그림을 단계(b._dk 1~4, g_decay.js)만큼 그을리고 지붕에 타서 꺼진 구멍(hole.webp)을 얹는다. 폐허(REGION().dead)는 4단계 그림을 빛바래게. 기울기는 brkTilt
const paintHurt=b=>REGION().dead?5:Math.min(4,b._dk||0);
function pScorch(nm,wd,st,sd){const key=nm+Math.max(8,Math.round(wd))+'x'+st+sd;let c=PSC[key];if(c){delete PSC[key];PSC[key]=c;return c}
  const src=pScaled(nm,wd),w=src.width,h=src.height,q=Math.min(st,4),r=rng(sd*977+w%7+nm.length*31);c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(src,0,0);g.globalCompositeOperation='source-atop';
  g.fillStyle=`rgba(24,17,13,${.07*q})`;g.fillRect(0,0,w,h);
  const blot=(x,y,rx,ry,a)=>{g.save();g.translate(x,y);g.scale(1,ry/rx);const e=g.createRadialGradient(0,0,0,0,0,rx);e.addColorStop(0,`rgba(14,10,8,${a})`);e.addColorStop(.55,`rgba(14,10,8,${a*.6})`);e.addColorStop(1,'rgba(14,10,8,0)');g.fillStyle=e;g.fillRect(-rx,-rx,rx*2,rx*2);g.restore()};
  for(let i=0;i<3+q;i++)blot(w*(.12+.76*r()),h*(.5+.22*r()),w*(.05+.03*r()),h*(.16+.05*q*r()),.5+.08*q);   // 벽: 창 위로 치솟은 그을음
  for(let i=0;i<(q>=2?3+q*2:2);i++)blot(w*(.15+.7*r()),h*(.12+.34*r()),w*(.07+.03*q*r()),h*(.05+.03*r()),q>=2?.62:.35);   // 지붕: 타서 검어진 기와
  if(q>=4&&pOk('hole')){const n=w>h*1.25?2:1;for(let i=0;i<n;i++){const hw=w*(n>1?.2:.27),x=w*(n>1?.3+.38*i:.4+.2*r()),y=h*(.27+.1*r());g.save();g.translate(x,y);g.transform(1,(x<w/2?-.18:.18),0,1,0,0);g.drawImage(PAINT.hole,-hw/2,-hw*.36,hw,hw*.72);g.restore()}}
  if(st===5){g.globalCompositeOperation='saturation';g.fillStyle='rgba(120,120,120,.6)';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(118,112,100,.16)';g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(src,0,0)}
  const ks=Object.keys(PSC);if(ks.length>22)delete PSC[ks[0]];return PSC[key]=c}
const paintPic=(nm,wd,b)=>{const st=nm.startsWith('rub')?0:paintHurt(b);return st&&(st<4||pOk('hole'))?pScorch(nm,wd,st,(b.x*7+b.y*13|0)%3):pScaled(nm,wd)};
// 기우는 전각: 밑동(기기 화소 by)을 축으로 비스듬히 민다 (r_build.js drawBuild와 같은 셈)
const brkTilt=(b,by)=>{const t=!REGION().dead&&!b._rb&&b._tilt||0;if(t)ctx.transform(1,0,-t,1,t*by,0)};
// 잔해 더미: 긴 건물은 짧은 변 크기로 나눠 여럿
function paintRubble(b,alpha){const n=Math.max(1,Math.round(Math.max(b.w,b.h)/Math.min(b.w,b.h))),X=b.w>=b.h;for(let i=0;i<n;i++)paintBase((b.x+b.y+i|0)%2?'rub1':'rub2',{x:X?b.x+b.w/n*i:b.x,y:X?b.y:b.y+b.h/n*i,w:X?b.w/n:b.w,h:X?b.h:b.h/n},alpha)}
// 그림을 기기 화소 너비로 한 번 줄여 둔다. 열쇠는 그림 이름+너비 (줌 중에는 너비가 바뀌어 새로 만든다, 가장 오래 안 쓴 것부터 버려 23장까지)
const PSC={};
function pScaled(nm,wd){const cw=Math.max(8,Math.round(wd)),key=nm+cw;let c=PSC[key];if(c){delete PSC[key];PSC[key]=c;return c}
  const im=PAINT[nm];c=document.createElement('canvas');c.width=cw;c.height=Math.round(im.naturalHeight*cw/im.naturalWidth);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);
  const ks=Object.keys(PSC);if(ks.length>22)delete PSC[ks[0]];return PSC[key]=c}
// r_build.js drawBuild 첫머리가 부른다. 그렸으면 true
function paintBuildTry(b,alpha){if(b._rb&&VISTA.on&&b.form!=='ruin'){if(pOk('rub1')&&pOk('rub2')){paintRubble(b,alpha);return true}return false}
  const nm=VISTA.on&&paintBuildName(b);if(nm&&pOk(nm)){if(PBASE[nm])paintBase(nm,b,alpha);else paintBuild(nm,b,alpha);return true}return false}
// 나무·바위·대숲·석탑: 그림이 오면 SPRITES 배열을 제자리에서 바꾼다 (칸 그림 틀: 아래 pad px가 뿌리 자리, 그림자 타원)
// 밑동을 땅에 붙인다 (동훈님 2026-12-24 "오브젝트들이 공중에 왜 떠 있어?"): 맞닿는 자리의 짙은 그늘 + 넓게 퍼지는 옅은 그림자. cx = 밑동 가운데, r = 밑동 반너비, y = 땅에 닿는 줄
function footShade(g,cx,y,r){for(const[k,a]of[[1.55,.16],[1.25,.2],[1,.34]]){g.fillStyle=`rgba(18,16,20,${a})`;g.beginPath();g.ellipse(cx+(k-1)*r*.5,y+(k-1)*3,r*k,Math.max(3,r*k*.36),0,0,7);g.fill()}}
// 그림 아래쪽을 둥근 밑변으로 잘라 땅에 묻힌 것처럼: 뾰족하게 모인 밑동이 넓은 밑면이 된다
function footClip(g,cx,y,r,w){g.beginPath();g.moveTo(-w,-9999);g.lineTo(-w,y);g.lineTo(cx-r,y);g.ellipse(cx,y,r,r*.3,0,Math.PI,0,true);g.lineTo(w*3,y);g.lineTo(w*3,-9999);g.closePath();g.clip()}
// 밑동 둘레에 흩어진 돌부스러기 (바위 그림을 작게)
function footStones(g,cx,y,r,n,sd,tint){const im=PAINT.rock;if(!im||!im.naturalWidth)return;const q=rng(sd);for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI+(q()-.5)*.3,w=r*(.2+q()*.22),h=w*.72,x=cx+Math.cos(a)*r*1.02,yy=y+Math.sin(a)*r*.3;
  g.fillStyle='rgba(18,16,20,.35)';g.beginPath();g.ellipse(x+1,yy,w*.6,w*.24,0,0,7);g.fill();g.save();if(tint)g.filter=tint;g.drawImage(im,x-w/2,yy-h*.85,w,h);g.restore()}}
const PFOOT={rock:[.5,.42,.13],stupa:[.5,.42,0],tree:[.5,.15,0],pine:[.52,.14,0],bamboo:[.5,.2,0]};   // [밑동 가운데, 반너비, 땅에 묻히는 몫]
function paintSpr(nm,w,pad,flip){const im=PAINT[nm],h=Math.round(im.naturalHeight*w/im.naturalWidth),[fx0,fr,bury]=PFOOT[nm]||[.5,.34,0],sd=nm==='rock'?12:nm==='stupa'?10:0,c=document.createElement('canvas');c.width=w+sd*2;c.height=h+pad;const g=c.getContext('2d'),cx=sd+w*(flip?1-fx0:fx0),r=w*fr,y=h-2-(bury?r*.3:0);
  if(!bury){g.fillStyle='rgba(20,18,24,.24)';g.beginPath();g.ellipse(sd+w/2,h-2,w*.34,Math.min(12,w*.12),0,0,7);g.fill()}
  footShade(g,cx,y,r);const dy=bury?h*bury*.6:0;g.save();if(bury)footClip(g,cx,y,r,c.width);if(flip){g.translate(c.width,0);g.scale(-1,1)}g.drawImage(im,sd,dy,w,h);g.restore();
  if(bury)footStones(g,cx,y,r,3,w*7+flip,'');return c}
/** @type {any[]} */
const PSPR=[['tree',()=>TREES,118,12],['tree',()=>MAPLES,112,12],['pine',()=>PINES,112,12],['rock',()=>ROCKS,54,10],['bamboo',()=>BAMBOO,96,12],['stupa',()=>STUPAS,46,12]];
function paintSprites(){if(!VISTA.on)return;for(const[nm,arr,w,pad]of PSPR){if(!pOk(nm))continue;const A=arr(),v=[paintSpr(nm,w,pad,0),paintSpr(nm,Math.round(w*.92),pad,1),paintSpr(nm,Math.round(w*1.06),pad,0)];for(let i=0;i<A.length;i++)A[i]=v[i%3]}}
// 바깥 맵 어디서나 쓰는 그림은 시작할 때, 건물 그림은 그 건물이 있는 맵에 들어올 때 연다
if(BRUSH.on)pOpen('brush');   // 이펙트 붓 질감 (r_brush.js)
if(VISTA.on){for(const k of['stone','grass','cherry','spire','lamp','props','walls'])pOpen(k);
  Promise.all([...new Set(PSPR.map(e=>e[0]))].map(k=>{const im=pOpen(k);return im&&im.decode?im.decode().catch(()=>0):0})).then(paintSprites)}
hook('regionLoaded',()=>{if(VISTA.on&&(REGION().dead||builds.some(b=>b._dk||b._rb)))for(const k of['hole','rub1','rub2'])pOpen(k);
  if(VISTA.on&&!REGION().in&&!REGION().hall&&!REGION().cave)vOpen(vistaKey());   // 이 맵의 원경을 미리 연다
  if(VISTA.on)for(const b of builds){const nm=paintBuildName(b);if(nm)pOpen(nm)}});
// 석등: 등불 자리(lamps)는 그림 석등으로
// r_fx.js drawLamp 첫머리가 부른다. 그렸으면 true
function paintLampTry(l){if(!(VISTA.on&&pOk('lamp')&&!REGION().in&&!REGION().hall))return false;const p=toScreen(l.x,l.y),im=PAINT.lamp,w=26,h=im.naturalHeight*w/im.naturalWidth;
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(p.x,p.y,12,5,0,0,7);ctx.fill();ctx.drawImage(im,p.x-w/2,p.y-h+3,w,h);return true}
// 봉우리 바위(spire): 그림 한 장을 지형 팔레트(SPIRE 밝은 면 색)로 물들이고 높이를 팔레트 h 범위에서 셋 (2026-12-22 동훈님 "이 바위는 왜 예전 그대로지?")
const PSPIRE={};
function paintSpireTry(k){if(!VISTA.on||!pOk('spire')||!pOk('rock'))return null;if(PSPIRE[k])return PSPIRE[k];const p=SPIRE[k]||SPIRE.g,im=PAINT.spire,hi=p.hi,base=[222,218,210];
  return PSPIRE[k]=[0,1,2].map(s=>{const h=Math.round(p.h[0]+(p.h[1]-p.h[0])*[.2,.6,1][s]),w=Math.round(h*im.naturalWidth/im.naturalHeight),c=document.createElement('canvas');c.width=w+64;c.height=h+14;const g=c.getContext('2d');
    const t=document.createElement('canvas');t.width=w;t.height=h;const tg=t.getContext('2d');if(s===1){tg.translate(w,0);tg.scale(-1,1)}tg.drawImage(im,0,0,w,h);tg.setTransform(1,0,0,1,0,0);
    tg.globalCompositeOperation='multiply';tg.fillStyle=`rgb(${hi.map((v,i)=>Math.min(255,v/base[i]*255)|0).join(',')})`;tg.fillRect(0,0,w,h);
    const sh=tg.createLinearGradient(0,h*.6,0,h*.88);sh.addColorStop(0,'rgb(255,255,255)');sh.addColorStop(1,'rgb(150,146,150)');tg.fillStyle=sh;tg.fillRect(0,0,w,h);   // 밑으로 갈수록 그늘
    tg.globalCompositeOperation='destination-in';if(s===1){tg.translate(w,0);tg.scale(-1,1)}tg.drawImage(im,0,0,w,h);
    // 뾰족하게 모인 밑동(아래 13%)은 땅에 묻고 넓은 밑면으로 자른다. 그만큼 그림을 내려 키는 거의 그대로
    const cx=32+w*(s===1?.54:.46),r=w*.37,y=h-r*.3,dy=h*.13;footShade(g,cx,y,r*1.08);g.save();footClip(g,cx,y,r,c.width);g.drawImage(t,32,dy);g.restore();footStones(g,cx,y,r,5,k.charCodeAt(0)*9+s*31,`brightness(.85)`);return c})}
// 화면에 떠도는 계절 입자(g_draw embers: 봄 꽃잎·가을 잎): 고화질에서는 그 계절 나무가 화면에 있을 때만, 나무 수만큼. 비·눈 날엔 없음 (동훈님 2026-12-22)
function vistaEmber(sea,i){if(!VISTA.on)return true;if(G.weather==='비'||G.weather==='눈')return false;
  const n=sea==='봄'?(VISTA.chLast||0)*2:sea==='가을'?(VISTA.lfLast||0):99;return i<n}
