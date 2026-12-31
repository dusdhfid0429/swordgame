// ================= 시트 로더 (v123, 핸드오프 포맷) =================
// assets/<이름>/<이름>.png + .atlas.json + .clips.json 을 build.py가 장 표는 <script id="sheets">, 그림은 시트마다 <script class="sh">로 넣는다.
// 장(frame): r=[x,y,w,h] 아틀라스 안 자리, o=[x,y] 트림 조각을 캔버스에 놓는 좌상단, s=[w,h] 캔버스 크기, pv=[0.5,1] 기준점(발), sk={이름:[x,y]} 소켓(캔버스 좌표)
// 클립: f=장 번호 배열, fps, loop. 같은 캔버스·같은 기준점이라 장마다 자리 보정이 필요 없다 (참고 게임의 SpriteFrame + AnimationClip 구조)
const SHEETS={};
function unpackImage(src,binary=false){
  if(src.startsWith('data:'))return src;
  const a=src.indexOf(':'),b=src.indexOf(':',a+1);
  const bytes=new Uint8Array(Number(src.slice(a+1,b)));
  const digit=n=>n-(n>60?34:33);
  let bits=0,buffer=0,pos=0;
  for(let i=b+1;i<src.length&&pos<bytes.length;i+=2){
    const value=digit(src.charCodeAt(i))*91+digit(src.charCodeAt(i+1));
    buffer|=value<<bits;
    bits+=13;
    while(bits>=8&&pos<bytes.length){
      bytes[pos++]=buffer&255;
      buffer>>>=8;
      bits-=8;
    }
  }
  if(binary)return {bytes,type:'image/'+src.slice(0,a)};
  let raw='';
  for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return 'data:image/'+src.slice(0,a)+';base64,'+btoa(raw);
}

// data: 글을 짧은 blob: 주소로 바꾼다. data: 글을 그대로 주소로 쓰면 그림마다 긴 글이 렌더러에 여러 벌 남는다 (2026-12-23, t145). blob: 그림을 막는 곳이면 data: 로 다시 연다
function blobUrl(src){
  try{
    if(!src.startsWith('data:')){
      const {bytes,type}=unpackImage(src,true);
      return URL.createObjectURL(new Blob([bytes],{type}));
    }
    const s=atob(src.slice(src.indexOf(',')+1)),a=new Uint8Array(s.length);
    for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);
    return URL.createObjectURL(new Blob([a],{type:src.slice(5,src.indexOf(';'))}));
  }catch(e){return ''}
}
// 압축 원본은 바이트에서 곧바로 Blob을 만든다. 긴 base64 문자열은 대체 경로에서만 만든다.
function blobImg(im,src){
  const u=blobUrl(src);
  if(!u){im.src=unpackImage(src);return im}
  im.onerror=()=>{im.onerror=im.onload=null;im.src=unpackImage(src)};im.onload=()=>{im.onerror=im.onload=null;src=''};im.src=u;return im}
{const el=document.getElementById('sheets'),J=el?JSON.parse(el.textContent):{},T={};document.querySelectorAll('script.sh').forEach(e=>{T[/** @type {HTMLElement} */(e).dataset.k]=e.textContent;e.remove()});
  for(const n in J){const s=J[n],img=new Image(),pending=n==='technique'?T[n]:null;
    if(!pending)blobImg(img,T[n]);
    SHEETS[n]={img,pending,frames:s.frames,clips:s.clips,imgM:img,srcF:T[n+'_f']||null,sex:'m'}}
  if(el)el.remove()}   // 큰 base64 글을 문서에 남기지 않는다
