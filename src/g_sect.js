// ================= 세력과 문파: 정의맹(정파) · 사천맹(사파) · 마교 =================
// 문파마다 고유 무공이 있다. 일반 무공은 임무로 쌓은 공적으로 비급을 받아 익히고, 고급 무공은 가입할 때 받는다.
// 설계: docs/세력_문파_설계.md
const ALLY=GD.ALLY;
// [id, 이름, 세력, 등급(big/small/one), 소개, 무공들 [이름, 무기, 오행, 'n'일반|'h'고급]]
const SECT_DATA=GD.SECT_DATA;
const SECTS={};SECT_DATA.forEach(([id,n,al,tier,d,arts],i)=>{SECTS[id]={id,n,al,tier,d,i,arts:arts.map((a,j)=>({id:`S_${id}_${j}`,n:a[0],cls:a[1],el:a[2],hi:a[3]==='h',mid:a[3]==='m',late:a[4]==='late'}))}});   // late: 나중에 더한 무공. 초식 이름 차례(formName)를 밀지 않게 맨 뒤에 만든다 (addSectArts)
// 입문공 세트 (사용자 결정 2026-10-13): 가입하면 문파 주력 무기의 제일 낮은 등급 무공(첫 초식, 등급은 항상 하승 · addSectArts) + 제일 낮은 등급 보법·경공 + 문파 심법 1단계를 한 묶음으로 익힌다. 데이터 data/sects.json START.
// 고급 무공은 더 이상 가입 선물이 아니라 입문 뒤 공적으로 비급을 받는다 (mbuy, 직위 HI_RANK).
const START=GD.START||{};
function startSet(s){const st=START[s.id]||{};let art=s.arts.find(a=>a.n===st.art&&!a.hi)||s.arts.find(a=>!a.hi)||s.arts[0];
  // v235 군부: 고른 부대의 하승 무공이 입문공 (g_gunbu.js)
  const gu=s.id==='geumgun'&&typeof P!=='undefined'&&P&&P.gbu&&SABU.geumgun&&SABU.geumgun.find(u=>u.cls===P.gbu);if(gu)art={id:gu.path[0],n:ARTS[gu.path[0]].n,cls:gu.cls};
  // v187: 보법·경공은 문파마다 고유한 것의 입문(중승) 단계 (g_sectmove.js). 없으면 START의 공용 비급
  const sb=typeof BOBS!=='undefined'&&BOBS[`B_${s.id}_1`]?`B_${s.id}_1`:null,sg=typeof GGS!=='undefined'&&GGS[`G_${s.id}_1`]?`G_${s.id}_1`:null;
  return{w:gu?gu.cls:st.w||art.cls,art,bob:sb||(st.bob&&typeof BOBS!=='undefined'&&BOBS[st.bob]?st.bob:null),gg:sg||(st.gg&&typeof GGS!=='undefined'&&GGS[st.gg]?st.gg:null),sim:typeof SIM!=='undefined'&&SIM[`N_${s.id}_1`]?`N_${s.id}_1`:null}}
function startSetTxt(s){const k=startSet(s),n=[`[${k.art.n}]`];if(k.bob)n.push(`보법 [${BOBS[k.bob].n}]`);if(k.gg)n.push(`경공 [${GGS[k.gg].n}]`);if(k.sim)n.push(`심법 [${SIM[k.sim].n}]`);return n.join(' · ')}
function giveStartSet(s){const k=startSet(s),got=[];
  if(!P.arts[k.art.id]){P.arts[k.art.id]={p:0,f:ARTS[k.art.id].forms.map((f,i)=>i===0)};got.push(`${k.art.n} · ${ARTS[k.art.id].forms[0].n}`)}
  if(k.bob&&learnBob(k.bob,1))got.push(BOBS[k.bob].n);
  if(k.gg&&learnGg(k.gg,1))got.push(GGS[k.gg].n);
  if(k.sim&&!simKnown(k.sim)){if(typeof sangong==='function')sangong(SIM[k.sim].sc);simLearn(SIM[k.sim]);got.push(SIM[k.sim].n)}
  // 주력 무기가 없으면 수련용 병기 하나 (권은 맨손)
  if(k.w!=='권'&&!(P.eq.weapon&&P.eq.weapon.cls===k.w)&&!P.bag.some(it=>it.slot==='weapon'&&it.cls===k.w)&&P.bag.length<24){const w=mkWeapon(k.w,.85,0);P.bag.push(w);got.push(w.name)}
  return got}
const artSect=artId=>{const a=typeof ARTS!=='undefined'&&ARTS[artId];if(a&&(a.made||a.gy||a.sabu))return(a.sect&&SECTS[a.sect])||null;const m=/^S_(\w+)_\d+$/.exec(artId);return m?SECTS[m[1]]||null:null};
// 중견문파(2026-10-08): 오대세가·사천당가, 새외 사대 세력. 본산이 두 맵이다 (g_stage.js)
const TIERN=GD.TIERN,FIVE=GD.FIVE||[],SEOE=GD.SEOE||[];   // 세외오궁(사용자 2026-11-11): 야수궁·북해빙궁·만독문·포달랍궁·장백파는 대문파
const isSeoe=s=>!!s&&SEOE.includes(s.id);   // 오대세가(사용자 요청 2026-10-12): 정의맹 세가 다섯은 대문파 등급으로 친다
const isFive=s=>(typeof LORE_ON!=='undefined'?loreFive():FIVE).includes(s.id),   // v213: 오대세가 다섯째 자리는 생마다 (g_lore.js)
  tierName=s=>isFive(s)?'오대세가':isSeoe(s)?'세외오궁':TIERN[s.tier];
