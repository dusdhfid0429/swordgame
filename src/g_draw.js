// ================= palettes for the cast =================
Object.assign(PAL,{
  archer:{...PAL.bandit,robe:['#6e7a4c','#33391f'],robeB:'#424a28',band:'#4a5a2a',weapon:'bow',anim:'punch'},
  chief:{...PAL.bandit,robe:['#6a3a2a','#2e140c'],robeB:'#40200f',armor:1,beard:1,mask:null,band:'#b8291f',short:0,weapon:'big'},
  cultist:{skin:['#e0c0a0','#8d6444'],hair:'#0e0c0b',robe:['#5a1414','#200606'],robeB:'#3a0c0c',inner:'#111',trim:'#c9a14a',sash:'#111',pants:'#1a1010',boot:'#100a08',mask:'#2a0a0a',weapon:'sword',tail:1},
  elder:{skin:['#e0c0a0','#8d6444'],hair:'#d8d4cc',robe:['#7a1010','#2a0404'],robeB:'#4a0808',inner:'#111',trim:'#e0b050',sash:'#e0b050',pants:'#1a1010',boot:'#100a08',beard:1,cape:'#2a0404',weapon:'staff',anim:'swing'},
  jiangshi:{skin:['#b8c4b0','#6a7a66'],hair:'#101010',robe:['#3a4a6a','#141c2c'],robeB:'#222c44',inner:'#7a1612',trim:'#c9a14a',sash:'#7a1612',pants:'#141c2c',boot:'#0c0c10',weapon:'fist',anim:'punch'},
  villager:{skin:['#ecc9a6','#a07850'],hair:'#2a1c12',robe:['#b9a888','#6e5e44'],robeB:'#7e6c50',inner:'#ddd',trim:'#7e6c50',sash:'#5a4a38',pants:'#5e523f',boot:'#3a2a1a',short:1,weapon:'none',tail:1},
  keeper:{skin:['#ecc9a6','#a07850'],hair:'#1a1210',robe:['#4a5a7a','#1e2638'],robeB:'#2c3650',inner:'#d8d0c0',trim:'#c9a14a',sash:'#8a2a1e',pants:'#2a2f3d',boot:'#2a1d14',weapon:'none',beard:1},
  smithy:{skin:['#d8a882','#7d5638'],hair:'#14100e',robe:['#5a4a3a','#221a12'],robeB:'#3a2e22',inner:'#8a6a4a',trim:'#2a1a10',sash:'#2a1a10',pants:'#3a2e22',boot:'#1a120a',short:1,weapon:'staff',beard:1},
  taoist:{skin:['#f2d6b6','#b88a64'],hair:'#d8d4cc',robe:['#e8e8f0','#9aa0b0'],robeB:'#8a90a0',inner:'#2b416b',trim:'#2b416b',sash:'#2b416b',pants:'#2a2f3d',boot:'#2a1d14',beard:1,weapon:'sword',tail:1},
  matron:{skin:['#f2d6b6','#b88a64'],hair:'#3a3030',robe:['#c24a6a','#6a1a30'],robeB:'#8a2a44',inner:'#f0d080',trim:'#f0d080',sash:'#f0d080',pants:'#5a1a2a',boot:'#2a1d14',weapon:'none',hairband:'#f0d080'},
  judge:{skin:['#e8c4a0','#9a7050'],hair:'#14100e',robe:['#2a2a2a','#0e0e0e'],robeB:'#1a1a1a',inner:'#a3271c',trim:'#c9a14a',sash:'#a3271c',pants:'#1a1614',boot:'#120d09',beard:1,weapon:'none'},
  disciple:{...PAL.hero,robe:['#d8e4d8','#8aa08a'],robeB:'#7a907a',sash:'#2e6a3e',inner:'#2e6a3e',hairband:'#2e6a3e',weapon:'sword',jade:0},
  duelist:{...PAL.hero,robe:['#3a3a4a','#121218'],robeB:'#22222c',sash:'#8a8aa0',inner:'#8a8aa0',hairband:'#e0e0f0',weapon:'sword',jade:0},
  tang:{...PAL.hero,robe:['#2e4a3a','#0e1a12'],robeB:'#1a2c20',sash:'#6abf7a',inner:'#6abf7a',hairband:'#6abf7a',weapon:'bow',anim:'punch',jade:0}});
PAL.spouseM={...PAL.keeper,robe:['#6a7a9a','#2e3850'],robeB:'#3e4a66',beard:0};   // 2026-12-22 여자 주인공의 남편
PAL.spouse={...PAL.matron,robe:['#e8d0e0','#a07890'],robeB:'#906878',inner:'#c24a6a',trim:'#c24a6a',sash:'#c24a6a',hairband:'#c24a6a'};
// ================= props: tents, notice board, house lots =================
function drawTent(t){
  const x=t.x+.05,y=t.y+.05,X1=t.x+.95,Y1=t.y+.95,top=scr(t.x+.5,t.y+.5,40);
  quad([scr(x+.2,Y1+.2),scr(X1+.2,Y1+.2),scr(X1+.2,y+.2),scr(X1,y),scr(X1,Y1),scr(x,Y1)],'rgba(0,0,0,.25)',null);
  quad([scr(x,Y1),scr(X1,Y1),top],'#8a7458');quad([scr(X1,Y1),scr(X1,y),top],'#6a5840');
  const m=lerp2(scr(x,Y1),scr(X1,Y1),.5);quad([lerp2(m,scr(x,Y1),.3),lerp2(m,scr(X1,Y1),.3),lerp2(m,top,.55)],'#2a2016');
  ctx.strokeStyle='#3a2a18';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(...top);ctx.lineTo(top[0],top[1]-10);ctx.stroke();
  ctx.fillStyle='#8f2a1e';ctx.beginPath();ctx.moveTo(top[0],top[1]-10);ctx.lineTo(top[0]+12,top[1]-7+Math.sin(time*3)*1.5);ctx.lineTo(top[0],top[1]-4);ctx.fill();
}
function drawBoard(i,j){if(paintPropTry('board',i,j))return;
  const a=scr(i+.25,j+.5),b=scr(i+.75,j+.5);seg([a,up(a,34)],2.6,'#5a3a22');seg([b,up(b,34)],2.6,'#5a3a22');
  quad([up(a,36),up(b,36),up(b,18),up(a,18)],'#7a5a3a');
  const r=rng(i*13+j);for(let k=0;k<4;k++){const t=.15+k*.2,q=up(lerp2(a,b,t),31-(k%2)*6);ctx.fillStyle=k%2?'#efe6cc':'#e6d6b0';ctx.fillRect(q[0]-4,q[1]-1,8,8)}
}
// ================= beasts =================
const BP={rabbit:{L:5,rx:8,ry:5.5,hx:8,hy:-3,hr:4.2},sheep:{L:10,rx:15,ry:10,hx:15,hy:-2,hr:5},deer:{L:18,rx:15,ry:7,hx:20,hy:-16,hr:5,neck:1},horse:{L:21,rx:19,ry:8.5,hx:24,hy:-18,hr:6,neck:1},
  boar:{L:9,rx:16,ry:9,hx:17,hy:0,hr:7},wolf:{L:14,rx:16,ry:6.5,hx:18,hy:-4,hr:5.5},bear:{L:12,rx:19,ry:12,hx:19,hy:-3,hr:8},tiger:{L:14,rx:20,ry:8,hx:21,hy:-3,hr:7.5}};
