// v320 아이콘 (동훈님 2026-12-17 "아이콘을 적용하는건? 무공이나 무기 등"): 글 대신 그림으로 알아보게.
// 모두 코드로 그린 32×32 SVG(선은 currentColor). icoBox(이름, 색)이 둥근 네모 틀에 넣어 준다. 색은 무공 색·물건 등급 색.
const ICO_P={
  검:'<path d="M25 4 27.5 4.5 28 7 13 22 10 19Z" fill="currentColor" fill-opacity=".35"/><path d="M8 17l7 7M10 22l-4 4M5 25l2 2"/>',
  도:'<path d="M26 4c1 6-4 13-13 18l-3-3C17 15 23 10 26 4Z" fill="currentColor" fill-opacity=".35"/><path d="M8 17l7 7M10 22l-4 4M5 25l2 2"/>',
  창:'<path d="M27 3l-2 6-3-3Z" fill="currentColor"/><path d="M23.5 7.5 6 25"/><path d="M21 10c-2 0-3 2-2 3s3 0 3-2" stroke-width="1.5"/>',
  봉:'<path d="M26 5 6 25"/><path d="M23 6l3 3M9 20l3 3M16 13l3 3" stroke-width="3"/>',
  권:'<path d="M9 14v-3a2 2 0 0 1 4 0v-1a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v1a2 2 0 0 1 3 2v5c0 5-3 8-8 8h-1c-4 0-6-3-6-6Z" fill="currentColor" fill-opacity=".3"/><path d="M13 11v4M17 11v4M21 12v3"/>',
  궁:'<path d="M9 4c10 4 10 20 0 24"/><path d="M9 4v24" stroke-width="1"/><path d="M5 16h22M24 13l3 3-3 3"/>',
  암:'<path d="M16 4l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" fill="currentColor" fill-opacity=".35"/><circle cx="16" cy="16" r="2"/>',
  예:'<path d="M26 5c-3 3-10 11-15 16" stroke-width="1.6"/><path d="M8 18l6 6M9 23l-4 4"/><path d="M20 12c2 3 5 4 7 3" stroke-width="1.2"/>',
  심법:'<circle cx="16" cy="16" r="11"/><path d="M16 5a5.5 5.5 0 0 1 0 11a5.5 5.5 0 0 0 0 11" /><circle cx="16" cy="10.5" r="1.6" fill="currentColor"/><circle cx="16" cy="21.5" r="1.6"/>',
  보법:'<path d="M9 21c-2-1-3-5-1-8s5-2 5 1-1 6-4 7Z" fill="currentColor" fill-opacity=".35"/><path d="M19 15c-2-1-3-5-1-8s5-2 5 1-1 6-4 7Z" fill="currentColor" fill-opacity=".35"/><path d="M8 25h3M18 19h3"/>',
  경공:'<path d="M24 5C14 6 8 13 7 26c4-5 9-8 15-9-4-1-7 0-10 2 3-6 8-10 12-14Z" fill="currentColor" fill-opacity=".3"/><path d="M7 26 18 13"/>',
  근력:'<path d="M6 22c2-6 6-9 10-9l2-5 4 1-1 6c3 1 5 4 5 7Z" fill="currentColor" fill-opacity=".3"/>',
  지구력:'<path d="M16 4l10 4v7c0 7-5 11-10 13-5-2-10-6-10-13V8Z" fill="currentColor" fill-opacity=".3"/>',
  민첩:'<path d="M18 3 7 18h8l-2 11 12-16h-8Z" fill="currentColor" fill-opacity=".35"/>',
  진기:'<circle cx="16" cy="16" r="6" fill="currentColor" fill-opacity=".35"/><path d="M16 4a12 12 0 0 1 12 12M16 28A12 12 0 0 1 4 16"/>',
  비급:'<path d="M7 5h15a3 3 0 0 1 3 3v19H10a3 3 0 0 1-3-3Z" fill="currentColor" fill-opacity=".25"/><path d="M7 24a3 3 0 0 1 3-3h15M13 9h7M13 13h7"/>',
  의복:'<path d="M11 5l5 4 5-4 6 4-3 5-2-1v14H10V13l-2 1-3-5Z" fill="currentColor" fill-opacity=".3"/><path d="M16 9v18"/>',
  장신구:'<circle cx="16" cy="18" r="7" fill="currentColor" fill-opacity=".3"/><circle cx="16" cy="18" r="2.5"/><path d="M16 11V5"/>',
  신발:'<path d="M9 5h7v12l8 4c2 1 3 3 3 5H6V17c0-6 3-8 3-12Z" fill="currentColor" fill-opacity=".3"/>',
  약:'<path d="M13 4h6v4l4 5v13H9V13l4-5Z" fill="currentColor" fill-opacity=".3"/><path d="M12 18h8M16 14v8"/>',
  단:'<circle cx="16" cy="17" r="9" fill="currentColor" fill-opacity=".35"/><path d="M11 13c2-2 5-2 7 0"/>',
  재료:'<path d="M10 9h12l3 17H7Z" fill="currentColor" fill-opacity=".3"/><path d="M12 9c0-3 8-3 8 0M10 6l3 3M22 6l-3 3"/>',
  요대:'<rect x="4" y="13" width="24" height="7" rx="2" fill="currentColor" fill-opacity=".3"/><rect x="13" y="11" width="6" height="11" rx="1"/>'};
