// ================= 문파 창설 4마디: 개파대전 → 강호 공인 · 무림록 (동훈님 2026-11-29) =================
// 계획 문서 https://claude.ai/artifact/3xh6EKd2qud9wukSvm4vEB . 숫자는 data/estate.json ESTATE.fest
// - 현판을 걸고 제자가 fest.minDis명 이상이면 장원 집사에게 은자 fest.cost로 개파대전을 연다(장원 안에서).
// - 우호 이상(또는 같은 세력) 문파 fest.guests곳이 하객을 보내 마당에 선다. 시비꾼 셋이 차례로 비무를 청한다(fest.duel: 경지 차·생명·공격 배율).
//   이탈한 문주에게는 마지막 상대가 사문의 장로다. 비무라 목숨은 잃지 않는다. 자리를 fest.ring칸 넘게 벗어나면 진다.
// - 다 이기면 P.own.recog: 강호가 문파로 인정한다(명성 fest.fame). 무림록 '새로 선 문파'(G.lore.own)에 실려 윤회해도 남는다.
// - 지면 명성 fest.lose, 그해에는 다시 못 연다(P.own.festY).
// 테스트 tests/t204_kaepa.js
const KP=ESTATE.fest;
const kpYear=()=>Math.floor(realAge());
function kpWhy(){if(!estOf()||!estNamed())return'현판을 먼저 건다';if(P.own.recog)return'이미 강호가 인정한 문파다';if(estDis().length<KP.minDis)return`제자 ${KP.minDis}명이 있어야 한다`;
  if(P.own.festY===kpYear())return'올해는 이미 열었다. 해가 바뀌면 다시 연다';if(P.silver<KP.cost)return`은자 ${KP.cost} 필요`;if(REG!==estId(estOf().town))return'장원에서 연다';if(G.duel||P.own.fest)return'비무 중이다';return''}
function kpHtml(){if(!estNamed())return'';if(P.own.recog)return `<p class="note"><b class="gold">강호가 인정한 문파</b>다. 개파대전에서 시비꾼을 모두 꺾었다.</p>`;const w=kpWhy();
  return `<div class="row2"><span class="note">개파대전: 은자 ${KP.cost}로 잔치를 열고 하객을 맞는다. 시비꾼 셋을 비무로 꺾으면 강호가 문파로 인정하고 무림록에 실린다.${P.own&&P.own.mode==='ital'&&P.own.pamun?' <b class="bad">사문이 고수를 보낼 것이다.</b>':''}</span>${B('ekpfest',w||'개파대전 열기',{pri:1,d:!!w})}</div>`}
// 하객 문파: 같은 세력이나 우호 이상, 살아 있는 문파
function kpGuests(){const f=pfac(),L=Object.values(SECTS).filter(s=>s.id!=='cheonma'&&sectPop(s.id)>0&&(alFac(s.al)===f||repSect(s.id)>=REP.stage[2])&&!(P.own&&P.own.mode==='ital'&&P.own.samun===s.id));
  return L.sort((a,b)=>repSect(b.id)-repSect(a.id)).slice(0,KP.guests)}
function kpStart(){if(kpWhy())return false;P.silver-=KP.cost;P.own.festY=kpYear();const G2=kpGuests(),R=REGION(),S=estSize(),[x0,y0,x1]=S.yard;
  P.own.fest={i:0,guests:G2.map(s=>s.id)};R.npcs=R.npcs.filter(n=>!n.kpGuest);
  G2.forEach((s,i)=>{for(let k=0;k<2;k++)R.npcs.push({id:`kp_g${i}_${k}`,kpGuest:s.id,noTag:k?1:0,n:`${s.n} 하객`,x:(i%2?x1-1.5:x0+1.8)+(k?.0:0),y:y0+5+Math.floor(i/2)*3+k*1.1,fx:i%2?-1:1,fy:0,pal:(typeof sectPal==='function'&&sectPal(s.id,k?1:3,'검',{}))||masterPal(s)})});
  refreshNPCF();closePanels();showBanner('개파대전',P.sectName);
  log(`${P.sectName} 개파대전을 엽니다. ${G2.length?`${G2.map(s=>s.n).join('·')}에서 하객이 왔습니다.`:'하객은 오지 않았지만 고을 사람들이 몰려왔습니다.'} 시비꾼들이 비무를 청합니다.`,'xp');
  setTimeout(()=>{if(playing&&P.own&&P.own.fest)kpDuel()},1800);return true}
function kpFoe(i){const last=i===KP.duel.length-1,o=P.own,s=o.mode==='ital'&&o.pamun&&foundSamun();
  if(last&&s)return{n:KP.samunFoe.replace('{s}',s.n),sid:s.id};const foes=['정','사','마'].filter(f=>facFoe(f,pfac())),f=foes.length?foes[i%foes.length]:'사';
  return{n:KP.foes[i].replace('{f}',{정:'정파',사:'사파',마:'마교',관:'관부'}[f]||'강호'),fac:f}}
