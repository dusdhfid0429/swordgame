// ================= 장원 하우징 (동훈님 2026-11-30 "전각의 디자인을 고를수 있게… 색상이나 배치 등 하우징 기능", 카드: 전각 자리까지 자유 배치) =================
// 장원 집사 '장원 꾸미기' → 꾸미기 모드. 장원 맵의 칸을 누르면:
//   전각 → 옮기기(문 앞이 될 칸을 누른다)·양식·지붕 색·벽 색  /  장식 → 옮기기·치우기  /  빈 마당 → 장식 놓기
//   위쪽 띠: 마당 바닥 고르기 · 다 했다. 값은 은자 (data/housing.json HOUSING)
// 배치는 P.own.est.lay = {size, v, g, builds:[{k,n,x,y,w,h,kind,form,rc,wc,door,kit,pass}], deco:[[x,y,k]]} (그 크기의 것만 쓴다)
// estSize()가 이 배치를 덮어 돌려주므로 장원 맵·제자 수련 자리(목인장)·집사·숙소 앞 쉬는 자리·배우자 자리가 모두 따라간다.
// 전각을 놓을 때: 마당 안, 다른 전각·장식과 겹치지 않고, 대문에서 모든 전각 문 앞과 집사 자리까지 길이 이어져야 한다(hsCheck).
// 테스트 tests/t219_housing.js
const HSD=GD.HOUSING;
let HS=null;   // 꾸미기 모드 {sel:{t:'b'|'d'|'g',i,x,y}, mode:'pick'|'move'|'deco'|'roof'|'wall'|'form'|'ground', msg}
const hsLayOf=e=>e&&e.lay&&e.lay.size===e.size?e.lay:null;
function hsNew(e){const S=ESTATE.size[e.size];return{size:e.size,v:0,g:4,builds:S.builds.map(b=>({...b})),deco:[...S.deco.map(d=>[d[0],d[1],d[2]]),...S.lamps.map(l=>[l[0],l[1],'lamp'])]}}
// 배치에 맞춘 장원 틀 (estSize가 부른다). 배치가 없으면 data 그대로
function hsSize(e){const S=ESTATE.size[e.size],L=hsLayOf(e);if(!L)return S;
  const sp=hsSpots(L,S);return{...S,builds:L.builds,deco:L.deco.filter(d=>d[2]!=='lamp'),lamps:L.deco.filter(d=>d[2]==='lamp').map(d=>[d[0],d[1]]),yardG:L.g,steward:sp.steward,rest:sp.rest}}
// ---- 막힘 격자와 길 검사 ----
function hsGrid(L,S){const[fx0,fy0,fx1,fy1]=S.fence[0].r,W=41,Hh=41,g=[];for(let y=0;y<Hh;y++){g[y]=[];for(let x=0;x<W;x++)g[y][x]=(x<=fx0||x>=fx1||y<=fy0||y>=fy1)?2:0}   // 2: 담 밖·담, 1: 막힘
  for(const b of L.builds)for(let j=b.y;j<b.y+b.h;j++)for(let i=b.x;i<b.x+b.w;i++){if(j<0||i<0||j>40||i>40)continue;g[j][i]=b.pass&&b.pass.includes(i)?0:1}
  for(const[x,y]of L.deco)if(g[y]&&g[y][x]!==undefined)g[y][x]=1;return g}
const hsDoor=b=>({x:b.x+Math.floor(b.w/2),y:b.y+b.h});
function hsReach(g,S){const gt=S.builds.find(b=>b.k==='gate'),sy=gt?gt.y-1:S.fence[0].r[3]-1,seen=new Set(),q=[];for(const sx of gt?gt.pass:[20,21])if(g[sy]&&g[sy][sx]===0){seen.add(sx+','+sy);q.push([sx,sy])}   // 대문 안쪽 칸들에서 시작
  while(q.length){const[x,y]=q.shift();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(seen.has(k)||!g[ny]||g[ny][nx]!==0)continue;seen.add(k);q.push([nx,ny])}}return seen}
