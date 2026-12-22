// ================= 그림풍 UI (2026-12-22 동훈님 "마지막으로 ui들 작업하자") =================
// 둥근 단추·탭·얼굴 그림 한 장(assets/paint/ui.webp, 5×4칸)을 CSS 배경으로 쓴다. 크기·자리·동작은 그대로이고 모양만 바꾼다. 스타일은 g_head.html의 body.uip
// ?gfx=old면 예전 갈색 UI 그대로
const UIC={남:0,여:1,판:2,공격:3,강제:4,경공:5,보법:6,필살:7,운기:8,대화:9,금창약:10,소환단:11,무공:12,행낭:13,임무:14,수련:15,동료:16,생활:17,지도:18,인물:19};
const uiPos=k=>{const i=UIC[k];return`${i%5*25}% ${Math.floor(i/5)*100/3}%`};
function uiPaint(){if(!VISTA.on||!PAINTSRC.ui)return;const B=document.body,R=document.documentElement.style;
  R.setProperty('--uia',`url(${PAINTSRC.ui})`);delete PAINTSRC.ui;if(PAINT.vista)R.setProperty('--uibg',`url(${PAINT.vista.src})`);B.classList.add('uip');
  /** @type {[string,string][]} */
  const M=[['t_atk','공격'],['t_force','강제'],['t_leap','경공'],['t_step','보법'],['t_ult','필살'],['t_med','운기'],['ts_gc','금창약'],['ts_sh','소환단'],['tb_char','인물'],['tb_arts','무공'],['tb_bag','행낭'],['tb_quest','임무'],['tb_train','수련'],['tb_ally','동료'],['tb_life','생활'],['tb_world','지도'],['tb_story','판'],['tb_hist','판'],['tmenu','판'],['t_spec','판'],['t_ctx','판']];
  for(const[id,k]of M){const e=$(id);if(e){e.style.setProperty('--up',uiPos(k));e.classList.add(k==='판'?'uib':'uii')}}
  const f=document.createElement('i');f.id='pface';f.setAttribute('aria-hidden','true');$('pstat').prepend(f)}
uiPaint();
// 얼굴은 성별대로
let _uiSex='';
function uiFace(){const f=document.getElementById('pface');if(!f||!P)return;const s=P.sex==='f'?'여':'남';if(s!==_uiSex){_uiSex=s;f.style.setProperty('--up',uiPos(s))}}
hook('tick',uiFace);
