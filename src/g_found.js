// ================= 문파 창설 1마디: 사문과 정리 — 출사·이탈·낭인 (동훈님 2026-11-29) =================
// 동훈님: "문파 창설을 하게 되면 기존 문파에서 배우던 무공이나 관계가 어떻게 되는거야?" → 예전에는 소속만 'own'으로 바뀌고 아무 일도 없었다.
// 카드 답 '출사·이탈 두 길 다'. 계획 문서 https://claude.ai/artifact/3xh6EKd2qud9wukSvm4vEB , 숫자는 data/found.json (GD.FOUND)
// - 출사: 본산 장문인 앞에서 청한다. 직위 FOUND.chul.rank 이상 + 공적 FOUND.chul.merit 반납. 사문 우호 바탕이 FOUND.chul.base로 남고 'OO파 방계'가 된다.
//   천마신교는 하산을 허락하지 않는다 (이탈뿐).
// - 이탈: 어디서든. 조건 없음. 사문 원한(FOUND.ital), 파문, 들고 있던 사문 임무는 사라진다.
//   사문 원한(repOwn)이 FOUND.ital.stopAt 아래이고 사문이 살아 있는 동안 해마다 사문의 무공 회수조가 쫓아온다(e.hunt, 맵을 따라온다).
//   원한은 해마다 10%씩 옅어지고 예물로도 풀 수 있다. 풀리면 파문이 거두어진다.
// - 낭인: 문파가 없으면 명성 FOUND.nangFame으로 바로 개파한다.
// - 배운 무공은 어느 길이든 그대로 남는다. 사문 고급 무공의 다음 초식·사부 가르침은 제자만 받으므로 멈춘다.
// - 내 문파의 세력(pfac)은 P.own.fac: 출사·이탈은 사문 세력, 마교에서 이탈하면 사파(FOUND.maToSa), 낭인은 타고난 성향.
// 기록 P.own={mode:'chul'|'ital'|'nang', samun, fac, y, pamun}. 예전 저장의 'own'은 P.own이 없다(타고난 성향, 예전 그대로).
// 테스트 tests/t201_found.js
const FOUND=GD.FOUND||{realm:3,fame:150,nangFame:200,fameUp:20,chul:{rank:2,merit:300,base:40},ital:{fac:-10,sect:-60,stopAt:-20,squad:3,delay:2500},maToSa:true};
let FOUND_ASK=null;   // 확인을 기다리는 길 ('chul'|'ital'|'nang')
const FOUND_N={chul:'출사',ital:'이탈',nang:'낭인 개파'};
const foundSamun=()=>P&&P.own&&P.own.samun&&SECTS[P.own.samun]?SECTS[P.own.samun]:null;
// 출사한 사문은 바탕 우호도가 내 문파(50)와 같은 세력(30) 사이 (g_rep.js repSect가 부른다)
const samunBase=sid=>P&&P.sect==='own'&&P.own&&P.own.mode==='chul'&&P.own.samun===sid?FOUND.chul.base:null;
function foundTag(){const o=P&&P.own,s=foundSamun();if(!o||!o.mode)return'';if(o.mode==='chul'&&s)return`${s.n} 방계`;if(o.mode==='ital'&&s)return o.pamun?`${s.n}에서 파문`:`${s.n}에서 이탈`;return'자수성가'}
// 자격: 경지·명성. 길마다 더 붙는 조건은 foundWhy
function foundWhy(mode){if(!P)return'';if(P.sect==='own')return'이미 문주다';
  if(realmIdx()<FOUND.realm)return`${rk(FOUND.realm)} 이상이어야 한다`;
  const s=P.sect&&SECTS[P.sect];
  if(mode==='nang'){if(s)return'문파에 속해 있다';if(P.fame<FOUND.nangFame)return`명성 ${FOUND.nangFame} 필요`;return''}
  if(!s)return'문파에 속해 있지 않다';if(P.fame<FOUND.fame)return`명성 ${FOUND.fame} 필요`;
  if(mode==='chul'){if(s.id==='cheonma')return'본교는 하산을 허락하지 않는다';if(rankIdx(s.id)<FOUND.chul.rank)return`${rankName(s.id,FOUND.chul.rank)} 이상이어야 한다`;
    if((P.merit[s.id]||0)<FOUND.chul.merit)return`공적 ${FOUND.chul.merit} 필요`}
  return''}
