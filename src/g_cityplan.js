// ================= 성읍 안쪽 배치 (동훈님 2026-12-27 "지역별 특색은 유지가 되어야 해") =================
// 예전에는 성읍 46곳이 모두 네모 돌마당 + 집 여덟 채로 같았다. 지역마다 틀을 하나씩 준다:
// 도성·장터·방(坊)·수향 물길·오아시스·변방 설성·고원·산골·초원·포구·천축. 같은 틀의 이웃 도시는 좌우를 뒤집는다.
// - 건물 여덟 채의 순서(객잔·관아·잡화점·약방·대장간·사당·포목점·창고)는 g_city.js가 번호로 쓰므로 그대로 두고 자리·형태만 바꾼다. 덤 건물은 뒤에 붙인다.
// - y 9~14, x 13~27은 문파 포털과 연락관 자리라 틀이 비워 둔다. 길이 막히면 g_lane.js가 낸다.
// 값: data/cityplan.json. 시험: tests/t254_cityplan.js. 문서: docs/tdd/04_월드_지역_이동.md
const CPL=GD.CITYPLAN;
const cityPlanKey=(k,m)=>CPL.town[m.n]||CPL.of[k]||'market';
function cityPlan(c,key,flip){const Q=CPL.plans[key],X=x=>flip?40-x:x,XW=(x,w)=>flip?41-x-w:x,form=Q.form||{};
  const box=(b,x,y,w,h,f)=>{const o={...b,x:XW(x,w),y,w,h};if(f)o.form=f;return o};
  c.plan=key;c.flip=!!flip;if(Q.yardG!=null)c.yardG=Q.yardG;
  c.builds=c.builds.slice(0,8).map((b,i)=>box(b,Q.at[i][0],Q.at[i][1],b.w,b.h,form[i]))
    .concat((Q.extra||[]).map(([x,y,w,h,f])=>box({kind:'house'},x,y,w,h,f||form.x)));
  c.ground=(Q.ground||[]).map(([x0,y0,x1,y1,g])=>flip?[40-x1,y0,40-x0,y1,g]:[x0,y0,x1,y1,g]);
  c.fence=(Q.fence||[]).map(f=>({...f,r:flip?[40-f.r[2],f.r[1],40-f.r[0],f.r[3]]:f.r,gaps:(f.gaps||[]).map(([x,y,w=1,h=1])=>[XW(x,w),y,w,h])}));
  c.deco=(Q.deco||[]).map(([x,y,t])=>[X(x),y,t]);c.tents=(Q.tents||[]).map(([x,y])=>[X(x),y]);
  c.lamps=(Q.lamps||c.lamps).map(([x,y])=>[X(x),y]);
  c.stallAt=(Q.stalls||[]).map(([x,y])=>[X(x),y]);c.board=[X(Q.board[0]),Q.board[1]]}
for(const[k,p]of Object.entries(PROV)){const F=REGIONS[pvId(k)],seen={};if(!F||!F.marks)continue;
  for(const m of F.marks){if(!(m.t==='c'||m.town)||!m.gate)continue;const key=cityPlanKey(k,m),n=seen[key]=(seen[key]||0)+1;cityPlan(REGIONS[m.gate].stage,key,n%2===0)}}
