"""맨손(권) 주인공 시트 assets/hand, 남녀 두 벌 (2026-12-30, 동훈님이 준 그림).
source_sheets/stand_m|f.png(서기 6장, 마젠타 바탕), move_m|f.png(걷기 8장 + 달리기 8장), run_m.png(남자 달리기 8장: 동훈님 GIF 30장에서 한 바퀴 16·17·18·19·12·29·14·15번을 골라 바탕을 마젠타로 바꾼 것), fist_m|f.png(권 공격 네 줄)을 잘라 핸드오프 포맷 hand.png(남)·hand_f.png(여) + atlas + clips로 만든다.
- 바탕: 가장자리에서 이어진 밝은 회색(바탕·그림자·타격 빛·바람 선)만 지운다. 흰 바지는 어두운 테두리에 갇혀 있어 남는다.
- 자리: 줄의 바닥선에 발을, 허리띠 높이의 옷 가운데를 가로 기준에 맞춘다. 떠 있는 장은 뜬 만큼 올린다.
- 남녀는 같은 장 자리(rect·offset)를 쓴다: 장마다 두 그림을 다 담는 상자 (r_sheet.js heroSexSync가 그림만 바꿔 끼운다).
- 색: 갈색 머리를 지금 주인공처럼 검게, 피부를 조금 어둡게, 바지의 푸른 그늘은 회색으로(문파 옷 색은 푸른 기로 고른다).
쓰기: python3 tools/handsheet.py   그다음 python3 tools/webp.py hand     (Pillow·numpy·scipy)
"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'assets', 'hand')
CW, CH, FX, FY, PAD = 260, 240, 130, 220, 2   # 캔버스와 발 자리 (모든 장이 같다)

def cut(path, y0, y1, n, robe=1.0):
    a = np.asarray(Image.open(path).convert('RGB')).astype(int)
    pink = a[3, 3, 1] < 60   # 마젠타 바탕: 섞인 테두리까지 한 화소 깎는다
    if pink: fg = nd.binary_erosion(np.minimum(a[..., 0], a[..., 2]) - a[..., 1] < 70)
    else:
        soft = (a.min(2) > 135) & (a.max(2) - a.min(2) < 32)
        lab, _ = nd.label(soft); fg = lab != lab[3, 3]
    lab, m = nd.label(fg, np.ones((3, 3))); size = nd.sum(fg, lab, range(1, m + 1)); box = nd.find_objects(lab)
    # 팔과 몸 사이로 보이는 바탕: 허리 위에 갇힌 바탕색 조각만 뚫는다 (허리 아래 흰 바지는 바탕과 색이 비슷해 건드리지 않는다)
    near = (np.abs(a - a[3, 3]).max(2) < 14) & fg
    ids = sorted((i for i in range(m) if size[i] > 1500 and (pink or box[i][1].start > 140) and box[i][0].stop - box[i][0].start > 60 and box[i][0].start >= y0 and box[i][0].stop <= y1), key=lambda i: box[i][1].start)
    assert len(ids) == n, f'{path}: {len(ids)}장 (기대 {n})'
    out = []
    for i in ids:
        s = box[i]; k = lab[s] == i + 1; h, w = k.shape
        hl, hn = nd.label(near[s] & k)
        for q in range(1, hn + 1):
            yy, xx = np.nonzero(hl == q)
            if len(yy) > 15 and yy.max() < h * .62 and xx.mean() < w * .45: k &= ~nd.binary_dilation(hl == q)
        # 머리채와 어깨 사이의 바탕: 옷깃보다 위에 갇힌 밝은 조각
        hl, hn = nd.label((np.abs(a[s] - a[3, 3]).max(2) < 24) & k & ~pink)
        for q in range(1, hn + 1):
            yy, xx = np.nonzero(hl == q)
            if len(yy) > 10 and yy.max() < h * .25: k &= ~nd.binary_dilation(hl == q)
        al = np.where(k, np.clip(nd.gaussian_filter(k.astype(float), .45) * 1.3, 0, 1), 0)
        out.append((np.dstack([tone(a[s], robe), al * 255]).astype('uint8'), s[0].stop))
    return out

def tone(rgb, robe=1.0):
    v = rgb.astype(float); r, g, b = v[..., 0], v[..., 1], v[..., 2]; mx = v.max(2)
    warm = r - b
    hair = (warm > 6) & (mx < 108)
    skin = (warm > 25) & (mx >= 108)
    l = (r * .3 + g * .59 + b * .11)[..., None]
    v = np.where(hair[..., None], (l + (v - l) * .4) * .66, v)
    # 흰 바지·각반의 푸른 그늘은 회색으로: 그대로 두면 문파 옷 색(푸른 기로 고른다)이 바지에도 묻는다
    pants = (mx > 100) & ((mx - v.min(2)) < mx * .27) & ~skin & ~hair
    v = np.where(pants[..., None], l + (v - l) * .3, v)
    navy = (b - r > 15) & (mx < 140) & ~pants
    v = np.where(navy[..., None], v * robe, v)
    return np.clip(np.where(skin[..., None], v * .93, v), 0, 255)

# 여자 걷기·달리기 원본은 앞뒤 반 바퀴가 모두 밝은(가까운) 다리만 앞으로 나온다. 몸 모양은 두고 다리 명암을 바꿔 왼발·오른발이 번갈아 나오게 한다
# walk: 가까운 다리와 먼 다리의 명암을 맞바꾸는 장. run: 앞에 나온 다리가 가까운(밝은) 다리인지
LEGS = {'walk': [0, 0, 0, 1, 1, 1, 1, 0], 'run': [1, 0, 0, 0, 0, 1, 1, 1]}
def swap_legs(f, row, i):
    if row == 'walk' and not LEGS[row][i]: return f
    v = f[..., :3].astype(float); h = v.shape[0]; l = v.mean(2)
    lab, n = nd.label((f[..., 3] > 200) & (l > 118) & (v.max(2) - v.min(2) < 40) & (np.arange(h)[:, None] > h * .42))
    legs = []
    for q in range(1, n + 1):
        m = lab == q; yy, xx = np.nonzero(m)
        if len(yy) >= 20 and h * .54 < yy.mean() < h * .93: legs.append((len(yy), xx.mean(), float(np.median(l[m])), m))   # 소매 끝동과 신발 밑창은 빼고
    legs.sort(key=lambda t: -t[0]); mid = (legs[0][1] + legs[1][1]) / 2
    for size, x, med, m in legs:
        near = med < 190 if row == 'walk' else (x > mid) == bool(LEGS[row][i])
        v[m] *= (226 if near else 166) / med if size >= 100 else (1.33 if near else .75) if (med < 190) == near else 1
    return np.dstack([np.clip(v, 0, 242), f[..., 3]]).astype('uint8')

def torso_x(f):
    r, b, al = f[..., 0].astype(int), f[..., 2].astype(int), f[..., 3]; h = f.shape[0]
    robe = (al > 128) & (b - r > 12) & (b < 140); robe[:int(h * .28)] = 0; robe[int(h * .55):] = 0
    return int(np.median(np.nonzero(robe)[1]))

# 시트의 줄: 이름 → (파일, 위, 아래, 장 수, 쓰는 장, 떠 있을 수 있는 장, 배율). 배율은 여자 그림을 남자와 같은 키로 맞춘다
A8 = list(range(8))
ROWS = {'m': {'stand': ('stand', 100, 700, 6, [0, 2, 3], [], .425), 'walk': ('move', 130, 362, 8, A8, [], 1), 'run': ('run', 10, 335, 8, A8, A8, .69)},
        'f': {'stand': ('stand', 100, 700, 6, [0, 2, 3], [], .427), 'walk': ('move', 55, 341, 8, A8, [], .8), 'run': ('move', 430, 696, 8, A8, A8, .8)}}
for g in 'mf':
    ROWS[g].update({'jab': ('fist', 28, 180, 7, [0, 1, 2, 3, 5], [], 1), 'kick': ('fist', 208, 360, 7, [1, 2, 3, 5], [], 1),
                    'round': ('fist', 390, 541, 8, [0, 1, 2, 3, 5, 6], [1, 2, 3, 5], 1), 'combo': ('fist', 572, 722, 7, [0, 1, 2, 4, 5], [], 1)})
# 클립 = (줄, 시트의 장 번호)들. 공격은 여섯 장(예전과 같은 길이), 끝에서 둘째가 타격 장
G = ('jab', 0)
CLIPS = {'walk': ([('walk', i) for i in A8], 10, 1), 'run': ([('run', i) for i in A8], 12, 1),
         'jab': ([G, ('jab', 1), ('jab', 2), ('jab', 3), ('jab', 3), ('jab', 5)], 10, 0),
         'kick': ([G, ('kick', 1), ('kick', 1), ('kick', 2), ('kick', 3), ('kick', 5)], 10, 0),
         'round': ([('round', 0), ('round', 1), ('round', 1), ('round', 2), ('round', 3), ('round', 6)], 10, 0),
         'combo': ([G, ('combo', 0), ('combo', 1), ('combo', 2), ('combo', 4), ('combo', 5)], 10, 0),
         'guard': ([G, G, ('jab', 5), ('jab', 5)], 3, 1),
         'leap': ([('round', i) for i in (0, 1, 2, 2, 5, 6)], 10, 0),
         'stand': ([('stand', 0), ('stand', 0), ('stand', 2), ('stand', 3), ('stand', 3), ('stand', 2)], 3, 1)}   # 5·6장은 1장과 같고 6장엔 표식이 겹친다

def rows_of(g):
    out = {}
    for name, (src, y0, y1, n, use, air, k) in ROWS[g].items():
        fs = cut(os.path.join(D, 'source_sheets', f'{src}_{g}.png'), y0, y1, n, {'fist': .8, 'run': 1.05}.get(src, .92)); base = max(b for _, b in fs)
        for i in use:
            f, b = fs[i]; f = swap_legs(f, name, i) if g == 'f' and name in LEGS else f; lift = round((base - b) * k) if i in air else 0
            if k != 1: f = np.asarray(Image.fromarray(f, 'RGBA').resize((round(f.shape[1] * k), round(f.shape[0] * k)), Image.LANCZOS))
            out[name, i] = (f, FX - torso_x(f), FY - f.shape[0] - lift)
    # 서기는 발이 움직이지 않게 첫 장의 신발 왼끝에 맞춘다
    foot = lambda f: int(np.nonzero((f[int(f.shape[0] * .93):, :, 3] > 128).any(0))[0][0])
    f0, x0, _ = out['stand', 0]
    for i in (2, 3):
        f, _, y = out['stand', i]; out['stand', i] = (f, x0 + foot(f0) - foot(f), y)
    return out

def main():
    R = {g: rows_of(g) for g in 'mf'}; keys = list(R['m']); ix = {k: j for j, k in enumerate(keys)}; box = {}
    for k in keys:
        b = [(x, y, x + f.shape[1], y + f.shape[0]) for f, x, y in (R['m'][k], R['f'][k])]
        box[k] = (min(q[0] for q in b), min(q[1] for q in b), max(q[2] for q in b), max(q[3] for q in b))
        assert box[k][0] >= 0 and box[k][1] >= 0 and box[k][2] <= CW and box[k][3] <= CH, (k, box[k])
    x = y = rowh = 0; pos = {}   # 2048 폭 선반에 차례로
    for k in keys:
        w, h = box[k][2] - box[k][0], box[k][3] - box[k][1]
        if x + w > 2048: x, y, rowh = 0, y + rowh + PAD, 0
        pos[k] = (x, y); x += w + PAD; rowh = max(rowh, h)
    size = (2048, y + rowh); at = {}
    for g in 'mf':
        im = Image.new('RGBA', size)
        for k in keys:
            f, fx, fy = R[g][k]; im.paste(Image.fromarray(f, 'RGBA'), (pos[k][0] + fx - box[k][0], pos[k][1] + fy - box[k][1]))
        im.save(os.path.join(D, 'hand.png' if g == 'm' else 'hand_f.png'))
    for k, j in ix.items():
        b = box[k]
        at[f'hand_{j:03d}'] = {'index': j, 'rect': {'x': pos[k][0], 'y': pos[k][1], 'w': b[2] - b[0], 'h': b[3] - b[1]}, 'offset': {'x': b[0], 'y': b[1]},
                               'sourceSize': {'w': CW, 'h': CH}, 'pivot': {'x': FX / CW, 'y': FY / CH}, 'trimmed': True, 'sockets': [], '_src': f'{k[0]}#{k[1]}'}
    clips = {n: {'frames': [ix[k] for k in l], 'fps': fps, 'loop': bool(lp)} for n, (l, fps, lp) in CLIPS.items()}
    json.dump({'_doc': 'tools/handsheet.py가 만든다', 'atlas': 'hand.png', 'size': {'w': size[0], 'h': size[1]}, 'frames': at}, open(os.path.join(D, 'hand.atlas.json'), 'w'), ensure_ascii=False, indent=1)
    json.dump({'clips': clips}, open(os.path.join(D, 'hand.clips.json'), 'w'), indent=1)
    print('hand', size, len(keys), {k: v['frames'] for k, v in clips.items()}, {g: [R[g][k][0].shape[0] for k in (('walk', 2), ('run', 2), G)] for g in 'mf'})

if __name__ == '__main__':
    main()
