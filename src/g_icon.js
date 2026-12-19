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
const ICO_ALIAS={guard:'지구력',str:'근력',end:'지구력',agi:'민첩',qi:'진기',neigong:'심법',armor:'의복',acc:'장신구',boots:'신발',belt:'요대'};
function icoSvg(k){const p=ICO_P[k]||ICO_P[ICO_ALIAS[k]]||ICO_P.재료;
  return `<svg viewBox="0 0 32 32" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`}
// 틀: 색은 'rgb(..)'·'#..' 문자열. 무공은 무공 색, 물건은 등급 색
function icoBox(k,col,cls){return `<i class="ico${cls?' '+cls:''}" style="--ac:${col||'#c9a45c'}">${icoSvg(k)}</i>`}
// 물건 → 아이콘 이름
function itemIco(it){if(!it)return'재료';if(it.slot==='weapon')return it.cls||'검';if(/book|page|leaf|lib|bp/.test(it.slot||''))return'비급';return ICO_ALIAS[it.slot]||it.slot||'재료'}
const MAT_ICO={금창약:'약',소환단:'단',대환단:'단',비도:'암'};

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
