// ================= 보법: 회피기 (경공과 따로) =================
// 경공은 멀리·높이 뛰는 이동기, 보법은 싸움 중 짧게 미끄러지는 회피기다. 설계: docs/세력_문파_설계.md 14장
// - 보법 버튼(터치) · Shift 또는 W(키보드). 쓰는 동안 잠깐 몸이 흐려져 피해를 받지 않는다(무적).
// - 두 타입
//   직선(line): 조이스틱 방향(놓았으면 바라보는 쪽)으로 정해진 거리만큼 곧게 미끄러진다. 적 사이는 빠져나가고 벽·물에서는 멈춘다.
//   간파(flank): 둘레를 살펴 공격하기 좋은 자리로 옮긴다. 상대 등 뒤를 잡고, 다른 적에게 둘러싸이지 않는 자리를 고른다.
//               등 뒤를 잡으면 다음 일격이 치명타가 된다. 조이스틱을 기울이고 있으면 그쪽 자리를 더 쳐 준다.
// - 등급(하승·중승·상승·절정)이 높을수록 미끄러지는 거리와 살피는 범위가 넓고, 다시 쓰는 시간이 짧다.
// - 살피는 자리 수는 등급과 상관없이 최대 96곳, 견주는 적은 가까운 순으로 최대 24명이라 절정에서도 1ms 안팎이다.
const BGRADE=GD.BGRADE;
const BG=GD.BG;
const BOBS=GD.BOBS;
// 얻는 곳: 하승·중승은 개봉 잡화점 비급, 상승은 문파 본산에서 정식제자 이상 공적 100, 절정은 호법(당주) 이상 공적 300
const BCOST=GD.BCOST,BRANK=GD.BRANK,BPRICE=GD.BPRICE;
const bobOf=()=>BOBS[P.bcur]||BOBS.b_basic;
// v141 (사용자): 무관에서 시작하면 보법이 없다(P.bob={}, P.bcur=null). 병기 교두에게서 고른다. 옛 저장은 기초보법
function bobInit(){if(!P.bob)P.bob={b_basic:1};if(!P.bcur||!P.bob[P.bcur])P.bcur=Object.keys(P.bob).find(id=>BOBS[id])||null;if(P.bcd2==null)P.bcd2=0}
// v187 문파 보법(g_sectmove.js): 그 문파 제자만, 아랫 단계부터 차례로. 옛 공용 상승·절정(유운보 등)은 더 이상 본산에서 가르치지 않는다
function bobBlock(id,viaSect){const b=BOBS[id];bobInit();if(P.bob[id])return'이미 익혔다';
  if(b.sect){if(!viaSect)return'문파에서';if(P.sect!==b.sect)return`${SECTS[b.sect].n} 제자만`;if(b.g>1&&smHave('b',b.sect)<b.g-1)return`${BGRADE[b.g-1]} 단계부터`;if(smHave('b',b.sect)>b.g)return'이미 윗 단계'}
  else if(b.g>=2)return'문파에서 익히지 않는다';
  if(b.g>=2){if(!viaSect)return'문파에서';if(!P.sect)return'문파 제자만';if(rankIdx(P.sect)<BRANK[b.g])return`${rankName(P.sect,BRANK[b.g])} 이상`;if((P.merit[P.sect]||0)<BCOST[b.g])return`공적 ${BCOST[b.g]} 필요`}
  return null}
function learnBob(id,viaSect){const b=BOBS[id],no=bobBlock(id,viaSect);if(no)return false;if(b.g>=2)P.merit[P.sect]-=BCOST[b.g];
  if(b.sect)for(let g=1;g<b.g;g++){const lo=smBid(b.sect,g);delete P.bob[lo]}
  P.bob[id]=1;P.bcur=id;log(`보법 [${b.n}](${BGRADE[b.g]} · ${b.t==='line'?'직선':'간파'})을(를) 익혔습니다. 보법 버튼으로 씁니다.`,'xp');showBanner(b.n,`${BGRADE[b.g]} 보법`);return true}
function mkBBook(id){const b=BOBS[id];return{id:++itemId,slot:'bbook',bob:id,name:`보법 비급 · ${b.n}`,price:40}}

// ---- 자리 찾기 ----
// 가는 길이 막히지 않았나 (적은 빠져나가고, 벽·물·나무·바위에서 막힌다)
function bobClear(x0,y0,x1,y1){const l=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(l/.3));let px=x0,py=y0;for(let i=1;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;if(!walkAt(x,y)||!hstep(px,py,x,y))return false;px=x;py=y}return true}
// v142 (사용자): 직선 보법은 적을 뚫고 지나가며 무조건 나간다. 적과 겹치지 않는 가장 먼 자리 → 없으면 적 곁이라도 가장 먼 자리 → 벽에 붙어 있으면 제자리 회피(무적은 그대로)
function bobLine(b,dx,dy){const L=BG.len[b.g]*(1+bobTv('len',b)/100);let best=null,any=null;
  for(let d=L;d>=.15;d-=.15){const x=P.x+dx*d,y=P.y+dy*d;if(!walkAt(x,y)||!bobClear(P.x,P.y,x,y))continue;
    if(!any)any={x,y};if(mobs.some(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<.45))continue;best={x,y};break}
  return best||any||{x:P.x,y:P.y}}
