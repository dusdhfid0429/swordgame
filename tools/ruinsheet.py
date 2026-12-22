#!/usr/bin/env python3
"""무너진 전각·마교 담 원본(초록 바탕 1024²) → assets/paint/{mgwall,rub1,rub2,hole}.webp (g_vista.js). 쓰는 법: python3 tools/ruinsheet.py 원본.png"""
import sys
import numpy as np
from PIL import Image, ImageFilter
x = np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((1024, 1024), Image.LANCZOS)).astype(int)
r, g, b = x[..., 0], x[..., 1], x[..., 2]; mx = np.maximum(r, b); a = 1 - np.clip((g - mx - 30) / 70, 0, 1); o = x.copy(); o[..., 1] = np.where(g > mx + 12, mx + 12, g)
o = np.dstack([o, a * 255]).clip(0, 255).astype(np.uint8); o[a < .05] = 0


def cut(x0, y0, x1, y1):
    t = o[y0:y1, x0:x1, 3] > 128; ys = np.where(t.any(1))[0]; xs = np.where(t.any(0))[0]
    return Image.fromarray(o[y0 + ys[0]:y0 + ys[-1] + 1, x0 + xs[0]:x0 + xs[-1] + 1], 'RGBA')


def save(im, n, q=82): im.save(f'assets/paint/{n}.webp', quality=q, method=6); print(n, im.size)


w = cut(0, 0, 1024, 340); save(w.crop((0, 0, 768, w.size[1])).resize((384, 156), Image.LANCZOS), 'mgwall')   # 기둥 셋이 고르게 되풀이되는 왼쪽 3/4만
save(cut(0, 345, 512, 720), 'rub1'); save(cut(512, 345, 1024, 720), 'rub2')
h = Image.fromarray(o[748:978, 30:314, :3]); L = np.asarray(h.convert('L').filter(ImageFilter.GaussianBlur(3)))
m = Image.fromarray(((L < 58) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.MinFilter(5)); mm = np.asarray(m).copy()
yy, xx = np.mgrid[0:230, 0:284]; mm[((xx - 140) / 122) ** 2 + ((yy - 108) / 98) ** 2 > 1] = 0; mm[((xx - 140) / 80) ** 2 + ((yy - 108) / 66) ** 2 < 1] = 255
h.putalpha(Image.fromarray(mm).filter(ImageFilter.GaussianBlur(2.5))); save(h.crop(h.getchannel('A').getbbox()).resize((160, 130), Image.LANCZOS), 'hole')
