// ================= NPC·몹 그림 (2026-12-22 동훈님 "npc도 만들어봐") =================
// 코드로 그리던 사람 몸(drawFighter의 NPC 쪽)을 그림 시트 assets/npc(tools/npcsheet.py)로 바꾼다. 고화질(VISTA.on)일 때만, ?gfx=old면 예전 그림.
// 생김새 5종(무인·산적·승려·노고수·여협) × 동작 5가지(서기·달리기·베기·주먹·찌르기). 옷은 남색으로 그려 두고 팔레트 옷 색(pal.robe[0])으로 장마다 바꿔 칠한다(garb recolorAtlas).
// 무기는 코드 그림(weapon·polearm): 베기·찌르기 장은 손 소켓에, 서기·달리기·주먹은 등에 멘다. 활·강시·주인공은 예전 코드 그림.
const NPK=.31,NPW=.72;   // NPK: act 원본 칸(186×348) 기준 화면 배율(시트는 0.8배로 실렸으므로 장의 sourceSize로 되돌린다). NPW: 코드 무기·망토 크기 (그림 몸이 코드 몸보다 작다)
function npcArch(pal){if(pal._arch!==undefined)return pal._arch;
  const hx=h=>typeof h==='string'&&h[0]==='#'?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)):null,L=c=>c?c[0]*.3+c[1]*.59+c[2]*.11:0,hair=hx(pal.hair),skin=hx(pal.skin&&pal.skin[1]);
  let a='warrior';
  if(pal.short)a='short';
  else if(hair&&skin&&Math.abs(hair[0]-skin[0])+Math.abs(hair[1]-skin[1])+Math.abs(hair[2]-skin[2])<90)a='monk';   // 민머리(머리 색 = 살빛)
  else if(pal.beard&&L(hair)>150)a='elder';
  else if(pal.hairband&&!pal.beard)a='woman';
  return pal._arch=a}
const NPC_RC=new Map();   // '옷색|장' → 칠한 장 캔버스 (최근 쓴 것 300장)
function npcFrameImg(robe,fi){const key=robe+'|'+fi;let c=NPC_RC.get(key);if(c){NPC_RC.delete(key);NPC_RC.set(key,c);return c}
  const s=SHEETS.npc,f=s.frames[fi],t=document.createElement('canvas');t.width=f.r[2];t.height=f.r[3];t.getContext('2d').drawImage(s.img,f.r[0],f.r[1],f.r[2],f.r[3],0,0,f.r[2],f.r[3]);
  c=typeof recolorAtlas==='function'?recolorAtlas(t,robe):t;NPC_RC.set(key,c);if(NPC_RC.size>300)NPC_RC.delete(NPC_RC.keys().next().value);return c}
// 무기를 손 h(화면 좌표)에서 방향 d로. weapon()은 손잡이가 (0,14), 날이 +y
function npcWpn(kind,h,d,pole){ctx.save();ctx.translate(h[0],h[1]);ctx.rotate(Math.atan2(d[1],d[0])-Math.PI/2);ctx.scale(NPW,NPW);if(pole)polearm(kind==='spear'?'spear':'staff');else{ctx.translate(0,-14);weapon(kind)}ctx.restore()}
// drawFighter 안, 발을 (0,0)에 옮기고 그림자까지 그린 뒤 부른다. 그렸으면 true (ctx.restore는 부르는 쪽)
function npcPaintTry(e,pal,sc,side,flash,mv){
  if(!VISTA.on||!pal||pal.weapon==='bow'||e.d&&e.d.pal==='jiangshi'||typeof sheetOk!=='function'||!sheetOk('npc'))return false;
  const s=SHEETS.npc,A=npcArch(pal),sw=e.swing||0,wind=e.wind>0||e.slam>0,mode=pal.anim||'swing',wk=pal.weapon||'none',pole=wk==='spear'||wk==='staff';
  let cn='idle',u=0;
  if(sw>0||wind||(e.rec||0)>0){cn=mode==='punch'||mode==='kick'||wk==='fist'||wk==='none'?'punch':pole||mode==='thrust'?'thrust':'slash';
    u=sw>0?.15+(1-sw/.24)*.75:wind?.12:.97}
  else if(mv)cn='run';
  const cl=s.clips[A+'_'+cn]||s.clips['warrior_'+cn];if(!cl)return false;const n=cl.f.length;
  let i;if(cn==='run')i=Math.floor(time*10*Math.min(1.6,e.sp||1)+(e.bob||0)*7)%n;
  else if(cn==='idle'){const t=Math.floor(time*4+(e.bob||0)*3)%(2*n-2);i=t<n?t:2*n-2-t}
  else i=Math.min(n-1,Math.floor(u*n));
  const fi=cl.f[i],f=s.frames[fi],k=NPK*186/f.s[0];
  ctx.save();ctx.scale(sc*side,sc);
  const back=!(cn==='slash'||cn==='thrust')&&wk!=='none'&&wk!=='fist';
  if(back&&!flash)npcWpn(wk,pole?[-4,-26]:[1,-40],pole?[.35,-1]:[-.45,.9],pole);   // 등에 멘 무기는 몸 뒤
  if(pal.cape&&pal.capeLen&&typeof drawCape==='function')drawCape(flash?{...pal,cape:'#ffffff',emb:null}:pal,mv?4:0,Math.sin(time*3+(e.bob||0)),.68);
  const[x,y]=sheetXY('npc',fi,f.o[0],f.o[1],k);
  if(flash)drawSheet('npc',fi,k,true);else ctx.drawImage(npcFrameImg(pal.robe&&pal.robe[0]||'#4a5a7a',fi),x,y,f.r[2]*k,f.r[3]*k);
  if(!back&&!flash&&wk!=='none'&&wk!=='fist'){const h=sheetSocket('npc',fi,'hand',k);
    if(h){if(pole){const h2=sheetSocket('npc',fi,'hand2',k);if(h2)npcWpn(wk,[(h[0]+h2[0])/2,(h[1]+h2[1])/2],[h[0]-h2[0],h[1]-h2[1]],true)}
      else{const a=sheetSocket('npc',fi,'aim',k);if(a)npcWpn(wk,h,[a[0]-h[0],a[1]-h[1]],false)}}}
  if(pal.emb&&!flash&&typeof drawEmblem==='function'&&!(e.fx+e.fy<-.35))drawEmblem(ctx,pal.emb,-2,-30,4);
  ctx.restore();return true}
