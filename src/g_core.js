// ================= state =================
const TW=64,TH=32,MID=20;
let N=40,NH=40;   // 지금 지역의 격자 가로(N)·세로(NH) 칸 수. 지역마다 다르다 (REGIONS[..].size, h; 기본 40×40). 산길처럼 길쭉한 맵은 N<NH
let map,objs,lamps,builds,rails,ground,P=null,mobs=[],allies=[],fx=[],texts=[],embers=[],drops=[],eprojs=[],S=1,W=0,H=0,cam={x:0,y:0},keys={},time=0,shake=0,tod=.3;
let paused=true,playing=false;
const ARTS=buildArts();
// G: what outlives a single life (lineage, house, history)
// G.W(세력 힘·관계)·G.seal(봉문)·G.occ(점령)·G.wars(지난 대전)는 생을 넘어 남는 세상 상태 (g_story.js). '처음부터 새로'만 G0()로 되돌린다
const G0=()=>({lives:0,diff:1,history:[],tombs:[],house:null,storage:{mats:{},bag:[]},cal:0,weather:'맑음',wT:20,bossT:{},giyeon:null,gT:120,wisCarry:0,nextStatus:1,bonusVit:0,heir:null,family:null,W:null,seal:{},occ:{},wars:[]});
let G=G0();
let itemId=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const R1=(a,b)=>a+Math.floor(Math.random()*(b-a+1));

function newLife(o){
  const sideD=SIDES[o.side],gg=GEUNGOL[o.side][o.gg],st={str:gg[1],end:gg[2],agi:gg[3],qi:gg[4]},stat=STATUS[o.status];
  P={name:o.name,sex:o.sex==='f'?'f':'m',side:o.side,gg:o.gg,base:{...st},st,wis:o.wis,status:o.status,age:8,life:0,story:{pick:{},open:null,done:{},flag:{}},vit:stat.vit,vitInst:splitVit(o.bonusVit||0),vitCarry:0,vitEarned:0,silver:stat.silver+(o.silver||0),fame:0,good:0,evil:0,
    qiN:0,qiAcc:0,sim:null,sims:{},mara:0,burst:null,qiBonus:0,dhw:0,realm:0,inj:0,injS:0,enl:0,peaks:{},rfx:{},qiX:0,gcs:0,mss:0,arts:{base:{p:0,f:[true,false,false]}},cur:'base',mode:'auto',bag:[],eq:{weapon:null,armor:null,acc:null,boots:null},mats:{금창약:3,소환단:1},
    jobs:{대장:{on:0,lv:0},직물:{on:0,lv:0},요리:{on:0,lv:0},약재:{on:0,lv:0}},sp:{암기:0,독공:0,점혈:0},sg:{name:null,pages:{}},sect:null,sectName:null,merit:{},mtot:{},spouse:null,children:[],quests:[],
    duel:0,taught:-1,pas:{},bob:{b_basic:1},bcur:'b_basic',bcd2:0,gk:{g_basic:1},gkcur:'g_basic',ggm:{},chest:0,kills:0,bosses:0,startCls:o.cls||'권',acad:null,lifeNo:G.lives+1,feats:[],
    x:20.5,y:20.5,hp:1,maxHp:1,qi:1,maxQi:1,fx:1,fy:1,path:null,target:null,fcd:[0,0,0,0,0,0],fmax:[1,1,1,1,1,1],gcd:0,bcd:0,ucd:0,scd:{암기:0,독공:0,점혈:0,신공:0},
    swing:0,swingMax:.24,inv:0,hit:0,lastHit:9,moving:false,repath:0,flash:0,flashCol:'255,255,255',jump:0,satk:0,satkMax:.34,sset:[13],sj:0,hc:0,palm:0,
    chain:{last:-1,t:-9,sum:0,n:0},buff:{atk:0,hm:0,crit:0,ult:0},poison:0,chan:null,ride:null,run:false,medit:false};
  P.wu=typeof wuBorn==='function'?wuBorn():{};   // 병기 이해도 (g_wund.js): 전생에서 이어진 몫
  P.life=Math.round(58+P.st.end*.7+Math.random()*8);
  P.mats.비도=0;
  // 무관에서 시작한다(g_academy.js): 무기와 첫 비급은 무관 2단계에서 고른다. o.cls가 오면(?noacad) 옛 방식: 시작 무기와 그 계열 화 무공 첫 초식 비급
  const c=o.cls;if(c){if(c!=='권')P.eq.weapon=mkWeapon(c,o.status>=2?1.15:.85,0);
    P.bag.push(mkBook(o.side+c+'0',0));if(o.status>=2)P.bag.push(mkBook(o.side+c+'1',0))}
  else acadEnroll();
  recalc();P.hp=P.maxHp;P.qi=P.maxQi;
}
// ================= derived stats =================
const art=()=>ARTS[P.cur];
const A=id=>P.arts[id];
const curCls=()=>art().cls;
const eqList=()=>Object.values(P.eq).filter(Boolean);
const gear=f=>eqList().reduce((a,it)=>a+(f==='atk'&&it.slot==='weapon'?0:(it[f]||0)),0);
// 무공은 그 병기를 차야 펼친다. 권법은 맨손이거나 권갑(철권갑)을 찼을 때만: 검을 찬 채 권법은 못 쓴다
const hasWeaponFor=c=>{const w=P.eq.weapon;if(MELEE[c]&&w&&w.cls==='암'&&w.mw&&w.mw.cls===c)return true;return c==='권'?!w||w.cls==='권'||w.cls==='암':!!(w&&w.cls===c)};   // 요대(암)는 맨손 권법을 막지 않는다. 단도·절편은 손에 들거나 요대(암기 병기)에 차 둔다 (g_amgi.js, v192)
const wpnNeed=c=>MELEE[c]?`${CLASS[c].n}은(는) ${WNAME[c]}을(를) 들거나 요대에 차야 펼칠 수 있습니다.`:c==='권'?'권법은 맨손이거나 권갑을 차야 펼칠 수 있습니다. 병기를 벗으세요.':`${CLASS[c].n}을(를) 펼치려면 ${WNAME[c]} 같은 ${c}을(를) 차야 합니다.`;
const weaponAtk=()=>{let w=P.eq.weapon;const c=curCls();if(w&&w.cls==='암'&&c!=='암'&&w.mw&&w.mw.cls===c)w=w.mw;   // 요대에 찬 단도·절편으로 싸울 때는 그 공격력
  if(!w||w.cls!==curCls())return 0;return w.dur>0?w.atk:Math.round(w.atk*.5)};
const mast=(id=P.cur)=>A(id)?A(id).p:0;
const atk=()=>Math.round((6+P.st.str*2+weaponAtk()+gear('atk'))*CLASS[curCls()].atk*(1+(P.buff.atk>0?P.buff.atkV||0:0))*(1+pv('atk'))*injMul());
const hmv=()=>Math.round(P.st.agi*2+CLASS[curCls()].hm+mast()*.3+gear('hm')+(P.buff.hm>0?20:0)+simTv('hm'));
const guard=()=>Math.min(.65,(P.st.end*.008+gear('def')/100)*CLASS[curCls()].def+pv('def'));
// 내공은 오직 내공 심법 수련(과 영약)으로 오른다. 본원진기는 생명, 지구력은 활력을 담을 그릇.
const baseQi=(p=P)=>Math.round(80+(p.qiAcc??p.qiN*SIDES[p.side].gain)+p.qiBonus+(p.qiX||0));
// 한 번 수련의 내공 증가: 운용하는 심법을 따른다 (g_simbeop.js). 쌓인 내공은 P.qiAcc
const qiGain=()=>typeof simGain==='function'?simGain():SIDES[P.side].gain;
function qiAccAdd(v){P.qiAcc=(P.qiAcc??(P.qiN*SIDES[P.side].gain))+v}
// 윤회로 물려받은 활력은 다섯 몫으로 나눠 생일마다 한 몫씩 받는다
function splitVit(v){if(!(v>0))return[];const a=Math.floor(v/5),r=v-a*5;return[0,1,2,3,4].map(i=>a+(i<r?1:0))}
const maxVit=()=>150+P.st.end*25;
// 활력을 얻는다. 지구력이 정한 최대치까지만 찬다 (전생에서 넘겨받아 이미 넘친 활력은 깎지 않는다).
// v157: inh=전생에서 받은 몫. 난이도 배율을 다시 곱하지 않고, 이번 생에 번 활력(P.vitEarned, 윤회 보상의 바탕)에도 넣지 않는다.
function gainVit(v,inh){if(!inh&&typeof diffVit==='function')v=diffVit(v);v=Math.round(v);const m=maxVit(),was=P.vit;P.vit=Math.max(P.vit,Math.min(m,P.vit+v));
  if(!inh)P.vitEarned=(P.vitEarned||0)+(P.vit-was);
  if(P.vit-was<v&&time-(P.vitFullT||-99)>20){P.vitFullT=time;log(`활력이 가득 찼습니다 (최대 ${m}). 지구력이 높을수록 더 담을 수 있습니다.`,'info')}return P.vit-was}
