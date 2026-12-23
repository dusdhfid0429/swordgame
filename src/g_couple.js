// v295 부부 교감 (동훈님 2026-11-30 "혼인을 했지만 부부 느낌이 안나 부부의 요건은 스킨십인데?")
// 배우자가 개봉에서 살아 움직인다: 집(없으면 객잔 앞)에서 기다리다 오래 떠났다 돌아오면 달려와 안기고,
// 손잡고 걷기·안아 주기·머리 쓰다듬기·나란히 앉아 기대기·볼에 입맞춤·상처 싸매기·함께 밤 보내기(화면 전환과 한 줄 암시)를 한다.
// 정(P.spouse.bond 0~100)이 쌓이면 활력 배율·자식 운이 오르고, 천생연분이면 한 해에 한 번 쓰러질 때 버틴다. 한 해 넘게 안 보면 정이 식는다.
// 수치·대사: data/couple.json (COUPLE). 표현은 다정한 일상 스킨십까지 (토스 등급 분류)
const CPD=GD.COUPLE;
let CP=null,CP_GREET=0,CP_TRAIL=[];const CPFX=[];
const cpYr=()=>Math.floor(P.age);
function cpS(){const s=P.spouse;if(s.bond==null)s.bond=CPD.bond0old;s.cd=s.cd||{};return s}
function cpTier(b){let t=CPD.tiers[0][1];for(const[v,n]of CPD.tiers)if(b>=v)t=n;return t}
function cpFam(){return P&&P.spouse?1+CPD.vit[0]+cpS().bond/100*CPD.vit[1]:1}
function cpChild(){const s=cpS(),c=CPD.child;return Math.min(c[3],c[0]+s.bond*c[1]+(s.nightY===cpYr()?c[2]:0))}
const cpLine=(k,o={})=>pick(CPD.line[k]).replace(/\{s\}/g,P.spouse.name).replace(/\{d\}/g,o.d||'');
// v296 내 집 안 (g_home.js): 주인공이 집 안에 있으면 배우자도 집 안에서 기다린다
// 장원을 사면 배우자는 장원으로 거처를 옮긴다 (동훈님 2026-11-30 "장원을 사면 아내는 장원으로 이동하게 되는걸로 하자"). 폐허 옛터는 고친 뒤에.
// 그 뒤로 배우자는 장원 맵 본채 앞에 있고 개봉 집에는 없다(집·창고는 그대로 쓴다)
const cpEst=()=>{const e=typeof estOf==='function'&&estOf();return e&&(!e.ruin||e.fixed)?estId(e.town):null};
const cpHere=id=>{const e=cpEst();return e?id===e||id===estHomeId():id==='gaebong'||id===HOME_ID};   // 장원이면 마당과 본채 안(부부 거처)
function cpEstSpot(){const S=estSize(),b=S&&S.builds.find(q=>q.k==='main');if(!b)return{x:20.5,y:20};const q={x:b.x+1.3,y:b.y+b.h+.9};return walkAt(q.x,q.y)?q:{x:b.x+b.w/2-1,y:b.y+b.h+1.4}}
let CP_KEEP=false;
function cpHome(){if(cpEst()&&REG===cpEst())return cpEstSpot();if(cpEst()&&estHomeIn())return{x:ESTATE.home.spouse[0],y:ESTATE.home.spouse[1]};if(REG===HOME_ID)return{x:HOME.spouse[0],y:HOME.spouse[1]};if(G.house&&G.house.built)return spousePos();const[x,y]=CPD.inn;return{x,y}}
const cpOn=()=>!!(P&&P.spouse&&cpHere(REG)&&P.hp>0);
function cpEnsure(){if(!cpOn()){CP=null;return null}if(!CP){const h=cpHome();CP={x:h.x,y:h.y,fx:0,fy:1,mode:'home',idle:0,t:0}}return CP}
function cpGain(k){const s=cpS(),a=CPD.acts[k],y=cpYr();s.seen=y;if(s.cd[k]===y)return 0;s.cd[k]=y;const v=Math.min(a.bond,100-s.bond);s.bond+=v;return v}
const cpHurt=()=>P.hp<P.maxHp*.6||P.poison>0||P.tdok>0;
function cpHeart(x,y,n=1,k='h'){for(let i=0;i<n;i++)CPFX.push({x:x+(Math.random()-.5)*.5,y:y+(Math.random()-.5)*.3,t:0,life:1.4+Math.random()*.6,k,dx:(Math.random()-.5)*14,s:.7+Math.random()*.6})}
// 바라보기
function cpFace(o,t){const dx=t.x-o.x,dy=t.y-o.y,l=Math.hypot(dx,dy)||1;o.fx=dx/l;o.fy=dy/l}
// 화면에서 주인공 오른쪽(같은 깊이에서 조금 앞)에 선다: 월드 (+a,-a)가 화면 오른쪽
function cpBeside(a,front=.06){return{x:P.x+a+front/2,y:P.y-a+front/2}}
function cpFreeAt(q){return walkAt(q.x,q.y)}
function cpScene(k){const c=cpEnsure();if(!c)return false;const a=CPD.acts[k];
  if(k==='walk'){c.mode='walk';CP_TRAIL=[{x:P.x,y:P.y}];const v=cpGain('walk');log(`${P.spouse.name}의 손을 잡았다. ${cpLine('walk')}${v?` (정 +${v})`:''}`,'sys');cpHeart(P.x,P.y,2);return true}
  let q=cpBeside(k==='pat'?.32:k==='sit'?.44:k==='tend'?.46:.3,k==='sit'?0:.08);if(!cpFreeAt(q))q=cpBeside(.2,.02);
  c.x=q.x;c.y=q.y;c.mode='scene';c.sc={k,t:0,dur:a.dur};c.moving=false;cpFace(c,P);P.fx=.7071;P.fy=-.7071;P.path=null;P.target=null;P.medit=false;
  P.cpSit=k==='sit'||k==='tend'?1:0;
  const v=cpGain(k);if(k!=='night')log(`${P.spouse.name}: ${cpLine(k)}${v?` (정 +${v})`:''}`,'sys');
  if(k==='night'){cpS().nightY=cpYr();cpNight(v)}return true}
