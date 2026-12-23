#!/usr/bin/env python3
"""아이콘 그림 원본 4장(초록 바탕) → assets/paint/icm.webp(기운 바탕 6×5칸)·icf.webp(병기·몸놀림 6×5)·ici.webp(물건 10×5). 칸 자리는 src/g_uipaint.js ICM·ICF·ICI.
쓰는 법: python3 tools/iconsheet.py motif.png fig.png item.png food.png"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as N

def load(p): return Image.open(p).convert('RGB').resize((1152, 928), Image.LANCZOS)

def cut(im, box, gray):
    """칸 하나를 도려낸다. 초록 바탕 장은 초록 섞인 만큼, 회색 판이 남은 장은 가장자리에서 이어지는 회색과 다른 만큼 비치게"""
    x = np.asarray(im.crop(box)).astype(float); r, g, b = x[..., 0], x[..., 1], x[..., 2]; mx = np.maximum(r, b)
    if gray:
        sat = x.max(2) - x.min(2); lum = x.mean(2); near = (sat < 14) & (abs(lum - 147) < 16); G = np.median(x[near], 0) if near.sum() > 50 else np.array([147.] * 3)
        d = np.sqrt(((x - G) ** 2).sum(2)); green = (g > mx + 14) & (abs(r - b) < 26) & (g > 140); lab, n = N.label((d < 24) | green)
        e = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); bg = np.isin(lab, e[e > 0]) | (g > mx + 110)
        l2, n2 = N.label((d < 9) & ~bg); bg |= np.isin(l2, 1 + np.where(N.sum(np.ones_like(l2), l2, range(1, n2 + 1)) > 60)[0]) if n2 else False   # 바늘 사이처럼 갇힌 바탕
        ring = N.binary_dilation(bg, iterations=9) & ~bg; a = np.where(bg, 0, 1.); a[ring] = np.clip((d[ring] - 16) / 60, 0, 1)
        k = np.maximum(a, .12)[..., None]; y = np.where(ring[..., None], (x - (1 - k) * G) / k, x)
    else:
        a = np.clip(1 - (g - mx - 6) / 200, 0, 1); a = np.where(a < .12, 0, a); k = np.maximum(a, .12)[..., None]
        y = (x - (1 - k) * np.array([5., 250., 5.])) / k; y[..., 1] = np.minimum(y[..., 1], np.maximum(y[..., 0], y[..., 2]) + 8)
    l3, n3 = N.label(a > .35); keep = np.zeros(a.shape, bool)
    if n3: keep = np.isin(l3, 1 + np.where(N.sum(np.ones_like(l3), l3, range(1, n3 + 1)) > 45)[0])
    a = a * N.binary_dilation(keep, iterations=4); a[:2] = a[-2:] = 0; a[:, :2] = a[:, -2:] = 0
    o = Image.fromarray(y.clip(0, 255).astype('uint8')).convert('RGBA'); al = Image.fromarray((a * 255).astype('uint8')); o.putalpha(al)
    return o.crop(al.point(lambda v: 255 * (v > 60)).getbbox())

def bare(o):
    """좌선 칸: 몸 둘레의 크림색 빛을 걷어 기운 바탕이 보이게"""
    x = np.asarray(o).astype(float); rgb = x[..., :3]; al = x[..., 3]; lab, n = N.label((al < 40) | ((rgb.min(2) > 95) & (rgb.max(2) > 150)))
    e = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); g = N.binary_erosion(np.isin(lab, e[e > 0]), iterations=1, border_value=1)
    x[..., 3] = np.where(g, al * .16, al); return Image.fromarray(x.astype('uint8'))

def fit(o, S, pad):
    k = (S - 2 * pad) / max(o.size); o = o.resize((max(1, round(o.width * k)), max(1, round(o.height * k))), Image.LANCZOS)
    t = Image.new('RGBA', (S, S)); t.paste(o, ((S - o.width) // 2, (S - o.height) // 2)); return t

def sheet(ims, c, r, S, pad, out, q, cols, gray):
    o = Image.new('RGBA', (S * cols, S * (len(ims) * c * r // cols))); n = 0
    for im in ims:
        for i in range(c * r):
            w, h = 1152 / c, 928 / r; x, y = i % c * w, i // c * h; t = cut(im, tuple(map(round, (x, y, x + w, y + h))), gray); o.paste(fit(bare(t) if not gray and i == 12 else t, S, pad), (n % cols * S, n // cols * S)); n += 1
    if not gray:   # 손바닥 칸(5)은 빛살이 네모로 끝나 둥글게 흐린다
        t = o.crop((S * 5, 0, S * 6, S)); yy, xx = np.mgrid[:S, :S]; d = np.hypot(xx - S / 2 + .5, yy - S / 2 + .5) / (S / 2)
        t.putalpha(Image.fromarray((np.asarray(t.getchannel('A')) * np.clip((.98 - d) / .3, 0, 1)).astype('uint8'))); o.paste(t, (S * 5, 0))
    o.save(out, quality=q, alpha_quality=80, method=6)

m, f, it, fd = map(load, sys.argv[1:5]); S = 88; o = Image.new('RGB', (S * 6, S * 5))
for i in range(30):
    b = tuple(map(round, (i % 6 * 192, i // 6 * 185.6, i % 6 * 192 + 192, i // 6 * 185.6 + 185.6))); t = m.crop(b); x = np.asarray(t).astype(int)
    k = ~((x[..., 1] > np.maximum(x[..., 0], x[..., 2]) + 90)); ys = np.where(k.mean(1) > .6)[0]; xs = np.where(k.mean(0) > .6)[0]
    o.paste(t.crop((xs[0] + 3, ys[0] + 3, xs[-1] - 2, ys[-1] - 2)).resize((S, S), Image.LANCZOS), (i % 6 * S, i // 6 * S))
o.save('assets/paint/icm.webp', quality=74, method=6)
sheet([f], 6, 5, 96, 3, 'assets/paint/icf.webp', 80, 6, False); sheet([it, fd], 5, 5, 72, 3, 'assets/paint/ici.webp', 78, 10, True)