// 집사·숙소 앞 쉬는 자리: 문 앞 둘레의 빈 칸에서 고른다
function hsSpots(L,S){const g=hsGrid(L,S),R=hsReach(g,S),doors=L.builds.filter(b=>b.door).map(hsDoor),busy=new Set(doors.map(d=>d.x+','+d.y));
  const near=(c,n,skip)=>{const out=[];for(const[dx,dy]of[[1,1],[-1,1],[2,1],[-2,1],[1,2],[-1,2],[0,2],[2,0],[-2,0],[2,2],[-2,2],[0,3],[3,1],[-3,1]]){const x=c.x+dx,y=c.y+dy,k=x+','+y;if(!R.has(k)||busy.has(k)||skip.has(k))continue;out.push([x,y]);skip.add(k);if(out.length>=n)break}return out};
  const used=new Set(),mn=L.builds.find(b=>b.k==='main')||L.builds[0],st=near(hsDoor(mn),1,used)[0]||[hsDoor(mn).x+1,hsDoor(mn).y+1];
  const rest=[];for(const b of L.builds.filter(q=>/^dorm/.test(q.k)))rest.push(...near(hsDoor(b),3,used));if(!rest.length)rest.push(...near(hsDoor(mn),2,used));
  return{steward:[st[0]+.5,st[1]+.4],rest:rest.map(([x,y])=>[x+.5,y+.6])}}
// 놓을 수 있는지: 마당 안, 겹침 없음, 모든 문 앞·집사 자리에 길. 안 되면 까닭을 돌려준다
function hsCheck(L,S){const g=hsGrid(L,S),[yx0,yy0,yx1,yy1]=S.yard;
  for(const b of L.builds){if(b.k==='gate')continue;if(b.x<=S.fence[0].r[0]||b.y<=S.fence[0].r[1]||b.x+b.w>=S.fence[0].r[2]||b.y+b.h>=S.fence[0].r[3])return'담 밖으로 나간다';
    for(const c of L.builds)if(c!==b&&b.x<c.x+c.w&&c.x<b.x+b.w&&b.y<c.y+c.h&&c.y<b.y+b.h)return`${b.n||'전각'}이(가) ${c.n||'대문'}과(와) 겹친다`;
    for(const[x,y]of L.deco)if(x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)return`${b.n||'전각'} 자리에 장식이 있다`}
  const R=hsReach(g,S);for(const b of L.builds.filter(q=>q.door)){const d=hsDoor(b);if(!R.has(d.x+','+d.y))return`${b.n} 문 앞으로 가는 길이 막힌다`}
  const sp=hsSpots(L,S);if(!R.has(Math.floor(sp.steward[0])+','+Math.floor(sp.steward[1])))return'집사가 설 자리가 없다';return''}
// ---- 꾸미기 모드 ----
function hsWhy(){const e=estOf();if(!e)return'장원이 없다';if(e.ruin&&!e.fixed)return'옛터를 먼저 고친다';if(e.build)return'증축 공사 중이다';if(REG!==estId(e.town))return'장원에 있어야 한다';
  if(P.own.raidOn)return'산적을 먼저 물리친다';if(G.kpDuel||mobs.some(m=>m.kpGuest))return'개파대전 중이다';return''}
function hsStart(){if(hsWhy())return false;const e=estOf();if(!hsLayOf(e))e.lay=hsNew(e);HS={sel:null,mode:'pick',msg:'고칠 전각이나 장식, 빈 마당 칸을 누르세요.'};closePanels();hsBar();return true}
function hsStop(){HS=null;const b=$('hsbar');if(b)b.remove()}
// 바꾼 배치를 맵에 적용한다: 장원 맵을 다시 짓고 그 자리로 다시 들어선다
function hsApply(L,cost,msg){const S=ESTATE.size[estOf().size],why=hsCheck(L,S);if(why){HS.msg=`<b class="bad">${why}</b>`;hsBar();return false}
  if(P.silver<cost){HS.msg=`<b class="bad">은자 ${cost} 필요</b>`;hsBar();return false}P.silver-=cost;const e=estOf();L.v=(e.lay&&e.lay.v||0)+1;e.lay=L;
  const g=hsGrid(L,S),R=hsReach(g,S);let x=P.x,y=P.y;if(!R.has(Math.floor(x)+','+Math.floor(y))){const st=hsSpots(L,S).steward;x=st[0];y=st[1]+1}
  allies=allies.filter(a=>!a.res);if(typeof GROUND!=='undefined')delete GROUND[estId(e.town)];enterRegion(estId(e.town),x,y);/* 바닥 그림(GROUND)은 맵 id로 남으니 지운다 */HS.msg=msg+(cost?` (은자 -${cost})`:'');hsBar();return true}