function cpEnd(done){const c=CP;if(!c||!c.sc)return;const k=c.sc.k;c.sc=null;P.cpSit=0;
  if(done&&k==='sit'){P.hp=P.maxHp;P.qi=P.maxQi;addText(P.x,P.y,'기운이 찼다','#e98fb0')}
  if(done&&k==='tend'){P.hp=P.maxHp;P.poison=0;P.tdok=0;addText(P.x,P.y,'상처를 싸맸다','#9fe0a8')}
  c.mode=c.after||'home';c.after=null;if(c.mode==='walk')CP_TRAIL=[{x:P.x,y:P.y}];if(c.mode==='home'){const h=cpHome();c.gx=h.x;c.gy=h.y}}
// 함께 밤 보내기: 화면을 어둡게 하고 한 줄 암시만 (선정적 묘사 없음)
function cpNight(v){let d=$('cpnight');if(!d){d=document.createElement('div');d.id='cpnight';document.body.append(d)}
  d.innerHTML=`<div><span class="cpl"></span><p>${esc(cpLine('night'))}</p></div>`;d.className='on';paused=true;
  setTimeout(()=>{d.className='on morn';const mo=josa(cpLine('morn'));d.querySelector('p').textContent=mo;
    P.hp=P.maxHp;P.qi=P.maxQi;P.poison=0;P.tdok=0;if(typeof nsRest==='function')nsRest();
    log(`${mo}${v?` (정 +${v})`:''}`,'sys');saveGame()},CPD.acts.night.dur*600);
  setTimeout(()=>{d.className='';if(playing&&!panel)paused=false;cpEnd(true);if(CP){CP.mode='home';cpHeart(P.x,P.y,3)}},CPD.acts.night.dur*1000)}