// v330 HUD 단추 그림 (동훈님 2026-12-19 HUD 개편: 단추에 글 대신 그림 + 짧은 이름)
Object.assign(ICO_P,{
  필살:'<path d="M16 3c4 5 9 8 9 15a9 9 0 0 1-18 0c0-4 3-7 4-9 0 3 2 5 3 5 0-4-1-7 2-11Z" fill="currentColor" fill-opacity=".4"/>',
  운기:'<path d="M16 6c3 4 3 9 0 14-3-5-3-10 0-14Z" fill="currentColor" fill-opacity=".35"/><path d="M5 13c6 0 10 3 11 8-6 0-10-3-11-8ZM27 13c-6 0-10 3-11 8 6 0 10-3 11-8Z"/><path d="M6 26h20"/>',
  대화:'<path d="M5 7h22v13H13l-6 5v-5H5Z" fill="currentColor" fill-opacity=".25"/><path d="M10 12h12M10 16h8"/>',
  강제:'<path d="M6 6l14 14M26 6 12 20"/><path d="M18 22l4 4M14 22l-4 4M8 18l-3 3M24 18l3 3"/>',
  점혈:'<circle cx="16" cy="16" r="10" stroke-dasharray="3 3"/><circle cx="16" cy="16" r="3" fill="currentColor"/><path d="M16 3v5M16 24v5M3 16h5M24 16h5"/>',
  독공:'<path d="M16 4c5 7 8 11 8 15a8 8 0 0 1-16 0c0-4 3-8 8-15Z" fill="currentColor" fill-opacity=".35"/><path d="M12 19h2M18 19h2M13 23c2 1 4 1 6 0"/>',
  신공:'<circle cx="16" cy="16" r="5" fill="currentColor" fill-opacity=".45"/><path d="M16 3v5M16 24v5M3 16h5M24 16h5M7 7l3 3M22 22l3 3M25 7l-3 3M10 22l-3 3"/>',
  승마:'<path d="M8 26V17c0-6 4-10 10-11l3-3 1 4 4 4-2 3-4-1-2 4v9" fill="currentColor" fill-opacity=".25"/><path d="M8 20h10"/>',
  공격:'<path d="M25 4 27.5 4.5 28 7 13 22 10 19Z" fill="currentColor" fill-opacity=".35"/><path d="M8 17l7 7M10 22l-4 4M5 25l2 2"/>'});
const ICO_ALIAS={guard:'지구력',str:'근력',end:'지구력',agi:'민첩',qi:'진기',neigong:'심법',armor:'의복',acc:'장신구',boots:'신발',belt:'요대',경공비급:'비급',보법비급:'비급',기술서:'비급',낱장:'비급',신공장:'비급',비급함:'비급',설계도:'비급',weapon:'검',보법측면:'보법',장:'권',각:'권',조:'권',단도:'암',편:'암',은자:'재료'};
function icoSvg(k){const p=ICO_P[k]||ICO_P[ICO_ALIAS[k]]||ICO_P.재료;
  return `<svg viewBox="0 0 32 32" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`}