// 예전 방식(내공만으로 정한 경지). 지금 경지는 P.realm에 있고 폐관수련으로 벽을 깨야 오른다 (g_realm.js)
const qiRealm=(p=P)=>{const q=baseQi(p);let i=0;REALM_QI.forEach((v,j)=>{if(q>=v)i=j});return i};
const realmIdx=()=>P.realm??qiRealm();
// 주화입마로 경맥이 상하면 한동안 공격력과 운기조식 회복이 떨어진다
const injMul=()=>P.inj>0?(P.injS>=2?.7:.85):1;
const realmName=()=>rk(realmIdx());   // 화경·현경은 심법 계열마다 이름이 다르다 (g_realmfx.js)
const moveSpd=()=>(3+P.st.agi*.04+gear('spd'))*(1+pv('spd')+simTv('spd')/100)*(typeof ggSpdMul==='function'?ggSpdMul():1)*(typeof tcSpdK==='function'?tcSpdK():1)*(P.ride?1.8:P.run?1.55:1)*(P.poison>0?.85:1)*(P.weakT>0?.8:1)*(P.binsa?GD.DANGER.binsa.sp:1)*(typeof magiSpd==='function'?magiSpd():1)*(typeof cpSpdMul==='function'?cpSpdMul():1);   // 혈마단 뒤 30초 둔화 (g_magyo2.js)
const cdMul=()=>(1-Math.min(.35,P.st.agi*.01))*(typeof tcCdK==='function'?tcCdK():1);   // v310 쾌수 (g_tcard.js)
// 내공은 운기조식(P.medit) 중에만 찬다(g_life.js). 아래 배율(운기 효율 패시브·순환 특색·경지)도 모두 운기조식 회복량에만 걸린다
const qiRegen=()=>(2+baseQi()*.025)*(P.medit?5:1)*(1+pv('qreg')+simTv('qreg')/100)*(typeof tcQregK==='function'?tcQregK():1)*(typeof jnQiMul==='function'?jnQiMul():1)*injMul()*realmQiMul()*(P.thirst?.5:1);   // 마교 영약 중독의 갈증 (g_magyo2.js)
const wisMul=()=>.5+P.wis*.1;
const artCap=()=>2+Math.floor(P.wis/2);
const learnedArts=()=>Object.keys(P.arts).filter(k=>k!=='base');
// 오성이 정한 가짓수에 드는 무공 (기연 무공은 들지 않는다)
const capArts=()=>learnedArts().filter(k=>!ARTS[k].gy);
const allLearned=id=>A(id)&&A(id).f.every(Boolean);
const season=()=>SEASONS[Math.floor(frac(G.cal)*4)];
// 살아온 해: 반로환동(g_body.js)으로 몸의 나이(P.age)가 줄어도 줄지 않는다. 해마다 바뀌는 것(사부 전수·문파·맹 임무·천하대전 시계)은 이것으로 센다
const realAge=()=>P.age+(P.ban?P.ban.yrs:0);
// 문파·맹 임무는 해마다 한 번씩만 보고한다 (키에 해가 들어 있어 해가 바뀌면 비운다)
// 행적: "N세에 …" (윤회 기록·비석에 남는다)
function feat(t){P.feats.push(`${Math.floor(P.age)}세에 ${josa(t)}`)}   // v196: 조사 을(를)·이(가)를 이름 받침에 맞춰 남긴다
const qDone=k=>!!(P.qdone&&P.qdone[k]);
// 본원진기 2점마다 수명 +1년 (사용자 결정 2026-10-09). 수련·기연·주화입마로 바뀌면 그만큼 수명도 바뀐다
const qiLife=()=>Math.floor(P.st.qi*.5);
function recalc(){
  {const b=qiLife();P.life+=b-(P.lifeQB||0);P.lifeQB=b}
  const oldAge=Math.max(0,P.age-50);
  P.maxHp=Math.round((60+P.st.qi*10+gear('hp'))*(1-Math.min(.4,oldAge*.012))*(1+pv('hp')));
  P.maxQi=Math.round((baseQi()+gear('qi'))*(1+pv('qi')));P.hp=Math.min(P.hp,P.maxHp);P.qi=Math.min(P.qi,P.maxQi);
  runHooks('recalc');
}
const tierOf=p=>p>=80?3:p>=50?2:p>=25?1:0;
const TIERS=GD.TIERS;
function mkX(id=P.cur,combo=1){const a=ARTS[id],p=mast(id);return{art:a,key:id,t:tierOf(p),mul:GD.ARTBAL.base*(1+GD.ARTBAL.mast*p/100),combo}}   // v249: 숙련 덤은 극성에서 +30% (g_artbal.js)

// ================= items =================
const QN=q=>q>=1.35?'명품':q>=1.1?'상품':q>=.85?'중품':'하품';
const QC=q=>q>=1.35?'#c58bff':q>=1.1?'#6aa8ff':q>=.85?'#7fd16a':'#d8d2c2';
function mkWeapon(c,q,made,nm){const a=Math.round((c==='궁'?14:c==='창'?13:c==='암'?11:c==='단'?9:c==='편'?8:10)*q*(1+Math.random()*.15));
  const w={id:++itemId,slot:'weapon',cls:c,name:nm||WNAME[c],q,atk:a,dur:Math.round(60*q),maxDur:Math.round(60*q),price:Math.round(20*q*q+a),made};if(c==='암')beltInit(w,nm);return w}   // 암기술 병기는 요대 (g_amgi.js, v192)