// 2026-12-22 (동훈님 "성별 고를 수 있게"): 여자 주인공이면 주인공 시트(act·actfx·legacy·hand)의 그림만 imgF로 바꿔 끼운다. 장 자리(frames)는 남녀가 같다.
// 여자 그림은 처음 필요할 때 연다(메모리). 옷 색 그림(HERO_GARB)은 성별마다 따로 칠한다(g_garb.js 열쇠 _f)
function warmTechnique(){
  const s=SHEETS.technique;
  if(s&&s.pending){blobImg(s.img,s.pending);s.pending=null}
}
function heroSexSync(){const f=typeof P!=='undefined'&&P&&P.sex==='f'?'f':'m';
  if(f==='m'&&P&&(ANIM.forms||GD_BUNDLED.ANIM.forms)?.[P.cur])warmTechnique();
  for(const n of['act','actfx','legacy','hand']){const s=SHEETS[n];if(!s||s.sex===f)continue;
    if(f==='f'){if(!s.srcF)continue;if(!s.imgF){s.imgF=blobImg(new Image(),s.srcF);s.srcF='열었음'}if(!s.imgF.complete||!s.imgF.naturalWidth)continue;s.img=s.imgF}else s.img=s.imgM;s.sex=f}}
// 맞을 때 번쩍이는 흰 그림: 시트 전체를 흰색으로 한 벌 더 굽던 것(시트·옛 아틀라스 합쳐 약 46MB)을, 실제로 번쩍인 장 하나 크기로만 처음 쓸 때 굽는다 (사용자 2026-10-24 "게임이 자꾸 꺼져")
// 그림 img의 (x,y,w,h) 조각을 흰 실루엣으로. 아직 안 불렸으면 null
const WHITE=new WeakMap();
function whiteRect(img,x,y,w,h){if(!img||!img.complete||!img.naturalWidth)return null;let m=WHITE.get(img);if(!m)WHITE.set(img,m=new Map);
  x=Math.floor(x);y=Math.floor(y);w=Math.max(1,Math.ceil(w));h=Math.max(1,Math.ceil(h));const key=x+','+y+','+w+','+h;let c=m.get(key);
  if(!c){c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(img,x,y,w,h,0,0,w,h);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,w,h);m.set(key,c)}
  return c}
// 조각 그리기: flash면 흰 실루엣으로
function drawPart(img,flash,sx,sy,sw,sh,dx,dy,dw,dh){const w=flash&&whiteRect(img,sx,sy,sw,sh);if(w)ctx.drawImage(w,dx,dy,dw,dh);else ctx.drawImage(img,sx,sy,sw,sh,dx,dy,dw,dh)}
const sheetOk=n=>{const s=SHEETS[n];return!!s&&s.img.complete&&s.img.naturalWidth>0};
const sheetClip=(n,c)=>{const s=SHEETS[n];return s&&s.clips[c]||null};
// 시트의 서 있는 키를 원본 주인공(155px × .47)과 맞춘 배율
const SHEET_K={wuxia:.47*155/157,act:.47*155/157/1.035,actfx:.47*155/157/1.035,hand:.35,motion:.35/.65,technique:.7};   // v167 actfx는 act와 같은 크기로 잘렸다(캐릭터 상자 높이 같음)   // 서 있는 장(punches 첫 장 등)이 158px 안팎. v166 act는 같은 원화를 3.5% 크게 잘라 냈다(tools/actsheet.py 겹침 배율)
// v127: 장 번호 i를 주면 그 장이 속한 클립의 배율(data/anim.json ANIM.sheetK)도 곱한다 — 무기 공격 클립이 맨손 클립보다 작게 그려져 있어서
const sheetK=(n,i)=>(SHEET_K[n]||.5)*(i==null?1:sheetClipK(n,i));
const _CLIPK={};
function sheetClipK(n,i){let m=_CLIPK[n];if(!m){m=_CLIPK[n]={};const t=(typeof ANIM!=='undefined'&&ANIM.sheetK||{})[n]||{},s=SHEETS[n];if(s)for(const c in t){const cl=s.clips[c];if(cl)for(const fi of cl.f)m[fi]=t[c]}}return m[i]||1}
// 장의 캔버스 좌표 → 발(0,0) 기준 화면 좌표(배율 k). 발바닥은 원본과 같이 +3
const sheetXY=(n,i,x,y,k)=>{const f=SHEETS[n].frames[i];return[(x-f.s[0]*f.pv[0])*k,(y-f.s[1]*f.pv[1])*k+3]};
const sheetTop=(n,i,k)=>sheetXY(n,i,0,SHEETS[n].frames[i].o[1],k)[1];
const sheetSocket=(n,i,name,k)=>{const f=SHEETS[n].frames[i],p=f&&f.sk[name];return p?sheetXY(n,i,p[0],p[1],k):null};
// 장을 그린다. 발을 (0,0)에 두고 k배. 좌우 뒤집기는 부르는 쪽의 ctx.scale(side,1). img를 주면(문파 옷 색) 그 그림으로
function drawSheet(n,i,k,flash,img){const s=SHEETS[n],f=s&&s.frames[i];if(!f)return;const[x,y]=sheetXY(n,i,f.o[0],f.o[1],k);
  drawPart(flash?s.img:img||s.img,flash,f.r[0],f.r[1],f.r[2],f.r[3],x,y,f.r[2]*k,f.r[3]*k)}