// 무공 등급: 대문파(9파1방·사천맹 4대문파·마교)는 일반 상승·고급 절정, 군소문파는 일반 중승·고급 상승. 문파 밖 무공은 하승.
// 등급이 높을수록 초식·필살기가 세고 비급 공적이 비싸며, 숙련은 더디게 오른다. 설계: docs/세력_문파_설계.md 15장
// 4번 천고는 기연으로만 얻는 무공의 등급이다 (g_giyeon.js)
const AGR=GD.AGR,AGR_C=GD.AGR_C;
const GMUL=GD.GMUL,GULT=GD.GULT,GCOST=GD.GCOST,GMAST=GD.GMAST;
const sectGrade=(s,hi)=>s.tier==='small'?(hi?2:1):s.tier==='mid'?2:(hi?3:2);
// v180 (사용자 2026-10-26 "문파에도 중승무공 추가해"): 문파마다 그 문파에 없는 병기로 중승 일반 무공 하나(맹마다 병기가 고르게)(data/sects.json 넷째 칸 'm'). 입문공(하승) → 중승 → 상승·절정
const artGradeOf=(s,a)=>a.mid?1:!a.hi&&START[s.id]&&START[s.id].art===a.n?0:a.hi&&s.tier==='mid'?3:sectGrade(s,a.hi);   // v234: 중견문파 장문절기(고급 무공)는 절정. 그 문파에서 가장 높은 등급이어야 한다
const artGrade=id=>(ARTS[id]&&ARTS[id].grade)||0;
// v194 (점검): 문파 비급의 직위 조건. 등급별 최소 직위(ART_RANK)와 고급 무공 초식별 직위(HI_RANK) 가운데 높은 쪽
const ART_RANK=GD.ART_RANK||[0,0,1,2,3];
// v213: 세가 방계·불문 속가 제자는 고급 무공 직위가 한 단 높다 (kinPen, g_lore.js). 맨 위 직위를 넘지 않는다
const artNeedRank=(a,fi)=>{const v=Math.max(ART_RANK[Math.min(artGrade(a.id),ART_RANK.length-1)]||0,a.hi?HI_RANK[fi]||0:0),k=typeof kinPen==='function'?kinPen(a):0;return k?Math.min(v+k,rankTop(artSect(a.id).id)):v};
const gradeTag=g=>`<small class="${AGR_C[g]}">${AGR[g]}</small>`;
// buildArts에서 부른다: 문파 무공을 일반 무공과 같은 틀(초식 무늬 풀)로 만든다
// v316 SECT_ADD (사파 소문파 9곳, 2026-12-17): 나중에 더한 문파의 무공은 buildArts 맨 끝에서 따로 만든다(add=true). 다른 무공의 초식 이름이 밀리지 않게
const SECT_ADD=new Set(GD.SECT_ADD||[]);
function addSectArts(arts,pool,ults,formName,ultName,add){
  for(const late of[false,true])for(const s of Object.values(SECTS))for(const a of s.arts){if(!!a.late!==late||SECT_ADD.has(s.id)!==!!add)continue;
    const side=ALLY[s.al].side,k=a.hi?6:a.mid?5:Math.max(3,Math.min(4,FORMN[a.el])),r=rng(31+a.n.charCodeAt(0)*17+a.n.charCodeAt(a.n.length-1)*5+s.i);
    const pick=pickForms(pool[a.cls],r,k);
    // 입문공(START.art, 사용자 2026-10-14 v101)은 문파 등급과 상관없이 하승이다: 가입 때 받는 무공은 늘 제일 낮은 등급이어야 한다
    const g=artGradeOf(s,a),mul=GMUL[g];
    const off=OFFICIAL[a.n];   // 이름난 무공(양의검법 등)은 정해진 초식 이름을 쓴다. formName()은 그대로 불러 다른 무공의 초식 이름이 밀리지 않게 한다
    const forms=pick.map((f,i)=>({...f,n:(n=>off&&off.forms[i]||n)(formName()),req:REQ[i],cost:Math.round(COST[i]*(a.hi?1.2:1)),bonus:BONUS[i],qp:GD.QSTAR.pct[i],m:f.m*(1+.06*i)*mul}));
    const u=ults[a.cls][(s.i+a.n.length)%ults[a.cls].length],EC=EL[a.el];
    arts[a.id]=artFx({id:a.id,side,cls:a.cls,el:a.el,n:a.n,forms,sect:s.id,hi:a.hi,
      grade:g,ult:{n:(n=>off?off.ult:n)(ultName()),steps:[F('','circle',{rad:2.8,m:GULT[g][0],stun:.3}),...u.steps.map(x=>({...x,m:(x.m||1)*GULT[g][1],delay:(x.delay||0)+.18}))]},
      d:`${s.n}(${tierName(s)})의 ${AGR[g]} ${a.hi?'고급':'일반'} 무공 · ${CLASS[a.cls].n}. 초식 ${forms.length}개와 필살기.`});
  }
  linkSameArts(arts);
}
// ---- v234 사부 로드맵 (사용자 2026-11-03): 정파·사파 문파마다 장로 사부 둘~셋, 사부마다 병기가 다른 하승→중승→상승→절정 무공 길 ----
// 문파에 원래 있는 같은 병기·같은 등급의 일반 무공은 그 칸에 쓰고, 빈 칸은 사부의 비전 무공을 새로 만든다 (data/sabu.json, g_sabu.js)
const SABU={};   // v236 마교(천마신교)도 장로원 장로가 인연 사부다 (g_imagok.js). 마교 당 무공은 당 규칙(mgArtBlock)을 따르므로 사부 길에 넣지 않는다
const sabuOn=s=>!!s&&(s.al==='jeong'||s.al==='sacheon'||s.al==='seoe');
function addSabuArts(arts,pool,ults,formName,ultName,add){const D=GD.SABU;if(!D)return;const used=new Set(Object.values(arts).map(a=>a.n));
  for(const s of Object.values(SECTS)){if(!sabuOn(s)&&s.id!=='cheonma'||SECT_ADD.has(s.id)!==!!add)continue;const r=rng(7717+s.i*131),pk=a=>a[Math.floor(r()*a.length)];
    const top=s.tier==='small'?2:3,n=D.n[s.tier]||2,st=START[s.id]||{},cl=[st.w,...s.arts.map(a=>a.cls)].filter((c,i,a)=>c&&a.indexOf(c)===i&&CLS.includes(c));
    for(const c of['검','도','권','창','봉'])if(cl.length<n&&!cl.includes(c))cl.push(c);
    const el=(s.arts[0]||{}).el||'금',hoP=(D.ho[el]||D.ho.금).slice(),title=D.title[s.id]||D.title._,taken=new Set();SABU[s.id]=[];
    for(let k=0;k<n;k++){const cls=cl[k];let ho=pk(hoP);hoP.splice(hoP.indexOf(ho),1);const path=[];
      for(let g=0;g<=top;g++){const ex=s.id!=='cheonma'&&s.arts.find(a=>a.cls===cls&&!a.hi&&!taken.has(a.id)&&artGradeOf(s,a)===g);
        if(ex){taken.add(ex.id);path.push(ex.id);continue}
        const id=`S_${s.id}_t${k}_${g}`,mul=GMUL[g];const cand=[g?ho+pk(D.mid[g])+D.suf[cls]:ho+D.suf0[cls],...[1,2,3].flatMap(j=>D.mid[j].map(w=>ho+w+D.suf[cls]))];const nm=cand.find(x=>!used.has(x))||[ho+s.n.slice(0,2)+D.suf0[cls],...Object.values(D.ho).flat().flatMap(h=>[h+D.suf0[cls],...[1,2,3].flatMap(j=>D.mid[j].map(w=>h+w+D.suf[cls]))])].find(x=>!used.has(x))||ho+s.n+D.suf0[cls];used.add(nm);   // 이름이 모자라면 다른 호(號)에서 빌린다 (세외오궁 대문파로 사부 무공이 늘어 v252)
        const forms=pickForms(pool[cls],r,D.forms[g]).map((f,i)=>({...f,n:formName(),req:REQ[i],cost:Math.round(COST[i]*(g>=3?1.2:1)),bonus:BONUS[i],qp:GD.QSTAR.pct[i],m:f.m*(1+.06*i)*mul}));
        const u=ults[cls][(s.i+k+g)%ults[cls].length];
        arts[id]=artFx({id,side:ALLY[s.al].side,cls,el,n:nm,forms,sect:s.id,sabu:k+1,grade:g,
          ult:{n:ultName(),steps:[F('','circle',{rad:2.8,m:GULT[g][0],stun:.3}),...u.steps.map(x=>({...x,m:(x.m||1)*GULT[g][1],delay:(x.delay||0)+.18}))]},
          d:`${s.n} ${ho} ${title}의 ${AGR[g]} 독문 무공 · ${CLASS[cls].n}. 그 사부의 제자만 사부에게 직접 받는다. 초식 ${forms.length}개와 필살기.`});
        path.push(id)}
      SABU[s.id].push({k,ho,n:`${ho} ${title}`,cls,path,say:D.say[cls]||''})}}
  // v254 종남 세 검관 (data/jongnam.json, g_jongnam.js): 위에서 만든 사부 길을 계통에 맞게 다시 다듬는다. formName·ultName을 부르지 않아 다른 문파 초식 이름이 밀리지 않는다
  if(add)return;
  const J=GD.JONGNAM,js=J&&SECTS[J.sid];if(js&&SABU[js.id]){const r=rng(7717+js.i*131+5);
    for(const gw of J.gwan){const m=SABU[js.id][gw.k];if(!m)continue;Object.assign(m,{ho:gw.ho,hall:gw.hall,n:`${gw.hall}${gw.title||'주'}`,gd:gw.d});if(m.cls!==gw.cls){m.cls=gw.cls;m.say=D.say[gw.cls]||''}
      const cls=gw.cls,el=(js.arts[0]||{}).el||'금',dd=g=>`${js.n} ${gw.hall}의 ${AGR[g]} 무공 · ${CLASS[cls].n}. ${gw.d}. 그 관주의 제자만 관주에게 직접 받는다.`;
      m.path=m.path.map((id,g)=>{const a=arts[id],nm=gw.arts[g];if(a&&a.cls===cls){if(a.sabu){if(nm)a.n=nm;a.d=`${dd(g)} 초식 ${a.forms.length}개와 필살기.`}return id}
        const nid=a&&a.sabu?id:`S_${js.id}_t${gw.k}_${g}`,mul=GMUL[g],forms=pickForms(pool[cls],r,D.forms[g]).map((f,i)=>({...f,n:`${gw.ho}${i+1}식`,req:REQ[i],cost:Math.round(COST[i]*(g>=3?1.2:1)),bonus:BONUS[i],qp:GD.QSTAR.pct[i],m:f.m*(1+.06*i)*mul}));
        const u=ults[cls][(js.i+gw.k+g)%ults[cls].length],un=a&&a.sabu&&a.ult?a.ult.n:(gw.ult||{})[g]||`${gw.ho}귀일`;
        arts[nid]=artFx({id:nid,side:ALLY[js.al].side,cls,el,n:nm||`${gw.ho}${D.suf0[cls]}`,forms,sect:js.id,sabu:gw.k+1,grade:g,
          ult:{n:un,steps:[F('','circle',{rad:2.8,m:GULT[g][0],stun:.3}),...u.steps.map(x=>({...x,m:(x.m||1)*GULT[g][1],delay:(x.delay||0)+.18}))]},d:`${dd(g)} 초식 ${forms.length}개와 필살기.`});
        return nid})}
    for(const[id,nm]of Object.entries(J.rename||{}))if(arts[id]){arts[id].n=nm;const sa=js.arts.find(a=>a.id===id);if(sa)sa.n=nm}
    for(const[id,L]of Object.entries(J.forms||{}))if(arts[id])arts[id].forms.forEach((f,i)=>{if(L[i])f.n=L[i]});
    for(const a of Object.values(arts))if(a.cls==='검'&&(a.sect===js.id||js.arts.some(q=>q.id===a.id))&&J.pung&&!(a.d||'').includes('중검'))a.d=(a.d||'')+J.pung.d}
  // v235 군부: 병기마다 부대, 부대마다 하승→절정 무고 무공 (사부 대신 부대. g_gunbu.js)
  const GB=GD.GUNBU,gs=SECTS.geumgun;if(GB&&gs){const r=rng(9311),taken=new Set();SABU.geumgun=GB.units.map((u,k)=>{const path=[];
    for(let g=0;g<=3;g++){const ex=gs.arts.find(a=>a.cls===u.cls&&!a.hi&&!taken.has(a.id)&&artGradeOf(gs,a)===g);if(ex){taken.add(ex.id);path.push(ex.id);continue}
      const id=`S_geumgun_t${k}_${g}`,mul=GMUL[g],cand=[g?u.ho+D.mid[g][k%D.mid[g].length]+D.suf[u.cls]:u.ho+D.suf0[u.cls],...[1,2,3].flatMap(j=>D.mid[j].map(w=>u.ho+w+D.suf[u.cls]))],nm=cand.find(x=>!used.has(x));used.add(nm);
      const forms=pickForms(pool[u.cls],r,D.forms[g]).map((f,i)=>({...f,n:formName(),req:REQ[i],cost:Math.round(COST[i]*(g>=3?1.2:1)),bonus:BONUS[i],qp:GD.QSTAR.pct[i],m:f.m*(1+.06*i)*mul}));
      const uu=ults[u.cls][(k+g)%ults[u.cls].length];
      arts[id]=artFx({id,side:null,cls:u.cls,el:'금',n:nm,forms,sect:'geumgun',sabu:k+1,grade:g,
        ult:{n:ultName(),steps:[F('','circle',{rad:2.8,m:GULT[g][0],stun:.3}),...uu.steps.map(x=>({...x,m:(x.m||1)*GULT[g][1],delay:(x.delay||0)+.18}))]},
        d:`황궁 무고에 전하는 금군 ${u.n}의 ${AGR[g]} 무공 · ${CLASS[u.cls].n}. 금군 직위가 오르면 공적으로 비급을 받는다. 초식 ${forms.length}개와 필살기.`});
      path.push(id)}
    return{k,ho:u.ho,n:u.n,cls:u.cls,path,say:''}})}}