function mkGear(slot,name,q,o){const it={id:++itemId,slot,name,q,price:0};for(const k in o)it[k]=k==='spd'?+(o[k]*q).toFixed(2):Math.round(o[k]*q);it.price=Math.round(15*q*q+(it.hp||0)*.4+(it.qi||0)*.4+(it.hm||0));return it}
function mkBook(artId,i){const a=ARTS[artId];return{id:++itemId,slot:'book',art:artId,form:i,name:`${a.n} 비급 · ${a.forms[i].n}`,price:20+i*25}}
function mkSBook(k){return{id:++itemId,slot:'sbook',sk:k,name:`특수무공 비급 · ${k==='암기'?'암기술':k==='독공'?'독공':'점혈법'}`,price:40}}
function mkGPage(n,k){return{id:++itemId,slot:'gpage',page:n,n:k,name:`절세신공 잔결 · ${n} ${k}장`,price:60*k}}
function mkTBook(j){return{id:++itemId,slot:'tbook',job:j,name:`기술서 · ${JOBS[j].n}`,price:25}}
const SLOTN=GD.SLOTN;
// 행낭·창고·장비 칸이 그리는 물건 설명. 데이터에 없는 물건(지운 무공 등)이 섞여도 창이 막히지 않게 이름만 남기고 넘어간다
function itemDesc(it){try{return itemDesc0(it)}catch(e){return '알 수 없는 물건 · 버리지 않으면 그대로 남는다'}}
const itemArtOk=it=>!!(ARTS[it.art]&&ARTS[it.art].forms[it.form]);
function itemDesc0(it){
  if(it.slot==='book'){if(!itemArtOk(it))return '알 수 없는 비급 · 지금 강호에 전하지 않는 무공이라 읽을 수 없다';const a=ARTS[it.art],f=a.forms[it.form];
    // 기연·창안 무공은 side가 없다 (정사 공용). v157 기연동굴부터 이런 비급이 행낭에 들어와 SIDES[null]에서 행낭이 열리지 않았다
    return `${AGR[a.grade||0]} · ${SIDES[a.side]?SIDES[a.side].n:'정사 공용'} ${CLASS[a.cls]?CLASS[a.cls].n:''} · ${it.form+1}초식 · 숙련 ${f.req} · 활력 ${f.cost} · 연속기 +${f.bonus}%`}
  if(it.slot==='leaf')return leafDesc(it);
  if(it.slot==='wbook')return wbDesc(it);   // 완본 (g_create.js)
  if(it.slot==='lib')return libDesc(it);
  if(it.slot==='bp')return bpDesc(it);   // 문파 비전 암기 설계도첩 (g_amgi.js)   // 장경각 비급·최후의 비전 (g_remnant.js)   // 비급 낱장 (g_mkmat.js)
  if(it.slot==='bbook'){const b=BOBS[it.bob];return `${BGRADE[b.g]} ${b.t==='line'?'직선':'간파'} 보법 · 읽으면 익힌다 · ${b.d}`}
  if(it.slot==='gbook'){const g=GGS[it.gg];return `${BGRADE[g.g]} 경공 · ${GG_MAX[g.g]}단까지 · 읽으면 익힌다 · ${g.d}${g.tr&&g.tr.length?' · '+ggTraitTxt(g):''}`}
  if(it.slot==='pbook'){const p=PAS[it.pas];return `${PTYPE[p.type].n} 공용 패시브 · 읽으면 익힌다 · ${p.d}`}
  if(it.slot==='sbook')return '읽으면 특수무공을 익힌다';if(it.slot==='gpage')return `읽으면 절세신공 [${it.page}] ${it.n}장을 깨친다`;if(it.slot==='tbook')return '읽으면 생활 기술을 익힌다';
  const a=[];if(it.slot==='weapon')a.push(`${CLASS[it.cls].n} 무기 · 공격력 ${it.atk} · 내구 ${it.dur}/${it.maxDur}`);
  if(it.hp)a.push(`체력 +${it.hp}`);if(it.def)a.push(`받는 피해 -${it.def}%`);if(it.qi)a.push(`내공 +${it.qi}`);if(it.hm)a.push(`현묘도 +${it.hm}`);if(it.spd)a.push(`이동 +${it.spd}`);
  if(it.slot==='weapon'&&it.cls==='암')a.push(beltTxt(it));   // 요대: 등록한 암기·찬 근접 무기 (g_amgi.js)
  return a.join(' · ');
}
const itemLabel=it=>it.q?`[${QN(it.q)}] ${it.name}`:it.name;
const itemCol=it=>it.q?QC(it.q):it.slot==='book'?(!ARTS[it.art]?'#7a7060':!ARTS[it.art].side||ARTS[it.art].side===P.side?'#e8c66e':'#9a8d72'):'#e8d9a8';
const addMat=(k,n=1)=>{P.mats[k]=(P.mats[k]||0)+n;if(n>0&&GD.AMMO[k])beltReg(k)};   // 암기는 요대에 등록된다 (g_amgi.js, v191)
// 받은 물건은 사라지지 않는다: 행낭이 차면 창고로, 창고도 차면 행낭에 넘치게 둔다
function giveItem(it){if(P.bag.length<24){P.bag.push(it);return 'bag'}
  if(G.storage&&G.storage.bag.length<(typeof STORE_MAX!=='undefined'?STORE_MAX:60)){G.storage.bag.push(it);log(`행낭이 가득 차 ${itemLabel(it)}은(는) 창고에 맡겨 두었다.`,'info');return 'store'}
  P.bag.push(it);return 'bag'}
const hasMats=need=>Object.entries(need).every(([k,n])=>(P.mats[k]||0)>=n);
const useMats=need=>{for(const[k,n]of Object.entries(need))P.mats[k]-=n};

// why a book can't be read right now, or null if it can
function readBlock(it){
  if(it.slot==='bbook'){bobInit();return P.bob[it.bob]?'이미 익힌 보법입니다.':null}
  if(it.slot==='gbook'){ggInit();return P.gk[it.gg]?'이미 익힌 경공입니다.':null}
  if(it.slot==='pbook')return P.pas&&P.pas[it.pas]?'이미 익힌 패시브 무공입니다.':null;
  if(it.slot==='sbook')return P.sp[it.sk]?'이미 익힌 특수무공입니다.':null;
  if(it.slot==='tbook')return P.jobs[it.job].on?'이미 익힌 기술입니다.':null;
  if(it.slot==='gpage')return null;
  if(it.slot==='leaf')return leafBlock(it);
  if(it.slot==='lib'||it.slot==='bp'||it.slot==='wbook')return null;
  if(it.slot!=='book')return null;
  if(!itemArtOk(it))return '지금 강호에 전하지 않는 무공의 비급이라 읽을 수 없습니다. 버리지 않으면 그대로 남습니다.';
  const a=ARTS[it.art],f=a.forms[it.form],s=A(a.id);
  if(!artSideOk(a)&&!it.tu)return `${SIDES[a.side].base} 계열 무공이라 ${SIDES[P.side].base}을(를) 익힌 몸으로는 읽을 수 없습니다. 팔 수는 있습니다.`;
  if(!s&&capArts().length>=artCap())return `오성 ${P.wis}로는 무공을 ${artCap()}가지까지만 익힐 수 있습니다. 무공 창에서 하나를 잊으면 칸이 빈다.`;
  if(s&&s.f[it.form])return '이미 익힌 초식입니다.';
  if(a.gy&&!s&&gyMine().length>=GY_MAX)return `천고의 기연 무공은 한 생에 ${GY_MAX}가지까지만 익힌다. 문파에 기증하거나 다음 생에 익힐 수 있다.`;
  if((s?s.p:0)<f.req)return `${a.n} 숙련도 ${f.req}이(가) 필요합니다. (지금 ${Math.floor(s?s.p:0)}) 이 무공으로 싸워 숙련을 올리세요.`;
  if(P.vit<f.cost)return `활력이 부족합니다. (필요 ${f.cost}, 지금 ${P.vit})`;
  return null}
function readBook(it){
  const no=readBlock(it);if(no){log(no,'info');return}
  if(it.slot==='bbook'){if(learnBob(it.bob))P.bag.splice(P.bag.indexOf(it),1);return}
  if(it.slot==='gbook'){if(learnGg(it.gg))P.bag.splice(P.bag.indexOf(it),1);return}
  if(it.slot==='pbook'){if(learnPas(it.pas,1))P.bag.splice(P.bag.indexOf(it),1);return}
  if(it.slot==='sbook'){P.sp[it.sk]=1;P.bag.splice(P.bag.indexOf(it),1);log(`특수무공 [${it.sk}]을(를) 익혔습니다.`,'xp');return}
  if(it.slot==='tbook'){P.jobs[it.job].on=1;P.bag.splice(P.bag.indexOf(it),1);log(`${JOBS[it.job].n}의 기술을 익혔습니다.`,'xp');return}
  if(it.slot==='leaf'){leafBind(it);return}
  if(it.slot==='lib'){libOpen(it);return}
  if(it.slot==='bp'){bpRead(it);return}
  if(it.slot==='wbook'){log(`${it.name}: ${wbDesc(it)}.`,'info');return}
  if(it.slot==='gpage'){P.sg.pages[it.page]=(P.sg.pages[it.page]||0)+it.n;P.bag.splice(P.bag.indexOf(it),1);log(`절세신공 [${it.page}] ${it.n}장을 익혀 깨쳤습니다. (${P.sg.pages[it.page]}/10)`,'xp');return}
  const a=ARTS[it.art],f=a.forms[it.form],s=A(a.id);
  if(it.tu)tuRead(a);   // 견식·낱장 사본: 다른 계열이면 정파는 악업 (g_mkmat.js)
  P.vit-=f.cost;if(!s)P.arts[a.id]={p:0,f:a.forms.map(()=>false)};P.arts[a.id].f[it.form]=true;P.bag.splice(P.bag.indexOf(it),1);
  log(`${a.n}의 [${f.n}]을(를) 익혔습니다. (활력 -${f.cost})`,'xp');
  if(allLearned(a.id))log(`${a.n}의 모든 초식을 익혀 필살기 [${a.ult.n}]을(를) 쓸 수 있습니다. (S / 키패드 5)`,'xp');
  if(!s&&hasWeaponFor(a.cls))setArt(a.id);
}
function setArt(id){if(!A(id))return;P.cur=id;P.fcd=[0,0,0,0,0,0];P.chain={last:-1,t:-9,sum:0,n:0};log(`[${ARTS[id].n}]을(를) 펼칩니다.`,'sys')}