// ===== 그림 아이콘 (2026-12-23 동훈님 "아이템 및 무공 아이콘… 장착한 무공 심법 보법 경공에 따라 아이콘이 변경") =====
// 무공이 750가지라 하나씩 그리지 않고 겹친다: 기운 바탕(icm.webp, 이름·속성으로 고름) 위에 병기·몸놀림(icf.webp). 물건은 ici.webp에 하나씩.
// 그림은 g_uipaint.js가 CSS 변수(--icm·--icf·--ici)로 건다. body.uip가 아니면(?gfx=old) 위의 선 그림 그대로
const icIdx=s=>Object.fromEntries(s.split(' ').map((k,i)=>[k,i]));
const ICM=icIdx('태극 매화 구름 용 호랑이 학 연꽃 불꽃 파도 대나무 번개 얼음 달밤 태양 별 산 회오리 모래 독 피 마기 해골 늑대 뱀 소나무 철벽 금빛 귀영 봉황 거북');
const ICF=icIdx('검 도 창 봉 권 장 각 궁 암 예 단도 편 심법 경공 보법 보법측면 폭발 조 근력 지구력 민첩 진기 승마 점혈 독공 신공 정세 강호사 설정 등불');
const ICI=icIdx('의복 장신구 신발 요대 비급 경공비급 보법비급 기술서 낱장 신공장 비급함 설계도 약초 광석 목재 고기 가죽 잉어 쌀 보리 배추 목화 씨앗 매화침 벽력자 금창약 소환단 해독단 당가해독제 대환단 주먹밥 보리죽 고기볶음 잉어찜 공청석유 만년설삼 천년영지 청명단 혈룡과 철골삼 풍령과 자하주과 혈마단 흡정환 천마혈정 비도 회선표 독사침 은자 재료');
const ICO_PA={약:'금창약',단:'소환단',공격:'검',정혈:'천마혈정',볍씨:'씨앗',보리씨:'씨앗',배추씨:'씨앗',목화씨:'씨앗'};
const icPaint=()=>document.body.classList.contains('uip');
const cellPos=(i,c,r)=>`${i%c*100/(c-1)}% ${Math.floor(i/c)*100/(r-1)}%`;
// 이름 → 기운 바탕. 위에서부터 먼저 맞는 것. 문파·지명이 다른 뜻으로 걸리지 않게 차례가 중요하다 (파랑≠늑대, 청성≠별)
/** @type {[RegExp,string][]} */
const MOTIF=[[/파랑|노도|창해|해남|해룡|역류|장강|파도|벽파|동정|유수|수류|청류|조수|평도수|도강|답수|답파|수로|흑수/,'파도'],[/매화|화산|낙화|도화|암향/,'매화'],[/룡|용음|용신|용권/,'용'],[/백호|복호|호도신|맹호|오호|비호|엽호|산군|수왕|야수|맹수|백수/,'호랑이'],[/주작|봉황|비봉|봉양/,'봉황'],[/현무|철포/,'거북'],[/랑(?!행)|낭아/,'늑대'],
  [/천마|마령|혈마|유명|마공|흡정/,'마기'],[/혈/,'피'],[/백골|쇄골|염라|탈명|귀문|참혼|탈혼|탈백|단혼|멸절/,'해골'],[/독사/,'뱀'],[/독|만천/,'독'],[/귀|야차|음풍|야행|미혼|환영|은보|무종/,'귀영'],[/벽력|뇌|섬광|섬전|섬영|춘뢰|분광/,'번개'],[/빙|설|한상/,'얼음'],
  [/태극|양의|태청|청허|태허|팔괘|구궁|두전|소요|팔진|혼원|선천|태을/,'태극'],[/나한|금강|여래|항마|복마|금정|보리|반야|역근|세수|연화|밀종|천축|대일|자항|보타|소림|불/,'연꽃'],[/태양|열양|순양|낙일|관일|사일|구양|소양|노을|자하/,'태양'],[/화운|열화|화룡|적염|염|삼매/,'불꽃'],[/월|음수|현음|능파|옥녀|고묘/,'달밤'],
  [/청성|송|종남|장백/,'소나무'],[/성|천강|북두|은하|일자|칠/,'별'],[/죽|엽|목동|청풍/,'대나무'],[/학|낙안|회안|비홍|연자|기러기|비조/,'학'],[/운(?!각)|답월|공허/,'구름'],[/사막|광풍|기련|사풍|질주/,'모래'],[/제왕|패왕|황|금위|어림|금군|금전|금안|봉래/,'금빛'],[/산|악|반석|곤오|곤륜|대지|후토|압정|추채/,'산'],[/철|강기|파천|돌/,'철벽'],[/풍|회선|쾌|천리/,'회오리']];
