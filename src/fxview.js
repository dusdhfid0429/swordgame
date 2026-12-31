// ================= 이펙트 뷰어 (dist/fxview.html 에만 들어간다) =================
// 사용자 요청(2026-10-21): "현재 게임에 있는 이펙트 연출들을 볼 수 있는 뷰어 툴"
// 게임 코드를 그대로 싣고, 연무장에 목인장을 세워 둔 채 게임의 이펙트 함수(exec·GL·fx·brkFx 등)를 직접 부른다.
// 그래서 r_fx.js 나 데이터가 바뀌면 python3 build.py 한 번으로 뷰어도 같이 바뀐다.
// 아직 없는 함수(다른 브랜치의 경지 돌파 연출 등)는 typeof 로 보고 있을 때만 단추를 낸다.
TCX.auto=0;   // v314: 뷰어에서는 경지 카드 연출이 저절로 떠서 화면을 가리지 않게
(()=>{
const V={el:'',shake:true,zoom:innerWidth<760?1:1.5,speed:1,loop:false,last:null,timer:null,night:false,tier:0,qs:12,cls:'검',art:null,col:'140,205,255',realm:0,sect:'',dum:6,ammo:''};
const HOME={x:15.5,y:17.5},DUMMY=[[15.5,14.6],[13.4,15.6],[17.6,15.6],[12.6,17.8],[18.4,17.8],[15.5,20.2]];
const PNAME={melee:'근접',multi:'연타',arc:'부채꼴',circle:'회전',line:'직선',proj:'투사체',drop:'낙하',rain:'비',pull:'끌어당김',chain:'연쇄',blink:'순보',blinkMulti:'연속 순보',dash:'돌진'};
const TIERN=['입문','소성','대성','극성'],TIERP=[0,25,60,100];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
saveGame=()=>{};   // 뷰어는 기록하지 않는다
spawnTick=()=>{};  // 목인장 말고는 아무도 나오지 않는다

// 연무장: 돌 마당 한가운데를 비워 둔 빈 지역 (사람·출입구 없음)
stageRegion({id:'fxv_arena',name:'연무장',s:{id:'fxv',n:'연무장'},th:'manor',w:30,h:30,seed:7,yard:[7,8,24,25],zone:()=>'연무장'});
hook('regionGen',id=>{if(id!=='fxv_arena')return;for(let y=0;y<NH;y++)for(let x=0;x<N;x++)if(Math.hypot(x+.5-HOME.x,y+.5-HOME.y)<8){objs[y][x]=null;map[y][x].g=4}
  builds=builds.filter(b=>Math.hypot(b.x+b.w/2-HOME.x,b.y+b.h/2-HOME.y)>9);lamps=lamps.filter(l=>Math.hypot(l.x-HOME.x,l.y-HOME.y)>6)});
// ---- 시작: 무관 없이 정파 검객으로 태어나 연무장에 선다 ----
function boot(){
  warmTechnique();
  G=G0();showCreate();CR.side='정';CR.opts=rollGG('정');CR.gg=CR.opts[0];CR.cls='검';CR.name='시연';beginLife();
  closePanels();enterRegion('fxv_arena',HOME.x,HOME.y);arena();
  P.mode='manual';P.inv=1e9;P.qi=P.maxQi;   // 내공은 0.2초마다 다시 채운다 (최대 내공을 부풀리면 초식 피해가 부푼다, v178)
  setInterval(()=>{if(!P)return;P.hp=P.maxHp;P.qi=P.maxQi;P.inv=1e9;P.mode='manual';P.target=null;P.fcd=P.fcd.map(()=>0);P.gcd=0;P.bcd=0;P.ucd=0},200);
  render();resize();
}
function arena(){
  const D=DUMMY.slice(0,V.dum);   // 목인장 수: 암기 조준이 적 수에 따라 바뀌는 것을 본다 (r_exec.js amgiAim)
  mobs=mobs.filter(m=>m.acadDummy&&D.some(([x,y])=>m.home.x===x&&m.home.y===y));
  for(const[x,y]of D){if(mobs.some(m=>m.home.x===x&&m.home.y===y))continue;
    const e=mkMob('목인장',x,y,{hp:99999,atk:0,def:0,hm:0,sp:0,pal:'villager',o:{acadDummy:1,fixed:'dummy'}});e.hp=e.maxHp=99999;e.atk=0;mobs.push(e)}
  allies=[];place();
}
function place(){P.x=HOME.x;P.y=HOME.y;P.z=0;P.leap=null;P.perch=null;P.path=null;P.goal=null;P.medit=false;P.qiTraining=false;face(DUMMY[0][0],DUMMY[0][1]);
  P.target=null;V.tg=mobs.find(m=>m.home.x===DUMMY[0][0]&&m.home.y===DUMMY[0][1])||null;const t=iso(HOME.x,HOME.y-1.2);cam.x=t.x;cam.y=t.y}
const tgt=()=>{if(!mobs.includes(V.tg))place();return V.tg};

// ---- 흐름: 속도, 시간 멈춤(나이·달력·낮밤), 다시 보기 ----
const upd0=update;
// 카메라는 연무장 한가운데에 고정한다 (사용자 2026-10-21: 재생마다 카메라가 따라가 눈이 아프다). 흔들림도 끌 수 있다
update=dt=>{const cal=G.cal,age=P&&P.age;upd0(dt*V.speed);G.cal=cal;if(P)P.age=age;tod=V.night?.92:.42;const ct=iso(HOME.x,HOME.y-1.2);cam.x=ct.x;cam.y=ct.y;if(!V.shake)shake=0;
  if(P&&!P.leap&&Math.hypot(P.x-HOME.x,P.y-HOME.y)>4)place()};
function play(fn,label,ctx){V.last={fn,label,ctx};clearTimeout(V.timer);try{fn()}catch(e){console.error(e);note('오류: '+e.message)}
  note(label);if(V.loop)V.timer=setTimeout(()=>{if(V.last&&V.last.fn===fn)play(fn,label,ctx)},2600/V.speed)}
function note(t){const el=$('fxvnow');if(el)el.textContent='▶ '+t}

// ---- 확대: 게임의 resize 뒤에 배율을 곱한다 ----
const rs0=resize;resize=()=>{rs0();const r=C.getBoundingClientRect();S*=V.zoom;W=r.width/S;H=r.height/S;S_BASE=S};addEventListener('resize',()=>resize());

// ---- 속성: 심법 속성을 골라 무공의 재질(불·물·번개…)을 바꿔 본다 ----
const artEl0=artEl;artEl=a=>V.el||artEl0(a);
const elSel=()=>typeof EL_FX==='undefined'?'':`<h3>속성 (심법)</h3><select data-a="el"><option value="">심법 그대로 (${esc(artEl0({}))})</option>${Object.entries(EL_FX).map(([k,e])=>`<option value="${esc(k)}"${k===V.el?' selected':''}>${esc(k)} · ${esc(e.n)}</option>`).join('')}</select>${V.el&&EL_FX[V.el]?`<p class="dim">${esc(EL_FX[V.el].d)}</p>`:''}`;

// ---- 색 (v215): 무공 특성은 없앴다. 주색·보조색 모두 운용 중인 심법(문파 심법이면 문파 색)의 것 (g_fxcol.js) ----
const trSel=a=>{const sm=typeof simCur==='function'?simCur():null;
  return `<h3>색 · 심법이 정한다</h3><p class="dim"><span class="sw" style="background:rgb(${a.c})"></span>주색 ${esc(a.c)} &nbsp;<span class="sw" style="background:rgb(${a.c2})"></span>보조색 ${esc(a.c2)}${sm?` &nbsp;· ${esc(sm.n)} (${esc(sm.sc||'')}·${esc(artEl(a)||'')})`:''}</p><p class="dim">색은 아래 '문파' 칸, 재질은 '속성' 칸으로 바꿔 본다.</p>`};

// ---- 무공 초식 ----
function setWeapon(cls){const w=P.eq.weapon;if(cls==='권'){P.eq.weapon=null;return}
  if(!w||w.cls!==cls)P.eq.weapon=mkWeapon(cls,1,0)}
// 요대 암기 (g_amgi.js): 고른 암기를 요대에 등록하고 넉넉히 채운다. '' 초식 본래 모양(암기 없이도 던짐). v192: 요대는 무기 칸의 암기 병기. 단검술·절편술은 병기 '단'·'편'으로 따로 본다
function setAmmo(){P.beltGift=1;P.dagGift=1;const b=P.eq.weapon&&P.eq.weapon.cls==='암'?P.eq.weapon:null;AMGI_FREE=!V.ammo||!b;if(!b)return;b.reg=V.ammo?[V.ammo]:[];b.regInit=1;b.am=V.ammo||null;if(V.ammo)P.mats[V.ammo]=99}
function useArtFx(id,i){const a=ARTS[id];setWeapon(a.cls);setAmmo();P.arts=P.arts||{};if(!P.arts[id])P.arts[id]={p:TIERP[V.tier],f:a.forms.map(()=>1)};
  P.cur=id;P.arts[id].p=TIERP[V.tier];place();const e=tgt(),X=mkX(id,1);X.t=V.tier;
  // v232 게임과 같이: 발동 연출(심법 속성 기운)이 끝난 뒤 무공이 나간다 (g_ult.js)
  if(i==='ult'){P.ultCast=null;for(const k in calloutAt)delete calloutAt[k];showBanner(a.ult.n,`${a.n} 필살기`);P.target=e;if(!ultCastStart(a,1,e,V.el||null))ultFire(a,1,e);return}
  const f=a.forms[i];P.qs=V.qs;qsX(X,f,V.qs);heroAtk(HKIND[f.p],f);beginForm(a,i,f,X);texts.push({x:P.x,y:P.y,t:f.n+(V.qs<QS.n?` · ${V.qs}성`:''),c:`rgb(${a.ct||'255,240,200'})`,life:.9,call:1});exec(f,e,X)}
function playAll(id){const a=ARTS[id],steps=[...a.forms.map((_,i)=>i),'ult'];let k=0;clearTimeout(V.timer);
  const go=()=>{if(k>=steps.length)return;const i=steps[k++];useArtFx(id,i);note(`${a.n} · ${i==='ult'?a.ult.n+' (필살기)':a.forms[i].n}`);V.timer=setTimeout(go,(i==='ult'?2200+ULTC.cast*1000:1300)/V.speed)};go()}

// ---- 기본 이펙트 (r_fx.js 의 그림 함수 하나하나) ----
const at=k=>{const e=tgt();return k==='p'?{x:P.x,y:P.y}:{x:e.x,y:e.y}};
const PRIM=[
  ['기운 반달 (arc)',()=>{face(tgt().x,tgt().y);fArc({t:V.tier,art:{elc:0}},1.4,1.8,V.col,4,.3)}],
  ['회전 베기 (spin)',()=>GL({t:'spin',x:P.x,y:P.y,r:1.8,col:V.col,w:5,life:.4},{t:V.tier,art:{}})],
  ['충격파 고리 (ring2)',()=>GL({t:'ring2',...at(),r:1.6,col:V.col,w:4,life:.45},{t:V.tier,art:{}})],
  ['번개 고리 (ring2 · 뇌)',()=>GL({t:'ring2',...at(),r:1.6,col:V.col,w:4,life:.5},{t:V.tier,art:{elc:1}})],
  ['직선 기운 (line)',()=>{const e=tgt();GL({t:'line',x:P.x,y:P.y,ex:e.x,ey:e.y-1.5,col:V.col,w:8,life:.35},{t:V.tier,art:{}})}],
  ['물결 기운 (line · wavy)',()=>{const e=tgt();GL({t:'line',x:P.x,y:P.y,ex:e.x,ey:e.y-1.5,col:V.col,w:6,life:.4,wavy:1},{t:V.tier,art:{}})}],
  ['낙뢰 기둥 (bolt)',()=>GL({t:'bolt',...at(),col:V.col,s:1.2,life:.5},{t:V.tier,art:{}})],
  ['번개 낙뢰 (bolt · 뇌)',()=>GL({t:'bolt',...at(),col:V.col,s:1.2,life:.5},{t:V.tier,art:{elc:1}})],
  ['타격 별빛 (star)',()=>GL({t:'star',...at(),col:V.col,s:1.2,life:.3},{t:V.tier,art:{}})],
  ['도 칼자국 (cleave)',()=>GL({t:'cleave',...at(),col:V.col,life:.34,an:.85,s:1},{t:V.tier,art:{}})],
  ['예도 일섬 (iseom)',()=>GL({t:'iseom',...at(),col:V.col,life:.2,an:-.7,s:1},{t:V.tier,art:{}})],
  ['발톱 자국 (claw)',()=>GL({t:'claw',...at(),col:V.col,life:.35,side:1},{t:V.tier,art:{}})],
  ['불티 (parts · dot)',()=>fParts({t:V.tier},at(),V.col,14,80,'dot',.8)],
  ['꽃잎 (parts · petal)',()=>fParts({t:V.tier},at(),V.col,14,60,'petal',1)],
  ['전기 튐 (crackle)',()=>GL({t:'crackle',...at(),col:V.col,life:.5},{t:V.tier,art:{}})],
  ['소용돌이 (vortex)',()=>GL({t:'vortex',x:P.x,y:P.y,r:2.6,col:V.col,w:3,life:.7},{t:V.tier,art:{}})],
  ['연쇄 번개 (zap)',()=>{let a={x:P.x,y:P.y};mobs.slice(0,5).forEach((m,i)=>{const s=a;later(i*.08,()=>GL({t:'zap',x:s.x,y:s.y,ex:m.x,ey:m.y,col:V.col,w:3,life:.3},{t:V.tier,art:{}}));a={x:m.x,y:m.y}})}],
];
const PROJ=['crescent','blade','needle','star','pellet','arrow','spear','ring','orb'],PROJN={crescent:'검기 반달',blade:'비도',needle:'비침',star:'표창',pellet:'벽력자',arrow:'화살',spear:'창기',ring:'기환',orb:'기공탄'};
function shoot(kind,elc){place();const e=tgt();face(e.x,e.y);heroAtk('flat');
  const X={art:{c:V.col,cls:'검',pt:'spark',elc:!!elc,el:null},key:null,t:V.tier,mul:1,combo:1};
  for(const d of[-.25,0,.25]){const a=Math.atan2(P.fy,P.fx)+d;projs.push({x:P.x,y:P.y,vx:Math.cos(a)*9,vy:Math.sin(a)*9,left:6,m:0,kb:0,stun:0,pierce:1,size:1+.15*V.tier,hit:new Set,X,c:V.col,kind,trail:[],ph:Math.random()*6})}}
const BASIC=[
  // v310 경지 카드 (g_tcard.js): 고른 카드에 따라 발밑 고리·몸 둘레가 바뀐다. 누르면 그 카드 묶음을 쥐어 준다
  ['경지 카드: 몸 세트 + 등급 점',()=>{tcAll();P.tc.own={iron:2,vigor:1,light:1,chain:1,undying:1};P.hp=P.maxHp;fx.push({t:'ring',x:P.x,y:P.y,life:.8,max:.8,col:'232,198,110'})}],
  ['경지 카드: 빈사 붉은 기운 (칠살불사·혈투)',()=>{tcAll();P.tc.own={undying:1,blood:1};P.hp=Math.round(P.maxHp*.2);fx.push({t:'ring',x:P.x,y:P.y,life:.8,max:.8,col:'232,198,110'})}],
  ['경지 카드: 성향 세트 정 / 양날 세트',()=>{tcAll();P.tc.own={hyeop:1,fame:1,genius:1,rage:1,lone:1,blood:1};P.hp=P.maxHp;fx.push({t:'ring',x:P.x,y:P.y,life:.8,max:.8,col:'232,198,110'})}],
  ['경지 카드: 내공 세트 운기 물결',()=>{tcAll();P.tc.own={vessel:2,medit:1};P.medit=true;fx.push({t:'ring',x:P.x,y:P.y,life:.8,max:.8,col:'232,198,110'})}],
  ['경지 카드: 모두 끄기',()=>{tcAll();P.tc.own={};P.medit=false;P.hp=P.maxHp;fx.push({t:'ring',x:P.x,y:P.y,life:.8,max:.8,col:'232,198,110'})}],
  ['먼지 (dust)',()=>fx.push({t:'dust',x:P.x-.1,y:P.y-.1,life:.45})],
  ['푸른 고리 (ring)',()=>fx.push({t:'ring',...at('p'),life:.6,max:.6})],
  ['칼 휘두름 (slash)',()=>fx.push({t:'slash',...at(),life:.2,side:1})],
  ['검은 연기 (puff)',()=>fx.push({t:'puff',...at(),life:.6})],
  ['잔상 (ghost)',()=>{for(let i=0;i<4;i++)fx.push({t:'ghost',x:P.x-.4*i,y:P.y+.4*i,life:.3+i*.06,col:V.col})}],
  ['금빛 상승 고리 (lvl)',()=>fx.push({t:'lvl',x:P.x,y:P.y,z:0,life:1.6})],
  ['경고 원 (warn)',()=>fx.push({t:'warn',...at(),r:2,life:1.1,max:1.1})],
];

// ---- 경지·몸·운기·수련·이동 ----
function strike(){place();const e=tgt();P.realm=V.realm;P.bcd=0;P.gcd=0;basicStrike(e)}
// 화경 이후 병기 기운 (g_blade.js): 경지를 맞추고 한 번 베고, 확률을 기다리지 않고 바로 발동시킨다
const bladeNameFor=r=>(BLADE.names[V.cls]||BLADE.names['검'])[r-2];
const BLADES=()=>typeof BLADE==='undefined'?[]:[[5,()=>bladeOrb],[6,()=>bladeFly],[7,()=>bladeMind],[8,()=>bladeRain]];
// 내공이 바닥났을 때의 기본 공격 (g_bare.js, v214): 병기를 들고 내공을 0으로 비운 채 한 번 친다. 각은 권 기본 공격의 발차기 차례로 맞춘다
const BAREW=['검','도','예','창','봉','권','각','단','편','궁','암'];
function bareShow(k){const c=k==='각'?'권':k,a=Object.values(ARTS).find(x=>x.cls===c&&!x.base);if(!a)return;setWeapon(c);setAmmo();P.arts=P.arts||{};if(!P.arts[a.id])P.arts[a.id]={p:TIERP[V.tier],f:a.forms.map(()=>1)};
  P.cur=a.id;place();const e=tgt();P.realm=V.realm;P.bcd=0;P.gcd=0;if(c==='권')P.hc=k==='각'?0:1;P.qi=0;basicStrike(e)}
function bladeShow(r,f){place();const e=tgt();P.realm=r;P.bcd=0;P.gcd=0;P.bpT=P.mhT=time;basicStrike(e);f()(e)}
// 경지 돌파 연출 (r_fx.js brkFx, data/brkfx.json): 이 빌드에 있을 때만
const BRK=()=>typeof brkFx==='function'&&typeof BRK_FX!=='undefined'?BRK_FX.map((d,i)=>d&&[i,d]).filter(Boolean):[];
function brk(i){place();P.realm=i;brkFx(i)}   // v241: 이름은 연출이 붓글씨로 직접 그린다
const FLOW=()=>[
  ['기본 공격 (고른 경지의 병기 기운)',strike],
  ['경지 상승 (기본 금빛 고리)',()=>{place();fx.push({t:'lvl',x:P.x,y:P.y,z:0,life:2});shake=.25}],
  ['호신강기 막기',()=>{place();GL({t:'ring2',x:P.x,y:P.y,r:.7,col:'255,224,140',w:3,life:.25});addText(P.x,P.y-.6,'호신강기','#ffe7a0')}],
  ['환골탈태',()=>{place();bodyFx('255,236,190',1);showBanner('환골탈태','뼈와 살이 새로 태어났다')}],
  ['반로환동',()=>{place();bodyFx('255,250,225');showBanner('반로환동','')}],
  ['금강불괴',()=>{place();bodyFx('255,205,90');showBanner('금강불괴','칼이 들지 않는 몸')}],
  ['주화입마',()=>{place();fx.push({t:'ring',x:P.x,y:P.y,life:.6,max:.6,col:'220,60,60'});shake=.3}],
];
function medit(on,kind){place();P.realm=V.realm;P.medit=false;P.qiTraining=false;if(on){if(kind==='qi')P.qiTraining=true;else P.medit=true}}
const TRAIN=[['근력 수련','str'],['민첩 수련','agi'],['지구력 수련','end'],['본원진기 수련','qi']];
function setSect(id){V.sect=id;P.sect=id||null;recalc();if(typeof garbSync==='function')try{garbSync()}catch(e){}}
// v187: 문파를 고르면 그 문파 경공·보법(가장 높은 단계, 잔상이 문파 색), 아니면 공용 가운데 가장 높은 것
const smPick=(T,sec,t)=>{const ids=Object.keys(T).filter(k=>(sec?T[k].sect===V.sect:!T[k].sect)&&(!t||T[k].t===t));return ids.sort((a,b)=>T[b].g-T[a].g)[0]};
function leapFx(st,sec){place();ggInit();P.gk=P.gk||{};const id=(sec||V.sect)&&smPick(GGS,1)||smPick(GGS,0);P.gk[id]=1;P.gkcur=id;
  P.ggm=P.ggm||{};P.ggm[P.gkcur]=100;face(P.x+(st===1?-1:1),P.y-1);if(st>1)P.ggc={n:st-1,until:time+2};else P.ggc=null;leap()}
function bobFx(t){place();bobInit();if(t==='sect'){if(!V.sect)setSect('hwasan');const id=smPick(BOBS,1);if(!id)return;t=BOBS[id].t}   // 문파를 안 골랐으면 화산파로 보여 준다
  const id=V.sect&&smPick(BOBS,1,t)||smPick(BOBS,0,t);if(!id)return;
  P.bob[id]=1;P.bcur=id;if(t==='flank'){const g=BG.fail[BOBS[id].g];BG.fail[BOBS[id].g]=0;P.target=tgt();bobeop();BG.fail[BOBS[id].g]=g}else{face(P.x-1,P.y);bobeop()}}
function spec(k){place();if(k==='점혈'){const e=tgt();P.x=e.x;P.y=e.y+1.4;P.target=e}P.sp=P.sp||{};P.sp[k]=1;P.scd[k]=0;P.mats.비도=9;special(k)}
// v172 피격·빈사 알림 (g_danger.js): 뷰어의 주인공은 다치지 않으므로 맞은 셈을 치고, 목인장이 칠 준비를 하는 셈을 친다
function hitDemo(k){const dm=Math.max(1,Math.round(P.maxHp*k)),hp0=P.hp;P.hp=Math.max(1,P.hp-dm);P.hit=.2;shake=.12;addText(P.x,P.y,dm,'#e0675a','in');sfx('hurt');runHooks('hurtDone',{src:{},dm,hp0})}
function windDemo(l){place();const e=tgt();e.dngDemo=1;e.dngL=l;e.wind=.4}
hook('mobTick',e=>{if(e.dngDemo&&e.wind>0)e.stun=0});   // 목인장은 늘 기절해 있다(g_academy.js): 칠 준비하는 동안만 풀어 둔다
hook('tick',dt=>{for(const m of mobs)if(m.dngDemo&&m.wind>0){m.wind-=dt;if(m.wind<=0){m.wind=0;m.swing=.24;hitDemo(m.dngL?.4:.1)}}});
const MOVE=[
  ['경공 1단',()=>leapFx(1)],['경공 2단',()=>leapFx(2)],['경공 3단',()=>leapFx(3)],
  ['보법 · 직선',()=>bobFx('line')],['보법 · 간파 (등 뒤)',()=>bobFx('flank')],['문파 보법 (고른 문파)',()=>bobFx('sect')],
  ['암기 (비도)',()=>spec('암기')],['독공',()=>spec('독공')],['점혈',()=>spec('점혈')],
  ['필살기 끊김 (연출 중 강타 → 글자가 깨짐)',()=>{const a=ARTS[V.art]||art();P.ultCast=null;for(const k in calloutAt)delete calloutAt[k];showBanner(a.ult.n,`${a.n} 필살기`);ultCastStart(a,1,tgt(),V.el||null);later(.55,()=>ultBreak('뷰어 시연으로'))}],
  ['피격 번쩍임 (큰 피해)',()=>hitDemo(.3)],
  ['적 공격 예고 !! (맞으면 쓰러짐)',()=>windDemo(1)],['빈사 위험 박동',()=>{dngDemo=3}],
  ['적 평타 (고른 문파·속성의 심법)',()=>{const e=tgt();e.remn=V.sect||null;e.el=V.el||null;e.wcls=V.cls;e.d={...e.d,beast:0,villager:0,passive:0};foeStrike(e,P)}],
  ['두목 내려찍기 (고른 문파·속성의 심법)',()=>{const c=at(),FX=foeX({d:{boss:1},kind:'',el:V.el||null,remn:V.sect||null,side:P.side});fx.push({t:'warn',x:c.x,y:c.y,r:2,life:1.1,max:1.1});later(1.1,()=>{fx.push({t:'puff',x:c.x,y:c.y,life:.6});shake=.25;fRing(FX,c,2,FX.art.c,4,.35)})}],
];

// ---- 색 고르기: 문파 색(SECT_FX)과 심법 계열 색(SCHOOL_FX) ----
function colors(){const o=[['검기','140,205,255'],['검강','255,212,105']];for(const[k,v]of Object.entries(SCHOOL_FX))o.push([k+' 계열',v]);
  for(const[id,v]of Object.entries(SECT_FX))if(SECTS[id])o.push([SECTS[id].n,v[0]]);return o}

// ---- 화면 ----
const css=document.createElement('style');css.textContent=`
body.fxv #app{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-rows:minmax(0,1fr) auto;grid-template-areas:"l s r" "b b b"}
body.fxv #stage{grid-area:s;min-width:0;min-height:0}#fxv{grid-area:l}#fxai{grid-area:r}#fxvbar{grid-area:b}body.fxv .panel,body.fxv #mini,body.fxv .zone,body.fxv #qtrack,body.fxv #chan,body.fxv [id^=t_],body.fxv #tui,body.fxv #tquick,body.fxv #tslots,body.fxv #joy,body.fxv .tjoy,body.fxv #tbar,body.fxv #tvit,body.fxv #tcur{display:none!important}
#fxv{width:320px;display:flex;flex-direction:column;background:#15120f;border-right:1px solid #3a3128;color:#e9dfc8;font-size:13px;min-height:0}
#fxv .x,#fxai .x{display:none}
/* 아래 재생 막대 (영상 플레이어처럼): 지금 재생 중인 이름 + 조작 단추. 왼쪽 끝 '이펙트', 오른쪽 끝 'Claude 수정'이 양쪽 칸을 연다 */
#fxvbar{display:flex;flex-direction:column;background:#120f0c;border-top:1px solid #3a3128;color:#e9dfc8;font-size:13px;padding:4px 8px calc(6px + env(safe-area-inset-bottom,0px))}
#fxvbar .now{color:#f3dfa8;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:2px 4px 4px;min-height:16px}
#fxvbar .rw{display:flex;align-items:center;gap:6px;min-width:0}#fxvbar .mid{flex:1;display:flex;align-items:center;gap:5px;overflow-x:auto;touch-action:pan-x;scrollbar-width:none;min-width:0}#fxvbar .mid::-webkit-scrollbar{display:none}
#fxvbar button,#fxvbar select{font:inherit;color:#e9dfc8;background:#231d17;border:1px solid #4a3e31;border-radius:8px;padding:6px 10px;cursor:pointer;min-height:38px;flex:none;white-space:nowrap}
#fxvbar button[aria-pressed=true]{background:#5b4326;border-color:#d8a85a;color:#fff3d6}#fxvbar .play{background:#6b4b22;border-color:#d8a85a;color:#fff3d6;font-weight:600;min-width:64px}
#fxvbar .side{font-weight:600}#fxvbar label{display:flex;align-items:center;gap:3px;color:#9d907a;font-size:12px;flex:none}
#fxv header{padding:10px 12px 6px;border-bottom:1px solid #2c251e}#fxv h1{font-size:17px;margin:0 0 2px;font-family:var(--display,serif);color:#f3dfa8}#fxv header p{margin:0;color:#9d907a;font-size:12px}
#fxv .ctl{display:flex;flex-wrap:wrap;gap:4px;padding:6px 12px;border-bottom:1px solid #2c251e;align-items:center}
#fxv .tabs{display:flex;gap:2px;padding:6px 8px 0;flex-wrap:wrap}#fxv .tabs button{flex:1 1 auto}
#fxv .body{flex:1;overflow:auto;padding:8px 12px 16px;min-height:0;-webkit-overflow-scrolling:touch;touch-action:pan-y}
#fxv button,#fxv select{font:inherit;color:#e9dfc8;background:#231d17;border:1px solid #4a3e31;border-radius:6px;padding:5px 8px;cursor:pointer;min-height:30px}
#fxv button:hover{border-color:#a8875a}#fxv button[aria-pressed=true]{background:#5b4326;border-color:#d8a85a;color:#fff3d6}
#fxv select{max-width:100%;width:100%}
#fxv .grid{display:grid;grid-template-columns:1fr 1fr;gap:5px}#fxv .grid button{text-align:left}
#fxv h3{font-size:12px;color:#c9a96a;margin:12px 0 5px;font-weight:600}#fxv .dim{color:#8d806b;font-size:11.5px;margin:4px 0}
#fxv .sw{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:-1px}
#fxvmain{flex:1;display:flex;flex-direction:column;min-height:0}

#fxv .form b{display:block}#fxv .form small{color:#9d907a}
/* 좁은 화면(휴대폰·작은 창): 양쪽 칸은 서랍. 막대의 단추로 하나씩 열고, 열린 칸은 화면 높이 안에서 스크롤된다 */
@media (max-width:999px){#fxv,#fxai{position:fixed;top:0;bottom:var(--barh,92px);width:min(86vw,340px);z-index:40;transition:transform .22s;box-shadow:0 0 24px #000c}
  #fxv{left:0;transform:translateX(-105%)}#fxai{right:0;transform:translateX(105%)}body.fxv.dl #fxv,body.fxv.dr #fxai{transform:none}
  #fxv .x,#fxai .x{display:inline-block}#fxv header p{display:none}
  /* 서랍이 열리면 게임의 시스템 알림·기록 줄·경지 돌파 결과 장이 서랍 단추를 덮어 눌리지 않았다. 서랍 위로는 안 띄운다 */
  body.fxv.dl :is(.sysmsg,#log,#brkcard),body.fxv.dr :is(.sysmsg,#log,#brkcard){visibility:hidden!important;pointer-events:none!important}body.fxv.dl :is(.sysmsg,#log,#brkcard) *,body.fxv.dr :is(.sysmsg,#log,#brkcard) *{visibility:hidden!important;pointer-events:none!important}}
@media (min-width:1000px){body.fxv:not(.dl) #fxv,body.fxv:not(.dr) #fxai{display:none}}
body[data-fxai=run] #fxvbar_r::after{content:' ⏳'}body[data-fxai=done] #fxvbar_r::after{content:' ✓';color:#a9c27a}body[data-fxai=fail] #fxvbar_r::after{content:' ✗';color:#e48a72}`;
document.head.appendChild(css);document.body.classList.add('fxv');
const box=document.createElement('div');box.id='fxv';$('app').appendChild(box);
const main=document.createElement('div');main.id='fxvmain';box.appendChild(main);
const bar=document.createElement('div');bar.id='fxvbar';$('app').appendChild(bar);
const narrow=()=>innerWidth<1000;
// 서랍: 'l' 이펙트 고르기, 'r' Claude 수정. 좁은 화면에선 한 번에 하나만 연다
function drawer(k,on){const c=k==='l'?'dl':'dr';on=on==null?!document.body.classList.contains(c):on;document.body.classList.toggle(c,on);if(on&&narrow())document.body.classList.remove(k==='l'?'dr':'dl');paintBar();if(!narrow())setTimeout(resize,0)}
const barH=()=>document.documentElement.style.setProperty('--barh',bar.offsetHeight+'px');addEventListener('resize',barH);   // render()는 이 칸만 다시 그린다 (아래 실시간 수정 칸은 그대로 둔다)
let TAB='art';
function btn(label,act,pressed,extra=''){return `<button type="button" data-a="${esc(act)}"${pressed!=null?` aria-pressed="${!!pressed}"`:''} ${extra}>${label}</button>`}
function render(){if(!P)return;
  const arts=Object.values(ARTS).filter(a=>a.cls===V.cls&&!a.base);if(!V.art||!ARTS[V.art]||ARTS[V.art].cls!==V.cls)V.art=(arts[0]||{}).id;
  const a=ARTS[V.art];let h='';
  if(TAB==='art'){
    h+=`<h3>병기</h3><div class="ctl" style="padding:0;border:0">${Object.keys(CLASS).map(c=>btn(c,'cls:'+c,V.cls===c)).join('')}</div>
      <h3>무공 (${arts.length})</h3><select data-a="art">${['정','사','마','중'].map(s=>{const l=arts.filter(x=>(x.side||'중')===s);return l.length?`<optgroup label="${s==='중'?'기타':s+'파'}">${l.map(x=>`<option value="${esc(x.id)}"${x.id===V.art?' selected':''}>${esc(x.n)}${x.sect&&SECTS[x.sect]?' · '+esc(SECTS[x.sect].n):''}${x.grade!=null&&typeof AGR!=='undefined'?' · '+esc(AGR[x.grade]||''):''}</option>`).join('')}</optgroup>`:''}).join('')}</select>`;
    if(a){h+=`<p class="dim"><span class="sw" style="background:rgb(${a.c})"></span>${esc(a.d||'')}${a.elc?' · 번개':''}</p>
      ${trSel(a)}${elSel()}${a.cls==='암'&&typeof AMMO!=='undefined'?`<h3>요대 암기</h3><select data-a="ammo"><option value="">초식 본래 모양</option>${Object.entries(AMMO).map(([k,m])=>`<option value="${esc(k)}"${k===V.ammo?' selected':''}>${esc(k)}${ammoSect(k)?' ('+esc(SECTS[ammoSect(k)].n)+')':''} · ${esc(m.d)}</option>`).join('')}</select>`:''}<h3>초식</h3><div class="grid">${a.forms.map((f,i)=>btn(`<span class="form"><b>${esc(f.n)}</b><small>${PNAME[f.p]||f.p}${f.delay?' · 지연':''}${f.then?' → '+(PNAME[f.then.p]||''):''}</small></span>`,'form:'+i)).join('')}
      ${btn(`<span class="form"><b>${esc(a.ult.n)}</b><small>필살기 · ${a.ult.steps.map(s=>PNAME[s.p]||s.p).join('+')}</small></span>`,'form:ult')}</div>
      <div style="margin-top:6px">${btn('▶ 초식 전부 차례로','all')}</div>`}
  }else if(TAB==='realm'){
    h+=`<h3>경지</h3><select data-a="realm">${RANKS.map((r,i)=>`<option value="${i}"${i===V.realm?' selected':''}>${esc(r)}${i>=2?' · '+bladeNameFor(i):''}</option>`).join('')}</select>
      <p class="dim">기본 공격은 경지에 따라 일류 검기, 절정 검사, 초절정 검강, 화경 검환, 현경 어검술, 생사경 심검, 자연경 무형검이 덧붙는다. 이름은 병기마다 다르고(도강·창환·격공권 …), 모양은 동작을 따른다: 휘두르는 검·도·봉은 반달, 찌르는 창은 곧은 창끝, 권각은 밀려 나가는 기 덩어리(권풍은 바람 고리).</p>
      <div class="grid">${FLOW().map(([n],i)=>btn(n,'flow:'+i)).join('')}</div>
      <h3>내공이 바닥났을 때 기본 공격</h3><p class="dim">내공 0이면 경지와 상관없이 검기·강기·병기 기운이 없고, 병기 모양·사거리를 따르는 잿빛 궤적과 작은 타격 자국만 남는다.</p>
      <div class="grid">${BAREW.map(k=>btn(k,'bare:'+k)).join('')}</div>
      ${BLADES().length?`<h3>화경 이후 병기 기운 (발동)</h3><div class="grid">${BLADES().map(([r])=>btn(`<span class="form"><b>${esc(bladeNameFor(r))}</b><small>${esc(RANKS[r])}${V.cls==='검'?' · '+esc(BLADE.hz[r-2]):''}</small></span>`,'blade:'+r)).join('')}</div>`:''}
      <h3>경지 돌파 연출</h3>${BRK().length?`<div class="grid">${BRK().map(([i,d])=>btn(`<span class="form"><b>${esc(d.n)}</b><small>${esc(RANKS[i]||'')}</small></span>`,'brk:'+i)).join('')}</div>`:'<p class="dim">경지 돌파 연출(작업 중인 PR)이 이 빌드에 합쳐지면 여기에 나온다.</p>'}`;
  }else if(TAB==='qi'){
    h+=`<h3>문파 (운기·무공 색)</h3><select data-a="sect"><option value="">문파 없음 (계열 색)</option>${Object.entries(SECTS).filter(([id])=>SECT_FX[id]).map(([id,s])=>`<option value="${esc(id)}"${id===V.sect?' selected':''}>${esc(s.n)}</option>`).join('')}</select>
      <h3>경지 (몸을 도는 기운의 길)</h3><select data-a="realm">${RANKS.map((r,i)=>`<option value="${i}"${i===V.realm?' selected':''}>${esc(r)}${typeof QI_FLOW!=='undefined'&&QI_FLOW[i]?' · '+esc(QI_FLOW[i].n):''}</option>`).join('')}</select>
      ${typeof QI_FLOW!=='undefined'&&QI_FLOW[V.realm]?`<p class="dim">${esc(QI_FLOW[V.realm].d)}</p>`:''}
      <h3>운기</h3><div class="grid">${btn('운기조식 켜기','med:1',P.medit)}${btn('내공 수련 켜기','med:qi',P.qiTraining)}${btn('끄기','med:0')}</div>
      <h3>기본기 수련 연출</h3><div class="grid">${TRAIN.map(([n,k])=>btn(n,'train:'+k)).join('')}</div>`;
  }else if(TAB==='prim'){
    h+=`${elSel()}<h3>색</h3><select data-a="col">${colors().map(([n,c])=>`<option value="${c}"${c===V.col?' selected':''}>${esc(n)}</option>`).join('')}</select>
      <p class="dim">무공 탭의 숙련(입문~극성)이 겹 수에 반영된다: 대성은 넓은 잔광, 극성은 금빛 심이 더해진다.</p>
      <h3>기운 그림 (r_fx.js)</h3><div class="grid">${PRIM.map(([n],i)=>btn(n,'prim:'+i)).join('')}</div>
      <h3>투사체</h3><div class="grid">${PROJ.map(k=>btn(PROJN[k],'proj:'+k)).join('')}${btn('기공탄 · 번개','proj:orb:1')}</div>
      <h3>기본 효과</h3><div class="grid">${BASIC.map(([n],i)=>btn(n,'basic:'+i)).join('')}</div>`;
  }else{
    h+=`<h3>이동·특수</h3><div class="grid">${MOVE.map(([n],i)=>btn(n,'move:'+i)).join('')}</div>`;
  }
  main.innerHTML=`<header><div style="display:flex;align-items:center;gap:6px"><h1 style="flex:1">이펙트 고르기</h1><button type="button" class="x" data-a="drawer:l:0" aria-label="닫기">✕</button></div><p>강호윤회록의 연출을 게임 코드 그대로 재생한다. 단추를 누르면 재생.</p></header>
    <div class="tabs">${[['art','무공 초식'],['realm','경지·몸'],['qi','운기·수련'],['prim','기본 이펙트'],['move','이동·특수']].map(([k,n])=>btn(n,'tab:'+k,TAB===k)).join('')}</div>
    <div class="body">${h}</div>`;
  paintBar();
}
function paintBar(){const B=document.body.classList,sel=(a,o,cur)=>`<select data-a="${a}" aria-label="${a}">${o.map(([v,n])=>`<option value="${v}"${v==cur?' selected':''}>${n}</option>`).join('')}</select>`;
  bar.innerHTML=`<div class="now" id="fxvnow">${esc(V.last?'▶ '+V.last.label:'왼쪽 「이펙트」에서 재생할 것을 고르세요')}</div>
    <div class="rw">${btn('☰ 이펙트','drawer:l',B.contains('dl'),'class="side"')}
      <div class="mid">${btn('▶ 다시','again',null,'class="play"')}${btn('반복','loop',V.loop)}
        <label>속도${sel('spd',[[.25,'0.25×'],[.5,'0.5×'],[1,'1×']],V.speed)}</label>${sel('tier',TIERN.map((n,i)=>[i,'숙련 '+n]),V.tier)}${sel('qs',Array.from({length:QS.n},(_,i)=>[QS.n-i,`내공 ${QS.n-i}성`]),V.qs)}
        <label>목인장${sel('dum',[[1,'1'],[2,'2'],[3,'3'],[6,'6']],V.dum)}</label><label>확대${sel('zoom',[[1,'1×'],[1.5,'1.5×'],[2,'2×']],V.zoom)}</label>${btn('밤','night',V.night)}${btn('흔들림','shake',V.shake)}${btn('붓 질감','brush',BRUSH.on)}</div>
      ${btn('✦ 수정','drawer:r',B.contains('dr'),'class="side" id="fxvbar_r"')}</div>`;
  barH()}
function onChange(ev){const s=ev.target.closest('select');if(!s)return;const k=s.dataset.a,v=s.value;
  if(k==='spd'){V.speed=+v;render();return}if(k==='dum'){V.dum=+v;arena();render();return}if(k==='zoom'){V.zoom=+v;resize();render();return}
  if(k==='art')V.art=v;else if(k==='el')V.el=v;else if(k==='ammo')V.ammo=v;else if(k==='realm'){V.realm=+v;P.realm=V.realm}else if(k==='tier')V.tier=+v;else if(k==='qs'){V.qs=+v;P.qs=V.qs}else if(k==='col')V.col=v;else if(k==='sect')setSect(v);render()}
box.addEventListener('change',onChange);bar.addEventListener('change',onChange);
// 좁은 화면에서 재생 단추를 누르면 서랍을 닫아 연출이 가리지 않게 한다
const PLAYK=new Set(['form','all','brk','flow','train','prim','proj','basic','move','blade']);
function onClick(ev){const b=ev.target.closest('button[data-a]');if(!b||!P)return;const[k,v,w]=b.dataset.a.split(':');
  if(k==='drawer'){drawer(v,w==null?null:w==='1');return}
  if(PLAYK.has(k)&&narrow())drawer('l',false);
  if(k==='tab'){TAB=v;render();return}
  if(k==='spd'){V.speed=+v;render();return}
  if(k==='zoom'){V.zoom=+v;resize();render();return}
  if(k==='loop'){V.loop=!V.loop;if(!V.loop)clearTimeout(V.timer);render();return}
  if(k==='shake'){V.shake=!V.shake;render();return}
  if(k==='brush'){BRUSH.on=!BRUSH.on;render();if(V.last)play(V.last.fn,V.last.label,V.last.ctx);return}   // 옛 선 그림과 비교 (r_brush.js)
  if(k==='night'){V.night=!V.night;render();return}
  if(k==='cls'){V.cls=v;V.art=null;setWeapon(v);render();return}
  if(k==='again'){if(V.last)play(V.last.fn,V.last.label,V.last.ctx);return}
  if(k==='all'){V.last=null;playAll(V.art);return}
  if(k==='form'){const a=ARTS[V.art],i=v==='ult'?'ult':+v;const id=V.art;play(()=>useArtFx(id,i),`${a.n} · ${i==='ult'?a.ult.n+' (필살기)':a.forms[i].n}`,{art:id,form:i,tier:V.tier,qs:V.qs,el:V.el});return}
  if(k==='brk'){const d=BRK_FX[+v];play(()=>brk(+v),`경지 돌파 · ${RANKS[+v]||''} ${d.n}`);return}
  if(k==='flow'){const[n,f]=FLOW()[+v];play(f,n);return}
  if(k==='bare'){play(()=>bareShow(v),`내공 없음 · ${v} 기본 공격`);return}
  if(k==='blade'){const[r,f]=BLADES().find(x=>x[0]===+v);play(()=>bladeShow(r,f),`${RANKS[r]} · ${bladeNameFor(r)}`);return}
  if(k==='med'){medit(v!=='0',v);note(v==='0'?'운기 멈춤':v==='qi'?'내공 수련 중':'운기조식 중');render();return}
  if(k==='train'){const t=TRAIN.find(x=>x[1]===v);play(()=>{place();trainFx(v)},t[0]);return}
  if(k==='prim'){const[n,f]=PRIM[+v];play(()=>{place();f()},n);return}
  if(k==='proj'){play(()=>shoot(v,w),PROJN[v]+(w?' · 번개':''));return}
  if(k==='basic'){const[n,f]=BASIC[+v];play(()=>{place();f()},n);return}
  if(k==='move'){const[n,f]=MOVE[+v];play(f,n);return}}
box.addEventListener('click',onClick);bar.addEventListener('click',onClick);
addEventListener('keydown',e=>{if(e.key===' '&&V.last&&!/^(TEXTAREA|INPUT|SELECT)$/.test((e.target||{}).tagName)){e.preventDefault();e.stopPropagation();play(V.last.fn,V.last.label,V.last.ctx)}},true);
window.FXV={V,play,useArtFx,render,boot,again:()=>{if(V.last)play(V.last.fn,V.last.label,V.last.ctx)},box,bar,drawer,narrow};
if(!narrow())document.body.classList.add('dl','dr');
setTimeout(boot,50);
})();