// 같은 이름의 무공은 하나다 (사용자 2026-10-23): 정·사 계열 기본 무공(정도0 등)이 문파 무공(하북팽가 오호단문도 등)과 이름·성향·병기가 같으면
// 문파 무공이 진짜다(고급 무공과 겹치던 기본 무공 태극혜검은 태청검법으로 이름을 바꿨다: 아무 데서나 절정 비급이 나오지 않게). 기본 번호는 문파 무공을 가리키는 별칭이 되어(열거되지 않게) 비급·무관·전리품이 모두 문파 무공 하나로 모인다.
function linkSameArts(arts){
  const sect={};for(const a of Object.values(arts))if(a.sect)sect[a.side+a.cls+a.n]=a;
  for(const id of Object.keys(arts)){const a=arts[id],s=!a.sect&&!a.base&&sect[a.side+a.cls+a.n];
    if(s)Object.defineProperty(arts,id,{value:s,enumerable:false,configurable:true,writable:true})}}
// 별칭 번호 → 진짜 번호 (저장 옮기기에서 쓴다)
const artAliases=()=>{const m={};for(const id of Object.getOwnPropertyNames(ARTS))if(ARTS[id]&&ARTS[id].id!==id)m[id]=ARTS[id].id;return m};
// ---- 가입 조건 ----
// 성향 문: 정의맹은 정파, 사천맹은 사파만. 마교는 정·사를 가리지 않는다 (사용자 2026-10-15 v102 "정파여도 마교에 가입할 수 있게").
const sideOk=al=>al==='magyo'||al==='seoe'||P.side===ALLY[al].side;   // 세외오궁은 정·사 누구든 받는다
// 무공의 정·사 계열 제한: 내 성향과 같거나, 내 문파(마교)의 무공이면 읽고 익힐 수 있다
const artSideOk=a=>!a.side||a.side===P.side||(!!a.sect&&a.sect===P.sect);
function joinBlock(s){
  const al=ALLY[s.al];
  if(!sideOk(s.al))return `${SIDES[al.side].n}만 받는다.`;
  if(typeof repGrudge==='function'&&P.sect!==s.id&&repGrudge(s.id))return repGrudge(s.id)+'. 제자로 받지 않는다.';   // v182 우호도
  if(G.seal&&G.seal[s.id])return `${s.n}은(는) 봉문 중이라 제자를 받지 않는다.`;
  if(typeof sectPop==='function'&&sectPop(s.id)<=0)return `${s.n}은(는) 멸문해 폐허만 남았다.`;
  if(G.mdead&&G.mdead[s.id])return `${s.n}은(는) ${masterTitle(s)} 자리가 비어 제자를 받지 않는다.`;
  if(G.occ&&G.occ[s.id])return `${s.n} 본산은 점령당해 ${masterTitle(s)}이 없다. 먼저 되찾아야 한다.`;
  if(s.id==='cheonma'&&typeof imkJoinBlock==='function'&&imkJoinBlock())return imkJoinBlock();   // v236 입마곡 탈락
  if(P.sect===s.id)return '이미 이 문파의 제자다.';
  if(P.sect&&P.sect!=='own'&&SECTS[P.sect])return `이미 ${SECTS[P.sect].n}의 제자다. 먼저 하산(탈퇴)해야 한다.`;
  if(P.sect==='own')return '스스로 세운 문파의 문주다.';
  if(P.acad&&P.acad.rec===s.id)return null;
  if(typeof mgrJoinOk==='function'&&mgrJoinOk(s))return null;   // 마교 추천서: 명성·악업 조건을 묻지 않는다 (g_mgrec.js)   // 무관 추천서: 명성·나이 조건을 묻지 않는다 (g_academy.js)
  if(s.al==='gunbu')return P.evil>=30?'악업이 30 이상이면 군부가 받지 않는다.':P.age<16?'16세는 되어야 병졸로 뽑는다.':P.fame>=30?null:'명성 30은 있어야 금군이 받는다.';
  if(s.tier==='one')return P.fame>=100||P.evil>=80?null:'명성 100 또는 악업 80이 있어야 마교가 부른다.';
  if(s.tier==='big'){if(s.al==='jeong'&&P.evil>=50)return '악업이 50 이상이면 정파 대문파가 받지 않는다.';return P.age<18||P.fame>=50?null:'18세 전이거나 명성 50 이상이어야 한다.'}
  return null}