// ---- 움직임 ----
function cpStep(c,tx,ty,spd,dt){const dx=tx-c.x,dy=ty-c.y,l=Math.hypot(dx,dy);if(l<.04){c.moving=false;return l}
  const m=Math.min(l,spd*dt),nx=c.x+dx/l*m,ny=c.y+dy/l*m;if(walkAt(nx,ny)||!walkAt(c.x,c.y)){c.x=nx;c.y=ny}else if(walkAt(nx,c.y))c.x=nx;else if(walkAt(c.x,ny))c.y=ny;
  c.fx=dx/l;c.fy=dy/l;c.moving=m>.002;return l}
hook('tick',dt=>{if(!playing)return;for(let i=CPFX.length-1;i>=0;i--){CPFX[i].t+=dt;if(CPFX[i].t>CPFX[i].life)CPFX.splice(i,1)}
  const c=cpEnsure();if(!c)return;c.t+=dt;
  if(CP_GREET>0){CP_GREET-=dt;if(CP_GREET<=0)cpGreetStart()}
  const foe=mobs.some(m=>m.hp>0&&m.aggro&&dist(m,P)<6);
  if(foe&&(c.mode==='walk'||c.mode==='greet'||c.sc)){if(c.sc)cpEnd(false);c.mode='home';log(cpLine('danger'),'info')}
  if(c.sc){c.sc.t+=dt;const k=c.sc.k;
    if(P.moving&&k!=='night'){cpEnd(false);return}
    if(k!=='night'&&Math.random()<dt*(k==='hug'||k==='kiss'?3.2:1.4))cpHeart((c.x+P.x)/2,(c.y+P.y)/2,1,k==='tend'?'g':'h');
    if(k==='tend'&&P.hp<P.maxHp)P.hp=Math.min(P.maxHp,P.hp+P.maxHp*dt/c.sc.dur);
    if(c.sc.t>=c.sc.dur&&k!=='night')cpEnd(true);return}
  if(c.mode==='greet'){const l=cpStep(c,P.x,P.y,4.6,dt);c.gt=(c.gt||0)+dt;if(l<.7){const hurt=cpHurt();log(cpLine(hurt?'greetHurt':'greet'),'sys');c.after='walk';cpScene('hug');if(hurt){c.after=null;c.next='tend'}}else if(c.gt>7){c.mode='walk';CP_TRAIL=[{x:P.x,y:P.y}]}return}
  if(c.mode==='walk'){const last=CP_TRAIL[CP_TRAIL.length-1];if(!last||Math.hypot(P.x-last.x,P.y-last.y)>.12){CP_TRAIL.push({x:P.x,y:P.y});if(CP_TRAIL.length>60)CP_TRAIL.shift()}
    // 발자취를 따라 walkGap만큼 뒤, 걷는 방향의 옆(손 잡는 쪽)으로
    let acc=0,tg=CP_TRAIL[0];for(let i=CP_TRAIL.length-1;i>0;i--){acc+=Math.hypot(CP_TRAIL[i].x-CP_TRAIL[i-1].x,CP_TRAIL[i].y-CP_TRAIL[i-1].y);if(acc>=CPD.walkGap){tg=CP_TRAIL[i-1];break}}
    let tx=tg.x,ty=tg.y;const sl=Math.hypot(P.fy,-P.fx)||1,ox=-P.fy/sl*CPD.side,oy=P.fx/sl*CPD.side;
    if(walkAt(tx+ox,ty+oy)){tx+=ox;ty+=oy}
    if(dist(c,P)>4){c.x=tx;c.y=ty}
    const l=cpStep(c,tx,ty,Math.max(1.8,moveSpd()*1.2),dt);
    if(!P.moving&&l<.1){c.moving=false;c.fx=P.fx;c.fy=P.fy;c.idle+=dt}else c.idle=0;
    if(c.idle>CPD.leanIdle&&Math.random()<dt*.5)cpHeart(c.x,c.y,1);return}
  // 집에서 기다린다: 가까이 오면 바라본다
  const h=cpHome();if(c.gx==null){c.gx=h.x;c.gy=h.y}cpStep(c,c.gx,c.gy,2.2,dt);if(!c.moving&&dist(c,P)<4)cpFace(c,P);
  if(c.next&&!c.sc){const k=c.next;c.next=null;cpScene(k)}});
