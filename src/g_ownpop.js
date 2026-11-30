// ================= 내 문파를 강호 인원표·세력 힘에 넣기 (동훈님 2026-11-30 "내 문파 강호 인원표나 세력 힘에 잡히게 해줘") =================
// 숫자는 data/estate.json ESTATE.pow. 현판을 건 뒤부터 잡힌다. 문파는 SECTS에 없으니(맵·본산이 없다) g_pop의 표와 셈에 따로 끼워 넣는다.
// - 인원(ownPop) = 제자 수 + 문주 1. 문파 인원표(popCard)에 '내 문파' 줄로 나온다(순위 안이면 그 자리, 아니면 맨 아래).
// - 세력 힘 몫(ownStr) = (제자마다 1+(단계-1)×lvK + 문주 lead+경지×leadRealm) × (1+개파 무공 artQ·고급 hiQ) × (공인 recog) × mul.
//   facStrength(f)가 P.own.fac 세력에 더한다(기준값에는 넣지 않아 그만큼 세력 힘이 오른다). 제자가 들고 나거나 해가 바뀌면 popSync.
// 테스트 tests/t214_ownpop.js
const OWNP=ESTATE.pow;
const ownOn=()=>!!(P&&P.sect==='own'&&P.own&&P.own.named&&estOf());
const ownPop=()=>ownOn()?estDis().length+1:0;
function ownQ(){let q=0;for(const id of estArts()){const s=typeof artSect==='function'&&artSect(id),m=s&&s.arts.find(a=>a.id===id);q+=(m&&m.hi||ARTS[id]&&ARTS[id].sabu)?OWNP.hiQ:OWNP.artQ}return q}
function ownStr(){if(!ownOn())return 0;let v=OWNP.lead+(P.realm||0)*OWNP.leadRealm;for(const d of estDis())v+=1+(d.lv-1)*OWNP.lvK;return v*(1+ownQ())*(P.own.recog?OWNP.recog:1)*(OWNP.mul||1)}
// 세력 힘에 보탠 몫 (정세 창 표시용): 내 문파를 뺀 힘과의 차
function ownPowAdd(){const f=P&&P.own&&P.own.fac,w=G.W;if(!ownOn()||!w||!FAC4.includes(f))return 0;const b=facStrength(f,true);if(!b)return 0;
  const without=STORY.INIT.pow[f]*(facStrength(f)-ownStr())/b;return Math.round((Math.min(100,w.pow[f])-Math.min(100,without))*10)/10}
function ownPopRow(){if(!ownOn())return'';const f=P.own.fac,D=estDis(),top=D.reduce((m,d)=>Math.max(m,d.lv),0),add=ownPowAdd();
  return `<div class="it"><div><b class="gold">${esc(P.sectName)}</b> <small class="dim">${FAC4N[f]||''} · 내 문파</small> <b class="num">${ownPop()}</b><span>제자 ${D.length}명 · ${ESTATE.size[estOf().size].n}${top?` · 가장 높은 제자 ${estRank({lv:top}).split(' · ')[0]}`:''}${P.own.recog?' · 강호 공인':''} · ${FAC4N[f]||''} 세력 힘 +${add}</span></div></div>`}
// 인원표에 끼워 넣기: 순위(인원 수)대로 자리를 찾는다
{const pc=popCard;popCard=function(){const h=pc();if(!ownOn())return h;const row=ownPopRow(),n=ownPop(),L=h.split('<div class="it">');
  let at=L.length;for(let i=1;i<L.length;i++){const m=/<b class="num[^"]*">(\d+)<\/b>/.exec(L[i]);if(m&&+m[1]<n){at=i;break}}
  if(at===L.length){const j=h.indexOf('</div>\n    <p class="note">기준 인원');return (j<0?h+row:h.slice(0,j)+row+h.slice(j)).replace('상위 12 ·','상위 12 + 내 문파 ·')}
  L.splice(at,0,row.slice('<div class="it">'.length));return L.join('<div class="it">').replace('상위 12 ·','상위 12 + 내 문파 ·')}}
// 정세 창 세력의 힘 줄에 내 문파 몫
{const ps=pStory;pStory=function(){const h=ps(),add=ownPowAdd();if(!ownOn()||!add)return h;const f=P.own.fac,key=`${FAC4N[f]} <b class="num" style="color:${FACC[f]}">`,i=h.indexOf('<p style="margin:6px 0 2px">'+key);if(i<0)return h;
  const e=h.indexOf('</small></p>',i);return e<0?h:h.slice(0,e)+` · ${esc(P.sectName)} +${add}`+h.slice(e)}}
// 제자가 들고 날 때마다 세력 힘을 다시 셈한다
{const r=estRecruit;estRecruit=function(k){const v=r(k);if(v)popSync();return v}}
{const h=estHyeon;estHyeon=function(){const v=h();if(v)popSync();return v}}
hook('newYear',()=>{if(ownOn())popSync()});
hook('afterLoad',()=>{if(ownOn())popSync()});
