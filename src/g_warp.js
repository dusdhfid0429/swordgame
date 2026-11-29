// ================= 마기 공간 일그러짐 (동훈님 2026-11-29 "마교 무공의 이펙트를 주변 공간을 일그러트리는 중력 같은 느낌으로") =================
// 마기 심법(천마신교)으로 펼친 무공은 검은 기운은 그대로 두고, 그 자리의 화면이 중력 렌즈처럼 휜다.
// - 빨려 듦: 둘레 풍경이 가운데로 오그라들며 소용돌이친다(가운데일수록 세게). 가운데엔 검은 구멍과 보랏빛 테.
// - 되튐: 다 빨아들이면 잠깐 바깥으로 부풀었다가 제자리로.
// - 세기: 초식은 약하게, 필살기(오의)는 크고 길게, 마기 두목의 초식은 약하게. 마기 투사체는 날아가는 동안 작은 일그러짐을 끌고 간다.
// 2D 화면 그림만 쓴다(셀셰이딩·3D 없음): 화면 조각을 떠서 동심 고리마다 줄이고 돌려 다시 찍는다.
// 휴대폰 부담: 한 화면 WARP.max개(절전 maxSave)·고리 rings개(절전 ringsSave)까지. 수치는 data/warp.json
const WARP=GD.WARP,warps=[],WCV=()=>/** @type {HTMLCanvasElement} */(/** @type {unknown} */(C));let WARP_BUF=null,WARP_BCX=null;
const warpEl=X=>X&&X.art&&!X.bare?(X.foe?X.el:artEl(X.art)):null;
const warpKind=X=>X.ult?'ult':X.foe?(X.lite?null:'foe'):X.qs!=null?'form':null;   // 평타(qs 없음)·졸개는 일그러뜨리지 않는다
function warpAdd(x,y,kind,rt,z,pw){const K=WARP[kind];if(!K)return null;
  const w={x,y,z:z||0,kind,t0:time,dur:K.dur,R:Math.min(K.rmax,Math.max(K.r,(rt||0)*WARP.tile)),s:K.s*(pw==null?1:pw),sw:K.sw,core:K.core};
  warps.push(w);const mx=PWR&&PWR.save?WARP.maxSave:WARP.max;
  while(warps.length>mx){let j=0;for(let i=1;i<warps.length;i++)if(warps[i].s*warps[i].R<warps[j].s*warps[j].R)j=i;warps.splice(j,1)}   // 넘치면 가장 약한 것부터
  return w}
hook('glFx',(o,X)=>{if(warpEl(X)!=='마')return;const k=warpKind(X);if(!k)return;
  const own=X.foe||X;if(own._wp!=null&&time-own._wp<WARP.gap&&!(k==='ult'&&own._wq&&Math.hypot(o.x-own._wq.x,o.y-own._wq.y)>WARP.ultApart))return;own._wp=time;own._wq={x:o.x,y:o.y};   // 필살기는 떨어진 자리마다 따로 휜다
  warpAdd(o.x,o.y,k,o.r||o.s||1,o.z,k==='form'&&X.fs!=null?.55+.45*X.fs:1)});   // 낮은 성의 초식은 덜 휜다 (g_qstar.js fs)