const hsCopy=()=>{const L=hsLayOf(estOf());return{...L,builds:L.builds.map(b=>({...b})),deco:L.deco.map(d=>d.slice())}};
const hsDecoN=k=>(HSD.deco.find(d=>d[0]===k)||[k,k])[1];
function hsTap(x,y){if(!HS)return;const L=hsLayOf(estOf()),S=ESTATE.size[estOf().size];if(!L)return;const sel=HS.sel;
  if(HS.mode==='move'&&sel){const M=hsCopy();if(sel.t==='b'){const b=M.builds[sel.i];b.x=x-Math.floor(b.w/2);b.y=y-b.h;if(hsApply(M,HSD.move,`${b.n}을(를) 옮겼습니다.`)){HS.mode='pick';HS.sel={t:'b',i:sel.i}}}
    else{const d=M.deco[sel.i];if(M.deco.some((q,j)=>j!==sel.i&&q[0]===x&&q[1]===y)){HS.msg='<b class="bad">이미 장식이 있다</b>';hsBar();return}d[0]=x;d[1]=y;if(hsApply(M,HSD.move,`${hsDecoN(d[2])}을(를) 옮겼습니다.`)){HS.mode='pick';HS.sel={t:'d',i:sel.i,x,y}}}return}
  const bi=L.builds.findIndex(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h),di=L.deco.findIndex(d=>d[0]===x&&d[1]===y);
  if(bi>=0){const b=L.builds[bi];HS.sel={t:'b',i:bi};HS.mode='pick';HS.msg=b.k==='gate'?'대문은 담에 붙어 있어 옮기지 않는다. 지붕·벽 색은 바꿀 수 있다.':`${b.n} · ${hsFormN(b)}`}
  else if(di>=0){HS.sel={t:'d',i:di,x,y};HS.mode='pick';HS.msg=hsDecoN(L.deco[di][2])}
  else{const[fx0,fy0,fx1,fy1]=S.fence[0].r;if(x<=fx0||x>=fx1||y<=fy0||y>=fy1){HS.sel=null;HS.msg='담 안쪽 마당 칸을 누르세요.'}else{HS.sel={t:'g',x,y};HS.mode='pick';HS.msg='빈 마당. 장식을 놓을 수 있다.'}}
  hsBar()}
