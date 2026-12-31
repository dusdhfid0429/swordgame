const book = unarmedBook;
const el = id => document.getElementById(id);
const sheet = new Image();
const ctx = document.querySelector('canvas').getContext('2d');
const pick = el('pick'), seek = el('seek'), buttons = el('steps');
const press = (id, yes) => el(id).setAttribute('aria-pressed', String(yes));
const nameOf = k => (book.motions[k] || book.variants[k]).label;
let clip, options, at = 0, idx = -1, last = 0, running = true;
let mirror = false, slow = false, joints = false;
let whole = false;

function showList(single) {
  el('whole').hidden=!single;
  press('single',single);press('combos',!single);
  options = single ? Object.keys(book.motions).map(k => ({label:nameOf(k),parts:[k]})) : book.examples;
  pick.replaceChildren(...options.map((o,i) => new Option(o.label,i)));
  choose();
}
function choose() {
  const o=options[pick.selectedIndex];
  const m=book.motions[o.parts[0]];
  if(whole&&!el('whole').hidden){
    const full={...m,first:0,last:book.sources[m.source].ids.length-1};
    clip=assembleMotion({...book,motions:{[o.parts[0]]:full}},o.parts);
  }else clip=assembleMotion(book,o.parts,o.continuous);
  at=0;idx=-1;
  seek.max=clip.duration-1;
  buttons.replaceChildren(...clip.frames.map((f,i)=>{
    const b=document.createElement('button');
    b.textContent=i+1;b.title=nameOf(f.key);
    if(f.contact)b.className='hit';
    b.onclick=()=>pauseAt(f.start);
    return b;
  }));
  el('marks').textContent=clip.contacts.length?'접촉·방출   '+clip.contacts.map(t=>t+'ms').join('  →  '):'자세 전환';
  el('info').textContent=o.parts.length===1?m.entry+' → '+m.exit+'　'+m.note:o.parts.map(nameOf).join(' → ');
  draw();
}
function draw() {
  const i=motionAt(clip,at);
  const f=clip.frames[i],a=book.frames[f.id];
  seek.value=Math.min(at,clip.duration-1);
  document.querySelector('output').textContent=(i+1)+' / '+clip.frames.length+'　'+Math.min(Math.floor(at),clip.duration)+' / '+clip.duration+' ms';
  if(idx===i)return;
  idx=i;
  const m=book.motions[f.key];
  const outside=m&&(f.index<m.first||f.index>m.last);
  el('title').textContent=nameOf(f.key)+(outside?' · 전후 자세':f.contact?' · 접촉/방출':'');
  [...buttons.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  const b=buttons.children[i];
  if(b.offsetLeft-buttons.offsetLeft<buttons.scrollLeft||b.offsetLeft-buttons.offsetLeft+b.offsetWidth>buttons.scrollLeft+buttons.clientWidth)
    buttons.scrollLeft=b.offsetLeft-buttons.offsetLeft-buttons.clientWidth/2;
  ctx.clearRect(0,0,800,352);ctx.fillStyle='#9ca598';ctx.fillRect(0,307,800,1);ctx.fillRect(533,0,1,352);
  ctx.font='21px sans-serif';ctx.fillStyle='#374e45';ctx.fillText('확대',20,28);ctx.fillText('축소',555,28);
  for(const [x,k] of [[266,book.sources[f.source].previewX?1.04:1.24],[665,.35]]){
    ctx.save();ctx.translate(x,307);ctx.scale(mirror?-k:k,k);
    ctx.translate(f.x-book.pivot[0],-book.pivot[1]);
    ctx.drawImage(sheet,...a.rect,...a.offset,a.rect[2],a.rect[3]);
    if(joints&&k>1){
      for(const pt of [a.head,a.hip,a.wristL,a.wristR,a.tip,...a.soles]){
        if(!pt)continue;
        ctx.fillStyle=pt===a.tip?'#ffac43':'#93fbdf';
        ctx.beginPath();ctx.arc(...pt,3.5,0,Math.PI*2);ctx.fill();ctx.stroke();
      }
    }
    ctx.restore();
  }
}
function play(v){running=v;el('play').textContent=v?'일시 정지':'재생'}
function pauseAt(t){play(false);at=t;draw()}
function tick(now){
  if(last&&running){at=(at+(now-last)/(slow?3:1))%(clip.duration+500);draw()}
  last=now;requestAnimationFrame(tick);
}
pick.onchange=choose;
el('whole').onclick=()=>{press('whole',whole=!whole);choose()};
el('combos').onclick=()=>showList(false);
el('single').onclick=()=>showList(true);
el('play').onclick=()=>play(!running);
el('slow').onclick=()=>press('slow',slow=!slow);
el('prev').onclick=()=>pauseAt(clip.frames[(idx+clip.frames.length-1)%clip.frames.length].start);
el('next').onclick=()=>pauseAt(clip.frames[(idx+1)%clip.frames.length].start);
el('flip').onclick=()=>{press('flip',mirror=!mirror);idx=-1;draw()};
el('joints').onclick=()=>{press('joints',joints=!joints);idx=-1;draw()};
seek.oninput=()=>pauseAt(+seek.value);
sheet.onload=()=>{showList(false);requestAnimationFrame(tick)};
sheet.onerror=()=>el('info').textContent='시트 파일을 열 수 없습니다.';
sheet.src='unarmed.webp';
