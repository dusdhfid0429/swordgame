#!/usr/bin/env python3
"""둥근 UI 그림 원본(초록 바탕 1280×1024, 5×4칸) → assets/paint/ui.webp (칸 96px, g_uipaint.js UIC 자리).
쓰는 법: python3 tools/uisheet.py 원본.png  — 소환단 칸은 알약 대신 약병만 빈 판 가운데로 옮긴다."""
import sys
import numpy as np
from PIL import Image, ImageDraw
im = Image.open(sys.argv[1]).convert('RGB').resize((1280, 1024), Image.LANCZOS); x = np.asarray(im).astype(int)
g = x[..., 1]; mx = np.maximum(x[..., 0], x[..., 2]); bg = g > mx + 90
S = 96; K = 4; out = Image.new('RGBA', (S * 5, S * 4)); mask = Image.new('L', (S * K, S * K), 0)
ImageDraw.Draw(mask).ellipse((K, K, S * K - K - 1, S * K - K - 1), fill=255); mask = mask.resize((S, S), Image.LANCZOS)
cells = []
for r in range(4):
    for c in range(5):
        t = ~bg[r * 256:r * 256 + 256, c * 256:c * 256 + 256]; ys = np.where(t.sum(1) > 8)[0]; xs = np.where(t.sum(0) > 8)[0]
        cells.append(im.crop((c * 256 + xs[0] + 1, r * 256 + ys[0] + 1, c * 256 + xs[-1], r * 256 + ys[-1])).resize((224, 224), Image.LANCZOS))
pill = cells[11]; plate = cells[2].copy(); v = pill.crop((116, 36, 184, 180)).resize((83, 176), Image.LANCZOS); m = Image.new('L', v.size, 0)
ImageDraw.Draw(m).rounded_rectangle((8, 8, v.size[0] - 9, v.size[1] - 9), 16, fill=255); from PIL import ImageFilter
plate.paste(v, (71, 24), m.filter(ImageFilter.GaussianBlur(4))); cells[11] = plate
for i, t in enumerate(cells): out.paste(t.resize((S, S), Image.LANCZOS), (i % 5 * S, i // 5 * S), mask)
out.save('assets/paint/ui.webp', quality=88, method=6)