// 개봉을 떠나면 배웅, 오래 떠났다 돌아오면 달려와 안긴다
hook('leaveRegion',o=>{if(!P||!P.spouse||!cpHere(o.from))return;
  if(cpHere(o.to)){if(CP&&CP.sc)cpEnd(false);CP_KEEP=!!(CP&&CP.mode==='walk');CP=null;P.cpSit=0;return}   // 집 앞문을 드나들 때는 배웅 없이, 손잡고 있었으면 같이 들어간다
  if(CP&&(CP.mode==='walk'||CP.sc)){log(cpLine('bye'),'sys');if(CP.sc)cpEnd(false)}P.spouse.out=P.age;CP=null;P.cpSit=0});
hook('enteredRegion',id=>{if(!cpHere(id)||!P||!P.spouse)return;CP=null;if(CP_KEEP){CP_KEEP=false;const c=cpEnsure();if(c){c.x=P.x+.3;c.y=P.y+.3;c.mode='walk';CP_TRAIL=[{x:P.x,y:P.y}]}}const s=P.spouse;if(s.out!=null&&P.age-s.out>=CPD.greetYr)CP_GREET=.5;s.out=null});
function cpGreetStart(){const c=cpEnsure();if(!c)return;
  let best=null;for(let i=0;i<8&&!best;i++){const a=i*Math.PI/4+Math.atan2(P.fy,P.fx);for(const r of[3,2,1.2]){const q={x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r};let ok=true;for(let u=.2;u<=1;u+=.2)if(!walkAt(P.x+(q.x-P.x)*u,P.y+(q.y-P.y)*u)){ok=false;break}if(ok){best=q;break}}}
  if(!best)best={x:P.x+.3,y:P.y};c.x=best.x;c.y=best.y;c.mode='greet';c.gt=0;cpHeart(c.x,c.y,1)}
// 새해: 한 해 넘게 얼굴을 안 보면 정이 식는다
hook('newYear',()=>{if(!P||!P.spouse)return;const s=cpS(),y=cpYr();if(s.seen==null){s.seen=y;return}if(s.seen<y-1&&s.bond>0){const d=Math.min(CPD.decay,s.bond);s.bond-=d;s.seen=y-1;log(josa(cpLine('miss',{d})),'info')}});
// 천생연분: 한 해에 한 번 쓰러질 때 버틴다
hook('lethal',()=>{if(!P||!P.spouse||P.hp>0||G.duel)return;const s=cpS();if(s.bond<CPD.saveBond||s.saveY===cpYr())return;
  s.saveY=cpYr();P.hp=Math.max(1,Math.round(P.maxHp*CPD.saveHp));P.inv=Math.max(P.inv||0,1);log(josa(cpLine('save')),'xp');showBanner('천생연분',P.spouse.name);cpHeart(P.x,P.y,4)});
// ---- 창 ----
function cpOpen(){if(!P||!P.spouse)return;openPanel('npc',{id:'couple',n:P.spouse.name})}
function cpCard(){const s=cpS(),t=cpTier(s.bond),y=cpYr(),home=G.house&&G.house.built||!!cpEst();
  const opts=Object.entries(CPD.acts).map(([k,a])=>{let why='';if(s.bond<a.min)why=`정 ${a.min} 이상`;else if(k==='night'&&!home)why='집이나 장원이 있어야 한다';else if(k==='tend'&&!cpHurt())why='다친 데가 없다';else if(k==='walk'&&CP&&CP.mode==='walk')why='손을 잡고 있다';
    const g=s.cd[k]===y?'올해 정은 쌓였다':`정 +${a.bond}`;
    return `<button type="button" class="opt"${why?' disabled':''} data-act="cpdo:${k}"><b>${a.n}</b><span>${esc(a.d)}</span><span class="dim">${why||g}</span></button>`}).join('');
  return `<div class="card"><p class="note">${esc(pick(CPD.say[t]))}</p>
    <p>${chip(`금슬 <b>${t}</b> · 정 ${s.bond}/100`,'gold')} ${chip(`활력 +${Math.round((cpFam()-1)*100)}%`)} ${chip(`자식 운 ${Math.round(cpChild()*100)}%`)}</p>
    <div class="cpbar"><i style="width:${s.bond}%"></i></div>
    ${fold('cp',`스킨십마다 해마다 한 번 정이 쌓인다`,`<p class="note">정이 오르면 활력 배율(최대 +15%)과 해마다 자식이 생길 운이 오른다. 함께 밤을 보낸 해에는 자식 운이 더 오른다. 정이 ${CPD.saveBond} 이상(천생연분)이면 한 해에 한 번 쓰러질 때 배우자 얼굴을 떠올리며 버틴다. 한 해 넘게 얼굴을 보지 않으면 정이 식는다. 오래 떠났다가 ${cpEst()?'장원':'개봉'}에 돌아오면 배우자가 달려 나온다.</p>`)}
    </div><div class="choice">${opts}</div>${CP&&CP.mode==='walk'?`<div class="row2"><span class="note">함께 걷는 중</span>${B('cpdo:home','손 놓기 · 집으로 보내기')}</div>`:''}`}