// ================= mobs =================
function mkMob(kind,x,y,extra){
  const d=MOBS[kind]||extra,m={kind,d,name:kind,x,y,home:{x,y},hp:d.hp,maxHp:d.hp,atk:d.atk||0,def:d.def||0,hm:d.hm||0,sp:d.sp,el:d.el||null,reach:d.reach||(d.beast?1.1:1.2),
    cd:1+Math.random(),wind:0,swing:0,hit:0,kb:{x:0,y:0},fx:1,fy:1,bob:Math.random()*6,moving:false,aggro:false,flee:0,stun:0,slow:0,burn:0,psn:0,nohe:0,wt:Math.random()*3,goal:null,skT:4+Math.random()*3,isMob:1};
  if(extra)Object.assign(m,extra.o||{});runHooks('mobMade',m,kind,extra);return m;
}
const foes=()=>mobs.filter(m=>m.hp>0&&!(m.d.villager&&!m.angry)&&!peaceful(m)&&!(G.duel&&!m.duel)||(m.hp>0&&m.duel));
function nearest(r,from=P,ok){let b=null,bd=r;for(const e of mobs)if(e.hp>0&&!e.d.villager&&!peaceful(e)&&(!G.duel||e.duel)&&(!ok||ok(e))){const d=dist(e,from);if(d<bd){bd=d;b=e}}return b}
// 큰 지역(64칸 넘게)은 몹을 사람 둘레 24칸 안에 내고, 44칸 넘게 멀어진 몹은 거둔다. 넓어도 비어 보이지 않고 몹 수도 늘지 않는다
const BIG_N=64,NEAR_R=24,FAR_R=44;
function spawnTick(){
  const big=N>BIG_N;if(big&&P)mobs=mobs.filter(m=>m.d.boss||m.kept||m.tomb||m.tombGuard||m.duel||Math.hypot(m.x-P.x,m.y-P.y)<FAR_R);
  for(const[k,cap0,test,mk]of REGION().spawns||SPAWNS){const cap=typeof facCap==='function'?facCap(k,cap0):cap0,n=mobs.filter(m=>m.kind===k&&m.hp>0&&!m.fixed).length+(typeof ledHold==='function'?ledHold(k):0);if(n>=cap)continue;   // ledHold: 맵 기록장이 아직 비워 두는 자리 (g_pursue.js)   // facCap: 궁지 몰린 문파는 더 많이 낸다 (g_pop.js v113)
    if(typeof facSpawn==='function'&&facSpawn(k,cap,test,mk,n))continue;   // 세력 무인: 60%만 먼저 세우고, 죽으면 출입구에서 충원 (g_pop.js)
    for(let t=0;t<30;t++){const x=big?Math.max(1,Math.min(N-2,Math.floor(P.x+(Math.random()*2-1)*NEAR_R))):1+Math.floor(Math.random()*(N-2)),
      y=big?Math.max(1,Math.min(NH-2,Math.floor(P.y+(Math.random()*2-1)*NEAR_R))):1+Math.floor(Math.random()*(NH-2));
      if(!test(x,y)||!walk(x,y)||!elevSpawnOk(x,y))continue;if(k!=='양민'&&Math.hypot(x+.5-P.x,y+.5-P.y)<8)continue;{const m=mk?mk(x+.5,y+.5):mkMob(k,x+.5,y+.5);if(typeof ledWalk==='function')ledWalk(m,k);mobs.push(m)}break}}   // ledWalk: 풀린 자리는 출입구로 걸어 들어온다
  for(const[k,x,y,t]of REGION().bosses){
    if(mobs.some(m=>m.kind===k))continue;G.bossT[k]=(G.bossT[k]??20)-2;
    if(G.bossT[k]<=0&&Math.hypot(x-P.x,y-P.y)>7){mobs.push(mkMob(k,x,y));G.bossT[k]=t;log(`${k}이(가) 모습을 드러냈다는 소문이 돕니다.`,'dmg')}}
}

// ================= 훅: 다른 파일이 핵심 함수에 규칙을 더하는 자리 =================
// 함수를 감싸 덮어쓰지 않고 hook(이름, 함수)로 등록한다. 핵심 함수가 정해진 자리에서 runHooks로 부른다.
// 전투 보정은 곱셈·덧셈이라 등록 순서와 상관없이 결과가 같다.
//  hit(c)        내가 칠 때, 명중 판정 전. c={X,e,from,m 배율,def 적용할 방어,hm 상대 현묘도}
//  hitDone(c)    내 공격이 맞은 뒤. c.hp0 = 맞기 전 상대 생명
//  hurt(c)       내가 맞을 때, 회피 판정 전. c={src,dm 피해,hm 상대 현묘도}
//  hurtDone(c)   맞은 뒤. c.hp0 = 맞기 전 내 생명
//  mobHurt(c)    몹끼리 칠 때. c={t,src,dm}       struck(e,from) 몹이 맞을 때(damage 첫머리, 배신 판정 전)
//  recalc()      능력치를 다시 셈한 뒤          mobMade(m,kind,extra) / facMade(e)  몹·세력 무인을 만든 뒤
//  mobTick(e,dt) 몹 한 프레임 전                kill(e)        몹을 처치한 뒤(보상 뒤)
//  mastDone(c)   숙련이 오른 뒤. c={id,s,before} trainTick(dt)  매 프레임 (수련 창)
//  duelStart(o,e) / duelEnd(c)  비무 시작·끝. c={win,e,o,was 이전 단계,me 내 경지}
//  loadRegion(c) 맵을 열기 전, c.id를 바꿀 수 있다   regionLoaded(id)  맵을 연 뒤
//  travel(c)     출입구로 가기 전, c.g를 바꿀 수 있다
//  leaveRegion(c) 맵을 옮기며 몹을 비우기 전, c={from,to}   enteredRegion(id)  옮긴 뒤 (P 자리·카메라까지 정한 뒤) — g_pursue.js
//  gate(c)       출입구 검사 전, c.stop=true면 막는다   gateDone()  출입구 검사 뒤
//  npcDlg(c) / hqDlg(c)  사람·본산 대화. c.html을 채우면 그것을 쓴다 / 덧붙인다
//  sectAct(c) / sectActDone(c)  문파 행동. c.done=true면 기본 행동을 건너뛴다
//  giyeon(c) / giyeonDone(c)    기연. c.done=true면 기본 기연을 건너뛴다
//  useCon(c)     먹는 것. c.done=true면 기본 처리를 건너뛴다
//  panelOpen(id) 창을 연 뒤
//  allyTick(a,dt) / allyDown(a)  동료 한 프레임 전 / 동료가 쓰러진 뒤 (a.hp<=0으로 만들면 그 프레임은 건너뛴다)
//  drawList(list) 그리기 목록을 정렬하기 전, {L,d,f}를 얹는다
//  formCall(e,f)  정예·두목·비무 상대가 초식을 외칠 때 (g_loot.js mobFormCall). 견식이 쌓인다 (g_mkmat.js)
//  questDone(q)  의뢰·임무 보상을 받은 뒤      cvRob(cv) / cvSaved(cv)  표국·상단 행렬을 털기 시작 / 구해 준 뒤 (g_caravan.js)
//  preDie(c)     생이 끝나기 직전. c={cause,stop}, c.stop=true면 죽지 않는다 (무관 보호, g_academy.js)
//  glFx(o,X)     무공 이펙트 하나를 fx에 넣은 뒤 (X: 무공, 경지 효과 등은 없음). 속성 재질을 덧입힌다 (r_elfx.js)
const HOOKS={};
const hook=(k,f)=>(HOOKS[k]=HOOKS[k]||[]).push(f);
const runHooks=(k,...a)=>{const l=HOOKS[k];if(l)for(const f of l)f(...a)};

