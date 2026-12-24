// ================= 그림풍 UI (2026-12-22 동훈님 "마지막으로 ui들 작업하자") =================
// 둥근 단추·탭·얼굴 그림 한 장(assets/paint/ui.webp, 5×4칸)을 CSS 배경으로 쓴다. 크기·자리·동작은 그대로이고 모양만 바꾼다. 스타일은 g_head.html의 body.uip
// ?gfx=old면 예전 갈색 UI 그대로
const UIC={남:0,여:1,판:2,공격:3,강제:4,경공:5,보법:6,필살:7,운기:8,대화:9,금창약:10,소환단:11,무공:12,행낭:13,임무:14,수련:15,동료:16,생활:17,지도:18,인물:19};
const uiPos=k=>{const i=UIC[k];return`${i%5*25}% ${Math.floor(i/5)*100/3}%`};
// 그림을 CSS 변수로 건다. data: 주소를 그대로 넣으면 var()를 쓰는 요소마다 긴 글이 복사돼 메모리가 늘어(결전장 +20MB) 짧은 blob: 주소로 바꾼다. blob 그림을 막는 곳이면 data: 그대로
function uiVar(name,src){const R=document.documentElement.style;let u='';try{const s=atob(src.slice(src.indexOf(',')+1)),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);u=URL.createObjectURL(new Blob([a],{type:'image/webp'}))}catch(e){}
  if(!u){R.setProperty(name,`url(${src})`);return}
  UIURL[name.slice(2)]=u;R.setProperty(name,`url(${u})`);if(name==='--uia'){const t=new Image();t.onerror=()=>{for(const k in UIKEEP){R.setProperty('--'+k,`url(${UIKEEP[k]})`);UIURL[k]=UIKEEP[k]}};t.onload=()=>{UIKEEP={}};t.src=u}}
// 늘 떠 있는 단추(조작 단추·탭)는 큰 그림판을 배경으로 쓰지 않고 제 칸만 작은 그림으로 구워 건다: 큰 판 석 장이 단추 크기마다 따로 풀려 메모리가 25MB쯤 늘던 것 (2026-12-23)
const UIURL={};let UIKEEP={};
// 겹: [판, 칸 번호, 가로 칸, 세로 칸, 안쪽 여백(0~.5)]. 다 그린 뒤 요소의 --pic에 건다. 판 그림은 붙들지 않아 곧 놓인다
function uiBake(L,done){const need=[...new Set(L.flatMap(x=>x.layers.map(l=>l[0])))],im={};let n=need.length;
  for(const k of need){const t=new Image();im[k]=t;t.onload=t.onerror=()=>{if(--n)return;const c=document.createElement('canvas'),x=c.getContext('2d');
    for(const o of L){c.width=c.height=128;for(const[s,i,cs,rs,pad]of o.layers){const g=im[s];if(!g.naturalWidth)continue;const w=g.naturalWidth/cs,h=g.naturalHeight/rs,q=128*pad;x.shadowColor=pad?'#000':'transparent';x.shadowBlur=pad?5:0;x.drawImage(g,i%cs*w,Math.floor(i/cs)*h,w,h,q,q,128-2*q,128-2*q)}
      o.el.style.setProperty('--pic',`url(${c.toDataURL('image/webp',.86)})`)}
    c.width=c.height=0;if(done)done()};t.src=UIURL[k]||''}}
const figL=(k,pad)=>['icf',ICF[k],6,5,pad];
function uiPaint(){if(!VISTA.on||!PAINTSRC.ui)return;const B=document.body,R=document.documentElement.style;
  UIKEEP={uia:PAINTSRC.ui,icm:PAINTSRC.icm,icf:PAINTSRC.icf,ici:PAINTSRC.ici,doll:PAINTSRC.doll};uiVar('--uia',PAINTSRC.ui);delete PAINTSRC.ui;if(VISTA.on&&VSRC.vista)uiVar('--uibg',VSRC.vista);B.classList.add('uip');
  for(const k of['icm','icf','ici','doll']){uiVar('--'+k,PAINTSRC[k]);delete PAINTSRC[k]}
  /** @type {string[][]} */
  const M=[['t_atk','공격'],['t_force','강제'],['t_leap','경공'],['t_step','보법'],['t_ult','필살'],['t_med','운기'],['ts_gc','금창약'],['ts_sh','소환단'],['tb_char','인물'],['tb_arts','무공'],['tb_bag','행낭'],['tb_quest','임무'],['tb_train','수련'],['tb_ally','동료'],['tb_life','생활'],['tb_world','지도'],['tb_story','판','정세'],['tb_hist','판','강호사'],['tmenu','판','설정'],['t_spec','판','신공'],['t_ctx','판']];
  const bake=[];for(const[id,k,f]of M){const e=$(id);if(e){if(f){bake.push({el:e,layers:[figL(f,.02)]});e.classList.add('pfig')}e.style.setProperty('--up',uiPos(k));e.classList.add(k==='판'?'uib':'uii')}}
  for(const[id,k]of[['ts_bd','비도'],['ts_jh','점혈'],['ts_dk','독공'],['t_ride','승마']]){const e=$(id);if(e){bake.push({el:e,layers:[ICI[k]!=null?['ici',ICI[k],10,5,.02]:figL(k,.02)]});e.classList.add('tsp')}}
  uiBake(bake);
  const f=document.createElement('i');f.id='pface';f.setAttribute('aria-hidden','true');$('pstat').prepend(f)}
uiPaint();
// 얼굴은 성별대로
let _uiSex='';
function uiFace(){const f=document.getElementById('pface');if(!f||!P)return;const s=P.sex==='f'?'여':'남';if(s!==_uiSex){_uiSex=s;f.style.setProperty('--up',uiPos(s))}}
hook('tick',uiFace);
// 조작 단추 그림 = 지금 장착한 것 (2026-12-23 동훈님 "장착한 무공 심법 보법 경공에 따라 hud 오른쪽 하단의 조작 관련 ui의 아이콘이 변경되어야해"):
// 공격 = 무공(기운 바탕 + 병기), 필살 = 같은 무공 + 폭발, 운기 = 심법, 보법·경공 = 쓰는 것. 바뀔 때만 다시 건다
let _uiLoad='';
function uiLoadout(){if(!P||!icPaint())return;const key=[P.cur,P.sim,P.gkcur,P.bcur].join('|');if(key===_uiLoad)return;_uiLoad=key;
  const a=art(),s=simCur(),g=GGS[P.gkcur],b=BOBS[P.bcur],am=motifOf(a.n,a.el),af=artFig(a);
  const L=[],set=(id,f,m,burst)=>{const e=$(id);if(!e)return;e.classList.add('pic');e.dataset.pic=m+'·'+f;L.push({el:e,layers:[['icm',ICM[m],6,5,0],...(burst?[figL('폭발',.06)]:[]),figL(f,.1)]})};
  set('t_atk',af,am);set('t_ult',af,am,1);set('t_med','심법',motifOf(s.n,s.el));if(g)set('t_leap','경공',motifOf(g.n));if(b)set('t_step',bobFig(b),motifOf(b.n));uiBake(L)}
hook('tick',uiLoadout);
