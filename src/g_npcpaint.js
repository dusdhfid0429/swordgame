// ================= NPC·몹 그림 (2026-12-22 동훈님 "npc도 만들어봐") =================
// 코드로 그리던 사람 몸(drawFighter의 NPC 쪽)을 그림 시트 assets/npc(tools/npcsheet.py)로 바꾼다. 고화질(VISTA.on)일 때만, ?gfx=old면 예전 그림.
// 생김새 5종(무인·산적·승려·노고수·여협) × 동작 5가지(서기·달리기·베기·주먹·찌르기). 옷은 남색으로 그려 두고 팔레트 옷 색(pal.robe[0])으로 장마다 바꿔 칠한다(garb recolorAtlas).
// 무기는 코드 그림(weapon·polearm): 베기·찌르기 장은 손 소켓에, 서기·달리기·주먹은 등에 멘다. 활·강시·주인공은 예전 코드 그림.
// NPB: 그림 몸을 예전 코드 몸 키(선 키 64px)에 맞추는 배율 (2026-12-23 동훈님 "npc에 새로운 스프라이트를 적용하면서 크기가 많이 작아졌어": 45px → 64px)
const NPB=1.42,NPK=.31*NPB,NPW=.72*NPB;   // NPK: act 원본 칸(186×348) 기준 화면 배율(시트는 0.8배로 실렸으므로 장의 sourceSize로 되돌린다). NPW: 코드 무기·망토 크기
// 걸음은 시간이 아니라 실제로 옮겨 간 거리로 넘긴다 (2026-12-23 동훈님 "뛰어 다니는 모습이 실제 움직이는 속도랑 맞지 않아"): 어슬렁·추격·느려짐·붙잡힘 어디서나 발이 땅에 붙는다.
// 주인공은 1칸에 3.6장(r_atlas heroFrame). NPC 몸은 주인공의 .637×NPB배(선 키 66/73px)라 보폭도 그만큼 짧다 → 1칸에 약 4장
const NPSTEP=3.6/(.637*NPB);
// 옮겨 간 거리 누적(칸). 한 번에 1칸 넘게 뛰면(순간이동·화면 밖에 있던 동안) 세지 않는다. 그릴 때마다 새로 만드는 개체(배우자 등)는 wk에 바탕 개체를 넣는다
const WKD=new WeakMap();
function wkOf(e){const o=e.wk||e;let w=WKD.get(o);if(!w){WKD.set(o,w={x:e.x,y:e.y,d:0,t:time,d0:0,slow:true});return w}
  const d=Math.hypot(e.x-w.x,e.y-w.y);if(d<1)w.d+=d;w.x=e.x;w.y=e.y;
  const dt=time-w.t;if(dt<0||dt>1){w.t=time;w.d0=w.d}   // 멈췄다 다시 그리는 개체
  else if(dt>.2){const v=(w.d-w.d0)/dt;if(v>1.35)w.slow=false;else if(v<1.15)w.slow=true;w.t=time;w.d0=w.d}   // 어슬렁(0.5~0.95칸/초)과 추격(1.7칸/초~) 가르기
  return w}
const wkDist=e=>wkOf(e).d;
const NPSLOW=[0,1,2,4];
const NPBK=.66;   // 등에 멘 무기 크기 (2026-12-24: 1이면 창이 키의 두 배로 머리 위에 솟았다)   // 천천히 걸을 때는 몸을 숙여 내달리는 장(5~7)을 뺀다
function npcArch(pal){if(pal._arch!==undefined)return pal._arch;
  const hx=h=>typeof h==='string'&&h[0]==='#'?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)):null,L=c=>c?c[0]*.3+c[1]*.59+c[2]*.11:0,hair=hx(pal.hair),skin=hx(pal.skin&&pal.skin[1]);
  let a='warrior';
  if(pal.short)a='short';
  else if(hair&&skin&&Math.abs(hair[0]-skin[0])+Math.abs(hair[1]-skin[1])+Math.abs(hair[2]-skin[2])<90)a='monk';   // 민머리(머리 색 = 살빛)
  else if(pal.beard&&L(hair)>150)a='elder';
  else if(pal.hairband&&!pal.beard)a='woman';
  return pal._arch=a}
const NPC_RC=new Map();   // '옷색|장' → 칠한 장 캔버스 (최근 쓴 것 120장)
function npcFrameImg(robe,fi){const key=robe+'|'+fi;let c=NPC_RC.get(key);if(c){NPC_RC.delete(key);NPC_RC.set(key,c);return c}
  const s=SHEETS.npc,f=s.frames[fi],t=document.createElement('canvas');t.width=f.r[2];t.height=f.r[3];t.getContext('2d').drawImage(s.img,f.r[0],f.r[1],f.r[2],f.r[3],0,0,f.r[2],f.r[3]);
  c=typeof recolorAtlas==='function'?recolorAtlas(t,robe):t;if(c!==t)freeCv(t);NPC_RC.set(key,c);if(NPC_RC.size>120)NPC_RC.delete(NPC_RC.keys().next().value);return c}