// ---- 임무: 세력마다 맡길 일이 다르고, 문파마다 두 가지씩 해마다 바뀐다 ----
const SMIS=GD.SMIS;
function sectMissions(s){const pool=SMIS[s.al],y=Math.floor(realAge()),a=(s.i*3+y)%pool.length,b=(s.i*3+y+1+(s.i%2))%pool.length;
  return [a,b===a?(a+1)%pool.length:b].map(i=>({...pool[i],n:`[${s.n}] ${pool[i].n}`,sect:s.id,vit:Math.round(pool[i].merit*1.5),fame:Math.round(pool[i].merit/5),good:s.al==='jeong'?3:0,key:`${s.id}:${i}:${y}`}))}
// 직위가 일대제자(조장·향주) 이상이면 자기 문파 비급이 20% 싸다 (g_faction.js)
const meritCost=(a,fi)=>Math.round(GCOST[artGrade(a.id)]*(fi+1)*rankDisc(artSect(a.id).id)*dangDisc(a.id)*(typeof repDisc==='function'?repDisc(artSect(a.id).id):1));   // v182: 우호 단계 문파 10% 할인
// ---- 세력 연락관 창 ----
let sectView=null;
function allianceDlg(alId){
  const al=ALLY[alId],mine=P.sect&&SECTS[P.sect];
  if(sectView&&SECTS[sectView]&&SECTS[sectView].al===alId)return sectDetail(SECTS[sectView]);
  const row=s=>{const m=P.merit[s.id]||0;return `<div class="it"><div>${embImg(s.id,20)} ${s.n}${P.sect===s.id?' <small class="good">내 문파</small>':''}<span>${AGR[Math.min(...s.arts.map(a=>artGrade(a.id)))]}~${AGR[Math.max(...s.arts.map(a=>artGrade(a.id)))]} 무공 · ${[...new Set(s.arts.map(a=>CLASS[a.cls].n))].join('·')} · 주력 ${startSet(s).w}${m?` · 공적 ${m}`:''}</span></div><div class="ib">${B('sview:'+s.id,'보기')}</div></div>`};
  const list=liveSects().filter(s=>s.al===alId),out=typeof LORE_ON!=='undefined'?loreNineOut:()=>false,seat=s=>typeof LORE_ON!=='undefined'&&LORE.ver.nine.includes(s.id)&&!out(s.id);   // v213: 구파 아홉째 자리는 생마다 (g_lore.js)
  const big=list.filter(s=>((s.tier==='big'||s.tier==='one')&&!isFive(s)&&!out(s.id))||seat(s)),five=list.filter(isFive),nine=list.filter(s=>out(s.id)&&!isFive(s)),mid=list.filter(s=>s.tier==='mid'&&!isFive(s)&&!seat(s)&&!out(s.id)),small=list.filter(s=>s.tier==='small'&&!seat(s)&&!out(s.id));
  const head=!sideOk(alId)?`<p class="note">"${facName()} 사람이군. 우리 맹의 문은 그대에게 열려 있지 않다. 구경만 하시오."</p>`
    :`<p class="note">"${al.n}에 온 것을 환영하오."</p>`;
  return `${head}<p class="note">${al.d}</p>${mine?`<p class="note">지금 소속: <b>${mine.n}</b> (${ALLY[mine.al].n})</p>`:''}
    <h4 style="margin:0">${alId==='jeong'?'9파1방':alId==='sacheon'?'4대문파':alId==='gunbu'?'황성 금군':'본교'}</h4><div class="list">${big.map(row).join('')}</div>
    ${five.length?`<h4 style="margin:0">오대세가</h4><div class="list">${five.map(row).join('')}</div>`:''}
    ${nine.length?`<h4 style="margin:0">구파 자리를 다투는 문파 <small class="dim">이번 생엔 밖</small></h4><div class="list">${nine.map(row).join('')}</div>`:''}
    ${mid.length?`<h4 style="margin:0">중견문파</h4><div class="list">${mid.map(row).join('')}</div>`:''}
    ${small.length?`<h4 style="margin:0">소문파</h4><div class="list">${small.map(row).join('')}</div>`:''}${ownSectHtml(alId)}`;
}
// hq: 본산 장문인 앞에서 보는 창. 가입은 본산에서만 된다.
function sectDetail(s,hq){
  const al=ALLY[s.al],m=P.merit[s.id]||0,member=P.sect===s.id,jb=joinBlock(s),same=sideOk(s.al);
  const hi=s.arts.find(a=>a.hi);
  const arts=s.arts.map(a=>{const A2=ARTS[a.id],st=A(a.id),fi=A2.forms.findIndex((f,i)=>!(st&&st.f[i])),c=fi>=0?meritCost(a,fi):0,lock=a.hi&&!member,jl=a.hi&&member&&typeof jmOk==='function'&&!jmOk(A2);
    const mb=s.id==='cheonma'?mgArtBlock(a):'',kb=typeof kinBlock==='function'?kinBlock(A2,fi):'',why=!same?'':mb?mb:lock?'제자만':jl?(s.al==='gunbu'?'대장군만':s.id==='cheonma'?'소교주만':'대제자만'):fi<0?'모두 익힘':kb?kb:rankIdx(s.id)<artNeedRank(a,fi)?`${rankName(s.id,artNeedRank(a,fi))} 이상`:m<c?`공적 ${c} 필요`:'';
    return `<div class="it"><div style="color:rgb(${A2.ct})">${A2.n} ${gradeTag(A2.grade)} <small class="dim">${a.hi?'고급':'일반'}</small><span>${CLASS[a.cls].n} · 초식 ${A2.forms.length}개${st?` · 익힌 초식 ${st.f.filter(Boolean).length}`:''}${fi>=0?` · 다음 [${A2.forms[fi].n}] 숙련 ${A2.forms[fi].req}`:''}</span></div>
      <div class="ib">${same?B(`mbuy:${a.id}:${fi}`,why||`비급 · 공적 ${c}`,{d:!!why||P.bag.length>=24}):''}</div></div>`}).join('');
  // 지난해에 맡아 아직 들고 있는 임무도 보고할 수 있다 (해가 바뀌어도 임무는 사라지지 않는다)
  // v182 우호도: 다른 성향의 문파도 경계 이상이면 객원으로 임무를 준다. 원한이 깊으면(repGrudge) 같은 성향이라도 주지 않는다
  const hire=!same&&typeof repSect==='function'&&repStageOf(repSect(s.id))>=1,misOn=same||hire,gr=typeof repGrudge==='function'?repGrudge(s.id):'';
  const mis=misOn?missionRows(sectMissions(s),{take:qi=>'stake:'+s.id+':'+qi,lbl:'공적',can:!gr,why:gr}):'',old=misOn?oldMissionRows(q=>q.sect===s.id,sectMissions(s),'공적'):'';
  const membership=member?`${typeof sabuCard==='function'?sabuCard(s,hq):''}<div class="row2"><span class="note">${s.n}의 ${rankName(s.id)}다. 공적을 쌓고 본산의 승급 시험에 붙으면 직위가 오르고 고급 무공의 다음 초식을 받는다.</span>${B('sleave','하산하기')}</div>${typeof foundHqHtml==='function'?foundHqHtml(s,hq):''}${typeof sryCard==='function'?sryCard(true):''}${rankHtml(s)}${typeof sectGrowCard==='function'?sectGrowCard(s):''}${typeof mobilHtml==='function'?mobilHtml(s):''}${typeof ybHtml==='function'?ybHtml(s):''}${donateHtml(s)}${gycSectHtml(s)}`
    :!same?'':hq?`<div class="row2"><span class="note">${jb||(s.id==='geumgun'?`투신할 부대를 고른다. 그 부대의 하승 무공과 보법·경공·심법을 바로 익힌다. 직위가 오르면 황궁 무고에서 더 높은 등급을 받고, 어림군 최고 무공 [${hi.n}]은 대장군이 되면 황제가 하사한다.`:`가입하면 입문공 세트 ${startSetTxt(s)}을(를) 바로 익힌다. ${sabuOn(s)?`입문하면 동기 여섯과 서열을 겨뤄 사부를 고르거나 지명받는다. 장문절기 [${hi.n}]은 대제자만 받는다.`:`고급 무공 [${hi.n}]은 입문 뒤 공적으로 받는다.`}`)}${!jb&&typeof sangongTxt==='function'&&startSet(s).sim?` <b class="bad">${sangongTxt(SIM[startSet(s).sim].sc)}</b>`:''}</span>${s.id==='geumgun'&&typeof gbJoinHtml==='function'?gbJoinHtml(jb):B('sjoin:'+s.id,`${s.n} 가입`,{pri:1,d:!!jb})}</div>`
    :`<div class="row2"><span class="note">${jb?jb+' ':''}가입은 본산 ${hqPlace(s)}에서 ${masterTitle(s)}에게 청한다. 역참 말로 갈 수 있다.</span>${B('goto:'+hqId(s),`${hqPlace(s)} 가기 · 은자 ${POST_FEE}`,{d:P.silver<POST_FEE||REG===hqId(s)})}</div>`;
  return `<div class="row2"><span class="note">${embImg(s.id,26)} <b>${s.n}</b> · ${ALLY[s.al].n} ${tierName(s)} · 공적 ${m}</span>${hq?'':B('sview:','← 목록')}</div><p class="note">${s.d}</p>${membership}${typeof repSectHtml==='function'?repSectHtml(s):''}${typeof loreSectHtml==='function'?loreSectHtml(s):''}${garbHtml(s)}
    <h4 style="margin:0">고유 무공</h4><div class="list">${arts}</div>
    ${pasSectHtml(s)}
    ${simSectHtml(s)}
    ${bobSectHtml(s)}
    ${ggSectHtml(s)}
    ${misOn?`<div class="row2"><h4 style="margin:0">임무 <small class="dim">${hire?'객원 임무 · ':''}해마다 바뀐다 · 의뢰는 넷까지</small></h4>${B('open:quest','임무창')}</div><div class="list">${mis}${old}</div>`:''}${member?teachHtml():''}`;
}
// 사부의 가르침(숙련만 닿으면 언제든, 사용자 2026-10-23 한 해 한 번 제한 없앰)과 맹 공용 비급, 자기 문파 세우기는 기존 규칙 그대로
function teachHtml(){
  {const a=art(),M=typeof sbPathArt==='function'&&sbPathArt(a.id);if(M)return `<div class="row2"><span class="note">[${esc(a.n)}]은(는) 사부 <b>${esc(M.n)}</b>의 무공이라 초식도 ${sbWhere(SECTS[P.sabu.sid])}의 사부에게 직접 받는다.</span>${B('teach','가르침 청하기',{d:true})}</div>`}   // v237b
  const a=art(),s=A(a.id),fi=artSideOk(a)?a.forms.findIndex((f,i)=>!s.f[i]&&s.p>=f.req):-1,kb=fi>=0&&typeof kinBlock==='function'?kinBlock(a,fi):'',can=fi>=0&&!kb;
  return `<div class="row2"><span class="note">${kb?`[${a.forms[fi].n}]은(는) ${kb} 받는다`:fi>=0?`사부에게 [${a.forms[fi].n}]을(를) 전수받을 수 있다`:'지금 펼치는 무공에서 전수받을 초식이 없다'}</span>${B('teach','가르침 청하기',{d:!can})}</div>`}