function foundAskRow(mode){const s=P.sect&&SECTS[P.sect];
  const t=mode==='chul'?`${masterTitle(s)}에게 공적 ${FOUND.chul.merit}을(를) 바치고 출사를 청한다. ${s.n} 방계로 남아 사문과 우호를 지킨다. 익힌 무공은 그대로 남지만 고급 무공의 다음 초식과 사부의 가르침은 더 받지 못한다.`
    :mode==='ital'?`허락 없이 ${s.n}을(를) 떠난다. <b class="bad">파문당하고 사문이 원수가 되며, 원한이 풀릴 때까지 해마다 무공 회수조가 쫓아온다.</b> 들고 있던 ${s.n} 임무도 사라진다. 익힌 무공은 그대로 남는다.`
    :`문파 없이 홀로 일가를 이룬다.`;
  return `<div class="row2"><span class="note"><b>${FOUND_N[mode]}</b>: ${t} 그 뒤 장원을 사고 현판을 걸면 제자를 받는다. 정말 개파할까?</span>${B('fgo:'+mode,'개파한다',{pri:1})}${B('fno','그만둔다')}</div>`}
// 본산 장문인 창(sectDetail)의 제자 칸 밑: 출사 청하기
function foundHqHtml(s,hq){if(!P||P.sect!==s.id||!hq)return'';if(FOUND_ASK==='chul')return foundAskRow('chul');
  const w=foundWhy('chul');if(w&&realmIdx()<FOUND.realm)return'';
  return `<div class="row2"><span class="note">출사: ${rankName(s.id,FOUND.chul.rank)} 이상, 공적 ${FOUND.chul.merit}을(를) 바치면 ${masterTitle(s)}의 허락을 받아 하산해 자기 문파를 세운다.</span>${B('fask:chul',w||'출사를 청한다',{d:!!w})}</div>`}
// 맹 창 아래 (g_sect.js ownSectHtml이 부른다)
function foundHtml(){const s=P.sect&&SECTS[P.sect];if(FOUND_ASK&&FOUND_ASK!=='chul')return foundAskRow(FOUND_ASK);
  if(!s){const w=foundWhy('nang');return `<div class="row2"><span class="note">절정 이상, 명성 ${FOUND.nangFame}이면 문파 없이도 자기 문파를 세울 수 있다.</span>${B('fask:nang',w&&realmIdx()>=FOUND.realm?w:'문파 창설',{d:!!w})}</div>`}
  const wi=foundWhy('ital');
  return `<div class="row2"><span class="note">절정 이상, 명성 ${FOUND.fame}이면 자기 문파를 세울 수 있다. 사문의 허락을 받는 출사는 본산 ${hqPlace(s)}의 ${masterTitle(s)}에게 청하고, 허락 없이 떠나면 파문이다.</span>${B('fask:ital',wi||'이탈해 개파',{d:!!wi})}</div>`}
