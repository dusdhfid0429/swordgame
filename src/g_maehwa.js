// ================= 화산파 매화 꽃잎 (동훈님 2026-11-30 "화산파 무공은 분홍색 매화잎이 검의 이동 경로에 맞춰 휘날리는 연출로 바꿔줘") =================
// 화산파 무공(ARTS sect 'hwasan', 화산 문도·잔당인 적의 칼질)의 이펙트는 심법 재질 입자(자하신공 화기의 불길) 대신 분홍 매화 꽃잎이 된다.
// - 검이 지나간 길(반달·찌름·회전·직선)을 따라, 칼끝이 닿는 순서대로 꽃잎이 피어난다 (반달의 앞쪽 끝부터 뒤쪽 끝까지 늦게 난다)
// - 꽃잎은 칼이 나간 쪽(궤적의 접선)으로 튀어 나가다 느려지고, 좌우로 하늘거리며 뒤집히다 천천히 땅에 내려앉아 사라진다
// - 몇 장은 다섯 잎 통꽃. 빛 반달·잔광은 옅게(MH.glow) 깔려 꽃잎이 주인공이 된다. 투사체는 꽃잎 꼬리를 흘린다
// 색은 심법 규칙(g_fxcol.js)과 따로, 꽃잎만은 늘 분홍이다(사용자 지정). 반달 색은 여전히 심법 색.
// 휴대폰 부담: 한 화면 살아 있는 꽃잎 MH.max(절전 maxSave)장까지, 넘으면 새 꽃잎을 줄인다. 수치는 data/maehwa.json. 테스트 t206_maehwa
// 지붕·나무 위 높이는 g_draw tagZ()/atZ()가 그릴 때 처리한다 (fx.z)
const MH=GD.MH;
const mhFoe=e=>!!e&&(e.sect==='hwasan'||e.remn==='hwasan'||!!(ARTS[e.art]&&ARTS[e.art].sect==='hwasan'));
function mhOn(X){if(!X||!X.art||X.bare)return false;if(X.foe)return mhFoe(X.foe);return X.art.sect==='hwasan'}
const MH_SWEEP={arc:1,thrust:1,spin:1,ring2:1,line:1,zap:1,vortex:1};
// 살아 있는 꽃잎 수 (한 장면에 한 번만 센다)
const MHC={t:-1,n:0};
function mhLive(){if(MHC.t===time)return MHC.n;let n=0;for(const f of fx)if(f.t==='mh')n+=f.ps.length;MHC.t=time;return MHC.n=n}
// 꽃잎이 날 자리와 칼이 움직인 방향(접선 tx,ty): 기준점 화면 좌표에서 떨어진 ox,oy, 땅 gy, 늦게 나는 시간 d
function mhEmit(o,n){const out=[],R=Math.random,L=o.max||o.life;
  if(o.t==='arc'){const rx=o.r*55,ry=o.r*32,th=Math.atan2(Math.sin(o.ang)*rx,Math.cos(o.ang)*ry),sp=o.spread,dir=o.flip?-1:1,a0=th-dir*sp/2;
    for(let i=0;i<n;i++){const u=i/Math.max(1,n-1)*.9+R()*.1,a=a0+dir*sp*u,j=.82+R()*.3;   // 고르게 퍼뜨려 궤적이 꽃잎 줄로 읽히게
      out.push({ox:Math.cos(a)*rx*j,oy:-26+Math.sin(a)*ry*j-8*o.r*Math.sin(u*Math.PI),gy:Math.sin(a)*ry*j,d:u*.3*L,tx:-Math.sin(a)*rx*dir,ty:Math.cos(a)*ry*dir})}}
  else if(o.t==='thrust'){const g=thrustGeo(o);for(let i=0;i<n;i++){const u=R(),s=(R()-.5)*10;
    out.push({ox:g.ux*(6+g.L*u)-g.uy*s,oy:-26+g.uy*(6+g.L*u)+g.ux*s*.6,gy:g.uy*g.L*u,d:u*.2*L,tx:g.ux+(R()-.5)*.8,ty:g.uy+(R()-.5)*.8})}}
  else if(o.t==='line'||o.t==='zap'){const a=toScreen(o.x,o.y),b=toScreen(o.ex,o.ey);for(let i=0;i<n;i++){const u=R();
    out.push({ox:(b.x-a.x)*u+(R()-.5)*10,oy:(b.y-a.y)*u-26+(R()-.5)*8,gy:(b.y-a.y)*u,d:u*.25*L,tx:b.x-a.x,ty:b.y-a.y})}}
  else{const ring=MH_SWEEP[o.t];for(const e of elEmit(o,n)){const r=Math.hypot(e.ox,e.oy+20)||1;   // 회전·고리는 둘레를 도는 쪽, 터짐은 바깥쪽
    out.push({...e,tx:ring?-(e.oy+20)/r:e.ox/r||(R()-.5),ty:ring?e.ox/r:(e.oy+20)/r||-1})}}
  return out}
const mhR=([a,b])=>a+(b-a)*Math.random();
function mhPart(e,big){const R=Math.random,l=Math.hypot(e.tx,e.ty)||1,sp=mhR(MH.spd)*(big?1.15:1),bloom=R()<MH.bloom;
  return{ox:e.ox,oy:e.oy,gy:e.gy,d:e.d,vx:e.tx/l*sp+(R()-.5)*30,vy:e.ty/l*sp*.7-(15+R()*35),L:mhR(MH.life),s:mhR(MH.size)*(bloom?1.25:1),
    rot:R()*6.283,spin:(R()-.5)*7,fl:4+R()*6,ph:R()*6.283,sw:.6+R()*.8,col:MH.cols[R()*MH.cols.length|0],bl:bloom?1:0}}
