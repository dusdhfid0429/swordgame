// 시간 타이머 표 (사용자 2026-12-01, B안): 시간이 지나면 줄거나 자라는 상태는 모두 여기 등록한다.
// 게임 시계 clockAdvance 하나가 평소 흐름(timersTick, 매 프레임)과 세월 건너뛰기(timersSkip, 폐관·창안·세월 넘기기·옥살이) 모두 이 표를 돌리므로,
// 한쪽만 흐르고 다른 쪽은 멈춰 있는 일(경맥 부상이 1년 폐관 뒤에도 그대로였던 버그)이 다시 생기지 않는다.
// 새 타이머는 P.xxx-=dt 처럼 직접 깎지 말고 timer({...})로 등록할 것 (tests/t221_timers.js가 표 밖에서 깎는 줄을 찾아 실패시킨다).
//
// timer({id, on, left, set, rate, during, end})  남은 초를 세는 타이머
//   on()      지금 돌고 있나        left()/set(v)  남은 초 읽기/쓰기
//   rate()    평소 흐름에서 줄어드는 배율 (운기요상 등, 기본 1). 세월 건너뛰기는 언제나 1배
//   during(dt) 평소 흐름에서만 매 프레임 덧붙는 일(독의 피 깎기 등). false를 돌려주면 이번 프레임 멈춤(죽음)
//   end(how)  0이 됐을 때. how = 'tick' | 'skip'
// timer({id, tick(dt), skip(sec)})  모양이 다른 것(여럿을 한꺼번에 깎기, 자라는 작물 등)은 둘을 직접 준다
const TIMERS=[];
function timer(t){const i=TIMERS.findIndex(x=>x.id===t.id);if(i>=0)TIMERS[i]=t;else TIMERS.push(t);return t}
const timerField=(id,key,o={})=>timer(Object.assign({id,on:()=>P[key]>0,left:()=>P[key],set:v=>{P[key]=v}},o));
function timerRun(t,amt,how,dt){
  if(how==='tick'?t.tick:t.skip){const r=how==='tick'?t.tick(dt):t.skip(amt);return r!==false}
  if(!t.on||!t.on())return true;
  if(how==='tick'&&t.during&&t.during(dt)===false)return false;
  const v=Math.max(0,t.left()-amt*(how==='tick'&&t.rate?t.rate():1));t.set(v);
  if(v===0&&t.end)t.end(how);return true}
// ==== 게임 시계 하나 (사용자 2026-12-01: "인게임 타이머는 하나로 두고 각 콘텐츠가 하나의 타이머로 계산") ====
// 시간은 오직 이 함수로만 흐른다. 평소 흐름(update, how='tick')도 세월 건너뛰기(passYears, how='skip')도 같은 시계를 sec초만큼 돌린다:
// 달력(G.cal)·나이(P.age)·낮밤(tod)을 올리고, 표의 타이머를 모두 sec만큼 흘리고, 넘어간 해마다 newYear를 부른다.
// 달력·나이를 직접 더하지 말 것. 살아 있으면 true
function clockAdvance(sec,how='tick'){if(!P||!(sec>0))return true;
  G.cal+=sec/YEAR_SEC;P.age+=sec/YEAR_SEC;tod=(tod+sec/DAY_SEC)%1;
  if(P.hp>0){if(how==='skip')timersSkip(sec);else timersTick(sec)}
  // 해 넘김: 건너뛰기는 넘어간 해마다 한 번씩. 평소 흐름은 한 프레임에 한 번만 (나이를 직접 바꾼 경우 밀린 해를 몰아 치르지 않게, 예전 그대로)
  if(how==='skip'){while(Math.floor(P.age)>lastYear){lastYear++;newYear();if(!playing)return false}}
  else if(Math.floor(P.age)>lastYear){lastYear=Math.floor(P.age);newYear()}
  return playing&&P.hp>0}
// 매 프레임 (clockAdvance). 죽으면 false
function timersTick(dt){for(const t of TIMERS){if(!timerRun(t,dt,'tick',dt))return false;if(!P||P.hp<=0)return false}return true}
// 세월을 한꺼번에 보낼 때 (clockAdvance)
function timersSkip(sec){if(!P||!(sec>0))return;for(const t of TIMERS)timerRun(t,sec,'skip',0)}

// ---- 전투 재사용 대기·짧은 몸 상태: 한꺼번에 깎는다 ----
const CD_KEYS=['bcd2','gcd','bcd','ucd','swing','palm','inv','hit','flash','jump','satk','sj','runT'];
function cdDrain(a){if(P.fcd)for(let i=0;i<P.fcd.length;i++)P.fcd[i]=Math.max(0,P.fcd[i]-a);if(P.scd)for(const k in P.scd)P.scd[k]=Math.max(0,P.scd[k]-a);
  for(const k of CD_KEYS)if(P[k]>0)P[k]=Math.max(0,P[k]-a)}
timer({id:'cd',tick:dt=>cdDrain(dt),skip:s=>cdDrain(s)});
// 버프(먹거리·영약의 공격·적중·치명·필살). 값(atkV 등)은 그대로 두고 시간만 깎는다
const BUFF_KEYS=['atk','hm','crit','ult'];
function buffDrain(a){if(P.buff)for(const k of BUFF_KEYS)P.buff[k]=Math.max(0,(P.buff[k]||0)-a)}
timer({id:'buff',tick:dt=>buffDrain(dt),skip:s=>buffDrain(s)});
// 중독(일반 독): 도는 동안 생명이 깎이고, 해독단으로 풀린다. 세월을 건너뛰면 피를 깎지 않고 그냥 빠진다
timerField('poison','poison',{during:dt=>{P.hp-=P.maxHp*.02*dt;if(P.hp<=0){P.hp=0;die('독');return false}}});