// 세기 곡선: 0→.55 빨려 듦(부드럽게), .55→.75 되튐(바깥으로), .75→1 잦아듦
function warpS(p){if(p<.55){const u=p/.55;return u*u*(3-2*u)}if(p<.75){const u=(p-.55)/.2;return 1-(1+WARP.back)*u}const u=(p-.75)/.25;return -WARP.back*(1-u)*(1-u)}
function warpBuf(n){if(!WARP_BUF||WARP_BUF.width<n){WARP_BUF=document.createElement('canvas');WARP_BUF.width=WARP_BUF.height=n;WARP_BCX=WARP_BUF.getContext('2d')}return WARP_BCX}
// 고리는 바깥부터 안으로 겹쳐 찍고(WARP.blend 반투명), 가운데일수록 여러 배율이 섞여 빨려 드는 흐림이 된다 (고리 경계의 겹쳐 보임도 녹는다)
// 화면 한 점(px, 논리 좌표)에 반경 R, 세기 s(+ 빨려 듦, - 부풂), 소용돌이 a, 검은 구멍 core
function warpAt(sx,sy,R,s,a,core,dk){if(Math.abs(s)<.01||R<4)return;
  const cx=sx*dk,cy=sy*dk,Rd=R*dk,R0=Math.ceil(Rd)+2,n=PWR&&PWR.save?WARP.ringsSave:WARP.rings;
  if(cx<-Rd||cy<-Rd||cx>WCV().width+Rd||cy>WCV().height+Rd)return;
  const b=warpBuf(R0*2);b.clearRect(0,0,R0*2,R0*2);b.drawImage(C,cx-R0,cy-R0,R0*2,R0*2,0,0,R0*2,R0*2);
  for(let i=0;i<n;i++){const r1=Rd*(1-i/n),rm=Math.max(1,r1-Rd/n*.5),q=rm/Rd;
    let kk=s>0?(1-s)+s*q:1-s*(1-q)*.6;kk=Math.max(.25,kk);   // 빨려 듦: 가운데일수록 넓은 풍경을 작게 / 부풂: 가운데를 크게
    const rot=s>0?a*s*(1-q)*(1-q):0;   // 되튐(부풂)에는 돌리지 않는다
    const h=Math.min(R0,Math.ceil(r1/kk)+2);   // 이 고리에 비치는 원본 조각만 (안쪽 고리일수록 작게 찍어 휴대폰 부담을 줄인다)
    ctx.save();ctx.globalAlpha=i?WARP.blend:1;ctx.beginPath();ctx.arc(cx,cy,r1,0,7);ctx.clip();ctx.translate(cx,cy);if(rot)ctx.rotate(rot);ctx.scale(kk,kk);ctx.drawImage(WARP_BUF,R0-h,R0-h,h*2,h*2,-h,-h,h*2,h*2);ctx.restore()}
  const k=Math.max(0,s);if(k>.02&&core>0){const cr=Rd*core*(.5+k),g=ctx.createRadialGradient(cx,cy,0,cx,cy,cr*2.4);
    g.addColorStop(0,`rgba(4,0,8,${.92*k})`);g.addColorStop(.4,`rgba(10,2,18,${.75*k})`);g.addColorStop(1,'rgba(10,2,18,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,cr*2.4,0,7);ctx.fill();
    ctx.strokeStyle=`rgba(120,60,180,${.16*k})`;ctx.lineWidth=Math.max(1,2*dk);ctx.beginPath();ctx.arc(cx,cy,Rd*.96,0,7);ctx.stroke();   // 휘어진 공간의 가장자리 (옅게)
    ctx.strokeStyle=`rgba(150,70,215,${.55*k})`;ctx.lineWidth=Math.max(1,1.6*dk);ctx.beginPath();ctx.arc(cx,cy,cr*1.15,0,7);ctx.stroke()}}   // 사건의 지평선 테 (마기 보랏빛 HI_DARK 계열)
// g_draw.js: 땅·사람·건물을 다 그리고, 빛나는 무공 이펙트를 얹기 전에 부른다 (검은 기운은 휘지 않고 또렷하게 위에 남는다)
function warpDraw(){
  for(let i=warps.length-1;i>=0;i--)if(time-warps[i].t0>=warps[i].dur||time<warps[i].t0)warps.splice(i,1);
  const pj=[];if(WARP.proj)for(const q of projs){if(pj.length>=WARP.projMax)break;if(q.X&&!q.X.bare&&(q.X.qs!=null||q.X.ult)&&warpEl(q.X)==='마')pj.push(q)}
  if(!warps.length&&!pj.length)return;
  const dk=WCV().width/Math.max(1,W),P2=WARP.proj;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  for(const w of warps){const p=toScreen(w.x,w.y),s=w.s*warpS((time-w.t0)/w.dur);warpAt(p.x,p.y-24-w.z,w.R,s,w.sw,w.core,dk)}
  for(const q of pj){const p=toScreen(q.x,q.y);warpAt(p.x,p.y-24-(q.z||0),P2.r*(q.size||1),P2.s,P2.sw,P2.core,dk)}
  ctx.restore()}
hook('regionLoaded',()=>{warps.length=0});