// 무기를 손 h(화면 좌표)에서 방향 d로. weapon()은 손잡이가 (0,14), 날이 +y
// ctx.save()는 부를 때마다 버려지는 묶음(약 0.8KB)을 만든다. 결전장에서는 NPC마다 두 번씩이라, 여기서는 옮긴 만큼 되돌린다 (2026-12-23, t145 메모리)
function npcWpn(kind,h,d,pole){const a=Math.atan2(d[1],d[0])-Math.PI/2;ctx.translate(h[0],h[1]);ctx.rotate(a);ctx.scale(NPW,NPW);
  if(pole)polearm(kind==='spear'?'spear':'staff');else{ctx.translate(0,-14);weapon(kind);ctx.translate(0,14)}
  ctx.scale(1/NPW,1/NPW);ctx.rotate(-a);ctx.translate(-h[0],-h[1])}
// drawFighter 안, 발을 (0,0)에 옮기고 그림자까지 그린 뒤 부른다. 그렸으면 true (ctx.restore는 부르는 쪽)
function npcPaintTry(e,pal,sc,side,flash,mv){
  if(!VISTA.on||!pal||pal.weapon==='bow'||e.d&&e.d.pal==='jiangshi'||typeof sheetOk!=='function'||!sheetOk('npc'))return false;
  const s=SHEETS.npc,A=npcArch(pal),sw=e.swing||0,wind=e.wind>0||e.slam>0,mode=pal.anim||'swing',wk=pal.weapon||'none',pole=wk==='spear'||wk==='staff';
  let cn='idle',u=0;
  if(sw>0||wind||(e.rec||0)>0){cn=mode==='punch'||mode==='kick'||wk==='fist'||wk==='none'?'punch':wk==='spear'||mode==='thrust'?'thrust':'slash';   // 2026-12-24: 봉은 휘두른다(창만 찌르기)
    u=sw>0?.15+(1-sw/.24)*.75:wind?.12:.97}
  else if(mv)cn='run';
  const cl=s.clips[A+'_'+cn]||s.clips['warrior_'+cn];if(!cl)return false;const n=cl.f.length;
  let i;if(cn==='run'){const w=wkOf(e),u=Math.floor(w.d*NPSTEP/sc+(e.bob||0)*7);i=w.slow&&n===8?NPSLOW[u%4]:u%n}
  else if(cn==='idle'){const t=Math.floor(time*4+(e.bob||0)*3)%(2*n-2);i=t<n?t:2*n-2-t}
  // 2026-12-24 동훈님 "무기 타입별 움직임": 예비는 무기를 치켜든 장(베기 1번·찌르기 0번), 회복은 휘두른 끝 자세(끝에서 둘째 장)
  else i=wind?(cn==='slash'?1:0):(e.rec||0)>0&&!(sw>0)?Math.max(0,n-2):Math.min(n-1,Math.floor(u*n));
  const fi=cl.f[i],f=s.frames[fi],k=NPK*186/f.s[0];
  ctx.scale(sc*side,sc);
  const back=!(cn==='slash'||cn==='thrust')&&wk!=='none'&&wk!=='fist';
  if(back&&!flash){ctx.scale(NPBK,NPBK);npcWpn(wk,pole?[-3*NPB/NPBK,-30*NPB/NPBK]:[3*NPB/NPBK,-36*NPB/NPBK],pole?[.6,-1]:[-.3,.9],pole);ctx.scale(1/NPBK,1/NPBK)}   // 등에 멘 무기는 몸 뒤, 손에 든 것보다 작게(NPBK)
  // 창·봉 자루는 몸보다 먼저 그려 그림의 손이 자루를 쥔 것처럼 (몸 앞을 가로지르지 않게). 두 손 소켓이 없으면 한 손에서 겨눈 쪽으로
  if(pole&&!back&&!flash){const h=sheetSocket('npc',fi,'hand',k),h2=sheetSocket('npc',fi,'hand2',k),a=sheetSocket('npc',fi,'aim',k);
    if(h&&h2)npcWpn(wk,[(h[0]+h2[0])/2,(h[1]+h2[1])/2],[h[0]-h2[0],h[1]-h2[1]],true);
    else if(h&&a){const d=[a[0]-h[0],a[1]-h[1]],L=Math.hypot(d[0],d[1])||1;npcWpn(wk,[h[0]+d[0]/L*10*NPB,h[1]+d[1]/L*10*NPB],d,true)}}
  if(pal.cape&&pal.capeLen&&typeof drawCape==='function')drawCape(flash?{...pal,cape:'#ffffff',emb:null}:pal,mv?4:0,Math.sin(time*3+(e.bob||0)),.68*NPB);
  const[x,y]=sheetXY('npc',fi,f.o[0],f.o[1],k);
  if(flash)drawSheet('npc',fi,k,true);else ctx.drawImage(npcFrameImg(pal.robe&&pal.robe[0]||'#4a5a7a',fi),x,y,f.r[2]*k,f.r[3]*k);
  if(!back&&!flash&&!pole&&wk!=='none'&&wk!=='fist'){const h=sheetSocket('npc',fi,'hand',k),a=h&&sheetSocket('npc',fi,'aim',k);if(a)npcWpn(wk,h,[a[0]-h[0],a[1]-h[1]],false)}
  if(pal.emb&&!flash&&typeof drawEmblem==='function'&&!(e.fx+e.fy<-.35))drawEmblem(ctx,pal.emb,-2*NPB,-30*NPB,4*NPB);
  ctx.scale(1/(sc*side),1/sc);return true}