hook('npcDlg',c=>{if(c.html!=null)return;if(c.n.id==='couple')c.html=cpCard()});
hook('sectAct',c=>{if(c.a!=='cpdo')return;c.done=true;c.r=false;const k=c.x;
  if(k==='home'){if(CP){CP.mode='home';CP.gx=null}closePanels();log(josa(`${P.spouse.name}이(가) 집으로 돌아갔다.`),'sys');return}
  closePanels();cpScene(k)});
// ---- 그리기 ----
function cpEnt(c){return{npc:1,wk:c,n:P.spouse.name,x:c.x,y:c.y,d:{pal:P.sex==='f'?'spouseM':'spouse'},fx:c.fx,fy:c.fy,moving:c.moving,hp:1,maxHp:1,bob:3,swing:0,wind:0,stun:0,hit:0,sp:1.15,rec:0}}
function cpRot(c,r,dy=0){const p=toScreen(c.x,c.y);ctx.translate(p.x,p.y+dy);ctx.rotate(r);ctx.translate(-p.x,-p.y)}
// 스킨십 장면 동안 카메라를 당겨 두 사람을 크게 (v233 수련 창 줌처럼, g_read.js)
const cpZoomK=()=>CP&&CP.sc&&CP.sc.k!=='night'&&cpHere(REG)?CPD.zoom:0;
// 손잡고 걸을 때는 배우자 걸음에 맞춰 천천히
const cpSpdMul=()=>CP&&CP.mode==='walk'&&cpHere(REG)?CPD.walkSpd:1;
const cpHeroK=()=>typeof heroAgeK==='function'?heroAgeK():1;
// 팔 한 자락: 소매(배우자 옷 색) + 손
function cpArm(a,b,col,skin){ctx.lineCap='round';ctx.strokeStyle=col;ctx.lineWidth=5.5;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+4,b[0],b[1]);ctx.stroke();ctx.fillStyle=skin;ctx.beginPath();ctx.arc(b[0],b[1],2.3,0,7);ctx.fill()}
function cpDraw(c){const pal=PAL.spouse,sc=c.sc,k=sc&&sc.k,u=sc?Math.min(1,sc.t/.35):0,p=toScreen(c.x,c.y),hp=toScreen(P.x,P.y),hk=cpHeroK();
  ctx.save();
  if(k==='hug'){cpRot(c,-.16*u)}
  else if(k==='kiss'){cpRot(c,-.22*u,-3*u)}
  else if(k==='pat'){cpRot(c,-.08*u)}
  else if(k==='sit'||k==='tend'){// 앉은 자세: 몸을 내려 다리를 땅 밑에 감추고 치마폭을 깐다
    ctx.save();ctx.fillStyle=pal.robeB;ctx.beginPath();ctx.ellipse(p.x+(k==='tend'?-2:2),p.y-2,13,5,0,0,7);ctx.fill();ctx.restore();
    ctx.beginPath();ctx.rect(p.x-60,p.y-120,120,118);ctx.clip();cpRot(c,k==='sit'?-.34*u:-.12*u,17)}
  else if(c.mode==='walk'&&c.idle>CPD.leanIdle){cpRot(c,-.14*Math.min(1,(c.idle-CPD.leanIdle)/.5))}
  drawFighter(cpEnt(c),false);ctx.restore();
  const sk=pal.skin[0];
  // 안기: 내 쪽 팔이 주인공 허리를 감싼다
  if(k==='hug'&&u>.5){const y=hp.y-34*hk;cpArm([p.x-4,p.y-44],[hp.x-7*hk,y],pal.robe[1],sk)}
  // 머리 쓰다듬기: 주인공 손이 배우자 머리 위를 오간다
  if(k==='pat'){const w=Math.sin(sc.t*7)*3,hx=hp.x+6*hk,hy=hp.y-46*hk;cpArm([hx,hy],[p.x-1+w,p.y-62],'#3d4352',PAL.hero.skin?PAL.hero.skin[0]:sk)}
  // 상처 싸매기: 흰 천을 감는 손
  if(k==='tend'){const w=Math.sin(sc.t*5)*2;cpArm([p.x-3,p.y-30],[hp.x+4*hk+w,hp.y-24*hk],pal.robe[1],sk);ctx.strokeStyle='rgba(250,250,240,.9)';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(hp.x+2*hk,hp.y-24*hk,4+w*.5,0,Math.PI*1.4);ctx.stroke()}
  // 손잡고 걷기: 가까이 붙어 있으면 두 손이 맞잡혀 있다
  if(c.mode==='walk'&&!sc&&dist(c,P)<1.25){const a=[hp.x+(p.x>hp.x?7:-7)*hk,hp.y-27*hk],b=[p.x+(p.x>hp.x?-6:6),p.y-27],m=[(a[0]+b[0])/2,(a[1]+b[1])/2+3];
    ctx.lineCap='round';ctx.strokeStyle=sk;ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.quadraticCurveTo(m[0],m[1]+2,b[0],b[1]);ctx.stroke();ctx.fillStyle=sk;ctx.beginPath();ctx.arc(m[0],m[1]+1,2.6,0,7);ctx.fill()}}