function ownSectHtml(alId){
  if(!sideOk(alId))return '';
  if(P.sect==='own')return typeof estOwnHtml==='function'?estOwnHtml():'';   // 2026-11-29 장원·현판·제자 (g_estate.js)
  return typeof foundHtml==='function'?foundHtml():''}   // 2026-11-29 출사·이탈·낭인 (g_found.js)
function sectAct(a,x,y){const c={a,x,y,done:false,r:undefined};runHooks('sectAct',c);if(c.done)return c.r;c.r=sectActBase(a,x,y);runHooks('sectActDone',c);return c.r}
function sectActBase(a,x,y){
  switch(a){
    case'sview':sectView=x||null;return true;
    case'sjoin':{const s=SECTS[x];if(!s||joinBlock(s)||!(panel==='npc'&&panelArg&&(panelArg.hq===s.id||panelArg.jigak===s.id)))return true;P.sect=s.id;P.srank=P.srank||{};P.srank[s.id]=P.srank[s.id]||0;   // v176: 직위는 승급 시험으로 (g_ranktest.js)
      P.sectName=null;setTimeout(()=>log(`${s.n} ${rankName(s.id,0)}의 수련복을 입었습니다.`,'sys'),50);const k=startSet(s),got=giveStartSet(s);
      log(`${s.n}에 입문했습니다. 입문공으로 ${got.map(n=>`[${n}]`).join(' · ')}을(를) 받았습니다.`,'xp');showBanner(`${s.n} 입문`,`입문공 · ${k.art.n}`);
      feat(`${s.n}에 입문했다`);return true}
    case'sleave':{const s=SECTS[P.sect];if(!s)return true;if(!confirm(`${s.n}에서 하산할까요? 익힌 무공은 남지만 고급 무공의 다음 초식은 더 받을 수 없습니다.`))return true;
      P.sect=null;log(`${s.n}에서 하산했습니다.`,'info');return true}
    case'blearn':learnBob(x,1);return true;
    case'glearn':learnGg(x,1);return true;
    case'plearn':{const q=PAS[x];if(q&&q.sect)learnPas(x);return true}
    case'stake':{const s=SECTS[x],q=sectMissions(s)[+y];if(typeof repGrudge==='function'&&repGrudge(x))return true;if(q&&P.quests.length<4&&!P.quests.some(o=>o.key===q.key)&&!qDone(q.key)){P.quests.push({...q,have:0});log(`임무 ${q.n}을(를) 맡았습니다.`,'sys')}return true}
    case'goto':postGo(x);return true;
    case'mbuy':{const a2=ARTS[x],s=artSect(x),meta=s.arts.find(q=>q.id===x),fi=+y,c=meritCost(meta,fi);
      if(fi<0||(s.id==='cheonma'&&mgArtBlock(meta))||(typeof kinBlock==='function'&&kinBlock(a2,fi))||(meta.hi&&P.sect!==s.id)||(meta.hi&&typeof jmOk==='function'&&!jmOk(a2))||rankIdx(s.id)<artNeedRank(meta,fi)||(P.merit[s.id]||0)<c||P.bag.length>=24)return true;P.merit[s.id]-=c;P.bag.push(mkBook(x,fi));log(`${s.n}에서 [${a2.n} · ${a2.forms[fi].n}] 비급을 받았습니다. 행낭에서 읽으세요.`,'xp');return true}
  }
  return false}