// ---- 무기 파츠 시트 (v125, 사용자 시트 2026-10-16: 초록 마커=손 자리) ----
// 클립 이름=무기 종류, 장=방향이 다른 같은 무기 그림. 소켓 grip(손)·tip(끝)·butt(반대 끝). 필요한 각도에 가장 가까운 장을 골라 나머지만 돌린다
// 길이는 코드 무기와 같게(아틀라스 px, 155px 주인공 기준) 맞춰 그린다. WPN_K: 부르는 쪽의 현재 장 배율(두 번째 시트는 .7285, 원본·핸드오프는 .47 안팎) — 어느 장에서 그려도 화면 크기가 같도록 .47/WPN_K로 되돌린다 (v126, 사용자: 대기 때 무기가 너무 크다)
let WPN_K=.47;
const WPN_LEN={'검':84,'도':86,'창':130,'봉':132,'궁':110,'검집':72,'도집':74};
function wpnFrames(kind){const s=SHEETS.wpn,c=s&&s.clips[kind];if(!c)return null;if(!c._fr){c._fr=c.f.map(i=>{const f=s.frames[i],g=f.sk.grip,t=f.sk.tip,b=f.sk.butt;return{f,i,ang:Math.atan2(t[1]-g[1],t[0]-g[0]),len:Math.hypot(t[0]-b[0],t[1]-b[1])}})}return c._fr}
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
// ln=[손x,손y,방향x,방향y] (아틀라스 px), lk 's'면 선이 손→등이라 뒤집는다. 그렸으면 true
function sheetWeaponDraw(kind,ln,lk,flash){if(!ln||!sheetOk('wpn'))return false;const fr=wpnFrames(kind);if(!fr)return false;
  let u=[ln[2]-ln[0],ln[3]-ln[1]];const L=Math.hypot(u[0],u[1])||1;u=[u[0]/L,u[1]/L];if(lk==='s')u=[-u[0],-u[1]];
  const ang=Math.atan2(u[1],u[0]);let best=fr[0],bd=9;for(const x of fr){const d=Math.abs(angDiff(ang,x.ang));if(d<bd){bd=d;best=x}}
  const s=SHEETS.wpn,f=best.f,sc=(WPN_LEN[kind]||100)/best.len*(.47/WPN_K);
  ctx.save();ctx.translate(ln[0],ln[1]);ctx.rotate(angDiff(ang,best.ang));ctx.scale(sc,sc);drawPart(s.img,flash,f.r[0],f.r[1],f.r[2],f.r[3],-f.sk.grip[0],-f.sk.grip[1],f.r[2],f.r[3]);ctx.restore();return true}
// 허리춤 칼집 (v125, 사용자: 검집·도집은 허리춤에 비스듬히): 입(grip)을 허리 뒤쪽에 두고 아래·뒤로 60도. 몸보다 먼저 그려 몸 뒤에 걸린다
// 원본 검객 시트(검 대기·경공 장)는 그림에 칼집이 있어 부르지 않는다
const SHEATH_DIR=[-.5,.87];
const SHEATH_AT={wuxia:[155,263],act:[84,263],actfx:[204,264]};   // 시트 캔버스 좌표의 허리 뒤 자리 (v166 act는 셀 186x348, 발 93,340)
function drawSheath(kind,wx,wy,flash){const c=kind==='검'?'검집':kind==='도'?'도집':null;if(!c||!sheetOk('wpn')||!SHEETS.wpn.clips[c])return false;return sheetWeaponDraw(c,[wx,wy,wx+SHEATH_DIR[0]*30,wy+SHEATH_DIR[1]*30],'b',flash)}