const hsFormN=b=>(HSD.forms.find(f=>(f[1]||'')===(b.form||'')&&(f[1]||f[0]===(b.kind||'temple')))||['','','전각'])[2];
function hsAct(a,v){if(!HS)return;const L=hsLayOf(estOf()),sel=HS.sel;
  if(a==='done'){hsStop();log('장원 꾸미기를 마쳤습니다.','sys');return}
  if(a==='back'){HS.mode='pick';hsBar();return}
  if(['move','deco','roof','wall','form','ground'].includes(a)&&v==null){HS.mode=a;HS.msg=a==='move'?(sel&&sel.t==='b'?'문 앞이 될 칸을 누르세요.':'옮길 칸을 누르세요.'):'';hsBar();return}
  const M=hsCopy();
  if(a==='del'&&sel&&sel.t==='d'){const k=M.deco[sel.i][2];M.deco.splice(sel.i,1);if(hsApply(M,HSD.remove,`${hsDecoN(k)}을(를) 치웠습니다.`))HS.sel=null;return}
  if(a==='deco'&&sel&&sel.t==='g'){const it=HSD.deco.find(d=>d[0]===v);if(!it)return;if(M.deco.length>=HSD.maxDeco){HS.msg=`<b class="bad">장식은 ${HSD.maxDeco}개까지</b>`;hsBar();return}M.deco.push([sel.x,sel.y,v]);
    if(hsApply(M,it[2]+HSD.place,`${it[1]}을(를) 놓았습니다.`)){HS.mode='pick';HS.sel={t:'d',i:M.deco.length-1,x:sel.x,y:sel.y}}return}
  if(a==='ground'){if(M.g===+v){HS.mode='pick';hsBar();return}M.g=+v;if(hsApply(M,HSD.ground,`마당을 ${(HSD.grounds.find(q=>q[0]===+v)||[0,''])[1]}(으)로 바꿨습니다.`))HS.mode='pick';return}
  if(!sel||sel.t!=='b')return;const b=M.builds[sel.i];
  if(a==='roof'){b.rc=v;if(hsApply(M,HSD.roof,`${b.n||'대문'} 지붕을 ${(HSD.roofs.find(q=>q[0]===v)||[0,''])[1]}(으)로 바꿨습니다.`))HS.mode='pick';return}
  if(a==='wall'){const w=HSD.walls[+v];if(!w)return;b.wc=w[1].slice();if(hsApply(M,HSD.wall,`${b.n||'대문'} 벽을 ${w[0]}(으)로 바꿨습니다.`))HS.mode='pick';return}
  if(a==='form'){const f=HSD.forms[+v];if(!f||b.k==='gate')return;b.kind=f[0]||undefined;b.form=f[1]||undefined;if(!b.form&&!b.kind)b.kind='temple';if(hsApply(M,HSD.form,`${b.n}을(를) ${f[2]}(으)로 바꿨습니다.`))HS.mode='pick';return}}