// 간파: 후보 자리마다 점수를 매겨 가장 좋은 곳
function bobFlank(b,jx,jy){
  const R=BG.rad[b.g]*(1+bobTv('len',b)/100),fs=foes().filter(e=>dist(e,P)<R+3).sort((a,c)=>dist(a,P)-dist(c,P)).slice(0,24);
  let T=P.target&&P.target.hp>0&&dist(P.target,P)<R+2&&fs.includes(P.target)?P.target:fs[0]||null;
  const reach=Math.max(.9,Math.min(2.2,CLASS[hasWeaponFor(curCls())?curCls():'권'].reach*.8));
  const rings=Math.min(6,Math.max(3,Math.round(R/.9))),per=16;let best=null,bs=-1e9,tried=0;
  for(let r=1;r<=rings;r++){const rad=R*r/rings;
    for(let k=0;k<per;k++){const a=(k+(r%2)*.5)/per*Math.PI*2,x=P.x+Math.cos(a)*rad,y=P.y+Math.sin(a)*rad;tried++;
      if(!walkAt(x,y))continue;let s=0,near=0,close=9;
      for(const e of fs){const d=Math.hypot(e.x-x,e.y-y);close=Math.min(close,d);if(e!==T&&d<1.7)near++}
      if(close<.55)continue;
      s-=near*3;                                              // 다른 적에게 둘러싸이면 나쁘다
      if(T){const tx=x-T.x,ty=y-T.y,td=Math.hypot(tx,ty)||1;
        s-=Math.abs(td-reach)*2.2;                            // 칼이 닿는 거리
        const back=-(tx*(T.fx||0)+ty*(T.fy||0))/td;s+=back*3.5}  // 상대 등 뒤
      else{s+=Math.min(4,close)*.8}                           // 상대가 없으면 적에게서 멀리
      if(jx||jy)s+=((x-P.x)*jx+(y-P.y)*jy)/rad*2.5;           // 조이스틱 쪽
      s-=rad*.15;
      if(s>bs&&bobClear(P.x,P.y,x,y)){bs=s;best={x,y,T,back:T?-((x-T.x)*(T.fx||0)+(y-T.y)*(T.fy||0))/(Math.hypot(x-T.x,y-T.y)||1):0}}}}
  BOB_STAT.tried=tried;BOB_STAT.foes=fs.length;return best}
const BOB_STAT=GD.BOB_STAT;
function bobeop(){
  if(!P||P.hp<=0||P.leap)return false;bobInit();
  if(P.perch){perchDrop();return true}
  if(!P.bcur){log('아직 익힌 보법이 없습니다.','info');return false}
  const b=bobOf(),q=bobQi(b);
  if(P.qi<q){log('내공이 부족합니다.','info');return false}   // 쿨타임 없음: 내공이 있는 한 연달아 쓴다 (사용자 결정 2026-10-13)
  const t0=performance.now(),jx=joy.on?joy.gx:0,jy=joy.on?joy.gy:0;
  let dst=null;
  if(b.t==='flank')dst=bobFlank(b,jx,jy);
  // v142 (사용자): 간파는 상대의 빈틈을 읽는 보법이라 읽기에 실패할 수 있다(등급이 높을수록 덜). 실패하면 내공만 쓰고 그 자리에서 휘청인다(무적 없음)
  if(dst&&dst.T&&Math.random()*100<bobFail(b)){P.qi-=q;P.path=null;P.chan=null;P.medit=false;addText(P.x,P.y,'간파 실패','#c98a6a');if(typeof sfx==='function')sfx('dodge');return false}
  if(!dst){const dx=jx||jy?jx:P.fx,dy=jx||jy?jy:P.fy;dst=bobLine(b,dx,dy)}
  BOB_STAT.ms=performance.now()-t0;
  if(!dst){addText(P.x,P.y,'막혔다','#9a8d72');return false}
  const col=b.sect&&smCol(b.sect)||'190,220,255',sx=P.x,sy=P.y;
  P.qi-=q;P.bcd2=0;P.inv=Math.max(P.inv,BG.inv[b.g]+bobTv('inv',b));P.path=null;P.chan=null;P.medit=false;runHooks('stepDone',b);   // v223 간파 (g_fight.js)
  if(Math.hypot(dst.x-P.x,dst.y-P.y)<.1){fx.push({t:'ghost',x:P.x,y:P.y,life:.35,col});bobAfter(b,sx,sy,{x:P.x,y:P.y});if(typeof sfx==='function')sfx('dodge');return true}   // 제자리 회피
  P.leap={sx:P.x,sy:P.y,ex:dst.x,ey:dst.y,t:0,dur:.2+Math.hypot(dst.x-P.x,dst.y-P.y)*.025,z0:0,z1:0,to:null,step:1};
  for(let i=0;i<4;i++)fx.push({t:'ghost',x:P.x+(dst.x-P.x)*i/4,y:P.y+(dst.y-P.y)*i/4,life:.3+i*.05,col});
  if(dst.T){P.target=dst.T;if(dst.back>.5){P.buff.crit=Math.max(P.buff.crit||0,1.4+bobTv('back',b));addText(dst.x,dst.y,'배후','#ffd36a')}}
  if(typeof sfx==='function')sfx('dodge');
  bobAfter(b,sx,sy,dst);
  bobAnim(b,dst);
  return true}
