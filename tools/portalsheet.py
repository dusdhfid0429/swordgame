#!/usr/bin/env python3
"""출입구 그림 27칸을 잘라 세 판(ptgate·ptland·ptcave.webp)으로 묶는다. 쓰기: python3 tools/portalsheet.py 원본폴더
원본: portal_{a,b,c}_raw.png (1024×1024, 초록 바탕 3×3칸). 끝에 g_portal.js PTP 표에 넣을 [x,y,너비,높이]를 찍는다."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as N

# (이름, 게임 화면 너비 px) — 그림은 그 두 배로 싣는다
SHEETS = {
    'ptgate': [('a', 0, 'castle', 138), ('a', 1, 'pass', 134), ('a', 2, 'town', 124), ('a', 3, 'sect', 128), ('a', 4, 'mg', 124), ('a', 5, 'border', 112), ('a', 6, 'pagoda', 70), ('a', 7, 'pavilion', 96), ('a', 8, 'hall', 112), ('c', 7, 'big', 164), ('c', 8, 'temple', 144)],
    'ptland': [('b', 0, 'peak', 132), ('b', 1, 'snow', 132), ('b', 2, 'sand', 136), ('b', 3, 'canyon', 124), ('b', 4, 'dark', 124), ('b', 5, 'rocks', 116), ('b', 6, 'port', 134), ('b', 7, 'hut', 122)],
    'ptcave': [('c', 0, 'stone', 136), ('c', 1, 'ice', 136), ('c', 2, 'lava', 136), ('c', 3, 'blood', 136), ('c', 4, 'shadow', 136), ('b', 8, 'gyc', 88), ('c', 5, 'stairU', 0), ('c', 6, 'stairD', 0)]}
SOFT = {'sand': 16, 'canyon': 12, 'rocks': 10}   # 바닥 가장자리를 흐려 땅에 녹인다
src = {k: Image.open(f'{sys.argv[1]}/portal_{k}_raw.png').convert('RGB') for k in 'abc'}
src['a'].paste((0, 255, 0), (597, 76, 668, 143))   # 관문 깃발(뜻 없는 글자가 적혔다)은 지운다

def cut(k, i, name):
    x0, y0 = i % 3 * 1024 / 3, i // 3 * 1024 / 3; d = 5
    x = np.asarray(src[k].crop(tuple(map(round, (x0 + d, y0 + d, x0 + 1024 / 3 - d, y0 + 1024 / 3 - d))))).astype(float)
    m = np.maximum(x[..., 0], x[..., 2]); mist = name in ('dark', 'rocks', 'border', 'canyon'); gm = np.clip((x[..., 1] - m - (12 if mist else 70)) / (150 if mist else 110), 0, 1); a = 1 - gm
    lab, n = N.label(a > .4); big = N.sum(a > .4, lab, range(1, n + 1)); keep = np.isin(lab, 1 + np.where(big > 60)[0]); a = np.where(N.binary_dilation(keep, iterations=2), a, 0)
    near = mist | N.binary_dilation(a < .98, iterations=3); x[..., 1] = np.where(near, np.minimum(x[..., 1], m + 8), x[..., 1])   # 가장자리 초록물만 뺀다(잎은 그대로)
    if name in SOFT:
        h = a.shape[0]; dist = N.distance_transform_edt(np.pad(a > .5, 1))[1:-1, 1:-1]; yy = np.arange(h)[:, None] / h; f = np.clip(dist / SOFT[name], 0, 1); a = a * np.where(yy > .62, f, 1)
    if name == 'canyon':   # 칸 끝에서 반듯하게 잘린 위·양옆 벼랑을 울퉁불퉁하게
        r = np.random.default_rng(4); h, w = a.shape; ys, xs = np.where(a > .5); t, l, q = ys.min(), xs.min(), xs.max()
        jag = lambda n, m: np.interp(np.arange(n), np.arange(0, n + 14, 7), r.uniform(0, m, len(np.arange(0, n + 14, 7))))
        yy, xx = np.mgrid[:h, :w]; a = np.where((yy < t + jag(w, 13)[None]) | (xx < l + jag(h, 11)[:, None]) | (xx > q - jag(h, 11)[:, None]), 0, a)
        a = np.minimum(a, N.gaussian_filter(a, .7) * 1.15)
    o = Image.fromarray(np.dstack([x, a * 255]).clip(0, 255).astype('uint8'), 'RGBA')
    return o.crop(o.getchannel('A').point(lambda v: 255 * (v > 50)).getbbox())

for out, L in SHEETS.items():
    ims = []
    for k, i, name, w in L:
        o = cut(k, i, name); W = min(o.width, (w or 100) * 2); ims.append((name, o.resize((W, round(o.height * W / o.width)), Image.LANCZOS)))
    x = y = row = 0; pos = []; WW = 1024
    for name, o in ims:
        if x + o.width > WW: x = 0; y += row + 2; row = 0
        pos.append((name, x, y, o)); x += o.width + 2; row = max(row, o.height)
    S = Image.new('RGBA', (WW, y + row))
    for name, x, y, o in pos: S.paste(o, (x, y)); print(f"{name}:['{out}',{x},{y},{o.width},{o.height}]")
    S = S.crop(S.getbbox()); S.save(f'assets/paint/{out}.webp', quality=78, alpha_quality=80, method=6)
