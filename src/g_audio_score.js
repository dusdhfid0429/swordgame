// 지역과 상황별 배경음악. 음계·가락·장단은 게임 안에서 합성한다.
// mel은 오음 음계의 계이름 순서이며 각 지역의 짧은 가락을 정한다.
const MUS_SCALES={bright:[0,2,4,7,9],minor:[0,3,5,7,10],calm:[0,2,5,7,9],dark:[0,1,5,7,8]};
const musProfile=(root,scale,bpm,mel,rhythm,inst,drum,air,pad=1)=>({root,sc:MUS_SCALES[scale],bpm,mel,rhythm,inst,drum,air,pad});
const MUS_R1=[0,3,5,8,11,16,20,26],MUS_R2=[0,2,4,7,10,14,18,21,24,28],MUS_R3=[0,4,9,14,16,21,25,30];
const MODES={
  title:musProfile(62,'bright',58,[4,5,7,5,4,2,1,0],MUS_R1,'flute',0,0),
  town:musProfile(62,'bright',76,[0,2,3,5,4,3,2,0],MUS_R2,'pluck',0,1,0),
  field:musProfile(57,'minor',64,[0,2,1,4,3,2,1,0],MUS_R1,'flute',0,2),
  night:musProfile(55,'minor',52,[4,3,2,0,1,2,1,0],MUS_R3,'flute',0,2),
  forest:musProfile(59,'calm',66,[2,4,3,2,5,4,1,0],MUS_R1,'flute',0,3),
  mountain:musProfile(60,'minor',60,[0,4,5,7,5,4,2,0],MUS_R3,'flute',0,4),
  water:musProfile(62,'calm',70,[3,2,1,3,5,4,2,1],MUS_R2,'pluck',0,5),
  desert:musProfile(56,'dark',72,[0,1,4,3,5,4,1,0],MUS_R1,'pluck',2,2),
  snow:musProfile(65,'calm',56,[5,4,7,5,3,2,4,0],MUS_R3,'flute',0,4),
  cave:musProfile(50,'dark',48,[0,1,0,-1,2,1,-2,0],MUS_R3,'pluck',0,6),
  sect:musProfile(57,'minor',68,[0,3,5,4,2,3,1,0],MUS_R1,'pluck',2,3),
  hall:musProfile(60,'calm',60,[2,1,0,2,4,3,1,0],MUS_R3,'flute',0,0),
  cultivate:musProfile(60,'calm',50,[0,2,4,5,4,2,1,0],MUS_R3,'flute',0,0),
  battle:musProfile(64,'minor',112,[0,0,2,3,0,4,3,0],MUS_R2,'pluck',1,0,0),
  boss:musProfile(55,'dark',124,[0,1,4,5,4,1,3,0],MUS_R2,'flute',3,0,0),
  duel:musProfile(62,'minor',96,[0,2,4,2,5,4,1,0],MUS_R1,'pluck',2,0,0),
  war:musProfile(52,'minor',132,[0,0,4,3,5,4,2,0],MUS_R2,'pluck',4,0,0)
};
const MUS={mode:null,key:null,step:0,next:0,deg:4,fade:1,timer:null,combatT:-Infinity,bossT:-Infinity,bus:null,padNodes:null,ambient:null};
function musRegion(){
  const R=typeof REGION==='function'?REGION():null;
  if(!R)return 'field';
  if(R.cave||R.gyc)return 'cave';
  if(R.hq||R.acad!=null)return 'sect';
  if(R.hall)return 'hall';
  if(REG==='gaebong'&&P){
    const x=Math.floor(P.x),y=Math.floor(P.y);
    if(inCave(x,y))return 'cave';
    if(inTown(x,y))return 'town';
    if(inBamboo(x,y))return 'forest';
    if(inCamp(x,y))return 'sect';
    if(y===RIV||y===RIV+1)return 'water';
    if(y<RIV)return 'forest';
    return 'field';
  }
  if(REG==='sungsan')return 'mountain';
  if(R.stage&&R.stage.plan||R.lm&&(R.lm.t==='c'||R.lm.town))return 'town';
  const th=R.theme||'';
  if(/snow|cold|snowfort/.test(th))return 'snow';
  if(/sand|desert|canyon|oasis/.test(th))return 'desert';
  if(/river|coast|water|harbor/.test(th))return 'water';
  if(/jungle|miao|subtrop|forest|bamboo/.test(th))return 'forest';
  if(/peak|highland|plateau|hills|mount/.test(th))return 'mountain';
  if(th==='dark')return 'sect';
  return R.in?'hall':'field';
}
function musWant(){
  if(!playing)return 'title';
  const now=performance.now();
  const live=!!(P&&P.hp>0);
  if(live&&typeof FIELD_ID!=='undefined'&&REG===FIELD_ID)return 'war';
  if(live&&(G.duel||mobs.some(e=>e.duel&&e.hp>0&&e.aggro&&dist(e,P)<9)))return 'duel';
  if(live&&typeof inCombat==='function'&&inCombat()){
    MUS.combatT=now;
    if(mobs.some(e=>e.hp>0&&e.aggro&&e.d&&e.d.boss&&!e.duel&&dist(e,P)<9))MUS.bossT=now;
  }
  if(live&&now-MUS.bossT<6500)return 'boss';
  if(live&&now-MUS.combatT<4500)return 'battle';
  if(live&&P.medit)return 'cultivate';
  const zone=musRegion();
  if(zone==='field'&&typeof tod==='number'&&(tod<.2||tod>.8))return 'night';
  return zone;
}
// 같은 지역에서는 같은 조옮김을 사용한다. 음악용 계산은 게임의 난수를 쓰지 않는다.
function musShift(id){
  let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;
  return [0,2,0,-2,5][h%5];
}
function musStart(){if(MUS.timer)return;MUS.next=AC.currentTime+.1;MUS.timer=setInterval(musTick,90)}
function padOn(m){
  if(!m.pad)return;const t=AC.currentTime,g=AC.createGain(),lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.035,t+3);
  const os=[0,7,12].map((iv,i)=>{const o=AC.createOscillator();o.type='sine';o.frequency.value=mtof(m.root-12+iv);o.detune.value=(i-1)*6;o.connect(lp);o.start(t);return o});
  lp.connect(g);g.connect(MUS.bus);MUS.padNodes={g,os};
}
function padOff(){
  const p=MUS.padNodes;if(!p)return;const t=AC.currentTime;
  p.g.gain.setTargetAtTime(.0001,t,.6);p.os.forEach(o=>o.stop(t+3));MUS.padNodes=null;
}
function musAmbOn(m){
  if(!m.air)return;const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=ANoise;s.loop=true;f.type='bandpass';f.frequency.value=[0,1100,360,1800,520,760,180][m.air];f.Q.value=.65;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.012,t+2);
  s.connect(f);f.connect(g);g.connect(MUS.bus);s.start(t);MUS.ambient=s;
}
function musSwitch(mode,key){
  const t=AC.currentTime,old=MUS.bus;
  padOff();if(MUS.ambient){MUS.ambient.stop(t+1.4);MUS.ambient=null}
  if(old){old.gain.cancelScheduledValues(t);old.gain.setTargetAtTime(.0001,t,.4);setTimeout(()=>{try{old.disconnect()}catch(e){}},6500)}
  const bus=AC.createGain();bus.gain.setValueAtTime(.0001,t);bus.gain.exponentialRampToValueAtTime(1,t+(old?1.15:.35));bus.connect(AMus);
  MUS.bus=bus;MUS.mode=mode;MUS.key=key;MUS.step=0;MUS.next=t+.08;MUS.deg=4;
  const m=MODES[mode];MUS.shift=mode==='title'||mode==='battle'||mode==='boss'||mode==='duel'||mode==='war'||mode==='cultivate'?0:musShift(key);
  padOn({...m,root:m.root+MUS.shift});musAmbOn(m);
}
function musTick(){
  if(!AC||AC.state!=='running')return;
  const mode=musWant(),regional=!['title','battle','boss','duel','war','cultivate'].includes(mode);
  const R=regional&&typeof REGION==='function'?REGION():null;
  // 성의 들판 조각을 걸어갈 때는 같은 음악을 이어 연주한다.
  const area=R&&R.prov&&!R.in&&!R.hq&&!R.stage?R.prov:REG;
  const key=mode+(regional?'|'+area:'');
  if(key!==MUS.key)musSwitch(mode,key);
  if(!SND.m){MUS.next=AC.currentTime+.1;return}
  const m=MODES[mode],st=60/m.bpm/2;
  if(MUS.next<AC.currentTime-.1)MUS.next=AC.currentTime+.05;
  while(MUS.next<AC.currentTime+.3){musStep(m,MUS.step,MUS.next,st);MUS.step++;MUS.next+=st*(MUS.step%2?1.04:.96)}
}
const noteOf=(m,deg)=>{const n=m.sc.length,o=Math.floor(deg/n);return m.root+(MUS.shift||0)+o*12+m.sc[((deg%n)+n)%n]};
function musStep(m,s,t,st){
  const bar=Math.floor(s/8),b=s%8,phrase=Math.floor(s/32),p=s%32,D=MUS.bus||AMus;
  if(b===0&&bar%2===0){pluck(D,t,noteOf(m,-10),.37,-.3);pluck(D,t+st*2,noteOf(m,-6),.24,-.3)}
  if(m.drum){
    const patterns=[
      [],['big',null,'tick','mid','big',null,'mid','wood'],
      ['mid',null,'wood',null,'mid',null,'wood',null],
      ['big','tick','mid',null,'big','mid','tick','mid'],
      ['big','mid','tick','mid','big','mid','big','wood']
    ],k=patterns[m.drum][b];
    if(k)drum(D,t,k,m.drum>=3?.8:.55);
  }else if(b===0&&bar%4===0)drum(D,t,'wood',.24);
  const at=m.rhythm.indexOf(p);
  if(at>=0){
    let d=m.mel[at%m.mel.length];
    if(phrase%2&&at===m.rhythm.length-2)d+=1;
    const n=noteOf(m,d);
    if(m.inst==='flute'&&at%3===0)flute(D,t,n,st*2.5,.09);
    else pluck(D,t,n,.35,.18);
    if(m.drum>=3&&at%2===0)pluck(D,t,n-12,.2,-.1);
  }
}
