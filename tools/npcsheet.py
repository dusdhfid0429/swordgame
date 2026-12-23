"""NPC 그림 시트 (2026-12-22, 동훈님 "npc도 만들어봐"): assets/npc/source_strips/<생김새>_<동작>.png → assets/npc/npc.{png,atlas.json,clips.json}
- 띠는 주인공 act 원본 띠(186×348 칸, 발 93,340)를 자세 길잡이로 Gemini가 다른 인물로 다시 그린 것. 옷은 남색으로 그려 게임이 문파 색으로 바꿔 칠한다(g_npcpaint.js).
- run은 주인공이 실제로 쓰는 걸음 장(legacy 41~48, 8장)을 자세 길잡이로 다시 그린 것 (2026-12-23 동훈님). 걸음에는 손 소켓이 없다.
- 손 소켓은 같은 자세의 act 장에서 그대로 옮긴다 (slash=sword_slash hand·aim, thrust=spear_1 hand·hand2).
돌리기: python3 tools/npcsheet.py  (그다음 python3 tools/webp.py npc)
"""
import json, os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'assets', 'npc'); SRC = os.path.join(D, 'source_strips')
ARCH = ['warrior', 'short', 'monk', 'elder', 'woman']; CLIPS = {'idle': None, 'run': None, 'slash': 'sword_slash', 'punch': 'punches', 'thrust': 'spear_1'}
FPS = {'idle': 4, 'run': 10, 'slash': 10, 'punch': 10, 'thrust': 10}
C, CH, FX, FY = 186, 348, 93, 340
S = .8   # 화면에서는 주인공 크기(약 0.44배)로 그리므로 0.8배로 줄여 싣는다 (용량). 게임은 장의 sourceSize로 배율을 맞춘다
act = json.load(open(os.path.join(ROOT, 'assets', 'act', 'act.atlas.json')))['frames']; actc = json.load(open(os.path.join(ROOT, 'assets', 'act', 'act.clips.json')))['clips']
byi = {f['index']: f for f in act.values()}
cells = []
for a in ARCH:
    for c, ac in CLIPS.items():
        im = Image.open(os.path.join(SRC, f'{a}_{c}.png')).convert('RGBA'); n = im.width // C
        for i in range(n):
            cell = im.crop((i * C, 0, i * C + C, CH)); bb = cell.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
            if not bb: bb = (FX - 1, FY - 1, FX + 1, FY + 1)
            sk = [{'name': s['name'], 'x': s['x'], 'y': s['y']} for s in byi[actc[ac]['frames'][i]].get('sockets', [])] if ac else []
            cell = cell.resize((round(C * S), round(CH * S)), Image.LANCZOS); bb = tuple(round(v * S) for v in bb)
            sk = [{'name': q['name'], 'x': round(q['x'] * S, 1), 'y': round(q['y'] * S, 1)} for q in sk]
            cells.append((f'{a}_{c}', cell.crop(bb), bb, sk))
W = 2048; x = y = rowh = 0; place = []
for name, im, bb, sk in cells:
    if x + im.width > W: x = 0; y += rowh + 1; rowh = 0
    place.append((x, y)); x += im.width + 1; rowh = max(rowh, im.height)
H = y + rowh; sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0)); frames = {}; clips = {}
for k, ((name, im, bb, sk), (px, py)) in enumerate(zip(cells, place)):
    sheet.paste(im, (px, py))
    frames[f'f{k:03d}'] = {'index': k, 'rect': {'x': px, 'y': py, 'w': im.width, 'h': im.height}, 'offset': {'x': bb[0], 'y': bb[1]},
                           'sourceSize': {'w': round(C * S), 'h': round(CH * S)}, 'pivot': {'x': FX / C, 'y': FY / CH}, 'sockets': sk}
    cl = clips.setdefault(name, {'frames': [], 'fps': FPS[name.split('_')[1]], 'loop': True}); cl['frames'].append(k)
sheet.save(os.path.join(D, 'npc.png'))
json.dump({'frames': frames, 'meta': {'note': 'tools/npcsheet.py', 'size': [W, H]}}, open(os.path.join(D, 'npc.atlas.json'), 'w'), ensure_ascii=False, indent=0)
json.dump({'clips': clips}, open(os.path.join(D, 'npc.clips.json'), 'w'), ensure_ascii=False, indent=0)
print('npc', len(cells), 'frames', W, H)