function kpDuel(){const F=P.own&&P.own.fest;if(!F||G.duel)return;const i=F.i,[dr,kh,ka]=KP.duel[i],r=clamp(realmIdx()+dr,0,6),es=eliteStat(r,kh,ka),foe=kpFoe(i),cls=pick(['검','도','창','권']);
  G.duel=true;G.kpDuel={i,x:P.x,y:P.y};for(const o of mobs)if(o.aggro){o.aggro=false;o.tgt=null}P.path=null;P.target=null;P.leap=null;P.hp=P.maxHp;P.qi=P.maxQi;
  let ex=P.x+2.4,ey=P.y;if(!walkAt(ex,ey)){ex=P.x-2.4;if(!walkAt(ex,ey)){ex=P.x;ey=P.y+2.4}}
  const e=mkMob(foe.n,ex,ey,{hp:es.hp,atk:es.atk,def:Math.round(2+r*1.5),hm:es.hm,sp:2.2,reach:cls==='창'?1.8:1.4,pal:'duelist',hostile:1,aggro:9,duelist:1});
  Object.assign(e,{hp:es.hp,maxHp:es.hp,atk:es.atk,hm:es.hm,duel:1,aggro:true,realm:r,wcls:cls,kpFoe:1,name:foe.n});
  if(foe.sid){e.d=Object.assign({},e.d,{pal:(typeof sectPal==='function'&&sectPal(foe.sid,3,cls,{}))||'duelist'});const a=SECTS[foe.sid].arts.find(q=>q.cls===cls&&!q.hi);if(a)e.art=a.id}
  mobs.push(e);P.target=e;showBanner(`개파대전 ${i+1}/${KP.duel.length}`,foe.n);
  log(foe.sid?`${foe.n}: "파문당한 자가 본문의 무공으로 문파를 연다고? 그 무공, 오늘 돌려받겠다."`:`${foe.n}: "새 문파라니, 실력부터 보자!"`,'info')}
function kpDuelEnd(win,e){const t=G.kpDuel,F=P.own&&P.own.fest;G.duel=false;G.kpDuel=null;mobs=mobs.filter(m=>!m.duel);P.target=null;if(!win)P.hp=Math.max(1,Math.round(P.maxHp*.3));if(!t||!F)return;
  if(!win){P.fame=Math.max(0,P.fame+KP.lose);log(`개파대전에서 졌습니다. 하객들이 혀를 차며 돌아갑니다. 명성 ${KP.lose}. 해가 바뀌면 다시 열 수 있습니다.`,'dmg');showBanner('개파대전 실패',P.sectName);kpClose();return}
  F.i++;if(F.i<KP.duel.length){log(`이겼습니다. 다음 시비꾼이 나섭니다. (${F.i}/${KP.duel.length})`,'xp');setTimeout(()=>{if(playing&&P.own&&P.own.fest)kpDuel()},2200);return}
  P.own.recog=1;P.fame+=KP.fame;const L=loreD();L.own=L.own||[];L.own.push({n:P.sectName,by:P.name,life:G.lives||1,town:estTownName(estOf().town),y:kpYear(),tag:typeof foundTag==='function'?foundTag():''});
  showBanner('강호 공인',`${P.sectName}이(가) 문파로 섰다`);log(`시비꾼을 모두 꺾었습니다. 하객들이 잔을 들어 ${P.sectName}의 개파를 축하합니다. 이제 강호가 인정한 문파입니다. 명성 +${KP.fame}`,'xp');
  feat(`개파대전에서 시비꾼을 모두 꺾고 ${P.sectName}을(를) 강호에 세웠다`);kpClose()}
function kpClose(){if(P.own)P.own.fest=null;const R=REGIONS[estOf()?estId(estOf().town):''];if(R){R.npcs=R.npcs.filter(n=>!n.kpGuest);if(REG===estId(estOf().town))refreshNPCF()}}
hook('tick',()=>{const t=G.kpDuel;if(!t||!P||!playing)return;if(Math.hypot(P.x-t.x,P.y-t.y)>KP.ring){log('비무 자리를 벗어나 졌습니다.','dmg');duelEnd(false)}});
hook('leaveRegion',()=>{if(P&&P.own&&P.own.fest&&!G.duel){P.own.fest=null;kpClose()}});
hook('afterLoad',()=>{if(P&&P.own&&P.own.fest)P.own.fest=null;if(G.kpDuel){G.kpDuel=null;G.duel=false}});
hook('sectAct',c=>{if(c.a!=='ekpfest')return;c.done=true;c.r=true;kpStart()});
hook('npcDlg',c=>{if(c.html==null&&c.n.kpGuest){const s=SECTS[c.n.kpGuest];c.html=`<p class="note">"${s.n}을(를) 대신해 축하하러 왔소. ${esc(P.sectName)}의 앞날에 강호의 복이 있기를."</p>`}});
// 무림록: 새로 선 문파 (윤회해도 남는다)
function kpLoreHtml(){const L=(loreD().own||[]);if(!L.length)return'';
  return `<div class="card"><h4>새로 선 문파 <small class="dim">개파대전을 이겨 강호가 인정한 문파</small></h4><div class="list">${L.slice().reverse().map(o=>`<div class="it"><div><b>${esc(o.n)}</b> <small class="dim">${o.life}번째 생</small><span>개파조사 ${esc(o.by)} · ${esc(o.town)}${o.tag?` · ${esc(o.tag)}`:''}</span></div></div>`).join('')}</div></div>`}
