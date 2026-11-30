// ================= 문파 창설 5마디 끝: 장원 증축 · 제자 파견 · 멸문 폐허 인수 (동훈님 2026-11-29) =================
// 숫자는 data/estate.json (ESTATE.up·send·ruin)
// - 증축: 장원 집사에게 ESTATE.up[크기].price를 치르면 해가 바뀔 때 다음 크기로 (공사 한 해). P.own.est.build={to}
// - 파견: 장원에 남은 제자를 강호 일로 보낸다. d.away=돌아올 나이. 돌아오면 은자 send.silver×단계, 명성 send.fame×단계, 경험 send.xp.
//   send.risk 확률(자질 상은 절반)로 다쳐서 빈손으로 돌아온다.
// - 폐허 인수: 고을이 있는 성(省)에 멸문한 문파(인원 0, 천마신교 빼고)가 있으면 토지 관리인이 그 옛터를 ruin.price에 판다(크기 ruin.size).
//   목재·광석(ruin.mats)과 은자 ruin.silver로 복구해야 현판을 건다. 복구하면 무너진 장경각에서 그 문파 일반 무공 비급(첫 초식) 한 권이 나온다.
// 테스트 tests/t205_estate3.js
// ---- 증축 ----
function estUpWhy(){const e=estOf(),u=e&&ESTATE.up[e.size];if(!u)return'더 넓힐 수 없다';if(e.build)return'공사 중';if(P.silver<u.price)return`은자 ${u.price} 필요`;return''}
function estUpHtml(){const e=estOf(),u=e&&ESTATE.up[e.size];if(!u)return'';const S=ESTATE.size[u.to];
  if(e.build)return `<p class="note">${S.n}(으)로 넓히는 공사 중이다. 해가 바뀌면 끝난다.</p>`;const w=estUpWhy();
  return `<div class="row2"><span class="note">증축: ${S.n} · 제자 ${S.cap}명 · ${S.builds.filter(b=>b.door).map(b=>b.n).join('·')} (공사 한 해)</span>${B('eup',w||`넓힌다 · 은자 ${u.price}`,{d:!!w})}</div>`}
function estUp(){if(estUpWhy())return false;const e=estOf(),u=ESTATE.up[e.size];P.silver-=u.price;e.build={to:u.to};
  log(`${estName()}을(를) ${ESTATE.size[u.to].n}(으)로 넓히는 공사를 시작했습니다. 해가 바뀌면 끝납니다.`,'info');return true}
function estUpDone(){const e=estOf();if(!e||!e.build)return false;e.size=e.build.to;delete e.build;const here=REG===estId(e.town);estBuild();
  log(`공사가 끝나 ${estName()}이(가) ${ESTATE.size[e.size].n}이(가) 되었습니다.`,'xp');showBanner('증축',ESTATE.size[e.size].n);
  if(here)enterRegion(estId(e.town),20.5,36.2);return true}
// ---- 파견 ----
const estSendBtn=d=>B('esend:'+d.id,'강호 일로 보낸다');
function estSend(id){const d=estDis().find(q=>q.id===+id);if(!d||d.go||d.away)return false;d.away=realAge()+ESTATE.send.t;estSync();
  log(`${d.name}을(를) 강호 일로 내보냈습니다. 석 달쯤 뒤에 돌아옵니다.`,'info');return true}
function estBack(){if(!P||!P.own)return;const S=ESTATE.send,now=realAge();
  for(const d of estDis()){if(!d.away||now<d.away)continue;delete d.away;
    if(Math.random()<S.risk*(d.q===2?.5:1)){log(`${d.name}이(가) 다쳐서 빈손으로 돌아왔습니다.`,'dmg');continue}
    const sv=S.silver*d.lv,fm=S.fame*d.lv;P.silver+=sv;P.fame+=fm;estXp(d,S.xp);log(`${d.name}이(가) 강호 일을 마치고 돌아왔습니다. 은자 +${sv} · 명성 +${fm}`,'xp')}
  estSync()}
let EST_BT=0;
hook('tick',dt=>{if(!P||!P.own||!P.own.dis)return;EST_BT+=dt;if(EST_BT<1)return;EST_BT=0;estBack()});
// ---- 폐허 인수 ----
function estRuinList(t){const k=provOf(t),p=k&&PROV[k];if(!p)return[];return p.sects.filter(sid=>SECTS[sid]&&sid!=='cheonma'&&sectPop(sid)<=0)}
function estRuinRows(t){const L=estRuinList(t);if(!L.length)return'';const R=ESTATE.ruin,S=ESTATE.size[R.size];
  return L.map(sid=>{const w=P.sect!=='own'?'자기 문파를 세운 문주만 산다':estOf()?'이미 장원이 있다':P.silver<R.price?`은자 ${R.price} 필요`:'';
    return `<div class="it"><div><b>${esc(SECTS[sid].n)} 옛터</b><span>은자 ${R.price} · 무너진 ${S.n} · 목재 ${R.mats.목재}·광석 ${R.mats.광석}·은자 ${R.silver}로 고쳐야 쓴다</span></div><div class="ib">${B('eruin:'+t+':'+sid,w||'산다',{d:!!w})}</div></div>`}).join('')}