const EL_MOTIF={수:'파도',목:'대나무',금:'철벽',토:'산',화:'불꽃',양:'태양',음:'달밤',뇌:'번개',독:'독',혈:'피',풍:'회오리',빙:'얼음',마:'마기'};
const MOTIF_ANY=['구름','별','달밤','회오리','산','학'];
function motifOf(n,el){n=String(n||'');for(const[r,k]of MOTIF)if(r.test(n))return k;if(EL_MOTIF[el])return EL_MOTIF[el];let h=0;for(const c of n)h=h*31+c.charCodeAt(0)>>>0;return MOTIF_ANY[h%MOTIF_ANY.length]}
// 권 계열은 이름 끝 글자로 주먹·손바닥·발차기·조법을 가른다
function artFig(a){if(!a||a.base)return'권';if(a.cls==='권')return/각$/.test(a.n)?'각':/(수|조)$/.test(a.n)?'조':/(장|공|식|지|인)$/.test(a.n)?'장':'권';return a.cls==='단'?'단도':ICF[a.cls]!=null?a.cls:'권'}
const bobFig=b=>b&&b.t==='flank'?'보법측면':'보법';
// 그림 자리: 아이콘 이름·기운 → CSS 변수. 그림이 없으면 null
function icVars(k,m){k=ICO_PA[k]||k;if(ICF[k]==null&&ICI[k]==null)k=ICO_ALIAS[k]||k;if(ICF[k]==null&&ICI[k]==null)return null;
  return `${ICF[k]!=null?`--pf:${cellPos(ICF[k],6,5)}`:`--pi:${cellPos(ICI[k],10,5)}`}${m&&ICM[m]!=null?`;--pm:${cellPos(ICM[m],6,5)}`:''}`}
// 틀: 색은 'rgb(..)'·'#..' 문자열. 무공은 무공 색, 물건은 등급 색. m = 기운 바탕 이름(없으면 색 바탕)
function icoBox(k,col,cls,m){const v=icPaint()&&icVars(k,m);
  return `<i class="ico${cls?' '+cls:''}${v?' pi'+(v.startsWith('--pi')?' it':'')+(v.includes('--pm')?' mo':''):''}" style="--ac:${col||'#c9a45c'}${v?';'+v:''}">${v?'':icoSvg(k)}</i>`}
// 물건 → 아이콘 이름·기운
const BOOK_ICO={gbook:'경공비급',bbook:'보법비급',tbook:'기술서',leaf:'낱장',gpage:'신공장',lib:'비급함',bp:'설계도'};
function itemIco(it){if(!it)return'재료';if(it.slot==='weapon')return it.cls==='단'?'단도':it.cls||'검';if(BOOK_ICO[it.slot])return BOOK_ICO[it.slot];if(/book|page|leaf|lib|bp/.test(it.slot||''))return'비급';return ICO_ALIAS[it.slot]||it.slot||'재료'}
function itemMotif(it){if(!it)return'';const a=it.art&&ARTS[it.art],o=a||it.gg&&GGS[it.gg]||it.bob&&BOBS[it.bob];return o?motifOf(o.n,a&&a.el):''}
// 물건 이름 글에서 그림 찾기 (상점·제작·의뢰 줄): '황하 잉어찜' → 잉어찜, '철검 단조' → 검
const IC_WORD=/** @type {[RegExp,string][]} */([[/비급/,'비급'],[/기술서/,'기술서'],[/설계도/,'설계도'],[/요대/,'요대'],[/무복|비단|철갑|의복/,'의복'],[/신$|가죽신/,'신발'],[/장신구|영락|옥패/,'장신구'],[/권갑/,'권'],[/철검|장검|검$/,'검'],[/박도|도$/,'도'],[/장창|창$/,'창'],[/철곤|봉$|곤$/,'봉'],[/각궁|궁$|활/,'궁']]);
const IC_LONG=Object.keys(ICI).sort((a,b)=>b.length-a.length);
function icFind(n){n=String(n||'').replace(/\s*(단조|제작|\d+자루).*$/,'');if(/경공 비급/.test(n))return'경공비급';if(/보법 비급/.test(n))return'보법비급';const k=IC_LONG.find(k=>n.includes(k));if(k)return k;const w=IC_WORD.find(([r])=>r.test(n));return w?w[1]:null}
const itemBox=(it,cls)=>icoBox(itemIco(it),itemCol(it),cls,itemMotif(it));
const MAT_ICO={금창약:'약',소환단:'단',대환단:'단',비도:'암'};
// 재료·소모품 → 아이콘 이름: 그림이 있으면 그 이름 그대로
const matIco=k=>icPaint()&&(ICI[k]!=null||ICO_PA[k])?k:MAT_ICO[k]||'재료';

