"""Build the unarmed runtime clips from the approved phase 3 book (Pillow)."""
from pathlib import Path
import json
from PIL import Image

root = Path(__file__).resolve().parents[1]
src = root / 'docs/phase3'
dest = root / 'assets/technique'
dest.mkdir(exist_ok=True)
book = json.loads((src/'motions.js').read_text('utf-8-sig').split('=',1)[1].strip().rstrip(';'))
image = Image.open(src/'unarmed.webp').convert('RGBA')
sheet = Image.new('RGBA',(1024,2048))
frames, clips, indices = {}, {}, {}
x = y = row = 0
for key in ('punch','chain','sweep','tornado','palm','scatter','arc','press','draw','ult',
            'pair','hook','elbow','hammer','double','claw','grab','flick','release'):
    clip = book['sources'][key]
    ids = []
    for i in clip['ids']:
        if i not in indices:
            a = book['frames'][i]
            u,v,w,h = a['rect']
            ox,oy = a['offset']
            w2,h2 = round(w/2),round(h/2)
            if x+w2+2 > sheet.width:
                x = 0
                y += row+3
                row = 0
            tile = image.crop((u,v,u+w,v+h)).resize((w2,h2),Image.Resampling.LANCZOS)
            sheet.paste(tile,(x,y))
            idx = indices[i] = len(indices)
            frames[str(idx)] = dict(index=idx,rect=dict(x=x,y=y,w=w2,h=h2),
                offset=dict(x=round(ox/2),y=round((oy+h)/2)-h2),
                sourceSize=dict(w=130,h=120),pivot=dict(x=.5,y=110/120))
            row = max(row,h2)
            x += w2+3
        ids.append(indices[i])
    clips[key] = dict(frames=ids,ms=clip['ms'])
assert y+row <= sheet.height
sheet = sheet.crop((0,0,1024,y+row))
sheet.putalpha(sheet.getchannel('A').point(lambda v:round(v/17)*17))
sheet.save(dest/'technique.webp',quality=81,method=6)
for suffix, data in [('atlas',dict(frames=frames)),('clips',dict(clips=clips))]:
    (dest/('technique.'+suffix+'.json')).write_bytes((json.dumps(data,indent=1)+'\n').encode())
print(sheet.size,len(frames))
