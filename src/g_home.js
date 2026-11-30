// 내 집 안 (동훈님 2026-11-30 "집을 구매후 사용시 집안으로 들어 갈수 있게해줘")
// 개봉에 집을 지으면 그 집 앞문(houseDoor)이 실내 맵으로 가는 출입구가 된다. 집을 '사용'(대화 단추·집 누르기)하면 바로 들어간다.
// 안에서는 침상·궤짝·탁자 곁에서 '집' 단추로 쉬기·창고 창을 연다. 배우자가 있으면 집 안에서도 기다린다.
// 실내는 전각 내부 맵(g_hall.js hallRegion)과 같은 방식, 가구 자리는 data/home.json HOME.
const HOME=GD.HOME,HOME_ID=HOME.id;
const homeBuilt=()=>!!(G.house&&G.house.built);
const inHome=()=>REG===HOME_ID;
// 개봉 집 앞문 출입구를 집 있음/없음에 맞춘다 (집을 지을 때, 개봉·집 안을 불러올 때)
// 집 안 맵은 집이 있을 때만 있다 (집 없는 개봉에 들어가는 문 없이 나가는 문만 남지 않게)
function homeSync(){const R=REGIONS.gaebong;if(!R)return;
  R.gates=R.gates.filter(g=>!g.home);
  if(!homeBuilt()){if(REG!==HOME_ID)delete REGIONS[HOME_ID];return}const d=houseDoor();
  const I=REGIONS[HOME_ID]||hallRegion(HOME_ID,HOME.name,{w:HOME.w,h:HOME.h,seed:77,npcs:[],out:'gaebong',tx:d.x,ty:d.y+1,outName:'개봉',kit:'home'});
  R.gates.push({x:d.x,y:d.y,to:HOME_ID,tx:Math.floor(HOME.w/2)+.5,ty:HOME.h-2.5,label:HOME.name,door:1,home:1,need:()=>homeBuilt()?null:'이제 내 집이 아니다.'});
  Object.assign(I.gates[0],{tx:d.x,ty:d.y+1})}
hook('loadRegion',c=>{if(c.id===HOME_ID&&!homeBuilt())c.id='gaebong';if(c.id==='gaebong'||c.id===HOME_ID)homeSync()});
// 밖에서 집을 쓰면 들어간다. 이미 안이면 false (쉬기·창고 창을 연다)
function homeEnter(){if(inHome()||REG!=='gaebong'||!homeBuilt()||!P||P.traveling)return false;homeSync();
  const g=REGIONS.gaebong.gates.find(g=>g.home);if(!g)return false;P.path=null;P.goal=null;travel(g);return true}
// 집 안에서 '집' 단추가 닿는 곳: 침상·궤짝·탁자 곁
function homeUseDist(){let d=99;for(const[x,y]of HOME.use)d=Math.min(d,Math.hypot(x-P.x,y-P.y));return d}