// 예전 저장: 무당파('정')·혈교('사') 제자는 새 문파로 옮긴다. 무림전도 개편으로 없어진 문파는 같은 세력의 새 문파로 옮긴다
const SECT_MOVED={heuksa:'sama',cheolgeom:'eon',sinchang:'ak',cheongpung:'hyeongsan',geumgang:'cheonsan',chilsal:'dongjeong',salsu:'yasu',sahyeol:'gwangpung',eumyang:'podal',hyeolsu:'taeyang',mayeong:'bukhae'};
// 예전 무공 번호(S문파순번_n) → 새 번호(S_문파_n). 저장 글자 그대로 바꾼다
const OLD_ART={"0_0":'shaolin_0',"0_1":'shaolin_1',"0_2":'shaolin_2',"1_0":'mudang_0',"1_1":'mudang_1',"1_2":'mudang_2',"2_0":'hwasan_0',"2_1":'hwasan_1',"2_2":'hwasan_2',"3_0":'emei_0',"3_1":'emei_1',"3_2":'emei_2',"4_0":'kunlun_0',"4_1":'kunlun_1',"4_2":'kunlun_2',"5_0":'kongtong_0',"5_1":'kongtong_1',"5_2":'kongtong_2',"6_0":'jeomchang_0',"6_1":'jeomchang_1',"6_2":'jeomchang_2',"7_0":'cheongseong_0',"7_1":'cheongseong_1',"7_2":'cheongseong_2',"8_0":'jongnam_0',"8_1":'jongnam_1',"8_2":'jongnam_2',"9_0":'gaebang_0',"9_1":'gaebang_1',"9_2":'gaebang_2',"10_0":'namgung_0',"10_1":'namgung_1',"11_0":'moyong_0',"11_1":'moyong_1',"12_0":'paeng_0',"12_1":'paeng_1',"13_0":'jegal_0',"13_1":'jegal_1',"14_0":'hwangbo_0',"14_1":'hwangbo_1',"15_0":'dang_0',"15_1":'dang_1',"16_0":'eon_0',"16_1":'eon_1',"17_0":'ak_0',"17_1":'ak_1',"18_0":'hyeongsan_0',"18_1":'hyeongsan_1',"19_0":'cheonsan_0',"19_1":'cheonsan_1',"20_0":'hyeolrang_0',"20_1":'hyeolrang_0',"20_2":'hyeolrang_1',"21_0":'sama_0',"21_1":'sama_0',"21_2":'sama_2',"22_0":'mandok_0',"22_1":'mandok_0',"22_2":'mandok_1',"23_0":'gwiyeong_0',"23_1":'gwiyeong_0',"23_2":'gwiyeong_1',"24_0":'haomun_0',"24_1":'haomun_2',"25_0":'noklim_0',"25_1":'noklim_2',"26_0":'janggang_0',"26_1":'janggang_2',"27_0":'dongjeong_0',"27_1":'dongjeong_1',"28_0":'yasu_0',"28_1":'yasu_1',"29_0":'gwangpung_0',"29_1":'gwangpung_1',"30_0":'podal_0',"30_1":'podal_1',"31_0":'taeyang_0',"31_1":'taeyang_1',"32_0":'bukhae_0',"32_1":'bukhae_1',"33_0":'heukpung_0',"33_1":'heukpung_1',"34_0":'cheonma_0',"34_1":'cheonma_1',"34_2":'cheonma_2',"34_3":'cheonma_3'};
const migrateArtIds=raw=>raw&&raw.replace(/"S(\d+_\d+)"/g,(m,k)=>OLD_ART[k]?`"S_${OLD_ART[k]}"`:m);
function migrateSect(p=P,notes){if(!p)return;p.pas=p.pas||{};p.merit=p.merit||{};p.mtot=p.mtot||{};if(p.sect==='정')p.sect='mudang';else if(p.sect==='사')p.sect='hyeolrang';
  for(const o of[p.merit,p.mtot])for(const[a,b]of Object.entries(SECT_MOVED))if(o[a]!=null){o[b]=(o[b]||0)+o[a];delete o[a]}
  if(SECT_MOVED[p.sect]){p.sect=SECT_MOVED[p.sect];const m=`강호의 판도가 바뀌어 문파가 ${SECTS[p.sect].n}(으)로 옮겨졌습니다.`;notes?notes.push(m):setTimeout(()=>log(m,'sys'),600)}
  if(p.sect&&SECTS[p.sect]&&p.mtot[p.sect]==null)p.mtot[p.sect]=p.merit[p.sect]||0}
const sectName=()=>P.sect==='own'?P.sectName:P.sect&&SECTS[P.sect]?SECTS[P.sect].n:null;