// ================= combat =================
// 흡혈·흡정 상한 (동훈님 2026-11-12): 적중으로 되찾는 생명·내공은 초당 최대치의 LEECH.hp/qi까지만. 피해가 생명보다 훨씬 빨리 커져서
// 혈랑곡·천마신교 흡혈이나 목·마기 속성의 생명 흡수가 같은 경지 보스를 무피해로 만들던 것 (시뮬: 손실 96% → 3%). 모든 적중 흡수가 이 한 통을 나눠 쓴다
const LEECH=GD.LEECH||{hp:.01,qi:.01};
function leech(k,v){if(!P||!(v>0))return 0;const max=k==='hp'?P.maxHp:P.maxQi,R=max*LEECH[k];if(!(R>0))return 0;
  const b=P._lb||(P._lb={hp:0,qi:0,th:time-1,tq:time-1}),tk=k==='hp'?'th':'tq';b[k]=Math.min(R,(b[k]||0)+Math.max(0,time-(b[tk]??time))*R);b[tk]=time;
  const g=Math.min(v,b[k],max-P[k]);if(g<=0)return 0;b[k]-=g;P[k]+=g;return g}
function hitE(X,e,m,kb,stun,from=P,echo){
  if(!e||e.hp<=0)return;
  const mine=from===P||!!from&&!from.d&&!from.kind;   // v249: 내 투사체(화살·암기·검기)는 from 이 날아온 자리라 예전에는 hit 훅(경지 차·이해도·심법 특색)을 모두 건너뛰었다
  const c={X,e,from:mine?P:from,m,def:e.def,hm:e.hm,hp0:e.hp};if(mine)runHooks('hit',c);m=c.m;
  const pHit=clamp(.74+(hmv()-c.hm)/110,.25,.98);
  if(Math.random()>pHit){addText(e.x,e.y,'빗나감','#9a8d72');return}
  // v215: 무공에는 속성이 없다. 상극은 치는 사람의 심법 속성만 (적은 e.el = 그 적 심법)
  const a=X.art,el=mine?pEl():elOf(from);let d=atk()*m*X.mul*X.combo*(X.qm||1)*elMul(el,elOf(e),scOf(c.from),scOf(e))*(.92+Math.random()*.16)*(from===P&&(P.perch||elevAbove(P,e))?1.2:1);
  if(el==='혈'&&e.hp<e.maxHp*.5)d*=1.2;   // v216 혈기: 생명이 절반 아래인 적에게 피해 +20%
  const crit=P.buff.crit>0||Math.random()<.05+(el==='금'?.15:0)+pv('crit')+simTv('crit')/100+(typeof tcCrit==='function'?tcCrit():0);if(crit)d*=1.6;
  d=Math.max(1,Math.round(d-(el==='금'||el==='뇌'?0:c.def)));
  if(el==='토'){stun=(stun||0)+.3;kb=(kb||0)+.3}
  if(el==='풍')kb=(kb||0)+.45;   // v216 풍기: 크게 밀쳐낸다
  damage(e,d,kb,stun?stun+(X.t>=1?.2:0):0,from,crit);
  if(el==='화')e.burn=Math.max(e.burn,3),e.burnD=Math.max(1,d*.07),e.burnC=null;
  if(el==='수')e.slow=Math.max(e.slow,2);
  if(el==='목'&&from===P&&P.hp>0)leech('hp',d*.1);
  // 음양·뇌기 (심법 속성, 2026-10-13)
  if(el==='양'){e.burn=Math.max(e.burn,3);e.burnD=Math.max(1,d*.09);if(!e.d.boss&&from===P){const l=Math.hypot(e.x-P.x,e.y-P.y)||1;e.kb={x:(e.x-P.x)/l*.2,y:(e.y-P.y)/l*.2}}}
  if(el==='음'){e.slow=Math.max(e.slow,2);if(from===P)leech('qi',d*.08)}
  // 마기 (마교 심법, 2026-10-14): 오행·음양 대신 검은 기운. 느려지고 생명·내공을 빨아들인다
  if(el==='마'){e.slow=Math.max(e.slow||0,1.5);if(from===P&&P.hp>0){leech('hp',d*.08);leech('qi',d*.08)}}
  if(el==='뇌'&&Math.random()<.2){e.stun=Math.max(e.stun||0,e.d.boss?.15:.35);addText(e.x,e.y-.4,'뇌격','#cfe8ff')}
  // v216 (사용자 2026-10-31 "오행 음양 뇌 말고 심법 속성을 더 다양하게, 독 등등"): 독기·혈기·풍기·빙기
  if(el==='독'){e.burn=Math.max(e.burn,5);e.burnD=Math.max(1,d*.06);e.burnC='150,225,80';e.weak=Math.max(e.weak||0,5)}   // 중독: 독이 퍼지고 공격이 약해진다 (hurt 훅)
  if(el==='혈'){e.burn=Math.max(e.burn,4);e.burnD=Math.max(1,d*.05);e.burnC='220,30,45'}   // 출혈
  if(el==='풍'&&Math.random()<.2)later(.12,()=>{if(e.hp>0)damage(e,Math.max(1,Math.round(d*.4)),.2,0,from)});   // 바람이 한 번 더 벤다
  if(el==='빙'){e.slow=Math.max(e.slow||0,2);if(Math.random()<.15){e.stun=Math.max(e.stun||0,e.d.boss?.4:1);addText(e.x,e.y-.4,'빙결','#bfeaff')}}
  if(!e.acadDummy||mast(X.key)<25)gainMast(X.key,1);   // 무관 목인장으로는 소성까지만 (g_academy.js)
  const w=P.eq.weapon;if(w&&w.cls===a.cls&&Math.random()<.06&&w.dur>0){w.dur--;if(!w.dur)log(`${w.name}의 날이 상했습니다. 대장간에서 고치세요.`,'dmg')}
  if(echo&&X.t>=3)later(.15,()=>{if(e.hp>0){damage(e,Math.round(d*.3),0,0);fStar(X,e,'255,215,120',.7,.2)}});
  if(mine)runHooks('hitDone',c);
}
function gainMast(id,v){
  const s=A(id);if(!s||s.p>=100)return;const cap=typeof kyulCap==='function'?kyulCap(id):100;if(s.p>=cap){kyulWarn(id);return}   // v255 구결이 없으면 cap에서 멈춘다 (g_kyul.js)
  const before=s.p;s.p=Math.min(cap,s.p+v*.3*wisMul()*(1-s.p/125)*GMAST[artGrade(id)]*(typeof inyMast==='function'?inyMast():1)*(typeof wuMast==='function'?wuMast(id):1)*(typeof tcMastK==='function'?tcMastK():1));   // v220: 인연 '사부의 가르침'
  const a=ARTS[id];
  if(Math.floor(before/10)!==Math.floor(s.p/10))log(`${a.n} 숙련도 ${Math.floor(s.p)}`,'sys');
  if(tierOf(before)!==tierOf(s.p))showBanner(`${a.n} ${TIERS[tierOf(s.p)]}`,`숙련도 ${Math.floor(s.p)}`);
  if(a.base||a.gy||a.melee||(a.made&&!a.sect))a.forms.forEach((f,i)=>{if(!s.f[i]&&s.p>=f.req){s.f[i]=true;log(`${a.n}의 [${f.n}]을(를) 깨우쳤습니다.`,'xp');if(a.gy&&allLearned(id))log(`${a.n}의 모든 초식이 열려 필살기 [${a.ult.n}]을(를) 쓸 수 있습니다.`,'xp')}});
  if(s.p>=100&&before<100){log(`${a.n}을(를) 극성까지 익혔습니다. 깨달음이 찾아옵니다.`,'xp');if(P.wis<10){P.wis++;log(`돈오: 오성이 ${P.wis}(으)로 올랐습니다.`,'xp')}}
  runHooks('mastDone',{id,s,before});
}
function damage(e,d,kb,stun,from=P,crit){
  {const c={e,d,from};runHooks('dmgOut',c);d=c.d}   // v252: 문파 규칙으로 주는 피해를 나눈다 (야수궁 맹수 6:4, g_yasu.js)
  e.hp-=d;e.hit=.12;e.hurtAt=time;{const mine=from===P||!!from&&!from.d&&!from.kind;addText(e.x,e.y,crit&&mine?d+'!':d,crit?'#ffd36a':'#f3e6c4',mine?crit?'crit':'out':'far')}   // v219: 내가 준 것·치명타·남이 준 것을 나눠 그린다 (g_read.js)
  if(kb&&!e.d.boss){const l=Math.hypot(e.x-from.x,e.y-from.y)||1;e.kb={x:(e.x-from.x)/l*kb,y:(e.y-from.y)/l*kb}}
  if(stun)e.stun=Math.max(e.stun||0,e.d.boss?stun*.4:stun);
  runHooks('struck',e,from);   // v176: 표국·상단 행렬을 치면 약탈이 된다 (g_caravan.js). 같은 편 배신 판정보다 먼저
  if(e.d.fac&&!e.angry&&!facFoe(e.d.fac,pfac()))facBetray(e);
  if(e.d.villager&&!e.angry){e.angry=1;e.flee=4;P.evil+=P.side==='정'?10:4;log('양민을 해쳤습니다. 악업이 쌓입니다.','dmg')}
  else if(e.d.passive)e.flee=3,e.fleeFrom=from;
  else e.aggro=true;
  if(e.hp<=0)onKill(e);
}
function onKill(e){
  gainPas(2);
  fx.push({t:'puff',x:e.x,y:e.y,life:.6});if(P.target===e)P.target=null;
  if(e.duel){duelEnd(true,e);return}
  const d=e.d,fam=cpFam();let v=Math.round((d.xp||0)*fam*(1+P.children.length*.03)*(1+GD.KILL_VIT.per*(e.realm||0))*(e.realm!=null&&!d.boss&&!d.elite&&!d.beast&&MOB_TIER[e.kind]!=='e'?GD.KILL_VIT.n||1:1));   // v153: 경지 높은 적일수록 활력이 크다. v198: 졸개는 n배
  if(d.villager){v=P.side==='사'?8:0;P.evil+=P.side==='정'?20:8;log('양민이 죽었습니다. 무거운 악업이 쌓였습니다.','dmg')}
  gainVit(v);P.kills++;if(d.good){P.good+=d.good*(P.side==='정'?2:1)}if(d.fame){P.fame+=d.fame;P.bosses++;feat(`${e.kind}을(를) 쓰러뜨렸다`)}
  if(v)log(`${e.name}을(를) 처치했습니다. 활력 +${v}`,'xp');
  for(const a of allies)if(a.kind==='disciple'&&dist(a,e)<8)discipleXp(a,1);
  for(const q of P.quests)if(q.kind==='kill'&&q.mob.includes(e.kind)&&q.have<q.cnt){q.have++;if(q.have>=q.cnt)log(`의뢰 [${q.n}] 완료. 의뢰판에서 보상을 받으세요.`,'xp')}
  runHooks('kill',e);
  facKill(e);
  if(e.tomb){tombKill(e);return}
  mobLoot(e);   // 전리품: 은자는 바로 들어오고, 비급·장비는 그 적이 쓰던 것 중에서 (g_loot.js)
}
function randomBook(){
  const side=Math.random()<.8?P.side:(P.side==='정'?'사':'정'),c=Math.random()<.45?(art().base?P.startCls:curCls()):pick(CLS),e=pick(ELS),a=ARTS[side+c+ELS.indexOf(e)];
  const w=a.forms.map((f,i)=>1/(i+1));let r=Math.random()*w.reduce((x,y)=>x+y),i=0;while(r>w[i]){r-=w[i];i++}
  return mkBook(a.id,Math.min(i,a.forms.length-1));
}
function pickUp(d){
  const it=d.it;
  if(it.silver){const sv=Math.round(it.silver*(typeof tcSilverK==='function'?tcSilverK():1));P.silver+=sv;addText(P.x,P.y,`은자 ${sv}`,'#e8c66e');return true}
  if(it.mat){addMat(it.mat,it.n);log(`${it.mat} ${it.n}개를 얻었습니다.`,'sys');return true}
  if(it.page){P.sg.pages[it.page]=(P.sg.pages[it.page]||0)+1;log(`절세신공 [${it.page}] 한 장을 얻었습니다. (${P.sg.pages[it.page]}/10)`,'xp');
    if(!P.sg.name&&P.sg.pages[it.page]>=10){P.sg.name=it.page;log(`절세신공 [${it.page}]을(를) 완성했습니다. 수동초식 상태에서 V로 펼칩니다.`,'xp');showBanner('절세신공',it.page)}return true}
  if(!it.item)return true;
  if(P.bag.length>=24){if(!d.full){log('행낭이 가득 찼습니다.','info');d.full=1}return false}
  P.bag.push(it.item);log(`${itemLabel(it.item)}을(를) 얻었습니다.`,it.item.slot==='book'?'xp':'sys');return true;
}
function hurtP(dm,src,sure){   // sure: 피할 수 없는 피해 (내공 대결에 밀림 등)
  if(P.inv>0||P.hp<=0)return;
  if(typeof LOAD_SAFE!=='undefined'&&LOAD_SAFE)return;   // 2026-12-08: 출입구 이동 로딩 화면이 덮여 있는 동안은 맞지 않는다 (g_loading.js)
  const c={src,dm,raw:dm,hm:src.hm||0,hp0:P.hp};runHooks('hurt',c);dm=c.dm;
  if(!sure&&Math.random()<clamp((hmv()-c.hm)/200+.06,.03,.5)){addText(P.x,P.y,'회피','#9db8e0');P.dA=time;return}
  dm=Math.max(1,Math.round(dm*(1-guard())));P.hp-=dm;P.hit=.2;P.lastHit=0;shake=.12;addText(P.x,P.y,dm,'#e0675a','in');P.chan=null;
  if(src.d&&src.d.poison&&Math.random()<.25&&!P.poison){P.poison=6;log('중독되었습니다. 해독단으로 풀 수 있습니다.','dmg')}
  if(P.eq.armor&&Math.random()<.04&&P.eq.armor.def)P.eq.armor.def=Math.max(0,P.eq.armor.def-0);
  if(P.hp<=0&&!G.duel)runHooks('lethal',c);   // 생사경이 한 해에 한 번 버틴다 (g_beyond.js)
  if(P.hp<=0){if(G.duel){P.hp=1;duelEnd(false)}else{P.hp=0;die('전투')}}
  runHooks('hurtDone',c);
}