// 보법 특징을 더한 내공·간파 실패 (g_sectmove.js bobTv)
const bobQi=b=>Math.max(1,Math.round(BG.qi[b.g]*(1-bobTv('qcost',b)/100)));
const bobFail=b=>Math.max(0,BG.fail[b.g]-bobTv('fail',b)-(typeof tcGan==='function'?tcGan():0));
// 보법 도트 (r_atlas2.js): 직선은 쾌속 대시 줄, 간파는 등 뒤를 잡으면 사각 이동, 아니면 회전 회피. 미끄러지는 동안 + 0.3초 수습
function bobAnim(b,dst){if(typeof hero2Ok!=='function'||!hero2Ok()||!P.leap)return;
  const r=(row,is)=>is.map(i=>A2[row][0]+Math.min(i,A2[row][1]-1));let seq;
  if(b.t==='flank'&&dst.T)seq=dst.back>.5?r('fk',[0,1,2,4,5]):r('sp',[0,1,2,3,4,5,6,7,8]);
  else seq=[...r('bd1',[0,1,2]),...r('bd3',[0,1,2,3]),...r('bd4',[0,3,4])];
  const motion=b.t==='flank'&&dst.T?(dst.back>.5?'flank':'spin'):'dash';
  P.bA={seq,motion,t0:time,dur:P.leap.dur+.3,move:P.leap.dur};P.satk=0}
// 보법이 끝나면 상대를 바라본다
function bobLand(L){if(L.step&&P.target&&P.target.hp>0)face(P.target.x,P.target.y)}

// ---- 화면 ----
function bobRow(id,btn){const b=BOBS[id],on=P.bcur===id,lm=1+bobTv('len',b)/100,r1=v=>Math.round(v*10)/10;
  return `<div class="it"><div>${b.n} <small class="${b.g>=2?'good':'dim'}">${b.sect?SECTS[b.sect].n+' · ':''}${BGRADE[b.g]} · ${b.t==='line'?'직선':'간파'}</small>${on?' <small class="gold">쓰는 중</small>':''}<span>${b.d} · ${b.t==='line'?`${r1(BG.len[b.g]*lm)}칸 미끄러짐 · 적 투과 · 무조건 발동`:`둘레 ${r1(BG.rad[b.g]*lm)}칸을 살핌 · 실패 ${bobFail(b)}%`} · 내공 ${bobQi(b)}${b.tr&&b.tr.length?`<br>${bobTraitHtml(b)} ${bobTraitTxt(b)}`:''}</span></div>${btn?`<div class="ib">${btn}</div>`:''}</div>`}
function bobPop(id){if(!BOBS[id]||!P.bob[id])return'';return `<div class="wdet">${bobRow(id,P.bcur===id?'':B('bsel:'+id,'쓰기',{pri:1}))}</div>`}
function bobArtsHtml(){bobInit();const mine=Object.keys(BOBS).filter(id=>P.bob[id]);
  return `<div class="card"><h4>보법 <small class="dim">회피기 · ${TOUCH?'보법 버튼':'Shift 또는 W'}</small></h4><div class="list">${mine.map(id=>{const b=BOBS[id];return TOUCH?wpRow('arts','b:'+id,bobFig(b),WP_GC[b.g]||WP_GC[0],b.n,`${BGRADE[b.g]} · ${b.t==='line'?'직선':'간파'} · 내공 ${bobQi(b)}`,P.bcur===id?'쓰는 중':'',P.bcur===id,P.bcur===id?'':B('bsel:'+id,'쓰기'),motifOf(b.n)):bobRow(id,P.bcur===id?'':B('bsel:'+id,'쓰기'))}).join('')}</div>
    ${fold('bob',`${chip('직선: 곧게 빠짐')}${chip('간파: 등 뒤로')}${chip('등 뒤 → 치명','good')}`,briefList([
      ['직선','조이스틱(또는 바라보는) 방향으로 곧게 빠진다.'],
      ['간파','적 등 뒤나 덜 둘러싸인 자리로 옮긴다. 등 뒤를 잡으면 다음 일격이 치명타.'],
      ['얻는 곳','하승·중승은 개봉 잡화점. 문파 보법은 가입하면 중승, 상승·절정은 본산에서 직위·공적으로.']]))}</div>`}
function bobSectHtml(s){if(P.sect!==s.id)return'';bobInit();const top=smTop(s.id);if(!top)return'';
  return `<h4 style="margin:0">${s.n} 보법 <small class="dim">상승은 ${rankName(s.id,BRANK[2])}${top>=3?`, 절정은 ${rankName(s.id,BRANK[3])}`:''} 이상 · 이 문파만의 보법</small></h4><div class="list">${smSectRows('b',s)}</div>`}