function mhAdd(x,y,z,ps,X){if(!ps.length)return;const L=Math.max(...ps.map(q=>q.d+q.L));
  fx.push({t:'mh',glow:true,dim:1,x,y,z,ps,life:L,max:L,col:'255,168,200',c2:X&&X.art&&X.art.c2})}
function mhCount(base,X){let n=base*(X.ult?MH.n.ult:1)*(X.qs==null&&!X.ult?MH.n.basic:1)*(X.lite?MH.n.lite:1);
  const cap=(PWR&&PWR.save?MH.maxSave:MH.max)-mhLive();return Math.max(0,Math.min(Math.round(n),cap))}
// GL(r_exec.js)이 무공 이펙트 하나를 낼 때: 빛 반달은 옅게, 그 길을 따라 꽃잎을 낸다 (i0 = 이 시전으로 새로 쌓인 fx 시작)
hook('glFx',(o,X,i0)=>{if(!mhOn(X)||o.t==='crackle'||o.t==='parts')return;
  for(let i=i0??fx.length-1;i<fx.length;i++){const f=fx[i];if(f&&f.t!=='mh'&&f.t!=='el')f.dim=(f.dim||1)*MH.glow}
  const sweep=MH_SWEEP[o.t],n=mhCount((sweep?MH.n.sweep:MH.n.burst)+MH.n.tier*(X.t||0),X);if(!n)return;
  MHC.t=-1;mhAdd(o.x,o.y,o.z,mhEmit(o,n).map(e=>mhPart(e,!!X.ult)),X)});
// 투사체 꼬리: 화산 무공으로 날린 검기·암기는 날아가며 꽃잎을 흘린다
hook('tick',dt=>{for(const arr of[projs,eprojs])for(const q of arr){if(!mhOn(q.X))continue;q.mhT=(q.mhT||0)-dt;if(q.mhT>0)continue;q.mhT=MH.trailGap;
  const n=mhCount(MH.n.trail,q.X);if(!n)continue;const ps=[],vx=(q.dvx??q.vx)||0,vy=(q.dvy??q.vy)||0,tx=(vx-vy)*TW/2,ty=(vx+vy)*TH/2;
  for(let i=0;i<n;i++){const p=mhPart({ox:(Math.random()-.5)*8,oy:-24+(Math.random()-.5)*8,gy:0,d:0,tx:-tx,ty:-ty},false);p.vx*=.35;p.vy*=.35;ps.push(p)}
  MHC.t=-1;mhAdd(q.x,q.y,q.z,ps,q.X)}});

// ---- 그리기 (r_fx.js drawGlow2 가 부른다) ----
// 매화 꽃잎 한 장: 둥근 잎에 끝이 살짝 패인 모양. (0,0)이 잎 가운데
function mhPetal(s){ctx.beginPath();ctx.moveTo(0,s*.55);ctx.bezierCurveTo(-s*.95,s*.25,-s*.75,-s*.6,-s*.14,-s*.5);ctx.lineTo(0,-s*.36);ctx.lineTo(s*.14,-s*.5);ctx.bezierCurveTo(s*.75,-s*.6,s*.95,s*.25,0,s*.55);ctx.closePath()}
function drawMh(f){const p=toScreen(f.x,f.y),T=f.max-f.life,mode=ctx.globalCompositeOperation,ga=ctx.globalAlpha,K=MH.drag;
  for(const q of f.ps){const a=T-q.d;if(a<0||a>q.L)continue;const u=a/q.L,fade=(u<.08?u/.08:1)*(u>.7?(1-u)/.3:1);
    const m=(1-Math.exp(-K*a))/K,gr=p.y+q.gy+4;   // 칼 방향으로 튀어 나가다 느려진다 (감속 drag)
    let x=p.x+q.ox+q.vx*m+Math.sin(a*q.sw*3+q.ph)*MH.sway*Math.min(1,a*1.5),y=p.y+q.oy+q.vy*m+MH.fall*a*a*.6+MH.fall*a*.5;const land=y>=gr;if(land)y=gr;
    const flip=land?.35:Math.cos(a*q.fl+q.ph),sy=Math.max(.22,Math.abs(flip)),ro=q.rot+(land?0:a*q.spin);
    if(!land&&q.bl===0&&(q.ph*10|0)%3===0){ctx.globalCompositeOperation='lighter';glowDot(x,y,q.s*2.2,q.col,.16*fade)}   // 꽃잎 몇 장만 은은히 빛난다
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=ga*fade;ctx.save();ctx.translate(x,y);ctx.rotate(ro);ctx.scale(1,sy);
    if(q.bl){for(let k=0;k<5;k++){ctx.save();ctx.rotate(k*1.2566);ctx.translate(0,-q.s*.55);ctx.fillStyle=rgba(k%2?q.col:MH.cols[2],.95);mhPetal(q.s*.62);ctx.fill();ctx.restore()}
      ctx.fillStyle=rgba(MH.core,1);ctx.beginPath();ctx.arc(0,0,q.s*.22,0,7);ctx.fill()}
    else{ctx.fillStyle=rgba(flip<0?MH.back:q.col,.95);mhPetal(q.s);ctx.fill();ctx.strokeStyle=rgba('255,240,245',.45);ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(0,q.s*.45);ctx.lineTo(0,-q.s*.2);ctx.stroke()}
    ctx.restore()}
  ctx.globalCompositeOperation=mode;ctx.globalAlpha=ga}