// ================= 초식, 연속기, 필살기 =================
function engage(f){
  switch(f.p){case'melee':case'multi':return CLASS[curCls()].reach;case'arc':return meleeRad({art:art()},f)*.9;case'circle':return meleeRad({art:art()},f)*.85;case'line':return f.len*.9;
  case'proj':return f.full?f.len*.8:f.len*.9;case'pull':return f.rad;case'dash':return f.dist+1.2;case'blinkMulti':return 5;default:return f.r||4}}
const SLOTKEY=['Q','A','Z','E','D','C'],PADKEY=['7','4','1','9','6','3'];
function formReady(i){const a=art(),f=a.forms[i],s=A(a.id);return f&&s&&s.f[i]&&P.fcd[i]<=0&&(P.qi>=formQi(f)||typeof tcSunCan==='function'&&tcSunCan(formQi(f)))&&P.gcd<=0&&hasWeaponFor(a.cls)}
function useForm(i,silent){
  if(P.hp<=0)return false;const a=art(),s=A(a.id);let f=a.forms[i];if(!f)return false;if(typeof bcForm==='function')f=bcForm(a.id,i,f);   // v247 변초 (g_chamo.js)
  if(!s.f[i]){if(!silent)log(`[${f.n}]은(는) 아직 익히지 못했습니다. ${typeof acadOn==='function'&&acadOn()?'교두에게 전수받아야 합니다':typeof acadMainArt==='function'&&acadPast()&&acadMainArt()===a?'무관 병기 교두에게 전수받거나 비급을 읽어야 합니다':'비급을 읽거나 사부의 가르침을 받아야 합니다'}.`,'info');return false}
  if(!hasWeaponFor(a.cls)){if(!silent)log(wpnNeed(a.cls),'info');return false}
  if(P.fcd[i]>0||P.gcd>0)return false;const q=formQi(f);if(P.qi<q&&!(typeof tcSunPay==='function'&&tcSunPay(q))){if(!silent)log('내공이 부족합니다.','info');return false}
  // 연속기: forms entered in order inside the window stack their 추가 공력
  const ch=P.chain;if(time-ch.t<1.7&&i>ch.last){ch.sum+=f.bonus;ch.n++}else{ch.sum=f.bonus;ch.n=1}ch.last=i;ch.t=time;
  const X=mkX(a.id,1+ch.sum/100);qsX(X,f);const r=engage(f),e=P.target&&P.target.hp>0&&dist(P.target,P)<r?P.target:nearest(r);
  P.qi-=Math.round(q*(1-simTv('qcost')/100)*(typeof tcFqK==='function'?tcFqK():1));P.fcd[i]=P.fmax[i]=(f.cd*2.2+i*.35)*(X.t>=2?.9:1)*cdMul();P.gcd=.2;P.lastAtk=time;heroAtk(HKIND[f.p],f);if(e)face(e.x,e.y);P.chan=null;P.medit=false;
  texts.push({x:P.x,y:P.y,t:(ch.n>1?`${f.n} · 연속기 ${ch.n} (${100+ch.sum}%)`:f.n)+(X.qs<QS.n?` · ${X.qs}성`:''),c:`rgb(${a.ct})`,life:.9,call:1});if(typeof tcForm==='function')tcForm(i,X);beginForm(a,i,f,X);exec(f,e,X);return true;
}
function basicStrike(e){
  if(P.bcd>0||P.gcd>0||!e)return;const useArt=hasWeaponFor(curCls())?P.cur:'base',a=ARTS[useArt];const X=mkX(useArt);X.pj=CLASS[a.cls].pj;
  if(noQi())X.bare=1;   // v214: 내공이 바닥나면 검기·강기 없이 병기 모양의 잿빛 궤적만 (g_bare.js)
  P.bcd=.8*cdMul();face(e.x,e.y);heroAtk();P.lastAtk=time;
  if(rangedCls(a.cls)&&useArt!=='base'){const am=a.cls==='암';projs.push({x:P.x,y:P.y,vx:P.fx*(am?16:14),vy:P.fy*(am?16:14),left:am?5.5:7,m:.75,kb:.1,stun:0,pierce:0,size:1,hit:new Set,X,c:X.bare?BAREFX.col:a.c,c2:X.bare?null:undefined,kind:am?'blade':'arrow',trail:[],ph:0});
    if(am&&!AMGI_FREE&&!amgiLoad(projs[projs.length-1])){projs.pop();amgiOut()}}   // v191: 평타도 요대 암기를 하나씩 쓴다. 다 떨어지면 단검술·권각으로 (g_amgi.js)
  else{anim(.2);hitE(X,e,.75,.25,0);if(X.bare)bareSwing(X,e);else{fxHit(X,e,.8);fArc(X,1.05,1.4,a.c,2.5,.18)}}
}
function ultimate(){
  if(P.hp<=0||P.ultCast)return;const a=art();
  if(!allLearned(a.id)){log(`필살기는 ${a.n}의 초식을 모두 익혀야 쓸 수 있습니다.`,'info');return}
  if(!hasWeaponFor(a.cls)){log(wpnNeed(a.cls),'info');return}
  const cost=Math.round(ultQi(a)*(P.buff.ult>0?.3:1)*(typeof tcUltK==='function'?tcUltK(a):1));   // v269: 최대 내공의 비율 × 경지 효율 (g_qstar.js ultQi). 예전 55 고정은 삼류에 69%, 자연경에 2.5%였다
  if(P.ucd>0)return;if(P.qi<cost){log('내공이 부족합니다.','info');return}   // 2026-12-07: 이 검사가 위 설명 줄 끝에 붙어 주석이 되어 있었다 (재사용·내공 검사 없이 필살기가 나갔다)
  const ch=P.chain,combo=time-ch.t<1.7?1+ch.sum/100:1;P.chain={last:-1,t:-9,sum:0,n:0};
  P.qi-=cost;P.ucd=8;if(typeof tcUltDone==='function')tcUltDone();const e=P.target&&P.target.hp>0?P.target:nearest(6);if(e)face(e.x,e.y);
  showBanner(a.ult.n,`${a.n} 필살기${combo>1?` · 공력 ${Math.round(combo*100)}%`:''}`);log(`필살기 [${a.ult.n}]!`,'sys');
  // v232 발동 연출(오의 외치기)이 끝난 뒤에 무공이 나간다. 그 사이 강하게 맞으면 내공만 쓰고 끊긴다 (g_ult.js)
  if(typeof ultCastStart==='function'&&ultCastStart(a,combo,e))return;
  if(typeof callout==='function')callout(a.ult.n,P.byh||P.name);ultFire(a,combo,e);
}
function ultFire(a,combo,e){P.ultT=time;   // v269: 현경 필살기 덤은 X.ult 가 붙은 필살기 타격에만 (g_realmfx.js)
  if(!e||e.hp<=0)e=P.target&&P.target.hp>0?P.target:nearest(6);if(e)face(e.x,e.y);
  heroAtk('ult');const X=mkX(a.id,combo);X.ult=1;beginForm(a,'ult',a.ult,X);X.qm=ultPow();   // v269: 위력은 초식처럼 그 경지 표준 내공 대비 (예전 내공 수련 회차 ×1%는 자연경에서 ×2.6)P.flash=.5;P.flashCol=a.c;shake=.35;P.inv=Math.max(P.inv,.6);
  const jd=typeof jdUlt==='function'?jdUlt(a.id):1;   // v247 자득 (g_chamo.js)
  a.ult.steps.forEach(st=>exec({...st,m:st.m*(1+.1*X.t)*jd},e,X));
}
// 특수무공: 암기 · 독공 · 점혈
const SPEC=GD.SPEC;
function special(k){
  if(P.hp<=0)return;if(!P.sp[k]){log(`[${k}]을(를) 익히지 못했습니다. 잡화상에서 특수무공 비급을 구할 수 있습니다.`,'info');return}
  if(P.scd[k]>0)return;const s=SPEC[k];if(P.qi<s.qi){log('내공이 부족합니다.','info');return}
  const e=P.target&&P.target.hp>0?P.target:nearest(k==='점혈'?2.5:7);
  if(k==='암기'){if(!(P.mats.비도>0)){log('비도가 없습니다. 대장간에서 사거나 만드세요.','info');return}if(!e){log('던질 상대가 없습니다.','info');return}
    P.mats.비도--;face(e.x,e.y);heroAtk('flat');const X={art:{c:'225,230,240',cls:'암',pt:'spark',elc:false,el:null},key:null,t:0,mul:1+P.st.agi/40,combo:1};
    projs.push({x:P.x,y:P.y,vx:P.fx*16,vy:P.fy*16,left:8,m:.85,kb:.1,stun:0,pierce:0,size:.8,hit:new Set,X,c:X.art.c,kind:'blade',trail:[],ph:0})}
  else if(k==='독공'){const c=e?{x:e.x,y:e.y}:front(1.5);heroAtk('palm');P.palm=.35;
    for(const o of foes())if(dist(o,c)<1.7){o.psn=5;o.psnD=Math.max(2,atk()*.22*(P.side==='사'?1.5:1));o.aggro=true}
    fParts(null,c,'120,220,90',22,70,'dot',1);fx.push({t:'ring',x:c.x,y:c.y,life:.5,max:.5,col:'120,220,90'})}
  else{if(!e||dist(e,P)>2.6){log('점혈하려면 가까이 붙어야 합니다.','info');return}heroAtk('flat');face(e.x,e.y);e.stun=Math.max(e.stun,e.d.boss?1:3);e.aggro=true;addText(e.x,e.y,'점혈','#ffe27a');fStar(null,e,'255,226,122',1,.3)}
  P.qi-=s.qi;P.scd[k]=s.cd;P.chan=null;
}
function shingong(){
  if(!P.sg.name){log('절세신공을 아직 얻지 못했습니다. 화경에 오른 뒤 우두머리를 쓰러뜨려 열 장을 모으세요.','info');return}
  if(realmIdx()<5||P.fame<200){log('절세신공은 화경을 넘어 명성 200을 얻어야 온전히 쓸 수 있습니다.','info');return}
  if(P.mode!=='manual'&&!TOUCH){log('절세신공은 수동초식 상태에서만 펼칠 수 있습니다. (Tab)','info');return}
  if(P.scd.신공>0)return;P.scd.신공=5;const n=P.sg.name;showBanner(n,'절세신공');P.flash=.4;P.flashCol='255,215,120';
  if(n==='역천용상비전'){P.buff.ult=5;P.ucd=0}
  else if(n==='사신십삼탈혼')P.buff.crit=5;
  else for(const o of foes())if(dist(o,P)<4.5){if(n==='백환수인')o.slow=5,o.bind=5;else{o.nohe=5;damage(o,Math.round(atk()*1.2),.2,.4);fBolt(null,o,'200,170,255',.8)}}
  fx.push({t:'ring',x:P.x,y:P.y,life:.5,max:.5});
}
function face(tx,ty){const dx=tx-P.x,dy=ty-P.y,l=Math.hypot(dx,dy);if(l>.01){P.fx=dx/l;P.fy=dy/l}}