function cpHeartDraw(f){const p=toScreen(f.x,f.y),a=f.t/f.life,x=p.x+f.dx*a,y=p.y-58-a*40,s=8*f.s*(a<.15?a/.15:1);
  ctx.save();ctx.globalAlpha=Math.max(0,1-a)*.95;ctx.translate(x,y);ctx.scale(s/6,s/6);
  if(f.k==='g'){ctx.fillStyle='#bff0c4';ctx.beginPath();ctx.arc(0,0,2.4,0,7);ctx.fill();ctx.fillStyle='rgba(160,240,170,.35)';ctx.beginPath();ctx.arc(0,0,5,0,7);ctx.fill()}
  else{ctx.fillStyle='#ff7aa6';ctx.strokeStyle='rgba(120,20,50,.6)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,4);ctx.bezierCurveTo(-7,-1,-4,-7,0,-3);ctx.bezierCurveTo(4,-7,7,-1,0,4);ctx.fill();ctx.stroke()}
  ctx.restore()}
hook('drawList',list=>{if(!playing||!P)return;const c=cpEnsure();
  if(c){const d=c.sc?P.x+P.y+.05:c.x+c.y;list.push({L:LY.ENT,x:c.x,y:c.y,d,f:()=>cpDraw(c)})}
  if(CPFX.length)list.push({L:LY.TOP,d:99970,f:()=>{for(const f of CPFX)cpHeartDraw(f)}})});
// 거처를 옮길 때 한 번 알린다 (장원을 사거나 옛터를 고친 순간, 또는 장원이 있는 저장을 불러온 뒤 처음)
hook('tick',()=>{if(!P||!P.spouse||P.spouse.est||!cpEst())return;P.spouse.est=1;CP=null;const t=estTownName(estOf().town);
  log(josa(`${P.spouse.name}이(가) ${t} 장원 본채로 거처를 옮겼다. 이제 장원에서 기다리고, 본채 안 침상·궤짝 곁에서 쉬거나 창고를 쓸 수 있다.`),'xp');showBanner('거처를 옮기다',`${P.spouse.name} · ${t} 장원`)});