// ---- 띠 (화면 위 고정) ----
function hsBtn(a,v,t,o={}){return `<button type="button" class="hsb${o.pri?' pri':''}${o.on?' on':''}" data-hs="${a}"${v!=null?` data-hv="${v}"`:''}${o.d?' disabled':''}>${t}</button>`}
function hsBar(){let d=$('hsbar');if(!HS){if(d)d.remove();return}if(!d){d=document.createElement('div');d.id='hsbar';document.body.append(d);
    d.addEventListener('click',ev=>{const t=/** @type {HTMLElement} */(/** @type {HTMLElement} */(ev.target).closest('[data-hs]'));if(!t)return;ev.stopPropagation();hsAct(t.dataset.hs,t.dataset.hv)})}
  const L=hsLayOf(estOf()),sel=HS.sel,m=HS.mode;let row='';
  if(m==='deco')row=HSD.deco.map(([k,n,p])=>hsBtn('deco',k,`${n} ${p}`,{d:P.silver<p})).join('');
  else if(m==='roof')row=HSD.roofs.map(([k,n])=>hsBtn('roof',k,n,{on:L.builds[sel.i].rc===k})).join('');
  else if(m==='wall')row=HSD.walls.map(([n,c],i)=>hsBtn('wall',i,`<i style="background:${c[0]}"></i>${n}`)).join('');
  else if(m==='form')row=HSD.forms.map((f,i)=>hsBtn('form',i,f[2])).join('');
  else if(m==='ground')row=HSD.grounds.map(([g,n])=>hsBtn('ground',g,n,{on:L.g===g})).join('');
  else if(m==='move')row='';
  else if(sel&&sel.t==='b'){const b=L.builds[sel.i];row=(b.k==='gate'?'':hsBtn('move',null,`옮기기 ${HSD.move}`)+hsBtn('form',null,`양식 ${HSD.form}`))+hsBtn('roof',null,`지붕 ${HSD.roof}`)+hsBtn('wall',null,`벽 ${HSD.wall}`)}
  else if(sel&&sel.t==='d')row=hsBtn('move',null,`옮기기 ${HSD.move}`)+hsBtn('del',null,'치우기');
  else if(sel&&sel.t==='g')row=hsBtn('deco',null,'장식 놓기',{pri:1});
  const price={roof:HSD.roof,wall:HSD.wall,form:HSD.form,ground:HSD.ground}[m];
  d.innerHTML=`<div class="hsh"><b>장원 꾸미기</b><small>은자 ${P.silver}${price?` · 한 번에 ${price}`:''} · 장식 ${L.deco.length}/${HSD.maxDeco}</small><span>${m==='pick'?hsBtn('ground',null,'마당 바닥'):hsBtn('back',null,'뒤로')}${hsBtn('done',null,'다 했다',{pri:1})}</span></div><p>${josa(HS.msg||'')}</p>${row?`<div class="hsrow">${row}</div>`:''}`}
{const st=document.createElement('style');st.textContent=`#hsbar{position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 64px);z-index:60;background:rgba(18,14,10,.93);border:1px solid #8a6a32;border-radius:10px;padding:8px 10px;color:#eadfc8;font-size:13px;max-width:560px;margin:0 auto}
#hsbar .hsh{display:flex;align-items:center;gap:8px;flex-wrap:wrap}#hsbar .hsh small{color:#b8a888;flex:1}#hsbar .hsh span{display:flex;gap:6px}#hsbar p{margin:6px 0}
#hsbar .hsrow{display:flex;flex-wrap:wrap;gap:6px;max-height:132px;overflow-y:auto}#hsbar .hsb{min-height:38px;padding:4px 10px;border-radius:8px;border:1px solid #6a5434;background:#2a2118;color:#eadfc8;font:inherit}
#hsbar .hsb.pri{background:#6a4a1c;border-color:#c9a14a}#hsbar .hsb.on{outline:2px solid #e0b850}#hsbar .hsb[disabled]{opacity:.45}#hsbar .hsb i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:4px;vertical-align:-1px;border:1px solid #0006}`;document.head.append(st)}
// 꾸미기 모드에서는 장원 맵 칸 누르기를 가로챈다 (걷기·대화 대신)
C.addEventListener('pointerdown',ev=>{if(!HS||!playing)return;if(hsWhy()){hsStop();return}ev.stopImmediatePropagation();ev.preventDefault();const r=C.getBoundingClientRect(),g=toGrid(ev.clientX-r.left,ev.clientY-r.top);hsTap(Math.floor(g.x),Math.floor(g.y))},true);
// 고른 것 테두리
function hsOutline(x0,y0,x1,y1,col){const a=toScreen(x0,y0),b=toScreen(x1,y0),c=toScreen(x1,y1),d=toScreen(x0,y1);ctx.save();ctx.strokeStyle=col;ctx.lineWidth=2.5;ctx.setLineDash([6,4]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath();ctx.stroke();ctx.restore()}
hook('drawTop',()=>{if(!HS||!HS.sel)return;const L=hsLayOf(estOf());if(!L)return;const s=HS.sel;
  if(s.t==='b'){const b=L.builds[s.i];if(b){hsOutline(b.x,b.y,b.x+b.w,b.y+b.h,'#e0b850');if(b.door){const d=hsDoor(b);hsOutline(d.x,d.y,d.x+1,d.y+1,'#8fd08f')}}}else hsOutline(s.x,s.y,s.x+1,s.y+1,s.t==='d'?'#e0b850':'#8fd08f')});
hook('leaveRegion',c=>{if(HS&&estOf()&&c.to!==estId(estOf().town))hsStop()});
// 집사 창에 '장원 꾸미기'
hook('npcDlg',c=>{if(!c.n.estSteward||c.html==null||!estOf()||estOf().ruin&&!estOf().fixed)return;const w=hsWhy();c.html=`<div class="row2"><span class="note">장원 꾸미기: 전각 자리·양식·지붕·벽 색, 장식, 마당 바닥</span>${B('hsgo',w||'꾸미기',{d:!!w})}</div>`+c.html});
hook('sectAct',c=>{if(c.a!=='hsgo')return;c.done=true;c.r=false;hsStart()});
// 테스트·외부에서 양식 이름으로 번호 찾기
const HOUSING_FI=n=>HSD.forms.findIndex(f=>f[2]===n);