// ================= 내공 수련, 기본기, 길들이기 =================
function trainQi(){
  {const cw=capWhy('ne');if(cw){log(`${cw}. 벽을 깨야 내공이 더 쌓인다.`,'info');return}}
  const c=qiCost(P.side,P.qiN);if(P.vit<c){log(`활력이 부족합니다. (필요 ${c})`,'info');return}
  if(inCombat()){log('싸움 중에는 운기할 수 없습니다.','info');return}
  const done=()=>{P.vit-=c;const g=qiGain();qiAccAdd(g);P.qiN++;recalc();P.qi=P.maxQi;fx.push({t:'lvl',x:P.x,y:P.y,z:P.z||0,life:1.2});
    log(`운기조식으로 내공이 ${g} 늘었습니다. (${P.qiN}회차, 다음 ${qiCost(P.side,P.qiN)})`,'xp');
    qiTrained();renderOpen()};
  // 인물창에서 누르면 창을 닫지 않고 그 자리에서 잠깐 운기한 뒤 결과를 보여 준다 (창이 열려 있는 동안 시간은 멈춰 있다)
  if(panel==='char'){if(P.qiTraining)return;P.qiTraining=true;renderOpen();setTimeout(()=>{P.qiTraining=false;if(P.hp>0)done();renderOpen()},900);return}
  P.chan={t:0,dur:1.6,label:'내공 수련',fn:done};
}
const statCost=k=>Math.round((12+Math.max(0,P.st[k]-P.base[k])*6)*(P.hgt?BODY.hg.cost:1));   // 환골탈태한 몸은 -20% (g_body.js)
function trainStat(k){
  const cw=capWhy(k);if(cw){log(`${cw}. 벽을 깨야 더 오른다.`,'info');return}   // v248 성장 상한 (g_hwadu.js)
  const c=statCost(k);if(P.vit<c){log(`활력이 부족합니다. (필요 ${c})`,'info');return}
  P.vit-=c;P.st[k]++;recalc();log(`${STATS.find(s=>s.k===k).n}이(가) 1 올랐습니다.`,'sys');renderOpen();
}
const inCombat=()=>mobs.some(m=>m.hp>0&&m.aggro&&!m.d.villager&&dist(m,P)<7);
function tame(e){
  if(!e||e.hp<=0)return;const d=e.d;
  if(!d.beast){log('짐승만 길들일 수 있습니다.','info');return}if(!d.tame){log(`${e.kind}은(는) 길들일 수 없습니다.`,'info');return}
  if(allies.filter(a=>a.kind==='pet').length>=5){log('짐승은 다섯 마리까지 데리고 다닐 수 있습니다.','info');return}
  if(dist(e,P)>3){P.target=e;log('가까이 다가가야 합니다.','info');return}
  if(P.vit<d.tame){log(`활력이 부족합니다. (필요 ${d.tame})`,'info');return}
  P.vit-=d.tame;const ch=clamp(P.maxQi/(d.tame*4)*(e.hp<e.maxHp*.5?1.3:1),.05,.92);
  if(Math.random()<ch){mobs.splice(mobs.indexOf(e),1);const a=mkAlly('pet',e.kind,e.x,e.y);a.hp=Math.max(1,e.hp);allies.push(a);if(P.target===e)P.target=null;
    log(`${e.kind}을(를) 길들였습니다. (성공률 ${Math.round(ch*100)}%)`,'xp');fx.push({t:'lvl',x:e.x,y:e.y,life:1.2})}
  else{log(`길들이기에 실패했습니다. (성공률 ${Math.round(ch*100)}%)`,'dmg');if(!d.passive)e.aggro=true;else e.flee=3,e.fleeFrom=P}
}
function mkAlly(kind,k,x,y){
  if(kind==='pet'){const d=MOBS[k];return{kind,k,d,name:k,x,y,hp:d.hp*1.2,maxHp:d.hp*1.2,atk:d.atk||4,sp:d.sp,reach:1.2,age:R1(1,4),life:d.life,mode:'follow',cd:0,hit:0,fx:1,fy:1,moving:false,bob:Math.random()*6,swing:0}}
  return{kind:kind==='sect'?'sect':'disciple',k:'제자',d:{pal:'disciple'},name:k,x,y,lv:1,xp:0,hp:120,maxHp:120,atk:9,sp:2.6,reach:1.3,mode:'follow',cd:0,hit:0,fx:1,fy:1,moving:false,bob:Math.random()*6,swing:0,wind:0};
}
function discipleXp(a,v){a.xp+=v;if(a.xp>=a.lv*6){a.xp=0;a.lv++;a.maxHp+=30;a.hp=a.maxHp;a.atk+=3;gainVit(15);P.fame+=1;log(`제자 ${a.name}이(가) ${a.lv}단계로 성장했습니다. 사부로서 활력 +15`,'xp')}}