// v323 초식 모양 아이콘 (동훈님 2026-12-18 "이름보단 스킬 동작과 효과를 아이콘화"): 초식의 판정 모양(f.p)을 그림으로. 기절 초식은 별 표시를 덧붙인다
const FORM_ICO={
  melee:'<path d="M8 24 24 8"/><path d="M20 6l6 0 0 6" />',
  multi:'<path d="M6 20 18 8M10 24 22 12M14 28 26 16"/>',
  arc:'<path d="M6 22C8 12 16 7 26 8"/><path d="M9 25C12 16 18 12 27 12" stroke-opacity=".5"/>',
  circle:'<circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="3" fill="currentColor"/><path d="M16 2v3M16 27v3M2 16h3M27 16h3"/>',
  line:'<path d="M4 16h22"/><path d="M21 10l6 6-6 6"/><circle cx="10" cy="16" r="2" fill="currentColor"/><circle cx="17" cy="16" r="2" fill="currentColor"/>',
  drop:'<path d="M16 3v15"/><path d="M11 13l5 5 5-5"/><ellipse cx="16" cy="25" rx="9" ry="3"/>',
  rain:'<path d="M8 3v11M16 6v11M24 3v11"/><path d="M5 11l3 3 3-3M13 14l3 3 3-3M21 11l3 3 3-3"/><path d="M4 26h24"/>',
  pull:'<circle cx="16" cy="16" r="3" fill="currentColor"/><path d="M4 4l7 7M28 4l-7 7M4 28l7-7M28 28l-7-7"/><path d="M11 6v5H6M21 6v5h5M11 26v-5H6M21 26v-5h5"/>',
  chain:'<circle cx="6" cy="22" r="2.5" fill="currentColor"/><circle cx="16" cy="10" r="2.5" fill="currentColor"/><circle cx="26" cy="22" r="2.5" fill="currentColor"/><path d="M8 20l6-8M18 12l6 8"/>',
  blink:'<path d="M4 16h4M11 16h4" stroke-opacity=".5"/><path d="M18 16h8"/><path d="M22 11l5 5-5 5"/><circle cx="6" cy="9" r="2" stroke-opacity=".5"/>',
  blinkMulti:'<path d="M4 10h5M12 10h4" stroke-opacity=".5"/><path d="M19 10h7M4 22h5" /><path d="M12 22h4" stroke-opacity=".5"/><path d="M19 22h7"/><path d="M23 7l3 3-3 3M23 19l3 3-3 3"/>',
  dash:'<path d="M4 10h8M2 16h10M4 22h8" stroke-opacity=".55"/><path d="M14 16h12"/><path d="M21 10l6 6-6 6"/>',
  proj:'<circle cx="7" cy="16" r="3" fill="currentColor" fill-opacity=".5"/><path d="M12 16h14"/><path d="M21 11l5 5-5 5"/>',
  projN:'<circle cx="16" cy="16" r="3" fill="currentColor"/><path d="M16 9V3M16 23v6M9 16H3M23 16h6M11 11 6 6M21 11l5-5M11 21l-5 5M21 21l5 5"/>',
  projM:'<path d="M5 9h16M5 16h20M5 23h16"/><path d="M17 5l4 4-4 4M21 12l4 4-4 4M17 19l4 4-4 4"/>'};
function formIcoKey(f){if(!f)return'melee';if(f.p==='proj')return f.full?'projN':f.cnt>1?'projM':'proj';if(f.p==='dash')return'dash';return FORM_ICO[f.p]?f.p:'melee'}
function formSvg(f){const st=f&&(f.stun||f.then&&f.then.stun)?'<path d="M25 2l1.3 2.7 3 .4-2.2 2 .6 3-2.7-1.5-2.7 1.5.6-3-2.2-2 3-.4Z" fill="#ffe27a" stroke="none"/>':'';
  return `<svg viewBox="0 0 32 32" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FORM_ICO[formIcoKey(f)]}${st}</svg>`}