function drawBeast(e){
  const d=e.d,b=BP[d.beast],p=toScreen(e.x,e.y),s=d.size,side=(e.fx-e.fy)>=0?1:-1,mv=e.moving,ph=wkDist(e)*4.2+(e.bob||0),fl=e.hit>0;
  const c0=fl?'#fff':d.col[0],c1=fl?'#fff':d.col[1];
  if(e===P.ride)return;
  ctx.save();ctx.translate(p.x,p.y);
  const pt=beastPaint(e,side);if(pt){ctx.restore();beastTop(e,p,pt);return}   // 그림 짐승 (g_beast.js)
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(0,0,b.rx*s*1.1,5*s,0,0,7);ctx.fill();
  // v172: 칠 준비 고리는 나를 노리는 치명 공격에만 (g_danger.js drawTop). 몹끼리 싸울 때·쓰러진 몹에는 없다 (사용자 2026-10-24)
  ctx.scale(side*s,s);
  // 공격: 예비에 움츠렸다가 휘두를 때 앞으로 덮친다. 피격은 눌린다 (r_anim.js)
  {const sw=e.swing||0,pr=sw>0?1-sw/.24:0,lunge=sw>0?Math.sin(pr*Math.PI):0,crouch=e.wind>0&&sw<=0?.5+.5*Math.sin(time*18):0;
    ctx.translate(lunge*12-crouch*3,0);ctx.scale(1+lunge*.08-crouch*.05+(fl?-.08:0),1-lunge*.1+crouch*.08+(fl?.1:0))}
  const hop=d.beast==='rabbit'?(mv?Math.abs(Math.sin(ph*.8))*7:0):(mv?Math.abs(Math.sin(ph))*1.4:Math.sin(time*2+(e.bob||0))*.4);
  ctx.translate(0,-hop);
  const by=-b.L-b.ry*.5,leg=(x,o,col)=>{const a=mv?Math.sin(ph+o)*.55:0,f=[x+Math.sin(a)*b.L,-Math.cos(a)*b.L*.08];seg([[x,by+b.ry*.3],f],d.beast==='bear'?6:d.beast==='rabbit'?2.5:3.4,col)};
  leg(-b.rx*.55,Math.PI,c1);leg(b.rx*.55,0,c1);
  // tail
  if(d.beast==='wolf'||d.beast==='tiger')seg([[-b.rx,by-1],[-b.rx-8,by+4+Math.sin(time*3)*2],[-b.rx-13,by+(d.beast==='tiger'?-2:8)]],d.beast==='wolf'?5:3,c1);
  else if(d.beast==='horse')seg([[-b.rx,by-2],[-b.rx-5,by+6],[-b.rx-6,by+16+Math.sin(time*3)*1.5]],4,'#1a120a');
  else if(d.beast!=='bear'&&d.beast!=='sheep')seg([[-b.rx,by-1],[-b.rx-4,by-3]],2.5,c1);
  // body
  const g=ctx.createLinearGradient(0,by-b.ry,0,by+b.ry);g.addColorStop(0,c0);g.addColorStop(1,c1);
  if(d.beast==='sheep'){ctx.fillStyle=fl?'#fff':'#efe9dc';for(let i=0;i<9;i++){const a=i/9*Math.PI*2;ctx.beginPath();ctx.arc(Math.cos(a)*b.rx*.65,by+Math.sin(a)*b.ry*.55,b.ry*.62,0,7);ctx.fill()}ctx.strokeStyle='rgba(120,110,90,.6)';ctx.lineWidth=1;ctx.stroke()}
  else{ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,by,b.rx,b.ry,0,0,7);ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=1;ctx.stroke()}
  if(d.stripes&&!fl){ctx.strokeStyle='#1a0e06';ctx.lineWidth=2;for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(i*5,by-b.ry+1);ctx.quadraticCurveTo(i*5+3,by,i*5-1,by+b.ry*.6);ctx.stroke()}}
  if(d.beast==='boar'){ctx.strokeStyle=c1;ctx.lineWidth=1.5;for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(i*4,by-b.ry+1);ctx.lineTo(i*4-2,by-b.ry-4);ctx.stroke()}}
  // neck and head
  const hx=b.hx,hy=by+b.hy;
  if(b.neck)seg([[b.rx*.6,by-2],[hx-3,hy+3]],d.beast==='horse'?8:6,c0);
  if(d.mane&&!fl)seg([[b.rx*.4,by-b.ry],[hx-6,hy-2]],3,'#1a120a');
  ctx.fillStyle=c0;ctx.beginPath();ctx.ellipse(hx,hy,b.hr*1.2,b.hr*.9,b.neck?.5:0,0,7);ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle=c1;ctx.beginPath();ctx.ellipse(hx+b.hr*.9,hy+b.hr*.35,b.hr*.6,b.hr*.45,0,0,7);ctx.fill();
  ctx.fillStyle='#0c0806';ctx.beginPath();ctx.arc(hx+b.hr*.25,hy-b.hr*.25,1.1,0,7);ctx.fill();
  if(d.beast==='rabbit')for(const o of[-1.5,1.5])seg([[hx-1+o*.4,hy-3],[hx-3+o,hy-12]],2.6,c0);
  if(d.beast==='wolf'||d.beast==='tiger'||d.beast==='bear'){ctx.fillStyle=c1;ctx.beginPath();ctx.moveTo(hx-3,hy-b.hr*.6);ctx.lineTo(hx-2,hy-b.hr*.6-(d.beast==='wolf'?6:3.5));ctx.lineTo(hx+1,hy-b.hr*.7);ctx.fill()}
  if(d.antler&&!fl){ctx.strokeStyle='#d8c8a0';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(hx-1,hy-4);ctx.lineTo(hx-4,hy-14);ctx.moveTo(hx-3,hy-10);ctx.lineTo(hx-8,hy-13);ctx.moveTo(hx-4,hy-14);ctx.lineTo(hx-1,hy-18);ctx.stroke()}
  if(d.tusk){ctx.strokeStyle='#f0ead8';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(hx+b.hr*.9,hy+2);ctx.quadraticCurveTo(hx+b.hr*1.5,hy,hx+b.hr*1.3,hy-3);ctx.stroke()}
  leg(-b.rx*.35,Math.PI*.5,c0);leg(b.rx*.75,Math.PI*1.5,c0);
  ctx.restore();
  beastTop(e,p,(b.L+b.ry*2+(b.neck?16:6))*s)}
