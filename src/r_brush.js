// ================= 붓 질감 이펙트 (2026-12-22 동훈님 "이펙트는 너가 말한 계획으로") =================
// 붓으로 그린 흰 질감 한 장(assets/paint/brush.webp, 밝기 = 진하기)만 그림이고, 색(심법)·모양·크기·속도는 지금까지처럼 코드가 정한다.
// 그림이 아직 안 열렸거나 ?fx=old·?gfx=old면 예전 선 그림 그대로 (r_fx.js가 brushOk로 갈라 부른다)
const BRUSH={on:!/[?&](fx|gfx)=old/.test(location.search)};
const BRC={arc:[0,0,192,192],arcW:[192,0,192,192],arcL:[384,0,192,192],spear:[0,192,256,64],streak:[256,192,256,64],ring:[0,256,128,128],swirl:[128,256,128,128],burst:[256,256,128,128],flame:[384,256,128,128],cloud:[512,256,128,128],crescent:[256,384,128,128],wind:[0,384,256,64]};
const brushOk=()=>BRUSH.on&&pOk('brush');
// 질감을 색으로 물들인 그림. 밝은 붓 자국은 심지 색(HI), 옅은 자국은 심법 색. 어두운 기운(마기)은 거꾸로 속이 검고 가장자리가 보랏빛
/** @type {Map<string,HTMLCanvasElement>} */
const BRT=new Map();
function brushTex(nm,col){const key=nm+col+HI;let c=BRT.get(key);if(c){BRT.delete(key);BRT.set(key,c);return c}
  const[x,y,w,h]=BRC[nm],A=String(col).split(',').map(Number),B=HI.split(',').map(Number),dk=isDark(col);c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(PAINT.brush,x,y,w,h,0,0,w,h);const im=g.getImageData(0,0,w,h),d=im.data;
  for(let i=0;i<d.length;i+=4){const l=d[i]/255,t=dk?Math.max(0,.75-l):Math.max(0,l*1.6-1.05);d[i]=A[0]+(B[0]-A[0])*t;d[i+1]=A[1]+(B[1]-A[1])*t;d[i+2]=A[2]+(B[2]-A[2])*t;d[i+3]=Math.min(255,l*(dk?330:255))}
  g.putImageData(im,0,0);BRT.set(key,c);if(BRT.size>48)BRT.delete(BRT.keys().next().value);return c}
// 가운데 (x,y)에 너비 w·높이 h로, rot만큼 돌려서. sy = 바닥에 눕힌 눌림
function brushSpr(nm,x,y,w,h,rot,col,al,sy=1){if(al<=0||w<=0)return;const ga=ctx.globalAlpha;ctx.save();ctx.globalAlpha=ga*Math.min(1,al);ctx.translate(x,y);if(sy!==1)ctx.scale(1,sy);if(rot)ctx.rotate(rot);ctx.drawImage(brushTex(nm,col),-w/2,-h/2,w,h);ctx.restore()}
// (x0,y0)→(x1,y1)로 뻗는 줄기. 끝(머리)이 x1
function brushLine(nm,x0,y0,x1,y1,h,col,al){brushSpr(nm,(x0+x1)/2,(y0+y1)/2,Math.hypot(x1-x0,y1-y0),h,Math.atan2(y1-y0,x1-x0),col,al)}
// 휘두르는 반달: 머리가 각도 0, 꼬리가 뒤로 이어지는 고리 조각 그림(arc 얇게·arcW 두껍게·arcL 한 바퀴 가까이)을 타원에 눕혀 머리 각도 ah로 돌려 찍는다. dir = 휘두르는 방향
function brushArc(cx,cy,rx,ry,ah,dir,thick,long,col,al){if(al<=0)return;const ga=ctx.globalAlpha,R=rx/.95;ctx.save();ctx.globalAlpha=ga*Math.min(1,al);ctx.translate(cx,cy);ctx.scale(1,ry/rx);ctx.rotate(ah);if(dir<0)ctx.scale(1,-1);
  ctx.drawImage(brushTex(long?'arcL':thick/rx>.3?'arcW':'arc',col),-R,-R,R*2,R*2);ctx.restore()}