function estRuinBuy(t,sid){const R=ESTATE.ruin;if(P.sect!=='own'||estOf()||P.silver<R.price||!estRuinList(t).includes(sid))return false;P.silver-=R.price;
  P.own.est={town:t,size:R.size,ruin:sid,y:Math.floor(realAge())};estBuild();log(`${SECTS[sid].n}의 옛터를 샀습니다. 고을 북쪽 길로 가서 장원 집사와 복구하세요.`,'xp');showBanner('옛터',SECTS[sid].n);return true}
const estRuinWhy=()=>{const R=ESTATE.ruin;if(!hasMats(R.mats))return`목재 ${R.mats.목재}·광석 ${R.mats.광석} 필요`;if(P.silver<R.silver)return`은자 ${R.silver} 필요`;return''};
function estRuinHtml(){const e=estOf(),R=ESTATE.ruin,w=estRuinWhy();
  return `<p class="note">"${esc(SECTS[e.ruin].n)}이 무너진 자리입니다. 담과 전각을 고쳐야 현판을 걸 수 있습니다. 무너진 장경각 밑에 무언가 묻혀 있을지도 모르지요."</p><div class="row2"><span class="note">복구: 목재 ${P.mats.목재||0}/${R.mats.목재} · 광석 ${P.mats.광석||0}/${R.mats.광석} · 은자 ${R.silver}</span>${B('efix',w||'고친다',{pri:1,d:!!w})}</div>`}
function estRuinFix(){const e=estOf();if(!e||!e.ruin||e.fixed||estRuinWhy())return false;const R=ESTATE.ruin;useMats(R.mats);P.silver-=R.silver;e.fixed=1;
  const here=REG===estId(e.town);estBuild();const s=SECTS[e.ruin],arts=s.arts.filter(a=>!a.hi&&ARTS[a.id]),a=arts.length?pick(arts):null;
  log(`${s.n} 옛터를 고쳤습니다. 이제 현판을 걸 수 있습니다.`,'xp');showBanner('복구',`${s.n} 옛터`);
  if(a){const it=mkBook(a.id,0);giveItem(it);log(`무너진 장경각에서 [${it.name}]이(가) 나왔습니다.`,'xp');e.book=a.id}
  if(here)enterRegion(estId(e.town),20.5,36.2);return true}
hook('newYear',()=>{estUpDone()});
hook('sectAct',c=>{if(!/^(eup|esend|eruin|efix)$/.test(c.a))return;c.done=true;c.r=true;
  if(c.a==='eup')estUp();else if(c.a==='esend')estSend(c.x);else if(c.a==='eruin')estRuinBuy(c.x,c.y);else estRuinFix()});
// ---- 역참에서 장원으로 바로 (동훈님 2026-11-30 "장원을 구매후 역참에서 장원으로 바로 이동 추가해줘") ----
// 역참 마부 창 맨 위 '내 문파' 칸에 장원 줄. 삯은 문파 본산과 같은 POST_FEE, 내리는 곳은 장원 대문 앞(고을에서 들어올 때와 같은 자리)
function estPostRow(){const e=estOf();if(!e)return'';const id=estId(e.town),here=REG===id;
  return `<h4 style="margin:0">내 문파</h4><div class="list"><div class="it"><div>${esc(estName())}<span>${estTownName(e.town)} 북쪽 · ${ESTATE.size[e.size].n}${e.ruin&&!e.fixed?' · 고치는 중':''}</span></div><div class="ib">${here?'<small class="dim">여기</small>':B('goto:'+id,`가기 · 은자 ${POST_FEE}`,{d:P.silver<POST_FEE})}</div></div></div>`}
{const pd=postDlg;postDlg=function(){const h=pd(),r=estPostRow();if(!r)return h;const i=h.indexOf('</p>');return i<0?r+h:h.slice(0,i+4)+r+h.slice(i+4)}}
{const pg=postGo;postGo=function(id){const e=estOf();if(!e||id!==estId(e.town))return pg(id);if(REG===id)return;estBuild();
  if(P.silver<POST_FEE){log('은자가 모자랍니다.','info');return}P.silver-=POST_FEE;closePanels();log(`역참 말을 타고 ${estName()}(으)로 갑니다. (은자 -${POST_FEE})`,'sys');travel({to:id,tx:20.5,ty:36.2})}}
// ---- 본채 = 문주 부부의 거처 (동훈님 2026-11-30 "배우자가 장원으로 이전하고 나서 집처럼 같이 지낼곳이 필요") ----
// 본채 안에 침상·궤짝·탁자(data/estate.json ESTATE.home). 곁에서 '집' 단추 → 쉬기·창고(개봉 집·전장과 같은 창고). 배우자는 마당 본채 앞과 본채 안에서 기다린다
function estHomeId(){const e=estOf();if(!e||e.ruin&&!e.fixed)return null;const S=estSize(),bi=S?S.builds.findIndex(b=>b.k==='main'):-1;return bi<0?null:hallId(estId(e.town),bi)}
const estHomeIn=()=>!!(P&&REG&&REG===estHomeId());
function estHomeUse(){let d=99;for(const[x,y]of ESTATE.home.use)d=Math.min(d,Math.hypot(x-P.x,y-P.y));return d}