// 짐승 머리 위: 어지러움 별, 생명 막대, 이름. h = 키(화면 px)
function beastTop(e,p,h){const d=e.d;
  if(e.stun>0){for(let n=0;n<3;n++){const a=time*6+n*2.1;ctx.fillStyle='#ffe27a';ctx.beginPath();ctx.arc(p.x+Math.cos(a)*10,p.y-h-6+Math.sin(a)*3,2,0,7);ctx.fill()}}
  const y=p.y-h-6;if(e.dead)return;
  const nc=drawPlate(e,p.x,y,26);   // v210: 관계별 생명 막대 (g_plate.js). 아군과 겨누거나 친 적만
  if(P.target===e||e.ally){ctx.font='12px "Gowun Dodum",sans-serif';ctx.textAlign='center';ctx.fillStyle='#000';ctx.fillText(e.name,p.x+1,y-4);ctx.fillStyle=nc||(e.ally?'#a6d47f':d.hostile?'#f0a080':'#f0e4c8');ctx.fillText(e.name,p.x,y-5)
    if(e.art&&P.target===e){const t=mobKitLabel(e);ctx.font='10px "Gowun Dodum",sans-serif';ctx.fillStyle='#000';ctx.fillText(t,p.x+1,y-16);ctx.fillStyle='#d8c8a0';ctx.fillText(t,p.x,y-17)}}
}
// hero on horseback: horse under the hero
function drawMount(){const h=P.ride;if(!h)return;const save=P.ride;P.ride=null;drawBeast({...h,wk:h,x:P.x,y:P.y,fx:P.fx,fy:P.fy,moving:P.moving,ally:0,hp:1,maxHp:1});P.ride=save}
// ================= nodes, crops, drops, 기연 =================
function drawNode(n){
  const p=toScreen(n.x,n.y),ready=n.cd<=0;ctx.save();ctx.translate(p.x,p.y);
  if(n.t==='herb'){if(!ready){ctx.fillStyle='#4a6a2a';ctx.fillRect(-2,-3,4,3)}else{for(let i=0;i<5;i++){const a=-1.2+i*.6;seg([[0,0],[Math.sin(a)*9,-6-Math.cos(a)*6]],2.4,'#4f8a3a')}
    ctx.fillStyle='#e0506a';for(const[x,y]of[[-4,-11],[3,-13],[6,-8]]){ctx.beginPath();ctx.arc(x,y,2,0,7);ctx.fill()}}}
  else if(n.t==='ore'){poly([[-11,0],[-8,-9],[0,-13],[9,-8],[11,0]],lg(-11,11,'#9a958a','#3a3833'));if(ready){ctx.strokeStyle=`rgba(255,220,140,${.6+.4*Math.sin(time*4+n.x)})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-6,-4);ctx.lineTo(-1,-9);ctx.lineTo(4,-5);ctx.stroke()}}
  else if(n.t==='wood'){if(ready)for(let i=0;i<3;i++){const y=-3-i*4,x=(i%2)*3-1;poly([[-10+x,y+2],[8+x,y-2],[9+x,y+1],[-9+x,y+5]],'#7a5232');ctx.fillStyle='#c9a070';ctx.beginPath();ctx.ellipse(8.5+x,y-.5,2,2.6,0,0,7);ctx.fill()}else{ctx.fillStyle='#5a3a22';ctx.fillRect(-4,-2,8,2)}}
  else if(n.t==='fish'){const k=frac(time*.6+n.x);ctx.strokeStyle=`rgba(220,240,250,${(1-k)*.7})`;ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(0,-8,4+k*12,2+k*5,0,0,7);ctx.stroke();
    ctx.fillStyle='#e04030';ctx.beginPath();ctx.arc(0,-9+Math.sin(time*3)*1,2.2,0,7);ctx.fill()}
  else if(n.t==='corpse'){if(ready){const gl=ctx.createRadialGradient(0,-4,1,0,-4,22);gl.addColorStop(0,`rgba(255,235,170,${.25+.15*Math.sin(time*3+n.x)})`);gl.addColorStop(1,'rgba(255,220,120,0)');ctx.fillStyle=gl;ctx.fillRect(-24,-28,48,48)}}
  else if(n.t==='rubble'){poly([[-13,2],[-6,-6],[2,-4],[9,-9],[14,1]],lg(-13,14,'#6a635a','#2a2622'));poly([[-9,-1],[-2,-8],[5,-2]],'#3a3330');seg([[-11,-3],[4,-12]],3,'#2a2018');seg([[-2,1],[12,-6]],2.5,'#3a2a1c');
    if(ready){ctx.strokeStyle=`rgba(255,225,150,${.5+.4*Math.sin(time*4+n.y)})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-4,-5);ctx.lineTo(1,-9);ctx.lineTo(5,-4);ctx.stroke()}}
  else if(n.t==='vault'){poly([[-14,-2],[12,-2],[14,-18],[-12,-18]],lg(-14,14,'#4a4a52','#1e1e24'));poly([[-12,-18],[14,-18],[12,-24],[-10,-24]],'#5a5a64');ctx.fillStyle='#c9a14a';ctx.fillRect(-3,-14,6,5);ctx.strokeStyle='#8a7a40';ctx.lineWidth=1;ctx.strokeRect(-11,-16,22,12);
    if(ready&&SECTS[n.sect]&&sectPop(n.sect)<=0){ctx.strokeStyle=`rgba(255,225,150,${.5+.4*Math.sin(time*4)})`;ctx.lineWidth=1.5;ctx.strokeRect(-13,-19,26,16)}}
  else if(n.t==='lib'||n.t==='plaque'||n.t==='mech'||n.t==='tnexit'){ctx.restore();drawRemnNode(n);return}   // g_remnant.js
  else if(n.t==='stele'||n.t==='spot'){ctx.restore();drawLoreNode(n);return}   // g_lore.js
  else if(n.t==='jnspot'){ctx.restore();drawJnNode(n);return}   // g_lore.js
  else if(n.t==='cchest'){ctx.restore();drawCaveChest(n);return}
  else if(n.t==='gybox'&&n.form&&n.form!=='box'){ctx.restore();if(n.form==='mural')drawGyMural(n);return}   // v247 기연 벽화·기인이사 (g_gyclue.js)
  else if(n.t==='chest'||n.t==='gybox'){const shut=n.t==='gybox'?n.cd>0:P.chest;if(!shut){const gl=ctx.createRadialGradient(0,-10,1,0,-10,30);gl.addColorStop(0,`rgba(255,220,120,${.35+.2*Math.sin(time*3)})`);gl.addColorStop(1,'rgba(255,200,80,0)');ctx.fillStyle=gl;ctx.fillRect(-30,-40,60,60)}
    poly([[-12,-2],[10,-2],[12,-14],[-10,-14]],lg(-12,12,'#8a5a30','#3a2210'));poly([[-10,-14],[12,-14],[10,-20],[-8,-20]],shut?'#3a2210':'#a06a38');ctx.fillStyle='#c9a14a';ctx.fillRect(-2,-12,4,4)}
  ctx.restore();
}
function drawPlot(pl){
  if(!pl.crop)return;const c=CROPS[pl.crop],g=pl.g,r=rng(pl.x*7+pl.y*13);
  for(let k=0;k<5;k++){const q=toScreen(pl.x+.2+r()*.6,pl.y+.2+r()*.6),h=4+g*16;ctx.strokeStyle=pl.dead>0?'#8a8a70':g>=1?'#b8a040':'#5a9a3a';ctx.lineWidth=1.6;
    for(const a of[-.4,0,.4]){ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.quadraticCurveTo(q.x+a*6,q.y-h*.6,q.x+a*10,q.y-h);ctx.stroke()}
    if(g>=.7){ctx.fillStyle=c.col;ctx.beginPath();ctx.arc(q.x,q.y-h,pl.crop==='배추'?5:2.6,0,7);ctx.fill()}}
  if(g>=1){const q=toScreen(pl.x+.5,pl.y+.5);ctx.fillStyle=`rgba(255,230,140,${.5+.4*Math.sin(time*4)})`;ctx.font='11px "Gowun Dodum"';ctx.textAlign='center';ctx.fillText('수확',q.x,q.y-28)}
}
function drawDrop(d){
  const it=d.it;if(!it||!(it.silver||it.mat||it.page||it.item))return;
  const p=toScreen(d.x,d.y),bob=Math.sin(time*3+d.t)*2;
  const col=it.silver?'#e8c66e':it.page?'#ffd36a':it.item?itemCol(it.item):'#d8d2c2';
  if(it.item||it.page){const h=46,g=ctx.createLinearGradient(0,p.y-h,0,p.y);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,col+'88');ctx.fillStyle=g;ctx.fillRect(p.x-4,p.y-h,8,h)}
  ctx.fillStyle='rgba(0,0,0,.4)';ctx.beginPath();ctx.ellipse(p.x,p.y,8,3.5,0,0,7);ctx.fill();
  ctx.save();ctx.translate(p.x,p.y-6+bob);
  if(it.silver){ctx.fillStyle='#d8d8d8';ctx.beginPath();ctx.ellipse(0,0,6,3.5,0,0,7);ctx.fill();ctx.fillStyle='#bbb';ctx.beginPath();ctx.ellipse(0,-2,3,2,0,0,7);ctx.fill()}
  else if(it.item&&(it.item.slot==='book'||it.item.slot==='sbook'||it.item.slot==='tbook')||it.page){poly([[-6,-7],[6,-7],[6,5],[-6,5]],it.page?'#e8c66e':'#c8b48a');ctx.fillStyle='#5a3a22';ctx.fillRect(-6,-7,2,12)}
  else if(it.item){ctx.rotate(-.7);poly([[-1.5,-12],[1.5,-12],[1.5,10],[-1.5,10]],lg(-2,2,'#eeeeea','#7f8794'));ctx.fillStyle='#c9a14a';ctx.fillRect(-4,6,8,2)}
  else{ctx.fillStyle='#9a6a4a';ctx.beginPath();ctx.arc(0,0,4.5,0,7);ctx.fill();ctx.strokeStyle=OUT;ctx.stroke()}
  ctx.restore();
  const label=it.silver?`은자 ${it.silver}`:it.mat?`${it.mat} ${it.n}`:it.page?`신공 ${it.page}`:itemLabel(it.item);
  if(it.item||it.page||dist(d,P)<3){ctx.font='11px "Gowun Dodum",sans-serif';ctx.textAlign='center';ctx.fillStyle='#000';ctx.fillText(label,p.x+1,p.y-19);ctx.fillStyle=col;ctx.fillText(label,p.x,p.y-20)}
}
function drawGiyeon(g){const p=toScreen(g.x,g.y),k=.6+.4*Math.sin(time*5);glowDot(p.x,p.y-20,46,'255,225,140',k);
  ctx.strokeStyle=`rgba(255,240,190,${k})`;ctx.lineWidth=1.5;for(let i=0;i<5;i++){const a=time*2+i*1.26;ctx.beginPath();ctx.moveTo(p.x+Math.cos(a)*8,p.y-20+Math.sin(a)*5);ctx.lineTo(p.x+Math.cos(a)*16,p.y-30+Math.sin(a)*8);ctx.stroke()}}