function foundGo(mode){if(foundWhy(mode))return false;
  const s=P.sect&&SECTS[P.sect],f=s?alFac(s.al):P.side;
  if(mode==='chul'){P.merit[s.id]-=FOUND.chul.merit;P.own={mode,samun:s.id,fac:f,y:Math.floor(realAge())};
    log(`${masterTitle(s)}이(가) 출사를 허락했습니다. "${s.n}의 이름을 더럽히지 마라." 이제 ${s.n} 방계입니다.`,'xp')}
  else if(mode==='ital'){P.own={mode,samun:s.id,fac:f==='마'&&FOUND.maToSa?'사':f,y:Math.floor(realAge()),pamun:1};
    if(typeof repAdd==='function')repAdd(s.id,FOUND.ital.fac,FOUND.ital.sect);
    const n0=P.quests.length;P.quests=P.quests.filter(q=>q.sect!==s.id);
    log(`허락 없이 ${s.n}을(를) 떠났습니다. ${s.n}이(가) 파문을 선고했습니다.${n0>P.quests.length?` 들고 있던 ${s.n} 임무는 사라졌습니다.`:''} 사문의 무공을 거두러 회수조가 올 것입니다.`,'dmg');
    showBanner('파문',`${s.n}이(가) 등을 돌렸다`)}
  else P.own={mode,samun:null,fac:P.side,y:Math.floor(realAge())};
  P.sect='own';P.sectName='개파 준비 중';P.own.named=0;P.own.dis=[];P.fame+=FOUND.fameUp;   // 이름은 장원에 현판을 걸 때 (g_estate.js)
  log(`개파를 결심했습니다. 성도·고을 관아의 토지 관리인에게서 장원을 사고, 장원에 현판을 걸면 제자를 받을 수 있습니다.`,'xp');if(mode!=='ital')showBanner('개파 결심',s?`${s.n}을(를) 떠나 일가를 이룬다`:'홀로 일가를 이룬다');
  feat(`${s?`${s.n}을(를) ${mode==='chul'?'출사해':'이탈해'} `:''}자기 문파를 세우기로 했다`);return true}
hook('sectAct',c=>{if(!/^(fask|fgo|fno)$/.test(c.a))return;c.done=true;c.r=true;
  if(c.a==='fask'){if(!foundWhy(c.x))FOUND_ASK=c.x}else if(c.a==='fno')FOUND_ASK=null;else{const m=FOUND_ASK;FOUND_ASK=null;if(m===c.x)foundGo(m)}});
hook('panelOpen',()=>{FOUND_ASK=null});
// 무공 회수조: 사문 무인 FOUND.ital.squad명 (마지막이 고수). 사문 본산 안에서는 오지 않는다(거기선 문파원이 이미 원수다)
function samunSquad(){const s=foundSamun();if(!s||!P.own.pamun||!REGION()||G.duel||(REGIONS[REG]&&REGIONS[REG].hq===s.id)||(typeof sectRegs==='function'&&sectRegs(s.id).includes(REG)))return 0;
  let made=0;const n=typeof diffSquad==='function'?diffSquad(FOUND.ital.squad):FOUND.ital.squad,f=alFac(s.al);
  for(let i=0;i<60&&made<n;i++){const a=Math.random()*Math.PI*2,r=6+Math.random()*3,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(!walkAt(x,y))continue;
    const e=mkFac(f,made===n-1?1:0,x,y,s.id);e.aggro=true;e.angry=1;e.hunt=1;e.samun=s.id;mobs.push(e);made++}
  if(made){showBanner('회수조',`${s.n}이(가) 사문의 무공을 거두러 왔다`);log(`${s.n}의 무공 회수조 ${made}명이 나타났습니다. "파문된 자가 본문의 무공을 쓰게 둘 수는 없다!"`,'dmg')}return made}
hook('newYear',()=>{const s=foundSamun();if(!s||!P.own.pamun)return;
  if(typeof sectPop==='function'&&sectPop(s.id)<=0){P.own.pamun=0;log(`${s.n}이(가) 무너져 파문도 회수조도 끝났습니다.`,'info');return}
  if(typeof repOwn==='function'&&repOwn(s.id)>=FOUND.ital.stopAt){P.own.pamun=0;log(`세월이 흘러 ${s.n}이(가) 파문을 거두었습니다. 더는 회수조가 오지 않습니다.`,'xp');return}
  setTimeout(()=>{if(playing&&P&&P.own&&P.own.pamun)samunSquad()},FOUND.ital.delay)});