// ================= 기연 =================
function giyeon(src){const c={src,done:false};runHooks('giyeon',c);if(c.done)return;giyeonBase(src);runHooks('giyeonDone',c)}
function giyeonBase(src){
  // v157 (사용자 2026-10-20): 기연으로 얻은 영약·비급은 바로 먹거나 익히지 않고 행낭에 들어온다. 쓰고 읽는 것은 플레이어가 한다
  const r=Math.random(),gy=gyRoll(src);
  if(gy){const a=gyGive(gy);feat(`기연으로 ${a.n}의 비급을 얻었다`);showBanner(a.n,a.made?`${AGR[a.grade]} 기연 무공 비급`:'천고의 기연 무공 비급');fx.push({t:'lvl',x:P.x,y:P.y,z:P.z||0,life:1.6});return}
  if(r<.25&&P.wis<10){addMat('청명단');log('기연: 청명단을 얻었습니다. 먹으면 오성이 오릅니다. (행낭)','xp')}
  else if(r<.5){const k=pick(Object.keys(GYC.fruits));addMat(k);log(`기연: 영과 [${k}]을(를) 얻었습니다. (행낭)`,'xp')}
  else if(r<.7){addMat('천년영지');log('기연: 천년 영지를 얻었습니다. 먹으면 내공이 40 늡니다. (행낭)','xp')}
  else if(r<.85){const n=pick(Object.keys(SHINGONG));P.bag.push(mkGPage(n,src==='chest'?2:1));log(`기연: 절세신공 [${n}]의 잔결을 얻었습니다. 행낭에서 읽으세요.`,'xp')}
  else{const b=randomBook();P.bag.push(b);log(`기연: 낡은 비급 [${b.name}]을(를) 발견했습니다. (행낭)`,'xp')}
  feat(`기연을 만났다`);showBanner('기연','하늘이 내린 인연');fx.push({t:'lvl',x:P.x,y:P.y,z:P.z||0,life:1.2});
}