function drawFx2(f){
  if(f.t==='warn'&&f.src&&!warnShow(f))return;
  if(f.t==='warn'){const p=toScreen(f.x,f.y),k=1-f.life/f.max,[rx,ry]=isoR(f.r);ctx.fillStyle=`rgba(220,40,30,${.12+.2*k})`;ctx.beginPath();ctx.ellipse(p.x,p.y,rx*k,ry*k,0,0,7);ctx.fill();
    ctx.strokeStyle=`rgba(255,80,60,${.5+.4*Math.sin(time*25)})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y,rx,ry,0,0,7);ctx.stroke();return}
  drawFx(f);
}
// ================= 운기조식: 주변의 기운이 소용돌이치며 몸으로 빨려든다 =================
// 기운 한 줄기는 몸 둘레 바깥에서 생겨 나선을 그리며 점점 빨라지고, 단전(몸 가운데)에 닿으면 사라진다.
// 닿을 때마다 몸의 빛이 조금씩 밝아진다. 정파는 금빛·푸른빛, 사파는 붉은빛·보랏빛.
const MED={k:0,parts:[],lt:0,pulse:0,spin:0};
function medSpawn(){const r0=(50+Math.random()*60)*qfMedR();return{r:r0,r0,a:Math.random()*7,w:(Math.random()<.5?-1:1)*(1.1+Math.random()*1.3),v:6+Math.random()*10,
  h:-14-Math.random()*50,s:1.3+Math.random()*1.5,c:Math.random()<.65?0:1,life:0,...qfSwirl()}}   // v210: 경지마다 도는 모양이 다르다 (r_qiflow.js qfSwirl)
function medTick(){const dt=Math.min(.05,Math.max(0,time-MED.lt));MED.lt=time;
  MED.k=clamp(MED.k+((P.medit||P.qiTraining&&!(typeof ngProg==='function'&&ngProg()>=0))&&P.hp>0?dt/.6:-dt/.35),0,1);MED.spin+=dt*1.6;MED.pulse=Math.max(0,MED.pulse-dt*1.4);
  if(MED.k<=0){MED.parts.length=0;return}
  const want=Math.round(54*MED.k*qfMedN());while(MED.parts.length<want)MED.parts.push(medSpawn());
  for(const q of MED.parts){const near=1-q.r/q.r0;q.v+=dt*(50+220*near*near);q.r-=q.v*dt;q.a+=q.w*dt*(1+near*3);q.life+=dt;
    if(q.r<4){MED.pulse=Math.min(1,MED.pulse+.07);if(MED.parts.length>want)q.dead=1;else Object.assign(q,medSpawn())}}
  MED.parts=MED.parts.filter(q=>!q.dead)}
// tl: 기운 고리가 비스듬히 기운 정도, e: 다 모였을 때 단전에서 위(−)·아래(+)로 비켜 닿는 자리 (v210)
// v331 (사용자 2026-12-23 '운기시 기운이 모이는 위치가 캐릭터와 맞지 않아'): 가운데는 앉은 몸의 단전(발에서 MED_DY 위), 둘레·높이는 나이 크기(heroAgeK)를 따르고,
// 처음 높이 h는 MED_HK만큼만 써서 머리 위가 아니라 어깨 언저리에서 감아 내려온다
const MED_DY=18,MED_HK=.55;
function medPos(q,r,a,c){const f=r/q.r0,k=c.k||1;return[c.x+Math.cos(a)*r*k,c.y+(Math.sin(a)*r*.48+q.h*MED_HK*f+(q.tl?Math.cos(a)*r*q.tl:0)+(q.e?q.e*(1-Math.min(1,f)):0))*k]}
function drawMedit(front){
  if(!front)medTick();if(MED.k<=0)return;
  // v156: 운기 색은 문파 색(pFxPair, g_simbeop.js). 마교 심법은 검은 마기 그대로 (사용자 요청 2026-10-14)
  const col=pFxPair(),dk=isDark(col[0]),p=toScreen(P.x,P.y),k=MED.k,ak=typeof heroAgeK==='function'?heroAgeK():1,c={x:p.x,y:p.y-MED_DY*ak,k:ak};
  ctx.save();
  // v208: 운기조식도 경지의 기운 길이 옅게 몸을 돈다 (r_qiflow.js). 발밑 고리는 삼류 한 겹, 초절정부터 세 겹
  const rl=qfRealm(),side=(P.fx-P.fy)>=0?1:-1;
  if(!front){
    qfDraw(0,k,side,.8);
    for(const[rr,dir,al]of[[30,1,.7],[44,-1,.4],[58,1,.25]].slice(0,rl<1?1:rl<4?2:3)){ctx.strokeStyle=`rgba(${col[0]},${al*k})`;ctx.lineWidth=1.8;ctx.setLineDash([7,5]);ctx.lineDashOffset=-MED.spin*14*dir;
      ctx.beginPath();ctx.ellipse(p.x,p.y,rr*k*ak,rr*.5*k*ak,0,0,7);ctx.stroke()}
    ctx.setLineDash([]);
    const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,40*k*ak);g.addColorStop(0,`rgba(${col[0]},${.22*k})`);g.addColorStop(1,`rgba(${col[0]},0)`);
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(p.x,p.y,40*k*ak,20*k*ak,0,0,7);ctx.fill();
  }else{
    // 기운 줄기: 지나온 나선을 꼬리로 남기며 단전으로. 색이 바래지 않게 줄기는 보통 합성, 머리만 밝게 더한다.
    ctx.globalCompositeOperation='source-over';
    for(const q of MED.parts){const near=1-q.r/q.r0,al=Math.min(1,q.life*3)*k*(.45+.55*near),cc=q.cc||col[q.c],sw=q.w*(1+near*3);
      const pts=[];for(let j=0;j<7;j++)pts.push(medPos(q,q.r+q.v*.035*j,q.a-sw*.035*j,c));
      const[hx,hy]=pts[0],[ex,ey]=pts[6],gr=ctx.createLinearGradient(ex,ey,hx,hy);gr.addColorStop(0,`rgba(${cc},0)`);gr.addColorStop(1,`rgba(${cc},${al})`);
      ctx.strokeStyle=gr;ctx.lineWidth=q.s;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(ex,ey);for(let j=5;j>=0;j--)ctx.lineTo(pts[j][0],pts[j][1]);ctx.stroke()}
    ctx.globalCompositeOperation=dk?'source-over':'lighter';
    for(const q of MED.parts){const near=1-q.r/q.r0,al=Math.min(1,q.life*3)*k*(.3+.7*near),[x,y]=medPos(q,q.r,q.a,c);
      if(q.dk)ctx.globalCompositeOperation='source-over';
      ctx.fillStyle=`rgba(${q.cc||col[q.c]},${al*(q.dk?.8:.5)})`;ctx.beginPath();if(q.leaf)ctx.ellipse(x,y,q.s*2,q.s*.8,q.a+time,0,7);else ctx.arc(x,y,q.s*.9,0,7);ctx.fill();
      if(q.dk)ctx.globalCompositeOperation=dk?'source-over':'lighter'}
    // 단전의 빛: 기운이 닿을수록 밝아진다
    ctx.globalCompositeOperation=dk?'source-over':'lighter';const pr=(18+12*MED.pulse+2*Math.sin(time*5))*ak,g=ctx.createRadialGradient(c.x,c.y,0,c.x,c.y,pr*1.8);
    const gk=k*(rl?.7:1);g.addColorStop(0,`rgba(${dk?'10,0,18':'255,250,230'},${(.25+.35*MED.pulse)*gk})`);g.addColorStop(.4,`rgba(${col[0]},${(.18+.25*MED.pulse)*gk})`);   // v208: 경맥이 보이게 단전 빛은 조금 옅게
    g.addColorStop(1,`rgba(${col[0]},0)`);
    ctx.fillStyle=g;ctx.fillRect(c.x-pr*1.8,c.y-pr*1.8,pr*3.6,pr*3.6);
    qfDraw(1,k,side,.8);
  }
  ctx.restore();
}
// ================= frame =================
function npcFighter(n){return{npc:1,n:n.n,x:n.x,y:n.y,d:{pal:n.pal},fx:n.fx??0,fy:n.fy??1,noTag:n.noTag,hp:1,maxHp:1,moving:false,bob:n.x,swing:0,wind:0,stun:0,hit:0,sp:0}}
let NPCF=NPCS.filter(n=>!n.board).map(npcFighter);
// 지금 맵의 NPC가 바뀌면(이동·사망·사면·전각) 그리기용 목록을 다시 만든다
function refreshNPCF(){NPCF=npcsHere().filter(n=>!n.board).map(npcFighter)}
// 그리기 레이어 (v122): BACK 바닥에 붙은 것(시체·핏자국·바닥 표식) → ENT 개체·건물(깊이 정렬) → FX 효과 → OVER 지명 → TOP 조준선
const LY={BACK:0,ENT:1,FX:2,OVER:3,TOP:4};
// v128: 나무·지붕 위 효과 높이. 주인공 발치(0.8칸 안)에서 새로 생긴 fx·글자·투사체는 주인공의 높이 P.z를 받아 그 높이에서 그린다(한 번 정해지면 고정).
// 효과를 만드는 곳마다 z를 붙이는 대신 그리기 직전에 한 번 붙인다. 지붕 위에 적이 붙을 수 없으니 적의 효과가 잘못 올라갈 일은 없다
function tagZ(){const z=P&&P.z||0;for(const arr of[fx,texts,projs])for(const f of arr)if(f.z===undefined)f.z=z>0&&Math.abs(f.x-P.x)<.8&&Math.abs(f.y-P.y)<.8?z:0}
const atZ=(f,g)=>{if(f.z){ctx.save();ctx.translate(0,-f.z);g();ctx.restore()}else g()};
function draw(){
  const dpr=C.width/Math.max(1,W*S);tagZ();
  ctx.setTransform(S*dpr,0,0,S*dpr,0,0);
  if(shake>0)ctx.translate((Math.random()-.5)*24*shake,(Math.random()-.5)*24*shake);
  if(!vistaBg()){ctx.fillStyle=terrBg();ctx.fillRect(-30,-30,W+60,H+60)}   // 고화질 시안: 원경 (g_vista.js)
  SM=P?seasonMix():null;SL_BUDGET=1;bcFrame();   // v173: 계절·날씨 (g_season.js)
  const o=toScreen0(0,0);vistaExt(o);if(ground.chunked)drawChunks(ground,o);else if(ground.elev||ground.room){const pw=ground.padW;ctx.drawImage(ground,o.x-NH*TW/2,o.y-pw,(N+NH)*TW/2,(N+NH)*TH/2+pw)}   // v179: 높낮이 맵은 위로 키운 바닥 그림 (g_elev.js)
  else{const gx=o.x-NH*TW/2,gw=(N+NH)*TW/2,gh=(N+NH)*TH/2;ctx.drawImage(ground,gx,o.y,gw,gh);seasonGround(ground,gx,o.y,gw,gh)}
  vistaGround(o);   // 고화질 시안: 그림 바닥 질감 (g_vista.js)
  if(typeof drawGore==='function')drawGore();   // 멸문 폐허의 핏자국 (g_ruin.js)
  const sea=P?season():'봄';
  if(REGION().in){}else if(sea==='겨울'){ctx.globalCompositeOperation='soft-light';ctx.fillStyle=`rgba(240,245,255,${SEA.tint.겨울*(SM?SM.tint:1)})`;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over'}
  else if(sea==='가을'){ctx.globalCompositeOperation='soft-light';ctx.fillStyle=`rgba(230,140,40,${SEA.tint.가을*(SM?SM.tint:1)})`;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over'}
  if(typeof drawDecals==='function')drawDecals();   // v248 바닥 무늬 (r_bform.js)
  terrWater();   // v155: 모든 물 칸이 일렁인다 (g_terrain.js)
  if(!P)return;
  shapeBack(o);   // 땅의 뒤쪽 끝 선 밖은 다시 원경 (g_shape.js)
  seasonWet();   // v173: 비 온 뒤 물웅덩이
  if(P.path&&P.path.length){const l=P.path[P.path.length-1],p=toScreen(l.x,l.y),k=(time*2)%1;ctx.strokeStyle=`rgba(230,200,120,${1-k})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(p.x,p.y,6+k*10,3+k*5,0,0,7);ctx.stroke()}
  if(P.target&&P.target.hp>0){const p=toScreen(P.target.x,P.target.y);ctx.strokeStyle=P.target.d.hostile||P.target.aggro?'rgba(220,60,40,.85)':'rgba(230,200,120,.85)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(p.x,p.y,18,8,0,0,7);ctx.stroke()}
  const room=roomPlan();   // 위에서 내려다보는 방: 둘레 벽·칸막이는 g_room.js roomDraw가 그린다
  const list=[],pp=toScreen(P.x,P.y),vis=(x,y,m=90)=>{const p=toScreen(x,y);return p.x>-m&&p.x<W+m&&p.y>-40&&p.y<H+200};
  // 큰 지역은 사람 둘레만 살핀다
  const vr=Math.ceil(W/TW+H/TH)+4,j0=Math.max(0,Math.floor(P.y)-vr),j1=Math.min(NH,Math.floor(P.y)+vr),i0=Math.max(0,Math.floor(P.x)-vr),i1=Math.min(N,Math.floor(P.x)+vr);
  const mouthAt=ptMouthOn();   // 그림 동굴 입구 자리 (g_portal.js)
  for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){let ob=objs[j][i];if(!ob||ob==='lamp'||ob==='B'||ob==='cliff'||ob==='rwall'||room&&ob==='wall')continue;if(mouthAt&&NATURAL.has(ob)&&!(ob=ptMouthClear(mouthAt,ob,i,j)))continue;
    if(ob!=='rock'&&NATURAL.has(ob)&&!REGION().cave&&gateLow(i,j)&&!(P.perch&&P.perch.i===i&&P.perch.j===j))ob='rock';   // 출입구를 가리는 나무·봉우리는 낮은 바위로 (g_facing.js)
    const p=toScreen(i+.5,j+.5);if(p.x<-90||p.x>W+90||p.y<-20||p.y>H+190)continue;
    if(ob==='stall'){list.push({d:i+j+1,f:()=>drawStall(i,j)});continue}
    if(ob==='tent'){list.push({d:i+j+1,f:()=>drawTent({x:i,y:j})});continue}
    if(ob==='board'){list.push({d:i+j+1,f:()=>drawBoard(i,j)});continue}
    if(ob==='wall'||ob==='pillar'||ob==='screen'){const mg=REGION().hall&&REGION().hall.mg,fn=ob==='wall'?drawWall:ob==='pillar'?room?roomPillar:drawPillar:drawScreen;list.push({d:i+j+1,f:()=>fn(i,j,mg)});continue}
    if(PROP[ob]){list.push({d:i+j+1,f:()=>drawProp(ob,i,j)});continue}   // v248 맵 소품 (r_bform.js)
    if(FURN[ob]){const mg=REGION().hall&&REGION().hall.mg;list.push({d:i+j+1,f:()=>drawFurn(ob,i,j,mg)});continue}
    if(ob.startsWith('flag:')){if(REGION().dead)continue;list.push({d:i+j+1,f:()=>drawFlag(i,j,ob.slice(5))});continue}
    if(ob==='cmouth'){const m=ptMouth(i,j);if(m){const a=i+j+1>P.x+P.y&&Math.abs(p.x-pp.x)<62&&p.y-pp.y<m.ht-20&&p.y>pp.y?.4:1;list.push({x:m.x,y:m.y,hw:m.hw,ht:/** @type {number} */(m.ht),d:i+j+1,f:()=>m.f(a)});continue}}   // 그림 동굴 입구 (g_portal.js)
    if(edgeLow(i,j)&&NATURAL.has(ob)&&!(P.perch&&P.perch.i===i&&P.perch.j===j)&&edgeBush(list,i,j))continue;   // 맵 앞 끝 두 줄은 낮은 덤불 (g_edge.js)
    const{spr,L,snow,sa}=seaSpr(ob,i,j),tall=ob!=='rock';   // v173: 계절 그림(겹쳐 서서히 바뀜) + 쌓인 눈 겹
    const fade=tall&&!(P.perch&&P.perch.i===i&&P.perch.j===j)&&i+j+1>P.x+P.y&&Math.abs(p.x-pp.x)<(ob==='spire'?60:55)&&p.y-pp.y<spr.height-10&&p.y>pp.y;
    list.push({x:i+.5,y:j+.5,hw:spr.width/2,ht:spr.height,d:i+j+1,f:()=>{const x=p.x-spr.width/2,y=p.y-spr.height+(tall?12:10),a=fade?.4:1;for(const[s,al]of L){ctx.globalAlpha=a*al;ctx.drawImage(s,x,y)}if(snow){ctx.globalAlpha=a*Math.min(1,sa);ctx.drawImage(snow,x,y)}ctx.globalAlpha=1}})}
  for(const b of builds){const d=b.x+b.w-1+b.y+b.h-1+1,l=scr(b.x,b.y+b.h)[0]-20,r=scr(b.x+b.w,b.y)[0]+20,bt=scr(b.x+b.w,b.y+b.h)[1];
    if(r<-10||l>W+10||bt<-40||bt-600>H)continue;   // v154: 화면 밖 건물은 건너뛴다
    const hide=!(P.perch&&P.perch.b===b)&&!(P.leap&&P.leap.to&&P.leap.to.b===b)&&P.x+P.y<d&&pp.x>l&&pp.x<r&&pp.y<bt&&pp.y>bt-(b.fl>1?towerDims(b).RH+40:160);list.push({d,b,f:()=>drawBuild(b,hide?.45:1)})}
  for(const rl of rails)list.push({d:rl.x+rl.y+.5,f:()=>drawRail(rl)});
  for(const l of lamps)if(vis(l.x,l.y))list.push({d:l.x+l.y,f:()=>drawLamp(l)});
  for(const n of nodes)if(vis(n.x,n.y))list.push({x:n.x,y:n.y,d:n.x+n.y-.2,f:()=>drawNode(n)});
  for(const pl of plots)if(pl.crop&&vis(pl.x,pl.y))list.push({d:pl.x+pl.y+.9,f:()=>drawPlot(pl)});
  for(const t of tombs())if((t.reg||'gaebong')===REG&&vis(t.x,t.y))list.push({d:t.x+t.y-.3,f:()=>drawTomb(t)});
  for(const d of drops)list.push({x:d.x,y:d.y,d:d.x+d.y-.1,f:()=>drawDrop(d)});
  if(G.giyeon)list.push({d:G.giyeon.x+G.giyeon.y,f:()=>drawGiyeon(G.giyeon)});
  for(const g of REGION().gates)if(vis(g.x,g.y))list.push({gate:g,d:g.x+g.y-.4,f:()=>drawGate(g)});
  for(const m of lmHints())list.push({L:LY.OVER,d:9999,f:()=>drawLmName(m)});
  if(REGION().edges)for(const h of pvEdgeHints())list.push({d:h.x+h.y-.4,f:()=>drawEdgeHint(h)});
  for(const n of NPCF)if(vis(n.x,n.y))list.push({x:n.x,y:n.y,d:n.x+n.y,f:()=>drawFighter(n,false)});
  // v295 배우자는 g_couple.js drawList 가 그린다 (집이 없어도 개봉에 산다)
  for(const c of corpses)if(vis(c.x,c.y))list.push({x:c.x,y:c.y,L:LY.BACK,d:c.x+c.y-.05,f:()=>drawCorpse(c)});
  if(REGION().dead&&REGION().gore)for(const b of REGION().gore)if(b.k==='body'&&vis(b.x,b.y))list.push({L:LY.BACK,d:b.x+b.y-.05,f:()=>drawBody(b)});
  for(const e of mobs)if(vis(e.x,e.y))list.push({x:e.x,y:e.y,d:e.x+e.y,f:()=>e.d.beast?drawBeast(e):e.ghost?drawGhost(e):drawFighter(e,false)});
  for(const a of allies)if(a!==P.ride&&vis(a.x,a.y)){a.ally=1;list.push({x:a.x,y:a.y,d:a.x+a.y,f:()=>a.kind==='pet'||a.kind==='yasu'?drawBeast(a):drawFighter(a,false)})}
  if(P.hp>0){const z=P.z||0,lt=P.leap&&P.leap.to;
    // 높은 곳에 있거나 그리로 뛰는 중이면 그 지붕·나무보다 나중에 그린다
    const pd=P.perch?perchD():lt&&P.leap.t/P.leap.dur>.45?(lt.k==='roof'?lt.b.x+lt.b.w+lt.b.y+lt.b.h-1+.6:lt.i+lt.j+1.1):P.leap&&P.leap.z0>0&&P.leap.t/P.leap.dur<.5?P.x+P.y+3:P.x+P.y;
    if(P.perch&&joy.on){const a=leapAim();if(a){const s=toScreen(a.x,a.y),az=a.q.z,k=(time*2)%1;list.push({L:LY.TOP,d:99999,f:()=>{ctx.strokeStyle=`rgba(190,220,255,${.9-k*.6})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(s.x,s.y-az,8+k*8,4+k*4,0,0,7);ctx.stroke()}})}}
    if(z>2){const g=toScreen(P.x,P.y);list.push({x:P.x,y:P.y,d:P.x+P.y-.05,f:()=>{ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(g.x,g.y,10,5,0,0,7);ctx.fill()}})}
    list.push({x:P.x,y:P.y,d:pd,f:()=>{ctx.save();ctx.translate(0,-z);drawMedit(0);drawTrainFx(0);if(P.ride){if(!rideDraw()){drawMount();ctx.save();ctx.translate(0,-16);drawFighter(P,true);ctx.restore()}}else drawFighter(P,true);drawMedit(1);drawTrainFx(1);ctx.restore()}})}
  for(const f of fx)if(!f.glow){const gnd=!f.z&&(f.t==='ring'||f.t==='warn');list.push({x:f.x,y:f.y,L:gnd?LY.BACK:LY.FX,d:f.x+f.y+(gnd?-5:.1),f:()=>atZ(f,()=>drawFx2(f))})}
  // 소팅 레이어(v122, 참고 게임의 Map→Map_Fx→Entity_Back→Entity→Fx→Overhead→Top 구조): 레이어 먼저, 같은 레이어 안에서는 x+y(깊이) 순
  runHooks('drawList',list);   // drawList: 그릴 목록에 더 얹기 (g_academy.js 과제 표시)
  // 2026-11-30 (동훈님 "케릭터가 건물앞에 있지만 묻혀"): 넓은 전각의 앞면(남쪽·동쪽) 쪽에 선 인물은 x+y가 전각 깊이보다 작아도 전각보다 나중에 그린다. 주인공은 전각을 흐리게 하는 기존 방식 그대로
  // 2026-12-23 (동훈님 "케릭터가 바위 앞에 있지만 레이어가 뒤로 나와서 덮히고 있어"): 나무·바위·봉우리(ht가 있는 맵 물건)는 끌어올리지 않는다. 전각 옆 봉우리가 전각보다 뒤로 밀려 그 앞에 선 사람을 덮었다
  {const BL=list.filter(o=>o.b);if(BL.length)for(const o of list){if(o.x==null||o.b||o.ht!=null||(o.L??LY.ENT)!==LY.ENT||Math.abs(o.d-o.x-o.y)>.1||(o.x===P.x&&o.y===P.y))continue;
    for(const q of BL){const b=q.b;if(o.d>=q.d||!(o.y>=b.y+b.h||o.x>=b.x+b.w)||o.x<b.x-.5||o.y<b.y-.5)continue;o.d=q.d+.01}}}
  gateLift(list);   // 출입구가 건물·담에 덮이지 않게 (g_facing.js)
  list.sort((a,b)=>((a.L??LY.ENT)-(b.L??LY.ENT))||(a.d-b.d)).forEach(o=>o.f());
  terrSky();   // v155: 구름·모래바람·아지랑이
  // weather (v121: 전각 안에서는 비·눈·흐림·폭염 연출을 그리지 않는다, 사용자 버그 보고 2026-10-16)
  const w=REGION().hall||REGION().cave?null:G.weather;   // 동굴 속도 비·눈 없음
  if(w==='비'){ctx.strokeStyle='rgba(170,190,220,.35)';ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<140;i++){const x=(hash(i,7)*W+time*60*hash(i,3))%W,y=(hash(i,11)*H+time*(500+hash(i,5)*200))%H;ctx.moveTo(x,y);ctx.lineTo(x-3,y+12)}ctx.stroke();ctx.fillStyle='rgba(20,30,50,.15)';ctx.fillRect(0,0,W,H)}
  else if(w==='눈'){ctx.fillStyle='rgba(245,248,255,.8)';for(let i=0;i<120;i++){const x=(hash(i,7)*W+Math.sin(time+i)*20+time*15)%W,y=(hash(i,11)*H+time*(40+hash(i,5)*30))%H;ctx.beginPath();ctx.arc(x,y,1+hash(i,2)*1.6,0,7);ctx.fill()}}
  else if(w==='흐림'){ctx.fillStyle='rgba(60,64,72,.18)';ctx.fillRect(0,0,W,H)}
  else if(w==='폭염'){ctx.globalCompositeOperation='soft-light';ctx.fillStyle='rgba(255,170,60,.45)';ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over'}
  // night and the cave: darkness with holes cut by the hero's aura, lanterns and qi bursts
  const cave=REGION().cave||inCave(Math.floor(P.x),Math.floor(P.y));
  const dark=room?ROOM.dark:Math.max(cave?cave.dark||.55:0,Math.min(.85,darkLvl()+(REGION().in||REGION().hall?0:worldMul('dark',0)))),   // v153: 마교가 천하통일하면 하늘이 어둡다
    sunH=-Math.cos(tod*Math.PI*2),dusk=cave||room?0:Math.max(0,1-Math.abs(sunH)/.4);
  if(dusk>0){ctx.globalCompositeOperation='soft-light';ctx.fillStyle=`rgba(255,120,40,${.5*dusk})`;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over'}
  if(dark>.01){
    lx.setTransform(S*dpr,0,0,S*dpr,0,0);lx.globalCompositeOperation='source-over';lx.clearRect(0,0,W,H);
    lx.fillStyle=`rgba(${room?ROOM.dk:cave&&cave.dk||'4,8,22'},${dark})`;lx.fillRect(0,0,W,H);lx.globalCompositeOperation='destination-out';
    for(const b of builds)if(b.kind!=='pavilion'){const q=scr(b.x+b.w/2,b.y+b.h+.3,20);lightAt(q[0],q[1],110,.8)}
    if(room){lightAt(pp.x,pp.y-20,...ROOM.hero);roomLabelLight()}else lightAt(pp.x,pp.y-20,240,1);
    for(const l of lamps){const p=toScreen(l.x,l.y);if(room)lightAt(p.x,p.y-roomLampH(l),l.r+Math.sin(time*9+l.p)*4,roomLit(l));else lightAt(p.x,p.y-30,150+Math.sin(time*9+l.p)*8,.95)}
    for(const d of drops)if(d.it.item||d.it.page){const p=toScreen(d.x,d.y);lightAt(p.x,p.y-10,60,.8)}
    if(G.giyeon){const p=toScreen(G.giyeon.x,G.giyeon.y);lightAt(p.x,p.y-20,120,.9)}
    for(const f of fx)if(f.t==='ring'||f.t==='lvl'){const p=toScreen(f.x,f.y);lightAt(p.x,p.y-(f.z||0),220,.8*f.life/(f.max||1.2))}
    for(const f of fx)if(f.glow&&!f.dim&&f.t!=='parts'&&!isDark(f.col)){const p=toScreen(f.x,f.y);lightAt(p.x,p.y-20-(f.z||0),f.t==='bolt'?200:120,.6*f.life/f.max*(f.pw||1))}
    for(const q of projs)if(!isDark(q.c)){const p=toScreen(q.x,q.y);lightAt(p.x,p.y-24,70*q.size,.7)}
    runHooks('darkLights');   // 동굴 시안: 수정·횃불·용암 빛 (g_cave.js)
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(L,0,0);ctx.setTransform(S*dpr,0,0,S*dpr,0,0);
    ctx.globalCompositeOperation='lighter';
    if(!room)for(const l of lamps){const p=toScreen(l.x,l.y),g=ctx.createRadialGradient(p.x,p.y-30,0,p.x,p.y-30,120);g.addColorStop(0,`rgba(255,150,60,${.22*dark})`);g.addColorStop(1,'rgba(255,120,40,0)');ctx.fillStyle=g;ctx.fillRect(p.x-120,p.y-150,240,240)}
    ctx.globalCompositeOperation='source-over';
  }
  runHooks('afterDark');   // 동굴 시안: 어둠 위의 빛과 움직임 (g_cave.js)
  for(const f of fx)if(f.glow&&!f.dim&&DARKEN[f.t]){const p=toScreen(f.x,f.y),k=f.life/f.max,r=DARKEN[f.t]*(f.s||f.r||1);ctx.globalAlpha=.42*k*(f.pw||1);ctx.drawImage(glowSpr('dark'),p.x-r,p.y-30-r-(f.z||0),r*2,r*2)}ctx.globalAlpha=1;
  warpDraw();   // 마기 공간 일그러짐: 풍경을 휘고 그 위에 검은 기운을 또렷하게 (g_warp.js)
  // 밝은 이펙트는 더하기 합성, 어두운(마기) 이펙트는 보통 합성으로 검게. 심지 색(HI)도 그에 맞춘다
  // v169: 무공 이펙트(c2 있음)는 심지가 무공 특성 보조색 쪽으로 물든다 (g_fxcol.js hiOf)
  const fxMode=(c,c2)=>{const dk=isDark(c);ctx.globalCompositeOperation=dk?'source-over':'lighter';HI=c2?hiOf(c,c2):dk?HI_DARK:WH};
  for(const f of fx)if(f.glow){fxMode(f.col,f.c2);atZ(f,()=>drawGlow2(f))}for(const q of projs){fxMode(q.c,q.c2);const s=q.X&&q.X.fs;ctx.globalAlpha=s!=null&&s<1?QS.fx.a+(1-QS.fx.a)*s:1;atZ(q,()=>drawProj(q));ctx.globalAlpha=1}ctx.globalCompositeOperation='lighter';HI=WH;   // 투사체: 낮은 성의 시전은 옅게 (g_qstar.js)
  for(const q of eprojs){if(!q.trail)q.trail=[];q.trail.push({x:q.x,y:q.y});if(q.trail.length>6)q.trail.shift();if(q.X)fxMode(q.c,q.c2);drawProj({...q,X:q.X||{t:0,art:{elc:false}},size:1,kind:'arrow'});if(q.X){ctx.globalCompositeOperation='lighter';HI=WH}}   // v215: 적 초식 연사는 그 적 심법 색 (foeX)
  if(P.flash>0){ctx.fillStyle=rgba(P.flashCol,P.flash*.5);ctx.fillRect(0,0,W,H)}
  ctx.globalCompositeOperation='source-over';
  ctx.textAlign='center';
  runHooks('drawTop');   // 화면 위 표시: 적의 공격 예고 (g_danger.js)
  drawGateHold();
  for(const t of texts){const p=toScreen(t.x,t.y),k=1-t.life/.9;p.y-=t.z||0;ctx.globalAlpha=Math.min(1,t.life*2);
    if(t.k){numDraw(t,p,k);continue}   // v219: 피해 숫자 (g_read.js)
    const yy=t.call?p.y-98-k*8:p.y-74-k*22;ctx.font=t.call?'17px "Song Myung",serif':t.big?'bold 22px "Song Myung",serif':'15px "Song Myung",serif';ctx.fillStyle='#000';ctx.fillText(t.t,p.x+1,yy+1);ctx.fillStyle=t.c;ctx.fillText(t.t,p.x,yy)}
  ctx.globalAlpha=1;
  if(!REGION().in)for(let ei=0;ei<embers.length;ei++){const m=embers[ei];m.y-=.0005*m.s;m.x+=.0003*Math.sin(time+m.p);if(m.y<0)m.y=1;
    const mx=((m.x%1)+1)%1*W,my=m.y*H;if(dark>.3){ctx.fillStyle=`rgba(210,255,140,${(.35+.35*Math.sin(time*3+m.p))*dark})`;ctx.fillRect(mx,my,1.8*m.s,1.8*m.s)}
    else if((sea==='봄'||sea==='가을')&&vistaEmber(sea,ei)){ctx.fillStyle=sea==='봄'?'rgba(245,200,215,.7)':'rgba(220,130,50,.7)';ctx.beginPath();ctx.ellipse(mx,my,2.6*m.s,1.3*m.s,time*2+m.p,0,7);ctx.fill()}}
  ctx.drawImage(vignette(),0,0,W,H);
  runHooks('drawHud');   // 가장자리 붉은 번쩍임·빈사 박동 (g_danger.js)
}
// 화면 가장자리 어둡게: 크기가 바뀔 때만 다시 그린다 (매 프레임 화면 전체 방사형 그라디언트가 5ms쯤 들었다)
let VIG=null;
function vignette(){const w=Math.ceil(VW_PX||W),h=Math.ceil(VH_PX||H);   // v219: 화면 픽셀 크기로 (카메라 당김 중에 W·H가 매 프레임 바뀐다)
  if(VIG&&VIG.width===w&&VIG.height===h)return VIG;
  freeCv(VIG);VIG=document.createElement('canvas');VIG.width=w;VIG.height=h;const g2=VIG.getContext('2d'),g=g2.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.75);
  g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.42)');g2.fillStyle=g;g2.fillRect(0,0,w,h);return VIG}
// minimap: baked terrain + live dots
const MINI=$('mini'),mctx=MINI.getContext('2d');let miniBase=null;
function bakeMini(){const c=document.createElement('canvas');c.width=150;c.height=84;const g=c.getContext('2d');const col=['#3e5a2a','#8a7454','#2a4a5a','#7a5a3a','#8a8678','#5a4430','#3a3634','#6a5a44','#d8dde4','#4a4a30','#8a4a32','#2a2626','#c8a870','#7a5a3a'];
  for(let y=0;y<NH;y++)for(let x=0;x<N;x++){if(shapeOut(x,y))continue;const[px,py]=miniXY(x+.5,y+.5),ms=80/(N+NH);g.fillStyle=objs[y][x]&&objs[y][x]!=='lamp'?(objs[y][x]==='B'||objs[y][x]==='tent'?'#c9b48a':objs[y][x]==='wall'||objs[y][x]==='rwall'||objs[y][x]==='pillar'||objs[y][x]==='screen'||objs[y][x]==='stupa'?'#8a8678':FURN[objs[y][x]]?'#6a4a2a':objs[y][x]==='cwall'||objs[y][x]==='cvoid'?'#141210':objs[y][x]==='jwall'?'#cfc3a8':objs[y][x]==='cmouth'?'#c9a14a':objs[y][x]==='spire'?'#7a766e':objs[y][x]==='plum'?'#6a3a4a':objs[y][x]==='maple'?'#6a3a1a':'#26381a'):col[map[y][x].g];g.fillRect(px-1.5*ms,py-ms,3.2*ms,2.2*ms)}elevMini(g);miniBase=c}
const miniXY=(x,y)=>[75+((x-y)-(N-NH)/2)*148/(N+NH),2+(x+y)*80/(N+NH)];   // 가로 N 세로 NH 마름모를 150×84 안에
function drawMini(){if(!P)return;if(!miniBase)bakeMini();mctx.clearRect(0,0,150,84);mctx.drawImage(miniBase,0,0);
  for(const m of mobs){const[x,y]=miniXY(m.x,m.y);mctx.fillStyle=m.d.boss?'#ff5040':m.d.fac&&peaceful(m)?'#7ab0e0':m.d.hostile?'#d06050':m.d.villager?'#c8c0a8':'#a0c080';mctx.fillRect(x-1,y-1,m.d.boss?3:2,m.d.boss?3:2)}
  for(const g of REGION().gates){if(g.gyc!=null&&!gycSeen(g))continue;const[x,y]=miniXY(g.x,g.y);mctx.fillStyle='#ffe2a0';mctx.fillRect(x-2,y-2,4,4)}
  for(const n of NPCF){const[x,y]=miniXY(n.x,n.y);mctx.fillStyle='#e8c66e';mctx.fillRect(x-1,y-1,2,2)}
  for(const t of tombs()){if((t.reg||'gaebong')!==REG)continue;const[x,y]=miniXY(t.x,t.y);mctx.fillStyle='#b8a8ff';mctx.fillRect(x-2,y-2,4,4)}
  if(typeof gytMini==='function')gytMini(mctx);
  if(G.giyeon){const[x,y]=miniXY(G.giyeon.x,G.giyeon.y);mctx.fillStyle='#fff3b0';mctx.fillRect(x-2,y-2,4,4)}
  const[x,y]=miniXY(P.x,P.y);mctx.fillStyle='#fff';mctx.beginPath();mctx.arc(x,y,2.4,0,7);mctx.fill()}

// ================= boot =================
// 게임 시간은 접속해 화면을 보는 동안만 흐른다 (사용자 2026-10-21): 한 프레임 최대 0.05초, 화면을 가리면 requestAnimationFrame이 멈추고, 꺼져 있던 시간은 불러올 때 셈하지 않는다. 창을 열면 paused
let last=performance.now();
// 발열·배터리 (g_power.js): 120Hz 화면에서도 정해진 장수만 그린다. 차례가 아닌 rAF는 그냥 넘긴다(dt는 그린 장 사이로 잰다)
// 백그라운드 이중 안전장치 (사용자 2026-11-11 '백그라운드에 있어도 나이를 먹어?'): 보통은 숨겨지면 rAF가 멈추지만, 숨겨진 채 rAF를 띄엄띄엄 돌리는 웹뷰가 있어도
// document.hidden이면 아무것도 흐르지 않게 하고, 다시 보일 때 시계를 지금으로 맞춰 첫 프레임이 밀린 시간을 받지 않게 한다
document.addEventListener('visibilitychange',()=>{last=performance.now()});
function loop(now){requestAnimationFrame(loop);if(document.hidden){last=now;return}if(!pwrDue(now))return;
  const dt=Math.max(0,Math.min(.05,(now-last)/1000));   // rAF 시각이 last(performance.now)보다 앞설 수 있어 첫 프레임 dt가 음수가 되면 time이 0 밑으로 내려가 대기 장 번호가 비었다 (t52)
  last=now;const t0=performance.now();
  try{if(playing&&!paused)update(dt*fightK(dt));else time+=dt*.2;draw();if(playing){hud();drawMini()}}catch(err){console.error(err.stack||err);recoverFromError(err)}
  CRL.fr++;pwrFrame(performance.now()-t0)}
// 한 프레임이 오류로 끊겨도 게임이 멈춰 버리지 않게: 어디서 났는지 적고, 좌표가 망가진 것들을 치운 뒤 다음 프레임을 돈다
// (같은 자리에서 매 프레임 되풀이되면 그 자리를 벗어나도록 인물을 도착 자리로 돌려 놓는다)
const okN=v=>typeof v==='number'&&isFinite(v);
function recoverFromError(err){
  const n=(loop.errN=(loop.errN||0)+1),where=((err.stack||'').split('\n')[1]||'').trim().replace(/^at\s+/,'').split(' ')[0]||'?';
  if(n<=3)log(`오류: ${err.message} (${where})`,'dmg');
  if(!P)return;
  const bad=e=>!e||!okN(e.x)||!okN(e.y);
  mobs=mobs.filter(e=>!bad(e));allies=allies.filter(e=>!bad(e));projs=projs.filter(e=>!bad(e));eprojs=eprojs.filter(e=>!bad(e));
  drops=drops.filter(e=>!bad(e));fx=fx.filter(e=>!bad(e));texts=texts.filter(e=>!bad(e));
  P.path=null;P.leap=null;P.target=null;P.chan=null;P.goal=null;P.talk=null;P.roofGoal=null;P.perch=null;P.z=0;P.ride=null;P.traveling=0;
  if(bad(P)||n%30===0){const at=typeof arriveAt==='function'?arriveAt(REG):{x:20.5,y:20.5};P.x=at.x;P.y=at.y;const t=iso(P.x,P.y);cam.x=t.x;cam.y=t.y}
  if(!okN(P.fx)||!okN(P.fy)){P.fx=1;P.fy=1}if(!okN(P.age))P.age=8;if(!okN(G.cal))G.cal=0;if(!okN(tod))tod=.3;
}
loadRegion('gaebong');embers=Array.from({length:30},()=>({x:Math.random(),y:Math.random(),s:.4+Math.random(),p:Math.random()*6}));
buildBar();resize();{const t=iso(20.5,20.5);cam.x=t.x;cam.y=t.y}
showTitle();requestAnimationFrame(loop);
