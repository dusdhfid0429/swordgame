// ================= 짐승 그림 (2026-12-24 동훈님 "동물들도 새로 그리자") =================
// 코드로 그리던 짐승 8종을 그림(assets/paint/an_이름.webp, tools/beastsheet.py)으로. 고화질(VISTA.on)일 때만, ?gfx=old거나 그림이 아직 안 열렸으면 예전 코드 그림(drawBeast).
// 한 종에 여덟 장: 0 서기, 1·2 걷기, 3~5 달리기, 6·7 덤비기(움츠림·덮침) 또는 풀 뜯기·두리번
/** 이름 → [칸 너비, 칸 높이, 발 x, 발 y (그림 px, 화면의 두 배), 선 몸길이(화면 px), 기준 size(data/mobs.json), 풀 뜯는 짐승]
 * @type {Record<string,number[]>} */
const BPT={wolf:[134,88,73,86,50,.85,0],tiger:[173,113,96,110,77,1.3,0],bear:[186,123,95,120,77,1.35,0],boar:[132,88,70,86,58,.85,0],
  horse:[201,185,108,182,82,1.2,1],deer:[146,142,81,139,51,.9,1],sheep:[114,93,60,91,46,.75,1],rabbit:[64,57,36,56,23,.45,1]};
const BSTAND={wolf:42,tiger:54,bear:56,boar:42,horse:82,deer:68,sheep:40,rabbit:24};   // 서 있을 때 키(화면 px): 머리 위 막대·이름 자리
const beastOk=k=>VISTA.on&&!!BPT[k]&&pOk('an_'+k);
// 어느 장을 그릴지. 발은 시간이 아니라 옮겨 간 거리로 넘긴다(NPC 걸음 wkOf와 같다): 한 바퀴에 걷기는 몸길이의 0.7배, 달리기는 1.1배쯤 간다
function beastFrame(e,k,L){const g=BPT[k][6],b=e.bob||0;if(e.dead)return 0;
  if(!g){if((e.swing||0)>0)return 7;if(e.wind>0)return 6}
  else if((e.swing||0)>0)return 5;
  if(e.moving){const w=wkOf(e);if(w.slow&&!e.wk)return[1,0,2,0][Math.floor(w.d*52/L*4+b)&3];return 3+Math.floor(w.d*32/L*3+b)%3}
  wkOf(e);if(g&&!e.wk&&!(e.hit>0)&&!(e.aggro)){const t=(time+b*7)%13;if(t>5&&t<10)return 6;if(t>11)return 7}   // 가만히 있을 때 풀을 뜯다가 고개를 든다
  return 0}
const BWH=new Map();   // 맞았을 때 하얗게 번쩍이는 몸 '종|장' (맵이 바뀌면 비운다)
function beastWhite(k,i){const key=k+'|'+i;let c=BWH.get(key);if(c)return c;const[w,h]=BPT[k];c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  g.drawImage(PAINT['an_'+k],i*w,0,w,h,0,0,w,h);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,255,255,.7)';g.fillRect(0,0,w,h);BWH.set(key,c);return c}
hook('regionLoaded',()=>{for(const c of BWH.values())freeCv(c);BWH.clear()});
// drawBeast 안, 발을 (0,0)에 옮긴 뒤 부른다(그림자부터). 그렸으면 화면 키, 아니면 0
function beastPaint(e,side){const d=e.d,k=d.beast;if(!beastOk(k))return 0;const[w,h,ax,ay,L,bs]=BPT[k],s=d.size/bs,i=beastFrame(e,k,L*s),fl=e.hit>0;
  if(!e.dead){ctx.fillStyle='rgba(16,14,20,.3)';ctx.beginPath();ctx.ellipse(0,-1,L*s*.52,L*s*.15,0,0,7);ctx.fill()}
  // 덤빌 때는 앞으로 덮치고, 맞으면 눌린다 (코드 그림과 같은 규칙)
  const sw=e.swing||0,pr=sw>0?1-sw/.24:0,lu=sw>0?Math.sin(pr*Math.PI):0,br=i===0||i>5?Math.sin(time*2+(e.bob||0))*.008:0;
  ctx.scale(side*s*(fl?.94:1),s*(fl?1.05:1+br));ctx.translate(lu*12,0);
  if(fl)ctx.drawImage(beastWhite(k,i),-ax/2,-ay/2,w/2,h/2);else ctx.drawImage(PAINT['an_'+k],i*w,0,w,h,-ax/2,-ay/2,w/2,h/2);
  return BSTAND[k]*s}
// 말 탄 주인공: 몸 위쪽만 말 등에 앉히고(서 있는 다리는 가린다) 안장과 다리 한쪽은 여기서 그린다. 그렸으면 true
const RIDE={back:55,hip:31,x:-5};   // 말 등 높이, 주인공 발에서 엉덩이까지, 안장 자리(말 가운데에서 앞이 +)
function rideDraw(){if(!P.ride||P.ride.d.beast!=='horse'||!beastOk('horse'))return false;const p=toScreen(P.x,P.y),sd=(P.fx-P.fy)>=0?1:-1,mv=P.moving,ak=Math.min(1,heroAgeK()),hip=RIDE.hip*ak;drawMount();
  const x=p.x+RIDE.x*sd,b=mv?Math.sin(wkDist(P.ride)*32/82*Math.PI*2)*1.6:0,y=p.y-RIDE.back+b;
  ctx.save();ctx.translate(x,y);ctx.scale(sd,1);ctx.fillStyle='#5a1f1a';ctx.strokeStyle='#20100c';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-13,-3);ctx.quadraticCurveTo(0,3,14,-4);ctx.lineTo(12,13);ctx.quadraticCurveTo(0,17,-12,13);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle='#c9a24a';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-11,11);ctx.quadraticCurveTo(0,15,11,11);ctx.stroke();ctx.restore();
  ctx.save();ctx.beginPath();ctx.rect(x-90,y-140,180,142);ctx.clip();ctx.translate(x-p.x,y+hip-p.y);P.moving=false;try{drawFighter(P,true)}finally{P.moving=mv}ctx.restore();
  // 이쪽 다리: 허벅지 → 정강이 → 신
  ctx.save();ctx.translate(x,y);ctx.scale(sd*ak,ak);seg([[-1,-1],[8,8]],8.5,'#15171f');seg([[8,8],[4,22]],6.5,'#15171f');seg([[-1,-1],[8,8]],7,'#2d3140');seg([[8,8],[4,22]],5,'#262a38');seg([[4,22],[9,24]],4.5,'#15110e');ctx.restore();return true}
