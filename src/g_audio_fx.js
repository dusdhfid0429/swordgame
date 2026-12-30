// 병기·초식 효과음. 게임의 합성 재료(tone·noise·gong)를 공유한다.
// 소리 횟수 제한은 광역기와 연속기가 겹칠 때 귀에 쌓이는 소리를 줄인다.
const SFX_WEAP={
  검:{air:2500,end:850,body:180,metal:3150},도:{air:1550,end:480,body:92,metal:1300},
  예:{air:2200,end:780,body:145,metal:2450},창:{air:3600,end:1500,body:220,metal:3800},
  봉:{air:1450,end:550,body:410,metal:650},권:{air:950,end:380,body:105,metal:0},
  각:{air:1250,end:320,body:70,metal:0},궁:{air:3100,end:1600,body:190,metal:900},
  암:{air:4200,end:2100,body:260,metal:4400},단:{air:3300,end:1200,body:240,metal:3650},
  편:{air:3800,end:1500,body:300,metal:4100}
};
const SFX_EL={
  화:[850,2600],양:[1100,3200],수:[480,1400],목:[1200,1900],금:[2700,3900],토:[180,680],
  뇌:[3100,6500],빙:[2300,5200],풍:[900,4200],음:[370,780],독:[700,1700],혈:[150,850],마:[240,960]
};
let sndCastCtx=null,sndHitCtx=null,sndFxSeq=0;const sndFxTimes={};let sndFxWindow=-1,sndFxCount=0;
function sndFxAllow(key,gap){
  if(!AC||!SND.s||document.hidden)return false;
  const t=AC.currentTime;if(t-sndFxTimes[key]<gap)return false;
  const win=Math.floor(t*10);if(win!==sndFxWindow){sndFxWindow=win;sndFxCount=0}
  if(sndFxCount>=12)return false;sndFxCount++;sndFxTimes[key]=t;return true}
function sndWeapon(c,phase,v=1){
  const w=SFX_WEAP[c]||SFX_WEAP.권;if(!sndFxAllow('wp:'+c+':'+phase,phase==='impact'?.035:.05))return;
  const t=AC.currentTime,D=ASfx,j=1+Math.sin(++sndFxSeq*2.4)*.035;
  if(phase==='air'){
    if(c==='궁'){tone(D,t,340,'triangle',.12*v,.002,.09,120);noise(D,t+.025,.22*v,.002,.2,'bandpass',w.air,w.end,2)}
    else if(c==='암'||c==='편'){noise(D,t,.2*v,.002,.09,'bandpass',w.air,w.end,1.8);tone(D,t,3100*j,'sine',.025*v,.001,.09,2900*j)}
    else {noise(D,t,.24*v,.008,c==='각'?.21:.14,'bandpass',w.air*j,w.end,1.2);
      if(c==='검'||c==='예')tone(D,t+.012,w.metal*j,'sine',.025*v,.002,.15,w.metal*.97)}
    return;
  }
  if(phase==='impact'||phase==='crit'){
    const strong=phase==='crit',q=v*(strong?1.25:1);
    tone(D,t,w.body*j,'sine',.36*q,.002,.13,w.body*.55);
    noise(D,t,.22*q,.001,.075,'bandpass',w.end*1.5,w.end*.55,1.1);
    if(w.metal)tone(D,t+.003,w.metal*j,'sine',.06*q,.001,c==='검'?.28:.11,w.metal*.98);
    if(c==='봉')tone(D,t+.008,590*j,'triangle',.1*q,.001,.08,430);
    if(strong){tone(D,t,65,'sine',.24*q,.002,.22,38);noise(D,t+.015,.09*q,.001,.11,'highpass',3800,2100)}
  }
}
function sndElement(el,t,v){
  const [lo,hi]=SFX_EL[el]||[650,1500],D=ASfx;
  if(el==='화'||el==='양'||el==='독'||el==='혈'){
    noise(D,t,.14*v,.015,.25,'bandpass',hi,lo,1.4);
    if(el==='화'||el==='양')noise(D,t+.065,.08*v,.001,.12,'highpass',2800,1400);
  }else if(el==='뇌'||el==='금'||el==='빙'){
    noise(D,t,.12*v,.001,.1,'highpass',hi,lo);tone(D,t+.01,hi*.8,'sine',.05*v,.001,.18,hi*.77);
  }else{
    noise(D,t,.12*v,.03,.24,'bandpass',lo,hi,1.5);tone(D,t,lo,'sine',.045*v,.015,.19,lo*.8);
  }
}
function sndCast(f,c,el){
  if(!f||!sndFxAllow('cast:'+f.p,.07))return;
  const t=AC.currentTime,D=ASfx;
  sndWeapon(c,'air',.8);
  switch(f.p){
    case'multi':case'arc':case'circle':
      noise(D,t+.035,.12,.008,.15,'bandpass',1100,2600,1.1);
      if(f.p==='circle')tone(D,t+.04,130,'triangle',.12,.01,.22,65);break;
    case'proj':case'rain':case'chain':
      noise(D,t+.025,.13,.002,.17,'highpass',3200,1500);break;
    case'drop':case'pull':
      tone(D,t,125,'sine',.16,.02,.24,55);noise(D,t+.04,.13,.002,.14,'lowpass',850,250);break;
    default:noise(D,t+.025,.1,.004,.12,'bandpass',2300,1100);
  }
  sndElement(el,t+.035,.8);
  // 같은 동작의 초식도 이름에 따라 짧은 음과 간격을 달리한다.
  let h=0;for(const ch of String(f.n||f.p))h=(h*31+ch.charCodeAt(0))>>>0;
  const f0=[440,523,587,659,740][h%5],gap=[.045,.065,.09][(h>>>3)%3];
  tone(D,t+.035,f0,'sine',.035,.006,.12,f0*.98);
  if((h>>>5)%2)tone(D,t+.035+gap,f0*1.5,'sine',.022,.004,.1);
}
function sndSpecial(k){
  if(!sndFxAllow('special:'+k,.12))return;const t=AC.currentTime,D=ASfx;
  if(k==='암기')sndWeapon('암','air');
  else if(k==='독공')sndElement('독',t,1.3);
  else {tone(D,t,1800,'sine',.1,.001,.1,1200);tone(D,t+.04,160,'sine',.12,.002,.12,80)}
}
